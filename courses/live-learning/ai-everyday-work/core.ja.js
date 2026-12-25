/* AI for Everyday Work track: Foundations lessons (level 'core'): what assistants are good and bad at,
 * asking good questions, iterating on a draft, checking answers before you use them.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights its note lines,
 * looked up by their full text with `at` (it throws if a line is missing, so notes and steps cannot drift).
 * Every lesson draws its picture with one scene(a, k) function: step k paints the whole end state of
 * step k, so a deep link or a jump lands on the same picture as playback.
 * Every class and id starts with taieveryday-core- (CSS: core.css).
 * The assistant is provider-neutral. All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'taieveryday-core-';
  var ST = 'taieveryday-core-ok taieveryday-core-bad taieveryday-core-warn taieveryday-core-info';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('full line a', 'full line b') -> index (or array of indexes) of each note line */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the stage items listed in `on`; hide the other items of the lesson */
  var painter = function (all) {
    return function (a, on) {
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  /* inner elements: on / off without leaving a gap */
  var vis = function (a, id, on) { if (on) a.rm(id, P + 'off'); else a.add(id, P + 'off'); };
  /* row status: '' | ok | bad | warn | info, with a badge text */
  var mark = function (a, row, badge, st, label) { a.rm(row, ST); if (st) a.add(row, P + st); a.text(badge, st ? label : ''); };
  var range = function (n) { var r = []; for (var j = 0; j < n; j++) r.push(j); return r; };

  var S = [];

  /* ======================= 1. What Assistants Are Good and Bad At ======================= */
  var glCode = [
    '# 得意なこと、苦手なこと',
    'アシスタントはパターンから「ありそうな言葉」を予測する',
    'ありそうなことは、正しいこととは限らない',
    '',
    '# 得意なこと',
    '- 下書き：メール、報告書、構成案',
    '- 渡した文章の加工：要約、言い換え',
    '- アイデア出し、選択肢、やさしい説明',
    '',
    '# 注意が必要なこと',
    '- 最新の事実：ニュース、価格、ルール',
    '- 正確な数字と出典：作り出すことがある',
    '- あなただけの事情：伝えたことしか知らない',
    '',
    '# 目安',
    '- 下書きはアシスタント、判断はあなた',
    '- ミスの代償で、確認の深さを決める'
  ];
  var glAt = finder(glCode, 'ai-strengths-limits');
  /* the next-word demo: likely continuations of one sentence, in percent */
  var NEXT = [['金曜日', 46], ['月曜日', 31], ['来週', 23]];
  var nextSum = NEXT.reduce(function (s, n) { return s + n[1]; }, 0);
  /* tasks sorted into the two columns: g = good at, c = be careful */
  var TASKS = [
    ['g', '✎ 丁寧なリマインドメールの下書き'],
    ['g', '≡ 貼り付けたメモの要約'],
    ['g', '↺ 言い換え：短く、丁寧に、明確に'],
    ['g', '✦ チームイベントのアイデア出し'],
    ['g', '? 用語をやさしく説明'],
    ['c', '⏱ 今日の価格、ニュース、ルール'],
    ['c', '# 正確な数字とその出典'],
    ['c', '⌂ 顧客やチームに関する事実']
  ];
  var nGood = TASKS.filter(function (t) { return t[0] === 'g'; }).length;
  var nCare = TASKS.length - nGood;
  if (nextSum !== 100 || nGood !== 5 || nCare !== 3) throw new Error('ai-strengths-limits: data');
  /* which tasks are on stage after each step */
  var GL_TASKS = [0, 0, 1, 3, 5, 6, 7, 8, 8, 8];
  var glCol = { g: 0, c: 0 };
  var glPos = TASKS.map(function (t) { var r = glCol[t[0]]++; return { x: t[0] === 'g' ? 32 : 422, y: 194 + r * 37 }; });
  var glAll = [P + 'gl-q', P + 'gl-eng', P + 'gl-good', P + 'gl-care', P + 'gl-rule', P + 'gl-moral']
    .concat(TASKS.map(function (t, j) { return P + 'gl-t' + j; }));
  var glPaint = painter(glAll);
  var glScene = function (a, k) {
    var on = [P + 'gl-q'];
    if (k >= 1) on.push(P + 'gl-eng');
    if (k >= 2) on.push(P + 'gl-good', P + 'gl-care');
    for (var j = 0; j < GL_TASKS[k]; j++) on.push(P + 'gl-t' + j);
    if (k >= 8) on.push(P + 'gl-rule');
    if (k >= 9) on.push(P + 'gl-moral');
    glPaint(a, on);
    vis(a, P + 'gl-warn', k >= 6);
    a.text(P + 'gl-ng', String(Math.min(GL_TASKS[k], nGood)));
    a.text(P + 'gl-nc', String(Math.max(GL_TASKS[k] - nGood, 0)));
  };
  S.push({
    level: 'core', id: 'ai-strengths-limits', title: 'アシスタントの得意・不得意', pillar: '基本', file: 'ai-strengths-limits.md',
    tag: 'アシスタントは<b>ありそうな</b>言葉を予測します。だから下書きは得意でも、<b>事実</b>の出どころとしては危ういのです。',
    code: glCode.join('\n'),
    html:
      I(P + 'gl-q', 20, 18, '<div class="hd">Aiko · Bluepine Consulting</div><div class="' + P + 'txt">チームに AI アシスタントが入りました。何に使うべきで、何に使うべきでないのでしょう？</div>',
        { w: 230, cls: 'card blue hidden' }) +
      I(P + 'gl-eng', 270, 18, '<div class="hd">書き方：ありそうな言葉を 1 語ずつ</div>' +
        '<div class="' + P + 'eng"><div><div class="' + P + 'txt">「顧客との会議は … に変更になりました」</div>' +
        '<div class="' + P + 'flag ' + P + 'off" id="' + P + 'gl-warn">⚠ 選ぶのは「ありそうな」言葉で、確認済みの言葉ではない</div></div><div>' +
        NEXT.map(function (n, j) {
          return '<div class="' + P + 'bar"><span>' + n[0] + '</span><i style="width:' + (n[1] * 2) + 'px"></i><b>' + n[1] + '%</b></div>';
        }).join('') + '</div></div>',
        { w: 510, cls: 'card purple hidden' }) +
      I(P + 'gl-good', 20, 152, '<div class="hd">✓ 得意 · <b id="' + P + 'gl-ng">0</b></div>', { w: 370, h: 238, cls: 'card green hidden' }) +
      I(P + 'gl-care', 410, 152, '<div class="hd">⚠ 要注意 · <b id="' + P + 'gl-nc">0</b></div>', { w: 370, h: 238, cls: 'card amber hidden' }) +
      TASKS.map(function (t, j) {
        return I(P + 'gl-t' + j, glPos[j].x, glPos[j].y, t[1], { w: 346, cls: P + 'task ' + (t[0] === 'g' ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I(P + 'gl-rule', 422, 312, '<b>下書きはアシスタント、判断はあなた。</b><br>ミスの代償が大きいほど、よく確認する。', { w: 346, cls: P + 'note hidden' }) +
      moral(P + 'gl-moral', '下書きと思考に使い、事実は使う前に必ず確認する'),
    steps: [
      { line: glAt('# 得意なこと、苦手なこと'), say: 'Bluepine Consulting の Aiko のチームに AI アシスタントが入りました。最初の疑問は<b>何に向いているのか</b>、そして何に向かないのか、です。', run: function (a) { glScene(a, 0); }, wait: 3200 },
      { line: glAt('アシスタントはパターンから「ありそうな言葉」を予測する', 'ありそうなことは、正しいこととは限らない'), say: 'アシスタントは、大量の文章から学んだ<b>ありそうな次の言葉</b>を予測して書きます。ここでは「金曜日」が最も有力ですが、それは本当でしょうか？', run: function (a) { glScene(a, 1); a.flash(P + 'gl-eng'); }, wait: 4000 },
      { line: glAt('# 得意なこと', '- 下書き：メール、報告書、構成案'), say: '<b>下書き</b>はこの強みが活きる仕事です。丁寧なリマインドメールが数秒ででき、Aiko が手直しするだけです。', run: function (a) { glScene(a, 2); a.flash(P + 'gl-t0'); }, wait: 3400 },
      { line: glAt('- 渡した文章の加工：要約、言い換え'), say: '<b>渡した文章</b>を扱うときにも力を発揮します。このメモを要約して、もっと短く・丁寧にして、といった作業です。', run: function (a) { glScene(a, 3); a.flash(P + 'gl-t1 ' + P + 'gl-t2'); }, wait: 3400 },
      { line: glAt('- アイデア出し、選択肢、やさしい説明'), say: '<b>アイデアや説明</b>の相棒にもなります。チームイベントの案を 10 個、用語のやさしい説明などです。', run: function (a) { glScene(a, 4); a.flash(P + 'gl-t3 ' + P + 'gl-t4'); }, wait: 3400 },
      { line: glAt('# 注意が必要なこと', '- 最新の事実：ニュース、価格、ルール'), say: '<b>最新の事実</b>には注意が必要です。知識は学習時点で止まっており、Web 検索ツールを使っても古いページを拾うことがあります。', run: function (a) { glScene(a, 5); a.flash(P + 'gl-t5'); }, wait: 3800 },
      { line: glAt('- 正確な数字と出典：作り出すことがある'), say: '<b>正確な数字と出典</b>は危険です。それらしい数字やリンクが作られることがあり、しかも同じように自信ありげに聞こえます。', run: function (a) { glScene(a, 6); a.flash(P + 'gl-t6 ' + P + 'gl-warn'); }, wait: 3800 },
      { line: glAt('- あなただけの事情：伝えたことしか知らない'), say: '<b>顧客やチーム</b>のことは、伝えない限り何も知りません。文脈がなければ、推測で穴を埋めてしまいます。', run: function (a) { glScene(a, 7); a.flash(P + 'gl-t7'); }, wait: 3600 },
      { line: glAt('# 目安', '- 下書きはアシスタント、判断はあなた', '- ミスの代償で、確認の深さを決める'), say: '目安は<b>下書きはアシスタント、判断はあなた</b>。ミスの代償が大きいほど、念入りに確認します。', run: function (a) { glScene(a, 8); a.flash(P + 'gl-rule'); }, wait: 3600 },
      { say: '<b>下書きと思考</b>に使い、<b>事実</b>は使う前に必ず確認しましょう。', run: function (a) { glScene(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 2. Asking Good Questions ======================= */
  var aqCode = [
    '# 良い質問のしかた',
    'あいまいな質問には、ありきたりな答えが返る',
    '',
    '# 良い依頼の 5 つの要素',
    '- 目的：何が必要で、なぜか',
    '- 背景：アシスタントが知りえない事実',
    '- 読み手：誰が読むか',
    '- 形式：長さ、構成、件名',
    '- トーンと制約：丁寧に、責めない、事実を作らない',
    '',
    '# 逆に質問してもらう',
    '- 「書く前に、私に 3 つまで質問してください」',
    '',
    '# 簡単なテスト',
    '- 新しい同僚が、あなたの言葉だけで作業できるか？'
  ];
  var aqAt = finder(aqCode, 'ask-good-questions');
  var WORDS_V = 320, LIMIT = 120, WORDS_S = 96;
  var PARTS = [
    ['目的', 'Kawabe Foods に、メニュー案へのフィードバックを金曜までに依頼する'],
    ['背景', 'フィードバックが 3 日遅れ。関係は良好。発売は 5 月 1 日'],
    ['読み手', 'Tanaka さん（マーケティング部長）、スマホで読む'],
    ['形式', '120 語以内、件名あり、依頼は 1 つ'],
    ['語調', '丁寧に、責めない、日付を作らない']
  ];
  if (PARTS.length !== 5 || LIMIT !== 120 || WORDS_V !== 320 || WORDS_S !== 96 || !(WORDS_S <= LIMIT && LIMIT < WORDS_V)) throw new Error('ask-good-questions: data');
  var aqAll = [P + 'aq-p', P + 'aq-out', P + 'aq-fit', P + 'aq-tip', P + 'aq-moral'];
  var aqPaint = painter(aqAll);
  /* parts added after each step */
  var AQ_PARTS = [0, 0, 1, 2, 3, 4, 5, 5, 5, 5];
  var aqScene = function (a, k) {
    var on = [P + 'aq-p'];
    if (k >= 1) on.push(P + 'aq-out', P + 'aq-fit');
    if (k >= 8) on.push(P + 'aq-tip');
    if (k >= 9) on.push(P + 'aq-moral');
    aqPaint(a, on);
    var n = AQ_PARTS[k];
    PARTS.forEach(function (p, j) { vis(a, P + 'aq-r' + j, j < n); });
    vis(a, P + 'aq-vague', k >= 1 && n === 0);
    var good = k >= 7;
    vis(a, P + 'aq-o0', !good); vis(a, P + 'aq-o1', good);
    tone(a, P + 'aq-out', k < 1 ? 'gray' : good ? 'green' : 'red');
    a.text(P + 'aq-n', n + ' / ' + PARTS.length);
    a.css(P + 'aq-fill', 'width', (n / PARTS.length * 100) + '%');
    a.text(P + 'aq-w', String(good ? WORDS_S : WORDS_V));
    tone(a, P + 'aq-fit', n === PARTS.length ? 'green' : n >= 3 ? 'amber' : 'red');
  };
  S.push({
    level: 'core', id: 'ask-good-questions', title: '良い質問のしかた', pillar: 'プロンプト', file: 'ask-good-questions.md',
    tag: 'アシスタントに 5 つを伝えます：<b>目的、背景、読み手、形式、トーン</b>。あいまいな依頼にはありきたりな答えが返ります。',
    code: aqCode.join('\n'),
    html:
      I(P + 'aq-p', 20, 18, '<div class="hd">Aiko の依頼</div>' +
        '<div class="' + P + 'line ' + P + 'off" id="' + P + 'aq-vague">「フィードバックについてメールを書いて。」</div>' +
        PARTS.map(function (p, j) {
          return '<div class="' + P + 'part ' + P + 'off" id="' + P + 'aq-r' + j + '"><b>' + p[0] + '</b><span>' + p[1] + '</span></div>';
        }).join(''),
        { w: 380, cls: 'card blue hidden' }) +
      I(P + 'aq-out', 420, 18, '<div class="hd">アシスタントのメール · <b id="' + P + 'aq-w">0</b> 語</div>' +
        '<div id="' + P + 'aq-o0"><div class="' + P + 'line">ご担当者様</div><div class="' + P + 'line">いつもお世話になっております。フィードバックの件でご連絡いたしました…</div>' +
        '<div class="' + P + 'flag">✗ 誰に？何のフィードバック？いつまでに？</div></div>' +
        '<div class="' + P + 'off" id="' + P + 'aq-o1"><div class="' + P + 'line"><b>件名：メニュー案へのご意見を金曜までにいただけますか？</b></div>' +
        '<div class="' + P + 'line">Tanaka 様、いつもご協力ありがとうございます。5 月 1 日の予定どおり進めるため、メニュー案へのご意見を金曜までにお送りいただけますか？</div>' +
        '<div class="' + P + 'flag ' + P + 'good">✓ 依頼が明確 · 読み手が正しい · 短い</div></div>',
        { w: 360, cls: 'card gray hidden' }) +
      I(P + 'aq-fit', 420, 270, '<div class="hd">伝えた要素 · <b id="' + P + 'aq-n">0 / 5</b></div><div class="' + P + 'meter"><i id="' + P + 'aq-fill"></i></div>',
        { w: 360, cls: 'card red hidden' }) +
      I(P + 'aq-tip', 20, 330, '💬 「書く前に、私に 3 つまで質問してください。」', { w: 380, cls: P + 'note hidden' }) +
      moral(P + 'aq-moral', '新しい同僚に頼むように伝える：目的、背景、読み手、形式、トーン'),
    steps: [
      { line: aqAt('# 良い質問のしかた'), say: '顧客の Kawabe Foods からのフィードバックが 3 日遅れています。Aiko はアシスタントに<b>リマインドメール</b>の下書きを頼みます。', run: function (a) { aqScene(a, 0); }, wait: 3200 },
      { line: aqAt('あいまいな質問には、ありきたりな答えが返る'), say: 'あいまいな一行だけを入力すると、返ってきたのは「ご担当者様」で始まる <b>320 語</b>。誰に、何を、いつまでにかを推測するしかなかったのです。', run: function (a) { aqScene(a, 1); a.flash(P + 'aq-out'); }, wait: 3800 },
      { line: aqAt('# 良い依頼の 5 つの要素', '- 目的：何が必要で、なぜか'), say: '<b>目的</b>から書き直します。何が必要で、誰から、いつまでに欲しいのか。', run: function (a) { aqScene(a, 2); a.flash(P + 'aq-r0'); }, wait: 3200 },
      { line: aqAt('- 背景：アシスタントが知りえない事実'), say: 'アシスタントが知りえない<b>背景</b>を足します。どのくらい遅れているか、関係はどうか、なぜその日付が大事か。', run: function (a) { aqScene(a, 3); a.flash(P + 'aq-r1'); }, wait: 3200 },
      { line: aqAt('- 読み手：誰が読むか'), say: '<b>読み手</b>を伝えます。スマホで読む部長には、短くて返事しやすいものが必要です。', run: function (a) { aqScene(a, 4); a.flash(P + 'aq-r2'); }, wait: 3200 },
      { line: aqAt('- 形式：長さ、構成、件名'), say: '<b>形式</b>を決めます。120 語以内、件名あり、依頼は 1 つ。', run: function (a) { aqScene(a, 5); a.flash(P + 'aq-r3'); }, wait: 3200 },
      { line: aqAt('- トーンと制約：丁寧に、責めない、事実を作らない'), say: '<b>トーンと制約</b>を足します。丁寧に、責めない、日付を作らない。これで 5 つの要素がそろいました。', run: function (a) { aqScene(a, 6); a.flash(P + 'aq-r4 ' + P + 'aq-fit'); }, wait: 3400 },
      { line: aqAt('# 良い依頼の 5 つの要素'), say: '新しい下書きは <b>96 語</b>。正しい相手に宛て、依頼は 1 つだけ。Aiko が直したのは 1 語だけでした。', run: function (a) { aqScene(a, 7); a.flash(P + 'aq-out'); }, wait: 3800 },
      { line: aqAt('# 逆に質問してもらう', '- 「書く前に、私に 3 つまで質問してください」'), say: '何を書けばいいか迷ったら、まずアシスタントに<b>質問してもらいましょう</b>。足りない情報が見えてきます。', run: function (a) { aqScene(a, 8); a.flash(P + 'aq-tip'); }, wait: 3400 },
      { line: aqAt('# 簡単なテスト', '- 新しい同僚が、あなたの言葉だけで作業できるか？'), say: '簡単なテスト：<b>新しい同僚</b>があなたの言葉だけで作業できるか？できるなら、アシスタントにもできます。', run: function (a) { aqScene(a, 9); }, wait: 3600 }
    ]
  });

  /* ======================= 3. Iterating on a Draft ======================= */
  var itCode = [
    '# 下書きを磨く',
    '最初の答えは出発点',
    '',
    '# ループ',
    '- 下書き → 見直し → 具体的なフィードバック → 修正',
    '',
    '# 効くフィードバック',
    '- あいまい：「もっと良くして」ではほとんど変わらない',
    '- 具体的：何を削り、足し、変えるか',
    '- 自分のチェックリストで下書きを確認させる',
    '',
    '# やめどき',
    '- 長いスレッドがぶれてきた？最良版で新しく始める',
    '- 十分よくなった？最後の手直しは自分で'
  ];
  var itAt = finder(itCode, 'iterate-drafts');
  var CHECKS = ['テーマに沿っている', '事実がメモと一致', '200 語以内', '次のステップと担当者', '平易で落ち着いたトーン'];
  var LIMIT_W = 200;
  /* versions: words, and which checks pass */
  var VERS = [
    { v: 'v1', w: 410, pass: [1, 1, 0, 0, 0] },
    { v: 'v1′', w: 395, pass: [1, 1, 0, 0, 0] },
    { v: 'v2', w: 260, pass: [1, 1, 0, 1, 1] },
    { v: 'v3', w: 180, pass: [1, 1, 1, 1, 1] }
  ];
  var score = function (v) { return v.pass.reduce(function (s, p) { return s + p; }, 0); };
  VERS.forEach(function (v) { if ((v.w <= LIMIT_W) !== !!v.pass[2]) throw new Error('iterate-drafts: word check'); });
  if (VERS[0].w !== 410 || VERS[2].w !== 260 || VERS[3].w !== 180 || score(VERS[0]) !== 2 || score(VERS[1]) !== 2 || score(VERS[2]) !== 4 || score(VERS[3]) !== 5) throw new Error('iterate-drafts: data');
  /* version shown after each step (-1 = none); active loop node; feedback text shown */
  var IT_VER = [-1, 0, 1, 1, 2, 2, 3, 3, 3, 3];
  var IT_NODE = [-1, 0, 2, 2, 3, 1, 3, -1, -1, -1];
  var IT_FB = [-1, -1, 0, 1, 1, 2, 2, 2, 2, 2];
  var FEED = [
    ['red', '「もっと良くして。」'],
    ['blue', '「200 語以内に削って。次のステップを担当者と期限つきで追加して。落ち着いたトーンで、『至急』は使わないで。」'],
    ['purple', '「私の 5 項目のリストで下書きを確認して。満たしていないのはどれ？」→「項目 3：260 語です。」']
  ];
  var NODES = [['下書き', 20, 60], ['レビュー', 170, 60], ['フィードバック', 170, 165], ['修正', 20, 165]];
  var itAll = [P + 'it-loop', P + 'it-ver', P + 'it-fb', P + 'it-tip0', P + 'it-tip1', P + 'it-moral'];
  var itPaint = painter(itAll);
  var itScene = function (a, k) {
    var on = [P + 'it-loop'];
    if (IT_VER[k] >= 0) on.push(P + 'it-ver');
    if (IT_FB[k] >= 0) on.push(P + 'it-fb');
    if (k >= 7) on.push(P + 'it-tip0');
    if (k >= 8) on.push(P + 'it-tip1');
    if (k >= 9) on.push(P + 'it-moral');
    itPaint(a, on);
    NODES.forEach(function (n, j) { a.rm(P + 'it-n' + j, 'glow'); if (j === IT_NODE[k]) a.add(P + 'it-n' + j, 'glow'); });
    var v = VERS[Math.max(IT_VER[k], 0)];
    a.text(P + 'it-vn', v.v); a.text(P + 'it-vw', String(v.w)); a.text(P + 'it-vs', score(v) + ' / ' + CHECKS.length);
    CHECKS.forEach(function (c, j) { mark(a, P + 'it-c' + j, P + 'it-b' + j, v.pass[j] ? 'ok' : 'bad', v.pass[j] ? '✓' : '✗'); });
    tone(a, P + 'it-ver', score(v) === CHECKS.length ? 'green' : score(v) >= 4 ? 'amber' : 'red');
    var f = FEED[Math.max(IT_FB[k], 0)];
    a.text(P + 'it-ft', f[1]); tone(a, P + 'it-fb', f[0]);
  };
  S.push({
    level: 'core', id: 'iterate-drafts', title: '下書きを磨く', pillar: '反復', file: 'iterate-drafts.md',
    tag: '最初の答えは<b>第 1 版</b>として扱います。具体的なフィードバックと短いチェックリストで、使える下書きに早くたどり着けます。',
    code: itCode.join('\n'),
    html:
      I(P + 'it-loop', 20, 18, '<div class="hd">ループ</div>' +
        svg(wire(P + 'it-w0', 'M 124 77 L 164 77', { cls: 'drawn' }) + wire(P + 'it-w1', 'M 220 98 L 220 159', { cls: 'drawn' }) +
          wire(P + 'it-w2', 'M 166 182 L 126 182', { cls: 'drawn' }) + wire(P + 'it-w3', 'M 70 161 L 70 100', { cls: 'drawn' })) +
        NODES.map(function (n, j) { return '<div class="' + P + 'node" id="' + P + 'it-n' + j + '" style="left:' + n[1] + 'px;top:' + n[2] + 'px">' + n[0] + '</div>'; }).join(''),
        { w: 310, h: 240, cls: 'card purple hidden' }) +
      I(P + 'it-ver', 350, 18, '<div class="hd">報告書の下書き <b id="' + P + 'it-vn">v1</b> · <b id="' + P + 'it-vw">0</b> 語 · <b id="' + P + 'it-vs">0</b></div>' +
        CHECKS.map(function (c, j) { return '<div class="' + P + 'row" id="' + P + 'it-c' + j + '"><span>' + c + '</span><em id="' + P + 'it-b' + j + '"></em></div>'; }).join(''),
        { w: 430, cls: 'card gray hidden' }) +
      I(P + 'it-fb', 20, 272, '<div class="hd">Aiko のフィードバック</div><div class="' + P + 'txt" id="' + P + 'it-ft"></div>', { w: 310, cls: 'card gray hidden' }) +
      I(P + 'it-tip0', 350, 262, '↻ 長いスレッドがぶれてきた？最良版とリストを持って新しいチャットで。', { w: 430, cls: P + 'note hidden' }) +
      I(P + 'it-tip1', 350, 326, '✎ 十分よくなった？最後の細かい手直しは自分で。', { w: 430, cls: P + 'note hidden' }) +
      moral(P + 'it-moral', '下書き、見直し、具体的なフィードバック、修正。仕上げはあなた'),
    steps: [
      { line: itAt('# 下書きを磨く', '最初の答えは出発点'), say: 'Aiko は上司の Ken に出す週次のプロジェクト報告が必要です。最初の答えは<b>出発点</b>であって、完成品ではありません。', run: function (a) { itScene(a, 0); }, wait: 3400 },
      { line: itAt('# ループ', '- 下書き → 見直し → 具体的なフィードバック → 修正'), say: '下書き <b>v1</b>：410 語。5 項目のリストで満たしたのは <b>2</b> つだけ。長すぎ、次のステップがなく、トーンも慌ただしいものでした。', run: function (a) { itScene(a, 1); a.flash(P + 'it-ver'); }, wait: 3800 },
      { line: itAt('- あいまい：「もっと良くして」ではほとんど変わらない'), say: '「もっと良くして」では、アシスタントは何を目指せばいいかわかりません。言葉は変わっても<b>問題は同じ</b>です。', run: function (a) { itScene(a, 2); a.flash(P + 'it-fb'); }, wait: 3600 },
      { line: itAt('- 具体的：何を削り、足し、変えるか'), say: '具体的なフィードバックは<b>何を削り、足し、変えるか</b>を伝えます。語数の上限、担当者つきの次のステップ、落ち着いたトーン。', run: function (a) { itScene(a, 3); a.flash(P + 'it-fb'); }, wait: 3600 },
      { line: itAt('- 下書き → 見直し → 具体的なフィードバック → 修正'), say: '下書き <b>v2</b>：260 語、5 項目中 4 つを満たしました。ずっと良くなりましたが、まだ上限を超えています。', run: function (a) { itScene(a, 4); a.flash(P + 'it-ver'); }, wait: 3400 },
      { line: itAt('- 自分のチェックリストで下書きを確認させる'), say: 'Aiko はアシスタントに<b>リストで下書きを確認</b>させます。満たしていない項目を自分で見つけてくれます。', run: function (a) { itScene(a, 5); a.flash(P + 'it-fb'); }, wait: 3600 },
      { line: itAt('- 下書き → 見直し → 具体的なフィードバック → 修正'), say: '下書き <b>v3</b>：180 語、5 項目すべてを満たしました。3 回のやり取りで数分でした。', run: function (a) { itScene(a, 6); a.flash(P + 'it-ver'); }, wait: 3400 },
      { line: itAt('# やめどき', '- 長いスレッドがぶれてきた？最良版で新しく始める'), say: '長いスレッドが<b>ぶれてきたり</b>、直したはずの誤りが戻ってきたりしたら、最良版とチェックリストを持って新しく始めます。', run: function (a) { itScene(a, 7); a.flash(P + 'it-tip0'); }, wait: 3600 },
      { line: itAt('- 十分よくなった？最後の手直しは自分で'), say: '<b>十分よくなったら</b>やめましょう。最後の細かい手直しは手でやるほうが速く、報告は Aiko 自身の言葉で届きます。', run: function (a) { itScene(a, 8); a.flash(P + 'it-tip1'); }, wait: 3600 },
      { say: '下書き、見直し、<b>具体的なフィードバック</b>、修正。仕上げはあなたです。', run: function (a) { itScene(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 4. Checking Answers ======================= */
  var caCode = [
    '# 答えを確認する',
    '流暢であることは、正しいこととは違う',
    '',
    '# 4 つの簡単なチェック',
    '- 数字：計算をやり直す',
    '- 日付：カレンダーで確かめる',
    '- 事実：本当の情報源と照らし合わせる',
    '- 適合：聞いたことに答えているか？',
    '',
    '# 根拠を聞く',
    '- 「これは何に基づいていますか？」推測には出典がない',
    '',
    '# 重要度に合わせて確認する',
    '- 低：社内のアイデアリスト。ざっと目を通す',
    '- 中：社内報告書。数字はすべて確認',
    '- 高：顧客・お金・法律。すべての主張を確認し、同僚にも見てもらう'
  ];
  var caAt = finder(caCode, 'check-answers');
  var TEAMS = 3, PER_TEAM = 14, SEATS_SAID = 52, SEATS = TEAMS * PER_TEAM;
  var ROOM_SAID = 60, ROOM_REAL = 40;
  /* the date the assistant gave, and the weekday it named (0 = Sunday) */
  var DAY = [2027, 3, 2], DAY_SAID = 2, DAY_REAL = new Date(Date.UTC(DAY[0], DAY[1] - 1, DAY[2])).getUTCDay();
  var CLAIMS = [
    { t: '席数：3 チーム × 14 = 52', st: 'bad', b: '✗ ' + SEATS, how: '計算し直す：3 × 14 = 42' },
    { t: '日付：2027 年 3 月 2 日（火）', st: 'ok', b: '✓ 火曜日', how: 'カレンダー：2027 年 3 月 2 日は火曜日' },
    { t: '会議室 Asahi の定員は 60 人', st: 'bad', b: '✗ ' + ROOM_REAL, how: '設備リスト：Asahi の定員は 40 人。42 人には狭い' },
    { t: 'ご希望どおり昼食付き', st: 'ok', b: '✓ 合致', how: '依頼と一致' }
  ];
  var caErr = CLAIMS.filter(function (c) { return c.st === 'bad'; }).length;
  if (TEAMS !== 3 || PER_TEAM !== 14 || SEATS_SAID !== 52 || ROOM_SAID !== 60 || ROOM_REAL !== 40 || CLAIMS.length !== 4 || SEATS !== 42 || SEATS === SEATS_SAID || DAY_REAL !== DAY_SAID || !(ROOM_REAL < SEATS && SEATS < ROOM_SAID) || caErr !== 2) throw new Error('check-answers: data');
  var TIERS = [['green', '低', 'ざっと見る'], ['amber', '中', '数字を確認'], ['red', '高', '全部確認 + 同僚']];
  /* claims checked after each step */
  var CA_DONE = [0, 0, 1, 2, 3, 4, 4, 4, 4, 4];
  var caAll = [P + 'ca-ans', P + 'ca-list', P + 'ca-how', P + 'ca-src', P + 'ca-tier', P + 'ca-sum', P + 'ca-moral'];
  var caPaint = painter(caAll);
  var caScene = function (a, k) {
    var on = [P + 'ca-ans'];
    if (k >= 1) on.push(P + 'ca-list');
    if (k >= 2 && k <= 5) on.push(P + 'ca-how');
    if (k >= 6) on.push(P + 'ca-src');
    if (k >= 7) on.push(P + 'ca-tier');
    if (k >= 8) on.push(P + 'ca-sum');
    if (k >= 9) on.push(P + 'ca-moral');
    caPaint(a, on);
    var done = CA_DONE[k];
    CLAIMS.forEach(function (c, j) { mark(a, P + 'ca-c' + j, P + 'ca-b' + j, j < done ? c.st : '', c.b); });
    range(4).forEach(function (j) { a.rm(P + 'ca-k' + j, 'glow'); });
    if (k >= 2 && k <= 5) { a.add(P + 'ca-k' + (k - 2), 'glow'); a.text(P + 'ca-ht', CLAIMS[k - 2].how); tone(a, P + 'ca-how', CLAIMS[k - 2].st === 'ok' ? 'green' : 'red'); }
  };
  S.push({
    level: 'core', id: 'check-answers', title: '答えを確認する', pillar: '検証', file: 'check-answers.md',
    tag: '答えは<b>流暢でも間違っている</b>ことがあります。4 つの簡単なチェック（数字、日付、事実、適合）でほとんどの誤りを見つけられます。',
    code: caCode.join('\n'),
    html:
      I(P + 'ca-ans', 20, 18, '<div class="hd">Dev の研修日プラン</div>' +
        CLAIMS.map(function (c, j) { return '<div class="' + P + 'row" id="' + P + 'ca-c' + j + '"><span>' + c.t + '</span><em id="' + P + 'ca-b' + j + '"></em></div>'; }).join(''),
        { w: 400, cls: 'card gray hidden' }) +
      I(P + 'ca-list', 440, 18, '<div class="hd">4 つの簡単なチェック</div>' +
        ['# 数字', '▦ 日付', '⌕ 事実', '◎ 適合'].map(function (t, j) { return '<span class="chip ' + P + 'chk" id="' + P + 'ca-k' + j + '">' + t + '</span>'; }).join(''),
        { w: 340, cls: 'card purple hidden' }) +
      I(P + 'ca-how', 440, 140, '<div class="hd">チェック</div><div class="' + P + 'txt" id="' + P + 'ca-ht"></div>', { w: 340, cls: 'card gray hidden' }) +
      I(P + 'ca-src', 440, 140, '<div class="hd">「会議室の広さは何に基づいていますか？」</div><div class="' + P + 'txt">「設備リストは持っていません。60 は推定値です。」</div>', { w: 340, cls: 'card amber hidden' }) +
      I(P + 'ca-tier', 20, 214, '<div class="hd">重要度に合わせて確認する</div>' +
        TIERS.map(function (t) { return '<div class="' + P + 'tier ' + t[0] + '"><b>' + t[1] + '</b><span>' + t[2] + '</span></div>'; }).join(''),
        { w: 400, cls: 'card gray hidden' }) +
      I(P + 'ca-sum', 440, 240, '<b>4 つ中 2 つ</b>の主張が誤りでした。Dev は、誰かがプランを見る前に広い部屋を予約します。', { w: 340, cls: P + 'note hidden' }) +
      moral(P + 'ca-moral', '流暢さは正しさではない：数字、日付、事実、適合を確認する'),
    steps: [
      { line: caAt('# 答えを確認する'), say: 'Dev はアシスタントに、3 チーム合同の研修日のプランを頼みました。プランは<b>よく書けています</b>。でも、正しいでしょうか？', run: function (a) { caScene(a, 0); }, wait: 3200 },
      { line: caAt('流暢であることは、正しいこととは違う', '# 4 つの簡単なチェック'), say: '<b>流暢であることは、正しいこととは違います。</b>数字、日付、事実、適合の 4 つの簡単なチェックで、ほとんどの誤りが見つかります。', run: function (a) { caScene(a, 1); a.flash(P + 'ca-list'); }, wait: 3600 },
      { line: caAt('- 数字：計算をやり直す'), say: '<b>数字：</b>計算し直します。3 × 14 は 52 ではなく <b>42</b>。アシスタントは計算をよく間違えます。', run: function (a) { caScene(a, 2); a.flash(P + 'ca-c0'); }, wait: 3600 },
      { line: caAt('- 日付：カレンダーで確かめる'), say: '<b>日付：</b>カレンダーを見ると、2027 年 3 月 2 日は確かに火曜日です。チェックは主張を<b>裏付ける</b>こともあります。', run: function (a) { caScene(a, 3); a.flash(P + 'ca-c1'); }, wait: 3600 },
      { line: caAt('- 事実：本当の情報源と照らし合わせる'), say: '<b>事実：</b>設備リストでは、会議室 Asahi の定員は 60 人ではなく <b>40</b> 人。42 人には狭すぎます。', run: function (a) { caScene(a, 4); a.flash(P + 'ca-c2'); }, wait: 3800 },
      { line: caAt('- 適合：聞いたことに答えているか？'), say: '<b>適合：</b>Dev は昼食付きを頼み、プランにも含まれています。答えは依頼に合っています。', run: function (a) { caScene(a, 5); a.flash(P + 'ca-c3'); }, wait: 3200 },
      { line: caAt('# 根拠を聞く', '- 「これは何に基づいていますか？」推測には出典がない'), say: 'Dev は<b>会議室の広さが何に基づくのか</b>を尋ねます。答えは「推定」。設備リストは一度も渡されていなかったのです。', run: function (a) { caScene(a, 6); a.flash(P + 'ca-src'); }, wait: 3800 },
      { line: caAt('# 重要度に合わせて確認する', '- 低：社内のアイデアリスト。ざっと目を通す', '- 中：社内報告書。数字はすべて確認', '- 高：顧客・お金・法律。すべての主張を確認し、同僚にも見てもらう'), say: '<b>重要度</b>に合わせて確認します。アイデアリストはざっと、報告書は数字をすべて、顧客・お金・法律に関わるものはすべてを二重に確認します。', run: function (a) { caScene(a, 7); a.flash(P + 'ca-tier'); }, wait: 4000 },
      { line: caAt('# 4 つの簡単なチェック'), say: '結果：<b>4 つ中 2 つ</b>の主張が誤りでしたが、どちらも 5 分で見つかり、プランを出す前に直せました。', run: function (a) { caScene(a, 8); a.flash(P + 'ca-sum'); }, wait: 3600 },
      { say: '流暢さは正しさではありません。<b>数字、日付、事実、適合</b>を確認しましょう。', run: function (a) { caScene(a, 9); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-strengths-limits': {
      facts: [
        ['言語モデル', 'アシスタントの中核にあるエンジン。大量の文章で学習し、ありそうな次の言葉を予測する'],
        ['ハルシネーション', '流暢だが誤った答え。作られた数字、引用、名前、リンクなど'],
        ['学習データの期限', '組み込みの知識が止まる時点。それ以降の出来事は、ツールで取得しない限り知らない'],
        ['背景', '今の会話に含まれるすべて：依頼、貼り付けた文章、ファイル。あなたの状況はここからしか知りえない']
      ],
      pitfalls: [
        '今日の価格やルールを尋ね、最新の情報源で確認せずにその答えを使う。',
        '自信ありげな口調を、答えが正しい証拠だと受け取る。',
        '伝えていないのに、顧客やプロジェクト、チームのことを知っていると期待する。',
        '一度事実を間違えたからといって、最も時間を節約できる下書きにまで使わない。'
      ],
      uses: [
        'メール、報告書、議題、求人票の下書きを作り、人が手直しする。',
        '貼り付けた文章の要約、短縮、トーンの変更。',
        '会議の前に選択肢を出したり、なじみのない用語を説明してもらったりする。'
      ],
      interview: [
        { q: '仕事のどこで AI アシスタントを使い、どこで使いませんか？', a: '下書き、渡した文章の要約、言い換え、アイデア出しに使います。正確な事実、最新情報、顧客に関することの情報源としては、実際の資料で確認しない限り使いません。' },
        { q: 'なぜアシスタントは、間違った答えをあれほど自信ありげに出すのですか？', a: '最もそれらしく聞こえる文章を生成するからです。ありそうなことと正しいことは多くの場合一致しますが、いつもではありません。しかも口調はどちらでも同じように自信ありげです。' }
      ]
    },
    'ask-good-questions': {
      facts: [
        ['プロンプト', 'アシスタントに入力するもの。依頼に、背景や例を加えたもの'],
        ['5 つの要素', '目的、背景、読み手、形式、トーンと制約：どんな依頼にも使えるチェックリスト'],
        ['例', 'ほしいスタイルや形式の見本を貼るほうが、言葉で説明するよりわかりやすいことが多い'],
        ['逆質問', '先にアシスタントから質問してもらい、伝え忘れたことを見つける']
      ],
      pitfalls: [
        '一行だけの依頼で、読み手、長さ、目的をアシスタントに推測させる。',
        '自分しか知らない事実を伝え忘れる：名前、日付、経緯、すでに合意したこと。',
        '関係のない複数のことを 1 つの依頼でまとめて頼む。',
        '避けてほしいことを伝えない。たとえば日付を作らない、親しい顧客に堅すぎるトーンを使わない、など。'
      ],
      uses: [
        '顧客に合ったトーンが必要なリマインドやフォローアップのメール。',
        '会議の議題：目的、参加者、時間、必要な決定事項。',
        '新しいメンバー向けに、ちょうどよいレベルでテーマを説明するようアシスタントに頼む。'
      ],
      interview: [
        { q: 'AI アシスタントから役立つ出力を得るには？', a: '新しい同僚に頼むように伝えます。目的、アシスタントが知りえない背景、誰が読むか、形式、トーンと制約。迷ったら、先に質問してもらいます。' },
        { q: 'アシスタントがありきたりな答えを返しました。何を変えますか？', a: 'たいていはツールではなく依頼です。足りない背景、読み手、明確な形式を加え、多くの場合「良い例」も見せます。' }
      ]
    },
    'iterate-drafts': {
      facts: [
        ['反復', '何回かに分けて下書きを良くすること：見直し、フィードバックし、修正を頼む'],
        ['具体的なフィードバック', '何を削り、足し、変えるかを、語数の上限のような測れる目標とともに伝える'],
        ['チェックリスト', 'この文書にとっての「良い」を短く並べたもの。あなたもアシスタントもこれで確認できる'],
        ['新しく始める', '長いスレッドがぶれたとき、最良版とルールだけを持って始める新しい会話']
      ],
      pitfalls: [
        '整って見えるからといって、最初の下書きをそのまま採用する。',
        '「もっと良く」「もっとプロっぽく」など、目標のないあいまいなフィードバック。',
        '最後の手直しを手でやらずに、20 回もやり取りを繰り返す。',
        '新しく始めずに、長いスレッドの中で以前の誤りを引きずる。'
      ],
      uses: [
        '短く、最後に担当者と期限を書く必要がある週次の状況報告。',
        '長いメールを、わかりやすい 3 つの箇条書きにまとめ直す。',
        'ラフな会議メモを、2〜3 回のやり取りで整った要約にする。'
      ],
      interview: [
        { q: 'アシスタントの最初の下書きが不十分です。どうしますか？', a: '短いチェックリストと比べ、具体的なフィードバックをします。何を削り、足し、変えるかを、目標つきで。リストで確認するようアシスタントにも頼み、残りの手直しが手のほうが速くなったらやめます。' },
        { q: '新しい会話を始めるのはどんなときですか？', a: '長いスレッドがぶれたり、以前の誤りを繰り返したり、版が混ざったりしたときです。最良版とチェックリストを持って新しく始めます。' }
      ]
    },
    'check-answers': {
      facts: [
        ['4 つの簡単なチェック', '数字（計算し直す）、日付（カレンダー）、事実（本当の情報源）、適合（依頼に答えているか）'],
        ['根拠を聞く', '「これは何に基づいていますか？」で、事実と推定・推測を見分ける'],
        ['リスクに応じた確認', '低リスク：ざっと見る。社内報告：数字を確認。顧客・お金・法律：すべて確認し、もう 1 人に読んでもらう'],
        ['裏付け', '誤りが見つからなかった確認にも価値がある。その主張に責任を持てるようになる']
      ],
      pitfalls: [
        'おかしく見える部分だけを確認する。最も危ない誤りは、正しそうに見える。',
        '本当の情報源で確認せずに、アシスタントに「本当に？」と聞く。',
        'アシスタントが見たこともない社内の事実（部屋、価格、名前）を、知っているものとして扱う。',
        'アイデア出しにも顧客への提案書にも、同じ手間をかける。'
      ],
      uses: [
        'イベントや出張の計画：人数、日付、部屋の広さ、予算。',
        '合計やパーセントを含む報告書やスライド。',
        '顧客に送る答えや、お金に関わる判断に使う答えすべて。'
      ],
      interview: [
        { q: 'アシスタントの答えを使う前に、どう確認しますか？', a: '数字、日付、事実、適合です。計算をやり直し、日付はカレンダーで確かめ、事実は本当の情報源と照らし合わせ、聞いたことに答えているかを確認します。どこまで深く見るかは重要度で決めます。' },
        { q: 'アシスタントに「本当に？」と聞くのは、良い確認ですか？', a: 'いいえ。新しい根拠がなくても同意したり答えを変えたりすることがあります。本当の確認は、会話の外にあるものを使います。電卓、カレンダー、元の文書、同僚などです。' }
      ]
    }
  });
})();
