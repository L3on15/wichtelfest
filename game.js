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
GAMES.team = { name: 'Wichtel-Werkstatt', color: '#1f7a55', how: 'Alle zusammen! Ruf deinen Auftrag – wer das Teil hat, tippt es an.' };
GAMES.vote = { name: 'Wer würde eher …?', color: '#a32c46', how: 'Stimmt geheim ab. Punkte gibt es, wenn du wie die Mehrheit tippst.' };
GAMES.spy = { name: 'Wichtel-Verräter', color: '#3a2a6e', how: 'Alle kennen das Wort – nur einer nicht. Entlarvt den Verräter!' };
GAMES.expert = { name: 'Experten-Quiz', color: '#c9963c', how: 'Drei leichte Fragen – antworte richtig und schnell!' };
GAMES.finale = { name: 'Finale', color: '#2f62a8', how: 'Das große Finale' };
const DURATION = { wheel: 6000, quiz: 20000, snatch: 20000, mime: 60000, boss: 20000, expert: 15000, team: 45000, vote: 15000, spy: 75000, finale: 120000 };
MINI.forEach(m => DURATION['m' + m.who] = 25000);
const PARTS = ['Schleife', 'Glöckchen', 'Zahnrad', 'Teddyohr', 'Holzrad', 'Kerze', 'Stern', 'Socke', 'Trommel', 'Puppenhut', 'Schraube', 'Pinsel', 'Murmel', 'Schlüssel', 'Zuckerstange', 'Lokomotive', 'Kreisel', 'Flöte', 'Würfel', 'Knopf', 'Feder', 'Klebstoff', 'Säge', 'Hammer', 'Band', 'Kugel', 'Nussschale', 'Lebkuchen', 'Mütze', 'Schal', 'Laterne', 'Apfel', 'Tanne', 'Schlitten', 'Engel', 'Drachen', 'Ball', 'Buch', 'Kompass', 'Glas', 'Faden', 'Nadel', 'Farbtopf', 'Krone', 'Wagen', 'Brief', 'Paket', 'Mond'];
// Kinder (und die Figur Basto, Grundschüler) bekommen nie Trink-Anweisungen
const isKid = p => p.kid || p.av === FIRST_FAMILY + 4;
function drinkLines(gain) {
  const adults = online().filter(p => !isKid(p) && !p.bot);
  if (!adults.length) return null;
  const all = online().map(p => gain[p.id] || 0), max = Math.max(...all), min = Math.min(...all), lines = [];
  const names = l => l.map(p => p.name).join(' und ');
  if (max > min) {
    const best = adults.filter(p => (gain[p.id] || 0) === max), worst = adults.filter(p => (gain[p.id] || 0) === min);
    if (best.length) lines.push(`${names(best)}: verteile 2 Schlucke an Erwachsene.`);
    if (worst.length) lines.push(`${names(worst)}: 1 Schluck.`);
  }
  lines.push(pull('drink', DRINK_CARDS));
  return lines;
}
const TIMES = { quiz: [25000, 20000, 12000, 7000], expert: [20000, 15000, 10000, 6000] };
const setTimes = lvl => { DURATION.quiz = TIMES.quiz[lvl]; DURATION.expert = TIMES.expert[lvl]; };
const questionsFor = (p, d) => p.av !== FIRST_FAMILY + d.topic ? d.list : p.kid ? d.kidPro : d.pro;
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
    S = { phase: 'lobby', round: 0, total: 9, queue: [], teams: false, game: null, d: {}, players: [{ id: myId, ...me, score: 0, team: 0, online: true }] };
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

function kick(id) {
  const p = P(id);
  if (!p || id === myId || !confirm(`${p.name} wirklich entfernen?`)) return;
  (S.banned ||= []).push(id);
  p.conn?.open && p.conn.send({ t: 'kicked' });
  S.players = S.players.filter(x => x !== p);
  if (S.d.bets) delete S.d.bets[id];
  broadcast();
}
const manage = () => !isHost || V.solo || V.players.length < 2 ? '' : `<div class="card"><h3>Mitspieler verwalten</h3><ul class="list">${V.players.filter(p => p.id !== V.me || V.teams).map(p => `
  <li>${avatar(p.av)}<span class="nm">${esc(p.name)}</span>
    ${V.teams ? `<button class="mini t${p.team}" data-swap="${esc(p.id)}">${p.team ? 'Tannen' : 'Sterne'} ⇄</button>` : ''}
    ${p.id !== V.me ? `<button class="mini red" data-kick="${esc(p.id)}">Kicken</button>` : ''}</li>`).join('')}</ul></div>`;
const bindManage = () => {
  on('[data-kick]', e => kick(e.dataset.kick));
  on('[data-swap]', e => { P(e.dataset.swap).team ^= 1; broadcast(); });
};

/* Alleine spielen: kein Netzwerk, drei Computer-Wichtel als Gegner */
function createSolo() {
  isHost = true; code = '';
  const free = shuffle(FAMILIE.map((_, i) => i).filter(i => i + FIRST_FAMILY !== me.av)).slice(0, 3);
  S = { phase: 'lobby', solo: true, round: 0, total: 9, queue: [], teams: false, game: null, d: {},
    players: [{ id: myId, ...me, score: 0, team: 0, online: true },
      ...free.map((f, i) => ({ id: 'bot' + i, name: FAMILIE[f].name, av: f + FIRST_FAMILY, kid: false, score: 0, team: (i + 1) % 2, online: true, bot: true }))] };
  broadcast();
}
const humans = () => online().filter(p => !p.bot);

// Computer-Ergebnisse: in der Nähe deiner Leistung, mal besser, mal schlechter
function botResults() {
  const d = S.d, mine = () => Math.round((d.counts[myId] || 0) * (.5 + Math.random() * .85) * [.75, 1, 1.15, 1.35][S.level ?? 1]) || (Math.random() * 30 | 0);
  for (const p of S.players.filter(p => p.bot)) {
    if (S.game === 'quiz' && Math.random() < [.4, .6, .75, .9][S.level ?? 1]) d.answers[p.id] = { a: d.q.adult.right, left: Math.random() * DURATION.quiz };
    if (S.game === 'expert') d.pts[p.id] = (Math.random() * 4 | 0) * 50;
    if (S.game === 'snatch' || GAMES[S.game].mini) d.counts[p.id] = mine();
    if (S.game === 'finale') d.path[p.id] = { level: Math.random() * 4 | 0, done: true };
  }
}

function onMessage(c, m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'join') {
    const id = String(m.id).slice(0, 20);
    if (id === myId) return;
    if (S.banned?.includes(id)) return c.send({ t: 'kicked' });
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
  if (S.phase === 'auction' && m.t === 'bid') {
    d.bids[id] = Math.max(0, Math.min(p.score, m.v | 0));
    if (humans().every(x => x.id in d.bids)) return openBox();
    return broadcast();
  }
  if (S.phase === 'bet' && m.t === 'bet') { d.bets[id] = FINALE_BETS.some(b => b[0] === m.v) ? m.v : 0; return broadcast(); }
  if (S.phase === 'disc') return plAct(id, m);
  if (S.phase !== 'play' || m.r !== S.round) return;
  if (S.game === 'finale') {
    if (m.t !== 'path') return;
    d.path[id] = { level: Math.max(0, Math.min(3, m.level | 0)), done: !!m.done };
    checkDone();
    return broadcast();
  }
  if (S.game === 'team') {
    if (m.t !== 'press' || !d.items[id]?.includes(m.item)) return;
    const who = Object.keys(d.task).find(k => d.task[k] === m.item);
    if (!who) return;
    d.done++;
    if (d.done >= d.target) return finish();
    newTask(who);
    return broadcast();
  }
  if (S.game === 'vote' && m.t === 'vote') {
    if (d.showing || m.s !== d.idx || d.answers[id] || !P(m.who)) return;
    d.answers[id] = m.who; checkDone(); return broadcast();
  }
  if (S.game === 'spy' && m.t === 'vote') {
    if (d.step !== 'vote' || d.answers[id] || !P(m.who) || m.who === id) return;
    d.answers[id] = m.who; checkDone(); return broadcast();
  }
  if (S.game === 'expert' && m.t === 'answer') {
    if (d.showing || m.s !== d.idx || d.answers[id]) return;
    d.answers[id] = { a: m.a | 0, left: Math.max(0, d.end - Date.now()) };
    checkDone(); return broadcast();
  }
  if (m.t === 'power') {
    if (p.spent) return;
    p.spent = true;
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
  setTimes(S.level ?? 1);
  S.round = 0; S.actorTurn = 0; S.players.forEach(p => { p.score = 0; p.spent = false; });
  const pool = shuffle([...MINI.map(m => 'm' + m.who), ...CLASSIC.filter(x => !S.solo || x !== 'mime')]);
  S.queue = Array.from({ length: S.total }, (_, i) => i % 3 === 2 ? 'expert' : pool.pop());
  if (!S.solo) {
    const slots = shuffle(S.queue.map((_, i) => i).filter(i => i % 3 !== 2));
    ['team', ...(online().length >= 3 ? ['spy', 'vote'] : [])].forEach(x => S.queue[slots.pop()] = x);
  }
  S.auctionDone = false;
  const here = new Set(online().map(p => p.av - FIRST_FAMILY));
  S.topics = shuffle(EXPERT.map((_, i) => i)).sort((a, b) => here.has(a) - here.has(b)); // Anwesende zuerst (vom Ende gezogen)
  nextRound();
}

function auction() {
  S.phase = 'auction'; S.auctionDone = true;
  S.d = { bids: Object.fromEntries(S.players.filter(p => p.bot).map(p => [p.id, Math.min(p.score, Math.random() * 4 | 0)])) };
  schedule(20000, openBox);
  broadcast();
}
function openBox() {
  if (S.phase !== 'auction') return;
  clearTimeout(timer);
  const bids = S.d.bids, top = Math.max(0, ...S.players.map(p => bids[p.id] || 0));
  let text = 'Niemand hat geboten. Die Kiste bleibt zu.', winner = null;
  if (top > 0) {
    const p = shuffle(S.players.filter(p => bids[p.id] === top))[0];
    winner = p.id; p.score -= top;
    const leader = S.players.filter(x => x !== p).sort((a, b) => b.score - a.score)[0];
    const box = choose([
      ['Ein Goldschatz', () => { p.score += 7; return '+7 Punkte'; }],
      ['Ein praller Sack Nüsse', () => { p.score += 5; return '+5 Punkte'; }],
      ['Zauberhandschuhe', () => { const n = Math.min(3, leader?.score || 0); if (leader) leader.score -= n; p.score += n; return `${n} Punkte von ${leader?.name || 'niemandem'} stibitzt`; }],
      ['Ein Stern für die Superkraft', () => { p.spent = false; p.score += 2; return 'Superkraft wieder aufgeladen und +2'; }],
      ['Ein Stück Kohle', () => { p.score = Math.max(0, p.score - 2); return 'Pech: −2 Punkte'; }],
      ['Eine leere Schachtel', () => 'Nichts drin!']
    ]);
    text = `${p.name} bezahlt ${top} und findet: ${box[0]}. ${box[1]()}.`;
  }
  S.phase = 'auctionResult'; S.d = { text, winner };
  broadcast();
}

function nextRound() {
  if (!S.auctionDone && S.round === Math.floor(S.total / 2)) return auction();
  if (S.round > S.total) { S.phase = 'end'; S.d = {}; clearTimeout(timer); return broadcast(); }
  if (S.round === S.total) { S.round++; S.game = 'finale'; S.phase = 'bet'; S.fin = pull('finals', [0, 1, 2, 3, 4, 5, 6, 7, 8]); S.d = { bets: Object.fromEntries(S.players.filter(p => p.bot).map(p => [p.id, [0, .25, .5, 1][Math.random() * 4 | 0]])) }; clearTimeout(timer); return broadcast(); }
  S.round++;
  S.game = S.queue.shift(); S.phase = 'wheel';
  S.d = S.game === 'expert' ? { topic: S.topics.pop() } : {};
  if (S.topics.length === 0) S.topics = shuffle(EXPERT.map((_, i) => i));
  schedule(DURATION.wheel, startPlay); broadcast();
}

function startPlay() {
  const d = S.d = { used: [], fx: [], counts: {}, topic: S.d.topic, bets: S.d.bets };
  S.phase = 'play';
  if (S.game === 'quiz') {
    d.answers = {};
    d.q = {};
    for (const [key, list] of [['kid', QUIZ_KIDS], ['adult', QUIZ_ADULTS]]) {
      const [q, right, ...wrong] = S.level === 0 ? pull('kid', QUIZ_KIDS) : pull(key, list);
      const opts = shuffle([right, ...wrong]);
      d.q[key] = { q, opts, right: opts.indexOf(right) };
    }
  }
  if (S.game === 'expert') {
    const take = (key, list, n) => Array.from({ length: n }, () => pull(key + d.topic, list[d.topic]));
    const ask = ([q, right, ...wrong]) => { const opts = shuffle([right, ...wrong]); return { q, opts, right: opts.indexOf(right) }; };
    const hard = S.level ?? 1;
    d.list = [...take('easy', EXPERT.map(t => t.q), 3 - hard), ...take('hard', HARD, hard)].map(ask);
    // Die Person, um deren Thema es geht, bekommt besonders schwere Fragen (Kinder: eine Stufe milder)
    d.pro = take('pro', PRO, 3).map(ask);
    d.kidPro = take('hard', HARD, 3).map(ask);
    d.idx = 0; d.pts = {}; d.answers = {}; d.showing = false;
    schedule(DURATION.expert, showAnswer);
    return broadcast();
  }
  if (S.game === 'team') {
    const on = online(), parts = shuffle(PARTS);
    d.items = {}; d.task = {}; d.done = 0; d.target = on.length * ((S.level ?? 1) + 3);
    on.forEach(p => d.items[p.id] = parts.splice(0, 4));
    on.forEach(p => newTask(p.id));
  }
  if (S.game === 'vote') {
    d.list = shuffle(WOULD).slice(0, 3); d.idx = 0; d.pts = {}; d.answers = {}; d.showing = false;
    schedule(DURATION.vote, showVotes);
    return broadcast();
  }
  if (S.game === 'spy') {
    [d.cat, d.word] = pull('spy', SPY_WORDS);
    d.spy = choose(humans()).id; d.order = shuffle(humans().map(p => p.id)); d.step = 'talk'; d.answers = {};
    schedule(DURATION.spy, startSpyVote);
    return broadcast();
  }
  if (S.game === 'finale') { d.seed = Math.random() * 1e9 | 0; d.path = {}; }
  if (S.game === 'snatch') { d.seed = Math.random() * 1e9 | 0; }
  if (S.game === 'boss') { d.target = humans().reduce((a, p) => a + (p.kid ? 35 : 60) * TEMPO[S.level ?? 1], 0); }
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

// Auftrag: möglichst ein Teil von einem anderen Gerät, das gerade niemand sonst braucht
function newTask(id) {
  const d = S.d, taken = Object.values(d.task);
  const free = Object.entries(d.items).flatMap(([owner, items]) => owner === id ? [] : items).filter(x => !taken.includes(x));
  d.task[id] = shuffle(free.length ? free : Object.values(d.items).flat())[0];
}

const choose = a => a[Math.random() * a.length | 0];
const tally = answers => Object.values(answers).reduce((t, id) => (t[id] = (t[id] || 0) + 1, t), {});
function showVotes() {
  const d = S.d;
  if (S.phase !== 'play' || d.showing) return;
  d.showing = true;
  const t = tally(d.answers), top = Math.max(0, ...Object.values(t));
  for (const [voter, choice] of Object.entries(d.answers)) if (t[choice] === top) d.pts[voter] = (d.pts[voter] || 0) + 1;
  schedule(3500, () => {
    if (++d.idx >= d.list.length) return finish();
    d.showing = false; d.answers = {};
    schedule(DURATION.vote, showVotes);
    broadcast();
  });
  broadcast();
}
function startSpyVote() {
  if (S.phase !== 'play' || S.game !== 'spy' || S.d.step === 'vote') return;
  S.d.step = 'vote';
  schedule(25000, finish);
  broadcast();
}

function checkDone() {
  if (S.phase !== 'play') return;
  if (S.game === 'vote' && !S.d.showing && humans().every(p => S.d.answers[p.id])) showVotes();
  if (S.game === 'spy' && S.d.step === 'vote' && humans().every(p => S.d.answers[p.id])) finish();
  if (S.game === 'quiz' && humans().every(p => S.d.answers[p.id])) finish();
  if (S.game === 'expert' && !S.d.showing && humans().every(p => S.d.answers[p.id])) showAnswer();
  if (S.game === 'finale' && humans().every(p => S.d.path[p.id]?.done)) finish();
}

function showAnswer() {
  const d = S.d;
  if (d.showing) return;
  d.showing = true;
  for (const id in d.answers) if (P(id) && d.answers[id].a === questionsFor(P(id), d)[d.idx].right) d.pts[id] = (d.pts[id] || 0) + 40 + Math.round(d.answers[id].left / DURATION.expert * 20);
  schedule(2500, () => {
    if (++d.idx >= d.list.length) return finish();
    d.showing = false; d.answers = {};
    schedule(DURATION.expert, showAnswer);
    broadcast();
  });
  broadcast();
}

function finish() {
  if (S.phase !== 'play') return;
  clearTimeout(timer);
  if (S.solo) botResults();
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
  if (S.game === 'expert') {
    for (const p of S.players) gain[p.id] = d.pts[p.id] || 0;
    info = `Experten-Quiz ${EXPERT[d.topic].topic} geschafft!`;
  }
  if (S.game === 'finale') {
    const lines = [];
    for (const p of S.players) {
      const level = d.path[p.id]?.level || 0, pct = d.bets[p.id] || 0, stake = Math.round(p.score * pct);
      gain[p.id] = level >= 3 ? stake + 4 : level === 2 ? 0 : -stake;
      lines.push(`${p.name}: ${level}/3 Stufen, gesetzt ${stake} → ${gain[p.id] > 0 ? '+' : ''}${gain[p.id]}`);
    }
    info = lines.join('\n');
  }
  if (S.game === 'team') info = d.done >= d.target ? 'Geschafft! Alle Geschenke sind fertig – 3 Punkte für jeden.' : `Knapp: ${d.done} von ${d.target} Teilen. 1 Punkt für jeden.`;
  if (S.game === 'vote') {
    for (const p of S.players) gain[p.id] = d.pts[p.id] || 0;
    info = 'Ihr kennt euch ja erstaunlich gut!';
  }
  let caught = null;
  if (S.game === 'spy') {
    const t = tally(d.answers), mine = t[d.spy] || 0, other = Math.max(0, ...Object.entries(t).filter(([id]) => id !== d.spy).map(([, n]) => n));
    caught = mine > other;
    info = `${P(d.spy)?.name || 'Jemand'} war der Verräter. Das Wort war „${d.word}“. ${caught ? 'Entlarvt!' : 'Entkommen!'}`;
  }
  // Gemeinschaftsspiele: alle gleich (geschafft 3, sonst 1)
  const shared = S.game === 'team' ? d.done >= d.target : S.game === 'boss' ? Object.values(d.counts).reduce((a, b) => a + b, 0) >= d.target : null;
  // Platzierung statt Rohpunkte: 1. = 4, 2. = 3, 3. = 2, alle anderen = 1 (Gleichstand = gleicher Platz)
  if (caught !== null) S.players.forEach(p => gain[p.id] = p.id === d.spy ? (caught ? 1 : 4) : (caught ? 3 : 1));
  else if (shared !== null) S.players.forEach(p => gain[p.id] = shared ? 3 : 1);
  else if (S.game !== 'finale') {
    const raw = S.players.map(p => gain[p.id] || 0);
    S.players.forEach((p, i) => gain[p.id] = raw[i] > 0 ? Math.max(1, 4 - raw.filter(x => x > raw[i]).length) : 1);
  }
  const used = [], blocker = d.used.find(id => powerOf(P(id) || {}).clear);
  // Reihenfolge zählt: erst eigene Punkte verändern, dann andere ärgern
  const rank = k => k.crown || k.mul ? 0 : k.cap ? 1 : 2;
  const active = d.used.filter(P).map(id => ({ id, p: P(id), k: powerOf(P(id)) })).sort((a, b) => rank(a.k) - rank(b.k));
  for (const { id, p, k } of active) {
    if (blocker && !k.clear) { used.push(`${p.name}: ${k.name} (gelöscht!)`); continue; }
    let note = k.name;
    const others = S.players.filter(x => x.id !== id).sort((a, b) => b.score - a.score);
    const take = (x, n) => { n = Math.max(0, Math.min(n, x.score + (gain[x.id] || 0))); gain[x.id] = (gain[x.id] || 0) - n; return n; };
    if (k.crown) { for (const x of others) if (gain[x.id] === 4) gain[x.id] = 3; gain[id] = 4; }
    if (k.mul) gain[id] = Math.max((gain[id] || 0) * k.mul, (gain[id] || 0) + 2);
    if (k.add) gain[id] = (gain[id] || 0) + k.add;
    if (others.length) {
      if (k.cap) { const x = others[0]; gain[x.id] = Math.min(gain[x.id] || 0, 1); note += ` gegen ${x.name}`; }
      if (k.steal) { gain[id] = (gain[id] || 0) + take(others[0], k.steal); note += ` bei ${others[0].name}`; }
      if (k.bomb) { const x = others[Math.random() * others.length | 0]; take(x, k.bomb); note += ` auf ${x.name}`; }
    }
    used.push(`${p.name}: ${note}`);
  }
  if (used.length) info += `\nSuperkräfte: ${used.join(', ')}`;
  for (const id in gain) if (P(id)) P(id).score += gain[id];
  S.phase = 'reveal'; S.d = { gain, info, drink: S.drink ? drinkLines(gain) : null };
  broadcast();
}

// Jedes Gerät bekommt nur, was es sehen darf
function view(p) {
  const d = S.d, v = {
    phase: S.phase, level: S.level ?? 1, fin: S.fin, solo: !!S.solo, game: S.game, round: S.round, total: S.total, teams: S.teams, code,
    left: d.end ? Math.max(0, d.end - Date.now()) : 0, me: p.id,
    players: S.players.map(({ id, name, av, kid, team, score, online }) => ({ id, name, av, kid, team, score, online }))
  };
  if (S.phase === 'reveal') { v.gain = d.gain; v.info = d.info; v.drink = isKid(p) ? null : d.drink; }
  v.drinkMode = !!S.drink;
  if (S.phase === 'disc') v.dc = plView();
  if (S.game === 'expert') v.topic = d.topic;
  if (S.phase === 'auction') { v.bid = d.bids[p.id] ?? null; v.n = Object.keys(d.bids).length; }
  if (S.phase === 'auctionResult') { v.text = d.text; v.winner = d.winner; }
  if (S.phase === 'bet') { v.bet = d.bets[p.id] ?? null; v.n = Object.keys(d.bets).length; }
  if (S.phase === 'play') {
    v.used = !!p.spent; v.fx = d.fx;
    if (S.game === 'expert') { const q = questionsFor(p, d)[d.idx]; v.pro = p.av === FIRST_FAMILY + d.topic; v.step = d.idx; v.q = q.q; v.opts = q.opts; v.mine = d.answers[p.id]?.a ?? null; v.n = Object.keys(d.answers).length; v.right = d.showing ? q.right : null; }
    if (S.game === 'team') { v.items = d.items[p.id] || []; v.task = d.task[p.id] || null; v.done = d.done; v.target = d.target; }
    if (S.game === 'vote') { v.step = d.idx; v.q = d.list[d.idx]; v.mine = d.answers[p.id] ?? null; v.n = Object.keys(d.answers).length; v.tally = d.showing ? tally(d.answers) : null; }
    if (S.game === 'spy') { v.step = d.step; v.spy = p.id === d.spy; v.cat = d.cat; v.word = v.spy ? null : d.word; v.order = d.order; v.mine = d.answers[p.id] ?? null; v.n = Object.keys(d.answers).length; }
    if (S.game === 'finale') { v.seed = d.seed; v.path = d.path; v.done = d.path[p.id] || null; }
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
    if (m.t === 'kicked') return fail('Der Spielleiter hat dich aus dem Raum entfernt.');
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
  V = v; setTimes(v.level); endAt = Date.now() + v.left; render(); effects(); window.juice?.(v);
}

const banner = () => netMsg && V ? `<div class="warn">${esc(netMsg)}</div>` : '';
const list = (players, gain) => `<ul class="list">${[...players].sort((a, b) => b.score - a.score).map((p, i) => `
  <li class="${p.id === V.me ? 'me' : ''} ${p.online ? '' : 'off'}">
    ${V.phase === 'lobby' ? '' : `<b>${i + 1}.</b>`}${avatar(p.av)}<span class="nm">${esc(p.name)}</span>
    ${p.kid ? '<span class="tag">Kind</span>' : ''}${V.teams ? `<span class="tag t${p.team}">${p.team ? 'Tannen' : 'Sterne'}</span>` : ''}
    ${gain?.[p.id] ? `<span class="plus">${gain[p.id] > 0 ? '+' : ''}${gain[p.id]}</span>` : ''}${V.phase === 'lobby' ? '' : `<span class="pt">${p.score}</span>`}
  </li>`).join('')}</ul>`;
const teamScore = () => V.teams ? `<div class="row">${[0, 1].map(t => `<div class="card" style="align-items:center;gap:0"><span class="tag t${t}">Team ${t ? 'Tannen' : 'Sterne'}</span><span class="count">${V.players.filter(p => p.team === t).reduce((a, p) => a + p.score, 0)}</span></div>`).join('')}</div>` : '';
const header = () => `<div class="top"><span>${V.round > V.total ? 'Finale' : `Runde ${V.round} von ${V.total}`}</span><span>${V.game === 'finale' ? finalName(V.fin) : GAMES[V.game].name}</span></div><div class="bar"><i></i></div>`;
const on = (sel, fn, ev = 'click') => app.querySelectorAll(sel).forEach(e => e.addEventListener(ev, x => fn(e, x)));

const BIO = [
  'Schwingt den Pinsel und bringt Farbe ins Fest.',
  'Behält im Zahnlabor jeden Auftrag im Blick – und glänzt wie eine Krone.',
  'Hoch hinaus: bei der Luftwaffe zu Hause und nie ohne Überblick.',
  'Die gute Seele im Vorzimmer – ohne Termin geht hier gar nichts.',
  'Lebt für den Fußball und dribbelt jeden aus.',
  'Schaut dir in die Augen und weiß, was du gleich tippst.',
  'Werkfeuerwehr: immer einsatzbereit, wenn die Lichterkette raucht.',
  'Zwei für alle Fälle: mit Erfahrung, Apfelkuchen und Schlitzohr-Lächeln.'
];
function about() {
  const i = me.av - FIRST_FAMILY, k = i >= 0 ? POWERS[i] : POWERS[POWERS.length - 1];
  return `<p>${i >= 0 ? BIO[i] : 'Gast beim Wichtelfest – herzlich willkommen!'}</p><p><b>${k.name}:</b> ${k.text}</p>`;
}

function home(err = '') {
  const invited = (qs.get('raum') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  app.innerHTML = `
    <header class="title"><p>Unsere Familie präsentiert</p><h1>Wichtelfest</h1><p>Das große Weihnachtsspiel</p></header>
    ${err ? `<div class="card" role="alert">${esc(err)}</div>` : ''}
    <div class="card">
      <input id="name" maxlength="18" placeholder="Dein Name" value="${esc(me.name)}" autocomplete="off">
      <h3>Wähle deine Figur</h3>
      <div class="heroes">${FAMILIE.map((f, k) => `<button class="hero ${k + FIRST_FAMILY === me.av ? 'on' : ''}" data-av="${k + FIRST_FAMILY}">${avatar(k + FIRST_FAMILY)}<span><b>${f.name}</b><small>${f.job} · ${POWERS[k].name}</small></span></button>`).join('')}</div>
      <div class="about" id="about" aria-live="polite">${about()}</div>
      <p class="note">Oder als Gast:</p>
      <div class="avatars">${GUEST_ART.map((_, i) => `<button class="pick ${i === me.av ? 'on' : ''}" data-av="${i}" aria-label="Gast ${i + 1}">${avatar(i)}</button>`).join('')}</div>
      <div class="row seg"><button data-kid="" class="${me.kid ? '' : 'on'}">Groß</button><button data-kid="1" class="${me.kid ? 'on' : ''}">Kind (bis ca. 10)</button></div>
    </div>
    <div class="card">
      <input id="code" maxlength="4" placeholder="Raumcode" value="${invited}" style="text-transform:uppercase;letter-spacing:.3em" autocapitalize="characters" autocomplete="off">
      <button class="red" id="join">Mitspielen</button>
      ${invited ? '' : '<button class="gold" id="host">Neues Spiel eröffnen</button><button class="ghost" id="solo">Alleine spielen</button>'}
    </div>`;
  const save = () => { me.name = $('#name').value.trim(); store('name', me.name); store('av', me.av); store('kid', me.kid); wake(); beep(660); return me.name || ($('#name').focus(), false); };
  on('[data-av]', e => {
    me.av = +e.dataset.av;
    $('#about').innerHTML = about();
    const name = $('#name'), fam = FAMILIE[me.av - FIRST_FAMILY];
    if (fam) name.value = fam.name; else if (FAMILIE.some(f => f.name === name.value)) name.value = '';
    app.querySelectorAll('[data-av]').forEach(x => x.classList.toggle('on', x === e)); });
  on('[data-kid]', e => { me.kid = !!e.dataset.kid; app.querySelectorAll('[data-kid]').forEach(x => x.classList.toggle('on', x === e)); });
  on('#join', () => { const c = $('#code').value.toUpperCase().trim(); if (!save()) return; if (c.length !== 4) return $('#code').focus(); joinTries = 0; joinRoom(c); });
  on('#host', () => save() && createRoom());
  on('#solo', () => save() && createSolo());
}

function render() {
  if (!V) { if (netMsg) app.innerHTML = `<h1>Wichtelfest</h1><div class="card" style="align-items:center">${esc(netMsg)}</div><button class="ghost" id="cancel">Abbrechen</button>`, on('#cancel', () => fail('')); return; }
  // Nur neu aufbauen, wenn sich etwas Sichtbares ändert; sonst gezielt aktualisieren
  const key = [V.phase, V.round, netMsg,
    V.phase === 'disc' ? JSON.stringify([V.dc, V.players]) : V.phase === 'bet' ? `${V.bet}|${V.n}` : V.phase === 'auction' ? `${V.bid}|${V.n}` : V.phase === 'play' ? { quiz: V.mine, expert: `${V.step}|${V.mine}|${V.right}`, mime: V.word, team: `${V.task}|${V.done}`, vote: `${V.step}|${V.mine}|${!!V.tally}`, spy: `${V.step}|${V.mine}`, snatch: '', boss: '' }[V.game] ?? '' : JSON.stringify([V.players, V.teams, V.total, V.drinkMode, V.level])].join('|');
  dock();
  if (key === lastKey) return update();
  app.classList.toggle('still', lastKey.startsWith(`${V.phase}|${V.round}|`));
  lastKey = key;
  ({ lobby, wheel, auction: auctionView, auctionResult, bet, play, reveal, end, disc })[V.phase]();
  if (netMsg) app.insertAdjacentHTML('beforeend', banner());
  update();
}

function lobby() {
  const url = `${location.origin}${location.pathname}?raum=${V.code}${qs.get('srv') ? '&srv=' + +qs.get('srv') : ''}`;
  let qr = '';
  if (isHost && !V.solo) { const q = qrcode(0, 'M'); q.addData(url); q.make(); qr = `<div class="qr">${q.createSvgTag({ scalable: true, margin: 0 })}</div>`; }
  app.innerHTML = `
    <h2>${V.solo ? 'Solo-Abenteuer' : 'Der Wichtelraum'}</h2>
    <div class="card" ${V.solo ? 'hidden' : ''}><div class="code">${V.code}</div>${qr}
      <p class="note">Schwierigkeit: <b>${LEVELS[V.level]}</b></p>
      ${isHost ? '<p class="note">QR-Code scannen oder Link teilen</p><button class="ghost" id="share">Einladungslink teilen</button>' : '<p class="note">Du bist dabei! Gleich geht’s los.</p>'}</div>
    ${V.drinkMode ? '<div class="card center"><h3>Trinkmodus – nur für Erwachsene</h3><p class="note">Kleine Schlucke, keine Shots. Wasser oder Saft zählt genauso. Niemand muss trinken. Wer noch fährt, trinkt keinen Alkohol.</p></div>' : ''}
    <div class="card"><h3>Mit dabei (${V.players.length})</h3>${list(V.players)}</div>
    ${manage()}
    ${isHost ? `
      <div class="card" ${V.solo ? 'hidden' : ''}><h3>Modus</h3><div class="row seg"><button data-drink="" class="${V.drinkMode ? '' : 'on'}">Familienspiel</button><button data-drink="1" class="${V.drinkMode ? 'on' : ''}">Trinkspiel (18+)</button></div></div>
      <div class="card"><h3>Schwierigkeit</h3><div class="grid seg">${LEVELS.map((n, i) => `<button data-level="${i}" class="${V.level === i ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <div class="card"><h3>Runden</h3><div class="row seg">${[6, 9, 12].map(n => `<button data-n="${n}" class="${V.total === n ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="row seg"><button data-team="" class="${V.teams ? '' : 'on'}">Jeder für sich</button><button data-team="1" class="${V.teams ? 'on' : ''}">Zwei Teams</button></div></div>
      <button class="gold" id="start" ${V.players.length < 2 ? 'disabled' : ''}>${V.players.length < 2 ? 'Warte auf Mitspieler …' : 'Spiel starten'}</button>
      ${plLobby()}
      <p class="note">${V.solo ? 'Du spielst gegen drei Computer-Wichtel.' : 'Wichtig: Dein Handy ist der Spielleiter. Lass diese Seite offen und den Bildschirm an.'}</p>` : ''}`;
  bindManage();
  on('[data-drink]', e => {
    if (e.dataset.drink && !S.drink && !confirm('Trinkspiel: Alle, die trinken, sind volljährig? Kinder müssen beim Beitreten „Kind“ wählen.')) return;
    S.drink = !!e.dataset.drink; broadcast();
  });
  on('[data-level]', e => { S.level = +e.dataset.level; broadcast(); });
  on('[data-n]', e => { S.total = +e.dataset.n; broadcast(); });
  on('[data-team]', e => { S.teams = !!e.dataset.team; broadcast(); });
  on('#start', startGame);
  plBind();
  on('#share', e => navigator.share ? navigator.share({ title: 'Wichtelfest', url }).catch(() => {}) : navigator.clipboard?.writeText(url).then(() => e.textContent = 'Link kopiert', () => e.textContent = url));
}

function wheel() {
  const g = GAMES[V.game], k = powerOf(V.players.find(p => p.id === V.me));
  const icon = id => GAMES[id].mini ? `<svg viewBox="0 0 64 64">${SYMBOL[GAMES[id].mini.who]}</svg>` : {
    vote: '<svg viewBox="0 0 64 64"><path d="M8 12h48v32H34L20 56V44H8z" fill="#fff3d4"/><path d="M20 28l8 8 16-16" stroke="#a32c46" stroke-width="6" fill="none"/></svg>',
    spy: '<svg viewBox="0 0 64 64"><path d="M6 24q26-12 52 0q0 20-14 20q-8 0-12-10q-4 10-12 10Q6 44 6 24z" fill="#1b1238" stroke="#f0c46b" stroke-width="3"/><circle cx="20" cy="30" r="5" fill="#fff"/><circle cx="44" cy="30" r="5" fill="#fff"/></svg>',
    boss: kobold(1), team: gift('#1f7a55', '#f0c46b'), snatch: gift('#c2303d', '#f0c46b'),
    quiz: '<svg viewBox="0 0 64 64"><text x="32" y="50" text-anchor="middle" font-size="52" font-weight="700" fill="#ffe9b0" font-family="Fraunces,serif">?</text></svg>',
    mime: '<svg viewBox="0 0 64 64"><path d="M10 12h44v18q-2 24-22 28Q12 54 10 30z" fill="#fff3d4"/><path d="M19 26q6-6 11 0M35 26q6-6 11 0M20 39q12 14 24 0z" stroke="#4d2a86" stroke-width="4" fill="#4d2a86"/></svg>' }[id];
  const art = id => id === 'expert' ? avatar(FIRST_FAMILY + V.topic) : svg('0 0 100 100', frame('#2f4a86', icon(id).replace('<svg', '<svg x="18" y="18" width="64" height="64"')));
  app.innerHTML = `
    <div class="top"><span>Runde ${V.round} von ${V.total}</span><span>Vorhang auf …</span></div>
    <div class="stage"><div class="spot" id="spot">${art(V.game)}</div></div>
    <div class="card center" id="intro" style="visibility:hidden"><p class="kicker">${V.game === 'expert' ? `Thema von ${FAMILIE[V.topic].name}` : 'Nächstes Spiel'}</p><h2>${V.game === 'expert' ? `Experten-Quiz: ${EXPERT[V.topic].topic}` : g.name}</h2><p>${g.how}</p></div>
    <div class="card power-info"><h3>Deine Superkraft: ${k.name}</h3><p>${k.text} Nur einmal im ganzen Spiel!</p></div>`;
  const spot = $('#spot'), round = V.round;
  let n = 0;
  const spin = () => {
    if (!spot.isConnected || V.round !== round) return;
    if (++n < 18) { const ids = Object.keys(GAMES).filter(x => x !== 'expert' && x !== 'finale'); spot.innerHTML = art(ids[n % ids.length]); beep(300 + n * 20, .04); return setTimeout(spin, 70 + n * 9); }
    spot.innerHTML = art(V.game); spot.classList.add('land'); $('#intro').style.visibility = ''; beep(988, .3);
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
  if (V.game === 'expert') {
    const shown = V.right !== null;
    app.innerHTML = `${header()}<p class="kicker center">${esc(EXPERT[V.topic].topic)} · Frage ${V.step + 1} von 3</p>${V.pro ? '<p class="center"><span class="tag t0">Dein Fachgebiet – Profi-Frage!</span></p>' : ''}<div class="card"><h2>${esc(V.q)}</h2></div>
      <div class="grid answers">${V.opts.map((o, i) => `<button data-a="${i}" class="${V.mine === i ? 'chosen' : ''} ${shown ? (i === V.right ? 'right' : 'wrong') : ''}" ${V.mine !== null || shown ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
      <p class="note" id="info"></p>`;
    on('[data-a]', e => { beep(700); send({ t: 'answer', a: +e.dataset.a, s: V.step }); });
  }
  if (V.game === 'vote') {
    const shown = V.tally, top = shown ? Math.max(0, ...Object.values(shown)) : 0;
    app.innerHTML = `${header()}<p class="kicker center">Frage ${V.step + 1} von 3</p><div class="card"><h2>${esc(V.q)}</h2></div>
      <div class="grid">${V.players.filter(p => p.online).map(p => `<button class="who ${V.mine === p.id ? 'on' : ''} ${shown && top && shown[p.id] === top ? 'top' : ''}" data-who="${esc(p.id)}" ${V.mine || shown ? 'disabled' : ''}>${avatar(p.av)}<span>${esc(p.name)}</span>${shown ? `<b>${shown[p.id] || 0}</b>` : ''}</button>`).join('')}</div>${skip}`;
    on('[data-who]', e => send({ t: 'vote', who: e.dataset.who, s: V.step }));
  }
  if (V.game === 'spy') {
    const name = id => V.players.find(p => p.id === id)?.name || '';
    app.innerHTML = `${header()}
      <div class="card center ${V.spy ? 'traitor' : ''}"><p class="kicker">${V.spy ? 'Psst – nicht zeigen!' : 'Geheimes Wort – nicht zeigen!'}</p>
        <div class="word">${V.spy ? 'Du bist der Verräter' : esc(V.word)}</div><p>${V.spy ? `Du kennst nur die Kategorie: <b>${esc(V.cat)}</b>. Tu so, als wüsstest du das Wort!` : `Kategorie: ${esc(V.cat)}`}</p></div>
      ${V.step === 'talk' ? `<div class="card"><h3>Sagt reihum ein Hinweiswort</h3><p>${V.order.map((id, i) => `${i + 1}. ${esc(name(id))}`).join(' · ')}</p></div>
        ${isHost ? '<button class="gold" id="tovote">Jetzt abstimmen</button>' : ''}`
      : `<h3 class="center">Wer ist der Verräter?</h3><div class="grid">${V.players.filter(p => p.online && p.id !== V.me).map(p => `<button class="who ${V.mine === p.id ? 'on' : ''}" data-who="${esc(p.id)}" ${V.mine ? 'disabled' : ''}>${avatar(p.av)}<span>${esc(p.name)}</span></button>`).join('')}</div>`}`;
    on('#tovote', startSpyVote);
    on('[data-who]', e => send({ t: 'vote', who: e.dataset.who }));
  }
  if (V.game === 'team') {
    app.innerHTML = `${header()}<div class="card center"><p class="kicker">Du brauchst – laut rufen!</p><div class="word">${esc(V.task || '–')}</div></div>
      <div class="grid">${V.items.map(x => `<button class="box3" data-item="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <p class="sub">Gemeinsam geschafft: <b>${V.done} / ${V.target}</b></p>${skip}`;
    on('[data-item]', e => { beep(600, .08); send({ t: 'press', item: e.dataset.item }); }, 'pointerdown');
  }
  if (V.game === 'finale') {
    app.innerHTML = `${header()}<div id="pfad" class="stack"></div><p class="note" id="others"></p>${skip}`;
    const round = V.round, el = $('#pfad'), kid = V.players.find(p => p.id === V.me).kid;
    const state = { level: V.done?.level || 0, lives: V.done?.done ? 0 : lives(kid, V.level) };
    runFinal({ el, game: V.fin, kid, lvl: V.level, seed: V.seed, state, live: () => el.isConnected && V.round === round && V.phase === 'play' && Date.now() < endAt,
      report: () => send({ t: 'path', level: state.level, done: state.level >= 3 || state.lives <= 0 }) });
  }
  const mini = GAMES[V.game].mini;
  if (mini) {
    app.innerHTML = `${header()}<div class="count" id="n">${local.n}</div><p class="note">${mini.how}</p><div id="mini"></div>${skip}`;
    const round = V.round, el = $('#mini'), live = () => el.isConnected && V.round === round && V.phase === 'play' && Date.now() < endAt;
    mini.play({ el, live, lvl: V.level, kid: V.players.find(p => p.id === V.me).kid, add: n => {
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
let fxRound = 0, fxSeen = 0, shield = 0;
function dock() {
  const show = V?.phase === 'play' && V.game !== 'finale';
  document.body.classList.toggle('docked', show);
  if (!show) { dockEl.innerHTML = ''; dockEl.dataset.key = ''; fxEl.innerHTML = ''; return; }
  const my = V.players.find(p => p.id === V.me), k = powerOf(my), key = `${V.round}|${V.used}`;
  if (dockEl.dataset.key === key) return;
  dockEl.dataset.key = key;
  if (V.used) { dockEl.innerHTML = ''; return; }
  dockEl.innerHTML = `<div class="ask" hidden><b>${k.name}</b><small>${k.text} Nur einmal im Spiel!</small><button class="gold">Jetzt einsetzen</button></div>
    <button class="power" aria-label="Superkraft ${k.name}">${avatar(my.av)}<i>★</i></button>`;
  const ask = dockEl.querySelector('.ask');
  dockEl.querySelector('.power').onclick = () => ask.hidden = !ask.hidden;
  ask.querySelector('button').onclick = () => { ask.hidden = true; beep(660); beep(990, .25, .1); if (k.clear) { fxEl.innerHTML = ''; shield = V.round; } send({ t: 'power' }); };
}
function effects() {
  if (V.phase !== 'play') return;
  if (fxRound !== V.round) { fxRound = V.round; fxSeen = 0; }
  for (const f of V.fx) {
    if (f.n <= fxSeen) continue;
    fxSeen = f.n;
    if (f.by === V.me || shield === V.round) continue;
    const who = esc(V.players.find(p => p.id === f.by)?.name || '');
    const el = document.createElement('div');
    el.className = 'fx-' + f.type;
    if (f.type === 'splat') el.innerHTML = Array.from({ length: 6 }, (_, i) => `<i style="left:${Math.random() * 70}%;top:${15 + Math.random() * 60}%;background:${['#e0465a', '#2bb57a', '#f2b233', '#5aa8ff', '#a86be0', '#ff8a3a'][i]}"></i>`).join('');
    if (f.type === 'freeze') el.innerHTML = `<b>Bitte warten …<br><small>${who} hat dich in die Warteschleife gelegt</small></b>`;
    if (f.type === 'jet') el.innerHTML = JET;
    fxEl.append(el);
    setTimeout(() => el.remove(), f.type === 'jet' ? 1600 : 6000);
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
  setTimeout(() => b.remove(), (my.kid ? 1700 : 1150) / TEMPO[V.level]);
}

const bigGift = () => `<div class="bigbox">${gift('#c2303d', '#f0c46b')}</div>`;
function auctionView() {
  const my = V.players.find(p => p.id === V.me);
  app.innerHTML = `<header class="title"><p>Halbzeit</p><h2>Geschenke-Auktion</h2></header>${bigGift()}
    <div class="card center"><p>Was ist drin? Gold, Nüsse, Zauberei – oder nur Kohle. Wer am meisten bietet, bezahlt und darf öffnen.</p></div>
    <div class="card"><h3>Dein geheimes Gebot (du hast ${my.score})</h3><div class="grid">${[0, 1, 2, 3, 4, 5].map(n => `<button data-bid="${n}" class="${V.bid === n ? 'gold' : ''}" ${n > my.score ? 'disabled' : ''}>${n ? n + (n === 1 ? ' Punkt' : ' Punkte') : 'Passen'}</button>`).join('')}</div>
    <p class="note">${V.n} von ${V.players.filter(p => p.online).length} haben geboten.</p></div>
    ${isHost ? '<button class="red" id="open">Kiste jetzt öffnen</button>' : ''}`;
  on('[data-bid]', e => { beep(700); send({ t: 'bid', v: +e.dataset.bid }); });
  on('#open', openBox);
}
function auctionResult() {
  app.innerHTML = `<header class="title"><p>Die Kiste ist offen</p><h2>Geschenke-Auktion</h2></header>${bigGift()}
    <div class="card center"><p>${esc(V.text)}</p></div><div class="card">${list(V.players)}</div>
    ${isHost ? '<button class="gold" id="next">Weiter geht’s</button>' : ''}`;
  on('#next', nextRound);
}

function bet() {
  const my = V.players.find(p => p.id === V.me);
  app.innerHTML = `<header class="title"><p>Das große Finale</p><h2>${finalName(V.fin)}</h2></header>
    <div class="card center">${V.fin < 8 ? `<div style="width:96px;height:96px">${avatar(FIRST_FAMILY + V.fin)}</div><p class="kicker">Das Finale von ${FAMILIE[V.fin].name}</p>` : ''}<p>${finalHow(V.fin)}</p>
      <p><b>3 Stufen:</b> Einsatz gewonnen + 4<br><b>2 Stufen:</b> Einsatz zurück<br><b>0–1 Stufe:</b> Einsatz weg</p></div>
    <div class="card"><h3>Wie viel setzt du auf dich? Du hast ${my.score} Punkte.</h3>
      <div class="grid">${FINALE_BETS.map(([v, n]) => `<button data-v="${v}" class="${V.bet === v ? 'gold' : ''}">${n}<br><small>${Math.round(my.score * v)} Punkte</small></button>`).join('')}</div>
      <p class="note">Geheim – ${V.n} von ${V.players.filter(p => p.online).length} haben gesetzt.</p></div>
    ${isHost ? '<button class="red" id="go">Finale starten</button>' : ''}`;
  on('[data-v]', e => { beep(700); send({ t: 'bet', v: +e.dataset.v }); });
  on('#go', startPlay);
}

function reveal() {
  clearInterval(spawner);
  const g = V.gain[V.me] || 0;
  app.innerHTML = `
    <h2>${g > 0 ? `+${g} ${g === 1 ? 'Punkt' : 'Punkte'}!` : g < 0 ? `${g} ${g === -1 ? 'Punkt' : 'Punkte'}` : 'Diesmal keine Punkte'}</h2>
    <div class="card" style="text-align:center;white-space:pre-line">${esc(V.info)}</div>
    ${V.drink ? `<div class="card center drink"><p class="kicker">Trinkkarte</p>${V.drink.map(l => `<p>${esc(l)}</p>`).join('')}</div>` : ''}
    ${teamScore()}
    <div class="card"><h3>Rangliste</h3>${list(V.players, V.gain)}</div>
    ${manage()}
    ${isHost ? `<button class="gold" id="next">${V.round > V.total ? 'Zur Siegerehrung' : V.round === V.total ? 'Zum Finale' : 'Nächste Runde'}</button>` : '<p class="sub">Der Spielleiter startet die nächste Runde.</p>'}`;
  bindManage();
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
  const others = document.getElementById('others');
  if (others) others.textContent = V.players.filter(p => p.id !== V.me).map(p => `${p.name}: ${V.path[p.id]?.level || 0}/3`).join(' · ');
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

// Kein Zoomen durch schnelles Tippen oder Zwei-Finger-Gesten (iPhone)
for (const ev of ['dblclick', 'gesturestart']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
// iPhone: Doppeltippen darf nie zoomen. Jedes Antippen wird selbst behandelt – der Handler hängt
// direkt am berührten Element, weil Geschenke/Flammen beim Antippen verschwinden.
document.addEventListener('pointerdown', e => { // Capture: läuft, bevor das Spiel das Element entfernt
  const t = e.target, x = e.clientX, y = e.clientY;
  if (e.pointerType !== 'touch' || t.closest('input')) return;
  t.ontouchend = end => {
    const p = end.changedTouches[0];
    if (Math.hypot(p.clientX - x, p.clientY - y) > 12) return; // Wischen/Scrollen
    end.preventDefault();
    t.closest('button')?.click();
  };
}, true);
// Im Spiel schon den Beginn der Berührung abfangen: damit kann Safari gar keinen Doppeltipp erkennen.
// (Klicks lösen wir oben selbst aus, Zeiger-Ereignisse kommen trotzdem an.)
document.addEventListener('touchstart', e => {
  if (e.touches.length > 1 || (V?.phase === 'play' && e.target.closest?.('button, .field, #mini, #pfad, #dock'))) e.preventDefault();
}, { passive: false });
