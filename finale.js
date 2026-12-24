// Finale "Der Eispfad": Weg merken, dann nachlaufen. Drei Brücken, jede länger.
const FINALE_BETS = [[0, 'Nichts'], [0.25, 'Ein Viertel'], [0.5, 'Die Hälfte'], [1, 'ALLES']];

function icePath(seed, rows) {
  let s = seed >>> 0;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  let x = rnd() * 4 | 0;
  const path = [[x, 0]];
  for (let y = 0; y < rows; y++) {
    if (y) path.push([x, y]);
    if (rnd() < .65) { const nx = x === 0 ? 1 : x === 3 ? 2 : x + (rnd() < .5 ? -1 : 1); x = nx; path.push([x, y]); }
  }
  return path.map(([a, b]) => b * 4 + a);
}

function eispfad({ el, live, kid, seed, state, report }) {
  const sizes = kid ? [3, 4, 5] : [4, 5, 6];
  const run = () => {
    if (!live()) return;
    if (state.level >= 3 || state.lives <= 0) {
      el.innerHTML = `<div class="card center"><h2>${state.level >= 3 ? 'Geschafft!' : 'Eingebrochen!'}</h2><p>${state.level} von 3 Brücken. Warte auf die anderen …</p></div>`;
      return;
    }
    const rows = sizes[state.level], path = icePath(seed + state.level * 977, rows);
    el.innerHTML = `<div class="top"><span>Brücke ${state.level + 1} von 3</span><span class="lives">${'♥'.repeat(state.lives)}</span></div><p class="sub" id="msg">Gut aufpassen …</p><div class="ice" style="--rows:${rows}">${Array.from({ length: rows * 4 }, (_, i) => `<button data-c="${(rows - 1 - (i / 4 | 0)) * 4 + i % 4}" aria-label="Eisfeld"></button>`).join('')}</div>`;
    const cell = c => el.querySelector(`[data-c="${c}"]`), msg = el.querySelector('#msg');
    let pos = 0, ready = false;
    path.forEach((c, k) => setTimeout(() => { const b = cell(c); if (!b) return; b.classList.add('show'); beep(400 + k * 50, .08); setTimeout(() => b.classList.remove('show'), 900); }, 600 + k * (kid ? 550 : 420)));
    setTimeout(() => { ready = true; msg.textContent = 'Jetzt du – von unten nach oben!'; }, 1500 + path.length * (kid ? 550 : 420));
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const c = +b.dataset.c;
      if (!ready || !live() || b.classList.contains('ok')) return;
      if (c === path[pos]) {
        b.classList.add('ok'); beep(500 + pos * 60, .08);
        if (++pos === path.length) { ready = false; state.level++; report(); msg.textContent = 'Brücke geschafft!'; beep(1040, .3); setTimeout(run, 900); }
      } else {
        state.lives--; report(); b.classList.add('bad'); beep(150, .3);
        el.querySelector('.lives').textContent = '♥'.repeat(state.lives);
        setTimeout(() => b.classList.remove('bad'), 500);
        if (state.lives <= 0) { ready = false; setTimeout(run, 700); }
      }
    });
  };
  run();
}
