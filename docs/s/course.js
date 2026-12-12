/* NEXORA講座（サブスク版・基本編のみ）：チェック・クリア・ロック・困った */
(function () {
  var LINE_URL = 'https://line.me/R/ti/p/%40982rpclz';
  var ORDER = ['s1','s2','s3','s4','s5'];
  var m = location.pathname.match(/step(\d)-(win|mac)\.html/);
  var ma = location.pathname.match(/\/a(\d)\.html/);
  var isRules = /\/rules\.html/.test(location.pathname);
  if (!m && !ma && !isRules) return;
  var id, os, LBL;
  if (m) { id = 's' + m[1]; os = m[2]; LBL = 'STEP' + m[1]; } else if (ma) { id = 'a' + ma[1]; os = ''; LBL = '応用' + ma[1]; } else { id = 'rules'; os = ''; LBL = 'ルール'; }
  var idx = ORDER.indexOf(id), prev = idx > 0 ? ORDER[idx - 1] : null, next = idx >= 0 ? (ORDER[idx + 1] || null) : null;
  var NM = {s1:'STEP1',s2:'STEP2',s3:'STEP3',s4:'STEP4',s5:'STEP5',s6:'応用2',s7:'応用3',s8:'応用4',a1:'応用5',a2:'応用6',a3:'応用7',a4:'応用8'};
  if (NM[id]) LBL = NM[id];
  
  var KEY = 'nx_' + id + os;

  var css = document.createElement('style');
  css.textContent =
    '.ck{display:flex;align-items:center;justify-content:center;gap:10px;margin:12px 0 4px;padding:13px;border-radius:14px;border:2px dashed #ff8a24;color:#ffb066;font-weight:900;font-size:16px;background:rgba(255,138,36,.06);cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}' +
    '.ck i{width:24px;height:24px;border-radius:7px;border:2.5px solid #ff8a24;display:inline-block;font-style:normal;line-height:20px;text-align:center}' +
    '.ck.on{border-style:solid;background:#ff7a12;color:#fff;border-color:#ff7a12;box-shadow:0 0 18px rgba(255,122,18,.55)}' +
    '.ck.on i{background:#fff;border-color:#fff;color:#ff6a00}' +
    '.fin{margin:26px 0 90px;padding:20px 16px;border-radius:20px;text-align:center;border:2px solid #333;background:#111}' +
    '.fin .t{font-size:15px;color:#aaa;font-weight:700;margin-bottom:12px}' +
    '.fin .b{display:block;width:100%;border:0;padding:18px;border-radius:16px;font-size:19px;font-weight:900;background:#333;color:#777;font-family:inherit;text-decoration:none;box-sizing:border-box}' +
    '.fin.on{border-color:#ff8a24;box-shadow:0 0 30px rgba(255,138,36,.45);background:linear-gradient(180deg,#1d0f05,#0b0705)}' +
    '.fin.on .t{color:#ffcf99}' +
    '.fin.on .b{background:linear-gradient(135deg,#ffb04a,#ff5a00);color:#fff;box-shadow:0 0 24px rgba(255,106,0,.7);cursor:pointer}' +
    '.fin .b2{display:block;margin-top:10px;padding:14px;border-radius:14px;border:1.5px solid #ff8a24;color:#ffb066;font-weight:800;text-decoration:none}' +
    '.fin .s{margin-top:10px;font-size:13px;color:#ffb066;min-height:1em}' +
    '.lock{position:fixed;inset:0;z-index:80;background:rgba(5,5,8,.94);display:flex;align-items:center;justify-content:center;padding:24px}' +
    '.lock div{max-width:360px;text-align:center;color:#fff}.lock b{display:block;font-size:22px;margin:10px 0}.lock p{color:#bbb;font-size:15px}' +
    '.lock a{display:block;margin-top:16px;padding:15px;border-radius:14px;background:linear-gradient(135deg,#ffb04a,#ff5a00);color:#fff;font-weight:900;text-decoration:none}';
  document.head.appendChild(css);

  /* もどるリンク → 講座トップ */
  [].forEach.call(document.querySelectorAll('a.back'), function (a) { a.textContent = '講座トップにもどる'; a.removeAttribute('onclick'); a.href = 'index.html'; });

  (function () {
    var ht = document.querySelector('.ht'); if (!ht || isRules) return;
    var r = document.createElement('a'); r.href = 'rules.html';
    r.style.cssText = 'display:inline-flex;margin-top:12px;font-size:13px;font-weight:800;color:#ffb066;text-decoration:none;border:1px solid #ff8a24;border-radius:99px;padding:6px 12px;background:#15110d';
    r.textContent = '📕 はじめに読むルール（いつでも）'; ht.appendChild(r);
    if (m && m[1] === '5') {
      var nb = document.createElement('div');
      nb.style.cssText = 'margin:12px 0 0;padding:12px 14px;border-radius:12px;border:1.5px solid #ff8a24;background:#1d140b;color:#ffcf99;font-size:14px;line-height:1.6';
      nb.innerHTML = '📕 <b>投稿を始める前に</b>、<a href="rules.html" style="color:#ffb066;font-weight:800">はじめに読むルール</a>の最後のクイズ5問を確認してね（著作権・#PR・うそを書かない）';
      ht.appendChild(nb);
    }
  })();
  /* 本文の「claude.ai」などのサイト名を、押せるリンクにする */
  var lcss = document.createElement('style');
  lcss.textContent = 'a.k.lk{text-decoration:underline;text-underline-offset:3px;cursor:pointer}a.k.lk::after{content:" ↗";font-size:.85em}';
  document.head.appendChild(lcss);
  [].forEach.call(document.querySelectorAll('span.k'), function (e) {
    var t = (e.textContent || '').trim();
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/[A-Za-z0-9._\/-]*)?$/.test(t)) return;
    if (/\.(py|csv|mp4|mov|txt|json|yml|yaml|srt|md|png|jpg|html|js)$/i.test(t) || t[0] === '.') return;
    var u = 'https://' + (t === 'claude.ai' ? 'claude.ai/new' : t);
    var a = document.createElement('a'); a.className = 'k lk'; a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t;
    e.replaceWith(a);
  });

  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  var secs = [].slice.call(document.querySelectorAll('.sec'));
  var total = secs.length;
  var fin = document.createElement('div'); fin.className = 'fin';
  var goal = document.querySelector('.goal');
  if (goal) goal.replaceWith(fin); else secs[total - 1].after(fin);

  var prog = null, db = null, ref = null, cleared = false;
  function nextHref() {
    if (!next) return 'index.html';
    if (next[0] === 's') return 'step' + next.slice(1) + '-' + (os || (prog && prog.os) || 'win') + '.html';
    return next + '.html';
  }
  function nextName() { return !next ? '講座トップ' : NM[next]; }
  function done() { return secs.filter(function (s) { return s.classList.contains('done'); }).length; }
  function save() { var a = secs.map(function (s) { return s.classList.contains('done') ? 1 : 0; }); try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function render() {
    var d = done(), all = d >= total;
    var pc = document.getElementById('pc2'); if (pc) pc.textContent = '✓ ' + d + ' / ' + total;
    var pb = document.getElementById('pb2'); if (pb) pb.style.width = (d / total * 100) + '%';
    if (isRules && all) {
      fin.className = 'fin on';
      fin.innerHTML = '<div class="t">🎉 ルールを確認できました！</div><a class="b" href="index.html">講座トップにもどる ▶</a>';
      return;
    }
    if (cleared) {
      fin.className = 'fin on';
      fin.innerHTML = '<div class="t">🎉 ' + LBL + ' クリア済み！</div><a class="b" href="' + nextHref() + '">' + (next ? nextName() + ' へすすむ ▶' : '講座トップへ ▶') + '</a><a class="b2" href="index.html">講座トップ（進み具合）</a>';
      return;
    }
    fin.className = 'fin' + (all ? ' on' : '');
    fin.innerHTML = all
      ? '<div class="t">🎉 ぜんぶチェックできました！</div><button class="b" id="clr">' + LBL + ' クリア！ ▶</button><div class="s" id="st"></div>'
      : '<div class="t">ぜんぶチェックすると、ここにボタンが出ます（あと' + (total - d) + 'つ）</div><span class="b">🔒 ' + LBL + ' クリア</span>';
    if (all) document.getElementById('clr').onclick = clear;
  }
  secs.forEach(function (s, i) {
    var c = document.createElement('div'); c.className = 'ck';
    function paint() { var on = s.classList.contains('done'); c.classList.toggle('on', on); c.innerHTML = on ? '<i>✓</i>できた！' : '<i></i>ここまでできたらタップ'; }
    if (saved[i]) s.classList.add('done');
    paint();
    c.onclick = function () { s.classList.toggle('done'); paint(); save(); render(); };
    s.appendChild(c);
  });
  ['pc', 'pb'].forEach(function (k) { var e = document.getElementById(k); if (!e) return; e.id = k + '2'; var d = document.createElement('i'); d.id = k; d.style.display = 'none'; document.body.appendChild(d); });
  render();

  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function clear() {
    var st = document.getElementById('st'), b = document.getElementById('clr');
    if (!ref) { st.textContent = '記録できませんでした。claude.ai にログインして開き直してね'; return; }
    b.disabled = true; st.textContent = '記録しています…';
    var p = JSON.parse(JSON.stringify(prog || {})); p.done = p.done || {};
    if (!p.done[id]) p.done[id] = today();
    if (os) p.os = os;
    p.updated = new Date().toISOString();
    ref.set(p).then(function () { prog = p; cleared = true; render(); })
      .catch(function () { b.disabled = false; st.textContent = '記録できませんでした。もう一度押してね'; });
  }
  function showLock() {
    var pn = NM[prev];
    var l = document.createElement('div'); l.className = 'lock';
    l.innerHTML = '<div>🔒<b>' + LBL + ' はまだ開いていません</b><p>先に ' + pn + ' をクリアすると開きます。' + '' + '</p><a href="index.html">講座トップにもどる</a></div>';
    document.body.appendChild(l);
  }
  (async function () {
    try {
      var c = window.claude, user = null;
      /* claude.ai の外（GitHub・Netlify）では、このパソコンに記録する */
      if (!c || !c.use) { ref = {get:async function(){var v=null;try{v=JSON.parse(localStorage.getItem('nx_sub_prog')||'null')}catch(e){}return{exists:!!v,data:function(){return v}}},set:async function(p){localStorage.setItem('nx_sub_prog',JSON.stringify(p))}}; }
      else { db = await c.use('db'); user = await c.use('user'); if (!db || !user) return;
      var uid = await user.id(); if (!uid) return;
      ref = db.doc('progress/' + uid); }
      var snap = await ref.get(); prog = snap.exists ? snap.data() : { done: {} };
      cleared = !!(prog.done && prog.done[id]);
      var owner = false; try { owner = user ? await user.isOwner() : false; } catch (e) {}
      var NOLOCK = true; /* 鍵を一時的に外している（戻すときは false に） */
      if (!NOLOCK && !isRules && prev && !(prog.done && prog.done[prev]) && !owner) showLock();
      render();
    } catch (e) {}
  })();

  /* 🆘 困ったボタン */
  var sc = document.createElement('style');
  sc.textContent =
    '.sos{position:fixed;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:50;background:#e5322d;color:#fff;border:3px solid #fff;border-radius:40px;padding:12px 18px;font-weight:900;font-size:16px;font-family:inherit;box-shadow:0 0 18px rgba(229,50,45,.6)}' +
    '.sosbg{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:60;display:none}' +
    '.sossh{position:fixed;left:0;right:0;bottom:0;z-index:61;background:#1d1d22;border-radius:22px 22px 0 0;border-top:3px solid #e5322d;padding:18px 16px calc(20px + env(safe-area-inset-bottom));transform:translateY(105%);transition:transform .25s}' +
    '.sossh.on{transform:none}.sosbg.on{display:block}' +
    '.sossh .t{font-weight:900;font-size:18px;color:#fff;margin-bottom:4px}.sossh .u{font-size:13px;color:#aaa;margin-bottom:10px}' +
    '.sossh button,.sossh a{display:block;box-sizing:border-box;width:100%;text-align:left;background:#2a2a30;color:#fff;border:0;border-radius:12px;padding:15px 14px;margin:8px 0;font-size:16px;font-weight:700;font-family:inherit;text-decoration:none}' +
    '.sossh small{display:block;color:#aaa;font-weight:400;font-size:12.5px;margin-top:3px}' +
    '.sossh .x{background:none;color:#888;text-align:center;font-size:14px;margin-top:4px}';
  document.head.appendChild(sc);
  var ASK = '初心者です。Claude自動化講座の' + LBL + '（' + (os === 'mac' ? 'Mac' : os === 'win' ? 'Windows' : '') + '）をやっています。\nうまくいかないところ：\n（ここに、どこで止まったか・出た赤い文字のエラーを貼る）\n初心者にも分かるように、直し方を1つずつ教えてください。';
  var sb = document.createElement('button'); sb.className = 'sos'; sb.textContent = '🆘 困った';
  var bg = document.createElement('div'); bg.className = 'sosbg';
  var sh = document.createElement('div'); sh.className = 'sossh';
  sh.innerHTML = '<div class="t">🆘 どうしましたか？</div><div class="u">まずはClaudeに聞いて、それでもダメなら担当へ</div>' +
    '<button id="sosask">💬 Claudeに聞く<small>聞き方の文をコピーします。新しいチャットに貼って送ってね</small></button>' +
    '<a href="' + LINE_URL + '" target="_blank" rel="noopener">🙋 担当に相談する（LINE）<small>NEXORA問い合わせのLINEが開きます</small></a>' +
    '<button class="x">とじる</button>';
  function op(v) { sh.classList.toggle('on', v); bg.classList.toggle('on', v); }
  sb.onclick = function () { op(true); };
  bg.onclick = function () { op(false); };
  sh.querySelector('.x').onclick = function () { op(false); };
  sh.querySelector('#sosask').onclick = function () {
    var b = this;
    function ok() { b.firstChild.textContent = '✅ コピーしました！'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ASK).then(ok, function () { f(ASK); ok(); }); else { f(ASK); ok(); }
  };
  function f(t) { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
  document.body.appendChild(bg); document.body.appendChild(sh); document.body.appendChild(sb);
})();

/* ✏️ カスタマイズ枠：入力すると頼み文が自動で変わる */
(function () {
  var st = document.createElement('style');
  st.textContent =
    '.mk{margin-top:12px;background:#15110d;border:1.5px solid #ff8a24;border-radius:14px;padding:12px}' +
    '.mk .mkh{font-weight:900;color:#ffb066;font-size:14.5px;margin-bottom:2px}' +
    '.mk .mks{font-size:12.5px;color:#bbb;margin-bottom:8px}' +
    '.mk label{display:block;margin:8px 0}' +
    '.mk label span{display:block;font-size:12.5px;color:#ddd;font-weight:700;margin-bottom:3px}' +
    '.mk input,.mk select,.mk textarea{width:100%;box-sizing:border-box;background:#0b0b0d;color:#fff;border:1.5px solid #555;border-radius:9px;padding:9px 10px;font-size:15px;font-family:inherit}' +
    '.mk textarea{min-height:64px;resize:vertical}' +
    '.mk input:focus,.mk select:focus,.mk textarea:focus{outline:none;border-color:#ff8a24}' +
    '.mk .mkp{margin-top:12px;font-size:12.5px;color:#ffb066;font-weight:800}' +
    '.mk .copy{margin-top:6px}';
  document.head.appendChild(st);
  function run(mk) {
    var tpl = mk.getAttribute('data-tpl'), out = mk.querySelector('.mko');
    var ins = [].slice.call(mk.querySelectorAll('[data-k]'));
    function upd() {
      var t = tpl;
      ins.forEach(function (i) { var v = (i.value || '').trim() || i.getAttribute('placeholder') || ''; t = t.split('{' + i.getAttribute('data-k') + '}').join(v); });
      out.textContent = t;
    }
    ins.forEach(function (i) { i.addEventListener('input', upd); i.addEventListener('change', upd); });
    upd();
  }
  function go() { [].forEach.call(document.querySelectorAll('.mk'), run); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* NEXORA アニメーション：ふわっと表示・ロボットふわふわ・次のボタンが光る（動きを減らす設定の人は止める） */
(function () {
  try {
    if (window.__nxAnim) return; window.__nxAnim = 1;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var st = document.createElement('style');
    st.textContent =
      '@keyframes nxFloat{0%,100%{transform:translateY(0) scale(1.04)}50%{transform:translateY(-6px) scale(1.04)}}' +
      '@keyframes nxGlow{0%,100%{box-shadow:0 0 10px rgba(255,122,18,.35)}50%{box-shadow:0 0 26px rgba(255,122,18,.85),0 0 46px rgba(255,90,0,.35)}}' +
      '.nx-in{opacity:0;transform:translateY(22px);transition:opacity .6s ease,transform .6s ease}.nx-in.nx-on{opacity:1;transform:none}' +
      '.hero:has(>img){overflow:hidden;position:relative}.nx-float{animation:nxFloat 4.5s ease-in-out infinite}' +
      '.nx-fx{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden;mix-blend-mode:screen}' +
      '.nx-fx i{position:absolute;bottom:-6px;width:4px;height:4px;border-radius:50%;background:#ffb347;box-shadow:0 0 8px 2px rgba(255,150,40,.9);opacity:0;animation:nxRise linear infinite}' +
      '.nx-fx i.s{width:2px;height:2px;box-shadow:0 0 5px 1px rgba(255,190,90,.9)}' +
      '.nx-fx b{position:absolute;top:-20%;bottom:-20%;width:38%;left:-50%;background:linear-gradient(100deg,transparent,rgba(255,210,150,.16),transparent);transform:skewX(-18deg);animation:nxShine 7s ease-in-out infinite}' +
      '.nx-fx em{position:absolute;left:12%;top:8%;width:55%;height:80%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,130,30,.22),transparent);animation:nxPulse 3.6s ease-in-out infinite}' +
      '@keyframes nxRise{0%{transform:translateY(0);opacity:0}12%{opacity:1}80%{opacity:.8}100%{transform:translateY(-190px) translateX(14px);opacity:0}}' +
      '@keyframes nxShine{0%,55%{left:-50%}85%,100%{left:120%}}' +
      '@keyframes nxPulse{0%,100%{opacity:.35;transform:scale(.96)}50%{opacity:1;transform:scale(1.04)}}' +
      '.go,.nextb,.fin.on .b,.nx-glow{animation:nxGlow 2.2s ease-in-out infinite}' +
      '@media (prefers-reduced-motion:reduce){.nx-in{opacity:1;transform:none;transition:none}.nx-fx{display:none}.nx-float,.go,.nextb,.fin.on .b,.nx-glow{animation:none}}';
    document.head.appendChild(st);
    function fx() {
      [].forEach.call(document.querySelectorAll('.hero'), function (h) {
        if (h.querySelector('.nx-fx') || !h.querySelector(':scope>img')) return;
        var d = document.createElement('div'); d.className = 'nx-fx'; var html = '<em></em><b></b>';
        for (var k = 0; k < 16; k++) {
          var l = (Math.random() * 96).toFixed(1), du = (4 + Math.random() * 4).toFixed(1), de = (-Math.random() * 8).toFixed(1), b0 = (Math.random() * 45).toFixed(0);
          html += '<i class="' + (k % 3 ? 's' : '') + '" style="left:' + l + '%;bottom:' + b0 + '%;animation-duration:' + du + 's;animation-delay:' + de + 's"></i>';
        }
        d.innerHTML = html; h.appendChild(d);
      });
    }
    if (!reduce) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fx); else fx(); }
    if (reduce || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('nx-on'); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    function scan() {
      [].forEach.call(document.querySelectorAll('.sec,.card,.it,.next,.prog,.goal,.fin,.help,.col1,.can,.row-ok,.row-now,.row-lock,.row-done'), function (el) {
        if (el.classList.contains('nx-in') || el.closest('.pg:not(.on)')) return;
        var r = el.getBoundingClientRect();
        el.classList.add('nx-in');
        if (r.top < innerHeight) { requestAnimationFrame(function () { el.classList.add('nx-on'); }); } else io.observe(el);
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
    window.nxAnimScan = scan;
    document.addEventListener('click', function () { setTimeout(scan, 60); }, true);
  } catch (e) {}
})();
/* 数字とメーターが伸びる：nxCount(要素, 目標, 終わったら) */
function nxCount(el, to, step) {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !to) { step && step(to, 1); return; }
  var t0 = null, d = 1100;
  function f(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); step && step(Math.round(to * e), e); if (p < 1) requestAnimationFrame(f); }
  requestAnimationFrame(f);
}

/* 🆘 うまくいかないとき：タップで開く */
(function () {
  function go() {
    [].forEach.call(document.querySelectorAll('.help'), function (h) {
      var t = h.querySelector('h3'); if (!t || h.getAttribute('data-fold')) return; h.setAttribute('data-fold', '1');
      var body = document.createElement('div'); body.className = 'hb';
      while (t.nextSibling) body.appendChild(t.nextSibling);
      h.appendChild(body);
      var em = document.createElement('em'); em.textContent = 'タップで開く ▼'; t.appendChild(em);
      t.onclick = function () { var o = h.classList.toggle('op'); em.textContent = o ? 'とじる ▲' : 'タップで開く ▼'; };
    });
    var st = document.createElement('style');
    st.textContent = '.help h3{display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;margin:0;-webkit-tap-highlight-color:transparent}' +
      '.help h3 em{font-style:normal;font-size:12px;font-weight:800;background:#3a1414;color:#ffd0d0;border-radius:99px;padding:4px 10px;white-space:nowrap}' +
      '.help .hb{display:none;margin-top:8px}.help.op .hb{display:block}';
    document.head.appendChild(st);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* 手順の写真：パソコンでは乗せると拡大鏡、押すとこのページの上で大きく開く（戻るボタンで閉じる） 2026-12-10 */
(function () {
  try {
    var css = '.nxlens{position:absolute;pointer-events:none;border-radius:12px;background-repeat:no-repeat;opacity:0;transition:opacity .18s ease;box-shadow:0 0 0 1px #ff7a12,0 8px 30px rgba(0,0,0,.5);z-index:3}' +
      '.insl:hover .nxlens{opacity:1}.insl{cursor:zoom-in}' +
      '.nxlb{position:fixed;inset:0;z-index:9999;background:rgba(6,6,8,.94);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .2s ease;overflow:auto;-webkit-overflow-scrolling:touch}' +
      '.nxlb.on{opacity:1}.nxlb img{max-width:96vw;max-height:88vh;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.6);cursor:zoom-in;transition:transform .25s cubic-bezier(.2,.8,.2,1)}' +
      '.nxlb.big{display:block}.nxlb.big img{max-width:none;max-height:none;width:200vw;cursor:zoom-out;margin:2vh 0}' +
      '.nxlb .x{position:fixed;top:12px;right:12px;width:44px;height:44px;border-radius:50%;border:1px solid #ff7a12;background:#141418;color:#fff;font-size:22px;line-height:42px;text-align:center;cursor:pointer;z-index:2}' +
      '.nxlb .h{position:fixed;left:0;right:0;bottom:12px;text-align:center;color:#cfc6bd;font-size:12px;pointer-events:none}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
    var box = null;
    function close(fromPop) {
      if (!box) return; var b = box; box = null; b.classList.remove('on');
      setTimeout(function () { b.remove(); }, 200); document.documentElement.style.overflow = '';
      if (!fromPop && history.state && history.state.nxlb) history.back();
    }
    function open(src) {
      if (box) return;
      box = document.createElement('div'); box.className = 'nxlb';
      box.innerHTML = '<button class="x" type="button" aria-label="閉じる">×</button><img alt=""><div class="h">写真を押すともっと大きく・×か戻るボタンで閉じる</div>';
      box.querySelector('img').src = src; document.body.appendChild(box);
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(function () { box && box.classList.add('on'); });
      try { history.pushState({ nxlb: 1 }, ''); } catch (e) {}
      box.addEventListener('click', function (e) {
        if (e.target.tagName === 'IMG') { box.classList.toggle('big'); return; }
        close(false);
      });
    }
    window.addEventListener('popstate', function () { close(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(false); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a.insl');
      if (!a || e.metaKey || e.ctrlKey) return;
      e.preventDefault(); e.stopPropagation(); open(a.getAttribute('href') || a.querySelector('img').src);
    }, true);
    if (fine) {
      document.addEventListener('mousemove', function (e) {
        var a = e.target.closest && e.target.closest('a.insl'); if (!a) return;
        var im = a.querySelector('img'); if (!im) return;
        var r = im.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { var l0 = a.querySelector('.nxlens'); if (l0) l0.style.opacity = 0; return; }
        var l = a.querySelector('.nxlens');
        if (!l) { l = document.createElement('i'); l.className = 'nxlens'; a.appendChild(l); }
        var ar = a.getBoundingClientRect(), Z = 2.2;
        l.style.left = (r.left - ar.left) + 'px'; l.style.top = (r.top - ar.top) + 'px'; l.style.width = r.width + 'px'; l.style.height = r.height + 'px';
        l.style.backgroundImage = 'url("' + (a.getAttribute('href') || im.src) + '")';
        l.style.backgroundSize = (r.width * Z) + 'px ' + (r.height * Z) + 'px';
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        l.style.backgroundPosition = (px * 100) + '% ' + (py * 100) + '%'; l.style.opacity = 1;
      });
      document.addEventListener('mouseout', function (e) {
        var a = e.target.closest && e.target.closest('a.insl'); if (!a || a.contains(e.relatedTarget)) return;
        var l = a.querySelector('.nxlens'); if (l) l.style.opacity = 0;
      });
    }
  } catch (e) {}
})();
