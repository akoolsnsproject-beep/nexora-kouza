/* NEXORA：パソコンで開いた目次の入り口。スクロールでロボットの中へ入っていく（A案） */
(function () {
  try {
    if (!document.querySelector('.pcw') || innerWidth < 900 || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    var S = 'x', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var E = 'cubic-bezier(0.23,1,0.32,1)';
    var css =
      '.nxi{position:relative;height:230vh;background:#0c0b0d}.nxi .pin{position:sticky;top:0;height:100vh;overflow:hidden;container-type:inline-size}' +
      '.nxi .art{position:absolute;top:50%;right:5%;width:min(46cqw,80vh,720px);aspect-ratio:900/760;transform:translateY(-50%);transform-origin:52% 22%;will-change:transform}' +
      '.nxi .art img{position:absolute;inset:0;width:100%;height:100%;display:block}' +
      '.nxi .txt{position:absolute;left:6%;top:50%;transform:translateY(-50%);width:calc(100% - 6% - 5% - 5% - min(46cqw,80vh,720px));will-change:transform,opacity}' +
      '.nxi .k{font-size:13px;letter-spacing:.22em;color:#ff9a3c;font-weight:800}' +
      '.nxi h1{margin:14px 0 18px;line-height:1.08;font-weight:900;color:#f4f1ee;letter-spacing:-.01em}.nxi h1 em{font-style:normal;color:#ff7a12}' +
      '.nxi p{margin:0 0 28px;color:#a9a3a0;font-size:16px;line-height:1.8}' +
      '.nxi .go{display:inline-flex;align-items:center;gap:10px;background:#ff7a12;color:#140c06;font-weight:900;font-size:16px;border-radius:12px;padding:15px 26px;text-decoration:none;transition:transform 160ms ' + E + ',background-color 160ms ease}.nxi .go:hover{background:#ff8b30}.nxi .go:active{transform:scale(.97)}' +
      '.nxi .veil{position:absolute;inset:0;background:#0c0b0d;opacity:0;pointer-events:none}' +
      '.nxi .hint{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:10px;color:#e3ddd8;font-size:15px;font-weight:700;letter-spacing:.06em}' +
      '@keyframes nxiDrop{0%{transform:translateY(-10px);opacity:0}30%{opacity:1}100%{transform:translateY(38px);opacity:0}}' +
      '@keyframes nxiSpin{to{transform:rotate(360deg)}}@keyframes nxiWheel{0%{transform:translateY(0);opacity:1}100%{transform:translateY(12px);opacity:0}}' +
      '@keyframes nxiUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}';
    if (S === 'x') css += '.nxi h1{font-size:clamp(34px,4.6cqw,64px)}.nxi p{font-size:clamp(13px,1.2cqw,16px)}.nxi .go{font-size:clamp(14px,1.15cqw,16px);padding:clamp(11px,1cqw,15px) clamp(18px,1.8cqw,26px)}.nxi .art{border-radius:28px;overflow:hidden;box-shadow:0 40px 90px rgba(0,0,0,.55)}' +
      '.nxi .hint .ln{position:relative;width:1px;height:48px;background:rgba(255,255,255,.18);overflow:hidden}.nxi .hint .ln i{position:absolute;left:-2px;top:0;width:5px;height:12px;border-radius:3px;background:#ff7a12;animation:nxiDrop 1.6s cubic-bezier(.77,0,.175,1) infinite}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var w = function (t, d) { return S === 'z' ? '<span class="w" style="animation-delay:' + d + 'ms">' + t + '</span>' : t; };
    var hint = S === 'x' ? '<span>スクロールして、講座の中へ</span><span class="ln"><i></i></span>'
      : S === 'y' ? '<span>下へスクロール</span><span class="ring"><svg viewBox="0 0 104 104"><defs><path id="nxic" d="M52 52 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0"/></defs><text font-size="11" font-weight="800" letter-spacing="3" fill="#cfc8c3"><textPath href="#nxic">SCROLL ・ スクロール ・ SCROLL ・ スクロール ・</textPath></text></svg><b>↓</b></span>'
      : '<span class="ms"><i></i></span><span>マウスのホイールを下へ。講座の中へ入れます</span><span class="bar"><i id="nxibar"></i></span>';
    var sec = document.createElement('section'); sec.className = 'nxi'; sec.setAttribute('aria-label', '講座の入り口');
    sec.innerHTML = '<div class="pin">' + (S === 'y' ? '<div class="bw" aria-hidden="true">NEXORA</div>' : '') +
      '<div class="txt"><div class="k">' + w('NEXORA ・ PRO', 0) + '</div><h1>' + w('Claude', 80) + '<br>' + w('<em>自動化</em>講座', 160) + '</h1><p>' + w('Claude Code で、SNS・動画・AIアシスタントを<br>自動にする15のレッスン', 260) + '</p>' + w('<a class="go" href="#" id="nxigo">▶ STEP0 から始める</a>', 340) + '</div>' +
      '<div class="art"><img src="../img/s1.jpg" alt="" data-eyes="xMidYMid meet"></div><div class="hint">' + hint + '</div><div class="veil"></div></div>';
    var pcw = document.querySelector('.pcw'); pcw.parentNode.insertBefore(sec, pcw);
    document.getElementById('nxigo').addEventListener('click', function (e) { var d = document.getElementById('dgo'); if (d && d.href && !/#$/.test(d.getAttribute('href'))) { e.preventDefault(); location.href = d.href; } else { e.preventDefault(); pcw.scrollIntoView({ behavior: 'smooth' }); } });
    var art = sec.querySelector('.art'), txt = sec.querySelector('.txt'), veil = sec.querySelector('.veil'), hn = sec.querySelector('.hint'), bw = sec.querySelector('.bw'), bar = document.getElementById('nxibar');
    function f() {
      var r = sec.getBoundingClientRect(), span = sec.offsetHeight - innerHeight, p = Math.max(0, Math.min(1, -r.top / span));
      if (reduce) p = 0;
      var e = 1 - Math.pow(1 - p, 2);
      var dx = (art.parentNode.clientWidth / 2 - (art.offsetLeft + art.offsetWidth * .52)) * e;
      art.style.transform = 'translateY(-50%) translateX(' + dx.toFixed(1) + 'px) scale(' + (1 + e * 1.7).toFixed(3) + ')';
      txt.style.opacity = Math.max(0, 1 - p * 3).toFixed(3); txt.style.transform = 'translateY(calc(-50% - ' + (p * 80).toFixed(0) + 'px))';
      veil.style.opacity = Math.max(0, (p - .55) / .45).toFixed(3);
      hn.style.opacity = Math.max(0, 1 - p * 6).toFixed(3);
      if (bw) bw.style.transform = 'translateX(' + (-p * 30).toFixed(1) + 'vw)';
      if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
    }
    addEventListener('scroll', function () { requestAnimationFrame(f); }, { passive: true }); addEventListener('resize', f); f();
    window.nxIntroF = f; if (window.nxEyesScan) nxEyesScan();
  } catch (e) {}
})();
