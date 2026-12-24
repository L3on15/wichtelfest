// Wichtelfest: Der Spielleiter (Host) hält den Stand, alle anderen Geräte zeigen ihn an und schicken Eingaben.
const app = document.getElementById('app');
const qs = new URLSearchParams(location.search);
const PREFIX = 'wichtelfest-';
const GAMES = {
  quiz: { name: 'Weihnachtsquiz', color: '#c2303d', how: 'Tippe schnell auf die richtige Antwort.' },
  snatch: { name: 'Geschenke schnappen', color: '#1f7a55', how: 'Schnapp dir die Geschenke – Finger weg von der Kohle!' },
  mime: { name: 'Zeig’s uns', color: '#8c55b0', how: 'Eine Person stellt dar oder erklärt, alle anderen raten laut.' },
  boss: { name: 'Frostkobold', color: '#2f62a8', how: 'Alle zusammen: Tippt den Kobold, bis das Eis bricht!' }
};
const CLASSIC = Object.keys(GAMES);
MINI.forEach(m => GAMES['m' + m.who] = { name: m.title, how: m.how, mini: m });
const DURATION = { wheel: 6000, quiz: 20000, snatch: 20000, mime: 60000, boss: 20000 };
MINI.forEach(m => DURATION['m' + m.who] = 25000);
const powerOf = p => POWERS[p.av >= FIRST_FAMILY ? p.av - FIRST_FAMILY : POWERS.length - 1];

const $ = s => app.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = (k, v) => { try { return v === undefined ? JSON.parse(localStorage.getItem('wf-' + k)) : localStorage.setItem('wf-' + k, JSON.stringify(v)); } catch { return null; } };
const myId = sessionStorage.wfId ||= store('id') || Math.random().toString(36).slice(2, 10);
store('id', myId);

// Nur zum Testen auf dem eigenen Rechner: ?srv=9000 nutzt einen lokalen Vermittlungsserver
const peerOpts = ['localhost', '127.0.0.1'].includes(location.hostname) && qs.get('srv') ? { host: location.hostname, port: +qs.get('srv'), path: '/', secure: false } : {};

let peer, isHost = false, code = '', conn, V = null, endAt = 0, lastKey = '', netMsg = '';
let me = { name: store('name') || '', av: store('av') ?? (Math.random() * 4 | 0), kid: store('kid') || false };

/* ---------- Ton & Gerät ---------- */
let actx;
function beep(freq, len = .12, delay = 0) {
  try {
    actx ||= new AudioContext();
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + delay;
    o.type = 'triangle'; o.frequency.value = freq; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + len);
  } catch {}
}
const jingle = () => [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659].forEach((f, i) => f && beep(f, .25, i * .16));
const wake = () => navigator.wakeLock?.request('screen').catch(() => {});
document.addEventListener('visibilitychange', () => { if (!document.hidden && V) { wake(); if (peer?.disconnected && !peer.destroyed) peer.reconnect(); } });

/* ================= HOST ================= */
let S, timer, bags = {};
const pull = (key, list) => { if (!bags[key]?.length) bags[key] = shuffle(list); return bags[key].pop(); };
const P = id => S.players.find(p => p.id === id);
const online = () => S.players.filter(p => p.online);

function createRoom(tries = 0) {
  code = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random() * 24 | 0]).join('');
  netMsg = 'Raum wird geöffnet …'; render();
  peer = new Peer(PREFIX + code, peerOpts);
  peer.on('open', () => {
    netMsg = '';
    if (S) return broadcast();
    isHost = true;
    S = { phase: 'lobby', round: 0, total: 8, queue: [], teams: false, game: null, d: {}, players: [{ id: myId, ...me, score: 0, team: 0, online: true }] };
    broadcast();
  });
  peer.on('connection', c => {
    c.on('data', m => onMessage(c, m));
    c.on('close', () => { const p = S && P(c.pid); if (p && p.conn === c) { p.online = false; checkDone(); broadcast(); } });
  });
  peer.on('disconnected', () => !peer.destroyed && setTimeout(() => !peer.destroyed && peer.reconnect(), 1500));
  peer.on('error', e => {
    if (e.type === 'unavailable-id' && !S && tries < 5) { peer.destroy(); createRoom(tries + 1); }
    else if (!S) fail('Der Vermittlungsdienst ist gerade nicht erreichbar. Bitte nochmal versuchen.');
  });
}

function onMessage(c, m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'join') {
    const id = String(m.id).slice(0, 20);
    if (id === myId) return;
    let p = P(id);
    if (!p) {
      if (S.players.length >= 12) return c.send({ t: 'full' });
      p = { id, score: 0, team: S.players.length % 2 };
      S.players.push(p);
    }
    Object.assign(p, { name: String(m.name).trim().slice(0, 18) || 'Wichtel', av: Math.max(0, m.av | 0) % AVATARS.length, kid: !!m.kid, online: true, conn: c });
    c.pid = id;
    beep(880);
    return broadcast();
  }
  if (c.pid) act(c.pid, m);
}

function act(id, m) {
  const p = P(id), d = S.d;
  if (S.phase !== 'play' || m.r !== S.round) return;
  if (m.t === 'power') {
    if (d.used.includes(id)) return;
    d.used.push(id);
    const fx = powerOf(p).fx;
    if (fx) d.fx.push({ by: id, type: fx, n: d.fx.length + 1 });
    return broadcast();
  }
  if (GAMES[S.game].mini && m.t === 'score') { d.counts[id] = Math.max(0, Math.min(250, m.n | 0)); return; }
  if (S.game === 'quiz' && m.t === 'answer' && !d.answers[id]) {
    d.answers[id] = { a: m.a | 0, left: Math.max(0, d.end - Date.now()) };
    checkDone(); broadcast();
  } else if (S.game === 'snatch' && m.t === 'score') {
    d.counts[id] = Math.max(-20, Math.min(40, m.n | 0));
  } else if (S.game === 'boss' && m.t === 'hit') {
    d.counts[id] = Math.min(250, Math.max(d.counts[id] || 0, m.n | 0));
    if (Object.values(d.counts).reduce((a, b) => a + b, 0) >= d.target) finish(); else broadcast();
  } else if (S.game === 'mime' && id === d.actor) {
    if (m.t === 'guessed' && P(m.who) && m.who !== id) { d.who = m.who; finish(); }
    else if (m.t === 'skip' && !d.skipped) { d.skipped = true; d.word = pull(d.mode, d.mode === 'mime' ? WORDS_MIME : WORDS_TALK); broadcast(); }
  }
}

function schedule(ms, fn) { clearTimeout(timer); S.d.end = Date.now() + ms; timer = setTimeout(fn, ms); }

function startGame() {
  S.round = 0; bags = {}; S.actorTurn = 0; S.players.forEach(p => p.score = 0);
  const here = new Set(online().map(p => 'm' + (p.av - FIRST_FAMILY)));
  const minis = shuffle(MINI.map(m => 'm' + m.who)).sort((a, b) => here.has(b) - here.has(a)).slice(0, S.total);
  S.queue = shuffle([...minis, ...shuffle(CLASSIC).slice(0, S.total - minis.length)]);
  nextRound();
}

function nextRound() {
  if (S.round >= S.total) { S.phase = 'end'; S.d = {}; clearTimeout(timer); return broadcast(); }
  S.round++;
  S.game = S.queue.pop(); S.phase = 'wheel'; S.d = {};
  schedule(DURATION.wheel, startPlay); broadcast();
}

function startPlay() {
  const d = S.d = { used: [], fx: [], counts: {} };
  S.phase = 'play';
  if (S.game === 'quiz') {
    d.answers = {};
    d.q = {};
    for (const [key, list] of [['kid', QUIZ_KIDS], ['adult', QUIZ_ADULTS]]) {
      const [q, right, ...wrong] = pull(key, list);
      const opts = shuffle([right, ...wrong]);
      d.q[key] = { q, opts, right: opts.indexOf(right) };
    }
  }
  if (S.game === 'snatch') { d.seed = Math.random() * 1e9 | 0; }
  if (S.game === 'boss') { d.target = online().reduce((a, p) => a + (p.kid ? 35 : 60), 0); }
  if (S.game === 'mime') {
    const on = online();
    d.actor = on[S.actorTurn++ % on.length].id;
    d.mode = S.actorTurn % 2 ? 'mime' : 'talk';
    d.word = pull(d.mode, d.mode === 'mime' ? WORDS_MIME : WORDS_TALK);
  }
  // Schnappen: kurz warten, damit die letzten Punkte ankommen
  schedule(DURATION[S.game], S.game === 'snatch' || GAMES[S.game].mini ? () => setTimeout(finish, 900) : finish);
  broadcast();
}

function checkDone() {
  if (S.phase === 'play' && S.game === 'quiz' && online().every(p => S.d.answers[p.id])) finish();
}

function finish() {
  if (S.phase !== 'play') return;
  clearTimeout(timer);
  const d = S.d, gain = {};
  let info = '';
  if (S.game === 'quiz') {
    for (const p of S.players) {
      const a = d.answers[p.id];
      if (a && a.a === d.q[p.kid ? 'kid' : 'adult'].right) gain[p.id] = 100 + Math.round(a.left / DURATION.quiz * 50);
    }
    info = ['kid', 'adult'].filter(k => S.players.some(p => p.kid === (k === 'kid')))
      .map(k => `${d.q[k].q} → ${d.q[k].opts[d.q[k].right]}`).join('\n');
  }
  if (S.game === 'snatch') {
    for (const p of S.players) gain[p.id] = Math.max(0, (d.counts[p.id] || 0) * 8);
    info = 'So viele Geschenke habt ihr gerettet!';
  }
  if (S.game === 'boss') {
    const sum = Object.values(d.counts).reduce((a, b) => a + b, 0), win = sum >= d.target;
    if (win) {
      const best = Math.max(...Object.values(d.counts));
      for (const p of S.players) if (d.counts[p.id]) gain[p.id] = d.counts[p.id] === best ? 130 : 100;
    }
    info = win ? 'Geschafft! Der Frostkobold ist geschmolzen.' : `Knapp! Der Kobold hatte noch ${Math.ceil((1 - sum / d.target) * 100)} % Eis.`;
  }
  if (S.game === 'mime') {
    if (d.who) { gain[d.who] = 100; gain[d.actor] = 80; }
    info = `Gesucht war: ${d.word}` + (d.who ? ` – erraten von ${P(d.who).name}!` : ' – leider nicht erraten.');
  }
  if (GAMES[S.game].mini) {
    for (const p of S.players) gain[p.id] = d.counts[p.id] || 0;
    info = `${GAMES[S.game].name}: stark gespielt!`;
  }
  const used = [];
  for (const id of d.used) {
    const p = P(id), k = powerOf(p);
    used.push(`${p.name}: ${k.name}`);
    if (k.mul) gain[id] = Math.round((gain[id] || 0) * k.mul);
    if (k.add) gain[id] = (gain[id] || 0) + k.add;
    const others = S.players.filter(x => x.id !== id).sort((a, b) => b.score - a.score);
    if (k.share && others.length) { const last = others[others.length - 1].id; gain[last] = (gain[last] || 0) + k.add; }
    if (k.steal && others.length) {
      const top = others[0], n = Math.min(k.steal, top.score + (gain[top.id] || 0));
      gain[top.id] = (gain[top.id] || 0) - n; gain[id] = (gain[id] || 0) + n;
    }
  }
  if (used.length) info += `\nSuperkräfte: ${used.join(', ')}`;
  for (const id in gain) if (P(id)) P(id).score += gain[id];
  S.phase = 'reveal'; S.d = { gain, info };
  broadcast();
}

// Jedes Gerät bekommt nur, was es sehen darf
function view(p) {
  const d = S.d, v = {
    phase: S.phase, game: S.game, round: S.round, total: S.total, teams: S.teams, code,
    left: d.end ? Math.max(0, d.end - Date.now()) : 0, me: p.id,
    players: S.players.map(({ id, name, av, kid, team, score, online }) => ({ id, name, av, kid, team, score, online }))
  };
  if (S.phase === 'reveal') { v.gain = d.gain; v.info = d.info; }
  if (S.phase === 'play') {
    v.used = d.used.includes(p.id); v.fx = d.fx;
    if (S.game === 'quiz') { const q = d.q[p.kid ? 'kid' : 'adult']; v.q = q.q; v.opts = q.opts; v.mine = d.answers[p.id]?.a ?? null; v.n = Object.keys(d.answers).length; }
    if (S.game === 'snatch') v.seed = d.seed;
    if (S.game === 'boss') { v.target = d.target; v.sum = Object.values(d.counts).reduce((a, b) => a + b, 0); v.mine = d.counts[p.id] || 0; }
    if (S.game === 'mime') { v.actor = d.actor; v.mode = d.mode; if (p.id === d.actor) { v.word = d.word; v.skipped = !!d.skipped; } }
  }
  return v;
}

function broadcast() {
  for (const p of S.players) if (p.id !== myId && p.online && p.conn?.open) p.conn.send({ t: 'state', v: view(p) });
  apply(view(P(myId)));
}

/* ================= MITSPIELER ================= */
let retry, joinTries = 0;
function joinRoom(c) {
  code = c; netMsg = 'Verbinde …'; render();
  peer = new Peer(undefined, peerOpts);
  peer.on('open', connect);
  peer.on('disconnected', () => !peer.destroyed && setTimeout(() => !peer.destroyed && peer.reconnect(), 1500));
  peer.on('error', e => {
    if (e.type === 'peer-unavailable') { V || joinTries++ > 1 ? again() : fail('Diesen Raum gibt es nicht. Stimmt der Code?'); }
    else if (!V) fail('Keine Verbindung. Bitte Internet prüfen und nochmal versuchen.');
  });
}
function connect() {
  clearTimeout(retry);
  if (conn?.open || !peer || peer.destroyed) return;
  conn?.close();
  conn = peer.connect(PREFIX + code, { reliable: true });
  const c = conn;
  c.on('open', () => c.send({ t: 'join', id: myId, ...me }));
  c.on('data', m => {
    if (m.t === 'full') return fail('Der Raum ist voll (12 Spieler).');
    if (m.t === 'state') { netMsg = ''; joinTries = 0; apply(m.v); }
  });
  c.on('close', () => c === conn && again());
  retry = setTimeout(() => !c.open && again(), 8000);
}
function again() {
  netMsg = 'Verbindung weg – ich versuche es erneut …'; render();
  clearTimeout(retry);
  retry = setTimeout(() => { conn?.close(); conn = null; connect(); }, 2000);
}

const send = m => { m.r = V.round; isHost ? act(myId, m) : conn?.open && conn.send(m); };

function fail(msg) { peer?.destroy(); peer = null; conn = null; S = null; V = null; isHost = false; netMsg = ''; lastKey = ''; home(msg); }

/* ================= ANZEIGE ================= */
function apply(v) {
  if (!V || V.phase !== v.phase || V.round !== v.round) {
    wake();
    if (v.phase === 'wheel') beep(523), beep(784, .2, .15);
    if (v.phase === 'reveal') beep(v.gain?.[v.me] ? 988 : 220, .35);
    if (v.phase === 'end') jingle();
  }
  V = v; endAt = Date.now() + v.left; render(); effects();
}

const banner = () => netMsg && V ? `<div class="warn">${esc(netMsg)}</div>` : '';
const list = (players, gain) => `<ul class="list">${[...players].sort((a, b) => b.score - a.score).map((p, i) => `
  <li class="${p.id === V.me ? 'me' : ''} ${p.online ? '' : 'off'}">
    ${V.phase === 'lobby' ? '' : `<b>${i + 1}.</b>`}${avatar(p.av)}<span class="nm">${esc(p.name)}</span>
    ${p.kid ? '<span class="tag">Kind</span>' : ''}${V.teams ? `<span class="tag t${p.team}">${p.team ? 'Tannen' : 'Sterne'}</span>` : ''}
    ${gain?.[p.id] ? `<span class="plus">+${gain[p.id]}</span>` : ''}${V.phase === 'lobby' ? '' : `<span class="pt">${p.score}</span>`}
  </li>`).join('')}</ul>`;
const teamScore = () => V.teams ? `<div class="row">${[0, 1].map(t => `<div class="card" style="align-items:center;gap:0"><span class="tag t${t}">Team ${t ? 'Tannen' : 'Sterne'}</span><span class="count">${V.players.filter(p => p.team === t).reduce((a, p) => a + p.score, 0)}</span></div>`).join('')}</div>` : '';
const header = () => `<div class="top"><span>Runde ${V.round} von ${V.total}</span><span>${GAMES[V.game].name}</span></div><div class="bar"><i></i></div>`;
const on = (sel, fn, ev = 'click') => app.querySelectorAll(sel).forEach(e => e.addEventListener(ev, x => fn(e, x)));

function home(err = '') {
  const invited = (qs.get('raum') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  app.innerHTML = `
    <header class="title"><p>Unsere Familie präsentiert</p><h1>Wichtelfest</h1><p>Das große Weihnachtsspiel</p></header>
    ${err ? `<div class="card" role="alert">${esc(err)}</div>` : ''}
    <div class="card">
      <input id="name" maxlength="18" placeholder="Dein Name" value="${esc(me.name)}" autocomplete="off">
      <h3>Wähle deine Figur</h3>
      <div class="heroes">${FAMILIE.map((f, k) => `<button class="hero ${k + FIRST_FAMILY === me.av ? 'on' : ''}" data-av="${k + FIRST_FAMILY}">${avatar(k + FIRST_FAMILY)}<span><b>${f.name}</b><small>${f.job} · ${POWERS[k].name}</small></span></button>`).join('')}</div>
      <p class="note">Oder als Gast:</p>
      <div class="avatars">${GUEST_ART.map((_, i) => `<button class="pick ${i === me.av ? 'on' : ''}" data-av="${i}" aria-label="Gast ${i + 1}">${avatar(i)}</button>`).join('')}</div>
      <div class="row seg"><button data-kid="" class="${me.kid ? '' : 'on'}">Groß</button><button data-kid="1" class="${me.kid ? 'on' : ''}">Kind (bis ca. 10)</button></div>
    </div>
    <div class="card">
      <input id="code" maxlength="4" placeholder="Raumcode" value="${invited}" style="text-transform:uppercase;letter-spacing:.3em" autocapitalize="characters" autocomplete="off">
      <button class="red" id="join">Mitspielen</button>
      ${invited ? '' : '<button class="gold" id="host">Neues Spiel eröffnen</button>'}
    </div>`;
  const save = () => { me.name = $('#name').value.trim(); store('name', me.name); store('av', me.av); store('kid', me.kid); wake(); beep(660); return me.name || ($('#name').focus(), false); };
  on('[data-av]', e => {
    me.av = +e.dataset.av;
    const name = $('#name'), fam = FAMILIE[me.av - FIRST_FAMILY];
    if (fam) name.value = fam.name; else if (FAMILIE.some(f => f.name === name.value)) name.value = '';
    app.querySelectorAll('[data-av]').forEach(x => x.classList.toggle('on', x === e)); });
  on('[data-kid]', e => { me.kid = !!e.dataset.kid; app.querySelectorAll('[data-kid]').forEach(x => x.classList.toggle('on', x === e)); });
  on('#join', () => { const c = $('#code').value.toUpperCase().trim(); if (!save()) return; if (c.length !== 4) return $('#code').focus(); joinTries = 0; joinRoom(c); });
  on('#host', () => save() && createRoom());
}

function render() {
  if (!V) { if (netMsg) app.innerHTML = `<h1>Wichtelfest</h1><div class="card" style="align-items:center">${esc(netMsg)}</div><button class="ghost" id="cancel">Abbrechen</button>`, on('#cancel', () => fail('')); return; }
  // Nur neu aufbauen, wenn sich etwas Sichtbares ändert; sonst gezielt aktualisieren
  const key = [V.phase, V.round, netMsg,
    V.phase === 'play' ? { quiz: V.mine, mime: V.word, snatch: '', boss: '' }[V.game] ?? '' : JSON.stringify([V.players, V.teams, V.total])].join('|');
  dock();
  if (key === lastKey) return update();
  app.classList.toggle('still', lastKey.startsWith(`${V.phase}|${V.round}|`));
  lastKey = key;
  ({ lobby, wheel, play, reveal, end })[V.phase]();
  if (netMsg) app.insertAdjacentHTML('beforeend', banner());
  update();
}

function lobby() {
  const url = `${location.origin}${location.pathname}?raum=${V.code}${qs.get('srv') ? '&srv=' + +qs.get('srv') : ''}`;
  let qr = '';
  if (isHost) { const q = qrcode(0, 'M'); q.addData(url); q.make(); qr = `<div class="qr">${q.createSvgTag({ scalable: true, margin: 0 })}</div>`; }
  app.innerHTML = `
    <h2>Der Wichtelraum</h2>
    <div class="card"><div class="code">${V.code}</div>${qr}
      ${isHost ? '<p class="note">QR-Code scannen oder Link teilen</p><button class="ghost" id="share">Einladungslink teilen</button>' : '<p class="note">Du bist dabei! Gleich geht’s los.</p>'}</div>
    <div class="card"><h3>Mit dabei (${V.players.length})</h3>${list(V.players)}</div>
    ${isHost ? `
      <div class="card"><h3>Runden</h3><div class="row seg">${[4, 8, 12].map(n => `<button data-n="${n}" class="${V.total === n ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="row seg"><button data-team="" class="${V.teams ? '' : 'on'}">Jeder für sich</button><button data-team="1" class="${V.teams ? 'on' : ''}">Zwei Teams</button></div></div>
      <button class="gold" id="start" ${V.players.length < 2 ? 'disabled' : ''}>${V.players.length < 2 ? 'Warte auf Mitspieler …' : 'Spiel starten'}</button>
      <p class="note">Wichtig: Dein Handy ist der Spielleiter. Lass diese Seite offen und den Bildschirm an.</p>` : ''}`;
  on('[data-n]', e => { S.total = +e.dataset.n; broadcast(); });
  on('[data-team]', e => { S.teams = !!e.dataset.team; broadcast(); });
  on('#start', startGame);
  on('#share', e => navigator.share ? navigator.share({ title: 'Wichtelfest', url }).catch(() => {}) : navigator.clipboard?.writeText(url).then(() => e.textContent = 'Link kopiert', () => e.textContent = url));
}

function wheel() {
  const g = GAMES[V.game], star = g.mini ? FIRST_FAMILY + g.mini.who : null, k = powerOf(V.players.find(p => p.id === V.me));
  const icon = { boss: kobold(1), snatch: gift('#c2303d', '#f0c46b'), quiz: '<svg viewBox="0 0 64 64"><text x="32" y="50" text-anchor="middle" font-size="52" font-weight="700" fill="#ffe9b0" font-family="Fraunces,serif">?</text></svg>', mime: '<svg viewBox="0 0 64 64"><path d="M10 12h44v18q-2 24-22 28Q12 54 10 30z" fill="#fff3d4"/><path d="M19 26q6-6 11 0M35 26q6-6 11 0M20 39q12 14 24 0z" stroke="#4d2a86" stroke-width="4" fill="#4d2a86"/></svg>' };
  const art = i => i === null ? svg('0 0 100 100', frame(g.color, icon[V.game].replace('<svg', '<svg x="16" y="16" width="68" height="68"'))) : avatar(i);
  app.innerHTML = `
    <div class="top"><span>Runde ${V.round} von ${V.total}</span><span>Vorhang auf …</span></div>
    <div class="stage"><div class="spot" id="spot">${avatar(FIRST_FAMILY)}</div></div>
    <div class="card center" id="intro" style="visibility:hidden"><p class="kicker">${star === null ? 'Für alle' : `${FAMILIE[g.mini.who].name} lädt ein`}</p><h2>${g.name}</h2><p>${g.how}</p></div>
    <div class="card power-info"><h3>Deine Superkraft: ${k.name}</h3><p>${k.text} Einmal pro Runde.</p></div>`;
  const spot = $('#spot'), round = V.round;
  let n = 0;
  const spin = () => {
    if (!spot.isConnected || V.round !== round) return;
    if (++n < 18) { spot.innerHTML = avatar(FIRST_FAMILY + n % 8); beep(300 + n * 20, .04); return setTimeout(spin, 70 + n * 9); }
    spot.innerHTML = art(star); spot.classList.add('land'); $('#intro').style.visibility = ''; beep(988, .3);
  };
  spin();
}

let local = {}, spawner;
function play() {
  clearInterval(spawner);
  const skip = isHost ? '<button class="ghost" id="skip">Runde jetzt beenden</button>' : '';
  if (local.round !== V.round) local = { round: V.round, n: V.mine || 0 };
  if (V.game === 'quiz') {
    app.innerHTML = `${header()}<div class="card"><h2>${esc(V.q)}</h2></div>
      <div class="grid answers">${V.opts.map((o, i) => `<button data-a="${i}" class="${V.mine === i ? 'chosen' : ''}" ${V.mine === null ? '' : 'disabled'}>${esc(o)}</button>`).join('')}</div>
      <p class="note" id="info"></p>${skip}`;
    on('[data-a]', e => { beep(700); send({ t: 'answer', a: +e.dataset.a }); });
  }
  if (V.game === 'snatch') {
    app.innerHTML = `${header()}<div class="count" id="n">${local.n}</div><div id="field"></div>`;
    spawner = setInterval(spawn, 520); spawn();
  }
  if (V.game === 'boss') {
    app.innerHTML = `${header()}<h2>Der Frostkobold greift an!</h2>
      <button class="boss" id="boss" aria-label="Kobold antippen">${kobold(1)}</button>
      <div class="bar" style="height:22px"><i id="icebar" style="background:linear-gradient(90deg,#4aa8d8,#dff6ff)"></i></div>
      <p class="sub">Tippt alle so schnell ihr könnt!</p>${skip}`;
    on('#boss', () => { if (endAt < Date.now()) return; local.n++; if (local.n % 5 === 0) beep(300 + local.n * 3, .05); send({ t: 'hit', n: local.n }); update(); }, 'pointerdown');
  }
  if (V.game === 'mime') {
    const actor = V.players.find(p => p.id === V.actor), title = V.mode === 'mime' ? 'Pantomime' : 'Erklären';
    app.innerHTML = V.actor === V.me ? `${header()}
      <div class="card"><h3>${title} – du bist dran!</h3><div class="word">${esc(V.word)}</div>
        <p class="sub">${V.mode === 'mime' ? 'Nur darstellen, nicht sprechen!' : 'Erklären, ohne das Wort oder Teile davon zu sagen!'}</p>
        <button class="ghost" id="other" ${V.skipped ? 'disabled' : ''}>Anderes Wort (1×)</button></div>
      <div class="card"><h3>Wer hat’s erraten?</h3><div class="grid">${V.players.filter(p => p.id !== V.me).map(p => `<button class="green" data-who="${esc(p.id)}">${esc(p.name)}</button>`).join('')}</div></div>${skip}`
      : `${header()}<div class="card" style="align-items:center"><div style="width:120px;height:120px">${avatar(actor.av)}</div><h2>${esc(actor.name)} ${V.mode === 'mime' ? 'spielt Pantomime' : 'erklärt'}</h2><p class="sub">Schaut hin und ruft eure Ideen laut!</p></div>${skip}`;
    on('[data-who]', e => send({ t: 'guessed', who: e.dataset.who }));
    on('#other', () => send({ t: 'skip' }));
  }
  const mini = GAMES[V.game].mini;
  if (mini) {
    app.innerHTML = `${header()}<div class="count" id="n">${local.n}</div><p class="note">${mini.how}</p><div id="mini"></div>${skip}`;
    const round = V.round, el = $('#mini'), live = () => el.isConnected && V.round === round && V.phase === 'play' && Date.now() < endAt;
    mini.play({ el, live, kid: V.players.find(p => p.id === V.me).kid, add: n => {
      local.n = Math.max(0, local.n + n);
      const c = document.getElementById('n');
      if (c) c.textContent = local.n;
      send({ t: 'score', n: local.n });
    } });
  }
  on('#skip', finish);
}

// Superkraft-Knopf und Störungen liegen außerhalb von #app, damit ein Neuaufbau sie nicht löscht
const dockEl = document.getElementById('dock'), fxEl = document.getElementById('fx');
let fxRound = 0, fxSeen = 0;
function dock() {
  const show = V?.phase === 'play';
  document.body.classList.toggle('docked', show);
  if (!show) { dockEl.innerHTML = ''; fxEl.innerHTML = ''; return; }
  const my = V.players.find(p => p.id === V.me), k = powerOf(my), key = `${V.round}|${V.used}`;
  if (dockEl.dataset.key === key && dockEl.firstChild) return;
  dockEl.dataset.key = key;
  dockEl.innerHTML = `<button class="power" ${V.used ? 'disabled' : ''}>${avatar(my.av)}<span><b>${V.used ? 'Superkraft eingesetzt' : k.name}</b><small>${k.text}</small></span></button>`;
  dockEl.firstChild.onclick = () => { if (V.used) return; beep(660); beep(990, .25, .1); if (k.clear) fxEl.innerHTML = ''; send({ t: 'power' }); };
}
function effects() {
  if (V.phase !== 'play') return;
  if (fxRound !== V.round) { fxRound = V.round; fxSeen = 0; }
  for (const f of V.fx) {
    if (f.n <= fxSeen) continue;
    fxSeen = f.n;
    if (f.by === V.me) continue;
    const who = esc(V.players.find(p => p.id === f.by)?.name || '');
    const el = document.createElement('div');
    el.className = 'fx-' + f.type;
    if (f.type === 'splat') el.innerHTML = Array.from({ length: 6 }, (_, i) => `<i style="left:${Math.random() * 70}%;top:${15 + Math.random() * 60}%;background:${['#e0465a', '#2bb57a', '#f2b233', '#5aa8ff', '#a86be0', '#ff8a3a'][i]}"></i>`).join('');
    if (f.type === 'freeze') el.innerHTML = `<b>Bitte warten …<br><small>${who} hat dich in die Warteschleife gelegt</small></b>`;
    if (f.type === 'jet') el.innerHTML = JET;
    fxEl.append(el);
    setTimeout(() => el.remove(), f.type === 'jet' ? 1600 : 3000);
  }
}

// Gleiche Zufallsfolge auf allen Geräten = faire Runde
function spawn() {
  const f = document.getElementById('field');
  if (!f || Date.now() >= endAt) return;
  const k = Math.round((DURATION.snatch - (endAt - Date.now())) / 520);
  let s = (V.seed + k * 7919) >>> 0;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  rnd();
  const bad = rnd() < .22, my = V.players.find(p => p.id === V.me), size = my.kid ? 82 : 62;
  const b = document.createElement('button');
  b.className = 'item';
  b.setAttribute('aria-label', bad ? 'Kohle' : 'Geschenk');
  b.style.cssText = `left:${12 + rnd() * 76}%;top:${12 + rnd() * 76}%;width:${size}px;height:${size}px`;
  b.innerHTML = bad ? coal() : gift(['#c2303d', '#2b9a6c', '#3f68b8', '#8c55b0'][rnd() * 4 | 0], '#f0c46b');
  b.addEventListener('pointerdown', () => {
    if (Date.now() >= endAt) return;
    local.n += bad ? -2 : 1; beep(bad ? 160 : 900, .08); b.remove();
    document.getElementById('n').textContent = local.n;
    send({ t: 'score', n: local.n });
  });
  f.append(b);
  setTimeout(() => b.remove(), my.kid ? 1700 : 1150);
}

function reveal() {
  clearInterval(spawner);
  const g = V.gain[V.me] || 0;
  app.innerHTML = `
    <h2>${g ? `+${g} Punkte!` : 'Diesmal keine Punkte'}</h2>
    <div class="card" style="text-align:center;white-space:pre-line">${esc(V.info)}</div>
    ${teamScore()}
    <div class="card"><h3>Rangliste</h3>${list(V.players, V.gain)}</div>
    ${isHost ? `<button class="gold" id="next">${V.round >= V.total ? 'Zur Siegerehrung' : 'Nächste Runde'}</button>` : '<p class="sub">Der Spielleiter startet die nächste Runde.</p>'}`;
  on('#next', nextRound);
}

function end() {
  const s = [...V.players].sort((a, b) => b.score - a.score);
  const step = (p, place, h) => p ? `<div>${avatar(p.av)}<div class="nm">${esc(p.name)}</div><div class="box" style="height:${h}px">${place}</div></div>` : '<div></div>';
  let title = `${s[0].name} gewinnt!`;
  if (V.teams) {
    const [a, b] = [0, 1].map(t => V.players.filter(p => p.team === t).reduce((x, p) => x + p.score, 0));
    title = a === b ? 'Unentschieden!' : `Team ${a > b ? 'Sterne' : 'Tannen'} gewinnt!`;
  }
  app.innerHTML = `<h1>Frohe Weihnachten!</h1><h2>${esc(title)}</h2>
    <div class="podium">${step(s[1], 2, 66)}${step(s[0], 1, 100)}${step(s[2], 3, 44)}</div>
    ${teamScore()}<div class="card">${list(V.players)}</div>
    ${isHost ? '<button class="gold" id="again">Nochmal spielen</button>' : ''}`;
  on('#again', () => { S.phase = 'lobby'; S.round = 0; S.d = {}; broadcast(); });
}

// Kleine Aktualisierungen ohne Neuaufbau
function update() {
  if (V.phase !== 'play') return;
  const ice = document.getElementById('icebar');
  if (ice) {
    const hp = Math.max(0, 1 - Math.max(V.sum, local.n) / V.target);
    ice.style.width = hp * 100 + '%';
    const b = document.getElementById('boss');
    if (b.dataset.hp !== String(hp > 0)) { b.innerHTML = kobold(hp); b.dataset.hp = String(hp > 0); }
  }
  const info = document.getElementById('info');
  if (info) info.textContent = V.mine === null ? '' : `Antwort gespeichert – ${V.n} von ${V.players.filter(p => p.online).length} fertig`;
}

setInterval(() => {
  const i = app.querySelector('.bar:not(.thick) i:not(#icebar)');
  if (i && V?.phase === 'play') i.style.width = Math.max(0, (endAt - Date.now()) / DURATION[V.game]) * 100 + '%';
}, 100);
addEventListener('beforeunload', e => { if (isHost && S && S.phase !== 'lobby') e.preventDefault(); });

home();
