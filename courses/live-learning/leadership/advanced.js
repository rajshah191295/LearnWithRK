/* Leadership & Strategy track — Advanced lessons (level 'adv'): leading change (Kotter's 8 steps),
 * strategy basics (where to play, how to win), influence & organisational politics.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: advanced.css (every class and id prefixed ld3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('leadership ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var cls = function (a, list, c, on) { list.forEach(function (id, k) { if (on(k)) a.add(id, c); else a.rm(id, c); }); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for managers ---- */
  var FIG = '<svg class="ld3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ld3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="ld3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="ld3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ld3-eye" cx="27" cy="18.5" r="1.8"/><circle class="ld3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ld3-mo ld3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ld3-mo ld3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ld3-mo ld3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  /* small figure (44 px) for charts */
  var fig = function (id, x, y, name, role, c) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 44, cls: 'ld3-fig ' + (c || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'ld3-hap ld3-sad'); if (m) a.add(id, 'ld3-' + m); };
  /* a tiny team member icon */
  var MINI = '<svg viewBox="0 0 20 24" aria-hidden="true"><circle cx="10" cy="6.5" r="5"/><path d="M1.5 24 C1.5 16 5 13 10 13 C15 13 18.5 16 18.5 24 Z"/></svg>';

  var S = [];

  /* ======================= 1. Leading change (Kotter) ======================= */
  var lcCode = [
    '# Kotter’s 8 steps for leading change',
    '1. Create a sense of urgency',
    '2. Build a guiding coalition',
    '3. Form a strategic vision',
    '4. Enlist a volunteer army',
    '5. Remove barriers to action',
    '6. Generate short-term wins',
    '7. Sustain acceleration',
    '8. Institute change (make it stick)',
    '',
    '# Why change efforts often fail',
    '- No urgency: “we are fine as we are”',
    '- Change announced, never explained',
    '- Declaring victory too early',
    '',
    '# People move at different speeds',
    '- Early adopters, a middle majority, sceptics',
    '- Listen to resistance: it often holds information',
    '',
    '# Tip',
    '- Most of the work is steps 1–4, before any launch'
  ];
  var lcAt = finder(lcCode, 'leading-change');
  /* the 8 stairs: [short name, tone] — blue: create the climate, green: engage & enable, purple: sustain */
  var LC_ST = [
    ['Urgency', 'blue'], ['Guiding coalition', 'blue'], ['Vision', 'blue'],
    ['Volunteer army', 'green'], ['Remove barriers', 'green'], ['Short-term wins', 'green'],
    ['Sustain acceleration', 'purple'], ['Make it stick', 'purple']
  ];
  var LC_TEAM = 20;
  /* people on board after each of the 10 steps (fixed data) */
  var LC_ON = [1, 2, 4, 6, 9, 12, 15, 18, 19, 19];
  var LC_PILOT = { before: 3.0, after: 1.2, rival: 1.0 };
  (function () {
    for (var k = 1; k < LC_ON.length; k++) if (LC_ON[k] < LC_ON[k - 1]) throw new Error('leading-change: adoption data');
    if (LC_ON[LC_ON.length - 1] > LC_TEAM || LC_ST.length !== 8) throw new Error('leading-change: team data');
    if (!(LC_PILOT.after < LC_PILOT.before && LC_PILOT.rival < LC_PILOT.before)) throw new Error('leading-change: pilot data');
  })();
  var LC_STAIRS = ids('c1-s', 8);
  var LC_ALL = ['c1-strip', 'c1-side', 'c1-team', 'c1-cnt', 'c1-leg', 'c1-bub', 'c1-moral'].concat(LC_STAIRS);
  var LC_BASE = 'c1-strip c1-side c1-team c1-cnt c1-leg ' + LC_STAIRS.join(' ');
  /* stair state: k < now done, k === now current */
  var lcStairs = function (a, now) {
    cls(a, LC_STAIRS, 'ld3-done', function (k) { return k < now; });
    cls(a, LC_STAIRS, 'ld3-now', function (k) { return k === now; });
  };
  var lcTeam = function (a, step) {
    var on = LC_ON[step];
    range(LC_TEAM).forEach(function (k) {
      var id = 'c1-p' + k;
      a.rm(id, 'ld3-on ld3-core ld3-doubt');
      if (k < on) a.add(id, 'ld3-on');
      if (step >= 2 && k < 4) a.add(id, 'ld3-core');
      if (step === 9 && k === LC_TEAM - 1) a.add(id, 'ld3-doubt');
    });
    a.text('c1-cnt', '<b>' + on + '</b> / ' + LC_TEAM + ' on board');
    tone(a, 'c1-cnt', on >= 18 ? 'green' : on >= 9 ? 'amber' : 'gray');
  };
  var lcSide = function (a, hd, body) { a.text('c1-side', '<div class="hd">' + hd + '</div>' + body); };
  var li = function (t, c) { return '<div class="ld3-li' + (c ? ' ' + c : '') + '">' + t + '</div>'; };
  var lcStep = function (now, hd, body) {
    return function (a) {
      lcStairs(a, now); lcSide(a, hd, body); lcTeam(a, now + 1);
      paint(a, LC_ALL, LC_BASE);
    };
  };
  S.push({
    level: 'adv', id: 'leading-change', title: 'Leading Change (Kotter’s 8 Steps)', pillar: 'Change', file: 'leading-change.md',
    tag: 'Big change rarely fails on the plan — it fails on <b>people</b>. Kotter’s 8 steps bring them with you.',
    code: lcCode.join('\n'),
    html: I('c1-strip', 20, 14, '<b>ShopCo support</b> · 20 people moving from shared email to a ticket system', { w: 600, cls: 'ld3-strip hidden' }) +
      LC_ST.map(function (s, k) {
        return I('c1-s' + k, 20 + k * 24, 356 - k * 40, '<b>' + (k + 1) + '</b><span>' + s[0] + '</span>', { w: 214, h: 34, cls: 'ld3-stair ' + s[1] + ' hidden' });
      }).join('') +
      I('c1-leg', 262, 356, '<span class="blue">● climate</span><span class="green">● engage</span><span class="purple">● sustain</span>', { w: 160, cls: 'ld3-leg hidden' }) +
      I('c1-side', 446, 62, '', { w: 334, cls: 'card gray ld3-side hidden' }) +
      I('c1-team', 446, 262, range(LC_TEAM).map(function (k) { return '<i id="c1-p' + k + '" class="ld3-mini">' + MINI + '</i>'; }).join(''), { w: 334, cls: 'ld3-team hidden' }) +
      I('c1-cnt', 516, 348, '', { w: 194, cls: 'ld3-tag gray hidden' }) +
      I('c1-bub', 446, 340, '<b>Sceptic:</b> “What about complex cases? We need notes.”', { w: 334, cls: 'ld3-bub ld3-up amber hidden' }) +
      moral('c1-moral', 'Urgency first, early wins, then anchor it in how we work'),
    steps: [
      { line: lcAt('# Kotter', '- Most of the work'), say: 'Maya leads a support team of 20. Customers wait too long. She wants a new ticket system — but a tool alone changes nothing. People do.', run: function (a) {
        lcStairs(a, -1); lcTeam(a, 0);
        lcSide(a, 'The situation', li('Customers wait <b>' + LC_PILOT.before.toFixed(1) + ' days</b> for a reply.') + li('Maya wants one shared ticket queue.') + li('Kotter: 8 steps, roughly in order.'));
        paint(a, LC_ALL, LC_BASE);
      }, wait: 3800 },
      { line: lcAt('1. Create'), say: '<b>Step 1 · urgency.</b> Share honest facts, not panic: why staying the same is riskier than changing.', run: lcStep(0, '1 · Create urgency',
        li('Our reply time: <b>' + LC_PILOT.before.toFixed(1) + ' days</b>; rivals: <b>' + LC_PILOT.rival.toFixed(1) + ' day</b>.') + li('Two key clients complained this month.') + li('Show the data and real customer quotes.')), wait: 3800 },
      { line: lcAt('2. Build'), say: '<b>Step 2 · coalition.</b> A small group with authority, skill and trust — including a respected senior agent.', run: lcStep(1, '2 · Guiding coalition',
        li('Maya (lead) + Ken, a trusted senior agent') + li('Sara from IT · one team lead') + li('Mix: <b>authority</b>, <b>expertise</b>, <b>credibility</b>')), wait: 3800 },
      { line: lcAt('3. Form'), say: '<b>Step 3 · vision.</b> A picture of the future short enough to say in a minute.', run: lcStep(2, '3 · Vision',
        '<div class="ld3-quote">“Every customer gets a real answer within one day.”</div>' + li('Clear, short, easy to repeat') + li('Says <b>why</b>, not just which tool')), wait: 3800 },
      { line: lcAt('4. Enlist'), say: '<b>Step 4 · volunteers.</b> Explain it many times, invite questions and let people opt in as champions.', run: lcStep(3, '4 · Volunteer army',
        li('Team meeting + open Q&amp;A, then repeat in 1:1s') + li('6 champions volunteer to try it first') + li('Communicate 10× more than feels needed')), wait: 3800 },
      { line: lcAt('5. Remove'), say: '<b>Step 5 · barriers.</b> Remove what makes the new way hard: rules, time, skills.', run: lcStep(4, '5 · Remove barriers',
        li('Old rule: a lead approves every reply → dropped for simple tickets', 'ld3-x') + li('Training hours put in the rota') + li('Ken answers questions on the floor')), wait: 3800 },
      { line: lcAt('6. Generate'), say: '<b>Step 6 · quick wins.</b> A visible, honest win in weeks — and celebrate the people behind it.', run: lcStep(5, '6 · Short-term wins',
        '<div class="ld3-bars"><span>before</span><i style="width:' + Math.round(LC_PILOT.before / 3 * 180) + 'px" class="red"></i><b>' + LC_PILOT.before.toFixed(1) + ' d</b>' +
        '<span>pilot</span><i style="width:' + Math.round(LC_PILOT.after / 3 * 180) + 'px" class="green"></i><b>' + LC_PILOT.after.toFixed(1) + ' d</b></div>' +
        li('Pilot group reply time after 4 weeks') + li('Thank the champions by name')), wait: 3800 },
      { line: lcAt('7. Sustain', '- Declaring victory'), say: '<b>Step 7 · keep going.</b> Don’t declare victory early — use the credibility to fix the next problems.', run: lcStep(6, '7 · Sustain acceleration',
        li('Roll out to the whole team') + li('Next: handovers, reporting, self-service') + li('✗ “Done!” after the pilot → old habits return', 'ld3-x')), wait: 3800 },
      { line: lcAt('8. Institute'), say: '<b>Step 8 · make it stick.</b> Put it into hiring, onboarding, metrics and promotions — “how we work here”.', run: lcStep(7, '8 · Make it stick',
        li('New hires learn the tool in week 1') + li('Reply time in every monthly review') + li('Champions become team leads')), wait: 3800 },
      { line: lcAt('- Early adopters', '- Listen to resistance'), say: 'One sceptic remains. Don’t push harder — <b>listen</b>. Their worry about complex cases improves the system.', run: function (a) {
        lcStairs(a, 8); lcTeam(a, 9);
        lcSide(a, 'Resistance is information', li('People adopt at different speeds') + li('Ask: “What would make this work for you?”') + li('Fix: notes field for complex tickets'));
        paint(a, LC_ALL, LC_BASE.replace(' c1-cnt c1-leg', '') + ' c1-bub c1-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Strategy basics ======================= */
  var sbCode = [
    '# Strategy = choices, not a wish list',
    'A strategy is a set of choices to win',
    'A goal (“grow 20%”) is not a strategy',
    '',
    '# Playing to Win (Lafley & Martin)',
    '1. Winning aspiration · what does winning mean?',
    '2. Where to play · customers, regions, channels',
    '3. How to win · why customers choose us',
    '4. Capabilities · what we must be great at',
    '5. Management systems · measures and routines',
    '',
    '# Rumelt’s kernel of good strategy',
    '- Diagnosis · what is really going on?',
    '- Guiding policy · our overall approach',
    '- Coherent actions · steps that fit together',
    '',
    '# Test your strategy',
    '- Saying no: what will we NOT do?',
    '- Is the opposite also sensible? Then it is a real choice'
  ];
  var sbAt = finder(sbCode, 'strategy-basics');
  var SB_CAS = [
    ['Winning aspiration', 'what winning means'],
    ['Where to play', 'which customers'],
    ['How to win', 'why they pick us'],
    ['Capabilities', 'what we must be great at'],
    ['Management systems', 'measures & routines']
  ];
  /* candidate segments: [name, market size 1-5, our fit 1-5] — score = size × fit */
  var SB_SEG = [
    ['Freelancers', 4, 3], ['Small shops', 4, 5], ['Cafés & restaurants', 3, 5],
    ['Mid-size firms', 5, 1], ['Overseas markets', 4, 2], ['Non-profits', 2, 3]
  ];
  var sbScore = SB_SEG.map(function (s) { return s[1] * s[2]; });
  var SB_PLAY = [1, 2];   /* the two segments we choose */
  (function () {
    var top = sbScore.map(function (v, k) { return [v, k]; }).sort(function (x, y) { return y[0] - x[0]; });
    if (top[0][1] !== SB_PLAY[0] || top[1][1] !== SB_PLAY[1] || top[1][0] <= top[2][0]) throw new Error('strategy-basics: segment data');
  })();
  /* positioning map: [name, price 0-10, ease of setup 0-10] */
  var SB_RIV = [['BigBooks', 8, 3], ['CheapCalc', 2, 2], ['ProLedger', 7, 7]];
  var SB_US = ['LedgerLite', 3, 9];
  (function () {
    SB_RIV.forEach(function (r) { if (r[1] < 5 && r[2] > 5) throw new Error('strategy-basics: map data'); });
    if (!(SB_US[1] < 5 && SB_US[2] > 5)) throw new Error('strategy-basics: map data');
  })();
  var MAP = { x: 300, y: 70, w: 450, h: 262 };
  var mx = function (p) { return Math.round(MAP.x + 20 + p / 10 * (MAP.w - 40)); };
  var my = function (e) { return Math.round(MAP.y + MAP.h - 24 - e / 10 * (MAP.h - 48)); };
  var SB_CASID = ids('c2-c', 5), SB_SEGID = ids('c2-g', 6);
  var SB_ALL = ['c2-strip', 'c2-goal', 'c2-bad', 'c2-good', 'c2-asp', 'c2-wtp', 'c2-map', 'c2-us', 'c2-htw', 'c2-cap', 'c2-sys',
    'c2-k0', 'c2-k1', 'c2-k2', 'c2-test', 'c2-moral'].concat(SB_CASID, SB_SEGID, ids('c2-r', SB_RIV.length));
  var SB_CAS_ON = SB_CASID.join(' ');
  var sbCas = function (a, now) {
    cls(a, SB_CASID, 'ld3-done', function (k) { return k < now; });
    cls(a, SB_CASID, 'ld3-now', function (k) { return k === now; });
    a.rm('c2-a0 c2-a1', 'drawn');
  };
  var sbSegs = function (a, chosen) {
    SB_SEGID.forEach(function (id, k) {
      var pick = SB_PLAY.indexOf(k) !== -1;
      a.rm(id, 'ld3-pick ld3-no');
      if (chosen) a.add(id, pick ? 'ld3-pick' : 'ld3-no');
    });
  };
  var card = function (id, x, y, w, c, html) { return I(id, x, y, html, { w: w, cls: 'card ' + c + ' ld3-side hidden' }); };
  S.push({
    level: 'adv', id: 'strategy-basics', title: 'Strategy Basics: Where to Play, How to Win', pillar: 'Strategy', file: 'strategy.md',
    tag: 'Strategy is a set of <b>choices</b>: where you will play, how you will win — and what you will not do.',
    code: sbCode.join('\n'),
    html: svg(wire('c2-a0', 'M 530 150 L 530 168', {}) + wire('c2-a1', 'M 530 254 L 530 272', {})) +
      I('c2-strip', 20, 14, '<b>LedgerLite</b> · a simple bookkeeping app with three bigger rivals', { w: 600, cls: 'ld3-strip hidden' }) +
      SB_CAS.map(function (c, k) {
        return I('c2-c' + k, 20, 62 + k * 62, '<b>' + (k + 1) + '</b><span>' + c[0] + '<small>' + c[1] + '</small></span>', { w: 240, h: 52, cls: 'ld3-cas purple hidden' });
      }).join('') +
      /* step 1: a goal is not a strategy */
      I('c2-goal', 300, 90, '<small>Plan for next year</small><b>Goal: grow revenue 20%</b>', { w: 440, cls: 'ld3-big gray hidden' }) +
      I('c2-bad', 300, 196, '✗ no choices yet → a wish, not a strategy', { w: 440, cls: 'ld3-tag red hidden' }) +
      I('c2-good', 300, 246, '✓ strategy = choices that make winning likely', { w: 440, cls: 'ld3-tag green hidden' }) +
      card('c2-asp', 300, 90, 450, 'purple', '<div class="hd">1 · Winning aspiration</div><div class="ld3-quote">“Be the first-choice bookkeeping app for small independent shops in our region.”</div>' +
        li('Specific enough to guide choices') + li('Winning = customers choose us, not just “growth”')) +
      SB_SEG.map(function (s, k) {
        var c = k % 3, r = Math.floor(k / 3);
        return I('c2-g' + k, 290 + c * 164, 68 + r * 112, '<b>' + s[0] + '</b><small>size ' + s[1] + ' × fit ' + s[2] + ' = <em>' + sbScore[k] + '</em></small>' +
          '<i class="ld3-sbar"><i style="width:' + Math.round(sbScore[k] / 25 * 100) + '%"></i></i><span class="ld3-stamp">PLAY</span><span class="ld3-stamp ld3-nost">not now</span>', { w: 152, h: 98, cls: 'ld3-seg hidden' });
      }).join('') +
      I('c2-wtp', 290, 300, 'Where to play: small shops + cafés. Saying <b>no</b> to the rest frees focus.', { w: 480, cls: 'ld3-tag green hidden' }) +
      /* step 5: positioning map */
      I('c2-map', MAP.x, MAP.y, '<span class="ld3-ax ld3-axx">price: low → high</span><span class="ld3-ax ld3-axy">ease of setup ↑</span><i class="ld3-gap"></i>', { w: MAP.w, h: MAP.h, cls: 'ld3-map hidden' }) +
      SB_RIV.map(function (r, k) { return I('c2-r' + k, mx(r[1]) - 50, my(r[2]) - 12, r[0], { w: 100, cls: 'ld3-dot gray hidden' }); }).join('') +
      I('c2-us', mx(SB_US[1]) - 56, my(SB_US[2]) - 12, SB_US[0], { w: 112, cls: 'ld3-dot green ld3-us hidden' }) +
      I('c2-htw', 300, 360, 'How to win: the easiest, affordable choice for shops', { w: 450, cls: 'ld3-tag green hidden' }) +
      card('c2-cap', 300, 80, 450, 'blue', '<div class="hd">4 · Capabilities we must be great at</div>' +
        li('<b>10-minute setup</b> · guided, no accountant needed') + li('<b>Shop-ready</b> · imports from tills and the bank') + li('<b>Friendly support</b> · real people, local language') +
        li('✗ Not needed: payroll for 500 staff, multi-country tax', 'ld3-x')) +
      card('c2-sys', 300, 80, 450, 'amber', '<div class="hd">5 · Management systems</div>' +
        li('Measure: median setup time &lt; 10 min') + li('Measure: shops won per month · churn &lt; 2%') + li('Routine: monthly strategy review with the team') + li('Budget follows the choices, not old habits')) +
      /* step 8: Rumelt's kernel */
      card('c2-k0', 300, 64, 460, 'red', '<div class="hd">Diagnosis</div><div class="ld3-p">Small shops find bookkeeping tools too hard; big rivals chase larger firms.</div>') +
      card('c2-k1', 300, 170, 460, 'purple', '<div class="hd">Guiding policy</div><div class="ld3-p">Win small shops by being the easiest tool to start and keep using.</div>') +
      card('c2-k2', 300, 276, 460, 'green', '<div class="hd">Coherent actions</div><div class="ld3-p">10-min setup · till import · shop-friendly price · local support</div>') +
      card('c2-test', 300, 80, 460, 'gray', '<div class="hd">Is the opposite also sensible?</div>' +
        li('“Focus on small shops” ↔ “focus on big firms” → both sensible → <b>a real choice</b> ✓', 'ld3-ok') +
        li('“We put customers first” ↔ “we ignore customers” → absurd → <b>not a choice</b>', 'ld3-x') +
        li('Write down what you will <b>not</b> do — and stick to it')) +
      moral('c2-moral', 'Choose where to play and how to win — and say no to the rest'),
    steps: [
      { line: sbAt('A strategy is', 'A goal'), say: 'LedgerLite’s plan says “grow 20%”. That is a <b>goal</b>. A strategy says <b>how</b> — through choices.', run: function (a) {
        sbCas(a, -1); sbSegs(a, false);
        paint(a, SB_ALL, 'c2-strip c2-goal c2-bad c2-good');
      }, wait: 3800 },
      { line: sbAt('# Playing to Win', '1. Winning'), say: '<b>Playing to Win</b> is a cascade of five linked choices. First: what does <b>winning</b> mean for us?', run: function (a) {
        sbCas(a, 0); sbSegs(a, false);
        paint(a, SB_ALL, 'c2-strip c2-asp ' + SB_CAS_ON);
      }, wait: 4000 },
      { line: sbAt('2. Where to play'), say: '<b>Where to play:</b> list the options and score each one — market size × how well we fit.', run: function (a) {
        sbCas(a, 1); sbSegs(a, false);
        paint(a, SB_ALL, 'c2-strip ' + SB_CAS_ON + ' ' + SB_SEGID.join(' '));
      }, wait: 4000 },
      { line: sbAt('2. Where to play', '- Saying no'), say: 'Choose the two best fits — small shops (' + sbScore[1] + ') and cafés (' + sbScore[2] + '). The hard part is saying <b>no</b> to the others.', run: function (a) {
        sbCas(a, 1); sbSegs(a, true);
        paint(a, SB_ALL, 'c2-strip c2-wtp ' + SB_CAS_ON + ' ' + SB_SEGID.join(' '));
      }, wait: 4200 },
      { line: sbAt('3. How to win'), say: '<b>How to win:</b> why will those customers choose us? The map shows an empty space: easy <b>and</b> affordable.', run: function (a) {
        sbCas(a, 2); sbSegs(a, true);
        paint(a, SB_ALL, 'c2-strip c2-map c2-us c2-htw ' + SB_CAS_ON + ' ' + ids('c2-r', SB_RIV.length).join(' '));
      }, wait: 4200 },
      { line: sbAt('4. Capabilities'), say: '<b>Capabilities:</b> what must we be great at to win there? Also: what can we stop doing?', run: function (a) {
        sbCas(a, 3); sbSegs(a, true);
        paint(a, SB_ALL, 'c2-strip c2-cap ' + SB_CAS_ON);
      }, wait: 4000 },
      { line: sbAt('5. Management'), say: '<b>Management systems:</b> measures, routines and budgets that keep the choices alive every month.', run: function (a) {
        sbCas(a, 4); sbSegs(a, true);
        paint(a, SB_ALL, 'c2-strip c2-sys ' + SB_CAS_ON);
      }, wait: 4000 },
      { line: sbAt('# Rumelt', '- Diagnosis', '- Guiding', '- Coherent'), say: 'Rumelt’s <b>kernel</b> checks the logic: an honest diagnosis, one guiding policy, and actions that fit together.', run: function (a) {
        sbCas(a, 5); sbSegs(a, true);
        a.draw('c2-a0 c2-a1');
        paint(a, SB_ALL, 'c2-strip c2-k0 c2-k1 c2-k2 ' + SB_CAS_ON);
      }, wait: 4400 },
      { line: sbAt('- Is the opposite', '- Saying no'), say: 'A quick test: if the <b>opposite</b> of your choice is also sensible, you have made a real choice.', run: function (a) {
        sbCas(a, 5); sbSegs(a, true);
        paint(a, SB_ALL, 'c2-strip c2-test c2-moral ' + SB_CAS_ON);
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Influence & organisational politics ======================= */
  var ipCode = [
    '# Politics = how decisions really get made',
    'Every organisation has a formal and an informal map',
    'Ignoring politics does not make it go away',
    '',
    '# Sources of power (French & Raven)',
    '- Positional: legitimate, reward, coercive',
    '- Personal: expert, referent (people trust you)',
    '- Leaders gain most from expert + referent',
    '',
    '# Map stakeholders: power × interest',
    '- High power, high interest → manage closely',
    '- High power, low interest → keep satisfied',
    '- Low power, high interest → keep informed',
    '- Low power, low interest → monitor',
    '',
    '# Build alliances',
    '- Talk 1:1 before the big meeting',
    '- Build relationships before you need them',
    '',
    '# Healthy vs unhealthy politics',
    '✓ Share credit, keep promises, be open',
    '✗ Gossip, hidden agendas, taking credit'
  ];
  var ipAt = finder(ipCode, 'influence-politics');
  /* people: key -> [name, role, x, y, tone] (top-left of a 44 px figure) */
  var IP_P = {
    L: ['Lena', 'VP product', 368, 36, 'amber'],
    B: ['Bo', 'finance partner', 90, 36, 'gray'],
    O: ['Omar', 'payments mgr', 170, 160, 'blue'],
    H: ['Hana', 'search mgr', 368, 160, 'blue'],
    D: ['Dev', 'design lead · you', 566, 160, 'green'],
    R: ['Rosa', 'senior engineer', 170, 284, 'blue'],
    K: ['Kai', 'engineer', 368, 284, 'blue'],
    M: ['Mei', 'designer', 566, 284, 'green']
  };
  var IP_KEYS = 'LBOHDRKM'.split('');
  var IP_FORMAL = [['L', 'O'], ['L', 'H'], ['L', 'D'], ['O', 'R'], ['H', 'K'], ['D', 'M']];
  /* who goes to whom for advice (informal network) */
  var IP_INF = [['R', 'K'], ['R', 'H'], ['R', 'M'], ['R', 'L'], ['K', 'M'], ['B', 'L']];
  var ipDeg = {};
  IP_INF.forEach(function (e) { ipDeg[e[0]] = (ipDeg[e[0]] || 0) + 1; ipDeg[e[1]] = (ipDeg[e[1]] || 0) + 1; });
  (function () {
    IP_KEYS.forEach(function (k) { if (k !== 'R' && (ipDeg[k] || 0) >= ipDeg.R) throw new Error('influence-politics: network data'); });
  })();
  /* Dev's power profile, 0-5 */
  var IP_POW = [['legitimate', 2, 'pos'], ['reward', 1, 'pos'], ['coercive', 0, 'pos'], ['expert', 4, 'per'], ['referent', 4, 'per']];
  var ipSum = function (g) { return IP_POW.filter(function (p) { return p[2] === g; }).reduce(function (s, p) { return s + p[1]; }, 0); };
  var IP_POS = ipSum('pos'), IP_PER = ipSum('per');
  if (IP_POS !== 3 || IP_PER !== 8) throw new Error('influence-politics: power data');
  /* stakeholders: [name, power 1-5, interest 1-5] — high means >= 3 */
  var IP_STK = [['Lena', 5, 4], ['Rosa', 4, 5], ['Hana', 4, 4], ['Omar', 4, 2], ['Bo', 4, 1], ['Mei', 2, 5], ['Kai', 2, 3], ['Ops desk', 1, 2]];
  var ipQ = function (s) { return (s[1] >= 3 ? 'H' : 'L') + (s[2] >= 3 ? 'H' : 'L'); };
  var IP_QN = { HH: 0, HL: 0, LH: 0, LL: 0 };
  IP_STK.forEach(function (s) { IP_QN[ipQ(s)]++; });
  if (IP_QN.HH !== 3 || IP_QN.HL !== 2 || IP_QN.LH !== 2 || IP_QN.LL !== 1) throw new Error('influence-politics: stakeholder data');
  var GR = { x: 40, y: 40, w: 400, h: 340 };
  var gx = function (i) { return Math.round(GR.x + (i - 0.5) / 5 * GR.w); };
  var gy = function (p) { return Math.round(GR.y + GR.h - (p - 0.5) / 5 * GR.h); };
  var ipC = function (k) { var p = IP_P[k]; return [p[2] + 22, p[3] + 22]; };
  var IP_FIG = IP_KEYS.map(function (k) { return 'p3-' + k; });
  var IP_FW = ids('p3-f', IP_FORMAL.length), IP_IW = ids('p3-i', IP_INF.length);
  var IP_ORDER = [['R', 1], ['H', 2], ['O', 3], ['L', 4]];
  var IP_ALL = ['p3-cpos', 'p3-cper', 'p3-bars', 'p3-grid', 'p3-side', 'p3-note', 'p3-hub', 'p3-ok', 'p3-cgood', 'p3-cbad', 'p3-moral']
    .concat(IP_FIG, ids('p3-s', IP_STK.length), ids('p3-n', IP_ORDER.length));
  var IP_ORG = IP_FIG.join(' ');
  var ipWires = function (a, formal, inf) {
    IP_FW.forEach(function (id) { if (formal) a.draw(id); else a.rm(id, 'drawn'); });
    IP_IW.forEach(function (id) { if (inf) a.draw(id); else a.rm(id, 'drawn'); });
  };
  var ipMoods = function (a, hap) { IP_KEYS.forEach(function (k) { mood(a, 'p3-' + k, hap.indexOf(k) !== -1 ? 'hap' : null); }); };
  var ipHub = function (a, on) { if (on) a.add('p3-R', 'ld3-hubf'); else a.rm('p3-R', 'ld3-hubf'); };
  var ipStk = function (a, on) {
    IP_STK.forEach(function (s, k) { tone(a, 'p3-s' + k, on ? { HH: 'red', HL: 'amber', LH: 'blue', LL: 'gray' }[ipQ(s)] : 'gray'); });
  };
  var QUAD = [['manage closely', 'red', 'HH'], ['keep satisfied', 'amber', 'HL'], ['keep informed', 'blue', 'LH'], ['monitor', 'gray', 'LL']];
  var ipNames = function (q) { return IP_STK.filter(function (s) { return ipQ(s) === q; }).map(function (s) { return s[0]; }).join(', '); };
  S.push({
    level: 'adv', id: 'influence-politics', title: 'Influence & Organisational Politics', pillar: 'Influence', file: 'influence.md',
    tag: 'Decisions follow the <b>informal</b> map as much as the org chart. Read it, and earn influence honestly.',
    code: ipCode.join('\n'),
    html: svg(
      IP_FORMAL.map(function (e, k) {
        var b = IP_P[e[0]], r = IP_P[e[1]], x1 = b[2] + 22, y1 = b[3] + 80, x2 = r[2] + 22, y2 = r[3] - 4, ym = Math.round((y1 + y2) / 2);
        return wire('p3-f' + k, 'M ' + x1 + ' ' + y1 + ' V ' + ym + ' H ' + x2 + ' V ' + y2, { marker: 'none', cls: 'ld3-fw' });
      }).join('') +
      IP_INF.map(function (e, k) {
        var p = ipC(e[0]), q = ipC(e[1]), cx = Math.round((p[0] + q[0]) / 2 + (q[1] - p[1]) * 0.25), cy = Math.round((p[1] + q[1]) / 2 - (q[0] - p[0]) * 0.25);
        return wire('p3-i' + k, 'M ' + p[0] + ' ' + p[1] + ' Q ' + cx + ' ' + cy + ' ' + q[0] + ' ' + q[1], { marker: 'none', cls: 'ld3-iw' });
      }).join('')) +
      IP_KEYS.map(function (k) { var p = IP_P[k]; return fig('p3-' + k, p[2], p[3], p[0], p[1], p[4] + (k === 'L' || k === 'O' || k === 'H' ? ' ld3-mgr' : '')); }).join('') +
      I('p3-hub', 40, 262, 'hub: <b>' + ipDeg.R + '</b> people go to Rosa for advice', { w: 120, cls: 'ld3-tag purple ld3-wrap hidden' }) +
      IP_ORDER.map(function (o, k) { var p = IP_P[o[0]]; return I('p3-n' + k, p[2] + 40, p[3] - 6, String(o[1]), { w: 24, h: 24, cls: 'ld3-num hidden' }); }).join('') +
      I('p3-note', 100, 380, '', { w: 600, cls: 'ld3-tag gray hidden' }) +
      I('p3-ok', 430, 56, '“Approved — Rosa and Hana already back it.”', { w: 210, cls: 'ld3-bub ld3-left green hidden' }) +
      /* power sources */
      card('p3-cpos', 40, 60, 340, 'blue', '<div class="hd">Positional power · given by the role</div>' +
        li('<b>Legitimate</b> · the job title, formal authority') + li('<b>Reward</b> · can give pay, promotion, praise') + li('<b>Coercive</b> · can punish or block')) +
      card('p3-cper', 420, 60, 340, 'green', '<div class="hd">Personal power · earned</div>' +
        li('<b>Expert</b> · skills and knowledge people need') + li('<b>Referent</b> · people like and trust you') + li('Travels across teams, without a title')) +
      I('p3-bars', 40, 236, '<div class="hd">Dev’s power profile (0–5)</div>' + IP_POW.map(function (p) {
        return '<div class="ld3-pw ' + (p[2] === 'pos' ? 'blue' : 'green') + '"><span>' + p[0] + '</span><i><i style="width:' + (p[1] * 20) + '%"></i></i><b>' + p[1] + '</b></div>';
      }).join('') + '<div class="ld3-pwsum"><span class="blue">positional <b>' + IP_POS + '</b></span><span class="green">personal <b>' + IP_PER + '</b></span></div>', { w: 720, cls: 'card gray ld3-side hidden' }) +
      /* stakeholder grid */
      I('p3-grid', GR.x, GR.y, '<i class="ld3-qv" style="left:' + (gx(2.5) - GR.x) + 'px"></i><i class="ld3-qh" style="top:' + (gy(2.5) - GR.y) + 'px"></i>' +
        '<span class="ld3-ql" style="left:8px;top:8px">keep satisfied</span><span class="ld3-ql" style="right:8px;top:8px">manage closely</span>' +
        '<span class="ld3-ql" style="left:8px;bottom:8px">monitor</span><span class="ld3-ql" style="right:8px;bottom:8px">keep informed</span>' +
        '<span class="ld3-ax ld3-axx">interest →</span><span class="ld3-ax ld3-axy">power ↑</span>', { w: GR.w, h: GR.h, cls: 'ld3-map ld3-grid hidden' }) +
      IP_STK.map(function (s, k) { return I('p3-s' + k, gx(s[2]) - 8, gy(s[1]) - 8, '<i></i><span>' + s[0] + '</span>', { w: 90, cls: 'ld3-sd gray hidden' }); }).join('') +
      I('p3-side', 470, 60, '', { w: 310, cls: 'card gray ld3-side hidden' }) +
      card('p3-cgood', 40, 60, 340, 'green', '<div class="hd">✓ Healthy politics</div>' +
        li('Build relationships before you need them') + li('Share credit generously') + li('Keep promises; be open about your goals') + li('Disagree in the room, then commit')) +
      card('p3-cbad', 420, 60, 340, 'red', '<div class="hd">✗ Unhealthy politics</div>' +
        li('Gossip and blame') + li('Hidden agendas, surprises in meetings') + li('Taking credit for others’ work') + li('Using people, then dropping them')) +
      moral('p3-moral', 'Earned power — expertise and trust — travels further than a title'),
    steps: [
      { line: ipAt('# Politics', 'Every organisation'), say: 'Dev, a design lead, wants all product teams to share one design system. The budget is Lena’s call. Here is the <b>formal</b> map.', run: function (a) {
        ipWires(a, true, false); ipMoods(a, []); ipHub(a, false);
        a.text('p3-note', 'Formal map: who reports to whom');
        paint(a, IP_ALL, IP_ORG + ' p3-note');
      }, wait: 4000 },
      { line: ipAt('Every organisation', 'Ignoring politics'), say: 'Now the <b>informal</b> map: who people actually ask for advice. Rosa has no title over anyone — yet she is the hub.', run: function (a) {
        ipWires(a, true, true); ipMoods(a, []); ipHub(a, true);
        a.text('p3-note', 'Informal map: dashed lines = “who asks whom for advice”');
        paint(a, IP_ALL, IP_ORG + ' p3-note p3-hub');
      }, wait: 4400 },
      { line: ipAt('# Sources of power', '- Positional', '- Personal'), say: 'French &amp; Raven: <b>positional</b> power comes with the role; <b>personal</b> power is earned.', run: function (a) {
        ipWires(a, false, false); ipHub(a, false);
        paint(a, IP_ALL, 'p3-cpos p3-cper');
      }, wait: 4000 },
      { line: ipAt('- Leaders gain'), say: 'Dev can’t order other teams around (positional ' + IP_POS + '), but people trust Dev’s expertise (personal ' + IP_PER + '). That is the lever to use.', run: function (a) {
        ipWires(a, false, false); ipHub(a, false);
        paint(a, IP_ALL, 'p3-cpos p3-cper p3-bars');
      }, wait: 4400 },
      { line: ipAt('# Map stakeholders'), say: 'Map each stakeholder by <b>power</b> and <b>interest</b>. Notice Rosa: informal power counts too.', run: function (a) {
        ipWires(a, false, false); ipStk(a, false);
        a.text('p3-side', '<div class="hd">Who matters for this decision?</div>' + li('Power: can they make it happen or block it?') + li('Interest: how much does it affect them?') + li('Score 1–5, then place them'));
        tone(a, 'p3-side', 'gray');
        paint(a, IP_ALL, 'p3-grid p3-side ' + ids('p3-s', IP_STK.length).join(' '));
      }, wait: 4200 },
      { line: ipAt('- High power, high', '- High power, low', '- Low power, high', '- Low power, low'), say: 'Each quadrant gets a different plan — time goes where power and interest are both high.', run: function (a) {
        ipWires(a, false, false); ipStk(a, true);
        a.text('p3-side', '<div class="hd">A plan per quadrant</div>' + QUAD.map(function (q) {
          return '<div class="ld3-li ' + q[1] + ' ld3-q"><b>' + q[0] + '</b> · ' + ipNames(q[2]) + '</div>';
        }).join(''));
        tone(a, 'p3-side', 'purple');
        paint(a, IP_ALL, 'p3-grid p3-side ' + ids('p3-s', IP_STK.length).join(' '));
      }, wait: 4400 },
      { line: ipAt('# Build alliances', '- Talk 1:1'), say: 'Dev builds support <b>1:1</b>: Rosa first (the hub), then Hana and Omar, and only then a proposal to Lena.', run: function (a) {
        ipWires(a, true, true); ipMoods(a, ['R', 'H', 'D']); ipHub(a, true);
        a.text('p3-note', 'Listen first: Rosa’s worry about migration effort shaped the plan');
        paint(a, IP_ALL, IP_ORG + ' p3-note ' + ids('p3-n', IP_ORDER.length).join(' '));
      }, wait: 4400 },
      { line: ipAt('# Healthy', '✓ Share', '✗ Gossip', '- Build relationships'), say: 'Politics can be <b>healthy</b> or toxic. The difference: openness, credit-sharing and kept promises.', run: function (a) {
        ipWires(a, false, false); ipHub(a, false);
        paint(a, IP_ALL, 'p3-cgood p3-cbad');
      }, wait: 4200 },
      { line: ipAt('Ignoring politics', '- Leaders gain'), say: 'The meeting is short: the key people already agree. Lena approves — no surprises.', run: function (a) {
        ipWires(a, true, true); ipMoods(a, ['R', 'H', 'D', 'L', 'O']); ipHub(a, false);
        paint(a, IP_ALL, IP_ORG + ' p3-ok p3-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'leading-change': {
      facts: [
        ['Kotter’s model', 'John Kotter described 8 steps in “Leading Change” (1996); later versions call them accelerators that can run in parallel'],
        ['Urgency', 'the first and most often skipped step; complacency is the main enemy, not open resistance'],
        ['Guiding coalition', 'a group with enough position, expertise, credibility and leadership to drive the change'],
        ['Short-term wins', 'visible, unambiguous and clearly linked to the change — they convert sceptics and protect momentum'],
        ['Other models', 'Lewin (unfreeze–change–refreeze), ADKAR (awareness, desire, knowledge, ability, reinforcement), Bridges (endings, neutral zone, new beginnings)']
      ],
      pitfalls: [
        'Launching the tool before people understand why it matters.',
        'A “coalition” of only senior managers, with no trusted front-line voices.',
        'A vision that takes ten minutes to explain.',
        'Declaring victory after the pilot; old habits quietly return.',
        'Treating resistance as a character flaw instead of feedback.'
      ],
      uses: [
        'Introducing a new tool, process or team structure.',
        'A team merger or reorganisation.',
        'Changing a working norm, such as how code reviews or handovers are done.'
      ],
      interview: [
        { q: 'Tell me about a change you led. What would you do differently?', a: 'Use a structure: the urgency I created, who helped, the vision, the first win, and what made it stick. A good reflection: I would have spent more time on urgency and listening before launch.' },
        { q: 'A respected senior person resists your change. What do you do?', a: 'Meet them 1:1 and ask what worries them. Their concern often reveals a real gap. If I can, I involve them in fixing it — sceptics who are heard often become strong champions.' }
      ]
    },

    'strategy-basics': {
      facts: [
        ['Playing to Win', 'A. G. Lafley and Roger Martin (2013): five linked choices — aspiration, where to play, how to win, capabilities, management systems'],
        ['Good Strategy / Bad Strategy', 'Richard Rumelt (2011): the kernel is diagnosis, guiding policy and coherent actions; “fluff” and goals are not strategy'],
        ['Porter', 'Michael Porter: strategy is choosing a unique position and deciding what not to do; competitive advantage comes from fit between activities'],
        ['Opposite test', 'if the opposite of a choice is stupid (“we value quality”), it is not a real choice'],
        ['Team level', 'strategy is not only for CEOs: a team can choose its customers, its edge and what it will stop doing']
      ],
      pitfalls: [
        'Calling a goal or a budget a strategy.',
        'Trying to serve everyone — no “no” means no focus.',
        'Choosing where to play without a believable reason to win there.',
        'A strategy deck with no change to measures, budgets or routines.',
        'Never revisiting the choices when the diagnosis changes.'
      ],
      uses: [
        'Annual planning for a product or team.',
        'Deciding which customer requests to say no to.',
        'Writing a one-page strategy before setting OKRs.'
      ],
      interview: [
        { q: 'What is the difference between a goal and a strategy?', a: 'A goal is the result we want, such as 20% growth. A strategy is the set of choices — where to play, how to win, what not to do — that makes the result likely.' },
        { q: 'How would you write a strategy for your team?', a: 'Start with an honest diagnosis, then choose who we serve and why they would choose us, what we must be great at and what we stop. Check the opposite test and link it to measures.' }
      ]
    },

    'influence-politics': {
      facts: [
        ['French & Raven (1959)', 'five bases of power: legitimate, reward, coercive, expert and referent; informational power was added later'],
        ['Informal network', 'advice and trust networks often differ from the org chart; hubs and brokers have influence beyond their title'],
        ['Power–interest grid', 'a stakeholder map (often credited to Mendelow): manage closely, keep satisfied, keep informed, monitor'],
        ['Reciprocity', 'influence grows from helping others first; relationships built early are there when you need them'],
        ['Politics is neutral', 'it is how people with different interests reach decisions; it becomes toxic through secrecy and self-interest']
      ],
      pitfalls: [
        'Assuming the org chart shows who really decides.',
        'Only meeting stakeholders when you need something.',
        'Surprising a senior person in a big meeting.',
        'Using coercive power first — it creates compliance, not commitment.',
        'Ignoring a high-power, low-interest person who can still block the decision.'
      ],
      uses: [
        'Getting budget or support for a cross-team initiative.',
        'Joining a new organisation and learning how decisions get made.',
        'Planning communication for a project with many stakeholders.'
      ],
      interview: [
        { q: 'How do you get things done without formal authority?', a: 'Map who has power and interest, build relationships early, talk 1:1 before meetings, listen to concerns and adjust, and rely on expertise and trust rather than title.' },
        { q: 'How do you deal with office politics?', a: 'Stay open about my goals, share credit, keep promises and avoid gossip. I learn the informal network so I can involve the right people early instead of being surprised.' }
      ]
    }
  });
})();
