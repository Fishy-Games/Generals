# Ka-52 Alligator: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Ka-52.

**Status:** waiting for the owner's approval of the look. In the viewer the two rotors turn opposite ways, and the gun follows where you look as far as it can. It doesn't fly or fire yet.

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | Yes, as Russia's attack helicopter | Decided |
| Colour | Olive green, like the rest of the Russian army | Decided |
| Role | Kills tanks and vehicles. The answer to the Apache | Proposed |
| Members | 1 helicopter, no squad. Two crew sit side by side | Proposed |
| First-person view | From the pilot's seat on the left (works in the viewer) | Proposed |
| Mouse | Looks around. The gun follows only a few degrees (works in the viewer) | Proposed |
| Gun angle | 37 degrees down to 3.5 up, 2.5 degrees to each side | Proposed |
| W and S | Fly forward and back | Proposed |
| A and D | Turn left and right | Proposed |
| Space and C | Climb and descend | Proposed |
| Left click | Fire the selected weapon | Proposed |
| Right click | Zoomed view through the sensor ball under the nose | Proposed |
| 1, 2, 3 and 4 | Gun, rockets, anti-tank missiles, anti-air missiles | Proposed |

The gun barely turns, so the player aims it by turning the whole helicopter. On the ground it must not go lower than about 15 degrees, or the barrel meets the dirt.

## Weapons

| Weapon | Carried | Good against | State |
|---|---|---|---|
| 30 mm cannon, right side | 460 rounds, about 550 a minute | Soldiers, light vehicles | Proposed |
| 80 mm rockets | 2 pods of 20, fired straight ahead | Groups, buildings | Proposed |
| Anti-tank missiles | 12, one target at a time | Tanks | Proposed |
| Anti-air missiles | 4, short range, the same as the Apache | Helicopters | Decided |
| Reloading | On the heliport only. See below | | Decided |

The anti-tank missiles ride a beam: the player keeps the sight on the target until they hit. The Apache's missiles steer themselves, so it carries fewer.

## Rearming and refuelling

| Rule | Value | State |
|---|---|---|
| New helicopter | Appears on the heliport, takes off and hovers above it | Decided |
| When it has to land | On the heliport, once all its ammunition is used up | Decided |
| Time on the ground | 1 minute | Decided |
| If the heliport is destroyed | It can land beside an airfield, or on its tarmac, and rearm there. No plane can take off or land meanwhile | Decided |

## Values to test

| Item | Value | State |
|---|---|---|
| Top speed | 75 m/s, the same as the Apache | Proposed |
| Sideways and backwards | 25 m/s, better than the Apache because it has no tail rotor | Proposed |
| Turning on the spot | A third faster than the Apache | Proposed |
| Height above ground | 15 to 60 m | Proposed |
| Range: cannon, rockets, anti-tank missiles | 300 m, 300 m, 420 m | Proposed |
| Armour | Shrugs off rifle fire, dies to one anti-air missile or two rockets | Proposed |
| Flares | Released from the wing tips. One use every 30 seconds, fools one missile | Proposed |

Price and build time wait for the economy.

## What beats what

| Against | Result | State |
|---|---|---|
| Tanks and troop carriers | Wins, if it can keep its sight on them | Proposed |
| Apache | Even. Both carry 4 anti-air missiles. The Ka-52 turns faster; the Apache's gun turns to the side and its radar sees further | Proposed |
| Stryker SHORAD and other anti-air vehicles | Loses. Stay low, or leave them to tanks and anti-tank teams | Proposed |
| Jets | Loses | Proposed |
| Soldiers | Wins against rifles. Machine gun suppression doesn't affect it | Proposed |

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. Proposed: it spins down and crashes rather than vanishing.

## Moving parts

| Part | How it moves |
|---|---|
| `lower_rotor` | Turns about the mast, about 29 radians a second in flight, anticlockwise from above |
| `upper_rotor` | The same speed the other way |
| `turret`, `gun` | The mount turns level a few degrees, the gun tips inside it |
| `main_wheel_right`, `main_wheel_left`, `nose_wheel_right`, `nose_wheel_left` | Roll on their axles |
| `missile_1` to `missile_12` | Hide each one as it is fired. 1 to 6 are on the right |
| `air_missile_1` to `air_missile_4` | Hide each one as it is fired. 1 and 2 are on the right |
| `rocket_pod_right`, `rocket_pod_left` | Can be removed or swapped |

There is no tail rotor. The exported `.json` lists the rotors, and the minus sign on the upper one's speed means it turns the other way.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| 30 mm cannon | One shot of a real chain gun, probably the 25 mm M242, made deeper and repeated as a burst |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still flies and fires. The left engine is on fire, there is a hole in the tail, and some missiles are gone | Proposed |
| Destroyed | It falls burning, and where it hits the ground the tail breaks off, the wheels fold and the blades of both rotors hang down. The skin has melted off its ribs | Proposed |

## Still to do

- A sensor ball that turns with the pilot's head
- Landing gear that folds up in flight
- Rotor blades that flap and change pitch, and a blur at full speed
- Muzzle flash, rocket and missile effects
