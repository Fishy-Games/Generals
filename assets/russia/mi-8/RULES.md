# Mi-8: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Mi-8, built as the armed Mi-8AMTSh / Mi-17 type.

**Status:** waiting for the project owner's approval. In the battle it flies a squad. In the viewer the rotors turn, the rear doors open and you can look round from the pilot's seat. A squad climbs in and out. It doesn't rappel or fire yet.

## In the battle now

The heliport makes it, and it carries a squad. The numbers are in `core/game/data.js`.

| Rule | Value | State |
|---|---|---|
| Price and time | $600 and 600 oil, 35 seconds | Proposed |
| Health, speed, height | 500, 33 m/s, 34 m | Proposed |
| Seats | 5: one squad of 5. Every kind of soldier that goes into a carrier | Proposed |
| Getting in and out | It lands, the squad walks in or out at the left door, and it takes off again | Proposed |
| Ground it lands on | Flat and open for 11 m each way: no house, tree, wall, wreck, river bed or other unit. It looks up to 60 m around the place | Proposed |
| Shot down in the air | Everyone inside is lost | Proposed |
| Destroyed on the ground | The soldiers inside climb out badly hurt, as from a carrier | Proposed |
| Weapons | None yet. The door guns do not fire in the battle | Proposed |

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | Yes, as Russia's squad helicopter | Decided |
| Role | Carries a squad. The answer to the Black Hawk | Decided |
| Colour | Olive green, like the rest of the Russian army | Decided |
| Members | 1 helicopter, no squad of its own | Proposed |
| Carries | 1 squad of 5, the same as the Black Hawk | Proposed |
| Loading | On the ground, through the sliding door on the left or the rear doors. Faster than rappelling | Proposed |
| Rappel | Soldiers can rappel from it into buildings, as from the Black Hawk | Proposed |
| While rappelling | It hovers and can't move or fire until everyone is down | Proposed |
| First-person view | From the left-hand pilot's seat, where the Russian captain sits (works in the viewer) | Proposed |
| Mouse | Looks round; the helicopter keeps its heading (works in the viewer) | Proposed |
| W and S | Fly forward and back | Proposed |
| A and D | Turn left and right | Proposed |
| Space | Climb | Proposed |
| C | Descend and land | Proposed |
| Left click | The crew fire the door guns at what the player is looking at, if they can bear | Proposed |
| Right click | Look straight down at the landing or rappel point | Proposed |

## Weapons

| Rule | Value | State |
|---|---|---|
| Door guns | 2 machine guns, 7.62 mm: one in the sliding door on the left, one in the window on the right. Same damage and range as the Black Hawk's | Proposed |
| Where they reach | Each covers its own side, from 35 degrees down to 25 degrees up | Proposed |
| Rockets | None. The real one can carry rocket pods, but the Black Hawk has door guns only | Proposed |
| Switching weapons | Nothing to switch | Proposed |

## Rearming and refuelling

| Rule | Value | State |
|---|---|---|
| New helicopter | Appears on the heliport, takes off and hovers above it | Decided |
| When it has to land | On the heliport, once all its ammunition is used up | Decided |
| Time on the ground | 1 minute | Decided |
| If the heliport is destroyed | It can land beside an airfield, or on its tarmac, and rearm there. No plane can take off or land meanwhile | Decided |

## Values to test

The Black Hawk has no agreed numbers yet. Whatever it gets, the Mi-8 gets too.

| Item | Value | State |
|---|---|---|
| Top speed | The same as the Black Hawk. 65 m/s to start with, between the heavy helicopters at 55 and the attack helicopters at 75 | Proposed |
| Height above ground | 20 to 60 m, or lower to land and rappel | Proposed |
| Armour | The same as the Black Hawk: shrugs off rifle fire, dies to one or two anti-air missiles | Proposed |

Price and build time wait for the economy. They should match the Black Hawk's.

## How it differs from the Black Hawk

- It is bigger: 25.4 m with the rotors turning against 19.8 m, so it needs a wider space to land. Count hits on a body the size of the Black Hawk's, so it is not easier to shoot down (Proposed).
- It loads through one side door and the rear. The Black Hawk loads through two side doors.
- The pilot's view is from the left seat, not the right.
- Everything that decides a fight is meant to be equal.

## Where it lands

| Rule | Value | State |
|---|---|---|
| Heliport | It fits the pad of the Russian heliport, with more than 1.5 m between its turning rotors and anything tall | Proposed |
| Where it appears and is repaired | On the pad, with its middle point on the large H, facing the front edge | Proposed |

## What beats what

| Against | Result | State |
|---|---|---|
| Stryker SHORAD and air defence sites | Loses quickly. Keep it away from them | Proposed |
| Apache and jets | Loses. Escort it | Proposed |
| Soldiers in the open | The door guns pin them down and wear them down | Proposed |
| Tanks and armoured vehicles | The door guns do nothing. Only in danger from them when it hovers low | Proposed |

Suppression by machine guns doesn't affect it.

## Getting in and out

The owner asked for the animations. Which way in, and the times, are Proposed. It works in the unit viewer: choose "Soldiers get in". In the battle it waits for flying ([#58](https://github.com/Fishy-Games/Generals/issues/58)).

| What | How |
|---|---|
| Way in | The left side door, up two rungs of its ladder with a hand on the door frame, past the door gun, then back along the middle of the cabin |
| Order | One after the other, 1.4 seconds apart in the door. The first goes furthest back. A squad of 5 is in or out after 13 seconds, 2 to 3 seconds slower than the Black Hawk |

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. Proposed: soldiers aboard are lost if it is destroyed in the air.

## Moving parts

| Part | How it moves |
|---|---|
| `main_rotor` | Turns about its shaft, which leans 4.5 degrees forward. About 20 radians a second in flight, clockwise from above |
| `tail_rotor` | Turns about a level shaft on the left of the fin. About 118 radians a second in flight; its front blade moves up |
| `rear_door_right`, `rear_door_left` | Swing out sideways 95 degrees on upright hinges. Only on the ground |
| `door_left` | Built open. Slides 0.90 m forward to shut |
| `main_wheel_1`, `main_wheel_2`, `nose_wheel_1`, `nose_wheel_2` | Roll on their axles |
| `door_gun_left`, `door_gun_right` | Swing about their mounts |

`rappel` marks the beam over the sliding door where the ropes go.

Show the rotors slower than their real speed, or they flicker on a screen. The viewer does.

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still flies and carries soldiers. The right engine is on fire, and there are holes in the tail boom and the cabin | Proposed |
| Destroyed | It falls burning, and where it hits the ground the tail boom breaks off, the wheels fold and the blades hang down. The skin has melted off the cabin, so its seats show | Proposed |

## Still to do

- Rappel ropes, and a movement for soldiers on them
- Soldiers riding along in the battle
- Blades that lift and flex as the rotor speeds up
