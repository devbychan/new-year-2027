// Shrinks Blender's export for phones: quantised and meshopt-compressed.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import { statSync } from 'node:fs';
await MeshoptEncoder.ready;
const at = (p) => new URL('../public/models/' + p, import.meta.url).pathname;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(at('world.raw.glb').replace('public/models', 'blender'));
await doc.transform(dedup(), weld(), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeColor: 8 }));
await io.write(at('world.glb'), doc);
console.log('world.glb', (statSync(at('world.glb')).size / 1024).toFixed(0) + ' KB');
