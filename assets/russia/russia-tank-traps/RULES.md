# Russian Tank Traps: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to these pieces.

**Status:** the model is waiting for approval. In the battle, engineers build whole fields, about 10 by 6 metres. You drag to draw a line of fields.

## The pieces

| Piece | Width | Height | What it is |
|---|---|---|---|
| `tooth` | 1.05 m | 1.0 m | Sharp concrete pyramid on a flat foot |
| `hedgehog` | 1.8 m | 1.3 m | Three 2.1 m lengths of angle steel, 140 by 140 by 13 mm, bolted at right angles |
| `wire_frame` | 1.2 m | 1.1 m | Two wooden crosses on a pole with wire strung between them |

`build()` returns `pieces`, with the node and the width of each kind, so the game can place them one by one.

## What they do

| Rule | Value | State |
|---|---|---|
| Purpose | Stop vehicles, let soldiers through | Decided |
| Colour | Olive green and green-grey concrete | Decided |
| Gaps | About 1.2 m, too narrow for any vehicle | Proposed |
| Soldiers | Walk through at normal speed. The wire stands beside the gaps and doesn't slow them | Proposed |
| Cover | A soldier crouching behind a trap takes a quarter less damage from the front | Proposed |
| Shooting | Everyone can shoot over them | Proposed |
| Both sides | Traps stop the owner's vehicles too | Proposed |
| Built by | Engineers | Proposed |
| How many | At most 6 fields for each player, never across the only way into a base | Proposed |

## Cost and damage

The same for both sides.

| Rule | Value | State |
|---|---|---|
| Cost | 200 for a field | Proposed |
| Time | 10 seconds | Proposed |
| Health | 300 for a whole field | Proposed |
| Tank guns | 3 shots break a field | Proposed |
| Rifles and machine guns | Almost no damage | Proposed |
| Enemy engineers | Clear a whole field in 15 seconds, or at once with a demolition charge | Proposed |
| Repair | Engineers put broken pieces back in 10 seconds | Proposed |

Traps slow an attack down and never stop it, because matches must not last for hours.

## Still to do

- Single pieces that break one by one to open a lane
- Enemy engineers clearing a field
- Broken versions of each piece
- Sounds
