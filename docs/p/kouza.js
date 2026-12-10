/* ✏️ このSTEPの設定：共通3つ（前のページから引きつぎ）＋ページ専用。頼み文に自動で入れる */
var NXC = [['do', 'やりたいこと', '🎯', ['AIで時短を発信', '占い・スピリチュアル', '美容・スキンケア', '子育て', '副業・お金'], '例：子育てママ向けに、AIで家事を時短する方法を発信'],
           ['who', '届けたい人', '👥', ['忙しい20〜30代の女性', '子育て中のママ', '副業を始めたい会社員', '50代からのチャレンジ'], '例：0〜6歳の子どもがいる、忙しいママ'],
           ['chara', 'キャラ・口調', '🎭', ['明るくて親しみやすい先輩', 'ていねいでやさしい先生', '元気な友だち', '落ち着いた大人'], '例：明るくて親しみやすい先輩']];
var NXF = {
  s3: [['topic', '練習したいお題', '📝', ['投稿文', '商品の紹介文', 'あいさつ文', 'ブログの見出し']]],
  s4: [['goal', '目標', '🏁', ['月3万円', '月10万円', 'フォロワー1000人']], ['sns', '使うSNS', '📱', ['Threads', 'Instagram', 'TikTok', 'YouTube'], 1]],
  s5: [['time', '投稿する時間', '⏰', ['朝7時', '昼12時', '夜21時']], ['num', '作る本数', '🔢', ['30本', '60本']]],
  s6: [['form', '投稿の形', '🖼', ['画像1枚', 'カルーセル（数枚）', 'リール動画']], ['time', '投稿する時間', '⏰', ['朝7時', '昼12時', '夜21時']]],
  s8: [['job', 'ジャービスにやってほしいこと', '💼', ['今日やることの整理', '投稿ネタ出し', '英会話の練習', '勉強の質問', '天気と予定を教える', 'アイデアの相談相手'], '例：毎朝「今日やること」を聞いたら、3つにまとめて読み上げる']],
  a1: [['sns', '投稿する場所（いくつでも）', '📱', ['Threads', 'Instagram', 'X', 'ブログ', 'note'], '例：Instagram'], ['genre', '紹介する商品のジャンル', '🛒', ['時短家電', '子ども用品', 'コスメ', '食品', '本']], ['num', '紹介する数', '📦', ['5個', '10個', '20個']]],
  a2: [['theme', '動画のテーマ', '🎬', ['朝の時短ルーティン', 'おすすめ商品の紹介', 'やってみた']], ['cap', '字幕の雰囲気', '🔤', ['大きく読みやすく', 'かわいく', 'シンプル']]],
  a3: [['look', '色・雰囲気', '🎨', ['やさしいパステル', '黒×オレンジ', '白でシンプル', 'ポップでカラフル']], ['num', '作る枚数', '🔢', ['5枚', '10枚', '20枚']]],
  a4: [['goal', '目標', '🏁', ['月3万円', '月10万円', 'フォロワー1000人']], ['dept', '最初に作る部署', '🏢', ['SNS部', '動画部', '画像部']]],
  a5: []
};
var NX_PID = '', nxMeUse = false, nxMeS4 = false;
var NX_ONLY_OWN = ['s8', 'a1', 'a9']; /* a9 は設定の欄を出さない（Claude Code が前の投稿から読み取る） */
var NX_PH = { do: ['□朝の時短□', '□今日のテーマ□', '□AIで時短する方法□', '□自分のジャンルや目的□', '□AIの使い方を短い動画で発信して、フォロワーを増やす□'], chara: ['□短く、ていねい□', '□やさしくて前向き□'], who: ['□届けたい人□'] };
/* このSTEPで頼み文に使う共通項目だけ出す（STEP4はCLAUDE.mdに書くので全部） */
function nxCom() {
  if (NX_ONLY_OWN.indexOf(NX_PID) >= 0) return [];
  if (NX_PID === 's4') return NXC;
  if (nxCom.c) return nxCom.c;
  var t = [].map.call(document.querySelectorAll('.copy > span'), function (e) { return e.__o || e.textContent; }).join('');
  if (!t) return NXC;
  nxCom.c = NXC.filter(function (c) { return (NX_PH[c[0]] || []).some(function (x) { return t.indexOf(x) >= 0; }); });
  return nxCom.c;
}
function nxJ(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
function nxMeShared() {
  var o = nxJ('nx_me'), s = o && o.v ? o.v : {}, best = {};
  /* 共通の設定が空でも、ほかのページで入れた「やりたいこと・届けたい人・キャラ」があれば、いちばん新しいものを使う */
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i); if (!/^nx_mp_/.test(key)) continue;
      var m = nxJ(key); if (!m || !m.v) continue;
      ['do', 'who', 'chara'].forEach(function (f) { var x = (m.v[f] || '').trim(); if (x && (!best[f] || (m.t || 0) > best[f].t)) best[f] = { v: x, t: m.t || 0 }; });
    }
  } catch (e) {}
  var r = {}; Object.keys(s).forEach(function (f) { r[f] = s[f]; });
  Object.keys(best).forEach(function (f) { if (!(r[f] || '').trim()) r[f] = best[f].v; });
  return r;
}
function nxMePage() { var o = NX_PID ? nxJ('nx_mp_' + NX_PID) : null; return o && o.v ? o.v : {}; }
function nxMeGet() {
  var s = nxMeShared(), p = nxMePage(), r = {};
  nxCom().forEach(function (c) { r[c[0]] = (p[c[0]] != null && p[c[0]] !== '') ? p[c[0]] : (s[c[0]] || ''); });
  (NXF[NX_PID] || []).forEach(function (f) { r[f[0]] = p[f[0]] || nxGuess(f[0]) || ''; });
  return r;
}
/* 前のページで決めたことから、このページの設定を提案する（まだ何も入れていないときだけ） */
function nxGuess(k) {
  if (NX_PID !== 'a9') return '';
  function pg(id) { var o = nxJ('nx_mp_' + id); return o && o.v ? o.v : {}; }
  function done(key) { var a = nxJ(key); return a && a.length && a.some(function (x) { return x; }); }
  if (k === 'sns') {
    var t = [pg('s4').sns, pg('a1').sns].join('・'), r = [];
    if (/Threads/i.test(t) || done('nx_s5win') || done('nx_s5mac')) r.push('Threads');
    if (/Instagram|インスタ/i.test(t) || done('nx_s6win') || done('nx_s6mac')) r.push('インスタ');
    if (/note/i.test(t) || done('nx_a6')) r.push('note');
    return r.join('・');
  }
  if (k === 'day') { var tm = pg('s5').time || pg('s6').time; return tm ? '月曜の' + tm.replace(/^毎日の?/, '') : ''; }
  return '';
}
function nxMeOn() { var v = nxMeGet(); return Object.keys(v).some(function (k) { return (v[k] || '').trim(); }); }
function nxMeFill(t) {
  if (!nxMeOn()) return t;
  var v = nxMeGet(), d = v.do || '', c = v.chara || '';
  var R = [['□朝の時短□', d], ['□今日のテーマ□', d], ['□AIで時短する方法□', d], ['□自分のジャンルや目的□', d], ['□短く、ていねい□', c], ['□やさしくて前向き□', c], ['□今日やることの整理□', v.job || ''],
           ['□AIの使い方を短い動画で発信して、フォロワーを増やす□', d + (v.goal ? '（目標：' + v.goal + '）' : '')],
           ['□届けたい人□', v.who || ''], ['□Threads・インスタ・note□', v.sns || ''], ['□月曜の朝7時□', v.day || '']];
  R.forEach(function (r) { if (r[1]) t = t.split(r[0]).join(r[1]); });
  return t;
}
function nxMeHead(s4) {
  if (!nxMeOn()) return '';
  var v = nxMeGet(), h = '【このSTEPの設定】\n';
  nxCom().concat(NXF[NX_PID] || []).forEach(function (x) { if ((v[x[0]] || '').trim()) h += x[1] + '：' + v[x[0]].trim() + '\n'; });
  return h + (s4 ? '（この設定も CLAUDE.md に書いておいてください）\n\n' : (NX_PID === 'a9' ? '（このあとの例や提案は、この設定に合わせて考えてください）\n\n' : '（このあとの□のところや例は、この設定に合わせて考えてください）\n\n'));
}
/* 応用10：設定が空のときも□を見せない（Claude Code がフォルダから読み取る） */
function nxBlank(t) {
  if (NX_PID !== 'a9') return t;
  /* 入れていないところは、かっこごと消す（Claude Code がフォルダから読み取る） */
  return t.split('□月曜の朝7時□').join('月曜の朝7時').replace(/（[^（）□]*□[^□]*□）/g, '').replace(/□[^□\n]*□/g, '');
}
function nxMeWrap(t) { return nxMeUse ? nxMeHead(nxMeS4) + nxMeFill(t) : t; }
/* 無料版(f)とPro版(p)の切りかえ：?plan=pro / ?plan=free で記憶。Pro版の人が無料版のページを開いたらPro版へ */
(function () {
  try {
    var q = location.search.match(/[?&]plan=(pro|free)/);
    if (q) localStorage.setItem('nx_plan', q[1]);
    var inPro = /\/p\/[^\/]*$/.test(location.pathname);
    if (inPro && !q) localStorage.setItem('nx_plan', 'pro');
    var plan = localStorage.getItem('nx_plan');
    var file = location.pathname.split('/').pop() || 'index.html';
    if (!inPro && plan === 'pro' && !q) { location.replace('../p/' + file + location.hash); }
    if (inPro && plan === 'free' && q) { location.replace('../f/' + file); }
  } catch (e) {}
})();
/* NEXORA講座：チェック＋クリアボタン（LIFF） */
(function () {
  var LIFF_ID = '2012700328-ixoZeXYW';
  var OA = '@082qsidw';
  var m = location.pathname.match(/step(\d)-(win|mac)\.html/);
  var ma = location.pathname.match(/\/a(\d)\.html/);
  var isRules = /\/rules\.html/.test(location.pathname);
  if (!m && !ma && !isRules) return;
  var n, os, osName, MSG, KEY, LBL;
  if (m) { n = +m[1]; os = m[2]; osName = os === 'win' ? 'Windows' : 'Mac'; MSG = '✅ STEP' + n + 'クリア' + (os === 'mac' ? '！' : ''); KEY = 'nx_s' + n + os; LBL = 'STEP' + n; }
  else if (ma) { n = +ma[1]; os = ''; osName = ''; MSG = '✅ 応用' + n + 'クリア'; KEY = 'nx_a' + n; LBL = '応用' + n; }
  else if (/\/g0\.html/.test(location.pathname)) { n = 0; os = ''; osName = ''; MSG = '✅ STEP0クリア'; KEY = 'nx_g0'; LBL = 'STEP0'; }
  else { n = 0; os = ''; osName = ''; MSG = ''; KEY = 'nx_rules'; LBL = 'ルール'; }
  /* 表示名：STEP5〜8は応用1〜4、応用1〜4は応用5〜8 */
  var NM = {s1:'STEP1',s2:'STEP2',s3:'STEP3',s4:'STEP4',s5:'応用1',s6:'応用2',s7:'応用3',s8:'応用4',a1:'応用5',a2:'応用3',a3:'応用6',a4:'応用7',a5:'応用8',a6:'応用9'};
  var ID = m ? 's' + n : (ma ? 'a' + n : '');

  /* 🔍 応用編：もっと深掘りしたいときは Claude にどんどん聞こう */
  (function () {
    if (!(ID && (ID[0] === 'a' || (ID[0] === 's' && n >= 5)))) return;
    function put() {
      var g = document.querySelector('.fin') || document.querySelector('.goal'); if (!g || document.getElementById('deep')) return;
      var pro = /\/p\//.test(location.pathname);
      var h = document.querySelector('h1'), tt = h ? h.textContent.replace(/\s+/g, '') : LBL;
      var who = pro ? 'Claude Code（または Claude のチャット）' : 'Claude';
      var qs = [
        '「' + tt + '」について、もっとくわしく知りたいです。初心者にも分かるように、次にやるとよいことを3つ、手順つきで教えてください。',
        '「' + tt + '」を、私の場合（□自分のジャンルや目的□）に合わせるなら、どこをどう変えればいいですか？',
        '「' + tt + '」でうまくいっている人は、どんな工夫をしていますか？私がまねできることを5つ教えてください。'
      ];
      var st = document.createElement('style');
      st.textContent = '#deep{margin:18px 0 8px;padding:16px 14px;border-radius:16px;background:linear-gradient(135deg,#0f1a2a,#0b1220);border:2px solid #3b82f6;box-shadow:0 0 18px rgba(59,130,246,.25)}' +
        '#deep h3{margin:0;font-size:17px;color:#9cc3ff;display:flex;align-items:center;justify-content:space-between;cursor:pointer;-webkit-tap-highlight-color:transparent}#deep h3 em{font-style:normal;font-size:12px;font-weight:800;background:#1e3a66;color:#cfe0ff;border-radius:99px;padding:4px 10px}#deep .db{display:none;margin-top:10px}#deep.op .db{display:block}#deep h3:after{display:none}#deep h3 em{margin-left:auto;flex:none}#deep p{margin:0 0 10px;font-size:13.5px;line-height:1.7;color:#dbe7ff}' +
        '#deep .dl{font-size:12.5px;font-weight:800;color:#9cc3ff;margin:10px 0 4px}#deep .copy{margin-top:6px}';
      document.head.appendChild(st);
      var d = document.createElement('div'); d.id = 'deep';
      d.innerHTML = '<h3>🔍 もっと深掘りしたいときは<em>タップで開く ▼</em></h3><div class="db">' +
        '<p>ここに書いてあるのは<b>はじめの一歩</b>です。「もっとくわしく知りたい」「自分の場合はどうする？」と思ったら、<b>' + who + 'にどんどん聞いていこう</b>。<br>' +
        '何回聞いてもOK。分からない言葉が出てきたら「それってどういう意味？」と聞き返せば、やさしく教えてくれます。</p>' +
        '<div class="dl">聞き方の例（□は自分のことに書きかえてね）</div>' +
        qs.map(function (q) { return '<div class="copy"><button onclick="cp(this)">コピー</button><span>' + q.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) + '</span></div>'; }).join('') + '</div>';
      d.querySelector('h3').onclick = function () { var o = d.classList.toggle('op'); this.querySelector('em').textContent = o ? 'とじる ▲' : 'タップで開く ▼'; };
      g.parentNode.insertBefore(d, g);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', put); else put();
  })();

  /* SKILL この回のスキル（サブスク版だけ） */
  (function () {
    var SK = { s5: ['threads-post', '🧵', '投稿文スキル', 'テーマを送るだけで投稿文3本・#PRもチェック', '投稿文づくり', 'Claude講座の宣伝を投稿したい'],
      s6: ['threads-post', '🧵', '投稿文スキル', 'テーマを送るだけでキャプション3本・#PRもチェック', 'キャプションづくり', 'カフェ巡りの投稿を作って'],
      s7: ['subtitle-srt', '🎬', '動画の字幕スキル', '話した文を貼るだけでSRT字幕に', '字幕づくり', 'この文を字幕にして'],
      a2: ['subtitle-srt', '🎬', '動画の字幕スキル', '話した文を貼るだけでSRT字幕に', '字幕づくり', 'この文を字幕にして'],
      a1: ['rakuten-room', '🛍', '楽天ROOM 紹介文スキル', 'URLを貼るだけで#PR付きの紹介文', '紹介文づくり', 'このタンブラーの紹介文を作って'],
      a5: ['line-stamp', '🐻', 'LINEスタンプスキル', 'キャラと言葉からセリフと絵の指示をまとめて', 'スタンプの準備', 'まるいクマのスタンプを8個作りたい'] };
    var k = SK[ID]; if (!k) return;
    function put() {
      var g = document.querySelector('.fin') || document.querySelector('.goal'); if (!g || document.getElementById('skc')) return;
      var st = document.createElement('style');
      st.textContent = '#skc{margin:12px 0 8px;padding:14px;border-radius:16px;background:linear-gradient(135deg,#1f1408,#140d06);border:2px solid #ff8a24;box-shadow:0 0 18px rgba(255,138,36,.25)}' +
        '#skc h3{margin:0;font-size:16.5px;color:#ffb066;display:flex;align-items:center;gap:8px;cursor:pointer;-webkit-tap-highlight-color:transparent}#skc h3 em{margin-left:auto;font-style:normal;font-size:12px;font-weight:800;background:#5a3510;color:#ffd9b3;border-radius:99px;padding:4px 10px;white-space:nowrap}' +
        '#skc .tagk{font-size:10.5px;font-weight:900;letter-spacing:.12em;color:#111;background:linear-gradient(135deg,#ffcf7a,#ff7a1a);border-radius:6px;padding:4px 7px;box-shadow:0 0 10px #ff6a0088}' +
        '#skc .sb{display:none;margin-top:10px}#skc.op .sb{display:block}#skc p{margin:0 0 10px;font-size:13.5px;line-height:1.7;color:#ffe6cc}' +
        '#skc .row{display:flex;align-items:center;gap:10px;background:#0d0d0d;border:1px solid #5a4026;border-radius:12px;padding:10px}#skc .row i{font-style:normal;font-size:26px}#skc .row b{display:block;font-size:14.5px;color:#fff}#skc .row small{color:#bbb;font-size:12px}' +
        '#skc .ex{margin-top:8px;font-size:12.5px;color:#cfe0ff}#skc .go{display:block;margin-top:10px;text-align:center;background:#ff6a00;color:#fff;font-weight:900;border-radius:99px;padding:10px;font-size:14px;text-decoration:none;box-shadow:0 0 12px #ff6a0099}#skc .go small{display:block;font-size:11px;font-weight:700;opacity:.85}' +
        '#skc .tb{display:flex;gap:6px;margin:12px 0 8px}#skc .tb b{flex:1;text-align:center;font-size:12.5px;padding:7px 4px;border-radius:99px;background:#222;color:#bbb;cursor:pointer}#skc .tb b.on{background:#ff8a24;color:#111}' +
        '#skc .pn{display:none;margin:0;font-size:13px;line-height:1.8;color:#ddd}#skc .pn.on{display:block}#skc ol.pn{padding-left:20px}#skc .pn p{margin:4px 0;font-size:13px}#skc .copy{margin-top:14px}#skc .copy span{white-space:pre-wrap;overflow-wrap:anywhere}' +
        '#skc .more{display:block;margin-top:10px;text-align:center;font-size:12.5px;color:#9cc3ff}';
      document.head.appendChild(st);
      var d = document.createElement('div'); d.id = 'skc';
      d.innerHTML = '<h3><span class="tagk">SKILL</span>この回のスキル<em>タップで開く ▼</em></h3><div class="sb">' +
        '<p>今回の「' + k[4] + '」は、スキルを入れておくと<b>次から一言</b>ですみます。</p>' +
        '<div class="row"><i>' + k[1] + '</i><div><b>' + k[2] + '</b><small>' + k[3] + '</small></div></div>' +
        '<div class="ex">💬 入れたあとは「' + k[5] + '」と送るだけ</div>' +
        '<a class="go" href="skills/' + k[0] + '.zip" download>⬇ スキルをダウンロード<small>' + k[0] + '.zip（パソコンで押してね）</small></a>' +
        '<div class="tb"><b class="on" data-p="a">claude.ai に入れる</b><b data-p="c">Claude Code に入れる</b></div>' +
        '<ol class="pn on" data-p="a"><li>上のボタンでZIPをダウンロード（開かずにそのままでOK）</li><li>claude.ai の左下の名前 → <b>カスタマイズ → スキル</b></li><li><b>＋ → スキルを作成 → スキルをアップロード</b> → ZIPを選ぶ</li><li>スキルが<b>オン</b>になっていればOK</li></ol>' +
        '<div class="pn" data-p="c"><p>［コピー］して Claude Code に送るだけ（<b>ダウンロードはいりません</b>）</p><div class="copy"><button onclick="cp(this)">コピー</button><span>https://akoolsnsproject-beep.github.io/nexora-kouza/p/skills/' + k[0] + '.zip をダウンロードして、~/.claude/skills/' + k[0] + '/SKILL.md になるように入れてください。入れたら「入りました」と教えて。</span></div><p style="font-size:12px;color:#bbb">「入りました」と出たら、Claude Code を一度閉じて開き直す</p></div>' +
        '<a class="more" href="skills.html#' + k[0] + '">スキルの中身を見る（スキル集）→</a></div>';
      d.querySelector('h3').onclick = function () { var o = d.classList.toggle('op'); this.querySelector('em').textContent = o ? 'タップで閉じる ▲' : 'タップで開く ▼'; };
      d.querySelectorAll('.tb b').forEach(function (t) { t.onclick = function () { d.querySelectorAll('.tb b,.pn').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-p') === t.getAttribute('data-p')); }); }; });
      g.parentNode.insertBefore(d, g.nextSibling);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', put); else put();
  })();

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
  /* ✏️ このSTEPの設定（ページのいちばん上） */
  (function () {
    if (!(ID && (ID[0] === 'a' || (ID[0] === 's' && n >= 3)))) return;
    NX_PID = ID; nxMeUse = true; nxMeS4 = ID === 's4';
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function go() {
      var st = document.createElement('style');
      st.textContent = '.nxs{margin:12px 0 4px;background:#15110d;border:2px solid #ff8a24;border-radius:14px;padding:12px;box-shadow:0 0 16px rgba(255,138,36,.22)}' +
        '.nxs h4{margin:0;color:#ffb066;font-size:16px;display:flex;justify-content:space-between;align-items:center;gap:6px}.nxs h4 em{font-style:normal;font-size:11px;background:#22190f;color:#ffcf9e;border:1px solid #6b4a26;border-radius:99px;padding:3px 9px;white-space:nowrap}' +
        '.nxs .ns{font-size:12px;color:#aaa;margin:4px 0 4px;line-height:1.5}.nxs label{display:block;margin:10px 0 3px}.nxs label span{font-size:12.5px;color:#ddd;font-weight:800}' +
        '.nxs label i{font-style:normal;font-size:11px;font-weight:700;margin-left:6px}.nxs label i.pv{color:#7dffa6}.nxs label i.ch{color:#ffb066}' +
        '.nxs input{width:100%;box-sizing:border-box;background:#0b0b0d;color:#fff;border:1.5px solid #555;border-radius:9px;padding:9px 10px;font-size:15px;font-family:inherit}.nxs input:focus{outline:none;border-color:#ff8a24}' +
        '.nxs .cx{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}.nxs .cx b{font-weight:400;background:#22190f;color:#ffcf9e;border:1px solid #6b4a26;border-radius:99px;padding:4px 10px;font-size:12px;cursor:pointer}.nxs .cx b.on{background:#ff8a24;color:#111;font-weight:800}' +
        '.nxs .own{border-top:1px dashed #5a4026;margin-top:12px;padding-top:4px}.nxs .own .tg{font-size:12px;color:#ff8a24;font-weight:900;margin-top:6px}' +
        '.nxs .us{background:none;border:0;color:#7dffa6;font-size:11px;font-weight:800;text-decoration:underline;padding:0;margin-left:6px;font-family:inherit}' +
        '.nxs .nw{margin-top:10px;font-size:11px;color:#ffb066;line-height:1.5}' +
        '.copy .mhd{display:block;font-style:normal;color:#7dffa6;font-size:.92em;border-bottom:1px dashed #2e6b45;margin-bottom:6px;padding-bottom:6px;white-space:pre-wrap}';
      document.head.appendChild(st);
      var own = NXF[ID] || [];
      if (!own.length && !nxCom().length) return;
      function fld(c, sh) {
        return '<label><span>' + c[2] + ' ' + c[1] + '</span><i data-tag="' + c[0] + '"></i></label><input data-nx="' + c[0] + '"' + (sh ? ' data-sh="1"' : '') + ' placeholder="' + esc(typeof c[4] === 'string' ? c[4] : ('例：' + (c[3][0] || ''))) + '">' +
          (c[3].length ? '<div class="cx" data-for="' + c[0] + '"' + (c[4] === 1 || (sh ? 0 : c[4]) ? ' data-multi="1"' : '') + '>' + c[3].map(function (x) { return '<b>' + esc(x) + '</b>'; }).join('') + '</div>' : '');
      }
      var box = document.createElement('div'); box.className = 'nxs';
      box.innerHTML = '<h4>✏️ このSTEPの設定<em>入れると頼み文が変わる</em></h4><div class="ns" id="nxsns"></div>' +
        nxCom().map(function (c) { return fld(c, 1); }).join('') +
        (own.length ? '<div class="own"' + (nxCom().length ? '' : ' style="border:0;margin:0;padding:0"') + '>' + (nxCom().length ? '<div class="tg">このページだけの設定</div>' : '') + own.map(function (c) { return fld(c, 0); }).join('') + '</div>' : '') +
        (nxCom().some(function (c) { return c[0] === 'chara'; }) ? '<div class="nw">⚠️ キャラや口調は自由。でも経歴・資格・実績はうそを書かない</div>' : '');
      var ht = document.querySelector('.ht'); if (!ht) return; ht.appendChild(box);
      var spans = [].slice.call(document.querySelectorAll('.copy > span:not(.mko)'));
      spans.forEach(function (sp) { sp.__o = sp.innerHTML; });
      function save(k, val, sh) {
        var p = nxMePage(); p[k] = val;
        try { localStorage.setItem('nx_mp_' + ID, JSON.stringify({ v: p, t: Date.now() })); } catch (e) {}
        if (sh) { var s = nxMeShared(); if (!(s[k] || '').trim() && val.trim()) { s[k] = val; try { localStorage.setItem('nx_me', JSON.stringify({ v: s, t: Date.now() })); } catch (e) {} } }
        if (window.nxSync) nxSync.push();
      }
      function tags() {
        var s = nxMeShared(), p = nxMePage(), any = false;
        nxCom().forEach(function (c) {
          var k = c[0], t = box.querySelector('[data-tag="' + k + '"]'), pv = (p[k] || '').trim(), sv = (s[k] || '').trim();
          if (!pv && sv) { t.className = 'pv'; t.innerHTML = '← 前のページから'; any = true; }
          else if (pv && sv && pv !== sv) { t.className = 'ch'; t.innerHTML = '✏️ このページだけ変更<button type="button" class="us" data-use="' + k + '">ほかのページでも使う</button>'; }
          else { t.className = ''; t.innerHTML = ''; }
        });
        box.querySelector('#nxsns').textContent = !nxCom().length ? '例ボタンを押すだけでもOK。自分の言葉で書いてもOK（いくつでも）' : any ? '前のページで入れた内容が入っています。変えたいところだけ書きかえてね（このページだけに反映）' : '例ボタンを押すだけでもOK。入れた内容は、次のページにも引きつがれます';
        [].forEach.call(box.querySelectorAll('.cx'), function (g) {
          var inp = box.querySelector('[data-nx="' + g.getAttribute('data-for') + '"]'), cur = inp.value;
          [].forEach.call(g.querySelectorAll('b'), function (b) { b.classList.toggle('on', g.getAttribute('data-multi') ? cur.split('・').indexOf(b.textContent) >= 0 : cur === b.textContent); });
        });
      }
      function render() {
        var on = nxMeOn(), head = nxMeHead(nxMeS4);
        spans.forEach(function (sp) {
          sp.innerHTML = sp.__o;
          var w = document.createTreeWalker(sp, NodeFilter.SHOW_TEXT), nd, list = [];
          while ((nd = w.nextNode())) list.push(nd);
          list.forEach(function (x) { var f = nxBlank(on ? nxMeFill(x.nodeValue) : x.nodeValue); if (f !== x.nodeValue) x.nodeValue = f; });
          if (!on) return;
          var i = document.createElement('i'); i.className = 'mhd'; i.textContent = head; sp.insertBefore(i, sp.firstChild);
        });
        [].forEach.call(document.querySelectorAll('.mk'), function (mk) { var f = mk.querySelector('[data-k]'); if (f) f.dispatchEvent(new Event('input')); });
      }
      var v = nxMeGet();
      [].forEach.call(box.querySelectorAll('[data-nx]'), function (i) {
        var k = i.getAttribute('data-nx'), sh = !!i.getAttribute('data-sh'); i.value = v[k] || '';
        i.addEventListener('input', function () { save(k, i.value.trim().slice(0, 120), sh); tags(); render(); });
      });
      box.addEventListener('click', function (e) {
        var u = e.target.closest('[data-use]');
        if (u) { var k = u.getAttribute('data-use'), s = nxMeShared(); s[k] = nxMePage()[k]; try { localStorage.setItem('nx_me', JSON.stringify({ v: s, t: Date.now() })); } catch (x) {} if (window.nxSync) nxSync.push(); tags(); return; }
        var b = e.target.closest('.cx b'); if (!b) return;
        var g = b.parentNode, inp = box.querySelector('[data-nx="' + g.getAttribute('data-for') + '"]'), t = b.textContent;
        if (g.getAttribute('data-multi')) { var a = inp.value.split('・').filter(Boolean), q = a.indexOf(t); if (q >= 0) a.splice(q, 1); else a.push(t); inp.value = a.join('・'); } else inp.value = t;
        inp.dispatchEvent(new Event('input'));
      });
      function guessTags() {
        var p = nxMePage();
        own.forEach(function (c) {
          var t = box.querySelector('[data-tag="' + c[0] + '"]'); if (!t) return;
          var g = !(p[c[0]] || '').trim() && nxGuess(c[0]);
          t.className = g ? 'pv' : ''; t.textContent = g ? '💡 前のページの設定からの提案' : '';
        });
      }
      box.addEventListener('input', guessTags);
      tags(); guessTags(); render();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();
  if (NM[ID]) { LBL = NM[ID]; MSG = '✅ ' + LBL + 'クリア' + (os === 'mac' ? '！' : ''); }

  /* 前のSTEPをクリアしていないと開かない（応用編はSTEP4のあと好きな順） */
  (function () {
    var NOLOCK = true; /* 鍵を一時的に外している（戻すときは false に） */
    if (NOLOCK || !ID || ID === 's1') return;
    var pv = (ID[0] === 's' && n <= 4) ? 's' + (n - 1) : 's4';
    function cl(k) { var a = []; try { a = JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) {} return a.length > 0 && a.every(function (x) { return x; }); }
    var ok = cl('nx_' + pv + 'win') || cl('nx_' + pv + 'mac');
    try { if (localStorage.getItem('nx_ok_' + ID)) ok = true; } catch (e) {}
    if (ok) return;
    var so = os; try { so = so || localStorage.getItem('nx_os') || 'win'; } catch (e) { so = so || 'win'; }
    var ph = 'step' + pv.slice(1) + '-' + so + '.html', pn = NM[pv];
    var l = document.createElement('div');
    l.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,5,8,.96);display:flex;align-items:center;justify-content:center;padding:24px;font-family:inherit';
    l.innerHTML = '<div style="max-width:340px;width:100%;text-align:center;color:#fff;background:#141012;border:2px solid #ff8a24;border-radius:20px;padding:26px 20px;box-shadow:0 0 30px rgba(255,138,36,.35)">' +
      '<div style="font-size:44px">🔒</div><b style="display:block;font-size:19px;margin:6px 0 10px">' + LBL + ' はまだ開いていません</b>' +
      '<p style="font-size:14.5px;color:#ddd;line-height:1.7;margin:0 0 18px">先に「' + pn + '」を終わらせてね。' + (pv === 's4' ? '<br>応用編は、STEP4までクリアすると好きな順に進められます。' : '') + '</p>' +
      '<a href="' + ph + '" style="display:block;background:linear-gradient(135deg,#ffb04a,#ff5a00);color:#fff;font-weight:900;font-size:17px;text-decoration:none;border-radius:14px;padding:15px;box-shadow:0 0 20px rgba(255,106,0,.55)">▶ ' + pn + ' をひらく</a>' +
      '<a href="index.html" style="display:block;margin-top:14px;color:#ffb066;font-size:14px;font-weight:800">講座トップにもどる</a>' +
      '<u id="nxlk" style="display:block;margin-top:18px;color:#777;font-size:12px;cursor:pointer">別のスマホ・パソコンでもう終わらせた人はこちら</u></div>';
    document.body.appendChild(l); document.documentElement.style.overflow = 'hidden';
    document.getElementById('nxlk').onclick = function () { try { localStorage.setItem('nx_ok_' + ID, '1'); } catch (e) {} l.remove(); document.documentElement.style.overflow = ''; };
  })();
  /* パソコンの種類をおぼえて、応用1〜4は自分のパソコン用ページへ */
  try {
    if (m && n <= 4) localStorage.setItem('nx_os', os);
    var sv = localStorage.getItem('nx_os');
    if (m && n >= 5 && sv && sv !== os && !/[?&]os=keep/.test(location.search)) { location.replace('step' + n + '-' + sv + '.html'); return; }
  } catch (e) {}


  /* 使うサイトのリンク（上に並べる）＋本文のサイト名をリンクに */
  var LK = {"s1": [["Claudeアプリ", "https://claude.com/download"], ["Git（Windows）", "https://git-scm.com/downloads/win"], ["GitHub登録", "https://github.com/signup"]], "s2": [["Claudeアプリ", "https://claude.com/download"]], "s3": [["Claudeアプリ", "https://claude.com/download"]], "s4": [["Claudeアプリ", "https://claude.com/download"]], "s5": [["Meta for Developers", "https://developers.facebook.com/apps"], ["GitHub 新規作成", "https://github.com/new"], ["ntfy", "https://ntfy.sh/"]], "s6": [["Facebookページ作成", "https://www.facebook.com/pages/create"], ["Meta for Developers", "https://developers.facebook.com/apps"], ["GitHub 新規作成", "https://github.com/new"]], "s7": [["Claude 新しいチャット", "https://claude.ai/new"], ["Python（必要なとき）", "https://www.python.org/downloads/"]], "s8": [["Ollama", "https://ollama.com/download"], ["VOICEVOX", "https://voicevox.hiroshiba.jp/"], ["Claude Code", "https://code.claude.com"]], "a1": [["楽天アフィリエイト", "https://affiliate.rakuten.co.jp/"], ["楽天ROOM", "https://room.rakuten.co.jp/"]], "a2": [["CapCut", "https://www.capcut.com/"]], "a3": [["Canva", "https://www.canva.com/"]], "a4": [["Claude プロジェクト", "https://claude.ai/projects"]], "a5": [["LINE Creators Market", "https://creator.line.me/ja/"]]};
  var lkey = m ? 's' + n : (ma ? 'a' + n : 'rules');
  var lst = document.createElement('style');
  lst.textContent = '.chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:14px 0 4px}.chips span{font-size:12px;color:#a89a8c}.chips a{font-size:13px;font-weight:800;color:#ffb066;text-decoration:none;border:1px solid #5a3415;border-radius:99px;padding:6px 11px;background:#15110d}a.k.lk{text-decoration:underline;text-underline-offset:3px}a.k.lk::after{content:" ↗";font-size:.85em}';
  document.head.appendChild(lst);
  if (false && LK[lkey]) {  /* 使うサイトの列は表示しない（本文の文字にリンクあり） */
    var ch = document.createElement('div'); ch.className = 'chips';
    ch.innerHTML = '<span>このSTEPで使うサイト：</span>' + LK[lkey].map(function (l) { return '<a href="' + l[1] + '" target="_blank" rel="noopener">' + l[0] + ' ↗</a>'; }).join('');
    var ht = document.querySelector('.ht'); if (ht) ht.appendChild(ch);
  }
  (function () {
    var ht = document.querySelector('.ht'); if (!ht || isRules) return;
    var r = document.createElement('div'); r.className = 'chips';
    /* ルールのボタンは出さない（目次から開ける） */
    if (m && n === 5) {
      var nb = document.createElement('div');
      nb.style.cssText = 'margin:12px 0 0;padding:12px 14px;border-radius:12px;border:1.5px solid #ff8a24;background:#1d140b;color:#ffcf99;font-size:14px;line-height:1.6';
      nb.innerHTML = '📕 <b>投稿を始める前に</b>、<a href="rules.html" style="color:#ffb066;font-weight:800">はじめに読むルール</a>の最後のクイズ5問を確認してね（著作権・#PR・うそを書かない）';
      ht.appendChild(nb);
    }
  })();
  [].forEach.call(document.querySelectorAll('span.k'), function (e) {
    var t = (e.textContent || '').trim();
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/[A-Za-z0-9._\/-]*)?$/.test(t)) return;
    if (/\.(py|csv|mp4|mov|txt|json|yml|yaml|srt|md|png|jpg|html|js)$/i.test(t) || t[0] === '.') return;
    var a = document.createElement('a'); a.className = 'k lk'; a.href = 'https://' + (t === 'claude.ai' ? 'claude.ai/new' : t); a.target = '_blank'; a.rel = 'noopener'; a.textContent = t;
    e.replaceWith(a);
  });

  var css = document.createElement('style');
  css.textContent =
    '.ck{display:flex;align-items:center;justify-content:center;gap:10px;margin:12px 0 4px;padding:13px;border-radius:14px;border:2px dashed #ff8a24;color:#ffb066;font-weight:900;font-size:16px;background:rgba(255,138,36,.06);cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}' +
    '.ck i{width:24px;height:24px;border-radius:7px;border:2.5px solid #ff8a24;display:inline-block;font-style:normal;line-height:20px;text-align:center}' +
    '.ck.on{border-style:solid;background:#ff7a12;color:#fff;border-color:#ff7a12;box-shadow:0 0 18px rgba(255,122,18,.55)}' +
    '.ck.on i{background:#fff;border-color:#fff;color:#ff6a00}' +
    '.fin{margin:26px 0 30px;padding:20px 16px;border-radius:20px;text-align:center;border:2px solid #333;background:#111}' +
    '.fin .t{font-size:15px;color:#aaa;font-weight:700;margin-bottom:12px}' +
    '.fin .b{display:block;width:100%;border:0;padding:18px;border-radius:16px;font-size:19px;font-weight:900;background:#333;color:#777;font-family:inherit}' +
    '.fin.on{border-color:#ff8a24;box-shadow:0 0 30px rgba(255,138,36,.45);background:linear-gradient(180deg,#1d0f05,#0b0705)}' +
    '.fin.on .t{color:#ffcf99}' +
    '.fin.on .b{background:linear-gradient(135deg,#ffb04a,#ff5a00);color:#fff;box-shadow:0 0 24px rgba(255,106,0,.7);cursor:pointer}' +
    '.fin .s{margin-top:10px;font-size:13px;color:#ffb066;min-height:1em}';
  document.head.appendChild(css);

  var NXT = (function () {
    var u = 'index.html', id = '';
    if (m) { if (n < 8) { u = 'step' + (n + 1) + '-' + os + '.html'; id = 's' + (n + 1); } else { u = 'a1.html'; id = 'a1'; } }
    else if (ma && n < 6) { var nn = n + 1 === 2 ? 3 : n + 1; u = 'a' + nn + '.html'; id = 'a' + nn; }
    return [u, id && NM[id] ? '次は ' + NM[id] + ' へ' : '講座トップへ'];
  })();
  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}

  var secs = [].slice.call(document.querySelectorAll('.sec'));
  var total = secs.length;
  var fin = document.createElement('div');
  fin.className = 'fin';
  var goal = document.querySelector('.goal');
  if (goal) goal.replaceWith(fin); else secs[total - 1].after(fin);

  function done() { return secs.filter(function (s) { return s.classList.contains('done'); }).length; }
  function save() {
    var a = secs.map(function (s) { return s.classList.contains('done') ? 1 : 0; });
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {}
    if (window.nxSync) nxSync.push();
  }
  function render() {
    var d = done(), all = d >= total;
    var pc = document.getElementById('pc2'); if (pc) pc.textContent = '✓ ' + d + ' / ' + total;
    var pb = document.getElementById('pb2'); if (pb) pb.style.width = (d / total * 100) + '%';
    fin.className = 'fin' + (all ? ' on' : '');
    fin.innerHTML = all
      ? (isRules ? '<div class="t">🎉 ルールを確認できました！</div><button class="b" id="clr">講座にもどる ▶</button><div class="s" id="st"></div>' : '<div class="t">🎉 ぜんぶチェックできました！</div><button class="b" id="clr">' + LBL + ' クリア！ ' + NXT[1] + ' ▶</button><div class="s" id="st"></div>')
      : '<div class="t">ぜんぶチェックすると、ここにボタンが出ます（あと' + (total - d) + 'つ）</div><span class="b">🔒 ' + LBL + ' クリア</span>';
    if (all) document.getElementById('clr').onclick = isRules ? function () { if (window.liff && ready && liff.isInClient()) liff.closeWindow(); else history.back(); } : goNext;
  }
  secs.forEach(function (s, i) {
    var c = document.createElement('div');
    c.className = 'ck';
    function paint() {
      var on = s.classList.contains('done');
      c.classList.toggle('on', on);
      c.innerHTML = on ? '<i>✓</i>できた！' : '<i></i>ここまでできたらタップ';
    }
    if (saved[i]) s.classList.add('done');
    paint();
    c.onclick = function () { s.classList.toggle('done'); paint(); save(); render(); };
    s.appendChild(c);
  });
  // スクロールで数字を書きかえる元の処理を、見えないダミーに向ける
  ['pc', 'pb'].forEach(function (id) {
    var e = document.getElementById(id); if (!e) return;
    e.id = id + '2';
    var d = document.createElement('i'); d.id = id; d.style.display = 'none'; document.body.appendChild(d);
  });
  render();

  var ready = false;
  function goNext() {
    var st = document.getElementById('st'), b = document.getElementById('clr');
    b.disabled = true; st.textContent = '次へ進みます…';
    location.href = NXT[0];
  }
  function send() {
    var st = document.getElementById('st'), b = document.getElementById('clr');
    b.disabled = true; st.textContent = '送っています…';
    talk(MSG, function () { st.textContent = '送りました！LINEにもどります'; }, function () { b.disabled = false; });
  }
  function talk(text, ok, ng) {
    if (window.liff && ready && liff.isInClient()) {
      liff.sendMessages([{ type: 'text', text: text }]).then(function () {
        if (ok) ok();
        setTimeout(function () { liff.closeWindow(); }, 600);
      }).catch(function () { if (ng) ng(); fallback(text); });
    } else { fallback(text); }
  }
  function fallback(text) {
    location.href = 'https://line.me/R/oaMessage/' + encodeURIComponent(OA) + '/?' + encodeURIComponent(text);
  }

  /* 🆘 困ったボタン（右下に浮かぶ）＋下から出る選択肢 */
  var sc = document.createElement('style');
  sc.textContent =
    '.sos{position:fixed;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:50;background:#e5322d;color:#fff;border:3px solid #fff;border-radius:40px;padding:12px 18px;font-weight:900;font-size:16px;font-family:inherit;box-shadow:0 0 18px rgba(229,50,45,.6);-webkit-tap-highlight-color:transparent}' +
    '.sosbg{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:60;display:none}' +
    '.sossh{position:fixed;left:0;right:0;bottom:0;z-index:61;background:#1d1d22;border-radius:22px 22px 0 0;border-top:3px solid #e5322d;padding:18px 16px calc(20px + env(safe-area-inset-bottom));transform:translateY(105%);transition:transform .25s}' +
    '.sossh.on{transform:none}.sosbg.on{display:block}' +
    '.sossh .t{font-weight:900;font-size:18px;color:#fff;margin-bottom:4px}.sossh .u{font-size:13px;color:#aaa;margin-bottom:10px}' +
    '.sossh button{display:block;width:100%;text-align:left;background:#2a2a30;color:#fff;border:0;border-radius:12px;padding:15px 14px;margin:8px 0;font-size:16px;font-weight:700;font-family:inherit}' +
    '.sossh .x{background:none;color:#888;text-align:center;font-size:14px;margin-top:4px}';
  document.head.appendChild(sc);
  var sb = document.createElement('button'); sb.className = 'sos'; sb.textContent = '🆘 困った';
  var bg = document.createElement('div'); bg.className = 'sosbg';
  var sh = document.createElement('div'); sh.className = 'sossh';
  var tg = '（' + LBL + '）';
  sh.innerHTML = '<div class="t">🆘 どうしましたか？</div><div class="u">選ぶとLINEにそのまま送られます</div>' +
    '<button data-m="🆘 Claudeに聞きたい' + tg + '">💬 Claudeに聞きたい（聞き方の文）</button>' +
    '<button data-m="🆘 担当に相談したい' + tg + '">🙋 担当に相談したい</button>' +
    '<button class="x">とじる</button>';
  function op(v) { sh.classList.toggle('on', v); bg.classList.toggle('on', v); }
  sb.onclick = function () { op(true); };
  bg.onclick = function () { op(false); };
  sh.onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (!b.dataset.m) return op(false);
    b.textContent = '送っています…';
    talk(b.dataset.m);
  };
  document.body.appendChild(bg); document.body.appendChild(sh); document.body.appendChild(sb);
  var fs = document.createElement('style'); fs.textContent = '.fin{margin-bottom:90px}'; document.head.appendChild(fs);

  var sdk = document.createElement('script');
  sdk.src = 'https://static.line-scdn.net/liff/edge/2/sdk.js';
  sdk.onload = function () {
    liff.init({ liffId: LIFF_ID }).then(function () { ready = true; }).catch(function () {});
  };
  document.head.appendChild(sdk);
  var nxs = document.createElement('script'); nxs.src = '../nxsync.js?v=4'; document.head.appendChild(nxs);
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
      var t = mk.getAttribute('data-tpl') || tpl;
      ins.forEach(function (i) { var v = (i.value || '').trim() || i.getAttribute('placeholder') || ''; t = t.split('{' + i.getAttribute('data-k') + '}').join(v); });
      out.textContent = nxMeWrap(t);
    }
    ins.forEach(function (i) { i.addEventListener('input', upd); i.addEventListener('change', upd); });
    mk._upd = upd;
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

/* 「→」で長くつながった説明を、線でつなぐリストにする（A案） */
(function () {
  function go() {
    var st = document.createElement('style');
    st.textContent = '.fl{list-style:none;margin:6px 0 8px;padding:0}.fl li{position:relative;padding:5px 0 5px 22px;font-size:14.5px;line-height:1.6;color:#e6e6e6}.fl li:before{content:"";position:absolute;left:6px;top:13px;width:7px;height:7px;border-radius:50%;background:#ff7a12}.fl li:not(:last-child):after{content:"";position:absolute;left:9px;top:22px;bottom:-6px;width:1px;background:#ff7a1266}.fl b{color:#ffcf99}.fl+.flr{font-size:13px;color:#aaa;line-height:1.6}';
    document.head.appendChild(st);
    [].forEach.call(document.querySelectorAll('.ins .d'), function (d) {
      if (d.querySelector('.fl')) return;
      var h = d.innerHTML, k = h.search(/<br\s*\/?>/i), a = k < 0 ? h : h.slice(0, k), rest = k < 0 ? '' : h.slice(k);
      var parts = a.split('→').map(function (x) { return x.trim(); }).filter(Boolean);
      if (parts.length < 3) return;
      var ul = document.createElement('ul'); ul.className = 'fl';
      ul.innerHTML = parts.map(function (p) { return '<li>' + p + '</li>'; }).join('');
      d.innerHTML = ''; d.appendChild(ul);
      if (rest) { var r = document.createElement('div'); r.className = 'flr'; r.innerHTML = rest.replace(/^<br\s*\/?>/i, ''); d.appendChild(r); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* ⚠️や小さい補足を、左に色の線の帯にする（B案） */
(function () {
  function go() {
    var st = document.createElement('style');
    st.textContent = '.nt{display:block;margin:8px 0 4px;padding:6px 10px 6px 12px;border-left:4px solid #4a8ad8;background:#0f1622;border-radius:0 8px 8px 0;font-size:14px!important;line-height:1.6;color:#e8eef8!important}.nt.w{border-left-color:#ff5a3a;background:#221210;color:#ffe6e0!important}.nt b{color:#fff!important}';
    document.head.appendChild(st);
    [].slice.call(document.querySelectorAll('.ins .d small, .flr')).filter(function (e) {
      return !(e.classList.contains('flr') && e.querySelector('small'));
    }).forEach(function (e) {
      e.classList.add('nt'); if (/⚠/.test(e.textContent)) e.classList.add('w');
      var p = e.previousSibling; if (p && p.nodeName === 'BR') p.remove();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 0); }); else setTimeout(go, 0);
})();

/* STEPの見出し：黒×光る数字（B1案）＋手順との差 */
(function () {
  var st = document.createElement('style');
  st.textContent = '.sec>.st{display:flex!important;align-items:center;gap:10px;background:linear-gradient(120deg,#1a0f08 0%,#2b1406 45%,#ff6a00 140%);color:#fff!important;font-size:19px!important;margin:-14px -14px 12px!important;padding:14px 16px!important;border-radius:16px 16px 0 0;border-bottom:2px solid #ff7a12;box-shadow:inset 0 -18px 30px -24px #ff7a12}' +
    '.sec>.st b{background:none!important;box-shadow:none!important;color:#ff8a24!important;font-size:30px!important;font-weight:900;font-style:italic;width:auto!important;min-width:0!important;height:auto!important;letter-spacing:-1px;text-shadow:0 0 14px #ff6a0099}' +
    '.ins .t{font-size:15px!important}.ins .d{font-size:13.5px!important;color:#cfcfcf!important}';
  (document.head || document.documentElement).appendChild(st);
})();

/* 全体デザイン：ネオン・ガラス＋手順カード（A＋C案） */
(function () {
  var st = document.createElement('style');
  st.textContent = 'body{background:radial-gradient(900px 500px at 90% 10%,#3a1a05 0%,transparent 60%),radial-gradient(700px 600px at 0% 70%,#20102a 0%,transparent 60%),#06060a!important;background-attachment:fixed!important}' +
    '.ht h1{background:linear-gradient(100deg,#fff 30%,#ffb36b 70%,#ff6a00);-webkit-background-clip:text;background-clip:text;color:transparent!important;font-size:34px!important;filter:drop-shadow(0 0 12px #ff6a0055)}.ht .s{color:#ffb36b!important;letter-spacing:.12em}' +
    '.sec{border:1.5px solid transparent!important;background:linear-gradient(rgba(18,14,12,.92),rgba(18,14,12,.92)) padding-box,linear-gradient(135deg,#ffb04a,#ff5a00 35%,#2a2a30 65%,#ff7a12) border-box!important;box-shadow:0 0 34px -10px #ff6a0077!important;border-radius:20px!important}' +
    '.ins>li{background:#18181d;border:0!important;border-radius:14px;padding:12px!important;margin:10px 0}.ins .t:before{background:#0a0a0c!important;border:2px solid #ff8a24!important;color:#ffb36b!important;box-shadow:0 0 12px #ff6a00aa;border-radius:8px!important}ol.ins{border-left-color:#ff8a24aa!important}';
  (document.head || document.documentElement).appendChild(st);
})();

/* 説明の短い行：番号つきの線（A1案）。→ が1つでも、長めの説明・箇条書きもリストにする */
(function () {
  function go() {
    var st = document.createElement('style');
    st.textContent = '.fl{counter-reset:fx}.fl li{counter-increment:fx;padding:7px 0 7px 30px!important;font-size:15.5px!important;line-height:1.5}.fl li:before{content:counter(fx)!important;width:18px!important;height:18px!important;left:0!important;top:9px!important;border-radius:50%;background:#2a1a0e!important;border:1.5px solid #ff7a12;color:#ffb36b;font-size:11px;font-weight:900;display:grid;place-items:center}.fl li:not(:last-child):after{left:9px!important;top:28px!important;background:#ff7a1288!important;width:2px!important}.fl b{color:#ffb36b!important;font-size:16px}.do .fl{margin:4px 0 2px}.do>li>.fl li{color:#e6e6e6}';
    document.head.appendChild(st);
    function conv(el, min) {
      if (el.querySelector('.fl,.copy,.cmd,img')) return;
      var h = el.innerHTML, k = h.search(/<br\s*\/?>/i), a = k < 0 ? h : h.slice(0, k), rest = k < 0 ? '' : h.slice(k);
      var parts = a.split('→').map(function (x) { return x.trim(); }).filter(Boolean);
      var txt = a.replace(/<[^>]+>/g, '');
      if (parts.length < 2 || (parts.length === 2 && txt.length < min)) return;
      var ul = document.createElement('ul'); ul.className = 'fl';
      ul.innerHTML = parts.map(function (p) { return '<li>' + p + '</li>'; }).join('');
      el.innerHTML = ''; el.appendChild(ul);
      if (rest) { var r = document.createElement('div'); r.className = 'flr'; r.innerHTML = rest.replace(/^<br\s*\/?>/i, ''); el.appendChild(r); }
    }
    [].forEach.call(document.querySelectorAll('.ins .d'), function (d) { conv(d, 22); });
    [].forEach.call(document.querySelectorAll('.tx .do > li'), function (d) { conv(d, 22); });
    [].slice.call(document.querySelectorAll('.flr')).forEach(function (e) {
      if (e.classList.contains('nt') || e.querySelector('small')) return;
      e.classList.add('nt'); if (/⚠/.test(e.textContent)) e.classList.add('w');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 0); }); else setTimeout(go, 0);
})();

/* 🔗 使うサイト・📋 頼み文・🆘 を下のバーにまとめる（A案） */
(function () {
  function go() {
    var secs = document.querySelectorAll('.sec[data-n]'); if (!secs.length) return;
    var C = '①②③④⑤⑥⑦⑧⑨⑩';
    function num(el) { var s = el.closest('.sec[data-n]'); return s ? C[+s.dataset.n - 1] || '' : ''; }
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    var links = [], seen = {};
    function addL(url, name, el) {
      var key = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
      if (seen[key]) { if (seen[key].w.indexOf(num(el)) < 0) seen[key].w += num(el); return; }
      seen[key] = { u: url, n: name, w: num(el) }; links.push(seen[key]);
    }
    [].forEach.call(document.querySelectorAll('.sec a[href^="http"]'), function (a) {
      if (a.classList.contains('insl') || /img\/shots/.test(a.href)) return;
      addL(a.href, a.textContent.replace(/[↗\s]+$/, '').trim() || a.href, a);
    });
    [].forEach.call(document.querySelectorAll('.sec .k'), function (k) {
      var t = k.textContent.trim(); if (!/^[a-z0-9.-]+\.(com|jp|io|co\.jp|app|net|org)(\/\S*)?$/i.test(t)) return;
      addL('https://' + t, t, k);
    });
    var copies = [];
    [].forEach.call(document.querySelectorAll('.sec .copy > span:not(.mko), .sec .copy > span#rkp, .sec .cmd > span'), function (sp) {
      copies.push({ el: sp, w: num(sp) });
    });
    if (!links.length && !copies.length) return;
    var st = document.createElement('style');
    st.textContent = '.nxbar{position:fixed;left:0;right:0;bottom:0;z-index:55;background:rgba(10,8,6,.94);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-top:1.5px solid #ff7a12;padding:9px 10px calc(9px + env(safe-area-inset-bottom));display:flex;gap:8px}' +
      '.nxbar button{flex:1;border-radius:12px;padding:11px 4px;font-weight:900;font-size:14px;font-family:inherit;border:1.5px solid #ff7a12;background:#22190f;color:#ffcf9e}.nxbar .b1{background:#ff7a12;color:#fff}.nxbar .b3{flex:0 0 92px;background:#e5322d;border-color:#e5322d;color:#fff}' +
      'body{padding-bottom:84px!important}.sos{display:none!important}' +
      '.nxsh{position:fixed;left:8px;right:8px;bottom:calc(72px + env(safe-area-inset-bottom));z-index:56;max-height:62vh;overflow:auto;background:#15110d;border:1.5px solid #ff7a12;border-radius:16px;padding:12px;box-shadow:0 -10px 30px #000c;display:none}.nxsh.on{display:block}' +
      '.nxsh h5{margin:0 0 6px;color:#ffb066;font-size:14px;font-weight:900;display:flex;justify-content:space-between}.nxsh h5 i{font-style:normal;color:#888;font-size:12px;cursor:pointer}' +
      '.nxsh a,.nxsh .cp{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#0b0b0d;border:1px solid #3a2a1a;border-radius:10px;padding:9px 10px;margin-top:6px;color:#eee;font-size:13.5px;text-decoration:none}' +
      '.nxsh a b,.nxsh .cp b{color:#fff;display:block;word-break:break-all}.nxsh small{color:#999}.nxsh a em,.nxsh .cp em{font-style:normal;color:#ff8a24;font-weight:900;white-space:nowrap}.nxsh .cp span{flex:1;min-width:0}.nxsh .cp b{font-weight:600;font-size:13px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}';
    document.head.appendChild(st);
    var bar = document.createElement('div'); bar.className = 'nxbar';
    bar.innerHTML = (links.length ? '<button class="b1" data-o="l">🔗 使うサイト</button>' : '') + (copies.length ? '<button class="b2" data-o="c">📋 頼み文</button>' : '') + '<button class="b3" data-o="s">🆘 困った</button>';
    var sh = document.createElement('div'); sh.className = 'nxsh';
    function show(k) {
      if (sh.classList.contains('on') && sh.dataset.k === k) { sh.classList.remove('on'); return; }
      sh.dataset.k = k;
      if (k === 'l') sh.innerHTML = '<h5>🔗 このページで使うサイト<i data-x>とじる</i></h5>' + links.map(function (l) { return '<a href="' + esc(l.u) + '" target="_blank" rel="noopener"><span><b>' + esc(l.n) + '</b><small>' + (l.w ? l.w + 'で使う' : '') + '</small></span><em>開く ↗</em></a>'; }).join('');
      else sh.innerHTML = '<h5>📋 このページの頼み文<i data-x>とじる</i></h5>' + copies.map(function (c, i) { return '<div class="cp" data-i="' + i + '"><span><small>' + (c.w ? c.w + 'で使う' : '') + '</small><b>' + esc(c.el.innerText.trim()) + '</b></span><em>コピー</em></div>'; }).join('');
      sh.classList.add('on');
    }
    bar.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.o === 's') { sh.classList.remove('on'); var s = document.querySelector('.sos'); if (s) s.click(); return; }
      show(b.dataset.o);
    };
    sh.onclick = function (e) {
      if (e.target.closest('[data-x]')) { sh.classList.remove('on'); return; }
      var c = e.target.closest('.cp'); if (!c) return;
      var t = copies[+c.dataset.i].el.innerText, em = c.querySelector('em');
      var ok = function () { em.textContent = '✓ コピー済み'; setTimeout(function () { em.textContent = 'コピー'; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { fb(t); ok(); }); else { fb(t); ok(); }
    };
    function fb(t) { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
    document.body.appendChild(sh); document.body.appendChild(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 50); }); else setTimeout(go, 50);
})();

/* ✍️ 自分で作るモード（おまかせ／自分で作る の切りかえ・穴うめ） */
(function () {
  var C = {
    s5: { sec: 3, what: 'Threadsの投稿',
      flow: ['1行目で止める', '共感', '役立つ中身', '最後に問いかけ'],
      tips: ['<b>1行目</b>で手を止めさせる（数字・意外なこと）', '1投稿＝<b>1つの話</b>。長くても300文字くらい', '最後に<b>問いかけ</b>（「あなたはどう？」）でコメントが増える', '<b>同じ時間</b>に毎日出すと見てもらいやすい'],
      warn: ['人の投稿や記事の<b>丸写し</b>はしない', '「必ず稼げる」など<b>言いすぎ</b>は使わない', '宣伝をふくむときは<b>#PR</b>'],
      f: [['hk', 'つかみ', '1行目。手を止めさせる', '例：AIに家事の段取りを任せたら30分浮いた'], ['nm', '共感', '読む人の「あるある」', '例：毎朝バタバタで自分の時間ゼロ…'], ['bd', '中身', '役立つこと・やったこと', '例：「今日の献立と買い物リスト」と聞くだけ'], ['q', '問いかけ', '最後のひとこと', '例：あなたは何に一番時間を取られてる？']],
      tpl: '{hk}\n\n{nm}\n\n{bd}\n\n{q}',
      after: '気に入ったら「この投稿を posts.csv に足して」と Claude Code に送ればOK' },
    s6: { sec: 4, what: 'Instagramの投稿',
      flow: ['画像で止める', 'キャプション1行目', '中身', '保存・フォローの声かけ'],
      tips: ['<b>画像の文字</b>は大きく10文字くらい', 'キャプションの<b>1行目</b>が「続きを読む」の前に出る', '最後に「<b>保存しておいてね</b>」で保存がふえる', 'ハッシュタグは<b>5〜10個</b>、内容に合うものだけ'],
      warn: ['人の写真・イラストを<b>勝手に使わない</b>', 'キャプションのリンクは押せない →「プロフィールのリンクから」', '宣伝をふくむときは<b>#PR</b>'],
      f: [['im', '画像の文字', '10文字くらい', '例：家事が30分へる3つのコツ'], ['hk', 'キャプション1行目', '続きを読みたくなる1行', '例：毎日の家事、AIに半分まかせてます'], ['bd', '中身', '箇条書きでもOK', '例：①献立 ②買い物リスト ③段取り'], ['cta', '声かけ', '最後のひとこと', '例：あとで見返せるように保存してね'], ['tg', 'ハッシュタグ', '5〜10個', '例：#時短家事 #AI活用 #ママの時間']],
      tpl: '【画像の文字】{im}\n\n{hk}\n\n{bd}\n\n{cta}\n\n{tg}',
      after: '気に入ったら「この投稿を insta-bot の投稿リストに足して」と送ればOK' },
    a3: { sec: 3, what: '画像の文字',
      flow: ['大きいタイトル', 'ひとこと', '見る人の得'],
      tips: ['タイトルは<b>10文字くらい</b>。遠くからでも読める大きさ', '1枚に<b>言いたいことは1つ</b>', '色は<b>2〜3色まで</b>。毎回同じ色でそろえる'],
      warn: ['人の写真・イラスト・ロゴを<b>勝手に使わない</b>', 'フォントは<b>商用OK</b>のものを'],
      f: [['tt', 'タイトル', '10文字くらい', '例：家事が30分へる'], ['sb', 'ひとこと', 'タイトルの下に小さく', '例：AIに聞くだけの3ステップ']],
      tpl: '{tt},{sb}',
      after: '1行が画像1枚。できたら「この行を texts.csv に足して作って」と送ればOK' },
  };
  function go() {
    var id = (typeof ID !== 'undefined' && ID) || ((location.pathname.match(/\/(step(\d)-|a(\d)\.html)/) || [])[0] || '');
    var mm = location.pathname.match(/\/step(\d)-/), ma = location.pathname.match(/\/a(\d)\.html/);
    id = mm ? 's' + mm[1] : (ma ? 'a' + ma[1] : '');
    var c = C[id]; if (!c || !/\/p\//.test(location.pathname)) return;
    var sec = document.querySelector('.sec[data-n="' + c.sec + '"]'); if (!sec || sec.querySelector('.tb')) return;
    var st = sec.querySelector('.st'), om = document.createElement('div'); om.id = 'om';
    var ck = sec.querySelector(':scope > .ck');
    while (st.nextSibling && st.nextSibling !== ck) om.appendChild(st.nextSibling);
    var K = 'nx_self_' + id, V = {}; try { V = JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) {}
    function esc(t) { return String(t).replace(/[&<>"]/g, function (x) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]; }); }
    var jb = document.createElement('div'); jb.id = 'jb'; jb.style.display = 'none';
    jb.innerHTML = '<div class="pt"><h6>📈 伸びる流れ</h6><div class="flow">' + c.flow.map(function (x) { return '<span>' + x + '</span>'; }).join('<i>›</i>') + '</div><ul>' + c.tips.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
      '<div class="pt"><h6>⚠️ 気をつけること</h6>' + c.warn.map(function (x) { return '<div class="okc"><i>✓</i>' + x + '</div>'; }).join('') + '</div>' +
      '<div class="pt"><h6>📝 穴うめで作る</h6><div class="tx"><div class="note">上から順に、空いているところに書くだけ。下に' + c.what + 'ができあがります</div></div>' +
      c.f.map(function (f, i) { return '<label class="fl2"><em>' + (i + 1) + '</em>' + f[1] + (f[2] ? '<small>' + f[2] + '</small>' : '') + '</label><input class="fj" data-k="' + f[0] + '" placeholder="' + esc(f[3]) + '">'; }).join('') +
      '<div class="pvh">👇 できあがり（自動）</div><div class="copy"><button type="button" class="sjc">コピー</button><span class="sjpv" style="white-space:pre-wrap"></span></div></div>' +
      '<div class="pt"><h6>🤖 書けたら Claude にチェック（自動で入ります）</h6><div class="copy"><button type="button" class="sjc">コピー</button><span class="sjck" style="white-space:pre-wrap"></span></div><div class="tx"><div class="note">' + c.after + '</div></div></div>';
    var tb = document.createElement('div'); tb.className = 'tb';
    tb.innerHTML = '<button type="button" data-m="om" class="on">🤖 おまかせ</button><button type="button" data-m="jb">✍️ 自分で作る</button>';
    st.after(tb); tb.after(om); om.after(jb);
    function build() {
      var t = c.tpl.replace(/\{(\w+)\}/g, function (_, k) { var v = (V[k] || '').trim(); var f = c.f.filter(function (x) { return x[0] === k; })[0]; return v || '□ ' + (f ? f[1] : k); });
      jb.querySelector('.sjpv').textContent = t;
      var any = c.f.some(function (f) { return (V[f[0]] || '').trim(); });
      jb.querySelector('.sjck').textContent = '私が自分で作った' + c.what + 'です。\n・伸びやすい形か（' + c.flow.join('→') + '）\n・ルール違反（丸写し・言いすぎ・#PRがない など）がないか\nを見て、直したほうがいいところと、よくした案を3つください。\n\n' + (any ? t : '□（上の穴うめを書くと、ここに自動で入ります）');
    }
    [].forEach.call(jb.querySelectorAll('.fj'), function (i) {
      i.value = V[i.dataset.k] || '';
      i.addEventListener('input', function () { V[i.dataset.k] = i.value; try { localStorage.setItem(K, JSON.stringify(V)); } catch (e) {} build(); });
    });
    jb.addEventListener('click', function (e) { var b = e.target.closest('.sjc'); if (!b) return; var t = b.parentNode.querySelector('span').textContent; if (window.cp) { cp(b); } else if (navigator.clipboard) navigator.clipboard.writeText(t); });
    function set(m) { [].forEach.call(tb.querySelectorAll('button'), function (b) { b.classList.toggle('on', b.dataset.m === m); }); om.style.display = m === 'om' ? '' : 'none'; jb.style.display = m === 'jb' ? '' : 'none'; try { localStorage.setItem(K + '_m', m); } catch (e) {} }
    tb.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) set(b.dataset.m); });
    var m = 'om'; try { m = localStorage.getItem(K + '_m') || 'om'; } catch (e) {} set(m); build();
    var s = document.createElement('style');
    s.textContent = '.tb{display:flex;margin:0 0 12px;background:#0b0b0d;border:1px solid #3a2a1a;border-radius:12px;padding:4px;gap:4px}.tb button{flex:1;padding:10px;border-radius:9px;font-weight:900;font-size:14px;color:#aaa;background:none;border:0;font-family:inherit}.tb .on{background:#ff7a12;color:#fff}' +
      '#jb,#jb *{text-align:left}.pt{background:#15110d;border:1px solid #3a2a1a;border-radius:12px;padding:10px 12px;margin:10px 0}.pt h6{margin:0 0 6px;color:#ffb066;font-size:15px}.pt ul{margin:0;padding-left:18px}.pt li{color:#ddd;font-size:13.5px;line-height:1.65;margin:3px 0}.pt li b,.okc b{color:#ffcf99}' +
      '.flow{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin:4px 0 8px}.flow span{background:#22190f;border:1px solid #6b4a26;border-radius:10px;padding:6px 9px;font-size:12.5px;color:#ffe2c2;font-weight:800}.flow i{color:#ff8a24;font-style:normal;font-weight:900}' +
      '.okc{display:flex;gap:7px;align-items:flex-start;color:#ddd;font-size:13.5px;line-height:1.6;margin:4px 0}.okc i{font-style:normal;color:#3fb950;font-weight:900}.pt .copy{margin:6px 0}' +
      '.fl2{display:flex;gap:6px;align-items:baseline;flex-wrap:wrap;color:#ffcf99;font-weight:900;font-size:14px;margin:10px 0 4px}.fl2 em{font-style:normal;background:#ff7a12;color:#fff;border-radius:6px;padding:0 7px;font-size:12px}.fl2 small{color:#999;font-weight:600;font-size:12px}' +
      '.fj{width:100%;box-sizing:border-box;background:#0b0b0d;color:#fff;border:1.5px solid #555;border-radius:9px;padding:9px 10px;font-size:15px;font-family:inherit}.fj:focus{outline:none;border-color:#ff8a24}.pvh{margin:12px 0 0;color:#9ee6b0;font-weight:900;font-size:13px}';
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 120); }); else setTimeout(go, 120);
})();

/* 💻 PC用レイアウト（幅1100px以上だけ）：左に目次、手順の中は説明と写真を横に並べる。携帯は今のまま */
(function () {
  try {
    if (window.__nxPC) return; window.__nxPC = 1;
    var mq = window.matchMedia && matchMedia('(min-width:1100px)');
    var st = document.createElement('style');
    st.textContent = '@media (min-width:1100px){' +
      '.wrap{max-width:1260px!important;display:grid!important;grid-template-columns:250px minmax(0,1fr);column-gap:40px;padding:0 36px 120px!important;box-sizing:border-box}' +
      '.wrap>*{grid-column:2;min-width:0}' +
      '.wrap>.top{grid-column:1/-1}' +
      '#nxnav{display:block!important;grid-column:1;grid-row:2/span 999;position:sticky;top:70px;align-self:start;max-height:calc(100vh - 150px);overflow:auto;padding:18px 0 0}' +
      '.hero{max-height:300px;overflow:hidden;border-radius:18px}.hero img{width:100%;height:300px;object-fit:cover}' +
      '.sec>.insl,.sec>a.insl{max-width:760px}' +
      '.nxrow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);column-gap:26px;align-items:start}' +
      '.nxrow>.nxim{display:flex;flex-direction:column;gap:10px}.nxrow>.nxim .insl{margin-top:0}' +
      '.ins>li>.nxrow{margin-top:2px}' +
      '}' +
      '#nxnav{display:none}' +
      '#nxnav .nxnh{font-size:12.5px;color:#ff8a24;font-weight:800;margin-bottom:2px}' +
      '#nxnav .nxnt{font-size:19px;font-weight:900;color:#fff;margin-bottom:14px;line-height:1.35}' +
      '#nxnav a{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;font-size:13.5px;color:#bbb;text-decoration:none;margin-bottom:3px;border:1px solid transparent;line-height:1.4}' +
      '#nxnav a i{font-style:normal;flex:none;width:24px;height:24px;border-radius:50%;background:#222;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#ddd}' +
      '#nxnav a.dn i{background:#3fb950;color:#000}#nxnav a.on{background:#1d140c;border-color:#ff7a12;color:#fff}#nxnav a.on i{background:#ff7a12;color:#000}' +
      '#nxnav a:hover{background:#17120d}';
    document.head.appendChild(st);
    function go() {
      var wrap = document.querySelector('.wrap'); if (!wrap) return;
      var secs = [].slice.call(document.querySelectorAll('.sec[data-n]')); if (secs.length < 2) return;
      var nav = document.createElement('nav'); nav.id = 'nxnav';
      var t = document.querySelector('.ht h1, h1');
      var s = document.querySelector('.ht .s');
      nav.innerHTML = (s ? '<div class="nxnh"></div>' : '') + (t ? '<div class="nxnt"></div>' : '');
      if (s) nav.querySelector('.nxnh').textContent = s.textContent;
      if (t) nav.querySelector('.nxnt').textContent = t.textContent;
      var links = secs.map(function (sec, i) {
        if (!sec.id) sec.id = 'nxs' + (i + 1);
        var a = document.createElement('a'); a.href = '#' + sec.id;
        var stl = sec.querySelector('.st'), num = (stl && stl.querySelector('b')) ? stl.querySelector('b').textContent : String(i + 1);
        var txt = stl ? stl.textContent.replace(num, '').trim() : '手順' + (i + 1);
        a.innerHTML = '<i></i><span></span>'; a.querySelector('i').textContent = num; a.querySelector('span').textContent = txt;
        a.onclick = function (e) { e.preventDefault(); sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
        nav.appendChild(a); return a;
      });
      var top = wrap.querySelector('.top');
      if (top && top.nextSibling) wrap.insertBefore(nav, top.nextSibling); else wrap.insertBefore(nav, wrap.firstChild);
      function paint() { secs.forEach(function (sec, i) { var d = sec.classList.contains('done'); links[i].classList.toggle('dn', d); links[i].querySelector('i').textContent = d ? '✓' : (sec.querySelector('.st b') ? sec.querySelector('.st b').textContent : i + 1); }); }
      paint();
      if (window.MutationObserver) secs.forEach(function (sec) { new MutationObserver(paint).observe(sec, { attributes: true, attributeFilter: ['class'] }); });
      function cur() { var y = 140, c = 0; secs.forEach(function (sec, i) { if (sec.getBoundingClientRect().top < y) c = i; }); links.forEach(function (a, i) { a.classList.toggle('on', i === c); }); }
      addEventListener('scroll', cur, { passive: true }); cur();
      // 手順の中：説明（左）と写真（右）に分ける（PCのときだけ）
      if (mq && mq.matches) {
        [].forEach.call(document.querySelectorAll('.ins>li'), function (li) {
          var ims = [].filter.call(li.children, function (c) { return c.classList && c.classList.contains('insl'); });
          if (!ims.length || li.querySelector('.nxrow')) return;
          var row = document.createElement('div'); row.className = 'nxrow';
          var tx = document.createElement('div'); tx.className = 'nxtx';
          var im = document.createElement('div'); im.className = 'nxim';
          [].slice.call(li.childNodes).forEach(function (c) { (c.classList && c.classList.contains('insl') ? im : tx).appendChild(c); });
          row.appendChild(tx); row.appendChild(im); li.appendChild(row);
        });
      }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  } catch (e) {}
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
