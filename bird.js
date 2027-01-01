// The canary: one smooth body, feathered wings that fold, a head that looks around.
import * as T from 'three';

const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp, smooth = T.MathUtils.smoothstep;

function featherTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 34; r++) for (let i = 0; i < 24; i++) {
    const px = (i + (r % 2) * .5) * 512 / 24, py = r * 512 / 33, g = x.createLinearGradient(px, py - 10, px, py + 17);
    g.addColorStop(0, 'rgba(60,60,60,0)'); g.addColorStop(.55, 'rgba(190,190,190,.55)'); g.addColorStop(1, 'rgba(70,70,70,.5)');
    x.fillStyle = g; x.beginPath(); x.ellipse(px, py, 13, 17, 0, 0, 7); x.fill();
  }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 4; return t;
}

function featherGeometry(len, wide, curve, tip = .55) {
  const n = 9, pos = [], idx = [], uv = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, w = wide * Math.sin(Math.PI * Math.pow(t, tip) * .94 + .1) * (t > .98 ? .25 : 1);
    for (const s of [-1, 0, 1]) { pos.push(s * w * .5, -curve * t * t * len - Math.abs(s) * w * .12, -t * len); uv.push(s * .5 + .5, t); }
    if (i < n) for (const k of [0, 1]) { const a = i * 3 + k; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export class Bird {
  constructor() {
    this.root = new T.Group(); this.body = new T.Group(); this.root.add(this.body); this.mats = [];
    const mat = (o) => { const m = new T.MeshStandardMaterial(o); this.mats.push(m); return m; };
    const bump = featherTexture();
    this.skin = mat({ vertexColors: true, roughness: .78, bumpMap: bump, bumpScale: .9 });
    this.plume = mat({ vertexColors: true, roughness: .7, side: T.DoubleSide });
    const beak = mat({ color: '#e58a4c', roughness: .38 }), leg = mat({ color: '#cf8257', roughness: .6 }), eye = mat({ color: '#0b0a0a', roughness: .08 });

    // body: a soft blend of belly, head and rump, sampled outwards from one point inside
    const smin = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); }, tilt = -.5, ct = Math.cos(tilt), st = Math.sin(tilt);
    const ell = (x, y, z, cx, cy, cz, a, b, c, ca, sa) => { y -= cy; z -= cz; x -= cx; const Y = ca * y - sa * z, Z = sa * y + ca * z, k0 = Math.hypot(x / a, Y / b, Z / c), k1 = Math.hypot(x / (a * a), Y / (b * b), Z / (c * c)); return k1 < 1e-9 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
    const field = (x, y, z) => { let d = ell(x, y, z, 0, .084, -.004, .0435, .0425, .060, ct, st); d = smin(d, ell(x, y, z, 0, .0975, .027, .036, .037, .034, 1, 0), .02); d = smin(d, ell(x, y, z, 0, .1475, .0435, .0305, .0295, .0325, 1, 0), .026); return smin(d, ell(x, y, z, 0, .070, -.060, .0135, .011, .030, Math.cos(-.16), Math.sin(-.16)), .034); };
    const nu = 72, nv = 54, pos = [], col = [], uv = [], idx = [], w = [], yellow = new T.Color('#ffc21a'), deep = new T.Color('#fb9d00'), pale = new T.Color('#ffe06a'), olive = new T.Color('#e0a208'), c = new T.Color(), O = [0, .108, .014];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const th = j / nv * Math.PI, ph = i / nu * Math.PI * 2, dx = Math.sin(th) * Math.sin(ph), dy = Math.cos(th), dz = Math.sin(th) * Math.cos(ph); let r = .01; for (let k = 0; k < 60; k++) { const d = field(O[0] + dx * r, O[1] + dy * r, O[2] + dz * r); r -= d * .8; if (Math.abs(d) < 1e-5) break; }
      const x = O[0] + dx * r, y = O[1] + dy * r, z = O[2] + dz * r, h = smooth(((y - .084) * .80 + (z + .004) * .60) / .08, .52, .86); pos.push(x, y, z); uv.push(i / nu * 5, j / nv * 3.4); w.push(h); const back = smooth(y - .6 * z, .088, .13) * (1 - h * .55), belly = smooth(.075 - y + z * .15, -.005, .035);
      c.copy(yellow).lerp(olive, back * .55).lerp(pale, belly * .7).lerp(deep, h * .28 + Math.exp(-Math.pow((y - .108) * 38, 2)) * smooth(z, .02, .06) * .45); col.push(c.r, c.g, c.b);
      if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    { const N = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = V(0, 0, 0).fromBufferAttribute(N, a).add(V(0, 0, 0).fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } }
    this.base = g.attributes.position.array.slice(); this.baseN = g.attributes.normal.array.slice(); this.w = w; this.mesh = new T.Mesh(g, this.skin); this.mesh.frustumCulled = false; this.body.add(this.mesh);
    this.neck = V(0, .124, .036); this.field = field;

    // head parts turn with the neck
    this.head = new T.Group(); this.head.position.copy(this.neck); this.body.add(this.head);
    const cone = (r, h, flat, droop) => { const k = new T.ConeGeometry(r, h, 22, 8); k.translate(0, h / 2, 0); k.rotateX(Math.PI / 2); const p = k.attributes.position; for (let i = 0; i < p.count; i++) { const t = clamp(p.getZ(i) / h, 0, 1), q = 1 + Math.sin(t * Math.PI) * .28; p.setXYZ(i, p.getX(i) * q, p.getY(i) * q * flat - droop * t * t, p.getZ(i)); } k.computeVertexNormals(); return k; };
    this.up = new T.Mesh(cone(.0088, .0215, .82, .0026), beak); this.up.position.set(0, .0205, .0365); this.up.rotation.x = .12; this.low = new T.Mesh(cone(.0074, .0155, .5, -.0006), beak); this.low.position.set(0, .0168, .0362); this.low.rotation.x = .04; this.head.add(this.up, this.low);
    const lidMat = mat({ color: '#ffd04a', roughness: .8 }); this.eyes = [-1, 1].map(s => { const e = new T.Group(), dir = V(s * .80, .22, .56).normalize(); e.position.copy(dir).multiplyScalar(.0285).add(V(0, .0228, .0078)); e.lookAt(e.position.clone().add(dir)); const ring = new T.Mesh(new T.SphereGeometry(.0068, 20, 14), lidMat), b = new T.Mesh(new T.SphereGeometry(.0054, 22, 16), eye), h = new T.Mesh(new T.SphereGeometry(.0013, 8, 8), new T.MeshBasicMaterial({ color: '#ffffff' })); ring.scale.z = .45; b.position.z = .0008; b.scale.z = .8; h.position.set(-s * .0015, .0021, .0047); e.add(ring, b, h); this.head.add(e); return { b, h }; });

    // wings: three rows of feathers, each feather blends between folded and spread
    const tint = (geo, root, tipc) => { const p = geo.attributes.position, a = []; let m = 0; for (let i = 0; i < p.count; i++) m = Math.max(m, -p.getZ(i)); for (let i = 0; i < p.count; i++) { c.set(root).lerp(new T.Color(tipc), smooth(-p.getZ(i) / m, .35, 1)); a.push(c.r, c.g, c.b); } geo.setAttribute('color', new T.Float32BufferAttribute(a, 3)); return geo; };
    const kinds = [{ n: 9, g: tint(featherGeometry(.080, .0150, .06), '#f0b000', '#fff2bd'), lift: 0, a0: 1.5, a1: .25, out: .034 }, { n: 8, g: tint(featherGeometry(.046, .0165, .08), '#fdbb12', '#ffdc66'), lift: .0022, a0: 1.3, a1: .2, out: .018 }, { n: 7, g: tint(featherGeometry(.027, .0155, .12), '#eda800', '#ffc832'), lift: .0042, a0: 1.2, a1: .1, out: .008 }];
    this.wings = [-1, 1].map(s => { const w = new T.Group(); w.position.set(s * .0385, .108, .020); this.body.add(w); w.userData = { s, rows: kinds.map(k => { const m = new T.InstancedMesh(k.g, this.plume, k.n); m.frustumCulled = false; w.add(m); return { ...k, m }; }) }; return w; });
    const tailG = tint(featherGeometry(.090, .0150, .02, .8), '#eeae00', '#ffeb9c'); this.tail = new T.InstancedMesh(tailG, this.plume, 7); this.tail.position.set(0, .066, -.066); this.tail.frustumCulled = false; this.body.add(this.tail);

    this.legs = [-1, 1].map(s => { const l = new T.Group(); l.position.set(s * .019, .046, .006); const thigh = new T.Mesh(new T.SphereGeometry(.0115, 16, 12), this.thigh ??= mat({ color: '#ffcd35', roughness: .85 })); thigh.scale.set(.85, 1.25, 1.05); thigh.position.y = .003; l.add(thigh); const a = new T.Mesh(new T.CylinderGeometry(.0023, .0018, .046, 8), leg); a.position.y = -.023; l.add(a); for (const [r, z] of [[0, 1], [.5, 1], [-.5, 1], [Math.PI, .8]]) { const t = new T.Mesh(new T.CapsuleGeometry(.0014, .018 * z, 3, 6), leg); t.rotation.set(Math.PI / 2, 0, 0); const h = new T.Group(); h.rotation.y = r; h.position.y = -.0445; t.position.z = .011 * z; h.add(t); l.add(h); } this.body.add(l); return l; });
    this.root.scale.setScalar(1.35);
    Object.assign(this, { spread: 0, flap: 0, look: { x: 0, y: 0, z: 0 }, aim: { x: 0, y: 0, z: 0 }, nextLook: 0, nextHop: 4, hop: 0, blink: 0, nextBlink: 2, talk: 0, pitch: 0, flick: 0, fold: -1 });
    this.pose(0);
  }

  set env(e) { for (const m of this.mats) { if (!m.envMap) m.needsUpdate = true; m.envMap = e; m.envMapIntensity = 1.5; } this.skin.emissive.set('#ffae00'); this.skin.emissiveIntensity = .075; this.plume.emissive.set('#ffc040'); this.plume.emissiveIntensity = .06; }

  /** Turns a feather so that it points along d with its flat side towards n. */
  aimed(d, n) { const z = d.clone().normalize().negate(), y = n.clone().addScaledVector(z, -n.dot(z)).normalize(), x = V(0, 0, 0).crossVectors(y, z); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); }

  prepare() { for (const w of this.wings) { const s = w.userData.s; w.userData.rows.forEach((r, k) => { r.pose = []; for (let i = 0; i < r.n; i++) { const t = i / (r.n - 1);
        // folded: laid onto the flank, tips gather above the tail
        const [by, bz, ty, tz] = [[.113 - t * .020, .002 - t * .010, .082 - t * .017, -.080 + t * .024], [.120 - t * .032, .017 - t * .009, .100 - t * .036, -.032 + t * .010], [.122 - t * .036, .029 - t * .009, .110 - t * .038, .002 + t * .004]][k], lift = .0016 + k * .0016 + (i % 2) * .0005;
        const skin = (y, z) => { let x = .07; for (let q = 0; q < 50; q++) x -= Math.max(-.01, Math.min(.01, this.field(x, y, z) - lift)) * .8; return Math.max(x, .004); }; const len = [.080, .046, .027][k], P = V(skin(by, bz), by, bz), D = V(skin(ty, tz) - P.x, ty - by, tz - bz).normalize(); let out = 0; for (let q = 1; q <= 5; q++) { const e = P.clone().addScaledVector(D, len * q / 5.5); out = Math.max(out, lift - this.field(e.x, Math.max(e.y, .05), Math.max(e.z, -.07))); } P.x += Math.min(out, .012);
        const e0 = 1e-3, M0 = P.clone().addScaledVector(D, len * .4), nrm = V(this.field(M0.x + e0, M0.y, M0.z) - this.field(M0.x - e0, M0.y, M0.z), this.field(M0.x, M0.y + e0, M0.z) - this.field(M0.x, M0.y - e0, M0.z), this.field(M0.x, M0.y, M0.z + e0) - this.field(M0.x, M0.y, M0.z - e0)).normalize();
        const a = V(s * (P.x - .0385), P.y - .108, P.z - .020), qa = this.aimed(V(s * D.x, D.y, D.z), V(s * nrm.x, nrm.y, nrm.z));
        const ang = lerp(.22, 1.45, t), b = V(s * lerp(.062, .012, t) * (1 - k * .06), k * .0016, .010 - t * .006 - (k === 0 ? .004 : 0)), qb = this.aimed(V(s * Math.cos(ang), 0, -Math.sin(ang)), V(0, 1, 0)); r.pose.push({ a, b, qa, qb }); } }); } }

  pose(spread, flap = 0) { if (!this.wings[0].userData.rows[0].pose) this.prepare(); const M = new T.Matrix4(), q = new T.Quaternion(), p = V(0, 0, 0), one = V(1, 1, 1);
    for (const w of this.wings) { const { s, rows } = w.userData; for (const r of rows) { r.pose.forEach((o, i) => { q.slerpQuaternions(o.qa, o.qb, spread); p.lerpVectors(o.a, o.b, spread); M.compose(p, q, one); r.m.setMatrixAt(i, M); }); r.m.instanceMatrix.needsUpdate = true; } w.rotation.z = s * flap * spread; w.rotation.x = -.15 * spread; } }

  chirp() { this.talk = Math.max(this.talk, .5); this.hop = 1; }

  update(dt, time, { flying, speed = 0, pointer, calm }) {
    const want = flying ? 1 : 0; this.spread += (want - this.spread) * Math.min(1, dt * (want ? 16 : 9)); this.flap += dt * (flying ? lerp(46, 30, clamp(speed / 4, 0, 1)) : 20);
    if (this.spread > .01 || this.fold !== 0) { this.pose(this.spread, Math.sin(this.flap) * .95 + .18); this.fold = this.spread > .01 ? 1 : 0; }
    // saccades: birds turn the head in quick steps, and like to check the pointer
    if (time > this.nextLook && !calm) { this.nextLook = time + .5 + Math.random() * 1.9; const p = pointer && Math.random() < .62; this.aim = p ? { x: clamp(-pointer.y * .35, -.3, .4), y: clamp(pointer.a, -1.1, 1.1), z: (Math.random() - .5) * .35 } : { x: (Math.random() - .45) * .4, y: (Math.random() - .5) * 1.7, z: (Math.random() - .5) * .5 }; }
    if (flying) this.aim = { x: .1, y: 0, z: 0 };
    for (const k of ['x', 'y', 'z']) this.look[k] += (this.aim[k] - this.look[k]) * Math.min(1, dt * 15);
    this.talk = Math.max(0, this.talk - dt); const open = this.talk > 0 ? Math.abs(Math.sin(time * 17)) * (.6 + .4 * Math.sin(time * 5.3)) : 0;
    this.up.rotation.x = .12 - open * .2; this.low.rotation.x = .04 + open * .5; 
    if (time > this.nextBlink) { this.blink = 1; this.nextBlink = time + 1.6 + Math.random() * 3.6; } this.blink = Math.max(0, this.blink - dt * 7); const lid = 1 - Math.sin(Math.min(1, this.blink) * Math.PI) * .94; for (const e of this.eyes) { e.b.scale.y = lid; e.h.visible = lid > .6; }
    if (time > this.nextHop && !flying && !calm) { this.hop = 1; this.nextHop = time + 5 + Math.random() * 7; this.flick = 1; }
    this.hop = Math.max(0, this.hop - dt * 3.4); this.flick = Math.max(0, this.flick - dt * 2.5); const h = Math.sin(this.hop * Math.PI);
    this.head.rotation.set(this.look.x + open * -.08, this.look.y, this.look.z, 'YXZ');
    const m = new T.Matrix4().makeRotationFromEuler(this.head.rotation), p = V(0, 0, 0), g = this.mesh.geometry, A = g.attributes.position, N = g.attributes.normal, e = m.elements, b = this.base, n = this.baseN, breath = calm ? 0 : Math.sin(time * 3.1) * .012;
    for (let i = 0; i < this.w.length; i++) { const w = this.w[i], j = i * 3; let x = b[j] * (1 + breath * (1 - w)), y = b[j + 1], z = b[j + 2], nx = n[j], ny = n[j + 1], nz = n[j + 2];
      if (w > 0) { const X = x, Y = y - this.neck.y, Z = z - this.neck.z, rx = e[0] * X + e[4] * Y + e[8] * Z, ry = e[1] * X + e[5] * Y + e[9] * Z + this.neck.y, rz = e[2] * X + e[6] * Y + e[10] * Z + this.neck.z; x += (rx - x) * w; y += (ry - y) * w; z += (rz - z) * w; const a = e[0] * nx + e[4] * ny + e[8] * nz, c = e[1] * nx + e[5] * ny + e[9] * nz, d = e[2] * nx + e[6] * ny + e[10] * nz; nx += (a - nx) * w; ny += (c - ny) * w; nz += (d - nz) * w; }
      A.array[j] = x; A.array[j + 1] = y; A.array[j + 2] = z; N.array[j] = nx; N.array[j + 1] = ny; N.array[j + 2] = nz; }
    A.needsUpdate = N.needsUpdate = true;
    const M = new T.Matrix4(), q = new T.Quaternion(), fan = .085 + this.spread * .16 + this.flick * .05; for (let i = 0; i < 7; i++) { const a = (i - 3); q.setFromEuler(new T.Euler(.18 - this.spread * .15 + this.flick * .35 * Math.sin(this.flick * 12), a * fan, a * .05)); M.compose(V(a * .0016, -Math.abs(a) * .0009, 0), q, V(1, 1, 1)); this.tail.setMatrixAt(i, M); } this.tail.instanceMatrix.needsUpdate = true;
    this.pitch += ((flying ? .32 : 0) - this.pitch) * Math.min(1, dt * 7); this.body.rotation.x = this.pitch; this.body.position.y = h * .028; this.body.scale.y = 1 - (this.hop > .8 ? (this.hop - .8) * .5 : 0);
    for (const l of this.legs) { l.rotation.x = this.spread * 1.25; l.scale.y = 1 - this.spread * .35; }
  }
}
