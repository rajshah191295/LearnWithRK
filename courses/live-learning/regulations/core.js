/* Industry Regulations Overview track: Foundations (level 'core'): why regulation shapes systems,
 * personal data basics, consent, data subject rights.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps point at note lines by short keys
 * (notes() below), so the Japanese copy stays aligned. Jumps replay every step in instant mode, so each
 * step sets its own end state. Shared stage kit: core.css (rgl-*); this level: rgl1-*.
 * People, companies and figures are fictional examples. General education, not legal advice; facts as of 2026. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* notes(name, rows): rows are [key, text]; at('k1', 'k2') -> line indexes (keys are never translated) */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  /* node: icon + title + small line (id-s) */
  var node = function (id, x, y, w, ico, title, sub, t) {
    return I(id, x, y, '<i class="rgl-ico">' + ico + '</i><b>' + title + '</b>' + (sub ? '<small id="' + id + '-s">' + sub + '</small>' : ''),
      { w: w, cls: 'card rgl-node ' + (t || 'gray') + ' hidden' });
  };
  /* list card: heading (id-h) + rows [mark, text, right?] with ids id-r<k> (mark: id-r<k>-i), rows start hidden */
  var list = function (id, x, y, w, head, rows, t) {
    return I(id, x, y, '<div class="hd" id="' + id + '-h">' + head + '</div>' + rows.map(function (r, k) {
      return '<div class="rgl-row rgl-off ' + (r[3] || 'gray') + '" id="' + id + '-r' + k + '"><i id="' + id + '-r' + k + '-i">' + r[0] + '</i><span>' + r[1] + '</span>' +
        (r[2] ? '<em id="' + id + '-r' + k + '-e">' + r[2] + '</em>' : '') + '</div>';
    }).join(''), { w: w, cls: 'card ' + (t || 'gray') + ' hidden' });
  };
  var rows = function (a, id, ks) { a.show(id); ks.forEach(function (k) { a.rm(id + '-r' + k, 'rgl-off'); }); };
  var mark = function (a, id, k, t, sym) { tone(a, id + '-r' + k, t); if (sym) a.text(id + '-r' + k + '-i', sym); };
  var tag = function (id, x, y, text, t) { return I(id, x, y, text, { cls: 'rgl-tag ' + (t || 'gray') + ' hidden' }); };
  var fmt = function (s, n) { return s.replace('{n}', n); };
  var range = function (n) { var o = []; for (var k = 0; k < n; k++) o.push(k); return o; };

  var S = [];

  /* ======================= 1. Why Regulation Shapes Systems ======================= */
  var N1 = notes('why-regulation', [
    ['h1', '# Why Regulation Shapes Systems'],
    ['p1', 'Rules protect the people whose data you hold'],
    ['p2', 'and they turn into features you must build'],
    ['', ''],
    ['h2', '# Follow the data'],
    ['p3', '- Collected, stored, analysed, shared'],
    ['p4', '- Every hop is a place where a rule applies'],
    ['', ''],
    ['h3', '# Rules become requirements'],
    ['p5', '- Say why you collect it (purpose)'],
    ['p6', '- Protect it (security)'],
    ['p7', '- Share it only under a contract'],
    ['p8', '- Delete it when the purpose ends'],
    ['', ''],
    ['h4', '# Three kinds of rules'],
    ['p9', '- Laws: GDPR, APPI, HIPAA'],
    ['p10', '- Industry standard by contract: PCI DSS'],
    ['p11', '- Frameworks you choose: ISO 27001, SOC 2'],
    ['', ''],
    ['h5', '# Build it in early'],
    ['p12', '- A missed rule costs more the later you find it'],
    ['p13', '- Privacy and security by design'],
    ['', ''],
    ['h6', '# Note'],
    ['p14', '- General education, not legal advice'],
    ['p15', '- Check with your legal or privacy team']
  ]);
  /* fictional example: person-days to add one missed requirement (a delete feature) at each stage */
  var FIX = [['in design', 1, 'green'], ['in build', 4, 'amber'], ['after launch', 20, 'red']];
  var FMAX = FIX[2][1];
  if (FIX[2][1] / FIX[0][1] !== 20 || FIX[1][1] >= FIX[2][1]) throw new Error('why-regulation: data');
  var HOPS = [['rgl1-wr-n0', '📝', 'Sign-up form', 'collect'], ['rgl1-wr-n1', '🗄️', 'App + database', 'store'],
    ['rgl1-wr-n2', '📊', 'Analytics', 'analyse'], ['rgl1-wr-n3', '✉️', 'MailHop', 'email vendor']];
  var REQ = ['say why', 'protect it', 'delete when done', 'contract first'];
  if (HOPS.length !== 4 || REQ.length !== HOPS.length) throw new Error('why-regulation: hops');
  var hopIds = HOPS.map(function (h) { return h[0]; }).join(' ');
  S.push({
    level: 'core', id: 'why-regulation', title: 'Why Regulation Shapes Systems', pillar: 'Basics', file: 'why-regulation.md',
    tag: 'Rules that protect people turn into <b>features you must build</b>: at every hop the data takes.',
    code: N1.code,
    html:
      svg(wire('rgl1-wr-w0', 'M 168 78 L 212 78') + wire('rgl1-wr-w1', 'M 368 78 L 412 78') + wire('rgl1-wr-w2', 'M 568 78 L 612 78')) +
      HOPS.map(function (h, k) { return node(h[0], 18 + k * 200, 30, 150, h[1], h[2], h[3]); }).join('') +
      REQ.map(function (r, k) { return tag('rgl1-wr-q' + k, 30 + k * 200, 138, '✓ ' + r, 'blue'); }).join('') +
      tag('rgl1-wr-hops', 300, 178, HOPS.length + ' hops = ' + HOPS.length + ' places where rules apply', 'amber') +
      I('rgl1-wr-law', 18, 214, '<div class="hd">three kinds of rules</div><div class="rgl1-law">' +
        '<div class="blue"><b>Laws</b>GDPR · APPI · HIPAA</div>' +
        '<div class="amber"><b>Standard by contract</b>PCI DSS</div>' +
        '<div class="purple"><b>Chosen frameworks</b>ISO 27001 · SOC 2</div></div>', { w: 380, cls: 'card gray hidden' }) +
      I('rgl1-wr-cost', 420, 214, '<div class="hd">cost to add one missed rule</div>' + FIX.map(function (f, k) {
        return '<div class="rgl-bar"><span>' + f[0] + '</span><div class="rgl-track"><i class="rgl-fill ' + f[2] + '" id="rgl1-wr-f' + k + '"></i></div><b>' + f[1] + ' d</b></div>';
      }).join('') + '<div class="rgl-note">person-days, example figures</div>', { w: 360, cls: 'card gray hidden' }) +
      tag('rgl1-wr-note', 250, 352, 'General education, not legal advice', 'gray') +
      moral('rgl1-wr-moral', 'Rules shape the design: build them in from day one'),
    steps: [
      { line: N1.at('h1', 'p1', 'p2'), say: 'KumoCart, a Tokyo online shop, is building a sign-up flow. <b>Regulation</b> exists to protect the people whose data flows through it.', run: function (a) {
        a.show(hopIds);
      }, wait: 3400 },
      { line: N1.at('h2', 'p3'), say: 'Follow the data: it is <b>collected</b> in a form, <b>stored</b>, <b>analysed</b> and <b>shared</b> with an email vendor.', run: function (a) {
        a.draw('rgl1-wr-w0 rgl1-wr-w1 rgl1-wr-w2');
        a.send('rgl1-wr-n0', 'rgl1-wr-n1', 'name, email');
        a.later(500, function () { a.send('rgl1-wr-n1', 'rgl1-wr-n2', 'orders'); });
        a.later(1000, function () { a.send('rgl1-wr-n1', 'rgl1-wr-n3', 'email'); });
      }, wait: 3400 },
      { line: N1.at('p4'), say: 'Every hop is a place where a rule applies. Four hops, <b>four places</b> to get it right or wrong.', run: function (a) {
        a.show('rgl1-wr-hops'); a.flash('rgl1-wr-hops');
      }, wait: 3000 },
      { line: N1.at('h3', 'p5', 'p6'), say: 'Rules become requirements. The form must <b>say why</b> it collects data; the database must <b>protect</b> it.', run: function (a) {
        a.hide('rgl1-wr-hops'); a.show('rgl1-wr-q0 rgl1-wr-q1'); tone(a, 'rgl1-wr-n0 rgl1-wr-n1', 'blue');
      }, wait: 3400 },
      { line: N1.at('p7', 'p8'), say: 'Analytics data must be <b>deleted</b> when its purpose ends, and the vendor gets data only under a <b>contract</b>.', run: function (a) {
        a.show('rgl1-wr-q2 rgl1-wr-q3'); tone(a, 'rgl1-wr-n2 rgl1-wr-n3', 'blue');
      }, wait: 3400 },
      { line: N1.at('h4', 'p9', 'p10', 'p11'), say: 'Three kinds of rules: <b>laws</b> you must follow, an industry <b>standard</b> you accept by contract, and <b>frameworks</b> you choose to prove trust.', run: function (a) {
        a.show('rgl1-wr-law'); a.flash('rgl1-wr-law');
      }, wait: 3800 },
      { line: N1.at('h5', 'p12'), say: 'A missed rule costs more the later you find it: <b>' + FIX[0][1] + ' day</b> in design, <b>' + FIX[2][1] + ' days</b> after launch in this example.', run: function (a) {
        a.show('rgl1-wr-cost');
        FIX.forEach(function (f, k) { a.later(300 * k, function () { a.css('rgl1-wr-f' + k, 'width', Math.round(f[1] / FMAX * 100) + '%'); }); });
      }, wait: 3800 },
      { line: N1.at('p13'), say: 'So the team builds privacy and security <b>by design</b>: every hop gets its rule before the first line of code.', run: function (a) {
        tone(a, hopIds, 'green'); tone(a, 'rgl1-wr-q0 rgl1-wr-q1 rgl1-wr-q2 rgl1-wr-q3', 'green');
      }, wait: 3200 },
      { line: N1.at('h6', 'p14', 'p15'), say: 'This track is <b>general education</b>, not legal advice. For a real system, check with your legal or privacy team.', run: function (a) {
        a.show('rgl1-wr-note rgl1-wr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Personal Data Basics ======================= */
  var N2 = notes('personal-data', [
    ['h1', '# Personal Data Basics'],
    ['p1', 'Any information about a person who is'],
    ['p2', 'identified, or can be identified'],
    ['', ''],
    ['h2', '# Direct identifiers'],
    ['p3', '- Name, email, phone, ID numbers'],
    ['', ''],
    ['h3', '# Indirect identifiers'],
    ['p4', '- IP address, device ID, cookie ID'],
    ['p5', '- Linked facts: orders, birth date, postcode'],
    ['p6', '- Combined, a few can single out one person'],
    ['', ''],
    ['h4', '# Special (sensitive) data'],
    ['p7', '- Health, biometrics, beliefs, origin…'],
    ['p8', '- GDPR: special categories'],
    ['p9', '- APPI: special care-required (要配慮)'],
    ['', ''],
    ['h5', '# Pseudonymised vs anonymous'],
    ['p10', '- Pseudonymised: key kept apart, still personal'],
    ['p11', '- Anonymous: no one can be singled out'],
    ['', ''],
    ['h6', '# Who decides?'],
    ['p12', '- Controller: decides why and how'],
    ['p13', '- Processor: acts on the controller’s orders']
  ]);
  /* customer record #1042 (fictional): field, value, kind (d direct / i indirect / s special) */
  var KIND = { d: ['direct', 'blue'], i: ['indirect', 'amber'], s: ['special', 'red'] };
  var REC = [['Name', 'Yui Tanaka', 'd'], ['Email', 'yui@example.jp', 'd'], ['IP address', '203.0.113.24', 'i'], ['Device ID', 'a9f3-77c1', 'i'],
    ['Birth date', '1994-05-12', 'i'], ['Postcode', '150-0001', 'i'], ['Order total', '¥8,400', 'i'], ['Allergy note', 'peanuts', 's']];
  var count = function (k) { return REC.filter(function (r) { return r[2] === k; }).length; };
  var ND = count('d'), NI = count('i'), NS = count('s');
  if (ND !== 2 || NI !== 5 || NS !== 1 || ND + NI + NS !== REC.length) throw new Error('personal-data: data');
  var byKind = function (k) { return REC.map(function (r, j) { return r[2] === k ? j : -1; }).filter(function (j) { return j >= 0; }); };
  var ORDERS = 312;
  S.push({
    level: 'core', id: 'personal-data', title: 'Personal Data Basics', pillar: 'Data', file: 'personal-data.md',
    tag: 'Personal data is <b>more than a name</b>: anything that can single out a person, alone or combined.',
    code: N2.code,
    html:
      list('rgl1-pd-rec', 18, 24, 340, 'customer record #1042', REC.map(function (r) { return ['?', '<b>' + r[0] + '</b> · ' + r[1], 'field']; }), 'gray') +
      I('rgl1-pd-sum', 18, 340, '', { w: 340, cls: 'rgl-note hidden' }) +
      I('rgl1-pd-mix', 390, 24, '<div class="hd">combine three facts</div><div class="rgl1-mix">postcode + birth date + gender<br>↓<br>often only one person</div>',
        { w: 390, cls: 'card amber hidden' }) +
      I('rgl1-pd-sp', 390, 24, '<div class="hd">special data, extra rules</div><div class="rgl-note"><b>GDPR</b>: special categories (health, biometrics, beliefs…)<br><b>APPI</b>: special care-required info (要配慮個人情報)<br>Usually needs explicit consent or another narrow ground.</div>',
        { w: 390, cls: 'card red hidden' }) +
      list('rgl1-pd-ps', 390, 158, 390, 'pseudonymised or anonymous?', [
        ['→', 'Yui Tanaka → <b>user_7f3a</b>, key kept in a separate vault', 'still personal', 'amber'],
        ['∑', 'Shibuya: <b>' + ORDERS + ' orders</b> in May, no row per person', 'not personal', 'green']
      ], 'gray') +
      node('rgl1-pd-c', 390, 300, 170, '🏪', 'KumoCart', 'controller: decides why', 'blue') +
      node('rgl1-pd-p', 610, 300, 170, '✉️', 'MailHop', 'processor: follows orders', 'purple') +
      svg(wire('rgl1-pd-w', 'M 562 340 L 606 340')) +
      moral('rgl1-pd-moral', 'If it can point to one person, treat it as personal data'),
    steps: [
      { line: N2.at('h1', 'p1', 'p2'), say: '<b>Personal data</b> is any information about a person who is identified, or can be identified. Here is one KumoCart customer record.', run: function (a) {
        rows(a, 'rgl1-pd-rec', range(REC.length));
      }, wait: 3600 },
      { line: N2.at('h2', 'p3'), say: '<b>Direct identifiers</b> name the person on their own: a name, an email address, an ID number.', run: function (a) {
        byKind('d').forEach(function (j) { mark(a, 'rgl1-pd-rec', j, KIND.d[1], 'D'); a.text('rgl1-pd-rec-r' + j + '-e', KIND.d[0]); });
      }, wait: 3200 },
      { line: N2.at('h3', 'p4', 'p5'), say: '<b>Indirect identifiers</b> point to the person through other data: an IP address, a device ID, and every fact linked to the record.', run: function (a) {
        byKind('i').forEach(function (j) { mark(a, 'rgl1-pd-rec', j, KIND.i[1], 'I'); a.text('rgl1-pd-rec-r' + j + '-e', KIND.i[0]); });
      }, wait: 3600 },
      { line: N2.at('p6'), say: 'Combined, a few ordinary facts can <b>single out</b> one person. Postcode, birth date and gender together often fit only one.', run: function (a) {
        a.show('rgl1-pd-mix'); a.add('rgl1-pd-rec-r4 rgl1-pd-rec-r5', 'rgl-hot');
      }, wait: 3600 },
      { line: N2.at('h4', 'p7', 'p8', 'p9'), say: 'Health data such as an allergy is <b>special data</b>. GDPR and APPI both give it extra protection.', run: function (a) {
        a.hide('rgl1-pd-mix'); a.rm('rgl1-pd-rec-r4 rgl1-pd-rec-r5', 'rgl-hot'); a.show('rgl1-pd-sp');
        byKind('s').forEach(function (j) { mark(a, 'rgl1-pd-rec', j, KIND.s[1], 'S'); a.text('rgl1-pd-rec-r' + j + '-e', KIND.s[0]); a.add('rgl1-pd-rec-r' + j, 'rgl-hot'); });
        a.text('rgl1-pd-sum', '<b>' + REC.length + ' of ' + REC.length + '</b> fields are personal data: ' + ND + ' direct, ' + NI + ' indirect, ' + NS + ' special.');
        a.show('rgl1-pd-sum');
      }, wait: 3800 },
      { line: N2.at('h5', 'p10'), say: 'Swapping the name for <b>user_7f3a</b> is pseudonymisation. The key still exists, so it is <b>still personal data</b>.', run: function (a) {
        rows(a, 'rgl1-pd-ps', [0]); a.add('rgl1-pd-ps-r0', 'rgl-hot');
      }, wait: 3600 },
      { line: N2.at('p11'), say: 'A count with no row per person, like <b>' + ORDERS + ' orders</b> in Shibuya, is anonymous if no one can be singled out.', run: function (a) {
        a.rm('rgl1-pd-ps-r0', 'rgl-hot'); rows(a, 'rgl1-pd-ps', [1]); a.add('rgl1-pd-ps-r1', 'rgl-hot');
      }, wait: 3600 },
      { line: N2.at('h6', 'p12', 'p13'), say: 'Roles matter too. KumoCart is the <b>controller</b>: it decides why. MailHop is a <b>processor</b>: it only follows KumoCart’s orders.', run: function (a) {
        a.rm('rgl1-pd-ps-r1', 'rgl-hot'); a.show('rgl1-pd-c rgl1-pd-p'); a.draw('rgl1-pd-w');
        a.send('rgl1-pd-c', 'rgl1-pd-p', 'orders + data');
      }, wait: 3800 },
      { say: 'If it can point to <b>one person</b>, treat it as personal data.', run: function (a) {
        a.show('rgl1-pd-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Consent That Counts ======================= */
  var N3 = notes('consent', [
    ['h1', '# Consent That Counts'],
    ['p1', 'Consent must be a real, free choice'],
    ['', ''],
    ['h2', '# Not valid'],
    ['p2', '- Pre-ticked boxes'],
    ['p3', '- Many purposes bundled in one box'],
    ['p4', '- Vague words, no easy way to say no'],
    ['', ''],
    ['h3', '# Valid consent (GDPR)'],
    ['p5', '- Freely given, specific, informed'],
    ['p6', '- A clear action: the person ticks the box'],
    ['', ''],
    ['h4', '# Keep proof'],
    ['p7', '- Who, when, what they saw, how'],
    ['', ''],
    ['h5', '# Not everything needs consent'],
    ['p8', '- Shipping an order: needed for the contract'],
    ['', ''],
    ['h6', '# Withdraw any time'],
    ['p9', '- As easy to withdraw as to give'],
    ['p10', '- Then stop that use, everywhere']
  ]);
  var BAD = [['✗', 'Pre-ticked box'], ['✗', 'Offers and partner sharing in one box'], ['✗', 'Vague: “improve your experience”'], ['✗', 'Big “Accept”, tiny “settings”']];
  var GOOD = [['✓', 'Freely given: saying no is as easy'], ['✓', 'Specific: one box per purpose'], ['✓', 'Informed: plain words, who gets it'], ['✓', 'Unambiguous: the person ticks it']];
  var LOG = [['2026-05-14 10:02 UTC', 'user 1042 · offers: yes · partners: no · text v3 · banner'],
    ['2026-06-02 08:41 UTC', 'user 1042 · offers: withdrawn · settings page']];
  if (BAD.length !== 4 || GOOD.length !== 4 || LOG.length !== 2) throw new Error('consent: data');
  S.push({
    level: 'core', id: 'consent', title: 'Consent That Counts', pillar: 'Consent', file: 'consent.md',
    tag: 'Valid consent is <b>free, specific, informed and a clear action</b>, and it is as easy to take back as to give.',
    code: N3.code,
    html:
      I('rgl1-cs-bad', 18, 24, '<div class="hd">KumoCart sign-up · before</div><div class="rgl1-ban">We use your data to improve your experience.' +
        '<div class="rgl1-box rgl1-on"><i></i><span>Send me offers and share my data with partners</span></div>' +
        '<div class="rgl1-btns"><span class="rgl1-big">Accept all</span><span class="rgl1-tiny">settings</span></div></div>', { w: 350, cls: 'card red hidden' }) +
      I('rgl1-cs-good', 18, 24, '<div class="hd">KumoCart sign-up · after</div><div class="rgl1-ban">Choose what KumoCart may do with your data:' +
        '<div class="rgl1-box" id="rgl1-cs-b0"><i></i><span>Email me offers (about once a week)</span></div>' +
        '<div class="rgl1-box" id="rgl1-cs-b1"><i></i><span>Share my purchases with partner brands (see list)</span></div>' +
        '<div class="rgl1-btns"><span class="rgl1-same">Accept all</span><span class="rgl1-same">Reject all</span></div>' +
        '<div class="rgl-note">Change this any time in Settings.</div></div>', { w: 350, cls: 'card green hidden' }) +
      list('rgl1-cs-bl', 400, 24, 380, 'what makes it invalid', BAD.map(function (b) { return [b[0], b[1], '', 'red']; }), 'red') +
      list('rgl1-cs-gl', 400, 24, 380, 'valid consent is', GOOD.map(function (b) { return [b[0], b[1], '', 'green']; }), 'green') +
      list('rgl1-cs-log', 400, 214, 380, 'consent log (proof)', LOG.map(function (l, k) { return [k ? '−' : '+', '<b>' + l[0] + '</b><br>' + l[1], '', k ? 'amber' : 'blue']; }), 'blue') +
      tag('rgl1-cs-ship', 20, 262, 'Shipping address: needed for the contract, no consent box', 'purple') +
      node('rgl1-cs-k', 18, 304, 150, '🏪', 'KumoCart', 'weekly offers', 'blue') +
      node('rgl1-cs-m', 218, 304, 150, '✉️', 'MailHop', 'sends emails', 'purple') +
      svg(wire('rgl1-cs-w', 'M 170 342 L 214 342')) +
      tag('rgl1-cs-stop', 236, 276, '■ stopped', 'red') +
      moral('rgl1-cs-moral', 'A real choice, easy to undo, with proof'),
    steps: [
      { line: N3.at('h1', 'p1'), say: 'KumoCart’s first sign-up screen asks for <b>consent</b>. But consent only counts if it is a real, free choice.', run: function (a) {
        a.show('rgl1-cs-bad');
      }, wait: 3200 },
      { line: N3.at('h2', 'p2', 'p3'), say: 'Problem one: the box is <b>pre-ticked</b>. Problem two: offers and partner sharing are <b>bundled</b> in one box.', run: function (a) {
        rows(a, 'rgl1-cs-bl', [0, 1]);
      }, wait: 3400 },
      { line: N3.at('p4'), say: 'And the words are <b>vague</b>, with a big “Accept all” and a tiny “settings” link. Saying no is hard.', run: function (a) {
        rows(a, 'rgl1-cs-bl', [2, 3]);
      }, wait: 3400 },
      { line: N3.at('h3', 'p5', 'p6'), say: 'The new screen: <b>one box per purpose</b>, nothing ticked, plain words, and “Reject all” as easy as “Accept all”.', run: function (a) {
        a.hide('rgl1-cs-bad rgl1-cs-bl'); a.show('rgl1-cs-good'); rows(a, 'rgl1-cs-gl', range(GOOD.length));
      }, wait: 3800 },
      { line: N3.at('p6'), say: 'Yui ticks <b>offers</b> only. A clear action from the person: that is unambiguous consent.', run: function (a) {
        a.add('rgl1-cs-b0', 'rgl1-on'); a.flash('rgl1-cs-b0');
      }, wait: 3000 },
      { line: N3.at('h4', 'p7'), say: 'KumoCart <b>keeps proof</b>: who agreed, when, which text version they saw, and how.', run: function (a) {
        rows(a, 'rgl1-cs-log', [0]); a.add('rgl1-cs-log-r0', 'rgl-hot');
        a.show('rgl1-cs-k rgl1-cs-m'); a.draw('rgl1-cs-w'); a.send('rgl1-cs-k', 'rgl1-cs-m', 'offers ✓', 'ok');
      }, wait: 3600 },
      { line: N3.at('h5', 'p8'), say: 'Not everything needs consent. The <b>shipping address</b> is needed to deliver the order, so another legal basis covers it.', run: function (a) {
        a.rm('rgl1-cs-log-r0', 'rgl-hot'); a.show('rgl1-cs-ship');
      }, wait: 3600 },
      { line: N3.at('h6', 'p9', 'p10'), say: 'Three weeks later Yui <b>withdraws</b> in one click. KumoCart logs it and tells MailHop to stop, at once.', run: function (a) {
        a.hide('rgl1-cs-ship'); a.rm('rgl1-cs-b0', 'rgl1-on'); rows(a, 'rgl1-cs-log', [1]); a.add('rgl1-cs-log-r1', 'rgl-hot');
        a.send('rgl1-cs-k', 'rgl1-cs-m', 'stop', 'bad'); tone(a, 'rgl1-cs-m', 'red'); a.text('rgl1-cs-m-s', 'no more offers');
        a.later(500, function () { a.show('rgl1-cs-stop'); });
      }, wait: 3800 },
      { say: 'A <b>real choice</b>, easy to undo, with <b>proof</b>.', run: function (a) {
        a.rm('rgl1-cs-log-r1', 'rgl-hot'); a.show('rgl1-cs-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 4. Data Subject Rights ======================= */
  var N4 = notes('data-subject-rights', [
    ['h1', '# Data Subject Rights'],
    ['p1', 'People can ask what you hold and ask for change'],
    ['', ''],
    ['h2', '# The rights (GDPR)'],
    ['p2', '- Access, rectification, erasure'],
    ['p3', '- Restriction, portability, objection'],
    ['p4', '- Rights on solely automated decisions'],
    ['', ''],
    ['h3', '# Handle a request'],
    ['p5', '- 1. Check it is really the person'],
    ['p6', '- 2. Find their data in every system'],
    ['p7', '- 3. Answer within one month'],
    ['', ''],
    ['h4', '# Erasure has limits'],
    ['p8', '- Delete everywhere, vendors too'],
    ['p9', '- Keep what a law requires (invoices)'],
    ['', ''],
    ['h5', '# Japan (APPI)'],
    ['p10', '- Disclosure (開示), correction'],
    ['p11', '- Stop use or delete, in set cases']
  ]);
  var RIGHTS = ['Access: get a copy', 'Rectification: fix errors', 'Erasure: delete', 'Restriction: pause use', 'Portability: take it elsewhere', 'Objection: say stop', 'No solely automated decision'];
  /* request timeline in days (fictional); the deadline is one month (shown as 30 days) */
  var DUE = 30, STEPS = [[0, 'received'], [7, 'identity ✓'], [15, 'data found'], [22, 'answered']];
  if (RIGHTS.length !== 7 || STEPS[STEPS.length - 1][0] >= DUE || DUE - STEPS[3][0] !== 8) throw new Error('data-subject-rights: data');
  var SYS = [['rgl1-dr-s0', '🗄️', 'App DB'], ['rgl1-dr-s1', '📇', 'CRM'], ['rgl1-dr-s2', '✉️', 'MailHop'], ['rgl1-dr-s3', '💾', 'Backups']];
  var sysIds = SYS.map(function (s) { return s[0]; }).join(' ');
  var pctD = function (d) { return (d / DUE * 100) + '%'; };
  S.push({
    level: 'core', id: 'data-subject-rights', title: 'Data Subject Rights', pillar: 'Rights', file: 'data-subject-rights.md',
    tag: 'People can ask to <b>see, fix or delete</b> their data: verify, find it everywhere, answer on time.',
    code: N4.code,
    html:
      list('rgl1-dr-rt', 18, 24, 260, 'rights under GDPR', RIGHTS.map(function (r) { return ['•', r, '', 'blue']; }), 'blue') +
      I('rgl1-dr-tl', 300, 24, '<div class="hd">Yui’s request · deadline 1 month</div><div class="rgl-axis">' +
        STEPS.map(function (s, k) { return '<div class="rgl-mk rgl-off blue" id="rgl1-dr-m' + k + '" style="left:' + pctD(s[0]) + '"><b>' + fmt('day {n}', s[0]) + '</b><small>' + s[1] + '</small></div>'; }).join('') +
        '<div class="rgl-mk rgl-mk-r red" style="left:100%"><b>1 month</b></div></div>', { w: 480, cls: 'card gray hidden' }) +
      SYS.map(function (s, k) { return node(s[0], 300 + k * 122, 150, 112, s[1], s[2], 'search', 'gray'); }).join('') +
      node('rgl1-dr-y', 18, 302, 120, '🙋', 'Yui', 'customer', 'purple') +
      I('rgl1-dr-ask', 150, 318, '', { w: 130, cls: 'rgl-tag purple hidden' }) +
      tag('rgl1-dr-keep', 300, 262, 'Invoices kept: tax law requires them', 'amber') +
      I('rgl1-dr-jp', 300, 304, '<div class="hd">Japan · APPI</div><div class="rgl-note">Disclosure (開示), correction, and stop use or delete in set cases. Answer without delay.</div>',
        { w: 480, cls: 'card purple hidden' }) +
      moral('rgl1-dr-moral', 'Know where the data lives, so you can answer on time'),
    steps: [
      { line: N4.at('h1', 'p1'), say: 'People have <b>rights</b> over their data. They can ask what you hold, and ask you to change or delete it.', run: function (a) {
        a.show('rgl1-dr-y');
      }, wait: 3000 },
      { line: N4.at('h2', 'p2', 'p3', 'p4'), say: 'Under GDPR there are seven: <b>access</b>, rectification, <b>erasure</b>, restriction, portability, objection, and rights on automated decisions.', run: function (a) {
        rows(a, 'rgl1-dr-rt', range(RIGHTS.length));
      }, wait: 3800 },
      { line: N4.at('h3', 'p5'), say: 'Yui asks for a copy of the data KumoCart holds: an <b>access</b> request. Step one: check it is really Yui, not someone pretending.', run: function (a) {
        a.add('rgl1-dr-rt-r0', 'rgl-hot'); a.text('rgl1-dr-ask', 'send me my data'); a.show('rgl1-dr-ask rgl1-dr-tl');
        a.rm('rgl1-dr-m0 rgl1-dr-m1', 'rgl-off');
      }, wait: 3800 },
      { line: N4.at('p6'), say: 'Step two: <b>find the data</b> in every system: the app database, the CRM, the email vendor and the backups.', run: function (a) {
        a.show(sysIds); a.rm('rgl1-dr-m2', 'rgl-off');
        SYS.forEach(function (s, k) { a.later(250 * k, function () { tone(a, s[0], 'blue'); a.text(s[0] + '-s', 'found'); }); });
      }, wait: 3600 },
      { line: N4.at('p7'), say: 'Step three: answer within <b>one month</b>. KumoCart sends the copy on day ' + STEPS[3][0] + ', with ' + (DUE - STEPS[3][0]) + ' days to spare.', run: function (a) {
        a.rm('rgl1-dr-m3', 'rgl-off'); a.flash('rgl1-dr-m3'); tone(a, 'rgl1-dr-tl', 'green');
        a.send('rgl1-dr-s0', 'rgl1-dr-y', 'copy', 'ok');
      }, wait: 3600 },
      { line: N4.at('h4', 'p8'), say: 'Later Yui asks for <b>erasure</b>. Deleting means every system, including vendors like MailHop.', run: function (a) {
        a.rm('rgl1-dr-rt-r0', 'rgl-hot'); a.add('rgl1-dr-rt-r2', 'rgl-hot'); a.text('rgl1-dr-ask', 'delete my data');
        SYS.slice(0, 3).forEach(function (s) { tone(a, s[0], 'red'); a.text(s[0] + '-s', 'deleted'); });
        tone(a, 'rgl1-dr-s3', 'amber'); a.text('rgl1-dr-s3-s', 'expires in cycle');
      }, wait: 3800 },
      { line: N4.at('p9'), say: 'Erasure has limits. Invoices stay, because <b>tax law</b> requires them. KumoCart tells Yui what it kept and why.', run: function (a) {
        a.show('rgl1-dr-keep');
      }, wait: 3600 },
      { line: N4.at('h5', 'p10', 'p11'), say: 'Japan’s APPI gives similar rights: <b>disclosure</b> (開示), correction, and stopping use or deletion in set cases.', run: function (a) {
        a.show('rgl1-dr-jp');
      }, wait: 3600 },
      { say: 'Know <b>where the data lives</b>, so you can answer on time.', run: function (a) {
        a.rm('rgl1-dr-rt-r2', 'rgl-hot'); a.show('rgl1-dr-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-regulation': {
      facts: [
        ['Regulation', 'Rules from a law, a regulator or a contract that say what you must and must not do with data or systems'],
        ['Law', 'Binding by itself, e.g. GDPR (EU), APPI (Japan), HIPAA (US health)'],
        ['Industry standard', 'Binding through a contract, e.g. PCI DSS for anyone who takes card payments'],
        ['Framework', 'A standard you choose to follow and prove, e.g. ISO/IEC 27001 or a SOC 2 report'],
        ['Privacy by design', 'Plan data protection into the system from the start, not as a patch after launch']
      ],
      pitfalls: [
        'Treating compliance as a document exercise at the end of a project, instead of requirements in the backlog.',
        'Assuming a law does not apply because the company is not based in that country.',
        'Thinking one certificate (e.g. ISO 27001) means every law is met.'
      ],
      uses: [
        'Adding “privacy and security” acceptance criteria to user stories.',
        'Drawing a data-flow map at design time and marking where each rule applies.',
        'Answering a customer’s security questionnaire before a deal.'
      ],
      interview: [
        { q: 'Why should engineers care about regulation?', a: 'Because rules become requirements: purpose, security, sharing and deletion all need features. Finding a missed rule after launch costs far more than designing it in.' },
        { q: 'What is the difference between GDPR and PCI DSS?', a: 'GDPR is an EU law about personal data. PCI DSS is an industry standard for card data that merchants accept through contracts with their bank and card brands.' }
      ]
    },
    'personal-data': {
      facts: [
        ['Personal data (GDPR)', 'Any information about an identified or identifiable living person'],
        ['個人情報 (APPI)', 'Information about a living person that can identify them, including by easy cross-reference, or that contains an identification code'],
        ['Special categories', 'GDPR: health, genetic, biometric (for ID), racial or ethnic origin, political opinions, beliefs, trade union membership, sex life or orientation'],
        ['要配慮個人情報', 'APPI special care-required info: e.g. race, creed, social status, medical history, criminal record'],
        ['Pseudonymised data', 'Identifiers replaced, with the key kept apart: still personal data'],
        ['Controller / processor', 'Controller decides why and how; processor acts only on the controller’s instructions']
      ],
      pitfalls: [
        'Calling hashed emails “anonymous”: a hash of an email can be matched, so it is still personal data.',
        'Forgetting logs, IP addresses and device IDs when listing personal data.',
        'Storing free-text notes where staff can type health or other special data without control.'
      ],
      uses: [
        'Building a data inventory that tags each field as direct, indirect or special.',
        'Pseudonymising data before it goes to analytics.',
        'Writing a processor contract before sharing data with a vendor.'
      ],
      interview: [
        { q: 'Is an IP address personal data?', a: 'Often yes: it can be linked to a person, especially with other data. Treat it as personal data unless you are sure it cannot be.' },
        { q: 'What is the difference between pseudonymised and anonymous data?', a: 'Pseudonymised data can be re-linked with a key, so data protection law still applies. Anonymous data cannot single anyone out by any reasonable means, so it falls outside the law.' }
      ]
    },
    'consent': {
      facts: [
        ['Valid consent (GDPR)', 'Freely given, specific, informed and unambiguous, by a clear affirmative action'],
        ['Withdrawal', 'Must be as easy to withdraw as to give'],
        ['Proof', 'The controller must be able to show the person consented'],
        ['Lawful bases', 'Consent is one of six; contract, legal obligation, vital interests, public task and legitimate interests are the others'],
        ['Children (GDPR)', 'For online services, parental consent below 16 by default; member states may set it as low as 13'],
        ['APPI', 'Consent needed for special care-required info and, in general, for giving data to third parties']
      ],
      pitfalls: [
        'Pre-ticked boxes or “by using this site you agree” banners.',
        'Asking for consent when another basis fits, then being stuck when people say no.',
        'Recording “yes” without the time, the text version and how it was given.'
      ],
      uses: [
        'Consent screens with one choice per purpose and equal accept/reject buttons.',
        'A consent log table that stores who, when, which text version and how.',
        'A preference centre where people can change their choices any time.'
      ],
      interview: [
        { q: 'When should you not rely on consent?', a: 'When the data is needed anyway, e.g. to deliver an order (contract) or to keep tax records (legal obligation). Consent must be optional, so use it only when people can really say no.' },
        { q: 'How do you implement withdrawal?', a: 'One click in settings, logged with a timestamp, and the change pushed to every system and vendor that uses the data, so the use stops everywhere.' }
      ]
    },
    'data-subject-rights': {
      facts: [
        ['Access', 'Get a copy of the data and information about how it is used'],
        ['Erasure', 'Deletion in set cases, e.g. data no longer needed or consent withdrawn; not when a law requires keeping it'],
        ['Portability', 'Get data you provided in a structured, machine-readable format'],
        ['Time limit (GDPR)', 'Without undue delay and within one month; can extend by two more months for complex or many requests'],
        ['Identity check', 'Verify the requester, but ask only for what you need'],
        ['APPI', 'Disclosure (incl. in electronic form), correction, and stop use or deletion in cases set by the law']
      ],
      pitfalls: [
        'No list of systems holding personal data, so requests take weeks of searching.',
        'Deleting in the main database but forgetting vendors, caches and analytics copies.',
        'Sending data to the wrong person because identity was not checked.'
      ],
      uses: [
        'A request tracker with the due date computed from the day the request arrived.',
        'A “find my data” script that queries every system by customer ID.',
        'Deletion jobs that also call each vendor’s delete API.'
      ],
      interview: [
        { q: 'A user asks you to delete their account. What do you check?', a: 'Who they are, where their data lives, what must legally be kept (e.g. invoices), and that the deletion reaches vendors and copies. Then confirm what was deleted and what was kept, and why.' },
        { q: 'How long do you have to answer an access request under GDPR?', a: 'Without undue delay and at the latest within one month, extendable by two further months for complex or numerous requests, telling the person why.' }
      ]
    }
  });
})();
