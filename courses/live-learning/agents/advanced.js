/* AI Agents track — advanced lessons: multi-agent orchestration, reflection, context management, computer use.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward (a.instant) lands on the same picture.
 * CSS: advanced.css (every class and element id is prefixed ag3-). Practice: practice-advanced.js. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, W = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* token amounts are stored in hundreds of tokens (integers, no float drift): 15 → "1.5k" */
  var kt = function (h) { return (h / 10).toFixed(1) + 'k'; };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var bar = function (id) { return '<span class="ag3-bar"><i id="' + id + '"></i></span>'; };

  var S = [];

  /* ======================= 1. Multi-agent: orchestrator & workers ======================= */
  var MA_W = [
    { name: 'Nimbus', s: 18, tok: 90, out: 'best battery: 14 h' },
    { name: 'Kestrel', s: 22, tok: 110, out: 'lightest: 1.1 kg' },
    { name: 'Orbit', s: 15, tok: 80, out: 'lowest price: $699' }
  ];
  var MA_PLAN = { s: 4, tok: 12 }, MA_MERGE = { s: 6, tok: 30 }, MA_ONE_TOK = 150;
  var MA_WS = MA_W.map(function (w) { return w.s; });
  var MA_MAXS = Math.max.apply(null, MA_WS);
  var MA_PAR = MA_PLAN.s + MA_MAXS + MA_MERGE.s;                 /* plan, slowest worker, merge */
  var MA_SEQ = sum(MA_WS) + MA_MERGE.s;                          /* one agent: research one after another */
  var MA_WTOK = sum(MA_W.map(function (w) { return w.tok; }));
  var MA_TOK = MA_PLAN.tok + MA_WTOK + MA_MERGE.tok;
  var MA_FAST = (MA_SEQ / MA_PAR).toFixed(1), MA_MORE = (MA_TOK / MA_ONE_TOK).toFixed(1);
  if (MA_PAR !== 32 || MA_SEQ !== 61 || MA_TOK !== 322 || MA_FAST !== '1.9' || MA_MORE !== '2.1') throw new Error('multi-agent: data');

  var MA_Y = [52, 128, 204], MA_CY = MA_Y.map(function (y) { return y + 35; });
  var maW = ids('ag3-ma-w', 3);
  var maWorker = function (w, i) {
    return I('ag3-ma-w' + i, 300, MA_Y[i],
      '<div class="hd">worker ' + (i + 1) + ' · ' + w.name + '</div>' +
      '<div class="ag3-ln" id="ag3-ma-w' + i + 't">sub-task: research ' + w.name + '</div>' +
      '<div class="ag3-kv">' + bar('ag3-ma-w' + i + 'b') + '<b id="ag3-ma-w' + i + 'v">–</b></div>',
      { w: 230, h: 70, cls: 'card blue ag3-card ag3-wk hidden' });
  };
  var maCmp = function (r, label) {
    var p = 'ag3-ma-c' + r;
    return I(p, 30, 290 + r * 36,
      '<span class="ag3-cl">' + label + '</span><span class="ag3-ck">time</span>' + bar(p + 't') + '<b class="ag3-cv" id="' + p + 'tv">–</b>' +
      '<span class="ag3-ck">tokens</span>' + bar(p + 'k') + '<b class="ag3-cv" id="' + p + 'kv">–</b>',
      { w: 740, h: 30, cls: 'ag3-cmp ' + (r ? 'purple' : 'gray') + ' hidden' });
  };

  S.push({
    level: 'adv', id: 'multi-agent', title: 'Multi-Agent: Orchestrator & Workers', pillar: 'Multi-agent', file: 'orchestrator.py',
    tag: 'An <b>orchestrator</b> splits the task, specialist <b>workers</b> run in parallel, and the results are merged — faster, but it costs more tokens.',
    code: [
      'from concurrent.futures import ThreadPoolExecutor',
      '',
      'def llm(prompt):                        # stand-in model call',
      '    return f"<answer to: {prompt[:40]}>"',
      '',
      'def worker(sub_task):',
      '    # clean context: only this sub-task',
      '    notes = llm(f"Research {sub_task}")',
      '    return llm(f"Summarise in 5 bullets: {notes}")',
      '',
      'def orchestrator(task):',
      '    plan = llm(f"Split into independent sub-tasks: {task}")',
      '    subs = ["Nimbus", "Kestrel", "Orbit"]  # parsed from plan',
      '    with ThreadPoolExecutor() as pool:      # run in parallel',
      '        results = list(pool.map(worker, subs))',
      '    return llm(f"Merge into one report: {results}")',
      '',
      'report = orchestrator("Compare Nimbus, Kestrel and Orbit laptops")',
      '',
      '# time:   ' + MA_PLAN.s + ' + max(' + MA_WS.join(', ') + ') + ' + MA_MERGE.s + ' = ' + MA_PAR + ' s   (one agent: ' + MA_SEQ + ' s)',
      '# tokens: ' + kt(MA_PLAN.tok) + ' + ' + kt(MA_WTOK) + ' + ' + kt(MA_MERGE.tok) + ' = ' + kt(MA_TOK) + '  (one agent: ' + kt(MA_ONE_TOK) + ')'
    ].join('\n'),
    html: svg(
      MA_CY.map(function (y, i) { return W('ag3-ma-o' + i, 'M240,163 C270,163 268,' + y + ' 297,' + y, { cls: 'ag3-wire' }); }).join('') +
      MA_CY.map(function (y, i) { return W('ag3-ma-r' + i, 'M530,' + y + ' C560,' + y + ' 558,163 587,163', { cls: 'ag3-wire green' }); }).join('')
    ) +
      I('ag3-ma-task', 30, 14, 'task: <b>“Compare Nimbus, Kestrel and Orbit laptops for ShopCo”</b>', { cls: 'chip amber hidden' }) +
      I('ag3-ma-orc', 30, 75, '<div class="hd">orchestrator</div>' +
        MA_W.map(function (w, i) {
          return '<div class="ag3-ln ag3-plan hidden" id="ag3-ma-p' + i + '"><b>' + (i + 1) + '</b> research ' + w.name + '</div>';
        }).join('') +
        '<div class="ag3-st" id="ag3-ma-os">reads the task</div>', { w: 210, h: 176, cls: 'card purple ag3-card hidden' }) +
      MA_W.map(maWorker).join('') +
      I('ag3-ma-rep', 590, 75, '<div class="hd">final report</div>' +
        MA_W.map(function (w, i) {
          return '<div class="ag3-ln ag3-plan hidden" id="ag3-ma-q' + i + '"><b>' + w.name + '</b> ' + w.out + '</div>';
        }).join('') +
        '<div class="ag3-st" id="ag3-ma-rs">waiting</div>', { w: 180, h: 176, cls: 'card green ag3-card hidden' }) +
      maCmp(0, 'one agent, one context') +
      maCmp(1, 'orchestrator + 3 workers') +
      I('ag3-ma-note', 30, 364, 'Good fit: parts that can run <b>on their own</b>. Poor fit: steps that each need the last one’s result — keep those in <b>one agent</b>.',
        { w: 740, cls: 'ag3-note ag3-center amber hidden' }) +
      moral('ag3-ma-moral', 404, 'Split, run in parallel, merge — pay in tokens, gain in speed'),
    steps: [
      { line: 17, say: 'A big task arrives. One agent could do it alone: research each laptop <b>one after another</b>, in one long context.', run: function (a) {
        a.show('ag3-ma-task ag3-ma-orc');
      }, wait: 2600 },
      { line: [10, 11, 12], say: 'The <b>orchestrator</b> only plans. It splits the task into <b>3 independent sub-tasks</b>: ' + MA_PLAN.s + ' s and ' + kt(MA_PLAN.tok) + ' tokens.', run: function (a) {
        a.show(ids('ag3-ma-p', 3));
        a.set('ag3-ma-os', 'plan · ' + MA_PLAN.s + ' s · ' + kt(MA_PLAN.tok) + ' tok');
      }, wait: 2800 },
      { line: [13, 14], say: 'It hands each sub-task to a <b>worker</b> agent, all at the same time.', run: function (a) {
        a.draw(ids('ag3-ma-o', 3));
        maW.forEach(function (id, i) { a.spawn(id, 'ag3-ma-orc'); a.set(id + 'v', 'running'); a.send('ag3-ma-p' + i, id, 'sub-task'); });
      }, wait: 2600 },
      { line: [5, 6, 7], say: 'Each worker has a <b>clean context</b> with only its own sub-task. They run in parallel, so the wait is the slowest one: <b>' + MA_MAXS + ' s</b>.', run: function (a) {
        MA_W.forEach(function (w, i) {
          a.css('ag3-ma-w' + i + 'b', 'width', pct(w.s / MA_MAXS));
          a.set('ag3-ma-w' + i + 'v', w.s + ' s · ' + kt(w.tok));
        });
        a.add('ag3-ma-w1', 'glow');
      }, wait: 3000 },
      { line: 8, say: 'Each worker sends back a <b>short summary</b>, not its whole context. The orchestrator never sees the raw research.', run: function (a) {
        a.rm('ag3-ma-w1', 'glow');
        MA_W.forEach(function (w, i) { a.set('ag3-ma-w' + i + 't', '→ ' + w.out); });
        tone(a, maW, 'green');
        a.draw(ids('ag3-ma-r', 3));
        a.show('ag3-ma-rep');
        maW.forEach(function (id) { a.send(id, 'ag3-ma-rep', '5 bullets', 'ok'); });
      }, wait: 2800 },
      { line: 15, say: 'The orchestrator <b>merges</b> the three summaries into one report: ' + MA_MERGE.s + ' s and ' + kt(MA_MERGE.tok) + ' tokens.', run: function (a) {
        a.show(ids('ag3-ma-q', 3));
        a.set('ag3-ma-rs', 'merge · ' + MA_MERGE.s + ' s · ' + kt(MA_MERGE.tok) + ' tok');
        a.add('ag3-ma-rep', 'glow');
      }, wait: 2800 },
      { line: 19, say: 'Time: one agent needs ' + MA_WS.join(' + ') + ' + ' + MA_MERGE.s + ' = <b>' + MA_SEQ + ' s</b>. The team needs ' + MA_PLAN.s + ' + ' + MA_MAXS + ' + ' +
        MA_MERGE.s + ' = <b>' + MA_PAR + ' s</b> — about <b>' + MA_FAST + '× faster</b>.', run: function (a) {
        a.rm('ag3-ma-rep', 'glow');
        a.show('ag3-ma-c0 ag3-ma-c1');
        a.css('ag3-ma-c0t', 'width', '100%'); a.set('ag3-ma-c0tv', MA_SEQ + ' s');
        a.css('ag3-ma-c1t', 'width', pct(MA_PAR / MA_SEQ)); a.set('ag3-ma-c1tv', MA_PAR + ' s');
      }, wait: 3200 },
      { line: 20, say: 'Tokens: every agent re-reads its own instructions and tools, so the team uses <b>' + kt(MA_TOK) + '</b> against <b>' + kt(MA_ONE_TOK) +
        '</b> — about <b>' + MA_MORE + '×</b> the cost.', run: function (a) {
        a.css('ag3-ma-c0k', 'width', pct(MA_ONE_TOK / MA_TOK)); a.set('ag3-ma-c0kv', kt(MA_ONE_TOK));
        a.css('ag3-ma-c1k', 'width', '100%'); a.set('ag3-ma-c1kv', kt(MA_TOK));
      }, wait: 3200 },
      { line: [10, 13], say: 'So use workers when the parts are <b>independent</b> and worth the extra tokens. Tightly linked steps stay with one agent.', run: function (a) {
        a.show('ag3-ma-note');
      }, wait: 3000 },
      { line: [13, 14, 15], say: 'Split, run in parallel, merge.', run: function (a) {
        a.show('ag3-ma-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Reflection & self-critique ======================= */
  var RF_CRIT = ['facts are correct', '≤ 30 words', 'names 3 features', 'states the price', 'call to action'];
  var RF_WORDS = 1;                                      /* the rule checked in code, not by the model */
  var rfShort = function (w) { return w <= 30 ? 2 : w <= 40 ? 1 : 0; };
  var RF_PASS = 8, RF_MAXR = 4, RF_MAXP = 2 * RF_CRIT.length;
  var RF_R = [
    { words: 41, pts: [0, null, 2, 0, 1],
      text: 'The TrailLite is the best backpack ever made and it never wears out. It is great for hiking, for school, for travel and for work. It has lots of space, a laptop sleeve and a bottle pocket. You will love it!',
      fb: '“Never wears out” is not true. Too long: cut to 30 words. Add the price.' },
    { words: 31, pts: [2, null, 2, 2, 0],
      text: 'The TrailLite 20 L pack has a padded laptop sleeve, a side bottle pocket and rain-proof fabric. It costs $49. It is great for school, for work and for weekend trips.',
      fb: 'Facts and price are good. A little long. End with a clear call to action.' },
    { words: 29, pts: [2, null, 2, 2, 1],
      text: 'The TrailLite 20 L pack has a padded laptop sleeve, a side bottle pocket and rain-proof fabric. Just $49 for school, work or weekend trips. Find it on ShopCo.',
      fb: 'Meets the bar. The call to action could be stronger.' }
  ];
  RF_R.forEach(function (r) { r.pts[RF_WORDS] = rfShort(r.words); r.total = sum(r.pts); });
  var RF_TOT = RF_R.map(function (r) { return r.total; });
  var RF_STOP = RF_TOT.findIndex(function (t) { return t >= RF_PASS; });
  var RF_CALLS = 1 + RF_STOP + (RF_STOP + 1);           /* first draft + revisions + critiques */
  if (RF_TOT.join() !== '3,7,9' || RF_STOP !== 2 || RF_CALLS !== 6 || RF_MAXP !== 10) throw new Error('reflection: data');

  var RF_PT_TONE = ['red', 'amber', 'green'];
  var rfRows = ids('ag3-rf-c', RF_CRIT.length);
  var rfDraft = function (a, r) {
    a.set('ag3-rf-dh', 'draft v' + (r + 1) + ' · ' + RF_R[r].words + ' words');
    a.text('ag3-rf-dt', RF_R[r].text);
  };
  var rfClear = function (a) {
    rfRows.forEach(function (id) { a.text(id + 'p', '–'); tone(a, id, 'gray'); });
    a.text('ag3-rf-tot', 'total –');
  };
  var rfGrade = function (a, r) {
    var R = RF_R[r];
    R.pts.forEach(function (p, i) { a.set('ag3-rf-c' + i + 'p', p + ' / 2'); tone(a, 'ag3-rf-c' + i, RF_PT_TONE[p]); });
    a.set('ag3-rf-tot', 'total <b>' + R.total + ' / ' + RF_MAXP + '</b>');
    a.show('ag3-rf-k' + r);
    a.css('ag3-rf-k' + r + 'f', 'height', pct(R.total / RF_MAXP));
    a.set('ag3-rf-k' + r + 'v', String(R.total));
    tone(a, 'ag3-rf-k' + r, R.total >= RF_PASS ? 'green' : 'amber');
    a.show('ag3-rf-fb');
    a.set('ag3-rf-fbt', '<b>critique of v' + (r + 1) + ':</b> ' + R.fb);
  };

  S.push({
    level: 'adv', id: 'reflection', title: 'Reflection & Self-Critique', pillar: 'Reflection', file: 'reflect.py',
    tag: 'Generate a draft, <b>critique</b> it against clear criteria, <b>revise</b> — and stop when the score passes the bar.',
    code: [
      'RUBRIC = ["facts are correct", "<= 30 words", "names 3 features",',
      '          "states the price", "call to action"]',
      'PASS, MAX_ROUNDS = ' + RF_PASS + ', ' + RF_MAXR + '                  # score is out of ' + RF_MAXP,
      '',
      'def llm(prompt): return "9 Looks good"   # stand-in model call',
      '',
      'def critique(draft):',
      '    words = len(draft.split())           # counted in code, not guessed',
      '    reply = llm(f"Score 0-2 per rule {RUBRIC} ({words} words): {draft}")',
      '    return int(reply.split()[0]), reply  # (score, feedback)',
      '',
      'def write(task):',
      '    draft = llm(f"Write: {task}")                     # generate',
      '    for rnd in range(1, MAX_ROUNDS + 1):',
      '        score, feedback = critique(draft)              # critique',
      '        print(rnd, score)                              # ' + RF_TOT.join(', '),
      '        if score >= PASS:                              # stop rule',
      '            break',
      '        draft = llm(f"Revise.\\nDraft: {draft}\\nFeedback: {feedback}")',
      '    return draft',
      '',
      'blurb = write("Product blurb for the TrailLite backpack")'
    ].join('\n'),
    html: svg(
      W('ag3-rf-a0', 'M272,110 L318,110', { cls: 'ag3-wire purple' }) +
      W('ag3-rf-a1', 'M318,196 L272,196', { cls: 'ag3-wire amber' })
    ) +
      I('ag3-rf-task', 30, 14, 'task: <b>product blurb for the TrailLite backpack</b> · pass mark <b>' + RF_PASS + ' / ' + RF_MAXP + '</b>', { cls: 'chip amber hidden' }) +
      I('ag3-rf-d', 30, 56, '<div class="hd" id="ag3-rf-dh">draft</div><div class="ag3-draft" id="ag3-rf-dt"></div>',
        { w: 240, h: 206, cls: 'card blue ag3-card hidden' }) +
      I('ag3-rf-cr', 320, 56, '<div class="hd">critic · rubric</div>' +
        RF_CRIT.map(function (c, i) {
          return '<div class="ag3-cr gray" id="ag3-rf-c' + i + '"><span>' + c +
            (i === RF_WORDS ? ' <i class="ag3-code hidden" id="ag3-rf-code">code</i>' : '') +
            '</span><b id="ag3-rf-c' + i + 'p">–</b></div>';
        }).join('') +
        '<div class="ag3-tot" id="ag3-rf-tot">total –</div>', { w: 240, h: 206, cls: 'card purple ag3-card hidden' }) +
      I('ag3-rf-ch', 590, 56, '<div class="hd">score per round</div>' +
        '<div class="ag3-chart"><div class="ag3-thr" style="bottom:' + pct(RF_PASS / RF_MAXP) + '"><span>pass ' + RF_PASS + '</span></div>' +
        RF_R.map(function (r, i) {
          return '<div class="ag3-col amber hidden" id="ag3-rf-k' + i + '"><b id="ag3-rf-k' + i + 'v"></b><i id="ag3-rf-k' + i + 'f"></i></div>';
        }).join('') + '</div>' +
        '<div class="ag3-cxl">' + RF_R.map(function (r, i) { return '<span>v' + (i + 1) + '</span>'; }).join('') + '</div>',
        { w: 180, h: 206, cls: 'card gray ag3-card hidden' }) +
      I('ag3-rf-fb', 30, 278, '<span id="ag3-rf-fbt"></span>', { w: 740, cls: 'ag3-note amber hidden' }) +
      I('ag3-rf-stop', 30, 326, '<div class="ag3-ln"><b>Stop rule:</b> score ≥ ' + RF_PASS + ' <b>or</b> ' + RF_MAXR + ' rounds. Stopped after round <b>' + (RF_STOP + 1) +
        '</b> with <b>' + RF_TOT[RF_STOP] + ' / ' + RF_MAXP + '</b> · <b>' + RF_CALLS + '</b> LLM calls in total.</div>',
        { w: 740, cls: 'card green ag3-card ag3-center hidden' }) +
      moral('ag3-rf-moral', 398, 'Draft → critique against criteria → revise, until it passes'),
    steps: [
      { line: 12, say: 'The agent writes a <b>first draft</b>. First drafts are often too long, vague or simply wrong.', run: function (a) {
        a.show('ag3-rf-task ag3-rf-d');
        rfDraft(a, 0);
      }, wait: 2800 },
      { line: [6, 7, 8, 9, 14], say: 'A <b>critic</b> prompt scores the draft against a fixed <b>rubric</b>: 0–2 points per rule. Draft v1 gets <b>' + RF_TOT[0] + ' / ' + RF_MAXP + '</b>.', run: function (a) {
        a.show('ag3-rf-cr ag3-rf-ch'); a.draw('ag3-rf-a0');
        a.send('ag3-rf-d', 'ag3-rf-cr', 'v1');
        rfGrade(a, 0);
      }, wait: 3200 },
      { line: [15, 16], say: 'The critique is <b>specific</b>: what is wrong and how to fix it. ' + RF_TOT[0] + ' is below the pass mark of ' + RF_PASS + ', so the loop goes on.', run: function (a) {
        a.add('ag3-rf-fb', 'glow');
      }, wait: 3000 },
      { line: 18, say: 'The generator <b>revises</b> using the feedback: no false claim, the price added, ' + RF_R[1].words + ' words.', run: function (a) {
        a.rm('ag3-rf-fb', 'glow');
        a.draw('ag3-rf-a1');
        a.send('ag3-rf-cr', 'ag3-rf-d', 'feedback', 'bad');
        rfClear(a);
        rfDraft(a, 1);
      }, wait: 2800 },
      { line: [14, 15], say: 'Critique again: v2 scores <b>' + RF_TOT[1] + ' / ' + RF_MAXP + '</b>. Better, but still under ' + RF_PASS + '. The new feedback asks for a call to action.', run: function (a) {
        a.send('ag3-rf-d', 'ag3-rf-cr', 'v2');
        rfGrade(a, 1);
      }, wait: 3000 },
      { line: [18, 14, 15], say: 'One more revision. v3 has ' + RF_R[2].words + ' words, a price and a call to action: <b>' + RF_TOT[2] + ' / ' + RF_MAXP + '</b>.', run: function (a) {
        rfClear(a);
        rfDraft(a, 2);
        a.later(600, function () { rfGrade(a, 2); });
      }, wait: 3200 },
      { line: [16, 17], say: '<b>Stop rule</b>: ' + RF_TOT[2] + ' ≥ ' + RF_PASS + ', so stop. Chasing a perfect ' + RF_MAXP + ' would cost more calls for a tiny gain — and a round cap stops endless loops.', run: function (a) {
        a.show('ag3-rf-stop');
        a.add('ag3-rf-k' + RF_STOP, 'glow');
      }, wait: 3400 },
      { line: 7, say: 'Tip: check what code can check. The <b>word count</b> is measured in code, so the critic cannot get it wrong.', run: function (a) {
        a.rm('ag3-rf-k' + RF_STOP, 'glow');
        a.show('ag3-rf-code');
        a.add('ag3-rf-c' + RF_WORDS, 'glow');
      }, wait: 3000 },
      { line: [12, 14, 18], say: 'Generate, critique, revise — until it passes.', run: function (a) {
        a.rm('ag3-rf-c' + RF_WORDS, 'glow');
        a.show('ag3-rf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Context management for long tasks ======================= */
  /* all sizes in hundreds of tokens */
  var CX_WIN = 200, CX_BUDGET = 140, CX_SYS = 15, CX_SUM = 4, CX_NOTES = 5;
  var CX_OUT = [{ n: 'orders.py', t: 40 }, { n: 'grep', t: 25 }, { n: 'tests', t: 55 }];
  var CX_API = 45, CX_FN = 12, CX_LOGS = 60, CX_ANS = 4;
  var CX_PEAK = CX_SYS + sum(CX_OUT.map(function (o) { return o.t; }));      /* after 3 tool calls */
  var CX_NAIVE = CX_PEAK + CX_API + CX_LOGS;
  var CX_TRIG = CX_PEAK + CX_FN;                                             /* would be, before compaction */
  var CX_AFTER = CX_SYS + CX_OUT.length * CX_SUM + CX_NOTES + CX_FN;
  var CX_END = CX_AFTER + CX_ANS;
  if (CX_PEAK !== 135 || CX_NAIVE !== 240 || CX_TRIG !== 147 || CX_AFTER !== 44 || CX_END !== 48 ||
      !(CX_PEAK <= CX_BUDGET && CX_TRIG > CX_BUDGET && CX_NAIVE > CX_WIN)) throw new Error('context: data');

  var CX_U = 2.5, CX_X0 = 140;                 /* px per 100 tokens; bar origin */
  var CX_YN = 74, CX_YM = 174, CX_H = 32;
  var cxX = function (h) { return CX_X0 + h * CX_U; };
  /* a vertical marker through both bars, with gaps for the status lines */
  var cxV = function (x) { return 'M' + x + ',60 L' + x + ',' + (CX_YN + CX_H + 4) + ' M' + x + ',' + (CX_YM - 4) + ' L' + x + ',' + (CX_YM + CX_H + 4); };
  /* naive blocks n0–n5, managed blocks m0–m6 */
  var CX_NB = [{ l: 'sys', t: CX_SYS, c: 'gray' }].concat(CX_OUT.map(function (o) { return { l: o.n, t: o.t, c: 'blue' }; }),
    [{ l: 'api.py', t: CX_API, c: 'blue' }, { l: 'logs', t: CX_LOGS, c: 'blue' }]);
  var CX_MB = [{ l: 'sys', t: CX_SYS, c: 'gray' }].concat(CX_OUT.map(function (o) { return { l: o.n, t: o.t, c: 'blue' }; }),
    [{ l: 'notes', t: CX_NOTES, c: 'purple' }, { l: 'charge()', t: CX_FN, c: 'amber' }, { l: 'answer', t: CX_ANS, c: 'purple' }]);
  var cxBlocks = function (p, list, y) {
    return list.map(function (b, i) {
      return I(p + i, CX_X0, y, '<span>' + b.l + '</span>', { w: b.t * CX_U, h: CX_H, cls: 'ag3-blk ' + b.c + ' hidden' });
    }).join('');
  };
  /* lay out a bar: list of [blockIndex, size]; every other block of that bar is hidden */
  var cxLay = function (a, p, n, y, list) {
    var x = CX_X0, on = {};
    list.forEach(function (e) {
      var id = p + e[0], w = e[1] * CX_U;
      on[e[0]] = 1;
      a.move(id, x, y); a.css(id, 'width', w + 'px'); a.show(id);
      if (w < 34) a.add(id, 'ag3-thin'); else a.rm(id, 'ag3-thin');
      x += w;
    });
    range(n).forEach(function (i) { if (!on[i]) a.hide(p + i); });
  };
  var cxNaive = function (a, n) {        /* first n naive blocks */
    cxLay(a, 'ag3-cx-n', CX_NB.length, CX_YN, range(n).map(function (i) { return [i, CX_NB[i].t]; }));
    var tot = sum(range(n).map(function (i) { return CX_NB[i].t; }));
    a.set('ag3-cx-ns', kt(tot) + ' / ' + kt(CX_WIN) + (tot > CX_WIN ? ' — <b>overflow</b>' : ''));
    return tot;
  };
  var cxStatus = function (a, h, extra) { a.set('ag3-cx-ms', kt(h) + ' / ' + kt(CX_WIN) + (extra || '')); };

  S.push({
    level: 'adv', id: 'context-engineering', title: 'Context Management for Long Tasks', pillar: 'Context', file: 'context.py',
    tag: 'A long task can overflow the <b>context window</b>. Notes, compaction, sub-agents and passing only what is needed keep it under budget.',
    code: [
      'WINDOW, BUDGET = ' + (CX_WIN * 100).toLocaleString('en-US').replace(',', '_') + ', ' + (CX_BUDGET * 100).toLocaleString('en-US').replace(',', '_') + '     # tokens',
      '',
      'def llm(msgs): return "short summary"     # stand-in model call',
      'def tokens(msgs): return sum(len(m) // 4 for m in msgs)',
      'def read_function(path, name): return f"def {name}(): ..."',
      '',
      'context = ["system + tools", "task: fix the checkout bug"]  # ' + kt(CX_SYS),
      'notes = []                       # scratchpad (notes.md on disk)',
      '',
      'def compact():                   # old outputs -> short summaries',
      '    global context',
      '    summaries = [llm(["Summarise:", m]) for m in context[2:]]',
      '    context = context[:2] + summaries + ["\\n".join(notes)]',
      '',
      'def add(output):',
      '    notes.append(llm(["Key facts only:", output]))   # write it down',
      '    if tokens(context + [output]) > BUDGET:',
      '        compact()',
      '    context.append(output)',
      '',
      'def sub_agent(task):             # fresh, empty context',
      '    return llm([task])           # sends back ' + kt(CX_ANS) + ', not ' + kt(CX_LOGS),
      '',
      'add(read_function("api.py", "charge"))   # only what is needed: ' + kt(CX_FN),
      'add(sub_agent("Find the checkout error in the logs"))'
    ].join('\n'),
    html: svg(
      W('ag3-cx-lb', cxV(cxX(CX_BUDGET)), { cls: 'ag3-vl amber', marker: 'none' }) +
      W('ag3-cx-lw', cxV(cxX(CX_WIN)), { cls: 'ag3-vl red', marker: 'none' })
    ) +
      I('ag3-cx-task', 30, 10, 'long task: <b>“Fix the checkout bug in ShopCo’s code”</b> · window <b>' + kt(CX_WIN) + '</b> tokens', { cls: 'chip amber hidden' }) +
      I('ag3-cx-bl', cxX(CX_BUDGET) - 60, 44, 'budget ' + kt(CX_BUDGET), { w: 120, cls: 'ag3-tick amber hidden' }) +
      I('ag3-cx-wl', cxX(CX_WIN) - 60, 44, 'window ' + kt(CX_WIN), { w: 120, cls: 'ag3-tick red hidden' }) +
      I('ag3-cx-ov', cxX(CX_WIN), CX_YN - 4, '', { w: (CX_NAIVE - CX_WIN) * CX_U, h: CX_H + 8, cls: 'ag3-over hidden' }) +
      I('ag3-cx-nl', 30, CX_YN + 1, '<b>keep everything</b><br>naive agent', { w: 104, cls: 'ag3-side hidden' }) +
      I('ag3-cx-ml', 30, CX_YM + 1, '<b>managed</b><br>context', { w: 104, cls: 'ag3-side hidden' }) +
      cxBlocks('ag3-cx-n', CX_NB, CX_YN) +
      cxBlocks('ag3-cx-m', CX_MB, CX_YM) +
      I('ag3-cx-ns', CX_X0, CX_YN + CX_H + 6, '', { w: 600, cls: 'ag3-stat hidden' }) +
      I('ag3-cx-ms', CX_X0, CX_YM + CX_H + 6, '', { w: 600, cls: 'ag3-stat hidden' }) +
      I('ag3-cx-k0', 30, 248, '<div class="hd">notes.md · on disk</div>' +
        ['orders.py: total() rounds twice', 'grep: TODO in charge()', 'tests: EUR checkout fails', 'api: charge() reads currency']
          .map(function (f, i) { return '<div class="ag3-fact hidden" id="ag3-cx-f' + i + '">• ' + f + '</div>'; }).join('') +
        '<div class="ag3-st">re-read when needed: ' + kt(CX_NOTES) + '</div>', { w: 236, h: 136, cls: 'card purple ag3-card hidden' }) +
      I('ag3-cx-k1', 282, 248, '<div class="hd">pass only what is needed</div>' +
        '<div class="ag3-kv ag3-ln"><span class="ag3-x">api.py, whole file</span><b>' + kt(CX_API) + '</b></div>' +
        '<div class="ag3-kv ag3-ln"><span>only charge()</span><b>' + kt(CX_FN) + '</b></div>' +
        '<div class="ag3-st" id="ag3-cx-k1s"></div>', { w: 236, h: 136, cls: 'card amber ag3-card hidden' }) +
      I('ag3-cx-k2', 534, 248, '<div class="hd">sub-agent · clean context</div>' +
        '<div class="ag3-kv ag3-ln"><span>reads the logs</span>' + bar('ag3-cx-sb') + '<b id="ag3-cx-sv">0</b></div>' +
        '<div class="ag3-ln">returns <b>' + kt(CX_ANS) + '</b>:</div>' +
        '<div class="ag3-ln ag3-q">“currency is empty for EUR carts”</div>', { w: 236, h: 136, cls: 'card green ag3-card hidden' }) +
      moral('ag3-cx-moral', 398, 'Keep the context small: write notes, compact, delegate, pass only what is needed'),
    steps: [
      { line: [0, 6], say: 'A long coding task. The context starts with the system prompt, tools and task: <b>' + kt(CX_SYS) + '</b> of a <b>' + kt(CX_WIN) + '</b> window.', run: function (a) {
        a.show('ag3-cx-task ag3-cx-bl ag3-cx-wl ag3-cx-nl ag3-cx-ml ag3-cx-ns ag3-cx-ms');
        a.draw('ag3-cx-lb ag3-cx-lw');
        cxNaive(a, 1);
        cxLay(a, 'ag3-cx-m', CX_MB.length, CX_YM, [[0, CX_SYS]]);
        cxStatus(a, CX_SYS);
      }, wait: 3000 },
      { line: [14, 18], say: 'Every tool call adds its output: a file, a search, a test run. After 3 calls both agents hold <b>' + kt(CX_PEAK) + '</b>.', run: function (a) {
        cxNaive(a, 4);
        cxLay(a, 'ag3-cx-m', CX_MB.length, CX_YM, range(4).map(function (i) { return [i, CX_MB[i].t]; }));
        cxStatus(a, CX_PEAK);
      }, wait: 3000 },
      { line: 0, say: 'The naive agent keeps going: the whole api.py and the full logs push it to <b>' + kt(CX_NAIVE) + '</b> — over the window. Old facts are lost.', run: function (a) {
        cxNaive(a, CX_NB.length);
        tone(a, 'ag3-cx-n5', 'red');
        a.show('ag3-cx-ov'); a.add('ag3-cx-ns', 'red');
        a.flash('ag3-cx-ov', 'shake');
      }, wait: 3200 },
      { line: [7, 15], say: '<b>Scratchpad</b>: the managed agent writes key facts to <b>notes.md</b> on disk after each step. The file lives outside the context.', run: function (a) {
        a.show('ag3-cx-k0');
        a.show(ids('ag3-cx-f', 3));
      }, wait: 3000 },
      { line: [4, 23, 16], say: '<b>Pass only what is needed</b>: read just the charge() function, ' + kt(CX_FN) + ' instead of ' + kt(CX_API) + '. Even so, ' + kt(CX_PEAK) +
        ' + ' + kt(CX_FN) + ' = <b>' + kt(CX_TRIG) + '</b> would pass the ' + kt(CX_BUDGET) + ' budget.', run: function (a) {
        a.show('ag3-cx-k1 ag3-cx-f3');
        a.set('ag3-cx-k1s', kt(CX_TRIG) + ' &gt; ' + kt(CX_BUDGET) + ' budget → compact');
        cxLay(a, 'ag3-cx-m', CX_MB.length, CX_YM, range(4).map(function (i) { return [i, CX_MB[i].t]; }).concat([[5, CX_FN]]));
        tone(a, 'ag3-cx-m5', 'amber'); a.add('ag3-cx-m5', 'ag3-pend');
        cxStatus(a, CX_TRIG, ' — over the ' + kt(CX_BUDGET) + ' budget');
        a.add('ag3-cx-ms', 'amber');
      }, wait: 3400 },
      { line: [9, 10, 11, 12, 17], say: '<b>Compact</b>: each old tool output becomes a ' + kt(CX_SUM) + ' summary, and the notes come back in. The context drops to <b>' + kt(CX_AFTER) + '</b>.', run: function (a) {
        cxLay(a, 'ag3-cx-m', CX_MB.length, CX_YM, [[0, CX_SYS], [1, CX_SUM], [2, CX_SUM], [3, CX_SUM], [4, CX_NOTES], [5, CX_FN]]);
        tone(a, ids('ag3-cx-m', 4).slice(1), 'green');
        tone(a, 'ag3-cx-m5', 'blue'); a.rm('ag3-cx-m5', 'ag3-pend');
        a.rm('ag3-cx-ms', 'amber');
        a.set('ag3-cx-k1s', 'compacted: now ' + kt(CX_AFTER));
        cxStatus(a, CX_AFTER);
      }, wait: 3400 },
      { line: [20, 21, 24], say: '<b>Sub-agent</b>: a helper with a clean context reads all ' + kt(CX_LOGS) + ' of logs and sends back only a ' + kt(CX_ANS) + ' answer. Now <b>' + kt(CX_END) + '</b>.', run: function (a) {
        a.show('ag3-cx-k2');
        a.css('ag3-cx-sb', 'width', '100%'); a.set('ag3-cx-sv', kt(CX_LOGS));
        a.send('ag3-cx-k2', 'ag3-cx-m6', kt(CX_ANS), 'ok');
        cxLay(a, 'ag3-cx-m', CX_MB.length, CX_YM, [[0, CX_SYS], [1, CX_SUM], [2, CX_SUM], [3, CX_SUM], [4, CX_NOTES], [5, CX_FN], [6, CX_ANS]]);
        cxStatus(a, CX_END);
      }, wait: 3200 },
      { line: [0, 16], say: 'Same work, same facts: the naive agent hit <b>' + kt(CX_NAIVE) + '</b> and overflowed; the managed one peaked at <b>' + kt(CX_PEAK) + '</b> and ends at <b>' + kt(CX_END) + '</b>.', run: function (a) {
        cxStatus(a, CX_END, ' · peak ' + kt(CX_PEAK) + ' — always under the window');
        a.add('ag3-cx-ms', 'green');
      }, wait: 3400 },
      { line: [7, 9, 20, 23], say: 'Notes, compaction, sub-agents, and only what is needed.', run: function (a) {
        a.show('ag3-cx-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Computer & browser use ======================= */
  var CU_SC = 0.35, CU_SX = 30, CU_SY = 74, CU_SW = 1280, CU_SH = 800;
  var CU_UI = {
    search: { x: 160, y: 120, w: 400, h: 56 },
    row: { x: 160, y: 220, w: 960, h: 76 },
    refund: { x: 960, y: 236, w: 140, h: 44 },
    panel: { x: 160, y: 330, w: 960, h: 300 },
    amount: { x: 200, y: 430, w: 300, h: 50 },
    issue: { x: 200, y: 500, w: 240, h: 60 },
    toast: { x: 760, y: 680, w: 460, h: 80 }
  };
  var cuC = function (k) { var r = CU_UI[k]; return [r.x + r.w / 2, r.y + r.h / 2]; };   /* click target = centre */
  var cuP = function (x, y) { return [Math.round(CU_SX + x * CU_SC), Math.round(CU_SY + y * CU_SC)]; };
  var cuUi = function (id, k, html, cls) {
    var r = CU_UI[k], p = cuP(r.x, r.y);
    return I(id, p[0], p[1], html, { w: Math.round(r.w * CU_SC), h: Math.round(r.h * CU_SC), cls: cls });
  };
  /* the agent's actions, one per turn; the last turn's screenshot shows the job is done */
  var CU_ACT = [
    { k: 'click', t: 'search' }, { k: 'type', s: '1042⏎' }, { k: 'click', t: 'refund' },
    { k: 'type', s: '25.00' }, { k: 'click', t: 'issue', risky: true }, { k: 'done' }
  ];
  var CU_TURNS = CU_ACT.length, CU_SEC = 3, CU_SHOT = 15, CU_API_S = '0.4', CU_API_TOK = 3;
  var CU_TIME = CU_TURNS * CU_SEC, CU_TOK = CU_TURNS * CU_SHOT;
  if (cuC('search').join() !== '360,148' || cuC('refund').join() !== '1030,258' || cuC('issue').join() !== '320,530' ||
      CU_TIME !== 18 || kt(CU_TOK) !== '9.0k' || CU_ACT.filter(function (x) { return x.k !== 'done'; }).length !== 5) throw new Error('computer-use: data');
  var cuAct = function (i) {
    var x = CU_ACT[i];
    if (x.k === 'click') return 'click(' + cuC(x.t).join(', ') + ')' + (x.risky ? ' <b class="ag3-warn">⚠ confirm</b>' : '');
    if (x.k === 'type') return 'type("' + x.s + '")';
    return 'done <b class="ag3-ok">✓</b>';
  };
  var cuLog = ids('ag3-cu-l', CU_TURNS), cuNodes = ids('ag3-cu-n', 4);
  var cuTurn = function (a, n) {               /* n turns started: n screenshots, n log rows */
    a.show(cuLog.slice(0, n)); a.hide(cuLog.slice(n));
    a.set('ag3-cu-turn', 'turn ' + n + ' · ' + n + (n > 1 ? ' shots' : ' shot'));
  };
  var cuNode = function (a, k) { tone(a, cuNodes, 'gray'); a.rm(cuNodes, 'glow'); if (k >= 0) { tone(a, 'ag3-cu-n' + k, 'amber'); a.add('ag3-cu-n' + k, 'glow'); } };
  var cuAim = function (a, k) {                /* crosshair on a click target, with its pixel coordinates */
    var c = cuC(k), p = cuP(c[0], c[1]);
    a.show('ag3-cu-xh ag3-cu-xl');
    a.move('ag3-cu-xh', p[0] - 12, p[1] - 12);
    a.move('ag3-cu-xl', p[0] - 46, p[1] + (CU_LBL_UP[k] ? -36 : 16));
    a.set('ag3-cu-xl', '(' + c.join(', ') + ')');
  };
  var CU_LBL_UP = { refund: 1 };            /* coordinate label above the crosshair, else below */
  var cuShot = function (a) { a.flash('ag3-cu-scr', 'ag3-snap'); };
  var CU_NODE = ['1 · screenshot', '2 · model decides', '3 · click / type', '4 · new screen'];
  var CU_NP = [[504, 52], [642, 52], [642, 112], [504, 112]];

  S.push({
    level: 'adv', id: 'computer-use', title: 'Computer & Browser Use', pillar: 'Computer use', file: 'computer_use.py',
    tag: 'The agent <b>looks</b> at a screenshot, <b>decides</b>, then <b>clicks or types</b> at pixel coordinates — slow and risky, so it confirms before risky actions.',
    code: [
      'def screenshot(): return b"<png ' + CU_SW + 'x' + CU_SH + '>"     # fake screen grab',
      'def click(x, y): print("click", x, y)        # fake mouse',
      'def type_text(s): print("type", s)          # fake keyboard',
      'def ask_user(q): return input(q + " [y/n] ") == "y"',
      'def llm(goal, image):                       # stand-in model',
      '    return {"action": "click", "x": ' + cuC('search')[0] + ', "y": ' + cuC('search')[1] + ', "risky": False}',
      '',
      'goal = "Refund order #1042 ($25.00) in ShopCo Admin"',
      '',
      'for turn in range(10):                      # step cap',
      '    shot = screenshot()                     # 1. look',
      '    act = llm(goal, shot)                   # 2. decide',
      '    if act["action"] == "done":',
      '        break',
      '    if act["risky"] and not ask_user(f"Allow {act}?"):',
      '        break                               # the human said no',
      '    if act["action"] == "click":',
      '        click(act["x"], act["y"])           # 3. act at pixel x, y',
      '    else:',
      '        type_text(act["text"])',
      '    # 4. loop: the next screenshot shows the result',
      '',
      '# same job with an API tool: refund(order=1042, amount=25.00)'
    ].join('\n'),
    html: svg(
      W('ag3-cu-e0', 'M629,70 L641,70', { cls: 'ag3-wire' }) +
      W('ag3-cu-e1', 'M705,90 L705,111', { cls: 'ag3-wire' }) +
      W('ag3-cu-e2', 'M641,130 L629,130', { cls: 'ag3-wire' }) +
      W('ag3-cu-e3', 'M567,111 L567,90', { cls: 'ag3-wire' })
    ) +
      I('ag3-cu-goal', 30, 12, 'goal: <b>“Refund order #1042 ($25.00) in ShopCo Admin”</b>', { cls: 'chip amber hidden' }) +
      I('ag3-cu-bar', CU_SX, 50, '<i></i><i></i><i></i><span>admin.shopco.test/refunds</span>', { w: Math.round(CU_SW * CU_SC), h: 24, cls: 'ag3-chrome hidden' }) +
      I('ag3-cu-scr', CU_SX, CU_SY, '<div class="ag3-ptitle">ShopCo Admin · Refunds</div>', { w: Math.round(CU_SW * CU_SC), h: Math.round(CU_SH * CU_SC), cls: 'ag3-scr hidden' }) +
      cuUi('ag3-cu-search', 'search', '<span id="ag3-cu-q" class="ag3-ph">search orders</span>', 'ag3-inp hidden') +
      cuUi('ag3-cu-row', 'row', '<span>#1042 · TrailLite backpack · $25.00</span>', 'ag3-orow hidden') +
      cuUi('ag3-cu-rbtn', 'refund', 'Refund', 'ag3-btn hidden') +
      cuUi('ag3-cu-panel', 'panel', '<b>Refund #1042</b>', 'ag3-panel hidden') +
      cuUi('ag3-cu-amt', 'amount', '<span class="ag3-ph">$&nbsp;</span><span id="ag3-cu-a"></span>', 'ag3-inp hidden') +
      cuUi('ag3-cu-ibtn', 'issue', 'Issue refund', 'ag3-btn red hidden') +
      cuUi('ag3-cu-toast', 'toast', '✓ Refund issued', 'ag3-toast hidden') +
      I('ag3-cu-ax', CU_SX, CU_SY + Math.round(CU_SH * CU_SC) + 6, '(0, 0) is the top-left corner · screen ' + CU_SW + ' × ' + CU_SH + ' px',
        { w: Math.round(CU_SW * CU_SC), cls: 'ag3-stat hidden' }) +
      I('ag3-cu-xh', 0, 0, '', { w: 24, h: 24, cls: 'ag3-xh hidden' }) +
      I('ag3-cu-xl', 0, 0, '', { w: 92, cls: 'ag3-xl hidden' }) +
      I('ag3-cu-dlg', 92, 96, '<div class="hd">⚠ Risky action: money moves</div>' +
        '<div class="ag3-ln">The agent wants to click <b>Issue refund</b> for <b>$25.00</b> on order #1042.</div>' +
        '<div class="ag3-dbtn"><span>Deny</span><span class="ag3-yes" id="ag3-cu-yes">Allow</span></div>',
        { w: 320, cls: 'card amber ag3-card ag3-dlg hidden' }) +
      CU_NODE.map(function (t, k) { return I('ag3-cu-n' + k, CU_NP[k][0], CU_NP[k][1], t, { w: 125, h: 38, cls: 'ag3-node gray hidden' }); }).join('') +
      I('ag3-cu-log', 504, 172, '<div class="hd">action log · <span id="ag3-cu-turn">turn 0</span></div>' +
        CU_ACT.map(function (x, i) { return '<div class="ag3-lr hidden" id="ag3-cu-l' + i + '"><b>' + (i + 1) + '</b> ' + cuAct(i) + '</div>'; }).join(''),
        { w: 263, h: 190, cls: 'card blue ag3-card hidden' }) +
      I('ag3-cu-cmp', 504, 172, '<div class="hd">same job, two ways</div>' +
        '<div class="ag3-kv ag3-ln"><span>computer use</span><b>' + CU_TURNS + ' shots · ' + CU_TIME + ' s · ' + kt(CU_TOK) + '</b></div>' +
        '<div class="ag3-kv">' + bar('ag3-cu-b0') + '</div>' +
        '<div class="ag3-kv ag3-ln"><span>API tool</span><b>1 call · ' + CU_API_S + ' s · ' + kt(CU_API_TOK) + '</b></div>' +
        '<div class="ag3-kv">' + bar('ag3-cu-b1') + '</div>' +
        '<div class="ag3-fact">• a moved button means a misclick</div>' +
        '<div class="ag3-fact">• text on a page can trick the model</div>',
        { w: 263, h: 190, cls: 'card purple ag3-card hidden' }) +
      moral('ag3-cu-moral', 398, 'Use an API when there is one; use the screen when you must — and confirm risky clicks'),
    steps: [
      { line: [7, 10], say: 'No API for this admin page, so the agent uses the screen like a person. Turn 1: take a <b>screenshot</b>.', run: function (a) {
        a.show('ag3-cu-goal ag3-cu-bar ag3-cu-scr ag3-cu-search ag3-cu-ax ag3-cu-log');
        a.show(cuNodes); a.draw(ids('ag3-cu-e', 4));
        cuNode(a, 0); cuTurn(a, 1); a.hide(cuLog);
        cuShot(a);
      }, wait: 2800 },
      { line: [11, 4, 5], say: 'The model looks at the image and <b>decides</b>: click the search box at pixel <b>(' + cuC('search').join(', ') + ')</b>. x goes right, y goes down.', run: function (a) {
        cuNode(a, 1); cuTurn(a, 1);
        cuAim(a, 'search');
      }, wait: 3000 },
      { line: [16, 17], say: 'The harness <b>clicks</b> at those coordinates. The box gets focus.', run: function (a) {
        cuNode(a, 2);
        a.add('ag3-cu-search', 'ag3-focus');
        a.flash('ag3-cu-xh', 'pulse');
      }, wait: 2600 },
      { line: [20, 10, 11, 19], say: 'Turn 2: a <b>new screenshot</b> confirms the focus, so the model types <b>1042</b> and Enter. The order appears.', run: function (a) {
        cuNode(a, 3); cuTurn(a, 2); cuShot(a);
        a.hide('ag3-cu-xh ag3-cu-xl');
        a.rm('ag3-cu-q', 'ag3-ph'); a.set('ag3-cu-q', '1042');
        a.later(500, function () { a.show('ag3-cu-row ag3-cu-rbtn'); });
      }, wait: 2800 },
      { line: [10, 11, 17], say: 'Turn 3: find the <b>Refund</b> button in the new image and click <b>(' + cuC('refund').join(', ') + ')</b>. A form opens.', run: function (a) {
        cuNode(a, 2); cuTurn(a, 3); cuShot(a);
        a.rm('ag3-cu-search', 'ag3-focus');
        cuAim(a, 'refund');
        a.later(500, function () { a.show('ag3-cu-panel ag3-cu-amt ag3-cu-ibtn'); a.add('ag3-cu-amt', 'ag3-focus'); });
      }, wait: 2800 },
      { line: [10, 11, 19], say: 'Turn 4: type the amount <b>25.00</b>. Every turn is a full screenshot plus a model call.', run: function (a) {
        cuNode(a, 2); cuTurn(a, 4); cuShot(a);
        a.hide('ag3-cu-xh ag3-cu-xl');
        a.set('ag3-cu-a', '25.00');
      }, wait: 2600 },
      { line: [14], say: 'Turn 5: the next click <b>moves money</b>. A risky action is <b>paused</b> until a human confirms it.', run: function (a) {
        cuNode(a, 1); cuTurn(a, 5); cuShot(a);
        a.rm('ag3-cu-amt', 'ag3-focus');
        cuAim(a, 'issue');
        a.show('ag3-cu-dlg');
      }, wait: 3200 },
      { line: [16, 17, 12, 13], say: 'The user clicks <b>Allow</b>, the agent clicks the button, and turn 6’s screenshot shows <b>“Refund issued”</b>. The model says done.', run: function (a) {
        a.add('ag3-cu-yes', 'ag3-on');
        a.later(500, function () {
          a.hide('ag3-cu-dlg ag3-cu-xh ag3-cu-xl');
          a.show('ag3-cu-toast');
          cuNode(a, 0); cuTurn(a, CU_TURNS); cuShot(a);
        });
      }, wait: 3200 },
      { line: 22, say: 'Compare: ' + CU_TURNS + ' turns × ' + CU_SEC + ' s = <b>' + CU_TIME + ' s</b> and ~' + kt(CU_TOK) + ' tokens of screenshots, against one API call in <b>' +
        CU_API_S + ' s</b>. The screen is also easier to get wrong.', run: function (a) {
        cuNode(a, -1);
        a.hide('ag3-cu-log'); a.show('ag3-cu-cmp');
        a.css('ag3-cu-b0', 'width', '100%');
        a.css('ag3-cu-b1', 'width', pct(CU_API_TOK / CU_TOK));
      }, wait: 3400 },
      { line: [10, 11, 14, 17], say: 'Look, decide, act, look again — and ask before anything risky.', run: function (a) {
        a.show('ag3-cu-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'multi-agent': {
      facts: [
        ['Orchestrator', 'Plans, hands out sub-tasks, and merges the results. It rarely does the detailed work itself'],
        ['Workers', 'Specialist agents, each with its own prompt, tools and a clean context that holds only its sub-task'],
        ['Speed', 'Independent workers run in parallel, so the wait is the slowest worker, not the sum of all of them'],
        ['Cost', 'Each agent re-reads its own instructions and tools, so a team often uses several times the tokens of one agent']
      ],
      pitfalls: [
        'Splitting work whose parts depend on each other — workers then guess, repeat work or contradict each other.',
        'Vague sub-tasks: a worker cannot ask the orchestrator what was meant, so give it the goal, the format and the limits.',
        'Returning whole transcripts instead of short summaries, which floods the orchestrator’s context.',
        'Adding agents by default. Start with one agent and split only when it is too slow or its context gets too full.'
      ],
      uses: [
        'Research across many sources or companies at once, then one merged report.',
        'Code review where one worker checks security, one tests and one style.',
        'Large migrations: one worker per folder or service, with the orchestrator tracking progress.'
      ],
      interview: [
        { q: 'When is a multi-agent system worth its extra cost?', a: 'When the task splits into parts that can run on their own, when one context would overflow, or when speed matters more than tokens. For short or tightly linked tasks a single agent is cheaper and more reliable.' },
        { q: 'Why should workers return summaries, not their full work?', a: 'The orchestrator only needs the findings. Full transcripts fill its context, raise cost and bury the key facts.' },
        { q: 'How do you keep workers from duplicating work?', a: 'Give each worker a clear, non-overlapping scope and output format, and let the orchestrator check coverage when it merges.' }
      ]
    },

    'reflection': {
      facts: [
        ['Pattern', 'Generate → critique → revise, also called the evaluator–optimizer loop'],
        ['Rubric', 'Clear, checkable criteria give the critic something concrete to score; “make it better” does not'],
        ['Stop rule', 'Stop when the score passes a bar <b>or</b> after a fixed number of rounds, whichever comes first'],
        ['Cost', 'Each round adds at least two model calls: one critique and one revision']
      ],
      pitfalls: [
        'A critic with no rubric praises almost everything, so scores barely move.',
        'No round cap: the loop can run on and on, or swing between two versions.',
        'Asking the model to check things code can check exactly, such as length, format or a valid JSON shape.',
        'Feedback that only says “bad” — the reviser needs to know what to change.'
      ],
      uses: [
        'Writing and editing: product copy, emails and summaries that must meet a style guide.',
        'Code generation: write, run the tests, read the failures, fix.',
        'Translation and data extraction, checked against a schema or a glossary.'
      ],
      interview: [
        { q: 'Why can a model improve its own answer at all?', a: 'Checking is often easier than writing. A separate critique step with explicit criteria makes the model look for specific faults it skipped while writing.' },
        { q: 'How do you decide when to stop the loop?', a: 'Use a pass mark on the rubric score plus a maximum number of rounds, and stop early if the score stops improving.' },
        { q: 'Should the critic be the same model as the generator?', a: 'It can be, with a separate prompt. A different model, or real signals such as test results, reduces shared blind spots.' }
      ]
    },

    'context-engineering': {
      facts: [
        ['Context window', 'The most tokens a model can read in one call — prompt, tools, history and outputs together'],
        ['Scratchpad', 'Notes saved to a file outside the context and read back only when needed'],
        ['Compaction', 'Replace old tool outputs or turns with short summaries once the context passes a budget'],
        ['Sub-agents', 'A helper with a fresh context does a big read and returns only a short answer']
      ],
      pitfalls: [
        'Waiting until the window is full: set a budget well below the limit and compact early.',
        'Summaries that drop key facts such as file names, IDs and error messages — save those in notes first.',
        'Dumping whole files or logs into the context when one function or one search result is enough.',
        'Very long contexts work less well even below the limit: facts in the middle are easier to miss.'
      ],
      uses: [
        'Coding agents that work across many files over hours.',
        'Research agents that read dozens of pages before writing a report.',
        'Support and ops agents that run long, multi-step investigations.'
      ],
      interview: [
        { q: 'What happens when an agent’s context overflows?', a: 'The call fails, or the oldest messages are cut. Either way the agent loses facts it needed, and its quality drops.' },
        { q: 'Compaction or a sub-agent — when do you use each?', a: 'Compact when old history is no longer needed in detail. Use a sub-agent when one sub-task needs a lot of reading but only a short result.' },
        { q: 'Why keep a notes file if you can compact?', a: 'Summaries lose detail. Notes keep exact facts such as paths and IDs safe on disk, and survive any number of compactions.' }
      ]
    },

    'computer-use': {
      facts: [
        ['The loop', 'Screenshot → model decides → click or type at pixel coordinates → new screenshot'],
        ['Coordinates', 'Pixel positions from the top-left corner (0, 0); x grows to the right, y grows down'],
        ['Cost', 'Every turn sends a full image to the model, so each step is slow and token-heavy'],
        ['Safety', 'Pause for human confirmation before purchases, payments, deletes or messages to others']
      ],
      pitfalls: [
        'Using the screen when an API or command-line tool exists — it is slower and breaks more easily.',
        'Clicking from an old screenshot after the page has changed or scrolled.',
        'Trusting text shown on web pages: it can contain instructions meant to trick the agent (prompt injection).',
        'Running the agent in a real account with full access instead of a sandbox with limited rights.'
      ],
      uses: [
        'Old desktop or web apps that have no API.',
        'Testing web apps the way a user would.',
        'Filling forms and moving data between apps that do not connect.'
      ],
      interview: [
        { q: 'Why is computer use slower than calling a tool?', a: 'Each step needs a screenshot, a model call on the image and an action, then another screenshot to check the result. An API does the job in one call.' },
        { q: 'How would you make a computer-use agent safer?', a: 'Run it in a sandbox or VM, limit its accounts and sites, keep a step cap, log every action and require confirmation for risky actions.' },
        { q: 'Why take a new screenshot after every action?', a: 'Actions can fail or the page can change. The new screenshot is the agent’s only way to check what really happened.' }
      ]
    }
  });
})();
