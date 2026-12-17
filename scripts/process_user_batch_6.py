"""
Process User Batch 6: 5 Space & Sci-Fi Environments
Mars, Moon, and 3 Alien Planets with Watermark Removal and Full Sky Synthesis

33. Mars Gale Crater & Curiosity Rover (mars_gale_crater)
34. Lunar Crater & Earthrise in Deep Space (lunar_surface_earthrise)
35. Glacial Exoplanet & Ringed Giant (alien_ice_mountains) - Freepik watermark removed
36. Purple Dune Exoplanet & Binary Stars (alien_purple_canyon) - Shutterstock banner removed
37. Volcanic Exoplanet & Crescent Gas Giant (alien_volcanic_horizon)
"""

import os
import sys
import json
import base64
import shutil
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

CLEAN_DIR = r"D:\KV House\VEX Gen\scratch\clean_batch_6"
OUT_DIR = r"D:\KV House\VEX Gen\public\hdris"
DIST_DIR = r"D:\KV House\VEX Gen\dist\hdris"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(DIST_DIR, exist_ok=True)

BATCH_6 = [
    {
        "env_id": "mars_gale_crater",
        "title": "Mars Gale Crater & Curiosity Rover",
        "category": "Space & Sci-Fi",
        "clean_img_path": os.path.join(CLEAN_DIR, "clean_1.png"),
        "peak_radiance_nits": 720.0,
        "ev_range": "-3.2 EV to +18.4 EV",
        "time_of_day": "Martian Midday",
        "weather": "Thin Atmosphere / Red Dust Horizon",
        "accent_color": "#e0532e",
        "recommended_intensity": 1.15,
        "is_direct_sun": True,
        "description": "360 Martian surface panorama from Gale Crater featuring the Curiosity rover, banded bedrock ridges, iron-oxide sand ripples, and a bronze Martian sky.",
    },
    {
        "env_id": "lunar_surface_earthrise",
        "title": "Lunar Crater & Earthrise in Deep Space",
        "category": "Space & Sci-Fi",
        "clean_img_path": os.path.join(CLEAN_DIR, "clean_2.png"),
        "peak_radiance_nits": 920.0,
        "ev_range": "-4.0 EV to +20.0 EV",
        "time_of_day": "Lunar Day",
        "weather": "Vacuum / Space Direct Sun & Earthlight",
        "accent_color": "#94a3b8",
        "recommended_intensity": 1.25,
        "is_direct_sun": True,
        "description": "Pristine high-contrast lunar surface panorama showing stark crater terraces, a deep volcanic rille trench, Earth suspended in starry space, and direct unscattered sunlight.",
    },
    {
        "env_id": "alien_ice_mountains",
        "title": "Glacial Exoplanet & Ringed Giant",
        "category": "Space & Sci-Fi",
        "clean_img_path": os.path.join(CLEAN_DIR, "clean_3.png"),
        "peak_radiance_nits": 780.0,
        "ev_range": "-3.5 EV to +18.6 EV",
        "time_of_day": "Exoplanetary Twilight",
        "weather": "Cryo Atmosphere / Gas Giant Transit",
        "accent_color": "#38bdf8",
        "recommended_intensity": 1.2,
        "is_direct_sun": True,
        "description": "Extraterrestrial frozen tundra panorama framed by jagged glacial mountain spires, crystalline ice plains, and a massive banded ringed gas giant looming on the horizon.",
    },
    {
        "env_id": "alien_purple_canyon",
        "title": "Purple Dune Exoplanet & Binary Stars",
        "category": "Space & Sci-Fi",
        "clean_img_path": os.path.join(CLEAN_DIR, "clean_4.png"),
        "peak_radiance_nits": 820.0,
        "ev_range": "-3.4 EV to +18.8 EV",
        "time_of_day": "Alien Afternoon",
        "weather": "Atmospheric Bioluminescence / Low Wind",
        "accent_color": "#c084fc",
        "recommended_intensity": 1.2,
        "is_direct_sun": True,
        "description": "Otherworldly rolling purple and violet sand dunes with sharp wind-carved ripples under a radiant extraterrestrial sun, ringed moon, and cosmic deep-space gradient.",
    },
    {
        "env_id": "alien_volcanic_horizon",
        "title": "Volcanic Exoplanet & Crescent Gas Giant",
        "category": "Space & Sci-Fi",
        "clean_img_path": os.path.join(CLEAN_DIR, "clean_5.png"),
        "peak_radiance_nits": 680.0,
        "ev_range": "-3.0 EV to +17.8 EV",
        "time_of_day": "Orbital Dawn",
        "weather": "Volcanic Haze / Blue Atmospheric Rim",
        "accent_color": "#f43f5e",
        "recommended_intensity": 1.15,
        "is_direct_sun": False,
        "description": "Dramatic scorched volcanic exoplanet terrain with jagged basalt ridges, glowing blue atmospheric rim, and a slender crescent gas giant suspended in cosmic silence.",
    },
]


def synthesize_360_canvas(img_path, target_w=2048, target_h=1024):
    """
    Loads source image and synthesizes a full 360x180 equirectangular panorama.
    Handles zenith polar closure (+90 deg), nadir polar closure (-90 deg),
    and seamless toroidal horizontal wrap (0 to 360 deg).
    """
    img = Image.open(img_path).convert("RGB")
    src_w, src_h = img.size
    aspect = src_w / float(src_h)

    if 1.7 <= aspect <= 2.2:
        res = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
        arr = np.array(res, dtype=np.float32) / 255.0
    else:
        # For non-2:1 aspect (e.g. wide panoramic strips or cropped landscape photos)
        src_arr = np.array(img, dtype=np.float32) / 255.0
        lum = 0.2126 * src_arr[:, :, 0] + 0.7152 * src_arr[:, :, 1] + 0.0722 * src_arr[:, :, 2]
        v_diff = np.abs(np.diff(np.mean(lum, axis=1)))
        horizon_src_row = int(np.argmax(v_diff)) if len(v_diff) > 0 else int(src_h * 0.5)
        horizon_ratio = horizon_src_row / float(src_h)

        canvas = np.zeros((target_h, target_w, 3), dtype=np.float32)
        target_crop_h = int(target_h * 0.65)
        scaled_crop = img.resize((target_w, target_crop_h), Image.Resampling.LANCZOS)
        scaled_arr = np.array(scaled_crop, dtype=np.float32) / 255.0

        scaled_horizon = int(target_crop_h * horizon_ratio)
        crop_top = max(0, min((target_h // 2) - scaled_horizon, target_h // 3))
        crop_bottom = min(target_h, crop_top + target_crop_h)
        valid_h = crop_bottom - crop_top
        canvas[crop_top:crop_bottom, :] = scaled_arr[:valid_h, :]

        # Synthesize Upper Sky Dome to Zenith
        top_sky_edge = scaled_arr[0:6, :].mean(axis=0)
        top_edge_avg = top_sky_edge.mean(axis=0)
        zenith_color = top_edge_avg * np.array([0.75, 0.82, 0.95], dtype=np.float32)

        for r in range(crop_top):
            t = r / float(crop_top)
            t_smooth = 0.5 - 0.5 * np.cos(t * np.pi)
            canvas[r, :] = zenith_color * (1.0 - t_smooth) + top_sky_edge * t_smooth

        # Synthesize Ground Nadir
        if crop_bottom < target_h:
            bottom_ground_edge = scaled_arr[-6:, :].mean(axis=0)
            nadir_color = bottom_ground_edge.mean(axis=0) * 0.85
            remaining_h = target_h - crop_bottom
            for r in range(crop_bottom, target_h):
                t = (r - crop_bottom) / float(remaining_h)
                t_smooth = 0.5 - 0.5 * np.cos(t * np.pi)
                canvas[r, :] = bottom_ground_edge * (1.0 - t_smooth) + nadir_color * t_smooth

        arr = canvas

    # Zenith polar closure (top 3% converges to zenith color)
    zenith_y = int(target_h * 0.03)
    zenith_ref = np.mean(arr[0:zenith_y, :], axis=(0, 1), keepdims=True)
    for row in range(zenith_y):
        t = row / float(zenith_y)
        arr[row, :] = arr[row, :] * t + zenith_ref * (1.0 - t)

    # Nadir polar closure (bottom 3% converges to nadir ground color)
    nadir_y = int(target_h * 0.97)
    nadir_ref = np.mean(arr[nadir_y:, :], axis=(0, 1), keepdims=True)
    for row in range(nadir_y, target_h):
        t = (row - nadir_y) / float(target_h - nadir_y)
        arr[row, :] = arr[row, :] * (1.0 - t * 0.75) + nadir_ref * (t * 0.75)

    # Seamless Toroidal 360 Wrap (0 to 360 deg)
    blend_w = int(target_w * 0.05)
    seam = 0.5 * (arr[:, 0, :].copy() + arr[:, -1, :].copy())
    for i in range(blend_w):
        t = (i + 1) / float(blend_w + 1)
        s = 0.5 - 0.5 * np.cos(t * np.pi)
        arr[:, i, :] = (1.0 - s) * seam + s * arr[:, i, :]
        arr[:, target_w - 1 - i, :] = (1.0 - s) * seam + s * arr[:, target_w - 1 - i, :]

    return arr


def process_item(item, target_w=2048, target_h=1024):
    env_id = item["env_id"]
    title = item["title"]
    category = item["category"]
    clean_img_path = item["clean_img_path"]
    peak_radiance_nits = item["peak_radiance_nits"]
    ev_range = item["ev_range"]
    time_of_day = item["time_of_day"]
    weather = item["weather"]
    accent_color = item["accent_color"]
    recommended_intensity = item["recommended_intensity"]
    is_direct_sun = item.get("is_direct_sun", True)
    description = item["description"]

    print(f"\n=======================================================")
    print(f"Processing Batch 6 Item: [{env_id}] {title}")
    print(f"Source Image: {clean_img_path}")

    # 1. Synthesize complete 360 equirectangular canvas
    print(f"[{env_id}] Synthesizing full 360x180 sky & ground canvas ({target_w}x{target_h})...")
    canvas_norm = synthesize_360_canvas(clean_img_path, target_w=target_w, target_h=target_h)

    # 2. Linearize sRGB to linear radiance
    print(f"[{env_id}] Linearizing canvas to physical luminance...")
    linear_base = np.where(
        canvas_norm <= 0.04045,
        canvas_norm / 12.92,
        np.power((canvas_norm + 0.055) / 1.055, 2.4),
    )
    lum = 0.2126 * linear_base[:, :, 0] + 0.7152 * linear_base[:, :, 1] + 0.0722 * linear_base[:, :, 2]

    # Inverse tone-mapping curve
    threshold = 0.40
    ambient_scale = 1.0
    hdr_radiance = linear_base.copy() * ambient_scale

    hi_mask = lum > threshold
    if np.any(hi_mask):
        excess = (lum[hi_mask] - threshold) / (1.0 - threshold + 1e-6)
        hdr_mult = 1.0 + (excess**2.2) * 5.5
        hdr_radiance[hi_mask] = linear_base[hi_mask] * hdr_mult[:, np.newaxis]

    # 3. High-dynamic Solar Core & Corona (Spherical Direction Vector Distance)
    if is_direct_sun:
        # Search for sun in upper half
        search_region = lum[: int(target_h * 0.65), :]
        if np.max(search_region) > 0.60:
            sun_sub_y, sun_x = np.unravel_index(np.argmax(search_region), search_region.shape)
            sun_y = sun_sub_y
            print(f"[{env_id}] Detected solar disk at (X={sun_x}, Y={sun_y})")

            # Spherical angle computation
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

    # Clamp peak radiance
    actual_peak = float(np.max(hdr_radiance))
    if actual_peak > peak_radiance_nits:
        hdr_radiance = (hdr_radiance / actual_peak) * peak_radiance_nits
    print(f"[{env_id}] Final Peak Radiance: {np.max(hdr_radiance):.1f} nits")

    # Output file paths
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

    # 4. Save Radiance 32-bit Float .hdr
    print(f"[{env_id}] Writing Radiance 32-bit Float HDR -> {hdr_path}")
    write_radiance_hdr(hdr_path, hdr_radiance)

    # 5. Convert to SideFX Houdini native .rat
    print(f"[{env_id}] Converting to SideFX Houdini native .rat -> {rat_path}")
    try:
        convert_hdr_to_rat(hdr_path, rat_path, max_width=min(1920, target_w), max_height=min(960, target_h))
    except Exception as e:
        print(f"[{env_id}] Warning converting to RAT: {e}")

    # 6. Save ACES tone-mapped equirectangular 360 panorama map
    x = hdr_radiance * 0.65
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    mapped = np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0)
    srgb = np.where(mapped <= 0.0031308, mapped * 12.92, 1.055 * np.power(mapped, 1.0 / 2.4) - 0.055)
    pano_img_out = Image.fromarray((np.clip(srgb, 0, 1) * 255).astype(np.uint8))
    pano_img_out.save(pano_path, quality=94)

    # 7. Render 4-ball PBR Lookdev card
    print(f"[{env_id}] Rendering 4-ball PBR Lookdev card -> {card_path}")
    render_4ball_lookdev_card(hdr_radiance, card_path, exposure=0.55)

    # 8. Save reference thumbnail photo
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


def main():
    print(f"Processing Batch 6: {len(BATCH_6)} environments...")
    new_metas = []
    new_assets = {}

    for item in BATCH_6:
        meta = process_item(item)
        new_metas.append(meta)

        # Asset base64 entries
        card_p = os.path.join(OUT_DIR, f"{item['env_id']}_card.jpg")
        pano_p = os.path.join(OUT_DIR, f"{item['env_id']}_pano.jpg")
        thumb_p = os.path.join(OUT_DIR, f"{item['env_id']}_thumb.jpg")

        asset_entry = {}
        if os.path.exists(card_p):
            with open(card_p, "rb") as f:
                asset_entry["cardDataUrl"] = "data:image/jpeg;base64," + base64.b64encode(f.read()).decode("ascii")
        if os.path.exists(pano_p):
            with open(pano_p, "rb") as f:
                asset_entry["panoDataUrl"] = "data:image/jpeg;base64," + base64.b64encode(f.read()).decode("ascii")
        if os.path.exists(thumb_p):
            with open(thumb_p, "rb") as f:
                asset_entry["thumbDataUrl"] = "data:image/jpeg;base64," + base64.b64encode(f.read()).decode("ascii")
        new_assets[item["env_id"]] = asset_entry

    # Append to existing catalogs in public and dist
    for cdir in [r"D:\KV House\VEX Gen\public", r"D:\KV House\VEX Gen\dist"]:
        cat_file = os.path.join(cdir, "custom_hdris.json")
        existing_catalog = []
        if os.path.exists(cat_file):
            try:
                with open(cat_file, "r", encoding="utf-8") as f:
                    existing_catalog = json.load(f)
            except:
                existing_catalog = []

        # Merge new metas by id
        for nm in new_metas:
            found = False
            for idx, em in enumerate(existing_catalog):
                if em.get("id") == nm["id"]:
                    existing_catalog[idx] = nm
                    found = True
                    break
            if not found:
                existing_catalog.append(nm)

        with open(cat_file, "w", encoding="utf-8") as f:
            json.dump(existing_catalog, f, indent=2)

        # Merge asset map
        assets_file = os.path.join(cdir, "hdri_assets.json")
        existing_assets = {}
        if os.path.exists(assets_file):
            try:
                with open(assets_file, "r", encoding="utf-8") as f:
                    existing_assets = json.load(f)
            except:
                existing_assets = {}

        existing_assets.update(new_assets)
        with open(assets_file, "w", encoding="utf-8") as f:
            json.dump(existing_assets, f)

    print(f"\n=======================================================")
    print(f"Batch 6 SUCCESS! 5 new environments added (Total now: {len(existing_catalog)})")


if __name__ == "__main__":
    main()
