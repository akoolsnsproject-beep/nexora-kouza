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
      '@keyframes nxiUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
      '@keyframes nxiShine{from{background-position:0% 50%}to{background-position:200% 50%}}' +
      '.nxi h1{background:linear-gradient(100deg,#f4f1ee 0%,#f4f1ee 30%,#ff7a12 45%,#ffd2a6 50%,#ff7a12 55%,#f4f1ee 70%,#f4f1ee 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:nxiShine 4s linear infinite}.nxi h1 em{color:inherit}' +
      '.nxi .pin{background:radial-gradient(60% 70% at 75% 45%,rgba(255,122,18,.10),transparent 70%)}' +
      '@media (prefers-reduced-motion:reduce){.nxi h1{animation:none}}';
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
    var M = 'b', mid = document.createElement('div');
    mid.style.cssText = 'position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font-weight:900;color:#f4f1ee;font-size:clamp(40px,6cqw,84px);letter-spacing:-.01em;opacity:0;pointer-events:none';
    mid.innerHTML = '<div style="line-height:1.25">あなたの毎日に、<br><span style="color:#ff7a12">もうひとりの相棒</span>を。</div><div style="margin-top:18px;font-size:clamp(13px,1.2cqw,17px);font-weight:700;letter-spacing:.24em;color:#a9a3a0">BUILD YOUR AI PARTNER</div>'; if (M === 'b') art.parentNode.appendChild(mid);
    function f() {
      var r = sec.getBoundingClientRect(), span = sec.offsetHeight - innerHeight, p = Math.max(0, Math.min(1, -r.top / span));
      if (reduce) p = 0;
      var e = 1 - Math.pow(1 - p, 3), W = art.parentNode.clientWidth;
      if (M === 'a') { /* ふわっと奥へ */
        art.style.transform = 'translateY(calc(-50% - ' + (e * 70).toFixed(1) + 'px)) scale(' + (1 - e * .18).toFixed(3) + ')';
        art.style.opacity = Math.max(0, 1 - p * 1.6).toFixed(3); art.style.filter = 'blur(' + (p * 8).toFixed(1) + 'px)';
        txt.style.opacity = Math.max(0, 1 - p * 2.2).toFixed(3); txt.style.transform = 'translateY(calc(-50% - ' + (e * 110).toFixed(0) + 'px))';
      } else if (M === 'b') { /* 左右に開く */
        art.style.transform = 'translateY(-50%) translateX(' + (e * W * .55).toFixed(1) + 'px) rotate(' + (e * 6).toFixed(2) + 'deg)';
        art.style.opacity = Math.max(0, 1 - p * 1.4).toFixed(3);
        txt.style.opacity = Math.max(0, 1 - p * 1.8).toFixed(3); txt.style.transform = 'translateY(-50%) translateX(' + (-e * W * .35).toFixed(1) + 'px)';
        var m = Math.max(0, Math.min(1, (p - .25) / .3)) * Math.max(0, Math.min(1, (1 - p) / .25));
        mid.style.opacity = m.toFixed(3); mid.style.transform = 'translateY(-50%) scale(' + (.96 + m * .04).toFixed(3) + ')';
      } else { /* 丸く切り抜いて閉じる */
        var c = Math.max(0, 1 - e * 1.05) * 75;
        art.style.clipPath = 'circle(' + c.toFixed(2) + '% at 53% 22%)'; art.style.transform = 'translateY(-50%) scale(' + (1 + e * .12).toFixed(3) + ')';
        txt.style.opacity = Math.max(0, 1 - p * 2.4).toFixed(3); txt.style.transform = 'translateY(calc(-50% - ' + (e * 60).toFixed(0) + 'px))';
      }
      veil.style.opacity = Math.max(0, (p - .7) / .3).toFixed(3);
      hn.style.opacity = Math.max(0, 1 - p * 6).toFixed(3);
      if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
    }
    addEventListener('scroll', function () { requestAnimationFrame(f); }, { passive: true }); addEventListener('resize', f); f();
    window.nxIntroF = f; if (window.nxEyesScan) nxEyesScan();
  } catch (e) {}
})();
