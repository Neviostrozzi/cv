import * as T from 'three';
import { ROOMS, STOPS, WAYS, STORE, PLAN, PERSON, FACTS, RECEIPT } from './content.js';
import { loadWorld, Rooms, U } from './world.js';
import { Bird } from './bird.js';
import { Panel, Slip, Spring, SERIF, SANS, INK } from './panel.js';

const $ = s => document.querySelector(s), V = a => new T.Vector3(...a), clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp, damp = T.MathUtils.damp;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, LAST = ROOMS.length - 1;
const smoother = t => Math.min(1, Math.max(0, t * t * t * (t * (6 * t - 15) + 10)));

/* ---------- facts and contact ---------- */
{ const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replaceAll('Neu-Ulm', '<span style="white-space:nowrap">Neu-Ulm</span>'), P = PERSON;
  $('#facts').innerHTML = '<h2>' + P.name + '</h2><p class="me">geboren am ' + P.born + '<br>' + P.street + ', ' + P.city + '<br><a href="mailto:' + P.mail + '">' + P.mail + '</a></p>' + '<div class="cols">' + FACTS.map(([h, rows], i) => (i < 2 ? '<div>' : '') + '<h3>' + h + '</h3>' + rows.map(([a, b, c]) => '<div class="row"><span>' + esc(a || b) + '</span><div>' + (a ? '<b>' + esc(b) + '</b>' + (c ? '<br>' + esc(c) : '') : esc(c)) + '</div></div>').join('') + (i === 0 || i === 2 ? '</div>' : '')).join('') + '</div>';
  const a = $('.mail a'); a.href = 'mailto:' + P.mail + '?subject=' + encodeURIComponent('Besichtigungstermin'); a.textContent = P.mail; $('address').textContent = P.name + ', ' + P.street + ', ' + P.city;
  $('#copy').onclick = async e => { try { await navigator.clipboard.writeText(P.mail); e.target.textContent = 'Kopiert'; } catch { e.target.textContent = 'Bitte von Hand markieren'; } setTimeout(() => e.target.textContent = 'E-Mail kopieren', 2200); }; }
document.querySelectorAll('dialog').forEach(d => { d.querySelector('.close').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); }; });
$('#dots').innerHTML = $('#labels').innerHTML = ''; ROOMS.forEach((r, i) => { const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('span'); s.textContent = r.name; b.append(s); b.setAttribute('aria-label', r.name); b.onclick = () => jump(i); li.append(b); $('#dots').append(li); const t = document.createElement('button'); t.textContent = r.name; t.hidden = true; t.onclick = () => jump(i); $('#labels').append(t); });

/* ---------- renderer ---------- */
let gl; try { gl = new T.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('#start span').textContent = 'Kurz gefasst lesen'; $('#start').disabled = false; $('#start').onclick = () => $('#sheet').showModal(); throw e; }
let ratio = Math.min(devicePixelRatio, 1.75); gl.setPixelRatio(ratio); gl.toneMapping = T.CustomToneMapping;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .06, 700);
const world = await loadWorld(gl, p => $('#start').style.setProperty('--p', p.toFixed(3))).catch(e => { $('#start span').textContent = 'Das Haus lädt nicht. Kurz gefasst lesen'; $('#start').disabled = false; $('#start').onclick = () => $('#sheet').showModal(); throw e; });
const face = async (name, file, weight) => { const f = new FontFace(name, await (await fetch(file)).arrayBuffer(), { weight }); document.fonts.add(await f.load()); };
await Promise.race([Promise.all([face('Newsreader Paper', 'assets/newsreader.woff2', '300 600'), face('Figtree Paper', 'assets/figtree.woff2', '400 700')]).catch(() => 0), new Promise(r => setTimeout(r, 4000))]);
scene.add(world.scene, world.sky);
const bird = new Bird(), panel = new Panel(gl), slip = new Slip(gl.capabilities.getMaxAnisotropy()); bird.root.scale.setScalar(1.7); scene.add(bird.root, panel.group, slip.mesh);
const rooms = new Rooms(gl, scene, world), dyn = world.dyn;

// soft contact shadow under the bird
const shade = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(10,14,16,.62)'); g.addColorStop(.5, 'rgba(10,14,16,.26)'); g.addColorStop(1, 'rgba(10,14,16,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const m = new T.Mesh(new T.PlaneGeometry(.2, .24), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; scene.add(m); return m; })();

// halos around lamps, only in the evening
const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,150,.9)'); g.addColorStop(.18, 'rgba(255,186,105,.34)'); g.addColorStop(.5, 'rgba(255,160,80,.08)'); g.addColorStop(1, 'rgba(255,150,70,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const m = new T.SpriteMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 });
  const put = (x, y, z, s) => { const p = new T.Sprite(m); p.position.set(x, y, z); p.scale.setScalar(s); scene.add(p); }; [[0, 2.13, -2.7, .6], [-3.3, 1.6, -.98, .7], [3.5, 2.26, -2.1, .6], [-3.72, 1.58, -8.85, .6], [3.6, 2.03, -7.4, .7], [-.88, 1.76, .44, .8], [1.75, 2.1, -10.5, .8], [.95, .23, 3, .6], [-.95, .23, 5.2, .6], [-4.8, .23, 2.4, .6], [4.6, .23, 2.2, .6], [5.7, 3.3, 10.9, 1.6]].forEach(a => put(...a));
  const row = (a, b, n, sag) => { for (let i = 1; i < n; i++) { const t = i / n; put(lerp(a[0], b[0], t), 2.6 - sag * 4 * t * (1 - t), lerp(a[1], b[1], t), .34); } }; row([-5.45, -10.6], [-5.45, -14.3], 7, .25); row([-5.45, -14.3], [5.3, -14.3], 17, .45); row([5.3, -10.5], [5.3, -14.3], 7, .25); return m; })();

/* ---------- route ---------- */
const PERCH = ROOMS.map(r => V(r.perch)), LOOK = STOPS.map(q => V(q.l)), TIGHT = 1.2;
const fovOf = f => cam.aspect >= TIGHT ? f : clamp(f * (1 + (TIGHT - cam.aspect) * .7), f, 84);
/** Wide screens: text beside the bird. Narrow ones: text above, bird below it, so the camera aims at the bird (and at the thing to click, if both fit). */
function aim() { STOPS.forEach((q, i) => { const L = LOOK[i].set(...q.l); if (cam.aspect >= TIGHT || i === 0) { if (i === 0 && cam.aspect < TIGHT) L.set(-1.7, 3.5, 0); return; }
    const p = V(q.p), b = PERCH[i].clone().setY(PERCH[i].y + .14).sub(p), h = V(ROOMS[i].hot.at).sub(p), half = Math.atan(Math.tan(fovOf(q.f) * Math.PI / 360) * cam.aspect), yb = Math.atan2(b.x, -b.z), d = Math.atan2(Math.sin(Math.atan2(h.x, -h.z) - yb), Math.cos(Math.atan2(h.x, -h.z) - yb)), yaw = yb + (Math.abs(d) < half * 1.5 ? d / 2 : clamp(d, -half * .45, half * .45));
    const tv = Math.tan(fovOf(q.f) * Math.PI / 360), pitch = clamp(Math.atan2(b.y, Math.hypot(b.x, b.z)) + Math.atan(.50 * tv), -.5, .16); L.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(3).add(p); }); }
const SEG = WAYS.map((w, i) => { const mk = a => new T.CatmullRomCurve3(a, false, 'centripetal'), b = [PERCH[i], PERCH[i].clone().lerp(V(w.bird[0]), .22).add(V([0, .14, 0])), ...w.bird.map(V), PERCH[i + 1].clone().lerp(V(w.bird.at(-1)), .16).add(V([0, .09, 0])), PERCH[i + 1]], bc = mk(b);
  const len = bc.getLengths(400), arc = k => len[Math.round(k / (b.length - 1) * 400)] / len[400];
  return { s: w.s, cam: mk([V(STOPS[i].p), ...w.cam.map(c => V(c[0])), V(STOPS[i + 1].p)]), look: mk([LOOK[i], ...w.cam.map(c => V(c[1])), LOOK[i + 1]]), bird: bc, keys: i === 0 ? [[0, 0], [.34, arc(5)], [.50, arc(5)], [.84, 1]] : [[0, 0], [.80, 1]] }; });
const along = (keys, t) => { for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, x] = keys[i - 1], [b, y] = keys[i], k = clamp((t - a) / (b - a), 0, 1); return x + (y - x) * (k * k * (3 - 2 * k)); } return 1; };
const SEE = [['ext', 'far', 'top', 'hall', 'kitchen', 'store', 'living'], ['hall', 'kitchen', 'living', 'store'], ['kitchen', 'hall', 'living'], ['kitchen', 'hall', 'living', 'office', 'terrace'], ['living', 'office', 'terrace', 'kitchen'], ['living', 'kitchen', 'hall', 'office', 'terrace'], ['office', 'living', 'terrace'], ['terrace', 'living', 'office']];
const ZONE = ['ext', 'hall', 'kitchen', 'kitchen', 'living', 'living', 'office', 'terrace'];
const EXPO = { day: [1.5, 2.15, 1.7, 1.75, 1.55, 1.75, 2.0, 1.4], night: [1.9, 1.5, 1.35, 1.4, 1.45, 1.6, 1.4, 1.9] };

let cur = 0, move = null, plan = false, store = false, night = false, landed = true;
const pos = V(STOPS[0].p), tgt = V(STOPS[0].l), s = { mix: new Spring(0, 9, 6), plan: 0, store: 0, fov: 40, expo: 1.5 }, pointer = { x: 0, y: 0, tx: 0, ty: 0 };
const act = { front: 0, slide: 0, bell: 0, key: 0, cam: 0, ball: null, glint: 0 };
const box = new T.Box3();
function leather() { // football: 12 pentagons and 20 hexagons as cells around their centres
  const g = (1 + Math.sqrt(5)) / 2, P = []; for (const a of [-1, 1]) for (const b of [-g, g]) P.push([0, a, b], [a, b, 0], [b, 0, a]); const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, pent = P.map(n), hex = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) { const d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; if (d(pent[i], pent[j]) > .4 && d(pent[j], pent[k]) > .4 && d(pent[i], pent[k]) > .4) hex.push(n([0, 1, 2].map(q => pent[i][q] + pent[j][q] + pent[k][q]))); }
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const t = (j + .5) / H * Math.PI, p = (i + .5) / W * Math.PI * 2, v = [Math.sin(t) * Math.cos(p), Math.cos(t), Math.sin(t) * Math.sin(p)]; let a = -9, b = -9, black = false; const cell = (q, off, isP) => { const d = -Math.acos(Math.min(1, v[0] * q[0] + v[1] * q[1] + v[2] * q[2])) + off; if (d > a) { b = a; a = d; black = isP; } else if (d > b) b = d; }; for (const q of pent) cell(q, -.055, true); for (const q of hex) cell(q, 0, false); const s = clamp((a - b) / .028, 0, 1), base = black ? 30 : 236, o = (j * W + i) * 4, w = (.55 + .45 * s); im.data[o] = base * w; im.data[o + 1] = (base - (black ? -4 : 3)) * w; im.data[o + 2] = (base - (black ? -6 : 12)) * w; im.data[o + 3] = 255; } x.putImageData(im, 0, 0); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 4; return m; }
if (dyn.ball) { const m = dyn.ball; act.r = .11; m.clear(); m.add(new T.Mesh(new T.SphereGeometry(act.r, 48, 32), new T.MeshStandardMaterial({ map: leather(), roughness: .5 }))); world.mats.living.push(m.children[0].material); m.position.y = act.r + .004; act.ball = { v: V([0, 0, 0]), home: m.position.clone(), rot: new T.Quaternion() }; }

/* ---------- sound: only as an answer to a click ---------- */
let ac; const tone = (f, t, d, v = .12, type = 'sine', to) => { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d + .02); };
const noise = (t, d, v, f) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 2; const q = ac.createBufferSource(), g = ac.createGain(), l = ac.createBiquadFilter(); l.type = 'bandpass'; l.frequency.value = f; g.gain.value = v; q.buffer = b; q.connect(l).connect(g).connect(ac.destination); q.start(ac.currentTime + t); };
const sound = { on() { try { ac ??= new AudioContext(); ac.resume(); return true; } catch { return false; } }, chirp() { [0, .09, .2, .28].forEach((t, i) => tone(3100 + i * 260, t, .075, .035, 'sine', 4700 - i * 150)); }, bell() { [2093, 4186.5, 5587, 8372].forEach((f, i) => tone(f, 0, 1.6 - i * .3, [.11, .05, .03, .015][i])); }, latch() { noise(0, .05, .5, 1800); noise(.09, .07, .4, 900); }, click() { noise(0, .03, .7, 3200); noise(.11, .04, .5, 2200); }, thud() { tone(150, 0, .16, .3, 'sine', 70); }, print() { for (let i = 0; i < 9; i++) noise(i * .06, .035, .25, 2400); }, key() { [5200, 6400, 7300].forEach((f, i) => tone(f, i * .05, .25, .03)); } };

/* ---------- panel ---------- */
const probe = new T.PerspectiveCamera();
/** Finds the largest readable text that fits the free part of the screen and never covers the bird. Works in screen shares, then goes back into the room. */
function restPlace(i) {
  const q = STOPS[i], a = V(q.p), W = innerWidth, H = innerHeight, tv = Math.tan(fovOf(q.f) * Math.PI / 360), narrow = cam.aspect < TIGHT; probe.position.copy(a); probe.up.set(0, 1, 0); probe.lookAt(LOOK[i]); probe.updateMatrixWorld(); probe.fov = fovOf(q.f); probe.aspect = cam.aspect; probe.updateProjectionMatrix(); probe.matrixWorldInverse.copy(probe.matrixWorld).invert();
  const s2 = v => { const n = v.project(probe); return [(n.x + 1) / 2 * W, (1 - n.y) / 2 * H]; }, top = s2(PERCH[i].clone().setY(PERCH[i].y + .31)), foot = s2(PERCH[i].clone()), size = foot[1] - top[1];
  const bubble = panel.mode !== 'blatt', gap = bubble ? clamp(H * .075, 34, 64) : 20, free = narrow ? { l: 14, r: W - 14, t: 78, b: Math.min(top[1] - gap, H - 96) } : { l: 20, r: W - 20, t: H < 520 ? 14 : 76, b: H - (H < 520 ? 66 : 84) };
  if (!narrow) { const room = ROOMS[i].side > 0 ? [Math.max(W * .5, top[0] + size * .75 + 26), free.r] : [free.l, Math.min(W * .5, top[0] - size * .75 - 26)]; [free.l, free.r] = room; }
  const want = clamp(H * .0238, 15, 25), extra = bubble ? .04 : 0; let best = null;
  for (let px = want; px >= 9.5 && !best; px -= .5) for (const w of narrow ? [(free.r - free.l) / px * .0378 - extra] : [.92, .84, 1.0, 1.1, .76, .68, .6]) { if (w < .36) continue; const m = px / .0378, h = panel.measure(ROOMS[i], Math.min(w, 1.15)); if ((Math.min(w, 1.15) + extra) * m <= free.r - free.l + 1 && (h + extra) * m <= free.b - free.t) { best = { px, w: Math.min(w, 1.15), h, m }; break; } }
  best ??= { px: 9.5, w: .7, h: panel.measure(ROOMS[i], .7), m: 9.5 / .0378 };
  const d = H / best.m / (2 * tv), halfW = (best.w + extra) * best.m / 2, cx = narrow ? (free.l + free.r) / 2 : ROOMS[i].side > 0 ? Math.min(free.r - halfW - W * .022, Math.max(free.l + halfW, W * .76)) : Math.max(free.l + halfW + W * .022, Math.min(free.r - halfW, W * .24)), halfH = (best.h + extra) * best.m / 2, cy = narrow ? free.b - halfH - Math.max(0, (free.b - free.t - 2 * halfH) * .3) : clamp(H * .46, free.t + halfH, free.b - halfH);
  const at = new T.Vector3((cx / W * 2 - 1) * tv * cam.aspect * d, (1 - cy / H * 2) * tv * d, -d).applyMatrix4(probe.matrixWorld), f = LOOK[i].clone().sub(a).normalize();
  return { p: at, a, w: best.w, turn: narrow ? 0 : Math.atan((cx / W * 2 - 1) * tv * cam.aspect) * .5, tilt: -Math.asin(f.y) * (narrow ? .9 : .7), rect: [cx - halfW, cy - halfH, cx + halfW, cy + halfH], bird: [top[0] - size * .55, top[1], top[0] + size * .55, foot[1]], px: best.px }; }
function speak(i) { const r = ROOMS[i]; if (!r.text) return; const q = restPlace(i); panel.rect = q.rect; const beak = PERCH[i].clone().add(new T.Vector3(Math.sin(r.yaw) * .1, .24, Math.cos(r.yaw) * .1)); panel.env = envOf(i); panel.fill(r, q.p, beak, q.a, q.w, q.turn, q.tilt); panel.enter(calm); $('#reader').textContent = r.title + '. ' + r.text + ' ' + r.where + ', ' + r.when + '.'; }
const envOf = i => rooms.env[night ? 1 : 0]?.[ZONE[i]] ?? null;

/* ---------- interface ---------- */
let hint, sayT; const say = (t, ms = 4600) => { $('#say').textContent = t; $('#say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => $('#say').classList.remove('on'), ms); };
function ui() { const still = !move && !plan; $('#hero').classList.toggle('off', cur !== 0 || !still); $('#veil').classList.toggle('in', cur !== 0 || !still); $('nav').classList.toggle('off', plan || (cur === 0 && !move)); $('#prev').disabled = cur === 0; const n = ROOMS[cur + 1]; $('#next span').textContent = store ? 'Zurück in den Flur' : n ? n.name : 'Von vorn'; $('#next').setAttribute('aria-label', store ? 'Zurück in den Flur' : n ? 'Weiter: ' + n.name : 'Von vorn beginnen');
  document.querySelectorAll('#dots button').forEach((b, i) => i === cur ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); [...$('#labels').children].forEach((b, i) => { b.hidden = !plan; b.classList.toggle('on', i === cur); }); $('#plan').setAttribute('aria-pressed', plan); document.body.classList.toggle('abend', night); $('#look').setAttribute('aria-label', night ? 'Zum Nachmittag wechseln' : 'Zum Abend wechseln');
  document.querySelectorAll('#variant button').forEach(b => b.classList.toggle('on', b.dataset.v === panel.mode)); $('#variant').classList.toggle('off', cur === 0 || plan); $('#cta').hidden = !(still && cur === LAST); const h = $('#hot'); h.hidden = !still || store || cur === 0; if (!h.hidden) { h.querySelector('span').textContent = ROOMS[cur].hot.say; h.setAttribute('aria-label', ROOMS[cur].hot.say); } act.glint = 0; }
function settle(i) { cur = i; move = null; store = false; const q = STOPS[i]; pos.set(...q.p); tgt.copy(LOOK[i]); ui(); }
function jump(i) { if (i === cur && !plan && !move) return; if (!plan && !move && Math.abs(i - cur) === 1) return go(i - cur); $('#fade').classList.add('on'); panel.leave(); slip.hide(); setTimeout(() => { plan = false; s.plan = 0; panel.group.visible = false; panel.open = false; slip.mesh.visible = false; settle(i); bird.root.position.copy(PERCH[i]); bird.yaw = ROOMS[i].yaw; act.front = i > 0 ? 1 : 0; act.slide = i === LAST ? 1 : 0; s.fov = STOPS[i].f; speak(i); $('#fade').classList.remove('on'); }, calm ? 0 : 320); }
function go(d) { if (plan) return jump(cur); if (store) { store = false; slip.hide(); ui(); setTimeout(() => cur === 1 && !store && !move && speak(1), 500); if (d < 0 || d > 0) return; }
  if (move) { if (move.t < .9) move.rush = true; return; } const to = cur + d; if (to < 0) return; if (to > LAST) return jump(0); if (calm) return jump(to); const i = Math.min(cur, to), dir = V(STOPS[to].p).sub(V(STOPS[cur].p)).normalize(); panel.leave(dir); slip.hide(); $('#say').classList.remove('on'); move = { from: cur, to, d, t: 0, seg: SEG[i], i, said: false }; cur = to; if (ac) sound.chirp(); ui(); }
$('#start').onclick = () => { sound.on() && sound.latch(); go(1); }; $('#next').onclick = () => go(1); $('#prev').onclick = () => go(-1);
$('#look').onclick = () => { night = !night; if (!rooms.env[night ? 1 : 0].hall) rooms.capture(night ? 1 : 0, [bird.root, panel.group, slip.mesh, shade]); s.mix.to = night ? 1 : 0; s.swap = true; ui(); };
$('#plan').onclick = () => { if (move) return; plan = !plan; if (plan) { panel.leave(); slip.hide(); store = false; } else speak(cur); ui(); };
$('#short').onclick = () => $('#sheet').showModal(); $('#cta').onclick = () => hot('contact');
$('#variant').onclick = e => { const v = e.target.dataset.v; if (!v || v === panel.mode) return; panel.mode = v; panel.group.visible = false; panel.open = false; if (!move && !store) speak(cur); ui(); };
addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); go(1); } if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1); } });
let down = null; const ray = new T.Raycaster(), m2 = new T.Vector2();
$('#c').onpointerdown = e => down = [e.clientX, e.clientY]; $('#c').onpointerup = e => { if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; down = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && e.pointerType === 'touch') return go(dx < 0 ? 1 : -1); if (Math.hypot(dx, dy) < 8) { const t = pick(e); if (t === 'bird') { sound.on() && sound.chirp(); bird.chirp(); } else if (t) hot(t); } };
addEventListener('pointermove', e => { pointer.tx = e.clientX / innerWidth * 2 - 1; pointer.ty = e.clientY / innerHeight * 2 - 1; if (e.target === $('#c')) $('#c').style.cursor = pick(e) ? 'pointer' : ''; });
const TARGET = { store: 'store', bell: 'bell', photo: 'camera', ball: 'ball', facts: 'screen', contact: 'key', enter: 'front' };
function pick(e) { if (move || plan) return null; ray.setFromCamera(m2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); box.setFromObject(bird.mesh); box.expandByScalar(.03); if (ray.ray.intersectsBox(box)) return 'bird'; if (store) return null; const a = ROOMS[cur].hot?.act, o = dyn[TARGET[a]]; if (!o) return null; box.setFromObject(o).expandByScalar(a === 'key' || a === 'bell' ? .05 : .01); return ray.ray.intersectsBox(box) ? a : null; }
$('#hot').onclick = () => hot(ROOMS[cur].hot.act);

/* ---------- things to play with ---------- */
function slipCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); return c; }
function hot(a) { sound.on(); const face = V(STOPS[cur].p);
  if (a === 'enter') return go(1);
  if (a === 'store') { store = true; panel.leave(); sound.latch(); bird.chirp(); say('Hier lagern die Floskeln. Die brauchen wir heute nicht.', 7000); ui(); }
  if (a === 'bell') { sound.bell(); act.bell = 1; bird.chirp(); say('Komme sofort!', 2200); }
  if (a === 'receipt') { sound.print(); const c = slipCanvas(560, 900, x => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 560, 900); x.fillStyle = '#23302e'; x.textAlign = 'center'; x.font = '400 64px ' + SERIF; x.fillText('Kassenbon', 280, 110); x.font = '500 26px ' + SANS; x.fillText('Sommer 2025', 280, 156); x.setLineDash([8, 8]); x.strokeStyle = '#8b958f'; x.lineWidth = 2; for (const y of [200, 590]) { x.beginPath(); x.moveTo(44, y); x.lineTo(516, y); x.stroke(); } x.font = '500 31px ' + SANS; RECEIPT.forEach(([l, r], i) => { x.textAlign = 'left'; x.fillText(l, 44, 272 + i * 82); x.textAlign = 'right'; x.fillText(r, 516, 272 + i * 82); }); x.textAlign = 'left'; x.font = '600 38px ' + SANS; x.fillText('Summe', 44, 662); x.textAlign = 'right'; x.fillText('viel gelernt', 516, 662); x.textAlign = 'center'; x.font = '400 31px ' + SERIF; x.fillText('Vielen Dank für Ihren Besuch', 280, 760); for (let i = 0, q = 110; q < 450; i++) { const w = 2 + (i * 7 % 5); x.fillRect(q, 800, w, 56); q += w + 3 + (i * 3 % 4); } });
    slip.set(c, .21, .3375); slip.mat.envMap = envOf(cur); slip.rise(new T.Vector3(-2.34, 1.38, -4.16), new T.Vector3(-2.98, 1.53, -3.08), face); bird.chirp(); }
  if (a === 'photo') { act.cam = 1; sound.click(); draw(0); const src = gl.domElement, c = slipCanvas(700, 820, x => { x.fillStyle = '#fdfcf7'; x.fillRect(0, 0, 700, 820); const q = Math.min(src.width, src.height); x.drawImage(src, (src.width - q) * .62, (src.height - q) / 2, q, q, 44, 44, 612, 612); x.fillStyle = INK; x.textAlign = 'center'; x.font = '400 46px ' + SERIF; x.fillText('Der erste Eindruck zählt.', 350, 742); }); $('#flash').classList.remove('on'); void $('#flash').offsetWidth; if (!calm) $('#flash').classList.add('on');
    slip.set(c, .36, .4217); slip.mat.envMap = envOf(cur); slip.rise(new T.Vector3(-.2, 1.4, -5.8), new T.Vector3(-2.93, 1.5, -6.05), face); bird.chirp(); }
  if (a === 'ball' && act.ball) { sound.thud(); act.ball.v.set(1.5 + Math.random() * .6, 3.1, -1.7 - Math.random() * .6); bird.chirp(); }
  if (a === 'facts') $('#sheet').showModal();
  if (a === 'contact') { sound.key(); act.key = 1; setTimeout(() => $('#contact').showModal(), calm ? 0 : 650); } }

/* ---------- every frame ---------- */
const tmp = new T.Vector3(), tmp2 = new T.Vector3(), A = new T.Vector3(), L = new T.Vector3(); let clock = 0;
function draw(dt) { clock += dt; const t = clock; pointer.x = damp(pointer.x, pointer.tx, 4, dt); pointer.y = damp(pointer.y, pointer.ty, 4, dt); U.time.value = t;
  let flying = false, speed = 0, vis = new Set(['ext', 'far', 'top', ...SEE[cur]]);
  if (move) { const m = move; m.t = Math.min(1, m.t + dt / m.seg.s * (m.rush ? 2.1 : 1)); const back = m.d < 0, e = smoother(m.t), u = back ? 1 - e : e, k = m.seg.cam.getUtoTmapping(u); m.seg.cam.getPoint(k, pos); m.seg.look.getPoint(k, tgt); SEE[m.from].forEach(z => vis.add(z));
    s.fov = lerp(STOPS[m.from].f, STOPS[m.to].f, e); const b = along(back ? [[0, 0], [.8, 1]] : m.seg.keys, m.t), q = back ? 1 - b : b; m.seg.bird.getPointAt(clamp(q, 0, 1), tmp); m.seg.bird.getTangentAt(clamp(q, 0, 1), tmp2); if (back) tmp2.negate(); speed = tmp.distanceTo(bird.root.position) / Math.max(dt, .001); flying = b > .004 && b < .992; const hover = flying && speed < .25; bird.root.position.copy(tmp); if (flying) { bird.root.position.y += Math.sin(t * 7) * .012; turn(hover ? Math.PI : Math.atan2(tmp2.x, tmp2.z), dt, 9); bird.root.rotation.z = damp(bird.root.rotation.z, clamp(-tmp2.x * .2, -.35, .35), 6, dt); }
    if (b >= .992) { turn(ROOMS[m.to].yaw, dt, 8); if (!m.said && m.t > .8) { m.said = true; speak(m.to); } } if (m.t >= 1) { const said = m.said, i = m.to; settle(i); if (!said) speak(i); } }
  else { bird.root.position.copy(PERCH[cur]); turn(ROOMS[cur].yaw, dt, 6); bird.root.rotation.z = damp(bird.root.rotation.z, 0, 8, dt); }
  function turn(y, dt, k) { const d = ((y - bird.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; bird.yaw += d * Math.min(1, dt * k); bird.root.rotation.y = bird.yaw; }

  // doors: open before anybody comes near, closed again when the last one is through
  const inMove = move && move.i === 0, wantFront = inMove ? (move.d > 0 ? move.t > .36 : move.t < .72) : cur >= 1 && cur < 3; act.front = damp(act.front, wantFront ? 1 : 0, 4.2, dt); if (dyn.front) { dyn.front.rotation.y = act.front * 2.35; if (dyn.front_G) { dyn.front_G.rotation.y = dyn.front.rotation.y; } }
  const wantSlide = move ? move.i === LAST - 1 : cur === LAST; act.slide = damp(act.slide, wantSlide ? 1 : 0, 3.4, dt); for (const k of ['slide', 'slideglass_G', 'slideglass']) if (dyn[k]) dyn[k].position.x = 3.4 - act.slide * 1.72;
  s.store = calm ? +store : damp(s.store, store ? 1 : 0, 3.6, dt); if (dyn.store) dyn.store.rotation.y = s.store * 2.55; if (store || s.store > .02) vis.add('store');

  // small moving things
  act.bell = Math.max(0, act.bell - dt * 3); if (dyn.bell) dyn.bell.scale.set(1 + .06 * act.bell, 1 - .22 * act.bell * Math.abs(Math.sin(act.bell * 9)), 1 + .06 * act.bell);
  act.key = damp(act.key, document.querySelector('#contact[open]') || act.key > .9 && !$('#contact').open ? act.key : 0, 2, dt); if (dyn.key) { dyn.key.userData.y ??= dyn.key.position.y; dyn.key.position.y = dyn.key.userData.y + act.key * .16; dyn.key.rotation.y = act.key * 2.2; }
  if (act.ball) { const o = dyn.ball, b = act.ball; if (b.v.lengthSq() > .0004 || o.position.y > act.r + .012) { b.v.y -= 9.8 * dt; o.position.addScaledVector(b.v, dt); if (o.position.y < act.r + .004) { o.position.y = act.r + .004; b.v.y = Math.abs(b.v.y) > .5 ? Math.abs(b.v.y) * .55 : 0; b.v.x *= .985; b.v.z *= .985; } if (o.position.x < -5.3 || o.position.x > 1.25) { b.v.x *= -.7; o.position.x = clamp(o.position.x, -5.3, 1.25); } if (o.position.z < -8.2 || o.position.z > -4.8) { b.v.z *= -.7; o.position.z = clamp(o.position.z, -8.2, -4.8); } if (b.v.y === 0) { b.v.multiplyScalar(Math.max(0, 1 - dt * .7)); } b.rot.setFromAxisAngle(tmp.set(b.v.z, 0, -b.v.x).normalize(), Math.hypot(b.v.x, b.v.z) * dt / act.r); o.quaternion.premultiply(b.rot); } }

  // look of the day
  U.mix.value = clamp(s.mix.step(dt), 0, 1); if (s.swap && Math.abs(U.mix.value - s.mix.to) < .5) { s.swap = false; rooms.use(night ? 1 : 0); } for (const g of world.glow) { g.m.color.copy(g.day).lerp(g.night, U.mix.value).multiplyScalar(lerp(1, g.m.name === 'glow_far' ? 1.5 : 3.2, U.mix.value)); } halo.opacity = U.mix.value * .8;
  s.plan = calm ? +plan : damp(s.plan, plan ? 1 : 0, 3.6, dt); const P = s.plan; if (P > .004) for (const z in world.zones) vis.add(z); if (P > .05) { vis.delete('top'); } for (const [z, list] of Object.entries(world.zones)) for (const n of list) n.visible = z === 'plan' ? P > .05 : vis.has(z);
  bird.root.visible = P < .5; shade.visible = bird.root.visible && !flying; shade.position.set(bird.root.position.x, PERCH[cur].y + .004, bird.root.position.z); shade.rotation.z = bird.yaw; shade.material.opacity = 1 - bird.hop * .5;

  // camera
  const S = smoother(clamp(s.store, 0, 1)); A.copy(pos); L.copy(tgt); let f = s.fov; if (!move) f = s.fov = damp(s.fov, STOPS[cur].f, 6, dt); if (S > .001) { A.lerp(tmp.set(...STORE.p), S); L.lerp(tmp.set(...STORE.l), S); f = lerp(f, STORE.f, S); } if (P > .001) { const q = smoother(clamp(P, 0, 1)); A.lerp(tmp.set(...PLAN.p), q); L.lerp(tmp.set(...PLAN.l), q); f = lerp(f, PLAN.f, q); }
  cam.position.copy(A); cam.fov = P > .5 && cam.aspect < 1 ? 80 : fovOf(f); cam.updateProjectionMatrix(); cam.lookAt(L); if (!calm) { const k = 1 - P; tmp.set(pointer.x * .055, -pointer.y * .03, 0).multiplyScalar(k * (move ? .3 : 1)).applyQuaternion(cam.quaternion); cam.position.add(tmp); cam.rotateY(-pointer.x * .035 * k); cam.rotateX(-pointer.y * .022 * k); }
  const ex = lerp(EXPO.day[cur], EXPO.night[cur], U.mix.value) * lerp(1, 1.0, P); s.expo = damp(s.expo, P > .5 ? lerp(1.5, 1.6, U.mix.value) : ex, move ? 1.9 : 3, dt); gl.toneMappingExposure = s.expo;

  // bird, panel, slips
  tmp.copy(bird.root.position).project(cam); bird.update(dt, t, { flying, speed, calm, pointer: { a: (pointer.x - tmp.x) * 1.1, y: pointer.y } }); if (panel.speaking) bird.talk = Math.max(bird.talk, .12);
  const e = envOf(cur); if (e !== s.env) { s.env = e; bird.env = e; panel.env = e; } panel.update(dt, t, pointer, calm, U.mix.value); slip.update(dt, t, pointer);

  // hot spot and floor plan labels follow their object
  const h = $('#hot'); if (!h.hidden) { const r = ROOMS[cur].hot; tmp.set(...r.at); if (r.act === 'ball' && act.ball) tmp.copy(dyn.ball.position).y += .1; tmp.project(cam); const x = clamp((tmp.x + 1) / 2 * innerWidth, 40, innerWidth - 60); let y = clamp((1 - tmp.y) / 2 * innerHeight, 40, innerHeight - 110); const R = panel.open && panel.rect; let under = false; if (R && x > R[0] - 24 && x < R[2] + 24 && y > R[1] - 24 && y < R[3] + 30) { under = R[3] + 34 - y > 170; y = R[3] + 34; } h.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; h.classList.toggle('flip', x > innerWidth - 240); h.classList.toggle('off', s.store > .1 || Math.abs(tmp.x) > .96 || Math.abs(tmp.y) > .92 || under); }
  if (plan) [...$('#labels').children].forEach((b, i) => { tmp.set(...[[0, 0, 3], [0, 1, -2.2], [-3.4, 1, -2.9], [-2.2, 1.2, -3.9], [-1.6, 1, -7.6], [-4.3, 1, -5.5], [3.5, 1, -7.2], [0, .5, -12.3]][i]).project(cam); b.style.transform = 'translate(' + ((tmp.x + 1) / 2 * innerWidth).toFixed(1) + 'px,' + ((1 - tmp.y) / 2 * innerHeight).toFixed(1) + 'px) translate(-50%,-50%)'; });
  gl.render(scene, cam); }

/* ---------- start ---------- */
function size() { gl.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); aim(); if (!move) tgt.copy(LOOK[cur]); if (panel.open) speak(cur); }
bird.yaw = ROOMS[0].yaw; size(); for (const l of Object.values(world.zones)) for (const n of l) n.visible = n.userData.zone !== 'plan'; world.sky.material.toneMapped = false; rooms.capture(0, [bird.root, panel.group, slip.mesh, shade]); world.sky.material.toneMapped = true; world.sky.material.needsUpdate = true; rooms.use(0); scene.environmentIntensity = 1; ui();
// warm up hidden behind the still picture: compile, upload, then pick a resolution this machine can hold
draw(0); for (const z of Object.values(world.zones)) for (const n of z) if (n.userData.zone !== 'plan') n.visible = true; gl.compile(scene, cam); gl.render(scene, cam);
{ const frames = n => new Promise(ok => { const t = [], f = q => { t.push(q); draw(1 / 60); t.length > n ? ok(t.slice(3).reduce((a, q, i, l) => i ? a + q - l[i - 1] : 0, 0) / (t.length - 4)) : requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(() => ok(0), 2500); }); for (const r of [1.5, 1.25, 1, .85, .72]) { ratio = Math.min(r, Math.max(devicePixelRatio, 1)); gl.setPixelRatio(ratio); size(); const ms = window.__ms = await frames(16); if (ms < 18.5) break; } }
document.body.classList.remove('loading'); $('#start').disabled = false; $('#start span').textContent = 'Eintreten'; { const i = ROOMS.findIndex(r => '#' + r.id === location.hash); if (i > 0) jump(i); }
let last = performance.now(); gl.setAnimationLoop(() => { const n = performance.now(), dt = Math.min((n - last) / 1000, .05); last = n; draw(dt); });
addEventListener('resize', size);
window.__tour = { restPlace, jump, go, hot, panel, bird, world, rooms, gl, cam, scene, EXPO, state: () => ({ cur, moving: !!move, t: move?.t, ratio, ms: window.__ms, calls: gl.info.render.calls, tris: gl.info.render.triangles }), night: v => { if (night !== v) $('#look').click(); s.mix.set(v ? 1 : 0); }, step: n => { for (let i = 0; i < n; i++) draw(1 / 60); } };
