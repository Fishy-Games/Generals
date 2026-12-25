# What we already have

Look here **before** bringing in or generating anything new. **Don't edit this file:** it is written by `npm run sources`, and its picture sheets by `npm run pictures`. Where each outside asset came from, and its licence, is in [ASSETS.md](ASSETS.md).

## Buildings and landmarks made from model files

One model each, ready to place again anywhere on the map with a line in `core/map/land.js`.

|  | Piece | Size | Triangles | Used in |
|---|---|---|---|---|
| <img src="docs/city-hall.jpg" width="160">  | Shelled city hall<br>`city-hall` | 44.8 × 43.9 × 38.3 m | 20,000 | [the LA map](https://fishy-games.github.io/Generals/la.html#city-hall) |
| <img src="docs/collapsed-house.jpg" width="160">  | Collapsed house<br>`collapsed-house` | 10.5 × 10.4 × 4.3 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#collapsed-house), [the Dry River map](https://fishy-games.github.io/Generals/river.html) |
| <img src="docs/diner.jpg" width="160">  | Abandoned roadside diner<br>`diner` | 14.0 × 12.8 × 11.3 m | 20,000 | [the LA map](https://fishy-games.github.io/Generals/la.html#diner) |
| <img src="docs/movie-palace.jpg" width="160">  | Abandoned movie palace<br>`movie-palace` | 18.8 × 48.0 × 19.4 m | 20,000 | [the LA map](https://fishy-games.github.io/Generals/la.html#movie-palace) |
| <img src="docs/observatory.jpg" width="160">  | Shelled observatory<br>`observatory` | 47.0 × 22.6 × 24.1 m | 20,000 | [the LA map](https://fishy-games.github.io/Generals/la.html#observatory) |
| <img src="docs/petrol-station.jpg" width="160">  | Shelled petrol station<br>`petrol-station` | 10.7 × 12.5 × 5.0 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#petrol-station), [the Dry River map](https://fishy-games.github.io/Generals/river.html) |
| <img src="docs/shelled-house.jpg" width="160">  | Shelled two storey house<br>`shelled-house` | 8.1 × 9.0 × 7.3 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#shelled-house), [the Dry River map](https://fishy-games.github.io/Generals/river.html) |
| <img src="docs/union-station.jpg" width="160">  | Shelled railway station<br>`union-station` | 68.0 × 22.0 × 30.3 m | 20,000 | [the LA map](https://fishy-games.github.io/Generals/la.html#union-station) |
| <img src="docs/army-lorry.jpg" width="160">  | Abandoned army lorry<br>`army-lorry` | 6.6 × 2.5 × 3.3 m | 20,000 | [the Dry River map](https://fishy-games.github.io/Generals/river.html) |
| <img src="docs/burnt-bus.jpg" width="160">  | Burnt-out city bus<br>`burnt-bus` | 9.5 × 3.0 × 3.1 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#burnt-bus), [the Dry River map](https://fishy-games.github.io/Generals/river.html) |
| <img src="docs/burnt-car.jpg" width="160">  | Burnt-out saloon car<br>`burnt-car` | 4.5 × 1.8 × 1.8 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#burnt-car), [the Dry River map](https://fishy-games.github.io/Generals/river.html) |
| <img src="docs/burnt-tanker.jpg" width="160">  | Burnt-out fuel tanker<br>`burnt-tanker` | 7.6 × 3.0 × 3.6 m | 20,000 | [the Dry River map](https://fishy-games.github.io/Generals/river.html) |
| <img src="docs/estate-car.jpg" width="160">  | Abandoned estate car<br>`estate-car` | 4.6 × 2.0 × 1.7 m | 20,000 | [the Dry River map](https://fishy-games.github.io/Generals/river.html) |
| <img src="docs/farm-tractor.jpg" width="160">  | Old farm tractor<br>`farm-tractor` | 3.6 × 2.5 × 2.9 m | 20,000 | [the Dry River map](https://fishy-games.github.io/Generals/river.html) |
| <img src="docs/market-stall.jpg" width="160">  | Wrecked market stall<br>`market-stall` | 3.2 × 2.3 × 2.9 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#market-stall) |
| <img src="docs/off-roader.jpg" width="160">  | Abandoned off-roader<br>`off-roader` | 4.0 × 2.1 × 2.3 m | 20,000 | [the Dry River map](https://fishy-games.github.io/Generals/river.html) |
| <img src="docs/old-saloon.jpg" width="160">  | Abandoned saloon car<br>`old-saloon` | 4.4 × 2.0 × 1.6 m | 20,000 | [the Dry River map](https://fishy-games.github.io/Generals/river.html) |
| <img src="docs/rubble-heap.jpg" width="160">  | Heap of demolition rubble<br>`rubble-heap` | 6.0 × 5.7 × 2.4 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#rubble-heap) |
|  | Ruined wall corner<br>`ruined-wall` | 2.1 × 2.2 × 2.3 m | 20,000 | the unit viewer |
| <img src="docs/stone-well.jpg" width="160">  | Old village well<br>`stone-well` | 2.1 × 2.0 × 2.9 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#stone-well) |
| <img src="docs/truck-wreck.jpg" width="160">  | Burnt-out pickup truck<br>`truck-wreck` | 5.2 × 2.0 × 2.0 m | 20,000 | [the Dry River map](https://fishy-games.github.io/Generals/river.html), the unit viewer |
| <img src="docs/water-tower.jpg" width="160">  | Toppled water tower<br>`water-tower` | 3.4 × 10.0 × 3.9 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#water-tower), [the Dry River map](https://fishy-games.github.io/Generals/river.html) |

## Town buildings built in code

In `core/map/buildings-types.js`. Each comes in three states: normal, damaged and ruined.

| Type | On the map now |
|---|---|
| Houses | 7: normal, ruined, damaged |
| Shop with shutters | 2: damaged, ruined |
| Block of flats | 2: ruined, damaged |
| Garage | 1: normal |
| Warehouse | 1: damaged |
| School | 1: ruined |
| Farmhouse | 1: damaged |
| Barn | 1: normal |

## Street pieces

![Every street piece, with its name and size](docs/catalogue/street.jpg)

**Modelled in code** (`core/map/clutter-shapes.js`): Sandbag, Concrete building block, Lump of broken concrete, Flat lump of broken plaster, Lump of broken brickwork, Broken piece of floor slab, Bent reinforcing bars, Wooden pallet, Corrugated iron sheet, Rusty corrugated iron sheet, Steel tank trap, Wooden power pole, Street lamp, Wooden fence panel, Loose plank, Steel post, Bare wheel rim.

**Farm pieces in code** (`core/map/river/farm.js`): Dry-stone wall (whole and low), post and wire fence, split-rail fence, board fence, roofing-sheet fence, steel field gate, round hay bale.

**From outside, free** (`assets/map/clutter/pieces.glb`): [Concrete road barrier](https://polyhaven.com/a/concrete_road_barrier), [Concrete road barrier 02](https://polyhaven.com/a/concrete_road_barrier_02), [Barrel 01](https://polyhaven.com/a/Barrel_01), [Barrel 02](https://polyhaven.com/a/Barrel_02), [Barrel 03](https://polyhaven.com/a/barrel_03), [Old tyre](https://polyhaven.com/a/old_tyre), [Wooden crate 01](https://polyhaven.com/a/wooden_crate_01), [Old military crate](https://polyhaven.com/a/old_military_crate), [Wooden military crate](https://polyhaven.com/a/wooden_military_crate), [Ammo box](https://polyhaven.com/a/ammo_box), [Metal jerrycan green](https://polyhaven.com/a/metal_jerrycan_green), [Cement bag](https://polyhaven.com/a/cement_bag), [Metal trash can](https://polyhaven.com/a/metal_trash_can), [Trashbag](https://polyhaven.com/a/trashbag), [Plastic monobloc chair 01](https://polyhaven.com/a/plastic_monobloc_chair_01), [Wooden ladder 02](https://polyhaven.com/a/wooden_ladder_02), [Cardboard box 01](https://polyhaven.com/a/cardboard_box_01), [Propane tank](https://polyhaven.com/a/propane_tank), [Plastic crate 02](https://polyhaven.com/a/plastic_crate_02), [Painted wooden table](https://polyhaven.com/a/painted_wooden_table), [Sofa 01](https://polyhaven.com/a/Sofa_01), [Electric stove](https://polyhaven.com/a/electric_stove), [Planter pot clay](https://polyhaven.com/a/planter_pot_clay).

Every one of these is already used on the map.

## Plants, trees and dead wood

![Every plant, with its name and size](docs/catalogue/plants.jpg)

In `assets/map/plants/`: [Island tree 02](https://polyhaven.com/a/island_tree_02), [Jacaranda tree](https://polyhaven.com/a/jacaranda_tree), [Pine sapling small](https://polyhaven.com/a/pine_sapling_small), [Wild rooibos bush](https://polyhaven.com/a/wild_rooibos_bush), [Searsia burchellii](https://polyhaven.com/a/searsia_burchellii), [Searsia lucida](https://polyhaven.com/a/searsia_lucida), [Grass medium 01](https://polyhaven.com/a/grass_medium_01), [Grass medium 02](https://polyhaven.com/a/grass_medium_02), [Shrub 03](https://polyhaven.com/a/shrub_03), [Nettle plant](https://polyhaven.com/a/nettle_plant), [Weed plant 02](https://polyhaven.com/a/weed_plant_02), [Shrub 04](https://polyhaven.com/a/shrub_04), [Dead tree trunk](https://polyhaven.com/a/dead_tree_trunk), [Dead tree trunk 02](https://polyhaven.com/a/dead_tree_trunk_02), [Dry branches medium 01](https://polyhaven.com/a/dry_branches_medium_01), [Tree stump 01](https://polyhaven.com/a/tree_stump_01). The olive, cypress and other trees on the map are made from these parts.

## Surfaces

![Every surface, with its name and where it is used](docs/catalogue/surfaces.jpg)

**Ground:** [Ground 073](https://ambientcg.com/view?id=Ground073), [Ground 103](https://ambientcg.com/view?id=Ground103), [Ground 062s](https://ambientcg.com/view?id=Ground062S), [Ground 108](https://ambientcg.com/view?id=Ground108), [Burned ground 01](https://polyhaven.com/a/burned_ground_01), [Rock face 03](https://polyhaven.com/a/rock_face_03), [Withered grass](https://polyhaven.com/a/withered_grass), [Dirt aerial 02](https://polyhaven.com/a/dirt_aerial_02), [Aerial ground rock](https://polyhaven.com/a/aerial_ground_rock).

**Walls, roofs and floors:** [Concrete wall 003](https://polyhaven.com/a/concrete_wall_003), [Damaged plaster](https://polyhaven.com/a/damaged_plaster), [Dirty concrete](https://polyhaven.com/a/dirty_concrete), [Painted plaster wall](https://polyhaven.com/a/painted_plaster_wall), [Brick wall 006](https://polyhaven.com/a/brick_wall_006), [Concrete block wall](https://polyhaven.com/a/concrete_block_wall), [Floor tiles 08](https://polyhaven.com/a/floor_tiles_08), [Gravel concrete](https://polyhaven.com/a/gravel_concrete), [Concrete debris](https://polyhaven.com/a/concrete_debris), [Clay roof tiles 02](https://polyhaven.com/a/clay_roof_tiles_02), [Worn corrugated iron](https://polyhaven.com/a/worn_corrugated_iron), [Rusty metal 04](https://polyhaven.com/a/rusty_metal_04), [Rusty metal shutter](https://polyhaven.com/a/rusty_metal_shutter), [Weathered planks](https://polyhaven.com/a/weathered_planks), [Distressed painted planks](https://polyhaven.com/a/distressed_painted_planks), [Concrete floor damaged 01](https://polyhaven.com/a/concrete_floor_damaged_01), [Old stone wall](https://polyhaven.com/a/old_stone_wall).

**On small pieces:** [Modular electricity poles](https://polyhaven.com/a/modular_electricity_poles), [Worn plaster wall](https://polyhaven.com/a/worn_plaster_wall), [Rubble](https://polyhaven.com/a/rubble), [Hessian 230](https://polyhaven.com/a/hessian_230), [Old planks 02](https://polyhaven.com/a/old_planks_02), [Rusty corrugated iron](https://polyhaven.com/a/rusty_corrugated_iron), [Worn corrugated iron](https://polyhaven.com/a/worn_corrugated_iron), [White sandstone bricks](https://polyhaven.com/a/white_sandstone_bricks), [Concrete wall 008](https://polyhaven.com/a/concrete_wall_008), [Rusty metal 04](https://polyhaven.com/a/rusty_metal_04), [Rough linen](https://polyhaven.com/a/rough_linen), [Cracked concrete](https://polyhaven.com/a/cracked_concrete), [Concrete debris](https://polyhaven.com/a/concrete_debris).

## Military base pieces built in code

In `core/base.js`, for buildings that players use. Call one by the name in the middle column.

| Piece | Name in code | What it is |
|---|---|---|
| Wall | `wall` | A wall L long with bolted panels on the outside. holes: openings. pitch: panel width. rows: heights of the level joints |
| Frame | `frame` | Frame round an opening |
| Door | `door` | One-piece steel door for people, shut, in its frame. Stands on y=0 |
| Bulkhead | `bulkhead` | Round-cornered wall lamp behind a wire guard |
| Window unit | `windowUnit` | Window with thick dark glass. bars: upright bars across it. shutter: armoured plate propped open above |
| Louvre | `louvre` | Slatted air vent |
| Stairs | `stairs` | Steel stairs that climb along +x from the origin. Returns the height gained |
| Railing | `railing` | Railing 1.1 m high along a list of floor points, with a middle rail and a kick plate |
| Ladder | `ladder` | Ladder standing out from a wall, with a safety cage from cage metres up |
| Basket wall | `basketWall` | Earth-filled wire baskets lined with cloth. n cells along x, centred. 1.37 m high and 1.06 m deep by default, as sold. lip also draws the inside of the cloth above the earth |
| Sandbags | `sandbags` | Sandbags laid like bricks along a path of [x,z] points, rows high |
| Blast wall | `blastWall` | Tall cast concrete wall unit with a wide foot, w along x |
| Bollard | `bollard` |  |
| Lattice | `lattice` | Three-sided lattice mast. s0,s1: width at the bottom and the top |
| Whip | `whip` |  |
| Dish | `dish` | Dish that faces +x, centred on the origin, with its feed on three struts |
| Radome | `radome` | Weather cover for a dish: a ball made of flat triangular panels with dark seams, cut flat at the bottom |
| Ac unit | `acUnit` | Air-conditioning unit, 1.1 x 0.95 x 0.8 m, standing on y=0. Grille on +z, fan on top |
| Generator | `generator` | Field generator 2.9 m long, 1.1 m wide, 1.6 m high on a skid. Control panel on +z |
| Floodlight | `floodlight` | Two floodlights on a pole, facing +x |
| Camo net | `camoNet` | Camouflage net: strips of cloth tied over cord, following f(u,v). mats: the cloth colours |
| Flag | `flag` | Flag streaming from a pole towards -x. bands(u,v) gives the colour at u along and v up |
| Crate | `crate` | Sheet: which surface sheet it gets on a building that uses core/surface.js. 1 is paint, 4 is canvas |
| Jerry can | `jerryCan` |  |
| Drum | `drum` |  |
| Barrel | `barrel` |  |
| Shelves | `shelves` | Open steel shelves along x with stores on them, backs at z=0 |
| Workbench | `workbench` |  |
| Tools | `tools` |  |
| Tyre | `tyre` |  |
| Striplight | `striplight` | Strip lamp under a ceiling, along x |
| Shelter | `shelter` |  |
| Beam | `beam` | Flat bar from a to c, w wide and d deep, its depth turned towards out |
| Cast | `cast` | Sloped cast wall block between two level outlines (same number of points), poured in lifts that leave level joints |
| Embrasure | `embrasure` | Observation slit in a thick stepped surround, on a wall |
| Fence panel | `fencePanel` | Cast fence panel with rows of raised diamonds, w along x |
| Tooth | `tooth` | Concrete pyramid that stops tanks |
| Turf | `turf` | Blades of dry grass on a bank of earth, following f(u,v) |
| Arch shed | `archShed` | Curved hospitalSheet steel shelter, r high, L long on x, open at both ends |
| Block | `block` | Light pieces for things there are many of: a plain box (12 triangles), a thin ring, a slatted grille |
| Ring | `ring` |  |
| Grille | `grille` |  |
| Fan blades | `fanBlades` | Cooling fan that turns about y, drawn round the origin |
| Fan housing | `fanHousing` | Round housing the fan turns in: open at the top under a wire guard, dark inside. Stands on y=0 |
| Stack | `stack` | Exhaust stack standing on y=0: flanged joints, sooty mouth and a cone-shaped rain cap on struts |
| Insulator | `insulator` | Porcelain post insulator on y=0 with a metal foot and head. Its head is at y=h |
| String | `string` | Row of glass or porcelain discs pulled between two points |
| Wire | `wire` | Hanging wire between two points, sag metres low in the middle |
| Pipe | `pipe` | Pipe through a list of points with round elbows, a flange pair at each end and one halfway along long runs |
| Valve wheel | `valveWheel` |  |
| Transformer | `transformer` | Conservator: the oil drum above the lid. Returns the tops of the tall and the short bushings, for the wires |
| Engine set | `engineSet` | K darkens it when it stands in a room. Returns the two points where the exhausts leave the turbochargers |
| Tank lying | `tankLying` | Round tank lying on two saddles, along x, its bottom .45 m up. Manhole, vent, level gauge and drain |
| Fuel bladder | `fuelBladder` | Folding fuel tank, filled, lying on its ground sheet. 4.27 m square and 1.17 m high by default, as issued |
| Bund | `bund` | Low bank of padded liner round a rectangle, half sizes a by c |
| Mesh fence | `meshFence` | See-through wire mesh fence, w long on x, centred, with a barbed top that leans to +z |
| Brickwork | `brickwork` | Brickwork on a wall frame: real bricks 250 x 88 mm in running bond, each its own shade, over a flat bed of mortar. holes as in wall() |
| Ribbed sheet | `ribbedSheet` | Sheet of ribbed roofing between four corners: from a to b along the ridge, down to d and c at the eaves. Ribs run down the slope |
| Ribbed wall | `ribbedWall` | Ribbed steel cladding on a wall, w along x from -w/2, h high from y=0. Joints every sheet metres |
| Seam roof | `seamRoof` | One slope of a metal roof running along z, from the eave [x,y] to the ridge [x,y], with raised seams and screwed laps |
| Wave roof | `waveRoof` | One slope of wavy sheet roofing, laid in overlapping rows from the eave [x,y] up to the ridge [x,y], along z |
| Bricks | `bricks` | Brickwork in running bond on a wall, w along x from -w/2, h high from y=0. Bricks stand d proud of the mortar behind them. ends: also draw the sides of each brick. holes as in wall() |
| Room | `room` | Inside of a room from x0 (back) to x1 (front), lined in two colours, darker further in where little daylight reaches |
| Bunk | `bunk` | Two-tier steel bunk, 1.98 m long on x, 0.84 m wide, 1.72 m high, standing on y=0. Pillow at the -x end |
| Lockers | `lockers` | Row of n steel lockers on a wall frame, 0.45 m wide each and 1.85 m high, standing on y=0, centred |
| Rifle rack | `rifleRack` | Rack of n rifles standing upright on a wall frame, 0.15 m apart, 1.15 m high, on y=0. wood: brown furniture and a curved magazine |
| Wall unit | `wallUnit` | Air conditioner that sits in a wall under a window, on a wall frame, centred. 1.05 m wide, 0.42 m high |
| Pull up frame | `pullUpFrame` | Pull-up frame along x: bays 1.5 m wide with bars at different heights, on y=0. The last bay has dip bars |
| Target | `target` | Man-shaped steel target on a post, facing +x, on y=0 |
| Duckboard | `duckboard` | Slatted wooden walkway along x, centred, w wide, on y=0 |
| Drape | `drape` | Cloth hung over a rail at y=0 along x: w wide, reaching a metres down in front and c behind |
| Cleaning bench | `cleaningBench` | Folding table with a rifle in parts, cleaning rods and rags, along x, 1.8 m long, on y=0, with a bench on each side |
| Pane window | `paneWindow` | Timber window with small panes and a little hinged vent, on a wall frame, centred. Sits in a reveal d deep under a cast lintel |
| Chimney | `chimney` | Square brick chimney h high from y=0 with a stepped cap and a metal rain hood |
| Log stack | `logStack` | Split logs stacked along x with their ends facing z, on y=0 |
| Guard booth | `guardBooth` | Small sentry box, 1.3 m square and 2.5 m high, open towards +x, on y=0 |
| Breach wall | `breachWall` | Concrete wall from an assault course: a window to climb through and a low hole to crawl through. 3.6 m on x, 2.3 m high |
| Wash trough | `washTrough` | Washing trough with taps along x, L long, on y=0 |
| Stove | `stove` | Cast-iron stove for heating with its pipe up to y=top, on y=0 |
| Dish lamp | `dishLamp` | Enamel lamp on a curved bracket, on a wall frame |
| Horn pole | `hornPole` | Timber pole with insulators, wires' stubs and two horn loudspeakers facing +x, h high, on y=0 |
| Plain | `plain` | Box with plain edges: 12 triangles instead of 44, for small or dark things nobody sees close up |
| Ribbed | `ribbed` | Ribbed metal cladding L long on a wall, same frame and holes as wall() |
| Fold | `fold` | One raised fold in a metal sheet: a face and two sloping sides |
| Factory brick | `factoryBrick` | Top(u) gives a sloping upper edge; the wall behind the bricks is then up to the caller |
| Steel window | `steelWindow` | Factory window made of steel bars, centred, with no glass. pane() is the glass: it shows from outside only, so daylight reaches the room |
| Pane | `pane` |  |
| I beam | `iBeam` | Rolled steel I-beam from a to c, h deep towards out, w wide |
| Overhead crane | `overheadCrane` | Overhead travelling crane across z from z0 to z1, its two girders at height y (underside), with trolley, hook and hanging control box. k: how much light reaches it |
| Track stack | `trackStack` | Flat stack of spare track, laid in layers of links along x |
| Wheel pile | `wheelPile` | Road wheels lying in a pile |
| Racking | `racking` | Heavy storage racking along x with boxes and drums on it, back at z=0 |
| Gas bottles | `gasBottles` | Tall gas bottles chained to a rack, backs at z=0 |
| Hose reel | `hoseReel` | Hose or cable on a wall reel |
| Tool chest | `toolChest` | Roller cabinet full of tools, back at z=0 |
| Stain | `stain` | Oil stain or tyre mark: a flat blot on the floor |
| Tank on cradles | `tankOnCradles` | Steel storage tank lying along x on two cradles, r radius, L long, standing on y=0 |
| Vent ball | `ventBall` | Wind-driven roof ventilator: the ball of blades, centred on the origin. It turns about y |
| Board | `board` | Flat board or plate with plain edges: 12 triangles, for the many small boards in pallets and crates |
| Profiled | `profiled` | Profiled sheet steel in the wall frame, from u0 to u1 and v0 up to v1 (a number, or a function of u for a gable). inside: also seen from behind |
| Clad wall | `cladWall` | Wall of profiled sheet over a solid core, with openings [u0,u1,v0,v1] |
| Freight container | `freightContainer` | Freight container on y=0, door on the +x end. Standard 20-foot size by default; L 2.991 gives the 10-foot one. open: how far the doors stand open, in radians |
| Pallet | `pallet` | Wooden pallet, 1.2 x 1.0 m and 0.144 m high, on y=0 |
| Packing case | `packingCase` | Timber packing case with battens and corner straps, on y=0 |
| Pallet load | `palletLoad` | A loaded pallet. kind: cartons, ammo, drums, sacks, tarp, empty (a pile of pallets) |
| Pallet rack | `palletRack` | Tall storage rack along x, backs at z=0, 1.1 m deep. bays 2.7 m wide, a full pallet on every shelf. k darkens everything |
| Forklift truck | `forkliftTruck` | Forklift for 2.5 t, facing +x, on y=0, centred between its axles: 2.65 m to the face of the forks, 1.16 m wide, 2.13 m to the top of the guard. lift: height of the forks |
| Sliding part | `slidingPart` | Returns the entries for moving |
| Brick wall | `brickWall` | Brick facing in the wall frame, laid in running bond, each brick its own shade, over a solid core t thick. holes: openings [u0,u1,v0,v1] |
| Arch point | `archPoint` | A point on an arch: straight sides up to yv, then a half ellipse to the top. t runs 0 to 1 from the +z foot over the top to the -z foot. a: half width, h: height |
| Arch top | `archTop` | Height of the arch at a distance z from its middle |
| Vault | `vault` | Arched roof along x from x0 to x1, middle on z=0. rings: cast sections with a groove between them. inside: seen from below. wave: corrugated steel instead |
| Arch wall | `archWall` | Flat end wall with an arched opening: blocks laid round it from x0 to x1. hole and out are arches; out may also be a function of t that gives [z, height] |
| Strip light | `stripLight` | Low runway edge light on a break-away stem. lens: its colour |
| Strip windsock | `stripWindsock` | Windsock h high, streaming towards -x. two: its two colours |
| Jet missile | `jetMissile` | Air-to-air missile along +x, its tail at x=0 |
| Missile cart | `missileCart` | Towed cart, 3.7 m long with its bar towards +x, carrying four missiles. 1.0 m high |
| Control cab | `controlCab` | Look-out cabin with glass that leans out. n sides, panes on each side, r0 and r1: radius to the corners at the sill and at the head |
| Gravel bank | `gravelBank` | Bank of gravel round a rectangular slab [x0,x1,z0,z1], dropping from y to low across widths [back, front, left, right] |
| Flat | `flat` | A flat shape seen from above. pts: [x,z] corners of a convex outline |
| Ring mark | `ringMark` | Painted ring on the ground, in short lengths that have faded differently. gap: share of each length left out, for a broken ring |
| Line mark | `lineMark` | Painted line on the ground from a to c, w wide. dash: [painted, empty] lengths |
| Planks | `planks` | Interlocking metal planks laid like bricks, long side on z. L and W: size of one plank |
| Pierced mat | `piercedMat` | Pierced steel planks with their rows of round holes: n planks side by side along x, 3.05 m long on z, centred |
| Edge light | `edgeLight` | Low lamp at the edge of a pad, 0.27 m high |
| Windsock | `windsock` | Wind sock streaming towards -x on a pole h high. two: its two colours |
| Extinguisher cart | `extinguisherCart` | Big fire extinguisher on two wheels, 1.25 m high, handle towards -x |
| Missile | `missile` | Guided missile lying along +x, centred: L long, r half as thick, s the reach of its fins from the middle line |
| Rocket pod | `rocketPod` | Rocket pod along +x, centred. rings: tubes in each ring, from the middle out |
| Wheel | `wheel` | Plain small wheel on x |
| Weapon trailer | `weaponTrailer` | Low four-wheeled trailer for weapons, deck at 0.52 m, L long on x, tow bar towards +x |
| Fuel hose | `fuelHose` | Fuel hose lying on the ground with a grip nozzle at its last point. pts: [x,z] places, y: ground height |
| Fabric drum | `fabricDrum` | Fabric fuel drum lying on its side along x, 2.03 m long and 1.25 m across, with steel end plates |
| Pillow tank | `pillowTank` | Fabric fuel tank like a pillow, L by W, inside a low spill wall |
| Engine stand | `engineStand` | Turboshaft engine on a wheeled stand, about 1.5 m long on x |
| Blade rack | `bladeRack` | Spare rotor blades resting on padded trestles, L long on x |
| Work stand | `workStand` | Rolling work platform, h high, steps climbing along +x |
| Heli brick | `heliBrick` | Wall of real bricks in a frame like wall(): x along the wall, z out. holes: openings |
| Tube pack | `tubePack` | Steel trolley cradle: missiles in their launch tubes, across by up, each L long and r half as thick |
| Long crate | `longCrate` | Long wooden ammunition box with rope handles, L long on x |
| Fuel tank | `fuelTank` | Steel fuel tank lying on two concrete saddles along x, L long and r half as thick, its middle at height y |
| Heli sheet | `heliSheet` | Corrugated metal roof slope from the eave line a-c up to the ridge line e-f, ribs running up it |
| Wind gauge | `windGauge` | Small wind gauge: three cups that spin about their own post |
| Jack | `jack` | Screw jack standing on a timber pad at the origin, its head at height h |
| Cables | `cables` | Bundle of n cables lying along a list of [x,z] points at height y |
| Ram | `ram` | The rod hangs on the lifted part, so its own lift is taken off again and both halves stay in one line |
| Arch | `arch` | Top(z) is its height at z from the middle |
| Tent end | `tentEnd` | Flat end of a tent at x, seen from both sides. holes: doorways [z0,z1,y0,y1], drawn about the tent's middle line |
| Duct | `duct` | Ribbed hose for warm or cold air along a list of points |
| Cross panel | `crossPanel` | White cross on green, the international first-aid sign, painted flat or laid over a curved sheet f(u,v). Never a red cross: that is protected by law |
| Ward bed | `wardBed` | Bed for a ward, 2.0 x 0.75 m: the head at z=0, the foot towards +z. With its locker and drip stand |
| Stretcher | `stretcher` | Folding stretcher, 2.29 x 0.58 m along x, on two trestles |
| Ward screen | `wardScreen` | Folding cloth screen, n leaves along x, standing in a zigzag |
| Hospital brick | `hospitalBrick` | Brick wall L long: raised bricks in running bond over a mortar face. holes: openings [u0,u1,v0,v1]. Each brick is one flat face, so a long wall stays cheap |
| Hospital sheet | `hospitalSheet` | HospitalSheet sheet over a flat four-sided patch, waves running from edge a-b to edge d-c. Seen from both sides |

## Units

Listed so their parts can be reused through `core/`, never copied from one unit to another.

- **USA:** [M1A2 Abrams](assets/usa/m1a2-abrams), [M2A3 Bradley](assets/usa/m2-bradley), [Stryker SHORAD](assets/usa/stryker-shorad), [Desert Patrol Vehicle](assets/usa/dpv-buggy), [HEMTT Supply Truck](assets/usa/hemtt), [M997 Ambulance](assets/usa/m997-humvee), [Mobile Command Post](assets/usa/usa-command-post), [AH-64E Apache](assets/usa/ah-64-apache), [MH-6M Little Bird](assets/usa/mh-6-little-bird), [UH-60M Black Hawk](assets/usa/uh-60-black-hawk), [CH-47 Chinook](assets/usa/ch-47-chinook), [F-22A Raptor](assets/usa/f-22-raptor), [AC-130 Ghostrider](assets/usa/ac-130), [MQ-9 Reaper](assets/usa/mq-9-reaper), [Army Ranger](assets/usa/army-ranger), [M249 Machine Gun Team](assets/usa/m249-team), [Javelin Team](assets/usa/javelin-team), [Sniper](assets/usa/sniper), [Combat Engineer](assets/usa/combat-engineer), [Combat Medic](assets/usa/combat-medic)
- **Russia:** [T-90M](assets/russia/t-90m), [BMP-3](assets/russia/bmp-3), [Pantsir-S1](assets/russia/pantsir-s1), [Chaborz M-3](assets/russia/chaborz-m3), [KamAZ Supply Truck](assets/russia/kamaz-6350), [BMM-80 Simfoniya](assets/russia/bmm-80), [Mobile Command Post](assets/russia/russia-command-post), [Ka-52 Alligator](assets/russia/ka-52), [Ka-226T](assets/russia/ka-226t), [Mi-8](assets/russia/mi-8), [Mi-26](assets/russia/mi-26), [Su-57](assets/russia/su-57), [Tu-95](assets/russia/tu-95), [Orion](assets/russia/orion), [Motor Rifleman](assets/russia/motor-rifleman), [PKP Machine Gun Team](assets/russia/pkp-team), [Kornet Team](assets/russia/kornet-team), [SVDM Sniper](assets/russia/svdm-sniper), [Sapper](assets/russia/sapper), [Field Medic](assets/russia/field-medic)
