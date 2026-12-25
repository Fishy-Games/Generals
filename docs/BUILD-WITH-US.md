# Build it with us

[Back to the front page](../README.md)

## Joining in

**Want to build something? Pick an [issue](https://github.com/Fishy-Games/Generals/issues).** Each one is a single idea or job, and there is no deadline. [TODO.md](../TODO.md) says how to finish it to the same standard. Got an idea? [Open an issue](https://github.com/Fishy-Games/Generals/issues/new/choose) for it.

Read [AGENTS.md](../AGENTS.md) first. It holds the shared rules for quality, scale, colour, controls, files and pull requests. Each unit also has its own `RULES.md` beside it, covering how that unit behaves. Most AI coding tools pick it up by themselves; if yours doesn't, start with: "Read AGENTS.md and follow it."

## Wiki

[The wiki](https://fishy-games.github.io/Generals/wiki.html) has every unit's hitpoints, armour, speed, weapons, reload times, weak zones and upgrades, how the game works, a glossary, an A to Z index and a search. Keep it open beside the game, or press I during a battle to read it there. Articles and glossary are in [`wiki/pages.js`](../wiki/pages.js). Run `npm run sources` after changing a `RULES.md`.

## Tuning

[The tuning panel](https://fishy-games.github.io/Generals/tune.html) changes the numbers of every unit and the keys, and tests them in fights. It is also in the pause menu, or press F2 during a battle: changes work at once. Only your own browser uses them until you press **Save for everyone**.

All numbers live in [`core/game/data.js`](../core/game/data.js), one set for each unit. The battle, the wiki and the tuning panel read that one file. [`core/game/numbers.js`](../core/game/numbers.js) holds the limits. A saved request can also be put in by hand with `npm run tune -- <number of the request>`.

## Run it yourself

    npm start

Open http://localhost:8080 for the game, http://localhost:8080/#m1a2-abrams for the units, http://localhost:8080/river.html for the Dry River map, http://localhost:8080/la.html for the LA map, or http://localhost:8080/map.html for the town map. three.js loads from jsDelivr, so you need to be online.

In the unit viewer:

| Input | Action |
|---|---|
| Scroll or pinch | Zoom from command view to first person |
| Drag | Look around the unit, or aim in first person |
| Arrow keys, + and - | Same, from the keyboard |

On the map pages:

| Input | Action |
|---|---|
| Scroll or pinch | Zoom from command view to the street |
| Drag | Move across the map. Down in the street, look around |
| Right-drag, or Q and E | Turn the view |
| W A S D or arrow keys | Travel |
| Click or tap a marker (LA map, from high up) | Show the unit's name and proposed weapon range |

## Take the units into a game engine

    npm install
    npm run export -- m1a2-abrams

This works for every unit and building. It writes the model as a `.glb` that Godot, Unity, Unreal and Blender can open. See [godot/README.md](../godot/README.md).
