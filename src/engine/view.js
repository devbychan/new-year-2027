// Camera and picture size. The picture is drawn small and scaled up by a whole number of screen pixels.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// p: what the camera looks at; w: how many units fit across; e, yaw: angles; off: where p sits, as a share of half the height
export const SHOTS = {
  door: { p: V(0, 1.2, 0), w: 17, e: 20, yaw: 4, off: -0.1 },
  village: { p: V(0, 1.2, 0), w: 25, e: 22, yaw: 16, off: -0.17 },
  wide: { p: V(0, 1.2, 0), w: 13.4, e: 30, yaw: 45, off: -0.17 },
  year: { p: V(0, 1.2, 0), w: 15, e: 30, yaw: 45, off: -0.66 },
  couple: { p: V(1.5, 1.5, 1.5), w: 6.3, e: 18, yaw: 45, off: -0.36, h: 1.62, drop: 0.14 },
  dawn: { p: V(0, 1.2, 0), w: 13.4, e: 24, yaw: 45, off: -0.2 },
  bow: { p: V(1.5, 1.0, 1.5), w: 7.4, e: 33, yaw: 45, off: -0.46, h: 1.62, drop: 0.04 },
  ask: { p: V(1.5, 1.3, 1.5), w: 6.6, e: 19, yaw: 45, off: -0.27, h: 1.62, drop: 0.16 },
};
const mixNum = (a, b, k) => a + (b - a) * k;
export const mixShot = (a, b, k) => ({
  p: a.p.clone().lerp(b.p, k), w: Math.exp(Math.log(a.w) * (1 - k) + Math.log(b.w) * k),
  e: a.e + (b.e - a.e) * k, yaw: a.yaw + (b.yaw - a.yaw) * k, off: a.off + (b.off - a.off) * k, h: mixNum(a.h ?? 1.38, b.h ?? 1.38, k), drop: mixNum(a.drop ?? 0, b.drop ?? 0, k),
});

export class View {
  constructor(renderer, pipe, canvas) {
    Object.assign(this, { renderer, pipe, canvas, art: 0, k: 1, W: 8, H: 8, s: 1, u: 0.05, drag: 0 });
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 130);
    this.sky = new THREE.Group();     // behind everything, one unit = one art pixel
    this.front = new THREE.Group();   // the same, in front
    this.right = V(1, 0, 0); this.up = V(0, 1, 0); this.dir = V(0, 0, 1);
    this.ndc = V(0, 0, 0);
  }

  resize() {
    const w = innerWidth, h = innerHeight, dpr = window.devicePixelRatio || 1;
    const side = Math.min(w, h); if (!this.art) this.art = side < 600 ? 430 : 520;                  // how many art pixels across the short side, about
    const s = Math.max(1, Math.round((side * dpr) / this.art)) / dpr;
    const even = (x) => Math.ceil(x / 2 - 1e-4) * 2, W = even(w / s), H = even(h / s);              // even, so the centre falls between two pixels and flat dots sit on whole ones
    if (W === this.W && H === this.H && s === this.s) return false;
    Object.assign(this, { W, H, s, k: Math.min(W, H) / 330 });
    this.renderer.setSize(W, H, false);
    this.canvas.style.width = W * s + 'px';
    this.canvas.style.height = H * s + 'px';
    this.pipe.setSize(W, H);
    return true;
  }

  apply(shot) {
    const { camera: c, W, H } = this;
    const wide = W > H, u = this.u = Math.max(shot.w / W, (shot.w * (shot.h || 1.38)) / H), squat = Math.min(1, Math.max(0, (2 - H / W) / 0.42)),
      off = shot.off - (wide ? shot.drop || 0 : shot.w < 8 ? 0.13 * squat : 0);                     // on a wide or a short screen the scene sits lower, clear of the words
    c.left = (-W / 2) * u; c.right = (W / 2) * u; c.top = (H / 2) * u; c.bottom = (-H / 2) * u;
    c.updateProjectionMatrix();
    const a = THREE.MathUtils.degToRad(shot.yaw + this.drag), e = THREE.MathUtils.degToRad(shot.e);
    this.dir.set(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a));
    c.position.copy(shot.p).addScaledVector(this.dir, 60);
    c.lookAt(shot.p);
    c.updateMatrixWorld();
    this.right.setFromMatrixColumn(c.matrixWorld, 0);
    this.up.setFromMatrixColumn(c.matrixWorld, 1);
    c.position.addScaledVector(this.up, -off * (H / 2) * u);
    c.updateMatrixWorld();
    for (const [g, d] of [[this.sky, -110], [this.front, -30]]) {
      g.quaternion.copy(c.quaternion);
      g.position.copy(c.position).addScaledVector(this.dir, d);
      g.scale.setScalar(u);
    }
  }

  // where a point in the world falls on the picture, in art pixels from the centre
  toPx(p) { this.ndc.copy(p).project(this.camera); return [this.ndc.x * this.W / 2, this.ndc.y * this.H / 2]; }
}
