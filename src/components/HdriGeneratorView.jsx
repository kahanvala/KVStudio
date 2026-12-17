import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Sun,
  Search,
  Download,
  Send,
  Eye,
  RotateCw,
  Compass,
  Sliders,
  Check,
  Copy,
  Layers,
  Sparkles,
  Flame,
  CheckCircle2,
  Folder,
  X,
  Plus,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  ZoomIn,
  ZoomOut,
  GripVertical,
  Grid,
} from 'lucide-react';

const INITIAL_ENVIRONMENTS = [
  {
    id: 'misty_green_forest',
    title: 'Misty Beech Forest & Dappled Canopy',
    category: 'Nature & Forest',
    time_of_day: 'Daylight / Overcast',
    weather: 'Misty / Fog',
    ev_range: '-3.5 EV to +16.8 EV',
    description: 'Lush temperate beech forest with tall mossy tree trunks, dense ground undergrowth, and soft diffused daylight filtering through an emerald canopy.',
    hdr_path: 'public/hdris/misty_green_forest_2k.hdr',
    rat_path: 'public/hdris/misty_green_forest.rat',
    card_img: './hdris/misty_green_forest_card.jpg',
    pano_img: './hdris/misty_green_forest_pano.jpg',
    thumb_img: './hdris/misty_green_forest_thumb.jpg',
    recommended_intensity: 1.0,
    peak_radiance_nits: 367.4,
    accent_color: '#10b981',
  },
  {
    id: 'concrete_parking_garage',
    title: 'Multi-Story Concrete Parking Garage',
    category: 'Urban & Architecture',
    time_of_day: 'Indoor / Skylight',
    weather: 'Indoor',
    ev_range: '-2.8 EV to +18.2 EV',
    description: 'Indoor concrete parking garage with overhead square skylight light wells, fluorescent fixtures, structural columns, and white lane line markings.',
    hdr_path: 'public/hdris/concrete_parking_garage_2k.hdr',
    rat_path: 'public/hdris/concrete_parking_garage.rat',
    card_img: './hdris/concrete_parking_garage_card.jpg',
    pano_img: './hdris/concrete_parking_garage_pano.jpg',
    thumb_img: './hdris/concrete_parking_garage_thumb.jpg',
    recommended_intensity: 1.1,
    peak_radiance_nits: 562.9,
    accent_color: '#f59e0b',
  },
  {
    id: 'autumn_beech_forest',
    title: 'Autumn Beech Forest & Golden Ground Canopy',
    category: 'Autumn & Forest',
    time_of_day: 'Morning Sun',
    weather: 'Autumn / Clear',
    ev_range: '-3.2 EV to +17.5 EV',
    description: 'Warm morning sunburst piercing through autumn beech trees onto an expansive forest floor covered in copper and amber leaves.',
    hdr_path: 'public/hdris/autumn_beech_forest_2k.hdr',
    rat_path: 'public/hdris/autumn_beech_forest.rat',
    card_img: './hdris/autumn_beech_forest_card.jpg',
    pano_img: './hdris/autumn_beech_forest_pano.jpg',
    thumb_img: './hdris/autumn_beech_forest_thumb.jpg',
    recommended_intensity: 1.0,
    peak_radiance_nits: 450.4,
    accent_color: '#f59e0b',
  },
  {
    id: 'mossy_wetland_pond',
    title: 'Mossy Wetland Pool & Algae Reflection',
    category: 'Wetlands & Water',
    time_of_day: 'Overcast Midday',
    weather: 'Overcast / Damp',
    ev_range: '-2.5 EV to +14.2 EV',
    description: 'Tranquil forest wetland pond covered with vibrant emerald duckweed and algae, surrounded by bare trees reflecting smooth diffuse daylight.',
    hdr_path: 'public/hdris/mossy_wetland_pond_2k.hdr',
    rat_path: 'public/hdris/mossy_wetland_pond.rat',
    card_img: './hdris/mossy_wetland_pond_card.jpg',
    pano_img: './hdris/mossy_wetland_pond_pano.jpg',
    thumb_img: './hdris/mossy_wetland_pond_thumb.jpg',
    recommended_intensity: 1.1,
    peak_radiance_nits: 298.9,
    accent_color: '#84cc16',
  },
  {
    id: 'ancient_oak_meadow',
    title: 'Ancient Spreading Oak Meadow & Sunset Glare',
    category: 'Meadow & Clearing',
    time_of_day: 'Sunset',
    weather: 'Clear / Golden Hour',
    ev_range: '-2.0 EV to +18.0 EV',
    description: 'Expansive sunny clearing featuring an ancient spreading oak tree with low-angle golden sunset rays filtering through the tree line.',
    hdr_path: 'public/hdris/ancient_oak_meadow_2k.hdr',
    rat_path: 'public/hdris/ancient_oak_meadow.rat',
    card_img: './hdris/ancient_oak_meadow_card.jpg',
    pano_img: './hdris/ancient_oak_meadow_pano.jpg',
    thumb_img: './hdris/ancient_oak_meadow_thumb.jpg',
    recommended_intensity: 1.15,
    peak_radiance_nits: 495.9,
    accent_color: '#eab308',
  },
  {
    id: 'summer_deciduous_trail',
    title: 'Lush Summer Deciduous Forest Trail',
    category: 'Nature & Forest',
    time_of_day: 'Daylight',
    weather: 'Diffuse / Overcast',
    ev_range: '-3.0 EV to +15.5 EV',
    description: 'Dense emerald summer deciduous woodland with branching earth footpaths, tall slender trunks, and rich ambient daylight irradiance.',
    hdr_path: 'public/hdris/summer_deciduous_trail_2k.hdr',
    rat_path: 'public/hdris/summer_deciduous_trail.rat',
    card_img: './hdris/summer_deciduous_trail_card.jpg',
    pano_img: './hdris/summer_deciduous_trail_pano.jpg',
    thumb_img: './hdris/summer_deciduous_trail_thumb.jpg',
    recommended_intensity: 1.0,
    peak_radiance_nits: 333.1,
    accent_color: '#10b981',
  },
  {
    id: 'mossy_conifer_hill',
    title: 'Deep Conifer Ridge & Mossy Glade',
    category: 'Conifer & Alpine',
    time_of_day: 'Afternoon',
    weather: 'Dappled Sunlight',
    ev_range: '-3.8 EV to +16.5 EV',
    description: 'Boreal spruce and fir grove ascending a mossy knoll, with high-contrast tree canopy shadows and directional shafts of sunbeams.',
    hdr_path: 'public/hdris/mossy_conifer_hill_2k.hdr',
    rat_path: 'public/hdris/mossy_conifer_hill.rat',
    card_img: './hdris/mossy_conifer_hill_card.jpg',
    pano_img: './hdris/mossy_conifer_hill_pano.jpg',
    thumb_img: './hdris/mossy_conifer_hill_thumb.jpg',
    recommended_intensity: 1.05,
    peak_radiance_nits: 392.9,
    accent_color: '#059669',
  },
  {
    id: 'tall_pine_shadows',
    title: 'Tall Pine Forest & Long Radial Sun Shadows',
    category: 'Nature & Forest',
    time_of_day: 'Morning Sun',
    weather: 'Clear / Sunbeams',
    ev_range: '-3.0 EV to +17.0 EV',
    description: 'Tall vertical pine trees casting dramatic long radial morning shadows across a vibrant sunlit grassy forest floor under a vivid blue sky.',
    hdr_path: 'public/hdris/tall_pine_shadows_2k.hdr',
    rat_path: 'public/hdris/tall_pine_shadows.rat',
    card_img: './hdris/tall_pine_shadows_card.jpg',
    pano_img: './hdris/tall_pine_shadows_pano.jpg',
    thumb_img: './hdris/tall_pine_shadows_thumb.jpg',
    recommended_intensity: 1.05,
    peak_radiance_nits: 414.4,
    accent_color: '#3b82f6',
  },
  {
    id: 'conifer_slope_sunburst',
    title: 'Conifer Hillside Slope & Direct Sunburst',
    category: 'Conifer & Alpine',
    time_of_day: 'Afternoon',
    weather: 'Direct Sun / High Contrast',
    ev_range: '-3.5 EV to +18.5 EV',
    description: 'Deep evergreen hillside with dramatic high-contrast solar flare piercing through dark tree trunks onto a mossy forest floor.',
    hdr_path: 'public/hdris/conifer_slope_sunburst_2k.hdr',
    rat_path: 'public/hdris/conifer_slope_sunburst.rat',
    card_img: './hdris/conifer_slope_sunburst_card.jpg',
    pano_img: './hdris/conifer_slope_sunburst_pano.jpg',
    thumb_img: './hdris/conifer_slope_sunburst_thumb.jpg',
    recommended_intensity: 1.1,
    peak_radiance_nits: 537.5,
    accent_color: '#10b981',
  },
  {
    id: 'forest_stream_cascade',
    title: 'Woodland Creek Cascade & Timber Bridge',
    category: 'Streams & Water',
    time_of_day: 'Midday',
    weather: 'Dappled Sunlight',
    ev_range: '-2.8 EV to +16.0 EV',
    description: 'Verdant woodland brook with clear running water cascading over mossy rocks alongside a footpath and rustic wooden footbridge.',
    hdr_path: 'public/hdris/forest_stream_cascade_2k.hdr',
    rat_path: 'public/hdris/forest_stream_cascade.rat',
    card_img: './hdris/forest_stream_cascade_card.jpg',
    pano_img: './hdris/forest_stream_cascade_pano.jpg',
    thumb_img: './hdris/forest_stream_cascade_thumb.jpg',
    recommended_intensity: 1.0,
    peak_radiance_nits: 358.9,
    accent_color: '#06b6d4',
  },
  {
    id: 'lakeside_bridge_promenade',
    title: 'Lakeside Timber Overlook & Twin Forest Paths',
    category: 'Wetlands & Water',
    time_of_day: 'Daylight',
    weather: 'Clear / Sunny',
    ev_range: '-2.5 EV to +16.5 EV',
    description: 'Curved timber railing overlooking a tranquil forest lake inlet where a gentle stream feeds through lush green woodland banks.',
    hdr_path: 'public/hdris/lakeside_bridge_promenade_2k.hdr',
    rat_path: 'public/hdris/lakeside_bridge_promenade.rat',
    card_img: './hdris/lakeside_bridge_promenade_card.jpg',
    pano_img: './hdris/lakeside_bridge_promenade_pano.jpg',
    thumb_img: './hdris/lakeside_bridge_promenade_thumb.jpg',
    recommended_intensity: 1.0,
    peak_radiance_nits: 393.0,
    accent_color: '#0284c7',
  },
  {
    id: 'lake_cliff_sunset',
    title: 'Sandy Lake Bluff & Cirrocumulus Sunset',
    category: 'Sunset & Coast',
    time_of_day: 'Sunset',
    weather: 'Golden Hour / Textured Clouds',
    ev_range: '-2.0 EV to +18.8 EV',
    description: 'Spectacular low-angle sunset over an open lake bounded by steep sandy pine bluffs and intricate golden cirrocumulus cloud patterns.',
    hdr_path: 'public/hdris/lake_cliff_sunset_2k.hdr',
    rat_path: 'public/hdris/lake_cliff_sunset.rat',
    card_img: './hdris/lake_cliff_sunset_card.jpg',
    pano_img: './hdris/lake_cliff_sunset_pano.jpg',
    thumb_img: './hdris/lake_cliff_sunset_thumb.jpg',
    recommended_intensity: 1.2,
    peak_radiance_nits: 618.7,
    accent_color: '#f97316',
  },
  {
    id: 'desert_dunes_butte',
    title: 'Vast Sand Dunes & Red Rock Butte',
    category: 'Desert & Dunes',
    time_of_day: 'Bright Afternoon',
    weather: 'Deep Blue Sky / Cumulus Clouds',
    ev_range: '-3.0 EV to +18.0 EV',
    description: 'Sweeping desert sand dunes with intricate wind ripples leading to distant red rock buttes under a deep blue sky with bright cumulus cloud banks.',
    hdr_path: 'public/hdris/desert_dunes_butte_2k.hdr',
    rat_path: 'public/hdris/desert_dunes_butte.rat',
    card_img: './hdris/desert_dunes_butte_card.jpg',
    pano_img: './hdris/desert_dunes_butte_pano.jpg',
    thumb_img: './hdris/desert_dunes_butte_thumb.jpg',
    recommended_intensity: 1.1,
    peak_radiance_nits: 640.0,
    accent_color: '#eab308',
  },
  {
    id: 'monument_valley_buttes',
    title: 'Monument Valley Sandstone Buttes & Ripple Dunes',
    category: 'Desert & Dunes',
    time_of_day: 'Afternoon Sun',
    weather: 'Crisp Cerulean Sky / Wispy Cirrus',
    ev_range: '-3.5 EV to +18.5 EV',
    description: 'Majestic red sandstone monoliths and towering buttes rising above warm terracotta sand dunes under an expansive, high-altitude cerulean sky.',
    hdr_path: 'public/hdris/monument_valley_buttes_2k.hdr',
    rat_path: 'public/hdris/monument_valley_buttes.rat',
    card_img: './hdris/monument_valley_buttes_card.jpg',
    pano_img: './hdris/monument_valley_buttes_pano.jpg',
    thumb_img: './hdris/monument_valley_buttes_thumb.jpg',
    recommended_intensity: 1.15,
    peak_radiance_nits: 680.0,
    accent_color: '#ea580c',
  },
  {
    id: 'sahara_golden_dunes',
    title: 'Sahara Golden Erg & Horizon Sun Glare',
    category: 'Desert & Dunes',
    time_of_day: 'Golden Hour',
    weather: 'Intense Solar Glare / Dust Haze',
    ev_range: '-3.0 EV to +19.0 EV',
    description: 'Breathtaking rolling golden erg sand dunes under an intense solar disk with natural atmospheric dust haze rising into a full serene sky dome.',
    hdr_path: 'public/hdris/sahara_golden_dunes_2k.hdr',
    rat_path: 'public/hdris/sahara_golden_dunes.rat',
    card_img: './hdris/sahara_golden_dunes_card.jpg',
    pano_img: './hdris/sahara_golden_dunes_pano.jpg',
    thumb_img: './hdris/sahara_golden_dunes_thumb.jpg',
    recommended_intensity: 1.2,
    peak_radiance_nits: 750.0,
    accent_color: '#f59e0b',
  },
  {
    id: 'black_sand_dunes_mountain',
    title: 'Volcanic Black Sand Dunes & Mountain Ridge',
    category: 'Coast & Mountain',
    time_of_day: 'Morning / Evening',
    weather: 'Soft Rim Light / Feather Clouds',
    ev_range: '-2.5 EV to +17.8 EV',
    description: 'Dark volcanic black sand dunes with fine wind ripples and green tufts leading to a jagged mountain silhouette under a calm Nordic morning sky.',
    hdr_path: 'public/hdris/black_sand_dunes_mountain_2k.hdr',
    rat_path: 'public/hdris/black_sand_dunes_mountain.rat',
    card_img: './hdris/black_sand_dunes_mountain_card.jpg',
    pano_img: './hdris/black_sand_dunes_mountain_pano.jpg',
    thumb_img: './hdris/black_sand_dunes_mountain_thumb.jpg',
    recommended_intensity: 1.05,
    peak_radiance_nits: 620.0,
    accent_color: '#64748b',
  },
  {
    id: 'desert_highway_sunburst',
    title: 'Desert Highway Horizon & Overcast Sunburst',
    category: 'Roads & Travel',
    time_of_day: 'Sunset / Sunrise',
    weather: 'Overcast Cloud Burst / Central Sun',
    ev_range: '-2.0 EV to +18.2 EV',
    description: 'Endless desert asphalt highway with yellow center stripes heading straight toward a radiant solar explosion breaking through textured cloud layers.',
    hdr_path: 'public/hdris/desert_highway_sunburst_2k.hdr',
    rat_path: 'public/hdris/desert_highway_sunburst.rat',
    card_img: './hdris/desert_highway_sunburst_card.jpg',
    pano_img: './hdris/desert_highway_sunburst_pano.jpg',
    thumb_img: './hdris/desert_highway_sunburst_thumb.jpg',
    recommended_intensity: 1.1,
    peak_radiance_nits: 660.0,
    accent_color: '#d97706',
  },
  {
    id: 'coastal_skyline_bay',
    title: 'Coastal City Skyline & Emerald Bay',
    category: 'Coast & Beach',
    time_of_day: 'Midday',
    weather: 'Cirrocumulus Mackerel Sky',
    ev_range: '-3.0 EV to +18.0 EV',
    description: 'High panoramic view of an expansive golden sand beach, turquoise ocean shallows, and modern city skyscrapers under a textured cirrocumulus mackerel sky.',
    hdr_path: 'public/hdris/coastal_skyline_bay_2k.hdr',
    rat_path: 'public/hdris/coastal_skyline_bay.rat',
    card_img: './hdris/coastal_skyline_bay_card.jpg',
    pano_img: './hdris/coastal_skyline_bay_pano.jpg',
    thumb_img: './hdris/coastal_skyline_bay_thumb.jpg',
    recommended_intensity: 1.1,
    peak_radiance_nits: 620.0,
    accent_color: '#0ea5e9',
  },
  {
    id: 'sandy_coastal_cove',
    title: 'Sandy Coastal Cove & Pine Canopy',
    category: 'Coast & Beach',
    time_of_day: 'Late Afternoon',
    weather: 'Low Horizon Sun / Clear Sky',
    ev_range: '-3.2 EV to +18.5 EV',
    description: 'Secluded coastal inlet with textured rippled sand dunes framed by casuarina pine trees, with afternoon sunlight sparkling across the ocean breakers.',
    hdr_path: 'public/hdris/sandy_coastal_cove_2k.hdr',
    rat_path: 'public/hdris/sandy_coastal_cove.rat',
    card_img: './hdris/sandy_coastal_cove_card.jpg',
    pano_img: './hdris/sandy_coastal_cove_pano.jpg',
    thumb_img: './hdris/sandy_coastal_cove_thumb.jpg',
    recommended_intensity: 1.15,
    peak_radiance_nits: 670.0,
    accent_color: '#f59e0b',
  },
  {
    id: 'tropical_paradise_bay',
    title: 'Tropical Paradise Bay & White Sands',
    category: 'Tropical & Island',
    time_of_day: 'Midday',
    weather: 'High Tropical Sun / Azure Sky',
    ev_range: '-3.5 EV to +19.0 EV',
    description: 'Pristine tropical cove with brilliant white sands, crystal-clear turquoise waters, and lush green jungle headlands beneath a vivid azure midday sky.',
    hdr_path: 'public/hdris/tropical_paradise_bay_2k.hdr',
    rat_path: 'public/hdris/tropical_paradise_bay.rat',
    card_img: './hdris/tropical_paradise_bay_card.jpg',
    pano_img: './hdris/tropical_paradise_bay_pano.jpg',
    thumb_img: './hdris/tropical_paradise_bay_thumb.jpg',
    recommended_intensity: 1.2,
    peak_radiance_nits: 720.0,
    accent_color: '#06b6d4',
  },
  {
    id: 'palm_beach_sunrise',
    title: 'Palm Beach Sunrise & Ocean Horizon',
    category: 'Tropical & Island',
    time_of_day: 'Sunrise / Golden Hour',
    weather: 'Golden Horizon / Coconut Palms',
    ev_range: '-2.8 EV to +18.2 EV',
    description: 'Serene tropical shoreline lined with leaning coconut palms, golden morning sun cresting the calm ocean horizon, and soft warm beach sand reflections.',
    hdr_path: 'public/hdris/palm_beach_sunrise_2k.hdr',
    rat_path: 'public/hdris/palm_beach_sunrise.rat',
    card_img: './hdris/palm_beach_sunrise_card.jpg',
    pano_img: './hdris/palm_beach_sunrise_pano.jpg',
    thumb_img: './hdris/palm_beach_sunrise_thumb.jpg',
    recommended_intensity: 1.15,
    peak_radiance_nits: 680.0,
    accent_color: '#f97316',
  },
  {
    id: 'deserted_palm_atoll',
    title: 'Deserted Palm Atoll & Turquoise Shallows',
    category: 'Tropical & Island',
    time_of_day: 'Midday',
    weather: 'Direct Solar Glare / Puffy Clouds',
    ev_range: '-3.0 EV to +18.8 EV',
    description: 'Miniature isolated sand atoll with twin coconut palms surrounded by shallow crystalline ocean waters, shimmering sand caustics, and towering cumulus clouds.',
    hdr_path: 'public/hdris/deserted_palm_atoll_2k.hdr',
    rat_path: 'public/hdris/deserted_palm_atoll.rat',
    card_img: './hdris/deserted_palm_atoll_card.jpg',
    pano_img: './hdris/deserted_palm_atoll_pano.jpg',
    thumb_img: './hdris/deserted_palm_atoll_thumb.jpg',
    recommended_intensity: 1.2,
    peak_radiance_nits: 740.0,
    accent_color: '#14b8a6',
  },
  {
    id: 'mountain_pass_highway',
    title: 'Alpine Mountain Highway & Pine Ridge',
    category: 'Roads & Travel',
    time_of_day: 'Midday',
    weather: 'Alpine Sunlight / High Contrast',
    ev_range: '-3.0 EV to +18.2 EV',
    description: 'Winding asphalt mountain highway with fresh white road markings cutting through evergreen pine ridges and autumn hillsides under a crisp blue alpine sky.',
    hdr_path: 'public/hdris/mountain_pass_highway_2k.hdr',
    rat_path: 'public/hdris/mountain_pass_highway.rat',
    card_img: './hdris/mountain_pass_highway_card.jpg',
    pano_img: './hdris/mountain_pass_highway_pano.jpg',
    thumb_img: './hdris/mountain_pass_highway_thumb.jpg',
    recommended_intensity: 1.15,
    peak_radiance_nits: 660.0,
    accent_color: '#3b82f6',
  },
  {
    id: 'country_crossroads_day',
    title: 'Rural Highway Fork & Autumn Farmland',
    category: 'Roads & Travel',
    time_of_day: 'Morning',
    weather: 'Clear Blue Sky / Low Sun',
    ev_range: '-3.0 EV to +18.0 EV',
    description: 'Country road intersection with guardrails and solitary autumn trees overlooking plowed harvest fields under an expansive, cloudless azure sky.',
    hdr_path: 'public/hdris/country_crossroads_day_2k.hdr',
    rat_path: 'public/hdris/country_crossroads_day.rat',
    card_img: './hdris/country_crossroads_day_card.jpg',
    pano_img: './hdris/country_crossroads_day_pano.jpg',
    thumb_img: './hdris/country_crossroads_day_thumb.jpg',
    recommended_intensity: 1.1,
    peak_radiance_nits: 640.0,
    accent_color: '#f59e0b',
  },
  {
    id: 'farmland_junction_sunset',
    title: 'Farmland Crossroads & Horizon Sunset Starburst',
    category: 'Roads & Travel',
    time_of_day: 'Sunset / Golden Hour',
    weather: 'Direct Solar Starburst / Twilight',
    ev_range: '-3.2 EV to +18.8 EV',
    description: 'Rural asphalt crossroads in open agricultural plains during an intense horizon sunset starburst, casting long shadows with soft lavender twilight gradients.',
    hdr_path: 'public/hdris/farmland_junction_sunset_2k.hdr',
    rat_path: 'public/hdris/farmland_junction_sunset.rat',
    card_img: './hdris/farmland_junction_sunset_card.jpg',
    pano_img: './hdris/farmland_junction_sunset_pano.jpg',
    thumb_img: './hdris/farmland_junction_sunset_thumb.jpg',
    recommended_intensity: 1.2,
    peak_radiance_nits: 720.0,
    accent_color: '#ea580c',
  },
  {
    id: 'aerial_river_highway_interchange',
    title: 'Aerial River Highway & Bridge Interchange',
    category: 'Roads & Travel',
    time_of_day: 'Afternoon',
    weather: 'Dynamic Cumulus / Sunburst',
    ev_range: '-3.0 EV to +18.5 EV',
    description: 'Sweeping aerial panorama of a major highway bridge interchange spanning a wide river valley with dense green forests and dramatic sunlit cloud formations.',
    hdr_path: 'public/hdris/aerial_river_highway_interchange_2k.hdr',
    rat_path: 'public/hdris/aerial_river_highway_interchange.rat',
    card_img: './hdris/aerial_river_highway_interchange_card.jpg',
    pano_img: './hdris/aerial_river_highway_interchange_pano.jpg',
    thumb_img: './hdris/aerial_river_highway_interchange_thumb.jpg',
    recommended_intensity: 1.15,
    peak_radiance_nits: 700.0,
    accent_color: '#0284c7',
  },
  {
    id: 'rural_concrete_bridge',
    title: 'Rustic Concrete River Bridge & Twilight Canopy',
    category: 'Roads & Travel',
    time_of_day: 'Twilight / Dusk',
    weather: 'Calm Dusk / Clear Sky',
    ev_range: '-2.5 EV to +16.5 EV',
    description: 'Weathered two-lane concrete bridge crossing a quiet woodland river inlet at twilight, with dense riverside tree canopies silhouetted against a serene evening sky.',
    hdr_path: 'public/hdris/rural_concrete_bridge_2k.hdr',
    rat_path: 'public/hdris/rural_concrete_bridge.rat',
    card_img: './hdris/rural_concrete_bridge_card.jpg',
    pano_img: './hdris/rural_concrete_bridge_pano.jpg',
    thumb_img: './hdris/rural_concrete_bridge_thumb.jpg',
    recommended_intensity: 1.05,
    peak_radiance_nits: 520.0,
    accent_color: '#8b5cf6',
  },
  {
    id: 'night_city_arteries',
    title: 'Night Metropolis Arteries & Urban Skyline',
    category: 'Night & City Lights',
    time_of_day: 'Night',
    weather: 'Urban Night / Illuminated Freeways',
    ev_range: '-3.0 EV to +16.8 EV',
    description: 'High aerial panorama of an illuminated nocturnal metropolis with incandescent highway traffic veins, skyscraper beacon lights, and an expansive midnight sky.',
    hdr_path: 'public/hdris/night_city_arteries_2k.hdr',
    rat_path: 'public/hdris/night_city_arteries.rat',
    card_img: './hdris/night_city_arteries_card.jpg',
    pano_img: './hdris/night_city_arteries_pano.jpg',
    thumb_img: './hdris/night_city_arteries_thumb.jpg',
    recommended_intensity: 1.1,
    peak_radiance_nits: 580.0,
    accent_color: '#f59e0b',
  },
  {
    id: 'blue_hour_skyline_moon',
    title: 'Blue Hour Metropolis Skyline & Moonrise',
    category: 'Night & City Lights',
    time_of_day: 'Blue Hour / Dusk',
    weather: 'Clear Twilight / Moonrise',
    ev_range: '-3.2 EV to +17.5 EV',
    description: 'Sweeping blue-hour skyline panorama showing high-rise office towers, curving lit boulevards, and twilight horizon warmth under a deep cobalt evening sky.',
    hdr_path: 'public/hdris/blue_hour_skyline_moon_2k.hdr',
    rat_path: 'public/hdris/blue_hour_skyline_moon.rat',
    card_img: './hdris/blue_hour_skyline_moon_card.jpg',
    pano_img: './hdris/blue_hour_skyline_moon_pano.jpg',
    thumb_img: './hdris/blue_hour_skyline_moon_thumb.jpg',
    recommended_intensity: 1.15,
    peak_radiance_nits: 620.0,
    accent_color: '#3b82f6',
  },
  {
    id: 'metropolis_skyline_day',
    title: 'Metropolis Skyline & Midday Architecture',
    category: 'Urban & Architecture',
    time_of_day: 'Midday',
    weather: 'Direct Daylight / Scattered Clouds',
    ev_range: '-3.0 EV to +18.2 EV',
    description: 'Panoramic cityscape overlooking dense architectural towers, elevated transit rails, and commercial blocks beneath a radiant daytime sky.',
    hdr_path: 'public/hdris/metropolis_skyline_day_2k.hdr',
    rat_path: 'public/hdris/metropolis_skyline_day.rat',
    card_img: './hdris/metropolis_skyline_day_card.jpg',
    pano_img: './hdris/metropolis_skyline_day_pano.jpg',
    thumb_img: './hdris/metropolis_skyline_day_thumb.jpg',
    recommended_intensity: 1.15,
    peak_radiance_nits: 680.0,
    accent_color: '#0ea5e9',
  },
  {
    id: 'modern_plaza_promenade',
    title: 'Modern Waterfront Plaza & Glass Towers',
    category: 'Urban & Architecture',
    time_of_day: 'Midday',
    weather: 'Sunny Starburst / Crisp Blue Sky',
    ev_range: '-3.5 EV to +18.8 EV',
    description: 'Expansive stone paved urban plaza featuring contemporary curved high-rises, ornamental reflection basin, and palm trees under an intense sunburst.',
    hdr_path: 'public/hdris/modern_plaza_promenade_2k.hdr',
    rat_path: 'public/hdris/modern_plaza_promenade.rat',
    card_img: './hdris/modern_plaza_promenade_card.jpg',
    pano_img: './hdris/modern_plaza_promenade_pano.jpg',
    thumb_img: './hdris/modern_plaza_promenade_thumb.jpg',
    recommended_intensity: 1.2,
    peak_radiance_nits: 740.0,
    accent_color: '#10b981',
  },
  {
    id: 'city_sunrise_fog_aerial',
    title: 'City Sunrise Aerial & Valley Mist',
    category: 'Urban & Architecture',
    time_of_day: 'Sunrise',
    weather: 'Golden Morning Mist / Solar Glare',
    ev_range: '-3.0 EV to +18.5 EV',
    description: 'High aerial sunrise panorama overlooking a sprawling metropolitan valley blanketed in morning fog, with golden solar rays casting long shadows across urban rooftops.',
    hdr_path: 'public/hdris/city_sunrise_fog_aerial_2k.hdr',
    rat_path: 'public/hdris/city_sunrise_fog_aerial.rat',
    card_img: './hdris/city_sunrise_fog_aerial_card.jpg',
    pano_img: './hdris/city_sunrise_fog_aerial_pano.jpg',
    thumb_img: './hdris/city_sunrise_fog_aerial_thumb.jpg',
    recommended_intensity: 1.2,
    peak_radiance_nits: 710.0,
    accent_color: '#f97316',
  },
  {
    id: 'mars_gale_crater',
    title: 'Mars Gale Crater & Curiosity Rover',
    category: 'Space & Sci-Fi',
    time_of_day: 'Martian Midday',
    weather: 'Thin Atmosphere / Red Dust Horizon',
    ev_range: '-3.2 EV to +18.4 EV',
    description: '360 Martian surface panorama from Gale Crater featuring the Curiosity rover, banded bedrock ridges, iron-oxide sand ripples, and a bronze Martian sky.',
    hdr_path: 'public/hdris/mars_gale_crater_2k.hdr',
    rat_path: 'public/hdris/mars_gale_crater.rat',
    card_img: './hdris/mars_gale_crater_card.jpg',
    pano_img: './hdris/mars_gale_crater_pano.jpg',
    thumb_img: './hdris/mars_gale_crater_thumb.jpg',
    recommended_intensity: 1.15,
    peak_radiance_nits: 720.0,
    accent_color: '#e0532e',
  },
  {
    id: 'lunar_surface_earthrise',
    title: 'Lunar Crater & Earthrise in Deep Space',
    category: 'Space & Sci-Fi',
    time_of_day: 'Lunar Day',
    weather: 'Vacuum / Space Direct Sun & Earthlight',
    ev_range: '-4.0 EV to +20.0 EV',
    description: 'Pristine high-contrast lunar surface panorama showing stark crater terraces, a deep volcanic rille trench, Earth suspended in starry space, and direct unscattered sunlight.',
    hdr_path: 'public/hdris/lunar_surface_earthrise_2k.hdr',
    rat_path: 'public/hdris/lunar_surface_earthrise.rat',
    card_img: './hdris/lunar_surface_earthrise_card.jpg',
    pano_img: './hdris/lunar_surface_earthrise_pano.jpg',
    thumb_img: './hdris/lunar_surface_earthrise_thumb.jpg',
    recommended_intensity: 1.25,
    peak_radiance_nits: 920.0,
    accent_color: '#94a3b8',
  },
  {
    id: 'alien_ice_mountains',
    title: 'Glacial Exoplanet & Ringed Giant',
    category: 'Space & Sci-Fi',
    time_of_day: 'Exoplanetary Twilight',
    weather: 'Cryo Atmosphere / Gas Giant Transit',
    ev_range: '-3.5 EV to +18.6 EV',
    description: 'Extraterrestrial frozen tundra panorama framed by jagged glacial mountain spires, crystalline ice plains, and a massive banded ringed gas giant looming on the horizon.',
    hdr_path: 'public/hdris/alien_ice_mountains_2k.hdr',
    rat_path: 'public/hdris/alien_ice_mountains.rat',
    card_img: './hdris/alien_ice_mountains_card.jpg',
    pano_img: './hdris/alien_ice_mountains_pano.jpg',
    thumb_img: './hdris/alien_ice_mountains_thumb.jpg',
    recommended_intensity: 1.2,
    peak_radiance_nits: 780.0,
    accent_color: '#38bdf8',
  },
  {
    id: 'alien_purple_canyon',
    title: 'Purple Dune Exoplanet & Binary Stars',
    category: 'Space & Sci-Fi',
    time_of_day: 'Alien Afternoon',
    weather: 'Atmospheric Bioluminescence / Low Wind',
    ev_range: '-3.4 EV to +18.8 EV',
    description: 'Otherworldly rolling purple and violet sand dunes with sharp wind-carved ripples under a radiant extraterrestrial sun, ringed moon, and cosmic deep-space gradient.',
    hdr_path: 'public/hdris/alien_purple_canyon_2k.hdr',
    rat_path: 'public/hdris/alien_purple_canyon.rat',
    card_img: './hdris/alien_purple_canyon_card.jpg',
    pano_img: './hdris/alien_purple_canyon_pano.jpg',
    thumb_img: './hdris/alien_purple_canyon_thumb.jpg',
    recommended_intensity: 1.2,
    peak_radiance_nits: 820.0,
    accent_color: '#c084fc',
  },
  {
    id: 'alien_volcanic_horizon',
    title: 'Volcanic Exoplanet & Crescent Gas Giant',
    category: 'Space & Sci-Fi',
    time_of_day: 'Orbital Dawn',
    weather: 'Volcanic Haze / Blue Atmospheric Rim',
    ev_range: '-3.0 EV to +17.8 EV',
    description: 'Dramatic scorched volcanic exoplanet terrain with jagged basalt ridges, glowing blue atmospheric rim, and a slender crescent gas giant suspended in cosmic silence.',
    hdr_path: 'public/hdris/alien_volcanic_horizon_2k.hdr',
    rat_path: 'public/hdris/alien_volcanic_horizon.rat',
    card_img: './hdris/alien_volcanic_horizon_card.jpg',
    pano_img: './hdris/alien_volcanic_horizon_pano.jpg',
    thumb_img: './hdris/alien_volcanic_horizon_thumb.jpg',
    recommended_intensity: 1.15,
    peak_radiance_nits: 680.0,
    accent_color: '#f43f5e',
  },
];

export function HdriGeneratorView({ onPushSuccess, showToast, onSendToCanvas }) {
  const [environments, setEnvironments] = useState(INITIAL_ENVIRONMENTS);
  const [activeEnv, setActiveEnv] = useState(INITIAL_ENVIRONMENTS[0]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLighting, setSelectedLighting] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [resolution, setResolution] = useState('4K'); // '4K' | '2K' | '1K'
  const [cardDisplayMode, setCardDisplayMode] = useState('thumb'); // 'thumb' (Photo Reference) | 'lookdev' (4-ball card) | 'pano' (360 preview)
  const [selectedFormat, setSelectedFormat] = useState('rat'); // 'rat' (Houdini Native) | 'hdr' (32-bit Float)

  // Asset Map: id -> { cardDataUrl, panoDataUrl, thumbDataUrl }
  const [assetMap, setAssetMap] = useState({});

  // 360 Viewport State
  const [exposureEv, setExposureEv] = useState(0.0);
  const [yaw, setYaw] = useState(0.0); // radians, horizontal pan
  const [pitch, setPitch] = useState(0.0); // radians, vertical tilt (-1.45 to +1.45)
  const [fov, setFov] = useState(75.0); // degrees, 35 to 105
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [showOverlays, setShowOverlays] = useState(true);
  const [copiedPath, setCopiedPath] = useState(false);

  // Adjustable Expand & Fullscreen
  const [inspectorWidth, setInspectorWidth] = useState(480); // px
  const [isExpanded, setIsExpanded] = useState(false); // Fullscreen theater mode
  const [isResizing, setIsResizing] = useState(false);

  // Custom Synthesis on-demand
  const [customPrompt, setCustomPrompt] = useState('');
  const [customPreset, setCustomPreset] = useState('misty_green_forest');
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  // Canvas & WebGL Refs
  const canvasRef = useRef(null);
  const expandedCanvasRef = useRef(null);
  const glContextRef = useRef(null);
  const glProgramRef = useRef(null);
  const glTextureRef = useRef(null);
  const panoImgRef = useRef(null);
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });
  const animFrameRef = useRef(null);

  // Load HDRI Presets (custom environments) from Electron IPC or public JSON
  useEffect(() => {
    let mounted = true;
    async function loadPresets() {
      if (window.electronAPI?.getHdriPresets) {
        try {
          const list = await window.electronAPI.getHdriPresets();
          if (mounted && Array.isArray(list) && list.length > 0) {
            setEnvironments(list);
            setActiveEnv((prev) => {
              if (!prev) return list[0];
              const match = list.find((e) => e.id === prev.id);
              return match || list[0];
            });
            return;
          }
        } catch (e) {
          console.warn('IPC getHdriPresets note:', e);
        }
      }
      try {
        const res = await fetch('./custom_hdris.json');
        if (res.ok) {
          const list = await res.json();
          if (mounted && Array.isArray(list) && list.length > 0) {
            setEnvironments(list);
            setActiveEnv((prev) => {
              if (!prev) return list[0];
              const match = list.find((e) => e.id === prev.id);
              return match || list[0];
            });
          }
        }
      } catch (e) {}
    }

    loadPresets();
    return () => {
      mounted = false;
    };
  }, []);

  // Load HDRI Assets (base64 data URLs) from Electron IPC or public JSON
  useEffect(() => {
    let mounted = true;

    async function loadAssets() {
      // 1. Try Electron API
      if (window.electronAPI?.getHdriAssets) {
        try {
          const map = await window.electronAPI.getHdriAssets();
          if (mounted && map && Object.keys(map).length > 0) {
            setAssetMap((prev) => ({ ...prev, ...map }));
            return;
          }
        } catch (e) {
          console.warn('IPC getHdriAssets note:', e);
        }
      }

      // 2. Fallback fetch from public/hdri_assets.json
      try {
        const res = await fetch('./hdri_assets.json');
        if (res.ok) {
          const data = await res.json();
          if (mounted && data) {
            setAssetMap((prev) => ({ ...prev, ...data }));
          }
        }
      } catch (e) {}
    }

    loadAssets();
    return () => {
      mounted = false;
    };
  }, []);

  // Helper to resolve photo thumbnail image source
  const getThumbSrc = useCallback(
    (env) => {
      if (!env) return '';
      if (env.thumbDataUrl) return env.thumbDataUrl;
      if (assetMap[env.id]?.thumbDataUrl) return assetMap[env.id].thumbDataUrl;
      return env.thumb_img || `./hdris/${env.id}_thumb.jpg`;
    },
    [assetMap]
  );

  // Helper to resolve card image source
  const getCardSrc = useCallback(
    (env) => {
      if (env.cardDataUrl) return env.cardDataUrl;
      if (assetMap[env.id]?.cardDataUrl) return assetMap[env.id].cardDataUrl;
      return env.card_img || `./hdris/${env.id}_card.jpg`;
    },
    [assetMap]
  );

  // Helper to resolve 360 panorama image source
  const getPanoSrc = useCallback(
    (env) => {
      if (env.panoDataUrl) return env.panoDataUrl;
      if (assetMap[env.id]?.panoDataUrl) return assetMap[env.id].panoDataUrl;
      return env.pano_img || `./hdris/${env.id}_pano.jpg`;
    },
    [assetMap]
  );

  // Load the active environment's 360 panorama image
  useEffect(() => {
    if (!activeEnv) return;
    const panoSrc = getPanoSrc(activeEnv);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      panoImgRef.current = img;
      // Re-bind texture in WebGL if context is available
      if (glContextRef.current && glTextureRef.current) {
        const gl = glContextRef.current;
        gl.bindTexture(gl.TEXTURE_2D, glTextureRef.current);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
    };
    img.src = panoSrc;
  }, [activeEnv, getPanoSrc]);

  // Setup WebGL Shader & Pipeline for True 3D 360 Equirectangular Projection
  const setupWebGL = useCallback((canvas) => {
    if (!canvas) return null;
    const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: true }) || canvas.getContext('experimental-webgl');
    if (!gl) return null;

    const vsSource = `
      attribute vec2 a_pos;
      void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision highp float;
      uniform sampler2D u_tex;
      uniform vec2 u_res;
      uniform float u_yaw;
      uniform float u_pitch;
      uniform float u_fov;
      uniform float u_exposure;

      #define PI 3.141592653589793

      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
        float z = 0.5 / tan(u_fov * 0.5);
        vec3 ray = normalize(vec3(uv.x, -uv.y, z));

        // Pitch rotation (X axis)
        float cp = cos(u_pitch);
        float sp = sin(u_pitch);
        vec3 r1 = vec3(ray.x, ray.y * cp - ray.z * sp, ray.y * sp + ray.z * cp);

        // Yaw rotation (Y axis)
        float cy = cos(u_yaw);
        float sy = sin(u_yaw);
        vec3 r2 = vec3(r1.x * cy + r1.z * sy, r1.y, -r1.x * sy + r1.z * cy);

        // Convert ray to spherical coordinates
        float phi = asin(clamp(r2.y, -1.0, 1.0));
        float theta = atan(r2.x, r2.z);

        // Equirectangular UV mapping
        vec2 panoUV = vec2((theta + PI) / (2.0 * PI), (phi + 0.5 * PI) / PI);
        vec4 col = texture2D(u_tex, panoUV);

        // Exposure & ACES Tone Mapping
        vec3 rgb = col.rgb * u_exposure;
        float a = 2.51;
        float b = 0.03;
        float c = 2.43;
        float d = 0.59;
        float e = 0.14;
        vec3 mapped = clamp((rgb * (a * rgb + b)) / (rgb * (c * rgb + d) + e), 0.0, 1.0);

        gl_FragColor = vec4(mapped, 1.0);
      }
    `;

    function createShader(glCtx, type, source) {
      const shader = glCtx.createShader(type);
      glCtx.shaderSource(shader, source);
      glCtx.compileShader(shader);
      if (!glCtx.getShaderParameter(shader, glCtx.COMPILE_STATUS)) {
        console.error('Shader compile error:', glCtx.getShaderInfoLog(shader));
        glCtx.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vs = createShader(gl, gl.VERTEX_SHADER, vsSource);
    const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return null;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      return null;
    }

    // Quad geometry (two triangles covering screen)
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1.0, -1.0,
         1.0, -1.0,
        -1.0,  1.0,
        -1.0,  1.0,
         1.0, -1.0,
         1.0,  1.0,
      ]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    // Texture
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    // Initial 1x1 black placeholder
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([20, 24, 32, 255])
    );

    if (panoImgRef.current && panoImgRef.current.complete) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, panoImgRef.current);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    return { gl, program, texture };
  }, []);

  // Continuous Render Loop for WebGL 360 Viewport
  useEffect(() => {
    const canvas = isExpanded ? expandedCanvasRef.current : canvasRef.current;
    if (!canvas) return;

    let webglBundle = setupWebGL(canvas);
    if (!webglBundle) return;

    const { gl, program, texture } = webglBundle;
    glContextRef.current = gl;
    glProgramRef.current = program;
    glTextureRef.current = texture;

    let running = true;

    const render = () => {
      if (!running) return;

      // Handle Auto-Rotation
      if (isAutoRotating && !isDraggingRef.current) {
        setYaw((y) => (y + 0.0035) % (Math.PI * 2));
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const displayW = Math.floor(rect.width * dpr);
      const displayH = Math.floor(rect.height * dpr);

      if (canvas.width !== displayW || canvas.height !== displayH) {
        canvas.width = displayW;
        canvas.height = displayH;
        gl.viewport(0, 0, displayW, displayH);
      }

      gl.useProgram(program);

      // Uniforms
      gl.uniform2f(gl.getUniformLocation(program, 'u_res'), canvas.width, canvas.height);
      gl.uniform1f(gl.getUniformLocation(program, 'u_yaw'), yaw);
      gl.uniform1f(gl.getUniformLocation(program, 'u_pitch'), pitch);
      gl.uniform1f(gl.getUniformLocation(program, 'u_fov'), (fov * Math.PI) / 180.0);
      gl.uniform1f(gl.getUniformLocation(program, 'u_exposure'), Math.pow(2.0, exposureEv));

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(gl.getUniformLocation(program, 'u_tex'), 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      running = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isExpanded, yaw, pitch, fov, exposureEv, isAutoRotating, setupWebGL]);

  // Mouse Drag Look Controls (Yaw & Pitch)
  const handleMouseDown = (e) => {
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = useCallback(
    (e) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastMousePosRef.current.x;
      const dy = e.clientY - lastMousePosRef.current.y;
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };

      const sensitivity = (fov / 75.0) * 0.0045;
      setYaw((prevYaw) => (prevYaw - dx * sensitivity) % (Math.PI * 2));
      setPitch((prevPitch) => {
        const next = prevPitch - dy * sensitivity;
        return Math.max(-1.45, Math.min(1.45, next));
      });
    },
    [fov]
  );

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Mouse Wheel Zoom (FOV)
  const handleWheel = (e) => {
    e.preventDefault();
    setFov((prev) => {
      const delta = e.deltaY * 0.04;
      return Math.max(35, Math.min(105, prev + delta));
    });
  };

  // Resizable Split-Pane Handler
  useEffect(() => {
    const handleMouseMoveResize = (e) => {
      if (!isResizing) return;
      const newWidth = window.innerWidth - e.clientX;
      const clamped = Math.max(340, Math.min(window.innerWidth * 0.65, newWidth));
      setInspectorWidth(clamped);
    };

    const handleMouseUpResize = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMoveResize);
      window.addEventListener('mouseup', handleMouseUpResize);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMoveResize);
      window.removeEventListener('mouseup', handleMouseUpResize);
    };
  }, [isResizing]);

  // Keydown Escape to close expanded mode
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isExpanded) {
        setIsExpanded(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExpanded]);

  // Dynamic Categories & Counts from library
  const CATEGORIES = useMemo(() => {
    const counts = {};
    environments.forEach((env) => {
      const cat = env.category || 'General';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    const list = [{ id: 'All', label: 'All Atmospheres', count: environments.length }];
    Object.keys(counts).sort().forEach((cat) => {
      list.push({ id: cat, label: cat, count: counts[cat] });
    });
    return list;
  }, [environments]);

  const LIGHTING_FILTERS = [
    { id: 'all', label: 'All Lighting' },
    { id: 'Daylight', label: 'Daylight / Sun' },
    { id: 'Overcast', label: 'Overcast / Diffuse' },
    { id: 'Indoor', label: 'Indoor / Interior' },
    { id: 'Sunset', label: 'Sunset / Golden Hour' },
    { id: 'Sunrise', label: 'Morning Sunrise' },
    { id: 'Studio', label: 'Studio Softbox' },
    { id: 'Night', label: 'Night / Dark' },
    { id: 'Space', label: 'Space & Cosmic' },
  ];

  // Filtered Environments
  const filteredEnvironments = useMemo(() => {
    return environments.filter((env) => {
      if (selectedCategory !== 'All' && env.category !== selectedCategory) return false;
      if (selectedLighting !== 'all') {
        const tod = (env.time_of_day || '').toLowerCase();
        const wea = (env.weather || '').toLowerCase();
        const filt = selectedLighting.toLowerCase();
        if (!tod.includes(filt) && !wea.includes(filt)) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const mTitle = env.title?.toLowerCase().includes(q);
        const mDesc = env.description?.toLowerCase().includes(q);
        const mCat = env.category?.toLowerCase().includes(q);
        if (!mTitle && !mDesc && !mCat) return false;
      }
      return true;
    });
  }, [environments, selectedCategory, selectedLighting, searchQuery]);

  // Custom 4K HDRI Synthesize Action
  const handleCustomSynthesize = async () => {
    if (!window.electronAPI?.generateHdri) {
      if (showToast) showToast('HDRI generation requires Electron runtime.', 'error');
      return;
    }

    setIsSynthesizing(true);
    if (showToast) showToast(`Synthesizing custom ${resolution} HDRI environment...`, 'info');

    try {
      const res = await window.electronAPI.generateHdri({
        preset: customPreset,
        prompt: customPrompt,
        res: resolution,
        name: `custom_${Date.now()}`,
      });

      if (res && res.success && res.meta) {
        const meta = res.meta;
        const newEnv = {
          id: `custom_${Date.now()}`,
          title: customPrompt ? `Custom: ${customPrompt.slice(0, 36)}...` : meta.title,
          category: 'Custom & Synthetic',
          time_of_day: 'Custom',
          weather: 'Procedural',
          ev_range: '-3 EV to +18 EV',
          description: `User synthesized 32-bit floating point environment. Max Luminance: ${Math.round(meta.max_luminance || 35000)} Nits.`,
          accent_color: '#fab50d',
          card_img: meta.cardDataUrl || meta.card_path,
          cardDataUrl: meta.cardDataUrl,
          pano_img: meta.panoDataUrl || meta.pano_path,
          panoDataUrl: meta.panoDataUrl,
          hdr_path: meta.hdr_path,
          rat_path: meta.rat_path || '',
          recommended_intensity: 1.0,
        };

        setEnvironments((prev) => [newEnv, ...prev]);
        setActiveEnv(newEnv);
        if (showToast) showToast(`Custom ${resolution} HDRI generated in ${meta.generation_time_sec}s!`, 'success');
      } else {
        if (showToast) showToast(res?.error || 'Failed to generate HDRI', 'error');
      }
    } catch (err) {
      console.error('Synthesize Error:', err);
      if (showToast) showToast(err.message || 'Generation failed', 'error');
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Export .HDR file dialog
  const handleExportHdr = async (envToExport = activeEnv) => {
    if (!window.electronAPI?.exportHdriDialog) return;
    try {
      const res = await window.electronAPI.exportHdriDialog(envToExport.hdr_path);
      if (res && res.success) {
        if (showToast) showToast(`Saved .HDR to ${res.destPath || res.filePath}`, 'success');
      }
    } catch (err) {
      console.error('Export error:', err);
    }
  };

  // Export .RAT file dialog
  const handleExportRat = async (envToExport = activeEnv) => {
    if (!window.electronAPI?.exportRatDialog) {
      if (showToast) showToast('Export RAT requires Electron runtime.', 'error');
      return;
    }
    try {
      const res = await window.electronAPI.exportRatDialog(envToExport.rat_path || envToExport.hdr_path);
      if (res && res.success) {
        if (showToast) showToast(`Saved Houdini .RAT to ${res.destPath || res.filePath}`, 'success');
      }
    } catch (err) {
      console.error('Export RAT error:', err);
    }
  };

  // Copy Path to Clipboard (HDR or RAT)
  const handleCopyPath = (envToCopy = activeEnv, format = 'hdr') => {
    const targetPath = format === 'rat' ? (envToCopy.rat_path || envToCopy.hdr_path) : envToCopy.hdr_path;
    if (window.electronAPI?.copyToClipboard) {
      window.electronAPI.copyToClipboard(targetPath);
      setCopiedPath(format);
      setTimeout(() => setCopiedPath(false), 2000);
      if (showToast) showToast(`Copied ${format.toUpperCase()} file path to clipboard`, 'info');
    }
  };

  // Calculated Heading & Pitch Readout
  const headingDeg = Math.round((((-yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) * (180 / Math.PI));
  const pitchDeg = Math.round(pitch * (180 / Math.PI));

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#000000',
        color: '#e5e7eb',
        fontFamily: 'var(--font-sans)',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Top Banner & Header */}
      <header
        style={{
          padding: '14px 20px',
          borderBottom: '1px solid rgba(250, 181, 13, 0.25)',
          backgroundColor: '#050505',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: 'rgba(250, 181, 13, 0.12)',
              border: '1px solid rgba(250, 181, 13, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fab50d',
            }}
          >
            <Sun style={{ width: 20, height: 20 }} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1 style={{ fontSize: 16, fontWeight: 900, color: '#ffffff', letterSpacing: 0.5, margin: 0 }}>
                4K HDRI Studio & Atmosphere Synthesizer
              </h1>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 900,
                  padding: '2px 8px',
                  borderRadius: 9999,
                  backgroundColor: 'rgba(250, 181, 13, 0.2)',
                  color: '#fab50d',
                  border: '1px solid rgba(250, 181, 13, 0.4)',
                  fontFamily: 'var(--font-mono)',
                  letterSpacing: 0.5,
                }}
              >
                100% STANDALONE / 32-BIT RADIANCE (.HDR)
              </span>
            </div>
            <p style={{ fontSize: 11, color: '#888888', margin: '2px 0 0 0' }}>
              Procedural high-dynamic-range physical sky atmospheres, studio lighting rigs, and lookdev cards with 4 PBR material test balls.
            </p>
          </div>
        </div>

        {/* Global Resolution Selector & Mode */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* Card View Mode Toggle */}
          {/* Card View Mode Toggle: Photo Thumbnail, 4-Ball Lookdev, 360 Pano */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#0c0c0c',
              border: '1px solid #222',
              borderRadius: 8,
              padding: 2,
            }}
          >
            <button
              onClick={() => setCardDisplayMode('thumb')}
              title="Show original reference capture photograph"
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                fontSize: 11,
                fontWeight: cardDisplayMode === 'thumb' ? 800 : 500,
                backgroundColor: cardDisplayMode === 'thumb' ? 'rgba(250, 181, 13, 0.2)' : 'transparent',
                color: cardDisplayMode === 'thumb' ? '#fab50d' : '#888',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Photo Reference
            </button>
            <button
              onClick={() => setCardDisplayMode('lookdev')}
              title="Show 4-ball PBR lookdev card (Chrome, 50% Grey, Gold, Glass)"
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                fontSize: 11,
                fontWeight: cardDisplayMode === 'lookdev' ? 800 : 500,
                backgroundColor: cardDisplayMode === 'lookdev' ? 'rgba(250, 181, 13, 0.2)' : 'transparent',
                color: cardDisplayMode === 'lookdev' ? '#fab50d' : '#888',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              4-Ball Lookdev
            </button>
            <button
              onClick={() => setCardDisplayMode('pano')}
              title="Show 360 equirectangular panorama projection"
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                fontSize: 11,
                fontWeight: cardDisplayMode === 'pano' ? 800 : 500,
                backgroundColor: cardDisplayMode === 'pano' ? 'rgba(250, 181, 13, 0.2)' : 'transparent',
                color: cardDisplayMode === 'pano' ? '#fab50d' : '#888',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              360 Pano
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#0c0c0c',
              border: '1px solid #222',
              borderRadius: 8,
              padding: 2,
            }}
          >
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                color: '#666',
                padding: '0 8px',
                fontFamily: 'var(--font-mono)',
              }}
            >
              RESOLUTION:
            </span>
            {['1K (1024×512)', '2K (2048×1024)', '4K (4096×2048)'].map((r) => {
              const val = r.split(' ')[0];
              const isSelected = resolution === val;
              return (
                <button
                  key={val}
                  onClick={() => setResolution(val)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: isSelected ? 800 : 500,
                    backgroundColor: isSelected ? '#fab50d' : 'transparent',
                    color: isSelected ? '#000000' : '#888888',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Layout Grid */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left Sidebar: Categories & Lighting Filters */}
        <aside
          style={{
            width: 210,
            backgroundColor: '#050505',
            borderRight: '1px solid rgba(250, 181, 13, 0.2)',
            overflowY: 'auto',
            padding: '16px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            flexShrink: 0,
          }}
        >
          {/* Categories */}
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 900,
                color: '#fab50d',
                textTransform: 'uppercase',
                letterSpacing: 0.6,
                marginBottom: 10,
                fontFamily: 'var(--font-mono)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Layers style={{ width: 14, height: 14 }} />
              <span>ATMOSPHERES</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '7px 10px',
                      borderRadius: 8,
                      fontSize: 11.5,
                      fontWeight: isSelected ? 800 : 500,
                      backgroundColor: isSelected ? 'rgba(250, 181, 13, 0.14)' : 'transparent',
                      color: isSelected ? '#fab50d' : '#9ca3af',
                      border: isSelected ? '1px solid rgba(250, 181, 13, 0.35)' : '1px solid transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {cat.label}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        padding: '1px 6px',
                        borderRadius: 9999,
                        backgroundColor: isSelected ? 'rgba(250, 181, 13, 0.25)' : '#161616',
                        color: isSelected ? '#fab50d' : '#777',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lighting Types */}
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 900,
                color: '#fab50d',
                textTransform: 'uppercase',
                letterSpacing: 0.6,
                marginBottom: 8,
                fontFamily: 'var(--font-mono)',
              }}
            >
              LIGHTING TYPE
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {LIGHTING_FILTERS.map((f) => {
                const isSelected = selectedLighting === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setSelectedLighting(f.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '6px 10px',
                      borderRadius: 6,
                      fontSize: 11,
                      backgroundColor: isSelected ? '#181818' : 'transparent',
                      color: isSelected ? '#ffffff' : '#888888',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ flex: 1 }}>{f.label}</span>
                    {isSelected && <Check style={{ width: 12, height: 12, color: '#fab50d' }} />}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Center: HDRI Library Grid */}
        <main
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            minWidth: 0,
          }}
        >
          {/* Custom Atmosphere Synthesizer Bar */}
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 12,
              backgroundColor: '#070707',
              border: '1px solid rgba(250, 181, 13, 0.3)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.6)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles style={{ width: 16, height: 16, color: '#fab50d' }} />
                <span style={{ fontSize: 12, fontWeight: 900, color: '#ffffff', fontFamily: 'var(--font-mono)' }}>
                  SYNTHESIZE NEW CUSTOM 4K ATMOSPHERE & LIGHTING:
                </span>
              </div>
              <span style={{ fontSize: 10.5, color: '#888', fontFamily: 'var(--font-mono)' }}>
                32-BIT RADIANCE RGBE (.HDR)
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Type atmosphere prompt (e.g. Alien crimson nebula, high-noon desert sun, rainy neon city)..."
                style={{
                  flex: 1,
                  padding: '9px 14px',
                  borderRadius: 8,
                  backgroundColor: '#121212',
                  border: '1px solid rgba(250, 181, 13, 0.4)',
                  color: '#ffffff',
                  fontSize: 12.5,
                  outline: 'none',
                  fontFamily: 'var(--font-mono)',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCustomSynthesize();
                }}
              />

              <button
                onClick={handleCustomSynthesize}
                disabled={isSynthesizing}
                className="btn-gold-gradient"
                style={{
                  padding: '9px 20px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: isSynthesizing ? 'wait' : 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <Plus style={{ width: 14, height: 14 }} />
                <span>{isSynthesizing ? 'Synthesizing...' : 'GENERATE 4K HDRI'}</span>
              </button>
            </div>
          </div>

          {/* Search Bar for HDRIs & Stats */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: 440 }}>
              <Search
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 15,
                  height: 15,
                  color: '#fab50d',
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search HDRIs & atmospheres (e.g. Mars, Moon, Alien, Sunset, Forest, Desert)..."
                style={{
                  width: '100%',
                  padding: '8px 14px 8px 36px',
                  borderRadius: 8,
                  backgroundColor: '#0c0c0c',
                  border: '1px solid rgba(250, 181, 13, 0.35)',
                  boxShadow: '0 0 10px rgba(250, 181, 13, 0.12)',
                  color: '#fff',
                  fontSize: 12,
                  outline: 'none',
                  fontFamily: 'var(--font-mono)',
                }}
              />
            </div>

            <span style={{ fontSize: 11, color: '#9ca3af', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
              Showing <span style={{ color: '#fab50d', fontWeight: 800 }}>{filteredEnvironments.length}</span> of {environments.length} atmospheres
            </span>
          </div>

          {/* Environment Cards Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: 16,
            }}
          >
            {filteredEnvironments.map((env) => {
              const isSelected = activeEnv?.id === env.id;
              const cardSrc = cardDisplayMode === 'thumb' 
                ? getThumbSrc(env) 
                : cardDisplayMode === 'lookdev' 
                  ? getCardSrc(env) 
                  : getPanoSrc(env);

              return (
                <div
                  key={env.id}
                  onClick={() => setActiveEnv(env)}
                  style={{
                    backgroundColor: '#0c0c0c',
                    border: isSelected ? '2px solid #fab50d' : '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: 12,
                    overflow: 'hidden',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.18s ease',
                    boxShadow: isSelected ? '0 0 20px rgba(250, 181, 13, 0.25)' : '0 4px 16px rgba(0, 0, 0, 0.5)',
                  }}
                >
                  {/* Thumbnail Preview Area */}
                  <div
                    style={{
                      width: '100%',
                      paddingTop: cardDisplayMode === 'pano' ? '50%' : cardDisplayMode === 'thumb' ? '66%' : '75%',
                      position: 'relative',
                      backgroundColor: '#030303',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={cardSrc}
                      alt={env.title}
                      loading="lazy"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: cardDisplayMode === 'lookdev' ? 'cover' : 'cover',
                      }}
                      onError={(e) => {
                        if (cardDisplayMode === 'thumb' && env.card_img) {
                          e.target.src = getCardSrc(env);
                        } else if (cardSrc !== getPanoSrc(env)) {
                          e.target.src = getPanoSrc(env);
                        }
                      }}
                    />

                    {/* Dynamic Range Badge */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        backgroundColor: 'rgba(0, 0, 0, 0.85)',
                        backdropFilter: 'blur(4px)',
                        border: '1px solid rgba(250, 181, 13, 0.4)',
                        borderRadius: 6,
                        padding: '2px 7px',
                        fontSize: 9.5,
                        fontWeight: 800,
                        color: '#fab50d',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {env.ev_range}
                    </div>

                    <div
                      style={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        backgroundColor: 'rgba(0, 0, 0, 0.85)',
                        borderRadius: 6,
                        padding: '2px 7px',
                        fontSize: 9,
                        fontWeight: 800,
                        color: env.accent_color || '#fab50d',
                        fontFamily: 'var(--font-mono)',
                        textTransform: 'uppercase',
                      }}
                    >
                      {env.category}
                    </div>

                    {/* Dual format indicator chips */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 8,
                        left: 8,
                        display: 'flex',
                        gap: 4,
                      }}
                    >
                      <span
                        style={{
                          backgroundColor: 'rgba(0, 0, 0, 0.85)',
                          color: '#fab50d',
                          border: '1px solid rgba(250, 181, 13, 0.5)',
                          borderRadius: 4,
                          padding: '1px 5px',
                          fontSize: 8.5,
                          fontWeight: 900,
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        .RAT
                      </span>
                      <span
                        style={{
                          backgroundColor: 'rgba(0, 0, 0, 0.85)',
                          color: '#38bdf8',
                          border: '1px solid rgba(56, 189, 248, 0.5)',
                          borderRadius: 4,
                          padding: '1px 5px',
                          fontSize: 8.5,
                          fontWeight: 900,
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        .HDR
                      </span>
                    </div>
                  </div>

                  {/* Card Details & Dual Push Actions */}
                  <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <h3
                        style={{
                          fontSize: 12,
                          fontWeight: 800,
                          color: isSelected ? '#fab50d' : '#ffffff',
                          margin: 0,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          flex: 1,
                        }}
                      >
                        {env.title}
                      </h3>
                    </div>

                    <p
                      style={{
                        fontSize: 10.5,
                        color: '#888888',
                        margin: 0,
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: 1.45,
                        minHeight: 44,
                      }}
                    >
                      {env.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </main>

        {/* Resizable Divider Handle */}
        <div
          onMouseDown={() => setIsResizing(true)}
          style={{
            width: 6,
            cursor: 'col-resize',
            backgroundColor: isResizing ? '#fab50d' : 'rgba(250, 181, 13, 0.15)',
            transition: 'background-color 0.15s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            zIndex: 10,
          }}
          title="Drag to resize 360 Environment section"
        >
          <GripVertical style={{ width: 10, height: 10, color: isResizing ? '#000' : '#fab50d' }} />
        </div>

        {/* Right Sidebar: 360° True 3D Spherical Environment Inspector */}
        <aside
          style={{
            width: inspectorWidth,
            backgroundColor: '#050505',
            overflowY: 'auto',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            flexShrink: 0,
            minWidth: 320,
          }}
        >
          {/* Header with Title and Expand/Fullscreen Button */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Compass style={{ width: 16, height: 16, color: '#fab50d' }} />
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 900,
                  color: '#ffffff',
                  fontFamily: 'var(--font-mono)',
                  letterSpacing: 0.6,
                }}
              >
                360° ENVIRONMENT INSPECTOR
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {/* Expand / Theater Button */}
              <button
                onClick={() => setIsExpanded(true)}
                title="Expand 360 view to large form / fullscreen"
                style={{
                  padding: '4px 8px',
                  borderRadius: 6,
                  backgroundColor: 'rgba(250, 181, 13, 0.12)',
                  border: '1px solid rgba(250, 181, 13, 0.35)',
                  color: '#fab50d',
                  fontSize: 10.5,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <Maximize2 style={{ width: 12, height: 12 }} />
                <span>EXPAND</span>
              </button>
            </div>
          </div>

          {/* 360 Interactive WebGL Viewport Container */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              paddingTop: '65%',
              borderRadius: 12,
              overflow: 'hidden',
              border: '1px solid rgba(250, 181, 13, 0.4)',
              backgroundColor: '#020202',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.8)',
              cursor: isDraggingRef.current ? 'grabbing' : 'grab',
              userSelect: 'none',
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
          >
            <canvas
              ref={canvasRef}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                display: 'block',
              }}
            />

            {/* Viewport Overlay HUD */}
            {showOverlays && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: 10,
                }}
              >
                {/* Top HUD */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div
                    style={{
                      fontSize: 9.5,
                      fontWeight: 800,
                      color: '#fab50d',
                      backgroundColor: 'rgba(0, 0, 0, 0.75)',
                      padding: '3px 8px',
                      borderRadius: 6,
                      border: '1px solid rgba(250, 181, 13, 0.3)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    3D PERSPECTIVE (FOV: {Math.round(fov)}°)
                  </div>

                  <div
                    style={{
                      fontSize: 9.5,
                      fontWeight: 800,
                      color: '#ffffff',
                      backgroundColor: 'rgba(0, 0, 0, 0.75)',
                      padding: '3px 8px',
                      borderRadius: 6,
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    HEADING: {headingDeg}° | PITCH: {pitchDeg > 0 ? `+${pitchDeg}°` : `${pitchDeg}°`}
                  </div>
                </div>

                {/* Center Crosshair HUD */}
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 24,
                    height: 24,
                    pointerEvents: 'none',
                    opacity: 0.4,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: 11,
                      top: 0,
                      width: 2,
                      height: 24,
                      backgroundColor: '#fab50d',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: 11,
                      left: 0,
                      height: 2,
                      width: 24,
                      backgroundColor: '#fab50d',
                    }}
                  />
                </div>

                {/* Bottom HUD: Pan Tip & Controls */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span
                    style={{
                      fontSize: 9.5,
                      color: '#aaa',
                      fontFamily: 'var(--font-mono)',
                      backgroundColor: 'rgba(0, 0, 0, 0.65)',
                      padding: '2px 6px',
                      borderRadius: 4,
                    }}
                  >
                    DRAG TO LOOK 360° • SCROLL TO ZOOM
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsAutoRotating(!isAutoRotating);
                    }}
                    style={{
                      pointerEvents: 'auto',
                      padding: '3px 8px',
                      borderRadius: 6,
                      backgroundColor: isAutoRotating ? '#fab50d' : 'rgba(0, 0, 0, 0.75)',
                      border: '1px solid rgba(250, 181, 13, 0.4)',
                      color: isAutoRotating ? '#000' : '#fab50d',
                      fontSize: 9.5,
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      cursor: 'pointer',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {isAutoRotating ? <Pause style={{ width: 10, height: 10 }} /> : <Play style={{ width: 10, height: 10 }} />}
                    <span>{isAutoRotating ? 'PAUSE' : 'AUTO-ROTATE'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Exposure Slider & HUD Controls */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              backgroundColor: '#0c0c0c',
              border: '1px solid #222',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sliders style={{ width: 13, height: 13, color: '#fab50d' }} />
                <span style={{ fontSize: 11, fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-mono)' }}>
                  EXPOSURE: {exposureEv > 0 ? `+${exposureEv.toFixed(1)}` : exposureEv.toFixed(1)} EV
                </span>
              </div>
              <button
                onClick={() => setExposureEv(0.0)}
                style={{
                  fontSize: 10,
                  color: '#888',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                RESET
              </button>
            </div>

            <input
              type="range"
              min="-5.0"
              max="5.0"
              step="0.1"
              value={exposureEv}
              onChange={(e) => setExposureEv(parseFloat(e.target.value))}
              style={{
                width: '100%',
                accentColor: '#fab50d',
                cursor: 'pointer',
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              {/* Quick Reset View Button */}
              <button
                onClick={() => {
                  setYaw(0.0);
                  setPitch(0.0);
                  setFov(75.0);
                  setExposureEv(0.0);
                }}
                style={{
                  padding: '5px 10px',
                  borderRadius: 6,
                  backgroundColor: '#161616',
                  border: '1px solid #333',
                  color: '#aaa',
                  fontSize: 10.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <RotateCw style={{ width: 11, height: 11 }} />
                <span>CENTER 0°</span>
              </button>

              {/* Zoom Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button
                  onClick={() => setFov((f) => Math.max(35, f - 10))}
                  title="Zoom In"
                  style={{
                    padding: '5px 8px',
                    borderRadius: 6,
                    backgroundColor: '#161616',
                    border: '1px solid #333',
                    color: '#aaa',
                    cursor: 'pointer',
                  }}
                >
                  <ZoomIn style={{ width: 12, height: 12 }} />
                </button>
                <button
                  onClick={() => setFov((f) => Math.min(105, f + 10))}
                  title="Zoom Out"
                  style={{
                    padding: '5px 8px',
                    borderRadius: 6,
                    backgroundColor: '#161616',
                    border: '1px solid #333',
                    color: '#aaa',
                    cursor: 'pointer',
                  }}
                >
                  <ZoomOut style={{ width: 12, height: 12 }} />
                </button>
              </div>
            </div>
          </div>

          {/* Active Environment Details */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              backgroundColor: '#0c0c0c',
              border: '1px solid #222',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <h2 style={{ fontSize: 13, fontWeight: 900, color: '#ffffff', margin: 0 }}>{activeEnv?.title}</h2>
            <p style={{ fontSize: 11, color: '#888', margin: 0, lineHeight: 1.4 }}>{activeEnv?.description}</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 4 }}>
              <div style={{ padding: '6px 8px', backgroundColor: '#141414', borderRadius: 6 }}>
                <div style={{ fontSize: 9, color: '#666', fontFamily: 'var(--font-mono)' }}>DYNAMIC RANGE:</div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#fab50d', fontFamily: 'var(--font-mono)' }}>
                  {activeEnv?.ev_range}
                </div>
              </div>

              <div style={{ padding: '6px 8px', backgroundColor: '#141414', borderRadius: 6 }}>
                <div style={{ fontSize: 9, color: '#666', fontFamily: 'var(--font-mono)' }}>CATEGORY:</div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-mono)' }}>
                  {activeEnv?.category}
                </div>
              </div>

              <div style={{ padding: '6px 8px', backgroundColor: '#141414', borderRadius: 6 }}>
                <div style={{ fontSize: 9, color: '#666', fontFamily: 'var(--font-mono)' }}>LIGHTING:</div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-mono)' }}>
                  {activeEnv?.time_of_day}
                </div>
              </div>

              <div style={{ padding: '6px 8px', backgroundColor: '#141414', borderRadius: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ fontSize: 9, color: '#666', fontFamily: 'var(--font-mono)' }}>ACTIVE FORMAT:</div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    onClick={() => setSelectedFormat('rat')}
                    title="SideFX Houdini Native Mipmapped Texture"
                    style={{
                      flex: 1,
                      padding: '3px 6px',
                      borderRadius: 4,
                      fontSize: 10,
                      fontWeight: 900,
                      backgroundColor: selectedFormat === 'rat' ? '#fab50d' : '#222',
                      color: selectedFormat === 'rat' ? '#000' : '#888',
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    .RAT
                  </button>
                  <button
                    onClick={() => setSelectedFormat('hdr')}
                    title="Radiance 32-bit Float Environment Map"
                    style={{
                      flex: 1,
                      padding: '3px 6px',
                      borderRadius: 4,
                      fontSize: 10,
                      fontWeight: 900,
                      backgroundColor: selectedFormat === 'hdr' ? '#38bdf8' : '#222',
                      color: selectedFormat === 'hdr' ? '#000' : '#888',
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    .HDR
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Dual Export Actions: RAT (Houdini Native) & HDR (32-bit Radiance) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button
              onClick={() => handleExportRat(activeEnv)}
              className="btn-gold-gradient"
              title="Export SideFX Houdini native mipmapped .RAT texture"
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                cursor: 'pointer',
                fontFamily: 'var(--font-mono)',
                boxShadow: '0 4px 18px rgba(250, 181, 13, 0.25)',
              }}
            >
              <Download style={{ width: 15, height: 15 }} />
              <span>EXPORT .RAT</span>
            </button>

            <button
              onClick={() => handleExportHdr(activeEnv)}
              title="Export standard 32-bit float .HDR radiance file"
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                backgroundColor: 'rgba(56, 189, 248, 0.12)',
                border: '1px solid rgba(56, 189, 248, 0.5)',
                color: '#38bdf8',
                fontSize: 12,
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                cursor: 'pointer',
                fontFamily: 'var(--font-mono)',
                transition: 'all 0.15s ease',
              }}
            >
              <Download style={{ width: 15, height: 15 }} />
              <span>EXPORT .HDR</span>
            </button>
          </div>

          {onSendToCanvas && (
            <button
              onClick={() => onSendToCanvas(activeEnv)}
              title="Pin this HDRI Lookdev 4-Ball Card onto KV Studio Canvas"
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                backgroundColor: 'rgba(250, 181, 13, 0.12)',
                border: '1.5px solid rgba(250, 181, 13, 0.45)',
                color: '#fab50d',
                fontSize: 11.5,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                cursor: 'pointer',
                fontFamily: 'var(--font-mono)',
                transition: 'all 0.15s ease',
              }}
            >
              <Layers style={{ width: 14, height: 14 }} />
              <span>PIN LOOKDEV CARD TO CANVAS</span>
            </button>
          )}

          {/* Dual Copy Actions: RAT & HDR */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              onClick={() => handleCopyPath(activeEnv, 'rat')}
              style={{
                padding: '7px 10px',
                borderRadius: 8,
                backgroundColor: '#121212',
                border: '1px solid #222',
                color: '#ddd',
                fontSize: 10.5,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                cursor: 'pointer',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {copiedPath === 'rat' ? <Check style={{ width: 12, height: 12, color: '#fab50d' }} /> : <Copy style={{ width: 12, height: 12 }} />}
              <span>{copiedPath === 'rat' ? 'Copied RAT!' : 'Copy .RAT Path'}</span>
            </button>

            <button
              onClick={() => handleCopyPath(activeEnv, 'hdr')}
              style={{
                padding: '7px 10px',
                borderRadius: 8,
                backgroundColor: '#121212',
                border: '1px solid #222',
                color: '#ddd',
                fontSize: 10.5,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                cursor: 'pointer',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {copiedPath === 'hdr' ? <Check style={{ width: 12, height: 12, color: '#38bdf8' }} /> : <Copy style={{ width: 12, height: 12 }} />}
              <span>{copiedPath === 'hdr' ? 'Copied HDR!' : 'Copy .HDR Path'}</span>
            </button>
          </div>

          {/* Environment Maps Path info */}
          <div
            style={{
              padding: '8px 10px',
              backgroundColor: '#070707',
              borderRadius: 6,
              border: '1px solid #1a1a1a',
              fontSize: 9.5,
              color: '#888',
              fontFamily: 'var(--font-mono)',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <span style={{ color: '#fab50d', fontWeight: 800 }}>.RAT:</span> {activeEnv?.rat_path || 'N/A'}
            </div>
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <span style={{ color: '#38bdf8', fontWeight: 800 }}>.HDR:</span> {activeEnv?.hdr_path || 'N/A'}
            </div>
          </div>
        </aside>
      </div>

      {/* FULLSCREEN / THEATER MODE 360 MODAL (ADJUSTABLE EXPAND FEATURE) */}
      {isExpanded && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            backgroundColor: '#000000',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Theater Header HUD */}
          <div
            style={{
              padding: '12px 20px',
              backgroundColor: 'rgba(5, 5, 5, 0.9)',
              backdropFilter: 'blur(10px)',
              borderBottom: '1px solid rgba(250, 181, 13, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Compass style={{ width: 20, height: 20, color: '#fab50d' }} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 14, fontWeight: 900, color: '#ffffff', fontFamily: 'var(--font-mono)' }}>
                    {activeEnv?.title}
                  </span>
                  <span
                    style={{
                      fontSize: 9.5,
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: 9999,
                      backgroundColor: 'rgba(250, 181, 13, 0.2)',
                      color: '#fab50d',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {activeEnv?.category} • {activeEnv?.ev_range}
                  </span>
                </div>
                <div style={{ fontSize: 10, color: '#888', fontFamily: 'var(--font-mono)' }}>
                  FULLSCREEN 360° ENVIRONMENT SPHERE • HEADING: {headingDeg}° • PITCH: {pitchDeg}° • FOV: {Math.round(fov)}°
                </div>
              </div>
            </div>

            {/* Quick Controls in Theater Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {/* Exposure Slider */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#fab50d', fontFamily: 'var(--font-mono)' }}>
                  EV: {exposureEv > 0 ? `+${exposureEv.toFixed(1)}` : exposureEv.toFixed(1)}
                </span>
                <input
                  type="range"
                  min="-5.0"
                  max="5.0"
                  step="0.1"
                  value={exposureEv}
                  onChange={(e) => setExposureEv(parseFloat(e.target.value))}
                  style={{ width: 110, accentColor: '#fab50d', cursor: 'pointer' }}
                />
              </div>

              {/* Auto Rotate Toggle */}
              <button
                onClick={() => setIsAutoRotating(!isAutoRotating)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 6,
                  backgroundColor: isAutoRotating ? '#fab50d' : '#141414',
                  color: isAutoRotating ? '#000' : '#fab50d',
                  border: '1px solid rgba(250, 181, 13, 0.4)',
                  fontSize: 11,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {isAutoRotating ? <Pause style={{ width: 12, height: 12 }} /> : <Play style={{ width: 12, height: 12 }} />}
                <span>{isAutoRotating ? 'PAUSE ROTATION' : 'AUTO-ROTATE'}</span>
              </button>

              {/* Export in Theater Mode (.RAT / .HDR) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  onClick={() => handleExportRat(activeEnv)}
                  className="btn-gold-gradient"
                  style={{
                    padding: '6px 14px',
                    borderRadius: 6,
                    fontSize: 11.5,
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  <Download style={{ width: 13, height: 13 }} />
                  <span>EXPORT .RAT</span>
                </button>
                <button
                  onClick={() => handleExportHdr(activeEnv)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 6,
                    fontSize: 11.5,
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    backgroundColor: 'rgba(56, 189, 248, 0.2)',
                    border: '1px solid rgba(56, 189, 248, 0.5)',
                    color: '#38bdf8',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  <Download style={{ width: 13, height: 13 }} />
                  <span>EXPORT .HDR</span>
                </button>
              </div>

              {/* Close / Collapse Theater Mode Button */}
              <button
                onClick={() => setIsExpanded(false)}
                title="Exit Fullscreen (or press Esc)"
                style={{
                  padding: '6px 12px',
                  borderRadius: 6,
                  backgroundColor: '#1c1c1c',
                  border: '1px solid #444',
                  color: '#ffffff',
                  fontSize: 11,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <Minimize2 style={{ width: 14, height: 14 }} />
                <span>EXIT FULLSCREEN (ESC)</span>
              </button>
            </div>
          </div>

          {/* Fullscreen 3D 360 WebGL Canvas */}
          <div
            style={{
              flex: 1,
              position: 'relative',
              width: '100%',
              height: '100%',
              overflow: 'hidden',
              cursor: isDraggingRef.current ? 'grabbing' : 'grab',
              userSelect: 'none',
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
          >
            <canvas
              ref={expandedCanvasRef}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                display: 'block',
              }}
            />

            {/* Bottom floating helper badge */}
            <div
              style={{
                position: 'absolute',
                bottom: 24,
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: 'rgba(0, 0, 0, 0.75)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(250, 181, 13, 0.4)',
                borderRadius: 9999,
                padding: '6px 18px',
                fontSize: 11,
                fontWeight: 700,
                color: '#fab50d',
                fontFamily: 'var(--font-mono)',
                pointerEvents: 'none',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.8)',
              }}
            >
              DRAG IN ANY DIRECTION TO EXPLORE 360° ENVIRONMENT • SCROLL TO ZOOM (FOV {Math.round(fov)}°)
            </div>
          </div>
        </div>
      )}
    </div>
  );
}