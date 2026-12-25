/* Presentation Skills track: Intermediate lessons (level 'mid'): slide design, charts that make the point,
 * rehearsal and Q&A. Stage is 800 x 450 px; NOTES panel lines are found by fixed keys (N.at).
 * Every step paints its full end state; every number on stage comes from the fixed data at the top of
 * each lesson, with a check that throws if it drifts. Classes and ids start with psk (CSS: intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  /* fmt('{0} of {1}', a, b): whole sentences stay one string, so they translate as one */
  var fmt = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return g[+i + 1]; }); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  /* kit('psk1a-'): it() places an item (hidden at first) and remembers its id; paint(a, 'x y') shows exactly x and y */
  var kit = function (pre) {
    var ids = [];
    var P = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return pre + x; }); };
    return {
      it: function (id, x, y, html, o) { o = o || {}; ids.push(pre + id); o.cls = (o.cls || '') + ' hidden'; return I(pre + id, x, y, html, o); },
      P: function (s) { return P(s).join(' '); },
      paint: function (a, shown) {
        var on = P(shown);
        var off = ids.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      }
    };
  };
  var moralHtml = function (text) { return '<span>' + text + '</span>'; };
  var FIG = '<svg class="psk-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="psk-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="psk-hd" cx="32" cy="20" r="14"/></svg>';

  var S = [];

  /* ======================= 4. One Idea per Slide ======================= */
  (function () {
    var K = kit('psk2a-'), it = K.it;
    var N = notes('slide-design', [
      ['h', '# One Idea per Slide'],
      ['h1', 'A slide supports what you say; it is not your script'],
      ['', ''],
      ['at', '# Action title'],
      ['at1', '- The title is a full sentence with the takeaway'],
      ['at2', '- “Q3 results” → “Q3 sales grew 12%, led by online”'],
      ['', ''],
      ['lt', '# Less text'],
      ['lt1', '- One idea per slide; split the rest'],
      ['lt2', '- If people read, they stop listening'],
      ['lt3', '- Numbers that tell a story → a chart'],
      ['', ''],
      ['vh', '# Visual hierarchy'],
      ['vh1', '- One highlight colour, the rest grey'],
      ['vh2', '- Align to a grid; leave white space'],
      ['', ''],
      ['rd', '# Readable'],
      ['rd1', '- Text large enough for the back row'],
      ['rd2', '- Strong contrast with the background'],
      ['', ''],
      ['ts', '# Glance test'],
      ['ts1', '- Is the point clear in a few seconds?'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- A slide is a billboard, not a document']
    ]);
    /* the draft's nine bullets, tagged by topic: s = sales, c = costs, h = hiring, o = office */
    var BUL = [
      ['s', 'Sales rose from ¥50.0M in Q2 to ¥56.0M in Q3'], ['s', 'Online sales went from ¥18.0M to ¥24.0M'], ['s', 'Store sales were flat at ¥32.0M'],
      ['c', 'Marketing spend was slightly over plan'], ['c', 'Shipping costs rose after the carrier change'],
      ['h', 'Two new hires joined the online team'], ['h', 'One open role in customer support'],
      ['o', 'Office move planned for November'], ['o', 'New meeting rooms will be booked online']
    ];
    var TOPICS = BUL.map(function (b) { return b[0]; }).filter(function (t, i, all) { return all.indexOf(t) === i; });
    var ON2 = 18, ST2 = 32, ON3 = 24, ST3 = 32;
    var T2 = ON2 + ST2, T3 = ON3 + ST3;
    var GROW = Math.round((T3 / T2 - 1) * 100), ON_GROW = Math.round((ON3 / ON2 - 1) * 100);
    var COLOURS_BEFORE = 5;
    if (BUL.length !== 9 || TOPICS.length !== 4 || T2 !== 50 || T3 !== 56 || GROW !== 12 || ON_GROW !== 33 || ST3 !== ST2) throw new Error('slide-design: data drifted');
    var PX = 2.6, m = function (v) { return '¥' + v.toFixed(1) + 'M'; };
    var col = function (q, on, st) {
      return '<div class="psk2a-col"><b>' + m(on + st) + '</b>' +
        '<i class="psk2a-on" style="height:' + Math.round(on * PX) + 'px">' + fmt('Online {0}', m(on)) + '</i>' +
        '<i class="psk2a-stc" style="height:' + Math.round(st * PX) + 'px">' + fmt('Store {0}', m(st)) + '</i><span>' + q + '</span></div>';
    };
    var html =
      it('slide', 20, 26, '<div class="psk-st" id="psk2a-ti">Q3 Results</div>' +
        '<div id="psk2a-bul">' + BUL.map(function (b, i) { return '<div class="psk-bl psk2a-t' + b[0] + '" id="psk2a-b' + i + '">' + b[1] + '</div>'; }).join('') + '</div>' +
        '<div class="psk2a-chart psk2a-off" id="psk2a-ch">' + col('Q2', ON2, ST2) + col('Q3', ON3, ST3) +
        '<div class="psk2a-note">' + fmt('Online <b>+{0}%</b>, stores flat', ON_GROW) + '</div></div>' +
        '<div class="psk2a-gd psk2a-off" id="psk2a-gd"><i style="left:11px"></i><i style="left:236px"></i><i style="left:461px"></i><u style="top:44px"></u></div>',
        { w: 480, h: 270, cls: 'psk-slide psk2a-busy' }) +
      it('math', 20, 306, fmt('Check: {0} → {1} = <b>+{2}%</b>', m(T2), m(T3), GROW), { w: 230, cls: 'psk-box green' }) +
      it('met', 520, 26, '<div class="hd">Draft → new slide</div>' +
        '<div class="psk-row"><span>Topics</span><b id="psk2a-m0">' + TOPICS.length + '</b></div>' +
        '<div class="psk-row"><span>Bullets</span><b id="psk2a-m1">' + BUL.length + '</b></div>' +
        '<div class="psk-row"><span>Colours</span><b id="psk2a-m2">' + COLOURS_BEFORE + '</b></div>' +
        '<div class="psk-row"><span>Point clear at a glance</span><b id="psk2a-m3">✗</b></div>', { w: 260, cls: 'card gray' }) +
      it('th0', 520, 186, '<div class="psk-st">Costs</div><div class="psk-cap">Next slide</div>', { w: 125, h: 74, cls: 'psk-slide' }) +
      it('th1', 655, 186, '<div class="psk-st">Hiring</div><div class="psk-cap">Team update</div>', { w: 125, h: 74, cls: 'psk-slide' }) +
      it('th2', 520, 270, '<div class="psk-st">Office move</div><div class="psk-cap">Email instead</div>', { w: 125, h: 74, cls: 'psk-slide' }) +
      it('read', 270, 306, '<b>Back-row check:</b> large text, dark on light', { w: 230, cls: 'psk-box blue' }) +
      it('gl', 655, 270, '<b>Glance test</b><div class="psk-cap">Shown for 3 s, a colleague says: “online drove the growth”.</div>', { w: 125, cls: 'psk-box green' }) +
      I('psk2a-moral', 0, 398, moralHtml('A slide is a billboard, not a document'), { w: 800, cls: 'moral hidden' });
    var notTopic = function (t) { return BUL.map(function (b, i) { return b[0] !== t ? 'psk2a-b' + i : null; }).filter(Boolean).join(' '); };
    /* slide states: 0 draft, 1 action title, 2 split, 3 chart, 4 highlight, 5 grid */
    var slide = function (a, s) {
      a.text('psk2a-ti', s >= 1 ? fmt('Q3 sales grew {0}%, led by online', GROW) : 'Q3 Results');
      if (s >= 1) a.rm('psk2a-slide', 'psk2a-busy'); else a.add('psk2a-slide', 'psk2a-busy');
      a.rm(notTopic('s'), 'psk2a-off'); if (s >= 2) a.add(notTopic('s'), 'psk2a-off');
      if (s >= 3) { a.add('psk2a-bul', 'psk2a-off'); a.rm('psk2a-ch', 'psk2a-off'); } else { a.rm('psk2a-bul', 'psk2a-off'); a.add('psk2a-ch', 'psk2a-off'); }
      if (s >= 4) a.add('psk2a-ch', 'psk2a-hl'); else a.rm('psk2a-ch', 'psk2a-hl');
      if (s >= 5) a.rm('psk2a-gd', 'psk2a-off'); else a.add('psk2a-gd', 'psk2a-off');
      a.text('psk2a-m0', s >= 2 ? '1' : String(TOPICS.length));
      a.text('psk2a-m1', s >= 3 ? '0' : s >= 2 ? String(BUL.length - notTopic('s').split(' ').length) : String(BUL.length));
      a.text('psk2a-m2', s >= 4 ? '1 + grey' : String(COLOURS_BEFORE));
      a.text('psk2a-m3', s >= 6 ? '✓' : '✗');
      a.rm('psk2a-met', TONES); a.add('psk2a-met', s >= 6 ? 'green' : 'gray');
      a.rm('psk2a-slide', 'green'); if (s >= 6) a.add('psk2a-slide', 'green');
    };
    var TH = 'th0 th1 th2';
    S.push({
      level: 'mid', id: 'slide-design', title: 'One Idea per Slide', pillar: 'Slides', file: 'slide-design.md',
      tag: 'An <b>action title</b>, one idea, a chart instead of a paragraph and one highlight colour: a slide people get at a glance.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('A typical first draft: a title that says nothing, <b>{0} bullets</b> and {1} colours. The room reads instead of listening.', BUL.length, COLOURS_BEFORE), run: function (a) {
          K.paint(a, 'slide met'); slide(a, 0);
        }, wait: 3800 },
        { line: N.at('at', 'at1', 'at2'), say: 'First, an <b>action title</b>: a full sentence with the takeaway. Someone who reads only the title still gets the point.', run: function (a) {
          K.paint(a, 'slide met'); slide(a, 1); a.flash('psk2a-ti');
        }, wait: 3600 },
        { line: N.at('at2'), say: fmt('Check the claim before it goes on a slide: {0} to {1} is <b>+{2}%</b>.', m(T2), m(T3), GROW), run: function (a) {
          K.paint(a, 'slide met math'); slide(a, 1);
        }, wait: 3400 },
        { line: N.at('lt', 'lt1'), say: 'One idea per slide. Costs get their own slide; hiring and the office move go to the team update and an email.', run: function (a) {
          K.paint(a, 'slide met math ' + TH); slide(a, 2);
        }, wait: 3800 },
        { line: N.at('lt2', 'lt3'), say: 'The three sales bullets are a story told in numbers, so show them as a <b>chart</b>, not as sentences to read.', run: function (a) {
          K.paint(a, 'slide met math ' + TH); slide(a, 3);
        }, wait: 3600 },
        { line: N.at('vh', 'vh1'), say: fmt('One <b>highlight colour</b> on the online part, the rest grey. The eye goes straight to +{0}%.', ON_GROW), run: function (a) {
          K.paint(a, 'slide met math ' + TH); slide(a, 4);
        }, wait: 3600 },
        { line: N.at('vh2'), say: 'Everything sits on a simple <b>grid</b> with white space around it, so the reading order is obvious.', run: function (a) {
          K.paint(a, 'slide met math ' + TH); slide(a, 5);
        }, wait: 3400 },
        { line: N.at('rd', 'rd1', 'rd2'), say: 'Check it from the <b>back row</b>: large text and strong contrast. If you have to squint on your laptop, they can’t read it on the wall.', run: function (a) {
          K.paint(a, 'slide met math read ' + TH); slide(a, 5); a.flash('psk2a-read');
        }, wait: 3600 },
        { line: N.at('ts', 'ts1'), say: 'The <b>glance test</b>: show the slide for three seconds and ask what it says. Now a colleague answers right away.', run: function (a) {
          K.paint(a, 'slide met math read gl ' + TH); slide(a, 6); a.flash('psk2a-gl');
        }, wait: 3600 },
        { line: N.at('tk', 'tk1'), say: 'You give the detail with your voice; the slide only has to carry one idea. <b>A slide is a billboard, not a document.</b>', run: function (a) {
          K.paint(a, 'slide met math read gl moral ' + TH); slide(a, 6);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 5. Charts That Make the Point ======================= */
  (function () {
    var K = kit('psk2b-'), it = K.it;
    var N = notes('data-charts', [
      ['h', '# Charts That Make the Point'],
      ['h1', 'Every chart answers one question'],
      ['', ''],
      ['pk', '# Pick the chart for the job'],
      ['pk1', '- Compare items → bar chart, sorted'],
      ['pk2', '- Change over time → line chart'],
      ['pk3', '- Part of a whole → one stacked bar, or a pie with 2–3 slices'],
      ['', ''],
      ['cl', '# Remove clutter'],
      ['cl1', '- No 3D, no heavy grid, no legend hunt'],
      ['cl2', '- Label the bars directly'],
      ['', ''],
      ['hl', '# Highlight the point'],
      ['hl1', '- One colour for the story, grey for the rest'],
      ['hl2', '- The title states the finding'],
      ['', ''],
      ['ck', '# Keep it honest'],
      ['ck1', '- Bar axes start at zero'],
      ['ck2', '- Show the unit and the source'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Choose, declutter, highlight, then say it in the title']
    ]);
    /* Hikari Home support tickets last month, by channel */
    var CH = [['Phone', 420], ['Email', 260], ['Chat', 610], ['Web form', 150], ['App', 360]];
    var TOTAL = CH.reduce(function (s, c) { return s + c[1]; }, 0);
    var CHAT = 2, PHONE = 0;
    var SHARE = Math.round(CH[CHAT][1] / TOTAL * 100);
    var TREND = [18, 21, 24, 27, 31, SHARE];
    var BASE = 400;
    var R0 = CH[CHAT][1] / CH[PHONE][1], RB = (CH[CHAT][1] - BASE) / (CH[PHONE][1] - BASE);
    var SORTED = CH.map(function (c, i) { return i; }).sort(function (x, y) { return CH[y][1] - CH[x][1]; });
    if (TOTAL !== 1800 || SHARE !== 34 || R0.toFixed(1) !== '1.5' || RB.toFixed(1) !== '10.5' || SORTED[0] !== CHAT || TREND.length !== 6) throw new Error('data-charts: data drifted');
    var COLS = ['blue', 'amber', 'green', 'purple', 'red'];
    var MAXV = 640, BW = 210, ROW = 30, BY0 = 62;
    /* pie: conic-gradient from the data */
    var acc = 0;
    var stops = CH.map(function (c, i) { var a0 = acc; acc += c[1] / TOTAL * 360; return 'var(--' + COLS[i] + ') ' + a0.toFixed(1) + 'deg ' + acc.toFixed(1) + 'deg'; }).join(', ');
    var html =
      it('pie', 20, 26, '<div class="hd">Tickets by channel</div><div class="psk2b-pie" style="background:conic-gradient(' + stops + ')"></div>' +
        '<div class="psk2b-leg">' + CH.map(function (c, i) { return '<div><i class="' + COLS[i] + '"></i>' + c[0] + '</div>'; }).join('') + '</div>', { w: 360, h: 220, cls: 'card gray' }) +
      it('bars', 400, 26, '<div class="hd" id="psk2b-bt">Tickets by channel</div>', { w: 380, h: 200, cls: 'card gray psk2b-grid' });
    CH.forEach(function (c, i) {
      html += it('r' + i, 412, BY0 + i * ROW, '<span class="psk2b-nm">' + c[0] + '</span><i class="psk2b-bar ' + COLS[i] + '" id="psk2b-k' + i + '" style="width:' + Math.round(c[1] / MAXV * BW) + 'px"></i><b class="psk2b-v">' + c[1] + '</b>', { w: 356, cls: 'psk2b-row' });
    });
    var LX = function (k) { return 20 + k * 52; }, LY = function (v) { return 92 - (v - 15) * 3.4; };
    html +=
      it('trend', 20, 258, '<div class="hd">Chat share of tickets, last 6 months</div>' +
        '<svg class="psk2b-line" viewBox="0 0 320 100" aria-hidden="true"><path id="psk2b-lp" pathLength="1" d="M' + TREND.map(function (v, k) { return LX(k) + ' ' + LY(v).toFixed(1); }).join(' L') + '"/>' +
        TREND.map(function (v, k) { return '<circle cx="' + LX(k) + '" cy="' + LY(v).toFixed(1) + '" r="3.5"/><text x="' + LX(k) + '" y="' + (LY(v) - 8).toFixed(1) + '">' + v + '%</text>'; }).join('') + '</svg>',
        { w: 360, cls: 'card green' }) +
      it('axis', 400, 258, '<div class="hd">Chat vs phone: same data, two axes</div>' +
        '<div class="psk2b-ax"><span id="psk2b-al">' + fmt('Axis from {0}', BASE) + '</span>' +
        '<div class="psk2b-ab"><i class="red" id="psk2b-a0"></i><em>' + fmt('Chat {0}', CH[CHAT][1]) + '</em></div>' +
        '<div class="psk2b-ab"><i class="gray" id="psk2b-a1"></i><em>' + fmt('Phone {0}', CH[PHONE][1]) + '</em></div>' +
        '<b id="psk2b-ar">' + fmt('looks {0}×', RB.toFixed(1)) + '</b></div>', { w: 380, cls: 'card red' }) +
      it('src', 400, 232, 'Unit: tickets · Source: helpdesk export, last month', { w: 380, cls: 'psk-cap psk2b-src' }) +
      I('psk2b-moral', 0, 398, moralHtml('Choose the chart, cut the clutter, highlight the point'), { w: 800, cls: 'moral hidden' });
    var ROWS = CH.map(function (c, i) { return 'r' + i; }).join(' ');
    /* bar states: 0 unsorted colour, 1 sorted, 2 decluttered, 3 highlighted + finding title */
    var bars = function (a, s) {
      CH.forEach(function (c, i) {
        var pos = s >= 1 ? SORTED.indexOf(i) : i;
        a.move('psk2b-r' + i, 412, BY0 + pos * ROW);
        a.rm('psk2b-k' + i, TONES); a.add('psk2b-k' + i, s >= 3 ? (i === CHAT ? 'green' : 'gray') : COLS[i]);
      });
      if (s >= 2) a.rm('psk2b-bars', 'psk2b-grid'); else a.add('psk2b-bars', 'psk2b-grid');
      if (s >= 2) a.add(K.P(ROWS), 'psk2b-lab'); else a.rm(K.P(ROWS), 'psk2b-lab');
      a.text('psk2b-bt', s >= 3 ? fmt('Chat is now the top channel: {0}%', SHARE) : 'Tickets by channel');
      a.rm('psk2b-bars', TONES); a.add('psk2b-bars', s >= 3 ? 'green' : 'gray');
    };
    var axis = function (a, honest) {
      var w0 = honest ? CH[CHAT][1] / MAXV : (CH[CHAT][1] - BASE) / (MAXV - BASE);
      var w1 = honest ? CH[PHONE][1] / MAXV : (CH[PHONE][1] - BASE) / (MAXV - BASE);
      a.css('psk2b-a0', 'width', Math.round(w0 * 200) + 'px'); a.css('psk2b-a1', 'width', Math.max(2, Math.round(w1 * 200)) + 'px');
      a.text('psk2b-al', honest ? 'Axis from 0' : fmt('Axis from {0}', BASE));
      a.text('psk2b-ar', honest ? fmt('really {0}×', R0.toFixed(1)) : fmt('looks {0}×', RB.toFixed(1)));
      a.rm('psk2b-axis psk2b-a0', TONES); a.add('psk2b-axis psk2b-a0', honest ? 'green' : 'red');
    };
    var drawLine = function (a) { a.add('psk2b-trend', 'psk2b-drawn'); };
    S.push({
      level: 'mid', id: 'data-charts', title: 'Charts That Make the Point', pillar: 'Data', file: 'data-charts.md',
      tag: 'Pick the chart for the question, <b>cut the clutter</b>, highlight one thing and keep the axis honest.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Hikari Home’s support team shows last month’s {0} tickets as a pie. Which is bigger, phone or app? It is hard to tell.', TOTAL.toLocaleString('en-US')), run: function (a) {
          K.paint(a, 'pie');
        }, wait: 3800 },
        { line: N.at('pk', 'pk1'), say: 'To <b>compare</b> items, use bars. Lengths on a shared baseline are much easier to judge than angles.', run: function (a) {
          K.paint(a, 'pie bars ' + ROWS); bars(a, 0);
        }, wait: 3600 },
        { line: N.at('pk1'), say: 'Sort the bars, biggest first. The ranking now reads from top to bottom without any effort.', run: function (a) {
          K.paint(a, 'pie bars ' + ROWS); bars(a, 1);
        }, wait: 3400 },
        { line: N.at('cl', 'cl1', 'cl2'), say: 'Cut the clutter: no grid lines, and the number sits <b>on the bar</b>. The pie and its legend can go.', run: function (a) {
          K.paint(a, 'bars ' + ROWS); bars(a, 2);
        }, wait: 3600 },
        { line: N.at('hl', 'hl1', 'hl2'), say: fmt('One colour tells the story: chat, <b>{0}%</b> of all tickets. The title now states the finding.', SHARE), run: function (a) {
          K.paint(a, 'bars ' + ROWS); bars(a, 3); a.flash('psk2b-r' + CHAT);
        }, wait: 3800 },
        { line: N.at('pk2'), say: fmt('For <b>change over time</b>, use a line: chat’s share rose every month, from {0}% to {1}%.', TREND[0], SHARE), run: function (a) {
          K.paint(a, 'bars trend ' + ROWS); bars(a, 3); drawLine(a);
        }, wait: 3800 },
        { line: N.at('ck', 'ck1'), say: fmt('Now watch the axis. If the bars start at {0}, chat looks <b>{1}×</b> bigger than phone.', BASE, RB.toFixed(1)), run: function (a) {
          K.paint(a, 'bars trend axis ' + ROWS); bars(a, 3); drawLine(a); axis(a, false);
        }, wait: 3800 },
        { line: N.at('ck1'), say: fmt('Bars must start at <b>zero</b>. The honest picture: chat is about {0}× phone. Still the leader, but not by ten times.', R0.toFixed(1)), run: function (a) {
          K.paint(a, 'bars trend axis ' + ROWS); bars(a, 3); drawLine(a); axis(a, true);
        }, wait: 3800 },
        { line: N.at('ck2'), say: 'Add the <b>unit</b> and the <b>source</b>. The first question in many meetings is “where is this number from?”.', run: function (a) {
          K.paint(a, 'bars trend axis src ' + ROWS); bars(a, 3); drawLine(a); axis(a, true); a.flash('psk2b-src');
        }, wait: 3400 },
        { line: N.at('tk', 'tk1'), say: 'One chart, one question, one answer in the title. <b>Choose the chart, cut the clutter, highlight the point.</b>', run: function (a) {
          K.paint(a, 'bars trend axis src moral ' + ROWS); bars(a, 3); drawLine(a); axis(a, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 6. Rehearsal and Q&A ======================= */
  (function () {
    var K = kit('psk2c-'), it = K.it;
    var N = notes('rehearsal-qa', [
      ['h', '# Rehearsal and Q&A'],
      ['h1', 'Practise out loud; prepare for questions'],
      ['', ''],
      ['rh', '# Rehearse out loud'],
      ['rh1', '- Standing, with a timer, several times'],
      ['rh2', '- Record one run; watch pace and stumbles'],
      ['rh3', '- Know the first and last 30 seconds by heart'],
      ['', ''],
      ['fx', '# Fix after each run'],
      ['fx1', '- Too long? Cut a point, not your pace'],
      ['fx2', '- Stumbled on a slide? Rewrite it'],
      ['', ''],
      ['pq', '# Prepare for questions'],
      ['pq1', '- List the hardest questions; draft answers'],
      ['pq2', '- Keep backup slides in the appendix'],
      ['', ''],
      ['an', '# Answer a question'],
      ['an1', '- Listen to the end, then pause'],
      ['an2', '- Restate it briefly for the room'],
      ['an3', '- Answer in one or two sentences, then check'],
      ['an4', '- Don’t know? Say so, and promise a follow-up'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- The talk is built in rehearsal, not on the slides']
    ]);
    var SLOT = 600, SCALE = 800;
    var RUNS = [760, 665, 620, 580];
    var SAVED = [RUNS[0] - RUNS[1], RUNS[1] - RUNS[2], RUNS[2] - RUNS[3]];
    if (SAVED[0] !== 95 || SAVED[1] !== 45 || SAVED[2] !== 40 || SLOT - RUNS[3] !== 20 || RUNS[2] <= SLOT || RUNS[3] > SLOT) throw new Error('rehearsal-qa: data drifted');
    var mmss = function (s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
    var pct = function (s) { return Math.round(s / SCALE * 1000) / 10 + '%'; };
    var html =
      it('runs', 20, 26, '<div class="hd">' + fmt('Out-loud runs vs the {0} slot', mmss(SLOT)) + '</div>' +
        RUNS.map(function (s, k) {
          return '<div class="psk2c-run psk2c-off" id="psk2c-u' + k + '"><span>' + fmt('Run {0}', k + 1) + '</span>' +
            '<div class="psk-meter" style="--at:' + pct(SLOT) + '"><i class="' + (s > SLOT ? 'red' : 'green') + '" style="--w:' + pct(s) + '"></i><em></em></div><b>' + mmss(s) + '</b></div>';
        }).join(''), { w: 440, h: 186, cls: 'card gray' }) +
      it('fix', 480, 26, '<div class="hd">Fix log</div>' +
        '<div class="psk-row psk2c-off" id="psk2c-f0"><span>' + fmt('After run {0}', 1) + '</span><b>' + fmt('Cut the weakest point (−{0} s)', SAVED[0]) + '</b></div>' +
        '<div class="psk-row psk2c-off" id="psk2c-f1"><span>' + fmt('After run {0}', 2) + '</span><b>' + fmt('Watched the recording; rewrote slide 6 (−{0} s)', SAVED[1]) + '</b></div>' +
        '<div class="psk-row psk2c-off" id="psk2c-f2"><span>' + fmt('After run {0}', 3) + '</span><b>' + fmt('Opening learned by heart (−{0} s)', SAVED[2]) + '</b></div>' +
        '<div class="psk-row psk2c-off" id="psk2c-pr"><span>Prepared</span><b>10 hard questions · 4 backup slides</b></div>', { w: 300, cls: 'card blue' }) +
      ['Listen', 'Restate', 'Answer', 'Check'].map(function (t, k) {
        return it('st' + k, 20 + k * 192, 236, '<div class="hd">' + (k + 1) + '. ' + t + '</div><div class="psk2c-b" id="psk2c-b' + k + '"></div>', { w: 182, h: 140, cls: 'card gray' });
      }).join('') +
      I('psk2c-moral', 0, 398, moralHtml('The talk is built in rehearsal, not on the slides'), { w: 800, cls: 'moral hidden' });
    var Q = [
      '“What if picking gets slower in the first week?”',
      'So the worry is a <b>slow first week</b>?',
      'We start on the quietest line and keep paper route sheets as a fallback.',
      'Does that answer it?'
    ];
    var DK = ['“Will it handle volumes in 2030?”', '', 'I don’t know yet. I’ll send the vendor’s load test by Friday.', ''];
    var prep = function (a, on) { if (on) a.rm('psk2c-pr', 'psk2c-off'); else a.add('psk2c-pr', 'psk2c-off'); };
    var runs = function (a, n) {
      for (var k = 0; k < RUNS.length; k++) { if (k < n) a.rm('psk2c-u' + k, 'psk2c-off'); else a.add('psk2c-u' + k, 'psk2c-off'); }
      for (var j = 0; j < 3; j++) { if (j < n - 1) a.rm('psk2c-f' + j, 'psk2c-off'); else a.add('psk2c-f' + j, 'psk2c-off'); }
    };
    var STG = 'st0 st1 st2 st3';
    /* Q&A cards: k = current stage (-1 = none); body texts fill in up to k */
    var stage = function (a, k, texts, last) {
      for (var j = 0; j < 4; j++) {
        a.rm('psk2c-st' + j, TONES); a.add('psk2c-st' + j, j === k ? (last || 'amber') : j < k ? 'green' : 'gray');
        a.text('psk2c-b' + j, texts && texts[j] && j <= k ? texts[j] : '');
      }
    };
    S.push({
      level: 'mid', id: 'rehearsal-qa', title: 'Rehearsal and Q&A', pillar: 'Practice', file: 'rehearsal-qa.md',
      tag: 'Rehearse out loud with a timer, <b>fix after each run</b>, and answer questions with listen, restate, answer, check.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'rh', 'rh1'), say: fmt('Kenta’s first run, out loud, standing, with a timer: <b>{0}</b> for a {1} slot. Silent reading never shows this.', mmss(RUNS[0]), mmss(SLOT)), run: function (a) {
          K.paint(a, 'runs fix'); runs(a, 1); prep(a, false);
        }, wait: 3800 },
        { line: N.at('fx', 'fx1'), say: fmt('He cuts the weakest point instead of speaking faster: {0} s saved. Run 2: <b>{1}</b>.', SAVED[0], mmss(RUNS[1])), run: function (a) {
          K.paint(a, 'runs fix'); runs(a, 2); a.flash('psk2c-f0');
        }, wait: 3800 },
        { line: N.at('rh2', 'fx2'), say: fmt('He records run 2 and sees he stumbles twice on slide 6. A rewrite saves {0} s. Run 3: <b>{1}</b>.', SAVED[1], mmss(RUNS[2])), run: function (a) {
          K.paint(a, 'runs fix'); runs(a, 3); a.flash('psk2c-f1');
        }, wait: 3800 },
        { line: N.at('rh3'), say: fmt('With the opening learned by heart, he starts calmly. Run 4: <b>{0}</b>, with {1} s to spare.', mmss(RUNS[3]), SLOT - RUNS[3]), run: function (a) {
          K.paint(a, 'runs fix'); runs(a, 4); a.flash('psk2c-u3');
        }, wait: 3600 },
        { line: N.at('pq', 'pq1', 'pq2'), say: 'Then he lists the <b>hardest questions</b> the leads could ask, drafts answers, and keeps backup slides ready.', run: function (a) {
          K.paint(a, 'runs fix'); runs(a, 4); prep(a, true); a.flash('psk2c-pr');
        }, wait: 3600 },
        { line: N.at('an', 'an1'), say: 'In the meeting, a lead asks a question. Step one: <b>listen</b> to the very end, then pause before you reply.', run: function (a) {
          K.paint(a, 'runs fix ' + STG); runs(a, 4); prep(a, true); stage(a, 0, Q);
        }, wait: 3600 },
        { line: N.at('an2'), say: '<b>Restate</b> it in a few words. The whole room hears it, and you check that you understood the real worry.', run: function (a) {
          K.paint(a, 'runs fix ' + STG); runs(a, 4); prep(a, true); stage(a, 1, Q);
        }, wait: 3600 },
        { line: N.at('an3'), say: '<b>Answer</b> in one or two sentences, then <b>check</b>: “Does that answer it?” Short answers leave room for more questions.', run: function (a) {
          K.paint(a, 'runs fix ' + STG); runs(a, 4); prep(a, true); stage(a, 2, Q); a.later(1600, function () { stage(a, 3, Q, 'green'); });
        }, wait: 4000 },
        { line: N.at('an4'), say: 'A question he can’t answer? He says so and promises a <b>follow-up</b> with a date. Guessing would cost more trust than “I don’t know”.', run: function (a) {
          K.paint(a, 'runs fix ' + STG); runs(a, 4); prep(a, true);
          stage(a, 0, DK, 'red'); a.later(1400, function () { stage(a, 2, DK, 'green'); });
        }, wait: 4200 },
        { line: N.at('tk', 'tk1'), say: 'Four timed runs and a list of hard questions. <b>The talk is built in rehearsal, not on the slides.</b>', run: function (a) {
          K.paint(a, 'runs fix moral'); runs(a, 4); prep(a, true);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'slide-design': {
      facts: [
        ['Action title', 'A slide title written as a full-sentence takeaway, not a topic label'],
        ['One idea per slide', 'Each slide makes one point; more points mean more slides, not more bullets'],
        ['Visual hierarchy', 'Size, position and colour tell the eye what to read first'],
        ['Highlight colour', 'One accent colour for the point; everything else neutral grey'],
        ['Glance test', 'Show a slide for a few seconds; if the point is not clear, simplify']
      ],
      pitfalls: [
        'Using the slide as your script and reading it aloud.',
        'Topic titles such as “Q3 Results” that say nothing.',
        'Many colours with no meaning: the eye does not know where to go.',
        'Small fonts to fit more in: split the slide instead.',
        'Sending a talk deck as a report: a reading document needs more text than a talk slide.'
      ],
      uses: [
        'Monthly business reviews and project updates.',
        'Sales decks where each slide must survive a quick glance.',
        'Turning a dense report into a talk.'
      ],
      interview: [
        { q: 'Your manager says the deck has too much text. What do you change first?', a: 'I rewrite each title as the takeaway sentence, cut each slide to one idea, move the extra points to other slides or the appendix, and replace number-heavy bullets with a simple chart.' },
        { q: 'When is a text-heavy slide acceptable?', a: 'When the deck is meant to be read, not presented, such as a pre-read or a leave-behind. For a live talk, the speaker carries the detail.' }
      ]
    },
    'data-charts': {
      facts: [
        ['Bar chart', 'Compare amounts across categories; sort it and start the axis at zero'],
        ['Line chart', 'Show change over time; time runs left to right'],
        ['Pie chart', 'Part of a whole; readable only with a few slices of clearly different size'],
        ['Data-ink', 'Remove ink that carries no data: heavy grids, 3D, shadows, extra legends'],
        ['Truncated axis', 'A bar axis that does not start at zero exaggerates differences']
      ],
      pitfalls: [
        'A pie with many slices of similar size.',
        'A legend the audience must match by colour instead of direct labels.',
        'Bars starting at a non-zero value, which inflates small gaps.',
        'A chart with no unit or source.',
        'Several messages in one chart.'
      ],
      uses: [
        'KPI reviews: one highlighted line or bar per slide.',
        'Budget requests: a sorted bar of costs with the largest item highlighted.',
        'Status reports: a line of progress against the plan.'
      ],
      interview: [
        { q: 'A stakeholder wants a 3D pie with ten slices. How do you respond?', a: 'I ask what question the chart should answer. Usually it is a comparison, so I suggest a sorted bar chart with direct labels and the key item highlighted, and keep the full table in the appendix.' },
        { q: 'Why must bar charts start at zero?', a: 'People judge bars by their length. Cutting the axis makes a small difference look large, which misleads even when the numbers are correct.' }
      ]
    },
    'rehearsal-qa': {
      facts: [
        ['Out-loud rehearsal', 'Speaking the talk at full pace, standing, with a timer'],
        ['Recording', 'A phone video of one run shows pace, fillers and stumbles'],
        ['Hard-question list', 'The questions you least want to hear, each with a short drafted answer'],
        ['Restate', 'Repeating the question briefly so the whole room hears it and you confirm it'],
        ['Follow-up promise', '“I don’t know yet; I’ll send it by Friday” keeps trust better than a guess']
      ],
      pitfalls: [
        'Rehearsing silently in your head: it is always faster than speaking.',
        'Fixing a long talk by speaking faster.',
        'Answering a question before it is finished.',
        'Long answers that turn Q&A into a second talk.',
        'Promising a follow-up and never sending it.'
      ],
      uses: [
        'Preparing a client pitch or a conference talk.',
        'Panel interviews and design reviews with many questions.',
        'Steering committees where one hard question can decide the outcome.'
      ],
      interview: [
        { q: 'Someone asks a hostile question in your talk. How do you handle it?', a: 'I stay calm, listen to the end, restate the core concern in neutral words, answer briefly with facts, and offer to go deeper after the meeting if needed.' },
        { q: 'How do you prepare for Q&A?', a: 'I list the hardest questions with a colleague, draft one- or two-sentence answers, prepare backup slides for the likely ones, and practise saying “I don’t know, I’ll follow up by…”.' }
      ]
    }
  });
})();
