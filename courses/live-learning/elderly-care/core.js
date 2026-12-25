/* Elderly & Nursing Care track — Foundations lessons (level 'core'): Japan's long-term care insurance,
 * care-need certification and the service types.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the note
 * line(s) it illustrates, found by their full text (the finder throws if a line is missing).
 * Every step paints its full end state: paint() shows exactly the listed items and hides the rest, wires()
 * draws exactly the listed wires, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Rules are described as of 2026. People, companies and figures are fictional examples.
 * General education, not legal, medical or financial advice. CSS: core.css (prefix telderlycar-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telderlycar-c-', K = 'telderlycar-';
  var $ = function (k) { return P + k; };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Units {0} of {1}', 5, 9): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + K + 'li">' + h + '</div>'; };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('elderly-care ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  /* item registry: every stage item of the current lesson starts hidden and is listed for paint() */
  var reg = [], wreg = [];
  var begin = function () { reg = []; wreg = []; };
  var X = function (k, x, y, html, o) {
    o = o || {}; reg.push(k);
    return I($(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
  };
  var node = function (k, x, y, w, h, t, s, tone) { return X(k, x, y, '<b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: K + 'node ' + tone }); };
  var card = function (k, x, y, w, html, tone) { return X(k, x, y, html, { w: w, cls: 'card ' + K + 'card ' + tone }); };
  var tag = function (k, x, y, w, html, tone) { return X(k, x, y, html, { w: w, cls: K + 'tag ' + (tone || 'gray') }); };
  var cap = function (k, x, y, w, html) { return X(k, x, y, html, { w: w, cls: K + 'cap' }); };
  var blk = function (k, x, y, w, h, b, s, tone) { return X(k, x, y, '<b>' + b + '</b>' + (s ? '<span>' + s + '</span>' : ''), { w: w, h: h, cls: K + 'blk ' + tone }); };
  var big = function (k, x, y, w, b, s, tone) { return X(k, x, y, b + (s ? '<small>' + s + '</small>' : ''), { w: w, cls: K + 'big ' + (tone || '') }); };
  /* one bar row: label (w lw) + bar (width bw) + optional value after the bar */
  var barRow = function (k, x, y, lw, bw, h, label, val, tone) {
    return X(k + 'l', x, y, label, { w: lw, h: h, cls: K + 'blab' }) +
      X(k, x + lw + 10, y, '', { w: Math.max(6, bw), h: h, cls: K + 'bar ' + tone }) +
      X(k + 'v', x + lw + 16 + Math.max(6, bw), y, val, { w: 110, h: h, cls: K + 'val' });
  };
  var W = function (k, d, o) { wreg.push(k); return wire($(k), d, o); };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide(off.map($).join(' '));
    if (on.length) a.show(on.map($).join(' '));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), K + c); else a.rm($(k), K + c); }); };
  /* expand 'x*' shorthands: 'v*' with n=5 -> v0..v4, plus the bar row label/value parts with 'r#' */
  var rows = function (p, n) { var r = []; range(n).forEach(function (k) { r.push(p + k, p + k + 'l', p + k + 'v'); }); return r; };
  /* lesson(o): o.notes (array), o.html, o.wires (svg inner), o.moral, o.steps [{ at: [...], say, side, on: [...], w: [...], fx, wait }] */
  var lesson = function (o) {
    var at = finder(o.id, o.notes);
    var all = reg.concat(['side', 'moral']), wall = wreg.slice();
    var html = (wall.length ? svg(o.wires) : '') + o.html +
      I($('side'), 470, 30, '', { w: 310, cls: 'card gray ' + K + 'side hidden' }) +
      I($('moral'), 20, 396, '<span>' + o.moral + '</span>', { w: 760, cls: 'moral ' + K + 'moral hidden' });
    return {
      level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.join('\n'), html: html,
      steps: o.steps.map(function (s) {
        return {
          line: at.apply(null, s.at), say: s.say, wait: s.wait || 3800,
          run: function (a) {
            var on = s.on.slice();
            if (s.side) { a.text($('side'), s.side); on.push('side'); }
            if (s.moral) on.push('moral');
            paint(a, all, on); wires(a, wall, s.w || []);
            if (o.reset) o.reset(a);
            if (s.fx) s.fx(a);
          }
        };
      })
    };
  };

  var S = [];

  /* ======================= 1. Long-term care insurance: who pays ======================= */
  var LT_UNITS = 18000, LT_YPU = 10, LT_BILL = LT_UNITS * LT_YPU;
  var LT_COPAYS = [10, 20, 30];
  var LT_USER = LT_BILL * LT_COPAYS[0] / 100, LT_INS = LT_BILL - LT_USER;
  /* funding of home-service benefits, 2024–2026, % : [label, pct, tone] */
  var LT_FUND = [['Category 1 premiums (65+)', 23, 'green'], ['Category 2 premiums (40–64)', 27, 'blue'],
    ['National government', 25, 'purple'], ['Prefecture', 12.5, 'amber'], ['Municipality', 12.5, 'gray']];
  var LT_PREM = LT_FUND[0][1] + LT_FUND[1][1], LT_TAX = sum(LT_FUND.slice(2).map(function (r) { return r[1]; }));
  var LT_CHAIN = [['Apply', 'at the city office', 'blue'], ['Certify', 'care level 要支援 / 要介護', 'purple'], ['Plan', 'care manager writes the plan', 'green'],
    ['Deliver', 'home, day or facility care', 'amber'], ['Record', 'what was done, by whom', 'gray'], ['Claim', 'monthly, to the federation', 'red']];
  if (LT_BILL !== 180000 || LT_USER !== 18000 || LT_INS !== 162000 || LT_PREM !== 50 || LT_TAX !== 50 ||
    LT_BILL * LT_COPAYS[2] / 100 !== 54000) throw new Error('ec-ltci: data');
  var LT_PX = 8;
  begin();
  S.push(lesson({
    level: 'core', id: 'ec-ltci', title: 'Long-Term Care Insurance: Who Pays', pillar: 'Business', file: 'ltci.md',
    tag: 'Everyone aged 40 and over pays in, and a <b>certified care need</b> unlocks services for a 10–30% copay.',
    notes: [
      '# Long-term care insurance (介護保険)',
      'Started in April 2000, run by each municipality',
      'Care is paid by insurance, not only by families',
      '',
      '# Who is insured',
      '- Category 1: everyone aged 65 and over',
      '- Category 2: people aged 40–64 in health insurance',
      '- Category 2 qualifies only through 16 specified diseases',
      '',
      '# Where the money comes from',
      '- 50% premiums from Category 1 and Category 2',
      '- 50% taxes: national, prefecture, municipality',
      '',
      '# One month for Mr. Tanaka (fictional)',
      'Services 18,000 units × ¥10 = ¥180,000',
      'Copay 10% = ¥18,000; insurance pays ¥162,000',
      '- Higher incomes pay 20% or 30%',
      '',
      '# The value chain',
      'Apply → Certify → Plan → Deliver → Record → Claim',
      '',
      '# Takeaway',
      'Everyone 40+ pays in; a certified need unlocks services'
    ],
    wires: W('w0', 'M 200 104 L 120 170', {}) + W('w1', 'M 280 104 L 350 170', {}) + W('w2', 'M 190 202 L 268 202', {}) +
      range(5).map(function (k) { return W('cw' + k, 'M 230 ' + (84 + k * 56) + ' L 230 ' + (96 + k * 56), {}); }).join(''),
    html:
      node('muni', 140, 40, 200, 64, 'Municipality', 'the insurer (保険者)', 'purple') +
      node('user', 20, 170, 170, 64, 'Mr. Tanaka, 82', 'the insured person', 'blue') +
      node('prov', 270, 170, 170, 64, 'Care provider', 'home help, day service', 'green') +
      tag('before', 20, 270, 420, 'Before 2000: families, or welfare decided by the city', 'gray') +
      tag('since', 20, 314, 420, 'Since 2000: social insurance; the user chooses services', 'green') +
      blk('a0', 20, 50, 140, 70, '0–39', 'not insured', 'gray') +
      blk('a1', 165, 50, 135, 70, '40–64', 'Category 2', 'blue') +
      blk('a2', 305, 50, 135, 70, '65+', 'Category 1', 'green') +
      card('c1', 20, 150, 205, hd('Category 1 (65+)') + li('Premium set by the city every 3 years') + li('Usually taken from the pension'), 'green') +
      card('c2', 235, 150, 205, hd('Category 2 (40–64)') + li('Premium added to health insurance') + li('Employers pay about half'), 'blue') +
      card('dis', 20, 150, 420, hd('Category 2: only 16 specified diseases') +
        li('Examples: dementia that starts early, terminal cancer, rheumatoid arthritis, stroke') +
        li('A broken leg from a fall at 55 does <b>not</b> qualify'), 'blue') +
      cap('fh', 20, 40, 420, 'Where ¥100 of home-care benefits comes from (2024–2026)') +
      LT_FUND.map(function (r, k) { return barRow('f' + k, 20, 80 + k * 44, 150, r[1] * LT_PX, 32, r[0], r[1] + '%', r[2]); }).join('') +
      tag('fp', 20, 312, 205, f('Premiums {0}%', LT_PREM), 'blue') +
      tag('ft', 235, 312, 205, f('Taxes {0}%', LT_TAX), 'purple') +
      cap('bh', 20, 40, 420, 'Mr. Tanaka, Care 2 · one month of home and day services') +
      big('bt', 20, 76, 420, yen(LT_BILL), f('{0} units × {1} per unit', num(LT_UNITS), yen(LT_YPU)), 'gray') +
      barRow('b0', 20, 170, 120, Math.round(LT_USER / 1000 * 1.4), 38, 'Copay 10%', yen(LT_USER), 'blue') +
      barRow('b1', 20, 222, 120, Math.round(LT_INS / 1000 * 1.4), 38, 'Insurance 90%', yen(LT_INS), 'purple') +
      LT_COPAYS.map(function (c, k) {
        return tag('t' + k, 20, 290 + k * 34, 420, f('{0}% copay → {1}', c, yen(LT_BILL * c / 100)) + ['  · most people', '  · higher income', '  · highest income'][k], ['blue', 'amber', 'red'][k]);
      }).join('') +
      LT_CHAIN.map(function (c, k) { return node('v' + k, 40, 40 + k * 56, 380, 44, (k + 1) + ' · ' + c[0], c[1], c[2]); }).join(''),
    moral: 'Everyone 40+ pays in; a certified care need unlocks services',
    steps: [
      { at: ['# Long-term care insurance (介護保険)', 'Started in April 2000, run by each municipality'], on: ['muni', 'user', 'prov'],
        say: 'Japan pays for elderly care through <b>long-term care insurance</b> (介護保険), started in April 2000 and run by each <b>municipality</b>.',
        side: hd('Three parties') + li('<b>Municipality</b> (city, town, village): the insurer; it collects premiums and certifies care needs.') +
          li('<b>The insured person</b>: pays premiums, uses services.') + li('<b>Care provider</b>: gives the care, then claims the fee.') },
      { at: ['Care is paid by insurance, not only by families'], on: ['muni', 'user', 'prov', 'before', 'since'], w: ['w0', 'w1', 'w2'],
        say: 'Before 2000, care fell mostly on <b>families</b>. Now it is a <b>social insurance</b>: people choose services and sign a contract with a provider.',
        side: hd('Why it was created') + li('People live longer; families are smaller and often live apart.') +
          li('Care moved from “welfare given by the city” to <b>a right you paid for</b>.'),
        fx: function (a) { a.send($('user'), $('prov'), 'contract'); } },
      { at: ['# Who is insured', '- Category 1: everyone aged 65 and over', '- Category 2: people aged 40–64 in health insurance'], on: ['a0', 'a1', 'a2', 'c1', 'c2'],
        say: 'Everyone <b>65 and over</b> is Category 1; people <b>40–64</b> with health insurance are Category 2. Both pay premiums.',
        side: hd('Two groups of insured people') + li('<b>Category 1</b> (第1号被保険者): 65+.') +
          li('<b>Category 2</b> (第2号被保険者): 40–64, enrolled in health insurance.') + li('Under 40: not insured, no premium.') },
      { at: ['- Category 2 qualifies only through 16 specified diseases'], on: ['a0', 'a1', 'a2', 'dis'],
        say: 'A Category 1 person can use services for any cause. Category 2 people qualify only if the need comes from one of <b>16 specified diseases</b>.',
        side: hd('Specified diseases (特定疾病)') + li('Age-related conditions, listed by law.') +
          li('An accident or other illness at 40–64 is covered by other systems, such as disability welfare.'),
        fx: function (a) { a.flash($('a1')); } },
      { at: ['# Where the money comes from', '- 50% premiums from Category 1 and Category 2', '- 50% taxes: national, prefecture, municipality'],
        on: ['fh', 'fp', 'ft'].concat(rows('f', 5)),
        say: f('Benefits are paid <b>{0}% by premiums</b> and <b>{1}% by taxes</b>. For 2024–2026, people 65+ carry {2}% and people 40–64 carry {3}%.', LT_PREM, LT_TAX, LT_FUND[0][1], LT_FUND[1][1]),
        side: hd('The split') + li('The premium shares follow the size of each age group and are reset every 3 years.') +
          li('For facility benefits the state pays 20% and the prefecture 17.5%.') + li('The user’s copay comes on top of this.') },
      { at: ['# One month for Mr. Tanaka (fictional)', 'Services 18,000 units × ¥10 = ¥180,000', 'Copay 10% = ¥18,000; insurance pays ¥162,000'],
        on: ['bh', 'bt'].concat(rows('b', 2)),
        say: f('Services are priced in <b>units</b>. Mr. Tanaka uses {0} units = {1}. He pays <b>{2}</b>; insurance pays <b>{3}</b>.', num(LT_UNITS), yen(LT_BILL), yen(LT_USER), yen(LT_INS)),
        side: hd('Units, not yen') + li(f('Base price {0} per unit; big cities pay more per unit (up to ¥11.40).', yen(LT_YPU))) +
          li('The provider collects the copay and claims the rest.') },
      { at: ['- Higher incomes pay 20% or 30%'], on: ['bh', 'bt', 't0', 't1', 't2'].concat(rows('b', 2)),
        say: f('Most people pay <b>{0}%</b>. People 65+ with higher incomes pay <b>{1}% or {2}%</b>.', LT_COPAYS[0], LT_COPAYS[1], LT_COPAYS[2]),
        side: hd('Copay rules') + li('The rate depends on income and is shown on the user’s copay card (負担割合証).') +
          li('A <b>monthly cap</b> (高額介護サービス費) refunds copays above a limit set by income.') },
      { at: ['# The value chain', 'Apply → Certify → Plan → Deliver → Record → Claim'], on: keys('v', 6), w: keys('cw', 5),
        say: 'The value chain runs from <b>application to claim</b>. Money reaches the provider only at the end, after the care is recorded and claimed.',
        side: hd('Each step makes data') + li('Certification result, care plan, service record, claim.') +
          li('If the data does not match, the claim comes back unpaid.'),
        fx: function (a) { range(5).forEach(function (k) { a.later(k * 300, function () { a.send($('v' + k), $('v' + (k + 1)), '▪'); }); }); } },
      { at: ['# Takeaway', 'Everyone 40+ pays in; a certified need unlocks services'], on: keys('v', 6), w: keys('cw', 5), moral: true,
        say: 'Long-term care insurance pools money from <b>everyone 40+</b> and taxes; a <b>certified care need</b> decides who can use it.',
        side: hd('Remember') + li('Insurer = municipality.') + li('Funding = 50% premiums + 50% taxes.') + li('Copay = 10%, 20% or 30%.') }
    ]
  }));

  /* ======================= 2. Getting certified ======================= */
  /* levels: [label, monthly limit in units, minutes from, tone] — limits for home services, as of 2026 */
  var CT_LV = [['Support 1', 5032, '25–32', 'gray'], ['Support 2', 10531, '32–50', 'gray'], ['Care 1', 16765, '32–50', 'blue'],
    ['Care 2', 19705, '50–70', 'blue'], ['Care 3', 27048, '70–90', 'purple'], ['Care 4', 30938, '90–110', 'purple'], ['Care 5', 36217, '110+', 'red']];
  var CT_MIN = 58, CT_LEVEL = 3;                 /* Mrs. Sato: estimated 58 minutes a day → Care 2 */
  var CT_LIMIT = CT_LV[CT_LEVEL][1], CT_PLAN = 21000, CT_OVER = CT_PLAN - CT_LIMIT;
  var CT_COPAY = CT_LIMIT * 10 / 10, CT_FULL = CT_OVER * 10, CT_PAY = CT_COPAY + CT_FULL;
  if (CT_LIMIT !== 19705 || CT_OVER !== 1295 || CT_COPAY !== 19705 || CT_FULL !== 12950 || CT_PAY !== 32655 ||
    CT_MIN < 50 || CT_MIN >= 70 || CT_LV.length !== 7) throw new Error('ec-certify: data');
  var CT_PX = 1 / 120;
  var CT_FLOW = [['Apply', 'city office', 'blue'], ['Home visit', '74 items', 'green'], ['Doctor', 'written opinion', 'green'],
    ['1st judgement', 'computer', 'amber'], ['2nd judgement', 'expert committee', 'purple'], ['Result', 'care level', 'red']];
  begin();
  S.push(lesson({
    level: 'core', id: 'ec-certify', title: 'Getting Certified: The Seven Care Levels', pillar: 'Eligibility', file: 'certify.md',
    tag: 'A home visit, a doctor’s opinion and two judgements set one of <b>seven care levels</b>, and the level sets a monthly budget.',
    notes: [
      '# Getting certified (要介護認定)',
      'The person or family applies at the city office',
      '',
      '# Two inputs',
      '- Home visit: an assessor checks 74 items',
      '- A written opinion from the family doctor',
      '',
      '# Two judgements',
      '- 1st: a computer estimates care minutes per day',
      '- 2nd: an expert committee decides the level',
      '- The result comes in principle within 30 days',
      '',
      '# Seven levels',
      '- Support 1–2 (要支援): prevention services',
      '- Care 1–5 (要介護): care services',
      '- Or “not eligible” (非該当)',
      '',
      '# Monthly limit for home services',
      'Support 1: 5,032 units … Care 5: 36,217 units',
      'Above the limit the user pays 100%',
      '',
      '# Renewal',
      'The level is reviewed again after a set period',
      '',
      '# Takeaway',
      'The level sets the budget, not the services'
    ],
    wires: range(5).map(function (k) { return W('fw' + k, 'M 230 ' + (82 + k * 54) + ' L 230 ' + (94 + k * 54), {}); }).join(''),
    html:
      CT_FLOW.map(function (c, k) { return node('s' + k, 60, 40 + k * 54, 340, 42, c[0], c[1], c[2]); }).join('') +
      card('vis', 20, 40, 420, hd('Home visit: 74 items (examples)') + li('Moving: turning in bed, standing up, walking') +
        li('Daily life: eating, toilet, bathing, dressing') + li('Mind: memory, understanding, behaviour') +
        li('Medical care: drips, wound care, catheter'), 'green') +
      card('doc', 20, 254, 420, hd('Doctor’s opinion (主治医意見書)') + li('Illnesses, how stable they are, dementia, what care is needed'), 'green') +
      big('min', 20, 50, 420, f('{0} min/day', CT_MIN), 'estimated care time (要介護認定等基準時間)', 'amber') +
      CT_LV.slice(2).map(function (l, k) {
        return blk('m' + k, 20 + k * 85, 160, 80, 56, l[2], l[0], l[3]);
      }).join('') +
      tag('cm', 20, 240, 420, 'Committee: doctors, nurses, social workers check the case', 'purple') +
      tag('cr', 20, 284, 420, f('Result: <b>{0}</b> · valid for a set period', CT_LV[CT_LEVEL][0]), 'red') +
      cap('lh', 20, 34, 420, 'Monthly limit for home services, in units') +
      CT_LV.map(function (l, k) { return barRow('l' + k, 20, 62 + k * 40, 80, Math.round(l[1] * CT_PX), 30, l[0], num(l[1]), l[3]); }).join('') +
      cap('oh', 20, 40, 420, f('Mrs. Sato, {0} · planned {1} units this month', CT_LV[CT_LEVEL][0], num(CT_PLAN))) +
      barRow('o0', 20, 80, 130, Math.round(CT_LIMIT / 120), 36, f('Within limit {0}', num(CT_LIMIT)), f('copay {0}', yen(CT_COPAY)), 'blue') +
      barRow('o1', 20, 130, 130, Math.round(CT_OVER / 120), 36, f('Over limit {0}', num(CT_OVER)), f('full price {0}', yen(CT_FULL)), 'red') +
      big('opay', 20, 200, 420, yen(CT_PAY), 'what Mrs. Sato pays this month (at ¥10 per unit, 10% copay)', 'red') +
      tag('ren', 20, 300, 420, 'Renewal: the level is checked again; it can go up or down', 'amber'),
    moral: 'The care level sets a monthly budget — the plan decides how to use it',
    reset: function (a) { mark(a, keys('m', 5), [], 'on'); mark(a, keys('s', 6), [], 'on'); },
    steps: [
      { at: ['# Getting certified (要介護認定)', 'The person or family applies at the city office'], on: ['s0'],
        say: 'Insurance pays only after <b>certification</b>. Mrs. Sato’s daughter applies at the <b>city office</b>.',
        side: hd('Who can apply') + li('The person, the family, or a care manager or support center on their behalf.') +
          li('The application needs the insurance card (介護保険被保険者証).'), fx: function (a) { mark(a, ['s0'], ['s0'], 'on'); } },
      { at: ['# Two inputs', '- Home visit: an assessor checks 74 items'], on: ['vis'],
        say: 'An <b>assessor</b> visits the home and checks <b>74 items</b>: moving, daily life, memory and medical care.',
        side: hd('The home visit (認定調査)') + li('Done by city staff or a trusted agency.') +
          li('It records what the person <b>can actually do</b>, not the diagnosis.') + li('Notes explain anything unusual.') },
      { at: ['- A written opinion from the family doctor'], on: ['vis', 'doc'],
        say: 'The <b>family doctor</b> writes an opinion: illnesses, how stable they are, and signs of dementia.',
        side: hd('Two views of one person') + li('The assessor sees daily life.') + li('The doctor sees the illness.') +
          li('Both go to the judgement.') },
      { at: ['# Two judgements', '- 1st: a computer estimates care minutes per day'], on: ['min'].concat(keys('m', 5)),
        say: f('A computer turns the answers into <b>estimated care minutes per day</b>. Mrs. Sato: <b>{0} minutes</b>, in the {1} band.', CT_MIN, CT_LV[CT_LEVEL][0]),
        side: hd('First judgement (一次判定)') + li('Not real minutes of care: a <b>measure of need</b>, based on national data.') +
          li('Each band of minutes maps to a level.') + li('Support 2 and Care 1 share a band; stability and dementia decide.'),
        fx: function (a) { mark(a, ['m1'], ['m1'], 'on'); } },
      { at: ['- 2nd: an expert committee decides the level', '- The result comes in principle within 30 days'], on: ['min', 'cm', 'cr'].concat(keys('m', 5)),
        say: f('An <b>expert committee</b> reads the computer result, the assessor’s notes and the doctor’s opinion, then decides: <b>{0}</b>.', CT_LV[CT_LEVEL][0]),
        side: hd('Second judgement (二次判定)') + li('The committee (介護認定審査会) can move the level up or down.') +
          li('The city sends the result, in principle within <b>30 days</b> of the application.'),
        fx: function (a) { mark(a, ['m1'], ['m1'], 'on'); a.flash($('cr')); } },
      { at: ['# Seven levels', '- Support 1–2 (要支援): prevention services', '- Care 1–5 (要介護): care services', '- Or “not eligible” (非該当)'],
        on: keys('s', 6), w: keys('fw', 5),
        say: 'There are <b>seven levels</b>: Support 1–2 for light needs and Care 1–5 for heavier needs. Some people are found not eligible.',
        side: hd('Seven levels') + li('<b>要支援 1–2</b>: prevention services, planned by the community support center.') +
          li('<b>要介護 1–5</b>: care services, planned by a care manager.') + li('<b>非該当</b>: not eligible; city prevention programmes remain.'),
        fx: function (a) { mark(a, ['s5'], ['s5'], 'on'); } },
      { at: ['# Monthly limit for home services', 'Support 1: 5,032 units … Care 5: 36,217 units'], on: ['lh'].concat(rows('l', 7)),
        say: f('Each level has a <b>monthly limit</b> for home services, from {0} to {1} units.', num(CT_LV[0][1]), num(CT_LV[6][1])),
        side: hd('Limit (区分支給限度基準額)') + li('A budget in units, not a list of services.') +
          li(f('{0}: {1} units ≈ {2} at ¥10 per unit.', CT_LV[CT_LEVEL][0], num(CT_LIMIT), yen(CT_LIMIT * 10))) +
          li('Facility stays are priced per day instead.'), fx: function (a) { a.flash($('l' + CT_LEVEL)); } },
      { at: ['Above the limit the user pays 100%'], on: ['oh', 'opay'].concat(rows('o', 2)),
        say: f('Mrs. Sato’s plan uses {0} units, {1} over her limit. Inside the limit she pays 10%; the extra <b>{1} units are full price</b>.', num(CT_PLAN), num(CT_OVER)),
        side: hd('Over the limit') + li(f('Within: {0} units × ¥10 × 10% = {1}.', num(CT_LIMIT), yen(CT_COPAY))) +
          li(f('Over: {0} units × ¥10 = {1}, all paid by her.', num(CT_OVER), yen(CT_FULL))) +
          li('A care manager usually plans to stay within the limit.') },
      { at: ['# Renewal', 'The level is reviewed again after a set period', '# Takeaway', 'The level sets the budget, not the services'],
        on: ['ren'].concat(keys('s', 6)), w: keys('fw', 5), moral: true,
        say: 'The level is <b>reviewed again</b> after a set period, or sooner if health changes. The level sets the budget; the plan decides how to use it.',
        side: hd('Remember') + li('Apply → visit + doctor → computer → committee → level.') +
          li('Seven levels, each with a monthly limit.') + li('Above the limit: 100% paid by the user.') }
    ]
  }));

  /* ======================= 3. Service types ======================= */
  /* Hidamari Care (fictional) — example units, not official prices */
  var SV_HH_UNITS = 390, SV_HH_VISITS = 900;          /* home-help visits in a month */
  var SV_DS_UNITS = 750, SV_DS_DAYS = 22, SV_DS_USERS = 25;  /* day service: users per day */
  var SV_HH_TOTAL = SV_HH_UNITS * SV_HH_VISITS, SV_DS_TOTAL = SV_DS_UNITS * SV_DS_DAYS * SV_DS_USERS;
  var SV_TOTAL = SV_HH_TOTAL + SV_DS_TOTAL, SV_YEN = SV_TOTAL * 10;
  if (SV_HH_TOTAL !== 351000 || SV_DS_TOTAL !== 412500 || SV_TOTAL !== 763500 || SV_YEN !== 7635000) throw new Error('ec-services: data');
  begin();
  S.push(lesson({
    level: 'core', id: 'ec-services', title: 'Service Types: Home, Day and Facility', pillar: 'Services', file: 'services.md',
    tag: 'Care comes <b>to the home</b>, happens <b>at a day centre</b>, or is given <b>in a facility</b>; each is priced in units.',
    notes: [
      '# Three ways to receive care',
      '',
      '# At home (訪問)',
      '- Home help: personal care and housework',
      '- Home nursing: a nurse visits',
      '- Visiting bath and visiting rehab',
      '',
      '# Day and short stay (通所・短期入所)',
      '- Day service: meals, bathing, activities',
      '- Day rehab: exercise at a rehab facility',
      '- Short stay: a few nights so the family can rest',
      '',
      '# Facilities (施設)',
      '- Intensive care home (特養): mainly Care 3 and above',
      '- Health facility for the elderly (老健): rehab to go home',
      '- Care-medical facility (介護医療院): long-term medical care',
      '- Residents pay their own meals and housing',
      '',
      '# Who runs them',
      '- Social welfare corporations run intensive care homes',
      '- Companies and NPOs run many home and day services',
      '',
      '# How a provider earns',
      'Units per visit or per day × price per unit',
      '',
      '# Takeaway',
      'Most people receive care at home, not in facilities'
    ],
    wires: W('hw', 'M 150 140 L 150 196', {}) + W('dw0', 'M 110 252 L 250 252', {}) + W('dw1', 'M 250 270 L 110 270', {}),
    html:
      blk('h0', 20, 40, 135, 50, 'At home', '訪問', 'blue') + blk('h1', 162, 40, 135, 50, 'Day / short stay', '通所・短期入所', 'green') +
      blk('h2', 305, 40, 135, 50, 'Facility', '施設', 'purple') +
      node('help', 20, 100, 260, 40, 'Helper · nurse · therapist', 'goes to the home', 'blue') +
      node('home', 20, 196, 90, 70, 'Home', 'Mr. Tanaka', 'gray') +
      node('day', 250, 230, 190, 60, 'Day centre', '09:30–16:30', 'green') +
      card('hs', 20, 290, 420, hd('Home services (examples)') + li('Home help: bathing, toilet, meals, cleaning, shopping') +
        li('Home nursing: medicine, wounds, care at the end of life'), 'blue') +
      card('ds', 20, 300, 420, hd('Day and short stay') + li('Day service: lunch, bath, exercise, friends; a bus picks up and drops off') +
        li('Short stay: a few nights in a facility while the family rests'), 'green') +
      card('f0', 20, 104, 420, hd('Intensive care home (特別養護老人ホーム)') + li('Long-term home; new residents mainly <b>Care 3 and above</b>'), 'purple') +
      card('f1', 20, 194, 420, hd('Health facility for the elderly (介護老人保健施設)') + li('Rehab after hospital, aiming to <b>return home</b>'), 'purple') +
      card('f2', 20, 284, 420, hd('Care-medical facility (介護医療院)') + li('For people who need <b>medical care</b> for a long time'), 'purple') +
      tag('meal', 20, 104, 420, 'Facility residents pay meals and housing themselves (with help for low incomes)', 'amber') +
      card('who', 20, 104, 420, hd('Who runs them') + li('<b>Social welfare corporations</b> (社会福祉法人): non-profit, run intensive care homes') +
        li('<b>Companies, NPOs, medical corporations</b>: many home and day services, private care homes') +
        li('Every provider needs a licence (指定) from the prefecture or city'), 'gray') +
      cap('eh', 20, 40, 420, 'Hidamari Care (fictional) · one month · example units') +
      barRow('e0', 20, 80, 120, Math.round(SV_HH_TOTAL / 1500), 36, 'Home help', num(SV_HH_TOTAL), 'blue') +
      barRow('e1', 20, 130, 120, Math.round(SV_DS_TOTAL / 1500), 36, 'Day service', num(SV_DS_TOTAL), 'green') +
      tag('ef0', 20, 190, 420, f('Home help: {0} visits × {1} units', num(SV_HH_VISITS), SV_HH_UNITS), 'blue') +
      tag('ef1', 20, 226, 420, f('Day service: {0} users × {1} days × {2} units', SV_DS_USERS, SV_DS_DAYS, SV_DS_UNITS), 'green') +
      big('et', 20, 270, 420, yen(SV_YEN), f('{0} units × ¥10 · copays + claims', num(SV_TOTAL)), 'gray'),
    moral: 'Most people receive care at home — facilities are for the heaviest needs',
    steps: [
      { at: ['# Three ways to receive care'], on: ['h0', 'h1', 'h2'],
        say: 'Care services come in <b>three shapes</b>: care that comes to the home, care at a centre during the day, and life in a facility.',
        side: hd('The menu') + li('The user, family and care manager choose services that fit the care level and the budget.') +
          li('Every service has its own price in units.') },
      { at: ['# At home (訪問)', '- Home help: personal care and housework', '- Home nursing: a nurse visits'], on: ['h0', 'help', 'home', 'hs'], w: ['hw'],
        say: 'In <b>home services</b>, staff travel: a <b>helper</b> for personal care and housework, a <b>nurse</b> for medical care.',
        side: hd('Home help (訪問介護)') + li('<b>Personal care</b> (身体介護): bathing, toilet, eating.') +
          li('<b>Daily-life help</b> (生活援助): cleaning, cooking, shopping.') + li('Priced by type and length of the visit.'),
        fx: function (a) { a.send($('help'), $('home'), 'visit'); } },
      { at: ['- Visiting bath and visiting rehab'], on: ['h0', 'help', 'home', 'hs'], w: ['hw'],
        say: 'Other teams visit too: a <b>bath team</b> brings a portable tub, and <b>therapists</b> give rehab at home.',
        side: hd('More home services') + li('Visiting bath (訪問入浴): three staff and a portable tub.') +
          li('Visiting rehab (訪問リハ): physical or occupational therapy.') + li('Equipment rental: beds, wheelchairs, handrails.'),
        fx: function (a) { a.send($('help'), $('home'), 'bath'); a.later(700, function () { a.send($('help'), $('home'), 'rehab'); }); } },
      { at: ['# Day and short stay (通所・短期入所)', '- Day service: meals, bathing, activities', '- Day rehab: exercise at a rehab facility'],
        on: ['h1', 'home', 'day', 'ds'], w: ['dw0', 'dw1'],
        say: 'With a <b>day service</b>, a bus takes Mr. Tanaka to a centre for lunch, a bath and exercise, and brings him home.',
        side: hd('Day services') + li('<b>Day service</b> (通所介護): care, meals, activities.') +
          li('<b>Day rehab</b> (通所リハ): at a health facility or clinic, with therapists.') + li('Priced per day, by hours and care level.'),
        fx: function (a) { a.send($('home'), $('day'), 'bus 09:30'); a.later(900, function () { a.send($('day'), $('home'), 'bus 16:30'); }); } },
      { at: ['- Short stay: a few nights so the family can rest'], on: ['h1', 'home', 'day', 'ds'], w: ['dw0'],
        say: '<b>Short stay</b> gives the family a break: the person stays a few nights in a facility, then returns home.',
        side: hd('Respite') + li('Many families care while working; short stay keeps home care going.') +
          li('Also used when the carer is ill or away.') },
      { at: ['# Facilities (施設)', '- Intensive care home (特養): mainly Care 3 and above', '- Health facility for the elderly (老健): rehab to go home', '- Care-medical facility (介護医療院): long-term medical care'],
        on: ['h2', 'f0', 'f1', 'f2'],
        say: 'There are three <b>insurance facilities</b>: the intensive care home, the health facility for rehab, and the care-medical facility.',
        side: hd('Three facility types') + li('<b>特養</b>: a home for life, mostly for Care 3+.') +
          li('<b>老健</b>: a bridge from hospital back home.') + li('<b>介護医療院</b>: care plus daily medical care, since 2018.') },
      { at: ['- Residents pay their own meals and housing'], on: ['h2', 'meal', 'f1', 'f2'],
        say: 'Insurance pays for the <b>care</b>. Residents pay their own <b>meals and housing</b>, with support for low incomes.',
        side: hd('What a resident pays') + li('Copay for care (10–30%).') + li('Meals and room (食費・居住費).') +
          li('Private care homes and serviced housing are not insurance facilities; residents there use services on top of rent.') },
      { at: ['# Who runs them', '- Social welfare corporations run intensive care homes', '- Companies and NPOs run many home and day services'], on: ['who'],
        say: 'Non-profit <b>social welfare corporations</b> run intensive care homes; <b>companies</b> and NPOs run many home and day services.',
        side: hd('A regulated market') + li('Anyone licensed can open home or day services.') +
          li('Prices are the same national units for all, so providers compete on quality, staff and location.') },
      { at: ['# How a provider earns', 'Units per visit or per day × price per unit'], on: ['eh', 'ef0', 'ef1', 'et'].concat(rows('e', 2)),
        say: f('A provider earns <b>units per visit or per day</b>. Hidamari Care’s month: {0} units ≈ <b>{1}</b>.', num(SV_TOTAL), yen(SV_YEN)),
        side: hd('Revenue = volume × units') + li('Home help: more visits per helper per day.') +
          li('Day service: more users per day, up to capacity.') + li('About 10% comes as copays; the rest by claim.') },
      { at: ['# Takeaway', 'Most people receive care at home, not in facilities'], on: ['h0', 'h1', 'h2', 'help', 'home', 'day'], w: ['hw', 'dw0', 'dw1'], moral: true,
        say: 'Far more people use <b>home and day services</b> than live in facilities. Japan’s policy is to support life <b>at home</b> as long as possible.',
        side: hd('Remember') + li('Home: helpers, nurses, bath, rehab.') + li('Day: day service, day rehab, short stay.') +
          li('Facility: 特養, 老健, 介護医療院.') }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ec-ltci': {
      facts: [['Insurer (保険者)', 'Each municipality, or a group of them; it collects Category 1 premiums and certifies needs'],
        ['Category 1 / 2', '65+ / 40–64 with health insurance; Category 2 only for 16 specified diseases'],
        ['Funding', '50% premiums, 50% taxes (home benefits: state 25%, prefecture 12.5%, municipality 12.5%)'],
        ['Copay (自己負担)', '10% for most; 20% or 30% for higher-income people 65+'],
        ['Plan period', 'Cities set the Category 1 premium in a 3-year plan (2024–2026, then 2027–2029)']],
      pitfalls: ['Thinking the national government is the insurer: it sets the rules, but the municipality runs the insurance.',
        'Assuming anyone 40+ can use services: Category 2 people need a specified disease.',
        'Calling units yen: a unit is ¥10 only at the base rate; city areas pay more per unit.'],
      uses: ['A care software vendor needs these rules to compute copays and claims.',
        'An HR team explains to employees in their 40s why a care premium appears on the payslip.',
        'A city plans its next 3-year premium from expected service use.'],
      interview: [{ q: 'Who pays for long-term care in Japan?', a: 'Half from premiums (everyone 65+, and 40–64 through health insurance), half from national, prefectural and municipal taxes; the user pays a 10–30% copay on top.' },
        { q: 'Why does a 50-year-old with a broken leg not get care insurance services?', a: 'Category 2 members (40–64) qualify only when the need comes from one of 16 specified age-related diseases; other causes go through other systems.' }]
    },
    'ec-certify': {
      facts: [['Certification (要介護認定)', 'Decides if and how much care a person needs; done by the municipality'],
        ['Home visit (認定調査)', '74 basic items on movement, daily life, cognition, behaviour and medical care'],
        ['Doctor’s opinion (主治医意見書)', 'Written by the person’s doctor; input to both judgements'],
        ['1st / 2nd judgement', 'Computer estimate of care minutes / expert committee decision'],
        ['Monthly limit (区分支給限度基準額)', 'Home-service budget in units per level, e.g. Care 2 = 19,705']],
      pitfalls: ['Treating the estimated minutes as real care time: they are a measure of need.',
        'Expecting a diagnosis alone to set the level: what counts is what the person can do.',
        'Forgetting renewal: an expired certification means services are not covered.'],
      uses: ['A care manager helps a family prepare for the home visit so the real daily situation is seen.',
        'A provider checks each user’s level and valid period before the month starts.',
        'A city tracks how long certification takes against the 30-day rule.'],
      interview: [{ q: 'What happens if a care plan goes over the monthly limit?', a: 'Units within the limit get the normal copay; units above it are paid in full by the user, so care managers usually plan within the limit.' },
        { q: 'What are the two judgements?', a: 'A computer first estimates care minutes from the 74 survey items and the doctor’s opinion; then an expert committee reviews the case and decides the final level.' }]
    },
    'ec-services': {
      facts: [['Home help (訪問介護)', 'Personal care and daily-life help in the home'],
        ['Day service (通所介護)', 'A day at a centre: transport, meals, bath, activities'],
        ['Short stay (短期入所)', 'A few nights in a facility to give the family a rest'],
        ['特養 / 老健 / 介護医療院', 'Long-term home / rehab to go home / care with medical care'],
        ['Licence (指定)', 'Every provider is designated by the prefecture or municipality']],
      pitfalls: ['Mixing up private care homes (有料老人ホーム) with insurance facilities: they are housing with care added.',
        'Assuming insurance pays meals and rooms in facilities: residents pay those themselves.',
        'Forgetting that new intensive-care-home residents are mainly Care 3 and above.'],
      uses: ['A family compares home help, day service and short stay to keep a parent at home.',
        'A provider decides whether to add a day service to its home-help business.',
        'A software team designs different screens for visit-based and day-based services.'],
      interview: [{ q: 'What is the difference between 特養 and 老健?', a: '特養 is a long-term home, mainly for Care 3 and above; 老健 gives rehab after hospital with the aim of returning home.' },
        { q: 'How does a day service earn money?', a: 'It is paid units per user per day (by hours and care level), plus add-ons, times the regional unit price; about 10% comes from copays and the rest by monthly claim.' }]
    }
  });
})();
