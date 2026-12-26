# SVDM Sniper: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this unit.

**Status:** the model is approved. It uses the shared skeleton and movements. He is in the battle. Player control isn't built yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Role | Kills single soldiers from far away and spots for other units | Proposed |
| Members | 1, no squad | Decided |
| Size | True to scale, never enlarged | Decided |
| Player controls | The soldier himself | Proposed |

## What makes it different

| Item | Value | State |
|---|---|---|
| Hiding | Standing still, he is camouflaged and the enemy team can't see him | Decided |
| Shooting | A shot gives him away. Then he is camouflaged again until the next shot | Decided |
| Walking | Moving to another place shows him to the enemy | Decided |
| How he hides | He needs no order for it. The enemy can't aim at him or see him on the small map. His own side always sees him | Proposed |
| Found anyway | An enemy within 10 m sees him | Proposed |
| Right click | Looks through the telescopic sight. Hold Shift to steady it for a few seconds | Proposed |
| Damage | One shot kills most soldiers | Proposed |
| Sees | Further than any other soldier | Proposed |
| Weak point | Nearly useless against vehicles, and helpless up close | Proposed |

## In the battle

The battle uses the numbers in `core/game/data.js`. The code is `core/game/sniper.js`.

| Item | Value | State |
|---|---|---|
| Training | At a barracks, $500, 15 seconds | Proposed |
| Hidden | Lying still, enemies see him only from 10 m | Proposed |
| Seen from far off | While he moves, and for 4 seconds after a shot. Then he is seen as far as any soldier | Proposed |
| Spy drone | Sees him like anyone else | Proposed |
| Targets | By himself he fires only at soldiers. An order to attack makes him fire at anything | Proposed |
| Oil wells | He can't take them. Rifle squads take them | Decided |

## Controls

Mouse, W A S D, left click, right click, Space, C and Z work as they do for every soldier. R reloads (Proposed).

## When he dies

Shared rules apply: the camera returns to the command view, and the unit is lost.

## Pinned down by machine guns

| Rule | Value | State |
|---|---|---|
| What happens | A machine gun team's fire forces him to take cover, as it does a squad. He can't shoot back | Decided |
| How it ends | 1 second after the machine gun fire stops landing on him, or by retreating to base | Decided |
| What the player sees | If the player is controlling him, the camera drops to the ground with him. The player can look round but not shoot | Proposed |

The full rules are in the machine gun team's own file: [M249 Machine Gun Team](../../usa/m249-team/RULES.md).

## Values to test

All proposed. Walking, crouching, prone and jump are the same as the Motor Rifleman's.

| Item | Value |
|---|---|
| Weapon | SVDM, 7.62 mm, 10 rounds, not silenced |
| Fire rate | One aimed shot every 1.5 seconds |
| After firing | Visible for 4 seconds |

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
| Killed | `death` | 1.6 s, then hold the last frame |

Blend over about 0.3 seconds between clips. `fire` and `reload` can be played on the upper body only, over any leg movement.

Squad members start each clip at a different point and run up to 7% faster or slower, so they never move in step.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| SVDM rifle | An SVT-40, an older rifle with the same cartridge |

## Still to do

- Opening the bipod when prone
- Strips that move with the wind
- Moving sideways while prone
- Dying from crouched or prone
