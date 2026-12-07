/* NEXORA 動く見た目（A：ロボットが主役）
   スクロールすると、上のロボットが回りながら近づき、カードが下から起き上がって出てくる。
   出てきたカードのふちが一瞬オレンジに光る（後ろの大きな光は見にくいのでやめた）。動きを減らす設定の人には何もしない。全ページ共通。 */
(function () {
  try {
    if (window.__nxMove) return; window.__nxMove = 1;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var SEL = '.sec,.card,.it,.next,.prog,.goal,.fin,.help,.col1,.can,.row-ok,.row-now,.row-lock,.row-done,.lk,.pcard,.sk';
    var st = document.createElement('style');
    st.textContent =
      '.hero:has(>img){perspective:900px}' +
      '.hero>img{transform-origin:50% 60%;will-change:translate,rotate,scale}' +
      '.nxm-glow{position:fixed;inset:0;pointer-events:none;z-index:-1;background:radial-gradient(120% 70% at 50% var(--gy,10%),rgba(255,122,18,var(--ga,0)),transparent 60%)}' +
      '@keyframes nxmEdge{0%{box-shadow:0 0 0 1px rgba(255,122,18,.9),0 0 22px rgba(255,122,18,.55)}100%{box-shadow:0 0 0 1px rgba(255,122,18,0),0 0 0 rgba(255,122,18,0)}}.nxm-lit{animation:nxmEdge 1.1s ease-out}' +
      '.nxm-c{transform-origin:50% 100%;will-change:transform,opacity;transition:opacity .25s linear!important}';
    document.head.appendChild(st);

    var glow, hero, cards = [], ticking = false;
    function absTop(el) { var t = 0; while (el) { t += el.offsetTop || 0; el = el.offsetParent; } return t; }
    function inner(el) { // カードの中のカードは動かさない（二重に回らないように）
      var p = el.parentElement;
      while (p) { if (p.classList && p.classList.contains('nxm-c')) return true; p = p.parentElement; }
      return false;
    }
    function collect() {
      [].forEach.call(document.querySelectorAll(SEL), function (c) {
        if (c.classList.contains('nxm-c') || c.closest('.pcL') || inner(c)) return;
        if (getComputedStyle(c).position === 'fixed') return;
        c.classList.add('nxm-c'); cards.push(c);
      });
    }
    function frame() {
      ticking = false;
      var y = window.scrollY || 0, H = window.innerHeight;
      if (hero) {
        var p = Math.min(1, y / 400);
        hero.style.translate = '0 ' + (p * 60).toFixed(1) + 'px';
        hero.style.scale = (1 + p * 0.35).toFixed(3);
        hero.style.rotate = 'y ' + (p * 35).toFixed(1) + 'deg';
        hero.style.filter = 'brightness(' + (1 + p * 0.3).toFixed(2) + ') saturate(' + (1 + p * 0.5).toFixed(2) + ')';
      }
      if (glow) {
        glow.style.setProperty('--ga', Math.min(0.45, y / 900).toFixed(3));
        glow.style.setProperty('--gy', (10 + Math.min(70, y / 15)).toFixed(1) + '%');
      }
      var maxY = document.documentElement.scrollHeight - H, endq = maxY > 0 ? Math.max(0, Math.min(1, (y - (maxY - H * 0.5)) / (H * 0.5))) : 1; // ページの最後は、下のカードもちゃんと出す
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        if (!c.offsetParent && getComputedStyle(c).position !== 'fixed') continue; // 閉じている・見えていない
        var t = absTop(c) - y, h = c.offsetHeight, big = h > H * 0.5;
        var q = Math.max(0, Math.min(1, (H - t) / (H * 0.45)));
        if (t < H) q = Math.max(q, endq);
        if (q >= 1) { if (c.style.transform) { c.classList.remove('nxm-lit'); void c.offsetWidth; c.classList.add('nxm-lit'); c.style.transform = ''; c.style.opacity = ''; } continue; }
        c.style.opacity = (0.15 + q * 0.85).toFixed(3);
        c.style.transform = 'perspective(900px) rotateX(' + ((1 - q) * (big ? 18 : 55)).toFixed(1) + 'deg) translateY(' + ((1 - q) * 60).toFixed(0) + 'px) scale(' + (0.9 + q * 0.1).toFixed(3) + ')';
      }
    }
    function kick() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    function go() {
      
      hero = document.querySelector('.hero>img');
      if (hero && hero.closest('.pcL') && window.innerWidth >= 900) hero = null; // パソコンの目次の左（止まっている所）は回さない
      collect(); frame();
      addEventListener('scroll', kick, { passive: true });
      addEventListener('resize', kick);
      // 一覧があとから作られるページ・タップで開く所にも対応
      new MutationObserver(function () { collect(); kick(); }).observe(document.body, { childList: true, subtree: true });
      document.addEventListener('toggle', kick, true);
      document.addEventListener('click', function () { setTimeout(kick, 60); }, true);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  } catch (e) {}
})();
