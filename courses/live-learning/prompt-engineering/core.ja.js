/* Prompt Engineering track: Foundations lessons (level 'core'): what a prompt is, clear instructions,
 * context and roles, output format. Stage is 800 x 450 px. The right panel is a NOTES panel: each step
 * finds its note lines by their full text with a finder (it throws if a line is missing).
 * Every step paints its full end state through `director` (visibility windows per item), so a deep link
 * or a jump lands on the same picture as live playback. Every class and id starts with pe1- (core.css).
 * Provider-neutral: "the model" is any large language model. All people, companies and figures are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var MARKS = 'pe1-ok pe1-no pe1-cov pe1-half';

  /* at('full line', ...) -> index (or array of indexes) of the note line equal to each text */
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

  /* director(vis, inner, extra)(k) -> run function for step k.
   * vis:   stage item id -> [from, to]: shown (no `hidden`) while from <= k <= to (to defaults to the end)
   * inner: inner element id -> [from, to]: present (no `pe1-off`) in that window
   * extra(a, k): sets texts, tones and widths for step k */
  var director = function (vis, inner, extra) {
    var inWin = function (r, k) { return k >= r[0] && k <= (r.length > 1 ? r[1] : 99); };
    return function (k) {
      return function (a) {
        var on = [], off = [];
        Object.keys(vis).forEach(function (id) { (inWin(vis[id], k) ? on : off).push(id); });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
        Object.keys(inner).forEach(function (id) { if (inWin(inner[id], k)) a.rm(id, 'pe1-off'); else a.add(id, 'pe1-off'); });
        if (extra) extra(a, k);
      };
    };
  };
  /* one check row: mark + text */
  var ck = function (id, text) { return '<div class="pe1-ck" id="' + id + '"><b id="' + id + '-m">·</b><span>' + text + '</span></div>'; };
  var mark = function (a, id, state) {
    a.rm(id, MARKS); a.add(id, 'pe1-' + state);
    a.text(id + '-m', { ok: '✓', no: '✗', cov: '◐', half: '?' }[state]);
  };
  /* one prompt line with a coloured part tag */
  var pl = function (id, kind, label, text) {
    return '<div class="pe1-ln pe1-k-' + kind + ' pe1-off" id="' + id + '"><i>' + label + '</i><span>' + text + '</span></div>';
  };
  var model = function (id, x, y) {
    return I(id, x, y, '<div class="pe1-mdl">◆</div><b>モデル</b><small>読むのはプロンプトだけ</small>', { w: 112, cls: 'card blue pe1-model hidden' });
  };

  var S = [];

  /* ======================= 1. What Is a Prompt? ======================= */
  var wpCode = [
    '# プロンプトとは？',
    'モデルが見るのは送ったテキストだけ',
    'あなたの頭の中も会議メモも読めない',
    '',
    '# あいまいなプロンプト',
    '- 「新しいドリンクの投稿を書いて」',
    '- 足りない部分はすべて推測で埋める',
    '- 結果：ありきたりで、条件は 5 つ中 1 つ',
    '',
    '# しっかりしたプロンプトの 4 要素',
    '- 指示：何をするか',
    '- 文脈：事実と背景',
    '- 入力：作業の材料',
    '- 形式：答えの形',
    '',
    '# 同じモデル、より良いプロンプト',
    '- 結果：条件は 5 つ中 5 つ',
    '- 変わったのはモデルではなくプロンプト',
    '',
    '# まとめ',
    '- プロンプトにないことは、モデルは知らない'
  ];
  var wpAt = finder(wpCode, 'what-is-a-prompt');
  /* Kenta's five needs; COVER = which prompt part (0 instruction, 1 context, 2 input, 3 format) covers each */
  var WP_NEEDS = ['Instagram の投稿', 'Yuzu Cold Brew の名前', '¥520、6 月 1 日から', '味の説明', '50 語以内、締めの一言'];
  var WP_COVER = [0, 1, 1, 2, 3];
  var WP_VAGUE = [1, 0, 0, 0, 0];
  var wpSum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  if (WP_NEEDS.length !== 5 || wpSum(WP_VAGUE) !== 1 || [0, 1, 2, 3].some(function (p) { return WP_COVER.indexOf(p) < 0; })) throw new Error('what-is-a-prompt: data');
  var wpNeeds = WP_NEEDS.map(function (t, k) { return ck('pe1-wp-c' + k, t); }).join('');
  var wpRun = director({
    'pe1-wp-model': [0], 'pe1-wp-head': [0, 3], 'pe1-wp-pr': [1], 'pe1-wp-out': [2], 'pe1-wp-chk': [3],
    'pe1-wp-tag': [3, 3], 'pe1-wp-moral': [9]
  }, {
    'pe1-wp-v': [1, 3], 'pe1-wp-p0': [4], 'pe1-wp-p1': [5], 'pe1-wp-p2': [6], 'pe1-wp-p3': [7],
    'pe1-wp-o0': [2, 7], 'pe1-wp-o1': [8]
  }, function (a, k) {
    tone(a, 'pe1-wp-out', k >= 8 ? 'green' : (k >= 4 ? 'gray' : 'red'));
    if (k >= 4 && k < 8) a.add('pe1-wp-out', 'pe1-old'); else a.rm('pe1-wp-out', 'pe1-old');
    var parts = k - 3; /* prompt parts written so far (step 4 -> 1 part) */
    WP_NEEDS.forEach(function (t, j) {
      var id = 'pe1-wp-c' + j;
      if (k >= 8) mark(a, id, 'ok');
      else if (k >= 4 && WP_COVER[j] < parts) mark(a, id, 'cov');
      else mark(a, id, WP_VAGUE[j] ? 'ok' : 'no');
    });
    var met = k >= 8 ? WP_NEEDS.length : wpSum(WP_VAGUE);
    a.text('pe1-wp-score', met + ' / ' + WP_NEEDS.length);
    tone(a, 'pe1-wp-chk', k >= 8 ? 'green' : (k >= 4 ? 'blue' : 'red'));
    if (k >= 1) a.add('pe1-wp-w0', 'drawn'); else a.rm('pe1-wp-w0', 'drawn');
    if (k >= 2) a.add('pe1-wp-w1', 'drawn'); else a.rm('pe1-wp-w1', 'drawn');
  });
  S.push({
    level: 'core', id: 'what-is-a-prompt', title: 'プロンプトとは？', pillar: '基本', file: 'what-is-a-prompt.md',
    tag: 'モデルが見るのは<b>送ったテキスト</b>だけです。指示・文脈・入力・形式。',
    code: wpCode.join('\n'),
    html:
      I('pe1-wp-pr', 20, 26, '<div class="hd">プロンプト</div>' +
        '<div class="pe1-ln pe1-k-vg pe1-off" id="pe1-wp-v"><i>プロンプト</i><span>新しいドリンクの投稿を書いて。</span></div>' +
        pl('pe1-wp-p0', 'ins', '指示', '新しいドリンクを告知する Instagram の投稿を書いてください。') +
        pl('pe1-wp-p1', 'ctx', '文脈', '当店は小さなカフェ Hoshi Coffee です。ドリンクは Yuzu Cold Brew、¥520、6 月 1 日発売。') +
        pl('pe1-wp-p2', 'inp', '入力', 'バリスタのメモ：「爽やかな柑橘、なめらか、軽い、甘すぎない」。') +
        pl('pe1-wp-p3', 'fmt', '形式', '50 語以内。最後は「カウンターでお待ちしています！」で締める。'),
        { w: 300, cls: 'card gray pe1-prompt hidden' }) +
      I('pe1-wp-head', 20, 176, '<div class="hd">Kenta の頭の中だけ</div>' +
        '<div class="pe1-fact">商品：Yuzu Cold Brew</div><div class="pe1-fact">価格：¥520、6 月 1 日から</div>' +
        '<div class="pe1-fact">味：爽やかな柑橘、軽い</div><div class="pe1-fact">50 語以内</div>',
        { w: 300, cls: 'card amber pe1-head hidden' }) +
      I('pe1-wp-tag', 196, 162, '送っていない', { w: 110, cls: 'pe1-tag red hidden' }) +
      svg(wire('pe1-wp-w0', 'M 322 100 L 352 168') + wire('pe1-wp-w1', 'M 468 168 L 490 100')) +
      model('pe1-wp-model', 354, 150) +
      I('pe1-wp-out', 494, 26, '<div class="hd">出力</div>' +
        '<div class="pe1-o" id="pe1-wp-o0">新しい何かが登場！ ☕ ワクワクする新ドリンクを今日ぜひお試しください。きっと気に入りますよ！</div>' +
        '<div class="pe1-o pe1-off" id="pe1-wp-o1">Hoshi Coffee の新作：Yuzu Cold Brew！ 🍋 なめらかなコールドブリューに爽やかな柑橘。軽くて甘すぎません。¥520、6 月 1 日から。カウンターでお待ちしています！</div>',
        { w: 286, cls: 'card red pe1-out hidden' }) +
      I('pe1-wp-chk', 494, 196, '<div class="hd">Kenta の条件 <b class="pe1-score" id="pe1-wp-score">1 / 5</b></div>' + wpNeeds,
        { w: 286, cls: 'card red pe1-chk hidden' }) +
      moral('pe1-wp-moral', 'プロンプトにないことは、モデルは知らない'),
    steps: [
      { line: wpAt('# プロンプトとは？', 'モデルが見るのは送ったテキストだけ', 'あなたの頭の中も会議メモも読めない'),
        say: 'Kenta はカフェを経営していて、新ドリンクの投稿を作りたいと考えています。<b>モデル</b>が見るのは送られたテキストだけで、彼の頭の中は見えません。', run: wpRun(0), wait: 3600 },
      { line: wpAt('# あいまいなプロンプト', '- 「新しいドリンクの投稿を書いて」'),
        say: '彼は短い一行 <b>「新しいドリンクの投稿を書いて」</b> を入力して送ります。', run: function (a) { wpRun(1)(a); a.send('pe1-wp-pr', 'pe1-wp-model', '✉'); }, wait: 3000 },
      { line: wpAt('- 足りない部分はすべて推測で埋める'),
        say: 'モデルは商品名も価格も味も知らないので、<b>足りない部分をすべて推測で埋めます</b>。', run: function (a) { wpRun(2)(a); a.flash('pe1-wp-out'); }, wait: 3400 },
      { line: wpAt('- 結果：ありきたりで、条件は 5 つ中 1 つ'),
        say: '文章は自然ですが、ありきたりです。条件は <b>5 つ中 1 つ</b>。事実は Kenta の頭から出ていません。', run: function (a) { wpRun(3)(a); a.flash('pe1-wp-head pe1-wp-tag'); }, wait: 3600 },
      { line: wpAt('# しっかりしたプロンプトの 4 要素', '- 指示：何をするか'),
        say: '要素 1 は<b>指示</b>：何をするか。「新しいドリンクを告知する Instagram の投稿を書いてください」。', run: function (a) { wpRun(4)(a); a.flash('pe1-wp-p0'); }, wait: 3400 },
      { line: wpAt('- 文脈：事実と背景'),
        say: '要素 2 は<b>文脈</b>：モデルが知り得ない事実です。店名、商品、価格、日付。', run: function (a) { wpRun(5)(a); a.flash('pe1-wp-p1'); }, wait: 3400 },
      { line: wpAt('- 入力：作業の材料'),
        say: '要素 3 は<b>入力</b>：作業の材料です。ここではバリスタの試飲メモです。', run: function (a) { wpRun(6)(a); a.flash('pe1-wp-p2'); }, wait: 3200 },
      { line: wpAt('- 形式：答えの形'),
        say: '要素 4 は<b>形式</b>：答えの形です。50 語以内で、決まった締めの一言。', run: function (a) { wpRun(7)(a); a.flash('pe1-wp-p3'); }, wait: 3200 },
      { line: wpAt('# 同じモデル、より良いプロンプト', '- 結果：条件は 5 つ中 5 つ', '- 変わったのはモデルではなくプロンプト'),
        say: '同じモデルに新しいプロンプト。条件は <b>5 つ中 5 つ</b>。変わったのはモデルではなくプロンプトです。', run: function (a) { wpRun(8)(a); a.send('pe1-wp-pr', 'pe1-wp-model', '✉'); a.flash('pe1-wp-out pe1-wp-score'); }, wait: 3800 },
      { line: wpAt('# まとめ', '- プロンプトにないことは、モデルは知らない'),
        say: 'プロンプトは、モデルがあなたの仕事について知る<b>すべて</b>です。頭の中にあることを書き出しましょう。', run: wpRun(9), wait: 3600 }
    ]
  });

  /* ======================= 2. Clear Instructions ======================= */
  var ciCode = [
    '# 明確な指示',
    '短いプロンプトはモデルに推測させる',
    '',
    '# 新しい同僚テスト',
    '- 入社初日の優秀な同僚を想像する',
    '- 手元にあるのはあなたのプロンプトだけ',
    '- その人が聞きそうな質問はすべて抜け',
    '',
    '# 抜けを埋める',
    '- タスクと読み手：何を、誰のために',
    '- 長さ：何項目、どのくらい',
    '- 焦点：何が一番大事か',
    '- 言葉：使う文体',
    '',
    '# すべきことを言う',
    '- 「専門的にしないで」では推測が残る',
    '- 「日常の言葉で」なら目標になる',
    '',
    '# まとめ',
    '- 優秀な新しい同僚に向けて書く'
  ];
  var ciAt = finder(ciCode, 'clear-instructions');
  var CI_Q = ['誰が読むの？', 'どのくらいの長さ？', '何が一番大事？', 'どんな言葉で書く？'];
  var CI_ANSWERED = [0, 0, 0, 1, 2, 3, 3, 4, 4, 4]; /* questions answered at each step */
  if (CI_Q.length !== 4 || CI_ANSWERED.length !== 10 || CI_ANSWERED[9] !== 4 || CI_ANSWERED[2] !== 0) throw new Error('clear-instructions: data');
  var ciRun = director({
    'pe1-ci-doc': [0], 'pe1-ci-pr': [0], 'pe1-ci-col': [1], 'pe1-ci-gs': [1], 'pe1-ci-out': [2, 2], 'pe1-ci-out2': [8],
    'pe1-ci-dont': [6, 6], 'pe1-ci-moral': [9]
  }, {
    'pe1-ci-v': [0, 2], 'pe1-ci-r0': [3], 'pe1-ci-r1': [4], 'pe1-ci-r2': [5], 'pe1-ci-r3': [6, 6], 'pe1-ci-r3b': [7]
  }, function (a, k) {
    var n = CI_ANSWERED[k];
    CI_Q.forEach(function (q, j) {
      var id = 'pe1-ci-q' + j;
      if (j < n) mark(a, id, 'ok'); else if (j === 3 && k === 6) mark(a, id, 'half'); else mark(a, id, 'no');
    });
    var left = CI_Q.length - n;
    a.text('pe1-ci-gn', String(left));
    a.css('pe1-ci-gf', 'width', Math.round(left / CI_Q.length * 100) + '%');
    tone(a, 'pe1-ci-gs', left === 0 ? 'green' : (left <= 2 ? 'amber' : 'red'));
  });
  S.push({
    level: 'core', id: 'clear-instructions', title: '明確な指示', pillar: '明確さ', file: 'clear-instructions.md',
    tag: '<b>新しい同僚テスト</b>に合格する：タスク、読み手、長さ、焦点を「すべきこと」として書く。',
    code: ciCode.join('\n'),
    html:
      I('pe1-ci-pr', 20, 26, '<div class="hd">Aiko のプロンプト</div>' +
        '<div class="pe1-ln pe1-k-vg pe1-off" id="pe1-ci-v"><i>プロンプト</i><span>このレポートを要約して。</span></div>' +
        pl('pe1-ci-r0', 'ins', 'タスク＋読み手', '添付の障害レポートを営業チーム向けに要約してください。') +
        pl('pe1-ci-r1', 'fmt', '長さ', '箇条書き 3 点、各 1 文で短く。') +
        pl('pe1-ci-r2', 'ctx', '焦点', 'まずお客様に影響があったかを書く。') +
        pl('pe1-ci-r3', 'bad', '言葉', '専門的にしないで。') +
        pl('pe1-ci-r3b', 'fmt', '言葉', 'お客様が使う日常の言葉で書く。サーバー名は省く。'),
        { w: 330, cls: 'card gray pe1-prompt hidden' }) +
      I('pe1-ci-dont', 238, 236, '禁止だけを伝えている', { w: 150, cls: 'pe1-tag amber hidden' }) +
      I('pe1-ci-doc', 380, 26, '<div class="pe1-doc">▤</div><b>障害レポート</b><small>6 ページ、専門的</small>', { w: 170, cls: 'card gray pe1-docc hidden' }) +
      I('pe1-ci-col', 380, 118, '<div class="hd">新しい同僚の質問</div>' + CI_Q.map(function (q, j) { return ck('pe1-ci-q' + j, q); }).join(''),
        { w: 240, cls: 'card purple pe1-chk hidden' }) +
      I('pe1-ci-gs', 636, 118, '<div class="hd">残る推測</div><div class="pe1-big" id="pe1-ci-gn">4</div>' +
        '<div class="pe1-track"><i class="pe1-fill" id="pe1-ci-gf"></i></div>', { w: 144, cls: 'card red pe1-gs hidden' }) +
      I('pe1-ci-out', 380, 278, '<div class="hd">出力 · 310 語</div><div class="pe1-o">障害は 02:14 に db-west-2 がコネクションプールの上限に達したことで始まり、その後決済ゲートウェイからの再試行によりキューの滞留が発生し…</div>',
        { w: 400, cls: 'card red pe1-out hidden' }) +
      I('pe1-ci-out2', 380, 278, '<div class="hd">出力 · 箇条書き 3 点</div>' +
        '<div class="pe1-o">• お客様：影響あり。約 300 人が 40 分間カードで支払えませんでした。</div>' +
        '<div class="pe1-o">• 原因：決済システムの過負荷。すでに復旧済みです。</div>' +
        '<div class="pe1-o">• 伝え方：お詫びして ¥500 のクーポンを案内します。</div>',
        { w: 400, cls: 'card green pe1-out hidden' }) +
      moral('pe1-ci-moral', '優秀な新しい同僚に向けて書く：タスク・読み手・長さ・焦点'),
    steps: [
      { line: ciAt('# 明確な指示', '短いプロンプトはモデルに推測させる'),
        say: 'Aiko は 6 ページの障害レポートを営業チーム向けにまとめる必要があります。入力したのは <b>「このレポートを要約して」</b>。', run: ciRun(0), wait: 3400 },
      { line: ciAt('# 新しい同僚テスト', '- 入社初日の優秀な同僚を想像する', '- 手元にあるのはあなたのプロンプトだけ'),
        say: '<b>新しい同僚テスト</b>をしてみましょう。入社初日の優秀な人が、このプロンプトだけを渡されたら何を聞くでしょう？', run: function (a) { ciRun(1)(a); a.flash('pe1-ci-col'); }, wait: 3600 },
      { line: ciAt('- その人が聞きそうな質問はすべて抜け'),
        say: '質問の一つひとつが、モデルが推測で埋める<b>抜け</b>です。結果は、営業の誰も読まない 310 語の専門的な文章でした。', run: function (a) { ciRun(2)(a); a.flash('pe1-ci-out'); }, wait: 3600 },
      { line: ciAt('# 抜けを埋める', '- タスクと読み手：何を、誰のために'),
        say: '抜け 1：<b>タスクと読み手</b>。営業チーム向けに要約する。推測が 1 つ減りました。', run: function (a) { ciRun(3)(a); a.flash('pe1-ci-r0 pe1-ci-q0'); }, wait: 3200 },
      { line: ciAt('- 長さ：何項目、どのくらい'),
        say: '抜け 2：<b>長さ</b>。箇条書き 3 点、各 1 文で短く。', run: function (a) { ciRun(4)(a); a.flash('pe1-ci-r1 pe1-ci-q1'); }, wait: 3000 },
      { line: ciAt('- 焦点：何が一番大事か'),
        say: '抜け 3：<b>焦点</b>。営業がまず気にするのは一つ。お客様に影響はあったか？', run: function (a) { ciRun(5)(a); a.flash('pe1-ci-r2 pe1-ci-q2'); }, wait: 3200 },
      { line: ciAt('- 言葉：使う文体', '- 「専門的にしないで」では推測が残る'),
        say: '抜け 4：言葉。「専門的にしないで」は<b>避けること</b>しか言っていないので、モデルは何を書くかをまだ推測します。', run: function (a) { ciRun(6)(a); a.flash('pe1-ci-r3 pe1-ci-dont'); }, wait: 3800 },
      { line: ciAt('# すべきことを言う', '- 「日常の言葉で」なら目標になる'),
        say: '代わりに<b>すべきこと</b>を書きます。「お客様が使う日常の言葉で書く」。これで目標ができ、残る推測は 0 です。', run: function (a) { ciRun(7)(a); a.flash('pe1-ci-r3b pe1-ci-gs'); }, wait: 3800 },
      { line: ciAt('- タスクと読み手：何を、誰のために', '- 長さ：何項目、どのくらい', '- 焦点：何が一番大事か', '- 言葉：使う文体'),
        say: '同じレポート、同じモデルで、営業チームがすぐ使える<b>短い箇条書き 3 点</b>になりました。', run: function (a) { ciRun(8)(a); a.flash('pe1-ci-out2'); }, wait: 3600 },
      { line: ciAt('# まとめ', '- 優秀な新しい同僚に向けて書く'),
        say: '送る前に<b>新しい同僚なら何が必要か？</b>と考え、それを書きましょう。', run: ciRun(9), wait: 3400 }
    ]
  });

  /* ======================= 3. Context and Roles ======================= */
  var crCode = [
    '# 文脈と役割',
    '役割は話し方を決める',
    '事実を与えるのは文脈',
    '',
    '# 役割だけ',
    '- 「あなたは親切なサポート担当です」',
    '- 口調は親切、でも本当の事実がない',
    '- モデルはもっともらしい答えを作り出す',
    '',
    '# 文脈を加える',
    '- 背景：事実とポリシー',
    '- 目的：良い返信で何を達成するか',
    '- 読み手：誰が、どこで読むか',
    '',
    '# システムメッセージとユーザーメッセージ',
    '- システム：役割とルール。アプリが一度設定',
    '- ユーザー：質問。毎回新しい',
    '',
    '# まとめ',
    '- 口調は役割で、事実は文脈で'
  ];
  var crAt = finder(crCode, 'context-and-roles');
  var CR_FACTS = 3, CR_USED = [0, 3], CR_INVENTED = 2;
  var CR_TONE = 90; /* percent, the same with and without context */
  if (CR_USED[1] !== CR_FACTS || CR_INVENTED !== 2) throw new Error('context-and-roles: data');
  var crRun = director({
    'pe1-cr-cust': [0], 'pe1-cr-pr': [1], 'pe1-cr-out': [2], 'pe1-cr-meter': [2], 'pe1-cr-guess': [3, 3],
    'pe1-cr-sys': [8], 'pe1-cr-usr': [8], 'pe1-cr-moral': [9]
  }, {
    'pe1-cr-r0': [1], 'pe1-cr-f': [4], 'pe1-cr-g': [5], 'pe1-cr-a': [6],
    'pe1-cr-o0': [2, 6], 'pe1-cr-o1': [7]
  }, function (a, k) {
    var good = k >= 7;
    tone(a, 'pe1-cr-out', good ? 'green' : (k >= 4 ? 'gray' : 'red'));
    if (k >= 4 && k < 7) a.add('pe1-cr-out', 'pe1-old'); else a.rm('pe1-cr-out', 'pe1-old');
    var used = good ? CR_USED[1] : CR_USED[0];
    a.text('pe1-cr-fv', used + ' / ' + CR_FACTS);
    a.css('pe1-cr-ff', 'width', Math.round(used / CR_FACTS * 100) + '%');
    a.css('pe1-cr-tf', 'width', CR_TONE + '%');
    tone(a, 'pe1-cr-ff', good ? 'green' : 'red');
    if (k === 3) a.add('pe1-cr-o0', 'pe1-mark'); else a.rm('pe1-cr-o0', 'pe1-mark');
  });
  S.push({
    level: 'core', id: 'context-and-roles', title: '文脈と役割', pillar: '文脈', file: 'context-and-roles.md',
    tag: '<b>役割</b>は話し方を決め、モデルに事実を与えるのは<b>文脈</b>だけです。',
    code: crCode.join('\n'),
    html:
      I('pe1-cr-pr', 20, 26, '<div class="hd">サポートボットのプロンプト</div>' +
        pl('pe1-cr-r0', 'role', '役割', 'あなたは Kumo Mobile の親切なサポート担当です。') +
        '<div class="pe1-ln pe1-k-ctx pe1-off" id="pe1-cr-f"><i>背景</i><span>国内の引っ越しなら番号はそのまま無料で使えます。住所はアプリの「設定 › 住所」で変更します。変更には 1 営業日かかります。</span></div>' +
        pl('pe1-cr-g', 'ins', '目的', '電話しなくて済むよう、1 回の返信で完結させる。') +
        pl('pe1-cr-a', 'fmt', '読み手', 'お客様はスマホで読む。短い文で最大 4 文。'),
        { w: 330, cls: 'card gray pe1-prompt hidden' }) +
      I('pe1-cr-sys', 196, 8, 'システム · 一度設定', { w: 150, cls: 'pe1-tag purple hidden' }) +
      I('pe1-cr-cust', 380, 26, '<div class="hd">お客様 · Sato 様</div><div class="pe1-o">来月大阪に引っ越します。電話番号はそのまま使えますか？</div>',
        { w: 230, cls: 'card amber pe1-out hidden' }) +
      I('pe1-cr-usr', 470, 8, 'ユーザー · 毎回', { w: 136, cls: 'pe1-tag amber hidden' }) +
      I('pe1-cr-meter', 630, 26, '<div class="hd">返信チェック</div>' +
        '<div class="pe1-mrow"><span>口調</span><div class="pe1-track"><i class="pe1-fill green" id="pe1-cr-tf"></i></div></div>' +
        '<div class="pe1-mrow"><span>事実</span><div class="pe1-track"><i class="pe1-fill red" id="pe1-cr-ff"></i></div></div>' +
        '<div class="pe1-cap">使った事実：<b id="pe1-cr-fv">0 / 3</b></div>',
        { w: 150, cls: 'card blue pe1-meter hidden' }) +
      I('pe1-cr-out', 380, 170, '<div class="hd">ボットの返信</div>' +
        '<div class="pe1-o" id="pe1-cr-o0">朗報です！ 😊 引っ越し後も番号はそのまま使えます。<em class="pe1-bad">¥3,000 の移行手数料が少しかかり、</em><em class="pe1-bad">手続きには約 1 週間かかります。</em></div>' +
        '<div class="pe1-o pe1-off" id="pe1-cr-o1">はい、番号はそのまま使えます！ 😊 国内の引っ越しなら無料です。アプリの「設定 › 住所」で住所を変更するだけです。変更には 1 営業日かかります。</div>',
        { w: 400, cls: 'card red pe1-out hidden' }) +
      I('pe1-cr-guess', 560, 296, 'もっともらしい推測', { w: 140, cls: 'pe1-tag red hidden' }) +
      moral('pe1-cr-moral', '口調は役割が決め、事実は文脈が与える'),
    steps: [
      { line: crAt('# 文脈と役割'),
        say: 'Kumo Mobile はサポートボットを作っています。Sato 様の質問は、大阪に引っ越しても<b>番号をそのまま使えるか</b>です。', run: function (a) { crRun(0)(a); a.flash('pe1-cr-cust'); }, wait: 3400 },
      { line: crAt('# 役割だけ', '- 「あなたは親切なサポート担当です」'),
        say: '最初のプロンプトがモデルに与えるのは<b>役割</b>だけ。Kumo Mobile の親切なサポート担当です。', run: function (a) { crRun(1)(a); a.flash('pe1-cr-r0'); }, wait: 3200 },
      { line: crAt('- 口調は親切、でも本当の事実がない'),
        say: '返信は温かく、<b>口調</b>には役割が効いています。でも本当の事実は <b>3 つ中 0 つ</b>しか使っていません。', run: function (a) { crRun(2)(a); a.flash('pe1-cr-meter'); }, wait: 3600 },
      { line: crAt('- モデルはもっともらしい答えを作り出す', '役割は話し方を決める'),
        say: 'さらに手数料と待ち時間を<b>作り出して</b>います。役割は話し方であって事実の出どころではないので、モデルは推測したのです。', run: function (a) { crRun(3)(a); a.flash('pe1-cr-guess'); }, wait: 3800 },
      { line: crAt('# 文脈を加える', '- 背景：事実とポリシー', '事実を与えるのは文脈'),
        say: '<b>背景</b>として本当のポリシーを加えます。国内なら無料、アプリで変更、1 営業日。', run: function (a) { crRun(4)(a); a.flash('pe1-cr-f'); }, wait: 3600 },
      { line: crAt('- 目的：良い返信で何を達成するか'),
        say: '<b>目的</b>を加えます。電話しなくて済むよう、1 回の返信で完結させる。', run: function (a) { crRun(5)(a); a.flash('pe1-cr-g'); }, wait: 3200 },
      { line: crAt('- 読み手：誰が、どこで読むか'),
        say: '<b>読み手</b>を加えます。スマホで読むお客様。短い文で最大 4 文。', run: function (a) { crRun(6)(a); a.flash('pe1-cr-a'); }, wait: 3200 },
      { line: crAt('# 文脈を加える'),
        say: '同じ親切な口調で、本当の事実を <b>3 つ中 3 つ</b>使い、作り話はありません。', run: function (a) { crRun(7)(a); a.flash('pe1-cr-out pe1-cr-fv'); }, wait: 3600 },
      { line: crAt('# システムメッセージとユーザーメッセージ', '- システム：役割とルール。アプリが一度設定', '- ユーザー：質問。毎回新しい'),
        say: 'アプリでは、役割と文脈は一度だけ設定する<b>システム</b>メッセージに入れます。お客様の質問は毎回の<b>ユーザー</b>メッセージです。', run: function (a) { crRun(8)(a); a.flash('pe1-cr-sys pe1-cr-usr'); }, wait: 4000 },
      { line: crAt('# まとめ', '- 口調は役割で、事実は文脈で'),
        say: '<b>話し方</b>には役割を、<b>事実</b>には文脈を使いましょう。役割が自社のポリシーを知っていると期待してはいけません。', run: crRun(9), wait: 3600 }
    ]
  });

  /* ======================= 4. Output Format ======================= */
  var ofCode = [
    '# 出力形式',
    '必要な形を指定する',
    '',
    '# 自由な文章',
    '- 段落だと数字が埋もれる',
    '- 読み手は文の中を探し回る',
    '',
    '# 形を指定する',
    '- 列名つきの表',
    '- ルールと 1 行の推奨',
    '- 制限：ほかの文章は不要',
    '',
    '# テンプレートを渡す',
    '- そのまま写すレイアウトを見せる',
    '',
    '# 確認しやすい',
    '- 形が決まっていれば人もスクリプトも確認できる',
    '',
    '# まとめ',
    '- 形を指定する：読みやすく、確認しやすい'
  ];
  var ofAt = finder(ofCode, 'output-format');
  /* quotes: vendor, price per laptop (yen), warranty (years), delivery (days) */
  var QUOTES = [['Asahi PC', 128000, 3, 5], ['Nami Tech', 119000, 1, 10], ['Sora Systems', 124000, 2, 3]];
  var MIN_WARRANTY = 2;
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var ok = QUOTES.filter(function (q) { return q[2] >= MIN_WARRANTY; });
  var PICK = ok.reduce(function (b, q) { return q[1] < b[1] ? q : b; }, ok[0]);
  var CHEAPEST = QUOTES.reduce(function (b, q) { return q[1] < b[1] ? q : b; }, QUOTES[0]);
  if (PICK[0] !== 'Sora Systems' || PICK[1] !== 124000 || CHEAPEST[0] !== 'Nami Tech') throw new Error('output-format: data');
  var PARA = ['Asahi PC は ¥128,000 で、3 年の手厚い保証がある堅実な選択肢ですが、納品には 5 日かかります。',
    'Nami Tech は ¥119,000 と最も安いものの、保証は 1 年だけで、納品には 10 日かかります。',
    'Sora Systems はその中間の ¥124,000 で、保証は 2 年、納品は最速の 3 日です。'].join(' ');
  var OF_REC = '推奨：Sora Systems。保証 2 年以上の中で最も安いため。';
  var OF_RULE = 'ルールどおり：Sora Systems';
  if (OF_REC.indexOf(PICK[0]) < 0 || OF_RULE.indexOf(PICK[0]) < 0 || OF_REC.indexOf(String(MIN_WARRANTY)) < 0) throw new Error('output-format: recommendation drifted');
  QUOTES.forEach(function (q) { if (PARA.indexOf(yen(q[1])) < 0) throw new Error('output-format: paragraph drifted'); });
  var ofRows = QUOTES.map(function (q, j) {
    return '<tr id="pe1-of-t' + j + '"><td>' + q[0] + '</td><td>' + yen(q[1]) + '</td><td>' + q[2] + '</td><td>' + q[3] + '</td></tr>';
  }).join('');
  var ofPick = QUOTES.indexOf(PICK), ofCheap = QUOTES.indexOf(CHEAPEST);
  var ofRun = director({
    'pe1-of-pr': [0], 'pe1-of-out': [0], 'pe1-of-tpl': [7], 'pe1-of-chk': [8], 'pe1-of-hunt': [1, 1], 'pe1-of-moral': [9]
  }, {
    'pe1-of-r1': [2], 'pe1-of-r2': [4], 'pe1-of-r3': [6],
    'pe1-of-para': [0, 2], 'pe1-of-tab': [3], 'pe1-of-rec': [5], 'pe1-of-chat': [3, 5]
  }, function (a, k) {
    tone(a, 'pe1-of-out', k >= 6 ? 'green' : (k >= 3 ? 'blue' : 'gray'));
    if (k === 1) a.add('pe1-of-para', 'pe1-hunt'); else a.rm('pe1-of-para', 'pe1-hunt');
    if (k >= 5) { a.add('pe1-of-t' + ofPick, 'pe1-pick'); a.add('pe1-of-t' + ofCheap, 'pe1-drop'); }
    else { a.rm('pe1-of-t' + ofPick, 'pe1-pick'); a.rm('pe1-of-t' + ofCheap, 'pe1-drop'); }
    [0, 1, 2].forEach(function (j) { mark(a, 'pe1-of-c' + j, 'ok'); });
  });
  S.push({
    level: 'core', id: 'output-format', title: '出力形式', pillar: '形式', file: 'output-format.md',
    tag: '答えの<b>形</b>（表、セクション、制限）を指定すると、読みやすく確認しやすくなります。',
    code: ofCode.join('\n'),
    html:
      I('pe1-of-pr', 20, 26, '<div class="hd">Ren のプロンプト</div>' +
        '<div class="pe1-ln pe1-k-ins" id="pe1-of-r0"><i>タスク</i><span>この 3 社のノート PC の見積もりを比較して。［見積もり添付］</span></div>' +
        pl('pe1-of-r1', 'fmt', '形', '表で返す：業者 | 価格 | 保証（年） | 納品（日）。') +
        pl('pe1-of-r2', 'ctx', 'ルール', '続けて 1 行：「推奨：業者、理由」。保証 2 年以上の中で最も安いものを選ぶ。') +
        pl('pe1-of-r3', 'fmt', '制限', 'ほかの文章は不要。'),
        { w: 300, cls: 'card gray pe1-prompt hidden' }) +
      I('pe1-of-tpl', 20, 286, '<div class="hd">テンプレート</div><div class="pe1-tpl">| 業者 | 価格 | 保証 | 納品 |<br>| … | ¥… | … | … |<br>推奨：…、…</div>',
        { w: 300, cls: 'card purple pe1-tplc hidden' }) +
      I('pe1-of-out', 344, 26, '<div class="hd">出力</div>' +
        '<div class="pe1-o pe1-para" id="pe1-of-para">' + PARA.replace(/(¥[\d,]+|\d+ (years?|days))/g, '<em>$1</em>') + '</div>' +
        '<table class="pe1-tab pe1-off" id="pe1-of-tab"><tr><th>業者</th><th>価格</th><th>保証（年）</th><th>納品（日）</th></tr>' + ofRows + '</table>' +
        '<div class="pe1-o pe1-rec pe1-off" id="pe1-of-rec">' + OF_REC + '</div>' +
        '<div class="pe1-o pe1-chat pe1-off" id="pe1-of-chat">お役に立てば幸いです！ほかに必要なことがあれば教えてください。</div>',
        { w: 436, cls: 'card gray pe1-out hidden' }) +
      I('pe1-of-hunt', 600, 176, '答えはどこ？', { w: 170, cls: 'pe1-tag amber hidden' }) +
      I('pe1-of-chk', 344, 286, '<div class="hd">確認</div>' +
        ck('pe1-of-c0', '見積もり 1 件に 1 行：3 行') + ck('pe1-of-c1', '価格が見積もりと一致') + ck('pe1-of-c2', OF_RULE),
        { w: 436, cls: 'card green pe1-chk hidden' }) +
      moral('pe1-of-moral', '形を指定する：読みやすく、確認しやすい'),
    steps: [
      { line: ofAt('# 出力形式', '# 自由な文章', '- 段落だと数字が埋もれる'),
        say: 'Ren はモデルに 3 社のノート PC の見積もり比較を頼みます。返ってきたのは<b>段落</b>の文章。正しいけれど使いにくいものでした。', run: function (a) { ofRun(0)(a); a.flash('pe1-of-out'); }, wait: 3400 },
      { line: ofAt('- 読み手は文の中を探し回る'),
        say: '保証 2 年以上で最も安い PC を見つけるには、Ren は文の中から数字を<b>探し回る</b>必要があります。', run: function (a) { ofRun(1)(a); a.flash('pe1-of-hunt'); }, wait: 3600 },
      { line: ofAt('# 形を指定する', '- 列名つきの表', '必要な形を指定する'),
        say: 'そこで<b>形を指定</b>します。必要な 4 つの列を、この順番で並べた表です。', run: function (a) { ofRun(2)(a); a.flash('pe1-of-r1'); }, wait: 3200 },
      { line: ofAt('- 列名つきの表'),
        say: '数字が<b>列</b>にそろい、比較は数秒で済みます。ただ、最後に余計なおしゃべりが 1 行入りました。', run: function (a) { ofRun(3)(a); a.flash('pe1-of-tab'); }, wait: 3600 },
      { line: ofAt('- ルールと 1 行の推奨'),
        say: '<b>ルール</b>と 1 行のセクションを加えます。「推奨：業者、理由」。', run: function (a) { ofRun(4)(a); a.flash('pe1-of-r2'); }, wait: 3200 },
      { line: ofAt('- ルールと 1 行の推奨'),
        say: 'Nami Tech が最も安いものの保証は 1 年だけなので、ルールにより ¥124,000 の <b>Sora Systems</b> が選ばれます。', run: function (a) { ofRun(5)(a); a.flash('pe1-of-rec'); }, wait: 3800 },
      { line: ofAt('- 制限：ほかの文章は不要'),
        say: '<b>制限</b>で余計なおしゃべりを消します。「ほかの文章は不要」。答えは表と 1 行だけになります。', run: function (a) { ofRun(6)(a); a.flash('pe1-of-r3'); }, wait: 3400 },
      { line: ofAt('# テンプレートを渡す', '- そのまま写すレイアウトを見せる'),
        say: 'さらに明確にするなら<b>テンプレート</b>を見せます。モデルはレイアウトを写し、空欄を埋めます。', run: function (a) { ofRun(7)(a); a.flash('pe1-of-tpl'); }, wait: 3400 },
      { line: ofAt('# 確認しやすい', '- 形が決まっていれば人もスクリプトも確認できる'),
        say: '形が決まっていれば<b>確認しやすい</b>です。3 行あるか、価格が見積もりと一致するか、ルールどおりか。スクリプトでも確認できます。', run: function (a) { ofRun(8)(a); a.flash('pe1-of-chk'); }, wait: 3800 },
      { line: ofAt('# まとめ', '- 形を指定する：読みやすく、確認しやすい'),
        say: '答えだけでなく、その<b>形</b>も頼みましょう。そうすれば、すばやく読めて確認もできます。', run: ofRun(9), wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-a-prompt': {
      facts: [['プロンプト', '1 回のリクエストでモデルが受け取るテキストのすべて'], ['指示', 'やってほしいこと'],
        ['文脈', 'モデルが知り得ない事実と背景'], ['入力', '作業の材料：メモ、レポート、データ'],
        ['形式', '答えの形と長さ']],
      pitfalls: ['モデルが自社や製品や会議のことを知っていると思い込む。', '短い一行だけ書いて、ありきたりな答えをモデルのせいにする。',
        '材料と指示を混ぜてしまい、モデルが区別できなくなる。'],
      uses: ['自分の持つ事実をもとに投稿、メール、返信の下書きを作る。', '仕事でチャットアシスタントに頼むときはいつでも、送る前に 4 要素を確認する。'],
      interview: [{ q: '同僚が「モデルの答えがありきたりだ」と言っています。まず何を確認しますか？', a: 'プロンプトです。明確な指示、モデルが知り得ない文脈、作業する入力、求める形式がそろっているかを確認します。ありきたりな出力は、たいていモデルが弱いのではなく事実が足りないサインです。' }]
    },
    'clear-instructions': {
      facts: [['新しい同僚テスト', 'このプロンプトだけで、優秀な新人は何をすべきか分かるか？'], ['読み手', '結果を読む人。言葉と詳しさを決める'],
        ['制約', '長さ、使う言葉、省くことなどの制限'], ['肯定形の指示', '避けることだけでなく、すべきことを言う']],
      pitfalls: ['誰にとって、どう良くするのかを言わずに「もっと良くして」と頼む。', '禁止事項だけを並べる。モデルは避けることは分かっても、目指すものが分からない。',
        '長さを箇条書きや文の数ではなく「短く」のようなあいまいな言葉で頼む。'],
      uses: ['特定のチーム向けに長い文書を要約する。', 'お客様、マネージャー、エンジニア向けに文章を書き直す。'],
      interview: [{ q: 'プロンプトをもっと明確にするにはどうしますか？', a: '新しい同僚の目で読み、その人が聞きそうな質問を書き出します。誰向けか、長さ、何が一番大事か、どんな文体か。そして一つずつ、すべきこととしてプロンプトに書きます。' }]
    },
    'context-and-roles': {
      facts: [['役割', '「あなたはサポート担当です」のような設定。話し方と焦点を決める'], ['背景', '答えに使うべき事実、ポリシー、データ'],
        ['目的', '良い答えが達成すること'], ['システムメッセージ', 'アプリが全ターン共通で一度設定する指示'], ['ユーザーメッセージ', '各ターンの利用者の依頼']],
      pitfalls: ['役割が事実を補ってくれると期待する。するとモデルはもっともらしい事実を作り出す。', '不要な長い前置きで、必要な事実が埋もれる。',
        '変わるお客様データを、使うターンではなくシステムメッセージに入れる。'],
      uses: ['会社のポリシーに従う必要があるサポートボット。', 'チームの話し方で書く社内アシスタント。'],
      interview: [{ q: '自社のボットがポリシーを作り出してしまいます。なぜでしょう？ 何を変えますか？', a: 'おそらく役割はあっても事実がないため、もっともらしい推測で埋めています。本当のポリシーを背景として加え、それだけを使うこと、対象外の質問にはそう伝えることを指示します。' }]
    },
    'output-format': {
      facts: [['出力形式', '答えの形：箇条書き、表、セクション、長さ'], ['テンプレート', 'モデルが写して埋めるレイアウトの見本'],
        ['長さの制限', '語数、箇条書きの数、文の数'], ['確認できる出力', '人やスクリプトが検証できる決まった形']],
      pitfalls: ['「比較して」と頼んで作文が返ってくる。', '「ほかの文章は不要」と言い忘れ、丁寧な前置きが邪魔になる。',
        '短いテンプレートの方が分かりやすいのに、形式を言葉で説明する。'],
      uses: ['見積もり、製品、選択肢を表で比較する。', 'チームが毎週読む、セクションの決まったレポート。'],
      interview: [{ q: 'なぜ出力形式を指定するのですか？', a: '答えが読みやすく、確認しやすくなるからです。列名つきの表や決まったセクションなら一目で比較でき、形が決まっていればスクリプトでも確認できます。' }]
    }
  });
})();
