/* Capital Markets & Trading track: Real-world lessons (level 'pro'): a fat-finger incident, a US T+1 client project, the Japan market map.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate; yen() writes
 * money the way each language reads it (¥9.6 bn / 96億円).
 * People, companies and figures are fictional examples. Japan facts are structural, as of 2026.
 * General education, not investment or legal advice.
 * CSS: kit classes cmtk- in core.css; this level's ids and classes start with cmtp- (realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var JA = !!(window.RK && RK.lang === 'ja');
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var trim = function (v) { return String(parseFloat(v.toFixed(2))); };
  /* money in yen, written the way each language reads it: ¥9.6 bn / 96億円, ¥1.4 m / 140万円 */
  var yen = function (v) {
    var s = v < 0 ? '−' : '', x = Math.abs(v);
    if (JA) {
      if (x >= 1e8) return s + num(+trim(x / 1e8), (x / 1e8) % 1 ? 1 : 0) + '億円';
      if (x >= 1e4) return s + num(+trim(x / 1e4), (x / 1e4) % 1 ? 1 : 0) + '万円';
      return s + num(x) + '円';
    }
    if (x >= 1e9) return s + '¥' + trim(x / 1e9) + ' bn';
    if (x >= 1e6) return s + '¥' + trim(x / 1e6) + ' m';
    return s + '¥' + num(x);
  };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="cmtk-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral cmtk-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) { return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'cmtk-box ' + (t || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'cmtk-tag ' + (t || 'gray') + ' hidden' }); };
  var cap = function (id, x, y, w, html) { return I(id, x, y, html, { w: w, cls: 'cmtk-cap hidden' }); };
  /* the explanation card on the right of the stage */
  var SIDE = function (id) { return I(id, 516, 20, '', { w: 268, cls: 'card gray cmtk-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="cmtk-jp">' + j + '</span> <span class="cmtk-ro">' + r + '</span>' + (e ? ' <span class="cmtk-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('capital-markets ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` (space separated) among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Incident: the fat-finger order ======================= */
  /* Kitsune Securities (fictional): a dealer meant to sell 3,000 Hoshi Robotics shares and typed 300,000 */
  var FF_MEANT = 3000, FF_TYPED = 300000, FF_LIMSET = 1000000, FF_LIMOK = 50000, FF_FILLED = 123000, FF_SELLAVG = 1360, FF_BUYAVG = 1395;
  var FF_PX = [1400, 1400, 1396, 1388, 1376, 1364, 1358, 1356, 1360, 1372, 1384, 1392, 1396];      /* price every 5 s from 09:00:05 */
  var FF_CANC = FF_TYPED - FF_FILLED, FF_BACK = FF_FILLED - FF_MEANT, FF_LOSS = FF_BACK * (FF_BUYAVG - FF_SELLAVG);
  var FF_LOW = Math.min.apply(null, FF_PX), FF_DROP = (100 * (FF_PX[0] - FF_LOW) / FF_PX[0]).toFixed(1);
  if (FF_CANC !== 177000 || FF_BACK !== 120000 || FF_LOSS !== 4200000 || FF_LOW !== 1356 || FF_DROP !== '3.1' || FF_TYPED / FF_MEANT !== 100) throw new Error('fat-finger-incident: data');
  var ffX = function (k) { return 16 + k * 40; }, ffY = function (p) { return Math.round(175 - (p - 1350) * 2.5); };
  var ffPath = function (from, to) { var d = ''; for (var k = from; k <= to; k++) d += (k === from ? 'M ' : ' L ') + ffX(k) + ' ' + ffY(FF_PX[k]); return d; };
  var FF_K = ids('cmtp-ff-k', 3), FF_C = ids('cmtp-ff-c', 4), FF_Y = ids('cmtp-ff-y', 4), FF_FX = ids('cmtp-ff-x', 4), FF_E = ids('cmtp-ff-e', 3);
  var FF_W = ['cmtp-ff-wa', 'cmtp-ff-wb'];
  var FF_ALL = FF_K.concat(FF_C, FF_Y, FF_FX, FF_E, ['cmtp-ff-cap', 'cmtp-ff-ax', 'cmtp-ff-meant', 'cmtp-ff-typed', 'cmtp-ff-chk', 'cmtp-ff-should', 'cmtp-ff-loss', 'cmtp-ff-side', 'cmtp-ff-moral']);
  var FF_CHART = 'cmtp-ff-cap cmtp-ff-ax';
  var ff = notes('fat-finger-incident', [
    ['h1', '# Incident: the fat-finger order (fictional)'],
    ['t0', f('09:00:05 · meant SELL {0}, typed SELL {1} at market', num(FF_MEANT), num(FF_TYPED))],
    ['t1', f('09:00:05 · size check passes: limit was {0}, not {1}', num(FF_LIMSET), num(FF_LIMOK))],
    ['t2', f('09:00:20 · price falls; surveillance alert · low {0} (−{1}%)', num(FF_LOW), FF_DROP)],
    ['t3', f('09:00:41 · kill switch · {0} filled, {1} cancelled', num(FF_FILLED), num(FF_CANC))],
    ['t4', f('10:30 · {0} shares bought back · loss {1}', num(FF_BACK), yen(FF_LOSS))],
    ['b1', ''],
    ['h2', '# Communicate'],
    ['c1', 'Incident call · compliance · exchange · regulator if rules require'],
    ['b2', ''],
    ['h3', '# Five whys'],
    ['y1', 'Wrong size typed → no warning at 100× normal size'],
    ['y2', 'Hard limit too high → set wrongly in a system migration'],
    ['y3', 'No limit review after migration → no owner for limit data'],
    ['b3', ''],
    ['h4', '# Fixes'],
    ['x1', 'Soft warning above 10× usual size · hard limit from daily volume'],
    ['x2', 'Four-eyes on limit changes · daily limit report · kill-switch drill']
  ]);
  var ffSide = function (a, html) { a.text('cmtp-ff-side', html); };
  var ffTiles = function (a, back) {
    a.text(FF_K[0], '<small>Filled</small><b>' + num(FF_FILLED) + '</b><i>' + f('{0} were wanted', num(FF_MEANT)) + '</i>');
    a.text(FF_K[1], '<small>Cancelled</small><b>' + num(FF_CANC) + '</b><i>by the kill switch</i>');
    a.text(FF_K[2], back ? '<small>Loss</small><b>' + yen(FF_LOSS) + '</b><i>' + f('{0} × ¥{1}', num(FF_BACK), FF_BUYAVG - FF_SELLAVG) + '</i>' : '<small>To buy back</small><b>' + num(FF_BACK) + '</b><i>extra shares sold</i>');
  };
  S.push({
    level: 'pro', id: 'fat-finger-incident', title: 'Incident: The Fat-Finger Order', pillar: 'Incident', file: 'incident-review.md',
    tag: 'Two extra zeros, one wrong limit and 36 seconds: run the incident, find the <b>root cause</b>, and fix the system, not the person.',
    code: ff.code,
    html: svg(wire(FF_W[0], ffPath(0, 8), { cls: 'cmtk-risk' }) + wire(FF_W[1], ffPath(8, 12), { cls: 'cmtk-cash' })) +
      cap('cmtp-ff-cap', 16, 14, 482, 'Hoshi Robotics price, first 60 seconds (fictional)') +
      I('cmtp-ff-ax', 16, ffY(FF_PX[0]), '', { w: 482, h: 0, cls: 'cmtp-dash hidden' }) +
      tag(FF_E[0], 16, 180, 150, '<b>09:00:05</b> order', 'amber') +
      tag(FF_E[1], 180, 50, 140, '<b>09:00:20</b> alert', 'red') +
      tag(FF_E[2], 290, 180, 208, '<b>09:00:41</b> kill switch', 'purple') +
      tag('cmtp-ff-meant', 16, 226, 482, f('Meant: <b>SELL {0}</b> Hoshi Robotics at market', num(FF_MEANT)), 'green') +
      tag('cmtp-ff-typed', 16, 266, 482, f('Typed: <b>SELL {0}</b> Hoshi Robotics at market', num(FF_TYPED)), 'red') +
      tag('cmtp-ff-chk', 16, 226, 482, f('Size check: {0} ≤ limit {1} → <b>pass</b>', num(FF_TYPED), num(FF_LIMSET)), 'amber') +
      tag('cmtp-ff-should', 16, 266, 482, f('The limit should have been <b>{0}</b>', num(FF_LIMOK)), 'red') +
      I(FF_K[0], 16, 226, '', { w: 150, cls: 'cmtk-kpi amber hidden' }) +
      I(FF_K[1], 181, 226, '', { w: 150, cls: 'cmtk-kpi green hidden' }) +
      I(FF_K[2], 346, 226, '', { w: 150, cls: 'cmtk-kpi red hidden' }) +
      tag('cmtp-ff-loss', 16, 322, 482, f('Bought back {0} at ¥{1}, sold at ¥{2} on average → loss <b>{3}</b>', num(FF_BACK), num(FF_BUYAVG), num(FF_SELLAVG), yen(FF_LOSS)), 'red') +
      [['09:02 · <b>Incident call</b> opened: desk head, IT, risk, compliance', 'amber'], ['09:10 · <b>Exchange</b> told about the unusual orders', 'blue'],
        ['09:30 · <b>Clients</b> checked: none affected; the firm takes the loss', 'green'], ['Same day · <b>Regulator</b> informed where rules require it', 'purple']].map(function (r, k) {
        return I(FF_C[k], 16, 210 + k * 47, r[0], { w: 482, cls: 'cmtk-msg ' + r[1] + ' hidden' });
      }).join('') +
      [['Why 1 · A wrong size was typed. <b>Why</b> was there no warning?', 'gray'], ['Why 2 · No check for orders 100× the usual size. <b>Why</b> did the hard limit not stop it?', 'gray'],
        ['Why 3 · The limit was set to 1,000,000 in a system migration. <b>Why</b> was it missed?', 'amber'], ['Root cause · Nobody owned or reviewed limit data after the migration', 'red']].map(function (r, k) {
        return I(FF_Y[k], 16, 210 + k * 47, r[0], { w: 482, cls: 'cmtk-msg ' + r[1] + ' hidden' });
      }).join('') +
      [['<b>Soft warning</b> above 10× the usual size: the dealer must confirm', 'green'], ['<b>Hard limit</b> from each stock\'s daily volume, owned by risk', 'green'],
        ['<b>Four-eyes</b> on every limit change, plus a daily limit report', 'green'], ['<b>Kill-switch drill</b> every quarter; target under 10 seconds', 'green']].map(function (r, k) {
        return I(FF_FX[k], 16, 210 + k * 47, r[0], { w: 482, cls: 'cmtk-msg ' + r[1] + ' hidden' });
      }).join('') +
      SIDE('cmtp-ff-side') +
      moral('cmtp-ff-moral', 'People slip; systems must catch the slip. Fix the control, not the person'),
    steps: [
      { line: ff.at('h1', 't0'), say: f('09:00:05 at Kitsune Securities. A dealer means to sell <b>{0}</b> Hoshi Robotics shares for a client and types <b>{1}</b>: two extra zeros.', num(FF_MEANT), num(FF_TYPED)), run: function (a) {
        ffSide(a, hd('A fat finger') + li('A typing slip in size or price. It happens on every trading floor.') + li('What matters is whether the <b>controls</b> catch it.'));
        paint(a, FF_ALL, 'cmtp-ff-meant cmtp-ff-typed cmtp-ff-side'); wires(a, FF_W, '');
        a.flash('cmtp-ff-typed');
      }, wait: 3800 },
      { line: ff.at('t1'), say: f('The size check passes. The limit for this stock is <b>{0}</b> shares; it should be {1}.', num(FF_LIMSET), num(FF_LIMOK)), run: function (a) {
        ffSide(a, hd('The hole in the net') + li('The control existed, but its <b>data</b> was wrong.') + li('Controls are only as good as their settings.', 'cmtk-bad'));
        paint(a, FF_ALL, 'cmtp-ff-chk cmtp-ff-should cmtp-ff-side ' + FF_E[0] + ' ' + FF_CHART); wires(a, FF_W, '');
      }, wait: 3800 },
      { line: ff.at('t2'), say: f('The market order eats the bids. In 35 seconds the price falls to <b>{0}</b>, down {1}%. Surveillance raises an alert at 09:00:20.', num(FF_LOW), FF_DROP), run: function (a) {
        ffSide(a, hd('Detect') + li('A price alert and the dealer\'s own fill screen both show the problem.') + li('Every second now costs money.'));
        paint(a, FF_ALL, 'cmtp-ff-chk cmtp-ff-should cmtp-ff-side ' + FF_E[0] + ' ' + FF_E[1] + ' ' + FF_CHART); wires(a, FF_W, FF_W[0]);
      }, wait: 3800 },
      { line: ff.at('t3'), say: f('09:00:41: the desk head presses the <b>kill switch</b>. {0} shares were filled and {1} cancelled.', num(FF_FILLED), num(FF_CANC)), run: function (a) {
        ffSide(a, hd('Contain') + li('Stop the damage first; analysis comes later.') + li(f('{0} − {1} = <b>{2}</b> shares sold that nobody wanted.', num(FF_FILLED), num(FF_MEANT), num(FF_BACK))));
        ffTiles(a, false);
        paint(a, FF_ALL, FF_K.join(' ') + ' cmtp-ff-side ' + FF_E.join(' ') + ' ' + FF_CHART); wires(a, FF_W, FF_W[0]);
        a.flash(FF_E[2]);
      }, wait: 4000 },
      { line: ff.at('t4'), say: f('The price recovers. The firm buys back {0} shares by 10:30 at ¥{1} on average, against ¥{2} sold: a loss of <b>{3}</b>.', num(FF_BACK), num(FF_BUYAVG), num(FF_SELLAVG), yen(FF_LOSS)), run: function (a) {
        ffSide(a, hd('Recover') + li('The error position sits in the firm\'s <b>error account</b>, not the client\'s.') + li('Buy back calmly: rushing would push the price up again.'));
        ffTiles(a, true);
        paint(a, FF_ALL, FF_K.join(' ') + ' cmtp-ff-loss cmtp-ff-side ' + FF_E.join(' ') + ' ' + FF_CHART); wires(a, FF_W, FF_W.join(' '));
      }, wait: 4200 },
      { line: ff.at('h2', 'c1'), say: 'While traders fix the position, the incident lead keeps everyone informed: managers, compliance, the <b>exchange</b> and, where rules require, the <b>regulator</b>.', run: function (a) {
        ffSide(a, hd('Communicate') + li('One incident lead, one timeline, one channel.') + li('Facts first: what happened, impact, what is being done, next update time.'));
        paint(a, FF_ALL, FF_C.join(' ') + ' cmtp-ff-side ' + FF_E.join(' ') + ' ' + FF_CHART); wires(a, FF_W, FF_W.join(' '));
      }, wait: 4000 },
      { line: ff.at('h3', 'y1', 'y2', 'y3'), say: 'Next day, a <b>blameless review</b>. Ask "why" until you reach something the firm can fix: nobody owned the limit data after a migration.', run: function (a) {
        ffSide(a, hd('Five whys') + li('Stop at a cause the organisation controls, not at "the dealer was careless".') + li('Several small gaps lined up, which is typical.'));
        paint(a, FF_ALL, FF_Y.join(' ') + ' cmtp-ff-side ' + FF_E.join(' ') + ' ' + FF_CHART); wires(a, FF_W, FF_W.join(' '));
        a.flash(FF_Y[3]);
      }, wait: 4400 },
      { line: ff.at('h4', 'x1', 'x2'), say: 'Each fix closes one gap: a <b>soft warning</b> for the person, a correct <b>hard limit</b> for the system, <b>four-eyes</b> for the data, and drills for the kill switch.', run: function (a) {
        ffSide(a, hd('Fixes, with owners') + li('Each action gets an owner and a date, and is tracked to done.') + li('Test the new limits with the same order that failed.'));
        paint(a, FF_ALL, FF_FX.join(' ') + ' cmtp-ff-side ' + FF_E.join(' ') + ' ' + FF_CHART); wires(a, FF_W, FF_W.join(' '));
      }, wait: 4400 },
      { line: ff.at('h1'), say: f('The story in one line: a slip anyone could make, a control with wrong data, and {0} lost. The fix is in the system.', yen(FF_LOSS)), run: function (a) {
        ffSide(a, hd('In Japanese') + li(jp('誤発注', 'gohacchuu', 'erroneous order')) + li(jp('再発防止策', 'saihatsu boushisaku', 'measures to prevent a repeat')) + li(jp('障害報告書', 'shougai houkokusho', 'incident report')));
        ffTiles(a, true);
        paint(a, FF_ALL, FF_K.join(' ') + ' cmtp-ff-side cmtp-ff-moral ' + FF_E.join(' ') + ' ' + FF_CHART); wires(a, FF_W, FF_W.join(' '));
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Client project: getting ready for US T+1 ======================= */
  /* Kitsune Securities (fictional) buys US shares for Japanese clients. Breaks per month by cause, before and after */
  var T1_BR = [['SSI mismatch', 210, 21], ['Late allocation', 140, 28], ['Price or fee difference', 80, 32], ['Wrong account', 45, 45], ['Other', 25, 25]];
  var T1_B0 = sum(T1_BR.map(function (r) { return r[1]; })), T1_B1 = sum(T1_BR.map(function (r) { return r[2]; }));
  var T1_TOP2 = Math.round(100 * (T1_BR[0][1] + T1_BR[1][1]) / T1_B0), T1_CUT = Math.round(100 * (T1_B0 - T1_B1) / T1_B0);
  var T1_AFF = [62, 94], T1_FAIL = ['0.8', '0.3'];
  if (T1_B0 !== 500 || T1_B1 !== 151 || T1_TOP2 !== 70 || T1_CUT !== 70) throw new Error('us-t1-project: data');
  var T1_PXW = 290 / 210;
  var T1_L = ids('cmtp-t1-l', 5), T1_R = ids('cmtp-t1-r', 5), T1_G = ids('cmtp-t1-g', 5), T1_K = ids('cmtp-t1-k', 3);
  var T1_D2 = ids('cmtp-t1-a', 3), T1_D1 = ids('cmtp-t1-b', 2);
  var T1_ALL = T1_L.concat(T1_R, T1_G, T1_K, T1_D2, T1_D1, ['cmtp-t1-n2', 'cmtp-t1-n1', 'cmtp-t1-ny', 'cmtp-t1-tk', 'cmtp-t1-cum', 'cmtp-t1-side', 'cmtp-t1-moral']);
  var T1_LANES = T1_D2.concat(T1_D1, ['cmtp-t1-n2', 'cmtp-t1-n1']).join(' ');
  var T1_CLOCK = 'cmtp-t1-ny cmtp-t1-tk';
  var T1_PAR = T1_L.concat(T1_R, T1_G).join(' ');
  var t1 = notes('us-t1-project', [
    ['h1', '# Project: ready for US T+1 (Kitsune Securities, fictional)'],
    ['ctx', 'US shares moved from T+2 to T+1 settlement in May 2024'],
    ['tz', 'A New York afternoon trade reaches Tokyo before dawn'],
    ['b1', ''],
    ['h2', '# Baseline'],
    ['k0', f('Same-day affirmation {0}% · fails {1}% · {2} breaks a month', T1_AFF[0], T1_FAIL[0], T1_B0)],
    ['par', f('Top 2 causes = {0}% of breaks (Pareto)', T1_TOP2)],
    ['b2', ''],
    ['h3', '# Fixes'],
    ['f1', f('SSI golden source: {0} → {1}', T1_BR[0][1], T1_BR[0][2])],
    ['f2', f('Automatic allocations overnight: {0} → {1}', T1_BR[1][1], T1_BR[1][2])],
    ['f3', f('Auto-match within a set tolerance: {0} → {1}', T1_BR[2][1], T1_BR[2][2])],
    ['b3', ''],
    ['h4', '# Result'],
    ['k1', f('Affirmation {0}% · fails {1}% · breaks {2} (−{3}%)', T1_AFF[1], T1_FAIL[1], T1_B1, T1_CUT)]
  ]);
  var t1Bars = function (a, after) {
    T1_BR.forEach(function (r, k) {
      var v = after[k] ? r[2] : r[1];
      a.css(T1_R[k], 'width', Math.max(54, Math.round(v * T1_PXW)) + 'px');
      a.text(T1_R[k], '<span>' + v + '</span>');
      tone(a, T1_R[k], after[k] ? 'green' : k < 2 ? 'red' : 'gray');
    });
  };
  var t1Tiles = function (a, n) {
    a.text(T1_K[0], '<small>Same-day affirmation</small><b>' + T1_AFF[n] + '%</b><i>' + (n ? 'after' : 'before') + '</i>');
    a.text(T1_K[1], '<small>Settlement fails</small><b>' + T1_FAIL[n] + '%</b><i>' + (n ? 'after' : 'before') + '</i>');
    a.text(T1_K[2], '<small>Breaks a month</small><b>' + (n ? T1_B1 : T1_B0) + '</b><i>' + (n ? 'after' : 'before') + '</i>');
    tone(a, T1_K.join(' '), n ? 'green' : 'amber');
  };
  var t1Side = function (a, html) { a.text('cmtp-t1-side', html); };
  S.push({
    level: 'pro', id: 'us-t1-project', title: 'Client Project: Getting Ready for US T+1', pillar: 'Project', file: 'us-t1-project.md',
    tag: 'When the US moved to <b>T+1</b>, a Tokyo broker lost a day to fix problems. Measure the breaks, attack the biggest causes, prove the result.',
    code: t1.code,
    html: cap('cmtp-t1-n2', 16, 50, 104, 'Before: T+2') + cap('cmtp-t1-n1', 16, 120, 104, 'Now: T+1') +
      [['T', 'trade'], ['T+1', 'match, fix breaks'], ['T+2', 'settle']].map(function (r, k) { return box(T1_D2[k], 130 + k * 124, 34, 116, 50, r[0], r[1], k === 2 ? 'green' : 'gray'); }).join('') +
      [['T', 'trade, match, affirm'], ['T+1', 'settle']].map(function (r, k) { return box(T1_D1[k], 130 + k * 124, 104, 116, 50, r[0], r[1], k === 1 ? 'green' : 'amber'); }).join('') +
      box('cmtp-t1-ny', 16, 182, 220, 62, 'New York · Mon 15:00', 'trade done (summer time)', 'blue') +
      box('cmtp-t1-tk', 278, 182, 220, 62, 'Tokyo · Tue 04:00', 'same moment, 13 hours ahead', 'purple') +
      T1_BR.map(function (r, k) {
        return I(T1_L[k], 16, 30 + k * 38, r[0], { w: 168, h: 30, cls: 'cmtk-blab hidden' }) +
          I(T1_G[k], 194, 30 + k * 38, '', { w: Math.round(r[1] * T1_PXW), h: 30, cls: 'cmtp-ghost hidden' }) +
          I(T1_R[k], 194, 30 + k * 38, '<span>' + r[1] + '</span>', { w: Math.round(r[1] * T1_PXW), h: 30, cls: 'cmtk-bar ' + (k < 2 ? 'red' : 'gray') + ' hidden' });
      }).join('') +
      tag('cmtp-t1-cum', 16, 228, 482, f('SSI + late allocation = <b>{0}%</b> of all {1} breaks', T1_TOP2, T1_B0), 'red') +
      I(T1_K[0], 16, 290, '', { w: 150, cls: 'cmtk-kpi amber hidden' }) +
      I(T1_K[1], 181, 290, '', { w: 150, cls: 'cmtk-kpi amber hidden' }) +
      I(T1_K[2], 346, 290, '', { w: 150, cls: 'cmtk-kpi amber hidden' }) +
      SIDE('cmtp-t1-side') +
      moral('cmtp-t1-moral', 'Measure the breaks, fix the biggest causes first, and prove it with the same numbers'),
    steps: [
      { line: t1.at('h1', 'ctx'), say: 'Kitsune Securities buys US shares for Japanese clients. In May 2024 the US moved from <b>T+2</b> to <b>T+1</b>: one day less to agree and settle each trade.', run: function (a) {
        t1Side(a, hd('The client\'s problem') + li('Matching, fixing and affirming must now happen on <b>trade date</b>.') + li('The project: keep fails low without hiring a night shift of twenty.'));
        paint(a, T1_ALL, T1_LANES + ' cmtp-t1-side');
      }, wait: 4000 },
      { line: t1.at('tz'), say: 'Time zones make it harder: a 15:00 trade in New York is <b>04:00 the next day</b> in Tokyo, and affirmation is due that New York evening, around the start of the Tokyo working day.', run: function (a) {
        t1Side(a, hd('Lost hours') + li('Under T+2 the Tokyo team had a full working day to fix a break.') + li('Under T+1 most problems must be fixed <b>before</b> people arrive, so the work must be automatic.'));
        paint(a, T1_ALL, T1_LANES + ' ' + T1_CLOCK + ' cmtp-t1-side');
      }, wait: 4400 },
      { line: t1.at('h2', 'k0'), say: f('First, measure. Only <b>{0}%</b> of trades are affirmed on the same day, {1}% fail to settle on time, and there are <b>{2}</b> breaks a month.', T1_AFF[0], T1_FAIL[0], T1_B0), run: function (a) {
        t1Side(a, hd('Baseline') + li('<b>Affirmation</b>: both sides confirm the trade details.') + li('A <b>break</b>: a trade whose details do not match and needs a person.'));
        t1Tiles(a, 0);
        paint(a, T1_ALL, T1_LANES + ' ' + T1_CLOCK + ' ' + T1_K.join(' ') + ' cmtp-t1-side');
      }, wait: 4000 },
      { line: t1.at('par'), say: f('Sort the breaks by cause. Two causes, wrong settlement instructions and late allocations, make <b>{0}%</b> of them.', T1_TOP2), run: function (a) {
        t1Side(a, hd('Pareto') + li('A few causes make most of the trouble.') + li('<b>SSI</b>: standing settlement instructions, the account details where shares and cash go.'));
        t1Bars(a, [0, 0, 0, 0, 0]); t1Tiles(a, 0);
        paint(a, T1_ALL, T1_PAR + ' cmtp-t1-cum ' + T1_K.join(' ') + ' cmtp-t1-side');
        a.flash('cmtp-t1-cum');
      }, wait: 4200 },
      { line: t1.at('h3', 'f1'), say: f('Fix 1: one <b>golden source</b> for settlement instructions, checked against the industry database every night. SSI breaks fall from {0} to <b>{1}</b>.', T1_BR[0][1], T1_BR[0][2]), run: function (a) {
        t1Side(a, hd('Golden source') + li('One owner and one copy of each client\'s instructions.') + li('Changes need a second person to approve.'));
        t1Bars(a, [1, 0, 0, 0, 0]); t1Tiles(a, 0);
        paint(a, T1_ALL, T1_PAR + ' ' + T1_K.join(' ') + ' cmtp-t1-side');
      }, wait: 4000 },
      { line: t1.at('f2'), say: f('Fix 2: fund managers send allocations through a system that splits and sends them <b>overnight</b>, with no email. Late allocations fall from {0} to <b>{1}</b>.', T1_BR[1][1], T1_BR[1][2]), run: function (a) {
        t1Side(a, hd('Allocations') + li('A block trade for a fund manager is split across the funds it runs.') + li('Clients who send late get a daily report and a call.'));
        t1Bars(a, [1, 1, 0, 0, 0]); t1Tiles(a, 0);
        paint(a, T1_ALL, T1_PAR + ' ' + T1_K.join(' ') + ' cmtp-t1-side');
      }, wait: 4000 },
      { line: t1.at('f3'), say: f('Fix 3: tiny price or fee differences are <b>auto-matched</b> within an agreed tolerance instead of waiting for a person. They fall from {0} to <b>{1}</b>.', T1_BR[2][1], T1_BR[2][2]), run: function (a) {
        t1Side(a, hd('Tolerance matching') + li('Agree the tolerance with each client in writing.') + li('Log every auto-match so audit can check it.'));
        t1Bars(a, [1, 1, 1, 0, 0]); t1Tiles(a, 0);
        paint(a, T1_ALL, T1_PAR + ' ' + T1_K.join(' ') + ' cmtp-t1-side');
      }, wait: 4000 },
      { line: t1.at('h4', 'k1'), say: f('Result after three months: same-day affirmation <b>{0}%</b>, fails {1}%, breaks down from {2} to <b>{3}</b>, a {4}% cut.', T1_AFF[1], T1_FAIL[1], T1_B0, T1_B1, T1_CUT), run: function (a) {
        t1Side(a, hd('Prove it') + li('Same KPIs, same definitions, before and after.') + li('The rest (wrong accounts, other) is next quarter\'s backlog.'));
        t1Bars(a, [1, 1, 1, 0, 0]); t1Tiles(a, 1);
        paint(a, T1_ALL, T1_PAR + ' ' + T1_K.join(' ') + ' cmtp-t1-side');
        a.flash(T1_K.join(' '));
      }, wait: 4200 },
      { line: t1.at('h1'), say: 'What made it work: data before opinions, fixes aimed at the biggest causes, and one dashboard that the client, operations and IT all trusted.', run: function (a) {
        t1Side(a, hd('In Japanese') + li(jp('決済', 'kessai', 'settlement')) + li(jp('約定', 'yakujou', 'trade execution')) + li(jp('照合', 'shougou', 'matching')) + li(jp('決済不履行', 'kessai furikou', 'settlement fail')));
        t1Bars(a, [1, 1, 1, 0, 0]); t1Tiles(a, 1);
        paint(a, T1_ALL, T1_PAR + ' ' + T1_K.join(' ') + ' cmtp-t1-side cmtp-t1-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. The Japan market map ======================= */
  var JP_PX = 2000, JP_UNIT = 100, JP_CLOSE = 1800, JP_BAND = 400;     /* example stock and an example daily price band */
  var JP_COST = JP_PX * JP_UNIT, JP_LO = JP_CLOSE - JP_BAND, JP_HI = JP_CLOSE + JP_BAND;
  if (JP_COST !== 200000 || JP_LO !== 1400 || JP_HI !== 2200) throw new Error('japan-market-map: data');
  /* boxes: [id, x, y, w, title, sub, tone] */
  var JP_BX = [['cmtp-jp-inv', 16, 40, 112, 'Investors', 'people, funds', 'blue'], ['cmtp-jp-sec', 146, 40, 112, 'Securities firms', 'brokers', 'amber'],
    ['cmtp-jp-tse', 290, 24, 100, 'TSE', 'shares, ETFs', 'green'], ['cmtp-jp-jpxr', 398, 24, 100, 'JPX-R', 'self-regulation', 'gray'],
    ['cmtp-jp-ose', 290, 96, 100, 'OSE', 'derivatives', 'green'], ['cmtp-jp-jscc', 398, 96, 100, 'JSCC', 'clearing', 'purple'],
    ['cmtp-jp-jas', 290, 196, 100, 'JASDEC', 'shares, book entry', 'purple'], ['cmtp-jp-boj', 146, 196, 112, 'BOJ-NET', 'cash, JGBs', 'gray']];
  var JP_B = JP_BX.map(function (r) { return r[0]; });
  var JP_W = ids('cmtp-jp-w', 6);
  var JP_WP = ['M 128 72 L 146 72', 'M 258 56 L 290 52', 'M 258 88 L 290 124', 'M 390 70 L 410 96', 'M 448 152 L 448 224 L 390 224', 'M 448 152 L 448 266 L 202 266 L 202 252'];
  var JP_DAY = [['cmtp-jp-d0', 9, 11.5, 'Morning session', 'green'], ['cmtp-jp-d1', 11.5, 12.5, 'Lunch', 'gray'], ['cmtp-jp-d2', 12.5, 15.5, 'Afternoon session', 'green']];
  var jpX = function (h) { return Math.round(16 + (h - 8) * 60); };
  var JP_D = JP_DAY.map(function (r) { return r[0]; }), JP_TK = ids('cmtp-jp-t', 4), JP_SG = ids('cmtp-jp-g', 3);
  var JP_ALL = JP_B.concat(JP_D, JP_TK, JP_SG, ['cmtp-jp-frame', 'cmtp-jp-fl', 'cmtp-jp-unit', 'cmtp-jp-band', 'cmtp-jp-bmk', 'cmtp-jp-bl', 'cmtp-jp-hh', 'cmtp-jp-nisa', 'cmtp-jp-reg', 'cmtp-jp-side', 'cmtp-jp-moral']);
  var JP_MAP = JP_B.concat(['cmtp-jp-frame', 'cmtp-jp-fl']).join(' ');
  var jpn = notes('japan-market-map', [
    ['h1', '# The Japan market map'],
    ['jpx', 'JPX group: TSE (shares), OSE (derivatives), JSCC (clearing), JPX-R'],
    ['post', 'JASDEC: book entry for shares · BOJ-NET: cash and JGBs'],
    ['b1', ''],
    ['h2', '# The TSE trading day'],
    ['hrs', 'Morning 9:00–11:30 · afternoon 12:30–15:30'],
    ['auc', 'Auctions (itayose) open and close each session; continuous trading (zaraba) between'],
    ['unit', f('Trading unit {0} shares: {1} × {2} = {3}', JP_UNIT, num(JP_PX), JP_UNIT, yen(JP_COST))],
    ['band', f('Daily price limit, e.g. close {0} ± {1} → {2}–{3}', num(JP_CLOSE), JP_BAND, num(JP_LO), num(JP_HI))],
    ['b2', ''],
    ['h3', '# Market and people'],
    ['seg', 'Segments since 2022: Prime · Standard · Growth'],
    ['nisa', 'About half of household money sits in cash and deposits · NISA widened in 2024'],
    ['reg', 'Rules: FSA, SESC · JSDA for securities firms · JPX-R for the exchange'],
    ['b3', ''],
    ['h4', '# Working on Japanese systems'],
    ['work', 'Japanese holiday calendars · batch cut-offs · documents in Japanese']
  ]);
  var jpSide = function (a, html) { a.text('cmtp-jp-side', html); };
  S.push({
    level: 'pro', id: 'japan-market-map', title: 'The Japan Market Map', pillar: 'Japan', file: 'japan-market.md',
    tag: 'Who does what in Japan\'s securities market, how a <b>TSE trading day</b> runs, and the local rules a project team must know.',
    code: jpn.code,
    html: svg(JP_W.map(function (id, k) { return wire(id, JP_WP[k], { cls: k === 5 ? 'cmtk-cash' : '' }); }).join('')) +
      I('cmtp-jp-frame', 282, 14, '', { w: 222, h: 146, cls: 'cmtp-frame hidden' }) +
      cap('cmtp-jp-fl', 282, 160, 222, 'JPX group') +
      JP_BX.map(function (r) { return box(r[0], r[1], r[2], r[3], 56, r[4], r[5], r[6]); }).join('') +
      JP_DAY.map(function (r) { return I(r[0], jpX(r[1]), 300, r[3], { w: jpX(r[2]) - jpX(r[1]) - 2, h: 34, cls: 'cmtp-seg ' + r[4] + ' hidden' }); }).join('') +
      [9, 11.5, 12.5, 15.5].map(function (h, k) { return cap(JP_TK[k], jpX(h) - 30, 340, 60, ['9:00', '11:30', '12:30', '15:30'][k]); }).join('') +
      tag('cmtp-jp-unit', 16, 300, 482, f('1 unit = <b>{0} shares</b> · {1} × {2} = <b>{3}</b> to buy one unit', JP_UNIT, yen(JP_PX), JP_UNIT, yen(JP_COST)), 'blue') +
      I('cmtp-jp-band', jpX(9), 300, '', { w: jpX(15.5) - jpX(9), h: 30, cls: 'cmtp-seg amber hidden' }) +
      I('cmtp-jp-bmk', Math.round((jpX(9) + jpX(15.5)) / 2) - 2, 294, '', { w: 4, h: 42, cls: 'cmtp-mark hidden' }) +
      cap('cmtp-jp-bl', 16, 342, 482, f('Allowed today: {0} — close {1} — {2}', num(JP_LO), num(JP_CLOSE), num(JP_HI))) +
      [['Prime', 'large companies, global investors', 'blue'], ['Standard', 'established mid-sized companies', 'green'], ['Growth', 'young, fast-growing companies', 'amber']].map(function (r, k) {
        return box(JP_SG[k], 16 + k * 164, 292, 154, 70, r[0], r[1], r[2]);
      }).join('') +
      tag('cmtp-jp-hh', 16, 292, 482, 'Households: about <b>half</b> of their financial assets in cash and deposits', 'gray') +
      tag('cmtp-jp-nisa', 16, 332, 482, '<b>NISA</b> tax-free accounts widened in 2024: more people investing', 'green') +
      tag('cmtp-jp-reg', 16, 300, 482, '<b>FSA</b> · <b>SESC</b> · <b>JSDA</b> · <b>JPX-R</b> · law: FIEA', 'purple') +
      SIDE('cmtp-jp-side') +
      moral('cmtp-jp-moral', 'Same plumbing as everywhere, with local hours, units, limits and rules to respect'),
    steps: [
      { line: jpn.at('h1', 'jpx'), say: 'Most Japanese trading runs through one group, <b>JPX</b>: the Tokyo Stock Exchange for shares, the Osaka Exchange for derivatives, JSCC for clearing and JPX-R for self-regulation.', run: function (a) {
        jpSide(a, hd('JPX group') + li(jp('東京証券取引所', 'TSE', 'shares, ETFs, REITs')) + li(jp('大阪取引所', 'OSE', 'futures and options, such as Nikkei 225 futures')) + li(jp('日本証券クリアリング機構', 'JSCC', 'central counterparty')));
        paint(a, JP_ALL, 'cmtp-jp-tse cmtp-jp-jpxr cmtp-jp-ose cmtp-jp-jscc cmtp-jp-frame cmtp-jp-fl cmtp-jp-side'); wires(a, JP_W, '');
      }, wait: 4400 },
      { line: jpn.at('post'), say: 'An order goes from investor to <b>securities firm</b> to the exchange; JSCC clears it, <b>JASDEC</b> moves the shares by book entry, and the cash moves through banks and the Bank of Japan.', run: function (a) {
        jpSide(a, hd('After the trade') + li(jp('証券保管振替機構', 'JASDEC', 'book-entry transfer of shares')) + li('Japanese share certificates were replaced by electronic book entry in 2009.') + li('Japanese government bonds (JGBs) settle on <b>BOJ-NET</b>.'));
        paint(a, JP_ALL, JP_MAP + ' cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
      }, wait: 4400 },
      { line: jpn.at('h2', 'hrs', 'auc'), say: 'The TSE trades in two sessions, <b>9:00–11:30</b> and <b>12:30–15:30</b>, with a lunch break. Auctions set the opening and closing prices; orders match continuously in between.', run: function (a) {
        jpSide(a, hd('Trading day') + li(jp('前場', 'zenba', 'morning session')) + li(jp('後場', 'goba', 'afternoon session')) + li(jp('板寄せ / ザラバ', 'itayose / zaraba', 'auction / continuous')) + li('The close moved from 15:00 to 15:30 in November 2024.'));
        paint(a, JP_ALL, JP_MAP + ' ' + JP_D.join(' ') + ' ' + JP_TK.join(' ') + ' cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
      }, wait: 4600 },
      { line: jpn.at('unit'), say: f('Shares trade in units of <b>{0}</b>. A stock priced at {1} costs {2} for one unit, which is why many firms offer smaller fractional or odd-lot trading.', JP_UNIT, yen(JP_PX), yen(JP_COST)), run: function (a) {
        jpSide(a, hd('Trading unit') + li(jp('売買単位', 'baibai tan\'i', 'trading unit')) + li('Since 2018 every listed share uses a unit of 100.') + li('Systems must reject orders that are not a whole number of units.'));
        paint(a, JP_ALL, JP_MAP + ' cmtp-jp-unit cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
      }, wait: 4200 },
      { line: jpn.at('band'), say: f('Each stock also has a <b>daily price limit</b> around the previous close, from a table by price. If the band is {0}, a stock that closed at {1} can trade between {2} and {3} today.', JP_BAND, num(JP_CLOSE), num(JP_LO), num(JP_HI)), run: function (a) {
        jpSide(a, hd('Price limits') + li(jp('値幅制限', 'nehaba seigen', 'daily price limit')) + li('Hitting the top is <b>stop high</b> (ストップ高), the bottom <b>stop low</b> (ストップ安).') + li('Order checks must know today\'s band for every stock.'));
        paint(a, JP_ALL, JP_MAP + ' cmtp-jp-band cmtp-jp-bmk cmtp-jp-bl cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
      }, wait: 4400 },
      { line: jpn.at('h3', 'seg'), say: 'Since April 2022 the TSE has three market segments, <b>Prime</b>, <b>Standard</b> and <b>Growth</b>, each with its own listing rules.', run: function (a) {
        jpSide(a, hd('Market segments') + li('Prime asks for more tradable shares and stronger governance.') + li('The TSE also presses listed companies to raise their value for shareholders.'));
        mark(a, JP_SG, '', 'cmtk-on');
        paint(a, JP_ALL, JP_MAP + ' ' + JP_SG.join(' ') + ' cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
      }, wait: 4200 },
      { line: jpn.at('nisa'), say: 'Japanese households keep about half of their financial assets in <b>cash and deposits</b>. The <b>NISA</b> tax-free accounts, widened in 2024, aim to move more of it into investment.', run: function (a) {
        jpSide(a, hd('Retail investors') + li('More NISA accounts mean more small orders, app users and regular monthly buying.') + li('Online brokers compete on low or zero commissions.'));
        paint(a, JP_ALL, JP_MAP + ' cmtp-jp-hh cmtp-jp-nisa cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
        a.flash('cmtp-jp-nisa');
      }, wait: 4200 },
      { line: jpn.at('reg'), say: 'The <b>FSA</b> sets the rules under the FIEA and its <b>SESC</b> investigates; <b>JSDA</b> sets rules for securities firms; <b>JPX-R</b> watches listings and trading.', run: function (a) {
        jpSide(a, hd('Rule makers') + li(jp('日本証券業協会', 'JSDA', 'securities dealers association')) + li(jp('日本取引所自主規制法人', 'JPX-R', 'exchange self-regulation')) + li('A project must check which body\'s rules apply to each feature.'));
        paint(a, JP_ALL, JP_MAP + ' cmtp-jp-reg cmtp-jp-side'); wires(a, JP_W, JP_W.join(' '));
        a.flash('cmtp-jp-jpxr');
      }, wait: 4200 },
      { line: jpn.at('h4', 'work'), say: 'On a Japanese project, small things matter: <b>holiday calendars</b> for business days, batch cut-off times, and specifications and reports written in Japanese.', run: function (a) {
        jpSide(a, hd('Project tips') + li('T+2 counts <b>Japanese</b> business days; foreign trades also need the other country\'s calendar.') + li('Expect detailed specs (仕様書) and formal sign-off at each stage.'));
        paint(a, JP_ALL, JP_MAP + ' ' + JP_D.join(' ') + ' ' + JP_TK.join(' ') + ' cmtp-jp-side cmtp-jp-moral'); wires(a, JP_W, JP_W.join(' '));
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fat-finger-incident': {
      facts: [['Fat finger', 'A typing slip in an order\'s size or price'], ['Error account', 'Where a firm books positions from its own mistakes, away from clients'],
        ['Kill switch', 'Stops trading and cancels open orders at once'], ['Five whys', 'Asking "why" repeatedly until reaching a fixable cause'],
        ['Blameless review', 'A post-incident review that fixes systems instead of blaming people'], ['Four-eyes', 'A second person checks and approves a change']],
      pitfalls: ['Stopping the review at "human error": people will always slip; ask why the system let it through.', 'Fixing the symptom only, such as one limit, without checking all limits changed in the same migration.',
        'Waiting for the full picture before telling compliance and the exchange.'],
      uses: ['Trading firms keep an incident log and review every trading error above a set size.', 'Limit settings are tested after every system migration with known good and bad orders.'],
      interview: [{ q: 'An order 100 times too big reached the exchange. What do you do first, and what later?', a: 'First contain: stop the order, assess the position and tell the right people. Then recover the position calmly. Later run a blameless review to the root cause, and track fixes with owners and dates.' },
        { q: 'Why is "the trader made a mistake" a poor root cause?', a: 'Because it cannot be fixed by a system change. The useful question is why the controls did not catch a mistake that people will always make.' }]
    },
    'us-t1-project': {
      facts: [['T+1', 'Settlement one business day after the trade; US shares since May 2024'], ['Affirmation', 'Confirming trade details so settlement can go ahead'],
        ['SSI', 'Standing settlement instructions: where to deliver shares and cash'], ['Allocation', 'Splitting a block trade across the funds or accounts it was for'],
        ['Break', 'A trade whose details do not match and needs manual work'], ['Pareto analysis', 'Sorting causes by size to find the few that matter most']],
      pitfalls: ['Starting with a tool before measuring: without a baseline nobody can prove the project worked.', 'Forgetting time zones: a deadline on trade date in New York is early morning next day in Tokyo.',
        'Changing KPI definitions between before and after, so the result cannot be trusted.'],
      uses: ['Brokers and custodians in Asia ran T+1 readiness projects for US trading in 2023–2024.', 'Operations teams track breaks by cause every month to steer their backlog.'],
      interview: [{ q: 'How would you cut settlement fails at a broker?', a: 'Measure breaks and fails by cause, fix the biggest causes first (often settlement instructions and late allocations), automate matching, and report the same KPIs before and after.' },
        { q: 'Why did US T+1 hurt Asian firms more than US firms?', a: 'Because the US trade date ends in the Asian early morning, so the time left to match and fix breaks fell much more than one working day for teams in Asia.' }]
    },
    'japan-market-map': {
      facts: [['JPX', 'Japan Exchange Group: TSE, OSE, JSCC and JPX-R'], ['JSCC', 'Japan Securities Clearing Corporation: the central counterparty'],
        ['JASDEC', 'Japan Securities Depository Center: book-entry transfer of shares'], ['Trading unit', '100 shares for every listed stock'],
        ['Price limit (値幅制限)', 'Daily range around the previous close; set by a table by price'], ['Prime / Standard / Growth', 'TSE market segments since April 2022']],
      pitfalls: ['Using another country\'s business-day calendar for Japanese settlement dates.', 'Forgetting the lunch break and price limits in order checks and test data.',
        'Treating English summaries as the rule: the binding rules are usually in Japanese.'],
      uses: ['Order systems for Japanese brokers check units, price limits and session times on every order.', 'Foreign firms entering Japan map each process to the matching Japanese body and rule.'],
      interview: [{ q: 'Walk through a Japanese share trade from order to settlement.', a: 'The investor\'s order goes to a securities firm, which sends it to the TSE. JSCC clears the matched trade as central counterparty, and two business days later JASDEC moves the shares by book entry while cash moves through the settlement banks.' },
        { q: 'What Japan-specific checks would you add to an order system?', a: 'Whole units of 100 shares, the daily price limit for each stock, session times with the lunch break, and Japanese holidays for settlement dates.' }]
    }
  });
})();
