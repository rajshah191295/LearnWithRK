/* Advertising & Marketing Tech track: Advanced lessons (level 'adv'): privacy and consent (with the Japan
 * rules), ad fraud / viewability / brand safety, and AI bidding with its guardrails.
 * Notes panel: each step finds its lines by a fixed KEY. Every number on stage comes from the fixed data at
 * the top of each lesson, with a check that throws if it drifts. Every step paints its full end state.
 * People, companies and figures are fictional examples. Every class and id starts with tadtech- (advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  /* f('Total: {v}', { v: 3 }): one whole sentence per translatable string */
  var f = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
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
      return out;
    };
  };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* kit(prefix, items, wires): paint(a, 'x y') shows exactly those items and draws exactly those wires */
  var kit = function (pre, items, wires) {
    var full = function (s) { return String(s).split(' ').filter(Boolean).map(function (x) { return pre + x; }).join(' '); };
    var K = {
      $: full,
      paint: function (a, on) {
        var list = String(on || '').split(' ').filter(Boolean);
        list.forEach(function (x) { if (items.indexOf(x) < 0 && wires.indexOf(x) < 0) throw new Error(pre + ': unknown item ' + x); });
        var off = items.filter(function (x) { return list.indexOf(x) < 0; });
        var onI = items.filter(function (x) { return list.indexOf(x) >= 0; });
        if (off.length) a.hide(full(off.join(' ')));
        if (onI.length) a.show(full(onI.join(' ')));
        wires.forEach(function (w) { if (list.indexOf(w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
      },
      tone: function (a, ids, t) { a.rm(full(ids), TONES); if (t) a.add(full(ids), t); },
      steps: function (list, state) {
        return list.map(function (s, k) {
          return { line: s.line, say: s.say, wait: s.wait || 3500, run: function (a) {
            K.paint(a, s.on); if (state) state(a, k); if (s.fx) s.fx(a);
          } };
        });
      }
    };
    return K;
  };
  var S = [];

  /* ======================= 1. Privacy and Consent ======================= */
  (function () {
    var N = [
      ['t', '# Privacy and Consent'],
      ['t1', 'Ask first, then measure what you may'],
      ['', ''],
      ['c', '# Third-party cookies'],
      ['c1', '- Safari and Firefox block or limit them'],
      ['c2', '- Plan as if cross-site tracking is gone'],
      ['', ''],
      ['g', '# Consent'],
      ['g1', '- Ask before ad and analytics tags run'],
      ['g2', '- Declined: essential cookies only'],
      ['', ''],
      ['m', '# Measurement gap'],
      ['m1', '- Platforms see fewer sales than happened'],
      ['m2', '- Own data: order database, server-side'],
      ['m3', '- Modeled conversions, MMM'],
      ['', ''],
      ['j', '# Japan'],
      ['j1', '- APPI: personally referable information (2022)'],
      ['j2', '- Telecom Business Act: tag notice (2023)']
    ];
    var at = finder(N, 'privacy-consent');
    var VISITS = 100000, CONSENT = 60, CVR = 2, SPEND = 4000000;
    var YES = VISITS * CONSENT / 100, NO = VISITS - YES, ORDERS = VISITS * CVR / 100, SEEN = YES * CVR / 100;
    var CPA = SPEND / ORDERS, CPA_SEEN = Math.round(SPEND / SEEN);
    if (YES !== 60000 || NO !== 40000 || ORDERS !== 2000 || SEEN !== 1200 || CPA !== 2000 || CPA_SEEN !== 3333) throw new Error('privacy-consent: data drifted');
    var p = 'tadtech-a-p-';
    var K = kit(p, 'vis ck gate yes no rep fix jp moral'.split(' '), 'w0 w1 w2'.split(' '));
    var state = function (a, k) {
      a[k >= 1 ? 'add' : 'rm'](p + 'ckx', 'tadtech-strike');
      a.text(p + 'r0', k >= 5 ? num(ORDERS) : '—'); a.text(p + 'r1', k >= 5 ? num(SEEN) : '—');
      a.text(p + 'r2', k >= 6 ? yen(CPA) : '—'); a.text(p + 'r3', k >= 6 ? yen(CPA_SEEN) : '—');
      a[k >= 6 ? 'add' : 'rm'](p + 'r3', 'tadtech-bad');
    };
    S.push({
      level: 'adv', id: 'privacy-consent', title: 'Privacy, Consent and the Cookie Shift', pillar: 'Privacy', file: 'privacy-consent.md',
      tag: 'Ad tracking now needs <b>consent</b>, and browsers limit third-party cookies, so smart teams measure with their <b>own first-party data</b>.',
      code: notes(N),
      html:
        svg(wire(p + 'w0', 'M190 70 L218 70') + wire(p + 'w1', 'M380 60 L418 50') + wire(p + 'w2', 'M380 90 L418 150')) +
        I(p + 'vis', 20, 25, '<div class="hd">Site visits</div><div class="tadtech-big">' + num(VISITS) + '</div><div class="tadtech-sub">' + f('Ad spend {v}', { v: yen(SPEND) }) + '</div>', { w: 170, cls: 'card blue hidden' }) +
        I(p + 'ck', 20, 140, '<div class="hd">Cookies</div><div class="tadtech-note" id="' + p + 'ckx">Third-party cookies follow people across sites</div>', { w: 170, cls: 'card gray hidden' }) +
        I(p + 'gate', 220, 25, '<div class="hd">Consent banner</div><div class="tadtech-row"><i>Accept</i><b>' + CONSENT + '%</b></div><div class="tadtech-row"><i>Decline</i><b>' + (100 - CONSENT) + '%</b></div>', { w: 160, cls: 'card purple hidden' }) +
        I(p + 'yes', 420, 20, '<div class="hd">Accepted</div><div class="tadtech-mid">' + num(YES) + '</div><div class="tadtech-sub">Ad tags run</div>', { w: 170, cls: 'card green hidden' }) +
        I(p + 'no', 420, 125, '<div class="hd">Declined</div><div class="tadtech-mid">' + num(NO) + '</div><div class="tadtech-sub">Essential cookies only</div>', { w: 170, cls: 'card gray hidden' }) +
        I(p + 'jp', 610, 20, '<div class="hd">Japan</div><div class="tadtech-note"><b>APPI</b> (2022): sending data such as cookie IDs that the receiver will link to a person needs that person’s consent.</div>' +
          '<div class="tadtech-note" style="margin-top:6px"><b>Telecom Business Act</b> (2023): many sites must tell users what their tags send to others.</div>', { w: 175, cls: 'card red hidden' }) +
        I(p + 'rep', 20, 250, '<div class="hd">What each side sees</div>' +
          '<div class="tadtech-row"><i>Orders in the shop system</i><b id="' + p + 'r0">—</b></div><div class="tadtech-row"><i>Sales the ad platform sees</i><b id="' + p + 'r1">—</b></div>' +
          '<div class="tadtech-row"><i>Real CPA</i><b id="' + p + 'r2">—</b></div><div class="tadtech-row"><i>Reported CPA</i><b id="' + p + 'r3">—</b></div>', { w: 360, cls: 'card amber hidden' }) +
        I(p + 'fix', 400, 250, '<div class="hd">Measure with your own data</div><div class="tadtech-chipline"><span class="chip blue">Order database</span><span class="chip blue">Server-side events</span>' +
          '<span class="chip purple">Modeled conversions</span><span class="chip purple">Media mix model</span></div>', { w: 380, cls: 'card green hidden' }) +
        moral(p + 'moral', 'Ask first, then measure with your own data'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'vis', say: f('Hanami Tea’s ads bring <b>{v} visits</b> to its shop this month, for {s}.', { v: num(VISITS), s: yen(SPEND) }) },
        { line: at('c', 'c1', 'c2'), on: 'vis ck', say: 'Ads used to follow people from site to site with <b>third-party cookies</b>. Safari and Firefox block or limit them by default, so plans must not depend on them.' },
        { line: at('g', 'g1'), on: 'vis ck gate w0', say: 'The site now <b>asks first</b>. A consent banner lets each visitor accept or decline ad tracking.' },
        { line: at('g1'), on: 'vis ck gate w0 yes w1', say: f('{c}% accept, so the ad tags run for <b>{v} visits</b>.', { c: CONSENT, v: num(YES) }),
          fx: function (a) { a.later(200, function () { a.send(p + 'gate', p + 'yes', '✓'); }); } },
        { line: at('g2'), on: 'vis ck gate w0 yes w1 no w2', say: f('{c}% decline. For those {v} visits only essential cookies run: no ad tracking at all.', { c: 100 - CONSENT, v: num(NO) }) },
        { line: at('m', 'm1'), on: 'vis ck gate w0 yes w1 no w2 rep', say: f('The shop records <b>{o} orders</b>, but the ad platform can only see <b>{s}</b> of them.', { o: num(ORDERS), s: num(SEEN) }) },
        { line: at('m1'), on: 'vis ck gate w0 yes w1 no w2 rep', say: f('So the platform reports a CPA of <b>{r}</b> while the real CPA is <b>{c}</b>. Missing data makes good ads look bad.', { r: yen(CPA_SEEN), c: yen(CPA) }),
          fx: function (a) { a.flash(p + 'r3'); } },
        { line: at('m2', 'm3'), on: 'vis ck gate w0 yes w1 no w2 rep fix', say: 'The answer is <b>first-party data</b>: count sales in your own order system, send server-side events where consent allows, and use modeled conversions and media mix models.' },
        { line: at('j', 'j1', 'j2'), on: 'vis ck gate w0 yes w1 no w2 rep fix jp', say: 'In Japan, the <b>APPI</b> rules on personally referable information and the <b>Telecommunications Business Act</b> rule on external transmission also apply.' },
        { line: at('t1'), on: 'vis ck gate w0 yes w1 no w2 rep fix jp moral', say: '<b>Ask first</b>, then measure with your own data.', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 2. Fraud, Viewability, Brand Safety ======================= */
  (function () {
    var N = [
      ['t', '# What Did We Really Buy?'],
      ['t1', 'Bought impressions are not seen impressions'],
      ['', ''],
      ['i', '# Invalid traffic (IVT)'],
      ['i1', '- Bots, data-centre traffic, hidden ads'],
      ['i2', '- ads.txt and sellers.json: who may sell'],
      ['', ''],
      ['v', '# Viewability'],
      ['v1', '- Display: 50% of pixels for 1 second'],
      ['v2', '- Video: 50% of pixels for 2 seconds'],
      ['', ''],
      ['b', '# Brand safety'],
      ['b1', '- Not next to harmful content'],
      ['b2', '- Too-broad block lists also block news'],
      ['', ''],
      ['a', '# What buyers do'],
      ['a1', '- Pre-bid filters and verification'],
      ['a2', '- Pay on viewable; buy from known sellers']
    ];
    var at = finder(N, 'ad-quality');
    var BOUGHT = 1000000, CPM = 500, IVT = 20, VIEW = 62.5, SAFE = 80;
    var COST = BOUGHT / 1000 * CPM;
    var VALID = BOUGHT * (100 - IVT) / 100, SEEN = VALID * VIEW / 100, GOOD = SEEN * SAFE / 100;
    var REAL = COST / (GOOD / 1000), X = REAL / CPM;
    if (COST !== 500000 || VALID !== 800000 || SEEN !== 500000 || GOOD !== 400000 || REAL !== 1250 || X !== 2.5) throw new Error('ad-quality: data drifted');
    var ROWS = [['Bought', BOUGHT, 'gray', 0], ['Real people', VALID, 'blue', 1], ['Viewable', SEEN, 'purple', 4], ['Brand-safe', GOOD, 'green', 5]];
    var p = 'tadtech-a-q-';
    var K = kit(p, 'wf cost ivt atx view safe act moral'.split(' '), []);
    var state = function (a, k) {
      ROWS.forEach(function (r, j) {
        var on = k >= r[3];
        a.text(p + 'n' + j, on ? num(r[1]) : '—');
        a.css(p + 'b' + j, 'width', on ? (r[1] / BOUGHT * 100) + '%' : '0%');
      });
      a.text(p + 'c1', k >= 6 ? yen(REAL) : '—');
      a[k >= 6 ? 'add' : 'rm'](p + 'c1', 'tadtech-bad');
    };
    S.push({
      level: 'adv', id: 'ad-quality', title: 'Fraud, Viewability and Brand Safety', pillar: 'Quality', file: 'ad-quality.md',
      tag: 'Not every impression you pay for is a <b>real person</b> who <b>could see</b> the ad in a <b>safe place</b>, so the true price per good impression is higher.',
      code: notes(N),
      html:
        I(p + 'wf', 20, 20, '<div class="hd">One million impressions</div>' + ROWS.map(function (r, j) {
          return '<div class="tadtech-row"><i>' + r[0] + '</i><b id="' + p + 'n' + j + '">—</b></div><div class="tadtech-bar"><i id="' + p + 'b' + j + '" style="--c:var(--' + r[2] + ')"></i></div>';
        }).join(''), { w: 470, cls: 'card gray hidden' }) +
        I(p + 'cost', 20, 270, '<div class="hd">Price check</div><div class="tadtech-row"><i>' + f('Paid at {c} CPM', { c: yen(CPM) }) + '</i><b>' + yen(COST) + '</b></div>' +
          '<div class="tadtech-row"><i>Per 1,000 good impressions</i><b id="' + p + 'c1">—</b></div>', { w: 470, cls: 'card amber hidden' }) +
        I(p + 'ivt', 510, 20, '<div class="hd">Invalid traffic</div><div class="tadtech-note">Bots, data-centre traffic, ads stacked or hidden where nobody can see them. A verification tool flags them.</div>', { w: 270, cls: 'card red hidden' }) +
        I(p + 'atx', 510, 20, '<div class="hd">ads.txt · sellers.json</div><div class="tadtech-note">A fake site can pretend to be a famous one. These public files list who may sell each site’s space, so buyers can check.</div>', { w: 270, cls: 'card red hidden' }) +
        I(p + 'view', 510, 20, '<div class="hd">Viewable?</div><div class="tadtech-note">The common industry standard: at least <b>50% of the ad’s pixels</b> on screen for <b>1 second</b> (display) or <b>2 seconds</b> (video).</div>', { w: 270, cls: 'card purple hidden' }) +
        I(p + 'safe', 510, 20, '<div class="hd">Brand safety</div><div class="tadtech-note">Keep ads away from harmful content. But block lists that are too broad also block ordinary news and starve good publishers.</div>', { w: 270, cls: 'card green hidden' }) +
        I(p + 'act', 510, 20, '<div class="hd">What buyers do</div><div class="tadtech-chipline"><span class="chip blue">Pre-bid filters</span><span class="chip blue">Verification tags</span>' +
          '<span class="chip purple">Pay per viewable</span><span class="chip green">Allow lists</span><span class="chip green">Known sellers</span></div>', { w: 270, cls: 'card blue hidden' }) +
        moral(p + 'moral', 'Price the impressions that count, not the ones you bought'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'wf cost', say: f('Hanami Tea buys <b>{b}</b> open-web impressions at {c} CPM: <b>{t}</b>.', { b: num(BOUGHT), c: yen(CPM), t: yen(COST) }) },
        { line: at('i', 'i1'), on: 'wf cost ivt', say: f('A verification tool flags <b>{v}%</b> as invalid traffic: bots, data-centre traffic and hidden ads. {r} impressions are left.', { v: IVT, r: num(VALID) }) },
        { line: at('i2'), on: 'wf cost atx', say: 'Some fraud fakes the site itself. <b>ads.txt</b> and <b>sellers.json</b> are public lists of who may sell a site’s space, so buyers can check the seller.' },
        { line: at('v', 'v1', 'v2'), on: 'wf cost view', say: 'Next: could a person even see the ad? The common standard is <b>50% of the pixels for 1 second</b> for display, 2 seconds for video.' },
        { line: at('v1'), on: 'wf cost view', say: f('Only {v}% of the real impressions were viewable: <b>{s}</b>. The rest loaded below the fold or scrolled past.', { v: VIEW, s: num(SEEN) }) },
        { line: at('b', 'b1', 'b2'), on: 'wf cost safe', say: f('Brand safety removes ads next to harmful content: {g} good impressions remain. Block lists that are too broad hurt news sites too.', { g: num(GOOD) }) },
        { line: at('t1'), on: 'wf cost safe', say: f('The real price is <b>{r} per 1,000 good impressions</b>: {x}× the {c} on the invoice.', { r: yen(REAL), x: X, c: yen(CPM) }),
          fx: function (a) { a.flash(p + 'c1'); } },
        { line: at('a', 'a1', 'a2'), on: 'wf cost act', say: 'Buyers fight back with <b>pre-bid filters</b>, verification tags, paying only for viewable impressions, allow lists and known sellers.' },
        { line: at('a2'), on: 'wf cost act moral', say: 'Price the impressions <b>that count</b>, not the ones you bought.', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 3. AI Bidding and Creative ======================= */
  (function () {
    var N = [
      ['t', '# AI Bidding'],
      ['t1', 'The advertiser sets the goal, AI sets the bids'],
      ['', ''],
      ['s', '# Signals per auction'],
      ['s1', '- Words, device, time, past visits'],
      ['p', '# Prediction'],
      ['p1', '- Chance of a sale, learned from history'],
      ['b', '# Bid'],
      ['b1', '- Bid = chance × target CPA'],
      ['', ''],
      ['r', '# Risks'],
      ['r1', '- Wrong goal: it optimizes the wrong thing'],
      ['r2', '- AI-written ads: people check the claims'],
      ['', ''],
      ['g', '# Guardrails'],
      ['g1', '- Real sales with values, budget caps'],
      ['g2', '- Brand-safety lists, holdout tests']
    ];
    var at = finder(N, 'ai-bidding');
    var TARGET = 4000;
    /* search words, signals, predicted chance of a sale (%) */
    var Q = [['“tea”', 'Phone · first visit', 1], ['“green tea gift set”', 'Laptop · visited last week', 3], ['“hanami tea gift box”', 'Phone · item in cart', 8]];
    var bid = function (j) { return Q[j][2] * TARGET / 100; };
    var COST = bid(0) + bid(1) + bid(2), EXP = Q[0][2] + Q[1][2] + Q[2][2];      /* expected sales × 100 */
    var CPA = COST * 100 / EXP;
    if (bid(0) !== 40 || bid(1) !== 120 || bid(2) !== 320 || COST !== 480 || EXP !== 12 || CPA !== TARGET) throw new Error('ai-bidding: data drifted');
    var p = 'tadtech-a-b-';
    var K = kit(p, 'tgt q0 q1 q2 mdl sum warn gen grd moral'.split(' '), []);
    var state = function (a, k) {
      Q.forEach(function (q, j) {
        a.text(p + 'p' + j, k >= 2 ? q[2] + '%' : '—');
        a.text(p + 'b' + j, k >= 3 ? yen(bid(j)) : '—');
        K.tone(a, 'q' + j, k >= 3 ? (j === 2 ? 'green' : 'blue') : 'gray');
      });
    };
    S.push({
      level: 'adv', id: 'ai-bidding', title: 'AI Bidding and Creative: Power and Guardrails', pillar: 'AI', file: 'ai-bidding.md',
      tag: 'Automated bidding sets every bid from a <b>predicted chance of a sale</b>. It is powerful, but it optimizes exactly the goal you give it.',
      code: notes(N),
      html:
        I(p + 'tgt', 20, 20, '<div class="tadtech-row"><i>Advertiser goal</i><b>' + f('Target CPA {v}', { v: yen(TARGET) }) + '</b></div>', { w: 470, cls: 'card amber hidden' }) +
        Q.map(function (q, j) {
          return I(p + 'q' + j, 20, 90 + j * 80, '<div class="tadtech-qrow"><div><b>' + q[0] + '</b><div class="tadtech-sub">' + q[1] + '</div></div>' +
            '<div class="tadtech-qv"><i>Chance</i><b id="' + p + 'p' + j + '">—</b></div><div class="tadtech-qv"><i>Bid</i><b id="' + p + 'b' + j + '">—</b></div></div>', { w: 470, cls: 'card gray hidden' });
        }).join('') +
        I(p + 'mdl', 510, 90, '<div class="hd">Prediction model</div><div class="tadtech-note">Learns from past searches that did or did not end in a sale.</div>', { w: 270, cls: 'card purple hidden' }) +
        I(p + 'sum', 510, 200, '<div class="hd">If it wins all three</div><div class="tadtech-row"><i>Cost</i><b>' + yen(COST) + '</b></div>' +
          '<div class="tadtech-row"><i>Expected sales</i><b>' + (EXP / 100).toFixed(2) + '</b></div><div class="tadtech-row"><i>CPA</i><b>' + yen(CPA) + '</b></div>', { w: 270, cls: 'card green hidden' }) +
        I(p + 'warn', 510, 200, '<div class="hd">Wrong goal</div><div class="tadtech-note">Count a page view as a “conversion” and the AI buys cheap page views. The report looks great; sales fall.</div>', { w: 270, cls: 'card red hidden' }) +
        I(p + 'gen', 510, 200, '<div class="hd">AI-written ads</div><div class="tadtech-note">Generative AI makes many ad versions fast. A person checks every claim: false claims break advertising law.</div>', { w: 270, cls: 'card amber hidden' }) +
        I(p + 'grd', 510, 200, '<div class="hd">Guardrails</div><div class="tadtech-chipline"><span class="chip green">Real sales + value</span><span class="chip green">Budget caps</span>' +
          '<span class="chip blue">Brand-safety lists</span><span class="chip blue">Holdout test</span></div>', { w: 270, cls: 'card blue hidden' }) +
        moral(p + 'moral', 'AI optimizes exactly the goal you give it: choose it with care'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'tgt', say: f('Hanami Tea tells the platform: get sales at a <b>target CPA of {v}</b>. The AI sets every bid itself.', { v: yen(TARGET) }) },
        { line: at('s', 's1'), on: 'tgt q0 q1 q2', say: 'Three searches arrive. Each comes with <b>signals</b>: the words, the device, the time and past visits.' },
        { line: at('p', 'p1'), on: 'tgt q0 q1 q2 mdl', say: f('A model trained on past searches predicts the <b>chance of a sale</b>: {a}%, {b}% and {c}%.', { a: Q[0][2], b: Q[1][2], c: Q[2][2] }) },
        { line: at('b', 'b1'), on: 'tgt q0 q1 q2 mdl', say: f('Bid = chance × target CPA: <b>{a}, {b} and {c}</b>. It pays most where a sale is most likely.', { a: yen(bid(0)), b: yen(bid(1)), c: yen(bid(2)) }) },
        { line: at('b1'), on: 'tgt q0 q1 q2 mdl sum', say: f('If it wins all three: {c} for {e} expected sales, which is exactly the <b>{t} target</b>.', { c: yen(COST), e: (EXP / 100).toFixed(2), t: yen(CPA) }) },
        { line: at('r', 'r1'), on: 'tgt q0 q1 q2 mdl warn', say: 'Garbage in, garbage out: if the goal counts page views as conversions, the AI happily buys <b>cheap page views</b> that never sell.' },
        { line: at('r2'), on: 'tgt q0 q1 q2 mdl gen', say: 'Generative AI writes many ad versions. A person still checks every claim, because a false or misleading claim breaks advertising law.' },
        { line: at('g', 'g1', 'g2'), on: 'tgt q0 q1 q2 mdl grd', say: '<b>Guardrails</b>: real sales with values as the goal, budget caps, brand-safety lists, and a holdout test that proves the lift.' },
        { line: at('t1', 'r1'), on: 'tgt q0 q1 q2 mdl grd moral', say: 'AI optimizes <b>exactly the goal you give it</b>: choose it with care.', wait: 3200 }
      ], state)
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'privacy-consent': {
      facts: [
        ['First-party cookie', 'Set by the site you visit; used for login, cart and own analytics'],
        ['Third-party cookie', 'Set by another domain on the page; used for cross-site tracking'],
        ['Consent management platform (CMP)', 'The tool behind the consent banner that records each choice and tells tags what they may do'],
        ['Server-side tracking', 'Sending conversion events from your own server instead of the browser, within consent'],
        ['Modeled conversions', 'Statistical estimates that fill measurement gaps without tracking individuals'],
        ['個人関連情報', 'Personally referable information under Japan’s APPI, e.g. cookie IDs and browsing history'],
        ['外部送信規律', 'The external transmission rule of Japan’s Telecommunications Business Act (from 2023)']
      ],
      pitfalls: [
        'Firing ad tags before the visitor has answered the consent banner.',
        'Cutting a channel because the platform under-reports sales after consent changes.',
        'Assuming a consent banner alone makes every data use lawful.'
      ],
      uses: [
        'A retailer compares platform-reported sales with its order database every month.',
        'An agency sets up server-side conversion events that respect the consent choice.',
        'A Japanese site publishes a notice listing the tags that send data to outside companies.'
      ],
      interview: [
        { q: 'Why can the CPA reported by an ad platform be worse than the real CPA?', a: 'Visitors who declined tracking, or whose browser limits cookies, buy without the platform seeing it. The platform divides the same spend by fewer sales.' },
        { q: 'How would you measure campaigns with less third-party data?', a: 'Use first-party data (orders, logins), server-side events within consent, modeled conversions, holdout tests and media mix modeling.' }
      ]
    },
    'ad-quality': {
      facts: [
        ['IVT', 'Invalid traffic: impressions or clicks not from real, interested people (bots, data centres, fraud)'],
        ['Domain spoofing', 'Fraud where cheap inventory is labelled as a well-known site'],
        ['ads.txt / sellers.json', 'Public IAB Tech Lab files listing who is allowed to sell a publisher’s space'],
        ['Viewability (MRC)', '50% of pixels in view for 1 continuous second (display) or 2 seconds (video)'],
        ['vCPM', 'Cost per 1,000 viewable impressions'],
        ['Brand safety', 'Avoiding clearly harmful content next to ads'],
        ['Brand suitability', 'Choosing content that fits a brand’s own values, beyond the basic safety floor']
      ],
      pitfalls: [
        'Buying the cheapest CPM and ignoring how little of it is real and viewable.',
        'Block-listing words like “earthquake” or “election” and cutting off all news.',
        'Trusting a seller that does not appear in the site’s ads.txt file.'
      ],
      uses: [
        'An agency reports cost per 1,000 viewable, valid impressions beside the media CPM.',
        'A buyer only bids on supply paths listed in ads.txt and sellers.json.',
        'A brand uses a verification vendor and gets refunds for invalid traffic.'
      ],
      interview: [
        { q: 'You paid ¥500 CPM; 20% was invalid, 62.5% of the rest viewable and 80% of that brand-safe. What did you really pay?', a: '¥500,000 for 1,000,000 → 400,000 good impressions, so ¥1,250 per 1,000 good impressions: 2.5× the headline CPM.' },
        { q: 'What is the difference between brand safety and brand suitability?', a: 'Safety avoids content that is harmful for any brand; suitability is each brand’s own choice of where it wants to appear.' }
      ]
    },
    'ai-bidding': {
      facts: [
        ['Automated bidding', 'The platform sets each bid in real time to reach a goal such as a target CPA or ROAS'],
        ['Target CPA', 'The average cost per conversion the advertiser asks the system to aim for'],
        ['Target ROAS', 'The revenue per yen of ad spend the system aims for; needs sale values'],
        ['Learning period', 'The first days after a change, when the model collects data and results swing'],
        ['Conversion value', 'The yen value sent with a conversion, so the model can tell big sales from small'],
        ['Generative AI creative', 'Ad text and images produced by AI; still the advertiser’s legal responsibility']
      ],
      pitfalls: [
        'Feeding the model a weak goal (page views, add-to-cart) and calling the result success.',
        'Changing targets every day so the model never leaves its learning period.',
        'Publishing AI-written claims (health, price, “No. 1”) without a human check.'
      ],
      uses: [
        'A shop sends order values to the platform and bids to a target ROAS.',
        'A team runs a holdout region to check the AI bidding really adds sales.',
        'A brand uses AI to draft many headlines, then a reviewer approves the ones that are true.'
      ],
      interview: [
        { q: 'How does a target-CPA bidder decide what to bid?', a: 'It predicts the chance of a conversion for each auction and bids roughly chance × target CPA, so on average the cost per conversion meets the target.' },
        { q: 'What guardrails would you put on automated bidding?', a: 'A goal that reflects real business value, budget caps, brand-safety rules, monitoring for sudden changes, and holdout tests to measure the true lift.' }
      ]
    }
  });
})();
