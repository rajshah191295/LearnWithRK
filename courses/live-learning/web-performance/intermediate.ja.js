/* Web Performance track: Intermediate lessons (level 'mid'). Uses the stage kit window.WPF from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k, so a jump or deep
 * link lands on exactly the same picture as playback. Every number on stage comes from the data at the top
 * of each lesson, with a check that throws if it drifts. Every class and id starts with wpf- (CSS: core.css,
 * intermediate.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.WPF, I = K.I, svg = K.svg, wire = K.wire, pad = K.pad;
  var sum = function (l) { return l.reduce(function (s, v) { return s + v; }, 0); };
  var S = [];

  /* ======================= 1. Fixing a slow LCP ======================= */
  var P1 = [['TTFB', 'purple', 'HTML の最初のバイトを待つ時間'], ['ロード遅延', 'red', 'TTFB から画像のリクエスト開始まで'],
    ['ロード時間', 'blue', '画像ファイルのダウンロード'], ['レンダー遅延', 'amber', 'ダウンロード完了から描画まで']];
  var B1 = [600, 1400, 900, 300], A1 = [600, 100, 450, 150];
  var TB1 = sum(B1), TA1 = sum(A1);
  if (TB1 !== 3200 || TA1 !== 1300 || K.rate('LCP', TB1) !== 'ni' || K.rate('LCP', TA1) !== 'good') throw new Error('lcp-breakdown: data');
  var X1 = 120, SC1 = 0.19, BY1 = 66, GY1 = 118;
  var x1 = function (ms) { return Math.round(X1 + ms * SC1); };
  if (x1(TB1) > 760) throw new Error('lcp-breakdown: layout');
  var FIX1 = { code: ['', 'no lazy + fetchpriority', '800w AVIF', '<script defer>'] };
  var C1 = { code: { lcp: function (v) { return 'LCP ' + v + ' ms'; }, good: 'good ≤ 2500 ms', ticks: ['0', '1000', '2000', '3000 ms'] } };
  var R1 = function (a, k) {
    var fixed = [false, k >= 4, k >= 5, k >= 6];
    var cur = B1.map(function (v, i) { return fixed[i] ? A1[i] : v; });
    var tot = sum(cur), acc = 0;
    K.on(a, 'wpf-m1-ax wpf-m1-t0 wpf-m1-t1 wpf-m1-t2 wpf-m1-t3 wpf-m1-tot wpf-m1-gl wpf-m1-good wpf-m1-ln', true);
    a.text('wpf-m1-tot', C1.code.lcp(tot));
    K.tone(a, 'wpf-m1-tot', K.rateTone('LCP', tot));
    P1.forEach(function (p, i) {
      K.on(a, 'wpf-m1-s' + i, true);
      a.css('wpf-m1-s' + i, 'left', x1(acc) + 'px');
      K.w(a, 'wpf-m1-s' + i, Math.round(cur[i] * SC1));
      acc += cur[i];
      K.tone(a, 'wpf-m1-s' + i, k === 0 ? 'gray' : p[1]);
      K.cls(a, 'wpf-m1-s' + i, 'wpf-hot', (k === 2 && i === 0) || (k === 3 && i === 1));
      K.on(a, 'wpf-m1-c' + i, k >= 1);
      a.text('wpf-m1-c' + i + 'v', cur[i] + ' ms');
      K.tone(a, 'wpf-m1-c' + i, fixed[i] ? 'green' : (k === 2 && i === 0) || (k === 3 && i === 1) ? p[1] : 'gray');
      K.on(a, 'wpf-m1-f' + i, i > 0 && fixed[i]);
      K.on(a, 'wpf-m1-g' + i, k >= 7);
    });
    K.on(a, 'wpf-m1-gl2', k >= 7);
    K.on(a, 'wpf-m1-moral', k >= 8);
  };
  var acc1 = 0;
  S.push({
    level: 'mid', id: 'lcp-breakdown', title: '遅い LCP を直す', pillar: '読み込み', file: 'lcp.js',
    tag: 'LCP はどれも <b>4 つの部分</b>に分かれます。それを測り、いちばん大きい部分から直します。',
    code: [
      '// Komorebi Travel · top page, mobile p75 (fictional)',
      'new PerformanceObserver((list) => {',
      '  const lcp = list.getEntries().at(-1);  // latest candidate',
      '  console.log(lcp.element, lcp.startTime);',
      "}).observe({ type: 'largest-contentful-paint', buffered: true });",
      '// LCP = TTFB + load delay + load time + render delay',
      '// before: ' + B1.join(' + ') + ' = ' + TB1 + ' ms',
      '// fix 1: the hero was lazy-loaded, so it was found late',
      '//   <img src="hero.jpg" loading="lazy">             ✗',
      '//   <img src="hero.avif" fetchpriority="high">      ✓',
      '// fix 2: a smaller file: 1600w JPEG → 800w AVIF',
      '// fix 3: app.js blocked rendering → <script defer>',
      '// after:  ' + A1.join(' + ') + ' = ' + TA1 + ' ms'
    ].join('\n'),
    html: svg(K.vline('wpf-m1-good', x1(2500), 54, 160, 'wpf-green')) +
      I('wpf-m1-tot', X1, 18, C1.code.lcp(TB1), { cls: 'chip big amber hidden' }) +
      I('wpf-m1-gl', x1(2500) - 70, 22, '良好 ≤ 2500 ms', { cls: 'chip green hidden' }) +
      K.label('wpf-m1-ln', 20, BY1 + 3, '現在') +
      P1.map(function (p, i) { return K.bar('wpf-m1-s' + i, x1(0), BY1, Math.round(B1[i] * SC1), p[1]); }).join('') +
      K.label('wpf-m1-gl2', 20, GY1 + 3, '修正前') +
      P1.map(function (p, i) {
        var h = K.bar('wpf-m1-g' + i, x1(acc1), GY1, Math.round(B1[i] * SC1), p[1]).replace('wpf-bar ', 'wpf-bar wpf-ghost ');
        acc1 += B1[i]; return h;
      }).join('') +
      K.axis('wpf-m1-ax', X1, 160, Math.round(TB1 * SC1)) +
      C1.code.ticks.map(function (t, i) { return K.tick('wpf-m1-t' + i, x1(i * 1000), 168, t); }).join('') +
      P1.map(function (p, i) {
        return K.box('wpf-m1-c' + i, 20 + i * 192, 200, 178,
          '<div class="hd">' + p[0] + '</div><div class="wpf-sub wpf-m-sub2">' + p[2] + '</div>' +
          K.field('wpf-m1-c' + i, 'p75', B1[i] + ' ms') +
          '<div class="wpf-m-fix hidden" id="wpf-m1-f' + i + '">' + K.esc(FIX1.code[i]) + '</div>', 'gray');
      }).join('') +
      K.moral('wpf-m1-moral', '4 つの部分を測り、最大のものから直す'),
    steps: K.steps(R1, [
      [[1, 2, 3, 4], 'ブラウザは <b>PerformanceObserver</b> で LCP を報告します。Komorebi Travel のトップページでは ' + TB1 + ' ms（モバイルの p75）です。'],
      [[5, 6], 'LCP はどれも <b>4 つの部分</b>に分かれます。いちばん大きい部分が、直すべきところを教えてくれます。', 3400],
      [[6], '<b>TTFB</b>（' + B1[0] + ' ms）はサーバーとネットワークの時間です。この部分は次のレッスンのキャッシュで扱います。', 3400, 'wpf-m1-s0'],
      [[7, 8], '最大の部分は<b>ロード遅延</b>です: 画像のリクエストが始まる前に ' + B1[1] + ' ms。ヒーロー画像に <b>loading="lazy"</b> が付いていたため、ブラウザはレイアウトを待ちました。', 4200, 'wpf-m1-c1'],
      [[9], 'ヒーロー画像から遅延読み込みを外し、<b>fetchpriority="high"</b> を付けます。リクエストが早く始まり、ロード遅延は ' + A1[1] + ' ms です。', 4000, 'wpf-m1-s1'],
      [[10], 'スマートフォン画面に 1600 px の JPEG を送っていました。800 px の <b>AVIF</b> なら ' + A1[2] + ' ms でダウンロードできます。元は ' + B1[2] + ' ms です。', 3800, 'wpf-m1-s2'],
      [[11], '画像は届いていたのに、ブロックするスクリプトが描画を遅らせていました。<b>defer</b> を付けると、レンダー遅延は ' + A1[3] + ' ms です。', 3800, 'wpf-m1-s3'],
      [[12], 'LCP は ' + TA1 + ' ms になり、<b>2.5 s</b> のラインを大きく下回りました。点線の行が元の状態です。', 3600, 'wpf-m1-tot'],
      [[5], '当て推量は時間の無駄です。<b>4 つの部分を測り</b>、いちばん大きいものを直しましょう。', 3400]
    ])
  });

  /* ======================= 2. HTTP caching and CDNs ======================= */
  var RTT_E = 10, RTT_O = 120, MISS2 = RTT_E + RTT_O, REQ2 = 100, HITS2 = 92;
  if (MISS2 !== 130 || REQ2 - HITS2 !== 8 || 31536000 / 86400 !== 365) throw new Error('http-caching: data');
  var LOG2 = [
    ['Aoi · 初回の訪問', { code: 'app.3f9a1c.js' }, 'MISS → オリジン · ' + MISS2 + ' ms', 'red'],
    ['Ken · 同じ都市', { code: 'app.3f9a1c.js' }, 'エッジ HIT · ' + RTT_E + ' ms', 'green'],
    ['Aoi · 翌日', { code: 'app.3f9a1c.js' }, 'ブラウザキャッシュ · 0 ms', 'green'],
    ['Aoi · リリース後', { code: 'app.8b20d4.js' }, '新しい URL → 1 回だけ取得', 'blue'],
    ['Aoi · ページ本体', { code: 'GET /' }, '304 Not Modified · 本文なし', 'purple']
  ];
  var LOGAT2 = [1, 3, 4, 5, 7];
  var R2 = function (a, k) {
    K.on(a, 'wpf-m2-br wpf-m2-cdn wpf-m2-or wpf-m2-w0 wpf-m2-w1 wpf-m2-r0 wpf-m2-r1', true);
    K.on(a, 'wpf-m2-bc0 wpf-m2-ec0', k >= 2);
    K.on(a, 'wpf-m2-bc1', k >= 5);
    K.on(a, 'wpf-m2-bc2', k >= 6);
    K.cls(a, 'wpf-m2-bc0', 'wpf-dim', k >= 5);
    LOG2.forEach(function (r, i) {
      K.on(a, 'wpf-m2-l' + i, k >= LOGAT2[i]);
      K.cls(a, 'wpf-m2-l' + i, 'wpf-hot', k === LOGAT2[i]);
    });
    K.on(a, 'wpf-m2-hit', k >= 8);
    a.css('wpf-m2-hitm', 'width', (k >= 8 ? HITS2 / REQ2 * 100 : 0) + '%');
    K.on(a, 'wpf-m2-moral', k >= 8);
    K.tone(a, 'wpf-m2-br', k === 4 || k === 7 ? 'green' : 'blue');
    K.tone(a, 'wpf-m2-cdn', k === 3 || k === 8 ? 'green' : 'amber');
    K.tone(a, 'wpf-m2-or', k === 1 || k === 5 ? 'red' : 'gray');
    if (!a.instant) {
      if (k === 1) { a.send('wpf-m2-br', 'wpf-m2-cdn', 'GET', 'red'); a.later(500, function () { a.send('wpf-m2-cdn', 'wpf-m2-or', 'GET', 'red'); }); }
      if (k === 3) a.send('wpf-m2-cdn', 'wpf-m2-br', '200', 'green');
      if (k === 7) { a.send('wpf-m2-br', 'wpf-m2-or', 'If-None-Match'); a.later(700, function () { a.send('wpf-m2-or', 'wpf-m2-br', '304'); }); }
    }
  };
  S.push({
    level: 'mid', id: 'http-caching', title: 'HTTP キャッシュと CDN', pillar: 'キャッシュ', file: 'headers.http',
    tag: '最速のリクエストは、送らずに済むリクエストです。<b>Cache-Control</b> が、誰がどれだけの間コピーを持てるかを決めます。',
    code: [
      '// Hoshi Books · response headers (fictional)',
      '// 1. a hashed file: its name changes when its content does',
      'GET /assets/app.3f9a1c.js',
      'Cache-Control: public, max-age=31536000, immutable',
      '// 2. the HTML page: check every time, cheap if unchanged',
      'GET /',
      'Cache-Control: no-cache',
      'ETag: "v42"',
      '// next visit, the browser asks: still v42?',
      'If-None-Match: "v42"',
      '// → 304 Not Modified: headers only, no body',
      '// 31536000 s = 365 days; immutable = never revalidate'
    ].join('\n'),
    html: svg(wire('wpf-m2-w0', 'M 220 78 L 300 78', { marker: 'none' }) + wire('wpf-m2-w1', 'M 500 78 L 580 78', { marker: 'none' })) +
      K.box('wpf-m2-br', 20, 20, 200, '<div class="hd">ブラウザ</div><div class="wpf-sub">Aoi のスマートフォン、自分専用のキャッシュ</div>' +
        '<div class="wpf-m-slot"><span class="chip green hidden" id="wpf-m2-bc0">app.3f9a1c.js</span> <span class="chip green hidden" id="wpf-m2-bc1">app.8b20d4.js</span> <span class="chip purple hidden" id="wpf-m2-bc2">/ · "v42"</span></div>', 'blue') +
      K.box('wpf-m2-cdn', 300, 20, 200, '<div class="hd">CDN エッジ</div><div class="wpf-sub">東京、多くのユーザーで共有</div>' +
        '<div class="wpf-m-slot"><span class="chip green hidden" id="wpf-m2-ec0">app.3f9a1c.js</span></div>', 'amber') +
      K.box('wpf-m2-or', 580, 20, 200, '<div class="hd">オリジン</div><div class="wpf-sub">ショップ自身のサーバー、遠い場所</div>', 'gray') +
      I('wpf-m2-r0', 236, 56, RTT_E + ' ms', { cls: 'wpf-tick hidden', style: 'transform:none' }) +
      I('wpf-m2-r1', 512, 56, RTT_O + ' ms', { cls: 'wpf-tick hidden', style: 'transform:none' }) +
      LOG2.map(function (r, i) {
        return I('wpf-m2-l' + i, 20, 178 + i * 40, '<span class="wpf-m-who">' + r[0] + '</span><span class="wpf-code wpf-m-file">' + K.esc(r[1].code) + '</span>' +
          '<span class="chip ' + r[3] + '">' + r[2] + '</span>', { w: 540, cls: 'wpf-m-row hidden' });
      }).join('') +
      K.box('wpf-m2-hit', 580, 178, 200, '<div class="hd">エッジのヒット率</div><div class="wpf-big">' + HITS2 + '%</div>' +
        '<div class="wpf-meter green" style="--c:var(--green)"><i id="wpf-m2-hitm"></i></div><div class="wpf-sub">' + HITS2 + ' / ' + REQ2 + ' 件のリクエストはオリジンに届きませんでした</div>', 'green') +
      K.moral('wpf-m2-moral', 'ハッシュ付きファイルは 1 年キャッシュ、HTML は再検証'),
    steps: K.steps(R2, [
      [[0], 'リクエストに応えられる場所は 3 つあります。<b>ブラウザキャッシュ</b>、ユーザーの近くの <b>CDN エッジ</b>、そして遠くの<b>オリジン</b>サーバーです。', 3800],
      [[2], '初回の訪問: まだ何もキャッシュされていません。リクエストはオリジンまで行き、ダウンロード開始までに往復で ' + MISS2 + ' ms かかります。', 3800, 'wpf-m2-l0'],
      [[3], '<b>public</b> は共有キャッシュがコピーを持つことを許可します。東京のエッジが app.js を保存し、ブラウザも保存します。', 3600],
      [[3], '同じく東京の Ken が同じファイルを求めます。エッジが ' + RTT_E + ' ms で応答します: <b>エッジヒット</b>です。', 3400, 'wpf-m2-l1'],
      [[3, 11], '翌日、Aoi がまた来ます。<b>max-age</b> が 1 年で <b>immutable</b> なので、ブラウザは自分のコピーを使い、リクエストを一切送りません。', 4000, 'wpf-m2-l2'],
      [[1, 2], 'リリースでファイルが変わると、ビルドが新しい名前を付けます。新しい URL はキャッシュミスになるので、誰も古いコードを受け取りません。', 3800, 'wpf-m2-l3'],
      [[5, 6, 7], 'HTML は URL が変わらないので <b>no-cache</b> を使います。コピーは持つけれど、使う前に毎回確認します。<b>ETag</b> がバージョンを表します。', 4000],
      [[8, 9, 10], 'ブラウザは <b>If-None-Match</b> を送ります。何も変わっていないので、答えは <b>304 Not Modified</b>: ヘッダーだけで本文はありません。', 4000, 'wpf-m2-l4'],
      [[11], '今日は ' + HITS2 + ' / ' + REQ2 + ' 件のリクエストにエッジが応答しました。ハッシュ付きファイルは長くキャッシュし、HTML はすばやく確認します。', 4000, 'wpf-m2-hit']
    ])
  });

  /* ======================= 3. Long tasks and INP ======================= */
  var CLICK3 = 100;
  var LA3 = [[0, 280, 'red', 'サードパーティタグ 280 ms'], [280, 500, 'blue', 'クリックハンドラー 220 ms'], [500, 540, 'green', 'paint']];
  var LB3 = [[0, 45, 'gray', ''], [85, 130, 'gray', ''], [130, 170, 'blue', ''], [170, 200, 'green', ''], [205, 325, 'blue', '絞り込み 120'], [330, 390, 'blue', '描画 60'],
    [395, 440, 'gray', ''], [470, 510, 'gray', '']];
  var IA3 = [LA3[0][1] - CLICK3, LA3[1][1] - LA3[1][0], LA3[2][1] - LA3[2][0]];
  var IB3 = [LB3[1][1] - CLICK3, LB3[2][1] - LB3[2][0], LB3[3][1] - LB3[3][0]];
  var INPA3 = sum(IA3), INPB3 = sum(IB3);
  if (INPA3 !== 440 || INPB3 !== 100 || IA3[1] !== 120 + 60 + 40 || K.rate('INP', INPA3) !== 'ni' || K.rate('INP', INPB3) !== 'good') throw new Error('inp-long-tasks: data');
  LB3.forEach(function (b, i) { if (b[2] === 'gray' && b[1] - b[0] > 50) throw new Error('inp-long-tasks: chunk over 50 ms'); });
  var X3 = 110, SC3 = 1.15, YA3 = 70, YB3 = 232;
  var x3 = function (ms) { return Math.round(X3 + ms * SC3); };
  if (x3(560) > 760) throw new Error('inp-long-tasks: layout');
  var BR3 = ['amber', 'blue', 'green'];
  var brk = function (pre, y, start, parts) {
    var t = start;
    return parts.map(function (v, i) {
      var h = K.bar(pre + i, x3(t), y, Math.round(v * SC3), BR3[i], String(v)); t += v; return h;
    }).join('');
  };
  var C3 = { code: { click: 'tap · 100 ms', inpA: 'INP ' + IA3.join(' + ') + ' = ' + INPA3 + ' ms', inpB: 'INP ' + IB3.join(' + ') + ' = ' + INPB3 + ' ms', yld: 'yield' } };
  var R3 = function (a, k) {
    K.on(a, 'wpf-m3-la wpf-m3-a0', true);
    K.on(a, 'wpf-m3-sh wpf-m3-shl', k >= 1);
    K.on(a, 'wpf-m3-clk wpf-m3-vclk', k >= 2);
    K.on(a, 'wpf-m3-i0', k >= 2);
    K.on(a, 'wpf-m3-a1 wpf-m3-i1', k >= 3);
    K.on(a, 'wpf-m3-a2 wpf-m3-i2 wpf-m3-ia', k >= 4);
    K.on(a, 'wpf-m3-leg0 wpf-m3-leg1 wpf-m3-leg2', k >= 2);
    K.on(a, 'wpf-m3-lb wpf-m3-b0 wpf-m3-b1 wpf-m3-b6 wpf-m3-b7 wpf-m3-j0', k >= 5);
    K.on(a, 'wpf-m3-b2 wpf-m3-b3 wpf-m3-j1 wpf-m3-j2 wpf-m3-y', k >= 6);
    K.on(a, 'wpf-m3-b4 wpf-m3-b5 wpf-m3-ib wpf-m3-note', k >= 7);
    K.cls(a, 'wpf-m3-a0', 'wpf-hot', k === 1);
    K.on(a, 'wpf-m3-moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'inp-long-tasks', title: 'ロングタスクと INP', pillar: '応答性', file: 'search.js',
    tag: '<b>メインスレッド</b>が忙しい間、タップは待たされます。長い処理を分割し、まずブラウザに描画させましょう。',
    code: [
      '// Komorebi Travel · Search button (fictional)',
      '// before: one long task',
      "button.addEventListener('click', () => {",
      '  const results = filterHotels(all);   // 120 ms',
      '  render(results);                     // 60 ms',
      '  sendAnalytics(results);              // 40 ms',
      '});',
      '// after: feedback first, then yield',
      "button.addEventListener('click', async () => {",
      '  showSpinner(button);                 // 40 ms',
      '  await scheduler.yield();             // the browser paints here',
      '  const results = filterHotels(all);   // 120 ms',
      '  await scheduler.yield();',
      '  render(results);                     // 60 ms',
      '  requestIdleCallback(() => sendAnalytics(results));',
      '});'
    ].join('\n'),
    html: svg(K.vline('wpf-m3-vclk', x3(CLICK3), 36, 290, 'wpf-purple')) +
      I('wpf-m3-clk', x3(CLICK3) - 50, 8, 'タップ · ' + CLICK3 + ' ms', { cls: 'chip purple hidden' }) +
      K.label('wpf-m3-la', 20, YA3 + 3, '修正前') +
      LA3.map(function (b, i) { return K.bar('wpf-m3-a' + i, x3(b[0]), YA3, Math.round((b[1] - b[0]) * SC3), b[2], b[3] === 'paint' ? '' : b[3]); }).join('') +
      I('wpf-m3-sh', x3(50), YA3 - 4, '', { w: Math.round(230 * SC3), h: 30, cls: 'wpf-shade hidden' }) +
      I('wpf-m3-shl', x3(50) + 4, YA3 - 24, '50 ms 超: ブロック', { cls: 'label hidden' }) +
      brk('wpf-m3-i', YA3 + 34, CLICK3, IA3) +
      I('wpf-m3-ia', x3(CLICK3), YA3 + 66, C3.code.inpA, { cls: 'chip amber hidden' }) +
      I('wpf-m3-leg0', 110, 180, '入力遅延', { cls: 'chip amber hidden' }) +
      I('wpf-m3-leg1', 250, 180, '処理時間', { cls: 'chip blue hidden' }) +
      I('wpf-m3-leg2', 380, 180, '表示遅延', { cls: 'chip green hidden' }) +
      K.label('wpf-m3-lb', 20, YB3 + 3, '修正後') +
      LB3.map(function (b, i) { return K.bar('wpf-m3-b' + i, x3(b[0]), YB3, Math.round((b[1] - b[0]) * SC3), b[2], b[3]); }).join('') +
      I('wpf-m3-y', x3(170) - 14, YB3 - 22, C3.code.yld, { cls: 'label hidden' }) +
      brk('wpf-m3-j', YB3 + 34, CLICK3, IB3) +
      I('wpf-m3-ib', x3(CLICK3), YB3 + 66, C3.code.inpB, { cls: 'chip green hidden' }) +
      K.note('wpf-m3-note', 110, 338, 600, '処理はなくならず、最初の描画の後で行われます。分析はアイドル時間まで待ちます。', 'blue') +
      K.moral('wpf-m3-moral', 'まず描画し、処理は後で終える'),
    steps: K.steps(R3, [
      [[0], '<b>メインスレッド</b>は JavaScript、スタイル、レイアウト、ペイントを 1 つずつ実行します。ここではサードパーティタグが 280 ms 動いています。', 3800],
      [[0], '<b>50 ms</b> を超えるタスクは<b>ロングタスク</b>です。それが動いている間、タップは待たされます。', 3400, 'wpf-m3-sh'],
      [[2], 'ユーザーは 100 ms の時点で検索をタップします。タグがまだ動いているので、タップは ' + IA3[0] + ' ms 待ちます: これが<b>入力遅延</b>です。', 3800, 'wpf-m3-i0'],
      [[3, 4, 5], '次にハンドラーが絞り込み、描画、分析送信を一度に実行します: ' + IA3[1] + ' ms の<b>処理時間</b>です。', 3600, 'wpf-m3-a1'],
      [[6], 'スタイル・レイアウト・ペイントで ' + IA3[2] + ' ms の<b>表示遅延</b>が加わります。タップから何かが見えるまで ' + INPA3 + ' ms かかりました: 改善が必要です。', 4200, 'wpf-m3-ia'],
      [[7], '対策 1: 長い処理を 50 ms 未満のチャンクに分けます。タップが待つのは最大でもチャンク 1 つ分: ' + IB3[0] + ' ms です。', 3800, 'wpf-m3-j0'],
      [[8, 9, 10], '対策 2: ハンドラーはスピナーを出すだけにして、<b>scheduler.yield()</b> を呼びます。ブラウザはすぐに描画できます。', 4000, 'wpf-m3-b3'],
      [[11, 12, 13, 14], 'このタップは ' + INPB3 + ' ms になり<b>良好</b>です。絞り込みと描画は、ユーザーが反応を見た後で引き続き実行されます。', 4000, 'wpf-m3-ib'],
      [[15], '<b>INP</b> は訪問中ほぼ最も遅い操作を報告するので、遅いハンドラーが 1 つあるだけで不合格になります。', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lcp-breakdown': {
      facts: [['ロード遅延', 'TTFB から、ブラウザが LCP リソースの取得を始めるまでの時間。見つかるのが遅いと大きくなります。'],
        ['fetchpriority="high"', 'この画像がほかより重要だというヒント。早めに高い優先度で取得されます。'],
        ['Preload', '<link rel="preload" as="image"> は、ブラウザが見つけるのが遅いファイル（CSS の背景など）を事前に知らせます。'],
        ['レンダー遅延', 'リソースが読み込まれてから要素が描画されるまでの時間。ブロックする CSS やスクリプトが原因のことが多いです。']],
      pitfalls: ['ヒーロー画像に loading="lazy" を付けること。遅延読み込みは最初の画面より下の画像のためのものです。',
        'ヒーロー画像を JavaScript や CSS の背景で入れ、プリロードスキャナーが HTML の中で見つけられないようにしてしまうこと。',
        '時間の大半がリクエスト開始前にかかっているのに、ファイルサイズだけを最適化すること。'],
      uses: ['DevTools のパフォーマンスパネルで LCP の内訳を見て、遅いランディングページに合った対策を選ぶ。',
        'RUM でロード遅延が大きいと分かった後、一覧ページの商品画像に fetchpriority を付ける。'],
      interview: [{ q: '遅い LCP 画像をどう速くしますか？', a: 'まず 4 つの部分を測ります。HTML の中で見つけられるようにし、遅延させず fetchpriority を high にします。適切なサイズの新しい形式で配信し、レンダリングをブロックする処理を取り除き、キャッシュで TTFB を改善します。' },
        { q: '遅延読み込みで LCP が悪化するのはなぜですか？', a: '遅延画像は、レイアウトでビューポートに近いと分かってから初めてリクエストされます。そのためリクエストが遅れて始まり、ロード遅延が増えます。' }]
    },
    'http-caching': {
      facts: [['max-age', 'キャッシュしたレスポンスが新鮮なまま、確認なしで使える秒数。'],
        ['no-cache', 'レスポンスを保存してよいが、使う前に毎回サーバーに確認しなければならない。「保存しない」という意味ではありません。'],
        ['no-store', 'レスポンスをどこにも保存しない。個人的で機密性の高いデータに使います。'],
        ['ETag / 304', 'バージョンのタグ。ブラウザが If-None-Match を送り、変わっていなければサーバーは本文なしの 304 を返します。']],
      pitfalls: ['URL が変わらないファイルに長い max-age を付け、ユーザーが古い版を持ち続けること。',
        '個人データに no-store のつもりで no-cache を使うこと。',
        'CDN に個人向けページをキャッシュさせ、あるユーザーに別のユーザーの内容が見えてしまうこと。'],
      uses: ['ビルド成果物にコンテンツハッシュ（app.3f9a1c.js）を付け、1 年の max-age と immutable を設定する。',
        'ショップの前に CDN を置き、静的ファイルの大半を各ユーザーの近くのエッジから配信する。'],
      interview: [{ q: '静的ファイルを長くキャッシュしつつ、更新も届けるにはどうしますか？', a: 'ファイル名にコンテンツハッシュを入れ、長い max-age と immutable を付けます。新しいリリースでは URL が変わるので、キャッシュはミスして新しいファイルを取得します。' },
        { q: 'no-cache と no-store の違いは何ですか？', a: 'no-cache は保存するが毎回使う前に再検証し、no-store は保存そのものを禁止します。' }]
    },
    'inp-long-tasks': {
      facts: [['ロングタスク', '50 ms より長く実行されるメインスレッドのタスク。'],
        ['INP の内訳', '入力遅延 + 処理時間 + 表示遅延。入力から次のフレームが描画されるまでです。'],
        ['scheduler.yield()', 'ブラウザに制御を返し、少し後にタスクを続けます。Chromium 系ブラウザで使えます。それ以外では setTimeout を使った yield で代用します。'],
        ['TBT', 'Total Blocking Time: 読み込み中のロングタスクのうち 50 ms を超えた部分の合計。INP の問題を反映するラボ指標です。']],
      pitfalls: ['クリックの処理をすべて終えるまで、見た目の反応を何も返さないこと。',
        'どのタスクも短く見える速いノート PC でテストすること。実際のスマートフォンは何倍も遅いです。',
        '入力を遅らせるロングタスクの原因になりやすい、サードパーティタグを無視すること。'],
      uses: ['大きなリストの絞り込みをチャンクに分け、その間で yield する。',
        '分析やログ送信を requestIdleCallback に移し、タップを決して遅らせないようにする。'],
      interview: [{ q: '操作の遅延を構成する 3 つの部分は何ですか？', a: '入力遅延（メインスレッドを待つ時間）、処理時間（イベントハンドラー）、表示遅延（次のフレームのスタイル・レイアウト・ペイント）です。' },
        { q: '長いクリックハンドラーをどう直しますか？', a: 'まず見た目を更新してからブラウザに yield し、残りは小さなタスクや Worker で続けます。急がない処理は後回しにします。' }]
    }
  });
})();
