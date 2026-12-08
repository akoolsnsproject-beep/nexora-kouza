/* NEXORA：パソコンの入り口。ソファーで休むロボットの部屋（3D）。光は見る人の時計で 朝・昼・夕方・夜 に変わる */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
/* 時間帯：morning 5-9 / day 9-16 / sunset 16-19 / night 19-5 */
function slot(h) { return h >= 5 && h < 9 ? 'morning' : h >= 9 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'sunset' : 'night'; }
const TS = {
  morning: { bg: ['#d9e2ec', '#b9c7d8'], ink: '#222a3a', sun: 0xdfe9ff, sunI: 2.0, sunPos: [-9, 5, -4], hemi: [0xe8f0ff, 0x6a6f7a, 1.0], win: 0xdbe8ff, beam: 'rgba(225,236,255,', beamA: .22, lamp: 0, scr: .9, label: 'AM 7:30', st: 'ロボ、今日の投稿を準備ずみ。', wall: 0x9aa6b8, h1: 'おはよう。<br>今日の投稿は、<em>もう準備ずみ</em>。' },
  day:     { bg: ['#efe6da', '#e3d6c4'], ink: '#252a3b', sun: 0xfff3df, sunI: 2.6, sunPos: [-7, 9, -3], hemi: [0xfff6ec, 0x8a7a6a, 1.15], win: 0xfff6e0, beam: 'rgba(255,246,224,', beamA: .16, lamp: 0, scr: .9, label: 'PM 1:20', st: 'ロボ、Threads に投稿中。', wall: 0xb9ab97, h1: 'がんばる作業は、<br><em>ロボット</em>にまかせよう。' },
  sunset:  { bg: ['#3a2218', '#1c120e'], ink: '#f6ece2', sun: 0xff8a3c, sunI: 3.2, sunPos: [-9, 2.6, -3], hemi: [0xffb27a, 0x1c1210, .55], win: 0xff9a52, beam: 'rgba(255,150,70,', beamA: .34, lamp: .5, scr: 1.0, label: 'PM 5:40', st: '夕方の投稿、まもなく自動で出ます。', wall: 0x4a3226, h1: '夕方の投稿も、<br><em>自動</em>でとどく。' },
  night:   { bg: ['#1a2140', '#0b0e1a'], ink: '#ecebf2', sun: 0x9fb2ff, sunI: .9, sunPos: [-8, 7, -4], hemi: [0x8090c8, 0x0b0d18, .45], win: 0x334a8a, beam: 'rgba(130,160,255,', beamA: .1, lamp: 1.0, scr: 1.25, label: 'AM 0:53', st: 'ロボ、寝ているあいだも自動で作業中。', wall: 0x1c2138, h1: '寝ているあいだに、<br>投稿は<em>おわっている</em>。' }
};
let TIME = window.ROOM_TIME || slot(new Date().getHours());
const art = document.querySelector('.nxi .art');
if (art) {
const css = document.createElement('style');
css.textContent = '.nxi .art{border-radius:0!important;overflow:visible!important;box-shadow:none!important;border:0!important;background:none!important}.nxi .art>img,.nxi .art>svg{display:none!important}' +
  '.nxi .art .room{position:absolute;left:-40%;top:-32%;width:175%;height:165%;pointer-events:none}.nxi .art .room canvas{width:100%!important;height:100%!important;display:block}' +
  '.nxi .art.nxsleep{cursor:pointer}.nxi .nxst{flex-wrap:wrap;row-gap:2px}.nxi .nxst small{flex-basis:100%;padding-left:15px;color:#8f8a86;font-size:11.5px;letter-spacing:.02em}.nxi .nxst{display:inline-flex;align-items:center;gap:8px;margin:0 0 12px;font-size:13px;color:#cfc8c3;letter-spacing:.04em}.nxi .nxst i{width:7px;height:7px;border-radius:50%;background:#5de08a;box-shadow:0 0 8px #5de08a}';
document.head.appendChild(css);
const box = document.createElement('div'); box.className = 'room'; art.appendChild(box);
const kk = document.querySelector('.nxi .txt .k'); const stEl = document.createElement('div'); stEl.className = 'nxst'; if (kk) kk.parentNode.insertBefore(stEl, kk);
const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(1.5, devicePixelRatio)); r.setSize(box.clientWidth, box.clientHeight, false);
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
box.appendChild(r.domElement); r.domElement.style.cssText += ';-webkit-mask-image:radial-gradient(ellipse 50% 52% at 52% 50%,#000 32%,rgba(0,0,0,.55) 62%,transparent 100%);mask-image:radial-gradient(ellipse 50% 52% at 52% 50%,#000 32%,rgba(0,0,0,.55) 62%,transparent 100%)';
const sc = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(25, box.clientWidth / box.clientHeight, .1, 100);
const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .7 }, o));
function add(g, m, x = 0, y = 0, z = 0, par = sc) { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = true; k.receiveShadow = true; par.add(k); return k; }
const Bx = (w, h, d, m, x, y, z, p) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, p);
function ctex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
/* 部屋：床・壁・窓 */
const plank = ctex(1024, 1024, (x, w, h) => { x.fillStyle = '#6b4a33'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = `hsl(${24 + Math.random() * 6},${32 + Math.random() * 10}%,${22 + Math.random() * 8}%)`; x.fillRect(0, i * 64, w, 62); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, i * 64 + 62, w, 2); x.fillRect(Math.random() * w, i * 64, 2, 62); } });
plank.wrapS = plank.wrapT = THREE.RepeatWrapping; plank.repeat.set(2, 2);
add(new THREE.PlaneGeometry(14, 14), M(0xffffff, { map: plank, roughness: .55 }), 0, 0, 0).rotation.x = -Math.PI / 2;
const wallM = M(0x2a2e3c, { roughness: .95 });
Bx(14, 7, .2, wallM, 0, 3.5, -4.2); Bx(.2, 7, 14, wallM, -5.2, 3.5, 0);
/* 窓（左の壁）：光が差し込む */
const winGlass = add(new THREE.PlaneGeometry(2.4, 2.6), new THREE.MeshBasicMaterial({ color: 0xffffff }), -5.08, 3.0, -1.2); winGlass.rotation.y = Math.PI / 2; winGlass.castShadow = false;
const frameM = M(0xe9e4dc, { roughness: .5 });
[[0, 1.35, 2.6, .1], [0, -1.35, 2.6, .12], [0, 0, 2.6, .06]].forEach(a => Bx(.14, a[3], a[2], frameM, -5.04, 3.0 + a[1], -1.2));
[[-1.25], [1.25], [0]].forEach(a => Bx(.14, 2.8, a[0] ? .1 : .06, frameM, -5.04, 3.0, -1.2 + a[0]));
const beamTex = ctex(256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
const beam = add(new THREE.PlaneGeometry(2.6, 6), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), -3.2, 2.0, -.6);
beam.rotation.set(0, Math.PI / 2.6, -.95); beam.castShadow = false; beam.receiveShadow = false;
/* ラグ */
add(new THREE.CylinderGeometry(2.3, 2.3, .02, 64), M(0xcbbda8, { roughness: 1 }), .3, .011, .5);
/* ビーズクッション：布っぽく */
const fab = ctex(512, 512, (x, w, h) => { x.fillStyle = '#9c7350'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.06)'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
fab.wrapS = fab.wrapT = THREE.RepeatWrapping; fab.repeat.set(3, 3);
const fabM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: fab, roughness: .95, sheen: 1, sheenColor: new THREE.Color(0xffd9b0), sheenRoughness: .6 });
const bean = add(new THREE.SphereGeometry(1.4, 96, 72), fabM, -.02, .58, -.4); bean.scale.set(.8, .58, 1.0); bean.rotation.x = -.38;
const back = { geometry: null };
/* ロボット（クッションにすわって、もたれて休む）：関節・パーツ分けで本物っぽく */
const white = new THREE.MeshPhysicalMaterial({ color: 0xf1ede8, roughness: .3, clearcoat: .7, clearcoatRoughness: .2 });
const joint = new THREE.MeshPhysicalMaterial({ color: 0x2a2c33, roughness: .35, metalness: .7 });
const orange = M(0xff7a12, { emissive: 0xff6a00, emissiveIntensity: 1.2, roughness: .4 });
const rb = new THREE.Group(); sc.add(rb);
const P = (g, m, x, y, z, par, rx = 0, ry = 0, rz = 0) => { const k = add(g, m, x, y, z, par); k.rotation.set(rx, ry, rz); return k; };
/* こし */
P(new THREE.SphereGeometry(.26, 40, 28), white, 0, 0, 0, rb).scale.set(1.25, .7, 1);
P(new THREE.TorusGeometry(.27, .018, 12, 40), joint, 0, .1, 0, rb, Math.PI / 2);
/* せなか（もたれる） */
const spine = new THREE.Group(); spine.position.set(0, .12, 0); spine.rotation.x = -.72; rb.add(spine);
const torso = P(new THREE.CapsuleGeometry(.3, .32, 12, 32), white, 0, .36, 0, spine); torso.scale.set(1.08, 1, .82);
P(new THREE.TorusGeometry(.305, .012, 8, 48), joint, 0, .33, 0, spine, Math.PI / 2).scale.set(1.08, .82, 1);
const badge = P(new THREE.BoxGeometry(.17, .17, .04), orange, 0, .42, .245, spine);
P(new THREE.CylinderGeometry(.11, .13, .12, 24), joint, 0, .8, 0, spine);
const head = new THREE.Group(); head.position.set(0, 1.1, .02); spine.add(head);
const hm = P(new THREE.SphereGeometry(.48, 64, 48), white, 0, 0, 0, head); hm.scale.set(1.18, .9, .98);
const vis = P(new THREE.SphereGeometry(.4, 64, 48), new THREE.MeshPhysicalMaterial({ color: 0x07070a, roughness: .06, metalness: .3, clearcoat: 1 }), 0, .02, .3, head); vis.scale.set(1.08, .62, .5);
const eyeM = new THREE.MeshBasicMaterial({ color: 0xff8a1e });
const eyes = []; [-.14, .14].forEach(ex => { const e = new THREE.Mesh(new THREE.TorusGeometry(.06, .016, 8, 24, Math.PI), eyeM); e.position.set(ex, .05, .5); head.add(e); eyes.push(e); });
const sm = new THREE.Mesh(new THREE.TorusGeometry(.07, .014, 8, 24, Math.PI), eyeM); sm.rotation.z = Math.PI; sm.position.set(0, -.06, .5); head.add(sm);
[-1, 1].forEach(s2 => { P(new THREE.TorusGeometry(.12, .04, 16, 40), orange, s2 * .56, 0, 0, head, 0, Math.PI / 2); P(new THREE.CylinderGeometry(.06, .06, .05, 20), joint, s2 * .54, 0, 0, head, 0, 0, Math.PI / 2); });
const ant = P(new THREE.SphereGeometry(.05, 16, 12), orange, 0, .5, 0, head); P(new THREE.CylinderGeometry(.012, .012, .1, 8), joint, 0, .44, 0, head);
/* うで（ひじで曲がって、クッションに置く） */
function arm(s2) {
  const sh = new THREE.Group(); sh.position.set(s2 * .37, .62, 0); spine.add(sh);
  P(new THREE.SphereGeometry(.1, 24, 16), joint, 0, 0, 0, sh);
  sh.rotation.set(.45, 0, s2 * 1.05);
  P(new THREE.CapsuleGeometry(.075, .24, 8, 16), white, 0, -.2, 0, sh);
  const el = new THREE.Group(); el.position.set(0, -.36, 0); el.rotation.x = -.55; sh.add(el);
  P(new THREE.SphereGeometry(.075, 20, 14), joint, 0, 0, 0, el);
  P(new THREE.CapsuleGeometry(.068, .22, 8, 16), white, 0, -.17, 0, el);
  P(new THREE.SphereGeometry(.085, 20, 14), white, 0, -.34, 0, el).scale.set(1, .8, 1.1);
}
arm(-1); arm(1);
/* あし（前に出して、ひざを少し曲げる） */
function leg(s2) {
  const hp = new THREE.Group(); hp.position.set(s2 * .17, -.04, .08); rb.add(hp); hp.rotation.set(1.3, 0, s2 * -.34);
  P(new THREE.SphereGeometry(.1, 20, 14), joint, 0, 0, 0, hp);
  P(new THREE.CapsuleGeometry(.095, .26, 8, 16), white, 0, .22, 0, hp);
  const kn = new THREE.Group(); kn.position.set(0, .42, 0); kn.rotation.x = 1.1; hp.add(kn);
  P(new THREE.SphereGeometry(.085, 20, 14), joint, 0, 0, 0, kn);
  P(new THREE.CapsuleGeometry(.085, .24, 8, 16), white, 0, .2, 0, kn);
  const ft = P(new THREE.CapsuleGeometry(.08, .12, 8, 16), white, 0, .38, -.06, kn, Math.PI / 2); ft.scale.set(1.15, 1, .8);
}
leg(-1); leg(1);
rb.scale.setScalar(.95);
/* すわる位置：クッションの上（へこみの中） */
const SEAT = new THREE.Vector3(.2, 0, .62);
rb.position.set(SEAT.x, 1.27, SEAT.z - .05); rb.rotation.z = .06; rb.rotation.y = .55;
const torsoRef = torso;
/* クッションをへこませる（すわった所は下へ、まわりは少し盛り上がる。せなかが当たる所も） */
function dent(mesh, cx, cz, rad, depth, axis) {
  const g = mesh.geometry, pa = g.attributes.position, v = new THREE.Vector3();
  const col = new Float32Array(pa.count * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); mesh.material = mesh.material.clone(); mesh.material.vertexColors = true;
  mesh.updateMatrixWorld(); const inv = mesh.matrixWorld.clone().invert();
  for (let i = 0; i < pa.count; i++) {
    v.fromBufferAttribute(pa, i).applyMatrix4(mesh.matrixWorld);
    const d2 = axis === 'y' ? (v.x - cx) ** 2 + (v.z - cz) ** 2 : (v.x - cx) ** 2 + (v.y - cz) ** 2;
    const f = Math.exp(-d2 / (rad * rad)), rim = Math.exp(-((Math.sqrt(d2) - rad * 1.15) ** 2) / (rad * rad * .12)) * .25;
    if (axis === 'y') { const wy = Math.max(0, Math.min(1, (v.y - .55) / .5)), sw = wy * wy * (3 - 2 * wy); v.y -= (depth * f - depth * rim) * sw; const sh = 1 - .5 * Math.exp(-d2 / (rad * rad * .35)) * sw; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = sh; }
    else { if (v.z < mesh.position.z - .1) continue; v.z -= depth * f - depth * rim; }
    v.applyMatrix4(inv); pa.setXYZ(i, v.x, v.y, v.z);
  }
  pa.needsUpdate = true; g.computeVertexNormals();
}
dent(bean, SEAT.x, SEAT.z - .05, .55, .26, 'y');
/* こしがクッションの表面にちょうど乗るように、表面の高さを測って置く */
{ const rc = new THREE.Raycaster(new THREE.Vector3(SEAT.x, 5, SEAT.z - .05), new THREE.Vector3(0, -1, 0)); bean.updateMatrixWorld(); const hit = rc.intersectObject(bean)[0];
  if (hit) rb.position.y = hit.point.y + .26 * .7 * .95 * .45; rb.position.z = SEAT.z - .05;
  /* せなかが当たる所も、表面に合わせる */
  const bk = new THREE.Vector3(0, .5, 0); spine.localToWorld(bk); const rc2 = new THREE.Raycaster(new THREE.Vector3(bk.x, 5, bk.z), new THREE.Vector3(0, -1, 0)); const h2 = rc2.intersectObject(bean)[0];
  }
/* せもたれ：ロボットのせなかがのる所。せなかの形にへこませて、暗くする */
{ const dir = new THREE.Vector3(-Math.sin(.55), 0, -Math.cos(.55));
  const hip = rb.position.clone();
  const br = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 72), fabM.clone()); br.castShadow = br.receiveShadow = true;
  br.scale.set(.92, .8, .5); br.position.copy(hip).addScaledVector(dir, .85); br.position.y = hip.y + .35; br.rotation.y = .55; br.rotation.x = -.18; sc.add(br);
  br.updateMatrixWorld();
  const g = br.geometry, pa = g.attributes.position, v = new THREE.Vector3(), col = new Float32Array(pa.count * 3).fill(1);
  const c = new THREE.Vector3(0, .62, 0); spine.updateMatrixWorld(); spine.localToWorld(c); /* せなかの中心 */
  const inv = br.matrixWorld.clone().invert();
  for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(br.matrixWorld); const d2 = v.distanceToSquared(c); const f = Math.exp(-d2 / .32);
    v.addScaledVector(dir, f * .3); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 1 - .45 * Math.exp(-d2 / .16); v.applyMatrix4(inv); pa.setXYZ(i, v.x, v.y, v.z); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); br.material.vertexColors = true; pa.needsUpdate = true; g.computeVertexNormals(); }
/* すわっている所の、やわらかい影 */
const ao = add(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: ctex(256, 256, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.6, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); }), transparent: true, depthWrite: false }), SEAT.x, 1.0, SEAT.z);
ao.rotation.x = -Math.PI / 2; ao.visible = false; ao.castShadow = false; ao.receiveShadow = false;
const zs = []; for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(64, 64, (x) => { x.fillStyle = '#ffd2a6'; x.font = 'bold 50px sans-serif'; x.fillText('z', 16, 50); }), transparent: true, depthWrite: false })); s.scale.setScalar(.22 + i * .07); sc.add(s); zs.push(s); }
/* ノートパソコン（低いサイドテーブルの上） */
const tbl = new THREE.Group(); tbl.position.set(1.95, 0, 1.0); tbl.rotation.y = -.85; sc.add(tbl);
const wood = M(0x8a5a36, { roughness: .45 });
add(new THREE.CylinderGeometry(.72, .72, .06, 48), wood, 0, .62, 0, tbl); add(new THREE.CylinderGeometry(.05, .07, .6, 16), M(0x1d1d20, { metalness: .6, roughness: .4 }), 0, .31, 0, tbl); add(new THREE.CylinderGeometry(.35, .35, .03, 32), M(0x1d1d20, { metalness: .6, roughness: .4 }), 0, .015, 0, tbl);
const alu = new THREE.MeshPhysicalMaterial({ color: 0xc8cbd2, metalness: .85, roughness: .32, clearcoat: .3 });
const lap = new THREE.Group(); lap.position.set(0, .655, .05); tbl.add(lap);
Bx(.96, .028, .66, alu, 0, .014, 0, lap);
const keys = ctex(512, 256, (x, w, h) => { x.fillStyle = '#16171a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b2c31'; for (let r2 = 0; r2 < 5; r2++) for (let c = 0; c < 14; c++) { x.fillRect(10 + c * 35.5, 12 + r2 * 46, 31, 40); } x.fillRect(120, 12 + 5 * 46 - 2, 270, 0); });
const kb = add(new THREE.PlaneGeometry(.82, .3), new THREE.MeshStandardMaterial({ map: keys, roughness: .6 }), 0, .0285, -.1, lap); kb.rotation.x = -Math.PI / 2;
const tp = add(new THREE.PlaneGeometry(.34, .2), new THREE.MeshStandardMaterial({ color: 0xb4b8c0, metalness: .7, roughness: .25 }), 0, .0285, .18, lap); tp.rotation.x = -Math.PI / 2;
const lid = new THREE.Group(); lid.position.set(0, .028, -.33); lid.rotation.x = -.32; lap.add(lid);
Bx(.96, .62, .018, alu, 0, .31, -.009, lid);
Bx(.94, .6, .004, M(0x0a0a0c, { roughness: .2 }), 0, .31, .002, lid);
const ui = document.createElement('canvas'); ui.width = 640; ui.height = 400; const uix = ui.getContext('2d'); const uiT = new THREE.CanvasTexture(ui); uiT.colorSpace = THREE.SRGBColorSpace;
const scr = add(new THREE.PlaneGeometry(.88, .55), new THREE.MeshBasicMaterial({ map: uiT, toneMapped: false }), 0, .315, .006, lid); scr.castShadow = false;
add(new THREE.CylinderGeometry(.015, .015, .9, 12), alu, 0, .03, -.33, lap).rotation.z = Math.PI / 2;
const mug = add(new THREE.CylinderGeometry(.08, .07, .16, 24), M(0xf4efe8, { roughness: .4 }), .5, .73, .25, tbl);
const scrLight = new THREE.PointLight(0x9fc0ff, 0, 3.5); scrLight.position.set(0, .45, .35); lid.add(scrLight);
function drawUI(t) {
  const x = uix, w = 640, h = 400; x.fillStyle = '#0f1424'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#171e33'; x.fillRect(0, 0, w, 44); x.fillStyle = '#ff7a12'; x.beginPath(); x.arc(26, 22, 8, 0, 7); x.fill(); x.fillStyle = '#e8ecf6'; x.font = 'bold 20px sans-serif'; x.fillText('自動投稿　ダッシュボード', 46, 29);
  const off = (t * 26) % 92;
  for (let i = -1; i < 5; i++) { const y = 60 + i * 92 - off + 92; x.fillStyle = '#1b2440'; x.fillRect(22, y, 400, 78); x.fillStyle = '#ff7a12'; x.fillRect(36, y + 14, 60, 8); x.fillStyle = 'rgba(232,236,246,.7)'; x.fillRect(36, y + 32, 300, 7); x.fillRect(36, y + 48, 220, 7); x.fillStyle = '#5de08a'; x.font = 'bold 15px sans-serif'; x.fillText('✓ 投稿済み', 330, y + 66); }
  x.fillStyle = '#171e33'; x.fillRect(440, 60, 178, 320); x.fillStyle = '#e8ecf6'; x.font = 'bold 16px sans-serif'; x.fillText('今週の表示数', 456, 88);
  x.strokeStyle = '#ff7a12'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i < 8; i++) { const px = 456 + i * 21, py = 200 - (i * i * 1.8 + Math.sin(t + i) * 4); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
  x.fillStyle = '#ffffff'; x.font = 'bold 34px sans-serif'; x.fillText('+18%', 456, 260); const p = (t * .25) % 1; x.fillStyle = '#2a3354'; x.fillRect(456, 320, 146, 10); x.fillStyle = '#ff7a12'; x.fillRect(456, 320, 146 * p, 10);
  x.fillStyle = 'rgba(232,236,246,.6)'; x.font = '13px sans-serif'; x.fillText('次の投稿を準備中…', 456, 352); uiT.needsUpdate = true;
}
/* 光 */
const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 1); sc.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: .5, far: 30 }); sun.shadow.radius = 4; sc.add(sun);
const lamp = new THREE.PointLight(0xffa860, 0, 6, 1.6); lamp.position.set(-2.4, 2.4, 1.6); lamp.castShadow = true; sc.add(lamp);
const fill = new THREE.DirectionalLight(0xffffff, .25); fill.position.set(4, 3, 6); sc.add(fill);
/* ほこり（光の中を舞う） */
const N = 160, dp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { dp[i * 3] = -4 + Math.random() * 3.6; dp[i * 3 + 1] = .3 + Math.random() * 3.6; dp[i * 3 + 2] = -2.4 + Math.random() * 3.6; }
const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffffff, size: .025, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); sc.add(dust);
function apply(k) {
  const s = TS[k]; TIME = k;
  wallM.color.set(s.wall);
  hemi.color.set(s.hemi[0]); hemi.groundColor.set(s.hemi[1]); hemi.intensity = s.hemi[2];
  sun.color.set(s.sun); sun.intensity = s.sunI; sun.position.set(...s.sunPos); sun.target.position.set(.5, 0, .5); sc.add(sun.target);
  winGlass.material.color.set(s.win); beam.material.color.set(s.sun); beam.material.opacity = s.beamA; dust.material.color.set(s.sun); dust.material.opacity = k === 'night' ? .15 : .55;
  lamp.intensity = s.lamp * 9; scrLight.intensity = s.scr * 2.2; fill.intensity = k === 'night' ? .12 : .3;
  art.classList.toggle('nxsleep', k === 'night');
  const d = new Date(), hh = d.getHours(), mm = ('0' + d.getMinutes()).slice(-2); stBase = '<i></i>' + (window.ROOM_TIME ? s.label : (hh < 12 ? 'AM ' + hh : 'PM ' + (hh - 12 || 12)) + ':' + mm) + '　'; stEl.innerHTML = stBase + s.st + (k === 'night' ? '<small>ロボットを押すと起きます</small>' : '');
}
let stBase = '', wake = 0, wakeUntil = 0, woke = false;
const WAKE = ['わっ、起きた！ 作業はちゃんと終わってるよ。', 'ん…？ 投稿の準備はできてるよ。', 'おはよう…じゃなくて、まだ夜だよ。'];
art.addEventListener('click', () => { if (TIME !== 'night') return; if (!woke) { woke = true; stEl.innerHTML = stBase + WAKE[(Math.random() * WAKE.length) | 0]; } wakeUntil = now() + 6000; if (reduce || window.ROOM_CLOCK != null) { L(); setTimeout(L, 6100); } });
apply(TIME); window.setRoomTime = apply;
function size() { r.setSize(box.clientWidth, box.clientHeight, false); cam.aspect = box.clientWidth / box.clientHeight; cam.updateProjectionMatrix(); } addEventListener('resize', size);
const now = () => window.ROOM_CLOCK != null ? window.ROOM_CLOCK : performance.now(); const t0 = now();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let mx = 0, my = 0, cx = 0, cy = 0; addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
function L() {
  const t = (now() - t0) / 1000; cx += (mx - cx) * .07; cy += (my - cy) * .07;
  const a = .6 + cx * .14; cam.position.set(Math.sin(a) * 9.4, 3.2 - cy * .6, Math.cos(a) * 9.4); cam.lookAt(.5, 1.38, .3);
  const night = TIME === 'night', up = night && now() < wakeUntil;
  if (woke && night && !up && wake < .05) { woke = false; apply(TIME); }
  wake += ((up ? 1 : 0) - wake) * (reduce ? 1 : up ? .14 : .04); if (!night) wake = 0;
  const ow = night ? wake : 1, op = ow > .45; eyes.forEach(e => { e.rotation.z = op ? 0 : Math.PI; e.scale.y = op ? (up && Math.sin(t * 9) > .97 ? .15 : 1) : .55; });
  const br = Math.sin(t * (TIME === 'night' ? 1.8 : 2.6)); torsoRef.scale.y = 1 + br * .015; head.position.y = 1.1 + br * .012 + wake * (1 - wake) * .22;
  const zr = night ? .32 + Math.sin(t * .7) * .03 : .2 + Math.sin(t * .9) * .03, xr = night ? .3 : .12, yr = night ? 0 : -.2 + cx * .9 + Math.sin(t * .5) * .05;
  const ay = -.2 + cx * .9 + Math.sin(t * 1.3) * .06; head.rotation.z = zr + (.12 - zr) * wake; head.rotation.x = xr + (.06 - xr) * wake; head.rotation.y = yr + (ay - yr) * wake;
  ant.material.emissiveIntensity = 1 + Math.sin(t * 3) * .4;
  zs.forEach((s, i) => { const p = ((t * .28 + i / 3) % 1); s.visible = night && wake < .9; s.position.set(.55 + p * .6, 2.55 + p * 1.1, .4); s.material.opacity = Math.sin(p * Math.PI) * .9 * (1 - wake); });
  const pa = dust.geometry.attributes.position; for (let i = 0; i < N; i++) { pa.array[i * 3 + 1] += Math.sin(t + i) * .0008; pa.array[i * 3] += .0006; if (pa.array[i * 3] > -.4) pa.array[i * 3] = -4; } pa.needsUpdate = true;
  if (Math.floor(t * 20) !== L.f) { L.f = Math.floor(t * 20); drawUI(t); }
  r.render(sc, cam); if (window.ROOM_CLOCK == null && !reduce) requestAnimationFrame(L);
}
window.roomFrame = L; L();
}
