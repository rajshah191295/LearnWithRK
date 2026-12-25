/* Site Reliability Engineering track: Intermediate lessons (level 'mid'):
 * the four golden signals, alerting on SLO burn rate, toil and automation, healthy on-call.
 * Stage is 800 x 450 px. Notes panel; step `line` values are 0-indexed note lines.
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Companies and people are fictional. Shared styles: core.css; this level: intermediate.css (prefix tsre-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var fmt = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="tsre-li">' + h + '</div>'; };
  var side = function (a, id, h, lines) { a.text(id, hd(h) + lines.map(li).join('')); };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tsre-moral hidden' }); };
  var check = function (ok, name) { if (!ok) throw new Error('sre-data-' + name); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var S = [];

  /* ======================= 1. The four golden signals ======================= */
  var LAT = [82, 90, 95, 88, 101, 97, 110, 93, 85, 99, 104, 91, 87, 96, 108, 92, 89, 100, 1450, 2100];
  var LAT_S = LAT.slice().sort(function (x, y) { return x - y; });
  var pct = function (q) { return LAT_S[Math.ceil(q / 100 * LAT_S.length) - 1]; };
  var AVG = sum(LAT) / LAT.length, P50 = pct(50), P95 = pct(95), P99 = pct(99);
  check(LAT.length === 20 && Math.round(AVG) === 263 && P50 === 95 && P95 === 1450 && P99 === 2100, 'golden-lat');
  var TRAF = [600, 640, 700, 820, 1000, 1150, 1200, 1180];
  var ERR_EXP = 90, ERR_IMP = 30, REQ_MIN = 60000;
  check(Math.round(100000 * (ERR_EXP + ERR_IMP) / REQ_MIN) === 200, 'golden-err');
  /* saturation: resource, % used */
  var SAT = [['CPU', 58], ['メモリ', 71], ['DB 接続', 92], ['ディスク', 40]];
  var SAT_MAX = SAT.reduce(function (m, s) { return s[1] > m[1] ? s : m; });
  check(SAT.indexOf(SAT_MAX) === 2, 'golden-sat');
  var GS = [['レイテンシ', 'blue'], ['トラフィック', 'green'], ['エラー', 'red'], ['飽和度', 'amber']];
  var E_T = ids('tsre-e-t', 4), E_H = ids('tsre-e-h', 20), E_TR = ids('tsre-e-r', 8), E_SA = ids('tsre-e-s', 4);
  var base = 330, hk = 0.1;
  var E_ALL = E_T.concat(E_H, E_TR, E_SA, ['tsre-e-svc', 'tsre-e-avg', 'tsre-e-pl', 'tsre-e-hc', 'tsre-e-rc', 'tsre-e-err', 'tsre-e-sc', 'tsre-e-sym', 'tsre-e-cau', 'tsre-e-side', 'tsre-e-moral']);
  var E_W = ['tsre-e-w0', 'tsre-e-w1'];
  var tiles = function (a, on, vals) {
    GS.forEach(function (g, k) {
      a.text('tsre-e-t' + k, '<b>' + g[0] + '</b><small>' + (vals[k] || '…') + '</small>');
      if (on.indexOf(k) >= 0) a.add('tsre-e-t' + k, 'tsre-on'); else a.rm('tsre-e-t' + k, 'tsre-on');
    });
  };
  var V_ALL = ['p99 ' + num(P99) + ' ms', num(TRAF[7]) + ' req/s', '0.2% 失敗', 'DB 接続 92%'];
  S.push({
    level: 'mid', id: 'golden-signals', title: '4 つのゴールデンシグナル', pillar: '監視', file: 'signals.md',
    tag: '<b>レイテンシ、トラフィック、エラー、飽和度</b>を見ます。レイテンシは平均ではなくパーセンタイルで読みます。',
    code: [
      '# 4 つのゴールデンシグナル',
      'レイテンシ · トラフィック · エラー · 飽和度',
      '',
      '# レイテンシ：リクエストにかかる時間',
      '平均は遅い裾を隠す',
      'パーセンタイルを使う：p50、p95、p99',
      '失敗したリクエストのレイテンシは別に追う',
      '',
      '# トラフィック：需要の量',
      '毎秒リクエスト数、セッション、メッセージ',
      '',
      '# エラー：失敗するリクエストの数',
      '明示的（HTTP 5xx）と暗黙的（誤り、または遅すぎ）',
      '',
      '# 飽和度：システムがどれだけ埋まっているか',
      '最も制約の厳しいリソースが最も重要',
      '100% に達する前に動く',
      '',
      '# 症状と原因',
      'ユーザーが感じる症状でアラートする',
      '原因（CPU、ディスク）はダッシュボードでデバッグに使う'
    ].join('\n'),
    html: svg(wire('tsre-e-w0', 'M 40 ' + Math.round(base - AVG * hk) + ' L 480 ' + Math.round(base - AVG * hk), { cls: 'tsre-wamber dashed', marker: 'none' }) +
      wire('tsre-e-w1', 'M 50 ' + (base - 20) + ' ' + TRAF.map(function (v, k) { return 'L ' + (60 + k * 58) + ' ' + Math.round(base - v * 0.15); }).join(' ').slice(1), { cls: 'tsre-wgreen', marker: 'none' })) +
      GS.map(function (g, k) { return I('tsre-e-t' + k, 30 + k * 120, 24, '', { w: 110, h: 54, cls: 'tsre-node ' + g[1] + ' hidden' }); }).join('') +
      I('tsre-e-svc', 150, 160, '<b>Kumo Video API</b><small>架空の動画配信サービス</small>', { w: 220, h: 70, cls: 'tsre-node gray hidden' }) +
      I('tsre-e-hc', 30, 96, '20 リクエストを並べ替え · 棒の高さ = 時間', { w: 460, cls: 'tsre-cap hidden' }) +
      LAT_S.map(function (v, k) {
        var h = Math.max(4, Math.round(v * hk));
        return I('tsre-e-h' + k, 40 + k * 22, base - h, k >= 18 ? '<span class="' + (k === 18 ? 'tsre-sl' : 'tsre-sc') + '">' + num(v) + '</span>' : '', { w: 16, h: h, cls: 'tsre-col ' + (k >= 18 ? 'red' : 'blue') + ' tsre-thin hidden' });
      }).join('') +
      I('tsre-e-avg', 40, Math.round(base - AVG * hk) - 24, fmt('平均 {0} ms：誰もこの値ではない', Math.round(AVG)), { w: 250, cls: 'tsre-ax tsre-amb hidden' }) +
      I('tsre-e-pl', 40, 340, fmt('p50 <b>{0} ms</b> · p95 <b>{1} ms</b> · p99 <b>{2} ms</b>', P50, num(P95), num(P99)), { w: 440, cls: 'tsre-tag blue hidden' }) +
      I('tsre-e-rc', 30, 96, '毎秒リクエスト数、直近 8 時間', { w: 460, cls: 'tsre-cap hidden' }) +
      TRAF.map(function (v, k) { return I('tsre-e-r' + k, 60 + k * 58 - 24, Math.round(base - v * 0.15) - 26, num(v), { w: 48, cls: 'tsre-ax tsre-c hidden' }); }).join('') +
      I('tsre-e-err', 30, 100, hd('直近 1 分のエラー') +
        '<div class="field"><i>明示的：HTTP 5xx</i><b>' + ERR_EXP + '</b></div>' +
        '<div class="field"><i>暗黙的：200 OK だが動画リストが空</i><b>' + ERR_IMP + '</b></div>' +
        '<div class="field"><i>全体</i><b>' + num(REQ_MIN) + ' リクエスト</b></div>' +
        '<div class="field tsre-hl"><i>エラー率</i><b>0.2%</b></div>', { w: 460, cls: 'card red hidden' }) +
      I('tsre-e-sc', 30, 100, '各リソースはどれだけ埋まっているか？', { w: 460, cls: 'tsre-cap hidden' }) +
      SAT.map(function (s, k) {
        return I('tsre-e-s' + k, 30, 134 + k * 50, '<i>' + s[0] + '</i><span style="width:' + Math.round(s[1] * 2.6) + 'px"></span><b>' + s[1] + '%</b>', { w: 460, h: 36, cls: 'tsre-gauge ' + (s[1] >= 90 ? 'red' : s[1] >= 70 ? 'amber' : 'green') + ' hidden' });
      }).join('') +
      I('tsre-e-sym', 30, 110, hd('症状 → 人を呼ぶ') + li('p99 が 10 分間 1 秒超') + li('エラー率が予算を消費'), { w: 220, cls: 'card red hidden' }) +
      I('tsre-e-cau', 270, 110, hd('原因 → ダッシュボード') + li('CPU 85%') + li('ディスク 1 台が 90% 使用') + li('GC の停止'), { w: 220, cls: 'card gray hidden' }) +
      I('tsre-e-side', 530, 100, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-e-moral', 10, 396, 510, '4 つのシグナルを、ユーザーの感じ方で読む'),
    steps: [
      { line: [0, 1], say: 'ユーザー向けサービスのほとんどは、4 つのシグナルで表せます：<b>レイテンシ、トラフィック、エラー、飽和度</b>。', run: function (a) {
        side(a, 'tsre-e-side', 'ゴールデンシグナル', ['Google の SRE 本より。', '4 つしか見られないなら、これを見ます。']);
        tiles(a, [], []);
        paint(a, E_ALL, E_T.join(' ') + ' tsre-e-svc tsre-e-side'); wires(a, E_W, '');
      }, wait: 3600 },
      { line: [3, 4], say: fmt('20 リクエストのレイテンシ：ほとんどは約 90 ms、2 つは 1 秒超です。平均の {0} ms は<b>誰にも</b>当てはまりません。', Math.round(AVG)), run: function (a) {
        side(a, 'tsre-e-side', '平均はうそをつく', ['遅いリクエスト 2 つで平均は大きく上がります。', 'それでも遅いものがどれほど遅いかは隠れます。']);
        tiles(a, [0], ['平均 ' + Math.round(AVG) + ' ms']);
        paint(a, E_ALL, E_T.concat(E_H).join(' ') + ' tsre-e-hc tsre-e-avg tsre-e-side'); wires(a, E_W, 'tsre-e-w0');
      }, wait: 4000 },
      { line: [5, 6], say: fmt('パーセンタイルは本当のことを示します：半分は {0} ms 未満（p50）ですが、20 人に 1 人は {1} ms 以上待ちます（p95）。', P50, num(P95)), run: function (a) {
        side(a, 'tsre-e-side', 'パーセンタイル', ['p99 = リクエストの 99% がこの速さ以内。', 'よく使うユーザーは 1 日に何度も裾に当たります。']);
        tiles(a, [0], ['p99 ' + num(P99) + ' ms']);
        paint(a, E_ALL, E_T.concat(E_H).join(' ') + ' tsre-e-hc tsre-e-pl tsre-e-side'); wires(a, E_W, '');
        a.flash('tsre-e-h18 tsre-e-h19');
      }, wait: 4000 },
      { line: [8, 9], say: fmt('<b>トラフィック</b>は需要です。今夜、毎秒リクエスト数は {0} から {1} に増えました。', TRAF[0], num(TRAF[6])), run: function (a) {
        side(a, 'tsre-e-side', 'トラフィック', ['ほかのすべてのシグナルの文脈になります。', 'ゼロへの落ち込みは急増より悪いこともあります。']);
        tiles(a, [1], ['p99 ' + num(P99) + ' ms', num(TRAF[7]) + ' req/s']);
        paint(a, E_ALL, E_T.concat(E_TR).join(' ') + ' tsre-e-rc tsre-e-side'); wires(a, E_W, 'tsre-e-w1');
      }, wait: 3600 },
      { line: [11, 12], say: '<b>エラー</b>には暗黙的なものも含みます。動画リストが空の 200 OK も、ユーザーにとっては失敗です。', run: function (a) {
        side(a, 'tsre-e-side', 'エラー', ['明示的：ステータスコード。', '暗黙的：内容の誤り、または SLO が許すより遅い。']);
        tiles(a, [2], V_ALL.slice(0, 3));
        paint(a, E_ALL, E_T.join(' ') + ' tsre-e-err tsre-e-side'); wires(a, E_W, '');
      }, wait: 3800 },
      { line: [14, 15, 16], say: fmt('<b>飽和度</b>はシステムがどれだけ埋まっているかです。ここで限界なのは CPU ではなく、{1}% の<b>{0}</b>です。', SAT_MAX[0], SAT_MAX[1]), run: function (a) {
        side(a, 'tsre-e-side', '飽和度', ['最も制約の厳しいリソースを見ます。', '100% に達する前にレイテンシが上がることがよくあります。']);
        tiles(a, [3], V_ALL);
        paint(a, E_ALL, E_T.concat(E_SA).join(' ') + ' tsre-e-sc tsre-e-side'); wires(a, E_W, '');
        a.flash('tsre-e-s2');
      }, wait: 3800 },
      { line: [18, 19, 20], say: 'ユーザーが感じる<b>症状</b>で人を呼び、CPU のような原因はデバッグ用にダッシュボードに置きます。', run: function (a) {
        side(a, 'tsre-e-side', '症状と原因', ['ユーザーが満足しているなら、CPU が高くても緊急事態ではありません。', '原因は、症状がなぜ起きたかを探す助けになります。']);
        tiles(a, [0, 2], V_ALL);
        paint(a, E_ALL, E_T.join(' ') + ' tsre-e-sym tsre-e-cau tsre-e-side'); wires(a, E_W, '');
      }, wait: 3800 },
      { line: [0, 1], say: 'サービスごとに 4 つのシグナルを 1 画面にまとめれば、「壊れている？どう壊れている？」に数秒で答えられます。', run: function (a) {
        side(a, 'tsre-e-side', '1 画面', ['すべてのサービスで同じレイアウト。', 'オンコールの新人は 1 枚の絵を覚えればよいのです。']);
        tiles(a, [0, 1, 2, 3], V_ALL);
        paint(a, E_ALL, E_T.join(' ') + ' tsre-e-svc tsre-e-side tsre-e-moral'); wires(a, E_W, '');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Alerting on burn rate ======================= */
  var F_SLO = 99.9, F_BUD = 100 - F_SLO, F_H = 30 * 24;
  var burn = function (errPct) { return Math.round(10 * errPct / F_BUD) / 10; };
  /* [burn rate, window hours, budget spent %, action] */
  var F_RULE = [[14.4, 1, 0, '呼び出し'], [6, 6, 0, '呼び出し'], [1, 72, 0, 'チケット']];
  F_RULE.forEach(function (r) { r[2] = Math.round(1000 * r[0] * r[1] / F_H) / 10; });
  check(burn(1.44) === 14.4 && F_RULE[0][2] === 2 && F_RULE[1][2] === 5 && F_RULE[2][2] === 10, 'burn');
  var F_PAGES = [35, 3];
  /* chart: x hours 0..72 over 40..480, y budget left 100..0 over 90..330 */
  var fx = function (h) { return Math.round(40 + h * 440 / 72); }, fy = function (p) { return Math.round(330 - p * 2.4); };
  var F_LINES = [14.4, 6, 1].map(function (b) {
    var end = Math.min(72, F_H / b), left = 100 - 100 * b * end / F_H;
    return 'M ' + fx(0) + ' ' + fy(100) + ' L ' + fx(end) + ' ' + fy(left);
  });
  var F_ALL = ['tsre-f-noise', 'tsre-f-th', 'tsre-f-def', 'tsre-f-ax', 'tsre-f-a0', 'tsre-f-a1', 'tsre-f-l0', 'tsre-f-l1', 'tsre-f-l2', 'tsre-f-rules', 'tsre-f-mw', 'tsre-f-res', 'tsre-f-side', 'tsre-f-moral'];
  var F_W = ['tsre-f-w0', 'tsre-f-w1', 'tsre-f-w2'];
  var F_CH = 'tsre-f-ax tsre-f-a0 tsre-f-a1';
  var rules = function (a, on) {
    a.text('tsre-f-rules', hd('アラートルール · SLO 99.9%、30 日') + F_RULE.map(function (r, k) {
      return '<div class="field' + (on.indexOf(k) >= 0 ? ' tsre-hl' : '') + '"><i>' + fmt('{1} 時間 {0}× で消費', r[0], r[1]) + '</i><b>' + fmt('予算の {0}% → {1}', r[2], r[3]) + '</b></div>';
    }).join(''));
  };
  S.push({
    level: 'mid', id: 'burn-rate-alerts', title: 'SLO バーンレートでのアラート', pillar: 'アラート', file: 'alerts.md',
    tag: '<b>エラーバジェットが速く減っている</b>ときだけ人を呼びます。ゆっくりした消費はチケットにします。',
    code: [
      '# 悪いアラート',
      '午前 3 時に CPU > 80%、ユーザーは問題なし → ノイズ',
      'エラー > 0.1% が 1 分 → ばたつく、またはゆっくりした漏れを見逃す',
      '',
      '# バーンレート',
      'バーンレート = エラー率 ÷ (1 − SLO)',
      '1× なら予算をちょうど期間内に使い切る',
      '99.9% の SLO でエラー 1.44% → 14.4×',
      '',
      '# ルール（30 日の予算）',
      '14.4× が 1 時間 = 予算の 2% → 呼び出し',
      '6× が 6 時間 = 予算の 5% → 呼び出し',
      '1× が 3 日 = 予算の 10% → チケット',
      '',
      '# ルールごとにウィンドウを 2 つ',
      '長いウィンドウで重要だと示す',
      '短いウィンドウ（例：5 分）でまだ続いていると示す',
      '',
      '# 呼び出しはすべて',
      '緊急 · ユーザーに影響 · 対応できる'
    ].join('\n'),
    html: svg(F_LINES.map(function (d, k) { return wire('tsre-f-w' + k, d, { cls: ['tsre-wred', 'tsre-wamber', 'tsre-wblue'][k], marker: 'none' }); }).join('')) +
      I('tsre-f-noise', 30, 40, hd('先週の呼び出し： ' + F_PAGES[0]) + '<div class="row">' + range(F_PAGES[0]).map(function (k) {
        return '<span class="tsre-pg' + (k % 7 === 3 ? ' tsre-real' : '') + '">' + (k % 7 === 3 ? '!' : '·') + '</span>';
      }).join('') + '</div>' + li('本当にユーザー影響があったのは 5 件だけ'), { w: 460, cls: 'card red hidden' }) +
      I('tsre-f-th', 30, 250, hd('固定しきい値：エラー &gt; 0.1% が 1 分') + li('2 分の一時的な揺れで人を呼び、0.09% のゆっくりした漏れでは呼ばない'), { w: 460, cls: 'card amber hidden' }) +
      I('tsre-f-def', 30, 40, hd('バーンレート') + '<div class="tsre-big">1.44% ÷ (100% − 99.9%) = <b>14.4×</b></div>' + li('「30 日で使い切る」より 14.4 倍速い'), { w: 460, cls: 'card blue hidden' }) +
      I('tsre-f-ax', 40, 330, '', { w: 440, h: 2, cls: 'tsre-axis hidden' }) +
      I('tsre-f-a0', 44, 74, '残り予算', { w: 120, cls: 'tsre-ax hidden' }) +
      I('tsre-f-a1', 380, 338, '72 時間', { w: 100, cls: 'tsre-ax tsre-r hidden' }) +
      I('tsre-f-l0', fx(50) + 6, fy(0) - 30, '14.4×：50 時間でゼロ', { w: 160, cls: 'tsre-mark red tsre-l hidden' }) +
      I('tsre-f-l1', fx(60), fy(50) - 40, '6×', { w: 40, cls: 'tsre-mark amber tsre-l hidden' }) +
      I('tsre-f-l2', fx(52), fy(92) - 30, '1×：3 日で 10%', { w: 150, cls: 'tsre-mark blue tsre-l hidden' }) +
      I('tsre-f-rules', 30, 40, '', { w: 470, cls: 'card gray hidden' }) +
      I('tsre-f-mw', 30, 210, hd('ウィンドウを 2 つ') + '<div class="field"><i>長い：1 時間 14.4×</i><b>重要である</b></div>' +
        '<div class="field"><i>短い：直近 5 分 14.4×</i><b>まだ続いている</b></div>' + li('修正後、アラートは数分で解除される'), { w: 470, cls: 'card blue hidden' }) +
      I('tsre-f-res', 30, 210, hd('週あたりの呼び出し') + '<div class="row"><span class="chip red">以前： ' + F_PAGES[0] + '</span><span class="chip green">以後： ' + F_PAGES[1] + '</span></div>' +
        li('どの呼び出しも、ユーザーが困っていることを意味する'), { w: 470, cls: 'card green hidden' }) +
      I('tsre-f-side', 530, 100, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-f-moral', 10, 396, 510, '小さな揺れではなく、予算の消費で人を呼ぶ'),
    steps: [
      { line: [0, 1], say: fmt('Taro のチームは先週 {0} 回呼び出されました。ほとんどはユーザー影響のない夜間の CPU アラートです。人は呼び出しを無視し始めます。', F_PAGES[0]), run: function (a) {
        side(a, 'tsre-f-side', 'アラート疲れ', ['うるさい呼び出しは、人に無視することを覚えさせます。', 'そして本物を見逃します。']);
        paint(a, F_ALL, 'tsre-f-noise tsre-f-side'); wires(a, F_W, '');
      }, wait: 3800 },
      { line: [2], say: '固定のエラーしきい値も同じです。短い揺れで人を起こし、線より下のゆっくりした漏れでは鳴りません。', run: function (a) {
        side(a, 'tsre-f-side', '固定しきい値', ['敏感すぎると同時に見えなさすぎます。', '実際にどれだけ予算を失ったかを無視します。']);
        paint(a, F_ALL, 'tsre-f-noise tsre-f-th tsre-f-side'); wires(a, F_W, '');
      }, wait: 3800 },
      { line: [4, 5, 6, 7], say: '<b>バーンレート</b>はエラーバジェットを使う速さです。99.9% の SLO でエラー 1.44% なら、14.4 倍の速さで消費しています。', run: function (a) {
        side(a, 'tsre-f-side', 'バーンレート', ['1× = 予算はちょうど期間いっぱいもつ。', '2× = 期間の半分でなくなる。']);
        paint(a, F_ALL, 'tsre-f-def tsre-f-side'); wires(a, F_W, '');
      }, wait: 4000 },
      { line: [6], say: '残り予算のグラフでは、バーンレートは<b>傾き</b>です。急な線はすぐ人が必要、ゆるい線は待てます。', run: function (a) {
        side(a, 'tsre-f-side', '傾き = 緊急度', ['14.4× なら約 2 日で予算は空になります。', '1× なら 3 日で 10% しか使いません。']);
        paint(a, F_ALL, F_CH + ' tsre-f-l0 tsre-f-l1 tsre-f-l2 tsre-f-side'); wires(a, F_W, F_W.join(' '));
      }, wait: 4000 },
      { line: [9, 10], say: 'ルール 1：1 時間のバーンレートが 14.4× なら、<b>月の予算の 2%</b> がすでに消えています。呼び出します。', run: function (a) {
        side(a, 'tsre-f-side', '速い消費', ['14.4 × 1 h ÷ 720 h = 2%.', '今まさに何かがひどく壊れています。']);
        rules(a, [0]);
        paint(a, F_ALL, 'tsre-f-rules tsre-f-side'); wires(a, F_W, '');
      }, wait: 3800 },
      { line: [11], say: 'ルール 2：6 時間で 6× なら <b>5%</b> を使います。これも呼び出しですが、もっとゆっくりした問題を捕まえます。', run: function (a) {
        side(a, 'tsre-f-side', '中くらいの消費', ['6 × 6 h ÷ 720 h = 5%.', '部分的な障害、またはひとつのリージョンの故障です。']);
        rules(a, [1]);
        paint(a, F_ALL, 'tsre-f-rules tsre-f-side'); wires(a, F_W, '');
      }, wait: 3600 },
      { line: [12], say: 'ルール 3：3 日間 1× なら <b>10%</b> を使います。午前 3 時の呼び出しではなく、勤務時間内のチケットです。', run: function (a) {
        side(a, 'tsre-f-side', 'ゆっくりした消費', ['1 × 72 h ÷ 720 h = 10%.', '固定しきい値が見逃すゆっくりした漏れです。']);
        rules(a, [2]);
        paint(a, F_ALL, 'tsre-f-rules tsre-f-side'); wires(a, F_W, '');
      }, wait: 3600 },
      { line: [14, 15, 16], say: '各ルールは<b>ウィンドウを 2 つ</b>確認します。長いほうで重要だと示し、短いほうでまだ続いていると示します。', run: function (a) {
        side(a, 'tsre-f-side', 'マルチウィンドウ', ['短いウィンドウがないと、修正後も 1 時間アラートが鳴り続けます。', 'このパターンは Google の SRE Workbook に書かれています。']);
        rules(a, [0, 1, 2]);
        paint(a, F_ALL, 'tsre-f-rules tsre-f-mw tsre-f-side'); wires(a, F_W, '');
      }, wait: 4000 },
      { line: [18, 19], say: fmt('結果：週 {0} 回の呼び出しが {1} 回になりました。どの呼び出しも<b>緊急で、ユーザーに影響し、対応できる</b>ものです。', F_PAGES[0], F_PAGES[1]), run: function (a) {
        side(a, 'tsre-f-side', 'アラートを試す', ['このためにベッドから出るだろうか？', '出ないなら、チケットにするか削除します。']);
        rules(a, [0, 1, 2]);
        paint(a, F_ALL, 'tsre-f-rules tsre-f-res tsre-f-side tsre-f-moral'); wires(a, F_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Toil ======================= */
  var G_TEAM = 5, G_WEEK = 40, G_CAP = G_TEAM * G_WEEK;
  /* [task, hours per week, hours to automate, fix] */
  var G_T = [['手作業のデプロイ', 30, 160, 'pipeline'], ['アクセス申請', 24, 120, 'self-service'], ['止まったジョブの再起動', 22, 44, 'バグを直す'],
    ['ディスクの掃除', 18, 18, 'scheduled job'], ['証明書の更新', 16, 32, 'auto-renew']];
  var G_TOIL = sum(G_T.map(function (t) { return t[1]; }));
  var G_PCT = Math.round(100 * G_TOIL / G_CAP);
  var G_PAY = G_T.map(function (t) { return Math.round(10 * t[2] / t[1]) / 10; });
  var G_ORDER = range(5).sort(function (x, y) { return G_PAY[x] - G_PAY[y]; });
  var G_AFTER = 40, G_APCT = Math.round(100 * G_AFTER / G_CAP);
  check(G_TOIL === 110 && G_PCT === 55 && G_PAY[1] === 5 && G_ORDER[0] === 3 && G_APCT === 20, 'toil');
  /* cumulative hours, access requests: manual = 24 w ; automated = 120 build then 0 */
  var gx = function (w) { return Math.round(50 + w * 42); }, gy = function (h) { return Math.round(360 - h * 0.8); };
  var G_TRAITS = ['手作業', '繰り返し', '自動化できる', '長く残る価値がない', 'サービスとともに増える'];
  var G_B = ids('tsre-g-b', 5), G_L = ids('tsre-g-l', 5), G_P = ids('tsre-g-p', 5);
  var G_ALL = G_B.concat(G_L, G_P, ['tsre-g-def', 'tsre-g-sort', 'tsre-g-wk', 'tsre-g-wt', 'tsre-g-we', 'tsre-g-wl', 'tsre-g-bc', 'tsre-g-pay', 'tsre-g-ax', 'tsre-g-c0', 'tsre-g-c1', 'tsre-g-x', 'tsre-g-pc', 'tsre-g-af', 'tsre-g-side', 'tsre-g-moral']);
  var G_W = ['tsre-g-w0', 'tsre-g-w1'];
  var week = function (a, toil) {
    a.css('tsre-g-wt', 'width', Math.round(440 * toil / G_CAP) + 'px');
    a.css('tsre-g-we', 'width', Math.round(440 * (G_CAP - toil) / G_CAP) + 'px');
    a.css('tsre-g-we', 'left', (40 + Math.round(440 * toil / G_CAP)) + 'px');
    a.text('tsre-g-wt', '<span>' + fmt('トイル {0} 時間（{1}%）', toil, Math.round(100 * toil / G_CAP)) + '</span>');
    a.text('tsre-g-we', '<span>' + fmt('エンジニアリング {0} 時間', G_CAP - toil) + '</span>');
    tone(a, 'tsre-g-wt', toil > G_CAP / 2 ? 'red' : 'amber');
  };
  S.push({
    level: 'mid', id: 'toil', title: 'トイルと自動化', pillar: 'トイル', file: 'toil.md',
    tag: '<b>トイル</b>は、サービスとともに増える手作業の繰り返しです。測って、元が早くとれるものから自動化します。',
    code: [
      '# トイル',
      '手作業 · 繰り返し · 自動化できる',
      '長く残る価値がない · サービスとともに増える',
      '',
      '# トイルではないもの',
      'オーバーヘッド：会議、計画、研修',
      'エンジニアリング：将来の作業をなくす仕事',
      '',
      '# 測る',
      '5 人 × 40 時間 = 週 200 時間',
      'トイル 110 時間 = 55%：50% の上限超え',
      '',
      '# 回収期間 = 自動化にかかる時間 ÷ 週に節約できる時間',
      'アクセス申請：120 時間 ÷ 24 時間 = 5 週',
      '',
      '# 作業の順番',
      '回収期間の短いものから',
      'スクリプトではなく、バグ修正が答えのこともある',
      '',
      '# 1 四半期後',
      'トイル 40 時間 = 20%。エンジニアリングの時間が戻る'
    ].join('\n'),
    html: svg(wire('tsre-g-w0', 'M ' + gx(0) + ' ' + gy(0) + ' L ' + gx(10) + ' ' + gy(240), { cls: 'tsre-wred', marker: 'none' }) +
      wire('tsre-g-w1', 'M ' + gx(0) + ' ' + gy(0) + ' L ' + gx(0) + ' ' + gy(120) + ' L ' + gx(10) + ' ' + gy(120), { cls: 'tsre-wgreen', marker: 'none' })) +
      I('tsre-g-def', 30, 40, hd('トイルの特徴') + '<div class="row">' + G_TRAITS.map(function (t) { return '<span class="chip amber">' + t + '</span>'; }).join('') + '</div>' +
        li('特徴が多いほど、その作業はトイルです。'), { w: 470, cls: 'card amber hidden' }) +
      I('tsre-g-sort', 30, 200, '<div class="tsre-cols">' +
        '<div><div class="hd">トイル</div><span class="chip amber">手作業でパスワードをリセット</span><span class="chip amber">報告用にログをコピー</span></div>' +
        '<div><div class="hd">オーバーヘッド</div><span class="chip gray">チーム会議</span><span class="chip gray">研修</span></div>' +
        '<div><div class="hd">エンジニアリング</div><span class="chip green">デプロイパイプラインを作る</span><span class="chip green">メモリリークを直す</span></div></div>', { w: 470, cls: 'card gray hidden' }) +
      I('tsre-g-wk', 40, 70, fmt('チームの 1 週間：{0} 人 × {1} 時間 = {2} 時間', G_TEAM, G_WEEK, G_CAP), { w: 440, cls: 'tsre-cap hidden' }) +
      I('tsre-g-wt', 40, 100, '', { w: 242, h: 40, cls: 'tsre-seg red hidden' }) +
      I('tsre-g-we', 282, 100, '', { w: 198, h: 40, cls: 'tsre-seg green hidden' }) +
      I('tsre-g-wl', 200, 146, '50% の上限', { w: 120, cls: 'tsre-tag amber hidden' }) +
      I('tsre-g-bc', 30, 186, '週あたりのトイル時間', { w: 300, cls: 'tsre-cap hidden' }) +
      G_T.map(function (t, k) {
        return I('tsre-g-l' + k, 20, 212 + k * 34, t[0], { w: 150, h: 26, cls: 'tsre-blab hidden' }) +
          I('tsre-g-b' + k, 180, 212 + k * 34, '<span>' + t[1] + ' 時間</span>', { w: t[1] * 6, h: 26, cls: 'tsre-bar amber hidden' }) +
          I('tsre-g-p' + k, 420, 212 + k * 34, fmt('{0} 週', G_PAY[k]), { w: 90, h: 26, cls: 'tsre-blab tsre-pk hidden' });
      }).join('') +
      I('tsre-g-pay', 30, 40, hd('回収期間') + '<div class="tsre-big">作るのに 120 時間 ÷ 週に 24 時間節約 = <b>5 週</b></div>', { w: 470, cls: 'card blue hidden' }) +
      I('tsre-g-ax', gx(0), gy(0), '', { w: 430, h: 2, cls: 'tsre-axis hidden' }) +
      I('tsre-g-c0', gx(7) + 8, gy(168) - 6, '手作業を続ける', { w: 170, cls: 'tsre-mark red tsre-l hidden' }) +
      I('tsre-g-c1', gx(6), gy(120) + 6, '自動化：一度だけ 120 時間', { w: 170, cls: 'tsre-mark green tsre-l hidden' }) +
      I('tsre-g-x', gx(5) - 150, gy(120) - 40, '損益分岐：5 週目', { w: 140, cls: 'tsre-tag blue hidden' }) +
      I('tsre-g-pc', 400, 186, '回収期間', { w: 100, cls: 'tsre-cap tsre-r hidden' }) +
      I('tsre-g-af', 30, 186, hd('1 四半期後') + li('回収期間の順に実施：ディスク掃除、止まるジョブ、証明書、アクセス、デプロイ') +
        li('トイルは週 110 時間から 40 時間に減った'), { w: 470, cls: 'card green hidden' }) +
      I('tsre-g-side', 530, 100, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-g-moral', 10, 396, 510, 'トイルを測り、時間を買い戻す'),
    steps: [
      { line: [0, 1, 2], say: '<b>トイル</b>とは、手作業で、繰り返しで、自動化でき、長く残る価値がなく、サービスの成長とともに増える運用作業です。', run: function (a) {
        side(a, 'tsre-g-side', 'トイルとは', ['「嫌いな仕事」ではありません。', '機械にできる仕事を、人が何度も繰り返していることです。']);
        paint(a, G_ALL, 'tsre-g-def tsre-g-side'); wires(a, G_W, '');
      }, wait: 3800 },
      { line: [4, 5, 6], say: '会議は<b>オーバーヘッド</b>で、トイルではありません。パイプラインを作るのは<b>エンジニアリング</b>で、将来の作業をなくします。', run: function (a) {
        side(a, 'tsre-g-side', '仕事を分類する', ['オーバーヘッドは必要ですが、運用作業ではありません。', 'エンジニアリングはシステムを前より良くします。']);
        paint(a, G_ALL, 'tsre-g-def tsre-g-sort tsre-g-side'); wires(a, G_W, '');
      }, wait: 3800 },
      { line: [8, 9, 10], say: fmt('Mirai Bank（架空）のプラットフォームチームが 1 か月の作業を記録しました。トイルは週 {1} 時間のうち {0} 時間、<b>{2}%</b> です。', G_TOIL, G_CAP, G_PCT), run: function (a) {
        side(a, 'tsre-g-side', 'まず測る', ['数週間、チケットや呼び出しにトイルの印をつけます。', '50% を超えると、何も改善する時間がありません。']);
        week(a, G_TOIL);
        paint(a, G_ALL, 'tsre-g-wk tsre-g-wt tsre-g-we tsre-g-wl tsre-g-side'); wires(a, G_W, '');
      }, wait: 4000 },
      { line: [10], say: fmt('5 つの作業で {0} 時間すべてです。手作業のデプロイだけで週 {1} 時間かかります。', G_TOIL, G_T[0][1]), run: function (a) {
        side(a, 'tsre-g-side', 'どこに使われているか', ['作業ごとに直し方が違います。', 'コードが必要なものも、バグひとつ直せば済むものもあります。']);
        week(a, G_TOIL);
        paint(a, G_ALL, G_B.concat(G_L).join(' ') + ' tsre-g-wk tsre-g-wt tsre-g-we tsre-g-wl tsre-g-bc tsre-g-side'); wires(a, G_W, '');
      }, wait: 3800 },
      { line: [12, 13], say: '自動化の<b>回収期間</b> = 作るのにかかる時間 ÷ 毎週節約できる時間。セルフサービスのアクセス申請は 5 週で元がとれます。', run: function (a) {
        side(a, 'tsre-g-side', '回収期間', ['作業を比べる簡単な方法です。', '自動化そのものの保守が大きければ足します。']);
        paint(a, G_ALL, 'tsre-g-pay tsre-g-side'); wires(a, G_W, '');
      }, wait: 3800 },
      { line: [13], say: '累計の時間をグラフにすると、手作業の線は上がり続け、自動化の線は作ったあと平らです。5 週目で交わります。', run: function (a) {
        side(a, 'tsre-g-side', '損益分岐', ['5 週目まで：自動化のほうが高くつく。', '5 週目以降：毎週が取り戻した時間です。']);
        paint(a, G_ALL, 'tsre-g-pay tsre-g-ax tsre-g-c0 tsre-g-c1 tsre-g-x tsre-g-side'); wires(a, G_W, G_W.join(' '));
      }, wait: 4000 },
      { line: [15, 16, 17], say: fmt('回収期間の順では<b>{0}</b>が最初です（{1} 週）。止まるジョブの再起動は、スクリプトではなくバグ修正で解決します。', G_T[G_ORDER[0]][0].toLowerCase(), G_PAY[G_ORDER[0]]), run: function (a) {
        side(a, 'tsre-g-side', '回収期間の短いものから', ['すぐ効く改善で、大きな作業のための時間ができます。', '自動化する前に「そもそもなぜ起きるのか？」と問います。']);
        week(a, G_TOIL);
        paint(a, G_ALL, G_B.concat(G_L, G_P).join(' ') + ' tsre-g-wk tsre-g-wt tsre-g-we tsre-g-wl tsre-g-bc tsre-g-pc tsre-g-side'); wires(a, G_W, '');
        a.flash('tsre-g-p' + G_ORDER[0]);
      }, wait: 4200 },
      { line: [19, 20], say: fmt('1 四半期後、トイルは週 {0} 時間（<b>{1}%</b>）に減りました。その時間はエンジニアリングに戻ります。', G_AFTER, G_APCT), run: function (a) {
        side(a, 'tsre-g-side', '測り続ける', ['サービスが育つと新しいトイルが現れます。', '四半期ごとに数字を見直します。']);
        week(a, G_AFTER);
        paint(a, G_ALL, 'tsre-g-wk tsre-g-wt tsre-g-we tsre-g-wl tsre-g-af tsre-g-side tsre-g-moral'); wires(a, G_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Healthy on-call ======================= */
  var H_PEOPLE = 6;
  /* escalation: [who, minutes to ack before the next level] */
  var H_ESC = [['プライマリ', 5], ['セカンダリ', 10], ['チームリーダー', 0]];
  var H_ESC_T = H_ESC[0][1] + H_ESC[1][1];
  /* follow-the-sun (winter, UTC): [site, from, to, local offset] */
  var H_SUN = [['東京', 23, 7, 9], ['ロンドン', 7, 15, 0], ['ニューヨーク', 15, 23, -5]];
  var loc = function (h, off) { return ('0' + ((h + off + 24) % 24)).slice(-2) + ':00'; };
  check(loc(23, 9) === '08:00' && loc(7, 9) === '16:00' && loc(15, -5) === '10:00' && loc(23, -5) === '18:00' && H_ESC_T === 15, 'oncall-sun');
  var H_PG = [1, 2, 0, 1, 7, 2, 1, 0];
  var H_MAX = 2, H_OVER = H_PG.filter(function (v) { return v > H_MAX; }).length;
  check(H_OVER === 1 && H_PG.indexOf(7) === 4, 'oncall-load');
  var H_R = ids('tsre-h-r', H_PEOPLE), H_E = ids('tsre-h-e', 3), H_S = ids('tsre-h-s', 3), H_P = ids('tsre-h-p', 8);
  var H_ALL = H_R.concat(H_E, H_S, H_P, ['tsre-h-rc', 'tsre-h-sx', 'tsre-h-pr', 'tsre-h-alert', 'tsre-h-sc', 'tsre-h-pc', 'tsre-h-lim', 'tsre-h-ho', 'tsre-h-rb', 'tsre-h-care', 'tsre-h-jp', 'tsre-h-side', 'tsre-h-moral']);
  var H_W = ['tsre-h-w0', 'tsre-h-w1', 'tsre-h-w2'];
  var NAMES = ['Aiko', 'Ben', 'Chen', 'Daichi', 'Emi', 'Farid'];
  S.push({
    level: 'mid', id: 'on-call', title: '健全なオンコール', pillar: 'オンコール', file: 'on-call.md',
    tag: 'オンコールがうまくいくのは、<b>負荷が小さく、経路がはっきりしていて</b>、無駄に起こされないときです。',
    code: [
      '# ローテーション',
      'エンジニア 6 人、1 週間交代：6 週に 1 週オンコール',
      'プライマリが応答し、セカンダリが控え',
      '',
      '# エスカレーション',
      '5 分応答なし → セカンダリ、さらに 10 分 → チームリーダー',
      '',
      '# フォロー・ザ・サン',
      '3 拠点が 8 時間ずつ、すべて日中',
      '東京 8–16 時 JST · ロンドン 7–15 時 · ニューヨーク 10–18 時（冬）',
      '',
      '# 負荷',
      '指針：1 シフトあたりインシデントは多くて約 2 件',
      'それ以上 → 人ではなく、アラートとシステムを直す',
      '',
      '# 引き継ぎとランブック',
      '未解決の問題、うるさいアラート、リスクのある変更を引き継ぐ',
      'すべてのアラートにランブックのリンク',
      '',
      '# 人を大切にする',
      'オンコールには手当か代休、ヒーローはいらない',
      '日本では：就業規則と公的な労働の情報を確認する'
    ].join('\n'),
    html: svg(wire('tsre-h-w0', 'M 200 135 L 200 175', {}) + wire('tsre-h-w1', 'M 200 215 L 200 255', {}) + wire('tsre-h-w2', 'M 200 295 L 200 335', {})) +
      I('tsre-h-rc', 30, 40, 'ローテーション · 1 人 1 週間', { w: 470, cls: 'tsre-cap hidden' }) +
      NAMES.map(function (n, k) { return I('tsre-h-r' + k, 30 + k * 78, 70, '<b>' + n + '</b><small>週 ' + (k + 1) + '</small>', { w: 70, h: 50, cls: 'tsre-node gray hidden' }); }).join('') +
      I('tsre-h-pr', 30, 140, '<span class="chip blue">プライマリ：呼び出しに応答</span> <span class="chip purple">セカンダリ：控え</span>', { w: 470, cls: 'hidden' }) +
      I('tsre-h-alert', 110, 95, '<b>アラート</b><small>決済 消費 14.4×</small>', { w: 180, h: 40, cls: 'tsre-node red hidden' }) +
      H_ESC.map(function (e, k) {
        return I('tsre-h-e' + k, 110, 175 + k * 80, '<b>' + e[0] + '</b><small>' + (e[1] ? fmt('{0} 分以内に応答', e[1]) : '最終段階') + '</small>', { w: 180, h: 40, cls: 'tsre-node ' + ['blue', 'purple', 'amber'][k] + ' hidden' });
      }).join('') +
      I('tsre-h-sc', 30, 40, 'フォロー・ザ・サン · UTC の 1 日（冬）', { w: 470, cls: 'tsre-cap hidden' }) +
      H_SUN.map(function (s, k) {
        return I('tsre-h-s' + k, 30 + k * 160, 80 + k * 64, '<b>' + s[0] + '</b><small>' + loc(s[1], s[3]) + '–' + loc(s[2], s[3]) + ' 現地</small>', { w: 152, h: 52, cls: 'tsre-node ' + ['red', 'blue', 'green'][k] + ' hidden' });
      }).join('') +
      I('tsre-h-sx', 30, 290, '<span>23:00</span><span>07:00</span><span>15:00</span><span>23:00 UTC</span>', { w: 472, cls: 'tsre-ax tsre-ticks hidden' }) +
      I('tsre-h-pc', 30, 40, 'シフトあたりのインシデント、直近 8 週', { w: 470, cls: 'tsre-cap hidden' }) +
      H_PG.map(function (v, k) { return I('tsre-h-p' + k, 50 + k * 54, 300 - Math.max(4, v * 28), '<span>' + v + '</span>', { w: 40, h: Math.max(4, v * 28), cls: 'tsre-col ' + (v > H_MAX ? 'red' : 'green') + ' hidden' }); }).join('') +
      I('tsre-h-lim', 40, 300 - H_MAX * 28 - 26, '指針：約 2 件', { w: 150, cls: 'tsre-mark amber tsre-l hidden' }) +
      I('tsre-h-ho', 30, 40, hd('引き継ぎメモ · 月曜 10:00') + '<div class="field"><i>未解決</i><b>大阪リージョンで検索が遅い</b></div>' +
        '<div class="field"><i>うるさいアラート</i><b>batch-3 の disk-usage</b></div>' + '<div class="field"><i>リスクのある変更</i><b>水曜 14:00 DB 更新</b></div>', { w: 470, cls: 'card blue hidden' }) +
      I('tsre-h-rb', 30, 220, hd('ランブック：決済のバーンレート') + li('1. デプロイ履歴を確認：まず直前のリリースをロールバック') + li('2. 決済事業者の状況を確認') + li('3. 20 分で直らなければ決済チームへエスカレーション'), { w: 470, cls: 'card gray hidden' }) +
      I('tsre-h-care', 30, 40, hd('人を大切にする') + li('大変な夜のあとはオンコール手当か代休') + li('ヒーロー文化にしない：疲れたら交代する') + li('うるさいアラートは次のスプリントで直す'), { w: 470, cls: 'card green hidden' }) +
      I('tsre-h-jp', 30, 230, hd('日本') + li('夜間対応（yakan taiou）：夜間の対応') + li('待機や夜間の仕事への支払いは法律と契約によって決まる：就業規則と公的な情報を確認'), { w: 470, cls: 'card amber hidden' }) +
      I('tsre-h-side', 530, 100, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-h-moral', 10, 396, 510, '呼び出しは少なく、経路ははっきり、人は休めている'),
    steps: [
      { line: [0, 1], say: fmt('{0} 人のエンジニアが 1 週間交代なら、各自のオンコールは <b>{0} 週に 1 週</b>です。', H_PEOPLE), run: function (a) {
        side(a, 'tsre-h-side', 'ローテーション', ['人が少なすぎると、オンコールの週が多すぎます。', '1 ローテーション 6〜8 人がよくある規模です。']);
        H_R.forEach(function (r, k) { tone(a, r, k === 0 ? 'blue' : 'gray'); });
        paint(a, H_ALL, H_R.join(' ') + ' tsre-h-rc tsre-h-side'); wires(a, H_W, '');
      }, wait: 3600 },
      { line: [2], say: '<b>プライマリ</b>が呼び出しに応答し、<b>セカンダリ</b>はプライマリが応答できないときの控えです。', run: function (a) {
        side(a, 'tsre-h-side', 'ふたつの役割', ['セカンダリは翌週のプライマリであることが多いです。', '誰もひとりにはなりません。']);
        H_R.forEach(function (r, k) { tone(a, r, k === 0 ? 'blue' : k === 1 ? 'purple' : 'gray'); });
        paint(a, H_ALL, H_R.join(' ') + ' tsre-h-rc tsre-h-pr tsre-h-side'); wires(a, H_W, '');
      }, wait: 3600 },
      { line: [4, 5], say: fmt('{0} 分以内に誰も応答しなければ、呼び出しは<b>エスカレーション</b>され、{1} 分後にはチームリーダーに届きます。', H_ESC[0][1], H_ESC_T), run: function (a) {
        side(a, 'tsre-h-side', 'エスカレーション', ['呼び出しツールが自動で行います。', '呼び出しが失われることはありません。']);
        paint(a, H_ALL, H_E.join(' ') + ' tsre-h-alert tsre-h-side'); wires(a, H_W, H_W.join(' '));
        a.send('tsre-h-alert', 'tsre-h-e0', '呼び出し'); a.later(700, function () { a.send('tsre-h-e0', 'tsre-h-e1', '5 分', 'bad'); });
        a.later(1400, function () { a.send('tsre-h-e1', 'tsre-h-e2', '15 分', 'bad'); });
      }, wait: 4200 },
      { line: [7, 8, 9], say: '3 つのタイムゾーンのチームが<b>フォロー・ザ・サン</b>で担当します。それぞれ日中の 8 時間を受け持つので、誰も夜に働きません。', run: function (a) {
        side(a, 'tsre-h-side', 'フォロー・ザ・サン', ['日本にはサマータイムがありません。ロンドンとニューヨークは夏に 1 時間ずれます。', '拠点間の良い引き継ぎが必要です。']);
        paint(a, H_ALL, H_S.join(' ') + ' tsre-h-sc tsre-h-sx tsre-h-side'); wires(a, H_W, '');
      }, wait: 4000 },
      { line: [11, 12, 13], say: fmt('よく使われる指針は 1 シフトあたり約 {0} 件です。5 週目は {1} 件：アラートとシステムを直すときです。', H_MAX, H_PG[4]), run: function (a) {
        side(a, 'tsre-h-side', '負荷', ['インシデントごとに修正と事後対応の時間が要ります。', '多すぎる → ポストモーテムが行われなくなります。']);
        paint(a, H_ALL, H_P.join(' ') + ' tsre-h-pc tsre-h-lim tsre-h-side'); wires(a, H_W, '');
        a.flash('tsre-h-p4');
      }, wait: 4000 },
      { line: [15, 16], say: '交代のたびに短い<b>引き継ぎ</b>を書きます：未解決の問題、うるさいアラート、これからのリスクのある変更。', run: function (a) {
        side(a, 'tsre-h-side', '引き継ぎ', ['5 分で何時間も節約できます。', '次の人は驚きではなく、文脈から始められます。']);
        paint(a, H_ALL, 'tsre-h-ho tsre-h-side'); wires(a, H_W, '');
      }, wait: 3600 },
      { line: [17], say: 'すべてのアラートに<b>ランブック</b>のリンクをつけます。最初の確認と安全な対応が書いてあるので、午前 3 時に疲れた人も推測せずに済みます。', run: function (a) {
        side(a, 'tsre-h-side', 'ランブック', ['最も安全な対応から：ロールバック。', 'インシデントのたびにランブックを更新します。']);
        paint(a, H_ALL, 'tsre-h-ho tsre-h-rb tsre-h-side'); wires(a, H_W, '');
      }, wait: 3800 },
      { line: [19, 20], say: '健全なオンコールとは、公正な手当か代休があり、ヒーローに頼らず、うるさいアラートがすぐ直されることです。', run: function (a) {
        side(a, 'tsre-h-side', '燃え尽きはリスク', ['疲れた人はインシデントでミスをします。', '呼び出し数だけでなく、人の状態も追います。']);
        paint(a, H_ALL, 'tsre-h-care tsre-h-side'); wires(a, H_W, '');
      }, wait: 3600 },
      { line: [21], say: '日本では夜間の対応を夜間対応と呼びます。待機時間への支払いは法律と契約によって決まるので、<b>公式の情報を確認してください</b>。', run: function (a) {
        side(a, 'tsre-h-side', '学習のための情報です', ['会社の就業規則を読みます。', '自分の場合は人事や労務の専門家に相談します。']);
        paint(a, H_ALL, 'tsre-h-care tsre-h-jp tsre-h-side tsre-h-moral'); wires(a, H_W, '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'golden-signals': {
      facts: [
        ['ゴールデンシグナル', 'レイテンシ、トラフィック、エラー、飽和度。Google の SRE 本で説明されている'],
        ['パーセンタイル', 'p99 = リクエストの 99% がその時間以内。平均が隠す遅い裾を示す'],
        ['暗黙的なエラー', '「成功」したのに誤った内容を返す、または遅すぎるリクエスト'],
        ['飽和度', '最も制約の厳しいリソースがどれだけ埋まっているか：接続、メモリ、キュー、CPU'],
        ['RED / USE', '関連する手法：サービスには Rate-Errors-Duration、リソースには Utilisation-Saturation-Errors']
      ],
      pitfalls: [
        '平均レイテンシだけを表示し、最も遅いユーザーが見えないままになる。',
        'ユーザーは問題ないのに CPU やメモリで呼び出す。',
        '多数のサーバーのパーセンタイルを平均する。まとめたデータから計算する。'
      ],
      uses: [
        'どのサービスチームも使う標準のダッシュボードレイアウト。',
        '新しいサービスの SLI を選ぶ。',
        'インシデントの最初の 1 分で「こちらの問題か、ネットワークか？」に答える。'
      ],
      interview: [
        { q: 'なぜレイテンシに平均ではなくパーセンタイルを使うのですか？', a: '遅いリクエストが少しあるだけで平均は上がり、それでもどれほど遅いかは隠れます。p95 や p99 は最も遅いユーザーの実際の体験を示します。' },
        { q: '監視における症状と原因の違いは何ですか？', a: '症状はエラーや遅さなどユーザーが感じるもの、原因はディスクが満杯などその理由です。症状で呼び出し、原因でデバッグします。' }
      ]
    },
    'burn-rate-alerts': {
      facts: [
        ['バーンレート', 'エラー率 ÷ (1 − SLO)。1× なら予算を SLO の期間内にちょうど使い切る'],
        ['使った予算', 'バーンレート × 時間 ÷ 期間の時間。14.4 × 1 ÷ 720 = 2%'],
        ['マルチウィンドウ', '各ルールに長いウィンドウ（重要である）と短いウィンドウ（まだ続いている）が必要'],
        ['呼び出しとチケット', '速い消費はすぐ人を呼び、ゆっくりした消費は勤務時間内のチケットにする'],
        ['良い呼び出し', '緊急で、ユーザーに影響し、対応できる']
      ],
      pitfalls: [
        'ユーザーが感じる症状ではなく、CPU のような原因で呼び出す。',
        '長いウィンドウだけを使い、修正後も長くアラートが鳴り続ける。',
        '「念のため」すべてのアラートを残し、やがて全部無視される。'
      ],
      uses: [
        '何十ものしきい値アラートを、サービスごとの少数の SLO アラートに置き換える。',
        'アラートの質を測る：週あたりの呼び出し数と、実際に影響があった割合。',
        'SLO の定義から監視ツールにアラートルールを設定する。'
      ],
      interview: [
        { q: '30 日の SLO でバーンレート 14.4 とはどういう意味ですか？', a: '予算が計画の 14.4 倍の速さで使われています。1 時間で月の予算の 2% を使い、このままなら約 50 時間でなくなります。' },
        { q: 'なぜ長いウィンドウと短いウィンドウを組み合わせるのですか？', a: '長いウィンドウで問題が重要な大きさだと示し、短いウィンドウでまだ続いていると示します。だからアラートはすばやく鳴り、修正後すぐに解除されます。' }
      ]
    },
    'toil': {
      facts: [
        ['トイル', '手作業で、繰り返しで、自動化でき、その場しのぎで、長く残る価値がなく、サービスとともに増える作業'],
        ['オーバーヘッド', '会議、計画、研修：必要だがトイルではない'],
        ['50% の上限', 'トイルは SRE チームの時間の約半分までにすべきという指針'],
        ['回収期間', '自動化にかかる時間 ÷ 週に節約できる時間'],
        ['根本の修正', 'バグなど作業が生まれる理由をなくすほうが、スクリプト化より良い']
      ],
      pitfalls: [
        'そもそも存在すべきでない作業を自動化する。',
        '数週間測らずに、トイルを推測で済ませる。',
        '誰も保守しない自動化を作り、それが新しいトイルになる。'
      ],
      uses: [
        '作業ごとの数字を使った四半期ごとのトイルレビュー。',
        '次のスプリントの信頼性作業を回収期間で選ぶ。',
        'エンジニアリングの時間が必要だと管理職に説明する。'
      ],
      interview: [
        { q: 'オンコールの呼び出しに応えるのはトイルですか？', a: '一部はそうです。同じアラートに毎回同じ手作業で対応するのはトイルですが、新しい調査には判断が必要です。繰り返す呼び出しは修正か自動化につなげます。' },
        { q: '何から自動化するかはどう決めますか？', a: '作業ごとの時間を測り、作るコストを見積もり、回収期間の短いものから始めます。根本原因の修正で作業そのものがなくならないかも確認します。' }
      ]
    },
    'on-call': {
      facts: [
        ['プライマリ / セカンダリ', 'プライマリが呼び出しに応答し、セカンダリが支える'],
        ['エスカレーションポリシー', '時間内に誰も応答しないとき、次に誰を呼ぶか'],
        ['フォロー・ザ・サン', '異なるタイムゾーンのチームが、それぞれ自分の日中を担当する'],
        ['負荷の指針', 'Google の SRE 本は、12 時間のシフトあたりインシデントは多くて約 2 件を勧めている'],
        ['ランブック', 'アラートに対する最初の確認と安全な対応の手順']
      ],
      pitfalls: [
        '人が少なすぎて、隔週でオンコールになるローテーション。',
        'ランブックのないアラートで、毎晩ゼロから始める。',
        'システムを直さず、眠らないヒーローをほめる。'
      ],
      uses: [
        '新しいチームのローテーションを設計する。',
        '呼び出しツールにエスカレーションを設定する。',
        '毎月オンコールの負荷を振り返り、最もうるさいアラートを直す。'
      ],
      interview: [
        { q: 'オンコールで 1 シフトに 7 件のインシデントがあります。どうしますか？', a: 'システムの問題として扱います。うるさいアラートを消し、繰り返す原因の上位を直し、必要なら担当チームから人を加え、事後対応の時間を守ります。' },
        { q: '良いオンコールの引き継ぎとは？', a: '未解決の問題、うるさいアラート、これからのリスクのある変更を書いた短いメモです。次の人は文脈を持って始められます。' }
      ]
    }
  });
})();
