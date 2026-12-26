// Play with friends: the two panels in the menu, the lobby before a battle, and what a player is told about the line
// during one. DOM only. The line itself is online.js, the server is server/
import { connect } from './online.js';
import { version, numbers } from './replay.js';
import { retune } from './rules.js';
import { draft } from './numbers.js';

const KEPT = 'generals-line'; // the way back into a battle after a reload, for this tab only
const $ = i => document.getElementById(i);

const keep = {
  get() {
    try {
      return JSON.parse(sessionStorage.getItem(KEPT));
    } catch {
      return null;
    }
  },
  set(v) {
    try {
      sessionStorage.setItem(KEPT, JSON.stringify(v));
    } catch {} // a browser that keeps nothing: a reload then can't come back
  },
  drop() {
    try {
      sessionStorage.removeItem(KEPT);
    } catch {}
  },
};

// which game: the rules and the original numbers. Everybody in one battle has to have the same
async function game() {
  const d = draft();
  retune({}, false);
  const made = numbers();
  retune(d.on ? d.changes : {});
  return `${await version()}-${made}`;
}

// begin(net): starts the battle and gives the match back. finish(words, head): the end screen. leave(): to the menu
export function makeLobby({ ready, show, choice, begin, match, finish, leave }) {
  let line = null,
    started = false, // the battle is on the screen
    done = false, // and it is over, or given up
    turn = 0, // which try to connect is the newest
    timer = 0,
    sure = false, // "Leave the battle" was pressed once
    link = '';

  const friend = () => line.room.seats.some((s, i) => s && i !== line.room.seat && i % 2 === line.room.side);

  function drop() {
    turn++;
    clearInterval(timer);
    const old = line;
    line = null;
    started = done = false;
    $('hold').hidden = true;
    keep.drop();
    if (!old) return;
    old.onchange = () => {};
    old.leave();
  }
  // the battle is over: nothing to come back to
  function over() {
    done = true;
    keep.drop();
    $('hold').hidden = true;
    $('psay').hidden = $('sure').hidden = true;
  }

  async function open(code) {
    const way = keep.get(); // drop() forgets it
    drop();
    if (way && way.code === code) keep.set(way);
    const mine = turn;
    show('lobby');
    waiting('Loading the battlefield');
    let word;
    try {
      await ready;
      if (mine === turn) waiting('Connecting');
      word = await game();
    } catch (e) {
      if (mine === turn) fail(e.message);
      return;
    }
    if (mine !== turn) return;
    line = connect({ game: word, keep });
    line.onchange = changed;
    line.onstart = o => {
      started = true;
      sure = false;
      clearInterval(timer);
      timer = setInterval(told, 200);
      $('quit').textContent = 'Leave battle';
      return begin({ ...o, line });
    };
    if (code) line.join(code);
    else line.make(choice());
  }

  function fail(words) {
    drop();
    show('friends');
    $('fwhy').textContent = words;
  }

  function waiting(words) {
    $('lsay').textContent = words;
    $('lnext').textContent = '';
    $('invite').hidden = $('places').hidden = $('go').hidden = true;
  }

  function changed() {
    if (!line) return;
    if (started) {
      if (done || match().over) return;
      if (line.state === 'failed' || line.state === 'over') {
        over();
        finish(line.error, 'Nobody won');
      } else told();
      return;
    }
    if (line.state === 'failed' || line.state === 'over') return fail(line.error);
    if (line.state !== 'lobby') return waiting('Connecting');
    const { code, seat, seats, quick, night } = line.room,
      host = line.room.host === seat;
    link = new URL(`play.html#join=${code}`, location.href).href;
    $('link').value = link;
    $('lcode').textContent = code;
    $('lsay').textContent = line.hold ? 'Connecting again' : ''; // this page's own line was lost
    $('invite').hidden = $('places').hidden = false;
    for (const b of $('places').querySelectorAll('button')) {
      const i = +b.dataset.seat,
        who = i === seat ? 'You' : seats[i] ? (seats[i].on ? 'Friend' : 'Friend (away)') : 'Free';
      b.textContent = who;
      b.className = i === seat ? 'you' : seats[i] ? 'friend' : 'free';
      b.disabled = !!seats[i] && i !== seat;
    }
    const both = [0, 1].every(side => seats.some((s, i) => s?.on && i % 2 === side));
    $('go').hidden = !host;
    $('go').disabled = !both;
    $('lnext').textContent =
      `${quick ? 'Quick' : 'Normal'} battle ${night ? 'at night' : 'by day'}. ` +
      // a server that has not been brought up to date says nothing about it, and then it is day for everybody
      (host && night === undefined && choice().night ? 'The server does not know night battles yet. ' : '') +
      (!host
        ? 'Waiting for the one who made the game to start.'
        : both
          ? 'Start when everybody is here.'
          : 'Each army needs at least one player.');
  }

  // the small line over the battle, and what the pause panel says
  function told() {
    if (!line || done) return;
    const h = line.hold,
      mine = h?.why === 'pause' && h.mine,
      left = h ? Math.max(0, Math.ceil(h.left)) : 0;
    let words = '';
    if (h?.why === 'pause')
      words = mine
        ? `Paused for everybody: ${left}`
        : `Paused by ${h.seat % 2 === line.room.side ? 'a friend' : 'the enemy'}: ${left}`;
    else if (h?.why === 'line') words = h.mine ? 'Connecting again' : `Waiting for the other player: ${left}`;
    else if (h?.why === 'slow') words = h.mine ? 'Catching up' : 'The other computer is catching up';
    else if (h?.why === 'joining') words = `Catching up: ${Math.floor(h.part * 100)}%`;
    if ($('hold').textContent !== words) $('hold').textContent = words;
    const paused = !$('paused').hidden;
    $('hold').hidden = !words || paused; // the panel says it
    $('ph').textContent = !line || mine ? 'Paused' : 'Menu';
    $('psay').textContent = words || 'The battle goes on.';
    $('psay').hidden = !paused;
  }

  // the pause panel was opened
  function paused() {
    if (!line) {
      $('ph').textContent = 'Paused';
      $('psay').hidden = $('sure').hidden = true;
      $('quit').textContent = 'Leave the battle';
      return;
    }
    sure = false;
    $('sure').hidden = true;
    $('quit').textContent = 'Leave battle';
    told();
  }

  // "Leave battle" asks once more: a side with nobody left loses
  function quit() {
    if (!sure) {
      sure = true;
      $('sure').hidden = false;
      $('quit').textContent = 'Yes, leave';
      return;
    }
    const stays = friend(),
      other = 1 - line.room.side;
    over();
    line.onchange = () => {};
    line.leave();
    if (stays) return finish('Your friend fights on without you.', 'You left');
    // the line is given up, so this match is only the end screen's now
    match().over = { winner: other, t: match().t, left: true };
    finish();
  }

  $('make').onclick = () => open();
  $('enter').onsubmit = e => {
    e.preventDefault();
    const code = $('code').value.trim().toUpperCase();
    if (code) open(code);
    else $('fwhy').textContent = 'Type the code that your friend sent you.';
  };
  $('go').onclick = () => line.start();
  $('lback').onclick = () => {
    drop();
    show('friends');
  };
  for (const b of $('places').querySelectorAll('button'))
    b.onclick = () => {
      if (b.className === 'free') line.sit(+b.dataset.seat);
    };
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(link);
      $('copy').textContent = 'Copied';
    } catch {
      // no clipboard here: the link is marked, so that it can be copied by hand
      $('link').select();
      $('copy').textContent = 'Copy the marked link';
    }
    setTimeout(() => ($('copy').textContent = 'Copy the link'), 2500);
  };
  $('share').hidden = !navigator.share;
  $('share').onclick = () =>
    navigator.share({ title: 'Generals', text: 'Play Generals with me', url: link }).catch(e => {
      if (e.name !== 'AbortError') throw e; // closing the sheet is not a fault
    });

  // the panel says it when this browser has test numbers, and leaving the lobby any other way gives the place up
  new MutationObserver(() => {
    const panel = document.body.dataset.panel;
    if (panel === 'friends') {
      const d = draft();
      $('ftest').hidden = !d.on || Object.keys(d.changes).every(path => path.startsWith('keys/'));
    } else $('fwhy').textContent = ''; // not on opening it: fail() opens it to say why
    if (line && !started && panel !== 'lobby') drop();
  }).observe(document.body, { attributes: true, attributeFilter: ['data-panel'] });

  // a link, or a battle that this tab was in before a reload
  const asked = () => /^#join=([a-z0-9]+)/i.exec(location.hash)?.[1].toUpperCase();
  function arrive() {
    const code = asked() || keep.get()?.code;
    if (!code) return;
    // the key in the tab brings a reload back. The link is not needed twice
    history.replaceState(null, '', location.pathname + location.search);
    open(code);
  }
  // a link opened in this tab: start the page again, so that no end screen or old battle stays over the lobby
  addEventListener('hashchange', () => (!started || done) && asked() && location.reload());
  arrive();

  return { drop, over, paused, quit };
}
