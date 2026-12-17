"""
Process 5 User Real-World 360 Captures into VEX Gen HDRI & RAT Studio:
1. Autumn Beech Forest (media_1793174960529_389e4c09.jpg)
2. Mossy Wetland Pond (media_1793174970480_96981737.jpg)
3. Ancient Oak Meadow (media_1793174983532_0525a547.jpg)
4. Summer Deciduous Trail (media_1793174999839_cacb3a26.png)
5. Deep Conifer Ridge (media_1793175012383_82c7a2b3.png)
"""

import os
import sys

sys.path.insert(0, r"D:\KV House\VEX Gen")
from scripts.build_custom_hdri import process_hdri_environment

USER_UPLOADS = r"C:\Users\KAHAN\.gemini\antigravity\brain\a588194b-ebdd-442c-8851-4673c501bde8\.user_uploaded"
OUT_DIR = r"D:\KV House\VEX Gen\public\hdris"

BATCH = [
    {
        "env_id": "autumn_beech_forest",
        "title": "Autumn Beech Forest & Golden Ground Canopy",
        "category": "Autumn & Forest",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793174960529_389e4c09.jpg"),
        "peak_radiance_nits": 520.0,
        "ev_range": "-3.2 EV to +17.5 EV",
        "time_of_day": "Morning Sun",
        "weather": "Autumn / Clear",
        "accent_color": "#f59e0b",
        "recommended_intensity": 1.0,
        "description": "Warm morning sunburst piercing through autumn beech trees onto an expansive forest floor covered in copper and amber leaves.",
    },
    {
        "env_id": "mossy_wetland_pond",
        "title": "Mossy Wetland Pool & Algae Reflection",
        "category": "Wetlands & Water",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793174970480_96981737.jpg"),
        "peak_radiance_nits": 340.0,
        "ev_range": "-2.5 EV to +14.2 EV",
        "time_of_day": "Overcast Midday",
        "weather": "Overcast / Damp",
        "accent_color": "#84cc16",
        "recommended_intensity": 1.1,
        "description": "Tranquil forest wetland pond covered with vibrant emerald duckweed and algae, surrounded by bare trees reflecting smooth diffuse daylight.",
    },
    {
        "env_id": "ancient_oak_meadow",
        "title": "Ancient Spreading Oak Meadow & Sunset Glare",
        "category": "Meadow & Clearing",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793174983532_0525a547.jpg"),
        "peak_radiance_nits": 680.0,
        "ev_range": "-2.0 EV to +18.0 EV",
        "time_of_day": "Sunset",
        "weather": "Clear / Golden Hour",
        "accent_color": "#eab308",
        "recommended_intensity": 1.15,
        "description": "Expansive sunny clearing featuring an ancient spreading oak tree with low-angle golden sunset rays filtering through the tree line.",
    },
    {
        "env_id": "summer_deciduous_trail",
        "title": "Lush Summer Deciduous Forest Trail",
        "category": "Nature & Forest",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793174999839_cacb3a26.png"),
        "peak_radiance_nits": 380.0,
        "ev_range": "-3.0 EV to +15.5 EV",
        "time_of_day": "Daylight",
        "weather": "Diffuse / Overcast",
        "accent_color": "#10b981",
        "recommended_intensity": 1.0,
        "description": "Dense emerald summer deciduous woodland with branching earth footpaths, tall slender trunks, and rich ambient daylight irradiance.",
    },
    {
        "env_id": "mossy_conifer_hill",
        "title": "Deep Conifer Ridge & Mossy Glade",
        "category": "Conifer & Alpine",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793175012383_82c7a2b3.png"),
        "peak_radiance_nits": 450.0,
        "ev_range": "-3.8 EV to +16.5 EV",
        "time_of_day": "Afternoon",
        "weather": "Dappled Sunlight",
        "accent_color": "#059669",
        "recommended_intensity": 1.05,
        "description": "Boreal spruce and fir grove ascending a mossy hillock, with high-contrast tree canopy shadows and directional shafts of sunbeams.",
    },
]

if __name__ == "__main__":
    print(f"Starting batch conversion of {len(BATCH)} environments...")
    for item in BATCH:
        print(f"\n==========================================")
        print(f"Processing: {item['title']} ({item['env_id']})")
        print(f"==========================================")
        meta = process_hdri_environment(
            env_id=item["env_id"],
            title=item["title"],
            category=item["category"],
            pano_img_path=item["pano_img_path"],
            out_dir=OUT_DIR,
            target_res=(2048, 1024),
            peak_radiance_nits=item["peak_radiance_nits"],
            ev_range=item["ev_range"],
            time_of_day=item["time_of_day"],
            weather=item["weather"],
            accent_color=item["accent_color"],
            description=item["description"],
            recommended_intensity=item["recommended_intensity"],
        )
        print(f"Done: {meta['id']}")
    print("\nAll 5 environments processed successfully!")
