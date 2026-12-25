/* Insurance track: Advanced lessons (level 'adv'): reinsurance, actuarial basics (pricing and reserving),
 * fraud detection with models, and regulation, solvency and AI governance.
 * Stage is 800 x 450 px; NOTES panel, lines found by text. Every step paints its full end state.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Every class and id starts with isr3- (CSS: advanced.css).
 * People, companies and figures are fictional examples. Rules are described in outline as of 2026.
 * General education, not legal or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* f('text {0} and {1}', x, y): one translatable string with numbers filled in */
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="isr3-li">' + h + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral isr3-moral hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('insurance adv ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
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
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. Reinsurance ======================= */
  var reCode = [
    '# Reinsurance',
    'Insurance for insurers: the cedant passes part of its risk to a reinsurer',
    '',
    '# Quota share (proportional)',
    'Reinsurer takes a fixed share of every premium and every loss',
    'It pays a ceding commission for the insurer’s costs',
    '',
    '# Excess of loss (non-proportional)',
    'Reinsurer pays the part of a loss above the retention, up to a limit',
    'Written as: ¥2,000m xs ¥1,000m',
    '',
    '# Catastrophe excess of loss',
    'Same idea for all losses from one event (typhoon, earthquake)',
    '',
    '# Trade-offs',
    'Costs premium; buys stability and capital relief',
    'Counterparty risk: the reinsurer must be able to pay',
    '',
    '# Takeaway',
    'Keep what you can bear; pass on the peaks'
  ];
  var reAt = finder('reinsurance', reCode);
  /* Kaede fire book, ¥ million: three large losses */
  var RE_L = [500, 1800, 4000];
  var RE_QS = 0.4, RE_RET = 1000, RE_LIM = 2000;
  var RE_QC = RE_L.map(function (l) { return Math.round(l * RE_QS); });
  var RE_XC = RE_L.map(function (l) { return Math.min(Math.max(l - RE_RET, 0), RE_LIM); });
  var RE_PREM = 20000, RE_CPREM = RE_PREM * RE_QS, RE_COMM = Math.round(RE_CPREM * 0.3);
  /* typhoon, ¥ billion: cat XL 20 xs 5 */
  var RE_CAT = { gross: 30, ret: 5, lim: 20 };
  var RE_CREC = Math.min(Math.max(RE_CAT.gross - RE_CAT.ret, 0), RE_CAT.lim), RE_CNET = RE_CAT.gross - RE_CREC;
  if (RE_QC.join() !== '200,720,1600' || RE_XC.join() !== '0,800,2000' || RE_CPREM !== 8000 || RE_COMM !== 2400 || RE_CREC !== 20 || RE_CNET !== 10) throw new Error('reinsurance: data');
  var RE_PX = 0.1, RE_X = 120;
  var RE_FL = [['Policyholders', 'Pay premium', 'blue'], ['Kaede General', 'Cedant', 'amber'], ['Tsuru Re', 'Reinsurer', 'purple'], ['Retrocession', 'Reinsurer’s reinsurer', 'gray']];
  var RE_FN = ids('isr3-a-f', 4), RE_FW = ids('isr3-a-fw', 3);
  var RE_R = [], RE_C = [], RE_LB = [], RE_V = [];
  RE_L.forEach(function (l, k) { RE_R.push('isr3-a-r' + k); RE_C.push('isr3-a-c' + k); RE_LB.push('isr3-a-lb' + k); RE_V.push('isr3-a-v' + k); });
  var RE_BARS = RE_R.concat(RE_C, RE_LB, RE_V, ['isr3-a-bh', 'isr3-a-leg']);
  var RE_CATB = ['isr3-a-k0', 'isr3-a-k1', 'isr3-a-k2', 'isr3-a-kh', 'isr3-a-kl'];
  var RE_ALL = RE_FN.concat(RE_BARS, RE_CATB, ['isr3-a-m1', 'isr3-a-m2', 'isr3-a-card', 'isr3-a-side', 'isr3-a-moral']);
  /* mode: 'gross' | 'qs' | 'xl' */
  var reBars = function (a, mode) {
    RE_L.forEach(function (l, k) {
      var ced = mode === 'qs' ? RE_QC[k] : mode === 'xl' ? RE_XC[k] : 0, ret = l - ced;
      var y = 196 + k * 56;
      if (mode === 'xl') {
        /* retained below the retention, ceded in the layer, retained above the limit */
        var lo = Math.min(l, RE_RET);
        a.css('isr3-a-r' + k, 'width', Math.round(lo * RE_PX) + 'px');
        a.css('isr3-a-c' + k, 'left', (RE_X + Math.round(lo * RE_PX)) + 'px');
        a.css('isr3-a-c' + k, 'width', Math.round(ced * RE_PX) + 'px');
      } else {
        a.css('isr3-a-r' + k, 'width', Math.round(ret * RE_PX) + 'px');
        a.css('isr3-a-c' + k, 'left', (RE_X + Math.round(ret * RE_PX)) + 'px');
        a.css('isr3-a-c' + k, 'width', Math.round(ced * RE_PX) + 'px');
      }
      a.text('isr3-a-v' + k, mode === 'gross' ? f('loss ¥{0}m', num(l)) : f('Kaede keeps ¥{0}m · Tsuru Re pays ¥{1}m', num(ret), num(ced)));
    });
    var on = RE_R.concat(RE_LB, RE_V, ['isr3-a-bh']);
    if (mode !== 'gross') on = on.concat(RE_C.filter(function (c, k) { return (mode === 'qs' ? RE_QC[k] : RE_XC[k]) > 0; }), ['isr3-a-leg']);
    if (mode === 'xl') on.push('isr3-a-m1', 'isr3-a-m2');
    return on.join(' ');
  };
  var RE_KPX = 14;
  S.push({
    level: 'adv', id: 'reinsurance', title: 'Reinsurance', pillar: 'Risk transfer', file: 'reinsurance.md',
    tag: 'Insurers pass part of their risk to <b>reinsurers</b>: a share of everything, or the peaks above a retention.',
    code: reCode.join('\n'),
    html: svg(RE_FW.map(function (w, k) { var x = 20 + k * 128 + 118; return wire(w, 'M ' + x + ' 58 L ' + (x + 10) + ' 58', {}); }).join('')) +
      RE_FL.map(function (s, k) { return I('isr3-a-f' + k, 20 + k * 128, 26, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 118, h: 64, cls: 'isr3-node ' + s[2] + ' hidden' }); }).join('') +
      I('isr3-a-card', 20, 106, '', { w: 505, cls: 'card purple hidden' }) +
      I('isr3-a-bh', 20, 168, 'Three large fire losses (¥ million)', { w: 505, cls: 'isr3-cap hidden' }) +
      RE_L.map(function (l, k) {
        var y = 196 + k * 56;
        return I('isr3-a-lb' + k, 20, y + 6, f('Fire {0}', k + 1), { w: 90, cls: 'isr3-bl isr3-r hidden' }) +
          I('isr3-a-r' + k, RE_X, y, '', { w: Math.round(l * RE_PX), h: 28, cls: 'isr3-bar blue hidden' }) +
          I('isr3-a-c' + k, RE_X, y, '', { w: 10, h: 28, cls: 'isr3-bar purple hidden' }) +
          I('isr3-a-v' + k, RE_X, y + 31, '', { w: 400, cls: 'isr3-bl hidden' });
      }).join('') +
      I('isr3-a-m1', RE_X + RE_RET * RE_PX, 180, '', { w: 2, h: 190, cls: 'hidden', style: 'background:var(--amber)' }) +
      I('isr3-a-m2', RE_X + (RE_RET + RE_LIM) * RE_PX, 180, '', { w: 2, h: 190, cls: 'hidden', style: 'background:var(--amber)' }) +
      I('isr3-a-leg', 20, 366, '<span class="chip blue">' + 'Kept by Kaede' + '</span> <span class="chip purple">' + 'Paid by Tsuru Re' + '</span>', { w: 505, cls: 'hidden' }) +
      I('isr3-a-kh', 20, 200, f('Typhoon: all losses from one event (¥ billion) · cover {0} xs {1}', RE_CAT.lim, RE_CAT.ret), { w: 505, cls: 'isr3-cap hidden' }) +
      I('isr3-a-k0', 40, 230, '<span class="isr3-bl">' + RE_CAT.ret + '</span>', { w: RE_CAT.ret * RE_KPX, h: 40, cls: 'isr3-bar blue hidden', style: 'padding:10px 6px' }) +
      I('isr3-a-k1', 40 + RE_CAT.ret * RE_KPX, 230, '<span class="isr3-bl">' + RE_CREC + '</span>', { w: RE_CREC * RE_KPX, h: 40, cls: 'isr3-bar purple hidden', style: 'padding:10px 6px' }) +
      I('isr3-a-k2', 40 + (RE_CAT.ret + RE_CREC) * RE_KPX, 230, '<span class="isr3-bl">' + (RE_CAT.gross - RE_CAT.ret - RE_CREC) + '</span>', { w: (RE_CAT.gross - RE_CAT.ret - RE_CREC) * RE_KPX, h: 40, cls: 'isr3-bar blue hidden', style: 'padding:10px 6px' }) +
      I('isr3-a-kl', 20, 286, f('Gross {0} · recovered {1} · Kaede’s net {2}', RE_CAT.gross, RE_CREC, RE_CNET), { w: 505, cls: 'isr3-tag purple hidden' }) +
      I('isr3-a-side', 540, 20, '', { w: 240, cls: 'card gray isr3-side hidden' }) +
      moral('isr3-a-moral', 0, 400, 800, 'Keep what you can bear; pass on the peaks'),
    steps: [
      { line: reAt('# Reinsurance', 'Insurance for insurers'), say: '<b>Reinsurance</b> is insurance for insurers. Kaede (the <b>cedant</b>) passes part of its risk to Tsuru Re, which may pass some on again (<b>retrocession</b>).', run: function (a) {
        a.text('isr3-a-card', hd('Why Kaede buys it') + li('One factory fire could cost more than a year’s profit.') + li('A typhoon hits thousands of homes at once: pooling alone does not help.'));
        side(a, 'isr3-a-side', 'Reinsurance', ['Spreads big risks around the world’s insurance market.', 'Policyholders still deal only with Kaede: Kaede must pay them even if the reinsurer does not.']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-card isr3-a-side'); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4200 },
      { line: reAt('Insurance for insurers'), say: f('Three large fire losses this year: ¥{0}m, ¥{1}m and ¥{2}m. Without reinsurance Kaede pays all of them.', num(RE_L[0]), num(RE_L[1]), num(RE_L[2])), run: function (a) {
        side(a, 'isr3-a-side', 'Gross losses', ['<b>Gross</b> = before reinsurance; <b>net</b> = after.', 'The third fire alone would hurt the year’s result badly.']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-side ' + reBars(a, 'gross')); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4000 },
      { line: reAt('# Quota share', 'Reinsurer takes a fixed share'), say: f('<b>Quota share {0}%</b>: Tsuru Re pays {0}% of every loss, so Kaede keeps ¥{1}m of the biggest fire.', RE_QS * 100, num(RE_L[2] - RE_QC[2])), run: function (a) {
        side(a, 'isr3-a-side', 'Proportional', ['The same share of every premium and every loss.', 'Simple, and it shrinks the whole book: good for a growing or new insurer.', 'But it also gives away 40% of the profit on small, safe risks.']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-side ' + reBars(a, 'qs')); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4400 },
      { line: reAt('It pays a ceding commission'), say: f('Kaede also cedes {0}% of the premium (¥{1}m of ¥{2}m), and Tsuru Re pays back a <b>ceding commission</b> of ¥{3}m to cover Kaede’s costs.', RE_QS * 100, num(RE_CPREM), num(RE_PREM), num(RE_COMM)), run: function (a) {
        a.text('isr3-a-card', hd('Quota share accounts (¥ million)') + '<div class="field"><i>' + 'Fire premium written' + '</i><b>' + num(RE_PREM) + '</b></div>' +
          '<div class="field"><i>' + f('Ceded premium ({0}%)', RE_QS * 100) + '</i><b>' + num(RE_CPREM) + '</b></div>' +
          '<div class="field"><i>' + 'Ceding commission (30% of ceded)' + '</i><b>' + num(RE_COMM) + '</b></div>');
        side(a, 'isr3-a-side', 'Ceding commission', ['Kaede did the selling and the admin; the commission pays for that.', 'Its size is negotiated and can depend on the loss ratio.']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-card isr3-a-side'); wires(a, RE_FW, RE_FW.join(' '));
        a.send('isr3-a-f1', 'isr3-a-f2', f('¥{0}m', num(RE_CPREM)));
      }, wait: 4400 },
      { line: reAt('# Excess of loss', 'Reinsurer pays the part', 'Written as'), say: f('<b>Excess of loss ¥{0}m xs ¥{1}m</b>: Kaede keeps the first ¥{1}m of each loss; Tsuru Re pays the next ¥{0}m. Fire 1 is all Kaede’s; fire 3 recovers ¥{2}m.', num(RE_LIM), num(RE_RET), num(RE_XC[2])), run: function (a) {
        side(a, 'isr3-a-side', 'Non-proportional', ['<b>Retention</b>: what the insurer keeps per loss (¥1,000m).', '<b>Limit</b>: the layer the reinsurer pays (¥2,000m).', 'Above ¥3,000m it is Kaede’s again, unless it buys a higher layer.']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-side ' + reBars(a, 'xl')); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4800 },
      { line: reAt('Written as'), say: 'Compare: quota share takes a slice of <b>every</b> loss; excess of loss only touches the <b>big</b> ones.', run: function (a) {
        a.text('isr3-a-card', hd('Kaede keeps (¥ million)') + '<table class="isr3-tbl"><tr><th>' + 'Loss' + '</th><th class="isr3-n">' + 'Gross' + '</th><th class="isr3-n">' + 'Quota share' + '</th><th class="isr3-n">' + 'Excess of loss' + '</th></tr>' +
          RE_L.map(function (l, k) { return '<tr><td>' + f('Fire {0}', k + 1) + '</td><td class="isr3-n">' + num(l) + '</td><td class="isr3-n">' + num(l - RE_QC[k]) + '</td><td class="isr3-n">' + num(l - RE_XC[k]) + '</td></tr>'; }).join('') + '</table>');
        side(a, 'isr3-a-side', 'Which one?', ['Quota share: capital relief across the book, simple.', 'Excess of loss: cheaper, protects against peaks.', 'Most insurers use a mix, as a <b>reinsurance programme</b>.']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-card isr3-a-side'); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4400 },
      { line: reAt('# Catastrophe excess', 'Same idea for all losses'), say: f('A typhoon causes ¥{0}bn of claims. The <b>catastrophe cover</b> {1} xs {2} recovers ¥{1}bn, so Kaede’s net loss is ¥{3}bn.', RE_CAT.gross, RE_CREC, RE_CAT.ret, RE_CNET), run: function (a) {
        side(a, 'isr3-a-side', 'Cat XL', ['Counts all losses from <b>one event</b>, often within a set number of hours.', 'Kaede keeps the first ¥5bn and anything above ¥25bn.', 'Cat models estimate how big a 1-in-200-year event could be.']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-side ' + RE_CATB.join(' ')); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4600 },
      { line: reAt('# Trade-offs', 'Costs premium', 'Counterparty risk'), say: 'Reinsurance <b>costs money</b> but buys stability and frees capital. The reinsurer must still be able to pay: <b>counterparty risk</b>.', run: function (a) {
        a.text('isr3-a-card', hd('Buying decisions') + li('<b>Cost vs volatility</b>: each layer has a price; buy only what the board’s risk appetite needs.') + li('<b>Security</b>: spread cover across several strongly rated reinsurers.') +
          li('<b>Japan</b>: residential earthquake insurance is reinsured through a scheme backed by the government, because no private market could carry it alone.'));
        side(a, 'isr3-a-side', 'Programme design', ['Retention level, layers, limits, reinstatements.', 'Renewed every year; in Japan many treaties renew on 1 April.']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-card isr3-a-side'); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4600 },
      { line: reAt('# Takeaway', 'Keep what you can bear'), say: 'Keep the losses you can bear; <b>pass on the peaks</b> and the catastrophes.', run: function (a) {
        a.text('isr3-a-card', hd('Kaede’s programme') + li(f('Quota share {0}% on the fire book.', RE_QS * 100)) + li(f('Per-risk excess of loss ¥{0}m xs ¥{1}m.', num(RE_LIM), num(RE_RET))) + li(f('Cat excess of loss ¥{0}bn xs ¥{1}bn.', RE_CAT.lim, RE_CAT.ret)));
        side(a, 'isr3-a-side', 'Remember', ['Proportional: share of everything.', 'Non-proportional: above a retention, up to a limit.', 'Gross − recoveries = net.']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-card isr3-a-side isr3-a-moral'); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Actuarial basics ======================= */
  var acCode = [
    '# Pricing',
    'Frequency = claims ÷ policies',
    'Severity = total claims cost ÷ number of claims',
    'Pure premium = frequency × severity',
    'Gross premium = (pure + fixed cost) ÷ (1 − variable cost % − profit %)',
    '',
    '# Reserving',
    'A triangle: paid claims by accident year and age',
    'Development factor = how much paid grows from one age to the next',
    'Chain ladder: apply the factors to fill the future',
    'Reserve = ultimate − paid to date',
    '',
    '# Life',
    'Mortality tables give the chance of death at each age',
    '',
    '# Takeaway',
    'Price from frequency × severity; reserve from how claims develop'
  ];
  var acAt = finder('actuarial-basics', acCode);
  /* Kaede home contents product, one year */
  var AC = { pol: 10000, claims: 500, cost: 200000000, fixed: 3000, varPct: 15, profPct: 5 };
  var AC_FREQ = AC.claims / AC.pol, AC_SEV = AC.cost / AC.claims, AC_PURE = AC_FREQ * AC_SEV;
  var AC_GROSS = (AC_PURE + AC.fixed) / (1 - (AC.varPct + AC.profPct) / 100);
  /* paid triangle, ¥ million: accident year x age 12/24/36 months */
  var AC_AY = ['2023', '2024', '2025'];
  var AC_T = [[60, 90, 99], [64, 96, null], [70, null, null]];
  var AC_F1 = (AC_T[0][1] + AC_T[1][1]) / (AC_T[0][0] + AC_T[1][0]), AC_F2 = AC_T[0][2] / AC_T[0][1];
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var AC_P = [[60, 90, 99], [64, 96, r1(96 * AC_F2)], [70, r1(70 * AC_F1), r1(70 * AC_F1 * AC_F2)]];
  var AC_RES = AC_P.map(function (r, k) { var paid = AC_T[k].filter(function (v) { return v !== null; }).pop(); return r1(r[2] - paid); });
  var AC_RTOT = r1(sum(AC_RES));
  if (AC_FREQ !== 0.05 || AC_SEV !== 400000 || AC_PURE !== 20000 || AC_GROSS !== 28750 || AC_F1 !== 1.5 || r1(AC_F2) !== 1.1 ||
    AC_P[1][2] !== 105.6 || AC_P[2][2] !== 115.5 || AC_RES.join() !== '0,9.6,45.5' || AC_RTOT !== 55.1) throw new Error('actuarial-basics: data');
  /* triangle cells: isr3-b-t{row}{col} */
  var AC_CELLS = [];
  AC_AY.forEach(function (y, r) { for (var c = 0; c < 3; c++) AC_CELLS.push('isr3-b-t' + r + c); });
  var AC_X = 130, AC_Y = 200, AC_CW = 110, AC_CH = 36;
  var AC_HEAD = ['isr3-b-h0', 'isr3-b-h1', 'isr3-b-h2', 'isr3-b-h3', 'isr3-b-y0', 'isr3-b-y1', 'isr3-b-y2'];
  var AC_FCH = ['isr3-b-f1', 'isr3-b-f2'];
  var AC_RC = ids('isr3-b-r', 3);
  var AC_ALL = AC_CELLS.concat(AC_HEAD, AC_FCH, AC_RC, ['isr3-b-fq', 'isr3-b-sv', 'isr3-b-pp', 'isr3-b-gp', 'isr3-b-card', 'isr3-b-rt', 'isr3-b-side', 'isr3-b-moral']);
  var TRI = AC_CELLS.concat(AC_HEAD).join(' ');
  /* stage: 'known' | 'proj' */
  var acTri = function (a, mode) {
    AC_AY.forEach(function (y, r) {
      for (var c = 0; c < 3; c++) {
        var id = 'isr3-b-t' + r + c, v = AC_T[r][c];
        if (v !== null) { a.text(id, String(v)); a.rm(id, 'isr3-proj'); a.rm(id, 'isr3-empty'); }
        else if (mode === 'proj') { a.text(id, String(AC_P[r][c])); a.add(id, 'isr3-proj'); a.rm(id, 'isr3-empty'); }
        else { a.text(id, '?'); a.rm(id, 'isr3-proj'); a.add(id, 'isr3-empty'); }
      }
    });
  };
  S.push({
    level: 'adv', id: 'actuarial-basics', title: 'Actuarial Basics: Pricing and Reserving', pillar: 'Actuarial', file: 'actuarial.md',
    tag: 'Actuaries price from <b>frequency × severity</b> and reserve by projecting how claims <b>develop</b> over time.',
    code: acCode.join('\n'),
    html:
      I('isr3-b-fq', 20, 24, hd('Frequency') + '<div class="isr3-big">' + AC_FREQ + '</div><small class="isr3-cap">' + f('{0} claims ÷ {1} policies', AC.claims, num(AC.pol)) + '</small>', { w: 160, cls: 'card blue hidden' }) +
      I('isr3-b-sv', 192, 24, hd('Severity') + '<div class="isr3-big">' + yen(AC_SEV) + '</div><small class="isr3-cap">' + f('{0} ÷ {1} claims', yen(AC.cost), AC.claims) + '</small>', { w: 160, cls: 'card amber hidden' }) +
      I('isr3-b-pp', 364, 24, hd('Pure premium') + '<div class="isr3-big">' + yen(AC_PURE) + '</div><small class="isr3-cap">' + f('{0} × {1}', AC_FREQ, yen(AC_SEV)) + '</small>', { w: 160, cls: 'card green hidden' }) +
      I('isr3-b-gp', 20, 180, hd('Gross premium') + '<div class="field"><i>' + f('({0} + {1} fixed cost) ÷ (1 − {2}% − {3}%)', yen(AC_PURE), yen(AC.fixed), AC.varPct, AC.profPct) + '</i><b>' + yen(AC_GROSS) + '</b></div>' +
        li(f('{0}% variable cost = commission and premium-based costs; {1}% = target profit.', AC.varPct, AC.profPct)), { w: 505, cls: 'card gray hidden' }) +
      I('isr3-b-card', 20, 24, '', { w: 505, cls: 'card purple hidden' }) +
      I('isr3-b-h0', 20, AC_Y - 30, 'Accident year', { w: 105, cls: 'isr3-bl hidden' }) +
      ['12 months', '24 months', '36 months'].map(function (t, c) { return I('isr3-b-h' + (c + 1), AC_X + c * AC_CW, AC_Y - 30, t, { w: AC_CW - 8, cls: 'isr3-bl isr3-c hidden' }); }).join('') +
      AC_AY.map(function (y, r) {
        var s = I('isr3-b-y' + r, 20, AC_Y + r * (AC_CH + 6) + 9, y, { w: 105, cls: 'isr3-bl hidden' });
        for (var c = 0; c < 3; c++) s += I('isr3-b-t' + r + c, AC_X + c * AC_CW, AC_Y + r * (AC_CH + 6), '', { w: AC_CW - 8, h: AC_CH, cls: 'isr3-cell hidden' });
        return s;
      }).join('') +
      I('isr3-b-f1', AC_X + 55, AC_Y + 3 * (AC_CH + 6), f('× {0}', AC_F1), { w: AC_CW, cls: 'isr3-tag amber hidden' }) +
      I('isr3-b-f2', AC_X + 55 + AC_CW, AC_Y + 3 * (AC_CH + 6), f('× {0}', r1(AC_F2)), { w: AC_CW, cls: 'isr3-tag amber hidden' }) +
      I('isr3-b-rt', AC_X + 3 * AC_CW + 4, AC_Y - 30, 'Reserve', { w: 70, cls: 'isr3-bl isr3-c hidden' }) +
      AC_RES.map(function (v, r) { return I('isr3-b-r' + r, AC_X + 3 * AC_CW + 4, AC_Y + r * (AC_CH + 6), String(v), { w: 70, h: AC_CH, cls: 'isr3-cell isr3-res hidden' }); }).join('') +
      I('isr3-b-side', 540, 20, '', { w: 240, cls: 'card gray isr3-side hidden' }) +
      moral('isr3-b-moral', 0, 400, 800, 'Frequency × severity to price; development to reserve'),
    steps: [
      { line: acAt('# Pricing', 'Frequency ='), say: f('Kaede’s home contents product: {0} claims from {1} policies, a <b>frequency</b> of {2} claims per policy per year.', AC.claims, num(AC.pol), AC_FREQ), run: function (a) {
        side(a, 'isr3-b-side', 'Frequency', ['How <b>often</b> claims happen.', 'Measured per policy-year (exposure).', 'Driven by things like location, security, building type.']);
        paint(a, AC_ALL, 'isr3-b-fq isr3-b-side');
      }, wait: 3800 },
      { line: acAt('Severity ='), say: f('The claims cost {0} in total, so the <b>severity</b> (average cost per claim) is {1}.', yen(AC.cost), yen(AC_SEV)), run: function (a) {
        side(a, 'isr3-b-side', 'Severity', ['How <b>big</b> claims are, on average.', 'Driven by repair costs, inflation, sums insured.', 'A few large claims can move it a lot: actuaries often cap them and price the excess separately.']);
        paint(a, AC_ALL, 'isr3-b-fq isr3-b-sv isr3-b-side');
      }, wait: 4000 },
      { line: acAt('Pure premium ='), say: f('<b>Pure premium</b> = frequency × severity = {0} × {1} = <b>{2}</b> per policy.', AC_FREQ, yen(AC_SEV), yen(AC_PURE)), run: function (a) {
        side(a, 'isr3-b-side', 'Why split it?', ['Frequency and severity move for different reasons.', 'Separate models are easier to check and explain.', 'Then adjust for trends: next year’s repair costs will be higher.']);
        paint(a, AC_ALL, 'isr3-b-fq isr3-b-sv isr3-b-pp isr3-b-side');
      }, wait: 4000 },
      { line: acAt('Gross premium ='), say: f('Add costs and profit: ({0} + {1}) ÷ (1 − {2}% − {3}%) = <b>{4}</b>, the gross premium.', yen(AC_PURE), yen(AC.fixed), AC.varPct, AC.profPct, yen(AC_GROSS)), run: function (a) {
        side(a, 'isr3-b-side', 'Loading the premium', ['Fixed costs are added; costs that grow with premium are divided out.', 'Check: 15% + 5% of ¥28,750 = ¥5,750; ¥28,750 − ¥5,750 = ¥23,000 = pure + fixed.']);
        paint(a, AC_ALL, 'isr3-b-fq isr3-b-sv isr3-b-pp isr3-b-gp isr3-b-side');
      }, wait: 4400 },
      { line: acAt('# Reserving', 'A triangle'), say: 'For <b>reserves</b>, actuaries lay out paid claims in a <b>triangle</b>: one row per accident year, one column per age.', run: function (a) {
        a.text('isr3-b-card', hd('Paid claims to date, liability product (¥ million)') + li('Accident year 2023 has 36 months of history; 2025 only 12 months.') + li('The empty cells are the future we need to estimate.'));
        side(a, 'isr3-b-side', 'Why a triangle?', ['Claims from one year are paid over several years.', 'Older years show how younger years will likely develop.']);
        acTri(a, 'known'); paint(a, AC_ALL, TRI + ' isr3-b-card isr3-b-side');
      }, wait: 4400 },
      { line: acAt('Development factor'), say: f('<b>Development factors</b>: from 12 to 24 months paid grows ×{0} ((90 + 96) ÷ (60 + 64)); from 24 to 36 months ×{1} (99 ÷ 90).', AC_F1, r1(AC_F2)), run: function (a) {
        a.text('isr3-b-card', hd('Development factors') + li('Use every year that has both ages, summed: the volume-weighted average.') + li('Real triangles have many more years; actuaries also check for trends and odd years.'));
        side(a, 'isr3-b-side', 'Learning from the past', ['The factors assume future years develop like past ones.', 'A new claims process or a court ruling can break that assumption.']);
        acTri(a, 'known'); paint(a, AC_ALL, TRI + ' isr3-b-card isr3-b-side ' + AC_FCH.join(' '));
      }, wait: 4600 },
      { line: acAt('Chain ladder:'), say: f('<b>Chain ladder</b>: multiply forward. 2024 ends at 96 × {0} = {1}; 2025 at 70 × {2} × {0} = {3}.', r1(AC_F2), AC_P[1][2], AC_F1, AC_P[2][2]), run: function (a) {
        a.text('isr3-b-card', hd('Projected ultimate claims') + li('The last column is the <b>ultimate</b>: what each year will cost in the end.') + li('Projected cells are estimates, shown in a different colour.'));
        side(a, 'isr3-b-side', 'Chain ladder', ['Simple, transparent and widely used.', 'Weak for the newest year, which has little data: other methods are blended in.']);
        acTri(a, 'proj'); paint(a, AC_ALL, TRI + ' isr3-b-card isr3-b-side ' + AC_FCH.join(' '));
      }, wait: 4600 },
      { line: acAt('Reserve = ultimate'), say: f('Reserve = ultimate − paid to date: 0 + {0} + {1} = <b>¥{2}m</b> still to pay on these three years.', AC_RES[1], AC_RES[2], AC_RTOT), run: function (a) {
        a.text('isr3-b-card', hd('Reserves, and who signs them') + li('This total covers both open claims and IBNR.') + li('In Japan, insurers appoint an actuary (保険計理人 hoken keirinin) who confirms the reserves are adequate.'));
        side(a, 'isr3-b-side', 'Uncertainty', ['A range is more honest than one number.', 'Compare next year’s actual payments with this projection.', 'Mortality tables play the same role for life insurers.']);
        acTri(a, 'proj'); paint(a, AC_ALL, TRI + ' isr3-b-card isr3-b-side isr3-b-rt ' + AC_RC.concat(AC_FCH).join(' '));
      }, wait: 4600 },
      { line: acAt('# Takeaway', 'Price from frequency'), say: 'Price from <b>frequency × severity</b> plus loadings; reserve by projecting how claims <b>develop</b>.', run: function (a) {
        a.text('isr3-b-card', hd('The actuary’s toolkit') + li(f('Pure premium {0} → gross premium {1}.', yen(AC_PURE), yen(AC_GROSS))) + li(f('Development factors ×{0} and ×{1} → reserve ¥{2}m.', AC_F1, r1(AC_F2), AC_RTOT)) + li('Every number rests on assumptions: write them down.'));
        side(a, 'isr3-b-side', 'Remember', ['Frequency = how often; severity = how big.', 'Gross premium adds costs and profit.', 'Chain ladder: factors × paid → ultimate.']);
        acTri(a, 'proj'); paint(a, AC_ALL, 'isr3-b-card isr3-b-side isr3-b-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Fraud detection ======================= */
  var frCode = [
    '# Insurance fraud',
    'Soft: exaggerating a real claim · Hard: inventing or staging one',
    'Honest customers pay for it through higher premiums',
    '',
    '# Detection pipeline',
    'Rules (red flags) → model score → network check → SIU',
    '',
    '# Network analysis',
    'Shared phones, addresses, repair shops link “unrelated” claims',
    '',
    '# Precision and recall',
    'Precision = flagged that are fraud ÷ all flagged',
    'Recall = fraud caught ÷ all fraud',
    'Lower threshold: catch more, but more honest people are checked',
    '',
    '# Humans decide',
    'A score only refers a claim; investigators decide',
    '',
    '# Fairness and privacy',
    'No protected traits or their proxies; explain each referral',
    '',
    '# Takeaway',
    'Catch fraud without making honest customers suffer'
  ];
  var frAt = finder('fraud-detection', frCode);
  /* one year, Kaede motor: 10,000 claims, 200 fraudulent */
  var FR = { claims: 10000, fraud: 200 };
  /* two thresholds: [flagged, true positives] */
  var FR_T = [{ name: 'Threshold 0.3', flag: 400, tp: 150 }, { name: 'Threshold 0.6', flag: 200, tp: 110 }];
  FR_T.forEach(function (t) { t.fp = t.flag - t.tp; t.fn = FR.fraud - t.tp; t.tn = FR.claims - FR.fraud - t.fp; t.prec = Math.round(1000 * t.tp / t.flag) / 10; t.rec = Math.round(1000 * t.tp / FR.fraud) / 10; });
  if (FR_T[0].fp !== 250 || FR_T[0].tn !== 9550 || FR_T[0].prec !== 37.5 || FR_T[0].rec !== 75 || FR_T[1].prec !== 55 || FR_T[1].rec !== 55 || FR_T[1].fn !== 90) throw new Error('fraud-detection: data');
  var FR_P = [['Claim', 'FNOL', 'blue'], ['Rules', 'Red flags', 'amber'], ['Model', 'score 0–1', 'purple'], ['Network', 'Links', 'purple'], ['SIU', 'Investigate', 'red']];
  var FR_PN = ids('isr3-c-p', 5), FR_PW = ids('isr3-c-pw', 4);
  /* network: claim nodes and shared attributes */
  var FR_G = [['isr3-c-g0', 40, 190, 'Claim A'], ['isr3-c-g1', 40, 300, 'Claim B'], ['isr3-c-g2', 400, 190, 'Claim C'], ['isr3-c-g3', 400, 300, 'Claim D'],
    ['isr3-c-g4', 210, 170, 'Same phone'], ['isr3-c-g5', 210, 250, 'Repair shop X'], ['isr3-c-g6', 210, 330, 'Same address']];
  var FR_GW = [['isr3-c-e0', 'M 120 205 L 208 188'], ['isr3-c-e1', 'M 120 210 L 208 262'], ['isr3-c-e2', 'M 120 315 L 208 270'], ['isr3-c-e3', 'M 120 320 L 208 345'],
    ['isr3-c-e4', 'M 400 205 L 322 188'], ['isr3-c-e5', 'M 400 315 L 322 270'], ['isr3-c-e6', 'M 400 320 L 322 345']];
  var FR_GN = FR_G.map(function (g) { return g[0]; }), FR_GE = FR_GW.map(function (w) { return w[0]; });
  var FR_M = ['isr3-c-m0', 'isr3-c-m1', 'isr3-c-m2', 'isr3-c-m3', 'isr3-c-mh', 'isr3-c-mr'];
  var FR_ALL = FR_PN.concat(FR_GN, FR_M, ['isr3-c-card', 'isr3-c-side', 'isr3-c-moral']);
  var FR_ALLW = FR_PW.concat(FR_GE);
  var frMatrix = function (a, t) {
    a.text('isr3-c-mh', f('{0} · {1} claims flagged', t.name, t.flag));
    a.text('isr3-c-m0', '<b>' + t.tp + '</b><small>' + 'Fraud caught' + '</small>');
    a.text('isr3-c-m1', '<b>' + t.fp + '</b><small>' + 'Honest, but checked' + '</small>');
    a.text('isr3-c-m2', '<b>' + t.fn + '</b><small>' + 'Fraud missed' + '</small>');
    a.text('isr3-c-m3', '<b>' + num(t.tn) + '</b><small>' + 'Honest, paid quickly' + '</small>');
    a.text('isr3-c-mr', f('Precision {0}% · recall {1}%', t.prec, t.rec));
    return FR_M.join(' ');
  };
  S.push({
    level: 'adv', id: 'fraud-detection', title: 'Fraud Detection', pillar: 'Risk & AI', file: 'fraud.md',
    tag: 'Rules, models and network links find suspicious claims; <b>people decide</b>, and honest customers must not suffer.',
    code: frCode.join('\n'),
    html: svg(FR_PW.map(function (w, k) { var x = 20 + k * 102 + 92; return wire(w, 'M ' + x + ' 58 L ' + (x + 10) + ' 58', {}); }).join('') +
      FR_GW.map(function (w) { return wire(w[0], w[1], { marker: 'none' }); }).join('')) +
      FR_P.map(function (s, k) { return I('isr3-c-p' + k, 20 + k * 102, 26, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 92, h: 64, cls: 'isr3-node ' + s[2] + ' hidden' }); }).join('') +
      I('isr3-c-card', 20, 106, '', { w: 505, cls: 'card amber hidden' }) +
      FR_G.map(function (g, k) { return I(g[0], g[1], g[2], '<b>' + g[3] + '</b>', { w: k < 4 ? 80 : 112, h: 36, cls: 'isr3-node ' + (k < 4 ? 'blue' : 'red') + ' hidden' }); }).join('') +
      I('isr3-c-mh', 20, 214, '', { w: 505, cls: 'isr3-cap hidden' }) +
      I('isr3-c-m0', 20, 240, '', { w: 160, h: 56, cls: 'isr3-node green hidden' }) +
      I('isr3-c-m1', 190, 240, '', { w: 160, h: 56, cls: 'isr3-node amber hidden' }) +
      I('isr3-c-m2', 20, 304, '', { w: 160, h: 56, cls: 'isr3-node red hidden' }) +
      I('isr3-c-m3', 190, 304, '', { w: 160, h: 56, cls: 'isr3-node gray hidden' }) +
      I('isr3-c-mr', 365, 270, '', { w: 160, cls: 'isr3-tag purple hidden' }) +
      I('isr3-c-side', 540, 20, '', { w: 240, cls: 'card gray isr3-side hidden' }) +
      moral('isr3-c-moral', 0, 400, 800, 'Catch fraud without punishing honest customers'),
    steps: [
      { line: frAt('# Insurance fraud', 'Soft:', 'Honest customers'), say: '<b>Soft fraud</b> exaggerates a real claim; <b>hard fraud</b> invents or stages one. Either way, honest customers pay through higher premiums.', run: function (a) {
        a.text('isr3-c-card', hd('Examples') + li('<b>Soft</b>: adding old damage to a new accident claim.') + li('<b>Hard</b>: a staged crash between “strangers” who know each other.') + li(f('Kaede’s motor book: about {0} fraudulent claims out of {1} a year (example figure).', FR.fraud, num(FR.claims))));
        side(a, 'isr3-c-side', 'Why it matters', ['Fraud raises claims cost for everyone.', 'But most claims are honest: treat customers that way by default.']);
        paint(a, FR_ALL, 'isr3-c-card isr3-c-side'); wires(a, FR_ALLW, '');
      }, wait: 4200 },
      { line: frAt('# Detection pipeline', 'Rules (red flags)'), say: 'Detection is a <b>pipeline</b>: rules catch known red flags, a model scores each claim, network checks look for links, and the <b>SIU</b> investigates.', run: function (a) {
        a.text('isr3-c-card', hd('Red flags (rules)') + li('Claim soon after the policy started or the cover was raised.') + li('Damage that does not match the story or the photos.') + li('Many claims through the same repair shop or the same contact details.'));
        side(a, 'isr3-c-side', 'Layers', ['Rules are clear but easy to learn and avoid.', 'Models find subtler patterns from past confirmed cases.', 'The SIU (special investigation unit) does the human work.']);
        paint(a, FR_ALL, FR_PN.join(' ') + ' isr3-c-card isr3-c-side'); wires(a, FR_ALLW, FR_PW.join(' ')); mark(a, FR_PN, ['isr3-c-p1'], 'isr3-on');
      }, wait: 4400 },
      { line: frAt('Rules (red flags) →'), say: 'The <b>model</b> gives each claim a score from 0 to 1, learned from past claims that investigators confirmed as fraud or not.', run: function (a) {
        a.text('isr3-c-card', hd('Model score') + li('Inputs: claim timing, amounts, history, text of the description, photo checks.') + li('Labels: only cases the SIU confirmed. Unchecked claims are not proven honest.') + li('A threshold turns the score into “refer” or “pay”.'));
        side(a, 'isr3-c-side', 'Watch the labels', ['The model learns from what investigators looked at in the past, so it can repeat their blind spots.', 'Retrain and re-check it regularly.']);
        paint(a, FR_ALL, FR_PN.join(' ') + ' isr3-c-card isr3-c-side'); wires(a, FR_ALLW, FR_PW.join(' ')); mark(a, FR_PN, ['isr3-c-p2'], 'isr3-on');
      }, wait: 4400 },
      { line: frAt('# Network analysis', 'Shared phones'), say: '<b>Network analysis</b>: four claims look unrelated, but they share a phone number, an address and one repair shop.', run: function (a) {
        side(a, 'isr3-c-side', 'Organised fraud', ['Rings repeat small claims that each look normal.', 'Links between people, cars, shops and phones reveal them.', 'Graph databases make these links quick to find.']);
        paint(a, FR_ALL, FR_PN.join(' ') + ' ' + FR_GN.join(' ') + ' isr3-c-side'); wires(a, FR_ALLW, FR_PW.concat(FR_GE).join(' ')); mark(a, FR_PN, ['isr3-c-p3'], 'isr3-on');
      }, wait: 4400 },
      { line: frAt('# Precision and recall', 'Precision =', 'Recall ='), say: f('At threshold 0.3 the model flags {0} claims: {1} are fraud. <b>Precision {2}%</b>, <b>recall {3}%</b>; {4} honest customers are checked.', FR_T[0].flag, FR_T[0].tp, FR_T[0].prec, FR_T[0].rec, FR_T[0].fp), run: function (a) {
        a.text('isr3-c-card', hd('Two questions') + li('<b>Precision</b>: of the claims we flagged, how many were fraud?') + li('<b>Recall</b>: of all the fraud, how much did we catch?'));
        side(a, 'isr3-c-side', 'The cost of a flag', ['Each false positive is an honest customer waiting longer.', 'Each missed fraud is money paid out.']);
        paint(a, FR_ALL, 'isr3-c-card isr3-c-side ' + frMatrix(a, FR_T[0])); wires(a, FR_ALLW, '');
      }, wait: 4800 },
      { line: frAt('Lower threshold'), say: f('At 0.6, only {0} are flagged: precision rises to {1}%, recall falls to {2}%. With an SIU that can handle 200 cases, 0.6 fits.', FR_T[1].flag, FR_T[1].prec, FR_T[1].rec), run: function (a) {
        a.text('isr3-c-card', hd('Choosing the threshold') + li('Match the number of referrals to the investigators’ capacity.') + li('Compare the money saved with the cost of checks and of upset customers.'));
        side(a, 'isr3-c-side', 'A business decision', ['There is no “correct” threshold.', f('Missed fraud rises from {0} to {1} claims; honest customers checked fall from {2} to {3}.', FR_T[0].fn, FR_T[1].fn, FR_T[0].fp, FR_T[1].fp)]);
        paint(a, FR_ALL, 'isr3-c-card isr3-c-side ' + frMatrix(a, FR_T[1])); wires(a, FR_ALLW, '');
      }, wait: 4800 },
      { line: frAt('# Humans decide', 'A score only refers'), say: 'A score only <b>refers</b> a claim. Investigators gather evidence and decide; nobody is refused because of a number alone.', run: function (a) {
        a.text('isr3-c-card', hd('Human in the loop') + li('The SIU sees <b>why</b> a claim was flagged: the top reasons, not just a score.') + li('Decline only on evidence; keep a record that can be explained to the customer and the regulator.') + li('Confirmed outcomes go back to retrain the model.'));
        side(a, 'isr3-c-side', 'Explainability', ['Investigators trust a referral they can understand.', 'Customers have the right to a clear answer.']);
        paint(a, FR_ALL, FR_PN.join(' ') + ' isr3-c-card isr3-c-side'); wires(a, FR_ALLW, FR_PW.join(' ')); mark(a, FR_PN, ['isr3-c-p4'], 'isr3-on');
      }, wait: 4600 },
      { line: frAt('# Fairness and privacy', 'No protected traits'), say: 'Keep it <b>fair</b>: no protected traits or proxies for them, and check referral rates across groups. Handle personal data lawfully.', run: function (a) {
        a.text('isr3-c-card', hd('Guardrails') + li('Postcode or name can act as a proxy for nationality or ethnicity: test for it.') + li('Compare false-positive rates across customer groups.') + li('In Japan, the Act on the Protection of Personal Information (個人情報保護法) governs how claim data is used and shared.'));
        side(a, 'isr3-c-side', 'Model risk', ['Keep an inventory of models, owners and versions.', 'Validate before use, monitor after.', 'Document data sources and purposes.']);
        paint(a, FR_ALL, FR_PN.join(' ') + ' isr3-c-card isr3-c-side'); wires(a, FR_ALLW, FR_PW.join(' ')); mark(a, FR_PN, [], 'isr3-on');
      }, wait: 4600 },
      { line: frAt('# Takeaway', 'Catch fraud'), say: 'Layer <b>rules, models and networks</b>; set the threshold to your capacity; let <b>people decide</b> fairly.', run: function (a) {
        a.text('isr3-c-card', hd('Kaede’s fraud setup') + li('Rules + model score + network links → SIU.') + li(f('Threshold 0.6: {0} referrals, precision {1}%.', FR_T[1].flag, FR_T[1].prec)) + li('Monitored for fairness and explained to investigators.'));
        side(a, 'isr3-c-side', 'Remember', ['Soft vs hard fraud.', 'Precision vs recall is a trade-off.', 'A score refers; a person decides.']);
        paint(a, FR_ALL, FR_PN.join(' ') + ' isr3-c-card isr3-c-side isr3-c-moral'); wires(a, FR_ALLW, FR_PW.join(' ')); mark(a, FR_PN, [], 'isr3-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Regulation, solvency and AI ======================= */
  var rgCode = [
    '# Why insurers are regulated',
    'Customers pay now for promises kept years later',
    '',
    '# Four areas',
    'Capital (solvency) · reserves · conduct · governance and reporting',
    '',
    '# Japan (as of 2026)',
    'The FSA supervises insurers under the Insurance Business Act',
    'Solvency margin ratio = margin ÷ (total risk × 1/2)',
    'Below 200%: the regulator can order early corrective action',
    '',
    '# Economic value',
    'Japan is moving to an economic value-based solvency ratio (ESR)',
    'Similar in spirit to Solvency II (EU) and the global ICS',
    '',
    '# AI and data',
    'Pricing, claims, fraud and service models need governance',
    'Inventory, validation, explainability, human oversight, privacy',
    '',
    '# Takeaway',
    'Hold enough capital, treat customers fairly, govern models'
  ];
  var rgAt = finder('regulation-solvency', rgCode);
  /* Kaede, ¥ billion: [margin, total risk] */
  var RG = [['Start of year', 600, 400], ['After a typhoon and a market fall', 380, 400], ['After reinsurance and new capital', 420, 340]];
  var rgRatio = function (r) { return Math.round(100 * r[1] / (r[2] / 2)); };
  var RG_R = RG.map(rgRatio);
  if (RG_R.join() !== '300,190,247') throw new Error('regulation-solvency: data');
  var RG_AR = [['Capital', 'Solvency', 'purple'], ['Reserves', 'Enough set aside', 'blue'], ['Conduct', 'Fair sales, fair claims', 'green'], ['Governance', 'Risk, audit, reports', 'amber']];
  var RG_AN = ids('isr3-d-a', 4);
  var RG_PX = 1.2, RG_X = 150;
  var RG_B = ids('isr3-d-b', 3), RG_L = ids('isr3-d-l', 3), RG_V = ids('isr3-d-v', 3);
  var RG_ALL = RG_AN.concat(RG_B, RG_L, RG_V, ['isr3-d-line', 'isr3-d-card', 'isr3-d-side', 'isr3-d-moral']);
  var rgBars = function (n) { var on = ['isr3-d-line']; for (var k = 0; k < n; k++) on.push('isr3-d-b' + k, 'isr3-d-l' + k, 'isr3-d-v' + k); return on.join(' '); };
  S.push({
    level: 'adv', id: 'regulation-solvency', title: 'Regulation, Solvency and AI', pillar: 'Regulation', file: 'regulation.md',
    tag: 'Regulators make insurers hold <b>enough capital</b>, treat customers <b>fairly</b>, and govern their <b>models</b>.',
    code: rgCode.join('\n'),
    html:
      RG_AR.map(function (s, k) { return I('isr3-d-a' + k, 20 + k * 127, 26, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 118, h: 64, cls: 'isr3-node ' + s[2] + ' hidden' }); }).join('') +
      I('isr3-d-card', 20, 106, '', { w: 505, cls: 'card purple hidden' }) +
      RG.map(function (r, k) {
        var y = 250 + k * 46;
        return I('isr3-d-l' + k, 20, y - 4, r[0], { w: 125, cls: 'isr3-cap hidden', style: 'text-align:right;font-size:11.5px' }) +
          I('isr3-d-b' + k, RG_X, y, '', { w: Math.round(RG_R[k] * RG_PX), h: 30, cls: 'isr3-bar ' + (RG_R[k] < 200 ? 'red' : 'green') + ' hidden' }) +
          I('isr3-d-v' + k, RG_X + Math.round(RG_R[k] * RG_PX) + 6, y + 7, RG_R[k] + '%', { w: 60, cls: 'isr3-bl hidden' });
      }).join('') +
      I('isr3-d-line', RG_X + 200 * RG_PX, 236, '<span class="isr3-ax" style="position:absolute;top:-14px;left:-14px">200%</span>', { w: 2, h: 150, cls: 'hidden', style: 'background:var(--red)' }) +
      I('isr3-d-side', 540, 20, '', { w: 240, cls: 'card gray isr3-side hidden' }) +
      moral('isr3-d-moral', 0, 400, 800, 'Enough capital, fair treatment, governed models'),
    steps: [
      { line: rgAt('# Why insurers are regulated', 'Customers pay now'), say: 'Customers pay <b>now</b> for promises kept <b>years later</b>, and cannot check the insurer’s books. That is why insurers are closely regulated.', run: function (a) {
        a.text('isr3-d-card', hd('If an insurer fails') + li('Claims and future benefits are at risk.') + li('Life policyholders may lose part of decades of savings.') + li('Japan has policyholder protection corporations for life and for non-life, but rules still aim to stop failures early.'));
        side(a, 'isr3-d-side', 'The regulator’s aim', ['Protect policyholders.', 'Keep the market stable and fair.', 'General education, not legal advice: rules change, check the current texts.']);
        paint(a, RG_ALL, 'isr3-d-card isr3-d-side');
      }, wait: 4400 },
      { line: rgAt('# Four areas', 'Capital (solvency)'), say: 'Rules cover four areas: <b>capital</b>, <b>reserves</b>, <b>conduct</b> (how customers are treated) and <b>governance</b> and reporting.', run: function (a) {
        a.text('isr3-d-card', hd('What each area asks') + li('<b>Capital</b>: enough to survive a very bad year.') + li('<b>Reserves</b>: enough set aside for promised claims and benefits.') + li('<b>Conduct</b>: suitable products, clear explanations, fair claims.') + li('<b>Governance</b>: risk management, internal audit, reports to the regulator.'));
        side(a, 'isr3-d-side', 'Who', ['In Japan: the Financial Services Agency (FSA, 金融庁).', 'In the EU: national supervisors under Solvency II.']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side'); mark(a, RG_AN, [], 'isr3-on');
      }, wait: 4400 },
      { line: rgAt('# Japan', 'The FSA supervises', 'Solvency margin ratio ='), say: 'In Japan the <b>FSA</b> supervises insurers under the Insurance Business Act. The classic capital test is the <b>solvency margin ratio</b>: margin ÷ (total risk × ½).', run: function (a) {
        a.text('isr3-d-card', hd('Solvency margin ratio (ソルベンシー・マージン比率)') + li('<b>Margin</b>: capital and other buffers that can absorb losses.') + li('<b>Risk</b>: insurance, catastrophe, interest-rate, asset and other risks, combined by a set formula.') + li('Insurers publish the ratio every year.'));
        side(a, 'isr3-d-side', 'Reading it', ['Higher is safer.', 'The “× ½” in the formula is why 200% is the key line.']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side'); mark(a, RG_AN, ['isr3-d-a0'], 'isr3-on');
      }, wait: 4600 },
      { line: rgAt('Solvency margin ratio ='), say: f('Kaede: margin {0} ÷ (risk {1} × ½) = <b>{2}%</b> (¥ billion). Comfortably above 200%.', RG[0][1], RG[0][2], RG_R[0]), run: function (a) {
        a.text('isr3-d-card', hd('Kaede at the start of the year') + '<div class="field"><i>' + f('{0} ÷ ({1} × ½)', RG[0][1], RG[0][2]) + '</i><b>' + RG_R[0] + '%</b></div>');
        side(a, 'isr3-d-side', 'Healthy', ['Room to absorb a bad year.', 'Rating agencies and customers also watch this.']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side ' + rgBars(1)); mark(a, RG_AN, ['isr3-d-a0'], 'isr3-on');
      }, wait: 4200 },
      { line: rgAt('Below 200%'), say: f('A typhoon and a market fall cut the margin to {0}: the ratio drops to <b>{1}%</b>, below 200%. The regulator can now order <b>early corrective action</b>.', RG[1][1], RG_R[1]), run: function (a) {
        a.text('isr3-d-card', hd('Early corrective action') + li('The FSA can require an improvement plan, and stronger orders at lower ratios.') + li('Boards act well before the line, using their own internal targets.'));
        side(a, 'isr3-d-side', 'Stress', ['Catastrophes hit the margin and the risk at the same time as markets can fall.', 'Insurers run stress tests to see how close they could come to the line.']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side ' + rgBars(2)); mark(a, RG_AN, ['isr3-d-a0'], 'isr3-on');
        a.flash('isr3-d-b1');
      }, wait: 4600 },
      { line: rgAt('Below 200%'), say: f('Kaede buys more reinsurance (risk {0}) and raises capital (margin {1}): back to <b>{2}%</b>.', RG[2][2], RG[2][1], RG_R[2]), run: function (a) {
        a.text('isr3-d-card', hd('Two levers') + li('<b>Reduce risk</b>: reinsurance, less risky investments, writing less of a risky line.') + li('<b>Add margin</b>: new capital from the parent or investors, keeping profits instead of paying dividends.'));
        side(a, 'isr3-d-side', 'Capital management', ['Reinsurance is also a capital tool, not only protection.', 'Plans are agreed in advance, so the board can act quickly.']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side ' + rgBars(3)); mark(a, RG_AN, ['isr3-d-a0'], 'isr3-on');
      }, wait: 4600 },
      { line: rgAt('# Economic value', 'Japan is moving', 'Similar in spirit'), say: 'Japan is moving to an <b>economic value-based solvency ratio (ESR)</b>, which values assets and liabilities at market-consistent values, similar in spirit to <b>Solvency II</b> and the global <b>ICS</b>.', run: function (a) {
        a.text('isr3-d-card', hd('Why economic value?') + li('The old ratio values long life liabilities with fixed assumptions, so interest-rate risk can stay hidden.') + li('An economic view shows how a fall in rates really changes what is owed.') + li('As of 2026, check the FSA’s current rules for exact timing and details.'));
        side(a, 'isr3-d-side', 'Same goal', ['More risk-sensitive capital.', 'Comparable across countries for groups that operate globally.']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side'); mark(a, RG_AN, ['isr3-d-a0', 'isr3-d-a3'], 'isr3-on');
      }, wait: 4800 },
      { line: rgAt('# AI and data', 'Pricing, claims', 'Inventory, validation'), say: 'AI now prices, triages claims, flags fraud and answers customers. Each model needs <b>governance</b>: inventory, validation, explainability, human oversight and privacy.', run: function (a) {
        a.text('isr3-d-card', hd('AI use cases and controls') + li('<b>Pricing</b>: test that factors are fair and allowed.') + li('<b>Claims and fraud</b>: a human decides adverse outcomes.') + li('<b>Chat and service</b>: accurate answers, a clear route to a person.') + li('<b>Data</b>: lawful use under 個人情報保護法 (personal information protection).'));
        side(a, 'isr3-d-side', 'Conduct + AI', ['A model that treats customers unfairly is a conduct problem, not only a technical one.', 'Keep evidence: what the model did and why.']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side'); mark(a, RG_AN, ['isr3-d-a2', 'isr3-d-a3'], 'isr3-on');
      }, wait: 4800 },
      { line: rgAt('# Takeaway', 'Hold enough capital'), say: 'Hold <b>enough capital</b>, treat customers <b>fairly</b>, and <b>govern</b> every model and dataset.', run: function (a) {
        a.text('isr3-d-card', hd('Kaede’s checklist') + li(f('Solvency margin ratio {0}%, with an internal target well above 200%.', RG_R[2])) + li('Preparing for the economic value-based regime.') + li('Model inventory and fairness tests for pricing, claims and fraud models.'));
        side(a, 'isr3-d-side', 'Remember', ['Capital, reserves, conduct, governance.', 'SMR = margin ÷ (risk × ½); 200% is the line.', 'AI is regulated through conduct and data rules.']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side isr3-d-moral'); mark(a, RG_AN, [], 'isr3-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'reinsurance': {
      facts: [
        ['Cedant', 'The insurer that passes (cedes) risk to a reinsurer'],
        ['Quota share', 'Proportional: a fixed share of every premium and loss'],
        ['Excess of loss', 'Non-proportional: pays the part of a loss above the retention, up to a limit'],
        ['Cat XL', 'Excess of loss for all losses from one catastrophe event'],
        ['Ceding commission', 'Paid by the reinsurer to the cedant to cover acquisition and admin costs'],
        ['Retrocession', 'Reinsurance bought by reinsurers']
      ],
      pitfalls: [
        'Forgetting that the insurer still owes the full claim to its customer, even if a reinsurer fails to pay.',
        'Event definitions: an unclear “one event” clause can turn one cat recovery into a dispute.',
        'Buying cover by habit: check each layer against the risk appetite and its price every year.'
      ],
      uses: [
        'Non-life insurers buy cat cover for typhoons, floods and earthquakes.',
        'Life insurers use reinsurance for large individual sums and, increasingly, for blocks of old policies.'
      ],
      interview: [
        { q: 'A ¥1,800m loss under a ¥2,000m xs ¥1,000m excess of loss: who pays what?', a: 'The cedant keeps ¥1,000m (the retention); the reinsurer pays ¥800m.' },
        { q: 'When would an insurer prefer quota share over excess of loss?', a: 'When it needs capital relief across the whole book or support to grow a new line; excess of loss is cheaper for protecting against peaks.' }
      ]
    },
    'actuarial-basics': {
      facts: [
        ['Frequency', 'Claims per unit of exposure (policy-year)'],
        ['Severity', 'Average cost per claim'],
        ['Pure premium', 'Frequency × severity'],
        ['Loss development triangle', 'Claims by accident year (rows) and age (columns)'],
        ['Chain ladder', 'Projects ultimate claims by multiplying paid (or incurred) amounts by development factors'],
        ['保険計理人 hoken keirinin', 'The appointed actuary who confirms reserves and certain calculations in Japan']
      ],
      pitfalls: [
        'Using raw averages that include one huge loss: cap large losses and price them separately.',
        'Applying past development factors after the claims process changed: speeds and patterns shift.',
        'Forgetting inflation and trends between the data period and the period the price will apply.'
      ],
      uses: [
        'Pricing actuaries build rating factors with generalised linear models (GLMs) on frequency and severity.',
        'Reserving actuaries run triangles every quarter and explain changes to the board.'
      ],
      interview: [
        { q: 'Frequency 0.05, severity ¥400,000: what is the pure premium?', a: '0.05 × ¥400,000 = ¥20,000.' },
        { q: 'Why divide by (1 − variable costs − profit) instead of adding them?', a: 'Those costs are a percentage of the final premium itself; dividing makes them exactly that share of the result.' }
      ]
    },
    'fraud-detection': {
      facts: [
        ['Soft fraud', 'Exaggerating a genuine claim'],
        ['Hard fraud', 'Inventing or staging a loss'],
        ['SIU', 'Special investigation unit: investigators who examine suspicious claims'],
        ['Precision', 'True fraud among flagged claims ÷ all flagged claims'],
        ['Recall', 'Fraud caught ÷ all fraud'],
        ['Network analysis', 'Finding links (phones, addresses, shops) between claims']
      ],
      pitfalls: [
        'Training only on investigated cases: the model inherits past blind spots.',
        'Auto-declining on a score: unfair to honest customers and hard to defend.',
        'Proxies for protected traits sneaking in through location or names.'
      ],
      uses: [
        'Insurers share data on suspicious claims through industry systems where the law allows.',
        'Photo forensics check whether damage pictures are reused or edited.'
      ],
      interview: [
        { q: '400 flagged, 150 fraud, 200 fraud in total: precision and recall?', a: 'Precision 150 ÷ 400 = 37.5%; recall 150 ÷ 200 = 75%.' },
        { q: 'How would you set the threshold?', a: 'From investigator capacity and the cost of a check versus the money saved, then monitor precision, recall and fairness over time.' }
      ]
    },
    'regulation-solvency': {
      facts: [
        ['FSA 金融庁', 'Japan’s Financial Services Agency, the insurance supervisor'],
        ['保険業法', 'Insurance Business Act: the main law for insurers in Japan'],
        ['Solvency margin ratio', 'Margin ÷ (total risk × ½); 200% is the early corrective action line'],
        ['ESR', 'Economic value-based solvency ratio: Japan’s newer capital standard'],
        ['Solvency II', 'The EU’s risk-based capital regime for insurers'],
        ['ICS', 'Insurance Capital Standard for internationally active insurance groups']
      ],
      pitfalls: [
        'Treating 200% as a target: boards keep a buffer well above the regulatory line.',
        'Assuming rules are static: check the current regulator texts (as of 2026, this lesson describes structure only).',
        'Running AI models without an owner, validation or a record of decisions.'
      ],
      uses: [
        'Risk teams run an ORSA-style own risk and solvency assessment to plan capital.',
        'Compliance teams check sales materials and claim decisions for fair treatment.'
      ],
      interview: [
        { q: 'Margin 600, total risk 400: what is the solvency margin ratio?', a: '600 ÷ (400 × ½) = 300%.' },
        { q: 'Name two ways to raise a falling solvency ratio.', a: 'Reduce risk (reinsurance, safer assets, writing less risky business) or add margin (new capital, retained profits).' }
      ]
    }
  });
})();
