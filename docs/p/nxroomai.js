/* NEXORA：パソコンの入り口の右側。AIで作ったロボットの部屋の動画が、見る人の時計で 朝・昼・夕方・夜 に切りかわる（2026-12-10） */
(function () {
  try {
    var art = document.querySelector('.nxi .art');
    if (!art) return;
    function slot(h) { return h >= 5 && h < 10 ? 'morning' : h >= 10 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'evening' : 'night'; }
    var TS = {
      morning: 'ロボ、今日の投稿を準備中。',
      day: 'ロボ、Threads に投稿中。',
      evening: 'ロボ、今日の数字を分析中。',
      night: 'ロボが寝ている間も、AIが動画を編集中。'
    };
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var css = document.createElement('style');
    css.textContent = '.nxi .art{border-radius:0!important;overflow:visible!important;box-shadow:none!important;border:0!important;background:none!important}.nxi .art>img,.nxi .art>svg{display:none!important}' +
      '.nxi .art .room{position:absolute;left:-46%;top:50%;width:168%;aspect-ratio:16/9;transform:translateY(-50%);pointer-events:none;' +
      '-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 34%,#000 90%,transparent 100%),linear-gradient(180deg,transparent 0,#000 14%,#000 86%,transparent 100%);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent 0,#000 34%,#000 90%,transparent 100%),linear-gradient(180deg,transparent 0,#000 14%,#000 86%,transparent 100%);mask-composite:intersect}' +
      '.nxi .art .room img,.nxi .art .room video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}' +
      '.nxi .art .room video{opacity:0;transition:opacity .8s ease}.nxi .art .room video.on{opacity:1}' +
      '.nxi .nxst{display:inline-flex;align-items:center;gap:8px;margin:0 0 12px;font-size:13px;color:#cfc8c3;letter-spacing:.04em}.nxi .nxst i{width:7px;height:7px;border-radius:50%;background:#5de08a;box-shadow:0 0 8px #5de08a}';
    document.head.appendChild(css);
    var box = document.createElement('div'); box.className = 'room'; art.appendChild(box);
    var kk = document.querySelector('.nxi .txt .k'), stEl = document.createElement('div'); stEl.className = 'nxst';
    if (kk) kk.parentNode.insertBefore(stEl, kk);
    var cur = '';
    function show(k) {
      if (k === cur) return; cur = k;
      var src = '../img/hero/' + k;
      box.innerHTML = '<img src="' + src + '.jpg" alt="">' + (reduce ? '' : '<video src="' + src + '.mp4" muted loop playsinline autoplay preload="auto"></video>');
      var v = box.querySelector('video');
      if (v) { v.addEventListener('playing', function () { v.classList.add('on'); }); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    }
    function tick() {
      var d = new Date(), h = d.getHours(), k = window.ROOM_TIME || slot(h);
      show(k);
      var lab = (h < 12 ? 'AM ' + h : 'PM ' + (h - 12 || 12)) + ':' + ('0' + d.getMinutes()).slice(-2);
      stEl.innerHTML = '<i></i>' + lab + '　' + TS[k];
    }
    tick(); setInterval(tick, 30000);
    window.setRoomTime = function (k) { window.ROOM_TIME = k; tick(); };
  } catch (e) {}
})();
