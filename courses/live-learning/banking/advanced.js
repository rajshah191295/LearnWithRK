/* Banking track: Advanced lessons (level 'adv').
 * Regulation, risk, digital and AI: credit risk and expected loss (with capital), KYC / AML, and digital banking
 * with AI use cases and model risk.
 * Same conventions as core.js: notes lines found by key, every step paints its full end state, numbers from
 * fixed data with checks that throw, sentences with numbers built with f('text {0}', value).
 * Laws and rules are described in structure only, as of 2026. People, companies and figures are fictional examples.
 * General education, not legal or financial advice.
 * CSS: kit classes bnk- in core.css; this level's ids and classes bnv- in advanced.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="bnk-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral bnk-moral hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="bnk-jp">' + j + '</span> <span class="bnk-ro">' + r + '</span>' + (e ? ' <span class="bnk-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('banking ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };


  var S = [];

  /* ======================= 1. Credit risk and expected loss ======================= */
  /* Kaede Bank loan book: [segment, EAD ¥ bn, PD (bp), LGD (%), illustrative risk weight (%), tone] */
  var EL_SEG = [['Mortgages', 300, 50, 20, 35, 'blue'], ['SME loans', 200, 300, 45, 75, 'amber'], ['Corporate', 120, 100, 40, 100, 'purple'],
    ['Consumer', 30, 500, 70, 100, 'red']];
  var elOf = function (r, k) { return r[1] * r[2] * k * r[3] / 1000; };        /* expected loss in ¥ million; k = PD multiplier */
  var EL_EAD = sum(EL_SEG.map(function (r) { return r[1]; }));
  var EL_V = EL_SEG.map(function (r) { return elOf(r, 1); }), EL_S = EL_SEG.map(function (r) { return elOf(r, 2); });
  var EL_TOT = sum(EL_V), EL_STR = sum(EL_S), EL_PROV = 4600, EL_GAP = EL_STR - EL_PROV, EL_PPP = 6500;
  var EL_EAT = Math.round(100 * EL_GAP / EL_PPP);
  var EL_SME_B = Math.round(100 * EL_SEG[1][1] / EL_EAD), EL_SME_L = Math.round(100 * EL_V[1] / EL_TOT);
  /* one loan */
  var EL_1 = [12000000, 300, 45], EL_1V = EL_1[0] * EL_1[1] / 10000 * EL_1[2] / 100;
  /* capital: RWA from the loans (illustrative weights) plus other assets */
  var EL_RWL = sum(EL_SEG.map(function (r) { return r[1] * r[4] / 100; })), EL_RWO = 95, EL_RWA = EL_RWL + EL_RWO, EL_CAP = 52.5;
  var EL_CR = (100 * EL_CAP / EL_RWA).toFixed(1);
  if (EL_EAD !== 650 || EL_V.join() !== '300,2700,480,1050' || EL_TOT !== 4530 || EL_STR !== 9060 || EL_GAP !== 4460 || EL_EAT !== 69 ||
    EL_SME_B !== 31 || EL_SME_L !== 60 || EL_1V !== 162000 || EL_RWL !== 405 || EL_RWA !== 500 || EL_CR !== '10.5') throw new Error('credit-risk-expected-loss: data');
  var el = notes('credit-risk-expected-loss', [
    ['h1', '# Expected loss (EL)'],
    ['f', 'EL = PD × LGD × EAD'],
    ['pd', 'PD: probability of default within a year'],
    ['lgd', 'LGD: share lost if it defaults, after collateral'],
    ['ead', 'EAD: amount owed at the time of default'],
    ['one', f('One SME loan: ¥{0} × 3% × 45% = ¥{1}', num(EL_1[0]), num(EL_1V))],
    ['b1', ''],
    ['h2', '# Kaede Bank loan book (¥ million EL)'],
    ['tot', f('Total EL {0} · provisions held {1}', num(EL_TOT), num(EL_PROV))],
    ['conc', f('SME: {0}% of loans but {1}% of EL', EL_SME_B, EL_SME_L)],
    ['b2', ''],
    ['h3', '# Stress test: PDs double'],
    ['str', f('EL {0} · shortfall {1} · {2}% of pre-provision profit', num(EL_STR), num(EL_GAP), EL_EAT)],
    ['b3', ''],
    ['h4', '# Unexpected loss → capital'],
    ['cap', f('Capital {0} ÷ risk-weighted assets {1} = {2}%', EL_CAP, EL_RWA, EL_CR)],
    ['min', 'Basel III minimum: 8% total, CET1 4.5%, plus buffers'],
    ['b4', ''],
    ['jp', '# 信用リスク · 貸倒引当金 · 債務者区分']
  ]);
  var EL_L = ids('bnv-el-l', 4), EL_B = ids('bnv-el-b', 4), EL_F = ids('bnv-el-f', 3);
  var EL_ALL = EL_L.concat(EL_B, EL_F, ['bnv-el-fx', 'bnv-el-one', 'bnv-el-cap', 'bnv-el-tot', 'bnv-el-prov', 'bnv-el-rw', 'bnv-el-side', 'bnv-el-moral']);
  var EL_PX = 0.08;
  var EL_BOOK = EL_L.concat(EL_B).join(' ') + ' bnv-el-cap';
  var elBars = function (a, k, hl) {
    EL_SEG.forEach(function (r, i) {
      var v = elOf(r, k);
      a.text('bnv-el-l' + i, f('{0} · EAD {1} · PD {2}%', r[0], r[1], (r[2] * k / 100).toFixed(1)));
      a.css('bnv-el-b' + i, 'width', Math.max(40, Math.round(v * EL_PX)) + 'px');
      a.text('bnv-el-b' + i, '<span>' + num(v) + '</span>');
    });
    mark(a, EL_B, hl, 'bnv-hl');
    a.text('bnv-el-tot', f('Total expected loss: <b>{0}</b>', num(k === 1 ? EL_TOT : EL_STR)));
    tone(a, 'bnv-el-tot', k === 1 ? 'blue' : 'red');
  };
  S.push({
    level: 'adv', id: 'credit-risk-expected-loss', title: 'Credit Risk and Expected Loss', pillar: 'Risk', file: 'credit-risk.md',
    tag: 'Lending is a bet on repayment. <b>Expected loss</b> = PD × LGD × EAD is priced in and provisioned; the <b>unexpected</b> part needs capital.',
    code: el.code,
    html: I('bnv-el-fx', 20, 30, '<b>EL = PD × LGD × EAD</b>', { w: 460, cls: 'bnk-tag purple bnv-big hidden' }) +
      [['PD', 'Will they default?', 'probability · %'], ['LGD', 'How much is lost?', 'after collateral · %'], ['EAD', 'How much is owed?', 'balance · ¥']].map(function (r, k) {
        return I('bnv-el-f' + k, 20 + k * 158, 92, '<b>' + r[0] + '</b><small>' + r[1] + '</small><small>' + r[2] + '</small>', { w: 146, h: 92, cls: 'bnk-box ' + ['blue', 'amber', 'green'][k] + ' hidden' });
      }).join('') +
      I('bnv-el-one', 20, 206, '', { w: 460, cls: 'card gray hidden' }) +
      I('bnv-el-cap', 20, 30, 'Expected loss by segment (¥ million a year)', { w: 460, cls: 'bnk-cap hidden' }) +
      EL_SEG.map(function (r, k) {
        return I('bnv-el-l' + k, 20, 58 + k * 62, '', { w: 460, cls: 'bnk-cap bnv-segl hidden' }) +
          I('bnv-el-b' + k, 20, 78 + k * 62, '', { w: 40, h: 30, cls: 'bnk-bar ' + r[5] + ' hidden' });
      }).join('') +
      I('bnv-el-tot', 20, 312, '', { w: 300, cls: 'bnk-tag hidden' }) +
      I('bnv-el-prov', 20, 352, '', { w: 460, cls: 'bnk-tag hidden' }) +
      I('bnv-el-rw', 20, 30, '', { w: 460, cls: 'card purple hidden' }) +
      I('bnv-el-side', 506, 30, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnv-el-moral', 0, 404, 800, 'Price and provision the expected; hold capital for the unexpected'),
    steps: [
      { line: el.at('h1', 'f', 'pd', 'lgd', 'ead'), say: '<b>Credit risk</b> is the chance a borrower does not repay. Three numbers measure it: <b>PD</b>, <b>LGD</b> and <b>EAD</b>.', run: function (a) {
        a.text('bnv-el-side', hd('Three drivers') + li('<b>PD</b> comes from ratings and scorecards.') + li('<b>LGD</b> depends on collateral and guarantees.') +
          li('<b>EAD</b> is the balance, plus unused credit lines that may be drawn.'));
        paint(a, EL_ALL, 'bnv-el-fx ' + EL_F.join(' ') + ' bnv-el-side');
      }, wait: 4000 },
      { line: el.at('one'), say: f('One SME loan of ¥{0}: PD 3%, LGD 45%. Expected loss = <b>¥{1}</b> a year.', num(EL_1[0]), num(EL_1V)), run: function (a) {
        a.text('bnv-el-one', hd('One loan') + li(f('¥{0} × 3% × 45% = <b>¥{1}</b>', num(EL_1[0]), num(EL_1V))) +
          li('That is the average loss to expect, not what will happen to this one loan: it either repays or defaults.'));
        a.text('bnv-el-side', hd('Pricing') + li(f('EL as a rate: {0} ÷ {1} = 1.35% a year.', num(EL_1V), num(EL_1[0]))) +
          li('The loan rate must cover funding, costs, expected loss and a return on capital.'));
        paint(a, EL_ALL, 'bnv-el-fx ' + EL_F.join(' ') + ' bnv-el-one bnv-el-side');
      }, wait: 4200 },
      { line: el.at('h2'), say: 'Across the book, each segment has its own PD and LGD. Mortgages are large but safe; consumer loans are small but risky.', run: function (a) {
        elBars(a, 1, []);
        a.text('bnv-el-side', hd('By segment') + li('Mortgages: low PD, and the house as collateral keeps LGD low.') + li('Consumer loans: unsecured, so LGD is high.'));
        paint(a, EL_ALL, EL_BOOK + ' bnv-el-side');
      }, wait: 4000 },
      { line: el.at('tot'), say: f('Total expected loss is <b>{0}</b> (¥ million). Kaede holds provisions of {1}, so the expected loss is covered.', num(EL_TOT), num(EL_PROV)), run: function (a) {
        elBars(a, 1, []);
        a.text('bnv-el-prov', f('Provisions held {0} ≥ EL {1} ✓', num(EL_PROV), num(EL_TOT)));
        tone(a, 'bnv-el-prov', 'green');
        a.text('bnv-el-side', hd('Provisions') + li('A <b>provision</b> (allowance) is set aside from profit for losses the bank expects.') +
          li('New provisions are the <b>credit costs</b> in the profit chain.'));
        paint(a, EL_ALL, EL_BOOK + ' bnv-el-tot bnv-el-prov bnv-el-side');
      }, wait: 4000 },
      { line: el.at('conc'), say: f('<b>Concentration</b>: SME loans are {0}% of the book but {1}% of expected loss.', EL_SME_B, EL_SME_L), run: function (a) {
        elBars(a, 1, ['bnv-el-b1']);
        a.text('bnv-el-prov', f('Provisions held {0} ≥ EL {1} ✓', num(EL_PROV), num(EL_TOT)));
        tone(a, 'bnv-el-prov', 'green');
        a.text('bnv-el-side', hd('Concentration risk') + li('A regional bank lends mostly to local firms in a few industries.') +
          li('One local downturn can hit many borrowers at once, so limits per industry and per borrower matter.'));
        paint(a, EL_ALL, EL_BOOK + ' bnv-el-tot bnv-el-prov bnv-el-side');
      }, wait: 4000 },
      { line: el.at('h3', 'str'), say: f('<b>Stress test</b>: in a recession every PD doubles. Expected loss jumps to <b>{0}</b>.', num(EL_STR)), run: function (a) {
        elBars(a, 2, []);
        a.text('bnv-el-prov', f('Provisions {0} · shortfall {1}', num(EL_PROV), num(EL_GAP)));
        tone(a, 'bnv-el-prov', 'red');
        a.text('bnv-el-side', hd('Stress testing') + li('Regulators and the bank itself ask: what if the economy turns?') +
          li('Scenarios move PDs, LGDs and collateral values together.'));
        paint(a, EL_ALL, EL_BOOK + ' bnv-el-tot bnv-el-prov bnv-el-side');
      }, wait: 4000 },
      { line: el.at('str'), say: f('The extra provisions of {0} would eat <b>{1}%</b> of the year\'s pre-provision profit of {2}.', num(EL_GAP), EL_EAT, num(EL_PPP)), run: function (a) {
        elBars(a, 2, []);
        a.text('bnv-el-prov', f('Shortfall {0} = {1}% of pre-provision profit {2}', num(EL_GAP), EL_EAT, num(EL_PPP)));
        tone(a, 'bnv-el-prov', 'red');
        a.text('bnv-el-side', hd('Through the cycle') + li('Good years build profit and capital; bad years spend them.') +
          li('Losses beyond profit reduce equity, the cushion from the first lesson.'));
        paint(a, EL_ALL, EL_BOOK + ' bnv-el-tot bnv-el-prov bnv-el-side');
        a.flash('bnv-el-prov');
      }, wait: 4200 },
      { line: el.at('h4', 'cap', 'min'), say: f('Losses <b>beyond</b> the expected are covered by capital. Capital ÷ risk-weighted assets = <b>{0}%</b>.', EL_CR), run: function (a) {
        a.text('bnv-el-rw', hd('Risk-weighted assets (illustrative weights)') + '<div class="bnk-tbl"><table><tr><th>' + 'Segment' + '</th><th class="n">' + 'EAD' +
          '</th><th class="n">' + 'Weight' + '</th><th class="n">' + 'RWA' + '</th></tr>' +
          EL_SEG.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="n">' + r[1] + '</td><td class="n">' + r[4] + '%</td><td class="n">' + (r[1] * r[4] / 100) + '</td></tr>'; }).join('') +
          '<tr><td>' + 'Securities and other' + '</td><td></td><td></td><td class="n">' + EL_RWO + '</td></tr>' +
          '<tr class="bnk-hl"><td>' + 'Total RWA' + '</td><td></td><td></td><td class="n">' + EL_RWA + '</td></tr></table></div>' +
          li(f('Capital {0} ÷ RWA {1} = <b>{2}%</b>', EL_CAP, EL_RWA, EL_CR)));
        a.text('bnv-el-side', hd('Basel III, in short') + li('Riskier assets carry higher weights, so they need more capital.') +
          li('Internationally active banks: 8% total capital, 4.5% CET1, plus buffers.') +
          li('Japan\'s domestic-standard banks use a separate domestic ratio with a 4% minimum.'));
        paint(a, EL_ALL, 'bnv-el-rw bnv-el-side');
      }, wait: 4600 },
      { line: el.at('jp'), say: 'In Japanese: credit risk is <b>信用リスク</b>, the loan-loss allowance <b>貸倒引当金</b>, and banks grade every borrower into a <b>債務者区分</b>.', run: function (a) {
        elBars(a, 1, []);
        a.text('bnv-el-prov', f('Provisions held {0} ≥ EL {1} ✓', num(EL_PROV), num(EL_TOT)));
        tone(a, 'bnv-el-prov', 'green');
        a.text('bnv-el-side', hd('In Japanese') + li(jp('信用リスク', 'shinyou risuku', 'credit risk')) + li(jp('貸倒引当金', 'kashidaore hikiatekin', 'loan-loss allowance')) +
          li(jp('債務者区分', 'saimusha kubun', 'borrower grade')) + li('正常先 · 要注意先 · 破綻懸念先 · 実質破綻先 · 破綻先'));
        paint(a, EL_ALL, EL_BOOK + ' bnv-el-tot bnv-el-prov bnv-el-side bnv-el-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. KYC and anti-money laundering ======================= */
  /* one month of monitoring at Kaede Bank */
  var AM_F = [['Transactions', 2000000, 'gray'], ['Alerts from rules', 4000, 'amber'], ['Escalated after review', 120, 'red'], ['Reports filed (STR)', 30, 'purple']];
  var AM_FP = Math.round(100 * (AM_F[1][1] - AM_F[2][1]) / AM_F[1][1]);
  var AM_MIN = 20, AM_HRS = Math.round(AM_F[1][1] * AM_MIN / 60);
  /* model triage: reviewing the top share of alerts by risk score finds this many of the 30 STR cases */
  var AM_TOP = 40, AM_TOPN = AM_F[1][1] * AM_TOP / 100, AM_HIT = 27, AM_REC = Math.round(100 * AM_HIT / AM_F[3][1]);
  if (AM_FP !== 97 || AM_HRS !== 1333 || AM_TOPN !== 1600 || AM_REC !== 90) throw new Error('kyc-aml: data');
  var am = notes('kyc-aml', [
    ['h1', '# Know your customer (KYC)'],
    ['k1', 'Verify identity: documents or eKYC'],
    ['k2', 'Find the beneficial owner of a company'],
    ['k3', 'Record the purpose of the relationship'],
    ['k4', 'Rate the risk: low · medium · high'],
    ['k5', 'Screen against sanctions and PEP lists'],
    ['b1', ''],
    ['h2', '# Transaction monitoring'],
    ['r1', 'Rules: structuring, rapid in-and-out, high-risk countries'],
    ['fun', f('{0} transactions → {1} alerts → {2} escalated → {3} reports', num(AM_F[0][1]), num(AM_F[1][1]), AM_F[2][1], AM_F[3][1])],
    ['fp', f('{0}% of alerts are false positives · about {1} analyst hours', AM_FP, num(AM_HRS))],
    ['b2', ''],
    ['h3', '# Machine learning triage'],
    ['ml', f('Top {0}% of alerts by score hold {1}% of the real cases', AM_TOP, AM_REC)],
    ['hum', 'People still decide; the model only sets the order'],
    ['b3', ''],
    ['h4', '# Japan'],
    ['law', '犯罪収益移転防止法: verification and suspicious transaction reports'],
    ['fatf', 'FATF reviews and FSA guidelines push a risk-based approach']
  ]);
  var AM_K = [['Identify', 'ID check · eKYC', 'blue'], ['Owner', 'beneficial owner', 'blue'], ['Purpose', 'why this account?', 'blue'], ['Risk rating', 'low · medium · high', 'amber'],
    ['Screening', 'sanctions · PEP', 'red']];
  var AM_KB = ids('bnv-am-k', 5), AM_KW = ids('bnv-am-kw', 4), AM_FB = ids('bnv-am-f', 4), AM_RU = ids('bnv-am-r', 3);
  var AM_ALL = AM_KB.concat(AM_FB, AM_RU, ['bnv-am-cust', 'bnv-am-rate', 'bnv-am-fp', 'bnv-am-ml', 'bnv-am-side', 'bnv-am-moral']);
  var AM_FW = [460, 390, 320, 250];
  var amKyc = function (a, on) { mark(a, AM_KB, on.map(function (k) { return 'bnv-am-k' + k; }), 'bnk-on'); };
  S.push({
    level: 'adv', id: 'kyc-aml', title: 'KYC and Anti-Money Laundering', pillar: 'Regulation', file: 'kyc-aml.md',
    tag: 'Banks must <b>know their customers</b> and <b>watch transactions</b> for money laundering, then report what looks suspicious.',
    code: am.code,
    html: svg(range(4).map(function (k) { var x = 20 + k * 94 + 86; return wire('bnv-am-kw' + k, 'M ' + x + ' 76 L ' + (x + 8) + ' 76', {}); }).join('')) +
      AM_K.map(function (r, k) { return I('bnv-am-k' + k, 20 + k * 94, 40, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 86, h: 72, cls: 'bnk-box ' + r[2] + ' hidden' }); }).join('') +
      I('bnv-am-cust', 20, 130, '', { w: 460, cls: 'card gray hidden' }) +
      I('bnv-am-rate', 20, 300, '', { w: 460, cls: 'bnk-tag hidden' }) +
      [['Structuring', 'many cash deposits just under the ID-check threshold'], ['Rapid in-and-out', 'money arrives and leaves within days'], ['High-risk country', 'transfers to or from listed jurisdictions']].map(function (r, k) {
        return I('bnv-am-r' + k, 20 + k * 158, 40, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 146, h: 92, cls: 'bnk-box amber hidden' });
      }).join('') +
      AM_F.map(function (r, k) {
        return I('bnv-am-f' + k, 20 + (460 - AM_FW[k]) / 2, 150 + k * 46, '<span>' + r[0] + ' · ' + num(r[1]) + '</span>', { w: AM_FW[k], h: 38, cls: 'bnk-bar bnv-fun ' + r[2] + ' hidden' });
      }).join('') +
      I('bnv-am-fp', 20, 340, '', { w: 460, cls: 'bnk-tag red hidden' }) +
      I('bnv-am-ml', 20, 40, '', { w: 460, cls: 'card purple hidden' }) +
      I('bnv-am-side', 506, 30, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnv-am-moral', 0, 404, 800, 'Know the customer, watch the money, report what looks wrong'),
    steps: [
      { line: am.at('h1', 'k1'), say: 'Opening an account starts with <b>KYC</b>: confirm the customer is who they say they are.', run: function (a) {
        amKyc(a, [0]);
        a.text('bnv-am-cust', hd('New customer: Kojima Trading (fictional)') + li('A small import company, opening a business account online.') +
          li('Directors\' ID checked by eKYC; company registration checked.'));
        a.text('bnv-am-side', hd('Identify') + li('For people: photo ID, often checked by an app (eKYC).') + li('For companies: registration, directors and representatives.'));
        paint(a, AM_ALL, AM_KB.join(' ') + ' bnv-am-cust bnv-am-side');
        wires(a, AM_KW, AM_KW.join(' '));
      }, wait: 3800 },
      { line: am.at('k2', 'k3'), say: 'For a company, find the <b>beneficial owner</b>: the real people who own or control it. Then record why it needs the account.', run: function (a) {
        amKyc(a, [1, 2]);
        a.text('bnv-am-cust', hd('Kojima Trading') + li('Owner: 100% held by one director → beneficial owner identified.') + li('Purpose: paying overseas suppliers, receiving sales from shops.'));
        a.text('bnv-am-side', hd('Why it matters') + li('Criminals hide behind chains of companies.') + li('The stated purpose sets what "normal" activity looks like later.'));
        paint(a, AM_ALL, AM_KB.join(' ') + ' bnv-am-cust bnv-am-side');
        wires(a, AM_KW, AM_KW.join(' '));
      }, wait: 4000 },
      { line: am.at('k4', 'k5'), say: 'Rate the <b>risk</b> and <b>screen</b> names against sanctions and PEP lists. Higher risk means more checks and closer monitoring.', run: function (a) {
        amKyc(a, [3, 4]);
        a.text('bnv-am-cust', hd('Risk factors') + li('Business type: trading · cross-border payments → higher') + li('Country of suppliers: medium · channel: online only → higher'));
        a.text('bnv-am-rate', 'Risk rating: MEDIUM-HIGH · enhanced due diligence');
        tone(a, 'bnv-am-rate', 'amber');
        a.text('bnv-am-side', hd('Screening') + li('<b>Sanctions</b>: people and firms banks must not deal with.') +
          li('<b>PEPs</b>: politically exposed persons, who need extra care.') + li('Name matches are fuzzy, so most hits are cleared by an analyst.'));
        paint(a, AM_ALL, AM_KB.join(' ') + ' bnv-am-cust bnv-am-rate bnv-am-side');
        wires(a, AM_KW, AM_KW.join(' '));
      }, wait: 4200 },
      { line: am.at('h2', 'r1'), say: 'After onboarding, <b>transaction monitoring</b> rules scan every payment for patterns linked to laundering.', run: function (a) {
        a.text('bnv-am-side', hd('Typical rules') + li('Thresholds and patterns, tuned by customer risk rating.') + li('In Japan, large cash transactions already require identity checks, so splitting them is a red flag.'));
        paint(a, AM_ALL, AM_RU.join(' ') + ' bnv-am-side');
        wires(a, AM_KW, '');
      }, wait: 3800 },
      { line: am.at('fun'), say: f('One month: <b>{0}</b> transactions produce {1} alerts. Analysts escalate {2}, and the bank files <b>{3}</b> suspicious transaction reports.', num(AM_F[0][1]), num(AM_F[1][1]), AM_F[2][1], AM_F[3][1]), run: function (a) {
        a.text('bnv-am-side', hd('The alert funnel') + li('Bars are not to scale: each stage is far smaller than the last.') +
          li('An <b>STR</b> goes to the authorities; the customer must not be told (no tipping off).'));
        paint(a, AM_ALL, AM_RU.join(' ') + ' ' + AM_FB.join(' ') + ' bnv-am-side');
        wires(a, AM_KW, '');
      }, wait: 4200 },
      { line: am.at('fp'), say: f('<b>{0}%</b> of alerts are false positives. At {1} minutes each, reviewing them takes about <b>{2}</b> analyst hours a month.', AM_FP, AM_MIN, num(AM_HRS)), run: function (a) {
        a.text('bnv-am-fp', f('False positives {0}% · {1} alerts × {2} min ≈ {3} h', AM_FP, num(AM_F[1][1]), AM_MIN, num(AM_HRS)));
        a.text('bnv-am-side', hd('The cost problem') + li('Loose rules catch more but bury analysts in noise.') + li('Tight rules miss real cases. Regulators expect a documented, risk-based balance.'));
        paint(a, AM_ALL, AM_RU.join(' ') + ' ' + AM_FB.join(' ') + ' bnv-am-fp bnv-am-side');
        wires(a, AM_KW, '');
        a.flash('bnv-am-fp');
      }, wait: 4200 },
      { line: am.at('h3', 'ml', 'hum'), say: f('A <b>machine learning</b> model scores each alert. The top {0}% ({1} alerts) contain <b>{2} of the {3}</b> real cases.', AM_TOP, num(AM_TOPN), AM_HIT, AM_F[3][1]), run: function (a) {
        a.text('bnv-am-ml', hd('Alert triage with a model') +
          '<div class="bnv-split"><div class="bnv-hi" style="width:' + AM_TOP + '%">' + f('top {0}% · {1} alerts · {2} real cases', AM_TOP, num(AM_TOPN), AM_HIT) + '</div>' +
          '<div class="bnv-lo">' + f('rest · {0} alerts · {1} real cases', num(AM_F[1][1] - AM_TOPN), AM_F[3][1] - AM_HIT) + '</div></div>' +
          li('Analysts review high scores first and faster; low scores get a lighter check, never none.') +
          li('Each score comes with its reasons, so an analyst and an auditor can see why.'));
        a.text('bnv-am-side', hd('Human in the loop') + li('The model orders the work; a person makes every reporting decision.') +
          li('The model is validated, monitored for drift and explained to the regulator.'));
        paint(a, AM_ALL, 'bnv-am-ml bnv-am-side');
        wires(a, AM_KW, '');
      }, wait: 4600 },
      { line: am.at('h4', 'law', 'fatf'), say: 'In Japan the <b>Act on Prevention of Transfer of Criminal Proceeds</b> sets verification and reporting duties; FATF reviews and FSA guidelines push a risk-based approach.', run: function (a) {
        amKyc(a, []);
        a.text('bnv-am-cust', hd('Japan, in structure') + li('The Act requires verification at account opening and certain transactions, record keeping, and suspicious transaction reports.') +
          li('FATF\'s 2021 review of Japan and the FSA\'s AML/CFT guidelines led banks to update customer information and risk ratings.'));
        a.text('bnv-am-side', hd('In Japanese') + li(jp('本人確認', 'honnin kakunin', 'identity verification')) + li(jp('実質的支配者', 'jisshitsuteki shihaisha', 'beneficial owner')) +
          li(jp('疑わしい取引の届出', 'utagawashii torihiki no todokede', 'STR')));
        paint(a, AM_ALL, AM_KB.join(' ') + ' bnv-am-cust bnv-am-side');
        wires(a, AM_KW, AM_KW.join(' '));
      }, wait: 4600 },
      { line: am.at('h1', 'h2', 'h3'), say: 'KYC at the start, monitoring every day, reports when something looks wrong, and AI to point people at the riskiest cases first.', run: function (a) {
        amKyc(a, []);
        a.text('bnv-am-fp', f('False positives {0}% · {1} alerts × {2} min ≈ {3} h', AM_FP, num(AM_F[1][1]), AM_MIN, num(AM_HRS)));
        a.text('bnv-am-side', hd('Remember') + li('AML is a legal duty, not an option: fines and business orders follow failures.') + li('Good customer data at onboarding makes every later step work.'));
        paint(a, AM_ALL, AM_RU.join(' ') + ' ' + AM_FB.join(' ') + ' bnv-am-side bnv-am-moral');
        wires(a, AM_KW, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Digital banking and AI use cases ======================= */
  /* one day of online transfers at Kaede Bank and a fraud model at two thresholds: [threshold, flagged, fraud caught] */
  var AI_N = 100000, AI_FR = 50;
  var AI_TH = [['0.9', 150, 30], ['0.7', 600, 45]];
  var aiPrec = function (t) { return (100 * t[2] / t[1]).toFixed(1); }, aiRec = function (t) { return Math.round(100 * t[2] / AI_FR); };
  var aiFalse = function (t) { return t[1] - t[2]; };
  if (aiPrec(AI_TH[0]) !== '20.0' || aiRec(AI_TH[0]) !== 60 || aiPrec(AI_TH[1]) !== '7.5' || aiRec(AI_TH[1]) !== 90 || aiFalse(AI_TH[0]) !== 120 || aiFalse(AI_TH[1]) !== 555) throw new Error('digital-and-ai: data');
  var ai = notes('digital-and-ai', [
    ['h1', '# Open banking'],
    ['api', 'Fintech app → bank API, with the customer\'s consent'],
    ['jp1', 'Japan 2017: registration for payment intermediaries'],
    ['b1', ''],
    ['h2', '# AI use cases in a bank'],
    ['uc', 'Fraud · credit scoring · AML triage · documents · assistants'],
    ['b2', ''],
    ['h3', '# Fraud model: choose a threshold'],
    ['day', f('{0} transfers a day, {1} of them fraud', num(AI_N), AI_FR)],
    ['t1', f('Score ≥ {0}: flag {1}, catch {2} · {3}% of fraud', AI_TH[0][0], AI_TH[0][1], AI_TH[0][2], aiRec(AI_TH[0]))],
    ['t2', f('Score ≥ {0}: flag {1}, catch {2} · {3}% of fraud', AI_TH[1][0], AI_TH[1][1], AI_TH[1][2], aiRec(AI_TH[1]))],
    ['b3', ''],
    ['h4', '# Generative AI'],
    ['gen', 'Staff assistant: answers from manuals, with sources'],
    ['b4', ''],
    ['h5', '# Model risk management'],
    ['mr', 'Explain · test for bias · monitor drift · human sign-off'],
    ['b5', ''],
    ['jp', '# 不正検知 · 生成AI · 説明可能性']
  ]);
  var AI_UC = [['Fraud detection', 'score every payment', 'red'], ['Credit scoring', 'faster SME decisions', 'blue'], ['AML triage', 'rank alerts', 'amber'],
    ['Document AI', 'read forms and IDs', 'purple'], ['Staff assistant', 'search manuals', 'green'], ['Customer chat', 'answer simple questions', 'green']];
  var AI_U = ids('bnv-ai-u', 6), AI_T = ids('bnv-ai-t', 2);
  var AI_P = ['bnv-ai-tx', 'bnv-ai-mdl', 'bnv-ai-ok', 'bnv-ai-chk', 'bnv-ai-blk'];
  var AI_PW = ['bnv-ai-w0', 'bnv-ai-w1', 'bnv-ai-w2', 'bnv-ai-w3'];
  var AI_OW = ['bnv-ai-w4', 'bnv-ai-w5'];
  var AI_ALL = AI_U.concat(AI_T, AI_P, ['bnv-ai-fin', 'bnv-ai-gw', 'bnv-ai-core', 'bnv-ai-con', 'bnv-ai-gen', 'bnv-ai-side', 'bnv-ai-moral']);
  var aiTile = function (t, k, hl) {
    return hd(f('Threshold {0}', t[0])) + li(f('Flagged {0} · fraud caught {1} of {2}', t[1], t[2], AI_FR)) +
      li(f('Caught (recall) <b>{0}%</b> · flags that are fraud (precision) <b>{1}%</b>', aiRec(t), aiPrec(t))) +
      li(f('Good customers stopped: <b>{0}</b>', aiFalse(t)), hl ? 'bnk-bad' : '');
  };
  S.push({
    level: 'adv', id: 'digital-and-ai', title: 'Digital Banking and AI Use Cases', pillar: 'Digital & AI', file: 'digital-ai.md',
    tag: 'Banks open <b>APIs</b> to partners and use <b>AI</b> for fraud, credit and AML, under strict <b>model risk</b> controls.',
    code: ai.code,
    html: svg(wire('bnv-ai-w4', 'M 150 100 L 176 100', {}) + wire('bnv-ai-w5', 'M 306 100 L 332 100', {}) +
      wire('bnv-ai-w0', 'M 120 96 L 146 96', {}) + wire('bnv-ai-w1', 'M 286 80 L 330 58', {}) + wire('bnv-ai-w2', 'M 286 96 L 330 96', {}) +
      wire('bnv-ai-w3', 'M 286 112 L 330 136', {})) +
      I('bnv-ai-fin', 20, 70, '<b>Fintech app</b><small>budgeting service</small>', { w: 130, h: 60, cls: 'bnk-box purple hidden' }) +
      I('bnv-ai-gw', 178, 70, '<b>Bank API</b><small>gateway · OAuth</small>', { w: 126, h: 60, cls: 'bnk-box blue hidden' }) +
      I('bnv-ai-core', 334, 70, '<b>Core banking</b><small>balances · history</small>', { w: 146, h: 60, cls: 'bnk-box green hidden' }) +
      I('bnv-ai-con', 20, 160, '', { w: 460, cls: 'card gray hidden' }) +
      AI_UC.map(function (r, k) {
        return I('bnv-ai-u' + k, 20 + (k % 3) * 158, 40 + Math.floor(k / 3) * 104, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 146, h: 92, cls: 'bnk-box ' + r[2] + ' hidden' });
      }).join('') +
      I('bnv-ai-tx', 20, 66, '<b>Transfer</b><small>¥480,000 · new payee</small>', { w: 100, h: 60, cls: 'bnk-box gray hidden' }) +
      I('bnv-ai-mdl', 148, 66, '<b>Fraud model</b><small>score 0–1</small>', { w: 136, h: 60, cls: 'bnk-box purple hidden' }) +
      I('bnv-ai-ok', 332, 30, '<b>Allow</b>', { w: 148, h: 40, cls: 'bnk-box green hidden' }) +
      I('bnv-ai-chk', 332, 76, '<b>Check with customer</b>', { w: 148, h: 40, cls: 'bnk-box amber hidden' }) +
      I('bnv-ai-blk', 332, 122, '<b>Hold</b>', { w: 148, h: 40, cls: 'bnk-box red hidden' }) +
      AI_TH.map(function (t, k) { return I('bnv-ai-t' + k, 20 + k * 236, 190, '', { w: 224, cls: 'card ' + (k ? 'amber' : 'blue') + ' hidden' }); }).join('') +
      I('bnv-ai-gen', 20, 40, '', { w: 460, cls: 'card green hidden' }) +
      I('bnv-ai-side', 506, 30, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnv-ai-moral', 0, 404, 800, 'Use AI where it helps people decide, and govern every model'),
    steps: [
      { line: ai.at('h1', 'api'), say: 'With <b>open banking</b>, a customer lets a fintech app read their balances through the bank\'s API, without sharing their password.', run: function (a) {
        a.text('bnv-ai-con', hd('Consent') + li('The customer logs in at the bank and approves what the app may see, and for how long.') +
          li('The app gets a <b>token</b>, never the customer\'s password, and the customer can revoke it.'));
        a.text('bnv-ai-side', hd('Open APIs') + li('Banks publish APIs for balances, transactions and payments.') + li('Partners build services on top: budgeting, accounting, payments.'));
        paint(a, AI_ALL, 'bnv-ai-fin bnv-ai-gw bnv-ai-core bnv-ai-con bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), AI_OW.join(' '));
        a.send('bnv-ai-fin', 'bnv-ai-gw', 'token');
        a.later(700, function () { a.send('bnv-ai-core', 'bnv-ai-fin', 'balance'); });
      }, wait: 4200 },
      { line: ai.at('jp1'), say: 'In Japan, a <b>2017 amendment to the Banking Act</b> created a registration system for these intermediaries and pushed banks to open APIs.', run: function (a) {
        a.text('bnv-ai-con', hd('Japan') + li('Intermediaries register as 電子決済等代行業者 (electronic payment intermediary service providers).') +
          li('Banks and registered providers sign contracts covering security and responsibility for losses.'));
        a.text('bnv-ai-side', hd('Why it mattered') + li('Before, many apps logged in with customers\' passwords ("screen scraping").') + li('APIs with consent are safer and easier to control.'));
        paint(a, AI_ALL, 'bnv-ai-fin bnv-ai-gw bnv-ai-core bnv-ai-con bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), AI_OW.join(' '));
      }, wait: 4200 },
      { line: ai.at('h2', 'uc'), say: 'Inside the bank, <b>AI</b> already helps with fraud, credit decisions, AML alerts, reading documents and answering questions.', run: function (a) {
        a.text('bnv-ai-side', hd('Where AI fits') + li('Many decisions, lots of data, a clear outcome to learn from.') +
          li('Customer-facing uses get the strictest controls; internal assistants are often the first step.'));
        paint(a, AI_ALL, AI_U.join(' ') + ' bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), '');
      }, wait: 4000 },
      { line: ai.at('h3', 'day'), say: f('<b>Fraud detection</b>: a model scores every transfer in milliseconds. Of {0} transfers a day, about {1} are fraud.', num(AI_N), AI_FR), run: function (a) {
        a.text('bnv-ai-side', hd('Real-time scoring') + li('Features: amount, new payee, device, location, time, customer\'s usual pattern.') +
          li('The score decides: allow, check with the customer, or hold.'));
        paint(a, AI_ALL, AI_P.join(' ') + ' bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), AI_PW.join(' '));
        a.send('bnv-ai-tx', 'bnv-ai-mdl', '0.82');
        a.later(700, function () { a.send('bnv-ai-mdl', 'bnv-ai-chk', 'check'); });
      }, wait: 4200 },
      { line: ai.at('t1'), say: f('At a strict threshold of <b>{0}</b>, the bank flags {1} transfers and catches <b>{2}</b> of {3} frauds: few false alarms, but {4}% caught.', AI_TH[0][0], AI_TH[0][1], AI_TH[0][2], AI_FR, aiRec(AI_TH[0])), run: function (a) {
        a.text('bnv-ai-t0', aiTile(AI_TH[0], 0, false));
        a.text('bnv-ai-side', hd('Precision and recall') + li('<b>Recall</b>: share of all fraud that was caught.') + li('<b>Precision</b>: share of flags that really were fraud.'));
        paint(a, AI_ALL, AI_P.join(' ') + ' bnv-ai-t0 bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), AI_PW.join(' '));
      }, wait: 4400 },
      { line: ai.at('t2'), say: f('Lower it to <b>{0}</b>: {1}% of fraud is caught, but <b>{2}</b> good customers are stopped. The threshold is a business decision.', AI_TH[1][0], aiRec(AI_TH[1]), aiFalse(AI_TH[1])), run: function (a) {
        a.text('bnv-ai-t0', aiTile(AI_TH[0], 0, false));
        a.text('bnv-ai-t1', aiTile(AI_TH[1], 1, true));
        a.text('bnv-ai-side', hd('The trade-off') + li('Missed fraud costs money and trust; false alarms annoy customers and fill call centres.') +
          li('Many banks use a middle band that asks the customer to confirm instead of blocking.'));
        paint(a, AI_ALL, AI_P.join(' ') + ' bnv-ai-t0 bnv-ai-t1 bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), AI_PW.join(' '));
      }, wait: 4600 },
      { line: ai.at('h4', 'gen'), say: '<b>Generative AI</b> often starts inside: an assistant that answers staff questions from product manuals and rules, showing its sources.', run: function (a) {
        a.text('bnv-ai-gen', hd('Staff assistant (internal)') + li('Question: "What documents does a sole trader need to open an account?"') +
          li('Answer drafted from the bank\'s own manuals, with links to each source page.') +
          li('Guardrails: no customer data sent outside, answers checked against sources, feedback button.'));
        a.text('bnv-ai-side', hd('Why start inside') + li('Staff can spot a wrong answer before it reaches a customer.') + li('It saves time in branches and call centres.'));
        paint(a, AI_ALL, 'bnv-ai-gen bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), '');
      }, wait: 4400 },
      { line: ai.at('h5', 'mr'), say: '<b>Model risk management</b>: every model is documented, validated, explained, tested for bias and monitored, with people signing off.', run: function (a) {
        a.text('bnv-ai-gen', hd('Model risk checklist') + li('<b>Explain</b>: a declined loan needs reasons a customer can understand.') +
          li('<b>Fairness</b>: test outcomes across customer groups.') + li('<b>Drift</b>: fraud patterns change; monitor and retrain.') +
          li('<b>Privacy</b>: follow Japan\'s personal information law (APPI) and the bank\'s data rules.'));
        a.text('bnv-ai-side', hd('Three lines') + li('The business owns the model; risk validates it; internal audit checks the process.'));
        paint(a, AI_ALL, 'bnv-ai-gen bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), '');
      }, wait: 4600 },
      { line: ai.at('jp'), say: 'In Japanese: fraud detection is <b>不正検知</b>, generative AI <b>生成AI</b>, explainability <b>説明可能性</b>.', run: function (a) {
        a.text('bnv-ai-side', hd('In Japanese') + li(jp('不正検知', 'fusei kenchi', 'fraud detection')) + li(jp('生成AI', 'seisei AI', 'generative AI')) +
          li(jp('説明可能性', 'setsumei kanousei', 'explainability')));
        paint(a, AI_ALL, AI_U.join(' ') + ' bnv-ai-side bnv-ai-moral');
        wires(a, AI_PW.concat(AI_OW), '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'credit-risk-expected-loss': {
      facts: [
        ['Expected loss (EL)', 'PD × LGD × EAD: the average loss to expect, covered by pricing and provisions'],
        ['Unexpected loss', 'Losses above the average in bad years; covered by capital'],
        ['Risk-weighted assets (RWA)', 'Assets multiplied by risk weights; capital ratios are measured against RWA'],
        ['Basel III minimums', 'For internationally active banks: CET1 4.5%, Tier 1 6%, total capital 8%, plus a 2.5% conservation buffer'],
        ['Japan', 'Banks without overseas branches use a domestic standard with a 4% minimum; borrowers are graded into 債務者区分 for provisioning']
      ],
      pitfalls: [
        'Treating EL as a forecast for one loan: it is an average over many loans.',
        'Ignoring concentration: a book that looks diversified by number of loans may depend on one local industry.',
        'Running stress tests only on PD: collateral values and LGD usually worsen at the same time.'
      ],
      uses: [
        'Credit risk teams estimate PD, LGD and EAD models and validate them every year.',
        'Pricing tools add expected loss and the cost of capital to each loan rate.',
        'Stress tests feed capital planning and the board\'s risk appetite.'
      ],
      interview: [
        { q: 'What is the difference between expected and unexpected loss?', a: 'Expected loss is the average loss (PD × LGD × EAD), priced into loans and provisioned. Unexpected loss is the variation above that average in bad years, which capital must absorb.' },
        { q: 'Why does a mortgage need less capital than an unsecured consumer loan?', a: 'It has a lower PD and, thanks to the house as collateral, a lower LGD, so it carries a lower risk weight and less capital per yen lent.' }
      ]
    },
    'kyc-aml': {
      facts: [
        ['KYC / CDD', 'Know your customer / customer due diligence: identity, beneficial owner, purpose, risk rating'],
        ['EDD', 'Enhanced due diligence for higher-risk customers: more documents, source of funds, senior approval'],
        ['Transaction monitoring', 'Rules and models that flag unusual activity for human review'],
        ['STR', 'Suspicious transaction report to the authorities; the customer must not be told'],
        ['Japan', 'The Act on Prevention of Transfer of Criminal Proceeds sets verification and STR duties; the FSA supervises banks\' AML/CFT']
      ],
      pitfalls: [
        'Doing KYC once and never refreshing it: customer information must be kept up to date, more often for higher risk.',
        'Tuning rules only to cut alert numbers, without testing that real cases are still caught.',
        'Letting a model close alerts on its own with no human review or audit trail.'
      ],
      uses: [
        'Onboarding apps combine eKYC, sanctions screening and risk rating in minutes.',
        'Financial intelligence units in banks investigate alerts and file STRs.',
        'Model-based triage ranks alerts so analysts see the riskiest first.'
      ],
      interview: [
        { q: 'Why do AML systems produce so many false positives?', a: 'Rules are set to avoid missing real cases, and normal behaviour varies a lot, so many alerts turn out to be legitimate. The cost is analyst time, which is why banks tune rules and add model-based triage.' },
        { q: 'What is a beneficial owner and why identify one?', a: 'The natural person who ultimately owns or controls a company. Criminals hide behind company chains, so banks must know the real people behind a corporate customer.' }
      ]
    },
    'digital-and-ai': {
      facts: [
        ['Open banking API', 'A bank interface that lets authorised partners access data or start payments with the customer\'s consent'],
        ['電子決済等代行業者', 'Japan\'s registered electronic payment intermediary service providers, created by the 2017 Banking Act amendment'],
        ['Precision / recall', 'Share of flags that are real / share of real cases that are flagged'],
        ['Model risk', 'The risk of loss from a model that is wrong, misused or no longer fits the data'],
        ['APPI', 'Japan\'s Act on the Protection of Personal Information, which governs customer data use']
      ],
      pitfalls: [
        'Judging a fraud model by accuracy: with 50 frauds in 100,000, a model that flags nothing is 99.95% "accurate".',
        'Putting generative AI in front of customers before it has been proven on internal use with human checks.',
        'Training credit models on past decisions that carried bias, then calling the output objective.'
      ],
      uses: [
        'Real-time fraud scoring on transfers, cards and logins.',
        'Document AI reading account-opening and loan forms to cut manual input.',
        'Internal assistants for branch and call-centre staff, grounded in the bank\'s own manuals.'
      ],
      interview: [
        { q: 'How do you choose the threshold for a fraud model?', a: 'By weighing the cost of missed fraud against the cost of false alarms (customer friction, call-centre load), often with a middle band that asks the customer to confirm, and by reviewing precision and recall regularly.' },
        { q: 'What controls would you put on a credit-scoring model?', a: 'Documentation and independent validation, explainable reasons for each decision, fairness tests across groups, drift monitoring, human override and sign-off, and compliance with data-protection rules.' }
      ]
    }
  });
})();
