# Destruction & Impact Archetypes (9 distinct algorithms)
import json

destruction_algorithms = [
    # 46. Glass Shatter & High-Velocity Bullet Web
    (46, "Glass Shatter & High-Velocity Bullet Web", "Destruction & Impact", "glass_shatter",
     """float impact_energy = chf("bullet_impact_energy");
int radial_cracks = chi("radial_cracks_count");
int concentric_rings = chi("concentric_break_rings");
float spall_blowout = chf("spall_forward_velocity");
vector bullet_hit = chv("bullet_impact_origin");
vector bullet_dir = normalize(chv("bullet_trajectory_vector"));""",
     """vector delta = @P - bullet_hit;
float d = length(delta);
float angle = atan2(delta.z, delta.x);

// Radial crack fissures fanning outward from impact point
float crack_pattern = sin(angle * float(radial_cracks)) * cos(d * float(concentric_rings) * 3.14159);
float is_crack = smooth(0.85, 0.98, abs(crack_pattern));

if (d < 1.5) {
    float falloff = 1.0 - smooth(0.0, 1.5, d);
    // Forward spall cone ejection along bullet vector
    @P += bullet_dir * (spall_blowout * falloff * impact_energy);
    @v = bullet_dir * (spall_blowout * 5.0 * falloff) + curlnoise(@P * 5.0) * 0.5;
    // Shattered frosted crystalline fracture lines
    @Cd = lerp(set(0.85, 0.95, 1.0), set(1.0, 1.0, 1.0), is_crack);
    @Alpha = 0.65;
} else {
    @Cd = set(0.85, 0.95, 1.0);
    @Alpha = 0.25;
}""",
     "Generates high-velocity glass bullet webbing cracks, radial stress release rings, and spall ejecta",
     json.dumps(["Thin Glass Plane (Grid SOP)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_GLASS_SHATTER)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 47. Meteor Impact Crater & Overturned Rim
    (47, "Meteor Impact Crater & Overturned Rim", "Destruction & Impact", "meteor_crater",
     """float crater_r = chf("cavity_radius");
float rim_overturn = chf("rim_overturn_height");
float central_peak = chf("central_peak_rebound");
float ejecta_blanket = chf("distal_ejecta_extent");
vector impact_pos = chv("meteorite_impact_pos");""",
     """float d = distance(set(@P.x, 0, @P.z), set(impact_pos.x, 0, impact_pos.z));
float r_norm = d / max(0.1, crater_r);

if (r_norm < 1.0) {
    // Hemispherical excavation bowl depression
    float bowl = -cos(r_norm * 1.57079) * (crater_r * 0.45);
    // Central rebound peak uplift in center
    float peak = exp(-r_norm * r_norm * 25.0) * central_peak;
    @P.y += bowl + peak;
    @Cd = set(0.12, 0.1, 0.08); // Shocked breccia rock
} else if (r_norm < 2.0) {
    // Overturned rim ridge elevated above surrounding terrain
    float rim_phase = (r_norm - 1.0);
    float rim_ridge = sin(rim_phase * 3.14159) * rim_overturn * exp(-rim_phase * 2.0);
    @P.y += rim_ridge;
    @Cd = set(0.28, 0.25, 0.22);
} else {
    // Distal ejecta rays
    float rays = sin(atan2(@P.z - impact_pos.z, @P.x - impact_pos.x) * 16.0) * 0.05;
    @P.y += rays * exp(-r_norm * 0.5);
    @Cd = set(0.35, 0.32, 0.28);
}""",
     "Excavates transient impact craters with overturned rim ridges and central rebound uplift peaks",
     json.dumps(["Subdivided Ground Terrain (Grid SOP)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_METEOR_CRATER)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 48. Wood Splintering & Anisotropic Fiber Tear
    (48, "Wood Splintering & Anisotropic Fiber Tear", "Destruction & Impact", "wood_splinter",
     """float grain_ratio = chf("grain_anisotropy_ratio");
float splinter_len = chf("splinter_elongation");
float break_load = chf("flexural_breaking_load");
float bark_shear = chf("bark_shear_peeling");
vector grain_axis = normalize(chv("wood_tracheid_axis"));""",
     """if (length(grain_axis) < 0.01) grain_axis = set(0, 1, 0);

// Longitudinal cellular tracheid projection
float longitudinal = dot(@P, grain_axis);
vector lateral = @P - grain_axis * longitudinal;

// Orthotropic tensile fiber snap with jagged splinter elongation
float break_noise = anoise(set(lateral.x * 15.0, longitudinal * 0.5, lateral.z * 15.0));
if (longitudinal > 0.0) {
    float splinter = pow(abs(break_noise), 2.0) * splinter_len;
    @P += grain_axis * splinter;
    @P += normalize(lateral + set(0.001,0,0.001)) * (splinter * 0.15);
    @Cd = set(0.72, 0.55, 0.35); // Raw yellow pine cellulose interior
} else {
    @Cd = set(0.25, 0.16, 0.09); // Dark outer tree bark
}""",
     "Simulates orthotropic cellular wood grain snapping with elongated pointed cellulose splinters",
     json.dumps(["Timber Beam / Log Mesh (Box SOP)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_WOOD_SPLINTER)"]),
     "Box SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 49. Sheet Metal Crumpling & Plastic Tearing
    (49, "Sheet Metal Crumpling & Plastic Tearing", "Destruction & Impact", "metal_tearing",
     """float impact_joules = chf("crash_impact_joules");
float buckling_folds = chf("plastic_buckling_creases");
float tear_threshold = chf("tensile_rupture_threshold");
float crease_sharp = chf("plastic_hinge_crease");
vector collision_dir = normalize(chv("collision_vector"));""",
     """if (length(collision_dir) < 0.01) collision_dir = set(0, 0, -1);

float depth = dot(@P, collision_dir);
if (depth > 0.0) {
    // Plastic hinge concertina accordion buckling
    float fold = sin(depth * buckling_folds) * crease_sharp;
    @P += @N * (fold * impact_joules * 0.1);

    // Tensile tear rupture: jagged torn serrated metal edges
    vector tear_noise = curlnoise(@P * 4.0);
    if (length(tear_noise) > tear_threshold) {
        @P += normalize(tear_noise) * 0.25;
        @Cd = set(0.95, 0.95, 0.98); // Freshly torn shiny metal edge
    } else {
        @Cd = set(0.45, 0.12, 0.1); // Painted automotive chassis body
    }
}""",
     "Calculates plastic hinge accordion folding and jagged tensile rupture tearing in sheet metal",
     json.dumps(["Automotive Chassis / Car Door Panel"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_CRUMPLED_METAL)"]),
     "Sheet Metal Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 50. Progressive Building Collapse & Demolition
    (50, "Progressive Building Collapse & Demolition", "Destruction & Impact", "building_collapse",
     """float squib_timing = chf("implosion_squib_delay");
float collapse_speed = chf("pancake_collapse_speed");
float failure_radius = chf("column_failure_radius");
float dust_kickout = chf("air_blast_debris_spread");
float floor_height = chf("floor_slab_interval");""",
     """float t = @Time - squib_timing;
if (t > 0.0) {
    float floor_id = floor(@P.y / floor_height);
    float fall_delay = floor_id * 0.12;
    if (t > fall_delay) {
        float elapsed = t - fall_delay;
        // Gravitational free-fall acceleration
        @P.y -= 0.5 * 9.81 * elapsed * elapsed * (collapse_speed * 0.2);
        @P.y = max(0.0, @P.y);

        // Lateral concrete blowout from trapped air compression
        vector blowout = normalize(set(@P.x, 0, @P.z)) * dust_kickout * elapsed;
        @P += blowout;
        @Cd = set(0.55, 0.53, 0.5); // Crushed concrete debris
    }
} else {
    @Cd = set(0.65, 0.65, 0.68); // Intact skyscraper facade
}""",
     "Simulates structural progressive pancake collapse of floor slabs with lateral air blast debris",
     json.dumps(["Building / Tower Geometry (Box SOP)"]),
     json.dumps(["RBD Bullet Solver", "Null SOP (OUT_DEMOLITION)"]),
     "Building Mesh -> Attribute Wrangle -> RBD Solver -> Null OUT."),

    # 51. Thanos Snap Ashing Disintegration
    (51, "Thanos Snap Ashing Disintegration", "Destruction & Impact", "disintegration_snap",
     """float sweep_progress = chf("decay_wave_sweep");
float ash_peel_speed = chf("ash_drift_speed");
float wind_drift = chf("dissolution_wind");
float ember_burn = chf("incandescent_ash_glow");
vector wind_vec = normalize(chv("wind_direction"));""",
     """if (length(wind_vec) < 0.01) wind_vec = set(1, 0.2, 0.3);

// Spatio-temporal disintegration frontier along Y axis
float noise_val = anoise(@P * 3.5);
float threshold = @P.y + noise_val * 0.4;

if (threshold < sweep_progress) {
    float decay_time = sweep_progress - threshold;
    // Peeling fluttering black ash flakes
    vector curl = curlnoise(@P * 2.0 + set(0, @Time * 0.5, 0));
    @P += (wind_vec * wind_drift + curl * 0.4) * (decay_time * ash_peel_speed);
    @pscale = max(0.002, chf("base_pscale") * (1.0 - decay_time * 0.4));

    // Burning ember edge: bright incandescent yellow-orange fading to cold charcoal
    float ember = smooth(0.0, 0.3, decay_time) * (1.0 - smooth(0.3, 0.8, decay_time));
    @Cd = lerp(set(0.08, 0.08, 0.09), set(1.0, 0.55, 0.05), ember * ember_burn);
    @Alpha = clamp(1.0 - decay_time * 0.5, 0.0, 1.0);
} else {
    @Cd = set(0.75, 0.65, 0.55); // Intact character skin
}""",
     "Peels vertices into fluttering charcoal ash flakes with glowing ember edges carried by wind",
     json.dumps(["Character / Prop Geometry"]),
     json.dumps(["POP Solver / Normal SOP", "Null SOP (OUT_DISINTEGRATION)"]),
     "Input Geometry -> Attribute Wrangle -> Null OUT (OUT_DISINTEGRATION)."),

    # 52. Bullet Time Slow-Mo Debris & Mach Cone
    (52, "Bullet Time Slow-Mo Debris & Mach Cone", "Destruction & Impact", "bullet_time",
     """float time_dilation = chf("time_scale_slowdown");
float mach_angle = chf("supersonic_cone_angle");
float tumble_inertia = chf("slowmo_rotational_inertia");
vector bullet_pos = chv("bullet_current_position");
vector bullet_vel = normalize(chv("bullet_velocity_vector"));""",
     """vector delta = @P - bullet_pos;
float dist = length(delta);

// Kinematic time dilation: trajectory momentum scaled by micro-timestep
@v *= time_dilation;
@w *= time_dilation * tumble_inertia;
@P += @v * @TimeInc;

// Supersonic Mach cone shockwave boundary
float cone_align = dot(normalize(delta), -bullet_vel);
float cone_limit = cos(radians(mach_angle));
if (cone_align > cone_limit && dist < 3.0) {
    // Air wake refractive compression shockwave
    @P += normalize(delta) * 0.04;
    @Cd = set(0.9, 0.95, 1.0);
} else {
    @Cd = set(0.4, 0.38, 0.35); // Slow-mo debris masonry
}""",
     "Scales momentum by micro-timesteps, freezing fragmented glass, masonry, and Mach cones in bullet time",
     json.dumps(["Fragmented Debris Stream"]),
     json.dumps(["POP Solver", "Null SOP (OUT_BULLET_TIME)"]),
     "Debris Points -> Attribute Wrangle -> POP Solver -> Null OUT."),

    # 53. Demolition Dust Plume & Ground Surge
    (53, "Demolition Dust Plume & Ground Surge", "Destruction & Impact", "dust_plume",
     """float blast_pressure = chf("overpressure_expansion");
float ground_friction = chf("boundary_drag");
float convective_lift = chf("convective_rise_speed");
float fallout_rate = chf("coarse_grit_settling");
float billow_opacity = chf("billow_opacity");""",
     """// Pyroclastic ground surge density current
float r = length(set(@P.x, 0, @P.z));
vector rad_dir = normalize(set(@P.x, 0, @P.z));

// Radial ground expansion with toroidal vortex ring roll
float surge = blast_pressure / max(0.5, r);
@P.x += rad_dir.x * surge;
@P.z += rad_dir.z * surge;
@P.y += convective_lift * @TimeInc - fallout_rate * 0.05;

vector turb = curlnoise(@P * 0.6 + set(0, @Time * 0.3, 0));
@P += turb * 0.12;

// Dense dusty masonry brown to pale airborne particulate
@Cd = lerp(set(0.42, 0.38, 0.32), set(0.75, 0.72, 0.68), clamp(@P.y * 0.2, 0.0, 1.0));
@Alpha = billow_opacity * (1.0 - smooth(1.0, 15.0, r));""",
     "Simulates toroidal mushroom ground surges with rolling vortex rings and coarse grit fallout",
     json.dumps(["Scatter SOP (Plume Seeds - 40k pts)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_DUST_PLUME)"]),
     "Scatter SOP -> POP Wrangle -> POP Solver -> Null OUT."),

    # 54. Rapid Rust & Chemical Cavity Corrosion
    (54, "Rapid Rust & Chemical Cavity Corrosion", "Destruction & Impact", "rapid_corrosion",
     """float corrosion_wave = chf("oxidation_chemical_wave");
float pitting_depth = chf("pitting_cavity_depth");
float flaking_scabs = chf("blister_scabs_roughness");
float crevice_bias = chf("crevice_corrosion_bias");
float rust_saturation = chf("ferric_oxide_saturation");""",
     """float curvature = clamp(1.0 - dot(@N, set(0,1,0)), 0.0, 1.0);
float oxidation = smooth(0.0, 1.0, corrosion_wave + curvature * crevice_bias);

if (oxidation > 0.05) {
    // Caustic micro-pitting corrosion cavity eating
    float pit = anoise(@P * 25.0) * pitting_depth * oxidation;
    float scab = abs(anoise(@P * 8.0)) * flaking_scabs * oxidation;
    @P -= @N * pit;
    @P += @N * scab;

    // Ferric oxide reddish-brown rust patina
    vector clean_steel = set(0.65, 0.68, 0.72);
    vector ferric_rust = set(0.62, 0.22, 0.08) * rust_saturation;
    @Cd = lerp(clean_steel, ferric_rust, oxidation);
} else {
    @Cd = set(0.65, 0.68, 0.72);
}""",
     "Eats metal surfaces into porous caustic pitting cavities with flaky reddish-brown ferric oxide crust",
     json.dumps(["Metal Plate / Pipe / Mechanical Mesh"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_RUST_CORROSION)"]),
     "Input Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT.")
]
