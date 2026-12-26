# The online play server

This small program lets two to four people play one battle of Generals. It knows no rules of the game.
It keeps the clock: ten times a second it collects the orders that have arrived and sends them to everybody.
Every page then runs the same battle. The pages compare a short mark of the battle every 5 seconds.
If two marks differ, the battle stops and nobody wins.

- `room.js`: the rules of a room. It has no network and no timers, so it can be tested.
- `index.js`: the network part.
- `stats.js`: holds the battle records that pages send, until GitHub collects them.
- The page's side is `core/game/online.js`. The page never loads anything from this folder.

Nothing is stored on disk. There are no names and no accounts. The log has no addresses, codes or keys.

## Battle records

The game's website sends a record of each battle to `POST /stats`, without a name. `GET /stats` gives them all out.
Every hour GitHub collects them (`.github/workflows/match-report.yml`), keeps them on the branch `match-data` and
writes the issue "Match report". The server holds them in memory only, so those that came in since the last
collection are lost when it is put on again. Anybody who reads this page could send a made-up record: that is
accepted while only the team plays. **Deploy it once, as below, to switch this on.**

## Run it at home

    cd server
    npm ci
    LOCAL=1 node index.js

It listens on port 8787. In a second window, in the main folder, run `npm start`.
Then open `http://localhost:8080/play.html?line=ws://localhost:8787`.
`?line=` works only when the page itself runs on this computer.

| Variable | What it does |
|---|---|
| `PORT` | The port. Railway sets it |
| `LOCAL=1` | Also lets pages on `localhost` and `127.0.0.1` in. Never set it on Railway |

Test it with `npm run check -- online` in the main folder.

## Messages

Each message is JSON text over one WebSocket. `k` is the kind.
There are four places, `seat` 0 to 3. The army is `seat % 2`: 0 is the USA, 1 is Russia.

| Page to server | What it says |
|---|---|
| `make` `{game, seat, quick}` | A new room. `game` names the version of the rules and numbers |
| `join` `{code, game, key, from}` | Join. `key` is for a page that comes back, `from` the first turn it still needs |
| `sit` `{seat}` | Take another free place, before the start |
| `set` `{quick}`, `start` | The host only, before the start |
| `o` `{o}` | An order |
| `at` `{n, mark}` | How many turns the page has run. A mark every 50 |
| `pause` `{on}`, `bye`, `ping` `{t}` | |

| Server to page | What it says |
|---|---|
| `room` `{code, key, seat, host, seats, quick, state}` | Sent after each change. `host` is the host's seat |
| `go` `{seed, quick, to}` | The battle has started. `to` is the number of turns so far |
| `t` `{n, o}` | Turn `n`, with its orders as `[army, order]` |
| `ts` `{from, to, o}` | Many turns at once, for a page that comes back. Each order is `[n, army, order]` |
| `hold` `{why, seat, left}`, `on` | The clock stands still (`line`, `pause` or `slow`), and goes on |
| `end` `{why}` | `split` or `long`. Nobody won |
| `no` `{why}` | `unknown`, `full`, `version`, `busy` or `bad`. The line is then closed |
| `pong` `{t}` | |

## Rules of a room

- The host may start when each army has at least one person.
- A side with nobody connected is waited for during 60 seconds. Then it has lost.
- A person who leaves gives up the place. When a side has nobody left, it has lost.
- A side loses through the order `{kind:'resign'}`. Only the server can make it.
- A slow page holds the clock until it has caught up.
- An order of more than 4000 bytes is left out.
- A room whose battle is over is thrown away after 3 minutes.
- Each person can pause 3 times, for 60 seconds at most.
- The limits are in `LIMITS` at the top of `room.js`. All the numbers are proposals.

## How it is put on Railway

It is in the Railway project `generals-online`. A push to GitHub does not deploy it. To deploy:

1. Copy this folder, as it is committed, to a new empty folder: `git archive HEAD:server | tar -x -C <folder>`.
2. In that folder, run `railway link` and choose the project `generals-online`.
3. Run `railway up`.

The settings are on the service, not in a file:

| Setting | Value |
|---|---|
| Region | Singapore |
| Replicas | **1. Never more.** The rooms are in the memory of one program |
| Size | 1 GB of memory, 1 vCPU |
| Healthcheck path | `/health` |
| Draining time | 5 seconds, so that the players are told before it stops |
| Variables | None. Railway sets `PORT`. Do not set `LOCAL` |

Put `wss://` and the service's public domain in `SERVER` at the top of `core/game/online.js`.

A new version of the server ends every battle that is running. The players are told.

The server takes a visitor's address from Railway's `X-Real-IP` header, only to limit lines for one address.
Checked on Railway: 14 lines from one computer, each with a made-up `X-Real-IP` and `X-Forwarded-For`, and 2 were
refused. So a visitor cannot choose the address. Check it again if the host changes.
