// Acht Familien-Minispiele. Jedes bekommt: el (Spielfeld), add(punkte), live() (läuft noch?), kid
// und gibt nichts zurück; Schleifen enden von selbst, sobald live() false ist.
const rand = n => Math.random() * n | 0;
const node = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const every = (ms, live, fn) => { const i = setInterval(() => live() ? fn() : clearInterval(i), ms); };
const frames = (live, fn) => { let last = performance.now(); const step = t => { if (!live()) return; fn(Math.min(50, t - last) / 1000); last = t; requestAnimationFrame(step); }; requestAnimationFrame(step); };
const xy = (el, e) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
const pointer = (el, fn) => { el.addEventListener('pointerdown', e => { el.setPointerCapture?.(e.pointerId); fn(e, true); }); el.addEventListener('pointermove', e => (e.buttons || e.pointerType === 'touch') && fn(e, false)); };

// Fänger: Dinge fallen, die Figur unten folgt dem Finger
function catcher({ el, add, live, kid }, { basket, good, bad, sky }) {
  el.className = 'field'; el.style.background = sky;
  const me = node(`<div class="sprite" style="left:50%;top:88%;width:76px">${basket}</div>`);
  el.append(me);
  let px = .5; const items = [];
  pointer(el, e => { px = Math.min(.92, Math.max(.08, xy(el, e)[0])); me.style.left = px * 100 + '%'; });
  every(kid ? 700 : 520, live, () => {
    const isBad = Math.random() < .28, it = { x: .1 + Math.random() * .8, y: -.08, v: (kid ? .34 : .46) + Math.random() * .16, bad: isBad };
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
const APPLE = S64('<path d="M32 18c-10-9-26-2-22 15c3 16 14 27 22 20c8 7 19-4 22-20c4-17-12-24-22-15z" fill="#d8323c"/><path d="M32 18V6" stroke="#6b3d1e" stroke-width="5"/><path d="M34 10q12-10 18 0q-10 8-18 0z" fill="#4fae4a"/>');
const ROTTEN = S64('<path d="M32 18c-10-9-26-2-22 15c3 16 14 27 22 20c8 7 19-4 22-20c4-17-12-24-22-15z" fill="#7d6a2e"/><circle cx="24" cy="34" r="6" fill="#4a3a18"/><path d="M38 40q8-8 12 0" stroke="#b6d35a" stroke-width="5" fill="none"/>');
const BASKET = S64('<path d="M6 26h52l-8 30H14z" fill="#b7793f"/><path d="M6 26h52M11 38h42M13 48h38" stroke="#7a4a20" stroke-width="4"/><path d="M14 26q18-28 36 0" stroke="#7a4a20" stroke-width="5" fill="none"/>');
const STAR = S64('<path d="M32 4l8 18 20 2-15 13 5 20-18-11-18 11 5-20L4 24l20-2z" fill="#ffd966" stroke="#c9963c" stroke-width="3"/>');
const STORM = S64('<g fill="#6d7894"><circle cx="22" cy="28" r="13"/><circle cx="40" cy="24" r="16"/><rect x="10" y="28" width="46" height="14" rx="7"/></g><path d="M32 40l-8 14h8l-3 10 14-16h-8l4-8z" fill="#ffd966"/>');
const JET = S64('<path d="M32 2l6 20 24 16v6l-24-6-2 16 8 6v4l-12-3-12 3v-4l8-6-2-16-24 6v-6l24-16z" fill="#dfe6f4" stroke="#4a5876" stroke-width="2"/><circle cx="32" cy="18" r="4" fill="#5fb4ff"/>');

const MINI = [
  { title: 'Farbenrausch', who: 0, how: 'Wisch mit dem Finger und male die Figur aus. Nicht über den Rand!',
    play({ el, add, live, kid }) {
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
        else { c.classList.add('no'); add(kid ? -1 : -3); }
      });
    } },
  { title: 'Auftragschaos im Zahnlabor', who: 1, how: 'Lies den Auftragszettel und tippe das passende Kästchen an.',
    play({ el, add, live, kid }) {
      const WHAT = ['Krone', 'Brücke', 'Inlay', 'Schiene', 'Prothese'], SHADE = kid ? ['Rot', 'Blau', 'Grün', 'Gelb'] : ['A1', 'A2', 'A3', 'B1', 'B2'];
      el.className = 'stack';
      const next = () => {
        const all = shuffle(WHAT.flatMap(w => SHADE.map(s => `${w} · ${s}`))).slice(0, 4), want = all[rand(4)];
        el.innerHTML = `<div class="slip"><small>Auftrag</small><b>${want}</b></div><div class="grid">${all.map(o => `<button class="box3">${o}</button>`).join('')}</div>`;
        el.querySelectorAll('button').forEach(b => b.onclick = () => { if (!live()) return; const ok = b.textContent === want; add(ok ? 14 : -10); beep(ok ? 880 : 180, .08); next(); });
      };
      next();
    } },
  { title: 'Schneesturm-Flug', who: 2, how: 'Steuere den Flieger mit dem Finger: Sterne sammeln, Gewitterwolken meiden!',
    play: api => catcher(api, { basket: JET, good: STAR, bad: STORM, sky: 'linear-gradient(#0a1b46,#3b6fb8)' }) },
  { title: 'Vorzimmer-Chaos', who: 3, how: 'Beim Bürgermeister klingelt’s! Merk dir die Reihenfolge und tippe sie nach.',
    play({ el, add, live, kid }) {
      el.className = 'stack';
      el.innerHTML = `<p class="sub" id="msg"></p><div class="grid phones">${['Büro', 'Presse', 'Bauamt', 'Verein'].map((n, i) => `<button data-p="${i}">${n}</button>`).join('')}</div>`;
      const btn = [...el.querySelectorAll('button')], msg = el.querySelector('#msg');
      let seq = [rand(4)], pos = 0, listen = false;
      if (!kid) seq.push(rand(4));
      const flash = i => { btn[i].classList.add('lit'); beep([523, 659, 784, 988][i], .2); setTimeout(() => btn[i].classList.remove('lit'), 300); };
      const show = () => { listen = false; pos = 0; msg.textContent = 'Zuhören …'; seq.forEach((s, k) => setTimeout(() => live() && flash(s), 500 + k * 450)); setTimeout(() => { listen = true; msg.textContent = 'Du bist dran!'; }, 500 + seq.length * 450); };
      btn.forEach((b, i) => b.onclick = () => {
        if (!listen || !live()) return;
        flash(i);
        if (seq[pos] !== i) { listen = false; msg.textContent = 'Falsch verbunden!'; return setTimeout(() => live() && show(), 500); }
        if (++pos === seq.length) { add(12 + seq.length * 6); seq.push(rand(4)); listen = false; setTimeout(() => live() && show(), 350); }
      });
      show();
    } },
  { title: 'Weihnachts-Elfmeter', who: 4, how: 'Tippe ins Tor, um zu schießen. Aber nicht auf den Schneemann im Tor!',
    play({ el, add, live, kid }) {
      el.className = 'field pitch';
      el.innerHTML = `<div class="goalbox"></div><div class="sprite keeper" style="width:${kid ? 56 : 76}px;top:30%">${avatar(0)}</div><div class="sprite ball" style="width:40px;left:50%;top:86%">${S64('<circle cx="32" cy="32" r="30" fill="#fff" stroke="#222" stroke-width="3"/><path d="M32 18l14 10-6 16H24l-6-16z" fill="#222"/>')}</div>`;
      const keeper = el.querySelector('.keeper'), ball = el.querySelector('.ball');
      let t = 0, k = .5, busy = false;
      frames(live, dt => { t += dt * (kid ? 1.6 : 2.5); k = .5 + Math.sin(t) * .3; keeper.style.left = k * 100 + '%'; });
      el.addEventListener('pointerdown', e => {
        if (busy || !live()) return;
        const [x, y] = xy(el, e);
        if (y > .55) return;
        busy = true; ball.style.left = x * 100 + '%'; ball.style.top = y * 100 + '%';
        setTimeout(() => {
          const inGoal = x > .08 && x < .92 && y > .08, saved = Math.abs(x - k) < (kid ? .1 : .15) && Math.abs(y - .3) < .16;
          const goal = inGoal && !saved;
          if (live()) { add(goal ? 18 : 0); el.dataset.msg = goal ? 'TOOOR!' : saved ? 'Gehalten!' : 'Daneben!'; beep(goal ? 1040 : 200, .15); }
          setTimeout(() => { ball.style.left = '50%'; ball.style.top = '86%'; busy = false; el.dataset.msg = ''; }, 350);
        }, 260);
      });
    } },
  { title: 'Farbe oder Wort?', who: 5, how: 'Psycho-Test: Tippe die Farbe, in der das Wort geschrieben ist – nicht, was da steht!',
    play({ el, add, live, kid }) {
      const C = [['ROT', '#ff5a67'], ['BLAU', '#5aa8ff'], ['GRÜN', '#4fe08f'], ['GELB', '#ffd84a']];
      el.className = 'stack';
      const next = () => {
        const word = rand(4), ink = kid && Math.random() < .5 ? word : (word + 1 + rand(3)) % 4;
        el.innerHTML = `<div class="stroop" style="color:${C[ink][1]}">${C[word][0]}</div><div class="grid">${C.map(c => `<button><span class="dot" style="background:${c[1]}"></span>${c[0]}</button>`).join('')}</div>`;
        el.querySelectorAll('button').forEach((b, i) => b.onclick = () => { if (!live()) return; add(i === ink ? 10 : -8); beep(i === ink ? 880 : 180, .08); next(); });
      };
      next();
    } },
  { title: 'Christbaum-Einsatz', who: 6, how: 'Der Baum brennt! Tippe die Flammen aus. Tank leer? Am Hydranten auffüllen!',
    play({ el, add, live, kid }) {
      el.className = 'stack';
      el.innerHTML = `<div class="field fire">${svg('0 0 100 130', '<path d="M50 4L74 40H62L84 74H70L94 112H6L30 74H16L38 40H26Z" fill="url(#pine)"/><rect x="43" y="112" width="14" height="16" fill="#6b4226"/>', 'tree')}</div>
        <div class="bar thick"><i id="tank" style="background:linear-gradient(90deg,#2f8fd8,#8fdcff)"></i></div><button class="red" id="fill">Am Hydranten auffüllen</button>`;
      const f = el.querySelector('.fire'), tank = el.querySelector('#tank'), max = kid ? 14 : 9;
      let water = max;
      const set = () => tank.style.width = water / max * 100 + '%';
      el.querySelector('#fill').onclick = () => { water = max; set(); beep(400, .1); };
      every(kid ? 700 : 480, live, () => {
        if (f.querySelectorAll('.flame').length > 7) return;
        const y = .18 + Math.random() * .65;
        const n = node(`<button class="flame" aria-label="Flamme" style="left:${50 + (Math.random() - .5) * y * 75}%;top:${y * 100}%">${S64('<path d="M32 2c4 16 22 20 20 40c-2 14-12 20-20 20s-20-7-20-20c0-12 8-16 10-24c4 6 6 8 8 6c-2-8-1-14 2-22z" fill="#ff7a2a"/><path d="M32 30c2 9 11 11 10 21c-1 7-5 10-10 10s-10-4-10-10c0-8 8-11 10-21z" fill="#ffd84a"/>')}</button>`);
        n.addEventListener('pointerdown', () => { if (!live() || !water) return beep(120, .1); water--; set(); n.remove(); add(8); beep(600, .05); });
        f.append(n);
      });
    } },
  { title: 'Apfelernte', who: 7, how: 'Fang die roten Äpfel mit dem Korb – die faulen lässt du fallen!',
    play: api => catcher(api, { basket: BASKET, good: APPLE, bad: ROTTEN, sky: 'linear-gradient(#123a46,#2f6b45)' }) }
];

// Superkräfte, Reihenfolge wie FAMILIE; der letzte Eintrag gilt für Gäste
const POWERS = [
  { name: 'Farbklecks', text: 'Kleckst allen anderen die Sicht voll.', fx: 'splat' },
  { name: 'Goldkrone', text: 'Deine Punkte zählen in dieser Runde 1,5-fach.', mul: 1.5 },
  { name: 'Überflug', text: 'Ein Jet rauscht durch: +40 Punkte für dich.', add: 40, fx: 'jet' },
  { name: 'Bitte warten', text: 'Alle anderen hängen 3 Sekunden in der Warteschleife.', fx: 'freeze' },
  { name: 'Doppelpass', text: 'Deine Punkte zählen in dieser Runde doppelt.', mul: 2 },
  { name: 'Gedankentrick', text: 'Stibitzt der führenden Person 30 Punkte.', steal: 30 },
  { name: 'Wasser marsch', text: 'Löscht alle Störungen bei dir und gibt +25 Punkte.', add: 25, clear: true },
  { name: 'Apfelkuchen', text: '+40 für euch und +40 für die letzte Person in der Rangliste.', add: 40, share: true },
  { name: 'Sternschnuppe', text: '+25 Punkte für dich.', add: 25 }
];
