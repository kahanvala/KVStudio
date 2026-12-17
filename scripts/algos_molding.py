# Molding & Sculpting Archetypes (12 distinct algorithms based on user reference images)
import json

molding_algorithms = [
    # 1. Topographic Contour Relief & CNC Carving (Image 4 Top-Left)
    (101, "Topographic Contour Relief & CNC Carving", "Molding", "molding_topographic_relief",
     """float contour_step = chf("terrace_contour_step");
float groove_depth = chf("cnc_toolpath_depth");
float wall_bevel = chf("draft_angle_bevel");
float plateau_flatness = chf("plateau_flatness");
float elevation_scale = chf("elevation_relief_scale");""",
     """// Multi-octave geological elevation field
vector p = @P * 0.8;
float h = (anoise(p) * 0.5 + anoise(p * 2.3) * 0.25 + anoise(p * 4.7) * 0.125) * elevation_scale;

// Stepped isoline contour shelves and CNC toolpath grooves
float step_id = floor(h / contour_step);
float frac_h = frac(h / contour_step);
float shelf_y = (step_id + smooth(0.5 - wall_bevel, 0.5 + wall_bevel, frac_h)) * contour_step * plateau_flatness;

// Carve sharp isoline CNC ball-nose milling grooves between contour shelves
float groove = exp(-pow(frac_h - 0.5, 2.0) * 45.0) * groove_depth;
@P.y = shelf_y - groove;

// Normal recomputation for crisp milled terrace edges
float dh_dx = (anoise(p + set(0.01, 0, 0)) - anoise(p - set(0.01, 0, 0))) * 50.0;
float dh_dz = (anoise(p + set(0, 0, 0.01)) - anoise(p - set(0, 0, 0.01))) * 50.0;
@N = normalize(set(-dh_dx, 1.0, -dh_dz));

// Architectural plaster / resin relief palette: soft matte white with ambient groove shading
float ao = clamp(1.0 - groove * 8.0, 0.35, 1.0);
@Cd = set(0.92, 0.93, 0.95) * ao;""",
     "Carves stepped topographical elevation isolines and ball-nose CNC router grooves into plaster/resin mold slabs",
     json.dumps(["Subdivided Mold Slab (Grid SOP 140x140)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_TOPOGRAPHIC_RELIEF)"]),
     "Grid SOP (140x140) -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 2. Radial Fibrous Tendril Burst & Coral Mycelium (Image 4 Top-Right)
    (102, "Radial Fibrous Tendril Burst & Coral Mycelium", "Molding", "molding_fibrous_tendril_burst",
     """int strand_count = chi("fiber_strands_count");
int steps_per_strand = chi("segments_resolution");
float burst_radius = chf("burst_outer_radius");
float core_twist = chf("central_knot_twist");
float curl_amp = chf("curl_divergence_amplitude");
float strand_thick = chf("fiber_root_thickness");""",
     """float two_pi = 6.2831853;
for (int s = 0; s < strand_count; s++) {
    float theta = (float(s) / float(strand_count)) * two_pi;
    float jitter_z = (rand(s * 13.7 + 1.2).x - 0.5) * 0.4;
    vector start_p = set(cos(theta) * 0.15, jitter_z * 0.2, sin(theta) * 0.15);

    int prim = addprim(0, "polyline");
    vector cur_p = start_p;
    int p_prev = addpoint(0, cur_p);
    addvertex(0, prim, p_prev);

    for (int i = 1; i <= steps_per_strand; i++) {
        float t = float(i) / float(steps_per_strand);
        float r = t * burst_radius;

        // Radiant expansion with central knot vortex spin and harmonic curl noise
        float spin_angle = theta + (1.0 - t) * core_twist + @Time * 0.2;
        vector radial_dir = set(cos(spin_angle), 0, sin(spin_angle));

        vector turb = curlnoise(cur_p * 1.8 + set(float(s) * 0.05, @Time * 0.3, 0)) * (curl_amp * t);
        vector next_p = set(cos(spin_angle) * r, 0, sin(spin_angle) * r) + turb;
        next_p.y = sin(t * 12.0 + float(s)) * (0.25 * t);

        int p_next = addpoint(0, next_p);
        float width = strand_thick * pow(1.0 - t * 0.85, 0.65);
        setpointattrib(0, "width", p_next, max(0.003, width));

        // Fluorescent coral palette: core electric magenta -> coral pink -> luminous orange tips
        vector col_core = set(0.75, 0.1, 0.85); // Electric magenta core
        vector col_mid = set(0.98, 0.25, 0.45);  // Coral pink
        vector col_tip = set(0.98, 0.65, 0.12);  // Luminous amber orange
        vector strand_col = (t < 0.5) ? lerp(col_core, col_mid, t * 2.0) : lerp(col_mid, col_tip, (t - 0.5) * 2.0);
        setpointattrib(0, "Cd", p_next, strand_col);

        addvertex(0, prim, p_next);
        cur_p = next_p;
    }
}""",
     "Generates hundreds of vibrant undulating fiber strands bursting radially from a central knot with tapering splines",
     json.dumps(["Add SOP (Root Seed Anchor)"]),
     json.dumps(["PolyWire SOP (Radius: @width)", "Null SOP (OUT_FIBROUS_BURST)"]),
     "Add SOP (origin) -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP -> Null OUT."),

    # 3. Faceted Crystal Origami & Kaleidoscope Tessellation (Image 4 Bottom-Left)
    (103, "Faceted Crystal Origami & Kaleidoscope Tessellation", "Molding", "molding_faceted_kaleidoscope",
     """float facet_scale = chf("tessellation_cell_scale");
float pyramid_h = chf("pyramidal_facet_depth");
float fold_angle = chf("kaleidoscope_fold_angle");
float bevel_sharp = chf("edge_bevel_sharpness");
float metallic_sheen = chf("metallic_specular_sheen");""",
     """// 8-fold kaleidoscopic coordinate symmetry fold
float angle = atan2(@P.z, @P.x);
float r = length(set(@P.x, 0, @P.z));
float sector = 3.14159265 / 4.0;
float folded_theta = abs(fmod(angle + 3.14159, sector) - sector * 0.5);

float x_fold = cos(folded_theta) * r * facet_scale;
float z_fold = sin(folded_theta) * r * facet_scale;

// Pyramidal crystal facet tessellation
float cell_x = frac(x_fold) - 0.5;
float cell_z = frac(z_fold) - 0.5;
float facet_pyramid = (1.0 - max(abs(cell_x), abs(cell_z)) * 2.0) * pyramid_h;

// Diagonal origami crease folds
float diag_crease = sin((cell_x + cell_z) * 6.283185) * (pyramid_h * 0.35);
@P.y += facet_pyramid + diag_crease;

// Sharp faceted normal calculation
vector facet_nrm = set(-sign(cell_x) * bevel_sharp, 1.0, -sign(cell_z) * bevel_sharp);
@N = normalize(facet_nrm);

// Stained glass metallic palette: copper-gold, cobalt sapphire, and ruby amber
float shade = dot(@N, set(0.577, 0.577, 0.577));
vector copper_gold = set(0.85, 0.52, 0.22);
vector cobalt_blue = set(0.12, 0.35, 0.85);
vector ruby_amber = set(0.88, 0.18, 0.12);

float col_selector = frac(x_fold * 0.5 + z_fold * 0.5);
if (col_selector < 0.33) @Cd = copper_gold * (0.7 + 0.5 * shade);
else if (col_selector < 0.66) @Cd = cobalt_blue * (0.7 + 0.5 * shade);
else @Cd = ruby_amber * (0.7 + 0.5 * shade);""",
     "Constructs 8-fold kaleidoscopic origami crystal facet pyramids with beveled metallic jewel tessellations",
     json.dumps(["Subdivided Grid SOP (120x120)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_KALEIDOSCOPE_FACETS)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 4. Concentric Viscous Resin Pooling & Silicone Mold Rings (Image 4 Bottom-Right)
    (104, "Concentric Viscous Resin Pooling & Silicone Mold Rings", "Molding", "molding_concentric_resin_pooling",
     """float ring_freq = chf("annular_rings_frequency");
float spiral_pitch = chf("spiral_groove_pitch");
float resin_visc = chf("meniscus_pooling_thickness");
float wet_sheen = chf("glossy_specular_coat");
vector pour_center = chv("resin_pour_center");""",
     """vector delta = @P - pour_center;
float r = length(set(delta.x, 0, delta.z));
float angle = atan2(delta.z, delta.x);

// Compound annular concentric waves modulated by spiral pitch
float phase = r * ring_freq - angle * spiral_pitch;
float wave = sin(phase);

// Viscous liquid resin meniscus curvature profile (broad rounded crests with capillary troughs)
float meniscus = pow(clamp(wave * 0.5 + 0.5, 0.0, 1.0), 2.2) * resin_visc;
@P.y += meniscus;

// Fluid surface tension ripples
float ripple = sin(r * ring_freq * 3.0 - @Time * 1.5) * (resin_visc * 0.08);
@P.y += ripple;

// Surface normal perturbation for glossy metallic reflection
vector grad = set(-cos(angle) * wave * resin_visc, 1.0, -sin(angle) * wave * resin_visc);
@N = normalize(grad);

// Deep metallic pearl-blue luster: dark indigo resin floor to shimmering teal highlights
vector indigo_floor = set(0.08, 0.14, 0.28);
vector teal_specular = set(0.25, 0.78, 0.95) * wet_sheen;
@Cd = lerp(indigo_floor, teal_specular, meniscus / max(0.01, resin_visc));""",
     "Synthesizes viscous silicone resin pooling with rounded annular meniscus rings and spiral liquid grooves",
     json.dumps(["Subdivided Planar Grid SOP (120x120)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_RESIN_POOLING)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 5. Packed Bubble Torus & Inflated Balloon Cluster (Image 5)
    (105, "Packed Bubble Torus & Inflated Balloon Cluster", "Molding", "molding_packed_bubble_torus",
     """float major_r = chf("torus_major_radius");
float minor_r = chf("torus_cluster_radius");
float min_bubble_r = chf("bubble_min_scale");
float max_bubble_r = chf("bubble_max_scale");
float contact_squash = chf("soft_body_contact_flattening");
int sphere_seeds = chi("bubble_spheres_count");""",
     """float two_pi = 6.2831853;
// Fibonacci spherical packing clustered around torus ring path
int seed_id = @ptnum % max(1, sphere_seeds);
float t = float(seed_id) / float(max(1, sphere_seeds));
float theta = t * two_pi;

// Torus circular guide centerline
vector torus_center = set(cos(theta) * major_r, 0, sin(theta) * major_r);

// Spherical distribution around torus tube
float phi = rand(seed_id * 17.3 + 2.1).x * two_pi;
float tube_dist = rand(seed_id * 31.9 + 5.7).y * minor_r;
vector bubble_center = torus_center + set(cos(theta) * cos(phi), sin(phi), sin(theta) * cos(phi)) * tube_dist;

// Displace vertex towards bubble center with contact squash
vector to_surface = @P - bubble_center;
float dist = length(to_surface);
float bubble_radius = lerp(min_bubble_r, max_bubble_r, rand(seed_id * 43.1).x);

// Soft-body contact compression (squashes spheres where they touch neighbors)
float compression = clamp(dist / max(0.01, bubble_radius), 0.0, 1.0);
float squash = (1.0 - smooth(0.7, 1.0, compression)) * contact_squash;
@P = bubble_center + normalize(to_surface) * (bubble_radius * (1.0 - squash * 0.25));
@N = normalize(@P - bubble_center);

// Multi-color balloon palette: royal blue, crimson red, pearl gold, clear glass, slate
int mat_id = int(rand(seed_id * 97.3).x * 5.0);
if (mat_id == 0) @Cd = set(0.12, 0.28, 0.85);      // Royal blue matte clay
else if (mat_id == 1) @Cd = set(0.88, 0.12, 0.15); // Crimson red lacquer
else if (mat_id == 2) @Cd = set(0.85, 0.72, 0.45); // Pearl amber gold
else if (mat_id == 3) @Cd = set(0.65, 0.88, 0.98); // Translucent glass cyan
else @Cd = set(0.28, 0.32, 0.36);                  // Matte slate gray""",
     "Clusters dozens of inflated spheres around a torus guide curve with mutual soft-body contact compression",
     json.dumps(["Sphere SOP / Point Lattice"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_BUBBLE_TORUS)"]),
     "Torus/Sphere Points -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 6. Injection Molding Runner & Sprue Feed Network
    (106, "Injection Molding Runner & Sprue Feed Network", "Molding", "molding_injection_runner_sprue",
     """float sprue_h = chf("main_sprue_height");
float runner_r = chf("feed_runner_radius");
float gate_width = chf("fan_gate_width");
int cavity_count = chi("cavity_gates_count");
float draft_taper = chf("sprue_draft_taper");""",
     """// Central vertical tapered sprue trunk feeding plastic manifold runners
int prim_sprue = addprim(0, "polyline");
int p_top = addpoint(0, set(0, sprue_h, 0));
int p_base = addpoint(0, set(0, 0, 0));
setpointattrib(0, "width", p_top, runner_r * (1.0 + draft_taper));
setpointattrib(0, "width", p_base, runner_r);
addvertex(0, prim_sprue, p_top);
addvertex(0, prim_sprue, p_base);

// Multi-cavity horizontal runners and fan gates
float two_pi = 6.2831853;
for (int i = 0; i < cavity_count; i++) {
    float theta = (float(i) / float(cavity_count)) * two_pi;
    int prim_run = addprim(0, "polyline");
    int p_gate_end = addpoint(0, set(cos(theta) * 2.5, 0, sin(theta) * 2.5));
    setpointattrib(0, "width", p_gate_end, gate_width);
    addvertex(0, prim_run, p_base);
    addvertex(0, prim_run, p_gate_end);
}
@Cd = set(0.98, 0.71, 0.05); // High-visibility industrial tooling amber""",
     "Constructs a complete injection molding runner manifold, tapered sprue trunk, and fan gates",
     json.dumps(["Add SOP (Tooling Origin)"]),
     json.dumps(["PolyWire SOP (Radius: @width)", "Null SOP (OUT_INJECTION_RUNNER)"]),
     "Add SOP -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP -> Null OUT."),

    # 7. Thermoform Vacuum Forming Plastic Sheet Pull
    (107, "Thermoform Vacuum Forming Plastic Sheet Pull", "Molding", "molding_vacuum_forming_sheet",
     """float draw_depth = chf("vacuum_draw_depth");
float die_clamp = chf("mold_die_conformance");
float preheat_sag = chf("preheat_droop_sag");
float corner_web = chf("corner_thinning_web");""",
     """// Pre-heated thermoplastic sheet sagging down over positive male mold dies
float r = length(set(@P.x, 0, @P.z));
float sag = sin(clamp(r * 1.5, 0.0, 3.14159)) * preheat_sag;

// Vacuum suction draw-down conformance to mold die
float die_contact = smooth(0.2, 0.8, 1.0 - r * 0.4);
float draw_down = -draw_depth * die_contact * die_clamp;
@P.y += draw_down - sag;

// Corner thinning and webbing bridges
float webbing = exp(-r * r * 2.0) * corner_web;
@P.y += webbing;

// Translucent vacuum formed acrylic / polystyrene sheen
@Cd = set(0.85, 0.9, 0.95);
@Alpha = 0.75;""",
     "Simulates heated thermoplastic sheet suctioning down tightly over positive mold dies with vacuum draw-down",
     json.dumps(["Subdivided Plastic Sheet (Grid SOP)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_VACUUM_FORM)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 8. Lost-Wax Casting Tree & Molten Metal Sprues
    (108, "Lost-Wax Casting Tree & Molten Metal Sprues", "Molding", "molding_lost_wax_casting_tree",
     """float trunk_h = chf("wax_trunk_height");
int tiers = chi("casting_branch_tiers");
float feeder_angle = chf("feeder_upward_angle");
float cup_r = chf("pouring_cup_radius");""",
     """// Central wax sprue trunk with pouring cup basin
int prim_trunk = addprim(0, "polyline");
int p_cup = addpoint(0, set(0, trunk_h, 0));
int p_bot = addpoint(0, set(0, 0, 0));
setpointattrib(0, "width", p_cup, cup_r);
setpointattrib(0, "width", p_bot, 0.08);
addvertex(0, prim_trunk, p_cup);
addvertex(0, prim_trunk, p_bot);

// Ascending radial feeder sprues feeding cast parts
for (int t = 1; t <= tiers; t++) {
    float y = (float(t) / float(tiers + 1)) * trunk_h * 0.85;
    for (int b = 0; b < 4; b++) {
        float theta = float(b) * 1.57079 + float(t) * 0.35;
        vector branch_end = set(cos(theta) * 1.2, y + feeder_angle * 0.3, sin(theta) * 1.2);
        int p_attach = addpoint(0, set(0, y, 0));
        int p_end = addpoint(0, branch_end);
        int prim_b = addprim(0, "polyline");
        setpointattrib(0, "width", p_attach, 0.04);
        setpointattrib(0, "width", p_end, 0.02);
        addvertex(0, prim_b, p_attach);
        addvertex(0, prim_b, p_end);
    }
}
@Cd = set(0.85, 0.25, 0.15); // Jewelers casting ruby red wax""",
     "Constructs investment casting wax tree with pouring basin cup, central trunk, and ascending feeder sprues",
     json.dumps(["Add SOP (Tree Root)"]),
     json.dumps(["PolyWire SOP (Radius: @width)", "Null SOP (OUT_WAX_TREE)"]),
     "Add SOP -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP -> Null OUT."),

    # 9. Centrifugal Rotomolding Hollow Plastic Shell
    (109, "Centrifugal Rotomolding Hollow Plastic Shell", "Molding", "molding_rotomolding_hollow_shell",
     """float wall_thick = chf("plastic_shell_thickness");
float spin_ratio = chf("biaxial_rotation_ratio");
float fillet_pool = chf("corner_fillet_pooling");
float cure_rate = chf("thermal_cure_rate");""",
     """// Biaxial rotational centrifugal distribution coating interior mold walls
float curvature = clamp(1.0 - dot(@N, set(0, 1, 0)), 0.0, 1.0);
float corner_build = pow(curvature, 2.0) * fillet_pool;

// Inset surface to build uniform hollow internal plastic wall
@P -= @N * (wall_thick + corner_build);

// Polyethylene rotomolded pebbled orange peel texture
float micro_pebble = anoise(@P * 25.0) * 0.015;
@P += @N * micro_pebble;

// Durable rotomolded polyethylene resin (industrial safety orange)
@Cd = set(0.98, 0.45, 0.05);""",
     "Simulates biaxial rotational molding: centrifugal resin coating interior cavity walls with uniform shell",
     json.dumps(["Hollow Mold Die Cavity (Box / Tank Mesh)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_ROTOMOLD_SHELL)"]),
     "Cavity Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 10. Clay Stamp Embossing & Roller Pattern Imprint
    (110, "Clay Stamp Embossing & Roller Pattern Imprint", "Molding", "molding_clay_stamp_emboss",
     """float stamp_depth = chf("emboss_impression_depth");
float clay_rebound = chf("clay_plastic_rebound");
float burr_height = chf("displaced_burr_height");
float pattern_freq = chf("stamp_pattern_scale");""",
     """// Custom decorative stamp pattern impression
float pattern = sin(@P.x * pattern_freq) * cos(@P.z * pattern_freq);
float stamp_mask = smooth(0.3, 0.8, pattern);

// Press stamp impression deep into clay
@P.y -= stamp_mask * stamp_depth * clay_rebound;

// Displaced clay burr raised around embossed perimeter
float burr_edge = smooth(0.15, 0.3, pattern) * (1.0 - smooth(0.3, 0.45, pattern));
@P.y += burr_edge * burr_height;

// Soft terracotta earthenware clay color
@Cd = set(0.78, 0.45, 0.32);""",
     "Presses decorative displacement stamps into soft ceramic clay, elevating displaced clay burrs around edges",
     json.dumps(["Smooth Clay Slab (Grid SOP)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_CLAY_STAMP)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 11. Slip Casting Ceramic Drainage & Wall Deposition
    (111, "Slip Casting Ceramic Drainage & Wall Deposition", "Molding", "molding_slip_casting_drainage",
     """float drain_level = chf("liquid_slip_drain_level");
float wall_thick = chf("absorption_wall_thickness");
float meniscus_curv = chf("drainage_meniscus_curve");""",
     """// Plaster mold absorbent wall deposition: solid greenware shell forms against mold
@P -= @N * wall_thick;

// Liquid clay slip drainage line
if (@P.y > drain_level) {
    // Drained hollow greenware state
    @Cd = set(0.92, 0.9, 0.88); // Semi-dry porous white earthenware
} else {
    // Wet liquid slip reservoir pooling below drainage line
    float meniscus = sin(clamp((drain_level - @P.y) * 5.0, 0.0, 1.57079)) * meniscus_curv;
    @P += @N * meniscus;
    @Cd = set(0.65, 0.62, 0.58); // Liquid slip gray
}""",
     "Models porous plaster mold water absorption depositing solid ceramic greenware before liquid slip drainage",
     json.dumps(["Vessel Mold Cavity (Vase / Teapot Mesh)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_SLIP_CASTING)"]),
     "Vessel Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 12. Two-Part Mold Parting Line & Draft Angle Bevel
    (112, "Two-Part Mold Parting Line & Draft Angle Bevel", "Molding", "molding_parting_line_draft",
     """float draft_angle = chf("minimum_draft_degrees");
float seam_flashing = chf("parting_flashing_width");
float key_radius = chf("registration_key_size");
vector pull_dir = normalize(chv("mold_pull_direction"));""",
     """if (length(pull_dir) < 0.01) pull_dir = set(0, 1, 0);

// Evaluate mold extraction draft angle: dot(N, pull_dir)
float cos_draft = dot(@N, pull_dir);
float min_cos = sin(radians(draft_angle));

// Undercut detection: surfaces parallel or negative to pull direction lock mold
if (abs(cos_draft) < min_cos) {
    // Undercut lock warning: displace outward to enforce clean draft angle
    @P += @N * (min_cos - abs(cos_draft)) * 0.15;
    @Cd = set(0.95, 0.15, 0.15); // Undercut draft angle flag
} else {
    // Silhouette parting line seam with registration keys
    float parting_line = abs(@P.y);
    if (parting_line < 0.05) {
        @P += cross(@N, pull_dir) * seam_flashing;
        @Cd = set(0.1, 0.85, 0.35); // Clean parting line seam
    } else {
        @Cd = set(0.75, 0.76, 0.78); // Aluminum mold block
    }
}""",
     "Evaluates mold extraction draft angles, flags undercut lock zones, and establishes parting line seams",
     json.dumps(["Manufactured Part Mesh"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_PARTING_LINE)"]),
     "Part Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT.")
]
