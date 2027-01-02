// The text in the room: a sheet of frosted glass that unrolls and bends, and the loose slips of paper.
import * as T from 'three';

export class Spring { constructor(x = 0, k = 120, c = 16) { Object.assign(this, { x, v: 0, to: x, k, c }); }
  step(dt) { const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { this.v += (this.k * (this.to - this.x) - this.c * this.v) * h; this.x += this.v * h; } return this.x; }
  set(x) { this.x = this.to = x; this.v = 0; } }

const SERIF = 'Newsreader, "Newsreader Paper", Georgia, serif', SANS = 'Figtree, "Figtree Paper", system-ui, sans-serif';
const INK = '#16302d', WHITE = '#ffffff', SOFT = 'rgba(255,255,255,.92)', PX = 1560;            // PX: texture pixels per metre of sheet

function wrap(x, text, width) { const out = ['']; for (const w of text.split(' ')) { const t = (out.at(-1) + ' ' + w).trim(); if (x.measureText(t).width > width && out.at(-1)) out.push(w); else out[out.length - 1] = t; } return out; }
// even out the last lines of a heading so that no single word hangs alone
function balance(x, text, width) { let lines = wrap(x, text, width), lo = width * .55, hi = width; if (lines.length < 2) return lines; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; wrap(x, text, m).length > lines.length ? lo = m : hi = m; } return wrap(x, text, hi); }

/** Draws the text and, in a second small canvas, when each word may appear. */
function compose(room, W, phone, only = false) {
  const pad = .068, w = Math.round(W * PX), P = pad * PX, inner = w - 2 * P, c = document.createElement('canvas'), x = c.getContext('2d');
  const H = (phone ? .0655 : .077) * PX, B = .0378 * PX, S = (phone ? .0328 : .0255) * PX, // on a phone 26, 15 and 13 px, see NOTES.md#text-placement
     hf = '380 ' + H + 'px ' + SERIF, bf = '470 ' + B + 'px ' + SERIF, sf = '500 ' + S + 'px ' + SANS;
  x.font = hf; const head = balance(x, room.title, inner); x.font = bf; let body = wrap(x, room.text, inner); for (let k = .985; k > .88 && body.length > 2 && body.at(-1).split(' ').length < 3; k -= .015) { const b = wrap(x, room.text, inner * k); if (b.length > body.length) break; body = b; } // no word alone in the last line
  x.font = sf; const whereLines = wrap(x, room.where, inner), two = room.when && whereLines.length > 1 || room.when && x.measureText(room.where + '      ' + room.when).width > inner;
  const top = P * 1.05, yh = top + H * .78, yb = yh + (head.length - 1) * H * 1.06 + H * .62 + B * 1.1, yf = yb + (body.length - 1) * B * 1.5 + B * 1.25, h = Math.round(yf + S * (two ? whereLines.length * 1.35 + 1.4 : 1.5) + P * .92);
  if (only) return h / PX;
  c.width = w; c.height = h; const m = document.createElement('canvas'), k = .25; m.width = Math.round(w * k); m.height = Math.round(h * k); const y = m.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, m.width, m.height);
  const words = []; const line = (text, px, py, font, color, size) => { x.font = font; x.fillStyle = color; let q = px; for (const word of text.split(' ')) { const ww = x.measureText(word + ' ').width; x.fillText(word, q, py); words.push([q - 3, py - size * .95, ww + 2, size * 1.35]); q += ww; } };
  head.forEach((t, i) => line(t, P, yh + i * H * 1.06, hf, WHITE, H)); body.forEach((t, i) => line(t, P, yb + i * B * 1.5, bf, WHITE, B));
  x.strokeStyle = 'rgba(255,255,255,.38)'; x.lineWidth = 2; x.beginPath(); x.moveTo(P, yf); x.lineTo(w - P, yf); x.stroke(); words.push([P - 4, yf - 6, inner + 8, 12]);
  whereLines.forEach((t, i) => line(t, P, yf + S * (1.75 + i * 1.35), sf, SOFT, S)); x.font = sf; const ww = x.measureText(room.when).width; two ? line(room.when, P, yf + S * (1.75 + whereLines.length * 1.35), sf, SOFT, S) : line(room.when, w - P - ww, yf + S * 1.75, sf, SOFT, S);
  words.forEach(([a, b, d, e], i) => { const g = Math.round(20 + 225 * i / words.length); y.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')'; y.fillRect(a * k, b * k, d * k, e * k); });
  return { c, m, W, H: h / PX, words: words.length };
}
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

/** Keeps a small blurred copy of the picture drawn so far: what one sees through the glass. */
class Frost {
  constructor() { const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.cam = new T.Camera(); this.size = new T.Vector2(); this.out = { value: null };
    const pass = code => new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, h: { value: new T.Vector2() } }, vertexShader: 'varying vec2 u; void main(){ u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform vec2 h;\nvec4 s(float x, float y){ return texture2D(t, u + h * vec2(x, y)); }\nvoid main(){ gl_FragColor = vec4((' + code + ').rgb, 1.); }' });
    this.down = pass('(s(0.,0.) * 4. + s(1.,1.) + s(-1.,1.) + s(1.,-1.) + s(-1.,-1.)) / 8.'); this.up = pass('(s(-2.,0.) + s(2.,0.) + s(0.,2.) + s(0.,-2.) + 2. * (s(1.,1.) + s(-1.,1.) + s(1.,-1.) + s(-1.,-1.))) / 12.');
    this.quad = new T.Mesh(tri, this.down); this.quad.frustumCulled = false; this.scene = new T.Scene(); this.scene.add(this.quad); this.rts = []; }
  fit(gl) { const s = gl.getDrawingBufferSize(new T.Vector2()); if (s.equals(this.size)) return; this.size.copy(s); this.full?.dispose(); for (const r of this.rts) r.dispose(); this.full = new T.FramebufferTexture(s.x, s.y); this.full.minFilter = this.full.magFilter = T.LinearFilter; this.rts = [1, 2, 3].map(k => new T.WebGLRenderTarget(Math.max(2, s.x >> k), Math.max(2, s.y >> k), { depthBuffer: false })); }
  grab(gl) { this.fit(gl); gl.copyFramebufferToTexture(this.full); const tm = gl.toneMapping; gl.toneMapping = T.NoToneMapping; let src = this.full, w = this.size.x, h = this.size.y; const go = (m, rt) => { this.quad.material = m; m.uniforms.t.value = src; m.uniforms.h.value.set(.5 / w, .5 / h); gl.setRenderTarget(rt); gl.render(this.scene, this.cam); src = rt.texture; w = rt.width; h = rt.height; };
    for (const r of this.rts) go(this.down, r); for (const r of [this.rts[1], this.rts[0]]) go(this.up, r); gl.setRenderTarget(null); gl.toneMapping = tm; this.out.value = src; }
}

const GLASS = `
uniform sampler2D uInk, uWhen, uBlur; uniform float uShow, uNight; uniform vec2 uSize, uRes, uSheen; varying vec2 vU; varying vec3 vN, vP;
float plate(vec2 p){ vec2 q = abs(p) - uSize * .5 + .034; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .034; }
void main(){
  vec2 p = (vU - .5) * uSize; float d = plate(p), a = 1. - smoothstep(-fwidth(d), fwidth(d) * .2, d); if (a < .01) discard;
  vec2 g = normalize(vec2(plate(p + vec2(.001, 0.)) - d, plate(p + vec2(0., .001)) - d) + 1e-6), sg = normalize(vec2(dFdx(d), dFdy(d)) + 1e-7); float lens = smoothstep(-.03, 0., d);
  vec2 s = gl_FragCoord.xy / uRes - sg * lens * lens * vec2(uRes.y / uRes.x, 1.) * .06; vec3 b = texture2D(uBlur, clamp(s, .002, .998)).rgb; float l = dot(b, vec3(.299, .587, .114)); b = clamp(mix(vec3(l), b, 1.3), 0., 1.);
  vec3 c = mix(b * mix(1., .53, smoothstep(.14, .68, l)), vec3(.055, .10, .105), .07 + .05 * uNight) + lens * .05; // clear where the room is dark, tinted where it is bright, so that white text always reads
  vec3 n = normalize(vN), e = normalize(vP); if (!gl_FrontFacing) n = -n; float gl = pow(max(dot(reflect(-e, n), normalize(vec3(uSheen.x * .9 - .25, .55 - uSheen.y * .5, 1.))), 0.), 14.); c += vec3(1., .98, .94) * gl * .08; float q = p.x * .62 + p.y + uSheen.x * .22 - uSheen.y * .12; c += vec3(.9, 1., 1.) * (.050 * smoothstep(.10, .0, abs(q - .20)) + .030 * smoothstep(.035, .0, abs(q - .035)));
  float rim = smoothstep(-.0055, -.0015, d), lit = .30 + .70 * pow(max(dot(g, normalize(vec2(-.45, .9))), 0.), 1.6) + .28 * pow(max(dot(g, normalize(vec2(.5, -.86))), 0.), 3.); c = mix(c, vec3(1.), rim * lit * .72);
  if (gl_FrontFacing) { float k = texture2D(uInk, vU).a; float when = texture2D(uWhen, vU).r, seen = smoothstep(when, when + .09, uShow * 1.1); c = mix(c, vec3(1.), k * seen); }
  gl_FragColor = vec4(c, a); }`;

export class Panel {
  constructor(renderer) {
    this.group = new T.Group(); this.group.visible = false; this.aniso = renderer.capabilities.getMaxAnisotropy(); this.frost = new Frost();
    this.u = { uRoll: { value: 0 }, uCross: { value: 0 }, uTwist: { value: 0 }, uTime: { value: 0 }, uWave: { value: .004 }, uSize: { value: new T.Vector2(1, 1) }, uShow: { value: 0 }, uInk: { value: null }, uWhen: { value: null }, uBlur: this.frost.out, uRes: { value: this.frost.size }, uNight: { value: 0 }, uSheen: { value: new T.Vector2() } };
    const vert = BEND + 'varying vec2 vU; varying vec3 vN, vP; uniform float uGrow; void main(){ vec3 n, q = bendPoint(position.xy * (uSize + uGrow), n); vU = (position.xy * (uSize + uGrow)) / uSize + .5; if (uGrow > 0.) q -= n * .012; vec4 v = modelViewMatrix * vec4(q, 1.); vN = normalMatrix * n; vP = -v.xyz; gl_Position = projectionMatrix * v; }';
    this.glass = new T.ShaderMaterial({ uniforms: { ...this.u, uGrow: { value: 0 } }, vertexShader: vert, fragmentShader: GLASS, side: T.DoubleSide, transparent: true });
    const fall = new T.ShaderMaterial({ uniforms: { ...this.u, uGrow: { value: .22 } }, vertexShader: vert, side: T.DoubleSide, transparent: true, depthWrite: false, fragmentShader: 'uniform vec2 uSize; uniform float uNight; varying vec2 vU; varying vec3 vN, vP; void main(){ vec2 p = (vU - .5) * uSize + vec2(0., .018), q = abs(p) - uSize * .5 + .05; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .05; gl_FragColor = vec4(.03, .06, .07, .30 * pow(1. - smoothstep(-.05, .085, d), 2.)); }' });
    const g = new T.PlaneGeometry(1, 1, 56, 40); this.sheet = new T.Mesh(g, this.glass); this.fall = new T.Mesh(g, fall); this.fall.renderOrder = 1; this.sheet.renderOrder = 2; this.sheet.frustumCulled = this.fall.frustumCulled = false; this.group.add(this.fall, this.sheet); this.scene = new T.Scene(); this.scene.add(this.group);
    this.s = { grow: new Spring(0, 92, 13.5), roll: new Spring(5.2, 46, 9.5), tx: new Spring(0, 90, 15), ty: new Spring(0, 90, 15), x: new Spring(0, 40, 10.5), y: new Spring(0, 40, 10.5), z: new Spring(0, 40, 10.5), yaw: new Spring(0, 42, 9) };
    this.show = 0; this.open = false; this.age = 0;
  }

  /** Draws the sheet on top of the finished picture. */
  render(gl, cam) { if (!this.group.visible) return; this.frost.grab(gl); gl.autoClear = false; gl.render(this.scene, cam); gl.autoClear = true; }

  /** Height in metres of a text at a given width, without drawing it. */
  measure(room, w) { const k = room.id + w.toFixed(3) + !!this.phone; return (this.sizes ??= {})[k] ??= compose(room, w, this.phone, true); }

  /** place: where the sheet rests; from: the beak; face: the camera stop. */
  fill(room, place, from, face, width, turn, tilt = 0) {
    this.tilt = tilt;
    this.room = room; const d = compose(room, width, this.phone); this.size = d;
    for (const t of [this.inkTex, this.whenTex]) t?.dispose(); this.u.uInk.value = this.inkTex = texture(d.c, false, this.aniso); this.u.uWhen.value = this.whenTex = texture(d.m, false, 1); this.u.uSize.value.set(d.W, d.H);
    this.place = place.clone(); this.from = from.clone(); this.face = face.clone(); this.yaw = Math.atan2(face.x - place.x, face.z - place.z) + (turn || 0);
  }

  enter(calm, quick) { const s = this.s, f = this.from, p = this.place; this.open = true; this.age = 0; this.show = calm || quick ? 1 : 0; this.group.visible = true;
    if (calm) { s.grow.set(1); s.roll.set(.08); s.x.set(p.x); s.y.set(p.y); s.z.set(p.z); s.yaw.set(this.yaw); return; }
    s.grow.set(.06); s.grow.to = 1; s.roll.set(6.5); s.roll.to = .08; s.x.set(f.x); s.y.set(f.y + .12); s.z.set(f.z); s.x.to = p.x; s.y.to = p.y; s.z.to = p.z; s.yaw.set(this.yaw + (p.x > f.x ? -1.1 : 1.1)); s.yaw.to = this.yaw; }
  leave(dir) { if (!this.open) return; this.open = false; const s = this.s; s.grow.to = 0; s.roll.to = 7; s.x.to += dir?.x ?? 0; s.y.to += .35; s.z.to += dir?.z ?? 0; }

  update(dt, time, pointer, calm, night = 0) {
    if (!this.group.visible) return; const s = this.s; this.age += dt; for (const k in s) s[k].step(this.open ? dt : dt * 1.9); if (!this.open && s.grow.x < .04) { this.group.visible = false; return; }
    if (this.open && this.age > .55) this.show = Math.min(1, this.show + dt / 1.9); this.u.uShow.value = this.show; this.u.uTime.value = time; this.u.uNight.value = night;
    s.tx.to = calm ? 0 : pointer.y * .10; s.ty.to = calm ? 0 : pointer.x * .17; const bob = calm ? 0 : 1, speed = Math.hypot(s.x.v, s.z.v);
    const g = this.group; g.position.set(s.x.x, s.y.x + bob * Math.sin(time * 1.05) * .011, s.z.x); g.rotation.set(-(this.tilt || 0) + s.tx.x + bob * Math.sin(time * .8) * .012, s.yaw.x + s.ty.x + bob * Math.sin(time * .6 + 1) * .02, bob * Math.sin(time * .7) * .008 - s.yaw.v * .05, 'YXZ');
    g.scale.setScalar(Math.max(.001, s.grow.x)); this.u.uRoll.value = -(s.roll.x + s.ty.v * .35 + speed * .35); this.u.uCross.value = s.tx.v * .3 + .03; this.u.uTwist.value = s.ty.x * .55 + s.yaw.v * .12; this.u.uWave.value = bob * (.0035 + Math.min(.012, speed * .01));
    this.u.uSheen.value.set(pointer.x, pointer.y);
  }
  get speaking() { return this.open && this.age > .55 && this.show < 1; }
}

/** A small loose sheet: receipt or photo. */
export class Slip {
  constructor(aniso) { this.aniso = aniso; this.u = { uRoll: { value: 0 }, uCross: { value: 0 }, uTwist: { value: 0 }, uTime: { value: 0 }, uWave: { value: .0008 }, uSize: { value: new T.Vector2(1, 1) } }; const patch = m => { m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BEND).replace('#include <beginnormal_vertex>', 'vec3 bn; vec3 bp = bendPoint(position.xy, bn); vec3 objectNormal = bn;').replace('#include <begin_vertex>', 'vec3 transformed = bp;'); }; m.customProgramCacheKey = () => 'slip'; return m; };
    this.mat = patch(new T.MeshStandardMaterial({ roughness: .8, side: T.DoubleSide, color: '#1c1c1c', emissive: '#ffffff', emissiveIntensity: .95, toneMapped: false })); this.mesh = new T.Mesh(new T.PlaneGeometry(1, 1, 24, 32), this.mat); this.mesh.visible = false; this.mesh.frustumCulled = false; this.p = new Spring(0, 60, 11); this.r = new Spring(0, 50, 7); }
  set(canvas, w, h) { this.tex?.dispose(); this.tex = texture(canvas, true, this.aniso); this.mat.map = this.mat.emissiveMap = this.tex; this.mat.needsUpdate = true; this.mesh.geometry.dispose(); this.mesh.geometry = new T.PlaneGeometry(w, h, 24, 32); }
  /** Flies from the thing that gave it to right in front of the camera. */
  rise(from, to, face) { this.a = from.clone(); this.b = to.clone(); this.face = face.clone(); this.open = true; this.p.set(0); this.p.to = 1; this.r.set(6); this.r.to = .5; this.mesh.visible = true; }
  hide() { this.open = false; this.p.to = 0; this.r.to = 6; }
  update(dt, time, pointer) { if (!this.mesh.visible) return; const t = this.p.step(dt); this.r.step(dt); if (this.p.to === 0 && t < .03) { this.mesh.visible = false; return; } this.mesh.position.lerpVectors(this.a, this.b, t); this.mesh.position.y += Math.sin(time * 1.3) * .0015 * t; this.mesh.lookAt(this.face); this.mesh.rotateY(pointer.x * .15); this.mesh.rotateZ(.05 * Math.sin(time * .8) - .05); this.mesh.scale.setScalar(.12 + .88 * Math.max(0, t)); this.u.uCross.value = this.r.x; this.u.uTime.value = time; }
}
export { SERIF, SANS, INK };
