// Eigene Grafiken (SVG), Porträts und Schneefall
const svg = (vb, body, cls = 'av') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;

/* ---------- Porträts ---------- */
const frame = (bg, body) => `<circle cx="50" cy="50" r="48" fill="${bg}"/><circle cx="50" cy="50" r="48" fill="url(#shine)"/><g clip-path="url(#round)">${body}</g><circle cx="50" cy="50" r="47" fill="none" stroke="url(#goldring)" stroke-width="4"/>`;
const shoulders = c => `<path d="M14 100Q18 70 50 70T86 100Z" fill="${c}"/>`;
const face = (cx, cy, r, skin = 'url(#skin)') => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 1.08}" fill="${skin}"/>
  <g fill="#2b1d16"><ellipse cx="${cx - r * .38}" cy="${cy}" rx="${r * .1}" ry="${r * .14}"/><ellipse cx="${cx + r * .38}" cy="${cy}" rx="${r * .1}" ry="${r * .14}"/></g>
  <g fill="#fff"><circle cx="${cx - r * .35}" cy="${cy - r * .05}" r="${r * .04}"/><circle cx="${cx + r * .41}" cy="${cy - r * .05}" r="${r * .04}"/></g>
  <g fill="#e8736a" opacity=".35"><circle cx="${cx - r * .6}" cy="${cy + r * .35}" r="${r * .18}"/><circle cx="${cx + r * .6}" cy="${cy + r * .35}" r="${r * .18}"/></g>
  <path d="M${cx - r * .32} ${cy + r * .48}Q${cx} ${cy + r * .78} ${cx + r * .32} ${cy + r * .48}" stroke="#8a3b2e" stroke-width="${r * .1}" fill="none" stroke-linecap="round"/>`;
const short = c => `<path d="M28 46Q24 18 52 20T72 46Q66 30 56 31Q42 40 28 46Z" fill="${c}"/>`;
const long = c => `<path d="M26 76Q18 22 50 20T74 76Q64 74 62 60L38 60Q36 74 26 76Z" fill="${c}"/>`;
const fringe = c => `<path d="M29 40Q34 24 52 25T71 40Q58 33 50 36T29 40Z" fill="${c}"/>`;

const FAMILY_ART = [
  // Lex: Farbe und Pinsel
  frame('#2b5fa8', shoulders('#e9ecf2') + '<circle cx="30" cy="86" r="4" fill="#e0465a"/><circle cx="66" cy="92" r="5" fill="#2bb57a"/><circle cx="42" cy="95" r="3" fill="#f2b233"/>' + face(50, 48, 21) + short('#6b4226') +
    '<path d="M25 30Q30 8 56 12T76 30Q50 20 25 30Z" fill="#c2303d"/><circle cx="52" cy="11" r="3" fill="#8e1f2c"/><g transform="rotate(35 80 62)"><rect x="77" y="46" width="6" height="34" rx="3" fill="#b7793f"/><path d="M75 46q5-18 10 0z" fill="#f2b233"/></g>'),
  // Dani: weißer Kittel, Brille, Zahn
  frame('#b98a3a', long('#3a2418') + shoulders('#f7f9fc') + '<path d="M42 72l8 14 8-14z" fill="#3b7f8f"/>' + face(50, 47, 21) + fringe('#3a2418') +
    '<g fill="#f0c46b"><circle cx="28" cy="58" r="2.5"/><circle cx="72" cy="58" r="2.5"/></g>' +
    '<g fill="none" stroke="#3a3f55" stroke-width="2"><circle cx="42" cy="47" r="7"/><circle cx="58" cy="47" r="7"/><path d="M49 47h2"/></g><path d="M68 70q9-7 17 0q3 8-3 19q-3 4-4-5q-1-5-3 0q-1 9-4 5q-6-11-3-19z" fill="#fff" stroke="#c9d3e6" stroke-width="1.5"/>'),
  // Michel: Fliegermütze und Schwingen
  frame('#1d6b52', shoulders('#3c4a5e') + '<path d="M36 82q8-6 14 0q6-6 14 0q-8 6-14 2q-6 4-14-2z" fill="#f0c46b"/>' + face(50, 49, 21) +
    '<path d="M27 40Q28 16 50 17T73 40Q50 30 27 40Z" fill="#33415c"/><path d="M27 40q23-10 46 0l-1 4q-22-8-44 0z" fill="#1b2438"/><circle cx="50" cy="27" r="4" fill="#f0c46b"/><g fill="#8fd3ff" stroke="#caa24a" stroke-width="2"><ellipse cx="40" cy="33" rx="8" ry="5"/><ellipse cx="60" cy="33" rx="8" ry="5"/></g>'),
  // Chaela: Headset und Terminmappe
  frame('#6f3f98', long('#8a4b2a') + shoulders('#c2455a') + '<path d="M40 71l10 10 10-10-10 3z" fill="#fff"/>' + face(50, 48, 21) + fringe('#8a4b2a') +
    '<path d="M27 48Q26 22 50 22T73 48" fill="none" stroke="#222a40" stroke-width="3.5"/><rect x="23" y="43" width="8" height="14" rx="4" fill="#222a40"/><path d="M28 56q4 12 16 9" fill="none" stroke="#222a40" stroke-width="2.5"/><circle cx="45" cy="65" r="3" fill="#222a40"/><g transform="rotate(-8 76 82)"><rect x="66" y="70" width="20" height="24" rx="2" fill="#f0c46b"/><path d="M70 77h12M70 82h12M70 87h8" stroke="#7a5517" stroke-width="2"/></g>'),
  // Basto: Trikot und Fußball
  frame('#2f8fbf', shoulders('#d23b46') + '<path d="M44 72h12l-6 8z" fill="#fff"/><text x="36" y="93" font-size="14" font-weight="800" fill="#fff">10</text>' + face(50, 49, 21) + short('#c98a3c') + '<path d="M44 24q8-12 14-2q-7-1-8 7z" fill="#c98a3c"/>' +
    '<circle cx="76" cy="76" r="13" fill="#fff" stroke="#20242f" stroke-width="1.5"/><path d="M76 70l6 4-2 7h-8l-2-7z" fill="#20242f"/><path d="M76 70v-7M82 74l6-3M80 81l4 6M72 81l-4 6M70 74l-6-3" stroke="#20242f" stroke-width="1.5"/>'),
  // Laurina: Doktorhut und Buch
  frame('#a32c46', long('#d0a04c') + shoulders('#27324f') + '<path d="M40 71q10 16 20 0l-10 4z" fill="#f0c46b"/>' + face(50, 49, 21) + fringe('#d0a04c') +
    '<path d="M50 12L82 24L50 36L18 24Z" fill="#1c2236"/><path d="M34 30v8q16 8 32 0v-8l-16 6z" fill="#27324f"/><path d="M74 27v18" stroke="#f0c46b" stroke-width="2"/><circle cx="74" cy="47" r="3.5" fill="#f0c46b"/>'),
  // Leo: Feuerwehrhelm und Schutzjacke
  frame('#7c2230', shoulders('#22304f') + '<path d="M20 90h60v5H20z" fill="#e8e24a"/><path d="M20 95h60v2H20z" fill="#cfd6e4"/>' + face(50, 50, 21) +
    '<path d="M25 43Q24 12 50 12T75 43Z" fill="url(#helm)"/><path d="M22 42q28-10 56 0l-2 6q-26-9-52 0z" fill="#c9a12a"/><path d="M50 13v18" stroke="#c9a12a" stroke-width="5"/><path d="M50 22c6 6 6 14 0 16c-6-2-6-8-2-11c0 3 1 4 2 4c-2-4-2-6 0-9z" fill="#e0465a"/>'),
  // Apfel Oma & Opa
  frame('#3f7a34', '<path d="M2 100Q6 70 30 70T56 100Z" fill="#8c55b0"/><path d="M44 100Q48 70 70 70T98 100Z" fill="#8a5a35"/>' +
    '<circle cx="31" cy="30" r="9" fill="#dfe3ea"/>' + face(31, 51, 17) + '<path d="M14 50Q12 30 31 31T48 50Q40 38 31 40T14 50Z" fill="#dfe3ea"/>' +
    face(69, 51, 17) + '<path d="M52 46q1-12 8-14q-3 8 0 9zM86 46q-1-12-8-14q3 8 0 9z" fill="#dfe3ea"/><path d="M61 59q8-4 16 0q-8 6-16 0z" fill="#dfe3ea"/><g fill="none" stroke="#5a4a3a" stroke-width="1.6"><circle cx="62" cy="51" r="5.5"/><circle cx="76" cy="51" r="5.5"/><path d="M67.500 51h3"/></g>' +
    '<path d="M50 76c-6-6-16-1-14 8c2 10 9 15 14 11c5 4 12-1 14-11c2-9-8-14-14-8z" fill="#d8323c"/><path d="M50 76v-8" stroke="#6b3d1e" stroke-width="3"/><path d="M51 70q8-7 12 0q-7 5-12 0z" fill="#4fae4a"/>')
];

// Reihenfolge = Figurennummer ab FIRST_FAMILY
const FAMILIE = [
  { name: 'Lex Lebkuchen', job: 'Farbenprofi' },
  { name: 'Dani Dominostein', job: 'Zahnlabor' },
  { name: 'Michel Marzipan', job: 'Luftwaffe' },
  { name: 'Chaela Christstern', job: 'Rathaus' },
  { name: 'Basto Bratapfel', job: 'Fußball' },
  { name: 'Laurina Lametta', job: 'Psychologie' },
  { name: 'Leo Lichterkette', job: 'Werkfeuerwehr' },
  { name: 'Oma & Opa Boskop', job: 'Obstgarten' }
];

const GUEST_ART = [
  frame('#3f68b8', shoulders('#fff') + '<circle cx="50" cy="56" r="24" fill="#fff"/><rect x="34" y="14" width="32" height="20" rx="3" fill="#1d2232"/><rect x="26" y="32" width="48" height="6" rx="3" fill="#1d2232"/><g fill="#222"><circle cx="41" cy="50" r="3.500"/><circle cx="59" cy="50" r="3.500"/></g><path d="M50 56l22 7-22 4z" fill="#f08a2c"/>'),
  frame('#1f7a55', shoulders('#8a5a35') + '<path d="M32 40L16 16m7 11l-13 0M68 40l16-24m-7 11l13 0" stroke="#e8c48a" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="56" rx="23" ry="28" fill="#a26b3f"/><g fill="#222"><circle cx="40" cy="49" r="4"/><circle cx="60" cy="49" r="4"/></g><circle cx="50" cy="71" r="9" fill="#e03a3a"/>'),
  frame('#58a6c9', '<ellipse cx="50" cy="60" rx="30" ry="38" fill="#1b2238"/><ellipse cx="50" cy="70" rx="20" ry="26" fill="#fff"/><g fill="#fff"><circle cx="40" cy="44" r="5"/><circle cx="60" cy="44" r="5"/></g><g fill="#222"><circle cx="40" cy="44" r="2.500"/><circle cx="60" cy="44" r="2.500"/></g><path d="M41 54h18l-9 11z" fill="#f0a02c"/>'),
  frame('#2f4a86', '<g fill="#fff"><circle cx="27" cy="31" r="11"/><circle cx="73" cy="31" r="11"/><ellipse cx="50" cy="60" rx="33" ry="32"/></g><g fill="#222"><circle cx="38" cy="50" r="4"/><circle cx="62" cy="50" r="4"/></g><ellipse cx="50" cy="68" rx="14" ry="11" fill="#e3e8f2"/><circle cx="50" cy="63" r="5" fill="#222"/>')
];
const AVATARS = [...GUEST_ART, ...FAMILY_ART];
const FIRST_FAMILY = GUEST_ART.length;
const avatar = i => svg('0 0 100 100', AVATARS[i % AVATARS.length]);

/* ---------- Spielfiguren ---------- */
const gift = (c, r) => svg('0 0 64 64', `<rect x="10" y="26" width="44" height="32" rx="3" fill="${c}"/><rect x="6" y="18" width="52" height="12" rx="3" fill="${c}" stroke="#0004"/><rect x="28" y="18" width="8" height="40" fill="${r}"/><path d="M32 18C20 2 8 14 32 18C56 14 44 2 32 18Z" fill="${r}"/>`);
const coal = () => svg('0 0 64 64', '<path d="M14 24l16-12 18 8 8 20-14 16-24-4-10-14z" fill="#24242c" stroke="#e05a3a" stroke-width="3"/><path d="M22 28l12-6 10 8-8 6z" fill="#45454f"/>');

// Gegner: der Frostkobold, hp 0..1
const kobold = hp => svg('0 0 200 200', `
  <circle cx="100" cy="105" r="92" fill="#8fd8ff" opacity="${0.1 + hp * 0.25}"/>
  <path d="M55 75L8 45L45 110ZM145 75L192 45L155 110Z" fill="#5fb4d8"/>
  <ellipse cx="100" cy="112" rx="58" ry="62" fill="url(#ice)"/>
  <path d="M48 80L60 25L82 60L100 10L118 60L140 25L152 80Q100 55 48 80Z" fill="#dff6ff"/>
  <path d="M62 92l30 10M138 92l-30 10" stroke="#123" stroke-width="7" stroke-linecap="round"/>
  <circle cx="80" cy="112" r="8" fill="#123"/><circle cx="120" cy="112" r="8" fill="#123"/>
  ${hp > 0 ? '<path d="M70 148q30 -18 60 0l-10 8-10-8-10 9-10-9-10 8z" fill="#123"/>' : '<circle cx="100" cy="148" r="11" fill="#123"/>'}
`, 'av');

// Schneefall
(() => {
  const c = document.getElementById('snow'), x = c.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let w, h, flakes;
  const size = () => {
    w = c.width = innerWidth; h = c.height = innerHeight;
    flakes = Array.from({ length: 45 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: .6 + Math.random() * 1.9, p: Math.random() * 6 }));
  };
  addEventListener('resize', size); size();
  const draw = t => {
    x.clearRect(0, 0, w, h); x.fillStyle = '#fff';
    for (const f of flakes) {
      f.y += f.r * .28; f.x += Math.sin(t / 900 + f.p) * .25;
      if (f.y > h) { f.y = -5; f.x = Math.random() * w; }
      x.globalAlpha = f.r / 3.5; x.beginPath(); x.arc(f.x, f.y, f.r, 0, 7); x.fill();
    }
    requestAnimationFrame(draw);
  };
  if (!calm) requestAnimationFrame(draw);
})();
