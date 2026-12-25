# First-person sounds (issue #128, prepared 2026-12-25)

24 files, 1.09 MB total, mono 44.1 kHz OGG Vorbis, normalised about -16 LUFS.
`sources.json` is the record required by AGENTS.md "Sound": name, page address,
author, licence, what was changed, plus unit/event and whether the recording is
the true equipment or its nearest real relative.

Licences: 17 CC0, 5 US public domain, 2 CC BY 4.0 (Su-57 engine sounds, from a
Su-35S recording). Owner decision 2026-12-25: audio that requires crediting
the source is fine to use; the credit goes in this database
(`sources.json`, `credit` field) and the game shows it, per AGENTS.md
"Sound". CC BY 4.0 is in the approved list in `tools/sources.mjs`.
Non-commercial, share-alike and no-derivatives licences are not approved.

Nearest relatives, to be noted in each unit's RULES.md when integrated:
Abrams turbine start (real jet turbine, not AGT1500); all T-90M sounds (real
tank gun/diesel, model unstated - true T-72/T-90 recordings found were CC BY);
M4 reload steps (real AR-15), M4 auto (constructed from true M4A1 single shots);
AK-12 shot (Saiga/AK-74M family), auto (AK-47), bolt (AKM-pattern), magazine
clicks are true AK-12; Su-57 engine (Su-35S AL-41 family); both flare sounds
(generic signal flare, no licence-clean aircraft dispenser recording found).

Gaps: tank shell/breech loading steps, jet cannon (M61/GSh-30-1), vehicle
getting-in/switching-on sounds, true AGT1500 start, true V-92S2 diesel.
Integration waits on #48 (first-person control) and #66 (command-view sound,
including the check that every sound has a sources.json record).
