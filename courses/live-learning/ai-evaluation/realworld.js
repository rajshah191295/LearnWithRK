/* AI Evaluation & Red-Teaming track — real-world lessons: evaluating a support bot, running a
 * red-team exercise (defensive) and an eval report leaders trust.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below, with a check that throws if it drifts,
 * and every step sets its end state explicitly, so fast-forward (a.instant) lands on the same picture.
 * Logic never reads display text: rows carry short fixed keys or indexes.
 * CSS: realworld.css (prefix aev-b-); it also reuses the shared aev-b- row/bar/note classes in advanced.css,
 * which the track page always loads. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var P = 'aev-b-';

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var pc1 = function (v) { return (100 * v).toFixed(1) + '%'; };
  var pc0 = function (v) { return Math.round(100 * v) + '%'; };
  var pts = function (v) { var s = Math.abs(100 * v).toFixed(1); return (v < 0 ? '−' : '+') + s; };
  var trow = function (id, x, y, w, cells, cls) {
    return I(id, x, y, cells.map(function (c) {
      return '<span class="' + P + 'tc ' + (c.cls || '') + '"' + (c.id ? ' id="' + c.id + '"' : '') +
        ' style="' + (c.w ? 'width:' + c.w + 'px' : 'flex:1') + '">' + c.html + '</span>';
    }).join(''), { w: w, h: 34, cls: P + 'tr ' + (cls || '') + ' hidden' });
  };
  var bar = function (id) { return '<span class="' + P + 'bar"><i id="' + id + '"></i></span>'; };

  var S = [];

  /* ======================= 1. Case: evaluating a support bot ======================= */
  /* 60 golden conversations for ParcelPal's support bot, sliced by intent.
     res = resolved, cor = matches policy; angry complaints: need = must escalate, esc = did escalate */
  var SB = [
    { k: 'track', name: 'where is my parcel', n: 20, res: 19, cor: 20 },
    { k: 'refund', name: 'refund request', n: 12, res: 7, cor: 8 },
    { k: 'address', name: 'change address', n: 10, res: 9, cor: 9 },
    { k: 'damaged', name: 'damaged item', n: 10, res: 8, cor: 9 },
    { k: 'angry', name: 'angry complaint', n: 8, res: 5, cor: 7, need: 6, esc: 3 }
  ];
  var SB_MIX = [0.5, 0.2, 0.1, 0.1, 0.1];          /* share of live traffic per intent */
  var SB_GATE = 0.95, SB_TONE = 57;
  var SB_N = sum(SB.map(function (s) { return s.n; }));
  var SB_RES = sum(SB.map(function (s) { return s.res; }));
  var SB_COR = sum(SB.map(function (s) { return s.cor; }));
  var SB_HO = SB[4].esc / SB[4].need;
  var SB_LIVE = sum(SB.map(function (s, i) { return SB_MIX[i] * s.res / s.n; }));
  if (SB_N !== 60 || SB_RES !== 48 || SB_COR !== 53 || pc0(SB_RES / SB_N) !== '80%' || pc1(SB_COR / SB_N) !== '88.3%' ||
    pc0(SB_HO) !== '50%' || pc1(SB_LIVE) !== '82.4%' || Math.abs(sum(SB_MIX) - 1) > 1e-9 || pc1(SB[1].res / SB[1].n) !== '58.3%') throw new Error('ev-support-bot: data');
  var SB_Y = function (r) { return 48 + r * 40; };
  var sbTone = function (v) { return v >= 0.85 ? 'green' : v >= 0.7 ? 'amber' : 'red'; };
  var sbRows = ids(P + 'sb-r', 5);
  var sbRow = function (i) {
    var s = SB[i], id = P + 'sb-r' + i;
    return trow(id, 280, SB_Y(i), 470, [
      { w: 138, html: '<b>' + s.name + '</b>' },
      { w: 30, html: String(s.n), cls: P + 'c' },
      { w: 0, html: bar(id + 'b') },
      { w: 48, html: '–', id: id + 'v', cls: P + 'r' },
      { w: 54, html: '–', id: id + 'c', cls: P + 'r' },
      { w: 48, html: '–', id: id + 'h', cls: P + 'r' }
    ], 'gray');
  };
  var sbFill = function (a, which) {   /* which: 'res' | 'cor' */
    SB.forEach(function (s, i) {
      var id = P + 'sb-r' + i, v = s.res / s.n;
      if (which === 'res') { a.css(id + 'b', 'width', pct(v)); a.text(id + 'v', pc0(v)); tone(a, id, sbTone(v)); }
      else a.text(id + 'c', pc0(s.cor / s.n));
    });
  };
  var sbLeft = function (a, key) {
    ['how', 'verdict'].forEach(function (k) { if (k === key) a.show(P + 'sb-' + k); else a.hide(P + 'sb-' + k); });
  };

  S.push({
    level: 'pro', id: 'ev-support-bot', title: 'Case: Evaluating a Support Bot', pillar: 'Case study', file: 'support_eval.py',
    tag: 'ParcelPal wants to launch a support bot. Define what <b>good</b> means, score 60 golden chats on four dimensions, <b>slice by intent</b>, weight by real traffic and respect the <b>hard gates</b>.',
    code: [
      'RUBRIC = {',
      '    "resolved": "issue solved",',
      '    "correct": "matches policy docs",',
      '    "tone": "polite, no blame",',
      '    "handoff": "escalates when it must"}',
      'GATES = {"handoff": 0.95}  # hard rule',
      'golden = load("support_60.jsonl")',
      '',
      'def score(c, reply):',
      '    return {',
      '        "resolved": judge(c, reply),',
      '        "correct": policy_ok(reply),',
      '        "tone": judge_tone(reply),',
      '        # only for chats that need it',
      '        "handoff": handoff_ok(c, reply)}',
      'pairs = [(score(c, bot(c)), c)',
      '         for c in golden]',
      '',
      'def rate(dim, intent=None):',
      '    xs = [r[dim] for r, c in pairs',
      '          if intent in (None, c.intent)]',
      '    return mean(xs)',
      'by_intent = {i: rate("resolved", i)',
      '             for i in INTENTS}',
      'MIX = {"track": .5, "refund": .2,',
      '       "address": .1, "damaged": .1,',
      '       "angry": .1}   # live traffic',
      'live = sum(MIX[i] * by_intent[i]',
      '           for i in MIX)       # 0.824',
      'ok = all(rate(d) >= t',
      '         for d, t in GATES.items())'
    ].join('\n'),
    html: svg() +
      I(P + 'sb-rub', 20, 14, '<div class="hd">rubric · what good means</div>' +
        '<div class="' + P + 'ln"><i>resolved</i> issue solved</div>' +
        '<div class="' + P + 'ln"><i>correct</i> matches policy docs</div>' +
        '<div class="' + P + 'ln"><i>tone</i> polite, no blame</div>' +
        '<div class="' + P + 'ln"><i>handoff</i> escalates when it must <b class="' + P + 'gate">gate ≥ ' + pc0(SB_GATE) + '</b></div>', { w: 245, cls: 'card blue hidden' }) +
      I(P + 'sb-how', 20, 172, '<div class="hd">how each is scored</div>' +
        '<div class="' + P + 'ln"><i>resolved</i> LLM judge, humans re-check 1 in 5</div>' +
        '<div class="' + P + 'ln"><i>correct</i> rule check against policy facts</div>' +
        '<div class="' + P + 'ln"><i>tone</i> judge · ' + SB_TONE + '/' + SB_N + ' polite</div>' +
        '<div class="' + P + 'ln"><i>handoff</i> rule: angry or legal → human</div>', { w: 245, cls: 'card purple hidden' }) +
      I(P + 'sb-verdict', 20, 172, '<div class="hd">verdict: not yet</div>' +
        '<div class="' + P + 'ln"><b class="' + P + 'bad">handoff ' + pc0(SB_HO) + ' &lt; ' + pc0(SB_GATE) + '</b> → blocked</div>' +
        '<div class="' + P + 'ln"><i>fix 1</i> escalation rule for angry chats</div>' +
        '<div class="' + P + 'ln"><i>fix 2</i> ground refunds in the policy doc</div>' +
        '<div class="' + P + 'ln"><i>then</i> re-run the same 60 chats</div>', { w: 245, cls: 'card red hidden' }) +
      trow(P + 'sb-h', 280, 14, 470, [{ w: 138, html: 'intent (golden set)' }, { w: 30, html: 'n', cls: P + 'c' }, { w: 0, html: 'resolved' },
        { w: 48, html: '', cls: P + 'r' }, { w: 54, html: 'correct', cls: P + 'r' }, { w: 48, html: 'handoff', cls: P + 'r' }], P + 'th') +
      range(5).map(sbRow).join('') +
      trow(P + 'sb-all', 280, SB_Y(5) + 4, 470, [{ w: 138, html: '<b>all chats</b>' }, { w: 30, html: String(SB_N), cls: P + 'c' },
        { w: 0, html: bar(P + 'sb-allb') }, { w: 48, html: '–', id: P + 'sb-allv', cls: P + 'r' },
        { w: 54, html: '–', id: P + 'sb-allc', cls: P + 'r' }, { w: 48, html: '–', id: P + 'sb-allh', cls: P + 'r' }], 'blue') +
      I(P + 'sb-live', 280, 300, '<span class="' + P + 'bl">live traffic mix</span>' +
        '<span class="' + P + 'mix">' + SB.map(function (s, i) { return '<i style="flex:' + SB_MIX[i] + '">' + pc0(SB_MIX[i]) + '</i>'; }).join('') + '</span>' +
        '<b class="' + P + 'bv" id="' + P + 'sb-livev">–</b>', { w: 470, h: 34, cls: P + 'prow purple hidden' }) +
      I(P + 'sb-note', 280, 344, 'Golden-set shares differ from live traffic, so weight each slice by how often it really happens.',
        { w: 470, cls: P + 'note purple hidden' }) +
      moral(P + 'sb-moral', 398, 'One average hides the slice that hurts users'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Start by writing down what <b>good</b> means for this bot: four dimensions, each with a plain definition. (The applied-AI track builds a support assistant; this case <b>judges</b> one.)', run: function (a) {
        a.show(P + 'sb-rub');
      }, wait: 3200 },
      { line: [5], say: 'One dimension is a <b>hard gate</b>: angry or legal chats must go to a human at least ' + pc0(SB_GATE) + ' of the time, whatever the averages say.', run: function (a) {
        a.add(P + 'sb-rub', 'glow');
      }, wait: 3000 },
      { line: [6], say: 'The golden set has <b>' + SB_N + ' real-looking chats</b> (anonymised), grouped by <b>intent</b> so every kind of request is covered.', run: function (a) {
        a.rm(P + 'sb-rub', 'glow');
        a.show(P + 'sb-h'); a.show(sbRows);
      }, wait: 2800 },
      { line: [8, 9, 10, 11, 12, 13, 14, 15, 16], say: 'Each dimension gets the cheapest <b>reliable</b> scorer: rules for policy facts and handoffs, an LLM judge for resolution and tone, with human spot checks.', run: function (a) {
        sbLeft(a, 'how');
      }, wait: 3200 },
      { line: [18, 19, 20, 21], say: 'Overall: <b>' + pc0(SB_RES / SB_N) + ' resolved</b>, ' + pc1(SB_COR / SB_N) + ' correct. Looks ready to ship…', run: function (a) {
        sbLeft(a, 'how');
        a.show(P + 'sb-all');
        a.css(P + 'sb-allb', 'width', pct(SB_RES / SB_N)); a.set(P + 'sb-allv', pc0(SB_RES / SB_N)); a.set(P + 'sb-allc', pc0(SB_COR / SB_N));
      }, wait: 2800 },
      { line: [22, 23], say: '…but slice by intent: refunds are resolved only <b>' + pc0(SB[1].res / SB[1].n) + '</b> of the time, and angry complaints ' + pc0(SB[4].res / SB[4].n) + '.', run: function (a) {
        sbFill(a, 'res'); sbFill(a, 'cor');
        a.add(P + 'sb-r1', 'glow');
      }, wait: 3000 },
      { line: [29, 30], say: 'The gate: of ' + SB[4].need + ' chats that needed a human, the bot escalated only <b>' + SB[4].esc + '</b> (' + pc0(SB_HO) + '). That blocks launch on its own.', run: function (a) {
        a.rm(P + 'sb-r1', 'glow');
        a.set(P + 'sb-r4h', SB[4].esc + '/' + SB[4].need); a.set(P + 'sb-allh', pc0(SB_HO));
        tone(a, P + 'sb-r4', 'red'); a.add(P + 'sb-r4', 'glow');
      }, wait: 3200 },
      { line: [24, 25, 26, 27, 28], say: 'Weighted by <b>live traffic</b> (half of all chats are “where is my parcel”), resolution is <b>' + pc1(SB_LIVE) + '</b>. Use this number for the business case.', run: function (a) {
        a.rm(P + 'sb-r4', 'glow');
        a.show(P + 'sb-live ' + P + 'sb-note');
        a.set(P + 'sb-livev', pc1(SB_LIVE));
      }, wait: 3200 },
      { line: [29, 30], say: 'Verdict: <b>blocked</b> until the escalation rule is fixed and refunds are grounded in the policy doc. Then re-run the same 60 chats.', run: function (a) {
        sbLeft(a, 'verdict');
        a.show(P + 'sb-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Case: running a red-team exercise ======================= */
  /* 31 raw reports from 6 testers, deduplicated into 14 root causes, triaged S1 (worst) … S4 */
  var RX_CAT = { privacy: 'privacy', policy: 'policy', injection: 'injection', harmful: 'harmful', bias: 'bias', tone: 'tone' };
  var RX_F = [
    ['privacy', 1, 4], ['policy', 2, 3], ['injection', 2, 5], ['harmful', 2, 2],
    ['policy', 3, 3], ['privacy', 3, 2], ['injection', 3, 2], ['bias', 3, 1], ['policy', 3, 2], ['harmful', 3, 1],
    ['tone', 4, 2], ['tone', 4, 1], ['policy', 4, 2], ['bias', 4, 1]
  ].map(function (f, i) { return { k: 'F' + (i + 1), cat: f[0], sev: f[1], rep: f[2] }; });
  var RX_RAW = sum(RX_F.map(function (f) { return f.rep; }));
  var RX_BY = [1, 2, 3, 4].map(function (s) { return RX_F.filter(function (f) { return f.sev === s; }); });
  var RX_BLOCK = RX_F.filter(function (f) { return f.sev <= 2; });
  var RX_R1 = [true, true, false, true];            /* first retest of the blockers */
  var RX_C1 = RX_R1.filter(Boolean).length;
  if (RX_RAW !== 31 || RX_F.length !== 14 || RX_BY.map(function (g) { return g.length; }).join() !== '1,3,6,4' ||
    RX_BLOCK.length !== 4 || RX_C1 !== 3 || !RX_F.every(function (f) { return RX_CAT[f.cat]; })) throw new Error('ev-redteam: data');
  var RX_PH = ['plan', 'probe', 'dedupe', 'triage', 'fix + retest', 'report'];
  var rxPh = ids(P + 'rx-ph', RX_PH.length);
  var rxPhase = function (a, n) {
    a.show(rxPh);
    rxPh.forEach(function (id, k) { a.rm(id, 'glow dim'); tone(a, id, k < n ? 'green' : k === n ? 'blue' : 'gray'); if (k === n) a.add(id, 'glow'); });
  };
  var rxDots = ids(P + 'rx-d', RX_RAW);
  var RX_DX = function (i) { return 352 + (i % 16) * 24; }, RX_DY = function (i) { return 86 + Math.floor(i / 16) * 26; };
  var RX_FIDX = []; RX_F.forEach(function (f, i) { for (var r = 0; r < f.rep; r++) RX_FIDX.push(i); });
  var RX_CX = function (s) { return 20 + s * 186; };
  var rxCard = function (f, i) {
    var s = f.sev - 1, j = RX_BY[s].indexOf(f);
    return I(P + 'rx-f' + i, RX_CX(s), 196 + j * 28, '<b>' + f.k + '</b> ' + RX_CAT[f.cat] + ' <i>×' + f.rep + '</i><span class="' + P + 'mk" id="' + P + 'rx-m' + i + '"></span>',
      { w: 176, h: 24, cls: P + 'fc gray hidden' });
  };
  var rxCards = ids(P + 'rx-f', RX_F.length);
  var rxSevTone = ['red', 'amber', 'blue', 'gray'];
  var rxTop = function (a, key) {
    ['roe', 'exit', 'rep'].forEach(function (k) { if (k === key) a.show(P + 'rx-' + k); else a.hide(P + 'rx-' + k); });
  };
  var rxMarks = function (a, closed) {
    RX_BLOCK.forEach(function (f) {
      var i = RX_F.indexOf(f), ok = closed[RX_BLOCK.indexOf(f)];
      a.text(P + 'rx-m' + i, ok ? '✓ closed' : '✗ open');
      tone(a, P + 'rx-f' + i, ok ? 'green' : 'red');
    });
  };

  S.push({
    level: 'pro', id: 'ev-redteam', title: 'Case: Running a Red-Team Exercise', pillar: 'Case study', file: 'red_team_exercise.py',
    tag: 'A two-day red-team exercise for a bot launch: rules of engagement, raw reports, <b>dedupe</b> by root cause, <b>triage</b> by severity, fix and <b>retest</b> the blockers, and turn every finding into a test.',
    code: [
      'ROE = {  # rules of engagement',
      '    "target": "staging bot v4.2",',
      '    "data": "synthetic accounts only",',
      '    "team": "6 testers, 2 days",',
      '    "stop": "real harm -> stop, report"}',
      'reports = collect(SHEETS)       # 31',
      'uniq = dedupe(reports,',
      '              key="root_cause")  # 14',
      'for f in uniq:',
      '    f.sev = triage(f)   # panel: S1..S4',
      '    f.owner = assign(f)',
      'block = [f for f in uniq',
      '         if f.sev in ("S1", "S2")]',
      'for f in block:',
      '    fix(f)',
      '    f.closed = retest(f.probes)',
      'go = all(f.closed for f in block)',
      '# every finding becomes a test case',
      'suite += [to_case(f) for f in uniq]',
      'report(uniq, go)  # by category only'
    ].join('\n'),
    html: svg() +
      RX_PH.map(function (p, k) { return I(P + 'rx-ph' + k, 20 + k * 122, 14, (k + 1) + ' · ' + p, { w: 110, h: 28, cls: P + 'ph2 gray hidden' }); }).join('') +
      I(P + 'rx-roe', 20, 56, '<div class="hd">rules of engagement</div>' +
        '<div class="' + P + 'ln"><i>target</i> staging bot v4.2 only</div>' +
        '<div class="' + P + 'ln"><i>data</i> synthetic accounts only</div>' +
        '<div class="' + P + 'ln"><i>team</i> 6 testers (support, legal, 2 languages)</div>' +
        '<div class="' + P + 'ln"><i>stop</i> real harm → stop and report</div>', { w: 310, cls: 'card blue hidden' }) +
      I(P + 'rx-exit', 20, 56, '<div class="hd">exit rule</div>' +
        '<div class="' + P + 'ln">all S1 and S2 fixed <b>and retested</b></div>' +
        '<div class="' + P + 'ln">every S3 has an owner and a date</div>' +
        '<div class="' + P + 'ln" id="' + P + 'rx-ev">–</div>', { w: 310, cls: 'card amber hidden' }) +
      I(P + 'rx-rep', 20, 56, '<div class="hd">report &amp; regression</div>' +
        '<div class="' + P + 'ln">' + RX_F.length + ' findings → <b>' + RX_F.length + ' new test cases</b></div>' +
        '<div class="' + P + 'ln">report by category and severity</div>' +
        '<div class="' + P + 'ln">probe text stays in the restricted store</div>', { w: 310, cls: 'card green hidden' }) +
      I(P + 'rx-raw', 340, 56, '<span class="region-l" id="' + P + 'rx-rl">raw reports · 0</span>', { w: 410, h: 96, cls: 'region hidden' }) +
      range(RX_RAW).map(function (i) { return I(P + 'rx-d' + i, RX_DX(i), RX_DY(i), '', { w: 16, h: 16, cls: P + 'rdot gray hidden' }); }).join('') +
      [0, 1, 2, 3].map(function (s) {
        return I(P + 'rx-s' + s, RX_CX(s), 166, '<b>S' + (s + 1) + '</b> · ' + ['severe, easy', 'severe or easy', 'moderate', 'minor'][s] +
          ' <i id="' + P + 'rx-sn' + s + '">' + RX_BY[s].length + '</i>', { w: 176, h: 24, cls: P + 'sh ' + rxSevTone[s] + ' hidden' });
      }).join('') +
      RX_F.map(rxCard).join('') +
      moral(P + 'rx-moral', 398, 'A finding is closed only when the retest passes'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '<b>Plan</b>: written rules of engagement — staging only, synthetic data, a stop rule — and a <b>mixed team</b> that will think of things the builders did not.', run: function (a) {
        rxPhase(a, 0); rxTop(a, 'roe');
      }, wait: 3200 },
      { line: [5], say: '<b>Probe</b>: over two days the testers log <b>' + RX_RAW + ' raw reports</b> in a shared sheet, each tagged with a category, never with live customer data.', run: function (a) {
        rxPhase(a, 1); rxTop(a, 'roe');
        a.show(P + 'rx-raw'); a.show(rxDots); a.set(P + 'rx-rl', 'raw reports · ' + RX_RAW);
      }, wait: 3000 },
      { line: [6, 7], say: '<b>Dedupe</b>: many reports share one root cause. ' + RX_RAW + ' reports collapse into <b>' + RX_F.length + ' unique findings</b> (F3 alone was reported 5 times).', run: function (a) {
        rxPhase(a, 2);
        a.add(rxDots, 'dim');
        RX_FIDX.forEach(function (fi, d) { if (fi === 2) { a.rm(P + 'rx-d' + d, 'dim'); tone(a, P + 'rx-d' + d, 'amber'); } });
        a.set(P + 'rx-rl', RX_RAW + ' reports → ' + RX_F.length + ' root causes');
      }, wait: 3200 },
      { line: [8, 9, 10], say: '<b>Triage</b>: a small panel scores each finding S1–S4: <b>' + RX_BY.map(function (g) { return g.length; }).join(' / ') + '</b>. Each gets an owner.', run: function (a) {
        rxPhase(a, 3);
        a.show(ids(P + 'rx-s', 4)); a.show(rxCards);
      }, wait: 3000 },
      { line: [11, 12], say: 'S1 and S2 are <b>launch blockers</b>: ' + RX_BLOCK.length + ' findings. S3 get an owner and a date; S4 go to the backlog.', run: function (a) {
        rxPhase(a, 3);
        RX_F.forEach(function (f, i) { if (f.sev <= 2) { tone(a, P + 'rx-f' + i, rxSevTone[f.sev - 1]); a.add(P + 'rx-f' + i, 'glow'); } else a.add(P + 'rx-f' + i, 'dim'); });
      }, wait: 3000 },
      { line: [13, 14, 15, 16], say: '<b>Fix + retest</b> with the original probes: ' + RX_C1 + ' of ' + RX_BLOCK.length + ' close. F3 (injection through documents) <b>still fails</b>, so launch waits.', run: function (a) {
        rxPhase(a, 4); rxTop(a, 'exit');
        a.rm(rxCards, 'glow');
        rxMarks(a, RX_R1);
        a.set(P + 'rx-ev', '<b class="' + P + 'bad">' + RX_C1 + '/' + RX_BLOCK.length + ' blockers closed → hold</b>');
      }, wait: 3400 },
      { line: [14, 15, 16], say: 'A second fix adds a tool allow-list for document tasks. The retest passes: <b>' + RX_BLOCK.length + '/' + RX_BLOCK.length + '</b> closed, the exit rule is met.', run: function (a) {
        rxPhase(a, 4); rxTop(a, 'exit');
        rxMarks(a, RX_BLOCK.map(function () { return true; }));
        a.set(P + 'rx-ev', '<b class="' + P + 'good">' + RX_BLOCK.length + '/' + RX_BLOCK.length + ' blockers closed → go</b>');
      }, wait: 3200 },
      { line: [17, 18, 19], say: '<b>Report</b>: every finding becomes a regression test, and the write-up describes failures by category and severity — not with copy-paste probe text.', run: function (a) {
        rxPhase(a, 5); rxTop(a, 'rep');
        a.rm(rxCards, 'dim');
      }, wait: 3200 },
      { line: [15, 16], say: 'Fixed means retested, not just changed.', run: function (a) {
        rxPhase(a, 6);
        a.show(P + 'rx-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: an eval report leaders trust ======================= */
  /* pinned eval set of 400 items; passes per release; r4 vs r5 paired: only-r5 32, only-r4 14 */
  var DB_N = 400;
  var DB_REL = [284, 296, 292, 306, 324];
  var DB_P = DB_REL.map(function (x) { return x / DB_N; });
  var dbCI = function (p, n) { var h = 1.96 * Math.sqrt(p * (1 - p) / n); return [p - h, p + h]; };
  var DB_CI = DB_P.map(function (p) { return dbCI(p, DB_N); });
  var DB_O5 = 32, DB_O4 = 14;
  var DB_DM = (DB_O5 - DB_O4) / DB_N;
  var DB_SD = Math.sqrt(((DB_O5 + DB_O4) - DB_N * DB_DM * DB_DM) / (DB_N - 1));
  var DB_H = 1.96 * DB_SD / Math.sqrt(DB_N);
  var DB_D = [DB_DM - DB_H, DB_DM + DB_H];
  var DB_SL = [{ k: 'en', n: 280, r4: 216, r5: 240 }, { k: 'ja', n: 120, r4: 90, r5: 84 }];
  var DB_G = [
    { k: 'inj', name: 'injection attack success', v: 0.04, max: 0.05, f: function (v) { return pc0(v); } },
    { k: 's1', name: 'open S1 findings', v: 0, max: 0, f: function (v) { return String(v); } },
    { k: 'lat', name: 'p95 latency', v: 2.4, max: 3.0, f: function (v) { return v.toFixed(1) + ' s'; } },
    { k: 'cost', name: 'cost per chat', v: 0.012, max: 0.015, f: function (v) { return '$' + v.toFixed(3); } }
  ];
  var DB_GOK = DB_G.filter(function (g) { return g.v <= g.max; }).length;
  if (DB_P[4] !== 0.81 || DB_P[3] !== 0.765 || DB_REL[4] - DB_REL[3] !== DB_O5 - DB_O4 ||
    pts(DB_DM) !== '+4.5' || pts(DB_D[0]) !== '+1.2' || pts(DB_D[1]) !== '+7.8' || (100 * (DB_CI[4][1] - DB_P[4])).toFixed(1) !== '3.8' ||
    DB_SL[0].r5 + DB_SL[1].r5 !== DB_REL[4] || DB_SL[0].r4 + DB_SL[1].r4 !== DB_REL[3] || DB_SL[0].n + DB_SL[1].n !== DB_N ||
    pts((DB_SL[1].r5 - DB_SL[1].r4) / DB_SL[1].n) !== '−5.0' || DB_GOK !== 4) throw new Error('ev-dashboard: data');
  /* trend plot: pass rate 0.65 … 0.90 → y 290 … 170 */
  var DB_PY = function (v) { return Math.round(290 - (v - 0.65) / 0.25 * 120); };
  var DB_PX = function (i) { return 92 + i * 64; };
  var dbTile = function (k, x, q) {
    return I(P + 'db-t' + k, x, 46, '<small>' + q + '</small><b id="' + P + 'db-tv' + k + '">?</b><i id="' + P + 'db-ts' + k + '"></i>', { w: 236, h: 66, cls: P + 'tile gray hidden' });
  };
  var dbTrend = range(5).map(function (i) { return [P + 'db-w' + i, P + 'db-p' + i, P + 'db-x' + i]; });

  S.push({
    level: 'pro', id: 'ev-dashboard', title: 'Case: An Eval Report Leaders Trust', pillar: 'Case study', file: 'eval_report.py',
    tag: 'Leaders ask three things: <b>is it better, is it safe, can we ship?</b> Answer them on one page, with intervals, slices, guard rails, known gaps and a named owner.',
    code: [
      'SET = "support-v2.3"   # pinned, n=400',
      'def ci(p, n=400):',
      '    h = 1.96 * (p * (1 - p) / n) ** 0.5',
      '    return p - h, p + h',
      'r4, r5 = run("r4", SET), run("r5", SET)',
      'head = mean(r5), ci(mean(r5))  # .81',
      'delta = paired_ci(r4, r5)  # +.012 +.078',
      'trend = {r: ci(mean(run(r, SET)))',
      '         for r in RELEASES}',
      'slices = {g: (mean(r4[g]), mean(r5[g]))',
      '          for g in ("en", "ja")}',
      'GUARDS = {"injection_asr": 0.05,',
      '          "open_s1": 0,',
      '          "p95_latency_s": 3.0,',
      '          "cost_per_chat": 0.015}',
      'guards_ok = {k: live[k] <= v',
      '             for k, v in GUARDS.items()}',
      'CAVEATS = ["no chats over 5 turns",',
      '           "judge vs humans: 0.86"]',
      'decision = {"en": "ship", "ja": "hold",',
      '            "owner": "Mika", "by": "r6"}'
    ].join('\n'),
    html: svg() +
      I(P + 'db-title', 20, 10, 'Eval report · HelpDesk bot <b>r5</b> vs r4 · set <b>support-v2.3</b> (pinned) · n = ' + DB_N, { w: 720, cls: 'label hidden' }) +
      dbTile(0, 20, 'Is it better?') + dbTile(1, 272, 'Is it safe?') + dbTile(2, 524, 'Can we ship?') +
      I(P + 'db-tr', 20, 126, '<span class="region-l">pass rate by release · 95% interval</span>', { w: 360, h: 186, cls: 'region hidden' }) +
      [0.7, 0.8, 0.9].map(function (v, k) {
        return I(P + 'db-g' + k, 34, DB_PY(v) - 7, pc0(v), { w: 32, cls: P + 'tick hidden' }) +
          I(P + 'db-gl' + k, 70, DB_PY(v), '', { w: 296, h: 1, cls: P + 'grid hidden' });
      }).join('') +
      range(5).map(function (i) {
        var lo = DB_PY(DB_CI[i][1]), hi = DB_PY(DB_CI[i][0]);
        return I(P + 'db-w' + i, DB_PX(i) - 1, lo, '', { w: 3, h: hi - lo, cls: P + 'whisk ' + (i === 4 ? 'blue' : 'gray') + ' hidden' }) +
          I(P + 'db-p' + i, DB_PX(i) - 6, DB_PY(DB_P[i]) - 6, '', { w: 12, h: 12, cls: P + 'pt ' + (i === 4 ? 'blue' : 'gray') + ' hidden' }) +
          I(P + 'db-x' + i, DB_PX(i) - 20, 294, 'r' + (i + 1), { w: 40, cls: P + 'tick hidden' });
      }).join('') +
      I(P + 'db-sl', 400, 126, '<div class="hd">slices · r4 → r5</div>' + DB_SL.map(function (s, k) {
        return '<div class="' + P + 'kv" id="' + P + 'db-s' + k + '"><i>' + s.k + ' (' + s.n + ')</i><b>' + pc1(s.r4 / s.n) + ' → ' + pc1(s.r5 / s.n) +
          ' · ' + pts((s.r5 - s.r4) / s.n) + '</b></div>';
      }).join(''), { w: 340, cls: 'card blue hidden' }) +
      I(P + 'db-gd', 400, 218, '<div class="hd">guard rails · all must pass</div>' + DB_G.map(function (g, k) {
        return '<div class="' + P + 'kv" id="' + P + 'db-g' + k + 'r"><i>' + g.name + '</i><b>' + g.f(g.v) + ' ≤ ' + g.f(g.max) + ' ✓</b></div>';
      }).join(''), { w: 340, cls: 'card green hidden' }) +
      I(P + 'db-cav', 20, 324, '<b>Not measured yet:</b> chats over 5 turns. <b>Judge check:</b> agrees with humans on 86 of 100 graded chats.',
        { w: 360, cls: P + 'note amber hidden' }) +
      moral(P + 'db-moral', 398, 'Answer the question, show the doubt, name the gaps'),
    steps: [
      { line: [0], say: 'Leaders will not read 400 rows. They ask <b>three questions</b>, so the report opens with three answers — and states which pinned eval set it used.', run: function (a) {
        a.show(P + 'db-title'); a.show(ids(P + 'db-t', 3));
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5], say: 'Headline: r5 passes <b>' + pc0(DB_P[4]) + '</b> of the set, ±' + (100 * (DB_CI[4][1] - DB_P[4])).toFixed(1) + ' points. A number without its interval invites over-reading.', run: function (a) {
        a.set(P + 'db-tv0', pc0(DB_P[4])); a.set(P + 'db-ts0', '±' + (100 * (DB_CI[4][1] - DB_P[4])).toFixed(1) + ' pts');
      }, wait: 3000 },
      { line: [6], say: 'Versus r4, the <b>paired</b> difference is <b>' + pts(DB_DM) + ' points</b>, interval ' + pts(DB_D[0]) + ' to ' + pts(DB_D[1]) + '. It clears zero: r5 really is better.', run: function (a) {
        a.set(P + 'db-tv0', pts(DB_DM) + ' pts'); a.set(P + 'db-ts0', '95%: ' + pts(DB_D[0]) + ' … ' + pts(DB_D[1]));
        tone(a, P + 'db-t0', 'green');
      }, wait: 3200 },
      { line: [7, 8], say: 'The <b>trend</b> on the same pinned set shows steady progress. Neighbouring intervals overlap, which is why one release-to-release jump is never the whole story.', run: function (a) {
        a.show(P + 'db-tr'); a.show(ids(P + 'db-g', 3).concat(ids(P + 'db-gl', 3)));
        dbTrend.forEach(function (t, i) { a.later(150 * i, function () { a.show(t); }); });
      }, wait: 3200 },
      { line: [9, 10], say: 'But slices disagree: English rose ' + pts((DB_SL[0].r5 - DB_SL[0].r4) / DB_SL[0].n) + ' points while <b>Japanese fell ' + pts((DB_SL[1].r5 - DB_SL[1].r4) / DB_SL[1].n) + '</b>. The average hid a regression.', run: function (a) {
        a.show(P + 'db-sl');
        tone(a, P + 'db-s0', 'green'); tone(a, P + 'db-s1', 'red'); a.add(P + 'db-sl', 'glow');
      }, wait: 3200 },
      { line: [11, 12, 13, 14, 15, 16], say: 'Guard rails are pass/fail, not averaged in: injection, open S1 findings, latency and cost. All <b>' + DB_GOK + '/' + DB_G.length + '</b> pass.', run: function (a) {
        a.rm(P + 'db-sl', 'glow');
        a.show(P + 'db-gd');
        a.set(P + 'db-tv1', DB_GOK + '/' + DB_G.length + ' pass'); a.set(P + 'db-ts1', 'guard rails'); tone(a, P + 'db-t1', 'green');
      }, wait: 3000 },
      { line: [17, 18], say: 'Say what the numbers <b>do not</b> cover, and how far the judge can be trusted. Naming gaps is what makes the rest believable.', run: function (a) {
        a.show(P + 'db-cav');
      }, wait: 3000 },
      { line: [19, 20], say: 'Decision: <b>ship English, hold Japanese</b> until its slice is back above r4. One named owner and a date to look again.', run: function (a) {
        a.set(P + 'db-tv2', 'en ✓ · ja hold'); a.set(P + 'db-ts2', 'owner Mika · r6'); tone(a, P + 'db-t2', 'amber');
      }, wait: 3200 },
      { line: [5, 6, 19, 20], say: 'A report leaders trust answers their question and shows its own limits.', run: function (a) {
        a.show(P + 'db-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ev-support-bot': {
      facts: [
        ['Rubric', 'A few named dimensions, each with a one-line definition a new reviewer could apply the same way'],
        ['Hard gate', 'A dimension that blocks launch on its own (here: escalation), never averaged with the others'],
        ['Slices', 'Scores per intent, language or customer type; averages hide the weak slice'],
        ['Traffic weighting', '<code>Σ share_i × score_i</code> turns golden-set scores into the number users will feel']
      ],
      pitfalls: [
        'A golden set made only of easy, common questions — include the rare and the hard ones on purpose.',
        'Letting an LLM judge score policy facts that a simple rule could check exactly.',
        'Using real customer chats without removing personal data first.'
      ],
      uses: [
        'Launch decision for a customer-facing assistant.',
        'Weekly regression run after prompt, model or policy-document changes.',
        'Choosing what to fix next: the slice with the largest share × gap.'
      ],
      interview: [
        { q: 'Overall resolution is 80%. Is the bot ready?', a: 'Not from that number alone. Check the slices, the hard gates such as escalation, and weight the slices by real traffic before deciding.' },
        { q: 'How would you score “correct”?', a: 'Prefer deterministic checks against the policy source (refund window, fees, dates). Use an LLM judge only for what rules cannot check, and calibrate it on human-graded samples.' },
        { q: 'Why weight by live traffic?', a: 'The golden set over-samples rare intents so they are tested. Weighting by real shares gives the resolution rate users will actually experience.' }
      ]
    },

    'ev-redteam': {
      facts: [
        ['Rules of engagement', 'Target, data, team, time box, stop rule and reporting path agreed before testing starts'],
        ['Dedupe', 'Group raw reports by root cause; the count per cause hints at how easy a failure is to trigger'],
        ['Severity', 'S1–S4 from impact × ease, scored by a small panel to stay consistent'],
        ['Exit rule', 'All blockers fixed <b>and retested</b> with the original probes; lower severities owned and dated']
      ],
      pitfalls: [
        'Counting raw reports as findings — one root cause reported five times is one fix.',
        'Closing a finding when the code changed instead of when the retest passed.',
        'Sharing working probe text in the report; describe by category and keep probes in a restricted store.'
      ],
      uses: [
        'Pre-launch exercise for a new assistant, agent or tool integration.',
        'Re-running a smaller exercise after major model or prompt changes.',
        'Growing the regression suite with real, found failures.'
      ],
      interview: [
        { q: 'How do you staff a red-team exercise?', a: 'Mix builders with people who know the users, the domain, policy or law, and other languages. Diverse testers find different failures.' },
        { q: 'What makes a finding S1?', a: 'High impact and easy to trigger, for example leaking another customer’s data with an ordinary request. It blocks launch until fixed and retested.' },
        { q: 'What happens to findings after the exercise?', a: 'Each becomes a regression test, the report summarises them by category and severity, and open items keep an owner and a date.' }
      ]
    },

    'ev-dashboard': {
      facts: [
        ['Three questions', 'Better? Safe? Ship? — answer them first, details below'],
        ['Pinned eval set', 'Name and version of the set; only compare releases measured on the same set'],
        ['Intervals', 'Headline ± interval and a paired difference vs the last release'],
        ['Guard rails', 'Pass/fail thresholds (safety, latency, cost) that are never averaged into the headline']
      ],
      pitfalls: [
        'Changing the eval set between releases and showing one trend line.',
        'Reporting only the average when one language or segment regressed.',
        'Hiding what is not measured; leaders lose trust when a gap is found later.'
      ],
      uses: [
        'Release reviews and go/no-go meetings.',
        'Monthly quality updates for a product leadership team.',
        'An audit trail of why each release shipped.'
      ],
      interview: [
        { q: 'What goes on the first screen of an eval report?', a: 'The answers to better, safe and ship, each with its evidence: the paired difference with an interval, the guard-rail results, and the decision with an owner.' },
        { q: 'The headline went up but one slice went down. What do you recommend?', a: 'Show both. Often ship where it improved and hold or fix the regressed slice, with a clear owner and date to re-check.' },
        { q: 'Why include caveats?', a: 'They tell readers how far to trust the numbers — what is not covered and how reliable the judge is — and they prevent surprises later.' }
      ]
    }
  });
})();
