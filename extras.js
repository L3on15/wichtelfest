// Feinschliff: Musik, Konfetti, Countdown, Punkte-Animation. Rein optisch, das Spiel läuft auch ohne.
(() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* Intro, verschwindet von selbst und blockiert nichts */
  const intro = document.createElement('div');
  intro.id = 'intro-screen';
  intro.innerHTML = '<p>Die Familie präsentiert</p><h1>Wichtelfest</h1><i></i>';
  document.body.append(intro);
  setTimeout(() => intro.remove(), 2600);

  /* Musik: „Jingle Bells“ (gemeinfrei), selbst erzeugt. Standardmäßig nur beim Spielleiter. */
  const N = { c: 262, d: 294, e: 330, f: 349, g: 392 };
  const SONG = 'e e e- e e e- e g c d e--- f f f f f e e e e d d e d- g- e e e- e e e- e g c d e--- f f f f f e e e g g f d c---'.split(' ');
  let on = null, step = 0, wait = 0, ctx;
  const note = (freq, len, vol, type) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0005, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
  };
  const btn = document.createElement('button');
  btn.id = 'music'; btn.setAttribute('aria-label', 'Musik an oder aus'); btn.textContent = '♫';
  document.body.append(btn);
  const set = v => { on = v; btn.classList.toggle('off', !v); if (v) { ctx ||= new AudioContext(); ctx.resume(); } };
  set(false);
  let chosen = false;
  btn.addEventListener('click', () => { chosen = true; set(!on); });
  // iPhone gibt Ton erst nach einer echten Berührung frei
  document.addEventListener('touchend', () => on && ctx?.resume());
  setInterval(() => {
    if (!on || document.hidden || wait-- > 0) return;
    const s = SONG[step++ % SONG.length], len = 1 + (s.length - 1);
    wait = len - 1;
    const quiet = V?.phase === 'play' ? .5 : 1;
    note(N[s[0]] * 2, .24 * len + .2, .045 * quiet, 'triangle');
    if (step % 4 === 1) note(N[s[0]] / 2, .7, .04 * quiet, 'sine');
  }, 240);

  /* Konfetti */
  const c = document.createElement('canvas'); c.id = 'confetti'; document.body.append(c);
  const x = c.getContext('2d');
  let bits = [], running = false;
  const draw = () => {
    x.clearRect(0, 0, c.width, c.height);
    bits = bits.filter(b => b.y < c.height + 20);
    for (const b of bits) {
      b.x += b.vx; b.y += b.vy; b.vy += .22; b.vx *= .99; b.a += b.va;
      x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.fillStyle = b.c; x.fillRect(-4, -2, 9, 5 * Math.abs(Math.cos(b.a * 2)) + 1); x.restore();
    }
    if (bits.length) requestAnimationFrame(draw); else running = false;
  };
  const burst = n => {
    if (calm) return;
    c.width = innerWidth; c.height = innerHeight;
    for (let i = 0; i < n; i++) bits.push({ x: c.width * (.2 + Math.random() * .6), y: c.height * .35, vx: (Math.random() - .5) * 11, vy: -Math.random() * 11, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: ['#f0c46b', '#ff5a67', '#4fe08f', '#5aa8ff', '#fff'][i % 5] });
    if (!running) { running = true; requestAnimationFrame(draw); }
  };

  /* Countdown am Ende der Spielankündigung */
  const cd = document.createElement('div'); cd.id = 'countdown'; document.body.append(cd);
  let timers = [], last = '';

  window.juice = v => {
    if (!chosen && v.phase === 'lobby') set(isHost);
    if (v.phase === 'disc') set(false); // Weihnachtsmusik aus, sonst überlagert sie den Song
    const key = v.phase + v.round;
    if (key === last) return;
    last = key;
    timers.forEach(clearTimeout); timers = []; cd.textContent = '';
    if (v.phase === 'wheel') ['3', '2', '1', 'Los!'].forEach((t, i) => timers.push(setTimeout(() => {
      cd.innerHTML = `<b>${t}</b>`; beep(i < 3 ? 520 : 1040, i < 3 ? .1 : .3);
    }, Math.max(0, v.left - 3300) + i * 800)));
    if (v.phase === 'reveal') {
      if (v.gain?.[v.me] > 0) { burst(70); navigator.vibrate?.(60); }
      // Punkte hochzählen
      requestAnimationFrame(() => document.querySelectorAll('.list .pt').forEach(el => {
        const end = +el.textContent, from = end - (+el.parentNode.querySelector('.plus')?.textContent || 0), t0 = performance.now();
        const tick = t => { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(from + (end - from) * p); if (p < 1 && el.isConnected) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }));
    }
    if (v.phase === 'auctionResult') burst(90);
    if (v.phase === 'end') [0, 900, 1900, 3200].forEach(d => timers.push(setTimeout(() => burst(130), d)));
  };
})();
