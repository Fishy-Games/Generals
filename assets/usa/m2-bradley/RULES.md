# M2A3 Bradley: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Bradley.

**Status:** the model is waiting for approval. In the viewer the turret and gun can be aimed, the wheels and tracks run on the spot, the ramp drops and the missile launcher swings up. In the battle it drives, fires, and carries soldiers, who walk up the ramp and sit down. Driving it in first person comes later.

## Unit

| Rule | Value | State |
|---|---|---|
| Members | 1 vehicle, no squad | Proposed |
| Carries | 6 soldiers: one squad of 5, or two teams of 3. The same room as the Russian carrier | Decided |
| Colour | Desert tan | Decided |
| First-person view | From the turret roof, behind the hatches (works in the viewer) | Proposed |
| Mouse | Turns the turret and raises the gun, separately from the hull (works in the viewer) | Proposed |
| Gun angle | 9 degrees down to 57 degrees up, as on the real vehicle | Proposed |
| Gun over the back of the hull | Level or higher, so it clears the roof and the kit | Proposed |
| W and S | Drive forward and back | Proposed |
| A and D | Turn the hull, including on the spot | Proposed |
| Left click | Fire the chosen weapon | Proposed |
| Right click | Zoomed gunner's sight | Proposed |
| 1, 2, 3 | Choose cannon, machine gun or missiles | Proposed |
| E | In first person: let the troops out, or call them back in | Proposed |
| Speed | 56 km/h on a road, 35 km/h across country, 10 km/h in reverse | Proposed |

## Weapons

| Weapon | Value | State |
|---|---|---|
| 25 mm cannon | 200 rounds a minute, 300 rounds ready. Good against soldiers and light vehicles out to 2,000 m. Weak against the front of a tank | Proposed |
| 7.62 mm machine gun, beside the cannon | 800 rounds ready. Pins soldiers down, as the machine gun teams do | Proposed |
| Anti-tank missiles | 2 in the launcher, 5 more inside. Range 3,750 m. Reloading both takes 30 seconds with the vehicle stopped | Proposed |
| Firing a missile | The vehicle must stand still. The launcher takes 2 seconds to swing up. The player steers the missile by keeping the sight on the target | Proposed |
| Smoke | 8 launchers, one use, then a resupply | Proposed |

The launcher stays folded against the turret until missiles are chosen, and folds away when the vehicle moves off.

## Armour

| Rule | Value | State |
|---|---|---|
| Rifles and machine guns | No damage | Proposed |
| Cannon of the other side's carrier | Stopped by the front at long range, gets through the sides and back | Proposed |
| Tank guns and anti-tank missiles | One hit destroys it, or nearly | Proposed |
| Against soldiers in the open | The Bradley wins, unless they carry anti-tank weapons | Proposed |

## Carrying troops

| Rule | Value | State |
|---|---|---|
| Loading and unloading | About 1 second for each soldier, one after another | Proposed |
| Before anyone moves | The vehicle must be stopped and the ramp fully down. The ramp takes 3 seconds | Proposed |
| Where they step out | On the ground behind the ramp, walking away from the vehicle | Proposed |
| Driving off | Not possible until the ramp is up | Proposed |
| Teams | A squad or team gets in whole or not at all | Proposed |
| Shooting from inside | No | Proposed |

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit.

| Rule | Value | State |
|---|---|---|
| Soldiers inside | Half are lost. The rest climb out badly hurt | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Ramp:** hinged along its bottom edge. It turns 118.5 degrees until its end rests on flat ground.
- **Missile launcher:** hinged along the top left edge of the turret. It turns 90 degrees, from flat against the side to level.
- **Wheels and tracks:** for each side, with `d` as the metres it has moved forward, turn each wheel by `d` divided by its radius, and set the track's `roll` shape to the fraction left over from `d` divided by the link pitch, 0.1526 m. To turn on the spot, run the two sides in opposite directions.

The exported `.json` lists every hinge, wheel, radius and track, and the point where troops step out.

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still drives, shoots and carries soldiers. A rocket tore one armour plate and three skirts off the right side, the tow cable hangs loose, the kit behind the turret is burnt | Proposed |
| Destroyed | Burnt out where it stood. The hull is aluminium, which goes soft in a long fire, so the roof has sagged and the turret has sunk into it. The ramp hangs half open | Proposed |
| The left track, when destroyed | Off its wheels, and two wheels are gone | Proposed |

## Still to do

- Wheels that rise and fall over bumps
- A launcher that tips up and down with the target
- Soldiers who shoot or look out from inside
