/* HTML & CSS track: Real-world lessons (level 'pro'): a client landing-page audit, layouts for Japanese text,
 * and a production layout incident. The incident's phone screen is a real flex row: each step applies the
 * same CSS fix as the code panel. Uses the kit window.HCK from core.js. Every class and id starts with hcx-
 * (CSS: realworld.css). People, companies, tickets and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.HCK, I = K.I, esc = K.esc;
  var S = [];

  /* ======================= 10. Auditing a client landing page ======================= */
  var U10 = { CLS: [0.31, 0.04], LCP: [4.1, 2.3], CLS_GOOD: 0.1, CLS_POOR: 0.25, LCP_GOOD: 2.5, LCP_POOR: 4.0,
    CLS_MAX: 0.4, LCP_MAX: 5, BAR: 300, MOBILE: 72, HERO_KB: [2400, 180], BUDGET_KB: 200 };
  var FIX10 = [2, 3, 4, 5, 6, 6];
  var good10 = function (v, g) { return v <= g; };
  if (good10(U10.CLS[0], U10.CLS_GOOD) || !good10(U10.CLS[1], U10.CLS_GOOD) || U10.CLS[0] <= U10.CLS_POOR ||
      good10(U10.LCP[0], U10.LCP_GOOD) || U10.LCP[0] <= U10.LCP_POOR || !good10(U10.LCP[1], U10.LCP_GOOD) ||
      U10.HERO_KB[1] > U10.BUDGET_KB || FIX10.length !== 6) throw new Error('landing-page-audit: data');
  var ISS10 = ['Hero image has no width or height: the page jumps', 'Hero image is a 2.4 MB JPEG', '3 images have no alt text',
    'Grey text at 2.85:1 contrast', 'Menu opens from a clickable div', 'Focus outline removed'];
  var CAT10 = ['Perf', 'Perf', 'A11y', 'A11y', 'A11y', 'A11y'];
  var L10 = { code: [
    '<!-- Komorebi Bakery landing page: audit fixes -->',
    '<img src="hero-800.webp"',
    '     srcset="hero-800.webp 800w, hero-1600.webp 1600w"',
    '     sizes="100vw" width="1600" height="900"',
    '     fetchpriority="high" alt="Morning bread on the counter">',
    '<img src="divider.svg" alt="">     <!-- decorative -->',
    '<button type="button" aria-expanded="false"',
    '        aria-controls="menu">Menu</button>',
    '',
    '.hint { color: #595959; }          /* was #999: 2.85:1 */',
    ':focus-visible { outline: 3px solid #1d4ed8; }',
    '',
    '/* lab test: CLS 0.31 → 0.04, LCP 4.1 s → 2.3 s */'
  ] }.code;
  var FL10 = K.finder(L10);
  var R10 = function (a, k) {
    var open = 0;
    K.on(a, 'hcx-u10-br', k === 0);
    K.on(a, 'hcx-u10-mt hcx-u10-op', true);
    K.on(a, 'hcx-u10-bd', k >= 1);
    ISS10.forEach(function (t, i) {
      var fixed = k >= FIX10[i];
      if (!fixed) open++;
      K.cls(a, 'hcx-u10-i' + i, 'hcx-good', fixed);
      K.cls(a, 'hcx-u10-i' + i, 'hcx-hot', !fixed && k === FIX10[i] - 1 && k >= 1);
      K.on(a, 'hcx-u10-f' + i, fixed);
      K.on(a, 'hcx-u10-o' + i, !fixed);
    });
    var cls = k >= 2 ? U10.CLS[1] : U10.CLS[0], lcp = k >= 3 ? U10.LCP[1] : U10.LCP[0];
    a.css('hcx-u10-b0', 'width', Math.round(U10.BAR * cls / U10.CLS_MAX) + 'px');
    a.css('hcx-u10-b1', 'width', Math.round(U10.BAR * lcp / U10.LCP_MAX) + 'px');
    K.cls(a, 'hcx-u10-g0', 'good', cls <= U10.CLS_GOOD); K.cls(a, 'hcx-u10-g0', 'poor', cls > U10.CLS_GOOD);
    K.cls(a, 'hcx-u10-g1', 'good', lcp <= U10.LCP_GOOD); K.cls(a, 'hcx-u10-g1', 'poor', lcp > U10.LCP_GOOD);
    a.text('hcx-u10-v0', cls.toFixed(2));
    a.text('hcx-u10-v1', lcp.toFixed(1) + ' s');
    a.text('hcx-u10-n', String(open));
    K.tone(a, 'hcx-u10-op', open ? 'red' : 'green');
    K.on(a, 'hcx-u10-ci', k >= 7);
    K.on(a, 'hcx-u10-moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'landing-page-audit', title: 'Auditing a Client Landing Page', pillar: 'Client work', file: 'landing.html',
    tag: 'A client says the new site "jumps" on phones. Measure, fix by <b>user impact</b>, and protect the result so it <b>stays fixed</b>.',
    code: L10.join('\n'),
    html:
      K.box('hcx-u10-br', 20, 16, 400, '<div class="hcx-hd">Client brief · Komorebi Bakery</div>' +
        '<div>A new site from an agency. Phones bring <b>' + U10.MOBILE + '%</b> of visits.</div>' +
        '<div class="hcx-sub">Owner: "When I tap the menu, the page jumps and I hit the wrong thing."</div>', 'amber') +
      K.box('hcx-u10-bd', 20, 16, 400, '<div class="hcx-hd">Audit findings</div><div class="hcx-u10-iss">' +
        ISS10.map(function (t, i) {
          return K.field('hcx-u10-i' + i, t, K.mini(CAT10[i]) +
            K.mini('Open', 'no', 'hcx-u10-o' + i) + K.mini('Fixed', 'ok', 'hcx-u10-f' + i));
        }).join('') + '</div>', 'gray') +
      K.box('hcx-u10-mt', 440, 16, 340, '<div class="hcx-hd">Core Web Vitals (lab test, phone)</div>' +
        '<div class="hcx-sub">CLS: how much the layout shifts · good ≤ ' + U10.CLS_GOOD + '</div>' +
        '<div class="hcx-bar" id="hcx-u10-g0"><i id="hcx-u10-b0"></i><u style="left:' + Math.round(U10.BAR * U10.CLS_GOOD / U10.CLS_MAX) + 'px"></u></div>' +
        '<div class="hcx-big" id="hcx-u10-v0"></div>' +
        '<div class="hcx-sub">LCP: when the main content appears · good ≤ ' + U10.LCP_GOOD + ' s</div>' +
        '<div class="hcx-bar" id="hcx-u10-g1"><i id="hcx-u10-b1"></i><u style="left:' + Math.round(U10.BAR * U10.LCP_GOOD / U10.LCP_MAX) + 'px"></u></div>' +
        '<div class="hcx-big" id="hcx-u10-v1"></div>', 'blue') +
      K.chip('hcx-u10-op', 440, 262, 'Open issues: <b id="hcx-u10-n"></b> / ' + ISS10.length, 'red') +
      K.box('hcx-u10-ci', 440, 302, 340, '<div class="hcx-hd">Keep it fixed</div>' +
        K.mini('Accessibility check on every pull request') + K.mini('Hero image budget: ' + U10.BUDGET_KB + ' KB') + K.mini('Keyboard test before release'), 'green') +
      K.moral('hcx-u10-moral', 'Measure, fix by user impact, then guard the result in CI'),
    steps: K.steps(R10, [
      [FL10.ids('Komorebi Bakery landing'), 'The brief: most visitors use phones, and the owner says the page <b>jumps</b> when she taps. Start by measuring, not guessing.', 4000],
      [FL10.ids('Komorebi Bakery landing'), 'The audit finds six issues. Two hurt <b>performance</b>, four hurt <b>accessibility</b>. CLS 0.31 and LCP 4.1 s are both in the <b>poor</b> range.', 4200, 'hcx-u10-mt'],
      [FL10.ids('width="1600" height="900"'), 'The jump is <b>layout shift</b>: the hero image had no size, so text moved when it loaded. width and height fix it: CLS <b>0.31 → 0.04</b>.', 4200, 'hcx-u10-v0'],
      [FL10.ids('<img src="hero-800', 'srcset=', 'fetchpriority'), 'A 2.4 MB JPEG became WebP files with <b>srcset</b>, about 180 KB on a phone. fetchpriority="high" loads it first: LCP <b>2.3 s</b>.', 4400, 'hcx-u10-v1'],
      [FL10.ids('fetchpriority', 'divider.svg'), 'Alt text for the three images: useful words for the photos, and <b>alt=""</b> for the decorative divider.', 3800, 'hcx-u10-i2'],
      [FL10.ids('.hint {'), 'The grey hint text moves to a token with <b>7.00:1</b> contrast. One change in CSS fixes it on every page.', 3600, 'hcx-u10-i3'],
      [FL10.ids('<button type="button"', 'aria-controls', ':focus-visible'), 'The menu becomes a real <b>button</b> with aria-expanded, and focus is visible again. Open issues: <b>0</b>.', 4000, 'hcx-u10-op'],
      [FL10.ids('lab test'), 'Fixes drift back without guards: an accessibility check on every pull request, an image <b>budget</b>, a keyboard test before each release.', 4200, 'hcx-u10-ci'],
      [FL10.ids('lab test'), 'Lab numbers are a guide. Real-user data (Core Web Vitals use the 75th percentile of visits) shows whether the fix worked.', 3800]
    ])
  });

  /* ======================= 11. Layouts for Japanese text ======================= */
  var J11 = { LH: [1.4, 1.8], VW: 56 };
  if (J11.LH[1] - J11.LH[0] < 0.3) throw new Error('japanese-layout: data');
  var C11 = { code: {
    title: '秋の新作 ほうじ茶ラテ',
    body: '京都の茶畑で育ったほうじ茶を香ばしく焙煎し、ミルクと合わせました。肌寒い朝や、仕事の合間のひと休みにどうぞ。',
    lang: '<html lang="ja">',
    stack: 'font-family: "Hiragino Sans", "Noto Sans JP",\n  "Yu Gothic", Meiryo, sans-serif;',
    lh: ['line-height: 1.4', 'line-height: 1.8'],
    kinBad: ['仕事の合間にカフェでち', 'ょっと一息。'], kinGood: ['仕事の合間にカフェで', 'ちょっと一息。'],
    phBad: ['秋の新作ほうじ茶ラ', 'テ'], phGood: ['秋の新作', 'ほうじ茶ラテ'],
    btnEn: 'Add to cart', btnJa: 'カートに入れる',
    form: [['姓', '山田'], ['名', '花子'], ['フリガナ', 'ヤマダ ハナコ'], ['〒', '123-4567']],
    zip: 'autocomplete="postal-code" inputmode="numeric"',
    vt: '秋の新作\nほうじ茶ラテ'
  } };
  var L11 = { code: [
    '<html lang="ja">',
    'body {',
    '  font-family: "Hiragino Sans", "Noto Sans JP",',
    '               "Yu Gothic", Meiryo, sans-serif;',
    '  line-height: 1.8;          /* 1.4 feels cramped */',
    '  line-break: strict;        /* stricter kinsoku */',
    '}',
    'h1   { word-break: auto-phrase; }  /* break at phrases */',
    '.btn { padding: 0.6em 1.2em; }     /* no fixed width */',
    '',
    '<input name="sei" autocomplete="family-name">  <!-- 姓 -->',
    '<input name="mei" autocomplete="given-name">   <!-- 名 -->',
    '<input name="kana">                            <!-- フリガナ -->',
    '<input name="zip" autocomplete="postal-code" inputmode="numeric">',
    '',
    '.tategaki { writing-mode: vertical-rl; }'
  ] }.code;
  var FL11 = K.finder(L11);
  var R11 = function (a, k) {
    K.on(a, 'hcx-j11-pv', true);
    a.css('hcx-j11-pg', 'line-height', String(k >= 2 ? J11.LH[1] : J11.LH[0]));
    a.text('hcx-j11-lh', esc(C11.code.lh[k >= 2 ? 1 : 0]));
    K.tone(a, 'hcx-j11-lh', k >= 2 ? 'green' : 'gray');
    ['lang', 'font', 'lhb', 'kin', 'ph', 'btn', 'form', 'vt'].forEach(function (n, i) { K.on(a, 'hcx-j11-' + n, k === i || (i === 7 && k >= 7)); });
    K.on(a, 'hcx-j11-moral', k >= 8);
  };
  var lines11 = function (arr, cls, mark) {
    return arr.map(function (l, i) {
      var t = esc(l);
      if (mark && i === 1) t = '<em>' + esc(l.charAt(0)) + '</em>' + esc(l.slice(1));
      return '<div class="hcx-j11-ln hcx-j11-jp ' + cls + '">' + t + '</div>';
    }).join('');
  };
  S.push({
    level: 'pro', id: 'japanese-layout', title: 'Layouts for Japanese Text', pillar: 'Japan market', file: 'ja.css',
    tag: 'Japanese pages need their own care: the <b>lang</b> attribute, Japanese fonts, more <b>line height</b>, line-break rules, flexible widths and local form fields.',
    code: L11.join('\n'),
    html:
      K.box('hcx-j11-pv', 20, 16, 360, '<div class="hcx-j11-h hcx-j11-jp">' + esc(C11.code.title) + '</div>' +
        '<div class="hcx-j11-pg hcx-j11-jp" id="hcx-j11-pg">' + esc(C11.code.body) + '</div>' +
        '<div style="margin-top:10px"><span class="chip gray" id="hcx-j11-lh"></span></div>', 'gray') +
      K.box('hcx-j11-lang', 400, 16, 380, '<div class="hcx-hd">' + esc(C11.code.lang) + ' tells the browser:</div>' +
        K.mini('Which font glyphs to use') + K.mini('How to break lines') + K.mini('Which voice reads it aloud') +
        '<div class="hcx-sub">Chinese and Japanese share many characters but draw some differently; lang picks the right shapes.</div>', 'blue') +
      K.box('hcx-j11-font', 400, 16, 380, '<div class="hcx-hd">A Japanese font stack</div>' + K.code(C11.code.stack) +
        '<div class="hcx-sub">macOS and iOS have Hiragino, Windows has Yu Gothic and Meiryo. Japanese web fonts hold thousands of characters, so load a subset.</div>', 'purple') +
      K.box('hcx-j11-lhb', 400, 16, 380, '<div class="hcx-hd">More room between lines</div>' +
        '<div>Dense characters need more air. Many Japanese sites use a line height of about <b>1.7 to 2</b>.</div>', 'green') +
      K.box('hcx-j11-kin', 400, 16, 380, '<div class="hcx-hd">Kinsoku: lines must not start with a small kana</div>' +
        lines11(C11.code.kinBad, 'bad', true) + '<div style="height:8px"></div>' + lines11(C11.code.kinGood, 'good') +
        '<div class="hcx-sub">line-break: strict also forbids a break before small kana like ょ.</div>', 'amber') +
      K.box('hcx-j11-ph', 400, 16, 380, '<div class="hcx-hd">Headlines: break between phrases</div>' +
        lines11(C11.code.phBad, 'bad') + '<div style="height:8px"></div>' + lines11(C11.code.phGood, 'good') +
        '<div class="hcx-sub">word-break: auto-phrase does this in Chromium browsers; others fall back to normal breaking.</div>', 'amber') +
      K.box('hcx-j11-btn', 400, 16, 380, '<div class="hcx-hd">Let buttons size to their label</div><div class="hcx-j11-btns">' +
        '<span class="hcx-j11-btn">' + esc(C11.code.btnEn) + '</span><span class="hcx-j11-btn hcx-j11-jp">' + esc(C11.code.btnJa) + '</span>' +
        '<span class="hcx-j11-btn fixed hcx-j11-jp">' + esc(C11.code.btnJa) + '</span></div>' +
        '<div class="hcx-sub">The red one has a fixed ' + J11.VW + 'px width: the label breaks in the middle of a word.</div>', 'blue') +
      K.box('hcx-j11-form', 400, 16, 380, '<div class="hcx-hd">Japanese form fields</div><div class="hcx-j11-form hcx-j11-jp">' +
        C11.code.form.map(function (r, i) { return K.field('hcx-j11-f' + i, esc(r[0]), esc(r[1])); }).join('') + '</div>' +
        '<div class="hcx-sub">Family name first, a kana reading field, and a 7-digit postal code: ' + esc(C11.code.zip) + '</div>', 'purple') +
      K.box('hcx-j11-vt', 400, 16, 380, '<div class="hcx-hd">Vertical writing</div><div class="hcx-j11-vt hcx-j11-jp">' + esc(C11.code.vt).replace('\n', '<br>') + '</div>' +
        '<div class="hcx-sub">writing-mode: vertical-rl, for editorial headings, menus and seasonal campaigns.</div>', 'green') +
      K.moral('hcx-j11-moral', 'Design for Japanese text from the start, not as a translation at the end'),
    steps: K.steps(R11, [
      [FL11.ids('<html lang'), 'Set <b>lang="ja"</b> on the page. The browser then picks Japanese glyph shapes, Japanese line breaking and a Japanese voice.', 4000, 'hcx-j11-lang'],
      [FL11.ids('font-family', '"Yu Gothic"'), 'List Japanese fonts for each system, then a generic family. A Japanese web font is large, so load only the characters you need.', 4000],
      [FL11.ids('line-height: 1.8'), 'Japanese text looks cramped at the 1.4 that suits English. Moving to <b>1.8</b> makes the paragraph easier to read.', 3800, 'hcx-j11-pg'],
      [FL11.ids('line-break: strict'), '<b>Kinsoku</b> rules stop a line from starting with marks like 。 or a small kana. <b>line-break: strict</b> applies the stricter set.', 4200, 'hcx-j11-kin'],
      [FL11.ids('h1   {'), 'Japanese has no spaces, so headlines can break inside a word. <b>word-break: auto-phrase</b> breaks between phrases instead.', 4000, 'hcx-j11-ph'],
      [FL11.ids('.btn {'), 'Never fix button widths to the English label. Padding plus auto width fits both <b>Add to cart</b> and <b>カートに入れる</b>.', 3800, 'hcx-j11-btn'],
      [FL11.ids('autocomplete="family-name"', 'autocomplete="given-name"', 'name="kana"', 'postal-code'), 'Japanese forms ask for <b>family name first</b>, often a <b>furigana</b> field, and a 7-digit postal code with a numeric keyboard.', 4200, 'hcx-j11-form'],
      [FL11.ids('.tategaki'), '<b>writing-mode: vertical-rl</b> sets text top to bottom, right to left: common in editorial and seasonal designs.', 3800, 'hcx-j11-vt'],
      [FL11.ids('<html lang', 'line-height: 1.8', 'line-break: strict'), 'Test every screen with real Japanese copy early, not placeholder English that is shorter or longer.', 3400]
    ])
  });

  /* ======================= 12. Incident: the vanishing pay button ======================= */
  var M12 = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var TL12 = ['10:12', '10:40', '11:05', '11:30'], TICKETS12 = 37, PHONES12 = [320, 390];
  if (M12(TL12[3]) - M12(TL12[0]) !== 78 || TL12.some(function (t, i) { return i && M12(t) <= M12(TL12[i - 1]); })) throw new Error('layout-incident: data');
  var TLK12 = [0, 1, 1, 2, 2, 2, 3, 3, 3];
  var C12 = { code: {
    name: 'Hojicha Latte Gift Set', sku: 'KITE_HOJICHA_LATTE_GIFTSET_2026_LTD_JP01',
    fixes: ['.name { min-width: 0; }', '.sku  { overflow-wrap: anywhere; }', '.buy  { flex-shrink: 0; }'],
    css: ['.row { display: flex; gap: 8px; }', '.name: min-width: auto', 'min-content width = the whole SKU']
  } };
  var TLT12 = ['<b>' + TL12[0] + '</b> Tickets arrive', '<b>' + TL12[1] + '</b> Reproduced', '<b>' + TL12[2] + '</b> Root cause', '<b>' + TL12[3] + '</b> Fix live'];
  var L12 = { code: [
    '<div class="row">',
    '  <div class="name">Hojicha Latte Gift Set',
    '    <div class="sku">KITE_HOJICHA_LATTE_GIFTSET_2026_LTD_JP01</div>',
    '  </div>',
    '  <button class="buy">Pay now</button>',
    '</div>',
    '',
    '.row  { display: flex; gap: 8px; }',
    '/* flex items default to min-width: auto */',
    '.name { min-width: 0; }               /* fix 1: may shrink */',
    '.sku  { overflow-wrap: anywhere; }    /* fix 2: may wrap */',
    '.buy  { flex-shrink: 0; }             /* fix 3: never squash */'
  ] }.code;
  var FL12 = K.finder(L12);
  var R12 = function (a, k) {
    TL12.forEach(function (t, i) { K.on(a, 'hcx-i12-t' + i, i <= TLK12[k]); K.tone(a, 'hcx-i12-t' + i, i === 3 ? 'green' : i === TLK12[k] ? 'amber' : 'gray'); });
    K.on(a, 'hcx-i12-ph', true);
    a.css('hcx-i12-name', 'min-width', k >= 4 ? '0' : 'auto');
    a.css('hcx-i12-sku', 'overflow-wrap', k >= 5 ? 'anywhere' : 'normal');
    a.css('hcx-i12-buy', 'flex-shrink', k >= 6 ? '0' : '1');
    K.cls(a, 'hcx-i12-buy', 'bad', k <= 5);
    K.cls(a, 'hcx-i12-buy', 'ok', k >= 6);
    ['tk', 'rp', 'dt', 'why', 'f0', 'f1', 'f2', 'pm'].forEach(function (n, i) { K.on(a, 'hcx-i12-' + n, k === i || (i === 7 && k >= 7)); });
    K.on(a, 'hcx-i12-moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'layout-incident', title: 'Incident: The Vanishing Pay Button', pillar: 'Incident', file: 'cart-row.css',
    tag: 'A long product code pushed the pay button off small phones. Reproduce, find the <b>root cause</b> (flex <b>min-width: auto</b>), fix it in CSS, and stop it coming back.',
    code: L12.join('\n'),
    html:
      TLT12.map(function (t, i) { return K.chip('hcx-i12-t' + i, 20 + i * 190, 16, t, 'gray'); }).join('') +
      I('hcx-i12-ph', 20, 70, '<div class="hcx-i12-scr"><div class="hcx-i12-top"></div><div class="hcx-i12-row">' +
        '<div class="hcx-i12-name" id="hcx-i12-name">' + esc(C12.code.name) + '<div class="hcx-i12-sku" id="hcx-i12-sku">' + esc(C12.code.sku) + '</div></div>' +
        '<div class="hcx-i12-buy" id="hcx-i12-buy">Pay now</div></div><div class="hcx-i12-top" style="width:60%"></div></div>',
        { cls: 'hcx-i12-ph hidden' }) +
      K.note('hcx-i12-tk', 500, 70, 280, '<b>' + TICKETS12 + ' tickets</b> in an hour: "I cannot find the pay button on my phone."', 'red') +
      K.box('hcx-i12-rp', 500, 70, 280, '<div class="hcx-hd">Reproduce in DevTools</div>' +
        K.field('hcx-i12-r0', PHONES12[1] + 'px', K.mini('OK', 'ok'), 'hcx-good') + K.field('hcx-i12-r1', PHONES12[0] + 'px', K.mini('Broken', 'no'), 'hcx-bad') +
        '<div class="hcx-sub">Only the new limited gift set, with its long product code.</div>', 'amber') +
      K.box('hcx-i12-dt', 500, 70, 280, '<div class="hcx-hd">Inspect the row</div>' + C12.code.css.map(function (c) { return K.code(c); }).join(''), 'blue') +
      K.note('hcx-i12-why', 500, 70, 280, 'A flex item will not shrink below its <b>min-content</b> width. The code has no break points, so the name cannot shrink and the button is pushed out.', 'amber') +
      C12.code.fixes.map(function (f, i) {
        var sub = ['The name may shrink now, but the code still runs over the button.', 'The long code wraps. The button is back, but it is squashed.', 'The button keeps its size. Fixed, and deployed.'][i];
        return K.box('hcx-i12-f' + i, 500, 70, 280, '<div class="hcx-hd">Fix ' + (i + 1) + '</div>' + K.code(C12.code.fixes.slice(0, i + 1).join('\n')) +
          '<div class="hcx-sub">' + sub + '</div>', i === 2 ? 'green' : 'blue');
      }).join('') +
      K.box('hcx-i12-pm', 500, 70, 280, '<div class="hcx-hd">Postmortem actions</div>' +
        K.mini('Long-text test data') + K.mini('Screenshots at 320, 375, 768px') + K.mini('Japanese and English copy') + K.mini('Blameless review') , 'green') +
      K.moral('hcx-i12-moral', 'Test layouts with the longest real content on the smallest screen'),
    steps: K.steps(R12, [
      [FL12.ids('<div class="row">', '<button class="buy">'), 'Monday morning: support gets <b>' + TICKETS12 + ' tickets</b> in an hour. On some phones the pay button is gone.', 4000, 'hcx-i12-buy'],
      [FL12.ids('class="sku"'), 'Reproduce first. In DevTools the row is fine at 390px and broken at <b>320px</b>, and only for one product with a long code.', 4000, 'hcx-i12-rp'],
      [FL12.ids('.row  {', 'min-width: auto'), 'Inspect the row: it is a flex container. The name item has the default <b>min-width: auto</b>.', 3800, 'hcx-i12-dt'],
      [FL12.ids('min-width: auto'), 'Root cause: a flex item cannot shrink below its <b>min-content</b> width, and the product code is one unbreakable word.', 4200, 'hcx-i12-why'],
      [FL12.ids('.name { min-width: 0'), 'Fix 1: <b>min-width: 0</b> lets the name shrink. But the code still overflows its box and runs over the button.', 4000, 'hcx-i12-name'],
      [FL12.ids('overflow-wrap'), 'Fix 2: <b>overflow-wrap: anywhere</b> lets the long code wrap. The button is back, but it is squashed onto two lines.', 4000, 'hcx-i12-sku'],
      [FL12.ids('flex-shrink: 0'), 'Fix 3: <b>flex-shrink: 0</b> keeps the button at its natural size. The fix goes live at ' + TL12[3] + ', 78 minutes after the first ticket.', 4200, 'hcx-i12-buy'],
      [FL12.ids('<div class="row">', '<button class="buy">'), 'The postmortem adds <b>long-text test data</b> and screenshot tests at small widths, in Japanese and English, without blaming anyone.', 4000, 'hcx-i12-pm'],
      [FL12.ids('.name { min-width', 'overflow-wrap', 'flex-shrink'), 'Three lines of CSS fixed it. The lasting fix is testing with the worst real content.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'landing-page-audit': {
      facts: [['CLS', 'Cumulative Layout Shift: good at 0.1 or less, poor above 0.25'],
        ['LCP', 'Largest Contentful Paint: good at 2.5 s or less, poor above 4 s'],
        ['INP', 'Interaction to Next Paint: good at 200 ms or less'],
        ['Field vs lab', 'Core Web Vitals are judged on real visits at the 75th percentile; lab tests are a guide'],
        ['fetchpriority="high"', 'Hints that an image (such as the hero) should load early']],
      pitfalls: ['Adding loading="lazy" to the hero image: it delays the largest content.',
        'Fixing what the tool scores highest instead of what hurts users most.',
        'Reporting only a score to the client, with no before and after for real problems.',
        'Fixing once with no guard in CI, so the next release brings the problem back.'],
      uses: ['Agencies and freelancers often start a client engagement with an audit like this.',
        'Search engines use page experience signals, so performance work also supports SEO.',
        'Accessibility audits are part of acceptance in many public and enterprise projects.'],
      interview: [{ q: 'A page has CLS 0.3. Where do you look first?', a: 'Images, ads and embeds without reserved size, web fonts swapping, and content injected above existing content. Give media width and height or aspect-ratio and reserve space for late content.' },
        { q: 'How do you keep accessibility fixes from regressing?', a: 'Automated checks in CI on every pull request, component tests for keyboard use, a short manual checklist before release, and design tokens for colours that already pass contrast.' }]
    },
    'japanese-layout': {
      facts: [['lang="ja"', 'Language of the page: affects fonts, line breaking, hyphenation and speech'],
        ['Kinsoku', 'Japanese line-break rules: no line starts with 。、or closing brackets'],
        ['line-break: strict', 'The strictest rules, for example no break before small kana'],
        ['word-break: auto-phrase', 'Breaks Japanese text at natural phrase boundaries (Chromium browsers)'],
        ['writing-mode: vertical-rl', 'Vertical lines, read right to left']],
      pitfalls: ['A single first-name/last-name order copied from an English form.',
        'Fixed-width buttons and tabs that fit English only.',
        'Loading a full Japanese web font (several MB) on every page.',
        'Letting the page default to Chinese glyph shapes because lang is missing or wrong.'],
      uses: ['Japanese e-commerce, banking and government forms with furigana and postal-code fields.',
        'Bilingual sites for inbound tourism, where English and Japanese labels differ in length.',
        'Editorial and seasonal campaign pages using vertical text.'],
      interview: [{ q: 'What changes when you localise a layout for Japanese?', a: 'lang="ja", a Japanese font stack, more line height, line-break rules, flexible widths for labels, name order and furigana in forms, and a full test with real Japanese copy.' },
        { q: 'Why can Japanese headlines break badly?', a: 'There are no spaces, so the browser may break between any two characters. auto-phrase, <wbr> or a phrase-splitting library such as BudouX keeps phrases together.' }]
    },
    'layout-incident': {
      facts: [['min-width: auto', 'Default for flex items: they do not shrink below their min-content size'],
        ['min-content', 'The narrowest a box can be without overflow: its longest unbreakable piece'],
        ['overflow-wrap: anywhere', 'Allows breaks inside long words, and counts them for min-content'],
        ['flex-shrink: 0', 'The item keeps its basis size and never shrinks'],
        ['Blameless postmortem', 'A review that looks for causes in systems and process, not people']],
      pitfalls: ['Hiding the overflow with overflow: hidden, which can hide the button itself.',
        'Testing only with short sample text like "Product name".',
        'Fixing the one product (shortening its code) instead of the CSS.',
        'Testing only on the developer\'s own large phone.'],
      uses: ['Product names, email addresses, URLs and long German or Japanese words break flex rows the same way.',
        'Visual regression tools take screenshots at fixed widths on every pull request.',
        'Support tickets with device and width details speed up reproduction.'],
      interview: [{ q: 'Text in a flex child will not truncate with text-overflow: ellipsis. Why?', a: 'The flex item keeps min-width: auto, so it never gets narrower than its text. Add min-width: 0 to the item, then overflow: hidden, white-space: nowrap and text-overflow: ellipsis on the text.' },
        { q: 'What would you put in the postmortem for this incident?', a: 'Timeline, impact (tickets, lost orders), root cause (min-width: auto with an unbreakable code), the fix, and actions: long-text fixtures, small-width screenshot tests, and a review checklist.' }]
    }
  });
})();
