# UH-60M Black Hawk: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Black Hawk.

**Status:** the model is approved. In the battle it flies a squad. In the viewer the rotors turn and you can look round from the pilot's seat. A squad climbs in and out. It doesn't rappel or fire yet.

## In the battle now

The heliport makes it, and it carries a squad. The numbers are in `core/game/data.js`.

| Rule | Value | State |
|---|---|---|
| Price and time | $600 and 600 oil, 35 seconds | Proposed |
| Health, speed, height | 500, 33 m/s, 34 m | Proposed |
| Seats | 5: one squad of 5. Every kind of soldier that goes into a carrier | Proposed |
| Getting in and out | It lands, the squad walks in or out at the left door, and it takes off again | Proposed |
| Ground it lands on | Flat and open for 9 m each way: no house, tree, wall, wreck, river bed or other unit. It looks up to 60 m around the place | Proposed |
| Shot down in the air | Everyone inside is lost | Proposed |
| Destroyed on the ground | The soldiers inside climb out badly hurt, as from a carrier | Proposed |
| Weapons | None yet. The door guns do not fire in the battle | Proposed |

## Unit

| Rule | Value | State |
|---|---|---|
| Role | USA transport helicopter | Decided |
| Colour | Black, so it stands out on the desert map | Decided |
| Rappel | Soldiers can rappel from it into buildings | Decided |
| Members | 1 helicopter, no squad of its own | Proposed |
| Carries | 1 squad of 5 | Proposed |
| Loading | On the ground through either cabin door. Faster than rappelling | Proposed |
| While rappelling | It hovers and can't move or fire until everyone is down | Proposed |
| First-person view | From the right-hand pilot's seat (works in the viewer) | Proposed |
| Mouse | Looks round; the helicopter keeps its heading (works in the viewer) | Proposed |
| W and S | Fly forward and back | Proposed |
| A and D | Turn left and right | Proposed |
| Space | Climb | Proposed |
| C | Descend and land | Proposed |
| Left click | The crew fire the door guns at what the player is looking at, if they can bear | Proposed |
| Right click | Look straight down at the landing or rappel point | Proposed |

Speed, height, guns, armour and damage still need the project owner's decision.

## Rearming and refuelling

| Rule | Value | State |
|---|---|---|
| New helicopter | Appears on the heliport, takes off and hovers above it | Decided |
| When it has to land | On the heliport, once all its ammunition is used up | Decided |
| Time on the ground | 1 minute | Decided |
| If the heliport is destroyed | It can land beside an airfield, or on its tarmac, and rearm there. No plane can take off or land meanwhile | Decided |

## Getting in and out

The owner asked for the animations. Which way in, and the times, are Proposed. It works in the unit viewer: choose "Soldiers get in". In the battle it waits for flying ([#58](https://github.com/Fishy-Games/Generals/issues/58)).

| What | How |
|---|---|
| Way in | The right side door. One knee up, a boot on the sill, the left hand on the door frame, then in with the head down |
| Order | One after the other, 1.4 seconds apart in the door. The first sits furthest from it. A squad of 5 is in after 11 seconds and out after 10 |

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. Proposed: soldiers aboard are lost if it is destroyed in the air.

## Moving parts

| Part | How it moves |
|---|---|
| `main_rotor` | Turns about its shaft, which leans 3 degrees forward. About 27 radians a second in flight |
| `tail_rotor` | Turns about a shaft tilted up 20 degrees. About 124 radians a second in flight |
| `door_right`, `door_left` | Built open. Slide 1.80 m forward to shut |
| `stabilator` | Tips about its hinge |
| `main_wheel_right`, `main_wheel_left`, `tail_wheel` | Turn on their axles |
| `door_gun_right`, `door_gun_left` | Swing about their window mounts |

Show the rotors slower than their real speed, or they flicker on a screen. The viewer does.

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still flies and carries soldiers. The left engine is on fire, and there are holes in the tail boom and the cabin | Proposed |
| Destroyed | It falls burning, and where it hits the ground the tail boom breaks off, the wheels fold and the blades hang down. The skin has melted off the cabin, so its seats show | Proposed |

## Still to do

- Rappel ropes, and a movement for soldiers on them
- Soldiers riding along in the battle
- Blades that lift and flex as the rotor speeds up
