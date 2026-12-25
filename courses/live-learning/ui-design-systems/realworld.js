/* UI Design & Design Systems track: Real world lessons (level 'pro'):
 * a UI audit for a client, rolling a system out across teams and vendors in Japan, and UI for Japanese users.
 * Stage is 800 x 450 px. Notes panel lines are found by fixed keys (notes() rows are [key, text]).
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks.
 * People, companies and figures are fictional examples. Laws and standards are named for general education
 * only (check the official source). CSS: realworld.css (every class and id starts with uds4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="uds4-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, t) { return I(id, 0, 396, '<span>' + t + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('ui-design-systems pro ' + name + ': no note ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var pct = function (a, b) { return Math.round(100 * a / b); };

  var S = [];

  /* ======================= 10. UI audit ======================= */
  var N10 = notes('audit', [
    ['h', '# Client: Hoshizora Travel · booking app'],
    ['pain', 'Six years, three vendors: screens look different, releases slow'],
    ['', ''],
    ['inv', '# 1. Inventory'],
    ['inv1', 'Screenshot every button, colour, font size and gap'],
    ['group', '# 2. Group what is really the same'],
    ['group1', '23 buttons → 4 kinds: primary, secondary, text, danger'],
    ['', ''],
    ['cut', '# 3. Consolidate'],
    ['cut1', '93 styles → 31 (67% fewer)'],
    ['', ''],
    ['prio', '# 4. Prioritise by usage'],
    ['prio1', 'Button + input + card = 85% of component uses'],
    ['', ''],
    ['plan', '# 5. 12-week plan'],
    ['plan1', 'Foundations → core components → migrate top screens'],
    ['', ''],
    ['take', '# Takeaway'],
    ['take1', 'Count first, then cut, then build what is used most']
  ]);
  /* before / after per category: [label, before, after] */
  var AU = [['button styles', 23, 4], ['text colours', 41, 12], ['font sizes', 17, 7], ['spacing values', 12, 8]];
  var AU_B = sum(AU.map(function (x) { return x[1]; })), AU_A = sum(AU.map(function (x) { return x[2]; }));
  var AU_CUT = pct(AU_B - AU_A, AU_B);
  /* the 23 buttons fall into 4 groups */
  var AU_GROUPS = [['primary', 9, 'blue'], ['secondary', 7, 'gray'], ['text', 4, 'purple'], ['danger', 3, 'red']];
  /* component uses (screens) */
  var AU_USE = [['Button', 180], ['Text input', 95], ['Card', 60], ['Date picker', 42], ['Tabs', 18]];
  var AU_USES = sum(AU_USE.map(function (x) { return x[1]; })), AU_TOP3 = AU_USE[0][1] + AU_USE[1][1] + AU_USE[2][1];
  var AU_TOP3P = pct(AU_TOP3, AU_USES);
  if (AU_B !== 93 || AU_A !== 31 || AU_CUT !== 67 || sum(AU_GROUPS.map(function (g) { return g[1]; })) !== AU[0][1] ||
    AU_USES !== 395 || AU_TOP3 !== 335 || AU_TOP3P !== 85) throw new Error('audit: data');
  /* small deterministic variety for the 23 button chips: [radius, hex] */
  var AU_HEX = { blue: ['#2563EB', '#1D4ED8', '#3B5BDB', '#1E40AF', '#2B6CB0', '#1C64F2', '#2F54EB', '#1A56DB', '#2563C9'],
    gray: ['#475569', '#4B5563', '#52525B', '#57534E', '#44403C', '#374151', '#3F3F46'], purple: ['#7C3AED', '#6D28D9', '#7E22CE', '#6B21A8'], red: ['#DC2626', '#B91C1C', '#C53030'] };
  var AU_CHIPS = [];
  AU_GROUPS.forEach(function (g, gi) { range(g[1]).forEach(function (j) { AU_CHIPS.push([gi, j, AU_HEX[g[2]][j], [2, 4, 6, 8, 10, 14, 18, 0, 5][j]]); }); });
  /* shuffled grid order (fixed), so the inventory looks messy before grouping */
  var AU_ORDER = [5, 12, 20, 0, 17, 9, 14, 3, 22, 7, 18, 1, 11, 21, 6, 15, 2, 19, 10, 4, 16, 8, 13];
  if (AU_CHIPS.length !== 23 || AU_ORDER.length !== 23 || AU_ORDER.slice().sort(function (x, y) { return x - y; }).join() !== range(23).join()) throw new Error('audit: chips');
  var AU_C = ids('uds4-a-k', 23), AU_G = ids('uds4-a-g', 4), AU_BB = ids('uds4-a-b', 4), AU_BL = ids('uds4-a-l', 4), AU_U = ids('uds4-a-u', 5), AU_P = ids('uds4-a-p', 3);
  var AU_ALL = AU_C.concat(AU_G, AU_BB, AU_BL, AU_U, AU_P, ['uds4-a-brief', 'uds4-a-side', 'uds4-a-tot', 'uds4-a-uh', 'uds4-a-ph', 'uds4-a-pl0', 'uds4-a-pl1', 'uds4-a-pl2', 'uds4-a-moral']);
  var AU_PX = 7;
  var auGrid = function (a) {
    AU_ORDER.forEach(function (ci, pos) { a.move(AU_C[ci], 40 + (pos % 6) * 62, 70 + Math.floor(pos / 6) * 52); });
  };
  var auGroup = function (a) {
    var n = [0, 0, 0, 0];
    AU_CHIPS.forEach(function (c, k) {
      var g = c[0], j = n[g]++;
      a.move(AU_C[k], 52 + g * 182 + (j % 3) * 54, 106 + Math.floor(j / 3) * 40);
    });
  };
  var auBars = function (a, after) {
    AU.forEach(function (x, k) {
      var v = after ? x[2] : x[1];
      a.css(AU_BB[k], 'width', (v * AU_PX) + 'px');
      a.text(AU_BB[k], '<span>' + (after ? x[1] + ' → ' : '') + v + '</span>');
      tone(a, AU_BB[k], after ? 'green' : 'red');
    });
    a.text('uds4-a-tot', after ? 'Total ' + AU_B + ' → <b>' + AU_A + '</b> · ' + AU_CUT + '% fewer styles' : 'Total ' + AU_B + ' different styles');
  };
  var AU_PLAN = [['Foundations', 'tokens: colour, type, space', 1, 3, 'purple'], ['Core components', 'button, input, card', 4, 8, 'blue'], ['Migration', 'top 10 screens', 9, 12, 'green']];
  var AU_W0 = 220, AU_WK = 44;
  if (AU_PLAN[2][3] !== 12) throw new Error('audit: plan');
  S.push({
    level: 'pro', id: 'uids-audit', title: 'Case: Auditing a Messy Product UI', pillar: 'Audit', file: 'audit.md',
    tag: 'A client UI with years of drift: <b>count, group, cut and prioritise</b> before building anything.',
    code: N10.code,
    html:
      I('uds4-a-brief', 40, 50, hd('Client brief · Hoshizora Travel') + li('Booking app for domestic trips, built over 6 years by 3 vendors.') +
        li('Users say screens “feel like different apps”.') + li('A new screen takes about 5 working days.') + li('Goal: one consistent look and faster delivery.'), { w: 380, cls: 'card blue uds4-side hidden' }) +
      I('uds4-a-side', 460, 50, '', { w: 310, cls: 'card gray uds4-side hidden' }) +
      AU_CHIPS.map(function (c, k) {
        return I(AU_C[k], 40, 70, '<span style="background:' + c[2] + ';border-radius:' + c[3] + 'px">' + 'Book' + '</span>', { w: 50, h: 30, cls: 'uds4-chip uds4-g' + c[0] + ' hidden' });
      }).join('') +
      AU_GROUPS.map(function (g, k) {
        return I(AU_G[k], 40 + k * 182, 60, '<b>' + g[0] + '</b><span>' + g[1] + '</span>', { w: 170, h: 200, cls: 'uds4-grp ' + g[2] + ' hidden' });
      }).join('') +
      AU.map(function (x, k) {
        return I(AU_BL[k], 30, 76 + k * 56, x[0], { w: 150, h: 36, cls: 'uds4-blab hidden' }) +
          I(AU_BB[k], 190, 76 + k * 56, '', { w: x[1] * AU_PX, h: 36, cls: 'uds4-bar red hidden' });
      }).join('') +
      I('uds4-a-tot', 190, 312, '', { w: 420, cls: 'uds4-formula hidden' }) +
      I('uds4-a-uh', 40, 48, 'Screens that use each component', { w: 500, cls: 'uds4-cap hidden' }) +
      AU_USE.map(function (u, k) {
        return I(AU_U[k], 40, 80 + k * 50, '<b>' + u[0] + '</b><i style="width:' + Math.round(u[1] * 1.4) + 'px"></i><span>' + u[1] + '</span>', { w: 440, h: 36, cls: 'uds4-use' + (k < 3 ? ' uds4-top' : '') + ' hidden' });
      }).join('') +
      I('uds4-a-ph', AU_W0, 70, '<span>week 1</span><span>week 12</span>', { w: 12 * AU_WK, cls: 'uds4-wk hidden' }) +
      AU_PLAN.map(function (p, k) {
        return I(AU_P[k], AU_W0 + (p[2] - 1) * AU_WK, 100 + k * 70, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: (p[3] - p[2] + 1) * AU_WK - 4, h: 54, cls: 'uds4-gantt ' + p[4] + ' hidden' }) +
          I('uds4-a-pl' + k, 30, 100 + k * 70, 'weeks ' + p[2] + '–' + p[3], { w: 170, h: 54, cls: 'uds4-blab hidden' });
      }).join('') +
      moral('uds4-a-moral', 'Count first, then cut, then build what is used most'),
    steps: [
      { line: N10.at('h', 'pain'), say: 'A real client brief: <b>Hoshizora Travel</b>’s booking app was built over six years by three vendors. Screens no longer match, and every release is slow.', run: function (a) {
        a.text('uds4-a-side', hd('Your first questions') + li('What does the UI really contain today?') + li('Which parts are used most?') + li('What will the client measure to call it a success?'));
        paint(a, AU_ALL, 'uds4-a-brief uds4-a-side');
      }, wait: 4000 },
      { line: N10.at('inv', 'inv1'), say: 'Step 1, <b>inventory</b>: screenshot every button in the product. Hoshizora has <b>' + AU[0][1] + ' different button styles</b>.', run: function (a) {
        auGrid(a);
        a.text('uds4-a-side', hd('Inventory') + li('Collect real screens, not the old design files.') + li('Put every instance side by side on one board.') + li('Do the same for colours, font sizes and gaps.'));
        paint(a, AU_ALL, AU_C.join(' ') + ' uds4-a-side');
      }, wait: 4000 },
      { line: N10.at('group', 'group1'), say: 'Step 2, <b>group</b>: most differences are accidents. The ' + AU[0][1] + ' buttons are really just <b>4 kinds</b>: primary, secondary, text and danger.', run: function (a) {
        auGroup(a);
        paint(a, AU_ALL, AU_C.concat(AU_G).join(' '));
      }, wait: 4000 },
      { line: N10.at('cut'), say: 'Count the other styles too: <b>' + AU[1][1] + ' text colours</b>, ' + AU[2][1] + ' font sizes and ' + AU[3][1] + ' spacing values: ' + AU_B + ' styles in total.', run: function (a) {
        auBars(a, false);
        paint(a, AU_ALL, AU_BB.concat(AU_BL).join(' ') + ' uds4-a-tot');
      }, wait: 4000 },
      { line: N10.at('cut1'), say: 'Step 3, <b>consolidate</b>: map each one to the nearest token. ' + AU_B + ' styles become <b>' + AU_A + '</b>, which is ' + AU_CUT + '% fewer.', run: function (a) {
        auBars(a, true);
        paint(a, AU_ALL, AU_BB.concat(AU_BL).join(' ') + ' uds4-a-tot');
        a.flash('uds4-a-tot');
      }, wait: 4000 },
      { line: N10.at('prio', 'prio1'), say: 'Step 4, <b>prioritise</b>: Button, Text input and Card appear on ' + AU_TOP3 + ' of ' + AU_USES + ' component uses (' + AU_TOP3P + '%). Build those first.', run: function (a) {
        a.text('uds4-a-side', hd('Build order') + li('Top 3 cover <b>' + AU_TOP3P + '%</b> of uses.', 'uds4-ok') + li('Date picker and tabs come later, when the base is stable.') + li('Quick, visible wins keep the client on board.'));
        paint(a, AU_ALL, AU_U.join(' ') + ' uds4-a-uh uds4-a-side');
      }, wait: 4000 },
      { line: N10.at('plan', 'plan1'), say: 'Step 5, a <b>12-week plan</b>: foundations (tokens) first, then the core components, then migrate the 10 busiest screens.', run: function (a) {
        paint(a, AU_ALL, AU_P.join(' ') + ' uds4-a-ph uds4-a-pl0 uds4-a-pl1 uds4-a-pl2');
      }, wait: 4000 },
      { line: N10.at('plan1'), say: 'Agree <b>success measures</b> with the client before you start: days to build a screen, UI bugs per release, and the share of screens on the system.', run: function (a) {
        a.text('uds4-a-side', hd('Risks and measures') + li('Risk: vendors keep adding old CSS → add a lint rule and a review checklist.', 'uds4-warn') +
          li('Measure: days per new screen (today about 5).') + li('Measure: UI bugs per release; share of screens migrated.'));
        paint(a, AU_ALL, 'uds4-a-brief uds4-a-side');
      }, wait: 4200 },
      { line: N10.at('take', 'take1'), say: '<b>Count first</b>, cut the accidental variety, then build the parts people use most. The numbers also make the case to the client.', run: function (a) {
        auBars(a, true);
        paint(a, AU_ALL, AU_BB.concat(AU_BL).join(' ') + ' uds4-a-tot uds4-a-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 11. Rollout across teams and vendors ======================= */
  var N11 = notes('rollout', [
    ['h', '# Client: Kawasemi Insurance · one system, three delivery teams'],
    ['org', 'Design system team of 4 · in-house web · Vendor A (app) · Vendor B (agent portal)'],
    ['', ''],
    ['pilot', '# Pilot first'],
    ['pilot1', 'One team, one flow; fix what hurts before scaling'],
    ['', ''],
    ['spec', '# Put it in the contract and the spec'],
    ['spec1', 'Basic design (基本設計) names the components and version'],
    ['spec2', 'Acceptance (検収) includes a system checklist'],
    ['', ''],
    ['curve', '# Adoption by quarter: 20% → 45% → 65% → 80%'],
    ['support', '- Office hours, a chat channel, a champion per team, JP/EN docs'],
    ['', ''],
    ['inc', '# Incident: a major release broke a vendor build'],
    ['inc1', 'Pin versions, write JP/EN release notes, give a migration window'],
    ['', ''],
    ['report', '# Steering committee report'],
    ['report1', 'Days per screen 5 → 3 · UI defects 31 → 12 per release'],
    ['', ''],
    ['take', '# Takeaway'],
    ['take1', 'Adoption is a people and contract problem, not only a design one']
  ]);
  var RO_Q = [['Q1', 20], ['Q2', 45], ['Q3', 65], ['Q4', 80]];
  var RO_DAYS = [5, 3], RO_DEF = [31, 12];
  var RO_FAST = pct(RO_DAYS[0] - RO_DAYS[1], RO_DAYS[0]), RO_LESS = pct(RO_DEF[0] - RO_DEF[1], RO_DEF[0]);
  if (RO_FAST !== 40 || RO_LESS !== 61 || RO_Q[3][1] !== 80) throw new Error('rollout: data');
  /* org map: centre + three teams */
  var RO_N = [['Design system team', '4 people · Figma library + npm package', 300, 150, 'purple'], ['In-house web', 'quote and sign-up', 40, 60, 'blue'],
    ['Vendor A', 'customer app (iOS / Android)', 560, 60, 'green'], ['Vendor B', 'agent portal, offshore team', 300, 290, 'amber']];
  var RO_NI = ids('uds4-b-n', 4), RO_W = ids('uds4-b-w', 3), RO_QB = ids('uds4-b-q', 4), RO_T = ids('uds4-b-t', 4);
  var roMid = function (k) { var n = RO_N[k]; return [n[2] + 100, n[3] + 34]; };
  var RO_WD = [1, 2, 3].map(function (k) { var p = roMid(0), q = roMid(k); return 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]; });
  var RO_ALL = RO_NI.concat(RO_QB, RO_T, ids('uds4-b-ql', 4), ['uds4-b-pilot', 'uds4-b-side', 'uds4-b-spec', 'uds4-b-qh', 'uds4-b-k0', 'uds4-b-k1', 'uds4-b-k2', 'uds4-b-moral']);
  var RO_ORG = RO_NI.join(' ');
  var RO_INC = [['Fri 18:00', 'v4.0.0 released', 'blue'], ['Mon 09:30', 'Vendor B build fails: it used “latest”', 'red'], ['Mon 11:00', 'roll back to 3.9; hotfix guide', 'amber'], ['Next week', 'new release policy', 'green']];
  S.push({
    level: 'pro', id: 'uids-rollout', title: 'Case: Rolling Out Across Teams and Vendors', pillar: 'Adoption', file: 'rollout.md',
    tag: 'A system only helps if teams use it: <b>pilot, contracts, support and safe releases</b>.',
    code: N11.code,
    html: svg(RO_WD.map(function (d, k) { return wire(RO_W[k], d, { marker: 'none' }); }).join('')) +
      RO_N.map(function (n, k) {
        return I(RO_NI[k], n[2], n[3], '<b>' + n[0] + '</b><small>' + n[1] + '</small>', { w: 200, h: 68, cls: 'uds4-node ' + n[4] + ' hidden' });
      }).join('') +
      I('uds4-b-pilot', 60, 140, 'PILOT · checkout flow', { w: 160, cls: 'uds4-badge hidden' }) +
      I('uds4-b-side', 470, 50, '', { w: 300, cls: 'card blue uds4-side hidden' }) +
      I('uds4-b-spec', 30, 50, hd('Screen spec · 基本設計書 (excerpt)') +
        '<div class="uds4-spec"><span>Components</span><b>Design system v3.x: Button, TextField, Card</b></div>' +
        '<div class="uds4-spec"><span>Exceptions</span><b>New components need design-system team approval</b></div>' +
        '<div class="uds4-spec"><span>Acceptance (検収)</span><b>System checklist passed; no hard-coded colours</b></div>', { w: 410, cls: 'card gray hidden' }) +
      I('uds4-b-qh', 60, 50, 'Share of screens on the system', { w: 360, cls: 'uds4-cap hidden' }) +
      RO_Q.map(function (q, k) {
        var h = q[1] * 2.6;
        return I(RO_QB[k], 70 + k * 90, 320 - h, '<span>' + q[1] + '%</span>', { w: 64, h: h, cls: 'uds4-col hidden' }) +
          I('uds4-b-ql' + k, 70 + k * 90, 326, q[0], { w: 64, cls: 'uds4-cap uds4-c hidden' });
      }).join('') +
      RO_INC.map(function (t, k) {
        return I(RO_T[k], 40, 60 + k * 76, '<b>' + t[0] + '</b><span>' + t[1] + '</span>', { w: 400, h: 60, cls: 'uds4-tl ' + t[2] + ' hidden' });
      }).join('') +
      [['Days to build a screen', RO_DAYS[0] + ' → ' + RO_DAYS[1], RO_FAST + '% faster'], ['UI defects per release', RO_DEF[0] + ' → ' + RO_DEF[1], RO_LESS + '% fewer'],
        ['Screens on the system', RO_Q[0][1] + '% → ' + RO_Q[3][1] + '%', 'target met']].map(function (k3, k) {
        return I('uds4-b-k' + k, 40 + k * 250, 110, '<small>' + k3[0] + '</small><b>' + k3[1] + '</b><span>' + k3[2] + '</span>', { w: 220, h: 140, cls: 'uds4-kpi hidden' });
      }).join('') +
      moral('uds4-b-moral', 'Adoption is a people and contract problem, not only a design one'),
    steps: [
      { line: N11.at('h', 'org'), say: '<b>Kawasemi Insurance</b> has a design system team of four and three delivery teams, two of them outside vendors. Each team has its own habits and deadlines.', run: function (a) {
        paint(a, RO_ALL, RO_ORG);
        wires(a, RO_W, RO_W.join(' '));
      }, wait: 4000 },
      { line: N11.at('pilot', 'pilot1'), say: 'Start with a <b>pilot</b>: the in-house web team rebuilds one flow (checkout) with the system. Their pain points become the first fixes.', run: function (a) {
        a.text('uds4-b-side', hd('Why a pilot') + li('Real feedback before 3 teams depend on it.') + li('A success story to show the vendors.') + li('Missing pieces found early: date input, error summary.'));
        paint(a, RO_ALL, 'uds4-b-n0 uds4-b-n1 uds4-b-pilot uds4-b-side');
        wires(a, RO_W, RO_W[0]);
        a.send('uds4-b-n1', 'uds4-b-n0', 'feedback');
      }, wait: 4000 },
      { line: N11.at('spec', 'spec1', 'spec2'), say: 'With vendors, write it down: the <b>basic design document</b> names the components and version, and <b>acceptance</b> (検収) includes a system checklist.', run: function (a) {
        a.text('uds4-b-side', hd('Contracts in Japan') + li('Under a deliverable contract (請負), what is not in the spec is hard to require later.') +
          li('So name the system, its version and the checklist in the spec and acceptance criteria.') + li('General education: check your own contract terms.'));
        paint(a, RO_ALL, 'uds4-b-spec uds4-b-side');
        wires(a, RO_W, '');
      }, wait: 4400 },
      { line: N11.at('curve'), say: 'Adoption grows step by step: <b>' + RO_Q.map(function (q) { return q[1] + '%'; }).join(' → ') + '</b> of screens over four quarters.', run: function (a) {
        a.text('uds4-b-side', hd('What moved the curve') + li('Q1: pilot only.') + li('Q2: Vendor A starts new screens on the system.') + li('Q3–Q4: old screens migrated during planned feature work.'));
        paint(a, RO_ALL, RO_QB.join(' ') + ' uds4-b-ql0 uds4-b-ql1 uds4-b-ql2 uds4-b-ql3 uds4-b-qh uds4-b-side');
        wires(a, RO_W, '');
      }, wait: 4000 },
      { line: N11.at('support'), say: '<b>Support</b> keeps teams moving: weekly office hours, a chat channel, one champion per team, and docs in <b>Japanese and English</b> for the offshore team.', run: function (a) {
        a.text('uds4-b-side', hd('Support model') + li('Office hours every Wednesday.') + li('Answers within one working day in the chat channel.') + li('A champion in each team reviews new screens.') + li('Docs and release notes in JP and EN.'));
        paint(a, RO_ALL, RO_ORG + ' uds4-b-side');
        wires(a, RO_W, RO_W.join(' '));
        [1, 2, 3].forEach(function (k) { a.later(k * 300, function () { a.send('uds4-b-n0', RO_NI[k], 'help'); }); });
      }, wait: 4000 },
      { line: N11.at('inc', 'inc1'), say: 'An <b>incident</b>: v4.0.0 shipped on a Friday evening. Vendor B’s build pulled “latest” and failed on Monday morning.', run: function (a) {
        a.text('uds4-b-side', hd('New release policy') + li('Teams pin a version range (for example ^3.9.0), so a major never arrives by surprise.', 'uds4-ok') +
          li('Majors ship early in the week, with JP/EN notes and a migration window.', 'uds4-ok') + li('Blameless review: the process failed, not a person.'));
        paint(a, RO_ALL, RO_T.join(' ') + ' uds4-b-side');
        wires(a, RO_W, '');
      }, wait: 4400 },
      { line: N11.at('report', 'report1'), say: 'For the <b>steering committee</b>, show business results: screens built ' + RO_FAST + '% faster (' + RO_DAYS[0] + ' → ' + RO_DAYS[1] + ' days) and ' + RO_LESS + '% fewer UI defects per release.', run: function (a) {
        paint(a, RO_ALL, 'uds4-b-k0 uds4-b-k1 uds4-b-k2');
        wires(a, RO_W, '');
      }, wait: 4000 },
      { line: N11.at('report1'), say: 'Ask for the system to be funded as an <b>ongoing product</b> (a team and a roadmap), not a project that ends at go-live.', run: function (a) {
        a.text('uds4-b-side', hd('Next year') + li('Keep the team of 4 as a product team.') + li('Roadmap: data table, date picker, dark mode.') + li('Quarterly review with each vendor.'));
        paint(a, RO_ALL, RO_ORG + ' uds4-b-side');
        wires(a, RO_W, RO_W.join(' '));
      }, wait: 4000 },
      { line: N11.at('take', 'take1'), say: 'Rolling out a system is about <b>people, contracts and safe releases</b> as much as about components.', run: function (a) {
        paint(a, RO_ALL, 'uds4-b-k0 uds4-b-k1 uds4-b-k2 uds4-b-moral');
        wires(a, RO_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 12. UI for Japanese users ======================= */
  var N12 = notes('japan-ui', [
    ['h', '# Designing UI for Japanese users'],
    ['len', 'Labels change length and width between EN and JA'],
    ['', ''],
    ['type', '# Type'],
    ['font', '- System fonts: Hiragino (Apple), Yu Gothic / Meiryo (Windows), Noto Sans JP'],
    ['lh', '- Body line height around 1.7–1.8; avoid fake italics'],
    ['break', '- Line breaks: no 、。」 at the start of a line (禁則処理)'],
    ['', ''],
    ['form', '# Forms'],
    ['name', '- Family name first: 姓 · 名, plus フリガナ (reading) when needed'],
    ['addr', '- 〒 7-digit postal code → fill prefecture and city'],
    ['width', '- Accept full-width and half-width digits, then normalise'],
    ['', ''],
    ['date', '# Dates and prices'],
    ['date1', '2026年12月25日（金） · 令和8年 in some official forms'],
    ['yen', 'Prices in yen with no decimals; show tax-inclusive totals'],
    ['', ''],
    ['law', '# Accessibility in Japan'],
    ['law1', 'JIS X 8341-3:2016 · reasonable accommodation required from April 2024'],
    ['', ''],
    ['take', '# Takeaway'],
    ['take1', 'Localise the layout and the forms, not only the words']
  ]);
  var JP_D = new Date(Date.UTC(2026, 11, 25));
  var JP_WD = '日月火水木金土'.charAt(JP_D.getUTCDay());
  var JP_REIWA = 2026 - 2018;
  if (JP_WD !== '金' || JP_REIWA !== 8) throw new Error('japan-ui: date');
  var JP_ALL = ['uds4-c-en', 'uds4-c-ja', 'uds4-c-side', 'uds4-c-font', 'uds4-c-p15', 'uds4-c-p18', 'uds4-c-kb', 'uds4-c-ko', 'uds4-c-form', 'uds4-c-zip', 'uds4-c-date', 'uds4-c-law', 'uds4-c-moral'];
  /* Japanese sample text is shown as-is in both languages (it is the subject of the lesson) */
  var JP_PARA = '新しい予約画面では、日付と人数を選ぶだけで空室を確認できます。お支払いは最後の画面でまとめて行います。';
  S.push({
    level: 'pro', id: 'uids-japan-ui', title: 'Designing UI for Japanese Users', pillar: 'Japan', file: 'japan-ui.md',
    tag: 'Japanese UI needs its own <b>fonts, line height, line breaks, forms and formats</b>, not just translated labels.',
    code: N12.code,
    html:
      I('uds4-c-en', 40, 56, '<div class="uds4-pc"><b>Ryokan Hanabi</b><small>2 nights · 2 guests</small><em>¥48,000</em><span class="uds4-pb">Book now</span></div><small class="uds4-lb">English</small>', { w: 300, cls: 'uds4-pcw hidden' }) +
      I('uds4-c-ja', 40, 216, '<div class="uds4-pc"><b>旅館はなび</b><small>2泊・大人2名</small><em>¥48,000（税込）</em><span class="uds4-pb">予約する</span></div><small class="uds4-lb">日本語</small>', { w: 300, cls: 'uds4-pcw hidden' }) +
      I('uds4-c-side', 410, 56, '', { w: 360, cls: 'card blue uds4-side hidden' }) +
      I('uds4-c-font', 40, 56, hd('Font stack (CSS)') + '<code>font-family: "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic", Meiryo, sans-serif;</code>' +
        li('A Japanese font holds thousands of characters, so web font files are large: subset them or rely on system fonts.'), { w: 340, cls: 'card gray uds4-side hidden' }) +
      I('uds4-c-p15', 40, 60, '<small>line-height: 1.4</small><p lang="ja" style="line-height:1.4">' + JP_PARA + '</p>', { w: 340, cls: 'uds4-para uds4-bad hidden' }) +
      I('uds4-c-p18', 40, 210, '<small>line-height: 1.8</small><p lang="ja" style="line-height:1.8">' + JP_PARA + '</p>', { w: 340, cls: 'uds4-para uds4-good hidden' }) +
      I('uds4-c-kb', 40, 70, '<small>✗ a line starts with 。</small><p lang="ja">お支払いは最後の画面で行います<br>。確認メールが届きます。</p>', { w: 340, cls: 'uds4-para uds4-bad hidden' }) +
      I('uds4-c-ko', 40, 210, '<small>✓ line-break: strict</small><p lang="ja">お支払いは最後の画面で行いま<br>す。確認メールが届きます。</p>', { w: 340, cls: 'uds4-para uds4-good hidden' }) +
      I('uds4-c-form', 40, 50, '<div class="uds4-frow"><label>姓 <i>family name</i></label><label>名 <i>given name</i></label></div>' +
        '<div class="uds4-frow"><span>山田</span><span>花子</span></div>' +
        '<div class="uds4-frow"><label>セイ <i>reading</i></label><label>メイ <i>reading</i></label></div>' +
        '<div class="uds4-frow"><span>ヤマダ</span><span>ハナコ</span></div>', { w: 340, cls: 'uds4-form hidden' }) +
      I('uds4-c-zip', 40, 50, '<div class="uds4-frow"><label>郵便番号 <i>postal code</i></label></div><div class="uds4-frow"><span>〒 １５０−０００１ → 150-0001</span></div>' +
        '<div class="uds4-frow"><label>都道府県 · 市区町村 <i>filled in</i></label></div><div class="uds4-frow"><span class="uds4-auto">東京都 渋谷区 神宮前</span></div>' +
        '<div class="uds4-frow"><label>番地 · 建物名 <i>typed by the user</i></label></div><div class="uds4-frow"><span>1-2-3 はなびビル 4F</span></div>', { w: 340, cls: 'uds4-form hidden' }) +
      I('uds4-c-date', 40, 60, '<div class="uds4-fmt"><small>Western calendar</small><b>2026年12月25日（' + JP_WD + '）</b></div>' +
        '<div class="uds4-fmt"><small>Japanese era (some official forms)</small><b>令和' + JP_REIWA + '年12月25日</b></div>' +
        '<div class="uds4-fmt"><small>Price, tax included</small><b>¥12,800（税込）</b></div>', { w: 340, cls: 'uds4-fmts hidden' }) +
      I('uds4-c-law', 40, 60, hd('Accessibility rules in Japan (as of 2026)') +
        li('<b>JIS X 8341-3:2016</b>: the Japanese web accessibility standard, aligned with WCAG 2.0.') +
        li('The amended disability discrimination act requires <b>reasonable accommodation</b> from private businesses from April 2024.') +
        li('General education only: check the official source for your case.', 'uds4-warn'), { w: 380, cls: 'card purple uds4-side hidden' }) +
      moral('uds4-c-moral', 'Localise the layout and the forms, not only the words'),
    steps: [
      { line: N12.at('h', 'len'), say: 'The same booking card in English and Japanese. Labels change <b>length and width</b>, and Japanese prices often add “税込” (tax included).', run: function (a) {
        a.text('uds4-c-side', hd('Design for both') + li('“Book now” → “予約する”: fewer characters, but each is full-width.') + li('Never give buttons a fixed width; let them grow with the label.') +
          li('Test real Japanese text early, not lorem ipsum.'));
        paint(a, JP_ALL, 'uds4-c-en uds4-c-ja uds4-c-side');
      }, wait: 4000 },
      { line: N12.at('type', 'font'), say: 'Use a <b>Japanese font stack</b>: Hiragino on Apple devices, Yu Gothic or Meiryo on Windows, Noto Sans JP as a web font.', run: function (a) {
        a.text('uds4-c-side', hd('Fonts') + li('Put Japanese fonts in the stack, or Latin fonts may be used for kana and kanji fallback.') + li('Set <code>lang="ja"</code> on the page so the browser picks Japanese glyph shapes.'));
        paint(a, JP_ALL, 'uds4-c-font uds4-c-side');
      }, wait: 4000 },
      { line: N12.at('lh'), say: 'Dense kanji text needs <b>more line height</b> than English: around 1.7–1.8 for body text reads far more easily than 1.4.', run: function (a) {
        a.text('uds4-c-side', hd('Line height and emphasis') + li('Body text: about 1.7–1.8.') + li('Japanese fonts rarely have real italics; use bold or colour for emphasis.') + li('Keep letter spacing at 0 or slightly positive.'));
        paint(a, JP_ALL, 'uds4-c-p15 uds4-c-p18 uds4-c-side');
      }, wait: 4000 },
      { line: N12.at('break'), say: '<b>禁則処理</b> (line-break rules): a line should not start with 。、」 and similar marks. CSS <code>line-break: strict</code> applies the stricter rules.', run: function (a) {
        a.text('uds4-c-side', hd('Line breaking') + li('Japanese has no spaces between words, so breaks can fall anywhere.') + li('Some browsers can also break by phrase (for example <code>word-break: auto-phrase</code> in Chromium).') +
          li('Check headings and buttons by eye at every width.'));
        paint(a, JP_ALL, 'uds4-c-kb uds4-c-ko uds4-c-side');
      }, wait: 4200 },
      { line: N12.at('form', 'name'), say: 'Names: <b>family name first</b> (姓, then 名), often with a <b>フリガナ</b> reading field, because kanji names can be read in more than one way.', run: function (a) {
        a.text('uds4-c-side', hd('Name fields') + li('Two fields: 姓 (family) and 名 (given).') + li('Reading fields in katakana help staff call or sort customers.') + li('For foreign users, allow Latin letters and long names.'));
        paint(a, JP_ALL, 'uds4-c-form uds4-c-side');
      }, wait: 4000 },
      { line: N12.at('addr', 'width'), say: 'Addresses start with the <b>7-digit postal code</b>, which can fill in the prefecture and city. Accept full-width digits like “１５０” and convert them.', run: function (a) {
        a.text('uds4-c-side', hd('Address forms') + li('Order: postal code → prefecture → city → block number → building.') + li('Normalise full-width (全角) to half-width (半角) digits instead of showing an error.', 'uds4-ok') +
          li('Rejecting full-width input is a common cause of form drop-off.', 'uds4-warn'));
        paint(a, JP_ALL, 'uds4-c-zip uds4-c-side');
      }, wait: 4200 },
      { line: N12.at('date', 'date1', 'yen'), say: 'Dates read year → month → day with 年月日 and the day of the week. Some official forms use the Japanese era (令和' + JP_REIWA + '年 = 2026).', run: function (a) {
        a.text('uds4-c-side', hd('Formats') + li('Yen has no decimal places in everyday prices.') + li('Consumer prices are shown tax-inclusive (総額表示); check the current rules.') + li('Keep formats in one shared formatter, not in each screen.'));
        paint(a, JP_ALL, 'uds4-c-date uds4-c-side');
      }, wait: 4200 },
      { line: N12.at('law', 'law1'), say: 'In Japan, <b>JIS X 8341-3</b> is the web accessibility standard, and since April 2024 private businesses must provide reasonable accommodation.', run: function (a) {
        paint(a, JP_ALL, 'uds4-c-law');
      }, wait: 4200 },
      { line: N12.at('take', 'take1'), say: 'Japanese users notice when a product was only translated. <b>Localise the layout and the forms</b>, and test with Japanese users.', run: function (a) {
        a.text('uds4-c-side', hd('Recap') + li('Japanese font stack and lang="ja".') + li('Line height about 1.7–1.8; strict line breaks.') + li('姓 · 名, フリガナ, postal code, full-width input.') + li('年月日, yen without decimals, tax-inclusive prices.'));
        paint(a, JP_ALL, 'uds4-c-en uds4-c-ja uds4-c-side uds4-c-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'uids-audit': {
      facts: [['UI inventory', 'A board of every real instance of a UI element, collected from live screens'],
        ['Consolidation', 'Mapping near-duplicates to one token or component'],
        ['Usage-based priority', 'Build the components that appear on the most screens first'],
        ['Success measures', 'Agreed before work starts: days per screen, UI bugs per release, share migrated']],
      pitfalls: ['Starting from old design files instead of what is really live.',
        'Building a big library before migrating a single screen, so the client sees no value for months.',
        'Removing variety that had a real reason (for example a legal warning style).'],
      uses: ['A fixed-price discovery phase before a design system project.',
        'A before/after slide that shows the client 93 styles becoming 31.'],
      interview: [{ q: 'How would you start a design system for a product that already exists?', a: 'Run an inventory of the live product, group near-duplicates, count usage, agree success measures with stakeholders, then build tokens and the most-used components first and migrate screens step by step.' },
        { q: 'Why prioritise by usage?', a: 'A few components cover most of the screens. Building them first gives visible results fast and reduces the most inconsistency for the effort.' }]
    },
    'uids-rollout': {
      facts: [['Pilot', 'One team and one flow use the system first, so problems are found early'],
        ['基本設計書 (kihon sekkei-sho)', 'Basic design document in Japanese SI projects; a good place to name the system and version'],
        ['検収 (kenshū)', 'Acceptance inspection of a delivery; add a design-system checklist to it'],
        ['Version range', 'A dependency rule such as ^3.9.0 that accepts minor and patch updates but not a new major']],
      pitfalls: ['Announcing the system by email and expecting vendors to adopt it on their own.',
        'Shipping a major release before a weekend with no migration window.',
        'Reporting component counts to executives instead of business results.'],
      uses: ['Adding design-system conformance to vendor RFPs and acceptance criteria.',
        'A champion network with one designer or developer per product team.'],
      interview: [{ q: 'How do you get outside vendors to use your design system?', a: 'Make it part of the work they are paid for: name it in the spec and acceptance criteria, give them access, docs in their language and fast support, and review early screens together.' },
        { q: 'A major release broke a team’s build. What do you change?', a: 'Run a blameless review, help them roll back, then require pinned version ranges, ship majors with migration guides and a window, release early in the week, and announce in every team’s language.' }]
    },
    'uids-japan-ui': {
      facts: [['禁則処理 (kinsoku shori)', 'Line-break rules: certain marks (such as 。、」) must not start a line'],
        ['フリガナ (furigana)', 'The reading of a name in kana, often asked for in a separate field'],
        ['全角 / 半角 (zenkaku / hankaku)', 'Full-width and half-width characters; forms should accept both for digits'],
        ['JIS X 8341-3:2016', 'The Japanese standard for web content accessibility, aligned with WCAG 2.0']],
      pitfalls: ['Fixed-width buttons and tabs that break when the language changes.',
        'Rejecting full-width digits in phone or postal code fields.',
        'Using only a Latin web font, so Japanese text falls back to a random system font.'],
      uses: ['Booking, banking and government forms used by Japanese customers.',
        'Products that ship the same UI in English and Japanese.'],
      interview: [{ q: 'What changes when you design a form for Japan?', a: 'Family name first with separate 姓 and 名 fields, often a furigana reading, a postal code that fills the address, address order from large to small, and input that accepts full-width as well as half-width characters.' },
        { q: 'Why do Japanese pages often use a larger line height?', a: 'Kanji are dense and evenly sized, so lines of body text blur together at English-style line heights. Around 1.7–1.8 gives the eye room to follow each line.' }]
    }
  });
})();
