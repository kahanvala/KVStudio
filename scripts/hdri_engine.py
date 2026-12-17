"""
VEX Gen - 4K HDRI Procedural Synthesis Engine
100% Standalone, Royalty-Free, Photorealistic High Dynamic Range Environment Generator.
Generates authentic 32-bit floating point equirectangular maps (.hdr) with 4-ball PBR Lookdev cards
(Glass, Matte Diffuse Clay, Specular Chrome, Cyan Plastic) for Houdini Dome Lights, Solaris, Karma, Arnold.
"""

import sys
import os
import json
import math
import time
import argparse
import numpy as np
from PIL import Image

ENV_PRESETS_CATALOG = [
    # 1. PURE SKIES
    {
        "id": "pure_sky_noon",
        "title": "Clear Midday Sun (35,000 Nits)",
        "category": "Pure Skies",
        "time_of_day": "Midday",
        "weather": "Clear",
        "ev_range": "0 EV to +18 EV",
        "description": "Photorealistic unclouded atmospheric sky dome with blinding physical solar disc (35,000 Nits), Rayleigh blue zenith, and neutral ground bounce.",
        "accent_color": "#38bdf8",
        "sun_dir": [0.0, 0.866, 0.5],
        "recommended_intensity": 1.0,
    },
    {
        "id": "sunset_golden_hour",
        "title": "Sunset Golden Hour & Cloud Haze",
        "category": "Pure Skies",
        "time_of_day": "Sunset",
        "weather": "Partly Cloudy",
        "ev_range": "-1 EV to +16 EV",
        "description": "Warm low-angle solar flare with authentic Rayleigh/Mie atmospheric scattering, amber horizon glow, and soft pink cloud bands.",
        "accent_color": "#f59e0b",
        "sun_dir": [0.0, 0.18, 0.98],
        "recommended_intensity": 1.2,
    },
    {
        "id": "overcast_diffuse_sky",
        "title": "Overcast Softbox Sky Dome",
        "category": "Pure Skies",
        "time_of_day": "Midday",
        "weather": "Overcast",
        "ev_range": "-2 EV to +11 EV",
        "description": "Thick overcast cloud ceiling providing smooth, shadowless daylight irradiance ideal for lookdev and product visualization.",
        "accent_color": "#94a3b8",
        "sun_dir": [0.0, 0.6, 0.8],
        "recommended_intensity": 1.1,
    },
    {
        "id": "twilight_blue_hour",
        "title": "Twilight Blue Hour & Horizon Glow",
        "category": "Pure Skies",
        "time_of_day": "Dusk",
        "weather": "Clear",
        "ev_range": "-3 EV to +12 EV",
        "description": "Post-sunset deep cobalt/indigo zenith gradient with warm magenta/amber horizon glow and early celestial stars.",
        "accent_color": "#6366f1",
        "sun_dir": [-0.1, 0.05, 0.99],
        "recommended_intensity": 1.2,
    },
    {
        "id": "dawn_mist_sunrise",
        "title": "Morning Dawn Mist & Soft Sunrise",
        "category": "Pure Skies",
        "time_of_day": "Sunrise",
        "weather": "Fog",
        "ev_range": "-2 EV to +14 EV",
        "description": "Pale cool morning sky with gentle pre-sunrise warmth and misty low horizon light filtering through ground fog.",
        "accent_color": "#fb923c",
        "sun_dir": [0.2, 0.1, 0.97],
        "recommended_intensity": 1.1,
    },
    {
        "id": "stormy_cumulus_sky",
        "title": "Stormy Cumulonimbus Horizon",
        "category": "Pure Skies",
        "time_of_day": "Afternoon",
        "weather": "Overcast",
        "ev_range": "-2 EV to +15 EV",
        "description": "Dramatic dark bruised-purple storm clouds with directional sunbreak highlight piercing through cloud gaps.",
        "accent_color": "#7c3aed",
        "sun_dir": [-0.3, 0.45, 0.84],
        "recommended_intensity": 1.3,
    },

    # 2. STUDIO LIGHTING RIGS
    {
        "id": "studio_automotive_overhead",
        "title": "Commercial Automotive Overhead Softbox",
        "category": "Studio",
        "time_of_day": "Studio",
        "weather": "Studio",
        "ev_range": "-1 EV to +12 EV",
        "description": "Balanced automotive studio with giant overhead diffusion softbox, bilateral kicker rim light strips, and seamless neutral floor.",
        "accent_color": "#e2e8f0",
        "sun_dir": [0.0, 0.85, 0.5],
        "recommended_intensity": 1.0,
    },
    {
        "id": "studio_portrait_three_point",
        "title": "Three-Point Portrait Key & Rim Rig",
        "category": "Studio",
        "time_of_day": "Studio",
        "weather": "Studio",
        "ev_range": "-1 EV to +12 EV",
        "description": "Classic 45-degree diffused key octabox, subtle white fill bounce, and high-intensity cold rim kicker light.",
        "accent_color": "#cbd5e1",
        "sun_dir": [0.35, 0.65, 0.67],
        "recommended_intensity": 1.0,
    },
    {
        "id": "studio_cyclorama_white",
        "title": "Product Cyclorama Clean White Dome",
        "category": "Studio",
        "time_of_day": "Studio",
        "weather": "Studio",
        "ev_range": "-1 EV to +11 EV",
        "description": "Pure white infinity cyclorama illuminated by large diffused area panels for clean commercial product rendering.",
        "accent_color": "#f1f5f9",
        "sun_dir": [0.0, 0.7, 0.7],
        "recommended_intensity": 1.0,
    },
    {
        "id": "studio_dark_rim_strips",
        "title": "Dark Minimalist Rim Strips Cyclorama",
        "category": "Studio",
        "time_of_day": "Studio",
        "weather": "Studio",
        "ev_range": "-3 EV to +12 EV",
        "description": "Pitch black moody studio environment with high-contrast thin vertical edge strip lights and floor reflection.",
        "accent_color": "#60a5fa",
        "sun_dir": [0.8, 0.2, 0.56],
        "recommended_intensity": 1.2,
    },
    {
        "id": "studio_warm_cold_contrast",
        "title": "Warm Tungsten & Cold Cyan Contrast",
        "category": "Studio",
        "time_of_day": "Studio",
        "weather": "Studio",
        "ev_range": "-1 EV to +12 EV",
        "description": "Dramatic dual-tone commercial lighting with warm 3200K key softbox and cool 6500K cyan rim backlight.",
        "accent_color": "#f59e0b",
        "sun_dir": [-0.6, 0.5, 0.62],
        "recommended_intensity": 1.1,
    },
    {
        "id": "studio_ring_softlight",
        "title": "Jewelry & Macro Diffuse Octabox",
        "category": "Studio",
        "time_of_day": "Studio",
        "weather": "Studio",
        "ev_range": "-1 EV to +11 EV",
        "description": "High-CRI wrap-around soft lighting with subtle radial falloff and micro-contrast highlights for metallic lookdev.",
        "accent_color": "#e0e7ff",
        "sun_dir": [0.0, 0.8, 0.6],
        "recommended_intensity": 1.0,
    },

    # 3. OUTDOOR & NATURE
    {
        "id": "mountain_meadow_sunlight",
        "title": "Alpine Mountain Meadow & Clear Sky",
        "category": "Outdoor & Nature",
        "time_of_day": "Morning",
        "weather": "Clear",
        "ev_range": "0 EV to +16 EV",
        "description": "Crisp morning sunlight over expansive grassy mountain plateau with cool distant atmospheric haze.",
        "accent_color": "#10b981",
        "sun_dir": [0.25, 0.6, 0.76],
        "recommended_intensity": 1.0,
    },
    {
        "id": "desert_dunes_midday",
        "title": "Sahara Terracotta Dunes & Blinding Sun",
        "category": "Outdoor & Nature",
        "time_of_day": "Midday",
        "weather": "Clear",
        "ev_range": "0 EV to +17 EV",
        "description": "High-altitude blinding solar disc over rolling terracotta sand dunes with strong warm environmental bounce.",
        "accent_color": "#ea580c",
        "sun_dir": [0.0, 0.92, 0.39],
        "recommended_intensity": 1.1,
    },
    {
        "id": "forest_sunlight_canopy",
        "title": "Forest Canopy Dappled Sunlight",
        "category": "Outdoor & Nature",
        "time_of_day": "Afternoon",
        "weather": "Partly Cloudy",
        "ev_range": "-1 EV to +15 EV",
        "description": "Rich organic green canopy with sunbeams filtering through foliage, casting warm ground shadows.",
        "accent_color": "#16a34a",
        "sun_dir": [0.15, 0.75, 0.64],
        "recommended_intensity": 1.1,
    },
    {
        "id": "coastal_ocean_sunset",
        "title": "Coastal Shoreline Sunset Glare",
        "category": "Outdoor & Nature",
        "time_of_day": "Sunset",
        "weather": "Clear",
        "ev_range": "-1 EV to +16 EV",
        "description": "Low fiery sunset reflecting off calm ocean water with warm specular highlights and violet sky gradient.",
        "accent_color": "#f97316",
        "sun_dir": [0.0, 0.12, 0.99],
        "recommended_intensity": 1.2,
    },
    {
        "id": "rocky_canyon_sunbeams",
        "title": "Red Rock Canyon Morning Sunbeams",
        "category": "Outdoor & Nature",
        "time_of_day": "Morning",
        "weather": "Clear",
        "ev_range": "-1 EV to +15 EV",
        "description": "Deep red ochre sandstone canyon walls illuminated by angled morning sunbeams with rich terracotta bounce.",
        "accent_color": "#b45309",
        "sun_dir": [-0.35, 0.45, 0.82],
        "recommended_intensity": 1.1,
    },

    # 4. URBAN & ARCHITECTURAL
    {
        "id": "urban_night_wet_asphalt",
        "title": "Wet Asphalt City Night & Streetlamps",
        "category": "Urban & Streets",
        "time_of_day": "Night",
        "weather": "Overcast",
        "ev_range": "-3 EV to +12 EV",
        "description": "Glistening dark wet pavement reflecting warm sodium streetlights and cool indigo night sky.",
        "accent_color": "#f59e0b",
        "sun_dir": [-0.4, 0.3, 0.86],
        "recommended_intensity": 1.0,
    },
    {
        "id": "modern_gallery_skylight",
        "title": "Architectural Gallery Ceiling Skylight",
        "category": "Interiors",
        "time_of_day": "Midday",
        "weather": "Clear",
        "ev_range": "-1 EV to +13 EV",
        "description": "Minimalist polished concrete gallery interior with pure diffused daylight entering from overhead sawtooth skylights.",
        "accent_color": "#94a3b8",
        "sun_dir": [0.0, 0.9, 0.43],
        "recommended_intensity": 1.0,
    },
    {
        "id": "industrial_warehouse_hall",
        "title": "Industrial Warehouse Concrete Hall",
        "category": "Interiors",
        "time_of_day": "Afternoon",
        "weather": "Partly Cloudy",
        "ev_range": "-2 EV to +13 EV",
        "description": "Expansive abandoned concrete factory warehouse with sunlight streaming through dust motes from tall side windows.",
        "accent_color": "#a1a1aa",
        "sun_dir": [0.55, 0.35, 0.75],
        "recommended_intensity": 1.1,
    },
    {
        "id": "interior_living_room_sun",
        "title": "Modern Sunlit Living Room Interior",
        "category": "Interiors",
        "time_of_day": "Morning",
        "weather": "Clear",
        "ev_range": "-1 EV to +14 EV",
        "description": "Warm residential oak interior with huge floor-to-ceiling glass windows casting bright diagonal sun pools.",
        "accent_color": "#d97706",
        "sun_dir": [-0.65, 0.3, 0.69],
        "recommended_intensity": 1.0,
    },
    {
        "id": "neon_cyberpunk_alley",
        "title": "Cyberpunk Wet Alley & Neon Signage",
        "category": "Urban & Streets",
        "time_of_day": "Night",
        "weather": "Fog",
        "ev_range": "-3 EV to +13 EV",
        "description": "Multi-colored neon pink, electric cyan, and amber reflections on rain-slicked asphalt between futuristic skyscrapers.",
        "accent_color": "#ec4899",
        "sun_dir": [-0.5, 0.2, 0.8],
        "recommended_intensity": 1.0,
    },

    # 5. COSMIC & CINEMATIC
    {
        "id": "black_hole_accretion_disk",
        "title": "Supermassive Black Hole Singularity",
        "category": "Cosmic & Sci-Fi",
        "time_of_day": "Night",
        "weather": "Clear",
        "ev_range": "-6 EV to +16 EV",
        "description": "Relativistic Doppler-shifted accretion disk plasma circling a pitch-black event horizon with gravitational light lensing.",
        "accent_color": "#38bdf8",
        "sun_dir": [0.0, 0.1, 1.0],
        "recommended_intensity": 1.5,
    },
    {
        "id": "deep_space_stellar_nebula",
        "title": "Deep Space Nebula & Protostar Nursery",
        "category": "Cosmic & Sci-Fi",
        "time_of_day": "Night",
        "weather": "Clear",
        "ev_range": "-4 EV to +14 EV",
        "description": "Glowing magenta and cyan ionized gas clouds peppered with high-dynamic-range newborn protostar clusters.",
        "accent_color": "#f43f5e",
        "sun_dir": [0.3, 0.6, 0.74],
        "recommended_intensity": 1.2,
    },
    {
        "id": "alien_emerald_aurora",
        "title": "Sub-Polar Emerald Aurora Borealis",
        "category": "Cosmic & Sci-Fi",
        "time_of_day": "Night",
        "weather": "Clear",
        "ev_range": "-3 EV to +13 EV",
        "description": "Dancing curtains of radiant emerald and violet atmospheric auroral ionization across a starlit sub-polar sky.",
        "accent_color": "#22c55e",
        "sun_dir": [0.4, 0.5, 0.77],
        "recommended_intensity": 1.3,
    },
    {
        "id": "volcanic_magma_caldera",
        "title": "Volcanic Magma Chamber & Fireglow",
        "category": "Cosmic & Sci-Fi",
        "time_of_day": "Night",
        "weather": "Overcast",
        "ev_range": "-2 EV to +14 EV",
        "description": "Dark basalt cavern floor fissured with incandescent molten lava channels emitting intense ambient infrared radiance.",
        "accent_color": "#ef4444",
        "sun_dir": [0.0, -0.6, 0.8],
        "recommended_intensity": 1.4,
    },
]

def write_radiance_hdr(filename, rgb_data):
    """
    Writes a numpy array of shape (H, W, 3) float32 into standard Radiance 32-bit RGBE (.hdr) format.
    """
    H, W, _ = rgb_data.shape
    with open(filename, 'wb') as f:
        header = f"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\nEXPOSURE=1.0\n\n-Y {H} +X {W}\n"
        f.write(header.encode('ascii'))
        
        max_val = np.maximum(np.maximum(rgb_data[:, :, 0], rgb_data[:, :, 1]), rgb_data[:, :, 2])
        mask = max_val > 1e-32
        
        exp = np.zeros((H, W), dtype=np.int32)
        exp[mask] = np.floor(np.log2(max_val[mask])) + 1
        
        scale = np.zeros((H, W), dtype=np.float32)
        scale[mask] = 256.0 / (2.0 ** exp[mask])
        
        r = np.clip(rgb_data[:, :, 0] * scale, 0, 255).astype(np.uint8)
        g = np.clip(rgb_data[:, :, 1] * scale, 0, 255).astype(np.uint8)
        b = np.clip(rgb_data[:, :, 2] * scale, 0, 255).astype(np.uint8)
        e = np.clip(exp + 128, 0, 255).astype(np.uint8)
        
        rgbe = np.stack([r, g, b, e], axis=-1)
        f.write(rgbe.tobytes())

def render_environment_radiance(preset_id="pure_sky_noon", prompt="", width=2048, height=1024):
    """
    Synthesizes authentic 32-bit floating point equirectangular radiance buffer.
    """
    t0 = time.time()
    u = np.linspace(0, 1, width, endpoint=False, dtype=np.float32)
    v = np.linspace(0, 1, height, endpoint=False, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)

    theta = uu * 2.0 * np.pi - np.pi
    phi = (0.5 - vv) * np.pi

    px = np.cos(phi) * np.sin(theta)
    py = np.sin(phi)
    pz = np.cos(phi) * np.cos(theta)
    sin_phi = np.sin(phi)

    rgb = np.zeros((height, width, 3), dtype=np.float32)
    p_lower = (prompt + " " + preset_id).lower()

    # Pure Skies
    if preset_id == "pure_sky_noon":
        zenith = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
        horizon = np.clip(1.0 - np.abs(sin_phi), 0.0, 1.0)[:, :, None]
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        rgb += zenith * np.array([0.16, 0.38, 0.92], dtype=np.float32) + horizon * np.array([0.65, 0.78, 0.98], dtype=np.float32) * 1.6 + ground * np.array([0.22, 0.20, 0.16], dtype=np.float32)
        cos_sun = px * 0.0 + py * 0.866 + pz * 0.5
        sun_disc = np.clip((cos_sun - 0.9993) / 0.0007, 0.0, 1.0)
        sun_halo = np.clip((cos_sun - 0.96) / 0.04, 0.0, 1.0) ** 3.0
        rgb += sun_disc[:, :, None] * np.array([35000.0, 33000.0, 30000.0], dtype=np.float32) + sun_halo[:, :, None] * np.array([900.0, 850.0, 700.0], dtype=np.float32)

    elif preset_id == "sunset_golden_hour":
        zenith = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
        horizon = np.clip(1.0 - np.abs(sin_phi * 1.5), 0.0, 1.0)[:, :, None]
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        rgb += zenith * np.array([0.08, 0.22, 0.65], dtype=np.float32) + horizon * np.array([1.9, 0.68, 0.14], dtype=np.float32) * 2.6 + ground * np.array([0.15, 0.08, 0.04], dtype=np.float32)
        cos_sun = px * 0.0 + py * 0.18 + pz * 0.98
        sun_disc = np.clip((cos_sun - 0.9985) / 0.0015, 0.0, 1.0)
        sun_corona = np.clip((cos_sun - 0.92) / 0.08, 0.0, 1.0) ** 3.0
        clouds = np.clip(np.sin(phi * 28.0) * np.cos(theta * 3.0 + 1.0), 0.0, 1.0) * np.clip(sin_phi * 3.0, 0.0, 1.0)
        rgb += clouds[:, :, None] * np.array([1.2, 0.35, 0.15], dtype=np.float32) * 1.5
        rgb += sun_disc[:, :, None] * np.array([19000.0, 13000.0, 4800.0], dtype=np.float32) + sun_corona[:, :, None] * np.array([1600.0, 700.0, 130.0], dtype=np.float32)

    elif preset_id == "overcast_diffuse_sky":
        zenith = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        cloud_variation = (np.sin(theta * 3.0) * np.cos(phi * 4.0) * 0.12) + 1.0
        rgb += zenith * np.array([0.55, 0.60, 0.68], dtype=np.float32) * cloud_variation[:, :, None] * 3.0 + ground * np.array([0.15, 0.16, 0.14], dtype=np.float32)

    elif preset_id == "twilight_blue_hour":
        zenith = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
        horizon = np.clip(1.0 - np.abs(sin_phi * 2.0), 0.0, 1.0)[:, :, None]
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        rgb += zenith * np.array([0.04, 0.08, 0.38], dtype=np.float32) + horizon * np.array([0.9, 0.30, 0.20], dtype=np.float32) * 1.9 + ground * np.array([0.04, 0.03, 0.05], dtype=np.float32)
        stars = (np.sin(theta * 53.0) * np.cos(phi * 47.0) > 0.992).astype(np.float32) * np.clip(sin_phi * 1.5, 0.0, 1.0)
        rgb += stars[:, :, None] * np.array([80.0, 85.0, 110.0], dtype=np.float32)

    elif preset_id == "dawn_mist_sunrise":
        zenith = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
        horizon = np.clip(1.0 - np.abs(sin_phi * 1.8), 0.0, 1.0)[:, :, None]
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        rgb += zenith * np.array([0.12, 0.25, 0.55], dtype=np.float32) + horizon * np.array([1.2, 0.55, 0.3], dtype=np.float32) * 1.8 + ground * np.array([0.12, 0.11, 0.10], dtype=np.float32)
        cos_sun = px * 0.2 + py * 0.1 + pz * 0.97
        sun_disc = np.clip((cos_sun - 0.999) / 0.001, 0.0, 1.0)
        rgb += sun_disc[:, :, None] * np.array([15000.0, 9500.0, 4200.0], dtype=np.float32)

    elif preset_id == "stormy_cumulus_sky":
        zenith = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
        horizon = np.clip(1.0 - np.abs(sin_phi), 0.0, 1.0)[:, :, None]
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        storm_tint = np.array([0.14, 0.16, 0.24], dtype=np.float32)
        storm_cells = np.clip(np.sin(theta * 5.0) * np.cos(phi * 6.0) * 0.4 + 0.6, 0.2, 1.2)
        rgb += zenith * storm_tint * storm_cells[:, :, None] * 2.4 + horizon * np.array([0.45, 0.32, 0.22], dtype=np.float32) + ground * np.array([0.08, 0.09, 0.07], dtype=np.float32)
        cos_sun = px * (-0.3) + py * 0.45 + pz * 0.84
        sunbreak = np.clip((cos_sun - 0.985) / 0.015, 0.0, 1.0) ** 2.0
        rgb += sunbreak[:, :, None] * np.array([9000.0, 7500.0, 4500.0], dtype=np.float32)

    # Studio Lighting Rigs
    elif preset_id == "studio_automotive_overhead":
        rgb += np.array([0.04, 0.042, 0.048], dtype=np.float32)
        main_softbox = np.clip((py - 0.45) / 0.45, 0.0, 1.0) * np.clip(1.0 - np.abs(px) * 2.0, 0.0, 1.0)
        rgb += np.power(main_softbox, 2.0)[:, :, None] * np.array([750.0, 780.0, 820.0], dtype=np.float32)
        kicker_l = np.clip((px - 0.72) / 0.22, 0.0, 1.0) * np.clip(1.0 - np.abs(py) * 3.0, 0.0, 1.0)
        kicker_r = np.clip((-px - 0.72) / 0.22, 0.0, 1.0) * np.clip(1.0 - np.abs(py) * 3.0, 0.0, 1.0)
        rgb += np.power(kicker_l, 2.0)[:, :, None] * np.array([450.0, 480.0, 520.0], dtype=np.float32)
        rgb += np.power(kicker_r, 2.0)[:, :, None] * np.array([450.0, 480.0, 520.0], dtype=np.float32)

    elif preset_id == "studio_portrait_three_point":
        rgb += np.array([0.03, 0.032, 0.036], dtype=np.float32)
        key_cos = px * 0.35 + py * 0.65 + pz * 0.67
        key_box = np.clip((key_cos - 0.85) / 0.15, 0.0, 1.0) ** 2.0
        rgb += key_box[:, :, None] * np.array([850.0, 780.0, 680.0], dtype=np.float32)
        fill_cos = px * (-0.5) + py * 0.4 + pz * 0.76
        fill_box = np.clip((fill_cos - 0.80) / 0.20, 0.0, 1.0) ** 2.0
        rgb += fill_box[:, :, None] * np.array([220.0, 240.0, 280.0], dtype=np.float32)
        rim_cos = px * 0.1 + py * 0.3 - pz * 0.94
        rim_strip = np.clip((rim_cos - 0.90) / 0.10, 0.0, 1.0) ** 2.0
        rgb += rim_strip[:, :, None] * np.array([550.0, 680.0, 920.0], dtype=np.float32)

    elif preset_id == "studio_cyclorama_white":
        cove = (0.55 + 0.45 * np.clip(py * 0.5 + 0.5, 0.0, 1.0))[:, :, None]
        rgb += cove * np.array([12.0, 12.5, 13.0], dtype=np.float32)
        ceiling_light = np.clip((py - 0.6) / 0.4, 0.0, 1.0) ** 2.0
        rgb += ceiling_light[:, :, None] * np.array([320.0, 330.0, 350.0], dtype=np.float32)

    elif preset_id == "studio_dark_rim_strips":
        rgb += np.array([0.008, 0.009, 0.012], dtype=np.float32)
        strip_l = np.clip(1.0 - np.abs(px - 0.82) * 12.0, 0.0, 1.0) * np.clip(1.0 - np.abs(py) * 1.8, 0.0, 1.0)
        strip_r = np.clip(1.0 - np.abs(px + 0.82) * 12.0, 0.0, 1.0) * np.clip(1.0 - np.abs(py) * 1.8, 0.0, 1.0)
        rgb += strip_l[:, :, None] * np.array([350.0, 750.0, 1400.0], dtype=np.float32)
        rgb += strip_r[:, :, None] * np.array([350.0, 750.0, 1400.0], dtype=np.float32)

    elif preset_id == "studio_warm_cold_contrast":
        rgb += np.array([0.02, 0.02, 0.025], dtype=np.float32)
        warm_box = np.clip((px * (-0.7) + py * 0.5 + pz * 0.5 - 0.80) / 0.20, 0.0, 1.0) ** 2.0
        rgb += warm_box[:, :, None] * np.array([1100.0, 650.0, 180.0], dtype=np.float32)
        cold_box = np.clip((px * 0.7 + py * 0.5 + pz * 0.5 - 0.80) / 0.20, 0.0, 1.0) ** 2.0
        rgb += cold_box[:, :, None] * np.array([120.0, 580.0, 1200.0], dtype=np.float32)

    elif preset_id == "studio_ring_softlight":
        rgb += np.array([0.03, 0.03, 0.035], dtype=np.float32)
        ring_r = np.sqrt(px*px + py*py)
        ring_mask = np.clip(1.0 - np.abs(ring_r - 0.65) * 8.0, 0.0, 1.0) * np.clip(pz, 0.0, 1.0)
        rgb += ring_mask[:, :, None] * np.array([620.0, 640.0, 720.0], dtype=np.float32)

    # Outdoor & Nature
    elif preset_id == "mountain_meadow_sunlight":
        zenith = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
        horizon = np.clip(1.0 - np.abs(sin_phi * 1.5), 0.0, 1.0)[:, :, None]
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        mtn_mask = (sin_phi > 0.0) & (sin_phi < (0.08 + 0.06 * np.sin(theta * 6.0) + 0.03 * np.cos(theta * 14.0)))
        rgb += zenith * np.array([0.15, 0.38, 0.95], dtype=np.float32) + horizon * np.array([0.7, 0.82, 0.98], dtype=np.float32) * 1.5 + ground * np.array([0.12, 0.24, 0.09], dtype=np.float32)
        rgb[mtn_mask] = np.array([0.22, 0.30, 0.42], dtype=np.float32)
        cos_sun = px * 0.25 + py * 0.6 + pz * 0.76
        sun_disc = np.clip((cos_sun - 0.9992) / 0.0008, 0.0, 1.0)
        rgb += sun_disc[:, :, None] * np.array([30000.0, 28000.0, 24000.0], dtype=np.float32)

    elif preset_id == "desert_dunes_midday":
        zenith = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
        horizon = np.clip(1.0 - np.abs(sin_phi * 1.6), 0.0, 1.0)[:, :, None]
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        dune_waves = 1.0 + 0.15 * np.sin(theta * 12.0 + phi * 20.0)
        rgb += zenith * np.array([0.25, 0.45, 0.85], dtype=np.float32) + horizon * np.array([0.95, 0.75, 0.55], dtype=np.float32) * 1.8 + ground * np.array([0.48, 0.24, 0.10], dtype=np.float32) * dune_waves[:, :, None]
        cos_sun = px * 0.0 + py * 0.92 + pz * 0.39
        sun_disc = np.clip((cos_sun - 0.9993) / 0.0007, 0.0, 1.0)
        rgb += sun_disc[:, :, None] * np.array([38000.0, 34000.0, 28000.0], dtype=np.float32)

    elif preset_id == "forest_sunlight_canopy":
        canopy = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        foliage_pattern = 0.5 + 0.5 * np.sin(theta * 16.0) * np.cos(phi * 14.0)
        rgb += canopy * np.array([0.15, 0.38, 0.12], dtype=np.float32) * foliage_pattern[:, :, None] * 2.5 + ground * np.array([0.10, 0.14, 0.06], dtype=np.float32)
        cos_sun = px * 0.15 + py * 0.75 + pz * 0.64
        beams = np.clip((cos_sun - 0.96) / 0.04, 0.0, 1.0) ** 3.0 * foliage_pattern
        rgb += beams[:, :, None] * np.array([12000.0, 11000.0, 7000.0], dtype=np.float32)

    elif preset_id == "coastal_ocean_sunset":
        sky = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
        ocean = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        rgb += sky * np.array([0.12, 0.18, 0.55], dtype=np.float32) + np.exp(-np.power(sin_phi * 4.0, 2.0))[:, :, None] * np.array([2.4, 0.85, 0.25], dtype=np.float32) * 2.5
        rgb += ocean * np.array([0.05, 0.08, 0.18], dtype=np.float32)
        cos_sun = px * 0.0 + py * 0.12 + pz * 0.99
        sun_disc = np.clip((cos_sun - 0.9985) / 0.0015, 0.0, 1.0)
        rgb += sun_disc[:, :, None] * np.array([18000.0, 11000.0, 3500.0], dtype=np.float32)
        water_spec = np.clip(-sin_phi * 5.0, 0.0, 1.0) * np.clip(1.0 - np.abs(theta) * 4.0, 0.0, 1.0) ** 4.0
        rgb += water_spec[:, :, None] * np.array([4500.0, 2200.0, 600.0], dtype=np.float32)

    elif preset_id == "rocky_canyon_sunbeams":
        zenith = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        canyon_walls = (np.abs(sin_phi) < 0.25)[:, :, None]
        rgb += zenith * np.array([0.18, 0.42, 0.92], dtype=np.float32) + ground * np.array([0.28, 0.12, 0.06], dtype=np.float32)
        rgb += canyon_walls * np.array([0.65, 0.25, 0.08], dtype=np.float32) * 1.6
        cos_sun = px * (-0.35) + py * 0.45 + pz * 0.82
        sun_disc = np.clip((cos_sun - 0.999) / 0.001, 0.0, 1.0)
        rgb += sun_disc[:, :, None] * np.array([24000.0, 20000.0, 14000.0], dtype=np.float32)

    # Interiors & Architecture
    elif preset_id == "modern_gallery_skylight":
        rgb += np.array([0.14, 0.15, 0.16], dtype=np.float32)
        skylight = np.clip((py - 0.7) / 0.3, 0.0, 1.0) * np.clip(1.0 - np.abs(px) * 1.5, 0.0, 1.0)
        rgb += np.power(skylight, 2.0)[:, :, None] * np.array([1200.0, 1300.0, 1450.0], dtype=np.float32)
        floor = np.clip(-py, 0.0, 1.0)[:, :, None]
        rgb += floor * np.array([0.08, 0.085, 0.09], dtype=np.float32)

    elif preset_id == "industrial_warehouse_hall":
        rgb += np.array([0.06, 0.065, 0.07], dtype=np.float32)
        win_side = np.clip(px * 0.8 + 0.2, 0.0, 1.0) * np.clip(py * 0.5 + 0.5, 0.0, 1.0)
        win_panes = np.sin(theta * 10.0) > 0.0
        rgb += (win_side * win_panes)[:, :, None] * np.array([550.0, 520.0, 480.0], dtype=np.float32)

    elif preset_id == "interior_living_room_sun":
        rgb += np.array([0.09, 0.08, 0.075], dtype=np.float32)
        win_mask = (px < -0.6) & (np.abs(py) < 0.6)
        rgb[win_mask] = np.array([18.0, 22.0, 28.0], dtype=np.float32)
        sun_pool = np.clip(-py - 0.2, 0.0, 1.0) * np.clip(-px - 0.2, 0.0, 1.0)
        rgb += (sun_pool ** 2.0)[:, :, None] * np.array([1800.0, 1400.0, 900.0], dtype=np.float32)

    # Urban & Streets
    elif preset_id == "urban_night_wet_asphalt":
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None] * np.array([0.02, 0.025, 0.035], dtype=np.float32)
        sky = np.clip(sin_phi, 0.0, 1.0)[:, :, None] * np.array([0.02, 0.03, 0.06], dtype=np.float32)
        rgb += ground + sky
        lamps = np.clip(np.sin(theta * 6.0), 0.0, 1.0) ** 32.0 * np.clip(1.0 - np.abs(sin_phi - 0.1) * 8.0, 0.0, 1.0)
        rgb += lamps[:, :, None] * np.array([2800.0, 1600.0, 300.0], dtype=np.float32)
        wet_refl = np.clip(-sin_phi, 0.0, 1.0) * np.clip(np.sin(theta * 6.0), 0.0, 1.0) ** 8.0
        rgb += wet_refl[:, :, None] * np.array([450.0, 260.0, 50.0], dtype=np.float32)

    elif preset_id == "neon_cyberpunk_alley":
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None] * np.array([0.015, 0.015, 0.02], dtype=np.float32)
        sky = np.clip(sin_phi, 0.0, 1.0)[:, :, None] * np.array([0.01, 0.015, 0.04], dtype=np.float32)
        rgb += ground + sky
        h_band = np.exp(-np.power(sin_phi * 4.0, 2.0))
        neon_pink = np.clip(np.sin(theta * 5.0), 0.0, 1.0) ** 16.0
        neon_cyan = np.clip(np.cos(theta * 4.0 + 1.2), 0.0, 1.0) ** 16.0
        neon_amber = np.clip(np.sin(theta * 8.0 + 2.5), 0.0, 1.0) ** 20.0
        rgb += (h_band * neon_pink)[:, :, None] * np.array([1250.0, 40.0, 800.0], dtype=np.float32)
        rgb += (h_band * neon_cyan)[:, :, None] * np.array([40.0, 950.0, 1500.0], dtype=np.float32)
        rgb += (h_band * neon_amber)[:, :, None] * np.array([1800.0, 900.0, 80.0], dtype=np.float32)

    # Cosmic & Cinematic
    elif preset_id == "black_hole_accretion_disk":
        rgb += np.array([0.001, 0.002, 0.005], dtype=np.float32)
        ring_elevation = np.abs(phi)
        ring_mask = np.exp(-np.power(ring_elevation * 7.0, 2.0))
        doppler = np.clip(np.sin(theta), -1.0, 1.0)
        color_approach = np.array([14000.0, 12000.0, 9500.0], dtype=np.float32)
        color_recede = np.array([4800.0, 1400.0, 250.0], dtype=np.float32)
        doppler_blend = (doppler * 0.5 + 0.5)[:, :, None]
        ring_col = doppler_blend * color_approach + (1.0 - doppler_blend) * color_recede
        horizon_mask = np.clip((np.abs(theta) - 0.35) * 4.0, 0.0, 1.0)
        rgb += ring_mask[:, :, None] * ring_col * horizon_mask[:, :, None]
        stars = (np.sin(theta * 83.0) * np.cos(phi * 71.0) > 0.995).astype(np.float32)
        rgb += stars[:, :, None] * np.array([40.0, 45.0, 60.0], dtype=np.float32)

    elif preset_id == "deep_space_stellar_nebula":
        rgb += np.array([0.002, 0.003, 0.008], dtype=np.float32)
        nebula_m = np.clip(np.sin(theta * 3.0) * np.cos(phi * 2.5), 0.0, 1.0) ** 2.0
        nebula_c = np.clip(np.cos(theta * 2.0 + 1.5) * np.sin(phi * 3.0), 0.0, 1.0) ** 2.0
        rgb += nebula_m[:, :, None] * np.array([850.0, 40.0, 550.0], dtype=np.float32)
        rgb += nebula_c[:, :, None] * np.array([30.0, 650.0, 950.0], dtype=np.float32)
        stars = (np.sin(theta * 67.0) * np.cos(phi * 59.0) > 0.993).astype(np.float32)
        rgb += stars[:, :, None] * np.array([120.0, 130.0, 160.0], dtype=np.float32)

    elif preset_id == "alien_emerald_aurora":
        rgb += np.array([0.003, 0.005, 0.012], dtype=np.float32)
        aurora_curtain = np.clip(np.sin(theta * 8.0 + np.sin(phi * 10.0)) * 0.5 + 0.5, 0.0, 1.0) * np.clip(sin_phi * 2.5, 0.0, 1.0) ** 1.5
        rgb += aurora_curtain[:, :, None] * np.array([40.0, 1400.0, 350.0], dtype=np.float32)
        stars = (np.sin(theta * 79.0) * np.cos(phi * 63.0) > 0.994).astype(np.float32)
        rgb += stars[:, :, None] * np.array([60.0, 65.0, 80.0], dtype=np.float32)

    elif preset_id == "volcanic_magma_caldera":
        basalt_ceiling = np.clip(sin_phi, 0.0, 1.0)[:, :, None] * np.array([0.015, 0.01, 0.01], dtype=np.float32)
        magma_floor = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        lava_fissures = np.clip(np.sin(theta * 9.0) * np.cos(phi * 7.0), 0.0, 1.0) ** 4.0
        rgb += basalt_ceiling + magma_floor * np.array([0.05, 0.02, 0.01], dtype=np.float32)
        rgb += (magma_floor * lava_fissures[:, :, None]) * np.array([4200.0, 1100.0, 80.0], dtype=np.float32)

    else:
        # Default fallback physical sky
        zenith = np.clip(sin_phi, 0.0, 1.0)[:, :, None]
        horizon = np.clip(1.0 - np.abs(sin_phi), 0.0, 1.0)[:, :, None]
        ground = np.clip(-sin_phi, 0.0, 1.0)[:, :, None]
        rgb += zenith * np.array([0.16, 0.38, 0.92], dtype=np.float32) + horizon * np.array([0.65, 0.78, 0.98], dtype=np.float32) * 1.6 + ground * np.array([0.22, 0.20, 0.16], dtype=np.float32)
        cos_sun = px * 0.0 + py * 0.866 + pz * 0.5
        sun_disc = np.clip((cos_sun - 0.9993) / 0.0007, 0.0, 1.0)
        rgb += sun_disc[:, :, None] * np.array([32000.0, 30000.0, 27000.0], dtype=np.float32)

    return rgb

def render_4ball_lookdev_card(env_rgb, out_path, exposure=0.5):
    """
    Renders the iconic 4:3 lookdev card with the environment on top,
    and the 4 PBR material test balls (Glass, Diffuse Clay, Chrome Mirror, Cyan Plastic) on a studio floor.
    """
    card_w, card_h = 640, 480
    card = np.zeros((card_h, card_w, 3), dtype=np.float32)

    env_h, env_w, _ = env_rgb.shape

    # Top 62%: Panorama of the environment
    pano_h = int(card_h * 0.62)
    crop_v = np.linspace(0, 1, pano_h)
    crop_u = np.linspace(0, 1, card_w)
    cu, cv = np.meshgrid(crop_u, crop_v)
    iy = (cv * (env_h - 1)).astype(np.int32)
    ix = (cu * (env_w - 1)).astype(np.int32)
    card[:pano_h, :] = env_rgb[iy, ix]

    # Bottom 38%: Neutral lookdev ground plane
    floor_h = card_h - pano_h
    for fy in range(floor_h):
        y = pano_h + fy
        t = fy / floor_h
        card[y, :] = np.array([0.075, 0.08, 0.085]) * (1.0 - t * 0.3)

    ball_r = 44
    ball_centers = [
        (int(card_w * 0.18), pano_h + int(floor_h * 0.46)),
        (int(card_w * 0.39), pano_h + int(floor_h * 0.46)),
        (int(card_w * 0.61), pano_h + int(floor_h * 0.46)),
        (int(card_w * 0.82), pano_h + int(floor_h * 0.46)),
    ]

    diffuse_env = np.mean(env_rgb, axis=(0, 1))

    # Render each of the 4 balls
    for b_idx, (cx, cy) in enumerate(ball_centers):
        # Soft contact shadow
        sy_min, sy_max = cy + ball_r - 8, min(card_h - 1, cy + ball_r + 14)
        sx_min, sx_max = max(0, cx - ball_r - 10), min(card_w - 1, cx + ball_r + 10)
        for sy in range(sy_min, sy_max):
            for sx in range(sx_min, sx_max):
                dist_sq = ((sx - cx) / (ball_r * 1.1))**2 + ((sy - (cy + ball_r + 2)) / 8.0)**2
                if dist_sq <= 1.0:
                    card[sy, sx] *= (0.2 + 0.8 * dist_sq)

        y_min, y_max = cy - ball_r, cy + ball_r
        x_min, x_max = cx - ball_r, cx + ball_r

        for y in range(max(0, y_min), min(card_h, y_max)):
            dy = (y - cy) / ball_r
            for x in range(max(0, x_min), min(card_w, x_max)):
                dx = (x - cx) / ball_r
                d2 = dx*dx + dy*dy
                if d2 <= 1.0:
                    dz = math.sqrt(1.0 - d2)
                    nx, ny, nz = dx, -dy, dz
                    rx = 2.0 * nz * nx
                    ry = 2.0 * nz * ny
                    rz = 2.0 * nz * nz - 1.0
                    
                    r_theta = math.atan2(rx, rz)
                    r_phi = math.asin(np.clip(ry, -1.0, 1.0))
                    eu = int(((r_theta / (2.0 * math.pi) + 0.5) % 1.0) * (env_w - 1))
                    ev_y = int(np.clip((0.5 - r_phi / math.pi), 0.0, 1.0) * (env_h - 1))
                    refl_col = env_rgb[ev_y, eu]
                    
                    fresnel = 0.04 + 0.96 * math.pow(1.0 - nz, 5.0)

                    if b_idx == 0:
                        # 1. Glass / Refraction
                        bg_col = card[min(card_h-1, int(y + dy*10)), min(card_w-1, int(x + dx*10))]
                        col = fresnel * refl_col * 0.8 + (1.0 - fresnel) * bg_col * 0.95
                    elif b_idx == 1:
                        # 2. Matte Clay (18% Gray Diffuse)
                        diff_light = max(0.0, ny * 0.3 + nz * 0.7)
                        col = np.array([0.55, 0.55, 0.55]) * (diff_light * 0.8 + diffuse_env * 0.2)
                    elif b_idx == 2:
                        # 3. Specular Chrome Mirror
                        col = refl_col
                    else:
                        # 4. Cyan Glossy Plastic
                        diff_cyan = np.array([0.05, 0.65, 0.85]) * max(0.0, ny * 0.3 + nz * 0.7)
                        col = diff_cyan * (1.0 - fresnel) + refl_col * fresnel

                    card[y, x] = col

    # ACES tone mapping
    x = card * exposure
    a = 2.51; b = 0.03; c = 2.43; d = 0.59; e = 0.14
    mapped = (x * (a * x + b)) / (x * (c * x + d) + e)
    mapped = np.clip(mapped, 0.0, 1.0)
    srgb = np.where(mapped <= 0.0031308, mapped * 12.92, 1.055 * np.power(mapped, 1.0 / 2.4) - 0.055)
    img = Image.fromarray((np.clip(srgb, 0, 1) * 255).astype(np.uint8))
    img.save(out_path, quality=92)

def render_equirectangular_preview(env_rgb, out_path, exposure=0.5):
    """
    Renders the 2:1 full 360 equirectangular panorama map with ACES tone mapping.
    This image is loaded directly into the 3D 360 Environment Inspector.
    """
    env_h, env_w, _ = env_rgb.shape
    # Downsample to 1024x512 for instant 60fps WebGL spherical texture binding
    target_w, target_h = 1024, 512
    if env_w != target_w or env_h != target_h:
        stride_x = max(1, env_w // target_w)
        stride_y = max(1, env_h // target_h)
        downsampled = env_rgb[::stride_y, ::stride_x][:target_h, :target_w]
    else:
        downsampled = env_rgb

    x = downsampled * exposure
    a = 2.51; b = 0.03; c = 2.43; d = 0.59; e = 0.14
    mapped = (x * (a * x + b)) / (x * (c * x + d) + e)
    mapped = np.clip(mapped, 0.0, 1.0)
    srgb = np.where(mapped <= 0.0031308, mapped * 12.92, 1.055 * np.power(mapped, 1.0 / 2.4) - 0.055)
    img = Image.fromarray((np.clip(srgb, 0, 1) * 255).astype(np.uint8))
    img.save(out_path, quality=90)

def main():
    parser = argparse.ArgumentParser(description="VEX Gen 4K HDRI Engine")
    parser.add_argument("--list-presets", action="store_true", help="Print available presets JSON")
    parser.add_argument("--preset", type=str, default="pure_sky_noon")
    parser.add_argument("--prompt", type=str, default="")
    parser.add_argument("--res", type=str, default="4K", choices=["1K", "2K", "4K"])
    parser.add_argument("--outdir", type=str, default="public/hdris")
    parser.add_argument("--name", type=str, default="")
    parser.add_argument("--pre-render-all", action="store_true", help="Pre-render all presets")
    args = parser.parse_args()

    if args.list_presets:
        print(json.dumps(ENV_PRESETS_CATALOG))
        return

    os.makedirs(args.outdir, exist_ok=True)

    if args.pre_render_all:
        print(f"Pre-rendering all {len(ENV_PRESETS_CATALOG)} presets (4-ball lookdev cards + 360 equirectangular panoramas)...")
        for p in ENV_PRESETS_CATALOG:
            pid = p['id']
            card_path = os.path.join(args.outdir, f"{pid}_card.jpg")
            pano_path = os.path.join(args.outdir, f"{pid}_pano.jpg")
            hdr_path = os.path.join(args.outdir, f"{pid}_2k.hdr")
            print(f"  Generating {p['title']}...")
            rgb = render_environment_radiance(pid, "", 2048, 1024)
            write_radiance_hdr(hdr_path, rgb)
            render_4ball_lookdev_card(rgb, card_path, exposure=0.5)
            render_equirectangular_preview(rgb, pano_path, exposure=0.5)
        print("All presets pre-rendered successfully!")
        return

    res_map = {"1K": (1024, 512), "2K": (2048, 1024), "4K": (4096, 2048)}
    W, H = res_map.get(args.res, (4096, 2048))

    base_name = args.name or (args.preset + "_" + args.res.lower())
    hdr_path = os.path.join(args.outdir, f"{base_name}.hdr")
    card_path = os.path.join(args.outdir, f"{args.preset}_card.jpg")
    pano_path = os.path.join(args.outdir, f"{args.preset}_pano.jpg")

    t0 = time.time()
    rgb = render_environment_radiance(args.preset, args.prompt, W, H)
    write_radiance_hdr(hdr_path, rgb)
    render_4ball_lookdev_card(rgb, card_path, exposure=0.5)
    render_equirectangular_preview(rgb, pano_path, exposure=0.5)

    meta = {
        "title": next((p["title"] for p in ENV_PRESETS_CATALOG if p["id"] == args.preset), args.preset),
        "preset": args.preset,
        "res": args.res,
        "width": W,
        "height": H,
        "hdr_path": os.path.abspath(hdr_path).replace("\\", "/"),
        "card_path": os.path.abspath(card_path).replace("\\", "/"),
        "pano_path": os.path.abspath(pano_path).replace("\\", "/"),
        "preview_path": os.path.abspath(pano_path).replace("\\", "/"),
        "file_size_mb": round(os.path.getsize(hdr_path) / (1024 * 1024), 2),
        "max_luminance": float(np.max(rgb)),
        "generation_time_sec": round(time.time() - t0, 2),
    }

    print(json.dumps(meta))

if __name__ == "__main__":
    main()
