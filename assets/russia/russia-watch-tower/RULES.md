# Russian Watch Tower: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the battle it warns of enemies, and a squad can go up, where 2 of its men shoot. The other men do not wait at the foot: the whole squad goes in. The warning has no sound yet. It finds a hidden sniper within 10 m, like every unit: the 40 m below are not built yet.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Sees far and warns of attacks | Decided |
| Built by | Engineers | Decided |
| Colour | Olive green | Decided |
| Shape | Four leaning concrete legs, a timber platform and a sheet-steel cab with a four-sided roof | Proposed |
| Size on the map | About 6.8 by 6.2 metres, and 11 metres to the top of the searchlight or the weapons | Proposed |
| Cost and time | 400, and 15 seconds for one engineer team | Proposed |
| How many | Up to 4 for each player | Proposed |
| Power | Needs a little. Without it the searchlight stops and it sees half as far | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |

Both towers have the same health, price, time and sight, so neither side is ahead.

## Seeing and warning

| Rule | Value | State |
|---|---|---|
| Sight | Further than any other building: 220 m all round, against 150 m for the command centre | Proposed |
| Hills and buildings | Low cover doesn't block its view, because it looks from 8 m up. High ground does | Proposed |
| Warning | The horns sound, the spot flashes on the small map, and the player hears where the attack comes from | Proposed |
| What sets it off | Any enemy unit coming into sight | Proposed |
| How often | Once for each group, then quiet for 20 seconds, so it doesn't nag | Proposed |
| Hidden snipers | Found within 40 m only | Proposed |
| Searchlight | Turns slowly all the time. It is only for looks: sight is the same all round | Proposed |

## Soldiers inside

| Rule | Value | State |
|---|---|---|
| Room | The platform has space for 2 soldiers | Decided |
| Who | A sniper team, or 2 men from another squad while the rest wait at the foot | Proposed |
| What they gain | They see and shoot a quarter further: a rifle squad sees 400 m and shoots 188 m from the top | Proposed |
| Without upgrades | An empty tower can't shoot | Decided |
| Way up | Two flights of steel stairs, turning on a landing half way. It takes 8 seconds | Proposed |

## Weapons of its own

Every tower buys these for itself, one after the other. They stand on the roof where the searchlight was, on a mount that turns all round, and shoot by themselves with nobody inside.

| Rule | Value | State |
|---|---|---|
| Order | First a machine gun, then rockets. The gun stays | Decided |
| Machine gun | 400 and 15 seconds. Reaches 220 m. Good against soldiers, weak against light vehicles and aircraft, nothing against tanks | Proposed |
| Rockets | 700 and 25 seconds. Four tubes, one rocket every 6 seconds, 14 seconds to load four new ones. Reach 300 m. Only against vehicles and buildings | Proposed |
| Seeing | An empty tower sees 220 m. Beyond that the rockets need a squad up there, or another unit that sees the target | Proposed |
| Target | One at a time, for both weapons | Proposed |
| Ammunition | Never runs out | Proposed |
| Without power | They fire half as fast | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 600, against about 1,000 for a tank and 5,000 for the command centre | Proposed |
| Rifles and machine guns | Almost no damage to the tower. The cab stops half of what is fired at the men inside | Proposed |
| Tank guns and anti-tank missiles | Normal damage. One tank needs about 30 seconds | Proposed |
| Demolition charge | Destroys it | Proposed |
| Repair | An engineer team brings it from half to full health in about 15 seconds | Proposed |
| When it falls | The soldiers inside are lost. The wreck blocks the way for 15 seconds, then sinks to rubble units can cross | Proposed |

## Moving parts

- **Searchlight:** turns all the time, once in about 18 seconds. The weapon mount takes its place.
- **Weapon mount:** turns all round, about 70 degrees a second. The gun and the tubes don't tip.
- **Cab door:** hinged at its front edge, opens 95 degrees out over the walkway.

The exported `.json` lists the hinge, the searchlight and the point in front of the tower.

## Still to do

- The sound of the warning
- Light from the searchlight at night
- Damaged, destroyed and half-built versions
