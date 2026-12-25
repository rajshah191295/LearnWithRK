/* Web Performance track: Advanced lessons (level 'adv'). Uses the stage kit window.WPF from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k, so a jump or deep
 * link lands on exactly the same picture as playback. Every number on stage comes from the data at the top
 * of each lesson, with a check that throws if it drifts. Every class and id starts with wpf- (CSS: core.css,
 * advanced.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.WPF, I = K.I, svg = K.svg, pad = K.pad;
  var sum = function (l) { return l.reduce(function (s, v) { return s + v; }, 0); };
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var S = [];

  /* ======================= 1. Layout shifts and CLS ======================= */
  var VW = 400, VH = 600, PS = 0.55, PX = 50, PY = 34;
  var py = function (v) { return Math.round(PY + v * PS); };
  /* viewport rows (px): header 0-60, banner 60-180, title 60-120 → 180-240, logos 240-300, details 120-360 → 240-480 → 300-540 */
  var SH = [
    { t: 1200, top: 60, h: 300, d: 120 },   // banner pushes title + details down
    { t: 2000, top: 240, h: 240, d: 60 },   // payment logos (no size) push the details down
    { t: 4600, top: 420, h: 150, d: 60 }    // a web font swap wraps a heading
  ];
  SH.forEach(function (s) {
    var lo = s.top, hi = Math.min(VH, s.top + s.h + s.d);
    s.impact = r2((hi - lo) / VH); s.dist = r2(s.d / Math.max(VW, VH)); s.score = r2(s.impact * s.dist); s.union = hi - lo;
  });
  var cls1 = function (shifts) {
    var win = 0, worst = 0, last = 0, first = 0, wins = [];
    shifts.forEach(function (s) {
      if (s.t - last > 1000 || s.t - first > 5000) { win = 0; first = s.t; wins.push(0); }
      win = r2(win + s.score); last = s.t; wins[wins.length - 1] = win; worst = Math.max(worst, win);
    });
    return { worst: worst, wins: wins };
  };
  var CLS_B = cls1(SH), CLS_A = cls1([SH[2]]);
  if (SH[0].score !== 0.14 || SH[1].score !== 0.05 || SH[2].score !== 0.03 || SH[0].union !== 420 || SH[1].union !== 300 ||
    CLS_B.worst !== 0.19 || CLS_B.wins.join() !== '0.19,0.03' || CLS_A.worst !== 0.03 || K.rate('CLS', 0.19) !== 'ni' || K.rate('CLS', 0.03) !== 'good') throw new Error('cls-shifts: data');
  var TX1 = 330, TS1 = 0.07, TB1 = 318, TH1 = 500;
  var tx1 = function (ms) { return Math.round(TX1 + ms * TS1); };
  if (tx1(6000) > 780) throw new Error('cls-shifts: layout');
  var C1 = { code: {
    f: function (s) { return s.union + ' / ' + VH + ' = ' + s.impact; },
    d: function (s) { return s.d + ' / ' + VH + ' = ' + s.dist; },
    sc: function (s) { return s.impact + ' × ' + s.dist + ' = ' + s.score; },
    clsB: 'CLS = ' + CLS_B.worst, clsA: 'CLS = ' + CLS_A.worst, w: ['window 1 · ' + CLS_B.wins[0], 'window 2 · ' + CLS_B.wins[1]],
    ticks: ['0 s', '2 s', '4 s', '6 s'], st: SH.map(function (s) { return String(s.score); })
  } };
  var R1 = function (a, k) {
    var fixed = k >= 7;
    K.on(a, 'wpf-a1-ph wpf-a1-hdr wpf-a1-ttl wpf-a1-det', true);
    K.on(a, 'wpf-a1-ban', k >= 1);
    K.on(a, 'wpf-a1-slot', fixed);
    K.on(a, 'wpf-a1-logo', k >= 4);
    var shift1 = k >= 1, shift2 = k >= 4;
    a.move('wpf-a1-ttl', PX + 8, py(shift1 || fixed ? 180 : 60) + 4);
    a.move('wpf-a1-det', PX + 8, py((shift2 || fixed ? 300 : shift1 ? 240 : 120)) + 4);
    K.on(a, 'wpf-a1-u0', k === 1 || k === 2);
    K.on(a, 'wpf-a1-u1', k === 4);
    var cur = k === 1 || k === 2 ? 0 : k === 4 ? 1 : -1;
    K.on(a, 'wpf-a1-calc', k >= 1 && k <= 4 && k !== 3);
    if (cur >= 0) {
      a.text('wpf-a1-fiv', C1.code.f(SH[cur]));
      a.text('wpf-a1-fdv', k === 1 ? '…' : C1.code.d(SH[cur]));
      a.text('wpf-a1-fsv', k === 1 ? '…' : C1.code.sc(SH[cur]));
    }
    K.cls(a, 'wpf-a1-fi', 'wpf-hot', k === 1 || k === 4);
    K.cls(a, 'wpf-a1-fd wpf-a1-fs', 'wpf-hot', k === 2 || k === 4);
    K.on(a, 'wpf-a1-ax wpf-a1-t0 wpf-a1-t1 wpf-a1-t2 wpf-a1-t3', k >= 3);
    SH.forEach(function (s, i) {
      K.on(a, 'wpf-a1-s' + i + ' wpf-a1-sl' + i, i === 0 ? k >= 3 : i === 1 ? k >= 4 : k >= 5);
      K.cls(a, 'wpf-a1-s' + i, 'wpf-ghost', fixed && i < 2);
    });
    K.on(a, 'wpf-a1-w0 wpf-a1-w1', k >= 5 && !fixed);
    K.on(a, 'wpf-a1-clsb', k === 6);
    K.on(a, 'wpf-a1-clsa wpf-a1-fix', fixed);
    K.on(a, 'wpf-a1-moral', k >= 8);
  };
  var BLK = function (id, top, h, text, tone, extra) {
    return I(id, PX + 8, py(top) + 4, text, { w: Math.round(VW * PS) - 16, h: Math.round(h * PS) - 8, cls: 'wpf-blk ' + (extra || '') + ' hidden', style: '--c:var(--' + tone + ')' });
  };
  S.push({
    level: 'adv', id: 'cls-shifts', title: 'レイアウトシフトと CLS', pillar: '安定性', file: 'cls.js',
    tag: 'CLS は、ユーザーが操作していないのにコンテンツがどれだけ<b>ずれた</b>かを、<b>セッションウィンドウ</b>というまとまりごとに合計し、最も悪いまとまりを採用します。',
    code: [
      '// Hoshi Books · product page on a phone (fictional)',
      'let win = 0, worst = 0, last = 0, first = 0;',
      'new PerformanceObserver((list) => {',
      '  for (const s of list.getEntries()) {',
      '    if (s.hadRecentInput) continue;          // right after input: expected',
      '    const gap = s.startTime - last > 1000;   // over 1 s since the last shift',
      '    const long = s.startTime - first > 5000; // a window lasts at most 5 s',
      '    if (gap || long) { win = 0; first = s.startTime; }',
      '    win += s.value; last = s.startTime;',
      '    worst = Math.max(worst, win);            // CLS = the worst window',
      '  }',
      "}).observe({ type: 'layout-shift', buffered: true });",
      '// score = impact fraction × distance fraction',
      '// banner: ' + SH[0].union + '/' + VH + ' × ' + SH[0].d + '/' + VH + ' = ' + SH[0].impact + ' × ' + SH[0].dist + ' = ' + SH[0].score,
      '// logos:  ' + SH[1].union + '/' + VH + ' × ' + SH[1].d + '/' + VH + '  = ' + SH[1].impact + ' × ' + SH[1].dist + ' = ' + SH[1].score,
      '// fix: .ad-slot { min-height: 120px; }',
      '//      <img src="pay.svg" width="360" height="60" alt="">'
    ].join('\n'),
    html: svg('') +
      I('wpf-a1-ph', PX - 8, PY - 8, '', { w: Math.round(VW * PS) + 16, h: Math.round(VH * PS) + 16, cls: 'wpf-frame hidden' }) +
      BLK('wpf-a1-hdr', 0, 60, 'Hoshi Books', 'gray') +
      BLK('wpf-a1-slot', 60, 120, '予約済み: 120 px', 'green', 'wpf-a-dash') +
      BLK('wpf-a1-ban', 60, 120, '広告バナー（遅れて読み込み）', 'amber') +
      BLK('wpf-a1-ttl', 60, 60, '本のタイトル', 'blue') +
      BLK('wpf-a1-logo', 240, 60, '決済ロゴ', 'purple') +
      BLK('wpf-a1-det', 120, 240, '価格・詳細・購入ボタン', 'blue') +
      I('wpf-a1-u0', PX - 4, py(SH[0].top), '', { w: Math.round(VW * PS) + 8, h: Math.round(SH[0].union * PS), cls: 'wpf-shade hidden' }) +
      I('wpf-a1-u1', PX - 4, py(SH[1].top), '', { w: Math.round(VW * PS) + 8, h: Math.round(SH[1].union * PS), cls: 'wpf-shade hidden' }) +
      K.box('wpf-a1-calc', 330, 20, 440, '<div class="hd">レイアウトシフトのスコア</div>' +
        '<div class="wpf-sm">' + K.field('wpf-a1-fi', '影響: 動いた画面の割合', '') +
        K.field('wpf-a1-fd', '距離: 移動量 ÷ 画面の高さ', '') +
        K.field('wpf-a1-fs', 'スコア', '') + '</div>', 'amber') +
      K.axis('wpf-a1-ax', TX1, TB1, Math.round(6000 * TS1)) +
      C1.code.ticks.map(function (t, i) { return K.tick('wpf-a1-t' + i, tx1(i * 2000), TB1 + 8, t); }).join('') +
      SH.map(function (s, i) {
        var h = Math.round(s.score * TH1);
        return I('wpf-a1-s' + i, tx1(s.t) - 9, TB1 - h, '', { w: 18, h: h, cls: 'wpf-bar ' + (i < 2 ? 'red' : 'amber') + ' hidden', style: 'height:' + h + 'px' }) +
          I('wpf-a1-sl' + i, tx1(s.t), TB1 - h - 18, C1.code.st[i], { cls: 'wpf-tick hidden' });
      }).join('') +
      I('wpf-a1-w0', tx1(SH[0].t) - 16, TB1 + 28, C1.code.w[0], { w: tx1(SH[1].t) - tx1(SH[0].t) + 32, cls: 'wpf-a-win hidden' }) +
      I('wpf-a1-w1', tx1(SH[2].t) - 16, TB1 + 28, C1.code.w[1], { w: 104, cls: 'wpf-a-win hidden' }) +
      I('wpf-a1-clsb', 600, 168, C1.code.clsB, { cls: 'chip big amber hidden' }) +
      I('wpf-a1-clsa', 600, 168, C1.code.clsA, { cls: 'chip big green hidden' }) +
      K.note('wpf-a1-fix', 330, 30, 440, 'バナーの場所は予約済み、ロゴには幅と高さがあります。残るのはフォントによる小さなずれだけです。', 'green') +
      K.moral('wpf-a1-moral', '後から来るものには場所を確保しておく'),
    steps: K.steps(R1, [
      [[0], 'スマートフォンの商品ページです。<b>CLS</b> は、ユーザーが求めていないのに見えているコンテンツがどれだけ動いたかを測ります。', 3600],
      [[12, 13], '1.2 s に広告バナーがタイトルの上に読み込まれ、すべてを押し下げます。赤い範囲が動いた部分で、画面の ' + SH[0].impact * 100 + '% にあたります。', 4200, 'wpf-a1-ban'],
      [[12, 13], '移動量は ' + SH[0].d + ' px、画面の高さは ' + VH + ' px なので、<b>距離の割合</b>は ' + SH[0].dist + 'です。このシフトのスコアは ' + SH[0].score + '.', 3800, 'wpf-a1-fs'],
      [[3, 8], 'シフトは 1 回ごとにタイムライン上の 1 本の棒になります。バナーより前にシフトはありません。', 3200, 'wpf-a1-s0'],
      [[14], '2.0 s にサイズ指定のない決済ロゴが読み込まれ、詳細が ' + SH[1].d + ' px ずれます。スコアはさらに ' + SH[1].score + '.', 3800, 'wpf-a1-logo'],
      [[5, 6, 7, 8], '1 s 未満の間隔で起きたシフトは 1 つの<b>セッションウィンドウ</b>にまとまります（最長 5 s）。4.6 s のフォント差し替えは新しいウィンドウになります。', 4000, 'wpf-a1-w0'],
      [[9], 'CLS は合計ではなく<b>最悪のウィンドウ</b>の値です: ' + CLS_B.worst + '。これは「改善が必要」です。', 3600, 'wpf-a1-clsb'],
      [[15, 16], '対策: バナーの場所を <b>min-height</b> で確保し、画像に <b>width</b> と <b>height</b> を付けます。CLS は次の値に下がります: ' + CLS_A.worst + '.', 4000, 'wpf-a1-clsa'],
      [[4], 'タップやキー入力から 500 ms 以内のシフトは数えません。ユーザーが予想しているからです。問題なのは予想外の動きです。', 3800]
    ])
  });

  /* ======================= 2. JavaScript cost and code splitting ======================= */
  var M2 = [
    ['framework', 45, 'blue', 'keep'], ['app core', 60, 'blue', 'keep'], ['chart-lib', 140, 'purple', 'lazy'],
    ['date-lib', 70, 'amber', 'drop'], ['admin panel', 85, 'purple', 'lazy'], ['polyfills', 40, 'gray', 'slim']
  ];
  var SLIM2 = 5, BUDGET2 = 200, MSKB2 = 4;
  var AT2 = { 3: 2, 5: 3, 4: 4, 2: 5 };      // module index → step it is fixed
  var init2 = function (k) {
    return sum(M2.map(function (m, i) {
      if (AT2[i] === undefined || k < AT2[i]) return m[1];
      return m[3] === 'slim' ? SLIM2 : 0;
    }));
  };
  var TOT2 = init2(0), FIN2 = init2(8);
  if (TOT2 !== 440 || init2(2) !== 370 || init2(3) !== 335 || init2(4) !== 250 || FIN2 !== 110 || TOT2 * MSKB2 !== 1760 || FIN2 * MSKB2 !== 440) throw new Error('js-budget: data');
  var X2 = 150, SC2 = 1.6, SCT2 = 0.9;
  if (X2 + 140 * SC2 > 390 || X2 + TOT2 * SCT2 > 560) throw new Error('js-budget: layout');
  var ST2 = { keep: 'kept', drop: '削除: Intl', slim: 'モダンビルド', lazy: '後で import()' };
  var C2 = {
    tot: function (kb) { return '初期 JS ' + kb + ' KB'; }, ms: function (kb) { return '≈ ' + (kb * MSKB2) + ' ms（メインスレッド）'; },
    budget: '予算 ' + BUDGET2 + ' KB', code: { names: M2.map(function (m) { return m[0]; }) }
  };
  var R2 = function (a, k) {
    M2.forEach(function (m, i) {
      K.on(a, 'wpf-a2-n' + i + ' wpf-a2-b' + i, true);
      var done = AT2[i] !== undefined && k >= AT2[i];
      var kb = done ? (m[3] === 'slim' ? SLIM2 : m[3] === 'drop' ? 0 : m[1]) : m[1];
      K.w(a, 'wpf-a2-b' + i, Math.round(kb * SC2));
      a.text('wpf-a2-b' + i + 't', done && m[3] === 'drop' ? '' : kb + ' KB');
      K.cls(a, 'wpf-a2-b' + i, 'wpf-ghost', done && m[3] === 'lazy');
      K.cls(a, 'wpf-a2-b' + i, 'wpf-hot', AT2[i] === k);
      K.on(a, 'wpf-a2-st' + i, done);
      if (m[3] === 'lazy') K.on(a, 'wpf-a2-lz' + i, done);
    });
    var kb = init2(k);
    K.on(a, 'wpf-a2-tot wpf-a2-bud wpf-a2-vb wpf-a2-tl', true);
    K.w(a, 'wpf-a2-tot', Math.round(kb * SCT2));
    a.text('wpf-a2-tl', C2.tot(kb));
    K.tone(a, 'wpf-a2-tot', kb <= BUDGET2 ? 'green' : 'red');
    K.on(a, 'wpf-a2-ms', k >= 1);
    a.text('wpf-a2-ms', C2.ms(kb));
    K.tone(a, 'wpf-a2-ms', kb <= BUDGET2 ? 'green' : 'red');
    K.on(a, 'wpf-a2-lzc', k >= 4);
    K.on(a, 'wpf-a2-pre', k >= 7);
    K.on(a, 'wpf-a2-moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'js-budget', title: 'JavaScript のコストとコード分割', pillar: 'JavaScript', file: 'dashboard.js',
    tag: 'JavaScript は 1 KB ごとに 2 回コストがかかります。<b>ダウンロード</b>と、メインスレッドでの<b>パースと実行</b>です。',
    code: [
      '// Sakura Mart dashboard (fictional) · initial JS, gzip KB',
      "import { format } from 'date-lib';        // 70 KB for one function",
      "import 'legacy-polyfills';                 // 40 KB, few users need it",
      "import { Chart } from 'chart-lib';         // 140 KB, used below the fold",
      "import { AdminPanel } from './admin.js';   // 85 KB, staff only",
      '// after',
      "const fmt = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'medium' });",
      'if (user.isStaff) {',
      "  const { AdminPanel } = await import('./admin.js');",
      '}',
      'onVisible(chartBox, async () => {',
      "  const { Chart } = await import('chart-lib');",
      '});',
      '// warm the cache when the browser is idle',
      "// <link rel=\"modulepreload\" href=\"/chunks/chart.js\">"
    ].join('\n'),
    html: svg(K.vline('wpf-a2-vb', X2 + Math.round(BUDGET2 * SCT2), 268, 318, 'wpf-green')) +
      M2.map(function (m, i) {
        var y = 22 + i * 36;
        return I('wpf-a2-n' + i, 20, y + 3, K.code(C2.code.names[i]), { cls: 'hidden' }) +
          I('wpf-a2-b' + i, X2, y, '<span class="wpf-bt" id="wpf-a2-b' + i + 't">' + m[1] + ' KB</span>', { w: Math.round(m[1] * SC2), cls: 'wpf-bar ' + m[2] + ' hidden' }) +
          I('wpf-a2-st' + i, 400, y + 1, ST2[m[3]], { cls: 'chip ' + (m[3] === 'lazy' ? 'purple' : 'green') + ' hidden' });
      }).join('') +
      K.box('wpf-a2-lzc', 560, 22, 220, '<div class="hd">遅延チャンク</div><div class="wpf-sub">必要なときだけ読み込む</div>' +
        '<div class="wpf-m-slot">' + M2.map(function (m, i) { return m[3] === 'lazy' ? '<span class="chip purple hidden" id="wpf-a2-lz' + i + '">' + K.esc(m[0]) + ' · ' + m[1] + ' KB</span>' : ''; }).join(' ') + '</div>', 'purple') +
      I('wpf-a2-tot', X2, 278, '', { w: Math.round(TOT2 * SCT2), cls: 'wpf-bar red hidden', style: 'height:30px' }) +
      I('wpf-a2-tl', 20, 284, C2.tot(TOT2), { cls: 'wpf-code hidden', style: 'width:128px;font-weight:700' }) +
      I('wpf-a2-bud', X2 + Math.round(BUDGET2 * SCT2) - 50, 246, C2.budget, { cls: 'chip green hidden' }) +
      I('wpf-a2-ms', X2, 326, C2.ms(TOT2), { cls: 'chip red hidden' }) +
      K.note('wpf-a2-pre', 560, 210, 220, '遅延チャンクは使うときに時間がかかります。アイドル時にプリフェッチします。', 'blue') +
      K.moral('wpf-a2-moral', '最初は JavaScript を減らし、残りは必要なときに読み込む'),
    steps: K.steps(R2, [
      [[0], 'Sakura Mart のダッシュボードは、何かが動く前に ' + TOT2 + ' KB（gzip）の JavaScript を送っています。チームの予算は ' + BUDGET2 + ' KB です。', 3800],
      [[0], 'コストはダウンロードだけではありません。スマートフォンはそれを<b>パース・コンパイル・実行</b>しなければなりません。テスト端末では、その時間がおよそ ' + (TOT2 * MSKB2) + ' ms です。', 4200, 'wpf-a2-ms'],
      [[1, 6], 'date-lib は ' + M2[3][1] + ' KB もあるのに、使うのは書式設定 1 回だけです。組み込みの <b>Intl.DateTimeFormat</b> なら 0 KB で同じことができます。', 3800, 'wpf-a2-b3'],
      [[2], '今ではほとんど使われない古いブラウザ向けのポリフィルです。<b>モダンビルド</b>なら残るのは ' + SLIM2 + ' KB です。', 3600, 'wpf-a2-b5'],
      [[4, 7, 8, 9], '管理画面を開くのはスタッフだけです。動的 <b>import()</b> で別のチャンクに分け、必要なときに読み込みます。', 3800, 'wpf-a2-b4'],
      [[3, 10, 11, 12], 'グラフはファーストビューより下にあります。その枠がスクロールで見えたときに読み込みます。表示に応じた<b>コード分割</b>です。', 3800, 'wpf-a2-b2'],
      [[5], '初期 JS は ' + FIN2 + ' KB になり予算内です。メインスレッドの時間もおよそ ' + (FIN2 * MSKB2) + ' ms です。', 3800, 'wpf-a2-tot'],
      [[13, 14], 'トレードオフ: 遅延チャンクは最初に使うときに遅くなります。アイドル時やホバー時に<b>プリフェッチ</b>して、そのコストを隠します。', 4000, 'wpf-a2-pre'],
      [[0], 'バンドルを測り、<b>予算</b>を決め、最初の画面に必要なものだけを残しましょう。', 3400]
    ])
  });

  /* ======================= 3. Images and web fonts ======================= */
  var CSSW3 = 400, DPR3 = 2, SRC3 = [480, 800, 1200, 1600];
  var pick3 = SRC3.filter(function (w) { return w >= CSSW3 * DPR3; })[0];
  var HERO3 = [820, 190, 68], IMG_KB3 = 60, IMG_N3 = 12, IMG_VIS3 = 3, FONT3 = [4800, 380];
  var BEF3 = HERO3[0] + IMG_KB3 * IMG_N3 + FONT3[0], AFT3 = HERO3[2] + IMG_KB3 * IMG_VIS3 + FONT3[1];
  if (pick3 !== 800 || BEF3 !== 6340 || AFT3 !== 628 || IMG_KB3 * IMG_N3 !== 720 || IMG_KB3 * IMG_VIS3 !== 180) throw new Error('images-fonts: data');
  var PX3 = 30, PY3 = 26, PW3 = 210, PH3 = 240;
  var C3 = { code: {
    hero: ['2400w JPEG · ' + HERO3[0] + ' KB', pick3 + 'w JPEG · ' + HERO3[1] + ' KB', pick3 + 'w AVIF · ' + HERO3[2] + ' KB'],
    imgs: [IMG_N3 + ' × ' + IMG_KB3 + ' KB = ' + IMG_KB3 * IMG_N3 + ' KB', IMG_VIS3 + ' × ' + IMG_KB3 + ' KB = ' + IMG_KB3 * IMG_VIS3 + ' KB'],
    font: [FONT3[0] + ' KB', FONT3[1] + ' KB'],
    tot: BEF3 + ' KB → ' + AFT3 + ' KB', dpr: CSSW3 + ' CSS px × DPR ' + DPR3 + ' = ' + pick3 + ' px'
  } };
  var R3 = function (a, k) {
    K.on(a, 'wpf-a3-ph wpf-a3-hero wpf-a3-c0', true);
    var hs = k >= 2 ? 2 : k >= 1 ? 1 : 0;
    a.text('wpf-a3-c0v', C3.code.hero[hs]);
    K.tone(a, 'wpf-a3-c0', k >= 2 ? 'green' : 'red');
    K.on(a, 'wpf-a3-dpr', k >= 1);
    K.on(a, 'wpf-a3-k0', k >= 1); K.on(a, 'wpf-a3-k1', k >= 2);
    K.cls(a, 'wpf-a3-hero', 'wpf-a-big', k === 0);
    var lazy = k >= 4;
    for (var i = 0; i < IMG_N3; i++) {
      K.on(a, 'wpf-a3-g' + i, k >= 3);
      K.cls(a, 'wpf-a3-g' + i, 'wpf-a-off', lazy && i >= IMG_VIS3);
    }
    K.on(a, 'wpf-a3-fold', k >= 3);
    K.on(a, 'wpf-a3-c1', k >= 3);
    a.text('wpf-a3-c1v', C3.code.imgs[lazy ? 1 : 0]);
    K.tone(a, 'wpf-a3-c1', lazy ? 'green' : 'red');
    K.on(a, 'wpf-a3-k2', lazy);
    K.on(a, 'wpf-a3-c2', k >= 5);
    a.text('wpf-a3-c2v', C3.code.font[k >= 6 ? 1 : 0]);
    K.tone(a, 'wpf-a3-c2', k >= 6 ? 'green' : 'red');
    K.on(a, 'wpf-a3-k3', k >= 6); K.on(a, 'wpf-a3-k4', k >= 7);
    K.on(a, 'wpf-a3-jp', k >= 5);
    K.on(a, 'wpf-a3-swap', k === 7);
    K.on(a, 'wpf-a3-tot wpf-a3-moral', k >= 8);
  };
  var G3 = [];
  for (var g = 0; g < IMG_N3; g++) {
    if (g < IMG_VIS3) G3.push(I('wpf-a3-g' + g, PX3 + 10 + g * 66, PY3 + 160, '', { w: 58, h: 58, cls: 'wpf-blk wpf-a-img hidden', style: '--c:var(--blue)' }));
    else G3.push(I('wpf-a3-g' + g, PX3 + 10 + (g - IMG_VIS3) * 23, PY3 + PH3 + 22, '', { w: 19, h: 19, cls: 'wpf-blk wpf-a-img hidden', style: '--c:var(--blue)' }));
  }
  var card3 = function (n, y, title, val) {
    return K.box('wpf-a3-c' + n, 330, y, 450, '<div class="hd">' + title + '</div>' + K.field('wpf-a3-c' + n, '送信量', val), 'red');
  };
  S.push({
    level: 'adv', id: 'images-fonts', title: '画像と Web フォント', pillar: 'バイト数', file: 'product.html',
    tag: '画像とフォントは、たいてい最も重いバイトです。<b>正しいサイズ</b>を、<b>正しい形式</b>で、<b>正しいタイミング</b>で送ります。',
    code: [
      '<!-- Sakura Mart product page (fictional) -->',
      '<img src="hero-800.avif"',
      '     srcset="hero-480.avif 480w, hero-800.avif 800w,',
      '             hero-1200.avif 1200w, hero-1600.avif 1600w"',
      '     sizes="100vw" width="1600" height="900"',
      '     fetchpriority="high" alt="New Year sale">',
      '<img src="item-07.avif" loading="lazy"',
      '     width="300" height="300" alt="Tea set">',
      '<style>',
      '@font-face {',
      "  font-family: 'Hoshi Sans JP';",
      "  src: url(/fonts/hoshi-jp.s12.woff2) format('woff2');",
      '  unicode-range: U+4E00-4E9F;   /* one slice of kanji */',
      '  font-display: swap;',
      '}',
      '</style>'
    ].join('\n'),
    html: svg('') +
      I('wpf-a3-ph', PX3, PY3, '', { w: PW3, h: PH3, cls: 'wpf-frame hidden' }) +
      I('wpf-a3-hero', PX3 + 10, PY3 + 14, 'ヒーロー', { w: PW3 - 20, h: 136, cls: 'wpf-blk wpf-a-hero hidden', style: '--c:var(--amber)' }) +
      G3.join('') +
      I('wpf-a3-fold', PX3 - 14, PY3 + PH3 - 2, '最初の画面の終わり', { w: PW3 + 28, cls: 'wpf-a-fold hidden' }) +
      I('wpf-a3-dpr', PX3, PY3 + PH3 + 56, C3.code.dpr, { cls: 'chip amber hidden' }) +
      I('wpf-a3-jp', PX3 + PW3 - 70, PY3 + 112, '日本語', { cls: 'chip purple hidden' }) +
      card3(0, 16, 'ヒーロー画像', C3.code.hero[0]) +
      I('wpf-a3-k0', 350, 92, 'srcset + sizes', { cls: 'chip blue hidden' }) +
      I('wpf-a3-k1', 480, 92, 'AVIF', { cls: 'chip blue hidden' }) +
      card3(1, 134, '商品画像', C3.code.imgs[0]) +
      I('wpf-a3-k2', 350, 210, 'loading="lazy" + width/height', { cls: 'chip blue hidden' }) +
      card3(2, 252, '日本語 Web フォント', C3.code.font[0]) +
      I('wpf-a3-k3', 350, 328, 'unicode-range で分割', { cls: 'chip blue hidden' }) +
      I('wpf-a3-k4', 530, 328, 'font-display: swap', { cls: 'chip blue hidden' }) +
      K.note('wpf-a3-swap', 330, 356, 450, '差し替えで文字がずれることがあります。<b>size-adjust</b> で代替フォントの大きさを合わせます。', 'amber') +
      I('wpf-a3-tot', 600, 356, C3.code.tot, { cls: 'chip big green hidden' }) +
      K.moral('wpf-a3-moral', '正しいサイズ、正しい形式、正しいタイミング'),
    steps: K.steps(R3, [
      [[0], '幅 400 CSS px のスマートフォン画面に、2400 px の JPEG ヒーロー画像が届きます: ' + HERO3[0] + ' KB。その大半は誰にも見えないピクセルです。', 3600, 'wpf-a3-c0'],
      [[1, 2, 3, 4], '<b>srcset</b> と <b>sizes</b> があれば、ブラウザは必要なファイルを選びます: 400 px × デバイスピクセル比 2 = ' + pick3 + 'w のファイルです。', 4000, 'wpf-a3-dpr'],
      [[1, 5], '同じ画像を <b>AVIF</b> にすると: ' + HERO3[2] + ' KB（元は ' + HERO3[1] + ' KB）。ヒーロー画像は遅延させず、fetchpriority を high にしたままです。', 3800, 'wpf-a3-k1'],
      [[6], 'ヒーロー画像の下では ' + IMG_N3 + ' 枚の商品写真がすべて一度にダウンロードされますが、最初の画面にあるのは ' + IMG_VIS3 + ' 枚だけです。', 3600, 'wpf-a3-fold'],
      [[6, 7], '<b>loading="lazy"</b> なら、残りはユーザーが近くまでスクロールしたときに取得されます。<b>width</b> と <b>height</b> が場所を確保するので、何もずれません。', 4000, 'wpf-a3-k2'],
      [[9, 10], '日本語の文字には何千ものグリフが必要です。日本語フォントは 1 ウェイトだけでも数 MB になることがあります。ここでは ' + FONT3[0] + ' KB です。', 4000, 'wpf-a3-c2'],
      [[11, 12], '<b>unicode-range</b> はフォントを小さな断片に分けます。ブラウザはページで使う文字の断片だけをダウンロードします: ' + FONT3[1] + ' KB です。', 4000, 'wpf-a3-k3'],
      [[13], '<b>font-display: swap</b> は、まず代替フォントで文字を表示し、後で差し替えます。差し替えでレイアウトが動かないよう、代替フォントを調整します。', 4000, 'wpf-a3-swap'],
      [[0], '最初の画面のコストは ' + AFT3 + ' KB（元は ' + BEF3 + ' KB）になりました。同じページで、これだけ違います。', 3600, 'wpf-a3-tot']
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cls-shifts': {
      facts: [['影響の割合', '動いた要素が、移動前と移動後を合わせて画面に占める割合。'],
        ['距離の割合', '要素が動いた最大の距離を、画面の長いほうの辺で割った値。'],
        ['セッションウィンドウ', '1 s 未満の間隔で続くシフトのまとまりで、最長 5 s。CLS は合計が最も大きいウィンドウです。'],
        ['hadRecentInput', 'タップ・クリック・キー入力から 500 ms 以内のシフトで true になります。これらは数えません。']],
      pitfalls: ['width と height も CSS の aspect-ratio もない画像や iframe。',
        '場所を確保せずに既存のコンテンツの上へ差し込まれる広告・埋め込み・Cookie バー。',
        'transform ではなく top・left・height をアニメーションさせ、ほかのコンテンツを動かしてしまう。'],
      uses: ['ニュースサイトで広告枠の高さを固定して確保する。',
        'size-adjust などのフォントメトリクスの上書きで、代替フォントが Web フォントと同じ場所を取るようにする。'],
      interview: [{ q: 'レイアウトシフトのスコアはどう計算しますか？', a: '影響の割合 × 距離の割合です。CLS は 1 つのセッションウィンドウ内のスコア合計のうち最大のものを取ります。' },
        { q: 'CLS のよくある原因を 3 つと、その対策を挙げてください。', a: 'サイズのない画像（width/height を付ける）、遅れて来る広告や埋め込み（場所を確保する）、Web フォントの差し替え（代替フォントのメトリクスを合わせる、またはフォントをプリロードする）。' }]
    },
    'js-budget': {
      facts: [['コード分割', 'バンドルを必要時に読み込むチャンクに分けること。普通は動的 import() を使います。'],
        ['ツリーシェイキング', '一度も import されない ES モジュールの export を、バンドラーが取り除くこと。'],
        ['パフォーマンス予算', '合意した上限。例: 初期 JS ≤ 200 KB（gzip）。変更のたびに確認します。'],
        ['modulepreload', 'ES モジュールのチャンクを、必要になる前に早めに取得して準備します。']],
      pitfalls: ['圧縮後のサイズだけを比べること。スマートフォンは圧縮前のコードをパースして実行しなければなりません。',
        '細かく分けすぎて、最初の操作に小さなリクエストが何本も順番に必要になること。',
        '関数 1 つのためにユーティリティライブラリを丸ごと import すること。'],
      uses: ['SPA でのルート単位の分割。各ページは自分のコードだけを読み込みます。',
        '日付や数値の書式ライブラリを、組み込みの Intl API に置き換える。'],
      interview: [{ q: '100 KB の JavaScript が 100 KB の画像より高くつくのはなぜですか？', a: '画像のデコードは主にメインスレッドの外で行われます。JavaScript はメインスレッドでパース・コンパイル・実行され、その間は操作がブロックされます。' },
        { q: '大きな初期バンドルをどう減らしますか？', a: 'バンドルマップで分析し、重いライブラリを削除または置き換え、モダンビルドを配信し、あまり使わない機能やファーストビューより下の機能を遅延チャンクに移します。' }]
    },
    'images-fonts': {
      facts: [['srcset / sizes', 'srcset はファイルとその幅の一覧、sizes は画像が表示される幅です。ブラウザがファイルを選びます。'],
        ['AVIF / WebP', '同程度の画質なら、たいてい JPEG よりかなり小さい新しい画像形式。'],
        ['loading="lazy"', 'ネイティブの遅延読み込み: 画像はビューポートに近づいたときにだけ取得されます。'],
        ['unicode-range', '@font-face の記述子: ページがその範囲の文字を使うときだけ、フォントファイルがダウンロードされます。']],
      pitfalls: ['LCP 画像を遅延読み込みにすること。',
        'すべての端末に 1 枚の巨大な画像を送り、CSS で縮小すること。',
        'デザインで使うのは 2 つなのに、大きな日本語フォントのウェイトをいくつも読み込むこと。'],
      uses: ['端末ごとに画像をその場でリサイズ・変換する画像 CDN。',
        'ページを軽くするため、分割された Web フォントやシステムフォントを使う日本のサイト。'],
      interview: [{ q: '端末ごとに正しいサイズの画像をどう配信しますか？', a: 'srcset に複数の幅を用意して正しい sizes 属性を付け、新しい形式を使い、width と height で場所を確保します。' },
        { q: 'font-display: swap は何をしますか？ そのリスクは？', a: 'すぐに代替フォントで文字を表示し、Web フォントが届いたら差し替えます。フォントのメトリクスが違うと、差し替えでレイアウトシフトが起きることがあります。' }]
    }
  });
})();
