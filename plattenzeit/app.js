// Plattenzeit: Das Handy des Spielleiters hält den Spielstand, alle anderen zeigen ihn an und schicken Eingaben.
const app = document.getElementById('app');
const PREFIX = 'plattenzeit-';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const on = (sel, fn) => app.querySelectorAll(sel).forEach(e => e.addEventListener('click', () => fn(e)));
const myId = sessionStorage.pzId ||= Math.random().toString(36).slice(2, 10);
const invited = (new URLSearchParams(location.search).get('raum') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

let peer, conn, isHost = false, code = '', S = null, V = null, pick = null, pickTurn = 0, notice = '', bag = [];
const draw = () => {
  if (!bag.length) bag = SONGS.map(s => [Math.random(), s]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return bag.pop();
};
const player = id => S.players.find(p => p.id === id);

/* ---------- Spielleiter ---------- */
function host(name, tries = 0) {
  isHost = true;
  code = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random() * 24 | 0]).join('');
  wait('Raum wird geöffnet …');
  peer = new Peer(PREFIX + code);
  peer.on('open', () => {
    if (!S) S = { phase: 'lobby', goal: 8, turn: 0, players: [{ id: myId, name, online: true, line: [], coins: 2 }] };
    send();
  });
  peer.on('connection', c => {
    c.on('data', m => {
      if (!m || typeof m !== 'object') return;
      if (m.t === 'join') return join(c, m);
      if (c.pid) act(c.pid, m);
    });
    c.on('close', () => { const p = S && player(c.pid); if (p && p.conn === c) { p.online = false; send(); } });
  });
  peer.on('disconnected', () => !peer.destroyed && setTimeout(() => !peer.destroyed && peer.reconnect(), 1500));
  peer.on('error', e => {
    if (S) return;
    if (e.type === 'unavailable-id' && tries < 5) { peer.destroy(); host(name, tries + 1); }
    else home('Keine Verbindung. Bitte Internet prüfen.');
  });
}

function join(c, m) {
  const id = String(m.id).slice(0, 20);
  if (id === myId) return;
  let p = player(id);
  if (!p) {
    if (S.players.length >= 12) return c.send({ t: 'full' });
    S.players.push(p = { id, line: S.phase === 'lobby' ? [] : [draw()], coins: 2 });
  }
  Object.assign(p, { name: String(m.name).trim().slice(0, 18) || 'Gast', online: true, conn: c });
  c.pid = id;
  send();
}

function start() {
  S.turn = 0; S.winner = null;
  S.players = S.players.filter(p => p.online);
  for (const p of S.players) { p.line = [draw()]; p.coins = 2; }
  S.active = null;
  nextTurn();
}

function nextTurn() {
  let i = S.players.findIndex(p => p.id === S.active);
  for (let n = 0; n < S.players.length; n++) { i = (i + 1) % S.players.length; if (S.players[i].online) break; }
  Object.assign(S, { phase: 'listen', active: S.players[i].id, turn: S.turn + 1, hit: null, bonus: false });
  nextSong();
}

async function nextSong(tries = 0) {
  const song = draw(), job = S.job = (S.job || 0) + 1;
  spPause();
  Object.assign(S, { song, uri: null, status: 'load', error: '' });
  send();
  try {
    const uri = await spFind(song);
    if (S.job !== job) return;
    Object.assign(S, { uri, status: 'ready' });
  } catch (e) {
    if (S.job !== job) return;
    if (e.message === 'Song nicht gefunden' && tries < 3) return nextSong(tries + 1);
    Object.assign(S, { status: 'fail', error: e.message });
  }
  send();
}

// Eingaben der Person, die am Zug ist
function act(id, m) {
  if (S.phase !== 'listen' || id !== S.active || m.turn !== S.turn || S.status !== 'ready') return;
  const p = player(id);
  if (m.t === 'swap' && p.coins > 0) { p.coins--; return nextSong(); }
  if (m.t !== 'place') return;
  const i = Math.max(0, Math.min(p.line.length, m.i | 0)), y = S.song.y;
  S.hit = (i === 0 || p.line[i - 1].y <= y) && (i === p.line.length || y <= p.line[i].y);
  if (S.hit) p.line.splice(i, 0, S.song);
  if (p.line.length >= S.goal) S.winner = id;
  S.phase = 'result';
  send();
}

// Titel und Jahr verlassen das Spielleiter-Handy erst bei der Auflösung
function send() {
  const { phase, goal, turn, active, status, error, hit, bonus, winner } = S;
  const view = { phase, goal, turn, active, status, error, hit, bonus, winner, song: phase === 'result' ? S.song : null,
    players: S.players.map(({ id, name, online, line, coins }) => ({ id, name, online, line, coins })) };
  for (const p of S.players) if (p.conn?.open && p.online) p.conn.send({ t: 'state', v: view });
  V = view; render();
}

/* ---------- Mitspieler ---------- */
let retry, attempts = 0;
function joinRoom(name, room) {
  isHost = false; code = room; attempts = 0;
  wait('Verbinde …');
  peer = new Peer();
  const connect = () => {
    clearTimeout(retry);
    if (conn?.open || peer.destroyed) return;
    conn?.close();
    const c = conn = peer.connect(PREFIX + code, { reliable: true });
    c.on('open', () => { attempts = 0; c.send({ t: 'join', id: myId, name }); });
    c.on('data', m => { if (m.t === 'full') return home('Der Raum ist voll.'); if (m.t === 'state') { V = m.v; render(); } });
    c.on('close', () => c === conn && again());
    retry = setTimeout(() => !c.open && again(), 8000);
  };
  const again = () => {
    clearTimeout(retry);
    if (++attempts > 5) return home('Raum nicht erreichbar. Stimmt der Code?');
    wait('Verbindung weg – neuer Versuch …');
    retry = setTimeout(() => { conn?.close(); conn = null; connect(); }, 2000);
  };
  peer.on('open', connect);
  peer.on('error', e => e.type === 'peer-unavailable' ? again() : !V && home('Keine Verbindung. Bitte Internet prüfen.'));
}

const input = m => { m.turn = V.turn; isHost ? act(myId, m) : conn?.open && conn.send(m); };

/* ---------- Anzeige ---------- */
function wait(text) {
  app.innerHTML = `<h1>Plattenzeit</h1><div class="panel center">${esc(text)}</div><button class="link" id="cancel">Abbrechen</button>`;
  on('#cancel', () => home());
}

function home(message = '') {
  clearTimeout(retry);
  const old = peer; peer = conn = S = V = null; isHost = false; old?.destroy();
  const linked = !!store('token');
  app.innerHTML = `<h1>Plattenzeit</h1><p class="mute">Song hören, Jahr schätzen, Zeitstrahl bauen.</p>
    ${message ? `<div class="panel alert" role="alert">${esc(message)}</div>` : ''}
    <div class="panel"><input id="name" maxlength="18" placeholder="Dein Name" value="${esc(store('name') || '')}" autocomplete="off">
      <input id="code" maxlength="4" placeholder="Raumcode" value="${invited}" autocapitalize="characters" autocomplete="off">
      <button class="main" id="join">Mitspielen</button></div>
    ${invited ? '' : `<div class="panel"><h3>Selbst ein Spiel leiten</h3>
      ${linked ? '<button class="hot" id="host">Neues Spiel eröffnen</button><button class="link" id="unlink">Spotify trennen</button>'
      : `<p class="mute">Dafür brauchst du Spotify Premium.</p>
        ${SPOTIFY_ID ? '' : `<input id="client" placeholder="Spotify Client-ID" value="${esc(clientId())}" autocomplete="off" autocapitalize="off">
        <p class="mute">Redirect-URI für das Spotify-Dashboard:<br>${esc(redirectUri())}</p>`}
        <button class="hot" id="login">Mit Spotify verbinden</button>`}</div>`}`;
  const el = id => document.getElementById(id);
  const name = () => { const n = el('name').value.trim(); store('name', n); if (!n) el('name').focus(); return n; };
  on('#join', () => { const n = name(), c = el('code').value.toUpperCase().trim(); if (!n) return; if (c.length !== 4) return el('code').focus(); joinRoom(n, c); });
  on('#host', () => { const n = name(); if (n) host(n); });
  on('#login', () => { if (el('client')) store('client', el('client').value.trim()); if (!clientId()) return el('client').focus(); name(); spLogin(); });
  on('#unlink', () => { store('token', null); home(); });
}

const scores = () => `<div class="panel"><h3>Dabei (${V.players.length})</h3><ul class="players">${V.players.map(p => `<li class="${p.online ? '' : 'off'}">
  <span>${esc(p.name)}${p.id === myId ? ' (du)' : ''}</span>${V.phase === 'lobby' ? '' : `<span class="mute">${p.coins} Münzen</span><b>${p.line.length}</b>`}</li>`).join('')}</ul></div>`;

function render() {
  if (V.phase === 'lobby') return lobby();
  if (pickTurn !== V.turn) { pick = null; pickTurn = V.turn; }
  const p = V.players.find(x => x.id === V.active), mine = V.active === myId, name = esc(p.name);
  const open = mine && V.phase === 'listen' && V.status === 'ready';
  const slot = i => open ? `<button class="slot ${pick === i ? 'on' : ''}" data-slot="${i}">${pick === i ? 'Hierhin' : '+'}</button>` : '';
  const card = s => `<div class="card ${s.t === V.song?.t ? 'new' : ''}"><b>${s.y}</b><span>${esc(s.t)}<small>${esc(s.a)}</small></span></div>`;
  const status = { load: 'Platte wird aufgelegt …', ready: mine ? 'Hör hin und tippe auf die passende Lücke.' : `${name} hört und überlegt.`, fail: esc(V.error) }[V.status];
  app.innerHTML = `
    <p class="mute">Ziel: ${V.goal} Karten · Raum ${code}</p>
    <div class="panel center"><h2>${V.winner ? `${name} gewinnt!` : mine ? 'Du bist dran' : `${name} ist dran`}</h2>
      ${V.phase === 'listen' ? `<div class="vinyl" aria-hidden="true"></div><p>${status}</p>`
      : `<p>${V.hit ? 'Richtig einsortiert!' : 'Leider daneben.'}</p><div class="year">${V.song.y}</div><p><b>${esc(V.song.t)}</b><br>${esc(V.song.a)}</p>`}
      ${isHost && V.phase === 'listen' ? `<button class="hot" id="play" ${V.status === 'ready' ? '' : 'disabled'}>Song abspielen</button>` : ''}</div>
    <div class="panel"><h3>${mine ? 'Dein Zeitstrahl' : `Zeitstrahl von ${name}`} · früh → spät</h3>${p.line.map((s, i) => slot(i) + card(s)).join('')}${slot(p.line.length)}
      ${open ? `<button class="main" id="ok" ${pick === null ? 'disabled' : ''}>Festlegen</button><button id="swap" ${p.coins ? '' : 'disabled'}>Anderer Song (1 Münze)</button>` : ''}</div>
    ${scores()}
    ${isHost ? `${V.phase === 'result' && !V.bonus && !V.winner ? '<button id="bonus">Titel und Interpret gewusst: +1 Münze</button>' : ''}
      ${V.winner ? '<button class="main" id="end">Zurück in den Raum</button>'
      : `<button class="${V.phase === 'result' ? 'main' : ''}" id="next">${V.phase === 'result' ? 'Nächster Zug' : 'Zug überspringen'}</button><button class="link" id="end">Spiel beenden</button>`}` : ''}`;
  on('[data-slot]', e => { pick = +e.dataset.slot; render(); });
  on('#ok', () => input({ t: 'place', i: pick }));
  on('#swap', () => input({ t: 'swap' }));
  on('#play', e => spPlay(S.uri).then(() => e.textContent = 'Nochmal von vorn', x => alert(x.message)));
  on('#bonus', () => { S.bonus = true; player(S.active).coins++; send(); });
  on('#next', nextTurn);
  on('#end', () => { if (!V.winner && !confirm('Spiel wirklich beenden?')) return; spPause(); S.job++; S.phase = 'lobby'; S.winner = null; send(); });
}

function lobby() {
  const url = `${redirectUri()}?raum=${code}`;
  let invite = '';
  if (isHost) { const q = qrcode(0, 'M'); q.addData(url); q.make(); invite = `<div class="qr">${q.createSvgTag({ scalable: true, margin: 0 })}</div><button id="share">Einladungslink teilen</button>`; }
  app.innerHTML = `<h1>Plattenzeit</h1><div class="panel center"><div class="code">${code}</div>${invite || '<p class="mute">Du bist dabei. Gleich geht’s los.</p>'}</div>
    ${scores()}
    ${isHost ? `<div class="panel"><h3>Wer zuerst so viele Karten hat, gewinnt</h3><div class="row">${[5, 8, 10].map(n => `<button data-goal="${n}" class="${V.goal === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <button class="main" id="start" ${V.players.length < 2 ? 'disabled' : ''}>${V.players.length < 2 ? 'Warte auf Mitspieler …' : 'Spiel starten'}</button>
      <p class="mute center">Lass diese Seite offen. Die Musik läuft über deine Spotify-App.</p>` : ''}`;
  on('[data-goal]', e => { S.goal = +e.dataset.goal; send(); });
  on('#start', start);
  on('#share', e => navigator.share ? navigator.share({ title: 'Plattenzeit', url }).catch(() => {}) : navigator.clipboard?.writeText(url).then(() => e.textContent = 'Link kopiert'));
}

addEventListener('beforeunload', e => { if (isHost && S && S.phase !== 'lobby') e.preventDefault(); });
home();
spReturn().then(message => message && home(message));
