# KamAZ Supply Truck: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to Russia's supply truck, the KamAZ-6350.

**Status:** the model is waiting for the owner's approval. In the viewer the wheels roll and steer, the sides and tailgate drop, and the load can be shown or hidden. In the battle it fetches supplies by itself and can follow the army. The player can't drive it yet.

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
| Speed | 80 km/h on the road, 45 km/h across country, 15 km/h in reverse. A loaded truck is 10 percent slower | Proposed |
| Turning circle | About 14 m radius | Proposed |
| Sight | 150 m | Proposed |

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

## Helping the army

It can leave its round and go with the army instead. It works in the battle.

| Rule | Value | State |
|---|---|---|
| How | Right click a friendly unit on the ground with the truck, or press Follow and pick one | Proposed |
| Where it drives | 28 m behind that unit, 20 m further back while they fight. When it is quiet it drives up to whoever needs something within 60 m of the unit | Proposed |
| When that unit is lost | It goes on with the nearest fighting unit within 150 m, or stops | Proposed |
| Ammunition | For soldiers and ground vehicles within 14 m, as many as stand there. 10 seconds for soldiers, 40 for vehicles | Proposed |
| Repairs | Ground vehicles within 14 m, one at a time, the worst first. 160 seconds for a full repair. The repair bay takes 40 | Proposed |
| What it costs | It comes out of the load. A full load of ammunition takes 10 percent of the unit's price, a full repair 20 percent | Proposed |
| In a fight | Nothing until 5 seconds after the last shot or hit. Truck and unit both stand still | Proposed |
| When it is empty | It stops helping and the player is told. Told to follow again, it fetches a load first | Proposed |
| Aircraft | Nothing. They rearm at their bases | Decided |
| Healing soldiers | No | Proposed |
| While it fetches supplies | It helps nobody, and brings the whole load home | Proposed |

## Weapons and armour

It has no weapons and light armour only: a plain steel cab.

| Hit by | Result | State |
|---|---|---|
| Rifles | A squad needs about 12 seconds | Proposed |
| Machine guns | Destroyed in about 6 seconds | Proposed |
| 25 mm and 30 mm guns, grenades | Destroyed in 3 or 4 hits | Proposed |
| Tank gun, missile or rocket | Destroyed in 1 hit | Proposed |

Machine gun fire doesn't suppress it.

## What it beats and what beats it

It beats nothing. Everything that shoots is a danger, and fast scouts and helicopters most of all, because they can reach the road between a supply point and the base. Guard the road, or send trucks by a longer way.

**Against the USA truck:** same price, speed, strength, load and times. Only the looks differ.

## Getting in and out

The owner asked for the animations. Which way in, and the times, are Proposed. It works in the unit viewer: choose "Driver gets in". The battle doesn't show it.

| What | How |
|---|---|
| Who | The driver |
| Way in | His door swings open. He climbs the three footholds in the side under it, ducks in and sits |
| Way out | The same, backwards |
| Moving part | `door_cab`: the driver's door, hinged at its front edge, opens 75 degrees |
| Time | About 7 seconds |

## When it is destroyed

The load is lost with it. Nobody can pick it up (Proposed). Shared rules apply to the player: the camera returns to the command view.

## Moving parts

- **Wheels:** turn each wheel by the metres driven divided by its radius, 0.628 m. The first axle steers up to 28 degrees and the second up to 18. The spare doesn't turn.
- **Sides and tailgate:** the control `doors` drops eight side sections and the tailgate on the hinges along their bottom edge, 176 degrees, until they hang.
- **Load:** the part named `load` is shown when the truck is loaded and hidden when it is empty.
- **Hold:** the clear bed is 6.03 m long, 2.42 m wide and 1.6 m high under the bows. The floor is 1.5 m above the ground.
- **Windows:** `glazing` is hidden in first person.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| Standing | A real diesel van, of another make |
| Driving | An idling engine played faster. Not a KamAZ |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still drives and carries. The canvas caught fire on the right and has burnt back to its frame, and the side board under it is holed | Proposed |
| Destroyed | Burnt out where it stood. The canvas and the plank floor are gone, so the bare bows stand over ash and burnt drums. The side boards hang down, the cab roof has sunk in and the tyres have burnt off | Proposed |

## Still to do

- Wheels and springs that move over bumps
- A driver at the wheel once he has climbed in, a steering wheel that turns, wipers
- Dust, exhaust smoke, a burnt-out version
- Goods that come and go one pallet at a time
