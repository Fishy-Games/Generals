# USA Walls and Gate: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to these pieces.

**Status:** the model is waiting for approval. In the battle, engineers build walls, gates and sandbags. You press, drag and release to draw a line of 4 m pieces. In the battle a piece can be up to 10% longer, so that a line ends where you drew it.

## The pieces

| Piece | Length | Height | What it is |
|---|---|---|---|
| `wall_straight` | 4 m | 3.0 m, wire to 3.5 m | Three precast concrete blast walls |
| `plain_straight` | 4 m | 3.0 m | The same wall before it gets its wire |
| `strong_straight` | 4 m | 3.0 m, wire to 3.7 m | Thick blast wall with steel plates outside, props inside and three coils of wire |
| `wall_corner` | 1.2 m each way | 3.0 m, wire to 3.5 m | Blast wall cast round a corner |
| `wall_end` | 1 m | 3.0 m down to 2.2 m | Blast wall that slopes down |
| `earth_straight` | 4 m | 2.75 m | Earth-filled wire baskets, two high. The same rules as a wall |
| `sandbag_straight` | 4 m | 1.1 m | Sandbag line to shoot over |
| `wire_straight` | 4 m | 1.4 m | Barbed wire on the ground, three coils on steel pickets |
| `trench_straight` | 4 m | 1.3 m | Two banks of earth held up by planks, 1.5 m apart, with sandbags along the front and boards on the floor |
| `gate` | 8 m | 3.5 m | Double steel gate with its posts |

- Pieces are placed end to end on a line. Each is centred on its middle, runs along z and has its outside facing +x. The two ends touch the next piece exactly, with no gap.
- **Corner:** its two arms point to -z and -x. A quarter turn at a time gives all four corners.
- **End:** the wall joins it at +z and the open end is at -z.
- **Sandbags:** every other row sticks out half a bag at one end and fits into the next piece.
- `build()` returns `pieces`, with the node and the length of each kind, so the game can copy them one by one.

## What they do

| Rule | Value | State |
|---|---|---|
| Grades | Three upgrades at the research centre, each a better fence that you can see | Decided |
| Which wall | Earth at the start, then `plain_straight`, `wall_straight` and `strong_straight`. A hit does 25%, 45% and 60% less | Proposed |
| The set | Walls, sandbags and gates | Decided |
| Purpose | Slow an attack down, never stop it. Matches must not last for hours | Decided |
| Colour | Desert tan | Decided |
| Built by | Engineers | Decided |
| Shooting over a wall | Soldiers can't, not even over their own wall. Aircraft and weapons that fire from above can, such as anti-tank missiles that climb first | Proposed |
| Shooting over sandbags | Soldiers standing or crouching behind them can. They take half damage from the front | Proposed |
| Climbing | Soldiers climb over sandbags in 1 second. Nobody climbs a wall | Proposed |
| Tanks against walls | A tank can shoot through a wall, or drive through a damaged one | Proposed |
| Tanks against sandbags | Tracked vehicles drive straight over and flatten them | Proposed |
| Barbed wire | Engineers build it, drawn in a line like a wall | Decided |
| Soldiers and wire | They get through at a fifth of their speed, about 5 seconds. They walk up to 45 m further to go round. Your own soldiers are slowed too | Proposed |
| Enemy vehicles and wire | They roll it flat. Tracks don't slow down for it, wheels do | Proposed |
| Your own vehicles and wire | They drive round it, so leave a gap | Proposed |
| Enemy engineers and wire | They stop and cut it in 6 seconds. That opens the way for everyone | Proposed |
| Shots and wire | It stops none and gives no cover | Proposed |
| Trenches | Engineers dig them in a line, and soldiers fight from inside | Decided |
| How they look | Two banks of earth, because the ground of the map can't be dug into | Proposed |
| Getting in | Send soldiers to a trench and each squad takes its own stretch, looking out. Any order gets them out again. Either side can use it | Proposed |
| Soldiers in a trench | Fire from the ground does 40% of its damage, from any side. A machine gun needs twice as long to pin them down | Proposed |
| What beats it | Aircraft, grenades and missiles that come down from above do full damage | Proposed |
| Vehicles and trenches | They drive up to 45 m further to go round. Otherwise tracks cross at half speed and wheels at a fifth | Proposed |
| Gate | Opens by itself for the owner's units within about 10 m, in 1.5 seconds, and closes behind them. It stays shut for the enemy. A vehicle lines up and drives through the middle | Proposed |
| Width of the gate | 5.7 m when open, enough for any tank | Proposed |
| How far a player can build | At most 40 pieces, only within 60 m of the player's own buildings | Proposed |
| No sealed bases | Every ring of wall needs a gate, so units always have a way through | Proposed |
| Doors and lanes | Nothing goes up in front of a building's door or across the truck lane of a supply place | Proposed |
| Narrow gaps | A gap one piece wide is too narrow for a vehicle. An enemy vehicle shoots it wider | Proposed |

Both sides have the same health, prices and times.

## Cost and health

| Piece | Cost | Time to build | Health | State |
|---|---|---|---|---|
| Wall, 4 m | 25 (the owner asked for about 25, 2026-12-26) | 5 seconds | 400, 4 tank shots | Proposed |
| Corner or end | 50 | 3 seconds | 600 | Proposed |
| Gate | 300 | 12 seconds | 600, 6 tank shots | Proposed |
| Sandbags, 4 m | 50 | 4 seconds | 200 | Proposed |
| Barbed wire, 4 m | 10 | 3 seconds | 60, at most 40 pieces a side | Proposed |
| Trench, 4 m | 20 | 15 seconds | 400, at most 20 pieces a side | Proposed |

| Rule | Value | State |
|---|---|---|
| Rifles and machine guns | 2 damage a hit, so a squad takes a long time to break a piece | Proposed |
| Shut in | A line that would shut your own units or base in is refused | Proposed |
| Way closed | A unit whose way is closed by enemy pieces shoots the piece that is in the way | Proposed |
| Demolition charge | Breaks one wall piece or the gate at once | Proposed |
| When a piece breaks | Only that piece falls. It leaves low rubble that every unit can cross, for half a minute | Proposed |
| Repair | Engineers repair a piece from half to full health in 10 seconds | Proposed |
| Vision and power | Walls see nothing and need no power | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Gate:** two leaves, each hinged at its post. They turn 90 degrees inwards.

## Still to do

- Climbing sandbags and tracked vehicles flattening them
- Tanks shooting through a wall (today the shell hits the wall) and driving through a damaged one
- The corner and end pieces ($50, 3 seconds, 600 health). Today two walls at an angle meet in a plain pillar
- The demolition charge
- Broken and half-built versions of each piece
- Lamps that light up at night
- Sounds
