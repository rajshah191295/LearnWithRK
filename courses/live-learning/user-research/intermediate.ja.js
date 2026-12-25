/* User Research track: Intermediate lessons (level 'mid'): running an interview, usability testing, surveys.
 * Stage is 800 x 450 px. NOTES panel; steps find their note line by full text with `at`.
 * Every step calls view(a, k), which paints the whole picture for step k (deep links match playback).
 * Every class and id starts with uxr2- (CSS: intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'uxr2-off'); else a.rm(ids, 'uxr2-off'); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var steps = function (list, view) {
    return list.map(function (s, k) { return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { view(a, k); } }; });
  };
  var S = [];

  /* ======================= 4. Running an Interview ======================= */
  var ivCode = [
    '# インタビューを進める',
    '計画のある 45 分の会話',
    '',
    '# 事前',
    '- ディスカッションガイド：台本ではなく、話題と問いかけ',
    '- 同意：録画、メモ、データの使い方',
    '',
    '# 5 つのパート',
    '- 1. 歓迎と同意（5 分）',
    '- 2. ウォームアップ：役割や 1 日の様子（5 分）',
    '- 3. メインの話：最後にそれが起きたとき（20 分）',
    '- 4. 深掘り：「見せてもらえますか？」（10 分）',
    '- 5. まとめ：「聞き漏らしたことは？」（5 分）',
    '',
    '# 実施中',
    '- 相手が約 80%、あなたは約 20% 話す',
    '- 2 人目がメモを取る',
    '- 自分の意見ではなく、相手がしたこと・言ったことを書く',
    '',
    '# 事後',
    '- 1 時間以内に短い要約を書く',
    '- お礼を伝え、謝礼を送る'
  ];
  var ivAt = finder(ivCode, 'interviews');
  var IV_MIN = [5, 5, 20, 10, 5];
  var IV_LBL = ['歓迎', 'ウォームアップ', 'メインの話', '深掘り', 'まとめ'];
  var IV_TONE = ['gray', 'blue', 'purple', 'green', 'amber'];
  var IV_TOTAL = IV_MIN.reduce(function (s, m) { return s + m; }, 0);
  var IV_THEM = 80;
  if (IV_TOTAL !== 45 || IV_MIN[2] !== 20 || IV_THEM + 20 !== 100) throw new Error('interviews: data drifted');
  var ivSegs = IV_MIN.map(function (m, k) {
    return '<div class="uxr2-seg ' + IV_TONE[k] + '" id="uxr2-iv-g' + k + '" style="width:' + (m / IV_TOTAL * 100).toFixed(3) + '%"><b>' + IV_LBL[k] + '</b><small>' + m + ' 分</small></div>';
  }).join('');
  var IV_ALL = 'uxr2-iv-time uxr2-iv-guide uxr2-iv-cons uxr2-iv-room uxr2-iv-notes uxr2-iv-after uxr2-iv-moral';
  S.push({
    level: 'mid', id: 'interviews', title: 'インタビューを進める', pillar: 'インタビュー', file: 'interviews.md',
    tag: 'よいインタビューには<b>5 つのパートの計画</b>があり、話すのは主に参加者です。',
    code: ivCode.join('\n'),
    html:
      I('uxr2-iv-time', 20, 28, '<div class="hd">45 分のインタビュー · Kumo Kitchen</div><div class="uxr2-tl">' + ivSegs + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('uxr2-iv-guide', 20, 128, '<div class="hd">ディスカッションガイド</div><div class="uxr2-li">話題と問いかけ</div><div class="uxr2-li">読み上げる台本ではない</div>', { w: 240, cls: 'card blue hidden' }) +
      I('uxr2-iv-cons', 20, 240, '<div class="hd">同意</div><div class="uxr2-li">✓ 録画してもよいか</div><div class="uxr2-li">✓ メモを見る人</div><div class="uxr2-li">✓ いつでも中止できる</div>', { w: 240, cls: 'card green hidden' }) +
      I('uxr2-iv-room', 280, 128, '<div class="hd">その場にいる人</div><div class="uxr2-ppl"><span><i class="uxr2-av blue">M</i>司会</span><span><i class="uxr2-av purple">P</i>参加者</span><span><i class="uxr2-av gray">N</i>記録係</span></div>' +
        '<div class="uxr2-ratio"><i class="uxr2-r-them" id="uxr2-iv-them">参加者 80%</i><i class="uxr2-r-us" id="uxr2-iv-us">20%</i></div>', { w: 240, cls: 'card purple hidden' }) +
      I('uxr2-iv-notes', 540, 128, '<div class="hd">メモ</div><div class="uxr2-li uxr2-ok">✓ 料金を 2 回スクロールで通過</div><div class="uxr2-li uxr2-ok">✓「18 時までに必要」</div><div class="uxr2-li uxr2-no">✗ 料金が大嫌いらしい</div>', { w: 240, cls: 'card amber hidden' }) +
      I('uxr2-iv-after', 280, 300, '<div class="hd">セッション後</div><span class="chip blue">1 時間以内に要約</span> <span class="chip green">謝礼を送付</span>', { w: 500, cls: 'card gray hidden' }) +
      moral('uxr2-iv-moral', '会話を計画し、あとは相手に話してもらう'),
    steps: steps([
      [ivAt('# インタビューを進める', '計画のある 45 分の会話', '# 事前', '- ディスカッションガイド：台本ではなく、話題と問いかけ'), 'セッションの前に<b>ディスカッションガイド</b>を書きます：話題とよい問いかけです。台本ではなく地図です。', 3600],
      [ivAt('- 同意：録画、メモ、データの使い方', '- 1. 歓迎と同意（5 分）'), '最初の 5 分：歓迎して<b>同意</b>を得ます。何を記録し、誰が見るか、いつでもやめられることを伝えます。', 3600],
      [ivAt('- 2. ウォームアップ：役割や 1 日の様子（5 分）'), '1 日の様子についての短い<b>ウォームアップ</b>で、相手は緊張がほぐれ、あなたは背景がわかります。'],
      [ivAt('- 3. メインの話：最後にそれが起きたとき（20 分）'), '中心となる <b>20 分</b>：最後にその問題があったときの話を、一歩ずつ聞きます。', 3600],
      [ivAt('- 4. 深掘り：「見せてもらえますか？」（10 分）', '- 5. まとめ：「聞き漏らしたことは？」（5 分）'), '次に<b>深掘り</b>（「見せてもらえますか？」）とまとめ。合計：5 + 5 + 20 + 10 + 5 = <b>45 分</b>。', 3800],
      [ivAt('# 実施中', '- 相手が約 80%、あなたは約 20% 話す'), 'セッション中は参加者が約 <b>80%</b> の時間を話します。あなたが多く話すなら、学ぶのではなく売り込んでいます。', 3600],
      [ivAt('- 2 人目がメモを取る', '- 自分の意見ではなく、相手がしたこと・言ったことを書く'), '<b>記録係</b>は人がしたこと・言ったことを書きます。「料金が大嫌いらしい」は意見です。事実を書きましょう。', 3800],
      [ivAt('# 事後', '- 1 時間以内に短い要約を書く', '- お礼を伝え、謝礼を送る'), '記憶が新しいうちに 1 時間以内に<b>短い要約</b>を書き、謝礼を送ります。'],
      [ivAt('計画のある 45 分の会話'), '会話を計画し、あとは相手に<b>話してもらいましょう</b>。']
    ], function (a, k) {
      var on = ['uxr2-iv-time', 'uxr2-iv-guide'];
      if (k >= 1) on.push('uxr2-iv-cons');
      if (k >= 5) on.push('uxr2-iv-room');
      if (k >= 6) on.push('uxr2-iv-notes');
      if (k >= 7) on.push('uxr2-iv-after');
      if (k >= 8) on.push('uxr2-iv-moral');
      a.hide(IV_ALL); a.show(on.join(' '));
      var lit = k >= 4 ? 5 : k >= 3 ? 3 : k >= 2 ? 2 : k >= 1 ? 1 : 0;
      IV_MIN.forEach(function (m, i) { a.rm('uxr2-iv-g' + i, 'uxr2-lit uxr2-now'); if (i < lit) a.add('uxr2-iv-g' + i, 'uxr2-lit'); });
      if (k >= 1 && k <= 4) a.add('uxr2-iv-g' + (k === 4 ? 3 : lit - 1), 'uxr2-now');
      a.css('uxr2-iv-them', 'width', k >= 5 ? IV_THEM + '%' : '50%');
      a.css('uxr2-iv-us', 'width', k >= 5 ? (100 - IV_THEM) + '%' : '50%');
      if (k === 6) a.flash('uxr2-iv-notes');
    })
  });

  /* ======================= 5. Usability Testing ======================= */
  var utCode = [
    '# ユーザビリティテスト',
    '実際の人が実際のタスクを試す様子を観察する',
    '',
    '# 準備',
    '- タスク 3 つ。クリック手順ではなく目標として書く',
    '- 思考発話：何を探しているか声に出す',
    '- 手伝わない。「あなたならどうしますか？」と返す',
    '',
    '# 測定',
    '- 成功：手助けなしでできたか？',
    '- 問題とその深刻さ',
    '',
    '# 1 ラウンド 5 人',
    '- Nielsen & Landauer：1 人で問題の約 31% が見つかる',
    '- 5 人で約 84% が見つかる',
    '- 直して、もう一度テストする',
    '',
    '# 深刻度',
    '- ブロッカー：完了できない',
    '- 重大：遅い、または手助けが必要',
    '- 軽微：ちょっとした不満'
  ];
  var utAt = finder(utCode, 'usability-test');
  var UT_TASKS = ['ヴィーガンのレシピを探す', '配達日を変更する', 'プランを 1 週間休止する'];
  /* rows = participants P1..P5, cols = tasks; ok = done alone, help = needed a hint, fail = gave up */
  var UT = [['ok', 'ok', 'fail'], ['ok', 'help', 'fail'], ['ok', 'ok', 'ok'], ['ok', 'help', 'fail'], ['ok', 'ok', 'fail']];
  var UT_RATE = [0, 1, 2].map(function (t) { return Math.round(UT.filter(function (r) { return r[t] === 'ok'; }).length / UT.length * 100); });
  var UT_L = 0.31; /* average share of issues one user reveals (Nielsen & Landauer, 1993) */
  var utFound = function (n) { return Math.round((1 - Math.pow(1 - UT_L, n)) * 100); };
  if (UT_RATE.join() !== '100,60,20' || utFound(1) !== 31 || utFound(5) !== 84) throw new Error('usability-test: data drifted');
  var UT_SYM = { ok: '✓', help: 'H', fail: '✗' };
  var UT_TONE = { ok: 'green', help: 'amber', fail: 'red' };
  var utGrid = '<div class="uxr2-gr uxr2-gh"><span></span><span>T1</span><span>T2</span><span>T3</span></div>' +
    UT.map(function (r, p) {
      return '<div class="uxr2-gr"><span>P' + (p + 1) + '</span>' + r.map(function (c, t) { return '<i class="uxr2-cell" id="uxr2-ut-c' + p + t + '"></i>'; }).join('') + '</div>';
    }).join('') +
    '<div class="uxr2-gr uxr2-gs" id="uxr2-ut-rate"><span>成功率</span>' + UT_RATE.map(function (v) { return '<b class="' + (v >= 80 ? 'green' : v >= 50 ? 'amber' : 'red') + '">' + v + '%</b>'; }).join('') + '</div>';
  /* discovery curve: n = 1..10 users */
  var CW = 330, CH = 120, cx = function (n) { return 14 + (n - 1) * 34; }, cy = function (p) { return 10 + CH - p * 1.1; };
  var pts = [];
  for (var n = 1; n <= 10; n++) pts.push(cx(n) + ',' + cy(utFound(n)).toFixed(1));
  var curve = '<svg class="uxr2-curve" viewBox="0 0 ' + CW + ' ' + (CH + 22) + '" aria-hidden="true">' +
    '<line class="uxr2-axis" x1="10" y1="' + (CH + 10) + '' + '" x2="' + CW + '" y2="' + (CH + 10) + '"/>' +
    '<polyline id="uxr2-ut-line" class="uxr2-pl" pathLength="1" points="' + pts.join(' ') + '"/>' +
    '<circle id="uxr2-ut-dot" class="uxr2-dot" r="6" cx="' + cx(5) + '" cy="' + cy(utFound(5)).toFixed(1) + '"/>' +
    '<text class="uxr2-tx" x="' + cx(1) + '" y="' + (CH + 21) + '">1</text><text class="uxr2-tx" x="' + cx(5) + '" y="' + (CH + 21) + '">5</text><text class="uxr2-tx" x="' + cx(10) + '" y="' + (CH + 21) + '">10</text></svg>';
  var UT_ALL = 'uxr2-ut-tasks uxr2-ut-grid uxr2-ut-say uxr2-ut-curve uxr2-ut-iss uxr2-ut-moral';
  S.push({
    level: 'mid', id: 'usability-test', title: 'ユーザビリティテスト', pillar: 'テスト', file: 'usability-test.md',
    tag: '5 人が<b>実際のタスク</b>を試す様子を観察すれば、大きな問題の多くが見えます。',
    code: utCode.join('\n'),
    html:
      I('uxr2-ut-tasks', 20, 26, '<div class="hd">タスク（クリックではなく目標）</div>' + UT_TASKS.map(function (t, k) { return '<div class="uxr2-li"><b>T' + (k + 1) + '</b> ' + t + '</div>'; }).join(''), { w: 370, cls: 'card blue hidden' }) +
      I('uxr2-ut-grid', 20, 156, '<div class="hd">結果 · H = 手助けが必要</div>' + utGrid, { w: 370, cls: 'card gray hidden' }) +
      I('uxr2-ut-say', 412, 26, '<b>P2 の思考発話：</b>「配達日…アカウントの中かな？ 違う…設定？」', { w: 368, cls: 'uxr2-bub purple hidden' }) +
      I('uxr2-ut-curve', 412, 26, '<div class="hd">見つかった問題の割合</div>' + curve + '<div class="uxr2-cap" id="uxr2-ut-cv">5 人 → 約 84%</div>', { w: 368, cls: 'card purple hidden' }) +
      I('uxr2-ut-iss', 412, 236, '<div class="hd">深刻度別の問題</div>' +
        '<div class="uxr2-li"><b class="uxr2-sev red">ブロッカー</b> 休止の操作がヘルプページに隠れている</div>' +
        '<div class="uxr2-li"><b class="uxr2-sev amber">重大</b> 配達日がアカウントの中にある</div>' +
        '<div class="uxr2-li"><b class="uxr2-sev gray">軽微</b> アイコンにラベルがない</div>', { w: 368, cls: 'card red hidden' }) +
      moral('uxr2-ut-moral', '5 人でテストし、見たものを直し、もう一度テストする'),
    steps: steps([
      [utAt('# ユーザビリティテスト', '実際の人が実際のタスクを試す様子を観察する', '# 準備', '- タスク 3 つ。クリック手順ではなく目標として書く'), '<b>タスクは目標として</b>書きます：「設定をクリックして休止を押す」ではなく「プランを 1 週間休止する」。クリック手順は答えを教えてしまいます。', 3800],
      [utAt('- 思考発話：何を探しているか声に出す', '- 手伝わない。「あなたならどうしますか？」と返す'), '参加者は試しながら<b>思考発話</b>をします。あなたは手伝いません。聞かれたら「あなたならどうしますか？」と返します。', 3600],
      [utAt('# 測定', '- 成功：手助けなしでできたか？'), '各試行を記録します：自力で完了（✓）、手助けが必要（H）、あきらめた（✗）。P1 と P2 が終わりました。'],
      [utAt('- 成功：手助けなしでできたか？'), '5 人が終わると、パターンははっきりします。各タスクに<b>成功率</b>が出ます。'],
      [utAt('- 成功：手助けなしでできたか？'), 'T1：<b>100%</b>。T2：60%。T3（プランの休止）はわずか <b>20%</b>。まずここを見るべきです。', 3600],
      [utAt('- 問題とその深刻さ', '# 深刻度', '- ブロッカー：完了できない', '- 重大：遅い、または手助けが必要', '- 軽微：ちょっとした不満'), '各問題に<b>深刻度</b>をつけます：ブロッカーは人を止め、重大は遅らせ、軽微は不満を生みます。', 3800],
      [utAt('# 1 ラウンド 5 人', '- Nielsen & Landauer：1 人で問題の約 31% が見つかる'), 'なぜ 5 人？ Nielsen と Landauer の研究では、1 人で平均約 <b>31%</b> の問題が見つかりました。人が増えるほど新しい問題は減っていきます。', 4000],
      [utAt('- 5 人で約 84% が見つかる', '- 直して、もう一度テストする'), '5 人で約 <b>84%</b>：1 − 0.69<sup>5</sup>。15 人を 1 回テストするより、直して小さなラウンドをもう一度行うほうがよいのです。', 4000],
      [utAt('実際の人が実際のタスクを試す様子を観察する'), '<b>5 人</b>でテストし、見たものを直し、もう一度テストしましょう。']
    ], function (a, k) {
      var on = ['uxr2-ut-tasks'];
      if (k >= 1 && k <= 5) on.push('uxr2-ut-say');
      if (k >= 2) on.push('uxr2-ut-grid');
      if (k >= 5) on.push('uxr2-ut-iss');
      if (k >= 6) on.push('uxr2-ut-curve');
      if (k >= 8) on.push('uxr2-ut-moral');
      a.hide(UT_ALL); a.show(on.join(' '));
      var rows = k >= 3 ? 5 : k >= 2 ? 2 : 0;
      UT.forEach(function (r, p) {
        r.forEach(function (c, t) {
          var id = 'uxr2-ut-c' + p + t;
          a.text(id, p < rows ? UT_SYM[c] : '');
          tone(a, id, p < rows ? UT_TONE[c] : 'gray');
        });
      });
      off(a, 'uxr2-ut-rate', k < 4);
      a.rm('uxr2-ut-c02 uxr2-ut-c12 uxr2-ut-c32 uxr2-ut-c42', 'glow');
      if (k === 4) a.add('uxr2-ut-c02 uxr2-ut-c12 uxr2-ut-c32 uxr2-ut-c42', 'glow');
      a.rm('uxr2-ut-line', 'uxr2-on'); if (k >= 6) a.add('uxr2-ut-line', 'uxr2-on');
      a.rm('uxr2-ut-dot', 'uxr2-on'); if (k >= 7) a.add('uxr2-ut-dot', 'uxr2-on');
      off(a, 'uxr2-ut-cv', k < 7);
    })
  });

  /* ======================= 6. Surveys That Work ======================= */
  var svCode = [
    '# 役に立つアンケート',
    '答えは多いが、聞いた質問の答えだけ',
    '',
    '# 明確な質問を書く',
    '- 1 つの質問に 1 つの内容',
    '- 「アプリは速くて使いやすいですか？」は 2 つを聞いている',
    '- バランスの取れた尺度：1 とても難しい … 5 とても簡単',
    '',
    '# 誰が答えるのか？',
    '- 2,000 人に依頼、400 人が回答：回答率 20%',
    '- とても満足な人ととても不満な人ほど回答する',
    '',
    '# どれくらい確かか？',
    '- 誤差の幅（95%）：約 1.96 × √(p(1−p)/n)',
    '- 回答 400 件、最悪の場合 p = 50% → 約 ±4.9 ポイント',
    '- 回答を 4 倍にすると誤差は半分になる',
    '',
    '# アンケートが向いていること',
    '- 何人、どのくらいの頻度、どのくらい満足か',
    '- 「なぜ」には向かない：インタビューで補う'
  ];
  var svAt = finder(svCode, 'surveys');
  var SV_INV = 2000, SV_REP = 400, SV_DOT = 10, SV_SAT = 62;
  var moe = function (n) { return Math.round(1.96 * Math.sqrt(0.25 / n) * 1000) / 10; };
  var SV_M1 = moe(SV_REP), SV_M2 = moe(SV_REP * 4);
  if (SV_REP / SV_INV !== 0.2 || SV_M1 !== 4.9 || SV_M2 !== 2.5 || SV_INV / SV_DOT !== 200) throw new Error('surveys: data drifted');
  /* which dots reply: a fixed pseudo-random pick of 40 of the 200 */
  var SV_LIT = {}, seed = 7, picked = 0;
  for (var guard = 0; picked < SV_REP / SV_DOT && guard < 1000; guard++) { seed = (seed * 21 + 41) % 200; if (!SV_LIT[seed]) { SV_LIT[seed] = 1; picked++; } }
  if (picked !== SV_REP / SV_DOT) throw new Error("surveys: dot pick");
  var svDots = '';
  for (var d = 0; d < SV_INV / SV_DOT; d++) svDots += '<i class="uxr2-d' + (SV_LIT[d] ? ' uxr2-rep' : '') + '"></i>';
  var band = function (m) { /* scale 40%..80% → 0..100% of the track */
    var lo = SV_SAT - m, hi = SV_SAT + m;
    return { left: ((lo - 40) / 40 * 100).toFixed(2) + '%', width: ((hi - lo) / 40 * 100).toFixed(2) + '%', txt: lo.toFixed(1) + '–' + hi.toFixed(1) + '%' };
  };
  var B1 = band(SV_M1), B2 = band(SV_M2);
  var SV_ALL = 'uxr2-sv-q uxr2-sv-scale uxr2-sv-dots uxr2-sv-bias uxr2-sv-moe uxr2-sv-moral';
  S.push({
    level: 'mid', id: 'surveys', title: '役に立つアンケート', pillar: 'アンケート', file: 'surveys.md',
    tag: '明確な質問、<b>誰が答えたか</b>の正直な確認、そして数字を信じる前に誤差の幅。',
    code: svCode.join('\n'),
    html:
      I('uxr2-sv-q', 20, 26, '<div class="hd">アンケートの質問</div>' +
        '<div class="uxr2-sq uxr2-bad" id="uxr2-sv-bad">アプリは速くて使いやすいですか？ <b class="chip red" id="uxr2-sv-two">1 つに 2 つの質問</b></div>' +
        '<div class="uxr2-sq uxr2-good" id="uxr2-sv-g1">Q1 · アプリの速さをどう感じますか？</div><div class="uxr2-sq uxr2-good" id="uxr2-sv-g2">Q2 · 注文はどのくらい簡単でしたか？</div>', { w: 370, cls: 'card gray hidden' }) +
      I('uxr2-sv-scale', 20, 166, '<div class="uxr2-scale"><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i></div><div class="uxr2-ends"><span>とても難しい</span><span>どちらでもない</span><span>とても簡単</span></div>', { w: 370, cls: 'card blue hidden' }) +
      I('uxr2-sv-dots', 410, 26, '<div class="hd">2,000 人に依頼 · 1 点 = 10 人</div><div class="uxr2-dots" id="uxr2-sv-grid">' + svDots + '</div><div class="uxr2-cap" id="uxr2-sv-rr">400 人が回答 → 回答率 20%</div>', { w: 370, cls: 'card purple hidden' }) +
      I('uxr2-sv-bias', 410, 262, '<span class="chip green">とても満足：回答する</span> <span class="chip red">とても不満：回答する</span> <span class="chip gray">静かな中間層：答えないことが多い</span>', { w: 370, cls: 'uxr2-chips hidden' }) +
      I('uxr2-sv-moe', 20, 256, '<div class="hd">「満足」：回答の 62%</div>' +
        '<div class="uxr2-mrow"><span>回答 400 件</span><div class="uxr2-mtrack"><i class="uxr2-band" id="uxr2-sv-b1" style="left:' + B1.left + ';width:' + B1.width + '"></i><em style="left:' + ((SV_SAT - 40) / 40 * 100) + '%"></em></div><b>±' + SV_M1 + '</b></div>' +
        '<div class="uxr2-mrow" id="uxr2-sv-r2"><span>回答 1,600 件</span><div class="uxr2-mtrack"><i class="uxr2-band green" id="uxr2-sv-b2" style="left:' + B2.left + ';width:' + B2.width + '"></i><em style="left:' + ((SV_SAT - 40) / 40 * 100) + '%"></em></div><b>±' + SV_M2 + '</b></div>' +
        '<div class="uxr2-cap" id="uxr2-sv-rng">本当の値はおそらく ' + B1.txt + '</div>', { w: 370, cls: 'card amber hidden' }) +
      moral('uxr2-sv-moral', 'アンケートは数え、インタビューは説明する。誰が答えたかを知る'),
    steps: steps([
      [svAt('# 役に立つアンケート', '答えは多いが、聞いた質問の答えだけ'), 'Kumo Kitchen は顧客にアンケートを取りたいと考えています。アンケートは多くの答えを集めますが、<b>聞いた質問の答えだけ</b>です。'],
      [svAt('# 明確な質問を書く', '- 「アプリは速くて使いやすいですか？」は 2 つを聞いている'), '最初の案は 2 つのことを一度に聞いています。2 と答えた人は、アプリが遅いのか、難しいのか、両方なのか？', 3600],
      [svAt('- 1 つの質問に 1 つの内容'), '分けます：<b>1 つの質問に 1 つの内容</b>。これで各回答の意味が 1 つになります。'],
      [svAt('- バランスの取れた尺度：1 とても難しい … 5 とても簡単'), '<b>バランスの取れた尺度</b>を使います：否定と肯定の選択肢を同じ数にし、真ん中を中立にします。'],
      [svAt('# 誰が答えるのか？'), 'アンケートは <b>2,000</b> 人の顧客に送られます。1 点は 10 人です。'],
      [svAt('- 2,000 人に依頼、400 人が回答：回答率 20%'), '回答したのは <b>400</b> 人だけ：回答率 20% です。残りの 1,600 人は結果に表れません。', 3600],
      [svAt('- とても満足な人ととても不満な人ほど回答する'), '<b>強い気持ち</b>を持つ人ほど回答します。これが無回答バイアスで、どんな公式でも直せません。', 3800],
      [svAt('# どれくらい確かか？', '- 誤差の幅（95%）：約 1.96 × √(p(1−p)/n)', '- 回答 400 件、最悪の場合 p = 50% → 約 ±4.9 ポイント'), '62% が満足と答えています。回答 400 件なら<b>誤差の幅</b>は約 ±4.9 ポイント：本当の値はおそらく 57.1–66.9% です。', 4200],
      [svAt('- 回答を 4 倍にすると誤差は半分になる'), '回答を <b>4 倍</b>（1,600 件）にすると、誤差は半分の約 ±2.5 になります。精度はすぐに高くつきます。', 3800],
      [svAt('# アンケートが向いていること', '- 何人、どのくらいの頻度、どのくらい満足か', '- 「なぜ」には向かない：インタビューで補う'), 'アンケートは<b>数え</b>、インタビューは説明します。そして必ず誰が答えたかを確認しましょう。']
    ], function (a, k) {
      var on = ['uxr2-sv-q'];
      if (k >= 3) on.push('uxr2-sv-scale');
      if (k >= 4) on.push('uxr2-sv-dots');
      if (k >= 6) on.push('uxr2-sv-bias');
      if (k >= 7) on.push('uxr2-sv-moe');
      if (k >= 9) on.push('uxr2-sv-moral');
      a.hide(SV_ALL); a.show(on.join(' '));
      off(a, 'uxr2-sv-bad', k >= 2); off(a, 'uxr2-sv-two', k < 1);
      off(a, 'uxr2-sv-g1 uxr2-sv-g2', k < 2);
      tone(a, 'uxr2-sv-q', k >= 2 ? 'green' : k >= 1 ? 'red' : 'gray');
      a.rm('uxr2-sv-grid', 'uxr2-show'); if (k >= 5) a.add('uxr2-sv-grid', 'uxr2-show');
      off(a, 'uxr2-sv-rr', k < 5);
      off(a, 'uxr2-sv-r2', k < 8);
      a.text('uxr2-sv-rng', k >= 8 ? '本当の値はおそらく ' + B2.txt : '本当の値はおそらく ' + B1.txt);
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'interviews': {
      facts: [
        ['ディスカッションガイド', 'セッションの話題・問いかけ・時間配分。順番ではなく会話の流れに従う'],
        ['インフォームドコンセント', '参加者が目的、記録する内容、誰が見るかを知り、いつでもやめられること'],
        ['記録係', '発言や行動を記録する 2 人目。おかげで司会は聞くことに集中できる'],
        ['謝礼', '時間へのお礼。金額と形式は招待の時点で伝える'],
        ['デブリーフ', 'セッション直後の短い振り返り。第一印象を残す']
      ],
      pitfalls: [
        'ガイドを一字一句読み、面白い話の流れを逃す。',
        'セッション中に製品を説明したり弁護したりする。',
        '観察ではなく解釈を書く。',
        '要約を書くまで何日も待つ：細部はすぐに薄れる。'
      ],
      uses: [
        '新機能の前の探索インタビュー。',
        'B2B の営業やアカウント管理での顧客インタビュー。',
        '解約した顧客への退会インタビュー。'
      ],
      interview: [
        { q: '1 時間のユーザーインタビューをどう組み立てますか？', a: '歓迎と同意、ウォームアップ、最近の実際の出来事のメインの話、資料や画面を使った深掘り、まとめの質問。記録係も同席します。' },
        { q: '参加者が製品の使い方を何度も聞いてきます。どうしますか？', a: 'やさしく質問を返し（「どうなると思いますか？」）、説明は最後にすると伝えます。セッションは相手の行動についてのものにしておきます。' }
      ]
    },
    'usability-test': {
      facts: [
        ['思考発話法', '参加者が作業しながら、何を探し何を考えているかを声に出す方法'],
        ['タスク成功率', '手助けなしで完了した試行の割合'],
        ['深刻度', '問題がどれだけ痛いか：ブロッカー、重大、軽微'],
        ['モデレートあり vs なし', '進行役がいる（ライブ）か、進行役なしでツールが記録するか'],
        ['5 人ルール', 'Nielsen & Landauer のモデル：1 人あたり平均約 31% の問題が見つかるので、1 つのユーザー層なら 5 人で約 84%']
      ],
      pitfalls: [
        'メニューのラベルと同じ言葉でタスクを書く（「設定に移動」）。',
        '困った瞬間に手伝う：根拠を失う。',
        'まったく異なる 5 つの層から 1 人ずつテストして完了とする。',
        '小さな問題もすべて同じ重さで報告する。'
      ],
      uses: [
        '開発前にプロトタイプをテストする。',
        'リデザインの前後で主要なフローをベンチマークする。',
        'スクリーンリーダー利用者とアクセシビリティを確認する。'
      ],
      interview: [
        { q: 'なぜ 5 人ほどでテストするのですか？', a: '1 つのユーザー層なら、数人で大きな問題の多くが見つかり、それ以降は新しい人の追加効果が小さくなります。直してもう一度小さなラウンドを行うほうがよいのです。' },
        { q: 'よいユーザビリティタスクはどう書きますか？', a: 'UI の経路を示さず、ユーザーの言葉で現実的な目標として書き、成功を判断できる明確な終わりを決めます。' }
      ]
    },
    'surveys': {
      facts: [
        ['回答率', '回答数 ÷ 依頼数。ここでは 400 ÷ 2,000 = 20%'],
        ['誤差の幅', '単純無作為抽出の場合、95% の信頼度で約 1.96 × √(p(1−p)/n)'],
        ['無回答バイアス', '回答した人としなかった人は違う。誤差の幅はこれをカバーしない'],
        ['リッカート尺度', '賛成〜反対、簡単〜難しいなどのバランスの取れた尺度。5 段階や 7 段階が多い'],
        ['ダブルバーレル質問', '2 つのことを一度に聞くので、答えを読み取れない']
      ],
      pitfalls: [
        '誤差の幅がすべての誤差をカバーすると考える：カバーするのは無作為抽出の誤差だけ。',
        '誘導的な言い回し（「どれくらい気に入っていますか…」）。',
        '長いアンケート：途中でやめるか、適当にクリックされる。',
        '範囲が重なる 2 つのグループを比べて、差が本物だと言う。'
      ],
      uses: [
        'インタビューで見つけた問題がどれだけ多いかを測る。',
        '満足度（CSAT や NPS など）を継続的に追う。',
        'ユーザビリティテストの参加者をスクリーニングする。'
      ],
      interview: [
        { q: '400 件のアンケートで 62% が満足と答えました。どれくらい確かですか？', a: '無作為なサンプルなら 95% の誤差は約 ±4.9 ポイントで、おおよそ 57–67% です。ただし誰が回答したかも確認します。無回答バイアスはその数字に含まれないからです。' },
        { q: 'アンケートを使わないのはどんなときですか？', a: '人が何かをする理由や方法を理解したいとき、または正しい選択肢がまだわからないとき。まずインタビューや観察です。' }
      ]
    }
  });
})();
