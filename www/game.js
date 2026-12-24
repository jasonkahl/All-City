'use strict';
{
/* ───────── helpers ───────── */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = n => Math.round(n).toLocaleString('en-US');
const buzz = k => { try { window.webkit.messageHandlers.haptic.postMessage(k); } catch { try { navigator.vibrate?.(k === 'heavy' ? 60 : 12); } catch {} } };

/* ───────── data ───────── */
const CITIES = {
  nyc: { name: 'New York', cops: 1, sky: ['#04191a', '#1f5a50'], far: '#0e3a37', mid: '#0a2b2a', card: '#176155', bass: 49,
    walls: ['#6b3a30', '#7a4a38', '#54423c', '#83604a'], districts: ['The Bronx', 'Queens', 'Manhattan', 'Brooklyn', 'Staten Island'],
    transit: ['el', 'subway', 'subway', 'el', 'freight'], signs: ['Bodega', 'Pizza', 'Laundromat', 'Bagels', 'Check cashing', 'Records'] },
  la: { name: 'Los Angeles', cops: 1.05, sky: ['#2a0d24', '#b8503f'], far: '#6b2a37', mid: '#43192b', card: '#a8432f', bass: 46,
    walls: ['#b98a63', '#a4705a', '#8d7f6c', '#c79c74'], districts: ['Venice', 'Hollywood', 'Downtown', 'Boyle Heights', 'Compton'],
    transit: ['freight', 'subway', 'freight', 'el', 'freight'], signs: ['Tacos', 'Liquor', 'Surf shop', 'Donuts', 'Motel', 'Auto body'] },
  chi: { name: 'Chicago', cops: 1.1, sky: ['#1d1109', '#8a4a1c'], far: '#54301a', mid: '#362011', card: '#8a4a1c', bass: 44,
    walls: ['#7d4632', '#5f4338', '#6d5a48', '#8b5a3c'], districts: ['Uptown', 'Wicker Park', 'The Loop', 'Pilsen', 'Bronzeville'],
    transit: ['el', 'el', 'subway', 'el', 'freight'], signs: ['Hot dogs', 'Tavern', 'Blues club', 'Panadería', 'Pawn', 'Deep dish'] },
  msp: { name: 'Minneapolis', cops: 1, snow: true, sky: ['#0b1830', '#4f7f9c'], far: '#2f5672', mid: '#1c3a52', card: '#2d6484', bass: 47,
    walls: ['#86604c', '#6c6a68', '#94785c', '#5a5350'], districts: ['Northeast', 'North Loop', 'Downtown', 'Cedar-Riverside', 'Uptown'],
    transit: ['freight', 'freight', 'el', 'subway', 'freight'], signs: ['Bait shop', 'Juicy burgers', 'Bowling', 'Coffee', 'Records', 'Hotdish'] },
};
for (const [id, region] of [['nyc', 'Northeast'], ['la', 'West Coast'], ['chi', 'Midwest'], ['msp', 'Midwest']]) CITIES[id].region = region;
CITIES.la.palm = CITIES.la.stucco = CITIES.chi.rain = CITIES.nyc.tank = true;
Object.assign(CITIES, METROS.cities); Object.assign(LANDMARKS, METROS.marks);
const REGIONS = ['Northeast', 'Midwest', 'South', 'Texas', 'Mountain', 'West Coast'], ALL = Object.keys(CITIES), inRegion = q => ALL.filter(c => CITIES[c].region === q);
const NEED = 4, NEED_TRAIN = 3, NEED_COP = 2;
const STYLES = {
  tag: { name: 'Tag', base: 100, cans: 1, unlock: 0, layers: ['ink'] },
  throw: { name: 'Throw-up', base: 320, cans: 2, unlock: 0, layers: ['fill', 'outline'] },
  piece: { name: 'Piece', base: 950, cans: 3, unlock: 2500, layers: ['fill', 'outline', 'depth', 'shine'] },
  wild: { name: 'Wildstyle', base: 2200, cans: 4, unlock: 12000, layers: ['cloud', 'fill', 'outline', 'depth', 'shine'] },
};
const ORDER = Object.keys(STYLES);
const STEP = {
  ink: ['One-liner', 'Trace your letters without letting them drip.'],
  cloud: ['Background', 'Fat cap. Sweep a cloud behind the letters.'],
  fill: ['Fill-in', 'Fat cap. Sweep over every letter.'],
  outline: ['Outline', 'Follow the letters. Clean lines score more.'],
  depth: ['3D', 'Trace again to drop the block shadow.'],
  shine: ['Shine', 'Tap each star to pop the highlights.'],
};
const PALS = [
  { n: 'Pink over teal', a: '#ff9ac2', b: '#f0206c', o: '#160910', d: '#0d6b70', c: '#fff0a8', k: '#8fe3d6', e: '#ffd23f' },
  { n: 'Chrome', a: '#ffffff', b: '#8e9da3', o: '#0c0f12', d: '#c42121', c: '#dff4ff', k: '#e8402c', e: '#54c8ff' },
  { n: 'Fire', a: '#ffe14a', b: '#f23b16', o: '#24060a', d: '#5b1230', c: '#fff', k: '#2b8fc4', e: '#5ff0e0' },
  { n: 'Lime', a: '#e9ff70', b: '#22a852', o: '#06180f', d: '#6a2a8c', c: '#fff', k: '#f39ad0', e: '#ff5aa8' },
  { n: 'Ocean', a: '#a8f3ff', b: '#1566d6', o: '#050d26', d: '#ef6a1f', c: '#fff', k: '#ffd98a', e: '#ff4fa0' },
];
const SPOTS = { wall: ['Brick wall', 1, 4], roof: ['Rooftop', 1.5, 4], board: ['Billboard', 2, 4], subway: ['Subway car', 2.2, 4], el: ['Elevated train', 2.4, 4], freight: ['Freight car', 1.8, 4], cop: ['Cop car', 3.5, 2], mark: ['Landmark', 3, 4] };
const isTrain = t => t === 'subway' || t === 'el' || t === 'freight';

/* ───────── save ───────── */
const KEY = 'allcity-v1';
let S = { name: 'KILO', pal: 0, rep: 0, carry: 0, snd: true, music: true, seen: false, crown: {}, pieces: {} };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
if (S.carry) { S.rep += S.carry; S.carry = 0; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const done = c => S.pieces[c] || (S.pieces[c] = {});
const progress = c => {
  const ps = Object.values(done(c)), d = [0, 0, 0, 0, 0];
  ps.forEach(p => d[p.d]++);
  const train = ps.filter(p => isTrain(p.t)).length, cop = ps.filter(p => p.t === 'cop').length;
  return { d, train, cop, mark: ps.filter(p => p.t === 'mark').length, all: d.every(n => n >= NEED) && train >= NEED_TRAIN && cop >= NEED_COP };
};

/* ───────── lettering engine ─────────
   GLYPH is a plain alphabet used only to score how much line a name takes.
   BARS and HAND are the real letterforms: x,y[,width] points on a 4 by 6 grid, c = curve through, no c = hard corner. */
const GLYPH = {
  A: '0,6 2,0 4,6|.8,4 3.2,4', B: '0,6 0,0 2.6,0 3.6,1.4 2.6,2.8 0,2.8|2.6,2.8 4,4.4 2.8,6 0,6', C: '4,1 2.6,0 1,.3 0,2 0,4 1,5.7 2.6,6 4,5',
  D: '0,0 0,6 2.2,6 4,4.2 4,1.8 2.2,0 0,0', E: '4,0 0,0 0,6 4,6|0,3 3,3', F: '4,0 0,0 0,6|0,3 3,3', G: '4,1 2.6,0 1,.3 0,2 0,4 1,5.7 2.6,6 4,5 4,3.4 2.4,3.4',
  H: '0,0 0,6|4,0 4,6|0,3 4,3', I: '2,0 2,6|.8,0 3.2,0|.8,6 3.2,6', J: '4,0 4,4.4 3,6 1,6 0,4.6', K: '0,0 0,6|4,0 0,3.4 4,6', L: '0,0 0,6 4,6', M: '0,6 0,0 2,3.4 4,0 4,6',
  N: '0,6 0,0 4,6 4,0', O: '2,0 .4,.8 0,3 .4,5.2 2,6 3.6,5.2 4,3 3.6,.8 2,0', P: '0,6 0,0 2.8,0 4,1.6 2.8,3.4 0,3.4', Q: '2,0 .4,.8 0,3 .4,5.2 2,6 3.6,5.2 4,3 3.6,.8 2,0|2.4,4.2 4.4,6.4',
  R: '0,6 0,0 2.8,0 4,1.6 2.8,3.4 0,3.4|1.8,3.4 4,6', S: '4,.8 2.6,0 1,0 0,1.4 1,2.8 3,3.2 4,4.6 3,6 1.2,6 0,5.2', T: '0,0 4,0|2,0 2,6', U: '0,0 0,4.4 1.2,6 2.8,6 4,4.4 4,0',
  V: '0,0 2,6 4,0', W: '0,0 1,6 2,2.6 3,6 4,0', X: '0,0 4,6|4,0 0,6', Y: '0,0 2,3 4,0|2,3 2,6', Z: '0,0 4,0 0,6 4,6',
  0: '2,0 .4,.8 0,3 .4,5.2 2,6 3.6,5.2 4,3 3.6,.8 2,0|3,1.6 1,4.4', 1: '.8,1.2 2,0 2,6|.6,6 3.4,6', 2: '0,1.2 1.2,0 3,0 4,1.6 0,6 4,6', 3: '0,0 4,0 1.8,2.6 4,4.2 2.8,6 0,5.4',
  4: '3,6 3,0 0,4 4,4', 5: '4,0 .4,0 0,2.8 2.8,2.6 4,4.2 2.8,6 0,5.6', 6: '3.6,0 1,1.6 0,4 1.2,6 3,6 4,4.4 2.8,3 .4,3.4', 7: '0,0 4,0 1.4,6', 8: '2,2.8 .4,1.4 2,0 3.6,1.4 2,2.8 0,4.4 2,6 4,4.4 2,2.8', 9: '3.8,2.6 1.2,3 0,1.6 1.2,0 3,0 4,2 3,6 1,6',
};
const LET = {};
for (const k in GLYPH) LET[k] = GLYPH[k].split('|').map(s => s.split(' ').map(p => p.split(',').map(Number)));
const BARS = {
  A: '-.4,6.3,1.3 1,2,1 1.8,-.3,.85c 2.8,-.3,.95c 3.3,2,1.15c 4.4,6.3,1.5|.7,4.2,.7 3.9,3.9,.7', B: '.2,6.3,1 .4,0,1.35|-.5,.1,.85 2.7,-.2,.95c 4,1.3,1.2c 2.6,2.8,.75c .8,2.9,.7|2.2,2.8,.75 4.4,4.2,1.4c 3,6.2,1c -.5,6.1,.9', C: '4.2,1.7,1.4 3.4,-.1,.95c 1.2,-.2,.9c -.1,2.6,1.45c .9,5.9,1.15c 3,6.2,.9c 4.6,4.7,1.35', D: '.3,6,.9 .5,0,1.4|-.5,0,.85 2.6,-.1,.95c 4.4,2.4,1.45c 3.4,5.4,1.15c 1.6,6.1,.85c -.5,6.2,.95',
  E: '4.3,.3,1.25 2.4,-.3,.85c .4,1.3,1.25c .1,4.4,1.4c 1.6,6.2,.95c 4.6,5.7,1.4|.4,3,.7 3.7,2.7,1.2', F: '4.6,-.3,1.3 2.2,0,.85c -.5,.2,.95|.6,.1,1.15 .5,3,1.15 -.1,6.6,1.55|.5,3.1,.7 3.6,2.7,1.2', G: '4.2,1.4,1.3 2.9,-.3,.9c .9,.1,1c -.1,3,1.45c 1,5.9,1.15c 3.2,6.1,1c 4.2,4.7,1.15c 4.1,3.3,1 2,3.5,.95', H: '0,-.4,1.35 .5,3,.95 -.2,6.5,1.5|4.1,-.4,1.3 3.6,3,.95 4.4,6.5,1.55|.4,3.3,.7 3.8,2.8,.7',
  I: '2,0,1.3 1.9,6,1.4|.3,0,.9 3.7,-.2,1|.1,6.2,1 3.8,6,1.1', J: '1,.1,.95 4.6,-.2,1|3.2,0,1.2 3.4,3.6,1.25c 2.6,6,1.15c .8,6.1,1c -.4,4,1.45', K: '0,-.4,1.4 .5,3,1 -.1,6.5,1.5|4.4,-.5,1.4 2.7,1.7,.9c .8,3.3,.75|1.6,2.8,.75 3,4,1.05c 4.9,6.5,1.65', L: '.2,-.5,1.5 .5,3.2,1.1c .5,5.7,1 2.6,6,.85c 4.6,5.4,1.5',
  M: '-.4,6.5,1.5 .5,0,1.05 1.9,3.8,1.05 3.5,-.1,1.05 4.5,6.5,1.55', N: '-.2,6.5,1.5 .3,0,1.1 3.6,6.1,1.1 4.1,-.6,1.5', O: '2,-.3,.9c .1,.9,1.2c -.1,4,1.45c 1.6,6.3,.95c 3.9,5.2,1.2c 4.2,2,1.45c 2,-.3,.9', P: '0,6.6,1.55 .5,0,1.15|-.5,.1,.85 2.9,-.2,.95c 4.4,1.6,1.4c 2.9,3.5,.95c .8,3.5,.7',
  Q: '2,-.3,.9c .1,.9,1.2c -.1,4,1.45c 1.6,6.3,.95c 3.9,5.2,1.2c 4.2,2,1.45c 2,-.3,.9|2.2,4,.75 3.4,5.2,1c 5,6.7,1.55', R: '0,6.5,1.5 .5,0,1.15|-.5,.1,.85 2.9,-.2,.95c 4.2,1.5,1.35c 2.8,3.2,.9c .8,3.3,.7|1.8,3.2,.8 3.2,4.2,1.1c 5,6.6,1.7', S: '4.4,1.2,1.4 3.1,-.3,.95c .8,-.1,1.05c .1,1.6,1.25c 1.6,2.9,1.1c 3.9,3.8,1.25c 3.8,5.6,1.15c 1.8,6.3,.95c -.4,4.9,1.45', T: '-.6,.7,1.4 1,-.1,.9c 4.7,-.2,1.3|2.1,0,1.05 2.1,3.5,1.1c 1.6,6.7,1.65',
  U: '-.1,-.5,1.5 .1,3.6,1.2c .9,5.9,1.05c 2.6,6.1,.95c 3.9,4.4,1.15c 4.1,-.4,1.4', V: '-.4,-.4,1.55 1,3.4,1.1c 1.9,6.4,.95 3,3,1.05c 4.6,-.6,1.45', W: '-.4,-.4,1.5 .9,6.1,1.05 2,2.2,1 3.2,6.1,1.05 4.6,-.6,1.5', X: '-.2,-.4,1.5 1.9,2.9,.85c 4.6,6.5,1.65|4.4,-.5,1.35 2.1,3,.85c -.5,6.4,1.5',
  Y: '-.4,-.5,1.5 .5,2.2,1.1c 2.1,3.4,.85|4.5,-.6,1.5 3.3,2.2,1.05c 2.1,4,1.05c 1.5,6.7,1.6', Z: '-.3,.6,1.4 1.2,-.1,.9c 3.9,-.1,.9 .3,5.9,1 2.4,6.1,.9c 4.7,5.5,1.45',
  0: '2,-.3,.9c .3,1,1.2c .1,4,1.35c 1.6,6.3,.95c 3.7,5.2,1.2c 4,2,1.35c 2,-.3,.9|3,1.8,.5 1.2,4.4,.5', 1: '.3,1.6,1.2 2.2,-.2,1.1 2,6,1.4|.1,6.2,1 3.9,6,1.1', 2: '-.1,1.7,1.45 .9,0,1c 3,-.2,1c 4.1,1.5,1.3c 2.7,3.6,1c .2,5.9,.95 4.6,5.7,1.45', 3: '-.2,.4,1.35 3.6,0,.9 2,2.6,.8 3.6,3.1,1.1c 4.2,4.8,1.35c 2.4,6.3,1c -.3,5.1,1.45',
  4: '3,6.6,1.6 3.1,-.2,1.05 -.2,4.2,.95 4.7,4,1.2', 5: '4.4,-.2,1.35 .6,0,.9 .3,2.8,1 2.8,2.4,.95c 4.3,4.1,1.4c 2.8,6.2,1c -.4,5.2,1.45', 6: '4.2,.4,1.4 2,-.2,.95c .1,2.2,1.35c .3,5,1.25c 2.1,6.2,1c 4.1,4.8,1.25c 3,3.1,.95c .4,3.6,.75', 7: '-.4,.6,1.45 1,-.1,.9c 4.2,0,.95 2.4,3.2,1.05c 1.3,6.6,1.65',
  8: '2,2.8,.8c .3,1.5,1.15c 2,-.3,.9c 3.8,1.4,1.2c 2,2.8,.8c -.1,4.5,1.35c 2,6.3,1c 4.2,4.5,1.35c 2,2.8,.8', 9: '3.8,2.9,.75 1.3,3.4,.95c 0,1.6,1.3c 1.6,-.2,.95c 3.8,.6,1.2c 4.2,3,1.2c 3.2,5.5,1.1c .5,6.4,1.4',
};
const HAND = { // one-flow marker letters with long tails
  A: '-.4,6.6 1.4,1.2c 2.3,-.5c 2.8,1.5c 3.4,6.4|-.4,4.6 2,3.6c 4.7,3.4', B: '.7,-.3 .2,6.2|-.5,.8 1.8,-.7c 3.6,.7c 1,2.9 3.8,3.5c 3.3,5.8c .4,6.4c -.8,5.3', C: '3.9,1.1 2.6,-.4c .3,1.8c .3,4.8c 1.9,6.2c 4.7,4.3', D: '.9,.4 .3,6.1|-.6,.9 1.6,-.7c 4.1,1.8c 3.1,5.3c -.6,6.4', E: '3.9,.5 2,-.4c .5,1.3c 2.3,2.7 .2,4.1c 1.2,6.3c 4.4,4.9', F: '4.8,-.8 1.2,.1c .4,1c 1.6,.6c 1.2,3.4c -.3,6.9|.1,3.3 3.4,2.4', G: '3.8,1 2.4,-.4c .3,2c .5,5c 2.3,5.9c 3.8,3.5 1.8,3.7|3.8,3.5 3.4,7c 1.2,7.4',
  H: '.7,-.5 .1,6.4|3.9,-.9 3.1,6.8|-.5,4.1 2,2.9c 4.8,2.6', I: '2.3,-.3 1.8,6.2|.8,.4 3.6,-.6|.2,6.5 3.4,5.8', J: '.8,.3 4.7,-.7|3.2,-.2 2.9,4.2c 1.4,6.7c -.5,4.8', K: '.8,-.5 .1,6.6|4.4,-.9 1.9,2.4c .5,3.3 2.2,3.5c 5.1,7', L: '1.5,-.7 .6,3c .1,5.7 1.7,5.7c 4.7,5', M: '-.5,6.6 .7,-.3 1.8,3.9 3.5,-.8 3.8,6.6', N: '-.2,6.6 .6,0 3,6.2 4.1,-1.3',
  O: '2.9,-.6 .6,1.2c .1,4.5c 1.8,6.2c 3.9,4.2c 3.6,1.1c 1.9,-.1c .5,.6', P: '.9,.2 0,7|-.7,1.2 1.7,-.7c 4.1,1c 2.7,3.4c .5,3.7', Q: '2.9,-.6 .6,1.2c .1,4.5c 1.8,6.2c 3.9,4.2c 3.6,1.1c 1.9,-.1c .5,.6|2,4.1 5,7.2', R: '.9,.2 0,6.7|-.7,1.2 1.7,-.7c 4,.9c 2.4,2.9c .8,3.3 2.6,4.1c 5.2,7', S: '4.5,-.4 2.2,-.2c .6,1.5c 2.3,2.9c 3.5,4.4c 1.9,6.3c -.8,5.2',
  T: '-.8,.9 1.6,-.1c 5,-.8|2.4,-.2 1.9,3c 1.4,7', U: '.3,-.5 0,3.9c 1.4,6.2c 3.3,4.4c 4,-.7|3.7,3 4.5,6.4', V: '-.1,-.4 1.6,6.4 4.7,-1.3', W: '-.3,-.4 .7,6.3 2.2,2 2.9,6.2 4.8,-1.2', X: '-.1,-.3 1.8,3c 4.6,6.8|4.5,-1 2,2.9c -.8,6.7', Y: '0,-.5 .6,2.3c 1.9,3.1c 3.6,1|4.2,-.9 3.3,3c 2.2,6.9c -.1,7.1', Z: '-.2,.8 1.6,-.1c 4.1,-.3 .1,6.1 2,5.5c 5,5.7|.8,3.3 3.5,2.7',
};
const cutGlyph = o => { const q = {}; for (const k in o) q[k] = o[k].split('|').map(s => s.split(' ').map(p => { const c = p.endsWith('c'), v = (c ? p.slice(0, -1) : p).split(',').map(Number); return [v[0], v[1], v[2] || 1, c]; })); return q; };
const barsOf = cutGlyph(BARS), handOf = { ...barsOf, ...cutGlyph(HAND) };
const LOOK = { tag: { adv: 4.7, th: .68, skew: -.2 }, throw: { adv: 4.45, th: 1.95, skew: 0 }, piece: { adv: 4.75, th: 1.5, skew: -.07 }, wild: { adv: 4.15, th: 1.35, skew: -.2 } };
const WIDE = { I: .84, 1: .84, J: .95, L: .95, M: 1.12, W: 1.12 };
function flow(c, hard) { // control points -> even points along the curve
  const n = c.length, loop = n > 3 && Math.hypot(c[0][0] - c[n - 1][0], c[0][1] - c[n - 1][1]) < 1, out = [c[0]];
  const tan = (i, a, b) => { if (!c[i][3] || (!loop && (i === 0 || i === n - 1))) return [(b[0] - a[0]) * .6, (b[1] - a[1]) * .6]; const p = c[i === 0 ? n - 2 : i - 1], q = c[i === n - 1 ? 1 : i + 1]; return [(q[0] - p[0]) * .5, (q[1] - p[1]) * .5]; };
  for (let i = 1; i < n; i++) { const a = c[i - 1], b = c[i]; if (hard || !(a[3] || b[3])) { out.push(b); continue; } const u = tan(i - 1, a, b), v = tan(i, a, b); for (let j = 1; j <= 8; j++) { const t = j / 8, t2 = t * t, t3 = t2 * t, A = 2 * t3 - 3 * t2 + 1, B = t3 - 2 * t2 + t, C = 1 - A, D = t3 - t2; out.push(j === 8 ? b : [A * a[0] + B * u[0] + C * b[0] + D * v[0], A * a[1] + B * u[1] + C * b[1] + D * v[1], lerp(a[2], b[2], t), true]); } }
  return { pts: out, loop };
}
function ribbon({ pts, loop }, t, soft, slant) { // thick-and-thin bars: cut at every hard corner, each bar overlapping the next
  const paths = [], n = pts.length, dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const bar = (s, e) => {
    const L = [], R = [], turn = (i) => { const a = dir(pts[i - 1], pts[i]), b = dir(pts[i], pts[i + 1]), k = clamp(a[0] * b[0] + a[1] * b[1], -1, 1); return k < -.15 ? .22 : .5 * Math.sqrt((1 - k) / (1.0001 + k)); };
    for (let i = s; i <= e; i++) {
      const a = i > s ? dir(pts[i - 1], pts[i]) : loop && s === 0 && e === n - 1 ? dir(pts[n - 2], pts[0]) : dir(pts[i], pts[i + 1]), b = i < e ? dir(pts[i], pts[i + 1]) : loop && s === 0 && e === n - 1 ? dir(pts[0], pts[1]) : a, m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1, ux = (a[0] + b[0]) / m, uy = (a[1] + b[1]) / m, w = t * pts[i][2] / 2; let l = 0, q = 0;
      if (!(loop && s === 0 && e === n - 1) && !soft) { if (i === s) { const k = s ? turn(s) : 0; l = -(s ? k : slant) * w * 2; q = -(s ? k : slant * .1) * w * 2; } if (i === e) { const k = e < n - 1 ? turn(e) : 0; l = (e < n - 1 ? k : slant * .1) * w * 2; q = (e < n - 1 ? k : slant) * w * 2; } }
      L.push([pts[i][0] - uy * w + ux * l, pts[i][1] + ux * w + uy * l]); R.push([pts[i][0] + uy * w + ux * q, pts[i][1] - ux * w + uy * q]);
    }
    const p = new Path2D(); L.forEach(v => p.lineTo(v[0], v[1])); R.reverse().forEach(v => p.lineTo(v[0], v[1])); p.closePath(); paths.push(p);
  };
  let s = 0; for (let i = 1; i < n; i++) if (i === n - 1 || !soft && !pts[i][3]) { bar(s, i); s = i; }
  if (!soft) for (let i = 1; i < n - 1; i++) if (!pts[i][3]) { // sharp turns get a clean flat tip
    const v = pts[i], a = dir(pts[i - 1], v), b = dir(v, pts[i + 1]); if (a[0] * b[0] + a[1] * b[1] >= -.15) continue; const w = t * v[2] / 2, o = a[0] * b[1] - a[1] * b[0] > 0 ? -w : w, e = .44 * w, p = new Path2D(); p.moveTo(v[0], v[1]); p.lineTo(v[0] + a[0] * e - a[1] * o, v[1] + a[1] * e + a[0] * o); p.lineTo(v[0] - b[0] * e - b[1] * o, v[1] - b[1] * e + b[0] * o); p.closePath(); paths.push(p);
  }
  if (soft) { const p = new Path2D(); for (const q of pts) { p.moveTo(q[0] + t * q[2] / 2, q[1]); p.arc(q[0], q[1], t * q[2] / 2, 0, 7); } paths.push(p); } // blow it up like a balloon
  return paths;
}
const barb = (x, y, ux, uy, t) => { const p = new Path2D(), v = (a, b) => p.lineTo(x + ux * a * t - uy * b * t, y + uy * a * t + ux * b * t); v(-.3, .42); v(-.05, .5); v(-.42, 1.3); v(.35, .98); v(1.85, 0); v(.35, -.98); v(-.42, -1.3); v(-.05, -.5); v(-.3, -.42); p.closePath(); return p; };
const strokeLen = n => [...n].reduce((s, c) => s + LET[c].reduce((q, st) => q + st.reduce((l, p, i) => i ? l + Math.hypot(p[0] - st[i - 1][0], p[1] - st[i - 1][1]) : 0, 0), 0), 0);
// busier letters are worth more: ~1.0 for an average five-letter name
const complexity = n => .4 + .6 * strokeLen(n) / 75;

function layout(name, style, W, H, seed = 0) {
  const k = LOOK[style], n = name.length, r = rng(name.charCodeAt(0) * 91 + n * 7 + ORDER.indexOf(style)), tag = style === 'tag', wild = style === 'wild', bub = style === 'throw';
  const cx = []; let run = 0; [...name].forEach((c, i) => { const w = k.adv * (WIDE[c] || 1); run += i ? w / 2 : 0; cx.push(run); run += w / 2; }); const span = cx[n - 1];
  const pad = tag ? 2.6 : bub ? 2.5 : 2.7, tw = span + 4.8 + k.th * 1.3 + pad + Math.abs(k.skew) * 6, th = 6.9 + k.th * 1.2 + pad + (tag ? 1 : 0);
  let sx = W / tw, sy = H / th; sy = Math.min(sy, sx * 1.75); sx = Math.min(sx, sy * 1.7);
  const u = Math.min(sx, sy), t = k.th * Math.sqrt(u * Math.min((sx + sy) / 2, u * 1.35)), x0 = W / 2 - span * sx / 2 - (bub || tag ? 0 : .25 * sx), y0 = H / 2 - (tag ? .1 * sy : bub ? 0 : .3 * sy);
  const build = (pts, a, thin = 1) => { const f = flow(pts, wild), l = Math.hypot(1, 1); return { f, strokes: [f.pts.map(p => [p[0], p[1], p[2]])], paths: tag ? [] : ribbon(f, t * thin, bub, wild ? .55 : .34), arrows: a, l }; };
  const letters = [...name].map((c, i) => {
    const rot = (r() - .5) * (bub ? .24 : wild ? .16 : tag ? .1 : .12), end = i === 0 || i === n - 1, z = (end ? 1.07 : .97) + (r() - .5) * .08, dy = (i % 2 ? 1 : -1) * (style === 'piece' ? .16 : tag ? .3 : .3) * sy;
    const strokes = [], paths = [], arrows = [], src = tag ? handOf[c] : barsOf[c];
    src.forEach((st, j) => {
      const pts = st.map(([gx, gy, w, cv]) => { const px = (gx - 2 + (3 - gy) * -k.skew) * sx * z, py = (gy - 3) * sy * z; return [x0 + cx[i] * sx + px * Math.cos(rot) - py * Math.sin(rot), y0 + dy + px * Math.sin(rot) + py * Math.cos(rot), bub ? lerp(1, w, .55) * (1 + gy * .035) : w, bub || cv]; });
      const b = build(pts, []); strokes.push(...b.strokes); paths.push(...b.paths);
      const m = pts.length, kick = (a, q) => { const l = Math.hypot(q[0] - a[0], q[1] - a[1]); if (l < t * .5) return; const ux = (q[0] - a[0]) / l, uy = (q[1] - a[1]) / l; arrows.push([q[0], q[1], ux, uy]); paths.push(barb(q[0], q[1], ux, uy, t * (wild ? 1.08 : .95))); };
      if (!b.f.loop && (wild && j === src.length - 1 || style === 'piece' && i === n - 1 && j === src.length - 1)) kick(pts[m - 2], pts[m - 1]);
      if (!b.f.loop && wild && j === 0 && i % 2 === 0) kick(pts[1], pts[0]);
    });
    return { strokes, paths, arrows };
  });
  if (tag) { // underline flick
    const a = x0 - 1.8 * sx, b = x0 + span * sx + 2.3 * sx, y = y0 + 4.2 * sy;
    letters.push({ ...build([[b, y - .7 * sy, 1, false], [lerp(a, b, .5), y + .1 * sy, 1, true], [a, y + .1 * sy, 1, false], [lerp(a, b, .16), y - .15 * sy, 1, true], [lerp(a, b, .42), y + .65 * sy, 1, false]], []) });
  }
  const stars = letters.filter((_, i) => i < n).map((l, i) => { const st = l.strokes[0], p = st[i % 2 ? st.length - 1 : 0]; return [clamp(p[0] - t * .15, 6, W - 6), clamp(p[1] - t * .2, 6, H - 6)]; });
  const extra = [];
  if (wild) { // long arrows and connectors that weave behind the letters
    const X = q => { q = clamp(q, 0, n - 1); const i = Math.min(n - 2, Math.floor(q)); return x0 + (n > 1 ? lerp(cx[i], cx[i + 1], q - i) : 0) * sx; }, add = (pts, a, thin = .66) => { const c = pts.map(p => [p[0], p[1], 1, false]), b = build(c, [], thin), e = c[c.length - 1], d = c[c.length - 2], l = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1; if (a) b.paths.push(barb(e[0], e[1], (e[0] - d[0]) / l, (e[1] - d[1]) / l, t * .7)); extra.push({ ...b, thin }); };
    add([[X(.1), y0 + 1.6 * sy], [X(.4), y0 + 3.7 * sy], [X(n * .45), y0 + 3.9 * sy], [X(n * .45 + .5), y0 + 2.6 * sy]], true);
    add([[X(n - 1.1), y0 - 1.4 * sy], [X(n - 1.5), y0 - 3.7 * sy], [X(n * .5), y0 - 3.7 * sy], [X(n * .5 - .45), y0 - 2.4 * sy]], true);
    for (let i = 0; i < n - 1; i++) add([[X(i + .1), y0 + (i % 2 ? 1.7 : -1.4) * sy], [X(i + .5), y0 + (i % 2 ? .3 : .1) * sy], [X(i + .95), y0 + (i % 2 ? .9 : -.7) * sy]], false, .55);
  }
  const px = letters.flatMap(l => l.strokes[0].map(p => p[0])), tops = letters.slice(0, n).map(l => l.strokes.flat().reduce((a, p) => p[1] < a[1] ? p : a));
  return { x1: Math.max(0, Math.min(...px) - t), x2: Math.min(W, Math.max(...px) + t), tops, letters, extra, t, W, H, style, stars, u, name, seed: seed + name.charCodeAt(0) + n * 3, n };
}
const line = (g, st) => st.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
function letterShape(g, L, l, w, col, dx = 0, dy = 0) { // w is the bar width: anything past L.t grows an even border
  g.save(); g.translate(dx, dy); g.strokeStyle = g.fillStyle = col;
  if (L.style === 'tag') { g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); l.strokes.forEach(st => line(g, st)); g.stroke(); g.restore(); return; }
  const grow = w - L.t * (l.thin || 1); g.lineJoin = L.style === 'throw' ? 'round' : 'miter'; g.miterLimit = L.style === 'wild' ? 2.6 : 2; g.lineWidth = Math.max(.01, grow); for (const p of l.paths) { g.fill(p); if (grow > .01) g.stroke(p); }
  g.restore();
}
const star = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .22 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
const mix = (a, b, t) => { const q = h => { h = h.slice(1); if (h.length < 6) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }, A = q(a), B = q(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
function drips(g, L, col, n, seed) {
  const r = rng(seed + L.letters.length + L.seed), k = L.style === 'tag' ? .26 : .1; g.strokeStyle = g.fillStyle = col; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const l = pick(L.letters, r), p = pick(pick(l.strokes, r), r), w = L.t * k * (.5 + r() * .8), len = L.H * (.05 + r() * r() * .3), x = p[0] + (r() - .5) * L.t * (L.style === 'tag' ? .1 : .6), y = p[1] + L.t * (L.style === 'tag' ? 0 : .3); g.beginPath(); g.moveTo(x - w * .8, y); g.quadraticCurveTo(x - w * .3, y + len * .3, x - w * .32, y + len); g.arc(x, y + len, w * .62, Math.PI, 0, true); g.quadraticCurveTo(x + w * .3, y + len * .3, x + w * .8, y); g.fill(); }
}
const flecks = (g, L, col, n, seed, reach = 1.6) => { const r = rng(seed + L.seed); g.fillStyle = col; for (let i = 0; i < n; i++) { const st = pick(pick(L.letters, r).strokes, r), j = Math.floor(r() * (st.length - 1)), k = r(), a = r() * 6.3, d = L.t * (.55 + r() * r() * reach); g.globalAlpha = .25 + r() * .6; g.beginPath(); g.arc(lerp(st[j][0], st[j + 1][0], k) + Math.cos(a) * d, lerp(st[j][1], st[j + 1][1], k) + Math.sin(a) * d, L.t * (.012 + r() * r() * .07), 0, 7); g.fill(); } g.globalAlpha = 1; };
const haze = (g, L, col, a, w) => { g.save(); g.globalAlpha = a; g.shadowColor = col; g.shadowBlur = L.t * 1.6 * (g.getTransform().a || 1); L.letters.forEach(l => letterShape(g, L, l, w, col)); g.restore(); };
const crown = (g, x, y, s, fill, line) => { g.save(); g.translate(x, y); g.rotate(-.14); g.lineJoin = 'round'; g.beginPath(); [[-1, .5], [-1.15, -.45], [-.5, .02], [0, -.8], [.5, .02], [1.15, -.45], [1, .5]].forEach(p => g.lineTo(p[0] * s, p[1] * s)); g.closePath(); g.lineWidth = s * .34; g.strokeStyle = line; g.stroke(); if (fill) { g.fillStyle = fill; g.fill(); g.fillStyle = line; g.fillRect(-s * .9, s * .22, s * 1.8, s * .1); } for (const [a, b] of [[-1.15, -.62], [0, -1], [1.15, -.62]]) { g.beginPath(); g.arc(a * s, b * s, s * .17, 0, 7); g.fillStyle = fill || line; g.fill(); g.lineWidth = s * .1; g.stroke(); } g.restore(); };

/* fill-in patterns, drawn over one letter at a time. b = the letter's box, h = band heights shared by the whole piece */
const FILLS = {
  bubbles(g, L, P, r, b) { const t = L.t; for (let i = 0; i < 34; i++) { const k = r(), x = lerp(b[0], b[2], r()), y = lerp(b[3], b[1] + (b[3] - b[1]) * .25, k * k), q = t * (.05 + r() * .2) * (1 - k * .5); g.fillStyle = i % 4 ? mix(P.b, P.o, .3) + '90' : P.e; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.strokeStyle = P.a; g.lineWidth = t * .025; g.stroke(); g.fillStyle = '#ffffffd0'; g.beginPath(); g.arc(x - q * .35, y - q * .35, q * .24, 0, 7); g.fill(); } },
  melt(g, L, P, r, b) { const t = L.t, y = L.H * (.36 + r() * .06); for (const [c, d] of [[mix(P.b, P.o, .45), t * .1], [P.e, 0]]) { const q = rng(L.seed + 4); g.fillStyle = c; g.beginPath(); g.moveTo(-t, -t); g.lineTo(-t, y); for (let x = -t; x < L.W + t; x += t * .42) { const l = q() * t * 1.05, w = t * .21; g.lineTo(x, y + d); g.lineTo(x, y + l + d); g.arc(x + w / 2, y + l + d, w / 2, Math.PI, 0, true); g.lineTo(x + w, y + d); g.arc(x + w * 1.5, y + d, w / 2, Math.PI, 0); } g.lineTo(L.W + t * 2, -t); g.fill(); } const f = g.createLinearGradient(0, L.H * .08, 0, y); f.addColorStop(0, P.a); f.addColorStop(1, P.a + '00'); g.fillStyle = f; g.fillRect(b[0], b[1], b[2] - b[0], y - b[1]); },
  dots(g, L, P, r, b) { const s = L.t * .2, y0 = L.H * .4; let j = 0; for (let y = L.H; y > y0; y -= s * .8, j++) for (let x = Math.floor(b[0] / s) * s + (j % 2) * s / 2; x < b[2]; x += s) { const q = s * .46 * (y - y0) / (L.H - y0); g.fillStyle = mix(P.b, P.o, .5); g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } },
  bolts(g, L, P, r, b) { const t = L.t; for (let i = 0; i < 3; i++) { let x = lerp(b[0], b[2], (i + r()) / 3), y = b[1]; const pts = [[x, y]]; while (y < b[3]) { x += (r() - .5) * t * 1.1; y += t * (.2 + r() * .35); pts.push([x, y]); } for (const [w, c] of [[.2, mix(P.b, P.o, .55)], [.09, P.e], [.03, '#fff']]) { g.strokeStyle = c; g.lineWidth = t * w; g.lineJoin = 'miter'; g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1])); g.stroke(); pts.forEach((p, k) => { if (k % 3 === 1) { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + t * .4 * (k % 2 ? 1 : -1), p[1] + t * .28); g.stroke(); } }); } } },
  scales(g, L, P, r, b) { const s = L.t * .34; let j = 0; for (let y = L.H * .3; y < L.H + s; y += s * .5, j++) for (let x = Math.floor(b[0] / s) * s - (j % 2) * s / 2; x < b[2] + s; x += s) { const k = clamp((y / L.H - .3) / .5, 0, 1); g.fillStyle = mix(j % 3 ? P.b : mix(P.b, P.e, .55), P.o, .12 + .2 * (j % 2)); g.globalAlpha = k; g.beginPath(); g.arc(x, y, s * .52, 0, Math.PI); g.fill(); g.strokeStyle = P.a; g.lineWidth = s * .07; g.stroke(); } g.globalAlpha = 1; },
  shards(g, L, P, r, b) { const t = L.t, c = [P.e, mix(P.b, P.o, .4), P.a, mix(P.a, P.b, .5), P.d]; for (let i = 0; i < 15; i++) { const x = lerp(b[0], b[2], r()), y = lerp(b[1], b[3], r()), l = t * (.5 + r()), w = t * (.1 + r() * .22); g.save(); g.translate(x, y); g.rotate(-.75 + (i % 3 ? 0 : 1.5)); g.fillStyle = c[i % 5]; g.beginPath(); g.moveTo(-l, -w * .2); g.lineTo(l * .5, -w); g.lineTo(l, w * .1); g.lineTo(-l * .4, w); g.fill(); g.strokeStyle = P.o + '70'; g.lineWidth = t * .02; g.stroke(); g.restore(); } },
};
const FNAMES = Object.keys(FILLS);
const PAD = { a: null, b: null, c: null }; // scratch canvases, reused
const pad = (k, w, h, z, ox, oy) => { const c = PAD[k] || (PAD[k] = mk(1, 1)), W = Math.ceil(w * z), H = Math.ceil(h * z), q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); } else q.clearRect(0, 0, W, H); q.setTransform(z, 0, 0, z, -ox * z, -oy * z); return q; };
const lay = (g, k, w, h, z, ox, oy) => g.drawImage(PAD[k], 0, 0, Math.ceil(w * z), Math.ceil(h * z), ox, oy, Math.ceil(w * z) / z, Math.ceil(h * z) / z);

function letterFill(k, L, l, P, i, has, b, z) { // everything that lives inside one letter
  const { t, H, style } = L, r = rng(L.seed * 31 + i * 97), wT = l.thin ? t * l.thin : t, bw = b[2] - b[0], bh = b[3] - b[1], over = style !== 'throw';
  letterShape(k, L, l, wT, P.b); k.globalCompositeOperation = 'source-atop';
  if (!over) { // quick fill: you can see the arm movement
    k.fillStyle = P.a; k.fillRect(b[0], b[1], bw, bh); k.strokeStyle = mix(P.a, P.b, .4); k.lineCap = k.lineJoin = 'round'; k.globalAlpha = .4; k.lineWidth = t * .16; k.beginPath(); let q = 0; for (let y = b[1]; y < b[3] + bw; y += t * .19) k.lineTo(q++ % 2 ? b[0] : b[2], y + (r() - .5) * t * .1 - (q % 2 ? bw * .35 : 0)); k.stroke(); k.globalAlpha = 1;
    const f = k.createLinearGradient(0, H * .4, 0, H * .95); f.addColorStop(0, P.b + '00'); f.addColorStop(1, P.b); k.fillStyle = f; k.fillRect(b[0], b[1], bw, bh);
  } else {
    const f = P.n === 'Chrome' ? k.createLinearGradient(0, H * .1, H * .02, H * .9) : k.createLinearGradient(-H * .12, H * .1, H * .1, H * .9); (P.n === 'Chrome' ? [[0, '#5fb2e6'], [.2, '#cfeeff'], [.42, '#ffffff'], [.5, '#ffffff'], [.505, '#2b3640'], [.6, '#5d6d78'], [.8, '#cdd8dc'], [1, '#ffffff']] : [[0, mix(P.a, '#ffffff', .45)], [.22, P.a], [.5, mix(P.a, P.b, .45)], [.78, P.b], [1, mix(P.b, P.o, .2)]]).forEach(q => f.addColorStop(...q)); k.fillStyle = f; k.fillRect(b[0], b[1], bw, bh);
    const A = FNAMES[L.seed % 6], B = FNAMES[(L.seed + 1 + (L.seed >> 2) % 4) % 6]; if (!l.thin) { if (style === 'wild') { FILLS[B](k, L, P, r, b); } FILLS[A](k, L, P, r, b); }
    for (let q = 0; q < 3; q++) { const x = lerp(b[0], b[2], r()), y = lerp(b[1], b[3], r()), R = t * (.7 + r() * .6), e = k.createRadialGradient(x, y, 0, x, y, R), c = q ? P.a : P.e; e.addColorStop(0, c + '88'); e.addColorStop(1, c + '00'); k.fillStyle = e; k.fillRect(x - R, y - R, R * 2, R * 2); }
  }
  k.fillStyle = P.a; for (let q = 0; q < 46; q++) { k.globalAlpha = r() * .7; k.beginPath(); k.arc(lerp(b[0], b[2], r()), lerp(b[1], b[3], r()), t * (.01 + r() * .025), 0, 7); k.fill(); } k.globalAlpha = 1; // dust
  if (has('outline')) for (const [c, a, d, e] of over ? [[P.o, .22, -.15, -.16], [P.o, .3, -.075, -.08], ['#ffffff', .42, .085, .085]] : [[P.b, .6, -.2, -.24], [P.o, .22, -.09, -.1], ['#ffffff', .5, .09, .09]]) { // bevel: what is left after sliding the letter sideways
    const m = pad('c', bw, bh, z, b[0], b[1]); m.fillStyle = c; m.fillRect(b[0], b[1], bw, bh); m.globalCompositeOperation = 'destination-out'; letterShape(m, L, l, wT, '#000', d * t, e * t); m.globalCompositeOperation = 'source-over'; k.globalAlpha = a; lay(k, 'c', bw, bh, z, b[0], b[1]); k.globalAlpha = 1;
  }
  if (has('depth') && !l.thin) l.strokes.forEach((st, c) => { const m = st.length - 1; for (const [q, e] of [[c ? 0 : m, c ? 1 : m - 1], [m, m - 1]]) { const [x, y, w] = st[q], d = Math.hypot(st[e][0] - x, st[e][1] - y) || 1, ux = (st[e][0] - x) / d, uy = (st[e][1] - y) / d; k.strokeStyle = P.o; k.lineCap = 'round'; for (let v = 0; v < 2; v++) { k.globalAlpha = .7 - v * .25; k.lineWidth = t * (.055 - v * .014); const a = t * (.55 + v * .17), f = t * w * .5, h = t * w * (.02 + v * .14); k.beginPath(); k.moveTo(x + ux * a - uy * f, y + uy * a + ux * f); k.lineTo(x + ux * (a - t * .06) - uy * h, y + uy * (a - t * .06) + ux * h); k.stroke(); } } }); k.globalAlpha = 1; // cut lines at the joints
  if (has('shine') || !over && has('outline')) {
    k.lineCap = 'round'; k.strokeStyle = k.fillStyle = over ? P.c : '#ffffff';
    const run = (st, u, v, w, off) => { k.lineWidth = Math.max(.6, t * w * (l.thin || 1)); k.beginPath(); let d = 0, on = false, was = 0; for (let j = 1; j < st.length; j++) { const a = st[j - 1], c = st[j], m = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / m, ny = (c[0] - a[0]) / m, sg = nx + ny < 0 ? 1 : -1, N = Math.max(1, Math.ceil(m / (t * .12))); if (sg !== was) { on = false; was = sg; } for (let q = 0; q <= N; q++) { const e = d + m * q / N; if (e < u || e > v) { on = false; continue; } const o = sg * t * (l.thin || 1) * off * lerp(a[2], c[2], q / N), x = lerp(a[0], c[0], q / N) + nx * o, y = lerp(a[1], c[1], q / N) + ny * o; on ? k.lineTo(x, y) : k.moveTo(x, y); on = true; } d += m; } k.stroke(); };
    l.strokes.forEach((st, j) => { let len = 0; for (let q = 1; q < st.length; q++) len += Math.hypot(st[q][0] - st[q - 1][0], st[q][1] - st[q - 1][1]); if (len < t * 1.2) return; const w = over ? .09 : .14; run(st, len * .06, len * .3, w, .29); run(st, len * .34, len * .37, w, .29); if (over) { run(st, len * .1, len * .24, .03, .15); run(st, len * .56, len * .72, w * .8, .29); run(st, len * .75, len * .765, w * .8, .29); } });
  }
}
function flare(g, x, y, r, col) { // starburst with a lens glow
  const z = g.getTransform().a || 1; g.save(); const e = g.createRadialGradient(x, y, 0, x, y, r * 1.5); e.addColorStop(0, '#ffffffb0'); e.addColorStop(.2, col + '48'); e.addColorStop(1, col + '00'); g.fillStyle = e; g.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3); g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = r * .5 * z; g.translate(x, y); star(g, 0, 0, r); g.shadowBlur = 0; g.rotate(Math.PI / 4); star(g, 0, 0, r * .45); g.strokeStyle = '#ffffff70'; g.lineWidth = r * .035; g.beginPath(); g.arc(0, 0, r * .62, 0, 7); g.stroke(); g.restore();
}
function backdrop(g, L, P, z) { // clouds, halftone, bubbles and splatter
  const { t, W, H, letters } = L, r = rng(5 + L.seed), cs = []; letters.forEach(l => l.strokes.forEach(st => st.forEach(([x, y]) => cs.push([x + (r() - .5) * t * .5, y + (r() - .5) * t * .4, t * (1.45 + r() * .55)])))); for (let i = 0; i < 7; i++) cs.push([lerp(L.x1, L.x2, (i + .5) / 7), H * (.42 + r() * .16), t * 1.9]);
  const blob = (k, c, d, ox = 0, oy = 0) => { k.fillStyle = c; k.beginPath(); cs.forEach(([x, y, q]) => { const R = Math.max(.1, q + d); k.moveTo(x + ox + R, y + oy); k.arc(x + ox, y + oy, R, 0, 7); }); k.fill(); }, k = pad('a', W, H, z, 0, 0), dk = mix(P.k, P.o, .45), lt = mix(P.k, '#ffffff', .5);
  blob(k, dk, 0); blob(k, P.k, -t * .13); blob(k, mix(P.k, P.e, .4), -t * .38, 0, t * .12); blob(k, lt, -t * .74, -t * .1, -t * .06); blob(k, mix(P.k, lt, .35), -t * .86);
  k.globalCompositeOperation = 'source-atop'; const s = t * .24; let j = 0; for (let y = 0; y < H; y += s * .8, j++) for (let x = (j % 2) * s / 2; x < W; x += s) { const q = s * .42 * Math.abs(y / H - .5) * 2; if (q < s * .08) continue; k.fillStyle = dk + '80'; k.beginPath(); k.arc(x, y, q, 0, 7); k.fill(); }
  for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H, q = t * (.1 + r() * r() * .45); k.fillStyle = i % 3 ? lt + 'b0' : P.e; k.beginPath(); k.arc(x, y, q, 0, 7); k.fill(); k.strokeStyle = dk; k.lineWidth = t * .04; k.stroke(); k.strokeStyle = '#ffffff'; k.lineWidth = q * .16; k.lineCap = 'round'; k.beginPath(); k.arc(x, y, q * .66, 3.5, 4.5); k.stroke(); }
  k.globalCompositeOperation = 'source-over'; const h = g.createLinearGradient(0, 0, 0, H); h.addColorStop(0, '#0000'); h.addColorStop(1, '#0004'); k.globalCompositeOperation = 'source-atop'; k.fillStyle = h; k.fillRect(0, 0, W, H); k.globalCompositeOperation = 'source-over'; lay(g, 'a', W, H, z, 0, 0);
  g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = lerp(L.x1, L.x2, r()), y = H * (.78 + r() * .08); g.strokeStyle = i % 3 ? dk : P.k; g.lineWidth = t * (.05 + r() * .06); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + H * r() * .2); g.stroke(); }
}
function handstyle(g, L, P) { // a chisel-tip tag: thick and thin like a real mop
  const { t, letters, W, H } = L, nib = (col, w, a, n, off = 0) => { g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.globalAlpha = a; for (let i = 0; i < n; i++) { const k = n > 1 ? (i / (n - 1) - .5) * t * .62 : off; g.save(); g.translate(k * .8, -k * .6); g.beginPath(); letters.forEach(l => l.strokes.forEach(st => line(g, st))); g.stroke(); g.restore(); } g.globalAlpha = 1; };
  haze(g, L, P.b, .22, t * .7); nib(P.b, t * .5, 1, 5); nib(mix(P.b, P.o, .4), t * .06, .5, 1, t * .3); nib(mix(P.b, P.o, .3), t * .035, .45, 1, t * .12); nib(mix(P.b, '#ffffff', .5), t * .06, .7, 1, -t * .24); nib(P.a, t * .03, .55, 1, -t * .06);
  drips(g, L, P.b, 9, 3); flecks(g, L, P.b, 120, 8, 2.4);
  const u = letters[letters.length - 1].strokes[0], e = u[0]; g.strokeStyle = P.b; g.lineWidth = t * .6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(e[0] - t * 2, e[1] - t * 1.2); g.lineTo(e[0] + t * .1, e[1]); g.lineTo(e[0] - t * 1.5, e[1] + t * 2); g.stroke();
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(u[u.length - 1][0] + t * (1.8 + i * 1.5), u[u.length - 1][1], t * (.42 - i * .08), 0, 7); g.fillStyle = P.b; g.fill(); }
  const a = L.tops[L.seed % L.n]; crown(g, clamp(a[0], t * 4, W - t * 4), clamp(a[1] - t * 2.2, t * 1.9, H), t * 1.5, null, P.b);
}
function renderArt(g, L, pal, layers) {
  const has = k => layers.includes(k), { t, W, H, letters, style } = L, z = g.getTransform().a || 1, o = t * (style === 'throw' ? .28 : .3), P = { e: pal.k, ...pal }, big = style === 'piece' || style === 'wild';
  if (has('cloud')) backdrop(g, L, P, z);
  if (has('ink')) return handstyle(g, L, P);
  const all = [...L.extra, ...[...letters].reverse()], // first letter on top, so every letter keeps its readable side
     w = l => l.thin ? t * l.thin : t;
  if (has('outline')) { // second outline, right around the letters and their 3D
    const D = has('depth') ? .66 : 0, ring = (c, e) => { const m = D ? 12 : 0; for (let q = 0; q <= m; q++) { const d = m ? q / m * D * t : 0; all.forEach(l => letterShape(g, L, l, w(l) + o + t * e, c, d, d)); } };
    haze(g, L, P.o, .3, t); if (big) { ring(mix(P.e, P.o, .5), .42); ring(P.e, .32); } else ring(P.k, .24); flecks(g, L, big ? P.e : P.k, 60, 21, 2);
  } else if (has('fill')) { haze(g, L, P.b, .3, t); flecks(g, L, P.b, 70, 12, 1.5); }
  if (has('fill') && !has('depth')) drips(g, L, has('outline') ? P.o : P.b, style === 'throw' ? 7 : 5, 8);
  if (has('depth')) { // block 3D: dark back edge, light band, then a fade towards the letter
    const n = style === 'wild' ? 22 : 14; for (let i = n; i > 0; i--) { const c = i === n ? P.o : i > n * .8 ? mix(P.d, '#ffffff', .3) : i === n >> 1 ? mix(P.d, P.o, .75) : mix(P.d, P.o, .5 - .42 * i / n); all.forEach(l => letterShape(g, L, l, w(l) + o + (i === n ? t * .1 : 0), c, i * t * .65 / n, i * t * .65 / n)); }
    drips(g, L, mix(P.d, P.o, .3), 6, 9);
  }
  if (has('fill') || has('outline')) {
    const A = pad('a', W + t * 4, H + t * 4, z, -t * 2, -t * 2); // letters stack up here so each one can shade the last
    all.forEach((l, i) => {
      if (has('outline')) { if (has('fill')) { A.globalCompositeOperation = 'source-atop'; letterShape(A, L, l, w(l) + o * 1.5, P.o + '55', t * .13, t * .14); A.globalCompositeOperation = 'source-over'; } letterShape(A, L, l, w(l) + o, P.o); }
      if (has('fill')) {
        const xs = l.strokes.flat().map(p => p[0]), ys = l.strokes.flat().map(p => p[1]), m = t * 1.9 + 2, b = [Math.max(-t * 2, Math.min(...xs) - m), Math.max(-t * 2, Math.min(...ys) - m), Math.min(W + t * 2, Math.max(...xs) + m), Math.min(H + t * 2, Math.max(...ys) + m)];
        b[0] = Math.floor(b[0] * z) / z; b[1] = Math.floor(b[1] * z) / z; const k = pad('b', b[2] - b[0], b[3] - b[1], z, b[0], b[1]); letterFill(k, L, l, P, i, has, b, z); lay(A, 'b', b[2] - b[0], b[3] - b[1], z, b[0], b[1]);
      }
    });
    lay(g, 'a', W + t * 4, H + t * 4, z, -t * 2, -t * 2);
  }
  if (has('shine')) {
    const r = rng(L.seed + 2); L.stars.forEach(([x, y]) => flare(g, x, y, t * .62, P.c.length > 6 ? P.c : '#ffffff')); g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const st = pick(pick(letters, r).strokes, r), p = pick(st, r); star(g, p[0] + (r() - .5) * t * 2.2, p[1] + (r() - .5) * t * 2.2, t * (.1 + r() * .16)); }
    if (big) { // crown up top, signature in the corner
      const c = L.tops[L.seed % L.n]; crown(g, clamp(c[0], t, W - t), clamp(c[1] - t * .95, t * .62, H), t * .46, P.e, P.o);
      if (L.plain) return; const s = layout(L.name, 'tag', W * .17, H * .17); g.save(); g.translate(Math.min(W * .815, L.x2 - W * .08), H * .81); g.rotate(-.06); g.lineCap = g.lineJoin = 'round'; for (const [c, q] of [[P.o, 3.4], ['#fff', 1.3]]) { g.strokeStyle = c; g.lineWidth = s.t * q; g.beginPath(); s.letters.forEach(l => l.strokes.forEach(st => line(g, st))); g.stroke(); } g.restore();
    }
  }
}
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
/* tiling material textures, generated once */
const PAT = {};
{
  const make = (w, h, fn) => { const c = mk(w, h), k = c.getContext('2d'); fn(k, rng(w + h)); return k.createPattern(c, 'repeat'); };
  const speck = (k, r, w, h, a) => { const d = k.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = r() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * r() * a; } k.putImageData(d, 0, 0); };
  PAT.film = make(256, 256, (k, r) => speck(k, r, 256, 256, 60));
  PAT.grain = make(256, 256, (k, r) => { speck(k, r, 256, 256, 90); for (let i = 0; i < 500; i++) { k.fillStyle = r() < .6 ? '#0000002c' : '#ffffff1c'; k.beginPath(); k.arc(r() * 256, r() * 256, r() * 2.4, 0, 7); k.fill(); } });
  PAT.brick = make(256, 192, (k, r) => { k.fillStyle = '#c9bda958'; k.fillRect(0, 0, 256, 192); for (let y = 0, j = 0; y < 192; y += 12, j++) for (let x = j % 2 ? -16 : 0; x < 256; x += 32) { const v = r(); k.clearRect(x + 1, y + 1, 30, 10); k.fillStyle = v < .55 ? `rgba(0,0,0,${v * .5})` : `rgba(255,214,180,${(v - .55) * .38})`; k.fillRect(x + 1, y + 1, 30, 10); k.fillStyle = '#ffffff16'; k.fillRect(x + 1, y + 1, 30, 1.4); k.fillStyle = '#00000048'; k.fillRect(x + 1, y + 9.6, 30, 1.6); } for (let i = 0; i < 2600; i++) { k.fillStyle = r() < .6 ? '#0000002e' : '#ffffff1a'; k.fillRect(r() * 256, r() * 192, 1 + r() * 2, 1 + r()); } });
  PAT.grime = make(512, 512, (k, r) => { for (let i = 0; i < 70; i++) { const x = r() * 512, y = r() * 512, q = 24 + r() * 90, a = .05 + r() * .13, c = r() < .75 ? '14,10,6' : '255,245,225'; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { if (x + dx + q < 0 || x + dx - q > 512 || y + dy + q < 0 || y + dy - q > 512) continue; const e = k.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); e.addColorStop(0, `rgba(${c},${a})`); e.addColorStop(1, `rgba(${c},0)`); k.fillStyle = e; k.fillRect(x + dx - q, y + dy - q, q * 2, q * 2); } } for (let i = 0; i < 700; i++) { k.fillStyle = '#0f0a0630'; k.beginPath(); k.arc(r() * 512, r() * 512, r() * r() * 3, 0, 7); k.fill(); } });
}
const tex = (t, x, y, w, h, k = .25, a = 1, clipL) => { const p = PAT[t]; p.setTransform(new DOMMatrix([k, 0, 0, k, x, y])); g.globalAlpha = a; g.fillStyle = p; const X = clipL === undefined ? x : Math.max(x, clipL); g.fillRect(X, y, w - (X - x), h); g.globalAlpha = 1; };
// paint sinks into whatever it is sprayed on: grain, mortar lines and ribs show through
function age(c, q, t, z = 1) { const k = c.getContext('2d'); k.save(); k.setTransform(q, 0, 0, q, 0, 0); k.globalCompositeOperation = 'source-atop'; const on = (n, s, a) => { PAT[n].setTransform(new DOMMatrix([s * z, 0, 0, s * z, 0, 0])); k.globalAlpha = a; k.fillStyle = PAT[n]; k.fillRect(0, 0, c.width / q, c.height / q); }; on('grain', .3, .55); on('grime', .5, .6); if (t === 'wall' || t === 'roof') on('brick', .25, .6); k.globalAlpha = 1; if (t === 'subway' || t === 'el') for (let y = 0; y < c.height / q; y += 3.7 * z) { k.fillStyle = '#00000020'; k.fillRect(0, y, c.width / q, z); k.fillStyle = '#ffffff20'; k.fillRect(0, y + z, c.width / q, .8 * z); } if (t === 'freight') for (let x = 0; x < c.width / q; x += 8.4 * z) { const e = k.createLinearGradient(x, 0, x + 8.4 * z, 0); e.addColorStop(0, '#ffffff20'); e.addColorStop(1, '#00000048'); k.fillStyle = e; k.fillRect(x, 0, 8.4 * z, c.height / q); } k.restore(); return c; }
const artSeed = p => p.t ? p.d * 5 + Object.keys(SPOTS).indexOf(p.t) + 1 : 0; // every spot gets its own fill-in
function artCanvas(p, w, h, q = 3) { const c = mk(w * q, h * q), g = c.getContext('2d'); g.scale(q, q); renderArt(g, layout(p.n, p.s, w, h, artSeed(p)), PALS[p.p], STYLES[p.s].layers.slice(0, p.l)); return age(c, q, p.t); }
function artInto(cv, p) { const r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); if (!r.width) return; cv.width = r.width * q; cv.height = r.height * q; const g = cv.getContext('2d'); g.scale(q, q); renderArt(g, layout(p.n, p.s, r.width, r.height, artSeed(p)), PALS[p.p], STYLES[p.s].layers.slice(0, p.l ?? 9)); }

/* ───────── sound (all synthesised) ───────── */
const snd = { ac: null, band: null };
function audioOn() {
  if (snd.ac) { if (snd.ac.state !== 'running') snd.ac.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try {
    const ac = snd.ac = new AC(); snd.out = ac.createGain(); snd.out.gain.value = S.snd ? .5 : 0; snd.out.connect(ac.destination);
    const b = snd.noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (f, type) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; g.gain.value = 0; s.connect(fl).connect(g).connect(snd.out); s.start(); return g; };
    snd.spray = loop(5200, 'bandpass'); const city = loop(180, 'lowpass'); city.gain.value = .12;
    const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(); snd.siren = ac.createGain(); snd.siren.gain.value = 0; o.type = 'triangle'; o.frequency.value = 800; l.frequency.value = .45; lg.gain.value = 280; l.connect(lg).connect(o.frequency); o.connect(snd.siren).connect(snd.out); o.start(); l.start();
    snd.band = MUSIC.band(ac, snd.out); snd.band.out.gain.value = S.music ? 1 : 0;
  } catch { snd.ac = null; }
}
const level = (g, v) => g && g.gain.setTargetAtTime(v, snd.ac.currentTime, .05);
function tone(f, dur, vol, type = 'sine', to = f, at = 0) { const ac = snd.ac; if (!ac) return; const t = at || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(snd.out); o.start(t); o.stop(t + dur); }
function hiss(dur, vol, f, at) { const ac = snd.ac; if (!ac) return; const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = snd.noise; fl.type = 'highpass'; fl.frequency.value = f; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + dur); s.connect(fl).connect(g).connect(snd.out); s.start(at, Math.random() * .5); s.stop(at + dur); }
const tune = { list: [], at: 0, region: null };
function cue(step = 1) { // step 0: start the local sound, 1: next beat
  const reg = CITIES[G.city].region; if (tune.region !== reg) { tune.region = reg; tune.list = MUSIC.playlist(reg); tune.at = 0; } else if (step) tune.at = (tune.at + 1) % tune.list.length;
  const b = snd.band; if (b) { const t = snd.ac.currentTime; b.out.gain.cancelScheduledValues(t); b.out.gain.setTargetAtTime(0, t, .07); b.out.gain.setTargetAtTime(S.music ? 1 : 0, t + .42, .02); b.load(tune.list[tune.at], CITIES[G.city].bass, t + .45); } beatName();
}
const beatName = () => { $('beatBtn').textContent = 'Beat: ' + MUSIC.TRACKS[tune.list[tune.at]].name; $('musicBtn').textContent = 'Music ' + (S.music ? 'on' : 'off'); };
function music() { S.music = !S.music; save(); if (snd.band) level(snd.band.out, S.music ? 1 : 0); beatName(); }
function beat() {
  const ac = snd.ac, b = snd.band; if (!b || ac.state !== 'running') return;
  if (!b.key || tune.region !== CITIES[G.city].region) cue(0);
  if (b.next < ac.currentTime - .1) b.next = ac.currentTime + .05;
  if (snd.mood !== G.mode) { snd.mood = G.mode; b.tone({ play: 12000, menu: 5200 }[G.mode] || 700); } // paused: the party is next door
  b.heat = G.mode === 'play' && chasing() ? 2 : 0;
  while (b.next < ac.currentTime + .4) if (b.tick()) { const at = b.next; tune.at = (tune.at + 1) % tune.list.length; b.load(tune.list[tune.at], CITIES[G.city].bass, at); beatName(); }
}

/* ───────── world building ───────── */
const UNDER = 262, STREET = 0, ELY = -150;
function buildCity(id) {
  const C = CITIES[id], r = rng(C.seed || id.charCodeAt(0) * 1013 + id.charCodeAt(1) * 77), street = { y: STREET, x0: 0, x1: 0, street: true };
  const w = { id, lots: [], levels: [street], ladders: [], spots: [], hides: [], cans: [], dist: [], street, home: 0 };
  let x = 60;
  const spot = (d, k, t, sx, lvl, y, sw, sh) => w.spots.push({ id: d + '-' + k, d, t, x: sx, lvl, y, w: sw, h: sh });
  for (let d = 0; d < 5; d++) {
    const x0 = x, kinds = shuffle(['wall', 'alley', 'roof', 'transit', 'shop', 'cop', 'board'], r); if (d === 2) kinds.splice(3, 0, 'home'); kinds.splice(5, 0, 'mark');
    for (const k of kinds) {
      if (k === 'mark') { // kept off the shared random stream so older saves keep their streets
        const lot = { k, x, d, w: LANDMARKS.w, r: 500 + d, m: LANDMARKS[id][d] }; spot(d, k, 'mark', x + lot.w - 92, street, -80, 150, 66); w.hides.push({ x: x + lot.w - 8, lvl: street, k: 'gap' }); w.lots.push(lot); x += lot.w + 6; continue;
      }
      const lot = { k, x, d, col: pick(C.walls, r), r: Math.floor(r() * 1e6), sign: pick(C.signs, r) };
      if (k === 'wall' || k === 'shop' || k === 'home') {
        lot.w = k === 'home' ? 170 : 240 + r() * 50; lot.h = k === 'home' ? 200 : 296 + Math.floor(r() * 3) * 84;
        if (k === 'wall') spot(d, k, 'wall', x + lot.w / 2, street, -86, 168, 74);
        if (k === 'shop') { spot(d, k, 'wall', x + lot.w - 92, street, -84, 140, 64); lot.door = x + 34; w.hides.push({ x: x + 34, lvl: street, k: 'door' }); }
        if (k === 'home') { lot.door = x + 85; w.home = lot.door; }
      } else if (k === 'alley') {
        lot.w = 130; lot.dump = x + 72; w.hides.push({ x: x + 72, lvl: street, k: 'dumpster' }); w.cans.push({ x: x + 22, lvl: street });
      } else if (k === 'roof' || k === 'board') {
        lot.w = 270; lot.h = (k === 'roof' ? 184 : 196) + r() * 16;
        const lv = { y: -lot.h, x0: x + 10, x1: x + lot.w - 10 }; w.levels.push(lv); lot.lvl = lv;
        w.ladders.push({ x: x + 22, top: lv, bot: street }, { x: x + lot.w - 22, top: lv, bot: street });
        if (k === 'roof') { spot(d, k, 'roof', x + 128, lv, -lot.h - 72, 150, 66); w.hides.push({ x: x + 226, lvl: lv, k: 'vent' }); }
        else { spot(d, k, 'board', x + 135, lv, -lot.h - 116, 200, 84); w.cans.push({ x: x + 200, lvl: lv }); }
      } else if (k === 'cop') { lot.w = 210; lot.car = x + 105; spot(d, k, 'cop', x + 101, street, -35, 74, 23); }
      else {
        const t = lot.t = C.transit[d]; lot.w = 500;
        const lv = t === 'freight' ? street : { y: t === 'el' ? ELY : UNDER, x0: x + 8, x1: x + lot.w - 8 }; lot.lvl = lv;
        if (lv !== street) { w.levels.push(lv); const A = x + 26, B = x + lot.w - 26; w.ladders.push(...(t === 'el' ? [{ x: A, top: lv, bot: street }, { x: B, top: lv, bot: street }] : [{ x: A, top: street, bot: lv }, { x: B, top: street, bot: lv }])); }
        const y = lv.y - (t === 'freight' ? 88 : 60), h = t === 'freight' ? 62 : 44;
        spot(d, 'car1', t, x + 145, lv, y, 172, h); spot(d, 'car2', t, x + 355, lv, y, 172, h);
        w.hides.push({ x: x + 250, lvl: lv, k: t === 'freight' ? 'gap' : 'pillar' }); w.cans.push({ x: x + 90 + r() * 300, lvl: lv });
      }
      w.lots.push(lot); x += lot.w + (k === 'transit' ? 0 : 6);
    }
    w.dist.push({ x0, x1: x, name: C.districts[d] });
  }
  w.w = x + 60; street.x0 = 24; street.x1 = w.w - 24;
  for (const s of w.spots) { const p = done(id)[s.id]; if (p) s.art = p; } // painted for real when it first scrolls into view
  return w;
}

/* ───────── game state ───────── */
const G = { mode: 'menu', city: 'nyc', t: 0, cam: { x: 0, y: 0, s: 1 } };
let W; // world
const mkGuy = (kind, x, lvl, o = {}) => ({ kind, x, lvl, y: lvl.y, dir: Math.random() < .5 ? 1 : -1, lad: null, st: 'walk', tm: 1 + Math.random() * 4, see: 0, ph: Math.random() * 6, home: x, sp: 0, ...o });
function populate() {
  W.cops = []; W.peds = []; W.cars = [];
  const cop = (x, l) => { if (Math.abs(x - W.home) > 380) W.cops.push(mkGuy('cop', x, l)); };
  for (const lot of W.lots) { if (lot.k === 'cop') cop(lot.x + (Math.random() < .5 ? -110 : 330), W.street); if (lot.k === 'transit' && lot.d % 2 === 0) cop(lot.x + 420, lot.lvl); }
  const looks = [['#c8a14e', '#2b3440'], ['#8c4a5e', '#1f2a38'], ['#4d7a6c', '#332a24'], ['#b9b2a2', '#3a2230'], ['#5a6fa0', '#22252b']];
  for (let x = 300; x < W.w - 200; x += 400 + Math.random() * 260) { const c = pick(looks); W.peds.push(mkGuy('ped', x, W.street, { top: c[0], leg: c[1], nosy: Math.random() < .6, skin: pick(['#e0ac83', '#8a5a3c', '#c68a5e', '#5d3b28']) })); }
  for (const lot of W.lots) if (lot.k === 'transit' && lot.t !== 'freight') { const c = pick(looks); W.peds.push(mkGuy('ped', lot.x + 300, lot.lvl, { top: c[0], leg: c[1], nosy: true, skin: '#a87450' })); }
}
let P;
function startNight(city) {
  if (city !== G.city) sprites.clear(); G.city = city; W = buildCity(city); populate();
  P = mkGuy('me', W.home + 40, W.street, { dir: 1, hid: null, cans: 10, seenHide: false, auto: 0 });
  Object.assign(G, { mode: 'play', t: 0, clock: 0, heat: 0, carry: 0, log: [], cruiser: 14, paint: null, shake: 0, near: {}, lastD: -1, bustT: 0, unseen: true, heliT: 0, mark: null });
  W.cans.forEach(c => c.got = false);
  $('menu').hidden = true; $('hud').hidden = $('acts').hidden = false; hudKey = '';
  if (!S.seen) { S.seen = true; save(); help(); } else toast('Get up. Get home before dawn.');
}
const NIGHT = 370;
const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2300); };
const addHeat = n => { G.heat = clamp(G.heat + n, 0, 5); G.unseen = false; };

/* ───────── movement & AI ───────── */
const inp = { x: 0, y: 0, keys: {} };
const chasing = () => W.cops.some(c => c.st === 'chase');
const targetLvl = () => P.lad ? (P.y < (P.lad.top.y + P.lad.bot.y) / 2 ? P.lad.top : P.lad.bot) : P.lvl;
function climb(a, v, dt) {
  a.y += v * dt; a.ph += Math.abs(v) * dt * .12;
  const l = a.lad; if (a.y <= l.top.y && v < 0) { a.y = l.top.y; a.lvl = l.top; a.lad = null; return true; }
  if (a.y >= l.bot.y && v > 0) { a.y = l.bot.y; a.lvl = l.bot; a.lad = null; return true; }
}
function walk(a, dx, dt) { if (dx) a.dir = Math.sign(dx); const nx = clamp(a.x + dx * dt, a.lvl.x0, a.lvl.x1), hit = nx !== a.x + dx * dt; a.x = nx; const o = a.ph; a.ph += Math.abs(dx) * dt * (Math.abs(dx) > 100 ? .066 : .115); a.sp = Math.abs(dx); if (a === P && snd.ac && Math.floor(o / Math.PI) !== Math.floor(a.ph / Math.PI)) hiss(.06, a.sp > 100 ? .16 : .05, 700, snd.ac.currentTime); return hit; }
function goTo(c, x, lvl, sp, dt) { // everyone routes through the street
  if (c.lad) { climb(c, c.cd * sp * .55, dt); return false; }
  if (c.lvl !== lvl) {
    let best = null, bd = 1e9;
    for (const l of W.ladders) { const a = l.top === c.lvl ? l.bot : l.bot === c.lvl ? l.top : null; if (!a || (c.lvl === W.street && a !== lvl)) continue; const d = Math.abs(l.x - c.x); if (d < bd) { bd = d; best = l; } }
    if (!best) return true;
    if (bd < 5) { c.x = best.x; c.lad = best; c.cd = best.top === c.lvl ? 1 : -1; } else walk(c, Math.sign(best.x - c.x) * sp, dt);
    return false;
  }
  if (Math.abs(x - c.x) < 6) { c.sp = 0; return true; }
  walk(c, Math.sign(x - c.x) * sp, dt); return false;
}
const hidden = () => P.hid && !P.seenHide;
const spots = (a, range) => !hidden() && !a.lad && Math.abs(a.y - P.y) < 42 && (P.x - a.x) * a.dir > -14 && Math.abs(P.x - a.x) < range;
function setChase(c) { if (c.st === 'chase') return; if (!chasing()) { toast('Cops! Run, climb or hide'); buzz('heavy'); tone(900, .3, .25, 'square', 500); } c.st = 'chase'; c.lost = 0; addHeat(.7); }
function updCop(c, dt) {
  const boost = CITIES[G.city].cops, painting = G.paint?.live;
  c.sp = 0;
  if (c.st === 'chase') {
    const v = spots({ ...c, dir: Math.sign(P.x - c.x) || 1 }, 380);
    c.lost = v ? 0 : c.lost + dt;
    if (v) { c.lx = P.x; c.ll = P.lvl; }
    if (c.lost > (hidden() ? .3 : 4)) { c.st = 'search'; c.tm = 6; return; }
    goTo(c, hidden() ? c.lx : P.x, hidden() ? c.ll : targetLvl(), (158 + G.heat * 3) * boost, dt);
    if (!hidden() && Math.abs(c.x - P.x) < 15 && Math.abs(c.y - P.y) < 24) G.bustT += dt * 1.0; // brief grab window
    return;
  }
  const range = painting ? 210 : 165;
  if (spots(c, range) && (painting || G.heat >= 1)) { c.see += dt * (painting ? 1.7 : 1.1) * (Math.abs(P.x - c.x) < 80 ? 2 : 1); if (c.see >= 1) setChase(c); }
  else c.see = Math.max(0, c.see - dt * .7);
  if (c.st !== 'search' && P.sp > 130 && !P.hid && Math.abs(c.y - P.y) < 42 && Math.abs(c.x - P.x) < 120 && (P.x - c.x) * c.dir < 0) { c.dir *= -1; c.st = 'idle'; c.tm = 2; } // hears you running
  if (c.see > .15) return; // stops and stares
  if (c.st === 'search') {
    if (goTo(c, c.lx, c.ll, 105 * boost, dt)) { c.tm -= dt; if (Math.floor(c.tm * 1.1) % 2) c.dir = 1; else c.dir = -1; if (c.tm < 0) { c.st = 'walk'; c.home = c.x; c.tm = 3; } }
    return;
  }
  c.tm -= dt;
  if (c.st === 'idle') { if (c.tm < 0) { c.st = 'walk'; c.dir *= -1; c.tm = 3 + Math.random() * 4; } }
  else if (walk(c, c.dir * 46, dt) || (c.x - c.home) * c.dir > 260 || c.tm < 0) { c.st = 'idle'; c.tm = 1 + Math.random() * 1.6; }
}
function updPed(p, dt) {
  p.sp = 0;
  if (p.st === 'call') { p.tm -= dt; if (p.tm < 0) { p.st = 'walk'; p.tm = 6; p.nosy = false; } return; }
  if (p.nosy && G.paint?.live && spots(p, 175)) {
    p.see += dt / 3.2;
    if (p.see >= 1) { p.see = 0; p.st = 'call'; p.tm = 3; toast('Someone called the cops'); buzz('heavy'); addHeat(1.2); dispatch(1); }
    return;
  }
  p.see = Math.max(0, p.see - dt * .5); p.tm -= dt;
  if (walk(p, p.dir * 38, dt) || p.tm < 0) { p.dir *= -1; p.tm = 6 + Math.random() * 10; }
}
function dispatch(n) {
  const x = P.x, l = targetLvl();
  for (let i = 0; i < n && W.cops.length < 16; i++) { const side = x < 700 ? 1 : x > W.w - 700 ? -1 : Math.random() < .5 ? -1 : 1; W.cops.push(mkGuy('cop', clamp(x + side * 480, 40, W.w - 40), W.street, { st: 'search', lx: x, ll: l, tm: 7, extra: true })); }
}
function updPlayer(dt) {
  P.sp = 0;
  const kx = (inp.keys.ArrowRight || inp.keys.KeyD ? 1 : 0) - (inp.keys.ArrowLeft || inp.keys.KeyA ? 1 : 0), ky = (inp.keys.ArrowDown || inp.keys.KeyS ? 1 : 0) - (inp.keys.ArrowUp || inp.keys.KeyW ? 1 : 0);
  const ix = clamp(inp.x + kx, -1, 1), iy = clamp(inp.y + ky, -1, 1);
  if (G.paint) return;
  if (P.hid) { if (Math.abs(ix) > .4) unhide(); else return; }
  if (P.lad) {
    if (Math.abs(iy) > .4) P.auto = Math.sign(iy);
    if (climb(P, P.auto * 135, dt)) { P.auto = 0; P.block = true; }
    return;
  }
  if (Math.abs(iy) < .3) P.block = false;
  if (Math.abs(iy) > .55 && Math.abs(iy) > Math.abs(ix) && !P.block) { const l = ladderNear(iy < 0 ? -1 : 1); if (l) return mount(l); }
  if (Math.abs(ix) > .15) walk(P, ix * 192, dt);
}
const ladderNear = dir => W.ladders.find(l => Math.abs(l.x - P.x) < 26 && ((dir <= 0 && l.bot === P.lvl) || (dir >= 0 && l.top === P.lvl)));
function mount(l) { P.auto = l.top === P.lvl ? 1 : -1; P.lad = l; P.x = l.x; }
const unhide = () => { P.hid = null; P.seenHide = false; };
function hide(h) {
  P.seenHide = W.cops.some(c => c.st === 'chase' && c.lost < .4 && Math.abs(c.x - P.x) < 150 && Math.abs(c.y - P.y) < 42);
  P.hid = h; P.x = h.x; toast(P.seenHide ? 'They saw you. Move!' : 'Out of sight');
}
function update(dt) {
  G.t += dt;
  if (G.mode !== 'play') return;
  G.clock += dt; if (G.clock >= NIGHT) return endNight('dawn');
  updPlayer(dt); const wasBust = G.bustT;
  W.cops.forEach(c => updCop(c, dt)); W.peds.forEach(p => updPed(p, dt));
  if (G.bustT === wasBust) G.bustT = Math.max(0, G.bustT - dt); if (G.bustT > .28) return endNight('bust');
  W.cops = W.cops.filter(c => !(c.extra && c.st !== 'chase' && Math.abs(c.x - P.x) > 800));
  if (!chasing()) G.heat = Math.max(0, G.heat - dt / (hidden() ? 6 : 16));
  // cruiser
  G.cruiser -= dt;
  if (G.cruiser < 0 && !W.cars.length) { const dir = Math.random() < .5 ? 1 : -1; W.cars.push({ x: P.x - dir * 620, dir, stop: 0 }); G.cruiser = 22 + Math.random() * 14; }
  for (const c of W.cars) {
    if (c.stop > 0) { c.stop -= dt; continue; }
    c.x += c.dir * 190 * dt; const ahead = (P.x - c.x) * c.dir;
    if (!c.used && !hidden() && P.lvl === W.street && !P.lad && ahead > 0 && ahead < 190 && (G.paint?.live || G.heat >= 1.5)) { c.used = true; c.stop = 9; const k = mkGuy('cop', c.x, W.street, { extra: true, lx: P.x, ll: P.lvl }); W.cops.push(k); setChase(k); }
  }
  W.cars = W.cars.filter(c => Math.abs(c.x - P.x) < 900);
  // helicopter
  if (G.heat >= 3) { G.heli = lerp(G.heli ?? P.x - 500, P.x + Math.sin(G.t * .7) * 230, dt * 1.2); const on = Math.abs(G.heli - P.x) < 42 && P.y <= 0 && !P.hid; G.heliT = on ? G.heliT + dt : 0; if (G.heliT > .7) { G.heliT = -4; toast('Chopper has you lit'); addHeat(.4); dispatch(1); W.cops.forEach(c => { if (Math.abs(c.x - P.x) < 600) { c.lx = P.x; c.ll = targetLvl(); setChase(c); } }); } } else G.heli = undefined;
  for (const c of W.cans) if (!c.got && c.lvl === P.lvl && !P.lad && Math.abs(c.x - P.x) < 18 && P.cans < 12) { c.got = true; P.cans = Math.min(12, P.cans + 4); toast('Racked 4 cans'); tone(700, .12, .2, 'square', 1200); buzz('light'); }
  const d = W.dist.findIndex(d => P.x < d.x1); if (d !== G.lastD && d >= 0) { if (G.lastD >= 0) toast(W.dist[d].name); G.lastD = d; }
  const mk0 = W.lots.find(l => l.m && P.x > l.x && P.x < l.x + l.w); if (mk0 !== G.mark) { G.mark = mk0; if (mk0 && !P.lad) toast(mk0.m.name); }
  G.near = P.lad || P.hid ? {} : { spot: W.spots.filter(s => s.lvl === P.lvl && Math.abs(s.x - P.x) < s.w / 2 + 6).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0], hide: W.hides.find(h => h.lvl === P.lvl && Math.abs(h.x - P.x) < 30), lad: ladderNear(0), home: P.lvl === W.street && Math.abs(P.x - W.home) < 28 && (G.log.length || G.clock > 20) };
}

/* ───────── painting ───────── */
const placeName = (t, c, d) => t === 'mark' ? LANDMARKS[c][d].name : SPOTS[t][0];
const value = (sp, s) => STYLES[s].base * complexity(S.name) * SPOTS[sp.t][1];
function openPaint() {
  const sp = G.near.spot; if (!sp || G.paint) return;
  G.paint = { sp, live: false }; P.x = clamp(P.x, sp.x - sp.w * .4, sp.x + sp.w * .4);
  $('panel').hidden = $('pick').hidden = false; $('spray').hidden = $('acts').hidden = true;
  $('spotName').textContent = placeName(sp.t, G.city, sp.d) + ' ×' + SPOTS[sp.t][1];
  drawPick();
}
function drawPick() {
  const sp = G.paint.sp, old = done(G.city)[sp.id], box = $('styles'), tot = S.rep + G.carry; box.textContent = '';
  ORDER.forEach((k, i) => {
    const st = STYLES[k], b = document.createElement('button'), cv = document.createElement('canvas'), n = document.createElement('b'), q = document.createElement('span'); b.id = 'st-' + k;
    n.textContent = st.name; let why = '';
    if (i >= SPOTS[sp.t][2]) why = 'Too big for a car door'; else if (tot < st.unlock) why = 'Unlocks at ' + fmt(st.unlock); else if (old && ORDER.indexOf(old.s) >= i && old.l >= STYLES[old.s].layers.length) why = 'Already up here'; else if (P.cans < st.cans) why = 'Needs ' + st.cans + ' cans';
    q.textContent = why || fmt(value(sp, k)) + ' pts, ' + st.cans + (st.cans > 1 ? ' cans' : ' can'); b.disabled = !!why;
    b.append(cv, n, q); b.onclick = () => startSpray(k); box.append(b); artInto(cv, { n: S.name, s: k, p: S.pal, t: sp.t, d: sp.d });
  });
  const pl = $('pals'); pl.textContent = '';
  PALS.forEach((p, i) => { const b = document.createElement('button'); b.id = 'pal-' + i; b.setAttribute('aria-label', p.n); b.setAttribute('aria-pressed', i === S.pal); b.style.background = `linear-gradient(90deg,${p.a} 0 34%,${p.b} 34% 67%,${p.d} 67%)`; b.onclick = () => { S.pal = i; save(); drawPick(); }; pl.append(b); });
}
function startSpray(k) {
  const p = G.paint, st = STYLES[k]; Object.assign(p, { k, i: 0, live: true, q: [], n: S.name, pal: S.pal, down: false }); P.cans -= st.cans;
  $('pick').hidden = true; $('spray').hidden = false;
  $('steps').innerHTML = st.layers.map(() => '<i></i>').join('');
  const cv = $('wall'), r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), asp = p.sp.w / p.sp.h;
  p.cw = r.width; p.ch = r.height; p.dq = q; cv.width = r.width * q; cv.height = r.height * q;
  p.aw = Math.min(r.width - 8, (r.height - 8) * asp); p.ah = p.aw / asp; if (p.ah < r.height * .6) p.ah = Math.min(r.height - 8, p.ah * 1.25);
  p.ox = (r.width - p.aw) / 2; p.oy = (r.height - p.ah) / 2; p.L = layout(p.n, k, p.aw, p.ah, artSeed(p.sp)); p.full = mk(p.aw * q, p.ah * q); p.prev = mk(p.aw * q, p.ah * q); p.next = mk(p.aw * q, p.ah * q); p.mask = mk(p.aw * q, p.ah * q); p.tmp = mk(p.aw * q, p.ah * q); p.over = []; p.runs = []; p.z = p.aw / p.sp.w;
  tone(300, .06, .2, 'square', 900); beginLayer();
}
const redraw = (cv, p, ls) => { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(p.dq, 0, 0, p.dq, 0, 0); renderArt(g, p.L, PALS[p.pal], ls); age(cv, p.dq, p.sp.t, p.z); };
function beginLayer() {
  const p = G.paint, ls = STYLES[p.k].layers, kind = p.kind = ls[p.i]; redraw(p.prev, p, ls.slice(0, p.i)); redraw(p.next, p, ls.slice(0, p.i + 1));
  const m = p.mask.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, p.mask.width, p.mask.height); m.setTransform(p.dq, 0, 0, p.dq, 0, 0); m.lineCap = m.lineJoin = 'round';
  const t = p.L.t; p.R = kind === 'ink' ? Math.max(t * 1.3, 15) : Math.max(t * { fill: 1.05, outline: .8, depth: 1.2, cloud: 2, shine: 1 }[kind], 16);
  p.pts = []; if (kind === 'shine') p.pts = p.L.stars.map(s => [s[0], s[1], 0]);
  else p.L.letters.forEach(l => l.strokes.forEach(st => { for (let i = 1; i < st.length; i++) { const a = st[i - 1], b = st[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(7, p.R * .5))); for (let j = i > 1 ? 1 : 0; j <= n; j++) p.pts.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n), 0]); } }));
  if (kind !== 'shine') { let q = null; p.pts = p.pts.filter((a, i) => !q || i === p.pts.length - 1 || Math.hypot(a[0] - q[0], a[1] - q[1]) > p.R * .4 ? (q = a, true) : false); } // even guide dots
  p.good = p.bad = p.cov = 0; $('stepName').textContent = STEP[kind][0]; $('stepTip').textContent = STEP[kind][1]; p.dirty = true;
}
const stamp = (() => { const c = mk(128, 128), k = c.getContext('2d'), q = k.createRadialGradient(64, 64, 0, 64, 64, 62), r = rng(2); q.addColorStop(0, '#000'); q.addColorStop(.62, '#000000e8'); q.addColorStop(.82, '#00000050'); q.addColorStop(1, '#0000'); k.fillStyle = q; k.fillRect(0, 0, 128, 128); for (let i = 0; i < 260; i++) { const a = r() * 7, d = 46 + r() * 17; k.fillStyle = '#000000b0'; k.beginPath(); k.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, .5 + r() * 1.1, 0, 7); k.fill(); } return c; })();
function stampSpray(m, x0, y0, x1, y1, R) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (R * .22))); for (let i = 1; i <= n; i++) { m.save(); m.translate(lerp(x0, x1, i / n), lerp(y0, y1, i / n)); m.rotate(Math.random() * 7); m.drawImage(stamp, -R, -R, R * 2, R * 2); m.restore(); } }
function sprayTo(x, y, first) {
  const p = G.paint; if (!p?.live) return; x -= p.ox; y -= p.oy;
  const lx = first ? x : p.px, ly = first ? y : p.py, len = Math.hypot(x - lx, y - ly), n = Math.max(1, Math.ceil(len / (p.R * .4)));
  const m = p.mask.getContext('2d');
  if (p.kind === 'shine') { if (first) { let hit = false; p.pts.forEach(q => { if (!q[2] && Math.hypot(q[0] - x, q[1] - y) < 34) { q[2] = 1; hit = true; m.beginPath(); m.arc(q[0], q[1], p.L.t * 1.2, 0, 7); m.fill(); } }); hit ? (p.good += 10, tone(1300, .1, .15, 'sine', 2100), buzz('light')) : p.bad += 6; } }
  else {
    stampSpray(m, lx, ly, x, y, p.R * 1.22);
    for (let i = 1; i <= n; i++) { const sx = lerp(lx, x, i / n), sy = lerp(ly, y, i / n); let near = 1e9; for (const q of p.pts) { const d = Math.hypot(q[0] - sx, q[1] - sy); if (d < near) near = d; if (d < p.R) q[2] = 1; } const w = Math.max(len / n, .5); if (near < p.R * 1.05) p.good += w; else { p.bad += w; if (p.over.length < 260 && Math.random() < .7) p.over.push([sx, sy, p.R * (.2 + Math.random() * .25)]); } }
  }
  p.px = x; p.py = y; p.cov = p.pts.filter(q => q[2]).length / p.pts.length; p.dirty = true;
  if (p.cov >= (p.kind === 'shine' ? 1 : p.kind === 'ink' ? .95 : .92)) finishLayer();
}
function finishLayer() {
  const p = G.paint, r = p.good / Math.max(1, p.good + p.bad); p.q.push(clamp((r - .45) / .5, 0, 1)); p.i++; p.down = false; buzz('medium'); tone(520, .14, .2, 'triangle', 1040);
  if (p.i >= STYLES[p.k].layers.length) commit(); else beginLayer();
}
function commit() {
  const p = G.paint, st = STYLES[p.k], sp = p.sp, n = p.i;
  if (n > 0) {
    const q = p.q.reduce((a, b) => a + b, 0) / n, old = done(G.city)[sp.id], share = n / st.layers.length, pts = Math.round(value(sp, p.k) * share * (share < 1 ? .7 : 1) * (.6 + .6 * q) * (1 + Math.floor(G.heat) * .1) / 10) * 10, gain = Math.max(0, pts - (old?.pts || 0));
    if (!old || pts >= old.pts) {
      const before = progress(G.city); done(G.city)[sp.id] = { n: p.n, s: p.k, p: p.pal, l: n, q, pts, t: sp.t, d: sp.d }; sp.art = artCanvas(done(G.city)[sp.id], sp.w, sp.h);
      G.carry += gain; S.carry = G.carry; G.log.push({ t: SPOTS[sp.t][0], s: st.name, gain }); const now = progress(G.city);
      if (now.all && !before.all) { S.crown[G.city] = true; toast('ALL CITY! You run ' + CITIES[G.city].name); }
      else if (now.d[sp.d] >= NEED && before.d[sp.d] < NEED) toast('You own ' + W.dist[sp.d].name + '  +' + fmt(gain));
      else toast((share < 1 ? 'Unfinished' : q > .93 ? 'Burner!' : q > .7 ? 'Clean' : q > .4 ? 'It runs' : 'Drippy') + '  +' + fmt(gain));
      save();
    } else toast('The old one was better');
  } else toast('Nothing up. Paint wasted.');
  closePaint();
}
function closePaint() { G.paint = null; $('panel').hidden = true; $('acts').hidden = G.mode !== 'play'; if (snd.ac) level(snd.spray, 0); }
const paintCol = p => { const c = PALS[p.pal]; return { ink: c.b, fill: c.b, outline: c.o, depth: c.d, cloud: c.k, shine: '#ffffff' }[p.kind]; };
function drawWall(dt = 0) {
  { // hold the can still and the paint runs
    const p = G.paint; if (p?.live) { if (p.down && p.kind !== 'shine') { const m = Math.hypot(p.px - (p.hx ?? 0), p.py - (p.hy ?? 0)) > 7; if (m) { p.hx = p.px; p.hy = p.py; p.hold = 0; } else p.hold = (p.hold || 0) + dt; if (p.hold > .4) { p.hold = -.4; p.bad += 10; p.runs.push({ x: p.px + (Math.random() - .5) * p.R * .8, y: p.py, l: 0, max: 18 + Math.random() * 50, w: 2 + Math.random() * 2 }); } } for (const d of p.runs) if (d.l < d.max) { d.l += dt * (6 + (d.max - d.l) * .9); p.dirty = true; if (d.max - d.l < .5) d.l = d.max; } }
  }
  const p = G.paint; if (!p?.live) return; if (!p.dirty && p.kind !== 'shine') return; p.dirty = false;
  const cv = $('wall'), g = cv.getContext('2d'), q = p.dq; g.setTransform(q, 0, 0, q, 0, 0);
  if (!p.bg) { p.bg = mk(cv.width, cv.height); const k = p.bg.getContext('2d'); k.scale(q, q); surface(k, p.sp.t, p.cw, p.ch, p.z, p.ox, p.oy); } g.drawImage(p.bg, 0, 0, p.cw, p.ch);
  g.save(); g.translate(p.ox, p.oy); g.drawImage(p.prev, 0, 0, p.aw, p.ah);
  for (const o of p.over) glow(o[0], o[1], o[2] * 2.6, paintCol(p), .16, o[2] * 2.6, g);
  // the finished layer shows only where you've sprayed
  const t = p.tmp.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, p.tmp.width, p.tmp.height); t.drawImage(p.next, 0, 0); t.globalCompositeOperation = 'destination-in'; t.drawImage(p.mask, 0, 0); g.drawImage(p.tmp, 0, 0, p.aw, p.ah);
  g.strokeStyle = g.fillStyle = paintCol(p); g.lineCap = 'round'; for (const d of p.runs) { g.lineWidth = d.w; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x, d.y + d.l); g.stroke(); g.beginPath(); g.arc(d.x, d.y + d.l, d.w * .8, 0, 7); g.fill(); }
  if (p.kind === 'shine') { p.pts.forEach(s => { if (!s[2]) { g.fillStyle = '#fff'; star(g, s[0], s[1], 17 + Math.sin(G.t * 7) * 4); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.stroke(); } }); }
  else for (const [w, c] of [[4.4, '#00000070'], [2, '#fffdf2e0']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < p.pts.length; i++) { const s = p.pts[i], n = p.pts[i + 1]; if (s[2]) continue; g.moveTo(s[0], s[1]); g.lineTo(s[0] + .1, s[1]); if (n && !n[2] && Math.hypot(n[0] - s[0], n[1] - s[1]) < Math.max(9, p.R * .8)) g.lineTo(lerp(s[0], n[0], .62), lerp(s[1], n[1], .62)); } g.stroke(); } // chalk sketch still to cover
  g.restore();
  [...$('steps').children].forEach((e, i) => e.style.setProperty('--p', i < p.i ? '100%' : i === p.i ? p.cov * 100 + '%' : '0%'));
}
function surface(k, t, w, h, z, ox, oy) { // same materials as the street, up close
  const on = (n, s, a) => { PAT[n].setTransform(new DOMMatrix([s * z, 0, 0, s * z, ox, oy])); k.globalAlpha = a; k.fillStyle = PAT[n]; k.fillRect(0, 0, w, h); k.globalAlpha = 1; };
  k.fillStyle = { wall: '#989488', roof: '#8f8a7e', board: '#cfc7b2', mark: '#9c7b50', subway: '#a4abad', el: '#a4abad', freight: '#7d3f2b', cop: '#dcddd8' }[t]; k.fillRect(0, 0, w, h);
  if (t === 'wall' || t === 'roof') on('brick', .25, .9);
  if (t === 'subway' || t === 'el') for (let y = oy % (3.7 * z) - 3.7 * z; y < h; y += 3.7 * z) { const e = k.createLinearGradient(0, y, 0, y + 3.7 * z); e.addColorStop(0, '#00000038'); e.addColorStop(.35, '#ffffff38'); e.addColorStop(1, '#00000010'); k.fillStyle = e; k.fillRect(0, y, w, 3.7 * z); }
  if (t === 'mark') for (let x = ox % (37.5 * z) - 37.5 * z; x < w; x += 37.5 * z) { k.fillStyle = '#0006'; k.fillRect(x, 0, 2, h); k.strokeStyle = '#5a3d1e40'; k.lineWidth = 1.2; for (let i = 1; i < 7; i++) { k.beginPath(); k.moveTo(x + i * 5.4 * z, 0); k.quadraticCurveTo(x + i * 5.4 * z + 9 * Math.sin(i + x), h / 2, x + i * 5.4 * z, h); k.stroke(); } }
  if (t === 'freight') for (let x = ox % (8.4 * z) - 8.4 * z; x < w; x += 8.4 * z) { const e = k.createLinearGradient(x, 0, x + 8.4 * z, 0); e.addColorStop(0, '#ffffff24'); e.addColorStop(1, '#00000050'); k.fillStyle = e; k.fillRect(x, 0, 8.4 * z, h); }
  on('grain', .3, .9); on('grime', .6, 1); const v = k.createRadialGradient(w * .5, h * .42, h * .2, w * .5, h * .5, w * .75); v.addColorStop(0, '#fff2d61c'); v.addColorStop(1, '#0a0c10a8'); k.fillStyle = v; k.fillRect(0, 0, w, h);
}

/* ───────── drawing the city ─────────
   1. each lot is painted once, in neutral light, into a cached sprite
   2. the scene is composed, then multiplied by a low-res light map (street lamps, windows, torches, sirens)
   3. bulbs, haze, weather and film grain go on top                                                        */
const cv = $('game'); let g = cv.getContext('2d'), vw = 0, vh = 0, dpr = 1;
const lm = mk(8, 8), lg = lm.getContext('2d'); let vig = null;
const sprites = new Map();
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1); vw = innerWidth; vh = innerHeight; cv.width = vw * dpr; cv.height = vh * dpr; lm.width = Math.ceil(vw / 4); lm.height = Math.ceil(vh / 4); sprites.clear();
  vig = mk(128, 128); const k = vig.getContext('2d'), q = k.createRadialGradient(64, 58, 36, 64, 64, 92); q.addColorStop(0, '#0000'); q.addColorStop(1, '#00000078'); k.fillStyle = q; k.fillRect(0, 0, 128, 128);
}
const paintTo = (c, fn) => { const old = g; g = c.getContext('2d'); try { fn(); } finally { g = old; } };
const shade = (hex, k) => { const n = parseInt(hex.slice(1, 7), 16), f = v => clamp(Math.round(v * k), 0, 255); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };
const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.fill(); };
const disc = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const grad = (x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
const text = (s, x, y, size, col, al = 'center') => { g.font = `800 ${size}px 'Barlow Condensed',sans-serif`; g.textAlign = al; g.fillStyle = col; g.fillText(s, x, y); };
const softs = {};
const soft = col => softs[col] || (softs[col] = (() => { const c = mk(128, 128), k = c.getContext('2d'), q = k.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 'ff'], [.12, 'c8'], [.3, '72'], [.55, '2a'], [.8, '0a'], [1, '00']].forEach(([s, a]) => q.addColorStop(s, col + a)); k.fillStyle = q; k.fillRect(0, 0, 128, 128); return c; })());
const glow = (x, y, r, col, a = 1, ry = r, c = g) => { c.globalAlpha = a; c.drawImage(soft(col), x - r, y - ry, r * 2, ry * 2); c.globalAlpha = 1; };

const AMB = { nyc: [.54, .6, .64], la: [.68, .56, .56], chi: [.66, .57, .5], msp: [.54, .62, .76] };
const LAMP = { nyc: '#ffc27a', la: '#ffb566', chi: '#ffa850', msp: '#ffe6c4' };
const WET = { nyc: .6, la: .14, chi: .68, msp: .3 };
const SKY = { nyc: ['#0b151c', '#213840', '#6b6650'], la: ['#1a1220', '#4d3040', '#a5633f'], chi: ['#13131a', '#3a302c', '#94643a'], msp: ['#101c30', '#2f4763', '#7c8a98'] };
for (const c in METROS.look) { const q = METROS.look[c]; SKY[c] = q.sky; AMB[c] = q.amb; LAMP[c] = q.lamp; WET[c] = q.wet; }
const un = hex => { const n = parseInt(hex.slice(1), 16), a = AMB[G.city]; return '#' + [n >> 16, n >> 8 & 255, n & 255].map((v, i) => clamp(Math.round(v / a[i]), 0, 255).toString(16).padStart(2, '0')).join(''); }; // pre-brighten what the light map will darken

const FAR = { // skyline silhouettes [x, width, height, top]
  nyc: [[-40, 60, 150], [-26, 34, 206], [-16, 14, 236], [-2, 3, 285], [60, 44, 130], [112, 36, 172], [160, 40, 176], [168, 24, 212], [178, 4, 262], [214, 50, 140], [276, 30, 196], [316, 54, 122], [380, 40, 160], [430, 34, 226], [474, 60, 134], [544, 44, 178], [600, 38, 120], [650, 52, 158], [712, 34, 190], [756, 60, 128], [826, 44, 150]],
  la: [[380, 40, 160], [424, 48, 204], [430, 36, 216], [478, 40, 150], [524, 34, 186], [564, 52, 118], [624, 30, 134]],
  chi: [[-44, 84, 170], [-44, 56, 226], [-22, 34, 268], [-14, 3, 322], [4, 3, 322], [56, 40, 150], [104, 50, 128], [160, 34, 190], [202, 60, 110], [270, 46, 224], [276, 34, 240], [282, 3, 292], [300, 3, 292], [330, 44, 166], [384, 40, 204], [430, 60, 140], [500, 36, 184], [546, 50, 126], [606, 40, 170], [656, 60, 118], [726, 36, 156], [772, 50, 130]],
  msp: [[-26, 50, 230], [34, 42, 206], [90, 46, 188], [98, 30, 200], [146, 50, 120], [206, 40, 150], [560, 60, 90], [640, 44, 112], [700, 50, 84]],
};
const skyline = c => FAR[c] || (FAR[c] = (() => { const r = rng(CITIES[c].seed), mid = 250 + r() * 260, peak = 70 + r() * 90, out = []; for (let x = -50; x < 840; x += 30 + r() * 22) { const e = Math.exp(-(((x - mid) / 190) ** 2)); out.push([x, 28 + r() * 32, 74 + r() * 50 + e * peak * (.5 + r())]); } return out; })());
function layer(city, kind, v) {
  const id = city + kind + v, hit = sprites.get(id); if (hit) return hit; const w = kind === 'far' ? 900 : 420, h = 360, k = dpr, c = mk(w * k, h * k), r = rng(v * 71 + 11), S0 = SKY[city], a = AMB[city];
  paintTo(c, () => {
    g.scale(k, k); g.translate(0, h); const base = un(kind === 'far' ? shade(S0[1], 1.12) : shade(S0[1], .62));
    const tower = (x, bw, bh, lit) => {
      box(base, x, -bh, bw, bh); box('#ffffff0a', x, -bh, bw * .3, bh); box('#00000022', x + bw * .75, -bh, bw * .25, bh);
      const px = kind === 'far' ? 3.4 : 6, py = kind === 'far' ? 5 : 9.5; for (let yy = -bh + 5; yy < -8; yy += py) { const row = r() < .08 ? .5 : lit; for (let xx = x + 3; xx < x + bw - 3; xx += px) { const q = r(); if (q < row) { g.globalAlpha = .35 + r() * .65; box(q < row * .75 ? '#ffd9a0' : '#cfe4ff', xx, yy, px * .5, py * .42); g.globalAlpha = 1; } } }
    };
    if (kind === 'far') { if (city === 'la') { g.fillStyle = un('#241a20'); g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 900; x += 20) g.lineTo(x, -58 - Math.sin(x / 143) * 26 - Math.sin(x / 57) * 9); g.lineTo(900, 0); g.fill(); for (let i = 0; i < 260; i++) { g.globalAlpha = r() * .8; box('#ffd9a0', r() * 900, -6 - r() * 52, 1.4, 1.4); } g.globalAlpha = 1; } skyline(city).forEach(([x, bw, bh]) => tower(x + 60, bw, bh, .13)); if (city === 'msp') for (let i = 0; i < 6; i++) { box(base, 330 + i * 27, -94, 25, 94); g.fillStyle = base; g.beginPath(); g.arc(342.5 + i * 27, -94, 12.5, 0, 7); g.fill(); } }
    if (kind === 'far' && CITIES[city].icon !== undefined) { // the city's own icon rises out of the skyline
      const m = LANDMARKS[city][CITIES[city].icon], z = .56, t = mk(460 * z * k, 480 * z * k), dots = []; paintTo(t, () => { g.scale(z * k, z * k); g.translate(0, 480); m.draw(0, 460, kit({ lit: dots })); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .8; box(shade(base, 1.12), 0, -480, 460, 480); g.globalAlpha = 1; }); g.drawImage(t, 610, -480 * z, 460 * z, 480 * z);
    }
    if (kind === 'far') { g.strokeStyle = g.fillStyle = base; g.lineWidth = 2;
      if (city === 'nyc') { const X = 880; poly(base, X - 13, 0, X - 9, -40, X + 9, -40, X + 13, 0); poly(base, X - 7, -40, X - 4, -84, X + 5, -84, X + 7, -40); disc(base, X, -89, 4); for (let i = 0; i < 5; i++) poly(base, X - 1, -91, X - 7 + i * 3.5, -100, X + 1, -91); g.lineWidth = 3; g.beginPath(); g.moveTo(X + 3, -80); g.lineTo(X + 10, -106); g.stroke(); g.fillStyle = '#ffd27a'; g.fillRect(X + 8.6, -112, 3, 5); } // Statue of Liberty
      if (city === 'la') { box(base, 232, -96, 62, 16); for (const [X, q] of [[240, 7], [263, 12], [286, 7]]) { g.beginPath(); g.arc(X, -96, q, 3.14, 0); g.fill(); } for (let i = 0; i < 9; i++) box('#ffd9a0', 236 + i * 6.4, -90, 2, 6); } // Griffith Observatory
      if (city === 'chi') { const X = 868, Y = -52; g.beginPath(); g.arc(X, Y, 30, 0, 7); g.stroke(); g.lineWidth = 1; for (let i = 0; i < 12; i++) { const a = i * .5236; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * 30, Y + Math.sin(a) * 30); g.stroke(); disc('#ffe0b0', X + Math.cos(a) * 30, Y + Math.sin(a) * 30, 1.6); } g.lineWidth = 3; g.beginPath(); g.moveTo(X - 16, 0); g.lineTo(X, Y); g.lineTo(X + 16, 0); g.stroke(); } // Centennial Wheel, Navy Pier
      if (city === 'msp') { box(base, 640, -34, 260, 9); for (let i = 0; i < 8; i++) { box(base, 640 + i * 33, -28, 8, 28); g.lineWidth = 5; g.beginPath(); g.arc(660.5 + i * 33, -12, 14.5, 3.14, 0); g.stroke(); } for (let i = 0; i < 9; i++) disc('#ffe6c4', 650 + i * 29, -37, 1.3); } // Stone Arch Bridge
    }
    else for (let x = 0; x < w;) { const bw = 52 + r() * 60, bh = 120 + r() * 190; tower(x, Math.min(bw, w - x) + 1, bh, .1); if (CITIES[city].tank && r() < .5) tank(x + 14, -bh, base); if (r() < .5) { box(base, x + bw * .6, -bh - 12, 12, 12); box(base, x + bw * .5, -bh - 26, 1.2, 26); } x += bw; }
    g.fillStyle = grad(0, -150, 0, 0, un(S0[2]) + '00', un(S0[2]) + (kind === 'far' ? 'b0' : '70')); g.globalCompositeOperation = 'source-atop'; g.fillRect(0, -150, w, 150); g.globalCompositeOperation = 'source-over';
  }); const o = { c, w, h }; sprites.set(id, o); return o;
}
function tank(x, y, col) { box(col, x + 2, y - 14, 1.6, 14); box(col, x + 21, y - 14, 1.6, 14); box(col, x, y - 36, 24, 23); poly(col, x - 2, y - 36, x + 12, y - 47, x + 26, y - 36); }
function sky(L, R, T) {
  const s = SKY[G.city].map(un), cx = G.cam.x; g.fillStyle = grad(0, T, 0, 0, s[0], s[0], s[1], s[2]); g.fillRect(L, T, R - L, -T + 80);
  const r = rng(4), W2 = R - L + 500; for (let i = 0; i < 9; i++) { const x = L - 250 + ((r() * W2 - cx * .04 + G.t * 1.6) % W2 + W2) % W2, y = lerp(T, -170, .1 + r() * .75); glow(x, y, 210, s[2], .2 + r() * .2, 34 + r() * 30); } // low cloud catching the city glow
  const par = (k, kind, n) => { const w = kind === 'far' ? 900 : 420, off = cx * (1 - k); for (let i = Math.floor((L - off) / w); i * w + off < R; i++) { const q = layer(G.city, kind, (i % n + n) % n); g.drawImage(q.c, i * w + off, -q.h + (kind === 'far' ? -36 : 0), q.w + .6, q.h); } };
  par(.1, 'far', 1); box(shade(s[2], .55), L, -37, R - L, 40); par(.32, 'mid', 3);
}

/* materials */
const stain = (x, y, w, h, a = .3) => { g.globalAlpha = a; g.fillStyle = grad(0, y, 0, y + h, '#0b0805', '#0b080500'); g.fillRect(x, y, w, h); g.globalAlpha = 1; };
const contact = (x, y, w, h = 7) => { g.fillStyle = grad(0, y, 0, y + h, '#000000a0', '#00000000'); g.fillRect(x, y, w, h); };
function scrawl(x, y, w, h, n, seed) { // old tags already in the neighbourhood
  const r = rng(seed); for (let i = 0; i < n; i++) { g.save(); const s = h * (.3 + r() * .35); g.translate(x + r() * (w - s * 2.4), y + r() * (h - s)); g.globalAlpha = .28 + r() * .3; const nm = Array.from({ length: 3 + Math.floor(r() * 2) }, () => pick('AEKNORSTVZ', r)).join(''); const L = layout(nm, 'tag', s * 2.4, s); L.letters.forEach(l => letterShape(g, L, l, Math.max(.8, L.t * .7), pick(['#10151a', '#d9dcd8', '#a3262c', '#26558f'], r))); g.restore(); }
}
const wallTex = (x, y, w, h) => { const la = CITIES[G.city].stucco; tex(la ? 'grain' : 'brick', x, y, w, h, la ? .3 : .25, la ? .8 : 1); tex('grime', x, y, w, h, .6, la ? .7 : 1); };
function facade(l, top) {
  const { x, w } = l; box(l.col, x, -top, w, top); wallTex(x, -top, w, top); const la = CITIES[G.city].stucco, st = la ? shade(l.col, 1.12) : '#a69c8b';
  g.fillStyle = grad(0, -top, 0, 0, '#00000000', '#00000000', '#00000052'); g.fillRect(x, -top, w, top); g.fillStyle = grad(x, 0, x + w, 0, '#ffffff10', '#00000000', '#00000040'); g.fillRect(x, -top, w, top);
  box(shade(st, .72), x - 5, -top - 8, w + 10, 17); box(st, x - 6, -top - 11, w + 12, 4.5); if (!la) for (let k = 4; k < w; k += 9) { box(shade(st, .9), x + k, -top - 2, 4.5, 7); box('#0006', x + k + 4.5, -top - 2, 1.4, 7); } tex('grime', x - 6, -top - 11, w + 12, 20, .4, .9); contact(x, -top + 9, w, 12);
  box('#2a2724', x + w - 11, -top + 9, 3.6, top - 9); box('#ffffff18', x + w - 11, -top + 9, 1, top - 9); return rng(l.r);
}
const LITC = ['#ffc987', '#ffd9a6', '#ffb36b', '#dfe8ff'];
function windows(l, y0, y1, r) {
  const { x, w } = l, n = Math.max(2, Math.floor((w - 26) / 52)), p = (w - 26) / n, st = CITIES[G.city].stucco ? shade(l.col, 1.18) : '#a69c8b';
  for (let y = y0; y + 62 <= y1; y += 84) for (let i = 0; i < n; i++) {
    const X = x + 13 + i * p + (p - 27) / 2, q = r(), lit = q < .3, W0 = 27, H0 = 48; box(shade(st, .86), X - 4, y - 7, W0 + 8, 7); box('#0005', X - 2, y, W0 + 4, 1.5); box('#17130f', X - 1.5, y - .5, W0 + 3, H0 + 2);
    if (lit) {
      const c = pick(LITC, r); g.fillStyle = grad(0, y, 0, y + H0, shade(c, .95), shade(c, .72), shade(c, .45)); g.fillRect(X, y, W0, H0); const v = r();
      if (v < .4) { g.fillStyle = grad(X, 0, X + W0, 0, '#5a392088', '#5a392010', '#5a392088'); g.fillRect(X, y, W0, H0); for (let k = 0; k < 7; k++) box('#3a241230', X + k * 1.6, y, .7, H0), box('#3a241230', X + W0 - k * 1.6, y, .7, H0); }
      else if (v < .7) { const b = H0 * (.3 + r() * .5); for (let k = 0; k < b; k += 2.4) { box('#e8dcc4', X, y + k, W0, 1.7); box('#6b533a', X, y + k + 1.7, W0, .7); } }
      else { box('#6b4a30', X + 3, y + H0 - 11, 13, 11); disc('#fff2cc', X + W0 - 7, y + 20, 3); if (r() < .35) { disc('#2b1c14', X + 11, y + 22, 3.7); g.fillStyle = '#2b1c14'; g.beginPath(); g.ellipse(X + 11, y + 37, 7, 11, 0, 0, 7); g.fill(); } }
      l.lit.push([X, y, W0, H0, c]);
    } else { g.fillStyle = grad(X, y, X + W0, y + H0, '#33434c', '#131a1f', '#1d272d'); g.fillRect(X, y, W0, H0); poly('#ffffff12', X, y + 30, X + 18, y, X + W0, y, X + 4, y + H0, X, y + H0); if (r() < .4) box('#8a8274', X, y, W0, 8 + r() * 20); }
    const F = '#39342d'; g.strokeStyle = F; g.lineWidth = 1.8; g.strokeRect(X, y, W0, H0); box(F, X, y + H0 / 2 - 1, W0, 2.6); box('#ffffff18', X, y + H0 / 2 - 1, W0, .6);
    if (r() < .13) { box('#9a9a92', X + 2, y + H0 - 17, W0 - 4, 17); for (let k = 0; k < 6; k++) box('#0005', X + 4, y + H0 - 15 + k * 2.2, W0 - 13, .9); contact(X + 2, y + H0 + 1, W0 - 4, 9); }
    box(st, X - 5, y + H0, W0 + 10, 4.5); box('#ffffff22', X - 5, y + H0, W0 + 10, 1); contact(X - 4, y + H0 + 4.5, W0 + 8, 4); if (r() < .6) stain(X - 3 + r() * 4, y + H0 + 5, 4 + r() * 5, 18 + r() * 22, .4);
  }
}
function shutter(x, y, w, h, seed) { box('#6d706c', x, y, w, h); for (let k = 0; k < h; k += 3.6) { box('#ffffff16', x, y + k, w, 1); box('#0000004d', x, y + k + 2.4, w, 1.2); } tex('grime', x, y, w, h, .5, 1); box('#33352f', x - 3, y - 6, w + 6, 7); box('#2a2c28', x - 3, y, 3, h); box('#2a2c28', x + w, y, 3, h); scrawl(x + 4, y + 6, w - 8, h - 12, 4, seed); contact(x, y, w, 6); }
function awning(l, x, w, y, col, label) { const c = shade(col, .95); poly(c, x + 4, y, x + w - 4, y, x + w + 2, y + 20, x - 2, y + 20); g.fillStyle = grad(0, y, 0, y + 20, '#ffffff22', '#0000', '#0000004a'); g.fillRect(x - 2, y, w + 4, 20); for (let k = 10; k < w; k += 16) box('#00000022', x + k, y, 1, 20); for (let k = 0; k < w + 2; k += 8) { g.fillStyle = shade(c, .8); g.beginPath(); g.arc(x + k + 2, y + 20, 4, 0, 3.2); g.fill(); } text(label, x + w / 2, y + 16, 15, '#f3ead6'); contact(x, y + 24, w, 13); }
function door(l, X, home) {
  box('#8f8676', X - 21, -84, 42, 84); tex('grime', X - 21, -84, 42, 84, .4, 1); box('#0c0b0a', X - 16, -78, 32, 78); const c = home ? '#6b2230' : '#26332f'; box(c, X - 14, -70, 28, 68); g.fillStyle = grad(X - 14, 0, X + 14, 0, '#ffffff1c', '#0000', '#00000060'); g.fillRect(X - 14, -70, 28, 68); for (const [a, b] of [[-32, 26]]) { box('#0004', X - 10, a, 20, b); box('#ffffff14', X - 10, a + b, 20, 1); } box(home ? '#ffcf8e' : '#1b2327', X - 9, -65, 18, 26); if (home) l.lit.push([X - 9, -65, 18, 26, '#ffcf8e']); box('#a08a4a', X + 8, -34, 2.6, 5); box('#7d786b', X - 14, -8, 28, 6); if (!home) poly('#000000b0', X - 16, 0, X - 16, -78, X + 16, -78, X + 6, -60, X + 4, 0); box('#9a958a', X - 20, -3, 40, 3);
}
function bags(x, r, n = 3) { for (let i = 0; i < n; i++) { const X = x + i * 9 + r() * 4, R = 6 + r() * 3; g.fillStyle = '#15171a'; g.beginPath(); g.ellipse(X, -R * .8, R, R, 0, 0, 7); g.fill(); poly('#15171a', X - 2, -R * 1.6, X, -R * 1.6 - 5, X + 2.4, -R * 1.6); g.strokeStyle = '#ffffff2c'; g.lineWidth = .8; g.beginPath(); g.arc(X - 1, -R * .9, R * .6, 3.3, 4.9); g.stroke(); } }
function wheels(x, y, w) { for (const q of [18, 42, w - 52, w - 28]) { disc('#0d0f10', x + q, y - 7, 8); disc('#4d5254', x + q, y - 7, 5.4); disc('#1d2022', x + q, y - 7, 2); } for (const q of [8, w - 62]) { box('#17191a', x + q, y - 14, 46, 6); box('#2d3133', x + q + 4, y - 11, 38, 3); } }
function train(l, y, t) {
  const r = rng(l.r + 3), rail = t !== 'freight'; for (let i = 0; i < 2; i++) {
    const x = l.x + 45 + i * 210, w = 201; if (i) box('#141617', x - 12, y - 24, 14, 6);
    if (rail) {
      box('#0c0e0f', x + 4, y - 18, w - 8, 10); g.fillStyle = grad(0, y - 114, 0, y - 14, '#6f7679', '#c6cccd', '#a9b0b2', '#878e91', '#b4babb', '#6a7174'); g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x, y - 104); g.quadraticCurveTo(x, y - 114, x + 10, y - 114); g.lineTo(x + w - 10, y - 114); g.quadraticCurveTo(x + w, y - 114, x + w, y - 104); g.lineTo(x + w, y - 14); g.fill();
      for (let k = 0; k < 13; k++) { box('#00000024', x, y - 63 + k * 3.7, w, 1); box('#ffffff2c', x, y - 61.9 + k * 3.7, w, .8); } box(CITIES[G.city].card, x, y - 67, w, 3.5); box('#0003', x, y - 105, w, 1.2);
      const pane = (X, W0) => { box('#22282b', X - 1.6, y - 101.6, W0 + 3.2, 31); g.fillStyle = grad(0, y - 100, 0, y - 71, '#f4efd6', '#cfd0bb', '#7e8478'); g.fillRect(X, y - 100, W0, 28); box('#8a5a34', X, y - 79, W0, 7); poly('#ffffff30', X, y - 82, X + W0 * .6, y - 100, X + W0 * .85, y - 100, X, y - 74); l.lit.push([X, y - 100, W0, 28, '#f1ecd2', t]); };
      for (const X of [x + 9, x + w - 33]) { box('#50575a', X - 1, y - 103, 26, 88); g.fillStyle = grad(X, 0, X + 24, 0, '#aab1b3', '#8b9294', '#b5bbbc', '#7d8486'); g.fillRect(X, y - 102, 24, 86); box('#1c2022', X + 11.5, y - 102, 1.2, 86); pane(X + 3, 7); pane(X + 14, 7); }
      for (let k = 0; k < 3; k++) pane(x + 43 + k * 40, 34);
    } else {
      const c = i ? '#4a6169' : '#7d3f2b'; box('#121415', x + 2, y - 20, w - 4, 9); box(c, x, y - 112, w, 94); for (let k = 0; k < w; k += 8.4) { g.fillStyle = grad(x + k, 0, x + k + 8.4, 0, '#ffffff1c', '#00000000', '#0000004d'); g.fillRect(x + k, y - 108, 8.4, 86); } box(shade(c, .75), x, y - 114, w, 5); box(shade(c, .7), x, y - 22, w, 5); box(shade(c, .8), x, y - 112, 5, 94); box(shade(c, .8), x + w - 5, y - 112, 5, 94);
      g.fillStyle = '#e4ddcf'; g.font = "800 7px 'Barlow Condensed',sans-serif"; g.textAlign = 'left'; g.fillText('GNX ' + (460100 + Math.floor(r() * 899)), x + 10, y - 99); g.fillText('LD LMT 220400', x + w - 54, y - 99); for (let k = 0; k < 16; k++) stain(x + r() * w, y - 108, 2 + r() * 7, 20 + r() * 60, .5); g.globalAlpha = .5; for (let k = 0; k < 20; k++) disc('#8a4a22', x + r() * w, y - 24 - r() * r() * 70, r() * 2.4); g.globalAlpha = 1;
    }
    tex('grime', x, y - 113, w, 98, .7, rail ? .75 : 1); g.fillStyle = grad(0, y - 50, 0, y - 14, '#1a140c00', '#1a140c70'); g.fillRect(x, y - 50, w, 36); wheels(x, y, w);
  }
}
function chainlink(x, w, h) { g.save(); g.beginPath(); g.rect(x, -h, w, h); g.clip(); g.strokeStyle = '#8d959355'; g.lineWidth = .8; g.beginPath(); for (let k = 0; k < w + h; k += 7) { g.moveTo(x + k, -h); g.lineTo(x + k - h, 0); g.moveTo(x + w - k, -h); g.lineTo(x + w - k + h, 0); } g.stroke(); g.restore(); }
const kit = l => ({ g, box, poly, disc, grad, shade, text, tex, rng, palm, lit: (x, y, w, h, c) => l.lit.push([x, y, w, h, c]), awning: (x, w, y, c, t) => awning(l, x, w, y, c, t) });
function plywood(x) { // site hoarding beside every landmark
  box('#9c7b50', x, -88, 166, 88); tex('grain', x, -88, 166, 88, .3, 1); tex('grime', x, -88, 166, 88, .5, .8); g.strokeStyle = '#5a3d1e50'; g.lineWidth = .6; for (let i = 0; i < 30; i++) { const X = x + 2 + i * 5.5; g.beginPath(); g.moveTo(X, -88); g.quadraticCurveTo(X + 3 * Math.sin(i * 2), -44, X, 0); g.stroke(); } for (let i = 0; i <= 4; i++) box('#0008', x + i * 41.3, -88, 1, 88); box('#7a5e3a', x - 2, -92, 170, 5); contact(x, -87, 166, 5); box('#8c8f8a', x + 4, -10, 158, 2); g.fillStyle = grad(0, -30, 0, 0, '#0000', '#0007'); g.fillRect(x, -30, 166, 30); box('#d98a2a', x + 150, -100, 10, 9); l0(x);
}
const l0 = x => disc('#ffb84a', x + 155, -101, 3.4);
function paintLot(l) {
  const { x, w } = l, C = CITIES[G.city], r0 = rng(l.r + 9); l.lit = [];
  if (l.m) { l.m.draw(x, w, kit(l)); plywood(x + w - 175); l.lit.push([x + w - 25, -105, 10, 9, '#ffb84a']); }
  else if (['wall', 'shop', 'home'].includes(l.k)) {
    const r = facade(l, l.h); windows(l, -l.h + 34, -112, r); box(CITIES[G.city].stucco ? shade(l.col, 1.1) : '#978d7d', x - 2, -110, w + 4, 6); contact(x, -104, w, 10); stain(x + 10, -104, w - 30, 40, .3); box('#6f6a60', x, -12, w, 12); tex('grime', x, -12, w, 12, .4, 1);
    if (l.k === 'wall') { box('#55574f', x + 10, -64, 13, 21); box('#0005', x + 21, -64, 2, 21); disc('#8b8f86', x + 16.5, -56, 4); box('#4a4b46', x + 15, -43, 3, 43); box('#7e2a22', x + w - 30, -24, 11, 6); box('#7e2a22', x + w - 26, -22, 3, 22); if (r0() < .7) bags(x + w - 62, r0); }
    else if (l.k === 'home') { door(l, l.door, true); box('#23100f', l.door - 37, -104, 74, 21); text('Crash pad', l.door, -88, 16, '#ff9fb9'); l.lit.push([l.door - 36, -103, 72, 19, '#ff7f9f']); bags(x + 10, r0, 2); box('#77736a', x + w - 40, -40, 20, 30); box('#4a4844', x + w - 38, -38, 16, 12); }
    else { door(l, l.door); awning(l, x + 5, 92, -106, C.card, l.sign); if (r0() < .6) bags(x + 62, r0, 2); }
  } else if (l.k === 'roof' || l.k === 'board') {
    const r = facade(l, l.h); windows({ x: x + 30, w: w - 60, col: l.col, lit: l.lit }, -l.h + 26, -96, r); shutter(x + 50, -68, w - 100, 68, l.r); awning(l, x + 44, w - 88, -98, C.card, l.sign); bags(x + 28 + r() * 10, r0, 1);
    if (l.k === 'roof') { const c = shade(l.col, .92); box(c, x + 48, -l.h - 86, 160, 82); wallTex(x + 48, -l.h - 86, 160, 82); box('#8e8676', x + 45, -l.h - 91, 166, 6); contact(x + 48, -l.h - 85, 160, 9); box('#868c8b', x + 211, -l.h - 36, 30, 32); for (let k = 0; k < 7; k++) box('#0007', x + 214, -l.h - 32 + k * 3.6, 24, 1.8); tex('grime', x + 211, -l.h - 36, 30, 32, .4, 1); box('#4b4f4e', x + 196, -l.h - 118, 1.4, 30); box('#4b4f4e', x + 189, -l.h - 114, 15, 1.2); box('#4b4f4e', x + 191, -l.h - 108, 11, 1.2); }
    else { for (const X of [x + 56, x + 108, x + 162, x + 214]) { box('#33383a', X - 2, -l.h - 34, 4, 30); g.strokeStyle = '#33383a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X, -l.h - 34); g.lineTo(X + 26, -l.h - 6); g.stroke(); } box('#26292a', x + 29, -l.h - 122, 212, 96); box('#cfc7b2', x + 34, -l.h - 117, 202, 86); tex('grain', x + 34, -l.h - 117, 202, 86, .3, .6); tex('grime', x + 34, -l.h - 117, 202, 86, .6, .8); for (let k = 1; k < 5; k++) box('#0000001a', x + 34 + k * 40.4, -l.h - 117, .9, 86); box('#4a4f50', x + 28, -l.h - 27, 214, 3); for (const X of [x + 70, x + 135, x + 200]) { box('#26292a', X - 1, -l.h - 27, 2, 9); box('#26292a', X - 6, -l.h - 30, 12, 4); } }
    box('#5a554c', x - 5, -l.h - 4, w + 10, 5);
  } else if (l.k === 'alley') {
    g.fillStyle = grad(x, 0, x + w, 0, '#4a4039', '#1a1817', '#3b342f'); g.fillRect(x, -255, w, 255); wallTex(x, -255, w, 255); g.fillStyle = grad(0, -255, 0, 0, '#000000d0', '#00000070', '#00000088'); g.fillRect(x, -255, w, 255); box('#8a8d88', x + 98, -170, 14, 9); l.lit.push([x + 99, -162, 12, 3, '#ffdca0']);
    chainlink(x, w, 118); box('#8d9593', x, -121, w, 2.6);
    const D = l.dump; box('#2c5a45', D - 32, -42, 64, 36); g.fillStyle = grad(0, -42, 0, -6, '#ffffff1c', '#0000', '#00000066'); g.fillRect(D - 32, -42, 64, 36); for (let k = 0; k < 6; k++) { box('#0004', D - 26 + k * 10, -38, 1.5, 32); box('#ffffff14', D - 24.5 + k * 10, -38, 1, 32); } poly('#1c1f20', D - 35, -42, D - 30, -51, D + 30, -51, D + 35, -42); box('#ffffff18', D - 30, -51, 60, 1.2); box('#25493a', D - 37, -30, 5, 9); box('#25493a', D + 32, -30, 5, 9); tex('grime', D - 32, -42, 64, 36, .4, 1); scrawl(D - 28, -38, 56, 28, 2, l.r); for (const q of [-26, 26]) disc('#0c0d0e', D + q, -3.5, 3.5); bags(D + 38, r0, 2); box('#6b5638', x + 8, -18, 20, 18); box('#0004', x + 8, -18, 20, 2); box('#8a7350', x + 17, -18, 2, 18);
  } else if (l.k === 'cop') {
    box('#22211f', x, -150, w, 150); wallTex(x, -150, w, 150); box('#000000a0', x, -150, w, 150); chainlink(x, w, 92); box('#8d9593', x, -94, w, 2.6); for (let k = 0; k <= w; k += 52) box('#7d8583', x + k, -96, 2.6, 96); g.strokeStyle = '#8d959380'; g.beginPath(); for (let k = 0; k < w; k += 8) g.arc(x + k, -99, 4, 0, 6.3); g.stroke();
    if (CITIES[G.city].palm) palm(x + 16); car(l.car, 0, 1);
  } else if (l.t === 'freight') {
    box('#3b3732', x, -9, w, 9); tex('grain', x, -9, w, 9, .3, 1); for (let k = 0; k < w; k += 15) { box('#4a392b', x + k, -5.5, 9, 5.5); box('#0005', x + k + 9, -5.5, 1.4, 5.5); } box('#85796c', x, -8, w, 1.2); box('#4b4540', x, -6.8, w, 1.6); train(l, -7, 'freight'); box('#4b5052', x + 474, -176, 4, 176); box('#1c1f20', x + 466, -184, 20, 32); disc('#ff4a36', x + 476, -175, 4.6); disc('#2b1512', x + 476, -161, 4.6); l.lit.push([x + 471, -180, 10, 10, '#ff5a44']);
  } else if (l.t === 'el') {
    box('#1d1c1b', x, -126, w, 126); wallTex(x, -126, w, 126); box('#00000088', x, -126, w, 126); for (let k = 0; k < 3; k++) shutter(x + 62 + k * 134, -76, 84, 76, l.r + k); const st = '#4c5a57';
    for (let X = x + 48; X < x + w; X += 134) { g.fillStyle = grad(X - 7, 0, X + 7, 0, '#6f7f7b', '#3c4846', '#59676400'.slice(0, 7), '#2f3a38'); g.fillRect(X - 7, ELY + 14, 14, -ELY - 14); for (let y = ELY + 30; y < -8; y += 11) { disc('#8b9a96', X - 4.6, y, 1); disc('#8b9a96', X + 4.6, y, 1); } poly(st, X - 40, ELY + 16, X + 40, ELY + 16, X + 7, ELY + 46, X - 7, ELY + 46); box('#5c5a52', X - 11, -9, 22, 9); stain(X - 7, ELY + 40, 14, 60, .5); }
    train(l, ELY - 1, 'el'); g.fillStyle = grad(0, ELY, 0, ELY + 18, '#74837f', '#465351', '#33403e'); g.fillRect(x, ELY, w, 18); box('#8b9a96', x, ELY, w, 1.6); for (let k = 5; k < w; k += 9) { disc('#93a29e', x + k, ELY + 5, 1); disc('#26302e', x + k, ELY + 14, 1); } tex('grime', x, ELY, w, 60, .5, 1); g.globalAlpha = .35; for (let k = 0; k < 40; k++) disc('#8a4a22', x + r0() * w, ELY + 3 + r0() * 14, r0() * 3); g.globalAlpha = 1; contact(x, ELY + 18, w, 22);
  } else {
    const c = shade(l.col, .85); box(c, x, -92, w, 92); wallTex(x, -92, w, 92); box('#978d7d', x - 2, -97, w + 4, 7); contact(x, -90, w, 9); for (let k = 0; k < 4; k++) shutter(x + 66 + k * 96, -62, 78, 62, l.r + k); box('#1b1f1e', x + w / 2 - 44, -88, 88, 18); text('Subway', x + w / 2, -74, 15, '#fff'); l.lit.push([x + w / 2 - 43, -87, 86, 16, '#e8efe6']);
    for (const X of [x + 26, x + w - 26]) { box('#070808', X - 18, -36, 36, 36); g.fillStyle = grad(0, -36, 0, 0, '#0000', '#e8efc866'); g.fillRect(X - 15, -36, 30, 36); for (let k = 0; k < 7; k++) box('#2c5b49', X - 19 + k * 6, -34, 1.5, 34); box('#2c5b49', X - 20, -36, 40, 3); box('#2c5b49', X - 21, -48, 2.4, 48); disc('#c8f7d8', X - 20, -51, 5); l.lit.push([X - 26, -57, 12, 12, '#9ff0be']); }
  }
}
function lotSprite(l) {
  let q = sprites.get(l); if (q) { sprites.delete(l); sprites.set(l, q); return q; }
  const top = { wall: l.h + 16, shop: l.h + 16, home: l.h + 16, roof: l.h + 122, board: l.h + 126, alley: 256, cop: CITIES[G.city].palm ? 280 : 152, mark: l.m?.h, transit: l.t === 'subway' ? 98 : l.t === 'el' ? 268 : 188 }[l.k], k = Math.min(2.4, G.cam.s * dpr), m = 8, c = mk((l.w + m * 2) * k, top * k);
  paintTo(c, () => { g.scale(k, k); g.translate(-l.x + m, top); paintLot(l); }); q = { c, x: l.x - m, y: -top, w: l.w + m * 2, h: top }; sprites.set(l, q);
  let n = 0; for (const key of sprites.keys()) if (typeof key === 'object') n++; if (n > 14) for (const key of sprites.keys()) if (typeof key === 'object') { sprites.delete(key); break; } return q;
}
function tunnelSprite(l) {
  const id = 'tun' + l.x; let q = sprites.get(id); if (q) return q; const k = Math.min(2, G.cam.s * dpr), { x, w } = l, T = UNDER - 132, c = mk((w + 16) * k, 160 * k), keep = l.lit;
  paintTo(c, () => { g.scale(k, k); g.translate(-x + 8, -T + 10); l.lit = []; box('#77756c', x - 8, T - 10, w + 16, 160); tex('grain', x - 8, T - 10, w + 16, 160, .3, 1); box('#c3c3b4', x, T, w, 132);
    g.strokeStyle = '#6d6b6055'; g.lineWidth = .7; g.beginPath(); for (let y = T; y < UNDER; y += 5) { g.moveTo(x, y); g.lineTo(x + w, y); for (let X = x + ((y - T) / 5 % 2 ? 5 : 0); X < x + w; X += 10) { g.moveTo(X, y); g.lineTo(X, y + 5); } } g.stroke(); box(shade(CITIES[G.city].card, .9), x, T + 13, w, 10); g.strokeStyle = '#0003'; g.strokeRect(x, T + 13, w, 10); tex('grime', x, T, w, 132, .6, 1.); for (let i = 0, r = rng(l.r); i < 18; i++) stain(x + r() * w, T, 3 + r() * 10, 30 + r() * 80, .5);
    box('#1a1c1c', x, T, w, 7); for (let i = 0; i < 4; i++) { box('#6f726e', x + 52 + i * 110, T + 5, 62, 5); box('#fffdf0', x + 55 + i * 110, T + 8, 56, 3); } train(l, UNDER - 1, 'subway'); l.tlit = l.lit;
    g.fillStyle = grad(0, UNDER, 0, UNDER + 16, '#8d8b81', '#5d5b54'); g.fillRect(x, UNDER, w, 16); box('#d6b23a', x, UNDER, w, 4); for (let k = 2; k < w; k += 4) disc('#a88a28', x + k, UNDER + 2, .8); tex('grime', x, UNDER, w, 16, .4, 1); });
  l.lit = keep || []; q = { c, x: x - 8, y: T - 10, w: w + 16, h: 160 }; sprites.set(id, q); return q;
}
function palm(x) { g.strokeStyle = '#4a3a2e'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 10, -130, x + 4, -245); g.stroke(); for (let k = 0; k < 40; k++) box('#0004', x + 1 + Math.sin(k / 40 * 3) * 6, -k * 6 - 6, 7, 1.4); for (let i = 0; i < 13; i++) { const a = -3.3 + i * .29, ex = x + 4 + Math.cos(a) * 58, ey = -226 + Math.sin(a) * 40, mx = x + 4 + Math.cos(a) * 32, my = -256 + Math.sin(a) * 22; g.strokeStyle = i % 2 ? '#3a4a33' : '#2b3828'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 4, -245); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); g.lineWidth = 1; g.beginPath(); for (let t = .2; t < 1; t += .06) { const X = (1 - t) ** 2 * (x + 4) + 2 * t * (1 - t) * mx + t * t * ex, Y = (1 - t) ** 2 * -245 + 2 * t * (1 - t) * my + t * t * ey; g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * 5, Y + 13 * (1.1 - t)); } g.stroke(); } }
function car(x, y, dir) {
  g.save(); g.translate(x, y); g.fillStyle = grad(0, -4, 0, 4, '#000000d0', '#00000000'); g.beginPath(); g.ellipse(0, 0, 86, 4, 0, 0, 7); g.fill(); g.scale(dir, 1); g.lineJoin = 'round';
  const body = () => { g.beginPath(); g.moveTo(-83, -11); g.lineTo(-84, -26); g.quadraticCurveTo(-83, -33, -74, -34); g.lineTo(-48, -36.5); g.quadraticCurveTo(-34, -50, -22, -51.5); g.quadraticCurveTo(0, -54, 16, -51.5); g.quadraticCurveTo(26, -50, 42, -36.5); g.quadraticCurveTo(68, -34, 78, -28); g.quadraticCurveTo(84, -24, 84, -12); g.lineTo(80, -8); g.lineTo(-80, -8); g.closePath(); };
  body(); g.fillStyle = '#2b3036'; g.fill(); g.save(); body(); g.clip(); box('#e9eae6', -41, -37, 80, 30); g.fillStyle = grad(0, -54, 0, -6, '#ffffff50', '#ffffff18', '#00000000', '#00000030', '#00000078'); g.fillRect(-90, -56, 180, 52); box('#ffffff55', -84, -35, 168, .9); box('#00000050', -84, -14, 168, 7); g.restore();
  g.fillStyle = grad(0, -50, 0, -37, '#5a6c74', '#1c262b'); g.beginPath(); g.moveTo(-41, -37); g.quadraticCurveTo(-30, -47.5, -20, -48.7); g.lineTo(-5, -49.8); g.lineTo(-5, -37); g.fill(); g.beginPath(); g.moveTo(-1, -37); g.lineTo(-1, -49.8); g.lineTo(14, -48.8); g.quadraticCurveTo(24, -46, 34, -37); g.fill(); poly('#ffffff26', 4, -37, 14, -48.5, 19, -47, 10, -37); box('#262b2e', 31, -40, 6, 4);
  g.strokeStyle = '#00000075'; g.lineWidth = .8; g.beginPath(); g.moveTo(-41, -37); g.quadraticCurveTo(-43, -20, -36, -9); g.moveTo(-3, -37); g.lineTo(-3, -9); g.moveTo(38, -37); g.quadraticCurveTo(40, -20, 34, -9); g.stroke(); box('#4a4d4f', -14, -32, 7, 1.8); box('#4a4d4f', 25, -32, 7, 1.8);
  poly('#f4ecd0', 71, -29.5, 79, -26.5, 82, -22, 74, -24); poly('#a81d18', -84, -31, -77, -32, -77, -25, -84, -24); box('#33383b', 80, -18, 6, 8); box('#33383b', -86, -17, 5, 7); box('#22282c', -20, -56, 36, 3.4); box('#7a1c1c', -19, -58.5, 16, 4.4); box('#1c3474', -1, -58.5, 16, 4.4);
  for (const X of [-54, 55]) { g.fillStyle = '#060708'; g.beginPath(); g.arc(X, -10.5, 13.5, 3, 6.4); g.fill(); disc('#101112', X, -10.5, 10.8); disc('#7c8285', X, -10.5, 6.6); for (let k = 0; k < 6; k++) disc('#2a2d2f', X + Math.cos(k * 1.05) * 4.3, -10.5 + Math.sin(k * 1.05) * 4.3, 1.2); disc('#33383a', X, -10.5, 1.8); }
  g.restore();
}
function ladder(l) { // fire-escape ladder: rails, rungs and wall brackets
  const { x } = l, a = l.top.y, b = l.bot.y; for (const d of [-7.5, 5.5]) { box('#121415', x + d + 1.6, a - 15, 2, b - a + 15); box('#5a6163', x + d, a - 15, 2, b - a + 15); box('#ffffff26', x + d, a - 15, .7, b - a + 15); } for (let y = a; y < b - 2; y += 8) { box('#5a6163', x - 6, y, 12, 1.6); box('#0008', x - 6, y + 1.6, 12, .8); } for (let y = a + 20; y < b; y += 56) box('#3a3f41', x - 10, y, 20, 2);
}
function ground(L, R, B) {
  const snow = CITIES[G.city].snow, step = 46; box('#8c8a82', L, 0, R - L, 13); const o = Math.floor(L / 128) * 128; tex('grain', o, 0, R - o, 13, .25, 1, L); tex('grime', o, 0, R - o, 13, .4, 1, L); box('#ffffff30', L, 0, R - L, .9); for (let x = Math.floor(L / step) * step; x < R; x += step) { box('#0008', x, 0, 1, 13); if (rng(x)() < .3) disc('#0004', x + 20, 6, 2.6); } box('#a3a198', L, 12, R - L, 1.4); box('#5d5b55', L, 13.4, R - L, 5);
  g.fillStyle = grad(0, 18, 0, 70, '#26282a', '#3a3c3e', '#303234'); g.fillRect(L, 18, R - L, 52); tex('grain', o, 18, R - o, 52, .25, 1, L); const wet = WET[G.city];
  for (const l of W.lots) if (l.x < R + 40 && l.x + l.w > L - 40 && wet > .05) { const q = sprites.get(l); if (!q) continue; const cut = Math.min(q.h, 210), k = q.c.height / q.h; g.save(); g.globalAlpha = wet; g.translate(0, 18); g.scale(1, -1); g.drawImage(q.c, 0, q.c.height - cut * k, q.c.width, cut * k, q.x, -52, q.w, 52); g.restore(); }
  g.fillStyle = grad(0, 18, 0, 70, '#26282a00', '#26282a40', '#26282ad8'); g.fillRect(L, 18, R - L, 52); for (let x = Math.floor(L / 96) * 96; x < R; x += 96) { box('#b7a04c', x, 43, 44, 2.2); tex('grime', x, 43, 44, 2.2, .2, 1); } for (let x = Math.floor(L / 700) * 700 + 330; x < R; x += 700) { g.fillStyle = '#151617'; g.beginPath(); g.ellipse(x, 57, 17, 3.6, 0, 0, 7); g.fill(); g.strokeStyle = '#55595a'; g.lineWidth = .8; g.stroke(); box('#101112', x + 130, 17, 26, 4); }
  if (snow) { for (let x = Math.floor(L / 22) * 22; x < R; x += 22) { const q = rng(x + 7)(); g.fillStyle = q < .5 ? '#cfd6da' : '#b3babd'; g.beginPath(); g.ellipse(x, 17 + q * 2, 17 + q * 9, 3.4 + q * 3.4, 0, 0, 7); g.fill(); } g.globalAlpha = .6; box('#dfe6ea', L, -1, R - L, 3); g.globalAlpha = 1; }
  box('#4d4b46', L, 70, R - L, 11); tex('grain', o, 70, R - o, 11, .25, 1, L); g.fillStyle = grad(0, 81, 0, 640, '#5a4838', '#3e3227', '#221c17'); g.fillRect(L, 81, R - L, Math.max(B - 81, 0)); tex('grain', o, 81, R - o, Math.max(B - 81, 0), .5, 1, L); tex('grime', Math.floor(L / 512) * 512, 81, R - Math.floor(L / 512) * 512, Math.max(B - 81, 0), 1, 1, L);
  for (let i = Math.floor(L / 38); i * 38 < R; i++) { const r = rng(i * 13 + 3); for (let k = 0; k < 3; k++) { const x = i * 38 + r() * 38, y = 122 + r() * 400, a = 2 + r() * 7; g.fillStyle = r() < .5 ? '#5d5144' : '#3a322a'; g.beginPath(); g.ellipse(x, y, a, a * .65, r() * 3, 0, 7); g.fill(); g.fillStyle = '#ffffff10'; g.beginPath(); g.ellipse(x - a * .2, y - a * .25, a * .6, a * .25, 0, 0, 7); g.fill(); } }
  g.fillStyle = grad(0, 97, 0, 109, '#6b5a4c', '#a08d7a', '#5a4a3e', '#2a211b'); g.fillRect(L, 97, R - L, 12); for (let x = Math.floor(L / 170) * 170; x < R; x += 170) { g.fillStyle = grad(0, 94, 0, 112, '#75655a', '#a8968a', '#30261f'); g.fillRect(x, 94, 10, 18); }
}

/* people: two-bone limbs, planted feet */
function person(a) {
  const me = a.kind === 'me', cop = a.kind === 'cop', run = a.sp > 100, mv = a.sp > 5 && !a.lad, skin = me ? '#a37252' : cop ? '#c99a78' : a.skin;
  const top = me ? '#a5a59c' : cop ? '#2b3a55' : shade(a.top, .82), leg = me ? '#3c4654' : cop ? '#232c3f' : a.leg, shoe = me ? '#d8d5cc' : '#1b1816', A = run ? .78 : .4, K = run ? 1.55 : .75, ph = a.ph;
  const seg = (x0, y0, x1, y1, w0, w1, c) => { const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d; g.fillStyle = c; g.beginPath(); g.moveTo(x0 + nx * w0, y0 + ny * w0); g.lineTo(x1 + nx * w1, y1 + ny * w1); g.arc(x1, y1, w1, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true); g.lineTo(x0 - nx * w0, y0 - ny * w0); g.arc(x0, y0, w0, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true); g.fill(); };
  const legs = [0, Math.PI].map(o => { let th, kn; if (a.lad) { th = .55 + Math.sin(ph + o) * .4; kn = 1 + Math.sin(ph + o) * .5; } else if (mv) { th = Math.sin(ph + o) * A + (run ? .16 : .04); kn = Math.max(0, Math.cos(ph + o)) * K + .1; } else { th = o ? -.07 : .1; kn = .05; } const kx = Math.sin(th) * 15.5, ky = Math.cos(th) * 15.5, s = th - kn; return [kx, ky, kx + Math.sin(s) * 15, ky + Math.cos(s) * 15, s]; });
  const hip = a.lad ? -31 : -(Math.max(legs[0][3], legs[1][3]) + 2.2), lean = run ? 5 : mv ? 1 : 0, sh = hip - 18.5 + Math.sin(G.t * 1.8 + a.home) * .2, sx = lean;
  g.save(); g.translate(a.x, a.y); if (!a.lad) { g.fillStyle = '#00000080'; g.beginPath(); g.ellipse(0, 1.2, 12, 2.2, 0, 0, 7); g.fill(); } g.scale(a.dir * 1.04, 1.04);
  const drawLeg = (l, c) => { seg(0, hip, l[0], hip + l[1], 4.1, 3, c); seg(l[0], hip + l[1], l[2], hip + l[3], 3, 2.1, c); g.save(); g.translate(l[2], hip + l[3]); g.rotate(clamp(-l[4] * .55, -.3, .9)); g.fillStyle = c === leg ? shoe : shade(shoe, .7); g.beginPath(); g.moveTo(-2.6, -1.6); g.lineTo(2, -1.8); g.quadraticCurveTo(7, -.2, 7, 2.2); g.lineTo(-2.8, 2.2); g.fill(); g.restore(); };
  const arm = (an, el, c, hold) => { const ex = sx + Math.sin(an) * 10.5, ey = sh + 2 + Math.cos(an) * 10.5, b = an + el, hx = ex + Math.sin(b) * 10, hy = ey + Math.cos(b) * 10; seg(sx, sh + 2, ex, ey, 2.9, 2.4, c); seg(ex, ey, hx, hy, 2.4, 1.7, c); disc(c === top ? skin : shade(skin, .7), hx, hy, 1.9); hold?.(hx, hy); };
  const sw = mv ? Math.sin(ph) * (run ? .85 : .45) : 0, el = run ? 1.5 : .28;
  if (a.lad) arm(2.5 + Math.sin(ph) * .3, .4, shade(top, .65)); else arm(sw + .03, el, shade(top, .62)); drawLeg(legs[1], shade(leg, .62));
  if (me) { g.fillStyle = '#5a2632'; g.beginPath(); g.moveTo(sx - 4, sh); g.quadraticCurveTo(sx - 12.5, sh + 2, sx * .4 - 11, hip - 3); g.lineTo(-3, hip - 2); g.fill(); g.strokeStyle = '#0005'; g.lineWidth = .8; g.beginPath(); g.moveTo(sx * .5 - 10.5, sh + 11); g.lineTo(-4, sh + 11); g.stroke(); }
  drawLeg(legs[0], leg); const coat = !me && !cop && a.nosy, hem = hip + (coat ? 9 : 2.4);
  g.beginPath(); g.moveTo(sx - 3.6, sh - 1.4); g.quadraticCurveTo(sx + 2, sh - 3, sx + 4.4, sh); g.quadraticCurveTo(sx + 6.2, sh + 7, 4.8, hem); g.lineTo(-4.8, hem); g.quadraticCurveTo(sx * .5 - 6.4, sh + 8, sx - 3.6, sh - 1.4); g.fillStyle = top; g.fill(); g.fillStyle = grad(-6, 0, 6, 0, '#00000066', '#00000010', '#ffffff1c'); g.fill(); if (me) { box('#0003', -4.6, hip, 9.4, 2.4); g.strokeStyle = '#3a1720'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(sx - 2, sh - 1); g.quadraticCurveTo(sx + 3, sh + 5, sx * .4 - 3, sh + 12); g.stroke(); }
  if (cop) { box('#0c0e12', -5.2, hip - 1.6, 10.4, 3); box('#0c0e12', -3, hip + .6, 3, 6); box('#c9b06a', sx + 2.6, sh + 3.4, 1.9, 2.4); box('#11151c', sx - 2, sh - 1, 2.4, 4); }
  const hx = sx + 1.2 + lean * .25, hy = sh - 7.4; seg(sx + .4, sh, hx - .3, hy + 2, 2.1, 2, shade(skin, .75)); g.fillStyle = skin; g.beginPath(); g.ellipse(hx, hy, 3.7, 4.6, .06, 0, 7); g.fill(); g.beginPath(); g.moveTo(hx + 3.3, hy - .8); g.lineTo(hx + 4.7, hy + 1); g.lineTo(hx + 3.2, hy + 1.5); g.fill(); g.fillStyle = '#0000003a'; g.beginPath(); g.ellipse(hx - 1.6, hy + .6, 2.3, 4, 0, 0, 7); g.fill();
  if (me) { box('#17191b', hx - .4, hy + .3, 4.6, 3.8); g.fillStyle = top; g.beginPath(); g.moveTo(hx + 2.6, hy - 3.6); g.quadraticCurveTo(hx, hy - 6.6, hx - 3.4, hy - 4.6); g.quadraticCurveTo(hx - 6.4, hy, hx - 5, hy + 6); g.lineTo(hx + .8, hy + 5.4); g.quadraticCurveTo(hx - 1.4, hy, hx + 2.6, hy - 3.6); g.fill(); g.fillStyle = '#0000002c'; g.beginPath(); g.ellipse(hx - 3.4, hy + 1, 1.7, 4.6, .1, 0, 7); g.fill(); }
  else if (cop) { box('#1a2438', hx - 4.2, hy - 5, 8.4, 2.6); g.fillStyle = '#26324c'; g.beginPath(); g.ellipse(hx + .2, hy - 5.6, 5.4, 2.1, -.08, 0, 7); g.fill(); poly('#090b0f', hx + 2, hy - 2.9, hx + 6.6, hy - 1.8, hx + 3, hy - 2); }
  else { g.fillStyle = coat ? '#2c2f33' : '#241a14'; g.beginPath(); g.ellipse(hx - .7, hy - 1.5, 4.3, 4.1, 0, 2.4, 6.1); g.fill(); if (coat) box('#2c2f33', hx - 4.4, hy - 3.2, 8, 1.8); }
  if (a.lad) arm(2.5 - Math.sin(ph) * .3, .4, top);
  else if (me && G.paint?.live) { const q = Math.sin(G.t * 5) * .22; arm(1.9 + q, .5, top, (X, Y) => { box('#c9ced0', X - .4, Y - 6.4, 3.3, 7.4); box(PALS[G.paint.pal].b, X - .4, Y - 4.6, 3.3, 4); box('#f4f4f0', X + .3, Y - 8, 1.8, 1.6); if (G.paint.down) glow(X + 7, Y - 7, 9, PALS[G.paint.pal].b, .8); }); }
  else if (a.kind === 'ped' && (a.st === 'call' || a.see > 0)) arm(.7, 2.1, top, (X, Y) => { box('#0f1114', X, Y - 4.4, 1.8, 5); box('#cfe6ff', X - .5, Y - 4, .7, 4); });
  else if (cop && a.st !== 'chase') arm(.5, .95, top, (X, Y) => { box('#0d0f11', X - 1, Y - 1.4, 7, 2.4); });
  else arm(-sw + .06, el, top); g.restore();
}
function bubble(a) {
  const y = a.y - 72; if (a.st === 'chase') { text('!', a.x, y + 4, 26, '#ff5a4a'); return; } if (a.st === 'search') text('?', a.x, y + 4, 22, '#ffd08a'); if (a.see <= .05 && a.st !== 'call') return;
  disc('#0b0f10d0', a.x, y - 5, 10); g.strokeStyle = a.kind === 'cop' ? '#ff5a4a' : '#ffc96b'; g.lineWidth = 3; g.beginPath(); g.arc(a.x, y - 5, 8.4, -1.57, -1.57 + 6.28 * (a.st === 'call' ? 1 : a.see)); g.stroke(); if (a.kind === 'ped') box('#fff', a.x - 1.8, y - 9, 3.6, 7.4);
}

/* light map */
function lights(L, R, T, B, s, lots, lamps) {
  const A = AMB[G.city], q = .25 * s, c = lg, rgb = (k, b = 1) => `rgb(${k.map(v => Math.round(v * b * 255)).join()})`; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = rgb(A); c.fillRect(0, 0, lm.width, lm.height); c.setTransform(q, 0, 0, q, -L * q, -T * q); c.fillStyle = 'rgb(120,116,112)'; c.fillRect(L, 81, R - L, Math.max(0, B - 81));
  c.globalCompositeOperation = 'lighter'; const G2 = (x, y, r, col, a, ry) => glow(x, y, r, col, a, ry, c);
  for (const l of lots) { for (const [x, y, w, h, col, t] of l.lit) { if (t === 'subway') continue; c.globalAlpha = .75; c.fillStyle = col; c.fillRect(x, y, w, h); c.globalAlpha = 1; if (!t) G2(x + w / 2, y + h / 2, 44, col, .3); }
    if (l.m) { for (const [x, y, r, col, a, ry] of l.m.flood(l.x, l.w)) G2(x, y, r, col, a, ry); G2(l.x + l.w - 92, -60, 130, '#ffdca0', .4, 80); }
    if (l.k === 'board') for (const X of [70, 135, 200]) G2(l.x + X, -l.h - 48, 88, '#fff0cc', .62, 92); if (l.k === 'home') G2(l.door, -60, 110, '#ff8fa8', .42); if (l.k === 'alley') G2(l.x + 105, -130, 100, '#ffdca0', .45, 120); if (l.k === 'cop') G2(l.car, -30, 150, '#ffdca0', .3, 80); if (l.k === 'roof') G2(l.x + 128, -l.h - 50, 130, LAMP[G.city], .36, 80);
    if (l.t === 'el') G2(l.x + 250, ELY - 50, 300, '#e9efff', .45, 100); if (l.t === 'freight') G2(l.x + 250, -70, 300, LAMP[G.city], .3, 120);
    if (l.t === 'subway') { const y = UNDER - 132; c.fillStyle = 'rgb(105,112,104)'; c.fillRect(l.x, y, l.w, 148); for (let i = 0; i < 4; i++) G2(l.x + 83 + i * 110, y + 20, 130, '#f3f8e6', .5, 120); (l.tlit || []).forEach(([x, y, w, h, col]) => { c.globalAlpha = .4; c.fillStyle = col; c.fillRect(x, y, w, h); c.globalAlpha = 1; }); for (const X of [26, l.w - 26]) G2(l.x + X, 30, 40, '#eef6dd', .5, 120); } }
  for (const x of lamps) { G2(x + 19, -140, 120, LAMP[G.city], .8); G2(x + 19, -50, 230, LAMP[G.city], .95, 170); G2(x + 19, 8, 210, LAMP[G.city], .8, 60); }
  if (G.mode !== 'menu') {
    G2(P.x, P.y - 32, 74, '#dfe6f0', P.hid ? .1 : .3); if (G.paint?.live) G2(G.paint.sp.x, G.paint.sp.y + G.paint.sp.h / 2, 130, '#fff1dc', .35, 80);
    for (const k of W.cops) if (!k.lad && k.x > L - 260 && k.x < R + 260) { const x = k.x + k.dir * 15, y = k.y - 30, D = beam(); c.fillStyle = (() => { const z = c.createLinearGradient(x, 0, x + k.dir * D, 0); z.addColorStop(0, '#ffffff90'); z.addColorStop(.5, '#fff6dc60'); z.addColorStop(1, '#fff6dc00'); return z; })(); c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x + k.dir * D, y - 34); c.lineTo(x + k.dir * D, k.y + 8); c.lineTo(x + k.dir * 78, k.y + 6); c.lineTo(x, y + 3); c.fill(); }
    for (const k of W.cars) { G2(k.x + k.dir * 190, 30, 130, '#fff1cc', .8, 44); G2(k.x + k.dir * 170, -20, 110, '#fff1cc', .25, 70); G2(k.x, 30, 90, '#cfd8ff', .3, 50); if (k.used) { const f = Math.floor(G.t * 6) % 2; G2(k.x, -40, 330, f ? '#ff2a20' : '#2a5cff', 1, 260); } } if (G.heli !== undefined) { G2(G.heli, Math.min(P.y, 0) - 10, 80, '#eaf4ff', 1, 70); }
  }
  c.globalAlpha = 1; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(lm, 0, 0, lm.width * 4, lm.height * 4); g.globalCompositeOperation = 'source-over';
}
const beam = () => G.paint?.live ? 210 : 165;
function draw() {
  const C = CITIES[G.city], port = vh > vw, base = Math.min(vw / 392, vh / (port ? 640 : 400)), c = G.cam, pn = !!G.paint, land = !port && vh <= 560, s = c.s = base, ax = pn && land ? vw * .21 : vw / 2, ay = pn ? (land ? vh * .8 : vh * .385) : vh * (port ? .63 : .74);
  c.ax = lerp(c.ax ?? ax, ax, .15); c.ay = lerp(c.ay ?? ay, ay, .15); const tx = G.mode === 'menu' ? 900 + (G.t * 16) % (W.w - 1800) : P.x + (pn ? 0 : P.dir * 26), ty = G.mode === 'menu' ? 0 : P.y;
  if (G.snap || Math.abs(c.x - tx) > 900) { c.x = tx; c.y = ty; G.snap = false; } c.x = lerp(c.x, tx, .09); c.y = lerp(c.y, ty, .1); const say = G.mode === 'menu' ? vh * .47 : c.ay, half = vw / 2 / s; if (G.mode === 'play' && !pn) c.x = clamp(c.x, half, W.w - half);
  const L = c.x - c.ax / s, R = L + vw / s, T = c.y - say / s, B = T + vh / s, world = () => g.setTransform(dpr * s, 0, 0, dpr * s, -L * s * dpr, -T * s * dpr), vis = (x, m = 60) => x > L - m && x < R + m, live = G.mode !== 'menu';
  world(); if (T < 0) sky(L, R, Math.min(T, -200)); const lots = W.lots.filter(l => l.x < R + 40 && l.x + l.w > L - 40), lamps = []; for (let x = Math.floor(L / 340) * 340 - 170; x < R + 240; x += 340) if (!W.lots.some(l => l.m && x > l.x + 10 && x < l.x + l.w - 20)) lamps.push(x);
  if (T < 10) for (const l of lots) { const q = lotSprite(l); g.drawImage(q.c, q.x, q.y, q.w, q.h); } else lots.forEach(l => l.lit ||= []); ground(L, R, B);
  for (const l of lots) if (l.t === 'subway') { const q = tunnelSprite(l); g.drawImage(q.c, q.x, q.y, q.w, q.h); for (const X of [l.x + 26, l.x + l.w - 26]) { box('#33322e', X - 16, 0, 32, UNDER - 130); box('#191a19', X - 12, 0, 24, UNDER - 128); } }
  W.ladders.forEach(l => vis(l.x) && ladder(l));
  for (const p of W.spots) if (vis(p.x, 200)) { const x = p.x - p.w / 2;
    if (p.t === 'wall' || p.t === 'roof') { const r = rng(p.x | 0); g.globalAlpha = .62; for (let k = 0; k < 4; k++) box(['#a29f93', '#989589', '#aaa69a', '#908d82'][k], x - 4 + k * p.w * .25, p.y - 3 - r() * 4, p.w * .25 + 5, p.h + 5 + r() * 5); g.globalAlpha = 1; if (!CITIES[G.city].stucco) tex('brick', x - 4, p.y - 6, p.w + 9, p.h + 14, .25, .5); }
    if (p.art && !p.art.getContext) p.art = artCanvas(p.art, p.w, p.h); if (p.art) g.drawImage(p.art, x, p.y, p.w, p.h); }
  for (const c of W.cans) if (!c.got && vis(c.x)) { const y = c.lvl.y; g.fillStyle = grad(c.x - 3, 0, c.x + 3, 0, '#8d9396', '#eef1f2', '#7b8184'); g.fillRect(c.x - 3, y - 13, 6, 12); box('#d2365f', c.x - 3, y - 10, 6, 6); box('#f0f0ec', c.x - 1.6, y - 16, 3.2, 3); g.fillStyle = grad(c.x + 5, 0, c.x + 11, 0, '#8d9396', '#eef1f2', '#7b8184'); g.fillRect(c.x + 5, y - 13, 6, 12); box('#2f7fae', c.x + 5, y - 10, 6, 6); }
  if (live) { W.peds.forEach(p => vis(p.x) && person(p)); W.cops.forEach(c => vis(c.x) && person(c)); if (!P.hid) person(P); W.cars.forEach(k => vis(k.x, 120) && car(k.x, 58, k.dir)); }
  for (const x of lamps) { g.fillStyle = grad(x - 2, 0, x + 2.5, 0, '#6b7072', '#2b2e30'); g.fillRect(x - 2, -158, 4.2, 162); box('#3a3e40', x - 4.5, -12, 9, 16); g.strokeStyle = '#3f4446'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, -154); g.quadraticCurveTo(x + 3, -166, x + 17, -164); g.stroke(); box('#4a4f51', x + 10, -166, 20, 4.4); }
  if (WET[G.city] > .3) for (let i = 0; i < 3; i++) for (let x = Math.floor(L / 700) * 700 + 330; x < R + 60; x += 700) { const k = (G.t * .22 + i / 3) % 1; glow(x + Math.sin(k * 5 + i) * 8, 52 - k * 110, 14 + k * 42, '#c9ccd0', .2 * (1 - k)); }
  lights(L, R, T, B, s, lots, lamps); world(); g.globalCompositeOperation = 'lighter';
  for (const x of lamps) { const K = LAMP[G.city]; glow(x + 20, -161, 40, K, .55); box('#fff3d8', x + 12, -162, 16, 1.8); glow(x + 20, -96, 62, K, .3, 92); glow(x + 20, 4, 96, K, .22, 12); glow(x + 20, 44, 17, K, WET[G.city] * .7, 30); }
  for (const l of lots) { if (l.k === 'home') glow(l.door, 40, 34, '#ff7f9f', WET[G.city] * .55, 24); if (l.t === 'freight') glow(l.x + 476, -175, 24, '#ff3a2a', .7); if (l.t === 'subway') for (let i = 0; i < 4; i++) glow(l.x + 83 + i * 110, UNDER - 122, 46, '#f3f8e6', .32, 14); }
  if (live) {
    for (const k of W.cops) if (!k.lad && vis(k.x, 260)) { const x = k.x + k.dir * 17, y = k.y - 30, D = beam(), col = k.st === 'chase' ? '#ffb0a0' : k.see > .1 || k.st === 'search' ? '#ffd69a' : '#fff4d8'; g.fillStyle = grad(x, 0, x + k.dir * D, 0, col + '66', col + '22', col + '00'); g.beginPath(); g.moveTo(x, y - 1.6); g.lineTo(x + k.dir * D, y - 32); g.lineTo(x + k.dir * D, k.y + 4); g.lineTo(x + k.dir * 84, k.y + 4); g.lineTo(x, y + 2); g.fill(); glow(x, y, 11, col, .9); }
    for (const k of W.cars) if (vis(k.x, 420)) { const x = k.x + k.dir * 82; g.fillStyle = grad(x, 0, x + k.dir * 210, 0, '#fff1cc55', '#fff1cc00'); g.beginPath(); g.moveTo(x, 34); g.lineTo(x + k.dir * 210, 8); g.lineTo(x + k.dir * 210, 66); g.lineTo(x, 40); g.fill(); glow(x, 36, 26, '#fff1cc'); glow(k.x - k.dir * 83, 29, 14, '#ff2a20', .8); if (k.used) { const f = Math.floor(G.t * 6) % 2; glow(k.x + (f ? -11 : 7) * k.dir, 2, 60, f ? '#ff3a30' : '#3a6cff'); } }
    if (G.heli !== undefined) { const x = G.heli, y = Math.min(T + 130, P.y - 200), b = Math.min(P.y, 0) + 2; g.fillStyle = grad(0, y, 0, b, '#eaf4ff50', '#eaf4ff18'); g.beginPath(); g.moveTo(x + 4, y + 10); g.lineTo(x + 8, y + 10); g.lineTo(x + 46, b); g.lineTo(x - 42, b); g.fill(); glow(x + 6, y + 11, 16, '#eaf4ff'); }
  }
  g.globalCompositeOperation = 'source-over';
  if (live && G.heli !== undefined) { const x = G.heli, y = Math.min(T + 130, P.y - 200), k = Math.abs(Math.sin(G.t * 34)); g.fillStyle = '#0b0e10'; g.beginPath(); g.ellipse(x, y, 22, 9, 0, 0, 7); g.fill(); poly('#0b0e10', x - 14, y - 6, x - 66, y - 4, x - 66, y - 1, x - 12, y + 5); poly('#0b0e10', x - 60, y - 3, x - 70, y - 14, x - 64, y - 14, x - 54, y - 3); box('#0b0e10', x - 14, y + 11, 30, 1.4); box('#0b0e10', x - 2, y - 14, 3, 7); g.globalAlpha = .5; box('#0b0e10', x - 48 * k, y - 15, 96 * k, 1.4); g.globalAlpha = 1; if (G.t % 1 < .12) glow(x - 66, y - 12, 10, '#ff3a30'); }
  if (C.snow && T < 0) { for (let i = 0; i < 130; i++) { const r = rng(i + 1), z = .4 + r() * 1.4, X = (r() * 900 + Math.sin(G.t * .8 + i) * 10 - c.x * (z - .4)) % (R - L), x = L + (X + (R - L)) % (R - L), y = T + (r() * 900 + G.t * 26 * z) % (60 - T); g.globalAlpha = .3 + z * .3; disc('#eef3f7', x, y, z * .85); } g.globalAlpha = 1; }
  if (C.rain && T < 0) { g.strokeStyle = '#cfd8e026'; g.lineWidth = .8; g.beginPath(); for (let i = 0; i < 90; i++) { const r = rng(i + 5), x = L + ((r() * 800 - c.x) % (R - L) + (R - L)) % (R - L), y = T + (r() * 900 + G.t * (560 + r() * 160)) % (60 - T); g.moveTo(x, y); g.lineTo(x - 2.4, Math.min(y + 17, 62)); } g.stroke(); }
  if (live) { const p = G.near?.spot; if (p && !pn && G.mode === 'play' && !(p.art && p.art.full)) { g.strokeStyle = '#ffffffd0'; g.lineWidth = 1.6; const x = p.x - p.w / 2, y = p.y, q = 8; g.beginPath(); for (const [a, b, i, j] of [[x, y, 1, 1], [x + p.w, y, -1, 1], [x, y + p.h, 1, -1], [x + p.w, y + p.h, -1, -1]]) { g.moveTo(a + i * q, b); g.lineTo(a, b); g.lineTo(a, b + j * q); } g.stroke(); }
    for (const c of W.cans) if (!c.got && Math.abs(c.x - P.x) < 190 && c.lvl === P.lvl) { g.globalAlpha = .55 + Math.sin(G.t * 4) * .35; text('▾', c.x + 4, c.lvl.y - 22, 16, '#fff'); g.globalAlpha = 1; }
    if (P.hid) { g.globalAlpha = .85; text('Hidden', P.x, P.y - 66, 14, P.seenHide ? '#ff5a4a' : '#e8efe6'); g.globalAlpha = 1; } [...W.peds, ...W.cops].forEach(a => vis(a.x) && bubble(a)); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.drawImage(vig, 0, 0, vw, vh); PAT.film.setTransform(new DOMMatrix([1 / dpr * 1.4, 0, 0, 1 / dpr * 1.4, Math.random() * 256, Math.random() * 256])); g.globalAlpha = .3; g.fillStyle = PAT.film; g.fillRect(0, 0, vw, vh); g.globalAlpha = 1;
  { const l = W.lots.find(l => !sprites.has(l) && l.x < R + 420 && l.x + l.w > L - 420); if (l) lotSprite(l); } // build the next block before it scrolls in
  if (G.mode === 'play') {
    if (chasing()) { const f = Math.floor(G.t * 6) % 2 ? '#ff2a20' : '#2a5cff'; for (const [x, d] of [[0, 1], [vw, -1]]) { g.fillStyle = grad(x, 0, x + d * 70, 0, f + '80', f + '00'); g.fillRect(d > 0 ? 0 : vw - 70, 0, 70, vh); } for (const c of W.cops) if (c.st === 'chase' && !vis(c.x, 0)) { const e = c.x < P.x, y = say - 34; poly('#ff5a4a', e ? 8 : vw - 8, y, e ? 24 : vw - 24, y - 12, e ? 24 : vw - 24, y + 12); } }
    if (stick) { g.strokeStyle = '#ffffff50'; g.lineWidth = 2; g.beginPath(); g.arc(stick.x, stick.y, 48, 0, 7); g.stroke(); disc('#ffffff80', stick.x + inp.x * 40, stick.y + inp.y * 40, 20); }
    else if (!pn && G.clock < 40 && P.x === W.home + 40) text('Drag here to move', vw * .3, vh * .86, 21, '#ffffffcc');
  }
}

/* ───────── HUD ───────── */
let hudKey = '';
function hud() {
  const m = Math.floor(G.clock), key = [G.carry, m, Math.round(G.heat), P.cans, G.lastD, G.near.spot?.id, G.near.hide?.x, G.near.lad?.x, !!G.near.home, !!P.hid, !!P.lad].join();
  if (key !== hudKey) {
    hudKey = key; const mins = Math.floor(G.clock / NIGHT * 330), h = Math.floor(mins / 60) || 12; $('pts').textContent = fmt(G.carry); $('place').textContent = W.dist[Math.max(0, G.lastD)].name + ' ' + progress(G.city).d[Math.max(0, G.lastD)] + '/' + NEED;
    $('clock').textContent = h + ':' + String(mins % 60).padStart(2, '0'); const ht = Math.ceil(G.heat - .05); $('heat').setAttribute('aria-label', `Heat ${ht} of 5`); $('heat').innerHTML = [1, 2, 3, 4, 5].map(i => `<i class="${i <= ht ? 'on' : ''}"></i>`).join(''); $('cans').textContent = P.cans + (P.cans === 1 ? ' can' : ' cans');
    const n = G.near; $('paintBtn').hidden = !(n.spot || n.home); $('paintBtn').textContent = n.home ? 'Go home' : 'Paint'; $('hideBtn').hidden = !n.hide && !P.hid; $('hideBtn').textContent = P.hid ? 'Step out' : 'Hide'; $('climbBtn').hidden = !n.lad; if (n.lad) $('climbBtn').textContent = n.lad.top === P.lvl ? 'Climb down' : 'Climb up';
  }
  $('panel').classList.toggle('danger', chasing());
  // transit-map progress line
  const c = $('line'), w = c.clientWidth, q = Math.min(2, dpr); if (c.width !== Math.round(w * q)) { c.width = Math.round(w * q); c.height = 20 * q; } const k = c.getContext('2d'); k.setTransform(q, 0, 0, q, 0, 0); k.clearRect(0, 0, w, 20); const X = x => 6 + x / W.w * (w - 12), pr = progress(G.city).d;
  W.dist.forEach((d, i) => { k.fillStyle = pr[i] >= NEED ? '#ff4f86' : '#ffffff55'; k.fillRect(X(d.x0) + 1, 9, X(d.x1) - X(d.x0) - 3, 3); });
  for (const s of W.spots) { if (s.t === 'mark') { k.fillStyle = s.art ? '#ff4f86' : '#ffd27a'; const x = X(s.x); k.beginPath(); k.moveTo(x, 5.5); k.lineTo(x + 5, 10.5); k.lineTo(x, 15.5); k.lineTo(x - 5, 10.5); k.fill(); continue; } const y = s.lvl.y < 0 ? 5 : s.lvl.y > 0 ? 16 : 10.5; k.fillStyle = s.art ? '#ff4f86' : '#f6f1e7'; k.beginPath(); k.arc(X(s.x), y, s.art ? 3.2 : 2, 0, 7); k.fill(); }
  k.fillStyle = '#3ddc97'; k.fillRect(X(W.home) - 3, 6, 6, 9); k.fillStyle = '#fff'; k.beginPath(); k.moveTo(X(P.x), 11); k.lineTo(X(P.x) - 5, 1); k.lineTo(X(P.x) + 5, 1); k.fill();
}

/* ───────── menus ───────── */
function modal(title, body, btns, art) {
  $('modal').hidden = false; $('mTitle').textContent = title; const b = $('mBody'); b.textContent = ''; body(b); const a = $('mArt'); a.hidden = !art; if (art) artInto(a, art);
  const bs = $('mBtns'); bs.textContent = ''; btns.forEach(([t, f, hot], i) => { const e = document.createElement('button'); e.id = 'm-' + i; e.textContent = t; if (hot) e.className = 'hot'; e.onclick = () => { $('modal').hidden = true; f?.(); }; bs.append(e); }); $('modal').scrollTop = 0;
}
const para = (b, ...t) => t.forEach(s => { const p = document.createElement('p'); if (Array.isArray(s)) { p.className = 'r'; s.forEach(x => { const e = document.createElement('span'); e.textContent = x; p.append(e); }); } else p.textContent = s; b.append(p); });
function help() {
  const was = G.mode; if (was === 'play') G.mode = 'pause';
  modal('How to get up', b => para(b, 'Drag anywhere to walk, push further to run. Fire escapes and stairs take you to rooftops, train platforms and the subway.', 'Stand at a wall, train or cop car and hit Paint. Trace the letters. Tags are quick. Pieces and wildstyles take longer and pay far more.', 'Flashlights are cops. A ring over someone\'s head means they have noticed. If a pedestrian\'s ring fills, they call it in.', 'Walk past cops. If you sprint close behind one, they hear you and turn around.', 'Break line of sight, then hide in a doorway or behind a dumpster. Every roof has two ladders.', 'Every neighborhood has a real landmark. The plywood beside it pays triple.', 'Get back to the crash pad to bank your points with a bonus. Get caught and you lose half.', `All City: ${NEED} spots in all five districts, including ${NEED_TRAIN} train cars and ${NEED_COP} cop cars. Win every city in a region to own the region. Win all ${ALL.length} to go All Country.`), [[was === 'play' ? 'Hit the street' : 'Got it', () => { if (was === 'play') G.mode = 'play'; }, true]]);
}
const goal = (b, c) => { const p = progress(c); CITIES[c].districts.forEach((n, i) => para(b, [n, p.d[i] >= NEED ? 'Yours' : p.d[i] + ' of ' + NEED])); para(b, ['Train cars', Math.min(p.train, NEED_TRAIN) + ' of ' + NEED_TRAIN], ['Cop cars', Math.min(p.cop, NEED_COP) + ' of ' + NEED_COP], ['Landmarks (bonus)', p.mark + ' of 5']); };
function pause() { if (G.mode !== 'play') return; G.mode = 'pause'; inp.x = inp.y = 0; stick = null; modal(CITIES[G.city].name, b => goal(b, G.city), [['Keep going', () => G.mode = 'play', true], ['Next beat', () => { cue(); G.mode = 'play'; toast(MUSIC.TRACKS[tune.list[tune.at]].name); }], ['Music ' + (S.music ? 'off' : 'on'), () => { music(); G.mode = 'play'; }], ['Sound ' + (S.snd ? 'off' : 'on'), () => { sound(); G.mode = 'play'; }], ['End the night here', () => { G.mode = 'play'; endNight('quit'); }]]); }
function endNight(why) {
  if (G.paint) closePaint(); G.mode = 'over'; stick = null; inp.x = inp.y = 0; $('acts').hidden = true; if (snd.ac) { level(snd.siren, 0); level(snd.spray, 0); }
  const k = { bust: .5, home: G.unseen ? 1.25 : 1.1, dawn: 1, quit: 1 }[why], bank = Math.round(G.carry * k), country = Object.keys(CITIES).every(c => S.crown[c]), firstCountry = country && !S.country2, reg = CITIES[G.city].region, firstRegion = inRegion(reg).every(c => S.crown[c]) && !(S.regions ||= {})[reg]; if (country) S.country2 = true; if (firstRegion) S.regions[reg] = true;
  const before = S.rep; S.rep += bank; S.carry = 0; save(); buzz('heavy'); if (why === 'bust') tone(300, .6, .3, 'sawtooth', 70);
  const last = G.log.length ? Object.values(done(G.city)).sort((a, b) => b.pts - a.pts)[0] : null;
  modal(firstCountry ? 'All Country!' : firstRegion ? 'All ' + reg + '!' : { bust: 'Busted', home: 'Home safe', dawn: 'The sun is up', quit: 'Night over' }[why], b => {
    if (firstCountry) para(b, `${ALL.length} cities, coast to coast. Every one of them runs your name.`);
    else if (firstRegion) para(b, 'You run every city in this region: ' + inRegion(reg).map(c => CITIES[c].name).join(', ') + '.');
    para(b, ['Spots hit', G.log.length], ['Points earned', fmt(G.carry)], [{ bust: 'Lost to the cops', home: G.unseen ? 'Ghost bonus, never noticed' : 'Made it home bonus', dawn: 'No bonus after dawn', quit: 'No bonus' }[why], (bank === G.carry ? '' : bank < G.carry ? '−' : '+') + fmt(Math.abs(bank - G.carry))], ['Total rep', fmt(S.rep)]);
    for (const s of ['piece', 'wild']) if (before < STYLES[s].unlock && S.rep >= STYLES[s].unlock) para(b, STYLES[s].name + ' unlocked.'); goal(b, G.city);
  }, [['Go out again', () => { G.snap = true; startNight(G.city); }, true], ['Change city', menu]], last);
}
function menu() { G.mode = 'menu'; W = buildCity(G.city); G.snap = true; $('menu').hidden = false; $('hud').hidden = $('acts').hidden = $('panel').hidden = true; drawMenu(); }
function sound() { S.snd = !S.snd; save(); if (snd.ac) level(snd.out, S.snd ? .5 : 0); $('sndBtn').textContent = 'Sound ' + (S.snd ? 'on' : 'off'); }
function drawLogo() { const c = $('logo'), r = c.getBoundingClientRect(), q = Math.min(3, devicePixelRatio || 1); if (!r.width) return; c.width = r.width * q; c.height = r.height * q; const k = c.getContext('2d'); k.scale(q, q); k.save(); k.translate(r.width * .02, 0); renderArt(k, { ...layout('ALL', 'piece', r.width * .62, r.height * .52), plain: true }, PALS[2], STYLES.piece.layers); k.translate(r.width * .14, r.height * .44); renderArt(k, { ...layout('CITY', 'piece', r.width * .82, r.height * .56), plain: true }, PALS[0], STYLES.piece.layers); k.restore(); }
function drawMenu() {
  if (tune.region !== CITIES[G.city].region) cue(0); beatName();
  drawLogo(); $('tagName').value = S.name; artInto($('tagView'), { n: S.name, s: S.rep >= STYLES.wild.unlock ? 'wild' : S.rep >= STYLES.piece.unlock ? 'piece' : 'throw', p: S.pal });
  const region = REGIONS.includes(S.region) ? S.region : 'Northeast', rb = $('regions'); rb.textContent = ''; REGIONS.forEach((q, i) => { const b = document.createElement('button'), n = document.createElement('small'), a = inRegion(q); b.id = 'reg-' + i; b.setAttribute('aria-pressed', q === region); b.textContent = q; n.textContent = a.filter(c => S.crown[c]).length + ' of ' + a.length; b.append(n); b.onclick = () => { S.region = q; save(); drawMenu(); }; rb.append(b); });
  const box = $('cities'); box.textContent = ''; for (const id of inRegion(region)) { const C = CITIES[id], p = progress(id), b = document.createElement('button'); b.id = 'go-' + id; b.style.background = C.card; const n = document.createElement('b'), e = document.createElement('em'), s = document.createElement('span'); n.textContent = C.name; e.textContent = S.crown[id] ? 'All City' : p.d.reduce((a, v) => a + Math.min(v, NEED), 0) + ' of ' + NEED * 5; s.innerHTML = p.d.map(v => `<i style="--p:${Math.min(100, v / NEED * 100)}%"></i>`).join(''); b.append(n, e, s); b.onclick = () => { audioOn(); G.snap = true; startNight(id); }; box.append(b); }
  const n = Object.keys(CITIES).filter(c => S.crown[c]).length; $('country').textContent = `${fmt(S.rep)} rep. ${n === ALL.length ? 'You are All Country.' : `All Country: ${n} of ${ALL.length} cities.`}`; $('sndBtn').textContent = 'Sound ' + (S.snd ? 'on' : 'off');
}
$('tagName').oninput = e => { const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7); e.target.value = v; if (v.length >= 2) { S.name = v; save(); artInto($('tagView'), { n: v, s: S.rep >= STYLES.piece.unlock ? 'piece' : 'throw', p: S.pal }); } };
$('tagName').onblur = e => { e.target.value = S.name; window.scrollTo(0, 0); }; $('tagName').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
$('bookBtn').onclick = () => { const all = Object.entries(S.pieces).flatMap(([c, o]) => Object.values(o).map(p => ({ ...p, c }))).sort((a, b) => b.pts - a.pts).slice(0, 12); modal('Black book', b => { if (!all.length) return para(b, 'Empty for now. Your best work gets photographed and lands here.'); const d = document.createElement('div'); d.className = 'book'; b.append(d); all.forEach(p => { const f = document.createElement('div'), c = document.createElement('canvas'), t = document.createElement('span'); t.textContent = `${placeName(p.t, p.c, p.d)}, ${CITIES[p.c].districts[p.d]}, ${fmt(p.pts)}`; f.append(c, t); d.append(f); artInto(c, p); }); }, [['Close', null, true]]); };
$('helpBtn').onclick = help; $('sndBtn').onclick = () => { audioOn(); sound(); }; $('beatBtn').onclick = () => { audioOn(); cue(); }; $('musicBtn').onclick = () => { audioOn(); music(); }; $('pauseBtn').onclick = pause;
$('pickX').onclick = closePaint; $('bail').onclick = commit;

/* ───────── input ───────── */
let stick = null;
const act = { paint: () => G.near.home ? endNight('home') : openPaint(), hide: () => P.hid ? unhide() : G.near.hide && hide(G.near.hide), climb: () => G.near.lad && mount(G.near.lad) };
$('paintBtn').onclick = () => act.paint(); $('hideBtn').onclick = () => act.hide(); $('climbBtn').onclick = () => act.climb();
cv.addEventListener('pointerdown', e => { if (G.mode !== 'play' || G.paint || stick) return; audioOn(); stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch {} });
cv.addEventListener('pointermove', e => { if (stick?.id !== e.pointerId) return; let x = (e.clientX - stick.x) / 48, y = (e.clientY - stick.y) / 48; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } inp.x = x; inp.y = y; });
const drop = e => { if (stick?.id === e.pointerId) { stick = null; inp.x = inp.y = 0; } }; cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
const wall = $('wall'), at = e => { const r = wall.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
wall.addEventListener('pointerdown', e => { const p = G.paint; if (!p?.live || G.mode !== 'play') return; audioOn(); p.down = true; p.pid = e.pointerId; try { wall.setPointerCapture(e.pointerId); } catch {} sprayTo(...at(e), true); });
wall.addEventListener('pointermove', e => { const p = G.paint; if (!p?.down || p.pid !== e.pointerId) return; const ev = e.getCoalescedEvents?.() || []; for (const q of ev.length ? ev : [e]) if (G.paint?.down) sprayTo(...at(q)); });
for (const k of ['pointerup', 'pointercancel']) wall.addEventListener(k, () => { if (G.paint) G.paint.down = false; });
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (G.mode === 'play') { if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (!e.repeat) { if (e.code === 'Space' && !G.paint && (G.near.spot || G.near.home)) act.paint(); if (e.code === 'KeyH' && !G.paint) act.hide(); if (e.code === 'Escape') G.paint ? commit() : pause(); } } inp.keys[e.code] = true; });
addEventListener('keyup', e => inp.keys[e.code] = false); addEventListener('blur', () => { inp.keys = {}; });
addEventListener('resize', () => { resize(); if (G.mode === 'menu') drawLogo(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!G.paint) pause(); snd.ac?.suspend().catch(() => {}); } else snd.ac?.resume().catch(() => {}); });
document.addEventListener('gesturestart', e => e.preventDefault());

/* ───────── loop ───────── */
let last = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  if (G.mode !== 'pause') update(dt); draw(); if (G.mode === 'play') { hud(); drawWall(dt); }
  if (snd.ac) { beat(); level(snd.spray, G.paint?.down ? .5 : 0); level(snd.siren, G.mode === 'play' && chasing() ? .06 : 0); }
}
W = buildCity(G.city); W.cops = W.peds = W.cars = []; resize(); G.snap = true; menu();
document.fonts?.ready.then(() => G.mode === 'menu' && drawMenu());
requestAnimationFrame(frame);
window.allCity = { G, S, get W() { return W; }, get P() { return P; }, inp, act, update, renderArt, layout, PALS, draw, startNight, snd, tune, artCanvas }; // for tests
}
