/* Government & Public Services track: Intermediate lessons (level 'mid'):
 * My Number (the number vs the card), once-only and digital-by-default service design, and local-government
 * system standardisation on the Government Cloud (with this track's sample architecture diagram).
 * Uses the window.TGOV toolkit from core.js. Every step paints its full end state; all numbers come from
 * the fixed data below, with checks that throw if they drift. Facts about Japan are stated as of 2026.
 * People, places, companies and figures are fictional examples. CSS: intermediate.css (prefix tgov-). */
(function () {
  'use strict';
  var K = window.TGOV;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, hd = K.hd, li = K.li, node = K.node, tag = K.tag, cap = K.cap;
  var S = [];

  /* ======================= 4. My Number: the number vs the card ======================= */
  var N4 = K.notes('gov-my-number', [
    ['h', '# My Number: two different things'],
    ['', ''],
    ['h2', '# The number'],
    ['num', '12 digits, one per resident, foreign residents too'],
    ['use', 'Used only where a law allows: social security, tax, disasters'],
    ['net', 'Agencies link records with codes; data stays where it is'],
    ['', ''],
    ['h3', '# The card'],
    ['card', 'Optional photo ID card, applied for at the city'],
    ['chip', 'Chip: two electronic certificates, no tax or medical records'],
    ['uses', 'Health insurance, certificates, online login, e-Tax'],
    ['phone', 'Card functions on smartphones too'],
    ['', ''],
    ['h4', '# Myths and facts'],
    ['myth', 'Knowing a number does not let anyone log in'],
    ['renew', 'Card: 10 years for adults; certificates: 5 years'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', '個人番号 kojin bangou · the individual number'],
    ['j2', 'マイナンバーカード · My Number Card'],
    ['j3', '電子証明書 denshi shoumeisho · electronic certificate']
  ]);
  var DIG4 = 12, CARDY4 = 10, CERTY4 = 5, PIN4 = 4;
  K.check(DIG4 === 12 && CARDY4 === 2 * CERTY4 && PIN4 === 4, 'gov-my-number');
  var NET4 = [['City', 'tax, child allowance', 'green', 40, 70], ['Pension office', 'public pensions', 'purple', 560, 70],
    ['Health insurer', 'insurance records', 'blue', 40, 260], ['Tax office', 'national tax', 'amber', 560, 260]];
  var NN4 = K.ids('tgov-m1-n', 4), NW4 = K.ids('tgov-m1-w', 4);
  var OK4 = K.ids('tgov-m1-ok', 3), USE4 = K.ids('tgov-m1-u', 5), CH4 = ['tgov-m1-on', 'tgov-m1-off'];
  var ALL4 = NN4.concat(OK4, USE4, CH4, ['tgov-m1-num', 'tgov-m1-ncap', 'tgov-m1-card', 'tgov-m1-ccap', 'tgov-m1-no', 'tgov-m1-hub', 'tgov-m1-t0', 'tgov-m1-t1', 'tgov-m1-t2',
    'tgov-m1-phone', 'tgov-m1-thief', 'tgov-m1-gate', 'tgov-m1-ren', 'tgov-m1-moral']);
  var st4 = K.stepper({ all: ALL4, wires: NW4.concat(['tgov-m1-wt']) });
  var both4 = ['tgov-m1-num', 'tgov-m1-ncap', 'tgov-m1-card', 'tgov-m1-ccap'];
  var CHIPS4 = ['Health insurance at clinics', 'Certificates at convenience stores', 'Mynaportal login', 'e-Tax filing', 'Driving licence (optional)'];
  S.push({
    level: 'mid', id: 'gov-my-number', title: 'My Number: The Number vs the Card', pillar: 'Digital identity', file: 'my-number.md',
    tag: 'The <b>number</b> links records behind the scenes; the <b>card</b> proves who you are. Mixing them up causes most myths.',
    code: N4.code,
    html: svg(NET4.map(function (n, k) {
        var x = n[3] < 300 ? 240 : 560, y = n[4] + 45;
        return wire('tgov-m1-w' + k, 'M ' + x + ' ' + y + ' L ' + (x < 400 ? 300 : 500) + ' ' + (y < 200 ? 170 : 220), { marker: 'none' });
      }).join('') + wire('tgov-m1-wt', 'M 250 300 L 452 300', {})) +
      cap('tgov-m1-ncap', 30, 52, 340, 'The number (個人番号)') +
      I('tgov-m1-num', 30, 76, '<div class="tgov-digits">•••• •••• 4271</div><small>' + fm('{0} digits · on your resident record', DIG4) + '</small>', { w: 340, h: 110, cls: 'tgov-node purple hidden' }) +
      cap('tgov-m1-ccap', 430, 52, 340, 'The card (マイナンバーカード)') +
      I('tgov-m1-card', 430, 76, '<div class="tgov-idc"><i class="tgov-photo"></i><div><b>MORI Aiko</b><small>' + fm('valid {0} years', CARDY4) + '</small></div><i class="tgov-chipic"></i></div>', { w: 340, h: 110, cls: 'tgov-node blue hidden' }) +
      tag('tgov-m1-t0', 30, 210, 340, 'One per person, kept for life', 'purple') +
      tag('tgov-m1-t1', 30, 250, 340, 'Foreign residents get one too', 'purple') +
      tag('tgov-m1-t2', 30, 290, 340, 'Changed only if it leaks and may be misused', 'purple') +
      ['Social security', 'Tax', 'Disaster response'].map(function (t, k) { return tag('tgov-m1-ok' + k, 30, 210 + k * 40, 230, t, 'green'); }).join('') +
      tag('tgov-m1-no', 30, 330, 340, '<s>Gym membership sign-up</s> · not allowed', 'red') +
      I('tgov-m1-hub', 300, 150, '<b>Information-sharing network</b><small>passes codes, not the number</small>', { w: 200, h: 90, cls: 'tgov-node gray hidden' }) +
      NET4.map(function (n, k) { return node('tgov-m1-n' + k, n[3], n[4], 200, 90, '<b>' + n[0] + '</b><small>' + n[1] + '</small>', n[2]); }).join('') +
      I('tgov-m1-on', 430, 206, hd('On the chip') + li('Name, address, birth date, sex', 'tgov-yes') + li('Signature certificate', 'tgov-yes') + li('Login (user) certificate', 'tgov-yes'), { w: 340, cls: 'card green tgov-side hidden' }) +
      I('tgov-m1-off', 30, 206, hd('Not on the chip') + li('Tax records', 'tgov-no') + li('Medical history', 'tgov-no') + li('Income or pension amounts', 'tgov-no'), { w: 340, cls: 'card red tgov-side hidden' }) +
      CHIPS4.map(function (t, k) { return tag('tgov-m1-u' + k, k < 3 ? 30 : 430, 210 + (k % 3) * 44, 340, t, 'blue'); }).join('') +
      node('tgov-m1-phone', 430, 210, 340, 90, '<b>Card functions on a smartphone</b><small>Android since 2023 · iPhone since 2025</small>', 'green') +
      node('tgov-m1-thief', 30, 260, 220, 80, '<b>A scammer</b><small>knows the 12 digits</small>', 'red') +
      node('tgov-m1-gate', 456, 260, 314, 80, '<b>Online login</b><small>' + fm('needs the card’s certificate + a {0}-digit PIN', PIN4) + '</small>', 'green') +
      tag('tgov-m1-ren', 30, 340, 740, fm('Card renewal every <b>{0} years</b> (adults) · certificate renewal every <b>{1} years</b>', CARDY4, CERTY4), 'amber') +
      K.moral('tgov-m1-moral', 0, 400, 800, 'The number links records; the card proves who you are'),
    steps: [
      st4({ line: N4.at('h', 'h2', 'num'), say: fm('Everyone with a resident record in Japan, including foreign residents, has a <b>{0}-digit number</b>. It is meant to last a lifetime.', DIG4),
        on: ['tgov-m1-num', 'tgov-m1-ncap', 'tgov-m1-t0', 'tgov-m1-t1', 'tgov-m1-t2'] }),
      st4({ line: N4.at('use'), say: 'The number may be used only where a <b>law allows</b>: social security, tax and disaster response. A gym asking for it is breaking the rules.',
        on: ['tgov-m1-num', 'tgov-m1-ncap', 'tgov-m1-no'].concat(OK4), run: function (a) { a.flash('tgov-m1-no'); }, wait: 4000 }),
      st4({ line: N4.at('net'), say: 'Agencies do not share one big database. Each keeps its own data and asks the others through a network that passes <b>codes, not the number</b>.',
        on: NN4.concat(['tgov-m1-hub']), w: NW4, run: function (a) {
          a.send('tgov-m1-n0', 'tgov-m1-hub', 'code');
          a.later(700, function () { a.send('tgov-m1-hub', 'tgov-m1-n2', 'code'); });
          a.later(1400, function () { a.send('tgov-m1-n2', 'tgov-m1-n0', 'reply'); });
        }, wait: 4400 }),
      st4({ line: N4.at('h3', 'card'), say: 'The <b>card</b> is a separate thing: an optional photo ID that you apply for. The number is printed on its back.',
        on: both4, run: function (a) { a.flash('tgov-m1-card'); } }),
      st4({ line: N4.at('chip'), say: 'Its chip holds the basic details and <b>two certificates</b>: one to sign documents, one to log in. No tax or medical records are stored on it.',
        on: both4.concat(CH4), wait: 4200 }),
      st4({ line: N4.at('uses'), say: 'The card opens many doors: health insurance at clinics, certificates at convenience stores, <b>Mynaportal</b> and e-Tax, and optionally a driving licence.',
        on: both4.concat(USE4), wait: 4200 }),
      st4({ line: N4.at('phone'), say: 'Card functions also work on <b>smartphones</b>: Android phones from 2023, iPhones from 2025. The phone keeps its own certificate.',
        on: both4.concat(['tgov-m1-phone']) }),
      st4({ line: N4.at('h4', 'myth'), say: 'A common fear: “someone knows my number”. That alone opens nothing. Logging in needs the <b>card’s certificate and a PIN</b>.',
        on: both4.concat(['tgov-m1-thief', 'tgov-m1-gate']), w: 'tgov-m1-wt', run: function (a) {
          K.tone(a, 'tgov-m1-gate', 'green');
          a.send('tgov-m1-thief', 'tgov-m1-gate', '4271', 'tgov-pk-bad');
          a.later(900, function () { a.flash('tgov-m1-gate'); });
        }, wait: 4200 }),
      st4({ line: N4.at('renew', 'h5', 'j1', 'j2', 'j3'), say: fm('Cards last <b>{0} years</b> for adults, certificates {1}. Systems must plan for renewal waves. Remember: number links, card proves.', CARDY4, CERTY4),
        on: both4.concat(['tgov-m1-ren', 'tgov-m1-moral']), wait: 4200 })
    ]
  });

  /* ======================= 5. Once-only and digital by default ======================= */
  var N5 = K.notes('gov-once-only', [
    ['h', '# Once-only and digital by default'],
    ['case', 'Case: Aiko moves town with two children'],
    ['', ''],
    ['h2', '# Three principles (Digital Procedure Act, 2019)'],
    ['p1', '1. Digital first: finish the whole procedure online'],
    ['p2', '2. Once only: never ask again for data you hold'],
    ['p3', '3. Connected one-stop: one place for related steps'],
    ['', ''],
    ['h3', '# Measure it'],
    ['kpi', 'Forms, trips, minutes, re-typed fields, online rate'],
    ['', ''],
    ['h4', '# Leave no one behind'],
    ['help', 'Digital by default, never digital only'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', 'デジタルファースト · digital first'],
    ['j2', 'ワンスオンリー · once only'],
    ['j3', '転出届 / 転入届 · moving-out / moving-in notice']
  ]);
  /* Aiko's move (fictional): [form, fields typed before, fields typed after, status after] */
  var F5 = [
    ['Moving-out notice', 6, 6, 'online'],
    ['Moving-in notice', 6, 0, 'visit'],
    ['Card address update', 4, 0, 'visit'],
    ['Health insurance', 6, 0, 'auto'],
    ['Child allowance', 6, 0, 'auto'],
    ['School transfer', 5, 0, 'auto'],
    ['Water and waste', 4, 0, 'auto'],
    ['Dog registration', 4, 0, 'auto']
  ];
  var B5 = K.sum(F5.map(function (f) { return f[1]; })), A5 = K.sum(F5.map(function (f) { return f[2]; }));
  /* KPIs before / after: [label, before, after] */
  var KP5 = [['Forms filled in', 8, 3], ['Trips to a counter', 2, 1], ['Minutes spent', 240, 70], ['Fields typed again', B5, A5]];
  var KPP5 = KP5.map(function (k) { return Math.round(100 * (k[1] - k[2]) / k[1]); });
  K.check(B5 === 41 && A5 === 6 && KPP5.join() === '63,50,71,85', 'gov-once-only');
  var FR5 = K.ids('tgov-m2-f', 8), FC5 = K.ids('tgov-m2-c', 8);
  var KL5 = K.ids('tgov-m2-kl', 4), KB5 = K.ids('tgov-m2-kb', 4), KA5 = K.ids('tgov-m2-ka', 4);
  var ALL5 = FR5.concat(FC5, KL5, KB5, KA5, ['tgov-m2-trip', 'tgov-m2-tot', 'tgov-m2-side', 'tgov-m2-kc', 'tgov-m2-moral']);
  var st5 = K.stepper({ all: ALL5, side: 'tgov-m2-side' });
  var FY5 = function (k) { return 56 + k * 38; };
  var rows5 = FR5.concat(FC5, ['tgov-m2-tot']);
  /* paint the form rows for a stage: 0 before, 1 digital first, 2 once only, 3 one-stop / visit */
  var forms5 = function (a, stage) {
    var typed = 0;
    F5.forEach(function (f, k) {
      var t = 'gray', n = f[1], st = f[3];
      if (stage >= 1 && st === 'online') t = 'blue';
      if (stage >= 2) { n = f[2]; if (st === 'auto') t = 'green'; }
      if (stage >= 3 && st === 'visit') t = 'amber';
      typed += n;
      K.tone(a, 'tgov-m2-f' + k, t);
      a.text('tgov-m2-c' + k, n ? fm('{0} fields', n) : 'pre-filled');
      K.tone(a, 'tgov-m2-c' + k, n ? (stage >= 1 && st === 'online' ? 'blue' : 'gray') : 'green');
    });
    a.text('tgov-m2-tot', fm('Fields typed: <b>{0}</b>', typed));
    return typed;
  };
  var KX5 = 560, KPX5 = 200;
  var kpis5 = function (a, after) {
    KP5.forEach(function (k, i) {
      var max = k[1];
      K.width(a, 'tgov-m2-kb' + i, KPX5);
      K.width(a, 'tgov-m2-ka' + i, after ? Math.max(30, KPX5 * k[2] / max) : 0);
    });
  };
  S.push({
    level: 'mid', id: 'gov-once-only', title: 'Once-Only and Digital by Default', pillar: 'Service design', file: 'once-only.md',
    tag: 'A resident should <b>give the government a fact once</b>, and finish online, with help on hand for anyone who needs it.',
    code: N5.code,
    html: F5.map(function (f, k) {
        return I('tgov-m2-f' + k, 30, FY5(k), f[0], { w: 230, h: 32, cls: 'tgov-row gray hidden' }) +
          I('tgov-m2-c' + k, 268, FY5(k), '', { w: 100, h: 32, cls: 'tgov-cell gray hidden' });
      }).join('') +
      cap('tgov-m2-tot', 30, 364, 340, '') +
      tag('tgov-m2-trip', 30, 20, 340, '2 trips · 5 windows · about 4 hours', 'red') +
      I('tgov-m2-side', 400, 56, '', { w: 370, cls: 'card gray tgov-side hidden' }) +
      cap('tgov-m2-kc', 400, 56, 370, 'Before (gray) and after (green)') +
      KP5.map(function (k, i) {
        var y = 92 + i * 66;
        return I('tgov-m2-kl' + i, 400, y, k[0], { w: 150, h: 26, cls: 'tgov-blab hidden' }) +
          I('tgov-m2-kb' + i, KX5, y - 2, '<span>' + k[1] + '</span>', { w: KPX5, h: 24, cls: 'tgov-bar gray hidden' }) +
          I('tgov-m2-ka' + i, KX5, y + 26, '<span>' + fm('{0} · −{1}%', k[2], KPP5[i]) + '</span>', { w: 0, h: 24, cls: 'tgov-bar green hidden' });
      }).join('') +
      K.moral('tgov-m2-moral', 0, 400, 800, 'Ask once, finish online, keep a helping hand'),
    steps: [
      st5({ line: N5.at('h', 'case'), say: 'Aiko moves to a new town with two children. The old way: <b>eight forms</b>, two trips, five counter windows and about four hours.',
        on: FR5.concat(['tgov-m2-trip']), side: ['Before', 'Old city: moving-out notice', 'New town: moving-in, then window after window', 'Same name and address written again and again'],
        run: function (a) { forms5(a, 0); } }),
      st5({ line: N5.at('case'), say: fm('Count the fields she types: <b>{0}</b>, mostly the same name, address and birth dates, for a government that already has them.', B5),
        on: rows5.concat(['tgov-m2-trip']), side: ['The hidden cost', 'Residents’ time', 'Staff re-keying paper forms', 'Typos that break records later'],
        run: function (a) { forms5(a, 0); a.flash('tgov-m2-tot'); } }),
      st5({ line: N5.at('h2', 'p1'), say: '<b>Digital first</b>: the moving-out notice is done online through Mynaportal, signed with her card. No trip to the old city.',
        on: rows5, side: ['Digital first (デジタルファースト)', 'The whole procedure online', 'Signed with the card’s certificate', 'No printing, no stamping'],
        run: function (a) { forms5(a, 1); a.flash('tgov-m2-f0'); } }),
      st5({ line: N5.at('p2'), say: fm('<b>Once only</b>: the new town receives her details, so later forms come pre-filled. Typed fields fall from {0} to <b>{1}</b>.', B5, A5),
        on: rows5, side: ['Once only (ワンスオンリー)', 'Reuse data the government holds', 'Only with a legal basis', 'Staff still check before deciding'],
        run: function (a) { forms5(a, 2); a.flash('tgov-m2-tot'); }, wait: 4200 }),
      st5({ line: N5.at('p3'), say: '<b>Connected one-stop</b>: one booked visit to the new town covers the moving-in notice and the card update together.',
        on: rows5, side: ['Connected one-stop (ワンストップ)', 'One place for related steps', 'Book the visit online', 'Other teams are told automatically'],
        run: function (a) { forms5(a, 3); } }),
      st5({ line: N5.at('p3'), say: 'One visit is still needed: the chip on her card must be updated <b>in person</b>. Good design is honest about what is left.',
        on: rows5, side: ['Still in person', 'Card address and chip update', 'Identity check at the counter', 'Design the visit to be short'],
        run: function (a) { forms5(a, 3); a.flash('tgov-m2-f1'); a.flash('tgov-m2-f2'); } }),
      st5({ line: N5.at('h3', 'kpi'), say: 'Measure the change: forms, trips, minutes and re-typed fields. The biggest win is <b>fields typed again</b>, down 85%.',
        on: KL5.concat(KB5, KA5, ['tgov-m2-kc']), run: function (a) { kpis5(a, true); }, wait: 4200 }),
      st5({ line: N5.at('h4', 'help'), say: 'Digital by default, <b>never digital only</b>. Paper and the counter stay, with staff who help older residents and anyone without a smartphone.',
        on: rows5, side: ['Leave no one behind (誰一人取り残されない)', 'Assisted digital at the counter', 'Paper option kept', 'Plain and easy Japanese'],
        run: function (a) { forms5(a, 3); } }),
      st5({ line: N5.at('h5', 'j1', 'j2', 'j3'), say: 'Japan wrote these three principles into the <b>Digital Procedure Act</b> in 2019. Use them as a checklist for any public service you design.',
        on: KL5.concat(KB5, KA5, ['tgov-m2-kc', 'tgov-m2-moral']), run: function (a) { kpis5(a, true); } })
    ]
  });

  /* ======================= 6. Standard systems and the Government Cloud ======================= */
  var N6 = K.notes('gov-standard-cloud', [
    ['h', '# Standard systems and the Government Cloud'],
    ['', ''],
    ['h2', '# The old way'],
    ['old', 'Each municipality: its own customised system'],
    ['cost', 'One law change, paid for again and again'],
    ['', ''],
    ['h3', '# The 2021 standardisation law'],
    ['twenty', '20 core business systems follow national standards'],
    ['data', 'Common data and connection rules: vendors can change'],
    ['', ''],
    ['h4', '# Sample architecture'],
    ['cloud', 'Apps run on the Government Cloud'],
    ['net', 'City networks are split into three layers'],
    ['', ''],
    ['h5', '# Timeline and cost'],
    ['date', 'Target: by the end of FY2025 (March 2026)'],
    ['late', 'Hard cases got approved later deadlines'],
    ['money', 'Goal: 30% lower running cost than FY2018'],
    ['', ''],
    ['h6', '# Japanese terms'],
    ['j1', '自治体システム標準化 · local system standardisation'],
    ['j2', 'ガバメントクラウド · Government Cloud'],
    ['j3', '標準仕様書 · standard specification']
  ]);
  var B6 = ['Resident register', 'Family register', 'Family register annex', 'Seal registration', 'Electoral roll',
    'Fixed asset tax', 'Individual resident tax', 'Corporate resident tax', 'Light vehicle tax', 'National Health Insurance',
    'National Pension', 'Disability welfare', 'Elderly medical care', 'Long-term care insurance', 'Child allowance',
    'Public assistance', 'Health checks', 'School enrolment', 'Single-parent allowance', 'Childcare support'];
  /* Hoshizora City running cost of the 20 systems, ¥M per year (fictional) */
  var BASE6 = 400, TARGET6 = Math.round(BASE6 * 0.7), AFTER6 = 430;
  var UP6 = Math.round(1000 * (AFTER6 - BASE6) / BASE6) / 10;
  K.check(B6.length === 20 && TARGET6 === 280 && UP6 === 7.5, 'gov-standard-cloud');
  var CITY6 = [['City A', 'Custom system', 'blue'], ['Town B', 'Custom system', 'amber'], ['Village C', 'Custom system', 'purple']];
  var CN6 = K.ids('tgov-m3-c', 3), SV6 = K.ids('tgov-m3-s', 3), BZ6 = K.ids('tgov-m3-z', 20);
  var AR6 = ['tgov-m3-reg', 'tgov-m3-res', 'tgov-m3-staff', 'tgov-m3-portal', 'tgov-m3-lan', 'tgov-m3-a0', 'tgov-m3-a1', 'tgov-m3-a2', 'tgov-m3-std', 'tgov-m3-csp', 'tgov-m3-ipn'];
  var CB6 = ['tgov-m3-cb0', 'tgov-m3-cb1', 'tgov-m3-cb2', 'tgov-m3-cbc'];
  var ALL6 = CN6.concat(SV6, BZ6, AR6, CB6, ['tgov-m3-law', 'tgov-m3-bill', 'tgov-m3-zc', 'tgov-m3-cl0', 'tgov-m3-cl1', 'tgov-m3-cl2', 'tgov-m3-side', 'tgov-m3-date', 'tgov-m3-late', 'tgov-m3-moral']);
  var AW6 = ['tgov-m3-w0', 'tgov-m3-w1', 'tgov-m3-w2', 'tgov-m3-w3', 'tgov-m3-w4', 'tgov-m3-w5'];
  var st6 = K.stepper({ all: ALL6, wires: AW6, side: 'tgov-m3-side' });
  var old6 = CN6.concat(SV6);
  var arch6 = AR6.slice();
  var CBX6 = 300, CBPX6 = 0.9;
  S.push({
    level: 'mid', id: 'gov-standard-cloud', title: 'Standard Systems and the Government Cloud', pillar: 'Architecture', file: 'standard-cloud.md',
    tag: 'Japan is moving 20 core local systems to <b>national standards</b> on a shared <b>Government Cloud</b>: standardise the core, compete on service.',
    code: N6.code,
    html: svg(
        wire('tgov-m3-w0', 'M 150 102 L 186 102', {}) +
        wire('tgov-m3-w1', 'M 330 102 L 386 102', {}) +
        wire('tgov-m3-w2', 'M 150 272 L 186 272', {}) +
        wire('tgov-m3-w3', 'M 330 272 L 386 272', {}) +
        wire('tgov-m3-w4', 'M 586 160 L 606 160', { marker: 'none' }) +
        wire('tgov-m3-w5', 'M 258 304 L 258 340', {})) +
      CITY6.map(function (c, k) {
        return node('tgov-m3-c' + k, 40 + k * 250, 70, 220, 70, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', c[2]) +
          node('tgov-m3-s' + k, 40 + k * 250, 160, 220, 60, '<b>Own server room</b><small>own vendor, own changes</small>', 'gray');
      }).join('') +
      tag('tgov-m3-law', 240, 250, 320, 'A national law changes', 'red') +
      tag('tgov-m3-bill', 140, 300, 520, 'Each pays for the <b>same change</b>, three times over', 'amber') +
      cap('tgov-m3-zc', 20, 52, 760, 'The 20 core business systems (基幹業務)') +
      B6.map(function (b, k) { return I('tgov-m3-z' + k, 20 + (k % 4) * 192, 80 + Math.floor(k / 4) * 40, b, { w: 184, h: 32, cls: 'tgov-cell blue hidden' }); }).join('') +
      I('tgov-m3-side', 470, 290, '', { w: 310, cls: 'card gray tgov-side hidden' }) +
      node('tgov-m3-res', 20, 70, 130, 64, '<b>Residents</b><small>online or at the counter</small>', 'gray') +
      node('tgov-m3-portal', 190, 70, 140, 64, '<b>Mynaportal</b><small>online forms</small>', 'purple') +
      node('tgov-m3-staff', 20, 240, 130, 64, '<b>City staff</b><small>counter PCs</small>', 'gray') +
      node('tgov-m3-lan', 190, 240, 140, 64, '<b>City network</b><small>three layers</small>', 'amber') +
      I('tgov-m3-reg', 390, 44, '<span class="region-l">Government Cloud</span>', { w: 390, h: 300, cls: 'region hidden' }) +
      node('tgov-m3-a0', 406, 76, 180, 50, '<b>Resident register</b><small>vendor A app</small>', 'blue') +
      node('tgov-m3-a1', 406, 136, 180, 50, '<b>Tax</b><small>vendor B app</small>', 'blue') +
      node('tgov-m3-a2', 406, 196, 180, 50, '<b>Welfare</b><small>vendor C app</small>', 'blue') +
      node('tgov-m3-std', 606, 76, 160, 170, '<b>Common data and connection rules</b><small>same definitions for every vendor</small>', 'green') +
      node('tgov-m3-csp', 406, 262, 360, 66, '<b>Cloud services selected by the Digital Agency</b><small>AWS · Google Cloud · Azure · Oracle · Sakura</small>', 'gray') +
      node('tgov-m3-ipn', 150, 344, 220, 50, '<b>Information-sharing network</b>', 'purple') +
      tag('tgov-m3-date', 40, 60, 720, 'Target: migrate by the end of <b>FY2025</b> (31 March 2026)', 'blue') +
      tag('tgov-m3-late', 40, 104, 720, 'Systems with hard problems: <b>approved later deadlines</b>', 'amber') +
      cap('tgov-m3-cbc', 40, 170, 500, 'Hoshizora City · 20 systems · running cost ¥M per year') +
      I('tgov-m3-cb0', CBX6, 200, '<span>' + BASE6 + '</span>', { w: BASE6 * CBPX6, h: 34, cls: 'tgov-bar gray hidden' }) +
      I('tgov-m3-cb1', CBX6, 244, '<span>' + fm('{0} · −30%', TARGET6) + '</span>', { w: TARGET6 * CBPX6, h: 34, cls: 'tgov-bar green hidden' }) +
      I('tgov-m3-cb2', CBX6, 288, '<span>' + fm('{0} · +{1}%', AFTER6, UP6) + '</span>', { w: AFTER6 * CBPX6, h: 34, cls: 'tgov-bar red hidden' }) +
      ['FY2018 baseline', 'National goal', 'First year after'].map(function (t, k) { return I('tgov-m3-cl' + k, 40, 200 + k * 44, t, { w: 250, h: 34, cls: 'tgov-blab hidden' }); }).join('') +
      K.moral('tgov-m3-moral', 0, 400, 800, 'Standardise the boring core; compete on service'),
    steps: [
      st6({ line: N6.at('h', 'h2', 'old'), say: 'For decades each municipality ran its <b>own customised system</b>, built by its own vendor, in its own server room.',
        on: old6 }),
      st6({ line: N6.at('cost'), say: 'When a national law changed, every one of them paid for the <b>same change</b>. Across Japan that meant the same work, bought many times over.',
        on: old6.concat(['tgov-m3-law', 'tgov-m3-bill']), run: function (a) {
          CN6.forEach(function (id, k) { a.later(k * 350, function () { a.send('tgov-m3-law', id, '¥'); }); });
        }, wait: 4200 }),
      st6({ line: N6.at('h3', 'twenty'), say: 'A 2021 law changed the rules: <b>20 core business systems</b> must follow national standard specifications, written by the ministry in charge of each.',
        on: BZ6.concat(['tgov-m3-zc']), wait: 4200 }),
      st6({ line: N6.at('data'), say: 'The Digital Agency adds <b>common data and connection rules</b>. When every vendor stores data the same way, a city can switch vendors.',
        on: BZ6.concat(['tgov-m3-zc']), side: ['Why common data matters', 'Same fields, same codes', 'Standard ways to connect', 'Switching vendor becomes realistic'],
        wait: 4200 }),
      st6({ line: N6.at('h4', 'cloud'), say: 'The sample architecture: vendors’ standard apps run on the <b>Government Cloud</b>, cloud services the Digital Agency selects and contracts.',
        on: arch6.filter(function (id) { return id !== 'tgov-m3-ipn'; }), w: 'tgov-m3-w0 tgov-m3-w1 tgov-m3-w4', run: function (a) {
          a.send('tgov-m3-portal', 'tgov-m3-a0', 'form');
        }, wait: 4400 }),
      st6({ line: N6.at('net'), say: 'Staff reach the apps through the city network, split into <b>three layers</b> for security. The apps also join the information-sharing network.',
        on: arch6, w: AW6, run: function (a) { a.send('tgov-m3-staff', 'tgov-m3-a1', 'staff'); }, wait: 4400 }),
      st6({ line: N6.at('h5', 'date', 'late'), say: 'The target was to migrate by the <b>end of FY2025</b> (March 2026). Many systems with hard problems were approved for later deadlines.',
        on: ['tgov-m3-date', 'tgov-m3-late'] }),
      st6({ line: N6.at('money'), say: fm('The national goal: running costs <b>30% below FY2018</b>. In our example, costs rose {0}% in the first year instead, as many cities reported.', UP6),
        on: ['tgov-m3-date', 'tgov-m3-late', 'tgov-m3-cl0', 'tgov-m3-cl1', 'tgov-m3-cl2'].concat(CB6), wait: 4400 }),
      st6({ line: N6.at('h6', 'j1', 'j2', 'j3'), say: 'Standardisation is about the boring core. The value of the shared base comes later: cheaper changes, real competition, and better services on top.',
        on: arch6.concat(['tgov-m3-moral']), w: AW6 })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gov-my-number': {
      facts: [
        ['個人番号 (My Number)', '12-digit number for everyone with a resident record, foreign residents included; used since January 2016'],
        ['法人番号 (Corporate Number)', '13-digit number for companies; unlike My Number it is public'],
        ['Allowed uses', 'Only the areas set by law: social security, tax and disaster response, plus related areas added by later amendments'],
        ['特定個人情報', 'Personal data that includes a My Number; collecting and keeping it has stricter rules'],
        ['Card chip', 'Basic details and two electronic certificates (signature, user authentication); no tax or medical records'],
        ['Health insurance', 'Since December 2024, new paper health insurance cards are no longer issued; the card is used instead']
      ],
      pitfalls: [
        'Using the number as a customer ID or a password in your own system.',
        'Saying “the card stores all my data”: the chip holds certificates, not records.',
        'Storing scanned copies of the card with no retention or deletion rule.'
      ],
      uses: [
        'An employer’s payroll system collecting staff numbers for tax and social insurance.',
        'A city system checking income data from another body without paper certificates.',
        'A service using the card’s login certificate for strong online identity checks.'
      ],
      interview: [
        { q: 'What is the difference between My Number and the My Number Card?', a: 'The number is a 12-digit identifier used to link records in legally allowed areas; the card is an optional photo ID whose chip holds certificates for signing and logging in.' },
        { q: 'If my number leaks, can someone log in as me?', a: 'Not with the number alone; online login needs the card’s certificate and its PIN. The number can be changed if misuse is a risk.' }
      ]
    },
    'gov-once-only': {
      facts: [
        ['Digital Procedure Act (デジタル手続法)', '2019 law that set three principles for public procedures'],
        ['Digital first', 'A procedure should be finished online from start to end'],
        ['Once only', 'Information already submitted should not be asked for again'],
        ['Connected one-stop', 'Related procedures, public or private, handled in one place'],
        ['Moving one-stop service', 'Moving-out notices online via Mynaportal, with one visit to the new municipality'],
        ['誰一人取り残されない', '“Leave no one behind”: a guiding idea of Japan’s digital society']
      ],
      pitfalls: [
        'Putting a paper form online as a PDF and calling it digital.',
        'Reusing data without a legal basis or without telling the resident.',
        'Closing the counter too early and leaving people without help.'
      ],
      uses: [
        'Redesigning a life event (birth, moving, death) as one journey.',
        'Tracking online completion rate and re-typed fields as service KPIs.',
        'Pre-filling forms from the resident register.'
      ],
      interview: [
        { q: 'What does “once only” mean for a system design?', a: 'Data a resident has given once is reused across services through lawful data sharing, so forms come pre-filled and are not asked for again.' },
        { q: 'Why not go digital only?', a: 'Public services must reach everyone; some residents cannot use digital channels, so assisted and paper routes stay.' }
      ]
    },
    'gov-standard-cloud': {
      facts: [
        ['Standardisation law (2021)', 'Requires local governments to use systems that meet national standards for 20 core businesses'],
        ['標準仕様書', 'Standard specification for each business, written by the ministry in charge'],
        ['Common elements', 'Data requirements and connection rules set by the Digital Agency for all 20 businesses'],
        ['ガバメントクラウド', 'Cloud services selected by the Digital Agency for national and local systems; local use is an effort obligation'],
        ['Selected services', 'AWS, Google Cloud, Microsoft Azure and Oracle Cloud; Sakura Internet selected with conditions in FY2023'],
        ['Three-layer separation', 'Local networks split into My Number systems, the LGWAN layer and the internet layer']
      ],
      pitfalls: [
        'Re-adding old customisations on top of the standard, so nothing is gained.',
        'Treating a lift-and-shift to the cloud as the end goal.',
        'Ignoring cloud running cost, so the bill rises after migration.'
      ],
      uses: [
        'A fit-and-gap review of a city’s current work against the standard.',
        'Planning data migration so another vendor can take over later.',
        'Reporting cost before and after migration to the assembly.'
      ],
      interview: [
        { q: 'What problem does standardisation solve?', a: 'Hundreds of municipalities paid separately for the same customisations and law changes; standards and common data make changes cheaper and vendors replaceable.' },
        { q: 'Why might costs rise after moving to the Government Cloud?', a: 'Double running during the move, cloud fees not optimised, and vendors pricing new work; savings need active cost management afterwards.' }
      ]
    }
  });
})();
