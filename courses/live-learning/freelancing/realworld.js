/* Freelancing & Consulting track: Real world lessons (level 'pro'): invoicing a client in Japan, the risk of
 * one big client, and a consulting engagement from first call to referral. Stage is 800 x 450 px; NOTES panel
 * lines are found by key (notes().at). Every number on stage comes from the fixed data at the top of each
 * lesson, with checks that throw. Every step paints its visible items; jumping replays the steps.
 * Classes and ids start with fz4- (CSS: realworld.css; shared fz- pieces in core.css).
 * People, companies and figures are fictional examples. Japanese tax and law points are general education
 * as of 2026, not tax or legal advice: check the official sources (National Tax Agency, JFTC, MHLW). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var F = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (rows, name) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (ids) {
    var all = ids.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      a.hide(all.filter(function (x) { return on.indexOf(x) < 0; }));
      if (on.length) a.show(on);
    };
  };

  var S = [];

  /* ======================= 10. Invoicing a Client in Japan ======================= */
  var ji = notes([
    ['h', '# Invoicing a Client in Japan'],
    ['h2', 'General education as of 2026: check the official sources'],
    ['', ''],
    ['inv', '# The invoice (請求書)'],
    ['inv1', '- Who, what, how much, and when to pay'],
    ['tno', '- Registration number: T + 13 digits'],
    ['tno1', '  (qualified invoice system since 1 Oct 2023)'],
    ['ct', '- Consumption tax 10%, shown separately'],
    ['', ''],
    ['wh', '# Withholding tax (源泉徴収)'],
    ['wh1', '- For some fees (design, writing, lectures…)'],
    ['wh2', '- 10.21% up to ¥1M per payment, 20.42% above'],
    ['wh3', '- The client pays it to the tax office for you'],
    ['', ''],
    ['pay', '# Getting paid'],
    ['pay1', '- 月末締め翌月末払い is common'],
    ['fa', '- Freelance Act (from 1 Nov 2024):'],
    ['fa1', '  terms in writing, paid within 60 days of delivery'],
    ['', ''],
    ['tax', '# At tax time'],
    ['tax1', '- Final tax return (確定申告): mid-Feb to 15 Mar'],
    ['tax2', '- Withheld tax counts toward your income tax'],
    ['src', '- Check: National Tax Agency (国税庁), JFTC, MHLW']
  ], 'japan-invoice');
  var JI_FEE = 300000, JI_CT = 0.10, JI_WH = 0.1021, JI_WINDOW = 60;
  var JI_TAX = Math.round(JI_FEE * JI_CT), JI_TOTAL = JI_FEE + JI_TAX;
  var JI_WHV = Math.floor(JI_FEE * JI_WH + 1e-6), JI_PAID = JI_TOTAL - JI_WHV;
  var JI_DAYS = (Date.UTC(2026, 4, 31) - Date.UTC(2026, 3, 10)) / 864e5;
  if (JI_TAX !== 30000 || JI_TOTAL !== 330000 || JI_WHV !== 30630 || JI_PAID !== 299370 || JI_DAYS !== 51 || JI_DAYS > JI_WINDOW) throw new Error('japan-invoice: data');
  var jiLine = function (id, cls, label, val) { return '<div class="fz-line ' + cls + ' hidden" id="' + id + '"><span>' + label + '</span><b>' + val + '</b></div>'; };
  var jiPct = function (d) { return (d / 70 * 100).toFixed(1) + '%'; };
  var jiPaint = painter('fz4-ji-inv fz4-ji-t fz4-ji-l1 fz4-ji-l2 fz4-ji-l3 fz4-ji-l4 fz4-ji-l5 fz4-ji-x fz4-ji-bank fz4-ji-tl fz4-ji-fa fz4-ji-tax fz4-ji-src fz4-ji-moral');
  var jiX = function (a, title, html, t) { a.text('fz4-ji-xh', title); a.set('fz4-ji-xt', html); tone(a, 'fz4-ji-x', t); };
  var JI_LINES = 'fz4-ji-inv fz4-ji-t fz4-ji-l1 fz4-ji-l2 fz4-ji-l3 fz4-ji-l4 fz4-ji-l5';
  S.push({
    level: 'pro', id: 'japan-invoice', title: 'Invoicing a Client in Japan', pillar: 'Japan', file: 'japan-invoice.md',
    tag: 'Registration number, consumption tax, <b>withholding</b> and payment dates: one invoice, step by step.',
    code: ji.code,
    html:
      I('fz4-ji-inv', 20, 24, '<div class="hd">請求書 <small>Invoice</small></div>' +
        '<div class="fz4-from"><b>Kenta Ito</b> (designer) → <b>Sakura Systems</b></div>' +
        '<div class="fz-line purple hidden" id="fz4-ji-t"><span>Registration no.</span><b>T1234567890123</b></div>' +
        '<div class="fz-line gray"><span>Logo design</span><b>' + yen(JI_FEE) + '</b></div>' +
        jiLine('fz4-ji-l1', 'gray', 'Consumption tax 10%', yen(JI_TAX)) +
        jiLine('fz4-ji-l2', 'blue fz4-tot', 'Total', yen(JI_TOTAL)) +
        jiLine('fz4-ji-l3', 'red', 'Withholding 10.21%', '−' + yen(JI_WHV)) +
        jiLine('fz4-ji-l4', 'green fz4-tot', 'Amount paid to you', yen(JI_PAID)) +
        jiLine('fz4-ji-l5', 'amber', 'Due date', '31 May'), { w: 340, cls: 'card gray fz4-inv hidden' }) +
      I('fz4-ji-x', 390, 24, '<div class="hd" id="fz4-ji-xh"></div><div class="fz4-x" id="fz4-ji-xt"></div>', { w: 390, cls: 'card blue hidden' }) +
      I('fz4-ji-bank', 390, 196, '<div class="fz-cap">Arrives in Kenta’s bank account</div><div class="fz-big">' + yen(JI_PAID) + '</div>', { w: 390, cls: 'card green hidden' }) +
      I('fz4-ji-tl', 390, 196, '<div class="hd" id="fz4-ji-tlh">Payment timeline</div><div class="fz4-win">' +
        '<div class="fz4-span hidden" id="fz4-ji-fa" style="left:0;width:' + jiPct(JI_WINDOW) + '"></div>' +
        '<span class="fz4-mkt" style="left:' + jiPct(JI_WINDOW) + '">' + F('day {d}', { d: JI_WINDOW }) + '</span>' +
        '<i class="fz4-mk blue" style="left:0"></i><span class="fz4-mkl fz4-l0" style="left:0">10 Apr delivery</span>' +
        '<i class="fz4-mk gray" style="left:' + jiPct(20) + '"></i><span class="fz4-mkt" style="left:' + jiPct(20) + '">30 Apr close</span>' +
        '<i class="fz4-mk green" style="left:' + jiPct(JI_DAYS) + '"></i><span class="fz4-mkl" style="left:' + jiPct(JI_DAYS) + '">' + F('31 May paid (day {d})', { d: JI_DAYS }) + '</span>' +
        '</div>', { w: 390, cls: 'card gray hidden' }) +
      I('fz4-ji-tax', 20, 300, '<div class="hd">At tax time</div><div class="fz-cap">Final tax return (確定申告), mid-February to 15 March:<br>' +
        F('the {w} withheld counts toward your income tax.', { w: yen(JI_WHV) }) + '</div>', { w: 340, cls: 'card purple hidden' }) +
      I('fz4-ji-src', 390, 312, '<span class="chip amber">National Tax Agency (国税庁)</span> <span class="chip amber">JFTC · MHLW</span>', { w: 390, cls: 'hidden' }) +
      moral('fz4-ji-moral', 'Know your numbers before the money arrives'),
    steps: [
      { line: ji.at('h', 'inv', 'inv1'), say: F('Kenta, a freelance designer, delivers a logo to Sakura Systems for <b>{f}</b>. Now he writes the invoice (請求書).', { f: yen(JI_FEE) }), run: function (a) {
        jiPaint(a, 'fz4-ji-inv fz4-ji-x'); jiX(a, 'An invoice says', 'Who did what, for how much, and when it must be paid.', 'blue');
      }, wait: 3600 },
      { line: ji.at('tno', 'tno1'), say: 'Under the <b>qualified invoice system</b> (since October 2023), a registered issuer shows a number: T plus 13 digits. It lets the client claim back the consumption tax.', run: function (a) {
        jiPaint(a, 'fz4-ji-inv fz4-ji-x fz4-ji-t'); a.flash('fz4-ji-t');
        jiX(a, 'Registration number', 'Registration is a choice. Many business clients prefer registered suppliers, because it affects the tax they can claim back.', 'purple');
      }, wait: 4200 },
      { line: ji.at('ct'), say: F('Add <b>consumption tax</b> at 10%, shown on its own line: {t}. The total is {s}.', { t: yen(JI_TAX), s: yen(JI_TOTAL) }), run: function (a) {
        jiPaint(a, 'fz4-ji-inv fz4-ji-x fz4-ji-t fz4-ji-l1 fz4-ji-l2');
        jiX(a, 'Consumption tax', 'The standard rate is 10%. Showing it separately keeps the invoice clear.', 'blue');
      }, wait: 3600 },
      { line: ji.at('wh', 'wh1', 'wh2', 'wh3'), say: F('Design fees paid to an individual are subject to <b>withholding tax</b>: 10.21% of the fee before tax, {w}. The client pays it to the tax office for Kenta.', { w: yen(JI_WHV) }), run: function (a) {
        jiPaint(a, 'fz4-ji-inv fz4-ji-x fz4-ji-t fz4-ji-l1 fz4-ji-l2 fz4-ji-l3'); a.flash('fz4-ji-l3');
        jiX(a, 'Withholding (源泉徴収)', F('Covered: fees such as design, writing and lectures; most programming work is not. When tax is shown separately, the base can be the fee without tax: {f} × 10.21% = {w}.', { f: yen(JI_FEE), w: yen(JI_WHV) }), 'red');
      }, wait: 4600 },
      { line: ji.at('wh3'), say: F('So Kenta receives <b>{p}</b>, not {t}. Planning cash with the gross total would leave a hole.', { p: yen(JI_PAID), t: yen(JI_TOTAL) }), run: function (a) {
        jiPaint(a, 'fz4-ji-inv fz4-ji-x fz4-ji-t fz4-ji-l1 fz4-ji-l2 fz4-ji-l3 fz4-ji-l4 fz4-ji-bank');
        a.send('fz4-ji-l4', 'fz4-ji-bank', '¥');
      }, wait: 3800 },
      { line: ji.at('pay', 'pay1'), say: 'Sakura Systems pays <b>月末締め翌月末払い</b>: April work is closed on 30 April and paid on 31 May.', run: function (a) {
        jiPaint(a, JI_LINES + ' fz4-ji-x fz4-ji-tl');
        jiX(a, 'Payment terms', 'Closed at month end, paid at the end of the next month. Put the due date on the invoice.', 'amber');
      }, wait: 3800 },
      { line: ji.at('fa', 'fa1'), say: F('The <b>Freelance Act</b> (from November 2024) requires clients to set out the terms in writing and to pay within 60 days of receiving the work. Day {d} is inside.', { d: JI_DAYS }), run: function (a) {
        jiPaint(a, JI_LINES + ' fz4-ji-x fz4-ji-tl fz4-ji-fa');
        jiX(a, 'Freelance Act', 'It covers work a business orders from a freelancer. Besides written terms and the 60-day limit, it bans some unfair practices.', 'green');
      }, wait: 4600 },
      { line: ji.at('tax', 'tax1', 'tax2'), say: 'The withheld tax is not lost: in the <b>final tax return</b> (確定申告, mid-February to 15 March) it counts toward Kenta’s income tax, and any overpayment comes back.', run: function (a) {
        jiPaint(a, JI_LINES + ' fz4-ji-x fz4-ji-tl fz4-ji-fa fz4-ji-tax');
        jiX(a, 'Keep records', 'Save every invoice and payment notice. Your accountant or tax software needs them.', 'purple');
      }, wait: 4400 },
      { line: ji.at('src', 'h2'), say: 'Rates and rules change. This is general education: <b>check the official sources</b>, or ask a tax accountant (税理士).', run: function (a) {
        jiPaint(a, JI_LINES + ' fz4-ji-x fz4-ji-tl fz4-ji-fa fz4-ji-tax fz4-ji-src');
        jiX(a, 'Before you rely on it', 'Read the current guidance from the National Tax Agency, and the Freelance Act pages of the JFTC and MHLW.', 'amber');
      }, wait: 3800 },
      { say: 'Know your <b>numbers</b> before the money arrives.', run: function (a) {
        jiPaint(a, JI_LINES + ' fz4-ji-x fz4-ji-tl fz4-ji-fa fz4-ji-tax fz4-ji-src fz4-ji-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 11. One Big Client Is a Risk ======================= */
  var cm = notes([
    ['h', '# One Big Client Is a Risk'],
    ['h2', 'Your income is only as safe as your biggest client'],
    ['', ''],
    ['now', '# Aiko’s month (example)'],
    ['now1', '- A ¥500k · B ¥150k · C ¥100k = ¥750k'],
    ['now2', '- Costs ¥450k · A is 67% of revenue'],
    ['', ''],
    ['what', '# What if A stops?'],
    ['what1', '- Revenue ¥250k: −¥200k every month'],
    ['rule', '- Rule of thumb: no client above 40–50%'],
    ['', ''],
    ['fix', '# Rebalance'],
    ['fix1', '- A becomes a retainer: ¥300k for 30 h'],
    ['fix2', '- Grow B and C, add D through a referral'],
    ['mix', '- New mix ¥800k, biggest client 38%'],
    ['test', '- Lose A now: ¥500k still covers costs'],
    ['', ''],
    ['dash', '# Check every month'],
    ['dash1', '- Biggest client share'],
    ['dash2', '- Pipeline value · months of runway']
  ], 'client-mix');
  var CM_NAME = ['A · Hoshino Logistics', 'B · Kumo Design', 'C · Sakura Systems', 'D · Mori Clinic'];
  var CM_TONE = ['blue', 'purple', 'amber', 'green'];
  var CM_BEFORE = [500, 150, 100, 0], CM_AFTER = [300, 200, 150, 150], CM_COST = 450, CM_SAVE = 1200, CM_RET_H = 30;
  var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
  var share = function (v, k) { return Math.round(v[k] / sum(v) * 100); };
  var CM_LOSE_B = sum(CM_BEFORE) - CM_BEFORE[0], CM_LOSE_A = sum(CM_AFTER) - CM_AFTER[0];
  var CM_RET_RATE = CM_AFTER[0] * 1000 / CM_RET_H;
  if (sum(CM_BEFORE) !== 750 || share(CM_BEFORE, 0) !== 67 || CM_LOSE_B - CM_COST !== -200 || CM_SAVE / (CM_COST - CM_LOSE_B) !== 6 ||
    sum(CM_AFTER) !== 800 || share(CM_AFTER, 0) !== 38 || CM_LOSE_A !== 500 || CM_LOSE_A - CM_COST !== 50 || CM_RET_RATE !== 10000) throw new Error('client-mix: data');
  var CM_PX = 0.7; /* px per ¥1k */
  var kY = function (v) { return (v < 0 ? '−¥' : '¥') + Math.abs(v) + 'k'; };
  var cmSegs = CM_NAME.map(function (n, k) {
    return '<div class="fz4-seg ' + CM_TONE[k] + ' hidden" id="fz4-cm-s' + k + '" style="left:0;width:0"></div>';
  }).join('');
  var cmBar = function (a, vals, keep) {
    var x = 0;
    vals.forEach(function (v, k) {
      var id = 'fz4-cm-s' + k;
      if (!v || (keep && keep.indexOf(k) < 0)) { a.hide(id); return; }
      a.show(id); a.css(id, 'left', Math.round(x * CM_PX) + 'px'); a.css(id, 'width', Math.round(v * CM_PX) + 'px');
      a.text(id, CM_NAME[k].charAt(0) + ' ' + kY(v)); x += v;
    });
  };
  var cmList = function (a, vals, gone) {
    var tot = sum(vals);
    vals.forEach(function (v, k) {
      var id = 'fz4-cm-c' + k;
      if (!v) { a.hide(id); return; }
      a.show(id); a.text('fz4-cm-v' + k, kY(v) + ' · ' + Math.round(v / tot * 100) + '%');
      a.rm(id, 'fz4-ghost'); if (gone === k) a.add(id, 'fz4-ghost');
    });
  };
  var cmMet = function (a, top, res, extra, t) {
    a.set('fz4-cm-m0', top); a.set('fz4-cm-m1', res); a.text('fz4-cm-m2', extra); tone(a, 'fz4-cm-ml', t);
  };
  var cmPaint = painter('fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule fz4-cm-dash fz4-cm-moral fz4-cm-c0 fz4-cm-c1 fz4-cm-c2 fz4-cm-c3');
  S.push({
    level: 'pro', id: 'client-mix', title: 'One Big Client Is a Risk', pillar: 'Strategy', file: 'client-mix.md',
    tag: 'When one client pays most of your bills, their budget cut becomes your crisis. <b>Spread the risk.</b>',
    code: cm.code,
    html:
      I('fz4-cm-bar', 20, 26, '<div class="hd" id="fz4-cm-bh">Aiko’s monthly revenue</div><div class="fz4-rev" style="width:' + Math.round(1000 * CM_PX) + 'px">' + cmSegs +
        '<div class="fz4-cost" style="left:' + Math.round(CM_COST * CM_PX) + 'px"><span>' + F('costs {c}', { c: kY(CM_COST) }) + '</span></div></div>',
        { w: 760, cls: 'card gray hidden' }) +
      I('fz4-cm-list', 20, 146, '<div class="hd">Clients</div>' + CM_NAME.map(function (n, k) {
        return '<div class="fz-line ' + CM_TONE[k] + ' hidden" id="fz4-cm-c' + k + '"><span>' + n + '</span><b id="fz4-cm-v' + k + '"></b></div>';
      }).join(''), { w: 360, cls: 'card gray hidden' }) +
      I('fz4-cm-met', 400, 146, '<div class="hd">Health check</div>' +
        '<div class="fz-line gray"><span>Biggest client</span><b id="fz4-cm-m0"></b></div>' +
        '<div class="fz-line green fz-hi" id="fz4-cm-ml"><span>Revenue − costs</span><b id="fz4-cm-m1"></b></div>' +
        '<div class="fz-cap" id="fz4-cm-m2" style="margin-top:6px"></div>', { w: 380, cls: 'card blue hidden' }) +
      I('fz4-cm-rule', 400, 296, '<span class="chip amber">Rule of thumb: no client above 40–50%</span>', { w: 380, cls: 'hidden' }) +
      I('fz4-cm-dash', 20, 300, '<div class="hd">Monthly check</div><div class="fz-cap">biggest client share · pipeline value · months of runway</div>', { w: 360, cls: 'card purple hidden' }) +
      moral('fz4-cm-moral', 'No single client should be able to sink you'),
    steps: [
      { line: cm.at('h', 'now', 'now1'), say: F('Aiko, an independent consultant, has three clients: <b>{t}</b> a month against {c} of costs.', { t: kY(sum(CM_BEFORE)), c: kY(CM_COST) }), run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list'); cmBar(a, CM_BEFORE); cmList(a, CM_BEFORE);
        a.text('fz4-cm-bh', 'Aiko’s monthly revenue');
      }, wait: 3600 },
      { line: cm.at('now2'), say: F('Client A pays <b>{s}%</b> of everything. It feels great: one invoice covers most of the bills.', { s: share(CM_BEFORE, 0) }), run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met'); cmBar(a, CM_BEFORE); cmList(a, CM_BEFORE);
        cmMet(a, share(CM_BEFORE, 0) + '%', kY(sum(CM_BEFORE) - CM_COST), 'Comfortable, for now.', 'green');
        a.flash('fz4-cm-s0');
      }, wait: 3600 },
      { line: cm.at('what', 'what1'), say: F('What if A’s new manager cuts outside spending? Revenue falls to {r}: <b>{d}</b> every month. Savings of {s} last {m} months.', { r: kY(CM_LOSE_B), d: kY(CM_LOSE_B - CM_COST), s: kY(CM_SAVE), m: CM_SAVE / (CM_COST - CM_LOSE_B) }), run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met'); cmBar(a, CM_BEFORE, [1, 2]); cmList(a, CM_BEFORE, 0);
        a.text('fz4-cm-bh', 'What if A stops?');
        cmMet(a, share(CM_BEFORE, 0) + '%', kY(CM_LOSE_B - CM_COST), F('Savings last {m} months.', { m: CM_SAVE / (CM_COST - CM_LOSE_B) }), 'red');
      }, wait: 4200 },
      { line: cm.at('rule'), say: 'A common <b>rule of thumb</b>: keep any one client under about 40–50% of revenue, so losing it hurts but does not sink you.', run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule'); cmBar(a, CM_BEFORE, [1, 2]); cmList(a, CM_BEFORE, 0);
        cmMet(a, share(CM_BEFORE, 0) + '%', kY(CM_LOSE_B - CM_COST), F('Savings last {m} months.', { m: CM_SAVE / (CM_COST - CM_LOSE_B) }), 'red');
      }, wait: 3800 },
      { line: cm.at('fix', 'fix1'), say: F('So Aiko rebalances before trouble comes. A becomes a <b>retainer</b>: {r} a month for {h} hours of advice, {p} an hour.', { r: kY(CM_AFTER[0]), h: CM_RET_H, p: yen(CM_RET_RATE) }), run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule');
        var mid = [CM_AFTER[0], CM_BEFORE[1], CM_BEFORE[2], 0];
        cmBar(a, mid); cmList(a, mid); a.text('fz4-cm-bh', 'Rebalancing');
        cmMet(a, share(mid, 0) + '%', kY(sum(mid) - CM_COST), 'A is smaller but steady.', 'green');
      }, wait: 4000 },
      { line: cm.at('fix2'), say: 'She grows <b>B and C</b> with follow-on work and wins <b>D</b>, a clinic, through a referral from C.', run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule');
        cmBar(a, CM_AFTER); cmList(a, CM_AFTER); a.text('fz4-cm-bh', 'Rebalancing');
        cmMet(a, share(CM_AFTER, 0) + '%', kY(sum(CM_AFTER) - CM_COST), 'Four clients, one pipeline.', 'green');
        a.send('fz4-cm-c2', 'fz4-cm-c3', 'referral');
      }, wait: 3800 },
      { line: cm.at('mix'), say: F('The new mix: {t} a month, and the biggest client is only <b>{s}%</b>.', { t: kY(sum(CM_AFTER)), s: share(CM_AFTER, 0) }), run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule');
        cmBar(a, CM_AFTER); cmList(a, CM_AFTER); a.text('fz4-cm-bh', 'Aiko’s new monthly revenue');
        cmMet(a, share(CM_AFTER, 0) + '%', kY(sum(CM_AFTER) - CM_COST), 'Within the rule of thumb.', 'green');
      }, wait: 3600 },
      { line: cm.at('test'), say: F('Run the same test: if A stops now, {r} still covers the {c} of costs. <b>A setback, not a crisis.</b>', { r: kY(CM_LOSE_A), c: kY(CM_COST) }), run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule');
        cmBar(a, CM_AFTER, [1, 2, 3]); cmList(a, CM_AFTER, 0); a.text('fz4-cm-bh', 'What if A stops now?');
        cmMet(a, share(CM_AFTER, 0) + '%', '+' + kY(CM_LOSE_A - CM_COST), 'Costs still covered.', 'green');
      }, wait: 4000 },
      { line: cm.at('dash', 'dash1', 'dash2'), say: 'Check three numbers every month: your <b>biggest client’s share</b>, the value of your pipeline, and your months of runway.', run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule fz4-cm-dash');
        cmBar(a, CM_AFTER); cmList(a, CM_AFTER); a.text('fz4-cm-bh', 'Aiko’s new monthly revenue');
        cmMet(a, share(CM_AFTER, 0) + '%', kY(sum(CM_AFTER) - CM_COST), 'Within the rule of thumb.', 'green');
      }, wait: 3800 },
      { say: 'No single client should be able to <b>sink you</b>.', run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule fz4-cm-dash fz4-cm-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 12. A Consulting Engagement, End to End ======================= */
  var ee = notes([
    ['h', '# A Consulting Engagement, End to End'],
    ['h2', 'Case: Aiko helps Hoshino Mart cut stock-outs'],
    ['', ''],
    ['in', '# The inquiry'],
    ['in1', '- Referral from a past client'],
    ['in2', '- 9% of items run out each week'],
    ['', ''],
    ['p1', '# 1. Paid discovery: 2 weeks, ¥400,000'],
    ['p1a', '- Interview 8 staff, study 6 months of orders'],
    ['p2', '# 2. Diagnosis: 3 weeks, ¥900,000'],
    ['p2a', '- Manual orders, late supplier data, no safety stock'],
    ['nm', '- 根回し (nemawashi): talk to each leader first'],
    ['dm', '- Decision meeting: approved, no surprises'],
    ['p3', '# 3. Implementation support: 8 weeks'],
    ['p3a', '- Retainer ¥250,000 a month × 2'],
    ['kpi', '- Stock-outs: 9% → 4%'],
    ['p4', '# 4. Handover: 1 week, ¥200,000'],
    ['p4a', '- Playbook and staff training'],
    ['', ''],
    ['end', '# Close the loop'],
    ['end1', '- ¥2,000,000 over 14 weeks'],
    ['end2', '- Case study (with permission) and a referral']
  ], 'consulting-engagement');
  var EE_PH = [['Discovery', 0, 2, 400000, 'blue'], ['Diagnosis', 2, 5, 900000, 'purple'], ['Implementation', 5, 13, 500000, 'green'], ['Handover', 13, 14, 200000, 'amber']];
  var EE_RET = 250000, EE_RET_M = 2, EE_KPI0 = 9, EE_KPI1 = 4, EE_WEEKS = 14;
  var EE_TOTAL = EE_PH.reduce(function (s, p) { return s + p[3]; }, 0);
  var eeFees = function (n) { return EE_PH.slice(0, n).reduce(function (s, p) { return s + p[3]; }, 0); };
  if (EE_TOTAL !== 2000000 || EE_PH[3][2] !== EE_WEEKS || EE_PH[2][3] !== EE_RET * EE_RET_M ||
    EE_PH.some(function (p, k) { return k && p[1] !== EE_PH[k - 1][2]; }) || EE_KPI0 - EE_KPI1 !== 5) throw new Error('consulting-engagement: data');
  var EE_LANE = 560; /* px for 14 weeks */
  var eeX = function (w) { return Math.round(w / EE_WEEKS * EE_LANE); };
  var eeGantt = EE_PH.map(function (p, k) {
    return '<span>' + p[0] + '</span><div class="fz4-lane"><div class="fz4-ph ' + p[4] + ' hidden" id="fz4-ee-p' + k + '" style="left:' + eeX(p[1]) + 'px;width:' + (eeX(p[2]) - eeX(p[1])) + 'px">¥' + (p[3] / 1000) + 'k</div></div>';
  }).join('') + '<span></span><div class="fz4-wk">' + [0, 2, 5, 13, 14].map(function (w) {
    return '<span style="left:' + eeX(w) + 'px">' + F('w{w}', { w: w }) + '</span>';
  }).join('') + '</div>';
  var eePaint = painter('fz4-ee-g fz4-ee-p0 fz4-ee-p1 fz4-ee-p2 fz4-ee-p3 fz4-ee-d fz4-ee-ppl fz4-ee-kpi fz4-ee-moral');
  var eeD = function (a, h, html, t) { a.text('fz4-ee-dh', h); a.set('fz4-ee-dt', html); tone(a, 'fz4-ee-d', t); };
  var eeFee = function (a, n) { a.text('fz4-ee-fee', F('Fees so far: {f}', { f: yen(eeFees(n)) })); };
  var EE_P = ['fz4-ee-p0', 'fz4-ee-p1', 'fz4-ee-p2', 'fz4-ee-p3'];
  var eeUp = function (n) { return 'fz4-ee-g ' + EE_P.slice(0, n).join(' '); };
  S.push({
    level: 'pro', id: 'consulting-engagement', title: 'A Consulting Engagement, End to End', pillar: 'Case', file: 'consulting-engagement.md',
    tag: 'Follow one engagement through <b>discovery, diagnosis, implementation and handover</b>, and see how it brings the next client.',
    code: ee.code,
    html:
      I('fz4-ee-g', 20, 24, '<div class="hd">Hoshino Mart · stock-out project <span class="fz-cap" id="fz4-ee-fee" style="margin-left:10px"></span></div>' +
        '<div class="fz4-gantt">' + eeGantt + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('fz4-ee-d', 20, 214, '<div class="hd" id="fz4-ee-dh"></div><div class="fz4-x" id="fz4-ee-dt"></div>', { w: 370, cls: 'card blue hidden' }) +
      I('fz4-ee-ppl', 410, 214, '<div class="hd">根回し · nemawashi</div><div class="fz4-ppl">' +
        '<span class="chip blue" id="fz4-ee-n0">Store lead</span><span class="chip blue" id="fz4-ee-n1">Buying head</span><span class="chip blue" id="fz4-ee-n2">IT head</span>' +
        '<b>→</b><span class="chip gray" id="fz4-ee-n3">Decision meeting</span></div>', { w: 370, cls: 'card purple hidden' }) +
      I('fz4-ee-kpi', 410, 214, '<div class="hd">Items out of stock each week</div>' +
        '<div class="fz4-kpi"><span>Before</span><div class="fz-bar"><i class="red" style="width:' + (EE_KPI0 * 10) + '%"></i></div><b>' + EE_KPI0 + '%</b></div>' +
        '<div class="fz4-kpi"><span>After</span><div class="fz-bar"><i class="green" id="fz4-ee-k1"></i></div><b>' + EE_KPI1 + '%</b></div>', { w: 370, cls: 'card green hidden' }) +
      moral('fz4-ee-moral', 'Charge for thinking, decide together, leave them stronger'),
    steps: [
      { line: ee.at('h', 'h2', 'in', 'in1', 'in2'), say: F('A past client introduces Aiko to <b>Hoshino Mart</b>, a supermarket chain in Osaka: {k}% of items run out every week.', { k: EE_KPI0 }), run: function (a) {
        eePaint(a, 'fz4-ee-g fz4-ee-d'); eeFee(a, 0);
        eeD(a, 'The inquiry', 'Empty shelves, angry customers, and nobody agrees why. They ask for “a quick look”.', 'blue');
      }, wait: 3800 },
      { line: ee.at('p1', 'p1a'), say: F('Aiko sells a short <b>paid discovery</b>: two weeks, {f}. She interviews 8 staff and studies 6 months of orders.', { f: yen(EE_PH[0][3]) }), run: function (a) {
        eePaint(a, eeUp(1) + ' fz4-ee-d'); eeFee(a, 1);
        eeD(a, 'Why paid?', 'Free “quick looks” become free consulting. A paid start shows the client is serious.', 'blue');
      }, wait: 3800 },
      { line: ee.at('p2', 'p2a'), say: F('The <b>diagnosis</b> (three weeks, {f}) finds three root causes: manual orders, late supplier data and no safety stock.', { f: yen(EE_PH[1][3]) }), run: function (a) {
        eePaint(a, eeUp(2) + ' fz4-ee-d'); eeFee(a, 2);
        eeD(a, 'Root causes', '<span class="chip red">manual orders</span> <span class="chip red">late supplier data</span> <span class="chip red">no safety stock</span>', 'purple');
      }, wait: 3800 },
      { line: ee.at('nm'), say: 'Before the formal meeting, Aiko meets each leader <b>one by one</b> to hear concerns and adjust the plan: 根回し (nemawashi), common in Japanese companies.', run: function (a) {
        eePaint(a, eeUp(2) + ' fz4-ee-d fz4-ee-ppl'); eeFee(a, 2);
        tone(a, 'fz4-ee-n3', 'gray');
        a.send('fz4-ee-d', 'fz4-ee-n0', '1:1'); a.later(500, function () { a.send('fz4-ee-d', 'fz4-ee-n1', '1:1'); });
        a.later(1000, function () { a.send('fz4-ee-d', 'fz4-ee-n2', '1:1'); });
        eeD(a, 'Pre-meetings', 'Each leader sees the findings early and shapes the plan. Nobody is surprised later.', 'purple');
      }, wait: 4400 },
      { line: ee.at('dm'), say: 'So the <b>decision meeting</b> is short: the plan is approved, because every leader has already shaped it.', run: function (a) {
        eePaint(a, eeUp(2) + ' fz4-ee-d fz4-ee-ppl'); eeFee(a, 2);
        tone(a, 'fz4-ee-n3', 'green'); a.flash('fz4-ee-n3');
        eeD(a, 'Approved', 'Next: change the ordering process, store by store.', 'green');
      }, wait: 3600 },
      { line: ee.at('p3', 'p3a'), say: F('<b>Implementation support</b> runs eight weeks as a retainer: {r} a month for two months, while Hoshino’s own staff do the work.', { r: yen(EE_RET) }), run: function (a) {
        eePaint(a, eeUp(3) + ' fz4-ee-d'); eeFee(a, 3);
        eeD(a, 'Support, not doing', 'Aiko coaches the team, checks the data weekly and removes blockers.', 'green');
      }, wait: 4000 },
      { line: ee.at('kpi'), say: F('The result is measured, not claimed: stock-outs fall from {a}% to <b>{b}%</b> of items a week.', { a: EE_KPI0, b: EE_KPI1 }), run: function (a) {
        eePaint(a, eeUp(3) + ' fz4-ee-d fz4-ee-kpi'); eeFee(a, 3);
        a.css('fz4-ee-k1', 'width', (EE_KPI1 * 10) + '%');
        eeD(a, 'Measured', 'The same weekly report as in discovery, so the comparison is fair.', 'green');
      }, wait: 3800 },
      { line: ee.at('p4', 'p4a', 'end', 'end1'), say: F('A one-week <b>handover</b> ({f}) leaves a playbook and trained staff. In total: {t} over {w} weeks.', { f: yen(EE_PH[3][3]), t: yen(EE_TOTAL), w: EE_WEEKS }), run: function (a) {
        eePaint(a, eeUp(4) + ' fz4-ee-d fz4-ee-kpi'); eeFee(a, 4); a.css('fz4-ee-k1', 'width', (EE_KPI1 * 10) + '%');
        eeD(a, 'Handover', 'The client can run it without Aiko. That is what they will recommend.', 'amber');
      }, wait: 4000 },
      { line: ee.at('end2'), say: 'Aiko asks for a short <b>case study</b>, with permission, and an introduction. The buying head refers a supplier: the loop starts again.', run: function (a) {
        eePaint(a, eeUp(4) + ' fz4-ee-d fz4-ee-kpi'); eeFee(a, 4); a.css('fz4-ee-k1', 'width', (EE_KPI1 * 10) + '%');
        eeD(a, 'Close the loop', '<span class="chip green">case study</span> <span class="chip green">testimonial</span> <span class="chip blue">new referral</span>', 'amber');
        a.send('fz4-ee-kpi', 'fz4-ee-g', 'referral');
      }, wait: 4000 },
      { say: 'Charge for <b>thinking</b>, decide together, and leave the client stronger.', run: function (a) {
        eePaint(a, eeUp(4) + ' fz4-ee-d fz4-ee-kpi fz4-ee-moral'); eeFee(a, 4); a.css('fz4-ee-k1', 'width', (EE_KPI1 * 10) + '%');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-invoice': {
      facts: [
        ['請求書 (seikyūsho)', 'Invoice: issuer, client, items, amounts, tax and due date'],
        ['適格請求書 (qualified invoice)', 'Invoice with a registration number (T + 13 digits); system started 1 October 2023'],
        ['源泉徴収 (withholding)', 'For fees such as design, writing and lectures: 10.21% up to ¥1M per payment, 20.42% on the part above'],
        ['フリーランス法 (Freelance Act)', 'From 1 November 2024: written terms, payment within 60 days of receiving the work, bans on some unfair practices'],
        ['確定申告 (final tax return)', 'Filed each year, usually mid-February to 15 March, for the previous calendar year'],
        ['開業届 (business start notice)', 'Notice to the tax office that you started a business; often filed with the blue return application (青色申告)']
      ],
      pitfalls: [
        'Planning cash on the gross total and forgetting that withholding reduces the payment.',
        'Assuming every job is subject to withholding, or that none is: it depends on the type of fee.',
        'Relying on old articles: rates, thresholds and transitional rules change. Check the official sources.'
      ],
      uses: [
        'Making an invoice template with registration number, tax line, withholding line and due date.',
        'Checking a client’s payment terms against the 60-day limit before you sign.'
      ],
      interview: [
        { q: 'Why might a Japanese client pay you less than the invoice total?', a: 'For some kinds of fees, such as design or writing, the client withholds income tax (10.21% up to ¥1M per payment) and pays it to the tax office for you. You settle it in your final tax return. General education only: check the National Tax Agency guidance.' }
      ]
    },
    'client-mix': {
      facts: [
        ['Client concentration', 'Share of revenue from your biggest client(s)'],
        ['Rule of thumb', 'Many independents keep any one client under about 40–50% of revenue'],
        ['Retainer', 'A monthly fee for a set amount of availability or advice; steady and predictable'],
        ['Stress test', '“If my biggest client stopped today, could I cover my costs?”']
      ],
      pitfalls: [
        'Letting one comfortable client fill all your time, so sales stop.',
        'Discounting heavily to the big client because “they give me so much work”.',
        'Working like an employee for one client for years: in some countries this can also raise employment-status questions.'
      ],
      uses: [
        'Quarterly planning: which clients to grow, and how many new ones you need.',
        'Deciding whether to accept a big new contract that would take all your hours.'
      ],
      interview: [
        { q: 'Your biggest client offers full-time work for a year. What do you consider?', a: 'Rate and terms, but also concentration risk: if they stop, income drops to zero and the pipeline is cold. I would keep some time for other clients, agree a notice period, and keep building referrals.' }
      ]
    },
    'consulting-engagement': {
      facts: [
        ['Paid discovery', 'A short, priced first phase to understand the problem before a bigger proposal'],
        ['Diagnosis', 'Finding the root causes with data and interviews, then recommending options'],
        ['根回し (nemawashi)', 'Talking with each stakeholder before a formal decision meeting; common in Japanese companies'],
        ['Implementation support', 'Coaching the client’s own team through the change, often on a retainer'],
        ['Handover', 'Playbook, training and ownership moved to the client so the change lasts']
      ],
      pitfalls: [
        'Giving the full diagnosis away in a free “quick look”.',
        'Presenting surprising findings for the first time in a big meeting.',
        'Claiming results without a measure agreed at the start.'
      ],
      uses: [
        'Structuring any advisory project into phases with clear fees and decision points.',
        'Turning a finished project into a case study and referrals.'
      ],
      interview: [
        { q: 'How would you price a consulting project with an unclear problem?', a: 'Start with a short paid discovery at a fixed fee. Use it to define the problem and the success measure, then propose the next phases with their own prices and decision points.' },
        { q: 'Why does nemawashi matter for an outside consultant in Japan?', a: 'Decisions are often built through consensus before the formal meeting. Meeting each leader first lets them shape the plan, so the formal meeting confirms it instead of debating it.' }
      ]
    }
  });
})();
