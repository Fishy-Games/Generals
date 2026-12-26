# Kornet Team: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this unit.

**Status:** the model is approved. It uses the shared skeleton and movements. Player control isn't built yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Role | Destroys tanks and other armour. Weak against soldiers | Proposed |
| Members | 3 | Decided |
| Weapons | One man has the Kornet. The other two have rifles and protect him | Decided |
| Who has the Kornet | The leader, so the player can fire it | Proposed |
| If he dies | The next leader picks the Kornet up | Proposed |
| Size | True to scale, never enlarged | Decided |
| Player controls | The leader only. The others follow and copy his stance | Decided |

## What makes it different

| Item | Value | State |
|---|---|---|
| Main weapon | Kornet guided missile, fired from a stand on the ground | Proposed |
| How it aims | The gunner keeps his sight on the target until the missile hits, and can steer it while it flies | Proposed |
| Setting up | He must stop and kneel. He can't move until he packs up | Proposed |
| Right click | Looks through the missile sight while set up | Proposed |
| Switch weapon | 1 rifle, 2 missile | Proposed |
| Weak point | Stuck in place while the missile flies | Proposed |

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
| Missile range | Longer than the Javelin's, to make up for being stuck in place |
| Set up and pack up | 2.8 seconds each |
| Missile reload | 8 seconds |
| Turning the stand | 30 degrees to each side without packing up |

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
| Set up the missile | `rocket_ready` | 2.8 s. The tube comes off the back and onto its stand, and he kneels behind it |
| At the controls | `rocket_aim` | |
| Missile fired | `rocket_fire` | 0.7 s |
| Pack up | `rocket_stow` | 2.8 s |
| Killed | `death` | 1.6 s, then hold the last frame |

Blend over about 0.3 seconds between clips. `fire` and `reload` can be played on the upper body only, over any leg movement.

Squad members start each clip at a different point and run up to 7% faster or slower, so they never move in step.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| Kornet missile | A real rocket launch. Its page doesn't say which |
| AK-12 | A real AK-47, an older relative |

## Still to do

- The missile in flight and its smoke
- The stand folded up on his back
- Moving sideways while prone
- Dying from crouched or prone
