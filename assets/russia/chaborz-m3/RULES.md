# Chaborz M-3: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Chaborz M-3, Russia's desert buggy.

**Status:** the model is waiting for the owner's approval. In the viewer the grenade launcher can be aimed with its gunner, and the wheels roll and steer. It doesn't drive or fire yet.

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | Russia's fast scout, with a grenade launcher at the back | Decided |
| Colour | Olive green | Decided |
| Speed | The fastest things on the ground are the two desert buggies | Decided |
| Protection | Very weak: the crew sit in an open frame | Decided |
| Members | 1 vehicle with a driver, a front gunner and a rear gunner. It carries nobody else | Proposed |
| Cost | The cheapest vehicle Russia can build, the same as the USA buggy | Proposed |
| First-person view | The rear gunner's, over the sights of the grenade launcher (works in the viewer) | Proposed |
| Mouse | Turns the mount and its gunner all the way round and tips the launcher (works in the viewer) | Proposed |
| Launcher angle | 5 degrees down to 45 degrees up | Proposed |
| W and S | Drive forward and back | Proposed |
| A and D | Steer with the front wheels. It can't turn on the spot | Proposed |
| Left click | Fire the grenade launcher | Proposed |
| Right click | Look closely through the sight, with a mark where the grenades will land | Proposed |
| Top speed | 130 km/h on the road, the published figure. 110 km/h across country, 20 km/h in reverse | Proposed |
| Turning circle | About 6 m radius | Proposed |
| Sight | Sees enemies from 400 m, the same as the USA buggy | Proposed |

## Weapons

| Weapon | Use | How it fires | State |
|---|---|---|---|
| 30 mm automatic grenade launcher, rear gunner | Groups of soldiers, and soldiers behind sandbags | Hold left click, 2 grenades a second. 30 in the drum, then 7 seconds to change it | Proposed |
| 7.62 mm PKP machine gun, front gunner | Soldiers in front | Fires by itself at the nearest enemy soldier in front, 30 degrees to the right and 10 to the left | Proposed |

| Grenades | Value | State |
|---|---|---|
| Range | 30 to 300 m. Closer than 30 m they don't go off | Proposed |
| Path | A high arc. They pass over sandbags and low walls | Proposed |
| Flight time | About 1 second at 100 m and 3 seconds at 300 m | Proposed |
| Blast | Hurts every soldier within 4 m. Sandbags don't protect from it | Proposed |
| Soldiers in the open | 2 close hits kill | Proposed |
| Light vehicles | 2 direct hits destroy a buggy. Little damage to troop carriers | Proposed |
| Tanks | No damage | Proposed |
| Suppression | None. Only machine guns pin soldiers down | Proposed |

- The PKP reaches 250 m and suppresses soldiers, by the shared rules.
- Both weapons fire while driving. The launcher is much less accurate above 40 km/h.

## Armour

There is none. Fire at the crew counts as fire at the vehicle. It is exactly as weak as the USA buggy.

| Hit by | Result | State |
|---|---|---|
| Rifles | Destroyed after a few seconds of steady fire from a squad | Proposed |
| Machine guns | Destroyed in about 2 seconds | Proposed |
| 25 mm, 30 mm and grenades close by | Destroyed in 1 or 2 hits | Proposed |
| Tank gun, missile or rocket | Destroyed in 1 hit, but it is hard to hit at speed | Proposed |

Machine gun fire doesn't suppress it.

## What it beats and what beats it

| Against | Result | State |
|---|---|---|
| Groups of soldiers | Beats them if it keeps its distance | Proposed |
| Soldiers behind sandbags, machine gun nests | Beats them from outside their view, slowly | Proposed |
| Soldiers who keep moving | Often misses them | Proposed |
| Supply trucks | Beats them | Proposed |
| Bunkers | Loses. Grenades don't go through the roof | Proposed |
| Troop carriers | Loses. It should drive away | Proposed |
| Tanks | No use at all | Proposed |
| Helicopters | Loses. The launcher can't hit them | Proposed |

**Against the USA buggy:** the two should cost the same, drive at the same speed and be just as weak. The USA's .50 calibre hits at once, reaches 400 m and is better against anything that moves. This one reaches 300 m and its grenades take time to land, but they hit a whole group and reach behind cover. In a straight duel in the open the USA buggy should win a little more often. Against dug-in soldiers this one is clearly better.

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. The crew are lost with it.

## Moving parts

- **Wheels:** turn each wheel by the metres driven divided by its radius, 0.34 m. The front pair steers up to 28 degrees. The spare doesn't turn.
- **Rear mount:** `turret` turns the launcher, its seat and its gunner together, all the way round.
- **Launcher:** `gun` tips on its hinge. The control handles stay level, so the gunner's hands stay on them.
- **Front gun:** `front_gun` turns on its pintle, 30 degrees to the right, 10 to the left where the spare wheel is, and tips 8 degrees either way. The front gunner's arms don't follow it yet. The game has to move it; the viewer doesn't.
- **Rear gunner's head:** `rear_gunner_head` is hidden in first person.

## Still to do

- Wheels and springs that move over bumps
- Hands that turn the steering wheel, and a front gunner whose arms follow his gun
- Firing, smoke, a drum that empties
- A crew that reacts when hit
