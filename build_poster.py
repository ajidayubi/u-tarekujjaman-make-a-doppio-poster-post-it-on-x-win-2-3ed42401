#!/usr/bin/env python3
"""Build doppio-poster.png (1200x675) for the Doppio make.fun bounty.

Original design, drawn from scratch with PIL + system fonts (Noto Sans).
No downloaded assets, no copied logo. Copy uses only the facts from the
bounty brief as given in the task: AI note taker for meetings, classes and
calls; 60+ languages incl. Bangla-English mid-sentence; no bot joins.
"""
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 675
BOLD = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"

def font(path, size):
    return ImageFont.truetype(path, size)

# --- background: deep violet diagonal gradient (own palette) ---
img = Image.new("RGB", (W, H))
px = img.load()
top = (34, 18, 57)      # #221239
bot = (69, 42, 110)     # #452A6E
for y in range(H):
    t = y / (H - 1)
    # slight diagonal: mix in x too
    for x in range(0, W, 4):
        tx = x / (W - 1) * 0.25
        tt = min(1.0, t * 0.85 + tx)
        r = int(top[0] + (bot[0] - top[0]) * tt)
        g = int(top[1] + (bot[1] - top[1]) * tt)
        b = int(top[2] + (bot[2] - top[2]) * tt)
        for dx in range(4):
            px[x + dx, y] = (r, g, b)

d = ImageDraw.Draw(img, "RGBA")

CREAM = (245, 239, 230)
CORAL = (255, 107, 74)
CORAL_DK = (230, 84, 52)
MUTED = (198, 184, 220)
CARD = (250, 247, 252)
INK = (38, 24, 62)
GREEN = (64, 185, 120)

# --- decorative soft circles, top-right / bottom-left ---
d.ellipse([980, -140, 1330, 210], fill=(255, 107, 74, 28))
d.ellipse([-120, 520, 180, 820], fill=(150, 110, 220, 40))
d.ellipse([880, 480, 1080, 680], fill=(255, 107, 74, 22))

# --- left column ---
x0 = 72
# eyebrow
d.text((x0, 58), "MEETINGS  ·  CLASSES  ·  CALLS", font=font(BOLD, 26),
       fill=(255, 170, 140))
# wordmark: original text wordmark (not the official logo)
d.text((x0, 92), "Doppio", font=font(BOLD, 118), fill=CREAM)
# small audio-bars motif next to wordmark (own mark: 3 rising bars)
bx, by = 560, 150
for i, h in enumerate((34, 58, 84)):
    d.rounded_rectangle([bx + i * 22, by + 84 - h, bx + i * 22 + 13, by + 84],
                        radius=6, fill=CORAL if i == 2 else (255, 170, 140))

# headline
d.text((x0, 268), "The meeting ends.", font=font(BOLD, 56), fill=CREAM)
d.text((x0, 330), "Your notes are done.", font=font(BOLD, 56), fill=CREAM)

# bullets
bullets = [
    "AI note taker in 60+ languages",
    "Even Bangla + English, mid-sentence",
    "No bot joins  ·  Audio never stored",
]
y = 424
for b in bullets:
    d.ellipse([x0, y + 8, x0 + 14, y + 22], fill=GREEN)
    d.text((x0 + 26, y), b, font=font(REG, 30), fill=MUTED)
    y += 46

# CTA pill
pill_y = 566
d.rounded_rectangle([x0, pill_y, x0 + 400, pill_y + 62], radius=31, fill=CORAL)
d.text((x0 + 30, pill_y + 14), "Try free:  heydoppio.com",
       font=font(BOLD, 30), fill=(255, 255, 255))

# --- right column: notes card mock (original illustration) ---
cx0, cy0, cx1, cy1 = 700, 96, 1132, 579
# card shadow
d.rounded_rectangle([cx0 + 10, cy0 + 12, cx1 + 10, cy1 + 12], radius=26,
                    fill=(0, 0, 0, 60))
d.rounded_rectangle([cx0, cy0, cx1, cy1], radius=26, fill=CARD)
# card header
d.ellipse([cx0 + 28, cy0 + 26, cx0 + 64, cy0 + 62], fill=CORAL)
d.text((cx0 + 78, cy0 + 28), "Team standup — notes", font=font(BOLD, 27), fill=INK)
d.text((cx0 + 28, cy0 + 74), "Today  ·  24 min  ·  EN + BN",
       font=font(REG, 22), fill=(120, 105, 140))
d.line([cx0 + 28, cy0 + 116, cx1 - 28, cy0 + 116], fill=(225, 218, 235), width=2)

# summary lines
lines = [
    ("Summary", True),
    ("Launch date moved to Dec 3.", False),
    ("Rina owns the homepage copy.", False),
    ("Arif ships the API on Friday.", False),
    ("Action items", True),
    ("Rina — homepage copy, Fri", False),
    ("Arif — API deploy, Mon", False),
]
ly = cy0 + 136
for text, head in lines:
    if head:
        d.text((cx0 + 28, ly), text, font=font(BOLD, 25), fill=INK)
        ly += 40
    else:
        # small check square with a drawn tick (no glyph dependency)
        d.rounded_rectangle([cx0 + 28, ly + 5, cx0 + 50, ly + 27], radius=6,
                            fill=(232, 222, 245))
        d.line([cx0 + 33, ly + 16, cx0 + 37, ly + 21, cx0 + 45, ly + 10],
               fill=GREEN, width=3)
        d.text((cx0 + 62, ly), text, font=font(REG, 24), fill=(74, 60, 96))
        ly += 38

# card footer: language chip sized to its text, then the Ask line
chip_label = "60+ languages"
chip_w = int(d.textlength(chip_label, font=font(BOLD, 21))) + 36
d.rounded_rectangle([cx0 + 28, cy1 - 52, cx0 + 28 + chip_w, cy1 - 16], radius=18,
                    fill=(38, 24, 62))
d.text((cx0 + 46, cy1 - 44), chip_label, font=font(BOLD, 21), fill=CREAM)
d.text((cx0 + 28 + chip_w + 16, cy1 - 44), "Ask Doppio",
       font=font(REG, 21), fill=(120, 105, 140))

img.save("/home/hatch/workspace/makefun/u-tarekujjaman-make-a-doppio-poster-post-it-on-x-win-2-3ed42401/doppio-poster.png")
print("saved", img.size)
