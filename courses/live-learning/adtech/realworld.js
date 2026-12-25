/* Advertising & Marketing Tech track: Real-world lessons (level 'pro'): a client case with a geo holdout,
 * launching a brand in Japan (media mix and the rules), and a tracking incident.
 * Notes panel: each step finds its lines by a fixed KEY. Every number on stage comes from the fixed data at
 * the top of each lesson, with a check that throws if it drifts. Every step paints its full end state.
 * People, companies and figures are fictional examples. Every class and id starts with tadtech- (realworld.css). */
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

  /* ======================= 1. Client Case: a Geo Holdout ======================= */
  (function () {
    var N = [
      ['t', '# Client Case: Branded Search'],
      ['t1', 'Hanami Tea asks: are brand ads worth it?'],
      ['', ''],
      ['q', '# The question'],
      ['q1', '- ROAS 800% in the platform report'],
      ['q2', '- But these people already searched for us'],
      ['', ''],
      ['d', '# Design: geo holdout'],
      ['d1', '- 10 regions: ads on in 5, off in 5'],
      ['d2', '- Check the groups match before the test'],
      ['', ''],
      ['r', '# Read the result'],
      ['r1', '- Lift = test − control'],
      ['r2', '- iROAS = lift ÷ ad spend'],
      ['r3', '- Profit = lift × margin − ad spend'],
      ['', ''],
      ['x', '# Decision'],
      ['x1', '- Cut brand bids, keep a small defence'],
      ['x2', '- Move the money to a tested video campaign']
    ];
    var at = finder(N, 'lift-test-case');
    var SPEND = 1000000, ATTR = 8000000, MARGIN = 40;
    var PRE = [20000000, 20000000], DURING = [24000000, 22800000];     /* test, control (¥, 4 weeks) */
    var ROAS = ATTR / SPEND * 100, LIFT = DURING[0] - DURING[1] * PRE[0] / PRE[1];
    var IROAS = LIFT / SPEND * 100, GROSS = LIFT * MARGIN / 100, PROFIT = GROSS - SPEND;
    if (ROAS !== 800 || LIFT !== 1200000 || IROAS !== 120 || GROSS !== 480000 || PROFIT !== -520000) throw new Error('lift-test-case: data drifted');
    var TEST = [0, 2, 4, 7, 9];          /* region indexes with ads on (picked at random) */
    var p = 'tadtech-r-l-';
    var K = kit(p, 'rep ask map tb res dec moral'.split(' '), []);
    var state = function (a, k) {
      for (var j = 0; j < 10; j++) K.tone(a, 'g' + j, k >= 2 ? (TEST.indexOf(j) >= 0 ? 'blue' : 'gray') : 'gray');
      a.text(p + 'p0', k >= 3 ? yen(PRE[0]) : '—'); a.text(p + 'p1', k >= 3 ? yen(PRE[1]) : '—');
      a.text(p + 'd0', k >= 4 ? yen(DURING[0]) : '—'); a.text(p + 'd1', k >= 4 ? yen(DURING[1]) : '—');
      a.text(p + 'lf', k >= 5 ? yen(LIFT) : '—');
      a.text(p + 'x0', k >= 5 ? yen(LIFT) : '—'); a.text(p + 'x2', k >= 5 ? IROAS + '%' : '—');
      a.text(p + 'x3', k >= 6 ? yen(GROSS) : '—'); a.text(p + 'x4', k >= 6 ? '−' + yen(-PROFIT) : '—');
      a[k >= 6 ? 'add' : 'rm'](p + 'x4', 'tadtech-bad');
    };
    S.push({
      level: 'pro', id: 'lift-test-case', title: 'Client Case: Do Brand Search Ads Pay?', pillar: 'Client case', file: 'lift-test-case.md',
      tag: 'A geo holdout shows that brand search ads with an <b>800% ROAS</b> in the report really add only <b>120%</b>, and lose money after costs.',
      code: notes(N),
      html:
        I(p + 'rep', 20, 20, '<div class="hd">Platform report · brand search</div>' +
          '<div class="tadtech-row"><i>Ad spend, 4 weeks</i><b>' + yen(SPEND) + '</b></div><div class="tadtech-row"><i>Credited revenue</i><b>' + yen(ATTR) + '</b></div>' +
          '<div class="tadtech-row"><i>ROAS</i><b class="tadtech-ok">' + ROAS + '%</b></div>', { w: 360, cls: 'card green hidden' }) +
        I(p + 'ask', 20, 150, '<div class="hd">The CMO asks</div><div class="tadtech-note">“These people typed our name. Would they have bought anyway?”</div>', { w: 360, cls: 'card purple hidden' }) +
        I(p + 'map', 400, 20, '<div class="hd">10 regions</div><div class="tadtech-grid">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (j) {
          return '<span class="card gray" id="' + p + 'g' + j + '">' + (j + 1) + '</span>';
        }).join('') + '</div><div class="tadtech-chipline"><span class="chip blue">Test: ads on</span><span class="chip gray">Control: ads off</span></div>', { w: 380, cls: 'card gray hidden' }) +
        I(p + 'tb', 400, 168, '<table class="tadtech-tbl"><tr><th>Sales</th><th>Test</th><th>Control</th></tr>' +
          '<tr><td>4 weeks before</td><td class="tadtech-n" id="' + p + 'p0">—</td><td class="tadtech-n" id="' + p + 'p1">—</td></tr>' +
          '<tr><td>During the test</td><td class="tadtech-n" id="' + p + 'd0">—</td><td class="tadtech-n" id="' + p + 'd1">—</td></tr>' +
          '<tr><td><b>Lift</b></td><td class="tadtech-n" id="' + p + 'lf">—</td><td></td></tr></table>', { w: 380, cls: 'card blue hidden' }) +
        I(p + 'res', 20, 150, '<div class="hd">What the ads added</div>' +
          '<div class="tadtech-row"><i>Extra revenue</i><b id="' + p + 'x0">—</b></div><div class="tadtech-row"><i>iROAS</i><b id="' + p + 'x2">—</b></div>' +
          '<div class="tadtech-row"><i>' + f('Gross profit ({m}%)', { m: MARGIN }) + '</i><b id="' + p + 'x3">—</b></div><div class="tadtech-row"><i>After ad spend</i><b id="' + p + 'x4">—</b></div>', { w: 360, cls: 'card amber hidden' }) +
        I(p + 'dec', 20, 300, '<div class="hd">Decision</div><div class="tadtech-chipline"><span class="chip red">Cut brand bids</span><span class="chip amber">Keep a small defence</span>' +
          '<span class="chip green">Move money to video, with its own test</span></div>', { w: 760, cls: 'card green hidden' }) +
        moral(p + 'moral', 'Ask what the ads changed, not what they touched'),
      steps: K.steps([
        { line: at('t', 't1', 'q', 'q1'), on: 'rep', say: f('Client: Hanami Tea. Its <b>brand search</b> ads (shown when people type the brand name) report a <b>ROAS of {r}%</b>.', { r: ROAS }) },
        { line: at('q2'), on: 'rep ask', say: 'The CMO is not sure: these people were already looking for Hanami Tea. <b>Would they have bought anyway</b>, through the free result just below?' },
        { line: at('d', 'd1'), on: 'rep ask map', say: 'The agency proposes a <b>geo holdout</b>: 10 regions, brand ads stay on in 5 (test) and are switched off in 5 (control) for 4 weeks.' },
        { line: at('d2'), on: 'rep ask map tb', say: f('First, check the groups are alike: in the 4 weeks before, both sold <b>{v}</b>.', { v: yen(PRE[0]) }) },
        { line: at('r'), on: 'rep ask map tb', say: f('During the test, the test regions sell <b>{a}</b>. The control regions, with no brand ads, still sell <b>{b}</b>.', { a: yen(DURING[0]), b: yen(DURING[1]) }) },
        { line: at('r1', 'r2'), on: 'rep res map tb', say: f('The real lift is {l} for {s} of ads: an <b>incremental ROAS of {i}%</b>, not {r}%.', { l: yen(LIFT), s: yen(SPEND), i: IROAS, r: ROAS }),
          fx: function (a) { a.flash(p + 'x2'); } },
        { line: at('r3'), on: 'rep res map tb', say: f('With a {m}% margin the extra sales earn {g}, so after the ad spend the ads <b>lose {p}</b> every 4 weeks.', { m: MARGIN, g: yen(GROSS), p: yen(-PROFIT) }) },
        { line: at('q2', 'r1'), on: 'rep res map tb', say: 'Why so different? The report credits every sale after an ad click, but most of those buyers would have clicked the <b>free result</b> instead.' },
        { line: at('x', 'x1', 'x2'), on: 'rep res map tb dec', say: 'The decision: cut brand bids, keep a small defence where rivals bid on the name, and move the money to video prospecting <b>with its own test</b>.' },
        { line: at('t1', 'x2'), on: 'rep res map tb dec moral', say: 'Ask what the ads <b>changed</b>, not what they touched.', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 2. Launching in Japan ======================= */
  (function () {
    var N = [
      ['t', '# Launching a Brand in Japan'],
      ['t1', 'Local media, local rules, local creative'],
      ['', ''],
      ['m', '# The market'],
      ['m1', '- Internet ad spend > TV, press, radio and'],
      ['m2', '  magazines combined (since 2021)'],
      ['m3', '- TV still gives fast reach'],
      ['m4', '- LINE: the main messaging app'],
      ['', ''],
      ['r', '# The rules'],
      ['r1', '- Stealth marketing ban: label paid posts'],
      ['r2', '- PMD Act: no cure claims for cosmetics'],
      ['r3', '- Tag notice and consent (TBA, APPI)'],
      ['', ''],
      ['l', '# Localize'],
      ['l1', '- Creative made in Japanese, not translated'],
      ['l2', '- Sell where people shop: drugstores']
    ];
    var at = finder(N, 'japan-launch');
    var BUDGET = 50;                              /* ¥ million, first year */
    var MIX = [['TV + connected TV', 15, '--blue'], ['LINE ads + account', 10, '--green'], ['Search', 8, '--purple'], ['Creators on Instagram, TikTok', 10, '--amber'], ['Drugstore retail media', 7, '--red']];
    var SUM = MIX.reduce(function (s, m) { return s + m[1]; }, 0);
    var pc = function (v) { return v * 100 / BUDGET; };
    if (SUM !== BUDGET || pc(MIX[0][1]) !== 30 || pc(MIX[2][1]) !== 16 || pc(MIX[4][1]) !== 14) throw new Error('japan-launch: data drifted');
    var SHOW = [0, 0, 1, 3, 5, 5, 5, 5, 5, 5];   /* how many mix rows are filled at each step */
    var RULE = [99, 99, 99, 99, 99, 0, 1, 2, 3, 3];   /* last rule ticked at each step (99: card hidden) */
    var p = 'tadtech-r-j-';
    var K = kit(p, 'cli mkt mix rules loc moral'.split(' '), []);
    var state = function (a, k) {
      MIX.forEach(function (m, j) {
        var on = j < SHOW[k];
        a.text(p + 'v' + j, on ? f('¥{v}M · {p}%', { v: m[1], p: pc(m[1]) }) : '—');
        a.css(p + 'b' + j, 'width', on ? (m[1] / 15 * 100) + '%' : '0%');
      });
      for (var j = 0; j < 4; j++) a[RULE[k] !== 99 && j <= RULE[k] ? 'add' : 'rm'](p + 'k' + j, 'tadtech-done');
    };
    var RULES = ['Paid creator posts clearly marked as ads (since Oct 2023)', 'Skincare claims checked against the PMD Act', 'Site notice of what tags send out (TBA, 2023)', 'Consent before sharing linkable data (APPI)'];
    S.push({
      level: 'pro', id: 'japan-launch', title: 'Launching a Brand in Japan', pillar: 'Japan market', file: 'japan-launch.md',
      tag: 'A Japan launch plan mixes <b>TV, LINE, search, creators and retail media</b>, and builds Japan’s advertising rules in from day one.',
      code: notes(N),
      html:
        I(p + 'cli', 20, 20, '<div class="hd">Client</div><b>Lumi Skin</b><div class="tadtech-sub">European skincare, new to Japan</div>' +
          '<div class="field"><i>First-year budget</i><b>' + f('¥{v}M', { v: BUDGET }) + '</b></div>', { w: 250, cls: 'card purple hidden' }) +
        I(p + 'mkt', 290, 20, '<div class="hd">The market</div><div class="tadtech-note">Internet ad spend has been larger than TV, newspapers, magazines and radio combined since 2021. TV still gives fast reach; LINE is the main messaging app.</div>', { w: 490, cls: 'card gray hidden' }) +
        I(p + 'mix', 20, 160, '<div class="hd">Media mix</div>' + MIX.map(function (m, j) {
          return '<div class="tadtech-row"><i>' + m[0] + '</i><b id="' + p + 'v' + j + '">—</b></div><div class="tadtech-bar tadtech-thin"><i id="' + p + 'b' + j + '" style="--c:var(' + m[2] + ')"></i></div>';
        }).join(''), { w: 370, cls: 'card blue hidden' }) +
        I(p + 'rules', 410, 160, '<div class="hd">Rules checklist</div>' + RULES.map(function (r, j) {
          return '<div class="tadtech-check" id="' + p + 'k' + j + '">' + r + '</div>';
        }).join(''), { w: 370, cls: 'card red hidden' }) +
        I(p + 'loc', 410, 160, '<div class="hd">Localize</div><div class="tadtech-chipline"><span class="chip green">Creative made in Japanese</span><span class="chip green">LINE account for CRM</span>' +
          '<span class="chip amber">Seasons: spring, summer UV, gifts</span><span class="chip blue">Drugstore shelf + retail media</span></div>', { w: 370, cls: 'card green hidden' }) +
        moral(p + 'moral', 'Local media, local creative, and the rules built in'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'cli', say: f('Client: <b>Lumi Skin</b>, a European skincare brand launching in Japan with <b>¥{v} million</b> for the first year.', { v: BUDGET }) },
        { line: at('m', 'm1', 'm2', 'm3', 'm4'), on: 'cli mkt', say: 'The market first: internet ad spend has been larger than all four traditional media combined since 2021, but TV still builds reach fast.' },
        { line: at('m3'), on: 'cli mkt mix', say: f('<b>TV and connected TV</b> get {v}%: a new brand needs many people to hear its name quickly.', { v: pc(MIX[0][1]) }) },
        { line: at('m4'), on: 'cli mkt mix', say: f('<b>LINE</b> ads plus a LINE official account ({a}%), and <b>search</b> ({b}%) to catch people who look the brand up.', { a: pc(MIX[1][1]), b: pc(MIX[2][1]) }) },
        { line: at('l2'), on: 'cli mkt mix', say: f('<b>Creators</b> on Instagram and TikTok ({a}%), and <b>retail media</b> at a drugstore chain ({b}%), where skincare is bought.', { a: pc(MIX[3][1]), b: pc(MIX[4][1]) }) },
        { line: at('r', 'r1'), on: 'cli mkt mix rules', say: 'Now the rules. Since October 2023, hiding that a post is paid counts as a <b>misleading representation</b>, so every creator post is marked as an ad.' },
        { line: at('r2'), on: 'cli mkt mix rules', say: 'The <b>PMD Act</b> (薬機法) limits what cosmetics may claim: no promises to cure or treat. Every claim gets a legal check.' },
        { line: at('r3'), on: 'cli mkt mix rules', say: 'The site gets a notice of what its tags send to other companies, and data that a partner will link to a person is shared only with consent.' },
        { line: at('l', 'l1', 'l2'), on: 'cli mkt mix loc', say: 'Finally, <b>localize</b>: creative made in Japanese rather than translated, a LINE account for CRM, and seasonal moments.' },
        { line: at('t1'), on: 'cli mkt mix loc moral', say: 'Local media, local creative, and <b>the rules built in</b>.', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 3. Incident: Tracking Breaks ======================= */
  (function () {
    var N = [
      ['t', '# Incident: Conversions Drop'],
      ['t1', 'Monday 09:00, the dashboard turns red'],
      ['', ''],
      ['a', '# 1. Is it business or tracking?'],
      ['a1', '- Compare with your own order data'],
      ['a2', '- Match rate = platform ÷ orders'],
      ['', ''],
      ['b', '# 2. What changed?'],
      ['b1', '- Weekend release: new checkout page'],
      ['b2', '- Conversion tag missing on the new page'],
      ['', ''],
      ['c', '# 3. Fix and clean up'],
      ['c1', '- Restore the tag, place a test order'],
      ['c2', '- Exclude the broken days from bidding'],
      ['c3', '- Upload the missing sales if possible'],
      ['', ''],
      ['d', '# 4. Prevent'],
      ['d1', '- Alert when match rate < 80%'],
      ['d2', '- Tracking check in every release']
    ];
    var at = finder(N, 'tracking-incident');
    var DAYS = ['Thu', 'Fri', 'Sat', 'Sun'];
    var ORDERS = [300, 296, 304, 305], CONV = [291, 287, 295, 183], ALERT = 80;
    var match = function (j) { return Math.round(CONV[j] / ORDERS[j] * 100); };
    var DROP = Math.round((CONV[2] - CONV[3]) / CONV[2] * 100);
    if (match(0) !== 97 || match(1) !== 97 || match(2) !== 97 || match(3) !== 60 || DROP !== 38 || match(3) >= ALERT) throw new Error('tracking-incident: data drifted');
    var p = 'tadtech-r-t-';
    var K = kit(p, 'tb bid tl fix prev moral'.split(' '), []);
    var state = function (a, k) {
      DAYS.forEach(function (d, j) {
        a.text(p + 'o' + j, k >= 2 ? String(ORDERS[j]) : '—');
        a.text(p + 'c' + j, String(CONV[j]));
        a.text(p + 'm' + j, k >= 3 ? match(j) + '%' : '—');
      });
      a[k >= 3 ? 'add' : 'rm'](p + 'm3', 'tadtech-bad');
      a[k >= 0 ? 'add' : 'rm'](p + 'c3', 'tadtech-bad');
      for (var j = 0; j < 3; j++) a[k >= 4 + j ? 'add' : 'rm'](p + 'e' + j, 'tadtech-done');
    };
    S.push({
      level: 'pro', id: 'tracking-incident', title: 'Incident: Conversions Drop Overnight', pillar: 'Incident', file: 'tracking-incident.md',
      tag: 'When reported sales crash, first ask <b>business or tracking?</b> Your own order data answers it, and a match-rate alert catches it next time.',
      code: notes(N),
      html:
        I(p + 'tb', 20, 20, '<table class="tadtech-tbl"><tr><th>Day</th><th>Orders (shop)</th><th>Platform sales</th><th>Match</th></tr>' + DAYS.map(function (d, j) {
          return '<tr><td>' + d + '</td><td class="tadtech-n" id="' + p + 'o' + j + '">—</td><td class="tadtech-n" id="' + p + 'c' + j + '">—</td><td class="tadtech-n" id="' + p + 'm' + j + '">—</td></tr>';
        }).join('') + '</table>', { w: 470, cls: 'card blue hidden' }) +
        I(p + 'bid', 20, 210, '<div class="hd">Automated bidding</div><div class="tadtech-note">Sees fewer sales, so it lowers bids. Less traffic means fewer real sales. Act fast.</div>', { w: 470, cls: 'card red hidden' }) +
        I(p + 'tl', 510, 20, '<div class="hd">Timeline</div><div class="tadtech-check" id="' + p + 'e0">Sat 23:00 release: new checkout page</div>' +
          '<div class="tadtech-check" id="' + p + 'e1">Mon 11:00 tag restored, test order seen</div><div class="tadtech-check" id="' + p + 'e2">Mon 12:00 broken days excluded</div>', { w: 270, cls: 'card gray hidden' }) +
        I(p + 'fix', 20, 210, '<div class="hd">Fix and clean up</div><div class="tadtech-chipline"><span class="chip green">Restore the tag</span><span class="chip green">Test order</span>' +
          '<span class="chip amber">Exclude broken days</span><span class="chip amber">Upload missing sales</span><span class="chip blue">Note it in the report</span></div>', { w: 470, cls: 'card green hidden' }) +
        I(p + 'prev', 510, 210, '<div class="hd">Prevent</div><div class="tadtech-note">' + f('Alert when the match rate falls below <b>{v}%</b>. Every release checks tracking, with a named owner.', { v: ALERT }) + '</div>', { w: 270, cls: 'card purple hidden' }) +
        moral(p + 'moral', 'Watch tracking like production: it steers the money'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'tb', say: f('Monday 09:00: the platform shows <b>{n} sales</b> for Sunday, down {d}% from {o}. Spend has not changed.', { n: CONV[3], d: DROP, o: CONV[2] }),
          fx: function (a) { a.flash(p + 'c3'); } },
        { line: at('t1'), on: 'tb bid', say: '<b>Automated bidding</b> also sees the drop and starts lowering bids. Every hour the problem lasts costs real sales.' },
        { line: at('a', 'a1'), on: 'tb bid', say: f('First question: business or tracking? The shop’s own system recorded <b>{v} orders</b> on Sunday: sales are fine.', { v: ORDERS[3] }) },
        { line: at('a2'), on: 'tb bid', say: f('The <b>match rate</b> (platform ÷ orders) is {m}% every day, then <b>{x}%</b>. Something broke between the shop and the platform.', { m: match(0), x: match(3) }),
          fx: function (a) { a.flash(p + 'm3'); } },
        { line: at('b', 'b1', 'b2'), on: 'tb tl bid', say: 'What changed? A late Saturday <b>release</b> moved the checkout to a new page, and the conversion tag was not added to it.' },
        { line: at('c', 'c1'), on: 'tb tl fix', say: 'Fix: the tag goes back on, and a <b>test order</b> confirms the platform sees the sale again.' },
        { line: at('c2', 'c3'), on: 'tb tl fix', say: 'Clean up: tell the bidding system to <b>ignore the broken days</b> (many platforms offer this), upload missing sales where possible, and note it in the report.' },
        { line: at('d', 'd1', 'd2'), on: 'tb tl fix prev', say: f('Prevent: an <b>alert</b> when the match rate falls below {v}%, and a tracking check in every release, with an owner.', { v: ALERT }) },
        { line: at('d1'), on: 'tb tl fix prev moral', say: 'Watch tracking <b>like production</b>: it steers the money.', wait: 3200 }
      ], state)
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lift-test-case': {
      facts: [
        ['Incrementality', 'The sales that would not have happened without the ads'],
        ['Geo holdout', 'Switching ads off in some regions and comparing them with similar regions where ads run'],
        ['Pre-period check', 'Confirming test and control behaved alike before the test starts'],
        ['iROAS', 'Incremental revenue ÷ ad spend; the honest version of ROAS'],
        ['Brand search', 'Ads shown when people search for the brand’s own name'],
        ['Defensive bidding', 'Keeping some brand ads where competitors bid on your name']
      ],
      pitfalls: [
        'Picking test regions by hand so the strongest regions end up in one group.',
        'Running the test for too short a time to see a difference beyond normal noise.',
        'Reading the lift without the margin: a positive iROAS can still lose money.'
      ],
      uses: [
        'A brand tests whether brand search, retargeting or TV really adds sales.',
        'An agency backs a budget shift with a holdout result instead of attribution credit.',
        'A finance team asks for incremental profit, not ROAS, before approving spend.'
      ],
      interview: [
        { q: 'Brand search shows ROAS 800%, but a holdout shows iROAS 120% at a 40% margin. What do you recommend?', a: 'The ads add revenue but lose money: 1.2× × 40% = 0.48 of spend comes back as profit. Cut brand bids, keep a small defence against competitors, and test the reallocated budget.' },
        { q: 'How do you make a geo test trustworthy?', a: 'Randomize or match regions, check the pre-period, run long enough, keep everything else the same, and agree the success metric before you start.' }
      ]
    },
    'japan-launch': {
      facts: [
        ['ステマ規制', 'Since 1 October 2023, hidden advertising is treated as a misleading representation under Japan’s Premiums and Representations Act'],
        ['薬機法 (PMD Act)', 'Limits claims for medicines, quasi-drugs and cosmetics; cosmetics may not claim to treat or cure'],
        ['Dentsu, Hakuhodo DY', 'The two largest advertising agency groups in Japan'],
        ['LINE official account', 'A brand account in LINE used for messages, coupons and membership cards'],
        ['Retail media', 'Ads sold by a retailer on its app, site and stores, using its shopper data'],
        ['日本の広告費', 'Dentsu’s yearly report on Japan’s ad spend, the usual source for market size']
      ],
      pitfalls: [
        'Translating global ads word for word instead of making Japanese creative.',
        'Letting creators post paid content without a clear ad label.',
        'Copying skincare claims from other markets that break the PMD Act in Japan.'
      ],
      uses: [
        'A foreign brand plans its first year in Japan with TV for reach and digital for action.',
        'An agency runs a legal check on every claim before a cosmetics launch.',
        'A brand uses a LINE official account to turn first buyers into members.'
      ],
      interview: [
        { q: 'What changed for influencer marketing in Japan in October 2023?', a: 'Stealth marketing became a designated misleading representation under the Premiums and Representations Act, so paid posts must make clear they are advertising; the advertiser is responsible.' },
        { q: 'Why might a new brand in Japan still use TV?', a: 'TV builds broad reach and trust quickly, especially with older audiences, and digital channels then convert the awareness it creates.' }
      ]
    },
    'tracking-incident': {
      facts: [
        ['Conversion tag', 'The script or pixel that tells the ad platform a sale happened'],
        ['Match rate', 'Platform-reported conversions ÷ orders in your own system; watch for sudden changes'],
        ['Data exclusion', 'A setting on some platforms that tells automated bidding to ignore days with broken data'],
        ['Offline conversion import', 'Uploading sales from your own system to the ad platform'],
        ['Tag manager', 'A tool to add and change tags without editing site code'],
        ['Release checklist', 'Steps every release must pass, including a test order that checks tracking']
      ],
      pitfalls: [
        'Cutting budgets on a tracking bug before checking real orders.',
        'Fixing the tag but leaving the broken days in the bidding data.',
        'Having no owner for tracking, so nobody tests it at release.'
      ],
      uses: [
        'An analytics team alerts when platform and shop numbers drift apart.',
        'Developers add a test purchase to the release checklist.',
        'An agency writes a short incident report for the client after a tracking outage.'
      ],
      interview: [
        { q: 'Reported conversions fall 38% overnight but spend is flat. What do you check first?', a: 'Real orders in your own system. If they are normal it is a tracking problem: find what changed (a release, a tag, consent settings), fix it, verify with a test order and clean up the bidding data.' },
        { q: 'How do you stop the same tracking incident happening again?', a: 'Monitor the match rate with an alert, add a tracking test to every release, and name an owner for tags.' }
      ]
    }
  });
})();
