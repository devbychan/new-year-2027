"""A wallaby, and a table with a cake and beer for two."""
from kit import *

FUR, BACK, RED, BELLY, DARK, EAR = 0xd0b090, 0xb49474, 0xc49878, 0xf8e8d4, 0x4a322e, 0xf0b4a4

# ---------------------------------------------------------------- wallaby: looks along +x; each piece turns at its own joint
b = part('wallaby_body')                                                         # from the hips up to the shoulders
b.lathe([(.0, -.2), (.15, -.17), (.245, -.04), (.27, .1), (.245, .27), (.195, .43), (.155, .57), (.12, .7), (.09, .8), (.0, .84)], 12, [FUR, FUR, FUR, FUR, FUR, FUR, RED, RED, FUR], j=.012)
b.ball(.15, .34, .17, 10, 8, BELLY, .13, .2, 0, j=.012)                          # one long pale front, from the chest down
b.ball(.12, .3, .15, 9, 6, BACK, -.17, .16, 0, j=.02)
h = part('wallaby_head')
h.ball(.135, .125, .115, 9, 6, FUR, .03, .05, 0, j=.025)
h.rod((.08, .04, 0), (.25, -.015, 0), .092, FUR, 7, .056, j=.025)
h.ball(.05, .046, .05, 7, 4, DARK, .265, -.012, 0, j=0)
for s in (-1, 1):
    h.rod((.12, .0, s * .068), (.235, -.03, s * .042), .026, BELLY, 5, .02, j=.02)  # the pale stripe along the cheek
    h.ball(.026, .032, .016, 7, 5, 0x1c1214, .105, .072, s * .093, j=0)
    h.box(.012, .012, .01, 0xffffff, .112, .085, s * .108, j=0)
e = part('wallaby_ear')
e.ball(.022, .15, .062, 7, 6, FUR, 0, .13, 0, j=.025)
e.ball(.014, .115, .04, 7, 5, EAR, .014, .13, 0, j=.02)
a = part('wallaby_arm')
a.rod((0, 0, 0), (.05, -.19, 0), .052, FUR, 6, .036, j=.025)
a.rod((.05, -.18, 0), (.15, -.3, 0), .036, FUR, 6, .03, j=.025)
a.box(.09, .045, .06, DARK, .18, -.32, 0, (0, 0, -.5), j=.025)
g = part('wallaby_leg')
g.ball(.15, .2, .085, 8, 6, FUR, .04, -.08, 0, j=.025)
g.rod((.09, -.2, 0), (-.1, -.33, 0), .062, FUR, 6, .044, j=.025)
g.rod((-.1, -.35, 0), (.2, -.375, 0), .044, FUR, 6, .036, j=.025)
g.box(.13, .05, .075, DARK, .24, -.38, 0, j=.025)
t = part('wallaby_tail')
t.rod((0, 0, 0), (-.24, -.17, 0), .1, BACK, 7, .066, j=.025)
t.rod((-.23, -.165, 0), (-.5, -.25, 0), .066, BACK, 7, .044, j=.025)
t.rod((-.49, -.248, 0), (-.76, -.24, 0), .044, FUR, 6, .022, j=.025)
# dry seaside grass
q = part('wallaby_tuft')
for i in range(9):
    k = i * 2.4
    q.rod((math.cos(k) * .05, 0, math.sin(k) * .05), (math.cos(k) * u(.1, .2), u(.22, .42), math.sin(k) * u(.1, .2)), .022, [0xd8c088, 0xc0a078, 0xe8d8a4][i % 3], 3, .008)

# ---------------------------------------------------------------- anniversary
AMBER, FOAM = 0xf4a42c, 0xfff6e0
m = part('anniversary_beer')                                                     # a tall glass, narrow at the foot, its foam apart
m.lathe([(.085, 0), (.1, .04), (.1, .1), (.125, .34), (.15, .5)], 10, [0xf4a42c, 0xf8b43c], j=.03)
m.lathe([(.092, 0), (.108, .035)], 10, 0xfff0c0, j=.02)
m.rod((.09, .1, .085), (.112, .44, .1), .012, 0xffe8a8, 4, j=0)
f = part('anniversary_foam')
f.cyl(.155, .16, .09, 10, FOAM, 0, .54, 0, j=.02)
for i in range(7):
    k = i * 2 * PI / 7
    f.rock(.062, FOAM, math.cos(k) * .1, .6, math.sin(k) * .1, (1, .8, 1), 1, j=.03)
f.rock(.08, FOAM, 0, .63, 0, (1, .8, 1), 1, j=.03)
c = part('anniversary_cake')
c.cyl(.52, .52, .05, 18, 0xf4ecdc, 0, .3, 0, j=.02)                              # on a little round table
c.cyl(.62, .62, .07, 18, 0x9a5c38, 0, .24, 0, j=.05)
for i in range(3):
    k = i * 2 * PI / 3 + .5
    c.rod((math.cos(k) * .4, 0, math.sin(k) * .4), (math.cos(k) * .34, .22, math.sin(k) * .34), .05, 0x7a4228, 5)
c.cyl(.4, .4, .26, 16, 0xfff4e4, 0, .455, 0, j=.02)
c.cyl(.405, .405, .05, 16, 0xe8586c, 0, .46, 0, j=.03)
c.cyl(.415, .4, .07, 16, 0xffb0c0, 0, .6, 0, j=.02)
for i in range(8):
    k = i * 2 * PI / 8
    c.box(.07, .1, .05, 0xffb0c0, math.cos(k) * .4, .545 - (i % 2) * .02, math.sin(k) * .4, (0, -k + PI / 2, 0), j=.02)
    c.ball(.052, .056, .052, 7, 5, 0xe83440, math.cos(k + .39) * .3, .665, math.sin(k + .39) * .3, j=.05)
o = part('anniversary_one')                                                      # the candle, a figure 1
o.box(.12, .38, .1, 0xffd84c, 0, .2, 0, j=.02)
o.box(.13, .09, .1, 0xffd84c, -.08, .33, 0, (0, 0, .62), j=.02)
o.box(.29, .08, .1, 0xffd84c, 0, .035, 0, j=.02)
o.rod((0, .38, 0), (0, .44, 0), .014, 0x4a2c28, 4)
w = part('anniversary_bunting')                                                  # little flags on a string, 1 unit to the right, hung from both ends
for i in range(9):
    x = (i + .5) / 9
    w.rod((i / 9, -.34 * (1 - (2 * i / 9 - 1) ** 2), 0), ((i + 1) / 9, -.34 * (1 - (2 * (i + 1) / 9 - 1) ** 2), 0), .006, 0xf4ecdc, 3, j=0)
    y = -.34 * (1 - (2 * x - 1) ** 2)
    w.add([(x - .042, y, .004), (x + .042, y, .004), (x, y - .12, .004), (x - .042, y, -.004), (x + .042, y, -.004), (x, y - .12, -.004)], [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], [0xe83440, 0xffd84c, 0x7cc4ec, 0xffb0c0][i % 4], j=.02)
