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
| Top speed | 22 m/s | Proposed |
| Cost | 450 | Proposed |
| Build time | 14 s | Proposed |
| Sight | 150 m | Proposed |

The same numbers are in `core/game/data.js`. It is not in the battle yet.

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
| Box body (thin aluminium) | 1.2 times | Sides, rear and above | Proposed |
| Wheels and tyres (1 hit in 10) | 1 times. Shot-out tyres halve the speed | Front, sides, rear | Proposed |

## What beats it

Anything with a gun or a rocket. It is slow to turn and cannot fire back. **Proposed**

## When it is destroyed

It burns and stays as a wreck. The camera returns to the command view. **Proposed**

## Moving parts

| Part | Movement |
|---|---|
| Four wheels | Turn. The front two steer up to 26 degrees |
| Two rear doors | Swing out 104 degrees |
| Rear step | Folds out after the doors, down to 0.2 m above the ground |

The step lies on the floor inside when the doors are shut.

## Still to do

- Healing in battle (issue #50)
- A sound and a lamp when it heals
