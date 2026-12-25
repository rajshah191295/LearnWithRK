/* Asset & Wealth Management track: Intermediate lessons (level 'mid').
 * Core processes, systems, data and KPIs: the front-to-back trade flow (the sample architecture), client onboarding
 * and suitability, and performance measurement with attribution.
 * Same conventions as core.js: notes panel with keyed lines (N.at), paint() paints the full end state, numbers come
 * from fixed data with checks that throw. People, companies and figures are fictional. Not investment advice.
 * CSS: core.css (shared kit awm-) and intermediate.css (this level, awi-). */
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
  var li = function (html, cls) { return '<div class="awm-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral awm-moral hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="awm-jp">' + j + '</span> <span class="awm-ro">' + r + '</span>' + (e ? ' <span class="awm-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('wealth-management ' + name + ': notes key not found: ' + arguments[k]);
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

  /* ======================= 1. Front to back: how a trade flows ======================= */
  /* Sakuragi Balanced Fund (fictional, net assets ¥1,000 m) buys 20,000 shares of Kitahama Robotics (fictional) */
  var FB_FUND = 1000000000, FB_SH = 20000, FB_LIMIT = 10, FB_HOLD = 30000000;
  var FB_FILLS = [[10000, 2499], [6000, 2503], [4000, 2503]];   /* [shares, ¥ price] */
  var FB_COM_BP = 5;
  var FB_VAL = sum(FB_FILLS.map(function (r) { return r[0] * r[1]; }));
  var FB_AVG = FB_VAL / FB_SH, FB_COM = FB_VAL * FB_COM_BP / 10000, FB_PAY = FB_VAL + FB_COM;
  var FB_P0 = 100 * FB_HOLD / FB_FUND, FB_ADD = Math.round(100 * 2500 * FB_SH / FB_FUND), FB_P1 = FB_P0 + FB_ADD;
  if (sum(FB_FILLS.map(function (r) { return r[0]; })) !== FB_SH || FB_VAL !== 50020000 || FB_AVG !== 2501 || FB_COM !== 25010 || FB_PAY !== 50045010 ||
    FB_P0 !== 3 || FB_ADD !== 5 || FB_P1 !== 8 || FB_P1 > FB_LIMIT) throw new Error('front-to-back: data');
  var fb = notes('front-to-back', [
    ['h1', '# Front office'],
    ['pm', 'Portfolio manager decides: buy 20,000 Kitahama Robotics'],
    ['oms', 'OMS: order management system, with pre-trade compliance'],
    ['ems', 'EMS / broker: works the order in the market'],
    ['b1', ''],
    ['h2', '# Middle and back office'],
    ['mat', 'Matching: the manager and broker confirm the same details'],
    ['set', 'Settlement at the custodian: shares against cash, T+2'],
    ['acc', 'Accounting: IBOR for traders, ABOR for the official books'],
    ['rec', 'Reconciliation: our records vs the custodian\'s'],
    ['nav', 'NAV and reports for clients and regulators'],
    ['b2', ''],
    ['h3', '# Shared data'],
    ['dat', 'Security master, prices, benchmarks, client and fund data'],
    ['b3', ''],
    ['jp', '# 発注 · 約定 · 照合 · 受渡']
  ]);
  var FB_X = function (k) { return 10 + k * 120; };
  var FB_R1 = [['Portfolio manager', 'Decides', 'purple'], ['OMS', 'order · compliance', 'blue'], ['EMS / broker', 'Executes', 'blue'], ['Exchange', 'Trade done', 'gray']];
  var FB_R2 = [['NAV & reports', 'clients · regulator', 'green'], ['Accounting', 'IBOR · ABOR', 'amber'], ['Custodian', 'settles T+2', 'amber'], ['Matching', 'Confirm trade', 'amber']];
  var FB_A = ids('awi-fb-a', 4), FB_B = ids('awi-fb-b', 4), FB_W = ids('awi-fb-w', 7);
  var FB_ALL = FB_A.concat(FB_B, ['awi-fb-r0', 'awi-fb-r1', 'awi-fb-dat', 'awi-fb-tk', 'awi-fb-side', 'awi-fb-moral']);
  var FB_BOX = FB_A.concat(FB_B);
  /* wires 0-2 along row 1, 3 down, 4-6 back along row 2 */
  var fbWire = function (k) {
    if (k < 3) { var x = FB_X(k) + 104; return 'M ' + x + ' 89 L ' + (x + 14) + ' 89'; }
    if (k === 3) return 'M 422 126 L 422 184';
    var c = 6 - k + 1;   /* 3, 2, 1 */
    return 'M ' + FB_X(c) + ' 223 L ' + (FB_X(c - 1) + 106) + ' 223';
  };
  var fbStep = function (a, on, nWire, hot, tk) {
    paint(a, FB_ALL, 'awi-fb-r0 awi-fb-r1 awi-fb-side ' + on + (tk ? ' awi-fb-tk' : ''));
    wires(a, FB_W, FB_W.slice(0, nWire).join(' '));
    mark(a, FB_BOX, hot, 'awm-on');
    if (tk) a.text('awi-fb-tk', tk);
  };
  S.push({
    level: 'mid', id: 'front-to-back', title: 'Front to Back: How a Trade Flows', pillar: 'Operations', file: 'front-to-back.md',
    tag: 'One buy order touches <b>many systems</b>: decision, compliance, execution, matching, settlement, accounting and the NAV. This is the manager\'s architecture.',
    code: fb.code,
    html: svg(range(7).map(function (k) { return wire('awi-fb-w' + k, fbWire(k), {}); }).join('')) +
      I('awi-fb-r0', 2, 24, '<div class="awm-region-l">Front office</div>', { w: 476, h: 114, cls: 'awm-region hidden' }) +
      I('awi-fb-r1', 2, 158, '<div class="awm-region-l">Middle &amp; back office</div>', { w: 476, h: 114, cls: 'awm-region hidden' }) +
      FB_R1.map(function (r, k) { return I('awi-fb-a' + k, FB_X(k), 52, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 104, h: 74, cls: 'awm-box ' + r[2] + ' hidden' }); }).join('') +
      FB_R2.map(function (r, k) { return I('awi-fb-b' + k, FB_X(k), 186, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 104, h: 74, cls: 'awm-box ' + r[2] + ' hidden' }); }).join('') +
      I('awi-fb-dat', 2, 284, '<b>Shared data</b>: security master · prices · benchmarks · client and fund data', { w: 476, cls: 'awm-tag gray hidden' }) +
      I('awi-fb-tk', 2, 340, '', { w: 476, cls: 'awm-tag blue hidden' }) +
      I('awi-fb-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awi-fb-moral', 0, 404, 800, 'Every trade crosses front, middle and back office: data must agree at each hand-off'),
    steps: [
      { line: fb.at('h1', 'pm'), say: f('The portfolio manager of a ¥{0} m fund decides to buy <b>{1} shares</b> of Kitahama Robotics, about {2}% of the fund.', num(FB_FUND / 1e6), num(FB_SH), FB_ADD), run: function (a) {
        a.text('awi-fb-side', hd('The decision') + li('Comes from research, the fund\'s model or a client mandate.') +
          li('The manager decides, but does not touch cash or shares: other teams and systems do that.'));
        fbStep(a, 'awi-fb-a0', 0, ['awi-fb-a0'], f('Order idea: BUY {0} Kitahama Robotics, about ¥2,500 a share', num(FB_SH)));
      }, wait: 3800 },
      { line: fb.at('oms'), say: f('The order goes into the <b>OMS</b>. Before it leaves, <b>pre-trade compliance</b> checks the fund rules: {0}% + {1}% = {2}%, inside the {3}% limit for one company.', FB_P0, FB_ADD, FB_P1, FB_LIMIT), run: function (a) {
        a.text('awi-fb-side', hd('Pre-trade compliance') + li('Rules from the fund documents and the law: limits per company, per sector, banned lists.') +
          li('A breach <b>blocks</b> the order, or needs a documented override.'));
        fbStep(a, 'awi-fb-a0 awi-fb-a1', 1, ['awi-fb-a1'], f('Check: holding {0}% + {1}% = {2}% ≤ limit {3}% · PASS', FB_P0, FB_ADD, FB_P1, FB_LIMIT));
        a.send('awi-fb-a0', 'awi-fb-a1', '▶');
      }, wait: 4200 },
      { line: fb.at('ems'), say: f('The trader sends it through an <b>EMS</b> to a broker, which buys in {0} pieces. The average price is <b>¥{1}</b>.', FB_FILLS.length, num(FB_AVG)), run: function (a) {
        a.text('awi-fb-side', hd('Execution') + FB_FILLS.map(function (r) { return li(f('{0} shares at ¥{1}', num(r[0]), num(r[1]))); }).join('') +
          li('<b>Best execution</b>: the firm must try to get the best result for the fund, not the easiest.'));
        fbStep(a, 'awi-fb-a0 awi-fb-a1 awi-fb-a2', 2, ['awi-fb-a2'], f('Filled {0} shares · average ¥{1} · value ¥{2}', num(FB_SH), num(FB_AVG), num(FB_VAL)));
        a.send('awi-fb-a1', 'awi-fb-a2', '▶');
      }, wait: 4200 },
      { line: fb.at('ems'), say: f('On the exchange the trade is done: the trade date is <b>T</b>. With commission of {0} bp the fund owes <b>¥{1}</b>.', FB_COM_BP, num(FB_PAY)), run: function (a) {
        a.text('awi-fb-side', hd('Trade date (T)') + li(f('Value ¥{0}', num(FB_VAL))) + li(f('Commission {0} bp = ¥{1}', FB_COM_BP, num(FB_COM))) +
          li(f('Total to pay <b>¥{0}</b>', num(FB_PAY))));
        fbStep(a, FB_A.join(' '), 3, ['awi-fb-a3'], f('Trade done on T · to pay ¥{0}', num(FB_PAY)));
        a.send('awi-fb-a2', 'awi-fb-a3', '▶');
      }, wait: 4000 },
      { line: fb.at('h2', 'mat'), say: 'Now the <b>middle office</b> takes over. The manager and the broker each send their version of the trade; <b>matching</b> checks they agree.', run: function (a) {
        a.text('awi-fb-side', hd('Matching') + li('Shares, price, commission, settlement date and accounts must be identical.') +
          li('A mismatch is a <b>break</b>: fixed before settlement, or the trade fails.'));
        fbStep(a, FB_A.join(' ') + ' awi-fb-b3', 4, ['awi-fb-b3'], 'Ours: 20,000 @ ¥2,501 · Broker: 20,000 @ ¥2,501 · MATCHED');
      }, wait: 4000 },
      { line: fb.at('set'), say: 'Two business days later (<b>T+2</b>, the rule for Japanese shares) the custodian swaps cash for shares at the same moment: <b>delivery versus payment</b>.', run: function (a) {
        a.text('awi-fb-side', hd('Settlement') + li('<b>DVP</b>: the shares and the cash move together, so neither side can be left with nothing.') +
          li('The custodian holds the shares for the fund, apart from the manager.'));
        fbStep(a, FB_A.join(' ') + ' awi-fb-b3 awi-fb-b2', 5, ['awi-fb-b2'], f('T+2: ¥{0} paid · {1} shares received', num(FB_PAY), num(FB_SH)));
        a.send('awi-fb-b3', 'awi-fb-b2', '¥');
      }, wait: 4200 },
      { line: fb.at('acc', 'rec'), say: 'Accounting books the trade twice: an <b>IBOR</b> with live positions for traders and an <b>ABOR</b>, the official books. Every day both are <b>reconciled</b> with the custodian.', run: function (a) {
        a.text('awi-fb-side', hd('Two books') + li('<b>IBOR</b>: investment book of record, updated as trades happen.') +
          li('<b>ABOR</b>: accounting book of record, used for the NAV.') + li('<b>Reconciliation</b>: positions and cash must equal the custodian\'s records.'));
        fbStep(a, FB_A.join(' ') + ' awi-fb-b3 awi-fb-b2 awi-fb-b1', 6, ['awi-fb-b1'], 'Reconciliation: our 20,000 = custodian 20,000 · cash agrees');
      }, wait: 4400 },
      { line: fb.at('nav', 'h3', 'dat'), say: 'Finally the NAV and reports go out. Under every step sits <b>shared data</b>: one security master and one price source, or the systems disagree.', run: function (a) {
        a.text('awi-fb-side', hd('Data is the glue') + li('<b>Security master</b>: one record per security, with its codes and terms.') +
          li('Many vendors sell this whole chain as one platform; others combine best-of-breed systems.'));
        fbStep(a, FB_BOX.join(' ') + ' awi-fb-dat', 7, ['awi-fb-b0'], f('Fund now holds {0}% Kitahama Robotics · NAV struck tonight', FB_P1));
        a.send('awi-fb-b1', 'awi-fb-b0', '▶');
      }, wait: 4200 },
      { line: fb.at('jp'), say: 'In Japanese operations: placing an order is <b>発注</b>, the trade is the <b>約定</b>, matching is <b>照合</b> and settlement is <b>受渡</b>.', run: function (a) {
        a.text('awi-fb-side', hd('In Japanese') + li(jp('発注', 'hacchuu', 'order')) + li(jp('約定日', 'yakujou bi', 'trade date')) +
          li(jp('受渡日', 'ukewatashi bi', 'settlement date')) + li(jp('照合', 'shougou', 'matching')));
        fbStep(a, FB_BOX.join(' ') + ' awi-fb-dat awi-fb-moral', 7, [], '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Onboarding and suitability ======================= */
  /* Ms Aoi Mori (fictional), 45, wants to invest ¥20 m for retirement. Five answers, each scored 1-5. */
  var OB_Q = [['Years until you need the money', '15 years', 4], ['Investment experience', 'Held funds before', 3], ['If your portfolio fell 20%', 'Hold and wait', 3],
    ['How steady is your income', 'Very steady', 4], ['Share of savings invested', 'About 60%', 2]];
  var OB_BANDS = [['Conservative', 5, 9], ['Cautious', 10, 13], ['Balanced', 14, 17], ['Growth', 18, 21], ['Adventurous', 22, 25]];
  var OB_MIX = [['Equity', 50, 'purple'], ['Bonds', 40, 'blue'], ['Cash', 10, 'gray']];
  var OB_AMT = 20000000;
  var OB_SCORE = sum(OB_Q.map(function (r) { return r[2]; }));
  var OB_BAND = OB_BANDS.map(function (b) { return OB_SCORE >= b[1] && OB_SCORE <= b[2]; }).indexOf(true);
  var obYen = function (p) { return OB_AMT * p / 100; };
  if (OB_SCORE !== 16 || OB_BAND !== 2 || sum(OB_MIX.map(function (r) { return r[1]; })) !== 100 || obYen(50) !== 10000000 || obYen(40) !== 8000000 || obYen(10) !== 2000000) throw new Error('onboarding: data');
  var ob = notes('onboarding', [
    ['h1', '# Know your customer (KYC)'],
    ['id', 'Check identity and address'],
    ['aml', 'Source of funds; sanctions and PEP screening'],
    ['b1', ''],
    ['h2', '# Know their situation'],
    ['goal', 'Goal, time horizon, income, other assets'],
    ['q', 'Risk questionnaire: five answers scored 1-5'],
    ['band', f('Score {0} of 25: profile {1} of 5', OB_SCORE, OB_BAND + 1)],
    ['cap', 'Capacity for loss: can they afford a fall?'],
    ['b2', ''],
    ['h3', '# Recommend and record'],
    ['mix', 'Balanced model: equity 50% · bonds 40% · cash 10%'],
    ['rec', 'Write down why it suits the client; review each year'],
    ['b3', ''],
    ['jp', '# 本人確認 · 適合性の原則 · リスク許容度']
  ]);
  var OB_R = ids('awi-ob-q', 5), OB_BD = ids('awi-ob-d', 5), OB_M = ids('awi-ob-m', 3);
  var OB_ALL = OB_R.concat(OB_BD, OB_M, ['awi-ob-kyc', 'awi-ob-cl', 'awi-ob-sc', 'awi-ob-cap', 'awi-ob-rec', 'awi-ob-side', 'awi-ob-moral']);
  var OB_QS = OB_R.join(' '), OB_BS = OB_BD.join(' '), OB_MS = OB_M.join(' ');
  var obRows = function (a, n) {
    range(5).forEach(function (k) {
      a.text('awi-ob-q' + k, '<span class="awi-ob-ql">' + OB_Q[k][0] + '</span><span class="awi-ob-qa">' + OB_Q[k][1] + '</span><b>' + (k < n ? OB_Q[k][2] : '') + '</b>');
    });
    a.text('awi-ob-sc', f('Score {0} of 25', sum(OB_Q.slice(0, n).map(function (r) { return r[2]; }))));
  };
  S.push({
    level: 'mid', id: 'onboarding', title: 'Onboarding a Client: KYC and Risk Profile', pillar: 'Process', file: 'onboarding.md',
    tag: 'Before any advice: check <b>who</b> the client is, learn their <b>situation</b>, measure their <b>risk profile</b>, then recommend and record why it suits them.',
    code: ob.code,
    html:
      I('awi-ob-cl', 10, 26, '<b>Ms Aoi Mori</b> · 45 · company employee · ¥20 m to invest for retirement', { w: 470, cls: 'awm-tag purple hidden' }) +
      I('awi-ob-kyc', 10, 70, '', { w: 470, cls: 'card gray hidden' }) +
      OB_Q.map(function (r, k) { return I('awi-ob-q' + k, 10, 70 + k * 38, '', { w: 470, h: 32, cls: 'awi-ob-row hidden' }); }).join('') +
      I('awi-ob-sc', 330, 262, '', { w: 150, cls: 'awm-tag blue hidden' }) +
      OB_BANDS.map(function (b, k) { return I('awi-ob-d' + k, 10 + k * 95, 322, '<b>' + (k + 1) + '</b><small>' + b[0] + '</small><small>' + b[1] + '–' + b[2] + '</small>', { w: 90, h: 66, cls: 'awm-box gray hidden' }); }).join('') +
      OB_MIX.map(function (r, k) {
        return I('awi-ob-m' + k, 10 + k * 161, 322, '<small>' + r[0] + '</small><b>' + r[1] + '%</b><i>' + f('¥{0}', num(obYen(r[1]))) + '</i>', { w: 148, cls: 'awm-kpi ' + r[2] + ' hidden' });
      }).join('') +
      I('awi-ob-cap', 10, 262, 'Capacity check: 6 months of spending kept in cash · no loans · OK', { w: 310, cls: 'awm-tag green hidden' }) +
      I('awi-ob-rec', 10, 262, 'Suitability record saved · next review in 12 months', { w: 310, cls: 'awm-tag green hidden' }) +
      I('awi-ob-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awi-ob-moral', 0, 404, 800, 'Know the client, measure the risk, recommend, and write down why'),
    steps: [
      { line: ob.at('h1', 'id', 'aml'), say: 'A new client arrives. First comes <b>KYC</b>: confirm identity, ask where the money comes from and screen against <b>sanctions</b> lists.', run: function (a) {
        a.text('awi-ob-kyc', hd('KYC checklist') + li('Identity document checked', 'awm-ok') + li('Address confirmed', 'awm-ok') +
          li('Source of funds: salary and an inheritance', 'awm-ok') + li('Sanctions and PEP screening: no match', 'awm-ok'));
        a.text('awi-ob-side', hd('Why KYC') + li('Anti-money-laundering law requires it before an account opens.') +
          li('<b>PEP</b>: politically exposed person, who needs extra checks.'));
        paint(a, OB_ALL, 'awi-ob-cl awi-ob-kyc awi-ob-side');
      }, wait: 4000 },
      { line: ob.at('h2', 'goal'), say: 'Next, her <b>situation</b>: retire in 15 years, steady salary, a home loan already paid off, and ¥20 m she will not need before then.', run: function (a) {
        a.text('awi-ob-kyc', hd('Fact find') + li('Goal: extra income in retirement') + li('Horizon: 15 years') + li('Income: steady; spending ¥300,000 a month') +
          li('Other assets: home, company pension'));
        a.text('awi-ob-side', hd('Fact find') + li('Advice depends on the whole picture, not only the money on the table.') +
          li('Goals with dates turn vague wishes into something to plan for.'));
        paint(a, OB_ALL, 'awi-ob-cl awi-ob-kyc awi-ob-side');
      }, wait: 4000 },
      { line: ob.at('q'), say: 'Then a <b>risk questionnaire</b>. Each answer scores 1 to 5: a long horizon scores high, putting most savings at risk scores low.', run: function (a) {
        obRows(a, 0);
        a.text('awi-ob-side', hd('Risk questionnaire') + li('Measures <b>willingness</b> to take risk (tolerance) and the facts that limit it.') +
          li('Good questions ask about behaviour ("what would you do?"), not only feelings.'));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' awi-ob-side');
      }, wait: 3800 },
      { line: ob.at('q', 'band'), say: f('Her five answers add up to <b>{0} out of 25</b>.', OB_SCORE), run: function (a) {
        obRows(a, 5);
        a.text('awi-ob-side', hd('Scores') + OB_Q.map(function (r) { return li(f('{0}: <b>{1}</b>', r[1], r[2])); }).join(''));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' awi-ob-sc awi-ob-side');
        a.flash('awi-ob-sc');
      }, wait: 3800 },
      { line: ob.at('band'), say: f('The score falls in band <b>{0}: {1}</b> ({2}–{3}). Each band links to one model portfolio.', OB_BAND + 1, OB_BANDS[OB_BAND][0], OB_BANDS[OB_BAND][1], OB_BANDS[OB_BAND][2]), run: function (a) {
        obRows(a, 5);
        a.text('awi-ob-side', hd('Risk bands') + li('Five bands from Conservative to Adventurous.') +
          li('The firm sets the bands and the matching portfolios centrally, so advisers give consistent advice.'));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' awi-ob-sc ' + OB_BS + ' awi-ob-side');
        range(5).forEach(function (k) { tone(a, 'awi-ob-d' + k, k === OB_BAND ? 'blue' : 'gray'); });
        mark(a, OB_BD, ['awi-ob-d' + OB_BAND], 'awm-on');
      }, wait: 4000 },
      { line: ob.at('cap'), say: 'Willingness is not enough. The adviser checks <b>capacity for loss</b>: could she live with a big fall? If the two disagree, use the <b>lower</b> one.', run: function (a) {
        obRows(a, 5);
        a.text('awi-ob-side', hd('Tolerance vs capacity') + li('<b>Tolerance</b>: how much risk she is willing to take.') +
          li('<b>Capacity</b>: how much loss she can afford without changing her life.') +
          li('A keen investor with no emergency cash is moved down a band.'));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' ' + OB_BS + ' awi-ob-cap awi-ob-side');
        range(5).forEach(function (k) { tone(a, 'awi-ob-d' + k, k === OB_BAND ? 'blue' : 'gray'); });
        mark(a, OB_BD, ['awi-ob-d' + OB_BAND], 'awm-on');
      }, wait: 4200 },
      { line: ob.at('h3', 'mix'), say: f('Band 3 maps to the <b>Balanced</b> model: ¥{0} in equity funds, ¥{1} in bonds and ¥{2} in cash.', num(obYen(50)), num(obYen(40)), num(obYen(10))), run: function (a) {
        obRows(a, 5);
        a.text('awi-ob-side', hd('Model portfolio') + OB_MIX.map(function (r) { return li(f('{0} {1}% = <b>¥{2}</b>', r[0], r[1], num(obYen(r[1])))); }).join('') +
          li('The adviser then picks funds for each part, often from several managers.'));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' awi-ob-cap ' + OB_MS + ' awi-ob-side');
        a.flash(OB_MS);
      }, wait: 4200 },
      { line: ob.at('rec'), say: 'Last, the adviser <b>records</b> why the advice suits her and books a review. Japan\'s <b>suitability principle</b> requires advice to fit the client\'s knowledge, experience, assets and aims.', run: function (a) {
        obRows(a, 5);
        a.text('awi-ob-side', hd('Recording') + li('The record shows the facts, the profile, the product and the reason.') +
          li('Review every year and after life events: a new job, a birth, an inheritance.') +
          li('The FSA\'s <b>customer-oriented principles</b> ask firms to put the client\'s interest first.'));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' awi-ob-rec ' + OB_MS + ' awi-ob-side');
      }, wait: 4400 },
      { line: ob.at('jp'), say: 'In Japanese: identity checks are <b>本人確認</b>, the suitability principle is <b>適合性の原則</b> and risk tolerance is <b>リスク許容度</b>.', run: function (a) {
        obRows(a, 5);
        a.text('awi-ob-side', hd('In Japanese') + li(jp('本人確認', 'honnin kakunin', 'identity check')) + li(jp('適合性の原則', 'tekigousei no gensoku', 'suitability')) +
          li(jp('リスク許容度', 'risuku kyoyoudo', 'risk tolerance')) + li(jp('顧客本位', 'kokyaku honi', 'client first')));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' awi-ob-rec ' + OB_MS + ' awi-ob-side awi-ob-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Performance and attribution ======================= */
  /* Sakuragi Balanced Fund vs its benchmark for one year. Weights in %, returns in bp. */
  var PA_SEG = [['Equity', 'purple'], ['Bonds', 'blue']];
  var PA_WP = [70, 30], PA_WB = [60, 40], PA_RP = [1000, 200], PA_RB = [800, 300];
  var PA_FEE = 80;   /* bp a year */
  var paDot = function (w, r) { return (w[0] * r[0] + w[1] * r[1]) / 100; };
  var PA_P = paDot(PA_WP, PA_RP), PA_B = paDot(PA_WB, PA_RB), PA_X = PA_P - PA_B, PA_NET = PA_P - PA_FEE;
  var PA_AL = [0, 1].map(function (i) { return (PA_WP[i] - PA_WB[i]) * (PA_RB[i] - PA_B) / 100; });
  var PA_SE = [0, 1].map(function (i) { return PA_WB[i] * (PA_RP[i] - PA_RB[i]) / 100; });
  var PA_IN = [0, 1].map(function (i) { return (PA_WP[i] - PA_WB[i]) * (PA_RP[i] - PA_RB[i]) / 100; });
  var PA_E = [sum(PA_AL), sum(PA_SE), sum(PA_IN)];
  if (PA_P !== 760 || PA_B !== 600 || PA_X !== 160 || PA_NET !== 680 || PA_E[0] !== 50 || PA_E[1] !== 80 || PA_E[2] !== 30 || sum(PA_E) !== PA_X) throw new Error('perf-attribution: data');
  var pc = function (bp) { return (bp / 100).toFixed(1); };
  var pa = notes('perf-attribution', [
    ['h1', '# Return vs benchmark'],
    ['w', 'Weights: fund equity 70% / bonds 30%; benchmark 60 / 40'],
    ['r', 'Returns: fund equity 10.0%, bonds 2.0%; benchmark 8.0%, 3.0%'],
    ['x', f('Fund {0}% − benchmark {1}% = excess {2}%', pc(PA_P), pc(PA_B), pc(PA_X))],
    ['net', f('After the 0.8% fee: {0}%, so {1}% ahead', pc(PA_NET), pc(PA_NET - PA_B))],
    ['b1', ''],
    ['h2', '# Attribution: where did the 1.6% come from?'],
    ['al', 'Allocation: being over or under in a segment'],
    ['se', 'Selection: picking better assets inside a segment'],
    ['in', 'Interaction: both at once'],
    ['b2', ''],
    ['h3', '# KPIs'],
    ['k1', 'Time-weighted return: judges the manager'],
    ['k2', 'Money-weighted return: what the client earned'],
    ['k3', 'Tracking error and information ratio'],
    ['b3', ''],
    ['jp', '# ベンチマーク · 超過収益 · 要因分析']
  ]);
  /* waterfall: benchmark, allocation, selection, interaction, fund; 18 px per 1% */
  var PA_PX = 0.18, PA_BASE = 384, PA_COLX = function (k) { return 20 + k * 92; };
  var PA_COLS = [['Benchmark', 0, PA_B, 'gray'], ['Allocation', PA_B, PA_E[0], 'amber'], ['Selection', PA_B + PA_E[0], PA_E[1], 'green'],
    ['Interaction', PA_B + PA_E[0] + PA_E[1], PA_E[2], 'blue'], ['Fund', 0, PA_P, 'purple']];
  var PA_C = ids('awi-pa-c', 5), PA_L = ids('awi-pa-l', 5), PA_T = ids('awi-pa-t', 2);
  var PA_ALL = PA_C.concat(PA_L, PA_T, ['awi-pa-k0', 'awi-pa-k1', 'awi-pa-k2', 'awi-pa-side', 'awi-pa-moral']);
  var paTable = function (ret) {
    return '<table><tr><th></th><th class="n">Fund wt</th><th class="n">Index wt</th>' + (ret ? '<th class="n">Fund return</th><th class="n">Index return</th>' : '') + '</tr>' +
      PA_SEG.map(function (s, i) {
        return '<tr><td>' + s[0] + '</td><td class="n">' + PA_WP[i] + '%</td><td class="n">' + PA_WB[i] + '%</td>' +
          (ret ? '<td class="n">' + pc(PA_RP[i]) + '%</td><td class="n">' + pc(PA_RB[i]) + '%</td>' : '') + '</tr>';
      }).join('') + '</table>';
  };
  var paCols = function (a, n) {
    range(5).forEach(function (k) {
      var c = PA_COLS[k], h = Math.max(6, Math.round(c[2] * PA_PX)), top = PA_BASE - Math.round((c[1] + c[2]) * PA_PX);
      a.css('awi-pa-c' + k, 'top', top + 'px');
      a.css('awi-pa-c' + k, 'height', h + 'px');
      a.text('awi-pa-l' + k, '<b>' + (k > 0 && k < 4 ? '+' : '') + pc(c[2]) + '%</b><small>' + c[0] + '</small>');
      a.css('awi-pa-l' + k, 'top', (top - 40) + 'px');
    });
    a.text('awi-pa-t1', hd('Weights and returns') + '<div class="awm-tbl">' + paTable(true) + '</div>');
    var on = PA_C.slice(0, n).concat(PA_L.slice(0, n), ['awi-pa-t1']);
    return on.join(' ');
  };
  var paKpi = function (a) {
    a.text('awi-pa-k0', '<small>Fund</small><b>' + pc(PA_P) + '%</b><i>Before fees</i>');
    a.text('awi-pa-k1', '<small>Benchmark</small><b>' + pc(PA_B) + '%</b><i>60 / 40 index mix</i>');
    a.text('awi-pa-k2', '<small>Excess return</small><b>+' + pc(PA_X) + '%</b><i>' + f('{0} − {1}', pc(PA_P), pc(PA_B)) + '</i>');
  };
  S.push({
    level: 'mid', id: 'perf-attribution', title: 'Measuring Performance: Benchmark and Attribution', pillar: 'KPIs', file: 'performance.md',
    tag: 'A return means little alone. Compare it with a <b>benchmark</b>, then use <b>attribution</b> to see whether the manager won by allocation or by selection.',
    code: pa.code,
    html:
      I('awi-pa-t0', 10, 26, '', { w: 300, cls: 'card blue hidden' }) +
      I('awi-pa-t1', 10, 26, '', { w: 470, cls: 'card blue hidden' }) +
      I('awi-pa-k0', 10, 150, '', { w: 148, cls: 'awm-kpi purple hidden' }) +
      I('awi-pa-k1', 171, 150, '', { w: 148, cls: 'awm-kpi gray hidden' }) +
      I('awi-pa-k2', 332, 150, '', { w: 148, cls: 'awm-kpi green hidden' }) +
      PA_COLS.map(function (c, k) {
        return I('awi-pa-c' + k, PA_COLX(k), 300, '', { w: 70, h: 20, cls: 'awm-bar awi-pa-col ' + c[3] + ' hidden' }) +
          I('awi-pa-l' + k, PA_COLX(k) - 10, 260, '', { w: 90, cls: 'awi-pa-lab hidden' });
      }).join('') +
      I('awi-pa-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awi-pa-moral', 0, 404, 800, 'Judge a manager against a benchmark, after fees, and know where the difference came from'),
    steps: [
      { line: pa.at('h1', 'w'), say: 'The fund\'s <b>benchmark</b> is a 60 / 40 mix of an equity index and a bond index. The manager chose <b>70 / 30</b> instead.', run: function (a) {
        a.text('awi-pa-t0', hd('Weights') + '<div class="awm-tbl">' + paTable(false) + '</div>');
        a.text('awi-pa-side', hd('Benchmark') + li('An index the fund is measured against, agreed in advance.') +
          li('Being away from the benchmark is the manager\'s <b>active bet</b>. Here: more equity.'));
        paint(a, PA_ALL, 'awi-pa-t0 awi-pa-side');
      }, wait: 3800 },
      { line: pa.at('r'), say: 'Over the year equity did well and bonds less so. The fund\'s own equity picks beat the equity index; its bonds lagged.', run: function (a) {
        a.text('awi-pa-t1', hd('Weights and returns') + '<div class="awm-tbl">' + paTable(true) + '</div>');
        a.text('awi-pa-side', hd('Segment returns') + li('Equity: fund 10.0% vs index 8.0%.') + li('Bonds: fund 2.0% vs index 3.0%.'));
        paint(a, PA_ALL, 'awi-pa-t1 awi-pa-side');
      }, wait: 3800 },
      { line: pa.at('x'), say: f('Weighted together, the fund made <b>{0}%</b> and the benchmark <b>{1}%</b>: an excess return of <b>{2}%</b>.', pc(PA_P), pc(PA_B), pc(PA_X)), run: function (a) {
        paKpi(a);
        a.text('awi-pa-side', hd('Weighted returns') + li('Fund: 70% × 10.0 + 30% × 2.0 = <b>7.6%</b>') + li('Benchmark: 60% × 8.0 + 40% × 3.0 = <b>6.0%</b>'));
        paint(a, PA_ALL, 'awi-pa-t1 awi-pa-k0 awi-pa-k1 awi-pa-k2 awi-pa-side');
        a.flash('awi-pa-k2');
      }, wait: 4000 },
      { line: pa.at('net'), say: f('Clients get returns <b>after fees</b>. Minus the 0.8% fee the fund made {0}%, still {1}% ahead. Many active funds do not beat their benchmark after fees.', pc(PA_NET), pc(PA_NET - PA_B)), run: function (a) {
        paKpi(a);
        a.text('awi-pa-side', hd('Gross vs net') + li(f('Gross {0}% − fee 0.8% = <b>net {1}%</b>', pc(PA_P), pc(PA_NET))) +
          li('Always ask which one a report shows.'));
        paint(a, PA_ALL, 'awi-pa-t1 awi-pa-k0 awi-pa-k1 awi-pa-k2 awi-pa-side');
      }, wait: 4000 },
      { line: pa.at('h2', 'al'), say: f('<b>Allocation</b>: extra weight in equity, which beat the benchmark\'s 6.0%, and less in bonds, which lagged it. Worth <b>+{0}%</b>.', pc(PA_E[0])), run: function (a) {
        var on = paCols(a, 2);
        a.text('awi-pa-side', hd('Allocation effect') + li('(fund weight − bench weight) × (segment index return − total bench return)') +
          li(f('Equity +10% × (8.0 − 6.0) = +{0}', pc(PA_AL[0]))) + li(f('Bonds −10% × (3.0 − 6.0) = +{0}', pc(PA_AL[1]))));
        paint(a, PA_ALL, on + ' awi-pa-side');
      }, wait: 4400 },
      { line: pa.at('se'), say: f('<b>Selection</b>: inside each segment, did the manager\'s picks beat the index? Good equity picks, weaker bonds: <b>+{0}%</b>.', pc(PA_E[1])), run: function (a) {
        var on = paCols(a, 3);
        a.text('awi-pa-side', hd('Selection effect') + li('bench weight × (fund segment return − index return)') +
          li(f('Equity 60% × (10.0 − 8.0) = +{0}', pc(PA_SE[0]))) + li(f('Bonds 40% × (2.0 − 3.0) = {0}', pc(PA_SE[1]))));
        paint(a, PA_ALL, on + ' awi-pa-side');
      }, wait: 4400 },
      { line: pa.at('in'), say: f('<b>Interaction</b> is the overlap: more weight where selection was good. <b>+{0}%</b>. The three add up to exactly {1}%.', pc(PA_E[2]), pc(PA_X)), run: function (a) {
        var on = paCols(a, 5);
        a.text('awi-pa-side', hd('Adds up') + li(f('{0} + {1} + {2} = <b>{3}%</b>', pc(PA_E[0]), pc(PA_E[1]), pc(PA_E[2]), pc(PA_X))) +
          li('This is the <b>Brinson</b> method, the standard way to explain a balanced fund\'s result.'));
        paint(a, PA_ALL, on + ' awi-pa-side');
        a.flash('awi-pa-c4');
      }, wait: 4400 },
      { line: pa.at('h3', 'k1', 'k2', 'k3'), say: 'Performance KPIs: a <b>time-weighted</b> return removes the effect of client deposits, so it judges the manager; a <b>money-weighted</b> return shows what one client really earned.', run: function (a) {
        var on = paCols(a, 5);
        a.text('awi-pa-side', hd('More KPIs') + li('<b>Tracking error</b>: how much the fund\'s return wanders from the benchmark.') +
          li('<b>Information ratio</b>: excess return ÷ tracking error. Higher is better.'));
        paint(a, PA_ALL, on + ' awi-pa-side');
      }, wait: 4400 },
      { line: pa.at('jp'), say: 'In Japanese reports: benchmark is <b>ベンチマーク</b>, excess return is <b>超過収益</b> and attribution is <b>要因分析</b>.', run: function (a) {
        var on = paCols(a, 5);
        a.text('awi-pa-side', hd('In Japanese') + li(jp('ベンチマーク', 'benchimaaku', 'benchmark')) + li(jp('超過収益', 'chouka shuueki', 'excess return')) +
          li(jp('要因分析', 'youin bunseki', 'attribution')) + li(jp('運用報告書', 'unyou houkokusho', 'fund report')));
        paint(a, PA_ALL, on + ' awi-pa-side awi-pa-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'front-to-back': {
      facts: [['OMS', 'Order management system: orders, positions and pre-trade compliance'], ['EMS', 'Execution management system: routes orders to brokers and venues'],
        ['T+2', 'Settlement two business days after the trade date'], ['DVP', 'Delivery versus payment: securities and cash move together'],
        ['IBOR / ABOR', 'Investment book (live, for traders) vs accounting book (official, for the NAV)'], ['Security master', 'The single reference record for every security']],
      pitfalls: ['Two systems with two security masters: the same bond gets two prices and the NAV breaks.', 'Leaving reconciliation breaks open for days: small breaks hide real losses.',
        'Treating pre-trade compliance overrides as routine: every override needs a reason and a second approver.'],
      uses: ['Drawing the target architecture for a new fund platform.', 'Finding the root cause of a failed trade.', 'Writing requirements for an OMS replacement.'],
      interview: [{ q: 'Walk me through the life of a trade at an asset manager.', a: 'Decision by the portfolio manager, order in the OMS with pre-trade compliance, execution through the EMS and broker, matching and confirmation, settlement DVP at the custodian, booking in IBOR and ABOR, daily reconciliation, then the NAV and reports.' },
        { q: 'Why keep both an IBOR and an ABOR?', a: 'Traders need live positions during the day, including trades not yet settled; the ABOR is the controlled, end-of-day record used for the official NAV and accounts.' }]
    },
    'onboarding': {
      facts: [['KYC', 'Know your customer: identity, address, source of funds'], ['PEP', 'Politically exposed person: needs enhanced checks'],
        ['Risk tolerance', 'How much risk the client is willing to take'], ['Capacity for loss', 'How much loss the client can afford'],
        ['Model portfolio', 'A standard asset mix linked to each risk band'], ['適合性の原則', 'Suitability principle in Japanese financial law']],
      pitfalls: ['Letting the client answer the questionnaire until it gives the profile they want.', 'Ignoring capacity: a keen investor with no emergency cash is not a growth client.',
        'Never reviewing the profile: circumstances change with jobs, children and age.'],
      uses: ['Designing a digital onboarding journey.', 'Building a risk-profiling engine with bands and model portfolios.', 'Auditing advice files for missing suitability records.'],
      interview: [{ q: 'What is the difference between risk tolerance and capacity for loss?', a: 'Tolerance is willingness to accept ups and downs; capacity is the financial ability to absorb a loss without harm. Good advice uses the lower of the two.' },
        { q: 'What must a suitability record contain?', a: 'The client\'s facts and goals, the risk profile, the recommendation, and the reason it suits that client, plus the date of the next review.' }]
    },
    'perf-attribution': {
      facts: [['Benchmark', 'An index the fund is measured against'], ['Excess return', 'Fund return − benchmark return'], ['Allocation effect', 'Gain from over- or under-weighting segments'],
        ['Selection effect', 'Gain from picking better assets inside a segment'], ['TWR', 'Time-weighted return, not affected by client flows'], ['Information ratio', 'Excess return ÷ tracking error']],
      pitfalls: ['Comparing a fund with the wrong benchmark, for example a global fund with a Japanese index.', 'Showing gross returns to clients who earn net returns.',
        'Judging a manager on one year: luck dominates short periods.'],
      uses: ['Monthly performance reports to clients.', 'Investment committee reviews of each fund.', 'Choosing which external managers a wealth firm keeps on its list.'],
      interview: [{ q: 'Your fund beat its benchmark by 1.6%. How do you explain where it came from?', a: 'With Brinson attribution: split the excess into allocation (weights different from the benchmark), selection (better picks inside each segment) and interaction. Here 0.5 + 0.8 + 0.3.' },
        { q: 'When would you use a money-weighted return?', a: 'To show a client what they actually earned given the timing of their own deposits and withdrawals. To judge the manager, use time-weighted.' }]
    }
  });
})();
