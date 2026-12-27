// The light and colour of each time of day, and the mixture between two of them.
import * as THREE from 'three';

// a colour that comes out of the tone curve in pixel.js as the one written here
export const inv = (h) => { const c = new THREE.Color().setStyle(h, THREE.SRGBColorSpace); for (const k of 'rgb') c[k] = -Math.log(1 - Math.min(0.985, c[k])) / 1.35; return c; };
const C = (h) => new THREE.Color(h);
const look = (o) => ({ ...o, sky: o.sky.map(inv), cloud: o.cloud.map(inv), paper: inv(o.paper).multiplyScalar(o.paperGain), red: inv(o.red).multiplyScalar(o.lampGain), blue: inv(o.blue).multiplyScalar(o.lampGain),
  hemiSky: C(o.hemiSky), hemiGround: C(o.hemiGround), key: C(o.key), fill: C(o.fill), rim: C(o.rim) });

export const LOOKS_BY_NAME = {
  night: look({ palette: 'night', sky: ['#1d2b64', '#2f4a94', '#5a86c8'], cloud: ['#3f62ac', '#5a86c8', '#84b0e0'], paper: '#ffcf7a', paperGain: 1.05, red: '#e8505c', blue: '#4d89c0', lampGain: 1,
    hemiSky: '#a8c0ff', hemiGround: '#8a7488', hemi: 2.0, key: '#d8e0ff', keyI: 1.35, fill: '#ffe0c8', fillI: 0.75, rim: '#7cc8f0', rimI: 1.2, lamp: 1, sat: 1.2, bloom: 0.36, stars: 1 }),
  // the village the card opens on
  fairy: look({ palette: 'night', sky: ['#2a2f7c', '#7a5cb8', '#f2a0c0'], cloud: ['#7a68b8', '#b48ccc', '#f0bcd4'], paper: '#ffd98a', paperGain: 1.15, red: '#e8505c', blue: '#4d89c0', lampGain: 1.05,
    hemiSky: '#c0b8ff', hemiGround: '#a07c90', hemi: 2.15, key: '#ece0ff', keyI: 1.45, fill: '#ffdcc8', fillI: 0.9, rim: '#ffa8d0', rimI: 1.4, lamp: 1.1, sat: 1.25, bloom: 0.44, stars: 1 }),
  party: look({ palette: 'night', sky: ['#26387a', '#4a4fa8', '#8a86d8'], cloud: ['#5a5cae', '#8a86d8', '#b0a8e8'], paper: '#ffcf7a', paperGain: 1.05, red: '#e8505c', blue: '#4d89c0', lampGain: 1,
    hemiSky: '#b4b8ff', hemiGround: '#947488', hemi: 2.1, key: '#ece0ff', keyI: 1.4, fill: '#ffe0c8', fillI: 0.8, rim: '#a8b8f8', rimI: 1.2, lamp: 1, sat: 1.2, bloom: 0.32, stars: 0.8 }),
  dawn: look({ palette: 'dawn', sky: ['#6c74c4', '#f4a09a', '#ffe7a3'], cloud: ['#d88aa4', '#f8b09c', '#ffd8a8'], paper: '#ffe7a3', paperGain: 0.8, red: '#dc5058', blue: '#5f86c9', lampGain: 0.7,
    hemiSky: '#f0c8e0', hemiGround: '#b8a070', hemi: 1.6, key: '#ffc890', keyI: 2.0, fill: '#fff4e0', fillI: 0.5, rim: '#ffb060', rimI: 2.0, lamp: 0.15, sat: 1.12, bloom: 0.12, stars: 0 }),
  morning: look({ palette: 'day', sky: ['#8fb8e8', '#ffd9c8', '#fff1c9'], cloud: ['#f4b8a8', '#ffdcc8', '#fff4e8'], paper: '#fff0cc', paperGain: 0.78, red: '#dc5058', blue: '#5f86c9', lampGain: 0.72,
    hemiSky: '#f4e8f0', hemiGround: '#c4a088', hemi: 1.55, key: '#ffe2c0', keyI: 2.6, fill: '#fff4e0', fillI: 0.5, rim: '#ffc880', rimI: 1.4, lamp: 0.04, sat: 1.12, bloom: 0.15, stars: 0 }),
  day: look({ palette: 'day', sky: ['#6fc4ee', '#c4e8f2', '#fff1c9'], cloud: ['#a4cdea', '#d4eaf8', '#fbfdff'], paper: '#fff6dc', paperGain: 0.75, red: '#dc5058', blue: '#5f86c9', lampGain: 0.75,
    hemiSky: '#e8f4ff', hemiGround: '#c4a088', hemi: 1.5, key: '#fff2e0', keyI: 3.0, fill: '#fff4e0', fillI: 0.5, rim: '#ffe0a0', rimI: 0.7, lamp: 0, sat: 1.12, bloom: 0.1, stars: 0 }),
  // the yard in the year's pictures
  snowday: look({ palette: 'seasons', sky: ['#7fb4e4', '#c2dcf0', '#f0f4fa'], cloud: ['#a4c0e0', '#d4e4f4', '#fbfdff'], paper: '#ffe9b4', paperGain: 0.85, red: '#dc5058', blue: '#5f86c9', lampGain: 0.8,
    hemiSky: '#e4eeff', hemiGround: '#b4a8b8', hemi: 1.45, key: '#fff4ec', keyI: 2.3, fill: '#f4f0ff', fillI: 0.45, rim: '#cfe4ff', rimI: 0.7, lamp: 0.1, sat: 1.12, bloom: 0.08, stars: 0 }),
  spring: look({ palette: 'seasons', sky: ['#86c8f0', '#d8e8f4', '#ffe6ea'], cloud: ['#c0cdea', '#e8e4f4', '#fffafc'], paper: '#fff6dc', paperGain: 0.75, red: '#dc5058', blue: '#5f86c9', lampGain: 0.75,
    hemiSky: '#f0f0ff', hemiGround: '#c8a494', hemi: 1.55, key: '#fff2e0', keyI: 2.9, fill: '#fff4e0', fillI: 0.5, rim: '#ffd4d8', rimI: 0.7, lamp: 0, sat: 1.12, bloom: 0.1, stars: 0 }),
  summer: look({ palette: 'seasons', sky: ['#4fb4ee', '#a4dcf4', '#e4f6ec'], cloud: ['#94c4ea', '#d0eaf8', '#fbfdff'], paper: '#fff6dc', paperGain: 0.75, red: '#dc5058', blue: '#5f86c9', lampGain: 0.75,
    hemiSky: '#e4f4ff', hemiGround: '#b8a880', hemi: 1.5, key: '#fff6dc', keyI: 3.2, fill: '#fff4e0', fillI: 0.5, rim: '#f0ffc0', rimI: 0.7, lamp: 0, sat: 1.18, bloom: 0.1, stars: 0 }),
  autumn: look({ palette: 'seasons', sky: ['#7a7cc4', '#f0a488', '#ffdc9c'], cloud: ['#d88c94', '#f8b48c', '#ffdcac'], paper: '#ffe7a3', paperGain: 0.9, red: '#dc5058', blue: '#5f86c9', lampGain: 0.8,
    hemiSky: '#f0d4e0', hemiGround: '#b89870', hemi: 1.6, key: '#ffd0a0', keyI: 2.3, fill: '#fff4e0', fillI: 0.5, rim: '#ffb060', rimI: 1.4, lamp: 0.3, sat: 1.12, bloom: 0.12, stars: 0 }),
  sunset: look({ palette: 'seasons', sky: ['#6a5a9c', '#f08458', '#ffc46c'], cloud: ['#b4647c', '#f08c60', '#ffc88c'], paper: '#ffe7a3', paperGain: 1, red: '#dc5058', blue: '#5f86c9', lampGain: 0.9,
    hemiSky: '#e8b4c4', hemiGround: '#a87c68', hemi: 1.35, key: '#ffb070', keyI: 2.5, fill: '#ffe0c8', fillI: 0.45, rim: '#ff9444', rimI: 2.2, lamp: 0.55, sat: 1.16, bloom: 0.18, stars: 0 }),
  evening: look({ palette: 'polar', sky: ['#1a2050', '#34407e', '#7a6ca4'], cloud: ['#3f4a88', '#6468a8', '#9c90c4'], paper: '#ffcf7a', paperGain: 1.15, red: '#e8505c', blue: '#4d89c0', lampGain: 1.1,
    hemiSky: '#a8b0f0', hemiGround: '#947468', hemi: 1.7, key: '#dcd4ff', keyI: 1.1, fill: '#ffdcb8', fillI: 0.85, rim: '#8cb4f0', rimI: 1.0, lamp: 1.15, sat: 1.2, bloom: 0.36, stars: 1 }),
  polar: look({ palette: 'polar', sky: ['#14204e', '#22407c', '#4a78b0'], cloud: ['#38589c', '#5080bc', '#84b0dc'], paper: '#ffcf7a', paperGain: 1.05, red: '#e8505c', blue: '#4d89c0', lampGain: 1,
    hemiSky: '#a0d0f0', hemiGround: '#7c7898', hemi: 1.8, key: '#d0e8f4', keyI: 1.25, fill: '#ffe4d0', fillI: 0.7, rim: '#70f0c0', rimI: 1.0, lamp: 1, sat: 1.2, bloom: 0.34, stars: 1 }),
};
export const YEAR = ['snowday', 'spring', 'summer', 'autumn', 'polar'];

export function mixLook(a, b, k) {
  const o = { from: a.palette, to: b.palette, mix: a.palette === b.palette ? 0 : k };
  if (k >= 1) { o.from = b.palette; o.mix = 0; }
  for (const key in b) {
    const x = a[key], y = b[key];
    if (typeof y === 'number') o[key] = x + (y - x) * k;
    else if (Array.isArray(y)) o[key] = y.map((c, i) => x[i].clone().lerp(c, k));
    else if (y.isColor) o[key] = x.clone().lerp(y, k);
  }
  return o;
}
