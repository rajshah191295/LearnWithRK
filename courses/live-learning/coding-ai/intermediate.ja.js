/* AI Coding Assistants track — intermediate lessons: the coding agent loop, project instruction files,
 * refactoring safely, debugging with AI.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (a check throws if they drift), and every
 * step sets its end state explicitly so fast-forward (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css (every class and element id prefixed ca2-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var money = function (v) { return v.toFixed(2); };
  var wire = function (id, x1, y1, x2, y2, cls) {
    return '<path id="' + id + '" class="wire ca2-w ' + (cls || '') + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1" marker-end="url(#m-arrow)"/>';
  };
  var path = function (id, d, cls) {
    return '<path id="' + id + '" class="wire ca2-w ' + (cls || '') + '" d="' + d + '" pathLength="1" marker-end="url(#m-arrow)"/>';
  };
  var box = function (id, x, y, w, h, html, t) { return I(id, x, y, html, { w: w, h: h, cls: 'ca2-box ' + (t || 'gray') + ' hidden' }); };
  /* a row inside a card: left text, right mark (id + 'm') */
  var row = function (id, left, right, t, extra) {
    return '<div class="ca2-r ' + (t || 'gray') + ' ' + (extra || '') + '" id="' + id + '"><span>' + left + '</span><b id="' + id + 'm">' + (right || '') + '</b></div>';
  };
  var mark = function (a, id, ok) { tone(a, id, ok ? 'green' : 'red'); a.text(id + 'm', ok ? '✓' : '✗'); };

  var S = [];

  /* ======================= 1. The coding agent loop ======================= */
  var AL_FILES = ['cart.py', 'test_cart.py', 'api.py', 'README.md'], AL_READ = [0, 1];
  var AL_TESTS = ['no_discount', 'over_100', 'exactly_100', 'empty_cart'];
  var AL_CASE = [[60, 60], [150, 135], [100, 90], [0, 0]];          /* [subtotal, expected total] */
  /* op 0: "t > 100" (first try) · op 1: "t >= 100" (the fix) */
  var alTotal = function (sub, op) { var hit = op === 1 ? sub >= 100 : sub > 100; return hit ? Math.round(sub * 90) / 100 : sub; };
  var AL_RES = [0, 1].map(function (op) { return AL_CASE.map(function (c) { return alTotal(c[0], op) === c[1]; }); });
  var alPass = function (r) { return r.filter(Boolean).length; };
  var AL_FAIL = AL_RES[0].indexOf(false), AL_GOT = alTotal(AL_CASE[AL_FAIL][0], 0), AL_MAX = 4;
  if (alPass(AL_RES[0]) !== 3 || alPass(AL_RES[1]) !== 4 || AL_FAIL !== 2 || AL_GOT !== 100 || AL_READ.length !== 2) throw new Error('coding-agent-loop: data');
  var AL_ST = ['1 · ファイルを読む', '2 · 計画', '3 · 編集（diff）', '4 · テスト実行', '5 · エラーを読む'];
  var AL_Y = function (k) { return 58 + 52 * k; };
  var alSt = ids('ca2-al-s', AL_ST.length), alT = ids('ca2-al-t', AL_TESTS.length), alF = ids('ca2-al-f', AL_FILES.length);
  var alStage = function (a, k) {
    a.rm(alSt, 'glow');
    alSt.forEach(function (id, i) { tone(a, id, i === k ? 'purple' : 'gray'); });
    if (k >= 0) a.add('ca2-al-s' + k, 'glow');
  };
  var alRound = function (a, n) { a.text('ca2-al-n', 'ラウンド <b>' + n + '</b> / ' + AL_MAX); };
  /* r: index into AL_RES, or -1 for "not run yet" */
  var alTests = function (a, r) {
    AL_TESTS.forEach(function (_, i) {
      var id = 'ca2-al-t' + i;
      if (r < 0) { tone(a, id, 'gray'); a.text(id + 'm', '–'); } else mark(a, id, AL_RES[r][i]);
    });
    a.text('ca2-al-th', r < 0 ? 'テスト' : 'テスト · ' + alPass(AL_RES[r]) + ' / ' + AL_TESTS.length + ' 合格');
  };
  var alOp = function (op) { return op === 1 ? '&gt;=' : '&gt;'; };

  S.push({
    level: 'mid', id: 'coding-agent-loop', title: 'コーディングエージェントのループ', pillar: 'エージェント', file: 'agent_loop.py',
    tag: 'コーディングエージェントはループで動きます。コードを<b>読み</b>、<b>計画し</b>、<b>編集し</b>、<b>テストを実行し</b>、エラーを読んで<b>修正</b>します。完了を決めるのはモデルではなく、テストです。',
    code: [
      'def llm(prompt): ...              # stand-in model',
      'FILES = {"cart.py": "...", "test_cart.py": "...",',
      '         "api.py": "...", "README.md": "..."}',
      '',
      'def coding_agent(task, max_rounds=4):',
      '    ctx = [task]',
      '    for name in llm(f"Files needed for: {task}?"):',
      '        ctx.append(FILES[name])          # 1. read',
      '    plan = llm(f"Plan small steps: {ctx}")  # 2. plan',
      '    for n in range(max_rounds):',
      '        diff = llm(f"Write a diff: {plan}\\n{ctx}")',
      '        apply(diff)                      # 3. edit',
      '        results = run_tests()            # 4. run tests',
      '        if all(r.ok for r in results):',
      '            return "done", n + 1',
      '        errors = [r.msg for r in results if not r.ok]',
      '        ctx.append(errors)               # 5. read errors',
      '    return "stuck: ask a human", max_rounds',
      '',
      'task = "10% off orders of 100 or more"',
      'print(coding_agent(task))   # (\'done\', 2)'
    ].join('\n'),
    html: svg(
      range(AL_ST.length - 1).map(function (k) { return wire('ca2-al-w' + k, 115, AL_Y(k) + 34, 115, AL_Y(k + 1), 'purple'); }).join('') +
      path('ca2-al-loop', 'M200,' + (AL_Y(4) + 17) + ' L224,' + (AL_Y(4) + 17) + ' L224,' + (AL_Y(2) + 17) + ' L204,' + (AL_Y(2) + 17), 'amber')
    ) +
      I('ca2-al-task', 30, 12, 'タスク: <b>10% off orders of 100 or more</b>', { cls: 'chip amber hidden' }) +
      AL_ST.map(function (t, k) { return box('ca2-al-s' + k, 30, AL_Y(k), 170, 34, t, 'gray'); }).join('') +
      I('ca2-al-lp', 228, AL_Y(3) + 10, 'ループ', { cls: 'ca2-tiny amber hidden' }) +
      I('ca2-al-n', 30, 312, 'ラウンド <b>0</b> / ' + AL_MAX, { w: 170, cls: 'ca2-cnt purple hidden' }) +
      I('ca2-al-files', 262, 52, '<div class="hd">リポジトリ · <span id="ca2-al-fh">4 ファイル</span></div>' +
        AL_FILES.map(function (f, i) { return row('ca2-al-f' + i, f, '', 'gray'); }).join(''), { w: 190, cls: 'card blue hidden' }) +
      I('ca2-al-plan', 470, 52, '<div class="hd">計画</div>' +
        row('ca2-al-p0', '1. cart.py の total() を探す', '', 'purple') +
        row('ca2-al-p1', '2. 10% のルールを追加', '', 'purple') +
        row('ca2-al-p2', '3. test_cart.py を実行', '', 'purple'), { w: 300, cls: 'card purple hidden' }) +
      I('ca2-al-safe', 470, 52, '<div class="hd">max_rounds = ' + AL_MAX + '</div>' +
        '<div class="ca2-txt"> ' + AL_MAX + ' ラウンド後もまだ赤？ <b>停止</b>し、エラーを添えて人に戻します。テストを削除したり弱めたりして緑にさせることは、決して許してはいけません。</div>',
        { w: 300, cls: 'card amber hidden' }) +
      I('ca2-al-diff', 262, 196, '<div class="hd">diff · cart.py</div>' +
        '<div class="ca2-dl ca2-ctx">def total(items):</div>' +
        '<div class="ca2-dl ca2-ctx">    t = sum(items)</div>' +
        '<div class="ca2-dl ca2-add">    if t <b id="ca2-al-op">&gt;</b> 100:</div>' +
        '<div class="ca2-dl ca2-add">        t = t * 0.9</div>' +
        '<div class="ca2-dl ca2-ctx">    return t</div>', { w: 300, cls: 'card green hidden' }) +
      I('ca2-al-tests', 580, 196, '<div class="hd" id="ca2-al-th">テスト</div>' +
        AL_TESTS.map(function (t, i) { return row('ca2-al-t' + i, t, '–', 'gray'); }).join(''), { w: 190, cls: 'card gray hidden' }) +
      I('ca2-al-err', 262, 344, '–', { w: 508, cls: 'ca2-note red hidden' }) +
      moral('ca2-al-moral', '読む → 計画 → 編集 → テスト → 修正：完了を決めるのはテスト'),
    steps: [
      { line: [4, 5, 19], say: 'ShopCo がコーディングエージェントに小さな機能を頼みます。エージェントはコードを一度書いて終わりではありません。5 つの動きの<b>ループ</b>で作業します。', run: function (a) {
        a.show('ca2-al-task ca2-al-n'); a.show(alSt);
        range(AL_ST.length - 1).forEach(function (k) { a.draw('ca2-al-w' + k); });
        alStage(a, -1); alRound(a, 0);
      }, wait: 2800 },
      { line: [6, 7], say: 'まず<b>読みます</b>。どのファイルが重要かを判断し、それだけを読みます。<b>' + AL_READ.length + '</b> / ' + AL_FILES.length + ' ファイルがコンテキストに入ります。', run: function (a) {
        alStage(a, 0);
        a.show('ca2-al-files');
        AL_FILES.forEach(function (_, i) {
          var on = AL_READ.indexOf(i) !== -1;
          tone(a, 'ca2-al-f' + i, on ? 'blue' : 'gray'); a.text('ca2-al-f' + i + 'm', on ? '読込' : '');
          if (on) a.rm('ca2-al-f' + i, 'dim'); else a.add('ca2-al-f' + i, 'dim');
        });
        a.text('ca2-al-fh', AL_READ.length + ' / ' + AL_FILES.length + ' 読み込み済み');
      }, wait: 2800 },
      { line: [8], say: '<b>計画</b>：いくつかの小さな手順を立てます。作業をどう確認するか（テストの実行）も含めます。', run: function (a) {
        alStage(a, 1);
        a.show('ca2-al-plan');
      }, wait: 2600 },
      { line: [9, 10, 11], say: '<b>編集</b>：ラウンド 1。cart.py に小さな diff を書きます。合計が 100 を超えたら 10% 引き、という内容です。', run: function (a) {
        alStage(a, 2); alRound(a, 1);
        a.show('ca2-al-diff ca2-al-tests'); a.text('ca2-al-op', alOp(0));
        alTests(a, -1);
      }, wait: 2800 },
      { line: [12], say: '<b>テストを実行</b>: ' + alPass(AL_RES[0]) + ' / ' + AL_TESTS.length + ' が合格。<b>' + AL_TESTS[AL_FAIL] + '</b> が失敗します。', run: function (a) {
        alStage(a, 3);
        alTests(a, 0); tone(a, 'ca2-al-tests', 'red');
        a.flash('ca2-al-t' + AL_FAIL);
      }, wait: 2800 },
      { line: [13, 15, 16], say: '<b>エラーを読みます</b>。ちょうど 100 の注文に割引が付きませんでした。タスクは「100 以上」なのに、コードは <b>&gt;</b> になっています。エラーはコンテキストに戻され、ループがもう一周します。', run: function (a) {
        alStage(a, 4);
        a.show('ca2-al-err'); tone(a, 'ca2-al-err', 'red');
        a.text('ca2-al-err', '✗ <code>test_' + AL_TESTS[AL_FAIL] + '</code>：期待値 <b>' + AL_CASE[AL_FAIL][1].toFixed(1) + '</b>, got <b>' + AL_GOT + '</b>');
        a.draw('ca2-al-loop'); a.show('ca2-al-lp');
      }, wait: 3400 },
      { line: [9, 10, 11], say: '<b>修正</b>：ラウンド 2。<b>&gt;</b> を <b>&gt;=</b> に、1 文字だけ変えます。書き直しではなく、的を絞った小さな diff です。', run: function (a) {
        a.draw('ca2-al-loop'); a.show('ca2-al-lp');
        alStage(a, 2); alRound(a, 2);
        a.set('ca2-al-op', alOp(1));
        alTests(a, -1); tone(a, 'ca2-al-tests', 'gray');
      }, wait: 2800 },
      { line: [12, 13, 14], say: 'もう一度テストを実行：<b>' + alPass(AL_RES[1]) + ' / ' + AL_TESTS.length + '</b> が合格。最大 ' + AL_MAX + 'ラウンドのうちラウンド 2 で完了です。ループを終わらせるのは、モデルの自信ではなく緑のテストです。', run: function (a) {
        alStage(a, 3);
        alTests(a, 1); tone(a, 'ca2-al-tests', 'green');
        tone(a, 'ca2-al-err', 'green');
        a.text('ca2-al-err', '✓ <b>' + AL_TESTS.length + '</b> 件すべてのテストがラウンド <b>2</b> で合格 → <code>("done", 2)</code>');
      }, wait: 3200 },
      { line: [9, 17], say: 'ループには上限が必要です。<b>' + AL_MAX + '</b> ラウンドを過ぎてもテストが赤のままなら、エージェントは止まり、エラーを添えてあなたに戻します。', run: function (a) {
        alStage(a, -1);
        a.hide('ca2-al-plan'); a.show('ca2-al-safe');
      }, wait: 3400 },
      { line: [4, 12, 13], say: '小さな手順、本物のフィードバック、明確なゴール。', run: function (a) {
        a.show('ca2-al-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Project instruction files ======================= */
  var PI_TREE = [['PROJECT_RULES.md', 0], ['cart.py', 0], ['payments/', 0], ['PROJECT_RULES.md', 1], ['refund.py', 1], ['gateway.py', 1]];
  var PI_TARGET = 4, PI_FILE = [0, 3];                                    /* tree rows of the root / payments rule files */
  var PI_RULES = [['make test', 0], ['金額は Decimal', 0], ['print ではなく log.info', 0], ['テストでは FakeGateway', 1]];
  var PI_WHERE = ['ルート', 'payments/'];
  /* what the agent wrote, with and without the matching rule; src = which rule file teaches it */
  var PI_CHK = [
    { bad: 'pytest -x', good: 'make test', src: 0 },
    { bad: 'float(amount)', good: 'Decimal(amount)', src: 0 },
    { bad: 'print(fee)', good: 'log.info(fee)', src: 0 },
    { bad: '本物の API 呼び出し', good: 'FakeGateway()', src: 1 }
  ];
  var piOk = function (levels) { return PI_CHK.filter(function (c) { return c.src < levels; }).length; };
  var PI_SEG = [['system', 600, 'gray'], ['rules', 300, 'blue'], ['rules', 150, 'blue'], ['files', 3200, 'purple'], ['task', 50, 'amber']];
  var PI_BUDGET = 8000, PI_W = 740, PI_BIG = 5000;
  var piTok = function (levels) { return PI_SEG.map(function (s, k) { return (k === 1 && levels < 1) || (k === 2 && levels < 2) ? 0 : s[1]; }); };
  var PI_FREE = PI_BUDGET - PI_SEG[0][1] - PI_BIG - PI_SEG[2][1] - PI_SEG[4][1];
  var PI_BLOAT = [PI_SEG[0][1], PI_BIG, PI_SEG[2][1], PI_FREE, PI_SEG[4][1]];
  if (sum(piTok(0)) !== 3850 || sum(piTok(1)) !== 4150 || sum(piTok(2)) !== 4300 || PI_FREE !== 2200 || sum(PI_BLOAT) !== PI_BUDGET ||
    piOk(0) !== 0 || piOk(1) !== 3 || piOk(2) !== 4) throw new Error('project-instructions: data');
  var piSegs = ids('ca2-pi-s', PI_SEG.length), piR = ids('ca2-pi-r', PI_RULES.length);
  /* context bar: tok = token count per segment; cut = files did not fit */
  var piBar = function (a, tok, cut) {
    tok.forEach(function (t, k) {
      var id = 'ca2-pi-s' + k;
      a.css(id, 'width', (PI_W * t / PI_BUDGET).toFixed(1) + 'px');
      if (t) a.rm(id, 'ca2-zero'); else a.add(id, 'ca2-zero');
      tone(a, id, k === 3 && cut ? 'red' : PI_SEG[k][2]);
    });
    a.text('ca2-pi-s1', tok[1] >= 1000 ? 'ルール ' + num(tok[1]) : '');
    a.text('ca2-pi-s3', cut ? 'ファイルがはみ出た！' : 'ファイル ' + num(tok[3]));
    a.text('ca2-pi-leg', 'システム <b>' + num(tok[0]) + '</b> · ルール <b>' + num(tok[1] + tok[2]) + '</b> · ファイル <b>' +
      num(cut ? PI_SEG[3][1] : tok[3]) + '</b>' + (cut ? ' （収まるのは <b>' + num(tok[3]) + '</b> のみ）' : '') + ' · タスク <b>' + num(tok[4]) + '</b>');
    a.text('ca2-pi-used', '使用 <b>' + num(sum(tok)) + '</b> / ' + num(PI_BUDGET));
    tone(a, 'ca2-pi-used', cut ? 'red' : 'purple');
  };
  /* what the agent wrote with `levels` rule files loaded */
  var piOut = function (a, levels) {
    PI_CHK.forEach(function (c, i) {
      var ok = c.src < levels;
      a.text('ca2-pi-o' + i, '<span>' + (ok ? c.good : c.bad) + '</span><b id="ca2-pi-o' + i + 'm"></b>');
      mark(a, 'ca2-pi-o' + i, ok);
    });
    a.text('ca2-pi-oh', 'エージェントの変更 · <b>' + piOk(levels) + '</b> / ' + PI_CHK.length);
    tone(a, 'ca2-pi-out', piOk(levels) === PI_CHK.length ? 'green' : 'red');
  };
  var piRules = function (a, levels) {
    PI_RULES.forEach(function (r, i) { if (r[1] < levels) a.show('ca2-pi-r' + i); else a.hide('ca2-pi-r' + i); });
    PI_FILE.forEach(function (f, k) { tone(a, 'ca2-pi-f' + f, k < levels ? 'blue' : 'gray'); a.text('ca2-pi-f' + f + 'm', k < levels ? '✓' : ''); });
  };

  S.push({
    level: 'mid', id: 'project-instructions', title: 'プロジェクト指示ファイルとコンテキスト', pillar: '文脈', file: 'project_rules.py',
    tag: 'リポジトリに置く<b>プロジェクト指示ファイル</b>は、エージェントが推測できないこと（コマンド、規約、触れてはいけない領域）を伝えます。<b>毎回</b>のセッションで読み込まれるので、短く保ちましょう。',
    code: [
      'def llm(prompt): ...              # stand-in model',
      '# PROJECT_RULES.md at the repo root',
      'ROOT = """- Run tests with: make test',
      '- Money is Decimal, never float',
      '- Log with log.info, never print"""',
      '# payments/PROJECT_RULES.md, closer to the code',
      'PAY = "- Tests use FakeGateway, never the real API"',
      'RULES = {"": ROOT, "payments": PAY}',
      '',
      'def load_rules(path):          # root first, then closer',
      '    folders = [""] + path.split("/")[:-1]',
      '    return [RULES[f] for f in folders if f in RULES]',
      '',
      'def build_context(task, path, budget=8000):',
      '    ctx = [SYSTEM] + load_rules(path)  # every session',
      '    ctx += relevant_files(task, path)',
      '    ctx.append(task)',
      '    if tokens(ctx) > budget:',
      '        raise ValueError("context too big: trim it")',
      '    return ctx',
      '',
      'task = "Add a 2% refund fee"',
      'reply = llm(build_context(task, "payments/refund.py"))'
    ].join('\n'),
    html:
      I('ca2-pi-task', 30, 12, 'タスク: <b id="ca2-pi-tv">Add a 2% refund fee</b> · payments/refund.py', { cls: 'chip amber hidden' }) +
      I('ca2-pi-tree', 30, 46, '<div class="hd">リポジトリ</div>' +
        PI_TREE.map(function (t, i) {
          return row('ca2-pi-f' + i, t[0], '', i === PI_TARGET ? 'amber' : 'gray', t[1] ? 'ca2-in' : '');
        }).join(''), { w: 208, cls: 'card blue hidden' }) +
      I('ca2-pi-rules', 252, 46, '<div class="hd">コンテキスト内のルール</div>' +
        '<div class="ca2-r gray" id="ca2-pi-none"><span>（まだなし）</span></div>' +
        PI_RULES.map(function (r, i) {
          return '<div class="ca2-r blue hidden" id="ca2-pi-r' + i + '"><span>' + r[0] + '</span><small>' + PI_WHERE[r[1]] + '</small></div>';
        }).join(''), { w: 270, cls: 'card blue hidden' }) +
      I('ca2-pi-out', 538, 46, '<div class="hd" id="ca2-pi-oh">エージェントの変更</div>' +
        PI_CHK.map(function (c, i) { return row('ca2-pi-o' + i, c.bad, '', 'gray'); }).join(''), { w: 232, cls: 'card red hidden' }) +
      I('ca2-pi-bl', 30, 252, 'コンテキストウィンドウ · 予算 <b>' + num(PI_BUDGET) + '</b> トークン', { cls: 'label hidden' }) +
      I('ca2-pi-used', 570, 252, '使用 <b>0</b> / ' + num(PI_BUDGET), { w: 200, cls: 'ca2-cnt purple hidden', style: 'text-align:right' }) +
      I('ca2-pi-bar', 30, 272, PI_SEG.map(function (s, k) { return '<div class="ca2-seg ' + s[2] + ' ca2-zero" id="ca2-pi-s' + k + '"></div>'; }).join(''),
        { w: PI_W, h: 30, cls: 'ca2-cbar hidden' }) +
      I('ca2-pi-leg', 30, 308, '–', { w: PI_W, cls: 'ca2-cnt hidden' }) +
      I('ca2-pi-note', 30, 336, '–', { w: PI_W, cls: 'ca2-note blue hidden' }) +
      moral('ca2-pi-moral', 'エージェントが推測できないことを書き留め、短く保つ'),
    steps: [
      { line: [21, 22], say: 'ShopCo が返金手数料を依頼します。エージェントは動くコードを書きますが、チームの習慣を <b>' + PI_CHK.length + '</b> つ破ります。間違ったテストコマンド、float の金額、print、そしてテスト内での本物の決済呼び出しです。', run: function (a) {
        a.show('ca2-pi-task ca2-pi-tree ca2-pi-out');
        piRules(a, 0); piOut(a, 0);
      }, wait: 3200 },
      { line: [13, 15, 16], say: 'なぜでしょう？モデルが知っているのは<b>コンテキスト</b>の中身だけです。システムテキスト、読んだファイル、タスクです。チームの習慣はそこに入っていません。', run: function (a) {
        a.show('ca2-pi-bl ca2-pi-used ca2-pi-bar ca2-pi-leg');
        piBar(a, piTok(0), false);
      }, wait: 3200 },
      { line: [1, 2, 3, 4, 14], say: 'そこで、リポジトリのルートにある<b>プロジェクト指示ファイル</b>に一度書き留めます。再実行すると <b>' + piOk(1) + ' / ' + PI_CHK.length + '</b> の習慣が守られました。コストはわずか <b>' + PI_SEG[1][1] + '</b> トークンです。', run: function (a) {
        a.show('ca2-pi-rules'); a.hide('ca2-pi-none');
        piRules(a, 1); piOut(a, 1);
        piBar(a, piTok(1), false);
      }, wait: 3400 },
      { line: [5, 6, 7, 9, 10, 11], say: '<b>コードに近い</b>ルールファイルは、ローカルなルールを追加します。payments/ で作業するとき、エージェントはまずルートのファイル、次に payments/ のファイルを読み込みます。これで <b>' + piOk(2) + ' / ' + PI_CHK.length + '</b>.', run: function (a) {
        a.hide('ca2-pi-none');
        piRules(a, 2); piOut(a, 2);
        piBar(a, piTok(2), false);
      }, wait: 3400 },
      { line: [14], say: 'ルールは一度書くだけです。新しいセッションのたびに再び読み込まれるので、チャットで「make test を使って」と繰り返す必要はなくなります。コスト：<b>' + num(PI_SEG[1][1] + PI_SEG[2][1]) + '</b> / ' + num(PI_BUDGET) + ' トークンが毎回かかります。', run: function (a) {
        a.set('ca2-pi-tv', 'Fix refund rounding');
        piRules(a, 2); piOut(a, 2);
        a.show('ca2-pi-note'); tone(a, 'ca2-pi-note', 'blue');
        a.text('ca2-pi-note', '新しいセッション、新しいタスク：同じ <b>' + PI_RULES.length + '</b> つのルールが自動で付いてきます。誰も貼り付ける必要はありませんでした。');
      }, wait: 3400 },
      { line: [17, 18], say: 'しかし、ルールのトークンはリクエストのたびに支払われます。誰かがチームの wiki をまるごと貼り付けました：<b>' + num(PI_BIG) + '</b> トークン。コードファイルには ' + num(PI_SEG[3][1]) + ' が必要ですが、<b>' + num(PI_FREE) + '</b> しか入りません。', run: function (a) {
        a.text('ca2-pi-tv', 'Fix refund rounding');
        piBar(a, PI_BLOAT, true);
        tone(a, 'ca2-pi-note', 'red');
        a.text('ca2-pi-note', '✗ 巨大なルールファイルは、エージェントが本当に読む必要のあるコードを押し出してしまいます。<code>build_context</code> は拒否します。削りましょう。');
      }, wait: 3600 },
      { line: [1, 2, 3, 4, 6], say: '削って元に戻します。良いルールファイルは短く具体的で、それがないとエージェントが間違えることだけを書きます。同じことでエージェントを 2 回訂正したら、1 行追加しましょう。', run: function (a) {
        piBar(a, piTok(2), false);
        tone(a, 'ca2-pi-note', 'green');
        a.text('ca2-pi-note', '✓ 入れるもの：ビルドとテストのコマンド · 規約 · 触れてはいけないフォルダー。<b>入れないもの：</b>シークレット、長いドキュメント（リンクにする）、コードを見ればわかること。');
      }, wait: 3800 },
      { line: [9, 10, 11, 14], say: 'ルールはリポジトリの一部です。プルリクエストでレビューされ、コードと一緒にバージョン管理され、チーム全体で共有されます。', run: function (a) {
        tone(a, 'ca2-pi-note', 'green');
        a.flash('ca2-pi-rules');
      }, wait: 3000 },
      { line: [14], say: 'エージェントはコードを読めても、あなたの心は読めません。残りは書き留めましょう。', run: function (a) {
        a.show('ca2-pi-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Refactoring safely ======================= */
  var RF_ORD = [20, 45, 99, 100, 150, 0];                       /* sample order subtotals */
  /* variants of price(): free = free-shipping threshold, gt = discount uses ">" instead of ">=" */
  var RF_V = { orig: { free: 50, gt: false }, big: { free: 40, gt: true }, bad2: { free: 50, gt: true } };
  var rfPrice = function (sub, v) {
    var ship = sub < v.free ? 5 : 0;
    var hit = v.gt ? sub > 100 : sub >= 100;
    return Math.round((sub + ship - (hit ? sub * 0.1 : 0)) * 100) / 100;
  };
  var RF_GOLD = RF_ORD.map(function (o) { return rfPrice(o, RF_V.orig); });
  var rfOk = function (v) { return RF_ORD.map(function (o, i) { return rfPrice(o, v) === RF_GOLD[i]; }); };
  var rfN = function (v) { return rfOk(v).filter(Boolean).length; };
  var RF_BIG = 140;
  /* each step: tries of [diff lines, variant]; the last try is the one committed */
  var RF_STEPS = [
    { n: 'extract shipping()', tries: [[18, 'orig']] },
    { n: 'extract discount()', tries: [[12, 'bad2'], [11, 'orig']] },
    { n: 'rename t → subtotal', tries: [[9, 'orig']] }
  ];
  var RF_KEPT = sum(RF_STEPS.map(function (s) { return s.tries[s.tries.length - 1][0]; }));
  if (RF_GOLD.join() !== '25,50,99,90,135,5' || rfN(RF_V.big) !== 4 || rfN(RF_V.bad2) !== 5 || rfN(RF_V.orig) !== 6 ||
    RF_KEPT !== 38) throw new Error('refactoring-with-ai: data');
  var RF_ALL = RF_ORD.length;
  var rfG = ids('ca2-rf-g', RF_ALL), rfS = ids('ca2-rf-s', RF_STEPS.length);
  /* golden cells: v = variant key or null (values only) */
  var rfGold = function (a, v) {
    var ok = v ? rfOk(RF_V[v]) : null;
    RF_ORD.forEach(function (o, i) {
      var id = 'ca2-rf-g' + i;
      a.text(id + 'v', money(RF_GOLD[i]));
      if (!ok) { tone(a, id, 'blue'); a.text(id + 'm', ''); return; }
      tone(a, id, ok[i] ? 'green' : 'red');
      a.text(id + 'm', ok[i] ? '✓' : '✗ ' + money(rfPrice(o, RF_V[v])));
    });
  };
  /* small-step row i: try t of step i, state: 0 pending · 1 tried */
  var rfRow = function (a, i, t) {
    var id = 'ca2-rf-s' + i;
    if (t < 0) {
      tone(a, id, 'gray'); a.css(id + 'b', 'width', '0%'); a.text(id + 'v', '–'); a.text(id + 'g', '–'); a.text(id + 'm', '');
      return;
    }
    var tr = RF_STEPS[i].tries[t], n = rfN(RF_V[tr[1]]), ok = n === RF_ALL;
    tone(a, id, ok ? 'green' : 'red');
    a.css(id + 'b', 'width', pct(tr[0] / RF_BIG));
    a.text(id + 'v', tr[0] + ' 行');
    a.text(id + 'g', n + '/' + RF_ALL);
    a.text(id + 'm', ok ? '✓' : '↺');
  };
  var rfKept = function (a, k) {
    var lines = sum(RF_STEPS.slice(0, k).map(function (s) { return s.tries[s.tries.length - 1][0]; }));
    a.text('ca2-rf-cnt', 'コミット: <b>' + k + '</b> · レビューする行: <b>' + lines + '</b> · ゴールデンは常に <b>' + RF_ALL + '/' + RF_ALL + '</b>');
  };

  S.push({
    level: 'mid', id: 'refactoring-with-ai', title: 'AI で安全にリファクタリング', pillar: 'リファクタリング', file: 'refactor.py',
    tag: 'リファクタリングはコードの<b>形</b>を変えますが、<b>振る舞い</b>は決して変えません。まずテストで今の振る舞いを固定し、それから AI に、確認済みの小さな変更を 1 つずつさせます。',
    code: [
      'def llm(prompt): ...              # stand-in model',
      'ORDERS = [20, 45, 99, 100, 150, 0]   # sample subtotals',
      '# 1. pin today\'s behaviour BEFORE changing anything',
      'GOLDEN = {o: price(o) for o in ORDERS}',
      '',
      'def same(fn):                     # how many still match?',
      '    return sum(fn(o) == GOLDEN[o] for o in ORDERS)',
      '',
      'def big_bang(code):               # one huge rewrite',
      '    return llm(f"Rewrite this cleanly:\\n{code}")',
      '',
      'STEPS = ["extract shipping()", "extract discount()",',
      '         "rename t -> subtotal"]',
      '',
      'def refactor(code):',
      '    for step in STEPS:',
      '        new = llm(f"Only {step}. Keep behaviour.\\n{code}")',
      '        if same(load(new)) < len(ORDERS):     # revert',
      '            new = llm(f"Tests failed. Redo only {step}.")',
      '        if same(load(new)) == len(ORDERS):',
      '            code = new',
      '            commit(step)          # small, reviewable diff',
      '    return code'
    ].join('\n'),
    html:
      I('ca2-rf-goal', 30, 10, '目標：80 行の <b>price()</b> を整理 · 結果は同じ', { cls: 'chip amber hidden' }) +
      I('ca2-rf-gold', 30, 46, '<div class="hd">ゴールデンケース · price(subtotal)</div><div class="ca2-gr">' +
        RF_ORD.map(function (o, i) {
          return '<div class="ca2-gc gray" id="ca2-rf-g' + i + '"><small>小計 ' + o + '</small><b id="ca2-rf-g' + i + 'v">?</b><i id="ca2-rf-g' + i + 'm"></i></div>';
        }).join('') + '</div>', { w: 740, cls: 'card blue hidden' }) +
      I('ca2-rf-ra', 30, 160, '<span class="region-l">一括</span>', { w: 230, h: 200, cls: 'region hidden' }) +
      I('ca2-rf-rb', 276, 160, '<span class="region-l">小さなステップ</span>', { w: 494, h: 200, cls: 'region hidden' }) +
      box('ca2-rf-bb', 44, 192, 202, 42, '<span>一括書き直し<small>「きれいに書き直して」</small></span>', 'gray') +
      I('ca2-rf-bd', 44, 246, '<span class="ca2-bl">diff</span><span class="ca2-bar"><i id="ca2-rf-bdb"></i></span><b class="ca2-bv" id="ca2-rf-bdv">–</b>',
        { w: 202, h: 28, cls: 'ca2-prow amber hidden' }) +
      I('ca2-rf-bg', 44, 286, 'ゴールデン: <b id="ca2-rf-bgv">–</b>', { w: 202, cls: 'ca2-cnt red hidden' }) +
      I('ca2-rf-bq', 44, 310, 'どの行が壊したのか？', { w: 202, cls: 'ca2-cnt hidden' }) +
      RF_STEPS.map(function (s, i) {
        return I('ca2-rf-s' + i, 290, 192 + 46 * i, '<b class="ca2-sn">' + (i + 1) + '</b><span class="ca2-dt">' + s.n + '</span>' +
          '<span class="ca2-bar"><i id="ca2-rf-s' + i + 'b"></i></span><b class="ca2-sc" id="ca2-rf-s' + i + 'v">–</b>' +
          '<b class="ca2-sg" id="ca2-rf-s' + i + 'g">–</b><b class="ca2-mk" id="ca2-rf-s' + i + 'm"></b>', { w: 466, h: 38, cls: 'ca2-row gray hidden' });
      }).join('') +
      I('ca2-rf-cnt', 290, 334, '–', { w: 466, cls: 'ca2-cnt green hidden' }) +
      moral('ca2-rf-moral', 'まず振る舞いを固定し、テスト済みの小さな手順で形を変える'),
    steps: [
      { line: [1], say: 'ShopCo の <b>price()</b> は、絡み合った 80 行です。目標は、<b>まったく</b>同じ価格を返す、よりきれいなコードです。', run: function (a) {
        a.show('ca2-rf-goal ca2-rf-gold');
        RF_ORD.forEach(function (_, i) { tone(a, 'ca2-rf-g' + i, 'gray'); a.text('ca2-rf-g' + i + 'v', '?'); a.text('ca2-rf-g' + i + 'm', ''); });
      }, wait: 2800 },
      { line: [1, 2, 3], say: '何かに触れる前に、<b>今の振る舞いを固定</b>します。サンプルの注文で price() を実行し、答えを保存します。変わったケースも含めます（空のカートでも送料が ' + money(RF_GOLD[5]) + ' かかります）。', run: function (a) {
        rfGold(a, null);
      }, wait: 3200 },
      { line: [8, 9], say: '魅力的な近道：AI に関数全体を書き直させます。diff は <b>' + RF_BIG + '</b> 行です。', run: function (a) {
        a.show('ca2-rf-ra ca2-rf-bb ca2-rf-bd'); tone(a, 'ca2-rf-bb', 'amber');
        a.css('ca2-rf-bdb', 'width', '100%'); a.text('ca2-rf-bdv', RF_BIG + ' 行');
      }, wait: 2800 },
      { line: [5, 6], say: 'ゴールデンケースと照合すると、一致するのは <b>' + rfN(RF_V.big) + ' / ' + RF_ALL + '</b> だけです。2 つの価格が変わりました。 ' + RF_BIG + ' 行のどこかで、AI がルールを「改善」してしまったのです。', run: function (a) {
        rfGold(a, 'big');
        a.show('ca2-rf-bg ca2-rf-bq'); a.text('ca2-rf-bgv', rfN(RF_V.big) + ' / ' + RF_ALL);
        tone(a, 'ca2-rf-bb', 'red');
      }, wait: 3400 },
      { line: [11, 12, 14, 15], say: 'これは捨てます。代わりに<b>一度に 1 つの小さな変更</b>を頼み、そのたびに確認します。', run: function (a) {
        a.add('ca2-rf-ra ca2-rf-bb ca2-rf-bd ca2-rf-bg ca2-rf-bq', 'dim');
        rfGold(a, null);
        a.show('ca2-rf-rb ca2-rf-cnt'); a.show(rfS);
        RF_STEPS.forEach(function (_, i) { rfRow(a, i, -1); });
        rfKept(a, 0);
      }, wait: 2800 },
      { line: [16, 19, 20, 21], say: 'ステップ 1、shipping() の抽出：<b>' + RF_STEPS[0].tries[0][0] + '</b> 行の diff で ' + RF_ALL + ' / ' + RF_ALL + ' のゴールデンケースが一致。コミットします。', run: function (a) {
        rfRow(a, 0, 0); rfGold(a, 'orig'); rfKept(a, 1);
      }, wait: 2800 },
      { line: [16, 17], say: 'ステップ 2、discount() の抽出：<b>' + rfN(RF_V.bad2) + ' / ' + RF_ALL + '</b>。AI は <b>&gt;=</b> も <b>&gt;</b> に「整理」してしまい、ちょうど 100 の注文が割引を失いました。わずか ' + RF_STEPS[1].tries[0][0] + '行の diff なので、すぐに見つかりました。リバートします。', run: function (a) {
        rfRow(a, 1, 0); rfGold(a, 'bad2'); rfKept(a, 1);
      }, wait: 3800 },
      { line: [18, 19, 20, 21], say: 'より厳しくもう一度頼みます：「コードを移動するだけで、ほかは何も変えないで」。<b>' + RF_ALL + ' / ' + RF_ALL + '</b>。コミットします。', run: function (a) {
        rfRow(a, 1, 1); rfGold(a, 'orig'); rfKept(a, 2);
      }, wait: 3000 },
      { line: [15, 21, 22], say: 'ステップ 3、名前の変更：再び緑です。<b>' + RF_STEPS.length + '</b> 件のコミットと <b>' + RF_KEPT + '</b> 行のレビューで済みます。バグを隠していた ' + RF_BIG + ' 行の代わりにです。', run: function (a) {
        rfRow(a, 2, 0); rfGold(a, 'orig'); rfKept(a, 3);
      }, wait: 3400 },
      { line: [3, 17], say: 'テストが先、手順は小さく、赤ならリバート。', run: function (a) {
        a.show('ca2-rf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Debugging with AI ======================= */
  var DB_PRICE = 50, DB_SALE = 0.2, DB_CPN = 0.1;
  var DB_WANT = Math.round(DB_PRICE * (1 - DB_SALE) * (1 - DB_CPN) * 100) / 100;                 /* coupon on the sale price */
  var DB_GOT = Math.round((DB_PRICE - DB_PRICE * DB_SALE - DB_PRICE * DB_CPN) * 100) / 100;      /* bug: coupon on the old price */
  var DB_MSG = ['release v2.3', 'update footer', 'add gift wrap', 'fix typo', 'tidy logging', 'refactor discounts', 'new banner', 'bump deps', 'today'];
  var DB_FIRST_BAD = 5, DB_N = DB_MSG.length;
  var dbIsBad = function (c) { return c >= DB_FIRST_BAD; };
  /* the bisect from the code panel, recorded probe by probe */
  var DB_TRACE = (function () {
    var lo = 0, hi = DB_N - 1, out = [];
    while (hi - lo > 1) {
      var mid = Math.floor((lo + hi) / 2), bad = dbIsBad(mid);
      if (bad) hi = mid; else lo = mid;
      out.push({ mid: mid, bad: bad, lo: lo, hi: hi });
    }
    return out;
  })();
  var DB_LINEAR = DB_N - 2;                                     /* untested commits between good and bad */
  if (DB_WANT !== 36 || DB_GOT !== 35 || DB_TRACE.length !== 3 || DB_TRACE.map(function (t) { return t.mid; }).join() !== '4,6,5' ||
    DB_TRACE[DB_TRACE.length - 1].hi !== DB_FIRST_BAD || DB_LINEAR !== 7) throw new Error('debugging-with-ai: data');
  var DB_X = function (i) { return 37 + 82 * i; };
  var dbC = ids('ca2-db-c', DB_N);
  var DB_STATUS = ['?', '正常', '不良'];
  /* timeline after the first n bisect probes */
  var dbState = function (a, n) {
    var st = DB_MSG.map(function () { return 0; });
    st[0] = 1; st[DB_N - 1] = 2;
    var lo = 0, hi = DB_N - 1;
    DB_TRACE.slice(0, n).forEach(function (t) { st[t.mid] = t.bad ? 2 : 1; lo = t.lo; hi = t.hi; });
    var done = n === DB_TRACE.length;
    st.forEach(function (s, i) {
      var id = 'ca2-db-c' + i;
      tone(a, id, s === 1 ? 'green' : s === 2 ? 'red' : 'gray');
      a.text(id + 's', DB_STATUS[s]);
      if (i < lo || i > hi) a.add(id, 'dim'); else a.rm(id, 'dim');
      a.rm(id, 'glow');
    });
    if (done) a.add('ca2-db-c' + hi, 'glow');
    a.move('ca2-db-lo', DB_X(lo) - 6, 278); a.move('ca2-db-hi', DB_X(hi) - 6, 278);
    a.text('ca2-db-cnt', 'テスト実行: <b>' + n + '</b> · 残りの容疑: <b>' + (hi - lo - 1) + '</b>' +
      (done ? ' · 最初の不良: <b>c' + hi + ' “' + DB_MSG[hi] + '”</b>' : ''));
    tone(a, 'ca2-db-cnt', done ? 'red' : 'purple');
  };
  var dbProbe = function (a, n) {
    var t = DB_TRACE[n - 1];
    dbState(a, n - 1);
    a.add('ca2-db-c' + t.mid, 'glow');
    a.later(500, function () { dbState(a, n); a.flash('ca2-db-c' + t.mid); });
  };

  S.push({
    level: 'mid', id: 'debugging-with-ai', title: 'AI でデバッグ', pillar: 'デバッグ', file: 'debug.py',
    tag: 'AI に「バグを直して」とだけ頼んではいけません。失敗するテストでバグを<b>再現</b>し、<b>エビデンス</b>（出力、ログ）を渡し、壊した変更まで<b>二分探索（bisect）</b>で絞り込み、それから最小の修正を頼みます。',
    code: [
      'def llm(prompt): ...              # stand-in model',
      '# 1. reproduce: one small failing test',
      'def test_sale_plus_coupon():',
      '    cart = [Item("shirt", 50.00, sale=0.20)]',
      '    assert checkout(cart, coupon="SAVE10") == 36.00',
      '',
      '# 2. give the model evidence, not "it\'s broken"',
      'evidence = run(test_sale_plus_coupon) + tail("checkout.log")',
      'causes = llm(f"Rank likely causes:\\n{evidence}")',
      '',
      '# 3. bisect: find the first bad commit',
      'def bisect(commits, is_bad):',
      '    lo, hi = 0, len(commits) - 1   # lo good, hi bad',
      '    while hi - lo > 1:',
      '        mid = (lo + hi) // 2',
      '        if is_bad(commits[mid]):',
      '            hi = mid',
      '        else:',
      '            lo = mid',
      '    return commits[hi]',
      '',
      'bad = bisect(COMMITS, lambda c: fails(c, test_sale_plus_coupon))',
      'fix = llm(f"Smallest fix for:\\n{bad.diff}\\n{evidence}")',
      '# 4. keep the test, so the bug cannot come back quietly'
    ].join('\n'),
    html:
      I('ca2-db-rep', 30, 10, 'バグ報告：<b>「チェックアウトの合計がときどき間違っている。」</b>', { cls: 'chip amber hidden' }) +
      I('ca2-db-vague', 280, 50, '<div class="hd">llm("fix the checkout bug")</div><div class="ca2-txt">推測：「丸め処理が脆そう」→ 3 ファイルの丸め処理を書き直す。テストは通ったまま、バグは残り、レビューすべき 90 行の diff が増えました。</div>',
        { w: 490, cls: 'card red hidden' }) +
      I('ca2-db-test', 30, 50, '<div class="hd">失敗するテスト</div>' +
        row('ca2-db-t0', 'shirt ' + money(DB_PRICE) + ' · セール ' + DB_SALE * 100 + '%', '', 'gray') +
        row('ca2-db-t1', 'クーポン SAVE10 · ' + DB_CPN * 100 + '%', '', 'gray') +
        row('ca2-db-t2', 'want', money(DB_WANT), 'blue') +
        row('ca2-db-t3', 'got', money(DB_GOT), 'red'), { w: 230, cls: 'card red hidden' }) +
      I('ca2-db-log', 280, 50, '<div class="hd">checkout.log</div>' +
        row('ca2-db-l0', 'sale    -' + money(DB_PRICE * DB_SALE), '', 'gray') +
        row('ca2-db-l1', 'coupon  -' + money(DB_PRICE * DB_CPN), 'of ' + money(DB_PRICE) + '!', 'gray') +
        row('ca2-db-l2', 'total    ' + money(DB_GOT), '', 'gray'), { w: 240, cls: 'card blue hidden' }) +
      I('ca2-db-cause', 540, 50, '<div class="hd">原因の順位</div>' +
        row('ca2-db-k0', '1. 元の価格にクーポン', '', 'gray') +
        row('ca2-db-k1', '2. float の丸め', '', 'gray') +
        row('ca2-db-k2', '3. 古い価格キャッシュ', '', 'gray'), { w: 230, cls: 'card purple hidden' }) +
      I('ca2-db-tl', 30, 204, '最後の正常なリリース以降のコミット', { cls: 'label hidden' }) +
      DB_MSG.map(function (_, i) {
        return I('ca2-db-c' + i, DB_X(i), 226, '<span>c' + i + '</span><small id="ca2-db-c' + i + 's">?</small>', { w: 70, h: 46, cls: 'ca2-cm gray hidden' });
      }).join('') +
      I('ca2-db-lo', DB_X(0) - 6, 278, '▲ lo', { w: 82, cls: 'ca2-tiny ca2-center green hidden' }) +
      I('ca2-db-hi', DB_X(DB_N - 1) - 6, 278, '▲ hi', { w: 82, cls: 'ca2-tiny ca2-center red hidden' }) +
      I('ca2-db-cnt', 30, 304, '–', { w: 740, cls: 'ca2-cnt purple hidden' }) +
      I('ca2-db-fix', 30, 332, '–', { w: 740, cls: 'ca2-note green hidden' }) +
      moral('ca2-db-moral', '再現し、エビデンスを集め、絞り込んでから修正する'),
    steps: [
      { line: [0], say: 'あいまいな報告です。AI に「チェックアウトのバグを直して」と頼むと、AI は<b>推測</b>します。自信満々の推測は、問題のなかったコードまで書き換えかねません。', run: function (a) {
        a.show('ca2-db-rep ca2-db-vague');
      }, wait: 3200 },
      { line: [1, 2, 3, 4], say: 'まず、失敗する小さなテスト 1 つでバグを<b>再現</b>します。50.00 のシャツに 20% のセールと 10% のクーポンなら ' + money(DB_PRICE) + ' × 0.8 × 0.9 = <b>' + money(DB_WANT) + '</b> になるはずです。実際は <b>' + money(DB_GOT) + '</b>.', run: function (a) {
        a.hide('ca2-db-vague');
        a.show('ca2-db-test');
        a.flash('ca2-db-t3');
      }, wait: 3600 },
      { line: [6, 7], say: '次に<b>エビデンス</b>を集めます。テストの出力とログです。クーポンは ' + money(DB_PRICE * DB_CPN) + ' を<b>元の</b>価格 ' + money(DB_PRICE) + 'から引いていました。セール価格からではありません。', run: function (a) {
        a.hide('ca2-db-vague');
        a.show('ca2-db-log');
        tone(a, 'ca2-db-l1', 'amber');
      }, wait: 3400 },
      { line: [8], say: '本物のエビデンスがあれば、モデルは原因に順位を付けられます。原因 #1 がログの行と一致します。では、<b>どの変更</b>が壊したのでしょう？', run: function (a) {
        a.show('ca2-db-cause');
        tone(a, 'ca2-db-k0', 'green'); a.text('ca2-db-k0m', '✓');
        a.add('ca2-db-k1 ca2-db-k2', 'dim');
      }, wait: 3200 },
      { line: [10, 11, 12], say: '前回のリリース c0 は正常で、今日の c' + (DB_N - 1) + 'は不良です。その間の <b>' + DB_LINEAR + '</b> 件のコミットが容疑者です。', run: function (a) {
        a.show('ca2-db-tl ca2-db-cnt ca2-db-lo ca2-db-hi'); a.show(dbC);
        dbState(a, 0);
      }, wait: 3000 },
      { line: [13, 14, 15, 17, 18], say: '<b>二分探索（bisect）</b>：真ん中のコミット c' + DB_TRACE[0].mid + 'をテストします。合格したので、バグはそれより後で入りました。容疑の半分が消えました。', run: function (a) {
        dbProbe(a, 1);
      }, wait: 3000 },
      { line: [13, 14, 15, 16], say: 'c' + DB_TRACE[1].mid + 'をテストすると失敗します。バグは c' + DB_TRACE[1].mid + ' 以前にあります。', run: function (a) {
        dbProbe(a, 2);
      }, wait: 2800 },
      { line: [14, 15, 16, 19], say: 'c' + DB_TRACE[2].mid + 'をテストすると失敗。最初の不良コミットは <b>c' + DB_FIRST_BAD + ' “' + DB_MSG[DB_FIRST_BAD] + '”</b> です。わずか <b>' + DB_TRACE.length + '</b> 回のテスト実行で見つかりました。1 つずつ調べれば最大 ' + DB_LINEAR + '.', run: function (a) {
        dbProbe(a, 3);
      }, wait: 3600 },
      { line: [21, 22, 23], say: 'ここで、原因の diff とエビデンスを添えて<b>最小の修正</b>を頼みます。テストは合格し、スイートに残しておくので、このバグが知らぬ間に戻ってくることはありません。', run: function (a) {
        a.show('ca2-db-fix');
        a.text('ca2-db-fix', '✓ c' + DB_FIRST_BAD + 'で修正：<code>coupon = price * 0.10</code> → <code>coupon = sale_price * 0.10</code> · テストの結果は <b>' + money(DB_WANT) + '</b>');
        tone(a, 'ca2-db-t3', 'green'); a.text('ca2-db-t3m', money(DB_WANT)); tone(a, 'ca2-db-test', 'green');
      }, wait: 3600 },
      { line: [1, 6, 10, 23], say: '人にとっても AI にとっても、推測よりエビデンス。', run: function (a) {
        a.show('ca2-db-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'coding-agent-loop': {
      facts: [
        ['ループ', '関連ファイルを読む → 計画 → 小さな diff で編集 → テストやビルドを実行 → エラーを読む → 再び編集'],
        ['フィードバック', 'テスト、型チェック、リンター、コンパイラーがエージェントに本物のシグナルを与えます。それらがなければ、コードが動くかどうかは推測するしかありません'],
        ['停止ルール', 'チェックが通れば完了。<code>max_rounds</code> に達したら停止し、エラーを人に戻す'],
        ['文脈', 'ラウンドごとにエラーとファイルがコンテキストに加わるため、長いループほど遅く高コストになります。小さなタスクほど速く回ります']
      ],
      pitfalls: [
        'リポジトリにテストがない：コードが「正しそうに見える」という理由で、エージェントが成功を宣言してしまう。',
        '実行結果を緑にするために、失敗しているテストをエージェントに編集・削除させる。',
        '巨大なタスクを 1 つのループで行う：多くのファイルが一度に変わり、1 つの失敗の原因を追いにくい。'
      ],
      uses: [
        '合格すべき明確なテストがある、小さな機能追加やバグ修正。',
        '依存関係の更新後の型エラー、lint 警告、壊れたビルドの修正。',
        'モジュールに足りないテストを書き、緑になるまで実行する。'
      ],
      interview: [
        { q: 'コーディングエージェントはオートコンプリートと何が違いますか？', a: 'オートコンプリートはテキストを一度提案するだけです。エージェントはループで動きます。ファイルを読み、計画し、編集し、テストなどのコマンドを実行し、出力を読み、チェックが通るか上限に達するまで再び編集します。' },
        { q: 'タスクの完了を、モデルではなくテストが決めるべきなのはなぜですか？', a: 'モデルは自信満々に間違えることがあります。テストスイートが通ることは、振る舞いが正しいという外部の証拠です。また、失敗するテストは、次のラウンドで直すべき正確なエラーを示します。' },
        { q: 'エージェントのループを安全かつ有限に保つにはどうしますか？', a: 'ラウンド数と時間に上限を設け、各タスクを小さく保ち、頼まない限りテストの変更を禁止し、捨てられる作業環境で実行し、最終的な diff を自分でレビューします。' }
      ]
    },

    'project-instructions': {
      facts: [
        ['プロジェクト指示ファイル', 'コーディングアシスタントが毎回のセッション開始時に読む、リポジトリ内の短いテキストファイル（例：<code>PROJECT_RULES.md</code>）'],
        ['階層化', 'ルートのファイルにはチーム全体のルールを置き、サブフォルダーのファイルでコードのその部分用のローカルなルールを追加します'],
        ['常にかかるコスト', 'そのトークンはすべてのリクエストで送られるため、各行がその価値に見合う必要があります'],
        ['書くべきこと', 'ビルドとテストのコマンド、ツールが強制しないコードスタイル、触れてはいけないフォルダー、ローカルでの実行方法']
      ],
      pitfalls: [
        'wiki や設計ドキュメントをまるごと貼り付ける：ルールが、エージェントの読むべきコードを押し出してしまう。',
        'シークレット、トークン、顧客データをファイルに書く。このファイルは git にも、すべてのプロンプトにも入る。',
        '古いまま放置する：コードと矛盾するルールは、ルールがないよりもエージェントを混乱させる。'
      ],
      uses: [
        'リポジトリの正確なテストコマンドと lint コマンドをエージェントに教える。',
        'エージェントが何度も破る規約（金額の型、ログ出力、エラー処理）を記録する。',
        '生成コードやベンダリングしたフォルダーを「編集禁止」と明示する。'
      ],
      interview: [
        { q: 'コーディングエージェントにプロジェクト指示ファイルが必要なのはなぜですか？', a: 'モデルはコンテキストにあることしか知りません。チームの規約、コマンド、触れてはいけない領域は 1 つのファイルからは見えないため、一度書き留めておけば、エージェントが推測することも、あなたがチャットで繰り返すこともなくなります。' },
        { q: '何を入れないようにすべきですか？', a: 'シークレット、長いドキュメント（代わりにリンクする）、そしてコードやツールがすでに強制していることです。すべてのリクエストでコストがかかり、コンテキストの予算をコードと奪い合うので、短く保ちます。' },
        { q: '長く役立つ状態を保つにはどうしますか？', a: 'コードと同じようにプルリクエストでレビューし、同じことでエージェントを 2 回訂正したらルールを追加し、コードベースに合わなくなったルールは削除します。' }
      ]
    },

    'refactoring-with-ai': {
      facts: [
        ['リファクタリング', 'コードの動作を変えずに、その構造を変えること'],
        ['特性テスト（characterization test）', 'コードが今していること（正しくても間違っていても）を記録し、振る舞いが変われば表に出るようにするテスト'],
        ['小さな手順', '1 回の変更に 1 つの操作（抽出、名前変更、移動）。それぞれテストで確認し、個別にコミットする'],
        ['赤ならリバート', 'あるステップでテストが壊れたら、その上に継ぎはぎせず、そのステップを捨ててより小さくやり直す']
      ],
      pitfalls: [
        '「きれいに書き直して」と頼む：AI はコードを見栄えよくしながら、こっそり境界ケースを変えてしまう。',
        'リファクタリングと振る舞いの変更を同じコミットで行い、レビュアーがどちらがどちらか区別できない。',
        '始める前にそのコードのテストがなく、振る舞いが変わっても何も教えてくれない。'
      ],
      uses: [
        '長いレガシー関数を、名前の付いた小さなヘルパーに分割する。',
        'コードベース全体での名前変更や、新しいモジュールへのコード移動。',
        '非推奨のライブラリ呼び出しを、1 コミットに 1 ファイルずつ全体で置き換える。'
      ],
      interview: [
        { q: 'テストのないレガシーコードをどうリファクタリングしますか？', a: 'まず、現実的な入力（変わったケースも含む）で現在の出力を固定する特性テストを書きます。それから小さな手順でリファクタリングし、各手順の後にそのテストを実行します。' },
        { q: 'AI による 1 回の大きな書き直しより、小さな diff のほうが安全なのはなぜですか？', a: '小さな diff はレビューしやすく、失敗したテストが数行を指し示し、他のステップを失わずに 1 ステップだけ元に戻せます。大きな書き直しは、多くの行の中に振る舞いの変化を隠してしまいます。' },
        { q: 'リファクタリングを頼むとき、AI に何を伝えるべきですか？', a: 'どの操作をするのか、振る舞いを変えてはいけないこと、どのテストが引き続き通る必要があるか、そしてほかは何も変えないことを正確に伝えます。そのうえで、範囲外の変更がないか diff を確認します。' }
      ]
    },

    'debugging-with-ai': {
      facts: [
        ['まず再現', '失敗する小さなテストが、あいまいな報告を、正確で繰り返し確認できる目標に変える'],
        ['エビデンス', 'エラーメッセージ、スタックトレース、ログ、失敗する入力があれば、モデルは推測ではなく推論できる'],
        ['Bisect', '正常とわかっている版と不良とわかっている版の間のコミットに対する二分探索：テスト実行は約 log₂(n) 回'],
        ['回帰テスト', '修正後も再現テストを残し、同じバグが気づかれないまま戻ってこないようにする']
      ],
      pitfalls: [
        '再現手順もログもなく「バグを直して」：モデルはもっともらしいコードを書き換え、バグは残る。',
        '間違っていたのは 1 行なのに、多くのファイルを変える修正を受け入れる。',
        '原因を直さずに、失敗するアサーションを削除する。'
      ],
      uses: [
        'どのコミットや依存関係の更新が機能を壊したかを見つける。',
        '見慣れないコードのスタックトレースや奇妙なログ行を説明する。',
        'ユーザーのバグ報告から、失敗する最小のテストを書く。'
      ],
      interview: [
        { q: 'AI アシスタントを使って効果的にデバッグするにはどうしますか？', a: '失敗するテストでバグを再現し、テストの出力、関連するログとコードをアシスタントに渡して、考えられる原因に順位を付けさせます。上位の原因をログや実験で確かめ、最後に最小の修正を頼み、テストは残します。' },
        { q: '二分探索（bisect）はどうやって不良コミットを素早く見つけるのですか？', a: '最後に正常とわかっている版と最初に不良とわかっている版のちょうど中間のコミットをテストし、変更がまだ含まれる側の半分を残します。容疑のコミットが 7 件なら、最大 7 回ではなく 3 回のテスト実行で済みます。' },
        { q: '修正後も再現テストを残すのはなぜですか？', a: '回帰テストになるからです。後の変更でバグが戻っても、顧客が見つける前に、テストがすぐに失敗します。' }
      ]
    }
  });
})();
