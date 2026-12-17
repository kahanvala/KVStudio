# Nature & Weather Archetypes (11 distinct algorithms)
import json

nature_weather_algorithms = [
    # 24. Tsunami Megawave & Shoaling Barrel Curl
    (24, "Tsunami Megawave & Shoaling Barrel Curl", "Nature & Weather", "tsunami_wave",
     """float wave_h = chf("tsunami_peak_height");
float curl_amt = chf("barrel_curl_factor");
float shoaling = chf("shoaling_compression");
float travel_speed = chf("wave_propagation_speed");
vector travel_dir = normalize(chv("wave_heading"));""",
     """if (length(travel_dir) < 0.01) travel_dir = set(1, 0, 0);
float coord = dot(set(@P.x, 0, @P.z), travel_dir) - @Time * travel_speed;

// Non-linear shallow-water wave steepening
float phase = coord * shoaling;
float wave_front = exp(-phase * phase * 0.1);
float crest = smooth(-2.0, 1.0, phase) * wave_front;

// Forward parabolic barrel curl displacement
@P.y += crest * wave_h;
@P += travel_dir * (crest * crest * curl_amt * wave_h);

// Jacobian crest aeration foam mask
float foam = smooth(wave_h * 0.65, wave_h, @P.y);
@foam = foam;
// Deep abyssal ocean blue to aerated white froth
@Cd = lerp(set(0.02, 0.12, 0.28), set(0.96, 0.98, 1.0), foam);
@N = normalize(@N + travel_dir * (crest * -1.5));""",
     "Simulates shallow-water shoaling non-linear wave steepening, overhanging barrel curl, and foam",
     json.dumps(["High-Res Grid SOP (150x150)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_TSUNAMI)"]),
     "Grid SOP (150x150) -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 25. Tornado Vortex & Rankine Funnel
    (25, "Tornado Vortex & Rankine Funnel", "Nature & Weather", "tornado_funnel",
     """float vortex_h = chf("vortex_vertical_span");
float core_r = chf("touchdown_core_radius");
float cloud_r = chf("cloud_deck_radius");
float rot_speed = chf("angular_spin_speed");
float updraft = chf("central_updraft_suction");
float tilt_amp = chf("horizontal_vortex_tilt");""",
     """float y_norm = clamp(@P.y / max(0.1, vortex_h), 0.0, 1.0);
// Parabolic funnel radius expansion with altitude
float radius = lerp(core_r, cloud_r, pow(y_norm, 1.8));

// Dynamic helical axis tilt
float tilt_x = sin(y_norm * 3.14159 + @Time) * tilt_amp;
float tilt_z = cos(y_norm * 3.14159 + @Time * 0.8) * tilt_amp;

float angle = atan2(@P.z - tilt_z, @P.x - tilt_x);
// Rankine combined vortex: core solid rotation, outer inverse potential swirl
float spin = (rot_speed / max(0.2, radius)) * 6.283185 + (@Time * 2.0);
angle += spin;

vector turb = curlnoise(@P * 0.4 + set(0, @Time * 0.5, 0)) * (0.4 + y_norm * 0.6);
@P.x = tilt_x + cos(angle) * radius + turb.x;
@P.z = tilt_z + sin(angle) * radius + turb.z;
@P.y += updraft * y_norm + turb.y * 0.2;

@v = set(-sin(angle), updraft, cos(angle)) * (rot_speed * radius);
// Debris wall coloration: dark soil base fading to tropospheric storm cloud
@Cd = lerp(set(0.14, 0.12, 0.1), set(0.45, 0.48, 0.52), smooth(0.05, 0.7, y_norm));""",
     "Evaluates a Rankine combined vortex funnel with parabolic sky flare, axial updraft, and soil dust",
     json.dumps(["Cylinder / Grid / Scatter Points"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_TORNADO)"]),
     "Cylinder SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 26. Cumulus Cloud Formations & Thermal Billows
    (26, "Cumulus Cloud Formations & Thermal Billows", "Nature & Weather", "volumetric_clouds",
     """float cloud_base = chf("lifting_condensation_level");
float billow_scale = chf("cumulus_billow_scale");
float anvil_ceil = chf("inversion_layer_ceiling");
float erosion = chf("entrainment_erosion");
float silver_line = chf("forward_scattering_glow");""",
     """// Multi-octave Worley / Simplex cauliflower billows
vector noise_p = @P * billow_scale + set(@Time * 0.05, 0, 0);
float billow = 0.0;
float amp = 1.0;
for (int i = 0; i < 3; i++) {
    billow += (1.0 - abs(anoise(noise_p))) * amp;
    noise_p *= 2.1;
    amp *= 0.5;
}

// Flat lifting condensation base level (LCL) and upper anvil truncation
float base_mask = smooth(cloud_base - 0.2, cloud_base + 0.4, @P.y);
float anvil_mask = 1.0 - smooth(anvil_ceil - 0.5, anvil_ceil, @P.y);
float density = clamp(billow * base_mask * anvil_mask - erosion * 0.2, 0.0, 1.0);

@P += @N * (density * 0.45);
@density = density;
// Sunlight forward scattering silver lining
@Cd = lerp(set(0.75, 0.78, 0.82), set(1.0, 0.98, 0.95), pow(density, 1.5) * silver_line);""",
     "Constructs volumetric cumulus cloud billows with flat LCL bases, cauliflower domes, and sun scatter",
     json.dumps(["Sphere SOP (Base Cloud Volume)"]),
     json.dumps(["Pyro Post-Process", "Null SOP (OUT_CLOUDS)"]),
     "Sphere SOP -> Attribute Wrangle -> Pyro Post-Process -> Null OUT."),

    # 27. Volcano Eruption & Ballistic Magma Bombs
    (27, "Volcano Eruption & Ballistic Magma Bombs", "Nature & Weather", "volcano_magma",
     """float eject_vel = chf("muzzle_ejection_speed");
float grav = chf("volcanic_gravity");
float air_drag = chf("ballistic_drag");
float cooling = chf("crust_cooling_rate");
vector vent_pos = chv("caldera_vent_pos");""",
     """vector vel = @v;
if (length(vel) < 0.1) {
    // Initial explosive cone dispersal from caldera vent
    float pitch = radians(lerp(65.0, 85.0, rand(@ptnum).x));
    float yaw = rand(@ptnum + 1.2).y * 6.283185;
    vector dir = set(cos(yaw) * cos(pitch), sin(pitch), sin(yaw) * cos(pitch));
    @v = dir * eject_vel * (0.8 + 0.4 * rand(@ptnum + 3.4).x);
}

// Ballistic gravity and drag integration
@v.y -= grav * @TimeInc;
@v *= (1.0 - air_drag * @TimeInc);
@P += @v * @TimeInc;

// Magma bomb thermal cooling: yellow-orange liquid crusting into black scoria
float temp = clamp(1.0 - (@Time * cooling), 0.0, 1.0);
vector incandescent = set(1.0, 0.75, 0.1);
vector scoria_rock = set(0.12, 0.11, 0.1);
@Cd = lerp(scoria_rock, incandescent, pow(temp, 2.0));
@pscale = chf("base_pscale") * (0.8 + 0.4 * temp);""",
     "Simulates explosive caldera ballistic magma bomb trajectories and thermal basalt crust cooling",
     json.dumps(["POP Source (Caldera Vent Points)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_MAGMA_BOMBS)"]),
     "Caldera Point Source -> POP Wrangle -> POP Solver -> Null OUT."),

    # 28. Viscous Lava Flow & Ropy Pahoehoe Crust
    (28, "Viscous Lava Flow & Ropy Pahoehoe Crust", "Nature & Weather", "lava_crust",
     """float flow_speed = chf("flow_speed");
float yield_thresh = chf("bingham_yield_threshold");
float chilling_rate = chf("surface_chilling_rate");
float rope_freq = chf("pahoehoe_ropes_frequency");
float fissure_glow = chf("fissure_glow_intensity");""",
     """vector flow_dir = set(0, 0, 1);
float dist = dot(@P, flow_dir) - @Time * flow_speed;

// Non-Newtonian Bingham plastic ropy Pahoehoe skin folds
float folds = sin(dist * rope_freq + sin(@P.x * 2.0) * 1.5) * 0.12;
@P.y += folds;
@P += curlnoise(@P * 1.2 + set(0, @Time * 0.1, 0)) * 0.05;

// Cooling crust with incandescent tensile fissures between folds
float shear = abs(folds) * 10.0;
float fissure = smooth(0.65, 0.95, shear);

vector black_basalt = set(0.1, 0.08, 0.07);
vector molten_magma = set(1.0, 0.55, 0.02) * fissure_glow;
@Cd = lerp(black_basalt, molten_magma, fissure);""",
     "Models non-Newtonian Bingham plastic ropy Pahoehoe lava wrinkling with incandescent crust fissures",
     json.dumps(["Grid SOP (Terrain Incline)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_LAVA_FLOW)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 29. Powder Snow Avalanche & Basal Slab Slide
    (29, "Powder Snow Avalanche & Basal Slab Slide", "Nature & Weather", "snow_avalanche",
     """float incline_g = chf("slope_gravity");
float basal_friction = chf("coulomb_friction");
float powder_billow = chf("aerosol_billow_height");
float entrainment = chf("air_entrainment_rate");
vector slope_dir = normalize(chv("slope_descent_vector"));""",
     """if (length(slope_dir) < 0.01) slope_dir = set(0, -0.6, 0.8);

// Basal granular slab sliding
@v += slope_dir * (incline_g * (1.0 - basal_friction) * @TimeInc);
@P += @v * @TimeInc;

// Turbulent aerosol powder suspension cloud rolling overhead
vector turb = curlnoise(@P * 0.8 + set(0, @Time * 0.5, 0));
float height_lift = smooth(0.0, 20.0, length(@v)) * powder_billow;
@P += set(turb.x, abs(turb.y) * height_lift, turb.z) * 0.15;

// Pristine alpine white snow with shadow occlusion
@Cd = lerp(set(0.85, 0.9, 0.98), set(1.0, 1.0, 1.0), clamp(@P.y * 0.1, 0.0, 1.0));
@pscale = chf("base_pscale") * (1.0 + height_lift * 0.2);""",
     "Simulates dual-layer avalanche mechanics: granular slab slide with billowing powder aerosol cloud",
     json.dumps(["Mountain Terrain (Input 0)", "Scatter SOP (30k pts)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_AVALANCHE)"]),
     "Mountain Terrain -> Scatter SOP -> POP Wrangle -> POP Solver -> Null OUT."),

    # 30. Desert Haboob Sandstorm & Saltation
    (30, "Desert Haboob Sandstorm & Saltation", "Nature & Weather", "sandstorm_devil",
     """float wind_vel = chf("haboob_front_velocity");
float saltation_h = chf("sand_saltation_height");
float suspension_lift = chf("thermal_lift");
float extinction = chf("dust_extinction_density");
vector storm_heading = normalize(chv("storm_heading"));""",
     """if (length(storm_heading) < 0.01) storm_heading = set(1, 0, 0);

// Saltation bounce mechanics along desert floor
float bounce = abs(sin(@Time * 8.0 + float(@ptnum) * 1.7)) * saltation_h;
@v = storm_heading * wind_vel + set(0, bounce * suspension_lift, 0);

// Atmospheric curl noise suspension
vector gust = curlnoise(@P * 0.3 + set(@Time * 0.2, 0, 0)) * 0.5;
@P += (@v + gust) * @TimeInc;

// Desert ochre dust wall palette: terracotta ground to golden dusty haze
float y = clamp(@P.y * 0.2, 0.0, 1.0);
@Cd = lerp(set(0.68, 0.42, 0.2), set(0.88, 0.72, 0.45), y);
@Alpha = clamp(extinction * (1.0 - y * 0.4), 0.2, 0.95);""",
     "Simulates eolian sand saltation bounces and towering atmospheric Haboob dust wall suspensions",
     json.dumps(["Desert Plane (Grid SOP)", "Scatter SOP (40k pts)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_SANDSTORM)"]),
     "Grid SOP -> Scatter SOP (40k pts) -> POP Wrangle -> POP Solver -> Null OUT."),

    # 31. Earthquake Seismic Fault & Ground Fissure
    (31, "Earthquake Seismic Fault & Ground Fissure", "Nature & Weather", "ground_fissure",
     """float fault_slip = chf("fault_slip_distance");
float chasm_depth = chf("chasm_opening_depth");
float seismic_freq = chf("rayleigh_wave_frequency");
float tortuosity = chf("fault_tortuosity");
vector fault_axis = normalize(chv("fault_line_axis"));""",
     """if (length(fault_axis) < 0.01) fault_axis = set(0, 0, 1);
vector perp = set(-fault_axis.z, 0, fault_axis.x);

// Jagged tectonic fault boundary line
float fault_line = dot(@P, perp) + sin(dot(@P, fault_axis) * 3.0) * tortuosity;
float side = sign(fault_line);
float dist_to_fault = abs(fault_line);

// Strike-slip horizontal dislocation
@P += fault_axis * (side * fault_slip * 0.5);

// Chasm opening and vertical canyon drop along fault seam
if (dist_to_fault < 0.8) {
    float drop = (1.0 - dist_to_fault / 0.8) * chasm_depth;
    @P.y -= drop;
    @P -= perp * (side * 0.3); // Fissure gap expansion
    @Cd = set(0.1, 0.08, 0.06); // Dark fractured subterranean rock
} else {
    // Decaying sinusoidal Rayleigh ground waves radiating away from epicenter
    float wave = sin(dist_to_fault * seismic_freq - @Time * 6.0) * exp(-dist_to_fault * 0.4);
    @P.y += wave * 0.25;
    @Cd = set(0.35, 0.32, 0.28);
}""",
     "Splits terrain along a jagged tectonic strike-slip fault with vertical chasm drop and seismic waves",
     json.dumps(["High-Res Grid SOP (120x120)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_EARTHQUAKE)"]),
     "Grid SOP (120x120) -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 32. Tropical Cyclone Swirl & Coriolis Rainbands
    (32, "Tropical Cyclone Swirl & Coriolis Rainbands", "Nature & Weather", "cyclone_swirl",
     """float eye_r = chf("calm_eye_radius");
float eyewall_r = chf("eyewall_peak_radius");
float coriolis_w = chf("coriolis_spin_rate");
int rainbands = chi("rainband_arms_count");
float central_p = chf("central_pressure_deficit");""",
     """float r = length(set(@P.x, 0, @P.z));
float angle = atan2(@P.z, @P.x);

// Cyclostrophic balance: calm eye transitioning to violent eyewall winds
float v_theta;
if (r < eye_r) {
    v_theta = (r / eye_r) * coriolis_w * 0.3; // Calm core
} else {
    v_theta = coriolis_w * (eyewall_r / max(0.1, r)); // Cyclonic outer swirl
}
angle += v_theta * @Time;

// Logarithmic spiral rainband arms
float arm_wave = cos(float(rainbands) * angle - log(max(0.1, r)) * 2.5);
float band_lift = smooth(0.2, 0.8, arm_wave) * 0.35;

@P.x = cos(angle) * r;
@P.z = sin(angle) * r;
@P.y += band_lift * (1.0 - smooth(0.0, 10.0, r));

// Satellite radar color map: calm blue eye, severe magenta/red eyewall, green rainbands
if (r < eye_r) @Cd = set(0.1, 0.3, 0.6);
else if (r < eyewall_r * 1.5) @Cd = set(0.95, 0.1, 0.2); // Intense eyewall
else @Cd = lerp(set(0.1, 0.7, 0.2), set(0.2, 0.4, 0.8), smooth(eyewall_r, 12.0, r));""",
     "Constructs a tropical cyclone with calm central eye, high-velocity eyewall, and spiral rainband arms",
     json.dumps(["Subdivided Grid SOP / Cloud Scatter"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_CYCLONE)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 33. Raindrop Puddle Ripples & Capillary Waves
    (33, "Raindrop Puddle Ripples & Capillary Waves", "Nature & Weather", "raindrop_ripples",
     """float rain_intensity = chf("rainfall_intensity");
float ripple_damping = chf("viscous_damping");
float wave_vel = chf("capillary_velocity");
float grid_spacing = chf("puddle_grid_spacing");
float specular_boost = chf("wet_reflectivity");""",
     """float h_accum = 0.0;
// Superposition of stochastic concentric Bessel capillary wave origins
for (int i = 0; i < 4; i++) {
    float seed_x = (rand(i * 19.3 + 1.2).x - 0.5) * grid_spacing;
    float seed_z = (rand(i * 37.1 + 5.4).x - 0.5) * grid_spacing;
    float drop_time = @Time * 2.0 + rand(i * 7.7).x * 6.28;
    float t_cycle = frac(drop_time);

    float d = distance(set(@P.x, 0, @P.z), set(seed_x, 0, seed_z));
    float wavefront = t_cycle * wave_vel;
    float dist_front = abs(d - wavefront);

    if (dist_front < 0.6 && d < wave_vel) {
        float wave = sin(d * 18.0 - drop_time * 12.0) * exp(-d * ripple_damping);
        h_accum += wave * (1.0 - t_cycle) * rain_intensity;
    }
}

@P.y += h_accum * 0.08;
@N = normalize(set(-h_accum * 2.0, 1.0, -h_accum * 2.0));
// Wet map reflection boost
@Cd = set(0.08, 0.14, 0.22) * (1.0 + abs(h_accum) * specular_boost * 10.0);""",
     "Superimposes stochastic concentric capillary ripple waves with viscous damping and wet maps",
     json.dumps(["Planar Water Grid (Subdivided)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_RIPPLES)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 34. Aurora Borealis Geomagnetic Curtains
    (34, "Aurora Borealis Geomagnetic Curtains", "Nature & Weather", "aurora_borealis",
     """float curtain_alt = chf("ionosphere_altitude");
float fold_freq = chf("magnetic_folds_frequency");
float flutter_speed = chf("solar_wind_flutter");
float green_o1 = chf("oxygen_green_intensity");
float purple_n2 = chf("nitrogen_purple_intensity");""",
     """float y = @P.y;
float y_norm = clamp(y / curtain_alt, 0.0, 1.0);

// Sinusoidal magnetic sheet folds with solar wind flutter
float fold = sin(@P.x * fold_freq + @Time * flutter_speed) * 0.45;
float micro_flutter = sin(@P.x * fold_freq * 3.5 - @Time * flutter_speed * 1.8) * 0.15;
@P.z += (fold + micro_flutter) * (0.5 + y_norm * 0.8);

// Multi-altitude spectral emission lines:
// Lower curtain: Oxygen-I 557.7nm emerald green
// Upper rays: Nitrogen N2+ molecular crimson/purple at high altitudes
vector emerald = set(0.12, 0.98, 0.45) * green_o1;
vector magenta_purple = set(0.85, 0.15, 0.92) * purple_n2;

@Cd = lerp(emerald, magenta_purple, smooth(0.3, 0.9, y_norm));
@Alpha = sin(y_norm * 3.14159) * (0.6 + 0.4 * abs(fold));""",
     "Simulates auroral geomagnetic ribbon curtains with solar wind flutter and altitude color gradients",
     json.dumps(["Vertical Ribbon Plane (Grid SOP 100x40)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_AURORA)"]),
     "Vertical Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT.")
]
