# Energy & Magic Archetypes (11 distinct algorithms)
import json

energy_magic_algorithms = [
    # 13. Plasma Ball & Dielectric Filament Arcs
    (13, "Plasma Ball & Dielectric Filament Arcs", "Energy & Magic", "plasma_arc",
     """int num_filaments = chi("filaments_count");
int arc_steps = chi("filament_subdivisions");
float inner_r = chf("electrode_radius");
float outer_r = chf("outer_glass_radius");
float noise_jitter = chf("wriggle_amplitude");
vector touch_target = chv("touch_interaction_pos");""",
     """float two_pi = 6.2831853;
for (int f = 0; f < num_filaments; f++) {
    int prim = addprim(0, "polyline");
    float theta = (float(f) / float(num_filaments)) * two_pi + (@Time * 0.5);
    float phi = (rand(f * 17.3 + 5.1).x - 0.5) * 3.14159;

    vector start_p = set(cos(theta) * cos(phi), sin(phi), sin(theta) * cos(phi)) * inner_r;
    vector end_target = set(cos(theta) * cos(phi), sin(phi), sin(theta) * cos(phi)) * outer_r;

    // Attraction bias towards interactive touch point
    if (length(touch_target) > 0.1 && f % 3 == 0) {
        end_target = lerp(end_target, normalize(touch_target) * outer_r, 0.75);
    }

    vector cur_p = start_p;
    for (int s = 0; s <= arc_steps; s++) {
        float t = float(s) / float(arc_steps);
        vector base = lerp(start_p, end_target, t);
        vector noise = curlnoise(base * 3.0 + set(float(f), @Time * 2.0, 0)) * (noise_jitter * sin(t * 3.14159));
        cur_p = base + noise;

        int pt = addpoint(0, cur_p);
        float width = lerp(0.025, 0.005, t);
        setpointattrib(0, "width", pt, width);
        // Signature electric violet to hot cyan lightning glow
        vector col = lerp(set(0.85, 0.2, 0.95), set(0.2, 0.9, 1.0), t);
        setpointattrib(0, "Cd", pt, col);
        addvertex(0, prim, pt);
    }
}""",
     "Synthesizes dielectric barrier plasma discharge filaments radiating towards glass sphere and touch targets",
     json.dumps(["Add SOP (Central Cathode)"]),
     json.dumps(["PolyWire SOP (Radius: @width)", "Null SOP (OUT_PLASMA_BALL)"]),
     "Add SOP (origin) -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP -> Null OUT."),

    # 14. Branching Lightning Strike & Stepped Leader
    (14, "Branching Lightning Strike & Stepped Leader", "Energy & Magic", "lightning",
     """int max_gen = chi("branch_generations");
int steps_per_branch = chi("steps_per_segment");
float step_len = chf("step_length");
float tortuosity = chf("tortuosity_jaggedness");
float fork_prob = chf("fork_probability");
float bolt_thick = chf("root_bolt_thickness");
vector ground_target = chv("strike_target_pos");""",
     """vector root = npoints(0) > 0 ? point(0, "P", 0) : set(0, 10, 0);
vector main_dir = normalize(ground_target - root);

int pt_stack[]; vector dir_stack[]; float len_stack[]; int gen_stack[];
int root_pt = addpoint(0, root);
setpointattrib(0, "width", root_pt, bolt_thick);
setpointattrib(0, "Cd", root_pt, set(1.0, 1.0, 1.0));

push(pt_stack, root_pt); push(dir_stack, main_dir); push(len_stack, step_len); push(gen_stack, 0);

while (len(pt_stack) > 0) {
    int cur_pt = pop(pt_stack); vector cur_dir = pop(dir_stack);
    float cur_step = pop(len_stack); int cur_gen = pop(gen_stack);
    if (cur_gen > max_gen) continue;

    vector p0 = point(0, "P", cur_pt);
    int prev_pt = cur_pt;
    int prim = addprim(0, "polyline");
    addvertex(0, prim, prev_pt);

    int steps = int(steps_per_branch * pow(0.75, cur_gen));
    for (int i = 0; i < steps; i++) {
        vector turb = curlnoise(p0 * 2.0 + set(@Time * 5.0, float(i), float(cur_gen))) * tortuosity;
        vector step_dir = normalize(cur_dir + turb);
        vector p_next = p0 + step_dir * cur_step;
        int next_pt = addpoint(0, p_next);

        float progress = float(i) / float(steps);
        float width = bolt_thick * pow(0.65, cur_gen) * (1.0 - progress * 0.7);
        setpointattrib(0, "width", next_pt, max(0.005, width));
        setpointattrib(0, "Cd", next_pt, lerp(set(1.0, 1.0, 1.0), set(0.4, 0.75, 1.0), progress));
        addvertex(0, prim, next_pt);

        if (rand(@ptnum + i * 13.7 + cur_gen * 41.2).x < fork_prob && cur_gen < max_gen) {
            vector side = normalize(cross(cur_dir, set(0,0,1)));
            if (length(side) < 0.1) side = set(1,0,0);
            vector fork_dir = normalize(cur_dir + side * 0.6 + turb * 0.3);
            push(pt_stack, next_pt); push(dir_stack, fork_dir);
            push(len_stack, cur_step * 0.85); push(gen_stack, cur_gen + 1);
        }
        p0 = p_next; prev_pt = next_pt;
    }
}""",
     "Constructs branching electric stepped leader lightning with tortuous fractal paths and return stroke bloom",
     json.dumps(["Add SOP (Cloud Origin)"]),
     json.dumps(["PolyWire SOP (Radius: @width)", "Null SOP (OUT_LIGHTNING)"]),
     "Add SOP (origin) -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP -> Null OUT."),

    # 15. Aura Energy Field & Ethereal Flames
    (15, "Aura Energy Field & Ethereal Flames", "Energy & Magic", "aura_energy",
     """float aura_reach = chf("aura_shell_distance");
float flicker_speed = chf("flicker_speed");
float aura_turb = chf("swirl_turbulence");
float breathing_rate = chf("breathing_pulse_rate");
float opacity_decay = chf("transparency_decay");""",
     """float pulse = sin(@Time * breathing_rate) * 0.15;
vector turb = curlnoise(@P * 1.5 + set(0, @Time * flicker_speed, 0));

// Convective upward displacement along surface normal and vertical axis
@P += @N * (aura_reach + pulse) + set(0, 1, 0) * (turb.y * 0.25);
@P += turb * (aura_turb * 0.2);

// Ethereal bioluminescent energy ramp: golden core to violet outer flame
float dist = length(turb);
vector gold = set(0.98, 0.71, 0.05);
vector violet = set(0.65, 0.1, 0.95);
@Cd = lerp(gold, violet, clamp(dist * 1.5, 0.0, 1.0));
@Alpha = pow(clamp(1.0 - dist * 0.5, 0.1, 1.0), opacity_decay);""",
     "Displaces surface vertices into an undulating ethereal flame shell with convective updrafts",
     json.dumps(["Character / Prop Geometry (Input 0)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_AURA)"]),
     "Input Geometry -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 16. Energy Shield & Hexagonal Bubble Impact
    (16, "Energy Shield & Hexagonal Bubble Impact", "Energy & Magic", "energy_shield",
     """float shield_r = chf("shield_bubble_radius");
float impact_r = chf("impact_wave_spread");
float hex_scale = chf("hex_lattice_scale");
float ripple_decay = chf("damping_coefficient");
vector impact_pos = chv("projectile_hit_pos");""",
     """float d = distance(@P, impact_pos);
// Project onto spherical shield shell
@P = normalize(@P) * shield_r;

// Hexagonal pattern modulation across surface coordinates
float hex = cos(@P.x * hex_scale) * cos(@P.z * hex_scale) - sin(@P.y * hex_scale);

// Concentric damped sinusoidal shockwave ripples from projectile impact
float ripple = sin(d * 12.0 - @Time * 15.0) * exp(-d * ripple_decay);

if (d <= impact_r) {
    @P += @N * (ripple * 0.18 + hex * 0.04);
    // Impact flash: glowing amber-white center fading to shield cyan
    @Cd = lerp(set(1.0, 0.95, 0.8), set(0.1, 0.75, 1.0), clamp(d / impact_r, 0.0, 1.0));
    @Alpha = 0.95;
} else {
    @P += @N * (hex * 0.02);
    @Cd = set(0.1, 0.75, 1.0) * (0.4 + 0.3 * hex);
    @Alpha = 0.35;
}""",
     "Generates a hexagonal energy shield barrier that reacts to projectile impacts with damped shockwave ripples",
     json.dumps(["Sphere SOP (Subdivided Geodesic)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_SHIELD)"]),
     "Subdivided Sphere SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 17. Radial Shockwave & Supersonic Blast Ring
    (17, "Radial Shockwave & Supersonic Blast Ring", "Energy & Magic", "shockwave_ring",
     """float front_radius = chf("expansion_front_radius");
float barrier_width = chf("shock_barrier_width");
float mach_height = chf("mach_stem_height");
float decay_rate = chf("shock_decay_rate");
vector blast_center = chv("detonation_origin");""",
     """float d = distance(set(@P.x, 0, @P.z), set(blast_center.x, 0, blast_center.z));
float delta_r = abs(d - front_radius);

if (delta_r < barrier_width) {
    float profile = exp(-delta_r * delta_r / (barrier_width * barrier_width * 0.5));
    float lift = profile * mach_height * exp(-front_radius * decay_rate);
    @P.y += lift;
    // Radial normal expansion
    vector outward = normalize(set(@P.x - blast_center.x, 0, @P.z - blast_center.z));
    @N = normalize(set(outward.x * profile, 1.0 - profile, outward.z * profile));
    // High-pressure shock ionization glow
    @Cd = lerp(set(0.15, 0.15, 0.18), set(1.0, 0.85, 0.4), profile);
} else {
    @Cd = set(0.15, 0.15, 0.18);
}""",
     "Evaluates supersonic Mach stem shock wave expansion, vertical terrain displacement, and pressure rings",
     json.dumps(["Subdivided Grid SOP (100x100)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_SHOCKWAVE)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 18. Laser Beam & Heat Vision Thermal Melt
    (18, "Laser Beam & Heat Vision Thermal Melt", "Energy & Magic", "laser_melt",
     """float core_r = chf("laser_core_radius");
float melt_depth = chf("melt_crater_depth");
float diffusion_r = chf("thermal_diffusion_radius");
float scorch_factor = chf("scorch_halo_width");
vector ray_origin = chv("laser_emitter_origin");
vector ray_dir = normalize(chv("laser_aim_direction"));""",
     """vector to_p = @P - ray_origin;
float proj = dot(to_p, ray_dir);
vector closest_ray_p = ray_origin + ray_dir * proj;
float dist_to_axis = distance(@P, closest_ray_p);

if (dist_to_axis < diffusion_r && proj > 0.0) {
    float norm_d = dist_to_axis / diffusion_r;
    if (dist_to_axis < core_r) {
        // Vaporization cavity: depress surface inwards
        float melt = (1.0 - dist_to_axis / core_r) * melt_depth;
        @P -= @N * melt;
        // Molten incandescent pool: white-hot thermal core
        @Cd = set(1.0, 0.95, 0.85);
    } else {
        // Raised volcanic blister rim
        float rim = sin((norm_d - core_r / diffusion_r) * 3.14159) * (melt_depth * 0.3);
        @P += @N * rim;
        // Scorched carbonized transition: orange molten basalt to charred charcoal
        @Cd = lerp(set(0.98, 0.45, 0.05), set(0.08, 0.08, 0.08), smooth(core_r / diffusion_r, 1.0, norm_d));
    }
}""",
     "Carves focused high-energy laser melt craters with raised molten lava rims and charred scorch halos",
     json.dumps(["Target Geometry (Box / Grid / Mesh)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_LASER_MELT)"]),
     "Target Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 19. Magical Spell Trail & Fairy Dust Ribbon
    (19, "Magical Spell Trail & Fairy Dust Ribbon", "Energy & Magic", "fairy_dust",
     """float spiral_speed = chf("ribbon_orbit_speed");
float ribbon_r = chf("ribbon_radius");
float drag = chf("micro_air_drag");
float twinkle_rate = chf("starlight_flicker_speed");
float chromatic_phase = chf("chromatic_shift");""",
     """float t = @Time * spiral_speed;
float angle = t + float(@ptnum) * 0.45;
vector tangent = set(-sin(angle), cos(t * 0.5) * 0.5, cos(angle));

@v += tangent * (ribbon_r * 4.0);
@v *= (1.0 - drag * @TimeInc);
@P += @v * @TimeInc;

// Stochastic starlight twinkle
float flicker = clamp(sin(float(@ptnum) * 17.3 + @Time * twinkle_rate), 0.1, 1.0);
@pscale = chf("base_pscale") * flicker;

// Prismatic magical rainbow palette (Golden amber to iridescent turquoise)
float hue = frac(float(@ptnum) * 0.05 + @Time * chromatic_phase);
@Cd = hsvtorgb(set(hue, 0.85, 1.0)) * (1.2 * flicker);
@Alpha = flicker;""",
     "Simulates sparkling magical spell ribbons with helical vortex trajectories and stochastic starlight twinkle",
     json.dumps(["POP Source Points"]),
     json.dumps(["POP Solver", "Null SOP (OUT_FAIRY_DUST)"]),
     "POP Source -> POP Wrangle -> POP Drag -> POP Solver -> Null OUT."),

    # 20. Tesla Coil Resonant Brush Discharges
    (20, "Tesla Coil Resonant Brush Discharges", "Energy & Magic", "tesla",
     """int streamers = chi("toroid_streamers_count");
int seg_count = chi("arc_segments");
float toroid_r = chf("toroid_radius");
float discharge_reach = chf("discharge_distance");
float jitter_freq = chf("spark_breakdown_jitter");
vector coil_pos = chv("toroid_center");""",
     """float two_pi = 6.2831853;
for (int s = 0; s < streamers; s++) {
    float phi = (float(s) / float(streamers)) * two_pi;
    vector start_p = coil_pos + set(cos(phi) * toroid_r, 0, sin(phi) * toroid_r);
    vector stream_dir = normalize(set(cos(phi), rand(s * 19.3).x * 0.8 - 0.2, sin(phi)));

    int prim = addprim(0, "polyline");
    vector cur_p = start_p;
    for (int i = 0; i <= seg_count; i++) {
        float t = float(i) / float(seg_count);
        vector noise = curlnoise(cur_p * 2.5 + set(@Time * jitter_freq, float(s), 0));
        cur_p += (stream_dir + noise * 0.6) * (discharge_reach / float(seg_count));

        int pt = addpoint(0, cur_p);
        float width = lerp(0.04, 0.005, t);
        setpointattrib(0, "width", pt, width);
        setpointattrib(0, "Cd", pt, lerp(set(1.0, 1.0, 1.0), set(0.35, 0.2, 0.95), t));
        addvertex(0, prim, pt);
    }
}""",
     "Generates resonant high-voltage brush discharges escaping from a toroidal top-load capacitor",
     json.dumps(["Add SOP (Toroid Center Point)"]),
     json.dumps(["PolyWire SOP (Radius: @width)", "Null SOP (OUT_TESLA)"]),
     "Add SOP (origin) -> Attribute Wrangle (Run Over: Detail) -> PolyWire SOP -> Null OUT."),

    # 21. Force Push & Telekinetic Space Distortion
    (21, "Force Push & Telekinetic Space Distortion", "Energy & Magic", "force_push",
     """float cone_angle = chf("kinetic_cone_angle");
float push_force = chf("telekinetic_impulse");
float max_dist = chf("shock_max_distance");
float warp_lens = chf("refraction_lens_intensity");
vector caster_pos = chv("caster_hand_pos");
vector push_dir = normalize(chv("push_vector"));""",
     """vector delta = @P - caster_pos;
float dist = length(delta);
if (dist > max_dist || dist < 0.1) return;

vector to_pt = normalize(delta);
float alignment = dot(to_pt, push_dir);
float cos_cone = cos(radians(cone_angle * 0.5));

if (alignment >= cos_cone) {
    float falloff = (1.0 - smooth(0.0, max_dist, dist)) * smooth(cos_cone, 1.0, alignment);
    // Kinetic impulse vector
    @P += push_dir * (push_force * falloff);
    @v = push_dir * (push_force * falloff * 5.0);
    // Radial spatial lens refraction bulge
    vector lateral = delta - push_dir * dot(delta, push_dir);
    @P += normalize(lateral + set(0.001,0.001,0.001)) * (warp_lens * falloff);
    // Distortion diagnostic color: shock wave refraction white to ambient
    @Cd = lerp(set(0.2, 0.2, 0.25), set(0.9, 0.95, 1.0), falloff);
}""",
     "Applies directional conical telekinetic velocity impulse with radial spatial lens refraction",
     json.dumps(["Target Geometry / Props"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_FORCE_PUSH)"]),
     "Input Geometry -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 22. Glowing Alchemical Runes & Glyphs
    (22, "Glowing Alchemical Runes & Glyphs", "Energy & Magic", "runic_glyphs",
     """float carve_depth = chf("glyph_indent_depth");
float glow_amp = chf("mana_glow_brightness");
float pulse_speed = chf("mana_heartbeat_speed");
int num_rings = chi("runic_seal_rings");
vector center = chv("circle_origin");""",
     """vector delta = @P - center;
float r = length(set(delta.x, 0, delta.z));
float theta = atan2(delta.z, delta.x);

// Concentric seal rings with trigonometric runic carvings
float ring_pattern = sin(r * float(num_rings) * 3.14159) * cos(theta * 8.0);
float rune_mask = smooth(0.65, 0.85, abs(ring_pattern));

// Carve stone relief depression
@P.y -= rune_mask * carve_depth;

// Incandescent mana heartbeat glow
float mana_pulse = sin(@Time * pulse_speed + r * 2.0) * 0.5 + 0.5;
vector stone_col = set(0.18, 0.18, 0.19);
vector mana_cyan = set(0.1, 0.95, 0.85) * (glow_amp * (0.8 + 0.4 * mana_pulse));

@Cd = lerp(stone_col, mana_cyan, rune_mask);""",
     "Carves concentric alchemical talisman seal circles with pulsating incandescent mana runes",
     json.dumps(["Floor Slab / Altar Mesh (Grid SOP)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_RUNES)"]),
     "Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 23. Spectral Soul Extraction & Ectoplasm
    (23, "Spectral Soul Extraction & Ectoplasm", "Energy & Magic", "soul_extraction",
     """float pull_vel = chf("spirit_vacuum_velocity");
float ghost_dissolve = chf("ghostly_dissolution");
float ecto_turb = chf("spectral_curl_noise");
float glow_lum = chf("astral_luminance");
vector vessel_pos = chv("physical_body_center");
vector target_pos = chv("astral_portal_target");""",
     """vector delta = target_pos - @P;
float dist = length(delta);
vector to_portal = normalize(delta);

// Peels ghost vertices upwards towards astral portal
vector turb = curlnoise(@P * 1.5 + set(0, @Time * 1.2, 0)) * ecto_turb;
@P += (to_portal * pull_vel + turb) * @TimeInc;
@v = (to_portal * pull_vel + turb) * 2.0;

// Ectoplasmic spectral coloration: phantom turquoise with luminous soul aura
float life_fraction = clamp(dist / distance(vessel_pos, target_pos), 0.0, 1.0);
@Cd = lerp(set(0.1, 0.95, 0.8), set(0.4, 0.1, 0.9), life_fraction) * glow_lum;
@Alpha = clamp(life_fraction * 0.9, 0.15, 0.85);""",
     "Simulates ectoplasmic soul extraction peeling off a mesh into an astral vortex attractor",
     json.dumps(["Character Mesh / Organic Source"]),
     json.dumps(["POP Solver / Normal SOP", "Null SOP (OUT_SOUL)"]),
     "Source Mesh -> Scatter SOP -> POP Wrangle -> POP Solver -> Null OUT.")
]
