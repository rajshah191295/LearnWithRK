/* UX Design Basics track: Advanced lessons (level 'adv'): accessibility basics, measuring UX (task
 * metrics and SUS), deceptive patterns. Same conventions as core.js (notes keys, cumulative steps,
 * checked data, uxb prefix; level styles in advanced.css). Contrast ratios are computed with the
 * WCAG formula and checked. People, companies and figures are fictional examples. */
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

  /* ======================= 7. Accessibility Basics ======================= */
  var aN = notes('ux-accessibility', [
    ['t', '# Accessibility Basics'],
    ['i', 'Design so people with disabilities can use it too'],
    ['b0', ''],
    ['h1', '# WCAG 2.2 (W3C): four principles, POUR'],
    ['p1', '- Perceivable: can people see or hear it?'],
    ['p2', '- Operable: keyboard, enough time, no traps'],
    ['p3', '- Understandable: clear labels and errors'],
    ['p4', '- Robust: works with assistive technology'],
    ['b1', ''],
    ['h2', '# Quick checks'],
    ['c1', '- Text contrast at least 4.5:1 (large text 3:1)'],
    ['c2', '- Never use colour alone to show meaning'],
    ['c3', '- Every field has a visible label'],
    ['c4', '- Keyboard focus is always visible'],
    ['c5', '- Icon buttons and images have a text name'],
    ['b2', ''],
    ['h3', '# Takeaway'],
    ['k1', '- Accessible design is better design for everyone']
  ]);
  /* WCAG contrast ratio: (L1 + 0.05) / (L2 + 0.05) with relative luminance L */
  var lum = function (hex) {
    var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.substr(i, 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  var ratio = function (fg, bg) { var x = lum(fg), y = lum(bg); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  var A_MIN = 4.5, A_BG = '#FFFFFF';
  var A_COL = [['#AAAAAA', '2.32'], ['#767676', '4.54'], ['#595959', '7.00']];
  A_COL.forEach(function (c) { if (ratio(c[0], A_BG).toFixed(2) !== c[1]) throw new Error('ux-accessibility: contrast drifted ' + c[0]); });
  if (!(+A_COL[0][1] < A_MIN && +A_COL[1][1] >= A_MIN && +A_COL[2][1] >= A_MIN)) throw new Error('ux-accessibility: thresholds');
  S.push({
    level: 'adv', id: 'ux-accessibility', title: 'Accessibility Basics', pillar: 'Inclusion', file: 'accessibility.md',
    tag: 'Check <b>contrast</b>, <b>labels</b>, <b>keyboard focus</b> and <b>text names</b>: small fixes that open the product to everyone.',
    code: aN.code,
    html:
      I('uxb3-a-form', 24, 20, '<div class="uxb-ph-t">Find a store</div>' +
        '<div class="uxb-ph-l uxb-off" id="uxb3-a-lab">Email address</div>' +
        '<div class="uxb-ph-in uxb3-in" id="uxb3-a-in"><span id="uxb3-a-ph" style="color:#AAAAAA">Email address</span></div>' +
        '<div class="uxb-ph-msg uxb-off" id="uxb3-a-err">⚠ Enter an email like name@example.com</div>' +
        '<div class="uxb3-srch"><div class="uxb-ph-in uxb3-in">Postcode or city</div><span class="uxb3-icon" id="uxb3-a-ic">⌕</span></div>' +
        '<div class="uxb-ph-btn" id="uxb3-a-go">Search</div>', { w: 290, cls: 'uxb-phone uxb3-form hidden' }) +
      I('uxb3-a-tab', 330, 40, '<span class="chip">Tab 1 → 2 → 3</span>', { w: 140, cls: 'hidden' }) +
      I('uxb3-a-pour', 24, 268, '<div class="hd">POUR</div><div class="uxb3-pour">' +
        ['Perceivable', 'Operable', 'Understandable', 'Robust'].map(function (p) { return '<span class="chip purple">' + p + '</span>'; }).join('') + '</div>', { w: 290, cls: 'card purple hidden' }) +
      I('uxb3-a-con', 484, 20, '<div class="hd">Contrast on white</div>' + A_COL.map(function (c, k) {
        var ok = +c[1] >= A_MIN;
        return '<div class="uxb-row uxb-dim" id="uxb3-a-c' + k + '"><span class="uxb3-sw" style="color:' + c[0] + '">Aa</span><span>' + c[0] + '</span><b>' + c[1] + ':1 ' + (ok ? '✓' : '✗') + '</b></div>';
      }).join('') + '<div class="uxb-cap">' + f('Normal text needs at least {0}:1', A_MIN) + '</div>', { w: 296, cls: 'card gray hidden' }) +
      I('uxb3-a-sr', 484, 196, '<div class="hd">Screen reader hears</div><div class="uxb3-sr" id="uxb3-a-srt">“button”</div>', { w: 296, cls: 'card amber hidden' }) +
      I('uxb3-a-all', 484, 296, '<div class="hd">Also helps</div><span class="chip">bright sunlight</span> <span class="chip">a broken arm</span> <span class="chip">older eyes</span>', { w: 296, cls: 'card green hidden' }) +
      moral('uxb3-a-moral', 'Accessible design is better design for everyone'),
    steps: [
      { line: aN.at('t', 'i'), say: 'A store finder form looks clean. But can someone with <b>low vision</b>, a <b>screen reader</b> or <b>only a keyboard</b> use it?', run: function (a) {
        a.show('uxb3-a-form'); a.flash('uxb3-a-form');
      }, wait: 3600 },
      { line: aN.at('h1', 'p1', 'p2', 'p3', 'p4'), say: 'The W3C’s <b>WCAG 2.2</b> guidelines group the rules under four principles: <b>perceivable, operable, understandable, robust</b>.', run: function (a) {
        a.show('uxb3-a-pour'); a.flash('uxb3-a-pour');
      }, wait: 3800 },
      { line: aN.at('h2', 'c1'), say: f('The pale grey hint text has a contrast of only <b>{0}:1</b> on white. Normal text needs at least <b>{1}:1</b>.', A_COL[0][1], A_MIN), run: function (a) {
        a.show('uxb3-a-con'); a.rm('uxb3-a-c0', 'uxb-dim'); a.add('uxb3-a-c0', 'uxb-bad'); a.flash('uxb3-a-ph');
      }, wait: 3800 },
      { line: aN.at('c1', 'c3'), say: f('{0} just passes at {1}:1; {2} gives a safe <b>{3}:1</b>. The label also moves <b>above</b> the field, so it stays when you type.', A_COL[1][0], A_COL[1][1], A_COL[2][0], A_COL[2][1]), run: function (a) {
        a.rm('uxb3-a-c1 uxb3-a-c2', 'uxb-dim'); a.add('uxb3-a-c2', 'uxb-on');
        a.rm('uxb3-a-lab', 'uxb-off'); a.text('uxb3-a-ph', 'name@example.com'); a.css('uxb3-a-ph', 'color', A_COL[2][0]);
      }, wait: 4000 },
      { line: aN.at('c2'), say: 'A red border alone fails people who cannot see red. Add an <b>icon and words</b> that say what went wrong and how to fix it.', run: function (a) {
        a.add('uxb3-a-in', 'uxb-err'); a.rm('uxb3-a-err', 'uxb-off'); a.flash('uxb3-a-err');
      }, wait: 3800 },
      { line: aN.at('c4'), say: 'Keyboard users move with <b>Tab</b>. Each stop needs a clear <b>focus ring</b>, in a logical order.', run: function (a) {
        a.show('uxb3-a-tab'); a.add('uxb3-a-go', 'uxb3-focus'); a.flash('uxb3-a-tab');
      }, wait: 3600 },
      { line: aN.at('c5'), say: 'The magnifier icon has no name, so a screen reader just says “button”. Give it a text name: “<b>Search stores</b>, button”.', run: function (a) {
        a.show('uxb3-a-sr');
        a.later(900, function () { a.set('uxb3-a-srt', '“Search stores, button”'); tone(a, 'uxb3-a-sr', 'green'); a.add('uxb3-a-ic', 'uxb3-named'); });
      }, wait: 4000 },
      { line: aN.at('k1'), say: 'These fixes help everyone: reading a phone in <b>bright sun</b>, using one hand, or with <b>ageing eyes</b>.', run: function (a) {
        a.show('uxb3-a-all'); a.flash('uxb3-a-all');
      }, wait: 3600 },
      { line: aN.at('h3', 'k1'), say: 'Accessible design is <b>better design</b> for everyone.', run: function (a) {
        a.show('uxb3-a-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 8. Measuring UX (SUS) ======================= */
  var mN = notes('ux-metrics', [
    ['t', '# Measuring UX'],
    ['i', 'Numbers that show whether a design got better'],
    ['b0', ''],
    ['h1', '# Task metrics'],
    ['m1', '- Success rate: share who finish the task'],
    ['m2', '- Time on task: use the median, not the mean'],
    ['m3', '- Errors per task'],
    ['b1', ''],
    ['h2', '# SUS: System Usability Scale'],
    ['s1', '- 10 statements, answers from 1 to 5'],
    ['s2', '- Odd items (positive): answer − 1'],
    ['s3', '- Even items (negative): 5 − answer'],
    ['s4', '- Sum × 2.5 = a score from 0 to 100'],
    ['s5', '- About 68 is a common average'],
    ['b2', ''],
    ['h3', '# Read numbers with care'],
    ['r1', '- Five users show a direction, not proof'],
    ['r2', '- Pair every number with what you saw'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Measure the same tasks before and after']
  ]);
  var M_ITEMS = ['I would use it often', 'Too complex', 'Easy to use', 'I would need tech help', 'Parts fit together well',
    'Too inconsistent', 'Most people learn it fast', 'Awkward to use', 'I felt confident', 'Had to learn a lot first'];
  var M_ANS = [4, 2, 5, 1, 4, 2, 5, 2, 4, 1];
  var M_PTS = M_ANS.map(function (v, k) { return k % 2 === 0 ? v - 1 : 5 - v; });
  var M_ODD = 0, M_EVEN = 0;
  M_PTS.forEach(function (p, k) { if (k % 2 === 0) M_ODD += p; else M_EVEN += p; });
  var M_SUS = (M_ODD + M_EVEN) * 2.5, M_AVG = 68;
  var M_TEAM = [M_SUS, 70, 62.5, 77.5, 55], M_TEAM_AVG = M_TEAM.reduce(function (s, v) { return s + v; }, 0) / M_TEAM.length;
  var M_TIMES = [48, 62, 55, 120, 51], M_SORT = M_TIMES.slice().sort(function (x, y) { return x - y; });
  var M_MED = M_SORT[2], M_MEAN = M_TIMES.reduce(function (s, v) { return s + v; }, 0) / M_TIMES.length;
  var M_OK = 4, M_N = 5;
  if (M_ODD !== 17 || M_EVEN !== 17 || M_SUS !== 85 || M_TEAM_AVG !== 70 || M_MED !== 55 || M_MEAN.toFixed(1) !== '67.2' || pct(M_OK, M_N) !== 80) throw new Error('ux-metrics: data drifted');
  S.push({
    level: 'adv', id: 'ux-metrics', title: 'Measuring UX', pillar: 'Metrics', file: 'metrics.md',
    tag: 'Track <b>success, time and errors</b> per task, and score satisfaction with the <b>System Usability Scale</b>.',
    code: mN.code,
    html:
      I('uxb3-m-sus', 20, 16, '<div class="hd">SUS answers · participant 1</div>' + M_ITEMS.map(function (t, k) {
        var dots = '';
        for (var v = 1; v <= 5; v++) dots += '<i class="uxb3-dot" id="uxb3-m-d' + k + '-' + v + '"></i>';
        return '<div class="uxb3-q ' + (k % 2 === 0 ? 'uxb3-pos' : 'uxb3-neg') + '"><b>' + (k + 1) + '</b><span>' + t + '</span><em>' + dots + '</em><strong class="uxb-off" id="uxb3-m-p' + k + '">+' + M_PTS[k] + '</strong></div>';
      }).join(''), { w: 380, cls: 'card gray hidden' }) +
      I('uxb3-m-calc', 416, 16, '<div class="hd">Score</div>' +
        '<div class="uxb-row uxb-off" id="uxb3-m-c0"><span>Odd items</span><b>' + M_ODD + '</b></div>' +
        '<div class="uxb-row uxb-off" id="uxb3-m-c1"><span>Even items</span><b>' + M_EVEN + '</b></div>' +
        '<div class="uxb-row uxb-off" id="uxb3-m-c2"><span>' + f('{0} × 2.5', M_ODD + M_EVEN) + '</span><b>' + M_SUS + '</b></div>', { w: 364, cls: 'card blue hidden' }) +
      I('uxb3-m-gauge', 416, 150, '<div class="uxb3-gauge"><i class="uxb3-gfill" id="uxb3-m-gf"></i>' +
        '<em class="uxb3-mark" style="left:' + M_AVG + '%"><span>' + f('average {0}', M_AVG) + '</span></em>' +
        '<em class="uxb3-mark uxb3-team uxb-off" id="uxb3-m-team" style="left:' + M_TEAM_AVG + '%"><span>' + f('team {0}', M_TEAM_AVG) + '</span></em></div>' +
        '<div class="uxb3-scale"><span>0</span><span>50</span><span>100</span></div>', { w: 364, cls: 'hidden' }) +
      I('uxb3-m-task', 416, 232, '<div class="hd">Task: book a table · 5 people</div>' +
        '<div class="uxb-row"><span>Success</span><b>' + f('{0}/{1} = {2}%', M_OK, M_N, pct(M_OK, M_N)) + '</b></div>' +
        '<div class="uxb-row uxb-off" id="uxb3-m-t0"><span>Seconds</span><b>' + M_TIMES.join(' · ') + '</b></div>' +
        '<div class="uxb-row uxb-off" id="uxb3-m-t1"><span>Mean vs median</span><b>' + M_MEAN.toFixed(1) + ' vs ' + M_MED + '</b></div>', { w: 364, cls: 'card amber hidden' }) +
      I('uxb3-m-care', 20, 340, '⚠ Five people show a direction, not proof. Pair numbers with what you saw.', { w: 380, cls: 'uxb-tag amber hidden' }) +
      moral('uxb3-m-moral', 'Measure the same tasks before and after'),
    steps: [
      { line: mN.at('t', 'i', 'h1', 'm1'), say: f('Five people try to book a table. <b>{0} of {1}</b> finish: a <b>success rate</b> of {2}%. It is the most basic UX number.', M_OK, M_N, pct(M_OK, M_N)), run: function (a) {
        a.show('uxb3-m-task'); a.flash('uxb3-m-task');
      }, wait: 3600 },
      { line: mN.at('m2'), say: f('Times in seconds: one person took {0}. The mean is {1}, but the <b>median</b> is {2}: one slow session does not distort it.', M_SORT[4], M_MEAN.toFixed(1), M_MED), run: function (a) {
        a.rm('uxb3-m-t0 uxb3-m-t1', 'uxb-off'); a.flash('uxb3-m-t1');
      }, wait: 4000 },
      { line: mN.at('h2', 's1'), say: 'After the tasks, each person fills in the <b>SUS</b>: ten short statements, alternating positive and negative.', run: function (a) {
        a.show('uxb3-m-sus'); a.flash('uxb3-m-sus');
      }, wait: 3600 },
      { line: mN.at('s1'), say: 'They answer each from <b>1 (strongly disagree)</b> to <b>5 (strongly agree)</b>.', run: function (a) {
        M_ANS.forEach(function (v, k) { a.later(80 * k, function () { a.add('uxb3-m-d' + k + '-' + v, 'uxb3-on'); }); });
      }, wait: 3400 },
      { line: mN.at('s2'), say: f('Odd items are positive, so each scores <b>answer − 1</b>. Items 1, 3, 5, 7, 9 give <b>{0}</b>.', M_ODD), run: function (a) {
        a.show('uxb3-m-calc');
        M_PTS.forEach(function (p, k) { if (k % 2 === 0) a.rm('uxb3-m-p' + k, 'uxb-off'); });
        a.rm('uxb3-m-c0', 'uxb-off');
      }, wait: 3800 },
      { line: mN.at('s3'), say: f('Even items are negative, so each scores <b>5 − answer</b>. Items 2, 4, 6, 8, 10 give <b>{0}</b>.', M_EVEN), run: function (a) {
        M_PTS.forEach(function (p, k) { if (k % 2 === 1) a.rm('uxb3-m-p' + k, 'uxb-off'); });
        a.rm('uxb3-m-c1', 'uxb-off');
      }, wait: 3800 },
      { line: mN.at('s4', 's5'), say: f('{0} × 2.5 = <b>{1}</b> out of 100. It is not a percentage; compare it with the common average of about <b>{2}</b>.', M_ODD + M_EVEN, M_SUS, M_AVG), run: function (a) {
        a.rm('uxb3-m-c2', 'uxb-off'); a.show('uxb3-m-gauge'); a.css('uxb3-m-gf', 'width', M_SUS + '%');
      }, wait: 4000 },
      { line: mN.at('h3', 'r1', 'r2'), say: f('The five scores average <b>{0}</b>. With five people that is a <b>direction</b>, not proof: pair it with what you watched.', M_TEAM_AVG), run: function (a) {
        a.rm('uxb3-m-team', 'uxb-off'); a.css('uxb3-m-gf', 'width', M_TEAM_AVG + '%'); a.show('uxb3-m-care');
      }, wait: 4000 },
      { line: mN.at('h4', 'k1'), say: 'Measure the <b>same tasks</b> before and after.', run: function (a) {
        a.show('uxb3-m-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 9. Deceptive Patterns ======================= */
  var dN = notes('ux-dark-patterns', [
    ['t', '# Deceptive Patterns'],
    ['i', 'Designs that trick people into choices they did not want'],
    ['b0', ''],
    ['h1', '# Common patterns'],
    ['d1', '- Hard to cancel: easy in, hard out'],
    ['d2', '- Pre-ticked boxes for extras or emails'],
    ['d3', '- Confirmshaming: guilt-trip wording on “no”'],
    ['d4', '- Hidden costs added at the last step'],
    ['b1', ''],
    ['h2', '# Why avoid them'],
    ['w1', '- Short-term gains, long-term distrust and complaints'],
    ['w2', '- Regulators in many countries act against them'],
    ['b2', ''],
    ['h3', '# Fair alternatives'],
    ['f1', '- Cancel as easily as you joined'],
    ['f2', '- Boxes start unticked'],
    ['f3', '- Neutral wording for “no”'],
    ['f4', '- Show the full price up front'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Earn the yes; never trick it']
  ]);
  var D_JOIN = 2, D_OLD = 7, D_NEW = 2, D_PRICE = 980, D_FEE = 330, D_TOTAL = D_PRICE + D_FEE;
  var yen = function (v) { return '¥' + v.toLocaleString('en-US'); };
  if (D_TOTAL !== 1310 || D_OLD - D_NEW !== 5 || D_NEW !== D_JOIN) throw new Error('ux-dark-patterns: data drifted');
  var dBox = function (pre, n, x, y, t) {
    var out = '';
    for (var k = 0; k < n; k++) out += I(pre + k, x + k * 58, y, String(k + 1), { w: 48, cls: 'uxb-node ' + t + ' hidden' });
    return out;
  };
  S.push({
    level: 'adv', id: 'ux-dark-patterns', title: 'Deceptive Patterns', pillar: 'Ethics', file: 'deceptive-patterns.md',
    tag: 'Spot the tricks (<b>hard cancel</b>, <b>pre-ticked boxes</b>, <b>guilt wording</b>, <b>hidden fees</b>) and design fair choices instead.',
    code: dN.code,
    html:
      I('uxb3-d-jl', 20, 22, 'Join', { w: 110, cls: 'uxb3-lbl hidden' }) +
      dBox('uxb3-d-j', D_JOIN, 20, 44, 'green') +
      I('uxb3-d-cl', 20, 98, 'Cancel', { w: 110, cls: 'uxb3-lbl hidden' }) +
      dBox('uxb3-d-c', D_OLD, 20, 120, 'red') +
      I('uxb3-d-cc', 20, 168, 'Account → Settings → Plan → “Are you sure?” → Offer → Survey → Phone call', { w: 410, cls: 'uxb-cap hidden' }) +
      I('uxb3-d-ph', 470, 16, '<div class="uxb-ph-t">Go Premium</div>' +
        '<div class="uxb3-price" id="uxb3-d-pr">' + yen(D_PRICE) + ' / month</div>' +
        '<div class="uxb3-box" id="uxb3-d-box"><i id="uxb3-d-tick">✓</i>Send me partner offers</div>' +
        '<div class="uxb-ph-btn">Yes, upgrade</div>' +
        '<div class="uxb-ph-btn uxb-ghost" id="uxb3-d-no">No thanks, I like paying more</div>' +
        '<div class="uxb3-bill uxb-off" id="uxb3-d-bill">Checkout: ' + yen(D_PRICE) + ' + service fee ' + yen(D_FEE) + ' = <b>' + yen(D_TOTAL) + '</b></div>', { w: 300, cls: 'uxb-phone hidden' }) +
      I('uxb3-d-why', 20, 206, '<div class="hd">Why it backfires</div><div class="uxb-cap">More sign-ups this month, then complaints, bad reviews and lost trust. Regulators in many countries act against these tricks.</div>', { w: 410, cls: 'card amber hidden' }) +
      I('uxb3-d-fair', 20, 296, '<div class="hd">Fair version</div><div class="uxb3-2col">' +
        ['Cancel in 2 steps', 'Boxes start unticked', 'Neutral “No thanks”', 'Full price up front'].map(function (r, k) {
          return '<div class="uxb-row uxb-dim" id="uxb3-d-f' + k + '"><span>' + r + '</span><b>✓</b></div>';
        }).join('') + '</div>', { w: 410, cls: 'card green hidden' }) +
      moral('uxb3-d-moral', 'Earn the yes; never trick it'),
    steps: [
      { line: dN.at('t', 'i'), say: f('A video app makes joining easy: <b>{0} steps</b>. Nothing wrong yet.', D_JOIN), run: function (a) {
        a.show('uxb3-d-jl uxb3-d-j0 uxb3-d-j1');
      }, wait: 3200 },
      { line: dN.at('h1', 'd1'), say: f('Cancelling takes <b>{0} steps</b>, ending in a phone call. Easy in, hard out: people stay because leaving is painful, not because they want to.', D_OLD), run: function (a) {
        a.show('uxb3-d-cl uxb3-d-cc');
        for (var k = 0; k < D_OLD; k++) (function (k) { a.later(110 * k, function () { a.show('uxb3-d-c' + k); }); })(k);
      }, wait: 4000 },
      { line: dN.at('d2'), say: 'The upgrade screen has a box that is <b>already ticked</b>: most people never notice they agreed to partner emails.', run: function (a) {
        a.show('uxb3-d-ph'); a.add('uxb3-d-box', 'uxb3-bad'); a.flash('uxb3-d-box');
      }, wait: 3600 },
      { line: dN.at('d3'), say: '<b>Confirmshaming</b>: the “no” button is written to make you feel silly for saying no.', run: function (a) {
        a.add('uxb3-d-no', 'uxb3-shame'); a.flash('uxb3-d-no');
      }, wait: 3400 },
      { line: dN.at('d4'), say: f('<b>Hidden costs</b>: {0} a month on the offer, but a {1} fee appears at checkout. The real price is <b>{2}</b>.', yen(D_PRICE), yen(D_FEE), yen(D_TOTAL)), run: function (a) {
        a.rm('uxb3-d-bill', 'uxb-off'); a.flash('uxb3-d-bill');
      }, wait: 3800 },
      { line: dN.at('h2', 'w1', 'w2'), say: 'These tricks lift this month’s numbers, then bring complaints and lost trust. Many regulators now act against them.', run: function (a) {
        a.show('uxb3-d-why'); a.flash('uxb3-d-why');
      }, wait: 3800 },
      { line: dN.at('h3', 'f1', 'f2'), say: f('The fair version: cancel in <b>{0} steps</b>, the same as joining, and boxes that start <b>unticked</b>.', D_NEW), run: function (a) {
        for (var k = D_NEW; k < D_OLD; k++) a.hide('uxb3-d-c' + k);
        tone(a, 'uxb3-d-c0 uxb3-d-c1', 'green'); a.text('uxb3-d-cc', 'Account → “Cancel plan” → done');
        a.text('uxb3-d-tick', ''); a.rm('uxb3-d-box', 'uxb3-bad');
        a.show('uxb3-d-fair'); a.rm('uxb3-d-f0 uxb3-d-f1', 'uxb-dim'); a.add('uxb3-d-f0 uxb3-d-f1', 'uxb-on');
      }, wait: 4000 },
      { line: dN.at('f3', 'f4'), say: f('A neutral <b>“No thanks”</b>, and the <b>full price</b>, {0}, shown from the start.', yen(D_TOTAL)), run: function (a) {
        a.text('uxb3-d-no', 'No thanks'); a.rm('uxb3-d-no', 'uxb3-shame');
        a.text('uxb3-d-pr', yen(D_TOTAL) + ' / month, all fees included'); a.add('uxb3-d-bill', 'uxb-off');
        a.rm('uxb3-d-f2 uxb3-d-f3', 'uxb-dim'); a.add('uxb3-d-f2 uxb3-d-f3', 'uxb-on');
      }, wait: 3800 },
      { line: dN.at('h4', 'k1'), say: '<b>Earn</b> the yes; never trick it.', run: function (a) {
        a.show('uxb3-d-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ux-accessibility': {
      facts: [
        ['WCAG', 'Web Content Accessibility Guidelines from the W3C; version 2.2 became a W3C Recommendation in 2023'],
        ['Levels', 'A, AA and AAA; AA is the usual target in laws and contracts'],
        ['Contrast (AA)', '4.5:1 for normal text, 3:1 for large text and for key parts of controls and graphics'],
        ['Text name', 'the accessible name a screen reader reads for a control, for example from a label or aria-label'],
        ['Japan', 'JIS X 8341-3:2016 is the Japanese standard for web accessibility and matches WCAG 2.0']
      ],
      pitfalls: [
        'Using placeholder text as the only label: it disappears as soon as you type.',
        'Removing the focus outline because it “looks ugly”.',
        'Running an automated checker only: tools find only part of the problems; try the keyboard and a screen reader too.'
      ],
      uses: [
        'Public-sector and large-company sites, where accessibility is often required by law or contract.',
        'Every product: an ageing population, temporary injuries and bright sunlight make it matter for many users.'
      ],
      interview: [
        { q: 'What would you check first for accessibility on a form?', a: 'Visible labels, text contrast of at least 4.5:1, errors that use words and not only colour, a visible focus ring with a logical Tab order, and text names for icon buttons. Then I would try it with only the keyboard and with a screen reader.' }
      ]
    },
    'ux-metrics': {
      facts: [
        ['Success rate', 'share of participants who complete a task without help'],
        ['Time on task', 'usually skewed by a few slow sessions, so the median (or geometric mean) is safer than the mean'],
        ['SUS', 'System Usability Scale: 10 items, answers 1–5, score 0–100; created by John Brooke in 1986'],
        ['SUS average', 'large studies put the average around 68; a score is not a percentage'],
        ['UMUX-Lite', 'a shorter two-item questionnaire used when ten items are too many']
      ],
      pitfalls: [
        'Reporting “85% usable” from a SUS score of 85: it is a score, not a percentage.',
        'Claiming a significant improvement from five people per version.',
        'Changing the tasks between rounds, so before and after cannot be compared.'
      ],
      uses: [
        'Before/after comparisons of a redesign on the same tasks.',
        'Tracking one product release by release with the same questionnaire.'
      ],
      interview: [
        { q: 'How do you score SUS?', a: 'For odd items subtract 1 from the answer; for even items subtract the answer from 5. Add the ten results and multiply by 2.5 to get a score from 0 to 100. About 68 is a common average.' }
      ]
    },
    'ux-dark-patterns': {
      facts: [
        ['Deceptive pattern', 'a design that tricks or pressures users into something they did not mean to do (also called a dark pattern; term coined by Harry Brignull in 2010)'],
        ['Confirmshaming', 'wording that shames the user for declining'],
        ['Drip pricing', 'showing a low price first and adding fees later in the process'],
        ['Regulation', 'consumer-protection authorities in many regions (for example the EU, the US and Japan) have rules or guidance on these practices; check the official source for your market']
      ],
      pitfalls: [
        'Defending a trick because it raised a short-term metric, without tracking complaints and churn.',
        'Copying a competitor’s pattern without asking whether it is fair.',
        'Making “cancel” technically possible but impossible to find.'
      ],
      uses: [
        'Reviewing subscription, consent and checkout flows before launch.',
        'Writing a team design principle such as “leaving is as easy as joining”.'
      ],
      interview: [
        { q: 'Your manager asks you to pre-tick the newsletter box to grow the list. What do you do?', a: 'Explain the risk (unwanted emails, complaints, unsubscribes, possible legal issues), suggest a fair alternative such as a clear benefit and an unticked box, and offer to measure engaged subscribers, not only list size.' }
      ]
    }
  });
})();
