# Generals

Browser RTS by Fishy-Games. One map, USA vs Russia, 1v1 multiplayer, with a continuous mouse-wheel zoom from the command view into a unit's first-person view.

![Abrams look test](preview.jpg)

**Status: look test.** One M1A2 Abrams on a coastal headland. It does not drive or fire yet, and there is no gameplay or networking.

## Run it

The page uses JavaScript modules, so open it through a local web server:

    npm start

Then open http://localhost:8080. three.js 0.187.0 loads from jsDelivr, so you need to be online. There is no build step.

## Controls

| Input | Action |
|---|---|
| Scroll or pinch | Zoom from command view to first person |
| Drag | Orbit the tank, or aim the turret in first person |
| Arrow keys, + and - | Same, from the keyboard |

## Files

| File | What it holds |
|---|---|
| `index.html` | Page, on-screen controls, three.js import map |
| `js/main.js` | Renderer, post-processing, camera zoom, input |
| `js/world.js` | Sky, sea, terrain, grass, trees, rocks, surface shaders |
| `js/tank.js` | The Abrams, built in code |
| `js/builder.js` | Bevelled mesh builder for making more vehicles |
| `tools/screenshot.mjs` | Headless still renders (`npm install`, then `npm run shot`) |

## Next

1. Russian tank, driving, firing and damage
2. Bases, resources and the remaining units
3. Online 1v1
