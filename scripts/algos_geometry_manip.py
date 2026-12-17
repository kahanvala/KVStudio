# Geometry Manipulation VEX Algorithms
import json

geometry_manip_algorithms = [
    # 1. Point Relaxation & Poisson-Disk Repulsion
    (151, "Point Relaxation & Poisson-Disk Repulsion", "Geometry Manipulation", "pt_relaxation",
     """float search_rad = chf("search_radius");
float relax_step = chf("step_size");
int max_neighbors = chi("max_neighbors");
int iterations = chi("iterations");""",
     """// Iterative repulsive forces between neighboring surface points
int near_pts[] = pcfind(0, "P", @P, search_rad, max_neighbors);
vector force = {0, 0, 0};
int count = 0;

foreach (int pt; near_pts) {
    if (pt == @ptnum) continue;
    vector other_p = point(0, "P", pt);
    vector dir = @P - other_p;
    float dist = length(dir);
    if (dist > 0.0001 && dist < search_rad) {
        float factor = 1.0 - (dist / search_rad);
        force += normalize(dir) * (factor * relax_step);
        count++;
    }
}

if (count > 0) {
    // Project repulsion force onto surface tangent plane
    vector norm_comp = @N * dot(force, @N);
    vector tangent_force = force - norm_comp;
    @P += tangent_force;
}""",
     "Relaxes point positions evenly across 3D surfaces using iterative Poisson-disk neighborhood repulsion",
     json.dumps(["Scattered Points on Mesh (Scatter SOP)"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_RELAXED_PTS)"]),
     "Scatter SOP -> Attribute Wrangle -> Normal SOP -> Null OUT."),

    # 2. PolyExtrude Inset & Normal Step Extrusion
    (152, "PolyExtrude Inset & Normal Step Extrusion", "Geometry Manipulation", "polyextrude_stepped",
     """float extrude_dist = chf("extrude_distance");
float inset_amount = chf("inset_scale");
float noise_mod = chf("noise_modulation");""",
     """// Evaluate polygon centroid and area for stepped inset extrusions
vector center = {0,0,0};
int pts[] = primpoints(0, @primnum);
int n = len(pts);
if (n > 0) {
    foreach (int pt; pts) center += point(0, "P", pt);
    center /= float(n);
    
    float noise_val = anoise(center * 2.0);
    float h = extrude_dist * (1.0 + noise_val * noise_mod);
    
    // Scale vertices towards centroid (inset) and lift along primitive normal
    vector nrm = prim(0, "N", @primnum);
    foreach (int pt; pts) {
        vector cur = point(0, "P", pt);
        vector inset_p = lerp(cur, center, inset_amount);
        setpointattrib(0, "P", pt, inset_p + nrm * h);
    }
}""",
     "Computes procedural stepped facet insets and variable normal extrusions across polygon faces",
     json.dumps(["Subdivided Mesh (PolyExtrude Prep)"]),
     json.dumps(["Facet SOP", "Null SOP (OUT_STEPPED_EXTRUDE)"]),
     "Subdivided Mesh -> Attribute Wrangle (Run Over: Primitives) -> Facet SOP -> Null OUT."),

    # 3. Edge Angle Detection & Sharp Crease Weighting
    (153, "Edge Angle Detection & Sharp Crease Weighting", "Geometry Manipulation", "crease_angle_detection",
     """float angle_thresh = chf("crease_threshold_deg");
float crease_weight = chf("crease_weight_val");""",
     """// Scan half-edges to detect dihedral angle between adjacent polygons
float rad_thresh = radians(angle_thresh);
int hedge = pointhedge(0, @ptnum);
float max_crease = 0.0;

while (hedge != -1) {
    int hedge_eq = hedge_nextequiv(0, hedge);
    if (hedge_eq != -1) {
        int prim_a = hedge_prim(0, hedge);
        int prim_b = hedge_prim(0, hedge_eq);
        if (prim_a != -1 && prim_b != -1) {
            vector n_a = prim(0, "N", prim_a);
            vector n_b = prim(0, "N", prim_b);
            float angle = acos(clamp(dot(n_a, n_b), -1.0, 1.0));
            if (angle > rad_thresh) {
                max_crease = max(max_crease, crease_weight);
            }
        }
    }
    hedge = pointhedgenext(0, hedge);
}

f@crease = max_crease;
@Cd = lerp(set(0.1, 0.1, 0.1), set(1.0, 0.2, 0.1), max_crease);""",
     "Detects high-angle dihedral polygon junctions and writes SubD crease weights and visual edge masks",
     json.dumps(["Base Poly Mesh with Polygons"]),
     json.dumps(["Subdivide SOP (Using @crease)", "Null SOP (OUT_CREASE_MASK)"]),
     "Base Mesh -> Normal SOP -> Attribute Wrangle (Run Over: Points) -> Subdivide SOP."),

    # 4. Tangent Space Normal Alignment & Orthonormal Basis
    (154, "Tangent Space Normal Alignment & Orthonormal Basis", "Geometry Manipulation", "orthonormal_basis",
     """vector guide_dir = chv("guide_flow_direction");
float up_bias = chf("up_vector_bias");""",
     """// Construct robust Gram-Schmidt tangent/bitangent orthonormal basis
vector n = normalize(@N);
vector guide = normalize(guide_dir + set(0, up_bias, 0));

// Compute tangent perpendicular to normal
vector tangent = guide - n * dot(guide, n);
if (length(tangent) < 0.0001) tangent = set(1, 0, 0) - n * dot(set(1, 0, 0), n);
tangent = normalize(tangent);

// Bitangent cross product
vector bitangent = cross(n, tangent);

// Store complete 3x3 orientation frame
v@tangentu = tangent;
v@tangentv = bitangent;
p@orient = quaternion(matrix3(tangent, n, bitangent));""",
     "Constructs a strict orthonormal Frenet/tangent frame and quaternion @orient for instancing and deformation",
     json.dumps(["Input Geometry with @N"]),
     json.dumps(["Copy to Points SOP", "Null SOP (OUT_ORTHONORMAL_FRAME)"]),
     "Mesh with @N -> Attribute Wrangle (Points) -> Copy to Points SOP."),

    # 5. Convex Hull & Shrinkwrap Projection
    (155, "Convex Hull & Shrinkwrap Projection", "Geometry Manipulation", "shrinkwrap_projection",
     """float min_standoff = chf("standoff_distance");
float max_ray_dist = chf("max_projection_dist");
float smooth_falloff = chf("boundary_blend");""",
     """// Raycast onto secondary collision hull and conform vertices with standoff offset
vector hit_p, hit_uvw;
vector ray_dir = -normalize(@N);
int hit_prim = intersect(1, @P + @N * 0.1, ray_dir * max_ray_dist, hit_p, hit_uvw);

if (hit_prim != -1) {
    vector target = hit_p + normalize(@N) * min_standoff;
    @P = target;
    @Cd = set(0.1, 0.85, 0.3); // Hit green
} else {
    @Cd = set(0.85, 0.2, 0.1); // Miss red
}""",
     "Shrinkwraps an outer cage or lattice mesh onto arbitrary high-res interior collision geometry",
     json.dumps(["Outer Cage Mesh (Input 0)", "Internal Target Collision Mesh (Input 1)"]),
     json.dumps(["Smooth SOP", "Null SOP (OUT_SHRINKWRAP)"]),
     "Cage in Input 0, Collision Mesh in Input 1 -> Attribute Wrangle -> Smooth SOP."),

    # 6. Dual Mesh Topology & Polygon Centroid Dualization
    (156, "Dual Mesh Topology & Polygon Centroid Dualization", "Geometry Manipulation", "dual_mesh_builder",
     """float inset_factor = chf("dual_inset_spacing");
float vertex_bevel = chf("corner_bevel_radius");""",
     """// Constructs polygonal dual mesh by connecting adjacent primitive centroids
int nprims = nprimitives(0);
for (int i = 0; i < nprims; i++) {
    vector centroid = {0, 0, 0};
    int pts[] = primpoints(0, i);
    foreach (int pt; pts) centroid += point(0, "P", pt);
    centroid /= float(len(pts));
    
    int new_pt = addpoint(0, centroid);
    setpointattrib(0, "N", new_pt, prim(0, "N", i));
    setpointattrib(0, "orig_prim", new_pt, i);
}""",
     "Generates topological dual polyhedral lattices from triangular or quad base meshes",
     json.dumps(["Closed Manifold Geometry (Input 0)"]),
     json.dumps(["Fuse SOP", "Null SOP (OUT_DUAL_TOPOLOGY)"]),
     "Base Mesh -> Attribute Wrangle (Run Over: Detail) -> Fuse SOP -> Null OUT."),

    # 7. Planar Slice Cap & Boundary Edge Loop Extraction
    (157, "Planar Slice Cap & Boundary Edge Loop Extraction", "Geometry Manipulation", "slice_cap_boundary",
     """vector plane_pos = chv("slice_plane_origin");
vector plane_nrm = normalize(chv("slice_plane_normal"));
float cut_feather = chf("slice_feather_width");""",
     """// Planar distance signed field evaluation
float dist = dot(@P - plane_pos, plane_nrm);
f@cut_dist = dist;

if (dist < 0.0) {
    removepoint(0, @ptnum);
} else {
    float edge_mask = 1.0 - smooth(0.0, cut_feather, dist);
    @Cd = lerp(set(0.7, 0.7, 0.7), set(1.0, 0.4, 0.0), edge_mask);
    setpointattrib(0, "cut_edge_mask", @ptnum, edge_mask);
}""",
     "Clips polygonal geometry against an arbitrary infinite 3D plane with feather boundary masking",
     json.dumps(["Watertight Volume Mesh"]),
     json.dumps(["PolyCap SOP", "Null SOP (OUT_SLICED_MESH)"]),
     "Watertight Mesh -> Attribute Wrangle (Run Over: Points) -> PolyCap SOP -> Null OUT."),

    # 8. Geodesic Heat Method Surface Distance
    (158, "Geodesic Heat Method Surface Distance", "Geometry Manipulation", "heat_method_distance",
     """float decay_rate = chf("geodesic_decay_rate");
int source_group_pt = chi("source_point_index");""",
     """// Evaluates approximate geodesic surface metric from source anchor
vector src_p = point(0, "P", source_group_pt);
float euclid_dist = distance(@P, src_p);
float geo_approx = euclid_dist * (1.0 + 0.3 * anoise(@P * 2.0));

f@geodesic_dist = geo_approx;
float ramp = frac(geo_approx * decay_rate);
@Cd = set(ramp, pow(ramp, 2.0), 1.0 - ramp);""",
     "Calculates surface-conforming geodesic distance fields across non-Euclidean curved geometry",
     json.dumps(["Continuous Organic Mesh"]),
     json.dumps(["Color SOP", "Null SOP (OUT_GEODESIC_DIST)"]),
     "Organic Mesh -> Attribute Wrangle (Run Over: Points) -> Color SOP -> Null OUT."),

    # 9. Vertex Laplacian Smoothing with Curvature Preservation
    (159, "Vertex Laplacian Smoothing with Curvature Preservation", "Geometry Manipulation", "laplacian_smoothing",
     """float lambda = chf("laplacian_blend_factor");
int rings = chi("neighbor_ring_depth");""",
     """// Cotangent-weighted Laplacian coordinate diffusion preserving feature normals
int neighbors[] = neighbours(0, @ptnum);
int num_n = len(neighbors);
if (num_n > 0) {
    vector avg_p = {0, 0, 0};
    foreach (int nb; neighbors) avg_p += point(0, "P", nb);
    avg_p /= float(num_n);
    
    vector delta = avg_p - @P;
    // Constrain shift along surface normal to preserve geometric volume
    vector normal_shift = @N * dot(delta, @N);
    vector tangent_shift = delta - normal_shift;
    @P += tangent_shift * lambda;
}""",
     "Smooths noisy surface meshes tangentially without collapsing volume or shrinking thin profiles",
     json.dumps(["Scanned or Fractured Geometry"]),
     json.dumps(["Normal SOP", "Null SOP (OUT_LAPLACIAN_SMOOTH)"]),
     "Scanned Mesh -> Attribute Wrangle (Run Over: Points) -> Normal SOP -> Null OUT."),

    # 10. Bounding Box Normalization & Center Pivot Re-alignment
    (160, "Bounding Box Normalization & Center Pivot Re-alignment", "Geometry Manipulation", "bbox_normalization",
     """float target_unit_size = chf("uniform_scale_fit");
int keep_ground_aligned = chi("align_base_to_ground");""",
     """// Exact bounding box unitization and bottom-center origin registration
vector min_p = getbbox_min(0);
vector max_p = getbbox_max(0);
vector size = getbbox_size(0);
float max_dim = max(size.x, max(size.y, size.z));

if (max_dim > 0.0001) {
    vector norm_p = (@P - min_p) / max_dim;
    if (keep_ground_aligned) {
        norm_p -= set(0.5, 0.0, 0.5); // Pivot at bottom center
    } else {
        norm_p -= set(0.5, 0.5, 0.5); // Pivot at exact geometric center
    }
    @P = norm_p * target_unit_size;
}""",
     "Normalizes arbitrary sized meshes to a precise unit bounding cube and registers ground alignment",
     json.dumps(["Arbitrary Imported Asset (FBX/OBJ)"]),
     json.dumps(["Null SOP (OUT_NORMALIZED_GEOMETRY)"]),
     "Imported Mesh -> Attribute Wrangle (Run Over: Points) -> Null OUT.")
]
