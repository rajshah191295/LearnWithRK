/* Interview Prep track: Real world (level 'pro'): a four-week prep plan, interviewing in Japan, offers and negotiation.
 * Stage is 800 x 450 px. NOTES panel lines have fixed keys; steps find them with `at(...)`.
 * Every number on stage comes from the fixed data at the top of each lesson, checked with a throw.
 * Japan facts are general education as of 2026; practices differ by company, so check the official source and the posting.
 * People, companies and figures are fictional examples; salaries are example figures. CSS: realworld.css + core.css (ipp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var f = function (s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  var notes = function (rows, name) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var li = function (id, html, cls) { return '<div class="ipp-li ' + (cls || '') + '" id="' + id + '">' + html + '</div>'; };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var range = function (p, n) { var o = []; for (var i = 0; i < n; i++) o.push(p + i); return o.join(' '); };

  var S = [];

  /* ======================= 10. A Four-Week Prep Plan ======================= */
  var L10 = notes([
    ['h', '# A Four-Week Prep Plan'],
    ['why', 'A fixed weekly budget beats random cramming'],
    ['', ''],
    ['h2', '# Aya: backend engineer, onsite in 4 weeks'],
    ['b0', '- Budget: 10 hours a week, 40 in total'],
    ['w1', '- Week 1: patterns, and build the story bank'],
    ['w2', '- Week 2: more system design, first mock'],
    ['w3', '- Week 3: timed problems, two mocks'],
    ['w4', '- Week 4: mostly mocks, review, rest'],
    ['', ''],
    ['h3', '# Mistake log'],
    ['r0', '- Write down every problem you missed'],
    ['r1', '- Retry it after 1, 3 and 7 days'],
    ['', ''],
    ['h4', '# Mocks and the day before'],
    ['k0', '- Timed, with a peer, written feedback'],
    ['k1', '- Day before: check setup, then rest']
  ], 'prep-plan');
  var AREAS = [['Coding', 'green'], ['System design', 'blue'], ['Behavioural', 'purple'], ['Mocks', 'amber']];
  var PLAN = [[6, 2, 2, 0], [5, 3, 1, 1], [4, 3, 1, 2], [2, 2, 2, 4]];
  var WEEK_H = 10, PXH = 30, REVIEW = [1, 3, 7], DAYS = 15;
  var TOT = AREAS.map(function (x, c) { return sum(PLAN.map(function (w) { return w[c]; })); });
  if (!PLAN.every(function (w) { return sum(w) === WEEK_H; }) || TOT.join() !== '17,10,6,7' || sum(TOT) !== 40 || REVIEW[2] >= DAYS) throw new Error('prep-plan: data drifted');
  var l10Html = function () {
    var rows = PLAN.map(function (w, r) {
      return '<div class="ipp-trow" style="--lw:64px"><span>' + f('Week {n}', { n: r + 1 }) + '</span><div class="ipp-stack">' +
        w.map(function (h, c) { return h ? '<i class="ipp-seg ' + AREAS[c][1] + ' hidden" id="ipp-l10-s' + r + c + '" style="width:' + (h * PXH) + 'px">' + h + '</i>' : ''; }).join('') +
        '</div></div>';
    }).join('');
    var legend = '<div class="ipp-legend">' + AREAS.map(function (x) { return '<span class="' + x[1] + '"><i></i>' + x[0] + '</span>'; }).join('') + '</div>';
    var tot = AREAS.map(function (x, c) {
      return '<div class="ipp-bar" style="--lw:104px"><span>' + x[0] + '</span><div class="ipp-trk"><i class="ipp-fill ' + x[1] + '" id="ipp-l10-t' + c + '"></i></div><b>' + TOT[c] + ' h</b></div>';
    }).join('');
    var days = '';
    for (var d = 0; d < DAYS; d++) days += '<span id="ipp-l10-d' + d + '">' + d + '</span>';
    return I('ipp-l10-plan', 20, 18, '<div class="hd">' + f('Aya’s plan · hours per week ({h} h)', { h: WEEK_H }) + '</div>' + rows + legend, { w: 470, cls: 'card gray hidden' }) +
      I('ipp-l10-tot', 510, 18, '<div class="hd">' + f('Total: {t} h', { t: sum(TOT) }) + '</div>' + tot, { w: 270, cls: 'card gray hidden' }) +
      I('ipp-l10-log', 20, 236, '<div class="hd">Mistake log: “merge meeting times”</div><div class="ipp-days">' + days + '</div>' +
        '<div class="ipp-sm" style="margin-top:6px">' + f('day 0: missed · retry on days {a}, {b} and {c}', { a: REVIEW[0], b: REVIEW[1], c: REVIEW[2] }) + '</div>', { w: 470, cls: 'card gray hidden' }) +
      I('ipp-l10-mock', 510, 170, '<div class="hd">Mock interviews</div>' + li('ipp-l10-k0', 'Timed, like the real round') + li('ipp-l10-k1', 'A peer plays the interviewer') + li('ipp-l10-k2', 'Feedback in writing'), { w: 270, cls: 'card amber hidden' }) +
      I('ipp-l10-eve', 20, 344, '<div class="ipp-chips"><span class="chip blue">camera + mic test</span><span class="chip blue">route / link ready</span><span class="chip green">sleep</span></div>', { w: 470, cls: 'hidden' }) +
      moral('ipp-l10-moral', 'Plan the hours, log the misses, practise under real conditions');
  };
  var weekStep = function (r, keys, say) {
    return { line: L10.at.apply(null, keys), say: say, run: function (a) {
      PLAN[r].forEach(function (h, c) { if (h) a.show('ipp-l10-s' + r + c); });
    }, wait: 3400 };
  };
  S.push({
    level: 'pro', id: 'prep-plan', title: 'A Four-Week Prep Plan', pillar: 'Planning', file: 'prep-plan.md',
    tag: 'Turn “I should prepare” into <b>a weekly budget</b>, a mistake log and real mock interviews.',
    code: L10.code,
    html: l10Html(),
    steps: [
      { line: L10.at('h', 'why', 'h2', 'b0'), say: f('Aya (fictional) has an onsite loop in 4 weeks and <b>{h} hours a week</b>. That is {t} hours to spend well.', { h: WEEK_H, t: sum(TOT) }), run: function (a) {
        a.show('ipp-l10-plan');
      }, wait: 3400 },
      weekStep(0, ['w1'], f('<b>Week 1</b>: {c} h of coding patterns, and {b} h to build the story bank while memories are fresh.', { c: PLAN[0][0], b: PLAN[0][2] })),
      weekStep(1, ['w2'], f('<b>Week 2</b>: system design grows to {s} h, and the first mock interview shows the gaps.', { s: PLAN[1][1] })),
      weekStep(2, ['w3'], f('<b>Week 3</b>: timed problems and {m} mocks. Practise under real conditions.', { m: PLAN[2][3] })),
      weekStep(3, ['w4'], f('<b>Week 4</b>: {m} h of mocks, light review, no new topics. Arrive rested, not crammed.', { m: PLAN[3][3] })),
      { line: L10.at('b0'), say: f('In total: {c} h coding, {s} h design, {b} h stories and {m} h mocks. The balance follows the loop.', { c: TOT[0], s: TOT[1], b: TOT[2], m: TOT[3] }), run: function (a) {
        a.show('ipp-l10-tot'); TOT.forEach(function (t, c) { a.css('ipp-l10-t' + c, 'width', (t / TOT[0] * 100) + '%'); });
      }, wait: 3800 },
      { line: L10.at('h3', 'r0', 'r1'), say: f('Every missed problem goes into a <b>mistake log</b> and comes back after {a}, {b} and {c} days. Spaced retries make it stick.', { a: REVIEW[0], b: REVIEW[1], c: REVIEW[2] }), run: function (a) {
        a.show('ipp-l10-log'); a.add('ipp-l10-d0', 'ipp-miss');
        REVIEW.forEach(function (d, k) { a.later(400 * (k + 1), function () { a.add('ipp-l10-d' + d, 'ipp-rev'); }); });
      }, wait: 3800 },
      { line: L10.at('h4', 'k0'), say: '<b>Mock interviews</b> are the closest thing to the real round: timed, with a peer, and feedback written down.', run: function (a) {
        a.show('ipp-l10-mock');
      }, wait: 3400 },
      { line: L10.at('k1'), say: 'The day before: test the camera and microphone or the route, then <b>rest</b>. Sleep helps more than one last problem.', run: function (a) {
        a.show('ipp-l10-eve');
      }, wait: 3400 },
      { say: 'Plan the hours, log the misses, <b>practise under real conditions</b>.', run: function (a) {
        a.show('ipp-l10-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 11. Interviewing in Japan ======================= */
  var L11 = notes([
    ['h', '# Interviewing in Japan'],
    ['why', 'The path depends on who is hiring and at what stage'],
    ['', ''],
    ['h2', '# New graduates (新卒)'],
    ['a0', '- Many large firms hire graduates in one yearly batch'],
    ['a1', '- Entry sheet, aptitude test (e.g. SPI), interviews'],
    ['a2', '- 内定 (informal offer), often months before an April start'],
    ['', ''],
    ['h3', '# Mid-career (中途)'],
    ['b0', '- 履歴書: résumé in a standard format'],
    ['b1', '- 職務経歴書: detailed work history, your main pitch'],
    ['b2', '- Agents are common; the employer pays their fee'],
    ['b3', '- Final interview (最終面接) is often with an executive'],
    ['', ''],
    ['h4', '# Foreign-affiliated firms (外資系)'],
    ['c0', '- Often a global-style loop: coding, design, behavioural'],
    ['', ''],
    ['h5', '# Common questions'],
    ['q0', '- 自己紹介, 志望動機, 転職理由, 逆質問'],
    ['q1', '- Japanese level: check the posting']
  ], 'japan-interviews');
  var LANES = [
    ['New graduate', '新卒 (shinsotsu)', 'blue', [['Entry sheet', 'エントリーシート'], ['Aptitude', 'test, e.g. SPI'], ['Interviews', 'several rounds'], ['内定', 'informal offer'], ['Start', 'usually April']]],
    ['Mid-career', '中途 (chūto)', 'green', [['Documents', '履歴書 + 職務経歴書'], ['Agent', 'or apply direct'], ['1st round', 'team or HR'], ['最終面接', 'often an executive'], ['Offer', 'written terms']]],
    ['Foreign firm', '外資系 (gaishikei)', 'purple', [['Recruiter', 'often in English'], ['Coding test', 'online'], ['Loop', 'coding · design · behavioural'], ['Offer', 'base + bonus + stock']]]
  ];
  if (LANES.length !== 3 || LANES[0][3].length !== 5 || LANES[1][3].length !== 5 || LANES[2][3].length !== 4) throw new Error('japan-interviews: data drifted');
  var LY = [18, 108, 198];
  var l11Html = function () {
    var h = '', w = '';
    LANES.forEach(function (ln, r) {
      h += I('ipp-l11-l' + r, 20, LY[r], '<div class="hd">' + ln[0] + '</div><div class="ipp-sm">' + ln[1] + '</div>', { w: 130, h: 74, cls: 'card ' + ln[2] + ' ipp-lane hidden' });
      ln[3].forEach(function (b, i) {
        var x = 166 + i * 122;
        h += I('ipp-l11-b' + r + i, x, LY[r], '<div class="hd">' + b[0] + '</div><div class="ipp-sm">' + b[1] + '</div>', { w: 112, h: 74, cls: 'card gray ipp-box hidden' });
        if (i) w += wire('ipp-l11-w' + r + i, 'M' + (x - 11) + ' ' + (LY[r] + 37) + ' L' + (x - 1) + ' ' + (LY[r] + 37));
      });
    });
    return svg(w) + h +
      I('ipp-l11-q', 20, 288, '<div class="hd">Questions to prepare</div><div class="ipp-chips">' +
        '<span class="chip amber">自己紹介 · introduce yourself</span><span class="chip amber">志望動機 · why us</span>' +
        '<span class="chip amber">転職理由 · why change jobs</span><span class="chip amber">逆質問 · your questions</span></div>', { w: 470, cls: 'card amber hidden' }) +
      I('ipp-l11-tip', 510, 288, '<div class="hd">Keep it consistent</div><div class="ipp-t">The same story in 履歴書, 職務経歴書 and every interview.</div>', { w: 270, cls: 'card red hidden' }) +
      moral('ipp-l11-moral', 'Know which path you are on, and prepare for its steps');
  };
  var lane = function (a, r, from, to, now) {
    for (var i = from; i <= to; i++) {
      var id = 'ipp-l11-b' + r + i;
      a.show(id); tone(a, id, LANES[r][2]);
      if (i) a.draw('ipp-l11-w' + r + i);
    }
    LANES.forEach(function (ln, rr) { ln[3].forEach(function (b, i) { a.rm('ipp-l11-b' + rr + i, 'ipp-now'); }); });
    (now || []).forEach(function (i) { a.add('ipp-l11-b' + r + i, 'ipp-now'); });
  };
  S.push({
    level: 'pro', id: 'japan-interviews', title: 'Interviewing in Japan', pillar: 'Japan', file: 'japan-interviews.md',
    tag: 'New graduate, mid-career or foreign-affiliated: <b>three different paths</b>, with their own documents and questions.',
    code: L11.code,
    html: l11Html(),
    steps: [
      { line: L11.at('h', 'why'), say: 'In Japan the hiring path depends on <b>who is hiring and at what stage</b> of your career. Here are three common ones.', run: function (a) {
        a.show('ipp-l11-l0 ipp-l11-l1 ipp-l11-l2');
      }, wait: 3400 },
      { line: L11.at('h2', 'a0', 'a1'), say: 'Many large firms hire <b>new graduates</b> in one yearly batch: an entry sheet, an aptitude test such as SPI, then several interviews.', run: function (a) {
        lane(a, 0, 0, 2, [0, 1]);
      }, wait: 3800 },
      { line: L11.at('a2'), say: 'A <b>内定 (naitei)</b> is an informal job offer, often given months before the usual April start date.', run: function (a) {
        lane(a, 0, 3, 4, [3, 4]);
      }, wait: 3600 },
      { line: L11.at('h3', 'b0', 'b1'), say: '<b>Mid-career</b> hiring starts with two documents: the 履歴書 (a standard-format résumé) and the 職務経歴書, your detailed work history.', run: function (a) {
        lane(a, 1, 0, 0, [0]);
      }, wait: 3800 },
      { line: L11.at('b2', 'b3'), say: 'Recruitment <b>agents</b> are common, and the employer pays their fee. The <b>final interview</b> is often with an executive.', run: function (a) {
        lane(a, 1, 1, 4, [1, 3]);
      }, wait: 3800 },
      { line: L11.at('h4', 'c0'), say: '<b>Foreign-affiliated</b> firms (外資系) often run a global-style loop: a coding test, then coding, design and behavioural rounds.', run: function (a) {
        lane(a, 2, 0, 3, [1, 2]);
      }, wait: 3800 },
      { line: L11.at('h5', 'q0'), say: 'Prepare the <b>usual questions</b>: a short self-introduction, why this company, why you are changing jobs, and your own questions.', run: function (a) {
        lane(a, 2, 0, 3, []); a.show('ipp-l11-q');
      }, wait: 3800 },
      { line: L11.at('b1', 'q1'), say: 'Keep your story <b>consistent</b> across documents and rounds. For the Japanese level needed, check the job posting.', run: function (a) {
        a.show('ipp-l11-tip');
      }, wait: 3600 },
      { say: 'Know which path you are on, and <b>prepare for its steps</b>.', run: function (a) {
        a.show('ipp-l11-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 12. Comparing Offers and Negotiating ======================= */
  var L12 = notes([
    ['h', '# Comparing Offers and Negotiating'],
    ['why', 'Compare the whole package, then ask once, politely'],
    ['', ''],
    ['h2', '# Read each offer (example figures)'],
    ['a0', '- Sora Logistics: monthly pay × 12 + bonus in months'],
    ['a1', '- Fixed overtime (みなし残業) may be inside the salary'],
    ['b0', '- Kestrel Cloud KK: base + bonus target + stock'],
    ['', ''],
    ['h3', '# Fixed vs variable'],
    ['v0', '- Bonus depends on results; stock value moves'],
    ['v1', '- Compare the fixed part on its own too'],
    ['', ''],
    ['h4', '# Negotiate'],
    ['n0', '- Thank them, say you are keen, ask with data'],
    ['n1', '- One clear ask, then listen'],
    ['', ''],
    ['h5', '# Before you sign'],
    ['s0', '- Read the written terms (労働条件通知書)'],
    ['s1', '- General education: check the official source']
  ], 'offers-negotiation');
  var A = { m: 450000, months: 12, bonusM: 4, ot: 20 }, B = { base: 7800000, bonusPct: 10, stock: 4000000, years: 4 }, A2m = 480000;
  var aBase = A.m * A.months, aBonus = A.m * A.bonusM, aTot = aBase + aBonus;
  var bBonus = B.base * B.bonusPct / 100, bStock = B.stock / B.years, bTot = B.base + bBonus + bStock;
  var a2Base = A2m * A.months, a2Bonus = A2m * A.bonusM, a2Tot = a2Base + a2Bonus;
  if (aBase !== 5400000 || aBonus !== 1800000 || aTot !== 7200000 || bBonus !== 780000 || bStock !== 1000000 || bTot !== 9580000 || a2Tot !== 7680000) throw new Error('offers-negotiation: data drifted');
  var PX = 1 / 20000; /* px per yen: ¥9.58M → 479 px */
  var seg = function (id, v, t, label) { return '<i class="ipp-seg ' + t + ' hidden" id="' + id + '" style="width:' + Math.round(v * PX) + 'px">' + label + '</i>'; };
  var m1 = function (v) { return '¥' + (v / 1e6).toFixed(2) + 'M'; };
  var fld = function (id, k, v) { return '<div class="field hidden" id="' + id + '"><i>' + k + '</i><b>' + v + '</b></div>'; };
  S.push({
    level: 'pro', id: 'offers-negotiation', title: 'Comparing Offers and Negotiating', pillar: 'Offer', file: 'offers-negotiation.md',
    tag: 'Turn two different offers into <b>one comparable picture</b>, weigh fixed vs variable pay, then ask once with data.',
    code: L12.code,
    html:
      I('ipp-l12-a', 20, 16, '<div class="hd">Sora Logistics (Japanese firm)</div>' +
        fld('ipp-l12-a0', f('{m} × {n}', { m: yen(A.m), n: A.months }), yen(aBase)) +
        fld('ipp-l12-a1', f('bonus: {n} months', { n: A.bonusM }), yen(aBonus)) +
        fld('ipp-l12-a3', 'fixed overtime', f('{h} h included', { h: A.ot })), { w: 370, cls: 'card green hidden' }) +
      I('ipp-l12-b', 410, 16, '<div class="hd">Kestrel Cloud KK (外資系)</div>' +
        fld('ipp-l12-b0', 'base salary', yen(B.base)) +
        fld('ipp-l12-b1', f('bonus target: {p}%', { p: B.bonusPct }), yen(bBonus)) +
        fld('ipp-l12-b2', f('stock: {s} ÷ {y} years', { s: m1(B.stock), y: B.years }), yen(bStock)), { w: 370, cls: 'card purple hidden' }) +
      I('ipp-l12-bars', 20, 160, '<div class="hd">One picture (per year)</div>' +
        '<div class="ipp-trow" style="--lw:110px"><span>Sora</span><div class="ipp-stack">' + seg('ipp-l12-sa0', aBase, 'green', 'base') + seg('ipp-l12-sa1', aBonus, 'amber', 'bonus') + '</div><b id="ipp-l12-ta">' + m1(aTot) + '</b></div>' +
        '<div class="ipp-trow" style="--lw:110px"><span>Kestrel</span><div class="ipp-stack">' + seg('ipp-l12-sb0', B.base, 'green', 'base') + seg('ipp-l12-sb1', bBonus, 'amber', '') + seg('ipp-l12-sb2', bStock, 'purple', 'stock') + '</div><b id="ipp-l12-tb">' + m1(bTot) + '</b></div>' +
        '<div class="ipp-trow hidden" style="--lw:110px" id="ipp-l12-r2"><span>Sora, revised</span><div class="ipp-stack">' + seg('ipp-l12-sc0', a2Base, 'green', 'base') + seg('ipp-l12-sc1', a2Bonus, 'amber', 'bonus') + '</div><b>' + m1(a2Tot) + '</b></div>',
        { w: 760, cls: 'card gray hidden' }) +
      I('ipp-l12-fix', 560, 166, f('fixed: {a} vs {b}', { a: m1(aBase), b: m1(B.base) }), { cls: 'ipp-tag blue hidden' }) +
      I('ipp-l12-neg', 20, 326, '<div class="ipp-chips"><span class="chip green">1 · thank them</span><span class="chip green">2 · say you are keen</span><span class="chip green">3 · ask with data</span><span class="chip green">4 · pause and listen</span></div>', { w: 760, cls: 'hidden' }) +
      I('ipp-l12-oth', 20, 362, '<div class="ipp-chips"><span class="chip blue">growth</span><span class="chip blue">team</span><span class="chip blue">hours</span><span class="chip blue">commute</span><span class="chip blue">visa support</span></div>', { w: 500, cls: 'hidden' }) +
      I('ipp-l12-doc', 540, 362, 'Read the written terms first', { cls: 'ipp-tag red hidden' }) +
      moral('ipp-l12-moral', 'Compare the whole package, ask once, read before you sign'),
    steps: [
      { line: L12.at('h', 'why', 'h2'), say: 'Aya gets <b>two offers</b> in different formats. First, turn them into numbers you can compare (example figures).', run: function (a) {
        a.show('ipp-l12-a ipp-l12-b');
      }, wait: 3400 },
      { line: L12.at('a0', 'a1'), say: f('Sora pays monthly: {m} × {n} = {t}, plus a bonus of <b>{b} months</b>. It includes {h} h of fixed overtime; hours above that are paid extra.', { m: yen(A.m), n: A.months, t: yen(aBase), b: A.bonusM, h: A.ot }), run: function (a) {
        a.show('ipp-l12-a0 ipp-l12-a1 ipp-l12-a3');
      }, wait: 4200 },
      { line: L12.at('b0'), say: f('Kestrel gives a base, a <b>{p}% bonus target</b> and {s} of stock over {y} years: {v} a year.', { p: B.bonusPct, s: m1(B.stock), y: B.years, v: yen(bStock) }), run: function (a) {
        a.show('ipp-l12-b0 ipp-l12-b1 ipp-l12-b2');
      }, wait: 3800 },
      { line: L12.at('b0'), say: f('Side by side: {a} vs <b>{b}</b> a year. Kestrel looks much bigger.', { a: m1(aTot), b: m1(bTot) }), run: function (a) {
        a.show('ipp-l12-bars ipp-l12-sa0 ipp-l12-sa1 ipp-l12-sb0 ipp-l12-sb1 ipp-l12-sb2');
      }, wait: 3600 },
      { line: L12.at('h3', 'v0', 'v1'), say: f('But the bonus depends on results and the stock price moves. The <b>fixed part</b> is {a} vs {b}.', { a: m1(aBase), b: m1(B.base) }), run: function (a) {
        a.add('ipp-l12-sa1 ipp-l12-sb1 ipp-l12-sb2', 'ipp-risk'); a.show('ipp-l12-fix');
      }, wait: 3800 },
      { line: L12.at('h4', 'n0', 'n1'), say: 'Aya prefers Sora’s team, so she negotiates: <b>thank them</b>, say she is keen, ask once with data, then listen.', run: function (a) {
        a.show('ipp-l12-neg');
      }, wait: 3800 },
      { line: L12.at('n0'), say: f('Sora raises the monthly pay to {m}. Because the bonus is in months, it rises too: <b>{t}</b> a year.', { m: yen(A2m), t: m1(a2Tot) }), run: function (a) {
        a.show('ipp-l12-r2 ipp-l12-sc0 ipp-l12-sc1'); a.add('ipp-l12-sc1', 'ipp-risk');
      }, wait: 3800 },
      { line: L12.at('v1'), say: 'Money is one part. Weigh <b>growth, team, hours, commute</b> and visa support by what matters to you.', run: function (a) {
        a.show('ipp-l12-oth');
      }, wait: 3400 },
      { line: L12.at('h5', 's0', 's1'), say: 'Before you sign, read the <b>written terms</b> (労働条件通知書). This is general education; check the official source.', run: function (a) {
        a.show('ipp-l12-doc');
      }, wait: 3600 },
      { say: 'Compare the whole package, ask once, <b>read before you sign</b>.', run: function (a) {
        a.show('ipp-l12-moral');
      }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'prep-plan': {
      facts: [
        ['Time budget', 'A fixed number of hours a week, split by what the loop tests'],
        ['Mistake log', 'A list of missed problems with the reason and the retry dates'],
        ['Spaced retries', 'Coming back after growing gaps (1, 3, 7 days) helps memory more than repeating at once'],
        ['Mock interview', 'A timed practice round with someone playing the interviewer']
      ],
      pitfalls: [
        'Only solving coding problems and leaving behavioural prep to the last night.',
        'Counting problems solved instead of patterns understood.',
        'Learning new topics on the last day instead of resting.'
      ],
      uses: [
        'Copy the four-row table into a sheet and log actual hours next to planned ones.',
        'Ask the recruiter what each round covers, then shift hours toward it.'
      ],
      interview: [
        { q: 'How did you prepare for this interview?', a: 'A short honest answer: what you studied about the role and the company, and one thing you learned.' },
        { q: 'What would you do in your first 30 days?', a: 'Learn the system and the people, ship one small change, and agree goals with your manager.' }
      ]
    },
    'japan-interviews': {
      facts: [
        ['新卒一括採用', 'Hiring new graduates in one yearly batch, usually to start in April'],
        ['内定 (naitei)', 'An informal job offer; 内々定 is an earlier, unofficial promise'],
        ['履歴書 (rirekisho)', 'Résumé in a standard format: education, work history, licences'],
        ['職務経歴書 (shokumu keirekisho)', 'Free-format work history: projects, roles, results; the main pitch for mid-career roles'],
        ['転職エージェント', 'Recruitment agent; the hiring company pays the fee'],
        ['逆質問', '“Do you have any questions for us?”: a chance to show interest and research']
      ],
      pitfalls: [
        'Different dates or details in 履歴書, 職務経歴書 and what you say.',
        'Criticising a former employer when asked 転職理由.',
        'Having no questions at the 逆質問 stage.'
      ],
      uses: [
        'Prepare a 1-minute 自己紹介 in Japanese and in English.',
        'For foreign-affiliated firms, also prepare the global-style loop: coding, design, behavioural.'
      ],
      interview: [
        { q: 'Why did you choose our company? (志望動機)', a: 'Link one concrete thing about the company to your experience and to what you want to do next.' },
        { q: 'Why are you changing jobs? (転職理由)', a: 'Speak about what you want to grow into, not what you dislike now.' }
      ]
    },
    'offers-negotiation': {
      facts: [
        ['年収 (annual income)', 'Often quoted including bonus; ask what is fixed and what varies'],
        ['Bonus in months', 'Japanese firms often state bonus as months of monthly pay, frequently paid twice a year'],
        ['みなし残業 / 固定残業代', 'Fixed overtime pay included in salary; hours above the fixed amount must be paid extra'],
        ['Stock (RSU)', 'Company shares that vest over time; the yen value moves with the share price'],
        ['労働条件通知書', 'The written statement of working conditions the employer gives at hiring']
      ],
      pitfalls: [
        'Comparing headline totals and ignoring what is guaranteed.',
        'Making many small demands instead of one clear, justified ask.',
        'Accepting before reading the written terms.'
      ],
      uses: [
        'Put every offer into the same table: fixed, bonus, stock, benefits, hours.',
        'General education only: for contracts and tax, check the official source or a professional.'
      ],
      interview: [
        { q: 'Is this offer acceptable to you?', a: 'Thank them, say you are keen, and make one specific ask with a reason, e.g. a market range or another offer.' },
        { q: 'When can you give us an answer?', a: 'Give a clear date that is reasonable, and keep it.' }
      ]
    }
  });
})();
