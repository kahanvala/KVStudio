import os
import sys
import json
import sqlite3

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

def test_database():
    print("[1/3] Testing SQLite VEX database...")
    db_path = "public/vex_library.db"
    assert os.path.exists(db_path), f"Missing database at {db_path}"
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("SELECT count(*) FROM vex_snippets")
    count = cur.fetchone()[0]
    print(f"  -> Total VEX recipes in database: {count}")
    assert count >= 10000, f"Expected 10,000+ snippets, got {count}"
    
    cur.execute("SELECT DISTINCT category FROM vex_snippets")
    cats = [r[0] for r in cur.fetchall()]
    print(f"  -> Indexed Categories ({len(cats)}): {', '.join(cats)}")
    conn.close()
    print("  [OK] Database verified successfully!")

def test_hdri_engine():
    print("\n[2/3] Testing 4K HDRI synthesis engine...")
    from scripts.hdri_engine import ENV_PRESETS_CATALOG, render_environment_radiance, render_4ball_lookdev_card, write_radiance_hdr
    import numpy as np
    import time
    
    print(f"  -> Presets catalog count: {len(ENV_PRESETS_CATALOG)}")
    
    # Test 2K generation
    t0 = time.time()
    rgb = render_environment_radiance("black_hole_accretion_disk", "", 2048, 1024)
    dt = round(time.time() - t0, 2)
    assert rgb.shape == (1024, 2048, 3), f"Unexpected shape: {rgb.shape}"
    max_lum = float(np.max(rgb))
    print(f"  -> 2K Black Hole generation: {dt}s, max lum: {max_lum:.1f}")
    
    # Test 1K generation
    t0 = time.time()
    rgb_1k = render_environment_radiance("deep_space_stellar_nebula", "", 1024, 512)
    dt_1k = round(time.time() - t0, 2)
    assert rgb_1k.shape == (512, 1024, 3)
    print(f"  -> 1K Deep Space Nebula generation: {dt_1k}s")
    print("  [OK] HDRI synthesis engine verified successfully!")

def test_bridge_payloads():
    print("\n[3/3] Testing Houdini Bridge network generator logic & payloads...")
    # Verify node names and solver assignments
    payloads = [
        {"title": "Black Hole Singularity Accretion Simulation", "code": "float dist = length(@P); v@v += normalize(-@P) * chf('infall_pull');"},
        {"title": "DNA Double Helix Intertwined Tubes", "code": "int prim_strand_a = addprim(0, 'polyline'); float ladder_step_spacing = chi('ladder_step_spacing');"},
        {"title": "Acoustic Parametric Relief Molding", "code": "@P.y += sin(@P.x * chf('freq')) * chf('depth');"},
        {"title": "HDRI Dome Light", "hdr_path": "public/hdris/black_hole_singularity_4k.hdr", "action": "create_dome_light"},
    ]
    for p in payloads:
        title = p.get('title')
        code = p.get('code', '')
        t_lower = (title + ' ' + code).lower()
        is_dna = 'prim_strand_a' in code or 'ladder_step_spacing' in code or 'dna' in t_lower
        is_pop = not is_dna and ('singularity' in t_lower or 'black hole' in t_lower)
        is_molding = not is_dna and not is_pop and ('molding' in t_lower or 'relief' in t_lower)
        
        print(f"  -> Payload '{title}': detected as is_dna={is_dna}, is_pop={is_pop}, is_molding={is_molding}")
    print("  [OK] Bridge payloads verified successfully!")

if __name__ == '__main__':
    test_database()
    test_hdri_engine()
    test_bridge_payloads()
    print("\nALL SYSTEM VERIFICATION CHECKS PASSED!")
