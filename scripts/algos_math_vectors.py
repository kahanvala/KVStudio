# Math, Trigonometry, Camera & Vectors VEX Algorithms
import json

math_vectors_algorithms = [
    # 1. Quaternion Slerp Rotation Matrix (Math & Trigonometry)
    (231, "Quaternion Slerp Rotation & Interpolation", "Math & Trigonometry", "math_quat_slerp",
     """float blend_t = chf("interpolation_factor_t");
vector axis_a = normalize(chv("rotation_axis_a"));
float angle_a_deg = chf("angle_a_degrees");
vector axis_b = normalize(chv("rotation_axis_b"));
float angle_b_deg = chf("angle_b_degrees");""",
     """// Spherical Linear Interpolation (Slerp) between two orientation frames
vector4 q1 = quaternion(radians(angle_a_deg), axis_a);
vector4 q2 = quaternion(radians(angle_b_deg), axis_b);

// Slerp quaternion
vector4 q_result = slerp(q1, q2, blend_t);

// Apply rotated coordinate transformation to geometry
@P = qrotate(q_result, @P);
@N = normalize(qrotate(q_result, @N));
p@orient = q_result;""",
     "Computes constant angular velocity spherical interpolation (Slerp) between 3D rotational frames",
     json.dumps(["Input 3D Geometry"]),
     json.dumps(["Transform SOP", "Null SOP (OUT_SLERPED_MESH)"]),
     "Input Mesh -> Attribute Wrangle (Run Over: Points) -> Transform SOP -> Null OUT."),

    # 2. Barycentric Coordinates Interpolation on Triangle Faces (Math & Trigonometry)
    (232, "Barycentric Triangle Coordinate Interpolation", "Math & Trigonometry", "math_barycentric",
     """vector query_pos = chv("sample_point_position");""",
     """// Calculates non-orthogonal barycentric weights (u, v, w) across triangle primitives
int pts[] = primpoints(0, @primnum);
if (len(pts) >= 3) {
    vector a = point(0, "P", pts[0]);
    vector b = point(0, "P", pts[1]);
    vector c = point(0, "P", pts[2]);
    
    vector v0 = b - a, v1 = c - a, v2 = query_pos - a;
    float d00 = dot(v0, v0);
    float d01 = dot(v0, v1);
    float d11 = dot(v1, v1);
    float d20 = dot(v2, v0);
    float d21 = dot(v2, v1);
    
    float denom = d00 * d11 - d01 * d01;
    if (abs(denom) > 0.00001) {
        float v = (d11 * d20 - d01 * d21) / denom;
        float w = (d00 * d21 - d01 * d20) / denom;
        float u = 1.0 - v - w;
        
        v@barycentric = set(u, v, w);
        @Cd = set(clamp(u, 0.0, 1.0), clamp(v, 0.0, 1.0), clamp(w, 0.0, 1.0));
    }
}""",
     "Solves exact barycentric coordinates (u, v, w) for arbitrary 3D surface point interpolations",
     json.dumps(["Triangulated Mesh"]),
     json.dumps(["Attribute Wrangle", "Null SOP (OUT_BARYCENTRIC)"]),
     "Triangulated Mesh -> Attribute Wrangle (Run Over: Primitives) -> Null OUT."),

    # 3. Catmull-Rom Spline Derivative & Tangent Velocity (Math & Trigonometry)
    (233, "Catmull-Rom Spline Derivative & Tangent", "Math & Trigonometry", "math_catmull_rom",
     """float sample_t = chf("curve_param_t");""",
     """// Evaluates cubic Catmull-Rom hermite curve interpolation and velocity derivative
int np = npoints(0);
if (np >= 4) {
    int p1_idx = int(sample_t * float(np - 3)) + 1;
    float local_t = frac(sample_t * float(np - 3));
    
    vector p0 = point(0, "P", p1_idx - 1);
    vector p1 = point(0, "P", p1_idx);
    vector p2 = point(0, "P", p1_idx + 1);
    vector p3 = point(0, "P", p1_idx + 2);
    
    // Position on spline
    float t2 = local_t * local_t;
    float t3 = t2 * local_t;
    vector pos = 0.5 * ((2.0 * p1) +
                (-p0 + p2) * local_t +
                (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2 +
                (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3);
                
    // First derivative (tangent velocity)
    vector tangent = 0.5 * ((-p0 + p2) +
                     2.0 * (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * local_t +
                     3.0 * (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t2);
                     
    @P = pos;
    v@tangent = normalize(tangent);
}""",
     "Calculates C1 continuous position and first-order derivative velocity tangent vectors along spline control points",
     json.dumps(["Curve Control Points"]),
     json.dumps(["Carve SOP", "Null SOP (OUT_SPLINE_TANGENT)"]),
     "Control Points -> Attribute Wrangle -> Carve SOP -> Null OUT."),

    # 4. Ray-Sphere Geometric Intersection Test (Math & Trigonometry)
    (234, "Ray-Sphere Geometric Intersection Test", "Math & Trigonometry", "math_ray_sphere_intersect",
     """vector ray_origin = chv("ray_origin_p");
vector ray_dir = normalize(chv("ray_direction_v"));
vector sphere_center = chv("sphere_center_p");
float sphere_rad = chf("sphere_radius");""",
     """// Analytical quadratic solution for ray-sphere geometric intersection
vector oc = ray_origin - sphere_center;
float a = dot(ray_dir, ray_dir);
float b = 2.0 * dot(oc, ray_dir);
float c = dot(oc, oc) - (sphere_rad * sphere_rad);
float discriminant = b * b - 4.0 * a * c;

if (discriminant >= 0.0) {
    float t0 = (-b - sqrt(discriminant)) / (2.0 * a);
    float t1 = (-b + sqrt(discriminant)) / (2.0 * a);
    float t_hit = (t0 > 0.0) ? t0 : t1;
    
    if (t_hit > 0.0) {
        vector hit_p = ray_origin + ray_dir * t_hit;
        vector hit_nrm = normalize(hit_p - sphere_center);
        i@has_hit = 1;
        v@hit_pos = hit_p;
        v@hit_normal = hit_nrm;
        @Cd = set(0.1, 0.9, 0.3);
    }
} else {
    i@has_hit = 0;
    @Cd = set(0.8, 0.1, 0.1);
}""",
     "Solves analytical closed-form quadratic ray-sphere intersections with surface normal extraction",
     json.dumps(["Ray Direction Guides"]),
     json.dumps(["Null SOP (OUT_RAY_INTERSECTIONS)"]),
     "Ray Vector -> Attribute Wrangle -> Null OUT."),

    # 5. Camera Frustum Culling & Depth Z-Buffer (Camera & Vectors)
    (235, "Camera Frustum Culling & Depth Z-Buffer", "Camera & Vectors", "cam_frustum_culling",
     """string cam_path = chs("camera_object_path");
float clip_near = chf("near_clipping_plane");
float clip_far = chf("far_clipping_plane");
float frustum_padding = chf("frustum_safety_padding");""",
     """// Project 3D points into camera NDC (Normalized Device Coordinates) space
vector ndc = toNDC(cam_path, @P);

// Check if point lies within normalized [0, 1] screen bounds
int in_x = (ndc.x >= -frustum_padding && ndc.x <= (1.0 + frustum_padding));
int in_y = (ndc.y >= -frustum_padding && ndc.y <= (1.0 + frustum_padding));
int in_z = (ndc.z <= -clip_near && ndc.z >= -clip_far);

if (in_x && in_y && in_z) {
    i@in_frustum = 1;
    // Normalized linear camera depth
    float depth = clamp((-ndc.z - clip_near) / (clip_far - clip_near), 0.0, 1.0);
    f@cam_depth = depth;
    @Cd = set(depth, 1.0 - depth, 0.2);
} else {
    i@in_frustum = 0;
    // Culled away for render optimization
    removepoint(0, @ptnum);
}""",
     "Culls out-of-frame vertices outside camera viewing frustum and computes linear depth Z-buffers",
     json.dumps(["High-Res Environment Mesh", "Camera Object (e.g. /cam1)"]),
     json.dumps(["Blast SOP (Keep @in_frustum=1)", "Null SOP (OUT_CULLED_GEO)"]),
     "Mesh -> Attribute Wrangle (Run Over: Points) -> Blast SOP -> Null OUT."),

    # 6. Screen Space UV Projection & Perspective Divide (Camera & Vectors)
    (236, "Screen Space UV Projection & Perspective Divide", "Camera & Vectors", "cam_screenspace_uv",
     """string cam_name = chs("camera_path");
float overscan = chf("camera_overscan");""",
     """// Maps 3D world geometry into camera filmback screen UVs for matte projection
vector ndc = toNDC(cam_name, @P);
vector screen_uv = set(ndc.x * (1.0 + overscan), ndc.y * (1.0 + overscan), 0.0);

v@uv = screen_uv;
// Visualizing screen coordinates
@Cd = set(screen_uv.x, screen_uv.y, 0.5);""",
     "Projects 2D screen UV coordinates from camera point-of-view for camera mapping and matte projection",
     json.dumps(["Geometry with Camera Transform"]),
     json.dumps(["Texture SOP", "Null SOP (OUT_PROJECTED_UVS)"]),
     "Geometry -> Attribute Wrangle (Run Over: Points) -> Texture SOP -> Null OUT."),

    # 7. Vector Reflection & Fresnel Schlick Approximation (Camera & Vectors)
    (237, "Vector Reflection & Fresnel Schlick Approximation", "Camera & Vectors", "cam_fresnel_reflection",
     """vector eye_pos = chv("camera_world_pos");
float f0_reflectance = chf("base_reflectance_f0");
float fresnel_exponent = chf("schlick_exponent");""",
     """// Evaluates physical view direction, specular reflection vector, and Schlick Fresnel
vector view_dir = normalize(@P - eye_pos);
vector n = normalize(@N);

// Analytical reflection: R = V - 2 * (V . N) * N
vector reflect_v = view_dir - 2.0 * dot(view_dir, n) * n;
v@reflect = normalize(reflect_v);

// Schlick's approximation: R(theta) = F0 + (1 - F0) * (1 - cos(theta))^5
float cos_theta = clamp(-dot(view_dir, n), 0.0, 1.0);
float fresnel = f0_reflectance + (1.0 - f0_reflectance) * pow(1.0 - cos_theta, fresnel_exponent);

f@fresnel = fresnel;
@Cd = lerp(set(0.05, 0.08, 0.12), set(1.0, 1.0, 1.0), fresnel);""",
     "Calculates physical reflection vectors and Schlick Fresnel glazing reflectivity from camera viewpoint",
     json.dumps(["Render Mesh with @N"]),
     json.dumps(["Null SOP (OUT_FRESNEL_MASK)"]),
     "Mesh with @N -> Attribute Wrangle (Run Over: Points) -> Null OUT."),

    # 8. Look-At Heading Matrix & Pitch/Yaw Solver (Camera & Vectors)
    (238, "Look-At Heading Matrix & Pitch/Yaw Solver", "Camera & Vectors", "cam_lookat_heading",
     """vector target_pos = chv("lookat_target_position");
vector world_up = set(0, 1, 0);""",
     """// Constructs full 3x3 Look-At orientation matrix targeting an animated point
vector forward = normalize(target_pos - @P);
vector right = normalize(cross(forward, world_up));
vector up = cross(right, forward);

matrix3 m = matrix3(right, up, -forward);
p@orient = quaternion(m);

// Compute Euler yaw and pitch angles in degrees
float yaw_deg = degrees(atan2(forward.x, forward.z));
float pitch_deg = degrees(asin(clamp(forward.y, -1.0, 1.0)));

f@yaw = yaw_deg;
f@pitch = pitch_deg;""",
     "Solves 3D Look-At rotation matrices, quaternions, and Euler pitch/yaw tracking angles",
     json.dumps(["Observer / Turret / Camera Points"]),
     json.dumps(["Copy to Points SOP", "Null SOP (OUT_ALIGNED_HEADINGS)"]),
     "Observer Points -> Attribute Wrangle (Run Over: Points) -> Copy to Points SOP.")
]
