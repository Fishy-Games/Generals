// The online play server for Generals: the thin part that does the network. The rules of a room are in room.js.
// Run at home: LOCAL=1 node index.js. See README.md
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';
import { makeHouse, LIMITS } from './room.js';
import { FEEDBACK, makeGate, takeFeedback } from './feedback.js';

const SITE = 'https://fishy-games.github.io', // where the game is played from
  HOME = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/,
  BEHIND = 8e6; // bytes a slow line may leave unread before it is cut

export function serve({ port = 8787, local = false, railway = false, token = process.env.GITHUB_TOKEN, fetching = fetch } = {}) {
  const house = makeHouse({ now: () => performance.now() }),
    gate = makeGate();
  const server = http.createServer((req, res) => {
    if (req.url === '/feedback') return void feedback(req, res);
    if (req.method !== 'GET' || req.url !== '/health') return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify(house.count()));
  });
  server.maxConnections = 2 * LIMITS.lines;
  server.headersTimeout = server.requestTimeout = 10e3;

  // whose line this is, only to count the lines of one address. Behind Railway's proxy every line comes from the proxy,
  // which writes the visitor's address in X-Real-IP. A visitor can send that header too: the proxy's own comes last
  const address = req =>
    (railway && String(req.headers['x-real-ip'] || '').split(',').pop().trim().slice(0, 45)) ||
    req.socket.remoteAddress;

  // player feedback (#100): the page writes, the server makes a public issue. The key stays here, never in the game
  async function feedback(req, res) {
    const from = req.headers.origin || '',
      allowed = from === SITE || (local && HOME.test(from)),
      head = {
        'content-type': 'application/json',
        'cache-control': 'no-store',
        ...(allowed && { 'access-control-allow-origin': from, vary: 'Origin' }),
      },
      say = (status, said) => res.writeHead(status, head).end(JSON.stringify(said));
    if (!allowed) return say(403, { ok: false, why: 'origin', say: 'Feedback can only be sent from the game.' });
    if (req.method === 'OPTIONS')
      return res
        .writeHead(204, { ...head, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' })
        .end();
    if (req.method !== 'POST') return say(405, { ok: false, why: 'method', say: 'Feedback is sent, not read.' });
    if (!/^application\/json\b/.test(req.headers['content-type'] || ''))
      return say(415, { ok: false, why: 'bad', say: 'That feedback could not be read. Try again.' });
    let body = '',
      size = 0;
    for await (const part of req) {
      size += part.length;
      if (size > FEEDBACK.body) return say(413, { ok: false, why: 'long', say: 'That feedback is too long.' });
      body += part;
    }
    let sent;
    try {
      sent = JSON.parse(body);
    } catch {
      return say(400, { ok: false, why: 'bad', say: 'That feedback could not be read. Try again.' });
    }
    const done = await takeFeedback({ sent, from: address(req), gate, token, fetching });
    say(done.status, done.said);
  }

  const wss = new WebSocketServer({ noServer: true, maxPayload: LIMITS.message, perMessageDeflate: false });
  server.on('upgrade', (req, socket, head) => {
    const from = req.headers.origin || '';
    socket.on('error', () => socket.destroy());
    if (from !== SITE && !(local && HOME.test(from)))
      return void socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n', () => socket.destroy());
    wss.handleUpgrade(req, socket, head, ws => meet(ws, address(req)));
  });
  function meet(ws, from) {
    const line = house.open(
      {
        send(text) {
          if (ws.readyState !== ws.OPEN) return;
          if (ws.bufferedAmount > BEHIND) return ws.terminate();
          ws.send(text);
        },
        close: () => {
          ws.close(1000);
          setTimeout(() => ws.terminate(), 1000).unref(); // one that does not answer is cut off
        },
      },
      from,
    );
    ws.alive = true;
    ws.on('pong', () => (ws.alive = true));
    ws.on('message', (data, binary) => line.hear(data, binary));
    ws.on('close', () => line.gone());
    // a line that breaks the WebSocket rules, such as a message that is too big: ws closes it, and "close" follows
    ws.on('error', () => {});
  }
  // a line whose other end has silently gone is found out within 20 seconds
  const heart = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.alive) ws.terminate();
      else {
        ws.alive = false;
        ws.ping();
      }
    }
  }, 10e3);
  // the clock of every room. The time of each turn is counted from the turn before, so it does not drift
  let clock;
  const beat = () => (clock = setTimeout(beat, Math.max(1, house.tick())));
  beat();
  server.listen(port);

  return {
    server,
    // tells the players and closes
    stop() {
      clearTimeout(clock);
      clearInterval(heart);
      house.stop();
      server.close();
      // lines that don't answer the goodbye are cut
      setTimeout(() => {
        for (const ws of wss.clients) ws.terminate();
        server.closeAllConnections();
      }, 1000).unref();
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const game = serve({
    port: Number(process.env.PORT ?? 8787),
    local: process.env.LOCAL === '1',
    railway: !!process.env.RAILWAY_ENVIRONMENT_NAME,
  });
  game.server.on('listening', () => console.log(`listening on port ${game.server.address().port}`));
  for (const signal of ['SIGTERM', 'SIGINT'])
    process.once(signal, () => {
      console.log('stopping');
      game.stop();
    });
}
