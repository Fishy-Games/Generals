# Combat Medic: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this unit.

**Status:** the model is approved. It uses the shared skeleton and movements. In the battle they are made at the barracks and heal by themselves. Player control isn't built yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Role | Heals soldiers. Engineers repair vehicles, medics only heal people | Proposed |
| Members | 2 | Proposed |
| Size | True to scale, never enlarged | Decided |
| Player controls | The leader only. The others follow and copy his stance | Decided |

## What makes it different

| Item | Value | State |
|---|---|---|
| Heal | Kneel beside a hurt soldier. Works on one at a time | Proposed |
| Bring back | A soldier who has just fallen can be saved for a few seconds | Proposed |
| Badge | White cross on green, the international first-aid sign. The red cross is protected by law and must not be used | Proposed |
| Weak point | Lightly armed, and can't shoot while healing | Proposed |
| When they heal | When the team stands still, at most 14 m from the hurt squad. No order is needed: with nothing else to do it walks to a hurt squad up to 60 m away, then back to its place | By itself: Decided. Numbers: Proposed |
| Who first | A squad with a man who has just fallen, then the squad they are busy with, then the worst hurt | Proposed |
| Under fire | They go on healing | Proposed |
| Own safety | They never walk off by themselves, also on a Guard order. They go where the guarded squad goes | Proposed |
| Lost men | Only a hospital replaces a man who fell more than 10 seconds ago | Proposed |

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

The full rules are in the machine gun team's own file: [PKP Machine Gun Team](../../russia/pkp-team/RULES.md).

## Values to test

All proposed. Walking, crouching, prone and jump are the same as the Army Ranger's.

| Item | Value |
|---|---|
| Weapon | M4 carbine, 30 rounds |
| Healing | A badly hurt soldier in about 5 seconds |
| Bring back within | 10 seconds of falling |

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
| Healing | `work` | Loops for as long as the job takes. Show the `tool` part |
| Killed | `death` | 1.6 s, then hold the last frame |

Blend over about 0.3 seconds between clips. `fire` and `reload` can be played on the upper body only, over any leg movement.

Squad members start each clip at a different point and run up to 7% faster or slower, so they never move in step.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| M4 carbine | Real M4 shots put together as a burst |

## Still to do

- Carrying a wounded soldier on the stretcher
- Moving sideways while prone
- Dying from crouched or prone
