# Desert Patrol Vehicle: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Desert Patrol Vehicle, the USA's desert buggy.

**Status:** the model is waiting for approval. The vehicle is in the battle: it is made at the war factory, drives and fires. First-person control in battle is not made yet.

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
- Not built yet: its machine gun fire suppresses soldiers. Suppression is being built for machine gun teams only (issue #47).

## Armour

There is none. Fire at the crew counts as fire at the vehicle.

| Hit by | Result | State |
|---|---|---|
| Rifles | Destroyed after a few seconds of steady fire from a squad | Proposed |
| Machine guns | A tank's machine gun destroys it in 6 to 10 seconds. Machine gun teams are not in the battle yet | Proposed |
| 25 mm, 30 mm and grenades close by | Destroyed by 3 to 7 cannon bursts, or about 3 grenades | Proposed |
| Tank gun, missile or rocket | Destroyed in 1 hit, but it is hard to hit at speed | Proposed |

Machine gun fire doesn't suppress it.

## What it beats and what beats it

| Against | Result | State |
|---|---|---|
| Soldiers in the open | Beats them if it keeps moving | Proposed |
| Anti-tank teams | Loses, also in the open | Proposed |
| Snipers caught in the open | Beats them. Not built yet: snipers are not in the battle | Proposed |
| Supply trucks | Beats them | Proposed |
| Bunkers and machine gun nests | Loses | Proposed |
| Troop carriers | Loses. It should drive away | Proposed |
| Tanks | No use at all. Its guns do no damage | Proposed |
| Helicopters | Loses. It can only outrun them behind cover | Proposed |

**Against the Russian buggy:** the two should cost the same, drive at the same speed and be just as weak. This one hits further and straighter. The Russian one has a grenade launcher, which is better against groups and soldiers behind cover, and worse at long range.

## In the battle

The battle's map is small, so the reaches are shorter than in first person. `core/game/data.js` holds the numbers.

| Rule | Value | State |
|---|---|---|
| Price | $400 and 200 oil, 12 seconds, the same for both sides | Proposed |
| Speed | 22 m a second, faster on a road. It drives round in a bend and does not turn on the spot | Proposed |
| Sight | 450 m. Everything it sees, the whole army sees | Proposed |
| .50 calibre reach | 280 m. The M249 reaches 210 m | Proposed |
| Aim when fast | The .50 calibre misses more above 61 km/h | Proposed |
| Rocket tubes | Not used | Proposed |
| Open frame | A bullet does to it what it does to a soldier. A grenade does twice that | Proposed |
| Against tanks | No damage, and it does not fire at them | Proposed |
| Time under rifle fire | About 5 seconds for one squad | Proposed |
| Refill | At a supply point, a supply centre or a repair bay, standing still | Proposed |
| Computer player | Normal buys one and Hard buys two, in the first 10 minutes. They are not replaced. Easy buys none. Each goes round one side, and drives off from an armed vehicle or anti-tank team within 300 m | Proposed |
| Front gun | It takes no orders. It picks soldiers by itself | Proposed |

## Getting in and out

The owner asked for the animations. Which way in, and the times, are Proposed. It works in the unit viewer: choose "Crew get in". The battle doesn't show it.

| What | How |
|---|---|
| Who | The driver and the front gunner. The rear gunner stays where he is |
| Way in | They back up to the side, sit on it, put one leg in, then the other, and drop into the seat |
| Way out | The same, backwards |
| Time | About 7 seconds, both sides at once |

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. The crew are lost with it.

## Moving parts

- **Wheels:** turn each wheel by the metres driven divided by its radius, 0.42 m. The front pair steers up to 23 degrees. The spare doesn't turn.
- **Ring:** the .50 calibre gun, its seat and its gunner turn together about the centre of the ring, all the way round.
- **.50 calibre gun:** tips on its hinge. The gunner's hands stay on the grips.
- **Front gun:** `front_gun` turns on its pivot, 30 degrees to either side, and tips 8 degrees either way. The front gunner's hands stay on it. The battle turns it to the soldier it fires at; it does not tip it yet. The viewer doesn't move it.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| Standing | A real quad bike |
| Driving | Another real dune buggy driving past |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still drives and shoots. A burst beside it tore and burnt the bags on the right, and the front corner of the cage is bent in. In the battle its front wheels don't steer to be seen while it looks damaged | Proposed |
| Destroyed | Burnt out where it stood. The crew has got away. The thin cage has buckled in the heat, the kit, seats and tyres have burnt away and the gun points at the ground | Proposed |

## Still to do

- Springs and struts that stretch with the wheels. The wheels move over bumps, their springs do not
- Hands that turn the steering wheel
- Spent cases, belts that move
- A crew that reacts when hit
