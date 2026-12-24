# KamAZ Supply Truck: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to Russia's supply truck, the KamAZ-6350.

**Status:** the model is waiting for the owner's approval. In the viewer the wheels roll and steer, the sides and tailgate drop, and the load can be shown or hidden. It doesn't drive by itself or carry supplies yet.

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | Russia's supply truck. It carries supplies from supply points to the supply centre | Decided |
| Colour | Olive green | Decided |
| Type | KamAZ-6350 Mustang, a military truck with eight driven wheels | Proposed |
| Members | 1 truck. It carries nobody else | Proposed |
| Cost and time | 500 and 15 seconds, made at the supply centre. The first one comes free with it | Proposed |
| First-person view | The driver's, on the left of the cab (works in the viewer) | Proposed |
| Mouse | The driver looks round (works in the viewer) | Proposed |
| W and S | Drive forward and back | Proposed |
| A and D | Steer with the front four wheels. It can't turn on the spot | Proposed |
| Left and right click | Nothing. It has no weapons | Proposed |
| Speed | 80 km/h on the road, 45 km/h across country, 10 km/h in reverse. The same with a load | Proposed |
| Turning circle | About 12 m radius | Proposed |
| Sight | Sees enemies from 250 m | Proposed |

The published top speed is 95 km/h. The game uses less so both sides' trucks are equal.

## Carrying supplies

| Rule | Value | State |
|---|---|---|
| A load | Worth 300 | Proposed |
| Loading at a supply point | 5 seconds | Proposed |
| Unloading at the supply centre | 5 seconds. The sides and tailgate drop, then close when it leaves | Proposed |
| Working by itself | Once sent to a supply point it goes back and forth until told to stop or the point is empty | Proposed |
| Taking control | The player can drive it. When they let go, it goes back to its round | Proposed |
| Loaded or empty | The goods can be seen in the back from the command view, so both players know which trucks are worth hitting | Proposed |

These agree with the rules of the supply point and the supply centre.

## Weapons and armour

It has no weapons and light armour only: a plain steel cab.

| Hit by | Result | State |
|---|---|---|
| Rifles | Destroyed after about 15 seconds of steady fire from a squad | Proposed |
| Machine guns | Destroyed in about 6 seconds | Proposed |
| 25 mm and 30 mm guns, grenades | Destroyed in 3 or 4 hits | Proposed |
| Tank gun, missile or rocket | Destroyed in 1 hit | Proposed |

Machine gun fire doesn't suppress it.

## What it beats and what beats it

It beats nothing. Everything that shoots is a danger, and fast scouts and helicopters most of all, because they can reach the road between a supply point and the base. Guard the road, or send trucks by a longer way.

**Against the USA truck:** same price, speed, strength, load and times. Only the looks differ.

## When it is destroyed

The load is lost with it. Nobody can pick it up (Proposed). Shared rules apply to the player: the camera returns to the command view.

## Moving parts

- **Wheels:** turn each wheel by the metres driven divided by its radius, 0.628 m. The first axle steers up to 28 degrees and the second up to 18. The spare doesn't turn.
- **Sides and tailgate:** the control `doors` drops eight side sections and the tailgate on the hinges along their bottom edge, 176 degrees, until they hang.
- **Load:** the part named `load` is shown when the truck is loaded and hidden when it is empty.
- **Hold:** the clear bed is 6.03 m long, 2.42 m wide and 1.6 m high under the bows. The floor is 1.5 m above the ground.
- **Windows:** `glazing` is hidden in first person.

## Still to do

- Wheels and springs that move over bumps
- A driver, a steering wheel that turns, wipers
- Dust, exhaust smoke, a burnt-out version
- Goods that come and go one pallet at a time
