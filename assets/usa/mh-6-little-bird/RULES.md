# MH-6M Little Bird: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Little Bird.

**Status:** waiting for the project owner's approval. In the viewer the rotors turn and you can look round from the pilot's seat. A squad gets on and off. It doesn't fly yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Role | USA fast insertion helicopter: puts soldiers down quickly where they are needed | Decided |
| Carries | 6 soldiers: 1 squad of Rangers, or 2 engineer squads | Decided |
| Russian counterpart | Ka-226T | Decided |
| Colour | Black, like the other American helicopters | Decided |
| Members | 1 helicopter, no squad of its own | Proposed |
| Seats | Outside, on the benches: 3 on each side, facing out | Proposed |
| Getting on and off | On the ground, both sides at once. Faster than any other helicopter | Proposed |
| Radar | Doesn't show at once: it appears on the enemy's small map, and to his radar vehicles, 5 seconds after they first pick it up. Time to get in and out before he knows | Decided |
| Seen by eye | Enemy units with a clear line of sight to it, and with it in range, can shoot at it straight away | Decided |
| Out of sight again | Once the enemy has lost it, the next time takes 5 seconds again | Proposed |
| Weapons | None. The soldiers on the benches don't shoot from it | Proposed |
| Speed | 40, the fastest helicopter. The Apache has 36 | Proposed |
| Health | 250, against 500 for the Black Hawk. Soldiers aboard are out in the open, but are only hurt when it goes down | Proposed |
| Price | $700, against $1,200 for the Black Hawk | Proposed |
| First-person view | From the right-hand pilot's seat (works in the viewer) | Proposed |
| Mouse | Looks round; the helicopter keeps its heading (works in the viewer) | Proposed |
| W and S | Fly forward and back | Proposed |
| A and D | Turn left and right | Proposed |
| Space | Climb | Proposed |
| C | Descend and land | Proposed |
| Left click | Not used | Proposed |
| Right click | Look straight down at the landing point | Proposed |

It carries no ammunition, so it never has to land to rearm.

## Getting in and out

The owner asked for the animations. Which way in, and the times, are Proposed. It works in the unit viewer: choose "Soldiers get in". In the battle it waits for flying ([#58](https://github.com/Fishy-Games/Generals/issues/58)).

| What | How |
|---|---|
| Way in | They walk up on both sides, turn round, put a heel on the bar and push up onto the bench. The legs hang free |
| Order | Both sides at once. A squad of 5 is on after 5 seconds and off after 3. The Ka-226T is as fast. The big ones take 10 to 13 |

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. Proposed: soldiers aboard are lost if it is destroyed in the air.

## Moving parts

| Part | How it moves |
|---|---|
| `main_rotor` | Six blades. Turns about its shaft, which leans 3 degrees forward. About 50 radians a second in flight |
| `tail_rotor` | Four blades, on the left of the boom. About 290 radians a second in flight |
| `seat_right_1` to `seat_left_3` | Don't move. They mark where the six soldiers sit and which way they face |

Show the rotors slower than their real speed, or they flicker on a screen. The viewer does.

## Still to do

- Soldiers riding along in the battle
- Blades that lift and flex as the rotor speeds up
