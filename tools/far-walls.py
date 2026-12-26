#!/usr/bin/env python3
"""Makes the walls of the towns as they are seen from far away: every wall texture in one small picture, assets/map/buildings/far.webp.
The full pictures (12 MB) only come when the camera is near a building. Run again when one of them changes.
Run: python3 tools/far-walls.py      needs Pillow

From left to right the textures in the order of WALLS in core/map/buildings.js. From top to bottom: colour, normal x, normal y, roughness"""
import os, re
from PIL import Image
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(HERE, 'assets/map/buildings')
SIZE = 128  # the same as in core/map/buildings.js
code = open(os.path.join(HERE, 'core/map/buildings.js'), encoding='utf8').read()
names = re.findall(r"\['(\w+)',", re.search(r'const WALLS=\[(.*?)\],BIG', code, re.S).group(1))
sheet = Image.new('RGB', (SIZE * len(names), SIZE * 4))
for i, n in enumerate(names):
  colour = Image.open(f'{DIR}/{n}_c.webp').convert('RGB').resize((SIZE, SIZE), Image.BOX)
  data = Image.open(f'{DIR}/{n}_n.webp').convert('RGB').resize((SIZE, SIZE * 3), Image.BOX)
  sheet.paste(colour, (i * SIZE, 0))
  sheet.paste(data, (i * SIZE, SIZE))
sheet.save(f'{DIR}/far.webp', quality=92, method=6)
print(len(names), 'textures,', os.path.getsize(f'{DIR}/far.webp') // 1024, 'KB')
