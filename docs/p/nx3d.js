/* NEXORA：パソコンの入り口（動きはひかえめ。ロボットは正面のまま）。枠なしのロボットと、オレンジの光の輪・粒を、ひとつの3Dの中でいっしょに動かす（B＋C案） */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
(function () {
  const art = document.querySelector('.nxi .art'); if (!art) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = document.createElement('style');
  css.textContent = '.nxi .art{border-radius:0!important;overflow:visible!important;box-shadow:none!important;border:0!important;background:none!important}' +
    '.nxi .art>img,.nxi .art>svg{display:none!important}.nxi .art canvas{position:absolute;left:-45%;top:-40%;width:190%;height:180%;pointer-events:none}';
  document.head.appendChild(css);
  const src = new Image(); src.src = '../img/robot_cut.png';
  src.onload = function () {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio)); art.appendChild(r.domElement);
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, .1, 100); cam.position.set(0, 0, 11);
    function size() { const w = art.clientWidth * 1.9, h = art.clientHeight * 1.8; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    size(); addEventListener('resize', size);
    const g = new THREE.Group(); sc.add(g);
    /* ロボット（切りぬき）＋目：毎回キャンバスに描く */
    const T = 512, cv = document.createElement('canvas'); cv.width = cv.height = T; const x = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const rob = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    rob.position.z = .2; g.add(rob);
    const K = T / 400; /* 切りぬき画像（400px）→ キャンバス */
    function face(dx, dy, nr) {
      x.clearRect(0, 0, T, T); x.drawImage(src, 0, 0, T, T);
      x.save(); x.translate(202 * K, 152 * K); x.rotate(-9 * Math.PI / 180);
      x.fillStyle = '#0d0d10'; x.beginPath(); x.ellipse(dx * .25 * K, dy * .25 * K, 96 * K, 57 * K, 0, 0, Math.PI * 2); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 7 * K; x.lineCap = 'round'; x.beginPath(); x.ellipse(dx * .25 * K - 6 * K, dy * .25 * K - 4 * K, 78 * K, 40 * K, 0, Math.PI * 1.12, Math.PI * 1.55); x.stroke();
      x.restore();
      x.save(); x.translate((202 + dx) * K, (152 + dy) * K); x.rotate(-9 * Math.PI / 180);
      x.shadowColor = '#ff7a12'; x.shadowBlur = 18 * K; x.strokeStyle = '#ff8a1e'; x.fillStyle = '#ff8a1e'; x.lineWidth = 11 * K; x.lineCap = 'round';
      [[-45, 0], [43, -2]].forEach(function (e) {
        x.globalAlpha = 1 - nr; x.beginPath(); x.moveTo((e[0] - 22) * K, (e[1] + 8) * K); x.quadraticCurveTo(e[0] * K, (e[1] - 22) * K, (e[0] + 22) * K, (e[1] + 6) * K); x.stroke();
        x.globalAlpha = nr; x.beginPath(); x.arc(e[0] * K, (e[1] - 2) * K, 13 * K, 0, Math.PI * 2); x.fill();
      });
      x.globalAlpha = 1; x.beginPath(); x.moveTo(-24 * K, 38 * K); x.quadraticCurveTo(2 * K, 54 * K, 30 * K, 32 * K); x.stroke();
      x.restore(); tex.needsUpdate = true;
    }
    /* 光の輪と粒 */
    const ring = (rad, tube, op) => new THREE.Mesh(new THREE.TorusGeometry(rad, tube, 16, 200), new THREE.MeshBasicMaterial({ color: 0xff8a1e, transparent: true, opacity: op }));
    const R = [ring(2.6, .018, .7), ring(3.1, .011, .4), ring(3.6, .008, .22)];
    R[0].rotation.set(1.25, .35, 0); R[1].rotation.set(1.05, -.5, .4); R[2].rotation.set(1.4, .2, -.6); R.forEach(m => g.add(m));
    const N = 220, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, d = 1.9 + Math.random() * 2.6, y = (Math.random() - .5) * 3.4; pos[i * 3] = Math.cos(a) * d; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(a) * d; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffb36b, size: .035, transparent: true, opacity: .5, depthWrite: false })); g.add(pts);
    /* 輪がロボットの前と後ろを通るように、前半分だけもう一度描く */
    R.forEach(m => { m.renderOrder = 0; }); rob.renderOrder = 1;
    const front = R.map(m => { const f = m.clone(); f.material = m.material.clone(); f.renderOrder = 2; f.material.depthTest = true; return f; });
    rob.material.depthWrite = true; rob.material.alphaTest = .5; front.forEach(f => g.add(f)); R.forEach(m => { m.visible = false; });
    let mx = 0, my = 0, cx = 0, cy = 0, ex = 0, ey = 0, tx = 0, ty = 0, near = 0, nr = 0, last = '';
    addEventListener('mousemove', function (e) {
      const b = art.getBoundingClientRect(); mx = Math.max(-1, Math.min(1, (e.clientX - (b.left + b.width / 2)) / (innerWidth * .5))); my = Math.max(-1, Math.min(1, (e.clientY - (b.top + b.height * .4)) / (innerHeight * .5)));
      const hx = b.left + b.width * .5, hy = b.top + b.height * .22, dx = e.clientX - hx, dy = e.clientY - hy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 400);
      tx = dx / d * 22 * k; ty = dy / d * 14 * k; near = d < b.width * .28 ? 1 : 0;
    }, { passive: true });
    const t0 = performance.now();
    function loop() {
      const t = (performance.now() - t0) / 1000;
      cx += (mx - cx) * .04; cy += (my - cy) * .04; ex += (tx - ex) * .15; ey += (ty - ey) * .15; nr += (near - nr) * .14;
      g.rotation.y = cx * .18; g.rotation.x = cy * .1; g.position.y = Math.sin(t * .9) * .05;
      /* ロボットはゆがまないよう、いつも正面を向けて、少しだけ横にずらす */
      rob.rotation.y = -g.rotation.y; rob.rotation.x = -g.rotation.x; rob.position.x = cx * .12; rob.position.y = -cy * .06;
      front[0].rotation.z = t * .07; front[1].rotation.z = -t * .05; front[2].rotation.z = t * .035; pts.rotation.y = t * .015;
      const key = ex.toFixed(1) + ey.toFixed(1) + nr.toFixed(2); if (key !== last) { face(ex, ey, nr); last = key; }
      r.render(sc, cam); if (!reduce) requestAnimationFrame(loop);
    }
    face(0, 0, 0); loop();
  };
})();
