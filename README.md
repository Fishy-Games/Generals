# Generals

Browser RTS by Fishy-Games. One map, USA vs Russia, 1v1 multiplayer, with a continuous mouse-wheel zoom from the command view into a unit's first-person view.

### [Open the live viewer](https://fishy-games.github.io/Generals/)

[![M1A2 Abrams](assets/usa/m1a2-abrams/hero.jpg)](https://fishy-games.github.io/Generals/)

It runs in the browser on a computer or phone and shows whatever is on the `main` branch. The first load takes a few seconds.

**Status: building units one at a time.** There is no gameplay or multiplayer yet. Design intention: units are built in the browser now (targeting up to 100 per team) and kept portable for a later standalone migration — see [DESIGN.md](DESIGN.md) for the decision and evidence.

| Unit | Faction | State |
|---|---|---|
| [M1A2 Abrams](assets/usa/m1a2-abrams) | USA | Look approved. Doesn't drive or fire yet |
| [Army Ranger](assets/usa/army-ranger) | USA | Awaiting look approval. One fixed pose, not animated yet |

## Joining in

Read [AGENTS.md](AGENTS.md) first. It holds the rules for quality, scale, colour, files and pull requests. Most AI coding tools pick it up by themselves; if yours doesn't, start with: "Read AGENTS.md and follow it."

## Run the unit viewer

    npm start

Open http://localhost:8080. three.js loads from jsDelivr, so you need to be online.

| Input | Action |
|---|---|
| Scroll or pinch | Zoom from command view to first person |
| Drag | Look around the unit, or aim in first person |
| Arrow keys, + and - | Same, from the keyboard |
