import os
from PIL import Image, ImageDraw, ImageFont

def create_kv_studio_icon():
    size = 512
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Rounded outer shield / container
    pad = 24
    draw.rounded_rectangle([(pad, pad), (size - pad, size - pad)], radius=96, fill=(10, 11, 14, 255), outline=(250, 181, 13, 255), width=10)

    # Inner subtle glow border
    draw.rounded_rectangle([(pad + 12, pad + 12), (size - pad - 12, size - pad - 12)], radius=84, fill=(16, 18, 23, 255), outline=(45, 48, 60, 255), width=3)

    # Procedural VFX Node Wires & Dots in background
    # Background node pins
    nodes = [
        (100, 120), (412, 120),
        (80, 256),  (432, 256),
        (120, 392), (392, 392)
    ]
    # Draw subtle connecting wires
    for i in range(len(nodes)):
        for j in range(i + 1, len(nodes)):
            if abs(nodes[i][0] - nodes[j][0]) > 100:
                draw.line([nodes[i], nodes[j]], fill=(35, 38, 48, 200), width=2)

    # Gold accent nodal wires
    draw.line([(100, 120), (256, 220)], fill=(250, 181, 13, 160), width=4)
    draw.line([(412, 120), (256, 220)], fill=(56, 189, 248, 160), width=4)
    draw.line([(256, 220), (256, 360)], fill=(250, 181, 13, 200), width=5)
    draw.line([(120, 392), (256, 360)], fill=(74, 222, 128, 160), width=4)
    draw.line([(392, 392), (256, 360)], fill=(168, 85, 247, 160), width=4)

    # Node sockets
    for pt in nodes:
        draw.ellipse([(pt[0] - 8, pt[1] - 8), (pt[0] + 8, pt[1] + 8)], fill=(20, 22, 28), outline=(250, 181, 13), width=3)

    # Center glowing hub
    draw.ellipse([(256 - 16, 220 - 16), (256 + 16, 220 + 16)], fill=(250, 181, 13), outline=(255, 255, 255), width=3)

    # Fonts
    try:
        font_kv = ImageFont.truetype("arialbd.ttf", 160)
        font_sub = ImageFont.truetype("arialbd.ttf", 46)
        font_by = ImageFont.truetype("arial.ttf", 26)
    except Exception:
        font_kv = ImageFont.load_default()
        font_sub = ImageFont.load_default()
        font_by = ImageFont.load_default()

    # Draw "KV" Monogram with gold gradient look
    # Shadow
    draw.text((156, 116), "KV", fill=(0, 0, 0, 220), font=font_kv)
    # Main Gold text
    draw.text((150, 110), "KV", fill=(250, 181, 13, 255), font=font_kv)

    # Horizontal divider
    draw.line([(120, 305), (392, 305)], fill=(250, 181, 13, 220), width=4)

    # "STUDIO" typography
    draw.text((158, 320), "STUDIO", fill=(255, 255, 255, 255), font=font_sub)

    # "By Kahan Vala"
    draw.text((170, 385), "BY KAHAN VALA", fill=(160, 165, 180, 255), font=font_by)

    # Target directories
    targets = [
        r"D:\KV House\VEX Gen\public\icon.png",
        r"D:\KV House\VEX Gen\dist\icon.png",
        r"D:\KV House\VEX Gen\build\icon.png"
    ]
    for t in targets:
        os.makedirs(os.path.dirname(t), exist_ok=True)
        img.save(t, "PNG")
        print(f"Saved PNG: {t}")

    # Multi-resolution ICO files
    ico_targets = [
        r"D:\KV House\VEX Gen\public\icon.ico",
        r"D:\KV House\VEX Gen\dist\icon.ico",
        r"D:\KV House\VEX Gen\build\icon.ico"
    ]
    for ico in ico_targets:
        os.makedirs(os.path.dirname(ico), exist_ok=True)
        img.save(ico, format="ICO", sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)])
        print(f"Saved ICO: {ico}")

if __name__ == "__main__":
    create_kv_studio_icon()
