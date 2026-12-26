# Russian Field Hospital: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the doors open and close and the roof ventilators turn. In the battle it is built, heals soldiers and replaces lost men.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Heals soldiers, and brings squads that lost men back to full strength | Decided |
| Built by | Sappers, like every structure except the command centre | Decided |
| Each side | Has its own hospital | Decided |
| Badge | White cross on green, the same as on the medics. Never a red cross, red crescent or red crystal: they are protected by law | Decided |
| Colour | Olive green, with brick and concrete | Green Decided, the rest Proposed |
| Size on the map | About 21 by 19 metres. Units drive round it, not through it | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |
| Cost and time | 1,000, built by one engineer team in 30 seconds | Proposed |
| Needs | A barracks | Proposed |
| How many | One at a time for each player | Proposed |
| Power | Needs power. Without it, healing and refilling take twice as long | Proposed |
| Vision | Sees 80 m all round | Proposed |

Both hospitals have the same health, prices and times, so neither side starts ahead.

## Healing and refilling

| Rule | Value | State |
|---|---|---|
| Who | Soldiers only. Vehicles go to the repair bay | Proposed |
| How | Order a squad to the hospital. It walks in through the double doors, and is off the map while it is treated | Proposed |
| Healing | A badly hurt squad is fully healed in 10 seconds. Free | Proposed |
| Lost men | Each missing man takes 5 seconds and costs his share of the squad's price, at half price | Proposed |
| Squads wiped out | Can't be brought back. At least one man has to reach the hospital | Proposed |
| How many at once | 2 squads. Others wait outside in line | Proposed |
| Coming out | On the ground in front of the double doors, walking away from them, with full ammunition | Proposed |
| Rally point | The player picks a spot and treated squads walk there by themselves | Proposed |
| Calling a squad out early | It leaves at once with the healing it has had so far | Proposed |
| Something in the way | Keep 8 m in front of the doors clear. Units standing there step aside. Not in the battle yet | Proposed |
| Not enough money | Healing goes on. A squad that can't pay for a new man leaves with the men it has | Proposed |
| Compared with medics | The [Field Medic](../field-medic/RULES.md) heals in the field but can't replace lost men | Proposed |
| Pinned squads | A squad under machine gun fire has to retreat to base before it can be treated | Proposed |

## Ambulance bay

| Rule | Value | State |
|---|---|---|
| Size | Clear space 3.6 m wide and 3.3 m high, open to the front. Concrete posts with a corrugated roof | Proposed |
| Use | An ambulance parked here is repaired slowly, and refills its medical supplies | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 2,000, against 5,000 for the command centre and about 1,000 for a tank | Proposed |
| Rifles and machine guns | Almost no damage | Proposed |
| Tank guns and anti-tank missiles | Normal damage. Four tanks need about 25 seconds | Proposed |
| Demolition charge | Takes half its health | Proposed |
| Repair | Engineers repair it. A team brings it from half to full health in about 30 seconds | Proposed |
| Can the enemy attack it | Yes, like any other building | Proposed |
| Soldiers inside | It can't be garrisoned, and nobody shoots from it | Proposed |
| Capture | It can't be captured, only destroyed | Proposed |

## When it is destroyed

| Rule | Value | State |
|---|---|---|
| Squads inside | They come out with the health they had, and without the men still being replaced. A man is paid for only when he joins, so no money is lost | Proposed |
| What is left | A wreck that blocks the way for 30 seconds, then sinks to rubble units can cross | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show who is being treated | Proposed |
| Right click on it with soldiers selected | Send them in | Proposed |
| Right click on the ground | Set the rally point | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Double doors:** two steel leaves with windows, hinged at the outer edges. Each turns 95 degrees outwards.
- **Ventilators:** two on the roof ridge. They turn slowly in the wind all the time, about once in 3 seconds.

The exported `.json` lists every hinge, everything that turns, and the point where squads come out.

## Still to do

- Damaged, destroyed and half-built versions
- Lamps that light up at night
- Sounds
- Smoke from the stove pipes, and a flag that moves in the wind
