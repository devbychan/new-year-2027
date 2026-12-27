// Shrinks Blender's exports for phones: quantised and meshopt-compressed. node blender/pack.mjs [world | props-winter ...]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import { statSync } from 'node:fs';
await MeshoptEncoder.ready;
const at = (p) => new URL('../public/models/' + p, import.meta.url).pathname;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
for (const name of process.argv.length > 2 ? process.argv.slice(2) : ['world']) {
  const doc = await io.read(at(`${name}.raw.glb`).replace('public/models', 'blender'));
  await doc.transform(dedup(), weld(), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeColor: 8 }));
  await io.write(at(`${name}.glb`), doc);
  console.log(`${name}.glb`, (statSync(at(`${name}.glb`)).size / 1024).toFixed(0) + ' KB');
}
