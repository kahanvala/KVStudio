"""
VEX Gen - Houdini RAT (Random Access Texture) Converter
Uses Houdini's native engine to convert equirectangular HDR files into
tiled, mipmapped .rat environment textures for Karma, Mantra, and Solaris Dome Lights.
"""

import sys
import os
import subprocess

def convert_hdr_to_rat(hdr_path, rat_path=None, max_width=1920, max_height=960):
    if not os.path.exists(hdr_path):
        raise FileNotFoundError(f"Source HDR file not found: {hdr_path}")

    if not rat_path:
        base, _ = os.path.splitext(hdr_path)
        rat_path = base + ".rat"

    # Locate Houdini hython
    hython_candidates = [
        r"C:\Houdini\Houdini21.0.671\bin\hython.exe",
        r"D:\Softwares\Houdini\Houdini21.0.790\bin\hython.exe",
        r"C:\Program Files\Side Effects Software\Houdini 21.0.596\bin\hython.exe",
    ]
    hython_bin = None
    for cand in hython_candidates:
        if os.path.exists(cand):
            hython_bin = cand
            break

    if not hython_bin:
        raise RuntimeError("Could not find Houdini hython.exe installation.")

    hfs_dir = os.path.dirname(os.path.dirname(hython_bin))
    env = os.environ.copy()
    env["HFS"] = hfs_dir
    env["PATH"] = os.path.join(hfs_dir, "bin") + ";" + env.get("PATH", "")
    # Strict memory & cache caps so Windows virtual memory (pagefile) never inflates
    env["HOUDINI_MAX_CACHE_MEMORY"] = "256"
    env["HOUDINI_IMAGE_DISPLAY_MEM_CACHE"] = "64"
    env["HOUDINI_USE_HFS_PYTHON"] = "1"

    hdr_norm = os.path.abspath(hdr_path).replace("\\", "/")
    rat_norm = os.path.abspath(rat_path).replace("\\", "/")

    py_script = f"""
import hou
import os

img = hou.node('/img')
if not img:
    img = hou.node('/').createNode('imgnet', 'img')

comp = img.createNode('img', 'comp_rat_worker')
file_cop = comp.createNode('file', 'file_src')
file_cop.parm('filename1').set('{hdr_norm}')

scale = comp.createNode('scale', 'scale_res')
scale.setInput(0, file_cop)
scale.parm('scaletype').set(1)
scale.parm('imageres1').set({max_width})
scale.parm('imageres2').set({max_height})

rop = comp.createNode('rop_comp', 'rop_rat_out')
rop.setInput(0, scale)
rop.parm('copoutput').set('{rat_norm}')
rop.parm('trange').set(0)

print(f'Rendering native Houdini RAT: {{file_cop.xRes()}}x{{file_cop.yRes()}} -> {max_width}x{max_height}...')
rop.render()
comp.destroy()
print('Finished successfully!')
"""

    res = subprocess.run([hython_bin, "-c", py_script], env=env, capture_output=True, text=True)
    if res.returncode != 0 or not os.path.exists(rat_path):
        raise RuntimeError(f"Houdini RAT render failed:\n{res.stderr}\n{res.stdout}")

    size_mb = os.path.getsize(rat_path) / (1024 * 1024)
    print(f"Successfully generated RAT: {rat_path} ({size_mb:.2f} MB)")
    return rat_path

if __name__ == "__main__":
    if len(sys.argv) > 1:
        hdr = sys.argv[1]
        rat = sys.argv[2] if len(sys.argv) > 2 else None
        convert_hdr_to_rat(hdr, rat)
    else:
        print("Usage: python convert_to_rat.py <path_to_hdr> [path_to_rat]")
