"""What spring puts out: a football goal, cherry trees, daffodils, a picnic at the feet of a woven giant, a lake in fresh green, giant daisies, a boardwalk in the reeds."""
from kit import *

SKIN = 0xfdd2b8
VIOLET, LILAC, PALE, WHITE = 0x6c50b0, 0x8f78d4, 0xb4a0ec, 0xffffff


def reed(p, x, z, h, a, lean, w, c):
    """The same with a sharp end, in three triangles."""
    dx, dz = math.cos(a), math.sin(a)
    m = (x + dx * lean * .3, h * .6, z + dz * lean * .3)
    p.add([(x - w, 0, z), (x + w, 0, z), (m[0] + w, m[1], m[2]), (m[0] - w, m[1], m[2]), (x + dx * lean, h, z + dz * lean)], [(0, 1, 2, 3), (3, 2, 4)], c, j=.05)


def blade(p, x, z, h, a, lean, w, c, fold=.5, tip=.15):
    """A long flat leaf from the ground: up, then over to the side the angle a points to."""
    dx, dz = math.cos(a), math.sin(a)
    m = (x + dx * lean * .32, h * .62, z + dz * lean * .32)
    e = (x + dx * lean, h, z + dz * lean)
    V = [(x - w, 0, z), (x + w, 0, z), (m[0] + w, m[1], m[2]), (m[0] - w, m[1], m[2]), (e[0] + w * tip, e[1], e[2]), (e[0] - w * tip, e[1], e[2])]
    p.add(V, [(0, 1, 2, 3), (3, 2, 4, 5)], c, j=.05)


def leaf(p, q, c, x, y, z):
    """A small eight-sided bit of foliage."""
    p.add([(q, 0, 0), (0, 0, q), (-q, 0, 0), (0, 0, -q), (0, q * .7, 0), (0, -q * .7, 0)], [(0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0), (1, 5, 0), (2, 5, 1), (3, 5, 2), (0, 5, 3)], c, (x, y, z), (0, u(0, 1.5), 0), j=.05)


# two fingers up: goes into a hand
v = part('spring_v', False)
for s in (-1, 1):
    v.rod((s * .022, .02, .01), (s * .115, .27, .01), .042, SKIN, 6, .038, j=0)
v = part('spring_point', False)                                                  # one finger out, along +z
v.rod((0, .02, .02), (0, .03, .25), .042, SKIN, 6, .036, j=0)

# ---------------------------------------------------------------- football
g = part('soccer_goal')                                                          # opening toward +z, three units wide; the white front is a piece of its own
w = part('soccer_posts', False)
w.rod((-1.565, 1.42, 0), (1.565, 1.42, 0), .065, WHITE, 8, j=0)
for s in (-1, 1):
    w.rod((s * 1.5, 0, 0), (s * 1.5, 1.42, 0), .065, WHITE, 8, j=0)
    g.rod((s * 1.5, 1.42, 0), (s * 1.5, 1.42, -.5), .04, 0xcac9cc, 5, j=.01)
    g.rod((s * 1.5, 1.42, -.5), (s * 1.5, .04, -1.0), .04, 0xcac9cc, 5, j=.01)
    g.rod((s * 1.5, .05, 0), (s * 1.5, .05, -1.0), .04, 0xcac9cc, 5, j=.01)
g.rod((-1.5, .05, -1.0), (1.5, .05, -1.0), .04, 0xcac9cc, 5, j=.01)
b = part('soccer_ball')
b.ball(.25, .25, .25, 14, 10, WHITE, j=.01)
t = (1 + 5 ** .5) / 2
for q in [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]:
    q = np.array(q) / math.hypot(1, t)
    b.rod(q * .235, q * .262, .088, 0x25263b, 5, .08, j=.02)
f = part('soccer_pitch')                                                         # mown in bands, the goal line at z = 0
for i in range(8):
    z0 = -1.35 + i * .45
    w = min(3.1, 5.95 - (3.95 + z0 + .45))
    if w > .2:
        f.box(w * 2, .05, .45, [0x68bf64, 0x4e9f55][i % 2], 0, .055, z0 + .225, j=.02)
for (w, d, x, z) in ((3.9, .075, 0, .02), (2.5, .075, 0, .84), (.075, .84, -1.25, .43), (.075, .84, 1.25, .43), (.2, .2, 0, 1.36)):
    f.box(w, .02, d, WHITE, x, .09, z, j=0)
p = part('soccer_pole')
p.rod((0, 0, 0), (0, 3.05, 0), .045, 0xefdec3, 6, j=.03)
p.ball(.08, .08, .08, 7, 5, 0xffb81c, 0, 3.08, 0, j=.02)
s_ = part('soccer_scarf')                                                        # round the neck, in the frame of the chest
s_.lathe([(.2, .27), (.315, .29), (.33, .36), (.27, .44), (.15, .46)], 12, VIOLET, s=(1, 1, .92), j=.05)
for i in range(6):
    k = -1.1 + i * .44
    s_.box(.05, .13, .03, WHITE, .325 * math.sin(k), .345, .3 * math.cos(k), (0, k, 0), j=0)
s_ = part('soccer_tail')                                                         # one end of it, hanging from the origin
for i in range(6):
    s_.box(.17, .1, .05, [VIOLET, VIOLET, WHITE, VIOLET, WHITE, VIOLET][i], .004 * i, -.05 - i * .1, .01 + i * .012, j=.02)
for i in range(4):
    s_.box(.025, .07, .03, PALE, -.05 + i * .036, -.67, .08, j=0)
c = part('soccer_tickets')
for i, a in enumerate((.2, -.12)):
    c.frame(0, .02, i * .03, (0, 0, a))
    c.box(.26, .38, .02, 0xf4fafd, 0, .2, 0, j=.01)
    c.box(.26, .13, .024, VIOLET, 0, .325, 0, j=.02)
    c.box(.26, .05, .024, VIOLET, 0, .035, 0, j=.02)
c.frame()

# ---------------------------------------------------------------- cherry trees: the wood first, the blossom comes in puffs
BARK, BARK2 = 0x5d4747, 0x4b3946
w = part('cherry_wood')                                                          # leans toward +x, about four units tall
L = [((0, 0, 0), (.08, .75, .02), .3, .22), ((.08, .75, .02), (-.02, 1.4, 0), .22, .18),
     ((-.02, 1.4, 0), (-.75, 2.25, .1), .14, .09), ((-.75, 2.25, .1), (-1.35, 2.75, .15), .09, .05), ((-.02, 1.4, 0), (.3, 2.3, .05), .16, .11), ((.3, 2.3, .05), (.15, 3.75, 0), .11, .04),
     ((.08, 1.05, .02), (.85, 1.95, .3), .13, .09), ((.85, 1.95, .3), (1.6, 2.55, .35), .09, .06), ((1.6, 2.55, .35), (2.2, 2.8, .3), .06, .03), ((.3, 2.3, .05), (1.08, 3.5, -.05), .08, .035), ((-.75, 2.25, .1), (-.72, 3.45, 0), .07, .035)]
for i, (a, e, q, q2) in enumerate(L):
    w.rod(a, e, q, [BARK, BARK2][i % 2], 7, q2, j=.12)
for i in range(5):
    w.rod((0, .12, 0), (math.cos(i * 1.3) * .5, 0, math.sin(i * 1.3) * .42), .11, BARK, 5, .04)
for name, cols in (('cherry_top', [0xffffff, 0xffe4ec, 0xffffff, 0xffd0e0]), ('cherry_mid', [0xffd0e0, 0xffe8ee, 0xffc4d6]), ('cherry_low', [0xf4b4c6, 0xffc4d6, 0xeca4b4])):
    q = part(name, False)
    q.rock(.3, cols, 0, 0, 0, (1.12, .84, 1.12), 0, j=.03)
q = part('cherry_dot', False)                                                    # single flowers, to break up the roundness
leaf(q, .09, [0xffffff, 0xffa8c4, 0xffd0e0], 0, 0, 0)
q = part('cherry_petal', False)
q.add([(-.07, 0, 0), (0, .012, .05), (.07, 0, 0), (0, .012, -.05)], [(0, 1, 2, 3)], 0xffb8cc, j=.05)

# ---------------------------------------------------------------- daffodils
for name, pet, back, cup, rim in (('daffodil_yellow', 0xfff44c, 0xffec3c, 0xffb81c, 0xff9a2c), ('daffodil_white', 0xffffff, 0xfffaf0, 0xffc83c, 0xff9a4c)):
    d = part(name, False)
    d.rod((0, 0, 0), (0, .72, 0), .032, 0x4e9f55, 3, .03, j=.03)
    d.rod((0, .71, 0), (0, .83, .06), .03, 0x68bf64, 3, .036, j=.03)
    d.frame(0, .85, .1, (-.42, 0, 0))
    for i in range(6):
        k = i * PI / 3 + PI / 6
        c_, s_ = math.cos(k), math.sin(k)
        r1, r2, h = .14, .27, .092
        z = .012 if i % 2 else -.012
        d.add([(0, 0, z), (r1 * c_ + h * s_, r1 * s_ - h * c_, z + .02), (r2 * c_, r2 * s_, z - .01), (r1 * c_ - h * s_, r1 * s_ + h * c_, z + .02)], [(0, 1, 2), (0, 2, 3)], pet if i % 2 else back, j=.02)
    d.lathe([(.06, 0), (.108, .15)], 6, cup, 0, 0, .01, (PI / 2, 0, 0), j=.02, cap=False)
    d.lathe([(.108, .15), (.066, .145), (.01, .1)], 6, [rim] * 6 + [0xec8825] * 6, 0, 0, .01, (PI / 2, 0, 0), j=.02, cap=False)
    d.frame()
q = part('daffodil_leaf')
for i in range(6):
    k = i * 2.4
    blade(q, math.cos(k) * .06, math.sin(k) * .06, u(.45, .78), k, u(.1, .32), .036, [0x2e6444, 0x3a7a4e, 0x3f8d51, 0x4e9f55][i % 4])

# ---------------------------------------------------------------- the picnic mat and the woven giant
m = part('mat_cloth')                                                            # brown and lavender squares on beige; along +z from the origin
N, M, C = 11, 8, .4
for i in range(N):
    for k in range(M):
        c_ = 0xb98a5b if not (i % 2 or k % 2) else 0xb4b4e0 if i % 2 and k % 2 else 0xefdec3
        m.add([((i - N / 2) * C, .05, k * C), ((i - N / 2) * C, .05, (k + 1) * C), ((i + 1 - N / 2) * C, .05, (k + 1) * C), ((i + 1 - N / 2) * C, .05, k * C)], [(0, 1, 2, 3)], c_, j=.02)
for s in (-1, 1):
    m.box(.07, .06, M * C + .07, 0x8d6a4a, s * N * C / 2, .03, M * C / 2, j=.03)
m.box(N * C, .06, .07, 0x8d6a4a, 0, .03, 0, j=.03)
m.box(N * C, .06, .07, 0x8d6a4a, 0, .03, M * C, j=.03)
r_ = part('mat_roll')
r_.rod((-N * C / 2, 0, 0), (N * C / 2, 0, 0), .5, [0xefdec3, 0xb98a5b, 0xefdec3, 0xb4b4e0], 10, j=.02)

STRAW = [0xf4d89c, 0xe0b878, 0xfff0d4, 0xecc884]


def weave(p, prof, n, twist, x=0, z=0, tilt=(0, 0, 0), s=(1, .8), w=.04, y=0):
    """A basket round a dark hollow: strips wound both ways over the profile."""
    p.frame(x, y, z, tilt)
    p.lathe([(q * .86, h) for q, h in prof], 9, 0x6b3c28, s=(s[0], 1, s[1]), j=.1)
    lo, hi = prof[0][1], prof[-1][1]
    for way in (-1, 1):
        for i in range(n):
            pts = []
            for (q, h) in prof:
                a = 2 * PI * i / n + way * twist * (h - lo) / (hi - lo)
                e = q * (1.0 if way > 0 else .96)
                pts.append((e * math.sin(a) * s[0], h, e * math.cos(a) * s[1]))
            for a, b_ in zip(pts, pts[1:]):
                if a[2] + b_[2] > -.12:                                          # the far side is never seen
                    p.rod(a, b_, w, STRAW[(i + (way > 0) * 2) % 4], 3, j=.08)
    for q, h in (prof[0], prof[-1]):                                             # a hoop at either end
        for i in range(10):
            a, b_ = 2 * PI * i / 10, 2 * PI * (i + 1) / 10
            p.rod((q * math.sin(a) * s[0], h, q * math.cos(a) * s[1]), (q * math.sin(b_) * s[0], h, q * math.cos(b_) * s[1]), w * 1.1, STRAW[1], 3, j=.06)
    p.frame()


w = part('mat_giant', False)                                                     # a person four units tall, looking toward +z: one long body, shoulders, a head
weave(w, [(.46, 0), (.42, .5), (.4, 1.0), (.43, 1.5), (.48, 2.0), (.56, 2.45), (.62, 2.72), (.5, 2.93), (.22, 3.03)], 13, 2.2, s=(1, .74), w=.043)
for s_ in (-1, 1):
    weave(w, [(.12, 0), (.15, .45), (.16, .95), (.17, 1.35), (.1, 1.52)], 6, 1.8, s_ * .69, .05, (0, 0, s_ * .04), w=.036, y=1.3)
w.box(.09, 1.35, .1, 0x4e251b, 0, .67, .32, j=.05)
weave(w, [(.2, 3.02), (.3, 3.2), (.35, 3.45), (.3, 3.7), (.13, 3.86)], 10, 1.7, s=(1, .95), w=.04)
h = part('mat_phone')
h.box(.2, .36, .05, 0x25263b, 0, .16, 0, j=.02)
h.box(.16, .3, .02, 0x7cbce0, 0, .16, -.026, j=.02)
h.cyl(.03, .03, .02, 6, 0x939bb2, .05, .28, .03, (PI / 2, 0, 0), j=0)

# ---------------------------------------------------------------- young trees by the lake
LEAF = [0xd4e46c, 0xadc053, 0xc4d862, 0xa3c94f, 0xbdcc63, 0x8bb747]
for name, seed, tall in (('lake_tree', 0, 3.0), ('lake_sapling', 3, 2.1)):
    t, l = part(name + '_wood'), part(name + '_leaf', False)
    x = [(0, 0, 0), (.1, tall * .4, 0), (-.04, tall * .72, .03), (.06, tall, 0)]
    for i in range(3):
        t.rod(x[i], x[i + 1], .095 - .02 * i, 0x855c4c, 5, .075 - .02 * i, j=.1)
    n = 9 if tall > 2.5 else 6
    for i in range(n):
        k, y = i * 2.4 + seed, tall * (.4 + .5 * i / n)
        q = tall * .31 * (1.15 - .6 * i / n) * u(.85, 1.15)
        a, e = (.02, y, .01), (math.cos(k) * q, y + tall * .17, math.sin(k) * q)
        t.rod(a, e, .035, 0x855c4c, 3, .018, j=.1)
        for m_ in range(11):
            f_, w_ = .25 + m_ * .08, .22
            leaf(l, u(.09, .16), LEAF[(i + m_) % 6], a[0] + (e[0] - a[0]) * f_ + u(-w_, w_), a[1] + (e[1] - a[1]) * f_ + u(-.1, .2), a[2] + (e[2] - a[2]) * f_ + u(-w_, w_))
    for i in range(8):
        leaf(l, u(.08, .12), LEAF[i % 6], u(-.24, .24), tall + u(-.15, .2), u(-.2, .2))
q = part('lake_stone')
q.rock(.2, 0xa391a0, 0, .06, 0, (1.2, .7, 1), 0, j=.06)
q = part('lake_grass')
for i in range(7):
    k = i * 2.4
    blade(q, math.cos(k) * .05, math.sin(k) * .05, u(.25, .5), k, u(.05, .2), .03, [0x8bb747, 0x68bf64, 0xc4d862][i % 3])

# ---------------------------------------------------------------- giant daisies
h = part('daisy_head')                                                           # opens upward, one unit across its petals' tips and a little more
for i in range(17):
    k = 2 * PI * i / 17
    lift, r2 = (.02, 1.0) if i % 2 else (.07, .95)
    c_, s_ = math.cos(k), math.sin(k)
    ring = [(.2, .055, 0), (.42, .095, .05 + lift), (.78, .125, .1 + lift), (r2, .055, .06 + lift)]
    V = []
    for (q, w_, y) in ring:
        V += [(q * c_ + w_ * s_, y, q * s_ - w_ * c_), (q * c_ - w_ * s_, y, q * s_ + w_ * c_)]
    for n_, cc in enumerate((0xc070b0, 0xfff0f8, 0xffffff)):
        h.add([V[n_ * 2], V[n_ * 2 + 1], V[n_ * 2 + 3], V[n_ * 2 + 2]], [(0, 1, 2, 3)], cc if n_ else 0xb060a8, j=.02)
h.ball(.27, .17, .27, 12, 5, 0xb87820, 0, .04, 0, j=.06, t1=PI * .55)
for i in range(11):
    k = 2 * PI * i / 11
    h.rock(.066, 0x935a7e, math.cos(k) * .255, .085, math.sin(k) * .255, j=.05)
for i in range(9):
    k = i * 2.4
    h.rock(.05, [0xffd23c, 0xedb14a][i % 2], math.cos(k) * .055 * math.sqrt(i + .3), .185 - .008 * i, math.sin(k) * .055 * math.sqrt(i + .3), j=.05)
h.cyl(.09, .22, .12, 9, 0x5b8536, 0, -.05, 0, j=.05)
t = part('daisy_stem')                                                           # one unit tall
for i in range(5):
    a, e = i / 5, (i + 1) / 5
    b_ = lambda q: math.sin(q * PI) * .05
    t.rod((b_(a), a, 0), (b_(e), e, 0), .062 - .004 * i, [0x76a53f, 0x8bb747][i % 2], 7, j=.04)
q = part('daisy_leaf')
for i in range(9):
    k = i * 2.4
    blade(q, math.cos(k) * .06, math.sin(k) * .06, u(.35, .75), k, u(.2, .45), .05, [0x537933, 0x6c9639, 0x76a53f][i % 3])
q = part('daisy_bud')
q.ball(.15, .13, .15, 9, 6, 0x537933, 0, .1, 0, j=.05)
q.ball(.11, .08, .11, 8, 4, 0xce98ac, 0, .18, 0, j=.05)
c = part('daisy_camera')                                                         # hangs in front of the chest; its strap goes up to the neck
c.box(.4, .25, .16, 0x25263b, 0, -.12, 0, j=.03)
c.box(.17, .09, .14, 0x25263b, 0, .04, 0, j=.03)
c.cyl(.115, .125, .17, 12, 0x3c3c58, 0, -.13, .15, (PI / 2, 0, 0), j=.03)
c.cyl(.085, .085, .02, 10, 0x7b8ba6, 0, -.13, .245, (PI / 2, 0, 0), j=0)
c.cyl(.045, .045, .02, 8, 0x24264e, 0, -.13, .255, (PI / 2, 0, 0), j=0)
c.box(.05, .035, .05, 0xd2444e, -.13, .02, 0, j=0)
s_ = part('daisy_strap')
for s in (-1, 1):
    s_.box(.055, .5, .03, 0x1d1c3a, s * .13, .245, -.055, (.18, 0, s * -.1), j=.02)
    s_.box(.03, .13, .034, 0xebebed, s * .145, .2, -.05, (.18, 0, s * -.1), j=0)

# ---------------------------------------------------------------- the boardwalk and the reeds
WOOD = [0x855c4c, 0x8d6658, 0x76524a, 0x94705f]
d = part('deck_floor')                                                           # planks across the way, in the yard's own frame
for i in range(44):
    x = -4.3 + (i + .5) * 8.6 / 44
    z1 = min(2.98, 6.15 - abs(x))
    if z1 > 1.45:
        d.box(.18, .1, z1 - 1.3, WOOD[(i * 7) % 4], x, .1, (z1 + 1.3) / 2, j=.06)
d.box(6.3, .12, .09, 0x5a3b3a, 0, .08, 3.0, j=.05)
d.box(9.2, .12, .09, 0x5a3b3a, 0, .08, 1.28, j=.05)
r_ = part('deck_rail')                                                           # one bay, from its post to the next one, 1.3 to the right
r_.box(.17, 1.1, .17, 0x855c5c, 0, .55, 0, j=.03)
r_.box(.23, .07, .23, 0xa36c7a, 0, 1.13, 0, j=.03)
r_.box(1.3, .09, .15, 0xa36c7a, .65, .98, 0, j=.03)
r_.box(1.3, .08, .08, 0x7c495b, .65, .56, 0, j=.03)
r_.box(1.3, .08, .08, 0x7c495b, .65, .24, 0, j=.03)
for i in range(4):
    r_.box(.075, .8, .07, 0x7c495b, .26 + i * .26, .56, .01, j=.05)
r_ = part('deck_post')
r_.box(.17, 1.1, .17, 0x855c5c, 0, .55, 0, j=.03)
r_.box(.23, .07, .23, 0xa36c7a, 0, 1.13, 0, j=.03)
q = part('deck_reed')
for i in range(7):
    k = i * 2.4
    reed(q, math.cos(k) * .06 * i ** .5, math.sin(k) * .06 * i ** .5, u(.65, 1.08), k, u(.08, .3), .042, [0x68bf64, 0x4e9f55, 0x8bb747, 0x60b259, 0xa3c94f][i % 5])
q = part('deck_dry')
for i in range(6):
    k = i * 2.4
    reed(q, math.cos(k) * .06 * i ** .5, math.sin(k) * .06 * i ** .5, u(.8, 1.15), k, u(.06, .24), .04, [0xf4cc7c, 0xffdc94, 0xe0ac60, 0xf0c45c][i % 4])
for i in range(3):
    k = i * 2.1
    x_, z_ = math.cos(k) * .1, math.sin(k) * .1
    q.add([(x_, .92, z_), (x_ * 1.3 + .055, 1.12, z_ * 1.3), (x_ * 1.9, 1.38, z_ * 1.9), (x_ * 1.3 - .055, 1.12, z_ * 1.3)], [(0, 1, 2, 3)], [0xffd48c, 0xffe4b0, 0xf4c878][i], j=.04)
