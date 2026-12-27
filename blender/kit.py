"""The tools the models are made with: a mesh in the making, simple solids, ambient occlusion, export.

Used by build.py (the island and the people) and props.py (what comes with each picture of the year).
Everything is y-up, like the page. Colour lives on the faces: each face is a little off its base colour.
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


def meshes(scene):
    """Turns the parts into Blender objects, one each; returns how many triangles there are."""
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
    return tris


def export(out):
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_normals=False, export_texcoords=False, export_yup=True,
                              export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_animations=False, export_materials='EXPORT')
