/* NEXORA：パソコンの目次。カードにマウスをのせると、立体的に傾いて光が当たる（C案） */
(function () {
  try {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var st = document.createElement('style');
    st.textContent = '.pcR .it{position:relative;overflow:hidden;transition:transform 400ms cubic-bezier(0.23,1,0.32,1),box-shadow 400ms cubic-bezier(0.23,1,0.32,1)}' +
      '.pcR .it .nxgl{position:absolute;inset:0;pointer-events:none;background:radial-gradient(240px circle at var(--gx,50%) var(--gy,50%),rgba(255,180,110,.26),transparent 60%);opacity:0;transition:opacity 300ms ease}' +
      '.pcR .it:hover .nxgl{opacity:1}.pcR .it:hover{box-shadow:0 24px 50px rgba(0,0,0,.55),0 0 0 1px rgba(255,122,18,.5)}';
    document.head.appendChild(st);
    function on() {
      [].forEach.call(document.querySelectorAll('.pcR .it'), function (c) {
        if (c.__tilt) return; c.__tilt = 1; var gl = document.createElement('i'); gl.className = 'nxgl'; c.appendChild(gl);
        c.addEventListener('mousemove', function (e) {
          if (c.style.opacity && +c.style.opacity < 1) return;
          var b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
          c.style.transform = 'perspective(800px) rotateY(' + ((x - .5) * 14).toFixed(1) + 'deg) rotateX(' + ((.5 - y) * 10).toFixed(1) + 'deg) translateZ(12px)';
          c.style.setProperty('--gx', (x * 100).toFixed(0) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
        });
        c.addEventListener('mouseleave', function () { c.style.transform = ''; });
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', on); else on();
    addEventListener('load', on); setTimeout(on, 1500);
  } catch (e) {}
})();
