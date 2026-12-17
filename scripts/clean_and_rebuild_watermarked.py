"""
Clean and rebuild watermarked HDRIs:
1. forest_stream_cascade (Alamy watermarks removed)
2. lakeside_bridge_promenade (Alamy watermarks removed)
3. lake_cliff_sunset (Vecteezy watermark removed)
4. monument_valley_buttes (Peter Simcoe & Preview watermarks removed)
"""

import os
import sys
import json
import base64
import shutil
import cv2
import numpy as np
from PIL import Image

# Enforce temp directory strictly on D: drive to protect C: drive
D_TEMP = r"D:\KV House\VEX Gen\scratch\temp"
os.makedirs(D_TEMP, exist_ok=True)
os.environ["TEMP"] = D_TEMP
os.environ["TMP"] = D_TEMP
os.environ["TMPDIR"] = D_TEMP

sys.path.insert(0, r"D:\KV House\VEX Gen")
from scripts.hdri_engine import render_4ball_lookdev_card, write_radiance_hdr
from scripts.convert_to_rat import convert_hdr_to_rat

CLEAN_DIR = r"D:\KV House\VEX Gen\scratch\clean_watermarks"
OUT_DIR = r"D:\KV House\VEX Gen\public\hdris"
DIST_DIR = r"D:\KV House\VEX Gen\dist\hdris"
USER_UPLOADS = r"C:\Users\KAHAN\.gemini\antigravity\brain\a588194b-ebdd-442c-8851-4673c501bde8\.user_uploaded"

ITEMS_TO_CLEAN = [
    {
        "env_id": "forest_stream_cascade",
        "title": "Woodland Creek Cascade & Timber Bridge",
        "category": "Streams & Water",
        "raw_img": os.path.join(USER_UPLOADS, "media_1793178822762_41dad72a.jpg"),
        "watermark_type": "alamy",
        "peak_radiance_nits": 480.0,
        "is_direct_sun": False,
    },
    {
        "env_id": "lakeside_bridge_promenade",
        "title": "Lakeside Timber Overlook & Twin Forest Paths",
        "category": "Wetlands & Water",
        "raw_img": os.path.join(USER_UPLOADS, "media_1793178831447_2e9bdfda.jpg"),
        "watermark_type": "alamy",
        "peak_radiance_nits": 460.0,
        "is_direct_sun": False,
    },
    {
        "env_id": "lake_cliff_sunset",
        "title": "Sandy Lake Bluff & Cirrocumulus Sunset",
        "category": "Sunset & Coast",
        "raw_img": os.path.join(USER_UPLOADS, "media_1793178857847_d780ee15.jpg"),
        "watermark_type": "vecteezy",
        "peak_radiance_nits": 640.0,
        "is_direct_sun": True,
    },
    {
        "env_id": "monument_valley_buttes",
        "title": "Monument Valley Sandstone Buttes & Ripple Dunes",
        "category": "Desert & Dunes",
        "raw_img": os.path.join(USER_UPLOADS, "media_1793181239741_bfc1ab08.jpg"),
        "watermark_type": "simcoe_preview",
        "peak_radiance_nits": 760.0,
        "is_direct_sun": True,
    },
]


def clean_image(img, watermark_type):
    h, w = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    if watermark_type == "vecteezy":
        mask = np.zeros((h, w), dtype=np.uint8)
        patch = img[340:460, 420:620]
        patch_gray = cv2.cvtColor(patch, cv2.COLOR_BGR2GRAY)
        bg = cv2.medianBlur(patch_gray, 21)
        diff = cv2.subtract(patch_gray, bg)
        _, p_mask = cv2.threshold(diff, 14, 255, cv2.THRESH_BINARY)
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        p_mask = cv2.dilate(p_mask, kernel, iterations=2)
        mask[340:460, 420:620] = p_mask
        return cv2.inpaint(img, mask, 7, cv2.INPAINT_TELEA)

    elif watermark_type == "alamy":
        blur = cv2.medianBlur(gray, 17)
        diff = cv2.subtract(gray, blur)
        _, mask = cv2.threshold(diff, 18, 255, cv2.THRESH_BINARY)
        num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(mask)
        text_mask = np.zeros_like(mask)
        for lbl in range(1, num_labels):
            x, y, cw, ch, area = stats[lbl]
            if 20 <= area <= 3500 and 6 <= ch <= 65 and 6 <= cw <= 130:
                text_mask[labels == lbl] = 255
        kernel_dil = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        text_mask = cv2.dilate(text_mask, kernel_dil, iterations=1)
        return cv2.inpaint(img, text_mask, 5, cv2.INPAINT_TELEA)

    elif watermark_type == "simcoe_preview":
        med = cv2.medianBlur(gray, 21)
        diff = cv2.absdiff(gray, med)
        _, mask = cv2.threshold(diff, 16, 255, cv2.THRESH_BINARY)
        num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(mask)
        clean_mask = np.zeros_like(mask)
        for lbl in range(1, num_labels):
            x, y, cw, ch, area = stats[lbl]
            if 15 <= area <= 5000 and 6 <= ch <= 70 and 6 <= cw <= 350:
                clean_mask[labels == lbl] = 255
        # Bottom copyright strip
        clean_mask[430:505, 100:924] = np.maximum(
            clean_mask[430:505, 100:924],
            (diff[430:505, 100:924] > 12).astype(np.uint8) * 255,
        )
        kernel_dil = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        clean_mask = cv2.dilate(clean_mask, kernel_dil, iterations=1)
        return cv2.inpaint(img, clean_mask, 5, cv2.INPAINT_TELEA)

    return img


def process_clean_item(item, target_w=2048, target_h=1024):
    env_id = item["env_id"]
    title = item["title"]
    raw_img = item["raw_img"]
    watermark_type = item["watermark_type"]
    peak_radiance_nits = item["peak_radiance_nits"]
    is_direct_sun = item.get("is_direct_sun", False)

    print(f"\n=======================================================")
    print(f"Cleaning and rebuilding: [{env_id}] {title}")
    print(f"Removing watermark: {watermark_type}")

    orig_bgr = cv2.imread(raw_img)
    clean_bgr = clean_image(orig_bgr, watermark_type)
    clean_rgb = cv2.cvtColor(clean_bgr, cv2.COLOR_BGR2RGB)

    # Resize to target canvas
    pil_clean = Image.fromarray(clean_rgb)
    scaled = pil_clean.resize((target_w, target_h), Image.Resampling.LANCZOS)
    arr = np.array(scaled, dtype=np.float32) / 255.0

    # Zenith polar closure (top 3%)
    zenith_y = int(target_h * 0.03)
    zenith_ref = np.mean(arr[0:zenith_y, :], axis=(0, 1), keepdims=True)
    for row in range(zenith_y):
        t = row / float(zenith_y)
        arr[row, :] = arr[row, :] * t + zenith_ref * (1.0 - t)

    # Nadir polar closure (bottom 3%)
    nadir_y = int(target_h * 0.97)
    nadir_ref = np.mean(arr[nadir_y:, :], axis=(0, 1), keepdims=True)
    for row in range(nadir_y, target_h):
        t = (row - nadir_y) / float(target_h - nadir_y)
        arr[row, :] = arr[row, :] * (1.0 - t * 0.75) + nadir_ref * (t * 0.75)

    # Seamless Toroidal 360 Wrap
    blend_w = int(target_w * 0.05)
    seam = 0.5 * (arr[:, 0, :].copy() + arr[:, -1, :].copy())
    for i in range(blend_w):
        t = (i + 1) / float(blend_w + 1)
        s = 0.5 - 0.5 * np.cos(t * np.pi)
        arr[:, i, :] = (1.0 - s) * seam + s * arr[:, i, :]
        arr[:, target_w - 1 - i, :] = (1.0 - s) * seam + s * arr[:, target_w - 1 - i, :]

    # Linearize sRGB to linear radiance
    linear_base = np.where(
        arr <= 0.04045,
        arr / 12.92,
        np.power((arr + 0.055) / 1.055, 2.4),
    )
    lum = 0.2126 * linear_base[:, :, 0] + 0.7152 * linear_base[:, :, 1] + 0.0722 * linear_base[:, :, 2]

    # Inverse tone mapping
    threshold = 0.40
    hdr_radiance = linear_base.copy()
    hi_mask = lum > threshold
    if np.any(hi_mask):
        excess = (lum[hi_mask] - threshold) / (1.0 - threshold + 1e-6)
        hdr_mult = 1.0 + (excess**2.2) * 5.5
        hdr_radiance[hi_mask] = linear_base[hi_mask] * hdr_mult[:, np.newaxis]

    if is_direct_sun:
        search_region = lum[: int(target_h * 0.65), :]
        if np.max(search_region) > 0.60:
            sun_y, sun_x = np.unravel_index(np.argmax(search_region), search_region.shape)
            u_coords = (np.arange(target_w) + 0.5) / float(target_w)
            v_coords = (np.arange(target_h) + 0.5) / float(target_h)
            phi = u_coords * (2.0 * np.pi) - np.pi
            theta = v_coords * np.pi

            sin_theta = np.sin(theta)[:, np.newaxis]
            cos_theta = np.cos(theta)[:, np.newaxis]
            sin_phi = np.sin(phi)[np.newaxis, :]
            cos_phi = np.cos(phi)[np.newaxis, :]

            vx = sin_theta * cos_phi
            vy = cos_theta * np.ones((1, target_w))
            vz = sin_theta * sin_phi

            sun_theta = (sun_y + 0.5) / float(target_h) * np.pi
            sun_phi = (sun_x + 0.5) / float(target_w) * (2.0 * np.pi) - np.pi
            sun_vx = np.sin(sun_theta) * np.cos(sun_phi)
            sun_vy = np.cos(sun_theta)
            sun_vz = np.sin(sun_theta) * np.sin(sun_phi)

            cos_dist = np.clip(vx * sun_vx + vy * sun_vy + vz * sun_vz, -1.0, 1.0)
            ang_dist = np.arccos(cos_dist)

            sun_r_core = 0.026
            sun_r_corona = 0.075

            core_mask = ang_dist < sun_r_core
            corona_mask = (ang_dist >= sun_r_core) & (ang_dist < sun_r_corona)

            sun_scale = float(peak_radiance_nits)
            sun_color = np.array([1.0, 0.98, 0.94], dtype=np.float32)

            t_core = ang_dist[core_mask] / sun_r_core
            hdr_radiance[core_mask] = sun_scale * (1.0 - 0.25 * t_core**2)[:, np.newaxis] * sun_color

            t_corona = (ang_dist[corona_mask] - sun_r_core) / (sun_r_corona - sun_r_core)
            falloff = (1.0 - t_corona) ** 2.5
            corona_radiance = (0.75 * sun_scale) * falloff[:, np.newaxis] * sun_color
            hdr_radiance[corona_mask] = np.maximum(hdr_radiance[corona_mask], corona_radiance)

    actual_peak = float(np.max(hdr_radiance))
    if actual_peak > peak_radiance_nits:
        hdr_radiance = (hdr_radiance / actual_peak) * peak_radiance_nits

    # File paths
    hdr_filename = f"{env_id}_2k.hdr"
    rat_filename = f"{env_id}.rat"
    card_filename = f"{env_id}_card.jpg"
    pano_filename = f"{env_id}_pano.jpg"
    thumb_filename = f"{env_id}_thumb.jpg"

    hdr_path = os.path.join(OUT_DIR, hdr_filename)
    rat_path = os.path.join(OUT_DIR, rat_filename)
    card_path = os.path.join(OUT_DIR, card_filename)
    pano_path = os.path.join(OUT_DIR, pano_filename)
    thumb_path = os.path.join(OUT_DIR, thumb_filename)

    # Save HDR
    print(f"[{env_id}] Writing clean HDR -> {hdr_path}")
    write_radiance_hdr(hdr_path, hdr_radiance)

    # Save RAT
    print(f"[{env_id}] Writing clean RAT -> {rat_path}")
    try:
        convert_hdr_to_rat(hdr_path, rat_path, max_width=min(1920, target_w), max_height=min(960, target_h))
    except Exception as e:
        print(f"[{env_id}] RAT conversion notice: {e}")

    # Save ACES tone-mapped equirectangular 360 panorama map
    x = hdr_radiance * 0.65
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    mapped = np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0)
    srgb = np.where(mapped <= 0.0031308, mapped * 12.92, 1.055 * np.power(mapped, 1.0 / 2.4) - 0.055)
    pano_img_out = Image.fromarray((np.clip(srgb, 0, 1) * 255).astype(np.uint8))
    pano_img_out.save(pano_path, quality=94)

    # Render 4-ball Lookdev Card
    print(f"[{env_id}] Rendering clean 4-ball lookdev card -> {card_path}")
    render_4ball_lookdev_card(hdr_radiance, card_path, exposure=0.55)

    # Save thumbnail
    crop_x0 = int(target_w * 0.28)
    crop_x1 = int(target_w * 0.72)
    crop_y0 = int(target_h * 0.18)
    crop_y1 = int(target_h * 0.82)
    crop_img = pano_img_out.crop((crop_x0, crop_y0, crop_x1, crop_y1))
    crop_thumb = crop_img.resize((640, int(640 * ((crop_y1 - crop_y0) / (crop_x1 - crop_x0)))), Image.Resampling.LANCZOS)
    crop_thumb.save(thumb_path, quality=92)

    # Mirror to dist/hdris
    for fn in [hdr_filename, rat_filename, card_filename, pano_filename, thumb_filename]:
        sp = os.path.join(OUT_DIR, fn)
        dp = os.path.join(DIST_DIR, fn)
        if os.path.exists(sp):
            shutil.copy2(sp, dp)

    # Prepare base64 asset entries
    asset_entry = {}
    with open(card_path, "rb") as f:
        asset_entry["cardDataUrl"] = "data:image/jpeg;base64," + base64.b64encode(f.read()).decode("ascii")
    with open(pano_path, "rb") as f:
        asset_entry["panoDataUrl"] = "data:image/jpeg;base64," + base64.b64encode(f.read()).decode("ascii")
    with open(thumb_path, "rb") as f:
        asset_entry["thumbDataUrl"] = "data:image/jpeg;base64," + base64.b64encode(f.read()).decode("ascii")

    return env_id, asset_entry


def main():
    print(f"Starting watermark cleaning and rebuild of {len(ITEMS_TO_CLEAN)} environments...")
    cleaned_assets = {}

    for item in ITEMS_TO_CLEAN:
        eid, assets = process_clean_item(item)
        cleaned_assets[eid] = assets

    # Update asset maps in public and dist
    for cdir in [r"D:\KV House\VEX Gen\public", r"D:\KV House\VEX Gen\dist"]:
        assets_file = os.path.join(cdir, "hdri_assets.json")
        existing_assets = {}
        if os.path.exists(assets_file):
            try:
                with open(assets_file, "r", encoding="utf-8") as f:
                    existing_assets = json.load(f)
            except:
                existing_assets = {}

        existing_assets.update(cleaned_assets)
        with open(assets_file, "w", encoding="utf-8") as f:
            json.dump(existing_assets, f)

    print("\n=======================================================")
    print("ALL WATERMARKS SUCCESSFULLY REMOVED & REBUILT!")


if __name__ == "__main__":
    main()
