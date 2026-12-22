/* Emotional AI track — real-world lessons: use cases, ethics & regulation, responsible product design.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (the same values the Python would
 * print), with a check that throws if it drifts. Every step sets its end state explicitly, so
 * fast-forward (a.instant) lands on the same picture as live playback.
 * Logic never reads display text: flags and indexes only. CSS: realworld.css (every class/id em4-). */
(function () {
  'use strict';
  var AND_J = ' と ';   /* list joiner; translated via force.json */
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var wire = function (id, x1, y1, x2, y2, cls) {
    return '<path id="' + id + '" class="wire ' + (cls || '') + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1" marker-end="url(#m-arrow)"/>';
  };
  /* flow node: icon + title + sub line */
  var node = function (id, x, y, w, h, icon, title, sub, cls) {
    return I(id, x, y, '<b class="em4-ni">' + icon + '</b><div class="em4-nt"><b>' + title + '</b><small>' + sub + '</small></div>',
      { w: w, h: h, cls: 'em4-node ' + cls + ' hidden' });
  };

  var S = [];

  /* ======================= 1. Real use cases ======================= */
  /* A fictional support call: frustration estimate (0–1) every 30 s from words + tone of voice. */
  var UC_CALL = [0.25, 0.85, 0.30, 0.60, 0.80, 0.75, 0.45, 0.30];
  var UC_ALERT = 0.65, UC_K = 3, UC_N = UC_CALL.length;
  var UC_S = UC_CALL.map(function (_, i) {
    var w = UC_CALL.slice(Math.max(0, i - UC_K + 1), i + 1);
    return sum(w) / w.length;
  });
  var UC_MOM = range(UC_N).filter(function (i) { return UC_S[i] >= UC_ALERT; });
  var UC_LIVE = UC_MOM[0];
  var UC_RAWHI = range(UC_N).filter(function (i) { return UC_CALL[i] >= UC_ALERT; });
  var ucTime = function (i) { var s = i * 30; return Math.floor(s / 60) + ':' + (s % 60 ? '30' : '00'); };
  var f2 = function (v) { return v.toFixed(2); };
  /* fictional ShopCo reviews: tp = topic index, l = +1 positive / -1 negative, c = classifier confidence */
  var UC_TOP = ['delivery', 'price', 'support', 'app'];
  var UC_RV = [
    { tp: 0, l: -1, c: 0.91, t: '荷物が 1 週間遅れて届きました。' },
    { tp: 0, l: -1, c: 0.84, t: '届いたとき箱がつぶれていました。' },
    { tp: 0, l: 1, c: 0.88, t: '配送が早く、梱包も丁寧でした。' },
    { tp: 1, l: 1, c: 0.79, t: '価格に対してお得です。' },
    { tp: 1, l: -1, c: 0.55, t: '少し高いけど、まあいいかな。' },
    { tp: 2, l: 1, c: 0.90, t: 'サポートが数分で解決してくれました。' },
    { tp: 2, l: -1, c: 0.81, t: 'チャットで 40 分待たされました。' },
    { tp: 3, l: 1, c: 0.52, t: 'いやあ最高、またアプリが落ちたよ。' }
  ];
  var UC_SURE_AT = 0.6;
  var UC_UNSURE = range(UC_RV.length).filter(function (k) { return UC_RV[k].c < UC_SURE_AT; });
  var UC_CNT = UC_TOP.map(function (_, tp) {
    var sure = UC_RV.filter(function (r) { return r.tp === tp && r.c >= UC_SURE_AT; });
    return { pos: sure.filter(function (r) { return r.l > 0; }).length, neg: sure.filter(function (r) { return r.l < 0; }).length };
  });
  /* wellbeing chat: cr = the message contains a crisis sign (a flag, never a text match) */
  var UC_CHAT = [
    { me: 1, cr: 0, t: 'つらい 1 週間でした。仕事がどんどんたまって眠れません。' },
    { me: 0, cr: 0, t: '大変な 1 週間だったようですね。話してみますか？それとも 2 分間の呼吸法を試してみますか？' },
    { me: 1, cr: 1, t: '正直、もう逃げ道がない気がします。' },
    { me: 0, cr: 1, t: '話してくれて本当によかったです。今から訓練を受けた担当者におつなぎします。24 時間 365 日対応の相談窓口に電話することもできます。' }
  ];
  if (UC_S.map(f2).join() !== '0.25,0.55,0.47,0.58,0.57,0.72,0.67,0.50' || UC_LIVE !== 5 || UC_MOM.join() !== '5,6' ||
    UC_RAWHI.join() !== '1,4,5' || UC_UNSURE.join() !== '4,7' ||
    UC_CNT.map(function (c) { return c.pos + '/' + c.neg; }).join() !== '1/2,1/0,1/1,0/0' ||
    !UC_CHAT[2].cr || UC_CHAT[0].cr) throw new Error('emotion-use-cases: data');

  /* chart geometry */
  var UC_BASE = 260, UC_BH = 150;
  var ucCx = function (i) { return 62 + i * 52; };
  var UC_THY = Math.round(UC_BASE - UC_ALERT * UC_BH);
  var ucBar = function (id, x, cls) {
    return I(id, x, UC_BASE - UC_BH, '<i id="' + id + 'i"></i>', { w: 16, h: UC_BH, cls: 'em4-vbar ' + cls + ' hidden' });
  };
  var UC_TABS = [
    { ic: '🎧', t: 'コールセンターのコーチング' },
    { ic: '🗂', t: '大規模なフィードバック分析' },
    { ic: '💬', t: 'ウェルビーイング・チャット' }
  ];
  var ucTabIds = ids('em4-uk', 3);
  var ucRaw = ids('em4-ur', UC_N), ucSm = ids('em4-us', UC_N), ucLab = ids('em4-ul', UC_N), ucTm = ids('em4-utm', UC_N);
  var ucFlow = ids('em4-uf', 5), ucWires = ids('em4-uw', 4);
  var UC_PA = ['em4-ua', 'em4-ulg', 'em4-uth', 'em4-un0', 'em4-un1'].concat(ucRaw, ucSm, ucLab, ucTm, ucFlow, ucWires);
  var ucRows = ids('em4-ub', UC_RV.length);
  var UC_PB = ['em4-uag', 'em4-uq', 'em4-un2'].concat(ucRows);
  var ucBub = ids('em4-uc', UC_CHAT.length);
  var UC_PC = ['em4-ucr', 'em4-uro', 'em4-un3'].concat(ucBub);
  var UC_PANELS = [UC_PA, UC_PB, UC_PC];
  var ucTab = function (a, k) {
    a.show(ucTabIds);
    a.rm(ucTabIds, 'glow dim');
    ucTabIds.forEach(function (id, j) { a.add(id, j === k ? 'glow' : 'dim'); });
    UC_PANELS.forEach(function (p, j) { if (j !== k) a.hide(p); });
    if (k !== 0) a.rm(ucWires, 'drawn');
  };
  var ucRawBars = function (a) {
    a.show(ucRaw.concat(ucTm, ['em4-ua', 'em4-ulg']));
    UC_CALL.forEach(function (v, i) { a.css('em4-ur' + i + 'i', 'height', pct(v)); });
  };
  var ucSmooth = function (a) {
    a.show(ucSm.concat(ucLab, ['em4-uth']));
    UC_S.forEach(function (v, i) { a.css('em4-us' + i + 'i', 'height', pct(v)); a.text('em4-ul' + i, f2(v)); });
  };
  var ucDot = function (v) { return '<i class="em4-d ' + (v > 0 ? 'green' : 'red') + '"></i>'; };
  var UC_LBL = { '1': 'positive', '-1': 'negative' };

  S.push({
    level: 'pro', id: 'emotion-use-cases', title: '実際のユースケース', pillar: 'ユースケース', file: 'use_cases.py',
    tag: '感情 AI が役立つ場面: 通話の<b>コーチング</b>、<b>大規模なフィードバック</b>の読み取り、<b>支援的なチャット</b>。どの場合も判断するのは人です。',
    code: [
      'from collections import Counter',
      'CALL = [.25, .85, .30, .60, .80, .75, .45, .30]  # every 30 s',
      'ALERT = 0.65                       # frustration estimate, 0-1',
      'def smooth(xs, k=3):               # mean of the last k',
      '    win = lambda i: xs[max(0, i - k + 1):i + 1]',
      '    return [sum(win(i)) / len(win(i)) for i in range(len(xs))]',
      'S = smooth(CALL)  # .25 .55 .47 .58 .57 .72 .67 .50',
      'live = next(t for t, s in enumerate(S) if s >= ALERT)  # 5',
      'print("Supervisor: offer help?", live)   # a PERSON decides',
      'moments = [t for t, s in enumerate(S) if s >= ALERT]    # [5, 6]',
      'print("Coach + agent review", moments)  # no label on customer',
      '',
      'REVIEWS = [("delivery", -1, .91), ("delivery", -1, .84),',
      '    ("delivery", 1, .88), ("price", 1, .79), ("price", -1, .55),',
      '    ("support", 1, .90), ("support", -1, .81), ("app", 1, .52)]',
      'sure = [r for r in REVIEWS if r[2] >= 0.6]',
      'unsure = [r for r in REVIEWS if r[2] < 0.6]  # 2 -> a human reads',
      'by_topic = Counter((t, lab) for t, lab, _ in sure)  # no names',
      '',
      'CRISIS = ("no way out", "hurt myself")  # real: a reviewed model',
      'def llm(system, msg): return "That sounds hard. Tell me more?"',
      'def support_bot(msg):',
      '    if any(c in msg.lower() for c in CRISIS):',
      '        return "Connecting you to a person + a helpline now."',
      '    return llm("Kind listener. Not therapy. Say you are a bot.", msg)'
    ].join('\n'),
    html: svg(
      range(4).map(function (k) { return wire('em4-uw' + k, 635, 56 + k * 64 + 51, 635, 56 + (k + 1) * 64 - 2, 'em4-fw'); }).join('')
    ) +
      UC_TABS.map(function (t, k) {
        return I('em4-uk' + k, 24 + k * 216, 10, '<span class="em4-tn">' + (k + 1) + '</span>' + t.ic + ' ' + t.t, { w: 206, h: 34, cls: 'em4-tab blue hidden' });
      }).join('') +
      /* ---- panel A: call-centre coaching ---- */
      I('em4-ua', 30, 56, '<span class="region-l">いら立ちの推定値</span>', { w: 440, h: 232, cls: 'region hidden' }) +
      I('em4-ulg', 316, 64, '<span class="em4-lg gray"><i></i>生</span><span class="em4-lg amber"><i></i>直近 3 回の平均</span>', { cls: 'em4-legend hidden' }) +
      range(UC_N).map(function (i) {
        return ucBar('em4-ur' + i, ucCx(i) - 17, 'gray') + ucBar('em4-us' + i, ucCx(i) + 1, 'amber') +
          I('em4-ul' + i, ucCx(i) - 22, 88, '–', { w: 44, cls: 'em4-cl hidden' }) +
          I('em4-utm' + i, ucCx(i) - 22, UC_BASE + 6, ucTime(i), { w: 44, cls: 'em4-cl em4-tm hidden' });
      }).join('') +
      I('em4-uth', 42, UC_THY, '<span class="em4-thl">アラート ≥ ' + f2(UC_ALERT) + '</span>', { w: 416, h: 0, cls: 'em4-thr red hidden' }) +
      I('em4-un0', 30, 300, '生のスコア <b>' + f2(UC_CALL[1]) + '</b>（時刻 ' + ucTime(1) + '）は一時的に声が大きくなった瞬間です。直近 3 回の平均は <b>' + f2(UC_S[1]) +
        '</b> にとどまるので、誤報は出ません。', { w: 440, cls: 'em4-note amber hidden' }) +
      I('em4-un1', 30, 346, 'スコアが表すのは<b>通話</b>です。顧客に感情ラベルは保存されず、スタッフも採点されません。',
        { w: 440, cls: 'em4-note purple hidden' }) +
      node('em4-uf0', 490, 56, 290, 51, '🤖', 'AI がいら立ちを推定', '言葉 + 声のトーン、30 秒ごと', 'blue') +
      node('em4-uf1', 490, 120, 290, 51, '⚑', 'スーパーバイザーへの控えめなヒント', '時刻 ' + ucTime(UC_LIVE) + ': 平均 ' + f2(UC_S[UC_LIVE]) + ' ≥ ' + f2(UC_ALERT), 'amber') +
      node('em4-uf2', 490, 184, 290, 51, '👤', 'スーパーバイザーが判断', 'モニタリング、参加、または見送り', 'purple em4-human') +
      node('em4-uf3', 490, 248, 290, 51, '📝', '通話後: ' + UC_MOM.length + ' 件の場面', UC_MOM.map(ucTime).join(AND_J) + ' を聞き直す', 'blue') +
      node('em4-uf4', 490, 312, 290, 51, '👤', 'コーチとオペレーターで振り返り', '採点ではなく、一緒に学ぶ', 'purple em4-human') +
      /* ---- panel B: feedback at scale ---- */
      UC_RV.map(function (r, k) {
        return I('em4-ub' + k, 30, 58 + k * 40, '<b class="em4-tp">' + UC_TOP[r.tp] + '</b><span class="em4-rt">“' + r.t + '”</span>' +
          '<span class="em4-lb ' + (r.l > 0 ? 'green' : 'red') + '">' + UC_LBL[String(r.l)] + '</span><b class="em4-cf">' + f2(r.c) + '</b>',
          { w: 440, h: 34, cls: 'em4-rv gray hidden' });
      }).join('') +
      I('em4-uag', 490, 56, '<div class="hd">トピック別 · 確信度の高いもののみ (≥ ' + UC_SURE_AT.toFixed(1) + ')</div>' +
        UC_TOP.map(function (t, tp) {
          return '<div class="field"><i>' + t + '</i><b class="em4-dots" id="em4-uag' + tp + '">–</b></div>';
        }).join(''), { w: 290, cls: 'card blue hidden' }) +
      I('em4-uq', 490, 238, '<div class="hd">👤 人によるレビュー待ち · ' + UC_UNSURE.length + '</div>' +
        UC_UNSURE.map(function (k) { return '<div class="em4-ql">“' + UC_RV[k].t + '” <i>' + f2(UC_RV[k].c) + '</i></div>'; }).join(''),
        { w: 290, cls: 'card purple hidden' }) +
      I('em4-un2', 490, 334, '報告するのは人ではなく<b>トピック</b>です。名前も、顧客ごとの気分スコアも出しません。', { w: 290, cls: 'em4-note green hidden' }) +
      /* ---- panel C: wellbeing chat ---- */
      UC_CHAT.map(function (m, k) {
        var y = [58, 114, 176, 220][k];
        return I('em4-uc' + k, m.me ? 170 : 30, y, (m.me ? '' : '<b class="em4-who">' + (m.cr ? '🤝 引き継ぎ' : '🤖 ボット') + '</b> ') + m.t,
          { w: m.me ? 300 : 340, cls: 'em4-bub ' + (m.me ? 'em4-me blue' : (m.cr ? 'red' : 'green')) + ' hidden' });
      }).join('') +
      I('em4-un3', 30, 300, '実際の危機チェックでは、臨床医とともにテストした検証済みのモデルと単語リストを使い、少しでも疑わしければ人に回します。',
        { w: 440, cls: 'em4-note red hidden' }) +
      I('em4-ucr', 490, 56, '<div class="hd">ウェルビーイング・ボット · ルール</div>' +
        '<div class="field"><i>ボットであることを伝える</i><b>✓</b></div>' +
        '<div class="field"><i>話を聞き、小さな一歩を提案する</i><b>✓</b></div>' +
        '<div class="field"><i>診断やセラピー</i><b>✗ 絶対にしない</b></div>', { w: 290, cls: 'card green hidden' }) +
      I('em4-uro', 490, 216, '<div class="hd">すべてのメッセージ → 危機チェック</div>' +
        '<div class="field em4-opt" id="em4-uro0"><i>危機の兆候なし</i><b>思いやりのある返信</b></div>' +
        '<div class="field em4-opt" id="em4-uro1"><i>危機の兆候あり</i><b>人 + 相談窓口</b></div>', { w: 290, cls: 'card amber hidden' }) +
      moral('em4-umo', 398, '感情 AI は手を挙げるだけ。判断するのは人です。'),
    steps: [
      { line: [1, 2], say: 'ユースケース 1、<b>コールセンターのコーチング</b>: モデルが 30 秒ごとに、発信者の声がどれだけいら立って聞こえるかを推定します。これは言葉と声のトーンからの推定であり、心を読んでいるわけではありません。', run: function (a) {
        ucTab(a, 0);
        a.show('em4-uf0');
        a.later(300, function () { ucRawBars(a); });
      }, wait: 3000 },
      { line: [3, 4, 5, 6], say: '時刻 ' + ucTime(1) + ' の一時的な大声のスコアは <b>' + f2(UC_CALL[1]) + '</b> です。直近 3 区間を平均すると <b>' + f2(UC_S[1]) + '</b> となり、アラートラインを下回ります。', run: function (a) {
        ucTab(a, 0); ucRawBars(a); a.show('em4-uf0');
        a.later(300, function () { ucSmooth(a); a.add('em4-ul1', 'em4-hot'); a.show('em4-un0'); });
      }, wait: 3200 },
      { line: 7, say: '時刻 <b>' + ucTime(UC_LIVE) + '</b> に、平滑化したスコアが <b>' + f2(UC_S[UC_LIVE]) + '</b> ≥ ' + f2(UC_ALERT) + 'に達します。システムはスーパーバイザーに「この通話はサポートが必要かもしれません」という控えめなヒントを送ります。', run: function (a) {
        a.rm('em4-ul1', 'em4-hot');
        a.add(['em4-us' + UC_LIVE, 'em4-ul' + UC_LIVE], 'em4-hot');
        a.draw('em4-uw0');
        a.send('em4-us' + UC_LIVE, 'em4-uf1', '⚑ ' + f2(UC_S[UC_LIVE]));
        a.later(500, function () { a.show('em4-uf1'); });
      }, wait: 2800 },
      { line: 8, say: '<b>判断ポイント 1</b>: 人が通話を聞き、参加するかどうかを決めます。AI が顧客と話したり、自分で行動したりすることはありません。', run: function (a) {
        a.show('em4-uf1'); a.draw('em4-uw0 em4-uw1');
        a.later(300, function () { a.show('em4-uf2'); a.add('em4-uf2', 'glow'); });
      }, wait: 3000 },
      { line: [9, 10], say: '通話後、 ' + UC_MOM.length + ' か所のスコアが高い瞬間がコーチに送られます。<b>判断ポイント 2</b>: コーチとオペレーターが一緒に聞きます。指導するのはオペレーターで、顧客を評価するのではありません。', run: function (a) {
        a.rm('em4-uf2', 'glow');
        a.show('em4-uf2'); a.draw('em4-uw0 em4-uw1 em4-uw2 em4-uw3');
        a.add(UC_MOM.map(function (i) { return 'em4-us' + i; }).concat(UC_MOM.map(function (i) { return 'em4-ul' + i; })), 'em4-hot');
        a.show('em4-uf3');
        a.later(400, function () { a.show('em4-uf4 em4-un1'); a.add('em4-uf4', 'glow'); });
      }, wait: 3400 },
      { line: [12, 13, 14], say: 'ユースケース 2、<b>大規模なフィードバック分析</b>: 分類器が何千件ものレビューに確信度付きでラベルを付けます。ここでは架空の ShopCo のレビュー ' + UC_RV.length + ' 件を示します。', run: function (a) {
        ucTab(a, 1);
        ucRows.forEach(function (id, k) { a.later(120 * k, function () { a.show(id); }); });
      }, wait: 3000 },
      { line: [15, 16, 17], say: '確信度の高いラベルをトピック別に数えます。確信度の低い ' + UC_UNSURE.length + ' 件は人に回します。そのうち 1 件は、モデルが読み取れなかった皮肉です。', run: function (a) {
        ucTab(a, 1); a.show(ucRows);
        UC_UNSURE.forEach(function (k) { tone(a, 'em4-ub' + k, 'purple'); });
        a.later(300, function () {
          a.show('em4-uag');
          UC_CNT.forEach(function (c, tp) {
            var h = range(c.pos).map(function () { return ucDot(1); }).join('') + range(c.neg).map(function () { return ucDot(-1); }).join('');
            a.set('em4-uag' + tp, h || '–');
          });
        });
        a.later(800, function () { a.show('em4-uq em4-un2'); });
      }, wait: 3400 },
      { line: [20, 21, 24], say: 'ユースケース 3、<b>ウェルビーイング・チャット</b>: ボットは自分がボットであることを伝え、話を聞き、小さな一歩を提案します。これは<b>セラピーではなく</b>、診断も決してしません。', run: function (a) {
        ucTab(a, 2);
        a.show('em4-ucr em4-uro em4-uc0');
        a.rm('em4-uro0 em4-uro1', 'em4-on');
        a.later(600, function () { a.show('em4-uc1'); a.add('em4-uro0', 'em4-on'); });
      }, wait: 3200 },
      { line: [19, 21, 22, 23], say: '危機の兆候があるメッセージはボットを経由しません。その人はすぐに<b>人</b>につながれ、<b>相談窓口</b>が案内されます。', run: function (a) {
        ucTab(a, 2);
        a.show('em4-ucr em4-uro em4-uc0 em4-uc1 em4-uc2');
        a.rm('em4-uro0', 'em4-on');
        a.later(500, function () { a.add('em4-uro1', 'em4-on'); a.show('em4-uc3 em4-un3'); });
      }, wait: 3400 },
      { line: [8, 10, 16, 23], say: 'どのユースケースでも、モデルは<b>フラグを立てる</b>だけで、判断は人が下します。', run: function (a) {
        a.show('em4-umo');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Ethics, privacy & regulation ======================= */
  var ET_P = [
    { ic: '✋', t: '同意型', d: '透明性を保つ: 動作中であることを伝え、本人の同意を得ます。隠れた採点はしません。' },
    { ic: '🔒', t: '機微なデータ', d: '感情は健康状態を示唆しえます。収集を減らし、保護し、削除します。' },
    { ic: '🎣', t: '操作', d: '気分を利用して販売や選択を迫ることは決してしません。' },
    { ic: '⚖', t: '規制', d: 'EU AI 法: 医療または安全目的を除き、職場や学校での感情認識は禁止。' }
  ];
  /* lim = workplace or school; exc = medical or safety purpose; oi = opt-in; ex = explained; ms = uses mood to sell */
  var ET_I = [
    { n: 'MoodMeter', d: 'オフィス職員の気分を Web カメラで採点', pl: 'work', pu: 'productivity', lim: 1, exc: 0, oi: 0, ex: 0, ms: 0 },
    { n: 'ClassPulse', d: '授業中の表情による「エンゲージメント」採点', pl: 'school', pu: 'engagement', lim: 1, exc: 0, oi: 0, ex: 1, ms: 0 },
    { n: 'PriceFeel', d: '買い物客が不安そうなときに「ラストチャンス!」のオファー', pl: 'shop', pu: 'sales', lim: 0, exc: 0, oi: 0, ex: 0, ms: 1 },
    { n: 'ChatLens', d: 'サポートチャットの口調を採点、ユーザーには知らせない', pl: 'support', pu: 'quality', lim: 0, exc: 0, oi: 0, ex: 0, ms: 0 },
    { n: 'SafeShift', d: '一人で働く夜勤者向けの苦痛アラーム', pl: 'work', pu: 'safety', lim: 1, exc: 1, oi: 1, ex: 1, ms: 0 },
    { n: 'CalmNote', d: 'スマートフォン上で分析する気分日記', pl: 'phone', pu: 'self-care', lim: 0, exc: 0, oi: 1, ex: 1, ms: 0 }
  ];
  /* rule index that decides each idea: 0 prohibited, 1 manipulation, 2 consent, 3 regulated exception, 4 go */
  var etRule = function (p) {
    if (p.lim && !p.exc) return 0;
    if (p.ms) return 1;
    if (!(p.oi && p.ex)) return 2;
    if (p.lim) return 3;
    return 4;
  };
  var ET_R = ET_I.map(etRule);
  var ET_V = [
    { t: 'STOP · 禁止された用途', tn: 'red', pr: [3] },
    { t: 'STOP · 操作', tn: 'red', pr: [2] },
    { t: 'FIX · 同意を得てから説明', tn: 'amber', pr: [0] },
    { t: 'REVIEW · 法的確認 + 安全策', tn: 'purple', pr: [3, 1] },
    { t: 'GO · 最小化、保護、削除', tn: 'green', pr: [1] }
  ];
  var ET_TALLY = { stop: ET_R.filter(function (r) { return r <= 1; }).length, fix: ET_R.filter(function (r) { return r === 2; }).length,
    rev: ET_R.filter(function (r) { return r === 3; }).length, go: ET_R.filter(function (r) { return r === 4; }).length };
  if (ET_R.join() !== '0,0,1,2,3,4' || ET_TALLY.stop !== 3 || ET_TALLY.fix !== 1 || ET_TALLY.rev !== 1 || ET_TALLY.go !== 1) throw new Error('emotion-ethics: data');

  var etCards = ids('em4-ep', 4), etRows = ids('em4-ei', ET_I.length);
  var etYes = function (v) { return v ? '✓' : '✗'; };
  /* show verdicts for every idea decided by a rule ≤ r; highlight the principles behind rule `hot` */
  var etUpTo = function (a, r, hot) {
    if (r >= 0) a.show(etRows);
    ET_I.forEach(function (p, k) {
      var id = 'em4-ev' + k, rr = ET_R[k];
      if (rr <= r) { a.text(id, ET_V[rr].t); tone(a, id, ET_V[rr].tn); tone(a, 'em4-ei' + k, ET_V[rr].tn); }
      else { a.text(id, '–'); tone(a, id, 'gray'); tone(a, 'em4-ei' + k, 'gray'); }
      a.rm('em4-ei' + k, 'glow');
      if (rr === hot || (hot === 3 && rr === 4 && r >= 4)) a.add('em4-ei' + k, 'glow');
    });
    a.rm(etCards, 'glow dim');
    if (hot >= 0) {
      var pr = ET_V[hot].pr.concat(hot === 3 && r >= 4 ? ET_V[4].pr : []);
      etCards.forEach(function (id, j) { a.add(id, pr.indexOf(j) >= 0 ? 'glow' : 'dim'); });
    }
  };

  S.push({
    level: 'pro', id: 'emotion-ethics', title: '倫理、プライバシーと規制', pillar: '倫理', file: 'review_board.py',
    tag: '感情に関わる機能が<b>うまく動くか</b>を問う前に、それが<b>許されるか</b>、<b>公正か</b>を問いましょう。同意、機微なデータ、操作、そして法律です。',
    code: [
      'IDEAS = [  # name, place, purpose, opt_in, explained, mood_sells',
      '    ("MoodMeter", "work", "productivity", 0, 0, 0),',
      '    ("ClassPulse", "school", "engagement", 0, 1, 0),',
      '    ("PriceFeel", "shop", "sales", 0, 0, 1),',
      '    ("ChatLens", "support", "quality", 0, 0, 0),',
      '    ("SafeShift", "work", "safety", 1, 1, 0),',
      '    ("CalmNote", "phone", "self-care", 1, 1, 0),',
      ']',
      'LIMITED = ("work", "school")    # EU AI Act: emotion recognition',
      'EXCEPT = ("medical", "safety")  # the narrow exceptions',
      '',
      'def review(name, place, purpose, opt_in, explained, mood_sells):',
      '    if place in LIMITED and purpose not in EXCEPT:',
      '        return "STOP: prohibited use"',
      '    if mood_sells:                  # a mood used to push a choice',
      '        return "STOP: manipulation"',
      '    if not (opt_in and explained):  # consent + transparency',
      '        return "FIX: ask, then explain"',
      '    if place in LIMITED:            # exception, still high-risk',
      '        return "REVIEW: legal + safeguards"',
      '    return "GO: minimise, protect, delete"  # sensitive data',
      '',
      'for idea in IDEAS:                # not legal advice: a first filter',
      '    print(idea[0], review(*idea))'
    ].join('\n'),
    html: svg() +
      ET_P.map(function (p, k) {
        return I('em4-ep' + k, 20 + k * 166, 10, '<div class="em4-pt"><b class="em4-pi">' + p.ic + '</b>' + p.t + '</div><small>' + p.d + '</small>',
          { w: 158, h: 96, cls: 'card em4-pc ' + ['blue', 'purple', 'red', 'amber'][k] + ' hidden' });
      }).join('') +
      ET_I.map(function (p, k) {
        return I('em4-ei' + k, 20, 116 + k * 41, '<div class="em4-il"><div class="em4-i1"><b>' + p.n + '</b><span>' + p.d + '</span></div>' +
          '<small>📍 ' + p.pl + ' · 🎯 ' + p.pu + ' · オプトイン ' + etYes(p.oi) + ' · 通知 ' + etYes(p.ex) + (p.ms ? ' · <em>気分を販売に利用</em>' : '') + '</small></div>' +
          '<span class="em4-vd gray" id="em4-ev' + k + '">–</span>', { w: 760, h: 36, cls: 'em4-idea gray hidden' });
      }).join('') +
      I('em4-elg', 20, 364, '一般的な情報であり、<b>法的助言ではありません</b>。法律は国によって異なり、時とともに変わります。弁護士に確認してください。',
        { w: 760, cls: 'em4-note gray em4-center hidden' }) +
      moral('em4-emo', 398, '「できるか？」の前に「すべきか？」を問う'),
    steps: [
      { line: [16, 17], say: '感情 AI は、人の表情、声、言葉からシグナルを読み取ります。第一の原則は<b>同意と透明性</b>です。本人が動作中であることを知り、それに同意していることです。', run: function (a) {
        a.show('em4-ep0'); a.add('em4-ep0', 'glow');
      }, wait: 3000 },
      { line: 20, say: '感情データは<b>機微なデータ</b>です。感情の推測は健康状態やストレスを示唆しえます。収集は最小限にし、保護し、早めに削除します。', run: function (a) {
        a.rm('em4-ep0', 'glow');
        a.show('em4-ep0 em4-ep1'); a.add('em4-ep1', 'glow');
      }, wait: 3000 },
      { line: [14, 15], say: '<b>操作</b>: 検出した気分を利用して購入を迫ったり、スクロールを続けさせたりすることは、弱っている瞬間につけ込む行為です。', run: function (a) {
        a.rm('em4-ep1', 'glow');
        a.show('em4-ep0 em4-ep1 em4-ep2'); a.add('em4-ep2', 'glow');
      }, wait: 3000 },
      { line: [8, 9], say: '<b>規制</b>: EU AI 法は、医療上または安全上の理由を除き、職場と学校での感情認識を禁止しています。プライバシー関連法はどこでも適用されます。', run: function (a) {
        a.rm('em4-ep2', 'glow');
        a.show(etCards); a.add('em4-ep3', 'glow');
        a.later(500, function () { a.show('em4-elg'); });
      }, wait: 3400 },
      { line: [0, 1, 2, 3, 4, 5, 6, 7], say: '架空の製品アイデア 6 件が審査委員会に届きます。どれも同じチェックを順番に通ります。', run: function (a) {
        a.rm(etCards, 'glow'); a.show(etCards); a.show('em4-elg');
        etUpTo(a, -1, -1);
        etRows.forEach(function (id, k) { a.later(120 * k, function () { a.show(id); }); });
      }, wait: 2800 },
      { line: [11, 12, 13], say: 'チェック 1、法律: MoodMeter（職場）と ClassPulse（学校）は生産性とエンゲージメントのために感情を推定するので<b>禁止</b>です。SafeShift は安全目的なので例外です。', run: function (a) {
        a.show(etCards); a.show('em4-elg');
        etUpTo(a, 0, 0);
      }, wait: 3400 },
      { line: [14, 15], say: 'チェック 2、操作: PriceFeel は買い物客が不安そうなときに「ラストチャンス」のオファーを表示します。感情を圧力に変えているので<b>中止</b>です。', run: function (a) {
        a.show(etCards); a.show('em4-elg');
        etUpTo(a, 1, 1);
      }, wait: 3200 },
      { line: [16, 17], say: 'チェック 3、同意: ChatLens は顧客に知らせずに口調を採点しています。まず<b>修正</b>が必要です。同意を求め、何を測るかを説明し、拒否する手段を用意します。', run: function (a) {
        a.show(etCards); a.show('em4-elg');
        etUpTo(a, 2, 2);
      }, wait: 3200 },
      { line: [18, 19, 20], say: 'SafeShift は職場での利用なので、<b>法的レビュー</b>と厳格な安全策の対象になります。CalmNote は機微なデータとして扱ったうえで<b>進めて</b>かまいません。集計: ' + ET_TALLY.stop + ' 件が STOP、 ' +
        ET_TALLY.fix + ' 件が FIX、 ' + ET_TALLY.rev + ' 件が REVIEW、 ' + ET_TALLY.go + ' 件が GO です。', run: function (a) {
        a.show(etCards); a.show('em4-elg');
        etUpTo(a, 4, 3);
      }, wait: 3600 },
      { line: [22, 23], say: '正確な機能であっても、作るべきではない場合があります。', run: function (a) {
        a.rm(etCards, 'glow dim'); a.rm(etRows, 'glow');
        a.show('em4-emo');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Designing a responsible emotional AI product ======================= */
  /* MoodMate (fictional): a voice-diary app that shows mood trends. Scores: 0 no, 1 partly, 2 yes. */
  var RS = [
    { t: '目的の限定', v: [1, 2], n: ['気分の傾向 + 広告ターゲティング', 'ユーザー本人のための気分の傾向、広告には使わない'] },
    { t: 'オプトイン', v: [0, 2], n: ['初期設定でオン', 'ユーザーがオンにするまでオフ'] },
    { t: 'オンデバイス処理', v: [0, 2], n: ['生の音声をクラウドに送信', 'モデルはスマートフォン上で動作'] },
    { t: '集計レポート', v: [0, 2], n: ['チームが各ユーザーの気分を見られる', '件数のみ、50 人以上のグループ'] },
    { t: '確信度の表示', v: [1, 2], n: ['「悲しみ 82%」を事実として表示', '「元気がない？」+ 確信度'] },
    { t: '人による上書き（オーバーライド）', v: [0, 2], n: ['ラベルを訂正できない', 'ユーザーがラベルを訂正でき、それが優先される'] },
    { t: '監査', v: [1, 1], n: ['ログのみ', '計画済み、アクセント別のバイアステストは未実施'] }
  ];
  var RS_MAX = 2 * RS.length, RS_PASS = 11, RS_MIN_GROUP = 50, RS_CONF = 0.58, RS_SURE = 0.7;
  var RS_TOT = [0, 1].map(function (v) { return sum(RS.map(function (r) { return r.v[v]; })); });
  var RS_GAPS = [0, 1].map(function (v) { return range(RS.length).filter(function (k) { return RS[k].v[v] === 0; }); });
  var RS_OK = [0, 1].map(function (v) { return RS_TOT[v] >= RS_PASS && !RS_GAPS[v].length; });
  var RS_OPEN = range(RS.length).filter(function (k) { return RS[k].v[1] === 1; });
  if (RS_TOT.join() !== '3,13' || RS_GAPS[0].join() !== '1,2,3,5' || RS_GAPS[1].length || RS_OK[0] || !RS_OK[1] ||
    RS_OPEN.join() !== '6' || !(RS_CONF < RS_SURE) || RS_MAX !== 14) throw new Error('responsible-emotional-ai: data');

  var rsRows = ids('em4-rr', RS.length);
  var rsDots = function (v) { return ['○○', '●○', '●●'][v] + ' ' + v; };
  var RS_TN = ['red', 'amber', 'green'];
  var rsCell = function (a, k, ver) {
    var id = 'em4-r' + (ver + 1) + 'c' + k, v = RS[k].v[ver];
    a.set(id, rsDots(v)); tone(a, id, RS_TN[v]);
  };
  /* rows < upto get their v2 fix (note + cell); the rest keep the v1 note */
  var rsFix = function (a, upto, hot) {
    RS.forEach(function (r, k) {
      var on = k < upto;
      a.text('em4-rn' + k, (on ? '<b>v2</b> ' : '<b>v1</b> ') + r.n[on ? 1 : 0]);
      if (on) rsCell(a, k, 1); else { a.text('em4-r2c' + k, '–'); tone(a, 'em4-r2c' + k, 'gray'); }
      a.rm('em4-rr' + k, 'glow');
      if (hot.indexOf(k) >= 0) a.add('em4-rr' + k, 'glow');
    });
  };
  var RS_SCR = [
    '<div class="em4-big red">あなたの悲しみ度は 82%</div><small class="em4-sm">MoodMate のパートナーと共有済み</small>',
    '<div class="em4-big blue">今日は少し元気がないようですか？</div><span class="chip amber em4-sure">自信なし · ' + Math.round(RS_CONF * 100) + '%</span>' +
      '<div class="em4-btns"><i>はい</i><i>そうでもない</i></div>'
  ];
  var RS_FLOW = [
    '🎙 生の音声 → ☁ クラウド → 📢 広告パートナー',
    '🎙 音声 → 📱 スマートフォン上 → 📈 傾向<br><small>チームは件数のみ閲覧（' + RS_MIN_GROUP + ' 人以上のグループ）</small>'
  ];
  var rsScore = function (a, ver) {
    var id = 'em4-rk' + ver;
    a.show(id);
    a.css(id + 'b', 'width', pct(RS_TOT[ver] / RS_MAX));
    a.set(id + 'v', RS_TOT[ver] + '/' + RS_MAX + (RS_OK[ver] ? ' ✓' : ' ✗ ' + RS_GAPS[ver].length + ' 件の不足'));
    a.set('em4-rt' + (ver + 1), String(RS_TOT[ver]));
    tone(a, 'em4-rt' + (ver + 1), RS_OK[ver] ? 'green' : 'red');
  };

  S.push({
    level: 'pro', id: 'responsible-emotional-ai', title: '責任ある感情 AI 製品の設計', pillar: 'デザイン', file: 'design_review.py',
    tag: '製品を<b>チェックリスト</b>（目的、オプトイン、オンデバイス、集計レポート、確信度、上書き、監査）で採点し、合格するまで設計し直します。',
    code: [
      'from collections import Counter',
      'CHECKLIST = ["purpose", "opt_in", "on_device", "aggregate",',
      '             "confidence", "override", "audit"]  # 0 no 1 partly 2 yes',
      'V1 = dict(purpose=1, opt_in=0, on_device=0, aggregate=0,',
      '          confidence=1, override=0, audit=1)',
      'V2 = dict(purpose=2, opt_in=2, on_device=2, aggregate=2,',
      '          confidence=2, override=2, audit=1)',
      '',
      'def score(design):',
      '    total = sum(design[k] for k in CHECKLIST)',
      '    gaps = [k for k in CHECKLIST if design[k] == 0]',
      '    return total, gaps, total >= 11 and not gaps',
      '',
      'def show_mood(guess, conf):         # confidence + override',
      '    ask = "?" if conf < 0.7 else ""',
      '    return f"Sounds {guess}{ask} · {conf:.0%} sure · [Fix it]"',
      '',
      'def team_report(moods, min_group=50):  # aggregate, never per person',
      '    if len(moods) < min_group:',
      '        return None                    # too few: could point to someone',
      '    return Counter(moods)              # counts only, no names',
      '',
      '# on-device: the model runs on the phone; raw audio never leaves',
      'print(score(V1))  # (3, [opt_in, on_device, aggregate, override], False)',
      'print(score(V2))  # (13, [], True) -> launch; audit is an open action'
    ].join('\n'),
    html: svg() +
      I('em4-rhd', 20, 16, '責任ある設計のチェックリスト · <b>0</b> いいえ · <b>1</b> 一部 · <b>2</b> はい', { w: 330, cls: 'label hidden' }) +
      I('em4-rh1', 358, 16, 'v1', { w: 58, cls: 'label em4-center hidden' }) +
      I('em4-rh2', 422, 16, 'v2', { w: 58, cls: 'label em4-center hidden' }) +
      RS.map(function (r, k) {
        return I('em4-rr' + k, 20, 42 + k * 44, '<b class="em4-cn">' + (k + 1) + '</b><div class="em4-cx"><b>' + r.t + '</b><small id="em4-rn' + k + '">–</small></div>' +
          '<span class="em4-sc gray" id="em4-r1c' + k + '">–</span><span class="em4-sc gray" id="em4-r2c' + k + '">–</span>', { w: 470, h: 38, cls: 'em4-ck blue hidden' });
      }).join('') +
      I('em4-rtot', 20, 352, '<span class="em4-cx"><b>合計</b> <small>合格: ≥ ' + RS_PASS + ' / ' + RS_MAX + ' かつ 0 なし</small></span>' +
        '<span class="em4-sc gray" id="em4-rt1">–</span><span class="em4-sc gray" id="em4-rt2">–</span>', { w: 470, h: 34, cls: 'em4-ck em4-tot gray hidden' }) +
      I('em4-rph', 510, 46, '<div class="em4-pht">MoodMate · <span id="em4-rpv">v1</span></div><div class="em4-scr" id="em4-rsc">' + RS_SCR[0] + '</div>',
        { w: 270, h: 170, cls: 'em4-phone hidden' }) +
      I('em4-rfl', 510, 226, '<div class="hd">データの行き先</div><div class="em4-flow" id="em4-rfb">' + RS_FLOW[0] + '</div>',
        { w: 270, cls: 'card red hidden' }) +
      I('em4-rsk', 510, 318, '<div class="hd">スコア</div>' + [0, 1].map(function (v) {
        return '<div class="em4-sr ' + (v ? 'green' : 'red') + ' hidden" id="em4-rk' + v + '"><span>v' + (v + 1) + '</span><span class="em4-bar"><i id="em4-rk' + v + 'b"></i></span>' +
          '<b id="em4-rk' + v + 'v">–</b></div>';
      }).join(''), { w: 270, h: 74, cls: 'card gray hidden' }) +
      moral('em4-rmo', 398, '制限は報道されてからではなく、初日から組み込みましょう。'),
    steps: [
      { line: [1, 2], say: '作り始める前に<b>チェックリスト</b>を書きます。7 項目をそれぞれ 0（いいえ）、1（一部）、2（はい）で採点します。合格には ≥ ' + RS_PASS + ' / ' + RS_MAX + ' で、0 が 1 つもないことが必要です。', run: function (a) {
        a.show('em4-rhd em4-rh1 em4-rh2 em4-rtot');
        rsRows.forEach(function (id, k) { a.later(100 * k, function () { a.show(id); }); });
      }, wait: 3000 },
      { line: [3, 4], say: '架空の音声日記アプリ <b>MoodMate v1</b> を見てみましょう。あなたの気分を事実のように告げ、生の音声をクラウドに送り、さらに広告パートナーにも渡します。', run: function (a) {
        a.show(rsRows); a.show('em4-rph em4-rfl');
        rsFix(a, 0, []);
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 23], say: 'v1 を採点します。合計 <b>' + RS_TOT[0] + '/' + RS_MAX + '</b>、0 が <b>' + RS_GAPS[0].length + '</b> 個です（オプトイン、オンデバイス、集計レポート、上書き）。まだ公開できません。', run: function (a) {
        a.show(rsRows); rsFix(a, 0, RS_GAPS[0]);
        RS.forEach(function (r, k) { a.later(90 * k, function () { rsCell(a, k, 0); }); });
        a.later(700, function () { a.show('em4-rsk'); rsScore(a, 0); });
      }, wait: 3400 },
      { line: 5, say: '修正 1–2: 明示した<b>目的</b>は 1 つ、ユーザー本人の気分の傾向だけで、広告には使いません。<b>オプトイン</b>: ユーザーがオンにするまでオフで、簡単にオフにしたり削除したりできます。', run: function (a) {
        rsFix(a, 2, [0, 1]);
        a.text('em4-rpv', 'v2 下書き');
      }, wait: 3200 },
      { line: [17, 18, 19, 20, 22], say: '修正 3–4: モデルは<b>スマートフォン上</b>で動くので、生の音声は端末から出ません。チームが見られるのは<b>件数</b>だけで、対象は ' + RS_MIN_GROUP + ' 人以上のグループに限られます。1 人だけを見ることはありません。', run: function (a) {
        rsFix(a, 4, [2, 3]);
        a.set('em4-rfb', RS_FLOW[1]); tone(a, 'em4-rfl', 'green');
      }, wait: 3400 },
      { line: [13, 14, 15], say: '修正 5–6: 推測は、どれだけ<b>確か</b>かを添えて質問の形で示し（' + Math.round(RS_CONF * 100) + '% &lt; ' + Math.round(RS_SURE * 100) +
        '% なので「?」を付ける）、ユーザーが<b>訂正</b>できるようにします。本人の言葉が優先されます。', run: function (a) {
        rsFix(a, 6, [4, 5]);
        a.set('em4-rfb', RS_FLOW[1]); tone(a, 'em4-rfl', 'green');
        a.text('em4-rsc', RS_SCR[1]); a.flash('em4-rph', 'pulse');
      }, wait: 3400 },
      { line: 6, say: '修正 7、<b>監査</b>: 計画は書かれていますが、アクセントや年齢をまたいだバイアステストはまだ実施していません。そのため正直に 1 点とします。', run: function (a) {
        rsFix(a, 7, [6]);
        a.text('em4-rsc', RS_SCR[1]); a.text('em4-rpv', 'v2');
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 24], say: 'v2 のスコアは <b>' + RS_TOT[1] + '/' + RS_MAX + '</b> で 0 はありません。公開の準備が整い、バイアステストは未完了のアクションとして追跡します。', run: function (a) {
        rsFix(a, 7, RS_OPEN);
        a.show('em4-rsk'); rsScore(a, 0);
        a.later(300, function () { rsScore(a, 1); tone(a, 'em4-rsk', 'green'); });
      }, wait: 3400 },
      { line: [22, 23, 24], say: '責任ある設計とは、約束ではなく、検証できる選択の積み重ねです。', run: function (a) {
        a.rm(rsRows, 'glow');
        a.show('em4-rmo');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'emotion-use-cases': {
      facts: [
        ['コールセンター分析', '音声分析は、大きな声、長い沈黙、否定的な言葉などの兆候で通話を採点します。役に立つ出力は判定ではなく、<b>見直すべき瞬間</b>です'],
        ['平滑化', '数区間にわたる移動平均や指数平滑化により、一時的に声が大きくなった瞬間だけでアラートが出るのを防ぎます'],
        ['大規模なフィードバック分析', 'レビューごとの感情極性や感情のラベルをトピック別に集計し、確信度の低いラベルは人のレビュー待ちに回します'],
        ['ウェルビーイング向けチャットボット', '支援やセルフヘルプの手順を提供できますが、セラピーの代わりにはなりません。危機の兆候は人と相談窓口につなぐ必要があります']
      ],
      pitfalls: [
        '顧客の感情スコアでオペレーターの成績や給与を判断すること。スコアにはオペレーターだけでなく、顧客の状況も同じくらい反映されています。',
        '顧客のプロフィールに感情ラベルを保存し、本人の知らないうちに後で（価格設定、優先度、マーケティングに）使うこと。',
        'ウェルビーイング・ボットをセラピストのように振る舞わせたり、危機のメッセージの検出をキーワードリストだけに頼ったりすること。'
      ],
      uses: [
        'コンタクトセンターでの、スーパーバイザー向け「サポートが必要かもしれない」アラートと通話後のコーチング。',
        '製品・サービスチームが、どのトピックが否定的なフィードバックを生んでいるかを週ごとに追跡。',
        '支援的な返信をし、専門家の支援を案内するセルフヘルプ・日記アプリ。'
      ],
      interview: [
        { q: 'いら立ちのスコアが、自動アクションではなく人の対応のきっかけになるべきなのはなぜですか？', a: '感情の推定はノイズが多く、文脈に左右されます。人なら話を聞いて状況を理解し、判断できます。誤った推測に基づく自動アクション（通話を切る、オファーを変えるなど）は顧客に害を与えます。' },
        { q: '一時的なノイズでアラートが出るのをどう防ぎますか？', a: '移動平均や指数平滑化でスコアを時間方向に平滑化し、平滑化した値でアラートを出します。または、しきい値を超える区間が複数回連続することを条件にします。' },
        { q: 'ウェルビーイング向けチャットボットは、危機の兆候を見つけたら何をしなければなりませんか？', a: '通常の流れを止め、思いやりをもって応答し、訓練を受けた人と、地域の緊急連絡先や相談窓口につなぎます。危機の検出は臨床医とともにテストし、迷ったらエスカレーションする側に倒すべきです。' }
      ]
    },

    'emotion-ethics': {
      facts: [
        ['EU AI 法 第 5 条', '医療上または安全上の理由を除き、職場と教育の場で人の感情を推定する AI を禁止（2025 年 2 月から適用）'],
        ['同法のその他の規定', 'その他の感情認識システムは高リスクとして扱われ、対象となる人に通知しなければなりません'],
        ['機微なデータ', '推定された感情から健康状態などの私的な特性がわかることがあり、その元になるデータには GDPR などのプライバシー関連法が適用されます'],
        ['操作', '検出した感情状態を使って購入や判断を誘導することは、弱っている瞬間につけ込む行為です']
      ],
      pitfalls: [
        '法的チェックだけでレビューを終えること。合法であっても、不公正だったり有害だったりすることがあります。',
        '同意を利用規約の中に埋もれさせること。同意は具体的で、十分な説明に基づき、簡単に撤回できるものであるべきです。',
        '「動画ではなくスコアしか保存しない」からデータは無害だと考えること。機微なのはスコアそのものです。'
      ],
      uses: [
        '開発前に感情関連の機能を審査する製品レビュー委員会。',
        '目的、データ、保存期間、結果を閲覧できる人を記録するプライバシー影響評価。',
        '感情分析が動作中であることと、その内容を人々に伝える透明性に関する通知。'
      ],
      interview: [
        { q: 'EU AI 法は職場での感情認識について何と定めていますか？', a: '医療上または安全上の理由によるシステムを除き、職場と教育機関で人の感情を推定する AI システムを禁止しています。これは一般的な情報であり、個別のケースには法的助言が必要です。' },
        { q: '感情データが機微なデータとみなされるのはなぜですか？', a: '人の内面の状態に関するものであり、ストレスやうつなどの健康状態を明らかにしうるうえ、操作や差別に使われる可能性があるからです。最小化、保護、短期間の保存が必要です。' },
        { q: 'AI 製品による感情的な操作の例を挙げてください。', a: '買い物客が不安そうなときに「ラストチャンス」の割引を表示する、悲しんでいるユーザーをさらにスクロールさせるよう仕向ける、などです。どちらも検出した感情を使って、本人の利益に反する方向へ行動を誘導しています。' }
      ]
    },

    'responsible-emotional-ai': {
      facts: [
        ['目的の限定', '目的を 1 つ明示し、データはその目的にだけ使います。新しい目的には新たな同意が必要です'],
        ['オンデバイス処理', 'モデルをスマートフォン上で動かすことで、生の音声や映像をサーバーに送りません。保存するのはユーザーが残すと選んだ結果だけです'],
        ['集計レポート', '最小人数（例: 50 人以上）を超えるグループの件数だけを示し、個人を特定できないようにします'],
        ['監査', 'グループ別（アクセント、年齢、肌の色、言語）に精度をテストし、モデルのバージョンを記録し、定期的に再レビューします']
      ],
      pitfalls: [
        '推測を、不確かさを添えた質問ではなく事実として（「あなたは悲しんでいます」）示すこと。',
        '小さなグループや珍しい特性から 1 人を特定できてしまうのに、設計を「匿名」と呼ぶこと。',
        'チェックリストを甘く採点すること。一部しかできていない項目は 1 点とし、アクションリストに残すべきです。'
      ],
      uses: [
        '感情やウェルビーイングに関わる機能の設計レビューとリリース判定。',
        'プライバシー・バイ・デザインの取り組み: データマップ、保存ルール、オンデバイスモデル。',
        '限界とグループ別のテスト結果を記載したモデルカードや透明性ノート。'
      ],
      interview: [
        { q: '確信度を示し、ユーザーが感情ラベルを上書きできるようにするのはなぜですか？', a: '感情認識は不確かであり、自分の気持ちを一番よく知っているのは本人だからです。確信度を示すことで期待値を適切に設定でき、訂正はユーザーを尊重すると同時に、モデル改善に役立つフィードバックにもなります。' },
        { q: 'レポートで最小グループサイズを設ける意味は何ですか？', a: '小さなグループでは個人を特定できてしまいます。50 人などの最小サイズを設けることで、レポートを人ではなく傾向についてのものに保てます。' },
        { q: '公開前に感情認識モデルをどう監査しますか？', a: '代表的なデータでグループ別に精度とキャリブレーションを測り、誤り率を比較し、よくある失敗を人の目で確認し、限界を文書化し、モデルを更新するたびに繰り返します。' }
      ]
    }
  });
})();
