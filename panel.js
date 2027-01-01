// The text in the room: a sheet of paper that unrolls and bends, or a speech bubble that grows from the beak.
import * as T from 'three';

export class Spring { constructor(x = 0, k = 120, c = 16) { Object.assign(this, { x, v: 0, to: x, k, c }); }
  step(dt) { const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { this.v += (this.k * (this.to - this.x) - this.c * this.v) * h; this.x += this.v * h; } return this.x; }
  set(x) { this.x = this.to = x; this.v = 0; } }

const SERIF = 'Newsreader, "Newsreader Paper", Georgia, serif', SANS = 'Figtree, "Figtree Paper", system-ui, sans-serif';
const INK = '#16302d', SOFT = '#5d6f6b', PX = 1560;            // PX: texture pixels per metre of paper

function wrap(x, text, width) { const out = ['']; for (const w of text.split(' ')) { const t = (out.at(-1) + ' ' + w).trim(); if (x.measureText(t).width > width && out.at(-1)) out.push(w); else out[out.length - 1] = t; } return out; }
// even out the last lines of a heading so that no single word hangs alone
function balance(x, text, width) { let lines = wrap(x, text, width), lo = width * .55, hi = width; if (lines.length < 2) return lines; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; wrap(x, text, m).length > lines.length ? lo = m : hi = m; } return wrap(x, text, hi); }

/** Draws the text and, in a second small canvas, when each word may appear. */
function compose(room, W, paper, only = false) {
  const pad = paper ? .085 : .075, w = Math.round(W * PX), P = pad * PX, inner = w - 2 * P, c = document.createElement('canvas'), x = c.getContext('2d');
  const H = .077 * PX, B = .0378 * PX, S = .0255 * PX, hf = '380 ' + H + 'px ' + SERIF, bf = '400 ' + B + 'px ' + SERIF, sf = '500 ' + S + 'px ' + SANS;
  x.font = hf; const head = balance(x, room.title, inner); x.font = bf; const body = wrap(x, room.text, inner);
  x.font = sf; const whereLines = wrap(x, room.where, inner), two = whereLines.length > 1 || x.measureText(room.where + '      ' + room.when).width > inner;
  const top = P * 1.05, yh = top + H * .78, yb = yh + (head.length - 1) * H * 1.06 + H * .62 + B * 1.1, yf = yb + (body.length - 1) * B * 1.5 + B * 1.25, h = Math.round(yf + S * (two ? whereLines.length * 1.35 + 1.4 : 1.5) + P * .92);
  if (only) return h / PX;
  c.width = w; c.height = h; const m = document.createElement('canvas'), k = .25; m.width = Math.round(w * k); m.height = Math.round(h * k); const y = m.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, m.width, m.height);
  if (paper) { x.fillStyle = '#fdfbf5'; x.fillRect(0, 0, w, h); const r = mulberry(7); for (let i = 0; i < 5200; i++) { x.fillStyle = 'rgba(' + (r() < .5 ? '120,105,80' : '255,255,255') + ',' + r() * .05 + ')'; x.fillRect(r() * w, r() * h, 1 + r() * 5, 1 + r() * 1.5); } }
  const words = []; const line = (text, px, py, font, color, size) => { x.font = font; x.fillStyle = color; let q = px; for (const word of text.split(' ')) { const ww = x.measureText(word + ' ').width; x.fillText(word, q, py); words.push([q - 3, py - size * .95, ww + 2, size * 1.35]); q += ww; } };
  head.forEach((t, i) => line(t, P, yh + i * H * 1.06, hf, INK, H)); body.forEach((t, i) => line(t, P, yb + i * B * 1.5, bf, '#20322f', B));
  x.strokeStyle = 'rgba(22,48,45,.22)'; x.lineWidth = 2; x.beginPath(); x.moveTo(P, yf); x.lineTo(w - P, yf); x.stroke(); words.push([P - 4, yf - 6, inner + 8, 12]);
  whereLines.forEach((t, i) => line(t, P, yf + S * (1.75 + i * 1.35), sf, SOFT, S)); x.font = sf; const ww = x.measureText(room.when).width; two ? line(room.when, P, yf + S * (1.75 + whereLines.length * 1.35), sf, SOFT, S) : line(room.when, w - P - ww, yf + S * 1.75, sf, SOFT, S);
  words.forEach(([a, b, d, e], i) => { const g = Math.round(20 + 225 * i / words.length); y.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')'; y.fillRect(a * k, b * k, d * k, e * k); });
  return { c, m, W, H: h / PX, words: words.length };
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const texture = (c, srgb, aniso) => { const t = new T.CanvasTexture(c); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = aniso; return t; };

const BEND = `
uniform float uRoll, uCross, uTwist, uTime, uWave; uniform vec2 uSize;
vec3 bendPoint(vec2 p, out vec3 nrm){
  float k = uRoll + uTwist * p.y * 1.4; float x = p.x; k = abs(k) < .0005 ? .0005 : k;
  float a = k * x, kk = uCross, b = kk * p.y;
  vec3 q = vec3(sin(a) / k, abs(kk) < .0005 ? p.y : sin(b) / kk, (1. - cos(a)) / k + (abs(kk) < .0005 ? 0. : (1. - cos(b)) / kk));
  float w = uWave * (sin(x * 5.2 + uTime * 1.25) * .6 + sin(p.y * 4.1 - uTime * .9 + x * 2.) * .4); q.z += w;
  float dx = uWave * (cos(x * 5.2 + uTime * 1.25) * 3.1 + cos(p.y * 4.1 - uTime * .9 + x * 2.) * .8), dy = uWave * cos(p.y * 4.1 - uTime * .9 + x * 2.) * 1.64;
  nrm = normalize(vec3(-sin(a) - dx * cos(a), -sin(b) - dy, cos(a) * cos(b))); return q; }`;

export class Panel {
  constructor(renderer) {
    this.group = new T.Group(); this.group.visible = false; this.aniso = renderer.capabilities.getMaxAnisotropy(); this.mode = 'blatt';
    this.u = { uRoll: { value: 0 }, uCross: { value: 0 }, uTwist: { value: 0 }, uTime: { value: 0 }, uWave: { value: .004 }, uSize: { value: new T.Vector2(1, 1) }, uShow: { value: 0 }, uWhen: { value: null }, uTint: { value: new T.Color(1, 1, 1) }, uSheen: { value: new T.Vector2() } };
    const patch = (m, bend) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u);
        if (bend) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BEND).replace('#include <beginnormal_vertex>', 'vec3 bn; vec3 bp = bendPoint(position.xy, bn); vec3 objectNormal = bn * sign(normal.z + .001);').replace('#include <begin_vertex>', 'vec3 transformed = bp + bn * position.z;'); }
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uWhen; uniform float uShow; uniform vec2 uSheen; uniform vec3 uTint;')
          .replace('#include <map_fragment>', `#ifdef USE_MAP
            vec4 inkTexel = texture2D(map, vMapUv); float when = texture2D(uWhen, vMapUv).r; float seen = when < .02 ? 1. : smoothstep(when, when + .09, uShow * 1.1);
            #ifdef BUBBLE
              diffuseColor = vec4(inkTexel.rgb, inkTexel.a * seen);
            #else
              diffuseColor.rgb = mix(vec3(.982, .964, .915), inkTexel.rgb, seen);
            #endif
          #endif`)
          .replace('#include <opaque_fragment>', `{ vec3 key = normalize((viewMatrix * vec4(-.35, .8, .48, 0.)).xyz); float lit = .80 + .22 * max(dot(normal, key), 0.) + .07 * pow(max(dot(normal, normalize(vViewPosition)), 0.), 3.); float gl = pow(max(dot(reflect(-normalize(vViewPosition), normal), normalize(vec3(uSheen.x * .9, .35 - uSheen.y * .6, 1.))), 0.), 18.); outgoingLight = diffuseColor.rgb * uTint * lit + vec3(1., .97, .9) * gl * .05; }
            #include <opaque_fragment>`); }; m.toneMapped = false; return m; };
    const std = o => new T.MeshStandardMaterial({ roughness: .82, ...o });
    this.paper = patch(std({ side: T.FrontSide }), true); this.back = patch(std({ side: T.BackSide, color: '#f1ebdd' }), true); this.paper.customProgramCacheKey = () => 'paper'; this.back.customProgramCacheKey = () => 'back';
    this.sheet = new T.Group(); this.front = new T.Mesh(new T.PlaneGeometry(1, 1), this.paper); this.rear = new T.Mesh(this.front.geometry, this.back); this.sheet.add(this.front, this.rear); this.front.frustumCulled = this.rear.frustumCulled = false;
    this.skin = patch(std({ color: '#fffdf8', roughness: .5 }), false); this.skin.customProgramCacheKey = () => 'skin'; this.ink = patch(std({ transparent: true, depthWrite: false }), false); this.ink.defines = { ...this.ink.defines, BUBBLE: 1 }; this.ink.customProgramCacheKey = () => 'ink';
    this.bubble = new T.Group(); this.blob = new T.Mesh(new T.BufferGeometry(), this.skin); this.words = new T.Mesh(new T.PlaneGeometry(1, 1), this.ink); this.bubble.add(this.blob, this.words); this.group.add(this.sheet, this.bubble);
    this.s = { grow: new Spring(0, 92, 13.5), roll: new Spring(5.2, 46, 9.5), tx: new Spring(0, 90, 15), ty: new Spring(0, 90, 15), x: new Spring(0, 40, 10.5), y: new Spring(0, 40, 10.5), z: new Spring(0, 40, 10.5), yaw: new Spring(0, 42, 9), sx: new Spring(1, 190, 11), sy: new Spring(1, 150, 10) };
    this.show = 0; this.open = false; this.age = 0;
  }

  /** Height in metres of a text at a given width, without drawing it. */
  measure(room, w) { const k = room.id + this.mode + w.toFixed(3); return (this.sizes ??= {})[k] ??= compose(room, w, this.mode === 'blatt', true); }

  set env(e) { for (const m of [this.paper, this.back, this.skin, this.ink]) m.envMap = e; }

  /** place: where the sheet rests; from: the beak; face: the camera stop. */
  fill(room, place, from, face, width, turn, tilt = 0) {
    this.tilt = tilt;
    this.room = room; const paper = this.mode === 'blatt', d = compose(room, width, paper); this.size = d;
    for (const t of [this.mapTex, this.whenTex]) t?.dispose(); this.mapTex = texture(d.c, true, this.aniso); this.whenTex = texture(d.m, false, 1); this.u.uWhen.value = this.whenTex; this.sheet.visible = paper; this.bubble.visible = !paper;
    this.place = place.clone(); this.from = from.clone(); this.face = face.clone(); this.yaw = Math.atan2(face.x - place.x, face.z - place.z) + (turn || 0);
    if (paper) { this.front.geometry.dispose(); this.front.geometry = this.rear.geometry = this.sheetGeometry(d.W, d.H); this.paper.map = this.mapTex; this.paper.needsUpdate = true; }
    else { this.words.scale.set(d.W, d.H, 1); this.words.position.z = .0345; this.ink.map = this.mapTex; this.ink.needsUpdate = true; this.blob.geometry.dispose(); this.blob.geometry = this.bubbleGeometry(d.W, d.H); }
  }

  sheetGeometry(w, h) { // rounded corners, fine enough to roll
    const nx = 56, ny = 40, r = .018, pos = [], uv = [], nor = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { let x = (i / nx - .5) * w, y = (j / ny - .5) * h; const dx = Math.abs(x) - (w / 2 - r), dy = Math.abs(y) - (h / 2 - r); if (dx > 0 && dy > 0) { const l = Math.hypot(dx, dy); if (l > r) { x = Math.sign(x) * (w / 2 - r + dx / l * r); y = Math.sign(y) * (h / 2 - r + dy / l * r); } } pos.push(x, y, 0); uv.push(x / w + .5, y / h + .5); nor.push(0, 0, 1); if (i < nx && j < ny) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; }

  bubbleGeometry(w, h) { // one outline: soft rectangle with a tail that leaves through the edge facing the beak
    const turn = new T.Quaternion().setFromEuler(new T.Euler(-this.tilt, this.yaw, 0, 'YXZ')), n = new T.Vector3(0, 0, 1).applyQuaternion(turn), ray = this.from.clone().sub(this.face), q = this.face.clone().addScaledVector(ray, this.place.clone().sub(this.face).dot(n) / ray.dot(n)).sub(this.place).applyQuaternion(turn.invert()), W = w / 2 + .012, H = h / 2 + .006, r = Math.min(.13, W * .3, H * .3), k = r * .5, P = new T.Shape();
    const ox = Math.abs(q.x) - W, oy = -q.y - H, side = ox >= oy, s = Math.sign(q.x) || 1, near = .05; // how far the beak lies beyond the side and below the bottom
    const root = side ? new T.Vector2(s * W, T.MathUtils.clamp(q.y * .45, -H + r + .09, H - r - .09)) : new T.Vector2(T.MathUtils.clamp(q.x * .8, -W + r + .09, W - r - .09), -H), to = new T.Vector2(q.x, q.y).sub(root), len = to.length(), tip = root.clone().addScaledVector(to, T.MathUtils.clamp(len - near, .05, .31) / Math.max(len, .001)); this.tip = tip;
    const a = side ? root.y : root.x, b = .07, tail = (x0, y0, x1, y1, ix, iy) => { P.lineTo(x0, y0); P.quadraticCurveTo(x0 * .55 + root.x * .45 + ix * .05, y0 * .55 + root.y * .45 + iy * .05, tip.x, tip.y); P.quadraticCurveTo(x1 * .55 + root.x * .45 + ix * .05, y1 * .55 + root.y * .45 + iy * .05, x1, y1); };
    P.moveTo(-W + r, -H); if (!side) tail(a - b, -H, a + b, -H, 0, -1); P.lineTo(W - r, -H); P.bezierCurveTo(W - k, -H, W, -H + k, W, -H + r); if (side && s > 0) tail(W, a - b, W, a + b, 1, 0); P.lineTo(W, H - r); P.bezierCurveTo(W, H - k, W - k, H, W - r, H); P.lineTo(-W + r, H); P.bezierCurveTo(-W + k, H, -W, H - k, -W, H - r); if (side && s < 0) tail(-W, a + b, -W, a - b, -1, 0); P.lineTo(-W, -H + r); P.bezierCurveTo(-W, -H + k, -W + k, -H, -W + r, -H);
    return new T.ExtrudeGeometry(P, { depth: .02, bevelEnabled: true, bevelSize: .014, bevelThickness: .013, bevelSegments: 6, curveSegments: 20 }); }

  enter(calm) { const s = this.s, f = this.from, p = this.place; this.open = true; this.age = 0; this.show = calm ? 1 : 0; this.group.visible = true;
    if (calm) { s.grow.set(1); s.roll.set(.16); s.x.set(p.x); s.y.set(p.y); s.z.set(p.z); s.yaw.set(this.yaw); return; }
    s.grow.set(.06); s.grow.to = 1; s.roll.set(6.5); s.roll.to = .16; s.x.set(f.x); s.y.set(f.y + .12); s.z.set(f.z); s.x.to = p.x; s.y.to = p.y; s.z.to = p.z; s.yaw.set(this.yaw + (p.x > f.x ? -1.1 : 1.1)); s.yaw.to = this.yaw; s.sx.set(.7); s.sx.to = 1; s.sy.set(1.25); s.sy.to = 1; }
  leave(dir) { if (!this.open) return; this.open = false; const s = this.s; s.grow.to = 0; s.roll.to = 7; s.x.to += dir?.x ?? 0; s.y.to += .35; s.z.to += dir?.z ?? 0; }

  update(dt, time, pointer, calm, night = 0) {
    if (!this.group.visible) return; const s = this.s; this.age += dt; for (const k in s) s[k].step(this.open ? dt : dt * 1.9); if (!this.open && s.grow.x < .04) { this.group.visible = false; return; }
    if (this.open && this.age > .55) this.show = Math.min(1, this.show + dt / 1.9); this.u.uShow.value = this.show; this.u.uTime.value = time; this.u.uTint.value.setRGB(1 - night * .06, 1 - night * .115, 1 - night * .215);
    s.tx.to = calm ? 0 : pointer.y * .10; s.ty.to = calm ? 0 : pointer.x * .17; const bob = calm ? 0 : 1, speed = Math.hypot(s.x.v, s.z.v);
    const g = this.group, paper = this.mode === 'blatt'; g.position.set(s.x.x, s.y.x + bob * Math.sin(time * 1.05) * .011, s.z.x); g.rotation.set(-(this.tilt || 0) + s.tx.x + bob * Math.sin(time * .8) * .012, s.yaw.x + s.ty.x + bob * Math.sin(time * .6 + 1) * .02, bob * Math.sin(time * .7) * .008 - s.yaw.v * .05, 'YXZ');
    const k = Math.max(.001, s.grow.x); if (paper) { g.scale.setScalar(k); this.u.uRoll.value = -(s.roll.x + s.ty.v * .35 + speed * .35); this.u.uCross.value = s.tx.v * .3 + .05; this.u.uTwist.value = s.ty.x * .55 + s.yaw.v * .12; this.u.uWave.value = bob * (.0035 + Math.min(.012, speed * .01)); }
    else { const t = this.tip ?? { x: 0, y: 0 }; g.scale.set(k * s.sx.x, k * s.sy.x, k); g.translateX(t.x * (1 - k)); g.translateY(t.y * (1 - k)); }
    this.u.uSheen.value.set(pointer.x, pointer.y);
  }
  get speaking() { return this.open && this.age > .55 && this.show < 1; }
}

/** A small loose sheet: receipt or photo. */
export class Slip {
  constructor(aniso) { this.aniso = aniso; this.u = { uRoll: { value: 0 }, uCross: { value: 0 }, uTwist: { value: 0 }, uTime: { value: 0 }, uWave: { value: .0008 }, uSize: { value: new T.Vector2(1, 1) } }; const patch = m => { m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BEND).replace('#include <beginnormal_vertex>', 'vec3 bn; vec3 bp = bendPoint(position.xy, bn); vec3 objectNormal = bn;').replace('#include <begin_vertex>', 'vec3 transformed = bp;'); }; m.customProgramCacheKey = () => 'slip'; return m; };
    this.mat = patch(new T.MeshStandardMaterial({ roughness: .8, side: T.DoubleSide, color: '#1c1c1c', emissive: '#ffffff', emissiveIntensity: .95, toneMapped: false })); this.mesh = new T.Mesh(new T.PlaneGeometry(1, 1, 24, 32), this.mat); this.mesh.visible = false; this.mesh.frustumCulled = false; this.p = new Spring(0, 60, 11); this.r = new Spring(0, 50, 7); }
  set(canvas, w, h) { this.tex?.dispose(); this.tex = texture(canvas, true, this.aniso); this.mat.map = this.mat.emissiveMap = this.tex; this.mat.needsUpdate = true; this.mesh.geometry.dispose(); this.mesh.geometry = new T.PlaneGeometry(w, h, 24, 32); }
  rise(from, to, face) { this.a = from.clone(); this.b = to.clone(); this.face = face.clone(); this.p.set(0); this.p.to = 1; this.r.set(6); this.r.to = .5; this.mesh.visible = true; }
  hide() { this.p.to = 0; this.r.to = 6; }
  update(dt, time, pointer) { if (!this.mesh.visible) return; const t = this.p.step(dt); this.r.step(dt); if (this.p.to === 0 && t < .03) { this.mesh.visible = false; return; } this.mesh.position.lerpVectors(this.a, this.b, t); this.mesh.position.y += Math.sin(time * 1.3) * .004 * t; this.mesh.lookAt(this.face); this.mesh.rotateY(pointer.x * .15); this.mesh.rotateZ(.05 * Math.sin(time * .8) - .05); this.mesh.scale.setScalar(.35 + .65 * Math.max(0, t)); this.u.uCross.value = this.r.x; this.u.uTime.value = time; }
}
export { SERIF, SANS, INK };
