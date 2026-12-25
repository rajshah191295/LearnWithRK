/* Digital Health & Telemedicine track: Foundations lessons (level 'core'): who pays (B2C, B2B2C, provider
 * tools), an online consultation step by step, and the map of product types and terms.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not medical or legal advice.
 * CSS: core.css (shared classes tdigitalhea-*, ids tdigitalhea-c-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var C = 'tdigitalhea-', P = C + 'c-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Saved {0} minutes', 95): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(Math.abs(n)); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + C + 'li">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('digital-health ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), C + 'on'); else a.rm($(k), C + 'on'); }); };
  var node = function (k, x, y, w, h, t, s, tn) {
    return I($(k), x, y, '<b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: C + 'node ' + tn + ' hidden' });
  };
  var bar = function (k, x, y, w, h, t, tn, mid) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: C + 'bar ' + tn + (mid ? ' ' + C + 'mid' : '') + ' hidden' }); };
  var lab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: C + 'blab hidden' }); };
  var tag = function (k, x, y, w, t, tn) { return I($(k), x, y, t, { w: w, cls: C + 'tag ' + tn + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: C + 'cap hidden' }); };
  var card = function (k, x, y, w, html, tn) { return I($(k), x, y, html, { w: w, cls: 'card ' + tn + ' ' + C + 'card hidden' }); };
  var side = function () { return I($('side'), 470, 30, '', { w: 310, cls: 'card gray ' + C + 'side hidden' }); };
  var moral = function (t) { return I($('moral'), 20, 396, '<span>' + t + '</span>', { w: 760, cls: 'moral ' + C + 'moral hidden' }); };
  var say = function (a, title, items) { a.text($('side'), hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. Who pays: three business models ======================= */
  var mdCode = [
    '# Three ways to get paid',
    '- B2C: the user pays (subscription or per visit)',
    '- B2B2C: an employer or insurer pays for its members',
    '- Provider tools: clinics pay for software',
    '',
    '# B2C: Hoshi Sleep app (fictional)',
    '- ¥980 a month; users stay 5 months on average',
    '- Lifetime value (LTV) = ¥980 × 5 = ¥4,900',
    '- Ads cost ¥6,000 per paying user (CAC)',
    '- LTV below CAC: each new user loses money',
    '',
    '# B2B2C: Hoshi for employers',
    '- ¥300 per employee a month, 2,000 employees',
    '- ¥600,000 a month, used or not',
    '- Only 30% enrol → ¥1,000 per enrolled member',
    '',
    '# Provider tools',
    '- A clinic pays ¥40,000 a month for online-visit software',
    '- It still bills insurance for each visit it gives',
    '',
    '# The value chain',
    'Acquire → Onboard → Engage → Deliver care → Measure → Get paid',
    '',
    '# Takeaway',
    'The user, the payer and the buyer are often three different people'
  ];
  var mdAt = finder('dh-models', mdCode);
  var MD_PRICE = 980, MD_MONTHS = 5, MD_LTV = MD_PRICE * MD_MONTHS, MD_CAC = 6000, MD_GAP = MD_LTV - MD_CAC;
  var MD_PEPM = 300, MD_EMP = 2000, MD_CONTRACT = MD_PEPM * MD_EMP, MD_ENROL = 30, MD_ENROLLED = MD_EMP * MD_ENROL / 100;
  var MD_PER_ENROLLED = MD_CONTRACT / MD_ENROLLED, MD_SQ = 20, MD_PER_SQ = MD_EMP / MD_SQ, MD_SQ_ON = MD_ENROLLED / MD_PER_SQ;
  var MD_CLINIC = 40000;
  if (MD_LTV !== 4900 || MD_GAP !== -1100 || MD_CONTRACT !== 600000 || MD_ENROLLED !== 600 || MD_PER_ENROLLED !== 1000 ||
    MD_PER_SQ !== 100 || MD_SQ_ON !== 6) throw new Error('dh-models: data drifted');
  /* rows: [model, payer, payer note, product, product note, user, user note, tone] */
  var MD_ROWS = [
    ['B2C · the user pays', 'User', 'subscription', 'App', 'sleep coaching', 'User', 'the same person', 'blue'],
    ['B2B2C · someone pays for members', 'Employer / insurer', 'per member', 'App', 'a free benefit', 'Employees', 'use it free', 'green'],
    ['Provider tools · clinics pay', 'Clinic', 'monthly fee', 'Software', 'online visits', 'Doctors & patients', 'use it in care', 'purple']
  ];
  var MD_CHAIN = [['Acquire', 'ads, employer, doctor', 'blue'], ['Onboard', 'sign-up, consent', 'blue'], ['Engage', 'reminders, content', 'green'],
    ['Deliver care', 'visit, coaching, alert', 'green'], ['Measure', 'use and outcomes', 'amber'], ['Get paid', 'fee, contract, claim', 'purple']];
  /* snake layout: 0 1 2 on the top row, 3 4 5 right-to-left on the bottom row */
  var MD_CX = [0, 1, 2, 2, 1, 0], MD_CY = [0, 0, 0, 1, 1, 1];
  var mdX = function (k) { return 20 + MD_CX[k] * 150; }, mdY = function (k) { return 90 + MD_CY[k] * 130; };
  var MD_ROW_IDS = []; MD_ROWS.forEach(function (r, i) { MD_ROW_IDS.push('rc' + i, 'pa' + i, 'pr' + i, 'us' + i); });
  var mdRow = function (i) { return ['rc' + i, 'pa' + i, 'pr' + i, 'us' + i]; };
  var MD_ALL = MD_ROW_IDS.concat(keys('mo', MD_MONTHS), ['bh', 'l1', 'l2', 'cac', 'gap', 'gh', 'g1', 'g2', 'prov'],
    keys('sq', MD_SQ), keys('ch', 6), ['who0', 'who1', 'who2', 'side', 'moral']);
  var MD_W = [];
  MD_ROWS.forEach(function (r, i) { MD_W.push('wa' + i, 'wb' + i); });
  var MD_CW = keys('cw', 5);
  var mdRows = function (a, hi) {
    var on = []; range(3).forEach(function (i) { on = on.concat(mdRow(i)); });
    range(3).forEach(function (i) { mdRow(i).forEach(function (k) { if (hi >= 0 && i !== hi) a.add($(k), C + 'dim'); else a.rm($(k), C + 'dim'); }); });
    return on;
  };
  var mdSq = function (a, on) { range(MD_SQ).forEach(function (k) { tone(a, 'sq' + k, on && k < MD_SQ_ON ? 'green' : 'gray'); if (on && k >= MD_SQ_ON) a.add($('sq' + k), C + 'dim'); else a.rm($('sq' + k), C + 'dim'); }); };
  S.push({
    level: 'core', id: 'dh-models', title: 'Who Pays for Digital Health: Three Business Models', pillar: 'Business', file: 'models.md',
    tag: 'Digital health earns money in <b>three main ways</b>, and the person who uses the product is often not the one who pays.',
    code: mdCode.join('\n'),
    html: svg(MD_ROWS.map(function (r, i) {
        var y = 86 + i * 100;
        return wire($('wa' + i), 'M 140 ' + y + ' L 168 ' + y, {}) + wire($('wb' + i), 'M 282 ' + y + ' L 308 ' + y, {});
      }).join('') +
      range(5).map(function (k) {
        var x1 = mdX(k), y1 = mdY(k), x2 = mdX(k + 1), y2 = mdY(k + 1), p;
        if (MD_CY[k] !== MD_CY[k + 1]) p = 'M ' + (x1 + 65) + ' ' + (y1 + 60) + ' L ' + (x2 + 65) + ' ' + (y2 - 4);
        else if (x2 > x1) p = 'M ' + (x1 + 132) + ' ' + (y1 + 30) + ' L ' + (x2 - 4) + ' ' + (y2 + 30);
        else p = 'M ' + x1 + ' ' + (y1 + 30) + ' L ' + (x2 + 134) + ' ' + (y2 + 30);
        return wire($('cw' + k), p, {});
      }).join('')) +
      MD_ROWS.map(function (r, i) {
        var y = 56 + i * 100;
        return cap('rc' + i, 20, y - 24, 420, r[0]) +
          node('pa' + i, 20, y, 120, 60, r[1], r[2], r[7]) +
          node('pr' + i, 170, y, 110, 60, r[3], r[4], 'gray') +
          node('us' + i, 310, y, 130, 60, r[5], r[6], r[7]);
      }).join('') +
      cap('bh', 20, 50, 420, 'Hoshi Sleep · one paying user (fictional)') +
      lab('l1', 20, 90, 110, 36, 'Lifetime value') +
      range(MD_MONTHS).map(function (k) { return bar('mo' + k, 140 + k * 49, 90, 47, 36, yen(MD_PRICE), 'green', true); }).join('') +
      lab('l2', 20, 140, 110, 36, 'Cost to acquire') +
      bar('cac', 140, 140, Math.round(MD_CAC * 0.05), 36, yen(MD_CAC), 'red') +
      tag('gap', 20, 200, 420, f('LTV {0} − CAC {1} = {2} per paying user', yen(MD_LTV), yen(MD_CAC), yen(MD_GAP)), 'red') +
      cap('gh', 20, 50, 420, f('Employer contract · {0} employees (one square = {1})', num(MD_EMP), MD_PER_SQ)) +
      range(MD_SQ).map(function (k) { return I($('sq' + k), 20 + (k % 10) * 42, 90 + Math.floor(k / 10) * 42, '', { w: 36, h: 36, cls: C + 'sq gray hidden' }); }).join('') +
      tag('g1', 20, 190, 420, f('{0} × {1} employees = {2} a month', yen(MD_PEPM), num(MD_EMP), yen(MD_CONTRACT)), 'green') +
      tag('g2', 20, 236, 420, f('{0} enrol ({1}%) → {2} per enrolled member a month', num(MD_ENROLLED), MD_ENROL, yen(MD_PER_ENROLLED)), 'amber') +
      card('prov', 20, 50, 420, hd('Provider tools · Midori Clinic (fictional)') +
        li(f('Pays <b>{0} a month</b> for online-visit software.', yen(MD_CLINIC))) +
        li('Gains: fewer no-shows, evening follow-ups from home.') +
        li('Still <b>bills insurance</b> for each visit; the software is a cost.') +
        li('So the clinic buys if it adds visits or saves staff time.'), 'purple') +
      MD_CHAIN.map(function (c, k) { return node('ch' + k, mdX(k), mdY(k), 130, 60, (k + 1) + ' · ' + c[0], c[1], c[2]); }).join('') +
      node('who0', 20, 120, 130, 80, 'User', 'uses it every day', 'blue') +
      node('who1', 165, 120, 130, 80, 'Payer', 'the money comes from here', 'purple') +
      node('who2', 310, 120, 130, 80, 'Buyer', 'signs the contract', 'amber') +
      side() + moral('User, payer and buyer: know all three before you build'),
    steps: [
      { line: mdAt('# Three ways to get paid', '- B2C: the user pays (subscription or per visit)', '- B2B2C: an employer or insurer pays for its members', '- Provider tools: clinics pay for software'), say: 'Digital health has <b>three main business models</b>. Follow the money in each row: who pays, for what, and who uses it.', run: function (a) {
        say(a, 'Three models', ['<b>B2C</b>: sell to consumers directly.', '<b>B2B2C</b>: sell to a company, which offers it to people.', '<b>Provider tools</b>: sell software to clinics and hospitals.']);
        paint(a, MD_ALL, mdRows(a, -1).concat(['side'])); wires(a, MD_W.concat(MD_CW), MD_W);
      }, wait: 3800 },
      { line: mdAt('# B2C: Hoshi Sleep app (fictional)', '- ¥980 a month; users stay 5 months on average'), say: f('In <b>B2C</b> the user pays. Hoshi Sleep charges {0} a month, and users stay about {1} months.', yen(MD_PRICE), MD_MONTHS), run: function (a) {
        say(a, 'B2C', ['Simple: one person uses and pays.', 'Hard part: people <b>cancel</b> when the novelty wears off.', 'Most health apps earn too little this way to fund real care.']);
        paint(a, MD_ALL, mdRows(a, 0).concat(['side'])); wires(a, MD_W.concat(MD_CW), ['wa0', 'wb0']);
        a.send($('us0'), $('pr0'), yen(MD_PRICE));
      }, wait: 3600 },
      { line: mdAt('- Lifetime value (LTV) = ¥980 × 5 = ¥4,900', '- Ads cost ¥6,000 per paying user (CAC)', '- LTV below CAC: each new user loses money'), say: f('Each paying user brings <b>{0}</b> in total but costs <b>{1}</b> in ads. Every new user loses {2}.', yen(MD_LTV), yen(MD_CAC), yen(-MD_GAP)), run: function (a) {
        say(a, 'Unit economics', ['<b>LTV</b> (lifetime value): what one user pays over their whole stay.', '<b>CAC</b> (customer acquisition cost): what it costs to win one paying user.', 'A healthy business needs LTV well above CAC, often 3× or more.']);
        paint(a, MD_ALL, keys('mo', MD_MONTHS).concat(['bh', 'l1', 'l2', 'cac', 'gap', 'side'])); wires(a, MD_W.concat(MD_CW), []);
        a.flash($('gap'));
      }, wait: 4200 },
      { line: mdAt('# B2B2C: Hoshi for employers', '- ¥300 per employee a month, 2,000 employees', '- ¥600,000 a month, used or not'), say: f('So Hoshi sells to <b>employers</b>: {0} per employee a month for {1} staff = <b>{2}</b> a month.', yen(MD_PEPM), num(MD_EMP), yen(MD_CONTRACT)), run: function (a) {
        say(a, 'B2B2C', ['The employer (or a health insurer) pays; employees use it free.', 'One sale brings thousands of users, so CAC per user falls.', 'Price is often <b>per employee per month</b> (PEPM).']);
        mdSq(a, false);
        paint(a, MD_ALL, keys('sq', MD_SQ).concat(['gh', 'g1', 'side'])); wires(a, MD_W.concat(MD_CW), []);
      }, wait: 4000 },
      { line: mdAt('- Only 30% enrol → ¥1,000 per enrolled member'), say: f('But only <b>{0}%</b> of employees sign up. The buyer now pays {1} per person who actually uses it.', MD_ENROL, yen(MD_PER_ENROLLED)), run: function (a) {
        say(a, 'The buyer’s question', ['How many people <b>enrol</b>, and how many keep going?', 'Does it lower <b>medical costs</b> or <b>sick days</b>?', 'Without answers, the contract is not renewed next year.']);
        mdSq(a, true);
        paint(a, MD_ALL, keys('sq', MD_SQ).concat(['gh', 'g1', 'g2', 'side'])); wires(a, MD_W.concat(MD_CW), []);
        a.flash($('g2'));
      }, wait: 4000 },
      { line: mdAt('# Provider tools', '- A clinic pays ¥40,000 a month for online-visit software', '- It still bills insurance for each visit it gives'), say: '<b>Provider tools</b> sell software to clinics. The clinic is paid for the care; the software must earn back its fee.', run: function (a) {
        say(a, 'Provider tools', ['Video visits, booking, records, remote monitoring dashboards.', 'Sold as <b>SaaS</b>: a monthly fee per clinic or per doctor.', 'The selling point is time and revenue for the clinic, not health claims.']);
        paint(a, MD_ALL, ['prov', 'side']); wires(a, MD_W.concat(MD_CW), []);
      }, wait: 3800 },
      { line: mdAt('# The value chain', 'Acquire → Onboard → Engage → Deliver care → Measure → Get paid'), say: 'Every model runs the same <b>value chain</b>: win users, keep them engaged, deliver care, measure it, and get paid.', run: function (a) {
        say(a, 'Where models differ', ['<b>Acquire</b>: ads (B2C), a contract (B2B2C), a sales team (provider).', '<b>Measure</b>: payers want outcomes, not only usage.', '<b>Get paid</b>: subscription, contract or an insurance claim.']);
        paint(a, MD_ALL, keys('ch', 6).concat(['side'])); wires(a, MD_W.concat(MD_CW), MD_CW);
        range(5).forEach(function (k) { a.later(k * 320, function () { a.send($('ch' + k), $('ch' + (k + 1)), '▪'); }); });
      }, wait: 4200 },
      { line: mdAt('# Takeaway', 'The user, the payer and the buyer are often three different people'), say: 'The key idea: <b>user, payer and buyer</b> can be three different people, and each wants something different.', run: function (a) {
        say(a, 'Three people, three needs', ['<b>User</b>: easy and helpful today.', '<b>Payer</b>: lower costs, proven results.', '<b>Buyer</b> (HR, insurer, clinic owner): easy to roll out, low risk.']);
        paint(a, MD_ALL, ['who0', 'who1', 'who2', 'side', 'moral']); wires(a, MD_W.concat(MD_CW), []);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. An online consultation, step by step ======================= */
  var vsCode = [
    '# An online visit at Midori Clinic (fictional)',
    '- Book a slot in the app',
    '- Check identity and insurance',
    '- Fill in an intake questionnaire',
    '- Video consult with the doctor',
    '- Prescription sent electronically to a pharmacy',
    '- Pharmacist explains the medicine by video',
    '- Medicine delivered home, paid by card',
    '',
    '# Where time goes (one follow-up visit)',
    '- In person: 120 minutes with travel and waiting',
    '- Online: 25 minutes, no travel',
    '',
    '# Synchronous and asynchronous',
    '- Synchronous: live video, now',
    '- Asynchronous: messages and photos, answered later',
    '',
    '# Not everything fits online',
    '- No touch, no tests: the doctor may say "please come in"',
    '- Switching to an in-person visit is part of the flow',
    '',
    '# Takeaway',
    'An online visit is a chain; the weakest step sets the experience'
  ];
  var vsAt = finder('dh-visit', vsCode);
  /* chain: [title, note, tone] */
  var VS_STEPS = [['Book a slot', 'in the app', 'blue'], ['Check ID & insurance', 'card or code', 'blue'], ['Intake questions', 'symptoms, medicines', 'blue'],
    ['Video consult', 'doctor and patient', 'green'], ['e-Prescription', 'sent to a pharmacy', 'purple'], ['Pharmacist by video', 'explains the medicine', 'purple'],
    ['Delivery & payment', 'card, home delivery', 'amber']];
  var VS_ACT = [['Patient', 'at home', 'blue'], ['Clinic', 'doctor + staff', 'green'], ['Pharmacy', 'pharmacist', 'purple'], ['Courier', 'delivery', 'amber']];
  /* minutes: [label, in person, online, tone] */
  var VS_T = [['travel', 40, 0, 'gray'], ['waiting', 50, 10, 'red'], ['consult', 10, 8, 'green'], ['pharmacy', 20, 7, 'purple']];
  var VS_IN = sum(VS_T.map(function (t) { return t[1]; })), VS_ON = sum(VS_T.map(function (t) { return t[2]; })), VS_SAVED = VS_IN - VS_ON;
  if (VS_IN !== 120 || VS_ON !== 25 || VS_SAVED !== 95 || VS_STEPS.length !== 7) throw new Error('dh-visit: data drifted');
  var VS_PX = 400 / VS_IN;
  var vsSeg = function (col) {
    var x = 20, out = [];
    VS_T.forEach(function (t) { var w = Math.round(t[col] * VS_PX); out.push([x, w]); x += w; });
    return out;
  };
  var VS_SIN = vsSeg(1), VS_SON = vsSeg(2);
  var VS_SEGS = keys('si', 4).concat(keys('so', 3));
  var VS_ALL = keys('st', 7).concat(keys('ac', 4), VS_SEGS, keys('lg', 4), ['ci', 'co', 'tsave', 'sync', 'async', 'vc', 'ok', 'in', 'side', 'moral']);
  var VS_W = ['wok', 'win'];
  var vsChain = function (a, upto, hi) {
    mark(a, keys('st', 7), hi.map(function (k) { return 'st' + k; }));
    return range(upto + 1).map(function (k) { return 'st' + k; }).concat(keys('ac', 4), ['side']);
  };
  S.push({
    level: 'core', id: 'dh-visit', title: 'An Online Consultation, Step by Step', pillar: 'Flow', file: 'visit.md',
    tag: 'An online visit is a <b>chain of seven steps</b>, from booking to medicine at the door; each one can break it.',
    code: vsCode.join('\n'),
    html: svg(wire($('wok'), 'M 200 112 L 120 196', {}) + wire($('win'), 'M 260 112 L 340 196', {})) +
      VS_STEPS.map(function (s, k) { return node('st' + k, 20, 34 + k * 48, 250, 42, (k + 1) + ' · ' + s[0], s[1], s[2]); }).join('') +
      VS_ACT.map(function (s, k) { return node('ac' + k, 300, 40 + k * 86, 140, 56, s[0], s[1], s[2]); }).join('') +
      cap('ci', 20, 56, 420, f('In person · {0} minutes', VS_IN)) +
      cap('co', 20, 150, 420, f('Online · {0} minutes', VS_ON)) +
      VS_T.map(function (t, k) { return bar('si' + k, VS_SIN[k][0], 80, VS_SIN[k][1], 40, t[1], t[3], true); }).join('') +
      VS_T.slice(1).map(function (t, k) { return bar('so' + k, VS_SON[k + 1][0], 174, VS_SON[k + 1][1], 40, t[2], t[3], true); }).join('') +
      VS_T.map(function (t, k) { return tag('lg' + k, 20 + k * 106, 236, 100, t[0], t[3]); }).join('') +
      tag('tsave', 20, 290, 420, f('Saved: {0} minutes per visit, and no travel while unwell', VS_SAVED), 'green') +
      card('sync', 20, 40, 420, hd('Synchronous · live') + li('Video (or phone where allowed) at a booked time.') + li('Best for a real consultation: the doctor sees and asks.'), 'green') +
      card('async', 20, 200, 420, hd('Asynchronous · store and forward') + li('Messages, photos, questionnaires; answered within hours.') + li('Good for skin photos, follow-up questions, refills.'), 'blue') +
      node('vc', 140, 60, 180, 52, 'Video consult', 'the doctor decides', 'green') +
      node('ok', 20, 200, 200, 60, 'Treat online', 'advice, e-prescription', 'green') +
      node('in', 240, 200, 200, 60, 'Please come in', 'exam, tests, or urgent', 'amber') +
      side() + moral('Design every step, including the switch to an in-person visit'),
    steps: [
      { line: vsAt('# An online visit at Midori Clinic (fictional)', '- Book a slot in the app'), say: 'A patient of Midori Clinic needs a follow-up. Step one: <b>book a slot</b> in the app, like any online booking.', run: function (a) {
        say(a, 'Four actors', ['<b>Patient</b> at home.', '<b>Clinic</b>: doctor and front-desk staff.', '<b>Pharmacy</b> and a <b>courier</b> for the medicine.']);
        paint(a, VS_ALL, vsChain(a, 0, [0])); wires(a, VS_W, []);
        a.send($('ac0'), $('ac1'), 'booking');
      }, wait: 3600 },
      { line: vsAt('- Check identity and insurance'), say: 'Next the clinic <b>checks identity and insurance</b>. Online, nobody can look at a card on the desk.', run: function (a) {
        say(a, 'Identity online', ['Photo ID or a digital ID card shown on camera, or a verified login.', 'Insurance must be valid, or the clinic cannot claim the visit.', 'Getting this wrong is a safety risk too: the wrong record.']);
        paint(a, VS_ALL, vsChain(a, 1, [1])); wires(a, VS_W, []);
        a.send($('ac0'), $('ac1'), 'ID');
      }, wait: 3800 },
      { line: vsAt('- Fill in an intake questionnaire'), say: 'The patient fills in an <b>intake questionnaire</b>: symptoms, current medicines, allergies, home readings.', run: function (a) {
        say(a, 'Why intake matters', ['The doctor reads it before the call, so the call is short and focused.', 'Red-flag answers (e.g. chest pain) can stop the online path early.']);
        paint(a, VS_ALL, vsChain(a, 2, [2])); wires(a, VS_W, []);
        a.send($('ac0'), $('ac1'), 'answers');
      }, wait: 3600 },
      { line: vsAt('- Video consult with the doctor'), say: f('The <b>video consult</b> itself is short: {0} minutes. The doctor looks, asks and decides.', VS_T[2][2]), run: function (a) {
        say(a, 'The consult', ['Video lets the doctor see colour, breathing, movement.', 'The doctor writes the record as in any visit.', 'A poor connection is a clinical problem, not only an IT one.']);
        paint(a, VS_ALL, vsChain(a, 3, [3])); wires(a, VS_W, []);
        a.send($('ac1'), $('ac0'), 'video');
      }, wait: 3600 },
      { line: vsAt('- Prescription sent electronically to a pharmacy', '- Pharmacist explains the medicine by video'), say: 'The <b>prescription goes electronically</b> to a pharmacy, and the pharmacist explains the medicine by video.', run: function (a) {
        say(a, 'Medicine without a trip', ['No paper slip to carry: the pharmacy receives the prescription.', 'The pharmacist still checks it and explains doses and side effects.']);
        paint(a, VS_ALL, vsChain(a, 5, [4, 5])); wires(a, VS_W, []);
        a.send($('ac1'), $('ac2'), 'Rx');
        a.later(800, function () { a.send($('ac2'), $('ac0'), 'video'); });
      }, wait: 4000 },
      { line: vsAt('- Medicine delivered home, paid by card'), say: 'Finally the medicine is <b>delivered home</b>, and the patient pays the copay by card.', run: function (a) {
        say(a, 'Closing the loop', ['Payment: the clinic and pharmacy each charge the patient’s share.', 'Delivery: same day or next day; some medicines need cold storage.', 'The clinic then claims the rest from insurance.']);
        paint(a, VS_ALL, vsChain(a, 6, [6])); wires(a, VS_W, []);
        a.send($('ac3'), $('ac0'), 'medicine');
      }, wait: 3800 },
      { line: vsAt('# Where time goes (one follow-up visit)', '- In person: 120 minutes with travel and waiting', '- Online: 25 minutes, no travel'), say: f('For the patient, an in-person follow-up took <b>{0} minutes</b>; online it takes <b>{1}</b>. Most of the saving is travel and waiting.', VS_IN, VS_ON), run: function (a) {
        say(a, 'Why patients like it', [f('Saved: <b>{0} minutes</b> per visit.', VS_SAVED), 'No travel while ill; no waiting room full of coughs.', 'For the doctor, the consult time is almost the same.']);
        paint(a, VS_ALL, VS_SEGS.concat(keys('lg', 4), ['ci', 'co', 'tsave', 'side'])); wires(a, VS_W, []);
      }, wait: 4200 },
      { line: vsAt('# Synchronous and asynchronous', '- Synchronous: live video, now', '- Asynchronous: messages and photos, answered later'), say: 'Telemedicine can be <b>synchronous</b> (live) or <b>asynchronous</b> (send now, answer later). Many services mix both.', run: function (a) {
        say(a, 'Which one when?', ['Live: a new problem, a consultation that needs questions.', 'Async: a photo of a rash, a refill, a check-in message.', 'Rules differ by country on what counts as a consultation.']);
        paint(a, VS_ALL, ['sync', 'async', 'side']); wires(a, VS_W, []);
      }, wait: 4000 },
      { line: vsAt('# Not everything fits online', '- No touch, no tests: the doctor may say "please come in"', '- Switching to an in-person visit is part of the flow', '# Takeaway', 'An online visit is a chain; the weakest step sets the experience'), say: 'A good service plans the exit: when the doctor needs to <b>examine or test</b>, the patient is booked in person quickly.', run: function (a) {
        say(a, 'Reasons to come in', ['An exam or a test is needed.', 'Red-flag symptoms: urgent care, not a video call.', 'The video or the ID check failed.']);
        paint(a, VS_ALL, ['vc', 'ok', 'in', 'side', 'moral']); wires(a, VS_W, VS_W);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. The digital health map ======================= */
  var mpCode = [
    '# Telehealth and telemedicine',
    '- Telemedicine: a clinician diagnoses or treats at a distance',
    '- Telehealth: wider, also education, monitoring and admin',
    '',
    '# Two questions place any product',
    '- Who uses it: a consumer or a clinician?',
    '- What does it claim: wellness or medical?',
    '',
    '# Six product types',
    '- Wellness app: steps, sleep, diet, no medical claim',
    '- PHR: a personal health record the patient controls',
    '- Online consultation: care by video or message',
    '- Remote patient monitoring (RPM)',
    '- Clinical software: records, scheduling, dashboards',
    '- Digital therapeutics (DTx): software that treats, with evidence',
    '',
    '# The line that matters',
    '- A medical claim can make software a regulated medical device',
    '- The same sensor can be wellness or medical, by its claim',
    '',
    '# Takeaway',
    'Place a product by who uses it and what it claims'
  ];
  var mpAt = finder('dh-landscape', mpCode);
  /* products: [key, label, x, y, tone] on a map from x 30..450, y 40..360; the line is y = 200 */
  var MP_P = [['pwl', 'Wellness app', 45, 290, 'blue'], ['pphr', 'PHR', 45, 230, 'blue'], ['ponl', 'Online consultation', 165, 150, 'green'],
    ['prpm', 'Remote monitoring', 300, 80, 'red'], ['pcs', 'Clinical software', 300, 290, 'gray'], ['pdtx', 'Digital therapeutics', 45, 80, 'purple']];
  var MP_LINE = 200;
  MP_P.forEach(function (p) { if (p[2] < 30 || p[2] + 120 > 450 || p[3] < 40 || p[3] + 44 > 360) throw new Error('dh-landscape: product off the map'); });
  var mpAbove = MP_P.filter(function (p) { return p[3] + 44 <= MP_LINE; }).length;
  if (mpAbove !== 3) throw new Error('dh-landscape: data drifted');
  var MP_KEYS = MP_P.map(function (p) { return p[0]; });
  var MP_FRAME = ['frame', 'axt', 'axb', 'axl', 'axr'];
  var MP_ALL = MP_KEYS.concat(MP_FRAME, ['big', 'small', 'watch', 'wtag', 'side', 'moral']);
  var MP_W = ['wv', 'wh'];
  var mpWatch = function (a, med) {
    a.move($('watch'), 165, med ? 46 : 232);
    tone(a, 'watch', med ? 'red' : 'amber');
    a.text($('watch'), '<b>Heart-rate watch</b><small>' + (med ? 'claim: finds an irregular rhythm' : 'claim: shows your pulse') + '</small>');
  };
  S.push({
    level: 'core', id: 'dh-landscape', title: 'The Digital Health Map and Its Terms', pillar: 'Terms', file: 'map.md',
    tag: 'Two questions place any product on the map: <b>who uses it</b>, and <b>what it claims</b> to do for health.',
    code: mpCode.join('\n'),
    html: svg(wire($('wv'), 'M 240 44 L 240 356', { marker: 'none', cls: 'dashed' }) + wire($('wh'), 'M 34 ' + MP_LINE + ' L 446 ' + MP_LINE, { marker: 'none', cls: 'dashed' })) +
      I($('big'), 40, 34, '<b>Telehealth</b><small>education, monitoring, admin, and…</small>', { w: 380, h: 340, cls: C + 'ring blue hidden' }) +
      I($('small'), 120, 150, '<b>Telemedicine</b><small>diagnosis and treatment at a distance</small>', { w: 220, h: 170, cls: C + 'ring green hidden' }) +
      I($('frame'), 30, 40, '', { w: 420, h: 320, cls: C + 'frame hidden' }) +
      I($('axt'), 300, 50, 'MEDICAL CLAIM ↑', { w: 140, cls: C + 'axis hidden' }) +
      I($('axb'), 250, 338, 'WELLNESS ↓', { w: 190, cls: C + 'axis hidden' }) +
      I($('axl'), 30, 366, '← used by consumers', { w: 200, cls: C + 'axis hidden' }) +
      I($('axr'), 250, 366, 'used by clinicians →', { w: 200, cls: C + 'axis hidden' }) +
      MP_P.map(function (p) { return node(p[0], p[2], p[3], 120, 44, p[1], '', p[4]); }).join('') +
      I($('watch'), 165, 232, '<b>Heart-rate watch</b><small>claim: shows your pulse</small>', { w: 120, cls: C + 'node amber hidden' }) +
      tag('wtag', 300, 212, 140, 'Above the line: rules for medical devices', 'red') +
      side() + moral('Who uses it, and what it claims: that decides the rules'),
    steps: [
      { line: mpAt('# Telehealth and telemedicine', '- Telemedicine: a clinician diagnoses or treats at a distance', '- Telehealth: wider, also education, monitoring and admin'), say: '<b>Telemedicine</b> is care at a distance: a clinician diagnoses or treats. <b>Telehealth</b> is the wider family around it.', run: function (a) {
        say(a, 'Two words, often mixed up', ['<b>Telemedicine</b> (遠隔医療 in the narrow sense): a doctor treats remotely.', '<b>Telehealth</b>: also health education, monitoring, admin.', '<b>Digital health</b>: the whole field, including apps and data.']);
        paint(a, MP_ALL, ['big', 'small', 'side']); wires(a, MP_W, []);
      }, wait: 4000 },
      { line: mpAt('# Two questions place any product', '- Who uses it: a consumer or a clinician?', '- What does it claim: wellness or medical?'), say: 'To place a product, ask two questions: <b>who uses it</b>, and <b>what does it claim</b>?', run: function (a) {
        say(a, 'The map', ['Left to right: from consumers to clinicians.', 'Bottom to top: from wellness to a medical claim.', 'The claim is what the maker says the product does: on the box, the store page, the ads.']);
        paint(a, MP_ALL, MP_FRAME.concat(['side'])); wires(a, MP_W, MP_W);
      }, wait: 4000 },
      { line: mpAt('# Six product types', '- Wellness app: steps, sleep, diet, no medical claim', '- PHR: a personal health record the patient controls'), say: 'Bottom left: <b>wellness apps</b> and <b>PHRs</b>. Consumers use them, and they make no claim to treat a disease.', run: function (a) {
        say(a, 'Consumer side', ['<b>Wellness app</b>: steps, sleep, meals, meditation.', '<b>PHR</b> (personal health record): the patient’s own copy of check-ups, medicines, readings.', 'Usually not regulated as medical devices, but privacy rules still apply.']);
        paint(a, MP_ALL, MP_FRAME.concat(['pwl', 'pphr', 'side'])); wires(a, MP_W, MP_W);
      }, wait: 4000 },
      { line: mpAt('- Online consultation: care by video or message'), say: '<b>Online consultation</b> sits in the middle: the patient and the doctor both use it, and it delivers real medical care.', run: function (a) {
        say(a, 'Online consultation', ['The platform is a tool; the <b>doctor</b> practises medicine through it.', 'So the rules are mostly rules for medical practice, not for devices.']);
        paint(a, MP_ALL, MP_FRAME.concat(['pwl', 'pphr', 'ponl', 'side'])); wires(a, MP_W, MP_W);
        a.flash($('ponl'));
      }, wait: 3800 },
      { line: mpAt('- Remote patient monitoring (RPM)', '- Clinical software: records, scheduling, dashboards'), say: 'Right side: tools for clinicians. <b>Remote monitoring</b> makes medical measurements; <b>clinical software</b> runs the work.', run: function (a) {
        say(a, 'Clinician side', ['<b>RPM</b>: home blood pressure, weight, oxygen, rhythm, reviewed by a care team.', '<b>Clinical software</b>: records, booking, dashboards; usually no medical claim.']);
        paint(a, MP_ALL, MP_FRAME.concat(['pwl', 'pphr', 'ponl', 'prpm', 'pcs', 'side'])); wires(a, MP_W, MP_W);
      }, wait: 3800 },
      { line: mpAt('- Digital therapeutics (DTx): software that treats, with evidence'), say: 'Top left: <b>digital therapeutics</b>. The patient uses it, but it claims to <b>treat a disease</b>, so it needs evidence and approval.', run: function (a) {
        say(a, 'Digital therapeutics (DTx)', ['Software that treats: e.g. a programme for insomnia or for quitting smoking.', 'Tested in clinical trials, approved like a medical device.', 'Often prescribed by a doctor; in some countries paid by insurance.']);
        paint(a, MP_ALL, MP_FRAME.concat(MP_KEYS, ['side'])); wires(a, MP_W, MP_W);
        a.flash($('pdtx'));
      }, wait: 4000 },
      { line: mpAt('# The line that matters', '- A medical claim can make software a regulated medical device'), say: 'The middle line is the one that matters: above it, a <b>medical claim</b> can make the software a <b>regulated medical device</b>.', run: function (a) {
        say(a, 'Software as a medical device', ['If it is meant to diagnose, treat or prevent a disease, regulators may treat it as a device.', 'Then it needs quality systems, evidence and often approval.', 'Details differ by country; the medical-devices track goes deeper.']);
        mpWatch(a, false);
        paint(a, MP_ALL, MP_FRAME.concat(MP_KEYS, ['wtag', 'side'])); wires(a, MP_W, MP_W);
        a.flash($('wtag'));
      }, wait: 4200 },
      { line: mpAt('- The same sensor can be wellness or medical, by its claim'), say: 'The same sensor can sit on either side. A watch that <b>shows your pulse</b> is wellness…', run: function (a) {
        say(a, 'Same hardware…', ['A pulse sensor, a step counter, a sleep score.', 'Claim: “know your body better”.', 'Wellness: no approval needed for that claim.']);
        mpWatch(a, false);
        paint(a, MP_ALL, MP_FRAME.concat(MP_KEYS, ['watch', 'wtag', 'side'])); wires(a, MP_W, MP_W);
      }, wait: 3600 },
      { line: mpAt('# Takeaway', 'Place a product by who uses it and what it claims'), say: '…but if it claims to <b>detect atrial fibrillation</b>, it moves above the line and becomes a medical device feature.', run: function (a) {
        say(a, '…different claim', ['Claim: “detects an irregular heart rhythm”.', 'Now it needs clinical validation and regulatory clearance.', 'Product, marketing and legal must agree on every claim.']);
        mpWatch(a, true);
        paint(a, MP_ALL, MP_FRAME.concat(MP_KEYS, ['watch', 'wtag', 'side', 'moral'])); wires(a, MP_W, MP_W);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dh-models': {
      facts: [['B2C', 'Business to consumer: the user pays, by subscription or per visit'],
        ['B2B2C', 'Business to business to consumer: an employer or insurer pays, its members use'],
        ['PEPM / PMPM', 'Per employee (member) per month: the usual price unit in B2B2C contracts'],
        ['LTV and CAC', 'Lifetime value of a customer vs the cost to acquire one; LTV should be well above CAC'],
        ['SaaS', 'Software as a service: a monthly fee per clinic or per user']],
      pitfalls: ['Building a B2C app for a condition that needs a doctor, then finding users will not pay for long.',
        'Signing a PEPM contract and celebrating revenue while enrolment stays at 10%: the contract will not renew.',
        'Confusing the buyer (HR, insurer) with the user: an app that pleases HR but bores users fails both.'],
      uses: ['Choosing a go-to-market model before writing the product roadmap.',
        'Explaining to investors or a client why unit economics depend on who pays.'],
      interview: [{ q: 'Why do many consumer health apps move to B2B2C?', a: 'Consumers rarely pay long enough to cover acquisition costs, and health needs a long time to show results. Employers and insurers have a reason to pay (lower costs, fewer sick days) and bring many users through one contract. The catch is that they want proof of enrolment and outcomes.' }]
    },
    'dh-visit': {
      facts: [['Online consultation', 'A doctor sees a patient by live video (or other allowed means) and treats them'],
        ['Intake questionnaire', 'Questions filled in before the visit: symptoms, medicines, allergies'],
        ['e-Prescription', 'A prescription sent as data to a pharmacy instead of a paper slip'],
        ['Synchronous / asynchronous', 'Live interaction / send now, answer later (store and forward)'],
        ['Virtual waiting room', 'Where a patient waits online until the doctor joins the call']],
      pitfalls: ['Designing only the video call and forgetting ID checks, payment and medicine delivery.',
        'No clear path to an in-person visit, so patients with red flags stay online too long.',
        'Assuming phone, chat and video are all allowed everywhere: rules differ by country.'],
      uses: ['Mapping a clinic’s online service end to end before choosing a vendor.',
        'Finding where patients drop off: booking, ID, connection or pharmacy.'],
      interview: [{ q: 'A clinic says its online visits feel chaotic. Where would you look first?', a: 'Walk the whole chain, not only the video: booking, ID and insurance checks, intake, the call, prescription, pharmacy and delivery. Measure drop-off and delay at each step. Often the problem is intake that the doctor never reads, or no staff member running the virtual waiting room.' }]
    },
    'dh-landscape': {
      facts: [['Telemedicine', 'Diagnosis and treatment by a clinician at a distance'],
        ['Telehealth', 'A wider term: also remote education, monitoring and admin'],
        ['PHR', 'Personal health record: the patient’s own collection of health data'],
        ['RPM', 'Remote patient monitoring: home measurements reviewed by a care team'],
        ['DTx', 'Digital therapeutics: software that treats a disease, backed by clinical evidence'],
        ['SaMD', 'Software as a medical device: software whose intended use is medical']],
      pitfalls: ['Marketing a wellness app with words like “treats” or “diagnoses” and drifting into device rules.',
        'Assuming a product is safe from regulation because it runs on a phone.',
        'Using “telehealth” and “telemedicine” loosely in a contract or a proposal.'],
      uses: ['Placing a client’s idea on the map to see which rules and buyers apply.',
        'Reviewing app-store text and ads for medical claims before launch.'],
      interview: [{ q: 'What decides whether a health app is a medical device?', a: 'Mainly its intended use, shown by its claims: if it is meant to diagnose, treat or prevent a disease, regulators may treat it as a device, whatever the technology. A step counter that says “move more” is usually wellness; the same sensor that claims to detect a heart rhythm problem is usually a device feature. Details depend on each country’s rules.' }]
    }
  });
})();
