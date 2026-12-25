/* HTML & CSS track: Intermediate lessons (level 'mid'): flexbox, grid, responsive layout.
 * The containers on stage are real flex and grid layouts: each step sets the same CSS the code panel shows,
 * and every width printed on stage is computed from the data below (checked, so it cannot drift).
 * Uses the kit window.HCK from core.js. Every class and id starts with hcx- (CSS: intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.HCK, I = K.I, esc = K.esc;
  var S = [];

  /* ======================= 4. Flexbox ======================= */
  var F4 = { W: 600, GAP: 20, BASIS: 100, GROW: [1, 2, 1], WRAPB: 220, WRAPN: 5 };
  var F4_FREE = F4.W - 3 * F4.BASIS - 2 * F4.GAP;
  var F4_SUM = F4.GROW.reduce(function (s, g) { return s + g; }, 0);
  var F4_W = F4.GROW.map(function (g) { return F4.BASIS + F4_FREE * g / F4_SUM; });
  var F4_PER = Math.floor((F4.W + F4.GAP) / (F4.WRAPB + F4.GAP));
  if (F4_FREE !== 260 || F4_W.join() !== '165,230,165' || F4_PER !== 2) throw new Error('flexbox: data');
  var JUST4 = ['flex-start', 'flex-start', 'space-between', 'center', 'center', 'flex-start', 'flex-start', 'flex-start', 'flex-start'];
  var ALIGN4 = ['stretch', 'stretch', 'stretch', 'stretch', 'center', 'flex-start', 'stretch', 'stretch', 'stretch'];
  var GAP4 = [0, 0, 0, 20, 20, 20, 20, 20, 20];
  var C4 = { code: {
    css: [
      'display: block;   /* the default for a div */',
      'display: flex;    /* row · start · stretch by default */',
      'display: flex;\njustify-content: space-between;',
      'display: flex;\njustify-content: center;\ngap: 20px;',
      'display: flex;\njustify-content: center;\nalign-items: center;\ngap: 20px;',
      'display: flex;\nflex-direction: column;\nalign-items: flex-start;\ngap: 20px;',
      '.a, .c { flex: 1 1 100px; }   .b { flex: 2 1 100px; }\nfree = 600 − 3×100 − 2×20 = ' + F4_FREE + '  →  +65 +130 +65',
      'flex-wrap: wrap;\n.item { flex: 0 0 220px; }   /* ' + F4_PER + ' fit per 600px line */',
      'flex-wrap: wrap;\n.item { flex: 0 0 220px; }   /* ' + F4_PER + ' fit per 600px line */'
    ],
    names: ['A', 'B', 'C', 'D', 'E']
  } };
  var L4 = { code: [
    '.row {',
    '  display: flex;            /* main axis: row */',
    '  justify-content: center;  /* along the main axis */',
    '  /* also: flex-start, space-between, flex-end */',
    '  align-items: center;      /* across it */',
    '  gap: 20px;',
    '}',
    '.row.vertical { flex-direction: column; }',
    '',
    '/* share the free space: 600 − 300 − 40 = 260 */',
    '.a, .c { flex: 1 1 100px; }   /* +65  → 165px */',
    '.b     { flex: 2 1 100px; }   /* +130 → 230px */',
    '',
    '.cards { display: flex; flex-wrap: wrap; gap: 20px; }',
    '.cards > * { flex: 0 0 220px; }  /* 2 per 600px line */'
  ] }.code;
  var FL4 = K.finder(L4);
  var R4 = function (a, k) {
    var flex = k >= 1, wrap = k >= 7, grow = k === 6;
    K.on(a, 'hcx-f4-cs hcx-f4-it', true);
    a.text('hcx-f4-csc', esc(C4.code.css[k]));
    a.css('hcx-f4-box', 'display', flex ? 'flex' : 'block');
    a.css('hcx-f4-box', 'flex-direction', k === 5 ? 'column' : 'row');
    a.css('hcx-f4-box', 'justify-content', JUST4[k]);
    a.css('hcx-f4-box', 'align-items', ALIGN4[k]);
    a.css('hcx-f4-box', 'gap', GAP4[k] + 'px');
    a.css('hcx-f4-box', 'flex-wrap', wrap ? 'wrap' : 'nowrap');
    C4.code.names.forEach(function (n, i) {
      var id = 'hcx-f4-i' + i;
      a.css(id, 'display', i < (wrap ? F4.WRAPN : 3) ? 'block' : 'none');
      a.css(id, 'flex-grow', grow ? String(F4.GROW[i] || 0) : '0');
      a.css(id, 'flex-shrink', wrap ? '0' : '1');
      a.css(id, 'flex-basis', grow ? F4.BASIS + 'px' : wrap ? F4.WRAPB + 'px' : 'auto');
      a.text(id + 'w', grow && i < 3 ? F4_W[i] + 'px' : wrap ? F4.WRAPB + 'px' : '');
    });
    K.on(a, 'hcx-f4-ax0 hcx-f4-ax1', flex);
    a.text('hcx-f4-ax0', k === 5 ? 'Main axis ↓' : 'Main axis →');
    a.text('hcx-f4-ax1', k === 5 ? 'Cross axis →' : 'Cross axis ↓');
    K.cls(a, 'hcx-f4-ax0', 'glow', k === 5);
    K.on(a, 'hcx-f4-moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'flexbox', title: 'Flexbox', pillar: 'Layout', file: 'row.css',
    tag: 'Flexbox lays items out along <b>one axis</b>: <b>justify-content</b> works along it, <b>align-items</b> across it, and <b>flex</b> shares the free space.',
    code: L4.join('\n'),
    html:
      K.box('hcx-f4-cs', 20, 12, 620, '<div class="hcx-code" id="hcx-f4-csc"></div>', 'blue') +
      K.raw('hcx-f4-it', 24, 136, '<div id="hcx-f4-box" class="hcx-real">' +
        C4.code.names.map(function (n, i) {
          return '<div class="hcx-cell hcx-f4-c' + (i % 3) + (i === 1 ? ' tall' : '') + '" id="hcx-f4-i' + i + '">' + n + '<small id="hcx-f4-i' + i + 'w"></small></div>';
        }).join('') + '</div>') +
      K.chip('hcx-f4-ax0', 652, 136, '', 'purple') +
      K.chip('hcx-f4-ax1', 652, 176, '', 'gray') +
      K.moral('hcx-f4-moral', 'Flexbox: one direction at a time, with the free space shared by flex'),
    steps: K.steps(R4, [
      [FL4.ids('.row {'), 'Three divs in normal flow are <b>blocks</b>: each takes the full width and they stack from top to bottom.'],
      [FL4.ids('display: flex'), '<b>display: flex</b> puts the children in a <b>row</b>. The row is the <b>main axis</b>; the cross axis runs down.', 3800, 'hcx-f4-ax0'],
      [FL4.ids('also: flex-start'), '<b>justify-content</b> places items along the main axis. <b>space-between</b> pushes the free space between them.'],
      [FL4.ids('justify-content: center', 'gap: 20px'), 'center groups them in the middle, and <b>gap</b> adds 20px between items. No margins needed.'],
      [FL4.ids('align-items'), 'Items <b>stretch</b> across the cross axis by default. <b>align-items: center</b> centres them instead, so B no longer sets everyone\'s height.', 3800],
      [FL4.ids('flex-direction'), '<b>flex-direction: column</b> turns the main axis down the page. The same properties now act in the other direction.', 3800, 'hcx-f4-ax0'],
      [FL4.ids('share the free space', '.a, .c', '.b     {'), 'Each item starts at <b>100px</b>, leaving <b>260px</b> free. With flex-grow 1, 2, 1 it is shared 65 / 130 / 65: widths <b>165, 230, 165</b>.', 4200, 'hcx-f4-i1'],
      [FL4.ids('.cards {', '.cards > *'), 'With <b>flex-wrap: wrap</b>, items that do not fit move to a new line. Two 220px cards plus a gap fit in 600px; the third wraps.', 4000],
      [FL4.ids('display: flex', 'justify-content: center', 'align-items'), 'Use flexbox for rows and columns of things: toolbars, cards in a line, centring one box inside another.', 3400]
    ])
  });

  /* ======================= 5. CSS Grid ======================= */
  var G5 = { W: 600, NW: 300, GAP: 20, MIN: 130, SIDE: 160 };
  var G5_FR = (G5.W - 2 * G5.GAP) / 4;                         /* 1fr 2fr 1fr = 4 shares */
  var G5_W0 = [G5_FR, 2 * G5_FR, G5_FR];
  var G5_Q = (G5.W - 3 * G5.GAP) / 4;                          /* repeat(4, 1fr) */
  var G5_SPAN = 2 * G5_Q + G5.GAP, G5_MAIN = G5.W - G5.SIDE - G5.GAP;
  var fit5 = function (w) { var n = Math.floor((w + G5.GAP) / (G5.MIN + G5.GAP)); return { n: n, w: (w - (n - 1) * G5.GAP) / n }; };
  var G5_A = fit5(G5.W), G5_B = fit5(G5.NW);
  if (G5_W0.join() !== '140,280,140' || G5_Q !== 135 || G5_SPAN !== 290 || G5_MAIN !== 420 ||
      G5_A.n !== 4 || G5_A.w !== 135 || G5_B.n !== 2 || G5_B.w !== 140) throw new Error('css-grid: data');
  var C5 = { code: {
    css: [
      'display: grid;\ngrid-template-columns: 1fr 2fr 1fr;\ngap: 20px;',
      'display: grid;\ngrid-template-columns: 1fr 2fr 1fr;   /* rows are added as needed */',
      'grid-template-columns: repeat(4, 1fr);',
      'grid-template-columns: repeat(4, 1fr);\n.wide { grid-column: 1 / 3; }',
      'grid-template-columns: 160px 1fr;\ngrid-template-areas: "head head" "side main" "foot foot";',
      '/* narrow screen */\ngrid-template-columns: 1fr;\ngrid-template-areas: "head" "main" "side" "foot";',
      'grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));   /* 600px wide */',
      'grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));   /* 300px wide */',
      'grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));   /* 300px wide */'
    ],
    cols: ['1fr 2fr 1fr', '1fr 2fr 1fr', 'repeat(4, 1fr)', 'repeat(4, 1fr)', '160px 1fr', '1fr',
      'repeat(auto-fit, minmax(130px, 1fr))', 'repeat(auto-fit, minmax(130px, 1fr))', 'repeat(auto-fit, minmax(130px, 1fr))'],
    areas: ['"head head" "side main" "foot foot"', '"head" "main" "side" "foot"'],
    area: ['head', 'side', 'main', 'foot'],
    names: ['A', 'B', 'C', 'D', 'E', 'F']
  } };
  var N5 = [3, 6, 6, 6, 4, 4, 6, 6, 6];
  var L5 = { code: [
    '.grid {',
    '  display: grid;',
    '  grid-template-columns: 1fr 2fr 1fr;  /* 140 280 140 */',
    '  gap: 20px;',
    '}',
    '.grid4 { grid-template-columns: repeat(4, 1fr); }',
    '.wide  { grid-column: 1 / 3; }   /* line 1 to line 3 */',
    '',
    '.page {',
    '  grid-template-columns: 160px 1fr;',
    '  grid-template-areas:',
    '    "head head"',
    '    "side main"',
    '    "foot foot";',
    '}',
    'header { grid-area: head; }  /* side, main, foot too */',
    '@media (max-width: 599px) {',
    '  .page { grid-template-columns: 1fr;',
    '    grid-template-areas: "head" "main" "side" "foot"; }',
    '}',
    '',
    '.cards { grid-template-columns:',
    '  repeat(auto-fit, minmax(130px, 1fr)); }'
  ] }.code;
  var FL5 = K.finder(L5);
  var label5 = function (k, i) {
    if (k === 0 || k === 1) return G5_W0[i % 3] + 'px';
    if (k === 2) return G5_Q + 'px';
    if (k === 3) return (i === 0 ? G5_SPAN : G5_Q) + 'px';
    if (k === 4) return i === 1 ? G5.SIDE + 'px' : i === 2 ? G5_MAIN + 'px' : G5.W + 'px';
    if (k === 5) return G5.NW + 'px';
    if (k === 6) return G5_A.w + 'px';
    return G5_B.w + 'px';
  };
  var R5 = function (a, k) {
    var areas = k === 4 || k === 5;
    K.on(a, 'hcx-g5-cs hcx-g5-it', true);
    a.text('hcx-g5-csc', esc(C5.code.css[k]));
    a.css('hcx-g5-box', 'width', (k === 5 || k >= 7 ? G5.NW : G5.W) + 'px');
    a.css('hcx-g5-box', 'grid-template-columns', C5.code.cols[k]);
    a.css('hcx-g5-box', 'grid-template-areas', areas ? C5.code.areas[k - 4] : 'none');
    C5.code.names.forEach(function (n, i) {
      var id = 'hcx-g5-i' + i;
      a.css(id, 'display', i < N5[k] ? 'block' : 'none');
      a.css(id, 'grid-area', areas && i < 4 ? C5.code.area[i] : 'auto');
      if (!areas) a.css(id, 'grid-column', k === 3 && i === 0 ? '1 / 3' : 'auto');
      a.text(id + 'n', esc(areas && i < 4 ? C5.code.area[i] : n));
      a.text(id + 'w', label5(k, i));
    });
    K.on(a, 'hcx-g5-l0 hcx-g5-l1 hcx-g5-l2 hcx-g5-l3 hcx-g5-l4', k === 3);
    K.on(a, 'hcx-g5-n5', k === 5);
    K.on(a, 'hcx-g5-n7', k >= 7);
    K.on(a, 'hcx-g5-moral', k >= 8);
  };
  var X5 = 24;
  S.push({
    level: 'mid', id: 'css-grid', title: 'CSS Grid', pillar: 'Layout', file: 'grid.css',
    tag: 'Grid lays out <b>rows and columns at once</b>. You define the tracks; items fill them or are placed by <b>line numbers</b> and <b>named areas</b>.',
    code: L5.join('\n'),
    html:
      K.box('hcx-g5-cs', 20, 12, 620, '<div class="hcx-code" id="hcx-g5-csc"></div>', 'purple') +
      [0, 1, 2, 3, 4].map(function (i) {
        var x = X5 + i * (G5_Q + G5.GAP) - (i > 0 ? G5.GAP / 2 : 0);
        return K.chip('hcx-g5-l' + i, x - 10, 92, '<span class="hcx-g5-ln">' + (i + 1) + '</span>', 'amber');
      }).join('') +
      K.raw('hcx-g5-it', X5, 130, '<div id="hcx-g5-box" class="hcx-real">' +
        C5.code.names.map(function (n, i) {
          return '<div class="hcx-cell hcx-f4-c' + (i % 3) + '" id="hcx-g5-i' + i + '"><span id="hcx-g5-i' + i + 'n">' + n + '</span><small id="hcx-g5-i' + i + 'w"></small></div>';
        }).join('') + '</div>') +
      K.note('hcx-g5-n5', 350, 130, 290, 'Same HTML, new order on screen. Keep the source order sensible: keyboard and screen reader users follow it.', 'amber') +
      K.note('hcx-g5-n7', 350, 130, 290, 'The same rule gives <b>4 columns at 600px</b> and <b>2 at 300px</b>, with no media query.', 'green') +
      K.moral('hcx-g5-moral', 'Grid for two-dimensional layouts; flexbox for one row or column'),
    steps: K.steps(R5, [
      [FL5.ids('display: grid', '1fr 2fr 1fr', 'gap: 20px'), '<b>fr</b> means a share of the free space. 600px minus two 20px gaps leaves 560px: four shares of <b>140px</b>, so 140, 280, 140.', 4000],
      [FL5.ids('1fr 2fr 1fr'), 'You only define the columns. Extra items <b>flow</b> into new rows automatically, and every row follows the same column lines.'],
      [FL5.ids('.grid4'), '<b>repeat(4, 1fr)</b> makes four equal columns: (600 − 3 × 20) ÷ 4 = <b>135px</b> each.'],
      [FL5.ids('.wide'), 'Grid lines are numbered from <b>1</b>. <b>grid-column: 1 / 3</b> runs from line 1 to line 3, so A spans two columns: <b>290px</b>.', 4000, 'hcx-g5-i0'],
      [FL5.ids('.page {', '160px 1fr', 'grid-template-areas', '"head head"', '"side main"', '"foot foot"', 'grid-area: head'), '<b>grid-template-areas</b> draws the layout as text. Each item names its area, and the page reads like a picture of itself.', 4200],
      [FL5.ids('@media (max-width', 'grid-template-columns: 1fr;', '"head" "main"'), 'On a narrow screen, redraw the areas as one column. The sidebar moves below main without touching the HTML.', 4000, 'hcx-g5-n5'],
      [FL5.ids('.cards {', 'repeat(auto-fit'), '<b>repeat(auto-fit, minmax(130px, 1fr))</b>: as many columns as fit at 130px or more. At 600px that is <b>4</b>.', 4000],
      [FL5.ids('repeat(auto-fit'), 'Make the container 300px and the same rule gives <b>2</b> columns of 140px. Responsive with no media query at all.', 3800, 'hcx-g5-n7'],
      [FL5.ids('display: grid'), 'Reach for grid when you care about rows and columns together: page layouts, card galleries, forms.', 3400]
    ])
  });

  /* ======================= 6. Responsive layout ======================= */
  var R6D = { DESKTOP: 980, SCALE: 0.5, VIEW: [360, 768, 1280], BP: [768, 1024], ROOT: 16, USER: 20, BODY: 1.125,
    CL: { min: 1.5, base: 1, vw: 2, max: 2.5 } };
  var cols6 = function (v) { return v >= R6D.BP[1] ? 3 : v >= R6D.BP[0] ? 2 : 1; };
  var clamp6 = function (v) {
    var px = R6D.CL.base * R6D.ROOT + R6D.CL.vw * v / 100;
    return Math.round(Math.min(R6D.CL.max * R6D.ROOT, Math.max(R6D.CL.min * R6D.ROOT, px)) * 100) / 100;
  };
  var R6_COLS = R6D.VIEW.map(cols6), R6_FS = R6D.VIEW.map(clamp6);
  if (R6_COLS.join() !== '1,2,3' || cols6(R6D.DESKTOP) !== 2 || R6_FS.join() !== '24,31.36,40' ||
      R6D.BODY * R6D.ROOT !== 18 || R6D.BODY * R6D.USER !== 22.5) throw new Error('responsive-layout: data');
  var C6 = { code: {
    meta: '<meta name="viewport"\n  content="width=device-width, initial-scale=1">',
    base: '.cards { display: grid; gap: 1rem; }\n/* no media query: one column */',
    img: 'img { max-width: 100%; height: auto; }\n<img src="hero.webp" width="1200"\n     height="600" alt="Fresh bread">',
    clamp: 'clamp(1.5rem, 1rem + 2vw, 2.5rem)'
  } };
  /* viewport per step, and whether the page has the viewport tag */
  var V6 = [360, 360, 360, 768, 1280, 360, 360, 360, 360];
  var L6 = { code: [
    '<meta name="viewport"',
    '      content="width=device-width, initial-scale=1">',
    '',
    '/* mobile first: the base is one column */',
    '.cards { display: grid; gap: 1rem; }',
    '@media (min-width: 768px) {',
    '  .cards { grid-template-columns: repeat(2, 1fr); }',
    '}',
    '@media (min-width: 1024px) {',
    '  .cards { grid-template-columns: repeat(3, 1fr); }',
    '}',
    '',
    'body { font-size: 1.125rem; }   /* 18px at a 16px root */',
    'h1 { font-size: clamp(1.5rem, 1rem + 2vw, 2.5rem); }',
    'img { max-width: 100%; height: auto; }',
    '<img src="hero.webp" width="1200" height="600" alt="Fresh bread">'
  ] }.code;
  var FL6 = K.finder(L6);
  var R6 = function (a, k) {
    var v = V6[k], noMeta = k === 0, scr = v * R6D.SCALE;
    var layout = noMeta ? R6D.DESKTOP * R6D.SCALE : scr;
    K.on(a, 'hcx-r6-dev hcx-r6-vw', true);
    a.css('hcx-r6-scr', 'width', scr + 'px');
    a.css('hcx-r6-in', 'width', layout + 'px');
    a.css('hcx-r6-in', 'transform', noMeta ? 'scale(' + (scr / layout).toFixed(3) + ')' : 'none');
    a.css('hcx-r6-grid', 'grid-template-columns', 'repeat(' + cols6(noMeta ? R6D.DESKTOP : v) + ', 1fr)');
    a.css('hcx-r6-img', 'display', k === 7 ? 'block' : 'none');
    a.text('hcx-r6-vwn', v + 'px');
    a.text('hcx-r6-vwc', String(cols6(noMeta ? R6D.DESKTOP : v)));
    K.on(a, 'hcx-r6-n0', k === 0);
    K.on(a, 'hcx-r6-meta', k === 1);
    K.on(a, 'hcx-r6-base', k === 2);
    K.on(a, 'hcx-r6-rem', k === 5);
    K.on(a, 'hcx-r6-cl', k === 6);
    K.on(a, 'hcx-r6-im', k === 7);
    K.on(a, 'hcx-r6-moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'responsive-layout', title: 'Responsive Layout', pillar: 'Layout', file: 'responsive.css',
    tag: 'One page for every screen: the <b>viewport tag</b>, a <b>mobile-first</b> base, <b>media queries</b> to add columns, and <b>relative units</b>.',
    code: L6.join('\n'),
    html:
      K.chip('hcx-r6-vw', 20, 12, 'Screen <b id="hcx-r6-vwn"></b> · columns <b id="hcx-r6-vwc"></b>', 'blue') +
      I('hcx-r6-dev', 20, 56, '<div id="hcx-r6-scr"><div id="hcx-r6-in"><div class="hcx-r6-bar"></div><div id="hcx-r6-img"></div><div id="hcx-r6-grid">' +
        [0, 1, 2].map(function (i) { return '<div class="hcx-r6-card"><i></i><i></i></div>'; }).join('') + '</div></div></div>',
        { cls: 'hcx-r6-dev hidden' }) +
      K.note('hcx-r6-n0', 250, 56, 400, 'No viewport tag: the phone lays the page out about <b>980px</b> wide, then shrinks it to fit. Text becomes tiny.', 'red') +
      K.box('hcx-r6-meta', 250, 56, 400, '<div class="hcx-hd">Layout width = device width</div>' + K.code(C6.code.meta), 'green') +
      K.box('hcx-r6-base', 250, 56, 400, '<div class="hcx-hd">Mobile first: the base CSS is the small screen</div>' + K.code(C6.code.base), 'blue') +
      K.box('hcx-r6-rem', 250, 56, 400, '<div class="hcx-hd">rem follows the root font size</div>' +
        K.field('hcx-r6-r0', 'Default root ' + R6D.ROOT + 'px', R6D.BODY + 'rem = ' + R6D.BODY * R6D.ROOT + 'px') +
        K.field('hcx-r6-r1', 'User chose ' + R6D.USER + 'px', R6D.BODY + 'rem = ' + R6D.BODY * R6D.USER + 'px', 'hcx-hot') +
        '<div class="hcx-sub">Text grows with the user\'s setting. A fixed 18px would ignore it.</div>', 'purple') +
      K.box('hcx-r6-cl', 250, 56, 400, '<div class="hcx-hd">Fluid heading: ' + esc(C6.code.clamp) + '</div>' +
        R6D.VIEW.map(function (v, i) {
          var tag = R6_FS[i] === R6D.CL.min * R6D.ROOT ? ' (min)' : R6_FS[i] === R6D.CL.max * R6D.ROOT ? ' (max)' : '';
          return K.field('hcx-r6-c' + i, 'Screen ' + v + 'px', R6_FS[i] + 'px' + tag);
        }).join(''), 'amber') +
      K.box('hcx-r6-im', 250, 56, 400, '<div class="hcx-hd">Images that fit and do not jump</div>' + K.code(C6.code.img) +
        '<div class="hcx-sub">width and height let the browser reserve the space before the image arrives.</div>', 'green') +
      K.moral('hcx-r6-moral', 'Start small, add columns with min-width, size text in rem'),
    steps: K.steps(R6, [
      [FL6.ids('<meta name'), 'Without the <b>viewport tag</b>, a phone pretends to be about <b>980px</b> wide and shrinks the page. Everything is tiny.', 4000, 'hcx-r6-n0'],
      [FL6.ids('<meta name', 'content="width=device-width'), 'With <b>width=device-width</b>, the layout is as wide as the screen. Now the 360px phone gets <b>one</b> readable column.', 4000],
      [FL6.ids('mobile first', '.cards { display: grid'), '<b>Mobile first</b>: the base CSS has no media query and fits the smallest screen. Wider screens <b>add</b> to it.'],
      [FL6.ids('@media (min-width: 768px)', 'repeat(2, 1fr)'), 'At <b>768px</b> and wider, the first media query switches to <b>2 columns</b>.', 3600, 'hcx-r6-vw'],
      [FL6.ids('@media (min-width: 1024px)', 'repeat(3, 1fr)'), 'At <b>1024px</b> and wider, <b>3 columns</b>. Choose breakpoints where your content breaks, not for named devices.', 3800, 'hcx-r6-vw'],
      [FL6.ids('body { font-size'), '<b>rem</b> is relative to the root font size: 1.125rem is <b>18px</b> by default, and <b>22.5px</b> for a user who set 20px.', 4000, 'hcx-r6-r1'],
      [FL6.ids('h1 { font-size: clamp'), '<b>clamp()</b> makes size fluid between limits: 24px on a 360px phone, 31.36px at 768px, capped at 40px on wide screens.', 4200, 'hcx-r6-cl'],
      [FL6.ids('img {', '<img src'), '<b>max-width: 100%</b> keeps images inside their box. <b>width</b> and <b>height</b> attributes reserve space, so the page does not jump.', 4000, 'hcx-r6-im'],
      [FL6.ids('mobile first', '@media (min-width: 768px)'), 'Test by dragging the window narrow and by zooming to 200%: a good layout survives both.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    flexbox: {
      facts: [['Main axis', 'The direction of flex-direction; justify-content works along it'],
        ['Cross axis', 'Across the main axis; align-items and align-self work along it'],
        ['flex: 1 1 100px', 'grow 1, shrink 1, start from a 100px basis'],
        ['min-width: auto', 'Flex items will not shrink below their content unless you set min-width: 0'],
        ['gap', 'Space between items; works in flexbox and grid']],
      pitfalls: ['Mixing up justify-content and align-items after switching to flex-direction: column.',
        'Expecting flex: 1 to give equal widths when items have different content; use flex: 1 1 0 for equal shares.',
        'Long words or URLs that refuse to shrink: the item keeps its min-content width.',
        'Building a whole page grid out of nested flex rows when CSS grid would be simpler.'],
      uses: ['Navigation bars, toolbars and button groups.', 'Centring a box both ways: display: flex; justify-content: center; align-items: center.',
        'A card footer pushed to the bottom with margin-top: auto.'],
      interview: [{ q: 'Container 500px, three items with flex: 1 1 100px and gap 10px. How wide is each?', a: 'Free space = 500 − 300 − 20 = 180, shared equally: +60 each, so 160px.' },
        { q: 'What does align-items: stretch do?', a: 'It makes items fill the cross size of the line (for a row, the height), as long as they have no fixed size in that direction. It is the default.' }]
    },
    'css-grid': {
      facts: [['fr', 'A share of the free space left after fixed tracks and gaps'],
        ['Grid line', 'Numbered from 1; negative numbers count from the end (-1 is the last line)'],
        ['grid-template-areas', 'Names regions with strings; each row string must have the same number of cells'],
        ['auto-fit vs auto-fill', 'auto-fit collapses empty tracks so items stretch; auto-fill keeps them'],
        ['subgrid', 'Lets a nested grid reuse its parent\'s tracks']],
      pitfalls: ['Forgetting that gaps are subtracted before fr shares are computed.',
        'Moving content visually with grid-area so far that the reading order no longer matches what people see.',
        'Area names that do not form rectangles: the template is invalid and ignored.',
        'Using a grid for a single row of buttons, where flexbox is simpler.'],
      uses: ['Page shells: header, sidebar, main, footer.', 'Card galleries that reflow with auto-fit and minmax.',
        'Forms with labels and fields lined up in two columns.'],
      interview: [{ q: 'Container 820px, grid-template-columns: 1fr 3fr, gap 20px. Column widths?', a: '800px are shared in 4 parts of 200px: 200px and 600px.' },
        { q: 'When would you choose grid over flexbox?', a: 'When you control rows and columns together, or place items into a defined layout. Flexbox fits content flowing in one direction.' }]
    },
    'responsive-layout': {
      facts: [['Viewport tag', 'width=device-width, initial-scale=1 makes the layout width match the screen'],
        ['min-width query', 'Applies from a width upwards; the natural fit for mobile first'],
        ['rem', 'Relative to the root font size (16px by default in browsers)'],
        ['vw', '1% of the viewport width'],
        ['clamp(min, preferred, max)', 'The preferred value, kept between min and max']],
      pitfalls: ['Setting html font-size in px, which overrides the user\'s chosen text size.',
        'Breakpoints named after one phone model; content changes faster than devices.',
        'Images without width and height attributes, so the page jumps while they load.',
        'Hiding important content on mobile instead of rearranging it.'],
      uses: ['Most sites today get a large share of visits from phones, so the small layout is the main one.',
        'Design systems define a few shared breakpoints and fluid type scales.',
        'Container queries (@container) let a component respond to its own width, not the screen.'],
      interview: [{ q: 'Why mobile first?', a: 'The base CSS stays simple and works everywhere; larger screens add layout with min-width queries. Small devices download and apply less override CSS.' },
        { q: 'What does clamp(1rem, 2.5vw, 2rem) give on a 480px screen?', a: '2.5vw = 12px, below the 16px minimum, so 16px (1rem).' }]
    }
  });
})();
