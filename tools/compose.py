"""Composed word pictures: words that have no single Fluent Emoji (under, Monday, eleven, always…)
get a picture assembled from Fluent 3D pieces, so every picture keeps the same style (docs/IMAGES.md).

    .venv/bin/python tools/compose.py      (npm run gallery runs it after downloading the pieces)

Reads curriculum/compose.csv (id, layout, pieces joined by " + ") and the piece PNGs in
.cache/fluent/<Fluent name>.png; writes public/gallery/<id>.png (256×256, transparent, like Fluent 3D).
"""
import csv
import math
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 256  # canvas size, the size of a Fluent 3D picture


def piece(name):
    img = Image.open(os.path.join(ROOT, '.cache', 'fluent', f'{name}.png')).convert('RGBA')
    return img.crop(img.getbbox())  # trimmed to the drawn part


def put(canvas, img, cx, cy, size, anchor='center'):
    """Pastes `img` scaled so its longer side is `size`, centred on (cx, cy) (or bottom-centred)."""
    k = size / max(img.size)
    im = img.resize((max(1, round(img.width * k)), max(1, round(img.height * k))), Image.LANCZOS)
    x = round(cx - im.width / 2)
    y = round(cy - im.height / 2) if anchor == 'center' else round(cy - im.height)
    canvas.alpha_composite(im, (max(0, min(S - im.width, x)), max(0, min(S - im.height, y))))
    return (x, y, im.width, im.height)


def compose(layout, names):
    c = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    p = [piece(n) for n in names]
    if layout == 'row':                      # side by side: eleven = 1 1, and = apple + banana
        n = len(p)
        size = min(150, (S - 8) / n * (1.0 if n < 4 else 0.98))
        step = (S - 8) / n
        for i, im in enumerate(p):
            put(c, im, 4 + step * (i + 0.5), S / 2, size)
    elif layout == 'lower':                  # the bottom part of a piece: skirt = the lower half of a dress
        im = p[0]
        put(c, im.crop((0, round(im.height * 0.5), im.width, im.height)), S / 2, S / 2, 200)
    elif layout == 'pair':                   # two together: brother = boy + boy
        put(c, p[0], 92, 118, 150)
        put(c, p[1], 164, 140, 150)
    elif layout == 'trio':                   # three together: family = man + woman + child
        put(c, p[0], 74, 112, 130)
        put(c, p[1], 182, 112, 130)
        put(c, p[2], 128, 168, 120)
    elif layout == 'badge':                  # a picture with small signs: Monday = calendar + 1
        put(c, p[0], 112, 112, 196)
        for i, im in enumerate(p[1:]):
            put(c, im, 212 - i * 74, 212, 84)
    elif layout == 'on':                     # first on top of second: cat on chair
        bx, by, bw, bh = put(c, p[1], 128, S - 4, 160, anchor='bottom')
        top = Image.new('RGBA', (S, S), (0, 0, 0, 0))
        put(top, p[0], 128, by + 26, 104, anchor='bottom')
        c.alpha_composite(top)
    elif layout == 'under':                  # first under second: cat under chair
        put(c, p[1], 128, 96, 186)
        put(c, p[0], 128, S - 4, 92, anchor='bottom')
    elif layout == 'above':                  # first well above second: bird above house
        put(c, p[0], 128, 52, 88)
        put(c, p[1], 128, S - 4, 150, anchor='bottom')
    elif layout == 'below':                  # first below second: fish below boat
        put(c, p[1], 128, 82, 150)
        put(c, p[0], 128, S - 4, 82, anchor='bottom')
    elif layout == 'in':                     # first inside second: apple in basket
        put(c, p[1], 128, 150, 210)
        put(c, p[0], 128, 128, 104)
    elif layout == 'behind':                 # first behind second: cat behind box
        put(c, p[0], 150, 118, 120)   # mostly hidden: only the head shows above the front object
        put(c, p[1], 118, 166, 176)
    elif layout == 'front':                  # first in front of second: dog in front of house
        put(c, p[1], 128, 104, 200)
        put(c, p[0], 128, S - 4, 112, anchor='bottom')
    elif layout == 'between':                # first between two of second: cat between trees
        put(c, p[1], 46, 140, 96)
        put(c, p[1], 210, 140, 96)
        put(c, p[0], 128, 160, 92)
    elif layout == 'next':                   # first right next to second: dog next to house
        put(c, p[1], 92, S - 8, 150, anchor='bottom')
        put(c, p[0], 196, S - 8, 104, anchor='bottom')
    elif layout == 'near':                   # first near second (small gap)
        put(c, p[1], 84, S - 8, 150, anchor='bottom')
        put(c, p[0], 212, S - 8, 74, anchor='bottom')
    elif layout == 'far':                    # first far away from second (tiny, in the distance)
        put(c, p[1], 76, S - 6, 140, anchor='bottom')
        put(c, p[0], 214, 150, 36, anchor='bottom')  # tiny and higher up: far away on the horizon
    elif layout == 'this':                   # this: a hand points down at it, close and big
        put(c, p[1], 128, 50, 84)
        put(c, p[0], 128, 172, 150)
    elif layout == 'that':                   # that: a hand points at it, far and small
        put(c, p[1], 62, 140, 96)
        put(c, p[0], 206, 104, 66)
    elif layout.startswith('grid'):          # many = 9 apples, few = 2 apples
        n = int(layout[4:])
        cols = math.ceil(math.sqrt(n))
        rows = math.ceil(n / cols)
        cell = (S - 16) / max(cols, rows)
        for i in range(n):
            r, k = divmod(i, cols)
            put(c, p[0], 8 + cell * (k + 0.5) + (S - 16 - cell * cols) / 2, 8 + cell * (r + 0.5) + (S - 16 - cell * rows) / 2, cell * 0.9)
    elif layout.startswith('freq'):          # always = 5 of 5 ticks, sometimes = 2 of 5, never = 0 of 5
        n = int(layout[4:])
        yes, no = piece('Check mark button'), piece('Cross mark button')
        for i in range(5):
            put(c, yes if i < n else no, 4 + 49.6 * (i + 0.5), S / 2, 44)
        put(c, p[0], 128, 60, 84) if p else None
    else:
        sys.exit(f'unknown layout {layout}')
    return c


def main():
    rows = list(csv.DictReader(open(os.path.join(ROOT, 'curriculum', 'compose.csv'), encoding='utf-8')))
    os.makedirs(os.path.join(ROOT, 'public', 'gallery'), exist_ok=True)
    for r in rows:
        names = [n.strip() for n in r['pieces'].split('+') if n.strip()]
        compose(r['layout'], names).save(os.path.join(ROOT, 'public', 'gallery', f"{r['id']}.png"))
    print(f'composed {len(rows)} pictures')


if __name__ == '__main__':
    main()
