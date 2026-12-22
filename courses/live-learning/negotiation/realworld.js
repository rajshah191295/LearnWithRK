/* Negotiation track — Real world lessons (level 'pro'): salary & offers, vendor & contract deals,
 * closing & writing the agreement.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed ng4-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var money = function (v) { return '$' + r1(v) + 'k'; };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, tag) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('negotiation realworld ' + tag + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="ng4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ng4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="ng4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ng4-eye" cx="27" cy="18.5" r="1.8"/><circle class="ng4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ng4-mo ng4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ng4-mo ng4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ng4-mo ng4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'ng4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'ng4-hap ng4-sad'); if (m) a.add(id, 'ng4-' + m); };
  /* speech bubbles: the left one points at the left person, the right one at the right person */
  var FL = { x: 40, y: 296 }, FR = { x: 696, y: 296 };
  var bubL = function (id, cls) { return I(id, 116, 300, '', { w: 280, cls: 'ng4-bub ng4-l ' + (cls || 'blue') + ' hidden' }); };
  var bubR = function (id, cls) { return I(id, 404, 300, '', { w: 280, cls: 'ng4-bub ng4-r ' + (cls || 'purple') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="ng4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Salary & offers ======================= */
  var slCode = [
    '# Before you answer',
    '- Thank them; ask for time to review (1–2 days)',
    '- Get the whole offer in writing first',
    '',
    '# Know your numbers',
    '- Market range: 3+ sources (surveys, peers, ads)',
    '- BATNA: your best option if you say no',
    '- Walk-away: the lowest deal you would accept',
    '- Target: ambitious but defensible',
    '',
    '# Make the ask',
    '- Enthusiasm first: “I’m excited to join”',
    '- One number + a reason: “Based on…”',
    '- Then pause — let them answer',
    '',
    '# Negotiate the package',
    '- Base, signing bonus, equity, bonus %',
    '- Start date, remote days, title, learning budget',
    '- Trade: “If base is capped, could we…?”',
    '',
    '# Close it cleanly',
    '- Compare first-year value with your BATNA',
    '- Confirm every item by email',
    '- Accept once — then stop negotiating'
  ];
  var slAt = finder(slCode, 'salary');
  /* all money in $k per year */
  var SL = { OFFER: 90, BATNA: 88, WALK: 94, TARGET: 106, CAP: 100 };
  var SL_SRC = [['Salary survey', '2026 report', 92, 108], ['Peers', '2 people, same role', 95, 105], ['Job ads', '6 similar roles', 88, 112]];
  var SL_MID = Math.round(SL_SRC.reduce(function (s, r) { return s + (r[2] + r[3]) / 2; }, 0) / SL_SRC.length);
  var SL_LO = Math.min.apply(null, SL_SRC.map(function (r) { return r[2]; }));
  var SL_HI = Math.max.apply(null, SL_SRC.map(function (r) { return r[3]; }));
  /* package agreed: base (capped), one-time signing bonus, yearly learning budget */
  var SL_BASE = SL.CAP, SL_SIGN = 8, SL_LEARN = 2;
  var SL_Y1 = SL_BASE + SL_SIGN + SL_LEARN, SL_Y2 = SL_BASE + SL_LEARN;
  if (SL_MID !== 100 || SL_LO !== 88 || SL_HI !== 112) throw new Error('salary-negotiation: market data');
  if (!(SL.BATNA < SL.WALK && SL.OFFER < SL.WALK && SL.WALK <= SL.CAP && SL.TARGET > SL.CAP)) throw new Error('salary-negotiation: numbers');
  if (SL_Y1 !== 110 || SL_Y2 !== 102 || SL_Y2 < SL.WALK) throw new Error('salary-negotiation: package');
  /* the range bar: $80k..$115k over x 40..640 */
  var SL_X0 = 40, SL_W = 600, SL_MIN = 80, SL_MAX = 115, SL_BY = 234;
  var slX = function (v) { return Math.round(SL_X0 + (v - SL_MIN) / (SL_MAX - SL_MIN) * SL_W); };
  /* markers: [key, label, value, up/dn, tone] */
  var SL_MK = [
    ['o', 'first offer', SL.OFFER, 'up', 'amber'],
    ['m', 'market mid', SL_MID, 'up', 'blue'],
    ['t', 'your target', SL.TARGET, 'up', 'green'],
    ['b', 'BATNA: stay', SL.BATNA, 'dn', 'gray'],
    ['w', 'walk-away', SL.WALK, 'dn', 'red'],
    ['c', 'their cap', SL.CAP, 'dn', 'purple']
  ];
  var slMk = function (m) {
    var x = slX(m[2]), up = m[3] === 'up';
    return I('ng4-s-mk-' + m[0], x - 50, up ? SL_BY - 44 : SL_BY + 24, '<small>' + m[1] + '</small><b>' + money(m[2]) + '</b>', { w: 100, h: 30, cls: 'ng4-mk ng4-' + m[3] + ' ' + m[4] + ' hidden' });
  };
  var SL_PKG = [
    ['Base', money(SL_BASE), 'was ' + money(SL.OFFER), 'blue'],
    ['Signing bonus', money(SL_SIGN), 'one-time', 'green'],
    ['Learning', money(SL_LEARN) + ' / yr', 'courses, books', 'green'],
    ['Remote', '2 days / wk', 'in writing', 'purple'],
    ['Start date', '1 June', 'time for notice', 'amber']
  ];
  var SL_BARS = [
    ['BATNA · current job', SL.BATNA, 'gray'],
    ['First offer', SL.OFFER, 'amber'],
    ['Final · year 1', SL_Y1, 'green'],
    ['Final · from year 2', SL_Y2, 'blue']
  ];
  var SL_BMAX = 120, SL_TRACK = 300;
  var SL_ALL = ['ng4-s-maya', 'ng4-s-ken', 'ng4-s-bm', 'ng4-s-bk', 'ng4-s-offer', 'ng4-s-res', 'ng4-s-bar', 'ng4-s-zopa',
    'ng4-s-pkg', 'ng4-s-cmp', 'ng4-s-mail', 'ng4-s-moral'].concat(SL_MK.map(function (m) { return 'ng4-s-mk-' + m[0]; }));
  var SL_P = 'ng4-s-maya ng4-s-ken ';
  var slMk$ = function (keys) { return keys.split('').map(function (k) { return 'ng4-s-mk-' + k; }).join(' '); };
  var slBars = function (a, on) { SL_BARS.forEach(function (b, k) { a.css('ng4-s-b' + k, 'width', (on ? Math.round(b[1] / SL_BMAX * SL_TRACK) : 0) + 'px'); }); };
  var slMood = function (a, m, k) { mood(a, 'ng4-s-maya', m); mood(a, 'ng4-s-ken', k); };
  S.push({
    level: 'pro', id: 'salary-negotiation', title: 'Negotiating Salary & Offers', pillar: 'Careers', file: 'job-offer.md',
    tag: 'Know your <b>numbers</b>, ask with a <b>reason</b>, and negotiate the whole package — then confirm it in writing.',
    code: slCode.join('\n'),
    html: fig('ng4-s-maya', FL.x, FL.y, 'Maya', 'candidate · you', 'blue') +
      fig('ng4-s-ken', FR.x, FR.y, 'Ken', 'recruiter · ShopCo', 'purple') +
      bubL('ng4-s-bm', 'blue') + bubR('ng4-s-bk', 'purple') +
      I('ng4-s-offer', 40, 16, '<div class="hd">Offer · ShopCo</div>' +
        li('Role: Senior Data Analyst') + li('Base salary: <b>' + money(SL.OFFER) + '</b> / year') + li('Bonus, extras: <i>none listed</i>'), { w: 250, cls: 'card amber hidden' }) +
      I('ng4-s-res', 310, 16, '<div class="hd">Market research · same role, same city</div>' +
        SL_SRC.map(function (r) { return li('<b>' + r[0] + '</b> <span class="ng4-mut">' + r[1] + '</span><span class="ng4-num">' + money(r[2]) + '–' + money(r[3]) + '</span>'); }).join('') +
        li('Middle of the three ranges <span class="ng4-num">≈ ' + money(SL_MID) + '</span>', 'ng4-yes'), { w: 330, cls: 'card blue hidden' }) +
      I('ng4-s-bar', SL_X0, SL_BY, '<span class="ng4-end ng4-e0">' + money(SL_MIN) + '</span><span class="ng4-end ng4-e1">' + money(SL_MAX) + '</span>', { w: SL_W, h: 10, cls: 'ng4-scale hidden' }) +
      I('ng4-s-zopa', slX(SL.WALK), SL_BY - 6, '<span>ZOPA</span>', { w: slX(SL.CAP) - slX(SL.WALK), h: 22, cls: 'ng4-zopa hidden' }) +
      SL_MK.map(slMk).join('') +
      I('ng4-s-pkg', 40, 16, '<div class="hd">The package · not just base</div><div class="ng4-tiles">' + SL_PKG.map(function (t) {
        return '<div class="ng4-tile ' + t[3] + '"><small>' + t[0] + '</small><b>' + t[1] + '</b><em>' + t[2] + '</em></div>';
      }).join('') + '</div>', { w: 600, cls: 'card green hidden' }) +
      I('ng4-s-cmp', 40, 150, '<div class="hd">Value per year · compared with your BATNA</div>' + SL_BARS.map(function (b, k) {
        return '<div class="ng4-bar"><span class="ng4-bn">' + b[0] + '</span><span class="ng4-bt"><i id="ng4-s-b' + k + '" class="' + b[2] + '"></i></span><b>' + money(b[1]) + '</b></div>';
      }).join(''), { w: 600, cls: 'card gray hidden' }) +
      I('ng4-s-mail', 40, 16, '<div class="ng4-mailh"><span>To: Ken (ShopCo)</span><span>Subject: Offer — confirming what we agreed</span></div>' +
        '<div class="ng4-p">Hi Ken, thank you for today. To confirm:</div>' +
        li('Base salary <b>' + money(SL_BASE) + '</b> / year') +
        li('Signing bonus <b>' + money(SL_SIGN) + '</b>, paid with the first salary') +
        li('Learning budget <b>' + money(SL_LEARN) + '</b> / year · remote <b>2 days</b> a week') +
        li('Start date <b>1 June</b>') +
        '<div class="ng4-p">Could you send the updated offer letter? I’m happy to sign it.</div>', { w: 600, cls: 'ng4-mail hidden' }) +
      moral('ng4-s-moral', 'Know your walk-away, ask with a reason, trade on the package, get it in writing'),
    steps: [
      { line: slAt('Thank them', 'Get the whole offer'), say: 'The offer arrives. Don’t answer on the spot: <b>thank them</b>, show you are pleased, and ask for the <b>full offer in writing</b>.', run: function (a) {
        a.text('ng4-s-bk', 'We’d love you to join ShopCo! The offer is <b>' + money(SL.OFFER) + '</b> base.');
        a.text('ng4-s-bm', 'Thank you — I’m really pleased! Could you send the full offer in writing? I’ll reply by Thursday.');
        paint(a, SL_ALL, SL_P + 'ng4-s-offer ng4-s-bm ng4-s-bk');
        slMood(a, 'hap', 'hap');
      }, wait: 3800 },
      { line: slAt('Market range'), say: 'Research the <b>market range</b> from at least three sources. Here the middle is about <b>' + money(SL_MID) + '</b> — the offer is low.', run: function (a) {
        paint(a, SL_ALL, SL_P + 'ng4-s-offer ng4-s-res ng4-s-bar ' + slMk$('om'));
        slMood(a, null, null);
      }, wait: 3800 },
      { line: slAt('BATNA:', 'Walk-away:', 'Target:'), say: 'Now your own numbers: <b>BATNA</b> (stay at ' + money(SL.BATNA) + '), a <b>walk-away</b> of ' + money(SL.WALK) + ' and an ambitious <b>target</b> of ' + money(SL.TARGET) + '.', run: function (a) {
        paint(a, SL_ALL, SL_P + 'ng4-s-offer ng4-s-res ng4-s-bar ' + slMk$('omtbw'));
        slMood(a, null, null);
      }, wait: 4000 },
      { line: slAt('Enthusiasm first', 'One number'), say: 'Make the ask: <b>enthusiasm</b> first, then <b>one number</b> with a <b>reason</b> the other side can repeat to their boss.', run: function (a) {
        a.text('ng4-s-bm', 'I’m excited to join. Based on market data for this role and my pricing-project results, I’m asking for <b>' + money(SL.TARGET) + '</b>.');
        paint(a, SL_ALL, SL_P + 'ng4-s-offer ng4-s-res ng4-s-bar ng4-s-bm ' + slMk$('omtbw'));
        slMood(a, 'hap', null);
      }, wait: 4000 },
      { line: slAt('Then pause'), say: 'Then <b>stop talking</b>. Ken reveals the band’s cap: the <b>ZOPA</b> is ' + money(SL.WALK) + '–' + money(SL.CAP) + ' on base.', run: function (a) {
        a.text('ng4-s-bm', '<i>(pauses and waits)</i>');
        a.text('ng4-s-bk', 'I hear you. Our band for this level tops out at <b>' + money(SL.CAP) + '</b> base.');
        paint(a, SL_ALL, SL_P + 'ng4-s-offer ng4-s-res ng4-s-bar ng4-s-zopa ng4-s-bm ng4-s-bk ' + slMk$('omtbwc'));
        slMood(a, null, null);
      }, wait: 4000 },
      { line: slAt('Base, signing', 'Start date, remote', 'Trade:'), say: 'Base is capped, so <b>trade</b> on the rest of the package: a signing bonus, learning budget, remote days, start date.', run: function (a) {
        a.text('ng4-s-bm', 'If base is capped at ' + money(SL.CAP) + ', could we add a <b>signing bonus</b> and a learning budget?');
        a.text('ng4-s-bk', 'Yes — I can do <b>' + money(SL_SIGN) + '</b> up front and ' + money(SL_LEARN) + ' a year for learning.');
        paint(a, SL_ALL, SL_P + 'ng4-s-pkg ng4-s-bm ng4-s-bk');
        slBars(a, false);
        slMood(a, 'hap', 'hap');
      }, wait: 4000 },
      { line: slAt('Compare first-year'), say: 'Compare with your BATNA: year 1 is worth <b>' + money(SL_Y1) + '</b>, and ' + money(SL_Y2) + ' after that — both above your walk-away.', run: function (a) {
        paint(a, SL_ALL, SL_P + 'ng4-s-pkg ng4-s-cmp');
        slBars(a, true);
        slMood(a, 'hap', null);
      }, wait: 4000 },
      { line: slAt('Confirm every item'), say: 'Confirm <b>every item by email</b> the same day — memories differ, and the recruiter needs it for approval anyway.', run: function (a) {
        a.text('ng4-s-bk', 'Thanks Maya — I’ll get the updated letter approved.');
        paint(a, SL_ALL, SL_P + 'ng4-s-mail ng4-s-bk');
        slMood(a, null, 'hap');
      }, wait: 3800 },
      { line: slAt('Accept once'), say: 'When the letter matches, <b>accept once</b> and stop negotiating. Start the relationship on good terms.', run: function (a) {
        a.text('ng4-s-bm', 'The letter matches — I’m happy to accept. See you on 1 June!');
        paint(a, SL_ALL, SL_P + 'ng4-s-mail ng4-s-bm ng4-s-moral');
        slMood(a, 'hap', 'hap');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Vendor & contract negotiation ======================= */
  var vnCode = [
    '# Prepare',
    '- Must-haves vs nice-to-haves',
    '- Get a second quote: it is your BATNA',
    '- Compare total cost over 3 years (TCO)',
    '',
    '# Levers beyond price',
    '- Term length and volume',
    '- Payment timing (prepay, net 30 / 60)',
    '- Renewal cap: limit yearly increases',
    '- Setup fees, training, support level',
    '',
    '# Trade, don’t give',
    '- “If we commit to 3 years, then…”',
    '- Every give gets a get',
    '',
    '# Protect yourself',
    '- SLA with service credits',
    '- Exit clause and data export',
    '- Liability and security terms',
    '',
    '# Keep it a partnership',
    '- The vendor must win too',
    '- Name owners and a review date'
  ];
  var vnAt = finder(vnCode, 'vendor');
  /* quotes in $k: yearly price, one-time setup, yearly increase */
  var VN_Q = [
    { n: 'CloudNest', price: 40, setup: 10, up: 0.10, note: 'all must-haves ✓ · mobile app ✓', t: 'purple' },
    { n: 'Datawise', price: 36, setup: 20, up: 0.05, note: 'all must-haves ✓ · no mobile app', t: 'gray' }
  ];
  var tco = function (price, setup, up) { var s = setup; for (var y = 0; y < 3; y++) s += price * Math.pow(1 + up, y); return r1(s); };
  var VN_TA = tco(VN_Q[0].price, VN_Q[0].setup, VN_Q[0].up);
  var VN_TB = tco(VN_Q[1].price, VN_Q[1].setup, VN_Q[1].up);
  /* trades: [we give, we get] — applied to CloudNest */
  var VN_TR = [['a 3-year term', 'renewal cap 3% / yr'], ['annual prepay', '5% off the price'], ['be a reference customer', 'setup fee waived']];
  var VN_NEW = { price: VN_Q[0].price * 0.95, setup: 0, up: 0.03 };
  var VN_TN = tco(VN_NEW.price, VN_NEW.setup, VN_NEW.up);
  if (VN_TA !== 142.4 || VN_TB !== 133.5 || VN_TN !== 117.5 || r1(VN_TA - VN_TN) !== 24.9) throw new Error('vendor-negotiation: TCO data');
  if (!(VN_Q[1].price < VN_Q[0].price && VN_TN < VN_TB)) throw new Error('vendor-negotiation: story');
  var VN_ROWS = [['CloudNest · as quoted', VN_TA, 'purple'], ['Datawise · BATNA', VN_TB, 'gray'], ['CloudNest · negotiated', VN_TN, 'green']];
  var VN_BMAX = 150, VN_TRACK = 300;
  var VN_LEV = [['Price', 'list vs discount'], ['Term', '1 or 3 years'], ['Payment', 'prepay · net 30 / 60'], ['Renewal cap', 'max yearly increase'], ['Setup & training', 'fees, hours'], ['SLA & exit', 'credits, data export']];
  var VN_CL = [
    ['Price', money(VN_NEW.price) + ' / yr, prepaid · renewal cap 3% · setup $0'],
    ['SLA', '99.9% uptime, measured monthly'],
    ['Service credits', '10% of the monthly fee for each miss'],
    ['Exit', 'we may leave if the SLA is missed 3 months running'],
    ['Data export', 'full export, standard format, within 30 days'],
    ['Security', 'yearly security review · data stays in region'],
    ['Owners', 'CloudNest account manager + ShopCo IT lead · quarterly review']
  ];
  var VN_ALL = ['ng4-v-sam', 'ng4-v-lina', 'ng4-v-bs', 'ng4-v-bl', 'ng4-v-req', 'ng4-v-q0', 'ng4-v-q1', 'ng4-v-tco', 'ng4-v-lev', 'ng4-v-tr', 'ng4-v-cl', 'ng4-v-moral'];
  var VN_P = 'ng4-v-sam ng4-v-lina ';
  /* bars: n = how many rows are filled (rows beyond n are faded, width 0) */
  var vnBars = function (a, n) {
    VN_ROWS.forEach(function (r, k) {
      a.css('ng4-v-b' + k, 'width', (k < n ? Math.round(r[1] / VN_BMAX * VN_TRACK) : 0) + 'px');
      if (k < n) a.rm('ng4-v-r' + k, 'ng4-off'); else a.add('ng4-v-r' + k, 'ng4-off');
    });
  };
  var vnTrades = function (a, n) { range(VN_TR.length).forEach(function (k) { if (k < n) a.rm('ng4-v-t' + k, 'ng4-off'); else a.add('ng4-v-t' + k, 'ng4-off'); }); };
  var vnMood = function (a, s, l) { mood(a, 'ng4-v-sam', s); mood(a, 'ng4-v-lina', l); };
  S.push({
    level: 'pro', id: 'vendor-negotiation', title: 'Vendor & Contract Negotiation', pillar: 'Business', file: 'vendor-deal.md',
    tag: 'Compare the <b>total cost</b>, keep a second quote as your BATNA, <b>trade</b> levers — and protect yourself in the contract.',
    code: vnCode.join('\n'),
    html: fig('ng4-v-sam', FL.x, FL.y, 'Sam', 'buyer · ShopCo', 'blue') +
      fig('ng4-v-lina', FR.x, FR.y, 'Lina', 'sales · CloudNest', 'purple') +
      bubL('ng4-v-bs', 'blue') + bubR('ng4-v-bl', 'purple') +
      I('ng4-v-req', 40, 16, '<div class="hd">What ShopCo needs · new support-desk software</div><div class="ng4-cols">' +
        '<div><div class="ng4-cap">Must-haves</div>' + li('Single sign-on (SSO)') + li('99.9% uptime') + li('Export all our data, any time') + '</div>' +
        '<div><div class="ng4-cap">Nice-to-haves</div>' + li('Mobile app') + li('Custom reports') + '</div></div>', { w: 600, cls: 'card blue hidden' }) +
      VN_Q.map(function (q, k) {
        return I('ng4-v-q' + k, 40 + k * 310, 16, '<div class="hd">Quote · ' + q.n + '</div>' +
          li('Price <span class="ng4-num">' + money(q.price) + ' / yr</span>') +
          li('Setup fee <span class="ng4-num">' + money(q.setup) + '</span>') +
          li('Yearly increase <span class="ng4-num">up to ' + Math.round(q.up * 100) + '%</span>') +
          '<div class="ng4-note">' + q.note + '</div>', { w: 290, cls: 'card ' + q.t + ' hidden' });
      }).join('') +
      I('ng4-v-tco', 40, 170, '<div class="hd">Total cost over 3 years · setup + 3 yearly fees</div>' + VN_ROWS.map(function (r, k) {
        return '<div class="ng4-bar" id="ng4-v-r' + k + '"><span class="ng4-bn">' + r[0] + '</span><span class="ng4-bt"><i id="ng4-v-b' + k + '" class="' + r[2] + '"></i></span><b>' + money(r[1]) + '</b></div>';
      }).join(''), { w: 600, cls: 'card gray hidden' }) +
      I('ng4-v-lev', 40, 16, '<div class="hd">Levers beyond price</div><div class="ng4-grid">' + VN_LEV.map(function (l) {
        return '<div class="ng4-lev"><b>' + l[0] + '</b><small>' + l[1] + '</small></div>';
      }).join('') + '</div>', { w: 600, cls: 'card amber hidden' }) +
      I('ng4-v-tr', 40, 16, '<div class="hd">Trade, don’t give · every give gets a get</div>' + VN_TR.map(function (t, k) {
        return '<div class="ng4-trade" id="ng4-v-t' + k + '"><span class="ng4-give">we give: <b>' + t[0] + '</b></span><i>⇄</i><span class="ng4-get">we get: <b>' + t[1] + '</b></span></div>';
      }).join(''), { w: 600, cls: 'card green hidden' }) +
      I('ng4-v-cl', 40, 16, '<div class="hd">Contract checklist · write it down before you sign</div>' + VN_CL.map(function (c) {
        return '<div class="ng4-kv"><span>' + c[0] + '</span><b>' + c[1] + '</b></div>';
      }).join(''), { w: 600, cls: 'card purple hidden' }) +
      moral('ng4-v-moral', 'Compare total cost, keep a real alternative, trade every give for a get'),
    steps: [
      { line: vnAt('Must-haves'), say: 'Sam is buying support-desk software for ShopCo. First, split <b>must-haves</b> from <b>nice-to-haves</b> — so you know what you can trade away.', run: function (a) {
        a.text('ng4-v-bs', 'Before we talk to anyone: what do we <b>really</b> need?');
        paint(a, VN_ALL, VN_P + 'ng4-v-req ng4-v-bs');
        vnBars(a, 0); vnMood(a, null, null);
      }, wait: 3800 },
      { line: vnAt('Get a second quote'), say: 'Get <b>two real quotes</b>. Datawise looks cheaper per year — and it is Sam’s <b>BATNA</b> if CloudNest won’t move.', run: function (a) {
        a.text('ng4-v-bl', 'CloudNest is <b>' + money(VN_Q[0].price) + ' a year</b> — the best tool on the market.');
        a.text('ng4-v-bs', 'Thanks. We’re also looking at another vendor, so let’s see the full picture.');
        paint(a, VN_ALL, VN_P + 'ng4-v-q0 ng4-v-q1 ng4-v-bs ng4-v-bl');
        vnBars(a, 0); vnMood(a, null, 'hap');
      }, wait: 4000 },
      { line: vnAt('Compare total cost'), say: 'Compare the <b>total cost over 3 years</b>: setup fees and yearly increases make CloudNest ' + money(VN_TA) + ' against ' + money(VN_TB) + '.', run: function (a) {
        paint(a, VN_ALL, VN_P + 'ng4-v-q0 ng4-v-q1 ng4-v-tco');
        vnBars(a, 2); vnMood(a, null, null);
      }, wait: 4000 },
      { line: vnAt('Term length', 'Payment timing', 'Renewal cap', 'Setup fees'), say: 'Price is one lever of many. Term, payment timing, renewal caps, setup and support can all <b>move</b>.', run: function (a) {
        a.text('ng4-v-bs', 'Price is one lever. Let’s look at the <b>whole deal</b>: term, payment, renewals, setup.');
        paint(a, VN_ALL, VN_P + 'ng4-v-lev ng4-v-tco ng4-v-bs');
        vnBars(a, 2); vnMood(a, null, null);
      }, wait: 3800 },
      { line: vnAt('“If we commit', 'Every give'), say: 'Trade, don’t give: <b>“If</b> we commit to 3 years, <b>then</b> can you cap increases at 3%?”', run: function (a) {
        a.text('ng4-v-bs', '<b>If</b> we commit to 3 years, <b>then</b> can you cap renewal increases at 3%?');
        a.text('ng4-v-bl', 'For a 3-year term — yes, we can do that.');
        paint(a, VN_ALL, VN_P + 'ng4-v-tr ng4-v-tco ng4-v-bs ng4-v-bl');
        vnTrades(a, 1); vnBars(a, 2); vnMood(a, 'hap', null);
      }, wait: 4000 },
      { line: vnAt('Every give gets'), say: 'Two more trades, each a give for a get: <b>prepay</b> for 5% off, be a <b>reference</b> for a free setup.', run: function (a) {
        a.text('ng4-v-bs', 'We’ll prepay yearly for 5% off — and be a reference customer if you waive setup.');
        a.text('ng4-v-bl', 'Both work for us. Deal.');
        paint(a, VN_ALL, VN_P + 'ng4-v-tr ng4-v-tco ng4-v-bs ng4-v-bl');
        vnTrades(a, 3); vnBars(a, 2); vnMood(a, 'hap', 'hap');
      }, wait: 4000 },
      { line: vnAt('Compare total cost'), say: 'Re-check the total: CloudNest now costs <b>' + money(VN_TN) + '</b> over 3 years — ' + money(VN_TA - VN_TN) + ' less than quoted, and below the BATNA.', run: function (a) {
        paint(a, VN_ALL, VN_P + 'ng4-v-tr ng4-v-tco');
        vnTrades(a, 3); vnBars(a, 3); vnMood(a, 'hap', 'hap');
      }, wait: 4000 },
      { line: vnAt('SLA with', 'Exit clause', 'Liability'), say: 'Now <b>protect</b> the deal: an SLA with service credits, a way out, a data export and security terms.', run: function (a) {
        a.text('ng4-v-bs', 'Let’s write the SLA, exit and data terms down now, while we agree.');
        paint(a, VN_ALL, VN_P + 'ng4-v-cl ng4-v-bs');
        vnMood(a, null, null);
      }, wait: 4000 },
      { line: vnAt('The vendor must win', 'Name owners'), say: 'CloudNest wins too: a 3-year customer, cash up front and a reference. <b>Name owners</b> and a review date.', run: function (a) {
        a.text('ng4-v-bl', 'A good deal for both of us — see you at the first quarterly review!');
        paint(a, VN_ALL, VN_P + 'ng4-v-cl ng4-v-bl ng4-v-moral');
        vnMood(a, 'hap', 'hap');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Closing & writing the agreement ======================= */
  var clCode = [
    '# Signs it is time to close',
    '- Concessions get smaller each round',
    '- Questions move to details: dates, who, how',
    '',
    '# Closing moves',
    '- Summarise everything agreed so far',
    '- Test: “Anything stopping us agreeing today?”',
    '- Final trade: “If we…, can we sign by Friday?”',
    '- A late “nibble”? Answer with a trade',
    '',
    '# Write the agreement',
    '- Parties, scope, price, dates',
    '- Changes, exit, how to settle disputes',
    '- Vague words → numbers and dates',
    '',
    '# Before you sign',
    '- Read it back against your notes',
    '- Both sides sign the same version',
    '',
    '# After signing',
    '- Thank them; book the kickoff',
    '- Review how the deal works after 90 days'
  ];
  var clAt = finder(clCode, 'closing');
  /* price moves per round in $k (our side); the price starts at $60k */
  var CL_START = 60, CL_MOVES = [6, 3, 1, 0.5];
  var CL_FINAL = r1(CL_START - CL_MOVES.reduce(function (s, v) { return s + v; }, 0));
  if (CL_FINAL !== 49.5) throw new Error('closing-deal: price data');
  CL_MOVES.forEach(function (v, k) { if (k && v >= CL_MOVES[k - 1]) throw new Error('closing-deal: moves must shrink'); });
  var CL_PTS = [
    ['Price', money(CL_FINAL) + ' in 3 payments'],
    ['Scope', '12 pages + checkout'],
    ['Launch', '30 June'],
    ['Support', '3 months after launch'],
    ['Start date', '1 April'],
    ['Training', '2 days, for signing by Friday']
  ];
  /* agreement rows: [label, vague draft wording or null, precise wording] */
  var CL_DOC = [
    ['Parties', null, 'ShopCo Ltd · BrightWorks Ltd'],
    ['Scope', 'website rebuild', '12 pages + checkout, as in spec v3'],
    ['Price', null, money(CL_FINAL) + ' · paid at start, beta and launch'],
    ['Dates', 'start ASAP, launch in summer', 'start 1 April · launch 30 June'],
    ['Support', 'reasonable support', '3 months · reply within 1 business day'],
    ['Training', 'some training', '2 days on site, in June'],
    ['Changes', null, 'extra work quoted and approved in writing'],
    ['Exit · disputes', null, '30 days’ notice · directors, then a mediator']
  ];
  var CL_VAGUE = CL_DOC.filter(function (r) { return r[1]; }).length;
  if (CL_VAGUE !== 4 || CL_DOC.length !== 8) throw new Error('closing-deal: agreement data');
  var CL_ALL = ['ng4-c-lina', 'ng4-c-tom', 'ng4-c-bl', 'ng4-c-bt', 'ng4-c-chart', 'ng4-c-sig', 'ng4-c-sum', 'ng4-c-doc', 'ng4-c-after', 'ng4-c-moral'];
  var CL_P = 'ng4-c-lina ng4-c-tom ';
  /* summary rows: state per row: 0 hidden, 1 open (?), 2 agreed */
  var clSum = function (a, st) {
    CL_PTS.forEach(function (p, k) {
      var s = st[k] || 0, id = 'ng4-c-p' + k;
      if (s === 0) a.add(id, 'ng4-off'); else a.rm(id, 'ng4-off');
      a.text('ng4-c-pv' + k, s === 2 ? p[1] : '?');
      a.text('ng4-c-pk' + k, s === 2 ? '✓' : '…');
      tone(a, id, s === 2 ? (k === 5 ? 'amber' : 'green') : 'red');
    });
  };
  /* agreement: mode 0 draft (vague words), 1 precise, 2 precise + checked + signed */
  var clDoc = function (a, mode) {
    if (mode >= 1) a.add('ng4-c-doc', 'ng4-fixed'); else a.rm('ng4-c-doc', 'ng4-fixed');
    if (mode >= 2) a.add('ng4-c-doc', 'ng4-checked'); else a.rm('ng4-c-doc', 'ng4-checked');
    a.text('ng4-c-dn', mode >= 2 ? CL_DOC.length + ' / ' + CL_DOC.length + ' lines match our notes' : mode === 1 ? CL_VAGUE + ' vague phrases made precise' : 'draft v1');
  };
  var clMood = function (a, l, t) { mood(a, 'ng4-c-lina', l); mood(a, 'ng4-c-tom', t); };
  S.push({
    level: 'pro', id: 'closing-deal', title: 'Closing & Writing the Agreement', pillar: 'Closing', file: 'closing.md',
    tag: 'Spot the signals, <b>summarise</b> and make the final trade — then turn the deal into <b>precise</b> words both sides sign.',
    code: clCode.join('\n'),
    html: fig('ng4-c-lina', FL.x, FL.y, 'Lina', 'BrightWorks · you', 'blue') +
      fig('ng4-c-tom', FR.x, FR.y, 'Tom', 'client · ShopCo', 'purple') +
      bubL('ng4-c-bl', 'blue') + bubR('ng4-c-bt', 'purple') +
      I('ng4-c-chart', 40, 16, '<div class="hd">Our price moves each round · website project</div>' + CL_MOVES.map(function (v, k) {
        return '<div class="ng4-bar"><span class="ng4-bn">Round ' + (k + 1) + '</span><span class="ng4-bt"><i class="amber" style="width:' + Math.round(v / CL_MOVES[0] * 300) + 'px"></i></span><b>−' + money(v) + '</b></div>';
      }).join('') + li(money(CL_START) + ' → <b>' + money(CL_FINAL) + '</b> · each move smaller = “we are near our limit”', 'ng4-yes'), { w: 600, cls: 'card amber hidden' }) +
      I('ng4-c-sig', 160, 236, 'Signal: questions about dates, people, next steps', { w: 400, cls: 'ng4-tag green hidden' }) +
      I('ng4-c-sum', 40, 16, '<div class="hd">Summary · what we have agreed</div>' + CL_PTS.map(function (p, k) {
        return '<div class="ng4-kv ng4-pt" id="ng4-c-p' + k + '"><span>' + p[0] + '</span><b id="ng4-c-pv' + k + '">' + p[1] + '</b><em id="ng4-c-pk' + k + '">✓</em></div>';
      }).join(''), { w: 600, cls: 'card green hidden' }) +
      I('ng4-c-doc', 112, 12, '<div class="ng4-doch"><b>Agreement · website rebuild</b><span id="ng4-c-dn">draft v1</span></div>' + CL_DOC.map(function (r) {
        return '<div class="ng4-dr"><span>' + r[0] + '</span><b>' + (r[1] ? '<s class="ng4-vague">' + r[1] + '</s><span class="ng4-prec">' + r[2] + '</span>' : r[2]) + '</b><em>✓</em></div>';
      }).join('') + '<div class="ng4-sigs"><span><i>T. Mori</i>ShopCo</span><span><i>L. Park</i>BrightWorks</span></div>', { w: 576, cls: 'ng4-doc hidden' }) +
      I('ng4-c-after', 40, 16, '<div class="hd">After signing</div>' +
        li('Thank-you note to Tom’s team · today') +
        li('Kickoff meeting · <b>3 April</b>') +
        li('First payment invoice · at kickoff') +
        li('Deal review: is it working for both sides? · <b>1 July</b> (90 days)'), { w: 600, cls: 'card blue hidden' }) +
      moral('ng4-c-moral', 'Summarise, make the last trade, write it precisely — then keep the promise'),
    steps: [
      { line: clAt('Concessions get smaller'), say: 'Lina (you) is selling a website project to ShopCo. Your price moves have <b>shrunk</b> each round — a clear sign you are near your limit.', run: function (a) {
        a.text('ng4-c-bl', money(CL_FINAL) + ' is our best price for this scope.');
        paint(a, CL_ALL, CL_P + 'ng4-c-chart ng4-c-bl');
        clMood(a, null, null);
      }, wait: 4000 },
      { line: clAt('Questions move'), say: 'Tom’s questions move to <b>details</b> — who, when, how. People ask that when they are getting ready to say yes.', run: function (a) {
        a.text('ng4-c-bt', 'If we go ahead, when could your team start? And who would be our contact?');
        paint(a, CL_ALL, CL_P + 'ng4-c-chart ng4-c-sig ng4-c-bt');
        clMood(a, null, null);
      }, wait: 3800 },
      { line: clAt('Summarise everything'), say: 'Time to close. Start by <b>summarising</b> everything agreed so far — and what is still open.', run: function (a) {
        a.text('ng4-c-bl', 'Let me summarise what we’ve agreed so far…');
        paint(a, CL_ALL, CL_P + 'ng4-c-sum ng4-c-bl');
        clSum(a, [2, 2, 2, 2, 1, 0]); clMood(a, null, null);
      }, wait: 3800 },
      { line: clAt('Test:'), say: 'Test for a close: <b>“Is there anything that stops us agreeing today?”</b> The answer shows the last real issue.', run: function (a) {
        a.text('ng4-c-bl', 'Is there anything that stops us agreeing today?');
        a.text('ng4-c-bt', 'Only the start date — we need you to start on <b>1 April</b>.');
        paint(a, CL_ALL, CL_P + 'ng4-c-sum ng4-c-bl ng4-c-bt');
        clSum(a, [2, 2, 2, 2, 1, 0]); clMood(a, null, null);
      }, wait: 4000 },
      { line: clAt('Final trade'), say: 'Make the <b>final trade</b>: give the start date, get a signing date. Now every point is agreed.', run: function (a) {
        a.text('ng4-c-bl', '<b>If</b> we start on 1 April, can we sign by Friday?');
        a.text('ng4-c-bt', 'Yes — we can sign by Friday.');
        paint(a, CL_ALL, CL_P + 'ng4-c-sum ng4-c-bl ng4-c-bt');
        clSum(a, [2, 2, 2, 2, 2, 0]); clMood(a, 'hap', 'hap');
      }, wait: 3800 },
      { line: clAt('nibble'), say: 'A late <b>nibble</b>: “…and free training?” Don’t just give it — tie it to something: here, signing by Friday.', run: function (a) {
        a.text('ng4-c-bt', 'Oh — and you’ll include free training, right?');
        a.text('ng4-c-bl', 'We can include <b>2 training days</b> because you’re signing by Friday.');
        paint(a, CL_ALL, CL_P + 'ng4-c-sum ng4-c-bl ng4-c-bt');
        clSum(a, [2, 2, 2, 2, 2, 2]); clMood(a, null, null);
      }, wait: 4000 },
      { line: clAt('Parties, scope', 'Changes, exit'), say: 'Write it down: parties, scope, price, dates — and also <b>changes, exit and disputes</b>, while everyone is friendly.', run: function (a) {
        paint(a, CL_ALL, CL_P + 'ng4-c-doc');
        clDoc(a, 0); clMood(a, null, null);
      }, wait: 3800 },
      { line: clAt('Vague words'), say: 'Hunt for <b>vague words</b>: “ASAP”, “reasonable”, “some”. Replace each with a number or a date.', run: function (a) {
        paint(a, CL_ALL, CL_P + 'ng4-c-doc');
        clDoc(a, 1); clMood(a, null, null);
      }, wait: 4000 },
      { line: clAt('Read it back', 'Both sides sign'), say: 'Read it back <b>line by line</b> against your notes, then both sign the <b>same version</b>.', run: function (a) {
        paint(a, CL_ALL, CL_P + 'ng4-c-doc');
        clDoc(a, 2); clMood(a, 'hap', 'hap');
      }, wait: 4000 },
      { line: clAt('Thank them', 'Review how'), say: 'Thank them, book the kickoff, and <b>review</b> the deal after 90 days. A good close starts a good relationship.', run: function (a) {
        a.text('ng4-c-bt', 'Thanks, Lina — looking forward to the kickoff.');
        a.text('ng4-c-bl', 'Thank you! See you on 3 April.');
        paint(a, CL_ALL, CL_P + 'ng4-c-after ng4-c-bl ng4-c-bt ng4-c-moral');
        clMood(a, 'hap', 'hap');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'salary-negotiation': {
      facts: [
        ['Most offers have room', 'many employers expect a counter-offer; a polite, reasoned ask rarely costs you the offer'],
        ['Total compensation', 'base, bonus, equity, signing bonus, benefits, leave, remote days, learning budget and title all have value'],
        ['BATNA', 'your current job, another offer or a job search — the stronger it is, the calmer you can be'],
        ['Bands', 'many companies have salary bands; when base is capped, other parts of the package often still move'],
        ['Anchoring', 'a researched number with a reason sets the frame; vague requests (“a bit more?”) are easy to refuse']
      ],
      pitfalls: [
        'Accepting on the call, before seeing the full offer in writing.',
        'Giving a number with no reason, or a range whose bottom is below what you want.',
        'Lying about another offer — it damages trust if it comes out.',
        'Negotiating only base salary and missing bonus, equity, start date or learning budget.',
        'Re-opening the deal after saying yes.'
      ],
      uses: [
        'A new job offer, internal promotion or a move to a new team.',
        'A yearly pay review: bring results, market data and a clear ask.',
        'Freelance or contract rates: the same steps, with day rate, scope and payment terms.'
      ],
      interview: [
        { q: 'The recruiter asks for your salary expectations early. What do you say?', a: 'Show interest, ask about the band for the role, and if pushed give a researched range whose bottom you are happy with — or say you’d like to learn more about the role first.' },
        { q: 'They say base is fixed. Is the negotiation over?', a: 'No. Ask about a signing bonus, equity, bonus %, start date, remote days, title, learning budget or an early salary review.' }
      ]
    },

    'vendor-negotiation': {
      facts: [
        ['TCO', 'total cost of ownership: setup, licences, yearly increases, training, support and exit costs over the contract life'],
        ['Competitive quote', 'a real second option is your BATNA and gives you honest market information'],
        ['Renewal cap', 'a limit on yearly price increases; it protects you after you are locked in'],
        ['SLA', 'service level agreement: measurable promises (uptime, response times) with service credits if they are missed'],
        ['Lock-in', 'switching cost grows over time; data export and exit clauses keep your BATNA alive']
      ],
      pitfalls: [
        'Comparing only the first-year price and ignoring setup fees and yearly increases.',
        'Giving a long term or prepayment without getting something back.',
        'Accepting “standard terms” without reading SLA, exit and data clauses.',
        'Squeezing the vendor so hard that they cut service quality later.',
        'Bluffing about a second quote you do not really have.'
      ],
      uses: [
        'Software and cloud subscriptions, outsourcing and IT services.',
        'Office leases, equipment and logistics contracts.',
        'Renewals: start 3–6 months before the end date so you still have options.'
      ],
      interview: [
        { q: 'A vendor will not lower the price. What else can you negotiate?', a: 'Term, payment timing, renewal caps, setup fees, training hours, support level, SLA credits, exit terms and data export.' },
        { q: 'Why ask for a renewal cap?', a: 'Once you depend on the tool, switching is expensive, so the vendor has more power at renewal. A cap limits future increases while you still have options.' }
      ]
    },

    'closing-deal': {
      facts: [
        ['Closing signals', 'smaller concessions, questions about details and timing, talk about “when” instead of “if”'],
        ['Trial close', 'a question that tests readiness: “Is there anything stopping us agreeing today?”'],
        ['Nibble', 'a small extra request after the deal seems done; answer with a trade or a polite no'],
        ['Precise terms', 'numbers, dates, names and documents (spec v3) instead of words like “ASAP” or “reasonable”'],
        ['Legal review', 'for large or risky contracts, have a qualified lawyer review before signing']
      ],
      pitfalls: [
        'Rushing to sign before every open point is closed.',
        'Leaving the writing to the other side and not checking their draft.',
        'Vague words that each side reads differently later.',
        'Forgetting change requests, exit and disputes because “we trust each other”.',
        'Celebrating and then not delivering what was promised.'
      ],
      uses: [
        'Sales and client contracts, partnerships and service agreements.',
        'Internal agreements: a written summary after a cross-team deal.',
        'Job offers and leases: read the final document against your notes.'
      ],
      interview: [
        { q: 'The other side asks for one more thing just before signing. What do you do?', a: 'Stay calm. Either say no politely, or trade it for something you value (“we can add that if we sign today / with prepayment”).' },
        { q: 'How do you check an agreement before signing?', a: 'Read it line by line against your notes, turn vague words into numbers and dates, check changes, exit and disputes, and make sure both sides sign the same version.' }
      ]
    }
  });
})();
