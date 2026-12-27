"""Builds the greeting card of the first screen and exports blender/card.raw.glb (then: node blender/pack.mjs card).

  blender -b --factory-startup --python blender/card.py

The card is a relief of small blocks: a picture of cells, each with a colour and a height. Light, shadow and the bright
edges are worked out here and kept in the colours. y-up, facing +z, one unit is 16 cells.
"""
import bpy, math, os
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = 1 / 16
W, H, B = 104, 136, 8                                   # cells across and up, and the width of the frame
RED, RED2, WINE, GOLD, GOLD2, PALE = 0xd2384c, 0xbc2c42, 0x8a1f36, 0xffc94e, 0xd98a34, 0xfff0b8
rgb = lambda h: np.array([(h >> s & 255) / 255 for s in (16, 8, 0)])
X, Y = np.meshgrid(np.arange(W) - W / 2 + .5, np.arange(H) - H / 2 + .5)     # [row from the bottom, column]
col, hgt = np.zeros((H, W, 3)), np.zeros((H, W), int)


def put(mask, c, h, top=True):
    """Paint cells; top: only where the new piece is not under something higher."""
    h = np.broadcast_to(np.asarray(h), mask.shape)
    m = mask & (h >= hgt) if top else mask
    col[m], hgt[m] = rgb(c), h[m]


def disc(x, y, r, c, h, dome=0, sy=1):
    d = np.hypot(X - x, (Y - y) / sy) / r
    put(d < 1, c, h + np.round(dome * np.sqrt(np.clip(1 - d * d, 0, 1))).astype(int))


def rows(pic, x, y, key, h, flip=False):
    """A small picture written as text, its lower left corner at x, y."""
    for j, line in enumerate(reversed(pic)):
        for i, ch in enumerate(line[::-1] if flip else line):
            if ch in key:
                c, up = key[ch]
                put((np.floor(X) == x + i) & (np.floor(Y) == y + j), c, h + up)


# ---------------------------------------------------------------- the frame
ax, ay = np.abs(X), np.abs(Y)
edge = np.minimum(W / 2 - ax, H / 2 - ay)                # cells from the outer edge
frame = edge < B
put(frame, WINE, 7)
put(frame & (edge < 2), GOLD, 9)
put(frame & (edge > 6), GOLD, 9)
put(frame & (edge > 3) & (edge < 5) & ((np.floor(X + Y) % 6) < 3), RED, 8)
for sx in (-1, 1):
    for y in range(-54, 55, 18):
        disc(sx * (W / 2 - 4.5), y, 2.2, GOLD, 9, 2)
for sy in (-1, 1):
    for x in range(-36, 37, 18):
        disc(x, sy * (H / 2 - 4.5), 2.2, GOLD, 9, 2)
# corners: stepped gold brackets
cx, cy = W / 2 - ax, H / 2 - ay
for k, (a, c, h) in enumerate(((15, GOLD2, 10), (13, GOLD, 11))):
    put(frame & (cx < a) & (cy < a), c, h)
put(frame & (cx > 3) & (cy > 3) & (cx < 6) & (cy < 6), RED, 13)

# ---------------------------------------------------------------- the two doors
door = ~frame
put(door, RED, 2)
put(door & ((np.floor(X) + np.floor(Y)) % 8 == 0) & ((np.floor(X) - np.floor(Y)) % 8 == 0), WINE, 2)
put(door & ((np.floor(X) + np.floor(Y)) % 8 == 4) & ((np.floor(X) - np.floor(Y)) % 8 == 4), RED2, 2)
in_ = np.minimum(np.minimum(W / 2 - B - ax, H / 2 - B - ay), ax)               # from the edges of each door, the seam too
put(door & (in_ < 1), GOLD2, 4)
put(door & (in_ > 2) & (in_ < 3), GOLD, 4)

# the window with the painting: sun and moon over five peaks, sunk into the door under a gold rim
arch = lambda g: (ax < 36 + g) & (Y > -42 - g) & ((Y < 18) | (((X / (36 + g)) ** 2 + ((Y - 18) / (31 + g)) ** 2) < 1))
put(arch(3) & door & (ax > 1), GOLD2, 5)
put(arch(2) & door & (ax > 1), GOLD, 6)
win = arch(0) & door
for lo, c in ((-99, 0x8a6ac8), (2, 0x5c5ab8), (16, 0x3f4aa0), (30, 0x2b3580)):
    put(win & (Y + (np.floor(X) % 2) * 1.5 > lo), c, 0, top=False)
for x, y in ((-9, 41), (12, 43), (-30, 13), (31, 12), (3, 34), (-6, 27), (-13, 35), (14, 34), (7, 24), (-32, 26), (33, 23)):
    put((np.floor(X) == x) & (np.floor(Y) == y), PALE, 1)

disc(-22, 29, 8.5, 0xf4c873, 2)
disc(-22, 29, 7.4, 0xfff3cf, 3, 3)
disc(-24, 31, 1.7, 0xf2d79a, 7)
disc(-20, 27, 1.3, 0xf2d79a, 7)
disc(22, 29, 8.5, GOLD, 2)
disc(22, 29, 7.2, 0xff5a3c, 3, 3)


def cloud(x, y, h, flip=False, c=0xffffff, s=0xf4b8d0):
    k = {'x': (c, 1), 'o': (s, 0), 'g': (GOLD, 2)}
    rows(['.....ggg.........', '...ggxxxgg..ggg..', '..gxxoooxxggxxxg.', '.gxxoxxxoxxxxooxg', 'gxxxoxoxoxxxoxoxg', 'gxxxxoxxxxxxxoxxg', '.gggggggggggggggg'], x, y, k, h, flip)


cloud(-37, 14, 4)
cloud(20, 14, 4, True)
cloud(-15, 34, 3)

for x, top, wide, h, c, lit in ((0, 16, 17, 1, 0x3f78c0, 0x6aa6e0), (-15, 9, 14, 2, 0x2f8a78, 0x5cc09a), (15, 9, 14, 2, 0x2f8a78, 0x5cc09a), (-29, 4, 14, 3, 0x2c5fae, 0x5a94dc), (29, 4, 14, 3, 0x2c5fae, 0x5a94dc)):
    t = top - 40 * (np.abs(X - x) / wide) ** 1.55
    m = win & (Y < t) & (Y > -36)
    put(m, c, h)
    put(m & (t - Y < 7) & (X < x + 1), lit, h)
    put(m & (t - Y < 1.8), GOLD, h + 1)
    put(m & (np.floor(t - Y) % 7 == 5), lit, h)
for sx in (-1, 1):                                       # waterfalls between the peaks
    m = win & (np.abs(X - sx * 21.5) < 1.6) & (Y < -7) & (Y > -34)
    put(m, 0xe8f6ff, 5)
    put(m & (np.floor(Y + X) % 3 == 0), 0x9ad0f0, 5)
for sx in (-1, 1):                                       # a red pine on each side
    for y in range(-34, 2):
        put(win & (np.floor(Y) == y) & (np.abs(X - sx * (32 - 2.2 * math.sin((y + 34) / 7))) < 1.5), 0xb04a30, 6)
    for x, y, r in ((32, 3, 5.5), (27, -3, 4.6), (34, -9, 4.6), (28, -14, 4)):
        for g, c, h in ((0, 0x1f6048, 7), (-1.2, 0x2f8a56, 8)):
            m = win & (((X - sx * x) / (r + g)) ** 2 + ((Y - y) / ((r + g) * .55)) ** 2 < 1)
            put(m, c, h)
        put(win & (np.abs(X - sx * x + 1) < r * .45) & (np.floor(Y) == y + 1), 0x7cc860, 9)
# waves, each row in front of the last
for k in range(4):
    y0 = -26 - k * 4.6
    d = np.hypot((X + (k % 2) * 6) % 12 - 6, (Y - y0 + 6) * 1.05)
    m = win & (Y < y0) & (Y > y0 - 9) & ((d < 6.6) | (Y < y0 - 5))
    for r, c in ((99, 0x2b4fa8), (5.6, 0xe8f6ff), (4.6, 0x3f86d0), (3.0, 0x9ad8f0), (2.0, 0x2b4fa8)):
        put(m & (d < r), c, 6 + k)
    put(m & (d < 6.6) & (d >= 5.6), 0xffffff, 7 + k)

# the red sheep of 2027, one on each door, looking at one another
SHEEP = ['............hh..', '...wwwww...hhff.', '..wwwwwwww.wffkf', '.wwwswwwswwwffff', 'wwswwwswwwwwpfn.', 'wwwwswwwswwww...', '.wwwwwswwwww....', '..wwwwwwwww.....', '...ll...ll......', '...ll...ll......']
key = {'w': (0xff8fa4, 3), 's': (0xe85a78, 2), 'h': (GOLD, 4), 'f': (0xfbe0c8, 4), 'k': (0x2a1a2c, 4), 'p': (0xff7a90, 4), 'n': (0xe85a78, 4), 'l': (0x6a3040, 1)}
rows(SHEEP, -27, -33, key, 9)
rows(SHEEP, 11, -33, key, 9, True)


def peony(x, y, r, c, h):
    dark, mid, lit = c
    for ring, (n, q, s, colr, up) in enumerate(((8, .70, .44, dark, 0), (7, .46, .40, mid, 2), (5, .22, .34, lit, 4))):
        for i in range(n):
            a = 2 * math.pi * (i + ring * .5) / n + .2
            disc(x + math.cos(a) * r * q, y + math.sin(a) * r * q, r * s, colr, h + up, 2)
            disc(x + math.cos(a) * r * (q + .16), y + math.sin(a) * r * (q + .16), r * .13, 0xffe0e6 if ring else mid, h + up + 2)
    disc(x, y, r * .2, GOLD, h + 7, 1)


def leaf(x, y, a, L, h):
    u, v = (X - x) * math.cos(a) + (Y - y) * math.sin(a), -(X - x) * math.sin(a) + (Y - y) * math.cos(a)
    m = (u > 0) & (u < L) & (np.abs(v) < L * .27 * np.sin(np.clip(u / L, 0, 1) * math.pi) ** .7) & door & (ax > 1)
    put(m, 0x2f8a56, h)
    put(m & (v > 0), 0x54b86a, h)
    put(m & (np.abs(v) < .55), GOLD, h + 1)


PINK, ROSE, CREAM = (0xd83a6c, 0xff7aa0, 0xffb8cc), (0xb82444, 0xf0506a, 0xff98a4), (0xf0a860, 0xffe0b0, 0xfffaf0)
for sx in (-1, 1):
    for x, y, a, L in ((30, -45, .9, 15), (18, -50, 2.2, 12), (30, -47, 2.5, 17), (12, -53, .4, 9), (37, -38, 1.7, 12)):
        leaf(sx * x, y, a if sx > 0 else math.pi - a, L, 8)
    peony(sx * 32, -46, 9.5, PINK, 9)
    peony(sx * 16, -51, 6.6, CREAM, 9)
    # upper corners: clouds of good luck, and plum blossom
    k = {'x': (GOLD, 2), 'o': (0xf06a5c, 1)}
    rows(['.....xxxx........', '...xxoooox.......', '..xooooooox.xxx..', '.xoooooooooxooox.', 'xooooxxxooooooox.', 'xoooxoooxoooooox.', 'xoooxoxoxooxxxoxx', '.xooxoooooxoooxox', '..xxoxxxxxooooxx.', '....x.....xxxx...'], -41 if sx < 0 else 24, 46, k, 3, sx > 0)
    for i in range(30):
        disc(sx * (40 - i * .75), 33 + i * .28 + math.sin(i / 3) * 1.4, 1.1, 0x7a3428, 6)
    for x, y, c in ((40, 39, 0xffffff), (33, 41, 0xffa0bc), (25, 47, 0xffffff), (20, 41, 0xffa0bc)):
        for i in range(5):
            a = 2 * math.pi * i / 5 + 1.57
            disc(sx * x + math.cos(a) * 1.9, y + math.sin(a) * 1.9, 1.6, c, 7, 1)
        disc(sx * x, y, .9, GOLD, 10)
seam = door & (ax < 1)
put(seam, GOLD2, 4, top=False)

# ---------------------------------------------------------------- light: from the upper left, with shadows and bright edges
pad = lambda a, dx, dy: a[np.clip(np.arange(H) + dy, 0, H - 1)][:, np.clip(np.arange(W) + dx, 0, W - 1)]
shade = np.ones((H, W))
for k in range(1, 11):
    shade = np.where(pad(hgt, -k, k) > hgt + k * 1.05, .60, shade)
near = sum((pad(hgt, a, b) > hgt + 1).astype(float) for a in (-1, 0, 1) for b in (-1, 0, 1)) / 8
shade *= 1 - .3 * near
shade = np.where((pad(hgt, -1, 0) < hgt) | (pad(hgt, 0, 1) < hgt), shade * 1.16, shade)
shade = np.where((pad(hgt, 1, 0) < hgt) | (pad(hgt, 0, -1) < hgt), shade * .88, shade)
lit = np.clip(np.round(col * shade[..., None] * 40) / 40, 0, 1)


class Part:
    def __init__(self, name):
        self.name, self.v, self.f, self.c = name, [], [], []

    def quad(self, pts, c):
        n = len(self.v)
        self.v += [tuple(p) for p in pts]
        self.f.append(tuple(range(n, n + len(pts))))
        self.c.append(np.clip(np.asarray(c, float), 0, 1))


def relief(name, mask, ox, back=None, depth=3):
    """The cells of mask as one mesh, x measured from cell ox; equal neighbours become one face."""
    p, done = Part(name), np.zeros((H, W), bool)
    Z = lambda h: (h + depth) * C * .8
    px, py = lambda i: (i - W / 2 - ox) * C, lambda j: (j - H / 2) * C
    same = lambda j, i, j0, i0: mask[j, i] and not done[j, i] and hgt[j, i] == hgt[j0, i0] and np.array_equal(lit[j, i], lit[j0, i0])
    for j in range(H):
        for i in range(W):
            if not mask[j, i] or done[j, i]:
                continue
            a = i
            while a + 1 < W and same(j, a + 1, j, i):
                a += 1
            b = j
            while b + 1 < H and all(same(b + 1, q, j, i) for q in range(i, a + 1)):
                b += 1
            done[j:b + 1, i:a + 1] = True
            z = Z(hgt[j, i])
            p.quad([(px(i), py(j), z), (px(a + 1), py(j), z), (px(a + 1), py(b + 1), z), (px(i), py(b + 1), z)], lit[j, i])
    g = lambda j, i: hgt[j, i] if 0 <= j < H and 0 <= i < W and mask[j, i] else -depth
    for (dx, dy, k) in ((-1, 0, .8), (1, 0, .5), (0, 1, .95), (0, -1, .42)):
        for j, i in zip(*np.nonzero(mask)):
            lo = g(j + dy, i + dx)
            if lo >= hgt[j, i]:
                continue
            z0, z1 = Z(lo), Z(hgt[j, i])
            if dx:
                x = px(i + (dx > 0))
                q = [(x, py(j), z0), (x, py(j + 1), z0), (x, py(j + 1), z1), (x, py(j), z1)]
            else:
                y = py(j + (dy > 0))
                q = [(px(i), y, z0), (px(i + 1), y, z0), (px(i + 1), y, z1), (px(i), y, z1)]
            p.quad(q if dx > 0 or dy < 0 else q[::-1], col[j, i] * k)
    if back is not None:                                 # the inside of a door: gold paper with a lattice
        js, is_ = np.nonzero(mask)
        x0, x1, y0, y1 = is_.min(), is_.max() + 1, js.min(), js.max() + 1
        for j in range(y0, y1, 2):
            for i in range(x0, x1, 2):
                e = min(i - x0, x1 - 2 - i, j - y0, y1 - 2 - j)
                c = rgb(GOLD) if e < 2 else rgb(0xe07a3c) if e < 4 else rgb(0xffe6a8) if ((i + j) // 2 % 6 and (i - j) // 2 % 6) else rgb(0xf4b860)
                p.quad([(px(i), py(j), 0), (px(i), py(j + 2), 0), (px(i + 2), py(j + 2), 0), (px(i + 2), py(j), 0)], c)
    return p


parts = [relief('card_frame', frame, 0), relief('card_left', door & (X < 0), -(W / 2 - B), 1), relief('card_right', door & (X > 0), W / 2 - B, 1)]

# ---------------------------------------------------------------- the seal: two pleated rosettes, a medal with the character, a tassel
SUN = np.array([-.5, .62, .6]) / np.linalg.norm([-.5, .62, .6])


def face(p, pts, c, k=1):
    P = np.array(pts, float)
    n = np.cross(P[1] - P[0], P[2] - P[0])
    n /= max(1e-9, np.linalg.norm(n))
    p.quad(pts, np.clip(rgb(c) * (.5 + .68 * max(0, n @ SUN)) * k, 0, 1))


def block(p, x0, x1, y0, y1, z0, z1, c):
    a, b, d, e = (x0, y0), (x1, y0), (x1, y1), (x0, y1)
    face(p, [(*a, z1), (*b, z1), (*d, z1), (*e, z1)], c, 1.1)
    for q, r in ((a, b), (b, d), (d, e), (e, a)):
        face(p, [(*q, z0), (*r, z0), (*r, z1), (*q, z1)], c)


def lathe(p, prof, n, cs, o=(0, 0, 0), axis='z', off=0):
    """prof: radius and height; cs: one colour per band."""
    def at(r, h, k):
        a = 2 * math.pi * (k + off) / n
        return (o[0] + r * math.cos(a), o[1] + r * math.sin(a), o[2] + h) if axis == 'z' else (o[0] + r * math.sin(a), o[1] + h, o[2] + r * math.cos(a))
    for i in range(len(prof) - 1):
        for k in range(n):
            (r0, h0), (r1, h1) = prof[i], prof[i + 1]
            q = [at(r0, h0, k), at(r0, h0, k + 1), at(r1, h1, k + 1), at(r1, h1, k)]
            c = cs[i % len(cs)]
            face(p, (q[:3] if r1 < 1e-6 else [q[0], q[2], q[3]] if r0 < 1e-6 else q), c[k % len(c)] if isinstance(c, tuple) else c)


S = Part('card_seal')
parts.append(S)


def rosette(n, r0, r1, z, deep, c, tip):
    for k in range(2 * n):
        a, b = math.pi * k / n, math.pi * (k + 1) / n
        za, zb = (z, z + deep) if k % 2 == 0 else (z + deep, z)
        for (q0, q1, cc) in ((r0, r1 * .86, c), (r1 * .86, r1, tip)):
            f0, f1 = (q0 - r0) / (r1 - r0), (q1 - r0) / (r1 - r0)
            pt = lambda r, t, zz, f: (r * math.cos(t), r * math.sin(t), z + (zz - z) * (.35 + .65 * f))
            face(S, [pt(q0, a, za, f0), pt(q1, a, za, f1), pt(q1, b, zb, f1), pt(q0, b, zb, f0)], cc)


rosette(24, 1.0, 1.52, .0, .26, 0xe8405a, GOLD)
lathe(S, [(1.2, .2), (1.2, .46), (1.13, .54), (1.05, .54), (1.0, .42), (0, .42)], 40, [GOLD2, GOLD, 0xffe890, WINE, 0xb01c34])
for k in range(20):                                      # beads on the rim
    a = 2 * math.pi * k / 20
    x, y = 1.09 * math.cos(a), 1.09 * math.sin(a)
    block(S, x - .04, x + .04, y - .04, y + .04, .52, .62, 0xffffff if k % 2 else 0xff7a90)
FU = ['..#...#########', '...#...........', '######.#######.', '....#..#.....#.', '...#...#.....#.', '..##...#######.', '.#.##..........', '#..#..#########', '...#..#...#...#', '...#..#...#...#', '...#..#########', '...#..#...#...#', '...#..#...#...#', '...#..#########']
q = .098
for j, line in enumerate(FU):
    for i, ch in enumerate(line):
        if ch == '#':
            x, y = (i - 7.5) * q, (6 - j) * q
            block(S, x, x + q, y, y + q, .42, .74, 0xffe070 if (i + j) % 2 else 0xfff0a0)

T = Part('card_tassel')                                  # hangs from its own origin
parts.append(T)
block(T, -.03, .03, -.3, .05, -.03, .03, GOLD)
for x, y, r in ((0, -.42, .15), (-.17, -.5, .1), (.17, -.5, .1), (0, -.62, .11)):
    lathe(T, [(0, -r), (r * .8, -r * .6), (r, 0), (r * .8, r * .6), (0, r)], 6, [0xe8405a, 0xf8607a, 0xff8a98, 0xffa8b0], (x, y, 0), 'y')
lathe(T, [(0, -.86), (.15, -.82), (.17, -.76), (.1, -.70), (0, -.69)], 8, [GOLD2, GOLD, 0xffe890, GOLD], axis='y')
for i, c in enumerate((0x3f86d0, 0xff6a88, 0x3fae7c)):
    x = (i - 1) * .17
    lathe(T, [(.085, -1.72 + abs(i - 1) * .1), (.07, -1.1), (.06, -.98), (0, -.86)], 6, [c, GOLD, c], (x, 0, 0), 'y')
    lathe(T, [(0, -1.72 + abs(i - 1) * .1), (.085, -1.72 + abs(i - 1) * .1)], 6, [c], (x, 0, 0), 'y')

L = Part('card_lantern')
parts.append(L)
block(L, -.025, .025, -.42, .06, -.025, .025, GOLD)
lathe(L, [(.0, -1.16), (.2, -1.16), (.2, -1.08), (.36, -.98), (.44, -.78), (.36, -.58), (.2, -.48), (.2, -.40), (0, -.40)], 12, [GOLD, GOLD, (0xe83a4c, 0xff6a5c), (0xff5a4c, 0xff9a6c), (0xff5a4c, 0xffa878), (0xe83a4c, 0xff6a5c), GOLD, GOLD], axis='y')
lathe(L, [(.09, -1.72), (.06, -1.3), (.03, -1.16)], 6, [0xf0506a, GOLD], axis='y')

# ---------------------------------------------------------------- export
for o in list(bpy.context.scene.collection.all_objects):
    bpy.data.objects.remove(o)
mat = bpy.data.materials.new('card')
mat.use_nodes = True
nt = mat.node_tree
at = nt.nodes.new('ShaderNodeVertexColor')
at.layer_name = 'Color'
nt.links.new(at.outputs['Color'], nt.nodes.get('Principled BSDF').inputs['Base Color'])
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
for p in parts:
    me = bpy.data.meshes.new(p.name)
    me.from_pydata([(x, -z, y) for x, y, z in p.v], [], p.f)
    n = np.array([len(f) for f in p.f])
    buf = np.ones((n.sum(), 4), np.float32)
    buf[:, :3] = np.repeat(lin(np.array(p.c)), n, axis=0)
    ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
    ca.data.foreach_set('color', buf.ravel())
    me.materials.append(mat)
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(p.name, me))
    print('PART', p.name, 'TRIS', int((n - 2).sum()))
bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT, 'blender', 'card.raw.glb'), export_format='GLB', export_normals=False, export_texcoords=False, export_yup=True,
                          export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_animations=False, export_materials='EXPORT')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'blender', 'card.blend'))
