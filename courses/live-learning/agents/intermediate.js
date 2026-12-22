/* AI Agents track — intermediate lessons: workflows vs agents, tool errors & retries, agentic RAG, MCP.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below, and every step sets its end state
 * explicitly so fast-forward (a.instant) lands on the same picture as live playback.
 * CSS: intermediate.css (every class and element id prefixed ag2-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var wire = function (id, x1, y1, x2, y2, cls, mk) {
    return '<path id="' + id + '" class="wire ag2-w ' + (cls || '') + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1"' +
      (mk === false ? '' : ' marker-end="url(#m-arrow)"') + '/>';
  };
  var path = function (id, d, cls) {
    return '<path id="' + id + '" class="wire ag2-w ' + (cls || '') + '" d="' + d + '" pathLength="1" marker-end="url(#m-arrow)"/>';
  };
  var box = function (id, x, y, w, h, html, t) { return I(id, x, y, html, { w: w, h: h, cls: 'ag2-box ' + (t || 'gray') + ' hidden' }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };

  var S = [];

  /* ======================= 1. Workflows vs agents ======================= */
  var WF_CHAIN = ['summarise', 'draft reply', 'fix tone'];
  var WF_ROUTES = ['billing', 'tech'], WF_PICK = 0;
  var WF_PAR = ['security', 'style', 'tests'];
  var WF_RUN_A = ['find_order', 'get_policy', 'issue_refund'];   /* tool picks; +1 call for the answer */
  var WF_RUN_B = ['search_faq'];
  var WF_MAX = 8;
  /* LLM calls: chain, route (classify + handler), parallel (3 + merge), agent run A, agent run B */
  var WF_CALLS = [WF_CHAIN.length, 1 + 1, WF_PAR.length + 1, WF_RUN_A.length + 1, WF_RUN_B.length + 1];
  var WF_ROUNDS = 2;                             /* parallel: one round of 3, then the merge */
  if (WF_CALLS.join() !== '3,2,4,4,2' || WF_ROUTES.length !== 2) throw new Error('workflows: data');
  var WF_X = function (k) { return 20 + 195 * k; };
  var WF_TITLES = ['1 · chain', '2 · routing', '3 · parallel', '4 · agent'];
  var WF_PROS = [
    ['same steps every run', 'one fixed path'],
    ['each path is testable', 'only paths you wrote'],
    ['fast: runs at once', 'fixed split of work'],
    ['adapts to the task', 'cost and path vary']
  ];
  var wfB = function (id, x, y, w, html, t) { return box(id, x, y, w, 34, html, t); };
  var wfRun = function (a, run, k) {
    run.forEach(function (t, i) {
      a.later(300 + 800 * i, function () {
        a.set('ag2-wf-tn', t);
        a.text('ag2-wf-st', 'step ' + (i + 1) + ' → ' + t);
        a.send('ag2-wf-a0', 'ag2-wf-a1', t);
      });
    });
    a.later(300 + 800 * run.length, function () {
      a.text('ag2-wf-tn', 'tools');
      a.set('ag2-wf-st', 'run ' + k + ': ' + run.length + ' tool' + (run.length > 1 ? 's' : '') + ', then answer');
    });
  };
  var wfCh = ['ag2-wf-c0', 'ag2-wf-c1', 'ag2-wf-c2'], wfPar = ['ag2-wf-p0', 'ag2-wf-p1', 'ag2-wf-p2'];
  var wfCmp = ids('ag2-wf-k', 4), wfReg = ids('ag2-wf-g', 4);

  S.push({
    level: 'mid', id: 'workflows-vs-agents', title: 'Workflows vs Agents', pillar: 'Design', file: 'workflows.py',
    tag: 'In a <b>workflow</b> your code fixes the steps; in an <b>agent</b> the model picks them. Choose by how predictable the task is.',
    code: [
      'def llm(prompt): ...     # stand-in model',
      '# 1. prompt chaining: fixed order',
      'def chain(ticket):',
      '    summary = llm(f"Summarise: {ticket}")',
      '    draft = llm(f"Reply to: {summary}")',
      '    return llm(f"Fix the tone: {draft}")',
      '# 2. routing: classify, then a fixed path',
      'def route(ticket):',
      '    kind = llm(f"billing or tech? {ticket}")',
      '    return HANDLERS[kind](ticket)  # +1 call',
      '# 3. parallel: 3 checks at once, then merge',
      'def review(pr):',
      '    asks = ["security", "style", "tests"]',
      '    jobs = [f"Check {a}: {pr}" for a in asks]',
      '    notes = run_parallel(llm, jobs)',
      '    return llm(f"Merge: {notes}")',
      '# 4. agent: the MODEL picks each step',
      'def agent(goal, tools, max_steps=8):',
      '    history = [goal]',
      '    for _ in range(max_steps):',
      '        act = llm(history)   # tool or answer',
      '        if act.done:',
      '            return act.answer',
      '        out = tools[act.name](**act.args)',
      '        history.append(out)'
    ].join('\n'),
    html: svg(
      wire('ag2-wf-ax', 166, 21, 396, 21, '', true) +
      wire('ag2-wf-w0', WF_X(0) + 90, 118, WF_X(0) + 90, 140, 'blue') +
      wire('ag2-wf-w1', WF_X(0) + 90, 174, WF_X(0) + 90, 196, 'blue') +
      wire('ag2-wf-w2', WF_X(1) + 80, 118, WF_X(1) + 50, 170, 'blue') +
      wire('ag2-wf-w3', WF_X(1) + 100, 118, WF_X(1) + 130, 170, 'blue') +
      wire('ag2-wf-w4', WF_X(2) + 31, 118, WF_X(2) + 62, 170, 'blue') +
      wire('ag2-wf-w5', WF_X(2) + 90, 118, WF_X(2) + 90, 170, 'blue') +
      wire('ag2-wf-w6', WF_X(2) + 149, 118, WF_X(2) + 118, 170, 'blue') +
      wire('ag2-wf-w7', WF_X(3) + 62, 118, WF_X(3) + 62, 170, 'purple') +
      wire('ag2-wf-w8', WF_X(3) + 118, 170, WF_X(3) + 118, 118, 'purple')
    ) +
      I('ag2-wf-axl', 20, 12, '<b>you</b> write the steps', { cls: 'label hidden' }) +
      I('ag2-wf-axr', 406, 12, 'the <b>model</b> picks the steps', { cls: 'label hidden' }) +
      WF_TITLES.map(function (t, k) {
        return I('ag2-wf-g' + k, WF_X(k), 46, '<span class="region-l">' + t + '</span>', { w: 180, h: 236, cls: 'region hidden' });
      }).join('') +
      WF_CHAIN.map(function (t, i) { return wfB('ag2-wf-c' + i, WF_X(0) + 20, 84 + 56 * i, 140, t, 'blue'); }).join('') +
      wfB('ag2-wf-r', WF_X(1) + 20, 84, 140, 'classify', 'blue') +
      WF_ROUTES.map(function (t, i) { return wfB('ag2-wf-r' + i, WF_X(1) + 8 + 86 * i, 170, 78, t, 'blue'); }).join('') +
      WF_PAR.map(function (t, i) { return wfB('ag2-wf-p' + i, WF_X(2) + 4 + 59 * i, 84, 54, '<span class="ag2-sm">' + t + '</span>', 'blue'); }).join('') +
      wfB('ag2-wf-pm', WF_X(2) + 20, 170, 140, 'merge', 'blue') +
      wfB('ag2-wf-a0', WF_X(3) + 20, 84, 140, 'LLM decides', 'purple') +
      wfB('ag2-wf-a1', WF_X(3) + 20, 170, 140, '<span id="ag2-wf-tn">tools</span>', 'purple') +
      I('ag2-wf-st', WF_X(3), 216, '–', { w: 180, cls: 'ag2-cnt hidden' }) +
      range(4).map(function (k) { return I('ag2-wf-n' + k, WF_X(k), 250, '–', { w: 180, cls: 'ag2-cnt ' + (k < 3 ? 'blue' : 'purple') + ' hidden' }); }).join('') +
      WF_PROS.map(function (p, k) {
        return I('ag2-wf-k' + k, WF_X(k), 292, '<div><b class="ag2-y">✓</b> ' + p[0] + '</div><div><b class="ag2-x">✗</b> ' + p[1] + '</div>',
          { w: 180, cls: 'ag2-cmp ' + (k < 3 ? 'blue' : 'purple') + ' hidden' });
      }).join('') +
      I('ag2-wf-rule', 20, 354, '<b>Steps known in advance</b> → a workflow: cheaper, faster, easy to test. <b>Steps depend on what you find</b> → an agent.',
        { w: 760, cls: 'ag2-note ag2-center blue hidden' }) +
      moral('ag2-wf-moral', 'Use the simplest pattern that works; add autonomy only when it pays'),
    steps: [
      { line: 0, say: 'ShopCo’s support app can use an LLM in two ways: <b>your code</b> fixes the steps (a <b>workflow</b>), or the <b>model</b> chooses them (an <b>agent</b>).', run: function (a) {
        a.show('ag2-wf-axl ag2-wf-axr'); a.draw('ag2-wf-ax');
        a.show(wfReg);
      }, wait: 2800 },
      { line: [1, 2, 3, 4, 5], say: '<b>Prompt chaining</b>: call after call in a fixed order, each using the last output. Always <b>' + WF_CALLS[0] + '</b> calls.', run: function (a) {
        wfCh.forEach(function (id, i) { a.later(350 * i, function () { a.show(id); }); });
        a.later(350, function () { a.draw('ag2-wf-w0'); });
        a.later(700, function () { a.draw('ag2-wf-w1'); });
        a.later(900, function () { a.show('ag2-wf-n0'); a.set('ag2-wf-n0', '<b>' + WF_CALLS[0] + '</b> LLM calls · every time'); });
      }, wait: 2800 },
      { line: [6, 7, 8, 9], say: '<b>Routing</b>: one call classifies the ticket, then code sends it down a path you wrote. This refund ticket goes to <b>' + WF_ROUTES[WF_PICK] + '</b>.', run: function (a) {
        a.show('ag2-wf-r ag2-wf-r0 ag2-wf-r1');
        a.later(400, function () {
          a.draw(WF_PICK === 0 ? 'ag2-wf-w2' : 'ag2-wf-w3');
          tone(a, 'ag2-wf-r' + WF_PICK, 'green'); a.add('ag2-wf-r' + (1 - WF_PICK), 'dim');
        });
        a.later(800, function () { a.show('ag2-wf-n1'); a.set('ag2-wf-n1', '<b>' + WF_CALLS[1] + '</b> LLM calls · every time'); });
      }, wait: 3000 },
      { line: [10, 11, 12, 13, 14, 15], say: '<b>Parallel fan-out</b>: three reviews run <b>at the same time</b>, then one call merges them: ' + WF_CALLS[2] + ' calls, but only ' + WF_ROUNDS + ' rounds of waiting.', run: function (a) {
        a.show(wfPar);
        a.later(400, function () { a.draw('ag2-wf-w4 ag2-wf-w5 ag2-wf-w6'); a.show('ag2-wf-pm'); });
        a.later(800, function () { a.show('ag2-wf-n2'); a.set('ag2-wf-n2', '<b>' + WF_CALLS[2] + '</b> calls · <b>' + WF_ROUNDS + '</b> rounds'); });
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 21, 22, 23, 24], say: 'An <b>agent</b> is a loop: the model looks at the history and picks the next tool itself. This refund took <b>' + WF_RUN_A.length + '</b> tools, then an answer.', run: function (a) {
        a.show('ag2-wf-a0 ag2-wf-a1 ag2-wf-st ag2-wf-n3');
        a.draw('ag2-wf-w7 ag2-wf-w8');
        a.text('ag2-wf-n3', '–');
        wfRun(a, WF_RUN_A, 1);
        a.later(300 + 800 * WF_RUN_A.length, function () { a.set('ag2-wf-n3', '<b>' + WF_CALLS[3] + '</b> LLM calls this run'); });
      }, wait: 4200 },
      { line: [19, 20, 21, 22, 23], say: 'Same code, another ticket: now the agent stops after <b>' + WF_CALLS[4] + '</b> calls. Path and cost change every run, capped only by <b>max_steps = ' + WF_MAX + '</b>.', run: function (a) {
        wfRun(a, WF_RUN_B, 2);
        a.later(300 + 800 * WF_RUN_B.length, function () {
          a.set('ag2-wf-n3', 'varies: <b>' + WF_CALLS[3] + '</b>, then <b>' + WF_CALLS[4] + '</b> · max <b>' + WF_MAX + '</b>');
        });
      }, wait: 3400 },
      { line: [1, 6, 10, 16], say: 'The trade-off: workflows are <b>predictable</b> and cheap to test; an agent is <b>flexible</b> but harder to predict.', run: function (a) {
        wfCmp.forEach(function (id, k) { a.later(200 * k, function () { a.show(id); }); });
      }, wait: 3000 },
      { line: [20, 23], say: 'Pick a workflow when you can write the steps down. Pick an agent when the next step depends on what the last one found.', run: function (a) {
        a.show(wfCmp);
        a.show('ag2-wf-rule');
      }, wait: 3400 },
      { line: [16, 20], say: 'Start simple. Add autonomy only when a fixed path really cannot do the job.', run: function (a) {
        a.show('ag2-wf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Tool errors & retries ======================= */
  var TE_ATT = 4, TE_BASE = 0.5;
  var TE_WAITS = range(TE_ATT - 1).map(function (n) { return TE_BASE * Math.pow(2, n); });   /* sleeps between tries */
  var TE_RUN1 = ['rate', 'timeout', 'ok'];                     /* get_order("A-17") */
  var TE_RUN2 = ['rate', 'timeout', 'timeout', 'rate'];        /* shipping_eta: never recovers */
  var TE_LBL = { rate: '429', timeout: 'timeout', ok: 'ok' };
  var TE_TONE = { rate: 'red', timeout: 'amber', ok: 'green' };
  var teWaited = function (run, n) {
    var s = 0;
    for (var i = 0; i < n; i++) if (run[i] !== 'ok' && i < TE_ATT - 1) s += TE_WAITS[i];
    return s;
  };
  var TE_T1 = teWaited(TE_RUN1, TE_RUN1.length), TE_T2 = teWaited(TE_RUN2, TE_RUN2.length);
  if (TE_WAITS.join() !== '0.5,1,2' || TE_T1 !== 1.5 || TE_T2 !== 3.5 || TE_RUN2.length !== TE_ATT) throw new Error('tool-errors: data');
  var sec = function (v) { return v.toFixed(1) + ' s'; };
  var teCells = ids('ag2-te-c', TE_ATT), teBars = ids('ag2-te-b', TE_ATT - 1);
  /* state after the first n attempts of a run */
  var teState = function (a, run, n) {
    range(TE_ATT).forEach(function (i) {
      var k = i < n ? run[i] : null;
      tone(a, 'ag2-te-c' + i, k ? TE_TONE[k] : 'gray');
      a.text('ag2-te-c' + i + 's', k ? TE_LBL[k] : '–');
    });
    range(TE_ATT - 1).forEach(function (i) {
      var on = i < n && run[i] !== 'ok';
      a.css('ag2-te-b' + i + 'b', 'width', on ? pct(TE_WAITS[i] / TE_WAITS[TE_ATT - 2]) : '0%');
      a.text('ag2-te-b' + i + 'v', on ? sec(TE_WAITS[i]) : '–');
    });
    a.text('ag2-te-tot', 'waited <b>' + sec(teWaited(run, n)) + '</b>');
  };
  var teTry = function (a, run, i, t0) {
    a.later(t0, function () { a.send('ag2-te-c' + i, 'ag2-te-api', 'try ' + (i + 1)); });
    a.later(t0 + 700, function () {
      teState(a, run, i + 1);
      a.send('ag2-te-api', 'ag2-te-c' + i, TE_LBL[run[i]], run[i] === 'ok' ? 'ok' : 'bad');
      a.flash('ag2-te-c' + i);
    });
  };

  S.push({
    level: 'mid', id: 'tool-errors', title: 'Tool Errors & Retries', pillar: 'Reliability', file: 'retry.py',
    tag: 'Tools fail. Return the error to the model as an <b>observation</b>, retry temporary failures with <b>backoff</b>, cap the attempts, and <b>fall back</b> gracefully.',
    code: [
      'import time',
      '',
      'def err(m):',
      '    return {"ok": False, "error": str(m)}',
      '',
      'def call_tool(name, args, tries=4, base=0.5):',
      '    for n in range(tries):',
      '        try:',
      '            data = TOOLS[name](**args)',
      '            return {"ok": True, "data": data}',
      '        except BadArgs as e:     # no retry',
      '            return err(e)',
      '        except (RateLimited, Timeout):',
      '            if n < tries - 1:  # 0.5, 1, 2 s',
      '                time.sleep(base * 2 ** n)',
      '    return err(f"{name} failed {tries} times")',
      '',
      'def agent(goal, max_steps=6):',
      '    history = [goal]',
      '    for _ in range(max_steps):',
      '        act = llm(history)  # tool or answer',
      '        if act.done:',
      '            return act.answer',
      '        obs = call_tool(act.name, act.args)',
      '        history.append(obs)  # errors too'
    ].join('\n'),
    html: svg(
      wire('ag2-te-w0', 250, 133, 268, 133, '') +
      wire('ag2-te-w1', 602, 148, 628, 148, '')
    ) +
      box('ag2-te-llm', 30, 40, 220, 46, '<span>LLM agent<small>picks the next step</small></span>', 'purple') +
      I('ag2-te-act', 30, 100, '<div class="hd">next tool call</div><code class="ag2-code" id="ag2-te-av">–</code>', { w: 220, cls: 'card blue hidden' }) +
      I('ag2-te-hist', 30, 186, '<div class="hd">history the model sees</div>' +
        '<div class="ag2-h gray" id="ag2-te-h0">goal: Where is order A-17?</div>' +
        '<div class="ag2-h red hidden" id="ag2-te-h1">✗ bad args: id must be text</div>' +
        '<div class="ag2-h green hidden" id="ag2-te-h2">✓ A-17 shipped on Dec 20</div>' +
        '<div class="ag2-h red hidden" id="ag2-te-h3">✗ shipping_eta failed ' + TE_ATT + ' times</div>', { w: 220, cls: 'card gray hidden' }) +
      I('ag2-te-reg', 270, 40, '<span class="region-l">call_tool · tries = ' + TE_ATT + '</span>', { w: 332, h: 246, cls: 'region hidden' }) +
      range(TE_ATT).map(function (i) {
        return I('ag2-te-c' + i, 284 + i * 78, 68, '<b>#' + (i + 1) + '</b><small id="ag2-te-c' + i + 's">–</small>', { w: 68, h: 48, cls: 'ag2-cell gray hidden' });
      }).join('') +
      I('ag2-te-bl', 284, 128, 'backoff before the next try: <b>' + TE_BASE + ' × 2ⁿ</b>', { cls: 'label hidden' }) +
      range(TE_ATT - 1).map(function (i) {
        return I('ag2-te-b' + i, 284, 152 + i * 32, '<span class="ag2-bl">wait ' + (i + 1) + '</span><span class="ag2-bar"><i id="ag2-te-b' + i + 'b"></i></span>' +
          '<b class="ag2-bv" id="ag2-te-b' + i + 'v">–</b>', { w: 304, h: 26, cls: 'ag2-prow amber hidden' });
      }).join('') +
      I('ag2-te-tot', 284, 254, 'waited <b>0.0 s</b>', { w: 304, cls: 'ag2-cnt amber hidden' }) +
      box('ag2-te-api', 630, 120, 140, 56, '<span>ShopCo API<small>orders · shipping</small></span>', 'gray') +
      I('ag2-te-ans', 270, 300, '<div class="hd">final answer</div><div class="ag2-txt">Order A-17 shipped on Dec 20. I can’t get the delivery date right now — a ShopCo teammate will email it to you today.</div>',
        { w: 500, cls: 'card green hidden' }) +
      moral('ag2-te-moral', 'Errors are observations: fix, retry or give up — never crash'),
    steps: [
      { line: [17, 18], say: 'The ShopCo agent must call tools to answer “Where is order A-17?”. Real tools fail: <b>bad arguments</b>, <b>timeouts</b>, <b>rate limits</b>.', run: function (a) {
        a.show('ag2-te-llm ag2-te-hist ag2-te-api');
      }, wait: 2800 },
      { line: [19, 20, 23], say: 'The model passes the number <b>17</b>, but the API wants an ID like “A-17”. The call fails: <b>bad arguments</b>.', run: function (a) {
        a.show('ag2-te-act'); tone(a, 'ag2-te-act', 'blue');
        a.text('ag2-te-av', 'get_order(order_id=17)');
        a.send('ag2-te-act', 'ag2-te-api', 'get_order');
        a.later(800, function () { tone(a, 'ag2-te-act', 'red'); a.add('ag2-te-api', 'shake'); a.send('ag2-te-api', 'ag2-te-act', 'BadArgs', 'bad'); });
      }, wait: 2800 },
      { line: [10, 11, 24], say: 'call_tool does not crash. It returns the error as an <b>observation</b> in the history. Retrying the same bad call would never help, so it does not retry.', run: function (a) {
        a.rm('ag2-te-api', 'shake');
        tone(a, 'ag2-te-act', 'red');
        a.show('ag2-te-h1');
      }, wait: 3000 },
      { line: [20, 23], say: 'The model reads the error and <b>fixes its own call</b>. The arguments are valid now.', run: function (a) {
        tone(a, 'ag2-te-act', 'blue');
        a.set('ag2-te-av', 'get_order(order_id="A-17")');
        a.show('ag2-te-reg ag2-te-bl ag2-te-tot'); a.show(teCells); a.show(teBars);
        a.draw('ag2-te-w0 ag2-te-w1');
        teState(a, TE_RUN1, 0);
      }, wait: 2800 },
      { line: [6, 7, 8, 12, 13, 14], say: 'Try 1: <b>429 rate limited</b>. That is temporary, so wait <b>' + sec(TE_WAITS[0]) + '</b> and try again.', run: function (a) {
        teState(a, TE_RUN1, 0);
        teTry(a, TE_RUN1, 0, 100);
      }, wait: 2800 },
      { line: [12, 13, 14], say: 'Try 2: <b>timeout</b>. Wait twice as long — <b>' + sec(TE_WAITS[1]) + '</b>. This <b>exponential backoff</b> gives a busy service room to recover.', run: function (a) {
        teState(a, TE_RUN1, 1);
        teTry(a, TE_RUN1, 1, 100);
      }, wait: 2800 },
      { line: [8, 9, 24], say: 'Try 3 works. The result goes into the history after <b>' + sec(TE_T1) + '</b> of waiting — the model never saw the two hiccups.', run: function (a) {
        teState(a, TE_RUN1, 2);
        teTry(a, TE_RUN1, 2, 100);
        a.later(900, function () { a.show('ag2-te-h2'); tone(a, 'ag2-te-act', 'green'); });
      }, wait: 3000 },
      { line: [5, 6, 13, 15], say: 'Next tool: <b>shipping_eta</b> keeps failing. After <b>' + TE_ATT + ' tries</b> and <b>' + sec(TE_T2) + '</b> of waiting, call_tool gives up and returns an error. The cap stops endless retries.', run: function (a) {
        tone(a, 'ag2-te-act', 'blue');
        a.set('ag2-te-av', 'shipping_eta(order="A-17")');
        teState(a, TE_RUN2, 0);
        TE_RUN2.forEach(function (_, i) { teTry(a, TE_RUN2, i, 200 + 900 * i); });
        a.later(200 + 900 * TE_ATT, function () { tone(a, 'ag2-te-act', 'red'); a.show('ag2-te-h3'); });
      }, wait: 4800 },
      { line: [20, 21, 22], say: 'The model reads that error and <b>falls back gracefully</b>: it shares what it knows and hands the rest to a person. No crash, no made-up date.', run: function (a) {
        teState(a, TE_RUN2, TE_ATT);
        a.show('ag2-te-h3');
        a.show('ag2-te-ans');
      }, wait: 3400 },
      { line: [23, 24], say: 'Fix bad calls, retry flaky ones, stop when it is hopeless.', run: function (a) {
        a.show('ag2-te-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Agentic RAG ======================= */
  var AR_DOC = {
    2: 'Headphone specs: 30 h battery',
    4: 'Returns: 30 days, unopened',
    5: 'Summer sale: up to 60% off',
    7: 'Opened electronics: 15% fee',
    9: 'Final sale: 50%+ off, no returns'
  };
  /* hits: [doc id, similarity score, grade]  grade: 1 useful · 0 not useful · 2 already kept */
  var AR_ONE = [[2, 0.61], [5, 0.58], [4, 0.55]];
  var AR_R = [
    { q: 'return policy opened electronics', hits: [[4, 0.82, 1], [7, 0.77, 1], [2, 0.41, 0]] },
    { q: 'return policy sale items', hits: [[9, 0.88, 1], [5, 0.52, 0], [4, 0.49, 2]] }
  ];
  var AR_MAX = 3;
  var arNotes = function (r) {                    /* docs kept after round r */
    var out = [];
    AR_R.slice(0, r + 1).forEach(function (R) { R.hits.forEach(function (h) { if (h[2] === 1) out.push(h[0]); }); });
    return out;
  };
  if (arNotes(0).join() !== '4,7' || arNotes(1).join() !== '4,7,9' || AR_R.length > AR_MAX ||
    AR_ONE.some(function (h) { return !AR_DOC[h[0]]; })) throw new Error('agentic-rag: data');
  var AR_STAGES = ['decide: search?', 'rewrite query', 'search · k = 3', 'grade results', 'answer + cite'];
  var AR_Y = function (k) { return 60 + 48 * k; };
  var arSt = ids('ag2-ar-s', AR_STAGES.length), arRows = ids('ag2-ar-r', 3);
  var arStage = function (a, k) {
    a.rm(arSt, 'glow');
    arSt.forEach(function (id, i) { tone(a, id, i === k ? 'purple' : 'gray'); });
    if (k >= 0) a.add('ag2-ar-s' + k, 'glow');
  };
  var did = function (d) { return 'doc-' + d; };
  /* fill the result rows; marks: false = no verdicts yet */
  var arFill = function (a, hits, marks) {
    hits.forEach(function (h, i) {
      var r = 'ag2-ar-r' + i;
      a.text(r + 'd', did(h[0])); a.text(r + 't', AR_DOC[h[0]]);
      a.css(r + 'b', 'width', pct(h[1])); a.text(r + 's', h[1].toFixed(2));
      a.rm(r, 'dim');
      if (!marks) { tone(a, r, 'blue'); a.text(r + 'm', ''); return; }
      tone(a, r, h[2] === 1 ? 'green' : h[2] === 2 ? 'gray' : 'red');
      a.text(r + 'm', h[2] === 1 ? '✓' : h[2] === 2 ? '=' : '✗');
      if (h[2] !== 1) a.add(r, 'dim');
    });
  };
  var arCount = function (a, n) { a.text('ag2-ar-n', 'searches: <b>' + n + '</b> / ' + AR_MAX); };
  var arKeep = function (a, list) { a.text('ag2-ar-kv', list.length ? list.map(did).join(', ') : '–'); };

  S.push({
    level: 'mid', id: 'agentic-rag', title: 'Agentic RAG', pillar: 'Retrieval', file: 'agentic_rag.py',
    tag: 'Instead of one blind search, the agent decides <b>whether</b> to search, <b>rewrites</b> the query, <b>grades</b> the results and searches again before answering with citations.',
    code: [
      'def one_shot_rag(q):',
      '    docs = search(q, k=3)       # just once',
      '    return llm(f"Answer {q} from {docs}")',
      '',
      'def agentic_rag(q, max_searches=3):',
      '    if not llm(f"Need docs for: {q}?").yes:',
      '        return llm(q)  # small talk',
      '    query, notes = q, []',
      '    for n in range(max_searches):',
      '        query = llm(f"Rewrite: {query}")',
      '        docs = search(query, k=3)',
      '        grade = llm(f"Useful for {q}? {docs}")',
      '        notes += grade.useful   # keep good',
      '        if grade.enough:',
      '            break',
      '        query = grade.missing   # the gap',
      '    return llm(f"Answer {q} from {notes}. "',
      '               "Cite the doc ids.")'
    ].join('\n'),
    html: svg(
      range(AR_STAGES.length - 1).map(function (k) {
        return wire('ag2-ar-w' + k, 115, AR_Y(k) + 32, 115, AR_Y(k + 1), 'purple');
      }).join('') +
      path('ag2-ar-loop', 'M200,' + (AR_Y(3) + 16) + ' L222,' + (AR_Y(3) + 16) + ' L222,' + (AR_Y(1) + 16) + ' L204,' + (AR_Y(1) + 16), 'amber')
    ) +
      I('ag2-ar-q', 30, 12, 'Q: <b>Can I return opened headphones I bought on sale?</b>', { cls: 'chip amber hidden' }) +
      I('ag2-ar-mode', 456, 18, '–', { w: 220, cls: 'label hidden' }) +
      box('ag2-ar-one', 30, 100, 170, 96, '<span>one-shot RAG<small>search once<br>→ answer</small></span>', 'gray') +
      AR_STAGES.map(function (t, k) { return box('ag2-ar-s' + k, 30, AR_Y(k), 170, 32, t, 'gray'); }).join('') +
      I('ag2-ar-lp', 226, AR_Y(2) + 6, 'again', { cls: 'ag2-tiny amber hidden' }) +
      I('ag2-ar-n', 30, 296, 'searches: <b>0</b> / ' + AR_MAX, { w: 170, cls: 'ag2-cnt purple hidden' }) +
      I('ag2-ar-qy', 270, 58, 'query: <b id="ag2-ar-qv">–</b>', { cls: 'chip blue hidden' }) +
      range(3).map(function (i) {
        return I('ag2-ar-r' + i, 270, 100 + i * 46, '<b class="ag2-did" id="ag2-ar-r' + i + 'd">–</b><span class="ag2-dt" id="ag2-ar-r' + i + 't">–</span>' +
          '<span class="ag2-bar"><i id="ag2-ar-r' + i + 'b"></i></span><b class="ag2-sc" id="ag2-ar-r' + i + 's">–</b><b class="ag2-mk" id="ag2-ar-r' + i + 'm"></b>',
          { w: 500, h: 38, cls: 'ag2-row blue hidden' });
      }).join('') +
      I('ag2-ar-keep', 270, 244, 'kept for the answer: <b id="ag2-ar-kv">–</b>', { w: 500, cls: 'ag2-note green hidden' }) +
      I('ag2-ar-ans', 270, 286, '<div class="hd" id="ag2-ar-ah">answer</div><div class="ag2-txt" id="ag2-ar-at">–</div>', { w: 500, cls: 'card gray hidden' }) +
      moral('ag2-ar-moral', 'Search, check, search again — then answer with sources'),
    steps: [
      { line: [4], say: 'A ShopCo customer asks a question that needs <b>two</b> rules: one for opened electronics and one for sale items.', run: function (a) {
        a.show('ag2-ar-q ag2-ar-mode');
        a.text('ag2-ar-mode', 'mode: <b>one-shot RAG</b>');
      }, wait: 2600 },
      { line: [0, 1, 2], say: '<b>One-shot RAG</b> searches once with the raw question and answers from whatever comes back. The top hits are specs and a sale banner, so the answer is <b>wrong</b>.', run: function (a) {
        a.show('ag2-ar-one ag2-ar-qy'); a.text('ag2-ar-qv', 'the raw question');
        a.show(arRows); arFill(a, AR_ONE, false);
        a.later(700, function () {
          a.show('ag2-ar-ans'); tone(a, 'ag2-ar-ans', 'red');
          a.text('ag2-ar-ah', '✗ one-shot answer');
          a.text('ag2-ar-at', 'Yes, you can return it within 30 days. <i>(Misses the 15% fee and the final-sale rule.)</i>');
        });
      }, wait: 3600 },
      { line: [4, 5, 6], say: 'Now <b>agentic RAG</b>. First the model decides: does this need our documents at all? Small talk like “hi!” skips search. This question does.', run: function (a) {
        a.text('ag2-ar-mode', 'mode: <b>agentic RAG</b>');
        a.hide('ag2-ar-one ag2-ar-ans ag2-ar-qy'); a.hide(arRows);
        a.show(arSt); a.show('ag2-ar-n'); arCount(a, 0);
        range(AR_STAGES.length - 1).forEach(function (k) { a.draw('ag2-ar-w' + k); });
        arStage(a, 0);
      }, wait: 3000 },
      { line: [7, 8, 9], say: 'It <b>rewrites</b> the question into a focused search query.', run: function (a) {
        arStage(a, 1);
        a.show('ag2-ar-qy'); a.set('ag2-ar-qv', AR_R[0].q);
      }, wait: 2600 },
      { line: [10], say: 'Search #1 returns three chunks, ranked by similarity.', run: function (a) {
        arStage(a, 2); arCount(a, 1);
        a.show(arRows); arFill(a, AR_R[0].hits, false);
      }, wait: 2600 },
      { line: [11, 12, 13, 15], say: 'It <b>grades</b> them: ' + did(4) + ' and ' + did(7) + ' help, the specs do not. The rule for <b>sale items</b> is still missing, so it loops back.', run: function (a) {
        arStage(a, 3);
        arFill(a, AR_R[0].hits, true);
        a.show('ag2-ar-keep'); arKeep(a, arNotes(0));
        a.later(600, function () { a.draw('ag2-ar-loop'); a.show('ag2-ar-lp'); });
      }, wait: 3400 },
      { line: [15, 9, 10], say: 'It searches for the gap: “' + AR_R[1].q + '”. Search #2.', run: function (a) {
        a.draw('ag2-ar-loop'); a.show('ag2-ar-lp');
        arStage(a, 2); arCount(a, 2);
        a.set('ag2-ar-qv', AR_R[1].q);
        arFill(a, AR_R[1].hits, false);
      }, wait: 2800 },
      { line: [11, 12, 13, 14], say: did(9) + ' fills the gap. The sale banner scores ' + AR_R[1].hits[1][1].toFixed(2) + ' but says nothing about returns, so it is dropped. That is <b>enough</b>: stop after ' + AR_R.length + ' of ' + AR_MAX + ' searches.', run: function (a) {
        arStage(a, 3);
        arFill(a, AR_R[1].hits, true);
        arKeep(a, arNotes(1));
      }, wait: 3600 },
      { line: [16, 17], say: 'It answers <b>only</b> from the kept documents and <b>cites</b> them, so the customer (and you) can check every claim.', run: function (a) {
        arStage(a, 4);
        a.show('ag2-ar-ans'); tone(a, 'ag2-ar-ans', 'green');
        a.text('ag2-ar-ah', '✓ agentic answer');
        a.set('ag2-ar-at', 'Opened electronics can be returned within 30 days for a 15% fee [' + did(4) + ', ' + did(7) +
          ']. But items bought at 50% off or more are final sale [' + did(9) + '].');
      }, wait: 3600 },
      { line: [8, 13], say: 'Do not trust one search. Check it, and look again if something is missing.', run: function (a) {
        a.show('ag2-ar-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. MCP: tools as servers ======================= */
  var MC_APPS = ['Chat app', 'Code editor', 'ShopCo bot'];
  var MC_SRV = [
    { n: 'Weather', t: 'get_forecast', sig: 'get_forecast(city, hour)' },
    { n: 'Calendar', t: 'list_events', sig: 'list_events(day)' },
    { n: 'Files', t: 'read_file', sig: 'read_file(path)' }
  ];
  var MC_BOT = 2, MC_ED = 1;
  var MC_MESH = MC_APPS.length * MC_SRV.length, MC_STD = MC_APPS.length + MC_SRV.length;
  if (MC_MESH !== 9 || MC_STD !== 6) throw new Error('mcp: data');
  var MC_Y = function (i) { return 56 + 66 * i; };
  var MC_CY = function (i) { return MC_Y(i) + 22; };
  var mcApps = ids('ag2-mc-p', 3), mcSrv = ids('ag2-mc-v', 3), mcAw = ids('ag2-mc-a', 3), mcSw = ids('ag2-mc-s', 3);
  var mcMesh = [];
  range(3).forEach(function (i) { range(3).forEach(function (j) { mcMesh.push('ag2-mc-m' + i + j); }); });
  /* focus: listed apps / servers bright, the rest dimmed (with their wires) */
  var mcFocus = function (a, apps, srv) {
    range(3).forEach(function (i) {
      var on = apps.indexOf(i) !== -1;
      if (on) { a.rm('ag2-mc-p' + i, 'dim'); a.rm('ag2-mc-a' + i, 'ag2-dimw'); } else { a.add('ag2-mc-p' + i, 'dim'); a.add('ag2-mc-a' + i, 'ag2-dimw'); }
      var son = srv.indexOf(i) !== -1;
      if (son) { a.rm('ag2-mc-v' + i, 'dim'); a.rm('ag2-mc-s' + i, 'ag2-dimw'); } else { a.add('ag2-mc-v' + i, 'dim'); a.add('ag2-mc-s' + i, 'ag2-dimw'); }
    });
  };
  var mcLog = function (a, l0, l1) { a.text('ag2-mc-l0', l0); a.text('ag2-mc-l1', l1); };
  var mcRegs = ids('ag2-mc-r', 3);
  var mcCall = function (a, j, out, back, res) {
    a.rm(mcRegs, 'glow'); tone(a, mcRegs, 'gray'); tone(a, 'ag2-mc-r' + j, 'green'); a.add('ag2-mc-r' + j, 'glow');
    a.rm(mcSrv, 'glow'); a.add('ag2-mc-v' + j, 'glow');
    mcLog(a, out, '…');
    a.send('ag2-mc-p' + MC_BOT, 'ag2-mc-v' + j, 'tools/call');
    a.later(800, function () { a.send('ag2-mc-v' + j, 'ag2-mc-p' + MC_BOT, res, 'ok'); a.text('ag2-mc-l1', back); });
  };

  S.push({
    level: 'mid', id: 'mcp', title: 'MCP: Tools as Servers', pillar: 'Protocols', file: 'mcp_sketch.py',
    tag: 'With the <b>Model Context Protocol</b>, a tool lives in a server that any AI app can connect to, <b>list</b> its tools and <b>call</b> them the same way.',
    code: [
      '# MCP idea, as a sketch (not the real SDK)',
      'class Weather:                   # MCP server',
      '    def handle(self, msg):       # JSON-RPC',
      '        if msg["method"] == "tools/list":',
      '            return [{"name": "get_forecast",',
      '                    "args": ["city", "hour"]}]',
      '        p = msg["params"]        # tools/call',
      '        return forecast(**p["arguments"])',
      '',
      'class Client:                    # in each app',
      '    def __init__(self, servers):',
      '        self.tools = {}       # name -> server',
      '        for s in servers:     # at start-up',
      '            ask = {"method": "tools/list"}',
      '            for t in s.handle(ask):',
      '                self.tools[t["name"]] = s',
      '    def call(self, name, args):  # model chose',
      '        p = {"name": name, "arguments": args}',
      '        msg = {"method": "tools/call",',
      '               "params": p}',
      '        return self.tools[name].handle(msg)',
      '',
      'bot = Client([Weather(), Calendar(), Files()])',
      'reply = llm(question, tools=list(bot.tools))',
      'editor = Client([Weather()])     # reuse it'
    ].join('\n'),
    html: svg(
      mcMesh.map(function (id, k) {
        var i = Math.floor(k / 3), j = k % 3;
        return wire(id, 192, MC_CY(i), 608, MC_CY(j), 'red', false);
      }).join('') +
      range(3).map(function (i) { return wire('ag2-mc-a' + i, 192, MC_CY(i), 368, MC_CY(i), 'blue', false); }).join('') +
      range(3).map(function (j) { return wire('ag2-mc-s' + j, 432, MC_CY(j), 608, MC_CY(j), 'blue', false); }).join('')
    ) +
      I('ag2-mc-q', 200, 6, 'user: <b>Will it rain during my 3 pm meeting?</b>', { cls: 'chip amber hidden' }) +
      I('ag2-mc-hl', 30, 34, 'AI apps · <b>hosts</b>', { cls: 'label hidden' }) +
      I('ag2-mc-sl', 610, 34, 'tool <b>servers</b>', { cls: 'label hidden' }) +
      MC_APPS.map(function (t, i) {
        return box('ag2-mc-p' + i, 30, MC_Y(i), 160, 44, '<span>' + t + '<small class="ag2-tag hidden" id="ag2-mc-p' + i + 'c">MCP client</small></span>', 'blue');
      }).join('') +
      MC_SRV.map(function (s, j) {
        return box('ag2-mc-v' + j, 610, MC_Y(j), 160, 44, '<span>' + s.n + '<small>' + s.t + '</small></span>', 'green');
      }).join('') +
      I('ag2-mc-band', 368, 46, '<span>MCP</span><small>one protocol</small>', { w: 64, h: 196, cls: 'ag2-band purple hidden' }) +
      I('ag2-mc-cnt', 200, 250, '–', { w: 400, cls: 'ag2-cnt ag2-big hidden' }) +
      I('ag2-mc-llm', 30, 248, 'LLM sees <b>' + MC_SRV.length + '</b> tools', { cls: 'chip purple hidden' }) +
      I('ag2-mc-ans', 210, 248, '✓ <b>Yes: 70% rain at 15:00 in Osaka. Take an umbrella!</b>', { cls: 'chip green hidden' }) +
      I('ag2-mc-reg', 30, 288, '<div class="hd">ShopCo bot · tools found</div>' +
        MC_SRV.map(function (s, j) {
          return '<div class="ag2-rr gray hidden" id="ag2-mc-r' + j + '"><code>' + s.sig + '</code><small>' + s.n + '</small></div>';
        }).join(''), { w: 360, cls: 'card blue hidden' }) +
      I('ag2-mc-log', 410, 288, '<div class="hd">messages</div><div class="ag2-ll" id="ag2-mc-l0">–</div><div class="ag2-ll" id="ag2-mc-l1">–</div>',
        { w: 360, cls: 'card purple hidden' }) +
      moral('ag2-mc-moral', 'Build a tool once as a server; every MCP app can use it'),
    steps: [
      { line: [0], say: 'Without a standard, every AI app writes its own glue code for every tool: ' + MC_APPS.length + ' apps × ' + MC_SRV.length + ' tools = <b>' + MC_MESH + '</b> custom integrations.', run: function (a) {
        a.show('ag2-mc-hl ag2-mc-sl'); a.show(mcApps); a.show(mcSrv);
        a.later(300, function () { a.draw(mcMesh); });
        a.show('ag2-mc-cnt'); tone(a, 'ag2-mc-cnt', 'red');
        a.text('ag2-mc-cnt', MC_APPS.length + ' × ' + MC_SRV.length + ' = <b>' + MC_MESH + '</b> custom integrations');
      }, wait: 3000 },
      { line: [1, 2, 9], say: 'With <b>MCP</b>, each app has an MCP <b>client</b> and each tool lives in an MCP <b>server</b>. Both speak one protocol: ' + MC_APPS.length + ' + ' + MC_SRV.length + ' = <b>' + MC_STD + '</b> pieces of work.', run: function (a) {
        a.rm(mcMesh, 'drawn');
        a.show('ag2-mc-band'); a.show(ids('ag2-mc-p', 3).map(function (id) { return id + 'c'; }));
        a.later(300, function () { a.draw(mcAw.concat(mcSw)); });
        tone(a, 'ag2-mc-cnt', 'purple');
        a.set('ag2-mc-cnt', MC_APPS.length + ' + ' + MC_SRV.length + ' = <b>' + MC_STD + '</b> MCP implementations');
      }, wait: 3200 },
      { line: [12, 13, 14, 22], say: 'Follow the <b>ShopCo bot</b>. At start-up its client asks every server: <b>tools/list</b> — what can you do?', run: function (a) {
        a.hide('ag2-mc-cnt');
        mcFocus(a, [MC_BOT], [0, 1, 2]);
        a.add('ag2-mc-p' + MC_BOT, 'glow');
        a.show('ag2-mc-reg ag2-mc-log');
        mcLog(a, '→ {"method": "tools/list"}', '…');
        range(3).forEach(function (j) { a.send('ag2-mc-p' + MC_BOT, 'ag2-mc-v' + j, 'tools/list'); });
      }, wait: 2800 },
      { line: [3, 4, 5, 15], say: 'Each server answers with its tools: a <b>name</b> and an <b>input schema</b>. The client stores them in one list.', run: function (a) {
        range(3).forEach(function (j) {
          a.later(250 * j, function () { a.send('ag2-mc-v' + j, 'ag2-mc-p' + MC_BOT, MC_SRV[j].t, 'ok'); a.show('ag2-mc-r' + j); });
        });
        a.text('ag2-mc-l1', '← ' + MC_SRV.length + ' tools: name + input schema');
      }, wait: 2800 },
      { line: [23], say: 'The app hands that list to the model. A user asks: “Will it rain during my 3 pm meeting?”', run: function (a) {
        a.show('ag2-mc-r0 ag2-mc-r1 ag2-mc-r2');
        a.show('ag2-mc-llm ag2-mc-q');
      }, wait: 2800 },
      { line: [16, 17, 18, 19, 20], say: 'The model picks <b>list_events</b>. The client sends <b>tools/call</b> to the Calendar server and gets the meeting back.', run: function (a) {
        mcCall(a, 1, '→ tools/call list_events(today)', '← 15:00 Client visit, Osaka', '15:00 Osaka');
      }, wait: 3000 },
      { line: [6, 7, 16, 20], say: 'Then <b>get_forecast</b> with city = Osaka and hour = 15. Same message shape, different server.', run: function (a) {
        mcCall(a, 0, '→ tools/call get_forecast(Osaka, 15)', '← rain 70% at 15:00', 'rain 70%');
      }, wait: 3000 },
      { line: [23], say: 'The model turns the two results into an answer. The app never needed weather or calendar code of its own.', run: function (a) {
        a.rm(mcRegs, 'glow'); a.rm(mcSrv, 'glow');
        a.hide('ag2-mc-llm'); a.show('ag2-mc-ans');
      }, wait: 3000 },
      { line: [24], say: 'The Weather server was written <b>once</b>. The Code editor plugs in the same server with no new code — that reuse is the whole point.', run: function (a) {
        a.rm('ag2-mc-p' + MC_BOT, 'glow');
        mcFocus(a, [MC_ED], [0]);
        a.add('ag2-mc-p' + MC_ED + ' ag2-mc-v0', 'glow');
        mcLog(a, '→ {"method": "tools/list"}  (Code editor)', '← 1 tool: get_forecast');
        a.send('ag2-mc-p' + MC_ED, 'ag2-mc-v0', 'tools/list');
      }, wait: 3200 },
      { line: [1, 9], say: 'One protocol between apps and tools: write a tool server once, use it everywhere.', run: function (a) {
        a.show('ag2-mc-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'workflows-vs-agents': {
      facts: [
        ['Workflow', 'LLM calls wired together by your code along a fixed path: chaining, routing, parallel fan-out, or an evaluator loop'],
        ['Agent', 'A loop where the model reads the history and chooses the next tool call, until it decides it is done'],
        ['Cost', 'A workflow’s number of calls is known in advance; an agent’s varies per run, up to <code>max_steps</code>'],
        ['Latency', 'Parallel fan-out costs as many calls as a chain but waits for fewer rounds']
      ],
      pitfalls: [
        'Building an agent for a task whose steps never change — you pay for flexibility you do not use, and lose predictability.',
        'An agent without <code>max_steps</code> or a budget: one confused run can loop for a long time.',
        'Hard-coding a workflow for open-ended work (research, debugging) and then adding endless special-case branches.'
      ],
      uses: [
        'Chaining: draft → check → polish pipelines for emails, reports and translations.',
        'Routing: send support tickets to billing, tech or a cheaper model for easy questions.',
        'Agents: coding assistants, research assistants and support bots that must look things up before they know the next step.'
      ],
      interview: [
        { q: 'What is the key difference between a workflow and an agent?', a: 'Who decides the control flow. In a workflow the developer writes the sequence of LLM calls; in an agent the model decides, at every step, which tool to call next and when to stop.' },
        { q: 'When would you choose a workflow over an agent?', a: 'When the steps are known in advance. A workflow is cheaper, faster, easier to test and debug, and its cost is predictable. Use an agent only when the path depends on what earlier steps discover.' },
        { q: 'How do you keep an agent’s cost under control?', a: 'Cap the number of steps and tokens, give it a small set of well-described tools, stop early on success, log every run, and fall back to a human or a fixed workflow when the cap is hit.' }
      ]
    },

    'tool-errors': {
      facts: [
        ['Error as observation', 'Return <code>{"ok": false, "error": ...}</code> to the model instead of raising, so it can fix its call or change plan'],
        ['Exponential backoff', 'Wait <code>base × 2ⁿ</code> between tries: 0.5 s, 1 s, 2 s … so a busy service can recover'],
        ['Jitter', 'Add a small random amount to each wait so many clients do not retry at the same moment'],
        ['Retry only the temporary', 'Retry timeouts, 429 and 503; never retry bad arguments or permission errors unchanged']
      ],
      pitfalls: [
        'Retrying non-idempotent actions (payments, sending email) without an idempotency key — the action may run twice.',
        'Retrying forever or without a total time budget; the user waits while nothing improves.',
        'Hiding errors from the model, so it invents an answer (“it will arrive Friday”) instead of saying it does not know.'
      ],
      uses: [
        'Any agent that calls HTTP APIs, databases or other services that can time out or rate-limit.',
        'Respecting a <code>Retry-After</code> header from APIs that return 429.',
        'Circuit breakers: after many failures, stop calling a broken service for a while and use a fallback.'
      ],
      interview: [
        { q: 'Why return tool errors to the model instead of raising an exception?', a: 'The model can often recover: fix a wrong argument, try a different tool, or tell the user what it could not do. An exception ends the run and loses that chance.' },
        { q: 'Which errors should be retried automatically?', a: 'Temporary ones: timeouts, rate limits (429) and server overload (503). Errors caused by the request itself, such as bad arguments or missing permissions, will fail again, so return them to the model instead.' },
        { q: 'What is jitter and why add it to backoff?', a: 'A small random extra delay. Without it, many clients that failed together retry together and overload the service again; jitter spreads the retries out.' }
      ]
    },

    'agentic-rag': {
      facts: [
        ['One-shot RAG', 'Retrieve once with the user’s words, then generate — fast, but stuck with whatever the first search returns'],
        ['Query rewriting', 'The model turns a chatty question into a short, focused search query (or several)'],
        ['Grading', 'An LLM check of each retrieved chunk: does it actually help answer the question? High similarity is not enough'],
        ['Stopping', 'Stop when the grader says the notes are enough, or after <code>max_searches</code> to bound cost']
      ],
      pitfalls: [
        'No search cap: a hard question can loop and run up cost without ever finding a good answer.',
        'Grading with the same weak prompt that retrieved the chunks — use a clear rubric (“does it answer X?”).',
        'Answering beyond the kept documents, or citing a document that does not support the claim.'
      ],
      uses: [
        'Support bots whose answers combine several policies.',
        'Research assistants that search, read, and search again for missing facts.',
        'Internal knowledge search across wikis, tickets and docs where the first query is often too vague.'
      ],
      interview: [
        { q: 'How does agentic RAG differ from standard RAG?', a: 'Standard RAG always runs one retrieval with the raw question. Agentic RAG lets the model decide whether to retrieve, rewrite the query, judge the results and retrieve again before it answers.' },
        { q: 'What are the costs of agentic RAG?', a: 'More LLM calls and searches per question, so higher latency and cost, and less predictable behaviour. Cap the number of searches and use one-shot RAG for simple questions.' },
        { q: 'Why ask the model to cite document ids?', a: 'Citations let users and evaluators check each claim against its source, make hallucinations easier to spot, and show which documents need fixing when an answer is wrong.' }
      ]
    },

    'mcp': {
      facts: [
        ['MCP', 'The Model Context Protocol: an open standard for connecting AI apps (hosts with clients) to tool and data servers'],
        ['M × N → M + N', 'With 10 apps and 20 tools, custom glue needs 200 integrations; a shared protocol needs 10 clients + 20 servers = 30'],
        ['Core messages', '<code>tools/list</code> to discover tools with JSON schemas, <code>tools/call</code> to run one; servers can also offer resources and prompts'],
        ['Transports', 'JSON-RPC messages over stdio for local servers or HTTP for remote ones']
      ],
      pitfalls: [
        'Installing untrusted servers: a server’s tool descriptions and results go straight into the model’s context and can carry prompt injection.',
        'Exposing too many tools at once — the model chooses worse when the list is long; connect only what the task needs.',
        'Giving a server more access (files, tokens) than its tools need.'
      ],
      uses: [
        'Desktop chat apps and IDE assistants that plug in file, Git, database or ticket servers.',
        'Companies wrapping internal APIs once as an MCP server so every AI tool in the company can use them.',
        'Agents that discover available tools at runtime instead of having them hard-coded.'
      ],
      interview: [
        { q: 'What problem does MCP solve?', a: 'Without a standard, every AI app writes its own integration for every tool (M × N). With MCP, a tool is wrapped once as a server and any MCP client can list and call its tools, so the work becomes M + N.' },
        { q: 'What happens when an MCP client connects to a server?', a: 'It performs a handshake, then calls tools/list to get each tool’s name, description and input schema. The app passes these schemas to the model; when the model picks a tool, the client sends tools/call and returns the result.' },
        { q: 'What security risks should you consider with MCP servers?', a: 'A server can return malicious text (prompt injection), request too much access, or leak data. Use trusted servers, least-privilege credentials, user confirmation for risky actions, and keep logs of tool calls.' }
      ]
    }
  });
})();
