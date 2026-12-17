import os
from PIL import Image, ImageDraw, ImageFont

build_dir = r"D:\KV House\VEX Gen\build"
os.makedirs(build_dir, exist_ok=True)

# Colors
BG_DARK = (12, 13, 16)
BG_CARD = (20, 22, 28)
BORDER_COLOR = (45, 48, 60)
GOLD = (250, 181, 13)
GOLD_DIM = (180, 130, 10)
BLUE = (56, 189, 248)
CYAN = (34, 211, 238)
GREEN = (74, 222, 128)
WHITE = (240, 240, 245)
GRAY = (140, 145, 160)
DARK_GRAY = (80, 85, 100)

# Load fonts
try:
    font_title = ImageFont.truetype("arialbd.ttf", 15)
    font_bold = ImageFont.truetype("arialbd.ttf", 10)
    font_small = ImageFont.truetype("arial.ttf", 9)
    font_code = ImageFont.truetype("consola.ttf", 8)
    font_code_bold = ImageFont.truetype("consolab.ttf", 9)
except Exception:
    font_title = ImageFont.load_default()
    font_bold = ImageFont.load_default()
    font_small = ImageFont.load_default()
    font_code = ImageFont.load_default()
    font_code_bold = ImageFont.load_default()

# ---------------------------------------------------------------------------
# 1. installerSidebar.bmp (164 x 314 px)
# ---------------------------------------------------------------------------
img_sidebar = Image.new("RGB", (164, 314), BG_DARK)
draw = ImageDraw.Draw(img_sidebar)

# Subtle background grid lines
for x in range(0, 164, 16):
    draw.line([(x, 0), (x, 314)], fill=(18, 20, 26), width=1)
for y in range(0, 314, 16):
    draw.line([(0, y), (164, y)], fill=(18, 20, 26), width=1)

# Left decorative gold highlight stripe
draw.rectangle([(0, 0), (4, 314)], fill=GOLD)

# Top Brand Header
draw.text((14, 14), "KV STUDIO", fill=GOLD, font=font_title)
draw.text((14, 33), "By Kahan Vala", fill=GRAY, font=font_small)
draw.text((14, 45), "PROCEDURAL VFX SUITE", fill=CYAN, font=font_bold)
draw.line([(14, 58), (150, 58)], fill=BORDER_COLOR, width=1)

# SECTION A: VFX Node Diagram (Alexander Klymak Canvas Style)
draw.text((14, 66), "VFX NODE NETWORK", fill=GOLD, font=font_bold)

# SOP Node Box
draw.rounded_rectangle([(14, 80), (148, 108)], radius=4, fill=BG_CARD, outline=GOLD, width=1)
draw.text((20, 84), "[SOP] Attrib Wrangle", fill=WHITE, font=font_bold)
draw.text((20, 96), "@P += @v * @Time;", fill=GREEN, font=font_code)
# Pin circles
draw.ellipse([(140, 91), (146, 97)], fill=GOLD)

# Connecting Curve 1
draw.line([(143, 97), (143, 114), (80, 114), (80, 122)], fill=GOLD_DIM, width=1)

# DOP Solver Node Box
draw.rounded_rectangle([(14, 122), (148, 150)], radius=4, fill=BG_CARD, outline=BLUE, width=1)
draw.text((20, 126), "[DOP] Pyro GPU Solver", fill=BLUE, font=font_bold)
draw.text((20, 138), "Density / Temp / Divergence", fill=GRAY, font=font_code)
# Pin circles
draw.ellipse([(140, 133), (146, 139)], fill=BLUE)

# Connecting Curve 2
draw.line([(143, 139), (143, 156), (80, 156), (80, 164)], fill=(40, 120, 180), width=1)

# OUT Node Box
draw.rounded_rectangle([(14, 164), (148, 186)], radius=4, fill=BG_CARD, outline=GREEN, width=1)
draw.text((20, 168), "[OUT] 4K Viewport & Render", fill=GREEN, font=font_bold)

# Divider
draw.line([(14, 196), (150, 196)], fill=BORDER_COLOR, width=1)

# SECTION B: VEX Coding Block
draw.text((14, 204), "VEX SCRIPTING ENGINE", fill=GOLD, font=font_bold)

vex_box = [(12, 218), (152, 298)]
draw.rounded_rectangle(vex_box, radius=4, fill=(10, 11, 14), outline=BORDER_COLOR, width=1)
# Title bar of mini code editor
draw.rectangle([(13, 219), (151, 230)], fill=(22, 24, 30))
draw.text((18, 220), "main.vfl", fill=GRAY, font=font_code)
draw.ellipse([(134, 223), (138, 227)], fill=(239, 68, 68))
draw.ellipse([(141, 223), (145, 227)], fill=(234, 179, 8))
draw.ellipse([(147, 223), (151, 227)], fill=(34, 197, 94))

# Code syntax lines
draw.text((16, 234), "// Procedural Curl Noise", fill=DARK_GRAY, font=font_code)
draw.text((16, 245), "vector p = @P * chf('freq');", fill=CYAN, font=font_code)
draw.text((16, 256), "vector c = curlnoise(p);", fill=GOLD, font=font_code)
draw.text((16, 267), "@v += c * chf('force');", fill=WHITE, font=font_code)
draw.text((16, 278), "@pscale = fit01(rand(@pt),", fill=GREEN, font=font_code)
draw.text((16, 287), "                0.01, 0.08);", fill=GREEN, font=font_code)

# Bottom version tag
draw.text((14, 302), "v1.0.0 * 10K+ Library * 4K HDRIs", fill=(100, 105, 120), font=font_code)

sidebar_path = os.path.join(build_dir, "installerSidebar.bmp")
img_sidebar.save(sidebar_path, "BMP")
print(f"Saved: {sidebar_path}")

# Uninstaller sidebar (same style)
uninst_path = os.path.join(build_dir, "uninstallerSidebar.bmp")
img_sidebar.save(uninst_path, "BMP")
print(f"Saved: {uninst_path}")

# ---------------------------------------------------------------------------
# 2. installerHeader.bmp (150 x 57 px)
# ---------------------------------------------------------------------------
img_header = Image.new("RGB", (150, 57), BG_DARK)
draw_h = ImageDraw.Draw(img_header)

# Grid
for x in range(0, 150, 12):
    draw_h.line([(x, 0), (x, 57)], fill=(18, 20, 26), width=1)
for y in range(0, 57, 12):
    draw_h.line([(0, y), (150, y)], fill=(18, 20, 26), width=1)

# Gold accent on right
draw_h.rectangle([(146, 0), (150, 57)], fill=GOLD)

# Text & Mini diagram
draw_h.text((10, 8), "KV STUDIO", fill=GOLD, font=font_title)
draw_h.text((10, 26), "VFX & VEX Procedural Suite", fill=CYAN, font=font_small)
draw_h.text((10, 39), "By Kahan Vala", fill=GRAY, font=font_small)

# Mini node icon on right
draw_h.rounded_rectangle([(105, 14), (138, 42)], radius=3, fill=BG_CARD, outline=GOLD, width=1)
draw_h.text((110, 18), "VEX", fill=GOLD, font=font_bold)
draw_h.text((110, 29), "FLOW", fill=GREEN, font=font_code)

header_path = os.path.join(build_dir, "installerHeader.bmp")
img_header.save(header_path, "BMP")
print(f"Saved: {header_path}")

# ---------------------------------------------------------------------------
# 3. installerIcon.ico & icon.ico
# ---------------------------------------------------------------------------
icon_src_path = r"D:\KV House\VEX Gen\public\icon.png"
if os.path.exists(icon_src_path):
    src_icon = Image.open(icon_src_path)
else:
    src_icon = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    d_ico = ImageDraw.Draw(src_icon)
    d_ico.rounded_rectangle([(10, 10), (246, 246)], radius=40, fill=(12, 12, 14), outline=GOLD, width=6)
    d_ico.text((45, 80), "KV", fill=GOLD, font=ImageFont.truetype("arialbd.ttf", 100))

ico_path = os.path.join(build_dir, "icon.ico")
src_icon.save(ico_path, format="ICO", sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)])
print(f"Saved: {ico_path}")
