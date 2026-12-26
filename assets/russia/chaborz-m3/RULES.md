# Chaborz M-3: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Chaborz M-3, Russia's desert buggy.

**Status:** the model is waiting for approval. The vehicle is in the battle: it is made at the war factory, drives and fires. First-person control in battle is not made yet.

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
| Blast | Hurts every soldier within 4 m. Sandbags don't protect from it. In the battle it hurts enemy squads only, and sandbags are not built yet | Proposed |
| Soldiers in the open | 2 close hits kill | Proposed |
| Light vehicles | 2 direct hits destroy a buggy. Little damage to troop carriers | Proposed |
| Tanks | No damage | Proposed |
| Suppression | None. Only machine guns pin soldiers down | Proposed |

- The PKP reaches 250 m in first person.
- Not built yet: PKP fire from the buggy suppresses soldiers. Suppression is being built for machine gun teams only (issue #47).
- Not built yet: grenades at soldiers that the crew cannot see. In the battle they need a clear line of sight.
- Both weapons fire while driving. The launcher is much less accurate above 40 km/h.

## Armour

There is none. Fire at the crew counts as fire at the vehicle. It is exactly as weak as the USA buggy.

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
| Groups of soldiers | Beats them if it keeps its distance | Proposed |
| Soldiers behind sandbags, machine gun nests | Not built yet: it beats them from outside their view, slowly. In the battle the crew must see the target | Proposed |
| Soldiers who keep moving | Most grenades still land close enough to hurt a walking squad | Proposed |
| Anti-tank teams | Loses, also in the open | Proposed |
| Supply trucks | Beats them | Proposed |
| Bunkers | Loses. Grenades don't go through the roof | Proposed |
| Troop carriers | Loses. It should drive away | Proposed |
| Tanks | No use at all | Proposed |
| Helicopters | Loses. The launcher can't hit them | Proposed |

**Against the USA buggy:** the two should cost the same, drive at the same speed and be just as weak. The USA's .50 calibre hits at once, reaches 400 m and is better against anything that moves. This one reaches 300 m and its grenades take time to land, but they hit a whole group and reach behind cover. In a straight duel in the open the USA buggy should win a little more often. Against dug-in soldiers this one is clearly better.

## In the battle

The battle's map is small, so the reaches are shorter than in first person. `core/game/data.js` holds the numbers.

| Rule | Value | State |
|---|---|---|
| Price | $400 and 200 oil, 12 seconds, the same for both sides | Proposed |
| Speed | 22 m a second, faster on a road. It drives round in a bend and does not turn on the spot | Proposed |
| Sight | 450 m. Everything it sees, the whole army sees | Proposed |
| Grenade reach | 30 to 220 m. The PKP reaches 210 m | Proposed |
| Aim when fast | The launcher misses much more above 40 km/h | Proposed |
| Grenade speed | 100 m a second, so the eye can follow it | Proposed |
| Open frame | A bullet does to it what it does to a soldier. A grenade does twice that | Proposed |
| Against tanks | No damage, and it does not fire at them | Proposed |
| Time under rifle fire | About 5 seconds for one squad | Proposed |
| Refill | At a supply point, a supply centre or a repair bay, standing still | Proposed |
| Computer player | Normal buys one and Hard buys two, in the first 10 minutes. They are not replaced. Easy buys none. Each goes round one side, and drives off from an armed vehicle or anti-tank team within 300 m | Proposed |
| Front gun | It takes no orders. It picks soldiers by itself | Proposed |
| Too close | An order to attack a target closer than 30 m gets the message: too close for grenades | Proposed |

## Getting in and out

The owner asked for the animations. Which way in, and the times, are Proposed. It works in the unit viewer: choose "Crew get in". The battle doesn't show it.

| What | How |
|---|---|
| Who | The driver and the front gunner. The rear gunner stays where he is |
| Way in | The sides are netted up to the waist rail. They hold the frame, put one leg over, duck under the roof, bring the other in and sit |
| Way out | The same, backwards |
| Time | About 7 seconds, both sides at once |

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. The crew are lost with it.

## Moving parts

- **Wheels:** turn each wheel by the metres driven divided by its radius, 0.34 m. The front pair steers up to 28 degrees. The spare doesn't turn.
- **Rear mount:** `turret` turns the launcher, its seat and its gunner together, all the way round.
- **Launcher:** `gun` tips on its hinge. The control handles stay level, so the gunner's hands stay on them.
- **Front gun:** `front_gun` turns on its pintle, 30 degrees to the right, 10 to the left where the spare wheel is, and tips 8 degrees either way. The front gunner's arms don't follow it yet. The battle turns it to the soldier it fires at; it does not tip it yet. The viewer doesn't move it.
- **Rear gunner's head:** `rear_gunner_head` is hidden in first person.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| 30 mm grenade launcher | A real flare pistol, for the pop of the launcher |
| Standing | A real petrol car, of another make |
| Driving | A real petrol car, of another make |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still drives and shoots. A burst beside it tore the pack on the right, holed the can and bent the rack. In the battle its front wheels don't steer to be seen while it looks damaged | Proposed |
| Destroyed | Burnt out where it stood. The crew has got away. The thin frame has buckled in the heat, the kit, seats and tyres have burnt away and the gun points at the ground | Proposed |

## Still to do

- Springs and struts that stretch with the wheels. The wheels move over bumps, their springs do not
- Hands that turn the steering wheel, and a front gunner whose arms follow his gun
- Smoke, a drum that empties
- A crew that reacts when hit
