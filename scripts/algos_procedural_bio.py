# Procedural, Abstract & Biological Archetypes (11 distinct algorithms)
import json

procedural_bio_algorithms = [
    # 63. Procedural Voxelization & Pixel Breakdown
    (63, "Procedural Voxelization & Pixel Breakdown", "Procedural & Biological", "voxelization",
     """float voxel_size = chf("voxel_grid_spacing");
float dissolve_wave = chf("cubic_decay_progress");
float scatter_force = chf("scatter_impulse");
float bevel_inset = chf("voxel_edge_inset");
float palette_tint = chf("cyber_palette_tint");""",
     """// Snap coordinates to 3D Cartesian cubic grid lattice
@P.x = floor(@P.x / voxel_size) * voxel_size + (voxel_size * 0.5);
@P.y = floor(@P.y / voxel_size) * voxel_size + (voxel_size * 0.5);
@P.z = floor(@P.z / voxel_size) * voxel_size + (voxel_size * 0.5);

// Voxel detachment and digital disintegration wave
float noise_val = rand(floor(@P / voxel_size)).x;
if (noise_val < dissolve_wave) {
    vector dir = normalize(@P + (rand(@ptnum).xyz - 0.5));
    @P += dir * (scatter_force * (dissolve_wave - noise_val));
    // Vibrant cyber-voxel pixel palette
    @Cd = set(0.98, 0.25, 0.75); // Cyberpunk magenta
} else {
    @Cd = set(0.15, 0.85, 0.95); // Digital cyan
}""",
     "Snaps geometry to discrete 3D Cartesian cubic voxel grids and triggers digital pixel disintegration",
     json.dumps(["Input Mesh Geometry"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_VOXELIZE)"]),
     "Input Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 64. Plexus Connected Network & Dynamic Struts
    (64, "Plexus Connected Network & Dynamic Struts", "Procedural & Biological", "plexus",
     """float link_radius = chf("max_link_distance");
int max_links = chi("max_connections_per_node");
float beam_width = chf("connecting_beam_width");
float fade_pow = chf("distance_fade_exponent");
float drift_speed = chf("kinetic_drift_speed");""",
     """int total_pts = npoints(0);
if (total_pts < 2) return;

// K-D tree spatial neighbor search for plexus strut lines
for (int i = 0; i < total_pts; i++) {
    vector p_i = point(0, "P", i);
    int neighbors[] = nearpoints(0, p_i, link_radius, max_links + 1);

    foreach (int neighbor; neighbors) {
        if (neighbor > i) {
            vector p_j = point(0, "P", neighbor);
            float d = distance(p_i, p_j);
            float alpha = pow(clamp(1.0 - d / link_radius, 0.0, 1.0), fade_pow);

            int prim = addprim(0, "polyline");
            int p0 = addpoint(0, p_i);
            int p1 = addpoint(0, p_j);

            setpointattrib(0, "width", p0, beam_width * alpha);
            setpointattrib(0, "width", p1, beam_width * alpha);

            vector glow = lerp(set(0.1, 0.5, 0.95), set(0.95, 0.85, 1.0), alpha);
            setpointattrib(0, "Cd", p0, glow);
            setpointattrib(0, "Cd", p1, glow);

            addvertex(0, prim, p0);
            addvertex(0, prim, p1);
        }
    }
}""",
     "Connects particle node points within proximity radius with glowing structural polyline struts",
     json.dumps(["Particle Points Cloud (Scatter SOP)"]),
     json.dumps(["PolyWire SOP (Radius: @width)", "Null SOP (OUT_PLEXUS)"]),
     "Scatter SOP -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP -> Null OUT."),

    # 65. Digital Matrix Code Rain Cascade
    (65, "Digital Matrix Code Rain Cascade", "Procedural & Biological", "matrix_code",
     """float drip_speed = chf("vertical_drip_velocity");
float glyph_step = chf("character_step_spacing");
float head_glow = chf("leading_head_brightness");
float trail_len = chf("phosphor_trail_decay");
float cycle_speed = chf("glyph_cycling_speed");""",
     """// Organize points into descending vertical code columns
float col_id = floor(@P.x / glyph_step);
float fall_time = @Time * drip_speed + rand(col_id * 13.7).x * 10.0;
float phase = frac((@P.y - fall_time) / trail_len);

// White-hot leading glyph head followed by decaying phosphor green
if (phase < 0.08) {
    @Cd = set(0.9, 1.0, 0.95) * head_glow; // Brilliant white-green leader
    @pscale = chf("base_pscale") * 1.4;
} else {
    float decay = (1.0 - phase);
    @Cd = set(0.08, 0.92, 0.25) * pow(decay, 2.0); // Phosphor green tail
    @pscale = chf("base_pscale") * decay;
}
@Alpha = clamp(1.0 - phase, 0.1, 1.0);""",
     "Simulates descending vertical digital matrix code rain with luminescent leaders and phosphor green trails",
     json.dumps(["Grid of Vertical Columns (Points)"]),
     json.dumps(["POP Solver / Copy to Points", "Null SOP (OUT_MATRIX_RAIN)"]),
     "Point Lattice -> Attribute Wrangle -> Null OUT (OUT_MATRIX_RAIN)."),

    # 66. Topographical Contour Map & Terraced Morph
    (66, "Topographical Contour Map & Terraced Morph", "Procedural & Biological", "topographical_morph",
     """float contour_step = chf("elevation_contour_interval");
float sharpness = chf("terrace_step_sharpness");
float morph_wave = chf("terrain_morph_progress");
float plateau_flat = chf("flat_terrace_width");
float elevation_scale = chf("hypsometric_elevation");""",
     """float y = @P.y * elevation_scale;
// Hypsometric terrace quantization into stepped contour plateaus
float step_id = floor(y / contour_step);
float frac_step = frac(y / contour_step);
float smooth_step = smooth(0.5 - sharpness * 0.5, 0.5 + sharpness * 0.5, frac_step);

@P.y = (step_id + smooth_step) * contour_step * plateau_flat;

// Geological contour map color elevation bands
float norm_y = clamp(@P.y / (contour_step * 8.0), 0.0, 1.0);
vector valley_green = set(0.18, 0.45, 0.25);
vector mountain_ochre = set(0.72, 0.55, 0.28);
vector peak_white = set(0.95, 0.96, 0.98);

if (norm_y < 0.5) @Cd = lerp(valley_green, mountain_ochre, norm_y * 2.0);
else @Cd = lerp(mountain_ochre, peak_white, (norm_y - 0.5) * 2.0);""",
     "Quantizes continuous elevation noise into stepped hypsometric plateau terraces and contour bands",
     json.dumps(["Subdivided Grid SOP (Terrain)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_TOPOGRAPHY)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 67. Autocatalytic Crystal & Mineral Growth
    (67, "Autocatalytic Crystal & Mineral Growth", "Procedural & Biological", "crystal_growth",
     """float growth_speed = chf("crystal_growth_rate");
float needle_aspect = chf("quartz_aspect_ratio");
float facet_sharp = chf("facet_angle_snap");
int seed_clusters = chi("nucleation_cluster_seeds");
float bevel_tip = chf("pyramid_tip_bevel");""",
     """float angle = atan2(@P.z, @P.x);
float r = length(set(@P.x, 0, @P.z));

// Hexagonal quartz crystallographic symmetry: cos(6 * theta)
float hex = cos(round(angle * 6.0 / 6.283185) * 6.283185 / 6.0 - angle);
float prism_r = r / max(0.2, hex);

// Longitudinal needle crystal growth along surface normal
float growth = smooth(0.0, 1.0, @Time * growth_speed * (0.8 + 0.4 * rand(@primnum).x));
@P.y += growth * needle_aspect;

// Pyramidal termination cap facets
float tip = smooth(needle_aspect * (1.0 - bevel_tip), needle_aspect, @P.y);
@P.x *= (1.0 - tip * 0.7);
@P.z *= (1.0 - tip * 0.7);

// Gemstone refractive color gradient: amethyst purple to clear quartz
@Cd = lerp(set(0.65, 0.2, 0.85), set(0.95, 0.98, 1.0), tip);
@Alpha = 0.88;""",
     "Grows faceted hexagonal mineral quartz crystals with hexagonal prism bodies and pyramidal termination caps",
     json.dumps(["Base Bedrock Geometry (Sphere / Box)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_CRYSTAL_GROWTH)"]),
     "Base Rock Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 68. Space Colonization Roots & Vascular Veins
    (68, "Space Colonization Roots & Vascular Veins", "Procedural & Biological", "roots",
     """float kill_dist = chf("attractor_kill_distance");
float step_len = chf("growth_step_length");
float wander = chf("tropism_curvature");
float root_taper = chf("vascular_taper_ratio");
int max_branches = chi("max_vascular_branches");""",
     """int root_pt = npoints(0) > 0 ? 0 : addpoint(0, {0,0,0});
int cur_pt = root_pt;
vector cur_dir = set(0, 1, 0);

int prim = addprim(0, "polyline");
addvertex(0, prim, cur_pt);

for (int b = 0; b < max_branches; b++) {
    vector turb = curlnoise(point(0, "P", cur_pt) * 1.5 + set(float(b), @Time * 0.2, 0)) * wander;
    cur_dir = normalize(cur_dir + turb);

    vector next_pos = point(0, "P", cur_pt) + cur_dir * step_len;
    int next_pt = addpoint(0, next_pos);

    float t = float(b) / float(max_branches);
    float width = lerp(0.12, 0.008, pow(t, root_taper));
    setpointattrib(0, "width", next_pt, width);

    // Biological vascular sap coloration
    setpointattrib(0, "Cd", next_pt, lerp(set(0.28, 0.16, 0.08), set(0.85, 0.2, 0.15), t));
    addvertex(0, prim, next_pt);
    cur_pt = next_pt;
}""",
     "Grows vascular root transport channels and branching biological veins using space colonization mechanics",
     json.dumps(["Add SOP (Root Seed Anchor)"]),
     json.dumps(["PolyWire SOP (Radius: @width)", "Null SOP (OUT_VASCULAR_ROOTS)"]),
     "Add SOP (origin) -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP -> Null OUT."),

    # 69. Biological Cellular Mitosis & Cleavage Furrow
    (69, "Biological Cellular Mitosis & Cleavage Furrow", "Procedural & Biological", "cellular_mitosis",
     """float furrow_pinch = chf("cleavage_furrow_depth");
float separation = chf("centrosome_separation_dist");
float membrane_tens = chf("cortical_membrane_tension");
float cycle_phase = chf("mitotic_cycle_progress");""",
     """float t = clamp(cycle_phase, 0.0, 1.0);
float pole_dist = t * separation;

// Split into two daughter centrosome spheres along Y axis
float side = sign(@P.y);
vector center_daughter = set(0, side * pole_dist * 0.5, 0);

// Equatorial contractile actin ring cleavage furrow pinching at y = 0
float furrow = exp(-@P.y * @P.y * 12.0) * (furrow_pinch * t);
float r = length(set(@P.x, 0, @P.z));
@P.x *= (1.0 - furrow * 0.8);
@P.z *= (1.0 - furrow * 0.8);
@P.y += side * (pole_dist * 0.4);

// Bioluminescent cellular cytoplasm: translucent cellular pink
@Cd = set(0.95, 0.55, 0.65) * (0.8 + 0.3 * furrow);
@Alpha = 0.85;""",
     "Simulates mitotic cell division: equatorial cleavage furrow indentation and dual daughter cell separation",
     json.dumps(["Cell Sphere SOP (Subdivided)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_MITOSIS)"]),
     "Sphere SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 70. Viral Infection Epidemic Surface Propagation
    (70, "Viral Infection Epidemic Surface Propagation", "Procedural & Biological", "viral_infection",
     """float infection_speed = chf("transmission_velocity");
float blister_height = chf("necrosis_blistering");
float pustule_density = chf("lesion_pustule_scale");
vector patient_zero = chv("infection_epicenter");""",
     """float d = distance(@P, patient_zero);
float wave = @Time * infection_speed;
float infected = smooth(0.0, 1.5, wave - d);

if (infected > 0.05) {
    // Inflamed necrotic pustules and diseased lesion blisters
    float blister = abs(anoise(@P * pustule_density)) * blister_height * infected;
    @P += @N * blister;

    // Sickly biological palette: healthy flesh shifting to veined black-green necrosis
    vector healthy_skin = set(0.85, 0.68, 0.58);
    vector necrotic_veins = set(0.08, 0.18, 0.06);
    @Cd = lerp(healthy_skin, necrotic_veins, infected);
} else {
    @Cd = set(0.85, 0.68, 0.58);
}""",
     "Propagates an epidemic reaction-diffusion infection wave raising inflamed necrotic lesion pustules",
     json.dumps(["Target Biological Mesh (Character / Organ)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_VIRAL_INFECTION)"]),
     "Input Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 71. Physarum Slime Mold Biological Pathfinding
    (71, "Physarum Slime Mold Biological Pathfinding", "Procedural & Biological", "slime_mold",
     """float sensor_angle = chf("chemo_receptor_angle");
float step_size = chf("nutrient_sniff_step");
float vein_thick = chf("slime_vein_deposition");
int agent_steps = chi("simulation_steps");
vector nutrient_food = chv("food_source_position");""",
     """int start_pt = npoints(0) > 0 ? 0 : addpoint(0, {0,0,0});
vector cur_pos = point(0, "P", start_pt);

int prim = addprim(0, "polyline");
addvertex(0, prim, start_pt);

for (int i = 0; i < agent_steps; i++) {
    // Chemotaxis steering: query nutrient gradient vector
    vector to_food = normalize(nutrient_food - cur_pos);
    vector sensor_l = normalize(to_food + set(cos(radians(sensor_angle)), 0, sin(radians(sensor_angle))));
    vector sensor_r = normalize(to_food + set(-cos(radians(sensor_angle)), 0, -sin(radians(sensor_angle))));

    vector steer_dir = normalize(to_food + curlnoise(cur_pos * 2.0) * 0.4);
    cur_pos += steer_dir * step_size;

    int pt = addpoint(0, cur_pos);
    setpointattrib(0, "width", pt, vein_thick * (1.0 - float(i)/float(agent_steps) * 0.5));
    // Phosphorescent Physarum yellow-green slime mold glow
    setpointattrib(0, "Cd", pt, set(0.85, 0.95, 0.15));
    addvertex(0, prim, pt);
}""",
     "Simulates Physarum polycephalum biological pathfinding chemotaxis and phosphorescent slime veins",
     json.dumps(["Add SOP (Inoculation Point)"]),
     json.dumps(["PolyWire SOP (Radius: @width)", "Null SOP (OUT_SLIME_MOLD)"]),
     "Add SOP (origin) -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP -> Null OUT."),

    # 72. Sci-Fi Wireframe Laser Scan Reveal
    (72, "Sci-Fi Wireframe Laser Scan Reveal", "Procedural & Biological", "wireframe_scan",
     """float scan_y = chf("laser_plane_altitude");
float beam_width = chf("scan_beam_bandwidth");
float wire_glow = chf("wireframe_lattice_glow");
float reveal_fade = chf("trailing_edge_decay");
vector laser_col = chv("laser_beam_color");""",
     """if (length(laser_col) < 0.01) laser_col = set(0.1, 0.95, 0.95);

float dist_to_beam = abs(@P.y - scan_y);

if (dist_to_beam < beam_width) {
    // Intense incandescent scanning laser band
    float laser_intensity = 1.0 - (dist_to_beam / beam_width);
    @P += @N * (laser_intensity * 0.04);
    @Cd = laser_col * (1.0 + laser_intensity * 3.0);
} else if (@P.y < scan_y) {
    // Trailing edge: revealed shaded mesh state
    float age = (scan_y - @P.y) * reveal_fade;
    @Cd = lerp(laser_col * wire_glow, set(0.2, 0.22, 0.25), clamp(age, 0.0, 1.0));
} else {
    // Hidden un-scanned wireframe state
    @Cd = set(0.04, 0.04, 0.05);
}""",
     "Sweeps a planar volumetric laser reveal beam across geometry exposing wireframe topologies",
     json.dumps(["Input Complex Geometry Mesh"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_WIRE_SCAN)"]),
     "Input Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 73. 3D Mandelbulb Hypercomplex Fractal
    (73, "3D Mandelbulb Hypercomplex Fractal", "Procedural & Biological", "mandelbulb",
     """int max_iter = chi("fractal_depth_iterations");
float power_n = chf("mandelbulb_power_n");
float bailout = chf("divergence_bailout_radius");
float fractal_scale = chf("hypercomplex_scale");
float lyapunov_glow = chf("orbital_glow_intensity");""",
     """vector c = @P * fractal_scale;
vector z = c;
float dr = 1.0;
float r = 0.0;
int iter_count = 0;

for (int i = 0; i < max_iter; i++) {
    r = length(z);
    if (r > bailout) break;

    // Convert cartesian coordinate to spherical (r, theta, phi)
    float theta = acos(clamp(z.y / max(0.0001, r), -1.0, 1.0));
    float phi = atan2(z.z, z.x);
    dr = pow(r, power_n - 1.0) * power_n * dr + 1.0;

    // Scale and rotate by power n
    float zr = pow(r, power_n);
    theta = theta * power_n;
    phi = phi * power_n;

    // Convert back to cartesian
    z = zr * set(sin(theta) * cos(phi), cos(theta), sin(theta) * sin(phi)) + c;
    iter_count++;
}

float d_est = 0.5 * log(max(0.0001, r)) * r / dr;
@P += @N * (d_est * 0.15);

// Fractal orbit trap psychedelic coloration
float trap = float(iter_count) / float(max_iter);
@Cd = hsvtorgb(set(frac(trap * 2.5 + @Time * 0.1), 0.85, 1.0)) * lyapunov_glow;""",
     "Evaluates 3D hypercomplex Mandelbulb fractal powers $(r, \\theta, \\phi)^n$ and distance estimation",
     json.dumps(["Sphere SOP / Cube (High Subdivisions)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_MANDELBULB)"]),
     "Subdivided Geometry -> Attribute Wrangle -> Normal SOP -> Null OUT.")
]
