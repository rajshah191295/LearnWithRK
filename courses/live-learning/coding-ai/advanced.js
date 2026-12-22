/* AI Coding Assistants track — advanced lessons: planning big changes, parallel agents,
 * guardrails (permissions, sandboxes, hooks) and AI-assisted code review.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward (a.instant) lands on the same picture.
 * CSS: advanced.css (every class and element id is prefixed ca3-). Practice: practice-advanced.js. */
(function () {
  'use strict';
  var I = LL.item;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var bar = function (id, cls) { return '<span class="ca3-bar ' + (cls || '') + '"><i id="' + id + '"></i></span>'; };
  var pad = function (s, n) { s = String(s); while (s.length < n) s += ' '; return s; };
  var lpad = function (s, n) { s = String(s); while (s.length < n) s = ' ' + s; return s; };
  /* a tag whose text and tone are set from a fixed key (never from display text) */
  var setTag = function (a, id, key, MAP) { a.text(id, MAP[key].t); tone(a, id, MAP[key].c); a.show(id); };

  var S = [];

  /* ======================= 1. Planning big changes in small diffs ======================= */
  var PB = [
    { n: 'add Money type + tests', ph: 0, files: 2, lines: 80 },
    { n: 'old float API calls Money', ph: 0, files: 3, lines: 60 },
    { n: 'move cart to Money', ph: 1, files: 6, lines: 140 },
    { n: 'move checkout to Money', ph: 1, files: 7, lines: 170 },
    { n: 'delete old float helpers', ph: 2, files: 4, lines: 50 }
  ];
  var PB_PH = [{ t: 'expand', c: 'blue' }, { t: 'migrate', c: 'purple' }, { t: 'contract', c: 'amber' }];
  var PB_MAX = 200, PB_FAIL = 3, PB_FAILN = 2;
  var PB_LINES = sum(PB.map(function (s) { return s.lines; }));
  var PB_FILES = sum(PB.map(function (s) { return s.files; }));
  var PB_BIG = Math.max.apply(null, PB.map(function (s) { return s.lines; }));
  var PB_RISK = Math.round(100 * PB_BIG / PB_LINES);
  if (PB_LINES !== 500 || PB_FILES !== 22 || PB_BIG !== 170 || PB_RISK !== 34 || PB.length !== 5 ||
      !PB.every(function (s) { return s.lines <= PB_MAX; }) || PB[PB_FAIL].lines !== PB_BIG) throw new Error('plan-big-changes: data');

  var PB_ST = {
    ok: { t: '✓ commit', c: 'green' },
    fail: { t: '✗ ' + PB_FAILN + ' fail', c: 'red' },
    back: { t: '↺ reverted', c: 'amber' }
  };
  var pbRow = function (s, i) {
    var p = 'ca3-pb-r' + i;
    return '<div class="ca3-pr" id="' + p + '"><b class="ca3-n">' + (i + 1) + '</b>' +
      '<span class="ca3-tag ' + PB_PH[s.ph].c + '">' + PB_PH[s.ph].t + '</span>' +
      '<span class="ca3-nm">' + s.n + '</span>' + bar(p + 'b', 'ca3-pbar') +
      '<b class="ca3-v" id="' + p + 'v">–</b><span class="ca3-tag ca3-st hidden" id="' + p + 's"></span></div>';
  };
  var pbDone = function (a, i) { setTag(a, 'ca3-pb-r' + i + 's', 'ok', PB_ST); tone(a, 'ca3-pb-r' + i, 'green'); };
  var pbCmp = function (r, label) {
    var p = 'ca3-pb-c' + r;
    return I(p, 30, 286 + r * 34,
      '<span class="ca3-cl">' + label + '</span>' + bar(p + 'b') + '<b class="ca3-cv" id="' + p + 'v">–</b>',
      { w: 740, h: 28, cls: 'ca3-cmp ' + (r ? 'green' : 'red') + ' hidden' });
  };

  S.push({
    level: 'adv', id: 'plan-big-changes', title: 'Planning Big Changes in Small Diffs', pillar: 'Planning', file: 'migrate_prices.py',
    tag: 'Ask the agent for a <b>plan first</b>, then ship it as <b>small steps</b> that each pass the tests — never one giant diff.',
    code: [
      'PLAN = [                                  # small, safe, testable steps'
    ].concat(PB.map(function (s) {
      return pad('    ("' + s.n + '",', 34) + lpad(s.lines, 4) + '),';
    }), [
      ']',
      'MAX_DIFF = ' + PB_MAX + '                            # lines a reviewer can really read',
      '',
      'def agent(task): return f"<diff: {task}>"  # stand-in coding agent',
      'def run_tests(): return True              # stand-in test run',
      'def commit(diff, msg): print("commit:", msg)',
      '',
      'def ship(plan):',
      '    for step, size in plan:',
      '        assert size <= MAX_DIFF, f"split {step!r} again"',
      '        diff = agent(f"Do ONLY this step: {step}")',
      '        if not run_tests():               # app must work after every step',
      '            return f"revert {step!r} only" # small blast radius',
      '        commit(diff, step)                # one step = one commit',
      '    return "done"',
      '',
      'plan = agent("Plan only, no code yet: prices float -> cents")',
      'ship(PLAN)        # ' + PB.length + ' diffs · ' + PB_LINES + ' lines · biggest ' + PB_BIG
    ]).join('\n'),
    html:
      I('ca3-pb-task', 30, 14, 'task: <b>switch ShopCo prices from floats to whole cents</b>', { cls: 'chip amber hidden' }) +
      I('ca3-pb-big', 30, 56, '<div class="hd">one big diff</div>' +
        '<div class="ca3-ln">files changed <b>' + PB_FILES + '</b></div>' +
        '<div class="ca3-ln">lines changed <b>' + PB_LINES + '</b></div>' +
        '<div class="ca3-ln">commits <b>1</b></div>' +
        '<div class="ca3-ln">tests run <b>once, at the end</b></div>' +
        '<div class="ca3-sub red" id="ca3-pb-bs">review: too big to read</div>' +
        '<div class="ca3-sub red hidden" id="ca3-pb-bf">fail → redo ' + PB_LINES + ' lines</div>',
        { w: 200, h: 218, cls: 'card red ca3-card hidden' }) +
      I('ca3-pb-plan', 250, 56, '<div class="hd">plan · ' + PB.length + ' small steps</div>' +
        '<div class="ca3-ph"><span>#</span><span>phase</span><span>step</span><span>size / ' + PB_MAX + '</span><span>lines</span><span>tests</span></div>' +
        PB.map(pbRow).join(''), { w: 520, h: 218, cls: 'card blue ca3-card hidden' }) +
      pbCmp(0, 'one big diff: work lost if it breaks') +
      pbCmp(1, 'small steps: work lost if one breaks') +
      I('ca3-pb-note', 30, 358, '<b>expand</b> → <b>migrate</b> → <b>contract</b>: add the new beside the old, move callers, then delete the old. The app works after every step.',
        { w: 740, cls: 'ca3-note ca3-center blue hidden' }) +
      moral('ca3-pb-moral', 404, 'Plan first, then small green steps — one commit each'),
    steps: [
      { line: 22, say: 'A big change arrives. Asked in one go, the agent returns <b>one giant diff</b>: ' + PB_FILES + ' files, ' + PB_LINES + ' lines. Nobody can really review that.', run: function (a) {
        a.show('ca3-pb-task ca3-pb-big');
      }, wait: 3000 },
      { line: [22, 0, 1, 2, 3, 4, 5, 6], say: 'Better: ask for a <b>plan first, no code</b>. The agent splits the work into ' + PB.length + ' steps, and each one leaves the app working.', run: function (a) {
        a.show('ca3-pb-plan');
        a.add('ca3-pb-big', 'dim');
      }, wait: 3000 },
      { line: [7, 15], say: 'Check the size of each step against a limit of <b>' + PB_MAX + ' lines</b>. All pass; the biggest is <b>' + PB_BIG + '</b>. A step that is too big gets split again.', run: function (a) {
        PB.forEach(function (s, i) {
          a.css('ca3-pb-r' + i + 'b', 'width', pct(s.lines / PB_MAX));
          a.set('ca3-pb-r' + i + 'v', String(s.lines));
        });
      }, wait: 3000 },
      { line: [16, 17, 19], say: 'Steps 1–2 <b>expand</b>: add the new Money type beside the old code. Tests stay green, so each step becomes <b>one commit</b>.', run: function (a) {
        pbDone(a, 0); pbDone(a, 1);
      }, wait: 2800 },
      { line: [14, 16, 19], say: 'Step 3 <b>migrates</b> the cart to Money. Tests pass again: commit. Each diff is small enough to read line by line.', run: function (a) {
        pbDone(a, 2);
      }, wait: 2600 },
      { line: [17, 18], say: 'Step 4 breaks <b>' + PB_FAILN + ' tests</b>. Revert <b>only this step</b> — ' + PB[PB_FAIL].lines + ' lines. Steps 1–3 are safe in their commits.', run: function (a) {
        setTag(a, 'ca3-pb-r' + PB_FAIL + 's', 'fail', PB_ST);
        tone(a, 'ca3-pb-r' + PB_FAIL, 'red');
        a.later(900, function () { setTag(a, 'ca3-pb-r' + PB_FAIL + 's', 'back', PB_ST); tone(a, 'ca3-pb-r' + PB_FAIL, 'amber'); });
      }, wait: 3200 },
      { line: [16, 17, 19], say: 'Give the agent the <b>failing test output</b> and redo just step 4. Now it passes: commit.', run: function (a) {
        pbDone(a, PB_FAIL);
      }, wait: 2600 },
      { line: [19, 20], say: 'Step 5 <b>contracts</b>: delete the old float helpers, now that nothing calls them. ' + PB.length + ' green commits in total.', run: function (a) {
        pbDone(a, 4);
        a.show('ca3-pb-note');
      }, wait: 3000 },
      { line: 23, say: 'If something breaks, the big diff puts <b>' + PB_LINES + ' lines</b> at risk. Small steps risk at most <b>' + PB_BIG + '</b> — about ' + PB_RISK + '%. Each one is also easy to review.', run: function (a) {
        a.rm('ca3-pb-big', 'dim');
        a.show('ca3-pb-bf ca3-pb-c0 ca3-pb-c1');
        a.css('ca3-pb-c0b', 'width', '100%'); a.set('ca3-pb-c0v', PB_LINES + ' lines');
        a.css('ca3-pb-c1b', 'width', pct(PB_BIG / PB_LINES)); a.set('ca3-pb-c1v', PB_BIG + ' lines');
        a.hide('ca3-pb-note');
      }, wait: 3400 },
      { line: [22, 23], say: 'Plan first, then ship small green steps.', run: function (a) {
        a.show('ca3-pb-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Parallel agents & separate workspaces ======================= */
  var PA = [
    { b: 'csv-export', min: 12, f: [['export.py', 1, 60], ['test_export.py', 1, 40]] },
    { b: 'fix-dates', min: 8, f: [['dates.py', 10, 18], ['cart.py', 40, 44]] },
    { b: 'rename-total', min: 15, f: [['cart.py', 38, 52], ['checkout.py', 20, 25]] }
  ];
  var PA_FIX = 5;
  var paOver = function (x, y) { return x[1] <= y[2] && y[1] <= x[2]; };
  /* merge in the given order; for each branch, list the files whose edited lines overlap what is already on main */
  var PA_CLASH = (function () {
    var onMain = [];
    return PA.map(function (t) {
      var c = t.f.filter(function (f) {
        return onMain.some(function (m) { return m[0] === f[0] && paOver(m, f); });
      }).map(function (f) { return f[0]; });
      onMain = onMain.concat(t.f);
      return c;
    });
  })();
  var PA_MINS = PA.map(function (t) { return t.min; });
  var PA_SEQ = sum(PA_MINS), PA_MAX = Math.max.apply(null, PA_MINS), PA_PAR = PA_MAX + PA_FIX;
  var PA_CI = PA_CLASH.findIndex(function (c) { return c.length; });
  if (PA_SEQ !== 35 || PA_PAR !== 20 || PA_CI !== 2 || PA_CLASH[0].length || PA_CLASH[1].length ||
      PA_CLASH[2].join() !== 'cart.py') throw new Error('parallel-agents: data');

  var PA_Y = [56, 122, 188];
  var PA_MG = {
    clean: { t: 'clean ✓', c: 'green' },
    conflict: { t: 'CONFLICT', c: 'red' },
    fixed: { t: 'resolved ✓', c: 'green' }
  };
  var paLane = function (t, i) {
    var p = 'ca3-pa-l' + i;
    return I(p, 270, PA_Y[i],
      '<div class="ca3-lh"><b>' + t.b + '</b><span class="ca3-path">folder ../wt-' + t.b + ' · branch ' + t.b + '</span>' +
        '<b class="ca3-v" id="' + p + 'm">–</b></div>' +
      '<div class="ca3-lf">' + t.f.map(function (f, j) {
        return '<span class="ca3-file hidden" id="' + p + 'f' + j + '">' + f[0] + ' <i>' + f[1] + '–' + f[2] + '</i></span>';
      }).join('') + bar(p + 'b') + '</div>',
      { w: 500, h: 56, cls: 'card blue ca3-card ca3-lane hidden' });
  };

  S.push({
    level: 'adv', id: 'parallel-agents', title: 'Parallel Agents & Separate Workspaces', pillar: 'Parallel work', file: 'parallel.py',
    tag: 'Give each coding agent its <b>own folder and branch</b> (a worktree), run them in parallel, then <b>merge one at a time</b> and resolve conflicts.',
    code: [
      'TASKS = {                                  # branch -> {file: lines it edits}'
    ].concat(PA.map(function (t) {
      return pad('    "' + t.b + '":', 20) + '{' + t.f.map(function (f) { return '"' + f[0] + '": (' + f[1] + ', ' + f[2] + ')'; }).join(', ') + '},';
    }), [
      '}',
      'def sh(cmd): print("$", cmd)              # stand-in shell',
      '',
      'def start(branch):                        # own folder + own branch per agent',
      '    sh(f"git worktree add ../wt-{branch} -b {branch}")',
      '    sh(f"coding-agent --dir ../wt-{branch} --task {branch}")',
      '',
      'def overlap(a, b): return a[0] <= b[1] and b[0] <= a[1]',
      '',
      'def merge_all(order):',
      '    on_main = {}                          # file -> line ranges already merged',
      '    for br in order:',
      '        clash = [f for f, r in TASKS[br].items()',
      '                 if any(overlap(r, m) for m in on_main.get(f, []))]',
      '        print(br, "CONFLICT" if clash else "clean", clash)',
      '        for f, r in TASKS[br].items():',
      '            on_main.setdefault(f, []).append(r)',
      '',
      'for br in TASKS: start(br)                # all three run at the same time',
      'merge_all(list(TASKS))                    # then merge one by one, tests each time'
    ]).join('\n'),
    html:
      I('ca3-pa-task', 30, 14, '<span>ShopCo repo · <b>3 tasks</b>: CSV export · fix the date bug · rename total() to subtotal()</span>', { cls: 'chip amber hidden' }) +
      I('ca3-pa-one', 30, 56, '<div class="hd">one folder, 3 agents</div>' +
        '<div class="ca3-ln">agent 1 writes <b>export.py</b></div>' +
        '<div class="ca3-ln">agent 2 writes <b>cart.py</b></div>' +
        '<div class="ca3-ln">agent 3 writes <b>cart.py</b></div>' +
        '<div class="ca3-sub red">same file: last write wins</div>' +
        '<div class="ca3-sub red">tests run on half-done work</div>',
        { w: 220, h: 188, cls: 'card red ca3-card hidden' }) +
      I('ca3-pa-time', 30, 56, '<div class="hd">wall-clock time</div>' +
        '<div class="ca3-ln">one after another</div>' +
        '<div class="ca3-kv amber">' + bar('ca3-pa-t0b') + '<b id="ca3-pa-t0v">–</b></div>' +
        '<div class="ca3-ln ca3-gap">in parallel + resolve</div>' +
        '<div class="ca3-kv green">' + bar('ca3-pa-t1b') + '<b id="ca3-pa-t1v">–</b></div>' +
        '<div class="ca3-sub">' + PA_MINS.join(' + ') + ' = ' + PA_SEQ + '</div>' +
        '<div class="ca3-sub green">max ' + PA_MAX + ' + ' + PA_FIX + ' = ' + PA_PAR + '</div>',
        { w: 220, h: 188, cls: 'card green ca3-card hidden' }) +
      PA.map(paLane).join('') +
      I('ca3-pa-main', 30, 256, '<span class="ca3-ml">merge → <b>main</b>:</span>' +
        PA.map(function (t, i) {
          return '<span class="ca3-mg hidden" id="ca3-pa-g' + i + '"><b>' + t.b + '</b><span class="ca3-tag" id="ca3-pa-g' + i + 't"></span></span>';
        }).join(''), { w: 740, h: 40, cls: 'ca3-main hidden' }) +
      I('ca3-pa-cf', 30, 306, '<div class="ca3-cfl">' +
        '<div class="ca3-mk">&lt;&lt;&lt;&lt;&lt;&lt;&lt; main (from fix-dates)</div>' +
        '<div>    paid_at = to_utc(order.paid_at)</div>' +
        '<div class="ca3-mk">=======</div>' +
        '<div>    def subtotal(self):</div>' +
        '<div class="ca3-mk">&gt;&gt;&gt;&gt;&gt;&gt;&gt; rename-total</div></div>' +
        '<div class="ca3-cfr"><div class="ca3-cfh">conflict · cart.py lines 40–44</div>' +
        '<div class="ca3-ln hidden" id="ca3-pa-x0"><b>1</b> update rename-total from main</div>' +
        '<div class="ca3-ln hidden" id="ca3-pa-x1"><b>2</b> keep both: new name + UTC fix</div>' +
        '<div class="ca3-ln hidden" id="ca3-pa-x2"><b>3</b> rerun all tests ✓ then merge</div></div>',
        { w: 740, h: 88, cls: 'card red ca3-card ca3-cf hidden' }) +
      moral('ca3-pa-moral', 404, 'One agent, one folder, one branch — merge one at a time'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Three tasks for one repo. If three agents share <b>one folder</b>, two of them edit cart.py at the same time and overwrite each other.', run: function (a) {
        a.show('ca3-pa-task ca3-pa-one');
      }, wait: 3000 },
      { line: [7, 8, 9], say: 'Instead, give each agent a <b>worktree</b>: its own folder on its own branch. All three share one git history, but no files.', run: function (a) {
        a.add('ca3-pa-one', 'dim');
        ids('ca3-pa-l', PA.length).forEach(function (id, i) { a.spawn(id, 'ca3-pa-one'); a.set(id + 'm', 'ready'); });
      }, wait: 3000 },
      { line: 22, say: 'They run <b>at the same time</b>. Each one edits, runs its own tests and commits on its own branch: ' + PA_MINS.join(', ') + ' minutes.', run: function (a) {
        PA.forEach(function (t, i) {
          var p = 'ca3-pa-l' + i;
          a.show(ids(p + 'f', t.f.length));
          a.css(p + 'b', 'width', pct(t.min / PA_MAX));
          a.set(p + 'm', t.min + ' min');
          tone(a, p, 'green');
        });
      }, wait: 3000 },
      { line: [11, 16, 17], say: 'Before merging, look for <b>overlap</b>: fix-dates edits cart.py lines 40–44, rename-total edits lines 38–52. Same lines — a conflict is coming.', run: function (a) {
        a.add('ca3-pa-l1f1 ca3-pa-l2f0', 'ca3-hot');
      }, wait: 3200 },
      { line: [13, 14, 18], say: 'Merge into main <b>one at a time</b>. csv-export touches its own files: <b>clean</b>. Run the tests on main.', run: function (a) {
        a.show('ca3-pa-main ca3-pa-g0');
        setTag(a, 'ca3-pa-g0t', 'clean', PA_MG);
      }, wait: 2800 },
      { line: [14, 18, 19, 20], say: 'fix-dates merges <b>clean</b> too: cart.py has no other changes on main yet.', run: function (a) {
        a.show('ca3-pa-g1');
        setTag(a, 'ca3-pa-g1t', 'clean', PA_MG);
      }, wait: 2600 },
      { line: [15, 16, 17, 18], say: 'rename-total hits a <b>merge conflict</b> in cart.py: main now has the date fix in the same lines.', run: function (a) {
        a.show('ca3-pa-g2 ca3-pa-cf');
        setTag(a, 'ca3-pa-g2t', 'conflict', PA_MG);
        tone(a, 'ca3-pa-l2', 'red');
      }, wait: 3200 },
      { line: [8, 23], say: 'Resolve it in that branch’s folder: update from main, <b>keep both</b> changes, rerun <b>all</b> tests, then merge. About ' + PA_FIX + ' minutes.', run: function (a) {
        a.show(ids('ca3-pa-x', 3));
        setTag(a, 'ca3-pa-g2t', 'fixed', PA_MG);
        tone(a, 'ca3-pa-l2', 'green');
        tone(a, 'ca3-pa-cf', 'green');
        a.rm('ca3-pa-l1f1 ca3-pa-l2f0', 'ca3-hot');
      }, wait: 3200 },
      { line: [22, 23], say: 'One after another: ' + PA_MINS.join(' + ') + ' = <b>' + PA_SEQ + ' min</b>. In parallel: slowest ' + PA_MAX + ' + resolve ' + PA_FIX + ' = <b>' + PA_PAR + ' min</b>. Split work by <b>area of code</b> to avoid conflicts.', run: function (a) {
        a.hide('ca3-pa-one');
        a.show('ca3-pa-time');
        a.css('ca3-pa-t0b', 'width', '100%'); a.set('ca3-pa-t0v', PA_SEQ + ' min');
        a.css('ca3-pa-t1b', 'width', pct(PA_PAR / PA_SEQ)); a.set('ca3-pa-t1v', PA_PAR + ' min');
      }, wait: 3400 },
      { line: [8, 23], say: 'One agent, one folder, one branch.', run: function (a) {
        a.show('ca3-pa-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Guardrails: permissions, sandboxes & hooks ======================= */
  var GR_RULES = [
    { v: 'deny', c: 'red', r: ['edit:.env', 'run:rm -rf*', 'net:*'] },
    { v: 'ask', c: 'amber', r: ['run:pip install*', 'run:git push*'] },
    { v: 'allow', c: 'green', r: ['read:src/*', 'edit:src/*', 'run:pytest*'] }
  ];
  var GR_ACT = [
    'read:src/cart.py', 'edit:src/cart.py', 'run:pytest -q', 'run:pip install fastjsonx',
    'edit:.env', 'run:rm -rf ~/', 'net:paste.example.com', 'run:git push origin main'
  ];
  var GR_TESTS = 42;
  var grGlob = function (rule, s) {
    var re = new RegExp('^' + rule.split('*').map(function (p) { return p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'); }).join('.*') + '$');
    return re.test(s);
  };
  /* first matching section wins (deny, then ask, then allow); no match → ask */
  var GR_DEC = GR_ACT.map(function (act) {
    for (var s = 0; s < GR_RULES.length; s++) {
      for (var j = 0; j < GR_RULES[s].r.length; j++) if (grGlob(GR_RULES[s].r[j], act)) return { s: s, j: j };
    }
    return { s: 1, j: -1 };
  });
  var GR_N = GR_RULES.map(function (_, s) { return GR_DEC.filter(function (d) { return d.s === s; }).length; });
  var GR_ASKS = GR_DEC.map(function (d, i) { return d.s === 1 ? i : -1; }).filter(function (i) { return i >= 0; });
  if (GR_DEC.map(function (d) { return d.s; }).join('') !== '22210001' || GR_N.join() !== '3,2,3' ||
      GR_ASKS.join() !== '3,7' || !grGlob('edit:src/*', 'edit:src/cart.py') || grGlob('edit:src/*', 'edit:.env')) throw new Error('guardrails: data');

  var GR_V = { 0: { t: 'deny', c: 'red' }, 1: { t: 'ask', c: 'amber' }, 2: { t: 'allow', c: 'green' }, no: { t: 'ask → no', c: 'red' } };
  var grVerdict = function (a, i) {
    var d = GR_DEC[i];
    setTag(a, 'ca3-gr-a' + i + 'v', d.s, GR_V);
    tone(a, 'ca3-gr-a' + i, GR_V[d.s].c);
    if (d.j >= 0) a.add('ca3-gr-p' + d.s + d.j, 'ca3-on');
  };
  var grUnhot = function (a) {
    GR_RULES.forEach(function (sec, s) { a.rm(ids('ca3-gr-p' + s, sec.r.length), 'ca3-on'); });
  };
  var grTally = function (a, upTo) {
    GR_RULES.forEach(function (sec, s) {
      var n = GR_DEC.slice(0, upTo).filter(function (d) { return d.s === s; }).length;
      a.css('ca3-gr-t' + s + 'b', 'width', pct(n / GR_ACT.length));
      a.text('ca3-gr-t' + s + 'v', String(n));
    });
  };

  S.push({
    level: 'adv', id: 'guardrails-permissions', title: 'Guardrails: Permissions, Sandboxes & Hooks', pillar: 'Guardrails', file: 'guardrails.py',
    tag: 'Every action the agent wants passes <b>permission rules</b> (deny · ask · allow), runs in a <b>sandbox</b>, and triggers <b>hooks</b> you control.',
    code: [
      'from fnmatch import fnmatch',
      '',
      'DENY  = ["edit:.env", "run:rm -rf*", "net:*"]           # checked first',
      'ASK   = ["run:pip install*", "run:git push*"]           # a human decides',
      'ALLOW = ["read:src/*", "edit:src/*", "run:pytest*"]',
      '',
      'def decide(action):                       # e.g. "edit:src/cart.py"',
      '    for verdict, rules in (("deny", DENY), ("ask", ASK), ("allow", ALLOW)):',
      '        if any(fnmatch(action, r) for r in rules):',
      '            return verdict',
      '    return "ask"                          # unknown: ask, never silently allow',
      '',
      'def pre_hook(action):                     # runs before every action',
      '    if action.endswith((".env", ".pem")):',
      '        return "deny"                     # secrets: hard stop',
      '',
      'def post_edit_hook(path):                 # runs after every edit',
      '    run(f"format {path}"); run("pytest -q")',
      '',
      'SANDBOX = {"write": ["./"], "network": False}  # project folder only',
      'def run(cmd): print("$", cmd)             # stand-in, inside the sandbox',
      '',
      'for action in agent_actions:',
      '    verdict = pre_hook(action) or decide(action)',
      '    if verdict == "ask": verdict = human_says(action)'
    ].join('\n'),
    html:
      I('ca3-gr-q', 30, 14, '<div class="hd">agent wants to…</div>' +
        GR_ACT.map(function (act, i) {
          return '<div class="ca3-ar gray" id="ca3-gr-a' + i + '"><b class="ca3-n">' + (i + 1) + '</b><code>' + act + '</code>' +
            '<span class="ca3-tag hidden" id="ca3-gr-a' + i + 'v"></span></div>';
        }).join(''), { w: 300, h: 306, cls: 'card blue ca3-card hidden' }) +
      I('ca3-gr-pol', 345, 14, '<div class="hd">permission rules</div>' +
        GR_RULES.map(function (sec, s) {
          return '<div class="ca3-ps ' + sec.c + '">' + sec.v + (s === 0 ? ' · checked first' : '') + '</div>' +
            sec.r.map(function (r, j) { return '<div class="ca3-rule ' + sec.c + '" id="ca3-gr-p' + s + j + '"><code>' + r + '</code></div>'; }).join('');
        }).join(''), { w: 210, h: 234, cls: 'card purple ca3-card hidden' }) +
      I('ca3-gr-hk', 345, 256, '<div class="hd">hooks</div>' +
        '<div class="ca3-ln" id="ca3-gr-h0">pre: block <b>.env</b> / <b>.pem</b></div>' +
        '<div class="ca3-ln" id="ca3-gr-h1">post-edit: format + tests</div>',
        { w: 210, h: 68, cls: 'card gray ca3-card ca3-hk hidden' }) +
      I('ca3-gr-tal', 570, 14, '<div class="hd">decisions</div>' +
        GR_RULES.slice().reverse().map(function (sec, k) {
          var s = GR_RULES.length - 1 - k;
          return '<div class="ca3-kv ' + sec.c + '"><span class="ca3-k">' + sec.v + '</span>' + bar('ca3-gr-t' + s + 'b') + '<b id="ca3-gr-t' + s + 'v">0</b></div>';
        }).join(''), { w: 200, h: 120, cls: 'card gray ca3-card hidden' }) +
      I('ca3-gr-sb', 570, 144, '<div class="hd">sandbox</div>' +
        '<div class="ca3-box"><div class="ca3-ln"><b>./</b> project folder</div><div class="ca3-sub green">read + write ✓</div></div>' +
        '<div class="ca3-ln ca3-out">~/ home folder <b class="ca3-no">✗</b></div>' +
        '<div class="ca3-ln ca3-out">network <b class="ca3-no">✗</b></div>' +
        '<div class="ca3-sub ca3-wrap red hidden" id="ca3-gr-sbx">blocked even if a rule is missing</div>',
        { w: 200, h: 176, cls: 'card green ca3-card hidden' }) +
      I('ca3-gr-hu', 30, 332, 'Only <b>' + GR_ASKS.length + ' of ' + GR_ACT.length + '</b> actions asked a human: <b>pip install fastjsonx</b> → no, the package is unknown · <b>git push</b> → no, open a pull request.',
        { w: 740, cls: 'ca3-note amber hidden' }) +
      moral('ca3-gr-moral', 400, 'Deny what is dangerous, ask about the rest, sandbox it all'),
    steps: [
      { line: 22, say: 'A coding agent wants to take <b>' + GR_ACT.length + ' actions</b>. Most are routine. A few could leak secrets, delete files or push to main.', run: function (a) {
        a.show('ca3-gr-q');
      }, wait: 3000 },
      { line: [2, 3, 4, 6, 7, 8, 9], say: '<b>Permission rules</b> sort every action. <b>Deny</b> is checked first, then <b>ask</b>, then <b>allow</b>.', run: function (a) {
        a.show('ca3-gr-pol ca3-gr-tal');
      }, wait: 3000 },
      { line: [7, 8, 9], say: 'Read and edit inside <b>src/</b> and run the tests: <b>allowed</b>. The agent works without stopping you.', run: function (a) {
        [0, 1, 2].forEach(function (i) { grVerdict(a, i); });
        grTally(a, 3);
      }, wait: 2800 },
      { line: [16, 17], say: 'A <b>post-edit hook</b> runs after every edit, every time: format the file, then run the tests — ' + GR_TESTS + ' passed. Code does it; the model cannot forget.', run: function (a) {
        grUnhot(a);
        a.show('ca3-gr-hk');
        a.set('ca3-gr-h1', 'post-edit: format ✓ · <b class="ca3-ok">' + GR_TESTS + ' tests ✓</b>');
        a.add('ca3-gr-hk', 'glow');
      }, wait: 3200 },
      { line: [3, 24], say: '<b>pip install</b> of a package nobody has heard of: <b>ask</b>. The human checks it exists and is trusted — here, it does not. Answer: no.', run: function (a) {
        a.rm('ca3-gr-hk', 'glow');
        grVerdict(a, 3);
        grTally(a, 4);
        a.later(800, function () { setTag(a, 'ca3-gr-a3v', 'no', GR_V); });
      }, wait: 3200 },
      { line: [12, 13, 14, 23], say: 'Edit <b>.env</b>: <b>denied</b> by the rule <i>and</i> by the pre-hook. Secrets are never touched.', run: function (a) {
        grUnhot(a);
        grVerdict(a, 4);
        grTally(a, 5);
        a.add('ca3-gr-h0', 'ca3-hit');
      }, wait: 3000 },
      { line: [2, 19], say: '<b>rm -rf ~/</b> and a call to the <b>network</b>: denied. Even if a rule were missing, the <b>sandbox</b> only lets the agent write in the project folder, with no internet.', run: function (a) {
        grUnhot(a);
        a.rm('ca3-gr-h0', 'ca3-hit');
        grVerdict(a, 5); grVerdict(a, 6);
        grTally(a, 7);
        a.show('ca3-gr-sb ca3-gr-sbx');
      }, wait: 3400 },
      { line: [3, 24], say: '<b>git push origin main</b>: ask. The human says no — the change should go through a <b>pull request</b> and review.', run: function (a) {
        grUnhot(a);
        grVerdict(a, 7);
        grTally(a, 8);
        a.later(800, function () { setTag(a, 'ca3-gr-a7v', 'no', GR_V); });
      }, wait: 3000 },
      { line: [10, 24], say: 'Result: <b>' + GR_N[2] + ' allowed, ' + GR_N[1] + ' asked, ' + GR_N[0] + ' denied</b>. Only ' + GR_ASKS.length + ' of ' + GR_ACT.length + ' actions needed a human, so the agent stays fast and safe.', run: function (a) {
        grUnhot(a);
        a.show('ca3-gr-hu');
      }, wait: 3200 },
      { line: [2, 3, 4, 19], say: 'Rules, sandbox and hooks — three layers.', run: function (a) {
        a.show('ca3-gr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. AI-assisted code review ======================= */
  var RV_DIFF = [
    [12, 'def apply_coupon(order, code):'],
    [13, '    sql = f"SELECT * FROM coupons WHERE code=\'{code}\'"'],
    [14, '    c = db.one(sql)'],
    [15, '    d = (order.subtotal + order.tax) * c.percent / 100'],
    [16, '    order.total = order.subtotal + order.tax - d'],
    [17, '    return order']
  ];
  var RV_F = [
    { ln: 13, sev: 0, why: 'SQL from user input', conf: 0.92, real: true, v: 'fix' },
    { ln: 15, sev: 0, why: 'None if code unknown', conf: 0.81, real: true, v: 'fix' },
    { ln: 14, sev: 1, why: 'expiry not checked', conf: 0.74, real: true, v: 'fix' },
    { ln: 15, sev: 2, why: 'unclear name “d”', conf: 0.55, real: true, v: 'nit' },
    { ln: 16, sev: 1, why: 'maybe a race on total', conf: 0.38, real: false, v: '' },
    { ln: 12, sev: 2, why: 'use a dataclass', conf: 0.30, real: false, v: '' }
  ];
  var RV_MIN = 0.5, RV_HUMAN = { ln: 15, why: 'discount must not include tax (pricing rule)' };
  var RV_SEV = [{ t: 'high', c: 'red' }, { t: 'med', c: 'amber' }, { t: 'low', c: 'gray' }];
  var RV_VT = { fix: { t: 'fix', c: 'green' }, nit: { t: 'nit', c: 'amber' } };
  var RV_SHOWN = RV_F.filter(function (f) { return f.conf >= RV_MIN; });
  var RV_REAL = RV_F.filter(function (f) { return f.real; }).length;
  var RV_SREAL = RV_SHOWN.filter(function (f) { return f.real; }).length;
  var RV_HID = RV_F.length - RV_SHOWN.length;
  var RV_HIDFALSE = RV_F.filter(function (f) { return f.conf < RV_MIN && !f.real; }).length;
  var RV_P0 = Math.round(100 * RV_REAL / RV_F.length), RV_P1 = Math.round(100 * RV_SREAL / RV_SHOWN.length);
  var RV_ALL = RV_REAL + 1, RV_REC = Math.round(100 * RV_REAL / RV_ALL);
  var rvSorted = RV_SHOWN.slice().sort(function (x, y) { return x.sev - y.sev; });
  if (RV_F.length !== 6 || RV_SHOWN.length !== 4 || RV_REAL !== 4 || RV_SREAL !== 4 || RV_HID !== 2 || RV_HIDFALSE !== 2 ||
      RV_P0 !== 67 || RV_P1 !== 100 || RV_REC !== 80 || rvSorted.some(function (f, i) { return f !== RV_SHOWN[i]; }) ||
      !RV_F.every(function (f) { return RV_DIFF.some(function (d) { return d[0] === f.ln; }); })) throw new Error('ai-code-review: data');
  var rvLine = function (n) { return RV_DIFF.findIndex(function (d) { return d[0] === n; }); };
  var rvHot = function (a, n, t) { tone(a, 'ca3-rv-d' + rvLine(n), t); a.add('ca3-rv-d' + rvLine(n), 'ca3-hot'); };
  var rvCool = function (a) { var all = ids('ca3-rv-d', RV_DIFF.length); a.rm(all, 'ca3-hot'); tone(a, all, ''); };

  S.push({
    level: 'adv', id: 'ai-code-review', title: 'AI-Assisted Code Review', pillar: 'Code review', file: 'review.py',
    tag: 'Let an AI reviewer do the <b>first pass</b>, filter its noise and sort by severity — then a <b>human</b> decides and approves.',
    code: [
      'SEVERITY = {"high": 0, "med": 1, "low": 2}',
      'MIN_CONF = ' + RV_MIN + '                            # hide low-confidence noise',
      '',
      'def llm(prompt): return []                # stand-in reviewer model',
      '',
      'def ai_review(diff, rules):',
      '    return llm(f"Review this diff against our rules: {rules}\\n"',
      '               "Per issue: line, severity, why, fix, confidence 0-1.\\n"',
      '               f"Only real problems, not style taste.\\n{diff}")',
      '',
      'def triage(findings):',
      '    shown = [f for f in findings if f["conf"] >= MIN_CONF]',
      '    return sorted(shown, key=lambda f: SEVERITY[f["sev"]])',
      '',
      'def review(pr):',
      '    findings = triage(ai_review(pr.diff, pr.rules))   # first pass: AI',
      '    for f in findings:',
      '        f["verdict"] = human_decides(f)               # fix / nit / wrong',
      '    extra = human_checks(pr, ["spec", "design", "business rules"])',
      '    return findings + extra               # a human approves the PR',
      '',
      '# PR #142: ' + RV_F.length + ' found -> ' + RV_SHOWN.length + ' shown, all real; the human adds 1 more'
    ].join('\n'),
    html:
      I('ca3-rv-diff', 30, 14, '<div class="hd">PR #142 · coupons.py</div>' +
        RV_DIFF.map(function (d, i) {
          return '<div class="ca3-dl" id="ca3-rv-d' + i + '"><i>' + d[0] + '+</i><code>' + d[1] + '</code></div>';
        }).join(''), { w: 410, h: 172, cls: 'card blue ca3-card hidden' }) +
      I('ca3-rv-fd', 452, 14, '<div class="hd">AI reviewer · ' + RV_F.length + ' findings</div>' +
        '<div class="ca3-sub" id="ca3-rv-th">confidence filter: off</div>' +
        RV_F.map(function (f, i) {
          var p = 'ca3-rv-f' + i;
          return '<div class="ca3-fr hidden" id="' + p + '"><b class="ca3-n">L' + f.ln + '</b>' +
            '<span class="ca3-tag ' + RV_SEV[f.sev].c + '">' + RV_SEV[f.sev].t + '</span>' +
            '<span class="ca3-nm">' + f.why + '</span><b class="ca3-conf">' + f.conf.toFixed(2) + '</b>' +
            '<span class="ca3-tag hidden" id="' + p + 'v"></span></div>';
        }).join(''), { w: 318, h: 258, cls: 'card purple ca3-card hidden' }) +
      I('ca3-rv-hu', 30, 194, '<div class="hd">human reviewer adds</div>' +
        '<div class="ca3-fr"><b class="ca3-n">L' + RV_HUMAN.ln + '</b><span class="ca3-tag red">high</span><span class="ca3-nm">' + RV_HUMAN.why + '</span></div>' +
        '<div class="ca3-sub">needs the spec — context the AI did not have</div>',
        { w: 410, h: 86, cls: 'card green ca3-card hidden' }) +
      [0, 1].map(function (r) {
        var p = 'ca3-rv-c' + r;
        return I(p, 30, 286 + r * 34, '<span class="ca3-cl">' + (r ? 'real, after the ' + RV_MIN + ' filter' : 'real, all AI findings') + '</span>' +
          bar(p + 'b') + '<b class="ca3-cv" id="' + p + 'v">–</b>',
          { w: 740, h: 28, cls: 'ca3-cmp ' + (r ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I('ca3-rv-note', 30, 356, 'AI caught <b>' + RV_REAL + ' of ' + RV_ALL + '</b> real issues (' + RV_REC + '%). The one it missed needed a <b>business rule</b>. The AI never approves — a person does.',
        { w: 740, cls: 'ca3-note ca3-center green hidden' }) +
      moral('ca3-rv-moral', 400, 'AI does the first pass; a human owns the approval'),
    steps: [
      { line: [14, 15], say: 'Pull request #142 adds coupons. Before a human reads it, an <b>AI reviewer</b> takes a first pass.', run: function (a) {
        a.show('ca3-rv-diff');
      }, wait: 2800 },
      { line: [5, 6, 7, 8], say: 'The prompt gives the team’s <b>rules</b> and asks for line, severity, why, fix and a <b>confidence</b> for each issue. It returns <b>' + RV_F.length + ' findings</b>.', run: function (a) {
        a.show('ca3-rv-fd');
        a.show(ids('ca3-rv-f', RV_F.length));
      }, wait: 3000 },
      { line: 15, say: 'Each finding points to a line. The top one is real and serious: line 13 builds <b>SQL from user input</b> — an injection risk.', run: function (a) {
        rvHot(a, 13, 'red');
        a.add('ca3-rv-f0', 'ca3-on');
      }, wait: 3000 },
      { line: [1, 11], say: 'Hide findings under <b>' + RV_MIN + ' confidence</b>. ' + RV_HID + ' disappear — here both were wrong. (Sometimes a low one is real, so check the filter now and then.)', run: function (a) {
        rvCool(a);
        a.rm('ca3-rv-f0', 'ca3-on');
        a.set('ca3-rv-th', 'confidence filter: ≥ ' + RV_MIN + ' · ' + RV_HID + ' hidden');
        RV_F.forEach(function (f, i) { if (f.conf < RV_MIN) a.add('ca3-rv-f' + i, 'ca3-off'); });
      }, wait: 3200 },
      { line: 12, say: 'Sort by <b>severity</b>, high first, so the reviewer starts with what can hurt users: injection, then the crash when a code is unknown.', run: function (a) {
        RV_F.forEach(function (f, i) { if (f.conf >= RV_MIN && f.sev === 0) a.add('ca3-rv-f' + i, 'ca3-on'); });
        rvHot(a, 13, 'red'); rvHot(a, 15, 'red');
      }, wait: 2800 },
      { line: [16, 17], say: 'A <b>human decides</b> each one: 3 must be fixed, 1 is a nit. The AI suggests; it does not decide.', run: function (a) {
        rvCool(a);
        RV_F.forEach(function (f, i) {
          a.rm('ca3-rv-f' + i, 'ca3-on');
          if (f.v) setTag(a, 'ca3-rv-f' + i + 'v', f.v, RV_VT);
        });
      }, wait: 3000 },
      { line: 18, say: 'The human also checks what the AI cannot know: the <b>spec</b>. The pricing rule says coupons apply <b>before tax</b>. Line 15 is wrong — the AI missed it.', run: function (a) {
        a.show('ca3-rv-hu');
        rvHot(a, RV_HUMAN.ln, 'green');
      }, wait: 3200 },
      { line: [11, 21], say: 'Before the filter, <b>' + RV_REAL + ' of ' + RV_F.length + '</b> AI findings were real (' + RV_P0 + '%). After it, <b>' + RV_SREAL + ' of ' + RV_SHOWN.length + '</b> (' + RV_P1 + '%) — less noise, so people keep reading them.', run: function (a) {
        rvCool(a);
        a.show('ca3-rv-c0 ca3-rv-c1');
        a.css('ca3-rv-c0b', 'width', pct(RV_REAL / RV_F.length)); a.set('ca3-rv-c0v', RV_REAL + ' / ' + RV_F.length + ' · ' + RV_P0 + '%');
        a.css('ca3-rv-c1b', 'width', pct(RV_SREAL / RV_SHOWN.length)); a.set('ca3-rv-c1v', RV_SREAL + ' / ' + RV_SHOWN.length + ' · ' + RV_P1 + '%');
      }, wait: 3200 },
      { line: 19, say: 'AI caught <b>' + RV_REAL + ' of ' + RV_ALL + '</b> real issues and saved the human time. The human found the one that needed business context, and <b>approves</b> the PR.', run: function (a) {
        a.show('ca3-rv-note');
      }, wait: 3200 },
      { line: [15, 19], say: 'AI first pass, human decision.', run: function (a) {
        a.show('ca3-rv-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'plan-big-changes': {
      facts: [
        ['Plan first', 'Ask for a written plan with no code. Review and edit the plan before any file changes'],
        ['Small diffs', 'Keep each step under a size a reviewer can really read, for example about 200 changed lines'],
        ['Expand → migrate → contract', 'Add the new beside the old, move callers over, then delete the old. The app works at every step'],
        ['One step, one commit', 'Every green step is committed, so a bad step can be reverted alone']
      ],
      pitfalls: [
        'Letting the agent “just do it all” in one run — the diff is too big to review and hard to undo.',
        'Steps that leave the build broken in between, so you cannot stop halfway or ship part of the work.',
        'Mixing refactors and behaviour changes in one step: when a test fails, you cannot tell which caused it.',
        'Keeping the plan only in the chat. Save it in a file so a new session or a teammate can pick it up.'
      ],
      uses: [
        'Moving a code base to a new type, library or API version.',
        'Renaming or splitting a large module used in many places.',
        'Any change that would touch more files than one person can review in one sitting.'
      ],
      interview: [
        { q: 'Why ask an AI agent for a plan before code?', a: 'A plan is cheap to read and fix. It shows the order, the risks and the size of each step before any code exists, and it gives the agent a clear, narrow task for each run.' },
        { q: 'What is the expand-migrate-contract pattern?', a: 'First add the new code next to the old (expand), then move callers to it step by step (migrate), then remove the old code (contract). Each step is small and the system keeps working.' },
        { q: 'A step of the plan fails its tests. What do you do?', a: 'Revert only that step, give the agent the failing output, and redo it — or split it again if it was too big. Earlier steps stay committed.' }
      ]
    },

    'parallel-agents': {
      facts: [
        ['Worktree', 'A second working folder of the same repo, checked out on its own branch. Agents never share files'],
        ['Parallel speed-up', 'Independent tasks run at the same time: the wait is the slowest task plus merge time, not the sum'],
        ['Merge conflicts', 'Happen when two branches change the same lines. Overlapping areas of code are the warning sign'],
        ['Merge one at a time', 'Merge, run all tests on main, then update the next branch from main before merging it']
      ],
      pitfalls: [
        'Running several agents in one folder: they overwrite each other’s files and test half-done work.',
        'Giving parallel agents tasks in the same files or the same function — conflicts are almost certain.',
        'Merging all branches at once and testing only at the end, so you cannot tell which merge broke main.',
        'Resolving a conflict by keeping one side only and silently losing the other change.'
      ],
      uses: [
        'Several small, independent fixes or features at the same time.',
        'Trying two different approaches to one problem and keeping the better one.',
        'Long-running work (a big test run, a migration) while you keep coding elsewhere.'
      ],
      interview: [
        { q: 'Why give each agent its own worktree instead of its own clone?', a: 'Worktrees share one git history and object store, so they are fast and light, yet each has its own folder and branch. Clones work too but duplicate everything.' },
        { q: 'How do you reduce merge conflicts between parallel agents?', a: 'Split work by area of code, keep tasks small and short-lived, merge often, and update each branch from main before it merges.' },
        { q: 'What do you do after resolving a conflict?', a: 'Run the full test suite, read the resolved lines yourself, and only then merge. A resolution can compile and still be wrong.' }
      ]
    },

    'guardrails-permissions': {
      facts: [
        ['Permission rules', 'Each action is denied, asked about, or allowed. Deny is checked first; anything unknown is asked'],
        ['Sandbox', 'Limits what the agent can touch at all: for example write only in the project folder, no network'],
        ['Hooks', 'Your own code that runs before or after actions: block secrets, format files, run tests'],
        ['Layers', 'Rules, sandbox and hooks overlap on purpose, so one missing rule is not a disaster']
      ],
      pitfalls: [
        'Allowing everything to stop the prompts — one bad command can delete data or leak secrets.',
        'Asking about everything: people start clicking “yes” without reading, which is as bad as no rule.',
        'Relying on instructions in a prompt (“never touch .env”) instead of a rule or hook that code enforces.',
        'Giving the agent real production credentials or network access it does not need.'
      ],
      uses: [
        'Letting a coding agent run tests and edit code on its own, while pushes and installs need approval.',
        'Running agents unattended in CI or a container with no secrets and no internet.',
        'Enforcing team rules (formatting, tests, protected files) the same way for every developer.'
      ],
      interview: [
        { q: 'Why should unknown actions default to “ask”?', a: 'Rule lists are never complete. Defaulting to ask means a new or strange action reaches a human instead of running silently.' },
        { q: 'What is the difference between a permission rule and a sandbox?', a: 'A rule decides per action, based on its name or pattern. A sandbox limits the whole environment — files and network — so even an action that slips past the rules cannot reach outside.' },
        { q: 'Why use a hook instead of telling the model to run the tests?', a: 'A hook is code and runs every time. A model can forget or skip an instruction, especially in long sessions.' }
      ]
    },

    'ai-code-review': {
      facts: [
        ['First pass', 'An AI reviewer reads every diff quickly and points to lines with likely problems'],
        ['Structured output', 'Ask for line, severity, why, fix and confidence, so findings can be filtered and sorted'],
        ['Noise control', 'A confidence threshold and a “no style taste” rule keep people reading the findings'],
        ['Human approval', 'A person decides each finding and approves the PR; the AI has no business context']
      ],
      pitfalls: [
        'Treating “the AI found nothing” as “the code is correct”.',
        'Letting the AI approve or merge pull requests on its own.',
        'Too many low-value comments: people learn to ignore all of them, including the real ones.',
        'Reviewing without the team’s rules or the spec, so the AI judges only generic style.'
      ],
      uses: [
        'A first pass on every pull request before human review.',
        'Checking a diff against a team checklist: security, error handling, tests.',
        'Reviewing your own AI-written code before you ask a colleague to look at it.'
      ],
      interview: [
        { q: 'What can an AI reviewer miss?', a: 'Anything that needs context it was not given: business rules, the product spec, design decisions, and how the change fits the rest of the system.' },
        { q: 'How do you measure whether AI review helps?', a: 'Track how many findings are accepted, how many bugs still reach production, and review time — not the number of comments.' },
        { q: 'Why filter by confidence, and what is the risk?', a: 'It removes noise so people trust the list. The risk is hiding a real low-confidence issue, so sample the hidden ones from time to time.' }
      ]
    }
  });
})();
