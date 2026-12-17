# Cosmic & Sci-Fi Archetypes (12 distinct algorithms)
import json

cosmic_algorithms = [
    # 1. Black Hole Event Horizon
    (1, "Black Hole Event Horizon & Singularity Infall", "Cosmic & Sci-Fi", "black_hole",
     """float mass = chf("singularity_mass");
float horizon_r = chf("event_horizon_radius");
float ergosphere_r = chf("ergosphere_radius");
float spin = chf("kerr_spin_parameter");
float time_dilation = chf("gravitational_redshift");
vector center = chv("singularity_center");""",
     """vector delta = center - @P;
float dist = length(delta);

if (dist <= horizon_r) {
    @dead = 1; // Sucked past Schwarzschild event horizon
    return;
}

vector pull_dir = normalize(delta);
float grav_force = mass / max(0.04, dist * dist);
vector spin_axis = set(0, 1, 0);
vector tangent = normalize(cross(spin_axis, -pull_dir));

// Kerr metric frame-dragging in ergosphere
float drag_w = (dist <= ergosphere_r) ? (spin * 8.0 / (dist + 0.1)) : 0.0;
@force += (pull_dir * grav_force) + (tangent * (drag_w + 12.0 / sqrt(dist)));

// Doppler beaming & gravitational redshift color shift
float beta = length(@v) / 10.0;
@Cd = lerp(set(0.98, 0.45, 0.05), set(0.1, 0.6, 1.0), clamp(beta, 0.0, 1.0));
@pscale = chf("base_pscale") * clamp(dist * 0.4, 0.2, 1.5);""",
     "Simulates relativistic Kerr black hole gravity, ergosphere frame dragging, Doppler beaming and horizon destruction",
     json.dumps(["Torus / Sphere SOP (Accretion Disc)", "Scatter SOP (40,000 pts)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_BLACK_HOLE)"]),
     "Source Geometry -> Scatter SOP (40,000 pts) -> POP Network -> POP Wrangle -> POP Solver -> Null OUT."),

    # 2. Supernova Core Collapse
    (2, "Supernova Core Collapse & Blast Shockwave", "Cosmic & Sci-Fi", "supernova",
     """float blast_vel = chf("ejecta_velocity");
float core_implosion = chf("core_implosion_phase");
float shock_radius = chf("shockwave_radius");
float asymmetry = chf("turbulent_asymmetry");
float rt_fingering = chf("rt_fingering_depth");
vector core_pos = chv("core_center");""",
     """vector delta = @P - core_pos;
float dist = length(delta);
vector dir = normalize(delta);

// Phase 1: Core implosion then Phase 2: Relativistic blast breakout
float t_rel = @Time - core_implosion;
if (t_rel > 0.0) {
    float wave_front = t_rel * blast_vel;
    if (dist <= (wave_front + 1.0)) {
        vector turb = curlnoise(@P * 0.8 + set(0, @Time * 0.5, 0)) * rt_fingering;
        @P += (dir + turb) * (blast_vel * 0.1);
        @v = (dir + turb * 0.5) * blast_vel;
        // Thermal transition: white core -> synchrotron blue -> cooling shell
        @Cd = lerp(set(1.0, 0.95, 0.8), set(0.85, 0.2, 0.9), smooth(0.0, shock_radius, dist));
    }
} else {
    // Gravitational core collapse suction
    @P -= dir * (abs(t_rel) * 0.5);
    @Cd = set(1.0, 0.98, 0.9);
}""",
     "Simulates stellar core collapse followed by explosive thermonuclear ejecta and Rayleigh-Taylor fingers",
     json.dumps(["Sphere SOP (Stellar Core)", "Scatter SOP (50,000 pts)"]),
     json.dumps(["POP Solver / Normal SOP", "Null SOP (OUT_SUPERNOVA)"]),
     "Sphere SOP -> Scatter SOP -> Attribute/POP Wrangle -> Normal SOP -> Null OUT."),

    # 3. Plasma Accretion Disk
    (3, "Plasma Accretion Disk & Magnetic Shear", "Cosmic & Sci-Fi", "accretion_disk",
     """float isco_r = chf("isco_radius");
float outer_r = chf("disk_outer_radius");
float kepler_speed = chf("keplerian_shear_rate");
float mhd_turb = chf("mri_turbulence");
float disk_h = chf("disk_scale_height");
int arms = chi("density_wave_arms");""",
     """float r = length(set(@P.x, 0, @P.z));
if (r < isco_r || r > outer_r) return;

float angle = atan2(@P.z, @P.x);
// Keplerian angular velocity omega = sqrt(G*M / r^3)
float omega = kepler_speed / (r * sqrt(r));
angle += omega * @Time;

// Magnetorotational Instability (MRI) eddies
vector mri = curlnoise(set(@P.x * 0.5, @P.y * 2.0, @P.z * 0.5) + set(0, @Time * 0.3, 0)) * mhd_turb;

float arm_wave = cos(angle * float(arms) - log(r) * 3.0) * 0.15;
float mod_r = r * (1.0 + arm_wave);

@P.x = cos(angle) * mod_r + mri.x;
@P.z = sin(angle) * mod_r + mri.z;
// Gaussian vertical disk scale height
@P.y = (rand(@ptnum).x - 0.5) * disk_h * (r / outer_r) + mri.y;

// Blackbody thermal gradient: incandescent white-amber inner disk to dull infrared rim
float norm_r = clamp((r - isco_r) / (outer_r - isco_r), 0.0, 1.0);
@Cd = lerp(set(1.0, 0.95, 0.75), set(0.4, 0.08, 0.01), pow(norm_r, 0.7));""",
     "Evaluates Keplerian orbital shear, MRI turbulence, and relativistic thermal blackbody emission",
     json.dumps(["Torus SOP (Disk Envelope)", "Scatter SOP (35,000 pts)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_ACCRETION_DISK)"]),
     "Torus SOP -> Scatter SOP (35k pts) -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 4. Procedural Cosmic Nebula
    (4, "Procedural Cosmic Nebula & Emission Filaments", "Cosmic & Sci-Fi", "nebula",
     """float gas_density = chf("nebula_gas_density");
float cavity_r = chf("stellar_cavity_radius");
float turb_scale = chf("filament_scale");
float h_alpha = chf("hydrogen_alpha_ratio");
float o3_ratio = chf("oxygen3_ratio");
vector star_pos = chv("central_star_pos");""",
     """vector local_p = @P - star_pos;
float dist = length(local_p);

// Hollow cavity carved out by stellar radiation pressure
float cavity = smooth(cavity_r * 0.6, cavity_r, dist);

// Multi-octave fractional Brownian motion for interstellar gas filaments
vector n_coord = @P * turb_scale + set(@Time * 0.02, 0, 0);
float fbm = 0.0;
float cur_amp = 1.0;
for (int i = 0; i < 4; i++) {
    fbm += anoise(n_coord) * cur_amp;
    n_coord *= 2.05;
    cur_amp *= 0.5;
}

@P += curlnoise(@P * turb_scale * 0.8) * (fbm * gas_density * cavity);

// Astrophotography palette: [O III] cyan inside cavity, H-alpha red-magenta on filaments
vector o3_col = set(0.1, 0.85, 0.85); // Oxygen-III 500.7nm
vector ha_col = set(0.95, 0.15, 0.35); // Hydrogen-Alpha 656.3nm
vector dust_col = set(0.08, 0.05, 0.03);

@Cd = lerp(ha_col * h_alpha, o3_col * o3_ratio, 1.0 - cavity);
@Cd = lerp(dust_col, @Cd, clamp(fbm + 0.5, 0.0, 1.0));
@Alpha = clamp((fbm + 0.3) * cavity, 0.1, 0.95);""",
     "Synthesizes interstellar gas filaments, stellar wind cavities, and narrowband H-alpha/[O III] emission",
     json.dumps(["Sphere SOP (Domain Volume)", "Scatter SOP (40,000 pts)"]),
     json.dumps(["Pyro Post-Process", "Null SOP (OUT_NEBULA)"]),
     "Sphere SOP -> Scatter SOP -> Attribute Wrangle -> Null OUT (OUT_NEBULA)."),

    # 5. Einstein-Rosen Wormhole
    (5, "Einstein-Rosen Wormhole & Dimensional Portal", "Cosmic & Sci-Fi", "wormhole",
     """float throat_r = chf("throat_radius");
float tunnel_len = chf("tunnel_length");
float grav_lens = chf("gravitational_lensing");
float portal_spin = chf("portal_vortex_speed");
vector mouth_center = chv("portal_center");""",
     """vector delta = @P - mouth_center;
float r = length(set(delta.x, 0, delta.z));
float angle = atan2(delta.z, delta.x);

// Hyperbolic metric coordinate transformation: z^2 = r^2 - r0^2
angle += (@Time * portal_spin) * (throat_r / max(0.1, r));
float z_depth = -sqrt(max(0.0, tunnel_len * tunnel_len - r * r));

// Radial throat funnel depression
float funnel = 1.0 / (1.0 + exp((r - throat_r) * 2.5));
@P.y -= funnel * tunnel_len;

float mod_r = max(throat_r * 0.8, r * (1.0 - funnel * 0.3));
@P.x = mouth_center.x + cos(angle) * mod_r;
@P.z = mouth_center.z + sin(angle) * mod_r;

// Optical gravitational lensing normal bending
@N = normalize(set(-cos(angle) * funnel, 1.0 - funnel, -sin(angle) * funnel));
// Event horizon chromatic boundary
@Cd = lerp(set(0.1, 0.05, 0.25), set(0.2, 0.85, 1.0), funnel);""",
     "Constructs a Morris-Thorne traversable wormhole throat with gravitational lensing and vortex spin",
     json.dumps(["Grid SOP (Subdivided 80x80)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_WORMHOLE)"]),
     "Grid SOP (Subdivided Plane) -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 6. Solar Flare & Coronal Mass Ejection
    (6, "Solar Flare & Coronal Mass Ejection (CME)", "Cosmic & Sci-Fi", "solar_flare",
     """float loop_h = chf("prominence_height");
float mag_twist = chf("magnetic_flux_twist");
float burst_impulse = chf("cme_burst_impulse");
float cooling_rate = chf("thermal_cooling");
vector sunspot_a = chv("sunspot_footprint_a");
vector sunspot_b = chv("sunspot_footprint_b");""",
     """float t = float(@ptnum) / float(max(1, @numpt - 1));
// Arching magnetic loop base position
vector base_p = lerp(sunspot_a, sunspot_b, t);
float arch_y = sin(t * 3.14159) * loop_h;

// Helical twist around the arch axis
float twist_angle = t * mag_twist * 6.283185 + (@Time * 2.0);
float loop_thick = sin(t * 3.14159) * 0.35;

vector offset = set(cos(twist_angle) * loop_thick, arch_y, sin(twist_angle) * loop_thick);
vector turb = curlnoise((base_p + offset) * 1.5 + set(0, @Time * 0.8, 0)) * 0.25;

// Coronal Mass Ejection explosive burst
float burst_wave = smooth(0.2, 0.8, sin(@Time * 3.0)) * burst_impulse;
@P = base_p + offset + turb + set(0, burst_wave * sin(t * 3.14159), 0);

// Solar plasma coloration: 10 million Kelvin white-yellow core to deep coronal red
@Cd = lerp(set(1.0, 0.95, 0.6), set(0.95, 0.2, 0.02), pow(1.0 - sin(t * 3.14159), 1.5));
@pscale = 0.04 * (1.0 + burst_wave * 0.5);""",
     "Simulates magnetic flux rope prominence arches and explosive coronal mass ejection bursts",
     json.dumps(["Line SOP / Curve (500 pts)"]),
     json.dumps(["PolyWire SOP (Radius: @pscale)", "Null SOP (OUT_SOLAR_FLARE)"]),
     "Line SOP -> Attribute Wrangle -> PolyWire SOP -> Null OUT."),

    # 7. Planetary Implosion & Core Demolition
    (7, "Planetary Implosion & Exploding Planet", "Cosmic & Sci-Fi", "planet_implosion",
     """float collapse_depth = chf("core_collapse_depth");
float blast_force = chf("detonation_force");
float mantle_heat = chf("exposed_mantle_heat");
float ejecta_spin = chf("plate_tumble_spin");
vector planet_center = chv("planet_core_origin");""",
     """vector delta = @P - planet_center;
float dist = length(delta);
vector dir = normalize(delta);

// Time-delayed implosion followed by explosive crust fragmentation
float det_time = @Time - 1.5;
if (det_time < 0.0) {
    // Gravitational pre-collapse suction
    float pinch = smooth(-1.5, 0.0, det_time) * collapse_depth;
    @P -= dir * pinch;
    @Cd = set(0.3, 0.25, 0.2); // Solid rocky crust
} else {
    // Superheated mantle blast explosion
    float impulse = det_time * blast_force * (1.0 + rand(@ptnum).x * 0.4);
    @P += dir * impulse;
    @v = dir * (blast_force * 2.0) + cross(dir, set(0,1,0)) * ejecta_spin;
    // Expose incandescent glowing molten mantle beneath shattered crust
    float heat = clamp(mantle_heat / (1.0 + det_time * 0.5), 0.0, 1.0);
    @Cd = lerp(set(0.15, 0.12, 0.1), set(1.0, 0.65, 0.05), heat);
}""",
     "Simulates catastrophic gravitational planet core collapse followed by explosive mantle detonation",
     json.dumps(["Sphere SOP (Subdivided)", "Voronoi Fracture SOP"]),
     json.dumps(["RBD Bullet Solver", "Null SOP (OUT_PLANET_BLAST)"]),
     "Sphere SOP -> Voronoi Fracture -> Attribute Wrangle -> RBD Solver -> Null OUT."),

    # 8. Asteroid Field Collision & Regolith Impact
    (8, "Asteroid Field Collision & Regolith Impact", "Cosmic & Sci-Fi", "asteroid_collision",
     """float impact_force = chf("collision_momentum");
float fracture_rad = chf("shatter_radius");
float crater_depth = chf("crater_indentation");
float regolith_ejecta = chf("regolith_spray");
vector impact_pt = chv("collision_epicenter");""",
     """float d = distance(@P, impact_pt);
if (d <= fracture_rad) {
    float falloff = 1.0 - smooth(0.0, fracture_rad, d);
    // Depress impact crater cavity bowl
    @P -= @N * (crater_depth * falloff);
    // Eject high-velocity regolith dust spray
    vector spray_dir = normalize(@P - impact_pt + @N * 0.5);
    @v = spray_dir * (impact_force * falloff * regolith_ejecta);
    @Cd = lerp(set(0.2, 0.2, 0.22), set(0.85, 0.75, 0.6), falloff);
} else {
    @Cd = set(0.2, 0.2, 0.22);
}""",
     "Computes asteroid surface crater indentation and high-velocity regolith dust ejecta plumes",
     json.dumps(["Asteroid Mesh (Sphere + Noise)"]),
     json.dumps(["POP Solver / Normal SOP", "Null SOP (OUT_ASTEROID_HIT)"]),
     "Deformed Asteroid Mesh -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 9. Meteor Shower & Re-entry Ablation
    (9, "Meteor Shower & Atmospheric Re-entry Ablation", "Cosmic & Sci-Fi", "meteor_reentry",
     """float entry_speed = chf("entry_velocity");
float air_drag = chf("atmospheric_drag");
float ablation_rate = chf("mass_loss_rate");
float trail_len = chf("ionization_trail_length");
vector flight_dir = normalize(chv("flight_trajectory"));""",
     """@v = flight_dir * entry_speed;
@v *= (1.0 - air_drag * @TimeInc);

// Mass loss and ablation shrinkage
@pscale = max(0.002, chf("initial_pscale") - ablation_rate * @Time);

// Long ionization plasma light streak along velocity vector
@trail_offset = -normalize(@v) * trail_len * (@pscale / chf("initial_pscale"));
// Incandescent friction glow: white core with amber aerodynamic wake
@Cd = set(1.0, 0.92, 0.65);""",
     "Calculates atmospheric aerodynamic drag, thermal mass loss, and ionization plasma light trails",
     json.dumps(["Scatter SOP (Meteor Seeds - 200 pts)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_METEOR_SHOWER)"]),
     "Scatter SOP -> POP Wrangle -> POP Solver -> Null OUT."),

    # 10. Holographic Projection & Digital Glitch
    (10, "Holographic Projection & Digital Glitch", "Cosmic & Sci-Fi", "hologram_glitch",
     """float scanline_freq = chf("scanline_frequency");
float glitch_rate = chf("jitter_frequency");
float rgb_split = chf("chromatic_aberration");
float beam_flicker = chf("flicker_speed");
float fade_decay = chf("vertical_fade_exponent");""",
     """float y = @P.y;
// Horizontal digital beam glitch slices
float slice_id = floor(y * 8.0);
float roll = rand(slice_id + floor(@Time * glitch_rate)).x;
if (roll > 0.88) {
    @P.x += (rand(slice_id + 1.2).x - 0.5) * 0.35;
    @P.z += (rand(slice_id + 3.4).x - 0.5) * 0.35;
}

// Interlaced scanline illumination
float scan = sin(y * scanline_freq + @Time * 8.0) * 0.5 + 0.5;
float flicker = 1.0 - sin(@Time * beam_flicker) * 0.12;

// Sci-Fi holographic cyan with chromatic aberration
vector cyan = set(0.1, 0.92, 0.95);
@Cd = cyan * (scan * flicker * pow(clamp(y + 1.0, 0.0, 2.0) * 0.5, fade_decay));
@Alpha = clamp(scan * 0.85, 0.2, 0.95);""",
     "Synthesizes interlaced scanline rasters, discrete horizontal glitch slices, and chromatic cyan emission",
     json.dumps(["Base Geometry (Character / Prop)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_HOLOGRAM)"]),
     "Input Geometry -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 11. Quantum Realm & Microverse Geometry
    (11, "Quantum Realm & Microverse Geometry", "Cosmic & Sci-Fi", "quantum_microverse",
     """float planck_scale = chf("fluctuation_scale");
float wave_prob = chf("probability_amplitude");
float calabi_curv = chf("higher_dimension_curvature");
float subatomic_spin = chf("orbital_spin_speed");
float tunnel_freq = chf("quantum_tunneling");""",
     """float r = length(@P);
float theta = atan2(@P.z, @P.x);
float phi = acos(clamp(@P.y / max(0.001, r), -1.0, 1.0));

// Calabi-Yau 6D manifold projection into 3D coordinate space
float cy_warp = sin(theta * 6.0 + @Time * subatomic_spin) * cos(phi * 4.0);
float prob_wave = sin(r * tunnel_freq - @Time * 4.0) * wave_prob;

@P += @N * (cy_warp * calabi_curv + prob_wave) * planck_scale;
@P += curlnoise(@P * 2.5 + set(0, @Time * 0.5, 0)) * 0.08;

// Bioluminescent quantum wave palette: magenta to electric violet
@Cd = lerp(set(0.95, 0.1, 0.85), set(0.2, 0.95, 0.95), sin(r * 15.0 + @Time * 3.0) * 0.5 + 0.5);""",
     "Generates higher-dimensional Calabi-Yau manifold projections and probability wave fluctuations",
     json.dumps(["Sphere SOP / Geodesic (Frequency: 8)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_QUANTUM)"]),
     "Subdivided Sphere SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 12. Hyperspace Jump & Warp Speed Streak
    (12, "Hyperspace Jump & Warp Speed Streak", "Cosmic & Sci-Fi", "hyperspace_warp",
     """float warp_factor = chf("warp_velocity_factor");
float streak_stretch = chf("length_contraction");
float tunnel_convergence = chf("tunnel_pinch");
float doppler_shift = chf("blueshift_intensity");
vector warp_heading = normalize(chv("flight_vector"));""",
     """if (length(warp_heading) < 0.01) warp_heading = set(0, 0, 1);

float longitudinal = dot(@P, warp_heading);
vector lateral = @P - warp_heading * longitudinal;

// Relativistic star streak deformation towards vanishing tunnel
@P += warp_heading * (longitudinal * warp_factor);
@P -= lateral * (tunnel_convergence * 0.1);

// Particle velocity & orientation stretched along light beam
@v = warp_heading * (warp_factor * 15.0);
@orient = dihedral(set(0,0,1), warp_heading);
@pscale = chf("base_pscale") * (1.0 + abs(longitudinal) * streak_stretch);

// Relativistic Doppler blueshift: stars shift to intense high-energy blue-white
@Cd = lerp(set(0.85, 0.85, 0.9), set(0.15, 0.65, 1.0), clamp(doppler_shift, 0.0, 1.0));""",
     "Transforms star points into relativistic warp speed streaks with length contraction and Doppler shift",
     json.dumps(["Scatter SOP (Star Field - 25,000 pts)"]),
     json.dumps(["POP Solver / Copy to Points", "Null SOP (OUT_WARP_STREAK)"]),
     "Scatter SOP -> Attribute Wrangle -> Null OUT (OUT_WARP_STREAK).")
]
