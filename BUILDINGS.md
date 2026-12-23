# Buildings: working list

What is left to build, in order. Both sides get every building: the USA in desert tan, Russia in olive green, as two different designs. Quality and rules are in [AGENTS.md](AGENTS.md). Shared pieces are in `core/base.js`.

**Decided** means the owner asked for it. **Proposed** is a suggestion waiting for a yes.

## Order

| # | Building | What it does | USA | Russia | State |
|---|---|---|---|---|---|
| 0 | Command centre | You start with it. Makes engineers | Built | Built | Decided |
| 1 | Power plant | Powers the base | To do | To do | Decided |
| 2 | Barracks | Makes soldiers | To do | To do | Decided |
| 3 | War factory | Makes tanks and other vehicles | To do | To do | Decided |
| 4 | Supply centre | Where supplies are brought in and turned into money | To do | To do | Decided |
| 5 | Heliport | Makes, rearms and repairs helicopters | To do | To do | Decided |
| 6 | Airfield | Runway and hangars. Makes, rearms and repairs jets | To do | To do | Decided |
| 7 | Air defence site | Fixed missile launcher and radar. Only hits aircraft | Patriot type | S-400 type | Decided, Russian type Proposed |
| 8 | Hospital | Heals soldiers, and brings squads that lost men back to full strength | To do | To do | Decided |
| 9 | Watch tower | Sees far, warns of attacks | To do | To do | Decided |
| 10 | Walls, sandbags and gates | A set of pieces that join up: straight, corner, end, gate | To do | To do | Decided |

| 11 | Bunker | One squad goes inside and shoots out | To do | To do | Decided |
| 12 | Machine gun nest | Sandbagged heavy machine gun, .50 calibre | M2 | Kord 12.7 mm | Decided, Russian gun Proposed |
| 13 | Repair bay | Repairs vehicles | To do | To do | Decided |
| 14 | Tank traps | Stop vehicles but let soldiers through | To do | To do | Decided |
| 15 | Base radar | Lets the player send up a spy drone. That is all it does | To do | To do | Decided |
| 16 | Spy drone | Circles a spot the player picks and clears the fog of war in a circle below it | Reaper | Orion | Decided, Russian type Proposed |

A squad in a bunker can't be pinned down (Proposed).

**Still open:** nothing fixed in a base can stop a tank. The air defence site only hits aircraft, and a .50 calibre gun hurts soldiers and light vehicles. A gun turret or an anti-tank missile post would fill the gap (Proposed).

## Money and the map

| Rule | Value | State |
|---|---|---|
| Supply points | Appear in random places on the map | Decided |
| First supply point | One at each player's base, so money comes in straight away | Decided |
| Fair start | The random places are matched for both sides, so neither has a shorter drive | Proposed |
| Oil derricks | Out on the map, hidden by the fog of war. Players explore to find them | Decided |
| Who captures them | Army Rangers, once their paid "capture point" upgrade is bought | Decided |
| Russia | Motor Riflemen, with the same upgrade | Proposed |
| Time to capture | 1 minute | Decided |
| Reward | A sum at once, then $200 again and again while it is held | Decided |
| How much at once, and how often the $200 comes | Set later, once the economy can be played | Decided |
| If the squad is pinned, killed or leaves | The minute starts again | Proposed |
| Taking one back | The enemy captures it the same way | Proposed |

Supply points and derricks belong to nobody at the start, so one design does for both sides. Both still have to be modelled.

## Same for every building

- Engineers build it (Decided).
- It has doors, ramps or launchers that move, and a clear spot where new units come out.
- Each needs a half-built look and a wrecked look later. They get made for all buildings together (Proposed).
