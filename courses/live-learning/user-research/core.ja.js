/* User Research track: Foundations lessons (level 'core'): why research, choosing a method, asking good questions.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); steps find their note line by its
 * full text with `at` (it throws if a line is missing, so notes and steps cannot drift apart).
 * Every step calls view(a, k), which paints the whole picture for step k, so a deep link or a jump lands on
 * the same picture as playback. Every class and id starts with uxr1- (CSS: core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var vis = function (a, ids, on) { if (on) a.show(ids); else a.hide(ids); };
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'uxr1-off'); else a.rm(ids, 'uxr1-off'); };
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
  /* steps: [line, say, wait?]; every step runs view(a, k) */
  var steps = function (list, view) {
    return list.map(function (s, k) { return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { view(a, k); } }; });
  };
  var S = [];

  /* ======================= 1. Why User Research? ======================= */
  var wrCode = [
    '# なぜユーザーリサーチ？',
    'チームはユーザーのニーズを推測する',
    'リサーチは推測を根拠に置き換える',
    '',
    '# どの計画にも前提が隠れている',
    '- ユーザーは誰か',
    '- どんな問題を抱えているか',
    '- 今どう解決しているか',
    '',
    '# リスクの高い前提から検証する',
    '- 短いインタビュー 5 件',
    '- 各前提：成立・不成立・不明',
    '',
    '# 早いうちなら変更は安い',
    '- スケッチなら数時間で直せる',
    '- リリース後のコードは数週間かかる',
    '',
    '# リサーチではないもの',
    '- ユーザーに設計してもらうこと',
    '- リリース前の一度きりのフェーズ'
  ];
  var wrAt = finder(wrCode, 'why-research');
  /* votes = how many of the 5 parents confirmed each assumption; 4+ holds, 1 or less fails, else unclear */
  var WR_PPL = 5;
  var WR = [
    { t: '親が 4 人以上分の料理をする', v: 5 },
    { t: '1 週間先まで献立を計画する', v: 1 },
    { t: '時間より価格が大事', v: 1 },
    { t: 'スマホで注文する', v: 4 },
    { t: '子どもがメニューを選ぶ', v: 3 }
  ];
  var verdict = function (v) { return v >= 4 ? 'v1' : v <= 1 ? 'v2' : 'v3'; };
  var WR_N = { v1: 0, v2: 0, v3: 0 };
  WR.forEach(function (r) { WR_N[verdict(r.v)]++; });
  var WR_COST = [4, 16, 120]; /* this team's estimate: hours to fix one wrong guess at each stage */
  if (WR_N.v1 !== 2 || WR_N.v2 !== 2 || WR_N.v3 !== 1 || WR_COST[2] / WR_COST[0] !== 30) throw new Error('why-research: data drifted');
  var WR_LBL = { v1: '成立', v2: '不成立', v3: '不明' };
  var WR_TONE = { v1: 'green', v2: 'red', v3: 'gray' };
  var WR_STAGE = ['スケッチ', '試作', 'リリース後'];
  var wrRows = WR.map(function (r, k) {
    return '<div class="uxr1-arow" id="uxr1-wr-r' + k + '"><span>A' + (k + 1) + ' · ' + r.t + '</span><b class="uxr1-st amber" id="uxr1-wr-s' + k + '">推測</b></div>';
  }).join('');
  var wrPpl = '';
  for (var p = 0; p < WR_PPL; p++) wrPpl += '<i class="uxr1-av" id="uxr1-wr-p' + p + '">P' + (p + 1) + '</i>';
  var wrBars = WR_COST.map(function (h, k) {
    return '<div class="uxr1-brow"><span>' + WR_STAGE[k] + '</span><div class="uxr1-track"><i class="uxr1-fill ' + ['green', 'amber', 'red'][k] + '" id="uxr1-wr-b' + k + '"></i></div><b>' + h + ' h</b></div>';
  }).join('');
  var WR_ALL = 'uxr1-wr-plan uxr1-wr-ppl uxr1-wr-q uxr1-wr-new uxr1-wr-cost uxr1-wr-not uxr1-wr-moral';
  S.push({
    level: 'core', id: 'why-research', title: 'なぜユーザーリサーチ？', pillar: '基本', file: 'why-research.md',
    tag: 'どの計画も<b>ユーザーについての推測</b>の上に立っています。リサーチは作る前にリスクの高い推測を検証します。',
    code: wrCode.join('\n'),
    html:
      I('uxr1-wr-plan', 20, 36, '<div class="hd">Kumo Kitchen · ファミリープラン</div><div class="uxr1-claim" id="uxr1-wr-claim">「家族は週間プランを気に入るはず」</div>' + wrRows, { w: 410, cls: 'card blue hidden' }) +
      I('uxr1-wr-ppl', 450, 36, '<div class="hd">インタビュー 5 件 · 各 30 分</div><div class="uxr1-avs">' + wrPpl + '</div><div class="uxr1-cap" id="uxr1-wr-tally">成立 2 · 不成立 2 · 不明 1</div>', { w: 330, cls: 'card purple hidden' }) +
      I('uxr1-wr-q', 450, 156, '<b>P3：</b>「夕食は毎日 17 時に決めます。1 週間先なんて、まさか。」', { w: 330, cls: 'uxr1-bub amber hidden' }) +
      I('uxr1-wr-cost', 450, 232, '<div class="hd">誤った推測 1 つを直す時間</div>' + wrBars, { w: 330, cls: 'card gray hidden' }) +
      I('uxr1-wr-new', 20, 282, '<div class="hd">新しい計画</div>今夜の夕食を 15 分で選べる', { w: 410, cls: 'card green hidden' }) +
      I('uxr1-wr-not', 20, 358, '<span class="chip red">✗ ユーザーに設計してもらう</span> <span class="chip red">✗ 一度やって終わり</span>', { w: 760, cls: 'uxr1-chips hidden' }) +
      moral('uxr1-wr-moral', 'リスクの高い推測は、作る前に実際のユーザーで検証する'),
    steps: steps([
      [wrAt('# なぜユーザーリサーチ？', 'チームはユーザーのニーズを推測する'), 'Kumo Kitchen のチームは、家族が<b>週間ファミリープラン</b>を欲しがっていると確信しています。でもまだ誰も家族に聞いていません。', 3200],
      [wrAt('# どの計画にも前提が隠れている', '- ユーザーは誰か', '- どんな問題を抱えているか', '- 今どう解決しているか'), 'どの計画も<b>前提</b>の上にあります：ユーザーは誰か、どんな問題があるか、今どう対処しているか。ここでは 5 つです。'],
      [wrAt('# リスクの高い前提から検証する', '- 短いインタビュー 5 件'), '議論する代わりに、チームは家族の料理を作る親に<b>短いインタビューを 5 件</b>行います。'],
      [wrAt('- 各前提：成立・不成立・不明'), '各前提に判定が出ます：<b>成立 2、不成立 2、不明 1</b>。5 つの推測のうち 2 つが間違いでした。', 3800],
      [wrAt('リサーチは推測を根拠に置き換える'), '最大の外れ：家族は 1 週間先まで計画しません。P3 は<b>「夕食は毎日 17 時に決めます」</b>と言います。'],
      [wrAt('リサーチは推測を根拠に置き換える'), 'そこでチームは<b>作る前に</b>アイデアを変えます：今夜の夕食を 15 分で選べるように。'],
      [wrAt('# 早いうちなら変更は安い', '- スケッチなら数時間で直せる', '- リリース後のコードは数週間かかる'), 'このチームの見積もりでは、誤った推測を直すのにスケッチなら <b>4 時間</b>、リリース後なら <b>120 時間</b>：30 倍です。', 3800],
      [wrAt('# リサーチではないもの', '- ユーザーに設計してもらうこと', '- リリース前の一度きりのフェーズ'), 'リサーチはユーザーに製品を設計してもらうことではなく、<b>一度きりのフェーズ</b>でもありません。作りながら確かめ続けましょう。'],
      [wrAt('リサーチは推測を根拠に置き換える'), 'リスクの高い<b>推測</b>は、作る前に実際のユーザーで検証しましょう。']
    ], function (a, k) {
      var on = ['uxr1-wr-plan'];
      if (k >= 2) on.push('uxr1-wr-ppl');
      if (k === 4 || k === 5) on.push('uxr1-wr-q');
      if (k >= 5) on.push('uxr1-wr-new');
      if (k >= 6) on.push('uxr1-wr-cost');
      if (k >= 7) on.push('uxr1-wr-not');
      if (k >= 8) on.push('uxr1-wr-moral');
      a.hide(WR_ALL); a.show(on.join(' '));
      WR.forEach(function (r, i) {
        var id = 'uxr1-wr-s' + i, v = verdict(r.v);
        off(a, 'uxr1-wr-r' + i, k < 1);
        if (k >= 3) { a.text(id, WR_LBL[v] + ' · ' + r.v + '/' + WR_PPL); tone(a, id, WR_TONE[v]); }
        else { a.text(id, '推測'); tone(a, id, 'amber'); }
        a.rm('uxr1-wr-r' + i, 'uxr1-hit');
        if (k === 4 && i === 1) a.add('uxr1-wr-r' + i, 'uxr1-hit');
      });
      off(a, 'uxr1-wr-claim', k >= 5);
      off(a, 'uxr1-wr-tally', k < 3);
      for (var i = 0; i < WR_PPL; i++) { a.rm('uxr1-wr-p' + i, 'uxr1-done'); if (k >= 3) a.add('uxr1-wr-p' + i, 'uxr1-done'); }
      WR_COST.forEach(function (h, i) { a.css('uxr1-wr-b' + i, 'width', k >= 6 ? Math.round(h / WR_COST[2] * 100) + '%' : '0%'); });
      if (k === 1) a.flash('uxr1-wr-plan');
      if (k === 2) for (var j = 0; j < WR_PPL; j++) a.send('uxr1-wr-p' + j, 'uxr1-wr-plan', '✎');
      if (k === 5) a.flash('uxr1-wr-new');
    })
  });

  /* ======================= 2. Choosing a Method ======================= */
  var mmCode = [
    '# 手法を選ぶ',
    '道具からではなく、問いから始める',
    '',
    '# 2 つの軸',
    '- 言うこと vs すること：人が話すことと、実際の行動',
    '- なぜ vs どれだけ：定性 vs 定量',
    '',
    '# 4 つの象限',
    '- インタビュー：言う + なぜ',
    '- アンケート：言う + どれだけ',
    '- ユーザビリティテスト：する + なぜ',
    '- 分析と A/B テスト：する + どれだけ',
    '',
    '# 問いに合わせる',
    '- 「なぜ登録をやめるのか？」→ 観察して聞く',
    '- 「ダークモードを使う人は何人？」→ 数える',
    '',
    '# 言うこととすることのギャップ',
    '- 人は自分の行動をうまく予測できない',
    '- 「するつもり」より「実際にしたこと」を信じる'
  ];
  var mmAt = finder(mmCode, 'methods-map');
  var MM_SAID = 70, MM_DID = 22; /* % of 500 trial users who said they would cook weekly vs did in month one */
  var MM_N = 500;
  if (Math.round(MM_N * MM_SAID / 100) !== 350 || Math.round(MM_N * MM_DID / 100) !== 110) throw new Error('methods-map: data drifted');
  var MM_ALL = 'uxr1-mm-start uxr1-mm-ax uxr1-mm-ay uxr1-mm-ydo uxr1-mm-ysay uxr1-mm-xwhy uxr1-mm-xnum uxr1-mm-ut uxr1-mm-an uxr1-mm-iv uxr1-mm-sv uxr1-mm-q0 uxr1-mm-q1 uxr1-mm-gap uxr1-mm-moral';
  S.push({
    level: 'core', id: 'methods-map', title: '手法を選ぶ', pillar: '手法', file: 'methods-map.md',
    tag: '手法は問いから選びます：<b>言うことかすることか</b>、そして<b>なぜかどれだけか</b>。',
    code: mmCode.join('\n'),
    html:
      svg(wire('uxr1-mm-ay', 'M 245 44 L 245 362', { cls: 'hidden' }) + wire('uxr1-mm-ax', 'M 36 203 L 454 203', { cls: 'hidden' })) +
      I('uxr1-mm-ydo', 252, 34, 'する：実際の行動', { w: 190, cls: 'uxr1-axl hidden' }) +
      I('uxr1-mm-ysay', 252, 352, '言う：人が話すこと', { w: 200, cls: 'uxr1-axl hidden' }) +
      I('uxr1-mm-xwhy', 40, 208, 'なぜ · 定性', { w: 190, cls: 'uxr1-axl hidden' }) +
      I('uxr1-mm-xnum', 258, 208, 'どれだけ · 定量', { w: 196, cls: 'uxr1-axl uxr1-r hidden' }) +
      I('uxr1-mm-ut', 52, 70, '<b>ユーザビリティテスト</b><small>タスクを試す様子を観察</small>', { w: 180, cls: 'uxr1-meth blue hidden' }) +
      I('uxr1-mm-an', 262, 70, '<b>分析 · A/B テスト</b><small>実際の行動を数える</small>', { w: 180, cls: 'uxr1-meth purple hidden' }) +
      I('uxr1-mm-iv', 52, 240, '<b>インタビュー</b><small>体験談を聞く</small>', { w: 180, cls: 'uxr1-meth green hidden' }) +
      I('uxr1-mm-sv', 262, 240, '<b>アンケート</b><small>多くの人に聞く</small>', { w: 180, cls: 'uxr1-meth amber hidden' }) +
      I('uxr1-mm-start', 490, 36, '<div class="hd">ここから</div>次の意思決定のために、何を<b>知る</b>必要がある？', { w: 290, cls: 'card gray hidden' }) +
      I('uxr1-mm-q0', 510, 150, '「なぜ登録をやめるのか？」', { w: 180, cls: 'uxr1-qcard blue hidden' }) +
      I('uxr1-mm-q1', 510, 214, '「ダークモードを使う人は何人？」', { w: 180, cls: 'uxr1-qcard purple hidden' }) +
      I('uxr1-mm-gap', 490, 236, '<div class="hd">トライアルユーザー 500 人</div>' +
        '<div class="uxr1-brow"><span>「毎週」と回答</span><div class="uxr1-track"><i class="uxr1-fill amber" id="uxr1-mm-g0"></i></div><b>' + MM_SAID + '%</b></div>' +
        '<div class="uxr1-brow"><span>実際に毎週</span><div class="uxr1-track"><i class="uxr1-fill red" id="uxr1-mm-g1"></i></div><b>' + MM_DID + '%</b></div>' +
        '<div class="uxr1-cap">言うこととすることのギャップ</div>', { w: 290, cls: 'card red hidden' }) +
      moral('uxr1-mm-moral', '問いから始め、それに答える象限を選ぶ'),
    steps: steps([
      [mmAt('# 手法を選ぶ', '道具からではなく、問いから始める'), '手法を選ぶ前に、次の意思決定に必要な<b>問い</b>を書きましょう。', 3200],
      [mmAt('# 2 つの軸', '- 言うこと vs すること：人が話すことと、実際の行動'), '1 つ目の軸：必要なのは人が<b>言う</b>こと（意見、予定）か、<b>する</b>こと（実際の行動）か？'],
      [mmAt('- なぜ vs どれだけ：定性 vs 定量'), '2 つ目の軸：知りたいのは<b>なぜ</b>（定性、少人数）か、<b>どれだけ</b>（定量、多人数）か？'],
      [mmAt('# 4 つの象限', '- インタビュー：言う + なぜ', '- アンケート：言う + どれだけ'), '<b>言う</b>側の象限：インタビューは理由を説明し、アンケートは多くの人の意見を数えます。'],
      [mmAt('- ユーザビリティテスト：する + なぜ', '- 分析と A/B テスト：する + どれだけ'), '<b>する</b>側の象限：ユーザビリティテストはなぜ困るかを示し、分析と A/B テストは実際の行動を数えます。'],
      [mmAt('# 問いに合わせる', '- 「なぜ登録をやめるのか？」→ 観察して聞く'), '「なぜ登録をやめるのか？」は<b>なぜ + する</b>の問いです：数人が試す様子を観察します。', 3600],
      [mmAt('- 「ダークモードを使う人は何人？」→ 数える'), '「ダークモードを使う人は何人？」は<b>どれだけ + する</b>の問いです：分析で数えます。インタビューは不要です。', 3600],
      [mmAt('# 言うこととすることのギャップ', '- 人は自分の行動をうまく予測できない', '- 「するつもり」より「実際にしたこと」を信じる'), 'トライアルでは <b>70%</b> が毎週料理すると答えましたが、実際は <b>22%</b> だけでした。できるなら行動を測りましょう。', 3800],
      [mmAt('道具からではなく、問いから始める'), '<b>問い</b>から始め、それに答える象限を選びましょう。']
    ], function (a, k) {
      var on = ['uxr1-mm-start'];
      if (k >= 1) on.push('uxr1-mm-ay', 'uxr1-mm-ydo', 'uxr1-mm-ysay');
      if (k >= 2) on.push('uxr1-mm-ax', 'uxr1-mm-xwhy', 'uxr1-mm-xnum');
      if (k >= 3) on.push('uxr1-mm-iv', 'uxr1-mm-sv');
      if (k >= 4) on.push('uxr1-mm-ut', 'uxr1-mm-an');
      if (k >= 5) on.push('uxr1-mm-q0');
      if (k >= 6) on.push('uxr1-mm-q1');
      if (k >= 7) on.push('uxr1-mm-gap');
      if (k >= 8) on.push('uxr1-mm-moral');
      a.hide(MM_ALL); a.show(on.join(' '));
      vis(a, 'uxr1-mm-ay', k >= 1); vis(a, 'uxr1-mm-ax', k >= 2);
      a.rm('uxr1-mm-ax uxr1-mm-ay', 'drawn');
      if (k >= 1) a.draw('uxr1-mm-ay'); if (k >= 2) a.draw('uxr1-mm-ax');
      if (k >= 5) a.move('uxr1-mm-q0', 52, 132); else a.move('uxr1-mm-q0', 510, 150);
      if (k >= 6) a.move('uxr1-mm-q1', 262, 132); else a.move('uxr1-mm-q1', 510, 214);
      a.rm('uxr1-mm-ut uxr1-mm-an', 'glow');
      if (k === 5) a.add('uxr1-mm-ut', 'glow');
      if (k === 6) a.add('uxr1-mm-an', 'glow');
      a.css('uxr1-mm-g0', 'width', k >= 7 ? MM_SAID + '%' : '0%');
      a.css('uxr1-mm-g1', 'width', k >= 7 ? MM_DID + '%' : '0%');
    })
  });

  /* ======================= 3. Asking Good Questions ======================= */
  var gqCode = [
    '# よい質問をする',
    '質問が答えを形づくる',
    '',
    '# 誘導質問',
    '- 「新しいデザイン、気に入りましたよね？」はイエスを促す',
    '- 中立：「このページをどう思いますか？」',
    '',
    '# 未来の推測',
    '- 「これにお金を払いますか？」は礼儀のイエスを生む',
    '- 過去を聞く：「最後に…したときのことを教えてください」',
    '',
    '# はい/いいえの質問',
    '- 話がそこで終わる',
    '- オープン：「順を追って教えてください」「次に何が起きましたか？」',
    '',
    '# さらに深掘り',
    '- 「それはなぜですか？」「見せてもらえますか？」',
    '- 沈黙：3 秒待つ',
    '',
    '# チェックリスト',
    '- 中立 · 過去について · オープン · 一度に 1 つ'
  ];
  var gqAt = finder(gqCode, 'good-questions');
  /* each row: weak question + answer, better question + answer; depth 1-5 = how much usable detail */
  var GQ = [
    { bad: '新しいデザイン、気に入りましたよね？', badA: 'はい、いいですね！', badD: 1, good: 'このページをどう思いますか？', goodA: '正直、メニューが見つかりません。ロゴの下ですか？', goodD: 4 },
    { bad: '月 ¥500 払いますか？', badA: 'たぶん、払います。', badD: 1, good: '最後にレシピアプリにお金を払ったときのことを教えてください。', goodA: '払ったことはありません。スマホで無料の料理動画を見ています。', goodD: 4 },
    { bad: '平日に料理しますか？', badA: 'はい。', badD: 1, good: '先週水曜日の夕食を順を追って教えてください。', goodA: '7 時に帰宅して冷蔵庫を開け、残り物でご飯を作りました。', goodD: 5 }
  ];
  if (GQ.length !== 3 || GQ.some(function (r) { return !(r.goodD > r.badD); })) throw new Error('good-questions: data drifted');
  var GQ_ALL = 'uxr1-gq-q0 uxr1-gq-q1 uxr1-gq-q2 uxr1-gq-a0 uxr1-gq-a1 uxr1-gq-a2 uxr1-gq-dig uxr1-gq-chk uxr1-gq-moral';
  var gqHtml = GQ.map(function (r, k) {
    var y = 30 + k * 96;
    return I('uxr1-gq-q' + k, 20, y, '<div class="hd" id="uxr1-gq-h' + k + '">弱い</div><div class="uxr1-qt" id="uxr1-gq-t' + k + '"></div>', { w: 360, cls: 'card red hidden' }) +
      I('uxr1-gq-a' + k, 410, y, '<div class="uxr1-qt" id="uxr1-gq-r' + k + '"></div><div class="uxr1-depth"><span>詳しさ</span><div class="uxr1-track"><i class="uxr1-fill" id="uxr1-gq-d' + k + '"></i></div></div>', { w: 370, cls: 'uxr1-bub gray hidden' });
  }).join('');
  S.push({
    level: 'core', id: 'good-questions', title: 'よい質問をする', pillar: 'インタビュー', file: 'good-questions.md',
    tag: '<b>実際に起きたこと</b>についての中立でオープンな質問が、正直で詳しい答えを引き出します。',
    code: gqCode.join('\n'),
    html: gqHtml +
      I('uxr1-gq-dig', 20, 322, '<span class="chip blue">「それはなぜですか？」</span> <span class="chip blue">「見せてもらえますか？」</span> <span class="chip blue">… 3 秒待つ</span>', { w: 760, cls: 'uxr1-chips hidden' }) +
      I('uxr1-gq-chk', 20, 358, '<span class="chip green">✓ 中立</span> <span class="chip green">✓ 過去について</span> <span class="chip green">✓ オープン</span> <span class="chip green">✓ 一度に 1 つ</span>', { w: 760, cls: 'uxr1-chips hidden' }) +
      moral('uxr1-gq-moral', '「するか」ではなく「何が起きたか」を聞く'),
    steps: steps([
      [gqAt('# よい質問をする', '質問が答えを形づくる', '# 誘導質問', '- 「新しいデザイン、気に入りましたよね？」はイエスを促す'), '質問が答えを形づくります。「気に入りましたよね？」は<b>誘導質問</b>です：人は礼儀正しく、イエスと答えます。', 3600],
      [gqAt('- 中立：「このページをどう思いますか？」'), '<b>中立</b>の質問なら正直に話せます。そしてメニューが見つけにくいとわかります。', 3600],
      [gqAt('# 未来の推測', '- 「これにお金を払いますか？」は礼儀のイエスを生む'), '「月 ¥500 払いますか？」は<b>未来の推測</b>を求めています。人はそれが苦手で、しかも優しいのです。', 3600],
      [gqAt('- 過去を聞く：「最後に…したときのことを教えてください」'), '代わりに<b>過去</b>を聞きます。本当の話：一度も払ったことはなく、無料動画で十分なのです。', 3600],
      [gqAt('# はい/いいえの質問', '- 話がそこで終わる'), '<b>はい/いいえ</b>の質問では一言しか返らず、話はそこで終わります。'],
      [gqAt('- オープン：「順を追って教えてください」「次に何が起きましたか？」'), '<b>オープン</b>な質問（「順を追って教えてください」）なら、時刻や細部のある本当の夜の話が返ってきます。', 3600],
      [gqAt('# さらに深掘り', '- 「それはなぜですか？」「見せてもらえますか？」', '- 沈黙：3 秒待つ'), 'そして<b>深掘り</b>します：理由を聞き、見せてもらい、数秒黙ります。人は沈黙を埋めようとします。', 3800],
      [gqAt('# チェックリスト', '- 中立 · 過去について · オープン · 一度に 1 つ'), 'インタビューの前に、すべての質問を確認します：<b>中立、過去について、オープン、一度に 1 つ</b>。'],
      [gqAt('質問が答えを形づくる'), '「するか」ではなく、<b>何が起きたか</b>を聞きましょう。']
    ], function (a, k) {
      var on = [];
      GQ.forEach(function (r, i) {
        var shown = k >= i * 2, better = k >= i * 2 + 1;
        if (shown) on.push('uxr1-gq-q' + i, 'uxr1-gq-a' + i);
        a.text('uxr1-gq-h' + i, better ? '改善' : '弱い');
        a.text('uxr1-gq-t' + i, '“' + (better ? r.good : r.bad) + '”');
        a.text('uxr1-gq-r' + i, '“' + (better ? r.goodA : r.badA) + '”');
        tone(a, 'uxr1-gq-q' + i, better ? 'green' : 'red');
        tone(a, 'uxr1-gq-a' + i, better ? 'green' : 'gray');
        a.css('uxr1-gq-d' + i, 'width', (better ? r.goodD : r.badD) * 20 + '%');
      });
      if (k >= 6) on.push('uxr1-gq-dig');
      if (k >= 7) on.push('uxr1-gq-chk');
      if (k >= 8) on.push('uxr1-gq-moral');
      a.hide(GQ_ALL); a.show(on.join(' '));
      if (k < 6 && k % 2 === 1) a.flash('uxr1-gq-a' + ((k - 1) / 2));
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-research': {
      facts: [
        ['ユーザーリサーチ', '製品を使う人の目標・問題・行動を学び、意思決定に生かすこと'],
        ['前提', 'チームがユーザーについて信じているが、確かめていないこと'],
        ['最もリスクの高い前提', '間違っていたらアイデアがつぶれる思い込み。最初に検証する'],
        ['探索的 vs 評価的', '探索的リサーチは解く価値のある問題を見つけ、評価的リサーチは既存のデザインを確かめる'],
        ['継続的ディスカバリー', '大きなフェーズ 1 回だけでなく、1〜2 週間ごとにユーザーと話すこと']
      ],
      pitfalls: [
        'すでに決まった判断を証明するためだけに調査する。',
        'ユーザーが何を必要としているかを学ばず、何を作るべきかを聞く。',
        'リサーチを開発前に終わるフェーズとして扱う。',
        '友好的な顧客や同僚とだけ話す。'
      ],
      uses: [
        'スプリント開始前に、新機能のアイデアをインタビュー 5 件で確かめる。',
        'リリースした機能が使われない理由を探る。',
        'チームの議論を意見ではなく根拠で決着させる。'
      ],
      interview: [
        { q: 'チームがすでに顧客をわかっているなら、なぜユーザーリサーチをするのですか？', a: 'チームが知っているのは自分たちの見方です。リサーチは最もリスクの高い前提を実際の人で確かめます。何かを作る前が一番安く済みます。' },
        { q: '探索的リサーチと評価的リサーチの違いは何ですか？', a: '探索的リサーチはニーズや問題を探り、評価的リサーチは特定のデザインがうまく機能するかを検証します。' }
      ]
    },
    'methods-map': {
      facts: [
        ['定性', '少人数で詳しく。なぜ・どのようにに答える'],
        ['定量', '多人数で数字。どれだけ・どのくらいに答える'],
        ['態度', '人が言うこと：意見、信念、意向'],
        ['行動', '人がすること：クリック、選択、タスクの成功'],
        ['言うこととすることのギャップ', '人が「している」と言うことと、実際の行動の差']
      ],
      pitfalls: [
        '問いに合う手法ではなく、知っている手法を選ぶ。',
        'アンケートで「なぜ」に答えようとする：思いついた選択肢しか得られない。',
        '表明された意向（「買うと思う」）を予測として扱う。',
        '問いを持たずに分析し、偶然のパターンを見つける。'
      ],
      uses: [
        'リデザインのリリース前のユーザビリティテスト。',
        'インタビューで見つけた問題を何人の顧客が抱えているかを測るアンケート。',
        'ファネルのどこで離脱しているかを見る分析。'
      ],
      interview: [
        { q: '関係者が、顧客が解約する理由を知るためにアンケートをしたいと言います。どう提案しますか？', a: 'まずインタビューや解約時の会話で理由を学び、その後アンケートで各理由がどれだけ多いかを測ります。' },
        { q: '言うこととすることのギャップとは何で、どう扱いますか？', a: '人は自分の行動をうまく予測できません。行動データや過去の行動を優先し、意向は弱いシグナルとして扱います。' }
      ]
    },
    'good-questions': {
      facts: [
        ['誘導質問', '望む答えをほのめかす質問'],
        ['オープンな質問', 'はい/いいえで答えられない質問。「何」「どのように」「教えてください」「順を追って」で始める'],
        ['過去の行動', '前回実際にしたこと。未来の推測より信頼できる'],
        ['深掘り（プローブ）', '「それはなぜですか？」「見せてもらえますか？」などの追加質問'],
        ['ダブルバーレル', '1 つの中に 2 つの質問。答えがどちらについてかわからない']
      ],
      pitfalls: [
        'アイデアを売り込んでから、気に入ったかを聞く。',
        '沈黙をすべて埋める：人は間のあとで最も役立つ話をすることが多い。',
        '2 つのことを一度に聞く。',
        '今払っている額ではなく、抽象的に価格を聞く。'
      ],
      uses: [
        '顧客インタビューのディスカッションガイドを書く。',
        '現場調査の前に同僚の質問リストをレビューする。',
        '営業やサポートの電話：同じスキルがそこでも役立つ。'
      ],
      interview: [
        { q: '「この機能を使いますか？」をどう書き直しますか？', a: '最後にその問題があったときのことを聞きます：「最後に…が必要だったときのことを教えてください」、そしてそのとき何をしたか。' },
        { q: 'インタビューで、はい/いいえの質問はなぜ危ういのですか？', a: '話が終わってしまい、インタビュアーの枠組みが答えを決めてしまうからです。オープンな質問なら参加者が話を主導できます。' }
      ]
    }
  });
})();
