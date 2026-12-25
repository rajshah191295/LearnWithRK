/* Interview Prep track: Intermediate (level 'mid'): problem patterns, a system design frame, a story bank.
 * Stage is 800 x 450 px. NOTES panel lines have fixed keys; steps find them with `at(...)`.
 * Every number on stage comes from the fixed data at the top of each lesson, checked with a throw.
 * People, companies and figures are fictional examples. CSS: intermediate.css + core.css (ipp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var f = function (s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  var notes = function (rows, name) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var li = function (id, html, cls) { return '<div class="ipp-li ' + (cls || '') + '" id="' + id + '">' + html + '</div>'; };
  var big = function (n) { return n.toLocaleString('en-US'); };
  var range = function (p, n) { var o = []; for (var i = 0; i < n; i++) o.push(p + i); return o.join(' '); };

  var S = [];

  /* ======================= 4. Problem Patterns ======================= */
  var L4 = notes([
    ['h', '# Problem Patterns'],
    ['why', 'Most problems are a known pattern in disguise'],
    ['', ''],
    ['h2', '# Clue → pattern'],
    ['c0', '- "seen before?", "count" → hash map or set'],
    ['c1', '- "fewest steps", grid, network → BFS'],
    ['c2', '- sorted input, pairs → two pointers'],
    ['c3', '- "top k", "k smallest" → heap'],
    ['c4', '- longest / shortest run → sliding window'],
    ['', ''],
    ['h3', '# Check the size first'],
    ['z0', '- Ask how big n can be'],
    ['z1', '- Rough rule: about 10^8 simple steps per second'],
    ['z2', '- n = 100,000: O(n²) is too slow, O(n log n) is fine'],
    ['', ''],
    ['h4', '# Say it out loud'],
    ['s0', '- Name the pattern and why it fits'],
    ['s1', '- Then give time and memory cost']
  ], 'problem-patterns');
  var PRICE = 5000, TOPK = 10;
  var BK = [
    ['Hash map / set', 'seen before? count? fast lookup', 'green'],
    ['Two pointers', 'sorted input, pairs, both ends', 'blue'],
    ['Sliding window', 'longest or shortest run', 'purple'],
    ['Heap', 'top k, smallest k, next in order', 'amber'],
    ['BFS on a graph', 'fewest steps, levels, grids', 'red']
  ];
  /* clue text, bucket index */
  var CL = [
    ['Has any order ID appeared twice?', 0],
    ['Fewest train changes between two stations', 4],
    [f('Sorted prices: find two that add up to ¥{p}', { p: big(PRICE) }), 1],
    [f('The {k} most active users out of millions', { k: TOPK }), 3],
    ['Longest run of days under budget', 2]
  ];
  var N = 100000, OPS = 1e8;
  var COST = [['O(n)', N], ['O(n log n)', Math.round(N * Math.log2(N))], ['O(n²)', N * N]];
  var SECS = COST.map(function (c) { return c[1] / OPS; });
  if (COST[1][1] !== 1660964 || SECS[2] !== 100 || SECS[0] !== 0.001 || CL.map(function (c) { return c[1]; }).sort().join() !== '0,1,2,3,4') throw new Error('problem-patterns: data drifted');
  var secTxt = ['0.001 s', '≈ 0.02 s', f('≈ {s} s', { s: SECS[2] })];
  if (Math.abs(SECS[1] - 0.02) > 0.005) throw new Error('problem-patterns: n log n time');
  var ROW = 64, Y0 = 18;
  var l4Html = function () {
    var h = '', w = '';
    BK.forEach(function (b, i) {
      h += I('ipp-l4-b' + i, 380, Y0 + i * ROW, '<div class="hd">' + b[0] + '</div><div class="ipp-sm">' + b[1] + '</div>', { w: 400, cls: 'card gray ipp-bk hidden' });
    });
    CL.forEach(function (c, i) {
      h += I('ipp-l4-c' + i, 20, Y0 + i * ROW + 8, '<div class="ipp-clue">' + c[0] + '</div>', { w: 310, cls: 'card gray hidden' });
      w += wire('ipp-l4-w' + i, 'M334 ' + (Y0 + i * ROW + 30) + ' C 356 ' + (Y0 + i * ROW + 30) + ' 356 ' + (Y0 + c[1] * ROW + 30) + ' 378 ' + (Y0 + c[1] * ROW + 30));
    });
    var bars = COST.map(function (c, i) {
      return '<div class="ipp-bar" style="--lw:96px"><span>' + c[0] + '</span><div class="ipp-trk"><i class="ipp-fill ' + ['green', 'blue', 'red'][i] + '" id="ipp-l4-f' + i + '"></i></div><b>' + secTxt[i] + '</b></div>' +
        '<div class="ipp-sm" style="margin:2px 0 0 104px">' + f('{n} steps', { n: big(c[1]) }) + '</div>';
    }).join('');
    h += I('ipp-l4-size', 20, Y0, '<div class="hd">' + f('n = {n} items', { n: big(N) }) + '</div>' + bars +
      '<div class="ipp-sm" style="margin-top:10px">' + f('bar length: log scale · time at about 10^{e} steps/s', { e: Math.log10(OPS) }) + '</div>', { w: 340, cls: 'card gray hidden' });
    h += I('ipp-l4-say', 20, 236, '“Prices are sorted, so two pointers: O(n) time, O(1) memory.”', { w: 340, cls: 'card green ipp-t hidden' });
    return svg(w) + h + moral('ipp-l4-moral', 'Read the clues, name the pattern, check the size');
  };
  var l4Clue = function (a, k) {
    for (var i = 0; i < CL.length; i++) {
      var b = 'ipp-l4-b' + CL[i][1];
      if (i <= k) { a.show('ipp-l4-c' + i); a.draw('ipp-l4-w' + i); tone(a, b, BK[CL[i][1]][2]); tone(a, 'ipp-l4-c' + i, i === k ? BK[CL[i][1]][2] : 'gray'); }
      if (i === k) { a.add(b, 'ipp-now'); a.flash(b); } else a.rm(b, 'ipp-now');
    }
  };
  var clueStep = function (k, keys, say) {
    return { line: L4.at.apply(null, keys), say: say, run: function (a) { l4Clue(a, k); }, wait: 3200 };
  };
  S.push({
    level: 'mid', id: 'problem-patterns', title: 'Spotting Problem Patterns', pillar: 'Coding', file: 'problem-patterns.md',
    tag: 'Most coding questions hide a <b>known pattern</b>. Learn the clue words, then check the input size.',
    code: L4.code,
    html: l4Html(),
    steps: [
      { line: L4.at('h', 'why', 'h2'), say: 'Most interview problems are a <b>known pattern in disguise</b>. Five patterns cover a large share of them.', run: function (a) {
        a.show(range('ipp-l4-b', 5));
      }, wait: 3200 },
      clueStep(0, ['c0'], '“Appeared twice?” is a <b>seen before</b> question: keep a hash set and check each ID once.'),
      clueStep(1, ['c1'], '“Fewest changes” means <b>fewest steps</b>: stations are nodes, lines are edges, so use BFS.'),
      clueStep(2, ['c2'], '<b>Sorted</b> input and a pair: start one pointer at each end and move them toward each other.'),
      clueStep(3, ['c3'], f('“Top {k}” out of millions: keep a small <b>heap</b> of size {k} instead of sorting everything.', { k: TOPK })),
      clueStep(4, ['c4'], '“Longest run” is a <b>sliding window</b>: grow the right edge, shrink the left when the rule breaks.'),
      { line: L4.at('h3', 'z0', 'z1', 'z2'), say: f('Then check the size. With n = {n}, O(n²) is {s} steps: about <b>{t} seconds</b>. O(n log n) is fine.', { n: big(N), s: big(COST[2][1]), t: SECS[2] }), run: function (a) {
        a.hide(range('ipp-l4-c', 5)); a.rm(range('ipp-l4-w', 5), 'drawn'); a.rm(range('ipp-l4-b', 5), 'ipp-now');
        a.show('ipp-l4-size');
        COST.forEach(function (c, i) { a.css('ipp-l4-f' + i, 'width', (Math.log10(c[1]) / 10 * 100) + '%'); });
      }, wait: 4200 },
      { line: L4.at('h4', 's0', 's1'), say: 'Say it out loud: the pattern, <b>why</b> it fits, and the time and memory cost.', run: function (a) {
        a.show('ipp-l4-say'); tone(a, 'ipp-l4-b1', 'blue'); a.add('ipp-l4-b1', 'ipp-now');
      }, wait: 3400 },
      { say: 'Read the clues, <b>name the pattern</b>, check the size.', run: function (a) {
        a.show('ipp-l4-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 5. System Design in 45 Minutes ======================= */
  var L5 = notes([
    ['h', '# System Design in 45 Minutes'],
    ['why', 'No single right answer: they watch how you decide'],
    ['', ''],
    ['h2', '# The frame'],
    ['p0', '- Requirements (5 min): features, scale, limits'],
    ['p1', '- Estimates (5 min): requests per second, storage'],
    ['p2', '- API (5 min): the main calls'],
    ['p3', '- High-level design (15 min): boxes and arrows'],
    ['p4', '- Deep dive (10 min): one hard part, in detail'],
    ['p5', '- Wrap-up (5 min): bottlenecks and next steps'],
    ['', ''],
    ['h3', '# Example: TinyHop, a link shortener'],
    ['e0', '- 100M new links a month, 100 reads per write'],
    ['e1', '- 7-character codes from 62 symbols'],
    ['', ''],
    ['h4', '# Habits'],
    ['b0', '- Write numbers down and round them'],
    ['b1', '- Say each trade-off out loud']
  ], 'system-design-frame');
  var PH = [['Needs', 5, 'purple'], ['Numbers', 5, 'blue'], ['API', 5, 'gray'], ['High-level', 15, 'green'], ['Deep dive', 10, 'amber'], ['Wrap', 5, 'red']];
  var MIN_PX = 15, TOTAL = PH.reduce(function (s, p) { return s + p[1]; }, 0);
  var LINKS = 100e6, RW = 100, SEC_MONTH = 30 * 24 * 3600, BYTES = 500, YEARS = 5, CODE_LEN = 7;
  var WPS = Math.round(LINKS / SEC_MONTH), RPS = Math.round(LINKS * RW / SEC_MONTH);
  var STORE_TB = BYTES * LINKS * 12 * YEARS / 1e12, CODES = Math.pow(62, CODE_LEN), NEED = LINKS * 12 * YEARS;
  if (TOTAL !== 45 || SEC_MONTH !== 2592000 || WPS !== 39 || RPS !== 3858 || STORE_TB !== 3 || CODES !== 3521614606208 || NEED !== 6e9 || CODES < NEED * 100) throw new Error('system-design-frame: data drifted');
  var P5 = [
    '<div class="hd">Requirements</div>' + li('ipp-l5-r0', 'Must: shorten a URL, redirect fast') + li('ipp-l5-r1', 'Scale: many more reads than writes') + li('ipp-l5-r2', 'Limits: low latency, always up') + li('ipp-l5-r3', 'Out of scope: user accounts'),
    '<div class="hd">Back-of-the-envelope</div>' +
      li('ipp-l5-n0', f('{l}M links ÷ {s} s a month', { l: LINKS / 1e6, s: big(SEC_MONTH) })) +
      li('ipp-l5-n1', f('≈ <b>{w} writes/s</b>', { w: WPS })) +
      li('ipp-l5-n2', f('× {r} reads per write ≈ <b>{p} reads/s</b>', { r: RW, p: big(RPS) })) +
      li('ipp-l5-n3', f('{b} B × {l}M × 12 × {y} years ≈ <b>{t} TB</b>', { b: BYTES, l: LINKS / 1e6, y: YEARS, t: STORE_TB })),
    '<div class="hd">API</div><div class="ipp-code"><span>POST /links  {url}  →  {code}</span><span>GET  /{code}  →  302 to url</span></div>' +
      '<div class="ipp-sm" style="margin-top:8px">302 (temporary) sends every click through us, so we can count them. 301 lets browsers cache it.</div>',
    '<div class="hd">High-level design</div>' + li('ipp-l5-h0', 'Stateless app servers behind a load balancer') + li('ipp-l5-h1', 'A key-value store: code → URL') + li('ipp-l5-h2', 'A cache in front, because reads dominate'),
    '<div class="hd">Deep dive: the short code</div>' +
      li('ipp-l5-d0', f('{n} characters from 62 symbols (a–z, A–Z, 0–9)', { n: CODE_LEN })) +
      li('ipp-l5-d1', f('62^{n} ≈ <b>{c} trillion</b> codes', { n: CODE_LEN, c: (CODES / 1e12).toFixed(1) })) +
      li('ipp-l5-d2', f('{y} years need {k}: plenty of room', { y: YEARS, k: big(NEED) })),
    '<div class="hd">Wrap-up</div>' + li('ipp-l5-u0', 'Bottleneck: read traffic → the cache') + li('ipp-l5-u1', 'Risk: one region → add a second later') + li('ipp-l5-u2', 'Next: click analytics through a queue')
  ];
  var l5Panel = function (a, k) { P5.forEach(function (p, i) { if (i === k) a.rm('ipp-l5-p' + i, 'ipp-off'); else a.add('ipp-l5-p' + i, 'ipp-off'); }); a.flash('ipp-l5-left'); };
  S.push({
    level: 'mid', id: 'system-design-frame', title: 'System Design in 45 Minutes', pillar: 'System design', file: 'system-design-frame.md',
    tag: 'A fixed frame for the open question “Design X”: <b>requirements, numbers, API, design, deep dive, wrap-up</b>.',
    code: L5.code,
    html:
      I('ipp-l5-tl', 20, 14, '<div class="hd">' + f('A {m}-minute system design round · TinyHop (fictional)', { m: TOTAL }) + '</div><div class="ipp-stack">' +
        PH.map(function (p, i) { return '<i class="ipp-seg ' + p[2] + ' hidden" id="ipp-l5-s' + i + '" style="width:' + (p[1] * MIN_PX) + 'px">' + p[0] + '</i>'; }).join('') +
        '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('ipp-l5-left', 20, 112, P5.map(function (p, i) { return '<div class="ipp-off" id="ipp-l5-p' + i + '">' + p + '</div>'; }).join(''), { w: 370, cls: 'card blue hidden' }) +
      svg(wire('ipp-l5-w0', 'M532 150 L596 150') + wire('ipp-l5-w1', 'M675 178 L675 222') + wire('ipp-l5-w2', 'M752 158 C 792 160 792 330 752 332')) +
      I('ipp-l5-cl', 416, 124, '<div class="hd">Browser</div><div class="ipp-sm">clicks a link</div>', { w: 114, cls: 'card gray ipp-node hidden' }) +
      I('ipp-l5-app', 598, 124, '<div class="hd">App servers</div><div class="ipp-sm">behind a load balancer</div>', { w: 154, cls: 'card green ipp-node hidden' }) +
      I('ipp-l5-ca', 598, 224, '<div class="hd">Cache</div><div class="ipp-sm">hot codes in memory</div>', { w: 154, cls: 'card amber ipp-node hidden' }) +
      I('ipp-l5-db', 598, 306, '<div class="hd">Key-value DB</div><div class="ipp-sm">code → URL</div>', { w: 154, cls: 'card blue ipp-node hidden' }) +
      moral('ipp-l5-moral', 'Requirements and numbers first, boxes second'),
    steps: [
      { line: L5.at('h', 'why', 'h2'), say: f('“Design a link shortener.” There is no single right answer. In {m} minutes they watch <b>how you decide</b>.', { m: TOTAL }), run: function (a) {
        a.show('ipp-l5-tl');
      }, wait: 3200 },
      { line: L5.at('p0'), say: '<b>Requirements</b> first: what it must do, how big it is, and what is out of scope. Ask; do not guess.', run: function (a) {
        a.show('ipp-l5-s0 ipp-l5-left'); l5Panel(a, 0);
      }, wait: 3600 },
      { line: L5.at('p1', 'e0', 'b0'), say: f('<b>Estimates</b>: {l}M links a month is only about <b>{w} writes per second</b>.', { l: LINKS / 1e6, w: WPS }), run: function (a) {
        a.show('ipp-l5-s1'); l5Panel(a, 1); a.hide('ipp-l5-n2 ipp-l5-n3');
      }, wait: 3600 },
      { line: L5.at('e0'), say: f('With {r} reads per write that is about <b>{p} reads per second</b>, and {t} TB over {y} years. Reads drive the design.', { r: RW, p: big(RPS), t: STORE_TB, y: YEARS }), run: function (a) {
        a.show('ipp-l5-n2 ipp-l5-n3'); a.flash('ipp-l5-n2');
      }, wait: 3800 },
      { line: L5.at('p2'), say: 'The <b>API</b> is two calls: create a short code, and redirect from it.', run: function (a) {
        a.show('ipp-l5-s2'); l5Panel(a, 2);
      }, wait: 3400 },
      { line: L5.at('p3'), say: 'The <b>high-level design</b>: browser → app servers → a key-value store, with a cache in front because reads dominate.', run: function (a) {
        a.show('ipp-l5-s3 ipp-l5-cl ipp-l5-app ipp-l5-ca ipp-l5-db'); l5Panel(a, 3);
        a.draw('ipp-l5-w0 ipp-l5-w1 ipp-l5-w2');
        a.later(500, function () { a.send('ipp-l5-cl', 'ipp-l5-app', 'GET'); });
        a.later(1300, function () { a.send('ipp-l5-app', 'ipp-l5-ca', 'hit?'); });
      }, wait: 4000 },
      { line: L5.at('p4', 'e1'), say: f('<b>Deep dive</b> on one hard part: {n} characters from 62 symbols give about {c} trillion codes.', { n: CODE_LEN, c: (CODES / 1e12).toFixed(1) }), run: function (a) {
        a.show('ipp-l5-s4'); l5Panel(a, 4);
      }, wait: 3800 },
      { line: L5.at('p5', 'b1'), say: '<b>Wrap up</b>: name the bottleneck, the risks and what you would build next. Say the trade-offs out loud.', run: function (a) {
        a.show('ipp-l5-s5'); l5Panel(a, 5); a.flash('ipp-l5-ca');
      }, wait: 3600 },
      { say: 'Requirements and numbers first, <b>boxes second</b>.', run: function (a) {
        a.show('ipp-l5-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 6. Building a Story Bank ======================= */
  var L6 = notes([
    ['h', '# Building a Story Bank'],
    ['why', 'Many questions, a few themes: prepare stories once'],
    ['', ''],
    ['h2', '# Common themes'],
    ['t0', '- Conflict, failure, leading, unclear goals, impact'],
    ['', ''],
    ['h3', '# Map stories to themes'],
    ['m0', '- 5–6 real stories from recent work'],
    ['m1', '- One story can cover several themes'],
    ['m2', '- Aim for at least 2 stories per theme'],
    ['', ''],
    ['h4', '# Keep each story ready'],
    ['k0', '- A one-line headline with a number'],
    ['k1', '- Practise aloud: about 2 minutes each']
  ], 'story-bank');
  var TH = ['Conflict', 'Failure', 'Leading', 'Unclear', 'Impact'];
  var ST6 = ['Checkout outage', 'Pushed back on a deadline', 'Migration ran late', 'Mentored a new hire', 'Disagreed on a database', 'Vague brief for a report'];
  var M = [[0, 1, 0, 1, 1], [1, 0, 1, 0, 0], [0, 1, 0, 0, 1], [0, 0, 1, 0, 1], [1, 0, 0, 0, 1], [0, 0, 1, 1, 0]];
  var colSum = function (rows) { return TH.map(function (t, c) { return rows.reduce(function (s, r) { return s + r[c]; }, 0); }); };
  var SUM5 = colSum(M.slice(0, 5)), SUM6 = colSum(M), GOAL = 2;
  var GAP = SUM5.indexOf(Math.min.apply(null, SUM5));
  if (SUM5.join() !== '2,2,2,1,4' || SUM6.join() !== '2,2,3,2,4' || GAP !== 3 || Math.min.apply(null, SUM6) < GOAL) throw new Error('story-bank: data drifted');
  var HEAD = { min: 6, err: 0.5 };
  var l6Html = function () {
    var g = '<div></div>' + TH.map(function (t, c) { return '<div class="ipp-gh hidden" id="ipp-l6-h' + c + '">' + t + '</div>'; }).join('');
    ST6.forEach(function (s, r) {
      g += '<div class="ipp-gs hidden" id="ipp-l6-s' + r + '">' + s + '</div>';
      TH.forEach(function (t, c) { g += '<div class="ipp-gc hidden" id="ipp-l6-c' + r + c + '"></div>'; });
    });
    g += '<div class="ipp-gs hidden" id="ipp-l6-sn"><b>stories per theme</b></div>' + TH.map(function (t, c) { return '<div class="ipp-gn gray hidden" id="ipp-l6-n' + c + '"></div>'; }).join('');
    return I('ipp-l6-grid', 20, 18, '<div class="hd">Ren’s story bank</div><div class="ipp-grid">' + g + '</div>', { w: 560, cls: 'card gray hidden' }) +
      I('ipp-l6-head', 600, 18, '<div class="hd">Headline</div><div class="ipp-t">' + f('“Checkout outage: rolled back in {m} min, errors under {e}%.”', { m: HEAD.min, e: HEAD.err }) + '</div>' +
        '<div class="ipp-sm" style="margin-top:6px">One line you can say first, then tell it with STAR.</div>', { w: 180, cls: 'card blue hidden' }) +
      I('ipp-l6-gapt', 20, 302, f('Gap: “{t}” has only {n}', { t: TH[GAP], n: SUM5[GAP] }), { cls: 'ipp-tag red hidden' }) +
      I('ipp-l6-ok', 20, 302, f('Every theme has {g}+ stories ✓', { g: GOAL }), { cls: 'ipp-tag green hidden' }) +
      I('ipp-l6-prac', 20, 342, '<div class="ipp-chips"><span class="chip purple">say each one in 2 min</span><span class="chip purple">record and listen once</span><span class="chip purple">re-read before each loop</span></div>', { w: 760, cls: 'hidden' }) +
      moral('ipp-l6-moral', 'Prepare a few strong stories, then map them to themes');
  };
  var tickRow = function (a, r) {
    a.show('ipp-l6-s' + r);
    TH.forEach(function (t, c) { var id = 'ipp-l6-c' + r + c; a.show(id); if (M[r][c]) { a.add(id, 'ipp-on'); a.text(id, '✓'); } });
  };
  var counts = function (a, sums) {
    a.show('ipp-l6-sn');
    sums.forEach(function (n, c) { var id = 'ipp-l6-n' + c; a.show(id); a.text(id, String(n)); tone(a, id, n >= GOAL ? 'green' : 'red'); });
  };
  var gapCol = function (a, on) { ST6.forEach(function (s, r) { var id = 'ipp-l6-c' + r + GAP; if (on && !M[r][GAP]) a.add(id, 'ipp-gap'); else a.rm(id, 'ipp-gap'); }); };
  S.push({
    level: 'mid', id: 'story-bank', title: 'Building a Story Bank', pillar: 'Behavioural', file: 'story-bank.md',
    tag: 'Behavioural questions repeat a few themes. <b>Map 5–6 stories</b> to them and close the gaps.',
    code: L6.code,
    html: l6Html(),
    steps: [
      { line: L6.at('h', 'why', 'h2', 't0'), say: 'Behavioural questions come in many forms, but they repeat a <b>few themes</b>: conflict, failure, leading, unclear goals, impact.', run: function (a) {
        a.show('ipp-l6-grid ' + range('ipp-l6-h', 5));
      }, wait: 3600 },
      { line: L6.at('h3', 'm0'), say: f('Ren lists <b>{n} real stories</b> from recent work. Real ones survive follow-up questions.', { n: M.length - 1 }), run: function (a) {
        a.show(range('ipp-l6-s', 5));
      }, wait: 3200 },
      { line: L6.at('m1'), say: 'The checkout outage covers <b>three themes</b>: a failure, an unclear situation, and real impact.', run: function (a) {
        tickRow(a, 0);
      }, wait: 3400 },
      { line: L6.at('m1'), say: 'Ren maps the other stories the same way. One story can answer several questions.', run: function (a) {
        [1, 2, 3, 4].forEach(function (r, k) { a.later(300 * k, function () { tickRow(a, r); }); });
      }, wait: 3400 },
      { line: L6.at('m2'), say: f('Count each column. The aim is at least <b>{g} stories per theme</b>, so you can avoid repeating one.', { g: GOAL }), run: function (a) {
        counts(a, SUM5);
      }, wait: 3400 },
      { line: L6.at('m2'), say: f('“{t}” has only {n} story. That is the <b>gap</b> to fill before the interview.', { t: TH[GAP], n: SUM5[GAP] }), run: function (a) {
        gapCol(a, true); a.show('ipp-l6-gapt');
      }, wait: 3400 },
      { line: L6.at('m0', 'm2'), say: 'Ren remembers a vague brief that needed clear goals. The new story fills the gap, and every theme is covered.', run: function (a) {
        gapCol(a, false); a.hide('ipp-l6-gapt'); tickRow(a, 5); counts(a, SUM6); a.show('ipp-l6-ok');
      }, wait: 3800 },
      { line: L6.at('h4', 'k0'), say: 'Give each story a <b>one-line headline</b> with a number. Say it first, then tell the story.', run: function (a) {
        a.show('ipp-l6-head'); a.add('ipp-l6-s0', 'ipp-hit');
      }, wait: 3400 },
      { line: L6.at('k1'), say: 'Practise each story <b>out loud</b>, about 2 minutes, and re-read the bank before each loop.', run: function (a) {
        a.show('ipp-l6-prac');
      }, wait: 3200 },
      { say: 'Prepare a few strong stories, then <b>map them to themes</b>.', run: function (a) {
        a.show('ipp-l6-moral');
      }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'problem-patterns': {
      facts: [
        ['Hash map / set', 'Average O(1) insert and lookup; the default tool for “seen”, “count”, “group by”'],
        ['Two pointers', 'Two indexes moving through sorted data, often O(n) instead of O(n²)'],
        ['Sliding window', 'A moving range over an array or string that grows and shrinks'],
        ['Heap', 'Gives the smallest (or largest) item fast; top-k in O(n log k)'],
        ['BFS', 'Explores level by level, so it finds the fewest steps in an unweighted graph'],
        ['Size rule of thumb', 'Roughly 10^8 simple steps per second; use it only for rough estimates']
      ],
      pitfalls: [
        'Matching on one word and forcing a pattern that does not fit the rules.',
        'Forgetting to ask how big the input can be.',
        'Memorising solutions instead of the clue that leads to them.'
      ],
      uses: [
        'Keep a pattern log: for each solved problem write the clue that pointed to the pattern.',
        'Hash maps, heaps and BFS also appear in real code: caches, schedulers, dependency graphs.'
      ],
      interview: [
        { q: 'Why did you choose a heap here?', a: 'We only need the top k, so a heap of size k gives O(n log k) and O(k) memory instead of sorting everything.' },
        { q: 'Could this be done in less memory?', a: 'If the input is sorted, two pointers use O(1) extra memory instead of a hash map.' }
      ]
    },
    'system-design-frame': {
      facts: [
        ['Functional requirements', 'What the system does: shorten, redirect'],
        ['Non-functional requirements', 'How well: latency, availability, scale, cost'],
        ['Back-of-the-envelope', 'Rough maths with round numbers: requests per second, storage, bandwidth'],
        ['Read/write ratio', 'Tells you where to spend effort: caches for reads, queues for writes'],
        ['Base62', 'a–z, A–Z, 0–9: 62 symbols, so 7 characters give 62^7 ≈ 3.5 trillion codes']
      ],
      pitfalls: [
        'Drawing boxes before asking about scale and requirements.',
        'Naming tools (“use Kafka”) without saying what problem they solve.',
        'Going deep on everything and running out of time before the wrap-up.'
      ],
      uses: [
        'The same frame works for design reviews at work: needs, numbers, API, design, risks.',
        'Write the estimates on the whiteboard, so later choices can point back to them.'
      ],
      interview: [
        { q: 'Why a key-value store?', a: 'Every read is a lookup by code, there are no joins, and key-value stores scale out easily.' },
        { q: '301 or 302 for the redirect?', a: '302 keeps every click passing through us, which we need for analytics; 301 lets browsers cache and saves load.' }
      ]
    },
    'story-bank': {
      facts: [
        ['Story bank', 'A short list of your real work stories, each mapped to the themes it shows'],
        ['Theme / competency', 'The quality a question looks for, e.g. ownership, conflict, learning'],
        ['Headline', 'One sentence with the result and a number, said before the details'],
        ['Values-based questions', 'Some companies publish their values and build questions around them']
      ],
      pitfalls: [
        'Only one story per theme, so you repeat it when two questions look alike.',
        'Stories from many years ago when recent ones exist.',
        'Memorising a script word for word: it sounds read, not lived.'
      ],
      uses: [
        'Before each company, read their published values and tag your stories against them.',
        'Keep the bank in a note and add a story after every project.'
      ],
      interview: [
        { q: 'Tell me about a time the goal was unclear.', a: 'A vague report brief: I asked who would use it and for which decision, wrote a one-page draft, got feedback in a day.' },
        { q: 'Can you give me a different example?', a: 'Have a second story for each theme ready; say “Another example is…” and give its headline.' }
      ]
    }
  });
})();
