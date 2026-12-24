# USA Walls and Gate: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to these pieces.

**Status:** the model is waiting for approval. In the viewer the gate opens and closes. Nothing takes damage yet. What you see is a sample stretch. In a match the player places the pieces.

## The pieces

| Piece | Length | Height | What it is |
|---|---|---|---|
| `wall_straight` | 4 m | 3.0 m, wire to 3.5 m | Three precast concrete blast walls |
| `wall_corner` | 1.2 m each way | 3.0 m, wire to 3.5 m | Blast wall cast round a corner |
| `wall_end` | 1 m | 3.0 m down to 2.2 m | Blast wall that slopes down |
| `earth_straight` | 4 m | 2.75 m | Earth-filled wire baskets, two high. The same rules as a wall |
| `sandbag_straight` | 4 m | 1.1 m | Sandbag line to shoot over |
| `gate` | 8 m | 3.5 m | Double steel gate with its posts |

- Pieces are placed end to end on a line. Each is centred on its middle, runs along z and has its outside facing +x. The two ends touch the next piece exactly, with no gap.
- **Corner:** its two arms point to -z and -x. A quarter turn at a time gives all four corners.
- **End:** the wall joins it at +z and the open end is at -z.
- **Sandbags:** every other row sticks out half a bag at one end and fits into the next piece.
- `build()` returns `pieces`, with the node and the length of each kind, so the game can copy them one by one.

## What they do

| Rule | Value | State |
|---|---|---|
| The set | Walls, sandbags and gates | Decided |
| Purpose | Slow an attack down, never stop it. Matches must not last for hours | Decided |
| Colour | Desert tan | Decided |
| Built by | Engineers | Decided |
| Shooting over a wall | Soldiers can't. Aircraft and weapons that fire from above can | Proposed |
| Shooting over sandbags | Soldiers standing or crouching behind them can. They take half damage from the front | Proposed |
| Climbing | Soldiers climb over sandbags in 1 second. Nobody climbs a wall | Proposed |
| Tanks against walls | A tank can shoot through a wall, or drive through a damaged one | Proposed |
| Tanks against sandbags | Tracked vehicles drive straight over and flatten them | Proposed |
| Gate | Opens by itself for the owner's units within 10 m, in 3 seconds, and closes behind them. It stays shut for the enemy | Proposed |
| Width of the gate | 5.7 m when open, enough for any tank | Proposed |
| How far a player can build | At most 40 pieces, only within 60 m of the player's own buildings | Proposed |
| No sealed bases | Every ring of wall needs a gate, so units always have a way through | Proposed |

Both sides have the same health, prices and times.

## Cost and health

| Piece | Cost | Time to build | Health | State |
|---|---|---|---|---|
| Wall, 4 m | 100 | 5 seconds | 600, about 4 tank shots | Proposed |
| Corner or end | 50 | 3 seconds | 600 | Proposed |
| Gate | 300 | 12 seconds | 900, about 6 tank shots | Proposed |
| Sandbags, 4 m | 50 | 4 seconds | 250 | Proposed |

| Rule | Value | State |
|---|---|---|
| Rifles and machine guns | Almost no damage to walls | Proposed |
| Demolition charge | Breaks one wall piece or the gate at once | Proposed |
| When a piece breaks | Only that piece falls. It leaves low rubble that every unit can cross | Proposed |
| Repair | Engineers repair a piece from half to full health in 10 seconds | Proposed |
| Vision and power | Walls see nothing and need no power | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Gate:** two leaves, each hinged at its post. They turn 90 degrees inwards.

## Still to do

- Broken and half-built versions of each piece
- Lamps that light up at night
- Sounds
