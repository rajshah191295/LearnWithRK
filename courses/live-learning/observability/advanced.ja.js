/* Observability track: Advanced lessons (level 'adv'): SLO burn-rate alerts, cardinality and cost, trace sampling.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls view(a, k), which paints the full end state of step k, so a jump lands on the same picture
 * as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with obv- (CSS: core.css + advanced.css).
 * People, companies and figures are fictional examples; prices are example prices, not a real price list. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var usd = function (v) { var p = v.toFixed(2).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return '$' + (p[1] === '00' && v >= 100 ? p[0] : p.join('.')); };
  var moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'obv-note hidden' }); };
  var note = function (a, id, t, html) { tone(a, id, t); a.text(id + 't', html); };
  var painter = function (all) {
    return function (a, on) {
      var show = [], hide = [];
      all.forEach(function (id) { (on.indexOf(id) >= 0 ? show : hide).push(id); });
      if (hide.length) a.hide(hide);
      if (show.length) a.show(show);
    };
  };
  var build = function (SAY, view) {
    return SAY.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { view(a, k); } };
    });
  };
  var cell = function (w, html, cls, id) { return '<span class="obv-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>'; };
  var S = [];

  /* ======================= 9. SLO burn-rate alerts ======================= */
  var B_SLO = 0.999, B_BUDGET = 1 - B_SLO;
  var B_MIN = Math.round(30 * 24 * 60 * B_BUDGET * 10) / 10;
  var bBurn = function (er) { return er / B_BUDGET; };
  var bHours = function (er) { return 30 * 24 / bBurn(er); };
  /* burn, long window, short window, action, share of budget used when the rule fires */
  var B_RULES = [[14.4, '1h', '5m', 'page', 0.02, 1], [6, '6h', '30m', 'page', 0.05, 6], [1, '3d', '6h', 'ticket', 0.10, 72]];
  var bAct = function (er) { var b = bBurn(er); for (var i = 0; i < B_RULES.length; i++) if (b >= B_RULES[i][0]) return B_RULES[i][3]; return 'none'; };
  var B_CASES = [[0.018, 'red'], [0.002, 'amber']];
  if (B_MIN !== 43.2 || Math.round(bBurn(0.018) * 10) / 10 !== 18 || Math.round(bHours(0.018)) !== 40 || Math.round(bHours(0.002)) !== 360 ||
    bAct(0.018) !== 'page' || bAct(0.002) !== 'ticket' ||
    B_RULES.some(function (r) { return Math.abs(r[0] * r[5] / 720 - r[4]) > 1e-9; })) throw new Error('obv-burn-rate: data');
  var B_X0 = 380, B_X1 = 760, B_Y0 = 76, B_Y1 = 226;
  var bEnd = function (b) { return Math.round(B_X0 + (B_X1 - B_X0) * Math.min(30 / b, 30) / 30); };
  var B_LINES = [[1, 'gray'], [2, 'amber'], [18, 'red']];
  var bL = ids('obv-b-l', 3), bG = ids('obv-b-g', 3), bR = ids('obv-b-r', 3), bE = ids('obv-b-e', 2);
  var bPaint = painter(['obv-b-slo', 'obv-b-bud', 'obv-b-ch', 'obv-b-ax', 'obv-b-ay', 'obv-b-x0', 'obv-b-x1', 'obv-b-x2'].concat(bL, bG, ['obv-b-th'], bR, bE, ['obv-b-n', 'obv-b-moral']));
  var bView = function (a, k) {
    var on = ['obv-b-slo'];
    if (k >= 1) on.push('obv-b-bud');
    if (k >= 2) on.push('obv-b-ch', 'obv-b-ax', 'obv-b-ay', 'obv-b-x0', 'obv-b-x1', 'obv-b-x2');
    B_LINES.forEach(function (l, i) { if (k >= i + 2) on.push('obv-b-l' + i, 'obv-b-g' + i); });
    if (k >= 5) on = on.concat(['obv-b-th'], bR);
    if (k >= 6) on = on.concat(bE);
    if (k >= 1 && k <= 4) on.push('obv-b-n');
    if (k >= 8) on.push('obv-b-moral');
    bPaint(a, on);
    a.draw(['obv-b-ax', 'obv-b-ay'].concat(bL));
    a.css('obv-b-budb', 'width', '100%');
    B_RULES.forEach(function (r, i) { tone(a, 'obv-b-r' + i, k === 6 && i === 0 ? 'red' : k === 6 && i === 2 ? 'amber' : ''); });
    a.rm(ids('obv-b-r', 3).map(function (id) { return id + 's'; }), 'obv-hl');
    if (k >= 7) a.add(ids('obv-b-r', 3).map(function (id) { return id + 's'; }), 'obv-hl');
    if (k === 1) note(a, 'obv-b-n', 'blue', 'エラーバジェット = 1 − 0.999 = <b>0.1%</b>：1,000 件に 1 件まで失敗できます。時間にすると <b>' + B_MIN + ' 分</b>、つまり 30 日間で完全に止まってよい時間です。');
    if (k === 2) note(a, 'obv-b-n', 'gray', '<b>バーンレート</b> = エラー率 ÷ バジェット。バーンレート <b>1</b> なら、バジェットはちょうど 30 日でなくなります。');
    if (k === 3) note(a, 'obv-b-n', 'amber', 'エラー率 <b>0.2%</b> → バーンレート <b>2</b>：バジェットは 15 日（' + Math.round(bHours(0.002)) + ' 時間）でなくなります。問題ではありますが、深夜 3 時に人を起こすほどではありません。');
    if (k === 4) note(a, 'obv-b-n', 'red', 'エラー率 <b>1.8%</b> → バーンレート <b>18</b>：バジェットは <b>' + Math.round(bHours(0.018)) + ' 時間</b>でなくなります。今すぐ誰かが動く必要があります。');
  };
  S.push({
    level: 'adv', id: 'obv-burn-rate', title: 'SLO とバーンレートアラート', pillar: 'アラート', file: 'burn_rate.py',
    tag: '小さな揺れのたびではなく、<b>エラーバジェット</b>を使う速さでアラートを出します。<b>バーンレート</b>アラートは本当に危ないときだけ呼び出し、それ以外は静かです。',
    code: [
      'SLO = 0.999                      # checkout, 30-day window',
      'budget = 1 - SLO                 # 1 in 1,000 requests may fail',
      'print(round(30 * 24 * 60 * budget, 1))  # 43.2 minutes',
      'def burn(error_rate):            # 1.0 = budget lasts 30 days',
      '    return error_rate / budget',
      'def hours_left(error_rate):',
      '    return 30 * 24 / burn(error_rate)',
      'RULES = [  # burn rate, long window, action, budget used',
      '  (14.4, "1h", "page", 0.02),',
      '  (6, "6h", "page", 0.05),',
      '  (1, "3d", "ticket", 0.10)]',
      'for rate in (0.018, 0.002):',
      '    b = burn(rate)',
      '    act = next((r[2] for r in RULES if b >= r[0]), "none")',
      '    print(rate, round(b, 1), round(hours_left(rate)), act)',
      '# 0.018 18.0 40 page  |  0.002 2.0 360 ticket'
    ].join('\n'),
    html: svg(
      wire('obv-b-ay', 'M ' + B_X0 + ' ' + (B_Y0 - 6) + ' L ' + B_X0 + ' ' + B_Y1, { cls: 'obv-axisl', marker: 'none' }) +
      wire('obv-b-ax', 'M ' + B_X0 + ' ' + B_Y1 + ' L ' + (B_X1 + 6) + ' ' + B_Y1, { cls: 'obv-axisl', marker: 'none' }) +
      B_LINES.map(function (l, i) { return wire('obv-b-l' + i, 'M ' + B_X0 + ' ' + B_Y0 + ' L ' + bEnd(l[0]) + ' ' + B_Y1, { cls: 'obv-ln ' + l[1], marker: 'none' }); }).join('')) +
      I('obv-b-slo', 20, 50, '<div class="hd">SLO · checkout</div><div class="obv-s">直近 30 日間で、リクエストの <b>99.9%</b> が成功すること。</div>', { w: 310, cls: 'card blue obv-tile hidden' }) +
      I('obv-b-bud', 20, 132, '<div class="hd">エラーバジェット · 0.1%</div><div class="obv-track"><i id="obv-b-budb"></i></div><div class="obv-s">' + B_MIN + ' 分の完全停止、または 1,000 件に 1 件の失敗</div>', { w: 310, cls: 'card green obv-tile hidden' }) +
      I('obv-b-ch', 360, 46, '<span class="region-l">残りバジェット · 30 日</span>', { w: 420, h: 196, cls: 'region hidden' }) +
      I('obv-b-x0', B_X0 - 14, B_Y1 + 4, '0 日目', { cls: 'obv-cap hidden' }) +
      I('obv-b-x1', (B_X0 + B_X1) / 2 - 18, B_Y1 + 4, '15 日目', { cls: 'obv-cap hidden' }) +
      I('obv-b-x2', B_X1 - 30, B_Y1 + 4, '30 日目', { cls: 'obv-cap hidden' }) +
      B_LINES.map(function (l, i) { return I('obv-b-g' + i, 540 + i * 80, 52, 'バーン ' + l[0], { cls: 'obv-lv ' + l[1] + ' hidden' }); }).join('') +
      I('obv-b-th', 20, 252, cell(70, 'バーン ≥') + cell(66, '長い') + cell(66, '短い') + cell(70, 'アクション') + cell(96, 'バジェット消費', 'r'), { w: 470, h: 22, cls: 'obv-row obv-head hidden' }) +
      B_RULES.map(function (r, i) {
        return I('obv-b-r' + i, 20, 276 + i * 30, cell(70, String(r[0])) + cell(66, r[1]) + cell(66, r[2], '', 'obv-b-r' + i + 's') + cell(70, r[3]) + cell(96, Math.round(r[4] * 100) + '%', 'r'), { w: 470, h: 26, cls: 'obv-row hidden' });
      }).join('') +
      B_CASES.map(function (c, i) {
        var er = c[0];
        return I('obv-b-e' + i, 510, 252 + i * 68, '<div class="obv-f"><i>エラー ' + (er * 100).toFixed(1) + '%</i><b>バーン ' + Math.round(bBurn(er)) + '</b></div><div class="obv-f"><i>' + comma(bHours(er)) + ' 時間分のバジェットが残り</i><b>' + bAct(er) + '</b></div>', { w: 270, cls: 'card obv-tight ' + c[1] + ' hidden' });
      }).join('') +
      noteBox('obv-b-n', 20, 252, 330) +
      moral('obv-b-moral', '速い消費はページ、遅い消費はチケット、小さな揺れは無視'),
    steps: build([
      [[0], 'まず <b>SLO</b> を決めます。ユーザーが気にすることへの目標です。ここでは、30 日間で checkout リクエストの 99.9% が成功すること。'],
      [[1, 2], '残りの 0.1% が<b>エラーバジェット</b>、つまり許される失敗です。予想外の障害ではなく、リリースや実験に使いましょう。'],
      [[3, 4], 'アラートで問うべきは、それをどれだけ<b>速く</b>使っているかです。その速さが<b>バーンレート</b>です。'],
      [[5, 6], 'エラーが少し増えただけなら、バジェットはゆっくり減ります。チケットで十分で、夜中の電話は不要です。'],
      [[5, 6], '大きく増えると、数時間でなくなります。これこそ人を起こすべき場面です。'],
      [[7, 8, 9, 10], 'そこでルールをいくつか置きます。「バーンレートが一定時間 X を超えたら動く」という形です。これはよく使われる初期値です。', 4200],
      [[11, 12, 13, 14, 15], '2 つのケースを確かめます。エラー 1.8% はオンコールを呼び出し、0.2% は業務時間内のチケットになります。'],
      [[7, 8], '各ルールは<b>短いウィンドウ</b>（長い方の約 1/12）も確認します。そのため、修正後もう 1 時間鳴り続けることなく、すぐに止まります。', 4400],
      [[0, 11], 'バジェットに結びついたアラートは、まれで、緊急で、いつもユーザーに関わるものです。']
    ], bView)
  });

  /* ======================= 10. Cardinality and cost ======================= */
  var K_LAB = [['route', 12, 'blue'], ['status', 5, 'blue'], ['region', 3, 'blue'], ['pod', 40, 'amber'], ['user_id', 50000, 'red']];
  var K_PRICE = 3.00;   /* example $ per 1,000 active series per month */
  var kSeries = function (n) { var p = 1; for (var i = 0; i < n; i++) p *= K_LAB[i][1]; return p; };
  var kCost = function (s) { return s * K_PRICE / 1000; };
  if (kSeries(3) !== 180 || kSeries(4) !== 7200 || kSeries(5) !== 360000000 || kCost(180) !== 0.54 || kCost(7200) !== 21.6 || kCost(360000000) !== 1080000) throw new Error('obv-cardinality: data');
  var K_N = [0, 1, 2, 3, 4, 5, 3, 3, 3];   /* labels used at each step */
  var kGr = ids('obv-k-g', 3), kL = ids('obv-k-c', 5);
  var kPaint = painter(['obv-k-name'].concat(kGr, ['obv-k-f', 'obv-k-cost', 'obv-k-fix', 'obv-k-n', 'obv-k-moral']));
  var kFormula = function (n) {
    if (!n) return '系列数 = <b>1</b>';
    return '系列数 = ' + range(n).map(function (i) { return comma(K_LAB[i][1]); }).join(' × ') + ' = <b>' + comma(kSeries(n)) + '</b>';
  };
  var kView = function (a, k) {
    var n = K_N[k];
    var on = ['obv-k-name', 'obv-k-f'];
    if (k >= 1) on.push('obv-k-g0');
    if (n >= 3) on.push('obv-k-g1', 'obv-k-g2');
    if (n >= 3) on.push('obv-k-cost');
    if (k >= 6 && k <= 7) on.push('obv-k-fix');
    if (k === 7) on.push('obv-k-n');
    if (k >= 8) on.push('obv-k-moral');
    kPaint(a, on);
    K_LAB.forEach(function (l, i) {
      if (i < n) a.show('obv-k-c' + i); else a.hide('obv-k-c' + i);
      a.rm('obv-k-c' + i, 'obv-strike');
    });
    a.rm(kGr, 'r1 all obv-stack');
    if (n >= 1) a.add('obv-k-g0', n === 1 ? 'r1' : 'all');
    if (n >= 3) a.add(['obv-k-g1', 'obv-k-g2'], 'all');
    if (n >= 4) a.add(kGr, 'obv-stack');
    tone(a, kGr, n >= 5 ? 'red' : n >= 4 ? 'amber' : 'green');
    a.text('obv-k-f', kFormula(n));
    tone(a, 'obv-k-f', n >= 5 ? 'red' : n >= 4 ? 'amber' : 'green');
    a.text('obv-k-costt', '例のコスト：<b>' + usd(kCost(kSeries(Math.max(n, 3)))) + '</b>／月');
    tone(a, 'obv-k-cost', n >= 5 ? 'red' : n >= 4 ? 'amber' : 'green');
    if (k === 7) note(a, 'obv-k-n', 'amber', '<b>チャーン</b>：Pod 名のようなラベルはデプロイのたびに変わります。古い系列が止まり新しい系列が始まるので、しばらくは両方の料金を払います。1 日 10 回デプロイすれば、Pod が少なくても系列は何倍にもなります。');
  };
  S.push({
    level: 'adv', id: 'obv-cardinality', title: 'ラベル、カーディナリティ、コスト', pillar: 'スケール', file: 'cardinality.py',
    tag: 'ラベル値の組み合わせごとに、別々の時系列になります。ラベルは<b>掛け算</b>で増えるので、<b>user_id</b> のような不用意なラベル 1 つでコストが爆発します。',
    code: [
      'from math import prod',
      'LABELS = {"route": 12, "status": 5, "region": 3}  # distinct values',
      'PRICE = 3.00  # example $ per 1,000 series per month',
      'def series(labels):',
      '    return prod(labels.values())',
      'def cost(labels):',
      '    return series(labels) * PRICE / 1000',
      'print(series(LABELS), cost(LABELS))  # 180 0.54',
      'LABELS["pod"] = 40',
      'print(series(LABELS), cost(LABELS))  # 7200 21.6',
      'LABELS["user_id"] = 50_000',
      'print(series(LABELS), cost(LABELS))  # 360000000 1080000.0',
      'for bad in ("user_id", "pod"):',
      '    del LABELS[bad]  # keep these ids in traces and logs',
      'print(series(LABELS))  # 180'
    ].join('\n'),
    html:
      I('obv-k-name', 20, 50, '<span class="obv-lbls">http_requests_total{' + K_LAB.map(function (l, i) {
        return '<span id="obv-k-c' + i + '" class="chip ' + l[2] + ' hidden">' + l[0] + ' <small>×' + comma(l[1]) + '</small></span>';
      }).join('') + '}</span>', { w: 760, cls: 'card obv-tight hidden' }) +
      kGr.map(function (id, g) {
        return I(id, 20 + g * 230, 112, range(60).map(function () { return '<i></i>'; }).join(''), { cls: 'obv-grid green hidden' });
      }).join('') +
      I('obv-k-f', 20, 218, '', { cls: 'obv-big green hidden' }) +
      I('obv-k-cost', 20, 256, '<span id="obv-k-costt"></span>', { w: 420, cls: 'obv-note green hidden' }) +
      I('obv-k-fix', 470, 252, '<div class="hd">メトリクスから外したもの</div><div class="obv-s"><b>user_id</b> と <b>pod</b> は、トレースとログの属性として持ちます。そこでは各レコードが 1 回だけ保存されます。</div>', { w: 310, cls: 'card green obv-tile hidden' }) +
      noteBox('obv-k-n', 20, 312, 440) +
      moral('obv-k-moral', 'メトリクスには上限のあるラベル、上限のない ID はトレースとログへ'),
    steps: build([
      [[0, 3, 4], 'ラベルのないメトリクスは 1 本の<b>時系列</b>です。グラフでは 1 本の線、数字の 1 行です。'],
      [[1], '12 種類の値を持つ <b>route</b> ラベルを足すと、ルートごとに 1 本で 12 系列です。'],
      [[1], '5 種類の <b>status</b> を足すと 12 × 5 = 60 系列。ラベルは足し算ではなく掛け算です。'],
      [[1, 2, 5, 6, 7], '<b>region</b> を足すと 180 系列。1,000 系列あたり月 $3 という例の価格なら 54 セントです。問題ありません。', 4000],
      [[8, 9], 'Pod 40 個分の <b>pod</b> を足すと 7,200 系列、$21.60。重くなってきました。しかも Pod はデプロイのたびに変わります。'],
      [[10, 11], 'ユーザー 50,000 人分の <b>user_id</b> を足すと 3 億 6,000 万系列、月 100 万ドル超。その前にシステムが倒れなければ、の話です。', 4400],
      [[12, 13, 14], '対策：上限のないラベルをメトリクスから外します。ユーザー ID はトレースとログに置き、各イベントを 1 回だけ保存します。', 4000],
      [[8], '<b>チャーン</b>にも注意：短命なラベル値は、新しい系列を作り続けます。', 4200],
      [[1, 14], 'ラベルを足す前に掛け算を。答えが怖ければ、トレースに入れましょう。']
    ], kView)
  });

  /* ======================= 11. Trace sampling ======================= */
  var D_TOTAL = 10000, D_ERR = 100, D_SLOW = 200, D_HEAD = 0.10, D_REST_P = 0.05;
  var D_REST = D_TOTAL - D_ERR - D_SLOW;
  var D_TAIL = D_ERR + D_SLOW + D_REST * D_REST_P;
  var D_DOT = 50;
  var D_E = [37, 141], D_S = [14, 66, 120, 173];
  var D_HKEEP = range(20).map(function (i) { return (i * 53 + 17) % 200; });   /* 20 of 200 dots = 10%, spread out */
  var dKind = function (i) { return D_E.indexOf(i) >= 0 ? 'e' : D_S.indexOf(i) >= 0 ? 's' : ''; };
  var D_REST_IDX = range(200).filter(function (i) { return !dKind(i); });
  var D_TKEEP = [3, 28, 45, 79, 96, 104, 131, 158, 167, 190];   /* 5% of the normal dots */
  if (D_REST !== 9700 || Math.round(D_TAIL) !== 785 || (100 * D_TAIL / D_TOTAL).toFixed(2) !== '7.85' || D_E.length * D_DOT !== D_ERR || D_S.length * D_DOT !== D_SLOW ||
    D_E.concat(D_S).some(function (i) { return D_HKEEP.indexOf(i) >= 0 || D_TKEEP.indexOf(i) >= 0; }) || D_TKEEP.length !== Math.round(D_REST_IDX.length * D_REST_P) ||
    D_HKEEP.length !== 200 * D_HEAD) throw new Error('obv-sampling: data');
  var dPaint = painter(['obv-d-lab', 'obv-d-grid', 'obv-d-leg', 'obv-d-col', 'obv-d-pl0', 'obv-d-pl1', 'obv-d-pl2', 'obv-d-th', 'obv-d-t0', 'obv-d-t1', 'obv-d-n', 'obv-d-moral']);
  var dView = function (a, k) {
    var on = ['obv-d-lab', 'obv-d-grid'];
    if (k >= 1) on.push('obv-d-leg');
    if (k >= 4) on.push('obv-d-col');
    if (k >= 5) on.push('obv-d-pl0', 'obv-d-pl1', 'obv-d-pl2');
    if (k >= 6) on.push('obv-d-th', 'obv-d-t0', 'obv-d-t1');
    if (k >= 2 && k <= 7 && k !== 6) on.push('obv-d-n');
    if (k >= 8) on.push('obv-d-moral');
    dPaint(a, on);
    a.rm('obv-d-grid', 'mark head tail');
    if (k >= 1) a.add('obv-d-grid', 'mark');
    if (k === 2 || k === 3) a.add('obv-d-grid', 'head');
    if (k >= 5) a.add('obv-d-grid', 'tail');
    a.text('obv-d-lab', k === 2 || k === 3 ? '<b>ヘッド</b>サンプリング · 最初のスパンで 10% を選んで残す' : k >= 5 ? '<b>テール</b>サンプリング · トレース終了後に判断' : comma(D_TOTAL) + ' トレース／分 · 点 1 つ = ' + D_DOT + ' トレース');
    if (k === 2) note(a, 'obv-d-n', 'amber', 'ヘッドサンプリングは最初のスパンで決めます。リクエストの結果は誰にもまだ分かりません。<b>' + comma(D_TOTAL * D_HEAD) + '</b> 件のトレースを残しますが、そのうちエラーはおよそ <b>' + Math.round(D_ERR * D_HEAD) + ' 件</b>、遅いものは <b>' + Math.round(D_SLOW * D_HEAD) + ' 件</b>だけです。');
    if (k === 3) note(a, 'obv-d-n', 'blue', 'ヘッドサンプリングは安く簡単です。判断は traceparent の <b>sampled</b> フラグで伝わるので、どのサービスも同じトレースを残すか捨てるかで一致します。');
    if (k === 4) note(a, 'obv-d-n', 'purple', 'テールサンプリングは Collector で全スパンをバッファし、トレースが完了するまで（ここでは <b>decision_wait: 10s</b>）待ってから判断します。');
    if (k === 5) note(a, 'obv-d-n', 'green', 'ポリシー：エラーは<b>すべて</b>、2 秒より遅いトレースも<b>すべて</b>、残りは 5% を残します。');
    if (k === 7) note(a, 'obv-d-n', 'red', '代償：待つ間 Collector は全スパンをメモリに持ち、1 つのトレースのスパンはすべて<b>同じ</b> Collector に届く必要があります。トレース ID でルーティングしましょう。');
  };
  S.push({
    level: 'adv', id: 'obv-sampling', title: 'トレースのサンプリング', pillar: 'スケール', file: 'sampling.py',
    tag: 'すべてのトレースを保存すると高くつきます。<b>ヘッドサンプリング</b>は安いが結果を見ずに決め、<b>テールサンプリング</b>はトレース終了後に判断して大事なものを残します。',
    code: [
      '# 10,000 traces in one minute · decide what to keep',
      'TOTAL, ERRORS, SLOW = 10_000, 100, 200',
      'rest = TOTAL - ERRORS - SLOW    # 9,700 normal traces',
      'head = 0.10                     # keep 10%, chosen at the start',
      'print(TOTAL * head, ERRORS * head, SLOW * head)  # 1000.0 10.0 20.0',
      'POLICIES = [("status_code", "ERROR", 1.0),   # every error',
      '            ("latency", "> 2000 ms", 1.0),   # every slow trace',
      '            ("probabilistic", "rest", 0.05)]  # 5% of the others',
      'kept = ERRORS * 1.0 + SLOW * 1.0 + rest * 0.05',
      'print(round(kept), round(100 * kept / TOTAL, 2))  # 785 7.85'
    ].join('\n'),
    html:
      I('obv-d-lab', 20, 50, '', { cls: 'obv-cap hidden' }) +
      I('obv-d-grid', 20, 76, range(200).map(function (i) {
        var c = dKind(i);
        if (D_HKEEP.indexOf(i) >= 0) c += ' h';
        if (c.indexOf('e') >= 0 || c.indexOf('s') >= 0 || D_TKEEP.indexOf(i) >= 0) c += ' t';
        return '<i class="' + c.trim() + '"></i>';
      }).join(''), { cls: 'obv-smp hidden' }) +
      I('obv-d-leg', 20, 244, '<span class="obv-lv red">エラー</span> <span class="obv-lv amber">遅い &gt; 2 s</span> <span class="obv-lv gray">通常</span>', { cls: 'obv-cap hidden' }) +
      I('obv-d-col', 380, 50, '<div class="hd">Collector · tail_sampling</div><div class="obv-s">decision_wait: 10s · 各トレースを終わるまでバッファ</div>', { w: 400, h: 150, cls: 'card purple hidden' }) +
      [['status_code = ERROR', 'すべて残す'], ['latency > 2000 ms', 'すべて残す'], ['その他すべて', '5% を残す']].map(function (p, i) {
        return I('obv-d-pl' + i, 394, 104 + i * 30, cell(220, p[0]) + cell(130, p[1], 'r'), { w: 372, h: 26, cls: 'obv-row green hidden' });
      }).join('') +
      I('obv-d-th', 380, 212, cell(80, '') + cell(90, '残した数', 'r') + cell(90, 'エラー', 'r') + cell(90, '遅い', 'r'), { w: 400, h: 22, cls: 'obv-row obv-head hidden' }) +
      I('obv-d-t0', 380, 236, cell(80, '<b>ヘッド</b>') + cell(90, comma(D_TOTAL * D_HEAD), 'r') + cell(90, '~' + Math.round(D_ERR * D_HEAD), 'r') + cell(90, '~' + Math.round(D_SLOW * D_HEAD), 'r'), { w: 400, h: 26, cls: 'obv-row amber hidden' }) +
      I('obv-d-t1', 380, 266, cell(80, '<b>テール</b>') + cell(90, comma(D_TAIL), 'r') + cell(90, String(D_ERR), 'r') + cell(90, String(D_SLOW), 'r'), { w: 400, h: 26, cls: 'obv-row green hidden' }) +
      noteBox('obv-d-n', 20, 306, 760) +
      moral('obv-d-moral', '面白いトレースはすべて、退屈なものは一部だけ残す'),
    steps: build([
      [[0, 1], '忙しいサービスは<b>1 分に 10,000 トレース</b>を生みます。ほとんどは速くて正常です。全部保存すると多額の費用がかかります。'],
      [[1, 2], 'そのうち <b>100</b> 件にエラーがあり、<b>200</b> 件が遅いものでした。障害対応で見たいのはこれらです。'],
      [[3, 4], '<b>ヘッドサンプリング</b>は、リクエスト開始時に決めた一定割合を残します。退屈なトレースは多く、面白いトレースは少ししか残りません。', 4000],
      [[3], '長所：オーバーヘッドがほぼなく、すべてのサービスが同じ判断をします。'],
      [[5], '<b>テールサンプリング</b>はトレース全体が届くまで待つので、失敗したか遅かったかが分かります。'],
      [[5, 6, 7], '何を残すかはルールで決めます。エラーはすべて、遅いトレースもすべて、通常のものは基準用に少しだけ。'],
      [[8, 9], '結果：残すトレースは少なく（' + comma(D_TAIL) + ' 件、1,000 件ではなく）、それでもエラーと遅いトレースは<b>すべて</b>残ります。', 4000],
      [[5], 'テールサンプリングにはメモリと慎重なルーティングが要ります。多くのチームは両方使います。軽いヘッドサンプリングの後にテールサンプリングです。', 4200],
      [[8, 9], '運ではなく、トレースの中身で選びましょう。']
    ], dView)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'obv-burn-rate': {
      facts: [['SLI', 'サービスレベル指標：測った比率。例：良いリクエスト ÷ 全リクエスト'],
        ['SLO', 'サービスレベル目標：ある期間での SLI の目標。例：30 日で 99.9%'],
        ['エラーバジェット', '1 − SLO：許される失敗。30 日の 0.1% ≈ 43.2 分'],
        ['バーンレート', 'エラー率 ÷ エラーバジェット。1 ならバジェットはちょうど期間内でなくなる'],
        ['マルチウィンドウアラート', '長いウィンドウと短いウィンドウの両方がバーンレートを超えたときだけ発報する']],
      pitfalls: ['「エラー率 > 1% が 5 分続いたら」のような単一しきい値でページすること。短いスパイクにはうるさく、ゆっくりした悪化には遅れます。',
        'SLO を 100% にすること。バジェットがゼロなので、どの変更もリスクになり、どんな揺れもページになります。',
        'SLI をサーバー側だけで測り、サーバーに届かない失敗（DNS、CDN、クライアント）を見落とすこと。'],
      uses: ['ユーザーが本当に影響を受けているときだけ、オンコールを呼び出す。',
        'リリース判断：バジェットを使い切ったら、ローンチを減らして信頼性を直す。'],
      interview: [{ q: 'なぜエラー率ではなくバーンレートでアラートを出すのですか？', a: 'バーンレートはアラートを SLO と時間に結びつけます。短い揺れはバジェットのごく一部しか使わないので無視され、SLO を脅かす持続的または大きな上昇はすぐにページされます。長いウィンドウと短いウィンドウを組み合わせると、精度と素早い解除の両方が得られます。' }]
    },
    'obv-cardinality': {
      facts: [['カーディナリティ', 'ラベル値の組み合わせの数、つまり異なる時系列の数'],
        ['アクティブ系列', '最近データを受け取った系列。多くのメトリクス基盤はこれで課金や上限を決める'],
        ['上限のないラベル', '値が限りなく増えるラベル：ユーザー ID、リクエスト ID、メール、完全な URL'],
        ['チャーン', 'すぐに現れては消える系列。例：デプロイごとの Pod 名']],
      pitfalls: ['ユーザー ID、リクエスト ID、ID を含む生の URL をメトリクスのラベルに入れること。',
        'ヒストグラムはバケット数の分だけ、さらに系列を掛け算することを忘れること。',
        '請求額や基盤が壊れて初めて、カーディナリティの問題に気づくこと。'],
      uses: ['チームごとの系列数の上限を決め、新しいラベルをコードレビューで確認する。',
        '生のパスではなく、ルートのテンプレート（/orders/{id}）を使う。'],
      interview: [{ q: '同僚が customer_id をメトリクスのラベルにしたいと言っています。何と答えますか？', a: 'まず掛け算します。数万の顧客 × 既存のラベルで、数百万の系列と大きな請求になりえます。customer_id はトレースと構造化ログに置きましょう。顧客別のメトリクスが必要なら、上位顧客だけを集計するか、値が数種類のティアラベルにします。' }]
    },
    'obv-sampling': {
      facts: [['ヘッドサンプリング', 'トレースの開始時に残すか捨てるかを決め、その判断を下流へ渡す'],
        ['テールサンプリング', 'トレース完了後に、エラー、レイテンシ、属性をもとに判断する'],
        ['sampled フラグ', 'traceparent の最後のフィールド（01 = sampled）がヘッドの判断を運ぶ'],
        ['decision_wait', 'OTel の tail_sampling プロセッサが判断前にスパンをバッファする時間']],
      pitfalls: ['ヘッドサンプリングを 1% にして、障害時にエラートレースが 1 つもないと首をかしげること。',
        'トレース ID でルーティングせずに複数の Collector でテールサンプリングし、トレースがばらばらに届くこと。',
        'トレースからリクエスト数を数えるとき、サンプリングされたデータに重み付けが必要なことを忘れること。'],
      uses: ['失敗した checkout は 100% 残し、正常なものは数パーセントだけ保存する。',
        'ヘルスチェックやレディネスプローブのトレースを丸ごと捨てる。'],
      interview: [{ q: 'ヘッドサンプリングとテールサンプリングを比べてください。', a: 'ヘッドサンプリングは開始時に決めます。安く、簡単で、一貫していますが、結果は見えません。テールサンプリングはトレース終了後に決めるので、エラーと遅いトレースをすべて残せますが、スパンをバッファするメモリと、1 つのトレースの全スパンを同じ Collector に届けるルーティングが必要です。' }]
    }
  });
})();
