// Spotify: Anmeldung (PKCE) und Fernsteuerung der Spotify-App des Spielleiters. Premium nötig.
// Client-ID hier eintragen oder in der App eingeben (sie ist nicht geheim).
const SPOTIFY_ID = '';
const store = (k, v) => { try { return v === undefined ? JSON.parse(localStorage.getItem('pz-' + k)) : localStorage.setItem('pz-' + k, JSON.stringify(v)); } catch { return null; } };
const clientId = () => SPOTIFY_ID || store('client') || '';
const redirectUri = () => location.origin + location.pathname;

async function spToken(params) {
  const res = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', body: new URLSearchParams({ client_id: clientId(), ...params }) });
  const j = await res.json();
  if (!res.ok) { if (j.error === 'invalid_grant') store('token', null); throw new Error(j.error); }
  store('token', { access: j.access_token, refresh: j.refresh_token || params.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000 });
}

async function spApi(path, method = 'GET', body) {
  let t = store('token');
  if (!t) throw new Error('Spotify ist nicht verbunden.');
  if (Date.now() > t.exp) { await spToken({ grant_type: 'refresh_token', refresh_token: t.refresh }); t = store('token'); }
  const res = await fetch('https://api.spotify.com/v1' + path, { method, headers: { Authorization: 'Bearer ' + t.access }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(res.status === 403 ? 'Spotify lehnt ab. Premium vorhanden und Konto freigeschaltet?' : `Spotify-Fehler ${res.status}`);
  return (res.headers.get('content-type') || '').includes('json') ? res.json() : null;
}

async function spLogin() {
  const verifier = Array.from(crypto.getRandomValues(new Uint8Array(48)), b => b.toString(16).padStart(2, '0')).join('');
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  store('verifier', verifier);
  location.href = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id: clientId(), response_type: 'code', redirect_uri: redirectUri(), state: verifier.slice(-16),
    scope: 'user-modify-playback-state user-read-playback-state', code_challenge_method: 'S256',
    code_challenge: btoa(String.fromCharCode(...new Uint8Array(hash))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') });
}

// Rückkehr von Spotify: gibt eine Meldung zurück oder null, wenn es keine Rückkehr ist
async function spReturn() {
  const q = new URLSearchParams(location.search), verifier = store('verifier');
  if (!verifier || q.get('state') !== verifier.slice(-16)) return null;
  history.replaceState(null, '', redirectUri());
  store('verifier', null);
  try {
    if (!q.get('code')) throw new Error(q.get('error'));
    await spToken({ grant_type: 'authorization_code', code: q.get('code'), redirect_uri: redirectUri(), code_verifier: verifier });
    return 'Spotify ist verbunden.';
  } catch (e) { return `Verbinden hat nicht geklappt (${e.message}).`; }
}

async function spFind(song) {
  const clean = s => s.toLowerCase().replace(/[^a-z0-9äöüß]/g, '');
  const res = await spApi(`/search?type=track&limit=10&market=from_token&q=${encodeURIComponent(`${song.t} ${song.a}`)}`);
  const who = clean(song.a.split(' feat')[0]), what = clean(song.t).slice(0, 8);
  const hit = res.tracks.items.find(r => clean(r.artists.map(a => a.name).join('')).includes(who) && clean(r.name).includes(what) && !/karaoke|tribute/i.test(r.album.name));
  if (!hit) throw new Error('Song nicht gefunden');
  return hit.uri;
}

async function spPlay(uri) {
  const { devices } = await spApi('/me/player/devices');
  const dev = devices.find(d => d.is_active) || devices.find(d => d.type === 'Smartphone') || devices[0];
  if (!dev) throw new Error('Öffne kurz die Spotify-App, spiel etwas an und komm dann zurück.');
  await spApi(`/me/player/play?device_id=${encodeURIComponent(dev.id)}`, 'PUT', { uris: [uri] });
}
const spPause = () => spApi('/me/player/pause', 'PUT').catch(() => {});
