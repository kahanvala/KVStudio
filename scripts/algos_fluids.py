# Fluids & Liquids Archetypes (8 distinct algorithms)
import json

fluids_algorithms = [
    # 55. Ink Droplet Bleed & Toroidal Vortex Ring
    (55, "Ink Droplet Bleed & Toroidal Vortex Ring", "Fluids & Liquids", "ink_bleed",
     """float inject_speed = chf("entry_injection_momentum");
float ring_radius = chf("vortex_smoke_ring_roll");
float diffusion = chf("molecular_diffusion");
float fingering_turb = chf("saffman_taylor_fingering");
float ink_opacity = chf("subsurface_ink_alpha");""",
     """// Toroidal vortex ring roll dynamics
float r = length(set(@P.x, 0, @P.z));
float angle = atan2(@P.z, @P.x);

// Downward translation + toroidal curling roll
@P.y -= inject_speed * @TimeInc;
float roll = sin((r - ring_radius) * 4.0) * 0.15;
@P.y += roll;

// Saffman-Taylor delicate fingering tendrils
vector turb = curlnoise(@P * 2.5 + set(0, @Time * 0.2, 0)) * fingering_turb;
@P += turb * 0.1;

// Deep calligraphy carbon black / indigo ink with delicate dilution edges
@Cd = set(0.04, 0.05, 0.08);
@Alpha = clamp(ink_opacity * (1.0 - smooth(0.0, 3.0, length(@P))), 0.1, 0.95);""",
     "Simulates ink droplet vortex rings rolling into delicate Saffman-Taylor fingering tendrils in water",
     json.dumps(["Sphere SOP (Droplet Seed)", "Scatter SOP (35k pts)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_INK_BLEED)"]),
     "Sphere SOP -> Scatter SOP -> POP Wrangle -> POP Solver -> Null OUT."),

    # 56. Directional Blood Splatter & Surface Drips
    (56, "Directional Blood Splatter & Surface Drips", "Fluids & Liquids", "blood_splatter",
     """float impact_angle = chf("impact_angle_degrees");
float splatter_vel = chf("splatter_velocity");
int spines_count = chi("perimeter_spines_count");
float drip_gravity = chf("vertical_drip_runoff");
float arterial_fade = chf("oxygenated_arterial_fade");""",
     """float theta = radians(impact_angle);
// Elliptical parent stain with aspect ratio = sin(impact_angle)
float sin_theta = sin(max(0.1, theta));
float r = length(set(@P.x, 0, @P.z / sin_theta));
float angle = atan2(@P.z, @P.x);

// Radiating projectile spines and satellite droplets
float spines = sin(angle * float(spines_count)) * 0.15;
float mod_r = r * (1.0 + spines);

if (mod_r < 1.0) {
    // Gravity runoff vertical downward drip tails
    if (@Time > 1.0 && @P.z < 0.0) {
        @P.y -= (@Time - 1.0) * drip_gravity;
    }
    // Deep oxygenated arterial crimson red
    @Cd = set(0.55, 0.02, 0.03);
    @Alpha = 0.95;
} else {
    @Alpha = 0.0;
}""",
     "Calculates forensic droplet impact mechanics: elliptical parent stains, spines, and gravity drips",
     json.dumps(["Planar Wall Mesh (Grid SOP)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_BLOOD_SPLATTER)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 57. Water Crown Worthington Splash
    (57, "Water Crown Worthington Splash", "Fluids & Liquids", "water_crown",
     """float crown_h = chf("crown_sheet_height");
float crown_r = chf("splash_sheet_expansion");
int cusp_spikes = chi("rayleigh_spikes_count");
float central_jet = chf("worthington_rebound_jet");
float surface_tens = chf("capillary_rim_tension");""",
     """float r = length(set(@P.x, 0, @P.z));
float angle = atan2(@P.z, @P.x);

// Expanding parabolic fluid splash sheet
float t_wave = @Time * 2.5;
float sheet_r = crown_r * t_wave;

if (abs(r - sheet_r) < 0.35) {
    // Upper rim Rayleigh capillary spikes
    float spikes = sin(angle * float(cusp_spikes)) * 0.3;
    @P.y = crown_h * (1.0 - smooth(0.0, 3.0, t_wave)) + spikes;
    // Rim thickening from surface tension
    @P += @N * (surface_tens * 0.08);
}

// Central Worthington Rayleigh rebound jet column
if (r < 0.3 && t_wave > 0.8) {
    float jet_y = sin(clamp((t_wave - 0.8) * 3.14159, 0.0, 3.14159)) * central_jet;
    @P.y = max(@P.y, jet_y);
}

// Crystal clear refractive aquatic blue
@Cd = set(0.15, 0.65, 0.95);
@Alpha = 0.75;""",
     "Models Worthington splash crowns: expanding parabolic sheets, rim Rayleigh spikes, and central rebound jets",
     json.dumps(["Subdivided Water Plane (Grid SOP 120x120)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_WATER_CROWN)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 58. Nucleate Boiling Liquid & Surfacing Bubbles
    (58, "Nucleate Boiling Liquid & Surfacing Bubbles", "Fluids & Liquids", "boiling_bubbles",
     """float heat_flux = chf("nucleation_density");
float buoyancy_up = chf("bubble_buoyancy");
float expansion = chf("depressurization_swelling");
float burst_rate = chf("surface_burst_spray");
float liquid_churn = chf("convective_churning");""",
     """// Buoyant upward acceleration: F_b = (rho_liquid - rho_vapor) * g * V
@v.y += buoyancy_up * @TimeInc;
@P += @v * @TimeInc;

// Bubbles expand as ambient hydrostatic pressure decreases towards surface
float depth_factor = clamp(1.0 - @P.y * 0.2, 0.2, 2.5);
@pscale = chf("initial_bubble_radius") * depth_factor * expansion;

// Convective liquid churning turbulence
vector churn = curlnoise(@P * 1.5 + set(0, @Time * 0.8, 0)) * liquid_churn;
@P += churn * 0.05;

// Meniscus burst when reaching surface (y >= 0)
if (@P.y >= 0.0) {
    @Cd = set(1.0, 1.0, 1.0); // Aerated bursting foam
    @v += set(churn.x * 2.0, burst_rate, churn.z * 2.0);
} else {
    // Translucent steam bubble sheen
    @Cd = set(0.85, 0.95, 1.0);
    @Alpha = 0.6;
}""",
     "Simulates nucleate pool boiling bubbles nucleating at heated floors, expanding, and bursting at surface",
     json.dumps(["Boiling Pot Fluid Source Points"]),
     json.dumps(["POP Solver", "Null SOP (OUT_BOILING_BUBBLES)"]),
     "Source Points -> POP Wrangle -> POP Solver -> Null OUT."),

    # 59. Hydrodynamic Cavitation & Bubble Collapse
    (59, "Hydrodynamic Cavitation & Bubble Collapse", "Fluids & Liquids", "cavitation_bubbles",
     """float shear_vel = chf("shear_velocity");
float vapor_size = chf("microbubble_diameter");
float implosion_force = chf("rayleigh_plesset_force");
float hydrostatic_p = chf("ambient_pressure");
float shock_radius = chf("cavitation_shock_ring");""",
     """float r = length(set(@P.x, 0, @P.z));
// Low pressure vortex core drops below saturated vapor pressure
float pressure = hydrostatic_p - (shear_vel / max(0.2, r * r));

if (pressure < 0.0) {
    // Cavitation vapor bubble formation
    @pscale = vapor_size * sqrt(abs(pressure));
    @Cd = set(0.9, 0.98, 1.0); // Silvery vapor pocket
} else {
    // Violent Rayleigh-Plesset implosion collapse: inward microjet shock
    @v -= normalize(@P) * (implosion_force * pressure);
    @pscale = max(0.001, vapor_size * 0.1);
    @Cd = set(0.2, 0.5, 0.85); // Submerged liquid body
}""",
     "Evaluates Rayleigh-Plesset hydrodynamic cavitation vapor pocket nucleation and violent implosion shocks",
     json.dumps(["Propeller Blade Water Stream"]),
     json.dumps(["POP Solver", "Null SOP (OUT_CAVITATION)"]),
     "Propeller Fluid Source -> POP Wrangle -> POP Solver -> Null OUT."),

    # 60. Pressurized Flamethrower Fuel Stream
    (60, "Pressurized Flamethrower Fuel Stream", "Fluids & Liquids", "flamethrower_fire",
     """float nozzle_p = chf("napalm_stream_velocity");
float atomization = chf("droplet_shearing_rate");
float ignition_dist = chf("ignition_standoff");
float billow_growth = chf("thermal_fireball_expansion");
vector nozzle_dir = normalize(chv("nozzle_aim_vector"));""",
     """if (length(nozzle_dir) < 0.01) nozzle_dir = set(0, 0, 1);

float dist = dot(@P, nozzle_dir);
// Coherent pressurized liquid jet arcing through air under gravity
@v = nozzle_dir * nozzle_p + set(0, -9.81 * @TimeInc * dist * 0.1, 0);

// Ignition delay: unburnt liquid fuel atomizes into turbulent fireball billow
if (dist > ignition_dist) {
    float flame_phase = dist - ignition_dist;
    vector billow = curlnoise(@P * 0.5 + set(0, @Time * 0.8, 0)) * (flame_phase * atomization);
    @P += billow;
    @pscale = chf("base_pscale") * (1.0 + flame_phase * billow_growth);

    // Thickened napalm combustion: blazing yellow core to black sooty smoke
    float burn = clamp(flame_phase * 0.2, 0.0, 1.0);
    @Cd = lerp(set(1.0, 0.85, 0.1), set(0.12, 0.08, 0.05), burn);
} else {
    // Unburnt liquid fuel stream
    @Cd = set(0.45, 0.35, 0.1);
}""",
     "Simulates pressurized thickened fuel jets arcing under gravity and atomizing into burning napalm billows",
     json.dumps(["Flamethrower Nozzle Emitter"]),
     json.dumps(["Pyro Solver / POP Solver", "Null SOP (OUT_FLAMETHROWER)"]),
     "Nozzle Source -> POP Wrangle -> POP Solver -> Null OUT."),

    # 61. Wispy Cigarette Smoke & Vortex Shedding
    (61, "Wispy Cigarette Smoke & Vortex Shedding", "Fluids & Liquids", "wispy_smoke",
     """float laminar_h = chf("laminar_column_length");
float kh_shear = chf("kelvin_helmholtz_roll");
float buoyancy = chf("thermal_buoyancy");
float dissipation = chf("air_diffusion_rate");
float vortex_freq = chf("shedding_frequency");""",
     """float y = @P.y;
// Vertical thermal convection ascent
@v.y = buoyancy * (1.0 + 0.2 * sin(@Time * 2.0));
@P.y += @v.y * @TimeInc;

if (y < laminar_h) {
    // Stable smooth laminar filament
    @Cd = set(0.85, 0.85, 0.88);
    @Alpha = 0.85;
} else {
    // Kelvin-Helmholtz shear instability: unspools into interlocking vortex rings
    float unstable_t = (y - laminar_h) * kh_shear;
    float theta = unstable_t * vortex_freq * 6.283185;
    float r = sin(unstable_t) * 0.25;

    @P.x += cos(theta) * r;
    @P.z += sin(theta) * r;
    @P += curlnoise(@P * 1.8 + set(0, @Time * 0.4, 0)) * (unstable_t * 0.1);

    // Wispy semi-transparent delicate blue-gray smoke
    @Cd = set(0.75, 0.8, 0.85);
    @Alpha = clamp(0.7 - (y - laminar_h) * dissipation, 0.05, 0.65);
}""",
     "Simulates laminar smoke filaments ascending before rolling into Kelvin-Helmholtz toroidal vortex rings",
     json.dumps(["Incense / Cigarette Tip Emitter"]),
     json.dumps(["POP Solver", "Null SOP (OUT_WISPY_SMOKE)"]),
     "Tip Emitter -> POP Wrangle -> POP Solver -> Null OUT."),

    # 62. Dry Ice Ground Fog & Sublimation Spill
    (62, "Dry Ice Ground Fog & Sublimation Spill", "Fluids & Liquids", "dry_ice_fog",
     """float fog_density = chf("co2_gas_density");
float negative_b = chf("negative_buoyancy_drop");
float creeping_speed = chf("ground_creeping_velocity");
float sublimation = chf("sublimation_fade_rate");
float spill_cascade = chf("staircase_cascade_drop");""",
     """// Heavy cold CO2 gas pools along ground: negative thermal buoyancy
@P.y -= negative_b * @TimeInc;
@P.y = max(0.02, @P.y); // Cling to floor boundary

// Horizontal creeping spillway flow outwards
vector ground_flow = normalize(set(@P.x, 0, @P.z)) * creeping_speed;
@P += (ground_flow + curlnoise(@P * 0.5) * 0.08) * @TimeInc;

// Dense white opaque blanket sublimating into clear ambient air
float life = @Time * sublimation;
@Cd = set(0.95, 0.96, 0.98);
@Alpha = clamp(fog_density - life * 0.15, 0.1, 0.95);
@pscale = chf("base_pscale") * (1.0 + life * 0.3);""",
     "Models dense heavy sublimated CO2 gas pooling on floors and spilling down steps with negative buoyancy",
     json.dumps(["Dry Ice Container Points"]),
     json.dumps(["POP Solver", "Null SOP (OUT_DRY_ICE_FOG)"]),
     "Container Points -> POP Wrangle -> POP Solver -> Null OUT.")
]
