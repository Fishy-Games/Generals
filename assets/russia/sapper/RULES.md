# Sapper: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this unit.

**Status:** the model is approved. It uses the shared skeleton and movements. Player control isn't built yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Role | Builds, repairs vehicles and clears mines | Proposed |
| Members | 3 | Decided |
| Size | True to scale, never enlarged | Decided |
| Player controls | The leader only. The others follow and copy his stance | Decided |
| Made at | Command centre | Decided |
| Builds | All other structures | Decided |

## What makes it different

| Item | Value | State |
|---|---|---|
| Repair | Kneel beside a damaged vehicle or building. Three work faster than one | Proposed |
| Mines | Finds them nearby and clears them | Proposed |
| Demolition charge | One, against buildings and parked vehicles | Proposed |
| Armour | Heavier than the Combat Engineer's, but slower | Proposed |
| Weak point | Can't shoot while working | Proposed |

## Repairing vehicles

In the battle. All proposed, except that engineers repair vehicles at all, which the issue asks for.

| Item | Value | State |
|---|---|---|
| How | Select engineers and right click a damaged vehicle of yours, or tap it on a phone. They walk to it, kneel beside it and weld | Proposed |
| What | Vehicles on the ground. Not helicopters or jets: they have their own buildings | Proposed |
| Speed | One team: from almost destroyed to full health in 90 seconds. The repair bay takes 40 | Proposed |
| More teams | A second team works half as fast again: 60 seconds. There is no room for a third | Proposed |
| Price | The same as in the repair bay: a full repair costs a fifth of the supplies the vehicle cost, bit by bit. It never costs oil. Out of money, they stop. Power makes no difference | Proposed |
| The vehicle moves | Nothing is repaired while it moves. Engineers still on their way follow it. Once they have reached it, they let it go when it is more than 30 m from them | Proposed |
| Under fire | They go on, and the hits count. A pinned team stops until the fire ends | Proposed |
| Thrown track | A tank stopped by a hit on its tracks can move again after 15 seconds of one team's work, free | Proposed |
| Soldiers inside | Engineers riding in a vehicle can't repair it: let them out first. Right click on a damaged carrier with engineers repairs it. To put them inside, use Load | Proposed |
| In a repair bay | A vehicle inside a bay is left to the bay | Proposed |

## Controls

Mouse, W A S D, left click, right click, Space, C and Z work as they do for every soldier. R reloads (Proposed).

## When the leader dies

Shared rules apply: the camera returns to the command view, and the next member becomes leader. The player selects the squad again to take over.

## Pinned down by machine guns

| Rule | Value | State |
|---|---|---|
| What happens | A machine gun team's fire forces the squad to take cover. It can't shoot back | Decided |
| How it ends | 1 second after the machine gun fire stops landing on it, or by retreating to base | Decided |
| What the player sees | If he is controlling the leader, the camera drops to the ground with him. He can look round but not shoot | Proposed |

The full rules are in the machine gun team's own file: [M249 Machine Gun Team](../../usa/m249-team/RULES.md).

## Values to test

All proposed. Walking, crouching, prone and jump are the same as the Motor Rifleman's.

| Item | Value |
|---|---|
| Weapon | AK-12, 5.45 mm, 30 rounds |
| Repair speed | For vehicles, see Repairing vehicles |
| Capture time | 10 seconds |

## Movements

All proposed until the owner approves them. Pick them from the menu in the viewer.

| Situation | Clip | Game speed |
|---|---|---|
| Standing, rifle lowered | `idle` | |
| Standing, rifle up | `aim` | |
| Moving while aiming | `walk_forward`, `_back`, `_left`, `_right` | 1.6 m/s forward, 1.4 other ways |
| Moving normally | `run_forward`, `_back`, `_left`, `_right` | 3.2 m/s forward, 2.4 back, 2.6 sideways |
| Crouched | `crouch`, `crouch_forward`, `_back`, `_left`, `_right` | 1.4 m/s forward, 1.2 other ways |
| Prone | `prone`, `prone_forward`, `prone_back` | 0.6 m/s forward, 0.5 back |
| Jump | `jump` | The game adds the 0.45 m of height between 0.20 s and 0.81 s |
| Pinned down | `pinned` | Can't shoot. Retreating uses `run_forward` |
| Shot | `fire` | One shot, 0.12 s |
| Reload | `reload` | 2.2 s |
| Repairing, building or capturing | `work` | Loops for as long as the job takes. Show the `tool` part |
| Killed | `death` | 1.6 s, then hold the last frame |

Blend over about 0.3 seconds between clips. `fire` and `reload` can be played on the upper body only, over any leg movement.

Squad members start each clip at a different point and run up to 7% faster or slower, so they never move in step.

## Still to do

- Sweeping with the mine detector
- Placing the charge
- Moving sideways while prone
- Dying from crouched or prone
