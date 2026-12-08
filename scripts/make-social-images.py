"""Builds the link-preview (Open Graph) images shown when the site is shared on
WhatsApp, Instagram, Facebook, X or LinkedIn. 1200x630 JPEGs in public/:

  og-launch.jpg  "Grand Opening" card, used while the store is closed
  og-image.jpg   brand card, used once the store is open

Run from site/:   python scripts/make-social-images.py --date "14 January 2027"

The photo comes from scripts/og-photo.jpg (the saree, 640x630, no text on it).
Fonts are the Windows system fonts Georgia and Segoe UI; on another OS pass
--fonts DIR containing georgia.ttf, georgiai.ttf and seguisb.ttf.
"""
import argparse
import math
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

S = 2  # draw at 2x, then downscale: smooth curves and text
W, H = 1200, 630
MAROON = (74, 10, 20)
MAROON_LIGHT = (120, 22, 40)
GOLD = (227, 183, 90)
CREAM = (247, 231, 198)
ROSE = (224, 136, 157)

here = os.path.dirname(os.path.abspath(__file__))
parser = argparse.ArgumentParser()
parser.add_argument('--date', default='14 January 2027')
parser.add_argument('--fonts', default='C:/Windows/Fonts')
parser.add_argument('--out', default=os.path.join(here, '..', 'public'))
args = parser.parse_args()


def font(name, size):
    return ImageFont.truetype(os.path.join(args.fonts, name), size * S)


def spaced(draw, xy, text, fnt, fill, tracking, anchor_center=False):
    """Draws letter-spaced text; tracking is in px at 1x."""
    widths = [draw.textlength(ch, font=fnt) for ch in text]
    total = sum(widths) + tracking * S * (len(text) - 1)
    x, y = xy
    if anchor_center:
        x -= total / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += w + tracking * S
    return total


def arch_mark(draw, cx, top, height, ink, accent):
    """The Doorway mark: arch, inner arch, ground line, sparkle, italic B."""
    scale = height / 52
    w = 32 * scale
    r = w / 2
    lw = max(2, round(1.6 * scale))
    left, right, base = cx - r, cx + r, top + 51 * scale
    arc_top = top + 5 * scale
    draw.arc([left, arc_top, right, arc_top + w], 180, 360, fill=ink, width=lw)
    draw.line([left + lw / 2, arc_top + r, left + lw / 2, base], fill=ink, width=lw)
    draw.line([right - lw / 2, arc_top + r, right - lw / 2, base], fill=ink, width=lw)
    ir = 11.5 * scale
    thin = max(1, round(0.7 * scale))
    inner_top = top + 10 * scale
    faded = tuple(int(c * 0.55 + m * 0.45) for c, m in zip(ink, MAROON))
    draw.arc([cx - ir, inner_top, cx + ir, inner_top + 2 * ir], 180, 360, fill=faded, width=thin)
    draw.line([cx - ir + thin / 2, inner_top + ir, cx - ir + thin / 2, base], fill=faded, width=thin)
    draw.line([cx + ir - thin / 2, inner_top + ir, cx + ir - thin / 2, base], fill=faded, width=thin)
    draw.line([cx - 19.5 * scale, base, cx + 19.5 * scale, base], fill=ink, width=lw)
    # four-point sparkle
    sy, s = top + 12.5 * scale, 5.1 * scale
    pts = []
    for i in range(64):
        a = i / 64 * 2 * math.pi
        rr = s * (abs(math.cos(a)) ** 3 + abs(math.sin(a)) ** 3) ** -1 * 0.12 + s * 0.0
        pts.append((cx + math.cos(a) * s * (abs(math.cos(a)) ** 2.2), sy + math.sin(a) * s * (abs(math.sin(a)) ** 2.2)))
    draw.polygon(pts, fill=accent)
    b = font('georgiai.ttf', round(25 * scale / S))
    draw.text((cx + 0.6 * scale, top + 44 * scale), 'B', font=b, fill=ink, anchor='ms')


def kolam(layer, color, alpha):
    """Faint kolam lattice over the panel."""
    d = ImageDraw.Draw(layer)
    step = 72 * S
    for y in range(0, H * S + step, step):
        for x in range(0, 560 * S + step, step):
            d.ellipse([x + 6 * S, y + 6 * S, x + 66 * S, y + 66 * S], outline=color + (alpha,), width=S)
            d.polygon([(x + 36 * S, y + 18 * S), (x + 54 * S, y + 36 * S), (x + 36 * S, y + 54 * S), (x + 18 * S, y + 36 * S)], outline=color + (alpha,))
            d.ellipse([x + 34 * S, y + 34 * S, x + 38 * S, y + 38 * S], fill=color + (alpha * 2,))


def base_canvas():
    canvas = Image.new('RGB', (W * S, H * S), MAROON)
    # radial glow behind the text
    glow = Image.new('L', (W * S, H * S), 0)
    ImageDraw.Draw(glow).ellipse([-200 * S, -120 * S, 760 * S, 760 * S], fill=255)
    glow = glow.filter(ImageFilter.GaussianBlur(160 * S))
    canvas.paste(Image.new('RGB', canvas.size, MAROON_LIGHT), mask=glow)
    pattern = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    kolam(pattern, GOLD, 22)
    canvas.paste(pattern, mask=pattern)
    # photo on the right, fading into the panel
    photo = Image.open(os.path.join(here, 'og-photo.jpg')).convert('RGB').resize((640 * S, 630 * S), Image.LANCZOS)
    fade = Image.new('L', photo.size, 255)
    fd = ImageDraw.Draw(fade)
    for i in range(140 * S):
        fd.line([(i, 0), (i, photo.size[1])], fill=int(255 * (i / (140 * S)) ** 1.6))
    canvas.paste(photo, (560 * S, 0), mask=fade)
    # zari border top and bottom
    d = ImageDraw.Draw(canvas)
    for y0, flip in ((0, False), (H * S - 14 * S, True)):
        d.rectangle([0, y0, W * S, y0 + 14 * S], fill=(122, 18, 34))
        for x in range(0, W * S, 24 * S):
            if flip:
                d.polygon([(x, y0 + 14 * S), (x + 12 * S, y0 + 2 * S), (x + 24 * S, y0 + 14 * S)], fill=GOLD)
            else:
                d.polygon([(x, y0), (x + 12 * S, y0 + 12 * S), (x + 24 * S, y0)], fill=GOLD)
    return canvas


def wordmark(d, cx, y, ink, name_size, couture_size):
    d.text((cx, y), 'Barani’s', font=font('georgiai.ttf', name_size), fill=ink, anchor='mt')
    spaced(d, (cx, y + name_size * S * 1.18), 'COUTURE', font('seguisb.ttf', couture_size), ink, couture_size * 0.55, anchor_center=True)


def divider(d, cx, y, half):
    d.line([cx - half * S, y, cx - 14 * S, y], fill=GOLD, width=S)
    d.line([cx + 14 * S, y, cx + half * S, y], fill=GOLD, width=S)
    d.polygon([(cx, y - 6 * S), (cx + 7 * S, y), (cx, y + 6 * S), (cx - 7 * S, y)], outline=GOLD, width=S)


def save(canvas, name):
    canvas.resize((W, H), Image.LANCZOS).save(os.path.join(args.out, name), 'JPEG', quality=88, optimize=True, progressive=True)
    print('wrote', name)


cx = 280 * S

# 1) Grand Opening card
c = base_canvas()
d = ImageDraw.Draw(c)
arch_mark(d, cx, 58 * S, 96 * S, GOLD, ROSE)
wordmark(d, cx, 172 * S, CREAM, 34, 12)
spaced(d, (cx, 268 * S), 'YOU ARE INVITED TO THE', font('seguisb.ttf', 13), GOLD, 5, anchor_center=True)
d.text((cx, 300 * S), 'Grand Opening', font=font('georgia.ttf', 60), fill=CREAM, anchor='mt')
divider(d, cx, 398 * S, 120)
d.text((cx, 424 * S), args.date, font=font('georgiai.ttf', 34), fill=GOLD, anchor='mt')
spaced(d, (cx, 530 * S), 'BARANISCOUTURE.COM', font('seguisb.ttf', 14), CREAM, 5, anchor_center=True)
save(c, 'og-launch.jpg')

# 2) Brand card (after opening)
c = base_canvas()
d = ImageDraw.Draw(c)
arch_mark(d, cx, 92 * S, 120 * S, GOLD, ROSE)
wordmark(d, cx, 236 * S, CREAM, 58, 16)
divider(d, cx, 378 * S, 120)
d.text((cx, 404 * S), 'Kanjeevaram silk & cinematic couture', font=font('georgiai.ttf', 27), fill=GOLD, anchor='mt')
spaced(d, (cx, 530 * S), 'BARANISCOUTURE.COM', font('seguisb.ttf', 14), CREAM, 5, anchor_center=True)
save(c, 'og-image.jpg')
