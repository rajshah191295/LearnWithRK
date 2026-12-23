/* Product Management track — Intermediate lessons (level 'mid'):
 * prioritising with RICE and Kano, outcome (now / next / later) roadmaps, writing a PRD.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes'). Each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * The same fictional product as the Foundations lessons: SlotWise, a booking app for small clinics.
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback.
 * CSS: shared pieces in core.css, new ones in intermediate.css (all prm-a-*). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var check = function (ok, nm) { if (!ok) throw new Error(nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(nm + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var only = function (a, group, id) { a.hide(group); if (id) a.show(id); };
  var comma = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var bar = function (id, label, cls) {
    return '<div class="prm-a-bar ' + cls + '" id="' + id + '"><span>' + label + '</span><div class="prm-a-bt"><i class="prm-a-bf" id="' + id + '-f"></i></div><b id="' + id + '-v">–</b></div>';
  };
  var fill = function (a, id, pct, val) { a.css(id + '-f', 'width', pct + '%'); a.text(id + '-v', val); };

  var S = [];

  /* ======================= 4. Prioritising (RICE, Kano) ======================= */
  var pzCode = [
    '# Prioritising: many ideas, little time',
    '- Loudest voice ≠ biggest value',
    '',
    '# RICE score',
    '- Reach: people affected per quarter',
    '- Impact: 3 huge · 2 high · 1 med · 0.5 low',
    '- Confidence: 100% · 80% · 50%',
    '- Effort: person-months',
    '- RICE = R × I × C ÷ E',
    '- Sort by score, highest first',
    '',
    '# Use the score to start a talk',
    '- Low confidence? Test to raise it',
    '',
    '# Kano model',
    '- Must-be: missing = angry, present = normal',
    '- Performance: more is better',
    '- Attractive: unexpected delight',
    '- Indifferent: nobody minds either way',
    '- Ask two questions: with it / without it',
    '',
    '# Build the plan',
    '- Must-bes first, then value, one delight',
    '- Publish a “not now” list with reasons'
  ];
  var pzAt = finder(pzCode, 'prioritisation');
  /* ideas: name, who asked, reach (clinic clients / quarter), impact, confidence %, effort (person-months), Kano type, tone */
  var PZ = [
    { n: 'SMS reminders', by: 'support team', r: 4000, i: 2, c: 80, e: 2, k: 0, t: 'red' },
    { n: 'Waitlist auto-fill', by: 'discovery', r: 1200, i: 3, c: 50, e: 3, k: 2, t: 'green' },
    { n: 'Dark mode', by: 'one loud customer', r: 2000, i: 0.5, c: 80, e: 1, k: 3, t: 'gray' },
    { n: 'Online deposits', by: 'sales', r: 3000, i: 2, c: 50, e: 4, k: 1, t: 'blue' }
  ];
  var PZ_CAP = 5, PZ_ASK = sum(PZ.map(function (p) { return p.e; }));
  check(PZ_ASK === 10, 'prioritisation effort');
  var rice = function (p, c) { return p.r * p.i * (c === undefined ? p.c : c) / 100 / p.e; };
  var PZ_TESTED = 80; /* waitlist confidence after a cheap test */
  var PZ_SC0 = PZ.map(function (p) { return rice(p); });
  var PZ_SC1 = PZ.map(function (p, k) { return k === 1 ? rice(p, PZ_TESTED) : rice(p); });
  check(PZ_SC0.join() === '3200,600,800,750' && PZ_SC1.join() === '3200,960,800,750', 'prioritisation scores');
  var order = function (sc) { return range(sc.length).sort(function (x, y) { return sc[y] - sc[x]; }); };
  var PZ_O0 = order(PZ_SC0), PZ_O1 = order(PZ_SC1);
  check(PZ_O0.join() === '0,2,3,1' && PZ_O1.join() === '0,1,2,3', 'prioritisation order');
  /* plan: the top two after the test fill capacity exactly */
  var PZ_PLAN = [0, 1];
  check(sum(PZ_PLAN.map(function (k) { return PZ[k].e; })) === PZ_CAP, 'prioritisation plan');
  /* Kano survey for waitlist auto-fill, 12 clinic owners */
  var PZ_KS = [['Attractive', 7, 'green'], ['Performance', 2, 'blue'], ['Must-be', 1, 'red'], ['Indifferent', 2, 'gray']];
  var PZ_KN = sum(PZ_KS.map(function (s) { return s[1]; }));
  check(PZ_KN === 12 && PZ_KS[0][1] > PZ_KN / 2, 'prioritisation kano survey');
  var KANO = [['Must-be', 'red'], ['Performance', 'blue'], ['Attractive', 'green'], ['Indifferent', 'gray']];

  var pzY = function (pos) { return 88 + pos * 48; };
  var PZ_RIGHT = 'prm-a-pz-cap prm-a-pz-f prm-a-pz-talk prm-a-pz-ks prm-a-pz-plan prm-a-pz-no';
  var PZ_TABLE = 'prm-a-pz-head ' + ids('prm-a-pz-r', 4);
  var pzTable = function (a, cols, sc, ord) {
    /* cols: how many number columns are shown (0–4); sc: score array or null; ord: row order */
    a.show(PZ_TABLE); a.hide('prm-a-pz-kano');
    PZ.forEach(function (p, k) {
      range(4).forEach(function (j) { if (j < cols) a.rm('prm-a-pz-c' + k + j, 'prm-a-off'); else a.add('prm-a-pz-c' + k + j, 'prm-a-off'); });
      a.text('prm-a-pz-s' + k, sc && sc[k] !== null ? comma(sc[k]) : '');
      a.move('prm-a-pz-r' + k, 20, pzY(ord.indexOf(k)));
    });
    a.text('prm-a-pz-c12', (sc === PZ_SC1 ? PZ_TESTED : PZ[1].c) + '%');
    a.rm(ids('prm-a-pz-r', 4), 'glow prm-a-x');
  };
  var pzKano = function (a, n, ideas) {
    a.hide(PZ_TABLE); a.show('prm-a-pz-kano');
    range(4).forEach(function (k) {
      if (k < n) { a.draw('prm-a-pz-k' + k); a.show('prm-a-pz-kl' + k); } else { a.rm('prm-a-pz-k' + k, 'drawn'); a.hide('prm-a-pz-kl' + k); }
      var idea = PZ.filter(function (p) { return p.k === k; })[0];
      a.text('prm-a-pz-ki' + k, ideas ? idea.n : '');
    });
  };
  var pzKs = function (a, on) { PZ_KS.forEach(function (s, k) { fill(a, 'prm-a-pz-ks' + k, on ? Math.round(s[1] / PZ_KN * 100) : 0, on ? String(s[1]) : '–'); }); };

  S.push({
    level: 'mid', id: 'prioritisation', title: 'Prioritising (RICE, Kano)', pillar: 'Prioritising', file: 'prioritisation.md',
    tag: 'Score ideas with <b>RICE</b> to start an honest conversation, use <b>Kano</b> to see what customers expect — then say “not now” with reasons.',
    code: pzCode.join('\n'),
    html:
      I('prm-a-pz-head', 20, 58, '<span>Idea</span><i>Reach</i><i>Impact</i><i>Conf.</i><i>Effort</i><b>RICE</b>', { w: 460, h: 24, cls: 'prm-a-rrow prm-a-head hidden' }) +
      PZ.map(function (p, k) {
        return I('prm-a-pz-r' + k, 20, pzY(k), '<span>' + p.n + '<small>asked by ' + p.by + '</small></span>' +
          '<i id="prm-a-pz-c' + k + '0" class="prm-a-off">' + comma(p.r) + '</i><i id="prm-a-pz-c' + k + '1" class="prm-a-off">' + p.i + '</i>' +
          '<i id="prm-a-pz-c' + k + '2" class="prm-a-off">' + p.c + '%</i><i id="prm-a-pz-c' + k + '3" class="prm-a-off">' + p.e + '</i><b id="prm-a-pz-s' + k + '"></b>',
          { w: 460, h: 42, cls: 'prm-a-rrow ' + p.t + ' hidden' });
      }).join('') +
      /* Kano chart */
      I('prm-a-pz-kano', 20, 46, '<div class="hd">Kano model · how features affect satisfaction</div>' +
        '<div style="display:flex;gap:14px">' +
        '<svg viewBox="0 0 280 250" style="width:280px;height:250px;flex:none" aria-hidden="true">' +
        '<path class="prm-a-kax" d="M 10 125 L 276 125 M 142 4 L 142 248"/>' +
        '<text class="prm-a-ktx" x="148" y="14">delighted</text><text class="prm-a-ktx" x="148" y="244">frustrated</text>' +
        '<text class="prm-a-ktx" x="10" y="142">absent</text><text class="prm-a-ktx" x="200" y="117">fully done</text>' +
        '<path id="prm-a-pz-k0" class="prm-a-kc prm-a-k0" pathLength="1" d="M 14 240 C 70 170, 130 140, 274 134"/>' +
        '<path id="prm-a-pz-k1" class="prm-a-kc prm-a-k1" pathLength="1" d="M 14 225 L 274 25"/>' +
        '<path id="prm-a-pz-k2" class="prm-a-kc prm-a-k2" pathLength="1" d="M 14 120 C 150 118, 210 95, 274 8"/>' +
        '<path id="prm-a-pz-k3" class="prm-a-kc prm-a-k3" pathLength="1" d="M 14 125 L 274 125"/></svg>' +
        '<div style="display:flex;flex-direction:column;gap:8px;padding-top:8px;width:140px">' +
        KANO.map(function (q, k) { return '<div class="prm-a-klab ' + q[1] + ' hidden" id="prm-a-pz-kl' + k + '">' + q[0] + '<small id="prm-a-pz-ki' + k + '"></small></div>'; }).join('') +
        '</div></div>', { w: 460, cls: 'card gray hidden' }) +
      /* right cards */
      I('prm-a-pz-cap', 500, 46, '<div class="hd">This quarter</div>' +
        '<div class="prm-a-kv"><i>team capacity</i><b>' + PZ_CAP + ' person-months</b></div>' +
        '<div class="prm-a-kv red prm-a-on"><i>asked for</i><b>' + PZ_ASK + ' person-months</b></div>' +
        '<div class="prm-a-note">Half of it will not happen this quarter. The question is which half — and who decides.</div>', { w: 280, cls: 'card amber hidden' }) +
      I('prm-a-pz-f', 500, 46, '<div class="hd">RICE score</div>' +
        '<div class="prm-a-formula">(<b>R</b> × <b>I</b> × <b>C</b>) ÷ <b>E</b></div>' +
        '<div class="prm-a-kv"><i>R reach</i><b>clients / quarter</b></div>' +
        '<div class="prm-a-kv"><i>I impact</i><b>3 · 2 · 1 · 0.5</b></div>' +
        '<div class="prm-a-kv"><i>C confidence</i><b>100 · 80 · 50%</b></div>' +
        '<div class="prm-a-kv"><i>E effort</i><b>person-months</b></div>' +
        '<div class="prm-a-calc" id="prm-a-pz-fc">&nbsp;</div>', { w: 280, cls: 'card blue hidden' }) +
      I('prm-a-pz-talk', 500, 46, '<div class="hd">Low confidence? Test it.</div>' +
        '<div class="prm-a-kv"><i>Waitlist confidence</i><b id="prm-a-pz-tc">' + PZ[1].c + '%</b></div>' +
        '<div class="prm-a-note">A 3-day fake-door test: 13% of owners tapped “fill this slot from my waitlist” (pass line 10%).</div>' +
        '<div class="prm-a-calc green">1,200 × 3 × ' + PZ_TESTED + '% ÷ 3 = <b>' + comma(PZ_SC1[1]) + '</b></div>' +
        '<div class="prm-a-note">The score is an input to judgement, not the answer.</div>', { w: 280, cls: 'card green hidden' }) +
      I('prm-a-pz-ks', 500, 46, '<div class="hd">Kano survey · auto-fill</div>' +
        '<div class="prm-a-quote green">If SlotWise refilled cancelled slots from your waitlist, how would you feel?</div>' +
        '<div class="prm-a-quote red">If it did <b>not</b> do this, how would you feel?</div>' +
        PZ_KS.map(function (s, k) { return bar('prm-a-pz-ks' + k, s[0], s[2]); }).join('') +
        '<div class="prm-a-calc">' + PZ_KN + ' owners · most say <b>attractive</b></div>', { w: 280, cls: 'card purple hidden' }) +
      I('prm-a-pz-plan', 500, 46, '<div class="hd">The plan · ' + PZ_CAP + ' person-months</div>' +
        PZ_PLAN.map(function (k, j) {
          return '<div class="prm-a-risk ' + PZ[k].t + ' prm-a-on"><i>' + (j + 1) + '</i><span>' + PZ[k].n + '<small>' + KANO[PZ[k].k][0] + ' · RICE ' + comma(PZ_SC1[k]) + '</small></span><em>' + PZ[k].e + ' pm</em></div>';
        }).join('') +
        '<div class="prm-a-calc">' + PZ_PLAN.map(function (k) { return PZ[k].e; }).join(' + ') + ' = <b>' + PZ_CAP + '</b> of ' + PZ_CAP + ' person-months</div>' +
        '<div class="prm-a-note">Must-be first (it also scores highest), then the tested delighter.</div>', { w: 280, cls: 'card green hidden' }) +
      I('prm-a-pz-no', 500, 46, '<div class="hd">Not now · and why</div>' +
        '<div class="prm-a-qc blue"><i>→</i><span><b>Online deposits</b>: RICE ' + PZ_SC1[3] + ', low confidence. Interview 5 clinics; revisit next quarter.</span></div>' +
        '<div class="prm-a-qc gray"><i>→</i><span><b>Dark mode</b>: indifferent for most owners. Thank the customer; keep it on the list.</span></div>' +
        '<div class="prm-a-note">Share the scores and reasons. People accept “not now” far better when they can see why.</div>', { w: 280, cls: 'card gray hidden' }) +
      moral('prm-a-pz-moral', 'Score to start the talk, test the guesses, and say “not now” with reasons'),
    steps: [
      { line: pzAt('# Prioritising', '- Loudest voice'), say: 'Four ideas, one quarter. The team has <b>' + PZ_CAP + '</b> person-months; the ideas need <b>' + PZ_ASK + '</b>. Each one has a loud supporter.', run: function (a) {
        pzTable(a, 0, null, [0, 1, 2, 3]); only(a, PZ_RIGHT, 'prm-a-pz-cap');
        PZ.forEach(function (_, k) { a.later(k * 200, function () { a.flash('prm-a-pz-r' + k); }); });
      }, wait: 3400 },
      { line: pzAt('# RICE score', '- Reach:', '- Impact:', '- Confidence:', '- Effort:'), say: '<b>RICE</b> asks four questions: how many people it <b>reaches</b>, how big the <b>impact</b>, how <b>confident</b> we are, and the <b>effort</b>.', run: function (a) {
        pzTable(a, 0, null, [0, 1, 2, 3]); only(a, PZ_RIGHT, 'prm-a-pz-f'); a.text('prm-a-pz-fc', '&nbsp;');
        range(4).forEach(function (j) { a.later(j * 350, function () { PZ.forEach(function (_, k) { a.rm('prm-a-pz-c' + k + j, 'prm-a-off'); }); }); });
      }, wait: 3800 },
      { line: pzAt('- RICE = '), say: 'SMS reminders: ' + comma(PZ[0].r) + ' × ' + PZ[0].i + ' × ' + PZ[0].c + '% ÷ ' + PZ[0].e + ' = <b>' + comma(PZ_SC0[0]) + '</b>. Bigger reach and impact push it up; effort pulls it down.', run: function (a) {
        pzTable(a, 4, [PZ_SC0[0], null, null, null], [0, 1, 2, 3]); only(a, PZ_RIGHT, 'prm-a-pz-f');
        a.set('prm-a-pz-fc', comma(PZ[0].r) + ' × ' + PZ[0].i + ' × ' + PZ[0].c + '% ÷ ' + PZ[0].e + ' = <b>' + comma(PZ_SC0[0]) + '</b>');
        a.add('prm-a-pz-r0', 'glow');
      }, wait: 3600 },
      { line: pzAt('- Sort by score'), say: 'Score all four and sort. Surprise: <b>dark mode</b> (' + PZ_SC0[2] + ') beats waitlist auto-fill (' + PZ_SC0[1] + '), mostly because the waitlist’s confidence is only ' + PZ[1].c + '%.', run: function (a) {
        pzTable(a, 4, PZ_SC0, [0, 1, 2, 3]); only(a, PZ_RIGHT, 'prm-a-pz-f');
        a.text('prm-a-pz-fc', 'sorted: highest score first');
        a.later(700, function () { PZ.forEach(function (_, k) { a.move('prm-a-pz-r' + k, 20, pzY(PZ_O0.indexOf(k))); }); });
      }, wait: 3800 },
      { line: pzAt('# Use the score', '- Low confidence?'), say: 'Use the score to <b>start a talk</b>. A cheap test lifts the waitlist’s confidence to ' + PZ_TESTED + '%: now <b>' + PZ_SC1[1] + '</b>, and it moves up to second.', run: function (a) {
        pzTable(a, 4, PZ_SC0, PZ_O0); only(a, PZ_RIGHT, 'prm-a-pz-talk'); a.text('prm-a-pz-tc', PZ[1].c + '%');
        a.later(700, function () {
          a.text('prm-a-pz-tc', PZ_TESTED + '%'); a.text('prm-a-pz-c12', PZ_TESTED + '%'); a.set('prm-a-pz-s1', comma(PZ_SC1[1])); a.add('prm-a-pz-r1', 'glow');
          PZ.forEach(function (_, k) { a.move('prm-a-pz-r' + k, 20, pzY(PZ_O1.indexOf(k))); });
        });
      }, wait: 4000 },
      { line: pzAt('# Kano model', '- Must-be:', '- Performance:', '- Attractive:', '- Indifferent:'), say: 'Noriaki <b>Kano</b>’s model adds the customer’s view. <b>Must-be</b> features only prevent anger; <b>performance</b> grows with quality; <b>attractive</b> ones delight; some leave people <b>indifferent</b>.', run: function (a) {
        pzKano(a, 0, false); only(a, PZ_RIGHT, null);
        range(4).forEach(function (k) { a.later(k * 500, function () { a.draw('prm-a-pz-k' + k); a.show('prm-a-pz-kl' + k); }); });
      }, wait: 4400 },
      { line: pzAt('- Ask two questions'), say: 'A <b>Kano survey</b> asks each question twice: with the feature, and without it. ' + PZ_KS[0][1] + ' of ' + PZ_KN + ' owners find waitlist auto-fill <b>attractive</b>.', run: function (a) {
        pzKano(a, 4, false); only(a, PZ_RIGHT, 'prm-a-pz-ks'); pzKs(a, false);
        a.later(300, function () { pzKs(a, true); });
        a.later(1200, function () { pzKano(a, 4, true); a.flash(ids('prm-a-pz-kl', 4)); });
      }, wait: 4200 },
      { line: pzAt('# Build the plan', '- Must-bes first'), say: 'The plan: the <b>must-be</b> first (SMS reminders), then the tested <b>delighter</b>. ' + PZ[0].e + ' + ' + PZ[1].e + ' = ' + PZ_CAP + ' person-months — exactly the capacity.', run: function (a) {
        pzTable(a, 4, PZ_SC1, PZ_O1); only(a, PZ_RIGHT, 'prm-a-pz-plan');
        a.add('prm-a-pz-r2 prm-a-pz-r3', 'prm-a-x'); a.later(400, function () { a.add('prm-a-pz-r0 prm-a-pz-r1', 'glow'); });
      }, wait: 3800 },
      { line: pzAt('- Publish a “not now”'), say: 'Then publish a <b>“not now” list</b> with reasons. Sales and the dark-mode customer may not love it — but they can see why.', run: function (a) {
        pzTable(a, 4, PZ_SC1, PZ_O1); a.add('prm-a-pz-r2 prm-a-pz-r3', 'prm-a-x'); only(a, PZ_RIGHT, 'prm-a-pz-no');
        a.later(900, function () { a.show('prm-a-pz-moral'); });
      }, wait: 4000 }
    ]
  });

  /* ======================= 5. Outcome Roadmaps ======================= */
  var rmCode = [
    '# Outcome roadmaps',
    '- Feature list + dates = promises on guesses',
    '',
    '# Why date-based feature roadmaps break',
    '- Solutions are not yet discovered',
    '- Success = shipped, not = worked',
    '',
    '# Now · Next · Later',
    '- Columns of problems to solve, not features',
    '- Now: outcome + solutions in progress',
    '- Next: problems we are exploring',
    '- Later: bets we keep in view',
    '- Detail fades with distance',
    '',
    '# Dates where they belong',
    '- Commit dates only for work in delivery',
    '- Keep a separate release plan',
    '',
    '# Keep it alive',
    '- Review monthly with the metric',
    '- Each theme can map to a team OKR'
  ];
  var rmAt = finder(rmCode, 'outcome-roadmaps');
  /* last year's feature roadmap: [feature, planned quarter 0–3, actual quarter or -1 = dropped] */
  var RM_F = [['Calendar sync', 0, 0], ['SMS reminders', 0, 1], ['Deposits', 1, 2], ['Group bookings', 1, -1], ['Staff app', 2, 3], ['Reports v2', 3, 3]];
  var RM_ONTIME = RM_F.filter(function (f) { return f[2] === f[1]; }).length;
  var RM_LATE = RM_F.filter(function (f) { return f[2] > f[1]; }).length;
  var RM_DROP = RM_F.filter(function (f) { return f[2] < 0; }).length;
  check(RM_ONTIME === 2 && RM_LATE === 3 && RM_DROP === 1 && RM_ONTIME + RM_LATE + RM_DROP === RM_F.length, 'outcome-roadmaps gantt');
  /* the outcome in Now: no-show rate from 18% to 12%; after one month it is 14% */
  var RM_M = { from: 18, to: 12, now: 14 };
  var RM_PROG = Math.round((RM_M.from - RM_M.now) / (RM_M.from - RM_M.to) * 100);
  check(RM_PROG === 67, 'outcome-roadmaps progress');
  /* confidence per column (of 5) */
  var RM_CONF = [5, 3, 1];

  var gx = function (q) { return 150 + q * 85; };
  var gy = function (k) { return 92 + k * 40; };
  var laneX = function (k) { return 20 + k * 168; };
  var RM_GANTT = ids('prm-a-rm-q', 4) + ' ' + ids('prm-a-rm-n', 6) + ' ' + ids('prm-a-rm-g', 6);
  var RM_LANES = ids('prm-a-rm-l', 3) + ' ' + ids('prm-a-rm-t', 3) + ' prm-a-rm-okr';
  var RM_RIGHT = 'prm-a-rm-st prm-a-rm-why prm-a-rm-dt prm-a-rm-rev';
  var rmGantt = function (a, actual) {
    a.hide(RM_LANES); a.show(RM_GANTT);
    RM_F.forEach(function (f, k) {
      var q = actual && f[2] >= 0 ? f[2] : f[1];
      a.move('prm-a-rm-g' + k, gx(q), gy(k));
      a.rm('prm-a-rm-g' + k, 'prm-a-x');
      tone(a, 'prm-a-rm-g' + k, !actual ? 'blue' : f[2] === f[1] ? 'green' : f[2] < 0 ? 'gray' : 'red');
      if (actual && f[2] < 0) a.add('prm-a-rm-g' + k, 'prm-a-x');
      a.text('prm-a-rm-g' + k, !actual ? 'planned' : f[2] === f[1] ? 'on time' : f[2] < 0 ? 'dropped' : 'late');
    });
  };
  var rmLanes = function (a, n, conf) {
    a.hide(RM_GANTT); a.show(ids('prm-a-rm-l', 3)); a.hide('prm-a-rm-okr');
    range(3).forEach(function (k) { if (k < n) a.show('prm-a-rm-t' + k); else a.hide('prm-a-rm-t' + k); });
    range(3).forEach(function (k) { if (conf) a.add('prm-a-rm-cf' + k, 'prm-a-on'); else a.rm('prm-a-rm-cf' + k, 'prm-a-on'); });
    a.rm('prm-a-rm-m0', 'prm-a-done'); a.text('prm-a-rm-m0e', 'building');
  };

  S.push({
    level: 'mid', id: 'outcome-roadmaps', title: 'Outcome Roadmaps', pillar: 'Roadmaps', file: 'outcome-roadmap.md',
    tag: 'Swap a feature-and-date list for <b>Now · Next · Later</b> problems to solve — and give dates only where work is really in delivery.',
    code: rmCode.join('\n'),
    html:
      /* last year's gantt */
      ['Q1', 'Q2', 'Q3', 'Q4'].map(function (q, k) { return I('prm-a-rm-q' + k, gx(k), 58, q, { w: 80, cls: 'prm-a-gq hidden' }); }).join('') +
      RM_F.map(function (f, k) {
        return I('prm-a-rm-n' + k, 24, gy(k) + 4, f[0], { w: 120, cls: 'prm-a-gn hidden' }) +
          I('prm-a-rm-g' + k, gx(f[1]), gy(k), 'planned', { w: 80, cls: 'prm-a-gb blue hidden' });
      }).join('') +
      /* now / next / later */
      [['Now', 'green', 'solving now'], ['Next', 'blue', 'exploring'], ['Later', 'purple', 'keeping in view']].map(function (l, k) {
        return I('prm-a-rm-l' + k, laneX(k), 46, '<b>' + l[0] + '</b><small>' + l[2] + '</small>' +
          '<div class="prm-a-conf" id="prm-a-rm-cf' + k + '">' + range(5).map(function (j) { return '<i class="' + (j < RM_CONF[k] ? 'prm-a-lit' : '') + '"></i>'; }).join('') + '</div>',
          { w: 158, h: 340, cls: 'prm-a-lane ' + l[1] + ' hidden' });
      }).join('') +
      I('prm-a-rm-t0', laneX(0) + 8, 122, '<small>Outcome</small><b>Cut no-shows ' + RM_M.from + '% → ' + RM_M.to + '%</b>' +
        '<div class="prm-a-mini" id="prm-a-rm-m0">SMS reminders<em id="prm-a-rm-m0e">building</em></div>' +
        '<div class="prm-a-mini">One-tap reschedule<em>testing</em></div>' +
        '<div class="prm-a-mini">Waitlist auto-fill<em>testing</em></div>', { w: 142, cls: 'prm-a-tile green hidden' }) +
      I('prm-a-rm-t1', laneX(1) + 8, 122, '<small>Problem</small><b>Slow set-up: 5 days to first booking → 2</b>' +
        '<div class="prm-a-mini">Guided import<em>idea</em></div><div class="prm-a-mini">Set-up call<em>idea</em></div>', { w: 142, cls: 'prm-a-tile blue hidden' }) +
      I('prm-a-rm-t2', laneX(2) + 8, 122, '<small>Bet</small><b>Win clinics with 3+ sites</b>', { w: 142, cls: 'prm-a-tile purple hidden' }) +
      I('prm-a-rm-okr', laneX(0) + 8, 300, 'OKR · ' + RM_M.from + '% → ' + RM_M.to + '%', { w: 142, cls: 'prm-a-tag green hidden' }) +
      /* right cards */
      I('prm-a-rm-st', 520, 46, '<div class="hd">How last year went</div>' +
        '<div class="prm-a-kv green prm-a-on"><i>on time</i><b>' + RM_ONTIME + ' of ' + RM_F.length + '</b></div>' +
        '<div class="prm-a-kv red prm-a-on"><i>late</i><b>' + RM_LATE + '</b></div>' +
        '<div class="prm-a-kv"><i>dropped</i><b>' + RM_DROP + '</b></div>' +
        '<div class="prm-a-kv red prm-a-on"><i>no-show rate</i><b>18% → 18%</b></div>' +
        '<div class="prm-a-note">Every date was set before anyone knew the solution — and “done” meant shipped, not worked.</div>', { w: 260, cls: 'card red hidden' }) +
      I('prm-a-rm-why', 520, 46, '<div class="hd">Columns, not a calendar</div>' +
        '<div class="prm-a-step green"><i>1</i><span><b>Now</b>: an outcome, with solutions being tested or built</span></div>' +
        '<div class="prm-a-step blue"><i>2</i><span><b>Next</b>: problems we are exploring</span></div>' +
        '<div class="prm-a-step purple"><i>3</i><span><b>Later</b>: bets we keep in view</span></div>' +
        '<div class="prm-a-note" id="prm-a-rm-wn">Each card says what will change for customers, not which button ships.</div>', { w: 260, cls: 'card green hidden' }) +
      I('prm-a-rm-dt', 520, 46, '<div class="hd">Dates where they belong</div>' +
        '<div class="prm-a-quote amber">Sam (sales): “When will one-tap reschedule ship?”</div>' +
        '<div class="prm-a-quote purple">Noor: “When the test passes and it enters delivery. Then you get a date.”</div>' +
        '<div class="prm-a-sub" style="margin-top:8px">Release plan (separate)</div>' +
        '<div class="prm-a-kv green prm-a-on"><i>SMS reminders</i><b>14 Mar · committed</b></div>' +
        '<div class="prm-a-kv"><i>One-tap reschedule</i><b>after the test</b></div>', { w: 260, cls: 'card amber hidden' }) +
      I('prm-a-rm-rev', 520, 46, '<div class="hd">Monthly review</div>' +
        '<div class="prm-a-sub">No-show rate · start ' + RM_M.from + '%, target ' + RM_M.to + '%, now <b>' + RM_M.now + '%</b></div>' +
        '<div class="prm-a-cap">progress<div class="prm-a-bt green"><i class="prm-a-bf" id="prm-a-rm-pf"></i></div><b id="prm-a-rm-pv">–</b></div>' +
        '<div class="prm-a-calc">(' + RM_M.from + ' − ' + RM_M.now + ') ÷ (' + RM_M.from + ' − ' + RM_M.to + ') = <b>' + RM_PROG + '%</b></div>' +
        '<div class="prm-a-note">SMS reminders shipped. Keep testing the rest; when Now is done, a Next card moves up.</div>', { w: 260, cls: 'card green hidden' }) +
      moral('prm-a-rm-moral', 'Plan problems and outcomes; give dates only to work in delivery'),
    steps: [
      { line: rmAt('# Outcome roadmaps', '- Feature list'), say: 'Last year’s roadmap: six features, each pinned to a quarter. It looked precise — and every date was a <b>promise made on a guess</b>.', run: function (a) {
        rmGantt(a, false); only(a, RM_RIGHT, null);
        RM_F.forEach(function (_, k) { a.later(k * 180, function () { a.flash('prm-a-rm-g' + k); }); });
      }, wait: 3600 },
      { line: rmAt('# Why date-based', '- Solutions are not', '- Success = shipped'), say: 'Reality: <b>' + RM_ONTIME + ' of ' + RM_F.length + '</b> on time, ' + RM_LATE + ' late, ' + RM_DROP + ' dropped. And the no-show rate did not move. Shipping was the goal, not the result.', run: function (a) {
        rmGantt(a, false); only(a, RM_RIGHT, null);
        a.later(400, function () { rmGantt(a, true); });
        a.later(1200, function () { only(a, RM_RIGHT, 'prm-a-rm-st'); });
      }, wait: 4200 },
      { line: rmAt('# Now · Next · Later', '- Columns of problems'), say: 'An <b>outcome roadmap</b> uses three columns — <b>Now, Next, Later</b> — filled with problems to solve, not features with dates.', run: function (a) {
        rmLanes(a, 0, false); only(a, RM_RIGHT, 'prm-a-rm-why'); a.flash(ids('prm-a-rm-l', 3));
      }, wait: 3400 },
      { line: rmAt('- Now: outcome'), say: '<b>Now</b>: the outcome being worked on — cut no-shows from ' + RM_M.from + '% to ' + RM_M.to + '% — with the solutions in test or in build.', run: function (a) {
        rmLanes(a, 1, false); only(a, RM_RIGHT, 'prm-a-rm-why'); a.flash('prm-a-rm-t0');
      }, wait: 3400 },
      { line: rmAt('- Next: problems'), say: '<b>Next</b>: a problem the team is exploring — new clinics take 5 days to their first booking. Solution ideas only.', run: function (a) {
        rmLanes(a, 2, false); only(a, RM_RIGHT, 'prm-a-rm-why'); a.flash('prm-a-rm-t1');
      }, wait: 3400 },
      { line: rmAt('- Later: bets'), say: '<b>Later</b>: a bet to keep in view — clinics with several sites. Just the problem; no solution yet.', run: function (a) {
        rmLanes(a, 3, false); only(a, RM_RIGHT, 'prm-a-rm-why'); a.flash('prm-a-rm-t2');
      }, wait: 3200 },
      { line: rmAt('- Detail fades'), say: 'Detail <b>fades with distance</b>: Now is specific and confident, Later is a rough line. That honesty is the point.', run: function (a) {
        rmLanes(a, 3, false); only(a, RM_RIGHT, 'prm-a-rm-why');
        a.later(300, function () { range(3).forEach(function (k) { a.add('prm-a-rm-cf' + k, 'prm-a-on'); }); });
      }, wait: 3400 },
      { line: rmAt('# Dates where', '- Commit dates', '- Keep a separate'), say: 'Sales still needs dates. Give them only for work <b>in delivery</b>, in a separate release plan: SMS reminders, 14 March.', run: function (a) {
        rmLanes(a, 3, true); only(a, RM_RIGHT, 'prm-a-rm-dt');
      }, wait: 3800 },
      { line: rmAt('# Keep it alive', '- Review monthly', '- Each theme'), say: 'Review <b>monthly</b> with the metric: no-shows are at ' + RM_M.now + '%, <b>' + RM_PROG + '%</b> of the way. The Now theme doubles as the team’s OKR.', run: function (a) {
        rmLanes(a, 3, true); only(a, RM_RIGHT, 'prm-a-rm-rev');
        a.add('prm-a-rm-m0', 'prm-a-done'); a.text('prm-a-rm-m0e', 'shipped ✓');
        a.css('prm-a-rm-pf', 'width', '0'); a.text('prm-a-rm-pv', '–');
        a.later(300, function () { a.css('prm-a-rm-pf', 'width', RM_PROG + '%'); a.text('prm-a-rm-pv', RM_PROG + '%'); a.show('prm-a-rm-okr'); });
        a.later(1200, function () { a.show('prm-a-rm-moral'); });
      }, wait: 4200 }
    ]
  });

  /* ======================= 6. Writing a PRD ======================= */
  var pdCode = [
    '# Writing a PRD (product requirements doc)',
    '- Shared understanding, not a contract',
    '- Short: 1–3 pages, links for detail',
    '',
    '# 1. Problem and evidence',
    '- Who has it, how often, what it costs',
    '# 2. Goals and metrics',
    '- One primary metric + guardrails',
    '# 3. Non-goals',
    '- What we will NOT do this time',
    '# 4. Requirements',
    '- Must / should / could, each testable',
    '# 5. Risks and open questions',
    '- Each question has an owner and a date',
    '# 6. Launch plan',
    '- Pilot → wider → all, with a check date',
    '',
    '# Keep it alive',
    '- Write it with the trio; review with',
    '  support, sales and legal',
    '- Change log at the top'
  ];
  var pdAt = finder(pdCode, 'prd-writing');
  var PD_SEC = [['Problem & evidence', 'purple'], ['Goals & metrics', 'green'], ['Non-goals', 'red'], ['Requirements', 'blue'], ['Risks & questions', 'amber'], ['Launch plan', 'green']];
  /* requirements: [id, text, priority 0 must / 1 should / 2 could] */
  var PD_REQ = [['R1', 'Reminder text has a reschedule link', 0], ['R2', 'Link shows only real free slots', 0], ['R3', 'Each clinic can switch it off', 0], ['R4', 'Max 2 changes per booking', 1], ['R5', 'Offer the freed slot to the waitlist', 2]];
  var PD_PRI = [['must', 'red'], ['should', 'amber'], ['could', 'gray']];
  var pdCount = function (p) { return PD_REQ.filter(function (r) { return r[2] === p; }).length; };
  check(pdCount(0) === 3 && pdCount(1) === 1 && pdCount(2) === 1, 'prd-writing requirements');
  /* SMS cost: clients a month, texts each, cents per text */
  var PD_SMS = { clients: 4000, texts: 2, cents: 4 };
  var PD_COST = PD_SMS.clients * PD_SMS.texts * PD_SMS.cents / 100;
  check(PD_COST === 320, 'prd-writing sms cost');
  /* rollout */
  var PD_ROLL = [['5', 'pilot clinics', '2 weeks'], ['25%', 'of clinics', '2 weeks'], ['100%', 'all clinics', 'check at week 4']];

  var PD_RIGHT = 'prm-a-pd-q prm-a-pd-why prm-a-pd-c0 prm-a-pd-c1 prm-a-pd-c2 prm-a-pd-c3 prm-a-pd-c4 prm-a-pd-c5 prm-a-pd-log';
  var pdDoc = function (a, n, cur, ver) {
    /* n sections filled, cur = highlighted section (-1 none), ver = version label */
    a.hide('prm-a-pd-old'); a.show('prm-a-pd-doc');
    PD_SEC.forEach(function (_, k) {
      if (k < n) a.add('prm-a-pd-s' + k, 'prm-a-done'); else a.rm('prm-a-pd-s' + k, 'prm-a-done');
      if (k === cur) a.add('prm-a-pd-s' + k, 'prm-a-cur'); else a.rm('prm-a-pd-s' + k, 'prm-a-cur');
    });
    a.text('prm-a-pd-ver', 'Owner: Noor · ' + ver);
  };

  S.push({
    level: 'mid', id: 'prd-writing', title: 'Writing a PRD', pillar: 'Specs', file: 'prd-one-tap-reschedule.md',
    tag: 'A short <b>product requirements document</b>: the problem and evidence, a metric, what is out, testable requirements, open questions and a launch plan.',
    code: pdCode.join('\n'),
    html:
      I('prm-a-pd-old', 20, 46, '<b>Spec · Reschedule screens</b><small>30 pages · v0 · no owner</small>' +
        '<div class="prm-a-sec"><i>p</i>p.1–22 Screen mock-ups</div><div class="prm-a-sec"><i>p</i>p.23–30 Field rules</div>' +
        '<div class="prm-a-sec red prm-a-done"><i>?</i>Problem: —</div><div class="prm-a-sec red prm-a-done"><i>?</i>Success metric: —</div>' +
        '<div class="prm-a-lines">' + range(8).map(function () { return '<i></i>'; }).join('') + '</div>', { w: 270, h: 336, cls: 'prm-a-doc hidden' }) +
      I('prm-a-pd-doc', 20, 46, '<b>PRD · One-tap reschedule</b><small id="prm-a-pd-ver">Owner: Noor · v1 draft</small>' +
        PD_SEC.map(function (s, k) { return '<div class="prm-a-sec ' + s[1] + '" id="prm-a-pd-s' + k + '"><i>' + (k + 1) + '</i>' + s[0] + '</div>'; }).join('') +
        '<div class="prm-a-sub" style="margin-top:10px">Links: interview notes · test results · designs</div>', { w: 270, h: 336, cls: 'prm-a-doc hidden' }) +
      /* right cards */
      I('prm-a-pd-q', 310, 46, '<div class="hd">The team reads the old spec</div>' +
        '<div class="prm-a-quote blue">Kai: “Which problem does this solve? How will we know it worked?”</div>' +
        '<div class="prm-a-quote green">Lena: “Twenty pages of screens. Were other designs tried?”</div>' +
        '<div class="prm-a-quote amber">Sam: “Can I promise it to a client yet?”</div>' +
        '<div class="prm-a-note">The spec says <b>what</b> to build in detail, and almost nothing about <b>why</b>.</div>', { w: 470, cls: 'card gray hidden' }) +
      I('prm-a-pd-why', 310, 46, '<div class="hd">What a good PRD gives the team</div>' +
        '<div class="prm-a-step purple"><i>1</i><span>the <b>why</b>: problem, evidence, goal</span></div>' +
        '<div class="prm-a-step blue"><i>2</i><span>the <b>what</b>: scope and testable requirements</span></div>' +
        '<div class="prm-a-step green"><i>3</i><span>how we will <b>know</b>: metrics and a launch check</span></div>' +
        '<div class="prm-a-note">1–3 pages. Designs, research and data are links, not chapters. The team decides the <b>how</b> together.</div>', { w: 470, cls: 'card blue hidden' }) +
      I('prm-a-pd-c0', 310, 46, '<div class="hd">1 · Problem and evidence</div>' +
        '<div class="prm-a-quote purple">Clients who can’t make a visit rarely move it — they just don’t come. Clinics lose the slot.</div>' +
        '<div class="prm-a-kv"><i>who</i><b>clients of small clinics; front-desk staff</b></div>' +
        '<div class="prm-a-kv"><i>how big</i><b>18% of bookings are no-shows</b></div>' +
        '<div class="prm-a-kv"><i>interviews</i><b>5 of 6 owners: late-night texts</b></div>' +
        '<div class="prm-a-kv"><i>test</i><b>13% tapped the link (pass line 10%)</b></div>', { w: 470, cls: 'card purple hidden' }) +
      I('prm-a-pd-c1', 310, 46, '<div class="hd">2 · Goals and metrics</div>' +
        '<div class="prm-a-kv green prm-a-on"><i>primary</i><b>no-show rate 18% → 12% in 8 weeks</b></div>' +
        '<div class="prm-a-kv"><i>secondary</i><b>reschedules per 100 bookings</b></div>' +
        '<div class="prm-a-kv amber prm-a-on"><i>guardrail</i><b>text opt-outs stay under 2%</b></div>' +
        '<div class="prm-a-kv amber prm-a-on"><i>guardrail</i><b>front-desk calls do not go up</b></div>' +
        '<div class="prm-a-note">A guardrail is a metric that must <b>not</b> get worse while you chase the main one.</div>', { w: 470, cls: 'card green hidden' }) +
      I('prm-a-pd-c2', 310, 46, '<div class="hd">3 · Non-goals (this time)</div>' +
        '<div class="prm-a-qc red"><i>✗</i><span>Deposits or cancellation fees</span></div>' +
        '<div class="prm-a-qc red"><i>✗</i><span>Two-way chat with the clinic</span></div>' +
        '<div class="prm-a-qc red"><i>✗</i><span>Changes by email (text only in v1)</span></div>' +
        '<div class="prm-a-note">Writing down what is <b>out</b> ends many arguments before they start.</div>', { w: 470, cls: 'card red hidden' }) +
      I('prm-a-pd-c3', 310, 46, '<div class="hd">4 · Requirements</div>' +
        PD_REQ.map(function (r) { return '<div class="prm-a-req"><i>' + r[0] + '</i><span>' + r[1] + '</span><b class="prm-a-pill ' + PD_PRI[r[2]][1] + '">' + PD_PRI[r[2]][0] + '</b></div>'; }).join('') +
        '<div class="prm-a-calc">' + pdCount(0) + ' must · ' + pdCount(1) + ' should · ' + pdCount(2) + ' could</div>' +
        '<div class="prm-a-note">Each one can be tested: “real free slots” is checkable; “easy to use” is not.</div>', { w: 470, cls: 'card blue hidden' }) +
      I('prm-a-pd-c4', 310, 46, '<div class="hd">5 · Risks and open questions</div>' +
        '<div class="prm-a-kv"><i>text cost</i><b>' + comma(PD_SMS.clients) + ' clients × ' + PD_SMS.texts + ' texts × ' + PD_SMS.cents + '¢ = $' + PD_COST + ' / month</b></div>' +
        '<div class="prm-a-kv"><i>risk</i><b>clients reschedule again and again → R4</b></div>' +
        '<div class="prm-a-kv amber prm-a-on"><i>question</i><b>Allow same-day changes? · Lena · Fri</b></div>' +
        '<div class="prm-a-kv amber prm-a-on"><i>question</i><b>Which time zone in texts? · Kai · Wed</b></div>' +
        '<div class="prm-a-note">A question without an owner and a date stays open for ever.</div>', { w: 470, cls: 'card amber hidden' }) +
      I('prm-a-pd-c5', 310, 46, '<div class="hd">6 · Launch plan</div>' +
        '<div class="prm-a-flow">' + PD_ROLL.map(function (r, k) {
          return (k ? '<span>→</span>' : '') + '<div class="' + ['purple', 'blue', 'green'][k] + '"><b>' + r[0] + '</b><small>' + r[1] + '</small><small>' + r[2] + '</small></div>';
        }).join('') + '</div>' +
        '<div class="prm-a-kv"><i>go on if</i><b>no-shows fall, guardrails hold</b></div>' +
        '<div class="prm-a-kv"><i>off switch</i><b>R3 · per clinic</b></div>' +
        '<div class="prm-a-kv"><i>tell</i><b>support guide + release note</b></div>', { w: 470, cls: 'card green hidden' }) +
      I('prm-a-pd-log', 310, 46, '<div class="hd">A living document</div>' +
        '<div class="prm-a-chips"><span class="chip purple">Noor · PM</span><span class="chip green">Lena · design</span><span class="chip blue">Kai · tech</span>' +
        '<span class="chip amber">support</span><span class="chip amber">sales</span><span class="chip gray">legal</span></div>' +
        '<div class="prm-a-sub" style="margin-top:8px">Change log</div>' +
        '<div class="prm-a-log purple"><i>v1</i><span>first draft with the trio</span></div>' +
        '<div class="prm-a-log blue"><i>v2</i><span>legal: add opt-out words to texts</span></div>' +
        '<div class="prm-a-log green"><i>v3</i><span>same-day changes: allowed until 2 h before</span></div>', { w: 470, cls: 'card purple hidden' }) +
      moral('prm-a-pd-moral', 'A PRD builds shared understanding: why, what, and how we will know'),
    steps: [
      { line: pdAt('# Writing a PRD'), say: 'The old spec: <b>30 pages</b>, starting with screens. The team has questions it cannot answer: which problem? how will we know it worked?', run: function (a) {
        a.hide('prm-a-pd-doc'); a.show('prm-a-pd-old'); only(a, PD_RIGHT, null);
        a.later(500, function () { only(a, PD_RIGHT, 'prm-a-pd-q'); });
      }, wait: 3800 },
      { line: pdAt('- Shared understanding', '- Short:'), say: 'A <b>PRD</b> exists for shared understanding, not as a contract. Keep it short — one to three pages — and link to the details.', run: function (a) {
        pdDoc(a, 0, -1, 'v1 draft'); only(a, PD_RIGHT, 'prm-a-pd-why'); a.flash('prm-a-pd-doc');
      }, wait: 3600 },
      { line: pdAt('# 1. Problem', '- Who has it'), say: 'Start with the <b>problem</b> and the <b>evidence</b>: who has it, how big it is — 18% no-shows — and what interviews and the test showed.', run: function (a) {
        pdDoc(a, 1, 0, 'v1 draft'); only(a, PD_RIGHT, 'prm-a-pd-c0');
      }, wait: 3600 },
      { line: pdAt('# 2. Goals', '- One primary'), say: 'One <b>primary metric</b> — no-shows from 18% to 12% — plus <b>guardrails</b> that must not get worse, like text opt-outs.', run: function (a) {
        pdDoc(a, 2, 1, 'v1 draft'); only(a, PD_RIGHT, 'prm-a-pd-c1');
      }, wait: 3600 },
      { line: pdAt('# 3. Non-goals', '- What we will NOT'), say: '<b>Non-goals</b> say what is out this time: no deposits, no chat, no email. It stops scope creep before it starts.', run: function (a) {
        pdDoc(a, 3, 2, 'v1 draft'); only(a, PD_RIGHT, 'prm-a-pd-c2');
      }, wait: 3400 },
      { line: pdAt('# 4. Requirements', '- Must / should'), say: '<b>Requirements</b>, each testable and ranked: ' + pdCount(0) + ' must, ' + pdCount(1) + ' should, ' + pdCount(2) + ' could. They say what it must do — not how to build it.', run: function (a) {
        pdDoc(a, 4, 3, 'v1 draft'); only(a, PD_RIGHT, 'prm-a-pd-c3');
      }, wait: 3600 },
      { line: pdAt('# 5. Risks', '- Each question'), say: '<b>Risks and open questions</b>: texts cost about <b>$' + PD_COST + '</b> a month. Each open question gets an <b>owner</b> and a <b>date</b>.', run: function (a) {
        pdDoc(a, 5, 4, 'v1 draft'); only(a, PD_RIGHT, 'prm-a-pd-c4');
      }, wait: 3600 },
      { line: pdAt('# 6. Launch', '- Pilot'), say: 'A <b>launch plan</b>: 5 pilot clinics, then 25%, then everyone — with a check at week 4 and an off switch per clinic.', run: function (a) {
        pdDoc(a, 6, 5, 'v1 draft'); only(a, PD_RIGHT, 'prm-a-pd-c5');
      }, wait: 3600 },
      { line: pdAt('# Keep it alive', '- Write it with', '  support, sales', '- Change log'), say: 'Write it <b>with the trio</b>, review it with support, sales and legal, and keep a <b>change log</b>. It is at v3 before a line of code ships.', run: function (a) {
        pdDoc(a, 6, -1, 'v3 · reviewed'); only(a, PD_RIGHT, 'prm-a-pd-log'); a.flash('prm-a-pd-ver');
        a.later(900, function () { a.show('prm-a-pd-moral'); });
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'prioritisation': {
      facts: [
        ['RICE', 'Reach × Impact × Confidence ÷ Effort; introduced by Intercom’s product team as a simple, comparable score'],
        ['Impact scale', 'a fixed scale such as 3 massive · 2 high · 1 medium · 0.5 low · 0.25 minimal, so people can’t inflate it freely'],
        ['Kano model', 'Noriaki Kano (1984): must-be, one-dimensional (performance), attractive, indifferent and reverse qualities'],
        ['Kano survey', 'a functional (“if it has…”) and a dysfunctional (“if it does not have…”) question per feature, mapped through a table'],
        ['Not the same as', 'a weighted decision matrix (see Decision Making) or backlog ordering in Scrum — RICE is a quick, product-specific lens']
      ],
      pitfalls: [
        'Treating the score as the decision, or tuning numbers until a favourite wins.',
        'Mixing reach units (users vs accounts vs sessions) across ideas.',
        'Leaving confidence at 100% for guesses — it is there to punish them.',
        'Ignoring must-be features because they do not “delight” anyone.',
        'Saying no in private; the requester hears about it months later.'
      ],
      uses: [
        'Quarterly planning when asks are bigger than capacity.',
        'Making a loud request comparable with quieter, bigger opportunities.',
        'Deciding which guess is worth a cheap test before planning.'
      ],
      interview: [
        { q: 'How do you prioritise when everyone has a favourite?', a: 'Tie ideas to the current outcome, score them on a shared scale such as <b>RICE</b>, test the low-confidence ones, check customer expectations (Kano: must-be first), then publish the order and a <b>not-now list with reasons</b>.' },
        { q: 'What is a weakness of RICE?', a: 'The numbers are estimates and easy to game, and it ignores strategy, dependencies and urgency. Use it to <b>start</b> a conversation, not to end it.' }
      ]
    },
    'outcome-roadmaps': {
      facts: [
        ['Now / Next / Later', 'a roadmap format popularised by Janna Bastow (ProdPad): columns by horizon instead of dates'],
        ['Outcome', 'a change in customer behaviour that drives a business result (e.g. fewer no-shows), not a feature'],
        ['Release plan', 'a separate, short-range plan with dates for work already in delivery'],
        ['Link to OKRs', 'Now themes often match a team’s key results (see the Leadership track’s OKR lesson)'],
        ['Review', 'monthly with the metric; quarterly re-plan of Next and Later']
      ],
      pitfalls: [
        'Renaming the old feature list “outcomes” without changing anything.',
        'Outcomes so vague (“delight users”) that nobody can tell progress.',
        'Refusing all dates, so sales and partners stop trusting the team.',
        'Overfilling Now; one or two outcomes per team is plenty.',
        'Never updating it, so the roadmap becomes fiction again.'
      ],
      uses: [
        'Sharing direction with leadership without promising guesses.',
        'Aligning several teams on which problems matter this quarter.',
        'Saying “not yet” to a request by showing where it sits.'
      ],
      interview: [
        { q: 'Sales demands dates for everything on your roadmap. What do you do?', a: 'Explain the difference between <b>discovery</b> and <b>delivery</b>: work in delivery gets dates in a release plan; work still being explored gets a horizon (Next/Later) and a date once it is committed. Share progress on the outcome regularly so they can sell the direction.' },
        { q: 'What makes a good roadmap item?', a: 'A <b>problem or outcome</b> with a measurable target, the customers it affects, and the current solution ideas and their status.' }
      ]
    },
    'prd-writing': {
      facts: [
        ['PRD', 'product requirements document: problem, goals, scope and requirements for a feature'],
        ['Lean PRD', 'many teams use 1–3 pages with links instead of long specifications'],
        ['Guardrail metric', 'a metric that must not get worse while the primary one improves'],
        ['Non-goals', 'explicit out-of-scope list, to prevent scope creep and misunderstanding'],
        ['Priorities', 'must / should / could (MoSCoW also adds won’t) so cuts are easy if time runs short']
      ],
      pitfalls: [
        'Starting with screens and solutions instead of the problem.',
        'No success metric, so “done” means shipped.',
        'Untestable requirements (“fast”, “intuitive”).',
        'Writing it alone and handing it over; engineers and designers lose ownership.',
        'Letting it go stale after kickoff.'
      ],
      uses: [
        'Any feature that takes more than a sprint or touches several teams.',
        'Aligning support, sales and legal before launch.',
        'A record of why decisions were made, for people who join later.'
      ],
      interview: [
        { q: 'What goes into a PRD?', a: 'The <b>problem and evidence</b>, goals and metrics (with guardrails), non-goals, prioritised testable requirements, risks and open questions with owners, and a launch plan. Short, with links.' },
        { q: 'How is a PRD different from user stories?', a: 'The PRD explains <b>why</b> and the overall scope and success measures; user stories break the work into small pieces for delivery. Stories often link back to the PRD.' }
      ]
    }
  });
})();
