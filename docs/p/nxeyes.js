/* NEXORA：パソコンだけ。ロボット（s1.jpg）の目がカーソルを追う。近づくと目がまんまる、顔も少し向く */
(function () {
  try {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var NS = 'http://www.w3.org/2000/svg', list = [];
    function attach(img, par) {
      if (img.__eyes) return; img.__eyes = 1;
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 900 760'); svg.setAttribute('preserveAspectRatio', par);
      svg.setAttribute('aria-hidden', 'true');
      svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
      var id = 'e' + list.length;
      svg.innerHTML =
        '<defs><filter id="' + id + 'g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
        '<clipPath id="' + id + 'v"><ellipse cx="482" cy="150" rx="98" ry="58" transform="rotate(-9 482 150)"/></clipPath></defs>' +
        '<g class="hd"><ellipse cx="482" cy="152" rx="96" ry="57" transform="rotate(-9 482 152)" fill="#0d0d10"/>' +
        '<path d="M388 118 Q470 92 560 96" stroke="rgba(255,255,255,.18)" stroke-width="7" fill="none" stroke-linecap="round" clip-path="url(#' + id + 'v)"/>' +
        '<g class="fc" clip-path="url(#' + id + 'v)" filter="url(#' + id + 'g)" stroke="#ff8a1e" stroke-width="11" fill="none" stroke-linecap="round">' +
        '<path class="ar" d="M415 163 Q437 135 460 158"/><path class="ar" d="M503 148 Q525 121 548 142"/>' +
        '<circle class="ro" cx="437" cy="152" r="13" fill="#ff8a1e" stroke="none" opacity="0"/><circle class="ro" cx="525" cy="138" r="13" fill="#ff8a1e" stroke="none" opacity="0"/>' +
        '<path d="M458 190 Q484 206 512 184"/></g></g>';
      img.parentNode.appendChild(svg);
      if (img.classList.contains('nx-float')) { svg.classList.add('nx-float'); try { svg.getAnimations()[0].currentTime = img.getAnimations()[0].currentTime; } catch (e) {} }
      list.push({ img: img, svg: svg, par: par, fc: svg.querySelector('.fc'), hd: svg.querySelector('.hd'), ar: svg.querySelectorAll('.ar'), ro: svg.querySelectorAll('.ro'), tx: 0, ty: 0, cx: 0, cy: 0, n: 0, nr: 0 });
    }
    function scan() {
      [].forEach.call(document.querySelectorAll('img[src*="s1.jpg"][data-eyes]'), function (i) { attach(i, i.getAttribute('data-eyes') || 'xMidYMid meet'); });
      var p = document.querySelector('.pcL .hero>img[src*="s1.jpg"]'); if (p && innerWidth >= 900) attach(p, 'xMidYMin slice');
    }
    var mx = -1, my = -1;
    addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    (function loop() {
      list.forEach(function (o) {
        var r = o.svg.getBoundingClientRect();
        if (r.width && mx >= 0) {
          var s = o.par.indexOf('slice') >= 0 ? Math.max(r.width / 900, r.height / 760) : Math.min(r.width / 900, r.height / 760);
          var ox = r.left + (r.width - 900 * s) / 2, oy = r.top + (o.par.indexOf('YMin') >= 0 ? 0 : (r.height - 760 * s) / 2);
          var ex = ox + 482 * s, ey = oy + 150 * s, dx = mx - ex, dy = my - ey, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 400);
          o.tx = dx / d * 22 * k; o.ty = dy / d * 14 * k; o.n = d < 140 * Math.max(1, s * 2) ? 1 : 0;
        }
        o.cx += (o.tx - o.cx) * .15; o.cy += (o.ty - o.cy) * .15; o.nr += (o.n - o.nr) * .14;
        o.fc.setAttribute('transform', 'translate(' + o.cx.toFixed(1) + ' ' + o.cy.toFixed(1) + ')');
        o.hd.setAttribute('transform', 'translate(' + (o.cx * .25).toFixed(1) + ' ' + (o.cy * .25).toFixed(1) + ')');
        [].forEach.call(o.ar, function (a) { a.setAttribute('opacity', (1 - o.nr).toFixed(2)); });
        [].forEach.call(o.ro, function (a) { a.setAttribute('opacity', o.nr.toFixed(2)); });
      });
      requestAnimationFrame(loop);
    })();
    window.nxEyesScan = scan;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
    addEventListener('load', scan);
  } catch (e) {}
})();
