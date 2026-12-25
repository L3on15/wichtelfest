// Acht Minispiele. Jedes bekommt: el (Spielfeld), add(punkte), live() (läuft noch?), kid
// und gibt nichts zurück; Schleifen enden von selbst, sobald live() false ist.
// Schwierigkeit: 0 leicht, 1 normal, 2 schwer, 3 "Oida bist du Deppad"
const LEVELS = ['Leicht', 'Normal', 'Schwer', 'Oida bist du Deppad'];
const TEMPO = [.75, 1, 1.35, 1.9];
const rand = n => Math.random() * n | 0;
const node = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const every = (ms, live, fn) => { const i = setInterval(() => live() ? fn() : clearInterval(i), ms); };
const frames = (live, fn) => { let last = performance.now(); const step = t => { if (!live()) return; fn(Math.min(50, t - last) / 1000); last = t; requestAnimationFrame(step); }; requestAnimationFrame(step); };
const xy = (el, e) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
const pointer = (el, fn) => { el.addEventListener('pointerdown', e => { el.setPointerCapture?.(e.pointerId); fn(e, true); }); el.addEventListener('pointermove', e => (e.buttons || e.pointerType === 'touch') && fn(e, false)); };

// Fänger: Dinge fallen, die Figur unten folgt dem Finger
function catcher({ el, add, live, kid, lvl }, { basket, good, bad, sky }) {
  el.className = 'field'; el.style.background = sky;
  const me = node(`<div class="sprite" style="left:50%;top:88%;width:76px">${basket}</div>`);
  el.append(me);
  let px = .5; const items = [];
  pointer(el, e => { px = Math.min(.92, Math.max(.08, xy(el, e)[0])); me.style.left = px * 100 + '%'; });
  every((kid ? 700 : 520) / TEMPO[lvl], live, () => {
    const isBad = Math.random() < .22 + lvl * .08, it = { x: .1 + Math.random() * .8, y: -.08, v: ((kid ? .34 : .46) + Math.random() * .16) * TEMPO[lvl], bad: isBad };
    it.n = node(`<div class="sprite" style="width:46px;left:${it.x * 100}%">${isBad ? bad : good}</div>`);
    el.append(it.n); items.push(it);
  });
  frames(live, dt => {
    for (const it of [...items]) {
      it.y += it.v * dt; it.n.style.top = it.y * 100 + '%';
      const hit = it.y > .82 && it.y < .94 && Math.abs(it.x - px) < (kid ? .17 : .13);
      if (hit) add(it.bad ? -12 : 8);
      if (hit || it.y > 1.1) { it.n.remove(); items.splice(items.indexOf(it), 1); }
    }
  });
}

const S64 = body => svg('0 0 64 64', body);
const STAR = S64('<path d="M32 4l8 18 20 2-15 13 5 20-18-11-18 11 5-20L4 24l20-2z" fill="#ffd966" stroke="#c9963c" stroke-width="3"/>');
const STORM = S64('<g fill="#6d7894"><circle cx="22" cy="28" r="13"/><circle cx="40" cy="24" r="16"/><rect x="10" y="28" width="46" height="14" rx="7"/></g><path d="M32 40l-8 14h8l-3 10 14-16h-8l4-8z" fill="#ffd966"/>');
const SLED = S64('<path d="M8 22h8l6 14h26V24h8v14q0 8-8 8H20q-6 0-8-8z" fill="#c2303d"/><path d="M10 54h40q10 0 10-10" stroke="#f0c46b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M22 46v8M44 46v8" stroke="#f0c46b" stroke-width="4"/><rect x="26" y="22" width="18" height="14" rx="2" fill="#2b9a6c"/><path d="M35 22v14" stroke="#f0c46b" stroke-width="4"/>');
const JET = S64('<path d="M32 2l6 20 24 16v6l-24-6-2 16 8 6v4l-12-3-12 3v-4l8-6-2-16-24 6v-6l24-16z" fill="#dfe6f4" stroke="#4a5876" stroke-width="2"/><circle cx="32" cy="18" r="4" fill="#5fb4ff"/>');

const MINI = [
  { title: 'Wichtel-Malstube', who: 0, how: 'Wisch mit dem Finger und male das Motiv aus. Nicht über den Rand!',
    play({ el, add, live, kid, lvl }) {
      const SHAPES = [
        ['...##...', '..####..', '.######.', '..####..', '.######.', '########', '...##...', '...##...'],
        ['...##...', '...##...', '########', '.######.', '..####..', '.######.', '.##..##.', '##....##'],
        ['.##..##.', '..####..', '########', '########', '###..###', '###..###', '########', '########']];
      el.className = 'field paint';
      let shape = 0, open = 0;
      const draw = () => {
        el.innerHTML = SHAPES[shape % 3].join('').split('').map(c => `<i class="${c === '#' ? 'goal' : ''}"></i>`).join('');
        open = el.querySelectorAll('.goal').length;
      };
      draw();
      pointer(el, e => {
        if (!live()) return;
        const c = document.elementFromPoint(e.clientX, e.clientY);
        if (!c || c.parentNode !== el || c.dataset.done) return;
        c.dataset.done = 1;
        if (c.classList.contains('goal')) { c.classList.add('ok'); add(3); if (!--open) { add(20); shape++; setTimeout(draw, 150); } }
        else { c.classList.add('no'); add(-(kid ? [1, 1, 3, 8] : [1, 3, 5, 10])[lvl]); }
      });
    } },
  { title: 'Wunschzettel-Express', who: 1, how: 'Lies den Wunschzettel und tippe das passende Geschenk an.',
    play({ el, add, live, kid, lvl }) {
      const WHAT = ['Teddy', 'Puzzle', 'Roller', 'Buch', 'Ball'], SHADE = kid ? ['Rot', 'Blau', 'Grün', 'Gelb'] : ['Rot', 'Rosa', 'Blau', 'Türkis', 'Grün'];
      el.className = 'stack';
      const next = () => {
        const all = shuffle(WHAT.flatMap(w => SHADE.map(s => `${w} · ${s}`))).slice(0, [3, 4, 6, 8][lvl]), want = all[rand(all.length)];
        el.innerHTML = `<div class="slip"><small>Wunschzettel</small><b>${want}</b></div><div class="grid">${all.map(o => `<button class="box3">${o}</button>`).join('')}</div>`;
        el.querySelectorAll('button').forEach(b => b.onclick = () => { if (!live()) return; const ok = b.textContent === want; add(ok ? 14 : -[5, 10, 15, 25][lvl]); beep(ok ? 880 : 180, .08); next(); });
      };
      next();
    } },
  { title: 'Sternenritt', who: 2, how: 'Lenke den Schlitten mit dem Finger: Sterne sammeln, Gewitterwolken meiden!',
    play: api => catcher(api, { basket: SLED, good: STAR, bad: STORM, sky: 'linear-gradient(#0a1b46,#3b6fb8)' }) },
  { title: 'Glockenspiel', who: 3, how: 'Hör zu, merk dir die Reihenfolge der Glocken und spiele sie nach.',
    play({ el, add, live, kid, lvl }) {
      el.className = 'stack';
      el.innerHTML = `<p class="sub" id="msg"></p><div class="grid phones">${['Bim', 'Bam', 'Bum', 'Kling'].map((n, i) => `<button data-p="${i}">${n}</button>`).join('')}</div>`;
      const btn = [...el.querySelectorAll('button')], msg = el.querySelector('#msg');
      let seq = [rand(4)], pos = 0, listen = false;
      for (let i = kid ? 1 : 0; i < lvl; i++) seq.push(rand(4));
      const flash = i => { btn[i].classList.add('lit'); beep([523, 659, 784, 988][i], .2); setTimeout(() => btn[i].classList.remove('lit'), 300 / TEMPO[lvl]); };
      const show = () => { listen = false; pos = 0; msg.textContent = 'Zuhören …'; const gap = 450 / TEMPO[lvl]; seq.forEach((s, k) => setTimeout(() => live() && flash(s), 500 + k * gap)); setTimeout(() => { listen = true; msg.textContent = 'Du bist dran!'; }, 500 + seq.length * gap); };
      btn.forEach((b, i) => b.onclick = () => {
        if (!listen || !live()) return;
        flash(i);
        if (seq[pos] !== i) { listen = false; msg.textContent = 'Schiefer Ton!'; return setTimeout(() => live() && show(), 500); }
        if (++pos === seq.length) { add(12 + seq.length * 6); seq.push(rand(4)); listen = false; setTimeout(() => live() && show(), 350); }
      });
      show();
    } },
  { title: 'Schneeball-Schuss', who: 4, how: 'Tippe ins Tor, um zu werfen. Aber nicht auf den Schneemann!',
    play({ el, add, live, kid, lvl }) {
      el.className = 'field pitch';
      el.innerHTML = `<div class="goalbox"></div><div class="sprite keeper" style="width:${kid ? 56 : 76}px;top:30%">${avatar(0)}</div><div class="sprite ball" style="width:40px;left:50%;top:86%">${S64('<circle cx="32" cy="32" r="28" fill="#fff"/><path d="M12 38q10 24 38 12" stroke="#b9cbe8" stroke-width="6" fill="none"/>')}</div>`;
      const keeper = el.querySelector('.keeper'), ball = el.querySelector('.ball');
      // Torwart springt unberechenbar: zufällige Ziele, Tempowechsel, Finten – und er hechtet zum Schuss
      let k = .5, ky = .3, tx = .5, ty = .3, speed = .6, wait = 0, busy = false;
      frames(live, dt => {
        wait -= dt;
        if (wait <= 0) {
          tx = .16 + Math.random() * .68; ty = .2 + Math.random() * .2;
          speed = ((kid ? .35 : .7) + Math.random() * (kid ? .35 : 1.1)) * TEMPO[lvl];
          wait = (kid ? .6 : .18) + Math.random() * (kid ? .7 : .55);
        }
        const step = v => Math.max(-speed * dt, Math.min(speed * dt, v));
        k += step(tx - k); ky += step(ty - ky);
        keeper.style.left = k * 100 + '%'; keeper.style.top = ky * 100 + '%';
      });
      el.addEventListener('pointerdown', e => {
        if (busy || !live()) return;
        const [x, y] = xy(el, e);
        if (y > .55) return;
        busy = true; ball.style.left = x * 100 + '%'; ball.style.top = y * 100 + '%';
        if (Math.random() < (kid ? .25 : .5) * TEMPO[lvl]) { tx = k + Math.max(-.22, Math.min(.22, x - k)); ty = Math.max(.2, Math.min(.4, y)); speed = kid ? .4 : .55; wait = .5; }
        setTimeout(() => {
          const inGoal = x > .08 && x < .92 && y > .08, saved = Math.abs(x - k) < (kid ? .1 : .13) && Math.abs(y - ky) < .13;
          const goal = inGoal && !saved;
          if (live()) { add(goal ? 18 : 0); el.dataset.msg = goal ? 'VOLLTREFFER!' : saved ? 'Gehalten!' : 'Daneben!'; beep(goal ? 1040 : 200, .15); }
          setTimeout(() => { ball.style.left = '50%'; ball.style.top = '86%'; busy = false; el.dataset.msg = ''; }, 350);
        }, 260);
      });
    } },
  { title: 'Farbenwirrwarr', who: 5, how: 'Tippe die Farbe, in der das Wort geschrieben ist – nicht, was da steht!',
    play({ el, add, live, kid, lvl }) {
      const C = [['ROT', '#ff5a67'], ['BLAU', '#5aa8ff'], ['GRÜN', '#4fe08f'], ['GELB', '#ffd84a']];
      el.className = 'stack';
      const next = () => {
        const word = rand(4), ink = Math.random() < (kid ? [.6, .5, .25, 0] : [.3, 0, 0, 0])[lvl] ? word : (word + 1 + rand(3)) % 4;
        el.innerHTML = `<div class="stroop ${lvl === 3 ? 'crazy' : ''}" style="color:${C[ink][1]}">${C[word][0]}</div><div class="grid">${C.map(c => `<button><span class="dot" style="background:${c[1]}"></span>${c[0]}</button>`).join('')}</div>`;
        el.querySelectorAll('button').forEach((b, i) => b.onclick = () => { if (!live()) return; add(i === ink ? 10 : -[4, 8, 12, 20][lvl]); beep(i === ink ? 880 : 180, .08); next(); });
      };
      next();
    } },
  { title: 'Funkenalarm', who: 6, how: 'Lösche die Funken am Baum mit Schneebällen. Keine mehr da? Nachformen!',
    play({ el, add, live, kid, lvl }) {
      el.className = 'stack';
      el.innerHTML = `<div class="field fire">${svg('0 0 100 130', '<path d="M50 4L74 40H62L84 74H70L94 112H6L30 74H16L38 40H26Z" fill="url(#pine)"/><rect x="43" y="112" width="14" height="16" fill="#6b4226"/>', 'tree')}</div>
        <div class="bar thick"><i id="tank" style="background:linear-gradient(90deg,#2f8fd8,#8fdcff)"></i></div><button class="red" id="fill">Schneebälle nachformen</button>`;
      const f = el.querySelector('.fire'), tank = el.querySelector('#tank'), max = (kid ? [18, 14, 10, 6] : [14, 9, 7, 4])[lvl];
      let water = max;
      const set = () => tank.style.width = water / max * 100 + '%';
      el.querySelector('#fill').onclick = () => { water = max; set(); beep(400, .1); };
      every((kid ? 700 : 480) / TEMPO[lvl], live, () => {
        if (f.querySelectorAll('.flame').length > 7) return;
        const y = .18 + Math.random() * .65;
        const n = node(`<button class="flame" aria-label="Flamme" style="left:${50 + (Math.random() - .5) * y * 75}%;top:${y * 100}%">${S64('<path d="M32 2c4 16 22 20 20 40c-2 14-12 20-20 20s-20-7-20-20c0-12 8-16 10-24c4 6 6 8 8 6c-2-8-1-14 2-22z" fill="#ff7a2a"/><path d="M32 30c2 9 11 11 10 21c-1 7-5 10-10 10s-10-4-10-10c0-8 8-11 10-21z" fill="#ffd84a"/>')}</button>`);
        n.addEventListener('pointerdown', () => { if (!live() || !water) return beep(120, .1); water--; set(); n.remove(); add(8); beep(600, .05); });
        f.append(n);
      });
    } },
  { title: 'Geschenketurm', who: 7, how: 'Tippe im richtigen Moment, um das Geschenk fallen zu lassen. Stapel so gerade wie möglich!',
    play({ el, add, live, kid, lvl }) {
      el.className = 'field tower';
      const w = (kid ? [40, 34, 28, 20] : [34, 28, 22, 16])[lvl], H = 12, COL = ['#c2303d', '#2b9a6c', '#3f68b8', '#8c55b0', '#c9963c'];
      let stack = [{ x: 50 }], t = 0, x = 50, n = 0;
      const box = (cx, bottom) => { const b = node(`<div class="block" style="width:${w}%;height:${H}%;background-color:${COL[n++ % 5]}"></div>`); b.style.left = cx - w / 2 + '%'; b.style.bottom = bottom + '%'; el.append(b); return b; };
      box(50, 0);
      let cur = box(50, 82);
      frames(live, dt => { t += dt * (kid ? 1.7 : 2.6) * TEMPO[lvl]; x = 50 + Math.sin(t) * (50 - w / 2); cur.style.left = x - w / 2 + '%'; });
      el.addEventListener('pointerdown', () => {
        if (!live()) return;
        const off = Math.abs(x - stack[stack.length - 1].x), hit = off < w * (kid ? .75 : .6);
        if (hit) {
          add(off < w * .12 ? 18 : 10); beep(off < w * .12 ? 1040 : 700, .1);
          cur.style.bottom = stack.length * H + '%'; stack.push({ x });
          if (stack.length > 5) { stack.shift(); el.querySelector('.block').remove(); [...el.querySelectorAll('.block')].forEach((b, k) => b.style.bottom = k * H + '%'); }
        } else { add(-6); beep(180, .15); cur.remove(); }
        cur = box(x, 82);
      });
    } }
];

// Superkräfte, Reihenfolge wie FAMILIE; der letzte Eintrag gilt für Gäste
const POWERS = [
  { name: 'Farbklecks', text: 'Alle anderen sind 6 Sekunden vollgekleckst. Du bekommst +2.', fx: 'splat', add: 2 },
  { name: 'Kronenraub', text: 'Du bekommst sicher 4 Punkte. Wer die 4 verdient hätte, bekommt nur 3.', crown: true },
  { name: 'Schneebomben-Abwurf', text: 'Ein Jet bombardiert eine zufällige Person: sie verliert 2, du bekommst +1.', fx: 'jet', add: 1, bomb: 2 },
  { name: 'Warteschleife', text: 'Alle anderen sind 6 Sekunden gesperrt. Du bekommst +2.', fx: 'freeze', add: 2 },
  { name: 'Doppelpass', text: 'Deine Punkte zählen doppelt, mindestens +2 extra.', mul: 2 },
  { name: 'Gedankenklau', text: 'Du klaust der führenden Person 2 Punkte.', steal: 2 },
  { name: 'Löschzug', text: 'Löscht alle Kräfte der anderen in dieser Runde. Du bekommst +2.', add: 2, clear: true },
  { name: 'Kaffeekränzchen', text: 'Die führende Person muss Kuchen essen: höchstens 1 Punkt. Ihr bekommt +1.', add: 1, cap: true },
  { name: 'Sternschnuppe', text: '+2 Punkte für dich.', add: 2 }
];

const SYMBOL = [
  '<path d="M12 52l8-18 28-28 10 10-28 28z" fill="#f2b233"/><path d="M12 52l8-18 10 10z" fill="#e0465a"/>',
  '<rect x="14" y="8" width="36" height="48" rx="4" fill="#f6f1e3"/><path d="M22 22h20M22 32h20M22 42h12" stroke="#8a7a55" stroke-width="4"/>',
  '<path d="M32 6l7 17 19 2-14 12 4 19-16-10-16 10 4-19L6 25l19-2z" fill="#ffd966"/>',
  '<path d="M32 8c-14 0-16 16-16 28l-6 8h44l-6-8c0-12-2-28-16-28z" fill="#f0c46b"/><circle cx="32" cy="50" r="6" fill="#c9963c"/>',
  '<circle cx="32" cy="32" r="22" fill="#fff"/><path d="M16 38q10 18 30 8" stroke="#b9cbe8" stroke-width="5" fill="none"/>',
  '<circle cx="24" cy="26" r="15" fill="#ff5a67"/><circle cx="40" cy="26" r="15" fill="#5aa8ff" opacity=".85"/><circle cx="32" cy="40" r="15" fill="#4fe08f" opacity=".85"/>',
  '<path d="M32 4c4 16 20 20 18 38c-2 12-11 18-18 18s-18-6-18-18c0-11 7-15 9-22c4 6 6 7 8 5c-2-8-1-13 1-21z" fill="#ff7a2a"/>',
  '<g fill="#c2303d"><rect x="14" y="42" width="36" height="16" rx="3"/><rect x="20" y="25" width="28" height="15" rx="3" fill="#2b9a6c"/><rect x="18" y="9" width="24" height="14" rx="3" fill="#3f68b8"/></g>'
];
