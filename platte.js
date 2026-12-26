// Plattenzeit: Song hören und an die richtige Stelle im eigenen Zeitstrahl legen.
// Die Musik läuft über die Spotify-App des Spielleiters (Premium nötig); die Jahreszahlen stehen hier fest.
const PLATTEN = `
1958|Chuck Berry|Johnny B. Goode
1961|Ben E. King|Stand by Me
1963|The Ronettes|Be My Baby
1965|The Rolling Stones|Satisfaction
1966|The Beach Boys|Good Vibrations
1967|Louis Armstrong|What a Wonderful World
1968|The Beatles|Hey Jude
1969|David Bowie|Space Oddity
1970|The Jackson 5|I Want You Back
1971|John Lennon|Imagine
1972|Stevie Wonder|Superstition
1973|Roy Black|Schön ist es auf der Welt zu sein
1974|ABBA|Waterloo
1975|Queen|Bohemian Rhapsody
1976|Boney M.|Daddy Cool
1977|Bee Gees|Stayin' Alive
1978|Village People|Y.M.C.A.
1979|Michael Jackson|Don't Stop 'Til You Get Enough
1980|AC/DC|Back in Black
1981|Soft Cell|Tainted Love
1982|Nena|99 Luftballons
1982|Toto|Africa
1983|The Police|Every Breath You Take
1984|Wham!|Last Christmas
1984|Alphaville|Forever Young
1985|a-ha|Take On Me
1986|Europe|The Final Countdown
1987|Rick Astley|Never Gonna Give You Up
1987|Whitney Houston|I Wanna Dance with Somebody
1988|Bobby McFerrin|Don't Worry Be Happy
1989|Madonna|Like a Prayer
1990|Vanilla Ice|Ice Ice Baby
1990|Matthias Reim|Verdammt, ich lieb' dich
1991|Nirvana|Smells Like Teen Spirit
1992|Die Fantastischen Vier|Die da
1993|Haddaway|What Is Love
1994|Mariah Carey|All I Want for Christmas Is You
1995|Coolio|Gangsta's Paradise
1996|Spice Girls|Wannabe
1996|Los Del Rio|Macarena
1997|Aqua|Barbie Girl
1998|Cher|Believe
1999|Lou Bega|Mambo No. 5
2000|Anton feat. DJ Ötzi|Anton aus Tirol
2000|Britney Spears|Oops!... I Did It Again
2001|Kylie Minogue|Can't Get You Out of My Head
2002|Eminem|Lose Yourself
2003|OutKast|Hey Ya!
2003|The White Stripes|Seven Nation Army
2004|Juli|Perfekte Welle
2005|Tokio Hotel|Durch den Monsun
2006|Gnarls Barkley|Crazy
2007|Rihanna|Umbrella
2008|Peter Fox|Haus am See
2009|The Black Eyed Peas|I Gotta Feeling
2010|Lena|Satellite
2011|Adele|Rolling in the Deep
2012|PSY|Gangnam Style
2013|Pharrell Williams|Happy
2013|Helene Fischer|Atemlos durch die Nacht
2014|Mark Ronson|Uptown Funk
2015|Namika|Lieblingsmensch
2016|The Chainsmokers|Closer
2017|Ed Sheeran|Shape of You
2018|Lady Gaga|Shallow
2019|The Weeknd|Blinding Lights
2020|Dua Lipa|Levitating
2021|The Kid LAROI|Stay
2022|Harry Styles|As It Was
2023|Miley Cyrus|Flowers
2024|Sabrina Carpenter|Espresso`.trim().split('\n').map(l => { const [y, a, t] = l.split('|'); return { y: +y, a, t }; });

// Client-ID aus dem Spotify-Developer-Dashboard: hier eintragen oder in der Lobby eingeben (sie ist nicht geheim)
const SPOTIFY_ID = '';
const plClient = () => SPOTIFY_ID || store('sp-client') || '';
const plRedirect = () => location.origin + location.pathname;
let plTarget = 8, plPick = null, plPickTurn = 0;

async function plToken(params) {
  const res = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', body: new URLSearchParams({ client_id: plClient(), ...params }) });
  const j = await res.json();
  if (!res.ok) { if (j.error === 'invalid_grant') store('spotify', null); throw new Error(j.error); }
  store('spotify', { access: j.access_token, refresh: j.refresh_token || params.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000 });
}

async function plApi(path, method = 'GET', body) {
  let t = store('spotify');
  if (!t) throw new Error('Bitte zuerst Spotify verbinden.');
  if (Date.now() > t.exp) { await plToken({ grant_type: 'refresh_token', refresh_token: t.refresh }); t = store('spotify'); }
  const res = await fetch('https://api.spotify.com/v1' + path, { method, headers: { Authorization: 'Bearer ' + t.access }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(res.status === 403 ? 'Spotify lehnt ab. Premium vorhanden und Konto in der App freigeschaltet?' : `Spotify-Fehler ${res.status}`);
  return (res.headers.get('content-type') || '').includes('json') ? res.json() : null;
}

// Anmeldung in einem neuen Tab, damit der offene Spielraum erhalten bleibt
async function plLogin() {
  const tab = window.open('', '_blank');
  const verifier = Array.from(crypto.getRandomValues(new Uint8Array(48)), b => b.toString(16).padStart(2, '0')).join('');
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const state = verifier.slice(-16);
  store('sp-verifier', verifier);
  const url = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id: plClient(), response_type: 'code', redirect_uri: plRedirect(), state,
    scope: 'user-modify-playback-state user-read-playback-state', code_challenge_method: 'S256',
    code_challenge: btoa(String.fromCharCode(...new Uint8Array(hash))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') });
  if (tab) tab.location = url; else location.href = url;
}

// Rückkehr von Spotify
addEventListener('load', async () => {
  const q = new URLSearchParams(location.search), verifier = store('sp-verifier');
  if (!verifier || q.get('state') !== verifier.slice(-16)) return;
  history.replaceState(null, '', plRedirect());
  let text = 'Spotify ist verbunden. Schließe diesen Tab und geh zurück zum Spiel.';
  try {
    if (!q.get('code')) throw new Error(q.get('error'));
    await plToken({ grant_type: 'authorization_code', code: q.get('code'), redirect_uri: plRedirect(), code_verifier: verifier });
  } catch (e) { text = `Verbinden hat nicht geklappt (${e.message}).`; }
  store('sp-verifier', null);
  app.insertAdjacentHTML('afterbegin', `<div class="card" role="alert">${esc(text)}</div>`);
});
addEventListener('storage', e => { if (e.key === 'wf-spotify' && V?.phase === 'lobby') { lastKey = ''; render(); } });

async function plFind(song) {
  const clean = s => s.toLowerCase().replace(/[^a-z0-9äöüß]/g, '');
  const res = await plApi(`/search?type=track&limit=10&market=from_token&q=${encodeURIComponent(`${song.t} ${song.a}`)}`);
  const who = clean(song.a.split(' feat')[0]), what = clean(song.t).slice(0, 8);
  const hit = res.tracks.items.find(r => clean(r.artists.map(a => a.name).join('')).includes(who) && clean(r.name).includes(what) && !/karaoke|tribute/i.test(r.album.name));
  if (!hit) throw new Error('Song nicht gefunden');
  return hit.uri;
}

async function plPlay(uri) {
  const { devices } = await plApi('/me/player/devices');
  const dev = devices.find(d => d.is_active) || devices.find(d => d.type === 'Smartphone') || devices[0];
  if (!dev) throw new Error('Öffne kurz die Spotify-App, spiel etwas an und komm dann zurück.');
  await plApi(`/me/player/play?device_id=${encodeURIComponent(dev.id)}`, 'PUT', { uris: [uri] });
}
const plPause = () => plApi('/me/player/pause', 'PUT').catch(() => {});

function plLobby() {
  if (V.solo) return '';
  const linked = !!store('spotify');
  return `<div class="card"><h3>Plattenzeit – Songs raten</h3><p class="note">Song hören und in den Zeitstrahl einsortieren. Die Musik läuft über deine Spotify-App (Premium nötig).</p>
    ${linked ? '<p class="note">Spotify ist verbunden.</p><button class="ghost" id="plout">Spotify trennen</button>'
    : `${SPOTIFY_ID ? '' : `<input id="plid" placeholder="Spotify Client-ID" value="${esc(plClient())}" autocomplete="off" autocapitalize="off">`}<p class="note">Redirect-URI für das Dashboard: ${esc(plRedirect())}</p><button class="green" id="pllogin">Mit Spotify verbinden</button>`}
    <div class="row seg">${[5, 8, 10].map(n => `<button data-goal="${n}" class="${plTarget === n ? 'on' : ''}">${n} Karten</button>`).join('')}</div>
    <button class="red" id="platte" ${V.players.length < 2 || !linked ? 'disabled' : ''}>Plattenzeit starten</button></div>`;
}
function plBind() {
  on('[data-goal]', e => { plTarget = +e.dataset.goal; app.querySelectorAll('[data-goal]').forEach(x => x.classList.toggle('on', x === e)); });
  on('#platte', plStart);
  on('#pllogin', () => { const i = $('#plid'); if (i) store('sp-client', i.value.trim()); if (plClient()) plLogin(); else i.focus(); });
  on('#plout', () => { store('spotify', null); lastKey = ''; render(); });
}

// Nächsten Song ziehen und die Hörprobe laden; fehlt sie, kommt ein anderer dran
async function plSong(tries = 0) {
  const d = S.d, song = pull('platte', PLATTEN), job = d.job = (d.job || 0) + 1;
  plPause();
  d.song = song; d.uri = null; d.error = ''; d.status = 'load'; broadcast();
  try {
    const uri = await plFind(song);
    if (S.d !== d || d.job !== job) return;
    d.uri = uri; d.status = 'ready';
  } catch (e) {
    if (S.d !== d || d.job !== job) return;
    if (e.message === 'Song nicht gefunden' && tries < 3) return plSong(tries + 1);
    d.status = 'fail'; d.error = e.message;
  }
  broadcast();
}

function plStart() {
  S.phase = 'disc';
  S.d = { turn: 0, goal: plTarget, step: 'listen', lines: {}, coins: {}, order: online().filter(p => !p.bot).map(p => p.id), winner: null };
  plNext();
}
const plDeal = id => { S.d.lines[id] ||= [pull('platte', PLATTEN)]; S.d.coins[id] ??= 2; };
function plNext() {
  const d = S.d;
  for (const p of online()) { plDeal(p.id); if (!d.order.includes(p.id)) d.order.push(p.id); }
  let tries = 0;
  do d.active = d.order[d.turn++ % d.order.length]; while (!P(d.active)?.online && ++tries < d.order.length);
  d.step = 'listen'; d.hit = null; d.bonus = false;
  plSong();
}

function plAct(id, m) {
  const d = S.d;
  if (id !== d.active || d.step !== 'listen' || m.n !== d.turn || d.status !== 'ready') return;
  if (m.t === 'swap' && d.coins[id] > 0) { d.coins[id]--; return plSong(); }
  if (m.t !== 'place') return;
  const line = d.lines[id], i = Math.max(0, Math.min(line.length, m.i | 0)), y = d.song.y;
  d.hit = (i === 0 || line[i - 1].y <= y) && (i === line.length || y <= line[i].y);
  if (d.hit) line.splice(i, 0, d.song);
  if (line.length >= d.goal) d.winner = id;
  d.step = 'result';
  broadcast();
}

// Titel und Jahr verlassen das Spielleiter-Handy erst bei der Auflösung
function plView() {
  const d = S.d;
  return { n: d.turn, active: d.active, step: d.step, status: d.status, error: d.error, goal: d.goal, hit: d.hit, bonus: d.bonus, winner: d.winner,
    lines: d.lines, coins: d.coins, song: d.step === 'result' ? d.song : null };
}

function disc() {
  const c = V.dc, mine = c.active === V.me, p = V.players.find(x => x.id === c.active), name = esc(p?.name || '');
  if (plPickTurn !== c.n) { plPick = null; plPickTurn = c.n; }
  const line = c.lines[c.active] || [], open = mine && c.step === 'listen' && c.status === 'ready';
  const slot = i => open ? `<button class="slot ${plPick === i ? 'on' : ''}" data-slot="${i}">${plPick === i ? '♪ Hierhin' : '+'}</button>` : '';
  const card = s => `<div class="disc-card ${c.song && s.t === c.song.t ? 'new' : ''}"><b>${s.y}</b><span>${esc(s.t)}<small>${esc(s.a)}</small></span></div>`;
  const status = { load: 'Platte wird aufgelegt …', ready: mine ? 'Hör hin und tippe auf die passende Lücke.' : `${name} legt gerade an.`, fail: esc(c.error || '') }[c.status];
  app.innerHTML = `
    <div class="top"><span>Plattenzeit</span><span>Ziel: ${c.goal} Karten</span></div>
    <div class="card center">
      <p class="kicker">${mine ? 'Du bist dran' : `${name} ist dran`}</p>
      ${c.step === 'listen' ? `<div class="vinyl" aria-hidden="true"></div><p>${status}</p>`
      : `<h2>${c.hit ? 'Richtig!' : 'Daneben!'}</h2><div class="count">${c.song.y}</div><p><b>${esc(c.song.t)}</b><br>${esc(c.song.a)}</p>`}
      ${c.winner ? `<h2>${name} gewinnt!</h2>` : ''}
    </div>
    ${isHost && c.step === 'listen' ? `<button class="gold" id="plplay" ${c.status === 'ready' ? '' : 'disabled'}>▶ Song abspielen</button>` : ''}
    <div class="card"><h3>${mine ? 'Dein' : `${name}s`} Zeitstrahl · früh → spät</h3><div class="timeline">${line.map((s, i) => slot(i) + card(s)).join('')}${slot(line.length)}</div>
      ${open ? `<button class="green" id="plok" ${plPick === null ? 'disabled' : ''}>Festlegen</button><button class="ghost" id="plswap" ${c.coins[V.me] ? '' : 'disabled'}>Anderer Song (1 Münze, du hast ${c.coins[V.me] || 0})</button>` : ''}</div>
    <div class="card"><h3>Stand</h3><ul class="list">${V.players.map(x => `<li class="${x.id === V.me ? 'me' : ''} ${x.online ? '' : 'off'}">${avatar(x.av)}<span class="nm">${esc(x.name)}</span><span class="tag">${c.coins[x.id] ?? 0} Münzen</span><span class="pt">${c.lines[x.id]?.length || 0}</span></li>`).join('')}</ul></div>
    ${isHost ? `
      ${c.step === 'result' && !c.bonus && !c.winner ? '<button class="ghost" id="plbonus">Titel und Interpret gewusst: +1 Münze</button>' : ''}
      ${c.winner ? '' : `<button class="${c.step === 'result' ? 'gold' : 'ghost'}" id="plnext">${c.step === 'result' ? 'Nächster Zug' : 'Zug überspringen'}</button>`}
      <button class="ghost" id="plend">${c.winner ? 'Zurück zum Wichtelraum' : 'Plattenzeit beenden'}</button>` : ''}`;
  on('[data-slot]', e => { plPick = +e.dataset.slot; disc(); });
  on('#plok', () => send({ t: 'place', i: plPick, n: c.n }));
  on('#plswap', () => send({ t: 'swap', n: c.n }));
  on('#plplay', e => plPlay(S.d.uri).then(() => { e.textContent = '↻ Nochmal von vorn'; }, x => { e.textContent = '▶ Song abspielen'; alert(x.message); }));
  on('#plbonus', () => { S.d.bonus = true; S.d.coins[S.d.active]++; broadcast(); });
  on('#plnext', plNext);
  on('#plend', () => { if (!S.d.winner && !confirm('Plattenzeit wirklich beenden?')) return; plPause(); S.phase = 'lobby'; S.d = {}; broadcast(); });
}
