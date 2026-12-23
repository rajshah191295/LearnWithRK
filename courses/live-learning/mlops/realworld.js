/* MLOps track — real-world lessons (level 'pro'): applied cases at a fictional online grocer, Brightcart.
 * 1. When to retrain (cost of drift)  2. Rolling back the right thing (incident)
 * 3. Serving cost (pick the hardware)  4. Designing a small ML platform (what to build first)
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data next to each scene (checks throw if it drifts),
 * and every step sets its end state directly (a.later runs at once while fast-forwarding), so a deep
 * link lands on the same picture as live playback. CSS lives in realworld.css; every class and
 * element id is prefixed dmo-p-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dmo-p-';
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var px = function (s) { return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (x) { return P + x; }).join(' '); };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var It = function (id, x, y, html, o) { return I(P + id, x, y, html, o); };
  var Wr = function (id, d, o) { return wire(P + id, d, o); };
  var path = function (id, d, cls) { return '<path id="' + P + id + '" class="' + cls + '" d="' + d + '"/>'; };
  var moral = function (text) { return It('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var money = function (n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
  var pctx = function (v) { return Math.round(v * 100) + '%'; };
  var field = function (id, k, v) { return '<div class="field"><i>' + k + '</i><b class="' + P + 'v" id="' + P + id + '">' + v + '</b></div>'; };
  /* the animation API with every id prefixed */
  var B = function (a) {
    var pt = function (t) { return typeof t === 'string' ? P + t : t; };
    var b = {
      show: function (s) { a.show(px(s)); },
      hide: function (s) { a.hide(px(s)); },
      add: function (s, c) { a.add(px(s), c); },
      rm: function (s, c) { a.rm(px(s), c); },
      set: function (s, v) { a.set(px(s), v); },
      text: function (s, v) { a.text(px(s), v); },
      css: function (s, p, v) { a.css(px(s), p, v); },
      draw: function (s) { a.draw(px(s)); },
      flash: function (s, c) { a.flash(px(s), c); },
      later: function (ms, fn) { a.later(ms, fn); },
      send: function (f, t, l, c) { a.send(pt(f), pt(t), l, c); },
      tone: function (s, t) { a.rm(px(s), TONES); if (t) a.add(px(s), t); }
    };
    return b;
  };

  var S = [];

  /* ======================= 1. When to retrain: a cost case ======================= */
  var RT = { base: 4.0, errCost: 250, runCost: 250, trig: 5.0 };
  var DRIFT = [0.1, 0.2, 0.2, 0.3, 1.6, 0.2, 0.2, 0.2];     /* minutes of extra error the world adds each week */
  var simulate = function (policy) {
    var maes = [], runs = 0, extra = 0, fired = [];
    DRIFT.forEach(function (d, w) {
      var due = policy === 'weekly' || (policy === 'trigger' && maes.length > 0 && maes[maes.length - 1] >= RT.trig);
      if (due) { runs++; extra = 0; fired.push(w); }
      extra += d;
      maes.push(Math.round((RT.base + extra) * 10) / 10);
    });
    var err = maes.reduce(function (s, m) { return s + (m - RT.base); }, 0) * RT.errCost;
    return { mae: maes, err: Math.round(err), rt: runs * RT.runCost, runs: runs, fired: fired, tot: Math.round(err) + runs * RT.runCost };
  };
  var POL = ['never', 'weekly', 'trigger'];                   /* keys only, never shown */
  var POL_TONE = ['gray', 'amber', 'green'];
  var POL_NAME = ['never', 'every week', 'on trigger'];
  var SIM = POL.map(simulate);
  var LATE = Math.round((SIM[2].mae[4] - RT.base) * RT.errCost);   /* week 5 cost under the trigger */
  if (SIM.map(function (s) { return s.tot; }).join() !== '3125,2750,1575' || SIM[1].runs !== 8 || SIM[2].runs !== 1 ||
      SIM[2].fired.join() !== '5' || SIM[0].mae[7] !== 7.0 || LATE !== 600) throw new Error('mo-retrain-on-drift: data');
  var SAVE_W = SIM[1].tot - SIM[2].tot, SAVE_N = SIM[0].tot - SIM[2].tot;   /* 1175, 1550 */

  var wx = function (w) { return 96 + w * 50; };                 /* week index 0..7 -> x */
  var my = function (m) { return 320 - (m - 4) * 70; };           /* MAE minutes -> y */
  var polD = function (k) {
    return SIM[k].mae.map(function (m, w) { return (w ? 'L ' : 'M ') + wx(w) + ' ' + my(m).toFixed(1); }).join(' ');
  };
  var rtRow = function (k) {
    return '<div class="' + P + 'tr ' + P + 'c4 ' + POL_TONE[k] + ' hidden" id="' + P + 'r' + k + '"><span>' + POL_NAME[k] + '</span>' +
      '<span>' + money(SIM[k].err) + '</span><span>' + money(SIM[k].rt) + '</span><b id="' + P + 'r' + k + 't">' + money(SIM[k].tot) + '</b></div>';
  };
  var rtLine = function (b, k) {
    b.draw('ln' + k); b.show('lg' + k + ' end' + k + ' r' + k);
  };

  S.push({
    level: 'pro', id: 'mo-retrain-on-drift', title: 'Case: When to Retrain', pillar: 'Operations', file: 'retrain_policy.py',
    tag: 'Retraining costs money and stale models cost money. Simulate the policies on real weekly numbers and pick the cheapest <b>total</b>.',
    code: [
      'BASE = 4.0        # MAE at launch (min)',
      'ERR_COST = 250    # $ / extra min / week',
      'RUN_COST = 250    # $ per retrain',
      'TRIGGER = 5.0     # retrain at this MAE',
      'DRIFT = [0.1, 0.2, 0.2, 0.3,',
      '         1.6, 0.2, 0.2, 0.2]  # min / week',
      '',
      'def simulate(policy):',
      '    maes, runs, extra = [], 0, 0.0',
      '    for d in DRIFT:            # one week',
      '        hot = maes and maes[-1] >= TRIGGER',
      '        if policy == "weekly" or (',
      '            policy == "trigger" and hot):',
      '            runs += 1',
      '            extra = 0.0        # fresh model',
      '        extra += d',
      '        maes.append(BASE + extra)',
      '    err = sum(m - BASE for m in maes)',
      '    return err * ERR_COST, runs * RUN_COST',
      '',
      'for p in ["never", "weekly", "trigger"]:',
      '    err, rt = simulate(p)',
      '    print(p, round(err), rt, round(err+rt))',
      '# never 3125 0 3125 · weekly 750 2000 2750',
      '# trigger 1325 250 1575'
    ].join('\n'),
    html: svg(
      '<rect class="' + P + 'panelr" x="20" y="36" width="456" height="350" rx="14"/>' +
      [4, 5, 6, 7].map(function (m) { return path('gy' + m, 'M 84 ' + my(m) + ' L 460 ' + my(m), P + 'grid'); }).join('') +
      path('ax', 'M 84 92 L 84 ' + (my(4) + 6) + ' L 460 ' + (my(4) + 6), P + 'axis') +
      path('thr', 'M 84 ' + my(RT.trig) + ' L 460 ' + my(RT.trig), P + 'thr ' + P + 'off') +
      range(3).map(function (k) { return Wr('ln' + k, polD(k), { marker: 'none', cls: P + 'ln ' + POL_TONE[k] }); }).join('')) +
      It('ct', 34, 46, 'delivery-time error <b>MAE (min)</b> · 8 weeks', { cls: 'label' }) +
      [4, 5, 6, 7].map(function (m) { return It('yl' + m, 50, my(m) - 8, String(m), { w: 28, cls: P + 'tick' }); }).join('') +
      range(8).map(function (w) { return It('xl' + w, wx(w) - 20, my(4) + 12, 'wk ' + (w + 1), { w: 40, cls: P + 'tick' }); }).join('') +
      range(3).map(function (k) {
        return It('end' + k, 452, Math.round(my(SIM[k].mae[7])) - 9, f1(SIM[k].mae[7]), { w: 26, cls: P + 'tick ' + P + 'val ' + POL_TONE[k] + ' hidden' });
      }).join('') +
      It('thl', 392, my(RT.trig) - 22, 'trigger ' + f1(RT.trig), { w: 70, cls: P + 'tick ' + P + 'red hidden' }) +
      It('rush', 100, 146, 'week 5: holiday rush →<br><b>+' + f1(DRIFT[4]) + ' min</b> at once', { w: 150, cls: P + 'note amber hidden' }) +
      It('fire', 352, 257, '↻ retrain', { w: 84, cls: P + 'note green hidden' }) +
      It('lg', 34, 356, range(3).map(function (k) {
        return '<span class="' + P + 'key ' + POL_TONE[k] + ' hidden" id="' + P + 'lg' + k + '"><i></i>' + POL_NAME[k] + '</span>';
      }).join(''), { w: 430, cls: P + 'legend' }) +
      It('setup', 494, 36, '<div class="hd">Brightcart · delivery-ETA model</div>' +
        field('s0', 'MAE at launch', f1(RT.base) + ' min') +
        field('s1', 'error cost', money(RT.errCost) + ' / min / wk') +
        field('s2', 'one retrain', money(RT.runCost)) +
        field('s3', 'labels arrive', 'within hours'), { w: 290, cls: 'card blue hidden' }) +
      It('dec', 494, 36, '<div class="hd">decision</div>' +
        '<div class="' + P + 'big green">retrain when MAE ≥ ' + f1(RT.trig) + '</div>' +
        field('d0', 'saves vs every week', money(SAVE_W)) +
        field('d1', 'saves vs never', money(SAVE_N)) +
        '<p class="' + P + 'small hidden" id="' + P + 'cav">Labels late? Trigger on input drift (PSI) instead.</p>', { w: 290, cls: 'card green hidden' }) +
      It('cost', 494, 214, '<div class="hd">8-week cost by policy</div>' +
        '<div class="' + P + 'tr ' + P + 'c4 ' + P + 'th"><span>policy</span><span>error</span><span>retrain</span><span>total</span></div>' +
        range(3).map(rtRow).join(''), { w: 290, cls: 'card gray hidden' }) +
      moral('Retrain when the numbers say it pays, not out of habit'),
    steps: [
      { line: [0, 1], say: 'Brightcart predicts delivery times. At launch the model is off by <b>' + f1(RT.base) + ' min</b> on average (MAE). Each extra minute of error costs about <b>' + money(RT.errCost) + ' a week</b> in late-delivery refunds.', run: function (a) {
        var b = B(a); b.show('setup'); b.add('setup', 'glow');
      }, wait: 3000 },
      { line: [4, 5, 7, 8, 9, 15, 16], say: 'The world drifts: new stores, new roads. If we <b>never retrain</b>, the error grows every week, and a holiday rush in week 5 adds ' + f1(DRIFT[4]) + ' min at once.', run: function (a) {
        var b = B(a); b.rm('setup', 'glow'); b.show('cost');
        rtLine(b, 0); b.show('rush');
      }, wait: 3200 },
      { line: [11, 13, 14], say: 'Retraining <b>every week</b> keeps the error low, but pays for ' + SIM[1].runs + ' retrains: <b>' + money(SIM[1].rt) + '</b>.', run: function (a) {
        var b = B(a); b.hide('rush'); rtLine(b, 1);
      }, wait: 3000 },
      { line: [3, 10, 11, 12, 13, 14], say: 'A <b>trigger</b> retrains only when last week’s MAE reaches <b>' + f1(RT.trig) + ' min</b>. It fires once, at the start of week ' + (SIM[2].fired[0] + 1) + '.', run: function (a) {
        var b = B(a); b.rm('thr', P + 'off'); b.show('thl');
        rtLine(b, 2); b.show('fire'); b.flash('fire');
      }, wait: 3200 },
      { line: [10, 15, 16], say: 'The trigger reacts <b>one week late</b>: week 5 still costs ' + f1(SIM[2].mae[4] - RT.base) + ' extra minutes (' + money(LATE) + '). That is the price of waiting for evidence.', run: function (a) {
        var b = B(a); b.show('rush'); b.add('rush', 'glow'); b.tone('rush', 'amber');
      }, wait: 3200 },
      { line: [17, 18, 20, 21, 22, 23, 24], say: 'Add it all up: never <b>' + money(SIM[0].tot) + '</b>, every week <b>' + money(SIM[1].tot) + '</b>, on trigger <b>' + money(SIM[2].tot) + '</b>.', run: function (a) {
        var b = B(a); b.rm('rush', 'glow'); b.hide('rush');
        b.add('r2', P + 'win'); b.flash('r0t r1t r2t');
      }, wait: 3200 },
      { line: [24], say: 'Decision: <b>retrain on the trigger</b>. Over 8 weeks it saves ' + money(SAVE_W) + ' against weekly retraining and ' + money(SAVE_N) + ' against doing nothing.', run: function (a) {
        var b = B(a); b.hide('setup'); b.show('dec'); b.add('dec', 'glow');
      }, wait: 3200 },
      { line: [3, 10], say: 'This works because delivery labels arrive within hours. If labels arrive weeks late, trigger on <b>input drift</b> (PSI) instead, the early warning from the Foundations level.', run: function (a) {
        var b = B(a); b.rm('dec', 'glow'); b.show('cav'); b.flash('cav');
      }, wait: 3400 },
      { say: 'Price both kinds of cost, the retrain and the stale model, then let the trigger decide.', run: function (a) {
        B(a).show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Incident: roll back the right thing ======================= */
  var ORD = [24, 61, 180, 35, 1450, 92, 410, 15];             /* order amounts in dollars */
  var LIMIT = { v6: 900, v7: 1000 };
  var BASE_MED = 76.5;
  var median = function (xs) { var s = xs.slice().sort(function (p, q) { return p - q; }); var m = s.length / 2; return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2; };
  var CENTS = ORD.map(function (v) { return v * 100; });
  var nBlocked = function (vals, lim) { return vals.filter(function (v) { return v > lim; }).length; };
  var MED_NOW = median(CENTS);
  var EV = [['09:00', 540], ['10:00', 600], ['10:30', 630], ['10:41', 641], ['11:05', 665]];   /* time label, minutes since midnight */
  var LOST = EV[4][1] - EV[2][1];                                   /* 35 min of blocked customers */
  var LOST_RB = EV[4][1] - EV[3][1];                                /* 24 min after the wrong rollback */
  if (median(ORD) !== BASE_MED || nBlocked(ORD, LIMIT.v6) !== 1 || nBlocked(ORD, LIMIT.v7) !== 1 || nBlocked(CENTS, LIMIT.v6) !== 8 ||
      nBlocked(CENTS, LIMIT.v7) !== 8 || MED_NOW !== 7650 || MED_NOW / BASE_MED !== 100 || LOST !== 35 || LOST_RB !== 24) throw new Error('mo-rollback-model: data');
  var EV_TXT = ['v6 serving', 'v7 deployed', 'alert: 8 of 8 blocked', 'rollback to v6', 'fixed'];
  var ex = function (k) { return 90 + k * 150; };
  var ordChip = function (v, k) {
    return '<span class="' + P + 'ord" id="' + P + 'o' + k + '"><i>#' + (k + 1) + '</i><b id="' + P + 'ov' + k + '">' + v + '</b></span>';
  };
  /* show what the model sees: vals = numbers fed to it, lim = limit of the model in prod */
  var rbOrders = function (b, vals, lim) {
    vals.forEach(function (v, k) {
      b.text('ov' + k, String(v));
      b.tone('o' + k, v > lim ? 'red' : 'green');
    });
    var n = nBlocked(vals, lim);
    b.set('nb', n + ' of ' + vals.length);
    b.tone('nb', n > 1 ? 'red' : 'green');
  };
  var rbEvent = function (b, k, t) { b.show('e' + k + ' ed' + k); b.tone('e' + k + ' ed' + k, t); };
  var rbAlias = function (b, v) {
    b.set('alias', 'prod → ' + v);
    b.rm('rv6 rv7', P + 'live'); b.add('r' + v, P + 'live');
  };

  S.push({
    level: 'pro', id: 'mo-rollback-model', title: 'Incident: Roll Back the Right Thing', pillar: 'Operations', file: 'incident.py',
    tag: 'A model alert does not prove the model is broken. Check what changed in the <b>inputs</b> before you roll back, or the rollback fixes nothing.',
    code: [
      'ORDERS = last_5_min()        # 8 orders',
      'BASE_MEDIAN = 76.5           # 30-day median',
      '',
      'def amount(order):',
      '    return order["amount"]   # dollars',
      '',
      'def blocked(model, orders):',
      '    n = sum(amount(o) > model.limit',
      '            for o in orders)',
      '    return n, len(orders)',
      '',
      'set_alias("fraud", "prod", "v7")  # 10:00',
      'blocked(v7, ORDERS)          # (1, 8) ok',
      '# 10:30 alert: (8, 8), customers blocked',
      'set_alias("fraud", "prod", "v6")  # 10:41',
      'blocked(v6, ORDERS)          # (8, 8) still!',
      '',
      'med = median(amount(o) for o in ORDERS)',
      'if med > 10 * BASE_MEDIAN:   # 7650 vs 76.5',
      '    page("amount units changed upstream")',
      '',
      'def amount(order):           # fix, 11:05',
      '    return order["amount"] / 100  # cents',
      'set_alias("fraud", "prod", "v7")  # forward',
      'blocked(v7, ORDERS)          # (1, 8)'
    ].join('\n'),
    html: svg(
      path('tl', 'M 40 66 L 760 66', P + 'axis')) +
      EV.map(function (e, k) {
        return It('ed' + k, ex(k) - 7, 59, '', { w: 14, h: 14, cls: P + 'dot gray hidden' }) +
          It('e' + k, ex(k) - 73, 78, '<b>' + e[0] + '</b><small>' + EV_TXT[k] + '</small>', { w: 146, cls: P + 'ev gray hidden' });
      }).join('') +
      It('tlt', 24, 34, 'Tuesday · fraud model timeline', { cls: 'label' }) +
      It('ords', 20, 126, '<div class="hd" id="' + P + 'oh">what the model sees · amount ($)</div>' +
        '<div class="' + P + 'ords">' + ORD.map(ordChip).join('') + '</div>' +
        field('nb', 'blocked', '–'), { w: 400, cls: 'card blue hidden' }) +
      It('reg', 440, 126, '<div class="hd">registry · fraud</div>' +
        '<div class="' + P + 'ver" id="' + P + 'rv6"><b>v6</b><span>blocks amount &gt; ' + LIMIT.v6 + '</span></div>' +
        '<div class="' + P + 'ver" id="' + P + 'rv7"><b>v7</b><span>blocks amount &gt; ' + LIMIT.v7 + '</span></div>' +
        field('alias', 'alias', 'prod → v6'), { w: 344, cls: 'card purple hidden' }) +
      It('inp', 440, 290, '<div class="hd">input check · amount</div>' +
        field('m0', 'median, last 30 days', String(BASE_MED)) +
        field('m1', 'median, now', MED_NOW.toLocaleString('en-US') + ' (×' + (MED_NOW / BASE_MED) + ')'), { w: 344, cls: 'card amber hidden' }) +
      It('pm', 440, 126, '<div class="hd">postmortem</div>' +
        field('p0', 'customers blocked for', LOST + ' min') +
        field('p1', 'lost after wrong rollback', LOST_RB + ' min') +
        '<p class="' + P + 'small">1. On an alert, compare input stats before rolling back.</p>' +
        '<p class="' + P + 'small">2. Agree a unit contract (dollars) with the payments team.</p>' +
        '<p class="' + P + 'small">3. Alert when a feature median moves more than 10×.</p>', { w: 344, cls: 'card green hidden' }) +
      moral('Roll back the part that changed: check the inputs before blaming the model'),
    steps: [
      { line: [3, 4, 6, 7, 8, 9], say: 'Brightcart’s fraud model blocks an order when its amount is over the model’s limit. Normally it blocks <b>1 of 8</b>: the $1,450 order.', run: function (a) {
        var b = B(a); b.show('ords reg'); rbEvent(b, 0, 'blue'); rbAlias(b, 'v6'); rbOrders(b, ORD, LIMIT.v6);
      }, wait: 3000 },
      { line: [11, 12], say: '10:00: v7 is deployed by moving the registry’s <b>prod</b> alias. Still 1 of 8 blocked, so v7 looks healthy.', run: function (a) {
        var b = B(a); rbEvent(b, 1, 'purple'); rbAlias(b, 'v7'); rbOrders(b, ORD, LIMIT.v7);
      }, wait: 2800 },
      { line: [13], say: '10:30: the alert fires. Now <b>8 of 8</b> orders are blocked, and good customers cannot pay.', run: function (a) {
        var b = B(a); rbEvent(b, 2, 'red'); rbOrders(b, CENTS, LIMIT.v7); b.flash('ords', 'shake');
      }, wait: 2800 },
      { line: [14], say: '10:41: the newest change was v7, so the on-call engineer <b>rolls back</b>: one alias move, prod → v6. Fast and easy.', run: function (a) {
        var b = B(a); rbEvent(b, 3, 'amber'); rbAlias(b, 'v6'); b.flash('reg');
      }, wait: 2800 },
      { line: [15], say: 'Still <b>8 of 8</b>. The rollback worked, but it changed the wrong part: the model was never the cause.', run: function (a) {
        var b = B(a); rbOrders(b, CENTS, LIMIT.v6); b.flash('ords', 'shake'); b.tone('e3 ed3', 'red');
      }, wait: 3000 },
      { line: [1, 17, 18, 19], say: 'Check the <b>inputs</b>: the median amount jumped from ' + BASE_MED + ' to ' + MED_NOW.toLocaleString('en-US') + ', exactly ×' + (MED_NOW / BASE_MED) + '. At 10:30 the payments API started sending <b>cents</b>.', run: function (a) {
        var b = B(a); b.show('inp'); b.add('inp', 'glow');
        b.set('oh', 'what the model sees · amount (cents!)');
      }, wait: 3400 },
      { line: [21, 22, 23, 24], say: '11:05: convert cents back to dollars in the feature code and roll v7 <b>forward</b>. Back to 1 of 8.', run: function (a) {
        var b = B(a); b.rm('inp', 'glow'); rbEvent(b, 4, 'green');
        b.text('oh', 'what the model sees · amount ($)');
        rbAlias(b, 'v7'); rbOrders(b, ORD, LIMIT.v7);
      }, wait: 3000 },
      { line: [17, 18, 19], say: 'Postmortem: customers were blocked for ' + LOST + ' min, and ' + LOST_RB + ' of them came after the wrong rollback. The fixes are about inputs, not models.', run: function (a) {
        var b = B(a); b.hide('reg inp'); b.show('pm'); b.add('pm', 'glow');
      }, wait: 3600 },
      { say: 'Rollback is a tool, not a diagnosis. First find what changed.', run: function (a) {
        var b = B(a); b.rm('pm', 'glow'); b.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Serving cost: pick the hardware ======================= */
  var SV = { peak: 240, head: 1.3, minN: 2, hours: 730, p95Max: 100, dropMax: 0.005, baseNdcg: 0.715, perDay: 2000000 };
  var OPT = [                                                     /* from a load test of each build */
    { k: 'cpu-fp32', rps: 40, p95: 80, usd: 0.20, ndcg: 0.715 },
    { k: 'gpu-fp32', rps: 600, p95: 60, usd: 1.20, ndcg: 0.715 },
    { k: 'cpu-int8', rps: 90, p95: 45, usd: 0.20, ndcg: 0.712 }
  ];
  var OPT_TONE = ['blue', 'purple', 'green'];
  var NEED = Math.round(SV.peak * SV.head);                       /* 312 req/s */
  var plan = function (o, peak) {
    var n = Math.max(SV.minN, Math.ceil(Math.round(peak * SV.head) / o.rps));
    return { n: n, usd: Math.round(n * o.usd * SV.hours), busy: peak / (n * o.rps) };
  };
  var passes = function (o) { return o.p95 <= SV.p95Max && Math.round((SV.baseNdcg - o.ndcg) * 1000) <= SV.dropMax * 1000; };
  var PL = OPT.map(function (o) { return plan(o, SV.peak); });
  var PL10 = OPT.map(function (o) { return plan(o, SV.peak * 10); });
  var BEST = 0;
  OPT.forEach(function (o, k) { if (passes(o) && PL[k].usd < PL[BEST].usd) BEST = k; });
  var PER1K = PL[BEST].usd / (SV.perDay * 30 / 1000);
  if (NEED !== 312 || PL.map(function (p) { return p.n + ':' + p.usd + ':' + pctx(p.busy); }).join() !== '8:1168:75%,2:1752:20%,4:584:67%' ||
      !OPT.every(passes) || BEST !== 2 || PER1K.toFixed(4) !== '0.0097' ||
      PL10.map(function (p) { return p.n + ':' + p.usd; }).join() !== '78:11388,6:5256,35:5110') throw new Error('mo-serving-cost: data');
  var DROP = Math.round((SV.baseNdcg - OPT[2].ndcg) * 1000) / 1000;
  var svRow = function (o, k) {
    return '<div class="' + P + 'tr ' + P + 'c7 ' + OPT_TONE[k] + '" id="' + P + 'q' + k + '"><span>' + o.k + '</span><span>' + o.rps + '</span><span>' + o.p95 + ' ms</span>' +
      '<span>' + o.usd.toFixed(2) + '</span><span id="' + P + 'q' + k + 'q">' + o.ndcg.toFixed(3) + '</span><b id="' + P + 'q' + k + 'n">–</b><span id="' + P + 'q' + k + 'b">–</span></div>';
  };
  var svBar = function (o, k) {
    return '<div class="' + P + 'hb ' + OPT_TONE[k] + '" id="' + P + 'm' + k + '"><i>' + o.k + '</i><span class="' + P + 'trk"><i id="' + P + 'm' + k + 'b"></i></span><b id="' + P + 'm' + k + 'v">–</b></div>';
  };
  var svBars = function (b, pl) {
    var max = Math.max.apply(null, pl.map(function (p) { return p.usd; }));
    pl.forEach(function (p, k) {
      b.css('m' + k + 'b', 'width', (p.usd / max * 100).toFixed(1) + '%');
      b.set('m' + k + 'v', money(p.usd));
    });
  };
  var svN = function (b, pl) { pl.forEach(function (p, k) { b.set('q' + k + 'n', String(p.n)); }); };

  S.push({
    level: 'pro', id: 'mo-serving-cost', title: 'Serving Cost: Pick the Hardware', pillar: 'Cost', file: 'capacity_plan.py',
    tag: 'Size the fleet for the <b>peak</b>, check latency and quality, then pick the cheapest build that passes. Re-run the plan when traffic changes.',
    code: [
      'import math',
      'PEAK, HEADROOM = 240, 1.3     # req/s',
      'MIN_N, HOURS = 2, 730         # per month',
      'P95_MAX, BASE_Q, DROP_MAX = 100, .715, .005',
      'OPT = {   # load test: rps, p95, $/h, ndcg',
      '    "cpu-fp32": (40, 80, 0.20, 0.715),',
      '    "gpu-fp32": (600, 60, 1.20, 0.715),',
      '    "cpu-int8": (90, 45, 0.20, 0.712),',
      '}',
      '',
      'def plan(o, peak=PEAK):',
      '    rps, p95, usd, q = o',
      '    n = math.ceil(peak * HEADROOM / rps)',
      '    n = max(n, MIN_N)',
      '    return n, n*usd*HOURS, peak / (n*rps)',
      '',
      'def passes(o):',
      '    return (o[1] <= P95_MAX and',
      '            BASE_Q - o[3] <= DROP_MAX)',
      '',
      'ok = [k for k in OPT if passes(OPT[k])]',
      'cost = lambda k: plan(OPT[k])[1]',
      'best = min(ok, key=cost)     # "cpu-int8"',
      'print(cost(best) / 60_000)   # $/1k: 0.0097',
      '# 10x: plan(o, PEAK * 10) -> 5110 vs 5256'
    ].join('\n'),
    html:
      It('req', 20, 36, '<div class="hd">search ranking · needs</div>' +
        field('n0', 'traffic', (SV.perDay / 1e6).toFixed(1) + 'M req / day') +
        field('n1', 'peak', SV.peak + ' req/s') +
        field('n2', 'plan for (×' + SV.head + ')', NEED + ' req/s') +
        field('n3', 'p95 latency', '≤ ' + SV.p95Max + ' ms') +
        field('n4', 'quality drop', '≤ ' + SV.dropMax), { w: 252, cls: 'card blue hidden' }) +
      It('lt', 290, 36, '<div class="hd">load test · per instance</div>' +
        '<div class="' + P + 'tr ' + P + 'c7 ' + P + 'th"><span>build</span><span>req/s</span><span>p95</span><span>$/h</span><span>NDCG</span><span>inst</span><span>busy</span></div>' +
        OPT.map(svRow).join(''), { w: 494, cls: 'card gray hidden' }) +
      It('mc', 290, 204, '<div class="hd" id="' + P + 'mch">monthly cost · ' + SV.hours + ' h</div>' + OPT.map(svBar).join(''), { w: 494, cls: 'card gray hidden' }) +
      It('pick', 20, 36, '<div class="hd">pick</div>' +
        '<div class="' + P + 'big green">' + OPT[BEST].k + ' · ' + money(PL[BEST].usd) + ' / month</div>' +
        field('k0', 'per 1k calls', '$' + PER1K.toFixed(4)) +
        field('k1', 'saves vs GPU', money(PL[1].usd - PL[BEST].usd) + ' / mo'), { w: 252, cls: 'card green hidden' }) +
      It('what', 290, 344, '10× traffic: ' + OPT[2].k + ' needs <b>' + PL10[2].n + '</b> instances, ' + OPT[1].k + ' only <b>' + PL10[1].n + '</b>', { w: 494, cls: P + 'note purple hidden' }) +
      moral('Size for the peak, then pick the cheapest build that passes every check'),
    steps: [
      { line: [1], say: 'Brightcart’s search ranking model gets <b>2M requests a day</b>, with peaks of <b>' + SV.peak + ' req/s</b>. Plan for the peak × ' + SV.head + ' = <b>' + NEED + ' req/s</b>, so a spike does not hurt.', run: function (a) {
        var b = B(a); b.show('req'); b.add('req', 'glow');
      }, wait: 3200 },
      { line: [4, 5, 6, 7, 8], say: 'A <b>load test</b> measures each build on one instance: requests per second, p95 latency, price per hour and ranking quality (NDCG).', run: function (a) {
        var b = B(a); b.rm('req', 'glow'); b.show('lt');
      }, wait: 3000 },
      { line: [10, 11, 12, 13], say: 'Instances = ceil(' + NEED + ' ÷ req/s), never fewer than ' + SV.minN + ': cpu-fp32 <b>' + PL[0].n + '</b>, gpu-fp32 <b>' + PL[1].n + '</b>, cpu-int8 <b>' + PL[2].n + '</b>.', run: function (a) {
        var b = B(a); svN(b, PL);
      }, wait: 3000 },
      { line: [2, 14], say: 'Monthly cost = instances × $/h × ' + SV.hours + ' h: <b>' + money(PL[0].usd) + '</b>, <b>' + money(PL[1].usd) + '</b> and <b>' + money(PL[2].usd) + '</b>.', run: function (a) {
        var b = B(a); b.show('mc'); svBars(b, PL);
      }, wait: 3000 },
      { line: [14], say: 'The GPU is the fastest machine, but at peak it is only <b>' + pctx(PL[1].busy) + '</b> busy. Two are needed for safety, and most of that capacity is paid for and never used.', run: function (a) {
        var b = B(a);
        PL.forEach(function (p, k) { b.set('q' + k + 'b', pctx(p.busy)); });
        b.tone('q1b', 'amber'); b.add('q1', P + 'hot');
      }, wait: 3200 },
      { line: [3, 16, 17, 18], say: 'Every build meets the ' + SV.p95Max + ' ms limit. INT8 loses ' + DROP.toFixed(3) + ' NDCG, inside the ' + SV.dropMax + ' budget, so it passes too.', run: function (a) {
        var b = B(a); b.rm('q1', P + 'hot');
        OPT.forEach(function (o, k) { b.set('q' + k + 'q', o.ndcg.toFixed(3) + ' ✓'); });
        b.tone('q2q', 'green');
      }, wait: 3000 },
      { line: [20, 21, 22, 23], say: 'The cheapest build that passes every check is <b>' + OPT[BEST].k + '</b>: ' + money(PL[BEST].usd) + ' a month, about $' + PER1K.toFixed(4) + ' per 1,000 predictions.', run: function (a) {
        var b = B(a); b.hide('req'); b.show('pick'); b.add('pick', 'glow'); b.add('q2 m2', P + 'win');
      }, wait: 3200 },
      { line: [24], say: 'Re-run the plan when traffic grows. At 10× the gap almost closes: cpu-int8 <b>' + money(PL10[2].usd) + '</b>, gpu-fp32 <b>' + money(PL10[1].usd) + '</b>.', run: function (a) {
        var b = B(a); b.rm('pick', 'glow');
        b.set('mch', 'monthly cost · 10× traffic'); svBars(b, PL10); svN(b, PL10);
        PL10.forEach(function (p, k) { b.text('q' + k + 'b', pctx(p.busy)); });
        b.tone('q1b', null); b.show('what');
      }, wait: 3400 },
      { say: 'Measure, size for the peak, check quality, compare cost. Repeat when the load changes.', run: function (a) {
        B(a).show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Designing a small ML platform ======================= */
  var PF = { cap: 7, hPerWeek: 40 };
  var CAND = [                                                    /* pain, hours lost last quarter, fix, build weeks, hours saved per quarter */
    { k: 'reg', pain: 'cannot find or rebuild a model', lost: 120, fix: 'tracking + registry', wk: 2, save: 110 },
    { k: 'cicd', pain: 'manual, risky deploys', lost: 90, fix: 'CI/CD pipeline', wk: 3, save: 80 },
    { k: 'mon', pain: 'drift found by customers', lost: 60, fix: 'drift monitoring', wk: 2, save: 50 },
    { k: 'fs', pain: 'same feature built twice', lost: 40, fix: 'feature store', wk: 8, save: 35 }
  ];
  var LOST_SUM = CAND.reduce(function (s, c) { return s + c.lost; }, 0);
  var val = function (c) { return c.save / c.wk; };
  var ORDER = range(CAND.length).sort(function (p, q) { return val(CAND[q]) - val(CAND[p]); });
  var PICK = [], USED = 0, SAVED = 0;
  ORDER.forEach(function (k) { if (USED + CAND[k].wk <= PF.cap) { PICK.push(k); USED += CAND[k].wk; SAVED += CAND[k].save; } });
  var COST_H = USED * PF.hPerWeek;
  var PAYBACK = COST_H / SAVED;
  if (LOST_SUM !== 310 || ORDER.join() !== '0,1,2,3' || PICK.join() !== '0,1,2' || USED !== 7 || SAVED !== 240 || COST_H !== 280 ||
      PAYBACK.toFixed(1) !== '1.2' || Math.round(val(CAND[1])) !== 27) throw new Error('mo-platform-design: data');
  var pfMax = Math.max.apply(null, CAND.map(function (c) { return c.lost; }));
  var pfPain = function (c, k) {
    return '<div class="' + P + 'hb ' + P + 'wide amber" id="' + P + 'pn' + k + '"><i>' + c.pain + '</i><span class="' + P + 'trk"><i style="width:' + (c.lost / pfMax * 100).toFixed(1) + '%"></i></span><b>' + c.lost + ' h</b></div>';
  };
  var pfRow = function (c, k) {
    return '<div class="' + P + 'tr ' + P + 'c5 gray" id="' + P + 'c' + k + '"><span>' + c.fix + '</span><span>' + c.wk + ' wk</span><span>' + c.save + ' h</span>' +
      '<b id="' + P + 'c' + k + 'v">–</b><span id="' + P + 'c' + k + 's"></span></div>';
  };
  /* capacity bar: one slot per build week */
  var slotX = function (w) { return 36 + w * 104; };
  /* architecture: the paved road, left to right */
  var ARCH = [['data', 'tables', null], ['pipeline', 'repeatable', 0], ['registry', 'tracked runs', 0],
    ['CI/CD', 'tests · gates', 1], ['serving', 'API', null], ['monitoring', 'drift', 2]];
  var ax = function (k) { return 22 + k * 130; };

  S.push({
    level: 'pro', id: 'mo-platform-design', title: 'Designing a Small ML Platform', pillar: 'Architecture', file: 'platform_plan.py',
    tag: 'An ML platform is a set of shared parts. Build first the parts that remove the most pain per week of work, and defer the rest.',
    code: [
      'CAPACITY = 7     # build weeks this quarter',
      'CANDIDATES = [  # name, weeks, h saved/qtr',
      '    ("tracking + registry", 2, 110),',
      '    ("ci/cd pipeline",      3,  80),',
      '    ("drift monitoring",    2,  50),',
      '    ("feature store",       8,  35),',
      ']',
      '',
      'def value(c):      # hours saved per week',
      '    name, weeks, saved = c',
      '    return saved / weeks',
      '',
      'plan, used, saved = [], 0, 0',
      'for c in sorted(CANDIDATES, key=value,',
      '                reverse=True):',
      '    if used + c[1] <= CAPACITY:',
      '        plan.append(c[0])',
      '        used += c[1]; saved += c[2]',
      '    else:',
      '        print("later:", c[0])  # next qtr',
      '',
      'cost_h = used * 40          # engineer hours',
      'print(plan, used, saved)    # 3, 7, 240',
      'print(round(cost_h / saved, 1))  # 1.2 qtrs'
    ].join('\n'),
    html: svg(
      range(ARCH.length - 1).map(function (k) { return Wr('aw' + k, 'M ' + (ax(k) + 116) + ' 292 L ' + (ax(k + 1) - 2) + ' 292'); }).join('') +
      Wr('afb', 'M ' + (ax(5) + 58) + ' 260 C ' + (ax(5) + 58) + ' 226, ' + (ax(1) + 58) + ' 226, ' + (ax(1) + 58) + ' 258', { cls: P + 'fb' }) +
      Wr('afs', 'M ' + (ax(1) + 58) + ' 344 L ' + (ax(1) + 58) + ' 326', { cls: 'dashed' })) +
      It('pains', 20, 36, '<div class="hd">hours lost last quarter · ' + LOST_SUM + ' h</div>' + CAND.map(pfPain).join(''), { w: 380, cls: 'card amber hidden' }) +
      It('cands', 416, 36, '<div class="hd">fixes · estimate each one</div>' +
        '<div class="' + P + 'tr ' + P + 'c5 ' + P + 'th"><span>part</span><span>build</span><span>saves</span><span>h / wk</span><span></span></div>' +
        CAND.map(pfRow).join(''), { w: 368, cls: 'card gray hidden' }) +
      It('cap', 20, 224, '<div class="hd" id="' + P + 'caph">platform team · ' + PF.cap + ' build weeks</div>', { w: 764, h: 112, cls: 'card blue hidden' }) +
      range(PF.cap).map(function (w) { return It('sl' + w, slotX(w), 264, 'wk ' + (w + 1), { w: 100, h: 52, cls: P + 'slot' + ' hidden' }); }).join('') +
      PICK.map(function (k, j) {
        var start = PICK.slice(0, j).reduce(function (s, q) { return s + CAND[q].wk; }, 0);
        return It('sg' + j, slotX(start), 264, CAND[k].fix, { w: CAND[k].wk * 104 - 4, h: 52, cls: P + 'seg ' + ['purple', 'blue', 'green'][j] + ' hidden' });
      }).join('') +
      It('pay', 20, 36, '<div class="hd">payback</div>' +
        field('y0', 'build cost', USED + ' wk × ' + PF.hPerWeek + ' h = ' + COST_H + ' h') +
        field('y1', 'saved per quarter', SAVED + ' h') +
        field('y2', 'pays back in', PAYBACK.toFixed(1) + ' quarters') +
        field('y3', 'saved per year', (SAVED * 4) + ' h'), { w: 380, cls: 'card green hidden' }) +
      ARCH.map(function (n, k) {
        return It('a' + k, ax(k), 262, '<b>' + n[0] + '</b><small>' + n[1] + '</small>', { w: 116, h: 60, cls: P + 'box gray hidden' });
      }).join('') +
      It('afsb', ax(1) - 12, 346, '<b>feature store</b><small>later · 8 wk</small>', { w: 140, h: 44, cls: P + 'box ' + P + 'later hidden' }) +
      It('tok', ax(0) + 28, 230, 'commit', { w: 60, h: 22, cls: P + 'tok hidden' }) +
      moral('Build the shared parts that remove the most pain per week of work'),
    steps: [
      { say: 'Brightcart now runs <b>6 models</b> from 3 teams, each with its own scripts. Last quarter that cost <b>' + LOST_SUM + ' hours</b> of rework and firefighting.', run: function (a) {
        var b = B(a); b.show('pains'); b.add('pains', 'glow');
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5, 6], say: 'Each pain has a platform fix. Estimate its <b>build time</b> and the <b>hours it would save</b> per quarter.', run: function (a) {
        var b = B(a); b.rm('pains', 'glow'); b.show('cands');
      }, wait: 3000 },
      { line: [8, 9, 10, 13, 14], say: 'Rank by hours saved per build week: registry <b>' + Math.round(val(CAND[0])) + '</b>, CI/CD <b>' + Math.round(val(CAND[1])) + '</b>, monitoring <b>' + Math.round(val(CAND[2])) + '</b>, feature store only <b>' + val(CAND[3]).toFixed(1) + '</b>.', run: function (a) {
        var b = B(a);
        CAND.forEach(function (c, k) { b.set('c' + k + 'v', val(c) < 10 ? val(c).toFixed(1) : String(Math.round(val(c)))); });
      }, wait: 3200 },
      { line: [12, 13, 14, 15, 16, 17], say: 'Fill the ' + PF.cap + ' build weeks in that order: registry (2) + CI/CD (3) + monitoring (2) = <b>' + USED + ' weeks</b>.', run: function (a) {
        var b = B(a); b.show('cap ' + ids('sl', PF.cap));
        PICK.forEach(function (k, j) {
          b.later(j * 500, function () { b.show('sg' + j); b.text('c' + k + 's', '✓'); b.tone('c' + k, 'green'); });
        });
      }, wait: 3200 },
      { line: [18, 19], say: 'The feature store needs ' + CAND[3].wk + ' weeks to save ' + CAND[3].save + ' hours: it does not fit and has the lowest value. <b>Defer it</b> and look again next quarter.', run: function (a) {
        var b = B(a); b.text('c3s', 'later'); b.tone('c3', 'amber'); b.flash('c3');
      }, wait: 3200 },
      { line: [16], say: 'The first platform: one <b>paved road</b> from training to monitoring that every team reuses. The feature store waits outside it.', run: function (a) {
        var b = B(a); b.hide('cap ' + ids('sl', PF.cap) + ' ' + ids('sg', PICK.length));
        b.show(ids('a', ARCH.length) + ' afsb'); b.draw(ids('aw', ARCH.length - 1) + ' afs');
        ARCH.forEach(function (n, k) { b.tone('a' + k, n[2] === null ? 'gray' : ['purple', 'blue', 'green'][n[2]]); });
      }, wait: 3200 },
      { line: [21, 22, 23], say: 'Build cost: ' + USED + ' weeks × ' + PF.hPerWeek + ' h = <b>' + COST_H + ' h</b>. It saves <b>' + SAVED + ' h</b> a quarter, so it pays back in about <b>' + PAYBACK.toFixed(1) + ' quarters</b>.', run: function (a) {
        var b = B(a); b.hide('pains'); b.show('pay'); b.add('pay', 'glow');
      }, wait: 3400 },
      { line: [16], say: 'Every team now ships the same way: a commit runs the pipeline, the registry records the model, CI/CD deploys it, and monitoring feeds back into training.', run: function (a) {
        var b = B(a); b.rm('pay', 'glow'); b.show('tok'); b.draw('afb');
        [1, 2, 3, 4, 5].forEach(function (k, j) {
          b.later(j * 450, function () { b.rm(ids('a', ARCH.length), 'glow'); b.add('a' + k, 'glow'); b.css('tok', 'left', (ax(k) + 28) + 'px'); });
        });
        b.later(5 * 450, function () { b.rm(ids('a', ARCH.length), 'glow'); });
      }, wait: 3600 },
      { say: 'Measure the pain, price each fix, build the best value first, and write down what you deferred.', run: function (a) {
        var b = B(a); b.rm(ids('a', ARCH.length), 'glow'); b.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mo-retrain-on-drift': {
      facts: [
        ['Three policies', '<b>Scheduled</b> (every N days), <b>triggered</b> (a metric crosses a threshold), or <b>never</b> (manual only)'],
        ['Total cost', 'retrain runs × cost per run + the business cost of a stale model; minimise the sum, not one part'],
        ['Trigger signal', 'Live quality (MAE, accuracy) when labels arrive fast; input drift (PSI) when they arrive late'],
        ['Reaction lag', 'A trigger only fires after the damage is measured; a sudden shift costs at least one period']
      ],
      pitfalls: [
        'Retraining on a fixed schedule because it feels safe, without pricing the runs, the reviews and the release risk.',
        'Triggering on a single noisy week: require the threshold to hold, or use a rolling average.',
        'Retraining automatically without the evaluation gate: a retrain on a bad week of data can make things worse.',
        'Forgetting known events: if a holiday rush is on the calendar, retrain or adjust before it, not after.'
      ],
      uses: [
        'Delivery-time, demand and pricing models whose world changes every week.',
        'Fraud models, where attackers adapt and fresh labels arrive within days.',
        'Budget planning: the simulation gives a monthly retraining cost you can defend.'
      ],
      interview: [
        { q: 'How would you decide how often to retrain a model?', a: 'Measure how fast quality decays, put a cost on that decay and on each retrain, and simulate scheduled versus triggered policies on past data. Pick the lowest total cost, and keep an evaluation gate on every retrain.' },
        { q: 'What do you trigger on if labels arrive months late?', a: 'Use proxies: input drift (PSI or KS tests per feature), prediction drift (the share of each predicted class), and business metrics. Confirm with the true labels when they arrive.' }
      ]
    },
    'mo-rollback-model': {
      facts: [
        ['Rollback', 'Point the serving alias back to the last good version; fast when the registry keeps old versions ready'],
        ['Roll forward', 'Ship a fix on top of the current version; often better when the cause is outside the model'],
        ['First question', 'What changed, and when? Compare deploy times, data changes and upstream releases on one timeline'],
        ['Input checks', 'Track simple stats (median, null rate, range) per feature and alert on sudden jumps']
      ],
      pitfalls: [
        'Assuming the newest model is guilty because it is the newest change.',
        'Rolling back the model but not the feature code it was trained with, or the other way round.',
        'No timeline: without timestamps for deploys and data changes, you guess instead of compare.',
        'Silent unit or schema changes upstream with no contract and no alert.'
      ],
      uses: [
        'On-call runbooks: “check input stats, then decide rollback or roll forward”.',
        'Data contracts between teams that produce and consume features.',
        'Postmortems that turn each incident into a new automatic check.'
      ],
      interview: [
        { q: 'A model’s predictions suddenly look wrong after a deploy. What do you do?', a: 'Limit the damage first (roll back if the deploy is the likely cause), but check the timeline and input feature stats at the same time. If inputs changed, fix or roll back the data path, because a model rollback will not help.' },
        { q: 'How can you catch upstream data changes before they hurt?', a: 'Schema and range validation at the feature boundary, per-feature stats with alerts on big shifts, and data contracts with the producing teams.' }
      ]
    },
    'mo-serving-cost': {
      facts: [
        ['Instances', '<code>max(min, ceil(peak × headroom ÷ throughput per instance))</code>'],
        ['Monthly cost', 'instances × price per hour × about 730 hours'],
        ['Utilisation', 'peak ÷ total capacity; low numbers mean you pay for idle hardware'],
        ['Unit cost', 'monthly cost ÷ predictions per month; compare it with the value of one prediction']
      ],
      pitfalls: [
        'Choosing hardware from a benchmark instead of a load test with your model, your inputs and your batch sizes.',
        'Sizing for the average load: queues build up at the peak and p95 latency explodes.',
        'Forgetting the minimum of two instances for availability, which makes big machines look cheaper than they are.',
        'Switching to a quantized model without checking quality on your own evaluation set.'
      ],
      uses: [
        'Choosing between CPU, GPU and quantized builds before a launch.',
        'Autoscaling rules: scale on requests per second per instance measured in the load test.',
        'Quarterly reviews: re-run the plan when traffic or the model changes.'
      ],
      interview: [
        { q: 'When is a GPU worth it for serving?', a: 'When the model is large or traffic is high enough to keep the GPU busy, usually with request batching. At low traffic a GPU sits mostly idle, and CPUs, especially with a quantized model, are cheaper per prediction.' },
        { q: 'How do you estimate the serving cost of a model?', a: 'Load-test one instance to get its throughput at your latency target, size for peak traffic with headroom and a minimum count, multiply by the hourly price and hours per month, and divide by the predictions per month for a unit cost.' }
      ]
    },
    'mo-platform-design': {
      facts: [
        ['Platform', 'Shared parts (pipelines, tracking, registry, deploy, monitoring, features) that every ML team reuses'],
        ['Paved road', 'One supported way to go from code to production; teams may leave it, but then they own the cost'],
        ['Prioritise', 'Value per build week = hours saved per quarter ÷ weeks to build'],
        ['Payback', 'Build hours ÷ hours saved per quarter; under about 2 quarters is usually easy to approve']
      ],
      pitfalls: [
        'Starting with the most impressive part (a feature store) instead of the most painful gap.',
        'Building a platform nobody asked for: measure the pain first, from incidents and time logs.',
        'Forcing every team to migrate on day one instead of making the paved road the easiest option.',
        'Not writing down what was deferred and when to look again.'
      ],
      uses: [
        'Quarterly planning for a platform or infrastructure team.',
        'Build-versus-buy talks: the same table works with a managed service’s price in place of build weeks.',
        'Explaining platform work to leadership in hours and money instead of tool names.'
      ],
      interview: [
        { q: 'You join a company with several ML teams and no platform. What do you build first?', a: 'Measure where time is lost (reproducibility, deploys, incidents), estimate the effort and saving of each fix, and start with the best value per week, usually experiment tracking plus a model registry, then automated deploys and monitoring.' },
        { q: 'When does a feature store become worth it?', a: 'When several models share features and teams keep re-building them, or when training/serving skew causes real incidents. With few models and little reuse, its cost is usually higher than the hours it saves.' }
      ]
    }
  });
})();
