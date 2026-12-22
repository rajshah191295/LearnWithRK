/* Emotional AI track — advanced lessons: tracking mood over a conversation, bias & cultural differences,
 * measuring emotion models (annotator agreement, Cohen's kappa, soft labels).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward lands on the same picture as playback.
 * CSS: advanced.css (every class and id prefixed em3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* number → text with a real minus sign */
  var num = function (v, d) {
    var s = v.toFixed(d === undefined ? 2 : d);
    if (/^-0\.?0*$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var pct = function (v, d) { return (100 * Math.max(0, Math.min(1, v))).toFixed(d === undefined ? 0 : d) + '%'; };
  var wire = function (id, x1, y1, x2, y2, cls) {
    return '<path id="' + id + '" class="wire ' + cls + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1"/>';
  };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };

  var S = [];

  /* ======================= 1. Tracking mood over a conversation ======================= */
  /* valence of each message in a support chat, from −1 (negative) to +1 (positive) */
  var MT_X = [0.6, 0.5, 0.7, -0.6, 0.6, 0.5, 0.1, -0.2, -0.4, -0.5, -0.4, -0.5];
  var MT_MSG = [
    'こんにちは。注文の状況を確認したいのですが。',
    '注文番号は 1042 で、月曜日に注文しました。',
    'すばやい返信、ありがとうございます！',
    'あっ、打ち間違えました！ 1043 番の注文です。',
    'はい、それで合っています。',
    'おっ、もう発送されているんですね。',
    'うーん、追跡情報が更新されていません。',
    'まだ「輸送中」のままです。',
    '問い合わせるのはこれで 3 回目です。',
    '金曜日までにどうしても必要だったのに。',
    '誰も気にかけてくれないようですね。',
    'もうあきらめかけています。'
  ];
  var MT_A = 0.4, MT_LOW = -0.1, MT_RUN = 3, MT_SPIKE = 3, MT_N = MT_X.length;
  var MT_EMA = [MT_X[0]];
  for (var mk = 1; mk < MT_N; mk++) MT_EMA.push(MT_A * MT_X[mk] + (1 - MT_A) * MT_EMA[mk - 1]);
  var MT_MA = range(MT_N).map(function (i) { var w = MT_X.slice(Math.max(0, i - 2), i + 1); return sum(w) / w.length; });
  var MT_NAIVE = range(MT_N).filter(function (i) { return MT_X[i] < MT_LOW; });
  var MT_ALERT = -1;
  (function () {
    var streak = 0;
    for (var i = 0; i < MT_N && MT_ALERT < 0; i++) { streak = MT_EMA[i] < MT_LOW ? streak + 1 : 0; if (streak === MT_RUN) MT_ALERT = i; }
  })();
  var MT_Z0 = MT_ALERT - MT_RUN + 1;
  if (MT_NAIVE.join() !== '3,7,8,9,10,11' || MT_ALERT !== 10 || num(MT_EMA[2]) !== '0.62' || num(MT_EMA[3]) !== '0.13' ||
    num(MT_EMA[4]) !== '0.32' || num(MT_MA[3]) !== '0.20' || MT_EMA.slice(0, MT_Z0).some(function (v) { return v < MT_LOW; }))
    throw new Error('mood-tracking: data');

  /* chart geometry */
  var MT_PX = function (i) { return 88 + i * 36; };
  var MT_PY = function (v) { return Math.round(172 - 118 * v); };
  var mtSegs = function (p, vals, cls) {
    return range(MT_N - 1).map(function (i) {
      return wire(p + i, MT_PX(i), MT_PY(vals[i]), MT_PX(i + 1), MT_PY(vals[i + 1]), cls);
    }).join('');
  };
  var mtRawSeg = ids('em3-mt-r', MT_N - 1), mtMaSeg = ids('em3-mt-m', MT_N - 1), mtEmaSeg = ids('em3-mt-e', MT_N - 1);
  var mtDots = ids('em3-mt-d', MT_N), mtEDots = ids('em3-mt-ed', MT_N);
  var mtMsg = function (a, i, withTrend) {
    a.show('em3-mt-msg');
    a.text('em3-mt-mh', 'メッセージ ' + (i + 1) + ' / ' + MT_N);
    a.text('em3-mt-mq', '“' + MT_MSG[i] + '”');
    a.set('em3-mt-mv', num(MT_X[i]));
    a.set('em3-mt-mt', withTrend ? num(MT_EMA[i]) : '–');
    tone(a, 'em3-mt-msg', MT_X[i] < MT_LOW ? 'red' : 'gray');
  };

  S.push({
    level: 'adv', id: 'mood-tracking', title: '会話を通じた気分の追跡', pillar: '時系列', file: 'mood.py',
    tag: 'メッセージごとの感情スコアは<b>ノイズが多い</b>ものです。<b>トレンド</b>へと平滑化し、1 件の悪いメッセージではなく<b>持続的な低下</b>に対して対応します。',
    code: [
      'scores = [0.6, 0.5, 0.7, -0.6, 0.6, 0.5,      # valence of each',
      '          0.1, -0.2, -0.4, -0.5, -0.4, -0.5]  # message, -1..+1',
      'ALPHA, LOW, RUN = 0.4, -0.1, 3',
      'naive = [i for i, x in enumerate(scores) if x < LOW]  # [3, 7, ...]',
      '',
      'def moving_avg(xs, k=3):',
      '    wins = [xs[max(0, i - k + 1):i + 1] for i in range(len(xs))]',
      '    return [sum(w) / len(w) for w in wins]',
      '',
      'def ema(xs, alpha=ALPHA):             # exponential smoothing',
      '    s = [xs[0]]',
      '    for x in xs[1:]:',
      '        s.append(alpha * x + (1 - alpha) * s[-1])',
      '    return s',
      '',
      'def sustained_drop(sm, low=LOW, run=RUN):',
      '    streak = 0',
      '    for i, v in enumerate(sm):',
      '        streak = streak + 1 if v < low else 0',
      '        if streak == run:',
      '            return i                  # alert index',
      'trend = ema(scores)                   # msg 4: 0.13, above LOW',
      'alert = sustained_drop(trend)         # 10 -> message 11',
      'if alert is not None:',
      '    reply("Sorry this is taking a while. Want a person to help?")'
    ].join('\n'),
    html: svg(
      wire('em3-mt-g1', 70, MT_PY(1), 504, MT_PY(1), 'em3-grid') +
      wire('em3-mt-g2', 70, MT_PY(-1), 504, MT_PY(-1), 'em3-grid') +
      wire('em3-mt-ax', 70, MT_PY(0), 504, MT_PY(0), 'em3-axis') +
      wire('em3-mt-ay', 70, MT_PY(1) - 8, 70, MT_PY(-1) + 8, 'em3-axis') +
      wire('em3-mt-th', 70, MT_PY(MT_LOW), 504, MT_PY(MT_LOW), 'em3-thr dashed') +
      mtSegs('em3-mt-r', MT_X, 'em3-raw') +
      mtSegs('em3-mt-m', MT_MA, 'em3-ma') +
      mtSegs('em3-mt-e', MT_EMA, 'em3-ema')
    ) +
      I('em3-mt-ch', 30, 14, '<span class="region-l">メッセージごとの感情価（−1 … +1）</span>', { w: 484, h: 314, cls: 'region hidden' }) +
      I('em3-mt-y0', 34, MT_PY(1) - 6, '+1', { w: 30, cls: 'em3-ax hidden' }) +
      I('em3-mt-y1', 34, MT_PY(0) - 6, '0', { w: 30, cls: 'em3-ax hidden' }) +
      I('em3-mt-y2', 34, MT_PY(-1) - 6, '−1', { w: 30, cls: 'em3-ax hidden' }) +
      range(MT_N).map(function (i) {
        return I('em3-mt-x' + i, MT_PX(i) - 12, MT_PY(-1) + 14, String(i + 1), { w: 24, cls: 'em3-xl hidden' });
      }).join('') +
      I('em3-mt-z', MT_PX(MT_Z0) - 16, MT_PY(1) - 4, '<span class="em3-zl">' + MT_RUN + ' 回連続</span>',
        { w: MT_PX(MT_ALERT) - MT_PX(MT_Z0) + 32, h: MT_PY(-1) - MT_PY(1) + 8, cls: 'em3-zone red hidden' }) +
      range(MT_N).map(function (i) {
        return I('em3-mt-d' + i, MT_PX(i) - 6, MT_PY(MT_X[i]) - 6, '', { w: 12, h: 12, cls: 'em3-dot gray hidden' }) +
          I('em3-mt-ed' + i, MT_PX(i) - 5, MT_PY(MT_EMA[i]) - 5, '', { w: 10, h: 10, cls: 'em3-edot blue hidden' });
      }).join('') +
      I('em3-mt-fa', MT_PX(MT_SPIKE) - 50, MT_PY(MT_X[MT_SPIKE]) + 14, '<span id="em3-mt-fat">✗ 誤警報</span>', { cls: 'chip red hidden' }) +
      I('em3-mt-lg', 30, 340, '<div class="em3-legend">' +
        '<span class="chip gray hidden" id="em3-mt-l0"><i class="em3-sw"></i>生のスコア</span>' +
        '<span class="chip red hidden" id="em3-mt-l1"><i class="em3-sw em3-dash"></i>アラートライン ' + num(MT_LOW, 1) + '</span>' +
        '<span class="chip purple hidden" id="em3-mt-l2"><i class="em3-sw"></i>移動平均 (3)</span>' +
        '<span class="chip blue hidden" id="em3-mt-l3"><i class="em3-sw"></i>EMA α ' + MT_A + '</span></div>', { w: 484 }) +
      I('em3-mt-msg', 530, 40, '<div class="hd" id="em3-mt-mh">メッセージ</div>' +
        '<div class="em3-quote" id="em3-mt-mq">–</div>' +
        '<div class="field"><i>感情価（生）</i><b id="em3-mt-mv">–</b></div>' +
        '<div class="field"><i>トレンド（EMA）</i><b id="em3-mt-mt">–</b></div>', { w: 240, cls: 'card gray hidden' }) +
      I('em3-mt-f', 530, 186, '<div class="hd">平滑化 · メッセージ ' + (MT_SPIKE + 1) + '</div>' +
        '<div class="field"><i>移動平均 (3)</i><b id="em3-mt-fm">–</b></div>' +
        '<div class="em3-eq" id="em3-mt-fmq">(' + num(MT_X[1], 1) + ' + ' + num(MT_X[2], 1) + ' ' + num(MT_X[3], 1).replace('−', '− ') + ') / 3</div>' +
        '<div class="field"><i>EMA α ' + MT_A + '</i><b id="em3-mt-fe">–</b></div>' +
        '<div class="em3-eq" id="em3-mt-feq">0.4×(' + num(MT_X[3]) + ') + 0.6×' + num(MT_EMA[2]) + '</div>', { w: 240, cls: 'card purple hidden' }) +
      I('em3-mt-al', 530, 186, '<div class="hd">持続的な低下 → 対応</div>' +
        '<div class="em3-txt">トレンドが <b>' + num(MT_LOW, 1) + '</b> を下回る: メッセージ <b>' + (MT_Z0 + 1) + '–' + (MT_ALERT + 1) + '</b>, ' +
        MT_RUN + ' 回連続: アラートはメッセージ <b>' + (MT_ALERT + 1) + '</b>.</div>' +
        '<div class="em3-reply hidden" id="em3-mt-rp">ボット: 「お待たせしてしまい申し訳ありません。担当者におつなぎしましょうか？」</div>', { w: 240, cls: 'card red hidden' }) +
      moral('em3-mt-moral', 398, '1 件のメッセージではなく、トレンドに基づいて対応する'),
    steps: [
      { line: [0, 1], say: '顧客が ShopCo のサポートボットとチャットしています。モデルは各メッセージに −1（ネガティブ）から +1（ポジティブ）までの<b>感情価（valence）</b>スコアを付けます。', run: function (a) {
        a.show('em3-mt-ch em3-mt-y0 em3-mt-y1 em3-mt-y2 em3-mt-l0');
        a.draw('em3-mt-g1 em3-mt-g2 em3-mt-ax em3-mt-ay');
        a.show(ids('em3-mt-x', MT_N));
        a.later(300, function () { a.show(mtDots); a.draw(mtRawSeg); });
      }, wait: 2600 },
      { line: [0, 1], say: '生のスコアは<b>ノイズが多い</b>です。メッセージ ' + (MT_SPIKE + 1) + ' のスコアは <b>' + num(MT_X[MT_SPIKE]) + '</b> ですが、これは打ち間違いに一瞬いら立っただけです。', run: function (a) {
        mtMsg(a, MT_SPIKE, false);
        a.add('em3-mt-d' + MT_SPIKE, 'glow');
      }, wait: 3000 },
      { line: [2, 3], say: '単純なルールでは、スコアが <b>' + num(MT_LOW, 1) + '</b> を下回るたびにアラートを出します。最初に発火するのはメッセージ ' + (MT_NAIVE[0] + 1) +
        ' で、これは<b>誤警報</b>です。その後も悪いメッセージのたびに発火し続けます。', run: function (a) {
        a.rm('em3-mt-d' + MT_SPIKE, 'glow');
        a.draw('em3-mt-th'); a.show('em3-mt-l1');
        tone(a, MT_NAIVE.map(function (i) { return 'em3-mt-d' + i; }), 'red');
        a.later(400, function () { a.show('em3-mt-fa'); });
      }, wait: 3000 },
      { line: [5, 6, 7], say: '平滑化の案 1: 直近 3 つのスコアの<b>移動平均</b>。メッセージ ' + (MT_SPIKE + 1) + ' では <b>' +
        num(MT_MA[MT_SPIKE]) + '</b> になります。元のスコアは ' + num(MT_X[MT_SPIKE]) + '。', run: function (a) {
        a.show('em3-mt-f em3-mt-l2');
        a.draw(mtMaSeg);
        a.later(500, function () { a.set('em3-mt-fm', num(MT_MA[MT_SPIKE])); });
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13], say: '案 2: <b>指数移動平均</b>（EMA）。各ステップで古いトレンドの 60% を残し、新しいスコアの 40% を加えます: <b>' +
        num(MT_EMA[MT_SPIKE - 1]) + ' → ' + num(MT_EMA[MT_SPIKE]) + '</b>。', run: function (a) {
        a.show('em3-mt-l3');
        a.draw(mtEmaSeg); a.show(mtEDots);
        a.later(500, function () { a.set('em3-mt-fe', num(MT_EMA[MT_SPIKE])); mtMsg(a, MT_SPIKE, true); });
      }, wait: 3200 },
      { line: [21], say: 'スパイクはトレンドをわずかにへこませるだけです。トレンドはラインの上にとどまり、1 つ後のメッセージでは <b>' + num(MT_EMA[MT_SPIKE + 1]) +
        '</b> に戻ります。アラートは出ません。', run: function (a) {
        a.set('em3-mt-fe', num(MT_EMA[MT_SPIKE]));
        tone(a, 'em3-mt-fa', 'gray'); a.text('em3-mt-fat', '✓ スパイクを無視');
        tone(a, 'em3-mt-d' + MT_SPIKE, 'gray');
        mtMsg(a, MT_SPIKE + 1, true);
      }, wait: 3000 },
      { line: [15, 16, 17, 18, 19, 20, 22], say: 'メッセージ ' + (MT_Z0 + 1) + ' 以降、トレンドはラインを下回ったままです。<b>' + MT_RUN +
        ' 回連続</b>で、ルールはメッセージ <b>' + (MT_ALERT + 1) + '</b> で発火します。一時的な揺れではなく、持続的な低下です。', run: function (a) {
        a.hide('em3-mt-f');
        a.show('em3-mt-z em3-mt-al');
        tone(a, range(MT_RUN).map(function (k) { return 'em3-mt-ed' + (MT_Z0 + k); }), 'red');
        a.add('em3-mt-ed' + MT_ALERT, 'glow');
        mtMsg(a, MT_ALERT, true);
      }, wait: 3400 },
      { line: [23, 24], say: '<b>状況</b>に対応します。謝罪し、担当者への引き継ぎを提案します。スコアが反映しているのは言葉であり、本人の心を読み取ったものではありません。決して相手にレッテルを貼ったり、診断したりしてはいけません。', run: function (a) {
        a.show('em3-mt-rp');
      }, wait: 3600 },
      { line: [21, 22], say: 'ノイズを平滑化し、持続的な変化があったときだけ対応します。', run: function (a) {
        a.show('em3-mt-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Bias & cultural differences ======================= */
  /* illustrative held-out test results of one emotion model, split by group */
  var EB_G = [
    { k: 'A', c: 344, n: 400, tr: 0.75, ann: 9 },
    { k: 'B', c: 108, n: 150, tr: 0.20, ann: 1 },
    { k: 'C', c: 31, n: 50, tr: 0.05, ann: 0 }
  ];
  var EB_AFTER = [0.84, 0.81, 0.80];
  var EB_MAX = 0.05;
  var EB_ACC = EB_G.map(function (g) { return g.c / g.n; });
  var EB_C = sum(EB_G.map(function (g) { return g.c; })), EB_N = sum(EB_G.map(function (g) { return g.n; }));
  var EB_ALL = EB_C / EB_N;
  var ebGap = function (xs) { return Math.max.apply(null, xs) - Math.min.apply(null, xs); };
  var EB_GAP = ebGap(EB_ACC), EB_GAP2 = ebGap(EB_AFTER);
  var EB_PTS = function (g) { return Math.round(g * 100); };
  if (pct(EB_ALL, 1) !== '80.5%' || EB_PTS(EB_GAP) !== 24 || EB_PTS(EB_GAP2) !== 4 || EB_GAP <= EB_MAX || EB_GAP2 > EB_MAX ||
    Math.abs(sum(EB_G.map(function (g) { return g.tr; })) - 1) > 1e-9 || EB_G[0].n / EB_N < 0.66) throw new Error('emotion-bias: data');
  var ebRow = function (id, y, label, small) {
    return I(id, 44, y, '<span class="em3-bl">' + label + ' <small>' + small + '</small></span><span class="em3-bar"><i id="' + id + 'b"></i></span>' +
      '<b class="em3-bv" id="' + id + 'v">–</b>', { w: 372, h: 32, cls: 'em3-prow gray hidden' });
  };
  var ebRows = ids('em3-eb-g', EB_G.length);
  var ebFill = function (a, accs) {
    accs.forEach(function (v, k) { a.css('em3-eb-g' + k + 'b', 'width', pct(v)); a.set('em3-eb-g' + k + 'v', pct(v)); });
  };
  var ebMinI = EB_ACC.indexOf(Math.min.apply(null, EB_ACC)), ebMaxI = EB_ACC.indexOf(Math.max.apply(null, EB_ACC));

  S.push({
    level: 'adv', id: 'emotion-bias', title: 'バイアスと文化の違い', pillar: '公平性', file: 'bias_check.py',
    tag: '全体の正解率が 1 つだけでは、モデルがうまく機能しないグループが隠れてしまうことがあります。<b>スコアをグループ別に分け</b>、原因を突き止め、差が大きいうちはデプロイしません。',
    code: [
      'results = {                  # (correct, total) per group',
      '    "A": (344, 400),',
      '    "B": (108, 150),',
      '    "C": (31, 50),',
      '}',
      'train_share = {"A": 0.75, "B": 0.20, "C": 0.05}',
      '',
      'correct = sum(c for c, n in results.values())',
      'total = sum(n for c, n in results.values())',
      'print(f"overall {correct / total:.1%}")     # 80.5%',
      '',
      'acc = {g: c / n for g, (c, n) in results.items()}',
      'gap = max(acc.values()) - min(acc.values())  # 0.24',
      '',
      '# why: skewed data, labels from one culture,',
      '# and different display rules across cultures',
      'MAX_GAP = 0.05',
      'def deploy_ok(acc):',
      '    return max(acc.values()) - min(acc.values()) <= MAX_GAP',
      '',
      'print(deploy_ok(acc))                       # False: do not ship',
      '# fix: balance data, diverse annotators, retest per group',
      'after = {"A": 0.84, "B": 0.81, "C": 0.80}',
      'print(deploy_ok(after))                     # True: gap 0.04'
    ].join('\n'),
    html: svg() +
      I('em3-eb-res', 30, 14, '<span class="region-l">感情モデル · テスト正解率（例示）</span>', { w: 400, h: 256, cls: 'region hidden' }) +
      ebRow('em3-eb-o', 46, '全体', 'n=' + EB_N) +
      EB_G.map(function (g, k) { return ebRow('em3-eb-g' + k, 104 + k * 42, 'グループ ' + g.k, 'n=' + g.n); }).join('') +
      I('em3-eb-gap', 44, 234, '差: ' + pct(EB_ACC[ebMaxI]) + ' − ' + pct(EB_ACC[ebMinI]) + ' = <b>' + EB_PTS(EB_GAP) + ' ポイント</b>',
        { cls: 'chip red hidden' }) +
      I('em3-eb-gt', 30, 284, '<div class="hd">デプロイゲート · 最大差 ' + EB_PTS(EB_MAX) + ' ポイント</div>' +
        '<div class="field"><i>グループ間の最大差</i><b id="em3-eb-gv">–</b></div>' +
        '<div class="field"><i>判定</i><b id="em3-eb-gd">–</b></div>', { w: 400, cls: 'card gray hidden' }) +
      I('em3-eb-c0', 450, 40, '<div class="hd">1 · 偏った学習データ</div>' +
        '<div class="em3-minis">' + EB_G.map(function (g, k) {
          return '<div class="em3-mini"><span>' + g.k + '</span><span class="em3-bar"><i id="em3-eb-t' + k + '"></i></span>' +
            '<b class="em3-bv">' + pct(g.tr) + '</b></div>';
        }).join('') + '</div>', { w: 320, cls: 'card amber hidden' }) +
      I('em3-eb-c1', 450, 118, '<div class="hd">2 · 1 つの文化に由来するラベル</div>' +
        '<div class="em3-txt"><b>' + EB_G[0].ann + ' 人（10 人中）</b>のアノテーターがグループ A の文化を共有しています。その解釈が「正解」になります。</div>',
        { w: 320, cls: 'card amber hidden' }) +
      I('em3-eb-c2', 450, 210, '<div class="hd">3 · 表示規則の違い</div>' +
        '<div class="em3-txt">感情の表し方の規範は異なります。礼儀としての笑顔が不快感を隠していることもあります。</div>',
        { w: 320, cls: 'card amber hidden' }) +
      I('em3-eb-fx', 450, 302, '<div class="hd">対策</div>' +
        '<div class="em3-txt">データのバランス調整 · 多様なアノテーター · <b>すべてのグループ</b>をテスト · 差が大きいうちはデプロイしない</div>',
        { w: 320, cls: 'card green hidden' }) +
      moral('em3-eb-moral', 398, '平均値 1 つではなく、グループ別に正解率を報告する'),
    steps: [
      { line: [0, 1, 2, 3, 4, 7, 8, 9], say: 'ある感情モデルの正解率は <b>' + pct(EB_ALL, 1) + '</b> です（テストセット: 顔画像 ' + EB_N + ' 枚）。数字は 1 つだけで、すぐにでもリリースできそうに見えます。', run: function (a) {
        a.show('em3-eb-res em3-eb-o');
        a.later(300, function () { a.css('em3-eb-ob', 'width', pct(EB_ALL, 1)); a.set('em3-eb-ov', pct(EB_ALL, 1)); });
      }, wait: 2800 },
      { line: [11], say: 'では、同じ結果をグループ別に分けてみます: <b>' + EB_G.map(function (g, k) { return g.k + ' ' + pct(EB_ACC[k]); }).join(', ') + '</b>。', run: function (a) {
        a.show(ebRows);
        a.later(300, function () { ebFill(a, EB_ACC); });
      }, wait: 2800 },
      { line: [12], say: '差は <b>' + EB_PTS(EB_GAP) + ' ポイント</b>です。平均でこれが見えなかったのは、グループ A がテストセットの ' + pct(EB_G[0].n / EB_N) +
        ' を占めるため、全体の数値がほぼグループ A を測っていたからです。', run: function (a) {
        tone(a, 'em3-eb-g' + ebMinI, 'red'); a.add('em3-eb-g' + ebMinI, 'glow');
        tone(a, 'em3-eb-g' + ebMaxI, 'blue');
        a.show('em3-eb-gap');
      }, wait: 3200 },
      { line: [5], say: '原因 1: <b>偏った学習データ</b>。グループ C は学習用の顔画像の ' + pct(EB_G[2].tr) + ' しかないため、モデルはこのグループについてほとんど学習できていません。', run: function (a) {
        a.rm('em3-eb-g' + ebMinI, 'glow');
        a.show('em3-eb-c0');
        a.later(300, function () { EB_G.forEach(function (g, k) { a.css('em3-eb-t' + k, 'width', pct(g.tr)); }); });
      }, wait: 3000 },
      { line: [14], say: '原因 2: <b>1 つの文化に由来するラベル</b>。アノテーターの大半が同じ文化を共有していると、「正解」は彼らの解釈になります。', run: function (a) {
        a.show('em3-eb-c1');
      }, wait: 3000 },
      { line: [15], say: '原因 3: 感情の表し方に関する社会的な規範である<b>表示規則</b>は、文化によって異なります。同じ感情でも見え方が違い、同じ表情でも意味が異なることがあります。', run: function (a) {
        a.show('em3-eb-c2');
      }, wait: 3600 },
      { line: [16, 17, 18, 20], say: 'デプロイゲートで許容される差は最大 ' + EB_PTS(EB_MAX) + 'ポイントです。 ' + EB_PTS(EB_GAP) + ' ポイントでは不合格です: <b>デプロイしません</b>。', run: function (a) {
        a.show('em3-eb-gt');
        a.set('em3-eb-gv', EB_PTS(EB_GAP) + ' ポイント');
        a.later(400, function () { tone(a, 'em3-eb-gt', 'red'); a.set('em3-eb-gd', '✗ デプロイしない'); });
      }, wait: 3000 },
      { line: [21, 22, 23], say: 'データのバランスを整え、多様なアノテーターを起用し、各グループを再テストすると、差は <b>' + EB_PTS(EB_GAP2) +
        ' ポイント</b>になります。ゲートは通過しますが、リリース後も確認を続けます。', run: function (a) {
        a.show('em3-eb-fx');
        a.hide('em3-eb-gap');
        tone(a, ebRows, 'green');
        ebFill(a, EB_AFTER);
        tone(a, 'em3-eb-gt', 'green');
        a.set('em3-eb-gv', EB_PTS(EB_GAP2) + ' ポイント');
        a.set('em3-eb-gd', '✓ 試験導入可');
      }, wait: 3600 },
      { line: [11, 12], say: '平均値は、モデルがうまく機能しない人々を隠してしまうことがあります。グループごとに測定しましょう。', run: function (a) {
        a.show('em3-eb-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Measuring emotion models ======================= */
  /* 10 short voice clips, labelled by 3 annotators: H happy, N neutral, A angry */
  var ME_CAT = ['H', 'N', 'A'];
  var ME_TONE = { H: 'amber', N: 'gray', A: 'purple' };
  var ME_R = ['HHNANHANHN', 'HNNAHHANNN', 'HNNAHHANHA'].map(function (s) { return s.split(''); });
  var ME_M = 'HNNAHHNNHA'.split('');
  var ME_K = ME_R[0].length;
  var meAgree = function (a, b) { return range(a.length).filter(function (i) { return a[i] === b[i]; }).length / a.length; };
  var meCount = function (xs, c) { return xs.filter(function (x) { return x === c; }).length; };
  var ME_PO = meAgree(ME_R[0], ME_R[1]);
  var ME_PE = sum(ME_CAT.map(function (c) { return meCount(ME_R[0], c) * meCount(ME_R[1], c); })) / (ME_K * ME_K);
  var ME_KAPPA = (ME_PO - ME_PE) / (1 - ME_PE);
  var ME_SOFT = range(ME_K).map(function (i) {
    var v = ME_R.map(function (r) { return r[i]; });
    return ME_CAT.map(function (c) { return meCount(v, c) / ME_R.length; });
  });
  var ME_AMB = range(ME_K).filter(function (i) { return ME_SOFT[i].indexOf(1) < 0; });
  var ME_HARD = meAgree(ME_M, ME_R[0]);
  var ME_CRED = ME_M.map(function (m, i) { return ME_SOFT[i][ME_CAT.indexOf(m)]; });
  var ME_SSC = sum(ME_CRED) / ME_K;
  var ME_MISS = range(ME_K).filter(function (i) { return ME_M[i] !== ME_R[0][i]; });
  var ME_CLEAR = ME_MISS.filter(function (i) { return ME_AMB.indexOf(i) < 0; });
  var meShare = function (r, c) { return num(meCount(ME_R[r], c) / ME_K, 1).replace(/^0/, ''); };
  var ME_PEQ = ME_CAT.map(function (c) { return c + ' ' + meShare(0, c) + '×' + meShare(1, c); }).join(' + ');
  if (num(ME_PO) !== '0.70' || num(ME_PE) !== '0.36' || num(ME_KAPPA) !== '0.53' || ME_AMB.join() !== '1,4,8,9' ||
    num(ME_HARD) !== '0.60' || num(ME_SSC) !== '0.73' || ME_MISS.join() !== '1,4,6,9' || ME_CLEAR.join() !== '6' ||
    ME_PEQ !== 'H .4×.3 + N .4×.5 + A .2×.2') throw new Error('measuring-emotion-models: data');

  var ME_RY = function (k) { return 44 + k * 30; };
  var meLb = function (id, c, extra) { return '<b class="em3-lb ' + ME_TONE[c] + (extra || '') + '" id="' + id + '">' + c + '</b>'; };
  var meFrac = function (v) { return v === 1 ? '1' : v === 0 ? '0' : num(v).replace(/^0/, ''); };
  var meRows = ids('em3-me-row', ME_K);
  var meRow = function (k) {
    return I('em3-me-row' + k, 30, ME_RY(k),
      '<span class="em3-c0">クリップ&nbsp;' + k + '</span>' +
      range(3).map(function (r) { return '<span class="em3-c1">' + meLb('em3-me-l' + r + '-' + k, ME_R[r][k], ' hidden') + '</span>'; }).join('') +
      '<span class="em3-c2 hidden" id="em3-me-a' + k + '">' + (ME_R[0][k] === ME_R[1][k] ? '<i class="em3-ok">✓</i>' : '<i class="em3-no">✗</i>') + '</span>' +
      '<span class="em3-c3"><span class="em3-soft hidden" id="em3-me-s' + k + '">' +
        ME_CAT.map(function (c, j) {
          var v = ME_SOFT[k][j];
          return '<i class="' + ME_TONE[c] + '" id="em3-me-s' + k + '-' + j + '">' + (v ? c + ' ' + meFrac(v) : '') + '</i>';
        }).join('') + '</span></span>' +
      '<span class="em3-c1">' + meLb('em3-me-p' + k, ME_M[k], ' hidden') + '</span>' +
      '<span class="em3-c4 hidden" id="em3-me-c' + k + '">+' + meFrac(ME_CRED[k]) + '</span>',
      { w: 486, h: 26, cls: 'em3-trow hidden' });
  };
  var meLabels = function (r) { return range(ME_K).map(function (k) { return 'em3-me-l' + r + '-' + k; }); };
  var meSoftFill = function (a) {
    range(ME_K).forEach(function (k) { ME_CAT.forEach(function (c, j) { a.css('em3-me-s' + k + '-' + j, 'width', pct(ME_SOFT[k][j], 2)); }); });
  };

  S.push({
    level: 'adv', id: 'measuring-emotion-models', title: '感情モデルの評価', pillar: '評価順序', file: 'agreement.py',
    tag: '感情の判断は人によって分かれます。それを<b>一致率</b>と<b>コーエンのカッパ</b>で測り、<b>ソフトラベル</b>として残し、どのモデルもそれを超えられないと考えましょう。',
    code: [
      'from collections import Counter',
      '# 10 short voice clips, labelled by 3 people',
      'r1 = list("HHNANHANHN")    # H happy, N neutral, A angry',
      'r2 = list("HNNAHHANNN")',
      'r3 = list("HNNAHHANHA")',
      '',
      'def agree(a, b):',
      '    return sum(x == y for x, y in zip(a, b)) / len(a)',
      '',
      'def kappa(a, b):',
      '    po = agree(a, b)                            # 0.70 observed',
      '    ca, cb, n = Counter(a), Counter(b), len(a)',
      '    pe = sum(ca[k] * cb[k] for k in ca) / n**2  # 0.36 chance',
      '    return (po - pe) / (1 - pe)                 # 0.53 moderate',
      '',
      'def soft(i):                                    # label distribution',
      '    votes = Counter([r1[i], r2[i], r3[i]])',
      '    return {k: v / 3 for k, v in votes.items()}',
      '',
      'model = list("HNNAHHNNHA")',
      'hard = agree(model, r1)                         # 0.60',
      'credit = [soft(i).get(m, 0) for i, m in enumerate(model)]',
      'soft_score = sum(credit) / len(model)           # 0.73',
      '# ceiling: against one person, a model cannot honestly',
      '# beat how often people agree with each other (0.70)'
    ].join('\n'),
    html: svg() +
      I('em3-me-th', 38, 20, '<span class="em3-c0">クリップ</span><span class="em3-c1">R1</span><span class="em3-c1">R2</span><span class="em3-c1">R3</span>' +
        '<span class="em3-c2" id="em3-me-ha">R1=R2</span><span class="em3-c3" id="em3-me-hs">ソフトラベル（3 票）</span>' +
        '<span class="em3-c1" id="em3-me-hm">モデル</span><span class="em3-c4" id="em3-me-hc">得点</span>', { w: 480, cls: 'em3-th hidden' }) +
      range(ME_K).map(meRow).join('') +
      I('em3-me-key', 30, 350, '<div class="em3-key">' + meLb('em3-me-k0', 'H') + '喜び ' + meLb('em3-me-k1', 'N') + '中立 ' +
        meLb('em3-me-k2', 'A') + '怒り · R1–R3 = 3 人のアノテーター</div>', { w: 486, cls: 'hidden' }) +
      I('em3-me-kp', 530, 40, '<div class="hd">コーエンのカッパ · R1 vs R2</div>' +
        '<div class="field"><i>観測一致率 p<sub>o</sub></i><b id="em3-me-po">–</b></div>' +
        '<div class="field"><i>偶然一致率 p<sub>e</sub></i><b id="em3-me-pe">–</b></div>' +
        '<div class="em3-eq hidden" id="em3-me-peq">' + ME_PEQ + '</div>' +
        '<div class="field"><i>カッパ κ</i><b id="em3-me-k">–</b></div>' +
        '<div class="em3-eq hidden" id="em3-me-kq">(p<sub>o</sub> − p<sub>e</sub>) / (1 − p<sub>e</sub>)</div>', { w: 240, cls: 'card blue hidden' }) +
      I('em3-me-sc', 530, 232, '<div class="hd">モデルの採点</div>' +
        '<div class="field"><i>R1 のみと比較（ハード）</i><b id="em3-me-sh">–</b></div>' +
        '<div class="field"><i>ソフトラベルスコア</i><b id="em3-me-ss">–</b></div>' +
        '<div class="field" id="em3-me-sf"><i>人間: R1 vs R2</i><b id="em3-me-sa">–</b></div>', { w: 240, cls: 'card purple hidden' }) +
      I('em3-me-cl', 30, 346, '人間同士の一致率が<b>上限</b>です。1 人のラベルに対してそれをはるかに超えるスコアが出るなら、その人を真似ているだけです。',
        { w: 486, cls: 'em3-note amber hidden' }) +
      moral('em3-me-moral', 398, 'モデルの確かさは、ラベルを付けた人間の確かさを超えない'),
    steps: [
      { line: [1, 2], say: '10 本の短い音声クリップがあります。アノテーター R1 が聞いて、それぞれに<b>happy（喜び）</b>、<b>neutral（中立）</b>、<b>angry（怒り）</b>のラベルを付けます。', run: function (a) {
        a.show('em3-me-th em3-me-key');
        a.show(meRows);
        a.later(300, function () { a.show(meLabels(0)); });
      }, wait: 2600 },
      { line: [3, 4], say: 'さらに 2 人が<b>同じ</b>クリップにラベルを付けます。<b>' + ME_AMB.length + ' / ' + ME_K + '</b> のクリップでは、3 人の判断が一致しません。', run: function (a) {
        a.show(meLabels(1));
        a.later(400, function () { a.show(meLabels(2)); });
        a.later(800, function () { a.add(ME_AMB.map(function (k) { return 'em3-me-row' + k; }), 'em3-amb'); });
      }, wait: 3000 },
      { line: [6, 7], say: '単純な<b>一致率</b>: R1 と R2 が一致するのは ' + Math.round(ME_PO * ME_K) + ' / ' + ME_K + ' クリップなので、p<sub>o</sub> = <b>' + num(ME_PO) + '</b>。', run: function (a) {
        a.show('em3-me-kp');
        a.show(ids('em3-me-a', ME_K));
        a.later(400, function () { a.set('em3-me-po', num(ME_PO)); });
      }, wait: 2800 },
      { line: [11, 12], say: 'ただし、一致の一部は<b>偶然</b>によるものです。各人が各ラベルを使う頻度から: p<sub>e</sub> = ' + ME_PEQ + ' = <b>' + num(ME_PE) + '</b>。', run: function (a) {
        a.show('em3-me-peq');
        a.set('em3-me-pe', num(ME_PE));
      }, wait: 3400 },
      { line: [9, 13], say: '<b>コーエンのカッパ</b>は、偶然を超えた一致だけを残します: (' + num(ME_PO) + ' − ' + num(ME_PE) + ') / (1 − ' + num(ME_PE) + ') = <b>' +
        num(ME_KAPPA) + '</b>。「中程度」にすぎません。', run: function (a) {
        a.show('em3-me-kq');
        a.set('em3-me-k', num(ME_KAPPA) + ' · 中程度');
        tone(a, 'em3-me-kp', 'amber');
      }, wait: 3200 },
      { line: [15, 16, 17], say: 'ですから、「真の」感情を 1 つに決めつけないでください。<b>ソフトラベル</b>は票をそのまま残します: クリップ 1 は <b>N ' + meFrac(ME_SOFT[1][1]) + '</b>, <b>H ' +
        meFrac(ME_SOFT[1][0]) + '</b>。', run: function (a) {
        a.show(ids('em3-me-s', ME_K));
        a.later(300, function () { meSoftFill(a); });
      }, wait: 3200 },
      { line: [19, 20], say: 'モデルを R1 のラベルだけで採点すると、外れは ' + ME_MISS.length + ' クリップとなり、ハードな正解率はわずか <b>' + num(ME_HARD) + '</b>。', run: function (a) {
        a.show('em3-me-sc');
        a.show(ids('em3-me-p', ME_K));
        tone(a, 'em3-me-sc', 'purple');
        ME_MISS.forEach(function (k) { a.add('em3-me-p' + k, 'em3-hi'); tone(a, 'em3-me-p' + k, 'red'); });
        a.later(400, function () { a.set('em3-me-sh', num(ME_HARD)); });
      }, wait: 3000 },
      { line: [21, 22], say: 'ソフトラベルでは、各回答がそれを選んだ人の割合だけ得点になります。スコア: <b>' + num(ME_SSC) + '</b>。明確な誤りは、クリップ ' +
        ME_CLEAR.join(', ') + ' — 3 人全員が angry と判断したもの — だけです。', run: function (a) {
        a.show(ids('em3-me-c', ME_K));
        ME_MISS.forEach(function (k) { if (ME_CLEAR.indexOf(k) < 0) tone(a, 'em3-me-p' + k, 'blue'); });
        a.add('em3-me-row' + ME_CLEAR[0], 'glow');
        a.set('em3-me-ss', num(ME_SSC));
      }, wait: 3600 },
      { line: [23, 24], say: '注意深い 2 人でも、一致するのは <b>' + pct(ME_PO) + '</b> にすぎません。1 人のラベルに対してそれをはるかに上回ると主張するモデルは、感情ではなくその人を学習しています。', run: function (a) {
        a.rm('em3-me-row' + ME_CLEAR[0], 'glow');
        a.set('em3-me-sa', num(ME_PO));
        a.add('em3-me-sf', 'em3-hi');
        a.hide('em3-me-key'); a.show('em3-me-cl');
      }, wait: 3600 },
      { line: [12, 13], say: 'モデルを測る前に、人間同士がどれだけ一致するかを測りましょう。', run: function (a) {
        a.show('em3-me-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mood-tracking': {
      facts: [
        ['感情価（valence）', '物事がどれだけネガティブ／ポジティブに聞こえるかを示し、多くの場合 −1 から +1 で表します。覚醒度（arousal、穏やか ↔ 興奮）と組み合わせると、一般的な 2 軸の感情「円環モデル（circumplex model）」になります'],
        ['EMA', '<code>s = α·x + (1 − α)·s_prev</code>。k 件前のメッセージのスコアには重み <code>α(1 − α)^k</code> がかかるため、古いメッセージの影響はなめらかに薄れていきます'],
        ['α の選び方', 'α が大きい（0.6–0.8）と反応は速いもののノイズが残り、α が小さい（0.1–0.3）となめらかですが、本当の変化に気づくのが遅れます'],
        ['移動平均', '直近 k 個のスコアを等しく重み付けします。本当の変化に対して約 (k − 1) / 2 メッセージ遅れ、古いスコアは突然切り捨てられます'],
        ['連続回数（ラン長）', 'N 回連続を条件にする（または「オン」と「オフ」で別々のしきい値を使う、いわゆるヒステリシス）ことで、アラートが点いたり消えたりするのを防げます']
      ],
      pitfalls: [
        '1 件のメッセージだけで対応すること。皮肉、打ち間違い、引用、冗談はどれも単発のネガティブなスパイクを生みます。',
        'スコアを本人の感情として読むこと。測っているのは<b>言葉</b>であり、診断ではありません。診断として提示してはいけません。',
        '感情が誰に向いているかを混同すること。「自分に本当に腹が立つ」と「あなたに腹が立つ」はスコアが似ていても、必要な対応は異なります。',
        '同意なしに気分の履歴を保存すること。感情データは多くの法律でセンシティブな個人データとされ、明確な目的と保存期間の制限が必要です。'
      ],
      uses: [
        'サポートチャット: いら立った顧客があきらめる前に担当者へ引き継ぐ。',
        '集計ダッシュボード: ある製品についての会話の雰囲気が、数週間でどう変化するかを把握する。',
        '口調やペースを調整する音声アシスタントや学習アプリ。ただし、ユーザーがそれを知っていて、簡単にオプトアウトできることが前提です。'
      ],
      interview: [
        { q: 'ライブチャットには EMA と単純移動平均のどちらを使いますか？', a: '通常は EMA です。直前のトレンド値（1 つの数値）だけを覚えておけばよく、最近のメッセージに最も強く反応し、ウィンドウの明確な境界もありません。移動平均は説明しやすく、直近 k 件のメッセージを等しく扱います。' },
        { q: 'α とアラートのルールはどのように選びますか？', a: '過去の会話に、重視する結果（たとえばエスカレーション）をラベル付けし、いくつかの α、しきい値、連続回数を試します。本当の低下を早く捉え、誤警報が少ない設定を選び、ユーザーグループごとに個別に確認します。' },
        { q: 'アラートが発火したら、システムは何をすべきですか？', a: 'リスクが低く役に立つことです。謝罪する、説明を簡単にする、担当者への引き継ぎを提案する、などです。ユーザーにどう感じているかを告げたり、重大な判断を下したり、同意なしに気分のラベルを保存したりしてはいけません。' }
      ]
    },

    'emotion-bias': {
      facts: [
        ['層別評価（disaggregated evaluation）', '正解率（と誤りの種類）を、1 つの平均だけでなくグループごとに分けて報告します'],
        ['表示規則（display rules）', 'いつ、どれだけ強く感情を表すかについての社会的な規範。文化、場面、人によって異なります'],
        ['表情はあいまい', '大規模なレビュー（Barrett et al., 2019）によると、顔の動きは一般に考えられているほど確実にも普遍的にも感情を示さないことがわかりました'],
        ['小さなグループは誤差が大きい', 'n = 50 でのグループ C の 62% は、95% 信頼区間がおよそ ±13 ポイントあります。グループごとに十分なテストデータを集めましょう'],
        ['規制', 'EU AI 法は、医療上または安全上の理由を除き、職場や教育機関で感情を推定する AI を禁止しています']
      ],
      pitfalls: [
        '全体の数値だけでリリースすること。全体の数値は最大のグループに左右されます。',
        'ごく少数の例しかないグループをテストし、その結果を正確なものとして扱うこと。',
        'データのバランスは整えても、ラベルは 1 つの文化に由来したままにすること。ラベルのバイアスは残ります。',
        'ゲートを通過すれば用途として問題ないと考えること。顔から人を採用、取り締まり、評価することは、正解率が等しくてもリスクがあります。'
      ],
      uses: [
        'グループ別の正解率、使用したデータ、モデルが適さない用途を記載したモデルカード。',
        'リリースチェックリストに組み込んだ公平性監査とデプロイゲート。',
        '調達時のレビュー: 感情 API を購入する前に、ベンダーにグループ別のテスト結果を求める。'
      ],
      interview: [
        { q: '全体の正解率は 80.5% です。なぜそれだけでは不十分なのですか？', a: '平均はグループの規模で重み付けされます。1 つのグループがテストセットの 3 分の 2 を占めると、平均はほぼそのグループを反映し、より小さなグループのはるかに悪い結果を隠してしまうことがあります。' },
        { q: '文化的なグループ間で正解率の差が生じる原因を 3 つ挙げてください。', a: '1 つのグループに偏った学習データ、1 つの文化のアノテーターが付けたラベル（その解釈が正解になる）、そして表示規則の違い（同じ表情がどこでも同じ意味とは限らない）です。' },
        { q: '差を埋められない場合はどうしますか？', a: 'その用途ではデプロイしません。範囲を絞る、人間が判断に関与する（ヒューマン・イン・ザ・ループ）、または感情の推定に頼らない方法を選ぶ、のいずれかを行い、その制約を文書に残します。' }
      ]
    },

    'measuring-emotion-models': {
      facts: [
        ['コーエンのカッパ（Cohen’s kappa）', '<code>κ = (p_o − p_e) / (1 − p_e)</code>: 1 は完全な一致、0 は偶然と変わらないことを表します'],
        ['おおよその目安', 'Landis & Koch（1977）: 0.41–0.60 は中程度、0.61–0.80 はかなりの一致、0.80 超はほぼ完全な一致'],
        ['評価者が 3 人以上の場合', 'Fleiss のカッパ、または欠損ラベルにも対応できる Krippendorff のアルファを使います'],
        ['ソフトラベル', '票の割合（例: N 0.67、H 0.33）を保持し、その分布に対する交差エントロピーで学習します'],
        ['上限', '感情ラベルに関する人間同士の一致は、特に微妙な感情や入り混じった感情では、中程度にとどまることがよくあります']
      ],
      pitfalls: [
        '生の一致率だけを報告すること。非常によく使われるラベルが 1 つあると、いい加減な評価者 2 人でも偶然によって高く一致することがあります。',
        '多数決をとって票を捨ててしまうこと。あいまいなクリップでも、モデルが誤った確信を学習してしまいます。',
        '同じアノテーターのラベルを学習とテストの両方に使い、人間同士の一致を上回る正解率を喜ぶこと。',
        'ラベルを話し手の本当の感情として扱うこと。ラベルは聞き手が<b>知覚した</b>ものです。'
      ],
      uses: [
        'アノテーションプロジェクト: パイロットバッチでカッパを測り、すべてにラベルを付ける前にガイドラインを修正する。',
        'ベンチマーク: モデルのスコアと並べて人間同士の一致率を報告し、読者に上限がわかるようにする。',
        '学習: ソフトラベルとラベルスムージングにより、より適切に較正された感情分類器が得られる。'
      ],
      interview: [
        { q: 'なぜ一致率（%）ではなくカッパを使うのですか？', a: '一致率は偶然に起こる一致も数えてしまいます。カッパは各評価者のラベル頻度から予想される一致を差し引くため、実際の一致がどれだけあるかがわかります。' },
        { q: 'ソフトラベルとは何で、どのような場合に役立ちますか？', a: 'クラス上の分布で、たとえば各クラスを選んだアノテーターの割合です。タスクが本質的にあいまいな場合に役立ちます。不一致を隠さずに残せるからです。' },
        { q: 'あるベンダーが感情認識の正解率 97% をうたっています。何を確認しますか？', a: '誰のラベルに対する正解率か、アノテーター同士がどの程度一致していたか、どのデータとどのグループで測ったか、クリップが俳優による演技か自然なものか、です。人間同士の一致率を大きく上回るスコアは、たいてい簡単な演技データか、リークのあるテストセットを意味します。' }
      ]
    }
  });
})();
