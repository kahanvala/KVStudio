# Particles (POPs) VEX Algorithms
import json

particles_pops_algorithms = [
    # 1. POP Black Hole Gravitational Pull & Orbital Swarm
    (171, "POP Black Hole Gravitational Pull & Orbital Swarm", "Particles (POPs)", "pop_black_hole_swarm",
     """vector singularity = chv("black_hole_origin");
float gravity_strength = chf("gravitational_pull");
float event_horizon = chf("event_horizon_radius");
float tangent_spin = chf("orbital_tangent_velocity");
float decay_rate = chf("decay_exponent");""",
     """// Gravitational pull toward central singularity with angular momentum
vector delta = singularity - @P;
float dist = length(delta);

if (dist < event_horizon) {
    // Particle consumed by singularity
    @dead = 1;
    return;
}

vector inward_dir = normalize(delta);
float force_mag = gravity_strength / max(0.01, pow(dist, decay_rate));

// Orbital angular velocity perpendicular to inward vector and up vector
vector orbit_dir = cross(inward_dir, set(0, 1, 0));
if (length(orbit_dir) > 0.001) orbit_dir = normalize(orbit_dir);

// Integrate force into particle velocity
@v += (inward_dir * force_mag + orbit_dir * (tangent_spin / max(0.2, dist))) * @TimeInc;

// Event horizon acceleration glow
float speed = length(@v);
@Cd = lerp(set(0.1, 0.4, 0.9), set(1.0, 0.8, 0.2), clamp(speed * 0.1, 0.0, 1.0));""",
     "Simulates high-velocity orbital gravitation and event horizon particle death in POP networks",
     json.dumps(["POP Source (Sphere / Torus Emitter)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_BLACK_HOLE_PARTICLES)"]),
     "POP Source -> POP Wrangle -> POP Solver -> Null OUT."),

    # 2. POP Flocking / Boids Separation, Alignment & Cohesion
    (172, "POP Flocking / Boids Separation, Alignment & Cohesion", "Particles (POPs)", "pop_flocking_boids",
     """float boid_radius = chf("perception_radius");
float w_sep = chf("weight_separation");
float w_align = chf("weight_alignment");
float w_coh = chf("weight_cohesion");
float max_accel = chf("max_acceleration");""",
     """// Craig Reynolds Boids emergent flocking model
int near[] = pcfind(0, "P", @P, boid_radius, 24);
vector sep = {0,0,0};
vector align = {0,0,0};
vector coh = {0,0,0};
int count = 0;

foreach (int pt; near) {
    if (pt == @ptnum) continue;
    vector other_p = point(0, "P", pt);
    vector diff = @P - other_p;
    float d = length(diff);
    if (d > 0.001) {
        sep += normalize(diff) / d; // Closer neighbors repel stronger
        align += point(0, "v", pt);
        coh += other_p;
        count++;
    }
}

if (count > 0) {
    sep = normalize(sep) * w_sep;
    align = normalize(align / float(count)) * w_align;
    coh = normalize((coh / float(count)) - @P) * w_coh;
    
    vector steering = sep + align + coh;
    if (length(steering) > max_accel) steering = normalize(steering) * max_accel;
    @v += steering * @TimeInc;
}

// Particle heading orientation
if (length(@v) > 0.01) @N = normalize(@v);""",
     "Executes GPU/CPU parallel Boids flocking with dynamic separation, velocity alignment, and flock cohesion",
     json.dumps(["POP Source (Bird/Fish Swarm)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_BOIDS_FLOCK)"]),
     "POP Source -> POP Wrangle -> POP Solver -> Instance SOP."),

    # 3. POP Wind Curl Noise Advection Field
    (173, "POP Wind Curl Noise Advection Field", "Particles (POPs)", "pop_curl_wind",
     """float wind_scale = chf("noise_frequency");
float wind_amp = chf("turbulence_strength");
float time_rate = chf("wind_evolution_speed");
vector base_wind = chv("prevailing_wind_dir");""",
     """// Divergence-free 3D curl velocity field advection
vector sample_pos = @P * wind_scale + set(0, @Time * time_rate, 0);
vector curl = curlnoise(sample_pos) * wind_amp;

// Combine ambient macro wind with micro turbulent vortex forces
vector total_wind = base_wind + curl;
vector delta_v = total_wind - @v;
@v += delta_v * (0.35 * @TimeInc * 60.0);

// Colorize based on velocity magnitude
float mag = length(@v);
@Cd = set(mag * 0.2, 0.4 + mag * 0.1, 0.9 - mag * 0.1);""",
     "Advects particle clouds through a smooth incompressible curl-noise turbulent wind flow field",
     json.dumps(["POP Source (Dust/Smoke Seeds)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_TURBULENT_WIND)"]),
     "POP Source -> POP Wrangle -> POP Solver -> Null OUT."),

    # 4. POP Drag & Terminal Velocity Aerodynamic Damping
    (174, "POP Drag & Terminal Velocity Aerodynamic Damping", "Particles (POPs)", "pop_drag_aerodynamic",
     """float cd_coeff = chf("drag_coefficient");
float terminal_v = chf("terminal_velocity");
float fluid_density = chf("air_density");""",
     """// Quadratic aerodynamic drag: F_drag = -0.5 * rho * v^2 * Cd
float speed = length(@v);
if (speed > 0.0001) {
    float drag_force = 0.5 * fluid_density * (speed * speed) * cd_coeff;
    vector drag_dir = -normalize(@v);
    @v += drag_dir * (drag_force * @TimeInc);
    
    // Clamp to hard terminal velocity envelope
    if (speed > terminal_v) {
        @v = normalize(@v) * terminal_v;
    }
}""",
     "Applies quadratic fluid aerodynamic resistance and clamps particles to realistic terminal velocities",
     json.dumps(["POP Source with High Initial Velocity"]),
     json.dumps(["POP Solver", "Null SOP (OUT_DAMPED_PARTICLES)"]),
     "POP Source -> POP Wrangle -> POP Solver -> Null OUT."),

    # 5. POP Collision Elastic Bounce & Friction Skid
    (175, "POP Collision Elastic Bounce & Friction Skid", "Particles (POPs)", "pop_collision_bounce",
     """float ground_y = chf("collision_plane_y");
float restitution = chf("elastic_restitution");
float friction = chf("surface_friction");""",
     """// Planar kinematic ground collision with elastic bounce and Coulomb friction
if (@P.y <= ground_y) {
    @P.y = ground_y;
    
    // Invert normal velocity with restitution coefficient
    if (@v.y < 0.0) {
        @v.y = -@v.y * restitution;
    }
    
    // Tangential friction damping
    @v.x *= (1.0 - friction);
    @v.z *= (1.0 - friction);
    
    // Mark collision contact for particle sparks or splats
    i@hit_ground = 1;
    @Cd = set(1.0, 0.4, 0.1);
} else {
    i@hit_ground = 0;
}""",
     "Resolves instantaneous ground plane collisions with energy-conserving restitution and friction skidding",
     json.dumps(["POP Source (Falling Rain / Hail)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_COLLIDING_PARTICLES)"]),
     "POP Source -> POP Wrangle -> POP Solver -> Null OUT."),

    # 6. POP Lifespan Age Alpha Fade & Particle Size Taper
    (176, "POP Lifespan Age Alpha Fade & Particle Size Taper", "Particles (POPs)", "pop_lifespan_fade",
     """float start_size = chf("initial_particle_pscale");
float peak_size = chf("peak_particle_pscale");
float fade_in_ratio = chf("fade_in_normalized");
float fade_out_ratio = chf("fade_out_normalized");""",
     """// Dynamic age-based curve shaping for particle scale, opacity, and luminescence
float norm_age = clamp(@age / max(0.001, @life), 0.0, 1.0);

// Bell curve envelope for pscale
float scale_factor;
if (norm_age < fade_in_ratio) {
    scale_factor = smooth(0.0, fade_in_ratio, norm_age);
} else if (norm_age > (1.0 - fade_out_ratio)) {
    scale_factor = 1.0 - smooth(1.0 - fade_out_ratio, 1.0, norm_age);
} else {
    scale_factor = 1.0;
}

f@pscale = lerp(start_size, peak_size, scale_factor);
f@Alpha = scale_factor;
@Cd = lerp(set(1.0, 0.9, 0.5), set(0.8, 0.1, 0.0), norm_age);""",
     "Modulates particle @pscale, @Alpha, and color temperature over its normalized lifespan curve",
     json.dumps(["POP Source with @life and @age attributes"]),
     json.dumps(["POP Solver", "Sprite SOP / Null SOP (OUT_AGED_PARTICLES)"]),
     "POP Source -> POP Wrangle -> POP Solver -> Sprite SOP."),

    # 7. POP Spark Burst Trail & Sub-frame Emitter Spawning
    (177, "POP Spark Burst Trail & Sub-frame Emitter Spawning", "Particles (POPs)", "pop_spark_burst",
     """float burst_speed = chf("explosive_speed");
float spread_angle = chf("cone_spread_degrees");
float jitter_amount = chf("velocity_jitter");""",
     """// Omnidirectional energetic spark ejection with cone-weighted distribution
if (@age < @TimeInc * 1.5) {
    vector dir = normalize(set(rand(@ptnum * 1.3).x - 0.5, rand(@ptnum * 4.7).y * 0.8 + 0.2, rand(@ptnum * 9.1).z - 0.5));
    float speed = burst_speed * (0.8 + 0.4 * rand(@ptnum * 12.3).x);
    @v = dir * speed;
    @Cd = set(1.0, 0.95, 0.7); // Bright incendiary white-hot core
} else {
    // Aerodynamic tailing
    @Cd = lerp(@Cd, set(0.9, 0.2, 0.05), @TimeInc * 5.0);
}""",
     "Spawns high-velocity explosive spark trajectories with realistic thermal cooling decay",
     json.dumps(["POP Source (Origin Detonation Point)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_SPARKS)"]),
     "Detonation Point -> POP Source -> POP Wrangle -> POP Solver."),

    # 8. POP Spiral Vortex Funnel & Tornado Updraft
    (178, "POP Spiral Vortex Funnel & Tornado Updraft", "Particles (POPs)", "pop_vortex_funnel",
     """float vortex_rate = chf("angular_spin_rate");
float updraft_accel = chf("vertical_updraft");
float funnel_flare = chf("funnel_flare_angle");
vector eye_center = chv("cyclone_eye_center");""",
     """// Rankine vortex core with strong vertical convection updraft
vector delta = @P - eye_center;
float r = length(set(delta.x, 0, delta.z));
float target_r = 0.5 + (@P.y * funnel_flare);

// Centripetal inward suction towards funnel wall
float radial_error = target_r - r;
vector radial_dir = normalize(set(delta.x, 0, delta.z));
vector inward_force = radial_dir * (radial_error * 8.0);

// Tangential spin velocity
vector spin_force = set(-delta.z, 0, delta.x) * (vortex_rate / max(0.5, r));

// Updraft acceleration
vector lift_force = set(0, updraft_accel, 0);

@v += (inward_force + spin_force + lift_force) * @TimeInc;""",
     "Constrains particle swarms inside a rotating atmospheric Rankine funnel with vertical convection",
     json.dumps(["POP Source (Ground Perimeter Ring)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_TORNADO_PARTICLES)"]),
     "POP Source -> POP Wrangle -> POP Solver -> Null OUT."),

    # 9. POP Electrostatic Coulomb Point Repulsion & Attraction
    (179, "POP Electrostatic Coulomb Point Repulsion & Attraction", "Particles (POPs)", "pop_coulomb_charge",
     """float charge_constant = chf("coulomb_constant_k");
float max_charge_radius = chf("electrostatic_range");""",
     """// Evaluates Coulomb's electrostatic law: F = k * (q1 * q2) / r^2
int near[] = pcfind(0, "P", @P, max_charge_radius, 16);
vector total_f = {0,0,0};
float q1 = f@charge;

foreach (int pt; near) {
    if (pt == @ptnum) continue;
    float q2 = point(0, "charge", pt);
    vector dir = @P - point(0, "P", pt);
    float r = length(dir);
    if (r > 0.01) {
        float force = charge_constant * (q1 * q2) / (r * r);
        total_f += normalize(dir) * force;
    }
}

@v += total_f * @TimeInc;
@Cd = (q1 > 0.0) ? set(1.0, 0.1, 0.1) : set(0.1, 0.3, 1.0); // Red positive, Blue negative""",
     "Simulates charged ionic particle swarms with mutual Coulomb attraction and repulsion dynamics",
     json.dumps(["POP Source with @charge attribute (+1.0 or -1.0)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_CHARGED_PARTICLES)"]),
     "POP Source -> POP Wrangle -> POP Solver -> Null OUT."),

    # 10. POP Surface Clinging & Normal Sliding
    (180, "POP Surface Clinging & Normal Sliding", "Particles (POPs)", "pop_surface_cling",
     """float stickiness = chf("surface_adhesion");
float gravity_slide = chf("downward_slide_rate");""",
     """// Snaps particles tangentially to secondary collision mesh surface
vector min_p, min_uvw;
int hit_prim = xyzdist(1, @P, min_p, min_uvw);
if (hit_prim != -1) {
    vector surf_n = primuv(1, "N", hit_prim, min_uvw);
    vector to_surf = min_p - @P;
    
    // Spring attraction to stick to geometry
    @P += to_surf * stickiness;
    
    // Slide down gravity along surface tangent
    vector grav = set(0, -gravity_slide, 0);
    vector normal_proj = surf_n * dot(grav, surf_n);
    vector slide_tangent = grav - normal_proj;
    @v = slide_tangent;
}""",
     "Attaches particle droplets to arbitrary polygonal surfaces with smooth gravity-driven normal sliding",
     json.dumps(["POP Source (Input 0)", "Surface Collision Mesh (Input 1)"]),
     json.dumps(["POP Solver", "Null SOP (OUT_SURFACE_DROPLETS)"]),
     "POP Source in Input 0, Collision Mesh in Input 1 -> POP Wrangle -> POP Solver.")
]
