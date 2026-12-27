"""Builds what the yard puts out for each picture of the year, and exports blender/props-*.raw.glb.

  blender -b --factory-startup --python blender/props.py                 all of them
  blender -b --factory-startup --python blender/props.py -- winter       only blender/scenes/winter.py

Each file in blender/scenes makes parts named <scene>_<thing>, standing on y = 0 around their own origin, so the page
can place, turn and scale them. src/world/scenes/<same name>.js puts them on the island.
"""
import os, sys, runpy
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import kit
from kit import bpy, parts, occlusion, meshes, export, R

names = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['special', 'winter', 'spring', 'summer', 'autumn']
for name in names:
    parts.clear()
    R.seed(2027)
    runpy.run_path(os.path.join(HERE, 'scenes', name + '.py'))
    for p in parts:
        if p.ao:
            occlusion([p], .6, 14)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tris = meshes(bpy.context.scene)
    export(os.path.join(HERE, f'props-{name}.raw.glb'))
    print('PROPS', name, 'TRIS', tris, 'PARTS', len(parts), ' '.join(p.name for p in parts))
