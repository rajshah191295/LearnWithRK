/* Human Philosophy track — Real-world lessons (level 'pro'): philosophy applied to decisions at work
 * and in life, with fictional people and companies.
 *   ph-ethics-at-work · ph-ai-ethics · ph-argument-mapping · ph-meaning-of-work
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Step `line` numbers are 0-indexed lines of each lesson's notes.
 * Every number on stage is computed from the fixed data below, with a check that throws if it drifts
 * from the numbers written in the notes. Every step sets its end state directly (a.later runs
 * immediately while fast-forwarding), so a deep link lands on the same picture as live playback.
 * Element ids and classes are prefixed dph-p-; CSS lives in realworld.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  /* key/value line inside a card */
  var kv = function (key, val, id) { return '<div class="dph-p-kv"><i>' + key + '</i><b' + (id ? ' id="' + id + '"' : '') + '>' + val + '</b></div>'; };

  /* stick figure, same drawing as the core lessons (styled by track.css .ph-fig) */
  var FIG = '<svg viewBox="0 0 40 90" aria-hidden="true">' +
    '<path class="ph-limb" d="M20 23 V56 M20 56 L10 86 M20 56 L30 86"/>' +
    '<path class="ph-limb ph-a1" d="M20 33 L8 51 M20 33 L32 51"/>' +
    '<path class="ph-limb ph-a2" d="M20 33 L8 51 M20 33 L37 22"/>' +
    '<circle class="ph-head" cx="20" cy="12" r="10"/>' +
    '<path class="ph-smile" d="M15.5 11.5 Q20 15.5 24.5 11.5"/><path class="ph-frown" d="M15.5 14.5 Q20 10.5 24.5 14.5"/></svg>';
  var fig = function (id, x, y, w, cls) { return I(id, x, y, FIG, { w: w, h: Math.round(w * 90 / 40), cls: 'ph-fig ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Ethics at work: three lenses on a recall ======================= */
  var EW_UNITS = 200000, EW_RATE = 1 / 10000, EW_FIX = 15;          /* € per repaired kettle */
  var EW_EXP = Math.round(EW_UNITS * EW_RATE);                       /* expected overheats */
  var EW_OPT = [
    { t: 'A · Quiet fix: new units only', reach: 0 },
    { t: 'B · Repair only if customers ask', reach: 0.25 },
    { t: 'C · Public recall, free repair', reach: 0.8 }
  ];
  EW_OPT.forEach(function (o) {
    o.cost = Math.round(EW_UNITS * o.reach) * EW_FIX;
    o.left = Math.round(EW_EXP * (1 - o.reach));
    o.saved = EW_EXP - o.left;
    o.per = o.saved ? o.cost / o.saved : 0;
  });
  var eur = function (v) { return v >= 1e6 ? '€' + (v / 1e6).toFixed(1) + 'M' : v >= 1000 ? '€' + Math.round(v / 1000) + 'k' : '€' + v; };
  if (EW_EXP !== 20 || EW_OPT.map(function (o) { return o.left; }).join() !== '20,15,4' ||
      EW_OPT.map(function (o) { return o.cost; }).join() !== '0,750000,2400000' ||
      EW_OPT[1].per !== 150000 || EW_OPT[2].per !== 150000) throw new Error('ph-ethics-at-work: data');
  /* verdict per lens (0 = fails, 1 = partly, 2 = passes) for options A, B, C; labels per lens */
  var EW_V = [[0, 0, 0], [1, 1, 1], [2, 2, 2]];
  var EW_LENS = [
    ['✗ most harm', '~ some harm', '✓ least harm'],
    ['✗ hides risk', '~ half-told', '✓ tells all'],
    ['✗ fails test', '~ timid', '✓ open']
  ];
  var EW_TONE = ['red', 'amber', 'green'];
  var ewRow = function (o, k) {
    var id = 'dph-p-ew-r' + k;
    return I(id, 20, 180 + k * 42,
      '<span class="dph-p-o">' + o.t + '</span><span class="dph-p-n" id="' + id + 'c">–</span><span class="dph-p-n" id="' + id + 'l">–</span>' +
      range(3).map(function (l) { return '<span class="dph-p-v" id="' + id + 'v' + l + '">–</span>'; }).join(''),
      { w: 760, h: 36, cls: 'dph-p-row gray hidden' });
  };
  var ewLens = function (a, l) {
    EW_OPT.forEach(function (o, k) {
      var id = 'dph-p-ew-r' + k + 'v' + l, v = EW_V[k][l];
      a.set(id, EW_LENS[l][v]); tone(a, id, EW_TONE[v]);
    });
  };
  var EW_CARDS = 'dph-p-ew-note dph-p-ew-news dph-p-ew-dec';

  S.push({
    level: 'pro', id: 'ph-ethics-at-work', title: 'Ethics at Work: A Product Recall', pillar: 'Applied ethics', file: 'recall-decision.md',
    tag: 'A hard call at a fictional appliance maker, tested through three lenses — <b>consequences</b>, <b>duties</b> and <b>character</b> — with real numbers.',
    code: [
      '# Case: Corvane Appliances (fictional)',
      'Kettle K2: 200,000 sold',
      'Test lab: 1 in 10,000 can overheat',
      '→ about 20 overheats expected',
      '',
      '# Step 1: who is affected?',
      'Customers, staff, owners, regulator',
      '',
      '# Step 2: list the real options',
      'A. Quiet fix: change new units only',
      'B. Repair only if customers ask (25%)',
      'C. Public recall, free repair (80%)',
      '- a repair costs €15 per kettle',
      '',
      '# Step 3: test each option with 3 lenses',
      'Consequences: least harm for the cost?',
      'Duties: honest? respects people’s choices?',
      'Virtue: what would a person of integrity do?',
      '- newspaper test: could we explain it openly?',
      '',
      '# Step 4: decide and write it down',
      'Lenses agree → act. Lenses clash → name the',
      'trade-off, choose, and record the reasons'
    ].join('\n'),
    html: svg() +
      I('dph-p-ew-case', 20, 14, '<div class="hd">Corvane · kettle K2</div>' +
        kv('sold', num(EW_UNITS)) + kv('fault rate', '1 in ' + num(Math.round(1 / EW_RATE))) +
        kv('expected overheats', '<span id="dph-p-ew-exp">–</span>'), { w: 300, cls: 'card blue hidden' }) +
      fig('dph-p-ew-fig', 368, 16, 30, 'blue') +
      I('dph-p-ew-figl', 318, 88, 'Mira · quality lead', { w: 130, cls: 'ph-lab blue hidden' }) +
      I('dph-p-ew-who', 460, 14, '<span class="dph-p-rl">who is affected</span>', { w: 320, h: 126, cls: 'region hidden' }) +
      ['customers · safety', 'staff · jobs', 'owners · cost', 'regulator · law'].map(function (t, k) {
        return I('dph-p-ew-s' + k, 474 + (k % 2) * 150, 46 + Math.floor(k / 2) * 44, t, { w: 140, cls: 'ph-ch ' + ['red', 'blue', 'amber', 'purple'][k] + ' hidden' });
      }).join('') +
      I('dph-p-ew-hd', 20, 148, '<span class="dph-p-o">option</span><span class="dph-p-n">cost</span><span class="dph-p-n">overheats left</span>' +
        '<span class="dph-p-v">consequences</span><span class="dph-p-v">duties</span><span class="dph-p-v">virtue</span>',
        { w: 760, h: 28, cls: 'dph-p-row dph-p-head hidden' }) +
      EW_OPT.map(ewRow).join('') +
      I('dph-p-ew-note', 20, 314, '<b>Cost per overheat prevented:</b> B ' + eur(EW_OPT[1].per) + ' · C ' + eur(EW_OPT[2].per) +
        '<small>The same price for each one — but only C prevents ' + EW_OPT[2].saved + ' of ' + EW_EXP + '.</small>', { w: 760, cls: 'dph-p-note amber hidden' }) +
      I('dph-p-ew-news', 20, 314, '<q>Corvane knew about the K2 fault and kept quiet</q><small>The newspaper test for option A: could we defend this in public?</small>',
        { w: 760, cls: 'dph-p-note dph-p-news red hidden' }) +
      I('dph-p-ew-dec', 20, 314, '<b>Decision: option C, a public recall.</b>' +
        '<small>' + eur(EW_OPT[2].cost) + ' prevents ' + EW_OPT[2].saved + ' of ' + EW_EXP + ' expected overheats · all three lenses agree · reasons written down</small>',
        { w: 760, cls: 'dph-p-note green hidden' }) +
      moral('dph-p-ew-m', 'Test a hard call with consequences, duties and character — then write down why'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Mira, quality lead at <b>Corvane</b>, learns that 1 in 10,000 K2 kettles can overheat. With 200,000 sold, that is about <b>' + EW_EXP + ' overheats</b>.', run: function (a) {
        a.show('dph-p-ew-case dph-p-ew-fig dph-p-ew-figl'); a.set('dph-p-ew-exp', String(EW_EXP));
        a.add('dph-p-ew-case', 'glow');
      }, wait: 3000 },
      { line: [5, 6], say: 'First, list <b>who is affected</b>. Ethics starts by seeing everyone with a stake, not just the people in the room.', run: function (a) {
        a.rm('dph-p-ew-case', 'glow'); a.show('dph-p-ew-who');
        range(4).forEach(function (k) { a.later(200 + k * 200, function () { a.show('dph-p-ew-s' + k); }); });
      }, wait: 3000 },
      { line: [8, 9, 10, 11], say: 'Next, list the <b>real options</b>. Hard calls often hide a third way; here there are three.', run: function (a) {
        a.show('dph-p-ew-hd');
        range(3).forEach(function (k) { a.later(k * 200, function () { a.show('dph-p-ew-r' + k); }); });
      }, wait: 2800 },
      { line: [10, 11, 12], say: 'Put numbers on them: a repair costs €15. A quiet fix costs nothing now but leaves all ' + EW_EXP + ' overheats; a recall costs <b>' + eur(EW_OPT[2].cost) + '</b> and leaves ' + EW_OPT[2].left + '.', run: function (a) {
        EW_OPT.forEach(function (o, k) {
          a.set('dph-p-ew-r' + k + 'c', eur(o.cost));
          a.set('dph-p-ew-r' + k + 'l', String(o.left));
        });
      }, wait: 3200 },
      { line: [14, 15], say: '<b>Consequences</b> lens: which option does the least harm for the cost? B and C cost the same per overheat prevented, but C prevents far more.', run: function (a) {
        ewLens(a, 0); a.hide(EW_CARDS); a.show('dph-p-ew-note');
      }, wait: 3400 },
      { line: [16], say: '<b>Duties</b> lens: customers have a right to know about a risk to their safety. A hides it; B tells only the few who complain.', run: function (a) {
        ewLens(a, 1); a.hide(EW_CARDS);
      }, wait: 3200 },
      { line: [17, 18], say: '<b>Virtue</b> lens: what would an honest, brave company do? The <b>newspaper test</b> makes it concrete — A could not survive this headline.', run: function (a) {
        ewLens(a, 2); a.hide(EW_CARDS); a.show('dph-p-ew-news'); a.flash('dph-p-ew-news', 'shake');
      }, wait: 3400 },
      { line: [20, 21, 22], say: 'All three lenses point to <b>C</b>. Mira recommends the recall and writes down the reasons, so the decision can be checked later.', run: function (a) {
        a.hide(EW_CARDS); a.show('dph-p-ew-dec');
        a.add('dph-p-ew-r0 dph-p-ew-r1', 'dim'); tone(a, 'dph-p-ew-r2', 'green'); a.add('dph-p-ew-r2', 'glow');
        a.add('dph-p-ew-fig', 'ph-happy');
      }, wait: 3400 },
      { line: [21, 22], say: 'When the lenses <b>clash</b>, no formula decides. Name the trade-off, choose, and record why — that is what makes a decision defensible.', run: function (a) {
        a.rm('dph-p-ew-r2', 'glow'); a.show('dph-p-ew-m');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. AI ethics: auditing a hiring screener ======================= */
  var AI_GROUPS = [
    { t: 'under 40', apps: 600, pass: 180, after: 180 },
    { t: '40 and over', apps: 400, pass: 84, after: 108 }
  ];
  var AI_RULE = 0.8;
  var aiRate = function (g, after) { return (after ? g.after : g.pass) / g.apps; };
  var aiRatio = function (after) { return aiRate(AI_GROUPS[1], after) / aiRate(AI_GROUPS[0], after); };
  var AI_TOTAL = AI_GROUPS[0].apps + AI_GROUPS[1].apps, AI_PASS = AI_GROUPS[0].pass + AI_GROUPS[1].pass;
  var r2 = function (v) { return (Math.round(v * 100) / 100).toFixed(2); };
  if (AI_TOTAL !== 1000 || AI_PASS !== 264 || pct(aiRate(AI_GROUPS[0])) !== '30%' || pct(aiRate(AI_GROUPS[1])) !== '21%' ||
      r2(aiRatio(false)) !== '0.70' || pct(aiRate(AI_GROUPS[1], true)) !== '27%' || r2(aiRatio(true)) !== '0.90' ||
      aiRatio(false) >= AI_RULE || aiRatio(true) < AI_RULE) throw new Error('ph-ai-ethics: data');
  var AI_PR = [
    ['Fairness', 'equal chances'], ['Transparency', 'people know AI is used'], ['Accountability', 'a named owner'],
    ['Human oversight', 'a person can review'], ['Privacy', 'only the data the job needs']
  ];
  var aiBar = function (g, k) {
    var id = 'dph-p-ai-g' + k;
    return I(id, 20, 86 + k * 40, '<span class="dph-p-bl">' + g.t + '</span><span class="dph-p-bar"><i id="' + id + 'b"></i></span>' +
      '<b class="dph-p-bv" id="' + id + 'v">–</b>', { w: 450, h: 32, cls: 'dph-p-brow ' + (k ? 'amber' : 'blue') + ' hidden' });
  };
  var aiSetBar = function (a, k, after) {
    var g = AI_GROUPS[k], id = 'dph-p-ai-g' + k;
    a.css(id + 'b', 'width', (aiRate(g, after) * 100 / 0.4).toFixed(1) + '%');   /* bar scale: 0–40% */
    a.set(id + 'v', (after ? g.after : g.pass) + ' / ' + g.apps + ' = ' + pct(aiRate(g, after)));
  };
  var aiSetRatio = function (a, after) {
    var v = aiRatio(after), ok = v >= AI_RULE;
    a.css('dph-p-ai-rf', 'width', (v * 100).toFixed(1) + '%');
    a.set('dph-p-ai-rv', r2(v) + (ok ? ' ✓' : ' ✗'));
    tone(a, 'dph-p-ai-ratio', ok ? 'green' : 'red');
  };
  var aiPr = function (a, k, ok) {
    var id = 'dph-p-ai-p' + k + 's';
    a.set(id, ok ? '✓' : '✗'); tone(a, 'dph-p-ai-p' + k, ok ? 'green' : 'red');
  };
  var aiSay = function (a, html, t) { a.show('dph-p-ai-say'); a.set('dph-p-ai-say', html); tone(a, 'dph-p-ai-say', t); };

  S.push({
    level: 'pro', id: 'ph-ai-ethics', title: 'AI Ethics: Auditing a Hiring Screener', pillar: 'AI ethics', file: 'ai-audit.md',
    tag: 'A fictional recruiter’s AI shortlists fewer older applicants. Measure the gap, find the cause, and check <b>fairness</b>, <b>transparency</b> and <b>accountability</b>.',
    code: [
      '# Case: Talvo Recruiting (fictional)',
      'AI screener ranks 1,000 CVs; 264 pass',
      '',
      '# Fairness: compare pass rates',
      'Under 40: 180 / 600 = 30%',
      '40 and over: 84 / 400 = 21%',
      'Ratio 21 ÷ 30 = 0.70 (rule of thumb: ≥ 0.8)',
      '- why? trained on 10 years of past hires',
      '- “graduation year” stood in for age',
      '',
      '# Respect: people are not just data points',
      'Transparency: say AI is used, and how',
      'Accountability: a named owner, not “the model”',
      'Human oversight: a person can review',
      'Privacy: collect only what the job needs',
      '',
      '# Fix, then measure again',
      'Drop graduation year; retrain',
      '40 and over: 108 / 400 = 27% → ratio 0.90',
      'Keep auditing every quarter'
    ].join('\n'),
    html: svg(
      wire('dph-p-ai-w0', 'M 152 44 L 182 44') + wire('dph-p-ai-w1', 'M 322 44 L 352 44')
    ) +
      I('dph-p-ai-in', 20, 18, '<b>' + num(AI_TOTAL) + ' CVs</b><small>applicants</small>', { w: 130, h: 52, cls: 'dph-p-box gray hidden' }) +
      I('dph-p-ai-m', 184, 18, '<b>AI screener</b><small>Talvo · ranks CVs</small>', { w: 136, h: 52, cls: 'dph-p-box purple hidden' }) +
      I('dph-p-ai-out', 354, 18, '<b id="dph-p-ai-outb">' + AI_PASS + ' pass</b><small>shortlisted</small>', { w: 116, h: 52, cls: 'dph-p-box green hidden' }) +
      AI_GROUPS.map(aiBar).join('') +
      I('dph-p-ai-ratio', 20, 170, '<span class="dph-p-bl">pass-rate ratio</span>' +
        '<span class="dph-p-gt"><i id="dph-p-ai-rf"></i><em style="left:' + (AI_RULE * 100) + '%"></em></span>' +
        '<b class="dph-p-bv" id="dph-p-ai-rv">–</b>', { w: 450, h: 32, cls: 'dph-p-brow gray hidden' }) +
      I('dph-p-ai-rl', 20, 206, 'Rule of thumb: flag the tool if one group’s rate is below 0.8 × the other’s', { w: 450, cls: 'dph-p-cap hidden' }) +
      I('dph-p-ai-why', 20, 228, '<div class="hd">Why the gap?</div>' + kv('trained on', '10 years of past hires') +
        kv('top feature', 'graduation year → age'), { w: 450, cls: 'card amber hidden' }) +
      I('dph-p-ai-pr', 490, 16, '<div class="hd">Ethics check</div>' + AI_PR.map(function (p, k) {
        return '<div class="dph-p-pr gray" id="dph-p-ai-p' + k + '"><span><b>' + p[0] + '</b><small>' + p[1] + '</small></span><em id="dph-p-ai-p' + k + 's">?</em></div>';
      }).join(''), { w: 290, cls: 'card purple hidden' }) +
      I('dph-p-ai-say', 20, 334, '', { w: 760, cls: 'dph-p-note gray hidden' }) +
      moral('dph-p-ai-m2', 'Measure who the system fails, and keep a human answerable for it'),
    steps: [
      { line: [0, 1], say: '<b>Talvo</b> uses an AI screener to rank 1,000 CVs. 264 make the shortlist. It is fast — but is it fair?', run: function (a) {
        a.show('dph-p-ai-in dph-p-ai-m dph-p-ai-out dph-p-ai-pr'); a.draw('dph-p-ai-w0 dph-p-ai-w1');
        a.send('dph-p-ai-in', 'dph-p-ai-m', 'CV'); a.later(500, function () { a.send('dph-p-ai-m', 'dph-p-ai-out', 'pass', 'ok'); });
      }, wait: 2800 },
      { line: [3, 4, 5], say: 'Split the results by age: <b>30%</b> of applicants under 40 pass, but only <b>21%</b> of those 40 and over.', run: function (a) {
        a.show('dph-p-ai-g0 dph-p-ai-g1'); aiSetBar(a, 0, false); aiSetBar(a, 1, false);
      }, wait: 3000 },
      { line: [6], say: 'The ratio is 21 ÷ 30 = <b>0.70</b>, below the common <b>0.8</b> rule of thumb. The fairness check fails.', run: function (a) {
        a.show('dph-p-ai-ratio dph-p-ai-rl'); aiSetRatio(a, false); aiPr(a, 0, false);
        a.flash('dph-p-ai-ratio', 'shake');
      }, wait: 3200 },
      { line: [7, 8], say: 'Why? The model learned from <b>past hires</b>, and “graduation year” acted as a stand-in for age. Old bias, new machine.', run: function (a) {
        a.show('dph-p-ai-why'); a.add('dph-p-ai-why', 'glow');
      }, wait: 3200 },
      { line: [10, 11], say: 'Kant: treat people <b>as ends, never merely as means</b>. Applicants were never told an AI judged them, so they could not question it.', run: function (a) {
        a.rm('dph-p-ai-why', 'glow'); aiPr(a, 1, false);
        aiSay(a, '<q>Treat people always as ends, never merely as means.</q><small>after Kant, <i>Groundwork</i> (1785) · applicants did not know an AI ranked them</small>', 'purple');
      }, wait: 3400 },
      { line: [12], say: '“The model decided” is what Sartre called <b>bad faith</b>: pretending a human choice was not a choice. Someone must own the tool.', run: function (a) {
        aiPr(a, 2, false);
        aiSay(a, '<q>The model decided, not us.</q><small>Bad faith (Sartre): a person chose to use the tool and its settings</small>', 'red');
      }, wait: 3400 },
      { line: [13, 14], say: 'Low scores were rejected with <b>no human review</b>, and the form asked for a birth date the job never needed.', run: function (a) {
        aiPr(a, 3, false); aiPr(a, 4, false);
        aiSay(a, '<b>5 of 5 checks fail.</b><small>The tool is fast, but nobody can see, question or answer for what it does</small>', 'red');
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'Fix the cause: drop graduation year and retrain. Now 108 of 400 pass (<b>27%</b>), and the ratio rises to <b>0.90</b>.', run: function (a) {
        a.hide('dph-p-ai-why'); aiSetBar(a, 1, true); aiSetRatio(a, true); aiPr(a, 0, true);
        a.set('dph-p-ai-outb', (AI_GROUPS[0].after + AI_GROUPS[1].after) + ' pass');
        aiSay(a, '<b>Retrained without graduation year.</b><small>Ratio ' + r2(aiRatio(false)) + ' → ' + r2(aiRatio(true)) + ' · measured again on the same 1,000 CVs</small>', 'green');
      }, wait: 3400 },
      { line: [11, 12, 13, 14, 19], say: 'Then fix the rest: tell applicants, name an owner, let a person review every rejection, delete what is not needed — and <b>audit every quarter</b>.', run: function (a) {
        range(4).forEach(function (k) { a.later(k * 220, function () { aiPr(a, k + 1, true); }); });
        aiSay(a, '<b>Owner: Head of Talent.</b><small>Applicants are told · a person reviews every rejection · birth dates deleted · audit each quarter</small>', 'green');
      }, wait: 3400 },
      { say: 'AI ethics is not a slogan: <b>measure</b> the gap, find the <b>cause</b>, and make sure a <b>person</b> answers for the system.', run: function (a) {
        a.show('dph-p-ai-m2');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Argument mapping a workplace debate ======================= */
  var AM_HOURS = [40, 32], AM_TASKS = [100, 96];
  var AM_PH = [AM_TASKS[0] / AM_HOURS[0], AM_TASKS[1] / AM_HOURS[1]];
  var AM_GAIN = Math.round((AM_PH[1] / AM_PH[0] - 1) * 100);
  var AM_CUT = Math.round((1 - AM_HOURS[1] / AM_HOURS[0]) * 100);
  if (AM_PH[0] !== 2.5 || AM_PH[1] !== 3 || AM_GAIN !== 20 || AM_CUT !== 20) throw new Error('ph-argument-mapping: data');
  var node = function (id, x, y, w, kind, text, cls) {
    return I(id, x, y, '<i>' + kind + '</i><b id="' + id + 'b">' + text + '</b><small id="' + id + 'st"></small>', { w: w, h: 70, cls: 'dph-p-node ' + cls + ' hidden' });
  };
  var amSt = function (a, id, html, t) { a.set(id + 'st', html); tone(a, id, t); };

  S.push({
    level: 'pro', id: 'ph-argument-mapping', title: 'Argument Mapping a Team Debate', pillar: 'Reasoning', file: 'four-day-week.md',
    tag: 'A team argues in circles about a four-day week. Draw the <b>claim</b>, <b>reasons</b>, hidden <b>assumptions</b> and <b>objections</b> — then weigh the map, not the people.',
    code: [
      '# Case: Kestrel Studio (fictional), 10 staff',
      'Claim: move to a four-day week',
      'The debate goes in circles → map it',
      '',
      '# Reasons support the claim',
      'R1: fewer days, deeper focus',
      '- hidden assumption: output per hour rises',
      '  enough to cover 20% fewer hours',
      '- pilot: 40 → 32 h, tasks 100 → 96',
      '- per hour 2.5 → 3.0 (+20%) ✓',
      'R2: easier hiring (no evidence yet)',
      '',
      '# Objections attack it',
      'O1: clients phone us on Fridays',
      '- rebuttal: Friday rota, 2 of 10 staff',
      '',
      '# Weigh, then qualify',
      'Strong: R1, backed by data; O1 answered',
      'Weak: R2 (a claim, not evidence)',
      'New claim: a 3-month trial, then review'
    ].join('\n'),
    html: svg(
      wire('dph-p-am-w0', 'M 115 116 L 330 72', { cls: 'dph-p-sup' }) +
      wire('dph-p-am-w1', 'M 316 116 L 384 72', { cls: 'dph-p-sup' }) +
      wire('dph-p-am-w2', 'M 515 116 L 450 72', { cls: 'dph-p-obj' }) +
      wire('dph-p-am-w3', 'M 115 232 L 115 188', { cls: 'dph-p-sup dashed' }) +
      wire('dph-p-am-w4', 'M 150 312 L 150 303', { cls: 'dph-p-sup' }) +
      wire('dph-p-am-w5', 'M 515 232 L 515 188', { cls: 'dph-p-obj' })
    ) +
      node('dph-p-am-c', 230, 14, 340, 'claim', 'Move to a four-day week', 'blue') +
      node('dph-p-am-r1', 20, 116, 190, 'reason 1', 'Fewer days, deeper focus', 'green') +
      node('dph-p-am-r2', 226, 116, 180, 'reason 2', 'Easier hiring', 'green') +
      node('dph-p-am-o1', 424, 116, 182, 'objection', 'Clients phone on Fridays', 'red') +
      node('dph-p-am-a1', 20, 232, 190, 'hidden assumption', 'Output per hour rises enough', 'amber dph-p-dash') +
      node('dph-p-am-b1', 424, 232, 182, 'rebuttal', 'Friday rota: 2 of 10 staff', 'purple') +
      I('dph-p-am-ev', 20, 312, '<i>evidence · 6-week pilot</i>' +
        '<div class="dph-p-evr"><span>hours</span><b>' + AM_HOURS[0] + ' → ' + AM_HOURS[1] + '</b></div>' +
        '<div class="dph-p-evr"><span>tasks done</span><b>' + AM_TASKS[0] + ' → ' + AM_TASKS[1] + '</b></div>' +
        '<div class="dph-p-evr"><span>tasks per hour</span><b>' + AM_PH[0].toFixed(1) + ' → ' + AM_PH[1].toFixed(1) + ' (+' + AM_GAIN + '%)</b></div>',
        { w: 300, cls: 'dph-p-ev green hidden' }) +
      I('dph-p-am-v', 622, 116, '<div class="hd">Weigh it</div>' +
        '<div class="dph-p-wr" id="dph-p-am-v0"><b>R1</b><span>strong: data</span></div>' +
        '<div class="dph-p-wr" id="dph-p-am-v1"><b>R2</b><span>weak: no data</span></div>' +
        '<div class="dph-p-wr" id="dph-p-am-v2"><b>O1</b><span>answered</span></div>' +
        '<div class="dph-p-wq hidden" id="dph-p-am-q">Qualify the claim: a 3-month trial, then review</div>',
        { w: 162, cls: 'card gray hidden' }) +
      moral('dph-p-am-m', 'Map reasons, assumptions and objections — argue with the map, not each other'),
    steps: [
      { line: [0, 1, 2], say: 'At <b>Kestrel Studio</b>, Ana proposes a four-day week. The meeting goes in circles, so the team draws the argument instead.', run: function (a) {
        a.show('dph-p-am-c'); a.add('dph-p-am-c', 'glow');
      }, wait: 2800 },
      { line: [4, 5], say: 'A <b>reason</b> sits under the claim and supports it: fewer days could mean <b>deeper focus</b>.', run: function (a) {
        a.rm('dph-p-am-c', 'glow'); a.show('dph-p-am-r1'); a.draw('dph-p-am-w0');
      }, wait: 2800 },
      { line: [6, 7], say: 'Mapping exposes a <b>hidden assumption</b>: the reason only works if output per hour rises enough to cover ' + AM_CUT + '% fewer hours.', run: function (a) {
        a.show('dph-p-am-a1'); a.draw('dph-p-am-w3'); a.add('dph-p-am-a1', 'glow');
        amSt(a, 'dph-p-am-a1', 'needs evidence', 'amber');
      }, wait: 3200 },
      { line: [8, 9], say: 'A 6-week pilot tests it: ' + AM_HOURS[0] + ' → ' + AM_HOURS[1] + ' hours, ' + AM_TASKS[0] + ' → ' + AM_TASKS[1] + ' tasks. Tasks per hour rise <b>' + AM_PH[0].toFixed(1) + ' → ' + AM_PH[1].toFixed(1) + ' (+' + AM_GAIN + '%)</b>. The assumption holds.', run: function (a) {
        a.rm('dph-p-am-a1', 'glow'); a.show('dph-p-am-ev'); a.draw('dph-p-am-w4');
        amSt(a, 'dph-p-am-a1', '✓ supported', 'green');
      }, wait: 3400 },
      { line: [10], say: 'A second reason: it would make <b>hiring easier</b>. Plausible — but nobody has any evidence for it yet.', run: function (a) {
        a.show('dph-p-am-r2'); a.draw('dph-p-am-w1');
        amSt(a, 'dph-p-am-r2', 'no evidence yet', 'amber');
      }, wait: 3000 },
      { line: [12, 13], say: 'An <b>objection</b> attacks the claim (red arrow): our clients phone on <b>Fridays</b>. A good map shows the other side too.', run: function (a) {
        a.show('dph-p-am-o1'); a.draw('dph-p-am-w2'); a.flash('dph-p-am-c', 'shake');
      }, wait: 3000 },
      { line: [14], say: 'A <b>rebuttal</b> attacks the objection: a Friday rota where 2 of 10 staff cover calls. The objection is answered, not ignored.', run: function (a) {
        a.show('dph-p-am-b1'); a.draw('dph-p-am-w5');
        amSt(a, 'dph-p-am-o1', 'answered', 'gray');
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'Now <b>weigh</b> each part: R1 is strong (backed by data), R2 is weak (a claim only), O1 is answered.', run: function (a) {
        a.show('dph-p-am-v'); tone(a, 'dph-p-am-v0', 'green'); tone(a, 'dph-p-am-v1', 'amber'); tone(a, 'dph-p-am-v2', 'gray');
        amSt(a, 'dph-p-am-r1', '✓ strong', 'green'); a.add('dph-p-am-r2', 'dim');
      }, wait: 3200 },
      { line: [19], say: 'The evidence supports a <b>smaller claim</b>: a 3-month trial with a review. Qualifying a claim is how a team moves forward.', run: function (a) {
        a.show('dph-p-am-q'); tone(a, 'dph-p-am-v', 'green');
        a.set('dph-p-am-cb', 'Trial a four-day week for 3 months'); tone(a, 'dph-p-am-c', 'green'); a.add('dph-p-am-c', 'glow');
      }, wait: 3400 },
      { say: 'The map turned a fight between people into a check of <b>reasons</b>, <b>assumptions</b> and <b>evidence</b>.', run: function (a) {
        a.rm('dph-p-am-c', 'glow'); a.show('dph-p-am-m');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Meaning in work: a career choice ======================= */
  var MW_WEEKS = 48, MW_NEED = 5.5;   /* ¥ million a year that covers Dana's needs and savings */
  var MW_OFF = [
    { t: 'A · Velora Bank', role: 'ads data analyst', pay: 9.0, hours: 55 },
    { t: 'B · Hollin Health', role: 'clinic booking app', pay: 6.6, hours: 42 }
  ];
  MW_OFF.forEach(function (o) { o.hourly = Math.round(o.pay * 1e6 / (o.hours * MW_WEEKS)); });
  var MW_PAYUP = Math.round((MW_OFF[0].pay / MW_OFF[1].pay - 1) * 100);
  var MW_HRUP = Math.round((MW_OFF[0].hourly / MW_OFF[1].hourly - 1) * 100);
  /* criteria: thinker, criterion, weight, score A, score B (scores 1–5) */
  var MW_CR = [
    { who: 'Epicurus', t: 'Money beyond “enough”', w: 3, s: [5, 3] },
    { who: 'Seneca', t: 'Time for the rest of life', w: 2, s: [2, 4] },
    { who: 'Aristotle', t: 'Growing my best skills', w: 2, s: [4, 3] },
    { who: 'Marx', t: 'Seeing whom the work serves', w: 2, s: [2, 5] },
    { who: 'Aristotle', t: 'Good colleagues (friendship)', w: 1, s: [3, 4] }
  ];
  var mwTotal = function (v, payW) {
    return MW_CR.reduce(function (sum, c, k) { return sum + (k === 0 && payW ? payW : c.w) * c.s[v]; }, 0);
  };
  var MW_WSUM = MW_CR.reduce(function (s, c) { return s + c.w; }, 0), MW_MAX = MW_WSUM * 5;
  var MW_TOT = [mwTotal(0), mwTotal(1)], MW_SENS = [mwTotal(0, 4), mwTotal(1, 4)];
  if (MW_OFF[0].hourly !== 3409 || MW_OFF[1].hourly !== 3274 || MW_PAYUP !== 36 || MW_HRUP !== 4 || MW_WSUM !== 10 ||
      MW_TOT.join() !== '34,37' || MW_SENS.join() !== '39,40' || MW_OFF[1].pay < MW_NEED) throw new Error('ph-meaning-of-work: data');
  var yen = function (n) { return '¥' + num(n); };
  var pips = function (w) { return range(5).map(function (k) { return '<i class="' + (k < w ? 'on' : '') + '"></i>'; }).join(''); };
  var mwRow = function (c, k) {
    var id = 'dph-p-mw-r' + k;
    return I(id, 20, 174 + k * 30, '<span class="dph-p-who">' + c.who + '</span><span class="dph-p-o">' + c.t + '</span>' +
      '<span class="dph-p-pips">' + pips(c.w) + '</span>' +
      '<span class="dph-p-n" id="' + id + 'a">' + c.s[0] + ' × ' + c.w + ' = ' + c.s[0] * c.w + '</span>' +
      '<span class="dph-p-n" id="' + id + 'b">' + c.s[1] + ' × ' + c.w + ' = ' + c.s[1] * c.w + '</span>',
      { w: 760, h: 26, cls: 'dph-p-row dph-p-thin gray hidden' });
  };
  var offer = function (o, k) {
    var id = 'dph-p-mw-o' + k;
    return I(id, k ? 480 : 20, 16, '<div class="hd">' + o.t + '</div><div class="dph-p-role">' + o.role + '</div>' +
      kv('pay · hours a week', '¥' + o.pay.toFixed(1) + 'M · ' + o.hours + ' h') + kv('pay per hour', '–', id + 'h'),
      { w: 300, cls: 'card ' + (k ? 'green' : 'blue') + ' hidden' });
  };
  var mwStrip = function (a, html, t) { a.show('dph-p-mw-s'); a.set('dph-p-mw-s', html); tone(a, 'dph-p-mw-s', t); };

  S.push({
    level: 'pro', id: 'ph-meaning-of-work', title: 'Meaning in Work: Choosing a Job', pillar: 'Living well', file: 'career-choice.md',
    tag: 'Two job offers, five questions from five thinkers, and a weighted score — then the part no score can do: <b>choosing</b> and owning it.',
    code: [
      '# Case: Dana Ito (fictional) has two offers',
      'A. Velora Bank: ¥9.0M, 55 h a week',
      'B. Hollin Health: ¥6.6M, 42 h a week',
      '',
      'Per hour (48 weeks): ¥3,409 vs ¥3,274',
      '- 36% more pay, only 4% more per hour',
      '',
      '# Ask what the thinkers would ask',
      'Epicurus: how much is enough? (¥5.5M)',
      'Seneca: what does it cost in time?',
      'Aristotle: will I grow my best skills?',
      'Marx: will I see whom my work serves?',
      '- alienation: cut off from product and people',
      '',
      '# Weigh: score 1–5 × weight (weights sum 10)',
      'A = 34 / 50   B = 37 / 50',
      'Pay weight 3 → 4: A 39, B 40 (still B)',
      '',
      '# Then choose, and own the choice',
      'Sartre: no formula chooses for you',
      'Stoics: review in 6 months what you control'
    ].join('\n'),
    html: svg() +
      MW_OFF.map(offer).join('') +
      fig('dph-p-mw-fig', 384, 26, 32, 'purple') +
      I('dph-p-mw-figl', 340, 104, 'Dana Ito', { w: 120, cls: 'ph-lab purple hidden' }) +
      I('dph-p-mw-hd', 20, 150, '<span class="dph-p-who">thinker</span><span class="dph-p-o">question</span><span class="dph-p-pips">weight</span>' +
        '<span class="dph-p-n">offer A</span><span class="dph-p-n">offer B</span>', { w: 760, h: 22, cls: 'dph-p-row dph-p-head hidden' }) +
      MW_CR.map(mwRow).join('') +
      I('dph-p-mw-t', 20, 326, '<span class="dph-p-who"></span><span class="dph-p-o">weighted total (out of ' + MW_MAX + ')</span><span class="dph-p-pips"></span>' +
        '<span class="dph-p-n" id="dph-p-mw-ta">–</span><span class="dph-p-n" id="dph-p-mw-tb">–</span>', { w: 760, h: 28, cls: 'dph-p-row dph-p-tot gray hidden' }) +
      I('dph-p-mw-s', 20, 360, '', { w: 760, cls: 'dph-p-strip gray hidden' }) +
      moral('dph-p-mw-m', 'Let reasons inform the choice — then choose, and own it'),
    steps: [
      { line: [0, 1, 2], say: '<b>Dana Ito</b> has two offers: a bank that pays <b>¥9.0M</b> for 55-hour weeks, and a health start-up that pays <b>¥6.6M</b> for 42.', run: function (a) {
        a.show('dph-p-mw-o0 dph-p-mw-o1 dph-p-mw-fig dph-p-mw-figl');
      }, wait: 3000 },
      { line: [4, 5], say: 'Per hour the gap almost vanishes: ' + yen(MW_OFF[0].hourly) + ' vs ' + yen(MW_OFF[1].hourly) + '. A pays <b>' + MW_PAYUP + '% more</b>, but only <b>' + MW_HRUP + '% more per hour</b>.', run: function (a) {
        MW_OFF.forEach(function (o, k) { a.set('dph-p-mw-o' + k + 'h', yen(o.hourly)); });
      }, wait: 3200 },
      { line: [7, 8], say: '<b>Epicurus</b> asks how much is <b>enough</b>. Dana needs ¥5.5M a year; both offers clear it, so money beyond that gets a weight of 3, not 5.', run: function (a) {
        a.show('dph-p-mw-hd dph-p-mw-r0');
        mwStrip(a, '<b>Enough = ¥' + MW_NEED.toFixed(1) + 'M a year.</b> Both offers clear it, so extra money matters less.', 'amber');
      }, wait: 3400 },
      { line: [9], say: '<b>Seneca</b>: life is not short, we waste it. 13 more hours a week is a real price, paid in time.', run: function (a) {
        a.show('dph-p-mw-r1');
        mwStrip(a, '<b>A costs ' + (MW_OFF[0].hours - MW_OFF[1].hours) + ' more hours a week</b> — about ' + num((MW_OFF[0].hours - MW_OFF[1].hours) * MW_WEEKS) + ' hours a year.', 'amber');
      }, wait: 3200 },
      { line: [10], say: '<b>Aristotle</b>: we flourish by using and growing our best abilities — and through good friendships, at work too.', run: function (a) {
        a.show('dph-p-mw-r2 dph-p-mw-r4'); a.hide('dph-p-mw-s');
      }, wait: 3000 },
      { line: [11, 12], say: '<b>Marx</b> warned of <b>alienation</b>: work cut off from what it makes and whom it serves. B lets Dana see the clinics use the app.', run: function (a) {
        a.show('dph-p-mw-r3'); a.add('dph-p-mw-r3', 'glow');
      }, wait: 3200 },
      { line: [14, 15], say: 'Multiply each score by its weight and add up: A = <b>' + MW_TOT[0] + '</b>, B = <b>' + MW_TOT[1] + '</b> out of ' + MW_MAX + '. Close, but B leads.', run: function (a) {
        a.rm('dph-p-mw-r3', 'glow'); a.show('dph-p-mw-t');
        a.set('dph-p-mw-ta', String(MW_TOT[0])); a.set('dph-p-mw-tb', String(MW_TOT[1]));
        tone(a, 'dph-p-mw-tb', 'green'); tone(a, 'dph-p-mw-o1', 'green'); a.add('dph-p-mw-o1', 'glow');
      }, wait: 3200 },
      { line: [16], say: 'Test how fragile it is: if pay mattered more (weight 4), A = ' + MW_SENS[0] + ', B = ' + MW_SENS[1] + '. Still B, but only just — this is a close call.', run: function (a) {
        a.rm('dph-p-mw-o1', 'glow');
        mwStrip(a, '<b>What if pay weighs 4, not 3?</b> A ' + MW_SENS[0] + ' · B ' + MW_SENS[1] + ' — still B, by a single point.', 'blue');
      }, wait: 3400 },
      { line: [18, 19, 20], say: '<b>Sartre</b>: no score chooses for you. Dana chooses B and owns it; the Stoics add: review in 6 months what is in your control.', run: function (a) {
        a.add('dph-p-mw-fig', 'ph-happy ph-alt');
        mwStrip(a, '<b>Dana chooses B</b> — and owns the choice. Review in 6 months: effort, skills, how the time is used.', 'green');
      }, wait: 3400 },
      { say: 'Philosophy will not pick your job. It makes you ask the right questions, and <b>own</b> the answer.', run: function (a) {
        a.show('dph-p-mw-m');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------- "Go deeper" for the real-world lessons ---------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ph-ethics-at-work': {
      facts: [
        ['Three lenses', '<b>Consequences</b> (Bentham, Mill), <b>duties</b> (Kant, Ross) and <b>virtue</b> (Aristotle) — each asks a different question about the same choice'],
        ['Stakeholders', 'everyone who gains or loses from a decision: customers, staff, owners, suppliers, regulators, neighbours'],
        ['Expected harm', 'probability × number of cases: 1 in 10,000 × 200,000 kettles ≈ 20 overheats'],
        ['Newspaper test', 'would you be comfortable if the decision and your reasons were on the front page?']
      ],
      pitfalls: [
        'Comparing only the first two options that come to mind; good ethics work starts by widening the options.',
        'Treating “legal” as “ethical”: the law is a floor, not the whole duty.',
        'Using one lens to justify a choice already made; run all three honestly and note where they disagree.',
        'Leaving no record: an undocumented decision cannot be checked or learned from.'
      ],
      uses: [
        'Product safety, data-breach disclosure, layoffs and supplier choices all fit the same four steps.',
        'A one-page decision memo: stakeholders, options, numbers, the three lenses, decision and reasons.',
        'Team training: run a past incident through the lenses and compare what people would do.'
      ],
      interview: [
        { q: 'What if the lenses disagree?', a: 'Say so openly. Name the trade-off (for example, saving money versus telling customers the truth), decide which matters more here and why, and record it. Clear reasons make a decision defensible even when people disagree with it.' },
        { q: 'Is a recall “worth it” if it costs €150k per overheat prevented?', a: 'Numbers help but do not settle it alone. Duties to warn people about a safety risk and the company’s character still count, and a hidden fault that later causes injuries usually costs far more in trust.' }
      ]
    },
    'ph-ai-ethics': {
      facts: [
        ['Disparate impact', 'a neutral-looking rule that harms one group more; compare selection rates by group'],
        ['Four-fifths rule', 'a common rule of thumb: flag a tool if one group’s rate is below 80% of the highest group’s rate'],
        ['Proxy variable', 'a feature that stands in for a protected trait, e.g. graduation year for age or postcode for ethnicity'],
        ['Core principles', 'fairness, transparency, accountability, human oversight, privacy — found in most AI ethics guidelines']
      ],
      pitfalls: [
        '“We removed age, so it is fair”: other features can still carry the same information.',
        'Auditing once at launch; data and applicants change, so audit on a schedule.',
        'Blaming “the algorithm”: people chose the data, the features and where to use the tool.',
        'Only checking the average accuracy, which can hide a large gap between groups.'
      ],
      uses: [
        'Hiring, lending, insurance and school admissions screens — anywhere a model ranks people.',
        'A short model card per system: purpose, data, known gaps, owner and audit dates.',
        'An appeal route so any person can ask for a human review of an automated decision.'
      ],
      interview: [
        { q: 'If the ratio reaches 0.90, is the tool now fair?', a: 'It passes one check. Fairness has several measures (for example equal error rates), and they can conflict. Keep checking other groups and measures, and keep human review and appeals in place.' },
        { q: 'Why does Kant matter for an AI screener?', a: 'Kant asks us to treat people as ends, never merely as means. A person rejected by a hidden rule they cannot see or question is being processed, not respected; transparency and appeal restore that respect.' }
      ]
    },
    'ph-argument-mapping': {
      facts: [
        ['Argument map', 'a diagram of a claim with the reasons for it, the objections against it, and the rebuttals'],
        ['Co-premise', 'a hidden assumption a reason needs in order to support the claim; maps make it visible'],
        ['Qualifier', 'narrowing a claim (“for a 3-month trial”) so it matches the strength of the evidence'],
        ['Roots', 'Stephen Toulmin’s model of arguments (1958) and older box-and-arrow diagrams in logic teaching']
      ],
      pitfalls: [
        'Counting reasons instead of weighing them: one strong reason with data can beat three weak ones.',
        'Leaving out objections to make the map look tidy; an unanswered objection is the most useful box.',
        'Mapping people (“Ana’s side”) instead of claims; keep names off the boxes.',
        'Skipping hidden assumptions — that is where most disagreements really live.'
      ],
      uses: [
        'Design reviews and architecture decisions: map the options before the meeting.',
        'Writing a proposal: each reason gets its evidence, each known objection its answer.',
        'Calming a heated debate: “let us put that on the map” moves attention from people to reasons.'
      ],
      interview: [
        { q: 'How is mapping different from spotting fallacies?', a: 'Fallacy-spotting finds broken links. Mapping lays out the whole structure — reasons, assumptions, objections, evidence — so you can see which parts are strong, weak or missing, and what smaller claim the evidence really supports.' },
        { q: 'Why qualify the claim instead of just deciding yes or no?', a: 'Because the evidence often supports a smaller step. A time-boxed trial with a review is a decision the whole team can accept, and it produces the data that settles the bigger question.' }
      ]
    },
    'ph-meaning-of-work': {
      facts: [
        ['Epicurus', '(341–270 BCE) happiness needs little; beyond “enough”, more brings less'],
        ['Seneca', '<i>On the Shortness of Life</i>: life is long enough if we do not waste it'],
        ['Aristotle', 'eudaimonia (flourishing) comes from using our best abilities well, and from friendship'],
        ['Marx', '1844 manuscripts: alienated work cuts people off from the product, the process, other people and themselves'],
        ['Sartre', 'we are “condemned to be free” — choosing, and owning the choice, is unavoidable']
      ],
      pitfalls: [
        'Comparing yearly pay only; per hour and per life-hour can tell a different story.',
        'Letting a score decide; it is a way to see your values, not a machine that chooses.',
        'Weights that quietly change until your favourite wins — write them down first.',
        'Treating meaning as fixed in the job; how you do the work also shapes it.'
      ],
      uses: [
        'Any big choice: a move, a degree, a promotion, a side project — list values, weight them, test the weights.',
        'Career conversations with a manager: which parts of the work give it meaning for you?',
        'A six-month review of a choice, looking at what was in your control.'
      ],
      interview: [
        { q: 'If the totals are 39 vs 40, is the matrix useless?', a: 'No — it shows the choice is close, so either option is reasonable and small things (a trial week, a talk with future colleagues) deserve attention. It also shows which weight would flip the result.' },
        { q: 'What does existentialism add to a weighted score?', a: 'Responsibility. The score organises reasons, but you set the weights and you make the choice. Saying “the numbers chose” would be bad faith.' }
      ]
    }
  });
})();
