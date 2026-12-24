/* Everyone on the street: you, the cops and the neighbors.
   Bodies are two-bone limbs with planted feet. Clothes, faces and gear are small SVG paths that face right,
   hung on three anchors: torso (0,0 = shoulder, y 18.5 = hip), head (0,0 = middle of the face) and shoe (0,0 = ankle). */
const PEOPLE = ({ CITIES, rng, shade, clamp, glow }) => {
  const cache = {}, P2 = s => cache[s] ||= new Path2D(s);
  const SKIN = ['#e6b48e', '#c9956c', '#a87450', '#8a5a3c', '#5f3d2a', '#d9a27a'], HAIR = ['#1d1613', '#2c1d15', '#4a2f1d', '#7a5330', '#9a9790'];
  // what neighbors wear. The first five are the ones who tend to notice you.
  const LOOKS = [
    { kind: 'coat', top: ['#8a5f3a', '#5b3a4c', '#39505e'], leg: ['#23262c'], shoe: 'boot', hair: ['long', 'bun'], scarf: ['#b8433f', '#d3b04a'], bag: 'purse' },
    { kind: 'cardigan', top: ['#7d6a56', '#5c6b58'], leg: ['#4b4238', '#3a3d44'], shoe: 'flat', hair: ['grey'], hat: 'flat', dog: true, glasses: true },
    { kind: 'suit', top: ['#3a4252', '#4a453f'], leg: ['#2c3240'], shoe: 'flat', hair: ['short', 'bald'], bag: 'case', glasses: true },
    { kind: 'puffer', top: ['#a8442f', '#2f6a78', '#b08a35'], leg: ['#2b3440'], shoe: 'boot', hair: ['short'], hat: 'beanie' },
    { kind: 'coat', top: ['#46505c', '#6a5a4c'], leg: ['#2a2a30'], shoe: 'flat', hair: ['hijab'], bag: 'tote' },
    { kind: 'hoodie', top: ['#5a6fa0', '#4d7a6c', '#8c4a5e'], leg: ['#2f3d55'], shoe: 'kick', hair: ['fade', 'locs'], phones: true },
    { kind: 'hivis', top: ['#3c4654'], leg: ['#4a4a44'], shoe: 'boot', hair: ['short'], hat: 'hard', beard: true, bag: 'lunch' },
    { kind: 'denim', top: ['#4c6684'], leg: ['#1f2126'], shoe: 'kick', hair: ['afro', 'pony'], bag: 'tote' },
    { kind: 'scrubs', top: ['#3f8a8c', '#5a75a8'], leg: ['#3a7f81'], shoe: 'kick', hair: ['bun', 'pony'], bag: 'purse' },
    { kind: 'varsity', top: ['#7a2432', '#24507a', '#2f6040'], leg: ['#33363c'], shoe: 'kick', hair: ['fade', 'afro'], hat: 'cap' },
  ];
  const UNI = [{ shirt: '#33466e', leg: '#26304a' }, { shirt: '#2f3443', leg: '#292d3a' }, { shirt: '#7c97b8', leg: '#28324a' }], CITY = { nyc: 0, la: 1, chi: 2, msp: 0 };
  function look(a, city, C) {
    const r = rng(Math.abs(a.home * 7 + a.ph * 997 | 0) + 3), of = l => l[r() * l.length | 0]; r();
    if (a.kind === 'me') return { skin: '#a37252', top: '#aaaaa1', leg: '#46536a', shoe: 'kick', shoeC: '#e6e2d6', build: 1, hood: true };
    if (a.kind === 'cop') { const h = [...city].reduce((n, c) => n + c.charCodeAt(0), 0), n = CITY[city] ?? h % 3, w = r() < .35; const skin = of(SKIN); return { skin, top: UNI[n].shirt, leg: UNI[n].leg, shoe: 'boot', shoeC: '#15171b', build: w ? 1 : 1.06 + r() * .16, hair: w ? 'bun' : of(['short', 'fade', 'bald']), hairC: of(skin > '#b' ? HAIR : [HAIR[0], HAIR[1], HAIR[4]]), check: n === 2, beard: !w && r() < .3, stache: !w && r() < .35, stripes: r() < .35, jacket: !!C.snow, knit: C.snow && r() < .5, vest: r() < .6, w }; }
    const k = LOOKS[a.nosy ? r() * 5 | 0 : 5 + (r() * 5 | 0)], hair = of(k.hair), grey = hair === 'grey';
    return { ...k, skin: a.skin, top: of(k.top), leg: of(k.leg), hair: grey ? 'short' : hair, hairC: grey ? '#b9b6ae' : of(HAIR.slice(0, a.skin > '#b' ? 4 : 2)), scarf: k.scarf && of(k.scarf), hat: k.hat && (k.hat === 'hard' || r() < .75) ? k.hat : null, shoeC: { boot: '#3a2a1e', flat: '#1d1815', kick: of(['#d9d6cc', '#b8433f', '#26282c']) }[k.shoe], build: .94 + r() * .18, accent: of(['#d3b04a', '#b8433f', '#4c8aa0', '#d8d2c2']), stache: k.beard || (grey && r() < .5), dog: k.dog && r() < .7 };
  }

  function draw(g, a, G, pal) {
    const C = CITIES[G.city], me = a.kind === 'me', cop = a.kind === 'cop', L = a.look ||= look(a, G.city, C), run = a.sp > 100, mv = a.sp > 5 && !a.lad, ph = a.ph, A = run ? .78 : .4, K = run ? 1.55 : .75, T = G.t + a.home, { skin, top, leg } = L, dark = shade(skin, .72);
    const fill = (c, s) => { g.fillStyle = c; g.fill(P2(s)); }, line = (c, w, s) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(P2(s)); }, box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, dot = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const at = (x, y, rot, f) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); f(); g.restore(); };
    const seg = (x0, y0, x1, y1, w0, w1, c) => { const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d; g.fillStyle = c; g.beginPath(); g.moveTo(x0 + nx * w0, y0 + ny * w0); g.lineTo(x1 + nx * w1, y1 + ny * w1); g.arc(x1, y1, w1, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true); g.lineTo(x0 - nx * w0, y0 - ny * w0); g.arc(x0, y0, w0, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true); g.fill(); };
    const limb = (x0, y0, x1, y1, w0, w1, c) => { // rounded: shadow behind, streetlight in front
      const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (y1 - y0) / d * w0, ny = -(x1 - x0) / d * w0, q = g.createLinearGradient(x0 - nx, y0 - ny, x0 + nx, y0 + ny);
      seg(x0, y0, x1, y1, w0, w1, c); q.addColorStop(0, '#0000005c'); q.addColorStop(.5, '#0000000c'); q.addColorStop(.72, '#ffffff14'); q.addColorStop(1, '#ffffff2c'); seg(x0, y0, x1, y1, w0, w1, q);
    };
    g.lineCap = g.lineJoin = 'round';

    // skeleton
    const legs = [0, Math.PI].map(o => { let th, kn; if (a.lad) { th = .55 + Math.sin(ph + o) * .4; kn = 1 + Math.sin(ph + o) * .5; } else if (mv) { th = Math.sin(ph + o) * A + (run ? .16 : .04); kn = Math.max(0, Math.cos(ph + o)) * K + .1; } else { th = o ? -.07 : .1; kn = .05; } const s = th - kn, x = Math.sin(th) * 15.5, y = Math.cos(th) * 15.5; return [x, y, x + Math.sin(s) * 15, y + Math.cos(s) * 15, s]; });
    const hip = a.lad ? -31 : -(Math.max(legs[0][3], legs[1][3]) + 2.2), lean = run ? 5 : mv ? 1 : 0, sh = hip - 18.5 + Math.sin(T * 1.8) * .2, sx = lean;
    g.save(); g.translate(a.x, a.y); if (!a.lad) { g.fillStyle = '#00000080'; g.beginPath(); g.ellipse(0, 1.2, 13, 2.3, 0, 0, 7); g.fill(); } g.scale(a.dir * 1.04, 1.04);
    const torso = f => { g.save(); g.transform(L.build, 0, -sx / 18.5, 1, sx, sh); f(); g.restore(); };

    const shoe = (l, far) => at(l[2], hip + l[3], clamp(-l[4] * .55, -.3, .9), () => {
      const c = far ? shade(L.shoeC, .62) : L.shoeC;
      if (L.shoe === 'boot') { fill(c, 'M-2.9-4.6L2.3-4.8L2.6-1.6Q7.2-1 7.4 1.4L-3 1.4Z'); fill('#0b0b0c', 'M-3.1 1.2H7.5V2.4H3L2.4 1.9H1L.6 2.4H-3.1Z'); line('#ffffff2c', .5, 'M3.6-.7Q6-.4 6.6.6M-1.4-3.6H1.6M-1.2-2.4H1.8'); }
      else if (L.shoe === 'kick') { fill(c, 'M-3-3.8L2-4.2L2.8-2Q7.6-1 7.6 1L-3.2 1Z'); fill(far ? '#8b887f' : '#f2efe6', 'M-3.3.8Q2 .2 7.8.8V2.3H-3.3Z'); line(me ? pal.b : L.accent || '#333', 1, 'M-1.6-.2Q.8.2 3.4-2'); line('#0006', .5, 'M1.6-3.2L3.4-3M2.4-2.2L4.3-2M-3.3 1.6H7.8'); fill('#0002', 'M4.8-1.4Q7.4-.8 7.6 1H4.6Z'); }
      else { fill(c, 'M-2.7-2L2-2.2Q7.2-.8 7.3 1.5L-2.8 1.5Z'); box('#0b0b0c', -2.9, 1.3, 2.6, 1); box('#0b0b0c', 1.4, 1.5, 5.9, .8); line('#ffffff30', .5, 'M3.2-1Q5.6-.4 6.3.5'); }
    });
    const drawLeg = (l, far) => {
      const c = far ? shade(leg, .62) : leg, W = L.kind === 'suit' || L.kind === 'scrubs' || cop ? 1.08 : 1, kx = l[0], ky = hip + l[1], fx = l[2], fy = hip + l[3];
      shoe(l, far); limb(0, hip, kx, ky, 4.4 * W, 3.3 * W, c); limb(kx, ky, fx + (kx - fx) * .13, fy + (ky - fy) * .13, 3.3 * W, (L.shoe === 'boot' && !cop ? 2.2 : 2.7) * W, c);
      if (far) return; const mx = (kx + fx) / 2, my = (ky + fy) / 2; g.strokeStyle = '#0000003c'; g.lineWidth = .6; g.beginPath(); for (const d of [-1.6, 0, 1.4]) { g.moveTo(kx - 2.6, ky + d); g.quadraticCurveTo(kx - .4, ky + d + 1, kx + 1.5, ky + d - .2); } g.moveTo(fx - 2, fy - 3.6); g.quadraticCurveTo(fx, fy - 2.6, fx + 2, fy - 3.8); g.stroke();
      if (cop) { g.strokeStyle = '#8fa6cc70'; g.lineWidth = .8; g.beginPath(); g.moveTo(.4, hip + 2); g.lineTo(kx, ky); g.lineTo(fx, fy - 3); g.stroke(); }
      if (me) { at(kx * .72, hip + l[1] * .72, -Math.atan2(kx, l[1]), () => { fill(shade(leg, .84), 'M-2.6-3.2H2V3H-2.6Z'); line('#0006', .5, 'M-2.6-3.2H2V3H-2.6ZM-2.6-1.4H2'); dot('#0008', -.3, -1.4, .4); }); dot(pal.b, mx + .8, my, .7); dot(pal.a, mx - .5, my + 2, .5); dot(pal.b, kx + 1.2, ky - 3, .5); }
      if (L.kind === 'hivis') { box('#d9dccb', fx + (kx - fx) * .4 - 2.7, fy + (ky - fy) * .4 - .8, 5.4, 1.6); }
    };
    // arms: swing by angle, or reach for a point
    const reach = (x, y) => { const dx = x - sx, dy = y - sh - 2, d = clamp(Math.hypot(dx, dy), 3, 20.2), b = Math.atan2(dx, dy), u = Math.acos(clamp((110.25 + d * d - 100) / (21 * d), -1, 1)), v = Math.acos(clamp((100 + d * d - 110.25) / (20 * d), -1, 1)); return [b - u, u + v]; };
    const arm = (an, el, far, hold) => {
      const c0 = L.kind === 'varsity' ? '#d8d2c2' : L.kind === 'hivis' ? '#c96a2a' : top, c = far ? shade(c0, .62) : c0, fat = L.kind === 'puffer' ? 1.3 : L.jacket ? 1.14 : 1, x0 = sx, y0 = sh + 2, ex = x0 + Math.sin(an) * 10.5, ey = y0 + Math.cos(an) * 10.5, b = an + el, hx = ex + Math.sin(b) * 10, hy = ey + Math.cos(b) * 10, bare = L.kind === 'scrubs' || (cop && !L.jacket), glove = me ? '#24262a' : null, h = far ? shade(glove || skin, .7) : glove || skin;
      if (bare) { limb(ex, ey, hx, hy, 2.1, 1.5, far ? shade(skin, .68) : skin); limb(x0, y0, x0 + (ex - x0) * .86, y0 + (ey - y0) * .86, 3.1, 2.9, c); } else { limb(x0, y0, ex, ey, 3.1 * fat, 2.6 * fat, c); limb(ex, ey, hx - (hx - ex) * .1, hy - (hy - ey) * .1, 2.6 * fat, 2 * fat, c); }
      at(ex, ey, -an, () => { if (!bare) line('#0000003c', .5, 'M-1.8-1.6Q0-.6 1.6-1.4M-1.9.2Q0 1 1.7 0'); if (L.kind === 'puffer') line('#00000050', .7, 'M-3.4-6.6Q0-5.6 3.4-6.6M-3.3-3Q0-2 3.3-3'); });
      if (!far && cop) at(x0 + (ex - x0) * .42, y0 + (ey - y0) * .42, -an, () => { fill('#c9a94e', 'M-1.7-2H1.7V.4Q1.5 2 0 2.6Q-1.5 2-1.7.4Z'); fill('#1f2c4c', 'M-1.1-1.4H1.1V.3Q1 1.4 0 1.8Q-1 1.4-1.1.3Z'); if (L.stripes) line('#d8bd66', .6, 'M-1.5 4L0 3L1.5 4M-1.5 5.2L0 4.2L1.5 5.2'); });
      at(hx, hy, -b, () => { if (!bare) box('#0000003a', -2 * fat, -2.4, 4 * fat, 1.1); if (bare && cop && !far) { box('#15171b', -1.8, -2.8, 3.6, 1.1); dot('#c8ccd0', .8, -2.3, .7); } fill(h, 'M-1.5-1.6H1.4Q2.3-.4 1.9 1.4Q1.2 3-.4 2.9Q-1.9 2.2-1.8.4Z'); line('#0000004a', .4, 'M1.9.3L.4.6M1.7 1.4L.3 1.6'); fill(h, 'M1.2-1Q2.8-.4 2.7 1Q2 1.4 1.6.4Z'); if (me) { dot(pal.b, .2, .8, .6); dot(pal.a, -.8, 1.8, .4); } });
      hold?.(hx, hy, b);
    };
    const sw = mv ? Math.sin(ph) * (run ? .85 : .45) : Math.sin(T * 1.1) * .03, el = run ? 1.5 : .3, calling = a.kind === 'ped' && (a.st === 'call' || a.see > 0);

    // far side first
    if (L.dog) dog(g, seg, fill, dot, mv ? ph * 1.6 : 0, mv, T);
    if (a.lad) arm(2.5 + Math.sin(ph) * .3, .4, true); else arm(sw + .03, el, true, L.bag === 'case' || L.bag === 'lunch' ? null : undefined); drawLeg(legs[1], true);
    if (me) torso(() => { // backpack full of cans
      box('#aeb4b6', -11, -2.4, 2.8, 5); box(pal.a, -11, -.6, 2.8, 3); box('#f4f4f0', -10.2, -3.8, 1.2, 1.4); box('#aeb4b6', -8, -3, 2.8, 5); box(pal.b, -8, -1.2, 2.8, 3); box('#222', -7.2, -4.4, 1.2, 1.4);
      fill('#6e2c3c', 'M-3 0Q-11.6-.6-12.6 5Q-13.4 12-11.6 16.4Q-8 18-3 16.6Z'); fill('#0003', 'M-12.7 6Q-13.3 12-11.6 16.4Q-8 18-3 16.6V14Q-10 15-12.7 6Z'); fill('#83394a', 'M-12.2 8.2H-5.8V15Q-9 16-11.7 15Z'); line('#2c0f17', .6, 'M-12.4 4.6Q-8 6-3.4 4.6M-12.2 8.2H-5.8V15.2'); box('#d9b34a', -9.2, 4.8, .9, 1.9); line('#ffffff30', .6, 'M-11.6 2.6Q-9 .2-5 .3'); dot(pal.b, -8.6, 11.6, 1); line('#f2efe6', .5, 'M-10.6 13L-9.6 10.6L-8.6 12.8L-7.4 10.8');
    });
    drawLeg(legs[0], false);

    // body
    const long = L.kind === 'coat', sway = mv ? Math.sin(ph) * 1.6 : 0;
    if (long) { g.fillStyle = top; g.beginPath(); g.moveTo(-5.4, hip - 3); g.quadraticCurveTo(-6.8 - sway * .4, hip + 6, -7 - Math.abs(sway), hip + 13); g.lineTo(6.6 + Math.abs(sway), hip + 12.6); g.quadraticCurveTo(6 + sway * .3, hip + 5, 5.2, hip - 3); g.fill(); g.strokeStyle = '#0000004a'; g.lineWidth = .7; g.beginPath(); g.moveTo(3.2, hip); g.lineTo(3.4 + sway, hip + 12.4); g.moveTo(-3, hip + 2); g.lineTo(-3.8 - sway, hip + 12.4); g.stroke(); box('#0000002c', -7 - Math.abs(sway), hip + 11.6, 13.6 + 2 * Math.abs(sway), 1.2); }
    const BODY = L.kind === 'puffer' ? 'M-3.6-2Q1-3.6 4.6-1Q7.6 2 7 6Q8 9 7 12Q7.4 16 5.6 19.6H-5.8Q-7.4 16-6.8 12Q-7.8 9-6.8 5Q-6.6 0-3.6-2Z' : cop ? 'M-3.6-1.8Q1-3.2 4.6-.6Q6.9 5 6.2 11L5 19.4H-5L-5.6 11Q-6.4 3-3.6-1.8Z' : 'M-3.5-1.6Q1-3.2 4.4-.4Q6.4 6 5.2 14L5.1 20.6H-5.1L-5.2 14Q-6.4 6-3.5-1.6Z';
    torso(() => {
      fill(top, BODY); g.save(); g.clip(P2(BODY));
      if (cop) {
        if (L.vest) { fill('#171b24', 'M-4.6 1.6L-2.6-2H3L5.4 2Q7 7 6.4 14.6H-6.4Q-6.6 6-4.6 1.6Z'); line('#ffffff1e', .5, 'M-6 8.4H6.6M-6 11.4H6.6'); fill('#0d1016', 'M1 9.2H4.4V13.6H1ZM-3.6 9.2H-.4V13.6H-3.6Z'); line('#3c4454', .5, 'M1 10.4H4.4M-3.6 10.4H-.4'); }
        else { fill('#00000030', 'M1.4 6.4H4.8V10.2L3.1 10.8L1.4 10.2ZM1.4 6.4H4.8V7.6L3.1 8.2L1.4 7.6Z'); line('#0000004c', .6, 'M4.9 0Q6 8 4.4 17'); for (const y of [3, 6, 9, 12]) dot('#d8c27a', 5.2, y, .35); }
        if (L.jacket) { line('#0000005c', .8, 'M4.8 0Q5.8 8 4.6 17'); fill('#3a3128', 'M-4.6-2.6Q0-4 5-1.4L4.6 1.4Q0-.8-4.4.6Z'); line('#6b5c4a', .5, 'M-3-1.6L-2.4-.2M-.6-2L-.2-.8M1.8-1.8L2.2-.4'); } else { fill(shade(top, .7), 'M.4-2.4L4.6-1L3.4 2L1.6.4Z'); fill('#10131a', 'M3.6-.4L5 .2L5.4 8L4.2 8.4Z'); }
      } else if (me || L.kind === 'hoodie') {
        fill(shade(top, .8), 'M.2 11.6L4 11L5.6 16.6H-1.6Z'); line('#00000055', .6, 'M.2 11.6L4 11M.2 11.6L-1.6 16.6'); box(shade(top, .72), -6, 18.6, 12, 2.2); line('#0003', .4, 'M-4.4 18.8V20.6M-3 18.8V20.6M-1.6 18.8V20.6M-.2 18.8V20.6M1.2 18.8V20.6M2.6 18.8V20.6M4 18.8V20.6'); line('#f2efe6', .6, 'M2.4.4Q3.4 3 3 6M3.8.4Q4.8 2.6 4.6 5'); dot('#5c5c58', 3, 6.2, .4); dot('#5c5c58', 4.6, 5.2, .4);
        if (me) { fill(pal.b + 'b0', 'M-3.8 15.4L-2.4 14.6L-2 16L-3.2 16.6Z'); dot(pal.a, -.6, 9.6, .6); dot(pal.b, 3.6, 9, .5); }
      } else if (L.kind === 'puffer') { for (const y of [2.4, 5.8, 9.2, 12.6, 16]) { line('#0000005a', .8, `M-8 ${y}Q0 ${y + 1.8} 8 ${y}`); line('#ffffff26', .7, `M-8 ${y + 1.1}Q0 ${y + 2.9} 8 ${y + 1.1}`); } line('#1b1b1d', .7, 'M5.4-1Q6.6 8 5 20'); }
      else if (L.kind === 'suit') { fill('#e4e1d8', 'M1.6-3L4.6-1L5.8 7L3.6 9Z'); fill(L.accent, 'M3.4-.8L4.8-.2L5.4 7.6L4.4 8.8Z'); fill(shade(top, .8), 'M.6-2.6L2.6-.4L4.2 9.4L2 5.4Z'); line('#00000060', .6, 'M4 9.2L3.8 20'); dot('#111', 3.4, 11, .5); dot('#111', 3.3, 14, .5); fill('#d8d5cc', 'M-.6 4.4H1.4V5.2H-.6Z'); }
      else if (L.kind === 'coat') { fill(shade(top, .78), 'M.2-2.6L3.4 0L4.8 8L1.8 4.6Z'); line('#00000060', .6, 'M4.4 7L3.6 20'); for (const y of [9, 12, 17]) dot('#1a1512', 2.4, y, .55); box(shade(top, .6), -7, 14, 14, 2); box('#b99a55', 2.6, 13.8, 1.8, 2.4); }
      else if (L.kind === 'cardigan') { fill('#cfc8b6', 'M1.6-3L4.6-1L5.6 10L3.8 11.4Z'); line('#0004', .5, 'M1.4-2L3.8 11.4L3.6 20'); line('#ffffff1c', .5, 'M-4-1V20M-2-2V20M0-2V20M2 6V20'); for (const y of [12.6, 15, 17.4]) dot('#2a2018', 3, y, .5); }
      else if (L.kind === 'hivis') { fill('#d4e23a', 'M-3.8-2H3.6L5 18H-5.6Z'); box('#eceee4', -7, 6.4, 14, 1.8); box('#eceee4', -7, 12.4, 14, 1.8); fill('#eceee4', 'M-1.6-3H.2L.6 6.4H-1.4Z'); line('#e0762c', .5, 'M-7 6H7M-7 8.6H7M-7 12H7M-7 14.6H7'); line('#3a3f22', .6, 'M4.4-1L5 18'); }
      else if (L.kind === 'denim') { line('#e0b768', .4, 'M-5 3Q0 4.6 5.6 3M-1.6 4L-1 18M3.6 4L3.4 18'); fill(shade(top, .84), 'M.4 5H3.2V8.4L1.8 9.2L.4 8.4Z'); box(shade(top, .8), -7, 18.2, 14, 2.6); fill('#e8e4da', 'M3-1.6L4.8-.4L5.6 7L4.4 5Z'); fill(shade(top, .8), 'M-1-3L4-1.4L3.4 2L.6.4Z'); }
      else if (L.kind === 'scrubs') { fill(skin, 'M1.6-3L4.8-1L4 3.2Z'); line('#0005', .6, 'M1.6-2.4L4 3.4L5.2-.4'); fill(shade(top, .86), 'M.8 6H4V10H.8Z'); fill('#f0efe9', 'M3 10.6H5V13.4H3Z'); line('#d8d2c2', .5, 'M2-1.4L4 10.4'); box('#0002', -7, 19, 14, 2); }
      else if (L.kind === 'varsity') { box('#e8e2d2', -7, 18.4, 14, 2.4); box(top, -7, 19.2, 14, .7); line('#e8e2d2', .8, 'M4.4-1L4.6 18'); fill('#e8d9a0', 'M1 4H2.6V5.2H1.8V6.6H2.6V8H1Z'); for (const y of [3, 7, 11, 15]) dot('#f3efe4', 4.9, y, .45); }
      fill('#00000034', 'M-8-4H-3.4Q-5 8-3 22H-8Z'); fill('#00000018', 'M-3.6 1Q-4.6 9-3 22H-1.2Q-3 9-2 1Z'); line('#ffffff34', .7, L.kind === 'puffer' ? 'M4.4-1Q7.2 2 6.6 6' : 'M4.2-.4Q6 5 5 13'); line('#0000002c', .6, 'M-3.6 15Q-1 17 1.6 16M-3 17.4Q-1 18.6 1 18'); g.restore();
      if (cop) { // duty belt, badge and radio
        fill('#0c0e12', 'M-5.4 16.8H5.4V19.8H-5.4Z'); fill('#c9b06a', 'M3.4 17.2H5.3V19.4H3.4Z'); fill('#14171d', 'M-6.6 13.6H-3.6V18.4H-6.6Z'); line('#14171d', .7, 'M-6.2 13.6V9.4'); dot('#4fd07a', -4.6, 14.6, .45); fill('#1a1e26', 'M.6 17H2.8V20.6H.6Z'); line('#555c68', .4, 'M.6 18.2H2.8'); dot('#aeb4bc', -.8, 18.8, 1); dot('#0c0e12', -.8, 18.8, .55);
        fill('#0c0e12', 'M-3.2 18.4H.2L-.4 26.4H-2.6Z'); fill('#1f232c', 'M-3.6 16.2L-.6 16.6L-.8 19.2L-3 19Z'); line('#ffffff24', .5, 'M-2.6 20.6L-2.2 25.8');
        line('#0a0b0e', .7, 'M-4.6 13.6Q-5.4 6-1 3.4L.4 2.2'); fill('#14171d', 'M-.4.2H2V3.4H-.4Z'); line('#4a5160', .4, 'M0 1.2H1.6M0 2.2H1.6');
        fill('#e0c266', 'M2.9 3.4L4.1 4L5.2 3.4L5.3 5.6Q5 7.4 4 8Q2.9 7.2 2.8 5.6Z'); dot('#7d6526', 4.05, 5.5, .7); box('#e6e2d2', .2, 5.6, 2.2, .8);
      }
      if (L.bag === 'purse' || L.bag === 'tote') { line(L.bag === 'tote' ? '#cbbf9f' : '#2a1b14', .8, 'M1.6-2Q-4.4 6-5.4 13'); if (L.bag === 'tote') { fill('#cbbf9f', 'M-10 12H-2.4L-3 23H-9.6Z'); fill('#0002', 'M-10 12H-8L-7.8 23H-9.6Z'); line(L.accent, .9, 'M-7.4 16.4H-4.6M-7.2 18.6H-5'); } else { fill('#4a2a1e', 'M-9.4 13Q-6-1-9.4 13H-2.6L-2 19.6Q-6 21-10 19.6Z'); line('#d9b34a', .7, 'M-7.4 15.4H-4.8'); } }
      if (me) { line('#35131c', 1.7, 'M-1.8-2Q3.4 3 2.6 8Q.6 12-3.6 12.8'); line('#83394a', .6, 'M-1.4-1.8Q3.6 3 2.8 7.6'); box('#c8ccd0', 1.8, 6, 1.9, 1.3); }
    });

    // head
    const watch = a.st === 'idle' ? Math.sin(T * 1.7) * 1.1 : 0, hx = sx + 1.3 + lean * .25 + watch * .4, hy = sh - 7.6 + (mv ? Math.abs(Math.cos(ph)) * .4 : 0);
    limb(sx + .4, sh, hx - .5, hy + 2.4, 2.4, 2.1, dark);
    if (L.scarf) { seg(sx - 1.8, sh - 1.4, sx + 3.4, sh - .8, 2.2, 1.9, L.scarf); seg(sx + 3, sh, sx + 3.4, sh + 8, 1.6, 1.4, shade(L.scarf, .85)); }
    if (L.kind === 'hoodie') at(sx - 3.4, sh - 1.8, 0, () => { fill(shade(top, .8), 'M-2 2Q-3.4-2 0-3Q4-2.6 5.4.6Q2 2.6-2 2Z'); });
    at(hx, hy, run ? .06 : a.st === 'call' ? .1 : 0, () => {
      const shut = T * .31 % 1 < .025, loud = a.st === 'chase' || a.st === 'call', hair = L.hairC, H = L.hair;
      if (H === 'afro') { dot(hair, -1.3, -2.4, 6.4); dot(shade(hair, 1.35), -.6, -4.2, 4.4); dot(hair, -1.2, -2.6, 5.2); }
      if (H === 'long') fill(hair, 'M-1-6Q-6.4-5.6-6-.4Q-6.4 6-5.4 9.6Q-2 10.4-.4 8L.4 0Z');
      if (H === 'pony') { fill(hair, `M-4-4Q-8.4-4.6-${8.6 + (mv ? 1 : 0)} 1Q-8.4 5-7 6.6Q-6.4 1-3.6-1.4Z`); dot(L.accent || '#b8433f', -4.6, -2.8, 1); }
      if (H === 'bun') dot(hair, -5, cop ? 1.6 : -4.4, 2.4);
      if (H === 'locs') for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? hair : shade(hair, 1.5); g.lineWidth = 1.3; g.beginPath(); g.moveTo(-1 - i * .6, -4); g.quadraticCurveTo(-4.6 - i * .2, 0, -4.8 + i * .7, 6 + (i % 3)); g.stroke(); }
      const FACE = 'M-2.7 5Q-4.6 2.4-4.6-.8Q-4.4-5.8.2-5.9Q3.2-5.4 3.6-2.6L3.7-1.6L3.4-.7L5.1 1.3Q5 2 3.9 1.9L4.4 2.6L3.8 3L4.1 3.6L3.8 4.1Q4.2 5.4 3 5.9Q1 6.1-.8 4.6L-1.4 6.4Z';
      fill(skin, FACE); g.save(); g.clip(P2(FACE)); fill('#0000002e', 'M-6-7H-1.4Q-2.6 0-.6 3.4Q1 5 4 5.2V8H-6Z'); fill('#ffffff1c', 'M2-5Q4.4-3 3.4-.6L5.2 1.4L4 2L2.4.6Z'); if (skin[1] > 'b') fill('#c8503024', 'M.8 1.2Q3 .8 3 2.4Q1.4 3.4.4 2.4Z'); g.restore();
      if (!L.hood) { fill(dark, 'M-1.9-.9Q-.4-1.6-.2.3Q-.4 1.9-1.3 1.9Q-2.2 1-1.9-.9Z'); line(shade(skin, .55), .4, 'M-1.4-.3Q-.7-.4-.9.8'); }
      if (shut) line('#2a1a14', .5, 'M1.6-.5H3.1'); else { fill('#f4f0e8', 'M1.4-.4Q2.3-1.4 3.2-.7L3.1.1Q2.2.4 1.4-.4Z'); dot('#20130e', 2.7, -.5, .5); } line(me ? '#1d1613' : L.hairC, .7, loud ? 'M1.2-1.6L3.6-1.3' : 'M1.2-1.9Q2.4-2.5 3.6-1.8'); line(shade(skin, .6), .4, 'M4 1.9L3.4 1.6');
      if (!me) { if (loud) fill('#3a1512', 'M2.2 2.9L4.1 2.5L3.9 4Q2.8 4.2 2.2 2.9Z'); else line('#6e3329', .5, a.see > 0 ? 'M2.6 3.4L4 2.9' : 'M2.4 3L4 3'); }
      if (L.beard) fill(L.hairC, 'M-1.6 1Q-1.4 3.4.4 3.8L2 2.4L3.9 2.1L3.7 2.7L2.6 3.2L4 3.6Q4.4 5.8 3 6.2Q.4 6.4-1 4.6Z'); if (L.stache) fill(L.hairC, 'M2.2 2.1L4.2 1.8L4.5 2.7L2 3Z');
      if (['short', 'fade', 'long', 'pony', 'bun', 'locs'].includes(H)) { fill(hair, H === 'fade' ? 'M-4.4-1.8Q-5-6.4-.4-7Q3.6-6.8 3.8-3Q1-4.4-1.4-3.6Q-3.4-2.8-4.4-1.8Z' : 'M-4.4 1.6Q-6-5.8-.4-6.9Q4-6.6 3.8-2.8Q1.8-4-.2-3.4Q-1.4-2.4-1.8-.8L-2.6.6Z'); if (H === 'fade') fill(hair + '70', 'M-4.6-2Q-4.8.8-3.6 2L-1.8-1L-1.4-3.6Z'); line('#ffffff28', .5, 'M-3.6-3.6Q-2.2-6 1-6'); }
      if (H === 'hijab') { fill(L.accent, 'M3.4-3.8Q1.6-7.4-2-6.8Q-6.6-5-6 1Q-6 6-7 9Q0 11.6 5 8.4Q2 7 .8 5.4Q-1.4 2 .4-2.2Q1.6-4 3.4-3.8Z'); line('#0003', .6, 'M-2-5.6Q-4.6-1-2.6 5M-4.6 3Q-2 7 2.4 8'); }
      if (L.glasses) { line('#17181a', .6, 'M1.2-1.2H3.8V.7H1.2ZM1.2-.6L-1.4-.6'); fill('#cfe6ff38', 'M1.2-1.2H3.8V.7H1.2Z'); }
      if (L.phones) { line('#e8e4da', 1.1, 'M-1.2 0Q-3.6-7 .2-7.6'); dot('#26282c', -1.1, .3, 1.9); dot(L.accent, -1.1, .3, 1); }
      if (L.hat === 'beanie' || L.knit) { const c = cop ? '#1a2032' : L.accent; fill(c, 'M-4.8-1.8Q-5.6-8 0-8.2Q4.4-7.8 4.2-2.8Z'); fill(shade(c, .78), 'M-5.2-3L4.4-4.2L4.4-2L-5-.8Z'); line('#0003', .4, 'M-3.6-3.2V-1M-1.8-3.4V-1.2M0-3.6V-1.4M1.8-3.8V-1.6M3.4-4V-1.9'); if (cop) dot('#e0c266', 2.6, -5, .9); }
      else if (cop) { // peaked cap
        fill(shade(top, .62), 'M-5-3.4L4-4L4-2.2Q0-3-4.6-1.4Z'); if (L.check) for (let i = 0; i < 8; i++) box(i % 2 ? '#e8ecf2' : '#1c4f9c', -4.6 + i * 1.08, -3.5 - i * .07, 1.08, .8); for (let i = 0; L.check && i < 8; i++) box(i % 2 ? '#1c4f9c' : '#e8ecf2', -4.6 + i * 1.08, -2.7 - i * .07, 1.08, .8);
        fill(shade(top, L.check ? .5 : .8), 'M-5.2-3.3Q-7-6-5.8-7Q-1-9.2 4.6-8.2Q6.6-7 4.2-4Q0-4.4-5.2-3.3Z'); line('#ffffff2c', .6, 'M-5-6.8Q0-8.8 4.8-7.6'); line('#0006', .5, 'M-5.2-3.4Q0-4.6 4.2-4'); fill('#0a0c10', 'M2.2-3.3L4.2-3.4Q7.4-2.4 7.9-1Q5-2.2 2.4-1.9Z'); line('#ffffff50', .5, 'M4.4-2.9Q6.6-2.2 7.2-1.5'); fill('#e0c266', 'M2.4-7L3.6-6.6L4.6-7L4.4-5Q4-4.2 3.4-4Q2.5-4.6 2.4-7Z'); dot('#7d6526', 3.5, -5.6, .5);
      }
      if (L.hat === 'flat') { fill('#5b5246', 'M-5.2-2.2Q-5.8-7 0-7.4Q5.4-6.6 6.4-3Q3-3.8-.4-3.2Z'); line('#0003', .5, 'M-4-5L4-5.4M-3-3.2L-2-7M1-3.6L1.4-7'); }
      if (L.hat === 'cap') { fill(L.accent, 'M-4.8-2Q-5.4-7.8 0-7.9Q4-7.6 4-3.4Z'); fill(shade(L.accent, .7), 'M2-3.8Q7.6-4 8.4-2.2Q5-2.8 2.2-2.4Z'); line('#0003', .5, 'M-.4-7.8Q-1.6-5-.6-3'); dot(shade(L.accent, .7), -.2, -7.9, .6); }
      if (L.hat === 'hard') { fill('#e8b52e', 'M-5.2-2.6Q-5.4-8.6 0-8.8Q4.8-8.4 4.8-3.6L7.4-3Q3-2.4-5.6-1.8Z'); line('#0003', .6, 'M-1-8.6Q-1.8-6-1.4-3M1.6-8.4Q1.8-6 1.6-3.2'); line('#ffffff70', .6, 'M-3.6-5.6Q-2.6-7.4-.8-7.8'); }
      if (me) { // cap brim, paint mask and hood
        fill('#24262a', 'M1.4-3.6Q6.6-4.2 8-2.4Q5-2.8 1.8-2Z'); fill('#17191b', 'M-1.4.9L3.4.5L5.2 1.4Q6 3.6 4 5.6Q1.6 6.6-1 5Z'); line('#ffffff24', .5, 'M.4 2Q2.6 1.4 4.8 1.8M0 3.4Q2.4 3 5 3.4'); fill('#6a6f73', 'M2.6 2.4H5.6V5H2.6Z'); dot(pal.b, 4.2, 3.7, 1.3); line('#0008', .4, 'M3.3 3.2H5.1M3.3 3.7H5.1M3.3 4.2H5.1');
        fill(top, 'M3-4.4Q1.6-8.6-2.6-7.8Q-8-5.6-7 .6Q-6.6 5-6 7.4Q-1 9.4 2.8 7.4Q.6 6-.4 3.6Q-1.8-1.6 3-4.4Z'); fill('#0000002c', 'M-3-7.6Q-8-5.6-7 .6Q-6.6 5-6 7.4L-3 8Q-5.2 1-3-7.6Z'); line('#00000050', .6, 'M2.2-4.2Q-2.8-1.6-1.4 3.6Q-.6 6 1.8 7.2M-3.4-5Q-5.4-1-3.8 5M-5.4 5.6Q-3 7 0 7'); line('#ffffff30', .6, 'M2.4-5Q1-7.8-2-7.2');
      }
    });
    if (C.snow && a.lvl?.y <= 0) { const k = (T * .45) % 1; glow(hx + 7 + k * 8, hy + 2 - k * 4, 3 + k * 6, '#eef3f7', .5 * (1 - k)); } // breath in the cold

    // near arm, and whatever it's holding
    if (a.lad) arm(2.5 - Math.sin(ph) * .3, .4);
    else if (me && G.paint?.live) arm(1.9 + Math.sin(G.t * 5) * .22, .5, false, (X, Y) => { box('#8d9396', X - .6, Y - 7, 4, 8.4); box('#eef1f2', X + .4, Y - 7, 1, 8.4); box(pal.b, X - .6, Y - 4.8, 4, 4.4); box('#0003', X + 2.4, Y - 7, 1, 8.4); box('#5e6467', X - .2, Y - 8, 3.2, 1); box('#f4f4f0', X + .5, Y - 9.6, 1.9, 1.7); seg(X + .4, Y - 5, X + 1.4, Y - 9, .9, .8, '#24262a'); if (G.paint.down) { glow(X + 8, Y - 8, 10, pal.b, .8); glow(X + 4, Y - 8.6, 4, '#ffffff', .5); } });
    else if (calling) arm(1.1, 2.2, false, (X, Y) => { at(X + .6, Y - 1, .15, () => { box('#0f1114', -1, -4.6, 2, 6.4); box('#cfe6ff', -1.3, -4, .7, 5); }); glow(X + 1, Y - 3, 7, '#bfe0ff', .35); });
    else if (cop) arm(...reach(sx * .5 + 11, -36), false, (X, Y) => { box('#0d0f11', X - 3, Y - 1.2, 7.6, 2.5); box('#2b3036', X + 3.4, Y - 1.8, 2.4, 3.7); box('#fff6d8', X + 5.6, Y - 1.4, .7, 2.9); box('#ffffff30', X - 3, Y - .9, 6.4, .5); seg(X - .6, Y + .3, X + 1.4, Y + .5, 1, .9, skin); });
    else arm(-sw + .06, el, false, (X, Y) => { if (L.bag === 'case') { box('#1c120c', X - 1.4, Y + 1, 3, 1); box('#5a3a24', X - 6.4, Y + 2, 13, 8.6); box('#0003', X - 6.4, Y + 8.6, 13, 2); box('#d9b34a', X - 3.6, Y + 4, 1.4, 1.4); box('#d9b34a', X + 2.4, Y + 4, 1.4, 1.4); } if (L.bag === 'lunch') { box('#8d9396', X - 1.6, Y + 1, 3.4, 1); box('#a83a2c', X - 5, Y + 2, 10, 6.6); box('#ffffff60', X - 5, Y + 3.6, 10, .8); box('#0003', X - 5, Y + 7.2, 10, 1.4); } if (L.dog) { g.strokeStyle = '#b8433f'; g.lineWidth = .7; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + 5, Y + 14, 21, -10.5); g.stroke(); } });
    g.restore();
  }
  function dog(g, seg, fill, dot, ph, mv, T) { // someone has to walk the dog
    g.save(); g.translate(20, 0); g.fillStyle = '#00000060'; g.beginPath(); g.ellipse(0, 1, 9, 1.5, 0, 0, 7); g.fill(); const c = '#a9835a';
    for (const [x, o, far] of [[-4.4, 0, 1], [3.6, 2, 1], [-5.2, 3.1, 0], [3, 5, 0]]) { const s = mv ? Math.sin(ph + o) * 2.4 : 0; seg(x, -6, x + s * .5, -3, 1.3, .9, far ? '#6e5238' : c); seg(x + s * .5, -3, x + s, .6, .9, .9, far ? '#6e5238' : '#d8c4a4'); }
    seg(-5, -7.4, 3.6, -7.8, 3, 3.2, c); seg(-4, -6, 3, -6, 1.4, 1.6, '#d8c4a4'); g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-7, -8.6); g.quadraticCurveTo(-11, -11, -9.6 + Math.sin(T * 9) * 1.4, -14.6); g.stroke();
    seg(4, -8.6, 6, -12, 2.2, 2.2, c); seg(6, -12.8, 10, -11.8, 2.6, 1.3, c); fill('#6e5238', 'M4-14.6Q3.4-10.6 5-9.8Q7-10.6 6.4-14.8Z'); dot('#15100c', 11, -12.2, .8); dot('#15100c', 8, -13.3, .5); g.strokeStyle = '#b8433f'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(2.6, -10.8); g.lineTo(5.8, -8.6); g.stroke(); g.restore();
  }
  return { draw, look, LOOKS };
};
