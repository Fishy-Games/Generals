# Generals

Browser RTS by Fishy-Games. USA vs Russia, 1v1 multiplayer, with a continuous mouse-wheel zoom from the command view into a unit's first-person view.

[![Play the game](docs/play-button.svg)](https://fishy-games.github.io/Generals/play.html)

### [Wiki](https://fishy-games.github.io/Generals/wiki.html) · [News](https://fishy-games.github.io/Generals/news.html) · [Tuning](https://fishy-games.github.io/Generals/tune.html) · [Open the unit viewer](https://fishy-games.github.io/Generals/index.html#m1a2-abrams) · [Explore the Dry River map](https://fishy-games.github.io/Generals/river.html) · [Explore the LA map](https://fishy-games.github.io/Generals/la.html) · [Explore the town map](https://fishy-games.github.io/Generals/map.html)

[![M1A2 Abrams](assets/usa/m1a2-abrams/hero.jpg)](https://fishy-games.github.io/Generals/index.html#m1a2-abrams)

It runs in the browser on a computer or phone. In the unit viewer, choose a unit and a movement from the menus, drag to look round, and scroll or pinch to zoom from the command view into first person. The first load takes a few seconds.

**Status:** 38 units, 34 buildings and defences, two neutral places, and three maps are built. You can play against the computer on Dry River: build a base, bring in supplies and oil, make an army and fight. There is no first-person control or multiplayer yet. In the viewer units move on the spot, and on the map pages they stand still, to show the scale. The units are made so they can move to an installable game later: see [DESIGN.md](DESIGN.md).

## Wiki

[The wiki](https://fishy-games.github.io/Generals/wiki.html) has every unit's hitpoints, armour, speed, weapons, reload times, weak zones and upgrades, how the game works, a glossary, an A to Z index and a search. Keep it open beside the game, or press I during a battle to read it there. Articles and glossary are in [`wiki/pages.js`](wiki/pages.js). Run `npm run sources` after changing a `RULES.md`.

## Tuning

[The tuning panel](https://fishy-games.github.io/Generals/tune.html) changes the numbers of every unit and the keys, and tests them in fights. It is also in the pause menu, or press F2 during a battle: changes work at once. Only your own browser uses them until you press **Save for everyone**.

All numbers live in [`core/game/data.js`](core/game/data.js), one set for each unit. The battle, the wiki and the tuning panel read that one file. [`core/game/numbers.js`](core/game/numbers.js) holds the limits. A saved request can also be put in by hand with `npm run tune -- <number of the request>`.

## Play a battle

[![The main menu, over the live map](docs/play-menu.jpg)](https://fishy-games.github.io/Generals/play.html)

Open **[the game](https://fishy-games.github.io/Generals/play.html)**, press **Play**, choose USA or Russia and how strong the computer is, and start. You begin with a command centre, $5,000 of supplies, no oil and no units: make engineers first, and they put up the rest. Destroy every enemy building to win. Test battles between two computer players of the same strength mostly last between 40 minutes, on Hard, and over an hour, on Easy.

[![A battle on Dry River](docs/play-battle.jpg)](https://fishy-games.github.io/Generals/play.html)

1. **Supply centre** first, close to the supplies at your base. Its trucks fetch supplies by themselves. Supplies pay for everything.
2. **Barracks** next. Buy "Capture oil wells" there, then send a rifle squad to the **oil well** at your base and keep it there for a minute. Tanks, vehicles, helicopters and planes need oil as well as supplies. "Anti-tank rockets", also sold there, unlocks rockets for rifle squads. Each squad then pays for its own.
3. **Power plant**, then a **war factory** for tanks and a **heliport** for helicopters. The war factory needs a barracks first. After it, a **repair bay** mends and rearms vehicles.
4. A **base radar** sends up a spy drone. Pick a place and see what is there for a minute.
5. You can only build near a command centre: the ring on the ground shows how far. The supplies at home run out, so make a **mobile command post** at the war factory, drive it to the next supplies and unpack it. It unpacks once.
6. After the war factory: an **airfield** for planes, which grows from one hangar to four, and a **research centre**, which gives all your vehicles, soldiers or aircraft better armour in three levels each.

| | Computer | Phone |
|---|---|---|
| Put up a building | B, pick one, click the ground. R turns it | **Build**, pick one, tap the ground, **Build here** |
| Make a unit | Click a building, then a picture | Tap a building, then a picture |
| Select | Click, or drag a box | Tap, or **Box** then drag |
| Move | Right click the ground | Tap |
| Fire at an enemy | Right click it. Units fire from where they stand, and a shot from too far away falls short | Tap it |
| Move, but stop to fight | F, then click the ground or an enemy | **Attack**, then tap |
| Get more ammunition | G, or **Rearm** | **Rearm** |
| Patrol, circle, guard | P, C or V, then click | **Patrol**, **Circle** or **Guard**, then tap |
| Send a supply truck with the army | Right click one of your units with the truck, or V | **Follow**, then tap a unit |
| Give a rifle squad rockets, once unlocked | Click the squad, then the rocket card | Tap the squad, then the rocket card |
| Soldiers into a carrier, and out | Right click it, U | **Load**, **Unload** |
| Fly a plane | Click the airfield, then the plane, then give an order. J calls it back | Tap the airfield, then the plane. **Return** |
| Whole army, hold, stop | Space, H, X | **Army**, **Hold**, **Stop** |
| Camera | W A S D, wheel, right-drag | One finger, pinch, turn two fingers |

![Three tanks fire at an enemy 470 m away, and the shells land at the red line that shows their range](docs/shots.jpg)

Ammunition runs out. Soldiers get more at a barracks, vehicles at a supply point, your supply centre or a repair bay, and both beside a supply truck with a load. A truck can follow your army: it hands out ammunition and slowly repairs vehicles until its load is used up. That load then earns you nothing. Helicopters land at the heliport by themselves once everything is fired. The side a hit comes from counts: a tank is strong at the front and weak at the back and roof.

You see the enemy only where one of your units can. Each kind of unit is good against some and weak against others: select one to read which. All strengths and speeds are first guesses, in `core/game/data.js`.

**In the battle now:** 12 kinds of unit for each side, with planes and carriers that take soldiers, 10 buildings, armour upgrades, supplies, oil wells and a computer player. **Built, but not in the battle yet:** transport helicopters, scouts, ambulances, snipers, machine gun teams, medics and the other buildings. Also still to come: sound, first-person control and playing against another person. [How the game should work](https://fishy-games.github.io/Generals/wiki.html) is in the wiki, with what is planned marked as planned.

## Soldiers ride, planes fly

[![Rangers walking up a ramp, jets taking off and landing, and the AC-130 and Tu-95](docs/flying.jpg)](https://fishy-games.github.io/Generals/play.html)

![A jet takes off on full power, turns so hard that its wing tips draw white lines, and a helicopter drops flares](docs/engine-heat.jpg)

Squads walk into a Bradley or BMP-3, sit down, and get out where you send them. Planes roll out of their hangars, take off, and land on the same runway. Jets take off with a flame and draw white lines in tight turns, and aircraft drop flares when a missile is close. That is only for show: the flares don't fool a missile yet.

## Damaged and destroyed

[![The Abrams as new, damaged and destroyed](assets/usa/m1a2-abrams/versions.jpg)](https://fishy-games.github.io/Generals/index.html#m1a2-abrams)

The first two examples, in the unit viewer only: the [Abrams](https://fishy-games.github.io/Generals/index.html#m1a2-abrams) damaged and destroyed, and the [American war factory](https://fishy-games.github.io/Generals/index.html#usa-war-factory) damaged, destroyed and half-built. Choose one from the menu that says "As new". They aren't in the battle yet.

## The airfield grows

[![Both airfields, from two hangars to the big hall](docs/airfields.jpg)](https://fishy-games.github.io/Generals/index.html#usa-airfield)

It starts with one hangar and a 150 m runway. Each upgrade adds a hangar, up to four, and the last one builds a hall for the giants. Each hangar keeps one plane. In the battle planes roll out, take off, patrol, fight and come home to rearm. Choose a size from the menu in the viewer.

## The Dry River map

[![The Dry River map from above](docs/river-plan.jpg)](https://fishy-games.github.io/Generals/river.html)

**Dry River** is a 2 km by 2 km map: a base in opposite corners, three ways across the river, and villages, farms, forest and red rock between them, with burnt-out wrecks along the roads.

[![The Dry River map: a rocky hill, the river and the town at the bridge](docs/river-land.jpg)](https://fishy-games.github.io/Generals/river.html)

Both sides get exactly the same ground: one half is the other turned half way round. Use **Go to** to jump to a village, a ford or the burnt column. Each side has six supply caches and six oil wells, one of each at home and the rest at places worth fighting for. [Play a battle](#play-a-battle) to use them.

### Dry River vehicles

| | | |
|---|---|---|
| [![Saloon](docs/old-saloon.jpg)](https://fishy-games.github.io/Generals/river.html)<br>**Saloon**<br>[Record](assets/props/old-saloon/prop.json) | [![Estate car](docs/estate-car.jpg)](https://fishy-games.github.io/Generals/river.html)<br>**Estate car**<br>[Record](assets/props/estate-car/prop.json) | [![Off-roader](docs/off-roader.jpg)](https://fishy-games.github.io/Generals/river.html)<br>**Off-roader**<br>[Record](assets/props/off-roader/prop.json) |
| [![Army lorry](docs/army-lorry.jpg)](https://fishy-games.github.io/Generals/river.html)<br>**Army lorry**<br>[Record](assets/props/army-lorry/prop.json) | [![Burnt tanker](docs/burnt-tanker.jpg)](https://fishy-games.github.io/Generals/river.html)<br>**Burnt tanker**<br>[Record](assets/props/burnt-tanker/prop.json) | [![Tractor](docs/farm-tractor.jpg)](https://fishy-games.github.io/Generals/river.html)<br>**Tractor**<br>[Record](assets/props/farm-tractor/prop.json) |

These six, and the burnt car, pickup and bus, were made with an AI generator. The fences and walls are built in code.

## The LA map

[![Los Angeles from above](docs/la-far.jpg)](https://fishy-games.github.io/Generals/la.html)

A war-torn Los Angeles squeezed into 2 km, with a base at each end. It has more than 1,000 buildings, real hill heights from US survey data, a freeway junction, the concrete river, a pier and an oil field, plus a shelled city hall, railway station, observatory, cinema and diner. It is LA-like, not a street-by-street copy: distances are squeezed and tall buildings are cut down so they don't hide units.

[![A street in the LA map](docs/la-street.jpg)](https://fishy-games.github.io/Generals/la.html#boulevard)

From high up, units turn into markers: blue rectangles for one side, red diamonds for the other. Click or tap one to see its name and a proposed weapon range. The units are placed to show the scale. They don't move or fight on this map yet. Use **Go to** to jump to a landmark. It is much bigger than the town map, so it takes longer to load.

### LA landmarks

Tap a picture to go there.

| | | |
|---|---|---|
| [![City hall](docs/city-hall.jpg)](https://fishy-games.github.io/Generals/la.html#city-hall)<br>**City hall**<br>[See it in 3D](https://fishy-games.github.io/Generals/la.html#city-hall) · [Record](assets/props/city-hall/prop.json) | [![Railway station](docs/union-station.jpg)](https://fishy-games.github.io/Generals/la.html#union-station)<br>**Railway station**<br>[See it in 3D](https://fishy-games.github.io/Generals/la.html#union-station) · [Record](assets/props/union-station/prop.json) | [![Observatory](docs/observatory.jpg)](https://fishy-games.github.io/Generals/la.html#observatory)<br>**Observatory**<br>[See it in 3D](https://fishy-games.github.io/Generals/la.html#observatory) · [Record](assets/props/observatory/prop.json) |
| [![Cinema](docs/movie-palace.jpg)](https://fishy-games.github.io/Generals/la.html#movie-palace)<br>**Cinema**<br>[See it in 3D](https://fishy-games.github.io/Generals/la.html#movie-palace) · [Record](assets/props/movie-palace/prop.json) | [![Diner](docs/diner.jpg)](https://fishy-games.github.io/Generals/la.html#diner)<br>**Diner**<br>[See it in 3D](https://fishy-games.github.io/Generals/la.html#diner) · [Record](assets/props/diner/prop.json) | |

These five were made with an AI generator, and are original designs, not copies of the real ones. The other buildings are built in code.

## The town map

[![The main street](docs/map-street.jpg)](https://fishy-games.github.io/Generals/map.html)

A small war-torn town on a dry coast, from the command view down to standing in the street. It has 19 buildings, some whole and some shelled or collapsed, with a checkpoint, a barricade, craters, trees, grass and street clutter. Use **Go to** in the corner to jump to a place.

[![The town from above](docs/map-town.jpg)](https://fishy-games.github.io/Generals/map.html#town)

It needs a decent graphics card at full detail. Phones get a lighter version by themselves, and adding `?low` to the address gives you the same one.

### Town landmarks

Tap a picture to go there.

| | | |
|---|---|---|
| [![Burnt bus](docs/burnt-bus.jpg)](https://fishy-games.github.io/Generals/map.html#burnt-bus)<br>**Burnt bus**<br>[See it in 3D](https://fishy-games.github.io/Generals/map.html#burnt-bus) · [Record](assets/props/burnt-bus/prop.json) | [![Burnt car](docs/burnt-car.jpg)](https://fishy-games.github.io/Generals/map.html#burnt-car)<br>**Burnt car**<br>[See it in 3D](https://fishy-games.github.io/Generals/map.html#burnt-car) · [Record](assets/props/burnt-car/prop.json) | [![Market stall](docs/market-stall.jpg)](https://fishy-games.github.io/Generals/map.html#market-stall)<br>**Market stall**<br>[See it in 3D](https://fishy-games.github.io/Generals/map.html#market-stall) · [Record](assets/props/market-stall/prop.json) |
| [![Stone well](docs/stone-well.jpg)](https://fishy-games.github.io/Generals/map.html#stone-well)<br>**Stone well**<br>[See it in 3D](https://fishy-games.github.io/Generals/map.html#stone-well) · [Record](assets/props/stone-well/prop.json) | [![Rubble heap](docs/rubble-heap.jpg)](https://fishy-games.github.io/Generals/map.html#rubble-heap)<br>**Rubble heap**<br>[See it in 3D](https://fishy-games.github.io/Generals/map.html#rubble-heap) · [Record](assets/props/rubble-heap/prop.json) | [![Fallen water tower](docs/water-tower.jpg)](https://fishy-games.github.io/Generals/map.html#water-tower)<br>**Fallen water tower**<br>[See it in 3D](https://fishy-games.github.io/Generals/map.html#water-tower) · [Record](assets/props/water-tower/prop.json) |
| [![Shelled house](docs/shelled-house.jpg)](https://fishy-games.github.io/Generals/map.html#shelled-house)<br>**Shelled house**<br>[See it in 3D](https://fishy-games.github.io/Generals/map.html#shelled-house) · [Record](assets/props/shelled-house/prop.json) | [![Collapsed house](docs/collapsed-house.jpg)](https://fishy-games.github.io/Generals/map.html#collapsed-house)<br>**Collapsed house**<br>[See it in 3D](https://fishy-games.github.io/Generals/map.html#collapsed-house) · [Record](assets/props/collapsed-house/prop.json) |[![Petrol station](docs/petrol-station.jpg)](https://fishy-games.github.io/Generals/map.html#petrol-station)<br>**Petrol station**<br>[See it in 3D](https://fishy-games.github.io/Generals/map.html#petrol-station) · [Record](assets/props/petrol-station/prop.json) |

These nine, and the truck wreck and ruined wall, were made with an AI generator. The town's other buildings are built in code. Ground, plants and clutter use free CC0 textures and models.

**[CATALOGUE.md](CATALOGUE.md) lists everything we already have to build with. Look there before bringing in anything new.** **[ASSETS.md](ASSETS.md) lists every outside asset, where it came from and what its licence allows.**

## The buildings

Tap a picture to open it in 3D. All of them are built. Command centre, supply centre, power plant, barracks, war factory, heliport, airfield, repair bay, base radar and research centre work in the battle. The others wait for their turn.

<!-- buildings: npm run sources writes this table from the unit files. Don't edit it here -->

| | USA | Russia |
|---|---|---|
| Command centre. You start with it, and it makes engineers | [![Command Centre](assets/usa/usa-command-centre/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-command-centre)<br>**Command Centre**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-command-centre) · [Rules](assets/usa/usa-command-centre/RULES.md) · [Pictures](assets/usa/usa-command-centre) | [![Command Centre](assets/russia/russia-command-centre/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-command-centre)<br>**Command Centre**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-command-centre) · [Rules](assets/russia/russia-command-centre/RULES.md) · [Pictures](assets/russia/russia-command-centre) |
| Power plant. Powers the base | [![Power Plant](assets/usa/usa-power-plant/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-power-plant)<br>**Power Plant**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-power-plant) · [Rules](assets/usa/usa-power-plant/RULES.md) · [Pictures](assets/usa/usa-power-plant) | [![Power Plant](assets/russia/russia-power-plant/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-power-plant)<br>**Power Plant**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-power-plant) · [Rules](assets/russia/russia-power-plant/RULES.md) · [Pictures](assets/russia/russia-power-plant) |
| Barracks. Makes soldiers | [![Barracks](assets/usa/usa-barracks/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-barracks)<br>**Barracks**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-barracks) · [Rules](assets/usa/usa-barracks/RULES.md) · [Pictures](assets/usa/usa-barracks) | [![Barracks](assets/russia/russia-barracks/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-barracks)<br>**Barracks**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-barracks) · [Rules](assets/russia/russia-barracks/RULES.md) · [Pictures](assets/russia/russia-barracks) |
| War factory. Makes tanks and other vehicles | [![War Factory](assets/usa/usa-war-factory/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-war-factory)<br>**War Factory**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-war-factory) · [Rules](assets/usa/usa-war-factory/RULES.md) · [Pictures](assets/usa/usa-war-factory) | [![War Factory](assets/russia/russia-war-factory/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-war-factory)<br>**War Factory**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-war-factory) · [Rules](assets/russia/russia-war-factory/RULES.md) · [Pictures](assets/russia/russia-war-factory) |
| Supply centre. Brings in supplies | [![Supply Centre](assets/usa/usa-supply-centre/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-supply-centre)<br>**Supply Centre**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-supply-centre) · [Rules](assets/usa/usa-supply-centre/RULES.md) · [Pictures](assets/usa/usa-supply-centre) | [![Supply Centre](assets/russia/russia-supply-centre/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-supply-centre)<br>**Supply Centre**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-supply-centre) · [Rules](assets/russia/russia-supply-centre/RULES.md) · [Pictures](assets/russia/russia-supply-centre) |
| Heliport. Makes, rearms and repairs helicopters | [![Heliport](assets/usa/usa-heliport/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-heliport)<br>**Heliport**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-heliport) · [Rules](assets/usa/usa-heliport/RULES.md) · [Pictures](assets/usa/usa-heliport) | [![Heliport](assets/russia/russia-heliport/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-heliport)<br>**Heliport**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-heliport) · [Rules](assets/russia/russia-heliport/RULES.md) · [Pictures](assets/russia/russia-heliport) |
| Airfield. Makes, keeps, rearms and repairs planes. Grows from 1 hangar to 4, then a big hall | [![Airfield](assets/usa/usa-airfield/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-airfield)<br>**Airfield**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-airfield) · [Rules](assets/usa/usa-airfield/RULES.md) · [Pictures](assets/usa/usa-airfield) | [![Airfield](assets/russia/russia-airfield/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-airfield)<br>**Airfield**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-airfield) · [Rules](assets/russia/russia-airfield/RULES.md) · [Pictures](assets/russia/russia-airfield) |
| Walls and gate. Pieces that join up | [![Walls and Gate](assets/usa/usa-walls/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-walls)<br>**Walls and Gate**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-walls) · [Rules](assets/usa/usa-walls/RULES.md) · [Pictures](assets/usa/usa-walls) | [![Walls and Gate](assets/russia/russia-walls/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-walls)<br>**Walls and Gate**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-walls) · [Rules](assets/russia/russia-walls/RULES.md) · [Pictures](assets/russia/russia-walls) |
| Tank traps. Stop vehicles and let soldiers through | [![Tank Traps](assets/usa/usa-tank-traps/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-tank-traps)<br>**Tank Traps**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-tank-traps) · [Rules](assets/usa/usa-tank-traps/RULES.md) · [Pictures](assets/usa/usa-tank-traps) | [![Tank Traps](assets/russia/russia-tank-traps/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-tank-traps)<br>**Tank Traps**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-tank-traps) · [Rules](assets/russia/russia-tank-traps/RULES.md) · [Pictures](assets/russia/russia-tank-traps) |
| Air defence site. Only hits aircraft | [![Patriot Site](assets/usa/usa-air-defence-site/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-air-defence-site)<br>**Patriot Site**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-air-defence-site) · [Rules](assets/usa/usa-air-defence-site/RULES.md) · [Pictures](assets/usa/usa-air-defence-site) | [![S-400 Site](assets/russia/russia-air-defence-site/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-air-defence-site)<br>**S-400 Site**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-air-defence-site) · [Rules](assets/russia/russia-air-defence-site/RULES.md) · [Pictures](assets/russia/russia-air-defence-site) |
| Hospital. Heals soldiers and refills squads that lost men | [![Field Hospital](assets/usa/usa-hospital/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-hospital)<br>**Field Hospital**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-hospital) · [Rules](assets/usa/usa-hospital/RULES.md) · [Pictures](assets/usa/usa-hospital) | [![Field Hospital](assets/russia/russia-hospital/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-hospital)<br>**Field Hospital**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-hospital) · [Rules](assets/russia/russia-hospital/RULES.md) · [Pictures](assets/russia/russia-hospital) |
| Watch tower. Sees far and warns of attacks | [![Watch Tower](assets/usa/usa-watch-tower/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-watch-tower)<br>**Watch Tower**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-watch-tower) · [Rules](assets/usa/usa-watch-tower/RULES.md) · [Pictures](assets/usa/usa-watch-tower) | [![Watch Tower](assets/russia/russia-watch-tower/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-watch-tower)<br>**Watch Tower**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-watch-tower) · [Rules](assets/russia/russia-watch-tower/RULES.md) · [Pictures](assets/russia/russia-watch-tower) |
| Bunker. One squad goes inside and shoots out | [![Bunker](assets/usa/usa-bunker/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-bunker)<br>**Bunker**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-bunker) · [Rules](assets/usa/usa-bunker/RULES.md) · [Pictures](assets/usa/usa-bunker) | [![Bunker](assets/russia/russia-bunker/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-bunker)<br>**Bunker**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-bunker) · [Rules](assets/russia/russia-bunker/RULES.md) · [Pictures](assets/russia/russia-bunker) |
| Machine gun nest. Heavy gun behind sandbags | [![Machine Gun Nest](assets/usa/usa-machine-gun-nest/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-machine-gun-nest)<br>**Machine Gun Nest**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-machine-gun-nest) · [Rules](assets/usa/usa-machine-gun-nest/RULES.md) · [Pictures](assets/usa/usa-machine-gun-nest) | [![Machine Gun Nest](assets/russia/russia-machine-gun-nest/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-machine-gun-nest)<br>**Machine Gun Nest**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-machine-gun-nest) · [Rules](assets/russia/russia-machine-gun-nest/RULES.md) · [Pictures](assets/russia/russia-machine-gun-nest) |
| Repair bay. Repairs vehicles | [![Repair Bay](assets/usa/usa-repair-bay/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-repair-bay)<br>**Repair Bay**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-repair-bay) · [Rules](assets/usa/usa-repair-bay/RULES.md) · [Pictures](assets/usa/usa-repair-bay) | [![Repair Bay](assets/russia/russia-repair-bay/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-repair-bay)<br>**Repair Bay**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-repair-bay) · [Rules](assets/russia/russia-repair-bay/RULES.md) · [Pictures](assets/russia/russia-repair-bay) |
| Base radar. Sends up a spy drone | [![Base Radar](assets/usa/usa-base-radar/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-base-radar)<br>**Base Radar**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-base-radar) · [Rules](assets/usa/usa-base-radar/RULES.md) · [Pictures](assets/usa/usa-base-radar) | [![Base Radar](assets/russia/russia-base-radar/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-base-radar)<br>**Base Radar**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-base-radar) · [Rules](assets/russia/russia-base-radar/RULES.md) · [Pictures](assets/russia/russia-base-radar) |
| Research centre. Better armour and better fences | [![Research Centre](assets/usa/usa-research-centre/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-research-centre)<br>**Research Centre**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-research-centre) · [Rules](assets/usa/usa-research-centre/RULES.md) · [Pictures](assets/usa/usa-research-centre) | [![Research Centre](assets/russia/russia-research-centre/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-research-centre)<br>**Research Centre**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-research-centre) · [Rules](assets/russia/russia-research-centre/RULES.md) · [Pictures](assets/russia/russia-research-centre) |

<!-- end of buildings -->

## Out on the map

These belong to neither side.

<!-- map places: npm run sources writes this table from the unit files. Don't edit it here -->

| Supply point. Holds the supplies trucks fetch | Oil derrick. Pumps oil for whoever holds it |
|---|---|
| [![Supply Point](assets/neutral/supply-point/thumb.jpg)](https://fishy-games.github.io/Generals/#supply-point)<br>**Supply Point**<br>[See it in 3D](https://fishy-games.github.io/Generals/#supply-point) · [Rules](assets/neutral/supply-point/RULES.md) · [Pictures](assets/neutral/supply-point) | [![Oil Derrick](assets/neutral/oil-derrick/thumb.jpg)](https://fishy-games.github.io/Generals/#oil-derrick)<br>**Oil Derrick**<br>[See it in 3D](https://fishy-games.github.io/Generals/#oil-derrick) · [Rules](assets/neutral/oil-derrick/RULES.md) · [Pictures](assets/neutral/oil-derrick) |

<!-- end of map places -->

## The units

<!-- units: npm run sources writes this table from the unit files. Don't edit it here -->

| | USA | Russia |
|---|---|---|
| Main battle tank | [![M1A2 Abrams](assets/usa/m1a2-abrams/thumb.jpg)](https://fishy-games.github.io/Generals/#m1a2-abrams)<br>**M1A2 Abrams**<br>[See it in 3D](https://fishy-games.github.io/Generals/#m1a2-abrams) · [Rules](assets/usa/m1a2-abrams/RULES.md) · [Pictures](assets/usa/m1a2-abrams) | [![T-90M](assets/russia/t-90m/thumb.jpg)](https://fishy-games.github.io/Generals/#t-90m)<br>**T-90M**<br>[See it in 3D](https://fishy-games.github.io/Generals/#t-90m) · [Rules](assets/russia/t-90m/RULES.md) · [Pictures](assets/russia/t-90m) |
| Troop carrier, takes 6 | [![M2A3 Bradley](assets/usa/m2-bradley/thumb.jpg)](https://fishy-games.github.io/Generals/#m2-bradley)<br>**M2A3 Bradley**<br>[See it in 3D](https://fishy-games.github.io/Generals/#m2-bradley) · [Rules](assets/usa/m2-bradley/RULES.md) · [Pictures](assets/usa/m2-bradley) | [![BMP-3](assets/russia/bmp-3/thumb.jpg)](https://fishy-games.github.io/Generals/#bmp-3)<br>**BMP-3**<br>[See it in 3D](https://fishy-games.github.io/Generals/#bmp-3) · [Rules](assets/russia/bmp-3/RULES.md) · [Pictures](assets/russia/bmp-3) |
| Anti-air vehicle | [![Stryker SHORAD](assets/usa/stryker-shorad/thumb.jpg)](https://fishy-games.github.io/Generals/#stryker-shorad)<br>**Stryker SHORAD**<br>[See it in 3D](https://fishy-games.github.io/Generals/#stryker-shorad) · [Rules](assets/usa/stryker-shorad/RULES.md) · [Pictures](assets/usa/stryker-shorad) | [![Pantsir-S1](assets/russia/pantsir-s1/thumb.jpg)](https://fishy-games.github.io/Generals/#pantsir-s1)<br>**Pantsir-S1**<br>[See it in 3D](https://fishy-games.github.io/Generals/#pantsir-s1) · [Rules](assets/russia/pantsir-s1/RULES.md) · [Pictures](assets/russia/pantsir-s1) |
| Fast scout | [![Desert Patrol Vehicle](assets/usa/dpv-buggy/thumb.jpg)](https://fishy-games.github.io/Generals/#dpv-buggy)<br>**Desert Patrol Vehicle**<br>[See it in 3D](https://fishy-games.github.io/Generals/#dpv-buggy) · [Rules](assets/usa/dpv-buggy/RULES.md) · [Pictures](assets/usa/dpv-buggy) | [![Chaborz M-3](assets/russia/chaborz-m3/thumb.jpg)](https://fishy-games.github.io/Generals/#chaborz-m3)<br>**Chaborz M-3**<br>[See it in 3D](https://fishy-games.github.io/Generals/#chaborz-m3) · [Rules](assets/russia/chaborz-m3/RULES.md) · [Pictures](assets/russia/chaborz-m3) |
| Supply truck | [![HEMTT Supply Truck](assets/usa/hemtt/thumb.jpg)](https://fishy-games.github.io/Generals/#hemtt)<br>**HEMTT Supply Truck**<br>[See it in 3D](https://fishy-games.github.io/Generals/#hemtt) · [Rules](assets/usa/hemtt/RULES.md) · [Pictures](assets/usa/hemtt) | [![KamAZ Supply Truck](assets/russia/kamaz-6350/thumb.jpg)](https://fishy-games.github.io/Generals/#kamaz-6350)<br>**KamAZ Supply Truck**<br>[See it in 3D](https://fishy-games.github.io/Generals/#kamaz-6350) · [Rules](assets/russia/kamaz-6350/RULES.md) · [Pictures](assets/russia/kamaz-6350) |
| Ambulance | [![M997 Ambulance](assets/usa/m997-humvee/thumb.jpg)](https://fishy-games.github.io/Generals/#m997-humvee)<br>**M997 Ambulance**<br>[See it in 3D](https://fishy-games.github.io/Generals/#m997-humvee) · [Rules](assets/usa/m997-humvee/RULES.md) · [Pictures](assets/usa/m997-humvee) | [![BMM-80 Simfoniya](assets/russia/bmm-80/thumb.jpg)](https://fishy-games.github.io/Generals/#bmm-80)<br>**BMM-80 Simfoniya**<br>[See it in 3D](https://fishy-games.github.io/Generals/#bmm-80) · [Rules](assets/russia/bmm-80/RULES.md) · [Pictures](assets/russia/bmm-80) |
| Mobile command post. Unpacks once into a command centre | [![Mobile Command Post](assets/usa/usa-command-post/thumb.jpg)](https://fishy-games.github.io/Generals/#usa-command-post)<br>**Mobile Command Post**<br>[See it in 3D](https://fishy-games.github.io/Generals/#usa-command-post) · [Rules](assets/usa/usa-command-post/RULES.md) · [Pictures](assets/usa/usa-command-post) | [![Mobile Command Post](assets/russia/russia-command-post/thumb.jpg)](https://fishy-games.github.io/Generals/#russia-command-post)<br>**Mobile Command Post**<br>[See it in 3D](https://fishy-games.github.io/Generals/#russia-command-post) · [Rules](assets/russia/russia-command-post/RULES.md) · [Pictures](assets/russia/russia-command-post) |
| Attack helicopter | [![AH-64E Apache](assets/usa/ah-64-apache/thumb.jpg)](https://fishy-games.github.io/Generals/#ah-64-apache)<br>**AH-64E Apache**<br>[See it in 3D](https://fishy-games.github.io/Generals/#ah-64-apache) · [Rules](assets/usa/ah-64-apache/RULES.md) · [Pictures](assets/usa/ah-64-apache) | [![Ka-52 Alligator](assets/russia/ka-52/thumb.jpg)](https://fishy-games.github.io/Generals/#ka-52)<br>**Ka-52 Alligator**<br>[See it in 3D](https://fishy-games.github.io/Generals/#ka-52) · [Rules](assets/russia/ka-52/RULES.md) · [Pictures](assets/russia/ka-52) |
| Fast insertion helicopter | [![MH-6M Little Bird](assets/usa/mh-6-little-bird/thumb.jpg)](https://fishy-games.github.io/Generals/#mh-6-little-bird)<br>**MH-6M Little Bird**<br>[See it in 3D](https://fishy-games.github.io/Generals/#mh-6-little-bird) · [Rules](assets/usa/mh-6-little-bird/RULES.md) · [Pictures](assets/usa/mh-6-little-bird) | [![Ka-226T](assets/russia/ka-226t/thumb.jpg)](https://fishy-games.github.io/Generals/#ka-226t)<br>**Ka-226T**<br>[See it in 3D](https://fishy-games.github.io/Generals/#ka-226t) · [Rules](assets/russia/ka-226t/RULES.md) · [Pictures](assets/russia/ka-226t) |
| Transport helicopter | [![UH-60M Black Hawk](assets/usa/uh-60-black-hawk/thumb.jpg)](https://fishy-games.github.io/Generals/#uh-60-black-hawk)<br>**UH-60M Black Hawk**<br>[See it in 3D](https://fishy-games.github.io/Generals/#uh-60-black-hawk) · [Rules](assets/usa/uh-60-black-hawk/RULES.md) · [Pictures](assets/usa/uh-60-black-hawk) | [![Mi-8](assets/russia/mi-8/thumb.jpg)](https://fishy-games.github.io/Generals/#mi-8)<br>**Mi-8**<br>[See it in 3D](https://fishy-games.github.io/Generals/#mi-8) · [Rules](assets/russia/mi-8/RULES.md) · [Pictures](assets/russia/mi-8) |
| Heavy transport helicopter | [![CH-47 Chinook](assets/usa/ch-47-chinook/thumb.jpg)](https://fishy-games.github.io/Generals/#ch-47-chinook)<br>**CH-47 Chinook**<br>[See it in 3D](https://fishy-games.github.io/Generals/#ch-47-chinook) · [Rules](assets/usa/ch-47-chinook/RULES.md) · [Pictures](assets/usa/ch-47-chinook) | [![Mi-26](assets/russia/mi-26/thumb.jpg)](https://fishy-games.github.io/Generals/#mi-26)<br>**Mi-26**<br>[See it in 3D](https://fishy-games.github.io/Generals/#mi-26) · [Rules](assets/russia/mi-26/RULES.md) · [Pictures](assets/russia/mi-26) |
| Fighter jet | [![F-22A Raptor](assets/usa/f-22-raptor/thumb.jpg)](https://fishy-games.github.io/Generals/#f-22-raptor)<br>**F-22A Raptor**<br>[See it in 3D](https://fishy-games.github.io/Generals/#f-22-raptor) · [Rules](assets/usa/f-22-raptor/RULES.md) · [Pictures](assets/usa/f-22-raptor) | [![Su-57](assets/russia/su-57/thumb.jpg)](https://fishy-games.github.io/Generals/#su-57)<br>**Su-57**<br>[See it in 3D](https://fishy-games.github.io/Generals/#su-57) · [Rules](assets/russia/su-57/RULES.md) · [Pictures](assets/russia/su-57) |
| Giant, needs the big hall | [![AC-130 Ghostrider](assets/usa/ac-130/thumb.jpg)](https://fishy-games.github.io/Generals/#ac-130)<br>**AC-130 Ghostrider**<br>[See it in 3D](https://fishy-games.github.io/Generals/#ac-130) · [Rules](assets/usa/ac-130/RULES.md) · [Pictures](assets/usa/ac-130) | [![Tu-95](assets/russia/tu-95/thumb.jpg)](https://fishy-games.github.io/Generals/#tu-95)<br>**Tu-95**<br>[See it in 3D](https://fishy-games.github.io/Generals/#tu-95) · [Rules](assets/russia/tu-95/RULES.md) · [Pictures](assets/russia/tu-95) |
| Spy drone | [![MQ-9 Reaper](assets/usa/mq-9-reaper/thumb.jpg)](https://fishy-games.github.io/Generals/#mq-9-reaper)<br>**MQ-9 Reaper**<br>[See it in 3D](https://fishy-games.github.io/Generals/#mq-9-reaper) · [Rules](assets/usa/mq-9-reaper/RULES.md) · [Pictures](assets/usa/mq-9-reaper) | [![Orion](assets/russia/orion/thumb.jpg)](https://fishy-games.github.io/Generals/#orion)<br>**Orion**<br>[See it in 3D](https://fishy-games.github.io/Generals/#orion) · [Rules](assets/russia/orion/RULES.md) · [Pictures](assets/russia/orion) |
| Rifle squad, 5 men | [![Army Ranger](assets/usa/army-ranger/thumb.jpg)](https://fishy-games.github.io/Generals/#army-ranger)<br>**Army Ranger**<br>[See it in 3D](https://fishy-games.github.io/Generals/#army-ranger) · [Rules](assets/usa/army-ranger/RULES.md) · [Pictures](assets/usa/army-ranger) | [![Motor Rifleman](assets/russia/motor-rifleman/thumb.jpg)](https://fishy-games.github.io/Generals/#motor-rifleman)<br>**Motor Rifleman**<br>[See it in 3D](https://fishy-games.github.io/Generals/#motor-rifleman) · [Rules](assets/russia/motor-rifleman/RULES.md) · [Pictures](assets/russia/motor-rifleman) |
| Machine gun team, 3 men | [![M249 Machine Gun Team](assets/usa/m249-team/thumb.jpg)](https://fishy-games.github.io/Generals/#m249-team)<br>**M249 Machine Gun Team**<br>[See it in 3D](https://fishy-games.github.io/Generals/#m249-team) · [Rules](assets/usa/m249-team/RULES.md) · [Pictures](assets/usa/m249-team) | [![PKP Machine Gun Team](assets/russia/pkp-team/thumb.jpg)](https://fishy-games.github.io/Generals/#pkp-team)<br>**PKP Machine Gun Team**<br>[See it in 3D](https://fishy-games.github.io/Generals/#pkp-team) · [Rules](assets/russia/pkp-team/RULES.md) · [Pictures](assets/russia/pkp-team) |
| Anti-tank team, 3 men | [![Javelin Team](assets/usa/javelin-team/thumb.jpg)](https://fishy-games.github.io/Generals/#javelin-team)<br>**Javelin Team**<br>[See it in 3D](https://fishy-games.github.io/Generals/#javelin-team) · [Rules](assets/usa/javelin-team/RULES.md) · [Pictures](assets/usa/javelin-team) | [![Kornet Team](assets/russia/kornet-team/thumb.jpg)](https://fishy-games.github.io/Generals/#kornet-team)<br>**Kornet Team**<br>[See it in 3D](https://fishy-games.github.io/Generals/#kornet-team) · [Rules](assets/russia/kornet-team/RULES.md) · [Pictures](assets/russia/kornet-team) |
| Sniper, 1 man | [![Sniper](assets/usa/sniper/thumb.jpg)](https://fishy-games.github.io/Generals/#sniper)<br>**Sniper**<br>[See it in 3D](https://fishy-games.github.io/Generals/#sniper) · [Rules](assets/usa/sniper/RULES.md) · [Pictures](assets/usa/sniper) | [![SVDM Sniper](assets/russia/svdm-sniper/thumb.jpg)](https://fishy-games.github.io/Generals/#svdm-sniper)<br>**SVDM Sniper**<br>[See it in 3D](https://fishy-games.github.io/Generals/#svdm-sniper) · [Rules](assets/russia/svdm-sniper/RULES.md) · [Pictures](assets/russia/svdm-sniper) |
| Engineers, 3 men | [![Combat Engineer](assets/usa/combat-engineer/thumb.jpg)](https://fishy-games.github.io/Generals/#combat-engineer)<br>**Combat Engineer**<br>[See it in 3D](https://fishy-games.github.io/Generals/#combat-engineer) · [Rules](assets/usa/combat-engineer/RULES.md) · [Pictures](assets/usa/combat-engineer) | [![Sapper](assets/russia/sapper/thumb.jpg)](https://fishy-games.github.io/Generals/#sapper)<br>**Sapper**<br>[See it in 3D](https://fishy-games.github.io/Generals/#sapper) · [Rules](assets/russia/sapper/RULES.md) · [Pictures](assets/russia/sapper) |
| Medics, 2 men | [![Combat Medic](assets/usa/combat-medic/thumb.jpg)](https://fishy-games.github.io/Generals/#combat-medic)<br>**Combat Medic**<br>[See it in 3D](https://fishy-games.github.io/Generals/#combat-medic) · [Rules](assets/usa/combat-medic/RULES.md) · [Pictures](assets/usa/combat-medic) | [![Field Medic](assets/russia/field-medic/thumb.jpg)](https://fishy-games.github.io/Generals/#field-medic)<br>**Field Medic**<br>[See it in 3D](https://fishy-games.github.io/Generals/#field-medic) · [Rules](assets/russia/field-medic/RULES.md) · [Pictures](assets/russia/field-medic) |

<!-- end of units -->

## Joining in

**Want to build something? Pick an [issue](https://github.com/Fishy-Games/Generals/issues).** Each one is a single idea or job, and there is no deadline. [TODO.md](TODO.md) says how to finish it to the same standard. Got an idea? [Open an issue](https://github.com/Fishy-Games/Generals/issues/new/choose) for it.

Read [AGENTS.md](AGENTS.md) first. It holds the shared rules for quality, scale, colour, controls, files and pull requests. Each unit also has its own `RULES.md` beside it, covering how that unit behaves. Most AI coding tools pick it up by themselves; if yours doesn't, start with: "Read AGENTS.md and follow it."

## Run it yourself

    npm start

Open http://localhost:8080 for the game, http://localhost:8080/#m1a2-abrams for the units, http://localhost:8080/river.html for the Dry River map, http://localhost:8080/la.html for the LA map, or http://localhost:8080/map.html for the town map. three.js loads from jsDelivr, so you need to be online.

In the unit viewer:

| Input | Action |
|---|---|
| Scroll or pinch | Zoom from command view to first person |
| Drag | Look around the unit, or aim in first person |
| Arrow keys, + and - | Same, from the keyboard |

On the map pages:

| Input | Action |
|---|---|
| Scroll or pinch | Zoom from command view to the street |
| Drag | Move across the map. Down in the street, look around |
| Right-drag, or Q and E | Turn the view |
| W A S D or arrow keys | Travel |
| Click or tap a marker (LA map, from high up) | Show the unit's name and proposed weapon range |

## Take the units into a game engine

    npm install
    npm run export -- m1a2-abrams

This works for every unit and building. It writes the model as a `.glb` that Godot, Unity, Unreal and Blender can open. See [godot/README.md](godot/README.md).
