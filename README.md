# Generals

Browser RTS by Fishy-Games. One map, USA vs Russia, 1v1 multiplayer, with a continuous mouse-wheel zoom from the command view into a unit's first-person view.

### [Open the live viewer](https://fishy-games.github.io/Generals/)

[![M1A2 Abrams](assets/usa/m1a2-abrams/hero.jpg)](https://fishy-games.github.io/Generals/)

It runs in the browser on a computer or phone and shows whatever is on the `main` branch. The first load takes a few seconds.

**Status: building units one at a time.** There is no gameplay or multiplayer yet. Design intention: units are built in the browser now (targeting up to 100 per team) and kept portable for a later standalone migration — see [DESIGN.md](DESIGN.md) for the decision and evidence.

| Unit | Faction | State |
|---|---|---|
| [M1A2 Abrams](assets/usa/m1a2-abrams) | USA | Look approved. Wheels and tracks turn. Doesn't drive or fire yet |
| [M2A3 Bradley](assets/usa/m2-bradley) | USA | Waiting for approval. Carries 6. Ramp, missile launcher, turret, wheels and tracks move. Doesn't drive, fire or carry soldiers yet |
| [Army Ranger](assets/usa/army-ranger) | USA | Look approved. Skeleton, 27 movements and the anti-tank upgrade waiting for approval |
| [UH-60M Black Hawk](assets/usa/uh-60-black-hawk) | USA | Waiting for approval. Rotors turn, doors open. Doesn't fly or carry soldiers yet |
| [T-90M](assets/russia/t-90m) | Russia | Waiting for approval. Wheels and tracks turn. Doesn't drive or fire yet |
| [BMP-3](assets/russia/bmp-3) | Russia | Waiting for approval. Carries 6. Wheels and tracks turn, the back doors, roof hatches and steps open. Doesn't drive, fire or load soldiers yet |
| [AH-64E Apache](assets/usa/ah-64-apache) | USA | Waiting for approval. Rotors turn and the chin gun follows your view. Doesn't fly or fire yet |
| [F-22A Raptor](assets/usa/f-22-raptor) | USA | Waiting for approval. Control surfaces, nozzles, weapon bays, canopy and landing gear move. Doesn't fly or fire yet |
| [Motor Rifleman](assets/russia/motor-rifleman) | Russia | Waiting for approval. Squad of 5, shares the Ranger's 27 movements and anti-tank upgrade |
| [Javelin Team](assets/usa/javelin-team) | USA | Waiting for approval. Three men: one Javelin, two rifles |
| [Kornet Team](assets/russia/kornet-team) | Russia | Waiting for approval. Three men: one Kornet, two rifles |
| [M249 Machine Gun Team](assets/usa/m249-team) | USA | Waiting for approval. Three men. Pins enemy soldiers down |
| [PKP Machine Gun Team](assets/russia/pkp-team) | Russia | Waiting for approval. Three men. Pins enemy soldiers down |
| [Sniper](assets/usa/sniper) | USA | Waiting for approval. One man with the M110 |
| [SVDM Sniper](assets/russia/svdm-sniper) | Russia | Waiting for approval. One man with the SVDM |
| [Combat Engineer](assets/usa/combat-engineer) | USA | Waiting for approval. Three men. Kneels and works |
| [Sapper](assets/russia/sapper) | Russia | Waiting for approval. Three men. Kneels and works |
| [Combat Medic](assets/usa/combat-medic) | USA | Waiting for approval. Two men. Kneels and heals |
| [Field Medic](assets/russia/field-medic) | Russia | Waiting for approval. Two men. Kneels and heals |

## Joining in

Read [AGENTS.md](AGENTS.md) first. It holds the shared rules for quality, scale, colour, controls, files and pull requests. Each unit also has its own `RULES.md` beside it, covering how that unit behaves. Most AI coding tools pick it up by themselves; if yours doesn't, start with: "Read AGENTS.md and follow it."

## Run the unit viewer

    npm start

Open http://localhost:8080. three.js loads from jsDelivr, so you need to be online.

| Input | Action |
|---|---|
| Scroll or pinch | Zoom from command view to first person |
| Drag | Look around the unit, or aim in first person |
| Arrow keys, + and - | Same, from the keyboard |

## Take the units into a game engine

    npm install
    npm run export -- m1a2-abrams

This writes the unit as a `.glb` that Godot, Unity, Unreal and Blender can open. See [godot/README.md](godot/README.md).
