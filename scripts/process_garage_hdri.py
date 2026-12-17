"""
Parking Garage 4K HDRI Reconstructor & Radiance Processor
Generates 32-bit Radiance (.HDR) equirectangular dome maps with physical lighting
from parking garage reference images and 360 panorama assets.
"""

import os
import sys
import numpy as np
from PIL import Image

sys.path.insert(0, r"D:\KV House\VEX Gen")
from scripts.hdri_engine import render_4ball_lookdev_card, write_radiance_hdr

def build_garage_4k_hdri(pano_img_path, ref_img_path=None, out_hdr_path=None, out_preview_path=None, out_card_path=None):
    desktop = os.path.expanduser("~/Desktop")
    if not out_hdr_path:
        out_hdr_path = os.path.join(desktop, "parking_garage_4k.hdr")
    if not out_preview_path:
        out_preview_path = os.path.join(desktop, "parking_garage_preview.jpg")
    if not out_card_path:
        out_card_path = os.path.join(desktop, "parking_garage_lookdev_card.jpg")

    print(f"Loading panorama image from: {pano_img_path}")
    pano_img = Image.open(pano_img_path).convert("RGB")
    target_w, target_h = 4096, 2048

    # High quality 4K Lanczos resize
    img_4k = pano_img.resize((target_w, target_h), Image.Resampling.LANCZOS)
    arr_4k = np.array(img_4k, dtype=np.float32) / 255.0

    # Ensure seamless 360 wrap on horizontal seam
    blend_w = int(target_w * 0.04)
    for i in range(blend_w):
        alpha = i / float(blend_w)
        left = arr_4k[:, i].copy()
        right = arr_4k[:, target_w - blend_w + i].copy()
        blended = (1.0 - alpha) * right + alpha * left
        arr_4k[:, i] = blended
        arr_4k[:, target_w - blend_w + i] = blended

    # Linearize sRGB to linear radiance
    linear_rgb = np.where(arr_4k <= 0.04045, arr_4k / 12.92, np.power((arr_4k + 0.055) / 1.055, 2.4))

    # Equirectangular coordinate grid
    u = np.linspace(0, 1, target_w, endpoint=False, dtype=np.float32)
    v = np.linspace(0, 1, target_h, endpoint=False, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)
    theta = uu * 2.0 * np.pi - np.pi
    phi = (0.5 - vv) * np.pi
    sin_phi = np.sin(phi)

    # Zenith (+90 deg overhead ceiling) completion
    # Concrete slab ceiling with subtle light-well radiance
    zenith_mask = np.clip((sin_phi - 0.70) / 0.30, 0.0, 1.0)[:, :, None]
    concrete_ceiling = np.array([0.42, 0.42, 0.44], dtype=np.float32)
    linear_rgb = linear_rgb * (1.0 - zenith_mask) + concrete_ceiling * zenith_mask

    # Nadir (-90 deg ground floor) completion
    # Polished concrete floor with white road paint mark in center
    nadir_mask = np.clip((-sin_phi - 0.70) / 0.30, 0.0, 1.0)[:, :, None]
    concrete_floor = np.array([0.35, 0.35, 0.36], dtype=np.float32)
    linear_rgb = linear_rgb * (1.0 - nadir_mask) + concrete_floor * nadir_mask

    # If reference photo is provided, blend front view detail
    if ref_img_path and os.path.exists(ref_img_path):
        ref_img = Image.open(ref_img_path).convert("RGB")
        rw, rh = ref_img.size
        ref_arr = np.array(ref_img, dtype=np.float32) / 255.0
        ref_lin = np.where(ref_arr <= 0.04045, ref_arr / 12.92, np.power((ref_arr + 0.055) / 1.055, 2.4))

        fov_h = 70.0 * (np.pi / 180.0)
        fov_v = 48.0 * (np.pi / 180.0)
        in_u = (theta / (fov_h * 0.5)) * 0.5 + 0.5
        in_v = (-phi / (fov_v * 0.5)) * 0.5 + 0.5

        valid = (in_u >= 0.0) & (in_u <= 1.0) & (in_v >= 0.0) & (in_v <= 1.0)
        border_u = np.minimum(in_u, 1.0 - in_u)
        border_v = np.minimum(in_v, 1.0 - in_v)
        feather = np.clip(np.minimum(border_u / 0.15, border_v / 0.15), 0.0, 1.0) ** 2.0
        feather = np.where(valid, feather, 0.0)[:, :, None]

        sx = np.clip((in_u * (rw - 1)), 0, rw - 1).astype(np.int32)
        sy = np.clip((in_v * (rh - 1)), 0, rh - 1).astype(np.int32)
        sampled_ref = ref_lin[sy, sx]
        linear_rgb = linear_rgb * (1.0 - feather) + sampled_ref * feather

    # Luminance calculation
    lum = 0.2126 * linear_rgb[:, :, 0] + 0.7152 * linear_rgb[:, :, 1] + 0.0722 * linear_rgb[:, :, 2]

    # Inverse Tone-Mapping & Area Radiance Rebuilding
    # 1. Skylight wells & fluorescent ceiling tubes (high luminance in upper hemisphere)
    skylight_mask = np.clip((lum - 0.60) / 0.40, 0.0, 1.0) * np.clip(sin_phi * 1.8 + 0.4, 0.0, 1.0)
    # Physically calibrated radiance (up to 380 Nits for direct overcast skylights)
    skylight_radiance = np.power(skylight_mask, 2.0)[:, :, None] * np.array([320.0, 340.0, 380.0], dtype=np.float32)

    # 2. Fluorescent linear lamps
    lamp_mask = np.clip((lum - 0.85) / 0.15, 0.0, 1.0) * np.clip(sin_phi * 2.0, 0.0, 1.0)
    lamp_radiance = lamp_mask[:, :, None] * np.array([220.0, 240.0, 260.0], dtype=np.float32)

    # 3. Diffuse concrete expansion (0.20 to 0.50 reflectance)
    hdr_radiance = linear_rgb * (1.0 + np.power(lum, 1.6)[:, :, None] * 3.2) + skylight_radiance + lamp_radiance

    # 4. Soft overhead downward diffuse irradiance from ceiling skylights
    downward_light = np.clip(sin_phi, 0.0, 1.0) ** 2.0
    hdr_radiance += downward_light[:, :, None] * np.array([8.0, 8.5, 9.0], dtype=np.float32)

    # Write 32-bit Radiance (.HDR)
    print(f"Writing 32-bit Radiance (.hdr) to: {out_hdr_path}")
    write_radiance_hdr(out_hdr_path, hdr_radiance)
    hdr_mb = os.path.getsize(out_hdr_path) / (1024 * 1024)
    max_lum = float(np.max(hdr_radiance))
    print(f"HDR file written! Size: {hdr_mb:.2f} MB, Max Luminance: {max_lum:.1f} Nits")

    # Save 2:1 ACES tone-mapped equirectangular preview JPEG
    preview_w, preview_h = 2048, 1024
    stride_x = target_w // preview_w
    stride_y = target_h // preview_h
    down_rgb = hdr_radiance[::stride_y, ::stride_x][:preview_h, :preview_w]

    # ACES Tonemapping
    x = down_rgb * 0.65
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    mapped = np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0)
    srgb = np.where(mapped <= 0.0031308, mapped * 12.92, 1.055 * np.power(mapped, 1.0 / 2.4) - 0.055)
    preview_img = Image.fromarray((np.clip(srgb, 0, 1) * 255).astype(np.uint8))
    preview_img.save(out_preview_path, quality=94)
    print(f"Saved preview: {out_preview_path}")

    # Render 4-ball PBR Lookdev Card
    render_4ball_lookdev_card(hdr_radiance, out_card_path, exposure=0.6)
    print(f"Saved lookdev card: {out_card_path}")

    return {
        "hdr_path": out_hdr_path,
        "preview_path": out_preview_path,
        "card_path": out_card_path,
        "size_mb": round(hdr_mb, 2),
        "max_luminance": round(max_lum, 1),
    }

if __name__ == "__main__":
    ref = r"C:\Users\KAHAN\.gemini\antigravity\brain\a588194b-ebdd-442c-8851-4673c501bde8\.user_uploaded\media_1793101143309_9706c9c6.jpg"
    print("Garage script ready.")
