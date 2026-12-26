# Motor Rifleman: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Russian motor rifle squad.

**Status:** the model is approved. It uses the shared skeleton and movements. In the unit viewer you can shoot, aim and reload in first person. Control in a battle isn't built yet.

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

## Capturing oil derricks

| Rule | Value | State |
|---|---|---|
| Needs | The paid "capture point" upgrade | Proposed |
| Time | 1 minute beside the derrick | Decided |
| Reward | A sum of oil at once, then 200 oil again and again while it is held | Decided |

## Pinned down by machine guns

| Rule | Value | State |
|---|---|---|
| What happens | A machine gun team's fire forces the squad to take cover. It can't shoot back | Decided |
| How it ends | 1 second after the machine gun fire stops landing on it, or by retreating to base | Decided |
| What the player sees | If he is controlling the leader, the camera drops to the ground with him. He can look round but not shoot | Proposed |

The full rules are in the machine gun team's own file: [M249 Machine Gun Team](../../usa/m249-team/RULES.md).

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
| Reload | 3.2 seconds |

## First person: hands and weapon

Works in the unit viewer since 2026-12-25. In a battle it waits for first-person control. The owner asked for the animations; how they look and the numbers are Proposed.

| What | How |
|---|---|
| Shooting | Held to keep firing. The rifle kicks back and climbs, the bolt moves with every shot, and dark steel cases fly out to the right. No suppressor, so the flash is bright |
| Aiming | The eye moves behind the sight in about 0.2 seconds and the view narrows. A red dot shows where the shot goes |
| Reloading | R, or by itself when the magazine is empty. The aim is lost until it is done |
| AK-12 reload | The left hand rocks the magazine out on its front edge and rocks the new one in. Then the right hand leaves the grip and pulls the charging handle on the right side, because the bolt doesn't stay open after the last round |

## Anti-tank upgrade

In the battle since 2026-12-25, except what needs first person.

| Rule | Value | State |
|---|---|---|
| How to get it | The player pays to upgrade the squad | Decided |
| Who carries a launcher | 2 of the 5: the leader and one other | Decided |
| Leader's launcher | Fired by the player in first person | Decided |
| Second launcher | That soldier fires by himself at the leader's target, 1 second after him | Proposed |
| Bought for | Unlocked once at the barracks. Then each squad needs its own upgrade, so that anti-tank teams stay worth picking | Decided |
| Switch weapon | 1 rifle, 2 launcher | Proposed |
| Firing | Left click fires, right click looks through the launcher's sight | Proposed |
| Launcher | RPG-7, carried loaded across the pack | Decided |
| Shots | One loaded and one spare for each launcher. After both have fired, 20 seconds to load. New ones come with other ammunition, at a barracks or beside a supply truck. Both sides get the same | Proposed |
| Flight | It doesn't steer. It flies straight, drops, and falls short beyond its range | Proposed |
| Fired at | Vehicles and buildings. A loaded rocket goes first, then the rifles go on at soldiers. Never at soldiers or aircraft | Proposed |
| While moving | The squad has to stand still to fire one | Proposed |
| Range | 150 m, much shorter than a dedicated anti-tank squad | Proposed |
| If a carrier dies | Another member picks the launcher up. A new leader always has one. A last man alone has one launcher and all the rockets that are left | Proposed |
| How it looks | The launcher is hidden until the upgrade is bought | Proposed |
| Price | $400 and 20 seconds to unlock at the barracks. Then $250 and 10 seconds for each squad, wherever it is. The same for both sides | Proposed |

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
| Reload | `reload` | 3.2 s. The clip's marks say when the magazine leaves, when it is in, and when the bolt closes, for the sounds |
| Launcher up | `rocket_ready` | 1.6 s. The rifle drops onto its sling |
| Launcher on the shoulder | `rocket_aim` | |
| Rocket fired | `rocket_fire` | 0.7 s. Hide the `rocket` part 0.04 s in, and show it again after reloading |
| Launcher away | `rocket_stow` | 1.6 s |
| Killed | `death` | 1.6 s, then hold the last frame |

Blend over about 0.3 seconds between clips. `fire`, `reload` and the launcher clips can be played on the upper body only, over any leg movement.

Squad members start each clip at a different point and run up to 7% faster or slower, so they never move in step.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| AK-12 | A real AK-47, an older relative |
| RPG-7 | A real rocket launch. Its page doesn't say which |

## Still to do

- Moving sideways while prone
- Elbows that reach forward in the crawl; they stay planted under the rifle for now
- Looking up and down: bend `Spine`, `Chest` and the arms together
- Dying from crouched or prone
- Using the launcher while crouched or prone
- The rocket in flight, smoke and back blast in first person. The battle has them
- A movement for loading a new rocket
