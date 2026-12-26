# USA Command Centre: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the door opens and closes and the radar turns. It doesn't make engineers or take damage yet.

## Building

| Rule | Value | State |
|---|---|---|
| Role | The building each player starts the match with | Decided |
| Makes | Combat Engineers | Decided |
| Other structures | Built by engineers, not by this building | Decided |
| Build range | Buildings can only go up within a range round a command centre | Decided |
| Takes supplies | Yes, but only when no supply centre is closer to the truck (the owner, 2026-12-26). The truck unloads beside the door | Decided |
| How far | 220 m from the middle of the command centre. It reaches the supplies and the oil well at home | Proposed |
| If it is lost | What stands stays and keeps working. Nothing new can be built there until there is a command centre again | Proposed |
| Each side | Has its own command centre | Decided |
| Colour | Desert tan | Decided |
| Size on the map | About 20 by 17 metres. Units drive round it, not through it | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |
| How many | One at the start. Only one at a time for each player | Proposed |
| Vision | Sees 150 m all round | Proposed |
| Power | Makes its own, enough for itself and the first two structures | Proposed |

Both command centres have the same health, prices and times, so neither side starts ahead.

## Making engineers

| Rule | Value | State |
|---|---|---|
| Cost | 500 for a team of 3 | Proposed |
| Time | 15 seconds | Proposed |
| Queue | Up to 5 teams, made one after another. Cancelling gives the money back | Proposed |
| At the start of a match | No engineers and no other units. The player makes the first team here | Decided |
| Where they appear | On the ground in front of the big door, walking away from it | Proposed |
| The door | Folds up in 3 seconds, lets the team out and closes again | Proposed |
| Rally point | The player picks a spot and new teams walk there by themselves | Proposed |
| Something in the way | Keep 8 m in front of the door clear. Nothing can be built there, and units standing there step aside | Proposed |

## Artillery strike

The idea is an answer to the owner's request for features that players of strategy games enjoy (2026-12-26). All of it is proposed.

| Rule | Value | State |
|---|---|---|
| What it needs | A command centre and a research centre | Proposed |
| Price | 1,000 supplies and 300 oil each time | Proposed |
| Where | Any place that one of your units, buildings or your drone sees at that moment | Proposed |
| Shells | 16, within 35 m of the place. The first lands after 10 seconds, the last 8 seconds later | Proposed |
| Damage | Everything on the ground within 14 m of a shell, half as much at its edge. Your own units too | Proposed |
| Warning | The other side hears it and sees a red circle as soon as something of theirs is there | Proposed |
| Wait | 2 minutes for the first one and 4 for the next. The research centre has to stand | Proposed |
| Trenches | Protect against shells that land outside them | Proposed |
| Computer player | Normal and Hard use it by the same rules, Easy doesn't | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 5,000, against about 1,000 for a tank | Proposed |
| Rifles and machine guns | Almost no damage | Proposed |
| Tank guns and anti-tank missiles | Normal damage. Four tanks need about a minute | Proposed |
| Demolition charge | Takes a quarter of its health | Proposed |
| Repair | Engineers repair it. A team brings it from half to full health in about 60 seconds | Proposed |
| Suppression | Machine guns don't pin buildings, only the soldiers near them | Proposed |
| Soldiers inside | It can't be garrisoned, so it can't shoot back. It needs units to guard it | Proposed |
| Capture | It can't be captured, only destroyed | Proposed |

## When it is destroyed

| Rule | Value | State |
|---|---|---|
| Engineers being made | Lost, and the money is not returned | Proposed |
| Building another | A [mobile command post](../usa-command-post/RULES.md) from the war factory unpacks into one, anywhere with level ground | Decided |
| Rebuilding the last one | When a player has none left, an engineer team can build a new one for 2,500 in 60 seconds | Proposed |
| Losing the match | A player who has lost every building has lost | Proposed |
| What is left | A burnt-out shell that blocks the way for 30 seconds, then sinks to rubble units can cross | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show what it can make | Proposed |
| Right click on the ground | Set the rally point | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Workshop door:** two panels. The upper one is hinged at the top and turns 84 degrees outwards. The lower one is hinged to the bottom of the upper one and turns 168 degrees back under it. Its bottom edge rises straight up the wall.
- **Radar:** turns all the time, once in about 7 seconds.

The exported `.json` lists every hinge, the radar, and the point where engineers appear.

## Still to do

- Damaged, destroyed and half-built versions
- Lamps that light up at night
- Sounds
- A flag and netting that move in the wind
