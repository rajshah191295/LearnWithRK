/* HTML & CSS track: Foundations lessons (level 'core') + the small stage kit (window.HCK) that every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with K.finder).
 * Each lesson has one render function R(a, k) that paints the complete picture of step k (what is shown,
 * every text, every tone), so a jump or deep link lands on exactly the same picture as playback.
 * Markup and CSS shown on stage live under a `code` key, so they stay in English in Japanese.
 * The highlighter has no HTML/CSS mode, so the panel uses 'javascript' (CSS comments and quoted
 * attributes still colour); core.css relabels the panel tag "HTML · CSS".
 * Every class and id starts with hcx- (CSS: core.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var K = window.HCK = {
    I: I, svg: svg, wire: wire, esc: esc, TONES: TONES,
    box: function (id, x, y, w, html, tone, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + (tone || 'gray') + ' hidden' }); },
    chip: function (id, x, y, html, tone) { return I(id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }); },
    note: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'hcx-note ' + (tone || 'amber') + ' hidden' }); },
    raw: function (id, x, y, html, w, h) { return I(id, x, y, html, { w: w, h: h, cls: 'hidden' }); },
    moral: function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    code: function (s, id, dim) { return '<div class="hcx-code' + (dim ? ' hcx-dim' : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + esc(s) + '</div>'; },
    field: function (id, l, r, cls) { return '<div class="field' + (cls ? ' ' + cls : '') + '" id="' + id + '"><i>' + l + '</i><b>' + r + '</b></div>'; },
    mini: function (s, cls, id) { return '<span class="hcx-mini ' + (cls || '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + s + '</span>'; },
    /* show/hide (boxes) or draw/undraw (svg wires) */
    on: function (a, ids, cond) {
      String(ids).split(' ').forEach(function (id) {
        if (!id) return;
        var e = a.el(id);
        if (e && e.tagName.toLowerCase() === 'path') { if (cond) a.add(id, 'drawn'); else a.rm(id, 'drawn'); }
        else if (cond) a.show(id); else a.hide(id);
      });
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    cls: function (a, ids, c, cond) { if (cond) a.add(ids, c); else a.rm(ids, c); },
    /* line finder: K.finder(codeLines).ids('text a', 'text b') -> [indexes]; throws if a text is missing (named ids so the i18n extractor skips the texts) */
    finder: function (lines) {
      return { ids: function () {
        return Array.prototype.map.call(arguments, function (s) {
          var i = lines.indexOf(s);
          if (i < 0) i = lines.findIndex(function (l) { return l.indexOf(s) >= 0; });
          if (i < 0) throw new Error('html-css: no code line ' + s);
          return i;
        });
      } };
    },
    range: function (a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; },
    steps: function (R, rows) {
      return rows.map(function (r, k) {
        return { line: r[0], say: r[1], run: function (a) { R(a, k); if (r[3]) a.flash(r[3]); }, wait: r[2] || 3600 };
      });
    }
  };

  var S = [];

  /* ======================= 1. Semantic HTML ======================= */
  var C1 = { code: {
    before: ['<div class="top">', '<div class="menu">', '<div class="content">', '<div class="side">', '<div class="bottom">'],
    after: ['<header>', '<nav>', '<main>', '<aside>', '<footer>'],
    artB: '<div class="post">', artA: '<article>',
    roles: ['banner', 'navigation', 'main', 'complementary', 'contentinfo'],
    heads: [['h1', 'Komorebi Bakery'], ['h2', 'Seasonal Bread'], ['h3', 'Sakura Anpan']],
    divBtn: '<div onclick="add()">', realBtn: '<button type="button">',
    no: ['Tab ✗', 'Enter ✗', 'no role'], yes: ['Tab ✓', 'Enter ✓', 'role: button']
  } };
  var REV1 = [2, 3, 4, 5, 5], TONE1 = ['blue', 'purple', 'green', 'amber', 'blue'];
  if (C1.code.roles.length !== 5 || REV1.filter(function (r) { return r <= 5; }).length !== 5) throw new Error('semantic-html: data');
  var L1 = { code: [
    '<!-- before: only divs -->',
    '<div class="top">Komorebi Bakery</div>',
    '<div class="menu">…</div>',
    '<div class="content">…</div>',
    '',
    '<!-- after: semantic HTML -->',
    '<header>',
    '  <h1>Komorebi Bakery</h1>',
    '</header>',
    '<nav aria-label="Main">',
    '  <a href="/menu">Menu</a>',
    '  <a href="/shops">Shops</a>',
    '</nav>',
    '<main>',
    '  <article>',
    '    <h2>Seasonal Bread</h2>',
    '    <h3>Sakura Anpan</h3>',
    '    <button type="button">Add to order</button>',
    '  </article>',
    '</main>',
    '<aside>Opening hours</aside>',
    '<footer>© 2026 Komorebi Bakery</footer>'
  ] }.code;
  var F1 = K.finder(L1);
  var POS1 = [[20, 16, 436, 52], [20, 78, 436, 40], [20, 128, 300, 176], [330, 128, 126, 176], [20, 314, 436, 44]];
  var R1 = function (a, k) {
    var n = 0;
    POS1.forEach(function (p, i) {
      var sem = k >= REV1[i];
      if (sem) n++;
      K.on(a, 'hcx-s1-r' + i, true);
      a.text('hcx-s1-t' + i, esc(sem ? C1.code.after[i] : C1.code.before[i]));
      K.tone(a, 'hcx-s1-r' + i, sem ? TONE1[i] : 'gray');
      K.on(a, 'hcx-s1-f' + i, sem);
    });
    a.text('hcx-s1-ta', esc(k >= 4 ? C1.code.artA : C1.code.artB));
    K.cls(a, 'hcx-s1-art', 'hcx-s1-sem', k >= 4);
    K.on(a, 'hcx-s1-note', k === 0);
    K.on(a, 'hcx-s1-lm', k >= 1);
    a.text('hcx-s1-n', String(k >= 1 ? n : 0));
    K.on(a, 'hcx-s1-ol', k === 6);
    K.on(a, 'hcx-s1-bt', k >= 7);
    K.on(a, 'hcx-s1-moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'semantic-html', title: 'セマンティック HTML', pillar: 'HTML', file: 'index.html',
    tag: 'HTML の要素には<b>意味</b>があります。内容が<b>何であるか</b>で要素を選べば、ブラウザー、スクリーンリーダー、検索エンジンがページを理解します。',
    code: L1.join('\n'),
    html:
      POS1.map(function (p, i) {
        var inner = '<span class="hcx-tag" id="hcx-s1-t' + i + '"></span>';
        if (i === 2) inner = '<div class="hcx-tag" id="hcx-s1-t2"></div><div class="hcx-s1-in" id="hcx-s1-art"><span class="hcx-tag" id="hcx-s1-ta"></span></div>';
        return I('hcx-s1-r' + i, p[0], p[1], inner, { w: p[2], h: p[3], cls: 'card gray hidden' + (i === 2 ? '' : ' hcx-s1-reg') });
      }).join('') +
      K.note('hcx-s1-note', 480, 16, 300, '画面では問題なく見えます。でもスクリーンリーダーや検索エンジンには<b>ただの箱</b>です。', 'red') +
      K.box('hcx-s1-lm', 480, 16, 300, '<div class="hcx-hd">スクリーンリーダーが示すランドマーク</div>' +
        '<div class="hcx-sub">見つかった数: <b id="hcx-s1-n">0</b></div>' +
        C1.code.after.map(function (t, i) { return K.field('hcx-s1-f' + i, esc(t), esc(C1.code.roles[i])); }).join(''), 'blue') +
      K.box('hcx-s1-ol', 480, 262, 300, '<div class="hcx-hd">見出しのアウトライン</div><div class="hcx-s1-ol">' +
        C1.code.heads.map(function (h, i) { return K.field('hcx-s1-h' + i, esc(h[0]), esc(h[1]), 'l' + (i + 1)); }).join('') + '</div>', 'purple') +
      K.box('hcx-s1-bt', 480, 262, 300,
        K.code(C1.code.divBtn) + '<div>' + C1.code.no.map(function (t) { return K.mini(esc(t), 'no'); }).join('') + '</div>' +
        '<div style="height:8px"></div>' + K.code(C1.code.realBtn) + '<div>' + C1.code.yes.map(function (t) { return K.mini(esc(t), 'ok'); }).join('') + '</div>', 'green') +
      K.moral('hcx-s1-moral', '意味で要素を選び、見た目は CSS で整える'),
    steps: K.steps(R1, [
      [F1.ids('before:', 'class="top"', 'class="menu"', 'class="content"'), '<b>&lt;div&gt;</b> の箱だけで作られたページはよくあります。見た目は問題なくても、各部分が<b>何なのか</b>をマークアップは何も伝えていません。'],
      [F1.ids('class="content"'), 'スクリーンリーダーの利用者は<b>ランドマーク</b> (ページの主な領域) の間をジャンプします。div だけでは一覧は<b>空</b>です。'],
      [F1.ids('<header>', '<h1>', '</header>'), '最上位の <b>&lt;header&gt;</b> は <b>banner</b> ランドマークになります。サイト名とロゴの場所です。', 3600, 'hcx-s1-r0'],
      [F1.ids('<nav', 'href="/menu"', 'href="/shops"', '</nav>'), '<b>&lt;nav&gt;</b> は主要リンクのまとまりを示します。1ページに複数あるときは、それぞれに <b>aria-label</b> を付けます。', 3600, 'hcx-s1-r1'],
      [F1.ids('<main>', '<article>', '</article>', '</main>'), '<b>&lt;main&gt;</b> はページの主な内容を1つだけ持ち、<b>&lt;article&gt;</b> はそれだけで意味が通じるまとまりを包みます。', 3800, 'hcx-s1-r2'],
      [F1.ids('<aside>', '<footer>'), '<b>&lt;aside&gt;</b> と <b>&lt;footer&gt;</b> で地図が完成です。見た目は何も変わらずに、<b>ランドマークは5つ</b>になりました。', 3800, 'hcx-s1-lm'],
      [F1.ids('<h1>', '<h2>', '<h3>'), '見出しはアウトラインを作ります。<b>h1</b> は1つ、その後 h2、h3 と順に。大きさで見出しレベルを選ばないこと。大きさは CSS の仕事です。', 3800, 'hcx-s1-ol'],
      [F1.ids('<button'), 'クリックできる <b>div</b> は Tab で届かず、Enter でも押せません。本物の <b>&lt;button&gt;</b> ならキーボード操作と役割が無料で付きます。', 4000, 'hcx-s1-bt'],
      [F1.ids('after:'), 'セマンティック HTML は書く手間が増えず、ページを読むすべてのツールがよりよく理解できます。', 3400]
    ])
  });

  /* ======================= 2. The box model ======================= */
  var B2 = { W: 200, P: 20, B: 4, M: 16, MA: 24, MB: 16, COL: 400 };
  var B2_CB = B2.W + 2 * B2.P + 2 * B2.B, B2_IN = B2.W - 2 * B2.P - 2 * B2.B, B2_GAP = Math.max(B2.MA, B2.MB);
  if (B2_CB !== 248 || B2_IN !== 152 || B2_GAP !== 24 || 2 * B2_CB <= B2.COL) throw new Error('box-model: data');
  var C2 = { code: {
    reset: '*, *::before, *::after {\n  box-sizing: border-box;\n}',
    cb: 'content-box', bb: 'border-box', pa: '.a  margin-bottom: 24px', pb: '.b  margin-top: 16px'
  } };
  var L2 = { code: [
    '/* content + padding + border; margin outside */',
    '.card {',
    '  width: 200px;',
    '  padding: 20px;',
    '  border: 4px solid #475066;',
    '  margin: 16px;',
    '}',
    '/* rendered: 200 + 2×20 + 2×4 = 248px wide */',
    '',
    '/* make width mean the whole box */',
    '*, *::before, *::after {',
    '  box-sizing: border-box;',
    '}',
    '/* now: content 200 − 40 − 8 = 152px */',
    '',
    '/* vertical margins collapse */',
    '.a { margin-bottom: 24px; }',
    '.b { margin-top: 16px; }   /* gap: 24px */'
  ] }.code;
  var F2 = K.finder(L2);
  var R2 = function (a, k) {
    var p = k >= 1 ? B2.P : 0, b = k >= 2 ? B2.B : 0, m = k >= 3 ? B2.M : 0, bb = k >= 5;
    var rendered = bb ? B2.W : B2.W + 2 * p + 2 * b, content = bb ? B2_IN : B2.W;
    K.on(a, 'hcx-b2-it hcx-b2-ru hcx-b2-rl hcx-b2-dt', true);
    a.css('hcx-b2-box', 'padding', p + 'px');
    a.css('hcx-b2-box', 'border-width', b + 'px');
    a.css('hcx-b2-box', 'box-sizing', bb ? 'border-box' : 'content-box');
    a.css('hcx-b2-box', 'box-shadow', m ? '0 0 0 ' + m + 'px color-mix(in srgb, var(--amber) 30%, transparent)' : 'none');
    a.css('hcx-b2-ru', 'width', rendered + 'px');
    a.text('hcx-b2-rl', rendered + 'px');
    K.tone(a, 'hcx-b2-rl', k === 4 ? 'red' : bb ? 'green' : 'gray');
    a.css('hcx-b2-ru', '--c', k === 4 ? 'var(--red)' : bb ? 'var(--green)' : 'var(--gray)');
    a.text('hcx-b2-v0', content + 'px');
    a.text('hcx-b2-v1', p + 'px');
    a.text('hcx-b2-v2', b + 'px');
    a.text('hcx-b2-v3', m + 'px');
    a.text('hcx-b2-v4', esc(bb ? C2.code.bb : C2.code.cb));
    a.text('hcx-b2-v5', rendered + 'px');
    K.cls(a, 'hcx-b2-d1', 'hcx-hot', k === 1);
    K.cls(a, 'hcx-b2-d2', 'hcx-hot', k === 2);
    K.cls(a, 'hcx-b2-d3', 'hcx-hot', k === 3);
    K.cls(a, 'hcx-b2-d0', 'hcx-hot', k === 5);
    K.cls(a, 'hcx-b2-d5', 'hcx-bad', k === 4);
    K.cls(a, 'hcx-b2-d5', 'hcx-good', bb);
    K.on(a, 'hcx-b2-n4', k === 4);
    K.on(a, 'hcx-b2-rs', k === 6);
    K.on(a, 'hcx-b2-fl', k >= 7);
    K.on(a, 'hcx-b2-moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'box-model', title: 'ボックスモデル', pillar: 'CSS', file: 'card.css',
    tag: 'すべての要素は箱です。<b>content</b>、その外に <b>padding</b>、<b>border</b>、<b>margin</b>。<b>box-sizing</b> が width の意味を決めます。',
    code: L2.join('\n'),
    html:
      K.raw('hcx-b2-it', 60, 92, '<div id="hcx-b2-box">content</div>') +
      I('hcx-b2-ru', 60, 214, '', { cls: 'hcx-b2-ruler hidden' }) +
      K.chip('hcx-b2-rl', 60, 228, '', 'gray') +
      K.box('hcx-b2-dt', 470, 30, 310, '<div class="hcx-hd">計算後のサイズ (DevTools 風)</div>' +
        K.field('hcx-b2-d0', '内容の幅', '<span id="hcx-b2-v0"></span>') +
        K.field('hcx-b2-d1', 'パディング', '<span id="hcx-b2-v1"></span>') +
        K.field('hcx-b2-d2', 'ボーダー', '<span id="hcx-b2-v2"></span>') +
        K.field('hcx-b2-d3', 'マージン', '<span id="hcx-b2-v3"></span>') +
        K.field('hcx-b2-d4', 'box-sizing', '<span id="hcx-b2-v4"></span>') +
        K.field('hcx-b2-d5', '表示される幅', '<span id="hcx-b2-v5"></span>'), 'blue') +
      K.note('hcx-b2-n4', 40, 276, 400, '<b>200px</b> を指定したのに <b>248px</b> になりました。この箱2つ (496px) は 400px の行に収まりません。', 'red') +
      K.box('hcx-b2-rs', 40, 276, 400, '<div class="hcx-hd">すべてのスタイルシートの先頭に置く1行</div>' + K.code(C2.code.reset), 'green') +
      K.raw('hcx-b2-fl', 40, 268, '<div class="hcx-b2-flow"><p class="a">' + esc(C2.code.pa) + '</p><p class="b">' + esc(C2.code.pb) + '</p></div>' +
        '<i class="hcx-b2-gap"></i><b class="hcx-tag" style="position:absolute;left:278px;top:50px">' + B2_GAP + 'px</b>') +
      K.moral('hcx-b2-moral', 'width + padding + border が見える箱。border-box なら width がそのままその意味になる'),
    steps: K.steps(R2, [
      [F2.ids('.card {', 'width: 200px'), '<b>width: 200px</b> から始めます。ほかに何もなければ、見える箱は <b>content</b> 領域で、幅は 200px です。'],
      [F2.ids('padding: 20px'), '<b>パディング</b>は箱の内側、内容の周りの余白です。背景色が付き、左右それぞれ 20px 増えます。', 3600, 'hcx-b2-d1'],
      [F2.ids('border: 4px'), '<b>ボーダー</b>はパディングの外側で、左右それぞれ 4px。箱の幅は <b>248px</b> になりました。', 3600, 'hcx-b2-rl'],
      [F2.ids('margin: 16px'), '<b>マージン</b>はボーダーの外側、この箱と隣の箱の間の余白です。箱そのものには含まれません。', 3600, 'hcx-b2-d3'],
      [F2.ids('rendered:'), '既定の <b>content-box</b> では width は内容だけを指し、パディングとボーダーが上乗せされます。レイアウトがはみ出します。', 3800, 'hcx-b2-n4'],
      [F2.ids('box-sizing: border-box', 'now: content'), '<b>border-box</b> では width が見える箱全体を指します。内容が <b>152px</b> に縮み、箱は 200px のままです。', 3800, 'hcx-b2-rl'],
      [F2.ids('*, *::before', 'box-sizing: border-box'), '現代のほぼすべてのプロジェクトが、1つのルールで<b>全要素</b>を border-box にし、サイズが期待どおりに足し算されるようにしています。', 3600, 'hcx-b2-rs'],
      [F2.ids('.a {', '.b {'), 'ブロック間の上下マージンは<b>相殺</b>されます。24px と 16px の間隔は 40px ではなく、大きいほうの <b>24px</b> です。', 3800, 'hcx-b2-fl'],
      [F2.ids('.card {', 'width: 200px', 'padding: 20px', 'border: 4px'), 'レイアウトが数ピクセルずれたら、DevTools を開いてまずボックスモデルを見ましょう。', 3400]
    ])
  });

  /* ======================= 3. Selectors and the cascade ======================= */
  var RULES3 = { code: [
    { sel: 'button', spec: [0, 0, 1], c: 'gray' },
    { sel: '.btn', spec: [0, 1, 0], c: 'blue' },
    { sel: '.btn', spec: [0, 1, 0], c: 'purple' },
    { sel: '#buy', spec: [1, 0, 0], c: 'red' },
    { sel: '.card .btn', spec: [0, 2, 0], c: 'green' },
    { sel: ':where(.card) .btn', spec: [0, 1, 0], c: 'amber' }
  ] }.code;
  /* a tiny specificity counter (ids, classes, types); :where() counts zero */
  var spec3 = function (sel) {
    var s = sel.replace(/:where\([^)]*\)/g, ' ');
    return [(s.match(/#/g) || []).length, (s.match(/\./g) || []).length, (s.match(/(^|\s)[a-z]+/g) || []).length];
  };
  RULES3.forEach(function (r) { if (spec3(r.sel).join() !== r.spec.join()) throw new Error('selectors-cascade: specificity ' + r.sel); });
  var win3 = function (n) {
    var best = 0;
    for (var i = 1; i < n; i++) {
      var A = RULES3[i].spec, B = RULES3[best].spec;
      var cmp = A[0] - B[0] || A[1] - B[1] || A[2] - B[2];
      if (cmp >= 0) best = i;       /* equal specificity: the later rule wins */
    }
    return best;
  };
  var SHOWN3 = [1, 2, 3, 4, 5, 5, 5, 6, 6];
  if (SHOWN3.slice(0, 8).map(win3).join() !== '0,1,2,3,3,3,3,3') throw new Error('selectors-cascade: winners');
  var C3 = { code: {
    rules: RULES3.map(function (r) { return r.sel + ' { background: ' + r.c + '; }'; }),
    specs: RULES3.map(function (r) { return '(' + r.spec.join(',') + ')'; }),
    html: '<div class="card">\n  <button class="btn" id="buy">',
    inh: [['color', 1], ['font-family', 1], ['line-height', 1], ['border', 0], ['padding', 0], ['background', 0]]
  } };
  var L3 = { code: [
    '<div class="card">',
    '  <button class="btn" id="buy">Buy now</button>',
    '</div>',
    '',
    'button     { background: gray; }    /* (0,0,1) */',
    '.btn       { background: blue; }    /* (0,1,0) */',
    '.btn       { background: purple; }  /* later: wins a tie */',
    '#buy       { background: red; }     /* (1,0,0) */',
    '.card .btn { background: green; }   /* (0,2,0) */',
    '',
    'body { color: #222; font-family: system-ui; }  /* inherited */',
    '',
    ':where(.card) .btn { background: amber; }  /* (0,1,0) */'
  ] }.code;
  var F3 = K.finder(L3);
  var R3 = function (a, k) {
    var n = SHOWN3[k], w = win3(n);
    RULES3.forEach(function (r, i) {
      K.on(a, 'hcx-c3-r' + i, i < n);
      K.tone(a, 'hcx-c3-r' + i, i === w ? 'green' : 'gray');
      K.cls(a, 'hcx-c3-r' + i, 'dim', i < n && i !== w && k <= 4);
    });
    K.on(a, 'hcx-c3-pv hcx-c3-win', true);
    a.css('hcx-c3-b', 'background-color', 'var(--' + RULES3[w].c + ')');
    a.text('hcx-c3-wn', esc(RULES3[w].sel));
    K.on(a, 'hcx-c3-lad', k === 5);
    K.on(a, 'hcx-c3-inh', k === 6);
    K.on(a, 'hcx-c3-wh', k === 7);
    K.on(a, 'hcx-c3-moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'selectors-cascade', title: 'セレクターとカスケード', pillar: 'CSS', file: 'buttons.css',
    tag: '同じ要素に複数のルールが当たると、<b>カスケード</b>が1つを選びます。まず<b>詳細度</b>、次に<b>記述順</b>です。',
    code: L3.join('\n'),
    html:
      RULES3.map(function (r, i) {
        return I('hcx-c3-r' + i, 20, 16 + i * 52, '<div class="hcx-c3-rule">' + K.code(C3.code.rules[i]) + K.mini(esc(C3.code.specs[i])) + '</div>',
          { w: 420, cls: 'card gray hidden' });
      }).join('') +
      K.box('hcx-c3-pv', 480, 16, 300, K.code(C3.code.html, '', true) +
        '<div style="text-align:center;margin-top:12px"><span class="hcx-c3-btn" id="hcx-c3-b">今すぐ購入</span></div>', 'blue') +
      K.chip('hcx-c3-win', 480, 156, '勝者: <b class="hcx-tag" id="hcx-c3-wn"></b>', 'green') +
      K.box('hcx-c3-lad', 480, 204, 300, '<div class="hcx-hd">カスケードはこの順で決める</div><div class="hcx-c3-lad">' +
        K.field('hcx-c3-l0', '1', 'オリジンと !important') + K.field('hcx-c3-l1', '2', 'インラインの style 属性') +
        K.field('hcx-c3-l2', '3', 'カスケードレイヤー (@layer)') + K.field('hcx-c3-l3', '4', '詳細度', 'hcx-hot') +
        K.field('hcx-c3-l4', '5', '記述順', 'hcx-hot') + '</div>', 'purple') +
      K.box('hcx-c3-inh', 480, 204, 300, '<div class="hcx-hd">body から継承される?</div>' +
        C3.code.inh.map(function (r, i) { return K.field('hcx-c3-i' + i, esc(r[0]), r[1] ? K.mini('はい', 'ok') : K.mini('いいえ', 'no')); }).join(''), 'amber') +
      K.note('hcx-c3-wh', 480, 204, 300, '<b>:where()</b> の詳細度はゼロです。この書き方の基本スタイルは後から簡単に上書きできます。', 'amber') +
      K.moral('hcx-c3-moral', 'まず詳細度、次に順番。セレクターは平らで低く保つ'),
    steps: K.steps(R3, [
      [F3.ids('<button class', 'button     {'), '<b>button</b> のような型セレクターはすべてのボタンに当たります。詳細度は <b>(0,0,1)</b> で、順に id、クラス、型です。'],
      [F3.ids('.btn       { background: blue'), 'クラスセレクター <b>.btn</b> は (0,1,0)。クラス1つは型セレクターがいくつあっても勝つので、青になります。', 3600, 'hcx-c3-b'],
      [F3.ids('background: purple'), '詳細度が同じなら<b>記述順</b>で決まり、<b>後に</b>書いたルールが勝ちます。紫です。', 3600, 'hcx-c3-b'],
      [F3.ids('#buy'), '<b>id</b> は (1,0,0) で、どのクラスにも勝ちます。勝つのは簡単ですが、後から上書きするのはとても大変です。', 3600, 'hcx-c3-b'],
      [F3.ids('.card .btn'), 'クラス2つ (0,2,0) でも id 1つには負けます。数字の桁のように左の列から比べるからです。', 3800, 'hcx-c3-r4'],
      [F3.ids('button     {', '#buy'), '詳細度は1つの段階にすぎません。その前に <b>!important</b>、インラインスタイル、<b>@layer</b> があり、後に記述順があります。', 4000, 'hcx-c3-lad'],
      [F3.ids('body {'), '一部のプロパティは<b>継承</b>されます。色やフォントは子に流れますが、border や padding のような箱のプロパティは継承されません。', 3800, 'hcx-c3-inh'],
      [F3.ids(':where('), 'セレクターを <b>:where()</b> で包むと詳細度がゼロになります。!important なしでチームのスタイルを上書きしやすく保てます。', 3800, 'hcx-c3-r5'],
      [F3.ids('.btn       { background: blue'), 'スタイルは主に単一のクラスで。平らで低い詳細度なら、プロジェクトが育っても CSS が予測しやすくなります。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'semantic-html': {
      facts: [['ランドマーク', 'スクリーンリーダーが一覧にする領域: banner、navigation、main、complementary、contentinfo'],
        ['&lt;main&gt;', '表示される main は1ページに1つだけ'],
        ['&lt;section&gt;', 'テーマでまとめた内容。通常は自分の見出しを持つ'],
        ['&lt;article&gt;', 'それだけで意味が通じる内容: 記事、商品、コメント'],
        ['ARIA', '意味を加える属性。第一のルールは、ネイティブ要素があればそれを使うこと']],
      pitfalls: ['「ちょうどいい大きさに見える」から h3 を選ぶ。レベルはアウトラインで決め、大きさは CSS で。',
        'button の代わりに onclick 付きの div や span。フォーカスなし、Enter キーなし、役割なし。',
        'div に role="button" を付けて終わりにする。tabindex とキー操作も自分で加える必要があります。',
        'aria-label のない nav が複数。利用者には「navigation」が2回聞こえ、区別できません。'],
      uses: ['アクセシビリティ監査は、まずランドマークと見出しのアウトラインを確認します。',
        '検索エンジンやリーダーモードは、セマンティックな構造から主な内容を見つけます。',
        '多くの国で、公共機関や大企業のサイトは WCAG などのアクセシビリティ基準を満たす必要があります。'],
      interview: [{ q: 'クリック処理付きの div ではなく button 要素を使うのはなぜ?', a: 'button はフォーカスでき、Enter と Space で動き、ボタンとして読み上げられ、フォームを送信できます。div で近づけるには tabindex、role、キー処理が必要です。' },
        { q: 'section と article の違いは?', a: 'article は自己完結していて、単独でも再利用できます (記事、カード)。section は大きなものの中の関連する内容をまとめ、通常は見出しを持ちます。' }]
    },
    'box-model': {
      facts: [['content-box', '初期値。width は内容だけを決める'],
        ['border-box', 'width がパディングとボーダーを含む'],
        ['マージンの相殺', 'ブロックの隣り合う上下マージンが、大きいほうに統合される'],
        ['outline', 'ボーダーの外側に描かれ、場所を取らない。フォーカスリングに使われる'],
        ['インライン要素', 'span のような普通のインラインボックスには、上下マージンと width が効かない']],
      pitfalls: ['content-box のまま width: 100% にパディングを足し、親からはみ出す。',
        '24px と 16px のマージンで2つのブロックの間が 40px になると思う。',
        '色付きの箱の内側の余白にマージンを使う。それはパディングです。',
        'flex や grid のコンテナー内ではマージンが相殺されないので、同じ CSS でも間隔が変わることがあります。'],
      uses: ['デザインの受け渡し: モックの余白の値を padding、gap、margin に対応させる。',
        'DevTools のボックスモデル表示で「1px ずれ」を調べる。',
        '多くのフレームワークの CSS リセットは box-sizing: border-box から始まります。'],
      interview: [{ q: '幅 300px、パディング 10px、ボーダー 2px の箱。content-box と border-box でそれぞれ幅は?', a: 'content-box: 300 + 20 + 4 = 324px。border-box: 300px で、内容は 276px。' },
        { q: 'マージンが相殺されるのはいつ?', a: '通常フローで隣り合うブロックの上下マージンと、間に何もないときの親と最初/最後の子のマージンです。左右のマージンや、flex と grid の中では起きません。' }]
    },
    'selectors-cascade': {
      facts: [['詳細度', '(id、クラス/属性/疑似クラス、型/疑似要素)'],
        [':where()', '引数と同じように一致するが、詳細度はゼロ'],
        [':is()', '引数の中で最も詳細度が高いものの詳細度になる'],
        ['!important', '宣言を優先度の高いグループに移す。めったに使わない'],
        ['@layer', '名前付きのカスケードレイヤー。詳細度に関係なく後のレイヤーが前のレイヤーに勝つ']],
      pitfalls: ['スタイルの衝突を id や !important で解決する。次の修正にはさらに強いものが必要になります。',
        '.page .content .list li a のような長い連鎖。壊れやすく上書きしにくい。',
        '全称セレクター * の詳細度がゼロであることを忘れる。',
        'border や padding が親から継承されると思う。'],
      uses: ['デザインシステムは、上書きを予測しやすくするため部品のセレクターをクラス1つに保ちます。',
        'チームはリセット、ベース、部品、ユーティリティを @layer のグループに分けます。',
        'DevTools で取り消し線の付いた宣言は、カスケードで負けたものです。'],
      interview: [{ q: '.nav .link と #menu a、勝つのは?', a: '#menu a です。id の列が最初に比べられるので、(1,0,1) が (0,2,0) に勝ちます。' },
        { q: '詳細度が同じルールが2つ。どちらが適用される?', a: 'カスケードの順で後に来るもの。普通はスタイルシートで後に書いたものです。' }]
    }
  });
})();
