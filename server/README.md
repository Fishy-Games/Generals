# The online play server

This small program lets two to four people play one battle of Generals. It knows no rules of the game.
It keeps the clock: ten times a second it collects the orders that have arrived and sends them to everybody.
Every page then runs the same battle. The pages compare a short mark of the battle every 5 seconds.
If two marks differ, the battle stops and nobody wins.

- `room.js`: the rules of a room. It has no network and no timers, so it can be tested.
- `feedback.js`: the rules for player feedback. The same: no network, no timers.
- `index.js`: the network part.
- The page's side is `core/game/online.js`. The page never loads anything from this folder.

Nothing is stored on disk. There are no names and no accounts. The log has no addresses, codes or keys.

It also takes player feedback (#100): a player without a GitHub account writes in the game, and this
server makes a public issue from it. See [Player feedback](#player-feedback).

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
| `GITHUB_TOKEN` | The key feedback is posted with. Without it, feedback answers "not switched on yet" |

Test it with `npm run check -- online feedback` in the main folder.

## Player feedback

`POST /feedback` takes one message from the game page and makes a public issue on GitHub from it,
so a player needs no GitHub account. The form in the game says the words are posted in public.
Nothing about the player is sent: no name, no address. The issue carries the kind of feedback, the
player's words in a block of their own, and a few facts about the game (version, map, side, screen
size, language). It is labelled `feedback` and `proposed`; if a label does not exist, the issue is
made with no labels rather than losing the message.

The rules are in `feedback.js`. The numbers are proposals:

- Only the game page may send: `https://fishy-games.github.io`, or a page on this computer when
  `LOCAL=1`.
- A message is 10 to 2,000 characters, of a kind the game offers. A field no person sees catches
  machines that fill in every field.
- At most 3 messages an hour from one address, 30 an hour from everybody, and the same message is
  not taken twice in a day. Addresses are counted in memory only and never written anywhere.
- Without `GITHUB_TOKEN` the answer is "not switched on yet" and the game shows the player the
  GitHub form instead, with their words still on the page to copy.

### The key

The key lives only on Railway, never in this repo (it is public). To make one:

1. On GitHub, go to Settings → Developer settings → Fine-grained tokens → Generate new token.
2. Name it `generals-feedback`. Resource owner: `Fishy-Games`. Repository access: only
   `Fishy-Games/Generals`.
3. Permissions: Issues, read and write. Nothing else.
4. Put the token in Railway as the variable `GITHUB_TOKEN` on the `generals-online` service, then
   deploy as below. A token with a short life needs replacing before it runs out; feedback says
   "not switched on yet" or "could not be sent" until it is.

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
| Variables | `GITHUB_TOKEN` for feedback. Railway sets `PORT`. Do not set `LOCAL` |

Put `wss://` and the service's public domain in `SERVER` at the top of `core/game/online.js`.

A new version of the server ends every battle that is running. The players are told.

The server takes a visitor's address from Railway's `X-Real-IP` header, only to limit lines for one address.
Checked on Railway: 14 lines from one computer, each with a made-up `X-Real-IP` and `X-Forwarded-For`, and 2 were
refused. So a visitor cannot choose the address. Check it again if the host changes.
