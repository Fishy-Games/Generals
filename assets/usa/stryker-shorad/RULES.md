# Stryker SHORAD: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Stryker SHORAD, which the US Army calls the Sgt Stout.

**Status:** the model is waiting for approval. In the viewer the turret, gun and missiles can be aimed, the wheels roll and steer, and the driver's hatch opens. It doesn't drive or fire yet.

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | USA's anti-air vehicle | Decided |
| Colour | Desert tan | Decided |
| Members | 1 vehicle, no squad, carries nobody | Proposed |
| First-person view | From the turret roof, behind the gun and between the missiles (works in the viewer) | Proposed |
| Mouse | Turns the turret all the way round and raises the gun and missiles together (works in the viewer) | Proposed |
| Gun angle | 15 degrees down to 60 degrees up | Proposed |
| W and S | Drive forward and back | Proposed |
| A and D | Steer with the front four wheels. It can't turn on the spot | Proposed |
| Left click | Fire the chosen weapon | Proposed |
| Right click | Zoomed gunner's sight | Proposed |
| 1, 2, 3 | Choose cannon, Stingers or Hellfires | Proposed |
| Top speed | 90 km/h on the road, 45 km/h across country, 15 km/h in reverse | Proposed |
| Turning circle | About 8 m radius, as on the real vehicle | Proposed |

The real gun dips 20 degrees. Here it stops at 15, so the missiles clear the radars whichever way the turret faces.

## Weapons

All weapons sit on one mount and tip up together. Left click starts on the cannon.

| Weapon | Use | How it fires | State |
|---|---|---|---|
| 30 mm cannon | Helicopters and low jets close by, soldiers, light vehicles | Hold left click, about 200 rounds a minute. Shells burst near aircraft, so a near miss still hurts. 115 rounds ready | Proposed |
| 7.62 mm machine gun, beside the cannon | Soldiers close by | Fires by itself at the nearest enemy soldier while the cannon is chosen | Proposed |
| 4 Stinger missiles, right side | Helicopters and jets only | Hold the sight on the target for 1 second, then fire and forget. One every 3 seconds, no more than 2 in the air | Proposed |
| 2 Hellfire missiles, left side | Helicopters, and light vehicles on the ground. Weak against tanks, so it doesn't replace an anti-tank team | Fire and forget, one at a time | Proposed |
| New missiles and shells | From a supply point | About 40 seconds for everything, standing still | Proposed |

| Range | Value | State |
|---|---|---|
| Radar | Shows aircraft within 1,200 m to the whole team, all round, without turning | Proposed |
| Stingers and Hellfires | 100 to 1,000 m | Proposed |
| Cannon | Up to 600 m | Proposed |

- Real ranges are far longer (Stinger about 5 to 8 km). They are shortened to fit one map, on the same scale as the Pantsir-S1.
- The cannon and the missiles can all fire while driving.
- The driver's hatch must be shut before the gun can point below level.

## Armour

| Hit by | Result | State |
|---|---|---|
| Rifles and machine guns | No damage. They don't suppress it | Proposed |
| 25 mm, 30 mm and similar | The front holds out for a few seconds, the sides and back for less | Proposed |
| Tank gun, anti-tank missile or rocket | Destroyed in 1 hit | Proposed |
| Losing a wheel | It can keep driving, slower | Proposed |

## What it beats and what beats it

| Against | Result | State |
|---|---|---|
| Helicopters | Beats them. A Ka-52 has to hide behind ground or come in very low | Proposed |
| Jets | Dangerous to a jet that comes near or flies twice over the same place | Proposed |
| Soldiers in the open and light vehicles | Hurts them, but a troop carrier fights them better | Proposed |
| Tanks | Loses | Proposed |
| Anti-tank teams | Loses, unless it sees them first | Proposed |

**Against the Pantsir-S1:** the two should cost and win about the same. The Pantsir has twelve missiles, four gun barrels and a longer radar. The Stryker is lower, faster, better protected, fires its missiles on the move and lets go of them once fired.

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit.

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Wheels:** turn each wheel by the metres driven divided by its radius, 0.55 m. The first axle steers up to 20 degrees and the second up to 13. The back two don't steer.
- **Driver's hatch:** hinged along its back edge. It opens 80 degrees.
- **Radars:** four fixed drums, two beside the turret and two at the back corners. They don't move.

The exported `.json` lists every wheel, which ones steer, and the hinge of the hatch.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| 30 mm cannon | The 30 mm XM813 of a Stryker Dragoon, from the same family |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still drives and shoots. A rocket tore away the back of the long rack on the right with the kit in it. The armour behind it is scorched and dented but held | Proposed |
| Destroyed | Burnt out where it stood. The missiles outside the turret burnt, so both launchers are torn open. The turret has dropped into the roof, the driver's hatch is open and the tyres have burnt off | Proposed |

## Still to do

- Wheels that rise and fall over bumps
- Missile pods that tip up separately from the gun, as on the real one
- Firing, and missiles that disappear from their rails when used
- A version with eight Stingers, if the owner wants the newer one
