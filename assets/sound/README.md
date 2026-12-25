# First-person sounds (issue #128, prepared 2026-12-25)

24 files, 1.09 MB total, mono 44.1 kHz OGG Vorbis, normalised about -16 LUFS.
`sources.json` is the record required by AGENTS.md "Sound": name, page address,
author, licence, what was changed, plus unit/event and whether the recording is
the true equipment or its nearest real relative. Owner instruction 2026-12-25:
every entry also records where the audio was found so its source can be
re-checked later - `source` (full page URL), `sourceSite`, `sourceId`
(Freesound/DVIDS ID or Commons filename), `author`, `licence` + `licenceUrl`,
and `accessed` date. The checker requires these fields.

Licences: 14 CC0, 5 US public domain, 5 CC BY 4.0 (Su-57 engine from a Su-35S
recording; T-90M gun/idle/drive upgraded 2026-12-25 to true T-90A/T-90M
Mil.ru recordings once credit-required audio was approved). Owner decision 2026-12-25: audio that requires crediting
the source is fine to use; the credit goes in this database
(`sources.json`, `credit` field) and the game shows it, per AGENTS.md
"Sound". CC BY 4.0 is in the approved list in `tools/sources.mjs`.
Non-commercial, share-alike and no-derivatives licences are not approved.

Nearest relatives, to be noted in each unit's RULES.md when integrated:
Abrams turbine start (real jet turbine, not AGT1500); T-90M engine start
(real tank diesel, model unstated - no true V-92S2 start found; gun is true
T-90A, idle/drive true T-90M);
M4 reload steps (real AR-15), M4 auto (constructed from true M4A1 single shots);
AK-12 shot (Saiga/AK-74M family), auto (AK-47), bolt (AKM-pattern), magazine
clicks are true AK-12; Su-57 engine (Su-35S AL-41 family); both flare sounds
(generic signal flare, no licence-clean aircraft dispenser recording found).

Gaps: tank shell/breech loading steps, jet cannon (M61/GSh-30-1), vehicle
getting-in/switching-on sounds, true AGT1500 start, true V-92S2 diesel.
Integration waits on #48 (first-person control) and #66 (command-view sound,
including the check that every sound has a sources.json record).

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

Audio must not bloat the repo. Current set: 24 files, about 1.0 MB total -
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
