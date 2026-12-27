"""Lavender, the green hills behind a log fence, water cannons, a round sheep in a gold frame, a boat of swimming tubes, the tidal flat."""
from kit import *


def torus(p, R0, r0, n, m, col, at=(0, 0, 0), r=(0, 0, 0), j=.02, plump=0):
    """A ring lying flat round its middle; col(i, k) colours the piece i of n round the ring, k of m round the tube."""
    V, F, C = [], [], []
    for i in range(n):
        a = 2 * PI * i / n
        q = r0 * (1 + plump * (1 if i % 2 else -1))
        for k in range(m):
            b = 2 * PI * k / m
            V.append(((R0 + q * math.cos(b)) * math.sin(a), q * math.sin(b), (R0 + q * math.cos(b)) * math.cos(a)))
    for i in range(n):
        for k in range(m):
            F.append((i * m + k, (i + 1) % n * m + k, (i + 1) % n * m + (k + 1) % m, i * m + (k + 1) % m))
            C.append(col(i, k))
    return p.add(V, F, C, at, r, j=j)


def fan(p, x, z, w, d, h, c, lean=.12, y=0):
    """A blade of grass: one thin three-sided spike."""
    k = u(0, 6.28)
    p.rod((x, y, z), (x + math.cos(k) * lean, y + h, z + math.sin(k) * lean), w, c, 3, w * .25)


# ---------------------------------------------------------------- lavender: a plant, its stems spread, a long flower on each
STEM, LEAF = [0x76a53f, 0x5b8536, 0x6c9639], [0x5b8536, 0x76a53f, 0x4a6d2f]
VIOLET = [(0xac90ff, 0x8a68ec), (0x9a7cf4, 0x7450d0), (0xc4b0ff, 0x9a7cf4), (0xa486fc, 0x6a48c4)]
for name, n, tall in (('lavender_plant', 7, 1), ('lavender_low', 5, .82)):
    b = part(name, False)
    for i in range(6):
        a = i * PI / 3 + .3
        b.add([(math.cos(a - .5) * .07, 0, math.sin(a - .5) * .07), (math.cos(a + .5) * .07, 0, math.sin(a + .5) * .07), (math.cos(a) * .24, .27, math.sin(a) * .24)], [(0, 1, 2)], LEAF[i % 3])
    for i in range(n):
        a, d = i * 2.4, .3 * math.sqrt((i + .3) / n)
        x, z, h = math.cos(a), math.sin(a), tall * u(.44, .62) * (1.12 - d * .7)
        foot, neck = np.array([x * d * .3, .04, z * d * .3]), np.array([x * d, h, z * d])
        up = neck - foot
        up /= np.linalg.norm(up)
        V = [(foot + o).tolist() for o in np.array([(.016, 0, 0), (-.01, 0, .014), (-.01, 0, -.014)])] + [(neck + o).tolist() for o in np.array([(.016, 0, 0), (-.01, 0, .014), (-.01, 0, -.014)])]
        b.add(V, [(0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], STEM[i % 3])
        light, dark = VIOLET[i % 4]
        top = neck + up * tall * u(.26, .34)
        mid = neck + up * .1
        q = [mid + np.array(o) for o in ((.078, 0, 0), (0, 0, .078), (-.078, 0, 0), (0, 0, -.078))]
        b.add([top.tolist(), *[v.tolist() for v in q], (neck - up * .03).tolist()], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)], [light, light, light, light, dark, dark, dark, dark], j=.05)
p = part('lavender_phone')
p.box(.2, .36, .045, 0x3c3c58, 0, .1, 0, j=.02)
p.box(.165, .3, .012, 0xd4ecf6, 0, .1, .026, j=0)
p.box(.07, .07, .02, 0x24264e, .045, .22, -.03, j=0)
w = part('lavender_wing')                                                        # one wing of a butterfly, along +x from its body
w.add([(0, 0, .03), (.13, 0, .13), (.17, 0, .02), (.05, 0, -.02), (.12, 0, -.1), (.03, 0, -.09)], [(0, 1, 2, 3), (3, 2, 4, 5)], [0xfff39c, 0xffffff], j=.02)

# ---------------------------------------------------------------- hills
GREEN = [0x76a53f, 0x8bb747, 0xa3c94f]


class Hill:
    """A soft hump: a and b its half width and depth, h its height."""

    def __init__(self, name, a, b, h, seed, n=22, m=7, greens=GREEN):
        self.a, self.b, self.h, self.s, self.p = a, b, h, seed, part(name)
        V, F, C = [(0, self.y(0, 0), 0)], [], []
        for i in range(1, m + 1):
            for k in range(n):
                t = 2 * PI * (k + .5 * (i % 2)) / n
                x, z = a * i / m * math.sin(t), b * i / m * math.cos(t)
                V.append((x, self.y(x, z), z))
        tone = lambda i, k: greens[min(2, max(0, int((1 - i / m) * 2.6 + math.sin(k * 2 * PI / n * 3 + seed) * .55 + u(-.35, .35) + .35)))]
        for k in range(n):
            F.append((0, 1 + k, 1 + (k + 1) % n))
            C.append(tone(0, k))
        for i in range(1, m):
            for k in range(n):
                p, q = 1 + (i - 1) * n, 1 + i * n
                k2, o = (k + 1) % n, i % 2
                if o:
                    F += [(p + k, q + k2, p + k2), (p + k, q + k, q + k2)]
                else:
                    F += [(p + k, q + k, p + k2), (p + k2, q + k, q + k2)]
                C += [tone(i, k), tone(i, k)]
        self.p.add(V, F, C, j=.03)

    def y(self, x, z):
        d = (x / self.a) ** 2 + (z / self.b) ** 2
        return 0 if d >= 1 else self.h * (.45 * (1 - d) + .55 * (.5 + .5 * math.cos(PI * math.sqrt(d)))) * (1 + .05 * math.sin(x * 2.1 + self.s) + .05 * math.sin(z * 2.7 + self.s * 2))

    def path(self, pts, w=.13, c=(0xf2dfb4, 0xe8d0b0, 0xddc695)):
        """A sandy way laid over the hill; pts are places on it, joined by a smooth line."""
        P, q = [np.array(v, float) for v in pts], []
        P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]
        for i in range(1, len(P) - 2):
            for s in range(6):
                t = s / 6
                q.append(.5 * (2 * P[i] + (P[i + 1] - P[i - 1]) * t + (2 * P[i - 1] - 5 * P[i] + 4 * P[i + 1] - P[i + 2]) * t * t + (3 * P[i] - P[i - 1] - 3 * P[i + 1] + P[i + 2]) * t ** 3))
        q.append(P[-2])
        V, F = [], []
        for i, v in enumerate(q):
            d = q[min(i + 1, len(q) - 1)] - q[max(i - 1, 0)]
            d /= np.linalg.norm(d)
            e = np.array([-d[1], d[0]]) * w * (1.25 - .6 * i / len(q)) * u(.88, 1.12)
            for g in (v + e, v - e):
                V.append((g[0], max(self.y(*g), .0) + .045, g[1]))
        for i in range(len(q) - 1):
            F.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
        self.p.add(V, F, [c[i % 3] for i in range(len(F))], j=.03)

    def bush(self, x, z, q, c=(0x3a7a4e, 0x41642e, 0x3f8d51)):
        y = self.y(x, z)
        self.p.rock(q, c[0], x, y + q * .55, z, (1.15, .9, 1), 1, j=.12)
        self.p.rock(q * .7, c[1], x + q * .8, y + q * .35, z + q * .15, (1.1, .85, 1), 1, j=.12)
        self.p.rock(q * .62, c[2], x - q * .5, y + q * 1.0, z - q * .1, (1.1, .9, 1), 1, j=.12)


H = Hill('hills_right', 2.6, 1.9, 2.15, 1)
H.path([(-2.0, 1.15), (-1.45, 1.05), (-.95, 1.3), (-.35, 1.25), (-.2, .85), (-.75, .6), (-.7, .2), (-.1, .2), (.15, -.15)], .15)
for q in ((-1.35, .55, .17), (.65, 1.0, .22), (1.35, .55, .17), (.6, .15, .17), (-.55, -.25, .15)):
    H.bush(*q)
H = Hill('hills_left', 2.6, 1.8, 1.8, 3)
for q in ((-1.05, .6, .2), (.55, .95, .16), (1.35, .35, .19), (.5, .05, .2), (-1.7, .75, .14)):
    H.bush(*q)
H = Hill('hills_back', 2.2, 1.0, 1.0, 5, 18, 5, [0x6c9639, 0x76a53f, 0x8bb747])
for q in ((-.95, .15, .2), (-.6, .0, .15), (.75, .1, .22)):
    H.bush(*q)
H = Hill('hills_near', 1.35, .8, .6, 2, 16, 4)
H.bush(.45, .2, .15)
# logs grey from the weather; the rails lie on one another where they meet, as they come
f = part('hills_fence')
LOG, END = [0xd8c8b4, 0xc8b8a4, 0xe1d4c0, 0xc1b09d, 0xd4c4ac, 0xcac0b4], 0xf2dfb4
for x in (-2.25, .0, 2.25):
    f.rod((x, 0, 0), (x + .02, 1.42, 0), .17, [0xc8b8a4, 0xd8c8b4, 0xb8a088, 0xd4c4ac], 8, .155, j=.08)
    f.cyl(.157, .14, .04, 8, END, x + .02, 1.43, 0, j=.04)
for y in (.5, 1.06):
    for i, (a, b) in enumerate(((-3.0, -2.1), (-2.4, .15), (-.15, 2.4), (2.1, 3.0))):
        d = (.05 if i % 2 else -.05)
        f.rod((a, y + d, .14), (b, y + d + (.03 if i % 2 else -.02), .14), .118, LOG, 8, .13, j=.06)
        for e, s in ((a, -1), (b, 1)):
            f.cyl(.1, .1, .02, 8, END, e + s * .008, y + d + (0 if s < 0 else (.03 if i % 2 else -.02)), .14, (0, 0, PI / 2), j=.03)
g = part('hills_tuft')
for i in range(8):
    fan(g, u(-.08, .08), u(-.08, .08), .03, 0, u(.24, .46), [0x8bb747, 0xadc053, 0x6c9639][i % 3], .16)
g = part('hills_daisy')
for i in range(3):
    a = i * 2.2
    x, z, y = math.cos(a) * .12, math.sin(a) * .12, .28 + i * .07
    g.rod((x * .4, 0, z * .4), (x, y, z), .018, 0x6c9639, 3, j=.03)
    g.cyl(.075, .05, .05, 6, 0xffe23c if i != 1 else 0xffffff, x, y, z, (.5, 0, 0), j=.03)
    g.box(.05, .03, .05, 0xffb81c, x, y + .03, z + .02, j=0)

# ---------------------------------------------------------------- splash
c = part('splash_cap')                                                           # a black cap with short hair under it, in place of his own; its origin is where the neck joins the head
HAIR = 0x2e2028
c.ball(.418, .4, .395, 14, 8, HAIR, 0, .345, -.075, j=.07)
for x, w in ((-.27, .07), (-.13, .08), (.02, .075), (.16, .08), (.28, .065)):
    c.rod((x, .56, .3 - abs(x) * .3), (x - .03, .46, .355 - x * x * 1.3), w, HAIR, 5, w * .5, j=.1)
for s in (-1, 1):
    c.box(.05, .19, .13, HAIR, s * .39, .36, .06, j=.1)
    c.box(.13, .034, .03, HAIR, s * .158, .455, .345, (0, 0, s * .05), j=0)
c.frame(0, .5, -.045, (-.1, 0, 0))
c.lathe([(.455, 0), (.462, .1), (.435, .22), (.36, .31), (.23, .37), (.04, .395)], 16, [0x3c3c58, 0x363650], j=.04)
c.lathe([(.466, -.015), (.47, .04)], 16, 0x25263b, j=.03)
c.box(.12, .09, .02, 0xebebed, 0, .17, .455, (-.2, 0, 0), j=0)
c.ball(.04, .03, .04, 6, 3, 0x25263b, 0, .4, 0, j=0)
V = []
for y in (0, -.045):
    for z0 in (0, 1):
        for i in range(7):
            a = (i / 6 - .5) * 1.5
            V.append((math.sin(a) * .46 if not z0 else math.sin(a) * .47, y - .055 * abs(math.sin(a)) ** 2, math.cos(a) * .46 if not z0 else .33 + math.cos(a * 1.35) * .42))
F = [(i, i + 7, i + 8, i + 1) for i in range(6)] + [(14 + i, 15 + i, 22 + i, 21 + i) for i in range(6)] + [(7 + i, 21 + i, 22 + i, 8 + i) for i in range(6)] + [(0, 14, 21, 7), (6, 13, 27, 20)]
c.add(V, F, [0x4e4b5e] * 6 + [0x25263b] * 14, at=(0, .01, 0), r=(-.02, 0, 0), j=.03)
c.frame()
p = part('splash_bag')                                                           # a blue bag on two cords, worn on the back; its origin is the waist
p.box(.86, .74, .2, 0x2f74ac, 0, .0, -.42, j=.03)
p.box(.7, .12, .16, 0x4c98cc, 0, .4, -.42, j=.03)
for s in (-1, 1):
    p.rod((s * .2, .43, -.12), (s * .23, .36, .2), .05, 0x4c98cc, 5, j=.03)
    p.rod((s * .23, .37, .19), (s * .3, .02, .31), .05, 0x4c98cc, 5, j=.03)
    p.rod((s * .3, .04, .31), (s * .42, -.24, .1), .05, 0x4c98cc, 5, j=.03)
    p.rod((s * .42, -.24, .12), (s * .4, -.32, -.34), .05, 0x4c98cc, 5, j=.03)
for i, (coat, dark, hair) in enumerate(((0x2f74ac, 0x1f5484, 0x3c3c58), (0x4c98cc, 0x2f74ac, 0x452e2f), (0x31447f, 0x303455, 0x6b3c28))):
    q = part(f'splash_fan{i}')                                                   # one of the crowd, seen from behind, arms in the air
    q.lathe([(.34, 0), (.33, .2), (.24, .62), (.12, .74)], 9, [coat, dark, coat], j=.06)
    q.ball(.25, .25, .24, 9, 6, hair, 0, .92, 0, j=.08)
    if i == 0:
        q.box(.3, .04, .2, 0x24264e, 0, .92, -.26, j=.03)
    q.ball(.2, .17, .08, 8, 4, 0xe7c7b4, 0, .88, -.19, j=.02)
    for s in (-1, 1):
        q.rod((s * .2, .6, 0), (s * .36, 1.02, -.04), .075, coat, 5, .06, j=.05)
        q.ball(.07, .08, .07, 6, 4, 0xe7c7b4, s * .38, 1.08, -.05, j=.02)
d = part('splash_drop', False)                                                   # a lump of water, long along z
d.ball(.12, .12, .2, 6, 4, [0xa8d4ea, 0xd4ecf6, 0x7cbce0, 0xf4fafd, 0xa8d4ea, 0x7cbce0], j=.03)
r = part('splash_crown', False)                                                  # where it comes down
for i in range(9):
    a = i * 2 * PI / 9
    x, z = math.cos(a), math.sin(a)
    r.rod((x * .2, 0, z * .2), (x * .46, .3 + .16 * (i % 2), z * .46), .085, [0xd4ecf6, 0xa8d4ea, 0xffffff][i % 3], 4, .02, j=.02)
r.cyl(.3, .26, .08, 9, 0xd4ecf6, 0, .03, 0, j=.03)
o = part('splash_ring', False)
torus(o, 1, .035, 18, 4, lambda i, k: 0xd4ecf6)
q = part('splash_cloud', False)
for x, y, z, s in ((0, .2, 0, .5), (.55, .12, .05, .4), (-.55, .1, 0, .42), (.2, .42, -.1, .4), (-.25, .38, -.05, .36), (.95, .02, 0, .26), (-.95, 0, .05, .28)):
    q.ball(s * 1.15, s * .74, s * .8, 11, 6, [0xe1dade] * 33 + [0xcac9cc] * 11 + [0xb5b6cb] * 22, x, y, z, j=0)

# ---------------------------------------------------------------- frame: gold, with a painting in relief; a ball of a sheep in a blue dress
GOLD, PALE, OLD = 0xedb14a, 0xffd84c, 0xbb7c2f
W, HT, Y0 = 3.1, 2.75, .12
f = part('frame_gold')
for s in (-1, 1):
    f.box(.34, HT + .34, .2, GOLD, s * W / 2, Y0 + HT / 2 + .17, 0, j=.04)
    f.box(.12, HT + .1, .28, PALE, s * W / 2, Y0 + HT / 2 + .17, 0, j=.04)
    f.box(W + .34, .34, .2, GOLD, 0, Y0 + .17 + (HT if s > 0 else 0), .0, j=.04)
    f.box(W + .1, .12, .28, PALE, 0, Y0 + .17 + (HT if s > 0 else 0), .0, j=.04)
    f.box(.07, HT - .3, .24, OLD, s * (W / 2 - .19), Y0 + .17 + HT / 2, 0, j=.04)
    f.box(W - .3, .07, .24, OLD, 0, Y0 + .17 + (HT - .19 if s > 0 else .19), 0, j=.04)
    for i in range(6):
        f.rock(.09, [PALE, GOLD][i % 2], s * W / 2, Y0 + .17 + HT * (i + .5) / 6, .16, (1, 1, .7), 0, j=.05)
    for i in range(7):
        for y in (0, HT):
            f.rock(.09, [PALE, GOLD][i % 2], W * ((i + .5) / 7 - .5), Y0 + .17 + y, .16, (1, 1, .7), 0, j=.05)
    for t in (0, 1):                                                             # a shell on each corner
        x, y = s * W / 2, Y0 + .17 + t * HT
        f.ball(.27, .27, .12, 10, 4, [GOLD, PALE], x, y, .1, (PI / 2, 0, 0), j=.04)
        f.ball(.1, .1, .1, 7, 4, OLD, x, y, .26, j=.04)
f.ball(.42, .3, .14, 11, 5, [GOLD, PALE], 0, Y0 + .3 + HT, .06, j=.04)
f.ball(.13, .13, .1, 8, 5, 0xe83440, 0, Y0 + .34 + HT, .2, j=.04)
f.box(W, HT, .08, 0x5a3b3a, 0, Y0 + .17 + HT / 2, -.04, j=.02)
a = part('frame_art', False)                                                     # the painting: everything pressed flat; origin at the middle of its foot
a.box(W - .3, HT - .3, .02, 0x31447f, 0, HT / 2, 0, j=0)
a.box(W - .3, 1.0, .02, 0x1f5484, 0, HT - .6, .006, j=0)
a.box(W - .3, .42, .02, 0x7b4530, 0, .3, .008, j=0)
for i in range(9):
    a.box(u(.3, .6), .05, .01, [0x414f82, 0x2f74ac][i % 2], u(-1.1, 1.1), u(.8, 2.3), .02, (0, 0, u(-.2, .2)), j=.05)
WOOL, WLIT, FACE = 0xe68e76, 0xeca4b4, 0xfde3b3
flat = lambda *q, **k: a.ball(*q, **k)
SKIRT = [0x4c98cc, 0x2f74ac, 0xd4ecf6, 0x2f74ac, 0x4c98cc, 0x7cbce0]
a.ball(1.06, .66, .1, 24, 8, SKIRT, 0, .72, .04, j=.03)
a.ball(.7, .5, .12, 18, 7, [0x4c98cc, 0x2f74ac], 0, 1.2, .06, j=.03)
for s in (-1, 1):
    a.ball(.3, .27, .1, 9, 5, [0xf4fafd, 0xd4ecf6], s * .72, 1.24, .1, j=.03)
    a.ball(.17, .15, .08, 8, 4, WOOL, s * .93, 1.02, .12, j=.05)
    a.ball(.2, .11, .06, 7, 4, 0xe8b89c, s * .56, 1.86, .1, (0, 0, -s * .35), j=.02)
a.ball(.52, .46, .1, 14, 7, [WOOL, WLIT, 0xe68e76], 0, 1.86, .08, j=.05)
a.ball(.27, .26, .08, 10, 6, FACE, 0, 1.78, .14, j=.02)
for i in range(5):
    a.rock(.13, [WLIT, WOOL][i % 2], (i - 2) * .13, 2.12 - abs(i - 2) * .05, .15, (1, 1, .4), 1, j=.04)
for s in (-1, 1):
    a.box(.055, .085, .03, 0x24161e, s * .12, 1.81, .225, j=0)
    a.box(.07, .035, .02, 0xf79a8e, s * .18, 1.71, .21, j=0)
a.box(.09, .04, .03, 0xb84050, 0, 1.66, .22, j=0)
a.ball(.2, .2, .07, 10, 5, [0xffb81c, 0xca8b32], 0, 1.24, .19, j=.04)
a.ball(.08, .09, .05, 8, 4, 0xe83440, 0, 1.24, .25, j=.03)
for i in range(9):
    t = i / 8
    a.rock(.052, 0xffd84c, .16 + t * .85, 1.2 - math.sin(t * PI * .72) * .5 + t * .06, .19, (1, 1, .6), 0, j=.05)
s_ = part('frame_sheep')                                                         # the sheep, as round as it can be, looking along +z
s_.ball(.8, .76, .8, 16, 11, [0xf09484, 0xf4a494, 0xe88474], 0, .88, 0, j=.04)
for i in range(14):
    k, y = i * 2.4, 1 - (i + .5) / 9
    if y < -.4:
        continue
    q = math.sqrt(max(0, 1 - y * y))
    if math.sin(k) * q > .55 and y > -.2:
        continue
    s_.rock(.2, [0xf4a494, 0xe88474, 0xf09484][i % 3], math.cos(k) * q * .68, .88 + y * .66, math.sin(k) * q * .68, sub=1, j=.05)
for x in (-.3, .3):
    s_.box(.15, .2, .15, 0x5a3434, x, .1, .22, j=.04)
    s_.box(.15, .2, .15, 0x5a3434, x, .1, -.22, j=.04)
h = part('frame_head')                                                           # its small face, apart so that it can look about
h.ball(.27, .27, .17, 10, 7, FACE, 0, 0, 0, j=.02)
h.box(.17, .1, .08, 0xf4d4b8, 0, -.09, .15, j=.02)
h.box(.09, .035, .03, 0xc07878, 0, -.055, .2, j=0)
for s in (-1, 1):
    h.ball(.17, .07, .06, 7, 4, 0xe8b89c, s * .36, .07, -.02, (0, 0, -s * .3), j=.02)
    h.box(.055, .1, .03, 0x24161e, s * .11, .06, .15, j=0)
    h.box(.02, .03, .02, 0xffffff, s * .11 - .01, .085, .168, j=0)
    h.box(.08, .04, .02, 0xf79a8e, s * .18, -.04, .13, j=0)
for i in range(4):
    h.rock(.11, [0xf4a494, 0xe88474][i % 2], (i - 1.5) * .11, .24, -.02, sub=1, j=.04)
o = part('frame_bow')                                                            # blue, with a brooch like the one in the painting
for s in (-1, 1):
    o.add([(0, .06, 0), (0, -.06, 0), (s * .3, -.17, .02), (s * .3, .17, .02), (0, 0, .09), (s * .28, 0, .12)], [(0, 3, 5, 4), (1, 4, 5, 2), (3, 2, 5), (0, 1, 2, 3)], [0x4c98cc, 0x2f74ac, 0x1f5484, 0x1f5484], j=.03)
o.ball(.1, .1, .07, 8, 5, 0xffb81c, 0, 0, .1, j=.04)
o.ball(.045, .05, .04, 6, 4, 0xe83440, 0, 0, .165, j=0)
t = part('frame_ticket', False)                                                         # two of them, spread in the hand
for i, (q, z) in enumerate(((-.3, 0), (.16, .03))):
    t.frame(0, 0, z, (0, 0, q))
    t.box(.27, .56, .018, [0x4c98cc, 0x8cc8f4][i], 0, .3, 0, j=0)
    t.box(.27, .02, .022, 0xf4fafd, 0, .2, 0, j=0)
    t.box(.17, .15, .024, 0x2f74ac, 0, .44, 0, j=0)
    t.ball(.05, .05, .02, 7, 4, 0xeca4b4, 0, .44, .012, j=0)
    t.box(.15, .02, .022, 0x4c98cc, 0, .31, 0, j=0)
    t.box(.15, .02, .022, 0x4c98cc, 0, .27, 0, j=0)
t.frame()
l = part('frame_leaflet', False)                                                        # a picture card with the same round figure on it
l.box(.34, .5, .02, 0x31447f, 0, .27, 0, j=0)
l.box(.34, .1, .024, 0x7cbce0, 0, .07, 0, j=0)
l.ball(.11, .1, .02, 9, 5, 0x4c98cc, 0, .24, .012, j=0)
l.ball(.07, .07, .02, 8, 5, 0xeca4b4, 0, .38, .014, j=0)
p = part('frame_post')
p.lathe([(.17, 0), (.17, .05), (.04, .1), (.04, .9), (.075, .94), (.06, 1.02)], 8, [GOLD, PALE], j=.04)
r = part('frame_rope')                                                           # one unit long, hung from both ends
for i in range(10):
    h = lambda x: -.3 * (1 - (2 * x - 1) ** 2)
    r.rod((i / 10, h(i / 10), 0), ((i + 1) / 10, h((i + 1) / 10), 0), .042, [0x992c3a, 0xbb3a48][i % 2], 5)
p = part('frame_puff', False)
p.rock(.2, [0xffffff, 0xf4fafd, 0xe1dade], 0, 0, 0, sub=1, j=.02)

# ---------------------------------------------------------------- boat: swimming tubes, bamboo, tape; the middle is where the two stand
WHITE, SHADE, BLUE, PURPLE, GREY, BAMBOO = 0xffffff, 0xebebed, 0x2f74ac, 0x6c50b0, 0x939bb2, [0xddbb7e, 0xc8ab5f, 0xddc695]
b = part('boat_raft')


def tube(at, r, tape, q=.215, R1=.52):
    n = 20
    torus(b, R1, q, n, 8, lambda i, k: tape.get(i, WHITE if i % 2 else SHADE), at, r, plump=.03)


def bamboo(a, e, w=.055):
    a, e = np.array(a, float), np.array(e, float)
    for i in range(4):
        b.rod((a + (e - a) * i / 4).tolist(), (a + (e - a) * (i + 1) / 4).tolist(), w, BAMBOO[i % 3], 6, w * .92)
        if i:
            b.rod((a + (e - a) * (i / 4 - .012)).tolist(), (a + (e - a) * (i / 4 + .012)).tolist(), w * 1.2, 0xa97339, 6)


# two lie on the water in front, two stand behind them like the letter O
tube((-.8, .2, 1.45), (0, 0, 0), {4: BLUE, 5: BLUE, 6: GREY, 14: BLUE, 15: BLUE, 0: 0xedb14a}, R1=.55)
tube((.8, .2, 1.45), (0, 0, 0), {14: PURPLE, 15: PURPLE, 13: GREY, 4: PURPLE, 5: PURPLE, 1: 0xedb14a}, R1=.55)
tube((-1.42, .82, .5), (PI / 2 - .12, 0, 0), {9: 0xedb14a, 10: 0xffd84c, 11: 0xedb14a, 0: BLUE, 1: BLUE, 19: BLUE})
tube((1.42, .82, .5), (PI / 2 - .12, 0, 0), {9: 0xb5b6cb, 10: 0xe1dade, 11: 0xb5b6cb, 0: PURPLE, 1: PURPLE, 19: PURPLE})
for s in (-1, 1):                                                                # a little crown and drawn wings on each
    for i, c in enumerate((0xe83440, 0x3f8d51, 0x8f78d4)):
        b.add([(-.07, 0, 0), (.07, 0, 0), (0, .15, 0), (0, .04, .05)], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], c, (s * 1.42 + (i - 1) * .16, 1.5 - abs(i - 1) * .05, .6), (0, 0, -(i - 1) * .3))
    for i in range(3):
        for e in (-1, 1):
            b.box(.2, .035, .03, 0x4c98cc, s * 1.42 + e * (.5 + i * .025), .92 - i * .12, .74, (0, 0, e * (.75 - i * .1)), j=0)
bamboo((-2.15, .3, .86), (2.15, .32, .84))
bamboo((-1.75, .4, 1.9), (1.75, .4, 1.94))
for x in (-1.65, 0, 1.65):
    bamboo((x * .95, .32, -.75), (x, .4, 2.3))
bamboo((-1.8, .3, -.6), (1.8, .3, -.62))
for i in range(9):                                                               # the deck
    b.rod((-1.45 + i * .3625, .24, -.72), (-1.45 + i * .3625, .24, .8), .1, BAMBOO[i % 3], 6)
for x in (-1.6, 1.6):
    b.rod((x, .34, .8), (x, .46, .9), .1, WHITE, 6)
f = part('boat_flag')                                                            # the pole; the cloth hangs from its own joint
f.rod((0, 0, 0), (.12, 2.0, 0), .04, 0xddc695, 5, .032)
c = part('boat_cloth')
c.add([(0, .3, 0), (0, -.3, 0), (.4, .14, .06), (.4, -.24, .06), (.86, -.14, -.02)], [(0, 1, 3, 2), (2, 3, 4)], 0xffffff, j=.02)
c.box(.17, .17, .012, 0x4c98cc, .22, -.02, .045, (0, -.15, .4), j=0)
m = part('boat_melon')
m.ball(.29, .27, .28, 16, 9, [0x3a7a4e, 0x8bb747, 0x2e6444, 0xa3c94f], j=.04)
m.rod((0, .26, 0), (.05, .36, .01), .025, 0x718e39, 4, .016)
o = part('boat_buoy')
o.ball(.2, .2, .2, 9, 6, [0xf0642c, 0xff9a4c], 0, .08, 0, j=.03)
o.cyl(.2, .2, .07, 9, 0xffffff, 0, .1, 0, j=.02)
o.rod((0, .25, 0), (0, .42, 0), .03, 0x5d4747, 4)
r = part('boat_ring')                                                           # one more, small, for the sheep
torus(r, .5, .16, 14, 6, lambda i, k: 0xff8cb0 if i % 4 < 2 else WHITE)
w = part('boat_wave', False)                                                     # a curl of foam beside the bow
for i in range(5):
    w.rock(.13 - i * .015, [0xffffff, 0xd4ecf6][i % 2], i * .17, .02 + (i % 2) * .03, i * .06, (1.2, .55, .9), 0, j=.02)

# ---------------------------------------------------------------- tidal
c = part('tidal_camera')                                                         # a small camera that keeps itself level, on its handle
c.rod((0, -.14, 0), (0, .3, 0), .06, 0x73798b, 6, j=.03)
c.box(.03, .15, .08, 0xf4fafd, -.06, .17, 0, j=0)
c.rod((0, .3, 0), (.0, .4, -.1), .045, 0xb5b6cb, 5)
c.rod((.0, .4, -.1), (.0, .53, -.1), .045, 0xb5b6cb, 5)
c.box(.19, .19, .24, 0xe1dade, 0, .55, .02, j=.03)
c.cyl(.075, .075, .07, 8, 0x24264e, 0, .55, .16, (PI / 2, 0, 0), j=.02)
g = part('tidal_mud')
for i in range(9):
    k = i * 2.4
    g.rock(u(.08, .17), [0x4b3946, 0x3c272b, 0x5d4747][i % 3], math.cos(k) * .1 * i ** .7, .02, math.sin(k) * .06 * i ** .7, (1.5, .5, 1), 0)
k_ = part('tidal_crab')
k_.ball(.15, .085, .11, 9, 5, 0xe45c44, 0, .12, 0, j=.05)
for s in (-1, 1):
    k_.box(.03, .07, .03, 0xe45c44, s * .05, .22, .05, j=0)
    k_.box(.045, .045, .045, 0x24161e, s * .05, .26, .055, j=0)
    k_.rod((s * .12, .12, .06), (s * .24, .19, .1), .03, 0xd44c3c, 4)
    k_.ball(.07, .055, .045, 6, 4, 0xf07858, s * .27, .23, .11, j=.04)
    for i in range(3):
        k_.rod((s * .12, .1, .04 - i * .05), (s * .25, .0, .07 - i * .08), .02, 0xd44c3c, 3)
for name, tops in (('tidal_shore_l', [.1, .22, .3, .42, .7, 1.0, 1.12, .98, .74, .62, .58, .5, .4, .34, .3]), ('tidal_shore_r', [.3, .34, .42, .56, .66, .62, .74, .92, .86, .6, .42, .36, .24, .14, .06])):
    q = part(name, False)                                                        # dark land on the far side of the water, flat
    n = len(tops)
    V = [(4.6 * (i / (n - 1) - .5), y, 0) for low in (1, 0) for i in range(n) for y in [(0 if low else tops[i])]]
    q.add(V, [(i, i + 1, i + 1 + n, i + n) for i in range(n - 1)], 0x2a2c4b, j=0)
    for i in range(22):
        t = u(0, n - 1.01)
        y = tops[int(t)] + (tops[int(t) + 1] - tops[int(t)]) * (t % 1)
        q.rock(u(.05, .1), 0x2a2c4b, 4.6 * (t / (n - 1) - .5), y, 0, (1.3, 1, .1), 0, j=0)

# ---------------------------------------------------------------- splash, the stage: kept at the end, so that the chance colours of everything above stay as they are
INK, STEEL, SHINE = 0x25263b, 0x6c7196, 0xb0b8d8
g = part('splash_stage')                                                         # deck, towers, beam and the black back of the screen; the screen itself is a picture the page draws (4.9 by 2.75, its middle at y 2.5, z -.36)
g.box(5.9, .62, 1.3, 0x303455, 0, .31, .1, j=.03)
g.box(6.0, .1, 1.4, 0x4e5380, 0, .66, .1, j=.03)
for i in range(12):
    g.box(.4, .3, .04, [0x3a3f68, 0x454a78][i % 2], -2.7 + i * .491, .3, .77, j=.02)
g.box(5.2, 3.0, .16, INK, 0, 2.5, -.46, j=.02)
for s in (-1, 1):
    for dx, dz in ((-.13, -.13), (.13, -.13), (-.13, .13), (.13, .13)):
        g.rod((s * 2.78 + dx, .7, -.4 + dz), (s * 2.78 + dx, 4.5, -.4 + dz), .035, SHINE, 4, j=.04)
    for i in range(8):
        y, k = .75 + i * .47, 1 if i % 2 else -1
        g.rod((s * 2.78 - .13 * k, y, -.27), (s * 2.78 + .13 * k, y + .45, -.27), .026, STEEL, 4, j=.04)
    for i in range(4):                                                           # loudspeakers, hung in a curve
        g.box(.5, .3, .34, INK, s * 3.2, 3.5 - i * .32, -.3 + i * .03, (.05 * i, 0, 0), j=.04)
        g.box(.4, .2, .03, 0x4e5380, s * 3.2, 3.5 - i * .32, -.11 + i * .03, (.05 * i, 0, 0), j=.04)
for y, z in ((4.3, -.27), (4.56, -.27), (4.3, -.53)):
    g.rod((-2.95, y, z), (2.95, y, z), .035, SHINE, 4, j=.04)
for i in range(13):
    k = 1 if i % 2 else -1
    g.rod((-2.86 + i * .44, 4.43 - .13 * k, -.27), (-2.42 + i * .44, 4.43 + .13 * k, -.27), .024, STEEL, 4, j=.04)
for i in range(6):
    g.cyl(.1, .07, .18, 7, INK, -2.1 + i * .84, 4.2, -.2, (.5, 0, 0), j=.03)
b = part('splash_edge', False)                                                   # the strip of light along the deck
b.box(5.92, .09, .05, 0xffffff, 0, .56, .81, j=0)
c = part('splash_cannon')                                                        # a water cannon looking up; its mouth is at y .5
c.box(.34, .12, .34, INK, 0, .06, 0, j=.04)
c.cyl(.13, .1, .36, 8, 0x2f74ac, 0, .28, 0, j=.04)
c.cyl(.13, .13, .07, 8, 0xffd84c, 0, .47, 0, j=.02)

m = part('splash_singer')                                                        # round, in a white suit and black glasses, hair combed back; stands on y 0
SUIT, SKIN, BLACK = 0xf4f6fb, 0xf0c8a8, 0x25263b
for s in (-1, 1):
    m.rod((s * .15, .42, 0), (s * .24, .06, .02), .13, SUIT, 7, .11, j=.03)
    m.ball(.12, .08, .17, 7, 4, BLACK, s * .25, .06, .06, j=.02)
m.ball(.35, .42, .31, 12, 7, SUIT, 0, .74, 0, j=.02)
m.box(.13, .38, .04, 0x2f74ac, 0, .86, .28, (-.12, 0, 0), j=.02)
for s in (-1, 1):
    m.box(.07, .34, .05, 0xc8d4ec, s * .11, .9, .28, (-.12, 0, s * -.25), j=.02)
m.ball(.31, .3, .29, 14, 8, SKIN, 0, 1.38, 0, j=.015)
m.ball(.325, .25, .3, 14, 6, BLACK, 0, 1.47, -.045, (-.35, 0, 0), t1=PI * .56, j=.04)
for s in (-1, 1):
    m.box(.2, .13, .05, 0x14142a, s * .125, 1.4, .275, (0, s * .22, 0), j=0)
    m.box(.05, .035, .02, 0xffffff, s * .125 - .04, 1.43, .31, (0, s * .22, 0), j=0)
m.box(.1, .03, .05, 0x14142a, 0, 1.42, .3, j=0)
m.box(.15, .06, .03, 0x8c2f3c, 0, 1.22, .27, j=0)
a = part('splash_arm')                                                           # from the shoulder straight up, the hand at y .56
a.rod((0, 0, 0), (0, .46, 0), .1, SUIT, 7, .08, j=.02)
a.ball(.085, .09, .085, 7, 5, SKIN, 0, .53, 0, j=.01)
