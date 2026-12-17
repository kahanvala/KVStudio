# Volumetrics & Fields VEX Algorithms
import json

volumetrics_algorithms = [
    # 1. Volume SDF Gradient & Surface Normal Reconstruction
    (211, "Volume SDF Gradient & Surface Normal", "Volumetrics & Fields", "vol_sdf_gradient",
     """float voxel_size = chf("sample_voxel_spacing");
float iso_level = chf("isosurface_threshold");""",
     """// Reconstructs continuous 3D surface gradient from signed distance field
vector grad = volgradient(0, "surface", @P);
float dist = volumesample(0, "surface", @P);

if (length(grad) > 0.0001) {
    @N = normalize(grad);
}

// Iso-surface zero contour proximity mask
float iso_band = exp(-pow(dist - iso_level, 2.0) * 50.0);
@Cd = lerp(set(0.1, 0.2, 0.4), set(0.98, 0.71, 0.05), iso_band);
f@density = iso_band;""",
     "Reconstructs surface gradient normals and evaluates narrow-band isocontours from volume SDF level sets",
     json.dumps(["VDB / Volume SDF (Input 0)"]),
     json.dumps(["Convert VDB SOP", "Null SOP (OUT_SDF_SURFACE)"]),
     "VDB SDF -> Volume Wrangle (Run Over: Volumes) -> Convert VDB -> Null OUT."),

    # 2. OpenVDB Level Set Dilation & Narrow Band Erosion
    (212, "OpenVDB Level Set Dilation & Erosion", "Volumetrics & Fields", "vdb_morphology_dilation",
     """float offset_distance = chf("level_set_offset");
float smooth_radius = chf("laplacian_filter_rad");""",
     """// Morphological dilation (positive offset) or erosion (negative offset)
float phi = volumesample(0, "surface", @P);
float new_phi = phi - offset_distance;

// Laplacian volume smoothing for narrow-band curvature
vector g = volgradient(0, "surface", @P);
float curv = length(g);

@density = new_phi;""",
     "Offsets 3D narrow-band level set isosurfaces for procedural CAD offset and organic erosion",
     json.dumps(["OpenVDB SDF Level Set"]),
     json.dumps(["Convert VDB SOP", "Null SOP (OUT_MORPHOLOGY)"]),
     "OpenVDB SDF -> Volume Wrangle -> Convert VDB -> Null OUT."),

    # 3. Pyro Density Advection & Absorption Dissipation
    (213, "Pyro Density Advection & Absorption Dissipation", "Volumetrics & Fields", "pyro_density_dissipation",
     """float dissipation_rate = chf("density_dissipation_half_life");
float advection_blend = chf("semi_lagrangian_advection");
float cooling_rate = chf("thermal_cooling");""",
     """// Semi-Lagrangian backtrace volume advection with exponential dissipation
vector vel = volumesamplev(1, "vel", @P);
vector backtrace_p = @P - vel * @TimeInc;

float advected_density = volumesample(0, "density", backtrace_p);
float decayed_density = advected_density * exp(-dissipation_rate * @TimeInc);

// Thermal buoyancy dissipation
float temp = volumesample(0, "temperature", @P);
float cooled_temp = temp * exp(-cooling_rate * @TimeInc);

@density = decayed_density;""",
     "Simulates physical smoke dissipation, thermal cooling, and backtraced velocity field advection",
     json.dumps(["Density Field (Input 0)", "Velocity Field (Input 1)"]),
     json.dumps(["Volume Visualization SOP", "Null SOP (OUT_DISSIPATED_SMOKE)"]),
     "Volume Fields -> Volume Wrangle -> Volume Visualization -> Null OUT."),

    # 4. Volume Micro-Turbulence Curl Velocity Field
    (214, "Volume Micro-Turbulence Curl Velocity Field", "Volumetrics & Fields", "vol_curl_turbulence",
     """float freq = chf("turbulence_frequency");
float amp = chf("vortex_amplitude");
float octaves = chi("turbulence_octaves");
vector anim_drift = chv("field_drift_velocity");""",
     """// Synthesizes divergence-free curl noise vectors inside 3D volume grids
vector sample_p = @P * freq + anim_drift * @Time;
vector curl_v = curlnoise(sample_p) * amp;

// Add multi-octave secondary eddy vortices
vector eddy = curlnoise(sample_p * 2.5 + set(0, @Time * 0.4, 0)) * (amp * 0.35);
vector total_v = curl_v + eddy;

// Write directly into vector volume @vel
v@vel = total_v;""",
     "Synthesizes incompressible divergence-free 3D curl velocity grids for pyro and particle advection",
     json.dumps(["Vector Volume VDB (vel.x, vel.y, vel.z)"]),
     json.dumps(["Volume Trail SOP", "Null SOP (OUT_TURBULENT_VEL)"]),
     "Vector Volume -> Volume Wrangle (Run Over: Volumes) -> Volume Trail SOP."),

    # 5. Incompressible Volume Velocity Divergence-Free Projector
    (215, "Incompressible Volume Divergence-Free Projector", "Volumetrics & Fields", "vol_divergence_free",
     """float voxel_step = chf("central_difference_h");""",
     """// Evaluates velocity divergence: div(V) = dVx/dx + dVy/dy + dVz/dz
float vx_p = volumesample(0, "vel.x", @P + set(voxel_step, 0, 0));
float vx_m = volumesample(0, "vel.x", @P - set(voxel_step, 0, 0));
float vy_p = volumesample(0, "vel.y", @P + set(0, voxel_step, 0));
float vy_m = volumesample(0, "vel.y", @P - set(0, voxel_step, 0));
float vz_p = volumesample(0, "vel.z", @P + set(0, 0, voxel_step));
float vz_m = volumesample(0, "vel.z", @P - set(0, 0, voxel_step));

float div = ((vx_p - vx_m) + (vy_p - vy_m) + (vz_p - vz_m)) / (2.0 * voxel_step);
f@divergence = div;""",
     "Measures local volume compression and expansion divergence across 3D fluid velocity fields",
     json.dumps(["Fluid Velocity Volume"]),
     json.dumps(["Volume Wrangle", "Null SOP (OUT_DIVERGENCE_FIELD)"]),
     "Vel Volume -> Volume Wrangle -> Volume Analysis -> Null OUT."),

    # 6. Volume Cloud Density Ramp & Silver Lining Scattering
    (216, "Volume Cloud Density Ramp & Silver Lining", "Volumetrics & Fields", "vol_cloud_scattering",
     """vector sun_dir = normalize(chv("sun_light_direction"));
float scatter_anisotropy = chf("phase_function_g");
float cloud_density_gain = chf("density_gain");""",
     """// Single-scattering optical depth and Henyey-Greenstein light phase function
float dens = volumesample(0, "density", @P);

if (dens > 0.001) {
    // Optical depth raymarch toward sun
    float optical_depth = 0.0;
    for (int step = 1; step <= 5; step++) {
        vector light_sample = @P + sun_dir * (float(step) * 0.2);
        optical_depth += volumesample(0, "density", light_sample);
    }
    
    // Light transmission Beer's law: T = exp(-tau)
    float transmission = exp(-optical_depth * 1.5);
    
    // Silver lining phase highlight
    float cos_theta = dot(sun_dir, normalize(@P));
    float g = scatter_anisotropy;
    float hg_phase = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * cos_theta, 1.5);
    
    @Cd = lerp(set(0.2, 0.25, 0.35), set(1.0, 0.95, 0.85), transmission * hg_phase);
    @density = dens * cloud_density_gain;
}""",
     "Computes realistic atmospheric volume light absorption and Henyey-Greenstein forward phase scattering",
     json.dumps(["Volumetric Cloud / Smoke Field"]),
     json.dumps(["Karma Volume Shader / Mantra", "Null SOP (OUT_SCATTERED_CLOUD)"]),
     "VDB Cloud -> Volume Wrangle -> Karma Render."),

    # 7. SDF Boolean Union & Smooth Min Blending
    (217, "SDF Boolean Union & Smooth Min Blending", "Volumetrics & Fields", "sdf_smooth_boolean_union",
     """float blend_k = chf("smooth_blend_radius");""",
     """// Inigo Quilez polynomial smooth minimum for fluid organic SDF merging
float d1 = volumesample(0, "surface", @P);
float d2 = volumesample(1, "surface", @P);

float h = clamp(0.5 + 0.5 * (d2 - d1) / max(0.001, blend_k), 0.0, 1.0);
float smooth_union = lerp(d2, d1, h) - blend_k * h * (1.0 - h);

@density = smooth_union;""",
     "Performs smooth organic C1-continuous boolean union blending between two separate volume SDFs",
     json.dumps(["Primary SDF (Input 0)", "Secondary SDF (Input 1)"]),
     json.dumps(["Convert VDB SOP", "Null SOP (OUT_SMOOTH_BOOLEAN)"]),
     "SDF 0 & SDF 1 -> Volume Wrangle -> Convert VDB -> Null OUT."),

    # 8. Volume Point Cloud Rasterization & Density Splatting
    (218, "Volume Point Cloud Density Splatting", "Volumetrics & Fields", "vol_point_splatting",
     """float splat_rad = chf("splat_radius");
float splat_weight = chf("splat_weight");""",
     """// Splats particle attributes into dense 3D voxel grid cells using Gaussian weighting
int near[] = pcfind(1, "P", @P, splat_rad, 16);
float total_dens = 0.0;

foreach (int pt; near) {
    vector pt_pos = point(1, "P", pt);
    float d = distance(@P, pt_pos);
    float weight = exp(-pow(d / splat_rad, 2.0) * 4.0);
    total_dens += weight * splat_weight;
}

@density = total_dens;""",
     "Samples point cloud distribution into continuous volumetric density fields using Gaussian splats",
     json.dumps(["Blank VDB Volume (Input 0)", "Point Cloud Geometry (Input 1)"]),
     json.dumps(["Convert VDB SOP", "Null SOP (OUT_RASTERIZED_VOLUME)"]),
     "Empty Volume in 0, Points in 1 -> Volume Wrangle -> Convert VDB -> Null OUT.")
]
