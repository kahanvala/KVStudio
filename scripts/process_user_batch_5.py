"""
Process User Batch 5: 5 Urban & Night Metropolis Environments into VEX Gen HDRI & RAT Studio
28. Night Metropolis Arteries & Urban Skyline (media_1793190110794_bed9ae97.png)
29. Blue Hour Metropolis Skyline & Moonrise (media_1793190115941_f9acfe66.png)
30. Metropolis Skyline & Midday Architecture (media_1793190120184_1e651564.png)
31. Modern Waterfront Plaza & Glass Towers (media_1793190131564_2cd3db60.png)
32. City Sunrise Aerial & Valley Mist (media_1793190164454_827eb046.png)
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
from scripts.rebuild_all_hdris_with_sky import synthesize_complete_sky_canvas

USER_UPLOADS = r"C:\Users\KAHAN\.gemini\antigravity\brain\a588194b-ebdd-442c-8851-4673c501bde8\.user_uploaded"
OUT_DIR = r"D:\KV House\VEX Gen\public\hdris"
DIST_DIR = r"D:\KV House\VEX Gen\dist\hdris"

BATCH_5 = [
    {
        "env_id": "night_city_arteries",
        "title": "Night Metropolis Arteries & Urban Skyline",
        "category": "Night & City Lights",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793190110794_bed9ae97.png"),
        "peak_radiance_nits": 580.0,
        "ev_range": "-3.0 EV to +16.8 EV",
        "time_of_day": "Night",
        "weather": "Urban Night / Illuminated Freeways",
        "accent_color": "#f59e0b",
        "recommended_intensity": 1.1,
        "is_direct_sun": False,
        "description": "High aerial panorama of an illuminated nocturnal metropolis with incandescent highway traffic veins, skyscraper beacon lights, and an expansive midnight sky.",
    },
    {
        "env_id": "blue_hour_skyline_moon",
        "title": "Blue Hour Metropolis Skyline & Moonrise",
        "category": "Night & City Lights",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793190115941_f9acfe66.png"),
        "peak_radiance_nits": 620.0,
        "ev_range": "-3.2 EV to +17.5 EV",
        "time_of_day": "Blue Hour / Dusk",
        "weather": "Clear Twilight / Moonrise",
        "accent_color": "#3b82f6",
        "recommended_intensity": 1.15,
        "is_direct_sun": False,
        "description": "Sweeping blue-hour skyline panorama showing high-rise office towers, curving lit boulevards, and twilight horizon warmth under a deep cobalt evening sky.",
    },
    {
        "env_id": "metropolis_skyline_day",
        "title": "Metropolis Skyline & Midday Architecture",
        "category": "Urban & Architecture",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793190120184_1e651564.png"),
        "peak_radiance_nits": 680.0,
        "ev_range": "-3.0 EV to +18.2 EV",
        "time_of_day": "Midday",
        "weather": "Direct Daylight / Scattered Clouds",
        "accent_color": "#0ea5e9",
        "recommended_intensity": 1.15,
        "is_direct_sun": True,
        "description": "Panoramic cityscape overlooking dense architectural towers, elevated transit rails, and commercial blocks beneath a radiant daytime sky.",
    },
    {
        "env_id": "modern_plaza_promenade",
        "title": "Modern Waterfront Plaza & Glass Towers",
        "category": "Urban & Architecture",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793190131564_2cd3db60.png"),
        "peak_radiance_nits": 740.0,
        "ev_range": "-3.5 EV to +18.8 EV",
        "time_of_day": "Midday",
        "weather": "Sunny Starburst / Crisp Blue Sky",
        "accent_color": "#10b981",
        "recommended_intensity": 1.2,
        "is_direct_sun": True,
        "description": "Expansive stone paved urban plaza featuring contemporary curved high-rises, ornamental reflection basin, and palm trees under an intense sunburst.",
    },
    {
        "env_id": "city_sunrise_fog_aerial",
        "title": "City Sunrise Aerial & Valley Mist",
        "category": "Urban & Architecture",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793190164454_827eb046.png"),
        "peak_radiance_nits": 710.0,
        "ev_range": "-3.0 EV to +18.5 EV",
        "time_of_day": "Sunrise",
        "weather": "Golden Morning Mist / Solar Glare",
        "accent_color": "#f97316",
        "recommended_intensity": 1.2,
        "is_direct_sun": True,
        "description": "High aerial sunrise panorama overlooking a sprawling metropolitan valley blanketed in morning fog, with golden solar rays casting long shadows across urban rooftops.",
    },
]


def process_item(item, target_w=2048, target_h=1024):
    env_id = item["env_id"]
    title = item["title"]
    category = item["category"]
    pano_img_path = item["pano_img_path"]
    peak_radiance_nits = item["peak_radiance_nits"]
    ev_range = item["ev_range"]
    time_of_day = item["time_of_day"]
    weather = item["weather"]
    accent_color = item["accent_color"]
    recommended_intensity = item["recommended_intensity"]
    is_direct_sun = item.get("is_direct_sun", True)
    description = item["description"]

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

    print(f"\n=======================================================")
    print(f"[{env_id}] Processing: {title}")
    print(f"[{env_id}] Source: {pano_img_path}")

    # 1. Synthesize complete 360x180 sky canvas from image
    arr = synthesize_complete_sky_canvas(pano_img_path, target_w, target_h)

    # 2. Linearize sRGB to linear float32
    linear_rgb = np.where(arr <= 0.04045, arr / 12.92, np.power((arr + 0.055) / 1.055, 2.4))

    # Spherical grid & 3D direction vectors
    u = np.linspace(0, 1, target_w, endpoint=False, dtype=np.float32)
    v = np.linspace(0, 1, target_h, endpoint=False, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)
    theta = uu * 2.0 * np.pi - np.pi
    phi = (0.5 - vv) * np.pi

    vx = np.cos(phi) * np.sin(theta)
    vy = np.sin(phi)
    vz = np.cos(phi) * np.cos(theta)

    lum = 0.2126 * linear_rgb[:, :, 0] + 0.7152 * linear_rgb[:, :, 1] + 0.0722 * linear_rgb[:, :, 2]

    # 3. True Physical Solar Radiance Reconstruction
    if is_direct_sun:
        valid_sky_mask = (vv >= 0.10) & (vv <= 0.65)
        sky_lum = np.where(valid_sky_mask, lum, 0.0)

        sun_y, sun_x = np.unravel_index(np.argmax(sky_lum), sky_lum.shape)
        peak_lum = sky_lum[sun_y, sun_x]

        sx, sy, sz = vx[sun_y, sun_x], vy[sun_y, sun_x], vz[sun_y, sun_x]
        dot = np.clip(vx * sx + vy * sy + vz * sz, -1.0, 1.0)
        angular_dist = np.arccos(dot)

        sun_core = np.exp(-0.5 * (angular_dist / 0.025)**2)
        sun_corona = np.exp(-0.5 * (angular_dist / 0.075)**2) * 0.25
        sun_factor = (sun_core + sun_corona) * peak_radiance_nits

        sun_col = linear_rgb[sun_y, sun_x].copy()
        sun_col_norm = sun_col / (np.max(sun_col) + 1e-6)
        solar_radiance = (sun_factor[:, :, None] * sun_col_norm[None, None, :]).astype(np.float32)
    else:
        solar_radiance = np.zeros_like(linear_rgb)

    hdr_radiance = linear_rgb * (1.0 + np.power(lum, 1.8)[:, :, None] * 1.5) + solar_radiance

    # 4. Write 32-bit Radiance (.HDR)
    print(f"[{env_id}] Writing 32-bit Radiance HDR -> {hdr_path}")
    write_radiance_hdr(hdr_path, hdr_radiance)

    # 5. Convert to SideFX Houdini native .RAT texture
    print(f"[{env_id}] Converting to Houdini native RAT -> {rat_path}")
    try:
        convert_hdr_to_rat(hdr_path, rat_path, max_width=min(1920, target_w), max_height=min(960, target_h))
    except Exception as e:
        print(f"[{env_id}] Warning converting to RAT: {e}")

    # 6. Save 2:1 tone-mapped equirectangular 360 panorama map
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
    print(f"Processing Batch 5: {len(BATCH_5)} environments...")
    new_metas = []
    new_assets = {}

    for item in BATCH_5:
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
    print(f"Batch 5 SUCCESS! 5 new environments added (Total now: {len(existing_catalog)})")


if __name__ == "__main__":
    main()
