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
  var AL_ST = ['1 · read files', '2 · plan', '3 · edit (diff)', '4 · run tests', '5 · read errors'];
  var AL_Y = function (k) { return 58 + 52 * k; };
  var alSt = ids('ca2-al-s', AL_ST.length), alT = ids('ca2-al-t', AL_TESTS.length), alF = ids('ca2-al-f', AL_FILES.length);
  var alStage = function (a, k) {
    a.rm(alSt, 'glow');
    alSt.forEach(function (id, i) { tone(a, id, i === k ? 'purple' : 'gray'); });
    if (k >= 0) a.add('ca2-al-s' + k, 'glow');
  };
  var alRound = function (a, n) { a.text('ca2-al-n', 'round <b>' + n + '</b> / ' + AL_MAX); };
  /* r: index into AL_RES, or -1 for "not run yet" */
  var alTests = function (a, r) {
    AL_TESTS.forEach(function (_, i) {
      var id = 'ca2-al-t' + i;
      if (r < 0) { tone(a, id, 'gray'); a.text(id + 'm', '–'); } else mark(a, id, AL_RES[r][i]);
    });
    a.text('ca2-al-th', r < 0 ? 'tests' : 'tests · ' + alPass(AL_RES[r]) + ' / ' + AL_TESTS.length + ' pass');
  };
  var alOp = function (op) { return op === 1 ? '&gt;=' : '&gt;'; };

  S.push({
    level: 'mid', id: 'coding-agent-loop', title: 'The Coding Agent Loop', pillar: 'Agents', file: 'agent_loop.py',
    tag: 'A coding agent works in a loop: <b>read</b> the code, <b>plan</b>, <b>edit</b>, <b>run the tests</b>, read the errors and <b>fix</b>. The tests, not the model, decide when it is done.',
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
      I('ca2-al-task', 30, 12, 'task: <b>10% off orders of 100 or more</b>', { cls: 'chip amber hidden' }) +
      AL_ST.map(function (t, k) { return box('ca2-al-s' + k, 30, AL_Y(k), 170, 34, t, 'gray'); }).join('') +
      I('ca2-al-lp', 228, AL_Y(3) + 10, 'loop', { cls: 'ca2-tiny amber hidden' }) +
      I('ca2-al-n', 30, 312, 'round <b>0</b> / ' + AL_MAX, { w: 170, cls: 'ca2-cnt purple hidden' }) +
      I('ca2-al-files', 262, 52, '<div class="hd">repo · <span id="ca2-al-fh">4 files</span></div>' +
        AL_FILES.map(function (f, i) { return row('ca2-al-f' + i, f, '', 'gray'); }).join(''), { w: 190, cls: 'card blue hidden' }) +
      I('ca2-al-plan', 470, 52, '<div class="hd">plan</div>' +
        row('ca2-al-p0', '1. find total() in cart.py', '', 'purple') +
        row('ca2-al-p1', '2. add the 10% rule', '', 'purple') +
        row('ca2-al-p2', '3. run test_cart.py', '', 'purple'), { w: 300, cls: 'card purple hidden' }) +
      I('ca2-al-safe', 470, 52, '<div class="hd">max_rounds = ' + AL_MAX + '</div>' +
        '<div class="ca2-txt">Still red after ' + AL_MAX + ' rounds? <b>Stop</b> and hand back to a person with the errors. Never let it delete or weaken a test to turn it green.</div>',
        { w: 300, cls: 'card amber hidden' }) +
      I('ca2-al-diff', 262, 196, '<div class="hd">diff · cart.py</div>' +
        '<div class="ca2-dl ca2-ctx">def total(items):</div>' +
        '<div class="ca2-dl ca2-ctx">    t = sum(items)</div>' +
        '<div class="ca2-dl ca2-add">    if t <b id="ca2-al-op">&gt;</b> 100:</div>' +
        '<div class="ca2-dl ca2-add">        t = t * 0.9</div>' +
        '<div class="ca2-dl ca2-ctx">    return t</div>', { w: 300, cls: 'card green hidden' }) +
      I('ca2-al-tests', 580, 196, '<div class="hd" id="ca2-al-th">tests</div>' +
        AL_TESTS.map(function (t, i) { return row('ca2-al-t' + i, t, '–', 'gray'); }).join(''), { w: 190, cls: 'card gray hidden' }) +
      I('ca2-al-err', 262, 344, '–', { w: 508, cls: 'ca2-note red hidden' }) +
      moral('ca2-al-moral', 'Read → plan → edit → test → fix: the tests decide when it is done'),
    steps: [
      { line: [4, 5, 19], say: 'ShopCo asks a coding agent for a small feature. It does not just type code once: it works in a <b>loop</b> of five moves.', run: function (a) {
        a.show('ca2-al-task ca2-al-n'); a.show(alSt);
        range(AL_ST.length - 1).forEach(function (k) { a.draw('ca2-al-w' + k); });
        alStage(a, -1); alRound(a, 0);
      }, wait: 2800 },
      { line: [6, 7], say: '<b>Read</b> first. It asks which files matter and reads only those: <b>' + AL_READ.length + '</b> of ' + AL_FILES.length + ' files go into its context.', run: function (a) {
        alStage(a, 0);
        a.show('ca2-al-files');
        AL_FILES.forEach(function (_, i) {
          var on = AL_READ.indexOf(i) !== -1;
          tone(a, 'ca2-al-f' + i, on ? 'blue' : 'gray'); a.text('ca2-al-f' + i + 'm', on ? 'read' : '');
          if (on) a.rm('ca2-al-f' + i, 'dim'); else a.add('ca2-al-f' + i, 'dim');
        });
        a.text('ca2-al-fh', AL_READ.length + ' of ' + AL_FILES.length + ' read');
      }, wait: 2800 },
      { line: [8], say: '<b>Plan</b>: a few small steps, including how it will check its work — by running the tests.', run: function (a) {
        alStage(a, 1);
        a.show('ca2-al-plan');
      }, wait: 2600 },
      { line: [9, 10, 11], say: '<b>Edit</b>: round 1. It writes a small diff to cart.py: if the total is over 100, take 10% off.', run: function (a) {
        alStage(a, 2); alRound(a, 1);
        a.show('ca2-al-diff ca2-al-tests'); a.text('ca2-al-op', alOp(0));
        alTests(a, -1);
      }, wait: 2800 },
      { line: [12], say: '<b>Run the tests</b>: ' + alPass(AL_RES[0]) + ' of ' + AL_TESTS.length + ' pass. <b>' + AL_TESTS[AL_FAIL] + '</b> fails.', run: function (a) {
        alStage(a, 3);
        alTests(a, 0); tone(a, 'ca2-al-tests', 'red');
        a.flash('ca2-al-t' + AL_FAIL);
      }, wait: 2800 },
      { line: [13, 15, 16], say: '<b>Read the error</b>. An order of exactly 100 got no discount: the task said “100 or more”, but the code says <b>&gt;</b>. The error goes back into the context and the loop goes round again.', run: function (a) {
        alStage(a, 4);
        a.show('ca2-al-err'); tone(a, 'ca2-al-err', 'red');
        a.text('ca2-al-err', '✗ <code>test_' + AL_TESTS[AL_FAIL] + '</code>: expected <b>' + AL_CASE[AL_FAIL][1].toFixed(1) + '</b>, got <b>' + AL_GOT + '</b>');
        a.draw('ca2-al-loop'); a.show('ca2-al-lp');
      }, wait: 3400 },
      { line: [9, 10, 11], say: '<b>Fix</b>: round 2. It changes one character, <b>&gt;</b> to <b>&gt;=</b>. A small, targeted diff, not a rewrite.', run: function (a) {
        a.draw('ca2-al-loop'); a.show('ca2-al-lp');
        alStage(a, 2); alRound(a, 2);
        a.set('ca2-al-op', alOp(1));
        alTests(a, -1); tone(a, 'ca2-al-tests', 'gray');
      }, wait: 2800 },
      { line: [12, 13, 14], say: 'Run the tests again: <b>' + alPass(AL_RES[1]) + ' / ' + AL_TESTS.length + '</b> pass. Done in round 2 of ' + AL_MAX + '. Green tests, not the model’s confidence, end the loop.', run: function (a) {
        alStage(a, 3);
        alTests(a, 1); tone(a, 'ca2-al-tests', 'green');
        tone(a, 'ca2-al-err', 'green');
        a.text('ca2-al-err', '✓ all <b>' + AL_TESTS.length + '</b> tests pass in round <b>2</b> → <code>("done", 2)</code>');
      }, wait: 3200 },
      { line: [9, 17], say: 'The loop needs a cap. If the tests are still red after <b>' + AL_MAX + '</b> rounds, the agent stops and hands back to you, with the errors.', run: function (a) {
        alStage(a, -1);
        a.hide('ca2-al-plan'); a.show('ca2-al-safe');
      }, wait: 3400 },
      { line: [4, 12, 13], say: 'Small steps, real feedback, a clear finish line.', run: function (a) {
        a.show('ca2-al-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Project instruction files ======================= */
  var PI_TREE = [['PROJECT_RULES.md', 0], ['cart.py', 0], ['payments/', 0], ['PROJECT_RULES.md', 1], ['refund.py', 1], ['gateway.py', 1]];
  var PI_TARGET = 4, PI_FILE = [0, 3];                                    /* tree rows of the root / payments rule files */
  var PI_RULES = [['make test', 0], ['Decimal for money', 0], ['log.info, not print', 0], ['FakeGateway in tests', 1]];
  var PI_WHERE = ['root', 'payments/'];
  /* what the agent wrote, with and without the matching rule; src = which rule file teaches it */
  var PI_CHK = [
    { bad: 'pytest -x', good: 'make test', src: 0 },
    { bad: 'float(amount)', good: 'Decimal(amount)', src: 0 },
    { bad: 'print(fee)', good: 'log.info(fee)', src: 0 },
    { bad: 'real API call', good: 'FakeGateway()', src: 1 }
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
    a.text('ca2-pi-s1', tok[1] >= 1000 ? 'rules ' + num(tok[1]) : '');
    a.text('ca2-pi-s3', cut ? 'files cut!' : 'files ' + num(tok[3]));
    a.text('ca2-pi-leg', 'system <b>' + num(tok[0]) + '</b> · rules <b>' + num(tok[1] + tok[2]) + '</b> · files <b>' +
      num(cut ? PI_SEG[3][1] : tok[3]) + '</b>' + (cut ? ' (only <b>' + num(tok[3]) + '</b> fit)' : '') + ' · task <b>' + num(tok[4]) + '</b>');
    a.text('ca2-pi-used', 'used <b>' + num(sum(tok)) + '</b> / ' + num(PI_BUDGET));
    tone(a, 'ca2-pi-used', cut ? 'red' : 'purple');
  };
  /* what the agent wrote with `levels` rule files loaded */
  var piOut = function (a, levels) {
    PI_CHK.forEach(function (c, i) {
      var ok = c.src < levels;
      a.text('ca2-pi-o' + i, '<span>' + (ok ? c.good : c.bad) + '</span><b id="ca2-pi-o' + i + 'm"></b>');
      mark(a, 'ca2-pi-o' + i, ok);
    });
    a.text('ca2-pi-oh', 'agent’s change · <b>' + piOk(levels) + '</b> / ' + PI_CHK.length);
    tone(a, 'ca2-pi-out', piOk(levels) === PI_CHK.length ? 'green' : 'red');
  };
  var piRules = function (a, levels) {
    PI_RULES.forEach(function (r, i) { if (r[1] < levels) a.show('ca2-pi-r' + i); else a.hide('ca2-pi-r' + i); });
    PI_FILE.forEach(function (f, k) { tone(a, 'ca2-pi-f' + f, k < levels ? 'blue' : 'gray'); a.text('ca2-pi-f' + f + 'm', k < levels ? '✓' : ''); });
  };

  S.push({
    level: 'mid', id: 'project-instructions', title: 'Project Instruction Files & Context', pillar: 'Context', file: 'project_rules.py',
    tag: 'A <b>project instruction file</b> in the repo tells the agent what it cannot guess: commands, conventions, no-go areas. It is loaded into <b>every</b> session, so keep it short.',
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
      I('ca2-pi-task', 30, 12, 'task: <b id="ca2-pi-tv">Add a 2% refund fee</b> · payments/refund.py', { cls: 'chip amber hidden' }) +
      I('ca2-pi-tree', 30, 46, '<div class="hd">repo</div>' +
        PI_TREE.map(function (t, i) {
          return row('ca2-pi-f' + i, t[0], '', i === PI_TARGET ? 'amber' : 'gray', t[1] ? 'ca2-in' : '');
        }).join(''), { w: 208, cls: 'card blue hidden' }) +
      I('ca2-pi-rules', 252, 46, '<div class="hd">rules in the context</div>' +
        '<div class="ca2-r gray" id="ca2-pi-none"><span>(none yet)</span></div>' +
        PI_RULES.map(function (r, i) {
          return '<div class="ca2-r blue hidden" id="ca2-pi-r' + i + '"><span>' + r[0] + '</span><small>' + PI_WHERE[r[1]] + '</small></div>';
        }).join(''), { w: 270, cls: 'card blue hidden' }) +
      I('ca2-pi-out', 538, 46, '<div class="hd" id="ca2-pi-oh">agent’s change</div>' +
        PI_CHK.map(function (c, i) { return row('ca2-pi-o' + i, c.bad, '', 'gray'); }).join(''), { w: 232, cls: 'card red hidden' }) +
      I('ca2-pi-bl', 30, 252, 'context window · budget <b>' + num(PI_BUDGET) + '</b> tokens', { cls: 'label hidden' }) +
      I('ca2-pi-used', 570, 252, 'used <b>0</b> / ' + num(PI_BUDGET), { w: 200, cls: 'ca2-cnt purple hidden', style: 'text-align:right' }) +
      I('ca2-pi-bar', 30, 272, PI_SEG.map(function (s, k) { return '<div class="ca2-seg ' + s[2] + ' ca2-zero" id="ca2-pi-s' + k + '"></div>'; }).join(''),
        { w: PI_W, h: 30, cls: 'ca2-cbar hidden' }) +
      I('ca2-pi-leg', 30, 308, '–', { w: PI_W, cls: 'ca2-cnt hidden' }) +
      I('ca2-pi-note', 30, 336, '–', { w: PI_W, cls: 'ca2-note blue hidden' }) +
      moral('ca2-pi-moral', 'Write down what the agent can’t guess, and keep it short'),
    steps: [
      { line: [21, 22], say: 'ShopCo asks for a refund fee. The agent writes code that runs, but breaks <b>' + PI_CHK.length + '</b> team habits: wrong test command, float money, print, and a real payment call in a test.', run: function (a) {
        a.show('ca2-pi-task ca2-pi-tree ca2-pi-out');
        piRules(a, 0); piOut(a, 0);
      }, wait: 3200 },
      { line: [13, 15, 16], say: 'Why? The model only knows what is in its <b>context</b>: some system text, the files it read and the task. Your team’s habits are not in there.', run: function (a) {
        a.show('ca2-pi-bl ca2-pi-used ca2-pi-bar ca2-pi-leg');
        piBar(a, piTok(0), false);
      }, wait: 3200 },
      { line: [1, 2, 3, 4, 14], say: 'So write them down once, in a <b>project instruction file</b> at the repo root. Re-run: <b>' + piOk(1) + ' / ' + PI_CHK.length + '</b> habits followed, for only <b>' + PI_SEG[1][1] + '</b> tokens.', run: function (a) {
        a.show('ca2-pi-rules'); a.hide('ca2-pi-none');
        piRules(a, 1); piOut(a, 1);
        piBar(a, piTok(1), false);
      }, wait: 3400 },
      { line: [5, 6, 7, 9, 10, 11], say: 'A rule file <b>closer to the code</b> adds local rules. Working in payments/, the agent loads the root file first, then payments/: now <b>' + piOk(2) + ' / ' + PI_CHK.length + '</b>.', run: function (a) {
        a.hide('ca2-pi-none');
        piRules(a, 2); piOut(a, 2);
        piBar(a, piTok(2), false);
      }, wait: 3400 },
      { line: [14], say: 'You write the rules once. Every new session loads them again, so you stop repeating “use make test” in chat. Cost: <b>' + num(PI_SEG[1][1] + PI_SEG[2][1]) + '</b> of ' + num(PI_BUDGET) + ' tokens, every time.', run: function (a) {
        a.set('ca2-pi-tv', 'Fix refund rounding');
        piRules(a, 2); piOut(a, 2);
        a.show('ca2-pi-note'); tone(a, 'ca2-pi-note', 'blue');
        a.text('ca2-pi-note', 'New session, new task: the same <b>' + PI_RULES.length + '</b> rules ride along automatically. Nobody had to paste them.');
      }, wait: 3400 },
      { line: [17, 18], say: 'But every token of rules is paid on every request. Someone pastes the whole team wiki: <b>' + num(PI_BIG) + '</b> tokens. Now the code files need ' + num(PI_SEG[3][1]) + ' but only <b>' + num(PI_FREE) + '</b> fit.', run: function (a) {
        a.text('ca2-pi-tv', 'Fix refund rounding');
        piBar(a, PI_BLOAT, true);
        tone(a, 'ca2-pi-note', 'red');
        a.text('ca2-pi-note', '✗ A huge rule file pushes out the code the agent actually needs to read. <code>build_context</code> refuses: trim it.');
      }, wait: 3600 },
      { line: [1, 2, 3, 4, 6], say: 'Trim it back. A good rule file is short and specific: what the agent gets wrong without it. Add a line when you correct the agent twice for the same thing.', run: function (a) {
        piBar(a, piTok(2), false);
        tone(a, 'ca2-pi-note', 'green');
        a.text('ca2-pi-note', '✓ Put in: commands to build and test · conventions · folders not to touch. <b>Leave out:</b> secrets, long docs (link them), things the code already shows.');
      }, wait: 3800 },
      { line: [9, 10, 11, 14], say: 'Rules are part of the repo: reviewed in pull requests, versioned with the code, shared by the whole team.', run: function (a) {
        tone(a, 'ca2-pi-note', 'green');
        a.flash('ca2-pi-rules');
      }, wait: 3000 },
      { line: [14], say: 'The agent can read your code, not your mind. Write the rest down.', run: function (a) {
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
    a.text(id + 'v', tr[0] + ' ln');
    a.text(id + 'g', n + '/' + RF_ALL);
    a.text(id + 'm', ok ? '✓' : '↺');
  };
  var rfKept = function (a, k) {
    var lines = sum(RF_STEPS.slice(0, k).map(function (s) { return s.tries[s.tries.length - 1][0]; }));
    a.text('ca2-rf-cnt', 'commits: <b>' + k + '</b> · lines to review: <b>' + lines + '</b> · golden always <b>' + RF_ALL + '/' + RF_ALL + '</b>');
  };

  S.push({
    level: 'mid', id: 'refactoring-with-ai', title: 'Refactoring Safely with AI', pillar: 'Refactoring', file: 'refactor.py',
    tag: 'A refactor changes the <b>shape</b> of code, never its <b>behaviour</b>. Pin today’s behaviour with tests first, then let the AI make one small, checked change at a time.',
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
      I('ca2-rf-goal', 30, 10, 'goal: clean up an 80-line <b>price()</b> · same results', { cls: 'chip amber hidden' }) +
      I('ca2-rf-gold', 30, 46, '<div class="hd">golden cases · price(subtotal)</div><div class="ca2-gr">' +
        RF_ORD.map(function (o, i) {
          return '<div class="ca2-gc gray" id="ca2-rf-g' + i + '"><small>subtotal ' + o + '</small><b id="ca2-rf-g' + i + 'v">?</b><i id="ca2-rf-g' + i + 'm"></i></div>';
        }).join('') + '</div>', { w: 740, cls: 'card blue hidden' }) +
      I('ca2-rf-ra', 30, 160, '<span class="region-l">big bang</span>', { w: 230, h: 200, cls: 'region hidden' }) +
      I('ca2-rf-rb', 276, 160, '<span class="region-l">small steps</span>', { w: 494, h: 200, cls: 'region hidden' }) +
      box('ca2-rf-bb', 44, 192, 202, 42, '<span>one big rewrite<small>“rewrite this cleanly”</small></span>', 'gray') +
      I('ca2-rf-bd', 44, 246, '<span class="ca2-bl">diff</span><span class="ca2-bar"><i id="ca2-rf-bdb"></i></span><b class="ca2-bv" id="ca2-rf-bdv">–</b>',
        { w: 202, h: 28, cls: 'ca2-prow amber hidden' }) +
      I('ca2-rf-bg', 44, 286, 'golden: <b id="ca2-rf-bgv">–</b>', { w: 202, cls: 'ca2-cnt red hidden' }) +
      I('ca2-rf-bq', 44, 310, 'Which of the lines broke it?', { w: 202, cls: 'ca2-cnt hidden' }) +
      RF_STEPS.map(function (s, i) {
        return I('ca2-rf-s' + i, 290, 192 + 46 * i, '<b class="ca2-sn">' + (i + 1) + '</b><span class="ca2-dt">' + s.n + '</span>' +
          '<span class="ca2-bar"><i id="ca2-rf-s' + i + 'b"></i></span><b class="ca2-sc" id="ca2-rf-s' + i + 'v">–</b>' +
          '<b class="ca2-sg" id="ca2-rf-s' + i + 'g">–</b><b class="ca2-mk" id="ca2-rf-s' + i + 'm"></b>', { w: 466, h: 38, cls: 'ca2-row gray hidden' });
      }).join('') +
      I('ca2-rf-cnt', 290, 334, '–', { w: 466, cls: 'ca2-cnt green hidden' }) +
      moral('ca2-rf-moral', 'Pin the behaviour first, then change the shape in small, tested steps'),
    steps: [
      { line: [1], say: 'ShopCo’s <b>price()</b> is 80 tangled lines. The goal: cleaner code that gives <b>exactly</b> the same prices.', run: function (a) {
        a.show('ca2-rf-goal ca2-rf-gold');
        RF_ORD.forEach(function (_, i) { tone(a, 'ca2-rf-g' + i, 'gray'); a.text('ca2-rf-g' + i + 'v', '?'); a.text('ca2-rf-g' + i + 'm', ''); });
      }, wait: 2800 },
      { line: [1, 2, 3], say: 'Before touching anything, <b>pin today’s behaviour</b>: run price() on sample orders and save the answers, odd ones too (an empty cart costs ' + money(RF_GOLD[5]) + ' for shipping).', run: function (a) {
        rfGold(a, null);
      }, wait: 3200 },
      { line: [8, 9], say: 'Tempting shortcut: ask the AI to rewrite the whole function. The diff is <b>' + RF_BIG + '</b> lines.', run: function (a) {
        a.show('ca2-rf-ra ca2-rf-bb ca2-rf-bd'); tone(a, 'ca2-rf-bb', 'amber');
        a.css('ca2-rf-bdb', 'width', '100%'); a.text('ca2-rf-bdv', RF_BIG + ' ln');
      }, wait: 2800 },
      { line: [5, 6], say: 'Check it against the golden cases: only <b>' + rfN(RF_V.big) + ' / ' + RF_ALL + '</b> match. Two prices changed. Somewhere in ' + RF_BIG + ' lines, the AI “improved” the rules.', run: function (a) {
        rfGold(a, 'big');
        a.show('ca2-rf-bg ca2-rf-bq'); a.text('ca2-rf-bgv', rfN(RF_V.big) + ' / ' + RF_ALL);
        tone(a, 'ca2-rf-bb', 'red');
      }, wait: 3400 },
      { line: [11, 12, 14, 15], say: 'Throw it away. Instead, ask for <b>one small change at a time</b>, and check after each one.', run: function (a) {
        a.add('ca2-rf-ra ca2-rf-bb ca2-rf-bd ca2-rf-bg ca2-rf-bq', 'dim');
        rfGold(a, null);
        a.show('ca2-rf-rb ca2-rf-cnt'); a.show(rfS);
        RF_STEPS.forEach(function (_, i) { rfRow(a, i, -1); });
        rfKept(a, 0);
      }, wait: 2800 },
      { line: [16, 19, 20, 21], say: 'Step 1, extract shipping(): an <b>' + RF_STEPS[0].tries[0][0] + '</b>-line diff, ' + RF_ALL + ' / ' + RF_ALL + ' golden cases match. Commit.', run: function (a) {
        rfRow(a, 0, 0); rfGold(a, 'orig'); rfKept(a, 1);
      }, wait: 2800 },
      { line: [16, 17], say: 'Step 2, extract discount(): <b>' + rfN(RF_V.bad2) + ' / ' + RF_ALL + '</b>. The AI also “tidied” <b>&gt;=</b> into <b>&gt;</b>, so an order of exactly 100 lost its discount. Caught at once, in a ' + RF_STEPS[1].tries[0][0] + '-line diff. Revert.', run: function (a) {
        rfRow(a, 1, 0); rfGold(a, 'bad2'); rfKept(a, 1);
      }, wait: 3800 },
      { line: [18, 19, 20, 21], say: 'Ask again, stricter: “only move the code, change nothing else”. <b>' + RF_ALL + ' / ' + RF_ALL + '</b>. Commit.', run: function (a) {
        rfRow(a, 1, 1); rfGold(a, 'orig'); rfKept(a, 2);
      }, wait: 3000 },
      { line: [15, 21, 22], say: 'Step 3, rename: green again. <b>' + RF_STEPS.length + '</b> commits and <b>' + RF_KEPT + '</b> lines to review, instead of ' + RF_BIG + ' lines that hid a bug.', run: function (a) {
        rfRow(a, 2, 0); rfGold(a, 'orig'); rfKept(a, 3);
      }, wait: 3400 },
      { line: [3, 17], say: 'Tests first, small steps, revert on red.', run: function (a) {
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
  var DB_STATUS = ['?', 'good', 'bad'];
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
    a.text('ca2-db-cnt', 'test runs: <b>' + n + '</b> · suspects left: <b>' + (hi - lo - 1) + '</b>' +
      (done ? ' · first bad: <b>c' + hi + ' “' + DB_MSG[hi] + '”</b>' : ''));
    tone(a, 'ca2-db-cnt', done ? 'red' : 'purple');
  };
  var dbProbe = function (a, n) {
    var t = DB_TRACE[n - 1];
    dbState(a, n - 1);
    a.add('ca2-db-c' + t.mid, 'glow');
    a.later(500, function () { dbState(a, n); a.flash('ca2-db-c' + t.mid); });
  };

  S.push({
    level: 'mid', id: 'debugging-with-ai', title: 'Debugging with AI', pillar: 'Debugging', file: 'debug.py',
    tag: 'Don’t ask the AI to “fix the bug”. <b>Reproduce</b> it with a failing test, hand over <b>evidence</b> (output, logs), <b>bisect</b> to the change that broke it, then ask for the smallest fix.',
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
      I('ca2-db-rep', 30, 10, 'bug report: <b>“Checkout totals are wrong sometimes.”</b>', { cls: 'chip amber hidden' }) +
      I('ca2-db-vague', 280, 50, '<div class="hd">llm("fix the checkout bug")</div><div class="ca2-txt">Guess: “rounding looks fragile” → rewrites rounding in 3 files. The tests still pass, the bug stays, and now there is a 90-line diff to review.</div>',
        { w: 490, cls: 'card red hidden' }) +
      I('ca2-db-test', 30, 50, '<div class="hd">failing test</div>' +
        row('ca2-db-t0', 'shirt ' + money(DB_PRICE) + ' · sale ' + DB_SALE * 100 + '%', '', 'gray') +
        row('ca2-db-t1', 'coupon SAVE10 · ' + DB_CPN * 100 + '%', '', 'gray') +
        row('ca2-db-t2', 'want', money(DB_WANT), 'blue') +
        row('ca2-db-t3', 'got', money(DB_GOT), 'red'), { w: 230, cls: 'card red hidden' }) +
      I('ca2-db-log', 280, 50, '<div class="hd">checkout.log</div>' +
        row('ca2-db-l0', 'sale    -' + money(DB_PRICE * DB_SALE), '', 'gray') +
        row('ca2-db-l1', 'coupon  -' + money(DB_PRICE * DB_CPN), 'of ' + money(DB_PRICE) + '!', 'gray') +
        row('ca2-db-l2', 'total    ' + money(DB_GOT), '', 'gray'), { w: 240, cls: 'card blue hidden' }) +
      I('ca2-db-cause', 540, 50, '<div class="hd">ranked causes</div>' +
        row('ca2-db-k0', '1. coupon on old price', '', 'gray') +
        row('ca2-db-k1', '2. float rounding', '', 'gray') +
        row('ca2-db-k2', '3. stale price cache', '', 'gray'), { w: 230, cls: 'card purple hidden' }) +
      I('ca2-db-tl', 30, 204, 'commits since the last good release', { cls: 'label hidden' }) +
      DB_MSG.map(function (_, i) {
        return I('ca2-db-c' + i, DB_X(i), 226, '<span>c' + i + '</span><small id="ca2-db-c' + i + 's">?</small>', { w: 70, h: 46, cls: 'ca2-cm gray hidden' });
      }).join('') +
      I('ca2-db-lo', DB_X(0) - 6, 278, '▲ lo', { w: 82, cls: 'ca2-tiny ca2-center green hidden' }) +
      I('ca2-db-hi', DB_X(DB_N - 1) - 6, 278, '▲ hi', { w: 82, cls: 'ca2-tiny ca2-center red hidden' }) +
      I('ca2-db-cnt', 30, 304, '–', { w: 740, cls: 'ca2-cnt purple hidden' }) +
      I('ca2-db-fix', 30, 332, '–', { w: 740, cls: 'ca2-note green hidden' }) +
      moral('ca2-db-moral', 'Reproduce, gather evidence, narrow it down, then fix'),
    steps: [
      { line: [0], say: 'A vague report. Asking the AI to “fix the checkout bug” makes it <b>guess</b>, and a confident guess can rewrite code that was fine.', run: function (a) {
        a.show('ca2-db-rep ca2-db-vague');
      }, wait: 3200 },
      { line: [1, 2, 3, 4], say: 'First <b>reproduce</b> it with one small failing test. A 50.00 shirt, 20% sale, 10% coupon should cost ' + money(DB_PRICE) + ' × 0.8 × 0.9 = <b>' + money(DB_WANT) + '</b>. It costs <b>' + money(DB_GOT) + '</b>.', run: function (a) {
        a.hide('ca2-db-vague');
        a.show('ca2-db-test');
        a.flash('ca2-db-t3');
      }, wait: 3600 },
      { line: [6, 7], say: 'Then collect <b>evidence</b>: the test output plus the log. The coupon took ' + money(DB_PRICE * DB_CPN) + ' off the <b>old</b> price, ' + money(DB_PRICE) + ', not the sale price.', run: function (a) {
        a.hide('ca2-db-vague');
        a.show('ca2-db-log');
        tone(a, 'ca2-db-l1', 'amber');
      }, wait: 3400 },
      { line: [8], say: 'With real evidence, the model can rank causes. Cause #1 matches the log line. But <b>which change</b> broke it?', run: function (a) {
        a.show('ca2-db-cause');
        tone(a, 'ca2-db-k0', 'green'); a.text('ca2-db-k0m', '✓');
        a.add('ca2-db-k1 ca2-db-k2', 'dim');
      }, wait: 3200 },
      { line: [10, 11, 12], say: 'The last release, c0, was good; today, c' + (DB_N - 1) + ', is bad. <b>' + DB_LINEAR + '</b> commits in between are suspects.', run: function (a) {
        a.show('ca2-db-tl ca2-db-cnt ca2-db-lo ca2-db-hi'); a.show(dbC);
        dbState(a, 0);
      }, wait: 3000 },
      { line: [13, 14, 15, 17, 18], say: '<b>Bisect</b>: test the middle commit, c' + DB_TRACE[0].mid + '. It passes, so the bug came later. Half the suspects are gone.', run: function (a) {
        dbProbe(a, 1);
      }, wait: 3000 },
      { line: [13, 14, 15, 16], say: 'Test c' + DB_TRACE[1].mid + ': it fails. The bug is at c' + DB_TRACE[1].mid + ' or before.', run: function (a) {
        dbProbe(a, 2);
      }, wait: 2800 },
      { line: [14, 15, 16, 19], say: 'Test c' + DB_TRACE[2].mid + ': fails. First bad commit: <b>c' + DB_FIRST_BAD + ' “' + DB_MSG[DB_FIRST_BAD] + '”</b>, found in <b>' + DB_TRACE.length + '</b> test runs instead of up to ' + DB_LINEAR + '.', run: function (a) {
        dbProbe(a, 3);
      }, wait: 3600 },
      { line: [21, 22, 23], say: 'Now ask for the <b>smallest fix</b>, with the culprit diff and the evidence. The test passes, and it stays in the suite so this bug cannot come back quietly.', run: function (a) {
        a.show('ca2-db-fix');
        a.text('ca2-db-fix', '✓ fix in c' + DB_FIRST_BAD + ': <code>coupon = price * 0.10</code> → <code>coupon = sale_price * 0.10</code> · test now gets <b>' + money(DB_WANT) + '</b>');
        tone(a, 'ca2-db-t3', 'green'); a.text('ca2-db-t3m', money(DB_WANT)); tone(a, 'ca2-db-test', 'green');
      }, wait: 3600 },
      { line: [1, 6, 10, 23], say: 'Evidence beats guesses, for people and for AI.', run: function (a) {
        a.show('ca2-db-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'coding-agent-loop': {
      facts: [
        ['The loop', 'Read the relevant files → plan → edit with a small diff → run tests or the build → read the errors → edit again'],
        ['Feedback', 'Tests, type checks, linters and the compiler give the agent real signals; without them it can only guess that the code works'],
        ['Stop rule', 'Done when the checks pass; stopped after <code>max_rounds</code> with the errors handed back to a person'],
        ['Context', 'Each round adds errors and files to the context, so long loops get slower and costlier; small tasks loop faster']
      ],
      pitfalls: [
        'No tests in the repo: the agent declares success because the code “looks right”.',
        'Letting the agent edit or delete a failing test to make the run green.',
        'Huge tasks in one loop: many files change at once and one failure is hard to trace.'
      ],
      uses: [
        'Small features and bug fixes with a clear test to pass.',
        'Fixing type errors, lint warnings or a broken build after a dependency update.',
        'Writing the missing tests for a module, then running them until they are green.'
      ],
      interview: [
        { q: 'What makes a coding agent different from autocomplete?', a: 'Autocomplete suggests text once. An agent works in a loop: it reads files, plans, edits, runs commands such as the tests, reads the output and edits again until a check passes or it hits a limit.' },
        { q: 'Why should the tests, not the model, decide when the task is done?', a: 'The model can be confidently wrong. A passing test suite is outside evidence that the behaviour is right, and a failing test gives a precise error to fix in the next round.' },
        { q: 'How do you keep an agent loop safe and bounded?', a: 'Cap the rounds and time, keep each task small, forbid changes to tests unless asked, run it in a workspace you can throw away, and review the final diff yourself.' }
      ]
    },

    'project-instructions': {
      facts: [
        ['Project instruction file', 'A short text file in the repo (for example <code>PROJECT_RULES.md</code>) that the coding assistant reads at the start of every session'],
        ['Layered', 'A root file holds team-wide rules; files in sub-folders add local rules for that part of the code'],
        ['Always-on cost', 'Its tokens are sent with every request, so every line should earn its place'],
        ['What belongs', 'Build and test commands, code style that tools don’t enforce, folders not to touch, how to run things locally']
      ],
      pitfalls: [
        'Pasting whole wikis or design docs: the rules crowd out the code the agent needs to read.',
        'Putting secrets, tokens or customer data in the file; it is in git and in every prompt.',
        'Letting it go stale: rules that contradict the code confuse the agent more than no rules.'
      ],
      uses: [
        'Teaching the agent the exact test and lint commands of a repo.',
        'Recording conventions the agent keeps breaking (money types, logging, error handling).',
        'Marking generated code or vendored folders as “do not edit”.'
      ],
      interview: [
        { q: 'Why does a coding agent need a project instruction file?', a: 'The model only knows what is in its context. Team conventions, commands and no-go areas are not visible from one file, so writing them down once stops the agent from guessing and stops you repeating them in chat.' },
        { q: 'What should you leave out of it?', a: 'Secrets, long documentation (link to it instead), and anything the code or tools already enforce. Keep it short because it is paid for on every request and competes with code for the context budget.' },
        { q: 'How do you keep it useful over time?', a: 'Review it in pull requests like code, add a rule when you correct the agent twice for the same thing, and delete rules that no longer match the codebase.' }
      ]
    },

    'refactoring-with-ai': {
      facts: [
        ['Refactor', 'Change the structure of code without changing what it does'],
        ['Characterization tests', 'Tests that record what the code does today (right or wrong) so any change in behaviour shows up'],
        ['Small steps', 'One move per change (extract, rename, move), each run against the tests and committed on its own'],
        ['Revert on red', 'If a step breaks a test, throw that step away and redo it smaller, rather than patching on top']
      ],
      pitfalls: [
        'Asking for a “clean rewrite”: the AI quietly changes edge cases while making the code prettier.',
        'Refactoring and changing behaviour in the same commit, so reviewers cannot tell which is which.',
        'No tests around the code before you start, so nothing tells you when behaviour moved.'
      ],
      uses: [
        'Splitting a long legacy function into small named helpers.',
        'Renaming across a codebase, or moving code into a new module.',
        'Replacing a deprecated library call everywhere, one file per commit.'
      ],
      interview: [
        { q: 'How do you refactor legacy code that has no tests?', a: 'First write characterization tests that pin its current outputs on realistic inputs, including odd cases. Then refactor in small steps and run those tests after each one.' },
        { q: 'Why are small diffs safer than one big AI rewrite?', a: 'A small diff is easy to review, a failing test points at a few lines, and you can revert one step without losing the others. A big rewrite hides behaviour changes among many lines.' },
        { q: 'What should you tell the AI when asking for a refactor?', a: 'Exactly which move to make, that behaviour must not change, which tests must still pass, and to change nothing else. Then check the diff for anything outside that scope.' }
      ]
    },

    'debugging-with-ai': {
      facts: [
        ['Reproduce first', 'A small failing test turns a vague report into a precise, repeatable target'],
        ['Evidence', 'Error messages, stack traces, logs and the failing input let the model reason instead of guess'],
        ['Bisect', 'Binary search over commits between a known-good and a known-bad version: about log₂(n) test runs'],
        ['Regression test', 'Keep the reproducing test after the fix so the same bug cannot return unnoticed']
      ],
      pitfalls: [
        '“Fix the bug” with no repro or logs: the model rewrites plausible-looking code and the bug stays.',
        'Accepting a fix that changes many files when one line was wrong.',
        'Removing the failing assertion instead of fixing the cause.'
      ],
      uses: [
        'Finding which commit or dependency update broke a feature.',
        'Explaining a stack trace or a strange log line in unfamiliar code.',
        'Writing the minimal failing test from a user’s bug report.'
      ],
      interview: [
        { q: 'How do you use an AI assistant to debug effectively?', a: 'Reproduce the bug with a failing test, give the assistant the test output, relevant logs and code, ask it to rank likely causes, check the top ones with logs or experiments, then ask for the smallest fix and keep the test.' },
        { q: 'How does bisecting find a bad commit quickly?', a: 'It tests the commit halfway between the last known-good and first known-bad versions, then keeps the half that still contains the change. Seven suspect commits need three test runs instead of up to seven.' },
        { q: 'Why keep the reproducing test after the fix?', a: 'It becomes a regression test: if a later change brings the bug back, the test fails at once instead of a customer finding it.' }
      ]
    }
  });
})();
