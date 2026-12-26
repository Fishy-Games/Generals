# How to play

[Back to the front page](../README.md)

[![The main menu, over the live map](play-menu.jpg)](https://fishy-games.github.io/Generals/play.html)

Open **[the game](https://fishy-games.github.io/Generals/play.html)**, press **Play**, choose USA or Russia and how strong the computer is, and start. You begin with a command centre, $5,000 of supplies, no oil and no units: make engineers first, and they put up the rest. Destroy every enemy building to win.

To play with other people, press **Play with friends**, choose your side, press **Make a game** and send them the link or the code. One or two people play in each army.

Test battles between two computer players of the same strength mostly last between 40 minutes, on Hard, and over an hour, on Easy.

[![A battle on Dry River](play-battle.jpg)](https://fishy-games.github.io/Generals/play.html)

1. **Supply centre** first, close to the supplies at your base. Its trucks fetch supplies by themselves. Supplies pay for everything.
2. **Barracks** next. Buy "Capture oil wells" there, then send a rifle squad to the **oil well** at your base and keep it there for a minute. Tanks, vehicles, helicopters and planes need oil as well as supplies. "Anti-tank rockets", also sold there, unlocks rockets for rifle squads. Each squad then pays for its own.
3. **Power plant**, then a **war factory** for tanks and a **heliport** for helicopters. The war factory needs a barracks first. After it, a **repair bay** mends and rearms vehicles.
4. A **base radar** sends up a spy drone. Pick a place and see what is there for a minute.
5. You can only build near a command centre: the ring on the ground shows how far. More supply places bring money in faster, so make a **mobile command post** at the war factory, drive it to the next supplies and unpack it. It unpacks once.
6. After the war factory: an **airfield** for planes, which grows from one hangar to four, and a **research centre**, which gives all your vehicles, soldiers or aircraft better armour in three levels each.

**Challenges:** press **Play**, then **Challenges**, for a battle with a goal of its own: hold out for 10 minutes, take every oil well, or win without tanks. The goal and how far you are stand at the top of the screen.

**Stop and go on later:** a battle against the computer is kept by itself, in this browser only. Close the page, and next time press **Continue** at the top of the menu. A new battle takes its place after a minute.

**Battle data:** every battle of a minute or more that you play is noted in your browser: what you built and lost, how the money came in, who won. Press **Settings**, then **Battle data**, to read it, export it or add files from other players. Battles played on the game's website are also sent to the team by themselves, without a name, so the game can be balanced.

**No battle has a time limit.** Sound can be turned down or off in the settings.

| | Computer | Phone |
|---|---|---|
| Put up a building | B, pick one, click the ground. R turns it | **Build**, pick one, tap the ground, **Build here** |
| Make a unit | Click a building, then a picture | Tap a building, then a picture |
| Select | Click, or drag a box | Tap, or **Box** then drag |
| Move | Right click the ground | Tap |
| Fire at an enemy | Right click it. Units fire from where they stand, and move first when something is in the way. A shot from too far away falls short. One of your units has to see a building before anyone can fire at it | Tap it |
| Sell a building | Click it, then **Sell** twice. It takes 10 seconds. **Keep it** stops the sale | The same, with taps |
| Several orders in a row | Hold Shift and right click. Each order waits until the one before it is finished | **More orders**, then tap one place after another |
| Choose the way they face | Right click where they go, keep the button down and drag | Needs a mouse |
| What units do by themselves | N, or **Stance**: aggressive, defensive, hold ground or hold fire | **Stance** |
| Save a group | Ctrl and 1 to 9. Press the number to get it back | Needs a keyboard |
| Move in formation | Z changes it: free, line, column or wedge | **Formation** |
| Move, but stop to fight | F, then click the ground or an enemy | **Attack**, then tap |
| Repair a vehicle with engineers | Right click it | Tap it |
| Get more ammunition | G, or **Rearm** | **Rearm** |
| Patrol, circle, guard | P, C or V, then click | **Patrol**, **Circle** or **Guard**, then tap |
| Send a supply truck with the army | Right click one of your units with the truck, or V | **Follow**, then tap a unit |
| Give a rifle squad rockets, once unlocked | Click the squad, then the rocket card | Tap the squad, then the rocket card |
| Get a pinned squad out. It runs home | T, or **Retreat** | **Retreat** |
| Soldiers into a carrier or helicopter, and out | Right click it, U | **Load**, **Unload** |
| Put a crewman or a pilot who got out into another vehicle or aircraft. It gets his rank | Right click it | Tap it |
| Fly a plane | Click the airfield, then the plane, then give an order. J calls it back | Tap the airfield, then the plane. **Return** |
| Whole army, hold, stop | Space, H, X | **Army**, **Hold**, **Stop** |
| Move the camera and zoom | W A S D, wheel | One finger, pinch |
| Turn the camera | Q and E, or drag with the right button. With units selected, hold Alt as well | Turn two fingers |

![Three tanks fire at an enemy 470 m away, and the shells land at the red line that shows their range](shots.jpg)

Ammunition runs out. Soldiers get more at a barracks, vehicles at a supply point, your supply centre or a repair bay, and both beside a supply truck with a load. A truck can follow your army: it hands out ammunition and slowly repairs vehicles until its load is used up. That load then earns you nothing. Helicopters land at the heliport by themselves once everything is fired. The side a hit comes from counts: a tank is strong at the front and weak at the back and roof.

The heliport also makes **transport helicopters**, which fly one squad, and the small **Little Bird** and **Ka-226T**: faster, cheaper, fragile, and slow to show on radar. The enemy's small map has one only 5 seconds after he first picks it up, so set your squad down and get away. Units that can see it shoot at it at once.

You see the enemy only where one of your units can. Each kind of unit is good against some and weak against others: select one to read which. All strengths and speeds are first guesses, in `core/game/data.js`.

**In the battle now:** 18 kinds of unit for each side, with planes, transport and insertion helicopters, scout buggies, carriers that take soldiers, medics and snipers, 16 kinds of building with bunkers, watch towers and anti-tank posts, walls and tank traps, armour upgrades, supplies, oil wells and a computer player. **Built, but not in the battle yet:** ambulances. Also still to come: first-person control. [How the game should work](https://fishy-games.github.io/Generals/wiki.html) is in the wiki, with what is planned marked as planned.

## Soldiers ride, planes fly

[![Rangers walking up a ramp, jets taking off and landing, and the AC-130 and Tu-95](flying.jpg)](https://fishy-games.github.io/Generals/play.html)

![A jet takes off on full power, turns so hard that its wing tips draw white lines, and a helicopter drops flares](engine-heat.jpg)

Squads walk into a Bradley or BMP-3, sit down, and get out where you send them. Planes roll out of their hangars, take off, and land on the same runway. Jets take off with a flame and draw white lines in tight turns, and aircraft drop flares when a missile is close. That is only for show: the flares don't fool a missile yet.

## The airfield grows

[![Both airfields, from two hangars to the big hall](airfields.jpg)](https://fishy-games.github.io/Generals/index.html#usa-airfield)

It starts with one hangar and a 150 m runway. Each upgrade adds a hangar, up to four, and the last one builds a hall for the giants. Each hangar keeps one plane. In the battle planes roll out, take off, patrol, fight and come home to rearm. Choose a size from the menu in the viewer.

