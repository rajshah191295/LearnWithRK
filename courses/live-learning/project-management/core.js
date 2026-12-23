/* Project Management track — Foundations lessons (level 'core'): what a project is, the work breakdown
 * structure, and three-point (PERT) estimating.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * The running example is a fictional clinic ("Tidewell Clinic") building an online booking website.
 * CSS: core.css (every class and id prefixed pmg-a-; intermediate.css reuses the shared pieces). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var f1 = function (v) { return r1(v).toFixed(1); };
  var check = function (ok, nm) { if (!ok) throw new Error('project-management ' + nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(nm + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* show rows 0..n-1 of a group, hide the rest */
  var upto = function (a, pre, total, n) {
    range(total).forEach(function (k) { if (k < n) a.show(pre + k); else a.hide(pre + k); });
  };
  var money = function (v) { return '$' + (v >= 1000 ? (v / 1000) + 'k' : v); };

  var S = [];

  /* ======================= 1. What a project is ======================= */
  var pbCode = [
    '# What a project is',
    '- Temporary: a clear start and end',
    '- Unique: it makes something new',
    '- Output: a product, service or result',
    '',
    '# Project vs operations',
    '- Operations: ongoing, repeating work',
    '- Project: one-off work with an end',
    '',
    '# Triple constraint',
    '- Scope, time and cost; quality inside',
    '- Change one and the others move',
    '- Fixed date? Trade scope or cost',
    '',
    '# Five process groups (PMI)',
    '- Initiate, plan, execute, close',
    '- Monitor & control runs throughout',
    '',
    '# Project charter',
    '- Why, goal, sponsor, PM, budget, dates',
    '- Signed by the sponsor: the go-ahead',
    '# Success = criteria agreed up front'
  ];
  var pbAt = finder(pbCode, 'project-basics');
  /* the baseline: 10 features in 12 weeks; the team costs $5k a week */
  var PB = { feat: 10, weeks: 12, perWeek: 5000, add: 2 };
  var PB_WPF = PB.weeks / PB.feat;
  var PB_COST = PB.weeks * PB.perWeek;
  var PB2 = { feat: PB.feat + PB.add, weeks: r1((PB.feat + PB.add) * PB_WPF) };
  PB2.cost = Math.round(PB2.weeks * PB.perWeek);
  check(PB_WPF === 1.2 && PB_COST === 60000 && PB2.weeks === 14.4 && PB2.cost === 72000, 'project-basics triangle');
  var PB_TRAITS = [['Temporary', 'March → August'], ['Unique', 'the clinic’s first online booking'], ['Output', 'a working booking website']];
  var PB_OPTS = [
    ['green', 'Cut scope', 'drop 2 lower-value features'],
    ['amber', 'Add cost', 'one more developer for 6 weeks'],
    ['amber', 'Move the date', 'ask the sponsor first'],
    ['red', 'Cut quality', 'skip testing: hidden cost later']
  ];
  var PB_PH = [['Initiate', 'charter, sponsor, go-ahead'], ['Plan', 'scope, schedule, budget, risks'], ['Execute', 'build and deliver'], ['Close', 'hand over, lessons learned']];
  var PB_CH = [['Why', 'phone lines are busy all morning'], ['Goal', '40% of bookings online by Dec'], ['Sponsor', 'Dr Okafor, clinic director'], ['PM', 'Asha'], ['Budget', money(PB_COST)], ['Dates', 'March → August']];
  var PB_OK = [['40% of bookings online', 'by Dec'], ['Phone wait < 2 min', 'at 9 a.m.'], ['On budget', money(PB_COST) + ' ± 10%'], ['Front desk uses it', 'day one']];

  var PB_ALL = ['pmg-a-pb-ops', 'pmg-a-pb-prj', 'pmg-a-pb-tri', 'pmg-a-pb-sc', 'pmg-a-pb-tm', 'pmg-a-pb-co', 'pmg-a-pb-ql',
    'pmg-a-pb-traits', 'pmg-a-pb-tc', 'pmg-a-pb-opt', 'pmg-a-pb-ph', 'pmg-a-pb-ch', 'pmg-a-pb-ok', 'pmg-a-pb-moral'];
  var PB_TRI = 'pmg-a-pb-tri pmg-a-pb-sc pmg-a-pb-tm pmg-a-pb-co pmg-a-pb-ql';
  var pbVals = function (a, changed) {
    a.text('pmg-a-pb-scv', (changed ? PB2.feat : PB.feat) + ' features');
    a.text('pmg-a-pb-tmv', (changed ? PB2.weeks : PB.weeks) + ' weeks');
    a.text('pmg-a-pb-cov', money(changed ? PB2.cost : PB_COST));
    tone(a, 'pmg-a-pb-sc', changed ? 'amber' : 'blue');
    tone(a, 'pmg-a-pb-tm pmg-a-pb-co', changed ? 'red' : 'blue');
  };
  var pbTraitVals = function (a, on) { if (on) a.show('pmg-a-pb-tv0 pmg-a-pb-tv1 pmg-a-pb-tv2'); else a.hide('pmg-a-pb-tv0 pmg-a-pb-tv1 pmg-a-pb-tv2'); };
  var LOOP = '<svg class="pmg-a-loop" viewBox="0 0 44 44" aria-hidden="true"><path d="M36 22a14 14 0 1 1-4.1-9.9"/><path d="M33 5v8h-8"/></svg>';

  S.push({
    level: 'core', id: 'project-basics', title: 'What a Project Is', pillar: 'Foundations', file: 'project-basics.md',
    tag: 'A project is <b>temporary</b> work that makes something new — held in balance by scope, time and cost.',
    code: pbCode.join('\n'),
    html: svg('') +
      I('pmg-a-pb-ops', 20, 48, '<span class="region-l">Operations</span><div class="pmg-a-rg">' + LOOP +
        '<div><b>Run the clinic</b><small>bookings, phone calls, every day — no end date</small></div></div>', { w: 220, h: 112, cls: 'region hidden' }) +
      I('pmg-a-pb-prj', 260, 48, '<span class="region-l">Project</span><div class="pmg-a-rg pmg-a-col">' +
        '<div class="pmg-a-span"><i>start</i><span></span><i>end</i></div>' +
        '<div><b>Build the booking website</b><small>March → August, then it is done</small></div></div>', { w: 220, h: 112, cls: 'region hidden' }) +
      I('pmg-a-pb-tri', 20, 200, '<svg viewBox="0 0 460 160" width="460" height="160" aria-hidden="true">' +
        '<polygon class="pmg-a-tri" points="230,10 70,150 390,150"/></svg>', { w: 460, h: 160, cls: 'hidden' }) +
      I('pmg-a-pb-sc', 165, 168, '<i>Scope</i><b id="pmg-a-pb-scv"></b>', { w: 130, cls: 'pmg-a-box blue hidden' }) +
      I('pmg-a-pb-tm', 20, 352, '<i>Time</i><b id="pmg-a-pb-tmv"></b>', { w: 120, cls: 'pmg-a-box blue hidden' }) +
      I('pmg-a-pb-co', 340, 352, '<i>Cost</i><b id="pmg-a-pb-cov"></b>', { w: 120, cls: 'pmg-a-box blue hidden' }) +
      I('pmg-a-pb-ql', 200, 290, '<i>Quality</i>', { w: 100, cls: 'pmg-a-box purple pmg-a-q hidden' }) +
      I('pmg-a-pb-traits', 510, 48, '<div class="hd">Three signs of a project</div>' +
        PB_TRAITS.map(function (t, k) {
          return '<div class="pmg-a-trait" id="pmg-a-pb-t' + k + '"><b>' + t[0] + '</b><span class="hidden" id="pmg-a-pb-tv' + k + '">' + t[1] + '</span></div>';
        }).join('') +
        '<div class="pmg-a-note">Tidewell Clinic, building its online booking site.</div>', { w: 270, cls: 'card blue hidden' }) +
      I('pmg-a-pb-tc', 510, 48, '<div class="hd">The triple constraint</div>' +
        '<div class="pmg-a-sub">Baseline: ' + PB.feat + ' features, ' + PB.weeks + ' weeks, ' + money(PB.perWeek) + ' a week.</div>' +
        '<div class="pmg-a-calc hidden" id="pmg-a-pb-c0">+' + PB.add + ' features × ' + PB_WPF + ' weeks</div>' +
        '<div class="pmg-a-calc hidden" id="pmg-a-pb-c1">= ' + PB2.weeks + ' weeks in total</div>' +
        '<div class="pmg-a-calc hidden" id="pmg-a-pb-c2">' + PB2.weeks + ' × ' + money(PB.perWeek) + ' = ' + money(PB2.cost) + '</div>' +
        '<div class="pmg-a-note">Quality sits in the middle: squeeze the sides and it is what breaks.</div>', { w: 270, cls: 'card purple hidden' }) +
      I('pmg-a-pb-opt', 510, 48, '<div class="hd">Date is fixed: choose</div>' +
        PB_OPTS.map(function (o) { return '<div class="pmg-a-kv ' + o[0] + '"><i>' + o[1] + '</i><b>' + o[2] + '</b></div>'; }).join('') +
        '<div class="pmg-a-note">Make the trade-off visible and let the sponsor decide.</div>', { w: 270, cls: 'card amber hidden' }) +
      I('pmg-a-pb-ph', 510, 48, '<div class="hd">Five process groups</div>' +
        PB_PH.map(function (p, k) { return '<div class="pmg-a-step hidden" id="pmg-a-pb-p' + k + '"><i>' + (k + 1) + '</i><span><b>' + p[0] + '</b> ' + p[1] + '</span></div>'; }).join('') +
        '<div class="pmg-a-mc hidden" id="pmg-a-pb-mc"><b>Monitor &amp; control</b> runs alongside all of them: compare actual with plan, then act.</div>', { w: 270, cls: 'card blue hidden' }) +
      I('pmg-a-pb-ch', 510, 48, '<div class="hd">Project charter · 1 page</div>' +
        PB_CH.map(function (c) { return '<div class="pmg-a-kv"><i>' + c[0] + '</i><b>' + c[1] + '</b></div>'; }).join('') +
        '<div class="pmg-a-sign">✓ signed by the sponsor</div>', { w: 270, cls: 'card green hidden' }) +
      I('pmg-a-pb-ok', 510, 48, '<div class="hd">Success criteria</div>' +
        PB_OK.map(function (c) { return '<div class="pmg-a-kv green"><i>✓ ' + c[0] + '</i><b>' + c[1] + '</b></div>'; }).join('') +
        '<div class="pmg-a-note">Agreed before work starts, so “done” and “good” are not argued at the end.</div>', { w: 270, cls: 'card green hidden' }) +
      moral('pmg-a-pb-moral', 'Temporary, unique, balanced — and agreed in writing'),
    steps: [
      { line: pbAt('# What a project is', '- Temporary', '- Unique', '- Output'), say: 'A <b>project</b> is temporary, it makes something new, and it ends with an output: a product, a service or a result.', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-traits'); pbTraitVals(a, false);
        range(3).forEach(function (k) { a.later(k * 350, function () { a.flash('pmg-a-pb-t' + k); }); });
      }, wait: 3200 },
      { line: pbAt('# Project vs operations', '- Operations:', '- Project:'), say: 'Running the clinic every day is <b>operations</b>: it repeats with no end. Building its booking website is a <b>project</b>: it starts and it finishes.', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-traits pmg-a-pb-ops pmg-a-pb-prj'); pbTraitVals(a, false);
      }, wait: 3600 },
      { line: pbAt('- Temporary', '- Unique', '- Output'), say: 'Tidewell Clinic’s project passes all three tests: <b>March to August</b>, a first for the clinic, and a website at the end.', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-traits pmg-a-pb-ops pmg-a-pb-prj'); pbTraitVals(a, true);
      }, wait: 3400 },
      { line: pbAt('# Triple constraint', '- Scope, time'), say: 'Every project balances <b>scope, time and cost</b>, with quality in the middle: ' + PB.feat + ' features, ' + PB.weeks + ' weeks, ' + money(PB_COST) + '.', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-ops pmg-a-pb-prj pmg-a-pb-tc ' + PB_TRI); pbVals(a, false);
      }, wait: 3400 },
      { line: pbAt('- Change one'), say: 'The sponsor asks for <b>' + PB.add + ' more features</b>. With the same team, time grows to ' + PB2.weeks + ' weeks and cost to <b>' + money(PB2.cost) + '</b>.', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-ops pmg-a-pb-prj pmg-a-pb-tc pmg-a-pb-c0 pmg-a-pb-c1 pmg-a-pb-c2 ' + PB_TRI); pbVals(a, true);
        a.flash('pmg-a-pb-sc'); a.later(600, function () { a.flash('pmg-a-pb-tm pmg-a-pb-co'); });
      }, wait: 3800 },
      { line: pbAt('- Fixed date?'), say: 'If the date cannot move, something else must: <b>cut scope</b> or <b>add cost</b>. Quietly cutting quality is the trap.', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-ops pmg-a-pb-prj pmg-a-pb-opt ' + PB_TRI); pbVals(a, true);
        a.flash('pmg-a-pb-ql', 'shake');
      }, wait: 3600 },
      { line: pbAt('# Five process groups', '- Initiate', '- Monitor &'), say: 'PMI groups the work into <b>initiate, plan, execute, close</b> — with <b>monitor and control</b> running the whole time.', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-ops pmg-a-pb-prj pmg-a-pb-ph ' + PB_TRI); pbVals(a, false);
        a.hide('pmg-a-pb-p0 pmg-a-pb-p1 pmg-a-pb-p2 pmg-a-pb-p3 pmg-a-pb-mc');
        range(4).forEach(function (k) { a.later(k * 350, function () { a.show('pmg-a-pb-p' + k); }); });
        a.later(1500, function () { a.show('pmg-a-pb-mc'); });
      }, wait: 3800 },
      { line: pbAt('# Project charter', '- Why, goal', '- Signed by'), say: 'The <b>charter</b> starts it all: why, the goal, the sponsor, the PM, budget and dates — signed by the sponsor.', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-ops pmg-a-pb-prj pmg-a-pb-ch ' + PB_TRI); pbVals(a, false);
      }, wait: 3600 },
      { line: pbAt('# Success ='), say: 'Agree what <b>success</b> means before you start — with numbers — so nobody argues about it at the end.', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-ops pmg-a-pb-prj pmg-a-pb-ok ' + PB_TRI); pbVals(a, false);
        a.later(800, function () { a.show('pmg-a-pb-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Work breakdown structure ======================= */
  var wbCode = [
    '# Work Breakdown Structure (WBS)',
    '- Break ALL the scope into deliverables',
    '- Nouns (things), not verbs (tasks)',
    '',
    '# Level 1: the whole project',
    '# Level 2: major deliverables',
    '# Level 3: work packages',
    '- Small enough to estimate and assign',
    '- 8/80 rule: 8 to 80 hours of effort',
    '',
    '# The 100% rule',
    '- Children add up to 100% of the parent',
    '- Nothing missing, nothing extra',
    '# Include project management itself',
    '',
    '# WBS dictionary',
    '- Each package: scope, owner, done when',
    '',
    '# Next: activities, estimates, schedule'
  ];
  var wbAt = finder(wbCode, 'wbs');
  /* level 2 deliverables and their work packages [name, hours]; key 'eng' is split, key 'trn' is added later */
  var WB = [
    { n: 'Design', p: [['wf', 'Wireframes', 24], ['vis', 'Visual design', 40]] },
    { n: 'Build', p: [['eng', 'Booking engine', 120], ['cal', 'Calendar & slots', 64], ['frm', 'Booking form', 56], ['acc', 'Patient accounts', 48]] },
    { n: 'Testing', p: [['tp', 'Test plan', 16], ['st', 'System tests', 56], ['uat', 'User acceptance', 24]] },
    { n: 'Launch', p: [['mig', 'Data migration', 32], ['trn', 'Staff training', 16], ['go', 'Go-live', 12]] },
    { n: 'Management', p: [['pln', 'Planning', 24], ['sta', 'Status reports', 40]] }
  ];
  var WB_LIMIT = 80;
  /* which packages are live in each state: 0 = first draft, 1 = after the split, 2 = after the 100% check */
  var wbLive = function (st, key) {
    if (key === 'eng') return st === 0;
    if (key === 'cal' || key === 'frm') return st >= 1;
    if (key === 'trn') return st >= 2;
    return true;
  };
  var wbHours = function (st, c) { return sum(WB[c].p.filter(function (p) { return wbLive(st, p[0]); }).map(function (p) { return p[2]; })); };
  var wbTotal = function (st) { return sum(range(WB.length).map(function (c) { return wbHours(st, c); })); };
  var WB_ENG = WB[1].p[0][2], WB_SPLIT = WB[1].p[1][2] + WB[1].p[2][2];
  check(WB_ENG === WB_SPLIT && WB_ENG > WB_LIMIT && WB[1].p[1][2] <= WB_LIMIT && WB[1].p[2][2] <= WB_LIMIT, 'wbs split');
  check(wbTotal(0) === 436 && wbTotal(1) === 436 && wbTotal(2) === 452, 'wbs totals');
  check(wbHours(2, 0) === 64 && wbHours(2, 1) === 168 && wbHours(2, 2) === 96 && wbHours(2, 3) === 60 && wbHours(2, 4) === 64, 'wbs branches');
  var WB_PM_PCT = Math.round(wbHours(2, 4) / wbTotal(2) * 100);
  check(WB_PM_PCT === 14, 'wbs pm share');
  /* every package's slot (row) under its parent in each state */
  var wbSlot = function (st, c, key) {
    var live = WB[c].p.filter(function (p) { return wbLive(st, p[0]); }).map(function (p) { return p[0]; });
    return live.indexOf(key);
  };
  var WB_COLX = function (c) { return 20 + c * 154; };
  var WB_ROWY = function (r) { return 146 + r * 40; };
  var WB_PK = [];
  WB.forEach(function (d, c) { d.p.forEach(function (p) { WB_PK.push([c, p]); }); });
  var wbPos = function (a, st) {
    WB_PK.forEach(function (x) {
      var c = x[0], key = x[1][0], s = wbSlot(st, c, key);
      a.move('pmg-a-wb-k-' + key, WB_COLX(c) + 10, WB_ROWY(s < 0 ? (key === 'eng' ? 0 : 1) : s));
    });
  };
  var wbRails = function (a, st) {
    WB.forEach(function (d, c) {
      var n = d.p.filter(function (p) { return wbLive(st, p[0]); }).length;
      a.text('pmg-a-wb-sum' + c, wbHours(st, c) + 'h');
      ['pmg-a-wb-r' + c + '-0', 'pmg-a-wb-r' + c + '-1', 'pmg-a-wb-r' + c + '-2'].forEach(function (id, j) { if (j < n) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
    });
  };
  /* state: shows level 3 packages for state st (or none when st < 0) */
  var wbPk = function (a, st) {
    var on = [], off = [];
    WB_PK.forEach(function (x) { (st >= 0 && wbLive(st, x[1][0]) ? on : off).push('pmg-a-wb-k-' + x[1][0]); });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
    wbPos(a, st < 0 ? 0 : st);
    if (st >= 0) wbRails(a, st); else WB.forEach(function (_, c) { a.rm(['pmg-a-wb-r' + c + '-0', 'pmg-a-wb-r' + c + '-1', 'pmg-a-wb-r' + c + '-2'], 'drawn'); });
  };
  var WB_NPK = WB_PK.filter(function (x) { return wbLive(2, x[1][0]); }).length;
  check(WB_NPK === 13, 'wbs package count');
  var WB_L2W = range(WB.length).map(function (c) { return 'pmg-a-wb-w' + c; });
  var wbL2 = function (a, on) {
    if (on) { a.show(range(WB.length).map(function (c) { return 'pmg-a-wb-l' + c; })); a.add(WB_L2W, 'drawn'); }
    else { a.hide(range(WB.length).map(function (c) { return 'pmg-a-wb-l' + c; })); a.rm(WB_L2W, 'drawn'); }
  };
  var wbMarks = function (a, on) {
    var sums = range(WB.length).map(function (c) { return 'pmg-a-wb-sum' + c; });
    if (on) a.show(sums); else a.hide(sums);
  };
  var wbFlags = function (a, k) {
    a.rm('pmg-a-wb-k-eng pmg-a-wb-k-trn pmg-a-wb-l3 pmg-a-wb-l4', 'glow pmg-a-bad pmg-a-new');
    if (k === 'eng') a.add('pmg-a-wb-k-eng', 'pmg-a-bad');
    if (k === 'trn') a.add('pmg-a-wb-k-trn', 'pmg-a-new');
    if (k === 'pm') a.add('pmg-a-wb-l4', 'glow');
  };
  var WB_ALL = ['pmg-a-wb-nv', 'pmg-a-wb-lv', 'pmg-a-wb-880', 'pmg-a-wb-100', 'pmg-a-wb-pm', 'pmg-a-wb-dic', 'pmg-a-wb-next', 'pmg-a-wb-moral'];
  var WB_DIC = [['ID', '4.1'], ['Scope', 'move patient records from the old system'], ['Owner', 'Chen'], ['Effort', WB[3].p[0][2] + ' hours'], ['Done when', 'a trial run loses 0 records']];
  var wbRailSvg = WB.map(function (d, c) {
    var x = WB_COLX(c) + 4;
    return range(3).map(function (j) {
      var y = WB_ROWY(j) + 17;
      return wire('pmg-a-wb-r' + c + '-' + j, 'M' + x + ' 126 V' + y + ' H' + (x + 6), { marker: 'none', cls: 'pmg-a-rail' });
    }).join('');
  }).join('');

  S.push({
    level: 'core', id: 'wbs', title: 'Work Breakdown Structure', pillar: 'Scope', file: 'wbs.md',
    tag: 'Break the whole scope into <b>deliverables</b> and small <b>work packages</b> — all of it, and nothing extra.',
    code: wbCode.join('\n'),
    html: svg(
      WB.map(function (_, c) { return wire('pmg-a-wb-w' + c, 'M400 56 V71 H' + (WB_COLX(c) + 73) + ' V86', { marker: 'none' }); }).join('') + wbRailSvg) +
      I('pmg-a-wb-root', 310, 14, '<b>Booking website</b><small>level 1</small>', { w: 180, h: 42, cls: 'pmg-a-node pmg-a-root' }) +
      WB.map(function (d, c) {
        return I('pmg-a-wb-l' + c, WB_COLX(c), 86, '<b><i>' + (c + 1) + '</i>' + d.n + '</b><small class="hidden" id="pmg-a-wb-sum' + c + '"></small>', { w: 146, h: 40, cls: 'pmg-a-node pmg-a-l2 hidden' });
      }).join('') +
      WB_PK.map(function (x) {
        return I('pmg-a-wb-k-' + x[1][0], WB_COLX(x[0]) + 10, WB_ROWY(0), '<span>' + x[1][1] + '</span><b>' + x[1][2] + 'h</b>', { w: 136, h: 34, cls: 'pmg-a-pk hidden' });
      }).join('') +
      I('pmg-a-wb-nv', 20, 272, '<div class="hd">Nouns, not verbs</div>' +
        '<div class="pmg-a-kv red"><i>✗ verbs</i><b>write code · hold meetings</b></div>' +
        '<div class="pmg-a-kv green"><i>✓ nouns</i><b>booking engine · test plan</b></div>' +
        '<div class="pmg-a-note">A thing can be checked: it exists or it does not.</div>', { w: 370, cls: 'card blue hidden' }) +
      I('pmg-a-wb-lv', 20, 272, '<div class="hd">Levels</div>' +
        '<div class="pmg-a-kv"><i>Level 1</i><b>the project</b></div>' +
        '<div class="pmg-a-kv"><i>Level 2</i><b>' + WB.length + ' deliverables</b></div>' +
        '<div class="pmg-a-kv"><i>Level 3</i><b>work packages, with hours</b></div>', { w: 370, cls: 'card blue hidden' }) +
      I('pmg-a-wb-880', 410, 272, '<div class="hd">8/80 rule</div>' +
        '<div class="pmg-a-kv red"><i>Booking engine</i><b>' + WB_ENG + 'h &gt; ' + WB_LIMIT + 'h</b></div>' +
        '<div class="pmg-a-kv green"><i>split into</i><b>' + WB[1].p[1][2] + 'h + ' + WB[1].p[2][2] + 'h</b></div>' +
        '<div class="pmg-a-note">Too big to estimate well or to see progress. Split it.</div>', { w: 370, cls: 'card amber hidden' }) +
      I('pmg-a-wb-100', 410, 272, '<div class="hd">100% rule check</div>' +
        '<div class="pmg-a-kv"><i>Launch, first draft</i><b>' + wbHours(1, 3) + 'h</b></div>' +
        '<div class="pmg-a-kv amber"><i>missing: staff training</i><b>+' + WB[3].p[1][2] + 'h</b></div>' +
        '<div class="pmg-a-kv green"><i>total</i><b>' + wbTotal(1) + ' → ' + wbTotal(2) + 'h</b></div>', { w: 370, cls: 'card amber hidden' }) +
      I('pmg-a-wb-pm', 410, 272, '<div class="hd">Project management is work</div>' +
        '<div class="pmg-a-kv purple"><i>planning + status</i><b>' + wbHours(2, 4) + 'h</b></div>' +
        '<div class="pmg-a-kv"><i>share of all work</i><b>' + WB_PM_PCT + '%</b></div>' +
        '<div class="pmg-a-note">Leave it out and the plan is short by that much.</div>', { w: 370, cls: 'card purple hidden' }) +
      I('pmg-a-wb-dic', 20, 272, '<div class="hd">WBS dictionary · ' + WB_DIC[0][1] + ' Data migration</div><div class="pmg-a-grid2">' +
        WB_DIC.slice(1).map(function (d) { return '<div class="pmg-a-kv"><i>' + d[0] + '</i><b>' + d[1] + '</b></div>'; }).join('') + '</div>', { w: 760, cls: 'card green hidden' }) +
      I('pmg-a-wb-next', 410, 272, '<div class="hd">From WBS to plan</div>' +
        '<div class="pmg-a-big"><b>' + wbTotal(2) + '</b><small>hours in ' + WB_NPK + ' work packages</small></div>' +
        '<div class="pmg-a-note">Next: turn packages into activities, estimate them, then schedule.</div>', { w: 370, cls: 'card green hidden' }) +
      moral('pmg-a-wb-moral', 'Things, not tasks · 100% of the scope · small enough to estimate'),
    steps: [
      { line: wbAt('# Work Breakdown', '- Break ALL'), say: 'A <b>WBS</b> takes the whole scope — here, Tidewell’s booking website — and breaks it into pieces you can plan.', run: function (a) {
        paint(a, WB_ALL, ''); wbL2(a, false); wbPk(a, -1); wbMarks(a, false); wbFlags(a, '');
        a.flash('pmg-a-wb-root');
      }, wait: 3000 },
      { line: wbAt('- Nouns'), say: 'Name the pieces as <b>things</b> you deliver, not activities. A booking engine either exists or it does not.', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-nv'); wbL2(a, false); wbPk(a, -1); wbMarks(a, false); wbFlags(a, '');
      }, wait: 3200 },
      { line: wbAt('# Level 1', '# Level 2'), say: 'Level 2 holds the <b>major deliverables</b>: design, build, testing, launch — and project management.', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-lv'); wbL2(a, true); wbPk(a, -1); wbMarks(a, false); wbFlags(a, '');
      }, wait: 3200 },
      { line: wbAt('# Level 3', '- Small enough'), say: 'Level 3 holds <b>work packages</b>: small enough to estimate in hours and give to one owner.', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-lv'); wbL2(a, true); wbPk(a, 0); wbMarks(a, false); wbFlags(a, '');
      }, wait: 3200 },
      { line: wbAt('- 8/80 rule'), say: 'The <b>booking engine</b> is ' + WB_ENG + ' hours — over the 8/80 limit. Split it: calendar and slots, and the booking form.', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-lv pmg-a-wb-880'); wbL2(a, true); wbMarks(a, false);
        wbPk(a, 0); wbFlags(a, 'eng'); a.flash('pmg-a-wb-k-eng', 'shake');
        a.later(1400, function () { wbPk(a, 1); wbFlags(a, ''); });
      }, wait: 3800 },
      { line: wbAt('# The 100% rule', '- Children add up', '- Nothing missing'), say: 'The <b>100% rule</b>: the children must add up to all of the parent. Launch was missing <b>staff training</b> — now added.', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-lv pmg-a-wb-100'); wbL2(a, true); wbMarks(a, true);
        wbPk(a, 1); wbFlags(a, '');
        a.later(1000, function () { wbPk(a, 2); wbFlags(a, 'trn'); a.flash('pmg-a-wb-sum3'); });
      }, wait: 3800 },
      { line: wbAt('# Include project'), say: 'Planning, status reports and meetings are real work too: <b>' + wbHours(2, 4) + ' hours</b>, ' + WB_PM_PCT + '% of the total.', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-lv pmg-a-wb-pm'); wbL2(a, true); wbMarks(a, true); wbPk(a, 2); wbFlags(a, 'pm');
      }, wait: 3400 },
      { line: wbAt('# WBS dictionary', '- Each package'), say: 'A <b>WBS dictionary</b> says what each package means: its scope, owner, effort and when it counts as done.', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-dic'); wbL2(a, true); wbMarks(a, true); wbPk(a, 2); wbFlags(a, '');
        a.add('pmg-a-wb-k-mig', 'glow');
      }, wait: 3600 },
      { line: wbAt('# Next:'), say: 'Now the scope is complete: <b>' + wbTotal(2) + ' hours</b> in ' + WB_NPK + ' packages, ready to estimate and schedule.', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-next pmg-a-wb-lv'); a.rm('pmg-a-wb-k-mig', 'glow'); wbL2(a, true); wbMarks(a, true); wbPk(a, 2); wbFlags(a, '');
        a.later(700, function () { a.show('pmg-a-wb-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Estimating: three-point and PERT ======================= */
  var esCode = [
    '# Three-point estimating',
    '- One number hides the risk',
    '- Ask for three: optimistic (O),',
    '  most likely (M), pessimistic (P)',
    '',
    '# Triangular mean: (O + M + P) / 3',
    '# PERT mean: (O + 4M + P) / 6',
    '- Gives the most likely value more weight',
    '# Spread: σ ≈ (P − O) / 6',
    '',
    '# Adding tasks along a path',
    '- Means add up',
    '- Variances (σ²) add, not σ',
    '# Confidence (roughly normal)',
    '- mean + 1σ ≈ 84% · mean + 2σ ≈ 98%',
    '',
    '# Good habits',
    '- Estimate with the people doing it',
    '- Write down your assumptions',
    '- Re-estimate as you learn more',
    '- (Story points: Methodologies track)'
  ];
  var esAt = finder(esCode, 'estimation');
  /* three Build/Test packages, durations in working days */
  var ES = [['Calendar & slots', 6, 8, 16], ['Booking form', 4, 6, 11], ['System tests', 5, 7, 15]];
  var pert = function (t) { return (t[1] + 4 * t[2] + t[3]) / 6; };
  var tri = function (t) { return (t[1] + t[2] + t[3]) / 3; };
  var sd = function (t) { return (t[3] - t[1]) / 6; };
  var ES_PERT = ES.map(pert), ES_SD = ES.map(sd);
  var ES_SUM = sum(ES_PERT), ES_M = sum(ES.map(function (t) { return t[2]; }));
  var ES_VAR = sum(ES_SD.map(function (s) { return s * s; })), ES_SDT = Math.sqrt(ES_VAR), ES_SDSUM = sum(ES_SD);
  var ES_P84 = ES_SUM + ES_SDT, ES_P98 = ES_SUM + 2 * ES_SDT;
  check(tri(ES[0]) === 10 && ES_PERT[0] === 9 && f1(ES_SD[0]) === '1.7', 'estimation task one');
  check(ES_PERT[1] === 6.5 && ES_PERT[2] === 8 && ES_SUM === 23.5 && ES_M === 21, 'estimation totals');
  check(f1(ES_VAR) === '6.9' && f1(ES_SDT) === '2.6' && f1(ES_SDSUM) === '4.5' && f1(ES_P84) === '26.1' && f1(ES_P98) === '28.8', 'estimation spread');
  /* number line: x = 20 + day * 22 inside the line item */
  var ESX = function (d) { return 20 + d * 22; };
  var T0 = ES[0];
  var ES_LO = ES_PERT[0] - ES_SD[0], ES_HI = ES_PERT[0] + ES_SD[0];
  var esMark = function (id, d, lab, cls, below) {
    return '<div class="pmg-a-mk ' + cls + (below ? ' pmg-a-mk-b' + below : '') + ' hidden" id="' + id + '" style="left:' + ESX(d) + 'px"><i></i><span>' + lab + '</span></div>';
  };
  var ES_ALL = ['pmg-a-es-mo', 'pmg-a-es-mm', 'pmg-a-es-mp', 'pmg-a-es-mt', 'pmg-a-es-mpe', 'pmg-a-es-band', 'pmg-a-es-one',
    'pmg-a-es-three', 'pmg-a-es-ftri', 'pmg-a-es-fpert', 'pmg-a-es-fsd', 'pmg-a-es-tbl', 'pmg-a-es-add', 'pmg-a-es-var', 'pmg-a-es-conf',
    'pmg-a-es-hab', 'pmg-a-es-moral'];
  var ES_LINE = 'pmg-a-es-mo pmg-a-es-mm pmg-a-es-mp';
  var esCols = function (a, n) {
    /* n = 0: O/M/P only · 1: + PERT · 2: + sigma */
    var pc = ES.map(function (_, k) { return 'pmg-a-es-pe' + k; }).concat(['pmg-a-es-pet', 'pmg-a-es-ph', 'pmg-a-es-mt2']);
    var sc = ES.map(function (_, k) { return 'pmg-a-es-sd' + k; }).concat(['pmg-a-es-sdt', 'pmg-a-es-sh']);
    if (n >= 1) a.show(pc); else a.hide(pc);
    if (n >= 2) a.show(sc); else a.hide(sc);
  };

  S.push({
    level: 'core', id: 'estimation', title: 'Estimating (three-point, PERT)', pillar: 'Estimating', file: 'estimates.md',
    tag: 'Ask for <b>three numbers</b>, not one: a PERT estimate and its spread turn a guess into a range you can commit to.',
    code: esCode.join('\n'),
    html: svg('') +
      I('pmg-a-es-line', 20, 48, '<span class="region-l">' + T0[0] + ' · days</span>' +
        '<div class="pmg-a-axis"></div>' +
        '<div class="pmg-a-band hidden" id="pmg-a-es-band" style="left:' + ESX(ES_LO) + 'px;width:' + (ESX(ES_HI) - ESX(ES_LO)) + 'px"></div>' +
        range(11).map(function (k) { return '<div class="pmg-a-tick" style="left:' + ESX(k * 2) + 'px">' + (k * 2) + '</div>'; }).join('') +
        esMark('pmg-a-es-mo', T0[1], 'O ' + T0[1], 'green') + esMark('pmg-a-es-mm', T0[2], 'M ' + T0[2], 'blue') + esMark('pmg-a-es-mp', T0[3], 'P ' + T0[3], 'red') +
        esMark('pmg-a-es-mpe', ES_PERT[0], 'PERT ' + f1(ES_PERT[0]), 'purple', 1) + esMark('pmg-a-es-mt', tri(T0), 'triangular ' + f1(tri(T0)), 'amber', 2),
        { w: 480, h: 150, cls: 'region' }) +
      I('pmg-a-es-tbl', 20, 214, '<table class="pmg-a-tbl"><tr><th>Package (days)</th><th>O</th><th>M</th><th>P</th>' +
        '<th class="pmg-a-pc"><span class="hidden" id="pmg-a-es-ph">PERT</span></th><th class="pmg-a-sc"><span class="hidden" id="pmg-a-es-sh">σ</span></th></tr>' +
        ES.map(function (t, k) {
          return '<tr><td>' + t[0] + '</td><td>' + t[1] + '</td><td>' + t[2] + '</td><td>' + t[3] + '</td>' +
            '<td class="pmg-a-pc"><span class="hidden" id="pmg-a-es-pe' + k + '">' + f1(ES_PERT[k]) + '</span></td>' +
            '<td class="pmg-a-sc"><span class="hidden" id="pmg-a-es-sd' + k + '">' + f1(ES_SD[k]) + '</span></td></tr>';
        }).join('') +
        '<tr class="pmg-a-tot"><td>Path total</td><td></td><td><span class="hidden" id="pmg-a-es-mt2">' + ES_M + '</span></td><td></td>' +
        '<td class="pmg-a-pc"><span class="hidden" id="pmg-a-es-pet">' + f1(ES_SUM) + '</span></td>' +
        '<td class="pmg-a-sc"><span class="hidden" id="pmg-a-es-sdt">' + f1(ES_SDT) + '</span></td></tr></table>', { w: 480, cls: 'card gray hidden' }) +
      I('pmg-a-es-one', 520, 48, '<div class="hd">One number</div>' +
        '<div class="pmg-a-quote">Ben: “Calendar and slots? <b>' + T0[2] + ' days</b>.”</div>' +
        '<div class="pmg-a-note">Is that the best case? The usual case? What if the payment calendar API is slow to learn?</div>', { w: 260, cls: 'card gray hidden' }) +
      I('pmg-a-es-three', 520, 48, '<div class="hd">Three points</div>' +
        '<div class="pmg-a-kv green"><i>O · optimistic</i><b>' + T0[1] + ' days</b></div>' +
        '<div class="pmg-a-kv blue"><i>M · most likely</i><b>' + T0[2] + ' days</b></div>' +
        '<div class="pmg-a-kv red"><i>P · pessimistic</i><b>' + T0[3] + ' days</b></div>' +
        '<div class="pmg-a-note">P is far from M: the tail is long on the late side, as it usually is.</div>', { w: 260, cls: 'card blue hidden' }) +
      I('pmg-a-es-ftri', 520, 48, '<div class="hd">Triangular mean</div>' +
        '<div class="pmg-a-calc">(' + T0[1] + ' + ' + T0[2] + ' + ' + T0[3] + ') / 3</div>' +
        '<div class="pmg-a-big amber"><b>' + f1(tri(T0)) + '</b><small>days</small></div>' +
        '<div class="pmg-a-note">Each of the three counts the same.</div>', { w: 260, cls: 'card amber hidden' }) +
      I('pmg-a-es-fpert', 520, 48, '<div class="hd">PERT mean</div>' +
        '<div class="pmg-a-calc">(' + T0[1] + ' + 4×' + T0[2] + ' + ' + T0[3] + ') / 6</div>' +
        '<div class="pmg-a-big purple"><b>' + f1(ES_PERT[0]) + '</b><small>days</small></div>' +
        '<div class="pmg-a-note">Most likely counts four times. Still above M, because the risk is on the late side.</div>', { w: 260, cls: 'card purple hidden' }) +
      I('pmg-a-es-fsd', 520, 48, '<div class="hd">Spread (standard deviation)</div>' +
        '<div class="pmg-a-calc">σ ≈ (' + T0[3] + ' − ' + T0[1] + ') / 6</div>' +
        '<div class="pmg-a-big purple"><b>' + f1(ES_SD[0]) + '</b><small>days</small></div>' +
        '<div class="pmg-a-note">The shaded band is ' + f1(ES_LO) + ' to ' + f1(ES_HI) + ' days: mean ± 1σ.</div>', { w: 260, cls: 'card purple hidden' }) +
      I('pmg-a-es-add', 520, 48, '<div class="hd">Add the path</div>' +
        '<div class="pmg-a-kv"><i>sum of M</i><b>' + ES_M + ' days</b></div>' +
        '<div class="pmg-a-kv purple"><i>sum of PERT</i><b>' + f1(ES_SUM) + ' days</b></div>' +
        '<div class="pmg-a-note">A plan built from “most likely” numbers is ' + f1(ES_SUM - ES_M) + ' days short before work even starts.</div>', { w: 260, cls: 'card purple hidden' }) +
      I('pmg-a-es-var', 520, 48, '<div class="hd">Spread of the path</div>' +
        '<div class="pmg-a-kv red"><i>✗ add σ</i><b>' + ES_SD.map(f1).join(' + ') + ' = ' + f1(ES_SDSUM) + '</b></div>' +
        '<div class="pmg-a-kv green"><i>✓ add σ²</i><b>√' + f1(ES_VAR) + ' = ' + f1(ES_SDT) + '</b></div>' +
        '<div class="pmg-a-note">Some tasks run early, some late: they partly cancel out.</div>', { w: 260, cls: 'card green hidden' }) +
      I('pmg-a-es-conf', 520, 48, '<div class="hd">Commit to a range</div>' +
        [['50%', ES_SUM, 'gray'], ['84%', ES_P84, 'blue'], ['98%', ES_P98, 'green']].map(function (c, k) {
          return '<div class="pmg-a-cf ' + c[2] + '"><i>' + c[0] + '</i><span class="pmg-a-track"><b id="pmg-a-es-cb' + k + '" style="width:0"></b></span><em>' + f1(c[1]) + ' d</em></div>';
        }).join('') +
        '<div class="pmg-a-note">“About 24 days; 26 days with 84% confidence.” Rough: real tasks are not perfectly normal.</div>', { w: 260, cls: 'card blue hidden' }) +
      I('pmg-a-es-hab', 520, 48, '<div class="hd">Good habits</div>' +
        '<div class="pmg-a-step"><i>1</i><span>Ask the people who will do the work</span></div>' +
        '<div class="pmg-a-step"><i>2</i><span>Write assumptions next to numbers</span></div>' +
        '<div class="pmg-a-step"><i>3</i><span>Re-estimate as you learn: early ranges are wide</span></div>' +
        '<div class="pmg-a-note">Story points and velocity are covered in the Methodologies track.</div>', { w: 260, cls: 'card green hidden' }) +
      moral('pmg-a-es-moral', 'Three numbers in, a range out — never a single promise'),
    steps: [
      { line: esAt('# Three-point', '- One number'), say: 'Asked “how long?”, Ben says <b>' + T0[2] + ' days</b>. One number hides how wrong it could be.', run: function (a) {
        paint(a, ES_ALL, 'pmg-a-es-mm pmg-a-es-one'); esCols(a, 0);
      }, wait: 3200 },
      { line: esAt('- Ask for three', '  most likely'), say: 'Ask for <b>three</b>: optimistic ' + T0[1] + ', most likely ' + T0[2] + ', pessimistic <b>' + T0[3] + '</b>. The late side is longer.', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-three'); esCols(a, 0);
        a.flash('pmg-a-es-mp');
      }, wait: 3400 },
      { line: esAt('# Triangular'), say: 'The simplest average, the <b>triangular mean</b>: (' + T0[1] + ' + ' + T0[2] + ' + ' + T0[3] + ') / 3 = <b>' + f1(tri(T0)) + '</b> days.', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mt pmg-a-es-ftri'); esCols(a, 0);
      }, wait: 3400 },
      { line: esAt('# PERT mean', '- Gives the most'), say: '<b>PERT</b> gives the most likely value four times the weight: <b>' + f1(ES_PERT[0]) + '</b> days.', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mt pmg-a-es-mpe pmg-a-es-fpert'); esCols(a, 0);
      }, wait: 3400 },
      { line: esAt('# Spread'), say: 'The spread: σ ≈ (P − O) / 6 = <b>' + f1(ES_SD[0]) + '</b> days. Wide spread = risky task.', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mpe pmg-a-es-band pmg-a-es-fsd'); esCols(a, 0);
      }, wait: 3400 },
      { line: esAt('# Adding tasks', '- Means add up'), say: 'Three packages in a row: PERT means add to <b>' + f1(ES_SUM) + '</b> days. Adding the “most likely” numbers gives only ' + ES_M + '.', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mpe pmg-a-es-band pmg-a-es-tbl pmg-a-es-add'); esCols(a, 1);
      }, wait: 3800 },
      { line: esAt('- Variances'), say: 'For the path’s spread, add the <b>variances</b>, then take the root: <b>' + f1(ES_SDT) + '</b> days — not ' + f1(ES_SDSUM) + '.', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mpe pmg-a-es-band pmg-a-es-tbl pmg-a-es-var'); esCols(a, 2);
      }, wait: 3800 },
      { line: esAt('# Confidence', '- mean + 1σ'), say: 'Now give a range: <b>' + f1(ES_SUM) + '</b> days is a coin flip; <b>' + f1(ES_P84) + '</b> is about 84% safe; ' + f1(ES_P98) + ' about 98%.', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mpe pmg-a-es-band pmg-a-es-tbl pmg-a-es-conf'); esCols(a, 2);
        [ES_SUM, ES_P84, ES_P98].forEach(function (v, k) { a.css('pmg-a-es-cb' + k, 'width', '0'); });
        a.later(300, function () { [ES_SUM, ES_P84, ES_P98].forEach(function (v, k) { a.css('pmg-a-es-cb' + k, 'width', Math.round(v / 30 * 100) + '%'); }); });
      }, wait: 4000 },
      { line: esAt('# Good habits', '- Estimate with', '- Write down', '- Re-estimate'), say: 'Estimate <b>with</b> the people doing the work, write assumptions down, and re-estimate as you learn.', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mpe pmg-a-es-band pmg-a-es-tbl pmg-a-es-hab'); esCols(a, 2);
        a.later(700, function () { a.show('pmg-a-es-moral'); });
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'project-basics': {
      facts: [
        ['Project', 'a temporary effort to create a unique product, service or result (the usual PMI definition)'],
        ['Triple constraint', 'scope, time and cost; many people draw quality in the middle, and newer guides add risk, resources and benefits'],
        ['Process groups', 'initiating, planning, executing, monitoring & controlling, closing'],
        ['Charter', 'the short document that authorises the project and names the sponsor and the PM'],
        ['Sponsor', 'the person who funds the project, owns the business case and makes the big trade-offs']
      ],
      pitfalls: [
        'Treating ongoing work as a project with no end, so it never closes.',
        'Accepting new scope without saying what it does to time or cost.',
        'Starting work before anyone has signed a charter or named a sponsor.',
        'Success defined only as “on time and on budget”, with no business result.',
        'Protecting the date by quietly cutting testing.'
      ],
      uses: [
        'Deciding whether a piece of work needs project management at all.',
        'Explaining to a sponsor why a scope change moves the date or the budget.',
        'Writing a one-page charter at kickoff.'
      ],
      interview: [
        { q: 'What is the difference between a project and operations?', a: 'A project is <b>temporary and unique</b>: it has a start and an end and creates something new. Operations are ongoing and repeat. Projects often hand their output over to operations at the end.' },
        { q: 'The sponsor adds scope but the date is fixed. What do you do?', a: 'Show the trade-off with numbers: adding scope needs more <b>time or cost</b>, or other scope must go. Offer options (cut lower-value features, add people, move the date) and let the sponsor choose. Do not cut quality silently.' }
      ]
    },
    'wbs': {
      facts: [
        ['WBS', 'a hierarchy of all the deliverables of a project, from the whole down to work packages'],
        ['Work package', 'the lowest level: small enough to estimate, assign to one owner and track'],
        ['100% rule', 'each level contains all of the work of its parent — nothing missing, nothing extra'],
        ['8/80 rule', 'a common guideline: a work package takes 8 to 80 hours of effort'],
        ['WBS dictionary', 'a table describing each package: scope, owner, effort, acceptance criteria']
      ],
      pitfalls: [
        'Listing activities (verbs) instead of deliverables (nouns).',
        'Forgetting project management, training, documentation or data migration.',
        'Work packages so big that progress cannot be seen for weeks.',
        'Going so deep that the WBS is harder to maintain than the work itself.',
        'Building the WBS alone instead of with the people who know the work.'
      ],
      uses: [
        'The first step of planning, before estimates and a schedule.',
        'A shared picture of scope for the client and the team.',
        'A base for cost estimates and for checking that nothing is forgotten.'
      ],
      interview: [
        { q: 'How do you know your WBS is complete?', a: 'Apply the <b>100% rule</b> at every level: do the children add up to all of the parent? Walk through it with the team and the client, compare with past projects and checklists, and check for “invisible” work such as project management, training and migration.' },
        { q: 'How small should a work package be?', a: 'Small enough to estimate reliably, give to one owner and see progress — often <b>8 to 80 hours</b>, or no longer than one reporting period.' }
      ]
    },
    'estimation': {
      facts: [
        ['Three-point', 'optimistic (O), most likely (M) and pessimistic (P) estimates'],
        ['Triangular mean', '(O + M + P) / 3'],
        ['PERT (beta) mean', '(O + 4M + P) / 6, with σ ≈ (P − O) / 6'],
        ['Adding a path', 'means add; variances (σ²) add, so the path’s σ is the square root of the sum'],
        ['Confidence', 'for a roughly normal total, mean + 1σ ≈ 84% and mean + 2σ ≈ 98%']
      ],
      pitfalls: [
        'Giving one number and treating it as a promise.',
        'Adding up “most likely” values and calling it the plan.',
        'Adding standard deviations instead of variances.',
        'Estimates made by a manager instead of the people doing the work.',
        'Never re-estimating, even after the first weeks show the real pace.'
      ],
      uses: [
        'Estimating risky or new work packages.',
        'Setting a date with a stated confidence (for example “84% sure by the 26th”).',
        'Sizing a schedule reserve from the spread of the critical path.'
      ],
      interview: [
        { q: 'Why is the PERT mean usually above the most likely estimate?', a: 'Because task durations are <b>skewed</b>: things can go much worse than expected but only a little better. P is further from M than O is, so the weighted mean moves to the late side.' },
        { q: 'How do you combine estimates of tasks in a sequence?', a: 'Add the means. For the spread, add the <b>variances</b> and take the square root — independent tasks partly cancel out, so the total spread is smaller than the sum of the σ values.' }
      ]
    }
  });
})();
