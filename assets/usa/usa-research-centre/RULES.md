# USA Research Centre: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the fans turn and the doors open. In the battle it is built by engineers, needs power, and sells armour upgrades for the whole side.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Sells upgrades for the whole side: better armour and better fences | Decided |
| Built by | Engineers | Decided |
| Weapons | None. Buildings have no gun turrets | Decided |
| Colour | Desert tan | Decided |
| Cost and time | 2,000 and 45 seconds | Proposed |
| Size on the map | About 22 by 18 metres | Proposed |
| How many | One at a time for each player | Proposed |
| Power | Uses 3. Without enough power research takes twice as long and the fans stand still | Proposed |
| Needs first | A war factory | Proposed |
| Vision | Sees 150 m all round, like any building | Proposed |
| First-person view | None | Proposed |

Both research centres have the same health, prices, times and upgrades, so neither side has an advantage.

## Upgrades

| Rule | Value | State |
|---|---|---|
| Lines | Armour for vehicles, armour for infantry, armour for aircraft, and fences | Decided |
| Levels | Three in each line | Decided |
| Order | One level after another. Different lines can wait in the same queue | Proposed |
| Who gets it | Every unit of that kind the side has, and every one it makes later | Proposed |
| Armour, levels 1, 2 and 3 | 10%, 20% and 30% less damage. The levels don't add up | Proposed |
| Vehicle armour | Tanks and all other vehicles. 1,000, 2,000 and 3,500. 40, 60 and 90 seconds | Proposed |
| Infantry armour | All soldiers. 800, 1,600 and 2,800. 40, 60 and 90 seconds | Proposed |
| Aircraft armour | Helicopters, planes and the spy drone. 1,000, 2,000 and 3,500. 40, 60 and 90 seconds | Proposed |
| Fences | Walls, gates, sandbags and tank traps take 25%, 45% and 60% less damage. Walls change what they are made of: earth at the start, then concrete, concrete with razor wire, and strong walls with steel plates | Proposed |
| Fences that stand already | They get better at once, as units do with armour | Proposed |
| Price of the fence levels | 500, 1,000 and 1,800. 30, 45 and 60 seconds | Proposed |
| If the building is destroyed | What is researched stays. What was in the queue is lost | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 2,000, against about 1,000 for a tank and 5,000 for the command centre | Proposed |
| Repair | Engineers repair it, from half to full health in about 40 seconds | Proposed |
| Capture and garrison | It can't be captured or garrisoned, and it can't shoot | Proposed |
| When it is destroyed | The next one has to be built from the start | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Hall doors:** two doors swing out 105 degrees. In the battle they stand open while something is being researched.
- **Target tank:** the round door of the target tank opens with them.
- **Two roof fans:** turn while the building has power.

The exported `.json` lists every hinge, everything that turns, and the spawn point.

## Still to do

- Damaged, destroyed and half-built versions
- Better armour that can be seen on the units
- Lamps and screens that light up
- Sounds
