"""Builds the hanok island, the couple and the sheep, and exports public/models/world.glb.

  blender -b --python blender/build.py

Everything is written in y-up coordinates (the page's) and turned to Blender's z-up when the meshes are made.
Colour lives on the faces: each face is a little off its base colour, then darkened by ambient occlusion.
"""
import bpy, math, os, random
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = random.Random(2027)
u = R.uniform
PI = math.pi


def lin(h):
    c = [((h >> s) & 255) / 255 for s in (16, 8, 0)]
    return np.array([x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c])


def rot(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Y @ X @ Z


class Part:
    """A mesh in the making: vertices, faces and one colour per face."""

    def __init__(self, name, ao=True):
        self.name, self.ao = name, ao
        self.v, self.f, self.c = [], [], []
        self.M, self.o = np.eye(3), np.zeros(3)

    def frame(self, x=0, y=0, z=0, r=(0, 0, 0)):
        self.M, self.o = rot(*r), np.array([x, y, z], float)
        return self

    def add(self, verts, faces, col, at=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1), j=.07):
        P = (np.array(verts, float) * np.array(s)) @ rot(*r).T + np.array(at, float)
        P = P @ self.M.T + self.o
        n = len(self.v)
        self.v += P.tolist()
        cols = col if isinstance(col, list) else None
        for i, f in enumerate(faces):
            self.f.append([n + k for k in f])
            base = lin(cols[i % len(cols)] if cols else col)
            self.c.append(np.clip(base * (1 + u(-j, j)), 0, 1))
        return self

    def box(self, w, h, d, c, x, y, z, r=(0, 0, 0), j=.07):
        a, b, e = w / 2, h / 2, d / 2
        V = [(-a, -b, -e), (a, -b, -e), (a, b, -e), (-a, b, -e), (-a, -b, e), (a, -b, e), (a, b, e), (-a, b, e)]
        F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (3, 7, 6, 2), (0, 4, 7, 3), (1, 2, 6, 5)]
        return self.add(V, F, c, (x, y, z), r, j=j)

    def cyl(self, r0, r1, h, n, c, x=0, y=0, z=0, r=(0, 0, 0), s=(1, 1, 1), j=.07):
        return self.lathe([(r0, -h / 2), (r1, h / 2)], n, c, x, y, z, r, s, j, cap=True)

    def lathe(self, prof, n, c, x=0, y=0, z=0, r=(0, 0, 0), s=(1, 1, 1), j=.05, cap=True, wave=0, waves=0):
        V, F = [], []
        for (q, h) in prof:
            for k in range(n):
                t = 2 * PI * k / n
                m = q * (1 + (wave * (1 if k % 2 else -1) * h_w(prof, h) if wave else 0))
                V.append((m * math.sin(t), h, m * math.cos(t)))
        for i in range(len(prof) - 1):
            for k in range(n):
                a, b = i * n + k, i * n + (k + 1) % n
                F.append((a, b, b + n, a + n))
        if cap:
            F.append(tuple(range(n))[::-1])
            F.append(tuple(range((len(prof) - 1) * n, len(prof) * n)))
        return self.add(V, F, c, (x, y, z), r, s, j)

    def rod(self, a, b, w, c, n=6, w2=None, j=.07):
        a, b = np.array(a, float), np.array(b, float)
        d = b - a
        L = np.linalg.norm(d)
        d /= L
        q = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0))
        q /= np.linalg.norm(q)
        p = np.cross(q, d)
        V = []
        for (o, k) in ((a, w), (b, w if w2 is None else w2)):
            V += [(o + k * (math.cos(2 * PI * i / n) * q + math.sin(2 * PI * i / n) * p)).tolist() for i in range(n)]
        F = [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
        return self.add(V, F, c, j=j)

    def ball(self, rx, ry, rz, n, m, c, x=0, y=0, z=0, r=(0, 0, 0), t0=0, t1=PI, j=.05, shape=None):
        V, F = [], []
        for i in range(m + 1):
            t = t0 + (t1 - t0) * i / m
            for k in range(n):
                a = 2 * PI * k / n
                p = (rx * math.sin(t) * math.sin(a), ry * math.cos(t), rz * math.sin(t) * math.cos(a))
                V.append(shape(*p) if shape else p)
        for i in range(m):
            for k in range(n):
                a, b = i * n + k, i * n + (k + 1) % n
                if t0 == 0 and i == 0:
                    F.append((a, a + n, b + n))
                elif abs(t1 - PI) < 1e-6 and i == m - 1:
                    F.append((a, a + n, b))
                else:
                    F.append((a, a + n, b + n, b))
        return self.add(V, F, c, (x, y, z), r, j=j)

    def rock(self, q, c, x, y, z, s=(1, 1, 1), sub=0, j=.07):
        t = (1 + 5 ** .5) / 2
        V = [np.array(p, float) / math.hypot(1, t) for p in [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]]
        F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
        for _ in range(sub):
            mid, G = {}, []

            def m(a, b):
                k = (min(a, b), max(a, b))
                if k not in mid:
                    p = V[a] + V[b]
                    V.append(p / np.linalg.norm(p))
                    mid[k] = len(V) - 1
                return mid[k]
            for a, b, e in F:
                p, q2, w = m(a, b), m(b, e), m(e, a)
                G += [(a, p, w), (b, q2, p), (e, w, q2), (p, q2, w)]
            F = G
        A = rot(u(0, 3), u(0, 3), 0)
        P = (np.array(V) @ A.T) * q
        return self.add(P, F, c, (x, y, z), s=s, j=j)


def h_w(prof, h):
    """How deep the pleats are at this height: none at the waist, full at the hem."""
    lo, hi = prof[0][1], prof[-1][1]
    return 1 - (h - lo) / (hi - lo)


parts = []


def part(name, ao=True):
    p = Part(name, ao)
    parts.append(p)
    return p


# ---------------------------------------------------------------- the island
I = part('island')
S = 4.5
for gx in range(9):
    for gz in range(9):
        I.box(1, .34, 1, [0x6a9a48, 0x72a34e, 0x649245][(gx * 2 + gz) % 3], gx - 4, -.17, gz - 4, j=.04)
for (w, h, y, c) in ((8.96, .5, -.58, 0x8a5238), (8.8, .5, -1.05, 0x6e3c30), (8.45, .42, -1.48, 0x4e2a2c)):
    I.box(w, h, w, c, 0, y, 0)
    a = -w / 2
    while a < w / 2 - .1:                                                        # the two sides one sees, laid in uneven blocks
        L = min(u(.35, .95), w / 2 - a)
        for f in (0, 1):
            t, d = u(.86, 1.16), u(.02, .07)
            q = sum(int(min(255, ((c >> k) & 255) * t)) << k for k in (16, 8, 0))
            I.box(d if f else L, h * u(.8, 1.0), L if f else d, q, w / 2 if f else a + L / 2, y, a + L / 2 if f else w / 2, j=.03)
        a += L
for i in range(64):
    a, y, f = u(-4.3, 4.3), u(-1.6, -.45), i % 2
    I.rock(u(.09, .25), [0x9a8478, 0x7a6460, 0xb06a48][i % 3], S - .06 if f else a, y, a if f else S - .06, (1, .7, 1))
for i in range(90):
    a, h, f = u(-4.4, 4.4), u(.08, .34), i % 2
    I.box(.06 if f else u(.12, .4), h, u(.12, .4) if f else .06, 0x5c8a40, S + .01 if f else a, -.3 - h / 2, a if f else S + .01)
# roots and a few hanging tufts under the edge
for i in range(16):
    a, f = u(-4, 4), i % 2
    p = (S - .1, -1.2, a) if f else (a, -1.2, S - .1)
    I.rod(p, (p[0] + u(-.2, .1), -1.9 - u(0, .35), p[2] + u(-.2, .1)), .055, 0x8a5a40, 5, .02)
# beaten-earth yard
STEP = .3
patch = lambda x, z: math.sin(x * 1.7 + 1) + math.sin(z * 2.1) + math.sin((x + z) * 1.1 + 2) + math.sin((x - z) * 2.6) * .6
x = -3.75
while x < 3.95:
    z = -1.5
    while z < 3.98:
        q = math.hypot(x * .92, z - 1.2) + .28 * math.sin(x * 3.1 + z) + .2 * math.sin(z * 4.3 - x)
        if q < 3.1:
            k = patch(x, z) + (1.2 if q > 2.7 else 0)
            I.box(STEP, .07, STEP, 0xb88254 if k > 1.5 else 0xd6a270 if k < -1.1 else 0xc8925f, x, .0, z, j=.012)
        z += STEP
    x += STEP
for i in range(4):
    I.cyl(.27, .25, .09, 7, [0xb4aca2, 0xa49c94][i % 2], -1.25 + i * .5 + (i % 2) * .16, .06, -.5 + i * .42 - (i % 2) * .16, (0, i * .9, 0), j=.03)
for i in range(26):
    a, q = u(0, 6.28), u(2.9, 3.9)
    I.rock(u(.05, .11), [0xa8a098, 0x8e8880][i % 2], max(-4.2, min(4.2, math.cos(a) * q)), .04, max(-1, min(4.2, 1.2 + math.sin(a) * q)), (1, .6, 1))

# woven mat where the couple stand and, in the morning, bow
MC, MW, MD = 1.5, 3.7, 2.15
I.frame(MC, .06, MC, (0, PI / 4, 0))
I.thin = [len(I.f)]
for i in range(int(MW / .185)):
    I.box(.186, .05, MD - .03, [0xe4c274, 0xd8b362][i % 2], -MW / 2 + .0925 + i * .185, 0, 0, j=.015)
for s in (-1, 1):
    I.box(MW, .06, .13, 0xb84250, 0, .004, s * (MD / 2 - .065))
    I.box(.13, .062, MD, 0xb84250, s * (MW / 2 - .065), .004, 0)
I.frame()
I.thin.append(len(I.f))                                                          # lies flat: must not darken the yard tiles it half covers

# hanok
HX, HZ = -1.5, -2.55
I.frame(HX, 0, HZ)
for row in range(2):
    for i in range(9):
        I.box(.54, .19, .3, 0x9a948c, -2.24 + i * .56, .1 + row * .2, 1.42)
    for i in range(5):
        I.box(.3, .19, .54, 0x8e8880, 2.42, .1 + row * .2, 1.1 - i * .56)
I.box(4.9, .4, 2.8, 0xa89c8c, 0, .2, 0)
I.box(1.1, .2, .34, 0xb8b0a4, .15, .1, 1.72)
for i in range(14):
    I.box(.28, .09, .7, 0xa8683c, -1.9 + i * .292, .52, .98, j=.14)
I.box(4.1, 1.55, 1.7, 0xf0e6d0, 0, 1.25, -.12, j=.02)
I.box(4.14, .3, 1.74, 0xb0785a, 0, .6, -.12, j=.05)
for px in (-2.05, -.7, .7, 2.05):
    I.box(.17, 1.65, .17, 0x7a4228, px, 1.28, .78)
    I.box(.17, 1.65, .17, 0x7a4228, px, 1.28, -.95)
for px in (-2.05, .7, 2.05):
    I.box(.17, 1.65, .17, 0x8a4c2e, px, 1.28, 1.26)
    I.box(.26, .1, .26, 0xb8b0a4, px, .45, 1.26)
I.box(4.4, .18, .2, 0x8a4c2c, 0, 2.08, 1.26)
I.box(4.3, .16, .2, 0x8a4c2c, 0, 2.05, .8)
I.box(4.3, .12, .16, 0x8a4c2c, 0, .62, .8)
I.box(.16, .16, 1.9, 0x7a4228, 2.06, 2.05, -.1)
I.box(.16, .12, 1.9, 0x7a4228, 2.06, .95, -.1)
paper = part('paper', False)
paper.frame(HX, 0, HZ)
for px in (-1.37, 0, 1.37):
    paper.box(1.0, 1.1, .05, 0xffffff, px, 1.24, .75, j=0)
    for k in range(5):
        I.box(.045, 1.1, .05, 0x6a3a24, px - .46 + k * .23, 1.24, .79)
    for k in range(4):
        I.box(1.0, .045, .05, 0x6a3a24, px, .78 + k * .32, .79)
    I.box(1.08, .3, .06, 0x7a4a30, px, .74, .785)
    for s in (-1, 1):
        I.rod((px + s * .07, 1.2, .82), (px + s * .07, 1.12, .84), .03, 0xe0b050, 5)
paper.box(.05, .6, .7, 0xffffff, 2.07, 1.45, -.1, j=0)
for k in range(4):
    I.box(.05, .6, .045, 0x6a3a24, 2.1, 1.45, -.4 + k * .2)
for k in range(3):
    I.box(.05, .045, .7, 0x6a3a24, 2.1, 1.2 + k * .25, -.1)
# rubber shoes on the step stone, a sieve and a luck pouch by the door
for (sx, c) in ((-.12, 0xf4f0ea), (.02, 0xf4f0ea), (.24, 0xe8889a), (.36, 0xe8889a)):
    I.box(.1, .07, .22, c, sx, .235, 1.72)
I.cyl(.17, .17, .05, 10, 0xe0b868, -.7, 1.5, .9, (PI / 2, 0, 0))
I.ball(.11, .13, .08, 8, 5, 0xd23c50, .7, 1.45, .92)
I.box(.12, .04, .06, 0xf0c04c, .7, 1.58, .92)
# rafters
for i in range(20):
    I.rod((-2.7 + i * .284, 2.62, .9), (-2.7 + i * .284, 2.2, 1.86), .05, 0x9a5c38, 5)
tile, prof = 0x7c98c4, [(0, 3.55), (.62, 2.98), (1.25, 2.56), (1.95, 2.32)]
lift = lambda x: (abs(x) / 2.86) ** 3 * .32
for side in (1, -1):
    for i in range(27):
        x, up = -2.86 + i * .22, lift(-2.86 + i * .22)
        for k in range(3):
            a, b = prof[k], prof[k + 1]
            for h in range(2 if side > 0 else 1):  # each course of tiles steps down a little
                n = 2 if side > 0 else 1
                p = [a[q] + (b[q] - a[q]) * h / n for q in (0, 1)]
                e = [a[q] + (b[q] - a[q]) * (h + 1) / n for q in (0, 1)]
                U0, U1 = up * (k + h / n) / 3, up * (k + (h + 1) / n) / 3
                I.rod((x, p[1] + U0 - .015, side * p[0]), (x, e[1] + U1 + .015, side * e[0]), .075 if i % 2 else .115, 0x56709c if i % 2 else tile, 6, .085 if i % 2 else .13, j=.1)
        if i % 2 == 0:
            I.cyl(.135, .135, .08, 8, 0x93a4ba, x, 2.32 + up, side * 1.99, (PI / 2, 0, 0))
for i in range(13):
    q = -2.76 + i * .46
    I.box(.45, .2, .32, 0x88a0c4 if i % 2 else 0x7890b6, q, 3.62 + lift(q), 0)
    I.box(.43, .1, .22, 0x74869e, q, 3.77 + lift(q), 0)
for s in (1, -1):
    I.box(.16, .46, .36, 0x6a7c98, s * 3.0, 3.98, 0)
    for q in (1, -1):
        for k in range(3):
            a, b = prof[k], prof[k + 1]
            I.rod((s * 2.95, a[1] + .14 + .11 * k, q * a[0]), (s * 2.95, b[1] + .14 + .11 * (k + 1), q * b[0]), .13, 0x5a6a84, 6)
I.add([(2.4, 2.1, 1.2), (2.4, 2.1, -1.2), (2.4, 3.4, 0), (-2.4, 2.1, -1.2), (-2.4, 2.1, 1.2), (-2.4, 3.4, 0)], [(0, 1, 2), (3, 4, 5)], 0xd8c4a0)
I.box(.05, 1.0, .1, 0x8a4c2c, 2.42, 2.6, 0)
I.box(.05, .1, 1.9, 0x8a4c2c, 2.42, 2.3, 0)
# chimney
for k in range(6):
    I.box(.42, .2, .42, [0xb06a48, 0xa05c40][k % 2], 2.55, .1 + k * .21, -1.55, j=.1)
I.box(.54, .1, .54, 0x627696, 2.55, 1.36, -1.55)
I.cyl(.13, .13, .2, 8, 0x5a4040, 2.55, 1.5, -1.55)
I.frame()


def wall(x0, z0, x1, z1):
    L = math.hypot(x1 - x0, z1 - z0)
    n, a = round(L / .4), math.atan2(-(z1 - z0), x1 - x0)
    for i in range(n):
        t = (i + .5) / n
        x, z = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t
        for k in range(3):
            I.box(.38 + u(-.03, .02), .235, .34, [0xa89484, 0x8e7c74, 0xb8a08a][(i + k * 2) % 3], x, .12 + k * .25, z, (0, a, 0), j=.1)
        I.box(.42, .1, .56, 0x4a5870, x, .8, z, (0, a, 0))
        I.rod((x - math.sin(a) * .3, .86, z - math.cos(a) * .3), (x + math.sin(a) * .3, .86, z + math.cos(a) * .3), .08, 0x5f7090, 6)
        I.box(.42, .1, .12, 0x74869e, x, .95, z, (0, a, 0))


wall(-4.2, .1, -4.2, 4.25)
wall(1.6, -4.2, 4.25, -4.2)
wall(4.2, -4.1, 4.2, -3.0)

# soy jars on a low stone stand
I.box(2.0, .14, 1.7, 0x9a948c, 2.75, .05, -2.95)
for (x, z, s) in ((3.25, -3.4, .5), (2.4, -3.35, .44), (3.35, -2.5, .4), (2.55, -2.55, .36), (1.98, -2.75, .26)):
    I.lathe([(.55 * s, 0), (.86 * s, .5 * s), (.9 * s, .9 * s), (.62 * s, 1.35 * s), (.66 * s, 1.45 * s)], 11, 0x7a4030, x, .12, z)
    I.box(.5 * s, .1 * s, .03, 0xa86048, x + .6 * s, .12 + .9 * s, z + .6 * s, (0, PI / 4, 0))
    I.cyl(.76 * s, .5 * s, .2 * s, 11, 0x5a2e2a, x, .12 + 1.52 * s, z)
    I.cyl(.14 * s, .14 * s, .16 * s, 7, 0x5a2e2a, x, .12 + 1.7 * s, z)

# pine
T = [(-3.3, 0, 2.5), (-3.5, .9, 2.4), (-3.1, 1.7, 2.2), (-3.4, 2.6, 2.1), (-3.2, 3.3, 2.0)]
for i in range(4):
    I.rod(T[i], T[i + 1], .24 - .04 * i, 0x8a4a34, 7, .2 - .04 * i)
for i in range(5):
    I.rod(T[0], (T[0][0] + math.cos(i * 1.3) * .5, 0, T[0][2] + math.sin(i * 1.3) * .5), .09, 0x7a4030, 5, .03)
I.rod(T[2], (-2.4, 2.1, 2.4), .08, 0x8a4a34)
I.rod(T[1], (-4.0, 1.7, 2.9), .07, 0x8a4a34)
for (x, y, z, s) in ((-2.3, 2.25, 2.4, .75), (-4.0, 1.95, 2.9, .62), (-3.6, 2.85, 1.8, .8), (-3.2, 3.55, 2.0, .85), (-2.8, 3.0, 2.7, .55)):
    for k in range(30):
        a, q = k * 2.4, math.sqrt((k + .5) / 30)
        up = (1 - q * q) * .34 + u(-.05, .05)
        I.rock(s * u(.2, .32), 0x5aa25a if up > .24 else 0x438a52 if up > .1 else 0x2f6a4c, x + math.cos(a) * q * .8 * s, y + up * s, z + math.sin(a) * q * .8 * s, (1, .62, 1), 1, .1)
    for k in range(7):
        a = k * .9
        I.rock(s * .3, 0x24524a, x + math.cos(a) * .45 * s, y - .08 * s, z + math.sin(a) * .45 * s, (1, .4, 1), 1, .08)

# persimmon tree, bare but for the fruit left for the magpies
B = [((4.0, 0, -1.5), (3.9, 1.2, -1.55), .13, .1), ((3.9, 1.2, -1.55), (4.05, 2.2, -1.7), .1, .07), ((4.05, 2.2, -1.7), (3.85, 3.0, -1.9), .07, .03),
     ((3.9, 1.2, -1.55), (3.35, 2.1, -1.2), .07, .04), ((3.35, 2.1, -1.2), (3.25, 2.8, -1.35), .04, .02), ((3.35, 2.1, -1.2), (2.9, 2.35, -.95), .035, .015),
     ((4.05, 2.2, -1.7), (4.4, 2.8, -1.2), .05, .02), ((3.96, 1.7, -1.6), (4.4, 2.15, -2.1), .05, .02), ((4.4, 2.15, -2.1), (4.45, 2.6, -2.4), .03, .015), ((4.05, 2.2, -1.7), (3.6, 2.7, -2.1), .04, .02)]
for a, b, w, w2 in B:
    I.rod(a, b, w, 0x6a4238, 5, w2)
for (x, y, z) in ((3.25, 2.68, -1.3), (2.92, 2.2, -.95), (3.86, 2.85, -1.86), (4.4, 2.66, -1.2), (4.43, 2.0, -2.1), (3.62, 2.55, -2.08), (3.55, 1.98, -1.2), (4.2, 2.35, -1.45)):
    I.ball(.12, .1, .12, 7, 4, 0xf07c30, x, y, z)
    I.box(.08, .03, .08, 0x4a6a3a, x, y + .1, z)

# lantern poles; the paper itself is separate, so it can be lit and put out
LAMPS = [(-.35, 4.05, 0, -.55), (4.05, -.35, -.55, 0)]
for i, (x, z, dx, dz) in enumerate(LAMPS):
    I.rod((x, 0, z), (x, 2.5, z), .07, 0x7a4228)
    I.rod((x, 2.45, z), (x + dx, 2.55, z + dz), .05, 0x7a4228)
    I.box(.3, .12, .3, 0x9a948c, x, .05, z)
    X, Z = x + dx, z + dz
    I.box(.34, .06, .34, 0x40282a, X, 2.31, Z)
    I.box(.34, .06, .34, 0x40282a, X, 1.66, Z)
    I.rod((X, 1.66, Z), (X, 1.3, Z), .035, 0xe8a83c, 5)
lr, lb = part('lamp_red', False), part('lamp_blue', False)
for (x, z, dx, dz) in LAMPS:
    lr.cyl(.21, .22, .29, 8, 0xffffff, x + dx, 2.13, z + dz, j=0)
    lb.cyl(.22, .21, .29, 8, 0xffffff, x + dx, 1.83, z + dz, j=0)

# firework mortars in a rack
for i in range(4):
    z = 1.72 - i * .42
    I.cyl(.17, .17, .8, 9, [0xc84454, 0xe0a040, 0x4f86c6, 0x5aa070][i], 4.0, .5, z, j=.05)
    I.cyl(.19, .19, .09, 9, 0xf0d8a0, 4.0, .88, z)
    I.cyl(.175, .175, .1, 9, 0xf4ead0, 4.0, .55, z)
    I.cyl(.12, .12, .02, 9, 0x2a1a2a, 4.0, .93, z)
for q in (-.23, .23):
    I.box(.08, .12, 1.8, 0x8a5a3c, 4.0 + q, .34, 1.09)
for z in (1.98, .2):
    I.box(.56, .5, .09, 0x9a6844, 4.0, .25, z)

# yut board and sticks by the wall
I.frame(-2.35, .06, 1.35, (0, .5, 0))
I.box(.95, .05, .95, 0xf0e6d0, 0, 0, 0, j=.02)
for i in range(6):
    for (a, b) in ((-.38 + i * .152, -.38), (-.38 + i * .152, .38), (-.38, -.38 + i * .152), (.38, -.38 + i * .152)):
        I.box(.06, .02, .06, 0xa03a44, a, .035, b)
for i in range(4):
    I.rod((.66 + i * .13, .02, -.28 + (i % 2) * .1), (.7 + i * .13, .02, .24), .045, [0xc88a50, 0xa86c3c][i % 2], 5)
I.frame()

# ---------------------------------------------------------------- the couple, in pieces that turn at their joints
SKIN = 0xfdd2b8
WAIST, NECK, SHO = 1.28, .44, (.27, .28)


def person(p, man):
    top = 0xa8e4cc if man else 0xffeab0
    rib = 0x3d5a99 if man else 0xc83c50
    hair = 0x2e2028 if man else 0x3a2428
    legs = part(p + 'legs')
    if man:
        for s in (-1, 1):
            legs.lathe([(.15, .1), (.17, .28), (.14, .5)], 7, 0xf2eee6, s * .15, 0, 0)
            legs.box(.2, .12, .36, 0x40282a, s * .15, .06, .06)
            legs.box(.21, .04, .2, 0xf4f0ea, s * .15, .125, .0)
    else:
        for s in (-1, 1):
            legs.box(.15, .09, .3, 0xf4f0ea, s * .13, .05, .42)
    low = part(p + 'lower')
    if man:
        low.lathe([(.47, .32), (.48, .37), (.43, .8), (.34, WAIST), (.3, WAIST + .06)], 12, top, s=(1, 1, .84), j=.035)
        low.lathe([(.485, .3), (.485, .37)], 12, 0x94c8b2, s=(1, 1, .84), j=.02)
        low.rod((-.1, WAIST, .29), (-.2, .34, .4), .018, 0x86b8a2, 4)          # the front panel's edge
        low.rod((.05, WAIST - .02, .295), (.09, .34, .405), .012, 0x94c8b2, 4)
    else:
        n = 26
        low.lathe([(.64, .1), (.66, .16), (.6, .45), (.46, .95), (.34, 1.26), (.32, 1.36)], n, [0xe4525e, 0xd8465a], s=(1, 1, .92), j=.03, wave=.035)
        low.lathe([(.655, .05), (.655, .12)], n, 0xf8f0e6, s=(1, 1, .92), j=.02, wave=.035)
        for k in range(n):                                                       # gold leaf along the hem
            if k % 2 == 0:
                t = 2 * PI * (k + .5) / n
                low.box(.075, .06, .02, 0xf4c85c, .655 * math.sin(t), .27, .605 * math.cos(t), (-.12, t, 0), j=.05)
        low.lathe([(.345, 1.2), (.335, 1.37)], 14, 0xf6ede0, s=(1, 1, .9), j=.02)
    t = part(p + 'torso')
    t.lathe([(.33, -.02 if man else .0), (.335, .1), (.32, .26), (.24, .37), (.11, .43)], 12, top, s=(1, 1, .8), j=.03)
    # collar: the wearer's left panel lies over the right, so the viewer sees the letter y
    t.rod((-.13, .42, .14), (-.03, .3, .245), .034, 0xffffff, 5, j=.01)
    t.rod((.14, .42, .13), (-.13, .1, .29), .037, 0xffffff, 5, j=.01)
    t.rod((.18, .4, .12), (-.09, .07, .3), .026, rib if not man else 0x94c8b2, 5, j=.02)
    # one-looped tie, on the wearer's right
    t.rod((-.13, .08, .31), (-.21, -.44, .43), .042, rib, 4, .05)
    t.rod((-.13, .08, .31), (-.06, -.33, .41), .042, rib, 4, .05)
    t.rod((-.13, .08, .31), (-.31, .05, .27), .045, rib, 4, .05)
    t.box(.1, .09, .07, rib, -.135, .08, .32)
    if not man:
        t.box(.1, .1, .05, 0xf0c04c, .12, -.1, .33)
        t.rod((.12, -.14, .345), (.13, -.44, .43), .035, 0x9a5cc0, 5, .045)
        t.box(.06, .06, .06, 0x5ac0a8, .12, -.02, .315)
    t.rod((0, .38, 0), (0, .56, .01), .1, SKIN, 7, j=.01)
    for s, k in ((1, 'L'), (-1, 'R')):
        a = part(p + 'uarm' + k)
        a.ball(.14, .13, .14, 8, 5, top, 0, 0, 0, j=.03)
        a.rod((0, .02, 0), (0, -.37, 0), .135, top, 8, .125, j=.03)
        f = part(p + 'farm' + k)
        f.ball(.125, .12, .125, 8, 4, top, 0, 0, 0, j=.03)
        f.rod((0, 0, 0), (0, -.32, 0), .125, top, 8, .155, j=.03)
        f.rod((0, -.27, 0), (0, -.34, 0), .158, 0xf4f0ea if man else 0xd24458, 8, .16, j=.02)
        f.rod((0, -.3, 0), (0, -.39, 0), .06, SKIN, 6, j=.01)
        f.box(.115, .15, .095, SKIN, 0, -.44, 0, j=.02)
        f.box(.04, .09, .05, SKIN, -s * .07, -.41, .02, j=.02)
    # head, centred .34 above the neck joint
    h = part(p + 'skin', False)
    jaw = lambda x, y, z: (x * (1 - max(0, -y) * .38), y, z * (1 - max(0, -y) * .18))
    h.ball(.395, .405, .37, 16, 12, SKIN, 0, .34, 0, j=0, shape=jaw)
    for s in (-1, 1):
        h.box(.06, .13, .09, SKIN, s * .39, .31, -.02, j=0)
    h = part(p + 'hair')
    for s in (-1, 1):
        h.ball(.072, .038, .02, 10, 4, 0xf79a8e, s * .245, .212, .318, (.1, s * .62, 0), j=0)
    if man:
        # short hair, brushed over from a side parting
        h.ball(.44, .43, .42, 14, 7, hair, 0, .385, -.045, (-.44, 0, 0), 0, PI * .52, j=.07)
        h.ball(.418, .4, .395, 14, 8, hair, 0, .355, -.082, j=.07)
        for (x, y, w) in ((-.32, .5, .075), (-.22, .54, .085), (-.1, .57, .09), (.03, .585, .09), (.15, .575, .085), (.26, .54, .08), (.33, .49, .07)):
            h.rod((.16 + x * .45, .775, .13), (x, y, .335 - abs(x) ** 2 * 1.35), w, hair, 6, w * .55, j=.12)
        for (a, b, z, q) in ((-.16, .775, .02, .15), (.02, .8, -.02, .17), (.17, .775, .0, .15), (-.06, .78, -.16, .16)):
            h.rock(q, hair, a, b, z, (1.25, .5, 1.1), 1, j=.1)
        for s in (-1, 1):
            h.box(.05, .17, .12, hair, s * .388, .37, .07, j=.1)
        for s in (-1, 1):
            h.box(.13, .034, .03, hair, s * .158, .475, .335, (0, 0, s * .05), j=0)
    else:
        h.ball(.432, .43, .42, 14, 6, hair, 0, .375, -.045, (-.52, 0, 0), 0, PI * .5, j=.08)
        h.ball(.425, .41, .4, 14, 8, hair, 0, .355, -.08, j=.08)
        for s in (-1, 1):                                                        # fringe swept from a centre parting
            h.rod((s * .01, .71, .22), (s * .27, .56, .235), .06, hair, 6, .055, j=.08)
            h.rod((s * .25, .58, .235), (s * .385, .33, .1), .058, hair, 6, .05, j=.08)
            h.box(.12, .026, .03, hair, s * .158, .478, .335, (0, 0, s * .03), j=0)
        h.box(.34, .1, .08, 0xd23c50, 0, .5, -.47)
        for s in (-1, 1):
            h.box(.17, .13, .07, 0xd23c50, s * .12, .5, -.5, (0, 0, s * .3))
            h.box(.09, .34, .05, 0xd23c50, s * .07, .3, -.53, (.05, 0, s * .12))
        # chest-length hair: two locks in front of the shoulders and the fall behind, each hanging from its own joint
        for s, k in ((1, 'L'), (-1, 'R')):
            q = part(p + 'lock' + k)
            q.lathe([(.02, -.78), (.065, -.66), (.085, -.35), (.08, 0), (.05, .1)], 7, hair, s=(1.05, 1, .8), j=.1)
        q = part(p + 'fall')
        q.lathe([(.12, -.86), (.27, -.76), (.34, -.4), (.36, 0), (.3, .14)], 12, hair, s=(1, 1, .42), j=.1)
    face = dict(open=part(p + 'eyes_open', False), closed=part(p + 'eyes_closed', False), happy=part(p + 'eyes_happy', False))
    dark = 0x24161e
    for s in (-1, 1):
        e = face['open']
        e.ball(.054, .086, .03, 12, 8, dark, s * .158, .335, .345, j=0)
        e.ball(.021, .027, .012, 8, 6, 0xffffff, s * .158 - .016, .368, .372, j=0)
        e.ball(.011, .013, .01, 6, 4, 0xe8c8d0, s * .158 + .018, .305, .374, j=0)
        if not man:
            e.box(.05, .026, .03, dark, s * .212, .395, .335, (0, 0, s * .35), j=0)
        for name, d in (('closed', -1), ('happy', 1)):
            e = face[name]
            e.box(.08, .042, .04, dark, s * .158, .325 + d * .026, .355, j=0)
            for q in (-1, 1):
                e.box(.055, .042, .04, dark, s * .158 + q * .058, .325 - d * .006, .348, (0, 0, -q * d * .6), j=0)
    m = part(p + 'mouth_smile', False)
    m.box(.075, .026, .03, 0xb84050, 0, .16, .345, j=0)
    for s in (-1, 1):
        m.box(.045, .026, .03, 0xb84050, s * .05, .171, .342, (0, 0, s * .5), j=0)
    m = part(p + 'mouth_open', False)
    m.box(.13, .035, .03, 0x8a2434, 0, .18, .345, j=0)
    m.box(.1, .06, .03, 0x8a2434, 0, .145, .34, j=0)
    m.box(.07, .028, .035, 0xf08a90, 0, .128, .34, j=0)


person('m_', True)
person('w_', False)

# ---------------------------------------------------------------- red sheep of 2027
b = part('s_body')
for i in range(26):
    b.rock(u(.16, .24), [0xf09484, 0xe88474, 0xf4a494][i % 3], u(-.4, .4), .5 + u(-.16, .2), u(-.2, .2), sub=1, j=.08)
b.rock(.13, 0xf4a494, -.6, .56, 0, sub=1)
l = part('s_legs')
for x in (-.26, .26):
    for z in (-.13, .13):
        l.box(.1, .32, .1, 0x5a3434, x, .16, z)
h = part('s_head')
h.box(.27, .29, .26, 0xf8e0c8, .1, 0, 0, j=.02)
h.box(.1, .16, .2, 0xf4d4b8, .26, -.05, 0, j=.02)
h.box(.03, .03, .1, 0xc07878, .315, -.04, 0, j=0)
for s in (-1, 1):
    h.box(.09, .07, .2, 0xe8b89c, .02, .06, s * .21, (s * .3, 0, 0))
for i in range(5):
    h.rock(.1, 0xf4a494, u(-.04, .1), .17, -.1 + i * .05, sub=1)
o, c = part('s_eyes_open', False), part('s_eyes_closed', False)
for s in (-1, 1):
    o.box(.03, .075, .045, 0x24161e, .24, .05, s * .085, j=0)
    c.box(.03, .025, .075, 0x24161e, .24, .03, s * .085, j=0)

# ---------------------------------------------------------------- a made-up banknote (no real design is copied)
for name, a, c in (('bill_green', 0x6cbf7a, 0x3f8f58), ('bill_gold', 0xf4c45c, 0xd8923c)):
    b = part(name, False)
    b.box(.42, .22, .014, a, 0, 0, 0, j=0)
    for s in (-1, 1):
        b.box(.42, .025, .018, c, 0, s * .0975, 0, j=0)
        b.box(.025, .22, .018, c, s * .1975, 0, 0, j=0)
    b.cyl(.068, .068, .02, 8, 0xfff6e0, 0, 0, 0, (PI / 2, 0, 0), j=0)
    b.box(.03, .07, .024, c, 0, 0, 0, j=0)


# ---------------------------------------------------------------- occlusion, meshes, export
def occlusion(ps, reach=1.1, n=20):
    V, F = [], []
    for p in ps:
        k = len(V)
        V += p.v
        a, b = getattr(p, 'thin', (0, 0))
        F += [[k + i for i in f] for n_, f in enumerate(p.f) if not a <= n_ < b]
    tree = BVHTree.FromPolygons([Vector(v) for v in V], F)
    rs = np.random.default_rng(3)
    d = rs.normal(size=(n, 3))
    d /= np.linalg.norm(d, axis=1)[:, None]
    for p in ps:
        P = np.array(p.v)
        for i, f in enumerate(p.f):
            q = P[f]
            c = q.mean(0)
            nn = np.cross(q[1] - q[0], q[2] - q[0])
            L = np.linalg.norm(nn)
            if L < 1e-9:
                continue
            nn /= L
            w = np.where((d @ nn)[:, None] < 0, -d, d)
            hit = 0
            for r in w:
                h = tree.ray_cast(Vector(c + nn * .012), Vector(r), reach)
                if h[0] is not None:
                    hit += 1 - h[3] / reach
            o = hit / n
            p.c[i] = p.c[i] * (np.array([1, 1, 1]) - np.array([.72, .74, .6]) * min(1, o * 1.25))


occlusion([I])
for pre in ('m_', 'w_', 's_'):
    for p in parts:
        if p.name.startswith(pre) and p.ao:
            occlusion([p], .5, 14)

scene = bpy.data.scenes.new('NewYear2027') if not bpy.app.background else bpy.context.scene
if bpy.app.background:
    for o in list(scene.collection.all_objects):
        bpy.data.objects.remove(o)
mat = bpy.data.materials.new('paint')
mat.use_nodes = True
nt = mat.node_tree
bsdf = nt.nodes.get('Principled BSDF')
at = nt.nodes.new('ShaderNodeVertexColor')
at.layer_name = 'Color'
nt.links.new(at.outputs['Color'], bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value = 1
tris = 0
for p in parts:
    me = bpy.data.meshes.new(p.name)
    me.from_pydata([(x, -z, y) for x, y, z in p.v], [], p.f)
    ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
    buf = np.ones((len(me.loops), 4), np.float32)
    for poly, c in zip(me.polygons, p.c):
        buf[poly.loop_start:poly.loop_start + poly.loop_total, :3] = c
        tris += poly.loop_total - 2
    ca.data.foreach_set('color', buf.ravel())
    me.materials.append(mat)
    ob = bpy.data.objects.new(p.name, me)
    scene.collection.objects.link(ob)
print('TRIS', tris, 'PARTS', len(parts), 'ISLAND', sum(len(f) - 2 for f in I.f))
out = os.path.join(ROOT, 'blender', 'world.raw.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_normals=False, export_texcoords=False, export_yup=True,
                          export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_animations=False, export_materials='EXPORT')

# a readable .blend: the couple and sheep are set out beside the island instead of all sitting on the origin
where = {'m_': (7, 0), 'w_': (9, 0), 's_': (11, 0), 'bill': (13, 0)}
lift_ = {'torso': WAIST, 'skin': WAIST + NECK, 'hair': WAIST + NECK, 'eyes': WAIST + NECK, 'mouth': WAIST + NECK, 'uarm': WAIST + SHO[1], 'farm': WAIST + SHO[1] - .36, 'lock': WAIST + NECK + .3, 'fall': WAIST + NECK + .3}
for p in parts:
    ob = bpy.data.objects[p.name]
    for pre, (x, y) in where.items():
        if p.name.startswith(pre):
            z = next((v for k, v in lift_.items() if k in p.name and pre in ('m_', 'w_')), 0)
            sx = (SHO[0] if p.name.endswith('L') else -SHO[0]) if 'arm' in p.name else (.36 if p.name.endswith('L') else -.36) if 'lock' in p.name else 0
            if p.name == 's_head' or 's_eyes' in p.name:
                sx, z = .5, .62
            ob.location = (x + sx, y, z)
            if any(k in p.name for k in ('closed', 'happy', 'mouth_open')):
                ob.hide_set(True) if not bpy.app.background else setattr(ob, 'hide_viewport', True)
if bpy.app.background:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'blender', 'new-year.blend'))
