# The online play server

This small program lets two to four people play one battle of Generals. It knows no rules of the game.
It keeps the clock: ten times a second it collects the orders that have arrived and sends them to everybody.
Every page then runs the same battle. The pages compare a short mark of the battle every 5 seconds.
If two marks differ, the battle stops and nobody wins.

- `room.js`: the rules of a room. It has no network and no timers, so it can be tested.
- `index.js`: the network part.
- The page's side is `core/game/online.js`. The page never loads anything from this folder.

Nothing is stored on disk. There are no names and no accounts. The log has no addresses, codes or keys.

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
- Each person can pause 3 times, for 60 seconds at most.
- The limits are in `LIMITS` at the top of `room.js`. All the numbers are proposals.

## How it is put on Railway

Make one service from this GitHub repository, with these settings:

| Setting | Value |
|---|---|
| Root directory | `server` |
| Start command | `node index.js` |
| Healthcheck path | `/health` |
| Restart policy | On failure |
| Replicas | **1. Never more.** The rooms are in the memory of one program |
| Watch paths | `/server/**`, so that a change to the game does not restart the server |
| Draining time | 5 seconds, so that the players are told before it stops |
| Variables | None. Railway sets `PORT`. Do not set `LOCAL` |

Then give it a public domain, and put `wss://` and that domain in `SERVER` at the top of `core/game/online.js`.

`railway.json` in this folder holds the same settings. **Railway has stopped that kind of file for new services, and stops
reading old ones on 1 January 2027.** So set the values above by hand (or with Railway's `.railway/railway.ts`).

A new version of the server ends every battle that is running. The players are told.

### Check after the first deploy

- Open `https://<domain>/health`. It shows the number of rooms and people.
- The server takes a visitor's address from Railway's `X-Real-IP` header, only to limit lines for one address.
  Open 13 lines from one computer, each with a different made-up `X-Real-IP`. The 13th must be refused as `busy`.
