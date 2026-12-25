/* Startup Basics track: Advanced lessons (level 'adv'): burn and runway, fundraising and dilution,
 * product-market fit. Stage is 800 x 450 px; the right panel is a NOTES panel.
 * Notes are [key, line] pairs and steps point at keys, so the Japanese copy stays aligned. Every step paints
 * its full end state (`when` + draw(a, k)), so a jump lands on the same picture as playback.
 * Every class and id starts with stb- (CSS: advanced.css; shared styles in core.css).
 * People, companies and figures are fictional examples. General education, not financial or legal advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var cls = function (a, ids, c, yes) { if (yes) a.add(ids, c); else a.rm(ids, c); };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fld = function (id, label, value, vid) {
    return '<div class="field stb-fld" id="' + id + '"><i>' + label + '</i><b' + (vid ? ' id="' + vid + '"' : '') + '>' + value + '</b></div>';
  };
  var S = [];
  var lesson = function (o) {
    var keys = o.notes.map(function (r) { return r[0]; });
    var at = function (list) {
      return list.map(function (key) { var i = keys.indexOf(key); if (i < 0) throw new Error(o.id + ': no note ' + key); return i; });
    };
    var ids = Object.keys(o.when), n = o.steps.length;
    S.push({
      level: 'adv', id: o.id, title: o.title, pillar: o.pillar, file: o.id + '.md', tag: o.tag,
      code: o.notes.map(function (r) { return r[1]; }).join('\n'),
      html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: s.l ? at(s.l) : undefined, say: s.say, wait: s.w || 3400,
          run: function (a) {
            var on = [], off = [];
            ids.forEach(function (id) {
              var w = o.when[id], f = Array.isArray(w) ? w[0] : w, t = Array.isArray(w) ? w[1] : n;
              (k >= f && k < t ? on : off).push(o.p + id);
            });
            if (off.length) a.hide(off);
            if (on.length) a.show(on);
            if (o.draw) o.draw(a, k);
          }
        };
      })
    });
  };
  var tick = function (x, y, text, al) { return '<span class="stb-tk" style="left:' + x + 'px;top:' + y + 'px' + (al ? ';' + al : '') + '">' + text + '</span>'; };

  /* ======================= 1. Burn Rate and Runway ======================= */
  (function () {
    var P = 'stb-rw-';
    var CASH = 60, COSTS = 6, REV = 1;               /* ¥M */
    var NET = COSTS - REV, RUNWAY = CASH / NET, RAISE = 6;
    var NET_B = (COSTS - 0.5) - (REV + 0.5), RUNWAY_B = CASH / NET_B;
    if (NET !== 5 || RUNWAY !== 12 || NET_B !== 4 || RUNWAY_B !== 15 || RUNWAY - RAISE !== 6) throw new Error('sb-runway: data drifted');
    /* plot: month m -> x = 70 + 25 m; cash c (¥M) -> y = 340 - c / 60 x 280 */
    var X = function (m) { return 70 + 25 * m; }, Y = function (c) { return Math.round(340 - c / 60 * 280); };
    var axes = '<div class="stb-plot" style="left:50px;top:40px;width:400px;height:280px"></div>' +
      tick(4, 34, '¥60M') + tick(4, 127, '¥40M') + tick(4, 220, '¥20M') + tick(26, 314, '0') +
      [0, 4, 8, 12, 16].map(function (m) { return tick(X(m) - 24, 326, String(m)); }).join('') +
      '<span class="stb-ax" style="left:50px;top:342px">months from today →</span>';
    lesson({
      p: P, id: 'sb-runway', title: 'Burn Rate and Runway', pillar: 'Cash',
      tag: 'Runway = cash ÷ net burn. Know your <b>zero-cash date</b> and start raising money long before it.',
      notes: [
        ['h1', '# Burn Rate and Runway'],
        ['p1', 'Cash, not profit, decides how long you live'],
        ['', ''],
        ['h2', '# Burn'],
        ['b1', '- Gross burn: all cash out per month'],
        ['b2', '- Net burn: gross burn − revenue'],
        ['', ''],
        ['h3', '# Runway'],
        ['r1', '- Runway = cash ÷ net burn'],
        ['r2', '- Mark the zero-cash date'],
        ['', ''],
        ['h4', '# Fundraising takes time'],
        ['f1', '- Plan for about six months'],
        ['f2', '- Start while runway is still long'],
        ['', ''],
        ['h5', '# Levers'],
        ['s1', '- Cut costs, grow revenue, or both'],
        ['s2', '- Default alive: revenue covers costs in time?']
      ],
      html:
        I(P + 'ax', 20, 20, axes, { w: 480, h: 360, cls: 'stb-chart hidden' }) +
        I(P + 'band', X(RUNWAY - RAISE), Y(CASH), '<span>Fundraising window: the last 6 months</span>', { w: X(RUNWAY) - X(RUNWAY - RAISE), h: 280, cls: 'stb-fband hidden' }) +
        svg(wire(P + 'la', 'M ' + X(0) + ' ' + Y(CASH) + ' L ' + X(RUNWAY) + ' ' + Y(0), { marker: 'none', cls: 'stb-ln stb-lred' }) +
          wire(P + 'lb', 'M ' + X(0) + ' ' + Y(CASH) + ' L ' + X(RUNWAY_B) + ' ' + Y(0), { marker: 'none', cls: 'stb-ln stb-lgreen' })) +
        I(P + 'za', X(RUNWAY) - 9, Y(0) - 9, '', { w: 18, h: 18, cls: 'stb-dot red hidden' }) +
        I(P + 'zb', X(RUNWAY_B) - 9, Y(0) - 9, '', { w: 18, h: 18, cls: 'stb-dot green hidden' }) +
        I(P + 'zt', 300, 362, 'Zero cash: month 12', { w: 130, cls: 'stb-tag red hidden' }) +
        I(P + 'cash', 520, 18, '<div class="stb-h">Cash plan</div>' + fld(P + 'f1', 'Cash in the bank', '¥60M') + fld(P + 'f2', 'Gross burn', '¥6M / mo') +
          fld(P + 'f3', 'Revenue', '¥1M / mo') + fld(P + 'f4', 'Net burn', '¥5M / mo') + fld(P + 'f5', 'Runway', '12 months'), { w: 260, cls: 'card blue stb-cmp hidden' }) +
        I(P + 'planb', 520, 212, '<div class="stb-h">Plan B</div><div class="stb-txt">Costs −¥0.5M, revenue +¥0.5M → net burn <b>¥4M</b> → runway <b>15 months</b></div>',
          { w: 260, cls: 'card green hidden' }) +
        I(P + 'alive', 520, 304, '<div class="stb-h">Default alive?</div><div class="stb-txt">If revenue keeps growing at today’s pace, does it cover costs before the cash runs out?</div>',
          { w: 260, cls: 'card purple hidden' }) +
        moral(P + 'moral', 'Know your zero-cash date, and act months before it'),
      when: { ax: 0, cash: 0, f1: 0, f2: 1, f3: 2, f4: 2, f5: 3, la: 3, za: 4, zt: 4, band: 5, lb: 6, zb: 6, planb: 6, alive: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'Aya’s startup has <b>¥60M</b> in the bank. The question every founder must answer: when does it run out?' },
        { l: ['h2', 'b1'], say: '<b>Gross burn</b> is all the cash going out each month: salaries, office, servers. Here it is ¥6M.' },
        { l: ['b2'], say: 'Revenue brings in ¥1M, so <b>net burn</b> is ¥6M − ¥1M = ¥5M a month.' },
        { l: ['h3', 'r1'], say: '<b>Runway</b> = cash ÷ net burn = ¥60M ÷ ¥5M = 12 months. The line falls by ¥5M every month.' },
        { l: ['r2'], say: 'Month 12 is the <b>zero-cash date</b>. Salaries cannot be paid after it, so it belongs on everyone’s calendar.' },
        { l: ['h4', 'f1', 'f2'], say: 'Raising money can easily take <b>six months</b>. So the fundraising window opens at month 6, not month 11.', w: 3800 },
        { l: ['h5', 's1'], say: 'Two moves: cut ¥0.5M of costs and grow revenue by ¥0.5M. Net burn drops to <b>¥4M</b> and runway grows to <b>15 months</b>.', w: 4000 },
        { l: ['s2'], say: '<b>Default alive</b> asks: if revenue keeps growing at today’s pace, will it cover costs before the cash ends? If not, act now.', w: 4000 },
        { say: 'Know your <b>zero-cash date</b>, and act months before it.' }
      ],
      draw: function (a, k) {
        cls(a, P + 'la', 'drawn', k >= 3); cls(a, P + 'lb', 'drawn', k >= 6);
        cls(a, P + 'la', 'stb-dim', k >= 6); cls(a, P + 'f4', 'stb-key', k >= 2 && k < 6); cls(a, P + 'f5', 'stb-key', k >= 3);
        if (k >= 1 && k <= 3) a.flash(P + ['', 'f2', 'f4', 'f5'][k]);
        if (k === 4) a.flash(P + 'za ' + P + 'zt'); if (k === 5) a.flash(P + 'band'); if (k === 6) a.flash(P + 'planb'); if (k === 7) a.flash(P + 'alive');
      }
    });
  })();

  /* ======================= 2. Fundraising and Dilution ======================= */
  (function () {
    var P = 'stb-fr-';
    var SEED = { pre: 400, raise: 100 }, A = { pre: 2000, raise: 500 };   /* ¥M */
    SEED.post = SEED.pre + SEED.raise; A.post = A.pre + A.raise;
    SEED.pct = SEED.raise / SEED.post; A.pct = A.raise / A.post;
    var founder0 = 0.5, founder1 = founder0 * (1 - SEED.pct), founder2 = founder1 * (1 - A.pct), seed2 = SEED.pct * (1 - A.pct);
    var r = function (x) { return Math.round(x * 1000) / 1000; };
    var paper1 = Math.round(founder1 * SEED.post), paper2 = Math.round(founder2 * A.post);
    if (SEED.post !== 500 || A.post !== 2500 || SEED.pct !== 0.2 || A.pct !== 0.2 || r(founder1) !== 0.4 || r(founder2) !== 0.32 || r(seed2) !== 0.16 ||
        r(2 * founder2 + seed2 + A.pct) !== 1 || paper1 !== 200 || paper2 !== 800) throw new Error('sb-dilution: data drifted');
    /* labels for the formula card (pre, new, post), kept literal so the Japanese copy can show them in 億円 */
    var LAB_SEED = ['¥400M', '¥100M', '¥500M'], LAB_A = ['¥2,000M', '¥500M', '¥2,500M'];
    if ([SEED.pre, SEED.raise, SEED.post, A.pre, A.raise, A.post].join() !== '400,100,500,2000,500,2500') throw new Error('sb-dilution: labels drifted');
    var seg = function (name, pct, t) {
      return '<i class="' + t + '" style="width:' + Math.round(pct * 100) + '%"><b>' + name + '</b><span>' + Math.round(pct * 100) + '%</span></i>';
    };
    var bar = function (id, y, label, segs) {
      return I(P + 'n' + id, 20, y + 12, label, { w: 112, cls: 'stb-rowl hidden' }) + I(P + 'b' + id, 140, y, segs, { w: 360, h: 52, cls: 'stb-cap hidden' });
    };
    lesson({
      p: P, id: 'sb-dilution', title: 'Fundraising and Dilution', pillar: 'Funding',
      tag: 'Pre-money, post-money and ownership: each round gives you a <b>smaller slice</b> of what should be a <b>bigger pie</b>.',
      notes: [
        ['h1', '# Fundraising and Dilution'],
        ['p1', 'General education, not financial or legal advice'],
        ['', ''],
        ['h2', '# Seed round'],
        ['s1', '- Pre-money: value before new money'],
        ['s2', '- Post-money = pre-money + new money'],
        ['s3', '- Investor % = new money ÷ post-money'],
        ['', ''],
        ['h3', '# Series A'],
        ['a1', '- New round, new post-money'],
        ['a2', '- Old owners keep (1 − new %) of their share'],
        ['', ''],
        ['h4', '# What it is worth'],
        ['v1', '- Smaller slice, bigger pie'],
        ['', ''],
        ['h5', '# Read the terms'],
        ['t1', '- Convertibles: J-KISS (Japan), SAFE (US)'],
        ['t2', '- Board seats, liquidation preference']
      ],
      html:
        I(P + 'title', 20, 22, 'Who owns the company', { w: 480, cls: 'stb-cnt hidden' }) +
        bar(0, 62, 'Start', seg('Aya', founder0, 'blue') + seg('Ken', founder0, 'purple')) +
        bar(1, 152, 'After seed', seg('Aya', founder1, 'blue') + seg('Ken', founder1, 'purple') + seg('Seed', SEED.pct, 'amber')) +
        bar(2, 242, 'After Series A', seg('Aya', founder2, 'blue') + seg('Ken', founder2, 'purple') + seg('Seed', seed2, 'amber') + seg('A', A.pct, 'green')) +
        I(P + 'edu', 20, 330, 'Example figures. General education, not financial or legal advice.', { w: 480, cls: 'stb-sm hidden' }) +
        I(P + 'frm', 520, 18, '<div class="stb-h" id="' + P + 'fh"></div>' + fld(P + 'fp', 'Pre-money', '', P + 'vp') + fld(P + 'fn', 'New money', '', P + 'vn') +
          fld(P + 'fo', 'Post-money', '', P + 'vo') + fld(P + 'fs', 'Investor share', '20%'), { w: 260, cls: 'card amber hidden' }) +
        I(P + 'val', 520, 192, '<div class="stb-h">Aya’s stake on paper</div>' + fld(P + 'p1', 'Seed: 40% × ¥500M', '¥200M') +
          fld(P + 'p2', 'A: 32% × ¥2,500M', '¥800M'), { w: 260, cls: 'card blue hidden' }) +
        I(P + 'terms', 520, 304, '<div class="stb-h">Read the terms</div><div class="stb-txt">Seed money often comes as a convertible: <b>J-KISS</b> in Japan, SAFE in the US. ' +
          'Also check board seats and liquidation preference.</div>', { w: 260, cls: 'card gray hidden' }) +
        moral(P + 'moral', 'Own a smaller slice of a much bigger pie'),
      when: { title: 0, n0: 0, b0: 0, edu: 0, frm: 1, fp: 1, fn: 1, fo: 2, fs: 3, n1: 3, b1: 3, n2: 5, b2: 5, val: 6, terms: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'Aya and Ken founded the company and own <b>50% each</b>. Every funding round will slice this pie again.' },
        { l: ['h2', 's1'], say: 'A seed fund offers ¥100M at a <b>pre-money</b> valuation of ¥400M: the value of the company before the new money.', w: 3800 },
        { l: ['s2'], say: '<b>Post-money</b> = pre-money + new money = ¥400M + ¥100M = ¥500M.' },
        { l: ['s3'], say: 'The fund owns new money ÷ post-money = ¥100M ÷ ¥500M = <b>20%</b>. Aya and Ken now own 40% each.', w: 3800 },
        { l: ['h3', 'a1'], say: 'Two years later comes the Series A: ¥500M at a ¥2,000M pre-money valuation, so <b>¥2,500M</b> post-money.', w: 3800 },
        { l: ['a2'], say: 'The new investor gets 500 ÷ 2,500 = <b>20%</b>. Everyone else keeps 80% of their share: Aya and Ken 32% each, the seed fund 16%.', w: 4200 },
        { l: ['h4', 'v1'], say: 'Aya’s slice shrank from 50% to 32%, but on paper it is worth 32% × ¥2,500M = <b>¥800M</b>, up from ¥200M after the seed round.', w: 4200 },
        { l: ['h5', 't1', 't2'], say: 'Seed money is often raised with a convertible: <b>J-KISS</b> in Japan, SAFE in the US. Read the terms beyond the price, too.', w: 3800 },
        { say: 'Own a smaller slice of a <b>much bigger pie</b>.' }
      ],
      draw: function (a, k) {
        var isA = k >= 4, R = isA ? A : SEED;
        a.text(P + 'fh', isA ? 'Series A' : 'Seed round');
        var L = isA ? LAB_A : LAB_SEED;
        a.text(P + 'vp', L[0]); a.text(P + 'vn', L[1]); a.text(P + 'vo', L[2]);
        if (k === 4) a.hide(P + 'fs');
        tone(a, P + 'frm', isA ? 'green' : 'amber');
        if (k >= 1 && k <= 5) a.flash(P + ['', 'fp', 'fo', 'b1', 'frm', 'b2'][k]);
        if (k === 6) a.flash(P + 'val'); if (k === 7) a.flash(P + 'terms');
      }
    });
  })();

  /* ======================= 3. Product-Market Fit ======================= */
  (function () {
    var P = 'stb-pm-';
    var V1 = [100, 70, 50, 36, 25, 17, 11], V2 = [100, 80, 70, 66, 64, 63, 63];
    var SURVEY = { v1: 18, v2: 46 }, BAR = 40;
    if (V1[6] !== 11 || V2[6] !== 63 || V2[5] !== V2[6] || !(SURVEY.v1 < BAR && SURVEY.v2 > BAR)) throw new Error('sb-pmf: data drifted');
    /* plot: month m -> x = 70 + 65 m; retention r% -> y = 340 - 2.8 r */
    var X = function (m) { return 70 + 65 * m; }, Y = function (v) { return Math.round(340 - 2.8 * v); };
    var path = function (d) { return d.map(function (v, m) { return (m ? 'L ' : 'M ') + X(m) + ' ' + Y(v); }).join(' '); };
    var axes = '<div class="stb-plot" style="left:50px;top:40px;width:390px;height:280px"></div>' +
      tick(2, 34, '100%') + tick(10, 174, '50%') + tick(20, 314, '0%') +
      [0, 1, 2, 3, 4, 5, 6].map(function (m) { return tick(X(m) - 24, 326, String(m)); }).join('') +
      '<span class="stb-ax" style="left:120px;top:342px">months since the clinics started →</span>';
    var sbar = function (id, label, v) {
      return '<div class="stb-srow" id="' + P + id + '"><span>' + label + '</span><div class="stb-track"><i class="stb-fill" id="' + P + id + 'f"></i>' +
        '<em class="stb-pass" style="left:' + BAR + '%"></em></div><b>' + v + '%</b></div>';
    };
    lesson({
      p: P, id: 'sb-pmf', title: 'Product-Market Fit', pillar: 'Fit',
      tag: 'Fit shows in <b>retention</b>: a cohort curve that stops falling and flattens means a core group keeps getting value.',
      notes: [
        ['h1', '# Product-Market Fit'],
        ['p1', 'The market pulls; you stop pushing'],
        ['', ''],
        ['h2', '# Cohort retention'],
        ['c1', '- Group users by start month'],
        ['c2', '- Falls to zero: no fit yet'],
        ['c3', '- More ads = a leaky bucket'],
        ['d1', '- Narrow the segment, fix the core job'],
        ['d2', '- Flattens: a core group stays'],
        ['', ''],
        ['h3', '# Survey test'],
        ['e1', '- “How would you feel without it?”'],
        ['e2', '- 40% “very disappointed” is a common bar'],
        ['', ''],
        ['h4', '# Other signals'],
        ['g1', '- Referrals, rising use, loud complaints']
      ],
      html:
        I(P + 'ax', 20, 20, axes, { w: 470, h: 360, cls: 'stb-chart hidden' }) +
        svg(wire(P + 'l1', path(V1), { marker: 'none', cls: 'stb-ln stb-lred' }) + wire(P + 'l2', path(V2), { marker: 'none', cls: 'stb-ln stb-lgreen' })) +
        I(P + 't1', 424, Y(V1[6]) + 6, 'v1: 11%', { w: 66, cls: 'stb-tag red hidden' }) +
        I(P + 't2', 424, Y(V2[6]) - 34, 'v2: 63%', { w: 66, cls: 'stb-tag green hidden' }) +
        I(P + 'leak', 250, 62, '<div class="stb-h">Leaky bucket</div><div class="stb-txt">More ads pour in clinics that soon leave.</div>', { w: 200, cls: 'card red hidden' }) +
        I(P + 'sv', 510, 18, '<div class="stb-h">Survey: how would you feel if you could no longer use it?</div><div class="stb-sm">share answering “very disappointed” · line = 40%</div>' +
          sbar('s1', 'v1', SURVEY.v1) + sbar('s2', 'v2', SURVEY.v2), { w: 270, cls: 'card purple hidden' }) +
        I(P + 'sig', 510, 196, '<div class="stb-h">Other signals</div><div class="stb-flow"><span class="stb-chip green">Clinics refer clinics</span>' +
          '<span class="stb-chip green">Usage grows</span><span class="stb-chip green">Loud complaints when it is down</span></div>', { w: 270, cls: 'card green hidden' }) +
        I(P + 'chg', 510, 316, '<div class="stb-h">What changed in v2</div><div class="stb-txt">Only clinics on paper, plus photo import</div>', { w: 270, cls: 'card blue hidden' }) +
        moral(P + 'moral', 'A retention curve that flattens is the clearest sign of fit'),
      when: { ax: 1, l1: 2, t1: 2, leak: [3, 5], l2: 4, t2: 4, chg: 4, sv: 6, s1: 6, s2: 6, sig: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: '<b>Product-market fit</b> means the market pulls the product out of you: customers stay, use it and tell others.' },
        { l: ['h2', 'c1'], say: 'Aya tracks a <b>cohort</b>: 100 clinics that started in the same month, and how many still use the product each month.' },
        { l: ['c2'], say: 'Version 1: the curve keeps falling, to <b>11%</b> after six months. It is heading for zero.' },
        { l: ['c3'], say: 'Pouring in more ads only fills a <b>leaky bucket</b>. Fix retention before you spend on growth.' },
        { l: ['d1'], say: 'She narrows to clinics on paper and adds photo import. Version 2 drops at first, then <b>flattens at 63%</b>.', w: 3800 },
        { l: ['d2'], say: 'A <b>flat tail</b> means a core group gets lasting value. Now every new clinic adds to a base that stays.' },
        { l: ['h3', 'e1', 'e2'], say: 'A survey asks: how would you feel if you could no longer use it? <b>46%</b> of v2 users say “very disappointed”, above a common 40% bar.', w: 4200 },
        { l: ['h4', 'g1'], say: 'Other signs: clinics <b>refer</b> other clinics, usage grows, and they complain loudly when it is down.' },
        { say: 'A retention curve that <b>flattens</b> is the clearest sign of fit.' }
      ],
      draw: function (a, k) {
        cls(a, P + 'l1', 'drawn', k >= 2); cls(a, P + 'l2', 'drawn', k >= 4);
        cls(a, P + 'l1', 'stb-dim', k >= 4);
        a.css(P + 's1f', 'width', k >= 6 ? SURVEY.v1 + '%' : '0%');
        a.css(P + 's2f', 'width', k >= 6 ? SURVEY.v2 + '%' : '0%');
        tone(a, P + 's1f', 'red'); tone(a, P + 's2f', 'green');
        if (k === 3) a.flash(P + 'leak'); if (k === 5) a.flash(P + 't2'); if (k === 6) a.flash(P + 's2'); if (k === 7) a.flash(P + 'sig');
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sb-runway': {
      facts: [
        ['Gross burn', 'All cash spent in a month'],
        ['Net burn', 'Gross burn minus cash coming in from revenue'],
        ['Runway', 'Cash ÷ net burn, in months'],
        ['Zero-cash date', 'The month the bank balance reaches zero if nothing changes'],
        ['Default alive', 'Paul Graham’s question: on today’s growth and costs, do you reach profit before the cash runs out?']
      ],
      pitfalls: [
        'Using profit from the income statement instead of cash; unpaid invoices do not pay salaries.',
        'Starting to raise money with three months left, when investors can see you are desperate.',
        'Planning hires on the hope of a round that has not closed yet.'
      ],
      uses: [
        'A monthly cash report to the board: cash, net burn, runway, zero-cash date.',
        'Deciding how fast to hire after a funding round.'
      ],
      interview: [
        { q: 'A startup has ¥60M and a net burn of ¥5M. When should it start fundraising?', a: 'Runway is 12 months. Since raising can take about six months, it should start by month 6, and at the same time work on default-alive levers such as costs and revenue.' }
      ]
    },
    'sb-dilution': {
      facts: [
        ['Pre-money valuation', 'The agreed value of the company before the new investment'],
        ['Post-money valuation', 'Pre-money + new money'],
        ['Dilution', 'Your percentage falls when new shares are issued to investors'],
        ['J-KISS', 'A standard seed convertible contract widely used in Japan; it usually converts into shares at the next priced round'],
        ['Liquidation preference', 'A term that lets investors get their money back first when the company is sold']
      ],
      pitfalls: [
        'Looking only at valuation and ignoring terms such as preferences and board control.',
        'Giving away too much in the first round, leaving founders with little motivation later.',
        'Forgetting the employee option pool, which also dilutes founders.'
      ],
      uses: [
        'A cap table spreadsheet kept up to date after every round.',
        'Comparing two term sheets by founder ownership and terms, not price alone.'
      ],
      interview: [
        { q: 'An investor puts ¥100M into a company at ¥400M pre-money. What do they own?', a: 'Post-money is ¥500M, so they own 100 ÷ 500 = 20%. Existing owners keep 80% of their previous shares.' }
      ]
    },
    'sb-pmf': {
      facts: [
        ['Product-market fit', 'Being in a good market with a product that can satisfy it (Marc Andreessen’s phrase)'],
        ['Cohort', 'Users grouped by the month they started, followed over time'],
        ['Retention curve', 'The share of a cohort still active each month; a flat tail is the key sign'],
        ['Sean Ellis test', 'Survey: if 40% or more would be “very disappointed” without the product, fit is likely']
      ],
      pitfalls: [
        'Reading total user growth instead of cohort retention; new sign-ups can hide a leaky bucket.',
        'Scaling sales and ads before the curve flattens.',
        'Asking the survey to everyone, including people who tried it once.'
      ],
      uses: [
        'Deciding when to move from searching to scaling.',
        'Showing investors cohort charts as proof of traction.'
      ],
      interview: [
        { q: 'How would you know if a product has product-market fit?', a: 'Cohort retention flattens instead of falling to zero, a large share of users would be very disappointed without it, and growth starts coming from referrals.' }
      ]
    }
  });
})();
