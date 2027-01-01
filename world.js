// Loads the baked house and mixes two lightings: afternoon and evening.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Strict company browsers forbid WebAssembly: then the same decoder runs as plain JavaScript, a few seconds slower.
async function decoder() { try { await WebAssembly.compile(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0])); const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js'); await MeshoptDecoder.ready; return MeshoptDecoder; } catch { return (await import('./decoder-fallback.js')).MeshoptDecoder; } }

const VERSION = new URL(import.meta.url).search; // stamped when published, so that old and new files never mix in a browser's memory
export const U = { mix: { value: 0 }, time: { value: 0 } };

// film-like curve: three's AgX with a little more contrast and colour
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
  'vec3 CustomToneMapping( vec3 color ) { vec3 c = pow( clamp( AgXToneMapping( color ), 0., 1. ), vec3( 1. / 2.2 ) ); c = mix( c, c * c * ( 3. - 2. * c ), .42 ); float l = dot( c, vec3( .2126, .7152, .0722 ) ); c = clamp( mix( vec3( l ), c, 1.16 ), 0., 1. ); return pow( c, vec3( 2.2 ) ); }');

const LIGHT = `
#if defined( RE_IndirectDiffuse )
  irradiance += bakedLight * PI;
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * mix( mix( .2, 1., clamp( dot( bakedLight, vec3( .3333 ) ) * uSeen, 0., 1. ) ), 1., metalnessFactor );
#endif`;

function housePatch(m, kind, info) {
  const u = { uMix: U.mix, uRA: { value: info.ra }, uRB: { value: info.rb }, uSeen: { value: 3 } };
  if (kind === 'L') { m.lightMap = info.a; u.uLB = { value: info.b }; }
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    if (kind === 'V') s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 _la; attribute vec3 _lb; varying vec3 vLA; varying vec3 vLB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLA = _la * _la; vLB = _lb * _lb;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uMix, uRA, uRB, uSeen;' + (kind === 'L' ? 'uniform sampler2D uLB;' : 'varying vec3 vLA; varying vec3 vLB;'))
      .replace('#include <lights_fragment_maps>', (kind === 'L' ? 'vec3 la = texture2D( lightMap, vLightMapUv ).rgb, lb = texture2D( uLB, vLightMapUv ).rgb; vec3 bakedLight = mix( la * la * uRA, lb * lb * uRB, uMix );' : 'vec3 bakedLight = mix( vLA * uRA, vLB * uRB, uMix );') + LIGHT); };
  m.customProgramCacheKey = () => 'house' + kind; return m;
}

function glassPatch(m, strength) { m.transparent = true; m.depthWrite = false; m.opacity = 1; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float fres = pow( 1. - abs( dot( normalize( vViewPosition ), normal ) ), 3. ); diffuseColor.a = clamp( ' + strength + ' + fres * .55 + dot( outgoingLight, vec3( .1 ) ), 0., .8 );\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'glass' + strength; return m; }

export async function loadWorld(renderer, progress) {
  const list = await (await fetch('assets/manifest.json' + VERSION)).json(); const total = list.files.reduce((a, f) => a + f.size, 0); let done = 0;
  const get = async f => { const r = await fetch('assets/' + f.name + VERSION); if (!r.ok) throw new Error(f.name + ' ' + r.status); if (!r.body) { const b = await r.arrayBuffer(); done += f.size; progress(done / total); return b; }
    const rd = r.body.getReader(), parts = []; let n = 0; for (;;) { const { done: end, value } = await rd.read(); if (end) break; parts.push(value); n += value.length; done += value.length; progress(Math.min(1, done / total)); } const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out.buffer; };
  const data = Object.fromEntries(await Promise.all(list.files.map(async f => [f.name, await get(f)]))); const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const image = async (name, srgb, mip, channel = 0) => { const bmp = await createImageBitmap(new Blob([data[name]], { type: name.endsWith('webp') ? 'image/webp' : 'image/jpeg' }), { colorSpaceConversion: 'none' }); const t = new T.Texture(bmp); t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.channel = channel; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.needsUpdate = true; return t; };
  const maps = {}; for (const [zone, r] of Object.entries(list.light)) if (r.map) maps[zone] = { a: await image('light_tag_' + zone + '.webp', false, false, 1), b: await image('light_abend_' + zone + '.webp', false, false, 1), ra: r.tag, rb: r.abend };
  const gltf = await new GLTFLoader().register(p => { p.textureLoader = new T.TextureLoader(); return { name: 'plain-images' }; }).setMeshoptDecoder(await decoder()).parseAsync(data['house.glb'], '');
  const world = { scene: gltf.scene, zones: {}, dyn: {}, mats: {}, glow: [], sky: null, list };
  const seen = new Map();
  gltf.scene.updateMatrixWorld(true);
  for (const node of [...gltf.scene.children]) {
    const name = node.name, dyn = name.startsWith('dyn_'); let kind = dyn ? (/_[GE]$/.test(name) ? name.slice(-1) : 'V') : name.split('_')[1], zone = dyn ? ({ dyn_front: 'hall', dyn_store: 'hall', dyn_bell: 'kitchen', dyn_camera: 'living', dyn_ball: 'living', dyn_slide: 'office', dyn_slideglass: 'office', dyn_screen: 'office', dyn_key: 'terrace' })[name.replace(/_[GE]$/, '')] : name.split('_')[0];
    let unit = node; if (dyn) { unit = new T.Group(); unit.position.fromArray(list.pivots[name]); gltf.scene.add(unit); node.position.sub(unit.position); unit.add(node); world.dyn[name.slice(4)] = unit; } // packing moved the mesh origin, the group puts the pivot back
    (world.zones[zone] ??= []).push(unit); unit.userData.zone = zone; const r = list.light[name] ?? list.light[zone + '_V'] ?? { tag: 1, abend: 1 };
    node.traverse(o => { if (!o.isMesh) return; o.matrixAutoUpdate = true; const src = o.material, id = name + '|' + src.name; let m = seen.get(id);
      if (!m) { m = src.clone(); m.name = src.name; for (const t of [m.map, m.normalMap]) if (t) t.anisotropy = aniso; m.envMapIntensity = 1;
        if (kind === 'E') { m = new T.MeshBasicMaterial({ color: src.color }); m.name = src.name; world.glow.push({ m, day: new T.Color(src.name === 'glow_far' ? '#31434a' : '#f6ead2'), night: new T.Color(src.name === 'glow_far' ? '#ffb968' : '#ffd08a') }); }
        else if (kind === 'U') m = new T.MeshBasicMaterial({ color: '#efe9dc' });
        else if (kind === 'G' || /glass/i.test(src.name)) { m = glassPatch(new T.MeshStandardMaterial({ color: '#dfeaea', roughness: .04, side: T.DoubleSide }), /beer/.test(src.name) ? '.16' : '.045'); m.name = src.name; }
        else housePatch(m, kind === 'L' ? 'L' : 'V', kind === 'L' ? maps[name] : { ra: r.tag, rb: r.abend });
        if (src.name === 'mirror' && zone === 'hall') { m = new T.MeshBasicMaterial({ color: '#e6ebea', side: T.DoubleSide }); m.name = 'looking-glass'; world.mirror = m; }
        if (src.name === 'pic_screen') { m.emissive = new T.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = .5; }
        if (m.transparent && kind !== 'G' && !/glass/i.test(src.name)) { m.transparent = false; m.alphaTest = .45; m.depthWrite = true; } // leaves with cut-out pictures: one pass is enough
        if (src.name === 'boxcore' || src.name === 'core') { m.color.set('#13241a'); m.envMapIntensity = 0; m.roughness = 1; }
        if (src.name === 'grass') m.color.setRGB(.80, .93, .66);
        if (/glass_G$/.test(name) || name === 'dyn_front_G') m.side = T.FrontSide; // a thin box of glass: the far walls would fight with the near ones
        if (m.normalMap) m.normalScale.setScalar(.9); seen.set(id, m); (world.mats[zone] ??= []).push(m); }
      o.material = m; if (kind === 'G') o.renderOrder = 5; });
  }
  for (const n of world.zones.plan ?? []) n.visible = false;
  const under = new T.Mesh(new T.PlaneGeometry(11.3, 4.1), new T.MeshBasicMaterial({ color: '#0e0b09' })); under.rotation.x = -Math.PI / 2; under.position.set(0, -.062, -12.4); under.userData.zone = 'terrace'; gltf.scene.add(under); world.zones.terrace.push(under); // dark ground below the deck boards

  // sky: both pictures stay loaded and are mixed in the shader
  const sa = await image('sky_tag.webp', false, false), sb = await image('sky_abend.webp', false, false); for (const t of [sa, sb]) t.wrapS = T.RepeatWrapping;
  world.sky = new T.Mesh(new T.SphereGeometry(300, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: sa }, b: { value: sb }, uMix: U.mix, r: { value: new T.Vector2(list.sky.tag, list.sky.abend) }, t: { value: new T.Vector2(list.turn.tag, list.turn.abend) } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec3 d; uniform sampler2D a, b; uniform float uMix; uniform vec2 r, t; vec3 look(sampler2D s, float turn, float range){ vec3 q = normalize(vec3(d.x, -d.z, d.y)); float c = cos(turn), n = sin(turn); q = vec3(c * q.x - n * q.y, n * q.x + c * q.y, q.z); vec2 uv = vec2(-atan(q.y, q.x) / 6.2831853 + .5, .5 - asin(clamp(q.z, -1., 1.)) / 3.14159265); vec3 v = textureLod(s, uv, 0.).rgb; return v * v * range; }\nvoid main(){ gl_FragColor = vec4(mix(look(a, t.x, r.x), look(b, t.y, r.y), uMix), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  world.sky.renderOrder = -1; world.sky.frustumCulled = false;
  return world;
}

/** Each room reflects itself: a small cube photo per room and lighting. */
export class Rooms {
  constructor(renderer, scene, world) { Object.assign(this, { renderer, scene, world }); this.pm = new T.PMREMGenerator(renderer); this.at = { ext: [1.5, 1.6, 5.5], hall: [0, 1.45, -2.2], kitchen: [-3.2, 1.45, -2.3], living: [-2.2, 1.45, -6.9], office: [3.3, 1.45, -7.6], store: [2.6, 1.4, -2.1], terrace: [1.2, 1.5, -12.4] }; this.env = { 0: {}, 1: {} }; }
  capture(look, hide) { const old = U.mix.value, tm = this.renderer.toneMapping, vis = new Map(); U.mix.value = look; this.renderer.toneMapping = T.NoToneMapping; for (const h of hide) { vis.set(h, h.visible); h.visible = false; }
    const rt = new T.WebGLCubeRenderTarget(128, { type: T.HalfFloatType, generateMipmaps: false }), cam = new T.CubeCamera(.1, 400, rt); this.scene.add(cam);
    for (const [zone, p] of Object.entries(this.at)) { cam.position.set(...p); cam.update(this.renderer, this.scene); this.env[look][zone] = this.pm.fromCubemap(rt.texture).texture; }
    if (this.world.mirror) { const big = new T.WebGLCubeRenderTarget(768, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), c = new T.CubeCamera(.05, 400, big); c.position.set(.1, 1.5, -1.7); this.scene.add(c); this.world.mirror.visible = false; c.update(this.renderer, this.scene); this.world.mirror.visible = true; this.scene.remove(c); this.env[look].mirror = big.texture; }
    this.scene.remove(cam); rt.dispose(); for (const [h, v] of vis) h.visible = v; U.mix.value = old; this.renderer.toneMapping = tm; }
  use(look) { const e = this.env[look]; if (e.mirror) { const m = this.world.mirror; if (!m.envMap) m.needsUpdate = true; m.envMap = e.mirror; } for (const [zone, mats] of Object.entries(this.world.mats)) { const t = e[{ top: 'ext', far: 'ext', plan: 'ext' }[zone] ?? zone] ?? e.ext; for (const m of mats) if ('envMap' in m && m !== this.world.mirror) { const first = !m.envMap; m.envMap = t; if (first) m.needsUpdate = true; } } }
}
