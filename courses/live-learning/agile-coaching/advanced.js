/* Agile Coaching & Scrum Master track: Advanced lessons (level 'adv'): coaching conversations with GROW,
 * flow metrics (WIP, throughput, cycle time, Little's Law), scaling carefully. Uses the stage kit from core.js.
 * Every step paints its full end state; every number comes from the fixed data below, checked at load.
 * People and teams are fictional. Every class and id starts with tagilecoach- (CSS: advanced.css). */
(function () {
  'use strict';
  var K = window.TAGILECOACH, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 7. Coaching conversations with GROW ======================= */
  (function () {
    var L = K.lesson('a1');
    var N = K.notes('coaching-grow', [
      ['t', '# Coaching: help people find their own answer'],
      ['t1', 'Telling creates compliance; asking creates ownership'],
      ['', ''],
      ['grow', '# GROW model (popularised by John Whitmore)'],
      ['g', '- Goal: what do you want?'],
      ['r', '- Reality: what is happening now? facts, not blame'],
      ['o', '- Options: what could you do? what else?'],
      ['w', '- Will: what will you do, and by when?'],
      ['', ''],
      ['sk', '# Core skills'],
      ['sk1', '- Open questions: what, how, what else'],
      ['sk2', '- Listen fully; allow silence'],
      ['sk3', '- Reflect back what you heard'],
      ['', ''],
      ['fu', '# Follow up'],
      ['fu1', '- Check the result at the agreed time'],
      ['', ''],
      ['take', '# Takeaway'],
      ['take1', '- Ask, so the answer belongs to them']
    ]);
    var BEFORE = [11, 3], AFTER = [5, 8];
    var B_ALL = BEFORE[0] + BEFORE[1], A_ALL = AFTER[0] + AFTER[1];
    var QS = 8, TIPS = 1;
    if (B_ALL !== 14 || A_ALL !== 13 || QS + TIPS !== 9) throw new Error('coaching-grow: data');
    var G = [['G', 'Goal', 'green'], ['R', 'Reality', 'blue'], ['O', 'Options', 'amber'], ['W', 'Will', 'purple']];
    var GK = 's0 s1 s2 s3';
    var stage = function (a, k) {
      L.mark(a, GK, k < 0 ? '' : 's' + k, 'tagilecoach-on');
      L.mark(a, GK, G.map(function (g, j) { return j < k ? 's' + j : ''; }).join(' '), 'tagilecoach-a1-past');
    };
    var talk = function (a, q, ans, ansTone) {
      L.text(a, 'q', q); L.text(a, 'ans', ans); L.tone(a, 'ans', ansTone || 'blue');
    };
    var bars = function (pair, all) {
      return '<div class="tagilecoach-a1-br"><span>Kenji</span><i class="tagilecoach-bar red" style="width:' + pair[0] * 12 + 'px"></i><b>' + pair[0] + '</b></div>' +
        '<div class="tagilecoach-a1-br"><span>Juniors</span><i class="tagilecoach-bar green" style="width:' + pair[1] * 12 + 'px"></i><b>' + pair[1] + '</b></div>' +
        '<div class="tagilecoach-cap">' + all + ' bugs fixed in the Sprint</div>';
    };
    var BASE = 'kai kenji q ans';
    S.push({
      level: 'adv', id: 'coaching-grow', title: 'Coaching Conversations with GROW', pillar: 'Coaching', file: 'coaching.md',
      tag: 'Instead of telling, <b>ask</b>: Goal, Reality, Options, Will. The person leaves with a plan they own.',
      code: N.code,
      html:
        G.map(function (g, k) { return L.I('s' + k, 140 + k * 100, 12, '<b>' + g[0] + '</b><small>' + g[1] + '</small>', { w: 84, h: 52, cls: 'tagilecoach-a1-st ' + g[2] }); }).join('') +
        LL.svg(L.W('path', 'M 226 38 L 238 38 M 326 38 L 338 38 M 426 38 L 438 38', { marker: 'none', cls: 'tagilecoach-a1-link' })) +
        L.fig('kai', 18, 90, 'Kai', 'Scrum Master', 'green') +
        L.fig('kenji', 18, 236, 'Kenji', 'tech lead', 'blue') +
        L.I('q', 120, 92, '', { w: 360, cls: 'tagilecoach-bub green' }) +
        L.I('ans', 120, 238, '', { w: 360, cls: 'tagilecoach-bub blue' }) +
        L.I('sit', 500, 80, hd('The situation') + li('Kenji answers every question first.') + li('The juniors have stopped speaking up.') + li('He is tired and works late.'), { w: 280, cls: 'card gray tagilecoach-box' }) +
        L.I('real', 500, 80, hd('Reality · last Sprint') + bars(BEFORE, B_ALL), { w: 280, cls: 'card blue tagilecoach-box' }) +
        L.I('opt', 500, 80, hd('Kenji’s options') + li('Pair on bugs; the junior types') + li('Review a fix instead of writing it') + li('Wait 10 minutes before answering'), { w: 280, cls: 'card amber tagilecoach-box' }) +
        L.I('will', 500, 80, hd('Commitment') + li('Pair on <b>2 bugs</b> this Sprint, junior drives') + li('Check together at the Retro'), { w: 280, cls: 'card purple tagilecoach-box' }) +
        L.I('skill', 500, 80, hd('What Kai did') + li('<b>' + QS + '</b> open questions, <b>' + TIPS + '</b> suggestion') + li('Repeated Kenji’s words back') + li('Waited through silences'), { w: 280, cls: 'card green tagilecoach-box' }) +
        L.I('after', 500, 80, hd('Next Sprint') + bars(AFTER, A_ALL), { w: 280, cls: 'card green tagilecoach-box' }) +
        L.I('def', 120, 350, '✗ Telling → defensive', { w: 220, cls: 'tagilecoach-tag red' }) +
        L.moral('Ask, so the answer belongs to them'),
      steps: [
        { line: N.at('t', 't1'), say: 'Kenji, a strong tech lead, answers every question first. Kai’s first try is to <b>tell</b> him to stop. Kenji gets defensive.', run: function (a) {
          stage(a, -1);
          talk(a, '“Kenji, you should stop answering first in meetings.”', '“I’m only trying to help. Somebody has to.”', 'red');
          L.show(a, BASE + ' sit def');
        }, wait: 4000 },
        { line: N.at('grow'), say: 'Kai switches to a <b>coaching</b> conversation and uses <b>GROW</b>: Goal, Reality, Options, Will.', run: function (a) {
          stage(a, -1);
          talk(a, '“Could we take 20 minutes to think about the team together?”', '“Sure. Coffee?”');
          L.show(a, BASE + ' sit s0 s1 s2 s3', 'path');
        }, wait: 3600 },
        { line: N.at('g'), say: '<b>Goal</b> first: what does Kenji himself want? His goal, in his words, gives energy to the rest.', run: function (a) {
          stage(a, 0);
          talk(a, '“What would a great Sprint look like for you?”', '“The juniors fix bugs without waiting for me. And I go home on time.”');
          L.show(a, BASE + ' sit s0 s1 s2 s3', 'path');
        }, wait: 4000 },
        { line: N.at('r'), say: '<b>Reality</b>: facts, not blame. Kenji fixed <b>11 of 14</b> bugs himself last Sprint. He sees the pattern on his own.', run: function (a) {
          stage(a, 1);
          talk(a, '“What happens now when a bug comes in?”', '“I grab it. It’s faster… so they never learn.”');
          L.show(a, BASE + ' real s0 s1 s2 s3', 'path');
        }, wait: 4000 },
        { line: N.at('o'), say: '<b>Options</b>: ask “what else?” at least twice. The first idea is rarely the best one.', run: function (a) {
          stage(a, 2);
          talk(a, '“What could you try? …What else?”', '“Pair with them. Or only review. Or just wait before I answer.”');
          L.show(a, BASE + ' opt s0 s1 s2 s3', 'path');
        }, wait: 3800 },
        { line: N.at('w'), say: '<b>Will</b>: one concrete step, a time and a check. Kenji chooses it, so he owns it.', run: function (a) {
          stage(a, 3);
          talk(a, '“Which one will you do, and by when?”', '“Pair on two bugs this Sprint, with the junior typing.”', 'purple');
          L.show(a, BASE + ' will s0 s1 s2 s3', 'path');
        }, wait: 3800 },
        { line: N.at('sk', 'sk1', 'sk2', 'sk3'), say: 'The skills behind it: <b>open questions</b>, real listening, reflecting back, and letting silence work. Kai gave only one suggestion.', run: function (a) {
          stage(a, 4);
          talk(a, '“So you want them independent, and you also want your evenings back?”', '“…Yes. Both.”');
          L.show(a, BASE + ' skill s0 s1 s2 s3', 'path');
        }, wait: 4000 },
        { line: N.at('fu', 'fu1'), say: '<b>Follow up</b>. Next Sprint the juniors fixed <b>8 of 13</b> bugs. Kenji reviewed instead of rescuing.', run: function (a) {
          stage(a, 4);
          talk(a, '“How did the pairing go?”', '“Slower at first. Now they ask each other before me.”', 'green');
          L.show(a, BASE + ' after s0 s1 s2 s3', 'path');
        }, wait: 3800 },
        { line: N.at('take', 'take1'), say: 'Coach when the person can find the answer; teach when they lack knowledge. Either way, <b>they own the next step</b>.', run: function (a) {
          stage(a, 4);
          talk(a, '“What would you like to try next?”', '“Let them run the next design talk.”', 'green');
          L.show(a, BASE + ' after s0 s1 s2 s3 moral', 'path');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 8. Flow metrics ======================= */
  (function () {
    var L = K.lesson('a2');
    var N = K.notes('flow-metrics', [
      ['t', '# Flow metrics'],
      ['t1', '- WIP: items started but not finished'],
      ['t2', '- Throughput: items finished per week'],
      ['t3', '- Cycle time: start to finish, per item'],
      ['', ''],
      ['law', '# Little’s Law (averages, stable system)'],
      ['law1', 'Average cycle time = average WIP ÷ average throughput'],
      ['', ''],
      ['wip', '# Limit WIP'],
      ['wip1', '- Fewer items at once → each one finishes sooner'],
      ['', ''],
      ['pct', '# Percentiles, not averages'],
      ['pct1', '- 85th percentile: 85% of items finished within it'],
      ['pct2', '- Watch item age: old items need help'],
      ['', ''],
      ['fc', '# Forecast with ranges'],
      ['fc1', '- Remaining items ÷ throughput range'],
      ['', ''],
      ['take', '# Takeaway'],
      ['take1', '- Stop starting, start finishing']
    ]);
    var WIP = 12, TP = 4, WIP2 = 6;
    var CT = WIP / TP, CT2 = WIP2 / TP;
    var DAYS = [6, 3, 9, 2, 5, 14, 4, 3, 7, 5];
    var SORTED = DAYS.slice().sort(function (x, y) { return x - y; });
    var P85 = SORTED[Math.ceil(0.85 * DAYS.length) - 1];
    var WITHIN = DAYS.filter(function (d) { return d <= P85; }).length;
    var OUT = DAYS.indexOf(Math.max.apply(null, DAYS));
    var LEFT = 20, TP_LO = 3, TP_HI = 6;
    var WK_MID = LEFT / TP, WK_FAST = Math.ceil(LEFT / TP_HI), WK_SLOW = Math.ceil(LEFT / TP_LO);
    if (CT !== 3 || CT2 !== 1.5 || P85 !== 9 || WITHIN !== 9 || OUT !== 5 || WK_MID !== 5 || WK_FAST !== 4 || WK_SLOW !== 7) throw new Error('flow-metrics: data');
    /* tokens: 12 in progress (4 x 3 grid); with the limit, 6 go back to "Ready" */
    var tok = function (k, limited) {
      if (!limited || k < WIP2) return { x: 160 + (k % 4) * 52, y: 110 + Math.floor(k / 4) * 52 };
      var j = k - WIP2; return { x: 36 + (j % 2) * 52, y: 110 + Math.floor(j / 2) * 52 };
    };
    var TK = []; for (var t = 0; t < WIP; t++) TK.push('k' + t);
    var TKS = TK.join(' ');
    var place = function (a, limited) { TK.forEach(function (k, j) { var p = tok(j, limited); L.move(a, k, p.x, p.y); }); };
    var BOARD = 'ready doing done ' + TKS;
    var CX = 60, CB = 330, CPX = 16, CSTEP = 42;
    var DK = DAYS.map(function (d, k) { return 'p' + k; }).join(' ');
    var CHART = 'chart yax ' + DK;
    var DEFS = hd('Three flow metrics') + li('<b>WIP</b>: started, not finished') + li('<b>Throughput</b>: finished per week') + li('<b>Cycle time</b>: start → finish, per item');
    S.push({
      level: 'adv', id: 'flow-metrics', title: 'Flow Metrics: WIP, Throughput, Cycle Time', pillar: 'Metrics', file: 'flow.md',
      tag: 'Fewer items at once means each finishes sooner: <b>Little’s Law</b>, percentiles and honest forecasts.',
      code: N.code,
      html:
        L.I('ready', 20, 60, '<span class="tagilecoach-rl">Ready</span>', { w: 124, h: 220, cls: 'tagilecoach-region gray' }) +
        L.I('doing', 150, 60, '<span class="tagilecoach-rl">In progress</span>', { w: 220, h: 220, cls: 'tagilecoach-region blue' }) +
        L.I('done', 376, 60, '<span class="tagilecoach-rl">Done</span><div class="tagilecoach-big green" style="margin-top:64px">' + TP + '<small>per week</small></div>', { w: 104, h: 220, cls: 'tagilecoach-region green' }) +
        TK.map(function (k, j) { var p = tok(j, false); return L.I(k, p.x, p.y, '#' + (j + 1), { w: 40, h: 40, cls: 'tagilecoach-note blue' }); }).join('') +
        L.I('lim', 160, 290, 'WIP limit: <b>' + WIP2 + '</b>', { w: 200, cls: 'tagilecoach-tag amber' }) +
        L.I('def', 500, 60, DEFS, { w: 280, cls: 'card gray tagilecoach-box' }) +
        L.I('law', 500, 60, hd('Little’s Law') + li('cycle time = WIP ÷ throughput') +
          '<div class="tagilecoach-big red">' + WIP + ' ÷ ' + TP + ' = ' + CT + '<small>weeks per item, on average</small></div>', { w: 280, cls: 'card red tagilecoach-box' }) +
        L.I('law2', 500, 60, hd('Little’s Law · with a limit') + li('cycle time = WIP ÷ throughput') +
          '<div class="tagilecoach-big green">' + WIP2 + ' ÷ ' + TP + ' = ' + CT2 + '<small>weeks per item, on average</small></div>', { w: 280, cls: 'card green tagilecoach-box' }) +
        L.I('chart', 20, 60, '<span class="tagilecoach-rl">Cycle time of the last 10 items (days)</span>', { w: 460, h: 300, cls: 'tagilecoach-region gray' }) +
        L.I('yax', CX - 14, CB, '', { w: 10 * CSTEP + 10, cls: 'tagilecoach-axis' }) +
        DAYS.map(function (d, k) { return L.I('p' + k, CX + k * CSTEP, CB - d * CPX - 8, '<span>' + d + '</span>', { w: 16, h: 16, cls: 'tagilecoach-a2-dot' }); }).join('') +
        L.I('p85', CX - 14, CB - P85 * CPX, '<span>85th percentile: ' + P85 + ' days</span>', { w: 10 * CSTEP + 10, cls: 'tagilecoach-a2-line' }) +
        L.I('pc', 500, 60, hd('What to tell a stakeholder') + li('“A new item usually takes <b>' + P85 + ' days or less</b>.”') + li(WITHIN + ' of ' + DAYS.length + ' recent items finished within ' + P85 + ' days.') + li('An average (' + (K.sum(DAYS) / DAYS.length) + ' days) hides the long tail.'),
          { w: 280, cls: 'card purple tagilecoach-box' }) +
        L.I('age', 500, 60, hd('The 14-day item') + li('Waited 8 days for a vendor’s answer') + li('Nobody saw it age on the board') + li('Fix: show item age; ask about old items at the Daily Scrum'),
          { w: 280, cls: 'card red tagilecoach-box' }) +
        L.I('fc', 500, 60, hd('Forecast · ' + LEFT + ' items left') + li('Average ' + TP + ' a week → about <b>' + WK_MID + ' weeks</b>') +
          li('Weekly throughput ' + TP_LO + '–' + TP_HI + ' → <b>' + WK_FAST + ' to ' + WK_SLOW + ' weeks</b>') + li('Give the range, then update it every week'),
          { w: 280, cls: 'card blue tagilecoach-box' }) +
        L.moral('Stop starting, start finishing'),
      steps: [
        { line: N.at('t', 't1', 't2', 't3'), say: 'Velocity says how much a team finishes. <b>Flow metrics</b> say how long a customer waits. Team Orca has <b>12 items</b> in progress.', run: function (a) {
          place(a, false); L.show(a, BOARD + ' def');
        }, wait: 3800 },
        { line: N.at('t2'), say: 'They finish about <b>4 items a week</b>. That is their throughput.', run: function (a) {
          place(a, false); L.show(a, BOARD + ' def');
          L.send(a, 'k3', 'done', '✓', 'ok');
        }, wait: 3400 },
        { line: N.at('law', 'law1'), say: '<b>Little’s Law</b> links them: 12 items ÷ 4 per week = <b>3 weeks</b> per item, on average. Starting more only makes each item slower.', run: function (a) {
          place(a, false); L.show(a, BOARD + ' law');
        }, wait: 4000 },
        { line: N.at('wip', 'wip1'), say: 'The team agrees a <b>WIP limit of 6</b>: no new item starts until one finishes. Same throughput, so <b>1.5 weeks</b> per item.', run: function (a) {
          place(a, true); L.show(a, BOARD + ' lim law2');
        }, wait: 4000 },
        { line: N.at('t3'), say: 'Now look at each item’s <b>cycle time</b>. Most took 2 to 9 days; one took 14.', run: function (a) {
          L.show(a, CHART + ' def');
        }, wait: 3600 },
        { line: N.at('pct', 'pct1'), say: 'The <b>85th percentile</b> is 9 days: 9 of the 10 items finished within it. That is a far more honest answer than the average.', run: function (a) {
          a.rm(L.id('p' + OUT), 'tagilecoach-a2-out');
          L.show(a, CHART + ' p85 pc');
        }, wait: 4000 },
        { line: N.at('pct2'), say: 'The 14-day item waited for a vendor for 8 days, unseen. Watch <b>item age</b>: an old item is a call for help.', run: function (a) {
          a.add(L.id('p' + OUT), 'tagilecoach-a2-out');
          L.show(a, CHART + ' p85 age');
        }, wait: 3800 },
        { line: N.at('fc', 'fc1'), say: '20 items are left. At 4 a week that is about 5 weeks; with their real range of 3 to 6 a week, say <b>4 to 7 weeks</b>.', run: function (a) {
          a.add(L.id('p' + OUT), 'tagilecoach-a2-out');
          L.show(a, CHART + ' p85 fc');
        }, wait: 4000 },
        { line: N.at('take', 'take1'), say: 'The Scrum Master’s line for flow: <b>stop starting, start finishing</b>.', run: function (a) {
          place(a, true); L.show(a, BOARD + ' lim law2 moral');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 9. Scaling carefully ======================= */
  (function () {
    var L = K.lesson('a3');
    var N = K.notes('scaling-carefully', [
      ['t', '# More people, many more links'],
      ['t1', 'Communication paths = n × (n − 1) ÷ 2'],
      ['', ''],
      ['comp', '# Component teams'],
      ['c1', '- One team per layer: UI, API, data, test'],
      ['c2', '- Every feature crosses all teams: hand-offs, waiting'],
      ['', ''],
      ['feat', '# Feature teams'],
      ['f1', '- Each team builds a whole feature, end to end'],
      ['f2', '- One Product Backlog, one Product Owner'],
      ['f3', '- One integrated Increment every Sprint'],
      ['', ''],
      ['fw', '# Frameworks (check each official guide)'],
      ['fw1', '- Nexus: 3–9 Scrum Teams, a Nexus Integration Team'],
      ['fw2', '- LeSS: one Product Owner and backlog for up to 8 teams'],
      ['fw3', '- SAFe: Agile Release Trains of about 50–125 people'],
      ['', ''],
      ['warn', '# Before you scale'],
      ['w1', '- Does one team already deliver well?'],
      ['w2', '- Can you cut dependencies instead of managing them?'],
      ['', ''],
      ['take', '# Takeaway'],
      ['take1', '- Remove dependencies before adding process']
    ]);
    var paths = function (n) { return n * (n - 1) / 2; };
    var N1 = 7, N2 = 30;
    var P1 = paths(N1), P2 = paths(N2);
    var LAYERS = ['UI', 'API', 'Data', 'Test'];
    var HAND = LAYERS.length - 1;
    if (P1 !== 21 || P2 !== 435 || HAND !== 3) throw new Error('scaling-carefully: data');
    /* chord diagram of n people on a circle, as one inline svg */
    var chords = function (n, r, cls) {
      var cx = r + 8, cy = r + 8, pts = [], d = '';
      for (var k = 0; k < n; k++) { var t = 2 * Math.PI * k / n - Math.PI / 2; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
      for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) d += 'M' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1) + 'L' + pts[j][0].toFixed(1) + ' ' + pts[j][1].toFixed(1);
      var dots = pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (n > 10 ? 4 : 7) + '"/>'; }).join('');
      return '<svg class="tagilecoach-a3-ch ' + cls + '" viewBox="0 0 ' + (2 * r + 16) + ' ' + (2 * r + 16) + '" width="' + (2 * r + 16) + '" height="' + (2 * r + 16) + '" aria-hidden="true"><path d="' + d + '"/>' + dots + '</svg>';
    };
    var TEAMS = [0, 1, 2, 3];
    var TX = function (k) { return 30 + k * 190; };
    /* component teams: one layer each; feature teams: all layers each */
    var team = function (k, feature) {
      var chips = feature ? LAYERS.map(function (l) { return '<span class="chip blue">' + l + '</span>'; }).join('') : '<span class="chip amber">' + LAYERS[k] + ' only</span>';
      return hd('Team ' + (k + 1)) + '<div class="row">' + chips + '</div>';
    };
    var CW = 'h0 h1 h2';
    S.push({
      level: 'adv', id: 'scaling-carefully', title: 'Scaling Carefully', pillar: 'Scaling', file: 'scaling.md',
      tag: 'Links grow much faster than people. Cut <b>dependencies</b> first; add a scaling framework only if you must.',
      code: N.code,
      html:
        LL.svg(L.W('h0', 'M 182 166 L 216 166') + L.W('h1', 'M 372 166 L 406 166') + L.W('h2', 'M 562 166 L 596 166') +
          TEAMS.map(function (k) { return L.W('b' + k, 'M 400 70 L ' + (TX(k) + 76) + ' 126'); }).join('')) +
        L.I('c7', 60, 60, chords(N1, 120, 'green'), {}) +
        L.I('c30', 60, 60, chords(N2, 140, 'red'), {}) +
        L.I('cnt', 420, 90, '', { w: 340, cls: 'card gray tagilecoach-box' }) +
        TEAMS.map(function (k) { return L.I('t' + k, TX(k), 126, '', { w: 152, h: 96, cls: 'card gray tagilecoach-box' }); }).join('') +
        L.I('feat', 30, 240, 'Feature “Reorder button” needs <b>all 4 teams</b> → ' + HAND + ' hand-offs, each one a wait', { w: 740, cls: 'tagilecoach-tag red' }) +
        L.I('feat2', 30, 240, 'Feature “Reorder button” → <b>Team 2 alone</b>, start to finish', { w: 740, cls: 'tagilecoach-tag green' }) +
        L.I('pb', 250, 40, 'One Product Backlog · PO: <b>Mika</b>', { w: 300, cls: 'tagilecoach-tag purple' }) +
        L.I('coord', 30, 290, hd('Light coordination') + '<div class="row"><span class="chip green">one Definition of Done</span><span class="chip green">one integrated Increment</span><span class="chip green">reps meet when needed</span></div>',
          { w: 740, cls: 'card green tagilecoach-box' }) +
        L.I('fw', 30, 270, '<div class="tagilecoach-a3-fw"><div><b>Nexus</b><small>3–9 Scrum Teams · Nexus Integration Team</small></div>' +
          '<div><b>LeSS</b><small>one PO, one backlog · up to 8 teams</small></div><div><b>SAFe</b><small>Agile Release Train · about 50–125 people</small></div></div>',
          { w: 740, cls: 'card blue tagilecoach-box' }) +
        L.I('chk', 420, 60, hd('Before you scale, ask') + li('Does <b>one</b> team already deliver a Done Increment?', 'tagilecoach-no') +
          li('Can we remove a dependency instead of managing it?') + li('Would fewer, better people be faster?'), { w: 340, cls: 'card amber tagilecoach-box' }) +
        L.moral('Remove dependencies before adding process'),
      steps: [
        { line: N.at('t', 't1'), say: 'One team of 7 has <b>21</b> communication paths. Everyone can still talk to everyone.', run: function (a) {
          L.text(a, 'cnt', hd('Communication paths') + li('n × (n − 1) ÷ 2') + '<div class="tagilecoach-big green">' + N1 + ' people → ' + P1 + '</div>');
          L.show(a, 'c7 cnt');
        }, wait: 3600 },
        { line: N.at('t1'), say: 'Grow to 30 people as one group and it becomes <b>435</b> paths. People ×4, links ×20. That is why big groups slow down.', run: function (a) {
          L.text(a, 'cnt', hd('Communication paths') + li('n × (n − 1) ÷ 2') + '<div class="tagilecoach-big red">' + N2 + ' people → ' + P2 + '</div>');
          L.show(a, 'c30 cnt');
        }, wait: 4000 },
        { line: N.at('comp', 'c1', 'c2'), say: 'So they split into four teams, one per layer: <b>component teams</b>. Now every feature crosses all four, with three hand-offs.', run: function (a) {
          TEAMS.forEach(function (k) { L.text(a, 't' + k, team(k, false)); }); L.tone(a, 't0 t1 t2 t3', 'amber');
          L.show(a, 't0 t1 t2 t3 feat', CW);
        }, wait: 4000 },
        { line: N.at('feat', 'f1'), say: '<b>Feature teams</b> hold every skill they need. A feature stays in one team from start to finish: no hand-offs.', run: function (a) {
          TEAMS.forEach(function (k) { L.text(a, 't' + k, team(k, true)); }); L.tone(a, 't0 t1 t2 t3', 'blue');
          L.show(a, 't0 t1 t2 t3 feat2');
          L.flash(a, 't1');
        }, wait: 3800 },
        { line: N.at('f2'), say: 'All four teams pull from <b>one Product Backlog</b> with one Product Owner, so they work on one product, not four.', run: function (a) {
          TEAMS.forEach(function (k) { L.text(a, 't' + k, team(k, true)); }); L.tone(a, 't0 t1 t2 t3', 'blue');
          L.show(a, 'pb t0 t1 t2 t3 feat2', 'b0 b1 b2 b3');
        }, wait: 3800 },
        { line: N.at('f3'), say: 'Keep coordination <b>light</b>: one Definition of Done, one integrated Increment each Sprint, and team members meet when they need to.', run: function (a) {
          TEAMS.forEach(function (k) { L.text(a, 't' + k, team(k, true)); }); L.tone(a, 't0 t1 t2 t3', 'blue');
          L.show(a, 'pb t0 t1 t2 t3 coord', 'b0 b1 b2 b3');
        }, wait: 3800 },
        { line: N.at('fw', 'fw1', 'fw2', 'fw3'), say: 'If you need more structure, frameworks exist: <b>Nexus</b>, <b>LeSS</b>, <b>SAFe</b>. They differ a lot in how much they add; read each official guide.', run: function (a) {
          TEAMS.forEach(function (k) { L.text(a, 't' + k, team(k, true)); }); L.tone(a, 't0 t1 t2 t3', 'blue');
          L.show(a, 'pb t0 t1 t2 t3 fw', 'b0 b1 b2 b3');
        }, wait: 4200 },
        { line: N.at('warn', 'w1', 'w2'), say: 'Scaling a team that cannot yet deliver only multiplies its problems. A Scrum Master asks these questions <b>before</b> anyone buys a framework.', run: function (a) {
          L.text(a, 'cnt', hd('Communication paths') + li('n × (n − 1) ÷ 2') + '<div class="tagilecoach-big red">' + N2 + ' people → ' + P2 + '</div>');
          L.show(a, 'c30 chk');
        }, wait: 4000 },
        { line: N.at('take', 'take1'), say: 'The best scaling move is often fewer dependencies, not more meetings: <b>descale</b> before you scale.', run: function (a) {
          TEAMS.forEach(function (k) { L.text(a, 't' + k, team(k, true)); }); L.tone(a, 't0 t1 t2 t3', 'blue');
          L.show(a, 'pb t0 t1 t2 t3 feat2 moral', 'b0 b1 b2 b3');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'coaching-grow': {
      facts: [
        ['GROW', 'Goal, Reality, Options, Will: a coaching structure made popular by John Whitmore'],
        ['Open question', 'Starts with what or how and cannot be answered yes or no'],
        ['Reflecting', 'Saying back what you heard so the person hears it too'],
        ['Coach vs teach', 'Coach when the answer is in the person; teach when knowledge is missing']
      ],
      pitfalls: ['Leading questions that hide advice: “Don’t you think you should…?”', 'Skipping Reality and jumping to solutions.', 'No follow-up, so the commitment fades.'],
      uses: ['One-to-one talks with a tech lead or Product Owner.', 'Helping a team choose its own Retro action.'],
      interview: [{ q: 'How do you coach someone who does not want to be coached?', a: 'Ask permission and start from their own goal. If they still do not want it, respect that and serve them in another stance, such as teaching or facilitating.' }]
    },
    'flow-metrics': {
      facts: [
        ['Little’s Law', 'Average cycle time = average WIP ÷ average throughput, for a stable system'],
        ['85th percentile', 'The value that 85% of items finished within'],
        ['Item age', 'How long an unfinished item has been in progress'],
        ['WIP limit', 'A cap on items in progress; new work starts only when something finishes']
      ],
      pitfalls: ['Using averages for promises when cycle times have a long tail.', 'Setting a WIP limit and ignoring it when busy.', 'Comparing teams on throughput when their items differ in size.'],
      uses: ['Answering “when will it be done?” with a range.', 'Spotting stuck items at the Daily Scrum.'],
      interview: [{ q: 'The team has 20 items in progress and finishes 5 a week. What is the average cycle time, and how could you cut it?', a: 'About 4 weeks (20 ÷ 5). Lower the WIP: finish items before starting new ones, swarm on old items and remove blockers.' }]
    },
    'scaling-carefully': {
      facts: [
        ['Communication paths', 'n × (n − 1) ÷ 2: 7 people have 21, 30 people have 435'],
        ['Feature team', 'A cross-functional team that delivers whole features end to end'],
        ['Nexus', 'Scrum.org framework for about 3–9 Scrum Teams on one product'],
        ['LeSS / SAFe', 'LeSS: one PO and backlog for up to 8 teams; SAFe: Agile Release Trains of about 50–125 people']
      ],
      pitfalls: ['Buying a framework to fix one team that does not deliver.', 'Component teams with a central integration phase at the end.', 'Several Product Owners each with their own backlog for one product.'],
      uses: ['Splitting a growing team into feature teams.', 'Agreeing one shared Definition of Done across teams.'],
      interview: [{ q: 'Leaders want to “scale agile” to 12 teams next quarter. What do you ask first?', a: 'Whether the existing teams already deliver a Done Increment, which dependencies could be removed, and what problem scaling should solve. Then pick the lightest structure that solves it.' }]
    }
  });
})();
