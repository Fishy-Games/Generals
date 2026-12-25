# BMM-80 Simfoniya: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the BMM-80, Russia's armoured ambulance.

**Status:** the model is waiting for approval. In the viewer the wheels roll and steer, and the side doors and rear hatches open. It doesn't drive or heal in the battle yet.

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | Russia's ambulance, the twin of the USA's medical Humvee | Proposed |
| Colour | Olive green, with a white cross on green. Never a red cross | Decided |
| Members | 1 vehicle, no squad | Proposed |
| First-person view | From the driver's seat, through the left front window (works in the viewer) | Proposed |
| Mouse | Looks round. It has no weapon | Proposed |
| W and S | Drive forward and back | Proposed |
| A and D | Steer with the front four wheels. It can't turn on the spot | Proposed |
| Left click | Nothing | Proposed |
| Right click | Nothing | Proposed |
| Top speed | 80 km/h on the road, 40 km/h across country, 15 km/h in reverse | Proposed |

The real vehicle also swims. The game has no rule for that yet.

## Care

None of this works yet. It belongs to the job of medics and hospitals.

| Rule | Value | State |
|---|---|---|
| Heals | Badly hurt soldiers standing near it | Proposed |
| Carries wounded | Up to 7 inside and 2 on stretchers on the roof, as the real one | Proposed |
| Weapons | None | Proposed |

## Armour

| Hit by | Result | State |
|---|---|---|
| Rifles and machine guns | No damage from the front, very little from the sides | Proposed |
| 25 mm, 30 mm and similar | Holds out for a few seconds | Proposed |
| Tank gun, anti-tank missile or rocket | Destroyed in 1 hit | Proposed |
| Losing a wheel | It keeps driving, slower | Proposed |

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit.

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Wheels:** turn each wheel by the metres driven divided by its radius, 0.565 m. The first axle steers up to 19 degrees and the second up to 12. The back two don't steer.
- **Side doors:** one each side, between the second and third wheels. The upper leaf swings 105 degrees out and forward. The lower leaf drops 105 degrees to make a step.
- **Rear hatches:** two, in the back of the raised body. Each swings 105 degrees out. These hatches are our own choice (Proposed): no source used here shows them.

The exported `.json` lists every wheel, which ones steer, and the hinge of every door.

## Still to do

- Healing and carrying wounded in the battle
- Wheels that rise and fall over bumps
- The tent that is set up beside it
