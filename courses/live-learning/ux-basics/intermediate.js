/* UX Design Basics track: Intermediate lessons (level 'mid'): usability heuristics, wireframes and
 * hierarchy, simple usability testing. Same conventions as core.js (notes keys, cumulative steps,
 * checked data, uxb prefix; level styles in intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* f('Text {0} and {1}', x, y): fill numbered holes (keeps whole sentences together for translation) */
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* notes(name, [[key, line], ...]) -> { code, at(key...) } : at() throws if a key is missing */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  var FIG = '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="uxb-fb" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="uxb-fh" cx="32" cy="20" r="14"/>' +
    '<circle class="uxb-fe" cx="27" cy="18.5" r="1.8"/><circle class="uxb-fe" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="uxb-fm uxb-fm0" d="M27 26.5 L37 26.5"/>' +
    '<path class="uxb-fm uxb-fm1" d="M26 25 Q32 31 38 25"/>' +
    '<path class="uxb-fm uxb-fm2" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + role + '</small>', { w: 64, cls: 'uxb-fig ' + cls });
  };
  var mood = function (a, id, m) { a.rm(id, 'uxb-hap uxb-sad'); if (m) a.add(id, 'uxb-' + m); };
  var pct = function (n, d) { return Math.round(n / d * 100); };

  var S = [];

  /* ======================= 4. Usability Heuristics ======================= */
  var hN = notes('ux-heuristics', [
    ['t', '# Usability Heuristics'],
    ['i', 'Rules of thumb to review a screen fast'],
    ['b0', ''],
    ['h1', '# Nielsen’s 10 heuristics (short names)'],
    ['l1', '- 1 Visibility of system status'],
    ['l2', '- 2 Match with the real world'],
    ['l3', '- 3 User control and freedom'],
    ['l4', '- 4 Consistency and standards'],
    ['l5', '- 5 Error prevention'],
    ['l6', '- 6 Recognition rather than recall'],
    ['l7', '- 7 Flexibility and efficiency'],
    ['l8', '- 8 Minimalist design'],
    ['l9', '- 9 Help users recover from errors'],
    ['l10', '- 10 Help and documentation'],
    ['b1', ''],
    ['h2', '# How to run a review'],
    ['r1', '- 3–5 reviewers, each alone first'],
    ['r2', '- Note the problem, the rule, the place'],
    ['r3', '- Rate severity 0–4, then merge lists'],
    ['b2', ''],
    ['h3', '# Takeaway'],
    ['k1', '- Heuristics find likely problems; users confirm them']
  ]);
  var H_RULES = ['Visibility of system status', 'Match with the real world', 'User control and freedom', 'Consistency and standards', 'Error prevention',
    'Recognition over recall', 'Flexibility and efficiency', 'Minimalist design', 'Help with errors', 'Help and documentation'];
  /* findings: [text, heuristic number, severity 0-4] */
  var H_FIND = [
    ['No sign of which step this is', 1, 2],
    ['Date must be typed as YYYYMMDD', 5, 3],
    ['“Error 402” means nothing to users', 9, 3],
    ['Coupon code must be remembered', 6, 2],
    ['Back button empties the cart', 3, 4],
    ['“Pay” gives no feedback; users tap twice', 1, 4]
  ];
  var H_HIGH = H_FIND.filter(function (p) { return p[2] >= 3; }).length;
  var H_ORDER = H_FIND.map(function (p, k) { return k; }).sort(function (x, y) { return H_FIND[y][2] - H_FIND[x][2] || x - y; });
  if (H_RULES.length !== 10 || H_FIND.length !== 6 || H_HIGH !== 4 || H_ORDER.join('') !== '451203') throw new Error('ux-heuristics: data drifted');
  var hRow = function (k, slot) {
    var p = H_FIND[k];
    return I('uxb2-h-f' + k, 270, 52 + slot * 44, '<span class="uxb-pin uxb2-in">' + (k + 1) + '</span><span class="uxb2-ft">' + p[0] + '</span>' +
      '<b class="uxb2-hn">H' + p[1] + '</b><b class="uxb2-sv uxb2-s' + p[2] + ' uxb-off" id="uxb2-h-s' + k + '">' + p[2] + '</b>', { w: 274, cls: 'uxb2-find hidden' });
  };
  var hPin = function (k, top) { return '<span class="uxb-pin uxb2-pp hidden" id="uxb2-h-p' + k + '" style="top:' + top + 'px">' + (k + 1) + '</span>'; };
  S.push({
    level: 'mid', id: 'ux-heuristics', title: 'Usability Heuristics', pillar: 'Review', file: 'heuristics.md',
    tag: 'Check a screen against <b>ten rules of thumb</b>, rate each problem’s <b>severity</b>, fix the worst first.',
    code: hN.code,
    html:
      I('uxb2-h-ph', 24, 20, hPin(0, 2) + '<div class="uxb-ph-t">Sakura Mart · Checkout</div>' +
        '<div class="uxb-ph-l">Delivery date</div><div class="uxb-ph-in" id="uxb2-h-in0">YYYYMMDD</div>' + hPin(1, 60) +
        '<div class="uxb-ph-msg" id="uxb2-h-msg">Error 402</div>' + hPin(2, 88) +
        '<div class="uxb-ph-l">Coupon code</div><div class="uxb-ph-in" id="uxb2-h-in1">code from last page</div>' + hPin(3, 132) +
        '<div class="uxb-ph-btn uxb-ghost" id="uxb2-h-back">‹ Back (cart is cleared)</div>' + hPin(4, 172) +
        '<div class="uxb-ph-btn" id="uxb2-h-pay">Pay ¥3,480</div>' + hPin(5, 206), { w: 220, cls: 'uxb-phone uxb2-ph hidden' }) +
      I('uxb2-h-fhd', 270, 20, 'Findings', { w: 274, cls: 'uxb2-lbl hidden' }) +
      H_FIND.map(function (p, k) { return hRow(k, k); }).join('') +
      I('uxb2-h-rules', 560, 20, '<div class="hd">10 heuristics</div>' + H_RULES.map(function (r, k) {
        return '<div class="uxb2-rule" id="uxb2-h-r' + (k + 1) + '"><b>' + (k + 1) + '</b>' + r + '</div>';
      }).join(''), { w: 222, cls: 'card purple hidden' }) +
      I('uxb2-h-scale', 24, 340, '<b>Severity</b> <span class="uxb2-sv uxb2-s0">0</span> none <span class="uxb2-sv uxb2-s1">1</span> cosmetic ' +
        '<span class="uxb2-sv uxb2-s2">2</span> minor <span class="uxb2-sv uxb2-s3">3</span> major <span class="uxb2-sv uxb2-s4">4</span> blocker', { w: 520, cls: 'uxb2-scale hidden' }) +
      I('uxb2-h-team', 560, 300, '<div class="hd">3 reviewers</div><div class="uxb-cap">Each finds a different part. Merged, the list is far longer.</div>', { w: 222, cls: 'card blue hidden' }) +
      moral('uxb2-h-moral', 'Heuristics find likely problems fast; users confirm them'),
    steps: [
      { line: hN.at('t', 'i'), say: 'A shop’s checkout screen loses buyers. Before any user test, a <b>heuristic review</b> checks it against known rules in under an hour.', run: function (a) {
        a.show('uxb2-h-ph'); a.flash('uxb2-h-ph');
      }, wait: 3400 },
      { line: hN.at('h1', 'l1', 'l5', 'l9'), say: 'Jakob Nielsen’s <b>ten usability heuristics</b> are the best-known list. They are broad rules, not a checklist of pixels.', run: function (a) {
        a.show('uxb2-h-rules'); a.flash('uxb2-h-rules');
      }, wait: 3600 },
      { line: hN.at('l1', 'r2'), say: 'Rule 1, <b>visibility of system status</b>: there is no step indicator, and “Pay” shows no feedback, so people tap twice.', run: function (a) {
        a.show('uxb2-h-fhd uxb2-h-p0 uxb2-h-p5 uxb2-h-f0 uxb2-h-f5'); a.add('uxb2-h-r1', 'uxb2-hit'); a.flash('uxb2-h-p0 uxb2-h-p5');
      }, wait: 3800 },
      { line: hN.at('l5', 'l9'), say: 'Rule 5, <b>error prevention</b>: typing “YYYYMMDD” invites mistakes; a date picker prevents them. Rule 9: “Error 402” does not say what to do.', run: function (a) {
        a.show('uxb2-h-p1 uxb2-h-p2 uxb2-h-f1 uxb2-h-f2'); a.add('uxb2-h-r5 uxb2-h-r9', 'uxb2-hit'); a.add('uxb2-h-in0', 'uxb-err');
        a.flash('uxb2-h-p1 uxb2-h-p2');
      }, wait: 4000 },
      { line: hN.at('l6', 'l3'), say: 'Rule 6, <b>recognition over recall</b>: users must remember a code from the last page. Rule 3: “Back” empties the cart, so there is no safe way out.', run: function (a) {
        a.show('uxb2-h-p3 uxb2-h-p4 uxb2-h-f3 uxb2-h-f4'); a.add('uxb2-h-r6 uxb2-h-r3', 'uxb2-hit'); a.flash('uxb2-h-p3 uxb2-h-p4');
      }, wait: 4000 },
      { line: hN.at('r3'), say: f('Rate each problem from <b>0 to 4</b>: how often, how bad, how hard to get around. {0} of {1} are major or worse.', H_HIGH, H_FIND.length), run: function (a) {
        a.show('uxb2-h-scale'); H_FIND.forEach(function (p, k) { a.rm('uxb2-h-s' + k, 'uxb-off'); }); a.flash('uxb2-h-scale');
      }, wait: 3800 },
      { line: hN.at('r3'), say: 'Sort by severity. The two <b>blockers</b> (the cart and the double tap) go to the top of the fix list.', run: function (a) {
        H_ORDER.forEach(function (k, slot) { a.move('uxb2-h-f' + k, 270, 52 + slot * 44); });
        a.add('uxb2-h-f4 uxb2-h-f5', 'uxb2-top');
      }, wait: 3600 },
      { line: hN.at('r1'), say: 'One reviewer misses many problems. <b>Three to five reviewers</b> work alone first, then merge their lists.', run: function (a) {
        a.show('uxb2-h-team'); a.flash('uxb2-h-team');
      }, wait: 3600 },
      { line: hN.at('h3', 'k1'), say: 'Heuristics find <b>likely</b> problems fast; a test with real users confirms them.', run: function (a) {
        a.show('uxb2-h-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 5. Wireframes and Hierarchy ======================= */
  var gN = notes('ux-wireframes', [
    ['t', '# Wireframes and Hierarchy'],
    ['i', 'A wireframe is the layout without the styling'],
    ['b0', ''],
    ['h1', '# Fidelity ladder'],
    ['f1', '- Sketch → wireframe → mock-up → prototype'],
    ['f2', '- Stay rough while ideas still change'],
    ['b1', ''],
    ['h2', '# Make it clear'],
    ['c1', '- Use real content, not “lorem ipsum”'],
    ['c2', '- Group related things (proximity)'],
    ['c3', '- Size and contrast show what matters'],
    ['c4', '- One primary action per screen'],
    ['c5', '- Show details on demand'],
    ['b2', ''],
    ['h3', '# Squint test'],
    ['s1', '- Blur your eyes: does the main action still stand out?'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Hierarchy tells users where to look first']
  ]);
  /* blocks: [placeholder, real content, messy [x, y], clean [x, y, w, h]] */
  var G_B = [
    ['Text', 'Kyoto Machiya Stay', [56, 44], [56, 40, 218, 30]],
    ['Image', '[ photo of the house ]', [130, 44], [56, 76, 218, 70]],
    ['Text', '¥18,000 / night', [204, 44], [56, 152, 104, 30]],
    ['Text', '★ 4.6 · 212 reviews', [56, 108], [166, 152, 108, 30]],
    ['Field', 'Check-in · Check-out', [130, 108], [64, 204, 202, 30]],
    ['Field', '2 adults', [204, 108], [64, 240, 202, 30]],
    ['Button', 'Book now', [56, 172], [56, 288, 218, 36]],
    ['Button', 'Save for later', [130, 172], [56, 330, 218, 28]],
    ['Text', 'Cancellation policy', [204, 172], [56, 362, 218, 18]]
  ];
  var G_RULES = ['Real content', 'Group related things', 'Size shows importance', 'One primary action', 'Details on demand'];
  if (G_B.length !== 9 || G_RULES.length !== 5) throw new Error('ux-wireframes: data drifted');
  G_B.forEach(function (b) { if (b[3][0] + b[3][2] > 280 || b[3][1] + b[3][3] > 384) throw new Error('ux-wireframes: block off the phone'); });
  S.push({
    level: 'mid', id: 'ux-wireframes', title: 'Wireframes and Hierarchy', pillar: 'Layout', file: 'wireframes.md',
    tag: 'Lay out a screen in grey boxes, then use <b>grouping</b>, <b>size</b> and <b>one primary action</b> to guide the eye.',
    code: gN.code,
    html:
      I('uxb2-g-ph', 40, 16, '', { w: 250, h: 374, cls: 'uxb-phone hidden' }) +
      I('uxb2-g-grp', 56, 196, '', { w: 218, h: 82, cls: 'uxb2-grp hidden' }) +
      G_B.map(function (b, k) {
        return I('uxb2-g-b' + k, b[2][0], b[2][1], '<span id="uxb2-g-t' + k + '">' + b[0] + '</span>', { w: 68, h: 56, cls: 'uxb2-blk hidden' });
      }).join('') +
      I('uxb2-g-lad', 316, 20, '<div class="hd">Fidelity ladder</div><div class="uxb2-lad">' +
        ['Sketch', 'Wireframe', 'Mock-up', 'Prototype'].map(function (s, k) { return '<span class="chip' + (k === 1 ? ' blue' : '') + '" id="uxb2-g-l' + k + '">' + s + '</span>'; }).join('<i>→</i>') +
        '</div><div class="uxb-cap">Rough is fast to change: stay low while ideas move.</div>', { w: 464, cls: 'card gray hidden' }) +
      I('uxb2-g-rules', 316, 128, '<div class="hd">Clear layout</div>' + G_RULES.map(function (r, k) {
        return '<div class="uxb-row uxb-dim" id="uxb2-g-r' + k + '"><span>' + r + '</span><b>✓</b></div>';
      }).join(''), { w: 250, cls: 'card green hidden' }) +
      I('uxb2-g-sq', 584, 128, '<div class="hd">Squint test</div><div class="uxb-cap" id="uxb2-g-sqt">Blur the screen. What still stands out?</div>', { w: 196, cls: 'card amber hidden' }) +
      I('uxb2-g-more', 584, 250, '<div class="hd">Show more</div><div class="uxb-cap">Full policy and all reviews open on tap, so the first view stays short.</div>', { w: 196, cls: 'card purple hidden' }) +
      moral('uxb2-g-moral', 'Hierarchy tells users where to look first'),
    steps: [
      { line: gN.at('t', 'i', 'h1', 'f1'), say: 'A <b>wireframe</b> is a screen in grey boxes: layout and content, no colours or fonts yet. It sits low on the <b>fidelity ladder</b>.', run: function (a) {
        a.show('uxb2-g-lad'); a.flash('uxb2-g-l1');
      }, wait: 3600 },
      { line: gN.at('f2'), say: 'Here is a first wireframe for a holiday rental page. Nine boxes, all the <b>same size</b>: nothing tells the eye where to start.', run: function (a) {
        a.show('uxb2-g-ph'); G_B.forEach(function (b, k) { a.later(90 * k, function () { a.show('uxb2-g-b' + k); }); });
      }, wait: 3600 },
      { line: gN.at('h2', 'c1'), say: 'Put in <b>real content</b>. “¥18,000 / night” and “2 adults” show real lengths and real problems; “lorem ipsum” hides them.', run: function (a) {
        a.show('uxb2-g-rules'); a.rm('uxb2-g-r0', 'uxb-dim'); a.add('uxb2-g-r0', 'uxb-on');
        G_B.forEach(function (b, k) { a.text('uxb2-g-t' + k, b[1]); });
      }, wait: 3600 },
      { line: gN.at('c2'), say: 'Group what belongs together. The dates and guests sit in <b>one box</b>, close to each other and away from the rest: that is <b>proximity</b>.', run: function (a) {
        G_B.forEach(function (b, k) { var c = b[3]; a.move('uxb2-g-b' + k, c[0], c[1]); a.css('uxb2-g-b' + k, 'width', c[2] + 'px'); a.css('uxb2-g-b' + k, 'height', c[3] + 'px'); });
        a.show('uxb2-g-grp'); a.rm('uxb2-g-r1', 'uxb-dim'); a.add('uxb2-g-r1', 'uxb-on');
      }, wait: 3800 },
      { line: gN.at('c3'), say: 'Use <b>size and contrast</b>: the name becomes a heading and the photo gets room. Important things look important.', run: function (a) {
        a.add('uxb2-g-b0', 'uxb2-h1'); a.add('uxb2-g-b1', 'uxb2-img'); a.rm('uxb2-g-r2', 'uxb-dim'); a.add('uxb2-g-r2', 'uxb-on');
      }, wait: 3600 },
      { line: gN.at('c4'), say: '<b>One primary action</b>: “Book now” is solid and full width. “Save for later” is a quiet outline button, so they never compete.', run: function (a) {
        a.add('uxb2-g-b6', 'uxb2-pri'); a.add('uxb2-g-b7', 'uxb2-sec'); a.rm('uxb2-g-r3', 'uxb-dim'); a.add('uxb2-g-r3', 'uxb-on'); a.flash('uxb2-g-b6');
      }, wait: 3800 },
      { line: gN.at('h3', 's1'), say: 'The <b>squint test</b>: blur the screen. If the main action still stands out, the hierarchy works.', run: function (a) {
        a.show('uxb2-g-sq'); a.add('uxb2-g-ph', 'uxb2-blur');
        G_B.forEach(function (b, k) { if (k !== 6) a.add('uxb2-g-b' + k, 'uxb2-blur'); });
        a.text('uxb2-g-sqt', 'Only “Book now” stands out. Pass.');
      }, wait: 3800 },
      { line: gN.at('c5'), say: 'Show details <b>on demand</b>: the full policy and all reviews open on tap, so the first view stays short.', run: function (a) {
        a.rm('uxb2-g-ph', 'uxb2-blur'); G_B.forEach(function (b, k) { a.rm('uxb2-g-b' + k, 'uxb2-blur'); });
        a.show('uxb2-g-more'); a.rm('uxb2-g-r4', 'uxb-dim'); a.add('uxb2-g-r4', 'uxb-on'); a.add('uxb2-g-b8', 'uxb2-link');
      }, wait: 3600 },
      { line: gN.at('h4', 'k1'), say: '<b>Hierarchy</b> tells users where to look first.', run: function (a) {
        a.show('uxb2-g-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 6. Simple Usability Testing ======================= */
  var uN = notes('ux-usability-test', [
    ['t', '# Simple Usability Testing'],
    ['i', 'Watch real people try real tasks'],
    ['b0', ''],
    ['h1', '# Set up'],
    ['s1', '- Roles: participant, facilitator, note-taker'],
    ['s2', '- Tasks as real situations, not button names'],
    ['b1', ''],
    ['h2', '# During the session'],
    ['d1', '- Ask them to think aloud'],
    ['d2', '- Do not help or lead; ask “What do you expect?”'],
    ['b2', ''],
    ['h3', '# Results'],
    ['r1', '- Task success: who finished each task'],
    ['r2', '- Note where and why people struggled'],
    ['b3', ''],
    ['h4', '# How many users?'],
    ['n1', '- About 5 per round find most big problems'],
    ['n2', '- Better: several small rounds than one big one'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['k1', '- Watch, do not ask; test small and often']
  ]);
  /* results[task][participant]: 1 = finished without help */
  var U_RES = [[1, 1, 1, 1, 1], [0, 1, 0, 0, 1], [1, 1, 1, 0, 1], [1, 0, 1, 1, 0]];
  var U_TASKS = ['Find a restaurant', 'Book Fri 7 pm', 'Add a note', 'Cancel booking'];
  var U_OK = U_RES.map(function (r) { return r.reduce(function (s, v) { return s + v; }, 0); });
  var U_SUM = U_OK.reduce(function (s, v) { return s + v; }, 0), U_CELLS = U_RES.length * U_RES[0].length;
  /* share of problems found by n users, if each user finds L of them (Nielsen & Landauer's model) */
  var U_L = 0.31, U_FOUND = [1, 2, 3, 4, 5].map(function (n) { return Math.round((1 - Math.pow(1 - U_L, n)) * 100); });
  if (U_OK.join(',') !== '5,2,4,3' || U_SUM !== 14 || U_CELLS !== 20 || pct(U_SUM, U_CELLS) !== 70 || U_FOUND.join(',') !== '31,52,67,77,84') throw new Error('ux-usability-test: data drifted');
  S.push({
    level: 'mid', id: 'ux-usability-test', title: 'Simple Usability Testing', pillar: 'Testing', file: 'usability-test.md',
    tag: 'Give <b>five people</b> real tasks, watch them think aloud, and count who succeeds: no lab needed.',
    code: uN.code,
    html:
      fig('uxb2-u-p', 30, 16, 'Mei', 'participant', 'blue hidden') +
      fig('uxb2-u-f', 140, 16, 'Sora', 'facilitator', 'purple hidden') +
      fig('uxb2-u-o', 250, 16, 'Jun', 'note-taker', 'gray hidden') +
      I('uxb2-u-task', 20, 114, '<div class="hd">Task card</div>You are meeting three friends for dinner on Friday at 7 pm. Book a table.', { w: 336, cls: 'card amber hidden' }) +
      I('uxb2-u-say', 20, 206, '“Hmm… I expected to pick the time on this page.”', { w: 336, cls: 'uxb-bub blue hidden' }) +
      I('uxb2-u-bad', 20, 258, '✗ “Just tap the clock icon.”', { w: 160, cls: 'uxb-tag red hidden' }) +
      I('uxb2-u-good', 190, 258, '✓ “What do you expect there?”', { w: 166, cls: 'uxb-tag green hidden' }) +
      I('uxb2-u-loop', 20, 314, '<span class="chip blue">Test 5</span><i>→</i><span class="chip amber">Fix</span><i>→</i><span class="chip green">Test 5 again</span>', { w: 336, cls: 'uxb2-loop hidden' }) +
      I('uxb2-u-grid', 376, 16, '<div class="hd">Who finished? (5 people)</div>' + U_TASKS.map(function (t, r) {
        return '<div class="uxb2-gr" id="uxb2-u-r' + r + '"><span>' + t + '</span>' + U_RES[r].map(function (v, c) {
          return '<i class="uxb2-cell" id="uxb2-u-c' + r + c + '">' + (v ? '✓' : '✗') + '</i>';
        }).join('') + '<b>' + U_OK[r] + '/5</b></div>';
      }).join('') + '<div class="uxb-cap" id="uxb2-u-tot">' + f('Total: {0} of {1} = {2}%', U_SUM, U_CELLS, pct(U_SUM, U_CELLS)) + '</div>', { w: 404, cls: 'card gray hidden' }) +
      I('uxb2-u-curve', 376, 214, '<div class="hd">Problems found</div>' + U_FOUND.map(function (v, k) {
        return '<div class="uxb-brow" id="uxb2-u-k' + k + '"><span>' + (k ? f('{0} people', k + 1) : '1 person') + '</span><div class="uxb-track"><i class="uxb-fill" id="uxb2-u-b' + k + '"></i></div><b>' + v + '%</b></div>';
      }).join(''), { w: 404, cls: 'card blue hidden' }) +
      moral('uxb2-u-moral', 'Watch, do not ask; test small and often'),
    steps: [
      { line: uN.at('t', 'i', 'h1', 's1'), say: 'A restaurant app is tested with <b>three roles</b>: Mei tries the app, Sora runs the session, Jun takes notes.', run: function (a) {
        a.show('uxb2-u-p uxb2-u-f uxb2-u-o');
      }, wait: 3400 },
      { line: uN.at('s2'), say: 'The <b>task card</b> describes a real situation. It never says “use the booking button”, so it does not give away the answer.', run: function (a) {
        a.show('uxb2-u-task'); a.flash('uxb2-u-task');
      }, wait: 3600 },
      { line: uN.at('h2', 'd1'), say: 'Mei <b>thinks aloud</b> while she works. Her words show what she expects, and where the design breaks that.', run: function (a) {
        a.show('uxb2-u-say'); a.flash('uxb2-u-say');
      }, wait: 3600 },
      { line: uN.at('d2'), say: 'Sora must <b>not lead</b>. “Tap the clock icon” would hide the problem; a neutral question keeps it visible.', run: function (a) {
        a.show('uxb2-u-bad uxb2-u-good'); a.add('uxb2-u-bad', 'uxb2-strike'); a.flash('uxb2-u-good');
      }, wait: 3800 },
      { line: uN.at('h3', 'r1'), say: 'Five people try four tasks each. Jun marks who <b>finished without help</b>.', run: function (a) {
        a.show('uxb2-u-grid'); a.hide('uxb2-u-tot');
        U_RES.forEach(function (row, r) { row.forEach(function (v, c) { a.add('uxb2-u-c' + r + c, v ? 'uxb2-ok' : 'uxb2-no'); }); });
      }, wait: 3600 },
      { line: uN.at('r1', 'r2'), say: f('Overall {0} of {1} tasks succeed: <b>{2}%</b>. Booking for Friday fails most: only <b>{3} of 5</b>. That is where to dig.', U_SUM, U_CELLS, pct(U_SUM, U_CELLS), U_OK[1]), run: function (a) {
        a.show('uxb2-u-tot'); a.add('uxb2-u-r1', 'uxb2-worst'); a.flash('uxb2-u-r1');
      }, wait: 4000 },
      { line: uN.at('h4', 'n1'), say: f('Why five? If each person shows about {0}% of the problems, five people together show about <b>{1}%</b> (Nielsen and Landauer’s model).', Math.round(U_L * 100), U_FOUND[4]), run: function (a) {
        a.show('uxb2-u-curve');
        U_FOUND.forEach(function (v, k) { a.later(150 * k, function () { a.css('uxb2-u-b' + k, 'width', v + '%'); }); });
      }, wait: 4200 },
      { line: uN.at('n2'), say: 'Each extra person adds less. So test five, <b>fix</b>, and test five again: small rounds find more than one big test.', run: function (a) {
        a.show('uxb2-u-loop'); a.flash('uxb2-u-loop');
      }, wait: 3600 },
      { line: uN.at('h5', 'k1'), say: '<b>Watch</b>, do not ask; test small and often.', run: function (a) {
        a.show('uxb2-u-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ux-heuristics': {
      facts: [
        ['Heuristic evaluation', 'experts review an interface against a list of usability rules; Jakob Nielsen and Rolf Molich described it in 1990'],
        ['Nielsen’s 10', 'the best-known list of usability heuristics, first published in the early 1990s and still widely used'],
        ['Severity 0–4', 'a common scale: 0 not a problem, 1 cosmetic, 2 minor, 3 major, 4 usability catastrophe'],
        ['Reviewers', 'single reviewers miss many problems; 3–5 independent reviewers find much more']
      ],
      pitfalls: [
        'Treating heuristic findings as proven: they are expert guesses until users confirm them.',
        'Reviewing as a group from the start, so everyone follows the loudest voice.',
        'Listing 80 cosmetic issues and no severity, so the team fixes the easy ones, not the important ones.'
      ],
      uses: [
        'A fast check before a usability test, so users are not blocked by obvious problems.',
        'Reviewing a vendor’s product or a competitor’s app in a day.'
      ],
      interview: [
        { q: 'Name three of Nielsen’s heuristics with an example.', a: 'Visibility of system status (a progress bar during upload), error prevention (a date picker instead of free text), recognition rather than recall (showing recent searches instead of asking users to remember).' }
      ]
    },
    'ux-wireframes': {
      facts: [
        ['Wireframe', 'a low-fidelity layout of a screen: boxes, labels and real content, no visual styling'],
        ['Fidelity', 'how close a design is to the final product: sketch, wireframe, mock-up, interactive prototype'],
        ['Proximity', 'a Gestalt principle: items placed close together are seen as a group'],
        ['Visual hierarchy', 'size, contrast, position and spacing that show what matters most'],
        ['Progressive disclosure', 'showing basic options first and details only when asked']
      ],
      pitfalls: [
        'Jumping to polished mock-ups, so people discuss colours instead of structure.',
        'Placeholder text that hides real problems, such as long names or prices.',
        'Two or three equally loud buttons on one screen.'
      ],
      uses: [
        'Agreeing on page structure with clients and developers before visual design.',
        'Quick tests of navigation and layout with paper or clickable wireframes.'
      ],
      interview: [
        { q: 'When would you use a low-fidelity wireframe instead of a high-fidelity mock-up?', a: 'Early, while the structure and content are still changing: it is cheap to change and keeps feedback on layout and flow rather than on colours.' }
      ]
    },
    'ux-usability-test': {
      facts: [
        ['Usability test', 'watching representative users try realistic tasks with a product'],
        ['Think-aloud', 'participants say what they are thinking while they work'],
        ['Moderated / unmoderated', 'with a facilitator present (live or remote) or with users alone using a testing tool'],
        ['Five users', 'Nielsen and Landauer’s model: with about 31% found per user, five users find roughly 85% of problems (the formula gives 84%); it assumes one user group and similar problems']
      ],
      pitfalls: [
        'Leading tasks that name the button (“use the Book button”).',
        'Helping the participant as soon as they hesitate, which hides the problem.',
        'Testing only with colleagues, who already know how the product works.',
        'Using five users to make claims about percentages for all customers.'
      ],
      uses: [
        'Checking a new flow before launch, then again after the fixes.',
        'Comparing your product with a competitor’s on the same tasks.'
      ],
      interview: [
        { q: 'Why test with only five users?', a: 'For finding problems in one user group, the first few users find most of the big issues and each extra user adds less. It is better to run several small rounds with fixes in between. For statistics such as success rates across all customers you need larger samples.' }
      ]
    }
  });
})();
