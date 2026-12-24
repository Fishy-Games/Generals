# Russian Base Radar: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the aerial turns and the cabin doors open. In the battle it is built by engineers, needs power, and sends up the spy drone.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Lets the player send up a spy drone. That is all it does | Decided |
| Built by | Engineers | Decided |
| Weapons | None. Buildings have no gun turrets | Decided |
| Colour | Olive green | Decided |
| Cost and time | 1,500 and 40 seconds | Proposed |
| Size on the map | About 18 by 15 metres | Proposed |
| How many | One at a time for each player | Proposed |
| Power | Uses 3. Without enough power the aerial stops and no drone can be sent up | Proposed |
| Needs first | A barracks and a power plant | Proposed |
| Vision | Sees 150 m all round, like any building. The aerial itself doesn't show enemies | Proposed |
| First-person view | None | Proposed |

Both base radars have the same health, prices and times, so neither side has an advantage.

## Spy drone

| Rule | Value | State |
|---|---|---|
| What the drone does | Circles a spot the player picks and clears a circle of the fog of war below it | Decided |
| Type | Orion | Proposed |
| How to send it | Select the radar, choose the drone and click a spot on the map | Proposed |
| Where it comes from | It flies in from the edge of the map on the player's own side | Proposed |
| Circle it clears | 250 m from the middle to the edge, for 60 seconds. It was 120 m, less than a tank sees | Proposed |
| Sending it on | While it is in the air, the player can pick another place for it. The 60 seconds start once and don't start again | Proposed |
| Price and waiting time | 300 for each flight, then 90 seconds before the next | Proposed |
| How many in the air | One for each player | Proposed |
| Weapons | None | Proposed |
| Shooting it down | Anti-air vehicles, air defence sites and jets can. Rifles can't reach it | Proposed |
| If the radar is destroyed | The drone in the air flies home at once | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 1,500, against about 1,000 for a tank and 5,000 for the command centre | Proposed |
| Rifles and machine guns | Almost no damage | Proposed |
| Tank guns and anti-tank missiles | Normal damage | Proposed |
| Demolition charge | Takes a third of its health | Proposed |
| Repair | Engineers repair it, from half to full health in about 40 seconds | Proposed |
| Capture and garrison | It can't be captured or garrisoned, and it can't shoot | Proposed |
| When it is destroyed | The next one has to be built from the start | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Aerial:** turns all the time, once in 10 seconds, like the real P-37 at its fast setting.
- **Cabin doors:** two doors at the front of the control cabin swing out 105 degrees, each on its outer edge.

The exported `.json` lists every hinge, everything that turns, and the spawn point.

## Still to do

- Damaged, destroyed and half-built versions
- Lamps and screens that light up
- Sounds
