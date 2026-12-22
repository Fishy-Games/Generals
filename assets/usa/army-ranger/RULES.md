# Army Ranger: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Ranger squad.

**Status:** the model is approved. None of the behaviour below is built yet.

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
| Magazine | 30 rounds |
| Rate of fire | 800 rounds a minute, held to keep firing |
| Reload | 2.2 seconds |

## What the model needs first

- A skeleton, using the bone names in AGENTS.md
- The magnifier swung to the side and an open sight window, so aiming down sights isn't blocked
- Idle, walk, crouch, prone, jump, reload and death movements, with each man slightly out of step
