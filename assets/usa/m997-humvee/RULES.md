# M997 Ambulance

Status: proposed. The type is a proposal (issue #63). The healing itself is issue #50 and is not built yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Faction | USA | Proposed |
| Role | A healing point that moves | Proposed |
| Crew | 1 driver and 1 medic | Proposed |
| Health | 280 | Proposed |
| Armour | Light | Proposed |
| Top speed | 20 m/s, so the two desert buggies stay the fastest on the ground | Proposed |
| Cost | 450 | Proposed |
| Build time | 14 s | Proposed |
| Sight | 150 m | Proposed |

The same numbers are in `core/game/data.js`. It is not in the battle yet.

## First person

| Rule | Value | State |
|---|---|---|
| First-person view | The driver's, on the left of the cab, over the steering wheel (works in the viewer) | Proposed |
| Mouse | Looks round from the driver's seat (works in the viewer) | Proposed |
| W / S | Drive forward / brake and reverse | Proposed |
| A / D | Steer the front wheels | Proposed |
| Left and right click | Nothing. It has no weapons | Proposed |

## Size and load

| Rule | Value | State |
|---|---|---|
| Length, width, height | 5.13 x 2.16 x 2.59 m, the FAS figures for the M997 | Proposed |
| Other published sizes | 5.20 x 2.18 x 2.59 m (Army Recognition, M997A2) and 5.25 x 2.21 x 2.62 m (AM General, M997A3) | Proposed |
| Patients in the real vehicle | 4 lying or 8 sitting | Proposed |

## Healing

Issue #50 decides how it heals. This unit only gives the model.

| Rule | Value | State |
|---|---|---|
| Who it heals | Soldiers, not vehicles | Proposed |
| Where | Soldiers must be near the rear doors, and it must stand still | Proposed |

## Weapons

None. It carries no weapon, the same as the real vehicle. **Proposed**

## Armour

Light. Rifle fire hurts it slowly. **Proposed**

| Weak place | Damage | From | State |
|---|---|---|---|
| Cab and engine | 1.3 times | Front | Proposed |
| Box body (basic armour only) | 1.2 times | Sides, rear and above | Proposed |
| Wheels and tyres (1 hit in 10) | 1 times. Shot-out tyres halve the speed | Front, sides, rear | Proposed |

## What beats it

Anything with a gun or a rocket. It cannot fire back. **Proposed**

## Getting in and out

The owner asked for the animations. Which way in, and the times, are Proposed. It works in the unit viewer: choose "Driver gets in". The battle doesn't show it.

| What | How |
|---|---|
| Who | The driver |
| Way in | His door swings open. He holds the door post and the wheel, takes the step, ducks in and sits |
| Way out | The same, backwards |
| Time | About 7 seconds |

## When it is destroyed

It burns and stays as a wreck. The camera returns to the command view. **Proposed**

## Moving parts

| Part | Movement |
|---|---|
| Four wheels | Turn. The front two steer up to 26 degrees |
| Two cab doors | Swing out 70 degrees, on hinges at their front edges |
| Two rear doors | Swing out 104 degrees |
| Rear step | Folds out after the doors, down to 0.2 m above the ground |

The step lies on the floor inside when the doors are shut.

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still drives and heals. The right front wing is torn and the bonnet has sprung up, there is a hole low in the right side, and bullet holes | Proposed |
| Destroyed | Burnt out where it stood. The body is thin aluminium sheet, so it has melted away in patches and the frame shows. The doors are open and the tyres have burnt off | Proposed |

## Still to do

- Healing in battle (issue #50)
- A sound and a lamp when it heals
