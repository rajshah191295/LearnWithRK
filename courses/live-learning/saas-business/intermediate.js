/* SaaS Business track — Intermediate (level 'mid'): revenue retention, unit economics, growth motions and
 * customer success, billing systems and revenue recognition (with the sample architecture diagram).
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by a fixed KEY.
 * Every number on stage is computed from the fixed data at the top of each lesson, with a check that throws
 * if it drifts. Every step paints its full end state (paintAt(a, n)), so a deep link lands on the same picture.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with tsaasbusine- (shared styles in core.css, own styles in intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (N) { return N.map(function (r) { return r[1]; }).join('\n'); };
  var finder = function (N, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < N.length; j++) if (N[j][0] === arguments[k]) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var cm = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yk = function (k) { return '¥' + cm(k) + 'k'; };
  var stager = function (pre, MAP, WIRES, extra) {
    return function (a, n) {
      var on = [], off = [];
      Object.keys(MAP).forEach(function (k) {
        var r = MAP[k], lo = typeof r === 'number' ? r : r[0], hi = typeof r === 'number' ? 99 : r[1];
        (n >= lo && n <= hi ? on : off).push(pre + k);
      });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
      Object.keys(WIRES || {}).forEach(function (k) {
        var r = WIRES[k], lo = typeof r === 'number' ? r : r[0], hi = typeof r === 'number' ? 99 : r[1];
        if (n >= lo && n <= hi) a.add(pre + k, 'drawn'); else a.rm(pre + k, 'drawn');
      });
      if (extra) extra(a, n);
    };
  };
  var step = function (line, say, paint, n, fx, wait) {
    return { line: line, say: say, run: function (a) { paint(a, n); if (fx) fx(a); }, wait: wait || 3600 };
  };
  var bar = function (id, cls, x, w, lo, hi, scale, label, base) {
    return '<div class="tsaasbusine-bar ' + cls + '" id="' + id + '" style="left:' + x + 'px;width:' + w + 'px;bottom:' + ((base || 0) + lo * scale).toFixed(1) +
      'px;height:' + ((hi - lo) * scale).toFixed(1) + 'px">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  };

  var S = [];

  /* ======================= 4. Gross vs Net Revenue Retention ======================= */
  (function () {
    var P = 'tsaasbusine-m-rr-';
    var N = [
      ['t', '# Gross vs Net Revenue Retention'],
      ['t1', 'Take the customers paying a year ago.'],
      ['t2', 'How much of their MRR is still here?'],
      ['', ''],
      ['c', '# The cohort'],
      ['c1', '- Only customers active at the start'],
      ['c2', '- New customers are left out'],
      ['', ''],
      ['g', '# GRR: losses only'],
      ['g1', '- (start − contraction − churn) ÷ start'],
      ['g2', '- Can never be above 100%'],
      ['', ''],
      ['n', '# NRR: losses and expansion'],
      ['n1', '- (start + expansion − contraction'],
      ['n2', '  − churn) ÷ start'],
      ['n3', '- Above 100%: grows with no new sales'],
      ['', ''],
      ['s', '# Split by segment'],
      ['s1', '- A blended number hides problems'],
      ['s2', '- Report GRR and NRR together']
    ];
    var at = finder(N, 'revenue-retention');
    /* cohort of 1 Jan 2026, ¥k: segment, start MRR, expansion, contraction, churn over 12 months */
    var SEG = [['SMB', 1600, 80, 60, 260], ['Enterprise', 2400, 640, 100, 100]];
    var sum = function (i) { return SEG.reduce(function (s, r) { return s + r[i]; }, 0); };
    var START = sum(1), EXP = sum(2), CON = sum(3), CHURN = sum(4), NEWC = 1900;
    var grr = function (s, c, h) { return Math.round((s - c - h) / s * 100); };
    var nrr = function (s, e, c, h) { return Math.round((s + e - c - h) / s * 100); };
    var KEPT = START - CON - CHURN, NET = KEPT + EXP;
    var GRR = grr(START, CON, CHURN), NRR = nrr(START, EXP, CON, CHURN);
    var SG = SEG.map(function (r) { return [grr(r[1], r[3], r[4]), nrr(r[1], r[2], r[3], r[4])]; });
    if (START !== 4000 || EXP !== 720 || CON !== 160 || CHURN !== 360 || KEPT !== 3480 || NET !== 4200 || GRR !== 87 || NRR !== 105 ||
        SG.join(' ') !== '80,85 92,118') throw new Error('revenue-retention: data drifted');
    var SC = 190 / 4200, B0 = 26;
    var chart = '<div class="hd">' + 'Cohort of 1 Jan 2026 · MRR (¥k)' + '</div><div class="tsaasbusine-chart" style="height:250px">' +
      bar(P + 'b0', 'gray', 22, 70, 0, START, SC, yk(START), B0) +
      bar(P + 'b1', 'amber', 122, 70, 0, KEPT, SC, yk(KEPT), B0) +
      bar(P + 'b1x', 'red tsaasbusine-lost', 122, 70, KEPT, START, SC, '−' + yk(CON + CHURN), B0) +
      bar(P + 'b2', 'amber', 222, 70, 0, KEPT, SC, '', B0) +
      bar(P + 'b2x', 'green', 222, 70, KEPT, NET, SC, yk(NET), B0) +
      bar(P + 'b3', 'gray tsaasbusine-ghost', 322, 70, 0, NEWC, SC, '+' + yk(NEWC), B0) +
      '<div class="tsaasbusine-xl" id="' + P + 'x0" style="left:2px;width:110px">' + 'Start' + '</div>' +
      '<div class="tsaasbusine-xl" id="' + P + 'x1" style="left:102px;width:110px">' + 'After losses' + '</div>' +
      '<div class="tsaasbusine-xl" id="' + P + 'x2" style="left:202px;width:110px">' + 'Plus expansion' + '</div>' +
      '<div class="tsaasbusine-xl" id="' + P + 'x3" style="left:302px;width:110px">' + 'New customers' + '</div>' +
      '<div class="tsaasbusine-out" id="' + P + 'out" style="left:316px;bottom:' + (B0 + NEWC * SC + 22).toFixed(0) + 'px">' + 'not counted' + '</div>' +
      '</div>';
    var paintAt = stager(P, {
      chart: 0, b0: 0, x0: 0, b3: 1, x3: 1, out: 1, b1: 2, b1x: 2, x1: 2, b2: 3, b2x: 3, x2: 3,
      kpi: 2, kg: 2, kn: 3, grow: [4, 4],
      seg: 5, s0: 5, s1: 6, s2: 7, act: 8, moral: 9
    }, null, function (a, n) {
      if (n >= 7) a.add(P + 's2', 'tsaasbusine-tot'); else a.rm(P + 's2', 'tsaasbusine-tot');
    });
    var segRow = function (id, name, s, g, r, t) {
      return '<div class="tsaasbusine-sr ' + (t || '') + '" id="' + id + '"><i>' + name + '</i><span>' + yk(s) + '</span><b>' + g + '%</b><b>' + r + '%</b></div>';
    };
    S.push({
      level: 'mid', id: 'revenue-retention', title: 'Gross vs Net Revenue Retention', pillar: 'Retention', file: 'revenue-retention.md',
      tag: '<b>GRR</b> shows how much revenue you keep; <b>NRR</b> adds the expansion. Together they show whether customers stay and grow.',
      code: notes(N),
      html:
        I(P + 'chart', 20, 16, chart, { w: 440, h: 300, cls: 'card gray hidden' }) +
        I(P + 'kpi', 480, 16, '<div class="tsaasbusine-kp" id="' + P + 'kg"><i>GRR</i><b class="tsaasbusine-big">' + GRR + '%</b><span>' + 'losses only' + '</span></div>' +
          '<div class="tsaasbusine-kp" id="' + P + 'kn"><i>NRR</i><b class="tsaasbusine-big">' + NRR + '%</b><span>' + 'with expansion' + '</span></div>',
          { w: 300, cls: 'card purple tsaasbusine-kps hidden' }) +
        I(P + 'grow', 480, 140, f('With zero new sales, this cohort still grows {g}% a year.', { g: NRR - 100 }), { w: 300, cls: 'card green tsaasbusine-txt hidden' }) +
        I(P + 'seg', 480, 140, '<div class="tsaasbusine-sr tsaasbusine-srh"><i>' + 'Segment' + '</i><span>' + 'Start' + '</span><b>GRR</b><b>NRR</b></div>' +
          SEG.map(function (r, k) { return segRow(P + 's' + k, r[0], r[1], SG[k][0], SG[k][1]); }).join('') +
          segRow(P + 's2', 'Total', START, GRR, NRR),
          { w: 300, cls: 'card blue hidden' }) +
        I(P + 'act', 20, 330, '<b>SMB</b>: ' + 'fix onboarding to cut churn' + ' · <b>Enterprise</b>: ' + 'protect expansion and renewals', { w: 760, cls: 'card amber tsaasbusine-txt hidden' }) +
        moral(P + 'moral', 'Report GRR and NRR together, by segment'),
      steps: [
        step(at('c', 'c1'), f('Take every customer paying on <b>1 Jan 2026</b>: the cohort. Together they paid {v} a month.', { v: yk(START) }), paintAt, 0),
        step(at('c2'), f('Customers won during the year bring {v}, but they are <b>not counted</b>: retention looks only at the starting cohort.', { v: yk(NEWC) }), paintAt, 1),
        step(at('g', 'g1', 'g2'), f('Twelve months later, churn ({h}) and contraction ({c}) leave {k}. <b>GRR</b> = {k} ÷ {s} = <b>{g}%</b>.', { h: yk(CHURN), c: yk(CON), k: cm(KEPT), s: cm(START), g: GRR }), paintAt, 2),
        step(at('n', 'n1', 'n2'), f('Add expansion of {e} from the same customers: {v}. <b>NRR</b> = {n} ÷ {s} = <b>{r}%</b>.', { e: yk(EXP), v: yk(NET), n: cm(NET), s: cm(START), r: NRR }), paintAt, 3),
        step(at('n3'), f('NRR above 100% means the base <b>grows by itself</b>: +{g}% a year even if sales stopped.', { g: NRR - 100 }), paintAt, 4),
        step(at('s', 's1'), f('Now split the cohort. <b>SMB</b>: GRR {g}%, NRR {r}%. Small customers churn, and expansion is too small to cover it.', { g: SG[0][0], r: SG[0][1] }), paintAt, 5),
        step(at('s1'), f('<b>Enterprise</b>: GRR {g}%, NRR {r}%. Big customers rarely leave and keep adding seats.', { g: SG[1][0], r: SG[1][1] }), paintAt, 6),
        step(at('s2'), f('The blended {r}% hides two different businesses. That is why you report <b>both numbers, by segment</b>.', { r: NRR }), paintAt, 7, function (a) { a.flash(P + 's2'); }),
        step(at('s2'), 'Each segment gets its own fix: <b>onboarding</b> for SMB churn, <b>account growth</b> for Enterprise.', paintAt, 8),
        step(at('t', 't1', 't2'), 'Report <b>GRR and NRR together</b>, by segment.', paintAt, 9)
      ]
    });
  })();

  /* ======================= 5. CAC, Payback and LTV:CAC ======================= */
  (function () {
    var P = 'tsaasbusine-m-ue-';
    var N = [
      ['t', '# Unit Economics'],
      ['t1', 'Is one new customer worth what'],
      ['t2', 'it costs to win them?'],
      ['', ''],
      ['c', '# CAC'],
      ['c1', '- Sales + marketing spend ÷ new customers'],
      ['', ''],
      ['p', '# CAC payback'],
      ['p1', '- Gross profit per month ='],
      ['p2', '  MRR × gross margin'],
      ['p3', '- Payback = CAC ÷ gross profit per month'],
      ['', ''],
      ['l', '# LTV'],
      ['l1', '- Average life = 1 ÷ monthly churn'],
      ['l2', '- LTV = gross profit per month × life'],
      ['', ''],
      ['r', '# LTV:CAC'],
      ['r1', '- LTV ÷ CAC; 3 or more is a common target'],
      ['r2', '- Churn moves LTV fast; payback does not'],
      ['r3', '  show it']
    ];
    var at = finder(N, 'unit-economics');
    var SPEND = 18000, NEWC = 40, ARPA = 60, GM = 75, CHURN = 2, CHURN2 = 4;   /* ¥k, %, %/month */
    var CAC = SPEND / NEWC, GP = ARPA * GM / 100, PAYBACK = CAC / GP;
    var LIFE = 100 / CHURN, LTV = GP * LIFE, RATIO = (LTV / CAC).toFixed(1);
    var LIFE2 = 100 / CHURN2, LTV2 = GP * LIFE2, RATIO2 = (LTV2 / CAC).toFixed(1);
    if (CAC !== 450 || GP !== 45 || PAYBACK !== 10 || LIFE !== 50 || LTV !== 2250 || RATIO !== '5.0' || LIFE2 !== 25 || LTV2 !== 1125 || RATIO2 !== '2.5') {
      throw new Error('unit-economics: data drifted');
    }
    var MONTHS = 12, SC = 200 / LTV, B0 = 24;
    var dots = ''; for (var d = 0; d < NEWC; d++) dots += '<i></i>';
    var cells = ''; for (var m = 0; m < MONTHS; m++) cells += '<div class="tsaasbusine-cell" id="' + P + 'm' + m + '"><span>' + (m + 1) + '</span></div>';
    var paintAt = stager(P, {
      spend: 0, dots: 1, cac: 1, cust: 2, pay: 3, pmark: 3, ltv: 4, life: 4, lb0: 5, lb1: 5, lx0: 5, lx1: 5, ratio: 6, lb2: 7, lx2: 7, ratio2: 7, moral: 8
    }, null, function (a, n) {
      for (var k = 0; k < MONTHS; k++) {
        var paid = GP * (k + 1) <= CAC;
        if (n >= 3 && paid) a.add(P + 'm' + k, 'tsaasbusine-fill'); else a.rm(P + 'm' + k, 'tsaasbusine-fill');
      }
      a.text(P + 'life', n >= 7 ? f('Churn {c}%/month → life {l} months', { c: CHURN2, l: LIFE2 }) : f('Churn {c}%/month → life {l} months', { c: CHURN, l: LIFE }));
      tone(a, P + 'life', n >= 7 ? 'red' : 'gray');
    });
    S.push({
      level: 'mid', id: 'unit-economics', title: 'CAC, Payback and LTV:CAC', pillar: 'Unit economics', file: 'unit-economics.md',
      tag: '<b>CAC payback</b> says how fast a new customer pays back the cost of winning them; <b>LTV:CAC</b> says whether they were worth it.',
      code: notes(N),
      html:
        I(P + 'spend', 20, 16, '<div class="hd">' + 'Sales & marketing · Q3' + '</div><b class="tsaasbusine-big">' + yk(SPEND) + '</b>' +
          '<div class="tsaasbusine-dots" id="' + P + 'dots">' + dots + '</div>' +
          '<div class="tsaasbusine-row tsaasbusine-tot" id="' + P + 'cac"><i>CAC</i><b>' + yk(CAC) + '</b></div>', { w: 230, cls: 'card amber hidden' }) +
        I(P + 'cust', 270, 16, '<div class="hd">' + 'One new customer' + '</div>' +
          '<div class="tsaasbusine-row"><i>MRR</i><b>' + yk(ARPA) + '</b></div>' +
          '<div class="tsaasbusine-row"><i>' + 'Gross margin' + '</i><b>' + GM + '%</b></div>' +
          '<div class="tsaasbusine-row tsaasbusine-tot"><i>' + 'Gross profit / month' + '</i><b>' + yk(GP) + '</b></div>', { w: 250, cls: 'card blue hidden' }) +
        I(P + 'pay', 20, 236, '<div class="hd">' + 'CAC payback: months to earn back CAC' + '</div><div class="tsaasbusine-cells">' + cells + '</div>' +
          '<div class="tsaasbusine-sub" id="' + P + 'pmark">' + f('Month {m}: {g} × {m} = {c} recovered', { m: PAYBACK, g: yk(GP), c: yk(CAC) }) + '</div>', { w: 500, cls: 'card green hidden' }) +
        I(P + 'ltv', 540, 16, '<div class="hd">' + 'LTV vs CAC' + '</div>' +
          '<div class="tsaasbusine-chip-l gray" id="' + P + 'life"></div>' +
          '<div class="tsaasbusine-chart" style="height:236px">' +
          bar(P + 'lb0', 'amber', 14, 56, 0, CAC, SC, yk(CAC), B0) +
          bar(P + 'lb1', 'green', 86, 56, 0, LTV, SC, yk(LTV), B0) +
          bar(P + 'lb2', 'red', 158, 56, 0, LTV2, SC, yk(LTV2), B0) +
          '<div class="tsaasbusine-xl" id="' + P + 'lx0" style="left:4px;width:76px">CAC</div>' +
          '<div class="tsaasbusine-xl" id="' + P + 'lx1" style="left:76px;width:76px">LTV</div>' +
          '<div class="tsaasbusine-xl" id="' + P + 'lx2" style="left:148px;width:76px">' + f('LTV at {c}%', { c: CHURN2 }) + '</div></div>' +
          '<div class="tsaasbusine-row tsaasbusine-tot" id="' + P + 'ratio"><i>LTV:CAC</i><b>' + RATIO + '</b></div>' +
          '<div class="tsaasbusine-row tsaasbusine-tot red" id="' + P + 'ratio2"><i>' + f('LTV:CAC at {c}% churn', { c: CHURN2 }) + '</i><b>' + RATIO2 + '</b></div>',
          { w: 240, cls: 'card purple hidden' }) +
        moral(P + 'moral', 'Payback is the speed; LTV:CAC is whether growth is worth it'),
      steps: [
        step(at('t', 't1', 't2'), f('In Q3, Tsubame Works spends <b>{s}</b> on sales and marketing: ads, events and the sales team’s pay.', { s: yk(SPEND) }), paintAt, 0),
        step(at('c', 'c1'), f('It wins <b>{n} new customers</b>. CAC = {s} ÷ {n} = <b>{c}</b> per customer.', { n: NEWC, s: cm(SPEND), c: yk(CAC) }), paintAt, 1),
        step(at('p', 'p1', 'p2'), f('Each pays {a} MRR at a {g}% gross margin, so it earns <b>{p} of gross profit</b> a month.', { a: yk(ARPA), g: GM, p: yk(GP) }), paintAt, 2),
        step(at('p3'), f('<b>CAC payback</b> = {c} ÷ {p} = <b>{m} months</b>. Many SMB SaaS firms aim for 12 months or less.', { c: cm(CAC), p: GP, m: PAYBACK }), paintAt, 3),
        step(at('l', 'l1'), f('With {c}% monthly revenue churn, an average customer stays 1 ÷ 0.0{c} = <b>{l} months</b>.', { c: CHURN, l: LIFE }), paintAt, 4),
        step(at('l2'), f('<b>LTV</b> = {p} × {l} = <b>{v}</b> of gross profit over the customer’s life.', { p: yk(GP), l: LIFE, v: yk(LTV) }), paintAt, 5),
        step(at('r', 'r1'), f('<b>LTV:CAC</b> = {v} ÷ {c} = <b>{r}</b>. Above the common target of 3: each yen of CAC returns five.', { v: cm(LTV), c: cm(CAC), r: RATIO }), paintAt, 6),
        step(at('r2', 'r3'), f('If churn doubles to {c}%, LTV halves to {v} and the ratio falls to <b>{r}</b>. Payback still says {m} months.', { c: CHURN2, v: yk(LTV2), r: RATIO2, m: PAYBACK }), paintAt, 7, function (a) { a.flash(P + 'ratio2'); }),
        step(at('t1', 't2'), 'Payback is the <b>speed</b>; LTV:CAC is whether growth is <b>worth it</b>.', paintAt, 8)
      ]
    });
  })();

  /* ======================= 6. Product-Led vs Sales-Led Growth ======================= */
  (function () {
    var P = 'tsaasbusine-m-gm-';
    var N = [
      ['t', '# Growth Motions'],
      ['t1', 'How new customers find, try and buy'],
      ['', ''],
      ['p', '# Product-led (PLG)'],
      ['p1', '- Sign up, try, pay by card: no sales call'],
      ['p2', '- Many small deals; activation is key'],
      ['', ''],
      ['s', '# Sales-led (SLG)'],
      ['s1', '- Leads, demos, proposals, contracts'],
      ['s2', '- Few big deals; long cycle'],
      ['', ''],
      ['h', '# Hybrid'],
      ['h1', '- Product-qualified leads (PQLs):'],
      ['h2', '  busy free workspaces go to sales'],
      ['', ''],
      ['c', '# Customer success'],
      ['c1', '- Onboard → adopt → check health'],
      ['c2', '  → renew and expand'],
      ['c3', '- Owns time to value and NRR']
    ];
    var at = finder(N, 'growth-motions');
    var PLG = [['Signups', 4000], ['Activated', 1200], ['Paid', 120]], ARPA_P = 15, CYC_P = 14;
    var SLG = [['Leads', 300], ['Demos', 60], ['Won', 12]], ARPA_S = 400, CYC_S = 120;
    var PQL = 40, PQL_WON = 10, TTV = 7;
    var MRR_P = PLG[2][1] * ARPA_P, MRR_S = SLG[2][1] * ARPA_S;
    var pct = function (F, k) { return Math.round(F[k][1] / F[k - 1][1] * 100); };
    if (MRR_P !== 1800 || MRR_S !== 4800 || pct(PLG, 1) !== 30 || pct(PLG, 2) !== 10 || pct(SLG, 1) !== 20 || pct(SLG, 2) !== 20 || PQL_WON * 100 / PQL !== 25) {
      throw new Error('growth-motions: data drifted');
    }
    var funnel = function (F, pre, tn) {
      return F.map(function (r, k) {
        var w = Math.max(4, Math.round(Math.sqrt(r[1] / F[0][1]) * 100));
        return '<div class="tsaasbusine-hr" id="' + pre + k + '"><i>' + r[0] + '</i><div class="tsaasbusine-ht"><b class="' + tn + '" style="width:' + w + '%"></b></div><span>' + cm(r[1]) +
          (k ? ' <em>' + pct(F, k) + '%</em>' : '') + '</span></div>';
      }).join('');
    };
    var CS = ['Onboard', 'Adopt', 'Health check', 'Renew & expand'];
    var paintAt = stager(P, {
      plg: 0, slg: 0, pf0: 1, pf1: 1, pf2: 1, pr: 2, sf0: 3, sf1: 3, sf2: 3, sr: 4, pql: 5,
      cs: 6, c0: 6, c1: 6, c2: 6, c3: 6, ttv: 7, fit: 8, moral: 9
    }, { wq: 5, wc0: 6, wc1: 6, wc2: 6, wc3: 6 });
    S.push({
      level: 'mid', id: 'growth-motions', title: 'Product-Led vs Sales-Led Growth', pillar: 'Go-to-market', file: 'growth-motions.md',
      tag: '<b>Product-led</b> growth lets users try and buy alone; <b>sales-led</b> growth runs each deal with people. <b>Customer success</b> keeps both kinds of customer.',
      code: notes(N),
      html:
        svg(
          wire(P + 'wq', 'M392 120 L412 120') +
          wire(P + 'wc0', 'M206 318 L238 318') + wire(P + 'wc1', 'M398 318 L430 318') + wire(P + 'wc2', 'M590 318 L622 318') +
          wire(P + 'wc3', 'M700 344 C700 376 120 376 120 344')
        ) +
        I(P + 'plg', 20, 16, '<div class="hd">' + 'Product-led · per month' + '</div>' + funnel(PLG, P + 'pf', 'green') +
          '<div class="tsaasbusine-row tsaasbusine-tot" id="' + P + 'pr"><i>' + f('{n} × {a}', { n: PLG[2][1], a: yk(ARPA_P) }) + '</i><span>' + f('{d}-day cycle', { d: CYC_P }) + '</span><b>' + yk(MRR_P) + '</b></div>',
          { w: 370, cls: 'card green hidden' }) +
        I(P + 'slg', 410, 16, '<div class="hd">' + 'Sales-led · per month' + '</div>' + funnel(SLG, P + 'sf', 'blue') +
          '<div class="tsaasbusine-row tsaasbusine-tot" id="' + P + 'sr"><i>' + f('{n} × {a}', { n: SLG[2][1], a: yk(ARPA_S) }) + '</i><span>' + f('{d}-day cycle', { d: CYC_S }) + '</span><b>' + yk(MRR_S) + '</b></div>',
          { w: 370, cls: 'card blue hidden' }) +
        I(P + 'pql', 250, 186, f('{q} PQLs: free workspaces with 20+ active users → sales → {w} won', { q: PQL, w: PQL_WON }), { w: 300, cls: 'card purple tsaasbusine-txt tsaasbusine-c hidden' }) +
        I(P + 'cs', 20, 260, '<div class="hd">' + 'Customer success: after the sale' + '</div>', { w: 760, h: 120, cls: 'card amber hidden' }) +
        CS.map(function (c, k) { return I(P + 'c' + k, 46 + k * 192, 296, c, { w: 160, cls: 'card gray tsaasbusine-step hidden' }); }).join('') +
        I(P + 'ttv', 520, 262, f('Goal: first job scheduled within {d} days', { d: TTV }), { w: 250, cls: 'tsaasbusine-note hidden' }) +
        I(P + 'fit', 250, 186, 'Low price, simple product → PLG. Big deal, many people decide → SLG. Most firms mix both.', { w: 300, cls: 'card gray tsaasbusine-txt tsaasbusine-c hidden' }) +
        moral(P + 'moral', 'Match the motion to the deal size, then keep every customer you win'),
      steps: [
        step(at('t', 't1'), 'Two ways to win customers: <b>product-led</b> (users try and buy alone) and <b>sales-led</b> (a sales team runs each deal).', paintAt, 0),
        step(at('p', 'p1'), f('Product-led: {a} signups, {b}% reach the first real result (<b>activated</b>), {c}% of those pay.', { a: cm(PLG[0][1]), b: pct(PLG, 1), c: pct(PLG, 2) }), paintAt, 1),
        step(at('p2'), f('{n} customers × {a} = <b>{m}</b> new MRR in a {d}-day cycle, with almost no sales cost.', { n: PLG[2][1], a: yk(ARPA_P), m: yk(MRR_P), d: CYC_P }), paintAt, 2),
        step(at('s', 's1'), f('Sales-led: {a} leads, {b} demos, {c} deals won. People qualify, demo, propose and negotiate.', { a: SLG[0][1], b: SLG[1][1], c: SLG[2][1] }), paintAt, 3),
        step(at('s2'), f('{n} deals × {a} = <b>{m}</b> new MRR, but each takes about {d} days and a security review.', { n: SLG[2][1], a: yk(ARPA_S), m: yk(MRR_S), d: CYC_S }), paintAt, 4),
        step(at('h', 'h1', 'h2'), f('<b>Hybrid</b>: {q} free workspaces with 20+ active users are flagged as <b>PQLs</b>; sales calls them and wins {w}.', { q: PQL, w: PQL_WON }), paintAt, 5),
        step(at('c', 'c1', 'c2'), 'After the sale, <b>customer success</b> runs a loop: onboard, drive adoption, check health, then renew and expand.', paintAt, 6),
        step(at('c3'), f('CS owns <b>time to value</b> (here: first job within {d} days) and the renewals that make up NRR.', { d: TTV }), paintAt, 7),
        step(at('p2', 's2'), 'Low price and a simple product suit <b>PLG</b>; big deals with many decision makers need <b>SLG</b>. Most firms mix both.', paintAt, 8),
        step(at('t1'), 'Match the motion to the deal size, then <b>keep every customer</b> you win.', paintAt, 9)
      ]
    });
  })();

  /* ======================= 7. Billing Systems and Revenue Recognition ======================= */
  (function () {
    var P = 'tsaasbusine-m-br-';
    var N = [
      ['t', '# Billing and Revenue Recognition'],
      ['', ''],
      ['a', '# The billing stack'],
      ['a1', '- CRM: the deal, quote and contract'],
      ['a2', '- Usage metering: counts units used'],
      ['a3', '- Billing: plans, invoices, proration'],
      ['a4', '- Payments: card, bank transfer, dunning'],
      ['a5', '- Accounting (ERP): ledger, deferred revenue'],
      ['a6', '- Warehouse / BI: MRR bridge, cohorts'],
      ['', ''],
      ['r', '# Revenue recognition'],
      ['r1', '- Cash can arrive up front'],
      ['r2', '- Revenue is earned as the service runs'],
      ['r3', '- Not yet earned = deferred revenue'],
      ['', ''],
      ['b', '# Three different numbers'],
      ['b1', '- Bookings: contract value signed'],
      ['b2', '- Billings: amount invoiced'],
      ['b3', '- Revenue: amount earned so far'],
      ['', ''],
      ['s', '# Standards'],
      ['s1', '- IFRS 15, US ASC 606; Japan’s revenue'],
      ['s2', '  recognition standard (since 2021)']
    ];
    var at = finder(N, 'billing-revrec');
    var DEAL = 1200, MONTHS = 12, DONE = 3;   /* ¥k, months in contract, months delivered by end of June */
    var PER = DEAL / MONTHS, REC = PER * DONE, DEF = DEAL - REC;
    var MON = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    if (PER !== 100 || REC !== 300 || DEF !== 900 || MON.length !== MONTHS) throw new Error('billing-revrec: data drifted');
    var box = function (k, x, y, w, h, sub, tn) {
      return I(P + k, x, y, '<div class="hd">' + h + '</div><div class="tsaasbusine-sub">' + sub + '</div>', { w: w, cls: 'card ' + tn + ' hidden' });
    };
    var cols = MON.map(function (m, k) {
      return '<div class="tsaasbusine-mc" id="' + P + 'm' + k + '"><b></b><span>' + m + '</span></div>';
    }).join('');
    var paintAt = stager(P, {
      crm: [0, 2], bill: [0, 2], prod: [1, 2], meter: [1, 2], pay: [2, 2], erp: [2, 2], bi: [2, 2],
      deal: 3, mon: 4, sums: 5, bbr: 6, std: 7, moral: 8
    }, { w0: [0, 2], w1: [1, 2], w2: [1, 2], w3: [2, 2], w4: [2, 2], w5: [2, 2] }, function (a, n) {
      for (var k = 0; k < MONTHS; k++) {
        if (n >= 5 && k < DONE) a.add(P + 'm' + k, 'tsaasbusine-fill'); else a.rm(P + 'm' + k, 'tsaasbusine-fill');
      }
    });
    S.push({
      level: 'mid', id: 'billing-revrec', title: 'Billing Systems and Revenue Recognition', pillar: 'Systems', file: 'billing-revrec.md',
      tag: 'A deal flows from the <b>CRM</b> through <b>billing</b> to <b>accounting</b>. Cash may come up front, but <b>revenue</b> is earned month by month.',
      code: notes(N),
      html:
        svg(
          wire(P + 'w0', 'M220 82 L298 98') + wire(P + 'w1', 'M220 262 L298 262') + wire(P + 'w2', 'M400 236 L400 150') +
          wire(P + 'w3', 'M502 92 L578 62') + wire(P + 'w4', 'M502 112 L578 162') + wire(P + 'w5', 'M502 130 L578 262')
        ) +
        box('crm', 30, 40, 190, 'CRM', 'deal, quote, contract', 'blue') +
        box('prod', 30, 222, 190, 'Product', 'usage events: jobs, seats', 'gray') +
        box('meter', 300, 236, 200, 'Usage metering', 'counts units per customer', 'purple') +
        box('bill', 300, 60, 200, 'Subscription billing', 'plans, prices, invoices, renewals', 'amber') +
        box('pay', 580, 22, 196, 'Payments', 'card, bank transfer, dunning', 'green') +
        box('erp', 580, 130, 196, 'Accounting / ERP', 'ledger, deferred revenue', 'green') +
        box('bi', 580, 238, 196, 'Warehouse & BI', 'MRR bridge, cohorts', 'green') +
        I(P + 'deal', 20, 16, '<div class="hd">' + 'Annual plan · Kita Logistics' + '</div>' +
          '<div class="tsaasbusine-row"><i>' + 'Contract' + '</i><b>' + 'Apr 2026 – Mar 2027' + '</b></div>' +
          '<div class="tsaasbusine-row"><i>' + 'Invoiced and paid 1 Apr' + '</i><b>' + yk(DEAL) + '</b></div>' +
          '<div class="tsaasbusine-row"><i>' + 'Earned per month' + '</i><b>' + yk(PER) + '</b></div>', { w: 260, cls: 'card amber hidden' }) +
        I(P + 'mon', 300, 16, '<div class="hd">' + 'Revenue by month (¥k)' + '</div><div class="tsaasbusine-mcs">' + cols + '</div>' +
          '<div class="tsaasbusine-sub">' + 'green = recognised · outline = still deferred' + '</div>', { w: 480, cls: 'card gray hidden' }) +
        I(P + 'sums', 300, 196, '<div class="tsaasbusine-row tsaasbusine-tot green"><i>' + 'Recognised by 30 Jun' + '</i><b>' + yk(REC) + '</b></div>' +
          '<div class="tsaasbusine-row tsaasbusine-tot amber"><i>' + 'Deferred revenue (a liability)' + '</i><b>' + yk(DEF) + '</b></div>', { w: 480, cls: 'tsaasbusine-plain hidden' }) +
        I(P + 'bbr', 20, 290, '<div class="tsaasbusine-trio">' +
          '<div><i>' + 'Bookings' + '</i><b>' + yk(DEAL) + '</b><span>' + 'contract signed' + '</span></div>' +
          '<div><i>' + 'Billings' + '</i><b>' + yk(DEAL) + '</b><span>' + 'invoiced' + '</span></div>' +
          '<div><i>' + 'Revenue (Q1)' + '</i><b>' + yk(REC) + '</b><span>' + 'earned Apr–Jun' + '</span></div>' +
          '<div><i>MRR</i><b>' + yk(PER) + '</b><span>' + 'a management metric' + '</span></div></div>', { w: 760, cls: 'card blue hidden' }) +
        I(P + 'std', 20, 180, '<div class="hd">' + 'The rule' + '</div><div class="tsaasbusine-txt">' + 'Recognise revenue as the promised service is delivered (IFRS 15, ASC 606, Japan’s standard).' + '</div>', { w: 260, cls: 'card purple hidden' }) +
        moral(P + 'moral', 'Cash, bookings and revenue are different numbers: never mix them'),
      steps: [
        step(at('a', 'a1', 'a3'), 'A deal closes in the <b>CRM</b>. Its plan, price and dates flow into the <b>subscription billing</b> system.', paintAt, 0),
        step(at('a2'), 'For usage pricing, the product sends events to <b>usage metering</b>, which counts units per customer for each invoice.', paintAt, 1),
        step(at('a4', 'a5', 'a6'), 'Billing collects through <b>payments</b>, posts entries to <b>accounting</b>, and feeds <b>BI</b> for the MRR bridge.', paintAt, 2),
        step(at('r', 'r1'), f('Kita Logistics signs a yearly plan: <b>{v}</b> invoiced and paid on 1 April.', { v: yk(DEAL) }), paintAt, 3),
        step(at('r2', 'r3'), f('Cash arrived at once, but the service runs for {m} months. Until it is delivered, the money is <b>deferred revenue</b>.', { m: MONTHS }), paintAt, 4),
        step(at('r2'), f('Each month {p} becomes <b>revenue</b>. By 30 June: {r} recognised, {d} still deferred.', { p: yk(PER), r: yk(REC), d: yk(DEF) }), paintAt, 5),
        step(at('b', 'b1', 'b2', 'b3'), f('Three numbers from one deal: <b>bookings</b> {v}, <b>billings</b> {v}, <b>revenue</b> so far {r}. MRR is {p}.', { v: yk(DEAL), r: yk(REC), p: yk(PER) }), paintAt, 6),
        step(at('s', 's1', 's2'), 'The accounting rule: recognise revenue <b>as the service is delivered</b>. IFRS 15, ASC 606 and Japan’s standard agree on this.', paintAt, 7),
        step(at('b'), 'Cash, bookings and revenue are <b>different numbers</b>: never mix them.', paintAt, 8)
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'revenue-retention': {
      facts: [
        ['Cohort', 'The customers active at a start date, followed over time'],
        ['GRR', 'Gross revenue retention: (start − contraction − churn) ÷ start; at most 100%'],
        ['NRR / NDR', 'Net revenue (dollar) retention: GRR plus expansion; can exceed 100%'],
        ['Logo retention', 'Share of customers (not revenue) still active'],
        ['Rules of thumb', 'GRR around 90%+ is often seen as strong for mid-market and enterprise; NRR above 100% means the base grows by itself'],
        ['Trailing 12 months', 'Common window: compare the cohort now with 12 months ago']
      ],
      pitfalls: [
        'Including new customers in the end MRR, which makes retention look far better than it is.',
        'Reporting only NRR: big expansion from a few accounts can hide heavy churn elsewhere.',
        'Comparing your SMB NRR with an enterprise company’s benchmark.',
        'Measuring over one month and multiplying by 12, which magnifies noise.'
      ],
      uses: [
        'Board decks show GRR and NRR by segment every quarter.',
        'Investors use NRR to judge how much growth comes “for free” from the base.',
        'Customer success teams set targets on GRR (keep) and expansion (grow) separately.'
      ],
      interview: [
        { q: 'Start ¥4,000k, expansion ¥720k, contraction ¥160k, churn ¥360k. What are GRR and NRR?', a: 'GRR = (4,000 − 160 − 360) ÷ 4,000 = 87%. NRR = (4,000 + 720 − 160 − 360) ÷ 4,000 = 105%.' },
        { q: 'Why can NRR be above 100% while GRR cannot?', a: 'GRR counts only losses, so it can at best keep everything (100%). NRR also adds expansion from the same customers, which can outgrow the losses.' }
      ]
    },
    'unit-economics': {
      facts: [
        ['CAC', 'Customer acquisition cost: sales and marketing spend ÷ new customers in the period'],
        ['Blended vs paid CAC', 'Blended counts all new customers; paid counts only those from paid channels'],
        ['CAC payback', 'CAC ÷ (new MRR per customer × gross margin), in months'],
        ['LTV', 'Lifetime value: gross profit per month ÷ monthly churn rate (simple form)'],
        ['LTV:CAC', 'LTV ÷ CAC; 3 or more is a common target'],
        ['Magic number', 'Net new ARR in a quarter ÷ S&M spend the quarter before; another efficiency view']
      ],
      pitfalls: [
        'Using revenue instead of gross profit in payback and LTV, which overstates both.',
        'Leaving sales salaries out of CAC and counting only ad spend.',
        'Trusting an LTV built on a churn rate measured over just a few months.',
        'Blending enterprise and SMB customers into one CAC, which hides a channel that loses money.'
      ],
      uses: [
        'Finance decides how much more to spend on a channel from its payback.',
        'Investors ask for CAC payback by segment in due diligence.',
        'A team compares LTV:CAC by plan to decide which segment to target next year.'
      ],
      interview: [
        { q: 'Spend ¥18,000k, 40 new customers, ¥60k MRR each, 75% margin. What is CAC payback?', a: 'CAC = ¥450k; gross profit per month = 60 × 0.75 = ¥45k; payback = 450 ÷ 45 = 10 months.' },
        { q: 'Why is a simple LTV formula risky?', a: 'It assumes churn stays constant and ignores expansion and discounting. Small changes in churn swing LTV a lot, so use cohort data and check payback too.' }
      ]
    },
    'growth-motions': {
      facts: [
        ['PLG', 'Product-led growth: users sign up, get value and pay with little or no sales help'],
        ['SLG', 'Sales-led growth: sales reps run discovery, demos, proposals and contracts'],
        ['Activation', 'The moment a new user reaches the first real result (the “aha” moment)'],
        ['PQL', 'Product-qualified lead: a free or trial account whose usage shows buying intent'],
        ['Customer success (CS)', 'The team that drives adoption, health, renewals and expansion after the sale'],
        ['Time to value', 'Time from signing up or signing the contract to the first real result']
      ],
      pitfalls: [
        'Adding a sales team to a cheap product: the cost per deal eats the margin.',
        'Expecting enterprise buyers to self-serve when they need security reviews and contracts.',
        'Measuring signups instead of activation, so marketing buys low-quality traffic.',
        'Treating customer success as reactive support instead of planned adoption work.'
      ],
      uses: [
        'Collaboration and developer tools often start PLG and add sales for large accounts.',
        'Vertical SaaS for big companies usually starts sales-led with a pilot.',
        'CS teams run onboarding plans, health scores and business reviews with key accounts.'
      ],
      interview: [
        { q: 'What is a PQL and why does it help?', a: 'A product-qualified lead is an account whose usage signals intent, such as many active users. Sales spends time only where the product already proves value.' },
        { q: 'How is customer success different from support?', a: 'Support fixes problems when customers ask. Customer success works ahead: onboarding, adoption goals, health checks and renewal planning.' }
      ]
    },
    'billing-revrec': {
      facts: [
        ['Subscription billing', 'System that holds plans, prices, subscriptions and creates invoices'],
        ['Proration', 'Charging part of a period when a customer upgrades or downgrades mid-cycle'],
        ['Dunning', 'Retrying failed payments and reminding customers before suspension'],
        ['Deferred revenue', 'Money billed or received for service not yet delivered; a liability'],
        ['Bookings / billings / revenue', 'Contract value signed / amount invoiced / amount earned'],
        ['Five-step model', 'Contract, obligations, price, allocation, recognise when delivered (IFRS 15 / ASC 606)']
      ],
      pitfalls: [
        'Reporting cash received as revenue in the month it arrives.',
        'Prices kept in two places (CRM and billing) that drift apart.',
        'Usage events lost or double-counted, so invoices are wrong and trust falls.',
        'Building billing in-house and underestimating tax, proration, credits and refunds.'
      ],
      uses: [
        'Finance closes the month with deferred revenue schedules from the billing system.',
        'RevOps builds the MRR bridge from billing data, not from CRM deal amounts.',
        'Auditors check that annual prepayments are recognised over the service period.'
      ],
      interview: [
        { q: 'A ¥1,200k annual plan is paid on 1 April. What is recognised by 30 June?', a: '¥100k a month for three months = ¥300k of revenue; ¥900k remains deferred revenue.' },
        { q: 'Why do bookings, billings and revenue differ?', a: 'Bookings count signed contracts, billings count invoices sent, and revenue counts service delivered. Timing differs for each, especially with annual or multi-year deals.' }
      ]
    }
  });
})();
