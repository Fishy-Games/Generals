# Motor Rifleman: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Russian motor rifle squad.

**Status:** the model is waiting for the owner's approval. It uses the shared skeleton and movements. Player control isn't built yet.

The squad behaves like the Army Ranger's. What differs is the weapon.

## Squad

| Rule | Value | State |
|---|---|---|
| Members | 5, numbered 1 to 5 | Decided |
| Size | True to scale, never enlarged | Decided |
| Leader | Member 1 at the start | Decided |
| Player controls | The leader only | Decided |
| The other four | Follow the leader in a loose wedge, 2 to 7 m behind | Proposed |
| Squad stance | The others copy the leader's crouch and prone | Proposed |

## Controlling the leader

| Input | Action | State |
|---|---|---|
| Mouse | Look and aim | Decided |
| W A S D | Walk | Decided |
| Left click | Shoot | Decided |
| Right click | Aim down sights | Decided |
| Space | Jump | Decided |
| C | Crouch | Decided |
| Z | Prone | Decided |
| R | Reload | Proposed |

Right click held or pressed once, and C and Z held or toggled, are still open. Proposed: hold right click, toggle C and Z.

## When the leader dies

Steps 1 to 4 are decided. Step 5 is proposed.

1. The leader falls and the player loses control.
2. The camera returns to the command view.
3. Member 2 becomes leader and can now be controlled.
4. The player has to select the squad again and scroll into first person to take over.
5. The same happens for members 3, 4 and 5. When all five are dead, the squad is lost.

Control never passes to member 2 while the camera is still in first person.

## Values to test

All proposed:

| Item | Value |
|---|---|
| Walk, standing | 3.2 m/s |
| Walk, aiming down sights | 1.6 m/s |
| Crouched | 1.4 m/s |
| Prone | 0.6 m/s |
| Jump height | 0.45 m, not from prone |
| Look up and down | 60 degrees each way |
| Weapon | AK-12, 5.45 mm |
| Magazine | 30 rounds |
| Rate of fire | 700 rounds a minute, held to keep firing |
| Reload | 2.2 seconds |

## Anti-tank upgrade

The owner's idea: the player pays to give a squad rockets. The details below are all proposed.

| Item | Value | State |
|---|---|---|
| How to get it | Paid upgrade, bought for one squad at a time | Proposed |
| Who carries it | 2 of the 5 soldiers | Proposed |
| Launcher | The tube already modelled on the pack | Proposed |
| Shots | One for each launcher, then a slow reload | Proposed |
| Range | Shorter than a dedicated anti-tank squad | Proposed |
| If a carrier dies | Another member picks the launcher up | Proposed |
| How it looks | The launcher shows on the back only after the upgrade | Proposed |
| Price | Set when the economy is built, the same for both sides | Proposed |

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
| Shot | `fire` | One shot, 0.12 s |
| Reload | `reload` | 2.2 s |
| Killed | `death` | 1.6 s, then hold the last frame |

Blend over about 0.3 seconds between clips. `fire` and `reload` can be played on the upper body only, over any leg movement.

Squad members start each clip at a different point and run up to 7% faster or slower, so they never move in step.

## Still to do

- Moving sideways while prone
- Elbows that reach forward in the crawl; they stay planted under the rifle for now
- Looking up and down: bend `Spine`, `Chest` and the arms together
- Dying from crouched or prone
- Make the launcher a separate part, so it can be hidden until the upgrade is bought. Every soldier shows one for now
- A movement for firing the launcher
