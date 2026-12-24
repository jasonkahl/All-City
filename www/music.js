'use strict';
/* The soundtrack: original instrumentals, played live from the patterns below. No samples, no recordings, nothing to license.
   drums: 16 steps a bar, 1-9 = how hard. chords: semitones above the city's key, one per bar.
   bass: [step, interval from the chord root, length] over 2 bars. lead: [step, note, length] over 4 bars. */
const MUSIC = (() => {
  const m9 = [0, 3, 7, 10, 14], iv = [5, 8, 12, 15], VI = [8, 12, 15, 19], VII = [10, 14, 17, 21], v7 = [7, 10, 14, 17], ii = [2, 5, 8, 12], V9 = [7, 11, 14, 17, 20], III = [3, 7, 10, 14], IV = [5, 9, 12, 16];
  const TRACKS = {
    train: { name: 'Last Train Home', bpm: 89, swing: .57, kit: 'dusty', chords: [m9, VI, ii, V9], keys: 'ep', comp: ['8.....5...6.....', '8.....5.....4.6.'], kick: ['9.....7..89.....', '9..5..7...8..6..'], snare: ['....9.......9..2', '....9..2....9...'], hat: ['7.5.7.5.7.5.7.53', '7.5.7.537.5.7.5.'], bassV: 'upright', bass: [[0, 0, 5], [7, 0, 2], [10, 7, 3], [14, 10, 2], [16, 0, 5], [22, 12, 2], [26, 7, 3], [29, 5, 3]], leadV: 'horn', lead: [[4, 19, 3], [8, 17, 2], [10, 15, 5], [20, 12, 3], [24, 15, 6], [36, 17, 2], [38, 20, 4], [44, 17, 3], [52, 14, 3], [56, 11, 6]], pad: 1 },
    tunnel: { name: 'Tunnel Vision', bpm: 93, swing: .55, kit: 'dusty', chords: [[0, 7, 12, 15], [0, 7, 12, 15], [8, 12, 15, 20], [7, 11, 14, 19]], keys: 'piano', comp: ['8.6.7.6.8.6.7.6.', '8.6.7.6.8.6.7.6.'], arp: true, kick: ['9..7......9.....', '9..7..5...9..7..'], snare: ['....9.......9...', '....9.......9.23'], hat: ['6.6.6.6.6.6.6.6.', '6.6.6.636.6.6.6.'], bassV: 'round', bass: [[0, 0, 3], [3, 0, 3], [10, 0, 4], [16, 0, 3], [19, 0, 3], [26, 0, 2], [29, -2, 3]], leadV: 'strings', lead: [[0, 15, 12], [16, 14, 12], [32, 12, 12], [48, 11, 14]], pad: 0 },
    low: { name: 'Low and Slow', bpm: 94, swing: .52, kit: 'crisp', chords: [[0, 3, 7, 10], [0, 3, 7, 10], iv, [7, 10, 13, 17]], keys: 'organ', comp: ['..7...7...7...7.', '..7...7...7..67.'], kick: ['9......7..9.....', '9......7..9..6..'], snare: ['....9.......9...', '....9.......9...'], clap: true, hat: ['7.647.647.647.64', '7.647.647.647.66'], bassV: 'funk', bass: [[0, 0, 3], [3, 12, 1], [6, 10, 2], [8, 0, 2], [11, 3, 2], [14, 5, 2], [16, 0, 3], [19, 12, 1], [22, 10, 2], [25, 7, 2], [28, 5, 2], [30, 3, 2]], leadV: 'whine', lead: [[0, 24, 6], [6, 22, 2], [8, 19, 6], [16, 22, 4], [20, 24, 4], [24, 27, 7], [32, 29, 5], [38, 27, 2], [40, 24, 6], [48, 22, 4], [52, 19, 4], [56, 22, 7]], pad: 0 },
    harbor: { name: 'Harbor Haze', bpm: 86, swing: .56, kit: 'crisp', chords: [[5, 9, 12, 16, 19], [4, 7, 11, 14], [2, 5, 9, 12, 16], [0, 4, 7, 11, 14]], keys: 'ep', comp: ['8..5....6..5....', '8..5....6.....5.'], kick: ['9.....6...8.....', '9.....6...8..5..'], snare: ['....8.......8...', '....8.......8..2'], hat: ['6.4.6.4.6.4.6.44', '6.4.6.4.6.446.4.'], bassV: 'round', bass: [[0, 0, 6], [6, 7, 2], [10, 12, 4], [16, 0, 6], [23, 7, 2], [26, 0, 4], [30, 2, 2]], leadV: 'pluck', lead: [[2, 19, 3], [5, 21, 3], [8, 24, 5], [18, 23, 3], [22, 19, 6], [34, 17, 3], [37, 21, 3], [40, 19, 6], [50, 16, 3], [54, 14, 8]], pad: 1 },
    steel: { name: 'Cold Steel Soul', bpm: 88, swing: .61, kit: 'dusty', drag: .018, chords: [[8, 12, 15, 19, 22], VII, v7, m9], keys: 'vox', comp: ['9.....6.7.......', '8..6....7...5...'], kick: ['9..6...7..8.....', '9.....67...8..5.'], snare: ['....9.......9...', '....9.......9..3'], hat: ['6.6.6.6.6.6.6.6.', '6.6.6.646.6.6.6.'], bassV: 'round', bass: [[0, 0, 4], [5, 0, 2], [8, 7, 3], [13, 12, 2], [16, 0, 4], [22, 10, 2], [25, 7, 3], [30, -2, 2]], leadV: 'ep', lead: [[6, 27, 2], [8, 26, 2], [10, 22, 5], [22, 24, 2], [24, 22, 6], [38, 22, 2], [40, 19, 6], [52, 17, 2], [54, 19, 8]], pad: 1 },
    lake: { name: 'Lake Effect', bpm: 84, swing: .58, kit: 'dusty', chords: [m9, IV, m9, V9], keys: 'piano', comp: ['8.....6.........', '7..6......5.....'], kick: ['9......6..8.....', '9......6.68.....'], snare: ['....9..2....9...', '....9.......9.2.'], hat: ['7.5.7.5.7.5.7.5.', '7.5.7.5.7.537.5.'], bassV: 'upright', bass: [[0, 0, 4], [4, 3, 3], [8, 7, 4], [12, 10, 4], [16, 0, 4], [20, 4, 3], [24, 7, 4], [28, 9, 4]], leadV: 'horn', lead: [[0, 14, 4], [4, 15, 2], [6, 19, 8], [20, 21, 3], [24, 19, 7], [36, 15, 2], [38, 17, 2], [40, 14, 8], [52, 17, 3], [56, 14, 4], [60, 11, 4]], pad: 1 },
    kudzu: { name: 'Kudzu', bpm: 142, half: true, swing: .5, kit: 'trap', chords: [[0, 7, 12, 15], [0, 7, 12, 15], [8, 12, 15, 20], [7, 11, 14, 19]], keys: 'bell', comp: ['7..6..7...5..6..', '7..6..7...6.5...'], arp: true, kick: ['9.....6...8.....', '9..7......8..6..'], snare: ['........9.......', '........9.....2.'], clap: true, hat: ['7.6.7.6.7.6.7676', '7.6.76767.6.7.66'], roll: true, bassV: '808', bass: [[0, 0, 6], [6, 0, 3], [10, 0, 6], [16, 0, 9], [26, 0, 3], [29, 3, 3]], leadV: 'strings', lead: [[0, 12, 14], [16, 15, 14], [32, 12, 14], [48, 11, 14]], pad: 0 },
    candy: { name: 'Candy Paint', bpm: 66, swing: .55, kit: 'trap', dark: 1500, chords: [m9, III, VI, V9], keys: 'organ', comp: ['8.......6.......', '8.......6...5...'], kick: ['9..6....8.6.....', '9..6....8.....7.'], snare: ['....9.......9...', '....9.......9...'], clap: true, hat: ['7.6.7.667.6.7.6.', '7.667.6.7.6.7666'], bassV: '808', bass: [[0, 0, 5], [8, 0, 4], [14, -2, 2], [16, 0, 6], [24, 7, 4], [28, 5, 4]], leadV: 'whine', lead: [[0, 19, 8], [12, 17, 4], [16, 15, 10], [32, 12, 6], [40, 15, 6], [48, 14, 6], [56, 11, 7]], pad: 1 },
    mesa: { name: 'Mesa Dust', bpm: 79, swing: .59, kit: 'dusty', dark: 3200, chords: [VI, III, VII, m9], keys: 'pluck', comp: ['8.5.6.5.7.5.6.5.', '8.5.6.5.7.5.6.5.'], arp: true, kick: ['9.....5...8.....', '9.....5..68.....'], snare: ['....8.......8...', '....8.......8..2'], hat: ['5.4.5.4.5.4.5.4.', '5.4.5.4.5.435.4.'], bassV: 'round', bass: [[0, 0, 7], [10, 0, 4], [16, 0, 7], [26, 7, 4]], leadV: 'ep', lead: [[4, 22, 4], [8, 19, 6], [20, 17, 4], [24, 14, 6], [36, 17, 4], [40, 21, 6], [52, 19, 4], [56, 15, 7]], pad: 1 },
  };
  // the local sound first, then the rest of the crate
  const HOME = { Northeast: ['train', 'tunnel'], Midwest: ['steel', 'lake'], South: ['kudzu', 'steel'], Texas: ['candy', 'kudzu'], Mountain: ['mesa', 'train'], 'West Coast': ['low', 'harbor'] };
  const playlist = region => { const a = HOME[region] || []; return [...a, ...Object.keys(TRACKS).filter(k => !a.includes(k))]; };

  function band(ac, dest) {
    const sr = ac.sampleRate, rnd = Math.random, clip = Math.tanh;
    const buf = (sec, fn, ch = 1) => { const n = Math.floor(sec * sr), b = ac.createBuffer(ch, n, sr); for (let c = 0; c < ch; c++) { const d = b.getChannelData(c); fn(d, n); } return b; };
    const crush = d => { let h = 0; for (let i = 0; i < d.length; i++) { if (i % 2 === 0) h = Math.round(d[i] * 380) / 380; d[i] = h; } }; // old sampler grit
    const kickB = (f, body, dirt) => buf(.5, (d, n) => { let p = 0; for (let i = 0; i < n; i++) { const t = i / sr; p += (f + 120 * Math.exp(-t * 34)) / sr; d[i] = clip(dirt * Math.sin(p * 6.2832) * Math.exp(-t * body) + (rnd() - .5) * .9 * Math.exp(-t * 320)) * (1 - i / n); } if (dirt > 2) crush(d); });
    const snareB = (f, tail, body, grit) => buf(.4, (d, n) => { let l = 0, p = 0; for (let i = 0; i < n; i++) { const t = i / sr, w = rnd() * 2 - 1; l += (w - l) * .22; p += (f + 60 * Math.exp(-t * 50)) / sr; d[i] = clip(1.5 * ((w - l * .6) * .75 * Math.exp(-t * tail) + body * Math.sin(p * 6.2832) * Math.exp(-t * 20))) * (1 - i / n) * .9; } if (grit) crush(d); });
    const hatB = (dec, sec) => buf(sec, (d, n) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const w = rnd() * 2 - 1, h = w - a; a = w; const q = h - b; b = h; d[i] = q * .3 * Math.exp(-i / sr * dec) * (1 - i / n); } });
    const clapB = buf(.35, (d, n) => { let l = 0; for (let i = 0; i < n; i++) { const t = i / sr, w = rnd() * 2 - 1; l += (w - l) * .3; const e = [0, .011, .023].reduce((s, o) => s + (t >= o ? Math.exp(-(t - o) * 190) : 0), 0) * .6 + (t > .03 ? Math.exp(-(t - .03) * 17) * .7 : 0); d[i] = (w - l) * e * .8; } });
    const string = f => buf(2.4, (d, n) => { const N = Math.round(sr / f), r = Array.from({ length: N }, () => rnd() * 2 - 1); let y = 0; for (let i = 0; i < N; i++) { y += (r[i] - y) * .45; r[i] = y; } for (let i = 0, j = 0; i < n; i++) { const k = (j + 1) % N; d[i] = r[j] * (1 - i / n); r[j] = (r[j] * .5 + r[k] * .5) * .9965; j = k; } });
    const KIT = { dusty: { k: kickB(52, 8, 2.6), s: snareB(190, 15, .7, true), v: 1 }, crisp: { k: kickB(50, 9, 1.8), s: snareB(215, 20, .5, false), v: .95 }, trap: { k: kickB(48, 11, 2), s: snareB(230, 17, .4, false), v: .9 } };
    const hat = hatB(75, .09), open = hatB(11, .34), gtr = string(196), dbl = string(65.4);
    const crackle = buf(5, (d, n) => { let l = 0; for (let i = 0; i < n; i++) { l += ((rnd() * 2 - 1) - l) * .1; d[i] = l * .05; } for (let i = 0; i < 90; i++) { const a = Math.floor(rnd() * (n - 300)), v = (.1 + rnd() * rnd() * .8) * (rnd() < .5 ? -1 : 1); for (let j = 0; j < 60; j++) d[a + j] += v * Math.exp(-j / 7) * Math.cos(j * .9); } });
    const room = buf(1.5, (d, n) => { let l = 0; for (let i = 0; i < n; i++) { l += ((rnd() * 2 - 1) - l) * .5; d[i] = l * Math.exp(-i / sr * 4.2); } }, 2);
    // mixer: drums and music meet at a tone control, then a compressor glues them
    const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, filt = (type, f, q, to) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b; };
    const out = gain(1, dest), comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3.5; comp.attack.value = .006; comp.release.value = .16; comp.connect(out);
    const toneF = filt('lowpass', 12000, .4, comp), drums = gain(.82, toneF), music = gain(1.3, toneF), tape = ac.createDelay(.05), dark = filt('lowpass', 9000, .3, tape), low = gain(.46, toneF), rev = ac.createConvolver(); rev.buffer = room; rev.connect(gain(.55, toneF)); const wet = gain(1, rev), snv = gain(.16, wet), hall = gain(.22, wet); dark.connect(hall); tape.connect(music); tape.delayTime.value = .012; const wob = ac.createOscillator(); wob.frequency.value = .55; wob.connect(gain(.0007, tape.delayTime)); wob.start(); // tape wobble
    const echo = ac.createDelay(1.2), fb = gain(.34), eg = gain(.26, dark); echo.connect(eg); echo.connect(fb); fb.connect(echo);
    const trem = gain(1, dark), tl = ac.createOscillator(); tl.frequency.value = 4.6; tl.connect(gain(.13, trem.gain)); tl.start();
    const cr = ac.createBufferSource(); cr.buffer = crackle; cr.loop = true; const crG = gain(.16, toneF); cr.connect(crG); cr.start();
    const shaper = ac.createWaveShaper(); shaper.curve = Float32Array.from({ length: 513 }, (_, i) => clip((i / 256 - 1) * 2.6) * .8); shaper.connect(low);

    const hit = (b, t, v, to, rate = 1, pan = 0) => { const s = ac.createBufferSource(), g = gain(v); s.buffer = b; s.playbackRate.value = rate; if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; s.connect(g).connect(p).connect(to); } else s.connect(g).connect(to); s.start(t); return g; };
    const env = (t, a, v, d, end, to) => { const g = gain(0, to); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(Math.max(.0008, v * d), t + end); g.gain.linearRampToValueAtTime(0, t + end + .06); return g; };
    const osc = (type, f, t, e, to, det = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(e + .08); return o; };
    const fm = (f, ratio, depth, dec, t, e, to) => { const c = osc('sine', f, t, e, to), m = ac.createOscillator(), g = gain(0, c.frequency); m.frequency.value = f * ratio; g.gain.setValueAtTime(f * depth, t); g.gain.exponentialRampToValueAtTime(f * depth * .04 + .01, t + dec); m.connect(g); m.start(t); m.stop(e + .08); };
    const V = { // instruments: (frequency, time, length, loudness)
      ep: (f, t, d, v) => { const e = t + d + .25, g = env(t, .006, v * .2, .12, d + .25, trem); fm(f, 1, 1.5, .35, t, e, g); fm(f, 7, .3, .06, t, e, gain(.35, g)); },
      piano: (f, t, d, v) => { const e = t + .9, l = filt('lowpass', 900 + v * 1900, .3, env(t, .003, v * .24, .02, .9, dark)); osc('triangle', f, t, e, l); osc('sawtooth', f * 2.003, t, e, gain(.16, l)); osc('sine', f * .5, t, e, gain(.3, l)); },
      organ: (f, t, d, v) => { const e = t + d, g = env(t, .012, v * .1, .8, d, trem); [1, 2, 3].forEach((h, i) => osc('sine', f * h, t, e, gain([1, .6, .3][i], g))); },
      bell: (f, t, d, v) => { const e = t + 1.5, g = env(t, .003, v * .14, .01, 1.5, dark); g.connect(gain(.5, echo)); fm(f * 2, 3.5, .9, .5, t, e, g); },
      pluck: (f, t, d, v) => hit(gtr, t, v * .5, dark, f / 196),
      vox: (f, t, d, v) => { const e = t + d + .1, g = env(t, .035, v * .34, .55, d + .1, dark), src = gain(1); g.connect(gain(.3, echo)); osc('sawtooth', f * 2, t, e, src, 6); osc('sawtooth', f * 2, t, e, src, -7); for (const [c, q, a] of [[620, 5, 1], [1150, 7, .7]]) { const b = filt('bandpass', c * .85, q, gain(a, g)); b.frequency.setValueAtTime(c * .85, t); b.frequency.linearRampToValueAtTime(c * 1.08, t + d * .5); src.connect(b); } },
      strings: (f, t, d, v) => { const e = t + d + .3, g = env(t, .22, v * .075, .8, d + .3, filt('lowpass', 1500, .4, dark)); for (const c of [-9, 0, 8]) osc('sawtooth', f, t, e, g, c); },
      horn: (f, t, d, v) => { const e = t + d + .1, l = filt('lowpass', 500, 1.2, env(t, .03, v * .15, .6, d + .1, dark)); l.connect(gain(.12, echo)); l.frequency.setValueAtTime(420, t); l.frequency.linearRampToValueAtTime(1900, t + .07); l.frequency.linearRampToValueAtTime(900, t + d); osc('sawtooth', f, t, e, l, -6); osc('sawtooth', f, t, e, l, 7); osc('square', f * .5, t, e, gain(.25, l)); },
      whine: (f, t, d, v) => { const e = t + d + .05, g = env(t, .02, v * .075, .85, d + .05, dark), l = filt('lowpass', 3400, 2, g), o = osc('sawtooth', whineAt || f, t, e, l), s = osc('sine', whineAt || f, t, e, gain(1.1, g)); g.connect(gain(.4, echo)); const vib = ac.createOscillator(), vg = gain(0); vib.frequency.value = 5.4; vg.gain.setValueAtTime(0, t + .12); vg.gain.linearRampToValueAtTime(16, t + .35); vib.connect(vg); for (const q of [o, s]) { q.frequency.exponentialRampToValueAtTime(f, t + .07); vg.connect(q.detune); } vib.start(t); vib.stop(e + .1); whineAt = f; },
    };
    const B = { // basses; each carries some midrange so a phone speaker can still say it
      upright: (f, t, d, v) => { const g = hit(dbl, t, v * 1.15, low, f / 65.4); g.gain.setValueAtTime(v * 1.15, t + d * .85); g.gain.linearRampToValueAtTime(0, t + d + .06); osc('sine', f, t, t + d, env(t, .008, v * .45, .4, d, low)); },
      round: (f, t, d, v) => { const g = env(t, .008, v * .62, .5, d, low); osc('sine', f, t, t + d, g); osc('triangle', f * 2, t, t + d, gain(.2, g)); },
      funk: (f, t, d, v) => { const l = filt('lowpass', 300, 5, env(t, .005, v * .42, .6, d, low)); l.frequency.setValueAtTime(1300, t); l.frequency.exponentialRampToValueAtTime(260, t + .16); osc('sawtooth', f, t, t + d, l); osc('square', f * 1.004, t, t + d, gain(.5, l)); },
      '808': (f, t, d, v) => { const o = osc('sine', f * 1.9, t, t + d + .25, env(t, .004, v * .75, .3, d + .25, shaper)); o.frequency.exponentialRampToValueAtTime(f, t + .05); },
    };
    let whineAt = 0;
    const api = {
      out, heat: 0, key: null, step: 0, next: 0, root: 49,
      tone(f) { toneF.frequency.setTargetAtTime(f, ac.currentTime, .25); },
      load(key, root, at) { const T = TRACKS[key]; api.key = key; api.step = 0; api.next = at; api.root = root; whineAt = 0; dark.frequency.setValueAtTime(T.dark || 7000, at); const s = 60 / T.bpm / 4; echo.delayTime.setValueAtTime(s * 3 * (T.half ? 2 : 1), at); crG.gain.setValueAtTime(T.kit === 'dusty' ? .2 : .07, at); },
      // plays one sixteenth note; true when the 32-bar tune is over
      tick() {
        const T = TRACKS[api.key], s = api.step, k = s % 16, bar = Math.floor(s / 16), odd = bar % 2, d = 60 / T.bpm / 4, t = api.next + rnd() * .004, K = KIT[T.kit], vel = (p, i) => (p[i] === '.' ? 0 : +p[i] / 9), hz = n => api.root * 2 ** (n / 12);
        const beatOn = bar >= 2 && bar !== 16 && !(bar === 31 && k >= 8), bassOn = bar >= 2 && bar !== 16 && bar !== 17 && !(bar === 31 && k >= 8), leadOn = bar >= 8 && bar < 16 || bar >= 22, padOn = bar >= 12 && bar !== 16, fill = bar % 8 === 7 && k >= 12 && bar !== 31, ch = T.chords[bar % 4], late = T.drag || 0;
        if (beatOn) {
          let v = vel(T.kick[odd], k); if (v && !(fill && k > 12)) { hit(K.k, t, v * .8 * K.v, drums); for (const [g, a] of [[music, 1.3], [low, .46]]) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(a * .62, t); g.gain.linearRampToValueAtTime(a, t + .15); } }
          v = vel(T.snare[odd], k); if (v) { const q = hit(K.s, t + late, v * .85, drums); q.connect(snv); if (T.clap && v > .6) hit(clapB, t + late + .004, .5, drums).connect(snv); }
          if (fill && k > 12) hit(K.s, t, .25 + (k - 12) * .14, drums, 1 + (k - 13) * .06);
        }
        if (bar >= 1 && !(bar === 31 && k >= 8)) {
          const v = vel(T.hat[odd], k); if (v) hit(hat, t, v * .85 * (.85 + rnd() * .3), drums, .95 + rnd() * .1, .18);
          if (k === 14 && bar % 4 === 1 || k === 0 && bar % 8 === 0 && bar) hit(open, t, .5, drums, 1, .18);
          if (T.roll && bar % 4 === 3 && k >= 12) for (let i = 1; i < 3; i++) hit(hat, t + d * i / 3, .2 + i * .06, drums, 1 + (k - 12) * .05, -.2);
        }
        const cv = vel(T.comp[odd], k); // chords, or broken up one note at a time
        if (cv) { if (T.arp) { const n = [0, 2, 1, 3, 2, 1, 3, 2][Math.floor(k / 2)] % ch.length; V[T.keys](hz(24 + ch[n]), t, d * 2.5, cv); if (k === 0) V[T.keys](hz(12 + ch[0]), t, d * 6, cv * .9); } else { let len = 1; while (k + len < 16 && T.comp[odd][k + len] === '.') len++; ch.forEach((n, i) => V[T.keys](hz(24 + (n > 17 ? n - 12 : n)), t + i * .007, d * Math.min(len, 9) * .92, cv * .85)); } }
        if (padOn && T.pad && k === 0) ch.slice(0, 3).forEach(n => V.strings(hz(24 + n), t, d * 15, .55));
        if (bassOn) for (const [a, n, l] of T.bass) if (a === s % 32) { let q = ch[0] + n; if (q > 14) q -= 12; B[T.bassV](hz(q), t, d * l * .94, .8); }
        if (leadOn) for (const [a, n, l] of T.lead) if (a === s % 64) V[T.leadV](hz((T.leadV === 'whine' ? 24 : T.leadV === 'horn' ? 12 : 24) + n), t, d * l * .95, .85);
        if (api.heat > 1 && beatOn) { hit(hat, t, k % 4 === 2 ? .3 : .16, drums, 1.4, -.3); if (k % 2 === 0) V.strings(hz(12 + (k % 8 === 6 ? 1 : 0)), t, d * .7, 1.1); } // they saw you
        if (bar % 8 === 7 && k === 8 && T.kit === 'dusty') [0, .13, .22].forEach((o, i) => { const b = filt('bandpass', 700, 3, gain(.5, drums)); b.frequency.setValueAtTime(i % 2 ? 2600 : 700, t + o); b.frequency.exponentialRampToValueAtTime(i % 2 ? 600 : 2800, t + o + .1); const n = hit(crackle, t + o, 0, b, 3); n.gain.setValueAtTime(2.2, t + o); n.gain.linearRampToValueAtTime(0, t + o + .11); osc('sawtooth', i % 2 ? 420 : 160, t + o, t + o + .06, env(t + o, .005, .35, .4, .08, b)).frequency.exponentialRampToValueAtTime(i % 2 ? 150 : 480, t + o + .1); }); // scratch
        api.next += d * 2 * (k % 2 ? 1 - T.swing : T.swing); api.step++; return api.step >= 512;
      },
    };
    return api;
  }
  return { TRACKS, HOME, playlist, band };
})();
