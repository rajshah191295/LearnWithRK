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
    a.text('hcx-f4-ax0', k === 5 ? '主軸 ↓' : '主軸 →');
    a.text('hcx-f4-ax1', k === 5 ? '交差軸 →' : '交差軸 ↓');
    K.cls(a, 'hcx-f4-ax0', 'glow', k === 5);
    K.on(a, 'hcx-f4-moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'flexbox', title: 'フレックスボックス', pillar: 'レイアウト', file: 'row.css',
    tag: 'フレックスボックスは<b>1本の軸</b>に沿って並べます。<b>justify-content</b> は軸に沿って、<b>align-items</b> は軸を横切って働き、<b>flex</b> が余った空間を分けます。',
    code: L4.join('\n'),
    html:
      K.box('hcx-f4-cs', 20, 12, 620, '<div class="hcx-code" id="hcx-f4-csc"></div>', 'blue') +
      K.raw('hcx-f4-it', 24, 136, '<div id="hcx-f4-box" class="hcx-real">' +
        C4.code.names.map(function (n, i) {
          return '<div class="hcx-cell hcx-f4-c' + (i % 3) + (i === 1 ? ' tall' : '') + '" id="hcx-f4-i' + i + '">' + n + '<small id="hcx-f4-i' + i + 'w"></small></div>';
        }).join('') + '</div>') +
      K.chip('hcx-f4-ax0', 652, 136, '', 'purple') +
      K.chip('hcx-f4-ax1', 652, 176, '', 'gray') +
      K.moral('hcx-f4-moral', 'フレックスボックス: 一度に1方向。余った空間は flex で分ける'),
    steps: K.steps(R4, [
      [FL4.ids('.row {'), '通常フローの3つの div は<b>ブロック</b>です。それぞれが幅いっぱいを取り、上から下へ積まれます。'],
      [FL4.ids('display: flex'), '<b>display: flex</b> で子が<b>横一列</b>に並びます。この行が<b>主軸</b>で、交差軸は下向きです。', 3800, 'hcx-f4-ax0'],
      [FL4.ids('also: flex-start'), '<b>justify-content</b> は主軸に沿って配置します。<b>space-between</b> は余った空間を項目の間に入れます。'],
      [FL4.ids('justify-content: center', 'gap: 20px'), 'center は中央にまとめ、<b>gap</b> は項目の間に 20px を空けます。マージンは不要です。'],
      [FL4.ids('align-items'), '項目は既定で交差軸方向に<b>伸びます</b> (stretch)。<b>align-items: center</b> なら中央にそろい、B の高さに全員が合わせなくなります。', 3800],
      [FL4.ids('flex-direction'), '<b>flex-direction: column</b> で主軸がページの下向きになります。同じプロパティが逆の方向に働きます。', 3800, 'hcx-f4-ax0'],
      [FL4.ids('share the free space', '.a, .c', '.b     {'), '各項目は <b>100px</b> から始まり、<b>260px</b> が余ります。flex-grow 1、2、1 で 65 / 130 / 65 に分けられ、幅は <b>165、230、165</b>。', 4200, 'hcx-f4-i1'],
      [FL4.ids('.cards {', '.cards > *'), '<b>flex-wrap: wrap</b> なら、収まらない項目は次の行に移ります。600px には 220px のカード2枚と間隔が入り、3枚目は折り返します。', 4000],
      [FL4.ids('display: flex', 'justify-content: center', 'align-items'), 'フレックスボックスは物を行や列に並べるときに: ツールバー、横に並ぶカード、箱の中央寄せ。', 3400]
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
    level: 'mid', id: 'css-grid', title: 'CSS グリッド', pillar: 'レイアウト', file: 'grid.css',
    tag: 'グリッドは<b>行と列を同時に</b>配置します。トラックを定義すると、項目がそこを埋めるか、<b>線番号</b>や<b>名前付きエリア</b>で置かれます。',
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
      K.note('hcx-g5-n5', 350, 130, 290, 'HTML は同じで、画面の順番だけが変わります。キーボードやスクリーンリーダーの利用者はソースの順をたどるので、ソースの順は自然に保ちます。', 'amber') +
      K.note('hcx-g5-n7', 350, 130, 290, '同じルールが、メディアクエリなしで <b>600px では4列</b>、<b>300px では2列</b>になります。', 'green') +
      K.moral('hcx-g5-moral', '2次元のレイアウトはグリッド、1行か1列はフレックスボックス'),
    steps: K.steps(R5, [
      [FL5.ids('display: grid', '1fr 2fr 1fr', 'gap: 20px'), '<b>fr</b> は余った空間の取り分です。600px から 20px の間隔2つを引くと 560px。4つ分で1つ <b>140px</b>、つまり 140、280、140。', 4000],
      [FL5.ids('1fr 2fr 1fr'), '定義するのは列だけです。追加の項目は自動で新しい行に<b>流れ込み</b>、どの行も同じ列の線に従います。'],
      [FL5.ids('.grid4'), '<b>repeat(4, 1fr)</b> は等しい4列を作ります。(600 − 3 × 20) ÷ 4 = それぞれ <b>135px</b>。'],
      [FL5.ids('.wide'), 'グリッドの線は <b>1</b> から数えます。<b>grid-column: 1 / 3</b> は線1から線3までなので、A は2列にまたがり <b>290px</b> です。', 4000, 'hcx-g5-i0'],
      [FL5.ids('.page {', '160px 1fr', 'grid-template-areas', '"head head"', '"side main"', '"foot foot"', 'grid-area: head'), '<b>grid-template-areas</b> はレイアウトを文字で描きます。各項目が自分のエリア名を持ち、ページがその絵のように読めます。', 4200],
      [FL5.ids('@media (max-width', 'grid-template-columns: 1fr;', '"head" "main"'), '狭い画面ではエリアを1列に描き直します。HTML に触れずにサイドバーが main の下に移ります。', 4000, 'hcx-g5-n5'],
      [FL5.ids('.cards {', 'repeat(auto-fit'), '<b>repeat(auto-fit, minmax(130px, 1fr))</b>: 130px 以上で収まるだけ列を作ります。600px なら <b>4</b> 列。', 4000],
      [FL5.ids('repeat(auto-fit'), 'コンテナーを 300px にすると、同じルールで 140px の列が <b>2</b> つ。メディアクエリなしでレスポンシブです。', 3800, 'hcx-g5-n7'],
      [FL5.ids('display: grid'), '行と列の両方が大事なときはグリッドを: ページレイアウト、カードのギャラリー、フォーム。', 3400]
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
    level: 'mid', id: 'responsive-layout', title: 'レスポンシブレイアウト', pillar: 'レイアウト', file: 'responsive.css',
    tag: '1つのページをすべての画面に。<b>viewport タグ</b>、<b>モバイルファースト</b>の土台、列を足す<b>メディアクエリ</b>、そして<b>相対単位</b>。',
    code: L6.join('\n'),
    html:
      K.chip('hcx-r6-vw', 20, 12, '画面 <b id="hcx-r6-vwn"></b> · 列 <b id="hcx-r6-vwc"></b>', 'blue') +
      I('hcx-r6-dev', 20, 56, '<div id="hcx-r6-scr"><div id="hcx-r6-in"><div class="hcx-r6-bar"></div><div id="hcx-r6-img"></div><div id="hcx-r6-grid">' +
        [0, 1, 2].map(function (i) { return '<div class="hcx-r6-card"><i></i><i></i></div>'; }).join('') + '</div></div></div>',
        { cls: 'hcx-r6-dev hidden' }) +
      K.note('hcx-r6-n0', 250, 56, 400, 'viewport タグなし: スマホはページを約 <b>980px</b> 幅で組み立ててから縮めます。文字は豆粒のようになります。', 'red') +
      K.box('hcx-r6-meta', 250, 56, 400, '<div class="hcx-hd">レイアウト幅 = 端末の幅</div>' + K.code(C6.code.meta), 'green') +
      K.box('hcx-r6-base', 250, 56, 400, '<div class="hcx-hd">モバイルファースト: 基本の CSS は小さな画面</div>' + K.code(C6.code.base), 'blue') +
      K.box('hcx-r6-rem', 250, 56, 400, '<div class="hcx-hd">rem はルートの文字サイズに従う</div>' +
        K.field('hcx-r6-r0', '既定のルート ' + R6D.ROOT + 'px', R6D.BODY + 'rem = ' + R6D.BODY * R6D.ROOT + 'px') +
        K.field('hcx-r6-r1', '利用者の設定 ' + R6D.USER + 'px', R6D.BODY + 'rem = ' + R6D.BODY * R6D.USER + 'px', 'hcx-hot') +
        '<div class="hcx-sub">文字は利用者の設定に合わせて大きくなります。固定の 18px では無視されます。</div>', 'purple') +
      K.box('hcx-r6-cl', 250, 56, 400, '<div class="hcx-hd">流動的な見出し: ' + esc(C6.code.clamp) + '</div>' +
        R6D.VIEW.map(function (v, i) {
          var tag = R6_FS[i] === R6D.CL.min * R6D.ROOT ? ' (最小)' : R6_FS[i] === R6D.CL.max * R6D.ROOT ? ' (最大)' : '';
          return K.field('hcx-r6-c' + i, '画面 ' + v + 'px', R6_FS[i] + 'px' + tag);
        }).join(''), 'amber') +
      K.box('hcx-r6-im', 250, 56, 400, '<div class="hcx-hd">はみ出さず、ずれない画像</div>' + K.code(C6.code.img) +
        '<div class="hcx-sub">width と height があれば、画像が届く前にブラウザーが場所を確保できます。</div>', 'green') +
      K.moral('hcx-r6-moral', '小さく始め、min-width で列を足し、文字は rem で'),
    steps: K.steps(R6, [
      [FL6.ids('<meta name'), '<b>viewport タグ</b>がないと、スマホは約 <b>980px</b> 幅のふりをしてページを縮めます。すべてが小さくなります。', 4000, 'hcx-r6-n0'],
      [FL6.ids('<meta name', 'content="width=device-width'), '<b>width=device-width</b> なら、レイアウトの幅が画面と同じになります。360px のスマホに読みやすい<b>1</b>列が出ます。', 4000],
      [FL6.ids('mobile first', '.cards { display: grid'), '<b>モバイルファースト</b>: 基本の CSS はメディアクエリなしで最小の画面に合わせ、広い画面ではそこに<b>足して</b>いきます。'],
      [FL6.ids('@media (min-width: 768px)', 'repeat(2, 1fr)'), '<b>768px</b> 以上では、最初のメディアクエリで <b>2列</b>になります。', 3600, 'hcx-r6-vw'],
      [FL6.ids('@media (min-width: 1024px)', 'repeat(3, 1fr)'), '<b>1024px</b> 以上では <b>3列</b>。ブレークポイントは端末名ではなく、内容が崩れる幅で選びます。', 3800, 'hcx-r6-vw'],
      [FL6.ids('body { font-size'), '<b>rem</b> はルートの文字サイズが基準です。1.125rem は既定で <b>18px</b>、20px に設定した利用者には <b>22.5px</b>。', 4000, 'hcx-r6-r1'],
      [FL6.ids('h1 { font-size: clamp'), '<b>clamp()</b> はサイズを上下限の間で流動的にします。360px のスマホで 24px、768px で 31.36px、広い画面では 40px が上限です。', 4200, 'hcx-r6-cl'],
      [FL6.ids('img {', '<img src'), '<b>max-width: 100%</b> で画像は箱からはみ出しません。<b>width</b> と <b>height</b> 属性が場所を確保し、ページがずれません。', 4000, 'hcx-r6-im'],
      [FL6.ids('mobile first', '@media (min-width: 768px)'), 'ウィンドウを狭くしたり 200% に拡大したりしてテストしましょう。良いレイアウトはどちらにも耐えます。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    flexbox: {
      facts: [['主軸', 'flex-direction の方向。justify-content はこの軸に沿って働く'],
        ['交差軸', '主軸を横切る方向。align-items と align-self はこの軸に沿って働く'],
        ['flex: 1 1 100px', '伸び 1、縮み 1、100px の基準サイズから始める'],
        ['min-width: auto', 'min-width: 0 にしない限り、フレックス項目は内容より小さく縮まない'],
        ['gap', '項目の間の余白。フレックスボックスとグリッドで使える']],
      pitfalls: ['flex-direction: column に変えた後、justify-content と align-items を取り違える。',
        '内容の違う項目に flex: 1 で同じ幅になると思う。均等に分けるなら flex: 1 1 0。',
        '縮まない長い単語や URL: 項目は min-content の幅を保ちます。',
        'CSS グリッドのほうが簡単なのに、ページ全体をフレックスの行の入れ子で組む。'],
      uses: ['ナビゲーションバー、ツールバー、ボタンのグループ。', '箱を縦横とも中央に: display: flex; justify-content: center; align-items: center。',
        'margin-top: auto でカードのフッターを下端に押しやる。'],
      interview: [{ q: 'コンテナー 500px、flex: 1 1 100px の項目3つ、gap 10px。それぞれの幅は?', a: '余り = 500 − 300 − 20 = 180 を均等に分け、それぞれ +60 で 160px。' },
        { q: 'align-items: stretch は何をする?', a: 'その方向に固定サイズがない限り、項目を行の交差方向いっぱい (行なら高さ) に広げます。これが既定値です。' }]
    },
    'css-grid': {
      facts: [['fr', '固定トラックと間隔を引いた残りの空間の取り分'],
        ['グリッド線', '1 から数える。負の数は末尾から数える (-1 が最後の線)'],
        ['grid-template-areas', '文字列で領域に名前を付ける。各行の文字列はセルの数をそろえる'],
        ['auto-fit vs auto-fill', 'auto-fit は空のトラックをつぶして項目を伸ばし、auto-fill はトラックを残す'],
        ['subgrid', '入れ子のグリッドが親のトラックを再利用できる']],
      pitfalls: ['fr の取り分を計算する前に間隔が引かれることを忘れる。',
        'grid-area で見た目の位置を動かしすぎて、読み上げの順が見た目と合わなくなる。',
        '長方形にならないエリア名: テンプレートは無効になり無視されます。',
        'フレックスボックスで足りるボタン1行にグリッドを使う。'],
      uses: ['ページの骨格: ヘッダー、サイドバー、メイン、フッター。', 'auto-fit と minmax で並び替わるカードのギャラリー。',
        'ラベルと入力欄を2列にそろえたフォーム。'],
      interview: [{ q: 'コンテナー 820px、grid-template-columns: 1fr 3fr、gap 20px。列の幅は?', a: '800px を 200px ずつ4つに分けて、200px と 600px。' },
        { q: 'フレックスボックスよりグリッドを選ぶのはどんなとき?', a: '行と列を一緒に制御するときや、決まったレイアウトに項目を置くとき。フレックスボックスは1方向に流れる内容向きです。' }]
    },
    'responsive-layout': {
      facts: [['viewport タグ', 'width=device-width, initial-scale=1 でレイアウト幅を画面に合わせる'],
        ['min-width query', 'ある幅以上で適用される。モバイルファーストに自然に合う'],
        ['rem', 'ルートの文字サイズが基準 (ブラウザーの既定は 16px)'],
        ['vw', 'ビューポート幅の 1%'],
        ['clamp(min, preferred, max)', '推奨値を、最小と最大の間に収める']],
      pitfalls: ['html の font-size を px で指定し、利用者が選んだ文字サイズを上書きする。',
        '特定のスマホの機種名に合わせたブレークポイント。端末より内容のほうが早く変わります。',
        'width と height 属性のない画像で、読み込み中にページがずれる。',
        '並べ替えずに、スマホで大事な内容を隠す。'],
      uses: ['今は多くのサイトで訪問の大部分がスマホからなので、小さなレイアウトこそが主役です。',
        'デザインシステムは少数の共通ブレークポイントと、流動的な文字サイズの段階を決めます。',
        'コンテナークエリ (@container) なら、部品が画面ではなく自分の幅に反応できます。'],
      interview: [{ q: 'なぜモバイルファースト?', a: '基本の CSS がシンプルなままどこでも動き、大きな画面は min-width のクエリでレイアウトを足すだけです。小さな端末が読み込み適用する上書き CSS も少なくなります。' },
        { q: '480px の画面で clamp(1rem, 2.5vw, 2rem) はいくつ?', a: '2.5vw = 12px で最小の 16px を下回るので、16px (1rem)。' }]
    }
  });
})();
