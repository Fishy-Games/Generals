# Sounds for every asset and action (issues #66 and #128)

Owner instruction 2026-12-26: look for sounds for all assets and potential
actions in the project. This set extends the original 24 first-person sounds
(PR #135) to **199 files, 7.27 MB total**, mono 44.1 kHz
OGG Vorbis, normalised about -16 LUFS (UI/alerts/ambient quieter, noted per
entry), peaks below -1 dB. Every registered asset (74) and every action we
could see — weapons and reload steps, engines, rotors, missiles, explosions
and impacts, construction, capture, supply and oil economy, healing and
repair, infantry movement, orders/UI, alerts, win/lose, ambient — has a
sound below or an honest gap. `sources.json` is the record required by
AGENTS.md "Sound": exact source page, author, licence, what was changed,
true equipment or nearest real relative, and the before-selling
classification. Credit-required audio (CC BY 4.0 and CC BY 3.0) is approved
by the owner (2026-12-25) with the credit in the database; NC/SA/ND and
anything from another game, film or show are excluded.

**Delivery note:** new .ogg files arrive as `<name>.ogg.b64` text (the
route the owner confirmed 2026-12-25). Claude: decode each to
`assets/sound/<name>.ogg`, check size/duration against `sources.json`,
commit the .ogg files, delete the .b64 files, run `npm run sources`
(ASSETS.md) and `npm run check`, then merge. Nearest-relative notes should
also go into each unit's RULES.md at integration (#66/#128).

Music and spoken order answers remain a separate owner decision (#66);
the only musical items are two CC0 win/lose jingles, easy to drop.

## Coverage

### AC-130
- turboprop engine loop — `ac130-turboprop-loop.ogg` (true, CC0)
- turboprop flyby — `ac130-turboprop-flyby.ogg` (true, CC BY 4.0)
- 105mm howitzer shot — `ac130-105mm-howitzer.ogg` (relative, CC0)
- 40mm Bofors burst — `ac130-40mm-bofors-burst.ogg` (relative, CC0)
- 25mm GAU-12 burst — `ac130-25mm-gau12-burst.ogg` (true, US public domain)
### AH-64 Apache
- rotor idle/hover loop — `ah64-rotor-loop.ogg` (true, US public domain)
- flyby/pass — `ah64-flyby.ogg` (true, CC0)
- 30mm M230 chain gun burst — `ah64-m230-burst.ogg` (relative, CC0)
- Hellfire launch — `ah64-hellfire-launch.ogg` (relative, CC0)
- Hydra 70 rocket salvo — `ah64-hydra-salvo.ogg` (relative, CC0)
### AK-12 (Russia rifle squad)
- single shot — `ak12-shot.ogg` (relative, CC0)
- auto burst — `ak12-auto.ogg` (relative, CC0)
- reload magazine out — `ak12-reload-mag-out.ogg` (true, CC0)
- reload magazine in — `ak12-reload-mag-in.ogg` (true, CC0)
- bolt / charging handle cycle — `ak12-bolt.ogg` (relative, CC0)
### Air defence & MG nests
- air defence missile launch (USA) — `aa-launch-usa.ogg` (relative, CC0)
- air defence missile launch (Russia) — `aa-launch-russia.ogg` (relative, CC0)
- machine gun nest burst (USA .50 M2) — `mg-nest-usa.ogg` (true, CC0)
- machine gun nest burst (Russia Kord/PKT) — `mg-nest-russia.ogg` (relative, CC0)
### Alerts
- base under attack alarm — `base-under-attack.ogg` (relative, CC0)
- unit lost blip — `unit-lost.ogg` (relative, CC0)
- low power warning — `low-power.ogg` (relative, CC0)
- insufficient funds buzz — `insufficient-funds.ogg` (relative, CC0)
### Ambient
- desert wind loop — `ambient-desert-wind-loop.ogg` (true, CC0)
- distant battle rumble loop — `ambient-distant-battle-loop.ogg` (relative, CC0)
- birds loop — `ambient-birds-loop.ogg` (true, CC0)
### BMM-80 ambulance
- engine idle loop — `bmm80-engine-idle.ogg` (relative, CC0)
- engine start/rev — `bmm80-drive.ogg` (relative, CC0)
### BMP-3
- 30mm cannon burst — `bmp3-30mm-burst.ogg` (true, CC BY 4.0)
- 100mm cannon shot — `bmp3-100mm-shot.ogg` (relative, CC0)
- ATGM launch — `bmp3-atgm-launch.ogg` (relative, CC0)
- engine idle loop — `bmp3-engine-idle.ogg` (true, CC BY 4.0)
- drive loop — `bmp3-drive.ogg` (true, CC BY 4.0)
### Buildings (power/radar/research)
- power plant generator hum loop — `power-plant-hum-loop.ogg` (relative, CC0)
- radar ping / sweep beep — `radar-ping.ogg` (relative, CC0)
- research complete blip — `research-complete.ogg` (relative, CC0)
### Buildings (shared)
- construction loop — `construction-loop.ogg` (relative, CC0)
- building complete — `building-complete.ogg` (relative, CC0)
- building destroyed / collapse — `building-destroyed.ogg` (relative, CC0)
- building damaged fire crackle loop — `building-fire-loop.ogg` (relative, CC0)
### Buildings (support)
- repair bay welding loop — `repair-welding-loop.ogg` (true, CC0)
- hospital heal ambience / monitor beep — `hospital-heal.ogg` (relative, CC0)
- barracks door / train complete — `barracks-complete.ogg` (relative, CC0)
### CH-47 Chinook
- twin-rotor loop — `ch47-rotor-loop.ogg` (true, CC BY 4.0)
- rear ramp hydraulics — `ch47-ramp-hydraulics.ogg` (relative, CC0)
- undersling hook/chain clank — `ch47-hook-clank.ogg` (relative, CC0)
- flyby/pass — `ch47-flyby.ogg` (true, CC BY 4.0)
### Chaborz-M3 buggy
- PKP/PKM machine gun burst — `chaborz-pkm-burst.ogg` (true, CC BY 4.0)
- engine idle loop — `chaborz-engine-idle.ogg` (relative, CC0)
- engine start/rev — `chaborz-drive.ogg` (relative, CC0)
### Combat engineer
- construction hammering — `engineer-build-hammer.ogg` (relative, CC0)
- repair tool (ratchet wrench) — `engineer-repair-wrench.ogg` (relative, CC0)
- demolition charge plant / arm — `engineer-demolition-plant.ogg` (relative, CC0)
- demolition detonation (small) — `engineer-demolition-detonation.ogg` (relative, CC0)
- mine plant click — `engineer-mine-plant.ogg` (relative, CC0)
### Combat medic
- heal (medical bag zipper) — `medic-heal-zipper.ogg` (relative, CC0)
- defibrillator charge + shock — `medic-defibrillator.ogg` (relative, CC0)
### DPV buggy
- .50 cal M2 burst — `dpv-50cal-burst.ogg` (true, CC0)
- engine idle loop — `dpv-engine-idle.ogg` (relative, CC0)
- drive pass — `dpv-drive.ogg` (relative, CC0)
### Economy
- capture point tick — `capture-tick.ogg` (relative, CC0)
- capture flag raise — `flag-raise.ogg` (relative, CC0)
- oil derrick pump loop — `oil-pump-loop.ogg` (true, CC0)
- oil income tick — `oil-income-tick.ogg` (relative, CC0)
- supply loading (forklift) — `supply-loading.ogg` (relative, CC0)
- supply unloading (crates) — `supply-unloading.ogg` (relative, CC0)
- cash/supplies received — `supplies-received.ogg` (relative, CC0)
### Events (explosions)
- explosion small (grenade/mortar) — `explosion-small.ogg` (true, CC0)
- explosion medium (shell/ATGM) — `explosion-medium.ogg` (true, CC0)
- explosion large (bomb/building) — `explosion-large.ogg` (true, CC0)
- vehicle explosion — `vehicle-explosion.ogg` (relative, CC0)
- vehicle fire loop — `vehicle-fire-loop.ogg` (relative, CC0)
### Events (impacts)
- impact dirt — `impact-dirt.ogg` (relative, CC0)
- impact metal clang — `impact-metal.ogg` (relative, CC0)
- ricochet whine — `ricochet.ogg` (relative, CC0)
- shell incoming whistle — `shell-whistle.ogg` (relative, CC0)
- artillery distant boom — `artillery-distant.ogg` (relative, CC0)
### Events (win/lose)
- win sting — `win-sting.ogg` (relative, CC0)
- lose sting — `lose-sting.ogg` (relative, CC0)
### F-22 Raptor
- engine idle/taxi loop — `f22-engine-idle.ogg` (true, US public domain)
- takeoff/afterburner pass — `f22-afterburner.ogg` (true, US public domain)
- flare launch — `f22-flare.ogg` (relative, CC0)
- M61 Vulcan cannon burst — `f22-m61-vulcan-burst.ogg` (true, CC0)
- AIM-120/AIM-9 missile launch — `f22-missile-launch.ogg` (relative, CC0)
### Generic air
- bomb whistle — `bomb-whistle.ogg` (relative, CC0)
- bomb drop — `bomb-drop-release.ogg` (relative, CC0)
- jet flyby pass (subsonic) — `jet-flyby-pass.ogg` (true, CC0)
- jet flyby close pass — `jet-flyby-close.ogg` (true, CC BY 4.0)
- sonic boom — `sonic-boom.ogg` (relative, CC0)
- missile flyby whoosh — `missile-flyby-whoosh.ogg` (relative, CC0)
- chaff/flare dispenser pop — `chaff-flare-pop.ogg` (relative, CC0)
### Generic helicopter
- flare/chaff dispenser pop — `heli-flare-pop.ogg` (relative, CC BY 4.0)
- rotor wash/dust loop — `heli-rotor-wash.ogg` (relative, US public domain)
- turbine start whine — `heli-turbine-start.ogg` (relative, CC0)
### HEMTT truck
- engine idle loop — `hemtt-engine-idle.ogg` (relative, CC0)
- drive/accelerate — `hemtt-drive.ogg` (relative, CC0)
### Infantry (shared)
- footsteps gravel/dirt loop — `infantry-footsteps-gravel.ogg` (relative, CC0)
- footsteps grass loop — `infantry-footsteps-grass.ogg` (relative, CC0)
- running kit/clothing rustle loop — `infantry-run-kit-rustle.ogg` (relative, CC0)
- prone/crouch shuffle (crawl) — `infantry-prone-shuffle.ogg` (relative, CC0)
- jump land thud — `infantry-jump-land.ogg` (relative, CC0)
- climb-in vehicle clamber — `infantry-climb-in-vehicle.ogg` (relative, CC0)
- getting hit / death fall (non-graphic) — `infantry-death-fall.ogg` (relative, CC0)
- grenade throw pin + spoon — `infantry-grenade-pin.ogg` (relative, CC0)
- grenade explosion (small) — `infantry-grenade-explosion.ogg` (relative, CC0)
### Javelin team
- launch (soft-launch pop + flight motor) — `javelin-launch.ogg` (true, US public domain)
- CLU beep / lock tone — `javelin-clu-lock.ogg` (relative, CC0)
### Ka-226T
- light coaxial rotor loop — `ka226-rotor-loop.ogg` (relative, CC BY 4.0)
### Ka-52
- coaxial rotor loop — `ka52-rotor-loop.ogg` (true, CC BY 4.0)
- 30mm 2A42 burst — `ka52-2a42-burst.ogg` (relative, CC0)
- Vikhr missile launch — `ka52-vikhr-launch.ogg` (true, CC BY 4.0)
- S-8 rocket salvo — `ka52-s8-salvo.ogg` (relative, CC BY 4.0)
- flyby/pass — `ka52-flyby.ogg` (true, CC BY 4.0)
### KamAZ-6350
- engine idle loop — `kamaz-engine-idle.ogg` (relative, CC0)
- drive loop — `kamaz-drive.ogg` (relative, CC0)
### Kornet team
- ATGM launch — `kornet-launch.ogg` (relative, CC0)
- reload launch-tube clank — `kornet-reload-tube-clank.ogg` (relative, CC0)
### M1A2 Abrams
- main gun fire — `abrams-gun-fire.ogg` (true, US public domain)
- turbine start — `abrams-engine-start.ogg` (relative, CC0)
- engine idle loop — `abrams-engine-idle.ogg` (true, US public domain)
- drive/move loop — `abrams-drive.ogg` (true, US public domain)
- coaxial M240 burst — `abrams-coax-m240.ogg` (true, US public domain)
- shell loading — `abrams-shell-loading.ogg` (relative, CC0)
### M1A2 Abrams / T-90M
- turret traverse whine — `turret-traverse.ogg` (relative, CC0)
- hatch clang — `tank-hatch-clang.ogg` (relative, CC0)
### M2 Bradley
- 25mm cannon burst — `bradley-25mm-burst.ogg` (true, CC0)
- TOW missile launch — `bradley-tow-launch.ogg` (true, US public domain)
- engine idle loop — `bradley-engine-idle.ogg` (true, US public domain)
- drive loop — `bradley-drive.ogg` (true, US public domain)
### M249 team
- burst fire — `m249-burst.ogg` (true, CC BY 4.0)
- reload feed cover open — `m249-reload-cover-open.ogg` (relative, CC BY 4.0)
- reload belt lay — `m249-reload-belt-lay.ogg` (relative, CC BY 4.0)
- reload charge — `m249-reload-charge.ogg` (relative, CC BY 4.0)
### M4 carbine (USA rifle squad)
- single shot — `m4-shot.ogg` (true, CC0)
- auto burst — `m4-auto.ogg` (true (constructed burst), CC0)
- reload magazine out — `m4-reload-mag-out.ogg` (relative, CC0)
- reload magazine in — `m4-reload-mag-in.ogg` (relative, CC0)
- charging handle / bolt cycle — `m4-bolt.ogg` (relative, CC0)
### M997 Humvee ambulance
- engine idle loop — `humvee-engine-idle.ogg` (true, US public domain)
- drive loop — `humvee-drive.ogg` (true, US public domain)
- door slam — `humvee-door-slam.ogg` (relative, CC0)
### MH-6 Little Bird
- light rotor loop — `mh6-rotor-loop.ogg` (relative, CC0)
- M134 minigun burst — `mh6-minigun-burst.ogg` (true, CC0)
### MQ-9 Reaper
- Rotax piston-prop loop — `mq9-rotax-prop-loop.ogg` (relative, CC0)
- Hellfire launch — `mq9-hellfire-launch.ogg` (true, CC0)
### Mi-26
- heavy rotor loop — `mi26-rotor-loop.ogg` (relative, CC BY 4.0)
- rear ramp hydraulics — `mi26-ramp-hydraulics.ogg` (relative, CC0)
### Mi-8
- rotor loop — `mi8-rotor-loop.ogg` (true, CC BY 4.0)
- door PKT/PKM burst — `mi8-pkt-burst.ogg` (true, CC BY 4.0)
- sliding cabin door — `mi8-sliding-door.ogg` (relative, CC BY 4.0)
- takeoff/hover pass — `mi8-takeoff.ogg` (true, CC BY 4.0)
### Orion drone
- piston-prop loop — `orion-piston-prop-loop.ogg` (relative, CC0)
- small missile release — `orion-missile-release.ogg` (relative, CC0)
### PKP team
- burst fire — `pkp-burst.ogg` (relative, CC BY 3.0)
- reload feed cover open — `pkp-reload-cover-open.ogg` (relative, CC BY 4.0)
- reload belt lay — `pkp-reload-belt-lay.ogg` (relative, CC BY 4.0)
- reload charge — `pkp-reload-charge.ogg` (relative, CC0)
### Pantsir-S1
- twin 30mm cannon burst — `pantsir-30mm-burst.ogg` (true, CC BY 4.0)
- 57E6 missile launch — `pantsir-missile-launch.ogg` (true, CC BY 4.0)
- engine idle loop — `pantsir-engine-idle.ogg` (true, CC BY 4.0)
- drive loop — `pantsir-drive.ogg` (true, CC BY 4.0)
### Russia mobile command post
- generator hum loop — `russia-command-generator.ogg` (relative, CC0)
### SVDM sniper
- shot — `svdm-shot.ogg` (relative, CC BY 4.0)
- bolt / charging handle cycle — `svdm-bolt.ogg` (relative, CC BY 3.0)
- reload — `svdm-reload.ogg` (relative, CC BY 3.0)
### Sapper
- construction hammering — `sapper-build-hammer.ogg` (relative, CC BY 4.0)
### Stryker SHORAD
- 30mm cannon burst — `stryker-30mm-burst.ogg` (relative, US public domain)
- Stinger missile launch — `stryker-stinger-launch.ogg` (true, US public domain)
- engine idle loop — `stryker-engine-idle.ogg` (true, US public domain)
- drive loop — `stryker-drive.ogg` (true, US public domain)
### Su-57
- engine idle/taxi loop — `su57-engine-idle.ogg` (relative, CC BY 4.0)
- takeoff/afterburner — `su57-afterburner.ogg` (relative, CC BY 4.0)
- flare launch — `su57-flare.ogg` (relative, CC0)
- GSh-30-1 cannon burst — `su57-gsh30-cannon-burst.ogg` (relative, CC0)
- missile launch — `su57-missile-launch.ogg` (relative, CC0)
### T-90M
- main gun fire — `t90m-gun-fire.ogg` (true (T-90A), CC BY 4.0)
- diesel start — `t90m-engine-start.ogg` (relative, CC0)
- engine idle loop — `t90m-engine-idle.ogg` (true, CC BY 4.0)
- drive/move loop — `t90m-drive.ogg` (true, CC BY 4.0)
- coaxial PKT burst — `t90m-coax-pkt.ogg` (relative, CC BY 4.0)
### Tu-95
- NK-12 turboprop loop — `tu95-nk12-turboprop-loop.ogg` (true, CC BY 4.0)
- bomb bay doors — `tu95-bomb-bay-doors.ogg` (relative, CC0)
- bomb drop whistle/fall — `tu95-bomb-drop-whistle.ogg` (relative, CC0)
### UH-60 Black Hawk
- rotor hover loop — `uh60-rotor-loop.ogg` (true, CC0)
- door M134 minigun burst — `uh60-minigun-burst.ogg` (true, CC0)
- sliding cabin door — `uh60-sliding-door.ogg` (relative, CC BY 4.0)
- fast-rope / rappel rotor wash — `uh60-fast-rope-wash.ogg` (relative, CC0)
### UI
- UI click — `ui-click.ogg` (relative, CC0)
- select unit blip — `ui-select.ogg` (relative, CC0)
- order move ack beep — `ui-order-move.ogg` (relative, CC0)
- order attack ack — `ui-order-attack.ogg` (relative, CC0)
- build queue tick — `ui-build-queue.ogg` (relative, CC0)
- error buzz — `ui-error.ogg` (relative, CC0)
- menu hover — `ui-hover.ogg` (relative, CC0)
### USA mobile command post
- generator hum loop — `usa-command-generator.ogg` (relative, CC0)
### USA sniper
- shot (unsuppressed) — `usa-sniper-shot.ogg` (true, CC0)
- shot (suppressed) — `usa-sniper-suppressed-shot.ogg` (relative, CC0)
- bolt cycle — `usa-sniper-bolt.ogg` (relative, CC0)
- reload — `usa-sniper-reload.ogg` (relative, CC0)

## Honest gaps (no licence-clean true recording found; nearest relative used)

- True Mi-26, Ka-226T and MH-6 rotor; M230 and 2A42 cannon bursts
  (constructed from a real chain-gun shot, faction rates differ);
  Hellfire/Hydra/S-8 true launch audio; aircraft flare/chaff dispenser pop.
- True AIM-120/9, Su-57 weapons, GSh-30-1, AC-130 105 mm M102 and 40 mm
  Bofors, Tu-95 bomb bay, Orion weapons. MQ-9 loop is a Rotax-family
  piston-prop (MQ-1 character); the real MQ-9 is a TPE331 turboprop —
  swap if the owner wants the true Reaper sound.
- True BMP-3 100 mm 2A70 and 9M117 ATGM, XM914 burst, several truck/buggy
  engines, Abrams breech/T-90M autoloader, turret traverse, tank hatch,
  HEMTT supply load/unload clunks (dropped rather than faked).
- True PKP (suppressed PKM used — same action), Kornet launch, Javelin CLU
  lock tone (designed), casualty groan (omitted: no tasteful clean source).
- True Patriot/NASAMS and S-400 launches, Kord/PKT nest gun.

## Before selling

Owner instruction 2026-12-25: note any audio with issues so it can be
replaced or fixed if the game is ever sold. Every `sources.json` entry
carries `commercial` + `saleNote`; the checker requires them.

- **Credit-required (42, fine to sell with in-game credit):**
  `t90m-gun-fire.ogg`, `t90m-engine-idle.ogg`, `t90m-drive.ogg`, `su57-engine-idle.ogg`, `su57-afterburner.ogg`, `bmp3-30mm-burst.ogg`, `bmp3-engine-idle.ogg`, `bmp3-drive.ogg`, `pantsir-30mm-burst.ogg`, `pantsir-missile-launch.ogg`, `pantsir-engine-idle.ogg`, `pantsir-drive.ogg`, `chaborz-pkm-burst.ogg`, `t90m-coax-pkt.ogg`, `ka52-rotor-loop.ogg`, `ka52-vikhr-launch.ogg`, `ka52-s8-salvo.ogg`, `ka52-flyby.ogg`, `uh60-sliding-door.ogg`, `mi8-rotor-loop.ogg`, `mi8-pkt-burst.ogg`, `mi8-sliding-door.ogg`, `mi8-takeoff.ogg`, `ch47-rotor-loop.ogg`, `ch47-flyby.ogg`, `mi26-rotor-loop.ogg`, `ka226-rotor-loop.ogg`, `heli-flare-pop.ogg`, `ac130-turboprop-flyby.ogg`, `tu95-nk12-turboprop-loop.ogg`, `jet-flyby-close.ogg`, `m249-burst.ogg`, `m249-reload-cover-open.ogg`, `m249-reload-belt-lay.ogg`, `m249-reload-charge.ogg`, `pkp-burst.ogg`, `pkp-reload-cover-open.ogg`, `pkp-reload-belt-lay.ogg`, `svdm-shot.ogg`, `svdm-bolt.ogg`, `svdm-reload.ogg`, `sapper-build-hammer.ogg`.
  Build the credits screen from the `credit` fields; no endorsement implied.
- **Re-verify before sale (5):** `m4-reload-mag-out.ogg`, `m4-reload-mag-in.ogg`, `m4-bolt.ogg`, `ak12-reload-mag-out.ogg`, `ak12-reload-mag-in.ogg`
  (see per-entry saleNote: M4 reload CC0 via secondary listings; AK-12
  clicks CC0 sample of a CC BY original).
- **Clear:** the rest (CC0 / US public domain). Freesound files came from
  HQ preview MP3s; re-download originals for quality if selling. US
  public-domain files: do not imply government endorsement.

## Choosing between sounds

People judge the sounds on the [soundboard](https://fishy-games.github.io/Generals/soundboard.html):
"Suits" or "Doesn't suit" with a reason, an order where there are several, and
the page of a better one if they found it. "Send my choices" opens a request on
GitHub. Then, for Muse or Claude:

1. `npm run sounds -- <number of the request>` puts the choices into
   `sources.json`. It only takes requests from the team.
2. `npm run sounds` lists what still has to be found, why, and which pages to try.
3. Find up to three others for each. Check the licence on the page itself. The
   true equipment comes first, then its nearest real relative.
4. Add each as a file of its own, such as `m4-shot-2.ogg`, with its own entry in
   `sources.json`: exactly the same `unit` and `event`, and the next `rank`
   (the first one gets `"rank": 1`). Leave the flag on the old one.
5. The soundboard then shows them side by side, and people put them in order.
   Rank 1 is the one the game uses.
6. Once one is chosen, delete the files and entries that lost. If a flag's
   sound is replaced, its flag goes with it.

A tool that can only push text sends a sound as `<name>.ogg.b64`; Claude turns it
back and checks it.

## Before selling

Owner instruction 2026-12-25: if the game is ever sold, note any audio with
issues so it can be replaced or fixed then. Every entry in `sources.json`
therefore carries `commercial` (`clear`, `credit-required`, or
`reverify-before-sale`) and a `saleNote`. The checker requires the field.

- **Credit-required (fine to sell with credit):** `su57-engine-idle.ogg`,
  `su57-afterburner.ogg`, `t90m-gun-fire.ogg`, `t90m-engine-idle.ogg`,
  `t90m-drive.ogg` (CC BY 4.0). Build the in-game credits screen from
  the `credit` fields in `sources.json`; no endorsement implied.
- **Re-verify before sale:** `m4-reload-mag-out.ogg`, `m4-reload-mag-in.ogg`,
  `m4-bolt.ogg` (CC0 corroborated via secondary listings, source page was
  truncated - confirm CC0 on Freesound 263513 or replace);
  `ak12-reload-mag-out.ogg`, `ak12-reload-mag-in.ogg` (CC0 sample of a
  CC BY original with stated permission - confirm the permission is
  documented, else credit under CC BY or replace).
- **Clear:** the other 14 (CC0 / US public domain). Nearest-relative and
  constructed-burst notes are authenticity, not licence issues. Freesound
  files came from HQ preview MP3s; re-download originals for quality if
  selling. US public-domain files: do not imply government endorsement.

## Size budget (owner, 2026-12-25)

Audio must not bloat the repo. Current set: 199 files, about 7.3 MB total -
small next to the ~164 MB website, so **no Git LFS and no external hosting**:
LFS adds bandwidth/storage quotas and another moving part for contributors,
and is only worth it for large binaries we do not have. Plain git, with caps
enforced by the checker (`tools/sources.mjs`):

- **Per file: 150 KB max. Per unit: 400 KB max, counting only the first choice of each sound. `assets/sound/` total: 25 MB max**
  (headroom for roughly 60+ units at the current ~170 KB average per unit).
- Mono, 44.1 kHz, OGG Vorbis q5. Opus would be ~40% smaller but Safari/Web
  Audio Ogg-Opus support is unreliable, so Vorbis stays for playback safety.
  Tested 2026-12-25: Vorbis q3 saves only ~22% (~0.24 MB here) and
  re-encoding lossy-to-lossy costs quality, so q5 stays; use q3 for long
  engine loops if a file would break the cap.
- Short loops (5-8 s) for engines/rotors; one-shots trimmed tight.
- Variants in code, not files: pitch/rate/gain variation at runtime
  (Web Audio playbackRate) instead of recording near-duplicates.
- Share generic sounds (flares, clicks, impacts) between units/factions
  where the real thing sounds the same; spend bytes only where the
  equipment truly differs (turbine vs diesel, M4 vs AK).
- Runtime (for #66 integration): lazy-load per unit/faction - fetch a unit's
  sounds when it is built/selected or enters first person, not all audio
  at page load.
