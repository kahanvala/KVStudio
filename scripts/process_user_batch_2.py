"""
Process User 360 Captures Batch 2 into VEX Gen HDRI & RAT Studio:
6. Tall Pine Forest & Radial Shadows (media_1793178773075_f6fb2843.png)
7. Conifer Hillside Slope & Sunburst (media_1793178784056_b68014bc.jpg)
8. Woodland Creek Cascade & Timber Bridge (media_1793178822762_41dad72a.jpg)
9. Lakeside Timber Overlook & Stream (media_1793178831447_2e9bdfda.jpg)
10. Sandy Lake Bluff & Cirrocumulus Sunset (media_1793178857847_d780ee15.jpg)
"""

import os
import sys

sys.path.insert(0, r"D:\KV House\VEX Gen")
from scripts.build_custom_hdri import process_hdri_environment

USER_UPLOADS = r"C:\Users\KAHAN\.gemini\antigravity\brain\a588194b-ebdd-442c-8851-4673c501bde8\.user_uploaded"
OUT_DIR = r"D:\KV House\VEX Gen\public\hdris"

BATCH = [
    {
        "env_id": "tall_pine_shadows",
        "title": "Tall Pine Forest & Long Radial Sun Shadows",
        "category": "Nature & Forest",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793178773075_f6fb2843.png"),
        "peak_radiance_nits": 480.0,
        "ev_range": "-3.0 EV to +17.0 EV",
        "time_of_day": "Morning Sun",
        "weather": "Clear / Sunbeams",
        "accent_color": "#3b82f6",
        "recommended_intensity": 1.05,
        "description": "Tall vertical pine trees casting dramatic long radial morning shadows across a vibrant sunlit grassy forest floor under a vivid blue sky.",
    },
    {
        "env_id": "conifer_slope_sunburst",
        "title": "Conifer Hillside Slope & Direct Sunburst",
        "category": "Conifer & Alpine",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793178784056_b68014bc.jpg"),
        "peak_radiance_nits": 620.0,
        "ev_range": "-3.5 EV to +18.5 EV",
        "time_of_day": "Afternoon",
        "weather": "Direct Sun / High Contrast",
        "accent_color": "#10b981",
        "recommended_intensity": 1.1,
        "description": "Deep evergreen hillside with dramatic high-contrast solar flare piercing through dark tree trunks onto a mossy forest floor.",
    },
    {
        "env_id": "forest_stream_cascade",
        "title": "Woodland Creek Cascade & Timber Bridge",
        "category": "Streams & Water",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793178822762_41dad72a.jpg"),
        "peak_radiance_nits": 410.0,
        "ev_range": "-2.8 EV to +16.0 EV",
        "time_of_day": "Midday",
        "weather": "Dappled Sunlight",
        "accent_color": "#06b6d4",
        "recommended_intensity": 1.0,
        "description": "Verdant woodland brook with clear running water cascading over mossy rocks alongside a footpath and rustic wooden footbridge.",
    },
    {
        "env_id": "lakeside_bridge_promenade",
        "title": "Lakeside Timber Overlook & Twin Forest Paths",
        "category": "Wetlands & Water",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793178831447_2e9bdfda.jpg"),
        "peak_radiance_nits": 450.0,
        "ev_range": "-2.5 EV to +16.5 EV",
        "time_of_day": "Daylight",
        "weather": "Clear / Sunny",
        "accent_color": "#0284c7",
        "recommended_intensity": 1.0,
        "description": "Curved timber railing overlooking a tranquil forest lake inlet where a gentle stream feeds through lush green woodland banks.",
    },
    {
        "env_id": "lake_cliff_sunset",
        "title": "Sandy Lake Bluff & Cirrocumulus Sunset",
        "category": "Sunset & Coast",
        "pano_img_path": os.path.join(USER_UPLOADS, "media_1793178857847_d780ee15.jpg"),
        "peak_radiance_nits": 720.0,
        "ev_range": "-2.0 EV to +18.8 EV",
        "time_of_day": "Sunset",
        "weather": "Golden Hour / Textured Clouds",
        "accent_color": "#f97316",
        "recommended_intensity": 1.2,
        "description": "Spectacular low-angle sunset over an open lake bounded by steep sandy pine bluffs and intricate golden cirrocumulus cloud patterns.",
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
    print("\nAll 5 environments in Batch 2 processed successfully!")
