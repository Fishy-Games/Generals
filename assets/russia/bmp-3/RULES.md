# BMP-3: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the BMP-3.

**Status:** the model is waiting for the owner's approval. In the viewer the turret and guns can be aimed, the wheels and tracks run on the spot, and the doors open. In the battle it drives, fires, and carries soldiers, who climb the steps, cross the engine cover and sit down. Driving it in first person comes later.

## Unit

| Rule | Value | State |
|---|---|---|
| Members | 1 vehicle, no squad | Proposed |
| Carries | 6 soldiers: one squad of 5, or two teams of 3 | Decided |
| First-person view | From the turret roof (works in the viewer) | Proposed |
| Mouse | Turns the turret and raises the guns, separately from the hull (works in the viewer) | Proposed |
| Gun angle | 5 degrees down to 60 degrees up, as on the real one | Proposed |
| W and S | Drive forward and back | Proposed |
| A and D | Turn the hull, including on the spot | Proposed |
| Left click | Fire the chosen gun | Proposed |
| Right click | Zoomed gunner's sight | Proposed |
| 1, 2, 3 | Choose 30 mm, 100 mm or missile | Proposed |
| E | Let the soldiers out | Proposed |
| Top speed | 70 km/h on the road, 45 km/h across country | Proposed |

The real BMP-3 carries 7. The owner chose 6 so both factions have the same room.

It also swims in real life, at 10 km/h. Whether it does in the game is still open.

## Weapons

All three turret guns sit in one mount and move together. Left click starts on the 30 mm.

| Weapon | Use | How it fires | State |
|---|---|---|---|
| 30 mm autocannon | Soldiers, light vehicles, helicopters | Hold left click, about 5 shots a second, 500 rounds | Proposed |
| 100 mm gun | Groups of soldiers and buildings, in a high arc. Weak against tanks | One shot, about 6 seconds to reload, 40 rounds | Proposed |
| Missile, fired through the 100 mm gun | Tanks | One shot, vehicle stopped, keep the sight on the target until it hits, about 10 seconds to reload, 8 missiles | Proposed |
| 7.62 mm machine gun beside the guns | Soldiers close by | Fires by itself at the nearest enemy soldier while the 30 mm is chosen | Proposed |
| Two 7.62 mm machine guns in the front corners | Soldiers straight ahead | Fire by themselves, forward only | Proposed |

- The 100 mm shot and the missile leave from the end of the big barrel. The 30 mm ends about 10 cm further back, on its right.
- There is no launcher to swing out.
- The guns can't dip below level over the back, because the roof hatches are in the way.

## Armour

| Hit by | Result | State |
|---|---|---|
| Rifles and machine guns | No damage | Proposed |
| 30 mm and similar | Front holds out for a while, sides and back do not | Proposed |
| Tank gun or anti-tank missile | Destroyed in 1 or 2 hits | Proposed |

Much thinner than a tank. It beats soldiers in the open, and loses to tanks and anti-tank teams.

## Carrying soldiers

| Rule | Value | State |
|---|---|---|
| Loading and unloading | About 1 second for each soldier | Proposed |
| Before anyone moves | The vehicle is stopped and the doors are fully open | Proposed |
| Opening the doors | 3 seconds: the two roof hatches lift, then the two back doors swing out and the steps fold down | Proposed |
| Way out | Up from the seats, over the raised floor above the engine, between the open hatches, down the steps | Proposed |
| Driving off | Not until the doors are shut | Proposed |
| While the hatches are up | The turret can't swing over the back | Proposed |
| Shooting from inside | No, although the real one has firing ports | Proposed |
| If it is destroyed | Half of the soldiers inside are lost. The rest climb out badly hurt, the same as with the Bradley | Proposed |

The engine is low at the back, so soldiers leave over the top of it and are easier to see than behind a ramp.

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit.

## Wheels and tracks

Built, and playable from the movement menu in the viewer. For each side, with `d` as the metres it has moved forward:

- Turn each wheel by `d` divided by its radius
- Set the track's `roll` shape to the fraction left over from `d` divided by the link pitch, 0.1507 m
- To turn on the spot, run the two sides in opposite directions

The exported `.json` lists every wheel, radius and track, and the hinges of the doors, hatches and steps. It also gives the point where soldiers step out, which is `exit` in the `.glb`.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| Missiles, through the 100 mm gun | A real anti-tank missile. Its page doesn't say which |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still drives, shoots and carries soldiers. One rocket dented the right side, another blew the armour blocks and smoke launchers off the right of the turret. The front mudguard is folded up | Proposed |
| Destroyed | Burnt out where it stood. The shells lie in a ring under the turret, so the turret is thrown off and stands on its edge beside the hull. The hatches and doors at the back are blown open | Proposed |
| The left track, when destroyed | Off its wheels, and two wheels are gone | Proposed |

## Still to do

- Wheels that rise and fall over bumps
- Bow machine guns that aim
- A stop that keeps the guns clear of the roof hatches
- Crew hatches that open
