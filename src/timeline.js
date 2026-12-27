// The whole film in seconds. Everything that happens reads its time from here.
export const T = {
  wave: 0, pray: 6.2, wish: 9, count: 12.6, launch: 16.9, fire: 17.7, thanks: 26, dawn: 36.6, sun: 38.6, turn: 45, bow: 46.6, ask: 54.4,
};
export const CARD = 5.4, SPREAD = 1.7;                // the card opens and the village appears, before the film; when the village fills the screen
export const DANCE = 8.2;                              // how long they dance with the money

export const CAPTIONS = [
  { id: 'hello', from: 2.2, to: 5.9 },
  { id: 'night', from: 6.9, to: 11.8 },
  { id: 'hny', from: 18.6, to: 25.2, big: true },
  { id: 'thanks1', from: 26.6, to: 29.7 },
  { id: 'thanks2', from: 29.9, to: 33.0 },
  { id: 'note', from: 33.2, to: T.dawn, hand: true },
  { id: 'last', from: 45.6, to: 54.2, day: true, big: true },
];

// camera: from one shot to the next between these times
export const CAMERA = [
  { at: 0, shot: 'village' }, { from: 0, at: 6, shot: 'wide' }, { from: 25.2, at: 28, shot: 'couple' },
  { from: 36.2, at: 39.4, shot: 'dawn' }, { from: 44.2, at: 46.6, shot: 'bow' }, { from: 53.4, at: 55, shot: 'ask' },
];

// light: from one look to the next between these times
export const LOOKS = [
  { at: 0, look: 'fairy' }, { from: 3, at: 6, look: 'night' }, { from: 17.4, at: 20, look: 'party' }, { from: 37, at: 40.4, look: 'dawn' }, { from: 41, at: 43.4, look: 'morning' }, { from: 43.5, at: 45.8, look: 'day' },
];

// bursts: time, x and y as shares of the half picture, radius in art pixels, colour, kind
export const BURSTS = [
  [17.7, -0.36, 0.78, 76, 'gold', 'ring', 1], [18.6, 0.5, 0.74, 63, 'pink', 'ring', 1], [19.4, 0.04, 0.88, 56, 'cyan', 'ring', 1],
  [20.3, -0.58, 0.66, 59, 'green', 'ring', 1], [21.1, 0.4, 0.84, 73, 'gold', 'double', 1], [22.0, -0.22, 0.84, 66, 'pink', 'double', 1],
  [22.9, 0.62, 0.68, 56, 'cyan', 'ring', 1], [23.7, -0.5, 0.8, 71, 'white', 'double', 1], [24.7, 0.14, 0.84, 78, 'gold', 'double', 1],
  [27.4, -0.74, 0.8, 34, 'pink', 'ring', 0], [28.8, 0.76, 0.82, 32, 'gold', 'ring', 0], [30.5, -0.7, 0.86, 30, 'cyan', 'ring', 0],
  [32.0, 0.72, 0.8, 34, 'green', 'ring', 0], [33.7, -0.76, 0.78, 32, 'gold', 'ring', 0], [35.0, 0.74, 0.84, 34, 'pink', 'ring', 0],
  [36.0, 0.0, 0.72, 88, 'gold', 'willow', 0],
];

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const span = (t, a, b) => ease((t - a) / (b - a));
// the pair of keys around t, and how far between them
export function between(keys, t) {
  let i = 0;
  while (i + 1 < keys.length && t >= keys[i + 1].from) i++;
  const k = i === 0 ? 1 : ease((t - keys[i].from) / (keys[i].at - keys[i].from));
  return [keys[Math.max(0, i - 1)], keys[i], k];
}
