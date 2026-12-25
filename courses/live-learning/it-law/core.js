/* Contracts & IT Law Basics track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Notes panel (lang: 'notes'): each step points at note lines found by a fixed key
 * (K.notes(...).at('key')), so the Japanese copy keeps the same lines.
 * This file also defines the small stage kit (window.TITLAW) that the other level files reuse.
 * Every step paints its full end state (paint() shows exactly the listed items), so a jump lands on the
 * same picture as playback. Every class and id starts with titlaw- (CSS: core.css).
 * People, companies and figures are fictional examples. General education, not legal advice:
 * laws change, so check the official source (as of 2026). */
(function () {
  'use strict';
  var I = LL.item;

  /* ================= kit ================= */
  var K = window.TITLAW = window.TITLAW || {};
  K.TONES = 'gray blue green red amber purple';
  K.ROWST = 'on ok bad warn dim cut';
  K.tone = function (a, ids, t) { a.rm(ids, K.TONES); if (t) a.add(ids, t); };
  K.st = function (a, ids, s) { a.rm(ids, K.ROWST); if (s) a.add(ids, s); };
  /* notes panel: rows are [key, text] or '' (blank line); at('key', ...) -> line index (or array) */
  K.notes = function (name, rows) {
    var keys = [], lines = [];
    rows.forEach(function (r) {
      if (typeof r === 'string') { keys.push(null); lines.push(r); } else { keys.push(r[0]); lines.push(r[1]); }
    });
    return {
      code: lines.join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = keys.indexOf(arguments[k]);
          if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  K.painter = function (all) {
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var off = all.split(' ').filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  K.moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  K.card = function (id, x, y, w, head, body, tone, extra) {
    return I(id, x, y, (head ? '<div class="hd">' + head + '</div>' : '') + body, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden ' + (extra || '') });
  };
  K.row = function (id, label, val) {
    return '<div class="titlaw-row" id="' + id + '"><span>' + label + '</span>' + (val === undefined ? '' : '<b id="' + id + '-v">' + val + '</b>') + '</div>';
  };
  K.party = function (id, x, y, letter, name, role, tone) {
    return I(id, x, y, '<div class="titlaw-av">' + letter + '</div><b>' + name + '</b><small>' + role + '</small>', { w: 150, cls: 'titlaw-party ' + tone + ' hidden' });
  };
  K.bar = function (id, label, val) {
    return '<div class="titlaw-bar"><span>' + label + '</span><div class="titlaw-trk"><i id="' + id + '"></i><em id="' + id + '-l" style="opacity:0"></em></div><b id="' + id + '-v">' + val + '</b></div>';
  };
  K.stamp = function (id, x, y, w, text, tone) { return I(id, x, y, text, { w: w, cls: 'titlaw-stamp ' + tone + ' hidden' }); };
  K.yen = function (m) { return '¥' + (Math.round(m * 10) / 10).toFixed(1) + 'M'; };
  K.pct = function (v, max) { return Math.round(v / max * 1000) / 10 + '%'; };

  var tone = K.tone, st = K.st, card = K.card, row = K.row, yen = K.yen;
  var S = [];

  /* ======================= 1. What Makes a Contract ======================= */
  var cb = K.notes('contract-basics', [
    ['t', '# What Makes a Contract'],
    ['t2', 'A promise the law will enforce'],
    '',
    ['h1', '# Forming it'],
    ['o', '- Offer: clear terms, ready to be bound'],
    ['c', '- A counter-offer ends the first offer'],
    ['a', '- Acceptance of the same terms = agreement'],
    '',
    ['h2', '# What it creates'],
    ['ob', '- Obligations on both sides'],
    ['br', '- Breach: demand it, claim damages, terminate'],
    '',
    ['h3', '# Form'],
    ['jp', '- Japan: agreement alone forms most contracts'],
    ['wr', '- Writing is proof (and required for a guarantee)'],
    ['cl', '- Common law also asks for consideration'],
    '',
    ['h4', '# Takeaway'],
    ['tk', '- Offer + acceptance; then write it down']
  ]);
  var OFFER = 3.6, COUNTER = 3.2;
  if (!(COUNTER < OFFER) || Math.round((OFFER - COUNTER) * 10) !== 4) throw new Error('contract-basics: data');
  var cbAll = 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con titlaw-cb-jp titlaw-cb-cl titlaw-cb-rem titlaw-cb-late titlaw-cb-moral';
  var cbPaint = K.painter(cbAll);
  S.push({
    level: 'core', id: 'contract-basics', title: 'What Makes a Contract', pillar: 'Contracts', file: 'contract-basics.md',
    tag: 'An <b>offer</b> plus an <b>acceptance</b> of the same terms makes a contract: a promise the law will enforce.',
    code: cb.code,
    html:
      K.party('titlaw-cb-ven', 40, 30, 'K', 'Kumo Apps', 'vendor · Hana Ito', 'blue') +
      K.party('titlaw-cb-cli', 610, 30, 'S', 'Sora Bakery', 'client · Ken Mori', 'amber') +
      card('titlaw-cb-deal', 240, 24, 320, 'On the table',
        row('titlaw-cb-o1', 'Offer: build a booking app', yen(OFFER)) +
        row('titlaw-cb-o2', 'Counter-offer from Sora', yen(COUNTER)) +
        row('titlaw-cb-o3', 'Kumo: “Agreed”', yen(COUNTER)), 'gray') +
      card('titlaw-cb-con', 240, 196, 320, 'Contract formed',
        row('titlaw-cb-ob1', 'Kumo must deliver the app by 30 June') +
        row('titlaw-cb-ob2', 'Sora must pay ¥3.2M after acceptance'), 'green') +
      card('titlaw-cb-jp', 20, 196, 200, 'Japan',
        row('titlaw-cb-j1', 'Agreement alone can bind') + row('titlaw-cb-j2', 'Writing = proof') + row('titlaw-cb-j3', 'Guarantee: must be written'), 'purple') +
      card('titlaw-cb-cl', 580, 196, 200, 'Common law (UK, US)',
        row('titlaw-cb-c1', 'Also needs consideration') + row('titlaw-cb-c2', 'Each side gives something'), 'gray') +
      I('titlaw-cb-late', 240, 320, '<span class="chip red">30 June: app not delivered</span>', { w: 320, cls: 'titlaw-chips hidden' }) +
      I('titlaw-cb-rem', 200, 352, '<span class="chip blue">demand delivery</span> <span class="chip blue">claim damages</span> <span class="chip blue">terminate</span>', { w: 400, cls: 'titlaw-chips hidden' }) +
      K.moral('titlaw-cb-moral', 'Offer + acceptance makes the deal; writing proves it'),
    steps: [
      { line: cb.at('t', 't2'), say: 'Kumo Apps wants to build a booking app for Sora Bakery. A <b>contract</b> is a promise between them that the law will enforce.', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli');
      }, wait: 3200 },
      { line: cb.at('h1', 'o'), say: 'Hana sends an <b>offer</b>: clear terms (the app, ¥3.6M) and a readiness to be bound if Sora says yes.', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal'); a.hide('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-o1', 'on'); st(a, 'titlaw-cb-o2 titlaw-cb-o3', '');
        a.send('titlaw-cb-ven', 'titlaw-cb-cli', yen(OFFER));
      }, wait: 3400 },
      { line: cb.at('c'), say: 'Ken replies “yes, but for ¥3.2M”. That is not acceptance: it is a <b>counter-offer</b>, and the first offer is gone.', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal'); a.show('titlaw-cb-o2'); a.hide('titlaw-cb-o3');
        st(a, 'titlaw-cb-o1', 'cut'); st(a, 'titlaw-cb-o2', 'on');
        a.send('titlaw-cb-cli', 'titlaw-cb-ven', yen(COUNTER));
      }, wait: 3600 },
      { line: cb.at('a'), say: 'Hana accepts the <b>same terms</b>. Offer plus matching acceptance: the contract is formed at this moment.', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con'); a.show('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-o1', 'cut'); st(a, 'titlaw-cb-o2', ''); st(a, 'titlaw-cb-o3', 'ok');
        st(a, 'titlaw-cb-ob1 titlaw-cb-ob2', 'dim');
        a.send('titlaw-cb-ven', 'titlaw-cb-cli', '✓'); a.flash('titlaw-cb-con');
      }, wait: 3400 },
      { line: cb.at('h2', 'ob'), say: 'The contract creates <b>obligations on both sides</b>: Kumo must deliver, Sora must pay. Each side can rely on the other.', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con'); a.show('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-ob1 titlaw-cb-ob2', 'on'); tone(a, 'titlaw-cb-ven', 'blue'); tone(a, 'titlaw-cb-cli', 'amber');
      }, wait: 3400 },
      { line: cb.at('h3', 'jp', 'wr'), say: 'In Japan, the agreement alone forms most contracts, even by phone. <b>Writing is proof</b>; a few contracts, such as a guarantee, must be written.', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con titlaw-cb-jp'); a.show('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-ob1 titlaw-cb-ob2', ''); st(a, 'titlaw-cb-j2', 'on'); st(a, 'titlaw-cb-j3', 'warn');
      }, wait: 3800 },
      { line: cb.at('cl'), say: 'Common law countries add <b>consideration</b>: each side must give something of value. Here: the app for the money.', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con titlaw-cb-jp titlaw-cb-cl'); a.show('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-j2 titlaw-cb-j3', ''); st(a, 'titlaw-cb-c1', 'on');
      }, wait: 3400 },
      { line: cb.at('br'), say: '30 June passes with no app: a <b>breach</b>. Sora can demand delivery, claim damages, or terminate the contract.', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con titlaw-cb-jp titlaw-cb-cl titlaw-cb-late titlaw-cb-rem'); a.show('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-c1', ''); st(a, 'titlaw-cb-ob1', 'bad'); tone(a, 'titlaw-cb-ven', 'red'); a.flash('titlaw-cb-late');
      }, wait: 3600 },
      { line: cb.at('h4', 'tk'), say: 'Offer plus acceptance makes the deal. Writing it down makes it easy to <b>prove</b> what you agreed.', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con titlaw-cb-jp titlaw-cb-cl titlaw-cb-moral'); a.show('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-ob1', ''); tone(a, 'titlaw-cb-ven', 'blue');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. Anatomy of an IT Contract ======================= */
  var an = K.notes('contract-anatomy', [
    ['t', '# Anatomy of an IT Contract'],
    ['t2', 'Every clause answers a “what if?”'],
    '',
    ['h1', '# The core clauses'],
    ['c1', '- 1. Parties and definitions'],
    ['c2', '- 2. Scope, deliverables, acceptance'],
    ['c3', '- 3. Price and payment'],
    ['c4', '- 4. Term, renewal, termination'],
    ['c5', '- 5. Warranty and service levels'],
    ['c6', '- 6. Limitation of liability'],
    ['c7', '- 7. Confidentiality and data'],
    ['c8', '- 8. Intellectual property'],
    ['c9', '- 9. Governing law and disputes'],
    '',
    ['h2', '# The cap in numbers'],
    ['cap', '- Cap = fees paid in the last 12 months'],
    '',
    ['h3', '# Takeaway'],
    ['tk', '- Read each clause as a future problem']
  ]);
  var FEE = 1.0, CAP_M = 12, CLAIM = 30;
  var CAP = FEE * CAP_M, RECOVER = Math.min(CLAIM, CAP), GAP = CLAIM - RECOVER;
  if (CAP !== 12 || RECOVER !== 12 || GAP !== 18) throw new Error('contract-anatomy: data');
  var CL = ['Parties and definitions', 'Scope, deliverables, acceptance', 'Price and payment', 'Term, renewal, termination',
    'Warranty and service levels', 'Limitation of liability', 'Confidentiality and data', 'Intellectual property', 'Governing law and disputes'];
  var WHAT = [
    ['Who exactly is bound?', 'Full legal names and addresses. Key words such as “Service” are defined once.'],
    ['What if we disagree on “done”?', 'A scope list, plus an acceptance test the client runs within 10 business days.'],
    ['When and how much?', '¥1.0M a month, paid within 30 days of each invoice.'],
    ['How do we get out?', '1 year, renews unless cancelled 3 months ahead. Either side may end it for a serious breach.'],
    ['What if it breaks?', 'Defects found in 6 months are fixed free. Uptime target: 99.9% a month.'],
    ['What if the damage is huge?', 'Total liability is capped at the fees of the last 12 months.'],
    ['What if secrets leak?', 'Use data only for this contract. Report a breach within 24 hours.'],
    ['Who owns the work?', 'The client owns the deliverables; the vendor keeps its own tools and know-how.'],
    ['Which law, which court?', 'Japanese law; the Tokyo District Court decides disputes.']
  ];
  var anRows = CL.map(function (t, k) { return '<div class="titlaw-row" id="titlaw-an-r' + k + '"><span>' + t + '</span><i>' + (k + 1) + '</i></div>'; }).join('');
  var anIds = CL.map(function (t, k) { return 'titlaw-an-r' + k; }).join(' ');
  var anAll = 'titlaw-an-doc titlaw-an-q titlaw-an-bars titlaw-an-moral';
  var anPaint = K.painter(anAll);
  var anQ = function (a, k) {
    a.set('titlaw-an-q', '<div class="hd">What if… <b>' + (k + 1) + ' / 9</b></div><div class="titlaw-big">' + WHAT[k][0] + '</div><div class="titlaw-sm">' + WHAT[k][1] + '</div>');
  };
  var anHi = function (a, upto) {
    CL.forEach(function (t, k) { st(a, 'titlaw-an-r' + k, k < upto ? 'ok' : k === upto ? 'on' : 'dim'); });
  };
  var anBars = function (a, on) {
    a.css('titlaw-an-b0', 'width', on ? '100%' : '0%'); a.css('titlaw-an-b1', 'width', on ? Math.round(RECOVER / CLAIM * 100) + '%' : '0%');
    a.css('titlaw-an-b0-l', 'left', Math.round(CAP / CLAIM * 100) + '%'); a.css('titlaw-an-b0-l', 'opacity', on ? '1' : '0');
  };
  var anStep = function (k, line, say, extra) {
    return { line: line, say: say, run: function (a) {
      anPaint(a, 'titlaw-an-doc titlaw-an-q' + (extra ? ' titlaw-an-bars' : ''));
      anHi(a, k); anQ(a, k); anBars(a, !!extra);
    }, wait: 3400 };
  };
  S.push({
    level: 'core', id: 'contract-anatomy', title: 'Anatomy of an IT Contract', pillar: 'Contracts', file: 'contract-anatomy.md',
    tag: 'Nine clauses carry most IT contracts. Each one answers a <b>“what if?”</b> before it happens.',
    code: an.code,
    html:
      card('titlaw-an-doc', 20, 14, 340, 'Service Agreement · Kumo Apps ↔ Sora Bakery', anRows, 'gray') +
      I('titlaw-an-q', 384, 14, '', { w: 396, cls: 'card blue hidden' }) +
      card('titlaw-an-bars', 384, 214, 396, 'A ¥30.0M loss meets the cap',
        K.bar('titlaw-an-b0', 'loss', yen(CLAIM)) + K.bar('titlaw-an-b1', 'recoverable', yen(RECOVER)) +
        '<div class="titlaw-cap">cap = ¥1.0M × 12 months = ¥12.0M · client carries ¥18.0M</div>', 'red') +
      K.moral('titlaw-an-moral', 'Every clause is a problem solved in advance'),
    steps: [
      anStep(0, an.at('t', 't2', 'h1', 'c1'), 'A contract is a list of answers to future questions. Clause 1 fixes <b>who</b> is bound and what the key words mean.'),
      anStep(1, an.at('c2'), 'Most IT disputes are about <b>“done”</b>. A clear scope plus an acceptance test (検収) settles it.'),
      anStep(2, an.at('c3'), '<b>Price and payment</b>: how much, when the invoice is due, and what happens if it is late.'),
      anStep(3, an.at('c4'), '<b>Term and termination</b>: how long it runs, how it renews, and how each side can leave.'),
      anStep(4, an.at('c5'), '<b>Warranty and service levels</b> say what quality is promised and what happens when it fails.'),
      anStep(5, an.at('c6', 'h2', 'cap'), 'A ¥30.0M loss meets a <b>cap</b> of 12 months of fees: only ¥12.0M can be claimed. The client carries ¥18.0M.', true),
      anStep(6, an.at('c7'), '<b>Confidentiality and data</b>: what may be used, for what, and how fast a leak must be reported.'),
      anStep(7, an.at('c8'), '<b>Intellectual property</b>: who owns the code and documents made under the contract.'),
      anStep(8, an.at('c9'), '<b>Governing law and disputes</b>: which country’s law applies and which court or arbitration decides.'),
      { line: an.at('h3', 'tk'), say: 'Read every clause as a <b>future problem</b>: if it happened tomorrow, would this text tell you what to do?', run: function (a) {
        anPaint(a, 'titlaw-an-doc titlaw-an-q titlaw-an-moral'); anHi(a, 9); anBars(a, false);
        a.set('titlaw-an-q', '<div class="hd">Checklist</div><div class="titlaw-big">9 of 9 clauses read</div><div class="titlaw-sm">Each one answers a “what if?” before it happens.</div>');
      }, wait: 3400 }
    ]
  });
  if (anIds.split(' ').length !== 9) throw new Error('contract-anatomy: clauses');

  /* ======================= 3. IP for Software ======================= */
  var ip = K.notes('ip-basics', [
    ['t', '# IP for Software'],
    ['t2', 'Four tools protect four kinds of asset'],
    '',
    ['h1', '# The four tools'],
    ['cr', '- Copyright: automatic; protects the expression'],
    ['pa', '- Patent: apply and pass examination'],
    ['tm', '- Trademark: register the name and logo'],
    ['ts', '- Trade secret: keep it secret, and manage it'],
    '',
    ['h2', '# How long'],
    ['tl', '- Copyright 70 yrs · patent 20 · trademark 10, renewable'],
    '',
    ['h3', '# Who owns new code'],
    ['em', '- Employee at work: usually the company'],
    ['co', '- Contractor: the contractor, unless assigned'],
    '',
    ['h4', '# Takeaway'],
    ['tk', '- Know what you own, and get it in writing']
  ]);
  var IPX = [20, 215, 410, 605], IPW = 175;
  var IPC = [
    ['Copyright', 'Automatic when created', 'author’s life + 70 yrs', 'blue'],
    ['Patent', 'Apply + examination', '20 yrs from filing', 'purple'],
    ['Trademark', 'Register it', '10 yrs, renewable', 'amber'],
    ['Trade secret', 'Keep it secret', 'while it stays secret', 'green']
  ];
  var ASSETS = ['source code', 'route algorithm', 'name and logo', 'pricing model'];
  var A0 = [[134, 48], [272, 48], [420, 48], [560, 48]];
  if (IPC.length !== 4 || ASSETS.length !== 4 || IPX[3] + IPW > 790) throw new Error('ip-basics: layout');
  var ipHtml = card('titlaw-ip-prod', 110, 8, 580, 'Kumo Booking: what is worth protecting?', '<div style="height:36px"></div>', 'gray');
  IPC.forEach(function (c, k) {
    ipHtml += I('titlaw-ip-c' + k, IPX[k], 106, '<div class="hd">' + c[0] + '</div><div class="titlaw-sm">' + c[1] + '</div>' +
      '<div class="titlaw-row" id="titlaw-ip-t' + k + '"><span>' + c[2] + '</span></div>', { w: IPW, cls: 'card titlaw-ipcol ' + c[3] + ' hidden' });
  });
  ASSETS.forEach(function (t, k) {
    ipHtml += I('titlaw-ip-a' + k, A0[k][0], A0[k][1], '<span class="chip ' + IPC[k][3] + '">' + t + '</span>', { w: 130, cls: 'hidden' });
  });
  ipHtml += card('titlaw-ip-own', 20, 250, 760, 'Who owns new code?',
    row('titlaw-ip-o1', 'Employee, as part of the job → usually the company is the author (work for hire)') +
    row('titlaw-ip-o2', 'Contractor → the contractor owns it, unless the contract transfers it') +
    row('titlaw-ip-o3', 'Fix: an assignment clause in the contract, signed before work starts'), 'gray') +
    K.moral('titlaw-ip-moral', 'Know which tool protects what, and get ownership in writing');
  var ipAll = 'titlaw-ip-prod titlaw-ip-c0 titlaw-ip-c1 titlaw-ip-c2 titlaw-ip-c3 titlaw-ip-a0 titlaw-ip-a1 titlaw-ip-a2 titlaw-ip-a3 titlaw-ip-own titlaw-ip-moral';
  var ipPaint = K.painter(ipAll);
  /* place assets: the first n moved into their columns, the rest on the product card */
  var ipPlace = function (a, n) {
    ASSETS.forEach(function (t, k) {
      if (k < n) a.move('titlaw-ip-a' + k, IPX[k] + 14, 216); else a.move('titlaw-ip-a' + k, A0[k][0], A0[k][1]);
    });
  };
  var ipCols = function (n) { var o = []; for (var k = 0; k < n; k++) o.push('titlaw-ip-c' + k); return o.join(' '); };
  var ipBase = 'titlaw-ip-prod titlaw-ip-a0 titlaw-ip-a1 titlaw-ip-a2 titlaw-ip-a3';
  var ipTerms = function (a, on) { a.css('titlaw-ip-t0 titlaw-ip-t1 titlaw-ip-t2 titlaw-ip-t3', 'visibility', on ? 'visible' : 'hidden'); st(a, 'titlaw-ip-t0 titlaw-ip-t1 titlaw-ip-t2 titlaw-ip-t3', on ? 'on' : ''); };
  S.push({
    level: 'core', id: 'ip-basics', title: 'IP for Software', pillar: 'IP', file: 'ip-basics.md',
    tag: 'Copyright, patents, trademarks and trade secrets each protect a different part of a product, and <b>ownership</b> needs a contract.',
    code: ip.code,
    html: ipHtml,
    steps: [
      { line: ip.at('t', 't2'), say: 'Kumo’s booking product has four valuable parts. <b>Intellectual property</b> (IP) law offers a different tool for each.', run: function (a) {
        ipPaint(a, ipBase); ipPlace(a, 0); ipTerms(a, false);
      }, wait: 3200 },
      { line: ip.at('h1', 'cr'), say: '<b>Copyright</b> arises automatically when code is written. It protects the expression (the code itself), not the idea behind it.', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(1)); ipPlace(a, 1); ipTerms(a, false);
      }, wait: 3600 },
      { line: ip.at('pa'), say: 'A new, inventive technical method can get a <b>patent</b>, but only after an application and examination. In Japan, software inventions can qualify.', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(2)); ipPlace(a, 2); ipTerms(a, false);
      }, wait: 3800 },
      { line: ip.at('tm'), say: 'The product name and logo are protected by a <b>trademark</b>, registered (in Japan, with the Japan Patent Office) for the goods and services it covers.', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(3)); ipPlace(a, 3); ipTerms(a, false);
      }, wait: 3800 },
      { line: ip.at('ts'), say: 'The pricing model is a <b>trade secret</b>: protected only while it is kept secret, managed as secret, and useful.', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(4)); ipPlace(a, 4); ipTerms(a, false);
      }, wait: 3600 },
      { line: ip.at('h2', 'tl'), say: '<b>How long</b> each lasts: copyright for the author’s life plus 70 years in Japan, a patent 20 years from filing, a trademark 10 years and renewable.', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(4)); ipPlace(a, 4); ipTerms(a, true);
      }, wait: 4000 },
      { line: ip.at('h3', 'em'), say: 'Who owns new code? Code written by an <b>employee</b> as part of the job usually belongs to the company (work for hire).', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(4) + ' titlaw-ip-own'); ipPlace(a, 4); ipTerms(a, true);
        st(a, 'titlaw-ip-o1', 'ok'); st(a, 'titlaw-ip-o2 titlaw-ip-o3', 'dim'); tone(a, 'titlaw-ip-own', 'gray');
      }, wait: 3600 },
      { line: ip.at('co'), say: 'Code written by an outside <b>contractor</b> stays with the contractor unless the contract transfers it. Paying for it is not enough.', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(4) + ' titlaw-ip-own'); ipPlace(a, 4); ipTerms(a, true);
        st(a, 'titlaw-ip-o1', 'ok'); st(a, 'titlaw-ip-o2', 'bad'); st(a, 'titlaw-ip-o3', 'dim'); tone(a, 'titlaw-ip-own', 'red');
      }, wait: 3800 },
      { line: ip.at('h4', 'tk'), say: 'The fix is an <b>assignment clause</b>, signed before work starts. Know which tool protects what, and get ownership in writing.', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(4) + ' titlaw-ip-own titlaw-ip-moral'); ipPlace(a, 4); ipTerms(a, true);
        st(a, 'titlaw-ip-o1', 'ok'); st(a, 'titlaw-ip-o2', 'warn'); st(a, 'titlaw-ip-o3', 'ok'); tone(a, 'titlaw-ip-own', 'green');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'contract-basics': {
      facts: [['Offer', 'Clear terms made with the intent to be bound if accepted'], ['Acceptance', 'Agreeing to exactly the terms offered'],
        ['Counter-offer', 'A reply that changes the terms; it ends the original offer'], ['Consideration', 'Common-law need for each side to give something of value; Japanese law does not require it'],
        ['Breach', 'Failing to do what the contract says']],
      pitfalls: ['Treating a “yes, but…” reply as acceptance: it is a new offer.', 'Starting work on an e-mail thread with no agreed scope or price.',
        'Thinking an oral deal is never binding: in Japan it often is, it is just hard to prove.'],
      uses: ['Purchase orders and order confirmations (注文書・注文請書) in Japanese IT deals.', 'Click-to-accept online terms for SaaS products.'],
      interview: [{ q: 'When is a contract formed?', a: 'When an offer is accepted on the same terms. In Japan no written form is needed for most contracts; writing is mainly proof. Common law also requires consideration.' }]
    },
    'contract-anatomy': {
      facts: [['Scope', 'What is and is not included'], ['Acceptance (検収)', 'The client’s test that confirms the work is done'],
        ['Liability cap', 'The most one side can be made to pay'], ['Governing law', 'Which country’s law interprets the contract'],
        ['Auto-renewal', 'The contract continues unless someone cancels in time']],
      pitfalls: ['Skipping the boilerplate at the end: caps, law and courts live there.', 'A scope with no acceptance test, so “done” is never clear.',
        'Missing a renewal notice date and being locked in for another year.'],
      uses: ['A first-read checklist for any vendor contract.', 'Building a clause library for your team’s standard terms.'],
      interview: [{ q: 'Which clauses do you check first in a vendor contract?', a: 'Scope and acceptance, price, term and exit, the liability cap, data and confidentiality, IP, and governing law. Each answers what happens when something goes wrong.' }]
    },
    'ip-basics': {
      facts: [['Copyright (著作権)', 'Automatic; protects expression such as code, not ideas'], ['Patent (特許)', 'Granted after examination; 20 years from filing'],
        ['Trademark (商標)', 'Registered names and logos; 10 years, renewable'], ['Trade secret (営業秘密)', 'Secret, useful, not public, and managed as secret'],
        ['Work for hire (職務著作)', 'Work made by employees in their job, owned by the employer when the law’s conditions are met']],
      pitfalls: ['Assuming paying a contractor means you own the code.', 'Calling something a trade secret but sharing it freely with no NDA or access control.',
        'Using a product name without checking existing trademarks.'],
      uses: ['IP clauses in development contracts.', 'Due diligence when buying a software company.'],
      interview: [{ q: 'A freelancer wrote our app. Do we own the code?', a: 'Not automatically. Copyright stays with the author unless a written contract assigns it. Check the contract, and fix it with an assignment if needed.' }]
    }
  });
})();
