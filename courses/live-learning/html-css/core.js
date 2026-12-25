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
    level: 'core', id: 'semantic-html', title: 'Semantic HTML', pillar: 'HTML', file: 'index.html',
    tag: 'HTML elements carry <b>meaning</b>. Pick them for what the content <b>is</b>, and browsers, screen readers and search engines understand the page.',
    code: L1.join('\n'),
    html:
      POS1.map(function (p, i) {
        var inner = '<span class="hcx-tag" id="hcx-s1-t' + i + '"></span>';
        if (i === 2) inner = '<div class="hcx-tag" id="hcx-s1-t2"></div><div class="hcx-s1-in" id="hcx-s1-art"><span class="hcx-tag" id="hcx-s1-ta"></span></div>';
        return I('hcx-s1-r' + i, p[0], p[1], inner, { w: p[2], h: p[3], cls: 'card gray hidden' + (i === 2 ? '' : ' hcx-s1-reg') });
      }).join('') +
      K.note('hcx-s1-note', 480, 16, 300, 'It looks fine on screen. To a screen reader or a search engine, it is <b>just boxes</b>.', 'red') +
      K.box('hcx-s1-lm', 480, 16, 300, '<div class="hcx-hd">Landmarks a screen reader lists</div>' +
        '<div class="hcx-sub">Found: <b id="hcx-s1-n">0</b></div>' +
        C1.code.after.map(function (t, i) { return K.field('hcx-s1-f' + i, esc(t), esc(C1.code.roles[i])); }).join(''), 'blue') +
      K.box('hcx-s1-ol', 480, 262, 300, '<div class="hcx-hd">Heading outline</div><div class="hcx-s1-ol">' +
        C1.code.heads.map(function (h, i) { return K.field('hcx-s1-h' + i, esc(h[0]), esc(h[1]), 'l' + (i + 1)); }).join('') + '</div>', 'purple') +
      K.box('hcx-s1-bt', 480, 262, 300,
        K.code(C1.code.divBtn) + '<div>' + C1.code.no.map(function (t) { return K.mini(esc(t), 'no'); }).join('') + '</div>' +
        '<div style="height:8px"></div>' + K.code(C1.code.realBtn) + '<div>' + C1.code.yes.map(function (t) { return K.mini(esc(t), 'ok'); }).join('') + '</div>', 'green') +
      K.moral('hcx-s1-moral', 'Choose the element for its meaning, then style it with CSS'),
    steps: K.steps(R1, [
      [F1.ids('before:', 'class="top"', 'class="menu"', 'class="content"'), 'Many pages are built from <b>&lt;div&gt;</b> boxes only. It looks fine, but the markup says nothing about what each part <b>is</b>.'],
      [F1.ids('class="content"'), 'Screen reader users jump between <b>landmarks</b>: the main regions of a page. With only divs, the list is <b>empty</b>.'],
      [F1.ids('<header>', '<h1>', '</header>'), 'A top-level <b>&lt;header&gt;</b> becomes the <b>banner</b> landmark: the site name and logo.', 3600, 'hcx-s1-r0'],
      [F1.ids('<nav', 'href="/menu"', 'href="/shops"', '</nav>'), '<b>&lt;nav&gt;</b> marks a block of main links. Give each nav an <b>aria-label</b> when a page has more than one.', 3600, 'hcx-s1-r1'],
      [F1.ids('<main>', '<article>', '</article>', '</main>'), '<b>&lt;main&gt;</b> holds the one main content of the page; <b>&lt;article&gt;</b> wraps a piece that makes sense on its own.', 3800, 'hcx-s1-r2'],
      [F1.ids('<aside>', '<footer>'), '<b>&lt;aside&gt;</b> and <b>&lt;footer&gt;</b> finish the map: now there are <b>5 landmarks</b>, with no visual change at all.', 3800, 'hcx-s1-lm'],
      [F1.ids('<h1>', '<h2>', '<h3>'), 'Headings form an outline: one <b>h1</b>, then h2 and h3 in order. Never pick a heading level for its size; size is a CSS job.', 3800, 'hcx-s1-ol'],
      [F1.ids('<button'), 'A clickable <b>div</b> cannot be reached with Tab or pressed with Enter. A real <b>&lt;button&gt;</b> gets keyboard support and its role for free.', 4000, 'hcx-s1-bt'],
      [F1.ids('after:'), 'Semantic HTML costs nothing extra to write, and every tool that reads the page understands it better.', 3400]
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
    level: 'core', id: 'box-model', title: 'The Box Model', pillar: 'CSS', file: 'card.css',
    tag: 'Every element is a box: <b>content</b>, then <b>padding</b>, <b>border</b> and <b>margin</b>. <b>box-sizing</b> decides what width means.',
    code: L2.join('\n'),
    html:
      K.raw('hcx-b2-it', 60, 92, '<div id="hcx-b2-box">content</div>') +
      I('hcx-b2-ru', 60, 214, '', { cls: 'hcx-b2-ruler hidden' }) +
      K.chip('hcx-b2-rl', 60, 228, '', 'gray') +
      K.box('hcx-b2-dt', 470, 30, 310, '<div class="hcx-hd">Computed sizes (like DevTools)</div>' +
        K.field('hcx-b2-d0', 'Content width', '<span id="hcx-b2-v0"></span>') +
        K.field('hcx-b2-d1', 'Padding', '<span id="hcx-b2-v1"></span>') +
        K.field('hcx-b2-d2', 'Border', '<span id="hcx-b2-v2"></span>') +
        K.field('hcx-b2-d3', 'Margin', '<span id="hcx-b2-v3"></span>') +
        K.field('hcx-b2-d4', 'box-sizing', '<span id="hcx-b2-v4"></span>') +
        K.field('hcx-b2-d5', 'Rendered width', '<span id="hcx-b2-v5"></span>'), 'blue') +
      K.note('hcx-b2-n4', 40, 276, 400, 'You asked for <b>200px</b> and got <b>248px</b>. Two such boxes (496px) no longer fit in a 400px row.', 'red') +
      K.box('hcx-b2-rs', 40, 276, 400, '<div class="hcx-hd">One rule at the top of every stylesheet</div>' + K.code(C2.code.reset), 'green') +
      K.raw('hcx-b2-fl', 40, 268, '<div class="hcx-b2-flow"><p class="a">' + esc(C2.code.pa) + '</p><p class="b">' + esc(C2.code.pb) + '</p></div>' +
        '<i class="hcx-b2-gap"></i><b class="hcx-tag" style="position:absolute;left:278px;top:50px">' + B2_GAP + 'px</b>') +
      K.moral('hcx-b2-moral', 'width + padding + border is the box you see; border-box makes width mean exactly that'),
    steps: K.steps(R2, [
      [F2.ids('.card {', 'width: 200px'), 'Start with <b>width: 200px</b>. With nothing else, the box you see is the <b>content</b> area: 200px wide.'],
      [F2.ids('padding: 20px'), '<b>Padding</b> is space inside the box, around the content. It takes the background colour, and it adds 20px on each side.', 3600, 'hcx-b2-d1'],
      [F2.ids('border: 4px'), 'The <b>border</b> sits outside the padding: 4px on each side. The box is now <b>248px</b> wide.', 3600, 'hcx-b2-rl'],
      [F2.ids('margin: 16px'), '<b>Margin</b> is space outside the border, between this box and its neighbours. It is never part of the box itself.', 3600, 'hcx-b2-d3'],
      [F2.ids('rendered:'), 'By default (<b>content-box</b>), width means the content only, so padding and border are added on top. Layouts overflow.', 3800, 'hcx-b2-n4'],
      [F2.ids('box-sizing: border-box', 'now: content'), 'With <b>border-box</b>, width means the whole visible box. The content shrinks to <b>152px</b> so the box stays 200px.', 3800, 'hcx-b2-rl'],
      [F2.ids('*, *::before', 'box-sizing: border-box'), 'Almost every modern project sets border-box for <b>all elements</b> with one rule, so sizes add up the way you expect.', 3600, 'hcx-b2-rs'],
      [F2.ids('.a {', '.b {'), 'Vertical margins between blocks <b>collapse</b>: 24px and 16px give a gap of <b>24px</b>, the larger one, not 40px.', 3800, 'hcx-b2-fl'],
      [F2.ids('.card {', 'width: 200px', 'padding: 20px', 'border: 4px'), 'When a layout is a few pixels off, open DevTools and look at the box model first.', 3400]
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
    level: 'core', id: 'selectors-cascade', title: 'Selectors and the Cascade', pillar: 'CSS', file: 'buttons.css',
    tag: 'When several rules style the same element, the <b>cascade</b> picks one: first by <b>specificity</b>, then by <b>source order</b>.',
    code: L3.join('\n'),
    html:
      RULES3.map(function (r, i) {
        return I('hcx-c3-r' + i, 20, 16 + i * 52, '<div class="hcx-c3-rule">' + K.code(C3.code.rules[i]) + K.mini(esc(C3.code.specs[i])) + '</div>',
          { w: 420, cls: 'card gray hidden' });
      }).join('') +
      K.box('hcx-c3-pv', 480, 16, 300, K.code(C3.code.html, '', true) +
        '<div style="text-align:center;margin-top:12px"><span class="hcx-c3-btn" id="hcx-c3-b">Buy now</span></div>', 'blue') +
      K.chip('hcx-c3-win', 480, 156, 'Wins: <b class="hcx-tag" id="hcx-c3-wn"></b>', 'green') +
      K.box('hcx-c3-lad', 480, 204, 300, '<div class="hcx-hd">The cascade decides in this order</div><div class="hcx-c3-lad">' +
        K.field('hcx-c3-l0', '1', 'Origin and !important') + K.field('hcx-c3-l1', '2', 'Inline style attribute') +
        K.field('hcx-c3-l2', '3', 'Cascade layers (@layer)') + K.field('hcx-c3-l3', '4', 'Specificity', 'hcx-hot') +
        K.field('hcx-c3-l4', '5', 'Source order', 'hcx-hot') + '</div>', 'purple') +
      K.box('hcx-c3-inh', 480, 204, 300, '<div class="hcx-hd">Inherited from body?</div>' +
        C3.code.inh.map(function (r, i) { return K.field('hcx-c3-i' + i, esc(r[0]), r[1] ? K.mini('Yes', 'ok') : K.mini('No', 'no')); }).join(''), 'amber') +
      K.note('hcx-c3-wh', 480, 204, 300, '<b>:where()</b> adds zero specificity. Base styles written this way are easy to override later.', 'amber') +
      K.moral('hcx-c3-moral', 'Specificity first, then order: keep selectors flat and low'),
    steps: K.steps(R3, [
      [F3.ids('<button class', 'button     {'), 'A type selector like <b>button</b> matches every button. Its specificity is <b>(0,0,1)</b>: ids, classes, types.'],
      [F3.ids('.btn       { background: blue'), 'A class selector <b>.btn</b> scores (0,1,0). One class beats any number of type selectors, so blue wins.', 3600, 'hcx-c3-b'],
      [F3.ids('background: purple'), 'Same specificity? Then <b>source order</b> decides: the rule that comes <b>later</b> wins. Purple.', 3600, 'hcx-c3-b'],
      [F3.ids('#buy'), 'An <b>id</b> scores (1,0,0) and beats every class. Easy to win with, and very hard to override later.', 3600, 'hcx-c3-b'],
      [F3.ids('.card .btn'), 'Two classes (0,2,0) still lose to one id: the columns are compared from the left, like digits in a number.', 3800, 'hcx-c3-r4'],
      [F3.ids('button     {', '#buy'), 'Specificity is only one step. Before it come <b>!important</b>, inline styles and <b>@layer</b>; after it, source order.', 4000, 'hcx-c3-lad'],
      [F3.ids('body {'), 'Some properties are <b>inherited</b>: color and fonts flow down to children. Box properties like border and padding do not.', 3800, 'hcx-c3-inh'],
      [F3.ids(':where('), 'Wrap a selector in <b>:where()</b> to give it zero specificity. Team styles stay easy to override without !important.', 3800, 'hcx-c3-r5'],
      [F3.ids('.btn       { background: blue'), 'Style mostly with single classes. Flat, low specificity makes CSS predictable as a project grows.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'semantic-html': {
      facts: [['Landmark', 'A region screen readers list: banner, navigation, main, complementary, contentinfo'],
        ['&lt;main&gt;', 'Only one visible main per page'],
        ['&lt;section&gt;', 'A themed group of content, usually with its own heading'],
        ['&lt;article&gt;', 'Content that makes sense on its own: a post, a product, a comment'],
        ['ARIA', 'Attributes that add meaning; the first rule is to use a native element when one exists']],
      pitfalls: ['Choosing h3 because it "looks the right size". Pick the level from the outline and size it in CSS.',
        'A div or span with onclick instead of a button: no focus, no Enter key, no role.',
        'Adding role="button" to a div and stopping there: you must also add tabindex and key handling yourself.',
        'Several nav elements with no aria-label: users hear "navigation" twice and cannot tell them apart.'],
      uses: ['Accessibility audits check landmarks and the heading outline first.',
        'Search engines and reader modes use semantic structure to find the main content.',
        'Public-sector and large company sites in many countries must meet accessibility standards such as WCAG.'],
      interview: [{ q: 'Why use a button element instead of a div with a click handler?', a: 'A button is focusable, works with Enter and Space, is announced as a button and can submit forms. A div needs tabindex, a role and key handlers to come close.' },
        { q: 'What is the difference between section and article?', a: 'An article is self-contained and could be reused on its own (a post, a card). A section groups related content inside something larger, usually with a heading.' }]
    },
    'box-model': {
      facts: [['content-box', 'The default: width sets the content only'],
        ['border-box', 'width includes padding and border'],
        ['Margin collapse', 'Adjacent vertical margins of blocks merge into the larger one'],
        ['outline', 'Drawn outside the border and takes no space; used for focus rings'],
        ['Inline elements', 'Vertical margin and width do not apply to plain inline boxes like span']],
      pitfalls: ['Setting width: 100% plus padding with content-box: the element overflows its parent.',
        'Expecting margins of 24px and 16px to make a 40px gap between two blocks.',
        'Using margin for space inside a coloured box; that is padding.',
        'Margins do not collapse inside flex and grid containers, so the same CSS can give different gaps there.'],
      uses: ['Design handoff: spacing values in the mockup map to padding, gap and margin.',
        'Debugging "1px off" layouts with the DevTools box model panel.',
        'CSS resets in most frameworks start with box-sizing: border-box.'],
      interview: [{ q: 'A 300px wide box has padding 10px and border 2px. How wide is it with content-box and with border-box?', a: 'content-box: 300 + 20 + 4 = 324px. border-box: 300px, and the content is 276px.' },
        { q: 'When do margins collapse?', a: 'Vertical margins of adjacent block boxes in normal flow, and of a parent and its first or last child when nothing separates them. Not horizontal margins, not inside flex or grid.' }]
    },
    'selectors-cascade': {
      facts: [['Specificity', '(ids, classes/attributes/pseudo-classes, types/pseudo-elements)'],
        [':where()', 'Matches like its argument but adds zero specificity'],
        [':is()', 'Takes the specificity of its most specific argument'],
        ['!important', 'Moves a declaration into a higher-priority group; use rarely'],
        ['@layer', 'Named cascade layers; a later layer beats an earlier one regardless of specificity']],
      pitfalls: ['Fixing a style fight by adding an id or !important; the next fix needs an even stronger one.',
        'Long chains like .page .content .list li a: fragile and hard to override.',
        'Forgetting that the universal selector * adds no specificity.',
        'Expecting border or padding to inherit from the parent.'],
      uses: ['Design systems keep component selectors to one class for predictable overrides.',
        'Teams put resets, base, components and utilities into @layer groups.',
        'DevTools shows crossed-out declarations: the losers of the cascade.'],
      interview: [{ q: 'Which wins: .nav .link or #menu a?', a: '#menu a: (1,0,1) beats (0,2,0) because the id column is compared first.' },
        { q: 'Two rules have equal specificity. Which applies?', a: 'The one that comes later in the cascade order, normally the one later in the stylesheet.' }]
    }
  });
})();
