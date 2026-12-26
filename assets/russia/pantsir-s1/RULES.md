# Pantsir-S1: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Pantsir-S1.

**Status:** the model is waiting for the owner's approval. In the viewer the turret, guns and missiles can be aimed, the wheels roll and steer, the search radar turns, and the radar and jacks fold. It doesn't drive or fire yet.

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | Russia's anti-air vehicle | Decided |
| Colour | Olive green | Decided |
| Members | 1 vehicle, no squad, carries nobody | Proposed |
| First-person view | From the gunner's sight on the turret roof, over the cab (works in the viewer) | Proposed |
| Mouse | Turns the turret all the way round and raises the guns and missiles together (works in the viewer) | Proposed |
| Gun angle | Level to 82 degrees up | Proposed |
| W and S | Drive forward and back | Proposed |
| A and D | Steer with the front four wheels. It can't turn on the spot | Proposed |
| Left click | Fire the chosen weapon | Proposed |
| Right click | Zoomed gunner's sight | Proposed |
| 1, 2 | Choose guns or missiles | Proposed |
| Top speed | 80 km/h on the road, 30 km/h across country | Proposed |
| Turning circle | Wide, about 16 m radius as on the real truck | Proposed |

The real guns dip a few degrees below level. Here they stop at level, so the missile tubes clear the crew cabin whichever way the turret faces.

## Weapons

Both kinds sit on one mount and tip up together. Left click starts on the guns.

| Weapon | Use | How it fires | State |
|---|---|---|---|
| Two twin-barrelled 30 mm guns, one each side | Helicopters and low jets close by, soldiers, light vehicles | Hold left click, both sides together, in bursts of up to 2 seconds. 1,400 rounds | Proposed |
| 12 missiles, six each side | Helicopters and jets. They can't be aimed at ground targets | Keep the sight on the target until it hits. One every 3 seconds, no more than 2 in the air | Proposed |
| New missiles | From a supply point | About 60 seconds for all 12, standing still | Proposed |

| Range | Value | State |
|---|---|---|
| Search radar | Shows aircraft within 1,500 m to the whole team | Proposed |
| Missiles | 150 to 1,000 m | Proposed |
| Guns | Up to 500 m | Proposed |

Real ranges are far longer (missiles about 20 km, guns 4 km). They are shortened to fit one map, and should match the Stryker SHORAD's scale.

- The guns may fire while driving. Missiles need 30 km/h or less.
- The guns' shots leave from the ends of the barrels. The marked muzzle is the right-hand pair.

## Radar and jacks

| Rule | Value | State |
|---|---|---|
| Ready to fight | Radar up and turning, about 20 turns a minute. This is how it normally appears | Proposed |
| Packed for the road | Radar folded back flat behind the turret, 4 seconds. No radar and no missiles while packed | Proposed |
| Jacks | Four legs swing out and down in 3 seconds. Steadier aim, and the truck can't drive until they are up | Proposed |
| Without the jacks | It can still fire, less accurately | Proposed |

## Armour

| Hit by | Result | State |
|---|---|---|
| Rifles and machine guns | Little damage. They don't suppress it | Proposed |
| 25 mm, 30 mm and similar | Destroyed within a few seconds | Proposed |
| Tank gun, anti-tank missile or rocket | Destroyed in 1 hit | Proposed |

## What it beats and what beats it

| Against | Result | State |
|---|---|---|
| Helicopters | Beats them. An Apache has to hide behind ground or come in very low | Proposed |
| Jets | Dangerous to a jet that comes near or flies twice over the same place | Proposed |
| Soldiers in the open and light vehicles | The guns hurt them, at close range | Proposed |
| Tanks | Loses. The guns only scratch the front | Proposed |
| Anti-tank teams and anything on the ground that sees it first | Loses. It is tall, thin-skinned and slow to turn | Proposed |

**Against the Stryker SHORAD:** the two should cost and win about the same. The Pantsir has more missiles and more guns. The Stryker is lower, better protected, and harder to spot.

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit.

## Wheels

Built, and playable from the movement menu in the viewer.

- Turn each wheel by the metres driven divided by its radius, 0.628 m
- The first axle steers up to 28 degrees and the second up to 18. The back two don't steer

The exported `.json` lists every wheel, which ones steer, the hinges of the radar mast and jacks, and the speed of the search radar.

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still drives and shoots. A rocket blew a hole in the right side of the body, and the search radar has lost a corner but still turns | Proposed |
| Destroyed | Burnt out where it stood. The shells under the turret blew the body open from inside. The turret lies tipped in the hole with its missile tubes sagging, the search radar has fallen beside the truck and the tyres have burnt off | Proposed |

## Still to do

- Wheels that rise and fall over bumps, and a body that lifts on its jacks
- A tracking radar that tips up by itself
- Doors that open
- Firing, and tubes that show they are empty
