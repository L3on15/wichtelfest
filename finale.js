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

const bridgeSizes = (kid, lvl) => (kid ? [3, 4, 5] : [4, 5, 6]).map(n => n + [-1, 0, 1, 2][lvl]);
const lives = (kid, lvl) => [5, 3, 2, 1][lvl] + (kid ? 1 : 0);

function eispfad({ el, live, kid, lvl, seed, state, report }) {
  const sizes = bridgeSizes(kid, lvl), step = (kid ? 550 : 420) / TEMPO[lvl];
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
    path.forEach((c, k) => setTimeout(() => { const b = cell(c); if (!b) return; b.classList.add('show'); beep(400 + k * 50, .08); setTimeout(() => b.classList.remove('show'), 900); }, 600 + k * step));
    setTimeout(() => { ready = true; msg.textContent = 'Jetzt du – von unten nach oben!'; }, 1500 + path.length * step);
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

/* ---------- Weitere Finalspiele: je 3 Stufen, gleiche Wett-Regeln ----------
   stage(box, n, d, win, fail, alive): n = Stufe 0..2, d = Schwierigkeit 0..3.
   win() = Stufe geschafft, fail() = ein Leben weg (true, wenn keins mehr übrig). */
const pick = a => a[Math.random() * a.length | 0];
function timeLimit(box, seconds, alive, over) {
  const bar = node('<div class="bar thick"><i style="background:linear-gradient(90deg,#d7404d,#ffd84a)"></i></div>'), end = Date.now() + seconds * 1000;
  box.prepend(bar);
  const t = setInterval(() => {
    if (!bar.isConnected || !alive()) return clearInterval(t);
    const rest = end - Date.now();
    bar.firstChild.style.width = Math.max(0, rest / seconds / 10) + '%';
    if (rest <= 0) { clearInterval(t); over(); }
  }, 100);
  return () => clearInterval(t);
}

const FINALS = [
  { title: 'Das Meisterwerk', who: 0, how: 'Merk dir das Bild aus Farben und male es danach genau so nach.',
    stage(box, n, d, win, fail, alive) {
      const COL = ['#e0465a', '#3f68b8', '#f2b233', '#2bb57a'].slice(0, d > 1 ? 4 : 3), size = n === 2 ? 4 : 3;
      const cells = size * size, filled = Math.min(cells, 3 + n * 2 + d);
      const want = Array(cells).fill(-1);
      shuffle([...Array(cells).keys()]).slice(0, filled).forEach(i => want[i] = Math.random() * COL.length | 0);
      let brush = 0, ready = false;
      box.innerHTML = `<p class="sub">Gut ansehen …</p><div class="board" style="--cols:${size}">${want.map(c => `<button style="background:${COL[c] || '#f6f1e3'}"></button>`).join('')}</div><div class="row palette">${COL.map((c, i) => `<button data-b="${i}" style="background:${c}" class="${i ? '' : 'on'}"></button>`).join('')}</div>`;
      const cell = [...box.querySelectorAll('.board button')], msg = box.querySelector('.sub'), have = Array(cells).fill(-1);
      setTimeout(() => { if (!alive()) return; cell.forEach(c => c.style.background = '#f6f1e3'); ready = true; msg.textContent = `Male ${filled} Felder nach!`; }, [6000, 5000, 3800, 2600][d] + n * 500);
      box.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { brush = +b.dataset.b; box.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('on', x === b)); });
      cell.forEach((c, i) => c.onclick = () => {
        if (!ready || !alive() || have[i] >= 0) return;
        if (want[i] !== brush) { c.classList.add('wrong'); setTimeout(() => c.classList.remove('wrong'), 350); beep(150, .2); if (fail()) ready = false; return; }
        have[i] = brush; c.style.background = COL[brush]; beep(600, .08);
        if (have.every((v, k) => v === want[k])) { ready = false; win(); }
      });
    } },
  { title: 'Der Goldtresor', who: 1, how: 'Knacke den Zahlencode! Grün = richtig, Gelb = falsche Stelle, Grau = kommt nicht vor.',
    stage(box, n, d, win, fail, alive) {
      const len = n === 2 ? 4 : 3, digits = Math.min(9, 4 + n + (d > 1 ? d - 1 : 0));
      const code = shuffle([...Array(digits).keys()].map(i => i + 1)).slice(0, len);
      let guess = [], left = [9, 8, 7, 5][d];
      box.innerHTML = `<p class="sub"></p><div class="tries"></div><div class="guess"></div><div class="keys">${[...Array(digits).keys()].map(i => `<button>${i + 1}</button>`).join('')}</div>`;
      const msg = box.querySelector('.sub'), tries = box.querySelector('.tries'), slot = box.querySelector('.guess');
      const show = () => { msg.textContent = `${len} verschiedene Ziffern – noch ${left} Versuche`; slot.innerHTML = [...Array(len).keys()].map(i => `<b>${guess[i] || ''}</b>`).join(''); };
      show();
      box.querySelectorAll('.keys button').forEach(b => b.onclick = () => {
        const v = +b.textContent;
        if (!alive() || !left || guess.includes(v)) return;
        guess.push(v); beep(500 + v * 40, .06);
        if (guess.length === len) {
          tries.insertAdjacentHTML('beforeend', `<div>${guess.map((x, i) => `<b class="${code[i] === x ? 'g' : code.includes(x) ? 'y' : 'x'}">${x}</b>`).join('')}</div>`);
          if (guess.every((x, i) => x === code[i])) { left = 0; show(); return win(); }
          left--; guess = [];
          if (!left && !fail()) { left = [9, 8, 7, 5][d]; }
        }
        show();
      });
    } },
  { title: 'Landeanflug', who: 2, how: 'Tippe „Landen“, wenn der Zeiger im grünen Bereich ist – dreimal pro Stufe.',
    stage(box, n, d, win, fail, alive) {
      const w = Math.max(7, [30, 23, 17, 12][d] - n * 3);
      let t = 0, x = 0, hits = 0, zone = 0, done = false;
      box.innerHTML = `<p class="sub"></p><div class="runway"><i></i><b></b></div><button class="gold">Landen!</button>`;
      const msg = box.querySelector('.sub'), z = box.querySelector('i'), p = box.querySelector('b');
      const move = () => { zone = 8 + Math.random() * (84 - w); z.style.cssText = `left:${zone}%;width:${w}%`; msg.textContent = `Sichere Landungen: ${hits} von 3`; };
      move();
      frames(() => alive() && !done && p.isConnected, dt => { t += dt * ([1.5, 2.1, 2.9, 4][d] + n * .4); x = 50 + Math.sin(t) * 48; p.style.left = x + '%'; });
      box.querySelector('button').onclick = () => {
        if (!alive() || done) return;
        if (x >= zone && x <= zone + w) { beep(880, .12); if (++hits === 3) { done = true; msg.textContent = 'Gelandet!'; return win(); } move(); }
        else { beep(150, .2); if (fail()) done = true; }
      };
    } },
  { title: 'Der große Terminplan', who: 3, how: 'Tippe die Zahlen der Reihe nach an – bevor die Zeit abläuft!',
    stage(box, n, d, win, fail, alive) {
      const size = 3 + n, count = size * size;
      let next = 1, over = false;
      box.innerHTML = `<p class="sub">Von 1 bis ${count}</p><div class="board" style="--cols:${size}">${shuffle([...Array(count).keys()]).map(i => `<button>${i + 1}</button>`).join('')}</div>`;
      const restart = () => { if (!fail()) FINALS[3].stage(box, n, d, win, fail, alive); };
      const stop = timeLimit(box, Math.round(count * [2.2, 1.6, 1.2, .85][d]), alive, () => { over = true; restart(); });
      box.querySelectorAll('.board button').forEach(b => b.onclick = () => {
        if (over || !alive() || +b.textContent !== next) return;
        b.classList.add('done'); beep(400 + next * 20, .06);
        if (++next > count) { over = true; stop(); win(); }
      });
    } },
  { title: 'Hütchenspiel', who: 4, how: 'Wo ist der Ball? Behalte die Mütze gut im Auge!',
    stage(box, n, d, win, fail, alive) {
      const cups = n === 2 || d === 3 ? 4 : 3, gap = Math.max(170, [620, 470, 340, 230][d] - n * 40);
      let ball = Math.random() * cups | 0, ready = false;
      const pos = [...Array(cups).keys()];
      box.innerHTML = `<p class="sub">Merk dir die Mütze!</p><div class="cups">${pos.map(i => `<button style="left:${i * 100 / cups}%;width:${100 / cups}%">${svg('0 0 64 64', '<path d="M8 50Q12 10 32 8t24 42z" fill="#c2303d"/><rect x="5" y="48" width="54" height="11" rx="5" fill="#fff"/><circle cx="32" cy="9" r="6" fill="#fff"/>')}<span>●</span></button>`).join('')}</div>`;
      const cup = [...box.querySelectorAll('.cups button')], msg = box.querySelector('.sub');
      cup[ball].classList.add('has', 'open');
      let swaps = 5 + n * 2 + d * 2;
      const swap = () => {
        if (!alive()) return;
        if (!swaps--) { ready = true; msg.textContent = 'Unter welcher Mütze?'; return; }
        const [a, b] = shuffle([...Array(cups).keys()]);
        [pos[a], pos[b]] = [pos[b], pos[a]];
        for (const i of [a, b]) { cup[i].style.transitionDuration = gap * .9 + 'ms'; cup[i].style.left = pos[i] * 100 / cups + '%'; }
        beep(300, .04); setTimeout(swap, gap);
      };
      setTimeout(() => { cup[ball].classList.remove('open'); setTimeout(swap, 400); }, 1200);
      cup.forEach((c, i) => c.onclick = () => {
        if (!ready || !alive()) return;
        ready = false; c.classList.add('open'); cup[ball].classList.add('open');
        if (i === ball) { beep(900, .15); setTimeout(win, 500); }
        else { beep(150, .25); if (!fail()) setTimeout(() => alive() && FINALS[4].stage(box, n, d, win, fail, alive), 1100); }
      });
    } },
  { title: 'Gedächtnis-Paare', who: 5, how: 'Finde alle Paare – mit möglichst wenig Fehlversuchen.',
    stage(box, n, d, win, fail, alive) {
      const pairs = 3 + n * 2 + (d > 2 ? 1 : 0), SYM = ['★', '♥', '♣', '♦', '☂', '♫', '☀', '✿', '⚑', '☾', '✈', '⚓'];
      const cards = shuffle(shuffle(SYM).slice(0, pairs).flatMap(s => [s, s]));
      let open = [], found = 0, misses = pairs + [5, 2, 0, -2][d], lock = false;
      box.innerHTML = `<p class="sub"></p><div class="board" style="--cols:4">${cards.map(() => '<button></button>').join('')}</div>`;
      const msg = box.querySelector('.sub'), info = () => msg.textContent = `Noch ${misses} Fehlversuche`;
      info();
      box.querySelectorAll('.board button').forEach((b, i) => b.onclick = () => {
        if (lock || !alive() || b.textContent) return;
        b.textContent = cards[i]; open.push(b); beep(500, .05);
        if (open.length < 2) return;
        const [a, c] = open; open = [];
        if (a.textContent === c.textContent) { a.classList.add('done'); c.classList.add('done'); if (++found === pairs) { lock = true; win(); } return; }
        lock = true; misses--; info();
        setTimeout(() => {
          a.textContent = c.textContent = ''; lock = false;
          if (misses <= 0) { lock = true; if (!fail()) FINALS[5].stage(box, n, d, win, fail, alive); }
        }, [1100, 850, 650, 450][d]);
      });
    } },
  { title: 'Löschleitung', who: 6, how: 'Dreh die Schläuche, bis das Wasser vom Hydranten (links oben) zum Feuer (rechts unten) fließt!',
    stage(box, n, d, win, fail, alive) {
      // Öffnungen als Bits: 1 oben, 2 rechts, 4 unten, 8 links
      const cols = 3 + (n > 0), rows = 3 + (n > 1), turn = m => ((m << 1) | (m >> 3)) & 15;
      const grid = Array.from({ length: cols * rows }, () => pick([5, 10, 3, 6, 12, 9]));
      let x = 0, y = 0, from = 8, done = false;
      while (true) {
        const last = x === cols - 1 && y === rows - 1;
        const right = x < cols - 1 && (y === rows - 1 || Math.random() < .5);
        const to = last ? 2 : right ? 2 : 4;
        grid[y * cols + x] = from | to;
        if (last) break;
        if (right) { x++; from = 8; } else { y++; from = 1; }
      }
      const flow = () => {
        const wet = new Set(), todo = grid[0] & 8 ? [0] : [];
        while (todo.length) {
          const i = todo.pop(); if (wet.has(i)) continue; wet.add(i);
          for (const [bit, back, dx, dy] of [[1, 4, 0, -1], [2, 8, 1, 0], [4, 1, 0, 1], [8, 2, -1, 0]]) {
            const nx = i % cols + dx, ny = (i / cols | 0) + dy, k = ny * cols + nx;
            if (grid[i] & bit && nx >= 0 && nx < cols && ny >= 0 && ny < rows && grid[k] & back) todo.push(k);
          }
        }
        return wet;
      };
      const solved = () => flow().has(cols * rows - 1) && !!(grid[cols * rows - 1] & 2);
      do grid.forEach((m, i) => { for (let k = Math.random() * 4 | 0; k--;) grid[i] = turn(grid[i]); }); while (solved());
      box.innerHTML = `<p class="sub">💧 oben links → 🔥 unten rechts</p><div class="board pipes" style="--cols:${cols}">${grid.map(() => '<button></button>').join('')}</div>`;
      const cell = [...box.querySelectorAll('.board button')];
      const draw = () => { const wet = flow(); cell.forEach((c, i) => c.innerHTML = svg('0 0 40 40', [[1, 'M20 20V0'], [2, 'M20 20H40'], [4, 'M20 20V40'], [8, 'M20 20H0']].filter(([b]) => grid[i] & b).map(([, p]) => `<path d="${p}" stroke="${wet.has(i) ? '#4fc3ff' : '#8b93ab'}" stroke-width="11" stroke-linecap="round"/>`).join(''))); };
      draw();
      const stop = timeLimit(box, [60, 40, 28, 18][d] + n * 8, alive, () => { done = true; if (!fail()) FINALS[6].stage(box, n, d, win, fail, alive); });
      cell.forEach((c, i) => c.onclick = () => {
        if (done || !alive()) return;
        grid[i] = turn(grid[i]); beep(450, .04); draw();
        if (solved()) { done = true; stop(); win(); }
      });
    } },
  { title: 'Marktstand-Rechnen', who: 7, how: 'Rechne schnell! Drei richtige Antworten pro Stufe.',
    stage(box, n, d, win, fail, alive) {
      let right = 0, stop = () => {};
      const ask = () => {
        const max = [6, 10, 20, 40][d] + n * [2, 5, 8, 15][d];
        let a = 1 + Math.random() * max | 0, b = 1 + Math.random() * max | 0, op = '+', res = a + b;
        if (n === 1 && d > 0) { op = '−'; if (b > a) [a, b] = [b, a]; res = a - b; }
        if (n === 2 && d > 0) { op = '×'; a = 2 + Math.random() * [4, 6, 9, 13][d] | 0; b = 2 + Math.random() * 8 | 0; res = a * b; }
        const opts = new Set([res]);
        while (opts.size < 4) { const v = res + (Math.random() * 11 | 0) - 5; if (v >= 0) opts.add(v); }
        box.innerHTML = `<p class="sub">${right} von 3 richtig</p><div class="slip"><small>Äpfel am Stand</small><b>${a} ${op} ${b}</b></div><div class="grid">${shuffle([...opts]).map(v => `<button class="box3">${v}</button>`).join('')}</div>`;
        let answered = false;
        const lose = () => { answered = true; beep(150, .2); if (!fail()) ask(); };
        stop = timeLimit(box, [15, 10, 7, 4.5][d], alive, lose);
        box.querySelectorAll('button').forEach(btn => btn.onclick = () => {
          if (answered || !alive()) return;
          stop();
          if (+btn.textContent !== res) return lose();
          answered = true; beep(880, .08);
          if (++right === 3) return win();
          ask();
        });
      };
      ask();
    } }
];

// Nummer 8 ist der Eispfad, 0–7 die Figuren-Finale
const finalName = i => i < 8 ? FINALS[i].title : 'Der Eispfad';
const finalHow = i => i < 8 ? FINALS[i].how : 'Merk dir den sicheren Weg übers Eis und lauf ihn nach.';

function runFinal({ el, live, kid, lvl, seed, game, state, report }) {
  if (game >= 8) return eispfad({ el, live, kid, lvl, seed, state, report });
  const d = Math.max(0, Math.min(3, lvl - (kid ? 1 : 0)));
  const run = () => {
    if (!live()) return;
    if (state.level >= 3 || state.lives <= 0) {
      el.innerHTML = `<div class="card center"><h2>${state.level >= 3 ? 'Geschafft!' : 'Keine Leben mehr!'}</h2><p>${state.level} von 3 Stufen. Warte auf die anderen …</p></div>`;
      return;
    }
    el.innerHTML = `<div class="top"><span>Stufe ${state.level + 1} von 3</span><span class="lives">${'♥'.repeat(state.lives)}</span></div><p class="note">${FINALS[game].how}</p><div class="stack"></div>`;
    const box = el.querySelector('.stack'), stage = state.level;
    const alive = () => live() && box.isConnected && state.lives > 0 && state.level === stage;
    const win = () => { if (!alive()) return; state.level++; report(); beep(1040, .3); setTimeout(run, 1000); };
    const fail = () => {
      if (!alive()) return true;
      state.lives--; report();
      el.querySelector('.lives').textContent = '♥'.repeat(Math.max(0, state.lives));
      if (state.lives > 0) return false;
      setTimeout(run, 900);
      return true;
    };
    FINALS[game].stage(box, stage, d, win, fail, alive);
  };
  run();
}
