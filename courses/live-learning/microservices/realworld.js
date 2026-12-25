/* Microservices & Event-driven Architecture track: Real world lessons (level 'pro').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the shared kit window.MSV from core.js; every lesson has one render(a, k) that paints the full
 * picture of step k, so jumping lands on the same picture as playback. Packets are decoration only.
 * Numbers on stage come from fixed data; a check throws if they drift. Effort figures are example estimates.
 * Every class and id starts with msv- (CSS: core.css + realworld.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, K = window.MSV;
  var S = [];

  /* ======================= 10. Strangler fig migration ======================= */
  (function () {
    var RPM = 2400, ROLL = [0, 0, 0, 0, 0, 10, 100, 100, 100], BUDGET = 0.5, ERR_NEW = 0.12, ERR_OLD = 0.15;
    var PRICE = 1999, RATE = 0.01;
    var legacyPts = Math.floor(PRICE * RATE), newPts = Math.round(PRICE * RATE);
    var route = function (pct, user) { return user % 100 < pct ? 'new' : 'legacy'; };
    if (RPM * 10 / 100 !== 240 || RPM * 50 / 100 !== 1200 || legacyPts !== 19 || newPts !== 20 ||
      route(10, 1234) !== 'legacy' || route(50, 1234) !== 'new' || !(ERR_NEW < BUDGET)) throw new Error('strangler: data');
    var MODS = ['orders', 'points', 'stock', 'billing'];
    var mods = K.ids('msv-sf-m', 4);
    var WIRES = ['msv-sf-w0', 'msv-sf-w1', 'msv-sf-w2', 'msv-sf-w3', 'msv-sf-w4'];
    var ALL = ['msv-sf-lbl', 'msv-sf-u', 'msv-sf-g', 'msv-sf-leg', 'msv-sf-new', 'msv-sf-ndb', 'msv-sf-bar', 'msv-sf-n', 'msv-sf-r1', 'msv-sf-r2', 'msv-sf-sh', 'msv-sf-sy', 'msv-sf-moral'].concat(mods);
    var paint = K.painter(ALL);
    var render = function (a, k) {
      var on = ['msv-sf-lbl', 'msv-sf-u', 'msv-sf-leg'].concat(mods);
      if (k >= 1) on.push('msv-sf-g');
      if (k >= 3) on.push('msv-sf-new', 'msv-sf-ndb');
      if (k >= 4 && k <= 6) on.push('msv-sf-bar');
      if (k === 4) on.push('msv-sf-sh');
      if (k >= 3 && k <= 6) on.push('msv-sf-sy');
      if (k >= 1) on.push('msv-sf-n');
      if (k === 5 || k === 6) on.push('msv-sf-r1', 'msv-sf-r2');
      if (k === 7) on = on.filter(function (id) { return id !== 'msv-sf-m1'; });
      if (k === 8) on.push('msv-sf-moral');
      paint(a, on);
      var pct = k === 5 ? 10 : k === 6 ? 100 : k >= 7 ? 100 : 0;
      var w = ['msv-sf-w0'];
      if (k >= 1) w = ['msv-sf-w1', 'msv-sf-w2'];
      if (k >= 4) w.push('msv-sf-w3');
      if (k >= 3 && k <= 6) w.push('msv-sf-w4');
      K.wires(a, WIRES, w);
      a.rm('msv-sf-w3', 'msv-async msv-ok');
      a.add('msv-sf-w3', k === 4 ? 'msv-async' : 'msv-ok');
      mods.forEach(function (id, i) {
        var t = 'gray';
        if (i === 1 && k >= 2) t = k >= 6 ? 'gray' : 'amber';
        K.tone(a, id, t);
        a.rm(id, 'dim');
        if (i === 1 && k === 6) a.add(id, 'dim');
      });
      a.text('msv-sf-m1-s', k === 6 ? 'no traffic' : k >= 2 ? 'first slice' : '');
      a.css('msv-sf-barf', 'width', pct + '%');
      a.text('msv-sf-barl', 'points traffic to the new service: <b>' + pct + '%</b> = ' + K.comma(RPM * pct / 100) + ' req/min');
      a.text('msv-sf-new-s', k === 3 ? 'backfill + sync from legacy' : k === 4 ? 'shadow: answers compared' : 'live · own database');
      K.tone(a, 'msv-sf-new', k === 4 ? 'purple' : 'green');
      K.val(a, 'msv-sf-r1', ERR_NEW < BUDGET ? 'green' : 'red', ERR_NEW + '%');
      K.val(a, 'msv-sf-r2', 'gray', ERR_OLD + '%');
      a.text('msv-sf-leg', '<span>' + (k >= 7 ? 'legacy · 3 modules left' : 'legacy order system · 15 years') + '</span>');
      var NOTE = ['',
        'Step one changes nothing for users: put a <b>routing facade</b> (gateway) in front. All traffic still goes to the legacy system.',
        'Pick the <b>first slice</b>: points. Clear boundary, few dependencies, and marketing asks for changes every month.',
        'Build the points service with its <b>own database</b>. Backfill old balances, then keep them in sync from the legacy database (CDC) during the move.',
        '<b>Shadow traffic</b>: copies of real requests, answers compared, users still served by legacy. A ' + K.comma(PRICE) + ' yen order earns ' + legacyPts + ' points in legacy but ' + newPts + ' in the new code: a rounding bug, fixed before go-live.',
        '<b>Canary</b>: route 10% of users (by user id, so each user sticks to one side). New error rate ' + ERR_NEW + '%, under the ' + BUDGET + '% rollback line. Rollback = change one routing rule.',
        'Step up to 50%, then <b>100%</b>. The legacy points module now gets no traffic.',
        'Delete the points module from the legacy system. The fig has replaced one branch; the next slice is <b>stock</b>.',
        'Strangle the old system slice by slice behind a facade; every step can be rolled back.'];
      if (k >= 1) K.say(a, 'msv-sf-n', ['', 'blue', 'amber', 'green', 'purple', 'green', 'green', 'blue', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'pro', id: 'strangler-migration', title: 'Migrating a Monolith: Strangler Fig', pillar: 'Migration', file: 'strangler.py',
      tag: 'Hoshino Mart, a fictional Japanese retailer, moves off a 15-year-old order system <b>one slice at a time</b>: a routing facade, a first service, shadow traffic, a canary, then delete the old code.',
      code: [
        'POINTS_RPM = 2400                  # points requests per minute',
        'ROLLOUT = [0, 1, 10, 50, 100]      # % of points traffic to the new service',
        'for pct in ROLLOUT:',
        '    print(pct, "% ->", POINTS_RPM * pct // 100, "req/min")',
        'def route(path, pct, user_id):     # the facade: sticky per user',
        '    if path.startswith("/points") and user_id % 100 < pct:',
        '        return "points-service"',
        '    return "legacy"',
        'print(route("/points/balance", 10, 1234))   # 34 >= 10 -> legacy',
        'print(route("/points/balance", 50, 1234))   # 34 < 50 -> points-service',
        'import math',
        '# shadow compare on a 1,999 yen order at 1% points',
        'legacy = math.floor(1999 * 0.01)  # 19: legacy rounds down',
        'new = round(1999 * 0.01)          # 20: new code rounded -> mismatch',
        'print(legacy, new)',
        'ROLLBACK_AT = 0.5                 # % errors that trigger a rollback',
        'print(0.12 < ROLLBACK_AT)         # True: keep going'
      ].join('\n'),
      html: svg(
        wire('msv-sf-w0', 'M 110 120 L 110 186') + wire('msv-sf-w1', 'M 110 104 L 196 104') + wire('msv-sf-w2', 'M 300 130 L 300 186') +
        wire('msv-sf-w3', 'M 404 104 L 560 104') + wire('msv-sf-w4', 'M 404 236 C 500 236, 560 200, 596 166', { cls: 'msv-async' })
      ) +
        K.label('msv-sf-lbl', 20, 12, 'Hoshino Mart · stores + online · <b>points</b> requests ' + K.comma(RPM) + ' / min') +
        K.svc('msv-sf-u', 20, 72, 180, 'customers', 'app · web · stores', 'blue', 56) +
        K.svc('msv-sf-g', 200, 72, 200, 'routing facade', 'gateway · rules per path', 'purple', 56) +
        I('msv-sf-leg', 20, 186, '<span></span>', { w: 380, h: 96, cls: 'msv-reg gray hidden' }) +
        MODS.map(function (m, i) { return K.svc('msv-sf-m' + i, 32 + i * 92, 204, 86, m, '', 'gray', 64); }).join('') +
        K.svc('msv-sf-new', 560, 72, 220, 'points service', '', 'green', 64) +
        K.db('msv-sf-ndb', 600, 150, 140, '▤ points_db', 'green') +
        I('msv-sf-sh', 420, 114, 'copy of each request', { cls: 'msv-msg purple hidden' }) +
        I('msv-sf-sy', 470, 236, 'sync (CDC)', { cls: 'msv-msg purple hidden' }) +
        I('msv-sf-bar', 440, 296, '<div class="label" id="msv-sf-barl"></div><span class="msv-bar green"><i id="msv-sf-barf"></i></span>', { w: 340, cls: 'hidden' }) +
        K.note('msv-sf-n', 20, 296, 400) +
        K.ro('msv-sf-r1', 440, 336, 160, 'new · error rate') +
        K.ro('msv-sf-r2', 620, 336, 160, 'legacy · error rate') +
        K.moral('msv-sf-moral', 'Replace the old system slice by slice, never in one big bang'),
      steps: K.steps(render, [
        [[0], 'Hoshino Mart’s order system is <b>15 years old</b>. Every change waits for a quarterly release, and a full rewrite would freeze new features for years.'],
        [[4, 7], 'First, a <b>routing facade</b> goes in front. Nothing changes for customers yet: every route still points to legacy.', function (a) { a.send('msv-sf-u', 'msv-sf-g', 'request'); }],
        [[5], 'The first slice is <b>points</b>, which matter a lot in Japanese retail: a clear boundary with frequent change requests.', function (a) { a.flash('msv-sf-m1'); }],
        [[0], 'The new points service gets its <b>own database</b>, backfilled and kept in sync from the legacy one during the move.'],
        [[10, 11, 12, 13, 14], 'Shadow traffic compares answers without risk, and finds a rounding difference: ' + legacyPts + ' vs ' + newPts + ' points.', function (a) { a.flash('msv-sf-sh'); }],
        [[1, 2, 3, 5, 8, 15, 16], 'Canary: 10% of users, picked by user id so each one stays on one side. Errors ' + ERR_NEW + '% vs ' + ERR_OLD + '% legacy.'],
        [[1, 9], '50%, then <b>100%</b>. Each step waits a few days with dashboards open; rollback is one rule.'],
        [[6], 'With no traffic left, the legacy points module is <b>deleted</b>. Next slice: stock.'],
        [[4], 'Facade, slice, sync, shadow, canary, delete — and repeat. The old system shrinks safely.', null, 4000]
      ])
    });
  })();

  /* ======================= 11. Incident: consumer lag in a sale ======================= */
  (function () {
    var IN = 1200, PARTS = 8, OLD = 400, NEW = 250;
    var out = function (c, per) { return Math.min(c, PARTS) * per; };
    var growth = IN - out(4, NEW);
    var lag10 = growth * 10 * 60, lag30 = growth * 30 * 60;
    var drain = out(8, NEW) - IN;
    var mins = lag30 / drain / 60;
    var msDiff = 1000 / NEW - 1000 / OLD;
    if (out(4, OLD) !== 1600 || out(4, NEW) !== 1000 || growth !== 200 || lag10 !== 120000 || lag30 !== 360000 ||
      drain !== 800 || mins !== 7.5 || out(12, NEW) !== 2000 || msDiff.toFixed(1) !== '1.5') throw new Error('lag incident: data');
    /* lag chart: minutes since 19:00 */
    var TS = [0, 5, 10, 15, 20, 25, 30, 32.5, 35, 37.5];
    var lagAt = function (t) { return t <= 30 ? growth * t * 60 : Math.max(0, lag30 - drain * (t - 30) * 60); };
    var bars = K.ids('msv-lg-b', TS.length), cons = K.ids('msv-lg-c', 8);
    var ALL = ['msv-lg-lbl', 'msv-lg-ax', 'msv-lg-n', 'msv-lg-r1', 'msv-lg-r2', 'msv-lg-r3', 'msv-lg-rel', 'msv-lg-al', 'msv-lg-rep', 'msv-lg-moral'].concat(bars, cons);
    var paint = K.painter(ALL);
    var BX = 30, BW = 34, BG = 6, BH = 150, BY = 70;
    /* per step: how many bars, consumers, per-consumer rate */
    var NB = [1, 3, 3, 3, 7, 10, 10, 10, 10], NC = [4, 4, 4, 4, 8, 8, 4, 4, 4], PER = [NEW, NEW, NEW, NEW, NEW, NEW, OLD, OLD, OLD];
    var render = function (a, k) {
      var on = ['msv-lg-lbl', 'msv-lg-ax', 'msv-lg-r1', 'msv-lg-r2', 'msv-lg-r3'].concat(bars.slice(0, NB[k]), cons.slice(0, NC[k]));
      if (k >= 1) on.push('msv-lg-n');
      if (k === 1) on.push('msv-lg-al');
      if (k === 3) on.push('msv-lg-rel');
      if (k === 7) on.push('msv-lg-rep');
      if (k === 8) on.push('msv-lg-moral');
      paint(a, on);
      bars.forEach(function (id, i) {
        var v = lagAt(TS[i]);
        a.css(id, 'height', Math.max(2, Math.round(BH * v / lag30)) + 'px');
        a.css(id, 'top', (BY + BH - Math.max(2, Math.round(BH * v / lag30))) + 'px');
        K.tone(a, id, TS[i] > 30 ? 'green' : 'red');
      });
      cons.forEach(function (id, i) { a.text(id + '-s', PER[k] + '/s'); K.tone(a, id, i >= 4 ? 'green' : PER[k] === OLD ? 'green' : 'amber'); });
      var o = out(NC[k], PER[k]);
      K.val(a, 'msv-lg-r1', 'blue', K.comma(IN));
      K.val(a, 'msv-lg-r2', o >= IN ? 'green' : 'red', K.comma(o));
      var lagNow = [0, lag10, lag10, lag10, lag30, 0, 0, 0, 0][k];
      K.val(a, 'msv-lg-r3', lagNow ? 'red' : 'green', K.comma(lagNow));
      var NOTE = ['',
        '19:10 — the <b>lag alert</b> fires: ' + K.comma(lag10) + ' order events waiting, and rising. Coupon emails and points are now minutes late.',
        'Check the rates: ' + K.comma(IN) + ' events/s in, but 4 consumers × ' + NEW + '/s = ' + K.comma(out(4, NEW)) + '/s out. Lag grows by <b>' + growth + ' per second</b>.',
        'Yesterday each consumer did ' + OLD + '/s. Today’s 15:00 release added a <b>synchronous call</b> to the coupon service: +' + msDiff.toFixed(1) + ' ms per event.',
        '19:30 — lag ' + K.comma(lag30) + '. Quick fix first: <b>scale to 8 consumers</b>, the maximum, because the topic has ' + PARTS + ' partitions.',
        'Out-rate ' + K.comma(out(8, NEW)) + '/s, so the backlog drains at ' + drain + '/s: ' + K.comma(lag30) + ' ÷ ' + drain + ' = <b>' + mins + ' minutes</b> to zero.',
        'Then the real fix: move the coupon call off the hot path (or roll back). Back to ' + OLD + '/s each, so 4 consumers give ' + K.comma(out(4, OLD)) + '/s again, with headroom.',
        'Next day: a blameless <b>incident report</b> (Japanese clients often ask for a 障害報告書 with 再発防止策, preventive measures): timeline, cause, fixes.',
        'Watch lag growth, load-test consumers before a sale, and keep partition headroom.'];
      if (k >= 1) K.say(a, 'msv-lg-n', ['', 'red', 'red', 'amber', 'amber', 'green', 'green', 'blue', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'pro', id: 'lag-incident', title: 'Incident: Consumer Lag in a Big Sale', pillar: 'Operations', file: 'incident.py',
      tag: 'During Sakura Market’s year-end sale, order events pile up faster than consumers can read them. Find the <b>rate gap</b>, scale out within the <b>partition limit</b>, fix the cause, and write it up.',
      code: [
        'IN_RATE = 1200                     # events/s at the sale peak',
        'PARTITIONS = 8',
        'def out_rate(consumers, per_consumer):',
        '    return min(consumers, PARTITIONS) * per_consumer',
        'print(out_rate(4, 400))            # 1600: fine before the release',
        'print(out_rate(4, 250))            # 1000: falling behind',
        'print(round(1000 / 250 - 1000 / 400, 1))  # +1.5 ms per event',
        'growth = IN_RATE - out_rate(4, 250)       # 200 events/s',
        'print(growth * 10 * 60)            # 120000 at the 19:10 alert',
        'lag = growth * 30 * 60             # 360000 at 19:30',
        'drain = out_rate(8, 250) - IN_RATE        # 800 events/s',
        'print(lag, lag / drain / 60)       # 360000 7.5 minutes',
        'print(out_rate(12, 250))           # still 2000: partitions cap it',
        'ACTIONS = ["alert on lag growth, not only size",',
        '           "load-test consumers before each sale",',
        '           "keep partitions above peak consumers"]'
      ].join('\n'),
      html:
        K.label('msv-lg-lbl', 20, 12, 'Sakura Market · year-end sale · topic <b>orders</b> · ' + PARTS + ' partitions') +
        K.label('msv-lg-ax', BX, BY + BH + 6, 'lag (events waiting) · 19:00 → 19:37') +
        TS.map(function (t, i) { return I('msv-lg-b' + i, BX + i * (BW + BG), BY + BH - 2, '', { w: BW, h: 2, cls: 'msv-seg red hidden' }); }).join('') +
        I('msv-lg-al', 150, 44, '🔔 19:10 lag alert', { cls: 'msv-msg red msv-solid hidden' }) +
        I('msv-lg-rel', 150, 44, '15:00 release: + sync coupon call', { cls: 'msv-msg amber msv-solid hidden' }) +
        cons.map(function (c, i) { return K.svc(c, 470 + (i % 4) * 78, 50 + Math.floor(i / 4) * 66, 72, 'c' + (i + 1), '', 'amber', 58); }).join('') +
        K.ro('msv-lg-r1', 470, 190, 96, 'in / s') +
        K.ro('msv-lg-r2', 576, 190, 96, 'out / s') +
        K.ro('msv-lg-r3', 682, 190, 98, 'lag') +
        I('msv-lg-rep', 470, 256, '<b>障害報告書</b> · timeline · cause · 再発防止策', { cls: 'msv-msg blue hidden' }) +
        K.note('msv-lg-n', 20, 290, 760) +
        K.moral('msv-lg-moral', 'Lag is a rate problem: compare in and out before you touch anything'),
      steps: K.steps(render, [
        [[0], '19:00, year-end sale. Order events arrive at <b>' + K.comma(IN) + ' per second</b>.'],
        [[8], 'Ten minutes later the lag alert fires.', function (a) { a.flash('msv-lg-al'); }],
        [[2, 3, 5, 7], 'Lag is a <b>rate</b> problem: compare events in with events out.'],
        [[4, 6], 'What changed? The afternoon release. A synchronous call made each event slower.', function (a) { a.flash('msv-lg-rel'); }],
        [[1, 3, 9, 12], 'Scale consumers to 8. Adding a 12th would do nothing: <b>one consumer per partition</b>.', function (a) { a.flash(cons.slice(4)); }],
        [[10, 11], 'The backlog drains in about ' + mins + ' minutes.'],
        [[4], 'Remove the cause, so the next peak does not need emergency scaling.'],
        [[13, 14, 15], 'Write it up without blame and turn each lesson into an action with an owner.'],
        [[0], 'Measure in vs out, scale within the partition limit, fix the cause, then prevent it.', null, 4000]
      ])
    });
  })();

  /* ======================= 12. When not to split ======================= */
  (function () {
    var D = [['separate teams', 1], ['different load', 2], ['independent releases', 2], ['ops readiness', 1], ['clear domain', 2]];
    var score = D.reduce(function (s, d) { return s + d[1]; }, 0), MAXS = 5 * D.length, BAR = 15;
    var ASKED = 15, OPS_H = 6;
    var MODS = ['orders', 'catalog', 'billing', 'delivery', 'notify'];
    if (score !== 8 || MAXS !== 25 || ASKED * OPS_H !== 90 || score >= BAR) throw new Error('not-split: data');
    var drv = K.ids('msv-ns-d', D.length), mods = K.ids('msv-ns-m', MODS.length), crit = K.ids('msv-ns-c', 3);
    var ALL = ['msv-ns-lbl', 'msv-ns-rfp', 'msv-ns-f', 'msv-ns-tot', 'msv-ns-o1', 'msv-ns-o2', 'msv-ns-mm', 'msv-ns-n', 'msv-ns-db', 'msv-ns-ev', 'msv-ns-k1', 'msv-ns-k2', 'msv-ns-kl', 'msv-ns-moral'].concat(drv, mods, crit);
    var paint = K.painter(ALL);
    var render = function (a, k) {
      var on = ['msv-ns-lbl', 'msv-ns-rfp'];
      if (k >= 1 && k <= 4) on.push('msv-ns-f');
      if (k >= 2 && k <= 3) on = on.concat(drv);
      if (k === 3) on.push('msv-ns-tot');
      if (k === 4) on.push('msv-ns-o1', 'msv-ns-o2', 'msv-ns-k1', 'msv-ns-k2', 'msv-ns-kl');
      if (k >= 5) on = on.concat(['msv-ns-mm', 'msv-ns-db', 'msv-ns-ev'], mods);
      if (k >= 6) on = on.concat(crit);
      if (k >= 1) on.push('msv-ns-n');
      if (k === 8) on.push('msv-ns-moral');
      paint(a, on);
      drv.forEach(function (id, i) {
        a.css(id + 'f', 'width', (100 * D[i][1] / 5) + '%');
        K.tone(a, id, D[i][1] >= 3 ? 'green' : 'amber');
      });
      K.val(a, 'msv-ns-tot', score >= BAR ? 'green' : 'amber', score + ' / ' + MAXS + ' · split bar ' + BAR);
      K.val(a, 'msv-ns-o1', 'red', ASKED * OPS_H + ' h / month');
      K.val(a, 'msv-ns-o2', 'green', OPS_H + ' h / month');
      a.text('msv-ns-rfp-s', k >= 5 ? 'our proposal: modular monolith' : 'RFP: 15 microservices on Kubernetes');
      K.tone(a, 'msv-ns-rfp', k >= 5 ? 'green' : 'purple');
      var NOTE = ['',
        'The facts: <b>6 developers in one team</b>, about 300 business customers, around 2,000 orders a day, no on-call or platform team yet.',
        'Score each reason to split from 1 (weak) to 5 (strong). None is strong here.',
        'Total <b>' + score + ' / ' + MAXS + '</b>, under the team’s bar of ' + BAR + '. The reasons microservices exist — many teams, very different load — are missing.',
        'Running cost, as an example estimate: ' + ASKED + ' services × ' + OPS_H + ' h of upkeep a month = <b>' + ASKED * OPS_H + ' h</b>, against ' + OPS_H + ' h for one deployable. That is time taken from features.',
        'Proposal: a <b>modular monolith</b>. One deploy, five modules with strict boundaries; each module owns its tables and talks to others through its interface or events.',
        'Write the <b>split criteria</b> into the basic design (基本設計書), so a later phase knows when to extract a module.',
        'Explain it in business terms: faster first release, lower running cost, and a clear path to services when growth asks for it.',
        'Microservices solve problems of scale and team size. Without those problems, they are only cost.'];
      if (k >= 1) K.say(a, 'msv-ns-n', ['', 'blue', 'amber', 'amber', 'red', 'green', 'blue', 'green', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'pro', id: 'when-not-to-split', title: 'When Not to Split', pillar: 'Architecture', file: 'decide.py',
      tag: 'A client asks for microservices. Score the real <b>reasons to split</b>, count the running cost, and you may propose a <b>modular monolith</b> with clear split criteria instead.',
      code: [
        '# Naniwa Foods RFP: new B2B ordering system',
        'DRIVERS = {"separate teams": 1, "different load": 2,',
        '           "independent releases": 2, "ops readiness": 1,',
        '           "clear domain": 2}        # 1 = weak reason, 5 = strong',
        'score = sum(DRIVERS.values())',
        'print(score, "/", 5 * len(DRIVERS))  # 8 / 25',
        'SPLIT_BAR = 15',
        'print("microservices" if score >= SPLIT_BAR else "modular monolith")',
        'OPS_H = 6                            # example upkeep hours per deployable / month',
        'print(15 * OPS_H, "h vs", OPS_H, "h")  # 90 h vs 6 h',
        'MODULES = ["orders", "catalog", "billing", "delivery", "notify"]',
        'SPLIT_WHEN = ["a module gets its own team",',
        '              "its load is 10x the rest",',
        '              "it needs its own release rhythm"]',
        'for m in MODULES:',
        '    print(m, "-> own tables, public interface, events via outbox")'
      ].join('\n'),
      html:
        K.label('msv-ns-lbl', 20, 12, 'Naniwa Foods (Osaka) · B2B ordering · <b>RFP review</b>') +
        K.svc('msv-ns-rfp', 20, 44, 300, 'Naniwa Foods', '', 'purple', 56) +
        I('msv-ns-f', 340, 44, '<div class="msv-t">facts</div><div class="msv-s">6 devs · 1 team · 300 customers · 2,000 orders/day</div>', { w: 440, h: 56, cls: 'card msv-svc blue hidden' }) +
        D.map(function (d, i) {
          return I('msv-ns-d' + i, 20, 118 + i * 30, '<span class="msv-dn">' + d[0] + '</span><span class="msv-bar"><i id="msv-ns-d' + i + 'f"></i></span><b class="msv-dv">' + d[1] + '</b>',
            { w: 440, h: 24, cls: 'msv-dr amber hidden' });
        }).join('') +
        K.ro('msv-ns-tot', 480, 140, 300, 'reasons to split') +
        K.ro('msv-ns-o1', 20, 130, 250, ASKED + ' microservices · upkeep') +
        K.ro('msv-ns-o2', 290, 130, 250, 'modular monolith · upkeep') +
        I('msv-ns-k1', 20, 200, K.range(ASKED).map(function () { return '<i class="msv-blk red"></i>'; }).join(''), { w: 250, cls: 'hidden' }) +
        I('msv-ns-k2', 290, 200, '<i class="msv-blk green"></i>', { w: 250, cls: 'hidden' }) +
        K.label('msv-ns-kl', 20, 250, 'one block = one deployable: pipeline · monitoring · patches · on-call') +
        I('msv-ns-mm', 20, 112, '<span>one deployable · modular monolith</span>', { w: 500, h: 74, cls: 'msv-reg green hidden' }) +
        MODS.map(function (m, i) { return I('msv-ns-m' + i, 32 + i * 97, 130, '<div class="msv-t">' + m + '</div>', { w: 88, cls: 'card msv-svc green hidden' }); }).join('') +
        K.db('msv-ns-db', 20, 200, 500, '▤ one database · one schema per module (orders.*, catalog.* …)', 'green') +
        I('msv-ns-ev', 20, 240, 'modules talk through interfaces + events (outbox), never each other’s tables', { cls: 'msv-msg green hidden' }) +
        ['own team', '10× load', 'own release rhythm'].map(function (c, i) { return I('msv-ns-c' + i, 540, 112 + i * 28, 'split when: ' + c, { cls: 'msv-msg blue hidden' }); }).join('') +
        K.note('msv-ns-n', 20, 290, 760) +
        K.moral('msv-ns-moral', 'Split for real reasons — teams and load — not because the RFP says so'),
      steps: K.steps(render, [
        [[0], 'Naniwa Foods, a fictional Osaka food wholesaler, sends an RFP: “<b>15 microservices on Kubernetes</b>” for a new ordering system.'],
        [[0], 'Before agreeing, collect the facts that decide architecture: team size, load, release needs, operations.'],
        [[1, 2, 3], 'Score the drivers that make microservices worth their cost.'],
        [[4, 5, 6, 7], 'The score says <b>modular monolith</b>.', function (a) { a.flash('msv-ns-tot'); }],
        [[8, 9], 'Count the running cost too: pipelines, monitoring, upgrades and on-call grow with every service.'],
        [[10, 14, 15], 'Design five modules with strict boundaries inside <b>one deployable</b>.', function (a) { a.flash(mods); }],
        [[11, 12, 13], 'Write down <b>when</b> to split, so the boundary work is reused later.', function (a) { a.flash(crit); }],
        [[7], 'Present it as a business choice, with a path to services when growth asks for it.'],
        [[0], 'The best architecture fits the team and the problem you have today.', null, 4000]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'strangler-migration': {
      facts: [
        ['Strangler fig', 'Replace a legacy system gradually: new parts grow around it until the old part can be removed'],
        ['Routing facade', 'A gateway or proxy that decides, per route, whether legacy or new code answers'],
        ['Shadow traffic', 'Copies of real requests sent to the new code; answers compared, not returned to users'],
        ['Canary release', 'Send a small share of real traffic to the new version and watch it before going further']
      ],
      pitfalls: [
        'A big-bang rewrite that must match years of hidden legacy behaviour on day one.',
        'Two systems writing the same data during the move with no clear owner; decide which side is the source of truth at each phase.',
        'Random per-request routing, so one customer sees different answers on each click; route by user.',
        'Never deleting the legacy code, so you run both forever.'
      ],
      uses: [
        'Moving an on-premises order or billing system to the cloud piece by piece.',
        'Replacing a vendor package module by module while the business keeps running.'
      ],
      interview: [
        { q: 'How would you choose the first service to extract?', a: 'A slice with a clear boundary, few dependencies on the rest, real business value and frequent changes — valuable enough to matter, small enough to finish. Avoid the most central, risky part first.' },
        { q: 'Why use shadow traffic before a canary?', a: 'Shadow traffic finds differences in behaviour (like rounding rules) using real requests without any user impact. The canary then tests real responses on a small share of users with an easy rollback.' }
      ]
    },
    'lag-incident': {
      facts: [
        ['Consumer lag', 'Events written but not yet processed; grows when in-rate exceeds out-rate'],
        ['Drain time', 'Lag ÷ (out-rate − in-rate)'],
        ['Partition cap', 'Within one consumer group, at most one consumer per partition does work'],
        ['Blameless postmortem', 'An incident review that looks for system causes and fixes, not people to blame'],
        ['障害報告書 / 再発防止策', 'Incident report / preventive measures — often requested by Japanese clients after an outage']
      ],
      pitfalls: [
        'Alerting only on a fixed lag size; alert on lag that keeps growing too.',
        'Scaling consumers past the partition count and expecting more throughput.',
        'Adding a synchronous call in a consumer without load-testing at peak rates.',
        'Fixing the symptom (more consumers) and never the cause.'
      ],
      uses: [
        'Year-end and other seasonal sales, campaign launches and ticket releases.',
        'Capacity planning: choose partition counts with headroom over the peak consumer count.'
      ],
      interview: [
        { q: 'Lag is growing. What do you check first?', a: 'Compare the in-rate with the out-rate per consumer and per partition. Then look at what changed (deploys, a slow dependency, a hot partition) before scaling.' },
        { q: 'Why might adding consumers not help?', a: 'If there are more consumers than partitions, the extras sit idle. If one partition is hot or the bottleneck is a downstream service, more consumers do not fix it either.' }
      ]
    },
    'when-not-to-split': {
      facts: [
        ['Modular monolith', 'One deployable with strict internal module boundaries and module-owned data'],
        ['Split criteria', 'Written conditions for extracting a module (own team, very different load, own release rhythm)'],
        ['Operating cost', 'Pipelines, monitoring, upgrades, security patches and on-call — paid per deployable'],
        ['Conway’s law', 'Systems tend to mirror the communication structure of the organisation that builds them']
      ],
      pitfalls: [
        'Choosing microservices because the RFP or a trend says so, without the team or load to justify them.',
        'A “modular” monolith whose modules read each other’s tables; then later splits are as hard as ever.',
        'Agreeing to an architecture before collecting team size, load and operations facts.'
      ],
      uses: [
        'Proposals and architecture reviews for new systems with small teams.',
        'Start-ups that want to move fast now and keep the option to split later.'
      ],
      interview: [
        { q: 'A client insists on microservices for a small team. What do you do?', a: 'Lay out the facts (team, load, operations), score the reasons to split, show the running cost, and offer a modular monolith with documented split criteria. Explain it in terms of cost, speed and risk, and record the decision.' },
        { q: 'How does a modular monolith keep the option to split later?', a: 'Each module owns its data, exposes a clear interface and publishes events, so extracting it later is mostly an infrastructure change, not a redesign.' }
      ]
    }
  });
})();
