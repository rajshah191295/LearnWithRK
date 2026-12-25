/* CRM & Customer Service track — Advanced (level 'adv'): the single customer view (matching and merging),
 * marketing automation and lead scoring, CSAT / NPS / churn, and AI in customer service. Stage is
 * 800 x 450 px. Notes panel; steps find their note lines by a fixed KEY. Every number on stage is computed
 * from the data at the top of each lesson, with a check that throws if it drifts. Every step sets its own
 * end state. All companies, people and figures are fictional. Every class and id starts with tcrm-v-. */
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
  var pc = function (x) { return Math.round(x) + '%'; };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };

  var S = [];

  /* ======================= 9. Single Customer View ======================= */
  var vN = [
    ['t', '# Single Customer View'],
    ['t1', 'One customer, one golden record'],
    ['', ''],
    ['p', '# The problem'],
    ['p1', '- The same customer in many systems'],
    ['p2', '- Four emails, no full history'],
    ['', ''],
    ['n', '# 1. Standardise'],
    ['n1', '- Lower-case email, digits-only phone'],
    ['n2', '- Drop K.K., Co., Ltd., 株式会社'],
    ['', ''],
    ['m', '# 2. Match'],
    ['m1', '- Exact: email, phone'],
    ['m2', '- Fuzzy: name + company, scored'],
    ['m3', '- Score >= 0.90 merge; 0.70-0.90 review'],
    ['', ''],
    ['g', '# 3. Merge (survivorship)'],
    ['g1', '- Each field from its most trusted source'],
    ['g2', '- Keep every source ID as a cross-ref']
  ];
  var vAt = finder(vN, 'single-customer-view');
  /* source, company, person, email, phone */
  var V_R = [
    ['CRM', 'Hoshi Parts K.K.', 'Yuki Mori', 'yuki.mori@hoshi.example', '06-1234-5678'],
    ['Web shop', 'HOSHI PARTS', 'Y. MORI', 'Yuki.Mori@Hoshi.example', ''],
    ['Support', 'ホシパーツ株式会社', '森 由紀 (モリ ユキ)', '', '+81 6-1234-5678'],
    ['Billing', 'Hoshi Parts Co., Ltd.', 'Mori Yuki', '', ''],
    ['CRM', 'Kumo Tools', 'Ken Sato', 'ken.sato@kumo.example', ''],
    ['Web shop', 'Kumo Tools Inc.', 'Kenji Sato', 'k.sato@kumo.example', '']
  ];
  var normEmail = function (e) { return e.toLowerCase(); };
  var normPhone = function (p) { var d = p.replace(/\D/g, ''); return d.indexOf('81') === 0 ? '0' + d.slice(2) : d; };
  var normCo = function (c) { return c.replace(/\b(K\.K\.|Co\.,? Ltd\.|Inc\.)/gi, '').replace('株式会社', '').trim(); };
  /* matches: record, matched-to, rule, score */
  var V_M = [[1, 0, 'Email', 1.0], [2, 0, 'Phone', 0.95], [3, 0, 'Name + company', 0.93], [5, 4, 'Similar name', 0.78]];
  var V_AUTO = 0.9, V_REVIEW = 0.7;
  var V_CUST = 3;   /* Hoshi Parts (4 records) + Ken + Kenji, after review */
  if (normEmail(V_R[1][3]) !== V_R[0][3] || normPhone(V_R[2][4]) !== normPhone(V_R[0][4]) || normCo(V_R[0][1]).toLowerCase() !== normCo(V_R[3][1]).toLowerCase() ||
      !(V_M[2][3] >= V_AUTO) || !(V_M[3][3] >= V_REVIEW && V_M[3][3] < V_AUTO) || V_R.length - V_CUST !== 3) throw new Error('single-customer-view: data');
  var vY = function (k) { return 26 + k * 58; };
  var vRec = function (k, norm) {
    var r = V_R[k], key = norm ? [normEmail(r[3]), r[4] ? normPhone(r[4]) : ''] : [r[3], r[4]];
    return '<span class="tcrm-v-src">' + r[0] + '</span><b>' + (norm ? normCo(r[1]) : r[1]) + '</b> · ' + r[2] +
      '<div class="tcrm-v-key">' + (key.filter(function (x) { return x; }).join(' · ') || '—') + '</div>';
  };
  S.push({
    level: 'adv', id: 'single-customer-view', title: 'The Single Customer View', pillar: 'Customer data', file: 'single-customer-view.md',
    tag: '<b>Standardise, match, merge</b>: many records of one customer become one golden record.',
    code: notes(vN),
    html:
      V_R.map(function (r, k) { return I('tcrm-v-v-r' + k, 20, vY(k), vRec(k, false), { w: 270, cls: 'tcrm-v-rec gray hidden' }); }).join('') +
      V_M.map(function (m, k) {
        return I('tcrm-v-v-m' + k, 302, vY(m[0]) + 8, f('{r} · {s}', { r: m[1 + 1], s: m[3].toFixed(2) }), { w: 196, cls: 'tcrm-v-mt ' + (m[3] >= V_AUTO ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I('tcrm-v-v-gold', 510, 26, '<div class="hd">golden record · Hoshi Parts</div>' +
        '<div class="field"><i>company</i><b>Hoshi Parts Co., Ltd.</b></div>' +
        '<div class="field"><i>kana</i><b>ホシパーツ</b></div>' +
        '<div class="field"><i>contact</i><b>Yuki Mori · 森 由紀</b></div>' +
        '<div class="field"><i>email</i><b>yuki.mori@hoshi.example</b></div>' +
        '<div class="field"><i>phone</i><b>06-1234-5678</b></div>' +
        '<div class="tcrm-v-xref">CRM-17 · WEB-902 · SUP-55 · BIL-3</div>', { w: 270, cls: 'card green hidden' }) +
      I('tcrm-v-v-rule', 510, 26, '<div class="hd">survivorship rules</div><div class="tcrm-v-li">Legal name ← Billing</div><div class="tcrm-v-li">Email ← most recent (Web shop)</div><div class="tcrm-v-li">Phone ← CRM (checked by sales)</div><div class="tcrm-v-li">Kana ← Support</div>', { w: 270, cls: 'card purple hidden' }) +
      I('tcrm-v-v-stw', 510, 262, '<div class="hd">data steward review</div><div class="tcrm-v-li">Ken ≠ Kenji: two people, keep both</div>', { w: 270, cls: 'card amber hidden' }) +
      I('tcrm-v-v-cnt', 510, 336, '<b class="tcrm-v-cnt" id="tcrm-v-v-cn">—</b>', { w: 270, cls: 'card blue hidden' }) +
      moral('tcrm-v-v-moral', 'Standardise, match carefully, keep one golden record'),
    steps: [
      { line: vAt('t', 'p', 'p1', 'p2'), say: 'Ms. Mori exists in <b>four systems</b>, each written differently. Marketing sends her four copies of every email.', run: function (a) {
        a.show(ids('tcrm-v-v-r', 4)); a.hide('tcrm-v-v-r4 tcrm-v-v-r5 ' + ids('tcrm-v-v-m', 4) + ' tcrm-v-v-gold tcrm-v-v-rule tcrm-v-v-stw tcrm-v-v-cnt tcrm-v-v-moral');
        V_R.forEach(function (r, k) { a.text('tcrm-v-v-r' + k, vRec(k, false)); tone(a, 'tcrm-v-v-r' + k, k < 4 ? 'red' : 'gray'); });
      }, wait: 3800 },
      { line: vAt('n', 'n1', 'n2'), say: '<b>Standardise</b> first: lower-case emails, phone numbers as digits only, and company suffixes removed.', run: function (a) {
        [0, 1, 2, 3].forEach(function (k) { a.set('tcrm-v-v-r' + k, vRec(k, true)); tone(a, 'tcrm-v-v-r' + k, 'blue'); });
      }, wait: 3600 },
      { line: vAt('m', 'm1'), say: 'Now an <b>exact match</b> works: the web-shop email equals the CRM email. Score 1.00, merged.', run: function (a) {
        a.show('tcrm-v-v-m0'); tone(a, 'tcrm-v-v-r1', 'green');
      }, wait: 3400 },
      { line: vAt('m1'), say: 'The support record is in Japanese, but its <b>phone number</b> matches once both are digits only.', run: function (a) {
        a.show('tcrm-v-v-m1'); tone(a, 'tcrm-v-v-r2', 'green');
      }, wait: 3400 },
      { line: vAt('m2', 'm3'), say: f('Billing has no email or phone. A <b>fuzzy match</b> on name + company scores {s}; “Mori Yuki” is just family name first.', { s: V_M[2][3].toFixed(2) }), run: function (a) {
        a.show('tcrm-v-v-m2'); tone(a, 'tcrm-v-v-r3', 'green');
      }, wait: 3800 },
      { line: vAt('m3'), say: f('Ken Sato and Kenji Sato score <b>{s}</b>: a <b>possible</b> match. A data steward checks and finds two different people.', { s: V_M[3][3].toFixed(2) }), run: function (a) {
        a.show('tcrm-v-v-r4 tcrm-v-v-r5 tcrm-v-v-m3 tcrm-v-v-stw'); a.text('tcrm-v-v-r4', vRec(4, true)); a.text('tcrm-v-v-r5', vRec(5, true));
        tone(a, 'tcrm-v-v-r4', 'blue'); tone(a, 'tcrm-v-v-r5', 'amber');
      }, wait: 4000 },
      { line: vAt('g', 'g1'), say: '<b>Survivorship</b> rules pick each field from its most trusted source: legal name from billing, email from the newest record.', run: function (a) {
        a.show('tcrm-v-v-rule'); a.hide('tcrm-v-v-gold');
      }, wait: 3600 },
      { line: vAt('g1', 'g2'), say: 'The result is one <b>golden record</b>. It keeps every source ID, so all four systems stay linked to it.', run: function (a) {
        a.hide('tcrm-v-v-rule'); a.show('tcrm-v-v-gold'); a.flash('tcrm-v-v-gold');
      }, wait: 3600 },
      { line: vAt('t1'), say: f('{r} records became <b>{c} customers</b>: one golden Hoshi Parts, and Ken and Kenji kept apart.', { r: V_R.length, c: V_CUST }), run: function (a) {
        a.show('tcrm-v-v-cnt'); a.set('tcrm-v-v-cn', f('{r} records → {c} customers', { r: V_R.length, c: V_CUST }));
      }, wait: 3600 },
      { say: 'Standardise, match carefully, keep one <b>golden record</b>.', run: function (a) { a.show('tcrm-v-v-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 10. Marketing Automation ======================= */
  var aN = [
    ['t', '# Marketing Automation'],
    ['t1', 'The right message at the right time,'],
    ['t2', 'triggered by what people do'],
    ['', ''],
    ['c', '# Consent first'],
    ['c1', '- Email only people who opted in'],
    ['c2', '- Every email has an unsubscribe link'],
    ['', ''],
    ['s', '# Segment'],
    ['s1', '- e.g. manufacturing, 50+ staff'],
    ['', ''],
    ['j', '# Journey (nurture)'],
    ['j1', '- Trigger -> email -> wait -> branch'],
    ['', ''],
    ['l', '# Lead scoring'],
    ['l1', '- Points for actions and fit'],
    ['l2', '- 50+ points = MQL (marketing qualified)'],
    ['l3', '- Sales checks it: SQL, then opportunity'],
    ['', ''],
    ['k', '# Measure'],
    ['k1', '- Meetings and deals, not just opens']
  ];
  var aAt = finder(aN, 'marketing-automation');
  var A_SEG = [['All contacts', 1200], ['Opted in', 900], ['Segment', 300]];
  var A_EV = [['Downloaded the guide', 15], ['Opened 3 emails', 6], ['Visited the pricing page', 10], ['Joined the webinar', 20]];
  var A_MQL = 50;
  var aSum = function (n) { return A_EV.slice(0, n).reduce(function (s, e) { return s + e[1]; }, 0); };
  if (aSum(4) !== 51 || !(aSum(3) < A_MQL && aSum(4) >= A_MQL) || A_SEG[2][1] > A_SEG[1][1]) throw new Error('marketing-automation: data');
  var aMax = 60;
  S.push({
    level: 'adv', id: 'marketing-automation', title: 'Marketing Automation & Lead Scoring', pillar: 'Marketing', file: 'marketing-automation.md',
    tag: 'Send <b>triggered journeys</b> to people who opted in, score their interest, and hand <b>hot leads</b> to sales.',
    code: notes(aN),
    html:
      svg(wire('tcrm-v-a-w0', 'M330 74 L330 96') + wire('tcrm-v-a-w1', 'M330 136 L330 156') + wire('tcrm-v-a-w2', 'M290 196 L230 222') +
        wire('tcrm-v-a-w3', 'M370 196 L430 222') + wire('tcrm-v-a-w4', 'M230 262 L310 290') + wire('tcrm-v-a-w5', 'M430 262 L350 290')) +
      A_SEG.map(function (s, k) {
        return I('tcrm-v-a-g' + k, 20, 40 + k * 58, '<span>' + s[0] + '</span><b>' + s[1].toLocaleString('en-US') + '</b><div class="tcrm-v-gb"><i style="width:' + Math.round(s[1] / A_SEG[0][1] * 100) + '%"></i></div>', { w: 150, cls: 'tcrm-v-seg hidden' });
      }).join('') +
      I('tcrm-v-a-n0', 250, 40, 'Trigger: downloads the guide', { w: 160, cls: 'tcrm-v-node blue hidden' }) +
      I('tcrm-v-a-n1', 250, 98, 'Day 0 · guide email', { w: 160, cls: 'tcrm-v-node blue hidden' }) +
      I('tcrm-v-a-n2', 280, 158, 'Opened?', { w: 100, cls: 'tcrm-v-node tcrm-v-dia amber hidden' }) +
      I('tcrm-v-a-n3', 150, 224, 'Yes · day 3: case study', { w: 160, cls: 'tcrm-v-node green hidden' }) +
      I('tcrm-v-a-n4', 350, 224, 'No · day 3: reminder', { w: 160, cls: 'tcrm-v-node gray hidden' }) +
      I('tcrm-v-a-n5', 250, 292, 'Day 7 · webinar invite', { w: 160, cls: 'tcrm-v-node purple hidden' }) +
      I('tcrm-v-a-sc', 560, 30, '<div class="hd">lead score · Ken Sato</div>' +
        A_EV.map(function (e, k) { return '<div class="tcrm-v-ev" id="tcrm-v-a-e' + k + '"><span>' + e[0] + '</span><b>+' + e[1] + '</b></div>'; }).join('') +
        '<div class="tcrm-v-meter"><i id="tcrm-v-a-bar"></i><em style="left:' + Math.round(A_MQL / aMax * 100) + '%"></em></div><div class="tcrm-v-tot"><b id="tcrm-v-a-tot">0</b> ' + f('/ MQL at {m}', { m: A_MQL }) + '</div>',
        { w: 220, cls: 'card gray hidden' }) +
      I('tcrm-v-a-h0', 540, 278, 'MQL', { w: 64, cls: 'tcrm-v-stage purple hidden' }) +
      I('tcrm-v-a-h1', 616, 278, 'SQL', { w: 64, cls: 'tcrm-v-stage blue hidden' }) +
      I('tcrm-v-a-h2', 692, 278, 'Deal', { w: 88, cls: 'tcrm-v-stage green hidden' }) +
      I('tcrm-v-a-task', 540, 326, 'Task for Ben (sales): call within 1 business day', { w: 240, cls: 'card green hidden' }) +
      I('tcrm-v-a-kpi', 20, 304, '<b>Measure:</b> 300 in segment → 12 meetings → 3 deals', { w: 210, cls: 'card purple hidden' }) +
      moral('tcrm-v-a-moral', 'Ask consent, send what fits, hand hot leads to sales fast'),
    steps: [
      { line: aAt('t', 't1', 't2'), say: '<b>Marketing automation</b> sends messages on its own, triggered by what each person does, using CRM data.', run: function (a) {
        a.show('tcrm-v-a-g0'); a.hide('tcrm-v-a-g1 tcrm-v-a-g2 ' + ids('tcrm-v-a-n', 6) + ' tcrm-v-a-sc tcrm-v-a-h0 tcrm-v-a-h1 tcrm-v-a-h2 tcrm-v-a-task tcrm-v-a-kpi tcrm-v-a-moral');
        a.rm(ids('tcrm-v-a-w', 6), 'drawn');
      }, wait: 3200 },
      { line: aAt('c', 'c1', 'c2'), say: f('<b>Consent first.</b> Of {a} contacts, {b} opted in to emails. Japan’s anti-spam law, like many others, requires this opt-in.', { a: A_SEG[0][1].toLocaleString('en-US'), b: A_SEG[1][1] }), run: function (a) {
        a.show('tcrm-v-a-g1');
      }, wait: 3800 },
      { line: aAt('s', 's1'), say: f('A <b>segment</b> picks those who fit the message: manufacturers with 50+ staff, <b>{n}</b> people.', { n: A_SEG[2][1] }), run: function (a) {
        a.show('tcrm-v-a-g2');
      }, wait: 3200 },
      { line: aAt('j', 'j1'), say: 'A <b>journey</b> starts with a trigger: Ken downloads a guide, and the guide email goes out at once.', run: function (a) {
        a.show('tcrm-v-a-n0 tcrm-v-a-n1'); a.draw('tcrm-v-a-w0'); a.send('tcrm-v-a-n0', 'tcrm-v-a-n1', '✉');
      }, wait: 3400 },
      { line: aAt('j1'), say: 'Then it <b>waits and branches</b>: if he opened it, a case study on day 3; if not, a reminder. Both lead to a webinar invite.', run: function (a) {
        a.show('tcrm-v-a-n2 tcrm-v-a-n3 tcrm-v-a-n4 tcrm-v-a-n5'); a.draw('tcrm-v-a-w1 tcrm-v-a-w2 tcrm-v-a-w3 tcrm-v-a-w4 tcrm-v-a-w5');
        a.add('tcrm-v-a-n3', 'tcrm-v-path');
      }, wait: 3800 },
      { line: aAt('l', 'l1'), say: f('<b>Lead scoring</b> adds points for each action. After three actions Ken has {s} points.', { s: aSum(3) }), run: function (a) {
        a.show('tcrm-v-a-sc'); a.add('tcrm-v-a-e0 tcrm-v-a-e1 tcrm-v-a-e2', 'tcrm-v-on'); a.rm('tcrm-v-a-e3', 'tcrm-v-on');
        a.css('tcrm-v-a-bar', 'width', Math.round(aSum(3) / aMax * 100) + '%'); a.set('tcrm-v-a-tot', String(aSum(3)));
      }, wait: 3600 },
      { line: aAt('l2'), say: f('He joins the webinar: +{p}, total <b>{s}</b>. Above {m}, he becomes an <b>MQL</b>, a marketing-qualified lead.', { p: A_EV[3][1], s: aSum(4), m: A_MQL }), run: function (a) {
        a.add('tcrm-v-a-e3', 'tcrm-v-on'); a.css('tcrm-v-a-bar', 'width', Math.round(aSum(4) / aMax * 100) + '%'); a.set('tcrm-v-a-tot', String(aSum(4)));
        tone(a, 'tcrm-v-a-sc', 'purple'); a.show('tcrm-v-a-h0');
      }, wait: 3800 },
      { line: aAt('l3'), say: 'The CRM creates a <b>task for sales</b> at once. Ben calls, confirms a real project: <b>SQL</b>, then a deal.', run: function (a) {
        a.show('tcrm-v-a-task tcrm-v-a-h1 tcrm-v-a-h2'); a.send('tcrm-v-a-sc', 'tcrm-v-a-task', '☎');
      }, wait: 3600 },
      { line: aAt('k', 'k1'), say: 'Judge the program by <b>meetings and deals</b>, not opens and clicks. Too many emails just raise unsubscribes.', run: function (a) {
        a.show('tcrm-v-a-kpi');
      }, wait: 3400 },
      { say: 'Ask <b>consent</b>, send what fits, hand hot leads to sales <b>fast</b>.', run: function (a) { a.show('tcrm-v-a-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 11. CSAT, NPS & Churn ======================= */
  var nN = [
    ['t', '# CSAT, NPS and Churn'],
    ['t1', 'Did we help? Would they recommend us?'],
    ['t2', 'Did they stay?'],
    ['', ''],
    ['c', '# CSAT (after a contact)'],
    ['c1', '- 1-5 scale; CSAT = share of 4s and 5s'],
    ['', ''],
    ['n', '# NPS (relationship)'],
    ['n1', '- 0-10: would you recommend us?'],
    ['n2', '- 9-10 promoters, 7-8 passives, 0-6'],
    ['n3', '  detractors'],
    ['n4', '- NPS = % promoters - % detractors'],
    ['', ''],
    ['h', '# Churn'],
    ['h1', '- Churn = customers lost / at start'],
    ['h2', '- Retention = 100% - churn'],
    ['', ''],
    ['s', '# Act on it'],
    ['s1', '- Detractors churn more: call them back'],
    ['s2', '- Watch early signs: usage, tickets']
  ];
  var nAt = finder(nN, 'csat-nps-churn');
  var N_CS = [6, 10, 20, 64, 100];              /* answers 1..5 */
  var N_NP = [1, 1, 1, 2, 3, 5, 7, 15, 20, 20, 25]; /* answers 0..10 */
  var N_START = 400, N_LOST = 48;
  var N_DET_LOST = 6, N_PRO_LOST = 1;
  var sum = function (arr, a, b) { return arr.slice(a, b).reduce(function (s, x) { return s + x; }, 0); };
  var nCsN = sum(N_CS, 0, 5), nCsOk = sum(N_CS, 3, 5);
  var nNpN = sum(N_NP, 0, 11), nDet = sum(N_NP, 0, 7), nPas = sum(N_NP, 7, 9), nPro = sum(N_NP, 9, 11);
  var nNps = Math.round((nPro - nDet) / nNpN * 100);
  if (nCsN !== 200 || pc(nCsOk / nCsN * 100) !== '82%' || nNpN !== 100 || nDet !== 20 || nPas !== 35 || nPro !== 45 || nNps !== 25 ||
      pc(N_LOST / N_START * 100) !== '12%' || pc(N_DET_LOST / nDet * 100) !== '30%' || pc(N_PRO_LOST / nPro * 100) !== '2%') throw new Error('csat-nps-churn: data');
  var nBar = function (id, n, max, cls) { return '<i id="' + id + '" class="' + cls + '" data-h="' + Math.round(n / max * 100) + '"></i>'; };
  S.push({
    level: 'adv', id: 'csat-nps-churn', title: 'CSAT, NPS & Churn', pillar: 'Metrics', file: 'csat-nps-churn.md',
    tag: '<b>CSAT</b> scores one contact, <b>NPS</b> the relationship, and <b>churn</b> shows who actually left.',
    code: notes(nN),
    html:
      I('tcrm-v-n-cs', 20, 30, '<div class="hd">CSAT · after tickets</div><div class="tcrm-v-bars tcrm-v-b5">' +
        N_CS.map(function (n, k) { return nBar('tcrm-v-n-cb' + k, n, 100, k >= 3 ? 'green' : 'gray'); }).join('') + '</div>' +
        '<div class="tcrm-v-ax">' + N_CS.map(function (n, k) { return '<span>' + (k + 1) + '</span>'; }).join('') + '</div>' +
        '<b class="tcrm-v-big" id="tcrm-v-n-csv">—</b><div class="tcrm-v-sub" id="tcrm-v-n-css">—</div>', { w: 220, cls: 'card gray hidden' }) +
      I('tcrm-v-n-np', 260, 30, '<div class="hd">NPS · yearly survey</div><div class="tcrm-v-bars tcrm-v-b11">' +
        N_NP.map(function (n, k) { return nBar('tcrm-v-n-nb' + k, n, 25, k <= 6 ? 'red' : k <= 8 ? 'gray' : 'green'); }).join('') + '</div>' +
        '<div class="tcrm-v-ax">' + N_NP.map(function (n, k) { return '<span>' + k + '</span>'; }).join('') + '</div>' +
        '<b class="tcrm-v-big" id="tcrm-v-n-npv">—</b><div class="tcrm-v-sub" id="tcrm-v-n-nps">—</div>', { w: 290, cls: 'card gray hidden' }) +
      I('tcrm-v-n-ch', 570, 30, '<div class="hd">churn · this year</div><div class="tcrm-v-dots" id="tcrm-v-n-dots">' +
        range(25).map(function (k) { return '<i id="tcrm-v-n-d' + k + '"></i>'; }).join('') + '</div>' +
        '<b class="tcrm-v-big" id="tcrm-v-n-chv">—</b><div class="tcrm-v-sub" id="tcrm-v-n-chs">—</div>', { w: 210, cls: 'card gray hidden' }) +
      I('tcrm-v-n-link', 20, 252, '<div class="hd">who left?</div>' +
        '<div class="tcrm-v-row"><span>Detractors</span><div class="tcrm-v-hb"><i class="red" id="tcrm-v-n-l0"></i></div><b id="tcrm-v-n-lv0">—</b></div>' +
        '<div class="tcrm-v-row"><span>Promoters</span><div class="tcrm-v-hb"><i class="green" id="tcrm-v-n-l1"></i></div><b id="tcrm-v-n-lv1">—</b></div>', { w: 370, cls: 'card gray hidden' }) +
      I('tcrm-v-n-act', 410, 252, '<div class="hd">health score signals</div><div class="tcrm-v-li">Logins down 40% in 2 months</div><div class="tcrm-v-li">3+ tickets this month</div><div class="tcrm-v-li">NPS 0–6 → call within 48 h</div>', { w: 370, cls: 'card amber hidden' }) +
      moral('tcrm-v-n-moral', 'Measure how they feel, and act before they leave'),
    steps: [
      { line: nAt('t', 't1', 't2'), say: 'Three numbers answer three questions: did we help, would they <b>recommend</b> us, and did they <b>stay</b>?', run: function (a) {
        a.show('tcrm-v-n-cs tcrm-v-n-np tcrm-v-n-ch');
        a.hide('tcrm-v-n-link tcrm-v-n-act tcrm-v-n-moral');
        N_CS.forEach(function (n, k) { a.css('tcrm-v-n-cb' + k, 'height', '0%'); });
        N_NP.forEach(function (n, k) { a.css('tcrm-v-n-nb' + k, 'height', '0%'); });
        range(25).forEach(function (k) { a.rm('tcrm-v-n-d' + k, 'tcrm-v-lost'); });
        a.text('tcrm-v-n-csv tcrm-v-n-npv tcrm-v-n-chv tcrm-v-n-css tcrm-v-n-nps tcrm-v-n-chs', '—');
        tone(a, 'tcrm-v-n-cs tcrm-v-n-np tcrm-v-n-ch', 'gray');
      }, wait: 3400 },
      { line: nAt('c', 'c1'), say: f('After each ticket, customers rate it 1–5. <b>{n}</b> answered this month.', { n: nCsN }), run: function (a) {
        N_CS.forEach(function (n, k) { a.css('tcrm-v-n-cb' + k, 'height', Math.round(n / 100 * 100) + '%'); });
        a.text('tcrm-v-n-css', f('{n} answers', { n: nCsN }));
      }, wait: 3200 },
      { line: nAt('c1'), say: f('<b>CSAT</b> = 4s and 5s ÷ all answers = {a} ÷ {n} = <b>{p}</b>.', { a: nCsOk, n: nCsN, p: pc(nCsOk / nCsN * 100) }), run: function (a) {
        a.set('tcrm-v-n-csv', pc(nCsOk / nCsN * 100)); tone(a, 'tcrm-v-n-cs', 'green');
        a.text('tcrm-v-n-css', f('{a} of {n} gave 4 or 5', { a: nCsOk, n: nCsN }));
      }, wait: 3400 },
      { line: nAt('n', 'n1', 'n2', 'n3'), say: f('The yearly survey asks: would you recommend us, 0–10? {p} <b>promoters</b>, {s} passives, {d} <b>detractors</b>.', { p: nPro, s: nPas, d: nDet }), run: function (a) {
        N_NP.forEach(function (n, k) { a.css('tcrm-v-n-nb' + k, 'height', Math.round(n / 25 * 100) + '%'); });
        a.text('tcrm-v-n-nps', f('{p} · {s} · {d}', { p: nPro, s: nPas, d: nDet }));
      }, wait: 3800 },
      { line: nAt('n4'), say: f('<b>NPS</b> = {p}% promoters − {d}% detractors = <b>+{n}</b>. It runs from −100 to +100; passives do not count.', { p: nPro, d: nDet, n: nNps }), run: function (a) {
        a.set('tcrm-v-n-npv', '+' + nNps); tone(a, 'tcrm-v-n-np', 'blue');
      }, wait: 3800 },
      { line: nAt('h', 'h1', 'h2'), say: f('Of {s} customers at the start of the year, {l} left: <b>churn {c}</b>, retention {r}.', { s: N_START, l: N_LOST, c: pc(N_LOST / N_START * 100), r: pc(100 - N_LOST / N_START * 100) }), run: function (a) {
        /* each dot = 16 customers: 25 dots = 400, 3 dots = 48 */
        range(25).forEach(function (k) { if (k >= 25 - N_LOST / 16) a.add('tcrm-v-n-d' + k, 'tcrm-v-lost'); });
        a.set('tcrm-v-n-chv', pc(N_LOST / N_START * 100)); tone(a, 'tcrm-v-n-ch', 'red');
        a.text('tcrm-v-n-chs', f('{l} of {s} left · ● = 16', { l: N_LOST, s: N_START }));
      }, wait: 3800 },
      { line: nAt('s', 's1'), say: f('Link the data: <b>{d}</b> of detractors left, but only {p} of promoters. A low score is an early warning.', { d: pc(N_DET_LOST / nDet * 100), p: pc(N_PRO_LOST / nPro * 100) }), run: function (a) {
        a.show('tcrm-v-n-link');
        a.css('tcrm-v-n-l0', 'width', pc(N_DET_LOST / nDet * 100)); a.css('tcrm-v-n-l1', 'width', pc(N_PRO_LOST / nPro * 100));
        a.text('tcrm-v-n-lv0', f('{a} of {b}', { a: N_DET_LOST, b: nDet })); a.text('tcrm-v-n-lv1', f('{a} of {b}', { a: N_PRO_LOST, b: nPro }));
      }, wait: 3800 },
      { line: nAt('s2'), say: 'A <b>health score</b> combines early signs, such as falling usage and many tickets, so the team calls before the customer leaves.', run: function (a) {
        a.show('tcrm-v-n-act'); a.flash('tcrm-v-n-act');
      }, wait: 3600 },
      { line: nAt('s1'), say: '<b>Close the loop</b>: call every detractor, fix the cause, and tell them what changed. Do not just collect scores.', run: function (a) {
        a.flash('tcrm-v-n-link');
      }, wait: 3400 },
      { say: 'Measure how they <b>feel</b>, and act before they <b>leave</b>.', run: function (a) { a.show('tcrm-v-n-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 12. AI in Customer Service ======================= */
  var iN = [
    ['t', '# AI in Customer Service'],
    ['t1', 'AI takes the routine; people own judgement'],
    ['', ''],
    ['r', '# 1. Routing'],
    ['r1', '- Read the message, label intent'],
    ['r2', '- Low confidence -> a person sorts it'],
    ['', ''],
    ['b', '# 2. Chatbot'],
    ['b1', '- Answers only from approved articles'],
    ['b2', '- Hands off with a summary'],
    ['b3', '- Containment: really solved?'],
    ['', ''],
    ['g', '# 3. Agent assist'],
    ['g1', '- Suggested reply, agent approves'],
    ['g2', '- Call summary: less after-call work'],
    ['', ''],
    ['x', '# Risks and controls'],
    ['x1', '- Made-up answers: cite sources'],
    ['x2', '- Personal data: mask, approved tools'],
    ['x3', '- Review a sample every week']
  ];
  var iAt = finder(iN, 'ai-in-service');
  var I_N = 1000, I_LOW = 80, I_BOT = 400, I_BACK = 40, I_ACW0 = 60, I_ACW1 = 20, I_AHT0 = 390, I_CONF = 0.7;
  var I_REV = 50, I_BAD = 2;
  var iTrue = I_BOT - I_BACK, iAht1 = I_AHT0 - (I_ACW0 - I_ACW1);
  if (pc(I_BOT / I_N * 100) !== '40%' || pc(iTrue / I_N * 100) !== '36%' || iAht1 !== 350 || pc(I_LOW / I_N * 100) !== '8%' || I_REV !== I_N * 0.05) throw new Error('ai-in-service: data');
  S.push({
    level: 'adv', id: 'ai-in-service', title: 'AI in Customer Service', pillar: 'AI', file: 'ai-in-service.md',
    tag: 'AI <b>routes</b>, answers routine questions and <b>summarises</b>; people check it and handle the rest.',
    code: notes(iN),
    html:
      svg(wire('tcrm-v-i-w0', 'M140 120 L198 120') + wire('tcrm-v-i-w1', 'M358 100 L408 70') + wire('tcrm-v-i-w2', 'M358 140 L408 200') +
        wire('tcrm-v-i-w3', 'M278 160 L278 232') + wire('tcrm-v-i-w4', 'M582 70 L596 100') + wire('tcrm-v-i-w5', 'M582 200 L596 150')) +
      I('tcrm-v-i-in', 20, 84, '<div class="hd">chats today</div><b class="tcrm-v-big">' + I_N.toLocaleString('en-US') + '</b>', { w: 120, cls: 'card gray hidden' }) +
      I('tcrm-v-i-ai', 200, 80, '<div class="hd">AI router</div><div class="tcrm-v-sub" id="tcrm-v-i-lab">“Where is my order?”</div><div class="tcrm-v-intent" id="tcrm-v-i-int">—</div>', { w: 158, cls: 'card purple hidden' }) +
      I('tcrm-v-i-low', 200, 236, '<div class="hd">person sorts</div>' + f('{n} chats below {c} confidence', { n: I_LOW, c: I_CONF }), { w: 158, cls: 'card gray hidden' }) +
      I('tcrm-v-i-bot', 410, 30, '<div class="hd">chatbot</div><div class="tcrm-v-sub">answers from 120 approved articles</div><b id="tcrm-v-i-bv">—</b>', { w: 172, cls: 'card blue hidden' }) +
      I('tcrm-v-i-hum', 410, 170, '<div class="hd">agent queue</div><div class="tcrm-v-sub">gets a summary, no repeating</div>', { w: 172, cls: 'card green hidden' }) +
      I('tcrm-v-i-desk', 598, 30, '<div class="hd">agent assist</div><div class="tcrm-v-li" id="tcrm-v-i-g0">Suggested reply · agent edits ✓</div><div class="tcrm-v-li" id="tcrm-v-i-g1">Summary written by AI</div>' +
        '<div class="field"><i>after-call work</i><b id="tcrm-v-i-acw">—</b></div><div class="field"><i>AHT</i><b id="tcrm-v-i-aht">—</b></div>', { w: 188, cls: 'card green hidden' }) +
      I('tcrm-v-i-risk', 380, 260, '<div class="hd">controls</div><div class="tcrm-v-li">No source → “I don’t know” + hand-off</div><div class="tcrm-v-li">Mask names, phones, card numbers</div><div class="tcrm-v-li" id="tcrm-v-i-rv">—</div>', { w: 400, cls: 'card red hidden' }) +
      moral('tcrm-v-i-moral', 'AI for the routine, people for judgement, checks for both'),
    steps: [
      { line: iAt('t', 't1'), say: f('A support team gets <b>{n} chats</b> a day. AI can help at three points: routing, answering and assisting.', { n: I_N.toLocaleString('en-US') }), run: function (a) {
        a.show('tcrm-v-i-in'); a.hide('tcrm-v-i-ai tcrm-v-i-low tcrm-v-i-bot tcrm-v-i-hum tcrm-v-i-desk tcrm-v-i-risk tcrm-v-i-moral');
        a.rm(ids('tcrm-v-i-w', 6), 'drawn');
      }, wait: 3200 },
      { line: iAt('r', 'r1'), say: 'An AI model reads each message and labels its <b>intent</b> with a confidence score, here “order status”, 0.94.', run: function (a) {
        a.show('tcrm-v-i-ai'); a.draw('tcrm-v-i-w0'); a.set('tcrm-v-i-int', 'order status · 0.94');
        a.send('tcrm-v-i-in', 'tcrm-v-i-ai', '💬');
      }, wait: 3600 },
      { line: iAt('r2'), say: f('When confidence is below {c} ({n} chats, {p}), a <b>person</b> sorts them instead of guessing.', { c: I_CONF, n: I_LOW, p: pc(I_LOW / I_N * 100) }), run: function (a) {
        a.show('tcrm-v-i-low'); a.draw('tcrm-v-i-w3');
      }, wait: 3400 },
      { line: iAt('b', 'b1'), say: 'Routine questions go to a <b>chatbot</b> that answers only from approved knowledge articles and shows the link.', run: function (a) {
        a.show('tcrm-v-i-bot'); a.draw('tcrm-v-i-w1'); a.text('tcrm-v-i-bv', '—');
      }, wait: 3400 },
      { line: iAt('b3'), say: f('The bot closes {b} chats ({p}). But {k} come back within 7 days, so <b>real containment is {t}</b>.', { b: I_BOT, p: pc(I_BOT / I_N * 100), k: I_BACK, t: pc(iTrue / I_N * 100) }), run: function (a) {
        a.set('tcrm-v-i-bv', f('{t} solved for real', { t: pc(iTrue / I_N * 100) }));
      }, wait: 3800 },
      { line: iAt('b2'), say: 'When the bot cannot help, it <b>hands off</b> with the transcript and a summary, so the customer does not start again.', run: function (a) {
        a.show('tcrm-v-i-hum'); a.draw('tcrm-v-i-w2'); a.send('tcrm-v-i-ai', 'tcrm-v-i-hum', '📝');
      }, wait: 3600 },
      { line: iAt('g', 'g1', 'g2'), say: f('<b>Agent assist</b> drafts replies the agent checks, and writes the call summary: after-call work falls from {a} s to {b} s.', { a: I_ACW0, b: I_ACW1 }), run: function (a) {
        a.show('tcrm-v-i-desk'); a.draw('tcrm-v-i-w4 tcrm-v-i-w5');
        a.set('tcrm-v-i-acw', f('{a} → {b} s', { a: I_ACW0, b: I_ACW1 })); a.set('tcrm-v-i-aht', f('{a} → {b} s', { a: I_AHT0, b: iAht1 }));
      }, wait: 3800 },
      { line: iAt('x', 'x1', 'x2'), say: 'Risks: models can <b>make up answers</b> and leak <b>personal data</b>. So: answers need a source, data is masked, tools are approved.', run: function (a) {
        a.show('tcrm-v-i-risk'); a.text('tcrm-v-i-rv', '—');
      }, wait: 3800 },
      { line: iAt('x3'), say: f('Each week a person reviews {r} answers (5%). {b} were wrong, so two articles are fixed. <b>People stay accountable.</b>', { r: I_REV, b: I_BAD }), run: function (a) {
        a.set('tcrm-v-i-rv', f('Weekly review: {r} answers, {b} wrong → fix articles', { r: I_REV, b: I_BAD }));
      }, wait: 3800 },
      { say: 'AI for the <b>routine</b>, people for <b>judgement</b>, checks for both.', run: function (a) { a.show('tcrm-v-i-moral'); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'single-customer-view': {
      facts: [
        ['Single customer view', 'One complete, current record per customer, built from all systems'],
        ['Golden record', 'The best merged version of a customer, used by every system'],
        ['Deterministic match', 'Exact match on a reliable key such as email, phone or customer number'],
        ['Probabilistic (fuzzy) match', 'A similarity score across several fields; uncertain pairs go to review'],
        ['Survivorship', 'Rules that decide which source wins for each field when merging'],
        ['MDM', 'Master data management: the tools and process that keep golden records clean']
      ],
      pitfalls: [
        'Merging on a weak rule (same surname) and joining two different customers, which is hard to undo.',
        'Matching Japanese data without the kana reading or with mixed full-width and half-width characters.',
        'Cleaning once and never again: duplicates return unless entry screens check for matches.',
        'Throwing away the source IDs, so systems can no longer find their own records.'
      ],
      uses: [
        'Marketing sends one email per person instead of four.',
        'Service sees online orders and shop visits on the same record.',
        'Finance and sales agree on the number of active customers.'
      ],
      interview: [
        { q: 'When should a match go to a person instead of being merged automatically?', a: 'When the score is in the uncertain band, for example 0.70–0.90: similar names at the same company may be two people. Wrong merges are costly and hard to undo, so a data steward checks them.' },
        { q: 'What are survivorship rules?', a: 'Field-by-field rules for building the golden record: take the legal name from billing, the newest email, the phone checked by sales. They make merges consistent and explainable.' }
      ]
    },
    'marketing-automation': {
      facts: [
        ['Marketing automation', 'Software that sends messages and updates records based on triggers and rules'],
        ['Opt-in', 'Clear prior consent to receive marketing email; required in Japan for most marketing email'],
        ['Segment', 'A group of contacts chosen by fields or behaviour, e.g. industry and size'],
        ['Nurture journey', 'A planned series of messages with waits and branches'],
        ['Lead scoring', 'Points for fit (role, size) and behaviour (visits, downloads)'],
        ['MQL / SQL', 'Marketing-qualified lead (scored as ready) / sales-qualified lead (confirmed by sales)']
      ],
      pitfalls: [
        'Buying email lists and mailing people who never agreed.',
        'Scoring email opens heavily; privacy features in mail apps make opens unreliable.',
        'Passing MQLs to sales with no agreed follow-up time, so hot leads cool down.',
        'Building complex journeys no one maintains; start with two or three.'
      ],
      uses: [
        'A welcome series for new trial users with tips on day 1, 3 and 7.',
        'A renewal reminder 90 days before a contract ends, with a task for the account manager.',
        'Webinar follow-up: recording to attendees, a short summary to no-shows.'
      ],
      interview: [
        { q: 'How would you set up lead scoring?', a: 'Agree with sales what a good lead looks like. Give points for fit and for buying signals such as pricing-page visits or demo requests, subtract for poor fit, set an MQL threshold, then check monthly how many MQLs become deals and tune it.' },
        { q: 'Why is consent central to marketing automation?', a: 'It is a legal requirement in many countries, including Japan’s opt-in rule for marketing email, and sending to people who did not agree hurts deliverability and trust.' }
      ]
    },
    'csat-nps-churn': {
      facts: [
        ['CSAT', 'Customer satisfaction: share of 4–5 answers on a 1–5 scale, usually after a contact'],
        ['NPS', 'Net Promoter Score: % promoters (9–10) − % detractors (0–6), from −100 to +100'],
        ['CES', 'Customer effort score: how easy it was to get the issue solved'],
        ['Churn rate', 'Customers lost in a period ÷ customers at the start'],
        ['Net revenue retention', 'Revenue kept from existing customers including upsell, minus losses'],
        ['Health score', 'A combined signal (usage, tickets, scores) that flags at-risk accounts']
      ],
      pitfalls: [
        'Comparing NPS across countries without care: in Japan people often avoid extreme answers, so scores tend to run lower.',
        'Tying agent bonuses only to CSAT, which invites begging for good scores.',
        'Collecting scores but never calling detractors back.',
        'Measuring churn by logo only, while large customers quietly shrink their spend.'
      ],
      uses: [
        'A short CSAT survey sent when a ticket is solved.',
        'A yearly or half-yearly NPS survey of decision makers at key accounts.',
        'A monthly churn review that compares lost customers’ last six months of signals.'
      ],
      interview: [
        { q: '45% promoters, 35% passives, 20% detractors. What is the NPS?', a: '45 − 20 = +25. Passives are left out of the formula.' },
        { q: 'Which is a better early warning of churn: CSAT or usage data?', a: 'Usage and behaviour data often move first, such as fewer logins or a key user leaving. CSAT and NPS help, but many unhappy customers do not answer surveys. Use both in a health score.' }
      ]
    },
    'ai-in-service': {
      facts: [
        ['Intent classification', 'An AI model labels what a message is about, to route or answer it'],
        ['Containment (deflection)', 'Share of contacts solved without a person; check repeat contacts'],
        ['Retrieval-augmented generation', 'The model answers from retrieved approved documents, not memory alone'],
        ['Hand-off', 'Passing the conversation with context from bot to human'],
        ['Agent assist', 'AI suggests replies and articles while a person stays in charge'],
        ['Hallucination', 'A fluent answer that is false; reduced by grounding and review, never zero']
      ],
      pitfalls: [
        'Counting every bot chat that ends as “solved”, even when the customer gave up.',
        'Making it hard to reach a person; customers get angry and churn.',
        'Pasting personal data into unapproved AI tools.',
        'Letting the bot promise refunds or legal positions it cannot decide on.'
      ],
      uses: [
        'Auto-tagging and routing of emails by intent and language.',
        'Order-status and password-reset answers in chat and LINE, with hand-off to a person.',
        'Automatic call summaries saved on the CRM record.'
      ],
      interview: [
        { q: 'A vendor says their bot has 40% containment. What do you ask?', a: 'How it is measured: do customers come back on another channel within a few days, what is the bot’s CSAT, and how easy is it to reach a person? True containment counts only issues really solved.' },
        { q: 'How do you reduce the risk of wrong AI answers?', a: 'Ground answers in approved articles with citations, let the bot say “I don’t know” and hand off, keep people approving answers on sensitive topics, and review a sample each week to fix the knowledge base.' }
      ]
    }
  });
})();
