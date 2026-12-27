// Every scene by the name in the picture's `map`. A scene is
//   file    which models it needs (models/props-<file>.glb)
//   light   'sunset' or 'evening' instead of the light of the season; still: nothing falls from the sky; aurora
//   ground  what the ground turns into, see ground() in ../seasons.js
//   hide    what is put away meanwhile: mat, mortars, yut, pine, grass, flowers, sheep
//   pair    what the two do: him, her or both, a pose of ../couple.js by name or a function of the time
//   build   makes the things once and returns what moves them, called on every frame with the state s of ../stage.js
import special from './special.js';
import winter from './winter.js';
import spring from './spring.js';
import summer from './summer.js';
import autumn from './autumn.js';
const files = { special, winter, spring, summer, autumn };
export const FILES = Object.keys(files);
export const SCENES = Object.fromEntries(Object.entries(files).flatMap(([file, set]) => Object.entries(set).map(([key, s]) => [key, { ...s, file }])));
