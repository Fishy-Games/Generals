# PKP Machine Gun Team: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this unit.

**Status:** the model is approved. It uses the shared skeleton and movements. In the battle, the barracks trains the team, it pins enemy squads and a pinned squad can retreat. Player control, the firing arc, the 1 second to get up and the worse aim from the shoulder aren't built yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Role | Pins enemy soldiers down so other units can move or attack | Decided |
| Members | 3 | Proposed |
| Weapons | One man has the PKP. The other two have rifles and carry his ammunition | Proposed |
| Who has the machine gun | The leader, so the player can fire it | Proposed |
| If he dies | The next leader picks the machine gun up | Proposed |
| Size | True to scale, never enlarged | Decided |
| Player controls | The leader only. The others follow and copy his stance | Decided |

## Suppression

| Rule | Value | State |
|---|---|---|
| Effect | Enemy soldiers under its fire take cover and can't shoot back | Decided |
| How it ends | The squad is free 1 second after it stops being suppressed, whatever the reason: the gunners are killed, stop firing, reload, move away or turn to another squad | Decided |
| The other way out | Retreating to base | Decided |
| Gaps between bursts | Each new burst starts the 1 second again, so short gaps don't free the squad | Proposed |
| Who can be pinned | Any squad on foot, snipers and other machine gun teams included | Proposed |
| Who can't | Tanks, helicopters and anything else with armour | Proposed |
| How long it takes | About 2 seconds of steady fire landing on or near the squad | Proposed |
| How near counts | A shot that lands within 12 metres of a squad counts, even when it misses | Proposed |
| The whole squad | Everyone is pinned together, not man by man | Proposed |
| Pinned squads | Lie flat where they are. They take less damage, but can't move except to retreat | Proposed |
| Retreat | One order. The squad runs to its nearest barracks or command centre, can't be controlled on the way, and is free again once it arrives | Proposed |
| While retreating | The squad can't shoot, and it can't be pinned again | Proposed |
| Two teams on one squad | It stays pinned while either one is firing on it | Proposed |

## What makes it different

| Item | Value | State |
|---|---|---|
| Belt | 200 rounds, carried in a steel box under the gun | Decided |
| Longest burst of fire | About 16 seconds from one belt at the proposed rate of fire | Proposed |
| Set up | Goes prone and rests the gun on its bipod. Only then can it pin a squad | Proposed |
| Set-up time | 1.5 seconds, and 1 second to get up again | Proposed |
| Firing arc once set up | 45 degrees to each side | Proposed |
| From the shoulder | It can still shoot, but inaccurately and without pinning anyone | Proposed |
| Weak point | Attacks from the side or behind, snipers, tanks and explosives | Proposed |

## Controls

Mouse, W A S D, left click, right click, Space, C and Z work as they do for every soldier. Z sets the gun up, and holding left click keeps it firing. R reloads (Proposed).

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
| Machine gun | PKP Pecheneg, 7.62 mm |
| Rate of fire | 750 rounds a minute |
| Pinning range | The same as the M249 team, so the match stays fair |
| Reload | 5 seconds. The movement shown is 2.2 seconds and will need slowing down |
| Rifles | AK-12, 30 rounds |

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
| Shot from the shoulder | `fire` | One shot, 0.12 s |
| Long bursts from the bipod | `suppress` | Gunner only |
| Reload | `reload` | 2.2 s |
| Killed | `death` | 1.6 s, then hold the last frame |

Blend over about 0.3 seconds between clips. `fire` and `reload` can be played on the upper body only, over any leg movement.

Squad members start each clip at a different point and run up to 7% faster or slower, so they never move in step.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| PKP machine gun | A PKM with a silencer, which the PKP was made from |
| AK-12 | A real AK-47, an older relative |

## Still to do

- Bullets, tracers, smoke and spent cases
- The firing arc, the time to get up again, and the worse aim from the shoulder
- The belt feeding through the gun
- Opening the cover to reload
- The other two passing ammunition to the gunner
