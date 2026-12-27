"""Winter: a rink, a hole in the ice, a ski slope, a lake shore, a sea wall, the north, a pond at night, a rose.

Things marked `yard` are modelled in the frame one sees the island in: x to the right, z toward the viewer.
"""
from kit import *

WHITE, SNOW, SHADE, ICE = 0xffffff, 0xf4fafd, 0xd4ecf6, 0xa8d4ea
RED, DARK, STEEL, SKIN = 0xe83440, 0x25202b, 0xb5b6cb, 0xfdd2b8
PINE = [0x2e6444, 0x3a7a4e, 0x2c4f35, 0x3f8d51]


def flake(p, x, y, z, q, w, c=WHITE, turn=0):
    """a snow crystal of six arms, flat, facing the viewer; turn: about the upright"""
    M = rot(0, turn, 0)

    def bar(o, L, b):
        e = M @ (o + np.array([math.cos(b), math.sin(b), 0]) * L / 2) + np.array([x, y, z])
        p.box(L, w, .03, c, *e, (0, turn, b), j=0)
    for i in range(6):
        a = i * PI / 3 + PI / 2
        d = np.array([math.cos(a), math.sin(a), 0])
        bar(d * 0, q, a)
        for s in (-1, 1):
            bar(d * q * .55, q * .4, a + s * .95)


def tiers(p, n, r, h, base, cols, snow=0, sides=9):
    """a conifer: skirts of needles, one above the other"""
    for i in range(n):
        k = i / n
        a, y = r * (1 - k * .8), base + h * k * .86
        b = h / n * 1.55
        p.lathe([(a, y), (a * .62, y + b * .42), (a * .12, y + b)], sides, [cols[(i + q) % len(cols)] for q in range(3)], r=(0, i * .5, 0), wave=.16, j=.08)
        if snow:
            for q in range(3 if sides < 9 else 4):
                t = q * 2.4 + i
                m = a * u(.6, .86)
                p.rock(a * u(.24, .34) * snow, [WHITE, SNOW, SHADE][q % 3], math.sin(t) * m, y + b * .24 + (a - m) * .5, math.cos(t) * m, (1.2, .6, 1.2), 0, j=.02)
    if snow:
        p.rock(r * .2, WHITE, 0, base + h * .99, 0, (1, 1.1, 1), 0, j=.02)


# ---------------------------------------------------------------- shared: a hand making a V, a tree with lights
v = part('winter_vee', False)
v.box(.14, .15, .1, SKIN, 0, .0, 0, j=0)
v.rod((-.035, .05, 0), (-.105, .285, .01), .036, SKIN, 5, j=0)
v.rod((.035, .05, 0), (.105, .285, .01), .036, SKIN, 5, j=0)
v.box(.13, .05, .05, 0xeea892, 0, .035, .045, j=0)

t = part('winter_tree')
t.lathe([(.2, 0), (.26, .34)], 9, 0x3c3c58)
t.lathe([(.27, .3), (.27, .37)], 9, 0x545676)
t.rod((0, .3, 0), (0, .6, 0), .08, 0x6b3c28)
tiers(t, 5, .78, 1.75, .48, PINE, sides=11)
for (nm, off) in (('winter_bulbs_a', 0), ('winter_bulbs_b', 1)):                  # its lights, in two sets that take turns
    b = part(nm, False)
    for i in range(off, 46, 2):
        k = (i + .5) / 46
        a, y = i * 2.4, .56 + 1.62 * k
        q = .8 * (1 - (y - .48) / 1.95) + .045
        b.rock(.042, WHITE, math.sin(a) * q, y + .03, math.cos(a) * q, j=0)

# ---------------------------------------------------------------- rink
f = part('rink_rail', False)                                                     # yard
J = [(-3.0, 2.0), (-2.62, 1.12), (-1.6, .76), (-.54, .7), (.54, .7), (1.6, .76), (2.62, 1.12), (3.0, 2.0)]
for i in range(7):
    (x0, z0), (x1, z1) = J[i], J[i + 1]
    L, a, x, z = math.hypot(x1 - x0, z1 - z0), math.atan2(-(z1 - z0), x1 - x0), (x0 + x1) / 2, (z0 + z1) / 2
    f.box(L, .22, .1, WHITE, x, .13, z, (0, a, 0), j=.01)
    f.box(L, .68, .05, 0x4c98cc if i in (1, 3, 5) else 0xa8d4ea, x, .58, z, (0, a, 0), j=.01)
    f.box(L + .1, .14, .18, RED, x, .98, z, (0, a, 0), j=.03)
    if i in (1, 3, 5):
        flake(f, x + .05 * math.sin(a), .57, z + .05 * math.cos(a), .31, .05, turn=a)
for (x, z) in J:
    f.box(.1, .94, .13, 0xb5b6cb, x, .47, z, j=.02)
h = part('rink_helmet')
h.ball(.5, .47, .5, 16, 7, RED, 0, .43, -.03, (-.2, 0, 0), 0, PI * .47, j=.015)
h.lathe([(.47, -.06), (.485, .03)], 16, DARK, 0, .42, -.03, (-.2, 0, 0), j=.02)
for s in (-1, 1):                                                                # the openings, in rows from front to back
    for (a, e, w, l) in ((.4, .86, .06, .15), (1.15, .62, .07, .15), (1.9, .62, .07, .15)):
        d = np.array([s * math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e)])
        c = rot(-.2) @ (d * np.array([.5, .47, .5])) + np.array([0, .43, -.03])
        h.ball(w, .035, l, 7, 4, DARK, *c, (PI / 2 - e, s * a, 0), j=0)
    h.rod((s * .43, .36, .06), (s * .35, .07, .17), .022, DARK, 4, j=0)
for man in (1, 0):
    s_ = part('rink_skates_' + ('m' if man else 'w'))
    for s in (-1, 1):
        x, z, w, l = (s * .16, .05, .23, .4) if man else (s * .15, .43, .2, .34)
        s_.box(w, .15, l, 0xf0642c, x, .075, z, j=.03)
        s_.box(w * .92, .2, l * .55, 0xf0642c, x, .2, z - l * .2, j=.03)
        s_.box(w * .7, .04, l * .35, DARK, x, .165, z + l * .12, j=0)
        s_.box(.05, .1, l * 1.25, STEEL, x, -.06, z, j=.02)
        s_.box(.07, .03, l * .8, 0xebebed, x, -.01, z, j=.02)

# ---------------------------------------------------------------- icefish
o = part('icefish_hole')
o.cyl(.72, .72, .03, 18, 0x1c3c78, 0, .055, 0, j=.02)
o.lathe([(.74, .0), (.76, .1), (.66, .115), (.62, .06)], 18, [0x7cbce0, 0xa8d4ea], j=.03, cap=False)
for i in range(17):                                                              # the snow scraped out of it
    a = i * 2 * PI / 17
    o.rock(u(.14, .22), [WHITE, SNOW, SHADE][i % 3], math.cos(a) * u(.84, .94), .07, math.sin(a) * u(.84, .94), (1, .62, 1), 1, j=.02)
o.box(.34, .02, .05, 0x4c98cc, .16, .073, .2, j=0)
o.box(.26, .02, .05, 0x4c98cc, -.24, .073, -.14, j=0)
b = part('icefish_body', False)                                                  # hangs by the mouth from y = 0, its side to the viewer
rings = [(0, .035), (-.06, .085), (-.16, .13), (-.3, .175), (-.46, .195), (-.62, .175), (-.78, .13), (-.92, .085), (-1.0, .07)]
m = 12
V = [(math.cos(i * 2 * PI / m) * q, y, math.sin(i * 2 * PI / m) * q * .62) for y, q in rings for i in range(m)]
F = [(k * m + i, k * m + (i + 1) % m, (k + 1) * m + (i + 1) % m, (k + 1) * m + i) for k in range(len(rings) - 1) for i in range(m)]
tint = [0x5d7a94, 0x73798b, 0xa3a9b7, 0xcac9cc, 0xebebed, 0xffffff, 0xffffff, 0xebebed, 0xcac9cc, 0xa3a9b7, 0x73798b, 0x5d7a94]
b.add(V, F + [tuple(range(m))], [tint[i % m] for i in range(len(F))], j=.015)
for s in (-1, 1):
    b.ball(.036, .036, .014, 8, 5, 0x191424, .035, -.15, s * .085, j=0)
b.box(.024, .15, .02, 0x786b6c, -.015, -.245, .098, (0, 0, -.35), j=0)           # the gill
for (x, y) in ((.1, -.36), (.07, -.5), (.12, -.6), (.05, -.72), (.09, -.84)):
    b.ball(.022, .022, .012, 6, 3, 0x3c3c58, x, y, .102 - x * .22 - (abs(y + .46)) * .09, j=0)
b.add([(.17, -.4, 0), (.33, -.56, .02), (.16, -.66, 0), (.33, -.56, -.02)], [(0, 1, 2), (0, 2, 3), (0, 3, 1), (1, 3, 2)], 0xc99a66)
b.add([(-.12, -.32, .06), (-.31, -.5, .08), (-.17, -.5, .05), (-.31, -.5, .04)], [(0, 1, 2), (0, 2, 3), (0, 3, 1), (1, 3, 2)], 0xe7ca67)
b.add([(-.15, -.66, .03), (-.27, -.82, .04), (-.11, -.8, .03), (-.27, -.82, 0)], [(0, 1, 2), (0, 2, 3), (0, 3, 1), (1, 3, 2)], 0xe7ca67)
for (x, y, q) in ((-.05, -.38, .07), (-.02, -.62, .08), (-.07, -.52, .06), (.0, -.86, .05)):
    b.rock(q, WHITE, x, y, .075, (1, 1, .5), 1, j=.01)                           # powdered with snow
b.rod((0, .12, 0), (0, -.03, .02), .045, 0xf99c2d, 5, .03, j=.02)                # the lure
b.rod((0, .02, 0), (.08, -.04, .05), .022, 0xe83440, 4, j=0)
g = part('icefish_tail', False)                                                       # turns at the root of the tail
g.ball(.075, .1, .05, 8, 5, 0xb5b6cb, 0, .0, 0, j=.02)
for s in (-1, 1):
    g.add([(0, -.08, .03), (s * .24, -.36, .015), (s * .02, -.26, .02), (0, -.08, -.03), (s * .24, -.36, -.015), (s * .02, -.26, -.02)], [(0, 1, 2) if s < 0 else (0, 2, 1), (3, 5, 4) if s < 0 else (3, 4, 5), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], [0xddb651, 0xe7ca67])
g.rock(.06, WHITE, .02, -.05, .05, (1, 1, .4), 1, j=0)
l = part('icefish_line', False)                                                  # one unit down
l.box(.034, 1, .034, 0x4b3946, 0, -.5, 0, j=0)
c = part('icefish_chair')                                                        # low camp chair, brown cloth on dark legs
for s in (-1, 1):
    c.rod((s * .44, 0, .34), (s * .3, .48, -.3), .035, DARK, 5)
    c.rod((s * .44, 0, -.42), (s * .4, .5, .36), .035, DARK, 5)
    c.rod((s * .36, .42, -.3), (s * .42, 1.12, -.42), .04, DARK, 5)
    c.add([(s * .44, .56, .36), (s * .3, .4, .3), (s * .3, .42, -.3), (s * .44, .78, -.36)], [(0, 1, 2, 3), (3, 2, 1, 0)], 0x9c652c, j=.02)
c.box(.64, .07, .66, 0x7b4530, 0, .4, .02, (.06, 0, 0), j=.03)
c.box(.84, .64, .06, [0xa97339, 0x9c652c, 0xb98a5b, 0x7b4530, 0x9c652c, 0x9c652c], 0, .82, -.4, (-.16, 0, 0), j=.02)
c.box(.86, .1, .09, 0x7b4530, 0, 1.13, -.45, (-.16, 0, 0), j=.02)
c.rock(.16, WHITE, .0, .44, .08, (1.5, .3, 1.2), 1, j=.02)
s = part('icefish_scarf')                                                        # her checked scarf, round the neck joint of the body
for k in range(3):
    s.lathe([(.27 + .035 * (k == 1), .285 + k * .075), (.29 + .035 * (k == 1), .36 + k * .075)], 14, [0xf2dfb4, 0xf2dfb4, 0x8b7974] if k != 1 else [0xe8d0b0, 0xe8d0b0, 0x7b4530], s=(1, 1, .95), j=.02)
for k in range(5):
    s.box(.2, .1, .06, [0xf2dfb4, 0x8b7974][k % 2], .13, .25 - k * .1, .32 + k * .02, (-.18, 0, .1), j=.02)

# ---------------------------------------------------------------- slope (yard); its height along the way is written once more in winter.js
A, D, LEN, HALF = (-3.45, 1.5), (.805, .593), 3.95, .64


def high(q):
    if q > 3.1:
        return .2 + .46 * ((q - 3.1) / .85) ** 1.6
    k = max(0, min(1, (q - .35) / 2.75))
    return 1.7 - 1.5 * k * k * (3 - 2 * k)


r_ = part('slope_ramp')
NQ, NW = 18, 8
V, F, C = [], [], []
for i in range(NQ + 1):
    q = LEN * i / NQ
    for k in range(NW + 1):
        w = HALF * (2 * k / NW - 1)
        V.append((A[0] + D[0] * q - D[1] * w, high(q) - .07 * (abs(w) / HALF) ** 4, A[1] + D[1] * q + D[0] * w))
for i in range(NQ):
    for k in range(NW):
        a = i * (NW + 1) + k
        F.append((a, a + 1, a + NW + 2, a + NW + 1))
        C.append([WHITE, 0xd4ecf6][k % 2])
r_.add(V, F, C, j=.012)
for w, side in ((-1, 0), (1, NW)):                                               # its flanks, a little wider at the foot
    top = [V[i * (NW + 1) + side] for i in range(NQ + 1)]
    low = [(x - D[1] * w * .2, 0, z + D[0] * w * .2) for x, y, z in top]
    r_.add(top + low, [((i, i + NQ + 1, i + NQ + 2, i + 1) if w > 0 else (i, i + 1, i + NQ + 2, i + NQ + 1)) for i in range(NQ)], [0xd4ecf6, 0xf4fafd, 0xd4ecf6], j=.02)
for i, sgn in ((0, 1), (NQ, -1)):
    row = [V[i * (NW + 1) + k] for k in range(NW + 1)]
    r_.add(row + [(x + D[0] * (-sgn) * .06, 0, z + D[1] * (-sgn) * .06) for x, y, z in row], [((k, k + 1, k + NW + 2, k + NW + 1) if sgn > 0 else (k, k + NW + 1, k + NW + 2, k + 1))[::-1] for k in range(NW)], [0xd4ecf6, 0xe4f0fa], j=.02)
for i in range(22):
    q, w = u(0, LEN), (HALF + .16) * (1 if i % 3 else -1)
    r_.rock(u(.12, .24), [WHITE, SNOW, SHADE][i % 3], A[0] + D[0] * q - D[1] * w, .05, A[1] + D[1] * q + D[0] * w, (1, .6, 1), 1, j=.02)
n = part('slope_net', False)                                                     # yard; red netting between poles
PN = [(-1.75, .78), (-.6, .62), (.6, .62), (1.8, .8), (2.75, 1.3)]
po = part('slope_poles')
for (x, z) in PN:
    po.rod((x, 0, z), (x, 1.32, z), .045, 0x992c3a, 6)
    po.rock(.075, RED, x, 1.34, z, sub=1)
    po.rock(.16, WHITE, x, .05, z, (1.3, .6, 1.3), 1, j=.02)
for i in range(4):
    (x0, z0), (x1, z1) = PN[i], PN[i + 1]
    L, a = math.hypot(x1 - x0, z1 - z0), math.atan2(-(z1 - z0), x1 - x0)
    m = round(L / .2)
    for k in range(1, m):
        t_ = k / m
        sag = .09 * (1 - (2 * t_ - 1) ** 2)
        n.box(.036, 1.04 - sag, .02, 0xe45c66, x0 + (x1 - x0) * t_, .1 + (1.04 - sag) / 2, z0 + (z1 - z0) * t_, (0, a, 0), j=.03)
    for k in range(6):
        for q in range(4):
            t0, t1 = q / 4, (q + 1) / 4
            y0, y1 = (.12 + (1.02 - .09 * (1 - (2 * t_ - 1) ** 2)) * k / 5 for t_ in (t0, t1))
            n.rod((x0 + (x1 - x0) * t0, y0, z0 + (z1 - z0) * t0), (x0 + (x1 - x0) * t1, y1, z0 + (z1 - z0) * t1), .03 if k == 5 else .018, RED if k == 5 else 0xe45c66, 4, j=.02)
b = part('slope_board')                                                          # under the feet of the sheep; it looks along +x
out = [(-.92, .0), (-.86, .14), (-.72, .235), (-.4, .25), (.4, .25), (.72, .235), (.86, .14), (.92, 0), (.86, -.14), (.72, -.235), (.4, -.25), (-.4, -.25), (-.72, -.235), (-.86, -.14)]
bend = lambda x: max(0, abs(x) - .62) ** 1.4 * .75
for (k, y0, y1, col) in ((1.0, -.1, -.045, RED), (.86, -.05, -.012, DARK)):
    m = len(out)
    P_ = [(x * (1 if k == 1 else .96), y0 + bend(x), z * k) for x, z in out] + [(x * (1 if k == 1 else .96), y1 + bend(x), z * k) for x, z in out]
    b.add(P_, [(i, (i + 1) % m, (i + 1) % m + m, i + m) for i in range(m)] + [tuple(range(m, 2 * m))[::-1], tuple(range(m))], col, j=.02)
b.box(.2, .02, .3, WHITE, .62, .0, 0, (0, 0, .05), j=0)
b.box(.12, .02, .3, WHITE, -.62, .0, 0, (0, 0, -.05), j=0)
g = part('slope_goggles')                                                        # on the head of the sheep
g.box(.3, .075, .3, DARK, .1, .07, 0, j=.02)
g.box(.07, .16, .3, DARK, .245, .06, 0, j=.02)
g.box(.05, .11, .24, 0xff9a4c, .27, .06, 0, j=0)
g.box(.052, .04, .09, 0xfff39c, .272, .085, .05, j=0)
e = part('slope_muffs', False)
for i in range(8):
    a, c_ = PI * i / 8, PI * (i + 1) / 8
    e.rod((math.cos(a) * .47, .36 + math.sin(a) * .5, -.02), (math.cos(c_) * .47, .36 + math.sin(c_) * .5, -.02), .042, WHITE, 5, j=.02)
for s in (-1, 1):
    e.ball(.13, .2, .2, 9, 6, WHITE, s * .46, .27, .06, j=.02)

# ---------------------------------------------------------------- shore
for nm, m, tall in (('shore_reed', 9, 1.0), ('shore_reed2', 7, .72)):
    q = part(nm, False)
    for i in range(m):
        k, h_ = i * 2.4, tall * u(.72, 1.12)
        x, z, dx, dz = math.cos(k) * u(.03, .17), math.sin(k) * u(.03, .17), math.cos(k) * u(.04, .2), math.sin(k) * u(.04, .2)
        col = [0xddb651, 0xb98a5b, 0xddbb7e, 0xa97339][i % 4]
        q.rod((x, 0, z), (x + dx, h_, z + dz), .026, col, 3, .018, j=.06)
        if i % 3 != 2:
            q.rod((x + dx, h_ * .97, z + dz), (x + dx * 1.7, h_ * 1.26, z + dz * 1.7), .05, [0xf2dfb4, 0xd0b090][i % 2], 4, .012, j=.05)
        else:
            q.rod((x, 0, z), (x + dx * 2.6, h_ * .62, z + dz * 2.6), .024, 0xc8ab5f, 3, .008, j=.06)
p = part('shore_stone')
p.rock(.2, 0x958a84, 0, .05, 0, (1.2, .6, 1), 1)
p.rock(.12, 0xc1b09d, .24, .03, .1, (1.1, .6, 1), 1)

# ---------------------------------------------------------------- seawall
b = part('seawall_block', False)                                                 # chunky concrete, the paint of its band worn away
CON = [0xb8a888, 0xb8a888, 0xc1b09d, 0xddc695, 0xad9a89, 0xad9a89]
b.box(.8, .78, .6, CON, 0, .39, 0, j=.02)
b.box(.72, .08, .52, [0xad9a89, 0xad9a89, 0xad9a89, 0xefdec3, 0xad9a89, 0xad9a89], 0, .8, 0, j=.02)
b.box(.815, .1, .615, 0x5d4747, 0, .2, 0, j=.05)
b.box(.815, .07, .615, 0x5d4747, 0, .6, 0, j=.05)
for i in range(5):
    w = .82 / 5
    b.box(w * u(.9, 1.02), .3 * u(.84, 1), .63, WHITE if i != 3 else 0xe1dade, -.41 + w * (i + .5), .41 + u(-.015, .015), 0, j=.02)
for (x, y, w, h_) in ((-.24, .66, .14, .07), (.2, .1, .16, .06), (.28, .37, .1, .1), (-.3, .46, .07, .12), (.02, .7, .08, .05)):
    b.box(w, h_, .02, 0x6b514b, x, y, .32, j=.05)
HL = [(-6.15, .62), (-5.8, 1.0), (-5.45, 1.5), (-5.1, 1.72), (-4.75, 2.3), (-4.45, 2.75), (-4.2, 2.86), (-3.95, 2.72), (-3.5, 2.2), (-2.9, 1.95), (-2.2, 1.8), (-2.2, 1.0), (-5.6, .4)]
HR = [(2.3, 1.0), (2.3, 1.9), (3.0, 2.0), (3.6, 2.3), (4.1, 2.75), (4.4, 2.86), (4.7, 2.66), (5.1, 2.0), (5.6, 1.65), (5.95, 1.0), (6.15, .62), (5.6, .4)]
IL = [(-6.15, .62), (-5.95, .98), (-5.65, 1.22), (-5.2, 1.3), (-4.7, 1.12), (-4.4, 1.2), (-5.6, .4)]
IR = [(3.6, 1.2), (4.4, 1.35), (4.9, 1.72), (5.3, 1.7), (5.7, 1.3), (6.15, .62), (5.6, .4)]
for nm, sides in (('seawall_hill', (HL, HR)), ('seawall_isle', (IL, IR))):       # yard; hills across the bay, flat, heights as they look on the screen
    m = part(nm, False)
    for pts in sides:
        m.add([(x, y / math.cos(PI / 6), 0) for x, y in pts], [tuple(range(len(pts)))[::-1]], WHITE, j=0)
y = part('seawall_buoy')
y.ball(.13, .13, .13, 8, 5, 0xe83440, 0, .06, 0)
y.rod((0, .15, 0), (0, .3, 0), .03, 0x4b3946, 4)

# ---------------------------------------------------------------- aurora
t = part('aurora_tree')
t.rod((0, 0, 0), (0, .4, 0), .07, 0x502d27, 5)
tiers(t, 4, .44, 1.3, .2, [0x2d3f30, 0x2e6444, 0x4c864a], snow=1, sides=8)
t = part('aurora_tree2')                                                         # low and round, nearly buried
t.rod((0, 0, 0), (0, .3, 0), .06, 0x502d27, 5)
tiers(t, 3, .4, .72, .1, [0x2e6444, 0x2d3f30, 0x4c864a], snow=1.15, sides=8)
d = part('aurora_drift')
d.ball(.62, .2, .34, 10, 5, [WHITE, SNOW, SHADE], 0, .0, 0, t1=PI * .5, j=.02)
d.ball(.36, .17, .26, 9, 4, [WHITE, SNOW], .42, .0, .12, t1=PI * .5, j=.02)
h = part('aurora_beanie', False)
h.ball(.475, .47, .47, 16, 7, 0xe4c09c, 0, .46, -.04, (-.24, 0, 0), 0, PI * .5, j=0)
h.lathe([(.478, -.05), (.5, -.02), (.5, .1), (.475, .13)], 20, 0xf4dcbc, 0, .46, -.04, (-.24, 0, 0), j=0, cap=False)
w = part('aurora_warmer')
w.lathe([(.26, .26), (.31, .31), (.3, .42), (.31, .48), (.25, .53)], 14, [0x303455, 0x2a2c4b], s=(1, 1, .98), j=.05)

# ---------------------------------------------------------------- pond: lights in a row under the eaves of the house, in the island's own frame
l = part('pond_lights', False)
for i in range(12):
    l.box(.13, .15, .13, WHITE, -3.72 + i * .4, 1.92, -1.14, j=0)
for i in range(5):
    l.box(.13, .15, .13, WHITE, .76, 1.92, -1.5 - i * .42, j=0)
l.box(4.5, .035, .06, WHITE, -1.5, 2.2, -.94, j=0)
q = part('pond_reed')
for i in range(6):
    k = i * 2.4
    q.rod((math.cos(k) * .06, 0, math.sin(k) * .06), (math.cos(k) * u(.1, .22), u(.3, .52), math.sin(k) * u(.1, .22)), .028, [0xa07040, 0x8b9c45, 0xb0896c][i % 3], 3, .01)

# ---------------------------------------------------------------- rose
b = part('rose_bouquet')                                                         # one great white rose and camomile in yellow paper, held at y = 0
Y = [0xffb81c, 0xf99c2d, 0xffc84c, 0xffb81c]
m = 8
P_ = [(math.sin(i * 2 * PI / m) * .1, -.42, math.cos(i * 2 * PI / m) * .1) for i in range(m)] + [(math.sin(i * 2 * PI / m) * .3, .12, math.cos(i * 2 * PI / m) * .27) for i in range(m)] + [(math.sin(i * 2 * PI / m) * .42, .3 + (.14 if i % 2 else .0) - .1 * math.cos(i * 2 * PI / m), math.cos(i * 2 * PI / m) * .37) for i in range(m)]
b.add(P_, [(k * m + i, k * m + (i + 1) % m, (k + 1) * m + (i + 1) % m, (k + 1) * m + i) for k in range(2) for i in range(m)] + [tuple(range(m))[::-1], tuple(range(m, 2 * m))], Y, j=.03)
b.lathe([(.125, -.3), (.15, -.2)], 8, 0xffffff, j=.01)
b.box(.2, .1, .06, WHITE, .08, -.24, .15, (0, 0, .4), j=0)
b.box(.2, .1, .06, WHITE, -.08, -.24, .15, (0, 0, -.4), j=0)
for i in range(7):                                                               # leaves
    k = i * 2 * PI / 7 + .3
    b.ball(.1, .035, .2, 6, 4, [0x3f8d51, 0x68bf64][i % 2], math.sin(k) * .3, .32, math.cos(k) * .27, (-.5, k, 0), j=.05)
b = part('rose_flower', False)
b.frame(0, .5, .05, (.62, 0, 0))                                                 # leaning to the viewer, so that one looks into it
b.ball(.26, .2, .26, 10, 6, 0xd0b090, 0, -.06, 0, j=0)
for (n_, q, y, sz, shade) in ((6, .215, 0, .165, .235), (5, .125, .095, .115, .135), (3, .05, .17, .07, 0)):
    for i in range(n_):
        k = i * 2 * PI / n_ + q * 9
        b.ball(sz, .07, sz * .92, 9, 5, WHITE if i % 2 else 0xfff6e0, math.sin(k) * q, y, math.cos(k) * q, (-.42, k, 0), j=.005)
    if shade:
        b.cyl(shade, shade * .8, .07, 12, 0xc4a07c, 0, y + .045, 0, j=0)
b.ball(.03, .03, .03, 6, 4, 0xc4a07c, 0, .235, 0, j=0)
b.frame()
for i in range(8):                                                               # camomile
    k = i * 2 * PI / 8 + .1
    x, y, z = math.sin(k) * .36, .43 + (i % 2) * .07, math.cos(k) * .32
    b.ball(.082, .03, .082, 7, 3, WHITE, x, y, z, (.7, k, 0), j=.01)
    b.ball(.04, .035, .04, 6, 4, 0xffe23c, x + math.sin(k) * .025, y + .03, z + math.cos(k) * .025, j=.02)
s = part('rose_star', False)
P_ = [(math.sin(i * PI / 5) * (.24 if i % 2 == 0 else .105), math.cos(i * PI / 5) * (.24 if i % 2 == 0 else .105), 0) for i in range(10)]
s.add(P_ + [(0, 0, .07), (0, 0, -.07)], [(10, (i + 1) % 10, i) for i in range(10)] + [(11, i, (i + 1) % 10) for i in range(10)], WHITE, j=0)
b = part('rose_baubles')
for i in range(13):
    k = (i + .5) / 13
    a, y = i * 2.4 + 1, .6 + 1.35 * k
    q = .8 * (1 - (y - .48) / 1.95) + .03
    b.ball(.075, .075, .075, 7, 5, [RED, 0xffb81c, WHITE][i % 3], math.sin(a) * q, y, math.cos(a) * q, j=.03)
l = part('seawall_line', False)                                                  # the worn line along the road
for i in range(9):
    l.box(.62, .02, .11, [0xddb651, 0xc99a66][i % 2], -2.4 + i * .6, .05, .11 * math.sin(i * 1.3) * .1, j=.06)
