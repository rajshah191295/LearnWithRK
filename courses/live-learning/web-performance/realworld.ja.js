/* Web Performance track: Real world lessons (level 'pro'). Uses the stage kit window.WPF from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k, so a jump or deep
 * link lands on exactly the same picture as playback. Every number on stage comes from the data at the top
 * of each lesson, with a check that throws if it drifts. Every class and id starts with wpf- (CSS: core.css,
 * realworld.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.WPF, I = K.I, svg = K.svg;
  var vbar = function (id, x, base, w, h, tone) {
    return I(id, x, base - h, '', { w: w, h: h, cls: 'wpf-bar ' + tone + ' hidden', style: 'height:' + h + 'px' });
  };
  var S = [];

  /* ======================= 1. Measuring real users ======================= */
  var LAB1 = { lcp: 1400, score: 96 };
  var MOB1 = [1500, 1900, 2200, 2500, 2700, 2900, 3100, 3300, 3400, 3600, 4200, 5800];
  var P75M1 = K.pct(MOB1, 0.75), DESK1 = 1800;
  var TPL1 = [['top', 2100], ['search', 2600], ['product', 3900]];
  var worst1 = TPL1.reduce(function (w, t) { return t[1] > w[1] ? t : w; });
  if (P75M1 !== 3400 || worst1[0] !== 'product' || K.rate('LCP', LAB1.lcp) !== 'good' || K.rate('LCP', P75M1) !== 'ni' || K.rate('LCP', DESK1) !== 'good' || K.rate('LCP', 3900) !== 'ni') throw new Error('rum-pipeline: data');
  var DX1 = 350, DS1 = 0.068;
  var dx1 = function (ms) { return Math.round(DX1 + ms * DS1); };
  if (dx1(6000) > 770) throw new Error('rum-pipeline: layout');
  var USERS1 = ['Android · 電車で 4G', 'iPhone · 自宅の Wi-Fi', '古い Android · 4G', 'デスクトップ · オフィス'];
  var s1 = function (v) { return (v / 1000).toFixed(1) + ' s'; };
  var C1 = { code: { rum: 'POST /rum', p75: 'p75 = ' + s1(P75M1), ticks: ['0 s', '2 s', '4 s', '6 s'], tpl: TPL1.map(function (t) { return t[0]; }) } };
  var R1 = function (a, k) {
    K.on(a, 'wpf-p1-lab', true);
    USERS1.forEach(function (u, i) { K.on(a, 'wpf-p1-u' + i, k >= 1); });
    K.on(a, 'wpf-p1-col', k >= 2);
    K.on(a, 'wpf-p1-dist', k >= 3);
    MOB1.forEach(function (v, i) { K.cls(a, 'wpf-p1-d' + i, 'wpf-hot', k === 3 && v === P75M1); });
    K.on(a, 'wpf-p1-dev', k >= 4);
    K.on(a, 'wpf-p1-tpl', k >= 5);
    TPL1.forEach(function (t, i) { K.cls(a, 'wpf-p1-t' + i, 'wpf-hot', k >= 5 && t === worst1); });
    K.on(a, 'wpf-p1-attr', k >= 6);
    K.on(a, 'wpf-p1-crux', k >= 7);
    K.on(a, 'wpf-p1-moral', k >= 8);
    if (!a.instant && k === 2) USERS1.forEach(function (u, i) { a.later(i * 180, function () { a.send('wpf-p1-u' + i, 'wpf-p1-col', 'LCP'); }); });
  };
  S.push({
    level: 'pro', id: 'rum-pipeline', title: '実ユーザーを測る', pillar: 'モニタリング', file: 'rum.js',
    tag: 'ラボのテストは 1 台のマシンで動きます。<b>リアルユーザーモニタリング</b>（RUM）はすべての訪問から指標を集めるので、お客さまの体感が分かります。',
    code: [
      '// Sakura Mart · real-user monitoring (fictional)',
      "import { onLCP, onINP, onCLS } from 'web-vitals';",
      'function send(metric) {',
      '  const body = JSON.stringify({',
      '    name: metric.name, value: metric.value, rating: metric.rating,',
      '    page: pageTemplate(location.pathname),   // top | search | product',
      "    device: matchMedia('(max-width: 600px)').matches ? 'mobile' : 'desktop',",
      '  });',
      "  navigator.sendBeacon('/rum', body);   // still sent when the tab closes",
      '}',
      'onLCP(send); onINP(send); onCLS(send);',
      '// report: p75 per device and per page template',
      "// the 'web-vitals/attribution' build also tells you which element was slow"
    ].join('\n'),
    html: svg('') +
      K.box('wpf-p1-lab', 20, 16, 280, '<div class="hd">ラボテスト</div><div class="wpf-sub">速いノート PC 1 台、オフィスの Wi-Fi</div>' +
        K.field('wpf-p1-l1', 'LCP', s1(LAB1.lcp)) + K.field('wpf-p1-l2', 'Lighthouse スコア', String(LAB1.score)), 'green') +
      USERS1.map(function (u, i) { return I('wpf-p1-u' + i, 20, 160 + i * 38, u, { cls: 'chip ' + (i === 3 ? 'gray' : 'blue') + ' hidden' }); }).join('') +
      I('wpf-p1-col', 228, 206, C1.code.rum, { cls: 'chip big purple hidden' }) +
      K.box('wpf-p1-dist', 330, 16, 450,
        '<div class="hd">モバイル LCP、 ' + MOB1.length + ' 回の訪問（並べ替え済み）</div><div class="wpf-p-track">' +
        MOB1.map(function (v, i) { return '<i class="wpf-dot ' + K.rateTone('LCP', v) + '" id="wpf-p1-d' + i + '" style="left:' + (dx1(v) - 342) + 'px;top:' + (i % 2 ? 26 : 12) + 'px"></i>'; }).join('') +
        '<b class="wpf-p-pin" style="left:' + (dx1(P75M1) - 342) + 'px"></b><span class="wpf-p-pinl" style="left:' + (dx1(P75M1) - 342 + 6) + 'px">' + C1.code.p75 + '</span>' +
        C1.code.ticks.map(function (t, i) { return '<span class="wpf-p-tk" style="left:' + (dx1(i * 2000) - 342) + 'px">' + t + '</span>'; }).join('') + '</div>', 'amber') +
      K.box('wpf-p1-dev', 330, 146, 450, '<div class="hd">デバイス別の p75</div><div class="wpf-p-two">' +
        K.field('wpf-p1-dm', 'モバイル', s1(P75M1)) + K.field('wpf-p1-dd', 'デスクトップ', s1(DESK1)) + '</div>', 'amber') +
      K.box('wpf-p1-tpl', 330, 238, 450, '<div class="hd">ページテンプレート別のモバイル p75</div><div class="wpf-p-three">' +
        TPL1.map(function (t, i) { return '<div class="field" id="wpf-p1-t' + i + '"><i>' + K.esc(C1.code.tpl[i]) + '</i><b>' + s1(t[1]) + '</b></div>'; }).join('') + '</div>', 'gray') +
      K.note('wpf-p1-attr', 330, 330, 450, '商品ページの LCP 要素: JavaScript で追加されるカルーセル画像のため、見つかるのが遅れます。', 'red') +
      K.note('wpf-p1-crux', 20, 330, 290, '公開されている CrUX データは <b>28 日間</b>のウィンドウです。自分の RUM なら翌日に修正が見えます。', 'blue') +
      K.moral('wpf-p1-moral', 'ラボは原因を見つけ、実ユーザーは直すべき場所を示す'),
    steps: K.steps(R1, [
      [[0], 'ラボでは、Sakura Mart の新しい商品ページは好調です: LCP ' + s1(LAB1.lcp) + ' 、Lighthouse スコア ' + LAB1.score + '.', 3600],
      [[0], '実際のお客さまは中価格帯のスマートフォンを使い、電波の弱い電車の中にいることもよくあります。速いノート PC 1 台では、それは見えません。', 3600],
      [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], '<b>web-vitals</b> ライブラリは、すべての訪問の LCP・INP・CLS を報告します。<b>sendBeacon</b> はタブが閉じられても届けます。', 4200],
      [[11], 'モバイルの 12 回の訪問を LCP 順に並べました。75 パーセンタイルは ' + s1(P75M1) + '。ラボの結果とは違い、改善が必要です。', 4000, 'wpf-p1-dist'],
      [[6, 11], 'デバイス別: デスクトップは ' + s1(DESK1) + 'で良好です。問題は<b>モバイル</b>にあります。', 3400, 'wpf-p1-dev'],
      [[5, 11], 'ページテンプレート別: 最も遅いのは<b>商品</b>ページで ' + s1(worst1[1]) + 'です。まずこのテンプレートを直します。', 3800, 'wpf-p1-tpl'],
      [[12], 'アトリビューションが LCP 要素を特定します: JavaScript で差し込まれるカルーセル画像です。ブラウザが見つけるのが遅れます。', 3800, 'wpf-p1-attr'],
      [[11], 'PageSpeed Insights に表示される公開 CrUX データは 28 日間のウィンドウです。修正はそこにはゆっくり表れますが、自分の RUM なら翌日に分かります。', 4200, 'wpf-p1-crux'],
      [[0], 'ラボは原因の特定と修正の検証に使い、何が重要かは<b>フィールドデータ</b>で決めましょう。', 3400]
    ])
  });

  /* ======================= 2. Performance budgets in CI ======================= */
  var TREND2 = [118, 126, 135, 141, 150, 156, 162, 168];
  var BASE2 = TREND2[TREND2.length - 1], PICK2 = 94, BUD2 = 200;
  var ROWS2 = [
    ['LCP', 2500, 2100, 2100, ' ms'], ['TBT', 200, 310, 160, ' ms'], ['CLS', 0.1, 0.02, 0.02, ''], ['script', BUD2, BASE2 + PICK2, BASE2, ' KB']
  ];
  if (BASE2 + PICK2 !== 262 || BUD2 * 1024 !== 204800 || TREND2[7] - TREND2[0] !== 50) throw new Error('perf-budget-ci: data');
  var TX2 = 40, TW2 = 36, TB2 = 170, TS2 = 0.5;
  var C2 = { code: { pipe: ['PR #412', 'build', 'Lighthouse CI × 3', 'check'], bud: 'budget ' + BUD2 + ' KB', rel: 'release 1 … 8', names: ROWS2.map(function (r) { return r[0]; }) } };
  var fmt2 = function (r, v) { return v + r[4]; };
  var R2 = function (a, k) {
    TREND2.forEach(function (v, i) { K.on(a, 'wpf-p2-r' + i + ' wpf-p2-rl' + i, true); });
    K.on(a, 'wpf-p2-ttl wpf-p2-rel', true);
    K.on(a, 'wpf-p2-bl wpf-p2-bud', k >= 1);
    K.on(a, 'wpf-p2-tab', k >= 1);
    var col = k >= 6 ? 3 : k >= 3 ? 2 : -1;
    ROWS2.forEach(function (r, i) {
      var show = col > 0 && (i !== 1 || k >= 4 || col === 3);
      var v = col > 0 ? r[col] : null;
      a.text('wpf-p2-t' + i + 'v', show ? fmt2(r, v) : '—');
      var bad = show && v > r[1];
      K.cls(a, 'wpf-p2-t' + i, 'wpf-bad', bad);
      K.cls(a, 'wpf-p2-t' + i, 'wpf-good', show && !bad);
    });
    C2.code.pipe.forEach(function (p, i) { K.on(a, 'wpf-p2-p' + i, k >= 2); });
    K.tone(a, 'wpf-p2-p3', k >= 6 ? 'green' : k >= 4 ? 'red' : 'gray');
    a.text('wpf-p2-p3', k >= 6 ? '✓ チェック' : k >= 4 ? '✗ チェック' : 'チェック');
    K.on(a, 'wpf-p2-map', k === 5);
    K.on(a, 'wpf-p2-fix', k >= 6);
    K.on(a, 'wpf-p2-tbt', k === 7);
    K.on(a, 'wpf-p2-moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'perf-budget-ci', title: 'CI でのパフォーマンス予算', pillar: 'プロセス', file: 'lighthouserc.js',
    tag: 'ページは少しずつ遅くなっていきます。プルリクエストのたびに確認する<b>パフォーマンス予算</b>が、その流れを止めます。',
    code: [
      '// lighthouserc.js · Komorebi Travel (fictional)',
      'module.exports = {',
      '  ci: {',
      "    collect: { url: ['http://localhost:8080/search'], numberOfRuns: 3 },",
      '    assert: {',
      '      assertions: {',
      "        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],",
      "        'total-blocking-time': ['error', { maxNumericValue: 200 }],",
      "        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],",
      "        'resource-summary:script:size': ['error', { maxNumericValue: 204800 }],",
      '      },',
      '    },',
      '  },',
      '};',
      '// fix in PR #412: load the date picker on first focus',
      "dateField.addEventListener('focus', () => import('./date-picker.js'), { once: true });"
    ].join('\n'),
    html: svg(K.vline('wpf-p2-bl', TX2 - 10, TB2 - Math.round(BUD2 * TS2), TB2 - Math.round(BUD2 * TS2), 'wpf-green').replace('L ' + (TX2 - 10), 'L ' + (TX2 + TREND2.length * (TW2 + 8)))) +
      I('wpf-p2-ttl', 20, 14, 'リリースごとのスクリプトサイズ（KB）', { cls: 'label hidden' }) +
      TREND2.map(function (v, i) {
        var h = Math.round(v * TS2);
        return vbar('wpf-p2-r' + i, TX2 + i * (TW2 + 8), TB2, TW2, h, 'blue') + K.tick('wpf-p2-rl' + i, TX2 + i * (TW2 + 8) + TW2 / 2, TB2 - h - 16, String(v));
      }).join('') +
      I('wpf-p2-rel', TX2, TB2 + 8, 'リリース 1 〜 ' + TREND2.length, { cls: 'wpf-tick hidden', style: 'transform:none' }) +
      I('wpf-p2-bud', TX2 + 220, TB2 - Math.round(BUD2 * TS2) - 30, '予算 ' + BUD2 + ' KB', { cls: 'chip green hidden' }) +
      C2.code.pipe.map(function (p, i) {
        var xs = [400, 476, 544, 700];
        return I('wpf-p2-p' + i, xs[i], 16, [C2.code.pipe[0], 'ビルド', C2.code.pipe[2], 'チェック'][i], { cls: 'chip ' + (i === 0 ? 'purple' : 'gray') + ' hidden' });
      }).join('') +
      K.box('wpf-p2-tab', 400, 60, 380, '<div class="hd">PR #412 の予算</div><div class="wpf-sm">' +
        ROWS2.map(function (r, i) { return '<div class="field" id="wpf-p2-t' + i + '"><i>' + K.esc(C2.code.names[i]) + ' ≤ ' + fmt2(r, r[1]) + '</i><b id="wpf-p2-t' + i + 'v">—</b></div>'; }).join('') + '</div>', 'gray') +
      K.note('wpf-p2-map', 20, 214, 360, 'バンドルマップ: 日付ピッカーは ' + PICK2 + ' KB で、その大半は 40 言語分のロケールデータです。', 'amber') +
      K.note('wpf-p2-fix', 20, 214, 360, '対策: ピッカーを最初のフォーカスで読み込みます。初期スクリプトは元どおり ' + BASE2 + ' KB です。', 'green') +
      K.note('wpf-p2-tbt', 400, 260, 380, 'ラボのページ読み込みにはタップがないので、CI は <b>TBT</b> を確認します。INP は RUM で見ます。', 'blue') +
      K.moral('wpf-p2-moral', '予算があれば、速さは議論ではなくチェックになる'),
    steps: K.steps(R2, [
      [[0], 'Komorebi Travel の検索ページのスクリプトは、8 回のリリースで ' + TREND2[0] + ' KB から ' + BASE2 + ' KB に増えました。誰かが決めたわけではなく、いつの間にかそうなったのです。', 4000],
      [[5, 6, 7, 8, 9], 'チームはプロダクトオーナーと<b>予算</b>に合意します: LCP、TBT、CLS、スクリプトサイズに、それぞれ上限を設けます。', 3800, 'wpf-p2-tab'],
      [[3], 'プルリクエストごとに <b>Lighthouse CI</b> が動きます。ラボの結果は実行ごとに変わるので、3 回実行して中央値を使います。', 4000],
      [[9], 'PR #412 で日付ピッカーが追加されます。スクリプトサイズは ' + (BASE2 + PICK2) + ' KB に跳ね上がり、上限の ' + BUD2 + ' KB を超えます。', 3600, 'wpf-p2-t3'],
      [[7], 'Total Blocking Time は 310 ms で 200 を超えています。チェックが失敗するので、PR はまだマージできません。', 3600, 'wpf-p2-p3'],
      [[9], '開発者がバンドルマップを開きます。ピッカーが持ち込むのは ' + PICK2 + ' KB で、その大半は検索ページでは使わないロケールデータです。', 3800, 'wpf-p2-map'],
      [[14, 15], '対策: 日付欄に初めてフォーカスが当たったときにピッカーを import します。4 つのチェックがすべて通ります。', 3800, 'wpf-p2-p3'],
      [[7], 'なぜ INP ではなく TBT なのでしょう？ ラボのページ読み込みには実際のタップがありません。TBT はラボの指標で、INP は実ユーザーで確認します。', 4000, 'wpf-p2-tbt'],
      [[0], 'CI に予算があれば、遅くなる変更は PR 上の失敗したチェックとして、お客さまが感じる前に見つかります。', 3600]
    ])
  });

  /* ======================= 3. Incident: the New Year sale ======================= */
  var T3 = ['23:40', '23:50', '00:00', '00:10', '00:20', '00:30', '00:40', '00:50'];
  var TTFB3 = [220, 230, 2400, 2600, 2500, 260, 250, 240];
  var HIT3 = [93, 93, 38, 36, 40, 91, 92, 92];
  var RPS3 = 5000, MISS3 = 100 - HIT3[2], ORIG3 = RPS3 * MISS3 / 100, MEMBERS3 = 400000;
  if (ORIG3 !== 3100 || MISS3 !== 62 || TTFB3.length !== 8 || HIT3.length !== 8) throw new Error('sale-day-incident: data');
  var CX3 = 80, CW3 = 30, CG3 = 52, B1_3 = 132, B2_3 = 280, SY3 = 100 / 2600;
  if (CX3 + 7 * CG3 + CW3 > 500) throw new Error('sale-day-incident: layout');
  var URLS3 = [{ code: '/sale?utm_campaign=hatsuuri&uid=8812' }, { code: '/sale?utm_campaign=hatsuuri&uid=8813' }, { code: '/sale?utm_campaign=hatsuuri&uid=8814' }];
  var C3 = { code: { t: T3, ttfb: TTFB3.map(String), hit: HIT3.map(function (h) { return h + '%'; }),
    calc: RPS3 + ' req/s × ' + MISS3 + '% miss = ' + ORIG3 + ' req/s to origin', key: '/sale', mailN: MEMBERS3.toLocaleString('en-US') } };
  var R3 = function (a, k) {
    var upto = k >= 5 ? 7 : k >= 2 ? 3 : 1;
    K.on(a, 'wpf-p3-h1 wpf-p3-h2', true);
    T3.forEach(function (t, i) {
      K.on(a, 'wpf-p3-a' + i + ' wpf-p3-al' + i + ' wpf-p3-x' + i, i <= upto);
      K.on(a, 'wpf-p3-b' + i + ' wpf-p3-bl' + i, i <= upto && (k >= 3 || i < 2));
      K.cls(a, 'wpf-p3-a' + i, 'wpf-hot', k === 2 && (i === 2 || i === 3));
      K.cls(a, 'wpf-p3-b' + i, 'wpf-hot', k === 3 && (i === 2 || i === 3));
    });
    K.on(a, 'wpf-p3-mail', k >= 1 && k <= 2);
    K.on(a, 'wpf-p3-calc', k === 3 || k === 4);
    K.on(a, 'wpf-p3-key', k >= 4);
    URLS3.forEach(function (u, i) {
      K.on(a, 'wpf-p3-m' + i, k === 4);
      K.on(a, 'wpf-p3-h' + i + 'k', k >= 5);
    });
    K.tone(a, 'wpf-p3-key', k >= 5 ? 'green' : 'red');
    K.on(a, 'wpf-p3-fixv', k >= 5);
    K.on(a, 'wpf-p3-swr', k === 6);
    K.on(a, 'wpf-p3-pm', k >= 7);
    K.on(a, 'wpf-p3-moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'sale-day-incident', title: 'インシデント: 新春セール', pillar: 'インシデント', file: 'edge.js',
    tag: '深夜 0 時にセールが始まると、サイトはほとんど動かなくなります。原因は、すべてのリクエストを <b>CDN キャッシュのミス</b>にした 1 つの URL パラメーターでした。',
    code: [
      '// Sakura Mart · CDN edge function after the incident (fictional)',
      "const IGNORE = ['utm_source', 'utm_medium', 'utm_campaign', 'uid'];",
      'export default {',
      '  async fetch(request) {',
      '    const url = new URL(request.url);',
      '    for (const p of IGNORE) url.searchParams.delete(p);  // one key per page',
      '    return cacheLookup(url, request);  // stand-in for the CDN cache API',
      '  },',
      '};',
      '// before: /sale?utm_campaign=hatsuuri&uid=8812 → its own key → MISS',
      '// after:  /sale                                 → shared key → HIT',
      '// sale page HTML (same for everyone; the cart loads separately):',
      '// Cache-Control: public, s-maxage=60, stale-while-revalidate=300',
      '// alert: edge hit ratio < 80% for 5 min → page the on-call engineer'
    ].join('\n'),
    html: svg('') +
      I('wpf-p3-h1', 20, 8, 'TTFB p75（ms）', { cls: 'label hidden' }) +
      I('wpf-p3-h2', 20, 146, 'CDN のヒット率', { cls: 'label hidden' }) +
      T3.map(function (t, i) {
        var x = CX3 + i * CG3, ha = Math.round(TTFB3[i] * SY3), hb = HIT3[i];
        return vbar('wpf-p3-a' + i, x, B1_3, CW3, ha, TTFB3[i] < 800 ? 'green' : 'red') +
          K.tick('wpf-p3-al' + i, x + CW3 / 2, B1_3 - ha - 15, C3.code.ttfb[i]) +
          vbar('wpf-p3-b' + i, x, B2_3, CW3, hb, hb >= 80 ? 'green' : 'red') +
          K.tick('wpf-p3-bl' + i, x + CW3 / 2, B2_3 - hb - 15, C3.code.hit[i]) +
          K.tick('wpf-p3-x' + i, x + CW3 / 2, B2_3 + 8, C3.code.t[i]);
      }).join('') +
      I('wpf-p3-mail', 290, 40, C3.code.mailN + ' 通を会員へ', { cls: 'chip purple hidden' }) +
      I('wpf-p3-calc', 20, 316, C3.code.calc, { cls: 'chip big red hidden' }) +
      K.box('wpf-p3-key', 490, 12, 290, '<div class="hd">CDN キャッシュキー</div>' +
        URLS3.map(function (u, i) {
          return '<div class="wpf-p-url"><span class="wpf-code">' + K.esc(u.code) + '</span><span class="chip red hidden" id="wpf-p3-m' + i + '">MISS</span><span class="chip green hidden" id="wpf-p3-h' + i + 'k">HIT</span></div>';
        }).join('') +
        '<div class="wpf-p-key hidden" id="wpf-p3-fixv">→ ' + K.code(C3.code.key) + '</div>', 'red') +
      K.note('wpf-p3-swr', 490, 210, 290, '<b>stale-while-revalidate</b>: 1 件のリクエストが更新する間、ユーザーには古いコピーを返します。', 'blue') +
      K.box('wpf-p3-pm', 20, 314, 760, '<div class="hd">ポストモーテム（非難しない）</div><div class="wpf-p-pm">' +
        '<span>1. 実際のキャンペーン URL で負荷テスト</span><span>2. ヒット率 &lt; 80% でアラート</span><span>3. キャンペーンリンクのチェックリスト</span></div>', 'purple') +
      K.moral('wpf-p3-moral', 'ヒット率を見張る: URL パラメーター 1 つで CDN を素通りする'),
    steps: K.steps(R3, [
      [[0], '12 月 31 日の 23:40。Sakura Mart の新春セール（初売り）は深夜 0 時に始まります。TTFB は ' + TTFB3[0] + ' ms で、CDN はリクエストの ' + HIT3[0] + '% に応答しています。', 4200],
      [[9], '00:00 にセールのメールが会員 ' + C3.code.mailN + ' 人に送られます。どのリンクにもキャンペーンのタグと個人の <b>uid</b> が付いています。', 3800, 'wpf-p3-mail'],
      [[9], 'TTFB p75 は ' + TTFB3[2] + ' ms、さらに ' + TTFB3[3] + ' ms に跳ね上がります。ページはタイムアウトし、SNS で苦情が出始めます。', 3800, 'wpf-p3-a3'],
      [[9], 'CDN のヒット率は ' + HIT3[0] + '% から ' + HIT3[2] + '% に下がりました。つまり ' + MISS3 + '%（ピーク時 ' + RPS3 + ' req/s のうち）がオリジンへ行きます: ' + ORIG3 + ' req/s です。', 4200, 'wpf-p3-calc'],
      [[9], 'キャッシュキーは <b>URL 全体</b>です。uid ごとに新しいキーができるので、ほぼすべての訪問者がキャッシュミスになります。', 3800, 'wpf-p3-key'],
      [[1, 2, 3, 4, 5, 6, 10], '00:25、チームはエッジでキャッシュキーから追跡パラメーターを取り除きます。ヒット率は ' + HIT3[5] + '% に戻り、TTFB は ' + TTFB3[5] + ' ms です。', 4200, 'wpf-p3-fixv'],
      [[11, 12], 'さらに <b>stale-while-revalidate</b> を加え、ページの期限が切れても、ユーザーが一斉にオリジンへ押し寄せないようにします。', 3800, 'wpf-p3-swr'],
      [[13], '<b>非難しないポストモーテム</b>には、時系列、原因、そして担当者付きの 3 つの対策が並びます。', 3800, 'wpf-p3-pm'],
      [[13], '大事な日にはキャッシュの<b>ヒット率</b>を見張りましょう。URL パラメーター 1 つで、すべてのトラフィックが CDN を素通りすることがあります。', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rum-pipeline': {
      facts: [['RUM', 'リアルユーザーモニタリング: 実際のブラウザでの実際の訪問から集めた指標。'],
        ['CrUX', 'Chrome UX Report: オプトインした Chrome ユーザーの公開フィールドデータ。28 日間のローリングウィンドウです。'],
        ['ラボデータ', '管理された環境でのテスト（Lighthouse、WebPageTest）。再現でき、デバッグに向いています。'],
        ['sendBeacon', 'ページが閉じられている最中でもブラウザが送る、小さな POST をキューに入れます。']],
      pitfalls: ['フィールドの Core Web Vitals ではなく、Lighthouse スコアを目標にすること。',
        'モバイルとデスクトップを 1 つの数値に混ぜ、遅いグループを隠してしまうこと。',
        'load イベントで指標を送り、訪問の後半に起きる INP や遅い CLS を取りこぼすこと。'],
      uses: ['ページテンプレートとデバイス別に p75 の LCP・INP・CLS を示し、毎週見直すダッシュボード。',
        'リリース前後のフィールドデータを比べ、修正が効いたことを確かめる。'],
      interview: [{ q: 'ラボとフィールドの結果が大きく違うことがあるのはなぜですか？', a: 'ラボは 1 つの端末・ネットワーク・キャッシュ状態を使います。実ユーザーは端末が遅く、ネットワークが悪く、コンテンツや操作も違うので、フィールドの結果はずっと広くばらつきます。' },
        { q: 'Core Web Vitals の RUM をどう構築しますか？', a: 'web-vitals ライブラリを使い、各指標をページテンプレートとデバイス付きで sendBeacon で送って保存し、セグメントごとに p75 を報告します。' }]
    },
    'perf-budget-ci': {
      facts: [['パフォーマンス予算', '変更が超えてはならない、指標やサイズの合意済みの上限。'],
        ['Lighthouse CI', 'CI パイプラインで Lighthouse を実行し、アサーションを満たさなければビルドを失敗させます。'],
        ['実行の中央値', 'ラボの結果は実行ごとに変わるので、複数回実行して中央値を取ると安定した数値になります。'],
        ['TBT', 'Total Blocking Time: 読み込み中のメインスレッドのブロックを表すラボ指標。INP の代わりになります。']],
      pitfalls: ['チェックがいつも失敗するほど予算を厳しくし、みんなが無視するようになること。',
        '遅いページは別にあるのに、ホームページだけをテストすること。',
        '「今回のリリースだけ」とチェックを止め、二度と戻さないこと。'],
      uses: ['JavaScript バンドルをサイズ上限より大きくするプルリクエストを失敗させる。',
        'スプリントレビューで予算の推移を見せ、プロダクトオーナーに新機能のコストを分かってもらう。'],
      interview: [{ q: 'サイトが時間とともに遅くなるのをどう防ぎますか？', a: '予算に合意し、PR ごとに自動で確認し、リリース後はフィールドデータを見て、例外は明示的な判断として扱います。' },
        { q: 'INP を CI の予算に使わないのはなぜですか？', a: 'INP には実際の操作が必要ですが、スクリプトで行うページ読み込みにはありません。TBT はラボでメインスレッドのブロックを測り、INP の問題と相関します。' }]
    },
    'sale-day-incident': {
      facts: [['キャッシュキー', '2 つのリクエストが同じかどうかを CDN が判断するもの。初期設定ではクエリ文字列全体を含むことがよくあります。'],
        ['ヒット率', 'キャッシュから応答したリクエストの割合。急に下がったら早期の警告です。'],
        ['stale-while-revalidate', '新しいコピーをバックグラウンドで取得する間、キャッシュはこの秒数まで古いコピーを返してよい。'],
        ['非難しないポストモーテム', '人を責めるのではなく、システムやプロセスに原因を探すインシデントの振り返り。']],
      pitfalls: ['キャッシュキーを確認せずに、個人用や追跡用のパラメーターをリンクに付けること。',
        '個人データ（名前、カート）を含む HTML を共有キャッシュに入れること。',
        'ユーザーが実際にクリックするリンクの組み合わせではなく、きれいな URL 1 つで負荷テストをすること。'],
      uses: ['大きなキャンペーンやテレビで紹介されたときのために、エッジでクエリ文字列を正規化する。',
        'エラーだけでなく、キャッシュヒット率とオリジンへの毎秒リクエスト数でもアラートを出す。'],
      interview: [{ q: 'マーケティングメールの直後にサイトが遅くなりました。何を確認しますか？', a: 'オリジンの負荷、CDN のヒット率、キャッシュキーです。キャンペーンのパラメーターで URL がそれぞれ一意になり、リクエストがキャッシュをミスしてオリジンに届くことがよくあります。' },
        { q: '良いポストモーテムには何が入りますか？', a: '時系列、影響、根本原因、うまくいったこと、担当者と期日付きの具体的な対策。非難せずに書きます。' }]
    }
  });
})();
