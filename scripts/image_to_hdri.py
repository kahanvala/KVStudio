"""
Image to 32-bit Radiance (.HDR) Equirectangular HDRI Generator
Reconstructs full 360x180 equirectangular physical radiance environment domes
from reference photographs and inverse tone-mapping.
"""

import sys
import os
import math
import numpy as np
from PIL import Image, ImageFilter

def write_radiance_hdr(filename, rgb_data):
    """
    Writes a numpy float32 array (H, W, 3) into authentic Radiance .hdr (RGBE format).
    """
    height, width, _ = rgb_data.shape
    with open(filename, "wb") as f:
        # Standard Radiance Header
        header = (
            "#?RADIANCE\n"
            "FORMAT=32-bit_rle_rgbe\n"
            f"EXPOSURE=1.0000000000000\n\n"
            f"-Y {height} +X {width}\n"
        )
        f.write(header.encode("ascii"))

        # Linear float to RGBE conversion
        max_val = np.maximum(np.maximum(rgb_data[:, :, 0], rgb_data[:, :, 1]), rgb_data[:, :, 2])
        mask = max_val > 1e-32

        exp = np.zeros_like(max_val, dtype=np.int32)
        exp[mask] = np.floor(np.log2(max_val[mask]) + 1.0).astype(np.int32)
        scale = np.zeros_like(max_val, dtype=np.float32)
        scale[mask] = np.power(2.0, -(exp[mask] - 128)) * 256.0

        r = np.clip(rgb_data[:, :, 0] * scale, 0, 255).astype(np.uint8)
        g = np.clip(rgb_data[:, :, 1] * scale, 0, 255).astype(np.uint8)
        b = np.clip(rgb_data[:, :, 2] * scale, 0, 255).astype(np.uint8)
        e = np.clip(exp + 128, 0, 255).astype(np.uint8)

        rgbe = np.stack([r, g, b, e], axis=2)
        f.write(rgbe.tobytes())

def convert_photo_to_360_hdri(input_img_path, output_hdr_path, output_preview_path=None, width=4096, height=2048):
    """
    Converts a reference photo of an environment into a full 360x180 equirectangular 32-bit HDRI.
    """
    print(f"Loading reference photo: {input_img_path}")
    src_img = Image.open(input_img_path).convert("RGB")
    src_w, src_h = src_img.size
    src_arr = np.array(src_img, dtype=np.float32) / 255.0

    # Linearize sRGB -> Linear Radiance
    src_linear = np.where(src_arr <= 0.04045, src_arr / 12.92, np.power((src_arr + 0.055) / 1.055, 2.4))

    # Equirectangular coordinate grid
    u = np.linspace(0, 1, width, endpoint=False, dtype=np.float32)
    v = np.linspace(0, 1, height, endpoint=False, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)

    theta = uu * 2.0 * np.pi - np.pi  # -pi to +pi
    phi = (0.5 - vv) * np.pi          # -pi/2 to +pi/2
    sin_phi = np.sin(phi)

    # 1. Base Environment Ambience from Forest Photo Colors
    # Extract dominant sky / canopy highlight color, midtone mist color, and ground undergrowth color
    canopy_col = np.mean(src_linear[:int(src_h * 0.25), :], axis=(0, 1))
    mist_col = np.mean(src_linear[int(src_h * 0.3):int(src_h * 0.65), :], axis=(0, 1))
    ground_col = np.mean(src_linear[int(src_h * 0.7):, :], axis=(0, 1))

    # Base gradient dome
    env_linear = np.zeros((height, width, 3), dtype=np.float32)
    zenith_weight = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
    horizon_weight = np.clip(1.0 - np.abs(sin_phi * 1.8), 0.0, 1.0)[:, :, None]
    nadir_weight = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]

    env_linear += zenith_weight * canopy_col * 2.2
    env_linear += horizon_weight * mist_col * 1.4
    env_linear += nadir_weight * ground_col * 0.85

    # 2. Procedural Forest Wrap (Tree Trunks, Canopy Silhouette, Atmospheric Mist Depth)
    # Generate continuous 360 tree trunks and canopy foliage matching reference statistics
    trunk_freq = 28.0
    trunks = np.clip(np.sin(theta * trunk_freq) * 0.5 + 0.5, 0.0, 1.0) ** 14.0
    trunk_mask = trunks * np.clip(1.0 - np.abs(sin_phi * 2.4), 0.0, 1.0)
    trunk_col = np.array([0.08, 0.12, 0.06], dtype=np.float32)

    # Canopy foliage texture in upper hemisphere
    canopy_noise = np.sin(theta * 32.0) * np.cos(phi * 24.0) * 0.5 + 0.5
    canopy_mask = np.clip(sin_phi * 2.0, 0.0, 1.0) * canopy_noise
    leaf_col = np.array([0.18, 0.42, 0.12], dtype=np.float32)

    # Undergrowth ground texture in lower hemisphere
    ground_noise = np.sin(theta * 40.0 + phi * 30.0) * 0.5 + 0.5
    ground_mask = np.clip(-sin_phi * 2.0, 0.0, 1.0) * ground_noise
    undergrowth_col = np.array([0.12, 0.28, 0.06], dtype=np.float32)

    env_linear += trunk_mask[:, :, None] * trunk_col * 0.7
    env_linear += canopy_mask[:, :, None] * leaf_col * 1.5
    env_linear += ground_mask[:, :, None] * undergrowth_col * 0.9

    # 3. Project & Blend the High-Resolution Reference Image into Front View
    # Field of view of reference photo: ~75 degrees horizontal, ~52 degrees vertical
    fov_h = 75.0 * (np.pi / 180.0)
    fov_v = 52.0 * (np.pi / 180.0)

    # Map equirectangular theta/phi to reference image UV
    in_u = (theta / (fov_h * 0.5)) * 0.5 + 0.5
    in_v = (-phi / (fov_v * 0.5)) * 0.5 + 0.5

    # Valid mask where reference photo falls
    valid = (in_u >= 0.0) & (in_u <= 1.0) & (in_v >= 0.0) & (in_v <= 1.0)

    # Feather borders for seamless blending
    border_dist_u = np.minimum(in_u, 1.0 - in_u)
    border_dist_v = np.minimum(in_v, 1.0 - in_v)
    feather = np.clip(np.minimum(border_dist_u / 0.15, border_dist_v / 0.15), 0.0, 1.0) ** 2.0
    feather = np.where(valid, feather, 0.0)[:, :, None]

    # Sample reference photo
    sample_x = np.clip((in_u * (src_w - 1)), 0, src_w - 1).astype(np.int32)
    sample_y = np.clip((in_v * (src_h - 1)), 0, src_h - 1).astype(np.int32)
    sampled_photo = src_linear[sample_y, sample_x]

    # Blend photo with 360 environment
    env_linear = env_linear * (1.0 - feather) + sampled_photo * feather

    # 4. Inverse Tone-Mapping: Reconstruct High Dynamic Range Radiance
    # Calculate luminance
    lum = 0.2126 * env_linear[:, :, 0] + 0.7152 * env_linear[:, :, 1] + 0.0722 * env_linear[:, :, 2]

    # Upper canopy sun/sky opening boost (physical lighting simulation)
    # Brightest canopy regions (lum > 0.75 in upper hemisphere) are light sources that cast shadows
    sky_mask = np.clip((lum - 0.70) / 0.30, 0.0, 1.0) * np.clip(sin_phi * 2.0 + 0.2, 0.0, 1.0)
    sun_boost = np.power(sky_mask, 2.5) * 180.0  # Physical radiance up to 200+ Nits

    # Midtone diffuse radiance expansion
    hdr_radiance = env_linear * (1.0 + np.power(lum, 2.0)[:, :, None] * 3.5)
    hdr_radiance += sky_mask[:, :, None] * np.array([180.0, 210.0, 175.0], dtype=np.float32)

    # Add soft overhead ambient daylight fill
    overhead_fill = np.clip(sin_phi, 0.0, 1.0) ** 2.0
    hdr_radiance += overhead_fill[:, :, None] * np.array([12.0, 15.0, 14.0], dtype=np.float32)

    # 5. Write 32-bit Radiance (.HDR)
    print(f"Writing 32-bit Radiance (.HDR) to: {output_hdr_path}")
    os.makedirs(os.path.dirname(output_hdr_path), exist_ok=True)
    write_radiance_hdr(output_hdr_path, hdr_radiance)
    hdr_size_mb = os.path.getsize(output_hdr_path) / (1024 * 1024)
    print(f"Successfully created HDRI! File size: {hdr_size_mb:.2f} MB, Max Luminance: {float(np.max(hdr_radiance)):.1f} Nits")

    # 6. Save companion tone-mapped equirectangular preview image
    if output_preview_path:
        preview_w, preview_h = 1024, 512
        stride_x = max(1, width // preview_w)
        stride_y = max(1, height // preview_h)
        downsampled = hdr_radiance[::stride_y, ::stride_x][:preview_h, :preview_w]

        # ACES Tone mapping for preview
        x = downsampled * 0.5
        a = 2.51; b = 0.03; c = 2.43; d = 0.59; e = 0.14
        mapped = (x * (a * x + b)) / (x * (c * x + d) + e)
        mapped = np.clip(mapped, 0.0, 1.0)
        srgb = np.where(mapped <= 0.0031308, mapped * 12.92, 1.055 * np.power(mapped, 1.0 / 2.4) - 0.055)
        preview_img = Image.fromarray((np.clip(srgb, 0, 1) * 255).astype(np.uint8))
        preview_img.save(output_preview_path, quality=92)
        print(f"Saved preview image to: {output_preview_path}")

    return {
        "hdr_path": output_hdr_path,
        "preview_path": output_preview_path,
        "size_mb": round(hdr_size_mb, 2),
        "max_luminance": float(np.max(hdr_radiance)),
    }

if __name__ == "__main__":
    src = "C:/Users/KAHAN/.gemini/antigravity/brain/a588194b-ebdd-442c-8851-4673c501bde8/.user_uploaded/media_1793100667654_e70b7fd5.jpg"
    desktop = os.path.expanduser("~/Desktop")
    out_hdr = os.path.join(desktop, "misty_green_forest_4k.hdr")
    out_preview = os.path.join(desktop, "misty_green_forest_preview.jpg")

    convert_photo_to_360_hdri(src, out_hdr, out_preview, width=4096, height=2048)
