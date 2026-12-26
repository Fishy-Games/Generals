// The wiki's articles and glossary. Numbers come from the game's own files, so a change there shows here at once.
// An article is {id, title, about, body: html}. A link to another page is written [[id]] or [[id|words]]; units are
// [[unit:m1a2-abrams]], glossary terms [[term:reload]]
import {
  TYPES,
  SPECS,
  UPGRADES,
  MONEY,
  MOST,
  QUEUE,
  ROAD,
  HIT,
  REVEAL,
  LEVELS,
  REACH,
  SPY,
  STRIKE,
  UNPACK,
  HOSPITAL,
  VETERANS,
  CREW,
} from '../core/game/rules.js';
import { ALL as RESEARCH, role } from '../core/game/research.js';
import { TEAMS } from '../core/game/field.js';
import { rankName } from '../core/game/veterans.js';
import { SMALL, LARGE, LEASH } from '../core/game/duty.js';
import { DOOR } from '../core/game/cabin.js';
import { HOUSE } from '../core/game/houses.js';
import { DATA } from '../core/game/data.js';
import { CHALLENGES } from '../core/game/challenges.js';
import { WALLS, FIELDS as TRAPS, COILS, WIRE, DUGS, DUG, NEAR } from '../core/game/walls.js';
import { HELP, CHASE, NEAR as CLOSE } from '../core/game/stance.js';
import { FIELDS, WEAPON, price, ARMOUR as armour } from '../core/game/numbers.js';
const REARM = DATA.game.rearm,
  AID = DATA.game.aid,
  MEND = DATA.game.repair,
  HANGARS = DATA.game.hangars,
  PIN = DATA.game.pin;
const $ = n => '$' + n.toLocaleString('en'),
  T = SPECS[0],
  both = Object.keys(TYPES).flatMap(k => [SPECS[0][k], ...(TYPES[k].house ? [] : [SPECS[1][k]])]),
  who = t => t.name[SPECS[1][Object.keys(TYPES).find(k => TYPES[k].role === t.role)] === t ? 1 : 0],
  now = '<b class="now">In the battle now.</b> ',
  plan = '<b class="plan">Planned, not built yet.</b> ',
  real = w => (w.real ? w.real.toLocaleString('en') + ' m' : '–'),
  mins = s => (s % 60 ? `${s} seconds` : s === 60 ? '1 minute' : `${s / 60} minutes`);
const table = (head, rows) =>
  `<div class="wide"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const makes = b =>
  b === 'lab'
    ? '[[upgrades|Armour and fence upgrades]]'
    : (T[b].sends ? [T[b].sends] : T[b].makes)
        .map(k =>
          k === 'grow'
            ? 'Its next hangar'
            : k === 'arm'
              ? 'Its next weapon'
              : T[k]
                ? T[k].name[0] + ' / ' + T[k].name[1]
                : UPGRADES[k].name,
        )
        .join('<br>') || 'Nothing';
export const PAGES = [
  {
    id: 'tuning',
    title: 'How to change a number',
    about: 'Slow a gun down, make a unit tougher, change a price or a key',
    body: `
<p>Every number in the game is in one place. The battle, this wiki and the <a href="tune.html">tuning panel</a> all use it, so they always agree. Each unit has its own numbers: changing the [[unit:m1a2-abrams]] leaves the [[unit:t-90m]] alone, unless you ask for both.</p>
<h2>Example: slow the Abrams' gun</h2><ol><li>Open the <a href="tune.html#/unit/m1a2-abrams">Abrams in the tuning panel</a>.</li><li>Under its main gun, change <b>Reload between shots</b> from ${DATA.units['m1a2-abrams'].weapons[0].reload} to 8 seconds.</li><li>Press <b>Test a fight</b> to see how often it still wins, or <b>Play</b> to try it in a battle. Only you see the change so far.</li><li>Happy with it? Open <b>Changes</b> and press <b>Save for everyone</b>.</li></ol>
<h2>During a battle</h2><p>Open the pause menu and press Tuning, or press F2. Changes work at once, on the units that are already there.</p>
<h2>What each number means</h2>${table(
      ['Number', 'Meaning'],
      [...Object.values(FIELDS), ...Object.values(WEAPON)].map(([n, u, , , , d]) => [n + (u ? ` (${u})` : ''), d]),
    )}`,
  },
  {
    id: 'combat',
    title: 'Damage and armour',
    about: 'How a hit is worked out, and what beats what',
    body: `
<p>${now}Every weapon has its own damage for each of five kinds of target. When a shot lands, that number comes off the target's hitpoints. At zero it is destroyed.</p>
${table(
  ['Weapon', 'Fired by', ...Object.values(armour)],
  both
    .filter(t => t.weapons.length)
    .flatMap(t => t.weapons.map(w => [w.name, who(t), ...Object.keys(armour).map(a => w.damage[a] || '–')])),
)}
<p>A dash means it can't fire at that target. A rifle squad's damage falls as it loses men. Armour from the [[upgrades|research centre]] takes up to ${Math.round(UPGRADES.vehicles3.less * 100)}% off every hit.</p>
<h2>Does it hit?</h2><p>A shot hits ${Math.round(HIT.still * 100)}% of the time when the target stands still, and ${Math.round(HIT.moving * 100)}% when it moves. Over the second half of the range that drops, down to ${Math.round(HIT.far * 100)}% of it at the very end. Buildings in range are always hit. More in [[range|Range and how shots fly]].</p>
<h2>Weak zones</h2><p>${now}The side a hit comes from matters. A tank takes about two thirds of the damage at the front and nearly double at the back, so go round it. Each unit's page shows its zones.</p><ul><li>A small part, such as the turret ring, the tracks or a head, has its own chance to be hit. The rest go to the big part on that side.</li><li>A shell or missile on the tracks can stop a tank (${Math.round(MEND.snap * 100)} times in 100). It still turns its turret and shoots, but can't drive until [[unit:combat-engineer|engineers]] repair the track.</li><li>The Javelin and the Kornet come down on the roof, and so does everything a helicopter fires at the ground.</li><li>Guns on the ground hit a flying helicopter from below.</li><li>A tank's turret keeps its thick front turned to what it shoots at. Standing still, the hull turns that way too.</li><li>In a battle, a hit on a weak zone by the units you selected shows how much more it did.</li></ul>
<h2>What beats what</h2>${table(
      ['Unit', 'Good against', 'Weak against'],
      Object.values(T)
        .filter(t => t.move)
        .map(t => [t.role, t.good, t.weak]),
    )}`,
  },
  {
    id: 'range',
    title: 'Range and how shots fly',
    about: 'Why a shot falls short, and how to get close enough',
    body: `
<p>${now}Every shell, burst, rocket and missile really flies across the map. It takes time, it drops, and it lands somewhere.</p>
<h2>Too far away</h2><ul><li>Click an enemy and your units fire at it <b>from where they stand</b>. They don't drive closer.</li><li>Beyond its range a shot hits the ground short of the target. The ammunition is gone.</li><li>Point at an enemy to see how far it is. A red dashed line shows how far your units reach.</li><li>A unit without an order fires by itself, but only at what is in range. It doesn't go after what it can't reach.</li><li>To close in, move them, or use <b>Attack</b> and click the ground or the enemy. They stop to fight at the end of their range.</li><li>Told to fire at something too far away, a unit uses only the weapon that reaches furthest.</li><li>Planes are different: they can't stand still, so they fly to their target.</li></ul>
<h2>In the air</h2><ul><li><b>Shells, cannon rounds and bullets</b> fly in a curve. They are aimed where a moving target will be.</li><li><b>Missiles</b> steer to their target and can follow one that turns away. They burn out when they have flown too far.</li><li><b>Bombs</b> fall.</li><li>An enemy vehicle or building in the way takes the hit instead. Your own units are never hit.</li><li>A shot that misses goes on until it hits the ground, a hill or a house.</li><li>What counts is the side the shot came from, even if whoever fired it has moved since.</li></ul>
<h2>How far each weapon reaches</h2>${table(
      ['Weapon', 'Fired by', 'Range in the game', 'Real range', 'Shot flies at'],
      both
        .filter(t => t.weapons.length)
        .flatMap(t => t.weapons.map(w => [w.name, who(t), w.range + ' m', real(w), w.velocity + ' m/s'])),
    )}
<p>The map is 2 km across, so real ranges don't fit. Long ones are shortened much more than short ones, and both sides get the same. Helicopters and anti-aircraft missiles don't follow that exactly, to keep the game fair. A dash means we have no published figure we trust. All of it is Proposed.</p>`,
  },
  {
    id: 'ammunition',
    title: 'Ammunition and reloading',
    about: 'How guns reload, how long it takes, and how units get more',
    body: `
<h2>Reloading between shots</h2><p>${now}Each weapon has one number, its <b>reload time</b>. After a shot the weapon waits that long before it can fire again. The time varies by up to 8% either way, so a row of tanks doesn't fire in step.</p>
<ul><li>Every weapon on a unit reloads by itself. A tank can use its machine gun while the main gun loads.</li><li>Reloading carries on while the unit moves, turns or changes target.</li><li>Soldiers have to stand still to fire a missile or a rocket.</li></ul><h2>Rockets of a rifle squad</h2><p>Unlock “${UPGRADES.rockets.name}” at the barracks first. Then every squad buys its own.</p><ul><li>The leader and one more man carry a launcher, with ${T.squad.weapons.find(w => w.needs).carried} rockets each.</li><li>They fire one after the other at vehicles and buildings within ${T.squad.weapons.find(w => w.needs).range} m. Then both take ${T.squad.weapons.find(w => w.needs).reload} seconds to load. In between, the squad fires its rifles at soldiers.</li><li>A rocket doesn't steer. A vehicle that turns away can be missed, and beyond its range it falls short.</li><li>When a man with a launcher dies, another picks it up. A last man alone has only one.</li><li>New rockets come with the other ammunition.</li></ul>
${table(
  ['Weapon', 'Unit', 'Reload', 'Shots a minute'],
  both
    .filter(t => t.weapons.length)
    .flatMap(t => t.weapons.map(w => [w.name, who(t), w.reload + ' s', Math.round(600 / w.reload) / 10])),
)}
<h2>Running out</h2><p>${now}Every unit carries a fixed amount, listed on its page. The thin sand-coloured line below its health shows how much is left in the weapon closest to empty. A small round beside a unit means one of its weapons is empty. When a magazine or belt runs out, changing it takes extra time.</p><p>Some things don't show in the battle yet: the [[unit:m1a2-abrams]] has a soldier who loads by hand, and the [[unit:t-90m]] has a machine that turns the next shell up.</p>
<h2>Getting more</h2>${table(
      ['Who', 'Where', 'A full load takes', 'State'],
      [
        [
          'Soldiers',
          'Within 20 m of a barracks, or beside a [[trucks|supply truck with a load]]',
          mins(REARM.infantry),
          'In the battle now',
        ],
        [
          'Vehicles',
          'Within 20 m of any supply point or of your supply centre, or beside a [[trucks|supply truck with a load]]',
          mins(REARM.vehicle),
          'In the battle now',
        ],
        [
          'Helicopters',
          'They land on the [[unit:usa-heliport|heliport]] by themselves once everything is fired',
          mins(REARM.helicopter),
          'Decided, in the battle now',
        ],
        [
          'Planes',
          'Their own hangar at the [[unit:usa-airfield|airfield]]',
          mins(REARM.plane),
          'Decided, in the battle now',
        ],
      ],
    )}
<p>Select units and press <b>Rearm</b>, or its key, to send them to the nearest place. Any soldier or vehicle that stands still near one gets ammunition without being told. Vehicles are also rearmed inside a [[unit:usa-repair-bay|repair bay]].</p>`,
  },
  {
    id: 'healing',
    title: 'Healing soldiers',
    about: 'Medics in the field and the field hospital at home',
    body: `
<p>${now}Only soldiers are healed. Vehicles are repaired at a [[unit:usa-repair-bay|repair bay]], or by engineers where they stand. All numbers here are Proposed.</p>
<h2>Engineers and vehicles</h2><p>Select [[unit:combat-engineer|engineers]] and right click a damaged vehicle, or tap it.</p><ul><li>One team takes ${MEND.field} seconds from almost destroyed to full health, against ${MEND.full} in a repair bay. ${TEAMS} teams take ${Math.round(MEND.field / 1.5)} seconds.</li><li>A full repair costs ${Math.round(MEND.share * 100)}% of the vehicle's price in supplies, as in the bay.</li><li>Nothing is repaired while the vehicle moves. They carry on under fire.</li><li>A tank with a broken track needs them: it is going again after ${MEND.track} seconds, free.</li></ul>
<h2>Medics</h2><p>Make [[unit:combat-medic|medics]] at the barracks. A team with no order walks to a hurt squad up to ${HELP} m away by itself, and then back. It heals while it stands still, at most ${T.medic.heals.reach} m from the squad.</p>
<ul><li>One team heals one squad at a time, one man at a time. A badly hurt soldier takes about ${T.medic.heals.time} seconds.</li><li>A man who has just fallen can be saved for ${T.medic.heals.back} seconds. After that only a hospital can replace him.</li><li>They go on healing under fire, but they can't shoot while they heal.</li><li>They never walk off by themselves. Use <b>Guard</b> on a squad and they go where it goes.</li></ul>
<h2>Field hospital</h2><p>Select hurt soldiers and click the [[unit:usa-hospital|field hospital]], or press <b>Heal</b>. They walk in through the doors and can't be hit while they are inside.</p>
<ul><li>A badly hurt squad is healed in ${HOSPITAL.full} seconds, free.</li><li>Each lost man takes ${HOSPITAL.man} seconds and costs ${Math.round(HOSPITAL.share * 100)}% of his share of the squad's price. A squad that can't pay leaves with the men it has.</li><li>${HOSPITAL.beds} squads fit inside. Others wait outside.</li><li>They come out with full ammunition and go to the meeting point, if you set one.</li><li>Inside they take no orders. <b>Send out</b> lets them out early with the healing they have had.</li><li>Without power it takes twice as long. If the hospital is destroyed, the squads inside get out as they are.</li><li>One hospital for each player. It needs a barracks. A wiped-out squad can't be brought back.</li></ul>`,
  },
  {
    id: 'trucks',
    title: 'Supply trucks with the army',
    about: 'A truck that follows your units, hands out ammunition and repairs vehicles',
    body: `
<p>${now}A supply truck fetches supplies by itself. You can also send it with your army. All of this is Proposed.</p>
<h2>How</h2><ul><li>Select a truck and right click one of your units on the ground, or press <b>Follow</b> and pick the unit.</li><li>It drives ${AID.back} m behind that unit, and further back while there is a fight. When it is quiet it drives up to whoever needs something.</li><li>It looks after everyone near the unit it follows. If that unit is lost, it goes on with the next one.</li><li>To send it back to work, right click or tap a supply point.</li></ul>
<h2>What it gives</h2>${table(
      ['What', 'To whom', 'Takes', 'Comes out of its load'],
      [
        [
          'Ammunition',
          'Soldiers and vehicles, as many as stand beside it',
          `${mins(REARM.infantry)} for soldiers, ${mins(REARM.vehicle)} for vehicles`,
          `${Math.round(AID.rearm * 100)}% of the unit's price for a full load. A tank: ${$(T.tank.cost * AID.rearm)}`,
        ],
        [
          'Repairs',
          'Vehicles, one at a time, the worst first',
          `${mins(AID.full)} for a full repair. The [[unit:usa-repair-bay|repair bay]] takes ${mins(MEND.full)}`,
          `${Math.round(AID.share * 100)}% of the vehicle's price for a full repair. A tank: ${$(T.tank.cost * AID.share)}`,
        ],
      ],
    )}
<ul><li>A full load is worth ${$(MONEY.truck)}. What the army uses doesn't reach your supply centre.</li><li>Whoever gets something has to stand still within ${AID.reach} m of the truck, and so does the truck.</li><li>Nothing is handed out in a fight: only ${AID.quiet} seconds after the last shot or hit.</li><li>An empty truck stops helping and tells you. Order it to follow again and it fetches a new load first.</li><li>A truck that stands still with a load helps whoever is beside it. One that fetches supplies helps nobody.</li><li>Aircraft get nothing from a truck. They rearm at their bases.</li></ul><p>A green spanner shows the truck that is helping and the vehicle it repairs. The sand-coloured line below the truck is its load.</p>`,
  },
  {
    id: 'aircraft',
    title: 'Aircraft, airfields and heliports',
    about: 'Hangars, rearming, and why planes are easiest to hit on the ground',
    body: `
<p>${now}Helicopters are made at a heliport, planes at an airfield. [[riding|Transport helicopters]] carry a squad and have no weapons.</p>
<h2>Flying a plane</h2><ol><li>Click the airfield. Its planes are shown beside what it can make. Pick one.</li><li>Give it an order: move, attack, or one of the [[watch|orders that keep going]]. The hangar opens, it rolls out and takes off.</li><li>It comes home by itself when its fuel or its ammunition is used up. <b>Return</b> calls it back sooner.</li></ol><ul><li>A plane can't stop in the air. After a move it circles the place.</li><li>Jets shoot down aircraft. They have only a gun against the ground. The [[unit:ac-130]] circles its target and fires from its left side. The [[unit:tu-95]] flies over its target and drops bombs.</li><li>Fuel lasts ${mins(T.jet.fuel)} for a jet and ${mins(T.giant.fuel)} for a giant. If you landed it early, rearming still takes the full time.</li><li>After rearming it goes back to a patrol, circle or guard order by itself.</li></ul><h2>Planes and their airfield</h2><p>${now}Decided by the owner:</p><ul><li>A plane belongs to one hangar. An airfield starts with one, and each paid upgrade adds one more, up to ${HANGARS}. So an airfield never has more than ${HANGARS} planes.</li><li>A last upgrade makes room for the giants, the AC-130 and the Tu-95.</li><li>Each upgrade costs more than the one before: ${DATA.units['usa-airfield'].upgrades.map(u => $(u.price)).join(', ')}.</li><li>You can build more than one airfield.</li><li>A plane has limited ammunition and fuel. When they are used up it flies home and takes <b>${mins(REARM.plane)}</b> to rearm before it can fly again.</li><li>That makes planes vulnerable: if the airfield is destroyed while they rearm, they are destroyed with it.</li><li>Proposed: one plane uses the runway at a time. The others wait in their hangars or circle.</li><li>Each hangar has its own health. Lose one and only the plane in it is lost. Select the airfield to have engineers rebuild it for half its price.</li><li>A badly damaged airfield has a cratered runway. Nothing takes off or lands there until engineers have repaired it to half.</li><li>Proposed: a plane whose hangar is gone looks for another free one. With nowhere to land it stays up for 5 minutes and is then lost.</li></ul>
<h2>Air defence sites</h2><p>${now}Engineers build a [[unit:usa-air-defence-site]] or a [[unit:russia-air-defence-site]] once there is a power plant, up to ${T.sam.most} a side. It only hits aircraft in the air: helicopters, planes and spy drones.</p><ul><li>It reaches ${T.sam.weapons[0].range} m, and nothing nearer than ${T.sam.closest} m. The circle shows while you place it or select it.</li><li>It locks on for ${T.sam.lock} seconds first, and the pilot is warned. A plane that turns away at once can outrun the missile.</li><li>One missile destroys a helicopter or a drone. It takes ${T.sam.planeDamage} from a plane.</li><li>After ${T.sam.weapons[0].carried} missiles the crew needs ${T.sam.load} seconds to load new ones.</li><li>No power, no radar and no missiles.</li><li>Right click an aircraft to have the selected site take it first.</li></ul>
<h2>Helicopters</h2><p>${now}Also decided:</p><ul><li>A new helicopter appears on the heliport, takes off, and hovers above it.</li><li>When all its ammunition is gone it has to land on the heliport to rearm and refuel, which takes <b>${mins(REARM.helicopter)}</b>.</li><li>While it has anything left to fire, even only its gun, it keeps fighting.</li><li>Proposed: a heliport has one pad, so others wait in the air until it is free. More heliports mean less waiting.</li><li>Proposed: a helicopter on the pad can be hit by tanks and other ground weapons, like a light vehicle.</li><li>If no heliport is left, helicopters rearm at an airfield, on the marked place beside the hangars. No plane can take off or land there while one does.</li></ul>
<h2>Flame, white lines and flares</h2><p>${now}Only for show. None of it changes a fight (Proposed).</p><ul><li>A jet burns with a long flame when it takes off, climbs or fights another aircraft.</li><li>Its wing tips draw white lines in tight turns.</li><li>Aircraft drop flares when a missile is close. The flares don't fool the missile yet.</li></ul>`,
  },
  {
    id: 'watch',
    title: 'Patrol, circle and guard',
    about: 'Orders that keep going until you give another one',
    body: `
<p>${now}Select units that can fight and press the button, or its key.</p>${table(
      ['Order', 'How', 'What they do'],
      [
        ['<b>Patrol</b>', 'Pick two points', 'Go to and fro between them'],
        [
          '<b>Circle</b>',
          'Pick the middle, then how far out',
          'Go round and round, spread out. ' + SMALL + ' to ' + LARGE + ' m from the middle',
        ],
        [
          '<b>Guard</b>',
          'Pick a place, a building, supplies, an oil well or one of your units',
          'Stand round it, follow it when it moves, and go for enemies up to ' +
            LEASH +
            ' m from it. Then they come back',
        ],
      ],
    )}
<ul><li>On all three they stop to fight what comes in range, and then carry on.</li><li>Helicopters and planes break off to rearm, and go back to it by themselves. So do units you send to rearm.</li><li>Dashed lines show the route of what you have selected.</li></ul>`,
  },
  {
    id: 'riding',
    title: 'Soldiers in vehicles',
    about: 'Getting in, getting out, and what happens when the vehicle is hit',
    body: `
<p>${now}The [[unit:m2-bradley]] and the [[unit:bmp-3]] have ${T.carrier.seats} seats: one squad of 5, or two teams of 3 (Decided). A sniper takes one seat.</p>
<ul><li><b>Getting in:</b> select soldiers and right click the carrier, or press <b>Load</b> for the nearest one with room.</li><li><b>Getting out:</b> select the carrier and press <b>Unload</b>.</li><li>The door takes ${DOOR} seconds, then one soldier goes every second. The vehicle stands still until the door is shut again.</li><li>Soldiers inside can't shoot or be hit. If the vehicle is destroyed, half of them are lost and the rest climb out badly hurt (Proposed).</li><li>A number beside the carrier shows how many are inside.</li></ul><h2>Transport helicopters</h2><p>${now}The [[unit:uh-60-black-hawk]] and the [[unit:mi-8]] are made at a heliport. They have ${T.lift.seats} seats: one squad of 5 (Proposed). Every kind of soldier that goes into a carrier can fly.</p><ul><li><b>Getting in:</b> the same as with a carrier. The helicopter comes down beside the squad, takes it in and takes off.</li><li><b>Getting out:</b> fly it over the place and press <b>Unload</b>. It lands, lets the squad out and takes off.</li><li>It only lands on flat, open ground: no houses, trees, walls, river bed or other units. It looks up to 60 m around, and tells you when there is no such ground (Proposed).</li><li>They have no weapons in the battle yet. Air defence, jets and missiles shoot them down. Anything can hit one that is on the ground.</li><li><b>Shot down in the air, everyone inside is lost.</b> Destroyed on the ground, they climb out badly hurt (Proposed).</li></ul><h2>Insertion helicopters</h2><p>${now}The [[unit:mh-6-little-bird]] and the [[unit:ka-226t]] are made at a heliport, to put a squad down before the enemy knows (Decided). They have ${T.light.seats} seats: one rifle squad, or two engineer squads (Decided). The Little Bird's soldiers sit outside on benches, the Ka-226T's inside. Loading, landing and getting shot down work as above.</p><ul><li><b>Fast and fragile:</b> ${T.light.speed} m/s against ${T.lift.speed} for a transport, ${T.light.health} hitpoints against ${T.lift.health}. No weapons (Proposed).</li><li><b>Quick:</b> a squad is on in ${T.light.enter} seconds and off in ${T.light.leave}, through both sides at once. Two engineer squads go one after the other (Proposed).</li><li><b>Late on radar:</b> the enemy's small map, his radar vehicles and his computer player have one only ${T.light.radarDelay} seconds after first picking it up (Decided). Lost and picked up again, it takes ${T.light.radarDelay} seconds again (Proposed).</li><li><b>Not invisible:</b> units with a clear line to one, and with it in range, shoot at it straight away (Decided). That includes air defence that only has it on radar.</li><li>The computer player doesn't build them yet.</li></ul>`,
  },
  {
    id: 'money',
    title: 'Money: supplies and oil',
    about: 'Two kinds: supplies by truck, and oil from wells',
    body: `
<p>${now}There are two kinds of money. <b>Supplies</b>, shown in dollars, pay for everything. <b>Oil</b> is needed as well for tanks, vehicles, helicopters and planes. You start with ${$(MONEY.start)} of supplies and ${MONEY.oil || 'no'} oil.</p><h2>Supplies</h2><ul><li>There is a [[unit:supply-point]] at your base, and more further out. They never run out. Only one truck loads at a time, so a second one brings money in faster.</li><li>A supply truck brings <b>${$(MONEY.truck)}</b> a trip. It takes ${MONEY.loading} seconds to load and ${MONEY.unloading} to unload.</li><li>Trucks unload at the nearest supply centre. The command centre takes supplies too, but only when no supply centre is closer to the truck.</li><li>One truck comes free with each supply centre. More cost ${$(T.truck.cost)}.</li></ul>
<h2>Oil</h2><ul><li>An [[unit:oil-derrick]] gives <b>${MONEY.first} oil</b> when you take it, then <b>${MONEY.again} oil</b> every ${MONEY.every} seconds while you hold it.</li><li>There is one at your base, but it isn't yours until you take it.</li><li>Only a rifle squad can take one. Buy “${UPGRADES.flags.name}” first, ${$(UPGRADES.flags.cost)} at the barracks, then keep the squad there for ${mins(MONEY.capture)}.</li></ul><h2>Selling</h2><p>A finished building sells for ${MONEY.sell * 100}% of its price. One that isn't finished gives everything back.</p>`,
  },
  {
    id: 'base',
    title: 'Building a base',
    about: 'What to build first, power, and what each building makes',
    body: `
<p>${now}You start with a command centre and nothing else. It makes engineers, and engineers put up every other building. A barracks makes engineers too.</p>${table(
      ['Building', 'Cost', 'Time', 'Power', 'Needs', 'Makes'],
      Object.values(T)
        .filter(t => t.house && !t.piece)
        .map(t => [
          t.name[0],
          $(t.cost),
          t.time + ' s',
          t.power > 0 ? '+' + t.power : t.power,
          t.needs ? t.needs.map(n => T[n].name[0]).join(', ') : '–',
          `<span style="white-space:nowrap">${makes(Object.keys(T).find(k => T[k] === t))}</span>`,
        ]),
    )}
<h2>Walls, gates, sandbags, wire, trenches and tank traps</h2><p>${now}Engineers build them in a line: press, drag and let go. The price shows while you drag.</p>${table(
      ['Piece', 'Cost', 'Time', 'Hitpoints'],
      [T.wall, T.gate, T.sandbags, T.wire, T.trench, T.traps].map(t => [t.name[0], $(t.cost), t.time + ' s', t.health]),
    )}<ul><li>Walls and gates stop vehicles and soldiers. Your own gate opens for you.</li><li>Soldiers can't shoot over a wall, not even their own. Missiles that climb first go over it.</li><li>Sandbags and tank traps stop vehicles and let soldiers through. A soldier behind sandbags takes half the damage from the front, and behind tank traps a quarter less.</li><li>Barbed wire slows soldiers down a lot and stops no shots. They walk round it if that isn't far. Enemy vehicles roll it flat, and enemy engineers cut it in ${WIRE.cut} seconds (Proposed). Your own vehicles drive round it, so leave a gap.</li><li>Send soldiers to a trench and each squad takes its own stretch. Fire from the ground does ${DUG.cover * 100}% of its damage to them, and a machine gun needs ${DUG.pins} times as long to pin them down. Aircraft and grenades do full damage (Proposed). Either side can use a trench. Vehicles get across, but slowly.</li><li>Rifles hardly mark walls and sandbags.</li><li>Up to ${WALLS} pieces of wall, gate and sandbags and ${TRAPS} fields of tank traps and ${COILS} pieces of barbed wire and ${DUGS} of trench, within ${NEAR} m of your own buildings.</li><li>A line that would shut your own units in is refused. A unit whose way is closed by the enemy shoots the piece in the way.</li></ul>
<h2>Power</h2><p>Buildings with a minus use power, and the power plant makes it. When you use more than you make, everything except the command centre works at half speed. A power plant below half its hitpoints makes only half.</p>
<h2>Bunkers, nests, anti-tank posts and watch towers</h2><p>The orange area on the ground shows how far and how wide one can shoot. You see it while you place it and when you click it. A hill or a house can still be in the way.</p><p>Soldiers go into these, as into a carrier. Select them and right click the building. To get out, select the building and press <b>Unload</b>. A building holds one squad. Empty, it can't shoot, and neither can weapons you bought for a watch tower. A side can have ${T.bunker.most} of each. A side with only these left has lost.</p><ul><li><b>[[unit:usa-bunker|Bunker]]:</b> the squad shoots out on every side, through the slits and the door, and fires no missiles or rockets. ${Math.round(T.bunker.cover * 100)}% of rifle and machine gun damage reaches it (Proposed). If the bunker is lost, each man has an even chance to get out with half his health.</li><li><b>[[unit:usa-machine-gun-nest|Machine gun nest]]:</b> comes with a machine gun team inside. One man fires the heavy machine gun, forwards only. The wall stops ${Math.round((1 - T.nest.cover) * 100)}% from the front and nothing from behind (Proposed).</li><li><b>[[unit:usa-anti-tank-post|Anti-tank post]]:</b> comes with a missile team inside. One man fires two missiles, forwards only, up to ${T.antitank.weapons[0].range} m. It stops vehicles and can't hurt soldiers or aircraft (Proposed).</li><li><b>[[unit:usa-watch-tower|Watch tower]]:</b> sees ${T.tower.sight} m and warns you of enemies. 2 men shoot from the top, and they see and shoot ${Math.round((T.tower.further - 1) * 100)}% further (Proposed). Without power it sees half as far. Each tower can buy <b>a machine gun</b> for ${$(T.tower.upgrades[0].price)}, which reaches ${T.tower.weapons[0].range} m, and then <b>rockets</b> against vehicles for ${$(T.tower.upgrades[1].price)}, up to ${T.tower.weapons[1].range} m. They shoot by themselves, all round, with nobody inside (Proposed).</li></ul>
<h2>Making units</h2><ul><li>Each building can have ${QUEUE} waiting at a time. You pay supplies and oil when you order, and get both back if you cancel.</li><li>You can have ${MOST} units at most. A squad counts as one.</li><li>You can have only one base radar and one research centre.</li></ul>
<h2>Where you can build</h2><p>Only within <b>${REACH} m</b> of a command centre. A ring on the ground shows it while you place a building.</p><p>To build further out, make a [[unit:usa-command-post|mobile command post]] at the war factory, ${$(T.post.cost)} and ${T.post.oil} oil. Drive it there and press <b>Unpack</b>. It becomes a command centre in ${UNPACK} seconds, with a range of its own. It unpacks only once.</p><h2>Placing</h2><p>Engineers need fairly level ground, with room in front of the door. A road is fine too: vehicles then drive round the building. Other buildings, supplies, wrecks and enemy units nearby can stop you.</p>`,
  },
  {
    id: 'upgrades',
    title: 'Upgrades',
    about: 'Everything that can be bought once a unit or building exists',
    body: `<p>${now}Most upgrades are bought once and count for your whole side, also for units you make later. Three are different: every squad pays for its own rockets, every airfield for its own hangars, and every watch tower for its own weapons.</p><h2>At the barracks</h2><p><b>${UPGRADES.flags.name}</b>, ${$(UPGRADES.flags.cost)}, for every rifle squad.</p><p><b>${UPGRADES.rockets.name}</b>, ${$(UPGRADES.rockets.cost)} and ${UPGRADES.rockets.time} seconds, only unlocks them. Then pick a rifle squad and buy its rockets for ${$(UPGRADES.rockets.each)}. After ${UPGRADES.rockets.fit} seconds two of its men carry a launcher. The squad can be anywhere. A small rocket beside it then shows that it has them. With rockets it costs ${$(T.squad.cost + UPGRADES.rockets.each)} in all, against ${$(T.rocket.cost)} for a [[unit:javelin-team]], which hits harder and from further away. <a href="#/ammunition">How rockets work</a></p><h2>At the airfield</h2><p>${DATA.units['usa-airfield'].upgrades.map(u => `<b>${u.name}</b>, ${$(u.price)}`).join('. ')}. They come in this order. The big hall takes the place of the fourth hangar and holds an [[unit:ac-130]] or a [[unit:tu-95]]. <a href="#/aircraft">How planes work</a></p><h2>At the research centre</h2><p>Engineers can build it once you have a war factory. Each line has three levels, bought one after another. A higher level takes the place of the one before.</p>${table(
      ['Upgrade', 'What it does', 'Cost', 'Time'],
      RESEARCH.map(k => [UPGRADES[k].name, role(k), $(UPGRADES[k].cost), UPGRADES[k].time + '&nbsp;s']),
    )}<h2>Planned</h2><div data-fill="upgrades"></div>`,
  },
  {
    id: 'veterans',
    title: 'Veterans and ranks',
    about: 'Units that destroy enemies get better',
    body: `<p>${now}A unit that destroys enemies goes up in rank, and every rank makes it <b>${Math.round(VETERANS.bonus * 1000) / 10}%</b> better: hitpoints, damage, reload time, speed, turning and sight.</p><p>What counts is the price of what it destroyed, supplies and oil together, compared with its own price. So a cheap squad that destroys a tank jumps up, and a tank needs many trucks to get far. The kill counts for the unit that fired, even if it is gone by the time the shot lands.</p>${table(
      ['Destroyed, in times its own price', 'USA, ground', 'Russia, ground', 'USA, pilots', 'Russia, pilots', 'Better'],
      [0, ...VETERANS.ranks].map((n, rank) => [
        n || 'At the start',
        ...['tank', 'heli'].flatMap(type => [0, 1].map(side => rankName({ side, type, vet: { rank } }))),
        Math.round(rank * VETERANS.bonus * 1000) / 10 + '%',
      ]),
    )}<p>In a battle, stripes beside the health bar show the rank: one to three, and from the fourth rank gold stripes over a bar. Select the unit to read its name. The ranks and their names are Proposed, earning them by destroying enemies is Decided. A crew that dies with its vehicle takes its rank along.</p><h2>Crews that get out</h2><p>${now}When a vehicle or an aircraft with a ranked crew is destroyed, one man may get out. He can take over another one, which then gets his rank. That is Decided. The rest is Proposed:</p><ul><li>The chance is ${Math.round(CREW.chance * 100)}% from rank ${CREW.rank}, and ${Math.round(CREW.more * 100)}% more with each rank above it. A crew without a rank never gets out.</li><li>He has ${CREW.health} hitpoints and a pistol, and he counts as one of your ${MOST} units. He is easy to kill, so fetch him, or hunt the enemy's.</li><li><b>Crewmen take vehicles.</b> Select him and right click one of yours. He walks to it and gets in once it stands still.</li><li><b>Pilots take aircraft.</b> Right click one, or an airfield. He walks to the plane's own airfield, or to the nearest heliport for a helicopter, and the aircraft comes down there to change pilots.</li><li>The higher of the two ranks counts.</li><li>A carrier or a transport helicopter can pick him up: press <b>Load</b>. He doesn't man bunkers or other buildings.</li><li>A rifleman is drawn for him until he has a model of his own, and no parachute is drawn yet.</li></ul>`,
  },
  {
    id: 'sight',
    title: 'Sight and the fog of war',
    about: 'Who can see whom',
    body: `<p>${now}A unit sees as far as its <b>sight</b>, unless a hill or a house is in the way. What one of your units sees, all of them can shoot at.</p><ul><li>An enemy stays visible for ${REVEAL} seconds after you lose sight of it.</li><li>Firing gives a unit away to the one it fires at.</li><li>A building you have found stays on your map.</li><li>Air defence has radar that finds helicopters and planes at ${T.air.radar} m, much further than it sees anything else.</li><li>The [[unit:mh-6-little-bird]] and the [[unit:ka-226t]] show late on radar: the enemy's small map has one only ${T.light.radarDelay} seconds after it is picked up (Decided).</li></ul><h2>Spy drones</h2><p>${now}A [[unit:usa-base-radar|base radar]] sends up one drone at a time, a [[unit:mq-9-reaper]] or an [[unit:orion]], for ${$(T.drone.cost)}. It circles a place you pick for ${SPY.over} seconds, shows everything within ${T.drone.sight} m, and flies home. The next one is ready ${T.drone.time} seconds later.</p><ul><li>You can send it on to another place while it is up.</li><li>Only missiles and air defence can hit it.</li><li>No power or no radar: no drone.</li></ul><h2>Snipers</h2><p>${now}A [[unit:sniper]] or an [[unit:svdm-sniper]] is one man, and hard to spot. While he lies still, enemies make him out only from ${T.sniper.spot} m (Proposed).</p><ul><li>While he walks, he can be seen as far off as any soldier.</li><li>A shot gives him away for ${T.sniper.shown} seconds.</li><li>A spy drone finds him.</li><li>By himself he fires only at soldiers. Told to attack a vehicle he does, and barely scratches it.</li><li>Your own sniper has a broken ring round him while he is hidden.</li></ul>`,
  },
  {
    id: 'suppression',
    title: 'Pinned down',
    about: 'How machine gun teams stop soldiers from fighting back',
    body: `<p>${now}Decided by the owner:</p><ul><li>A machine gun team, the [[unit:m249-team]] or [[unit:pkp-team]], pins enemy soldiers. They take cover and can't shoot back.</li><li>The squad is free <b>1 second</b> after the fire stops, whatever the reason: the gunners are killed, reload, or turn to someone else. Retreating also ends it.</li><li>The belt holds <b>200 rounds</b>. Changing it is the moment to act.</li></ul><p>Also how it works now. The numbers are proposed:</p><ul><li>A team has to stand still for ${PIN.setup} seconds before it can pin. On the move it shoots, but pins nobody.</li><li>About ${PIN.after} seconds of fire pins a squad. A shot that lands within ${PIN.near} metres counts, even when it misses.</li><li>A pinned squad lies flat. It can't move, takes half damage and can't take an oil well or build.</li><li><b>Retreat</b>, the button or the ${DATA.keys.battle.retreat.toUpperCase()} key, sends it running to the nearest barracks or command centre. It takes no orders until it gets there.</li><li>Anything with armour can't be pinned, and nor can soldiers inside a vehicle.</li></ul>`,
  },
  {
    id: 'movement',
    title: 'Speed and roads',
    about: 'How fast units are, and what slows them',
    body: `<p>${now}A unit's speed is for open country. Vehicles are <b>${ROAD} times</b> as fast on a road. Walls, fences and houses stop every ground unit, and the route-finder goes round them. Tanks push trees over. Other vehicles drive round them.</p><h2>Houses</h2><ul><li>Click a house with soldiers selected and they go in, by the door or a window. A helicopter with soldiers on board lets them down onto the roof on ropes.</li><li>Inside, each man fires from a window of his own, and only ${Math.round(HOUSE.bullet * 100)}% of a bullet and ${Math.round(HOUSE.blast * 100)}% of an explosion gets through (Proposed).</li><li>Send soldiers into a house the enemy holds and they fight from room to room, until one side is left. The winner holds it. Whoever was there first fights ${Math.round((HOUSE.edge - 1) * 100)}% better (Proposed).</li><li>They come out when you send them somewhere else. Ruins can't be entered.</li></ul>${table(
      ['Unit', 'Across country', 'On a road'],
      both
        .filter(t => t.move)
        .sort((a, b) => b.speed - a.speed)
        .map(t => [
          who(t),
          `${Math.round(t.speed * 3.6)} km/h`,
          t.move === 'vehicle' ? `${Math.round(t.speed * 3.6 * ROAD)} km/h` : '–',
        ]),
    )}<p>Speeds are lower than the real ones, so the map stays readable.</p>`,
  },
  {
    id: 'computer',
    title: 'The computer player',
    about: 'What Easy, Normal and Hard change',
    body: `<p>${now}It plays by the same rules as you: it pays, builds, sees and shoots the same way. It never cheats.</p>${table(
      ['', 'Easy', 'Normal', 'Hard'],
      [
        ['First attack', ...Object.values(LEVELS).map(l => mins(l.first))],
        ['Units it sends first', ...Object.values(LEVELS).map(l => l.send[0])],
        ['Time between attacks', ...Object.values(LEVELS).map(l => mins(l.gap))],
        ['Most fighting units', ...Object.values(LEVELS).map(l => l.army)],
        ['Seconds between decisions', ...Object.values(LEVELS).map(l => l.think)],
        ['Oil wells it goes for', ...Object.values(LEVELS).map(l => l.wells + 1)],
      ],
    )}`,
  },
  {
    id: 'strike',
    title: 'Artillery strike',
    about: 'Shells on a place you pick, and how to get away from them',
    body: `<p>${now}With a research centre, research <b>Artillery strike</b> for $${UPGRADES.artillery.cost.toLocaleString('en')}. Three howitzers and their crews then stand beside your command centre, and it can call down shells. Select it, press <b>Artillery strike</b> and pick a place, on the ground or on the small map.</p><ul><li>Costs ${price(STRIKE)} each time.</li><li>One of your units, a building or your drone has to see the place.</li><li>${STRIKE.shells} shells land within ${STRIKE.spread} m of it. The first comes after ${STRIKE.delay} seconds.</li><li>They hurt everything on the ground, <b>your own units too</b>.</li><li>The other side is warned when it has something there. If you see a red circle round your units, drive out of it at once.</li><li>The first strike is ready after ${mins(STRIKE.first)}, the next ${mins(STRIKE.time)} after the last.</li></ul>`,
  },
  {
    id: 'winning',
    title: 'Winning, and playing a match',
    about: 'The aim, and how a match usually goes',
    body: `<p>${now}Destroy every enemy building. A side with no buildings left has lost.</p><p>${now}New here? Press <b>Play your first battle</b> where you choose your side. It shows one step at a time, and the enemy doesn't attack (Proposed).</p><h2>A good start</h2><ol><li>Make engineers at the command centre.</li><li>Build a supply centre close to the supplies at your base.</li><li>Add a barracks, buy “${UPGRADES.flags.name}” and send a rifle squad to the oil well at your base.</li><li>Add a power plant, then a war factory. Its vehicles need oil.</li><li>Take more oil wells, and build a second supply centre beside other supplies: they never run out, but more places bring money in faster.</li><li>Scout before you attack, and bring air defence with your tanks.</li><li>With money to spare, give rifle squads rockets, build a research centre for better armour, and send a loaded supply truck with your army.</li></ol><h2>Quick battle</h2><p>${now}Choose <b>Quick</b> under Battle before you start, for a shorter fight. It differs from a normal battle in these ways only, for both sides (Proposed):</p><ul><li>You start with <b>${$(DATA.game.quick.money)}</b> of supplies instead of ${$(MONEY.start)}.</li><li>Buildings, units and upgrades take <b>${Math.round(DATA.game.quick.time * 100)}%</b> of the usual time to make.</li><li>Buildings have <b>${Math.round(DATA.game.quick.house * 100)}%</b> of their usual hitpoints.</li><li>The computer player waits <b>${Math.round(DATA.game.quick.attack * 100)}%</b> as long before and between its attacks.</li></ul><h2>Challenges</h2><p>${now}Press <b>Challenges</b> where you choose your side, for a battle against the computer with a goal of its own (Proposed):</p><ul>${Object.values(
      CHALLENGES,
    )
      .filter(c => !c.lesson)
      .map(c => `<li><b>${c.name}.</b> ${c.note}.</li>`)
      .join(
        '',
      )}</ul><p>No battle has a time limit. It goes on until one side has no buildings left, or gives up.</p><p>More: [[base]], [[money]], [[combat]].</p>`,
  },
  {
    id: 'first-person',
    title: 'Zooming in to a unit',
    about: 'Taking control in first person',
    body: `<p>${plan}You can already do it in the unit viewer, but not in a battle. Decided for the game:</p><ul><li>Select a unit and scroll in. The camera moves in one go from above into its first-person view, and you control it directly.</li><li>Scroll out to go back.</li><li>If it is destroyed, the camera returns to the command view. You never jump into another unit by yourself.</li><li>In a squad you control the leader.</li></ul>`,
  },
  {
    id: 'states',
    title: 'Decided, Proposed, and “in the battle”',
    about: 'What the labels in this wiki mean',
    body: `<ul><li><b class="now">In the battle now</b>: works today when you press Play.</li><li><b class="d">Decided</b>: the owner has chosen this. It may not be built yet.</li><li><b class="p">Proposed</b>: a starting point, free to change.</li><li><b class="plan">Planned, not built yet</b>: the battle doesn't do this today.</li></ul><p>Where a unit's written rules and the battle give different numbers, the battle's are what you play with.</p><h2>Ideas and jobs</h2><p>What is still to come is on GitHub, one <a href="https://github.com/Fishy-Games/Generals/issues">issue</a> for each idea. Anyone may add one, or take one and work on it at their own pace.</p>`,
  },
];
export const GLOSSARY = [
  ['Accuracy', 'The chance that a shot hits. Lower against moving targets', 'combat'],
  ['Active protection', 'A system on a tank that shoots down incoming missiles'],
  [
    'Advance',
    'An order to move somewhere and stop to fight whatever turns up on the way. The Attack button without a target',
  ],
  ['Air defence', 'Vehicles and sites that shoot down aircraft', 'unit:stryker-shorad'],
  ['Ammunition', 'Shells, rounds and missiles. Limited: units get more at base or at a supply point', 'ammunition'],
  [
    'Armour type',
    'Which of five kinds of target a unit is: tank, vehicle, soldier, helicopter or building. It decides how much each weapon hurts it',
    'combat',
  ],
  ['Artillery strike', 'Shells on a place you pick, called from the command centre', 'strike'],
  ['Autoloader', 'A machine that loads a gun. The T-90M has one under its turret', 'unit:t-90m'],
  ['Belt', 'Rounds linked in a strip for a machine gun. Decided: 200 rounds for machine gun teams', 'suppression'],
  ['Big hall', 'The last airfield upgrade, for an AC-130 or Tu-95', 'aircraft'],
  ['Cache', 'Another word for a supply point', 'money'],
  ['Build range', 'How far from a command centre you can build', 'base'],
  ['Capture', 'Taking an oil well by keeping a rifle squad beside it', 'money'],
  ['Command view', 'The view from above, where you give orders'],
  ['Counter', 'A unit that beats another kind well', 'combat'],
  ['Crewman', 'One man who got out of a destroyed vehicle. He can take over another one', 'veterans'],
  ['Damage', "What one hit takes off a target's hitpoints", 'combat'],
  ['Damage a second', 'Damage divided by reload time. The fairest way to compare two guns', 'compare'],
  ['Decided', 'Chosen by the owner', 'states'],
  ['Derrick', "The game's name for an oil well", 'money'],
  ['Drum', 'A round magazine, such as the 30 grenades on the Chaborz', 'unit:chaborz-m3'],
  ['ERA', 'See reactive armour'],
  ['Fire and forget', 'A missile that finds the target by itself once fired, such as the Javelin', 'unit:javelin-team'],
  ['Flares', 'Hot decoys that an aircraft drops when a missile is close. For now they are only for show'],
  ['Follow', 'An order for a supply truck to go with your army', 'trucks'],
  ['Fog of war', 'The part of the map none of your units can see', 'sight'],
  ['Guided by hand', 'A missile the gunner has to steer until it hits, such as the Kornet', 'unit:kornet-team'],
  ['Guard', 'An order to stay near a place or a unit and fight what comes close', 'watch'],
  ['Hangar', 'Room for one plane at an airfield. Four at most', 'aircraft'],
  ['Heliport', 'Makes helicopters. They land here to rearm', 'aircraft'],
  ['Field hospital', 'A building that heals soldier squads and replaces their lost men', 'healing'],
  ['Hitpoints', 'How much damage a unit can take. Also called health. A tank has 1,000', 'combat'],
  ['Hold', 'An order to stay put and only fire at what is in range'],
  [
    'Stance',
    `What a unit does by itself. Aggressive: it goes after enemies up to ${CHASE} m away. Defensive: at most ${CLOSE} m further than its weapons reach, then back. Hold ground: it fires but stays. Hold fire: it waits for your order to attack`,
  ],
  ['Hull', 'The body of a tank, below the turret'],
  ['Line of sight', 'A clear straight line between two units. Without it neither can shoot', 'sight'],
  ['Loader', 'The soldier who loads a tank gun by hand', 'unit:m1a2-abrams'],
  ['Magazine', 'The rounds ready in a gun before it has to be changed', 'ammunition'],
  ['Medic', 'A soldier who heals other soldiers who stand near him', 'healing'],
  ['Mobile command post', 'A truck from the war factory that unpacks once into a command centre', 'base'],
  ['Patrol', 'An order to go to and fro between two points', 'watch'],
  ['Pinned', "Soldiers under machine gun fire who can't shoot back", 'suppression'],
  ['Power', 'Made by power plants and used by most buildings', 'base'],
  ['Proposed', 'A starting point, free to change', 'states'],
  ['Queue', 'What a building has been told to make, up to 5 at a time', 'base'],
  ['Radar', 'Lets air defence find aircraft from further away', 'sight'],
  ['Range', 'The furthest a weapon can hit, in metres. Fired at something further away, the shot falls short', 'range'],

  ['Rally point', 'Where new units go when they leave a building', 'base'],
  ['Reactive armour', 'Blocks on a vehicle that burst outwards and break up a missile'],
  ['Ready rounds', 'The part of the ammunition that can be fired before something has to be fetched', 'ammunition'],
  ['Rearm', 'To get new ammunition at base', 'ammunition'],
  ['Reload', 'The wait between two shots of one weapon', 'ammunition'],
  ['Repair', 'Engineers bring a building or a vehicle back to full hitpoints', 'unit:combat-engineer'],
  ['Repair by truck', 'A supply truck with a load slowly mends vehicles that stand beside it', 'trucks'],
  ['Research centre', 'A building that sells better armour for your whole side', 'upgrades'],
  ['Rocket', 'Flies straight and drops, like a shell. A missile steers, a rocket does not', 'ammunition'],
  ['RPG', "A soldier's rocket launcher", 'unit:motor-rifleman'],
  ['Sight', 'How far a unit can see', 'sight'],
  ['Sling load', 'A vehicle or supplies carried under a helicopter', 'unit:ch-47-chinook'],
  ['Spy drone', 'An aircraft without weapons that shows a place for a minute', 'sight'],
  ['Squad', 'A group of soldiers that counts as one unit. The leader is the one you control'],
  ['Stealth', 'Being seen only from close by', 'unit:f-22-raptor'],
  ['Supply point', 'Where trucks fetch supplies', 'money'],
  ['Suppression', 'See pinned', 'suppression'],
  ['Time to kill', "How long one unit needs to destroy another when it keeps firing. On every unit's page", 'combat'],
  ['Turret', 'The part of a vehicle that turns with the gun'],
  ['Turret ring', 'The gap between turret and hull. A weak zone'],
  ['Upgrade', 'Something you pay for that makes units or a building better', 'upgrades'],
  ['Veteran', 'A unit that has destroyed enemies and gained a rank', 'veterans'],
  ['Weak zone', 'A side or part that takes more damage than the rest', 'combat'],
  ['Well', 'See derrick', 'money'],
];
