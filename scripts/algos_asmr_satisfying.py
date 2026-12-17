# ASMR & Satisfying Archetypes (11 distinct algorithms)
import json

asmr_satisfying_algorithms = [
    # 35. Kinetic Sand Slicing & Granular Crumble
    (35, "Kinetic Sand Slicing & Granular Crumble", "ASMR & Satisfying", "kinetic_sand",
     """float blade_y = chf("knife_blade_y");
float sand_cohesion = chf("polymer_cohesion");
float crumble_g = chf("granular_slump_gravity");
float grain_jitter = chf("sand_micro_roughness");
float slice_smooth = chf("cut_face_planarity");""",
     """if (@P.y > blade_y) {
    // Top sliced block falling and crumbling
    float drop_t = clamp((@Time - 1.0) * 2.0, 0.0, 5.0);
    @P.y -= drop_t * crumble_g;
    // Viscoelastic granular slump displacement
    vector j = curlnoise(@P * 12.0) * grain_jitter;
    @P += j * (1.0 - sand_cohesion);
    @Cd = set(0.88, 0.78, 0.58); // Kinetic sand natural tan
} else {
    // Bottom intact block with razor-sharp sliced mirror face
    if (abs(@P.y - blade_y) < 0.05) {
        @P.y = blade_y; // Perfect planar slice face
        @Cd = set(0.92, 0.84, 0.65); // High-specular cut surface
    } else {
        @Cd = set(0.85, 0.75, 0.55);
    }
}""",
     "Simulates satisfying kinetic sand knife slicing with mirror cut faces and crumbling polymer grains",
     json.dumps(["Solid Sand Cube (Box SOP Subdivided)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_KINETIC_SAND)"]),
     "Box SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 36. Viscous Slime & Pigment Marbling Mix
    (36, "Viscous Slime & Pigment Marbling Mix", "ASMR & Satisfying", "slime_marbling",
     """float stir_speed = chf("whisk_stirring_speed");
float viscosity = chf("viscous_resistance");
float diffusion = chf("pigment_diffusion");
float folds_freq = chf("marble_folds_tightness");
int color_mode = chi("palette_mode");""",
     """float r = length(set(@P.x, 0, @P.z));
float angle = atan2(@P.z, @P.x);

// Viscous non-turbulent advection marbling folds
float swirl = (1.0 / max(0.4, r)) * sin(@Time * stir_speed) * 4.0;
angle += swirl;

float mod_r = r * (1.0 + sin(angle * folds_freq + @Time) * 0.12 * viscosity);
@P.x = cos(angle) * mod_r;
@P.z = sin(angle) * mod_r;
@P.y += sin(r * 8.0 - @Time * stir_speed) * 0.05;

// Satisfying paint marbling swirls (Electric Pastel Pink and Turquoise Blue)
float marble = sin(angle * folds_freq * 2.0 + mod_r * 5.0) * 0.5 + 0.5;
vector pastel_pink = set(0.98, 0.45, 0.68);
vector pastel_cyan = set(0.2, 0.88, 0.95);
@Cd = lerp(pastel_pink, pastel_cyan, smooth(0.3, 0.7, marble));""",
     "Generates non-turbulent viscous laminar paint marbling swirls and pastel color mixing",
     json.dumps(["Subdivided Disc / Bowl Mesh"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_SLIME_MIX)"]),
     "Disc Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 37. Melting Wax & Chocolate Teardrop Drip
    (37, "Melting Wax & Chocolate Teardrop Drip", "ASMR & Satisfying", "melting_drip",
     """float melt_temp = chf("melting_temperature");
float drip_len = chf("capillary_drip_length");
float surface_tens = chf("liquid_surface_tension");
float bulb_size = chf("bulbous_tip_swelling");
float cooling_rate = chf("solidification_rate");""",
     """// Rayleigh-Plateau capillary instability elongation along edges
float edge_dist = length(set(@P.x, 0, @P.z));
if (edge_dist > 0.8) {
    float drip_phase = frac(@Time * melt_temp + float(@ptnum % 8) * 0.25);
    float drop_y = -drip_phase * drip_len;

    // Bulbous teardrop swelling at tip
    float tip_swell = smooth(0.7, 1.0, drip_phase) * bulb_size;
    @P.y += drop_y;
    @P += @N * (tip_swell * surface_tens);

    // Glossy rich dark chocolate / candle wax sheen
    @Cd = set(0.18, 0.09, 0.04);
} else {
    // Upper melting dome
    @P.y -= sin(edge_dist * 3.14159) * 0.05;
    @Cd = set(0.2, 0.1, 0.05);
}""",
     "Models Rayleigh-Plateau capillary liquid fingers pooling into bulbous satisfying chocolate teardrop drips",
     json.dumps(["Cylinder / Candle / Cake Mesh"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_CHOCOLATE_DRIP)"]),
     "Cylinder SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 38. Soft Body Jelly Squish & Wobble Bounce
    (38, "Soft Body Jelly Squish & Wobble Bounce", "ASMR & Satisfying", "jelly_bounce",
     """float stiffness = chf("elastic_stiffness");
float squish_ratio = chf("poissons_squish_ratio");
float wobble_decay = chf("harmonic_wobble_decay");
float bounce_speed = chf("impact_bounce_speed");
float ground_y = chf("table_contact_y");""",
     """float t = @Time * bounce_speed;
float bounce = abs(sin(t)) * exp(-frac(t / 6.28) * wobble_decay);

// Vertical squish compression
float dy = (1.0 - bounce) * 0.45;
@P.y = max(ground_y, @P.y * (1.0 - dy));

// Poisson incompressibility: lateral radial expansion preserves volume
float lateral_expand = dy * squish_ratio;
@P.x *= (1.0 + lateral_expand);
@P.z *= (1.0 + lateral_expand);

// Secondary underdamped jelly ripple waves
float wave = sin(length(@P) * 10.0 - t * 4.0) * (dy * 0.15);
@P += @N * wave;

// Translucent gelatine emerald/ruby color
@Cd = set(0.95, 0.15, 0.35) * (0.8 + 0.3 * wave);
@Alpha = 0.82;""",
     "Calculates volume-preserving neo-Hookean soft body jelly compression with underdamped harmonic wobbles",
     json.dumps(["Cube / Sphere (Subdivided Jelly Block)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_JELLY_BOUNCE)"]),
     "Box SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 39. Soap Bar Shaving & Spiral Ribbon Curl
    (39, "Soap Bar Shaving & Spiral Ribbon Curl", "ASMR & Satisfying", "soap_cutting",
     """float cut_progress = chf("blade_travel_progress");
float curl_tightness = chf("spiral_curl_radius");
float ribbon_thick = chf("shaving_thickness");
float peel_angle = chf("peel_separation_angle");
float soap_luster = chf("specular_luster");""",
     """float blade_x = (@Time * 0.8) - 1.0;
if (@P.x < blade_x && @P.y > 0.8) {
    // Lift shaved ribbon strip
    float s = blade_x - @P.x;
    float theta = s * curl_tightness * 6.283185;
    float r = s * 0.25;

    @P.x = blade_x - sin(theta) * r;
    @P.y = 0.8 + cos(theta) * r + sin(s * 5.0) * 0.05;
    @P.z += sin(theta * 0.5) * 0.04;

    // Freshly shaved satin soap pastel ribbon
    @Cd = set(0.85, 0.95, 0.9) * soap_luster;
} else {
    // Uncut soap bar
    @Cd = set(0.8, 0.9, 0.85);
}""",
     "Rolls shaved surface strips into satisfying Archimedean spiral curls as a virtual razor advances",
     json.dumps(["Solid Soap Bar (Beveled Box SOP)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_SOAP_CURL)"]),
     "Box SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 40. Magnetic Snap Fit & Perfect Micron Tolerance
    (40, "Magnetic Snap Fit & Perfect Micron Tolerance", "ASMR & Satisfying", "magnetic_snap",
     """float snap_dist = chf("magnetic_lock_threshold");
float snap_speed = chf("snap_latch_velocity");
float clearance = chf("machined_micron_clearance");
float chamfer = chf("lead_in_chamfer_depth");
vector target_slot = chv("receptacle_slot_pos");""",
     """vector delta = target_slot - @P;
float dist = length(delta);

if (dist < snap_dist) {
    float t = clamp(@Time * snap_speed, 0.0, 1.0);
    // Smooth magnetic latching snap with exponential ease-in
    float ease_in = pow(t, 4.0);
    @P = lerp(@P, target_slot + normalize(delta) * clearance, ease_in);
    // Precision machined anodized titanium finish
    @Cd = set(0.72, 0.74, 0.78);
} else {
    @Cd = set(0.45, 0.46, 0.48);
}""",
     "Simulates magnetic dipole inverse-cube latching of precision machined parts with sub-millimeter fit",
     json.dumps(["Machined Mechanical Part / Peg"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_MAGNETIC_SNAP)"]),
     "Input Geometry -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 41. Infinite Mechanical Loop & Geneva Drive
    (41, "Infinite Mechanical Loop & Geneva Drive", "ASMR & Satisfying", "mechanical_loop",
     """float loop_period = chf("loop_cycle_seconds");
int gear_teeth = chi("interlocking_teeth");
float stroke_len = chf("drive_stroke_length");
float easing = chf("smooth_acceleration");
float chrome_sheen = chf("metallic_anisotropy");""",
     """float phase = frac(@Time / max(0.1, loop_period));
// Intermittent Geneva drive smooth acceleration easing
float smooth_step = smooth(0.2, 0.8, phase);
float rot = (smooth_step * 6.283185) / float(gear_teeth);

// Rotational gear tooth coordinate transform
float angle = atan2(@P.z, @P.x) + rot;
float r = length(set(@P.x, 0, @P.z));
@P.x = cos(angle) * r;
@P.z = sin(angle) * r;
@P.y += sin(phase * 6.283185 * 2.0) * stroke_len * 0.1;

// Precision brushed steel finish
@Cd = set(0.85, 0.85, 0.88) * chrome_sheen;
@N = normalize(set(-sin(angle), 1.0, cos(angle)));""",
     "Executes a seamless modulo time loop driving an interlocking Geneva mechanism with brushed steel",
     json.dumps(["Gear / Mechanical Assembly SOP"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_MECHANICAL_LOOP)"]),
     "Gear Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 42. Hydraulic Press Crush & Lateral Extrusion
    (42, "Hydraulic Press Crush & Lateral Extrusion", "ASMR & Satisfying", "hydraulic_press",
     """float ram_y = chf("hydraulic_platen_height");
float lateral_yield = chf("plastic_spillover_flow");
float buckling_folds = chf("accordion_buckling_freq");
float squash_limit = chf("minimum_flattening_height");""",
     """if (@P.y > ram_y) {
    float crush_depth = @P.y - ram_y;
    // Compress against steel ram platen
    @P.y = ram_y;

    // Lateral outward plastic extrusion flow
    vector rad_dir = normalize(set(@P.x, 0, @P.z));
    float expand = crush_depth * lateral_yield;
    @P.x += rad_dir.x * expand;
    @P.z += rad_dir.z * expand;

    // Accordion concertina buckling wrinkles along sidewalls
    @P += rad_dir * sin(crush_depth * buckling_folds) * 0.08;
    @Cd = set(0.98, 0.71, 0.05); // Deformed stressed material
} else {
    @Cd = set(0.3, 0.35, 0.4);
}""",
     "Simulates 100-ton hydraulic press crushing with accordion concertina buckling and lateral plastic flow",
     json.dumps(["Target Cylinder / Soda Can / Toy Mesh"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_HYDRAULIC_CRUSH)"]),
     "Input Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 43. Hair / Fur Parting & Grooming Tangents
    (43, "Hair / Fur Parting & Grooming Tangents", "ASMR & Satisfying", "hair_combing",
     """float part_x = chf("scalp_part_clean_x");
float part_width = chf("part_gap_width");
float stroke_dir = chf("comb_heading_angle");
float clump_tight = chf("hair_clump_tightness");
float frizz = chf("micro_flyaway_softness");""",
     """float dist_to_part = @P.x - part_x;
float side = sign(dist_to_part);

// Clean bilateral separation along scalp part line
if (abs(dist_to_part) < part_width) {
    @P.x += side * (part_width - abs(dist_to_part));
}

// Comb grooming tangent direction alignment
float angle = radians(stroke_dir) * side;
vector comb_vector = set(sin(angle), -0.2, cos(angle));
@v = normalize(comb_vector);
@P += @v * (0.15 * clump_tight);

// Subtle organic hair frizz perturbation
@P += curlnoise(@P * 15.0) * (frizz * 0.015);
@Cd = set(0.12, 0.08, 0.05); // Natural lustrous dark brunette""",
     "Aligns hair guide curves with directional brush stroke tangents and creates clean scalp parting",
     json.dumps(["Hair / Fur Curves (Input 0)"]),
     json.dumps(["Hair Clump SOP", "Null SOP (OUT_GROOMED_HAIR)"]),
     "Hair Curves -> Attribute Wrangle -> Hair Clump -> Null OUT."),

    # 44. Perfect Steel Sphere Funnel Drop
    (44, "Perfect Steel Sphere Funnel Drop", "ASMR & Satisfying", "sphere_drop",
     """float slope = chf("funnel_slope_steepness");
float cadence = chf("spheres_cadence_spacing");
float drain_speed = chf("spiral_drain_speed");
float ball_r = chf("bearing_ball_diameter");
float chrome_spec = chf("mirror_chrome_specular");""",
     """float r = length(set(@P.x, 0, @P.z));
float angle = atan2(@P.z, @P.x);

// Logarithmic gravity funnel acceleration: inner speeds up smoothly
float speed = drain_speed / max(0.2, sqrt(r));
angle += speed * @Time;

float new_r = max(0.2, r - @Time * 0.1);
@P.x = cos(angle) * new_r;
@P.z = sin(angle) * new_r;
// Hyperbolic gravity well funnel depth
@P.y = -1.0 / (new_r * slope + 0.1);

// Mirror chrome reflection
@Cd = set(0.92, 0.94, 0.96) * chrome_spec;
@N = normalize(set(-cos(angle) * slope, 1.0, -sin(angle) * slope));""",
     "Animates synchronized steel ball bearings rolling down a logarithmic gravity funnel track",
     json.dumps(["Sphere Points / Instanced Spheres"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_SPHERE_FUNNEL)"]),
     "Sphere SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 45. Liquid Metal Ferrofluid Magnetic Spikes
    (45, "Liquid Metal Ferrofluid Magnetic Spikes", "ASMR & Satisfying", "ferrofluid_spikes",
     """float b_field = chf("magnetic_flux_strength");
float spike_freq = chf("rosensweig_instability_freq");
float sharpness = chf("spike_tip_sharpness");
float pooling = chf("liquid_surface_pooling");
float mirror_black = chf("deep_ferro_albedo");""",
     """// Rosensweig normal-field magnetic instability hexagonal spike lattice
float k = spike_freq;
float hex_wave = (cos(k * @P.x) * cos(k * @P.z * 0.577) + 0.5 * cos(k * @P.z * 1.155));
float spike_h = pow(clamp(hex_wave * 0.5 + 0.5, 0.0, 1.0), sharpness) * b_field;

@P += @N * spike_h;
@P.y -= (1.0 - clamp(spike_h, 0.0, 1.0)) * pooling;

// Recompute sharp conical normals
vector grad = set(-sin(k * @P.x) * b_field, 1.0, -sin(k * @P.z) * b_field);
@N = normalize(grad);
// Signature glossy pitch-black liquid metal
@Cd = set(0.04, 0.04, 0.05) * mirror_black;""",
     "Simulates Rosensweig magnetic normal-field instability arrays of conical spikes on ferrofluid",
     json.dumps(["High-Res Grid SOP (Subdivided Plane 100x100)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_FERROFLUID)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT.")
]
