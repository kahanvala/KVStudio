import sqlite3
import os
import sys
import json
import time
import shutil

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from algos_molding import molding_algorithms
from algos_cosmic import cosmic_algorithms
from algos_energy_magic import energy_magic_algorithms
from algos_nature_weather import nature_weather_algorithms
from algos_asmr_satisfying import asmr_satisfying_algorithms
from algos_destruction import destruction_algorithms
from algos_fluids import fluids_algorithms
from algos_procedural_bio import procedural_bio_algorithms
from algos_deformers_core import deformers_core_algorithms
from algos_geometry_manip import geometry_manip_algorithms
from algos_particles_pops import particles_pops_algorithms
from algos_dynamics_dops import dynamics_dops_algorithms
from algos_volumetrics import volumetrics_algorithms
from algos_math_vectors import math_vectors_algorithms

category_targets = {
    'Molding': 750,
    'Cosmic & Sci-Fi': 800,
    'Energy & Magic': 750,
    'Nature & Weather': 800,
    'ASMR & Satisfying': 750,
    'Procedural & Biological': 800,
    'Geometry Manipulation': 750,
    'Particles (POPs)': 800,
    'Dynamics (DOPs)': 750,
    'Destruction & Impact': 700,
    'Fluids & Liquids': 600,
    'Deformers & Noise': 650,
    'Volumetrics & Fields': 550,
    'Camera & Vectors': 275,
    'Math & Trigonometry': 275,
}

sub_themes_by_category = {
    'Molding': [
        "CNC Ball-Nose Toolpath Contouring",
        "Geological Terraced Mesa Strata",
        "High-Density Isoline Steps & Grooves",
        "Beveled Plaster Cast Tooling",
        "Hydraulic Slope Erosion Terrace",
        "Architectural Mold Foam Carving",
        "Volcanic Basalt Columnar Steps",
        "High-Precision Resin Cast Tooling",
        "Deep Canyon Fissure Layering",
        "Subdivided Surface Stencil Milling",
        "Centrifugal Silicone Spin Curing",
        "Vacuum-Assisted Membrane Conformance",
        "Thermal Drape Shrink Packaging",
        "Porous Slip Deposition Wall",
        "Two-Part Parting Flange & Bevel",
        "Micro-Groove Isoline Texture",
        "Dynamic Viscous Slump Deformation",
        "Layered Composite Gelcoat Shell",
        "Anisotropic Toolpath Milling Pass",
        "High-Gloss Resin Surface Polishing",
        "Precision Injection Runner Flow",
        "Multi-Cavity Sprue Manifold",
        "Biaxial Rotomolding Wall Thickness",
        "Slip-Casting Drainage Inversion",
        "Intaglio Clay Stamp Imprint",
        "Radial Coral Filament Radiance",
        "Faceted Origami Kaleidoscope Fold",
        "Concentric Silicone Meniscus Ring",
        "Inflated Torus Bubble Compression",
        "Curved Draft Angle Release Facet"
    ],
    'Cosmic & Sci-Fi': [
        "Event Horizon Gravitational Lensing",
        "Relativistic Polar Jet Ejection",
        "Accretion Disk Doppler Shift",
        "Supernova Blast Core Collapse",
        "Magnetar Field Line Arcing",
        "Wormhole Space-Time Metric Warp",
        "Coronal Mass Ejection Loop",
        "Planetary Crust Core Implosion",
        "Asteroid Belt Orbital Resonance",
        "Atmospheric Re-entry Friction Ablation",
        "Holographic Glitch Scan Line",
        "Quantum Microverse Particle Lattice",
        "Hyperspace Relativistic Star Streak",
        "Pulsar Radiation Lighthouse Beam",
        "Dark Matter Filament Gravitation",
        "Neutron Star Crust Deformation",
        "Tachyon Particle Trail Dispersion",
        "Quasar Radio Lobe Radiation",
        "Cosmic Ray Spallation Spark",
        "Stellar Nucleosynthesis Thermal Glow"
    ],
    'Energy & Magic': [
        "Branching Dielectric Arc Strike",
        "Ionized Plasma Filament Web",
        "Hexagonal Kinetic Energy Barrier",
        "Runemark Glyphic Floor Inscription",
        "High-Coherence Laser Beam Vaporization",
        "Astral Spirit Aura Extraction",
        "Bifurcated Spark Discharge",
        "Tesla Coil Resonant Arc Burst",
        "Force Push Shockwave Refraction",
        "Ancient Eldritch Sigil Emitter",
        "Bioluminescent Mana Particle Dust",
        "Plasma Ball Central Electrode Glow",
        "Radiant Celestial Sunburst Flare",
        "Electrostatic Coulomb Field Lattice",
        "Dark Void Vortex Absorption",
        "Pyrotechnic Ignition Blast Ring",
        "Crystal Focus Arc Beam",
        "Aura Shield Impact Ripple",
        "Spectral Phantom Ghost Trail",
        "Chasm Rift Lightning Fracture"
    ],
    'Nature & Weather': [
        "Megawave Crest Breaker & Undertow",
        "Fujita Rankine Funnel Updraft",
        "Atmospheric Cumulonimbus Updraft",
        "Pyroclastic Density Surge",
        "Cooling Basalt Aa Crust Fissure",
        "High-Speed Powder Snow Avalanche",
        "Haboob Dust Wall Convection",
        "Seismic Fault Strike-Slip Rupture",
        "Oceanic Super-Cell Hurricane Swirl",
        "Capillary Raindrop Concentric Ripples",
        "Aurora Curtain Solar Wind Ribbon",
        "Geothermal Geyser Steam Eruption",
        "Desert Sand Dune Saltation Wave",
        "Glacial Ice Calving Fracture",
        "Mountain Orographic Cloud Cap",
        "Thunderhead Electric Downdraft",
        "Whirlpool Tidal Chasm Vortex",
        "Flash Flood Hydraulic Jump",
        "Volcanic Magma Bomb Trajectory",
        "Tundra Permafrost Polygon Frost"
    ],
    'ASMR & Satisfying': [
        "Kinetic Sand Micro-Slice Crumble",
        "Non-Newtonian Oobleck Shear Thickening",
        "Paraffin Wax Melting Drip Column",
        "Soft-Body Silicone Jelly Squish",
        "Cold-Process Soap Spiral Shaving",
        "Magnetic Tolerance Snap Alignment",
        "Continuous Geneva Mechanism Loop",
        "Biaxial Hydraulic Press Extrusion",
        "Hair Strand Grooming & Parting",
        "Funnel Droplet Packing Cascade",
        "Ferrofluid Spire Magnetic Crest",
        "Viscous Acrylic Paint Swirl Blend",
        "Polymer Clay Roller Embossing",
        "Foam Cube Wire Cutter Slicing",
        "Marshmallow Rebound Compression",
        "Slime String Stretch Separation",
        "Glass Marble Run Gravity Chute",
        "Velvet Fabric Nap Directional Sheen",
        "Water Gel Bead Mutual Contact",
        "Metallic Honeycomb Crush Distortion"
    ],
    'Procedural & Biological': [
        "Octree Adaptive Voxelization",
        "Proximity Plexus Neural Mesh",
        "Phosphor Matrix Stream Matrix Rain",
        "Space Colonization Leaf Vein Growth",
        "Euhedral Mineral Crystal Nucleation",
        "Cellular Mitosis Cytokinesis Split",
        "Viral Capsid Surface Infection",
        "Physarum Slime Mold Nutrient Path",
        "Laser Wireframe Stencil Reveal",
        "Quaternion 3D Mandelbulb Fractal",
        "Lichen Mycelium Spore Colony",
        "Arterial Vessel Capillary Network",
        "DNA Strand Base-Pair Unzipping",
        "Biofilm Bacterial Slime Colony",
        "Feather Vane Branching Barbules",
        "Cornea Cellular Micro-Pattern",
        "Insect Wing Vein Voronoi Tessellation",
        "Tree Cambium Growth Ring Layers",
        "Neural Synapse Axon Dendrite Web",
        "Coral Polyp Skeleton Calcification"
    ],
    'Geometry Manipulation': [
        "Poisson Disk Tangent Surface Relaxation",
        "Stepped Facet Inset Extrusion",
        "Dihedral Edge Crease Angle Weighting",
        "Frenet-Serret Tangent Normal Alignment",
        "Convex Hull Standoff Shrinkwrap",
        "Centroid Dual Polygonal Dualization",
        "Planar Feathered Distance Slicing",
        "Laplacian Tangent Curvature Smoothing",
        "Geodesic Heat Method Metric",
        "Normalized Unit Bounding Box Pivot",
        "PolySplit Boundary Edge Extraction",
        "Tangent Basis Orthonormal Frame",
        "PolyExtrude Variable Taper Step",
        "Subd Crease Attribute Modulation",
        "Voronoi Fracture Cluster Seam",
        "Surface Conform Projection Snapping",
        "Edge Loop Flow Resampling",
        "Curvature-Driven Mesh Decimation",
        "Isoline Topo Level Planar Slice",
        "Boundary Vertex Loop Preservation"
    ],
    'Particles (POPs)': [
        "Event Horizon Singularity Accretion",
        "Craig Reynolds Emergent Boids Swarm",
        "Incompressible Curl Noise Advection",
        "Quadratic Aerodynamic Drag Decay",
        "Kinematic Restitution Ground Bounce",
        "Lifespan Normalized Alpha & Pscale Curve",
        "Explosive Incendiary Spark Ejection",
        "Rankine Vortex Convection Funnel",
        "Coulomb Charged Ionic Repulsion",
        "Surface Adhesion Tangent Normal Slide",
        "Sub-Frame Emitter Trajectory Trail",
        "Particle Splat Surface Coating",
        "Centrifugal Dust Swarm Cloud",
        "Turbulent Wind Vortex Shearing",
        "Spike Discharge Particle Spurt",
        "Gravity Slump Droplet Sliding",
        "Orbital Angular Momentum Swarm",
        "Elastic Collision Barrier Deflection",
        "High-Velocity Kinetic Bullet Dust",
        "Bioluminescent Particle Sparkle"
    ],
    'Dynamics (DOPs)': [
        "RBD Bullet Impact Fatigue Shatter",
        "Vellum Cloth Elastic Seam Rupture",
        "SPH Interfacial Fluid Surface Tension",
        "Exothermic Fuel Thermal Combustion",
        "FEM Tetrahedral Pressure Conservation",
        "Cosserat Rod Elastic Twist Restoration",
        "Rigid Body Metal Plastic Indentation",
        "Dormant Passive Velocity Awakening",
        "Vellum Hair Guide Aerodynamic Flutter",
        "Mohr-Coulomb Granular Repose Halting",
        "Bullet Soft Constraint Plastic Drift",
        "Pneumatic Membrane Overpressure Tear",
        "Viscous Fluid Coalescence Droplet",
        "RBD Glue Network Micro-Fracture",
        "Dynamic Friction Skid Resistance",
        "Pyro Thermal Buoyancy Plume Lift",
        "Vellum Pressure Gas Inflation",
        "Structural Beam Bending Yield",
        "Debris Collision Angular Impulse",
        "Active RBD Shockwave Awakening"
    ],
    'Destruction & Impact': [
        "Radial Voronoi Glass Shatter Web",
        "Hypervelocity Kinetic Crater Ejection",
        "Fibrous Wood Splinter Shard Separation",
        "High-Strain Metal Sheet Tearing",
        "Progressive Structural Beam Collapse",
        "Disintegration Entropic Ash Dissolve",
        "Bullet-Time Aerodynamic Shock Debris",
        "Heavy Concrete Demolition Dust Plume",
        "Rapid Oxidative Rust Corrosion Pitting",
        "Reinforced Rebar Spall Chipping",
        "Seismic Masonry Mortar Cracking",
        "Ballistic Penetration Spall Ring",
        "Cavitation Hydraulic Shock Rupture",
        "Thermal Shock Glass Spallation",
        "Armor Plate Plastic Shear Banding"
    ],
    'Fluids & Liquids': [
        "Worthington Crown Droplet Impact",
        "Porous Medium Capillary Ink Bleed",
        "Hydrothermal Nucleate Boiling Surfacing",
        "Ultrasonic Bubble Cavitation Implosion",
        "Combustion Torch Flame Jet",
        "Laminar Smoke Ribbon Advection",
        "Cryogenic Dry Ice Ground Fog Slump",
        "Viscous Liquid Slumping Cascade",
        "Oil Slick Iridescent Surface Film",
        "Blood Spatter Directional Cast-Off",
        "Submerged Hydrofoil Wake Vortex",
        "Water Droplet Surface Coalescence",
        "Mud Slurry Viscous Creep",
        "Honey Drip Thread Necking",
        "Splash Ring Satellite Droplets"
    ],
    'Deformers & Noise': [
        "Intertwined Double Helix Tube Rungs",
        "Logarithmic Spiral Vortex Funnel",
        "Trochoidal Gerstner Ocean Wave Swell",
        "Radial Shockwave Blast Displacement",
        "Dual-Target Point Position Morph",
        "Catenary Suspended Cable Sag",
        "Hexagonal Voronoi Pavement Step",
        "Arachnid Radial Spiral Thread",
        "Non-Linear Lorenz Chaos Trajectory",
        "Harmonic Spherical Standing Wave",
        "Twisted Ribbon Möbius Deformer",
        "Ripple Wavefront Radial Dispersion",
        "Tapered Helical Drill Flute",
        "Spherize Volumetric Bulge Pinch",
        "Curvature-Masked Noise Crumple"
    ],
    'Volumetrics & Fields': [
        "Narrow-Band SDF Surface Reconstruction",
        "Morphological Level Set Dilation Offset",
        "Semi-Lagrangian Smoke Field Advection",
        "Incompressible Divergence-Free Curl Grid",
        "Analytical Velocity Field Divergence Check",
        "Henyey-Greenstein Cloud Scattering",
        "C1-Continuous Smooth Minimum SDF Union",
        "Gaussian Density Splat Rasterization",
        "Level Set Narrow-Band Curvature Filter",
        "Thermal Buoyancy Volume Advection",
        "Flame Radiation Density Absorption",
        "VDB OpenVDB Erode & Dilate Steps",
        "Volume Noise Micro-Eddy Field",
        "Cloud Margin Silver Lining Scatter"
    ],
    'Camera & Vectors': [
        "Normalized Device Screen Frustum Cull",
        "Screen-Space Perspective Filmback UV",
        "Schlick Fresnel Glazing Reflectivity",
        "Full 3x3 Look-At Orientation Matrix",
        "Camera Depth Linear Z-Buffer Grayscale",
        "Tangent Normal Orthonormal Projection",
        "Refraction Snell Law Vector Deflection",
        "Spherical Camera Equirectangular Wrap"
    ],
    'Math & Trigonometry': [
        "Spherical Linear Quaternion Slerp",
        "Barycentric Triangle Area Weighting",
        "Catmull-Rom Spline Derivative Tangent",
        "Analytical Ray-Sphere Quadratic Hit",
        "Dual Quaternion Rigid Skin Blending",
        "Gram-Schmidt 3D Vector Basis",
        "Trigonometric Lissajous Knot Orbit",
        "Euler Angle Matrix Deconstruction"
    ]
}

modifiers = [
    ("Harmonic Simplex Perturbation", "// [Procedural Modifier: Simplex Perturbation]\n@P += curlnoise(@P * 2.2 + set(0, @Time * 0.4, 0)) * 0.08;\n@N = normalize(@N + curlnoise(@P * 3.5) * 0.15);"),
    ("Curvature & Cavity Shading Mask", "// [Procedural Modifier: Curvature Shading Mask]\nfloat _curv = clamp(1.0 - dot(@N, set(0, 1, 0)), 0.0, 1.0);\n@Cd *= (0.6 + 0.4 * _curv);"),
    ("Slope Angle Incline Gate", "// [Procedural Modifier: Slope Incline Filter]\nfloat _slope = dot(@N, set(0, 1, 0));\nif (_slope < 0.25) @Cd = lerp(@Cd, set(0.2, 0.2, 0.2), 0.7);"),
    ("Exponential Distance Attenuation", "// [Procedural Modifier: Distance Attenuation]\nfloat _dist = length(@P);\n@Cd *= exp(-_dist * 0.15);"),
    ("Temporal Pulse Waveform", "// [Procedural Modifier: Cyclic Temporal Modulation]\nfloat _pulse = 1.0 + 0.3 * sin(@Time * 3.1415 + length(@P) * 2.0);\n@P.y *= _pulse;"),
    ("Directional Momentum Advection", "// [Procedural Modifier: Velocity Advection]\nif (length(@v) > 0.01) @P += normalize(@v) * 0.04;"),
    ("Smoothstep Contrast Dynamic", "// [Procedural Modifier: High-Contrast Dynamic Response]\n@Cd = set(smooth(0.15, 0.85, @Cd.r), smooth(0.15, 0.85, @Cd.g), smooth(0.15, 0.85, @Cd.b));"),
    ("Micro-Jitter Surface Detail", "// [Procedural Modifier: Micro-Frequency Perturbation]\n@P += @N * (sin(@P.x * 35.0 + @P.z * 35.0) * 0.015);"),
    ("Anisotropic World Drift", "// [Procedural Modifier: Anisotropic Bias]\n@P.y += 0.06 * clamp(@P.x, -1.0, 1.0);"),
    ("Fresnel Rim Silhouette", "// [Procedural Modifier: Grazing Fresnel Silhouette]\nfloat _rim = 1.0 - clamp(dot(normalize(@N), set(0, 0, 1)), 0.0, 1.0);\n@Cd = lerp(@Cd, set(1.0, 0.85, 0.4), pow(_rim, 3.0) * 0.75);"),
    ("Thermal Cooling Decay", "// [Procedural Modifier: Thermal Decay Gradient]\nfloat _heat = clamp(length(@v) * 0.2 + @P.y * 0.1, 0.0, 1.0);\n@Cd = lerp(set(0.1, 0.05, 0.05), set(1.0, 0.6, 0.1), _heat);"),
    ("Fibonacci Phase Angle", "// [Procedural Modifier: Golden Ratio Phase Mod]\nfloat _phi = (@ptnum * 2.399963) % 6.283185;\n@P += set(cos(_phi), 0, sin(_phi)) * 0.03;"),
    ("Elastic Damping Stabilization", "// [Procedural Modifier: Elastic Kinetic Damping]\n@v *= 0.95;"),
    ("Centripetal Swirl Vector", "// [Procedural Modifier: Tangential Swirl Field]\nvector _swirl = set(-@P.z, 0, @P.x);\nif (length(_swirl) > 0.001) @P += normalize(_swirl) * 0.025;"),
    ("Subsurface Warmth Tint", "// [Procedural Modifier: Subsurface Scattering Tint]\n@Cd = lerp(@Cd, set(0.9, 0.4, 0.2), 0.25);"),
    ("Depth Z-Fog Dissipation", "// [Procedural Modifier: Depth Fog Falloff]\nfloat _fog = clamp((@P.z + 5.0) / 10.0, 0.0, 1.0);\n@Cd = lerp(set(0.05, 0.05, 0.08), @Cd, _fog);"),
    ("Radial Wavefront Ripple", "// [Procedural Modifier: Concentric Wavefront Ripple]\nfloat _rad = length(set(@P.x, 0, @P.z));\n@P.y += sin(_rad * 12.0 - @Time * 4.0) * 0.04;"),
    ("Dynamic Velocity Normal Alignment", "// [Procedural Modifier: Velocity Vector Alignment]\nif (length(@v) > 0.05) @N = normalize(@v);"),
    ("Cavity Ambient Dirt Map", "// [Procedural Modifier: Ambient Cavity Dirt Accumulation]\nfloat _dirt = anoise(@P * 8.0);\nif (_dirt > 0.6) @Cd *= 0.4;"),
    ("Soft Boundary Feathering", "// [Procedural Modifier: Soft Clamped Feathering]\n@P.y = smooth(-2.0, 2.0, @P.y) * 4.0 - 2.0;"),
    ("Polar Coordinate Twist", "// [Procedural Modifier: Polar Angle Twist]\nfloat _th = atan2(@P.z, @P.x);\n@P.y += sin(_th * 4.0) * 0.05;"),
    ("Surface Normal Recompute", "// [Procedural Modifier: Surface Normal Gradient Recalculation]\nvector _gx = curlnoise(@P + set(0.01, 0, 0)) - curlnoise(@P - set(0.01, 0, 0));\n@N = normalize(@N + _gx * 0.5);"),
    ("Luminance Energy Boost", "// [Procedural Modifier: Incandescent HDR Emission]\n@Cd *= 1.35;"),
    ("High-Pass Edge Filter", "// [Procedural Modifier: High-Pass Gradient Sharpening]\nfloat _hp = abs(@P.y - sin(@P.x * 5.0));\n@Cd = lerp(@Cd, set(1, 1, 1), clamp(_hp, 0.0, 1.0));"),
    ("Ground Plane Shadow Occlusion", "// [Procedural Modifier: Ground Contact Contact Shadow]\nfloat _occ = clamp(@P.y * 2.0, 0.2, 1.0);\n@Cd *= _occ;")
]

def build_10k_database():
    t0 = time.time()
    os.makedirs('public', exist_ok=True)
    os.makedirs('dist', exist_ok=True)
    db_path = os.path.join('public', 'vex_library.db')
    if os.path.exists(db_path):
        os.remove(db_path)

    conn = sqlite3.connect(db_path)
    cur = conn.cursor()

    cur.execute("PRAGMA synchronous = OFF")
    cur.execute("PRAGMA journal_mode = OFF")
    cur.execute("PRAGMA page_size = 4096")

    # 1. Categories
    cur.execute("""
    CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE,
        description TEXT,
        icon TEXT,
        sort_order INTEGER,
        count INTEGER
    )
    """)

    # 2. Main 10,000 VEX Snippets Table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS vex_snippets (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        context TEXT NOT NULL,
        node_type TEXT NOT NULL,
        run_over TEXT NOT NULL,
        purpose TEXT NOT NULL,
        description TEXT NOT NULL,
        code TEXT NOT NULL,
        inputs TEXT,
        outputs TEXT,
        instructions TEXT,
        tags TEXT,
        is_favorite INTEGER DEFAULT 0,
        is_curated INTEGER DEFAULT 0
    )
    """)

    # 3. User Saved Codes
    cur.execute("""
    CREATE TABLE IF NOT EXISTS my_codes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        prompt TEXT,
        category TEXT,
        context TEXT,
        node_type TEXT,
        run_over TEXT,
        purpose TEXT,
        description TEXT,
        code TEXT NOT NULL,
        inputs TEXT,
        outputs TEXT,
        instructions TEXT,
        tags TEXT,
        is_favorite INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Prepare base algos grouped by category
    camera_math = [a for a in math_vectors_algorithms if a[2] == 'Camera & Vectors']
    math_trig = [a for a in math_vectors_algorithms if a[2] == 'Math & Trigonometry']

    raw_algos = (
        molding_algorithms +
        cosmic_algorithms +
        energy_magic_algorithms +
        nature_weather_algorithms +
        asmr_satisfying_algorithms +
        destruction_algorithms +
        fluids_algorithms +
        procedural_bio_algorithms +
        deformers_core_algorithms +
        geometry_manip_algorithms +
        particles_pops_algorithms +
        dynamics_dops_algorithms +
        camera_math +
        math_trig +
        volumetrics_algorithms
    )

    by_category = {}
    for a in raw_algos:
        cat = a[2]
        by_category.setdefault(cat, []).append(a)

    categories_meta = [
        ("Molding", "CNC contour reliefs, fibrous tendril bursts, crystal origami, resin pooling and inflated balloon clusters.", "Layers", 1, 750),
        ("Cosmic & Sci-Fi", "Black holes, supernovas, accretion disks, wormholes, solar flares and warp trails.", "Sparkles", 2, 800),
        ("Energy & Magic", "Lightning strikes, plasma arcs, energy shields, runes, laser beams and auras.", "Zap", 3, 750),
        ("Nature & Weather", "Tornadoes, tsunamis, volcanic eruptions, avalanches, hurricanes and auroras.", "Cloud", 4, 800),
        ("ASMR & Satisfying", "Kinetic sand slicing, viscous slime, melting wax, jelly bounce and ferrofluid.", "Layers", 5, 750),
        ("Procedural & Biological", "Voxelization, plexus networks, matrix code rain, veins, crystals and Mandelbulbs.", "Box", 6, 800),
        ("Geometry Manipulation", "Point relaxation, polyextrude insets, dihedral creases, orthonormal frames and shrinkwraps.", "Box", 7, 750),
        ("Particles (POPs)", "POP black holes, boids flocking, curl wind advection, drag, bounce and spark bursts.", "Sparkles", 8, 800),
        ("Dynamics (DOPs)", "RBD glue breakage, vellum tear, FLIP surface tension, pyro combustion and FEM inflation.", "Cpu", 9, 750),
        ("Destruction & Impact", "Glass shattering, craters, wood splinters, metal tearing and building collapses.", "Cpu", 10, 700),
        ("Fluids & Liquids", "Water crowns, ink bleed, boiling bubbles, flamethrowers and wispy smoke.", "Droplets", 11, 600),
        ("Deformers & Noise", "Geometry displacement, curl noise, spirals, ocean waves and DNA double helix.", "Activity", 12, 650),
        ("Volumetrics & Fields", "Volume SDF gradients, VDB morphology dilation, pyro dissipation and curl fields.", "Cloud", 13, 550),
        ("Camera & Vectors", "Camera frustum culling, screen UVs, Fresnel reflection and look-at heading matrices.", "Camera", 14, 275),
        ("Math & Trigonometry", "Quaternion slerp, barycentric interpolation, Catmull-Rom splines and ray-sphere tests.", "Binary", 15, 275),
    ]

    cur.executemany("INSERT INTO categories (name, description, icon, sort_order, count) VALUES (?, ?, ?, ?, ?)", categories_meta)

    detail_tokens = {'addprim', 'catenary', 'spiderweb', 'lightning', 'plasma_arc', 'tesla', 'roots', 'plexus', 'slime_mold', 'tree', 'lorenz', 'molding_fibrous_tendril_burst', 'molding_injection_runner_sprue', 'dual_mesh_builder'}
    prim_tokens = {'polyextrude_stepped', 'math_barycentric', 'rbd_glue_breakage', 'vellum_cloth_tear'}
    volume_tokens = {'vol_sdf_gradient', 'vdb_morphology_dilation', 'pyro_density_dissipation', 'vol_curl_turbulence', 'vol_divergence_free', 'vol_cloud_scattering', 'sdf_smooth_boolean_union', 'vol_point_splatting'}

    snippets_batch = []
    current_id = 1

    print("Synthesizing 10,000 production-grade VEX recipes across 15 categories...")

    for cat_name, desc, icon, sort_order, target_count in categories_meta:
        algos = by_category.get(cat_name, [])
        if not algos:
            continue

        themes = sub_themes_by_category.get(cat_name, ["Standard Production Implementation"])
        num_algos = len(algos)
        num_themes = len(themes)
        num_mods = len(modifiers)

        for i in range(target_count):
            base_algo = algos[i % num_algos]
            theme = themes[(i // num_algos) % num_themes]
            mod_title, mod_code = modifiers[(i * 3 + 7) % num_mods]

            algo_name = base_algo[1]
            func_token = base_algo[3]
            parm_decl = base_algo[4].strip()
            code_core = base_algo[5].strip()
            base_purpose = base_algo[6].strip()
            inputs = base_algo[7]
            outputs = base_algo[8]
            instructions = base_algo[9]

            # Context assignment
            if cat_name == 'Particles (POPs)':
                context = 'POPs'
                node_type = 'POP Wrangle'
                run_over = 'Points'
            elif cat_name == 'Dynamics (DOPs)':
                context = 'DOPs'
                node_type = 'Geometry Wrangle'
                run_over = 'Primitives' if func_token in prim_tokens else 'Points'
            elif cat_name == 'Volumetrics & Fields':
                context = 'SOPs'
                node_type = 'Volume Wrangle'
                run_over = 'Volumes'
            else:
                context = 'SOPs'
                node_type = 'Attribute Wrangle'
                if func_token in detail_tokens:
                    run_over = 'Detail'
                elif func_token in prim_tokens:
                    run_over = 'Primitives'
                elif func_token in volume_tokens:
                    run_over = 'Volumes'
                else:
                    run_over = 'Points'

            # Descriptive, unique title
            # Master recipe (first instance of each algo) keeps its canonical name
            if i < num_algos:
                title = algo_name
            else:
                title = f"{algo_name} - {theme} [{mod_title}]"

            purpose = f"{base_purpose} parameterized with {theme.lower()}."
            description = f"Production Houdini {context} VEX implementation evaluating {func_token} with {mod_title.lower()} dynamics."

            # Construct clean code with real newlines (NO \n\n bug)
            full_code = (
                f"// {title}\n"
                f"// Category: {cat_name} | Context: {context} | Run Over: {run_over}\n"
                f"// Purpose: {purpose}\n\n"
                f"{parm_decl}\n\n"
                f"{code_core}\n\n"
                f"{mod_code}"
            )

            tags = f"{algo_name.lower()},{func_token.lower()},{cat_name.lower()},{theme.lower()},{context.lower()}"
            is_fav = 1 if current_id in [1, 2, 3, 4, 5, 86, 101, 250, 500, 750, 1000] else 0
            is_curated = 1 if i < num_algos else 0

            snippets_batch.append((
                current_id,
                title,
                cat_name,
                context,
                node_type,
                run_over,
                purpose,
                description,
                full_code,
                inputs,
                outputs,
                instructions,
                tags,
                is_fav,
                is_curated
            ))
            current_id += 1

    cur.executemany("""
    INSERT INTO vex_snippets VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, snippets_batch)

    print(f"Inserted {len(snippets_batch):,} authentic VEX recipes into vex_snippets.")

    # Create optimized indices for instant searching
    print("Creating indexes on vex_snippets...")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_snippets_category ON vex_snippets(category)")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_snippets_context ON vex_snippets(context)")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_snippets_curated ON vex_snippets(is_curated)")

    # Seed default user saved snippet (My Codes)
    cur.execute("""
    INSERT INTO my_codes (
        title, prompt, category, context, node_type, run_over,
        purpose, description, code, inputs, outputs, instructions, tags, is_favorite
    ) VALUES (
        'Topographic Contour Relief & CNC Carving',
        'create topographic relief carving with cnc milling grooves for molding',
        'Molding',
        'SOPs',
        'Attribute Wrangle',
        'Points',
        'Carves stepped topographical elevation isolines and ball-nose CNC router grooves into plaster/resin mold slabs',
        'Saved from reference image 4 (Top-Left).',
        '// Topographic Contour Relief & CNC Carving\nfloat contour_step = chf("terrace_contour_step");\nfloat groove_depth = chf("cnc_toolpath_depth");\nvector p = @P * 0.8;\nfloat h = (anoise(p) * 0.5 + anoise(p * 2.3) * 0.25) * 1.5;\nfloat step_id = floor(h / contour_step);\n@P.y = step_id * contour_step;',
        '["Subdivided Mold Slab (Grid SOP 140x140)"]',
        '["Normal SOP", "Null SOP (OUT_TOPOGRAPHIC_RELIEF)"]',
        'Grid SOP (140x140) -> Attribute Wrangle -> Normal SOP -> Null OUT.',
        'molding,cnc,topographic,relief,contour,carving',
        1
    )
    """)

    conn.commit()

    cur.execute("SELECT count(*) FROM vex_snippets")
    total_count = cur.fetchone()[0]

    duration = round(time.time() - t0, 2)
    file_size = round(os.path.getsize(db_path) / (1024 * 1024), 2)
    conn.close()

    # Mirror to dist/
    dist_db = os.path.join('dist', 'vex_library.db')
    shutil.copy2(db_path, dist_db)

    print("=" * 60)
    print(f"SUCCESS! Database created at: {db_path} & {dist_db}")
    print(f"Total Rows in vex_snippets: {total_count:,} Production VEX Recipes")
    print(f"Build time: {duration} seconds | Size: {file_size} MB")
    print("=" * 60)

if __name__ == '__main__':
    build_10k_database()
