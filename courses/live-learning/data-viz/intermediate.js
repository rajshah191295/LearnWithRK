/* Data Visualization track: Intermediate lessons (level 'mid'): colour with a purpose, small multiples,
 * and decluttering with direct labels.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (a draw(a, state) helper sets every item), so jumping lands on the
 * same picture as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with tdataviz- (CSS: intermediate.css; shared chart pieces in core.css).
 * Uses window.TDV, the chart helpers defined in core.js.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, T = window.TDV;
  var S = [];

  /* ======================= 1. Colour with a purpose ======================= */
  (function () {
    var P = 'tdataviz-m1-';
    var REG = ['Kansai', 'Kanto', 'Kyushu', 'Chubu', 'Tohoku', 'Chugoku', 'Hokkaido', 'Shikoku'];
    var LATE = [9.4, 5.2, 4.8, 4.4, 4.0, 3.6, 3.1, 2.9];          /* % of parcels late, November */
    var CHG = [4.1, -1.1, 0.5, 0.3, 0.2, -0.2, -0.4, -0.6];       /* change vs last November, points */
    var sum1 = Math.round(T.sum(LATE) * 10) / 10;
    T.must(sum1 === 37.4 && LATE.every(function (v, i) { return i === 0 || v <= LATE[i - 1]; }) &&
      (LATE[0] / LATE[1]).toFixed(1) === '1.8' && CHG.filter(function (v) { return v > 0; }).length === 4, 'colour-with-purpose');
    var RAIN = ['red', 'tdataviz-or', 'amber', 'green', 'tdataviz-teal', 'tdataviz-sky', 'blue', 'purple'];
    var bars = REG.map(function (r, i) { return P + 'b' + i; });
    var vals = REG.map(function (r, i) { return P + 'v' + i; });
    var cbars = REG.map(function (r, i) { return P + 'c' + i; });

    var lvl = T.txt(P + 'sub', 0, 36, 'Share of parcels delivered late · November', 'tdataviz-ts') +
      REG.map(function (r, i) {
        var y = 54 + i * 31;
        return T.txt('', 92, y + 16, r, 'tdataviz-tl', 'end') +
          T.rect(bars[i], 100, y, (LATE[i] * 32).toFixed(1), 22, 'tdataviz-bar tdataviz-gx tdataviz-mute', 3) +
          T.txt(vals[i], 106 + LATE[i] * 32, y + 16, LATE[i].toFixed(1) + '%', 'tdataviz-tv');
      }).join('');
    var Z = 280;
    var chg = T.txt('', 0, 36, 'Change vs last November · points', 'tdataviz-ts') +
      T.ln('', Z, 46, Z, 300, 'tdataviz-ax') +
      REG.map(function (r, i) {
        var y = 54 + i * 31, v = CHG[i], w = Math.abs(v) * 40;
        return T.txt('', 92, y + 16, r, 'tdataviz-tl', 'end') +
          T.rect(cbars[i], v >= 0 ? Z : (Z - w).toFixed(1), y, w.toFixed(1), 22, 'tdataviz-bar ' + (v >= 0 ? 'tdataviz-dv-up' : 'tdataviz-dv-dn'), 3) +
          T.txt('', v >= 0 ? Z + w + 6 : Z - w - 6, y + 16, (v > 0 ? '+' : '') + v.toFixed(1), 'tdataviz-tv', v >= 0 ? 'start' : 'end');
      }).join('');

    var sw = function (list) { return '<div class="tdataviz-sws">' + list.map(function (h) { return '<i style="background:' + h + '"></i>'; }).join('') + '</div>'; };
    var OI = ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7', '#000000'];
    var BL = ['#deebf7', '#c6dbef', '#9ecae1', '#6baed6', '#3182bd', '#08519c', '#08306b'];
    var RB = ['#b2182b', '#ef8a62', '#fddbc7', '#f7f7f7', '#d1e5f0', '#67a9cf', '#2166ac'];
    var lx = function (k) { return 14 + k * 20; };
    var wave = function (base, amp) { return T.pts([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return [lx(k), base - k * 2 - amp * Math.sin(k)]; })); };
    var mini = function (y, c1, c2, label, lab) {
      return '<g transform="translate(0,' + y + ')">' + T.rect('', 0, 0, 228, 70, 'tdataviz-frame', 6) +
        '<path d="' + wave(46, 4) + '" class="tdataviz-ln" style="stroke:' + c1 + '"/>' +
        '<path d="' + wave(30, 3) + '" class="tdataviz-ln" style="stroke:' + c2 + '"/>' +
        (lab ? T.txt('', 200, 16, 'Plan', 'tdataviz-tv', 'end') + T.txt('', 200, 62, 'Actual', 'tdataviz-tv', 'end') : '') +
        T.txt('', 8, 86, label, 'tdataviz-ts') + '</g>';
    };
    var cb = mini(0, '#d7301f', '#1a9850', 'As designed: red vs green', false) +
      mini(100, '#8f8650', '#9b8d55', 'As many readers see it', false) +
      mini(200, '#D55E00', '#0072B2', 'Fixed: orange vs blue + labels', true);

    var ALL = [P + 'chart', P + 'lvl', P + 'chg', P + 'cat', P + 'seq', P + 'div', P + 'cb', P + 'n', P + 'moral'];
    var paint = T.paint(ALL);
    /* st: { g: 'lvl'|'chg', mode: 'rain'|'grey'|'hi', title: 0|1, side: 'id id', note: [tone, html], moral } */
    var draw = function (a, st) {
      var on = [P + 'chart', P + st.g].concat(st.side ? st.side.split(' ').map(function (k) { return P + k; }) : []);
      if (st.note) on.push(P + 'n');
      if (st.moral) on.push(P + 'moral');
      paint(a, on.join(' '));
      bars.forEach(function (id, i) {
        T.tone(a, id, st.mode === 'rain' ? RAIN[i] : st.mode === 'hi' && i === 0 ? 'tdataviz-ver' : 'tdataviz-mute');
      });
      a.rm(vals, 'tdataviz-faint');
      if (st.mode === 'hi') a.add(vals.slice(1), 'tdataviz-faint');
      a.text(P + 'title', st.g === 'chg' ? 'Kansai got worse; most regions improved' :
        st.title ? 'Kansai has the most late deliveries: 9.4%' : 'Late deliveries by region');
      if (st.note) T.say(a, P + 'n', st.note[0], st.note[1]);
    };

    S.push({
      level: 'mid', id: 'colour-with-purpose', title: 'Colour With a Purpose', pillar: 'Colour', file: 'colour.py',
      tag: 'Colour should <b>mean something</b>: grey for context, one accent for the message, and a palette type that matches the data.',
      code: [
        '# Kaze Logistics · share of parcels delivered late (%)',
        'late = {"Kansai": 9.4, "Kanto": 5.2, "Kyushu": 4.8, "Chubu": 4.4,',
        '        "Tohoku": 4.0, "Chugoku": 3.6, "Hokkaido": 3.1, "Shikoku": 2.9}',
        'GREY, ACCENT = "#B8B8B8", "#D55E00"',
        'colors = [ACCENT if r == "Kansai" else GREY for r in late]',
        'title = f"Kansai has the most late deliveries: {late[\'Kansai\']}%"',
        '# categorical (no order): distinct hues, e.g. Okabe-Ito',
        'OKABE_ITO = ["#E69F00", "#56B4E9", "#009E73", "#F0E442",',
        '             "#0072B2", "#D55E00", "#CC79A7", "#000000"]',
        '# sequential (ordered values): one hue, light to dark',
        'seq_cmap = "Blues"',
        '# diverging (a meaningful middle, here 0 = no change)',
        'div_cmap = "RdBu"',
        '# never rely on red vs green alone: add labels or shapes'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(500, 310, T.txt(P + 'title', 0, 16, 'Late deliveries by region', 'tdataviz-tt') +
          T.g(P + 'lvl', 'hidden', lvl) + T.g(P + 'chg', 'hidden', chg)), { w: 500, h: 310, cls: 'hidden' }) +
        I(P + 'cat', 536, 16, '<div class="hd">Categorical</div>' + sw(OI) + '<div class="tdataviz-sml">No order: stores, products. Up to about 6–8 hues.</div>',
          { w: 248, cls: 'card blue hidden' }) +
        I(P + 'seq', 536, 124, '<div class="hd">Sequential</div>' + sw(BL) + '<div class="tdataviz-sml">Ordered: low to high. One hue, light to dark.</div>',
          { w: 248, cls: 'card blue hidden' }) +
        I(P + 'div', 536, 232, '<div class="hd">Diverging</div>' + sw(RB) + '<div class="tdataviz-sml">A meaningful middle: zero, target, average.</div>',
          { w: 248, cls: 'card blue hidden' }) +
        I(P + 'cb', 548, 20, T.svg(232, 300, cb), { w: 232, h: 300, cls: 'hidden' }) +
        T.note(P + 'n', 16, 340, 768) +
        T.moral(P + 'moral', 398, 'Grey for context, one colour for the message'),
      steps: [
        { line: [0, 1, 2], say: 'Eight regions, eight colours. It looks lively, but the colours <b>mean nothing</b>: the eye hunts for a message that is not there.', run: function (a) {
          draw(a, { g: 'lvl', mode: 'rain' });
        }, wait: 3600 },
        { line: [3], say: 'Start with everything <b>grey</b>. The chart goes calm, and position does the work again.', run: function (a) {
          draw(a, { g: 'lvl', mode: 'grey' });
        }, wait: 3200 },
        { line: [3, 4], say: 'Now give <b>one</b> bar the accent colour. Kansai jumps out before anyone reads a label.', run: function (a) {
          draw(a, { g: 'lvl', mode: 'hi' });
        }, wait: 3200 },
        { line: [5], say: 'Say it in words too: the <b>title</b> states the finding, and the colour points to it. Kansai is 1.8 times the next region.', run: function (a) {
          draw(a, { g: 'lvl', mode: 'hi', title: 1 });
        }, wait: 3600 },
        { line: [6, 7, 8], say: '<b>Categorical</b> palettes are for groups with no order. Okabe-Ito is a well-known set designed to stay distinct for colour-blind readers.', run: function (a) {
          draw(a, { g: 'lvl', mode: 'hi', title: 1, side: 'cat' });
        }, wait: 3800 },
        { line: [9, 10], say: '<b>Sequential</b> palettes are for ordered values, such as density or price: one hue from light (low) to dark (high).', run: function (a) {
          draw(a, { g: 'lvl', mode: 'hi', title: 1, side: 'cat seq' });
        }, wait: 3600 },
        { line: [11, 12], say: '<b>Diverging</b> palettes need a meaningful middle. Change vs last year has one: zero. Red got worse, blue got better.', run: function (a) {
          draw(a, { g: 'chg', mode: 'hi', side: 'cat seq div' });
        }, wait: 3800 },
        { line: [13], say: 'Several percent of men (far fewer women) have red-green colour vision deficiency. To them a <b>red vs green</b> pair can look almost the same.', run: function (a) {
          draw(a, { g: 'chg', mode: 'hi', side: 'cb', note: ['amber', 'Fix: use a colour-blind-safe pair (orange and blue) <b>and</b> a second cue: direct labels, line style or shape.'] });
        }, wait: 4200 },
        { line: [3, 4, 5], say: 'Colour is a highlighter, not decoration: grey for context, one accent for the message, a palette that fits the data.', run: function (a) {
          draw(a, { g: 'lvl', mode: 'hi', title: 1, side: 'cb', moral: true });
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Small multiples ======================= */
  (function () {
    var P = 'tdataviz-m2-';
    var NM = ['Umeda', 'Namba', 'Kobe', 'Kyoto', 'Nara', 'Sakai'];
    var D = [
      [100, 102, 104, 103, 106, 108, 110, 111, 113, 115],
      [90, 91, 93, 92, 94, 95, 95, 97, 98, 99],
      [80, 82, 83, 85, 86, 87, 78, 72, 70, 68],
      [70, 71, 70, 72, 73, 72, 74, 75, 74, 76],
      [50, 52, 51, 53, 54, 55, 57, 58, 60, 62],
      [60, 59, 61, 60, 62, 61, 63, 62, 64, 63]
    ];                                                  /* weekly sales, ¥ million, 10 weeks */
    var LAST = D.map(function (s) { return s[9]; });
    var BYLAST = [0, 1, 2, 3, 4, 5].sort(function (x, y) { return LAST[y] - LAST[x]; });
    T.must(D[2][5] - D[2][9] === 19 && BYLAST.join() === '0,1,3,2,5,4' &&
      D.every(function (s) { return s.length === 10 && Math.min.apply(null, s) >= 40 && Math.max.apply(null, s) <= 120; }), 'small-multiples');
    var TN = ['blue', 'tdataviz-or', 'red', 'tdataviz-teal', 'purple', 'tdataviz-pink'];

    /* spaghetti: x 60..500, y 40..290 for 40..120 */
    var sx = function (k) { return 60 + k * 46; }, sy = T.lin(40, 120, 290, 40);
    var spag = T.txt('', 0, 16, 'Weekly sales by store (¥ million)', 'tdataviz-tt') +
      [40, 60, 80, 100, 120].map(function (v) { return T.ln('', 50, sy(v), 480, sy(v), 'tdataviz-gr') + T.txt('', 44, sy(v) + 4, String(v), 'tdataviz-tx', 'end'); }).join('') +
      D.map(function (s, i) { return T.path('', T.pts(s.map(function (v, k) { return [sx(k), sy(v)]; })), 'tdataviz-ln tdataviz-draw ' + TN[i]); }).join('') +
      NM.map(function (n, i) {
        return '<g transform="translate(530,' + (60 + i * 26) + ')">' + T.rect('', 0, -9, 18, 4, 'tdataviz-bar ' + TN[i]) +
          T.txt('', 26, -3, n, 'tdataviz-tl') + '</g>';
      }).join('');
    /* small multiples: panel 230 x 130, inner plot x 14..214, y 24..104 for 40..120 */
    var px = function (k) { return 14 + k * 22; }, py = T.lin(40, 120, 104, 24);
    var line = function (s) { return T.pts(s.map(function (v, k) { return [px(k), py(v)]; })); };
    var POS = function (slot) { return 'translate(' + (24 + (slot % 3) * 250) + 'px,' + (30 + Math.floor(slot / 3) * 150) + 'px)'; };
    var drop = T.g(P + 'drop', 'hidden', T.ln('', px(5), py(87) - 6, px(5), py(68) + 6, 'tdataviz-dash tdataviz-red') +
      T.txt('', px(6) + 4, py(80), '−19 since W6', 'tdataviz-tc tdataviz-red'));
    var panels = D.map(function (s, i) {
      return '<g id="' + P + 'p' + i + '" style="transform:' + POS(i) + '">' +
        T.ln('', 10, 104, 220, 104, 'tdataviz-ax') + T.ln('', 10, 64, 220, 64, 'tdataviz-gr') + T.ln('', 10, 24, 220, 24, 'tdataviz-gr') +
        T.g(P + 'x' + i, 'hidden', D.map(function (o, j) { return j === i ? '' : T.path('', line(o), 'tdataviz-ln tdataviz-thin tdataviz-mute'); }).join('')) +
        T.path(P + 'l' + i, line(s), 'tdataviz-ln ' + TN[i]) +
        T.txt('', 10, 12, NM[i], 'tdataviz-tl') +
        T.txt('', 220, 12, String(s[9]), 'tdataviz-tv', 'end') +
        T.g(P + 'yt' + i, 'hidden', T.txt('', 6, 108, '40', 'tdataviz-tx', 'end') + T.txt('', 6, 68, '80', 'tdataviz-tx', 'end') + T.txt('', 6, 28, '120', 'tdataviz-tx', 'end')) +
        (i === 2 ? drop : '') + '</g>';
    }).join('');

    var ALL = [P + 'spag', P + 'mult', P + 'n', P + 'moral'];
    var paint = T.paint(ALL);
    var ctx = D.map(function (s, i) { return P + 'x' + i; });
    var yts = D.map(function (s, i) { return P + 'yt' + i; });
    var lns = D.map(function (s, i) { return P + 'l' + i; });
    /* st: { v: 'spag'|'mult', ctx, ticks, focus, order: [...], note, moral } */
    var draw = function (a, st) {
      var on = [P + st.v];
      if (st.note) on.push(P + 'n');
      if (st.moral) on.push(P + 'moral');
      paint(a, on.join(' '));
      if (st.ctx) a.show(ctx); else a.hide(ctx);
      var order = st.order || [0, 1, 2, 3, 4, 5];
      order.forEach(function (i, slot) { a.css(P + 'p' + i, 'transform', POS(slot)); });
      a.hide(yts);
      if (st.ticks) order.forEach(function (i, slot) { if (slot % 3 === 0) a.show(P + 'yt' + i); });
      lns.forEach(function (id, i) { T.tone(a, id, st.focus ? (i === 2 ? 'red' : 'tdataviz-ok') : TN[i]); });
      if (st.focus) a.show(P + 'drop'); else a.hide(P + 'drop');
      if (st.note) T.say(a, P + 'n', st.note[0], st.note[1]);
    };

    S.push({
      level: 'mid', id: 'small-multiples', title: 'Small Multiples Beat Spaghetti', pillar: 'Layout', file: 'multiples.py',
      tag: 'Too many lines on one chart become <b>spaghetti</b>. Give each series its own small panel on a <b>shared scale</b>, and the patterns appear.',
      code: [
        '# Kinoko Bakery · weekly sales by store (¥ million)',
        'import matplotlib.pyplot as plt',
        'sales = load_weekly_sales()          # 6 stores x 10 weeks',
        'fig, ax = plt.subplots()             # one chart, six lines',
        'for store, s in sales.items():',
        '    ax.plot(s, label=store)',
        'ax.legend()                          # eyes jump back and forth',
        '# small multiples: one panel per store, same y-axis',
        'fig, axes = plt.subplots(2, 3, sharex=True, sharey=True)',
        'order = sorted(sales, key=lambda k: -sales[k][-1])',
        'for ax, store in zip(axes.flat, order):',
        '    for other in sales.values():',
        '        ax.plot(other, color="#DDDDDD", lw=1)  # context',
        '    ax.plot(sales[store], color="#0072B2", lw=2)',
        '    ax.set_title(store, loc="left")'
      ].join('\n'),
      html:
        I(P + 'spag', 16, 14, T.svg(700, 310, spag), { w: 700, h: 310, cls: 'hidden' }) +
        I(P + 'mult', 0, 14, T.svg(800, 310, T.txt('', 24, 10, 'Weekly sales by store (¥ million) · same y-axis in every panel', 'tdataviz-tt') + panels), { w: 800, h: 310, cls: 'hidden' }) +
        T.note(P + 'n', 16, 336, 768) +
        T.moral(P + 'moral', 398, 'One panel per series, one shared scale'),
      steps: [
        { line: [2, 3, 4, 5, 6], say: 'Six stores, ten weeks, one chart. The lines cross and tangle, and the reader keeps jumping to the <b>legend</b> to decode colours.', run: function (a) {
          draw(a, { v: 'spag' });
        }, wait: 3600 },
        { line: [6], say: 'Try a real question: <b>which store fell after week 6?</b> It is in there, but you have to trace each colour to find it.', run: function (a) {
          draw(a, { v: 'spag', note: ['amber', 'Spaghetti works for one or two lines. With six, every crossing costs the reader effort.'] });
        }, wait: 3600 },
        { line: [7, 8], say: 'Split it: <b>small multiples</b>, one small panel per store. Each line now has room, and the name sits on the panel, so no legend is needed.', run: function (a) {
          draw(a, { v: 'mult' });
        }, wait: 3600 },
        { line: [8], say: 'The panels <b>share one y-axis</b> (40–120). That keeps heights comparable: Umeda really is about twice Nara.', run: function (a) {
          draw(a, { v: 'mult', ticks: true, note: ['blue', 'With a separate scale per panel, a tiny wobble in a small store would look as big as a real drop. Share the scale unless you say otherwise.'] });
        }, wait: 4000 },
        { line: [11, 12], say: 'Add the other stores as faint <b>grey context</b> in every panel. Now each store is compared against the group at a glance.', run: function (a) {
          draw(a, { v: 'mult', ticks: true, ctx: true });
        }, wait: 3600 },
        { line: [13], say: 'Colour only what matters: one calm blue for all, <b>red</b> for the store with a problem. Kobe lost 19 (¥ million a week) since week 6.', run: function (a) {
          draw(a, { v: 'mult', ticks: true, ctx: true, focus: true });
        }, wait: 3800 },
        { line: [9, 10], say: '<b>Order</b> the panels by something meaningful, here the latest week, highest first. Kobe slides down the ranking.', run: function (a) {
          draw(a, { v: 'mult', ticks: true, ctx: true, focus: true, order: BYLAST });
        }, wait: 3600 },
        { line: [8, 9, 10, 11, 12, 13, 14], say: 'In code it is one call: <b>subplots(2, 3, sharey=True)</b>, then the same small drawing in a loop.', run: function (a) {
          draw(a, { v: 'mult', ticks: true, ctx: true, focus: true, order: BYLAST,
            note: ['green', 'Small multiples also work for maps, bar charts and histograms: same chart, same scale, one panel per group.'] });
        }, wait: 3600 },
        { line: [7, 8], say: 'When lines tangle, do not add colours: split into small multiples on a shared scale and highlight the one that matters.', run: function (a) {
          draw(a, { v: 'mult', ticks: true, ctx: true, focus: true, order: BYLAST, moral: true });
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Declutter and label directly ======================= */
  (function () {
    var P = 'tdataviz-m3-';
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var SOLO = [1200, 1180, 1150, 1130, 1120, 1100, 1080, 1060, 1050, 1040, 1030, 1020];
    var TEAM = [400, 450, 520, 600, 680, 760, 850, 940, 1030, 1120, 1200, 1290];
    var CROSS = TEAM.findIndex(function (v, k) { return v > SOLO[k]; });
    T.must(CROSS === 9 && TEAM[9] === 1120 && SOLO[9] === 1040 && TEAM[11] - TEAM[0] === 890, 'declutter-and-label');
    var x = function (k) { return 70 + k * 36; }, y = T.lin(0, 1400, 280, 40);
    var heavy = T.range(15).map(function (k) { return T.ln('', 60, y(k * 100), 470, y(k * 100), 'tdataviz-gr tdataviz-heavy'); }).join('') +
      T.range(12).map(function (k) { return T.ln('', x(k), 40, x(k), 280, 'tdataviz-gr tdataviz-heavy'); }).join('');
    var light = [0, 400, 800, 1200].map(function (v) { return T.ln('', 60, y(v), 470, y(v), 'tdataviz-gr'); }).join('');
    var ydec = T.range(8).map(function (k) { return T.txt('', 54, y(k * 200) + 4, (k * 200) + '.00', 'tdataviz-tx', 'end'); }).join('');
    var ycln = [0, 400, 800, 1200].map(function (v) { return T.txt('', 54, y(v) + 4, T.comma(v), 'tdataviz-tx', 'end'); }).join('');
    var xtil = MON.map(function (m, k) { return '<text class="tdataviz-tx" x="' + x(k) + '" y="296" text-anchor="end" transform="rotate(-40 ' + x(k) + ' 296)">2025-' + (k < 9 ? '0' : '') + (k + 1) + '</text>'; }).join('');
    var xcln = MON.map(function (m, k) { return T.txt('', x(k), 298, m, 'tdataviz-tx', 'middle'); }).join('');
    var marks = SOLO.map(function (v, k) { return T.dot('', x(k), y(v), 4.5, 'tdataviz-dot tdataviz-m-mk'); }).join('') +
      TEAM.map(function (v, k) { return T.dot('', x(k), y(v), 4.5, 'tdataviz-dot tdataviz-m-mk2'); }).join('');
    var legend = T.rect('', 478, 120, 78, 52, 'tdataviz-box', 4) +
      T.rect('', 486, 134, 14, 4, 'tdataviz-bar tdataviz-ok') + T.txt('', 506, 139, 'Solo', 'tdataviz-tx') +
      T.rect('', 486, 156, 14, 4, 'tdataviz-bar tdataviz-or') + T.txt('', 506, 161, 'Team', 'tdataviz-tx');
    var direct = T.txt(P + 'ds', x(11) + 8, y(SOLO[11]) + 16, 'Solo 1,020', 'tdataviz-tc') +
      T.txt(P + 'dt', x(11) + 8, y(TEAM[11]) - 2, 'Team 1,290', 'tdataviz-tc');
    var note = T.dot('', x(9), y(1120), 6, 'tdataviz-m-ring') +
      T.ln('', x(9) - 4, y(1120) + 8, x(9) - 40, 222, 'tdataviz-dash') +
      T.txt('', x(9) - 44, 238, 'Oct: Team 1,120 vs Solo 1,040', 'tdataviz-ts', 'end') +
      T.txt('', x(9) - 44, 254, 'first month Team leads', 'tdataviz-ts', 'end');

    var svg = T.txt(P + 'title', 0, 16, 'Monthly signups by plan', 'tdataviz-tt') +
      T.rect(P + 'frame', 2, 26, 560, 290, 'tdataviz-frame') +
      T.g(P + 'heavy', '', heavy) + T.g(P + 'light', 'hidden', light) +
      T.g(P + 'ydec', '', ydec) + T.g(P + 'ycln', 'hidden', ycln) +
      T.g(P + 'xtil', '', xtil) + T.g(P + 'xcln', 'hidden', xcln) +
      T.path(P + 'solo', T.pts(SOLO.map(function (v, k) { return [x(k), y(v)]; })), 'tdataviz-ln tdataviz-ok') +
      T.path(P + 'team', T.pts(TEAM.map(function (v, k) { return [x(k), y(v)]; })), 'tdataviz-ln tdataviz-or') +
      T.g(P + 'marks', '', marks) + T.g(P + 'legend', '', legend) + T.g(P + 'direct', 'hidden', direct) + T.g(P + 'note', 'hidden', note);

    var STEPS = ['Drop the box and heavy grid', 'Remove point markers', 'Round, readable labels', 'Label lines directly',
      'Grey the context', 'Title states the finding', 'Annotate the key moment'];
    var lis = STEPS.map(function (s, i) { return P + 'k' + i; });
    var ALL = [P + 'list', P + 'n', P + 'moral'];
    var paint = T.paint(ALL);
    var draw = function (a, k, extra) {
      paint(a, P + 'list' + (extra || ''));
      var vis = function (id, on) { if (on) a.show(P + id); else a.hide(P + id); };
      vis('frame', k < 1); vis('heavy', k < 1); vis('light', k >= 1);
      vis('marks', k < 2);
      vis('ydec', k < 3); vis('xtil', k < 3); vis('ycln', k >= 3); vis('xcln', k >= 3);
      vis('legend', k < 4); vis('direct', k >= 4);
      T.tone(a, P + 'solo', k >= 5 ? 'tdataviz-mute' : 'tdataviz-ok');
      T.tone(a, P + 'ds', k >= 5 ? 'tdataviz-mute' : 'tdataviz-ok');
      T.tone(a, P + 'team', 'tdataviz-or'); T.tone(a, P + 'dt', 'tdataviz-or');
      a.text(P + 'title', k >= 6 ? 'Team signups passed Solo in October' : 'Monthly signups by plan');
      vis('note', k >= 7);
      a.rm(lis, 'on');
      a.add(lis.slice(0, Math.min(k, 7)), 'on');
    };

    S.push({
      level: 'mid', id: 'declutter-and-label', title: 'Declutter and Label Directly', pillar: 'Clarity', file: 'declutter.py',
      tag: 'Every mark must <b>earn its place</b>. Remove what does not carry data, label lines where they end, and let the title state the finding.',
      code: [
        '# Tanuki Notes · monthly signups by plan (2025)',
        'ax.plot(months, solo, marker="o"); ax.plot(months, team, marker="o")',
        'for s in ["top", "right"]:',
        '    ax.spines[s].set_visible(False)      # no box',
        'ax.grid(axis="y", color="#E5E5E5")       # light, y only',
        'ax.plot(months, solo, marker=None)       # no markers',
        'ax.yaxis.set_major_formatter("{x:,.0f}")  # 1,200 not 1200.00',
        'ax.text(11.2, solo[-1], "Solo 1,020")    # label at the line end',
        'ax.text(11.2, team[-1], "Team 1,290")    # ...so no legend',
        'ax.lines[0].set_color("#B8B8B8")         # context in grey',
        'ax.set_title("Team signups passed Solo in October", loc="left")',
        'ax.annotate("Oct: Team 1,120 vs Solo 1,040", xy=(9, 1120),',
        '            xytext=(5, 700), arrowprops={"arrowstyle": "-"})'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(566, 316, svg), { w: 566, h: 316 }) +
        I(P + 'list', 596, 16, '<div class="hd">Clean-up</div><ol>' + STEPS.map(function (s, i) { return '<li id="' + lis[i] + '">' + s + '</li>'; }).join('') + '</ol>',
          { w: 188, cls: 'card gray tdataviz-list hidden' }) +
        T.note(P + 'n', 16, 344, 768) +
        T.moral(P + 'moral', 398, 'Less ink on decoration, more on the message'),
      steps: [
        { line: [0, 1], say: 'The tool’s default chart: a box, a dense grid, dots on every point, tilted dates, <b>1200.00</b> on the axis and a legend far from the lines.', run: function (a) {
          draw(a, 0);
        }, wait: 3800 },
        { line: [2, 3, 4], say: 'Drop the <b>box</b> and the heavy grid. Keep a few light horizontal lines to help read values.', run: function (a) { draw(a, 1); }, wait: 3200 },
        { line: [5], say: 'Remove the <b>markers</b>. Monthly data on a line does not need a dot on every month; the line already shows each point.', run: function (a) { draw(a, 2); }, wait: 3400 },
        { line: [6], say: 'Make labels <b>readable</b>: 1,200 instead of 1200.00, short month names that sit flat instead of tilted dates.', run: function (a) { draw(a, 3); }, wait: 3400 },
        { line: [7, 8], say: '<b>Label lines directly</b> at their ends. The legend goes away, and the eye stops travelling back and forth.', run: function (a) { draw(a, 4); }, wait: 3400 },
        { line: [9], say: 'Push the context series to <b>grey</b>. The story is Team, so Team keeps the colour.', run: function (a) { draw(a, 5); }, wait: 3200 },
        { line: [10], say: 'Replace the generic title with the <b>finding</b>: “Team signups passed Solo in October.” Readers now know what to look for.', run: function (a) { draw(a, 6); }, wait: 3600 },
        { line: [11, 12], say: 'Finally, <b>annotate</b> the moment that matters, right on the chart, with the numbers behind it.', run: function (a) {
          draw(a, 7, ' ' + P + 'n');
          T.say(a, P + 'n', 'green', 'Same data, same chart type. Nothing was added except words; everything removed was decoration.');
        }, wait: 3800 },
        { line: [10, 11], say: 'Decluttering is subtraction: less ink on decoration, more on the message, and labels where the eye already is.', run: function (a) {
          draw(a, 7, ' ' + P + 'moral');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'colour-with-purpose': {
      facts: [
        ['Highlight colour', 'Grey for everything, one accent for what the reader must notice'],
        ['Categorical palette', 'Distinct hues for groups with no order; keep it to about 6–8'],
        ['Sequential palette', 'One hue, light to dark, for ordered values (low → high)'],
        ['Diverging palette', 'Two hues meeting at a meaningful middle such as 0, a target or the average'],
        ['Okabe-Ito', 'A published 8-colour set chosen to stay distinguishable for common colour vision deficiencies']
      ],
      pitfalls: [
        'A different colour for every bar when the bars are already labelled: colour then carries no meaning.',
        'Rainbow scales for ordered data: the hue jumps create edges that are not in the data.',
        'Red vs green as the only difference between two series.',
        'Using a diverging palette when the data has no natural middle.'
      ],
      uses: [
        'A house style with one accent colour for “the thing we are talking about” across all reports.',
        'Heatmaps of sales density with a sequential palette; variance-to-budget maps with a diverging one.',
        'Checking a dashboard with a colour-blindness simulator before release.'
      ],
      interview: [
        { q: 'When do you use a diverging palette?', a: 'When the values have a meaningful midpoint, like zero change or a target, and both directions matter. Otherwise a sequential palette.' },
        { q: 'How do you make a chart work for colour-blind readers?', a: 'Use a colour-blind-safe palette and never rely on colour alone: add direct labels, shapes or line styles, and check with a simulator.' }
      ]
    },
    'small-multiples': {
      facts: [
        ['Small multiples', 'A grid of small charts with the same type and scale, one per group'],
        ['Shared axis', 'Every panel uses the same scale so heights compare across panels'],
        ['Free axis', 'Each panel gets its own scale: fine for shape only, and you must say so'],
        ['Context lines', 'Other series drawn faint grey behind the focus series'],
        ['matplotlib', '<code>plt.subplots(rows, cols, sharex=True, sharey=True)</code> returns a grid of axes']
      ],
      pitfalls: [
        'Different y-scales per panel without a warning: small changes look like big ones.',
        'Panels in random order: sort by a meaningful value or a natural order (A–Z, region, time).',
        'Too many tiny panels: if labels become unreadable, group or filter first.'
      ],
      uses: [
        'Sales trend per store or per region in a weekly review.',
        'One map per year to show how something spread.',
        'Comparing distributions (histograms) of the same metric across teams.'
      ],
      interview: [
        { q: 'A line chart has eight overlapping series. What would you do?', a: 'Either highlight the one or two that matter and grey the rest, or split into small multiples with a shared y-axis.' },
        { q: 'When would you let each panel have its own y-axis?', a: 'When only the shape of each series matters, not the level, and you label clearly that scales differ.' }
      ]
    },
    'declutter-and-label': {
      facts: [
        ['Data-ink', 'Ink that shows data; Tufte’s idea is to remove ink that does not (borders, heavy grids, effects)'],
        ['Direct labels', 'Series names placed at the end of each line, replacing a legend'],
        ['Action title', 'A title that states the finding (“Team passed Solo in October”), not the topic'],
        ['Annotation', 'A short note with an arrow or marker at the point that matters'],
        ['Number format', 'Thousands separators, sensible rounding, units in the title or axis label']
      ],
      pitfalls: [
        'Accepting tool defaults: legends, markers and grids that add nothing.',
        'Removing too much: axes or units the reader needs to check the numbers.',
        'Tilted or vertical axis labels; switch to horizontal bars or shorter labels instead.'
      ],
      uses: [
        'Turning an exported spreadsheet chart into a slide-ready chart in minutes.',
        'A team style function that applies the same clean defaults to every matplotlib chart.',
        'Report charts that read on a phone, where legends and tiny text fail first.'
      ],
      interview: [
        { q: 'Why prefer direct labels over a legend?', a: 'The eye does not have to travel between the legend and the line to match colours; the name is where the data is.' },
        { q: 'What makes a good chart title?', a: 'It states the one finding the reader should take away, in plain words, with the key number if possible.' }
      ]
    }
  });
})();
