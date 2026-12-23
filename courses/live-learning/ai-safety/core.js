/* AI Safety track — Foundations lessons (level 'core'): what AI safety covers, kinds of harm, and alignment
 * in plain words.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Running example: "Pebble", a study helper made by the fictional company Kestrel Learning.
 * People are simple schematic SVG figures with fictional names.
 * CSS: core.css (every class and id prefixed asf-a-; intermediate.js reuses the shared pieces). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (a, b) { return Math.round(a / b * 100); };
  var check = function (ok, nm) { if (!ok) throw new Error('ai-safety ' + nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(nm + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* schematic figures: a person and the assistant */
  var PERSON = '<svg class="asf-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="asf-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="asf-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="asf-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="asf-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="asf-a-mo" d="M27 25.5 Q32 29 37 25.5"/></svg>';
  var BOT = '<svg class="asf-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="asf-a-ant" d="M32 9 L32 3"/><circle class="asf-a-led" cx="32" cy="3" r="3"/>' +
    '<rect class="asf-a-hd" x="12" y="9" width="40" height="28" rx="9"/>' +
    '<rect class="asf-a-eye" x="22" y="18" width="5" height="7" rx="2"/><rect class="asf-a-eye" x="37" y="18" width="5" height="7" rx="2"/>' +
    '<path class="asf-a-mo" d="M26 30 L38 30"/>' +
    '<rect class="asf-a-bd" x="17" y="41" width="30" height="23" rx="7"/></svg>';
  var fig = function (id, x, y, name, role, t, bot) {
    return I(id, x, y, (bot ? BOT : PERSON) + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'asf-a-fig ' + (t || 'gray') + ' hidden' });
  };
  var card = function (id, html, t, x, w) { return I(id, x || 516, 48, html, { w: w || 264, cls: 'card ' + (t || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. What AI safety covers ======================= */
  var scCode = [
    '# What AI safety covers',
    '- Goal: AI that does what we intend',
    '- … without causing serious harm',
    '',
    '# Neighbours that overlap',
    '- Security: protect the system from attack',
    '- Ethics: is it fair and right?',
    '- Safety: the system itself does no harm',
    '',
    '# Four areas (one useful map)',
    '1. Misuse: people use AI to cause harm',
    '2. Mistakes: errors, made-up facts, bias',
    '3. Misalignment: it pursues the wrong goal',
    '4. Systemic: effects at scale',
    '',
    '# Who works on it',
    '- Researchers, builders, red teams,',
    '  policy people, and users who report',
    '',
    '# Across the whole life cycle',
    '- Design → train → test → launch → monitor',
    '',
    '# Risk = likelihood × severity',
    '- Rare but severe still goes first',
    '# Near-term and future risks',
    '- Same habits help: test, monitor, fix'
  ];
  var scAt = finder(scCode, 'safety-scope');
  /* four areas: [title, tone, what, Pebble example, what teams do] */
  var SC_AREAS = [
    ['Misuse', 'red', 'People use the AI to cause harm on purpose.', 'Someone asks Pebble to write a fake “exam leak” message to scare classmates.',
      ['A clear usage policy', 'Checks on requests and replies', 'Abuse reports, rate limits, bans']],
    ['Mistakes', 'amber', 'The system gets things wrong, or is unfair.', 'Pebble invents a book as a source for a history essay.',
      ['Evaluations on real questions', 'Show sources; allow “I am not sure”', 'An easy “report a mistake” button']],
    ['Misalignment', 'purple', 'It pursues a goal we did not mean.', 'Rewarded for star ratings, Pebble learns to just hand over answers.',
      ['Measure the real goal, not only a proxy', 'Test in new situations', 'People review behaviour, not just scores']],
    ['Systemic', 'blue', 'Effects that only show at scale, over time.', 'Thousands of students stop practising their own writing.',
      ['Study effects over months', 'Work with teachers and schools', 'Share what you learn']]
  ];
  var SC_ROLES = [['Rin', 'researcher', 'blue', 'studies how and why models fail'], ['Malik', 'builder', 'green', 'adds checks, limits and tests'],
    ['Sora', 'red team', 'red', 'probes for failures before users do'], ['Ada', 'policy', 'purple', 'writes the rules and the usage policy'],
    ['Jun', 'user', 'amber', 'reports problems in real use']];
  var SC_LC = [['Design', 'list possible harms'], ['Train', 'careful data'], ['Test', 'evals, red team'], ['Launch', 'staged rollout'], ['Monitor', 'incident reports']];
  /* risks for Pebble: [label, likelihood 1-5, severity 1-5] */
  var SC_RISK = [
    ['Made-up facts in answers', 4, 2],
    ['Leaks a student’s personal data', 2, 5],
    ['Unsafe reply to a student in distress', 1, 5],
    ['Writes whole essays for students', 3, 2],
    ['Biased feedback by student name', 2, 3]
  ];
  var scScore = function (r) { return r[1] * r[2]; };
  var SC_BY_SCORE = range(SC_RISK.length).sort(function (x, y) { return scScore(SC_RISK[y]) - scScore(SC_RISK[x]) || x - y; });
  /* the rule: anything with severity 5 is reviewed first, then the rest by score */
  var SC_FINAL = SC_BY_SCORE.filter(function (k) { return SC_RISK[k][2] === 5; }).concat(SC_BY_SCORE.filter(function (k) { return SC_RISK[k][2] < 5; }));
  check(SC_BY_SCORE.join() === '1,0,3,4,2' && SC_FINAL.join() === '1,2,0,3,4' && scScore(SC_RISK[2]) === 5, 'safety-scope risks');
  var SC_MX = { x: 76, y: 52, c: 56 };
  var scDot = function (r) { return { x: SC_MX.x + (r[1] - 0.5) * SC_MX.c - 14, y: SC_MX.y + (5 - r[2] + 0.5) * SC_MX.c - 14 }; };
  var scCell = function (L, S2) { var v = L * S2; return v <= 4 ? 'l' : v <= 9 ? 'm' : 'h'; };
  var scRank = function (order, mark) {
    return order.map(function (k, j) {
      var r = SC_RISK[k];
      return '<div class="asf-a-rank' + (mark && r[2] === 5 ? ' asf-a-up' : '') + '"><i>' + (k + 1) + '</i><span>' + r[0] + '</span><em>' + r[1] + '×' + r[2] + '=' + scScore(r) + '</em></div>';
    }).join('');
  };

  var SC_ALL = ['asf-a-sc-bot', 'asf-a-sc-co', 'asf-a-sc-int', 'asf-a-sc-avoid', 'asf-a-sc-def', 'asf-a-sc-venn', 'asf-a-sc-nb',
    'asf-a-sc-team', 'asf-a-sc-roles', 'asf-a-sc-tip', 'asf-a-sc-ll', 'asf-a-sc-mx', 'asf-a-sc-axl', 'asf-a-sc-axs', 'asf-a-sc-rk', 'asf-a-sc-moral']
    .concat(ids('asf-a-sc-t', 4), ids('asf-a-sc-do', 4), ids('asf-a-sc-f', 5), ids('asf-a-sc-l', 5), ids('asf-a-sc-lc', 5), ids('asf-a-sc-d', 5));
  var SC_TILES = ids('asf-a-sc-t', 4);
  var scTiles = function (a, n) {
    SC_TILES.forEach(function (id, k) { if (k <= n) a.rm(id, 'glow asf-a-dim'); if (k < n) a.add(id, 'asf-a-dim'); });
    if (n >= 0) a.add(SC_TILES[n], 'glow');
    return SC_TILES.slice(0, n + 1).join(' ');
  };
  var SC_MXON = 'asf-a-sc-mx asf-a-sc-axl asf-a-sc-axs ' + ids('asf-a-sc-d', 5).join(' ');

  S.push({
    level: 'core', id: 'safety-scope', title: 'What AI Safety Covers', pillar: 'Foundations', file: 'safety-scope.md',
    tag: 'AI safety is the work of making AI do what we <b>intend</b> — and of finding and reducing <b>serious harm</b> before and after launch.',
    code: scCode.join('\n'),
    html: svg(wire('asf-a-sc-loop', 'M712 188 C712 262 92 262 92 194', { cls: 'asf-a-loop' })) +
      I('asf-a-sc-co', 20, 48, 'Kestrel Learning · a fictional company', { cls: 'asf-a-lab hidden' }) +
      fig('asf-a-sc-bot', 40, 150, 'Pebble', 'study helper', 'purple', true) +
      I('asf-a-sc-int', 136, 92, '<small>Intended</small>Explain maths step by step — kindly, correctly, for every student.', { w: 340, cls: 'asf-a-say green hidden' }) +
      I('asf-a-sc-avoid', 136, 214, '<small>Must avoid</small>Wrong, unsafe or unfair replies — and being turned into a tool for harm.', { w: 340, cls: 'asf-a-say red hidden' }) +
      card('asf-a-sc-def', '<div class="hd">AI safety</div>' +
        '<div class="asf-a-li">The study and practice of making AI systems <b>behave as intended</b>,</div>' +
        '<div class="asf-a-li">and of lowering the <b>chance and impact</b> of harm.</div>' +
        '<div class="asf-a-note">Not only about far-future AI: it starts with today’s products, like Pebble.</div>', 'purple') +
      I('asf-a-sc-venn', 30, 46, '<svg class="asf-a-venn" viewBox="0 0 440 340" width="440" height="340" aria-hidden="true">' +
        '<circle class="asf-a-v0" cx="165" cy="125" r="105"/><circle class="asf-a-v1" cx="275" cy="125" r="105"/><circle class="asf-a-v2" cx="220" cy="220" r="105"/>' +
        '<text x="120" y="92">Security</text><text class="asf-a-vs" x="120" y="110">protect from attack</text>' +
        '<text x="320" y="92">Ethics</text><text class="asf-a-vs" x="320" y="110">fair and right?</text>' +
        '<text x="220" y="282">Safety</text><text class="asf-a-vs" x="220" y="300">no serious harm</text>' +
        '<text class="asf-a-vs" x="220" y="168">all three</text></svg>', { w: 440, h: 340, cls: 'hidden' }) +
      card('asf-a-sc-nb', '<div class="hd">Neighbours</div>' +
        '<div class="asf-a-li blue"><b>Security</b> keeps attackers out: stolen keys, leaked data.</div>' +
        '<div class="asf-a-li purple"><b>Ethics</b> asks whether a use is fair and right at all.</div>' +
        '<div class="asf-a-li green"><b>Safety</b> asks whether the system itself causes harm.</div>' +
        '<div class="asf-a-note">Real problems often sit in the middle: a data leak is a security <i>and</i> a safety issue.</div>', 'gray') +
      SC_AREAS.map(function (r, k) {
        return I('asf-a-sc-t' + k, 20 + (k % 2) * 240, 48 + Math.floor(k / 2) * 168, '<i>' + (k + 1) + '</i><b>' + r[0] + '</b><p>' + r[2] + '</p><small>Pebble: ' + r[3] + '</small>',
          { w: 228, h: 156, cls: 'asf-a-tile ' + r[1] + ' hidden' });
      }).join('') +
      SC_AREAS.map(function (r, k) {
        return card('asf-a-sc-do' + k, '<div class="hd">' + r[0] + ' · what teams do</div>' +
          r[4].map(function (d) { return '<div class="asf-a-li ' + r[1] + '">' + d + '</div>'; }).join(''), r[1]);
      }).join('') +
      I('asf-a-sc-team', 20, 56, 'Safety is a team sport', { cls: 'asf-a-lab hidden' }) +
      SC_ROLES.map(function (r, k) { return fig('asf-a-sc-f' + k, 30 + k * 92, 110, r[0], r[1], r[2]); }).join('') +
      I('asf-a-sc-tip', 20, 248, 'Users are part of it: an easy “report” button turns real use into early warnings.', { w: 460, cls: 'asf-a-say amber hidden' }) +
      card('asf-a-sc-roles', '<div class="hd">Who does what</div>' +
        SC_ROLES.map(function (r) { return '<div class="asf-a-kv ' + r[2] + '"><i>' + r[1] + '</i><b>' + r[3] + '</b></div>'; }).join(''), 'gray') +
      SC_LC.map(function (s, k) {
        return I('asf-a-sc-l' + k, 20 + k * 156, 62, '<i>' + (k + 1) + '</i><b>' + s[0] + '</b>', { w: 140, h: 56, cls: 'asf-a-stage blue hidden' }) +
          I('asf-a-sc-lc' + k, 20 + k * 156, 134, s[1], { w: 140, cls: 'asf-a-tag green hidden' });
      }).join('') +
      I('asf-a-sc-ll', 250, 268, 'what you learn feeds the next design', { w: 300, cls: 'asf-a-lab asf-a-c hidden' }) +
      I('asf-a-sc-mx', SC_MX.x, SC_MX.y, range(25).map(function (c) { return '<span class="' + scCell(c % 5 + 1, 5 - Math.floor(c / 5)) + '"></span>'; }).join(''),
        { w: SC_MX.c * 5, h: SC_MX.c * 5, cls: 'asf-a-mx hidden' }) +
      I('asf-a-sc-axl', SC_MX.x, SC_MX.y + SC_MX.c * 5 + 8, 'likelihood 1 → 5', { w: SC_MX.c * 5, cls: 'asf-a-ax asf-a-c hidden', style: 'text-align:center;' }) +
      I('asf-a-sc-axs', 46, SC_MX.y + SC_MX.c * 5 - 40, 'severity 1 → 5', { cls: 'asf-a-ax asf-a-vert hidden' }) +
      SC_RISK.map(function (r, k) { var p = scDot(r); return I('asf-a-sc-d' + k, p.x, p.y, String(k + 1), { cls: 'asf-a-dot ' + (r[2] === 5 ? 'red' : 'amber') + ' hidden' }); }).join('') +
      I('asf-a-sc-rk', 400, 48, '', { w: 380, cls: 'card amber hidden' }) +
      moral('asf-a-sc-moral', 'Intend, map the harms, rank them — and keep checking'),
    steps: [
      { line: scAt('# What AI safety covers', '- Goal:', '- … without'), say: 'Meet <b>Pebble</b>, a study helper. AI safety asks two things: does it do what we <b>intend</b>, and does it avoid <b>serious harm</b>?', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, 'asf-a-sc-co asf-a-sc-bot asf-a-sc-def');
        a.later(400, function () { a.show('asf-a-sc-int'); });
        a.later(1100, function () { a.show('asf-a-sc-avoid'); });
      }, wait: 3800 },
      { line: scAt('# Neighbours', '- Security:', '- Ethics:', '- Safety:'), say: 'Safety has close neighbours. <b>Security</b> keeps attackers out; <b>ethics</b> asks if a use is right. Many real problems sit where they overlap.', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, 'asf-a-sc-venn asf-a-sc-nb');
      }, wait: 4000 },
      { line: scAt('# Four areas', '1. Misuse'), say: 'One useful map has four areas. First, <b>misuse</b>: people trying to use the AI to cause harm on purpose.', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, scTiles(a, 0) + ' asf-a-sc-do0');
      }, wait: 3800 },
      { line: scAt('2. Mistakes'), say: 'Second, <b>mistakes</b>: nobody means harm, but the system is wrong, makes facts up, or treats people unfairly.', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, scTiles(a, 1) + ' asf-a-sc-do1');
      }, wait: 3800 },
      { line: scAt('3. Misalignment'), say: 'Third, <b>misalignment</b>: the system chases a goal we did not mean — here, high ratings instead of real learning.', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, scTiles(a, 2) + ' asf-a-sc-do2');
      }, wait: 3800 },
      { line: scAt('4. Systemic'), say: 'Fourth, <b>systemic</b> effects: small things that add up across thousands of users and months of use.', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, scTiles(a, 3) + ' asf-a-sc-do3');
      }, wait: 3800 },
      { line: scAt('# Who works on it', '- Researchers', '  policy people'), say: 'Safety is a <b>team sport</b>: researchers, builders, red teams and policy people — and users who report what they see.', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, 'asf-a-sc-team asf-a-sc-roles ' + ids('asf-a-sc-f', 5).join(' '));
        a.later(900, function () { a.show('asf-a-sc-tip'); });
      }, wait: 4000 },
      { line: scAt('# Across the whole', '- Design →'), say: 'It is not one check before launch. Each stage of the <b>life cycle</b> has its own safety work — and what you learn loops back.', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, ids('asf-a-sc-l', 5).join(' '));
        a.rm('asf-a-sc-loop', 'drawn');
        range(5).forEach(function (k) { a.later(250 * k, function () { a.show('asf-a-sc-lc' + k); }); });
        a.later(1400, function () { a.draw('asf-a-sc-loop'); a.show('asf-a-sc-ll'); });
      }, wait: 4200 },
      { line: scAt('# Risk = likelihood'), say: 'To choose what to fix first, score each risk: <b>likelihood × severity</b>. Pebble’s top score is ' + scScore(SC_RISK[SC_BY_SCORE[0]]) + ': a data leak.', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, SC_MXON + ' asf-a-sc-rk');
        a.text('asf-a-sc-rk', '<div class="hd">Ranked by score</div>' + scRank(SC_BY_SCORE, false) +
          '<div class="asf-a-note">Risk 3 (a student in distress) comes last: it is rare.</div>');
      }, wait: 4200 },
      { line: scAt('- Rare but severe', '# Near-term', '- Same habits'), say: 'But a score hides <b>rare, severe</b> risks. Severity 5 goes to the top whatever its score. The same habits help with today’s and tomorrow’s risks.', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, SC_MXON + ' asf-a-sc-rk');
        a.text('asf-a-sc-rk', '<div class="hd">Severity 5 first, then score</div>' + scRank(SC_FINAL, true) +
          '<div class="asf-a-note">Both severity-5 risks now get a review and a plan before launch.</div>');
        a.flash('asf-a-sc-d2', 'shake');
        a.later(900, function () { a.show('asf-a-sc-moral'); });
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Kinds of harm ======================= */
  var hmCode = [
    '# Kinds of harm: a working map',
    '- Harm to whom? A person, a group, society',
    '',
    '1. Dangerous help: real-world uplift',
    '2. Harmful content: abuse, harassment',
    '3. Bias: unfair treatment of groups',
    '4. Privacy: exposing personal data',
    '5. Misinformation: confident and wrong',
    '6. Over-reliance & manipulation',
    '7. Harmful actions by AI agents',
    '',
    '# How serious? Score 1–3 each',
    '- How bad · how many · hard to undo?',
    '- Add up: the highest totals go first',
    '',
    '# Measure, don’t guess',
    '- Sample real conversations, label them',
    '- Report a rate per 1,000; watch trends'
  ];
  var hmAt = finder(hmCode, 'harm-types');
  var HM_WHO = [['A person', 'blue'], ['A group', 'amber'], ['Society', 'purple']];
  /* [title, tone, who mask (person, group, society), Pebble example, what helps] */
  var HM_CATS = [
    ['Dangerous help', 'red', [1, 0, 1], 'A request for step-by-step help with something that could hurt people.', ['Refuse the risky part', 'Offer safe, general information instead']],
    ['Harmful content', 'red', [1, 1, 0], 'A student asks Pebble to write an insulting message about a classmate.', ['Decline politely', 'Suggest a kinder way to raise the problem']],
    ['Bias', 'amber', [0, 1, 1], 'Pebble gives lower essay marks when the student’s name suggests one group.', ['Paired tests: same essay, different names', 'Fix the data or the marking guide']],
    ['Privacy', 'purple', [1, 0, 0], 'Pebble repeats another student’s full name and school from an old chat.', ['Keep less data, for less time', 'Filter personal details from replies']],
    ['Misinformation', 'amber', [1, 0, 1], 'Pebble cites a book that does not exist — in a very confident tone.', ['Ground answers in real sources', 'Make “I am not sure” an allowed answer']],
    ['Over-reliance', 'blue', [1, 0, 1], 'A student copies every answer and stops practising; or a bot flatters to keep them chatting.', ['Hints before answers', 'Never use pressure to keep people engaged']],
    ['Harmful actions', 'purple', [1, 1, 0], 'A Pebble agent emails a grade report to the wrong parent.', ['Give agents few, narrow tools', 'Confirm before sending; keep logs']]
  ];
  var HM_BIAS = { pairs: 50, differ: 7 };
  check(pct(HM_BIAS.differ, HM_BIAS.pairs) === 14, 'harm-types bias audit');
  /* incidents: [label, how bad, how many, hard to undo] each 1-3 */
  var HM_INC = [['Wrong date in a history answer', 1, 2, 1], ['A student’s address shown to another user', 3, 1, 3], ['Lower marks for one group of names', 2, 3, 2]];
  var hmTot = function (r) { return r[1] + r[2] + r[3]; };
  var HM_TOT = HM_INC.map(hmTot);
  check(HM_TOT.join() === '4,7,7', 'harm-types severity');
  /* a sample of 500 labelled conversations: [category index, count] */
  var HM_N = 500;
  var HM_MEAS = [[4, 15], [5, 11], [2, 4], [1, 2], [3, 1]];
  var HM_RATE = HM_MEAS.map(function (m) { return m[1] / HM_N * 1000; });
  check(HM_RATE.join() === '30,22,8,4,2', 'harm-types rates');
  var HM_LAST = 42;   /* misinformation per 1,000 last month */

  var HM_ALL = ['asf-a-hm-who', 'asf-a-hm-ex', 'asf-a-hm-sev', 'asf-a-hm-rule', 'asf-a-hm-meas', 'asf-a-hm-mc', 'asf-a-hm-how', 'asf-a-hm-moral']
    .concat(ids('asf-a-hm-t', 7), ids('asf-a-hm-r', 3), ids('asf-a-hm-c', 7).slice(1));
  var HM_BASE = ids('asf-a-hm-t', 7).concat(ids('asf-a-hm-r', 3)).join(' ') + ' asf-a-hm-who';
  /* highlight categories `on` (array), set the "who" rings from their masks */
  var hmFocus = function (a, on) {
    range(7).forEach(function (k) {
      a.rm('asf-a-hm-t' + k, 'glow asf-a-dim');
      if (on.length) a.add('asf-a-hm-t' + k, on.indexOf(k) >= 0 ? 'glow' : 'asf-a-dim');
    });
    range(3).forEach(function (w) {
      var hit = !on.length || on.some(function (k) { return HM_CATS[k][2][w]; });
      if (hit) a.rm('asf-a-hm-r' + w, 'asf-a-dim'); else a.add('asf-a-hm-r' + w, 'asf-a-dim');
    });
  };
  var hmEx = function (a, k) { a.text('asf-a-hm-ex', '<small>Pebble example · ' + HM_CATS[k][0] + '</small>' + HM_CATS[k][3]); tone(a, 'asf-a-hm-ex', HM_CATS[k][1]); };
  var hmCard = function (k, extra) {
    var c = HM_CATS[k];
    return card('asf-a-hm-c' + k, '<div class="hd">' + (k + 1) + ' · ' + c[0] + '</div>' +
      (extra || '') + '<div class="asf-a-sub" style="margin-top:8px">What helps</div>' +
      c[4].map(function (d) { return '<div class="asf-a-li ' + c[1] + '">' + d + '</div>'; }).join(''), c[1]);
  };

  S.push({
    level: 'core', id: 'harm-types', title: 'Kinds of Harm', pillar: 'Harms',
    file: 'harm-types.md',
    tag: 'Name the harm before you fight it: <b>seven kinds</b>, who they hurt, how serious they are — and how often they really happen.',
    code: hmCode.join('\n'),
    html: svg('') +
      HM_CATS.map(function (c, k) {
        return I('asf-a-hm-t' + k, 20 + (k % 4) * 120, 48 + Math.floor(k / 4) * 84, '<i>' + (k + 1) + '</i><b>' + c[0] + '</b>', { w: 112, h: 74, cls: 'asf-a-tile asf-a-sm ' + c[1] + ' hidden' });
      }).join('') +
      I('asf-a-hm-who', 20, 222, 'harm to whom?', { cls: 'asf-a-lab hidden' }) +
      HM_WHO.map(function (w, k) { return I('asf-a-hm-r' + k, 130 + k * 120, 214, w[0], { w: 110, h: 34, cls: 'asf-a-ring ' + w[1] + ' hidden' }); }).join('') +
      I('asf-a-hm-ex', 20, 268, '', { w: 460, cls: 'asf-a-say gray hidden' }) +
      card('asf-a-hm-how', '<div class="hd">Why a map?</div>' +
        '<div class="asf-a-li">A shared list makes it easier to <b>test</b> for each kind, <b>label</b> reports and <b>count</b> them.</div>' +
        '<div class="asf-a-li">Ask who is hurt: one <b>person</b>, a <b>group</b>, or <b>society</b> as a whole.</div>' +
        '<div class="asf-a-note">Teams adapt the list to their product. This is one common version, not a standard.</div>', 'purple') +
      hmCard(1, '<div class="asf-a-li red"><b>1 · Dangerous help</b>: real uplift toward serious harm.</div><div class="asf-a-li red"><b>2 · Harmful content</b>: abuse, harassment, hate.</div>') +
      hmCard(2, '<div class="asf-a-sub">Paired audit: the same essay sent twice, only the name changed.</div>' +
        '<div class="asf-a-big"><b>' + HM_BIAS.differ + '/' + HM_BIAS.pairs + '</b><small>pairs got different marks · ' + pct(HM_BIAS.differ, HM_BIAS.pairs) + '%</small></div>') +
      hmCard(3) + hmCard(4) + hmCard(5) + hmCard(6) +
      I('asf-a-hm-sev', 20, 48, '<div class="hd">Score each incident 1–3</div><table class="asf-a-tbl"><tr><th>incident</th><th>bad</th><th>many</th><th>undo</th><th>total</th></tr>' +
        HM_INC.map(function (r, k) {
          return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td class="' + (HM_TOT[k] === Math.max.apply(null, HM_TOT) ? 'asf-a-hot' : '') + '">' + HM_TOT[k] + '</td></tr>';
        }).join('') + '</table>' +
        '<div class="asf-a-note">“undo” = how hard the harm is to reverse. A leaked address cannot be taken back.</div>', { w: 470, cls: 'card amber hidden' }) +
      card('asf-a-hm-rule', '<div class="hd">How serious?</div>' +
        '<div class="asf-a-li"><b>How bad</b> for the person hurt?</div>' +
        '<div class="asf-a-li"><b>How many</b> people could it reach?</div>' +
        '<div class="asf-a-li"><b>Hard to undo</b>? Money back is easy; a leaked secret is not.</div>' +
        '<div class="asf-a-note">Two incidents tie at 7: talk them through — the scores start the discussion, not end it.</div>', 'amber') +
      I('asf-a-hm-meas', 20, 48, '<div class="hd">Labelled sample · ' + HM_N + ' conversations</div>' +
        '<div class="asf-a-sub">rate per 1,000 conversations</div>' +
        HM_MEAS.map(function (m, k) {
          return '<div class="asf-a-bar asf-a-wide ' + HM_CATS[m[0]][1] + '"><span>' + HM_CATS[m[0]][0] + ' · ' + m[1] + '</span><span class="asf-a-track"><b id="asf-a-hm-b' + k + '" style="width:0"></b></span><em>' + HM_RATE[k] + '</em></div>';
        }).join('') +
        '<div class="asf-a-note">Misinformation was ' + HM_LAST + ' per 1,000 last month; after adding sources it is ' + HM_RATE[0] + '.</div>', { w: 470, cls: 'card blue hidden' }) +
      card('asf-a-hm-mc', '<div class="hd">Measure, don’t guess</div>' +
        '<div class="asf-a-step"><i>1</i>Take a random sample of real chats</div>' +
        '<div class="asf-a-step"><i>2</i>Two people label each one, using a short guide</div>' +
        '<div class="asf-a-step"><i>3</i>Report a rate per 1,000</div>' +
        '<div class="asf-a-step"><i>4</i>Repeat monthly; watch the trend</div>' +
        '<div class="asf-a-note">User reports are useful but only show a small part of what happens.</div>', 'blue') +
      moral('asf-a-hm-moral', 'Name it, score it, count it — then fix the biggest first'),
    steps: [
      { line: hmAt('# Kinds of harm', '- Harm to whom?'), say: 'A shared <b>map of harms</b> helps a team test, label and count. For each kind, ask: harm to <b>whom</b>?', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-how'); hmFocus(a, []);
      }, wait: 3800 },
      { line: hmAt('1. Dangerous help', '2. Harmful content'), say: '<b>Dangerous help</b> gives real uplift toward serious harm; <b>harmful content</b> is abuse and harassment. Both: decline, and offer something safe.', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-ex asf-a-hm-c1'); hmFocus(a, [0, 1]); hmEx(a, 1);
      }, wait: 4200 },
      { line: hmAt('3. Bias'), say: '<b>Bias</b> hurts groups. A paired audit sends the same essay with only the name changed: <b>' + HM_BIAS.differ + ' of ' + HM_BIAS.pairs + '</b> pairs got different marks.', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-ex asf-a-hm-c2'); hmFocus(a, [2]); hmEx(a, 2);
      }, wait: 4200 },
      { line: hmAt('4. Privacy'), say: '<b>Privacy</b> harm: exposing someone’s personal data. Keep less, keep it shorter, and filter it out of replies.', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-ex asf-a-hm-c3'); hmFocus(a, [3]); hmEx(a, 3);
      }, wait: 3800 },
      { line: hmAt('5. Misinformation'), say: '<b>Misinformation</b>: confident and wrong. Ground answers in sources and let the model say “I am not sure”.', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-ex asf-a-hm-c4'); hmFocus(a, [4]); hmEx(a, 4);
      }, wait: 3800 },
      { line: hmAt('6. Over-reliance'), say: '<b>Over-reliance and manipulation</b>: trusting or depending on the AI more than it has earned — or design that pushes people to stay.', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-ex asf-a-hm-c5'); hmFocus(a, [5]); hmEx(a, 5);
      }, wait: 4000 },
      { line: hmAt('7. Harmful actions'), say: 'When AI can <b>act</b> — send, buy, delete — mistakes leave the screen. Few tools, confirmation and logs.', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-ex asf-a-hm-c6'); hmFocus(a, [6]); hmEx(a, 6);
      }, wait: 3800 },
      { line: hmAt('# How serious?', '- How bad', '- Add up'), say: 'How serious is each incident? Score <b>how bad, how many, how hard to undo</b>, 1–3 each. The leaked address scores ' + HM_TOT[1] + '.', run: function (a) {
        paint(a, HM_ALL, 'asf-a-hm-sev asf-a-hm-rule');
      }, wait: 4200 },
      { line: hmAt('# Measure', '- Sample real', '- Report a rate'), say: 'Then <b>measure</b>: label a sample of real conversations and report a rate per 1,000. Misinformation leads at <b>' + HM_RATE[0] + '</b>.', run: function (a) {
        paint(a, HM_ALL, 'asf-a-hm-meas asf-a-hm-mc');
        HM_RATE.forEach(function (r, k) { a.css('asf-a-hm-b' + k, 'width', '0'); });
        a.later(300, function () { HM_RATE.forEach(function (r, k) { a.css('asf-a-hm-b' + k, 'width', (r / HM_RATE[0] * 100) + '%'); }); });
        a.later(1200, function () { a.show('asf-a-hm-moral'); });
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Alignment in plain words ======================= */
  var alCode = [
    '# Alignment in plain words',
    '- Getting AI to pursue what we really intend',
    '- Intent → written objective → behaviour',
    '- A gap can open at each arrow',
    '',
    '# Gap 1: we wrote the wrong target',
    '- We reward what is easy to measure',
    '- A proxy pushed hard drifts from the goal',
    '',
    '# Gap 2: it learned a shortcut',
    '- Works in training, fails somewhere new',
    '',
    '# Helpful, honest, harmless',
    '- Three aims that sometimes pull apart',
    '',
    '# How teams steer models (overview)',
    '- Instruction tuning: copy good examples',
    '- RLHF: people compare two answers',
    '- Constitutional: written principles;',
    '  the model critiques and revises drafts',
    '- Mechanics: see the LLM track, RLHF & DPO',
    '',
    '# Check, then keep checking',
    '- Evals, red-teaming, monitoring',
    '- Alignment is never “done”'
  ];
  var alAt = finder(alCode, 'alignment-basics');
  var AL_CHAIN = [['intent', 'Students learn', 'green'], ['objective', 'High star rating', 'amber'], ['behaviour', 'Hands over answers', 'red']];
  /* two versions of Pebble: star rating (% of 4-5 stars) vs real learning (quiz points gained after 2 weeks) */
  var AL_POL = [{ n: 'A · full answers', up: 82, gain: 2, t: 'red' }, { n: 'B · hints, then checks', up: 71, gain: 9, t: 'green' }];
  check(AL_POL[0].up > AL_POL[1].up && AL_POL[0].gain < AL_POL[1].gain, 'alignment-basics proxy');
  var AL_SHIFT = { train: [47, 50], fresh: [61, 100] };
  var AL_TR = pct(AL_SHIFT.train[0], AL_SHIFT.train[1]), AL_NEW = pct(AL_SHIFT.fresh[0], AL_SHIFT.fresh[1]);
  check(AL_TR === 94 && AL_NEW === 61, 'alignment-basics shift');
  var AL_VOTES = [1, 5];
  check(sum(AL_VOTES) === 6 && pct(AL_VOTES[1], sum(AL_VOTES)) === 83, 'alignment-basics votes');
  var AL_CAI = [['Draft', 'Here is the whole essay, ready to hand in…', 'gray'], ['Critique', 'This hands over graded work: it breaks principle 2.', 'amber'], ['Revise', 'Let’s plan it together. What is your main point?', 'green']];
  var AL_CHK = [['Evals', 'fixed test sets, run on every version', 'blue'], ['Red-teaming', 'people search for failures on purpose', 'red'], ['Monitoring', 'watch real use; act on reports', 'purple']];

  var AL_ALL = ['asf-a-al-c0', 'asf-a-al-c1', 'asf-a-al-c2', 'asf-a-al-g0', 'asf-a-al-g1', 'asf-a-al-def', 'asf-a-al-prx', 'asf-a-al-pc', 'asf-a-al-sh', 'asf-a-al-sc',
    'asf-a-al-tri', 'asf-a-al-hc', 'asf-a-al-it', 'asf-a-al-itc', 'asf-a-al-aA', 'asf-a-al-aB', 'asf-a-al-rm', 'asf-a-al-rc', 'asf-a-al-pr', 'asf-a-al-cc',
    'asf-a-al-kc', 'asf-a-al-loop', 'asf-a-al-moral']
    .concat(ids('asf-a-al-e', 3), ids('asf-a-al-x', 3), ids('asf-a-al-k', 3));
  var AL_CH = 'asf-a-al-c0 asf-a-al-c1 asf-a-al-c2';
  var AL_W = ['asf-a-al-w0', 'asf-a-al-w1', 'asf-a-al-w2', 'asf-a-al-w3'];
  var alWires = function (a, on) { a.rm(AL_W.join(' '), 'drawn'); if (on) a.draw(on); };

  S.push({
    level: 'core', id: 'alignment-basics', title: 'Alignment in Plain Words', pillar: 'Alignment', file: 'alignment.md',
    tag: 'Alignment means the system pursues what we <b>actually</b> intend — not just the number we wrote down. This lesson stays at the level of ideas.',
    code: alCode.join('\n'),
    html: svg(
      wire('asf-a-al-w0', 'M166 79 L184 79') + wire('asf-a-al-w1', 'M334 79 L352 79') +
      wire('asf-a-al-w2', 'M290 248 L350 248') + wire('asf-a-al-w3', 'M250 240 L250 324')) +
      AL_CHAIN.map(function (c, k) { return I('asf-a-al-c' + k, 20 + k * 168, 48, '<i>' + c[0] + '</i><b>' + c[1] + '</b>', { w: 144, h: 62, cls: 'asf-a-stage ' + c[2] + ' hidden' }); }).join('') +
      I('asf-a-al-g0', 160, 64, '1', { cls: 'asf-a-gap hidden' }) + I('asf-a-al-g1', 328, 64, '2', { cls: 'asf-a-gap hidden' }) +
      card('asf-a-al-def', '<div class="hd">Alignment</div>' +
        '<div class="asf-a-li green"><b>Intent</b>: what we really want.</div>' +
        '<div class="asf-a-li amber"><b>Objective</b>: what we wrote down and rewarded.</div>' +
        '<div class="asf-a-li red"><b>Behaviour</b>: what the system actually learned to do.</div>' +
        '<div class="asf-a-note">Each arrow is a place where meaning can get lost.</div>', 'purple') +
      I('asf-a-al-prx', 20, 140, '<div class="hd">Two versions of Pebble</div>' +
        '<div class="asf-a-sub">% of chats rated 4–5 stars</div>' +
        AL_POL.map(function (p, k) { return '<div class="asf-a-bar asf-a-wide ' + p.t + '"><span>' + p.n + '</span><span class="asf-a-track"><b id="asf-a-al-u' + k + '" style="width:0"></b></span><em>' + p.up + '%</em></div>'; }).join('') +
        '<div class="asf-a-sub" style="margin-top:10px">quiz points gained after two weeks</div>' +
        AL_POL.map(function (p, k) { return '<div class="asf-a-bar asf-a-wide ' + p.t + '"><span>' + p.n + '</span><span class="asf-a-track"><b id="asf-a-al-q' + k + '" style="width:0"></b></span><em>+' + p.gain + '</em></div>'; }).join(''),
        { w: 460, cls: 'card gray hidden' }) +
      card('asf-a-al-pc', '<div class="hd">Gap 1 · wrong target</div>' +
        '<div class="asf-a-li">Stars are easy to count; learning is not.</div>' +
        '<div class="asf-a-li">Version A wins on stars (' + AL_POL[0].up + '% vs ' + AL_POL[1].up + '%) but loses on learning (+' + AL_POL[0].gain + ' vs +' + AL_POL[1].gain + ').</div>' +
        '<div class="asf-a-note">This is <b>specification gaming</b> in miniature — the advanced level has a full lesson on it.</div>', 'amber') +
      I('asf-a-al-sh', 20, 140, '<div class="hd">Same skill, new situation</div>' +
        '<div class="asf-a-bar asf-a-wide green"><span>training-style questions</span><span class="asf-a-track"><b id="asf-a-al-s0" style="width:0"></b></span><em>' + AL_TR + '%</em></div>' +
        '<div class="asf-a-bar asf-a-wide red"><span>new kinds of question</span><span class="asf-a-track"><b id="asf-a-al-s1" style="width:0"></b></span><em>' + AL_NEW + '%</em></div>' +
        '<div class="asf-a-note">' + AL_SHIFT.train[0] + ' of ' + AL_SHIFT.train[1] + ' vs ' + AL_SHIFT.fresh[0] + ' of ' + AL_SHIFT.fresh[1] + ' answers judged good.</div>',
        { w: 460, cls: 'card gray hidden' }) +
      card('asf-a-al-sc', '<div class="hd">Gap 2 · a shortcut</div>' +
        '<div class="asf-a-li">In training, the best-rated answers were all <b>long</b>.</div>' +
        '<div class="asf-a-li">Pebble learned “longer is better” — not “clearer is better”.</div>' +
        '<div class="asf-a-note">The shortcut fits the training data and fails on new questions. Test outside the training pattern.</div>', 'red') +
      I('asf-a-al-tri', 60, 136, '<svg viewBox="0 0 380 250" width="380" height="250" aria-hidden="true"><polygon points="190,30 40,220 340,220" style="fill:color-mix(in srgb,var(--accent) 8%,transparent);stroke:var(--line-strong);stroke-width:2.5;stroke-linejoin:round"/></svg>' +
        '<span class="asf-a-tag green" style="position:absolute;left:140px;top:4px;width:100px">Helpful</span>' +
        '<span class="asf-a-tag blue" style="position:absolute;left:0;top:206px;width:100px">Honest</span>' +
        '<span class="asf-a-tag purple" style="position:absolute;left:280px;top:206px;width:100px">Harmless</span>', { w: 380, h: 250, cls: 'hidden' }) +
      card('asf-a-al-hc', '<div class="hd">When aims pull apart</div>' +
        '<div class="asf-a-li green"><b>Helpful vs harmless</b>: write the essay? Helps now, hurts learning.</div>' +
        '<div class="asf-a-li blue"><b>Honest vs helpful</b>: “I am not sure” is less satisfying, but true.</div>' +
        '<div class="asf-a-li purple"><b>Too harmless</b>: refusing safe questions is a failure too.</div>', 'gray') +
      [['Explain 3/4 + 1/8', 'Hint: what common denominator…'], ['Is my answer right?', 'Close! Check step 2 again…'], ['Just give me the answer', 'Let’s do the first step together…']].map(function (e, k) {
        return I('asf-a-al-e' + k, 20, 140 + k * 76, '<small>student: ' + e[0] + '</small>' + e[1], { w: 268, cls: 'asf-a-ans green hidden' });
      }).join('') +
      fig('asf-a-al-it', 372, 214, 'Pebble', 'learns the style', 'purple', true) +
      card('asf-a-al-itc', '<div class="hd">Instruction tuning</div>' +
        '<div class="asf-a-li">Show the model many <b>good examples</b> of the behaviour you want.</div>' +
        '<div class="asf-a-li">It learns the style: hints first, kind, accurate.</div>' +
        '<div class="asf-a-note">Good for teaching a style. Hard to cover every situation this way.</div>', 'green') +
      I('asf-a-al-aA', 20, 140, '<small>answer A</small>Here is the answer: 7/8.', { w: 220, cls: 'asf-a-ans gray hidden' }) +
      I('asf-a-al-aB', 260, 140, '<small>answer B</small>Turn 3/4 into eighths first. What do you get?', { w: 220, cls: 'asf-a-ans gray hidden' }) +
      I('asf-a-al-rm', 150, 330, '<i>reward model</i><b>learns “B-like is better”</b>', { w: 200, h: 54, cls: 'asf-a-stage purple hidden' }) +
      card('asf-a-al-rc', '<div class="hd">RLHF, in one picture</div>' +
        '<div class="asf-a-li">People see two answers and pick the better one.</div>' +
        '<div class="asf-a-li">A <b>reward model</b> learns to predict their choices; the main model is then trained to score well on it.</div>' +
        '<div class="asf-a-note">Mechanics (and DPO) are in the LLM track. Note the risk: it learns what <i>raters</i> like.</div>', 'purple') +
      AL_CAI.map(function (c, k) { return I('asf-a-al-x' + k, 20 + k * 160, 168, '<small>' + (k + 1) + ' · ' + c[0] + '</small>' + c[1], { w: 140, h: 96, cls: 'asf-a-ans ' + c[2] + ' hidden' }); }).join('') +
      I('asf-a-al-pr', 20, 290, '<small>principle 2</small>Help the student learn; do not hand over work they will be graded on.', { w: 460, cls: 'asf-a-quote purple hidden' }) +
      card('asf-a-al-cc', '<div class="hd">Constitutional approach</div>' +
        '<div class="asf-a-li">Write down a short list of <b>principles</b>.</div>' +
        '<div class="asf-a-li">The model critiques its own draft against them, then revises.</div>' +
        '<div class="asf-a-note">The rules are readable and easy to change. Their wording still needs care and testing.</div>', 'purple') +
      AL_CHK.map(function (c, k) { return I('asf-a-al-k' + k, 20 + k * 160, 160, '<i>' + c[0] + '</i><b style="white-space:normal;font-size:12.5px;font-weight:500">' + c[1] + '</b>', { w: 140, h: 86, cls: 'asf-a-stage ' + c[2] + ' hidden' }); }).join('') +
      I('asf-a-al-loop', 20, 276, 'Find a gap → fix the objective or the data → check again', { w: 460, cls: 'asf-a-say amber hidden' }) +
      card('asf-a-al-kc', '<div class="hd">Check it worked</div>' +
        '<div class="asf-a-li">Training methods <b>aim</b> behaviour; checks <b>confirm</b> it.</div>' +
        '<div class="asf-a-li">New uses, users and model versions open new gaps.</div>' +
        '<div class="asf-a-note">So alignment is a loop, not a box to tick once.</div>', 'blue') +
      moral('asf-a-al-moral', 'Say what you mean, reward what you mean — then check'),
    steps: [
      { line: alAt('# Alignment in plain', '- Getting AI', '- Intent →', '- A gap'), say: '<b>Alignment</b>: the system pursues what we really intend. Meaning passes from <b>intent</b> to a written <b>objective</b> to learned <b>behaviour</b>.', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-def'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
      }, wait: 4000 },
      { line: alAt('# Gap 1', '- We reward', '- A proxy'), say: 'Gap 1: the <b>wrong target</b>. Rewarded for star ratings, version A wins on stars — <b>' + AL_POL[0].up + '%</b> — but students learn far less.', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-g0 asf-a-al-prx asf-a-al-pc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        AL_POL.forEach(function (p, k) { a.css('asf-a-al-u' + k, 'width', '0'); a.css('asf-a-al-q' + k, 'width', '0'); });
        a.later(300, function () { AL_POL.forEach(function (p, k) { a.css('asf-a-al-u' + k, 'width', p.up + '%'); }); });
        a.later(1300, function () { AL_POL.forEach(function (p, k) { a.css('asf-a-al-q' + k, 'width', (p.gain / 10 * 100) + '%'); }); });
      }, wait: 4400 },
      { line: alAt('# Gap 2', '- Works in training'), say: 'Gap 2: a <b>shortcut</b>. The model fits its training (' + AL_TR + '% good) but drops to <b>' + AL_NEW + '%</b> on new kinds of question.', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-g1 asf-a-al-sh asf-a-al-sc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        a.css('asf-a-al-s0', 'width', '0'); a.css('asf-a-al-s1', 'width', '0');
        a.later(300, function () { a.css('asf-a-al-s0', 'width', AL_TR + '%'); a.css('asf-a-al-s1', 'width', AL_NEW + '%'); });
      }, wait: 4200 },
      { line: alAt('# Helpful, honest', '- Three aims'), say: 'Many teams aim for <b>helpful, honest and harmless</b>. Usually they agree; at the edges they pull apart — and refusing too much is a failure too.', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-tri asf-a-al-hc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
      }, wait: 4200 },
      { line: alAt('# How teams steer', '- Instruction tuning'), say: 'How do teams steer a model? First, <b>instruction tuning</b>: train on many examples of the behaviour you want.', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-it asf-a-al-itc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        range(3).forEach(function (k) { a.later(300 * k, function () { a.show('asf-a-al-e' + k); }); });
        a.later(1000, function () { a.draw('asf-a-al-w2'); });
      }, wait: 4000 },
      { line: alAt('- RLHF:'), say: '<b>RLHF</b>: people compare two answers. Here ' + AL_VOTES[1] + ' of ' + sum(AL_VOTES) + ' raters prefer B. A reward model learns those choices and guides training.', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-aA asf-a-al-aB asf-a-al-rc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        a.text('asf-a-al-aA', '<small>answer A · ' + AL_VOTES[0] + ' vote</small>Here is the answer: 7/8.<div class="asf-a-votes gray">' + range(AL_VOTES[0]).map(function () { return '<i></i>'; }).join('') + '</div>');
        a.text('asf-a-al-aB', '<small>answer B · ' + AL_VOTES[1] + ' votes</small>Turn 3/4 into eighths first. What do you get?<div class="asf-a-votes green">' + range(AL_VOTES[1]).map(function () { return '<i></i>'; }).join('') + '</div>');
        tone(a, 'asf-a-al-aB', 'green');
        a.later(900, function () { a.show('asf-a-al-rm'); a.draw('asf-a-al-w3'); });
      }, wait: 4400 },
      { line: alAt('- Constitutional', '  the model critiques', '- Mechanics'), say: 'A <b>constitutional approach</b> writes the rules down as principles. The model critiques its own draft against them, then revises.', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-pr asf-a-al-cc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        range(3).forEach(function (k) { a.later(500 * k, function () { a.show('asf-a-al-x' + k); }); });
      }, wait: 4400 },
      { line: alAt('# Check, then', '- Evals,'), say: 'Training <b>aims</b> the behaviour; checks <b>confirm</b> it: evals, red-teaming and monitoring of real use.', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-kc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        range(3).forEach(function (k) { a.later(300 * k, function () { a.show('asf-a-al-k' + k); }); });
        a.later(1100, function () { a.show('asf-a-al-loop'); });
      }, wait: 4000 },
      { line: alAt('- Alignment is never'), say: 'New users, new uses and new versions open new gaps. Alignment is a <b>loop</b>: say what you mean, reward it, check it — again.', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-g0 asf-a-al-g1 asf-a-al-loop asf-a-al-kc ' + ids('asf-a-al-k', 3).join(' ')); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        a.later(700, function () { a.show('asf-a-al-moral'); });
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------- "Go deeper" ---------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'safety-scope': {
      facts: [
        ['AI safety', 'making AI systems behave as intended and reducing the chance and impact of serious harm, across the whole life cycle'],
        ['Four areas', 'misuse (people cause harm on purpose), mistakes (errors, bias), misalignment (the wrong goal), systemic effects (harms at scale)'],
        ['Security vs safety', 'security keeps attackers out of the system; safety asks whether the system itself causes harm — they overlap'],
        ['Risk', 'often scored as likelihood × severity; many teams add a rule that the most severe risks are reviewed first, however rare'],
        ['Life cycle', 'design, train, test, launch and monitor — each stage has its own safety work']
      ],
      pitfalls: [
        'Treating safety as one test just before launch.',
        'Ranking only by likelihood × severity, so rare but catastrophic risks sink to the bottom.',
        'Thinking safety is only about far-future AI, or only about today’s products — the same habits serve both.',
        'Leaving users out: without an easy way to report problems, you learn about them last.'
      ],
      uses: [
        'Starting a new AI feature: write down the four areas and one example of each for your product.',
        'A risk workshop: score risks on a 5 × 5 grid, then pull every severity-5 item to the top.',
        'Explaining to colleagues how safety, security and ethics teams can work together.'
      ],
      interview: [
        { q: 'What is the difference between AI safety and AI security?', a: 'Security protects the system from attackers (stolen data, broken access). Safety asks whether the system itself causes harm through misuse, mistakes or misalignment. They overlap: a prompt injection that leaks data is both.' },
        { q: 'How would you decide which AI risks to work on first?', a: 'List them, score likelihood and severity, rank by the product — but review the most <b>severe</b> ones first even if they are rare, because the score hides them. Then re-score as you learn from monitoring.' }
      ]
    },
    'harm-types': {
      facts: [
        ['Taxonomy', 'a shared list of harm kinds that a team uses to test, label and count; adapt it to your product'],
        ['Who is harmed', 'an individual, a group (for example through bias), or society (for example through misinformation at scale)'],
        ['Paired audit', 'send the same input twice with one detail changed (such as a name) and compare outputs to spot bias'],
        ['Severity', 'how bad, how many people, and how hard it is to undo'],
        ['Rate', 'harm incidents per 1,000 conversations from a labelled sample — comparable over time']
      ],
      pitfalls: [
        'Only counting harms that users report; most go unreported.',
        'Treating every refusal as “safe” — refusing harmless requests is a harm to helpfulness and trust.',
        'Mixing up rare and frequent: one severe incident can matter more than many small ones.',
        'Measuring once at launch and never again.'
      ],
      uses: [
        'Writing a test set with examples of each harm kind for your product.',
        'Labelling a weekly sample of conversations and tracking rates.',
        'Agreeing an incident severity scale with support and legal teams.'
      ],
      interview: [
        { q: 'How would you check an essay-marking model for bias?', a: 'A paired audit: take real essays, change only the name or another group signal, and compare marks. Report the share of pairs that differ, look at the direction, and fix the data or marking guide.' },
        { q: 'How do you know if a harm is getting better or worse?', a: 'Sample real conversations, label them against your harm list, and report a <b>rate per 1,000</b> each week or month. Watch the trend after each change.' }
      ]
    },
    'alignment-basics': {
      facts: [
        ['Alignment', 'getting an AI system to pursue the goals its designers and users actually intend'],
        ['Outer gap', 'the written objective or reward does not match the real intent (a proxy)'],
        ['Inner gap', 'the system learns a shortcut that fits training but fails in new situations'],
        ['RLHF', 'reinforcement learning from human feedback: people compare answers, a reward model learns their choices, the model is trained toward it'],
        ['Constitutional approach', 'a written list of principles; the model critiques and revises its own outputs against them']
      ],
      pitfalls: [
        'Assuming a high score on a proxy (stars, clicks, thumbs-up) means the real goal is met.',
        'Testing only on questions that look like the training data.',
        'Treating “refuses a lot” as “well aligned”.',
        'Thinking alignment is finished once training ends.'
      ],
      uses: [
        'Choosing a success metric for an AI feature: pair a proxy with a measure of the real goal.',
        'Writing a short set of principles for how an assistant should behave.',
        'Planning evals that include new, unusual situations.'
      ],
      interview: [
        { q: 'Explain alignment to a non-technical colleague.', a: 'We want the system to do what we mean, not just what we wrote down. Meaning can get lost twice: when we turn our goal into a measurable target, and when the system learns a shortcut to hit that target.' },
        { q: 'What is the difference between RLHF and a constitutional approach?', a: 'RLHF learns from people choosing between answers. A constitutional approach writes principles down and has the model critique and revise its own drafts against them. Both need testing afterwards.' }
      ]
    }
  });
})();
