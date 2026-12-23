/* Generative Media track — real-world case lessons (builder B): product images for a shop,
 * a review-gated asset pipeline, and cost / speed / quality.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with a check that throws if it
 * drifts), and every step sets its end state explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. Logic never reads display text: rows carry short fixed keys.
 * CSS: realworld.css (every class and id prefixed gmd-b-; shared helpers come from advanced.css).
 * Prices, scores and rates are fictional and illustrative. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var PF = 'gmd-b-';
  var P = function (s) {
    return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (x) { return PF + x; }).join(' ');
  };
  var moral = function (id, y, text) { return I(P(id), 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var pids = function (p, n) { return range(n).map(function (k) { return PF + p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var usd = function (v, d) { return '$' + v.toFixed(d === undefined ? 2 : d); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var field = function (label, id, val) {
    return '<div class="field"><i>' + label + '</i><b id="' + P(id) + '">' + (val === undefined ? '–' : val) + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Case: product images for a shop ======================= */
  var PI_PROD = ['マグカップ', 'デスクランプ', 'トートバッグ', 'キャンドル', 'スニーカー', 'ティーポット'];
  /* per product, 4 candidates: [drift % of product pixels changed, brand score 0–1, artifact flag] */
  var PI_C = [
    [[0, 0.72, 0], [0, 0.81, 0], [1.8, 0.88, 0], [0, 0.55, 0]],
    [[0, 0.64, 0], [0, 0.70, 1], [0, 0.58, 0], [0.2, 0.66, 0]],
    [[2.4, 0.79, 0], [0, 0.61, 0], [0, 0.74, 0], [0, 0.49, 0]],
    [[0, 0.83, 0], [0, 0.77, 0], [0, 0.69, 1], [0.3, 0.62, 0]],
    [[3.1, 0.85, 0], [0, 0.52, 0], [0, 0.71, 1], [1.2, 0.66, 0]],
    [[0, 0.68, 0], [0, 0.75, 0], [0, 0.57, 0], [0, 0.79, 1]]
  ];
  var PI_DRIFT = 0.5, PI_MIN = 0.60, PI_PRICE = 0.04, PI_N = 4;
  /* first failing check per candidate: 1 drift, 2 score, 3 artifact, 0 pass */
  var PI_F = PI_C.map(function (row) {
    return row.map(function (c) { return c[0] > PI_DRIFT ? 1 : c[1] < PI_MIN ? 2 : c[2] ? 3 : 0; });
  });
  var PI_BEST = PI_C.map(function (row, i) {
    var b = -1;
    row.forEach(function (c, j) { if (!PI_F[i][j] && (b < 0 || c[1] > row[b][1])) b = j; });
    return b;
  });
  var piCount = function (k) { return sum(PI_F.map(function (r) { return r.filter(function (f) { return f === k; }).length; })); };
  var PI_NC = PI_PROD.length * PI_N, PI_COST = PI_NC * PI_PRICE;
  var PI_ACC = PI_BEST.filter(function (b) { return b >= 0; }).length;
  var PI_HUMAN = PI_BEST.indexOf(-1);
  if (piCount(1) !== 4 || piCount(2) !== 5 || piCount(3) !== 4 || piCount(0) !== 11 || PI_BEST.join() !== '1,3,2,0,-1,1' ||
    PI_ACC !== 5 || PI_HUMAN !== 4 || usd(PI_COST) !== '$0.96' || usd(PI_COST / PI_ACC) !== '$0.19') throw new Error('gm-product-images: data');
  var PI_Y = function (i) { return 60 + i * 44; };
  var PI_X = function (j) { return 140 + j * 72; };
  var piFail = function (a, k) {
    PI_F.forEach(function (r, i) { r.forEach(function (f, j) { if (f === k) { tone(a, P('pi-c' + i + '-' + j), 'red'); a.add(P('pi-c' + i + '-' + j), 'gmd-b-x'); } }); });
  };
  var piCells = [].concat.apply([], range(PI_PROD.length).map(function (i) { return range(PI_N).map(function (j) { return P('pi-c' + i + '-' + j); }); }));

  S.push({
    level: 'pro', id: 'gm-product-images', title: '事例：ショップの商品画像', pillar: 'ケーススタディ', file: 'shop_images.py',
    tag: 'Kumo Goods はカタログ用のライフスタイル写真を必要としています。商品掲載を誠実に保つルールは<b>「生成するのはシーンだけ、商品は決して生成しない」</b>こと。そして公開前にすべての候補をチェックします。',
    code: [
      'PRICE = 0.04            # $ per candidate',
      'N = 4                   # candidates each',
      '',
      'def make_scene(packshot, brief):',
      '    mask = segment(packshot)   # product',
      '    outs = []',
      '    for seed in range(N):',
      '        img = inpaint(packshot, ~mask,',
      '                      brief, seed=seed)',
      '        outs.append(img)',
      '    return mask, outs',
      '',
      'def passes(img, packshot, mask):',
      '    drift = changed(img, packshot, mask)',
      '    if drift > 0.005:      # product edited',
      '        return False',
      '    if score(img) < 0.60:  # brand fit',
      '        return False',
      '    return not artifacts(img)  # text, hands',
      '',
      'def pick(packshot, brief):',
      '    mask, outs = make_scene(packshot, brief)',
      '    ok = [o for o in outs',
      '          if passes(o, packshot, mask)]',
      '    if not ok:',
      '        return "human retouch"',
      '    best = max(ok, key=score)',
      '    return label(best, "AI background")'
    ].join('\n'),
    html: svg() +
      I(P('pi-hd'), 30, 16, 'Kumo Goods · <b>' + PI_PROD.length + ' 個のサンプル商品</b> · ' + PI_N + ' 候補ずつ', { cls: 'label hidden' }) +
      PI_PROD.map(function (n, i) {
        return I(P('pi-p' + i), 30, PI_Y(i), n, { w: 100, h: 36, cls: 'gmd-b-box blue hidden' });
      }).join('') +
      range(PI_N).map(function (j) { return I(P('pi-h' + j), PI_X(j), 40, 'シード ' + j, { w: 64, cls: 'gmd-b-tiny gmd-b-ctr hidden' }); }).join('') +
      PI_C.map(function (row, i) {
        return row.map(function (c, j) {
          return I(P('pi-c' + i + '-' + j), PI_X(j), PI_Y(i), '<b>' + c[1].toFixed(2) + '</b><small>' + (c[2] ? '破綻あり' : 'ずれ ' + c[0] + '%') + '</small>',
            { w: 64, h: 36, cls: 'gmd-b-cand gray hidden' });
        }).join('');
      }).join('') +
      I(P('pi-fig'), 450, 40, '<div class="hd">マスク：商品を固定</div><div class="gmd-b-fig"><span class="gmd-b-scene">生成部分</span>' +
        '<span class="gmd-b-prod">商品のピクセルは<br>固定</span></div>', { w: 320, cls: 'card purple hidden' }) +
      I(P('pi-chk'), 450, 226, '<div class="hd">チェック（順番どおり）</div>' +
        field('1 · 商品のずれ ≤ ' + PI_DRIFT + '%', 'pi-k1') + field('2 · ブランドスコア ≥ ' + PI_MIN.toFixed(2), 'pi-k2') +
        field('3 · アーティファクトなし', 'pi-k3'), { w: 320, cls: 'card amber hidden' }) +
      I(P('pi-cost'), 450, 40, '<div class="hd">このバッチのコスト</div>' +
        field(PI_NC + ' 候補 × ' + usd(PI_PRICE), 'pi-m0') + field('採用画像', 'pi-m1') +
        field('採用画像 1 枚あたりのコスト', 'pi-m2') + field('レタッチ担当へ回付', 'pi-m3'), { w: 320, cls: 'card green hidden' }) +
      I(P('pi-lab'), 30, 334, '各画像には<b>「AI 生成の背景」</b>ラベルとクレデンシャルを付けて公開します。商品の色、形、サイズは撮影したとおりのままです。',
        { w: 394, cls: 'gmd-b-note green hidden' }) +
      moral('pi-moral', 404, '生成するのはシーンだけ、商品は生成しない'),
    steps: [
      { line: [20], say: 'Kumo Goods には、全商品について白背景の<b>商品写真（パックショット）</b>があります。ここでは 120 商品のうち ' + PI_PROD.length + ' 個を示します。', run: function (a) {
        a.show(P('pi-hd')); a.show(pids('pi-p', PI_PROD.length));
      }, wait: 2400 },
      { line: [3, 4], say: 'まず商品を<b>セグメンテーション</b>してマスクにします。そのピクセルは固定され、生成されるのは背景だけです。', run: function (a) {
        a.show(P('pi-fig'));
      }, wait: 2800 },
      { line: [5, 6, 7, 8, 9, 10], say: 'マスクの外側を<b>インペインティング</b>します。1 商品あたり ' + PI_N + ' 個のシードで、 ' + PI_NC + ' 個の候補ができ、それぞれにブランドスコアが付きます。', run: function (a) {
        a.show(pids('pi-h', PI_N));
        piCells.forEach(function (id, k) { a.later(40 * k, function () { a.show(id); }); });
      }, wait: 2800 },
      { line: [12, 13, 14, 15], say: 'チェック 1：商品そのものが変わっていないか？ <b>' + piCount(1) + '</b> 個の候補で商品が変わっていました。これでは買い物客は別の品物を受け取ることになります。', run: function (a) {
        a.show(piCells); a.show(P('pi-chk'));
        piFail(a, 1);
        a.set(P('pi-k1'), piCount(1) + ' 個が不合格');
      }, wait: 3000 },
      { line: [16, 17], say: 'チェック 2：ブランド・美観スコアが ' + PI_MIN.toFixed(2) + ' → <b>' + piCount(2) + '</b> 個が追加で不合格。', run: function (a) {
        piFail(a, 2);
        a.set(P('pi-k2'), piCount(2) + ' 個が不合格');
      }, wait: 2800 },
      { line: [18], say: 'チェック 3：おかしな文字、余分な指、ゆがんだロゴ → <b>' + piCount(3) + '</b> 個が追加で不合格。<b>' + piCount(0) + '</b> / ' + PI_NC + ' 個が合格です。', run: function (a) {
        piFail(a, 3);
        a.set(P('pi-k3'), piCount(3) + ' 個が不合格');
        PI_F.forEach(function (r, i) { r.forEach(function (f, j) { if (!f) tone(a, P('pi-c' + i + '-' + j), 'green'); }); });
      }, wait: 3000 },
      { line: [22, 23, 24, 25, 26], say: '商品ごとに、合格した中で最良の候補を残します。<b>' + PI_PROD[PI_HUMAN] + '</b> には合格した候補がないので、人のレタッチ担当に回します。', run: function (a) {
        a.add(piCells, 'dim');
        PI_BEST.forEach(function (b, i) { if (b >= 0) { a.rm(P('pi-c' + i + '-' + b), 'dim'); a.add(P('pi-c' + i + '-' + b), 'glow'); } });
        tone(a, P('pi-p' + PI_HUMAN), 'amber');
        a.text(P('pi-p' + PI_HUMAN), PI_PROD[PI_HUMAN] + ' ✗');
      }, wait: 3200 },
      { line: [0, 1], say: PI_NC + ' 候補 × ' + usd(PI_PRICE) + ' = <b>' + usd(PI_COST) + '</b>、' + PI_ACC + ' 枚の採用画像で、1 枚あたり <b>' + usd(PI_COST / PI_ACC) +
        '</b>。試行ごとではなく、<b>採用された</b>画像 1 枚あたりのコストで測りましょう。', run: function (a) {
        a.hide(P('pi-fig')); a.show(P('pi-cost'));
        a.set(P('pi-m0'), usd(PI_COST)); a.set(P('pi-m1'), PI_ACC + ' / ' + PI_PROD.length);
        a.set(P('pi-m2'), usd(PI_COST / PI_ACC)); a.set(P('pi-m3'), '1 (' + PI_PROD[PI_HUMAN] + ')');
      }, wait: 3200 },
      { line: [27], say: 'わかりやすいラベルを付けて公開します。シーンは生成したものでも、商品は本物です。', run: function (a) {
        a.show(P('pi-lab pi-moral'));
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Case: a review-gated asset pipeline ======================= */
  var RP_LOW = 0.2, RP_HIGH = 0.6, RP_MIN = 4;
  /* pre: blocked by the prompt precheck; r: risk score from automatic checks; rev: human verdict (1 approve, 0 reject) */
  var RP_A = [
    { t: '雪のショーウィンドウのバナー', r: 0.05 },
    { t: '木のテーブルに置いたスカーフ', r: 0.12 },
    { t: '冬のマーケットの人混み', r: 0.35, rev: 1 },
    { t: '実名の俳優が登場する広告', pre: true },
    { t: 'ギフトボックスのクローズアップ', r: 0.08 },
    { t: 'リアルな顔のクローズアップ', r: 0.72 },
    { t: 'ロゴ入りのマグ', r: 0.48, rev: 0 },
    { t: '窓辺のキャンドル', r: 0.15, spot: true },
    { t: '文字の多い価格バナー', r: 0.55, rev: 1 },
    { t: 'ギフト包装紙の柄', r: 0.03 }
  ];
  var rpLane = function (x) { return x.pre ? 'pre' : x.r < RP_LOW ? 'auto' : x.r >= RP_HIGH ? 'block' : 'review'; };
  var RP_L = RP_A.map(rpLane);
  var rpN = function (l) { return RP_L.filter(function (v) { return v === l; }).length; };
  var RP_PUB = RP_A.map(function (x, i) { return RP_L[i] === 'auto' || (RP_L[i] === 'review' && x.rev === 1); });
  var RP_NPUB = RP_PUB.filter(Boolean).length, RP_GEN = RP_A.length - rpN('pre');
  var RP_REJ = RP_A.filter(function (x, i) { return RP_L[i] === 'review' && x.rev === 0; }).length;
  var RP_SPOT = Math.round(rpN('auto') / 5);
  if (rpN('auto') !== 5 || rpN('review') !== 3 || rpN('block') !== 1 || rpN('pre') !== 1 || RP_NPUB !== 7 || RP_REJ !== 1 ||
    RP_GEN !== 9 || RP_SPOT !== 1 || RP_A.filter(function (x) { return x.spot; }).length !== RP_SPOT) throw new Error('gm-review-pipeline: data');
  var RP_LANES = ['依頼', '事前チェック', '生成', '自動チェック', '振り分け', 'review', '署名付与', '公開'];
  var RP_Y = function (i) { return 76 + i * 31; };
  var RP_DEC = { auto: '自動承認', review: '人によるレビュー', block: 'ブロック · 高リスク', pre: 'blocked early' };
  var RP_TONE = { auto: 'green', review: 'amber', block: 'red', pre: 'red' };
  var rpLaneOn = function (a, k) {
    a.rm(pids('rp-l', RP_LANES.length), 'glow');
    tone(a, pids('rp-l', RP_LANES.length).slice(0, k + 1), 'blue');
    a.add(P('rp-l' + k), 'glow');
  };
  var rpRisk = function (a) {
    RP_A.forEach(function (x, i) {
      if (x.pre) return;
      a.css(P('rp-b' + i), 'width', pct(x.r));
      a.text(P('rp-v' + i), x.r.toFixed(2));
    });
  };
  var rpRoute = function (a) {
    RP_A.forEach(function (x, i) { tone(a, P('rp-r' + i), RP_TONE[RP_L[i]]); a.text(P('rp-d' + i), RP_DEC[RP_L[i]]); });
  };
  var rpReview = function (a) {
    RP_A.forEach(function (x, i) {
      if (RP_L[i] !== 'review') return;
      tone(a, P('rp-r' + i), x.rev ? 'green' : 'red');
      a.text(P('rp-d' + i), x.rev ? '承認' : '却下');
    });
  };

  S.push({
    level: 'pro', id: 'gm-review-pipeline', title: '事例：レビューで関門を設けたアセットパイプライン', pillar: 'ケーススタディ', file: 'asset_pipeline.py',
    tag: 'Kumo Goods の冬のキャンペーンには 10 点のアセットが必要です。自動チェックが各アセットを<b>振り分け</b>ます。安全なものはそのまま公開し、リスクのあるものは人の判断を待ち、公開するファイルにはすべて<b>クレデンシャル</b>を付けます。',
    code: [
      'LOW, HIGH = 0.2, 0.6',
      '',
      'def precheck(req):',
      '    if names_real_person(req.prompt):',
      '        return has_consent(req)',
      '    return True',
      '',
      'def route(risk):',
      '    if risk < LOW:',
      '        return "auto"',
      '    if risk >= HIGH:',
      '        return "block"',
      '    return "review"',
      '',
      'def run(req, log):',
      '    if not precheck(req):',
      '        return log.add(req, "blocked early")',
      '    img = generate(req)',
      '    risk = checks(img)     # safety, brand',
      '    lane = route(risk)',
      '    if lane == "review":',
      '        lane = reviewer(img)    # human',
      '    elif lane == "auto" and spot_check():',
      '        reviewer(img)           # 1 in 5',
      '    if lane in ("auto", "approve"):',
      '        img = stamp(img, req)  # credentials',
      '        publish(img, label="AI-generated")',
      '    log.add(req, lane, risk)'
    ].join('\n'),
    html: svg() +
      RP_LANES.map(function (n, k) { return I(P('rp-l' + k), 30 + k * 94, 18, n, { w: 86, h: 36, cls: 'gmd-b-box gray hidden' }); }).join('') +
      RP_A.map(function (x, i) {
        return I(P('rp-r' + i), 30, RP_Y(i), '<b class="gmd-b-ix">A' + (i + 1) + '</b><span class="gmd-b-txt">' + x.t + '</span>' +
          '<span class="gmd-b-bar gmd-b-rbar"><i id="' + P('rp-b' + i) + '"></i></span><b class="gmd-b-rv" id="' + P('rp-v' + i) + '">' + (x.pre ? '' : '–') + '</b>' +
          '<b class="gmd-b-dec" id="' + P('rp-d' + i) + '">待機中</b>', { w: 450, h: 27, cls: 'gmd-b-row gmd-b-slim gray hidden' });
      }).join('') +
      I(P('rp-cnt'), 496, 72, '<div class="hd">ここまでのキャンペーン</div>' +
        field('自動承認', 'rp-n0') + field('人によるレビュー', 'rp-n1') +
        field('ブロック', 'rp-n2') + field('公開', 'rp-n3') + field('レビュー時間（分）', 'rp-n4'), { w: 274, cls: 'card blue hidden' }) +
      I(P('rp-rev'), 496, 284, '<div class="hd">レビュアーのメモ</div><div class="gmd-b-small">' +
        '<b>A3</b> 承認 · 人物は合成で、実在の肖像なし<br><b>A7</b> 却下 · ロゴが他社ブランドに似すぎ<br>' +
        '<b>A9</b> 承認 · 価格と表記を確認済み</div>', { w: 274, cls: 'card amber hidden' }) +
      I(P('rp-stamp'), 496, 284, '<div class="hd">公開ファイルごとに付与</div><div class="gmd-b-small">' +
        'クレデンシャル：生成ツール、リクエスト ID、レビュー担当者または「auto」、日付<br>ピクセル内の電子透かし<br>見えるラベル：<b>AI-generated</b></div>',
        { w: 274, cls: 'card green hidden' }) +
      moral('rp-moral', 404, '簡単なものは自動化し、リスクのあるものは振り分け、すべてを記録する'),
    steps: [
      { line: [14], say: '冬のキャンペーンで <b>' + RP_A.length + ' 件のリクエスト</b>が来ました。どれも同じレーンを通ります。', run: function (a) {
        a.show(pids('rp-l', RP_LANES.length)); rpLaneOn(a, 0);
        a.show(pids('rp-r', RP_A.length));
      }, wait: 2400 },
      { line: [2, 3, 4, 5, 15, 16], say: 'GPU 時間を使う前にプロンプトを<b>事前チェック</b>します。A4 は同意記録のない実在の俳優を名指ししている → 早い段階でブロック。', run: function (a) {
        rpLaneOn(a, 1);
        tone(a, P('rp-r3'), 'red'); a.set(P('rp-d3'), RP_DEC.pre);
      }, wait: 3000 },
      { line: [17, 18], say: '残りの <b>' + RP_GEN + '</b> 件を生成し、自動チェックで各アセットに<b>リスクスコア</b>（安全性、肖像、ブランド）を付けます。', run: function (a) {
        rpLaneOn(a, 3);
        tone(a, P('rp-r3'), 'red'); a.text(P('rp-d3'), RP_DEC.pre);
        a.later(300, function () { rpRisk(a); });
      }, wait: 2800 },
      { line: [0, 7, 8, 9, 10, 11, 12, 19], say: '<b>振り分け</b>： ' + RP_LOW + ' 未満 → auto (' + rpN('auto') + '), ' + RP_HIGH + ' 以上 → block (' + rpN('block') +
        ')、その間 → 人が確認 (' + rpN('review') + ').', run: function (a) {
        rpLaneOn(a, 4); rpRisk(a); rpRoute(a);
        a.show(P('rp-cnt'));
        a.set(P('rp-n0'), String(rpN('auto'))); a.set(P('rp-n1'), String(rpN('review'))); a.set(P('rp-n2'), String(rpN('block') + rpN('pre')));
      }, wait: 3200 },
      { line: [20, 21], say: 'レビュー担当者は <b>2</b> 件を承認し、<b>' + RP_REJ + '</b> 件を却下しました。マグのロゴが他社のものに似すぎていたためです。', run: function (a) {
        rpLaneOn(a, 5); rpRisk(a); rpRoute(a); rpReview(a);
        a.show(P('rp-rev'));
        a.set(P('rp-n2'), String(rpN('block') + rpN('pre') + RP_REJ));
      }, wait: 3200 },
      { line: [22, 23], say: '自動承認したアセットの 5 件に 1 件を<b>抜き取りチェック</b>し、チェックの見落としに気づけるようにします。A8 が抜き取られ、問題なしでした。', run: function (a) {
        RP_A.forEach(function (x, i) { if (x.spot) { a.add(P('rp-r' + i), 'glow'); a.text(P('rp-d' + i), 'auto · 抜き取り確認済み ✓'); } });
      }, wait: 3000 },
      { line: [24, 25, 26], say: '公開するアセットにはすべて、<b>クレデンシャル</b>、電子透かし、見える <b>AI-generated</b> ラベルを付けます。', run: function (a) {
        rpLaneOn(a, 7);
        a.rm(pids('rp-r', RP_A.length), 'glow');
        a.hide(P('rp-rev')); a.show(P('rp-stamp'));
        RP_PUB.forEach(function (p, i) { if (!p) a.add(P('rp-r' + i), 'dim'); });
        a.set(P('rp-n3'), RP_NPUB + ' / ' + RP_A.length);
      }, wait: 3000 },
      { line: [20, 21], say: '人がレビューしたのは <b>' + rpN('review') + '</b> 件 (' + rpN('review') * RP_MIN + ' 分) だけで、全 ' + RP_GEN + ' (' + RP_GEN * RP_MIN +
        ' 分) ではありません。しかも人の時間はリスクの高いものに使われました。', run: function (a) {
        a.set(P('rp-n4'), rpN('review') * RP_MIN + ' (全件なら ' + RP_GEN * RP_MIN + ')');
      }, wait: 3000 },
      { line: [27], say: 'ログにはすべてのレーン、スコア、判定が残るので、根拠に基づいてしきい値を調整できます。', run: function (a) {
        a.show(P('rp-moral'));
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Case: cost, speed & quality ======================= */
  var CQ_GPU = 2.40 / 3600, CQ_REV = 0.20, CQ_VOL = 10000, CQ_WAIT = 5;
  var CQ_O = [
    { n: '最高品質', d: '50 ステップ', s: 6.0, w: 6.0, acc: 0.70 },
    { n: '標準', d: '25 ステップ', s: 3.0, w: 3.0, acc: 0.66 },
    { n: '高速', d: '8 ステップ（蒸留）', s: 1.0, w: 1.0, acc: 0.50 },
    { n: 'カスケード', d: '下書き 4 枚 → 本番 1 枚', s: 4 * 1.0 + 3.0, w: 1.0 + 3.0, acc: 0.85 }
  ];
  CQ_O.forEach(function (o) { o.g = o.s * CQ_GPU; o.pa = (o.g + CQ_REV) / o.acc; o.mo = o.pa * CQ_VOL; });
  var CQ_MAXS = Math.max.apply(null, CQ_O.map(function (o) { return o.s; }));
  var CQ_MAXPA = Math.max.apply(null, CQ_O.map(function (o) { return o.pa; }));
  if (CQ_O.map(function (o) { return o.pa.toFixed(2); }).join() !== '0.29,0.31,0.40,0.24' || CQ_O[0].g.toFixed(4) !== '0.0040' ||
    CQ_O[2].g.toFixed(4) !== '0.0007' || fmt(CQ_O[3].mo) !== '2,408' || fmt(CQ_O[2].mo) !== '4,013' ||
    Math.round(CQ_REV / CQ_O[0].g) !== 50) throw new Error('gm-cost-quality: data');
  var CQ_Y = function (i) { return 64 + i * 56; };
  var cqCell = function (i, k, a, v) { a.set(P('cq-' + k + i), v); };
  var cqGpu = function (a) { CQ_O.forEach(function (o, i) { if (i < 3) { a.css(P('cq-sb' + i), 'width', pct(o.s / CQ_MAXS)); cqCell(i, 's', a, o.s.toFixed(1) + ' s'); } }); };

  S.push({
    level: 'pro', id: 'gm-cost-quality', title: '事例：コスト、速度、品質', pillar: 'ケーススタディ', file: 'cost_quality.py',
    tag: 'Kumo Goods には、承認済みのバナーが月に 10,000 枚必要で、それぞれ 5 秒以内に用意しなければなりません。ステップが少ないほど安く見えますが、<b>人によるレビュー</b>と<b>却下された</b>画像を数に入れると話は変わります。',
    code: [
      'GPU_S = 2.40 / 3600      # $ per GPU second',
      'REVIEW = 0.20            # $ check per image',
      '',
      'OPTS = {  # gpu seconds, acceptance',
      '    "max":  (6.0, 0.70),   # 50 steps',
      '    "std":  (3.0, 0.66),   # 25 steps',
      '    "fast": (1.0, 0.50),   # 8 steps',
      '}',
      '',
      'def per_image(sec):',
      '    return sec * GPU_S + REVIEW',
      '',
      'def per_accepted(sec, acc):',
      '    return per_image(sec) / acc',
      '',
      '# cascade: 4 fast drafts, auto-pick 1,',
      '# then 1 final render at 25 steps',
      'drafts, final = 4 * 1.0, 3.0',
      'casc_sec = drafts + final     # 7.0',
      'casc_wait = 1.0 + final       # parallel',
      'casc_acc = 0.85',
      '',
      'for name, (s, acc) in OPTS.items():',
      '    print(name, per_accepted(s, acc))',
      'print("cascade",',
      '      per_accepted(casc_sec, casc_acc))'
    ].join('\n'),
    html: svg() +
      I(P('cq-hd'), 30, 14, '目標 · <b>' + fmt(CQ_VOL) + ' 枚の採用バナー / 月</b> · 待ち時間 ≤ <b>' + CQ_WAIT + ' s</b>', { cls: 'label hidden' }) +
      I(P('cq-th'), 30, 40, '<span class="gmd-b-c0">選択肢</span><span class="gmd-b-c1">GPU 時間</span><span class="gmd-b-c2">GPU $</span>' +
        '<span class="gmd-b-c3">採用率</span><span class="gmd-b-c4">$ / 採用 1 枚</span><span class="gmd-b-c5">待ち時間</span>', { w: 740, cls: 'gmd-b-tab gmd-b-th hidden' }) +
      CQ_O.map(function (o, i) {
        return I(P('cq-r' + i), 30, CQ_Y(i), '<span class="gmd-b-c0"><b>' + o.n + '</b><small>' + o.d + '</small></span>' +
          '<span class="gmd-b-c1"><span class="gmd-b-bar"><i id="' + P('cq-sb' + i) + '"></i></span><b id="' + P('cq-s' + i) + '">–</b></span>' +
          '<span class="gmd-b-c2"><b id="' + P('cq-g' + i) + '">–</b></span>' +
          '<span class="gmd-b-c3"><span class="gmd-b-bar"><i id="' + P('cq-ab' + i) + '"></i></span><b id="' + P('cq-a' + i) + '">–</b></span>' +
          '<span class="gmd-b-c4"><span class="gmd-b-bar"><i id="' + P('cq-pb' + i) + '"></i></span><b id="' + P('cq-p' + i) + '">–</b></span>' +
          '<span class="gmd-b-c5"><b id="' + P('cq-w' + i) + '">–</b></span>', { w: 740, h: 48, cls: 'gmd-b-tab gmd-b-tr ' + (i === 3 ? 'purple' : 'gray') + ' hidden' });
      }).join('') +
      I(P('cq-rev'), 30, 296, '人がチェックする画像は 1 枚につき <b>' + usd(CQ_REV) + '</b> かかります（レビュー時間 20 秒）。これは最も遅い選択肢の GPU コストの約 <b>' + Math.round(CQ_REV / CQ_O[0].g) +
        '倍</b>です。', { w: 740, cls: 'gmd-b-note amber hidden' }) +
      I(P('cq-f'), 30, 296, '<div class="hd">採用 1 枚あたりのコスト = (GPU $ + レビュー $) ÷ 採用率</div>' +
        field('月間 · ' + fmt(CQ_VOL) + ' 枚を採用', 'cq-mo'), { w: 740, cls: 'card purple hidden' }) +
      moral('cq-moral', 404, '画像 1 枚あたりではなく、採用アセット 1 件あたりのコストを最適化する'),
    steps: [
      { line: [3, 4, 5, 6, 7], say: '同じモデルで 3 つの設定を比べます。目標は月に <b>' + fmt(CQ_VOL) + '</b> 枚の採用バナーで、1 枚あたりの待ち時間は ' + CQ_WAIT + ' s.', run: function (a) {
        a.show(P('cq-hd cq-th')); a.show(pids('cq-r', 3));
      }, wait: 2600 },
      { line: [4, 5, 6], say: 'GPU 時間は<b>ノイズ除去のステップ数</b>に比例して増えます。50 ステップでは ' + CQ_O[0].s + ' s、蒸留した 8 ステップのモデルでは ' + CQ_O[2].s + ' s.', run: function (a) {
        cqGpu(a);
      }, wait: 2800 },
      { line: [0, 9, 10], say: 'GPU 1 時間あたり $2.40 とすると、「fast」は画像 1 枚あたり <b>' + usd(CQ_O[2].g, 4) + '</b> です。明らかに勝者に見えます。', run: function (a) {
        cqGpu(a);
        CQ_O.forEach(function (o, i) { if (i < 3) cqCell(i, 'g', a, usd(o.g, 4)); });
      }, wait: 2800 },
      { line: [4, 5, 6], say: 'しかしステップが少ないほど却下が増えます。fast の画像でレビューに合格するのは <b>' + Math.round(CQ_O[2].acc * 100) + '%</b> だけで、最高品質では <b>' +
        Math.round(CQ_O[0].acc * 100) + '%</b> です。', run: function (a) {
        CQ_O.forEach(function (o, i) { if (i < 3) { a.css(P('cq-ab' + i), 'width', pct(o.acc)); cqCell(i, 'a', a, Math.round(o.acc * 100) + '%'); } });
      }, wait: 2800 },
      { line: [1, 10], say: 'さらに、どの画像にも<b>人によるチェック</b>が必要です。1 枚あたり ' + usd(CQ_REV) + ' かかるので、レビュー費用は GPU の費用をはるかに上回ります。', run: function (a) {
        a.show(P('cq-rev'));
      }, wait: 3000 },
      { line: [12, 13, 22, 23], say: '<b>採用された</b>画像 1 枚あたりのコストで見ると順位が逆転します：max <b>' + usd(CQ_O[0].pa) + '</b>、standard <b>' + usd(CQ_O[1].pa) +
        '</b>、fast <b>' + usd(CQ_O[2].pa) + '</b>。「安い」はずの選択肢が最も高くつきます。', run: function (a) {
        a.hide(P('cq-rev')); a.show(P('cq-f'));
        CQ_O.forEach(function (o, i) {
          if (i < 3) { a.css(P('cq-pb' + i), 'width', pct(o.pa / CQ_MAXPA)); cqCell(i, 'p', a, usd(o.pa)); }
        });
        tone(a, P('cq-r2'), 'red');
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 19, 20, 24, 25], say: '<b>カスケード</b>：安い下書きを 4 枚並列で作り、自動スコアラーが 1 枚を選び、本番を 1 枚レンダリングします。GPU は多く使いますが、<b>' +
        Math.round(CQ_O[3].acc * 100) + '%</b> が合格 → 採用 1 枚あたり <b>' + usd(CQ_O[3].pa) + '</b> です。', run: function (a) {
        a.show(P('cq-r3'));
        var o = CQ_O[3];
        a.css(P('cq-sb3'), 'width', pct(o.s / CQ_MAXS)); cqCell(3, 's', a, o.s.toFixed(1) + ' s');
        cqCell(3, 'g', a, usd(o.g, 4));
        a.css(P('cq-ab3'), 'width', pct(o.acc)); cqCell(3, 'a', a, Math.round(o.acc * 100) + '%');
        a.css(P('cq-pb3'), 'width', pct(o.pa / CQ_MAXPA)); cqCell(3, 'p', a, usd(o.pa));
        tone(a, P('cq-r3'), 'green'); a.add(P('cq-r3'), 'glow');
      }, wait: 3400 },
      { line: [18, 19], say: '待ち時間も確認しましょう。最高品質は <b>' + CQ_O[0].w + ' s</b> かかり、目標の ' + CQ_WAIT + ' s を満たせません。カスケードは <b>' + CQ_O[3].w +
        ' s</b> で終わります。月間では <b>$' + fmt(CQ_O[3].mo) + '</b> で、「fast」の $' + fmt(CQ_O[2].mo) + ' と比べて安く済みます。', run: function (a) {
        CQ_O.forEach(function (o, i) {
          cqCell(i, 'w', a, o.w.toFixed(0) + ' s ' + (o.w <= CQ_WAIT ? '✓' : '✗'));
          if (o.w > CQ_WAIT) tone(a, P('cq-r' + i), 'amber');
        });
        a.set(P('cq-mo'), 'cascade $' + fmt(CQ_O[3].mo) + ' · max $' + fmt(CQ_O[0].mo) + ' · fast $' + fmt(CQ_O[2].mo));
      }, wait: 3600 },
      { line: [12, 13], say: '実際に公開できる分で数えましょう。GPU、人、却下をまとめて考えます。', run: function (a) {
        a.show(P('cq-moral'));
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gm-product-images': {
      facts: [
        ['商品の固定', '商品をセグメンテーションし、背景だけをインペインティングし、元の商品のピクセルを貼り戻して、色や形がずれないようにします'],
        ['ずれのチェック', '商品のピクセルを前後で比較します。ごくわずかな許容範囲を超える変化があれば、その候補は不合格です'],
        ['候補', '商品ごとに複数のシードを使うと、チェックで選ぶ余地ができます。シードの数はコストを左右するつまみです'],
        ['誠実な商品掲載', '買い物客は商品写真を頼りにします。生成したシーンにはラベルを付け、商品の見た目は決して変えないこと']
      ],
      pitfalls: [
        '「照明に合わせるため」にモデルに商品を描き直させること。色やロゴが変わり、返品につながります。',
        '採用画像 1 枚あたりではなく、生成 1 回あたりでコストを判断すること。',
        '商品の角度と合わない影や映り込み。チェック項目や制作指示に加えましょう。'
      ],
      uses: [
        '1 回の撮影から、数百点のカタログ商品の季節ごとのライフスタイルシーンを作る。',
        '市場ごとにローカライズした背景（キッチンのスタイル、季節）。',
        '実際の撮影費をかける前の、A/B テスト用のすばやいモックアップ。'
      ],
      interview: [
        { q: '生成ツールが商品そのものを変えてしまわないようにするには、どうしますか？', a: '商品をマスクしてマスクの外だけを生成し、元のピクセルを貼り戻します。さらに、商品のピクセルが変わった候補を却下する自動のずれチェックを加えます。' },
        { q: '合格する候補がない場合はどうしますか？', a: 'その商品は人のレタッチ担当か撮影に回し、不合格の理由をログに残して、制作指示やチェックの改善に役立てます。' },
        { q: 'ビジネス側にはどの指標を報告しますか？', a: '生成回数そのものではなく、採用画像 1 枚あたりのコストと時間、そして採用率と人の手が必要だった商品の割合を報告します。' }
      ]
    },
    'gm-review-pipeline': {
      facts: [
        ['事前チェック', '生成の前にリクエストを審査します。早い段階で断るほうが安く、安全です'],
        ['リスクによる振り分け', '2 つのしきい値で、アセットを自動承認、人によるレビュー、ブロックのレーンに分けます'],
        ['抜き取りチェック', '自動承認したアセットから無作為に抜き取ってレビューし、自動チェックの見落としを測ります'],
        ['付与', '公開ファイルにはクレデンシャル、電子透かし、見えるラベルを付けます。ログにはレーン、スコア、判定を記録します']
      ],
      pitfalls: [
        'しきい値を一度決めたきりで、抜き取りチェックやレビュー担当者のデータを使って調整しないこと。',
        'レビュー担当者が画像しか見られず、プロンプトや振り分けの理由がわからないこと。',
        '先に公開して後からクレデンシャルを付けるため、クレデンシャルのないコピーが出回ること。'
      ],
      uses: [
        '週に多数のキャンペーン用アセットを制作するマーケティングチーム。',
        '出品者が商品掲載用の画像を生成できるマーケットプレイス。',
        'どのアセットが AI 生成で、誰が承認したかを追跡するゲーム・メディアスタジオ。'
      ],
      interview: [
        { q: 'すべてのアセットを人がレビューしないのはなぜですか？', a: '遅くて高コストで、簡単なケースばかりではレビュー担当者が疲れてしまうからです。振り分けによってリスクのあるものを人に回し、抜き取りチェックで自動レーンが正しく機能しているかを確かめます。' },
        { q: '2 つのしきい値はどう選びますか？', a: 'ラベル付きの事例から始め、無理のないレビュー量で、自動レーンでの問題の見落としがごく少なくなる値を選びます。その後、抜き取りチェックの結果で調整し直します。' },
        { q: '監査ログには何を記録しますか？', a: 'リクエスト、プロンプトチェックの結果、リスクスコア、レーン、レビュー担当者と判定、クレデンシャル ID、公開日時です。公開したすべてのアセットについて、後から説明できるだけの情報を残します。' }
      ]
    },
    'gm-cost-quality': {
      facts: [
        ['手順', 'GPU 時間はノイズ除去のステップ数にほぼ比例します。蒸留モデルならステップ数ははるかに少なくて済みます'],
        ['解決', 'ピクセル数は辺の長さの 2 乗で増えるので、1024 px は 1 ステップあたり 512 px の約 4 倍のコストがかかります'],
        ['採用 1 枚あたりのコスト', '<code>(GPU $ + review $) ÷ acceptance rate</code>：却下分と人の時間も含めて数えます'],
        ['カスケード', '安い下書きを並列で作り、自動で選び、高価な本番レンダリングは 1 回だけ。選んだ画像だけをアップスケールするのも同じ考え方です']
      ],
      pitfalls: [
        '画像 1 枚あたりの GPU コストだけを比べ、レビュー時間や却下を無視すること。',
        '平均の待ち時間だけを測ること。ユーザーが体感するのは最も遅いリクエスト（p95）です。',
        '何もキャッシュしないこと。同じ商品とテンプレートで繰り返されるプロンプトには、承認済みのアセットを再利用できます。'
      ],
      uses: [
        '画像機能のためにモデルサイズ、ステップ数、解像度を選ぶ。',
        'マーケティング向けの月間生成計画の予算を立てる。',
        '下書きから本番へのカスケードやバッチ処理が効果を発揮する場面を見極める。'
      ],
      interview: [
        { q: '最も速い設定が最も高くつくことがあるのはなぜですか？', a: '却下されることが多いと、採用画像 1 枚あたりの試行回数と人によるレビューが増え、節約した GPU 時間よりはるかに大きなコストがかかるからです。' },
        { q: 'カスケードはどのようにコストを節約しますか？', a: '安い下書きで選択肢を探り、自動スコアラーが最良のものを選び、それだけに高価なレンダリングをかけます。これで採用率が上がり、無駄なレビューが減ります。' },
        { q: 'コストのダッシュボードにはどんな数値を載せますか？', a: 'GPU 秒数、採用アセット 1 件あたりのコスト、採用率、人によるレビューの分数、p50/p95 の待ち時間、キャッシュヒット率を、ユースケースごとに追跡します。' }
      ]
    }
  });
})();
