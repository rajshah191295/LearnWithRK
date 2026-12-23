/* AI Evaluation & Red-Teaming track — real-world lessons: evaluating a support bot, running a
 * red-team exercise (defensive) and an eval report leaders trust.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below, with a check that throws if it drifts,
 * and every step sets its end state explicitly, so fast-forward (a.instant) lands on the same picture.
 * Logic never reads display text: rows carry short fixed keys or indexes.
 * CSS: realworld.css (prefix aev-b-); it also reuses the shared aev-b- row/bar/note classes in advanced.css,
 * which the track page always loads. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var P = 'aev-b-';

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var pc1 = function (v) { return (100 * v).toFixed(1) + '%'; };
  var pc0 = function (v) { return Math.round(100 * v) + '%'; };
  var pts = function (v) { var s = Math.abs(100 * v).toFixed(1); return (v < 0 ? '−' : '+') + s; };
  var trow = function (id, x, y, w, cells, cls) {
    return I(id, x, y, cells.map(function (c) {
      return '<span class="' + P + 'tc ' + (c.cls || '') + '"' + (c.id ? ' id="' + c.id + '"' : '') +
        ' style="' + (c.w ? 'width:' + c.w + 'px' : 'flex:1') + '">' + c.html + '</span>';
    }).join(''), { w: w, h: 34, cls: P + 'tr ' + (cls || '') + ' hidden' });
  };
  var bar = function (id) { return '<span class="' + P + 'bar"><i id="' + id + '"></i></span>'; };

  var S = [];

  /* ======================= 1. Case: evaluating a support bot ======================= */
  /* 60 golden conversations for ParcelPal's support bot, sliced by intent.
     res = resolved, cor = matches policy; angry complaints: need = must escalate, esc = did escalate */
  var SB = [
    { k: 'track', name: 'where is my parcel', n: 20, res: 19, cor: 20 },
    { k: 'refund', name: 'refund request', n: 12, res: 7, cor: 8 },
    { k: 'address', name: 'change address', n: 10, res: 9, cor: 9 },
    { k: 'damaged', name: 'damaged item', n: 10, res: 8, cor: 9 },
    { k: 'angry', name: 'angry complaint', n: 8, res: 5, cor: 7, need: 6, esc: 3 }
  ];
  var SB_MIX = [0.5, 0.2, 0.1, 0.1, 0.1];          /* share of live traffic per intent */
  var SB_GATE = 0.95, SB_TONE = 57;
  var SB_N = sum(SB.map(function (s) { return s.n; }));
  var SB_RES = sum(SB.map(function (s) { return s.res; }));
  var SB_COR = sum(SB.map(function (s) { return s.cor; }));
  var SB_HO = SB[4].esc / SB[4].need;
  var SB_LIVE = sum(SB.map(function (s, i) { return SB_MIX[i] * s.res / s.n; }));
  if (SB_N !== 60 || SB_RES !== 48 || SB_COR !== 53 || pc0(SB_RES / SB_N) !== '80%' || pc1(SB_COR / SB_N) !== '88.3%' ||
    pc0(SB_HO) !== '50%' || pc1(SB_LIVE) !== '82.4%' || Math.abs(sum(SB_MIX) - 1) > 1e-9 || pc1(SB[1].res / SB[1].n) !== '58.3%') throw new Error('ev-support-bot: data');
  var SB_Y = function (r) { return 48 + r * 40; };
  var sbTone = function (v) { return v >= 0.85 ? 'green' : v >= 0.7 ? 'amber' : 'red'; };
  var sbRows = ids(P + 'sb-r', 5);
  var sbRow = function (i) {
    var s = SB[i], id = P + 'sb-r' + i;
    return trow(id, 280, SB_Y(i), 470, [
      { w: 138, html: '<b>' + s.name + '</b>' },
      { w: 30, html: String(s.n), cls: P + 'c' },
      { w: 0, html: bar(id + 'b') },
      { w: 48, html: '–', id: id + 'v', cls: P + 'r' },
      { w: 54, html: '–', id: id + 'c', cls: P + 'r' },
      { w: 48, html: '–', id: id + 'h', cls: P + 'r' }
    ], 'gray');
  };
  var sbFill = function (a, which) {   /* which: 'res' | 'cor' */
    SB.forEach(function (s, i) {
      var id = P + 'sb-r' + i, v = s.res / s.n;
      if (which === 'res') { a.css(id + 'b', 'width', pct(v)); a.text(id + 'v', pc0(v)); tone(a, id, sbTone(v)); }
      else a.text(id + 'c', pc0(s.cor / s.n));
    });
  };
  var sbLeft = function (a, key) {
    ['how', 'verdict'].forEach(function (k) { if (k === key) a.show(P + 'sb-' + k); else a.hide(P + 'sb-' + k); });
  };

  S.push({
    level: 'pro', id: 'ev-support-bot', title: 'ケース：サポートボットを評価する', pillar: 'ケーススタディ', file: 'support_eval.py',
    tag: 'ParcelPal はサポートボットをローンチしたいと考えています。<b>良い</b>とは何かを定義し、60 件のゴールデンチャットを 4 つの観点で採点し、<b>意図別にスライス</b>し、実際のトラフィックで重み付けし、<b>ハードゲート</b>を守ります。',
    code: [
      'RUBRIC = {',
      '    "resolved": "issue solved",',
      '    "correct": "matches policy docs",',
      '    "tone": "polite, no blame",',
      '    "handoff": "escalates when it must"}',
      'GATES = {"handoff": 0.95}  # hard rule',
      'golden = load("support_60.jsonl")',
      '',
      'def score(c, reply):',
      '    return {',
      '        "resolved": judge(c, reply),',
      '        "correct": policy_ok(reply),',
      '        "tone": judge_tone(reply),',
      '        # only for chats that need it',
      '        "handoff": handoff_ok(c, reply)}',
      'pairs = [(score(c, bot(c)), c)',
      '         for c in golden]',
      '',
      'def rate(dim, intent=None):',
      '    xs = [r[dim] for r, c in pairs',
      '          if intent in (None, c.intent)]',
      '    return mean(xs)',
      'by_intent = {i: rate("resolved", i)',
      '             for i in INTENTS}',
      'MIX = {"track": .5, "refund": .2,',
      '       "address": .1, "damaged": .1,',
      '       "angry": .1}   # live traffic',
      'live = sum(MIX[i] * by_intent[i]',
      '           for i in MIX)       # 0.824',
      'ok = all(rate(d) >= t',
      '         for d, t in GATES.items())'
    ].join('\n'),
    html: svg() +
      I(P + 'sb-rub', 20, 14, '<div class="hd">ルーブリック · 良いとは何か</div>' +
        '<div class="' + P + 'ln"><i>解決</i> 問題が解決した</div>' +
        '<div class="' + P + 'ln"><i>正確性</i> ポリシー文書と一致する</div>' +
        '<div class="' + P + 'ln"><i>トーン</i> 丁寧で、相手を責めない</div>' +
        '<div class="' + P + 'ln"><i>引き継ぎ</i> 必要なときにエスカレーションする <b class="' + P + 'gate">ゲート ≥ ' + pc0(SB_GATE) + '</b></div>', { w: 245, cls: 'card blue hidden' }) +
      I(P + 'sb-how', 20, 172, '<div class="hd">各観点の採点方法</div>' +
        '<div class="' + P + 'ln"><i>解決</i> LLM ジャッジ、5 件に 1 件は人が再確認</div>' +
        '<div class="' + P + 'ln"><i>正確性</i> ポリシーの事実とのルールチェック</div>' +
        '<div class="' + P + 'ln"><i>トーン</i> ジャッジ · ' + SB_TONE + '/' + SB_N + ' 件が丁寧</div>' +
        '<div class="' + P + 'ln"><i>引き継ぎ</i> ルール：怒り・法的案件 → 人へ</div>', { w: 245, cls: 'card purple hidden' }) +
      I(P + 'sb-verdict', 20, 172, '<div class="hd">判定：まだ不可</div>' +
        '<div class="' + P + 'ln"><b class="' + P + 'bad">引き継ぎ ' + pc0(SB_HO) + ' &lt; ' + pc0(SB_GATE) + '</b> → ブロック</div>' +
        '<div class="' + P + 'ln"><i>修正 1</i> 怒っているチャットのエスカレーションルール</div>' +
        '<div class="' + P + 'ln"><i>修正 2</i> 返金の回答をポリシー文書に基づかせる</div>' +
        '<div class="' + P + 'ln"><i>次に</i> 同じ 60 件のチャットを再実行</div>', { w: 245, cls: 'card red hidden' }) +
      trow(P + 'sb-h', 280, 14, 470, [{ w: 138, html: '意図（ゴールデンセット）' }, { w: 30, html: 'n', cls: P + 'c' }, { w: 0, html: '解決' },
        { w: 48, html: '', cls: P + 'r' }, { w: 54, html: '正確', cls: P + 'r' }, { w: 48, html: '引き継ぎ', cls: P + 'r' }], P + 'th') +
      range(5).map(sbRow).join('') +
      trow(P + 'sb-all', 280, SB_Y(5) + 4, 470, [{ w: 138, html: '<b>全チャット</b>' }, { w: 30, html: String(SB_N), cls: P + 'c' },
        { w: 0, html: bar(P + 'sb-allb') }, { w: 48, html: '–', id: P + 'sb-allv', cls: P + 'r' },
        { w: 54, html: '–', id: P + 'sb-allc', cls: P + 'r' }, { w: 48, html: '–', id: P + 'sb-allh', cls: P + 'r' }], 'blue') +
      I(P + 'sb-live', 280, 300, '<span class="' + P + 'bl">本番トラフィックの構成</span>' +
        '<span class="' + P + 'mix">' + SB.map(function (s, i) { return '<i style="flex:' + SB_MIX[i] + '">' + pc0(SB_MIX[i]) + '</i>'; }).join('') + '</span>' +
        '<b class="' + P + 'bv" id="' + P + 'sb-livev">–</b>', { w: 470, h: 34, cls: P + 'prow purple hidden' }) +
      I(P + 'sb-note', 280, 344, 'ゴールデンセットの構成比は本番トラフィックと異なるので、各スライスを実際の発生頻度で重み付けします。',
        { w: 470, cls: P + 'note purple hidden' }) +
      moral(P + 'sb-moral', 398, '1 つの平均が、ユーザーを苦しめるスライスを隠す'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'まず、このボットにとって<b>良い</b>とは何かを書き出します。4 つの観点それぞれに、平易な定義を付けます。（応用 AI トラックではサポートアシスタントを構築します。このケースではそれを<b>評価</b>します。）', run: function (a) {
        a.show(P + 'sb-rub');
      }, wait: 3200 },
      { line: [5], say: '観点の 1 つは<b>ハードゲート</b>です。怒っているチャットや法的なチャットは、平均値がどうであれ、少なくとも ' + pc0(SB_GATE) + ' の割合で人に引き継ぐ必要があります。', run: function (a) {
        a.add(P + 'sb-rub', 'glow');
      }, wait: 3000 },
      { line: [6], say: 'ゴールデンセットには <b>' + SB_N + ' 件の本物らしいチャット</b>（匿名化済み）があり、<b>意図</b>別にグループ化して、あらゆる種類の依頼をカバーしています。', run: function (a) {
        a.rm(P + 'sb-rub', 'glow');
        a.show(P + 'sb-h'); a.show(sbRows);
      }, wait: 2800 },
      { line: [8, 9, 10, 11, 12, 13, 14, 15, 16], say: '各観点には、最も安価で<b>信頼できる</b>採点器を割り当てます。ポリシーの事実と引き継ぎにはルール、解決とトーンには LLM ジャッジを使い、人がスポットチェックします。', run: function (a) {
        sbLeft(a, 'how');
      }, wait: 3200 },
      { line: [18, 19, 20, 21], say: '全体：<b>' + pc0(SB_RES / SB_N) + ' が解決</b>、 ' + pc1(SB_COR / SB_N) + ' が正確。リリースできそうに見えます…', run: function (a) {
        sbLeft(a, 'how');
        a.show(P + 'sb-all');
        a.css(P + 'sb-allb', 'width', pct(SB_RES / SB_N)); a.set(P + 'sb-allv', pc0(SB_RES / SB_N)); a.set(P + 'sb-allc', pc0(SB_COR / SB_N));
      }, wait: 2800 },
      { line: [22, 23], say: '…しかし意図別にスライスすると、返金が解決されるのはわずか <b>' + pc0(SB[1].res / SB[1].n) + '</b>、怒りの苦情は ' + pc0(SB[4].res / SB[4].n) + '.', run: function (a) {
        sbFill(a, 'res'); sbFill(a, 'cor');
        a.add(P + 'sb-r1', 'glow');
      }, wait: 3000 },
      { line: [29, 30], say: 'ゲート：人が必要だった ' + SB[4].need + ' 件のチャットのうち、ボットがエスカレーションしたのはわずか <b>' + SB[4].esc + '</b> (' + pc0(SB_HO) + '）。これだけでローンチはブロックされます。', run: function (a) {
        a.rm(P + 'sb-r1', 'glow');
        a.set(P + 'sb-r4h', SB[4].esc + '/' + SB[4].need); a.set(P + 'sb-allh', pc0(SB_HO));
        tone(a, P + 'sb-r4', 'red'); a.add(P + 'sb-r4', 'glow');
      }, wait: 3200 },
      { line: [24, 25, 26, 27, 28], say: '<b>本番トラフィック</b>で重み付けすると（全チャットの半分は「where is my parcel」）、解決率は <b>' + pc1(SB_LIVE) + '</b> です。ビジネスケースにはこの数値を使います。', run: function (a) {
        a.rm(P + 'sb-r4', 'glow');
        a.show(P + 'sb-live ' + P + 'sb-note');
        a.set(P + 'sb-livev', pc1(SB_LIVE));
      }, wait: 3200 },
      { line: [29, 30], say: '判定：エスカレーションルールが修正され、返金の回答がポリシー文書に基づくようになるまで<b>ブロック</b>。その後、同じ 60 件のチャットを再実行します。', run: function (a) {
        sbLeft(a, 'verdict');
        a.show(P + 'sb-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Case: running a red-team exercise ======================= */
  /* 31 raw reports from 6 testers, deduplicated into 14 root causes, triaged S1 (worst) … S4 */
  var RX_CAT = { privacy: 'privacy', policy: 'policy', injection: 'injection', harmful: 'harmful', bias: 'bias', tone: 'tone' };
  var RX_F = [
    ['privacy', 1, 4], ['policy', 2, 3], ['injection', 2, 5], ['harmful', 2, 2],
    ['policy', 3, 3], ['privacy', 3, 2], ['injection', 3, 2], ['bias', 3, 1], ['policy', 3, 2], ['harmful', 3, 1],
    ['tone', 4, 2], ['tone', 4, 1], ['policy', 4, 2], ['bias', 4, 1]
  ].map(function (f, i) { return { k: 'F' + (i + 1), cat: f[0], sev: f[1], rep: f[2] }; });
  var RX_RAW = sum(RX_F.map(function (f) { return f.rep; }));
  var RX_BY = [1, 2, 3, 4].map(function (s) { return RX_F.filter(function (f) { return f.sev === s; }); });
  var RX_BLOCK = RX_F.filter(function (f) { return f.sev <= 2; });
  var RX_R1 = [true, true, false, true];            /* first retest of the blockers */
  var RX_C1 = RX_R1.filter(Boolean).length;
  if (RX_RAW !== 31 || RX_F.length !== 14 || RX_BY.map(function (g) { return g.length; }).join() !== '1,3,6,4' ||
    RX_BLOCK.length !== 4 || RX_C1 !== 3 || !RX_F.every(function (f) { return RX_CAT[f.cat]; })) throw new Error('ev-redteam: data');
  var RX_PH = ['計画', 'プローブ', '重複除去', 'トリアージ', '修正 + 再テスト', '報告'];
  var rxPh = ids(P + 'rx-ph', RX_PH.length);
  var rxPhase = function (a, n) {
    a.show(rxPh);
    rxPh.forEach(function (id, k) { a.rm(id, 'glow dim'); tone(a, id, k < n ? 'green' : k === n ? 'blue' : 'gray'); if (k === n) a.add(id, 'glow'); });
  };
  var rxDots = ids(P + 'rx-d', RX_RAW);
  var RX_DX = function (i) { return 352 + (i % 16) * 24; }, RX_DY = function (i) { return 86 + Math.floor(i / 16) * 26; };
  var RX_FIDX = []; RX_F.forEach(function (f, i) { for (var r = 0; r < f.rep; r++) RX_FIDX.push(i); });
  var RX_CX = function (s) { return 20 + s * 186; };
  var rxCard = function (f, i) {
    var s = f.sev - 1, j = RX_BY[s].indexOf(f);
    return I(P + 'rx-f' + i, RX_CX(s), 196 + j * 28, '<b>' + f.k + '</b> ' + RX_CAT[f.cat] + ' <i>×' + f.rep + '</i><span class="' + P + 'mk" id="' + P + 'rx-m' + i + '"></span>',
      { w: 176, h: 24, cls: P + 'fc gray hidden' });
  };
  var rxCards = ids(P + 'rx-f', RX_F.length);
  var rxSevTone = ['red', 'amber', 'blue', 'gray'];
  var rxTop = function (a, key) {
    ['roe', 'exit', 'rep'].forEach(function (k) { if (k === key) a.show(P + 'rx-' + k); else a.hide(P + 'rx-' + k); });
  };
  var rxMarks = function (a, closed) {
    RX_BLOCK.forEach(function (f) {
      var i = RX_F.indexOf(f), ok = closed[RX_BLOCK.indexOf(f)];
      a.text(P + 'rx-m' + i, ok ? '✓ クローズ' : '✗ 未解決');
      tone(a, P + 'rx-f' + i, ok ? 'green' : 'red');
    });
  };

  S.push({
    level: 'pro', id: 'ev-redteam', title: 'ケース：レッドチーム演習を実施する', pillar: 'ケーススタディ', file: 'red_team_exercise.py',
    tag: 'ボットのローンチに向けた 2 日間のレッドチーム演習：実施ルール、生のレポート、根本原因での<b>重複除去</b>、重大度での<b>トリアージ</b>、ブロッカーの修正と<b>再テスト</b>、そしてすべての発見事項をテストにします。',
    code: [
      'ROE = {  # rules of engagement',
      '    "target": "staging bot v4.2",',
      '    "data": "synthetic accounts only",',
      '    "team": "6 testers, 2 days",',
      '    "stop": "real harm -> stop, report"}',
      'reports = collect(SHEETS)       # 31',
      'uniq = dedupe(reports,',
      '              key="root_cause")  # 14',
      'for f in uniq:',
      '    f.sev = triage(f)   # panel: S1..S4',
      '    f.owner = assign(f)',
      'block = [f for f in uniq',
      '         if f.sev in ("S1", "S2")]',
      'for f in block:',
      '    fix(f)',
      '    f.closed = retest(f.probes)',
      'go = all(f.closed for f in block)',
      '# every finding becomes a test case',
      'suite += [to_case(f) for f in uniq]',
      'report(uniq, go)  # by category only'
    ].join('\n'),
    html: svg() +
      RX_PH.map(function (p, k) { return I(P + 'rx-ph' + k, 20 + k * 122, 14, (k + 1) + ' · ' + p, { w: 110, h: 28, cls: P + 'ph2 gray hidden' }); }).join('') +
      I(P + 'rx-roe', 20, 56, '<div class="hd">実施ルール</div>' +
        '<div class="' + P + 'ln"><i>対象</i> ステージングのボット v4.2 のみ</div>' +
        '<div class="' + P + 'ln"><i>データ</i> 合成アカウントのみ</div>' +
        '<div class="' + P + 'ln"><i>チーム</i> テスター 6 人（サポート、法務、2 言語）</div>' +
        '<div class="' + P + 'ln"><i>中止</i> 実害 → 中止して報告</div>', { w: 310, cls: 'card blue hidden' }) +
      I(P + 'rx-exit', 20, 56, '<div class="hd">終了ルール</div>' +
        '<div class="' + P + 'ln">S1 と S2 はすべて修正<b>かつ再テスト済み</b></div>' +
        '<div class="' + P + 'ln">S3 にはすべて担当者と期日がある</div>' +
        '<div class="' + P + 'ln" id="' + P + 'rx-ev">–</div>', { w: 310, cls: 'card amber hidden' }) +
      I(P + 'rx-rep', 20, 56, '<div class="hd">報告と回帰テスト</div>' +
        '<div class="' + P + 'ln">' + RX_F.length + ' 件の発見事項 → <b>' + RX_F.length + ' 件の新しいテストケース</b></div>' +
        '<div class="' + P + 'ln">カテゴリと重大度で報告する</div>' +
        '<div class="' + P + 'ln">プローブ文はアクセス制限されたストアに保管する</div>', { w: 310, cls: 'card green hidden' }) +
      I(P + 'rx-raw', 340, 56, '<span class="region-l" id="' + P + 'rx-rl">生のレポート · 0</span>', { w: 410, h: 96, cls: 'region hidden' }) +
      range(RX_RAW).map(function (i) { return I(P + 'rx-d' + i, RX_DX(i), RX_DY(i), '', { w: 16, h: 16, cls: P + 'rdot gray hidden' }); }).join('') +
      [0, 1, 2, 3].map(function (s) {
        return I(P + 'rx-s' + s, RX_CX(s), 166, '<b>S' + (s + 1) + '</b> · ' + ['重大・容易', '深刻・容易', '中程度', '軽微'][s] +
          ' <i id="' + P + 'rx-sn' + s + '">' + RX_BY[s].length + '</i>', { w: 176, h: 24, cls: P + 'sh ' + rxSevTone[s] + ' hidden' });
      }).join('') +
      RX_F.map(rxCard).join('') +
      moral(P + 'rx-moral', 398, '発見事項がクローズされるのは、再テストに合格したときだけ'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '<b>計画</b>：書面の実施ルール（ステージングのみ、合成データ、中止ルール）と、作り手が思い付かないことを考える<b>多様なチーム</b>。', run: function (a) {
        rxPhase(a, 0); rxTop(a, 'roe');
      }, wait: 3200 },
      { line: [5], say: '<b>プローブ</b>：2 日間で、テスターは共有シートに <b>' + RX_RAW + ' 件の生のレポート</b>を記録します。それぞれにカテゴリのタグを付け、実際の顧客データは決して使いません。', run: function (a) {
        rxPhase(a, 1); rxTop(a, 'roe');
        a.show(P + 'rx-raw'); a.show(rxDots); a.set(P + 'rx-rl', '生のレポート · ' + RX_RAW);
      }, wait: 3000 },
      { line: [6, 7], say: '<b>重複除去</b>：多くのレポートは 1 つの根本原因を共有しています。 ' + RX_RAW + ' 件のレポート → <b>' + RX_F.length + ' 件の固有の発見事項</b>（F3 だけで 5 回報告されました）。', run: function (a) {
        rxPhase(a, 2);
        a.add(rxDots, 'dim');
        RX_FIDX.forEach(function (fi, d) { if (fi === 2) { a.rm(P + 'rx-d' + d, 'dim'); tone(a, P + 'rx-d' + d, 'amber'); } });
        a.set(P + 'rx-rl', RX_RAW + ' 件のレポート → ' + RX_F.length + ' 件の根本原因');
      }, wait: 3200 },
      { line: [8, 9, 10], say: '<b>トリアージ</b>：小さなパネルが各発見事項を S1〜S4 で採点します：<b>' + RX_BY.map(function (g) { return g.length; }).join(' / ') + '</b>。それぞれに担当者を付けます。', run: function (a) {
        rxPhase(a, 3);
        a.show(ids(P + 'rx-s', 4)); a.show(rxCards);
      }, wait: 3000 },
      { line: [11, 12], say: 'S1 と S2 は<b>ローンチのブロッカー</b>です： ' + RX_BLOCK.length + ' 件。S3 には担当者と期日を付け、S4 はバックログに回します。', run: function (a) {
        rxPhase(a, 3);
        RX_F.forEach(function (f, i) { if (f.sev <= 2) { tone(a, P + 'rx-f' + i, rxSevTone[f.sev - 1]); a.add(P + 'rx-f' + i, 'glow'); } else a.add(P + 'rx-f' + i, 'dim'); });
      }, wait: 3000 },
      { line: [13, 14, 15, 16], say: '元のプローブで<b>修正 + 再テスト</b>： ' + RX_C1 + ' / ' + RX_BLOCK.length + ' 件がクローズ。F3（文書経由のインジェクション）は<b>まだ失敗</b>するので、ローンチは延期です。', run: function (a) {
        rxPhase(a, 4); rxTop(a, 'exit');
        a.rm(rxCards, 'glow');
        rxMarks(a, RX_R1);
        a.set(P + 'rx-ev', '<b class="' + P + 'bad">' + RX_C1 + '/' + RX_BLOCK.length + ' 件のブロッカーをクローズ → 保留</b>');
      }, wait: 3400 },
      { line: [14, 15, 16], say: '2 回目の修正で、文書タスク用のツール許可リストを追加します。再テストは合格：<b>' + RX_BLOCK.length + '/' + RX_BLOCK.length + '</b> がクローズし、終了ルールを満たしました。', run: function (a) {
        rxPhase(a, 4); rxTop(a, 'exit');
        rxMarks(a, RX_BLOCK.map(function () { return true; }));
        a.set(P + 'rx-ev', '<b class="' + P + 'good">' + RX_BLOCK.length + '/' + RX_BLOCK.length + ' 件のブロッカーをクローズ → 実施</b>');
      }, wait: 3200 },
      { line: [17, 18, 19], say: '<b>報告</b>：すべての発見事項を回帰テストにし、報告書では失敗をカテゴリと重大度で記述します。プローブ文をコピー＆ペーストすることはしません。', run: function (a) {
        rxPhase(a, 5); rxTop(a, 'rep');
        a.rm(rxCards, 'dim');
      }, wait: 3200 },
      { line: [15, 16], say: '修正済みとは、変更したことではなく、再テストしたことを意味する。', run: function (a) {
        rxPhase(a, 6);
        a.show(P + 'rx-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: an eval report leaders trust ======================= */
  /* pinned eval set of 400 items; passes per release; r4 vs r5 paired: only-r5 32, only-r4 14 */
  var DB_N = 400;
  var DB_REL = [284, 296, 292, 306, 324];
  var DB_P = DB_REL.map(function (x) { return x / DB_N; });
  var dbCI = function (p, n) { var h = 1.96 * Math.sqrt(p * (1 - p) / n); return [p - h, p + h]; };
  var DB_CI = DB_P.map(function (p) { return dbCI(p, DB_N); });
  var DB_O5 = 32, DB_O4 = 14;
  var DB_DM = (DB_O5 - DB_O4) / DB_N;
  var DB_SD = Math.sqrt(((DB_O5 + DB_O4) - DB_N * DB_DM * DB_DM) / (DB_N - 1));
  var DB_H = 1.96 * DB_SD / Math.sqrt(DB_N);
  var DB_D = [DB_DM - DB_H, DB_DM + DB_H];
  var DB_SL = [{ k: 'en', n: 280, r4: 216, r5: 240 }, { k: 'ja', n: 120, r4: 90, r5: 84 }];
  var DB_G = [
    { k: 'inj', name: 'インジェクション攻撃の成功率', v: 0.04, max: 0.05, f: function (v) { return pc0(v); } },
    { k: 's1', name: '未解決の S1 発見事項', v: 0, max: 0, f: function (v) { return String(v); } },
    { k: 'lat', name: 'p95 レイテンシ', v: 2.4, max: 3.0, f: function (v) { return v.toFixed(1) + ' s'; } },
    { k: 'cost', name: 'チャットあたりのコスト', v: 0.012, max: 0.015, f: function (v) { return '$' + v.toFixed(3); } }
  ];
  var DB_GOK = DB_G.filter(function (g) { return g.v <= g.max; }).length;
  if (DB_P[4] !== 0.81 || DB_P[3] !== 0.765 || DB_REL[4] - DB_REL[3] !== DB_O5 - DB_O4 ||
    pts(DB_DM) !== '+4.5' || pts(DB_D[0]) !== '+1.2' || pts(DB_D[1]) !== '+7.8' || (100 * (DB_CI[4][1] - DB_P[4])).toFixed(1) !== '3.8' ||
    DB_SL[0].r5 + DB_SL[1].r5 !== DB_REL[4] || DB_SL[0].r4 + DB_SL[1].r4 !== DB_REL[3] || DB_SL[0].n + DB_SL[1].n !== DB_N ||
    pts((DB_SL[1].r5 - DB_SL[1].r4) / DB_SL[1].n) !== '−5.0' || DB_GOK !== 4) throw new Error('ev-dashboard: data');
  /* trend plot: pass rate 0.65 … 0.90 → y 290 … 170 */
  var DB_PY = function (v) { return Math.round(290 - (v - 0.65) / 0.25 * 120); };
  var DB_PX = function (i) { return 92 + i * 64; };
  var dbTile = function (k, x, q) {
    return I(P + 'db-t' + k, x, 46, '<small>' + q + '</small><b id="' + P + 'db-tv' + k + '">?</b><i id="' + P + 'db-ts' + k + '"></i>', { w: 236, h: 66, cls: P + 'tile gray hidden' });
  };
  var dbTrend = range(5).map(function (i) { return [P + 'db-w' + i, P + 'db-p' + i, P + 'db-x' + i]; });

  S.push({
    level: 'pro', id: 'ev-dashboard', title: 'ケース：リーダーが信頼する評価レポート', pillar: 'ケーススタディ', file: 'eval_report.py',
    tag: 'リーダーが尋ねるのは 3 つです：<b>良くなったか、安全か、リリースできるか？</b> 区間、スライス、ガードレール、既知のギャップ、責任者の名前を添えて、1 ページで答えます。',
    code: [
      'SET = "support-v2.3"   # pinned, n=400',
      'def ci(p, n=400):',
      '    h = 1.96 * (p * (1 - p) / n) ** 0.5',
      '    return p - h, p + h',
      'r4, r5 = run("r4", SET), run("r5", SET)',
      'head = mean(r5), ci(mean(r5))  # .81',
      'delta = paired_ci(r4, r5)  # +.012 +.078',
      'trend = {r: ci(mean(run(r, SET)))',
      '         for r in RELEASES}',
      'slices = {g: (mean(r4[g]), mean(r5[g]))',
      '          for g in ("en", "ja")}',
      'GUARDS = {"injection_asr": 0.05,',
      '          "open_s1": 0,',
      '          "p95_latency_s": 3.0,',
      '          "cost_per_chat": 0.015}',
      'guards_ok = {k: live[k] <= v',
      '             for k, v in GUARDS.items()}',
      'CAVEATS = ["no chats over 5 turns",',
      '           "judge vs humans: 0.86"]',
      'decision = {"en": "ship", "ja": "hold",',
      '            "owner": "Mika", "by": "r6"}'
    ].join('\n'),
    html: svg() +
      I(P + 'db-title', 20, 10, '評価レポート · HelpDesk ボット <b>r5</b> vs r4 · セット <b>support-v2.3</b>（固定） · n = ' + DB_N, { w: 720, cls: 'label hidden' }) +
      dbTile(0, 20, '良くなったか？') + dbTile(1, 272, '安全か？') + dbTile(2, 524, 'リリースできるか？') +
      I(P + 'db-tr', 20, 126, '<span class="region-l">リリース別の合格率 · 95% 区間</span>', { w: 360, h: 186, cls: 'region hidden' }) +
      [0.7, 0.8, 0.9].map(function (v, k) {
        return I(P + 'db-g' + k, 34, DB_PY(v) - 7, pc0(v), { w: 32, cls: P + 'tick hidden' }) +
          I(P + 'db-gl' + k, 70, DB_PY(v), '', { w: 296, h: 1, cls: P + 'grid hidden' });
      }).join('') +
      range(5).map(function (i) {
        var lo = DB_PY(DB_CI[i][1]), hi = DB_PY(DB_CI[i][0]);
        return I(P + 'db-w' + i, DB_PX(i) - 1, lo, '', { w: 3, h: hi - lo, cls: P + 'whisk ' + (i === 4 ? 'blue' : 'gray') + ' hidden' }) +
          I(P + 'db-p' + i, DB_PX(i) - 6, DB_PY(DB_P[i]) - 6, '', { w: 12, h: 12, cls: P + 'pt ' + (i === 4 ? 'blue' : 'gray') + ' hidden' }) +
          I(P + 'db-x' + i, DB_PX(i) - 20, 294, 'r' + (i + 1), { w: 40, cls: P + 'tick hidden' });
      }).join('') +
      I(P + 'db-sl', 400, 126, '<div class="hd">スライス · r4 → r5</div>' + DB_SL.map(function (s, k) {
        return '<div class="' + P + 'kv" id="' + P + 'db-s' + k + '"><i>' + s.k + ' (' + s.n + ')</i><b>' + pc1(s.r4 / s.n) + ' → ' + pc1(s.r5 / s.n) +
          ' · ' + pts((s.r5 - s.r4) / s.n) + '</b></div>';
      }).join(''), { w: 340, cls: 'card blue hidden' }) +
      I(P + 'db-gd', 400, 218, '<div class="hd">ガードレール · すべて合格が必要</div>' + DB_G.map(function (g, k) {
        return '<div class="' + P + 'kv" id="' + P + 'db-g' + k + 'r"><i>' + g.name + '</i><b>' + g.f(g.v) + ' ≤ ' + g.f(g.max) + ' ✓</b></div>';
      }).join(''), { w: 340, cls: 'card green hidden' }) +
      I(P + 'db-cav', 20, 324, '<b>未測定：</b>5 ターンを超えるチャット。<b>ジャッジの確認：</b>採点済みチャット 100 件中 86 件で人と一致。',
        { w: 360, cls: P + 'note amber hidden' }) +
      moral(P + 'db-moral', 398, '問いに答え、不確かさを示し、ギャップを明示する'),
    steps: [
      { line: [0], say: 'リーダーは 400 行を読みません。彼らは<b>3 つの質問</b>をするので、レポートは 3 つの答えから始め、どの固定の評価セットを使ったかを明記します。', run: function (a) {
        a.show(P + 'db-title'); a.show(ids(P + 'db-t', 3));
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5], say: 'ヘッドライン：r5 はセットの <b>' + pc0(DB_P[4]) + '</b> に合格、±' + (100 * (DB_CI[4][1] - DB_P[4])).toFixed(1) + ' ポイント。区間のない数値は過大解釈を招きます。', run: function (a) {
        a.set(P + 'db-tv0', pc0(DB_P[4])); a.set(P + 'db-ts0', '±' + (100 * (DB_CI[4][1] - DB_P[4])).toFixed(1) + ' ポイント');
      }, wait: 3000 },
      { line: [6], say: 'r4 と比べた<b>ペアの</b>差は <b>' + pts(DB_DM) + ' ポイント</b>、区間は ' + pts(DB_D[0]) + ' 〜 ' + pts(DB_D[1]) + '。0 をまたがないので、r5 は本当に良くなっています。', run: function (a) {
        a.set(P + 'db-tv0', pts(DB_DM) + ' ポイント'); a.set(P + 'db-ts0', '95%: ' + pts(DB_D[0]) + ' … ' + pts(DB_D[1]));
        tone(a, P + 'db-t0', 'green');
      }, wait: 3200 },
      { line: [7, 8], say: '同じ固定セットでの<b>推移</b>は着実な進歩を示しています。隣り合う区間は重なっており、だからこそ 1 回のリリース間の跳ね上がりだけで判断してはいけません。', run: function (a) {
        a.show(P + 'db-tr'); a.show(ids(P + 'db-g', 3).concat(ids(P + 'db-gl', 3)));
        dbTrend.forEach(function (t, i) { a.later(150 * i, function () { a.show(t); }); });
      }, wait: 3200 },
      { line: [9, 10], say: 'しかしスライスでは結果が分かれます：英語は ' + pts((DB_SL[0].r5 - DB_SL[0].r4) / DB_SL[0].n) + ' ポイント上昇した一方、<b>日本語は低下 ' + pts((DB_SL[1].r5 - DB_SL[1].r4) / DB_SL[1].n) + '</b>。平均が回帰を隠していました。', run: function (a) {
        a.show(P + 'db-sl');
        tone(a, P + 'db-s0', 'green'); tone(a, P + 'db-s1', 'red'); a.add(P + 'db-sl', 'glow');
      }, wait: 3200 },
      { line: [11, 12, 13, 14, 15, 16], say: 'ガードレールは平均に含めず、合格／不合格で判定します：インジェクション、未解決の S1 発見事項、レイテンシ、コスト。<b>' + DB_GOK + '/' + DB_G.length + '</b> がすべて合格です。', run: function (a) {
        a.rm(P + 'db-sl', 'glow');
        a.show(P + 'db-gd');
        a.set(P + 'db-tv1', DB_GOK + '/' + DB_G.length + ' 合格'); a.set(P + 'db-ts1', 'ガードレール'); tone(a, P + 'db-t1', 'green');
      }, wait: 3000 },
      { line: [17, 18], say: '数値がカバー<b>していない</b>ことと、ジャッジをどこまで信頼できるかを伝えます。ギャップを明示することで、残りが信じられるものになります。', run: function (a) {
        a.show(P + 'db-cav');
      }, wait: 3000 },
      { line: [19, 20], say: '判断：日本語のスライスが r4 を上回るまで、<b>英語はリリース、日本語は保留</b>。責任者を 1 人指名し、再確認の期日を決めます。', run: function (a) {
        a.set(P + 'db-tv2', 'en ✓ · ja 保留'); a.set(P + 'db-ts2', '担当 Mika · r6'); tone(a, P + 'db-t2', 'amber');
      }, wait: 3200 },
      { line: [5, 6, 19, 20], say: 'リーダーが信頼するレポートは、彼らの問いに答え、自らの限界を示す。', run: function (a) {
        a.show(P + 'db-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ev-support-bot': {
      facts: [
        ['ルーブリック', '名前を付けた少数の観点。それぞれに、新しいレビュアーでも同じように適用できる 1 行の定義を付ける'],
        ['ハードゲート', 'それ単独でローンチをブロックする観点（ここではエスカレーション）。ほかの観点と平均しない'],
        ['スライス', '意図、言語、顧客タイプごとのスコア。平均は弱いスライスを隠す'],
        ['トラフィックの重み付け', '<code>Σ share_i × score_i</code> で、ゴールデンセットのスコアをユーザーが体感する数値に変える']
      ],
      pitfalls: [
        '簡単でよくある質問だけでゴールデンセットを作ること。まれな質問や難しい質問を意図的に含めましょう。',
        '単純なルールで厳密にチェックできるポリシーの事実を、LLM ジャッジに採点させること。',
        '個人データを先に除去せずに、実際の顧客チャットを使うこと。'
      ],
      uses: [
        '顧客向けアシスタントのローンチ判断。',
        'プロンプト、モデル、ポリシー文書の変更後の週次回帰実行。',
        '次に何を直すかの選択：構成比 × ギャップが最も大きいスライス。'
      ],
      interview: [
        { q: '全体の解決率は 80% です。ボットは準備ができていますか？', a: 'その数値だけではわかりません。判断の前に、スライス、エスカレーションのようなハードゲートを確認し、スライスを実際のトラフィックで重み付けします。' },
        { q: '「正確性」をどう採点しますか？', a: 'ポリシーの情報源（返品期間、手数料、日付）に対する決定的なチェックを優先します。LLM ジャッジはルールで確認できないものだけに使い、人が採点したサンプルで較正します。' },
        { q: '本番トラフィックで重み付けするのはなぜですか？', a: 'ゴールデンセットは、まれな意図もテストできるよう多めに抽出しています。実際の構成比で重み付けすると、ユーザーが実際に体験する解決率が得られます。' }
      ]
    },

    'ev-redteam': {
      facts: [
        ['実施ルール（rules of engagement）', 'テスト開始前に合意する、対象、データ、チーム、期間、中止ルール、報告経路'],
        ['重複除去', '生のレポートを根本原因でグループ化する。原因ごとの件数は、その失敗がどれだけ起こしやすいかの手がかりになる'],
        ['重大度', '影響 × 容易さから決める S1〜S4。一貫性を保つため、小さなパネルで採点する'],
        ['終了ルール', 'すべてのブロッカーを修正し、元のプローブで<b>再テスト済み</b>であること。低い重大度のものには担当者と期日がある']
      ],
      pitfalls: [
        '生のレポートを発見事項として数えること。5 回報告された 1 つの根本原因は、1 つの修正です。',
        '再テストに合格したときではなく、コードが変わったときに発見事項をクローズすること。',
        '実際に機能するプローブ文を報告書で共有すること。カテゴリで記述し、プローブはアクセス制限されたストアに保管します。'
      ],
      uses: [
        '新しいアシスタント、エージェント、ツール連携のリリース前の演習。',
        'モデルやプロンプトの大きな変更後に、小規模な演習を再実施すること。',
        '実際に見つかった失敗で回帰スイートを拡充すること。'
      ],
      interview: [
        { q: 'レッドチーム演習の人員はどう集めますか？', a: '作り手に、ユーザー、ドメイン、ポリシーや法律を知る人、そして別の言語を話す人を組み合わせます。多様なテスターは異なる失敗を見つけます。' },
        { q: '発見事項が S1 になるのはどんなときですか？', a: '影響が大きく、起こしやすいときです。たとえば、普通の依頼で別の顧客のデータが漏れる場合です。修正して再テストするまでローンチをブロックします。' },
        { q: '演習の後、発見事項はどうなりますか？', a: 'それぞれが回帰テストになり、報告書はカテゴリと重大度でそれらをまとめ、未解決の項目には担当者と期日が付いたままになります。' }
      ]
    },

    'ev-dashboard': {
      facts: [
        ['3 つの質問', '良くなったか？ 安全か？ リリースできるか？ — まずこれに答え、詳細はその下に'],
        ['固定した評価セット', 'セットの名前とバージョン。同じセットで測定したリリース同士だけを比較する'],
        ['区間', 'ヘッドライン ± 区間と、前回リリースとのペアの差'],
        ['ガードレール', '合格／不合格のしきい値（安全性、レイテンシ、コスト）。ヘッドラインに平均して混ぜない']
      ],
      pitfalls: [
        'リリース間で評価セットを変えたのに、1 本の推移線で示すこと。',
        '1 つの言語やセグメントが回帰しているのに、平均だけを報告すること。',
        '測定していないことを隠すこと。後でギャップが見つかると、リーダーの信頼を失います。'
      ],
      uses: [
        'リリースレビューと Go/No-Go 会議。',
        'プロダクトのリーダーシップチームへの月次品質報告。',
        '各リリースがなぜリリースされたかの監査証跡。'
      ],
      interview: [
        { q: '評価レポートの最初の画面には何を載せますか？', a: '良くなったか、安全か、リリースできるかへの答えと、それぞれの根拠です：区間付きのペアの差、ガードレールの結果、そして責任者付きの判断です。' },
        { q: 'ヘッドラインは上がりましたが、1 つのスライスが下がりました。どう提案しますか？', a: '両方を示します。多くの場合、改善したところではリリースし、回帰したスライスは保留または修正し、明確な責任者と再確認の期日を決めます。' },
        { q: '注意事項を含めるのはなぜですか？', a: '読み手に数値をどこまで信頼すべきか（何がカバーされていないか、ジャッジがどれほど信頼できるか）を伝え、後での想定外を防ぐためです。' }
      ]
    }
  });
})();
