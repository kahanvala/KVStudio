# Deformers & Core Favorites Archetypes (8 distinct algorithms)
import json

deformers_core_algorithms = [
    # 74. Procedural DNA Double Helix
    (74, "Procedural Animated DNA Double Helix (2 Tubes & Rungs)", "Deformers & Noise", "addprim",
     """int num_steps = chi("helix_resolution");
float height = chf("total_height");
float radius = chf("helix_radius");
float turns = chf("twist_frequency");
float speed = chf("rotation_speed");
int rung_interval = chi("ladder_step_spacing");
float backbone_w = chf("tube_radius");
float rung_w = chf("rung_radius");
float wave_amp = chf("organic_breathing");""",
     """float two_pi = 6.28318530718;
int prim_strand_a = addprim(0, "polyline");
int prim_strand_b = addprim(0, "polyline");
int pts_a[]; int pts_b[];

for (int i = 0; i <= num_steps; i++) {
    float t = float(i) / float(num_steps);
    float y = (t - 0.5) * height;
    float theta = (t * turns * two_pi) + (@Time * speed);
    float mod_r = radius * (1.0 + sin(t * 12.0 + @Time * 2.0) * wave_amp);

    vector pos_a = set(cos(theta) * mod_r, y, sin(theta) * mod_r);
    int pt_a = addpoint(0, pos_a);
    setpointattrib(0, "width", pt_a, backbone_w);
    setpointattrib(0, "Cd", pt_a, set(0.98, 0.71, 0.05));
    addvertex(0, prim_strand_a, pt_a);
    push(pts_a, pt_a);

    vector pos_b = set(cos(theta + 3.14159265) * mod_r, y, sin(theta + 3.14159265) * mod_r);
    int pt_b = addpoint(0, pos_b);
    setpointattrib(0, "width", pt_b, backbone_w);
    setpointattrib(0, "Cd", pt_b, set(0.2, 0.6, 1.0));
    addvertex(0, prim_strand_b, pt_b);
    push(pts_b, pt_b);
}

int rung_count = 0;
for (int i = 0; i <= num_steps; i += max(1, rung_interval)) {
    if (i >= len(pts_a) || i >= len(pts_b)) break;
    vector p0_pos = point(0, "P", pts_a[i]);
    vector p1_pos = point(0, "P", pts_b[i]);
    int prim_rung = addprim(0, "polyline");
    int p_r0 = addpoint(0, p0_pos);
    int p_mid_0 = addpoint(0, lerp(p0_pos, p1_pos, 0.48));
    int p_mid_1 = addpoint(0, lerp(p0_pos, p1_pos, 0.52));
    int p_r1 = addpoint(0, p1_pos);
    vector base_col_0 = (rung_count % 2 == 0) ? set(0.95, 0.2, 0.2) : set(0.2, 0.85, 0.3);
    vector base_col_1 = (rung_count % 2 == 0) ? set(0.2, 0.5, 0.95) : set(0.98, 0.71, 0.05);
    setpointattrib(0, "width", p_r0, rung_w); setpointattrib(0, "width", p_mid_0, rung_w);
    setpointattrib(0, "width", p_mid_1, rung_w); setpointattrib(0, "width", p_r1, rung_w);
    setpointattrib(0, "Cd", p_r0, base_col_0); setpointattrib(0, "Cd", p_mid_0, base_col_0);
    setpointattrib(0, "Cd", p_mid_1, base_col_1); setpointattrib(0, "Cd", p_r1, base_col_1);
    addvertex(0, prim_rung, p_r0); addvertex(0, prim_rung, p_mid_0);
    addvertex(0, prim_rung, p_mid_1); addvertex(0, prim_rung, p_r1);
    rung_count++;
}""",
     "Constructs two continuous helical tubes offset by 180° with connecting base-pair rungs and nucleotide color-coding",
     json.dumps(["Add SOP (Root Point)"]),
     json.dumps(["PolyWire SOP (Radius: @width)", "Null SOP (OUT_DNA_DOUBLE_HELIX)"]),
     "Add SOP (origin) -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP (Radius: @width) -> Null OUT."),

    # 75. Multi-Turn Spiral Vortex
    (75, "Multi-Turn Spiral Vortex & Whirlpool Funnel", "Deformers & Noise", "atan2",
     """float turns = chf("spiral_turns");
float tightness = chf("coil_tightness");
float speed = chf("vortex_speed");
float amp = chf("vortex_amplitude");
float core_r = chf("core_radius");
vector offset = chv("vortex_center");""",
     """vector local_p = @P - offset;
float r = length(set(local_p.x, 0, local_p.z));
float angle = atan2(local_p.z, local_p.x);
float twist = (local_p.y * tightness) + (r * turns * 6.283185) + (@Time * speed);
angle += twist;

float height_ratio = clamp((local_p.y + 2.0) / 4.0, 0.1, 1.0);
float mod_r = (core_r + r * height_ratio) * (1.0 + sin(twist * 3.0) * 0.15) * amp;

@P.x = offset.x + cos(angle) * mod_r;
@P.z = offset.z + sin(angle) * mod_r;
@P.y += sin(r * 10.0 - @Time * speed * 2.0) * (amp * 0.12);
@N = normalize(set(-sin(angle), 0.5, cos(angle)));
@Cd = set(clamp(mod_r * 0.5, 0.1, 0.98), 0.45, 0.95);""",
     "Twists geometry coordinates into a logarithmic spiral vortex with vertical funnel expansion",
     json.dumps(["Input Geometry (Input 0)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_SPIRAL)"]),
     "Input Geometry -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 76. Gerstner Ocean Wave System
    (76, "Gerstner Ocean Wave System & Crest Foam", "Deformers & Noise", "gerstner",
     """float wave_freq = chf("wave_frequency");
float wave_amp = chf("wave_amplitude");
float wave_speed = chf("wave_speed");
float steepness = chf("choppiness");
vector wind_dir = normalize(chv("wind_direction"));""",
     """vector p = @P;
float k = 6.2831853 * wave_freq;
float c = sqrt(9.81 / k);
float phase = k * (dot(wind_dir, set(p.x, 0, p.z)) - c * @Time * wave_speed);

float q = steepness / (k * wave_amp * 3.0);
float cos_p = cos(phase);
float sin_p = sin(phase);

@P.x += q * wave_amp * wind_dir.x * cos_p;
@P.z += q * wave_amp * wind_dir.z * cos_p;
@P.y += wave_amp * sin_p;

// Trochoidal normal evaluation and crest foam
vector binorm = set(1.0 - q * wind_dir.x * wind_dir.x * k * wave_amp * sin_p,
                    wind_dir.x * k * wave_amp * cos_p,
                    -q * wind_dir.x * wind_dir.z * k * wave_amp * sin_p);
vector tangent = set(-q * wind_dir.x * wind_dir.z * k * wave_amp * sin_p,
                     wind_dir.z * k * wave_amp * cos_p,
                     1.0 - q * wind_dir.z * wind_dir.z * k * wave_amp * sin_p);
@N = normalize(cross(tangent, binorm));
float foam = clamp(pow(sin_p * 0.5 + 0.5, 6.0) * steepness, 0.0, 1.0);
@Cd = lerp(set(0.02, 0.15, 0.35), set(0.95, 0.98, 1.0), foam);""",
     "Evaluates physical Gerstner trochoidal ocean wave displacement with crest foam masks",
     json.dumps(["High-Res Grid (Input 0)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_OCEAN)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 77. Radial Shockwave & Explosive Blast
    (77, "Radial Shockwave & Explosive Blast Impulse", "Deformers & Noise", "blast",
     """float blast_radius = chf("blast_radius");
float blast_force = chf("blast_force");
float shock_speed = chf("shockwave_speed");
float debris_spin = chf("debris_spin");
vector blast_origin = chv("blast_center");""",
     """vector delta = @P - blast_origin;
float dist = length(delta);
float wave_front = @Time * shock_speed;

if (dist <= blast_radius && dist >= (wave_front - 1.5)) {
    float impulse = smooth(blast_radius, 0.0, dist) * blast_force;
    vector blast_dir = normalize(delta + set(0, 0.35, 0));
    @v += blast_dir * impulse;
    @w += cross(blast_dir, set(0, 1, 0)) * debris_spin * impulse;
    i@active = 1;
    @Cd = lerp(set(0.98, 0.25, 0.05), set(0.1, 0.1, 0.1), clamp(dist / blast_radius, 0.0, 1.0));
}""",
     "Calculates outward explosive radial velocity shockwave and tumble torque for rigid bodies",
     json.dumps(["Voronoi Fractured Mesh (Input 0)"]),
     json.dumps(["RBD Bullet Solver", "Null SOP (OUT_BLAST)"]),
     "Fractured Mesh -> Attribute Wrangle -> RBD Solver -> Null OUT."),

    # 78. Topological Shape Morph & Blend
    (78, "Topological Shape Morph & Dual-Target Blend", "Deformers & Noise", "lerp",
     """float blend_progress = chf("blend_progress");
float morph_noise = chf("noise_distortion");
float noise_freq = chf("noise_frequency");
int target_input = chi("target_input");""",
     """vector target_p = point(target_input, "P", @ptnum);
vector target_n = point(target_input, "N", @ptnum);

// Noise transition wave along position
float wave = smooth(0.0, 1.0, blend_progress + sin(@P.y * noise_freq) * morph_noise);
@P = lerp(@P, target_p, wave);
@N = normalize(lerp(@N, target_n, wave));
@Cd = lerp(set(0.98, 0.71, 0.05), set(0.2, 0.85, 0.35), wave);""",
     "Smoothly interpolates topology coordinates and normals between two arbitrary target meshes",
     json.dumps(["Base Mesh (Input 0)", "Target Mesh (Input 1)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_MORPH)"]),
     "Input 0: Base geo. Input 1: Target geo -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 79. Catenary Hanging Cable & Gravity Sag
    (79, "Catenary Hanging Cable & Gravity Sag", "Deformers & Noise", "catenary",
     """int res = chi("cable_resolution");
float sag_depth = chf("sag_depth");
float cable_thick = chf("cable_thickness");""",
     """vector p0 = point(0, "P", 0);
vector p1 = point(0, "P", 1);
int prim = addprim(0, "polyline");

for (int i = 0; i <= res; i++) {
    float t = float(i) / float(res);
    vector base = lerp(p0, p1, t);
    float sag = 4.0 * sag_depth * t * (1.0 - t);
    int pt = addpoint(0, base - set(0, sag, 0));
    setpointattrib(0, "width", pt, cable_thick);
    setpointattrib(0, "Cd", pt, set(0.2, 0.2, 0.22));
    addvertex(0, prim, pt);
}""",
     "Generates physically weighted hanging power line cables between anchor point vertices",
     json.dumps(["Add SOP (2 Anchor Points)"]),
     json.dumps(["PolyWire SOP", "Null SOP (OUT_CABLE)"]),
     "Add SOP (2 points) -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP -> Null OUT."),

    # 80. Spider Web Spiral Orb & Radial Web
    (80, "Spider Web Spiral Orb & Radial Spokes", "Deformers & Noise", "spiderweb",
     """int radials = chi("radial_spokes");
int coils = chi("spiral_rings");
float web_radius = chf("web_radius");
float sag = chf("strand_sag");""",
     """float two_pi = 6.2831853;
for (int i = 0; i < radials; i++) {
    float angle = (float(i) / float(radials)) * two_pi;
    vector spoke_end = set(cos(angle) * web_radius, sin(angle) * web_radius, 0);
    int p_start = addpoint(0, {0,0,0});
    int p_end = addpoint(0, spoke_end);
    int prim = addprim(0, "polyline");
    addvertex(0, prim, p_start); addvertex(0, prim, p_end);
}
for (int c = 1; c <= coils; c++) {
    float r = (float(c) / float(coils)) * web_radius;
    int prim = addprim(0, "polyline");
    for (int s = 0; s <= radials; s++) {
        float angle = (float(s) / float(radials)) * two_pi;
        vector pos = set(cos(angle) * r, sin(angle) * r, -sag * sin(float(s)*2.0));
        int pt = addpoint(0, pos);
        setpointattrib(0, "width", pt, 0.005);
        addvertex(0, prim, pt);
    }
}""",
     "Constructs authentic procedural spider web geometry with radial structural spokes and capture spirals",
     json.dumps(["Add SOP (Origin)"]),
     json.dumps(["PolyWire SOP", "Null SOP (OUT_SPIDERWEB)"]),
     "Add SOP (origin) -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP -> Null OUT."),

    # 81. Lorenz Strange Attractor & Chaotic Trajectory
    (81, "Lorenz Strange Attractor & Chaotic Trajectory", "Deformers & Noise", "lorenz",
     """int num_steps = chi("num_steps");
float dt = chf("time_step");
float sigma = chf("prandtl_sigma");
float rho = chf("rayleigh_rho");
float beta = chf("geometric_beta");
float scale = chf("attractor_scale");""",
     """vector p = {0.1, 0.0, 0.0};
int prim = addprim(0, "polyline");

for (int i = 0; i < num_steps; i++) {
    float dx = sigma * (p.y - p.x);
    float dy = p.x * (rho - p.z) - p.y;
    float dz = p.x * p.y - beta * p.z;
    p += set(dx, dy, dz) * dt;

    int pt = addpoint(0, p * scale);
    setpointattrib(0, "width", pt, 0.025);
    float speed = length(set(dx, dy, dz)) * 0.03;
    vector col = lerp(set(0.1, 0.05, 0.3), set(0.98, 0.71, 0.05), clamp(speed, 0.0, 1.0));
    setpointattrib(0, "Cd", pt, col);
    addvertex(0, prim, pt);
}""",
     "Integrates continuous 3D chaos math differential trajectories using the non-linear Lorenz system",
     json.dumps(["Add SOP (Origin Root Anchor)"]),
     json.dumps(["PolyWire SOP (Radius: @width)", "Null SOP (OUT_LORENZ)"]),
     "Add SOP (origin) -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP -> Null OUT.")
]
