/* Telecommunications track: Advanced lessons (level 'adv'):
 * the rules a Japanese telco works under (a plan-launch compliance check), network risk and resilience
 * (availability maths and a risk matrix) and AI use cases (a churn campaign worked through in yen).
 * Same conventions as core.js: notes as [key, text] pairs found by key, K.scene() paints every step's end
 * state, all numbers come from fixed data with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not legal advice.
 * CSS: kit classes in core.css, this level's classes in advanced.css (prefix tcm-). */
(function () {
  'use strict';
  var K = window.TCM;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, num = K.num, node = K.node, tag = K.tag;
  var S = [];

  /* ======================= 1. The rules: a plan-launch compliance check ======================= */
  var N1 = K.notes('tcm-rules', [
    ['h', '# Two main laws'],
    ['ra', 'Radio Act (電波法): licences to use radio spectrum'],
    ['tba', 'Telecommunications Business Act (電気通信事業法): services'],
    ['mic', 'Regulator: MIC, the Ministry of Internal Affairs and Communications'],
    ['', ''],
    ['h2', '# Duties that shape every product'],
    ['sec', 'Secrecy of communications: content and traffic data are protected'],
    ['exp', 'Explain price and conditions before the contract'],
    ['doc', 'Give a contract document; many contracts can be cancelled within 8 days'],
    ['fair', 'Fair competition: number portability, limits on handset discounts'],
    ['inc', 'Report serious outages to MIC'],
    ['', ''],
    ['h3', '# Launch gate'],
    ['gate', 'Every “fix” item is closed before launch'],
    ['', ''],
    ['h4', '# Japanese terms'],
    ['j1', '通信の秘密 tsūshin no himitsu · secrecy of communications'],
    ['j2', '初期契約解除 shoki keiyaku kaijo · initial contract cancellation']
  ]);
  /* launch review of the (fictional) Tsubame SIM "Lite 10" plan: [check, rule, pass?] */
  var A1 = [
    ['Runs only on the host network’s licensed bands', 'Radio Act', 1],
    ['Ad targeting uses browsing data seen by the network', 'Secrecy of communications', 0],
    ['Staff explain price, data cap and speed after the cap', 'Consumer protection', 1],
    ['Contract document and 8-day cancellation in the sign-up flow', 'Consumer protection', 0],
    ['Handset discount stays within the legal limit', 'Fair competition', 1],
    ['Outage runbook includes reporting to MIC', 'Resilience', 1]
  ];
  var A1_PASS = A1.filter(function (r) { return r[2]; }).length, A1_FIX = A1.length - A1_PASS;
  K.check(A1.length === 6 && A1_PASS === 4 && A1_FIX === 2, 'tcm-rules');
  var p1 = 'tcm-a1-';
  var A1_TBL = K.hd('Launch review · Tsubame SIM “Lite 10”') + '<table class="tcm-tbl"><tr><th>Check</th><th>Rule</th><th>Result</th></tr>' +
    A1.map(function (r, k) {
      return '<tr id="' + p1 + 'r' + k + '"><td>' + r[0] + '</td><td>' + r[1] + '</td><td id="' + p1 + 'k' + k + '" class="tcm-res"></td></tr>';
    }).join('') + '</table>';
  S.push(K.scene({
    level: 'adv', id: 'tcm-rules', title: 'Telecom Rules in Japan: A Launch Check', pillar: 'Regulation', file: 'telecom-rules.md',
    tag: 'Two laws and one ministry set the rules: <b>spectrum</b>, <b>secrecy of communications</b>, <b>honest selling</b> and <b>fair competition</b>. Every new plan is checked against them.',
    p: p1, notes: N1,
    html: node(p1 + 'mic', 20, 36, 240, 60, 'MIC (総務省)', 'regulator for telecom and radio', 'purple') +
      node(p1 + 'rad', 20, 108, 240, 60, 'Radio Act', 'who may use which frequencies', 'blue') +
      node(p1 + 'tba', 20, 180, 240, 60, 'Telecommunications Business Act', 'how services are run and sold', 'green') +
      K.side(p1 + 'side', 20, 252, 240) +
      I(p1 + 'tbl', 280, 36, A1_TBL, { w: 500, cls: 'card gray tcm-card tcm-chk hidden' }) +
      tag(p1 + 'gate', 280, 344, 500, fm('<b>{0}</b> pass · <b>{1}</b> to fix → launch waits', A1_PASS, A1_FIX), 'amber') +
      K.moral(p1 + 'moral', 'Check the rules while you design the plan, not the week before launch'),
    draw: function (a, o) {
      var n = o.n || 0;
      A1.forEach(function (r, k) {
        if (k < n) a.rm(p1 + 'r' + k, 'hidden'); else a.add(p1 + 'r' + k, 'hidden');
        a.text(p1 + 'k' + k, k < n ? (r[2] ? 'Pass' : 'Fix') : '');
        K.mark(a, [p1 + 'k' + k], k < n && r[2] ? [p1 + 'k' + k] : [], 'tcm-ok');
        K.mark(a, [p1 + 'k' + k], k < n && !r[2] ? [p1 + 'k' + k] : [], 'tcm-drop');
        K.mark(a, [p1 + 'r' + k], k === n - 1 && o.hl ? [p1 + 'r' + k] : [], 'tcm-hl');
      });
    },
    steps: [
      { at: ['h', 'mic'], say: 'In Japan, telecom and radio are regulated by <b>MIC</b>, the Ministry of Internal Affairs and Communications (総務省).',
        on: 'mic', side: ['The regulator', 'MIC assigns spectrum, registers carriers and writes the guidelines.', 'Tsubame SIM (fictional) launches a new plan: let us review it.'] },
      { at: ['ra'], say: 'The <b>Radio Act</b> decides who may transmit on which frequencies. An MVNO uses its host’s licensed bands, so this check passes.',
        on: 'mic rad tbl', n: 1, hl: 1, side: ['Radio Act', 'Radio stations, including base stations, need a licence.', 'Operators also pay a yearly radio-use fee.'] },
      { at: ['tba'], say: 'The <b>Telecommunications Business Act</b> covers the services themselves: registration, customer protection and the secrecy of communications.',
        on: 'mic rad tba tbl', n: 1, side: ['Business Act', 'Applies to carriers and MVNOs alike.', 'Most launch checks come from this law and MIC guidelines.'] },
      { at: ['h2', 'sec'], say: 'The plan wants to target ads using browsing data the network can see. That touches the <b>secrecy of communications</b>: without clear consent, it is a <b>fix</b>.',
        on: 'mic rad tba tbl', n: 2, hl: 1, side: ['Secrecy of communications', 'Covers content and data about communications (who, when).', 'Fix: drop the feature, or ask for clear opt-in consent.'], run: function (a) { a.flash(p1 + 'k1'); }, wait: 4400 },
      { at: ['exp'], say: 'Staff must <b>explain</b> the price, the data cap and the speed after the cap before signing. The sales script covers it: pass.',
        on: 'mic rad tba tbl', n: 3, hl: 1, side: ['Explaining the plan', 'Explanation before the contract is a legal duty.', 'Watch elderly customers and complex bundles closely.'] },
      { at: ['doc'], say: 'Customers must get a <b>contract document</b>, and many contracts can be cancelled within 8 days. The online flow forgot to mention it: <b>fix</b>.',
        on: 'mic rad tba tbl', n: 4, hl: 1, side: ['Initial cancellation', 'Covers many mobile and fibre contracts.', 'Fix: add the notice and the document to the sign-up flow.'], run: function (a) { a.flash(p1 + 'k3'); } },
      { at: ['fair'], say: 'Rules for <b>fair competition</b> limit handset discounts tied to a plan and protect number portability. The offer stays within the limit: pass.',
        on: 'mic rad tba tbl', n: 5, hl: 1, side: ['Fair competition', 'A 2019 change separated plan prices from handset prices.', 'Switching carrier with the same number (MNP) must stay easy.'] },
      { at: ['inc'], say: 'Serious outages must be <b>reported to MIC</b>. The incident runbook already has the steps and contacts: pass.',
        on: 'mic rad tba tbl', n: 6, hl: 1, side: ['Resilience', 'Large or long outages are reported to MIC.', 'Emergency calls (110, 119, 118) need special care in any design.'] },
      { at: ['h3', 'gate'], say: fm('Result: <b>{0} pass</b> and <b>{1} to fix</b>. The launch waits until both fixes are done and checked again.', A1_PASS, A1_FIX),
        on: 'mic rad tba tbl gate', n: 6, side: ['The launch gate', 'Fix 1: opt-in consent screen, or drop ad targeting.', 'Fix 2: cancellation notice in the online flow.'], wait: 4200 },
      { at: ['h', 'h2'], say: 'Spectrum, secrecy, honest selling and fair competition: build them into the design, and the launch review becomes a formality.',
        on: 'mic rad tba tbl gate moral', n: 6 }
    ]
  }));

  /* ======================= 2. Risk and resilience ======================= */
  var N2 = K.notes('tcm-risk-resilience', [
    ['h', '# Availability in minutes per year'],
    ['a3', '99.9% → about 526 minutes down'],
    ['a4', '99.99% → about 53 minutes'],
    ['a5', '99.999% → about 5 minutes'],
    ['', ''],
    ['h2', '# What a big outage costs'],
    ['cost', 'Compensation + extra care calls + lost trust'],
    ['', ''],
    ['h3', '# Risk register'],
    ['sc', 'Score = likelihood (1–5) × impact (1–5)'],
    ['top', 'Work on the highest scores first'],
    ['', ''],
    ['h4', '# Controls'],
    ['ctl', 'Staged rollouts, backup power, ID checks, scrubbing'],
    ['res', 'Residual risk = the score after controls'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', '冗長化 jōchōka · redundancy'],
    ['j2', '障害報告 shōgai hōkoku · outage report']
  ]);
  var YEAR = 365 * 24 * 60;
  var AV = [[99.9, 'red'], [99.99, 'amber'], [99.999, 'green']];
  var AV_MIN = AV.map(function (r) { return K.r1(YEAR * (100 - r[0]) / 100); });
  /* a four-hour core outage at Aozora Telecom (fictional) */
  var OUT = { lines: 3000000, comp: 200, calls: 150000, perCall: 1000 };
  var OUT_COMP = OUT.lines * OUT.comp, OUT_CARE = OUT.calls * OUT.perCall, OUT_TOT = OUT_COMP + OUT_CARE;
  /* risks: [name, likelihood, impact, likelihood after, impact after, control] */
  var RK = [
    ['Core software bug after an upgrade', 4, 4, 2, 4, 'Staged rollout and fast rollback'],
    ['SIM-swap fraud', 3, 4, 1, 4, 'Stronger ID checks for SIM changes'],
    ['Earthquake and long power cut', 2, 5, 2, 3, 'Backup power, second core site'],
    ['DDoS attack on DNS', 3, 3, 2, 3, 'Traffic scrubbing, spare capacity'],
    ['One vendor for all radio gear', 2, 3, 2, 3, 'Accept now; review at next tender']
  ];
  var RK_B = RK.map(function (r) { return r[1] * r[2]; }), RK_A = RK.map(function (r) { return r[3] * r[4]; });
  var RK_TB = K.sum(RK_B), RK_TA = K.sum(RK_A);
  K.check(YEAR === 525600 && AV_MIN.join() === '525.6,52.6,5.3' && OUT_COMP === 600000000 && OUT_CARE === 150000000 && OUT_TOT === 750000000 &&
    RK_B.join() === '16,12,10,9,6' && RK_A.join() === '8,4,6,6,6' && RK_TB === 53 && RK_TA === 30, 'tcm-risk-resilience');
  var p2 = 'tcm-a2-';
  var GX = 80, GY = 50, CS = 52;       /* grid origin and cell size */
  var OFF = [[0, 0], [0, 0], [-12, 6], [12, 6], [0, -14]];
  var dotXY = function (k, L, Im) { return [GX + (L - 0.5) * CS - 10 + OFF[k][0], GY + (5 - Im + 0.5) * CS - 10 + OFF[k][1]]; };
  var AV_PX = 280 / AV_MIN[0];
  S.push(K.scene({
    level: 'adv', id: 'tcm-risk-resilience', title: 'Outages, Fraud and Resilience', pillar: 'Risk', file: 'risk-resilience.md',
    tag: 'Every extra “nine” of availability is <b>ten times less downtime</b>. A risk register scores what could go wrong, and controls bring the scores down.',
    p: p2, notes: N2,
    html: AV.map(function (r, k) {
      return I(p2 + 'al' + k, 20, 90 + k * 70, fm('{0}% up', r[0]), { w: 120, h: 40, cls: 'tcm-blab hidden' }) +
        I(p2 + 'ab' + k, 150, 90 + k * 70, '<span>' + fm('{0} min', num(AV_MIN[k], 1)) + '</span>', { w: Math.round(Math.max(AV_MIN[k] * AV_PX, 70)), h: 40, cls: 'tcm-bar ' + r[1] + ' hidden' });
    }).join('') +
      I(p2 + 'acap', 20, 52, 'Downtime per year at each availability level', { w: 450, cls: 'tcm-cap hidden' }) +
      I(p2 + 'cost', 20, 60, K.hd('A 4-hour core outage') +
        '<div class="field"><i>' + fm('Compensation: {0} lines × {1}', num(OUT.lines), yen(OUT.comp)) + '</i><b>' + yen(OUT_COMP) + '</b></div>' +
        '<div class="field"><i>' + fm('Extra care calls: {0} × {1}', num(OUT.calls), yen(OUT.perCall)) + '</i><b>' + yen(OUT_CARE) + '</b></div>' +
        '<div class="field tcm-total"><i>Direct cost</i><b>' + yen(OUT_TOT) + '</b></div>' +
        K.li('Not counted: lost trust, churn, a report to the regulator.'), { w: 450, cls: 'card red tcm-card tcm-bill hidden' }) +
      I(p2 + 'grid', GX, GY, '', { w: CS * 5, h: CS * 5, cls: 'tcm-grid hidden' }) +
      I(p2 + 'gy', 6, GY - 4, 'Impact', { w: 70, cls: 'tcm-cap hidden' }) +
      I(p2 + 'gx', GX, GY + CS * 5 + 6, 'Likelihood →', { w: CS * 5, cls: 'tcm-cap tcm-c hidden' }) +
      RK.map(function (r, k) { var xy = dotXY(k, r[1], r[2]); return I(p2 + 'd' + k, xy[0], xy[1], String(k + 1), { w: 20, h: 20, cls: 'tcm-rdot hidden' }); }).join('') +
      K.side(p2 + 'side', 490, 40, 290) +
      K.moral(p2 + 'moral', 'Measure downtime in minutes, score risks, and spend where the score is highest'),
    draw: function (a, o) {
      RK.forEach(function (r, k) {
        var xy = o.after ? dotXY(k, r[3], r[4]) : dotXY(k, r[1], r[2]);
        a.move(p2 + 'd' + k, xy[0], xy[1]);
        K.mark(a, [p2 + 'd' + k], o.hot === k + 1 ? [p2 + 'd' + k] : [], 'tcm-hot');
      });
    },
    steps: [
      { at: ['h', 'a3', 'a4'], say: fm('A year has {0} minutes. <b>99.9%</b> availability still allows about <b>{1} minutes</b> down; <b>99.99%</b> allows about {2}.', num(YEAR), Math.round(AV_MIN[0]), Math.round(AV_MIN[1])),
        on: 'acap al0 ab0 al1 ab1', side: ['Count the nines', fm('{0} × 0.1% ≈ <b>{1} min</b>', num(YEAR), num(AV_MIN[0], 1)), fm('{0} × 0.01% ≈ <b>{1} min</b>', num(YEAR), num(AV_MIN[1], 1)), 'Each extra nine cuts downtime by ten.'], wait: 4200 },
      { at: ['a5'], say: fm('<b>Five nines</b> (99.999%) means about <b>{0} minutes</b> a year: the usual goal for the core network and emergency calls.', num(AV_MIN[2], 1)),
        on: 'acap al0 ab0 al1 ab1 al2 ab2', side: ['Five nines', 'Needs redundant equipment, two or more sites and tested failover.', 'Every nine costs more than the one before.'] },
      { at: ['h2', 'cost'], say: fm('Imagine a four-hour core outage hitting {0} lines. Compensation and extra care calls alone cost <b>{1}</b>.', num(OUT.lines), yen(OUT_TOT)),
        on: 'cost', side: ['Why it matters', 'Outages make the news and must be reported to the regulator.', 'Customers remember them when their contract ends.'], wait: 4200 },
      { at: ['h3', 'sc'], say: 'A <b>risk register</b> scores each risk: likelihood times impact, each from 1 to 5. Here are five risks on the matrix.',
        on: 'grid gy gx d0 d1 d2 d3 d4', side: ['Five risks · score'].concat(RK.map(function (r, k) { return fm('<b>{0}</b>. {1} · <b>{2}</b>', k + 1, r[0], RK_B[k]); })), wait: 4600 },
      { at: ['top'], say: fm('The top risk is a <b>software bug after a core upgrade</b> (score {0}): upgrades are frequent, and the core serves every customer.', RK_B[0]),
        on: 'grid gy gx d0 d1 d2 d3 d4', hot: 1, side: ['Risk 1 · score 16', 'Likelihood 4: the core is upgraded several times a year.', 'Impact 4: a core fault can stop service for millions.'] },
      { at: ['top'], say: fm('Next is <b>SIM-swap fraud</b> (score {0}): a criminal moves a victim’s number to a new SIM and receives their bank codes.', RK_B[1]),
        on: 'grid gy gx d0 d1 d2 d3 d4', hot: 2, side: ['Risk 2 · score 12', 'The attacker pretends to be the customer in a shop or online.', 'One-time codes sent by SMS then go to the attacker.'] },
      { at: ['h4', 'ctl'], say: 'Controls lower likelihood or impact: <b>staged rollouts</b>, stronger <b>ID checks</b>, <b>backup power</b>, traffic <b>scrubbing</b>. The dots move.',
        on: 'grid gy gx d0 d1 d2 d3 d4', after: 1, side: ['Controls'].concat(RK.map(function (r, k) { return fm('<b>{0}</b>. {1}', k + 1, r[5]); })), wait: 4600 },
      { at: ['res'], say: fm('The total score falls from <b>{0}</b> to <b>{1}</b>. Risk 5 is accepted for now: not every risk is worth its control.', RK_TB, RK_TA),
        on: 'grid gy gx d0 d1 d2 d3 d4', after: 1, side: ['Residual risk'].concat(RK.map(function (r, k) { return fm('<b>{0}</b>. {1} → <b>{2}</b>', k + 1, RK_B[k], RK_A[k]); })) },
      { at: ['h', 'h3', 'h4'], say: 'Think in minutes of downtime and in scores, then spend on the controls that move the biggest risks.',
        on: 'grid gy gx d0 d1 d2 d3 d4 moral', after: 1, side: ['Remember', 'Each nine = ten times less downtime.', 'Score = likelihood × impact; recheck after controls.'] }
    ]
  }));

  /* ======================= 3. AI in a telco: a churn campaign ======================= */
  var N3 = K.notes('tcm-ai-churn', [
    ['h', '# AI use cases in a telco'],
    ['u1', 'Churn prediction and the next best offer'],
    ['u2', 'Network: anomaly detection, energy saving'],
    ['u3', 'Care: chatbots and agent assist'],
    ['u4', 'Fraud: unusual usage, SIM swaps, fake sign-ups'],
    ['', ''],
    ['h2', '# A churn campaign at Kaze Mobile'],
    ['sc', 'Score every line; target the riskiest 5%'],
    ['pr', 'Precision = share of targeted lines that would leave'],
    ['ec', 'Value saved must beat the cost of the offer'],
    ['', ''],
    ['h3', '# Prove it worked'],
    ['ho', 'Hold back a control group that gets no offer'],
    ['', ''],
    ['h4', '# Guardrails'],
    ['gr', 'Consent for data use, explainable reasons, human review'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', '解約予測 kaiyaku yosoku · churn prediction'],
    ['j2', '個人情報 kojin jōhō · personal information']
  ]);
  /* Kaze Mobile (fictional): same base and churn as the Foundations lesson */
  var C3 = { base: 1000000, churn: 0.012, top: 0.05, capture: 0.40, save: 0.30, offer: 3000, ltv: 140000, hold: 0.10 };
  var C3_CH = Math.round(C3.base * C3.churn), C3_T = Math.round(C3.base * C3.top), C3_TC = Math.round(C3_CH * C3.capture);
  var C3_PREC = K.r1(100 * C3_TC / C3_T), C3_LIFT = K.r1(C3_PREC / (C3.churn * 100));
  var C3_KEPT = Math.round(C3_TC * C3.save);
  var C3_COST = C3_T * C3.offer, C3_VAL = C3_KEPT * C3.ltv, C3_NET = C3_VAL - C3_COST;
  var C3_ACOST = C3.base * C3.offer, C3_AKEPT = Math.round(C3_CH * C3.save), C3_AVAL = C3_AKEPT * C3.ltv, C3_ANET = C3_AVAL - C3_ACOST;
  var C3_HOLD = Math.round(C3_T * C3.hold), C3_HCH = C3_PREC, C3_TCH = Math.round(C3_PREC * (1 - C3.save) * 100) / 100;
  K.check(C3_CH === 12000 && C3_T === 50000 && C3_TC === 4800 && C3_PREC === 9.6 && C3_LIFT === 8 && C3_KEPT === 1440 &&
    C3_COST === 150000000 && C3_VAL === 201600000 && C3_NET === 51600000 && C3_ACOST === 3000000000 && C3_AKEPT === 3600 &&
    C3_AVAL === 504000000 && C3_ANET === -2496000000 && C3_HOLD === 5000 && C3_TCH === 6.72, 'tcm-ai-churn');
  var p3 = 'tcm-a3-';
  var UC = [
    ['Churn prediction', 'Score every line; help customers before they leave', 'blue'],
    ['Network operations', 'Spot anomalies early; let quiet cells sleep at night', 'green'],
    ['Customer care', 'Chatbots for simple requests; summaries for agents', 'purple'],
    ['Fraud', 'Flag unusual usage, SIM swaps and fake sign-ups', 'red']
  ];
  var FUN = [['All lines', C3.base, 280, 'gray'], ['Top 5% by risk', C3_T, 200, 'blue'], ['Would leave', C3_TC, 130, 'red'], ['Kept by offer', C3_KEPT, 80, 'green']];
  var mYen = function (v) { return fm('¥{0}M', num(v / 1e6, 1)); };
  var EC = [['Top 5%: cost', C3_COST, 'red'], ['Top 5%: value', C3_VAL, 'green'], ['Everyone: cost', C3_ACOST, 'red'], ['Everyone: value', C3_AVAL, 'green']];
  var EC_PX = 260 / C3_ACOST;
  S.push(K.scene({
    level: 'adv', id: 'tcm-ai-churn', title: 'AI in a Telco: A Churn Campaign', pillar: 'AI', file: 'ai-churn.md',
    tag: 'AI helps telcos in network, care, fraud and sales. A <b>churn model</b> pays off only if it finds the right customers and the offer costs less than the value it saves.',
    p: p3, notes: N3,
    html: UC.map(function (u, k) {
      return I(p3 + 'u' + k, 20 + (k % 2) * 230, 48 + Math.floor(k / 2) * 150, K.hd(u[0]) + K.li(u[1]), { w: 220, h: 136, cls: 'card ' + u[2] + ' tcm-card hidden' });
    }).join('') +
      I(p3 + 'fcap', 20, 52, 'Kaze Mobile · one month', { w: 450, cls: 'tcm-cap hidden' }) +
      FUN.map(function (r, k) {
        return I(p3 + 'fl' + k, 20, 86 + k * 62, r[0], { w: 140, h: 40, cls: 'tcm-blab hidden' }) +
          I(p3 + 'fb' + k, 170, 86 + k * 62, '<span>' + num(r[1]) + '</span>', { w: r[2], h: 40, cls: 'tcm-bar ' + r[3] + ' hidden' });
      }).join('') +
      I(p3 + 'ecap', 20, 52, 'Campaign cost vs value saved', { w: 450, cls: 'tcm-cap hidden' }) +
      EC.map(function (r, k) {
        return I(p3 + 'el' + k, 20, 86 + k * 62, r[0], { w: 140, h: 40, cls: 'tcm-blab hidden' }) +
          I(p3 + 'eb' + k, 170, 86 + k * 62, '<span>' + mYen(r[1]) + '</span>', { w: Math.round(Math.max(r[1] * EC_PX, 4)), h: 40, cls: 'tcm-bar ' + r[2] + ' hidden' });
      }).join('') +
      I(p3 + 'hold', 20, 60, K.hd('Control group') +
        '<div class="field"><i>' + fm('Offer sent: {0} lines', num(C3_T - C3_HOLD)) + '</i><b>' + fm('{0}% left', num(C3_TCH, 2)) + '</b></div>' +
        '<div class="field"><i>' + fm('Held back: {0} lines', num(C3_HOLD)) + '</i><b>' + fm('{0}% left', num(C3_HCH, 1)) + '</b></div>' +
        K.li('The gap between the two groups is the real effect of the offer.'), { w: 450, cls: 'card blue tcm-card tcm-bill hidden' }) +
      I(p3 + 'gr', 20, 60, K.hd('Guardrails') +
        K.li('<b>Data:</b> use only data customers agreed to; keep traffic content out.') +
        K.li('<b>Reasons:</b> show agents why a line scored high.') +
        K.li('<b>Fairness:</b> check results by age group and region.') +
        K.li('<b>People:</b> humans approve offers and model changes.'), { w: 450, cls: 'card purple tcm-card hidden' }) +
      K.side(p3 + 'side', 490, 40, 290) +
      K.moral(p3 + 'moral', 'A model is worth what it saves minus what it costs, measured against a control group'),
    steps: [
      { at: ['h', 'u1', 'u2', 'u3', 'u4'], say: 'Telcos use AI in four big areas: <b>churn</b>, <b>network operations</b>, <b>customer care</b> and <b>fraud</b>. They have huge amounts of data to learn from.',
        on: 'u0 u1 u2 u3', side: ['Why telcos', 'Millions of customers, billions of usage records, thousands of network alarms a day.', 'Let us work through the first use case in yen.'], wait: 4400 },
      { at: ['h2', 'sc'], say: fm('Kaze Mobile (fictional) scores all <b>{0}</b> lines for churn risk each month, and targets the riskiest <b>5%</b>: {1} lines.', num(C3.base), num(C3_T)),
        on: 'fcap fl0 fb0 fl1 fb1', side: ['The model', 'Signals: contract end date, falling usage, complaints, a rival’s new offer in the area.', 'Output: a risk score per line, refreshed monthly.'] },
      { at: ['pr'], say: fm('Of the {0} lines that will leave this month, <b>{1}</b> are in the target list: precision <b>{2}%</b>, which is {3}× better than picking at random.', num(C3_CH), num(C3_TC), num(C3_PREC, 1), C3_LIFT),
        on: 'fcap fl0 fb0 fl1 fb1 fl2 fb2', side: ['Precision and lift', fm('{0} ÷ {1} = <b>{2}%</b>', num(C3_TC), num(C3_T), num(C3_PREC, 1)), fm('Random pick: {0}% · lift = {1} ÷ {0} = <b>{2}×</b>', num(C3.churn * 100, 1), num(C3_PREC, 1), C3_LIFT)], wait: 4400 },
      { at: ['ec'], say: fm('A retention offer convinces <b>30%</b> of the would-be leavers to stay: <b>{0} lines</b> kept.', num(C3_KEPT)),
        on: 'fcap fl0 fb0 fl1 fb1 fl2 fb2 fl3 fb3', side: ['Customers kept', fm('{0} × 30% = <b>{1}</b> lines', num(C3_TC), num(C3_KEPT)), 'The other targeted customers get the offer too, even though they would have stayed.'] },
      { at: ['ec'], say: fm('The offer costs {0} per targeted line: <b>{1}</b>. The kept lines are worth {2} each: <b>{3}</b>. Net <b>+{4}</b>.', yen(C3.offer), mYen(C3_COST), yen(C3.ltv), mYen(C3_VAL), mYen(C3_NET)),
        on: 'ecap el0 eb0 el1 eb1', side: ['Top 5% campaign', fm('Cost: {0} × {1} = <b>{2}</b>', num(C3_T), yen(C3.offer), mYen(C3_COST)), fm('Value: {0} × {1} = <b>{2}</b>', num(C3_KEPT), yen(C3.ltv), mYen(C3_VAL)), fm('Net: <b>+{0}</b>', mYen(C3_NET))], wait: 4600 },
      { at: ['ec'], say: fm('Without a model, offering it to <b>everyone</b> costs {0} and saves only {1}: a loss of <b>{2}</b>.', mYen(C3_ACOST), mYen(C3_AVAL), mYen(-C3_ANET)),
        on: 'ecap el0 eb0 el1 eb1 el2 eb2 el3 eb3', side: ['Everyone campaign', fm('Cost: {0} × {1} = <b>{2}</b>', num(C3.base), yen(C3.offer), mYen(C3_ACOST)), fm('Value: {0} × {1} = <b>{2}</b>', num(C3_AKEPT), yen(C3.ltv), mYen(C3_AVAL)), 'The model’s job is to avoid paying people who would stay anyway.'], run: function (a) { a.flash(p3 + 'eb2'); }, wait: 4600 },
      { at: ['h3', 'ho'], say: fm('To prove the effect, <b>{0}</b> targeted lines get no offer. If they leave at {1}% and the others at {2}%, the offer really works.', num(C3_HOLD), num(C3_HCH, 1), num(C3_TCH, 2)),
        on: 'hold', side: ['Why a control group', 'Without it, you cannot tell the model’s effect from a quiet month.', fm('{0}% × (1 − 30%) = <b>{1}%</b>', num(C3_HCH, 1), num(C3_TCH, 2))], wait: 4400 },
      { at: ['h4', 'gr'], say: 'AI on customer data needs <b>guardrails</b>: data customers agreed to, reasons agents can see, fairness checks and human approval.',
        on: 'gr', side: ['In Japan', 'Personal data falls under the Act on the Protection of Personal Information (APPI).', 'Communication content and traffic data are also protected by the secrecy of communications.'] },
      { at: ['h', 'h2', 'h3'], say: 'Pick the use case, check the yen, prove it with a control group and keep the guardrails: that is AI that lasts in a telco.',
        on: 'ecap el0 eb0 el1 eb1 el2 eb2 el3 eb3 moral', side: ['Remember', 'Precision and lift say how good the targeting is.', 'Net value = value kept − offer cost.', 'Always measure against a control group.'] }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tcm-rules': {
      facts: [['MIC (総務省)', 'Ministry of Internal Affairs and Communications: regulates telecom, broadcasting and radio'], ['Radio Act (電波法)', 'Licensing and use of radio spectrum, including base stations'], ['Telecommunications Business Act (電気通信事業法)', 'Registration of carriers, secrecy of communications, consumer protection, competition rules'], ['Initial contract cancellation (初期契約解除)', 'Many telecom contracts can be cancelled within 8 days of receiving the contract document'], ['MNP', 'Mobile number portability: keep your number when you switch carrier']],
      pitfalls: ['Reviewing compliance only after the product is built.', 'Assuming “anonymous” network data is free to use: traffic data can still be protected.', 'Writing a clear website but a confusing shop script: the duty covers every channel.'],
      uses: ['A launch checklist for a new price plan or bundle.', 'Reviewing a data or AI project that uses customer or traffic data.', 'Designing the incident process so regulator reporting is not forgotten.'],
      interview: [{ q: 'A marketing team wants to use the websites customers visit to target ads. What do you say?', a: 'That data is protected by the secrecy of communications. Without clear, specific consent it should not be used; involve legal early and offer an opt-in design instead.' }, { q: 'Which two laws matter most for a Japanese mobile operator?', a: 'The Radio Act for spectrum and base stations, and the Telecommunications Business Act for services, consumers and competition, both overseen by MIC.' }]
    },
    'tcm-risk-resilience': {
      facts: [['Availability', 'Downtime per year = 525,600 minutes × (1 − availability)'], ['Redundancy', 'Duplicate equipment or sites so one failure does not stop service'], ['Geo-redundancy', 'A second core site far enough away to survive a regional disaster'], ['SIM swap', 'Moving a number to a new SIM; abused by fraudsters to receive one-time codes'], ['Residual risk', 'The risk that remains after controls are in place']],
      pitfalls: ['Testing failover on paper only: untested backups often fail when needed.', 'Upgrading the whole core at once instead of in stages.', 'Scoring risks once a year and never again.'],
      uses: ['Writing the risk section of a network change plan.', 'Choosing between two designs by their availability targets.', 'Preparing a business continuity plan for earthquakes and power cuts.'],
      interview: [{ q: 'How many minutes a year is 99.99% availability?', a: 'About 52.6 minutes: 525,600 × 0.0001.' }, { q: 'How would you reduce the risk of a core upgrade causing an outage?', a: 'Test in a lab with real traffic patterns, roll out in stages (one site or a small share of traffic first), watch KPIs, and keep a fast, rehearsed rollback.' }]
    },
    'tcm-ai-churn': {
      facts: [['Precision', 'Share of targeted customers who really would have left'], ['Lift', 'Precision ÷ base churn rate: how much better than random'], ['Control group', 'Targeted customers who get no offer, to measure the true effect'], ['Next best offer', 'A model that picks the most suitable offer per customer'], ['APPI', 'Japan’s Act on the Protection of Personal Information']],
      pitfalls: ['Judging a model by accuracy: with 1.2% churn, a model that says “nobody leaves” is 98.8% accurate.', 'Giving the offer to everyone and calling every stay a success.', 'Using traffic data without checking consent and the secrecy of communications.'],
      uses: ['A business case for a churn analytics project.', 'Monthly retention campaigns run by marketing.', 'Choosing which AI use case to fund first.'],
      interview: [{ q: 'Why not give the retention offer to every customer?', a: 'Most would have stayed anyway, so you pay them for nothing. In the example it costs ¥3,000M to save ¥504M; targeting the riskiest 5% costs ¥150M and saves ¥201.6M.' }, { q: 'How do you prove a churn campaign worked?', a: 'Hold back a random control group from the targeted list and compare their churn with the group that received the offer.' }]
    }
  });
})();
