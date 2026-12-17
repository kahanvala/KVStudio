# Dynamics (DOPs) VEX Algorithms
import json

dynamics_dops_algorithms = [
    # 1. RBD Bullet Glue Constraint Breakage & Threshold Strain
    (191, "RBD Bullet Glue Constraint Breakage", "Dynamics (DOPs)", "rbd_glue_breakage",
     """float break_thresh = chf("glue_half_life_threshold");
float impulse_scale = chf("impact_force_scale");""",
     """// Iterates over constraint geometry network to break overstrained bonds
float force = length(v@force);
float torque = length(v@torque);
float total_stress = force + torque * 0.5;

if (total_stress > break_thresh) {
    // Break constraint by removing primitive bond
    removeprim(0, @primnum, 1);
} else {
    // Progressive micro-fracture fatigue weakening
    f@strength *= 0.98;
    float ratio = clamp(f@strength / break_thresh, 0.0, 1.0);
    @Cd = lerp(set(1.0, 0.1, 0.0), set(0.1, 0.8, 0.2), ratio);
}""",
     "Evaluates impact impulses and dynamic torque across RBD Bullet glue networks to shatter bonds dynamically",
     json.dumps(["RBD Constraint Network (Glue SOP)"]),
     json.dumps(["DOP Network (Bullet Solver)", "Null SOP (OUT_FRACTURED_CONSTRAINTS)"]),
     "Glue Constraints -> Geometry Wrangle (in DOP) -> Bullet Solver -> Null OUT."),

    # 2. Vellum Cloth Tear & Structural Seam Rupture
    (192, "Vellum Cloth Tear & Structural Seam Rupture", "Dynamics (DOPs)", "vellum_cloth_tear",
     """float tear_stretch_thresh = chf("stretch_strain_limit");
float tear_rate = chf("propagation_speed");""",
     """// Inspects distance and stretch constraints to tear cloth meshes dynamically
float restlength = f@restlength;
int pts[] = primpoints(0, @primnum);
if (len(pts) >= 2) {
    vector p0 = point(1, "P", pts[0]);
    vector p1 = point(1, "P", pts[1]);
    float cur_length = distance(p0, p1);
    float strain = (cur_length - restlength) / max(0.001, restlength);
    
    if (strain > tear_stretch_thresh) {
        removeprim(0, @primnum, 1);
        setpointattrib(1, "weld", pts[0], -1);
        setpointattrib(1, "weld", pts[1], -1);
    }
}""",
     "Measures tensile stretch strain across Vellum cloth primitives and tears fabric seams at elastic limits",
     json.dumps(["Vellum Constraint Network", "Vellum Geometry"]),
     json.dumps(["Vellum Solver", "Null SOP (OUT_TORN_CLOTH)"]),
     "Vellum Constraints -> Geometry Wrangle -> Vellum Solver -> Null OUT."),

    # 3. FLIP Fluid Surface Tension & Curvature Force
    (193, "FLIP Fluid Surface Tension & Curvature Force", "Dynamics (DOPs)", "flip_surface_tension",
     """float tension_coeff = chf("surface_tension_gamma");
float kernel_radius = chf("particle_smoothing_radius");""",
     """// SPH surface tension force acting along fluid interface normal
int near[] = pcfind(0, "P", @P, kernel_radius, 32);
vector center_mass = {0,0,0};
int count = 0;

foreach (int pt; near) {
    center_mass += point(0, "P", pt);
    count++;
}

if (count > 0) {
    center_mass /= float(count);
    vector inward = center_mass - @P;
    float dist = length(inward);
    if (dist > 0.001) {
        // Surface particles have off-center neighbor mass
        vector surf_force = normalize(inward) * (dist * tension_coeff);
        @v += surf_force * @TimeInc;
    }
}""",
     "Computes SPH fluid curvature and interfacial surface tension forces to coalesce droplets",
     json.dumps(["FLIP Fluid Particles (Input 0)"]),
     json.dumps(["FLIP Solver", "Null SOP (OUT_COALESCED_FLUID)"]),
     "FLIP Particles -> Geometry Wrangle (in DOP) -> FLIP Solver -> Particle Fluid Surface."),

    # 4. Pyro Combustion Heat Ignition & Temperature Threshold
    (194, "Pyro Combustion Heat Ignition", "Dynamics (DOPs)", "pyro_combustion_ignition",
     """float ignition_temp = chf("ignition_threshold_k");
float burn_rate = chf("fuel_consumption_rate");
float heat_output = chf("combustion_heat_yield");""",
     """// Evaluates combustion equation: Fuel + Oxygen + Heat -> Temperature + Burn
float temp = f@temperature;
float fuel = f@fuel;

if (temp > ignition_temp && fuel > 0.0) {
    float consumed = min(fuel, burn_rate * @TimeInc);
    f@fuel -= consumed;
    f@temperature += consumed * heat_output;
    f@burn = consumed;
    
    // Emit outward expansion pressure and hot buoyant velocity
    @v.y += consumed * 5.0;
    @Cd = set(1.0, 0.7, 0.1); // Incandescent flame color
} else {
    f@burn = 0.0;
}""",
     "Triggers exothermic chemical combustion, fuel depletion, and buoyant thermal velocity for Pyro simulations",
     json.dumps(["Pyro Emitter Volume / Particles"]),
     json.dumps(["Pyro Solver", "Null SOP (OUT_COMBUSTION_FIELDS)"]),
     "Pyro Source -> Volume Wrangle / Geometry Wrangle -> Pyro Solver."),

    # 5. Soft-Body FEM Pressure Volume Conservation & Inflation
    (195, "Soft-Body FEM Pressure Volume Conservation", "Dynamics (DOPs)", "fem_pressure_inflation",
     """float target_pressure = chf("internal_gas_pressure");
float overpressure_burst = chf("burst_limit");""",
     """// Calculates tetrahedral volume conservation and internal pneumatic inflation pressure
vector n = normalize(@N);
float cur_pressure = f@pressure;

if (cur_pressure > overpressure_burst) {
    // Rupture membrane
    i@ruptured = 1;
    @Cd = set(1.0, 0.0, 0.0);
} else {
    // Normal inflation displacement
    vector push = n * (target_pressure * 0.01);
    @P += push;
    @v += push * 20.0;
}""",
     "Calculates internal pneumatic pressure and elastic restoring forces for soft-body balloon simulations",
     json.dumps(["Closed Manifold Solid Mesh"]),
     json.dumps(["FEM Solid Solver / Vellum Pressure", "Null SOP (OUT_INFLATED_MESH)"]),
     "Solid Mesh -> Geometry Wrangle -> Vellum Solver -> Null OUT."),

    # 6. Wire Solver Twist & Bending Elastic Restoration
    (196, "Wire Solver Twist & Bending Elastic Restoration", "Dynamics (DOPs)", "wire_elastic_restoration",
     """float bend_stiffness = chf("elastic_bend_k");
float twist_stiffness = chf("torsional_twist_k");""",
     """// Rod theory Cosserat centerline curvature and torsion strain restoration
int p_prev = @ptnum - 1;
int p_next = @ptnum + 1;

if (p_prev >= 0 && p_next < npoints(0)) {
    vector p0 = point(0, "P", p_prev);
    vector p1 = @P;
    vector p2 = point(0, "P", p_next);
    
    vector seg_a = normalize(p1 - p0);
    vector seg_b = normalize(p2 - p1);
    
    // Curvature vector
    vector bend_vec = seg_b - seg_a;
    @v -= bend_vec * bend_stiffness * @TimeInc;
}""",
     "Implements Cosserat rod elastic bending and torsional damping for flexible cable and tentacle simulations",
     json.dumps(["Polyline Curve with CurveU"]),
     json.dumps(["Wire Solver / Vellum Hair", "Null SOP (OUT_STABILIZED_WIRE)"]),
     "Curve -> Geometry Wrangle -> Wire Solver -> Null OUT."),

    # 7. Rigid Body Dynamic Plastic Impact Deformation
    (197, "Rigid Body Dynamic Plastic Impact Deformation", "Dynamics (DOPs)", "rbd_plastic_impact_dent",
     """float yield_stress = chf("yield_stress_limit");
float hardening_rate = chf("strain_hardening");""",
     """// Permanent plastic dent deformation upon exceeding dynamic yield stress
float impact_mag = length(v@impact_force);

if (impact_mag > yield_stress) {
    float plastic_strain = (impact_mag - yield_stress) * 0.002;
    vector impact_n = normalize(v@impact_normal);
    
    // Permanent plastic positional indentation
    @P -= impact_n * plastic_strain;
    f@plastic_damage += plastic_strain;
    @Cd = lerp(set(0.6, 0.6, 0.6), set(0.2, 0.2, 0.25), clamp(f@plastic_damage * 10.0, 0.0, 1.0));
}""",
     "Applies permanent metal crumple dents and plastic deformation to rigid bodies during high-velocity impacts",
     json.dumps(["Deformable Surface Mesh on RBD"]),
     json.dumps(["DOP Network", "Null SOP (OUT_DENTED_BODY)"]),
     "RBD Geometry -> Geometry Wrangle -> Bullet Solver -> Null OUT."),

    # 8. DOP Active / Passive State Trigger from Velocity Impulses
    (198, "DOP Active / Passive State Trigger", "Dynamics (DOPs)", "dop_active_trigger",
     """float trigger_speed = chf("activation_speed_threshold");
float proximity_dist = chf("trigger_proximity_radius");
vector trigger_p = chv("activator_center_pos");""",
     """// Switches dormant passive bodies into fully active dynamic simulation pieces
if (i@active == 0) {
    float d = distance(@P, trigger_p);
    float v_mag = length(@v);
    
    if (d < proximity_dist || v_mag > trigger_speed) {
        i@active = 1;
        @Cd = set(1.0, 0.85, 0.05); // Active yellow
    } else {
        @Cd = set(0.25, 0.25, 0.25); // Sleeping gray
    }
}""",
     "Dynamically awakens asleep passive RBD objects based on projectile proximity and kinetic velocity shocks",
     json.dumps(["Packed RBD Geometry (with i@active)"]),
     json.dumps(["Bullet Solver", "Null SOP (OUT_TRIGGERED_RBD)"]),
     "Packed Geometry -> Geometry Wrangle (Run Over: Points) -> Bullet Solver."),

    # 9. Vellum Hair Groom Wind Damping & Tip Flutter
    (199, "Vellum Hair Groom Wind Damping & Tip Flutter", "Dynamics (DOPs)", "vellum_hair_flutter",
     """float flutter_freq = chf("tip_flutter_frequency");
float flutter_amp = chf("flutter_amplitude");
float root_stiffness = chf("root_lock_distance");""",
     """// Aerodynamic flutter on hair/fur strands modulated along curve length
float u = f@curveu;
if (u > root_stiffness) {
    float tip_factor = (u - root_stiffness) / (1.0 - root_stiffness);
    vector flutter = curlnoise(@P * 4.0 + set(0, @Time * flutter_freq, 0)) * (flutter_amp * tip_factor);
    @v += flutter;
}""",
     "Synthesizes natural aerodynamic tip flutter and turbulent lift across Vellum dynamic hair guide curves",
     json.dumps(["Vellum Hair Guide Curves"]),
     json.dumps(["Vellum Solver", "Null SOP (OUT_DYNAMIC_HAIR)"]),
     "Hair Guides -> Geometry Wrangle -> Vellum Solver -> Hair Generate SOP."),

    # 10. Granular Sand Angle of Repose & Internal Friction
    (200, "Granular Sand Angle of Repose & Internal Friction", "Dynamics (DOPs)", "granular_sand_friction",
     """float repose_angle_deg = chf("angle_of_repose");
float cohesion_strength = chf("moist_sand_cohesion");""",
     """// Mohr-Coulomb yield criterion for granular flow stopping criteria
float tan_phi = tan(radians(repose_angle_deg));
vector v_tangent = @v - @N * dot(@v, @N);
float normal_pressure = max(0.0, -dot(@v, @N));

float max_shear = normal_pressure * tan_phi + cohesion_strength;
if (length(v_tangent) < max_shear) {
    // Grain locks into static equilibrium
    @v = {0, 0, 0};
    @Cd = set(0.9, 0.8, 0.55); // Sand dune tone
}""",
     "Simulates dry and wet granular sand avalanche halting based on the physical Mohr-Coulomb angle of repose",
     json.dumps(["Granular POP / Grain Particles"]),
     json.dumps(["POP Grain Solver", "Null SOP (OUT_SETTLED_SAND)"]),
     "Grain Source -> POP Wrangle -> POP Grain Solver -> Null OUT.")
]
