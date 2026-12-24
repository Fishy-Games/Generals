# Desert Patrol Vehicle: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Desert Patrol Vehicle, the USA's desert buggy.

**Status:** the model is waiting for approval. In the viewer the big gun can be aimed with its gunner, and the wheels roll and steer. It doesn't drive or fire yet.

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | USA's fast scout, with machine guns | Decided |
| Version | The modern one: the Advanced Light Strike Vehicle | Decided |
| Colour | Desert tan | Decided |
| Speed | The fastest things on the ground are the two desert buggies | Decided |
| Protection | Very weak: the crew sit in an open frame | Decided |
| Members | 1 vehicle with a driver, a front gunner and a rear gunner. It carries nobody else | Proposed |
| Cost | The cheapest vehicle the USA can build | Proposed |
| First-person view | The rear gunner's, over the sights of the .50 calibre gun (works in the viewer) | Proposed |
| Mouse | Turns the gunner's ring all the way round and tips the gun (works in the viewer) | Proposed |
| Gun angle | 10 degrees down to 30 degrees up | Proposed |
| W and S | Drive forward and back | Proposed |
| A and D | Steer with the front wheels. It can't turn on the spot | Proposed |
| Left click | Fire the .50 calibre gun | Proposed |
| Right click | Look closely over the sights | Proposed |
| Top speed | 130 km/h on the road, 110 km/h across country, 20 km/h in reverse. The first two are the published figures | Proposed |
| Turning circle | About 6 m radius | Proposed |
| Sight | Sees enemies from further away than any other USA ground vehicle: 400 m | Proposed |

## Weapons

| Weapon | Use | How it fires | State |
|---|---|---|---|
| .50 calibre machine gun, rear gunner | Soldiers, and light vehicles from the side or back | Hold left click, about 500 rounds a minute. 100 rounds in the can, then 6 seconds to change it | Proposed |
| M249 machine gun, front gunner | Soldiers in front | Fires by itself at the nearest enemy soldier in front, 30 degrees to either side | Proposed |
| Two rocket tubes on the cage | For show. Real ones carry them | Not used. An upgrade could make them work | Proposed |

| Range | Value | State |
|---|---|---|
| .50 calibre | Up to 400 m | Proposed |
| M249 | Up to 250 m | Proposed |

- Both guns fire while driving. The .50 calibre is less accurate above 60 km/h.
- Machine gun fire suppresses soldiers, by the shared rules.

## Armour

There is none. Fire at the crew counts as fire at the vehicle.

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
| Soldiers in the open | Beats them if it keeps moving | Proposed |
| Anti-tank teams and snipers caught in the open | Beats them | Proposed |
| Supply trucks | Beats them | Proposed |
| Bunkers and machine gun nests | Loses | Proposed |
| Troop carriers | Loses. It should drive away | Proposed |
| Tanks | No use at all. Its guns do no damage | Proposed |
| Helicopters | Loses. It can only outrun them behind cover | Proposed |

**Against the Russian buggy:** the two should cost the same, drive at the same speed and be just as weak. This one hits further and straighter. The Russian one has a grenade launcher, which is better against groups and soldiers behind cover, and worse at long range.

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. The crew are lost with it.

## Moving parts

- **Wheels:** turn each wheel by the metres driven divided by its radius, 0.42 m. The front pair steers up to 23 degrees. The spare doesn't turn.
- **Ring:** the .50 calibre gun, its seat and its gunner turn together about the centre of the ring, all the way round.
- **.50 calibre gun:** tips on its hinge. The gunner's hands stay on the grips.
- **Front gun:** `front_gun` turns on its pivot, 30 degrees to either side, and tips 8 degrees either way. The front gunner's hands stay on it. The game has to move it; the viewer doesn't.

## Still to do

- Wheels and springs that move over bumps
- Hands that turn the steering wheel
- Firing, spent cases, belts that move
- A crew that reacts when hit
