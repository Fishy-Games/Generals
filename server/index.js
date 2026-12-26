// The online play server for Generals: the thin part that does the network. The rules of a room are in room.js.
// Run at home: LOCAL=1 node index.js. See README.md
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';
import { makeHouse, LIMITS } from './room.js';
import { makeBox, LIMITS as BOX } from './stats.js';

const SITE = 'https://fishy-games.github.io', // where the game is played from
  HOME = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/,
  BEHIND = 8e6; // bytes a slow line may leave unread before it is cut

export function serve({ port = 8787, local = false, railway = false } = {}) {
  const house = makeHouse({ now: () => performance.now() }),
    box = makeBox();
  // the pages send their battle records here, and GitHub collects them (stats.js)
  function stats(req, res) {
    const from = req.headers.origin || '';
    if (req.method === 'GET') {
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      return res.end(box.all());
    }
    if (req.method !== 'POST') return res.writeHead(404).end();
    if (from !== SITE && !(local && HOME.test(from))) return res.writeHead(403).end();
    let text = '';
    req.setEncoding('utf8');
    req.on('data', part => {
      text += part;
      if (text.length > BOX.body) req.destroy();
    });
    req.on('error', () => {});
    req.on('end', () => res.writeHead(box.put(text, address(req)), { 'access-control-allow-origin': from }).end());
  }
  const server = http.createServer((req, res) => {
    if (req.url === '/stats') return stats(req, res);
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
