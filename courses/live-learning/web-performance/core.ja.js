/* Web Performance track: Foundations lessons (level 'core') + the small stage kit (window.WPF) every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k (what is shown,
 * every text, every tone), so a jump or deep link lands on exactly the same picture as playback.
 * Every number on stage comes from the data at the top of each lesson, with a check that throws if it drifts.
 * Code-like labels live under a `code` key, so they stay in English in Japanese.
 * Every class and id starts with wpf- (CSS: core.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var K = window.WPF = {
    I: I, svg: svg, wire: wire, esc: esc, TONES: TONES,
    box: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden' }); },
    chip: function (id, x, y, html, tone) { return I(id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }); },
    note: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'wpf-note ' + (tone || 'amber') + ' hidden' }); },
    label: function (id, x, y, html) { return I(id, x, y, html, { cls: 'label hidden' }); },
    tick: function (id, x, y, html) { return I(id, x, y, html, { cls: 'wpf-tick hidden' }); },
    bar: function (id, x, y, w, tone, text) {
      return I(id, x, y, text ? '<span class="wpf-bt">' + text + '</span>' : '', { w: Math.max(3, w), cls: 'wpf-bar ' + (tone || 'gray') + ' hidden' });
    },
    dot: function (id, x, y, tone) { return I(id, x, y, '', { cls: 'wpf-dot ' + (tone || 'blue') + ' hidden' }); },
    axis: function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'wpf-axis hidden' }); },
    vline: function (id, x, y1, y2, cls) { return wire(id, 'M ' + x + ' ' + y1 + ' L ' + x + ' ' + y2, { marker: 'none', cls: 'wpf-v ' + (cls || '') }); },
    moral: function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    code: function (s, id) { return '<div class="wpf-code"' + (id ? ' id="' + id + '"' : '') + '>' + esc(s) + '</div>'; },
    field: function (id, l, r) { return '<div class="field" id="' + id + '"><i>' + l + '</i><b id="' + id + 'v">' + r + '</b></div>'; },
    pad: function (s, n) { while (s.length < n) s += ' '; return s; },
    /* show/hide boxes, or draw/undraw svg wires */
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
    w: function (a, id, px) { a.css(id, 'width', Math.max(3, px) + 'px'); },
    /* rows: [lines, say, wait, flashId] → steps that call R(a, k) */
    steps: function (R, rows) {
      return rows.map(function (r, k) {
        return { line: r[0], say: r[1], run: function (a) { R(a, k); if (r[3]) a.flash(r[3]); }, wait: r[2] || 3600 };
      });
    },
    /* Core Web Vitals thresholds (p75): good ≤ good, poor > poor */
    LIMITS: { LCP: [2500, 4000], INP: [200, 500], CLS: [0.1, 0.25] },
    rate: function (m, v) { var t = K.LIMITS[m]; return v <= t[0] ? 'good' : v <= t[1] ? 'ni' : 'poor'; },
    rateTone: function (m, v) { return { good: 'green', ni: 'amber', poor: 'red' }[K.rate(m, v)]; },
    /* nearest-rank percentile of a list */
    pct: function (list, p) { var s = list.slice().sort(function (x, y) { return x - y; }); return s[Math.ceil(p * s.length) - 1]; }
  };

  var S = [];

  /* ======================= 1. From click to pixels ======================= */
  var NAV = { domainLookupStart: 10, domainLookupEnd: 50, connectStart: 50, secureConnectionStart: 110, connectEnd: 180,
    requestStart: 182, responseStart: 480, responseEnd: 620, domContentLoadedEventEnd: 1350, loadEventEnd: 2400 };
  var FCP1 = 900, LCP1 = 1900;
  var V1 = {
    dns: NAV.domainLookupEnd - NAV.domainLookupStart, tcp: NAV.secureConnectionStart - NAV.connectStart,
    tls: NAV.connectEnd - NAV.secureConnectionStart, wait: NAV.responseStart - NAV.requestStart,
    ttfb: NAV.responseStart, dl: NAV.responseEnd - NAV.responseStart, dcl: NAV.domContentLoadedEventEnd, load: NAV.loadEventEnd
  };
  if (V1.dns !== 40 || V1.tcp !== 60 || V1.tls !== 70 || V1.wait !== 298 || V1.ttfb !== 480 || V1.dl !== 140) throw new Error('click-to-pixels: data');
  var P1 = [
    ['DNS', NAV.domainLookupStart, NAV.domainLookupEnd, 'purple'],
    ['TCP', NAV.connectStart, NAV.secureConnectionStart, 'blue'],
    ['TLS', NAV.secureConnectionStart, NAV.connectEnd, 'blue'],
    ['サーバー待ち', NAV.requestStart, NAV.responseStart, 'amber'],
    ['HTML のダウンロード', NAV.responseStart, NAV.responseEnd, 'green'],
    ['パースと取得', NAV.responseEnd, NAV.domContentLoadedEventEnd, 'gray'],
    ['画像とその他', NAV.domContentLoadedEventEnd, NAV.loadEventEnd, 'gray']
  ];
  var X1 = 190, SC1 = 0.23;
  var x1 = function (ms) { return Math.round(X1 + ms * SC1); };
  if (x1(V1.load) > 760) throw new Error('click-to-pixels: layout');
  var pad = K.pad;
  var R1 = function (a, k) {
    K.on(a, 'wpf-c1-ax wpf-c1-t0 wpf-c1-t1 wpf-c1-t2 wpf-c1-t3 wpf-c1-t4 wpf-c1-clk wpf-c1-lc', true);
    var rowAt = [1, 2, 2, 3, 4, 5, 7];
    P1.forEach(function (p, i) {
      K.on(a, 'wpf-c1-b' + i + ' wpf-c1-l' + i, k >= rowAt[i]);
      K.cls(a, 'wpf-c1-b' + i, 'wpf-hot', (k === 3 && i === 3) || (k >= 8 && i <= 4));
    });
    K.on(a, 'wpf-c1-mdcl wpf-c1-vdcl', k >= 5);
    K.on(a, 'wpf-c1-mfcp wpf-c1-vfcp', k >= 6);
    K.on(a, 'wpf-c1-mlcp wpf-c1-vlcp wpf-c1-mld wpf-c1-vld', k >= 7);
    K.on(a, 'wpf-c1-note wpf-c1-moral', k >= 8);
  };
  var C1 = { code: {
    fcp: 'FCP ' + FCP1 + ' ms', lcp: 'LCP ' + LCP1 + ' ms', dcl: 'DCL ' + V1.dcl + ' ms', load: 'load ' + V1.load + ' ms', click: 'click · t = 0',
    ticks: ['0', '600', '1200', '1800', '2400 ms']
  } };
  S.push({
    level: 'core', id: 'click-to-pixels', title: 'クリックから画面表示まで', pillar: '読み込み', file: 'nav-timing.js',
    tag: 'ページの読み込みは、ネットワークとブラウザの作業の<b>タイムライン</b>です。Navigation Timing API で各段階の時間がわかります。',
    code: [
      '// Hoshi Books · fictional shop, one page load',
      "const [nav] = performance.getEntriesByType('navigation');",
      '// every time is in ms since the click (startTime = 0)',
      pad('const dns  = nav.domainLookupEnd - nav.domainLookupStart;', 59) + '// ' + V1.dns,
      pad('const tcp  = nav.secureConnectionStart - nav.connectStart;', 59) + '// ' + V1.tcp,
      pad('const tls  = nav.connectEnd - nav.secureConnectionStart;', 59) + '// ' + V1.tls,
      pad('const wait = nav.responseStart - nav.requestStart;', 59) + '// ' + V1.wait,
      pad('const ttfb = nav.responseStart;', 59) + '// ' + V1.ttfb,
      pad('const download = nav.responseEnd - nav.responseStart;', 59) + '// ' + V1.dl,
      pad('const dcl  = nav.domContentLoadedEventEnd;', 59) + '// ' + V1.dcl,
      "const [fcp] = performance.getEntriesByName('first-contentful-paint');",
      '//    fcp.startTime → ' + FCP1,
      '// LCP comes from a PerformanceObserver (later lesson) → ' + LCP1,
      pad('const load = nav.loadEventEnd;', 59) + '// ' + V1.load,
      'console.table({ dns, tcp, tls, wait, ttfb, download, dcl, load });'
    ].join('\n'),
    html: svg(
        K.vline('wpf-c1-lc', x1(0), 14, 250) +
        K.vline('wpf-c1-vfcp', x1(FCP1), 14, 280, 'wpf-green') + K.vline('wpf-c1-vlcp', x1(LCP1), 14, 280, 'wpf-green') +
        K.vline('wpf-c1-vdcl', x1(V1.dcl), 14, 314) + K.vline('wpf-c1-vld', x1(V1.load), 14, 314)) +
      P1.map(function (p, i) {
        var y = 20 + i * 32, ms = p[2] - p[1];
        return K.label('wpf-c1-l' + i, 20, y + 3, p[0] + ' <b>' + ms + ' ms</b>') +
          K.bar('wpf-c1-b' + i, x1(p[1]), y, Math.round(ms * SC1), p[3]);
      }).join('') +
      K.axis('wpf-c1-ax', X1, 250, Math.round(V1.load * SC1)) +
      C1.code.ticks.map(function (t, i) { return K.tick('wpf-c1-t' + i, x1(i * 600), 258, t); }).join('') +
      K.chip('wpf-c1-clk', 60, 282, C1.code.click, 'purple') +
      K.chip('wpf-c1-mfcp', x1(FCP1) - 44, 282, C1.code.fcp, 'green') +
      K.chip('wpf-c1-mlcp', x1(LCP1) - 44, 282, C1.code.lcp, 'green') +
      K.chip('wpf-c1-mdcl', x1(V1.dcl) - 50, 316, C1.code.dcl, 'gray') +
      K.chip('wpf-c1-mld', x1(V1.load) - 104, 316, C1.code.load, 'gray') +
      K.note('wpf-c1-note', 20, 340, 400, '最初の ' + NAV.responseEnd + ' ms はネットワークとサーバーの時間です。その前にピクセルは表示できません。', 'amber') +
      K.moral('wpf-c1-moral', '各段階を測り、いちばん大きいものを直す'),
    steps: K.steps(R1, [
      [[1, 2], 'ページの読み込みはタイムラインです。時間はすべてクリックからのミリ秒で、クリック時が <b>startTime = 0</b> です。'],
      [[3], 'まずブラウザはショップの IP アドレスを調べます。<b>DNS</b> にかかる時間は ' + V1.dns + ' ms です。', 3200, 'wpf-c1-b0'],
      [[4, 5], '次に接続を開きます: <b>TCP</b>（' + V1.tcp + ' ms）と HTTPS のための <b>TLS</b> ハンドシェイク（' + V1.tls + ' ms）。どちらも往復の通信が必要です。'],
      [[6, 7], 'リクエストが送られ、サーバーが処理します。待ち時間は ' + V1.wait + ' ms なので、最初のバイトが届くのはクリックから ' + V1.ttfb + ' ms 後です。これが <b>TTFB</b> です。', 3800, 'wpf-c1-b3'],
      [[8], 'HTML のダウンロードは ' + V1.dl + ' ms。ブラウザは最初のバイトが届いた時点でパースを始めます。'],
      [[9], 'パースで CSS・スクリプト・画像が見つかり、取得されます。<b>DOMContentLoaded</b> が発生するのは ' + V1.dcl + ' ms です。', 3400, 'wpf-c1-mdcl'],
      [[10, 11], 'それより前、最初の文字が描画されるのは ' + FCP1 + ' ms です: <b>First Contentful Paint</b>。ユーザーは何かが起きていると分かります。', 3600, 'wpf-c1-mfcp'],
      [[12, 13], '大きなヒーロー画像が描画されるのは ' + LCP1 + ' ms（<b>LCP</b>）、すべての画像が終わって <b>load</b> イベントが発生するのは ' + V1.load + ' ms です。', 3800, 'wpf-c1-mlcp'],
      [[14], 'ユーザーが感じるのは load イベントではなく<b>描画</b>の瞬間です。そして、その描画をどれだけ早く始められるかはネットワークの段階で決まります。', 3800]
    ])
  });

  /* ======================= 2. Core Web Vitals ======================= */
  var M2 = ['LCP', 'INP', 'CLS'];
  var FIELD2 = { LCP: 3100, INP: 160, CLS: 0.31 };
  var MAX2 = { LCP: 6000, INP: 750, CLS: 0.375 };
  var VISITS2 = [1300, 1700, 2000, 2400, 2800, 3100, 3600, 5200];
  var P75_2 = K.pct(VISITS2, 0.75);
  if (P75_2 !== FIELD2.LCP || K.rate('LCP', 3100) !== 'ni' || K.rate('INP', 160) !== 'good' || K.rate('CLS', 0.31) !== 'poor') throw new Error('core-web-vitals: data');
  var fmt2 = function (m, v) { return m === 'CLS' ? String(v) : m === 'LCP' ? (v / 1000) + ' s' : v + ' ms'; };
  var MEAN2 = ['読み込み: メインのコンテンツが表示される時点', '応答性: タップやキーへの反応', '視覚的な安定性: コンテンツがどれだけずれるか'];
  var LIM2 = ['良好 ≤ 2.5 s · 不良 > 4 s', '良好 ≤ 200 ms · 不良 > 500 ms', '良好 ≤ 0.1 · 不良 > 0.25'];
  var VERD2 = { good: '良好', ni: '改善が必要', poor: '不良' };
  var R2 = function (a, k) {
    M2.forEach(function (m, i) {
      K.on(a, 'wpf-c2-c' + i, true);
      var intro = k >= 1 + i, val = i === 0 ? k >= 4 : k >= 5;
      K.on(a, 'wpf-c2-s' + i, intro);
      K.on(a, 'wpf-c2-p' + i + ' wpf-c2-v' + i, val);
      a.css('wpf-c2-p' + i, 'left', (val ? Math.min(98, FIELD2[m] / MAX2[m] * 100) : 0).toFixed(1) + '%');
      K.tone(a, 'wpf-c2-c' + i, val ? K.rateTone(m, FIELD2[m]) : intro ? 'blue' : 'gray');
    });
    VISITS2.forEach(function (v, j) {
      K.on(a, 'wpf-c2-q' + j + ' wpf-c2-qt' + j, k >= 6);
      K.cls(a, 'wpf-c2-q' + j, 'wpf-hot', k >= 7 && v === P75_2);
    });
    K.on(a, 'wpf-c2-ql', k >= 6);
    K.on(a, 'wpf-c2-qp', k >= 7);
    K.on(a, 'wpf-c2-verd wpf-c2-moral', k >= 8);
  };
  var QX2 = 50, QB2 = 336, QH2 = 116 / 5200;
  S.push({
    level: 'core', id: 'core-web-vitals', title: 'Core Web Vitals', pillar: '指標', file: 'vitals.js',
    tag: 'ページの<b>体感</b>は 3 つの数値で表せます。読み込みの LCP、応答性の INP、安定性の CLS で、<b>75 パーセンタイル</b>で判定します。',
    code: [
      '// the three Core Web Vitals and their thresholds (p75)',
      'const LIMITS = {',
      '  LCP: { good: 2500, poor: 4000 },  // ms: main content painted',
      '  INP: { good: 200,  poor: 500  },  // ms: reaction to input',
      '  CLS: { good: 0.1,  poor: 0.25 },  // score: unexpected movement',
      '};',
      'function rate(metric, value) {',
      '  const { good, poor } = LIMITS[metric];',
      "  if (value <= good) return 'good';",
      "  if (value <= poor) return 'needs-improvement';",
      "  return 'poor';",
      '}',
      '// Komorebi Travel · fictional site, p75 of real visits',
      "rate('LCP', " + FIELD2.LCP + ");  // 'needs-improvement'",
      "rate('INP', " + FIELD2.INP + ");   // 'good'",
      "rate('CLS', " + FIELD2.CLS + ");  // 'poor'",
      '// p75: sort the visits, take the value 75% are at or below',
      'const visits = [' + VISITS2.join(', ') + '];',
      'p75(visits);  // ' + P75_2,
      '// the page passes only if all three are good'
    ].join('\n'),
    html: svg(K.vline('wpf-c2-qp', QX2 - 10, QB2 - Math.round(P75_2 * QH2), QB2 - Math.round(P75_2 * QH2), '') .replace('L ' + (QX2 - 10), 'L ' + (QX2 + 8 * 58 - 10))) +
      M2.map(function (m, i) {
        var g = K.LIMITS[m][0] / MAX2[m] * 100, p = (K.LIMITS[m][1] - K.LIMITS[m][0]) / MAX2[m] * 100;
        return K.box('wpf-c2-c' + i, 20 + i * 262, 16, 236,
          '<div class="hd">' + m + '</div><div class="wpf-sub">' + MEAN2[i] + '</div>' +
          '<div id="wpf-c2-s' + i + '" class="hidden"><div class="wpf-scale"><b class="g" style="width:' + g.toFixed(1) + '%"></b><b class="a" style="width:' + p.toFixed(1) + '%"></b><b class="r"></b>' +
          '<i class="wpf-pinx hidden" id="wpf-c2-p' + i + '"></i></div><div class="wpf-sub">' + LIM2[i] + '</div></div>' +
          '<div class="wpf-val hidden" id="wpf-c2-v' + i + '">' + fmt2(m, FIELD2[m]) + '<small>' + VERD2[K.rate(m, FIELD2[m])] + '</small></div>', 'gray');
      }).join('') +
      K.label('wpf-c2-ql', QX2, 196, '実際の 8 回の訪問の LCP（並べ替え済み）') +
      VISITS2.map(function (v, j) {
        var h = Math.round(v * QH2);
        return K.bar('wpf-c2-q' + j, QX2 + j * 58, QB2 - h, 38, 'blue').replace('height', 'x') .replace('class="item', 'style="height:' + h + 'px" class="item') +
          K.tick('wpf-c2-qt' + j, QX2 + j * 58 + 19, QB2 + 8, (v / 1000).toFixed(1) + ' s');
      }).join('') +
      K.note('wpf-c2-verd', 540, 226, 240, '判定: <b>不合格</b>。INP は良好でも、LCP は改善が必要、CLS は不良です。', 'red') +
      K.moral('wpf-c2-moral', '実ユーザーの p75 で 3 つとも良好に'),
    steps: K.steps(R2, [
      [[0], '<b>Core Web Vitals</b> は、ユーザーの体感を表す 3 つの指標です。読み込み、応答性、視覚的な安定性です。'],
      [[2], '<b>LCP</b>（Largest Contentful Paint）: 最も大きな画像やテキストのまとまりが表示される時点。良好は 2.5 s 以下です。', 3600, 'wpf-c2-c0'],
      [[3], '<b>INP</b>（Interaction to Next Paint）: タップ・クリック・キーにページがどれだけ速く反応するか。良好は 200 ms 以下です。2024 年 3 月に FID に代わりました。', 4000, 'wpf-c2-c1'],
      [[4], '<b>CLS</b>（Cumulative Layout Shift）: コンテンツがどれだけずれるか。単位のないスコアで、良好は 0.1 以下です。', 3800, 'wpf-c2-c2'],
      [[6, 7, 8, 9, 10, 11, 13], 'Komorebi Travel の実ユーザーでは LCP が 3.1 s。2.5 s と 4 s の間なので<b>改善が必要</b>です。', 3600, 'wpf-c2-v0'],
      [[14, 15], 'INP は 160 ms で<b>良好</b>。しかし CLS は 0.31 で 0.25 を超えるため<b>不良</b>です。', 3400],
      [[16, 17], 'どの数値も実際の訪問の <b>75 パーセンタイル</b>です。訪問を並べ替え、75% の訪問がその値以下になる値を取ります。'],
      [[18], '8 回の訪問のうち 6 番目は ' + P75_2 + ' ms。つまり訪問者の 4 人に 3 人は、3.1 s 以内にメインのコンテンツを見ました。', 3600, 'wpf-c2-q5'],
      [[19], 'ページが合格するのは、p75 で <b>3 つとも</b>良好なときだけです。ここでは 2 つに改善が必要です。', 3600]
    ])
  });

  /* ======================= 3. The critical rendering path ======================= */
  var L3A = [[0, 50, 'green', 'パース'], [50, 350, 'red', 'analytics.js: 取得 + 実行'], [350, 500, 'green', 'パース']];
  var L3B = [[0, 200, 'green', 'パースは止まらない'], [200, 280, 'blue', 'app.js']];
  var DL3 = [30, 180];
  var DCL3A = L3A[2][1], DCL3B = L3B[1][1];
  if (DCL3A !== 500 || DCL3B !== 280 || (L3A[0][1] - L3A[0][0]) + (L3A[2][1] - L3A[2][0]) !== L3B[0][1] - L3B[0][0]) throw new Error('rendering-path: data');
  var X3 = 180, SC3 = 1.1;
  var x3 = function (ms) { return Math.round(X3 + ms * SC3); };
  var PIPE3 = [['wpf-c3-rt', 290, 'レンダーツリー', '見える要素 + スタイル', 112], ['wpf-c3-lay', 428, 'レイアウト', '大きさと位置', 104],
    ['wpf-c3-pnt', 548, 'ペイント', 'ピクセルを塗る', 96], ['wpf-c3-cmp', 660, 'コンポジット', 'レイヤーを重ねる', 120]];
  var C3 = { code: { html: 'HTML', css: 'CSS', laneA: '<script>', laneB: '<script defer>',
    dclA: 'DOM ready ' + DCL3A + ' ms', dclB: 'DOM ready ' + DCL3B + ' ms', dl: 'app.js download' } };
  var R3 = function (a, k) {
    K.on(a, 'wpf-c3-html wpf-c3-dom wpf-c3-w0', true);
    K.on(a, 'wpf-c3-css wpf-c3-cssom wpf-c3-w1', k >= 1);
    K.on(a, 'wpf-c3-blk', k === 1);
    K.on(a, 'wpf-c3-rt wpf-c3-w2 wpf-c3-w3', k >= 2);
    K.on(a, 'wpf-c3-lay wpf-c3-pnt wpf-c3-cmp wpf-c3-w4 wpf-c3-w5 wpf-c3-w6', k >= 3);
    K.tone(a, 'wpf-c3-cssom', k === 1 ? 'red' : 'blue');
    K.on(a, 'wpf-c3-la wpf-c3-a0 wpf-c3-a1 wpf-c3-a2', k >= 4);
    K.cls(a, 'wpf-c3-a1', 'wpf-hot', k === 4);
    K.on(a, 'wpf-c3-da wpf-c3-va', k >= 5);
    K.on(a, 'wpf-c3-lb wpf-c3-b0 wpf-c3-b1 wpf-c3-dl', k >= 6);
    K.on(a, 'wpf-c3-db wpf-c3-vb', k >= 7);
    K.on(a, 'wpf-c3-async', k >= 7);
    K.on(a, 'wpf-c3-moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'rendering-path', title: 'クリティカルレンダリングパス', pillar: 'レンダリング', file: 'index.html',
    tag: '最初の描画の前に、ブラウザは <b>DOM</b> と <b>CSSOM</b> を作る必要があります。ブロックする CSS やスクリプトがその道のりを長くします。',
    code: [
      '<!-- Hoshi Books · product page (fictional) -->',
      '<head>',
      '  <link rel="stylesheet" href="/app.css">   <!-- render-blocking -->',
      '  <script src="/analytics.js"></script>     <!-- parser-blocking -->',
      '  <script src="/app.js" defer></script>     <!-- runs after parsing -->',
      '  <script src="/chat.js" async></script>    <!-- runs when it arrives -->',
      '</head>',
      '<body>',
      "  <h1>Today's picks</h1>",
      '  <img src="/hero.avif" width="800" height="450" alt="">',
      '</body>',
      '<!-- HTML → DOM, CSS → CSSOM',
      '     DOM + CSSOM → render tree → layout → paint → composite -->'
    ].join('\n'),
    html: svg(
        wire('wpf-c3-w0', 'M 80 52 L 118 52') + wire('wpf-c3-w1', 'M 74 130 L 118 130') +
        wire('wpf-c3-w2', 'M 244 56 L 288 84') + wire('wpf-c3-w3', 'M 244 130 L 288 104') +
        wire('wpf-c3-w4', 'M 404 94 L 426 94') + wire('wpf-c3-w5', 'M 534 94 L 546 94') + wire('wpf-c3-w6', 'M 646 94 L 658 94') +
        K.vline('wpf-c3-va', x3(DCL3A), 206, 240, 'wpf-red') + K.vline('wpf-c3-vb', x3(DCL3B), 282, 344, 'wpf-green')) +
      K.chip('wpf-c3-html', 20, 38, C3.code.html, 'gray') +
      K.box('wpf-c3-dom', 120, 22, 124, '<div class="hd">DOM</div><div class="wpf-sub">要素のツリー</div>', 'blue') +
      K.chip('wpf-c3-css', 20, 116, C3.code.css, 'gray') +
      K.box('wpf-c3-cssom', 120, 100, 124, '<div class="hd">CSSOM</div><div class="wpf-sub">すべてのスタイルルール</div>', 'blue') +
      K.note('wpf-c3-blk', 290, 128, 250, 'CSSOM ができるまで描画できません。CSS は<b>レンダリングをブロック</b>します。', 'red') +
      PIPE3.map(function (p) { return K.box(p[0], p[1], 62, p[4], '<div class="hd">' + p[2] + '</div><div class="wpf-sub">' + p[3] + '</div>', 'purple'); }).join('') +
      I('wpf-c3-la', 20, 214, K.code(C3.code.laneA), { cls: 'hidden' }) +
      L3A.map(function (s, i) { return K.bar('wpf-c3-a' + i, x3(s[0]), 212, Math.round((s[1] - s[0]) * SC3), s[2], s[3]); }).join('') +
      K.chip('wpf-c3-da', x3(DCL3A) - 150, 242, C3.code.dclA, 'red') +
      I('wpf-c3-lb', 20, 290, K.code(C3.code.laneB), { cls: 'hidden' }) +
      L3B.map(function (s, i) { return K.bar('wpf-c3-b' + i, x3(s[0]), 288, Math.round((s[1] - s[0]) * SC3), s[2], s[3]); }).join('') +
      I('wpf-c3-dl', x3(DL3[0]), 318, '<span class="wpf-bt">' + C3.code.dl + '</span>', { w: Math.round((DL3[1] - DL3[0]) * SC3), cls: 'wpf-bar blue wpf-ghost hidden' }) +
      K.chip('wpf-c3-db', x3(DCL3B) + 10, 318, C3.code.dclB, 'green') +
      K.note('wpf-c3-async', 20, 346, 400, '<b>async</b>: 並行してダウンロードし、届いたらすぐ実行します。順番は保証されません。', 'blue') +
      K.moral('wpf-c3-moral', 'パスは短く: CSS は小さく、スクリプトは defer で'),
    steps: K.steps(R3, [
      [[7, 8, 9, 10], 'ブラウザは HTML のバイトを読み、<b>DOM</b> を作ります。要素ごとに 1 つのノードを持つツリーです。'],
      [[2], 'CSS は <b>CSSOM</b> になります。ブラウザはそれがないと描画しないので、head にあるスタイルシートは<b>レンダリングをブロック</b>します。', 3800, 'wpf-c3-cssom'],
      [[11, 12], 'DOM と CSSOM から<b>レンダーツリー</b>ができます。見えるノードだけで、それぞれが最終的なスタイルを持ちます。', 3400, 'wpf-c3-rt'],
      [[12], '<b>レイアウト</b>で大きさと位置を計算し、<b>ペイント</b>でピクセルを塗り、<b>コンポジット</b>でレイヤーを重ねて画面に出します。'],
      [[3], '普通の <b>&lt;script&gt;</b> はパーサーを止めます。analytics.js をダウンロードして実行する（300 ms）まで、ブラウザは先を読めません。', 3800, 'wpf-c3-a1'],
      [[3], 'このブロックするスクリプトがあると、DOM の準備ができるのは ' + DCL3A + ' ms です。', 3200, 'wpf-c3-da'],
      [[4], '<b>defer</b> はスクリプトを並行してダウンロードし、パースの後に順番どおり実行します。パーサーは止まりません。', 3600],
      [[4, 5], '同じページで、DOM の準備完了は ' + DCL3B + ' ms。<b>async</b> も並行してダウンロードしますが、届いたらすぐ実行します。チャットのような独立したスクリプトに向いています。', 4000, 'wpf-c3-db'],
      [[0], 'レンダリングをブロックする CSS の 1 バイト 1 バイト、パーサーをブロックするスクリプトの 1 つ 1 つが、ユーザーと最初の描画の間に立ちはだかります。', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'click-to-pixels': {
      facts: [['TTFB', 'Time to First Byte: ナビゲーション開始から、レスポンスの最初のバイトが届くまで。'],
        ['Navigation Timing', 'performance.getEntriesByType("navigation") は、ページ読み込みの各段階のタイムスタンプを持つエントリーを 1 つ返します。'],
        ['FCP', 'First Contentful Paint: 文字や画像が初めて描画される時点。'],
        ['RTT', '往復時間（ラウンドトリップタイム）: メッセージが行って戻るまで。DNS・TCP・TLS はそれぞれ最低 1 回必要です。']],
      pitfalls: ['load イベントだけを見ること。ページが準備できたように見えてからずっと後に発生することも、遅れて来るコンテンツより前に発生することもあります。',
        'サーバーに近いオフィスの Wi-Fi だけでテストすること。そこでは DNS・TCP・TLS の時間がほとんどかかりません。',
        'オリジン（フォント、タグ、API）を増やすたびに、それぞれ DNS・TCP・TLS が必要になることに気づかないこと。'],
      uses: ['遅いページのウォーターフォールを DevTools で読み、問題がサーバー・ネットワーク・ブラウザのどれにあるかを見極める。',
        '実ユーザーの TTFB を記録し、遅いバックエンドや CDN の未設定を見つける。'],
      interview: [{ q: 'URL を入力してから最初の描画までに何が起きますか？', a: 'DNS の名前解決、TCP と TLS の接続、リクエストとサーバー処理（TTFB）、HTML のダウンロードとパース、CSS とブロックするスクリプトの取得、DOM と CSSOM の構築、そしてレイアウトとペイントです。' },
        { q: 'サードパーティのオリジンへの接続時間をどう減らしますか？', a: 'できれば外す、ファイルを自分のサーバーに置く、または <link rel="preconnect"> を付けて DNS・TCP・TLS を早めに済ませます。' }]
    },
    'core-web-vitals': {
      facts: [['LCP', 'Largest Contentful Paint。良好 ≤ 2.5 s、不良 > 4 s。'],
        ['INP', 'Interaction to Next Paint。良好 ≤ 200 ms、不良 > 500 ms。2024 年 3 月から FID に代わる Core Web Vital です。'],
        ['CLS', 'Cumulative Layout Shift。良好 ≤ 0.1、不良 > 0.25。'],
        ['p75', '実際のページ読み込みの 75 パーセンタイル。モバイルとデスクトップで別々に測ります。']],
      pitfalls: ['平均値で報告すること。非常に遅い 1 回と速い多数の回が平均で打ち消し合い、本当の痛みが隠れます。',
        'スマートフォンの実ユーザーのフィールド値が悪いままなのに、ラボの満点を追いかけること。',
        'ある指標を直して別の指標を壊すこと。例: バイトを減らすためにヒーロー画像を遅延読み込みにして、LCP を悪化させる。'],
      uses: ['「モバイルの LCP p75 を 2.5 s 未満に」のようなチーム目標を立てる。',
        'Search Console や CrUX でページを比べ、どのテンプレートから直すか決める。'],
      interview: [{ q: 'なぜ中央値ではなく p75 なのですか？', a: 'p75 は遅い端末やネットワークの人も多く含めてほとんどのユーザーをカバーしつつ、まれな極端な外れ値には左右されません。' },
        { q: 'FID が測っていなかったもので、INP が測るものは何ですか？', a: 'FID は最初の操作の入力遅延だけを測っていました。INP は訪問全体の操作について、次の描画までのすべての時間を測ります。' }]
    },
    'rendering-path': {
      facts: [['レンダリングブロック', '最初の描画の前にブラウザが待つリソース。head 内のスタイルシートなど。'],
        ['パーサーブロック', 'defer も async もない従来のスクリプト。ダウンロードと実行が終わるまで HTML のパースが止まります。'],
        ['defer', '並行してダウンロードし、パースの後、DOMContentLoaded の前に文書の順番どおり実行します。'],
        ['async', '並行してダウンロードし、届いたらすぐ実行します。順番は保証されません。']],
      pitfalls: ['互いに依存するスクリプトに async を使うこと。間違った順番で実行されることがあります。',
        '最初の画面にはごく一部しか要らないのに、全ページ分の大きな CSS を head に置くこと。',
        'width・height・top をアニメーションさせ、毎フレームでレイアウトを起こすこと。transform と opacity ならコンポジターで処理できます。'],
      uses: ['分析タグやウィジェットを defer や async に移し、最初の描画までの時間を短くする。',
        '小さなクリティカル CSS をインライン化し、残りはブロックせずに読み込む。'],
      interview: [{ q: 'defer と async の違いは何ですか？', a: 'どちらもパーサーをブロックせずにダウンロードします。defer はパースの後に順番どおり、async は準備でき次第、順不同で実行します。' },
        { q: 'HTML からピクセルまでの主な段階を挙げてください。', a: 'HTML をパースして DOM、CSS から CSSOM を作り、レンダーツリーにまとめ、レイアウト、ペイント、コンポジットを行います。' }]
    }
  });
})();
