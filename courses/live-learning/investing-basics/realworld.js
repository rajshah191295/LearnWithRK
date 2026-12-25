/* Financial Investing Basics track: Real-world lessons (level 'pro'):
 * planning with the new NISA, the order of money decisions, spotting red flags in sales pitches.
 * Stage is 800 x 450 px; notes panel lines are found by fixed keys. Every step paints its full end state.
 * Every class and id starts with ivb- (CSS: core.css shared pieces).
 * People, companies, funds and figures are fictional examples. Rules as of 2026. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var T = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return '¥' + fmt(n); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* a lesson's stage: every item is toggled by paint(); every wire is drawn or undrawn by paint() */
  var stage = function (pre) {
    var keys = [], wk = [];
    var st = {
      id: function (k) { return k.split(' ').map(function (x) { return pre + x; }).join(' '); },
      I: function (k, x, y, html, o) {
        o = o || {}; keys.push(k);
        return I(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      W: function (k, d, cls, marker) { wk.push(k); return wire(pre + k, d, { cls: 'ivb-w ' + (cls || ''), marker: marker || 'none' }); },
      moral: function (text) { return st.I('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral ivb-moral' }); },
      paint: function (a, shown, drawn) {
        var on = shown ? shown.split(' ') : [];
        var off = keys.filter(function (k) { return on.indexOf(k) < 0; });
        if (off.length) a.hide(st.id(off.join(' ')));
        if (on.length) a.show(st.id(shown));
        var dw = drawn ? drawn.split(' ') : [];
        wk.forEach(function (k) { if (dw.indexOf(k) >= 0) a.add(pre + k, 'drawn'); else a.rm(pre + k, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(st.id(k), TONES); if (t) a.add(st.id(k), t); },
      text: function (a, k, html) { a.text(pre + k, html); },
      h: function (a, k, h, h2) { a.css(pre + k, '--h', Math.round(h) + 'px'); a.css(pre + k, '--h2', Math.round(h2 || 0) + 'px'); },
      w: function (a, k, w) { a.css(pre + k, '--w', Math.round(w) + 'px'); }
    };
    return st;
  };
  /* a vertical bar item: fill (+ optional second fill on top), value above, label below */
  var bar = function (st, k, x, y, w, h, tone, label) {
    return st.I(k, x, y, '<i class="ivb-f"></i><i class="ivb-f2"></i><b class="ivb-bv"></b><span class="ivb-bl">' + label + '</span>', { w: w, h: h, cls: 'ivb-bar ' + tone });
  };
  var hbar = function (st, k, x, y, w, h, tone) {
    return st.I(k, x, y, '<i class="ivb-hf"></i><b class="ivb-hv"></b>', { w: w, h: h, cls: 'ivb-hbar ' + tone });
  };
  var inner = function (a, id, sel, html) { var e = a.el(id); if (e) e.querySelector(sel).innerHTML = html; };
  var setBar = function (a, st, k, val, h, h2) { st.h(a, k, h, h2); inner(a, st.id(k), '.ivb-bv', val); };
  var setH = function (a, st, k, val, w) { st.w(a, k, w); inner(a, st.id(k), '.ivb-hv', val); };
  var near = function (x, y, tol) { return Math.abs(x - y) <= (tol || 0.5); };
  var path = function (pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '); };

  var S = [];

  /* ======================= 10. Planning with the New NISA ======================= */
  (function () {
    var st = stage('ivb-p1-');
    var TSU = 1200000, GRO = 2400000, YEAR = TSU + GRO, LIFE = 18000000, GMAX = 12000000;
    var AOI_M = 50000, AOI_Y = AOI_M * 12, AOI_N = LIFE / AOI_Y, HIRO_N = LIFE / YEAR, CELL = AOI_Y, NCELL = LIFE / CELL;
    var SOLD_COST = 600000, SOLD_VAL = 1000000;
    if (YEAR !== 3600000 || AOI_Y !== 600000 || AOI_N !== 30 || HIRO_N !== 5 || NCELL !== 30 || GMAX / LIFE * 3 !== 2) throw new Error('nisa-plan: data drifted');
    var N = notes('nisa-plan', [
      ['t', '# Planning with the New NISA'],
      ['t1', 'Rules as of 2026; check the FSA NISA pages before acting'],
      ['', ''],
      ['q', '# Two yearly quotas'],
      ['q1', '- Tsumitate quota: ¥1.2M a year (selected long-term funds)'],
      ['q2', '- Growth quota: ¥2.4M a year (stocks and funds, some excluded)'],
      ['q3', '- Up to ¥3.6M a year in total'],
      ['', ''],
      ['l', '# Lifetime limit'],
      ['l1', '- ¥18M, counted at purchase cost; growth quota up to ¥12M of it'],
      ['l2', '- Tax-free with no end date; residents aged 18+'],
      ['', ''],
      ['p', '# Two plans (fictional)'],
      ['p1', '- Aoi, 26: ¥50,000 a month → ¥600,000 a year → 30 years to fill'],
      ['p2', '- Hiro, 45: ¥3.6M a year → 5 years, the fastest possible'],
      ['', ''],
      ['s', '# Selling'],
      ['s1', '- Bought for ¥600,000, sold for ¥1,000,000'],
      ['s2', '- ¥600,000 of lifetime room returns the next year'],
      ['', ''],
      ['c', '# Practical checks'],
      ['c1', '- One NISA account at a time; you can switch firms yearly'],
      ['c2', '- Emergency fund first, then a low-cost broad fund, automated'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- A big tax-free box: fill it steadily with long-term money']
    ]);
    /* 30 cells of ¥600,000 = ¥18M lifetime box: 10 columns x 3 rows */
    var CX = 40, CY = 210, CW = 38, CH = 38, CG = 4;
    var cx = function (i) { return CX + (i % 10) * (CW + CG); }, cy = function (i) { return CY + Math.floor(i / 10) * (CH + CG); };
    var C = []; for (var i = 0; i < NCELL; i++) C.push('c' + i);
    var html = st.I('qh', 40, 30, '<div class="ivb-cap">Each year</div>', { w: 420 }) +
      st.I('qt', 40, 62, '<b>' + T('Tsumitate {v}', { v: '¥1.2M' }) + '</b><small>selected long-term funds</small>', { w: 140, h: 64, cls: 'ivb-tile green' }) +
      st.I('qg', 184, 62, '<b>' + T('Growth {v}', { v: '¥2.4M' }) + '</b><small>stocks and funds</small>', { w: 276, h: 64, cls: 'ivb-tile blue' }) +
      st.I('qs', 40, 134, '<span class="ivb-tag amber">' + T('up to <b>{v}</b> a year in total', { v: '¥3.6M' }) + '</span>', { w: 420, cls: 'ivb-tagbox' }) +
      st.I('lh', 40, 180, '<div class="ivb-cap">' + T('Lifetime box: {v} at cost (each cell ¥600,000)', { v: '¥18M' }) + '</div>', { w: 420 }) +
      C.map(function (k, i) { return st.I(k, cx(i), cy(i), '', { w: CW, h: CH, cls: 'ivb-tile gray' }); }).join('') +
      st.I('gmax', CX, CY + 3 * (CH + CG) + 2, '<span class="ivb-lbl">' + T('growth quota can use at most {v} of the box', { v: '¥12M' }) + '</span>', { w: 420 }) +
      st.I('card', 490, 40, '', { w: 290, cls: 'card gray ivb-card' }) +
      st.moral('A big tax-free box: fill it steadily with long-term money');
    var fill = function (a, n, mode) {
      /* mode 'aoi': one cell a year; 'hiro': six cells a year (shows year numbers) */
      C.forEach(function (k, i) {
        var on = i < n, yr = mode === 'hiro' ? Math.floor(i / 6) + 1 : i + 1;
        st.tone(a, k, on ? (mode === 'hiro' ? 'blue' : 'green') : 'gray');
        st.text(a, k, on ? String(yr) : '');
      });
    };
    var BOX = 'lh gmax ' + C.join(' ');
    var Q = 'qh qt qg qs';
    S.push({
      level: 'pro', id: 'nisa-plan', title: 'Planning with the New NISA', pillar: 'NISA', file: 'nisa-plan.md',
      tag: 'Japan’s NISA lets gains grow <b>tax-free</b> inside yearly and lifetime limits. As of 2026; education, not advice.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 'q', 'q1'), say: 'Since 2024, NISA has two yearly quotas. The <b>tsumitate quota</b> allows ¥1.2M a year in long-term funds that meet the FSA’s criteria.', run: function (a) {
          fill(a, 0); st.text(a, 'card', '<div class="hd">Tsumitate quota</div><div class="ivb-li">Only funds on an approved list: long-term, diversified, low-cost.</div><div class="ivb-li">Made for regular monthly investing.</div>');
          st.paint(a, 'qh qt card');
        }, wait: 4000 },
        { line: N.at('q2', 'q3'), say: 'The <b>growth quota</b> allows ¥2.4M a year in listed shares and many funds (some high-risk types are excluded). Together: up to <b>¥3.6M a year</b>.', run: function (a) {
          fill(a, 0); st.text(a, 'card', '<div class="hd">Growth quota</div><div class="ivb-li">Shares, ETFs and many funds; a few risky product types are excluded.</div><div class="ivb-li">Both quotas can be used in the same year.</div>');
          st.paint(a, Q + ' card');
        }, wait: 4200 },
        { line: N.at('l', 'l1', 'l2'), say: 'Over a lifetime you can put in <b>¥18M</b>, counted at purchase cost, of which the growth quota can use up to ¥12M. Gains are tax-free with <b>no end date</b>.', run: function (a) {
          fill(a, 0); st.text(a, 'card', '<div class="hd">Lifetime limit</div><div class="ivb-ln"><span>Total, at cost</span><b>¥18,000,000</b></div><div class="ivb-ln"><span>Of which growth quota</span><b>≤ ¥12,000,000</b></div><div class="ivb-li">For residents of Japan aged 18 or over.</div>');
          st.paint(a, Q + ' card ' + BOX);
        }, wait: 4400 },
        { line: N.at('p', 'p1'), say: 'Aoi, 26, a new graduate, invests <b>¥50,000 a month</b> in a broad index fund: ¥600,000 a year, one cell per year. She would fill the box in <b>30 years</b>.', run: function (a) {
          fill(a, NCELL, 'aoi'); st.tone(a, 'card', 'green');
          st.text(a, 'card', '<div class="hd">Aoi’s plan</div><div class="ivb-ln"><span>Per month</span><b>' + yen(AOI_M) + '</b></div><div class="ivb-ln"><span>Per year</span><b>' + yen(AOI_Y) + '</b></div><div class="ivb-ln ivb-on"><span>Years to fill ¥18M</span><b>' + AOI_N + '</b></div><div class="ivb-li">All inside the tsumitate quota.</div>');
          st.paint(a, 'card ' + BOX);
        }, wait: 4400 },
        { line: N.at('p2'), say: 'Hiro, 45, with savings to move, uses both quotas in full: <b>¥3.6M a year</b>, six cells at a time. The box is full in <b>5 years</b>, the fastest the rules allow.', run: function (a) {
          fill(a, NCELL, 'hiro'); st.tone(a, 'card', 'blue');
          st.text(a, 'card', '<div class="hd">Hiro’s plan</div><div class="ivb-ln"><span>Per year</span><b>' + yen(YEAR) + '</b></div><div class="ivb-ln ivb-on"><span>Years to fill ¥18M</span><b>' + HIRO_N + '</b></div><div class="ivb-li">The yearly limit, not the lifetime one, sets the pace.</div>');
          st.paint(a, 'card ' + BOX);
        }, wait: 4400 },
        { line: N.at('l1'), say: 'The box counts what you <b>paid</b>, not what it is worth. Aoi’s ¥18M paid in could grow to much more, and the growth never uses up room.', run: function (a) {
          fill(a, NCELL, 'aoi'); st.tone(a, 'card', 'green');
          st.text(a, 'card', '<div class="hd">Counted at cost</div><div class="ivb-li">¥18M paid in might be worth far more after decades; the extra stays tax-free.</div><div class="ivb-li">Market value does not matter for the limit.</div>');
          st.paint(a, 'card ' + BOX);
        }, wait: 4200 },
        { line: N.at('s', 's1', 's2'), say: 'If Aoi sells holdings she bought for <b>¥600,000</b> (now worth ¥1,000,000), ¥600,000 of lifetime room comes back <b>the next year</b>, still within the yearly limits.', run: function (a) {
          fill(a, NCELL - 1, 'aoi'); st.tone(a, 'card', 'amber');
          st.text(a, 'card', '<div class="hd">Selling frees room</div><div class="ivb-ln"><span>Sold, worth</span><b>' + yen(SOLD_VAL) + '</b></div><div class="ivb-ln ivb-on"><span>Room back next year (cost)</span><b>' + yen(SOLD_COST) + '</b></div><div class="ivb-li">The ¥400,000 gain was tax-free.</div>');
          st.paint(a, 'card ' + BOX); a.flash(st.id('c29'));
        }, wait: 4400 },
        { line: N.at('c', 'c1', 'c2'), say: 'Practical points: you hold <b>one NISA account</b> at a time and can switch firms yearly. Build an emergency fund first, then <b>automate</b> a low-cost broad fund.', run: function (a) {
          fill(a, 3, 'aoi'); st.tone(a, 'card', 'gray');
          st.text(a, 'card', '<div class="hd">Aoi’s first-month checklist</div><div class="ivb-li">Emergency cash in place?</div><div class="ivb-li">One low-cost, broad fund in the tsumitate quota.</div><div class="ivb-li">Automatic purchase on payday.</div><div class="ivb-li">Rules checked on the FSA’s NISA site.</div>');
          st.paint(a, Q + ' card ' + BOX);
        }, wait: 4400 },
        { line: N.at('k', 'k1'), say: 'NISA is a large <b>tax-free box</b>. Fill it steadily with money you will not need soon, and check the official rules, which can change.', run: function (a) {
          fill(a, NCELL, 'aoi'); st.tone(a, 'card', 'green');
          st.text(a, 'card', '<div class="hd">Aoi’s plan</div><div class="ivb-ln"><span>Per month</span><b>' + yen(AOI_M) + '</b></div><div class="ivb-ln"><span>Per year</span><b>' + yen(AOI_Y) + '</b></div><div class="ivb-ln ivb-on"><span>Years to fill ¥18M</span><b>' + AOI_N + '</b></div><div class="ivb-li">All inside the tsumitate quota.</div>');
          st.paint(a, Q + ' card moral ' + BOX);
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 11. The Order of Money Decisions ======================= */
  (function () {
    var st = stage('ivb-p2-');
    var PAY = 300000, COST = 220000, SUR = PAY - COST;
    var DEBT = 400000, APR = 15, DEBT_M = DEBT / SUR, INT_Y = DEBT * APR / 100;
    var EF_MONTHS = 6, EF_T = COST * EF_MONTHS, EF_HAVE = 500000, EF_NEED = EF_T - EF_HAVE, EF_PM = 50000, EF_M = Math.ceil(EF_NEED / EF_PM);
    var P2_NISA = SUR - EF_PM, P3 = [['NISA', 50000, 'green'], ['iDeCo', 20000, 'purple'], ['Goals', 10000, 'amber']];
    var P3SUM = P3.reduce(function (s, p) { return s + p[1]; }, 0), IDECO_SAVE = P3[1][1] * 12 * 0.2;
    if (SUR !== 80000 || DEBT_M !== 5 || INT_Y !== 60000 || EF_T !== 1320000 || EF_NEED !== 820000 || EF_M !== 17 || P2_NISA !== 30000 || P3SUM !== SUR || IDECO_SAVE !== 48000)
      throw new Error('money-order: data drifted');
    var N = notes('money-order', [
      ['t', '# The Order of Money Decisions'],
      ['t1', 'Kenta (fictional), 32, office worker in Osaka'],
      ['t2', '- Take-home ¥300,000, costs ¥220,000 → ¥80,000 a month'],
      ['', ''],
      ['d', '# 1. High-interest debt first'],
      ['d1', '- ¥400,000 on a card at 15%: about ¥60,000 interest a year'],
      ['d2', '- All ¥80,000 → debt: gone in 5 months'],
      ['', ''],
      ['e', '# 2. Emergency fund'],
      ['e1', '- Target: 6 months of costs = ¥1,320,000 (has ¥500,000)'],
      ['e2', '- ¥50,000 a month → 17 months; ¥30,000 to NISA meanwhile'],
      ['', ''],
      ['i', '# 3. Long-term investing'],
      ['i1', '- NISA ¥50,000 · iDeCo ¥20,000 · goals ¥10,000'],
      ['i2', '- NISA first for flexibility; iDeCo only for money until 60'],
      ['', ''],
      ['g', '# Near-term goals'],
      ['g1', '- Needed within about 5 years: deposits, not stocks'],
      ['', ''],
      ['w', '# At work'],
      ['w1', '- Company DC: check where your money sits'],
      ['w2', '- Defaults are often a principal-protected product'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- The order matters as much as the products']
    ]);
    /* buckets: [key, label, tone] */
    var B = [['bd', 'Card debt', 'red'], ['be', 'Emergency fund', 'blue'], ['bn', 'NISA', 'green'], ['bi', 'iDeCo', 'purple'], ['bg', 'Goals', 'amber']];
    var BX0 = 60, BXS = 84, BY = 200, BH = 140;
    var html = st.I('src', 60, 30, '', { w: 400, cls: 'card gray ivb-card ivb-c' }) +
      B.map(function (b, i) { return bar(st, b[0], BX0 + i * BXS, BY, 60, BH, b[2], b[1]); }).join('') +
      st.I('ph', 60, 118, '', { w: 400, cls: 'ivb-k1-year' }) +
      st.I('card', 490, 40, '', { w: 290, cls: 'card gray ivb-card' }) +
      st.moral('The order matters as much as the products');
    var PH = ['Phase 1', 'Phase 2', 'Phase 3'];
    var phase = function (a, k) { st.text(a, 'ph', PH.map(function (l, i) { return '<span' + (i === k ? ' class="on"' : '') + '>' + l + '</span>'; }).join('')); };
    var src = function (a, html) { st.text(a, 'src', html); };
    var SRC = '<div class="ivb-big green">' + T('{v} a month', { v: yen(SUR) }) + '<small>' + T('take-home {p} − costs {c}', { p: yen(PAY), c: yen(COST) }) + '</small></div>';
    /* bucket fill levels 0..1 and labels */
    var lv = function (a, vals, labels) {
      B.forEach(function (b, i) { setBar(a, st, b[0], labels[i] || '', BH * vals[i]); });
    };
    var BK = B.map(function (b) { return b[0]; }).join(' ');
    var ALL = 'src ph card ' + BK;
    S.push({
      level: 'pro', id: 'money-order', title: 'The Order of Money Decisions', pillar: 'Planning', file: 'money-order.md',
      tag: 'Before choosing funds, decide <b>where each yen goes first</b>: costly debt, a cash cushion, then long-term investing.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 't2'), say: 'Kenta takes home ¥300,000 and spends ¥220,000, leaving <b>¥80,000 a month</b>. A colleague says “just buy NISA”. First, put the steps in order.', run: function (a) {
          src(a, SRC); phase(a, -1); lv(a, [0.4, 0.2, 0, 0, 0], ['¥400k', '¥500k', '', '', '']);
          st.text(a, 'card', '<div class="hd">Kenta today</div><div class="ivb-ln ivb-bad"><span>Card debt at 15%</span><b>' + yen(DEBT) + '</b></div><div class="ivb-ln"><span>Savings</span><b>' + yen(EF_HAVE) + '</b></div><div class="ivb-ln"><span>Investments</span><b>¥0</b></div>');
          st.paint(a, ALL);
        }, wait: 4200 },
        { line: N.at('d', 'd1', 'd2'), say: '<b>Phase 1:</b> card debt at 15% costs about ¥60,000 a year. Paying it off is a <b>sure 15%</b>, which no investment reliably beats. All ¥80,000 goes there: done in 5 months.', run: function (a) {
          src(a, SRC); phase(a, 0); lv(a, [0, 0.2, 0, 0, 0], ['¥0 ✓', '¥500k', '', '', '']);
          st.text(a, 'card', '<div class="hd">Phase 1 · months 1–5</div><div class="ivb-ln"><span>To debt each month</span><b>' + yen(SUR) + '</b></div><div class="ivb-ln ivb-good"><span>Debt cleared after</span><b>' + T('{n} months', { n: DEBT_M }) + '</b></div><div class="ivb-li">' + T('Interest saved: about {v} a year.', { v: yen(INT_Y) }) + '</div>');
          st.paint(a, ALL); a.send(st.id('src'), st.id('bd'), '¥80,000');
        }, wait: 4600 },
        { line: N.at('e', 'e1'), say: 'Next, a cash <b>emergency fund</b>: six months of costs, ¥1,320,000, is a common target (some use three). Kenta has ¥500,000, so he needs ¥820,000 more.', run: function (a) {
          src(a, SRC); phase(a, 1); lv(a, [0, 0.38, 0, 0, 0], ['¥0 ✓', '¥500k', '', '', '']);
          st.text(a, 'card', '<div class="hd">Emergency fund</div><div class="ivb-ln"><span>6 × ' + yen(COST) + '</span><b>' + yen(EF_T) + '</b></div><div class="ivb-ln"><span>Has</span><b>' + yen(EF_HAVE) + '</b></div><div class="ivb-ln ivb-on"><span>Still needed</span><b>' + yen(EF_NEED) + '</b></div><div class="ivb-li">It lets him ride out a job loss without selling investments.</div>');
          st.paint(a, ALL);
        }, wait: 4400 },
        { line: N.at('e2'), say: '<b>Phase 2:</b> ¥50,000 a month to the cushion, filled in <b>17 months</b>, while ¥30,000 already starts a NISA tsumitate plan, so the habit begins early.', run: function (a) {
          src(a, SRC); phase(a, 1); lv(a, [0, 1, 0.3, 0, 0], ['¥0 ✓', '¥1.32M ✓', '¥30k/mo', '', '']);
          st.text(a, 'card', '<div class="hd">Phase 2 · 17 months</div><div class="ivb-ln"><span>Emergency fund</span><b>' + yen(EF_PM) + '</b></div><div class="ivb-ln"><span>NISA</span><b>' + yen(P2_NISA) + '</b></div>');
          st.paint(a, ALL); a.send(st.id('src'), st.id('be'), '¥50,000'); a.later(300, function () { a.send(st.id('src'), st.id('bn'), '¥30,000'); });
        }, wait: 4600 },
        { line: N.at('i', 'i1'), say: '<b>Phase 3:</b> the cushion is full. Now ¥50,000 to NISA, ¥20,000 to iDeCo and ¥10,000 to near-term goals such as travel.', run: function (a) {
          src(a, SRC); phase(a, 2); lv(a, [0, 1, 0.5, 0.2, 0.1], ['¥0 ✓', '¥1.32M ✓', '¥50k/mo', '¥20k/mo', '¥10k/mo']);
          st.text(a, 'card', '<div class="hd">Phase 3 · from month 23</div>' + P3.map(function (p) { return '<div class="ivb-ln"><span>' + p[0] + '</span><b>' + yen(p[1]) + '</b></div>'; }).join(''));
          st.paint(a, ALL); a.send(st.id('src'), st.id('bn'), '¥50,000');
        }, wait: 4400 },
        { line: N.at('i2'), say: 'Why NISA before iDeCo for Kenta? NISA money can be withdrawn <b>any time</b>. iDeCo cuts his tax (about ¥48,000 a year at example rates) but is <b>locked until 60</b>.', run: function (a) {
          src(a, SRC); phase(a, 2); lv(a, [0, 1, 0.5, 0.2, 0.1], ['¥0 ✓', '¥1.32M ✓', '¥50k/mo', '¥20k/mo', '¥10k/mo']);
          st.text(a, 'card', '<div class="hd">NISA or iDeCo?</div><div class="ivb-li"><b>NISA:</b> tax-free growth, withdraw any time.</div><div class="ivb-li"><b>iDeCo:</b> tax deduction now, but locked until 60; limits depend on his job.</div><div class="ivb-li">Many people use both, iDeCo only for money they are sure about.</div>');
          st.paint(a, ALL);
        }, wait: 4400 },
        { line: N.at('g', 'g1'), say: 'Money for goals within about <b>5 years</b> (a wedding, a flat deposit) stays in deposits. A market fall right before the date could wreck the plan.', run: function (a) {
          src(a, SRC); phase(a, 2); lv(a, [0, 1, 0.5, 0.2, 0.1], ['¥0 ✓', '¥1.32M ✓', '¥50k/mo', '¥20k/mo', '¥10k/mo']);
          st.text(a, 'card', '<div class="hd">Match money to time</div><div class="ivb-ln"><span>Within ~5 years</span><b>deposits</b></div><div class="ivb-ln"><span>10+ years</span><b>investments</b></div>');
          st.paint(a, ALL); a.flash(st.id('bg'));
        }, wait: 4000 },
        { line: N.at('w', 'w1', 'w2'), say: 'At work, Kenta’s company has a <b>DC pension</b>. Many people never look, and the default is often a principal-protected product. With 28 years to go, he reviews the mix.', run: function (a) {
          src(a, SRC); phase(a, 2); lv(a, [0, 1, 0.5, 0.2, 0.1], ['¥0 ✓', '¥1.32M ✓', '¥50k/mo', '¥20k/mo', '¥10k/mo']);
          st.text(a, 'card', '<div class="hd">Company DC (企業型DC)</div><div class="ivb-li">Log in and check what your contributions buy.</div><div class="ivb-li">A principal-protected deposit feels safe but may barely beat inflation over decades.</div><div class="ivb-li">Read the plan’s guide or ask HR; this is not advice.</div>');
          st.paint(a, ALL);
        }, wait: 4600 },
        { line: N.at('k', 'k1'), say: 'Costly debt, then a cushion, then long-term investing, with near-term goals kept safe. The <b>order</b> matters as much as the products. Check official sources for limits.', run: function (a) {
          src(a, SRC); phase(a, 2); lv(a, [0, 1, 0.5, 0.2, 0.1], ['¥0 ✓', '¥1.32M ✓', '¥50k/mo', '¥20k/mo', '¥10k/mo']);
          st.text(a, 'card', '<div class="hd">Phase 3 · from month 23</div>' + P3.map(function (p) { return '<div class="ivb-ln"><span>' + p[0] + '</span><b>' + yen(p[1]) + '</b></div>'; }).join(''));
          st.paint(a, ALL + ' moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 12. Spotting Red Flags in Sales Pitches ======================= */
  (function () {
    var st = stage('ivb-p3-');
    var MON = 3, YR = (Math.pow(1 + MON / 100, 12) - 1) * 100;
    var NAV0 = 10000, EARN = 400, PAYM = 100, YRS = 5, PAYY = PAYM * 12;
    var NAV5 = NAV0 + (EARN - PAYY) * YRS, DIST = PAYY * YRS, OWN = DIST - EARN * YRS;
    var AMT = 3000000, LOAD = 3.3, FEE = 1.98, IDX = 0.1;
    var LOADY = AMT * LOAD / 100, FEEY = AMT * FEE / 100, IDXY = AMT * IDX / 100;
    var FLAGS = [['Guaranteed high return', 'red'], ['Pressure: “only today”', 'red'], ['Not on the FSA register', 'red'],
      ['Fees not shown in yen', 'amber'], ['You cannot explain how it earns', 'amber'], ['Pay into a personal account', 'red']];
    var HIT_A = [1, 1, 1, 1, 1, 1], HIT_B = [0, 1, 0, 1, 1, 0];
    var SUMA = HIT_A.reduce(function (s, v) { return s + v; }, 0), SUMB = HIT_B.reduce(function (s, v) { return s + v; }, 0);
    if (YR.toFixed(1) !== '42.6' || NAV5 !== 6000 || DIST !== 6000 || OWN !== 4000 || Math.round(LOADY) !== 99000 || Math.round(FEEY) !== 59400 || Math.round(IDXY) !== 3000 ||
      SUMA !== 6 || SUMB !== 3 || FLAGS.length !== 6) throw new Error('red-flags: data drifted');
    var N = notes('red-flags', [
      ['t', '# Spotting Red Flags in Sales Pitches'],
      ['t1', 'Yui (fictional), 27, gets two offers in one week'],
      ['', ''],
      ['a', '# Offer A: a message on social media'],
      ['a1', '- “Guaranteed 3% a month, auto-trading, 3 places left”'],
      ['a2', '- 3% a month = 42.6% a year, guaranteed? No real market does that'],
      ['a3', '- Check the FSA register; pay to a personal account = stop'],
      ['', ''],
      ['b', '# Offer B: a monthly-distribution fund at a branch'],
      ['b1', '- 3.3% sales fee + 1.98% a year on ¥3,000,000'],
      ['b2', '- ¥99,000 on day one, about ¥59,400 a year (index fund: ¥3,000)'],
      ['b3', '- Pays ¥100 a month per ¥10,000 unit but earns ¥400 a year'],
      ['b4', '- After 5 years: ¥6,000 paid out, ¥4,000 of it your own money'],
      ['', ''],
      ['f', '# Six red flags'],
      ['f1', '- Guarantee · pressure · unregistered'],
      ['f2', '- Hidden fees · unclear how it earns · personal account'],
      ['', ''],
      ['d', '# What to do'],
      ['d1', '- Wait a day; ask for all fees in yen; check registration'],
      ['d2', '- Worried? Call the consumer hotline 188'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- If you cannot explain it, do not buy it']
    ]);
    var X0 = 470, XS = 56, YT = 120, YB = 330, VMAX = 12000;
    var px = function (y) { return X0 + y * XS; }, py = function (v) { return YB - v / VMAX * (YB - YT); };
    var navPts = [], totPts = [];
    for (var y = 0; y <= YRS; y++) { navPts.push([px(y), py(NAV0 + (EARN - PAYY) * y)]); totPts.push([px(y), py(NAV0 + EARN * y)]); }
    var html = svg(
      st.W('ax', 'M' + X0 + ' ' + YB + ' L' + px(YRS) + ' ' + YB + ' M' + X0 + ' ' + YB + ' L' + X0 + ' ' + (YT - 10), 'ivb-ax') +
      st.W('nav', path(navPts), 'red ivb-fat') +
      st.W('tot', path(totPts), 'green dashed')) +
      st.I('msg', 40, 40, '<div class="hd">💬 New message</div>' +
        '<div class="ivb-note">“Hi Yui! Our AI auto-trading earns a <b>guaranteed 3% a month</b>. Only <b>3 places left</b> this week. Send ¥500,000 to our coach’s account to start!”</div>', { w: 380, cls: 'card purple ivb-card' }) +
      st.I('ya', 40, 200, '', { w: 380, cls: 'card red ivb-card' }) +
      st.I('fund', 40, 40, '<div class="hd">Offer B at a bank branch (fictional)</div>' +
        '<div class="ivb-ln"><span>Invest</span><b>' + yen(AMT) + '</b></div>' +
        '<div class="ivb-ln ivb-bad"><span>Sales fee 3.3%</span><b>' + yen(LOADY) + '</b></div>' +
        '<div class="ivb-ln ivb-bad"><span>Yearly fee 1.98%</span><b>' + yen(FEEY) + '</b></div>' +
        '<div class="ivb-ln ivb-good"><span>Index fund at 0.1%, yearly</span><b>' + yen(IDXY) + '</b></div>', { w: 380, cls: 'card amber ivb-card' }) +
      st.I('ch', X0 - 10, 40, '<div class="ivb-cap">One unit, bought at ¥10,000<small>fees left out to keep it simple</small></div>', { w: 320 }) +
      st.I('lnav', px(YRS) - 120, py(NAV5) + 8, '<span class="ivb-tag red">' + T('unit price {v}', { v: yen(NAV5) }) + '</span>', { w: 150, cls: 'ivb-tagbox' }) +
      st.I('ltot', px(YRS) - 160, py(NAV0 + EARN * YRS) - 34, '<span class="ivb-tag green">' + T('price + payouts {v}', { v: yen(NAV0 + EARN * YRS) }) + '</span>', { w: 190, cls: 'ivb-tagbox' }) +
      st.I('dist', 40, 220, '', { w: 380, cls: 'card red ivb-card' }) +
      FLAGS.map(function (f, i) {
        return st.I('f' + i, 40 + (i % 2) * 200, 60 + Math.floor(i / 2) * 64, '<b>' + f[0] + '</b>', { w: 190, h: 54, cls: 'ivb-tile gray' });
      }).join('') +
      st.I('fh', 40, 24, '<div class="ivb-cap">Six red flags</div>', { w: 390 }) +
      st.I('score', 40, 262, '', { w: 390, cls: 'ivb-tagbox' }) +
      st.I('todo', 470, 60, '<div class="hd">What Yui does</div>' +
        '<div class="ivb-li"><b>Waits a day.</b> Real opportunities survive a night’s sleep.</div>' +
        '<div class="ivb-li"><b>Asks for every fee in yen</b>, in writing.</div>' +
        '<div class="ivb-li"><b>Checks the FSA register</b> of licensed firms.</div>' +
        '<div class="ivb-li"><b>Worried or already paid?</b> The consumer hotline is <b>188</b>.</div>', { w: 310, cls: 'card green ivb-card' }) +
      st.moral('If you cannot explain how it earns, do not buy it');
    var F = FLAGS.map(function (f, i) { return 'f' + i; }).join(' ');
    var flags = function (a, hits) {
      FLAGS.forEach(function (f, i) { st.tone(a, 'f' + i, hits && hits[i] ? f[1] : 'gray'); });
    };
    S.push({
      level: 'pro', id: 'red-flags', title: 'Spotting Red Flags in Sales Pitches', pillar: 'Protection', file: 'red-flags.md',
      tag: 'Scams and expensive products share warning signs. Learn to <b>check before you trust</b>. Education, not advice.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 'a', 'a1'), say: 'Yui gets a friendly message: a <b>guaranteed 3% a month</b> from AI auto-trading, only 3 places left, pay into the coach’s account.', run: function (a) {
          flags(a, null); st.paint(a, 'msg');
        }, wait: 3800 },
        { line: N.at('a2'), say: '3% a month compounds to <b>42.6% a year</b>, “guaranteed”. Real markets swing; nobody honest can promise a high return with no risk.', run: function (a) {
          st.text(a, 'ya', '<div class="hd">Do the maths</div><div class="ivb-ln ivb-bad"><span>3% a month for 12 months</span><b>+' + YR.toFixed(1) + '% a year</b></div><div class="ivb-li">“Guaranteed” plus “high return” together is the loudest alarm.</div>');
          st.paint(a, 'msg ya');
        }, wait: 4000 },
        { line: N.at('a3'), say: 'In Japan, firms that sell investments must be <b>registered with the FSA</b>, which publishes a list. Paying into a <b>personal account</b> is a reason to stop at once.', run: function (a) {
          st.text(a, 'ya', '<div class="hd">Check, then stop</div><div class="ivb-li">Search the firm on the FSA’s register of licensed firms.</div><div class="ivb-li">Payment to an individual’s bank account: <b>stop</b>.</div><div class="ivb-li">Pressure (“3 places left”) is there to stop you checking.</div>');
          st.paint(a, 'msg ya');
        }, wait: 4200 },
        { line: N.at('b', 'b1', 'b2'), say: 'Offer B is legal but costly: a fund with a <b>3.3% sales fee</b> and 1.98% a year. On ¥3,000,000 that is ¥99,000 on day one and about ¥59,400 every year.', run: function (a) {
          st.paint(a, 'fund');
        }, wait: 4200 },
        { line: N.at('b3'), say: 'It pays ¥100 a month per unit, which feels like income. But the fund earns only about ¥400 a year per unit while paying out <b>¥1,200</b>.', run: function (a) {
          st.text(a, 'dist', '<div class="hd">Per ¥10,000 unit, each year</div><div class="ivb-ln ivb-good"><span>Earned</span><b>' + yen(EARN) + '</b></div><div class="ivb-ln ivb-bad"><span>Paid out (¥100 × 12)</span><b>' + yen(PAYY) + '</b></div><div class="ivb-li">The gap comes out of <b>your own money</b>: the unit price falls.</div>');
          st.paint(a, 'fund dist ch', 'ax nav');
        }, wait: 4200 },
        { line: N.at('b4'), say: 'After 5 years: ¥6,000 paid out, but <b>¥4,000 of it was her own money</b> handed back (元本払戻金, a return of capital). The unit price fell to ¥6,000.', run: function (a) {
          st.text(a, 'dist', '<div class="hd">After 5 years</div><div class="ivb-ln"><span>Paid out in total</span><b>' + yen(DIST) + '</b></div><div class="ivb-ln ivb-bad"><span>Of which her own money</span><b>' + yen(OWN) + '</b></div><div class="ivb-ln"><span>Unit price now</span><b>' + yen(NAV5) + '</b></div><div class="ivb-li">A payout is not a profit. Check the fund’s real return.</div>');
          st.paint(a, 'fund dist ch lnav ltot', 'ax nav tot');
        }, wait: 4600 },
        { line: N.at('f', 'f1', 'f2'), say: 'Six common red flags. Offer A shows <b>all six</b>. Offer B is legal, but three still apply: sales pressure, fees not in yen, and a product she cannot explain.', run: function (a) {
          flags(a, HIT_A);
          st.text(a, 'score', '<span class="ivb-tag red">' + T('Offer A: <b>{a}</b> of 6 · Offer B: <b>{b}</b> of 6', { a: SUMA, b: SUMB }) + '</span>');
          st.paint(a, 'fh score ' + F);
          a.later(1600, function () { flags(a, HIT_B); });
        }, wait: 4600 },
        { line: N.at('d', 'd1', 'd2'), say: 'Yui’s routine: <b>wait a day</b>, ask for every fee in yen, check the FSA register. If worried, or if money is already gone, call the consumer hotline <b>188</b>.', run: function (a) {
          flags(a, HIT_B);
          st.text(a, 'score', '<span class="ivb-tag red">' + T('Offer A: <b>{a}</b> of 6 · Offer B: <b>{b}</b> of 6', { a: SUMA, b: SUMB }) + '</span>');
          st.paint(a, 'fh score todo ' + F);
        }, wait: 4400 },
        { line: N.at('k', 'k1'), say: 'The simplest test: if you <b>cannot explain</b> how a product makes money and what it costs, do not buy it.', run: function (a) {
          flags(a, HIT_A);
          st.text(a, 'score', '<span class="ivb-tag red">' + T('Offer A: <b>{a}</b> of 6 · Offer B: <b>{b}</b> of 6', { a: SUMA, b: SUMB }) + '</span>');
          st.paint(a, 'fh score todo moral ' + F);
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nisa-plan': {
      facts: [['つみたて投資枠 (tsumitate quota)', '¥1.2M a year, only funds that meet the FSA’s long-term criteria (as of 2026)'],
        ['成長投資枠 (growth quota)', '¥2.4M a year for shares and many funds, with some exclusions'],
        ['生涯投資枠 (lifetime limit)', '¥18M at purchase cost, of which the growth quota up to ¥12M'],
        ['Reuse', 'Selling frees room equal to the purchase cost, from the next year']],
      pitfalls: ['Using NISA for money needed soon, then selling at a bad time.',
        'Filling the growth quota with expensive or very risky products because they are “tax-free”.',
        'Forgetting that losses in NISA cannot offset taxable gains.'],
      uses: ['A new graduate setting up a monthly tsumitate plan in the first months of work.',
        'Someone with savings in deposits planning how fast to move them in within the yearly limits.'],
      interview: [{ q: 'Why does it matter that the NISA lifetime limit is counted at cost?', a: 'Because growth does not use up room. You can pay in ¥18M at most, but the value can grow beyond that and stay tax-free. Selling only frees the cost amount, from the next year.' }]
    },
    'money-order': {
      facts: [['Emergency fund', 'Cash for job loss or surprises, often 3–6 months of living costs'],
        ['Revolving credit (リボ払い)', 'Card repayments spread out at high interest; often around 15%'],
        ['企業型DC', 'A company defined-contribution pension; you choose the investments'],
        ['Principal-protected product (元本確保型)', 'Deposits or insurance products that do not fall in yen, but grow little']],
      pitfalls: ['Investing while carrying expensive card debt.',
        'Putting the emergency fund in stocks “because it earns more”.',
        'Never checking the company DC allocation after joining.'],
      uses: ['Making a one-page money plan after the first bonus.',
        'Explaining to a younger colleague why clearing a card balance comes before NISA.'],
      interview: [{ q: 'Why pay off a 15% card balance before investing?', a: 'Repaying it gives a certain 15% return in saved interest. No ordinary investment reliably earns that, and debt payments continue in a market fall.' }]
    },
    'red-flags': {
      facts: [['FSA register', 'The Financial Services Agency publishes the firms licensed to sell investments'],
        ['元本払戻金 / 特別分配金', 'A payout that is a return of your own money, not profit'],
        ['Monthly-distribution fund', 'A fund that pays out every month; payouts may exceed what it earns'],
        ['188', 'Japan’s consumer hotline, which connects you to a local consumer centre']],
      pitfalls: ['Trusting a pitch because it came from a friend or an influencer.',
        'Judging a fund by the size of its payouts instead of its total return after fees.',
        'Sending more money to “unlock” a withdrawal from a suspicious platform.'],
      uses: ['Reviewing a product a relative was offered at a seminar.',
        'Asking a salesperson for the total cost in yen over 10 years before deciding.'],
      interview: [{ q: 'A fund pays a 10% yearly distribution. Is it a 10% return?', a: 'Not necessarily. If the fund earned less than it paid, part of the payout is your own money returned and the unit price falls. Look at the total return: price change plus payouts, after fees.' }]
    }
  });
})();
