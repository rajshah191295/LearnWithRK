/* SaaS Business track — Advanced (level 'adv'): security reviews and data privacy, SLAs and the risk register,
 * and AI features with their effect on gross margin.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by a fixed KEY.
 * Every number on stage is computed from the fixed data at the top of each lesson, with a check that throws
 * if it drifts. Every step paints its full end state (paintAt(a, n)), so a deep link lands on the same picture.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with tsaasbusine- (shared styles in core.css, own styles in advanced.css). */
(function () {
  'use strict';
  var I = LL.item;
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
  var stager = function (pre, MAP, extra) {
    return function (a, n) {
      var on = [], off = [];
      Object.keys(MAP).forEach(function (k) {
        var r = MAP[k], lo = typeof r === 'number' ? r : r[0], hi = typeof r === 'number' ? 99 : r[1];
        (n >= lo && n <= hi ? on : off).push(pre + k);
      });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
      if (extra) extra(a, n);
    };
  };
  var step = function (line, say, paint, n, fx, wait) {
    return { line: line, say: say, run: function (a) { paint(a, n); if (fx) fx(a); }, wait: wait || 3600 };
  };
  var row = function (id, l, m, r, cls) {
    return '<div class="tsaasbusine-row ' + (cls || '') + '" id="' + id + '"><i>' + l + '</i><span>' + m + '</span><b>' + r + '</b></div>';
  };

  var S = [];

  /* ======================= 8. Security Reviews and Data Privacy ======================= */
  (function () {
    var P = 'tsaasbusine-a-sc-';
    var N = [
      ['t', '# Selling Trust, Not Just Features'],
      ['t1', 'Enterprise buyers check security'],
      ['t2', 'before they sign'],
      ['', ''],
      ['q', '# The security review'],
      ['q1', '- The buyer sends a security questionnaire'],
      ['q2', '- The vendor answers and shares evidence'],
      ['q3', '- Legal signs a data processing agreement'],
      ['', ''],
      ['e', '# Evidence that saves time'],
      ['e1', '- SOC 2 Type II: an auditor tests that'],
      ['e2', '  controls worked over a period of months'],
      ['e3', '- ISO/IEC 27001: a certified security'],
      ['e4', '  management system (ISMS)'],
      ['e5', '- ISMAP: Japan’s list of cloud services'],
      ['e6', '  assessed for government buying'],
      ['e7', '- An answer library reuses past answers'],
      ['', ''],
      ['p', '# Privacy laws follow the data'],
      ['p1', '- Japan: APPI (個人情報保護法)'],
      ['p2', '- EU residents: GDPR'],
      ['p3', '- Buyers ask where data is stored'],
      ['', ''],
      ['s', '# Shared responsibility'],
      ['s1', '- Vendor: platform, encryption, backups'],
      ['s2', '- Customer: users, access rights, data']
    ];
    var at = finder(N, 'security-compliance');
    /* sales cycle in days: demo, security review, legal */
    var BEFORE = [20, 75, 25], AFTER = [20, 30, 25];
    var QUESTIONS = 240, REUSED = 180;
    var sum = function (a) { return a.reduce(function (s, v) { return s + v; }, 0); };
    var TB = sum(BEFORE), TA = sum(AFTER), SAVED = TB - TA, REUSE_PCT = Math.round(REUSED / QUESTIONS * 100);
    if (TB !== 120 || TA !== 75 || SAVED !== 45 || REUSE_PCT !== 75) throw new Error('security-compliance: data drifted');
    var PXD = 2.4, SEGT = ['blue', 'red', 'purple'];
    var seg = function (pre, D) {
      return '<div class="tsaasbusine-seg">' + D.map(function (d, k) {
        return '<div class="tsaasbusine-sg ' + SEGT[k] + '" id="' + pre + k + '" style="width:' + (d * PXD) + 'px"><span>' + d + '</span></div>';
      }).join('') + '</div>';
    };
    var tl = function (id, label, pre, D, tot) {
      return '<div class="tsaasbusine-tl" id="' + id + '"><i>' + label + '</i>' + seg(pre, D) + '<b id="' + tot + '">' + f('{n} days', { n: sum(D) }) + '</b></div>';
    };
    var EV = [['SOC 2 Type II', 'Auditor’s report on controls over months'], ['ISO/IEC 27001', 'Certified security management system'], ['ISMAP', 'Japan government cloud list']];
    var paintAt = stager(P, {
      tl: 0, ta: 0, a0: 0, a1: 1, a2: 2, at: 2, leg: 0,
      q: 0, q0: 5, q1: 5,
      tb: 5, b0: 5, b1: 5, b2: 5, bt: 5, save: 5,
      ev: 3, e0: 3, e1: 4, e2: 4,
      pv: 6, sr: 7, moral: 8
    }, function (a, n) {
      tone(a, P + 'a1', n >= 1 ? 'red' : 'gray');
      tone(a, P + 'ev', n >= 5 ? 'green' : 'blue');
    });
    S.push({
      level: 'adv', id: 'security-compliance', title: 'Security Reviews, Compliance and Data Privacy', pillar: 'Regulation', file: 'security-compliance.md',
      tag: 'Enterprise customers buy <b>trust</b>: audit reports, privacy terms and clear duties shorten every security review.',
      code: notes(N),
      html:
        I(P + 'tl', 20, 16, '<div class="hd">' + 'Hoshino Bank deal · days to sign' + '</div>' +
          tl(P + 'ta', 'Before', P + 'a', BEFORE, P + 'at') +
          tl(P + 'tb', 'After', P + 'b', AFTER, P + 'bt') +
          '<div class="tsaasbusine-legend" id="' + P + 'leg"><span class="chip blue">' + 'Demo' + '</span> <span class="chip red">' + 'Security review' + '</span> <span class="chip purple">' + 'Legal' + '</span></div>' +
          '<div class="tsaasbusine-sub tsaasbusine-good" id="' + P + 'save">' + f('{n} days faster to sign', { n: SAVED }) + '</div>',
          { w: 480, cls: 'card gray hidden' }) +
        I(P + 'q', 520, 16, '<div class="hd">' + 'Security questionnaire' + '</div>' +
          '<div class="tsaasbusine-big">' + f('{n} questions', { n: QUESTIONS }) + '</div>' +
          row(P + 'q0', 'From the library', REUSE_PCT + '%', String(REUSED)) +
          row(P + 'q1', 'Written fresh', (100 - REUSE_PCT) + '%', String(QUESTIONS - REUSED)),
          { w: 260, cls: 'card amber hidden' }) +
        I(P + 'ev', 20, 184, '<div class="hd">' + 'Evidence to share' + '</div>' +
          EV.map(function (e, k) { return '<div class="tsaasbusine-chip-l" id="' + P + 'e' + k + '"><b>' + e[0] + '</b> · ' + e[1] + '</div>'; }).join(''),
          { w: 370, cls: 'card blue hidden' }) +
        I(P + 'pv', 410, 184, '<div class="hd">' + 'Whose data, whose rules' + '</div>' +
          row(P + 'p0', 'Hoshino Bank', '', 'Controller') +
          row(P + 'p1', 'Tsubame Works', '', 'Processor') +
          row(P + 'p2', 'Cloud host · Tokyo', '', 'Sub-processor'),
          { w: 370, cls: 'card purple hidden' }) +
        I(P + 'sr', 20, 324, '<div class="tsaasbusine-two"><div><b>' + 'Vendor runs' + '</b>' + 'Platform, encryption, backups, patching' + '</div><div><b>' + 'Customer runs' + '</b>' + 'Users, access rights, what data goes in' + '</div></div>',
          { w: 760, cls: 'card green hidden' }) +
        moral(P + 'moral', 'Security evidence is part of the product: it shortens every enterprise deal'),
      steps: [
        step(at('q', 'q1'), f('Hoshino Bank likes the demo. Before it signs, its security team sends a questionnaire of <b>{n} questions</b>.', { n: QUESTIONS }), paintAt, 0),
        step(at('q2'), f('With no ready evidence, answers and follow-up calls take <b>{d} days</b>. The deal sits in security review.', { d: BEFORE[1] }), paintAt, 1),
        step(at('q3'), f('Then legal agrees a data processing agreement: {d} more days. <b>{t} days</b> from demo to signature.', { d: BEFORE[2], t: TB }), paintAt, 2),
        step(at('e', 'e1', 'e2'), 'A <b>SOC 2 Type II</b> report is an independent auditor’s test that security controls worked over months, not just on one day.', paintAt, 3),
        step(at('e3', 'e4', 'e5', 'e6'), '<b>ISO/IEC 27001</b> certifies the security management system. In Japan, public bodies buy cloud services from the <b>ISMAP</b> list.', paintAt, 4),
        step(at('e7'), f('Tsubame Works shares its reports and reuses {r} of {q} answers from a library. Review drops to {d} days: <b>{s} days faster</b>.', { r: REUSED, q: QUESTIONS, d: AFTER[1], s: SAVED }), paintAt, 5),
        step(at('p', 'p1', 'p2', 'p3'), 'Privacy laws follow the <b>people</b> in the data: APPI in Japan, GDPR for EU residents. Banks also ask <b>where</b> the data is stored.', paintAt, 6),
        step(at('s', 's1', 's2'), '<b>Shared responsibility</b>: the vendor secures the platform; the customer still controls who gets access and what data goes in.', paintAt, 7),
        step(at('t', 't1', 't2'), 'Security evidence is <b>part of the product</b>: it shortens every enterprise deal.', paintAt, 8)
      ]
    });
  })();

  /* ======================= 9. SLAs, Downtime and the Risk Register ======================= */
  (function () {
    var P = 'tsaasbusine-a-sl-';
    var N = [
      ['t', '# SLAs, Downtime and Service Credits'],
      ['t1', 'An SLA is a promise with money attached'],
      ['', ''],
      ['u', '# Uptime in minutes'],
      ['u1', '- A 30-day month = 43,200 minutes'],
      ['u2', '- 99.9% allows 43.2 minutes down'],
      ['u3', '- Each extra 9 cuts the budget by 10×'],
      ['', ''],
      ['i', '# The June incident'],
      ['i1', '- 95 minutes down → 99.78% uptime'],
      ['i2', '- Below 99.9%: credit 10% of the fee'],
      ['i3', '- Credits are small; lost renewals are not'],
      ['', ''],
      ['r', '# Risk register'],
      ['r1', '- Outage, data breach, key customer leaves,'],
      ['r2', '  cloud cost spike, price war'],
      ['r3', '- Score = likelihood × impact (1–5 each)'],
      ['r4', '- Each top risk has an owner and a plan']
    ];
    var at = finder(N, 'sla-reliability');
    var MIN = 30 * 24 * 60;
    var LEVELS = [99, 99.9, 99.95, 99.99];
    var ALLOW = LEVELS.map(function (p) { return Math.round(MIN * (100 - p) / 100 * 100) / 100; });
    var DOWN = 95, UP = ((MIN - DOWN) / MIN * 100).toFixed(2);
    var CUST = 8, FEE = 250, CREDIT_PCT = 10;
    var SLA_MRR = CUST * FEE, CREDIT = SLA_MRR * CREDIT_PCT / 100, AT_RISK = FEE * 12;
    /* risks: likelihood, impact */
    var RISKS = [['Outage', 3, 4], ['Data breach', 2, 5], ['Key customer leaves', 2, 4], ['Cloud cost spike', 3, 2], ['Price war', 2, 3]];
    var SC = RISKS.map(function (r) { return r[1] * r[2]; });
    if (MIN !== 43200 || ALLOW.join() !== '432,43.2,21.6,4.32' || UP !== '99.78' || SLA_MRR !== 2000 || CREDIT !== 200 || AT_RISK !== 3000 ||
      SC.join() !== '12,10,8,6,6') throw new Error('sla-reliability: data drifted');
    var PXM = 2;
    var paintAt = stager(P, {
      up: 0, u0: 1, u1: 0, u2: 2, u3: 2,
      g: 3, credit: [4, 5], c2: 5, risk: 6, mx: 6, r0: 7, moral: 8
    }, function (a, n) {
      tone(a, P + 'u1', 'blue');
      tone(a, P + 'u3', n >= 2 ? 'purple' : 'gray');
      tone(a, P + 'g', n >= 3 ? 'red' : 'gray');
      [0, 1, 2, 3, 4].forEach(function (k) { tone(a, P + 'd' + k, n >= 7 && k === 0 ? 'red' : 'amber'); tone(a, P + 'rr' + k, n >= 7 && k === 0 ? 'red' : 'gray'); });
    });
    var cell = 48, ch = 28;
    var matrix = '<div class="tsaasbusine-mx">' +
      [0, 1, 2, 3, 4].map(function (y) { return [0, 1, 2, 3, 4].map(function (x) {
        var s = (x + 1) * (5 - y), t = s >= 12 ? 'red' : s >= 6 ? 'amber' : 'green';
        return '<i class="' + t + '"></i>';
      }).join(''); }).join('') +
      RISKS.map(function (r, k) {
        var dx = k === 4 ? 10 : k === 2 ? -10 : 0;
        return '<b class="tsaasbusine-dot amber" id="' + P + 'd' + k + '" style="left:' + ((r[1] - 1) * cell + cell / 2 - 11 + dx) + 'px;bottom:' + ((r[2] - 1) * ch + ch / 2 - 11) + 'px">' + (k + 1) + '</b>';
      }).join('') + '</div>';
    S.push({
      level: 'adv', id: 'sla-reliability', title: 'SLAs, Downtime and the Risk Register', pillar: 'Risk', file: 'sla-reliability.md',
      tag: 'An <b>SLA</b> turns uptime into money: know the minutes you may lose, what a miss costs, and which risks matter most.',
      code: notes(N),
      html:
        I(P + 'up', 20, 16, '<div class="hd">' + 'Downtime allowed per 30 days' + '</div>' +
          LEVELS.map(function (p, k) { return row(P + 'u' + k, p + '%', k === 1 ? 'Business plan SLA' : '', f('{m} min', { m: ALLOW[k] }), 'gray'); }).join(''),
          { w: 300, cls: 'card gray hidden' }) +
        I(P + 'g', 340, 16, '<div class="hd">' + 'June · 43,200 minutes' + '</div>' +
          '<div class="tsaasbusine-gb"><i>' + 'Budget' + '</i><div><b class="green" style="width:' + (ALLOW[1] * PXM) + 'px"></b></div><span>' + f('{m} min', { m: ALLOW[1] }) + '</span></div>' +
          '<div class="tsaasbusine-gb"><i>' + 'Down' + '</i><div><b class="red" style="width:' + (DOWN * PXM) + 'px"></b></div><span>' + f('{m} min', { m: DOWN }) + '</span></div>' +
          '<div class="tsaasbusine-big">' + f('Uptime {u}%', { u: UP }) + '</div>',
          { w: 440, cls: 'card gray hidden' }) +
        I(P + 'credit', 340, 176, '<div class="hd">' + 'What the miss costs' + '</div>' +
          row(P + 'c0', 'Business customers', CUST + ' × ' + yk(FEE), yk(SLA_MRR)) +
          row(P + 'c1', f('Credit {p}%', { p: CREDIT_PCT }), 'one month', '−' + yk(CREDIT)) +
          row(P + 'c2', 'Renewal at risk', 'Aoba Clinic, ARR', yk(AT_RISK), 'tsaasbusine-hot'),
          { w: 440, cls: 'card red hidden' }) +
        I(P + 'mx', 20, 196, '<div class="hd">' + 'Impact ↑ · likelihood →' + '</div>' + matrix, { w: 300, cls: 'card gray hidden' }) +
        I(P + 'risk', 340, 176, '<div class="hd">' + 'Risk register · top 5' + '</div>' +
          RISKS.map(function (r, k) { return row(P + 'rr' + k, (k + 1) + '. ' + r[0], r[1] + ' × ' + r[2], String(SC[k])); }).join('') +
          '<div class="tsaasbusine-sub" id="' + P + 'r0">' + 'Owner: CTO · plan: failover drill every quarter' + '</div>',
          { w: 440, cls: 'card amber hidden' }) +
        moral(P + 'moral', 'Know your downtime budget, price your misses, and own your top risks'),
      steps: [
        step(at('t', 't1'), 'Tsubame Works’ Business plan promises <b>99.9% uptime</b> each month. Miss it, and customers get money back.', paintAt, 0),
        step(at('u', 'u1', 'u2'), f('A 30-day month has <b>{m} minutes</b>. 99.9% leaves only <b>{a} minutes</b> of downtime.', { m: cm(MIN), a: ALLOW[1] }), paintAt, 1),
        step(at('u3'), f('Each extra 9 cuts the budget by ten: 99.99% allows just <b>{a} minutes</b>, and costs far more to run.', { a: ALLOW[3] }), paintAt, 2),
        step(at('i', 'i1'), f('On 12 June a database failover takes <b>{d} minutes</b>. Uptime falls to <b>{u}%</b>: the SLA is missed.', { d: DOWN, u: UP }), paintAt, 3, function (a) { a.flash(P + 'g'); }),
        step(at('i2'), f('{n} Business customers pay {m} a month in all. A {p}% credit costs <b>{c}</b> of revenue.', { n: CUST, m: yk(SLA_MRR), p: CREDIT_PCT, c: yk(CREDIT) }), paintAt, 4),
        step(at('i3'), f('The bigger cost: Aoba Clinic asks for a postmortem before it renews. <b>{a}</b> of ARR is at risk.', { a: yk(AT_RISK) }), paintAt, 5, function (a) { a.flash(P + 'c2'); }),
        step(at('r', 'r1', 'r2'), 'Outages are one risk of many. A <b>risk register</b> lists them all and places each by likelihood and impact.', paintAt, 6),
        step(at('r3', 'r4'), f('Score = likelihood × impact. The outage scores <b>{s}</b>, the highest, so it gets an <b>owner</b> and a plan.', { s: SC[0] }), paintAt, 7, function (a) { a.flash(P + 'rr0'); }),
        step(at('t', 't1'), 'Know your downtime budget, <b>price your misses</b>, and own your top risks.', paintAt, 8)
      ]
    });
  })();

  /* ======================= 10. AI Features and Gross Margin ======================= */
  (function () {
    var P = 'tsaasbusine-a-ai-';
    var N = [
      ['t', '# AI Features: Value, Cost and Margin'],
      ['t1', 'Every AI request has a cost;'],
      ['t2', 'normal software features mostly do not'],
      ['', ''],
      ['u', '# Common AI use cases in SaaS'],
      ['u1', '- Draft replies and summaries'],
      ['u2', '- Smart search over the customer’s data'],
      ['u3', '- Churn alerts from usage signals'],
      ['', ''],
      ['c', '# Cost follows usage'],
      ['c1', '- Base cost to serve: ¥16k per workspace'],
      ['c2', '- AI: ¥2 per request (model + hosting)'],
      ['c3', '- Heavy users can halve the margin'],
      ['', ''],
      ['p', '# Price the usage'],
      ['p1', '- 5,000 requests included in the plan'],
      ['p2', '- ¥4 per extra request'],
      ['', ''],
      ['g', '# Guardrails'],
      ['g1', '- No training on customer data without consent'],
      ['g2', '- A person reviews replies sent to customers'],
      ['g3', '- Test on an evaluation set before release'],
      ['g4', '- A spending cap per workspace']
    ];
    var at = finder(N, 'ai-features-margin');
    var PRICE = 80, BASE = 16, PER_REQ = 2, INCL = 5000, OVER = 4;
    /* segment: requests per month, share of workspaces (%) */
    var SEG = [['Light', 1500, 50], ['Typical', 4000, 35], ['Heavy', 12000, 15]];
    var AI = SEG.map(function (s) { return s[1] * PER_REQ / 1000; });
    var COST = AI.map(function (c) { return BASE + c; });
    var EXTRA = SEG.map(function (s) { return Math.max(0, s[1] - INCL) * OVER / 1000; });
    var REV = EXTRA.map(function (e) { return PRICE + e; });
    var gm = function (r, c) { return Math.round((r - c) / r * 100); };
    var GM0 = Math.round((PRICE - BASE) / PRICE * 100);
    var GM1 = COST.map(function (c) { return gm(PRICE, c); });
    var GM2 = COST.map(function (c, k) { return gm(REV[k], c); });
    var wavg = function (A) { return SEG.reduce(function (s, x, k) { return s + A[k] * x[2] / 100; }, 0); };
    var BL1 = gm(PRICE, wavg(COST)), BL2 = gm(wavg(REV), wavg(COST));
    if (AI.join() !== '3,8,24' || GM0 !== 80 || GM1.join() !== '76,70,50' || EXTRA.join() !== '0,0,28' || GM2[2] !== 63 || BL1 !== 70 || BL2 !== 72) {
      throw new Error('ai-features-margin: data drifted');
    }
    var PX = 1.4, B0 = 56, SL = ['1,500', '4,000', '12,000'];
    var chart = '<div class="hd">' + 'Monthly cost per Team workspace (¥k)' + '</div>' +
      '<div class="tsaasbusine-chart" style="height:228px">' +
      '<div class="tsaasbusine-pl" style="bottom:' + (B0 + PRICE * PX) + 'px"><span>' + f('Team plan price {p}', { p: yk(PRICE) }) + '</span></div>' +
      SEG.map(function (s, k) {
        var x = 30 + k * 140;
        return '<div class="tsaasbusine-bar gray" id="' + P + 'b' + k + '" style="left:' + x + 'px;width:56px;bottom:' + B0 + 'px;height:' + (BASE * PX) + 'px"></div>' +
          '<div class="tsaasbusine-bar amber" id="' + P + 'a' + k + '" style="left:' + x + 'px;width:56px;bottom:' + (B0 + BASE * PX) + 'px;height:' + (AI[k] * PX) + 'px"><span>' + yk(COST[k]) + '</span></div>' +
          (EXTRA[k] ? '<div class="tsaasbusine-bar green" id="' + P + 'x' + k + '" style="left:' + (x + 62) + 'px;width:40px;bottom:' + (B0 + PRICE * PX) + 'px;height:' + (EXTRA[k] * PX) + 'px"><span>+' + yk(EXTRA[k]) + '</span></div>' : '') +
          '<div class="tsaasbusine-xl" style="left:' + (x - 22) + 'px;width:100px;bottom:22px">' + s[0] + '<br>' + f('{r} req', { r: SL[k] }) + '</div>' +
          '<div class="tsaasbusine-gmk" id="' + P + 'm' + k + '" style="left:' + (x - 22) + 'px;width:100px"></div>';
      }).join('') + '</div>';
    var UC = ['Draft replies', 'Summaries', 'Smart search', 'Churn alerts'];
    var paintAt = stager(P, {
      uc: 0, ch: 1, b0: 1, b1: 1, b2: 1, a0: 2, a1: 2, a2: 2, m0: 3, m1: 3, m2: 3,
      bl: 4, x2: 5, fix: [5, 6], gr: 7, moral: 8
    }, function (a, n) {
      SEG.forEach(function (s, k) {
        var g = n >= 5 ? GM2[k] : GM1[k];
        a.text(P + 'm' + k, f('GM {g}%', { g: g }));
        tone(a, P + 'm' + k, g >= 70 ? 'green' : g >= 60 ? 'amber' : 'red');
      });
      a.text(P + 'blv', n >= 6 ? f('{a}% → {b}% → <b>{c}%</b>', { a: GM0, b: BL1, c: BL2 }) : f('{a}% → <b>{b}%</b>', { a: GM0, b: BL1 }));
      tone(a, P + 'bl', n >= 6 ? 'green' : 'red');
    });
    S.push({
      level: 'adv', id: 'ai-features-margin', title: 'AI Features: Value, Cost and Gross Margin', pillar: 'AI', file: 'ai-features-margin.md',
      tag: 'An AI feature costs money <b>every time it runs</b>. Price the usage, or heavy users quietly eat your gross margin.',
      code: notes(N),
      html:
        I(P + 'uc', 20, 16, '<div class="hd">' + 'AI in a scheduling SaaS' + '</div>' +
          UC.map(function (u) { return '<div class="tsaasbusine-chip-l blue">' + u + '</div>'; }).join(''),
          { w: 230, cls: 'card blue hidden' }) +
        I(P + 'ch', 270, 16, chart, { w: 510, cls: 'card gray hidden' }) +
        I(P + 'bl', 20, 196, '<div class="hd">' + 'Blended gross margin' + '</div><div class="tsaasbusine-big" id="' + P + 'blv"></div>' +
          '<div class="tsaasbusine-sub">' + 'Mix: 50% light, 35% typical, 15% heavy' + '</div>',
          { w: 230, cls: 'card red hidden' }) +
        I(P + 'fix', 270, 308, '<div class="hd">' + 'New Team plan terms' + '</div><div class="tsaasbusine-txt">' +
          f('{n} AI requests included · ¥{o} per extra request', { n: cm(INCL), o: OVER }) + '</div>',
          { w: 510, cls: 'card green hidden' }) +
        I(P + 'gr', 20, 308, '<div class="hd">' + 'Guardrails' + '</div><div class="tsaasbusine-g4">' +
          ['No training on customer data without consent', 'A person reviews replies to customers', 'Evaluation set before each release', 'Spending cap per workspace'].map(function (g) { return '<span>' + g + '</span>'; }).join('') + '</div>',
          { w: 760, cls: 'card purple hidden' }) +
        moral(P + 'moral', 'Price AI by the usage it drives, and watch gross margin per segment'),
      steps: [
        step(at('u', 'u1', 'u2', 'u3'), 'AI features customers value: <b>draft replies</b>, summaries, smart search, and alerts on accounts likely to churn.', paintAt, 0),
        step(at('c', 'c1'), f('Today a Team workspace pays {p} a month and costs about {b} to serve: a <b>{g}% gross margin</b>.', { p: yk(PRICE), b: yk(BASE), g: GM0 }), paintAt, 1),
        step(at('c2'), f('Each AI request costs about ¥{c}. Light users make {a} requests, heavy users <b>{h}</b>: their AI cost is {x}.', { c: PER_REQ, a: SL[0], h: SL[2], x: yk(AI[2]) }), paintAt, 2),
        step(at('c3'), f('Gross margin by segment: {a}%, {b}%, and only <b>{c}%</b> for heavy users at the same price.', { a: GM1[0], b: GM1[1], c: GM1[2] }), paintAt, 3),
        step(at('c3'), f('Blended over the mix, margin falls from {a}% to <b>{b}%</b>. Ten points gone, and it grows as usage grows.', { a: GM0, b: BL1 }), paintAt, 4, function (a) { a.flash(P + 'bl'); }),
        step(at('p', 'p1', 'p2'), f('New terms: {n} requests included, then ¥{o} each. A heavy workspace pays <b>+{x}</b>; its margin rises to {g}%.', { n: cm(INCL), o: OVER, x: yk(EXTRA[2]), g: GM2[2] }), paintAt, 5),
        step(at('p2'), f('Light and typical users pay nothing more. Blended margin recovers to <b>{c}%</b>, and price now follows value.', { c: BL2 }), paintAt, 6),
        step(at('g', 'g1', 'g2', 'g3', 'g4'), '<b>Guardrails</b> keep trust: consent before training on customer data, human review, an evaluation set, and spending caps.', paintAt, 7),
        step(at('t', 't1', 't2'), 'Price AI by the <b>usage it drives</b>, and watch gross margin per segment.', paintAt, 8)
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'security-compliance': {
      facts: [
        ['Security questionnaire', 'The buyer’s list of security and privacy questions the vendor must answer'],
        ['SOC 2 Type I / Type II', 'Auditor’s report on controls: Type I at one point in time, Type II over a period'],
        ['ISO/IEC 27001', 'International standard for an information security management system (ISMS), certified by an audit'],
        ['ISMAP', 'Japan’s security assessment programme for cloud services bought by government bodies'],
        ['APPI', 'Japan’s Act on the Protection of Personal Information (個人情報保護法)'],
        ['DPA', 'Data processing agreement: the contract on how the vendor handles the customer’s personal data'],
        ['Trust centre', 'A vendor web page with security documents, sub-processors and status, often behind an NDA']
      ],
      pitfalls: [
        'Starting the audit only after a big deal asks for it: a Type II report needs months of evidence first.',
        'Answering each questionnaire from scratch instead of keeping a reviewed answer library.',
        'Promising data residency in sales calls that the architecture cannot keep.',
        'Assuming the vendor is responsible for everything, so nobody owns customer-side access reviews.'
      ],
      uses: [
        'Sales engineers and the security team share a trust centre link early in every enterprise deal.',
        'Legal keeps a standard DPA and a public list of sub-processors.',
        'Vendors selling to Japanese public bodies plan for ISMAP registration.'
      ],
      interview: [
        { q: 'What is the difference between SOC 2 Type I and Type II?', a: 'Type I checks that controls are designed well at one point in time. Type II tests that they actually worked over a period, so buyers trust it more.' },
        { q: 'How would you shorten security reviews in a sales cycle?', a: 'Get an audit report, publish a trust centre, keep a reviewed answer library, and offer a standard DPA, so most questions are answered before they are asked.' }
      ]
    },
    'sla-reliability': {
      facts: [
        ['SLA', 'Service level agreement: the uptime or response promise in the contract, with remedies'],
        ['SLO / SLI', 'Internal target / the measured value behind it; SLOs are usually stricter than the SLA'],
        ['Error budget', 'The downtime a target allows: 99.9% of 30 days = 43.2 minutes'],
        ['Service credit', 'A discount on a future bill when the SLA is missed; usually capped'],
        ['Risk register', 'A list of risks with likelihood, impact, owner and plan, reviewed regularly'],
        ['Concentration risk', 'Too much revenue from a few customers, so one loss hurts a lot']
      ],
      pitfalls: [
        'Promising 99.99% because a competitor does, without the architecture to deliver it.',
        'Measuring uptime only from inside the data centre, not from the customer’s side.',
        'Treating service credits as the whole cost of an incident and ignoring renewal risk.',
        'A risk register that is written once for an audit and never reviewed.'
      ],
      uses: [
        'Enterprise contracts negotiate SLA level, credit tiers and caps.',
        'Engineering uses the error budget to decide when to slow releases and fix reliability.',
        'Leadership reviews the top risks and their owners every quarter.'
      ],
      interview: [
        { q: 'How many minutes of downtime does 99.95% allow in a 30-day month?', a: '43,200 × 0.0005 = 21.6 minutes.' },
        { q: 'Why is the SLA usually looser than the internal SLO?', a: 'The SLA carries money and legal duties, so you promise less than you aim for. The gap gives the team room to react before a miss costs credits.' }
      ]
    },
    'ai-features-margin': {
      facts: [
        ['Inference cost', 'The cost of each model call: compute or API fees, paid every time a feature runs'],
        ['Gross margin', '(Revenue − cost of revenue) ÷ revenue; AI usage is part of cost of revenue'],
        ['Credits / allowance', 'A number of AI uses included in the plan before extra charges start'],
        ['Overage', 'The price per unit above the allowance'],
        ['Evaluation set', 'Fixed test cases used to check quality before a model or prompt change ships'],
        ['Human in the loop', 'A person reviews AI output before it reaches a customer or makes a decision']
      ],
      pitfalls: [
        'Giving unlimited AI use in a flat price, so a few heavy users drive margin down.',
        'Tracking AI cost only in total, not per segment or per workspace.',
        'Using customer data to improve models without a clear contract term or consent.',
        'Shipping prompt or model changes without testing them on an evaluation set.'
      ],
      uses: [
        'Product teams add usage allowances and overage prices to AI features.',
        'Finance reports gross margin by plan and by usage segment each month.',
        'Customer success uses AI churn alerts to plan outreach to at-risk accounts.'
      ],
      interview: [
        { q: 'A plan costs ¥80k; base cost ¥16k; a workspace uses 12,000 AI requests at ¥2. What is its gross margin?', a: 'AI cost ¥24k, total cost ¥40k, margin (80 − 40) ÷ 80 = 50%.' },
        { q: 'How would you price an AI feature with uneven usage?', a: 'Include an allowance that covers most users, charge per unit above it, cap spending per workspace, and track margin by segment.' }
      ]
    }
  });
})();
