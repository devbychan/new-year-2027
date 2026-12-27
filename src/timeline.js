// The whole film in seconds. Everything that happens reads its time from here.
export const T = {
  wave: 0, year: 6.2, fire: 7, thanks: 15.3, dawn: 25.9, sun: 27.9, turn: 34.3, bow: 35.9, ask: 43.7,   // year: the pictures come in here, and the first rocket goes up right after them
};
export const CARD = 5.4, SPREAD = 1.7;                // the card opens and the village appears, before the film; when the village fills the screen
export const RISE = 6.4;                               // how long the sun takes to come up: it is up when they turn round
export const DANCE = 8.2;                              // how long they dance with the money

export const CAPTIONS = [
  { id: 'hello', from: 2.2, to: 5.9 },
  { id: 'hny', from: 7.1, to: 14.5, big: true },
  { id: 'thanks1', from: 15.9, to: 19 },
  { id: 'thanks2', from: 19.2, to: 22.3 },
  { id: 'note', from: 22.5, to: T.dawn, hand: true },
  { id: 'last', from: 34.9, to: 43.5, day: true, big: true },
];

// camera: from one shot to the next between these times
export const CAMERA = [
  { at: 0, shot: 'village' }, { from: 0, at: 6, shot: 'wide' }, { from: 14.5, at: 17.3, shot: 'couple' },
  { from: 25.5, at: 28.7, shot: 'dawn' }, { from: 33.5, at: 35.9, shot: 'bow' }, { from: 42.7, at: 44.3, shot: 'ask' },
];

// light: from one look to the next between these times
export const LOOKS = [
  { at: 0, look: 'fairy' }, { from: 3, at: 6, look: 'night' }, { from: 6.7, at: 9.3, look: 'party' }, { from: 26.3, at: 29.3, look: 'dawn' }, { from: 29.8, at: 31.7, look: 'morning' }, { from: 31.8, at: 33.7, look: 'day' },
];

// bursts: time, x and y as shares of the half picture, radius in art pixels, colour, kind
export const BURSTS = [
  [7, -0.36, 0.78, 76, 'gold', 'ring', 1], [7.9, 0.5, 0.74, 63, 'pink', 'ring', 1], [8.7, 0.04, 0.88, 56, 'cyan', 'ring', 1],
  [9.6, -0.58, 0.66, 59, 'green', 'ring', 1], [10.4, 0.4, 0.84, 73, 'gold', 'double', 1], [11.3, -0.22, 0.84, 66, 'pink', 'double', 1],
  [12.2, 0.62, 0.68, 56, 'cyan', 'ring', 1], [13, -0.5, 0.8, 71, 'white', 'double', 1], [14, 0.14, 0.84, 78, 'gold', 'double', 1],
  [16.7, -0.74, 0.8, 34, 'pink', 'ring', 0], [18.1, 0.76, 0.82, 32, 'gold', 'ring', 0], [19.8, -0.7, 0.86, 30, 'cyan', 'ring', 0],
  [21.3, 0.72, 0.8, 34, 'green', 'ring', 0], [23, -0.76, 0.78, 32, 'gold', 'ring', 0], [24.3, 0.74, 0.84, 34, 'pink', 'ring', 0],
  [25.3, 0.0, 0.72, 88, 'gold', 'willow', 0],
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
