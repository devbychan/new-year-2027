"""Autumn: the river park at sunset, the capybara in its hut, rental bikes, a cup of skewers, dawn redwoods, a viewing deck, a tennis court."""
from kit import *


def loft(p, rings, n, col, sq=.72, j=.04):
    """A body along +x. Each ring is (x, middle y, half height, half width); sq under 1 makes it squarer than an ellipse."""
    V, F = [], []
    f = lambda q: math.copysign(abs(q) ** sq, q)
    for x, y, h, w in rings:
        V += [(x, y + h * f(math.cos(2 * PI * (k + .5) / n)), w * f(math.sin(2 * PI * (k + .5) / n))) for k in range(n)]
    m = len(rings)
    C = []
    for i in range(m - 1):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            F.append((a, b, b + n, a + n))
            C.append(col[1] if n * .32 <= k < n * .68 - 1 else col[0] if n * .2 <= k < n * .8 - 1 else col[2])
    F += [tuple(range(n))[::-1], tuple(range((m - 1) * n, m * n))]
    return p.add(V, F, C + [col[0], col[3] if len(col) > 3 else col[0]], j=j)


def panes(p, x, y, z, w, h, cols, rows, pick, fill=(.6, .55), side=False):
    """Windows on a wall that faces +z (or +x), as flat squares just before it."""
    for i in range(cols):
        for q in range(rows):
            a, b = w / cols * fill[0] / 2, h / rows * fill[1] / 2
            s, t = (i + .5) * w / cols - w / 2, (q + .5) * h / rows
            P = [(s - a, t - b), (s + a, t - b), (s + a, t + b), (s - a, t + b)]
            p.add([(x, y + v, z - e) if side else (x + e, y + v, z) for e, v in P], [(0, 1, 2, 3)], pick(i, q), j=.03)


def shine(h):
    """For parts that are drawn without light (see lit() in autumn.js): the colour to write so that this one comes out."""
    c = [min(1, -math.log(1 - min(.93, x)) / 2.7) for x in lin(h)]
    e = [12.92 * x if x <= .0031308 else 1.055 * x ** (1 / 2.4) - .055 for x in c]
    return sum(int(round(x * 255)) << k for x, k in zip(e, (16, 8, 0)))


def islet(p, x0, x1, z0, z1, top, deep, soil=0x7b4530, hid=0):
    """The far shore stands on land of its own, that hangs in the air like the yard does. What is nearer the middle than hid the yard covers."""
    p.box(x1 - x0, .22, z1 - z0, top, (x0 + x1) / 2, -.11, (z0 + z1) / 2, j=.04)
    n = int((x1 - x0) / .55)
    for i in range(n):
        x = x0 + (i + .5) * (x1 - x0) / n
        if abs(x) < hid:
            continue
        p.box((x1 - x0) / n + .04, u(.25, .4), .3, soil, x, -.34, z1 - .2, j=.12)
        for k in range(2):
            p.rock(u(.24, .42), [soil, 0x57342b, 0x8d4a2f][(i + k) % 3], x + u(-.2, .2), -.5 - k * u(.25, .45) * deep, z1 - .45 - k * .3, (1, 1.15, .8), j=.12)


def shrubs(p, x0, x1, z, cols, n, lo=.16, hi=.34):
    for i in range(n):
        q = u(lo, hi)
        p.rock(q, cols[i % len(cols)], x0 + (i + .5) * (x1 - x0) / n + u(-.1, .1), q * .55, z + u(-.12, .12), (1.15, 1, .8), j=.1)


# ---------------------------------------------------------------- picnic
t = part('picnic_tower')                                                         # slim, a little wider at the foot, a dark seam down one edge
t.frame(0, 0, 0, (0, -.5, 0))
S = [(0, .74), (.35, .68), (1.0, .62), (2.2, .58), (3.6, .56), (4.5, .555)]
G = [(0xb8805c, 0), (0xa8704c, 0)]
for i in range(len(S) - 1):
    (y0, a), (y1, b) = S[i], S[i + 1]
    m = max(1, round((y1 - y0) / .22))
    for k in range(m):
        f0, f1 = k / m, (k + 1) / m
        r0, r1, h0, h1 = a + (b - a) * f0, a + (b - a) * f1, y0 + (y1 - y0) * f0, y0 + (y1 - y0) * f1
        d0, d1 = r0 * .62, r1 * .62
        V = [(-r0, h0, d0), (r0, h0, d0), (r0, h0, -d0), (-r0, h0, -d0), (-r1, h1, d1), (r1, h1, d1), (r1, h1, -d1), (-r1, h1, -d1)]
        band = i in (1, 3) and k == 0
        c = [0x6b3c28 if band else G[(k + i) % 2][0], 0x8f3c1b if band else [0xffc860, 0xffb048][(k + i) % 2], 0x7b4530, 0x7b4530]
        t.add(V, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c, j=.03)
    for s, w in ((.985, .045), (.62, .02), (.2, .02), (-.22, .02), (-.64, .02)):  # seams
        V = [(a * s - w, y0, a * .62 + .012), (a * s + w, y0, a * .62 + .012), (b * s + w, y1, b * .62 + .012), (b * s - w, y1, b * .62 + .012)]
        t.add(V, [(0, 1, 2, 3)], 0x51272c if w > .03 else 0x8a5a44, j=.02)
    V = [(a + .012, y0, -a * .1), (a + .012, y0, -a * .22), (b + .012, y1, -b * .22), (b + .012, y1, -b * .1)]
    t.add(V, [(0, 1, 2, 3)], 0x7b4530, j=.02)
t.box(1.13, .1, .71, 0x57342b, 0, 4.55, 0)
t.box(.8, .12, .46, 0x7b4530, 0, 4.65, 0)
t.rod((.1, 4.68, 0), (.1, 5.5, 0), .035, 0x57342b, 5, .02)
t.box(.16, .05, .05, 0x57342b, .1, 5.0, 0)
c = part('picnic_city')
islet(c, -2.6, 3.4, -.9, .7, 0x4a6d2f, 1)
for (x, z, w, h, d, a, wall, roof) in ((-1.55, -.35, .8, 1.5, .6, .42, 0x756259, 0x5d4747), (1.3, -.5, .85, 1.75, .6, .42, 0x81748c, 0x656375), (2.35, -.3, .7, 1.05, .6, .3, 0x906c5a, 0x6b514b), (.95, .1, .6, .7, .5, .3, 0xb57267, 0x79555a), (3.0, -.5, .5, 1.6, .5, .5, 0x786b6c, 0x5d4747)):
    c.frame(x, 0, z, (0, a, 0))
    c.box(w, h, d, wall, 0, h / 2, 0, j=.03)
    c.box(w * 1.04, .06, d * 1.04, roof, 0, h + .02, 0)
    panes(c, 0, .12, d / 2 + .012, w * .92, h - .16, 3, max(2, int(h / .24)), lambda i, q: 0xfde3b3 if (i * 5 + q * 3) % 7 == 0 else 0x4b3946)
c.frame()
shrubs(c, -2.6, 3.4, .5, [0x4a6d2f, 0x5d6a2c, 0x8b5a2c, 0x3a552a], 17, .22, .42)
m = part('picnic_mat', False)
m.box(4.4, .04, 2.6, 0xffffff, 0, .02, 0, j=0)
for i in range(9):
    for k in range(5):
        m.box(.415, .012, .45, 0x6cb0f0 if (i + k) % 2 else 0x88c4f8, -1.94 + i * .485, .042, -1.03 + k * .515, j=.012)
b = part('picnic_bag')                                                           # a brown paper bag, something shiny in it
B = [(-.3, 0, .19), (.3, 0, .19), (.3, 0, -.19), (-.3, 0, -.19), (-.34, .68, .21), (.34, .68, .21), (.34, .68, -.21), (-.34, .68, -.21), (-.32, .4, .1), (.32, .4, .1)]
b.add(B[:8], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], [0xb98a5b, 0x9c652c, 0xa97339, 0xc99a66], j=.03)
b.box(.6, .02, .38, 0x7b4530, 0, .5, 0)
b.box(.7, .05, .03, 0xd8a86c, 0, .665, .215, j=.02)
b.box(.7, .05, .03, 0xc99a66, 0, .665, -.215, j=.02)
for s in (-1, 1):
    b.box(.03, .05, .42, 0xc99a66, s * .345, .665, 0, j=.02)
    b.rod((s * .13, .66, .22), (s * .1, .9, .2), .02, 0x7b4530, 4)
b.rod((-.1, .9, .2), (.1, .9, .2), .02, 0x7b4530, 4)
for (x, z, h) in ((-.17, .02, 0xffd0e0), (.02, -.05, 0xb4a0ec), (.19, .03, 0xffb0c0), (.05, .1, 0xa8d4ea)):
    b.rock(.15, h, x, .66, z, (1, .8, .9), 1, j=.04)
c = part('picnic_cup')                                                           # iced coffee
c.lathe([(.12, 0), (.17, .4)], 10, [0x7b4530, 0x8d4a2f], j=.03)
c.lathe([(.171, .3), (.18, .44)], 10, 0xe7c7b4, j=.02)
c.cyl(.19, .19, .04, 10, 0xffffff, 0, .46, 0, j=0)
c.ball(.16, .11, .16, 10, 3, 0xe8f0f4, 0, .47, 0, t1=PI / 2, j=.02)
c.rod((.02, .5, 0), (.1, .84, .03), .027, 0x30202c, 5)
c.box(.2, .13, .02, 0xffffff, 0, .2, .152, (.12, 0, 0), j=0)
d = part('picnic_tray')                                                          # rice cakes in a red sauce, two sticks across
d.box(.72, .1, .46, 0x25263b, 0, .06, 0)
d.box(.8, .03, .54, 0x303455, 0, .115, 0)
d.box(.68, .02, .42, 0xc03018, 0, .13, 0)
for i in range(11):
    d.rod((-.27 + (i % 4) * .17 + u(-.03, .03), .16, -.13 + (i // 4) * .13), (-.17 + (i % 4) * .17, .17, -.09 + (i // 4) * .13 + u(-.06, .06)), .042, [0xf0642c, 0xe83440, 0xff9a4c][i % 3], 5)
d.rod((-.2, .2, .3), (.42, .22, -.2), .02, 0xe8d0b0, 4)
d.rod((-.12, .2, .33), (.46, .22, -.14), .02, 0xe8d0b0, 4)
p = part('picnic_phone')
p.box(.36, .68, .05, 0xffc4d0, 0, 0, 0, j=.01)
p.box(.13, .13, .03, 0xe0a0b0, -.09, .22, .035, j=.01)
p.cyl(.03, .03, .03, 7, 0x30202c, -.12, .25, .05, (PI / 2, 0, 0))
p.cyl(.03, .03, .03, 7, 0x30202c, -.06, .19, .05, (PI / 2, 0, 0))
s = part('picnic_screen', False)                                                 # the evening sky on it, and the tower
for i, h in enumerate((0x3a2838, 0xf99c2d, 0xf08458, 0xe07c84, 0xb080b0, 0x8070b0)):
    s.box(.3, .101, .012, shine(h), 0, -.253 + i * .101, -.034, j=0)
s.box(.045, .3, .012, shine(0x51272c), -.03, -.09, -.042, j=0)

# ---------------------------------------------------------------- capybara: looks along +x, each piece turns at its own joint
FUR, LOW, TOP, NOSE, PAW = 0xb87e4a, 0xd0a06c, 0xa46a3c, 0x643c30, 0x5a3a2c
FACE = [0xd89c62, 0xe8bc88, 0xc88a50, NOSE]
C4 = [FUR, LOW, TOP]
b = part('capybara_body')                                                        # a barrel; the joint is at the hips
loft(b, [(-.3, .06, .1, .1), (-.26, .05, .24, .2), (-.12, .05, .33, .29), (.12, .04, .35, .32), (.38, .03, .335, .31), (.6, .05, .3, .275), (.76, .1, .235, .215), (.86, .14, .15, .14)], 12, C4, .84)
h = part('capybara_head')                                                        # a brick with a blunt front; the joint is at the neck
loft(h, [(-.16, .02, .15, .15), (-.05, .06, .215, .2), (.1, .08, .22, .205), (.25, .06, .2, .18), (.38, .035, .19, .168), (.49, .02, .175, .16), (.535, .02, .13, .125)], 12, FACE, .66, .02)
h.box(.17, .15, .27, NOSE, .47, .115, 0, (0, 0, -.12), j=.03)                    # the dark top of the muzzle
for s in (-1, 1):
    h.box(.03, .045, .045, 0x1c1014, .562, .12, s * .068, j=0)                   # nostrils, set wide
    h.box(.2, .02, .012, 0x6a4030, .42, -.075, s * .166, (0, s * .1, .1), j=0)   # the mouth, along the side
h.box(.012, .02, .2, 0x5a3428, .54, -.055, 0, j=0)
h.box(.012, .09, .02, 0x5a3428, .546, .0, 0, j=0)
e = part('capybara_eye', False)
e.ball(.066, .074, .026, 8, 6, 0x1c1014, 0, 0, 0, j=0)
e.box(.032, .032, .012, 0xffffff, .018, .026, .024, j=0)
l = part('capybara_lid', False)                                                  # half down, always
l.ball(.08, .03, .036, 8, 5, 0x8e5a30, 0, .068, 0, j=0)
e = part('capybara_ear')
e.ball(.064, .08, .034, 8, 5, 0x8e5a30, 0, .05, 0, j=.03)
e.ball(.038, .05, .024, 7, 4, 0x4a2c28, .012, .05, .018, j=.03)
g = part('capybara_leg')                                                         # a front leg, from the shoulder
g.rod((0, .04, 0), (.01, -.2, 0), .1, FUR, 7, .068, j=.03)
g.rod((.01, -.18, 0), (.02, -.34, 0), .066, PAW, 6, .058, j=.03)
for k in (-1, 0, 1):
    g.box(.13, .045, .042, PAW, .075, -.355, k * .046, (0, -k * .2, 0), j=.04)
g = part('capybara_thigh')                                                       # a hind one, from the hip
g.ball(.19, .22, .11, 9, 6, FUR, .02, -.06, 0, j=.03)
g.rod((-.02, -.18, 0), (-.05, -.33, 0), .07, PAW, 6, .055, j=.03)
for k in (-1, 0, 1):
    g.box(.19, .045, .042, PAW, .03, -.355, k * .044, (0, -k * .16, 0), j=.04)
f = part('capybara_fruit')                                                       # a persimmon from the yard's own tree
f.ball(.13, .105, .13, 10, 6, 0xf99c2d, 0, .1, 0, j=.03)
for k in range(4):
    a = k * PI / 2 + .4
    f.box(.1, .015, .055, 0x4a6d2f, math.cos(a) * .045, .205, math.sin(a) * .045, (0, -a, -.1))
f.rod((0, .2, 0), (.01, .25, 0), .015, 0x57342b, 4)
q = part('capybara_hut')                                                         # open to the front, 2.1 wide; logs, a green shingle roof, branches laid on top
WOOD, BARK = 0x8d5a3c, 0x7b5a48
for s in (-1, 1):
    q.rod((s * .98, 0, .55), (s * .96, 1.02, .55), .115, 0x906c5a, 8, .1, j=.06)
    q.box(.08, .95, 1.1, 0x7b3c24, s * .98, .5, 0, j=.06)
q.box(2.0, .06, 1.15, 0xa27e69, 0, .03, 0)
q.rod((-1.1, 1.0, .56), (1.1, 1.03, .56), .1, 0x79604c, 8, j=.06)
for k in range(4):
    for i in range(9):
        w = 2.5 / 9
        q.box(w * .95, .05, .5, [0x76a53f, 0x5b8536, 0x8b9c45, 0x6c9639, 0x4a7a3a][(i * 3 + k * 2) % 5], -1.25 + (i + .5) * w + (k % 2) * .05 - .02, 1.12 + k * .135 + u(-.012, .012), .68 - k * .34, (.36, 0, u(-.02, .02)), j=.05)
q.box(2.46, .13, .05, 0x7ea23c, 0, 1.08, .93, j=.03)
q.box(2.4, 1.1, .07, 0x6b3c28, 0, .55, -.56)
q.box(.5, .27, .04, 0x3a2430, 0, 1.03, .965, j=0)                                # the little sign: a picture, and the animal's yellow mark
q.box(.17, .19, .02, 0xefdec3, -.12, 1.03, .99, j=0)
q.box(.1, .08, .02, 0xa06838, -.12, 1.01, 1.0, j=0)
q.box(.12, .05, .02, 0xffffff, .1, 1.07, .99, j=0)
q.box(.08, .05, .02, 0xffb81c, .12, .98, .99, j=0)
for (a, b2, w, h) in (((-1.2, 1.5, .5), (.75, 1.8, -.1), .07, 0xa89484), ((-.7, 1.75, -.3), (1.25, 1.42, .55), .062, 0xbaa589), ((-1.0, 1.72, -.1), (-.2, 1.42, .72), .05, 0x8c7058), ((.1, 1.72, .2), (.9, 2.05, -.2), .045, 0xa89484), ((.35, 1.78, -.1), (.2, 2.02, .1), .035, 0x8c7058), ((-.55, 1.62, .3), (-.95, 1.95, .2), .035, 0xbaa589)):
    q.rod(a, b2, w, h, 6, w * .6, j=.08)
for i in range(16):
    q.rock(.055, [0xe3954f, 0xddb651, 0xc85a2c][i % 3], (x := u(-1.15, 1.15)), 1.2 + (k := u(0, 1)) * .42, .8 - k * 1.05, (1.2, .5, 1))
g = part('capybara_glow', False)                                                 # what the red lamp lights: boards and straw
for i in range(12):
    g.box(.155, .95, .04, shine([0xf0502c, 0xe04028, 0xf86838][i % 3]), -.88 + i * .16, .55, -.48, j=.05)
for s in (-1, 1):
    g.box(.03, .92, .95, shine(0xc03020), s * .925, .52, 0, j=.03)
g.box(1.86, .04, 1.05, shine(0xe8602c), 0, .08, 0, j=0)
for i in range(46):
    a, x, z = u(0, PI), u(-.85, .85), u(-.42, .5)
    g.rod((x, .11, z), (x + math.cos(a) * .22, .13 + u(0, .1), z + math.sin(a) * .16), .022, shine([0xffa84c, 0xffc870, 0xf08838][i % 3]), 3, .012)
g.ball(.09, .1, .09, 8, 5, shine(0xffe8c0), .55, .96, .1, j=0)
s = part('capybara_straw')
for i in range(9):
    a, r = i * 2.4, u(.02, .16)
    s.rod((math.cos(a) * r, .035, math.sin(a) * r), (math.cos(a) * r + math.cos(a * 2.3) * .24, .06 + u(0, .07), math.sin(a) * r + math.sin(a * 2.3) * .2), .02, [0xddc695, 0xc8ab5f, 0xefdec3][i % 3], 3, .01)

# ---------------------------------------------------------------- bikes: ride along +x, axles at y .42
WHITE, GREEN, GREY = 0xf4f6f4, 0x4cc84c, 0x73798b
f = part('bikes_frame')
f.rod((-.56, .42, .07), (-.24, .92, .045), .026, WHITE, 5, j=.02)
f.rod((-.56, .42, -.07), (-.24, .92, -.045), .026, WHITE, 5, j=.02)
f.rod((-.56, .42, .07), (-.1, .4, .04), .028, WHITE, 5, j=.02)
f.rod((-.1, .38, 0), (-.27, 1.02, 0), .042, WHITE, 6, j=.02)
f.rod((-.1, .4, 0), (.16, .5, 0), .062, WHITE, 6, j=.02)                          # the low step-through
f.rod((.14, .49, 0), (.42, .92, 0), .062, WHITE, 6, j=.02)
f.rod((.36, 1.18, 0), (.47, .8, 0), .042, WHITE, 6, j=.02)
for s in (-1, 1):
    f.rod((.47, .82, s * .05), (.58, .42, s * .07), .03, WHITE, 5, j=.02)
    f.rod((.35, 1.2, 0), (.3, 1.3, s * .17), .024, 0xb5b6cb, 5, j=.02)
    f.rod((.3, 1.3, s * .17), (.12, 1.27, s * .29), .024, 0xb5b6cb, 5, j=.02)
    f.rod((.15, 1.275, s * .275), (.02, 1.25, s * .32), .04, 0x25263b, 6, j=.02)
f.rod((-.27, 1.0, 0), (-.285, 1.07, 0), .025, GREY, 5)
f.box(.32, .07, .2, 0x30303c, -.29, 1.1, 0, j=.03)
f.box(.16, .06, .09, 0x30303c, -.09, 1.1, 0, j=.03)
for i in range(7):                                                               # mudguards
    for (cx, a0, a1, c) in ((-.56, .5, 2.9, GREEN), (.58, 1.1, 2.6, WHITE)):
        a, b2 = a0 + (a1 - a0) * i / 7, a0 + (a1 - a0) * (i + 1) / 7
        f.add([(cx + math.cos(q) * .485, .42 + math.sin(q) * .485, z) for q in (a, b2) for z in (-.055, .055)], [(0, 1, 3, 2)], c, j=.02)
f.box(.05, .09, .08, 0xe83440, -1.06, .56, 0, j=0)
f.box(.07, .09, .1, 0x30303c, .64, .8, 0, j=0)
b = part('bikes_basket')                                                         # wire, with the mint plate hung on its front
X0, X1, Y0, Y1 = .5, .86, .9, 1.2
for (y, g0) in ((Y0, .0), (Y0 + .15, .02), (Y1, .04)):
    for (a, c) in (((X0 - g0, -.17 - g0), (X1 + g0, -.17 - g0)), ((X1 + g0, -.17 - g0), (X1 + g0, .17 + g0)), ((X1 + g0, .17 + g0), (X0 - g0, .17 + g0)), ((X0 - g0, .17 + g0), (X0 - g0, -.17 - g0))):
        b.rod((a[0], y, a[1]), (c[0], y, c[1]), .02 if y == Y1 else .014, 0x6a7688, 4, j=.02)
for i in range(5):
    x = X0 + (X1 - X0) * i / 4
    for s in (-1, 1):
        b.rod((x, Y0, s * .17), (x + (i - 2) * .02, Y1, s * .21), .013, 0x8490a0, 3, j=.02)
b.box(X1 - X0, .02, .34, 0x545676, (X0 + X1) / 2, Y0, 0)
b.box(.03, .3, .46, 0xd8f4e4, X1 + .055, 1.03, 0, j=.01)
b.box(.035, .07, .3, 0x3cb488, X1 + .057, 1.05, 0, j=.01)
b.cyl(.075, .075, .036, 9, GREEN, X1 + .058, 1.05, .1, (0, 0, PI / 2), j=.01)
b.box(.25, .17, .02, 0xd8f4e4, (X0 + X1) / 2, 1.06, .21, (-.1, 0, 0), j=.01)      # and a small one on the side, so it is seen in passing
b.box(.15, .055, .03, 0x3cb488, (X0 + X1) / 2, 1.06, .213, (-.1, 0, 0), j=.01)
w = part('bikes_wheel')                                                          # round the z axis, origin at the hub
n = 20
for (r0, r1, zz, c) in ((.42, .355, .045, 0x25202c), (.36, .3, .032, GREEN)):
    V, F = [], []
    for i in range(n):
        a = 2 * PI * i / n
        V += [(math.cos(a) * r, math.sin(a) * r, z) for (r, z) in ((r0, 0), ((r0 + r1) / 2, zz), (r1, 0), ((r0 + r1) / 2, -zz))]
    for i in range(n):
        for k in range(4):
            a, b2 = i * 4 + k, i * 4 + (k + 1) % 4
            F.append((a, b2, (b2 + 4) % (n * 4), (a + 4) % (n * 4)))
    w.add(V, F, c, j=.03)
w.cyl(.05, .05, .12, 7, 0xb5b6cb, 0, 0, 0, (PI / 2, 0, 0))
s = part('bikes_spokes', False)
for i in range(8):
    a = 2 * PI * i / 8
    s.rod((0, 0, .02), (math.cos(a) * .32, math.sin(a) * .32, 0), .012, 0xe1dade, 3, j=0)
c = part('bikes_crank')
c.cyl(.09, .09, .03, 9, GREY, 0, 0, .06, (PI / 2, 0, 0))
c.rod((0, 0, .09), (.16, 0, .1), .02, GREY, 4)
c.rod((0, 0, -.09), (-.16, 0, -.1), .02, GREY, 4)
for s in (-1, 1):
    t = part('bikes_thigh' if s < 0 else 'bikes_shin')                           # hung from the hip, from the knee: .42 long
    if s < 0:
        t.rod((0, 0, 0), (0, -.42, 0), .13, 0xf2eee6, 7, .1, j=.03)
    else:
        t.rod((0, .02, 0), (0, -.34, 0), .105, 0xf2eee6, 7, .075, j=.03)
        t.box(.27, .1, .14, 0x40282a, .05, -.4, 0, j=.03)
        t.box(.12, .04, .15, 0xf4f0ea, -.01, -.345, 0, j=.02)
t = part('bikes_sock')                                                           # hers: a white padded sock in a red shoe, the skirt covers the rest
t.rod((0, .02, 0), (0, -.34, 0), .075, 0xf4f0ea, 7, .06, j=.02)
t.box(.24, .09, .12, 0xd23c50, .05, -.4, 0, j=.03)

# ---------------------------------------------------------------- river
def far_river(name, water, glint, bank, x0=-9.2, x1=9.2, deep=4.6):
    """A wide river seen from above, its far bank green; the near edge is broken off like the yard's. The water is drawn without light."""
    p = part(name + '_far')
    islet(p, x0, x1, -deep, 0, bank[1], 1, hid=5.2)
    p.box(x1 - x0, .16, .8, bank[0], 0, .05, -deep + .1)
    shrubs(p, x0, x1, -deep + .25, bank, 34, .13, .3)
    p = part(name + '_water', False)
    nx, nz = 38, 13
    for k in range(nz):
        i, h = 0, deep / nz
        z = -deep + (k + .5) * h
        p.add([(x0, .004, z - h / 2), (x1, .004, z - h / 2), (x1, .004, z + h / 2), (x0, .004, z + h / 2)], [(0, 1, 2, 3)], shine(water[k % len(water)]), j=0)
        while i < nx:
            m = R.choice((1, 2, 3, 4))
            if R.random() < .42:
                a, b2, c = x0 + (x1 - x0) * i / nx, x0 + (x1 - x0) * min(nx, i + m) / nx, R.choice(glint)
                p.add([(a, .012, z - h * .22), (b2, .012, z - h * .22), (b2, .012, z + h * .22), (a, .012, z + h * .22)], [(0, 1, 2, 3)], shine(c), j=0)
            i += m


far_river('river', [0xf0a878, 0xec9c70, 0xf4b484], [0xffd49c, 0xffe4b4, 0xd88c78, 0xe09070, 0xffd49c], [0x5a6a34, 0x4a5a2c, 0x6b6a34])
c = part('river_flats')                                                          # apartment towers on the far bank, the tallest first
for (x, z, w, h, d, a, wall) in ((-3.1, 0, .85, 3.35, .6, .35, 0xb0a4a8), (-2.25, .2, .62, 2.5, .55, .35, 0xb58c80), (-1.45, -.05, .85, 3.0, .6, .35, 0xa89ca4), (-.62, .2, .8, 2.05, .55, .35, 0xc0aca4), (.2, 0, .82, 2.65, .6, .35, 0xa89ca4), (1.05, .15, .8, 1.75, .55, .35, 0xb8a49c), (1.85, .05, .7, 1.35, .55, .35, 0xa8989c)):
    c.frame(x, 0, z, (0, a, 0))
    c.box(w, h, d, wall, 0, h / 2, 0, j=.02)
    c.box(w * .34, h + .16, d * .5, 0x81748c, 0, h / 2 + .08, -.1, j=.02)
    c.box(w * 1.03, .06, d * 1.03, 0x655975, 0, h, 0, j=.02)
    panes(c, 0, .1, d / 2 + .012, w * .94, h - .16, 4, int(h / .2), lambda i, q: 0xfde3b3 if (i * 7 + q * 5 + int(w * 100)) % 9 == 0 else 0x5a4f6c if i != 1 else 0x73657c, (.62, .5))
    panes(c, w / 2 + .012, .1, 0, d * .8, h - .16, 2, int(h / .2), lambda i, q: 0x5a4a5c, (.5, .5), True)
c.frame()
b = part('river_bridge')                                                         # a railway bridge: two green trusses on grey piers
GR = [0x3a7a4e, 0x2e6444, 0x4a8a58]
SPAN, N = .62, 10
for i in range(N):
    x = i * SPAN
    for z in (0, -.55):
        b.rod((x, 0, z), (x + SPAN, 0, z), .05, GR[0], 4, j=.04)
        hump = .62 + .2 * abs(math.sin(PI * i / 3.0)), .62 + .2 * abs(math.sin(PI * (i + 1) / 3.0))
        b.rod((x, hump[0], z), (x + SPAN, hump[1], z), .046, GR[0], 4, j=.04)
        b.rod((x, 0, z), (x, hump[0], z), .034, GR[1], 4, j=.04)
        b.rod((x, 0, z), (x + SPAN / 2, (hump[0] + hump[1]) / 2, z), .03, GR[2 if z == 0 else 1], 4, j=.04)
        b.rod((x + SPAN / 2, (hump[0] + hump[1]) / 2, z), (x + SPAN, 0, z), .03, GR[2 if z == 0 else 1], 4, j=.04)
b.box(N * SPAN, .07, .5, 0x41642e, N * SPAN / 2, -.03, -.28, j=.03)
for i in range(4):
    x = (i * 3 + .3) * SPAN
    b.box(.34, .8, .5, 0x958a84, x, -.46, -.26, j=.05)
    b.box(.46, .12, .62, 0xa3a9b7, x, -.1, -.26, j=.04)
    b.box(.46, .1, .62, 0x786b6c, x, -.82, -.26, j=.04)
t = part('river_train')
for i in range(3):
    t.box(.62, .3, .26, 0xf4fafd, i * .66, .2, 0, j=.01)
    t.box(.63, .07, .27, 0x3c9c94, i * .66, .11, 0, j=.01)
    for k in range(4):
        t.box(.1, .1, .02, 0xffe890, i * .66 - .22 + k * .147, .24, .135, j=0)
    t.box(.56, .04, .2, 0x7b8ba6, i * .66, .37, 0)
w = part('river_wall')                                                           # the embankment: old concrete, one block higher to sit on
for i in range(9):
    x = -3.2 + (i + .5) * 6.4 / 9
    w.box(6.4 / 9 - .03, .3 + u(-.02, .02), .5, [0xa39088, 0x958a84, 0xb39c8c][i % 3], x, .13, 0, (0, 0, u(-.012, .012)), j=.05)
    w.box(6.4 / 9 - .02, .06, .56, [0xc1b09d, 0xcbb095, 0xb8a090][i % 3], x, .3, 0, (0, 0, u(-.01, .01)), j=.04)
w.box(1.7, .62, .72, 0xa39088, .78, .3, .02, j=.03)
w.box(1.78, .08, .8, 0xcbb095, .78, .62, .02, j=.03)
w.box(.5, .02, .3, 0xe0a878, .5, .665, .1, (0, .2, 0), j=.03)
w.box(.3, .28, .02, 0x8b7974, 1.2, .3, .385, (0, 0, .2), j=.04)
for i in range(7):                                                               # stones at the foot
    w.rock(u(.12, .22), [0x8b7974, 0xa39088, 0x786b6c][i % 3], -2.7 + i * .9 + u(-.2, .2), .02, .42 + u(-.05, .1), (1.2, .7, 1), 1)
# ---------------------------------------------------------------- skewers
c = part('skewers_cup')                                                          # celadon with a rusty lip and foot, one drip of glaze
CEL = [0x86aac0, 0x92b4c6, 0x7ca0b8]
c.lathe([(.36, 0), (.4, .05), (.4, .11)], 16, 0x804f2b, j=.05)
c.lathe([(.4, .1), (.435, .3), (.43, .6), (.42, .84), (.44, .96)], 16, CEL, j=.025, cap=False)
c.lathe([(.44, .95), (.455, .985), (.44, 1.02), (.37, 1.02), (.36, .94)], 16, [0xa4643c, 0x9d532b, 0xb0704c], j=.05, cap=False)
c.cyl(.36, .36, .02, 14, 0x452e2f, 0, .8, 0)
for (a, y, h) in ((.5, .8, .3), (1.1, .86, .18), (-.35, .85, .2), (2.2, .8, .3), (-1.3, .82, .26)):
    c.rod((math.sin(a) * .432, .95, math.cos(a) * .432), (math.sin(a) * .428, .95 - h, math.cos(a) * .428), .035, 0xc4d4d0, 5, .05, j=.02)
c.box(.2, .15, .03, 0xfffaf0, -.06, .5, .428, j=0)                                # a small paper label
c.box(.1, .02, .02, 0x8b7974, -.06, .52, .445, j=0)
s = part('skewers_stick')                                                        # from the point up, browner where the food was
s.rod((0, 0, 0), (0, .98, 0), .032, [shine(h) for h in (0xb87840, 0x8a5030, 0xc48848, 0x9a5c34)], 4, .034, j=.03)
s.rod((0, .98, 0), (0, 1.42, 0), .034, [shine(h) for h in (0xffeabc, 0xdca864, 0xfff0cc, 0xf0c888)], 4, .034, j=.02)
# ---------------------------------------------------------------- redwood
def redwood(p, H, W, n, seed):
    """Tall and narrow like a flame: many short tiers of hanging sprays, rust red, round a straight trunk."""
    p.rod((0, 0, 0), (0, H * .4, 0), .16, 0x7b4530, 6, .1, j=.1)
    for i in range(5):
        a = i * 2 * PI / 5
        p.rod((math.cos(a) * .32, 0, math.sin(a) * .32), (0, .7, 0), .08, 0x6b3c28, 4, .05)
    prof = [(.62, 0), (.9, .1), (1, .22), (.9, .4), (.7, .58), (.47, .75), (.24, .9), (.1, 1)]
    wide = lambda q: next(a + (b - a) * (q - y0) / (y1 - y0) for (a, y0), (b, y1) in zip(prof, prof[1:]) if y0 <= q <= y1) * W
    m = 14
    for i in range(n):
        q = i / (n - 1)
        y, r, h = H * (.17 + .79 * q), wide(q) * (.93 + .1 * math.sin(i * 2.6 + seed)), H * .13
        V = [(0, h * .8, 0)]
        for k in range(m):                                                       # long and short points by turns, the long ones hang
            a, t = 2 * PI * k / m + i * .7, k % 2
            d = r * (1 if t else .74) * (1 + u(-.13, .13))
            V.append((d * math.sin(a), -h * (.42 if t else .12) + u(-.05, .05), d * math.cos(a)))
        V.append((0, 0, 0))
        C = []
        for k in range(m):
            a = 2 * PI * (k + .5) / m + i * .7
            side = -math.sin(a) * .7 + math.cos(a) * .3 + u(-.35, .35)           # paler toward the light
            C.append(0xe07a40 if side > .75 else 0xcc5a28 if side > .3 else 0xb4481e if side > -.2 else 0x983a1a)
        p.add(V, [(0, 1 + k, 1 + (k + 1) % m) for k in range(m)] + [(m + 1, 1 + (k + 1) % m, 1 + k) for k in range(m)], C + [0x7e2f18] * m, (0, y, 0), j=.07)
    p.rod((0, H * .95, 0), (0, H * 1.02, 0), .06, 0xd86a30, 4, .02)


a, b = part('redwood_tall'), part('redwood_low')
redwood(a, 5.9, .92, 15, 0)
redwood(b, 4.7, .84, 13, 2)
q = part('redwood_pad')                                                          # a lily pad with its notch
n = 11
V = [(0, .02, 0)] + [(math.cos(.32 + k * (2 * PI - .5) / (n - 1)) * .24, .02 + .012 * (k % 2), math.sin(.32 + k * (2 * PI - .5) / (n - 1)) * .24) for k in range(n)]
q.add(V, [(0, k + 1, k + 2) for k in range(n - 1)], [0x8b9c45, 0x718e39, 0x9bae4b, 0x7a9040], j=.05)
r = part('redwood_rail')                                                         # dark posts with bevelled caps, two rails; 5.8 wide
for i in range(5):
    x = -2.9 + i * 1.45
    r.box(.24, .8, .24, 0x4e251b, x, .4, 0, j=.05)
    r.box(.05, .7, .02, 0x3c1c18, x, .4, .125, j=.02)
    r.box(.31, .07, .31, 0x57342b, x, .81, 0, j=.03)
    r.add([(-.15, 0, -.15), (.15, 0, -.15), (.15, 0, .15), (-.15, 0, .15), (0, .12, 0)], [(3, 2, 4), (2, 1, 4), (1, 0, 4), (0, 3, 4)], [0x7b6a68, 0x655558, 0x5d4747, 0x7b6a68], (x, .845, 0), j=.03)
    if i < 4:
        for y in (.32, .6):
            r.rod((x + .1, y, 0), (x + 1.35, y, 0), .06, 0x5a2e22, 6, j=.06)
l = part('redwood_leaf')                                                         # a small feathery spray
l.box(.2, .015, .03, 0xe08040, 0, 0, 0)
for k in range(4):
    l.box(.03, .012, .15 - k * .02, [0xcf661d, 0xec8825][k % 2], -.07 + k * .045, 0, 0)

# ---------------------------------------------------------------- stairs
d = part('stairs_deck')                                                          # the deck is 1.3 up; from its right end one flight down to the left, from there one to the right
Y, BO, ME = 1.3, [0xb0a8ac, 0xc0b8b8, 0xa098a0, 0xccc4c0], 0x454a60
for i in range(18):
    w = 3.6 / 18
    d.box(w - .018, .07, 1.5, BO[i % 4], -1.8 + (i + .5) * w, Y - .035, -.05, j=.05)
d.box(3.6, .14, .06, 0x4b3946, 0, Y - .14, .7)
d.box(.06, .14, 1.5, 0x4b3946, 1.8, Y - .14, -.05)
for x in (-1.7, -.55, .6, 1.7):
    for z in (-.7, .6):
        d.rod((x, 0, z), (x, Y - .1, z), .06, 0x4b3946, 5)
d.rod((-1.7, .1, .62), (-.55, Y - .2, .62), .035, 0x5d4747, 4)
d.rod((-.55, .1, .62), (.6, Y - .2, .62), .035, 0x5d4747, 4)


def flight(x0, x1, y0, y1, z0, z1, n=6):
    for i in range(n):
        q = (i + .5) / n
        x, y = x0 + (x1 - x0) * q, y0 + (y1 - y0) * (i + 1) / n
        d.box(abs(x1 - x0) / n + .05, .06, z1 - z0, BO[i % 4], x, y - .03 + (y0 - y1) / n * .5, (z0 + z1) / 2, j=.05)
    for z in (z0 + .02, z1 - .02):
        d.rod((x0, y0 - .1, z), (x1, y1 - .06, z), .055, 0x545062, 4)


L = .64
d.box(.72, .07, .62, BO[1], 1.44, Y - .035, 1.02, j=.04)
for q in ((1.75, 1.28), (1.12, 1.28)):
    d.rod((q[0], 0, q[1]), (q[0], Y - .05, q[1]), .05, 0x4b3946, 5)
flight(1.1, -1.0, Y, L, .72, 1.32)
d.box(.78, .07, 1.42, BO[0], -1.37, L - .035, 1.42, j=.04)
for q in ((-1.72, 2.08), (-1.02, 2.08), (-1.72, .8)):
    d.rod((q[0], 0, q[1]), (q[0], L - .05, q[1]), .05, 0x4b3946, 5)
flight(-1.0, 1.1, L, .04, 1.48, 2.1)
d.box(.5, .05, .7, BO[2], 1.32, .025, 1.79, j=.04)
g = part('stairs_rail')                                                          # dark metal: posts and hand rails
b = part('stairs_bars', False)


def rail(p0, p1, h=.56, gap=.155):
    p0, p1 = np.array(p0, float), np.array(p1, float)
    up = np.array([0, h, 0])
    g.rod(p0 + up, p1 + up, .038, ME, 5, j=.03)
    g.rod(p0 + up * .16, p1 + up * .16, .022, ME, 4, j=.03)
    for p in (p0, p1):
        g.box(.075, h, .075, ME, p[0], p[1] + h / 2, p[2], j=.03)
    n = max(2, round(np.linalg.norm(p1 - p0) / gap))
    for i in range(1, n):
        p = p0 + (p1 - p0) * i / n
        b.rod(p + up * .16, p + up * .98, .012, 0x73798b, 3, j=0)


rail((-1.76, Y, .68), (1.08, Y, .68))
rail((-1.76, Y, -.75), (-1.76, Y, .68))
rail((1.76, Y, -.75), (1.76, Y, 1.3))
rail((1.76, Y, 1.3), (1.1, Y, 1.3), .56, .2)
rail((1.1, Y, 1.3), (-1.0, L, 1.3))
rail((-1.72, L, .74), (-1.72, L, 2.08))
rail((-1.72, L, 2.08), (-1.0, L, 2.08), .56, .2)
rail((-1.0, L, 2.08), (1.1, .04, 2.08))
far_river('stairs', [0xa8b0c4, 0xa0a8c0, 0xb0b8c8], [0xfde8c4, 0xc8ccd8, 0x8490ac, 0xfff0d0, 0x8c98b4], [0x8b9c45, 0xb87c38, 0x718e39, 0xc0642c, 0x9c8c3c])
b = part('stairs_bridge')                                                        # low, red, each span a flat arch that hangs from thick shoulders
RED, RD2 = 0xec3a34, 0xb82c2c
SP, N = 1.55, 5
b.box(SP * N, .1, .5, 0xf0e4d4, SP * N / 2, .56, 0, j=.02)
b.box(SP * N, .07, .54, RED, SP * N / 2, .48, 0, j=.02)
for i in range(N):
    x = i * SP
    m = 8
    for z in (.26, -.26):
        V, F = [], []
        for k in range(m + 1):
            q = k / m
            low = .44 - .4 * (abs(2 * q - 1)) ** 2.2
            V += [(x + q * SP, .46, z), (x + q * SP, low, z)]
        for k in range(m):
            F.append((k * 2, k * 2 + 1, k * 2 + 3, k * 2 + 2))
        b.add(V, F, RED if z > 0 else RD2, j=.03)
    b.box(.34, .14, .62, RD2, x, .02, 0, j=.03)
    b.box(.24, .55, .5, 0xcbb8a8, x, -.24, 0, j=.04)
    b.box(.36, .08, .62, 0xb0a098, x, -.46, 0, j=.04)
for i in range(7):
    b.box(.16, .08, .1, [0xf4fafd, 0xffd84c, 0x4c98cc, 0xf4fafd][i % 4], .6 + i * 1.05, .65, .1 if i % 2 else -.1, j=0)
c = part('stairs_city')                                                          # hills in the haze, and towers small with distance
for (x, w, h) in ((-7.6, 2.2, .8), (-5.4, 2.6, 1.15), (-2.5, 2.8, .7), (3.2, 2.8, .9), (5.7, 3.0, 1.35), (8.0, 2.4, 1.0)):
    c.add([(-w, 0, 0), (w, 0, 0), (w * .5, h * .72, 0), (w * .12, h, 0), (-w * .4, h * .66, 0)], [(0, 1, 2, 3, 4)], 0xb8a8bc, (x, 0, -.5), j=.02)
for i, (x, w, h) in enumerate(((-7.3, .3, 1.3), (-6.85, .34, 1.75), (-6.4, .4, .8), (-5.9, .3, 1.1), (-5.3, .5, .6), (-4.6, .4, .95), (-4.0, .5, .55), (-3.4, .34, .8), (3.3, .5, .6), (3.8, .3, 1.2), (4.2, .42, .8), (4.6, .3, 1.55), (5.0, .5, .9), (5.45, .32, 2.05), (5.85, .36, 1.3), (6.3, .3, 1.75), (6.75, .5, .95), (7.2, .32, 1.5), (7.7, .4, 1.0))):
    wall = [0x9ca4bc, 0x8c94b0, 0xb0b0c0, 0xc4b8b8][i % 4]
    c.frame(x, 0, 0, (0, .35, 0))
    c.box(w, h, .3, wall, 0, h / 2, 0, j=.02)
    panes(c, 0, .06, .162, w * .9, h - .1, 2, max(2, int(h / .2)), lambda a, q: 0x73798b if (a + q) % 3 else 0xf4e4c0, (.6, .45))
c.frame()

# ---------------------------------------------------------------- tennis: along the island's own axes; the net runs along x
c = part('tennis_court', False)
OUT, INN, LINE = 0x3a8c74, 0x2f74c0, 0xffffff
X, Z = 2.85, 2.5
nx, nz = 15, 14
for i in range(nx):
    for k in range(nz):
        a, b2 = -X + 2 * X * i / nx, -Z + 2 * Z * k / nz
        c.add([(a, .05, b2), (a + 2 * X / nx, .05, b2), (a + 2 * X / nx, .05, b2 + 2 * Z / nz), (a, .05, b2 + 2 * Z / nz)], [(0, 3, 2, 1)], OUT, j=.02)
c.box(2 * X, .1, 2 * Z, 0x2c6454, 0, -.003, 0, j=.02)
IX, IZ = 1.32, 2.2
for i in range(7):
    for k in range(11):
        a, b2 = -IX + 2 * IX * i / 7, -IZ + 2 * IZ * k / 11
        c.add([(a, .056, b2), (a + 2 * IX / 7, .056, b2), (a + 2 * IX / 7, .056, b2 + 2 * IZ / 11), (a, .056, b2 + 2 * IZ / 11)], [(0, 3, 2, 1)], INN, j=.015)
for (x, z, w, d2) in ((-IX, 0, .075, 2 * IZ), (IX, 0, .075, 2 * IZ), (0, -IZ, 2 * IX + .075, .075), (0, IZ, 2 * IX + .075, .075), (0, -1.15, 2 * IX, .06), (0, 1.15, 2 * IX, .06), (0, 0, .06, 2.3)):
    c.box(w, .016, d2, LINE, x, .062, z, j=0)
n = part('tennis_net', False)                                                    # the mesh of it
for i in range(27):
    x = -1.5 + i * 3 / 26
    n.rod((x, .08, 0), (x, .74, 0), .008, 0x4b4e5e, 3, j=0)
for i in range(6):
    n.rod((-1.5, .12 + i * .12, 0), (1.5, .12 + i * .12, 0), .008, 0x4b4e5e, 3, j=0)
t = part('tennis_tape')
t.box(3.0, .085, .05, 0xffffff, 0, .76, 0, j=0)
t.box(.06, .68, .03, 0xffffff, 0, .4, 0, j=0)
for s in (-1, 1):
    t.rod((s * 1.54, 0, 0), (s * 1.54, .84, 0), .055, 0x2c4f35, 6)
    t.ball(.065, .05, .065, 7, 4, 0x3a552a, s * 1.54, .86, 0)
for name, cols in (('his', [0x25263b, 0x303455]), ('hers', [0xd8ff3c, 0x25263b])):
    r = part('tennis_racket_' + name)                                            # the hand is at the origin, the head up along y, its face to +z
    r.rod((0, -.12, 0), (0, .16, 0), .045, 0x25202c if name == 'his' else 0xf4fafd, 6, .04)
    r.rod((0, .14, 0), (-.13, .4, 0), .028, cols[0], 5)
    r.rod((0, .14, 0), (.13, .4, 0), .028, cols[1], 5)
    m = 16
    for i in range(m):
        a, b2 = 2 * PI * i / m, 2 * PI * (i + 1) / m
        r.rod((math.sin(a) * .235, .62 - math.cos(a) * .3, 0), (math.sin(b2) * .235, .62 - math.cos(b2) * .3, 0), .036, cols[0] if name == 'his' or (i // 2) % 4 != 1 else cols[1], 5, j=.03)
s = part('tennis_strings', False)
for i in range(5):
    x = -.15 + i * .075
    h = .28 * math.sqrt(max(0, 1 - (x / .235) ** 2))
    s.rod((x, .62 - h, 0), (x, .62 + h, 0), .009, 0xffffff, 3, j=0)
for i in range(6):
    y = -.2 + i * .08
    w = .225 * math.sqrt(max(0, 1 - (y / .3) ** 2))
    s.rod((-w, .62 + y, 0), (w, .62 + y, 0), .009, 0xffffff, 3, j=0)
v = part('tennis_visor', False)                                                  # origin at the neck joint
v.lathe([(.43, .555), (.41, .63), (.375, .7)], 18, 0xffffff, 0, 0, -.035, s=(1, 1, .98), j=.01, cap=False)
V, F = [], []
m = 10
for i in range(m + 1):
    a = -1.2 + 2.4 * i / m
    k = max(0, math.cos(a)) ** .6
    V += [(math.sin(a) * .425, .58, math.cos(a) * .415 - .035), (math.sin(a) * .46, .6, math.cos(a) * .415 - .035 + .21 * k)]
for i in range(m):
    F.append((i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2))
v.add(V, F, 0xf4fafd, j=.01)
v.box(.13, .045, .02, 0x303455, 0, .635, .36, (-.3, 0, 0), j=0)

# a paper cone that shoots confetti: standing on its tip, open at the top
q = part('skewers_popper')
for i in range(5):
    a, b = i / 5, (i + 1) / 5
    q.cyl(.05 + .25 * a, .05 + .25 * b, .17, 10, [0xe83440, 0xffe23c][i % 2], 0, .085 + i * .17, 0, j=.02)
q.cyl(.33, .33, .06, 10, 0xffffff, 0, .86, 0, j=.02)
q.cyl(.25, .25, .03, 10, 0x6c4a34, 0, .885, 0, j=.02)
