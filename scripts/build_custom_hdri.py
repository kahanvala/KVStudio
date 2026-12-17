"""
VEX Gen - Custom Real-World HDRI & RAT Generator
Processes reference photographs & 360 panoramas into:
1. 32-bit floating point Radiance .hdr file
2. SideFX Houdini native .rat texture file
3. 4-ball PBR Lookdev evaluation card (_card.jpg)
4. 2:1 tone-mapped equirectangular 360 panorama map (_pano.jpg) with complete skies
5. Reference thumbnail photo (_thumb.jpg)
"""

import os
import sys
import json
import base64
import shutil
import numpy as np
from PIL import Image

sys.path.insert(0, r"D:\KV House\VEX Gen")
from scripts.hdri_engine import render_4ball_lookdev_card, write_radiance_hdr
from scripts.convert_to_rat import convert_hdr_to_rat

def synthesize_complete_sky_canvas(img_path, target_w=2048, target_h=1024):
    """
    Loads source image and ensures a complete 360x180 equirectangular panorama.
    If the image is cropped vertically, synthesizes the complete upper sky dome
    all the way to the zenith (+90 deg) and ground to nadir (-90 deg) based on
    the image's own colors, clouds, and solar angle.
    """
    img = Image.open(img_path).convert("RGB")
    src_w, src_h = img.size
    aspect = src_w / float(src_h)

    # Standard equirectangular (~2:1)
    if 1.7 <= aspect <= 2.2:
        res = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
        arr = np.array(res, dtype=np.float32) / 255.0

        # Seamless horizontal wrap (4% blend)
        blend_w = int(target_w * 0.04)
        for i in range(blend_w):
            alpha = i / float(blend_w)
            left = arr[:, i].copy()
            right = arr[:, target_w - blend_w + i].copy()
            blended = (1.0 - alpha) * right + alpha * left
            arr[:, i] = blended
            arr[:, target_w - blend_w + i] = blended

        # Zenith polar closure (top 2.5% smoothly converges to zenith sky color)
        zenith_y = int(target_h * 0.025)
        zenith_ref = np.mean(arr[0:zenith_y, :], axis=(0, 1), keepdims=True)
        for row in range(zenith_y):
            t = row / float(zenith_y)
            arr[row, :] = arr[row, :] * t + zenith_ref * (1.0 - t)

        # Nadir polar closure (bottom 3% smoothly converges to ground nadir)
        nadir_y = int(target_h * 0.97)
        nadir_ref = np.mean(arr[nadir_y:, :], axis=(0, 1), keepdims=True)
        for row in range(nadir_y, target_h):
            t = (row - nadir_y) / float(target_h - nadir_y)
            arr[row, :] = arr[row, :] * (1.0 - t * 0.75) + nadir_ref * (t * 0.75)

        return arr

    # Vertically cropped panorama (e.g. aspect > 2.3)
    src_arr = np.array(img, dtype=np.float32) / 255.0
    lum = 0.2126 * src_arr[:, :, 0] + 0.7152 * src_arr[:, :, 1] + 0.0722 * src_arr[:, :, 2]

    v_diff = np.abs(np.diff(np.mean(lum, axis=1)))
    horizon_src_row = int(np.argmax(v_diff)) if len(v_diff) > 0 else int(src_h * 0.5)
    horizon_ratio = horizon_src_row / float(src_h)

    canvas = np.zeros((target_h, target_w, 3), dtype=np.float32)

    target_crop_h = int(target_h * 0.62)
    scaled_crop = img.resize((target_w, target_crop_h), Image.Resampling.LANCZOS)
    scaled_arr = np.array(scaled_crop, dtype=np.float32) / 255.0

    scaled_horizon = int(target_crop_h * horizon_ratio)
    crop_top = (target_h // 2) - scaled_horizon
    crop_bottom = crop_top + target_crop_h

    crop_top = max(0, min(crop_top, target_h // 3))
    crop_bottom = min(target_h, crop_top + target_crop_h)
    valid_h = crop_bottom - crop_top
    canvas[crop_top:crop_bottom, :] = scaled_arr[:valid_h, :]

    # Synthesize Upper Sky Dome
    top_sky_edge = scaled_arr[0:6, :].mean(axis=0)
    top_edge_avg = top_sky_edge.mean(axis=0)
    zenith_sky_color = top_edge_avg * np.array([0.55, 0.70, 0.98], dtype=np.float32)

    for r in range(crop_top):
        t = r / float(crop_top)
        t_smooth = 0.5 - 0.5 * np.cos(t * np.pi)
        canvas[r, :] = zenith_sky_color * (1.0 - t_smooth) + top_sky_edge * t_smooth

    # Synthesize Ground Nadir
    if crop_bottom < target_h:
        bottom_ground_edge = scaled_arr[-6:, :].mean(axis=0)
        nadir_color = bottom_ground_edge.mean(axis=0) * 0.85
        remaining_h = target_h - crop_bottom
        for r in range(crop_bottom, target_h):
            t = (r - crop_bottom) / float(remaining_h)
            t_smooth = 0.5 - 0.5 * np.cos(t * np.pi)
            canvas[r, :] = bottom_ground_edge * (1.0 - t_smooth) + nadir_color * t_smooth

    blend_w = int(target_w * 0.04)
    for i in range(blend_w):
        alpha = i / float(blend_w)
        left = canvas[:, i].copy()
        right = canvas[:, target_w - blend_w + i].copy()
        blended = (1.0 - alpha) * right + alpha * left
        canvas[:, i] = blended
        canvas[:, target_w - blend_w + i] = blended

    return canvas

def process_hdri_environment(
    env_id,
    title,
    category,
    pano_img_path,
    ref_photo_path=None,
    out_dir=r"D:\KV House\VEX Gen\public\hdris",
    target_res=(2048, 1024),
    peak_radiance_nits=550.0,
    ev_range="-3.0 EV to +17.0 EV",
    description="",
    recommended_intensity=1.0,
    time_of_day="Daylight",
    weather="Clear",
    accent_color="#fab50d",
):
    os.makedirs(out_dir, exist_ok=True)
    dist_dir = r"D:\KV House\VEX Gen\dist\hdris"
    os.makedirs(dist_dir, exist_ok=True)
    target_w, target_h = target_res

    hdr_filename = f"{env_id}_2k.hdr"
    rat_filename = f"{env_id}.rat"
    card_filename = f"{env_id}_card.jpg"
    pano_filename = f"{env_id}_pano.jpg"
    thumb_filename = f"{env_id}_thumb.jpg"

    hdr_path = os.path.join(out_dir, hdr_filename)
    rat_path = os.path.join(out_dir, rat_filename)
    card_path = os.path.join(out_dir, card_filename)
    pano_path = os.path.join(out_dir, pano_filename)
    thumb_path = os.path.join(out_dir, thumb_filename)

    print(f"[{env_id}] Loading panorama: {pano_img_path}")
    arr = synthesize_complete_sky_canvas(pano_img_path, target_w, target_h)

    # Linearize sRGB to float32
    linear_rgb = np.where(arr <= 0.04045, arr / 12.92, np.power((arr + 0.055) / 1.055, 2.4))

    u = np.linspace(0, 1, target_w, endpoint=False, dtype=np.float32)
    v = np.linspace(0, 1, target_h, endpoint=False, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)
    theta = uu * 2.0 * np.pi - np.pi
    phi = (0.5 - vv) * np.pi

    vx = np.cos(phi) * np.sin(theta)
    vy = np.sin(phi)
    vz = np.cos(phi) * np.cos(theta)

    lum = 0.2126 * linear_rgb[:, :, 0] + 0.7152 * linear_rgb[:, :, 1] + 0.0722 * linear_rgb[:, :, 2]

    # Search for primary directional light source in upper sky
    valid_sky_mask = (vv >= 0.03) & (vv <= 0.65)
    sky_lum = np.where(valid_sky_mask, lum, 0.0)

    sun_y, sun_x = np.unravel_index(np.argmax(sky_lum), sky_lum.shape)
    peak_lum = sky_lum[sun_y, sun_x]

    sx, sy, sz = vx[sun_y, sun_x], vy[sun_y, sun_x], vz[sun_y, sun_x]
    dot = np.clip(vx * sx + vy * sy + vz * sz, -1.0, 1.0)
    angular_dist = np.arccos(dot)

    if peak_lum > 0.45:
        sun_core = np.exp(-0.5 * (angular_dist / 0.038)**2)
        sun_corona = np.exp(-0.5 * (angular_dist / 0.22)**2) * 0.28
        sun_factor = (sun_core + sun_corona) * peak_radiance_nits
    else:
        sun_factor = np.zeros_like(angular_dist)

    sun_col = linear_rgb[sun_y, sun_x].copy()
    sun_col_norm = sun_col / (np.max(sun_col) + 1e-6)

    hdr_radiance = linear_rgb * (1.0 + np.power(lum, 1.8)[:, :, None] * 1.5)
    hdr_radiance += (sun_factor[:, :, None] * sun_col_norm[None, None, :]).astype(np.float32)

    # 1. Write 32-bit Radiance (.HDR)
    print(f"[{env_id}] Writing Radiance HDR -> {hdr_path}")
    write_radiance_hdr(hdr_path, hdr_radiance)

    # 2. Convert to SideFX Houdini native .RAT texture
    print(f"[{env_id}] Converting to Houdini native RAT -> {rat_path}")
    try:
        convert_hdr_to_rat(hdr_path, rat_path, max_width=min(1920, target_w), max_height=min(960, target_h))
    except Exception as e:
        print(f"[{env_id}] Warning converting to RAT: {e}")

    # 3. Save 2:1 tone-mapped equirectangular 360 panorama map
    x = hdr_radiance * 0.65
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    mapped = np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0)
    srgb = np.where(mapped <= 0.0031308, mapped * 12.92, 1.055 * np.power(mapped, 1.0 / 2.4) - 0.055)
    pano_img_out = Image.fromarray((np.clip(srgb, 0, 1) * 255).astype(np.uint8))
    pano_img_out.save(pano_path, quality=94)

    # 4. Render 4-ball PBR Lookdev card
    render_4ball_lookdev_card(hdr_radiance, card_path, exposure=0.55)

    # 5. Save reference thumbnail
    if ref_photo_path and os.path.exists(ref_photo_path):
        ref_img = Image.open(ref_photo_path).convert("RGB")
        ref_thumb = ref_img.resize((640, int(640 * (ref_img.size[1] / ref_img.size[0]))), Image.Resampling.LANCZOS)
        ref_thumb.save(thumb_path, quality=92)
    else:
        crop_x0 = int(target_w * 0.28)
        crop_x1 = int(target_w * 0.72)
        crop_y0 = int(target_h * 0.18)
        crop_y1 = int(target_h * 0.82)
        crop_img = pano_img_out.crop((crop_x0, crop_y0, crop_x1, crop_y1))
        crop_thumb = crop_img.resize((640, int(640 * ((crop_y1 - crop_y0) / (crop_x1 - crop_x0)))), Image.Resampling.LANCZOS)
        crop_thumb.save(thumb_path, quality=92)

    # Mirror to dist
    for fn in [hdr_filename, rat_filename, card_filename, pano_filename, thumb_filename]:
        sp = os.path.join(out_dir, fn)
        dp = os.path.join(dist_dir, fn)
        if os.path.exists(sp):
            shutil.copy2(sp, dp)

    meta = {
        "id": env_id,
        "title": title,
        "category": category,
        "time_of_day": time_of_day,
        "weather": weather,
        "ev_range": ev_range,
        "description": description,
        "hdr_path": f"public/hdris/{hdr_filename}",
        "rat_path": f"public/hdris/{rat_filename}",
        "card_img": f"./hdris/{card_filename}",
        "pano_img": f"./hdris/{pano_filename}",
        "thumb_img": f"./hdris/{thumb_filename}",
        "recommended_intensity": recommended_intensity,
        "peak_radiance_nits": round(float(np.max(hdr_radiance)), 1),
        "accent_color": accent_color,
    }

    return meta
