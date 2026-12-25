/* AI for Everyday Work track — Advanced lessons (level 'adv'): reusable templates, delegating multi-step
 * tasks, verifying numbers and citations, privacy and confidential data.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by the FULL line text
 * (finder throws if a line is missing, so notes, steps and their Japanese copies cannot drift apart).
 * Every step paints its full end state (paint() shows exactly the listed items and every row state is set),
 * so a deep link lands on the same picture as playback. Every class and id starts with taieveryday-adv-
 * (CSS: advanced.css). Provider-neutral: "the assistant". All people, companies and figures are fictional. */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'taieveryday-adv-';

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var STATES = P + 'ok ' + P + 'bad ' + P + 'fix ' + P + 'gone ' + P + 'off ' + P + 'run';
  var state = function (a, id, s) { a.rm(id, STATES); if (s) a.add(id, P + s); };
  var moral = function (id, text) { return I(P + id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* paint(a, 'k1 k2'): show exactly these short keys of the lesson, hide the rest */
  var painter = function (all) {
    var keys = all.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var off = keys.filter(function (k) { return on.indexOf(k) < 0; });
      if (off.length) a.hide(off.map(function (k) { return P + k; }).join(' '));
      if (on.length) a.show(on.map(function (k) { return P + k; }).join(' '));
    };
  };

  /* at('full line', ...) -> index (or array of indexes) of the note line equal to each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  var S = [];

  /* ======================= 1. Reusable Workflows and Templates ======================= */
  var tpCode = [
    '# Reusable Workflows and Templates',
    'Same task every week? Stop typing it fresh',
    'Save the prompt as a template with slots',
    '',
    '# Five slots',
    '- Role: who the assistant should act as',
    '- Context: the facts it cannot guess',
    '- Task: one clear verb and the goal',
    '- Format: length, layout, language',
    '- Checks: what it must flag or avoid',
    '',
    '# Save it with a checklist',
    '- Keep the template and a review checklist together',
    '- Each week, fill the slots; never rewrite the frame',
    '',
    '# Version it',
    '- v1, v2, v3: change one thing at a time',
    '- Write down what changed and why',
    '',
    '# Measure it',
    '- Minutes per run, before and after',
    '- Fixes each draft still needs',
    '- Keep a version only if both go down'
  ];
  var tpAt = finder(tpCode, 'reusable-templates');
  /* minutes and fixes per weekly run: no template, then template v1..v3 */
  var RUNS = [{ min: 45, fix: 6 }, { min: 20, fix: 4 }, { min: 15, fix: 2 }, { min: 12, fix: 1 }];
  var RUN_LABEL = ['No template', 'v1', 'v2', 'v3'];
  var WEEKS = 48;
  var SAVED = RUNS[0].min - RUNS[3].min;
  var YEAR_H = (SAVED * WEEKS / 60).toFixed(1);
  for (var r = 1; r < RUNS.length; r++) {
    if (!(RUNS[r].min < RUNS[r - 1].min && RUNS[r].fix < RUNS[r - 1].fix)) throw new Error('reusable-templates: data');
  }
  if (SAVED !== 33 || YEAR_H !== '26.4') throw new Error('reusable-templates: data drifted');
  var SLOTS = [
    ['Role', 'Project coordinator at Bluepine Consulting'],
    ['Context', '{this week’s notes}'],
    ['Task', 'Draft the Kawabe Foods weekly status report'],
    ['Format', '5 bullets, then a 2-line Japanese summary'],
    ['Checks', 'Flag any slipped date or open risk']
  ];
  var VERS = [
    ['v1', 'the five slots, nothing else'],
    ['v2', 'added format rules: drafts were too long'],
    ['v3', 'added the checks slot: a slipped date was missed']
  ];
  var tpSlots = SLOTS.map(function (s, k) {
    return '<div class="' + P + 'row" id="' + P + 'tp-s' + k + '"><i>' + s[0] + '</i><span>' + s[1] + '</span></div>';
  }).join('');
  var tpVers = VERS.map(function (v, k) {
    return '<div class="' + P + 'row" id="' + P + 'tp-v' + k + '"><i>' + v[0] + '</i><span>' + v[1] + '</span></div>';
  }).join('');
  var tpBars = RUNS.map(function (u, k) {
    return '<div class="' + P + 'brow" id="' + P + 'tp-b' + k + '"><i>' + RUN_LABEL[k] + '</i>' +
      '<div class="' + P + 'track"><s class="' + (k ? 'green' : 'red') + '" style="width:' + Math.round(u.min / RUNS[0].min * 100) + '%"></s></div>' +
      '<b>' + u.min + ' min</b><em>' + u.fix + ' fixes</em></div>';
  }).join('');
  var tpAll = 'tp-old tp-tpl tp-chk tp-ver tp-bars tp-save tp-moral';
  var tpPaint = painter(tpAll);
  /* rows: which template slots / versions / bars are visible */
  var tpRows = function (a, slots, vers, bars) {
    for (var k = 0; k < SLOTS.length; k++) state(a, P + 'tp-s' + k, k < slots ? null : 'off');
    for (k = 0; k < VERS.length; k++) state(a, P + 'tp-v' + k, k < vers ? null : 'off');
    for (k = 0; k < RUNS.length; k++) state(a, P + 'tp-b' + k, k < bars ? null : 'off');
  };
  S.push({
    level: 'adv', id: 'reusable-templates', title: 'Reusable Workflows and Templates', pillar: 'Workflows', file: 'reusable-templates.md',
    tag: 'Turn a task you repeat into a <b>template with slots</b>, improve it in versions, and measure the time it saves.',
    code: tpCode.join('\n'),
    html:
      I(P + 'tp-old', 20, 40, '<div class="hd">Monday 9:00 · typed fresh</div>' +
        '<p class="' + P + 'p">“Hi, can you write the status report for Kawabe Foods? This week we had the tasting session, and the label print slipped, and also…”</p>' +
        '<div class="' + P + 'row ' + P + 'bad"><span>Different every week · nothing to improve</span></div>',
        { w: 340, cls: 'card red hidden' }) +
      I(P + 'tp-tpl', 20, 40, '<div class="hd">Status-report template</div>' + tpSlots, { w: 340, cls: 'card blue hidden' }) +
      I(P + 'tp-chk', 20, 298, '<div class="hd">Review checklist</div><div class="' + P + 'cells">' +
        '<span>✓ Dates match the plan</span><span>✓ Names and numbers checked</span></div>',
        { w: 340, cls: 'card purple hidden' }) +
      I(P + 'tp-ver', 400, 40, '<div class="hd">Versions</div>' + tpVers, { w: 380, cls: 'card amber hidden' }) +
      I(P + 'tp-bars', 400, 200, '<div class="hd">Per weekly run</div>' + tpBars, { w: 380, cls: 'card gray hidden' }) +
      I(P + 'tp-save', 400, 340, 'Saved: <b>' + SAVED + ' min</b> a week · <b>' + YEAR_H + ' h</b> over ' + WEEKS + ' weeks',
        { w: 380, cls: P + 'note green hidden' }) +
      moral('tp-moral', 'Save the frame, fill the slots, measure every version'),
    steps: [
      { line: tpAt('# Reusable Workflows and Templates', 'Same task every week? Stop typing it fresh'),
        say: 'Every Monday Aiko types the Kawabe Foods status request <b>from scratch</b>. It takes ' + RUNS[0].min + ' minutes and the draft needs ' + RUNS[0].fix + ' fixes.',
        run: function (a) { tpPaint(a, 'tp-old tp-bars'); tpRows(a, 0, 0, 1); a.flash(P + 'tp-old'); }, wait: 3600 },
      { line: tpAt('Save the prompt as a template with slots', '# Five slots', '- Role: who the assistant should act as'),
        say: 'She saves the request as a <b>template</b> with five slots. Slot one, <b>Role</b>: who the assistant should act as.',
        run: function (a) { tpPaint(a, 'tp-tpl tp-bars'); tpRows(a, 1, 0, 1); a.flash(P + 'tp-s0'); }, wait: 3400 },
      { line: tpAt('- Context: the facts it cannot guess', '- Task: one clear verb and the goal'),
        say: '<b>Context</b> holds the facts it cannot guess: this week’s notes. <b>Task</b> is one clear verb and the goal.',
        run: function (a) { tpPaint(a, 'tp-tpl tp-bars'); tpRows(a, 3, 0, 1); a.flash(P + 'tp-s1 ' + P + 'tp-s2'); }, wait: 3600 },
      { line: tpAt('- Format: length, layout, language', '- Checks: what it must flag or avoid'),
        say: '<b>Format</b> fixes length, layout and language. <b>Checks</b> says what it must flag, such as a slipped date.',
        run: function (a) { tpPaint(a, 'tp-tpl tp-bars'); tpRows(a, 5, 0, 1); a.flash(P + 'tp-s3 ' + P + 'tp-s4'); }, wait: 3600 },
      { line: tpAt('# Save it with a checklist', '- Keep the template and a review checklist together', '- Each week, fill the slots; never rewrite the frame'),
        say: 'The template lives next to a short <b>review checklist</b>. Each week she only fills the Context slot; the frame stays the same.',
        run: function (a) { tpPaint(a, 'tp-tpl tp-chk tp-bars'); tpRows(a, 5, 0, 1); a.flash(P + 'tp-s1'); }, wait: 3800 },
      { line: tpAt('# Version it', '- v1, v2, v3: change one thing at a time'),
        say: 'Version 1 is just the five slots. The first run with it takes ' + RUNS[1].min + ' minutes instead of ' + RUNS[0].min + ' minutes.',
        run: function (a) { tpPaint(a, 'tp-tpl tp-chk tp-ver tp-bars'); tpRows(a, 5, 1, 2); a.flash(P + 'tp-v0 ' + P + 'tp-b1'); }, wait: 3600 },
      { line: tpAt('- v1, v2, v3: change one thing at a time', '- Write down what changed and why'),
        say: 'She changes <b>one thing at a time</b> and writes down why: v2 adds format rules, v3 adds the checks slot.',
        run: function (a) { tpPaint(a, 'tp-tpl tp-chk tp-ver tp-bars'); tpRows(a, 5, 3, 2); a.flash(P + 'tp-v1 ' + P + 'tp-v2'); }, wait: 3800 },
      { line: tpAt('# Measure it', '- Minutes per run, before and after', '- Fixes each draft still needs', '- Keep a version only if both go down'),
        say: 'Minutes fall ' + RUNS.map(function (u) { return u.min; }).join(' → ') + ' and fixes fall ' + RUNS.map(function (u) { return u.fix; }).join(' → ') + '. Both go down, so each version stays.',
        run: function (a) { tpPaint(a, 'tp-tpl tp-chk tp-ver tp-bars'); tpRows(a, 5, 3, 4); a.flash(P + 'tp-b2 ' + P + 'tp-b3'); }, wait: 4000 },
      { line: tpAt('- Minutes per run, before and after'),
        say: 'From ' + RUNS[0].min + ' to ' + RUNS[3].min + ' minutes saves <b>' + SAVED + ' minutes a week</b>: about <b>' + YEAR_H + ' hours</b> over ' + WEEKS + ' working weeks.',
        run: function (a) { tpPaint(a, 'tp-tpl tp-chk tp-ver tp-bars tp-save'); tpRows(a, 5, 3, 4); a.flash(P + 'tp-save'); }, wait: 3800 },
      { say: 'Save the <b>frame</b>, fill the slots, and measure every version.',
        run: function (a) { tpPaint(a, 'tp-tpl tp-chk tp-ver tp-bars tp-save tp-moral'); tpRows(a, 5, 3, 4); }, wait: 3400 }
    ]
  });

  /* ======================= 2. Delegating Multi-Step Tasks ======================= */
  var dlCode = [
    '# Delegating Multi-Step Tasks',
    'Big asks in one go fail quietly',
    'Split the job into steps with gates',
    '',
    '# Brief the assistant',
    '- Inputs: the exact files and facts to use',
    '- Goal: who reads the result and why',
    '- Done means: a finish line you can check',
    '',
    '# Steps and gates',
    '- 1. Extract prices from the three files',
    '- 2. Build the comparison table',
    '- 3. Draft a one-page summary',
    '- Gate: you review before the next step starts',
    '',
    '# Catch errors early',
    '- A wrong number in step 1 spreads to every later step',
    '- Fixing it at the gate costs minutes, not hours',
    '',
    '# Humans stay in the loop',
    '- Sending, signing and paying: a person decides',
    '- The final judgement and the tone: a person decides'
  ];
  var dlAt = finder(dlCode, 'delegate-multistep');
  var DSTEPS = [['Extract prices', 10], ['Build the table', 15], ['Draft the summary', 20]];
  var PRODUCTS = 12, FIX_GATE = 5;
  var FIX_LATE = FIX_GATE + DSTEPS[1][1] + DSTEPS[2][1];
  var WRONG = 3800, RIGHT = 380;
  if (FIX_LATE !== 40 || WRONG !== RIGHT * 10) throw new Error('delegate-multistep: data drifted');
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var DX = [300, 465, 630];
  var dlSteps = DSTEPS.map(function (s, k) {
    return I(P + 'dl-s' + k, DX[k], 40, '<div class="hd">Step ' + (k + 1) + '</div><div class="' + P + 'big">' + s[0] + '</div><small class="' + P + 'sm">' + s[1] + ' min</small>',
      { w: 150, h: 64, cls: 'card gray hidden' });
  }).join('');
  var dlGates = DSTEPS.map(function (s, k) {
    return I(P + 'dl-g' + k, DX[k], 140, '<span id="' + P + 'dl-gt' + k + '">gate · you check</span>', { w: 150, cls: P + 'gate gray hidden' });
  }).join('');
  var BRIEF = [
    ['Inputs', '3 supplier price lists (attached)'],
    ['Goal', 'Kawabe Foods’ sales lead picks a supplier'],
    ['Done', PRODUCTS + ' products, each price tagged with its file, plus a 1-page summary']
  ];
  var dlBrief = BRIEF.map(function (b, k) {
    return '<div class="' + P + 'row" id="' + P + 'dl-r' + k + '"><i>' + b[0] + '</i><span>' + b[1] + '</span></div>';
  }).join('');
  var dlKeys = 'dl-big dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2 dl-err dl-cost dl-human dl-moral';
  var dlPaintBase = painter(dlKeys);
  var GATE_TEXT = { wait: 'gate · you check', bad: '✗ price wrong', ok: '✓ passed' };
  /* brief rows shown, then per step: '' waiting, 'run' running/done, and gate: wait / bad / ok */
  var dlState = function (a, briefRows, steps, gates) {
    for (var k = 0; k < BRIEF.length; k++) state(a, P + 'dl-r' + k, k < briefRows ? null : 'off');
    for (k = 0; k < 3; k++) {
      tone(a, P + 'dl-s' + k, steps[k] === 'd' ? 'green' : steps[k] === 'r' ? 'blue' : 'gray');
      var g = gates[k] === 'b' ? 'bad' : gates[k] === 'o' ? 'ok' : 'wait';
      tone(a, P + 'dl-g' + k, g === 'bad' ? 'red' : g === 'ok' ? 'green' : 'gray');
      a.text(P + 'dl-gt' + k, GATE_TEXT[g]);
    }
    tone(a, P + 'dl-err', gates.charAt(0) === 'o' ? 'green' : 'red');
  };
  S.push({
    level: 'adv', id: 'delegate-multistep', title: 'Delegating Multi-Step Tasks', pillar: 'Delegation', file: 'delegate-multistep.md',
    tag: 'Give the assistant a <b>brief</b>, split the job into steps, and <b>review at each gate</b>; people keep the final say.',
    code: dlCode.join('\n'),
    html:
      I(P + 'dl-big', 20, 40, '<div class="hd">One big ask</div>' +
        '<p class="' + P + 'p">“Compare all the supplier prices and write it up for the client.”</p>' +
        '<div class="' + P + 'row ' + P + 'bad"><span>No inputs, no finish line, nothing to check along the way</span></div>',
        { w: 250, cls: 'card red hidden' }) +
      I(P + 'dl-brief', 20, 40, '<div class="hd">The brief</div>' + dlBrief, { w: 250, cls: 'card blue hidden' }) +
      dlSteps + dlGates +
      I(P + 'dl-err', 300, 195, '<div class="hd">Gate 1 finds</div>' +
        '<div class="' + P + 'row"><span>Yuzu Ponzu 500 ml</span></div>' +
        '<div class="' + P + 'row ' + P + 'bad"><i>step 1</i><span>' + yen(WRONG) + '</span></div>' +
        '<div class="' + P + 'row ' + P + 'ok"><i>file B</i><span>' + yen(RIGHT) + ' (row 7)</span></div>',
        { w: 230, cls: 'card red hidden' }) +
      I(P + 'dl-cost', 545, 195, '<div class="hd">Cost of the fix</div>' +
        '<div class="' + P + 'brow"><i>At gate 1</i><div class="' + P + 'track"><s class="green" style="width:' + Math.round(FIX_GATE / FIX_LATE * 100) + '%"></s></div><b>' + FIX_GATE + ' min</b></div>' +
        '<div class="' + P + 'brow"><i>At the end</i><div class="' + P + 'track"><s class="red" style="width:100%"></s></div><b>' + FIX_LATE + ' min</b></div>',
        { w: 235, cls: 'card amber hidden' }) +
      I(P + 'dl-human', 20, 312, '<div class="hd">A person only</div><div class="' + P + 'cells">' +
        '<span>✉ Send to the client</span><span>✍ Sign</span><span>¥ Pay</span><span>⚖ Final judgement</span></div>',
        { w: 760, cls: 'card purple hidden' }) +
      moral('dl-moral', 'Brief it, split it, check each gate, keep the final say'),
    steps: [
      { line: dlAt('# Delegating Multi-Step Tasks', 'Big asks in one go fail quietly'),
        say: 'Dev asks the assistant to compare supplier prices and write it up <b>in one go</b>. The result looks tidy, but nobody can tell which numbers are right.',
        run: function (a) { dlPaintBase(a, 'dl-big'); dlState(a, 0, '...', '...'); a.flash(P + 'dl-big'); }, wait: 3800 },
      { line: dlAt('# Brief the assistant', '- Inputs: the exact files and facts to use', '- Goal: who reads the result and why'),
        say: 'He writes a <b>brief</b> instead: the exact <b>inputs</b> (three price lists) and the <b>goal</b>: who reads the result and why.',
        run: function (a) { dlPaintBase(a, 'dl-brief'); dlState(a, 2, '...', '...'); a.flash(P + 'dl-r0 ' + P + 'dl-r1'); }, wait: 3600 },
      { line: dlAt('- Done means: a finish line you can check'),
        say: 'And a finish line he can check: ' + PRODUCTS + ' products, <b>every price tagged with its file</b>, plus a one-page summary.',
        run: function (a) { dlPaintBase(a, 'dl-brief'); dlState(a, 3, '...', '...'); a.flash(P + 'dl-r2'); }, wait: 3600 },
      { line: dlAt('# Steps and gates', '- 1. Extract prices from the three files', '- 2. Build the comparison table', '- 3. Draft a one-page summary', '- Gate: you review before the next step starts'),
        say: 'Then he splits the job into <b>three steps</b>, with a <b>gate</b> after each: he reviews before the next step starts.',
        run: function (a) { dlPaintBase(a, 'dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2'); dlState(a, 3, '...', '...'); }, wait: 3600 },
      { line: dlAt('- 1. Extract prices from the three files', '- Gate: you review before the next step starts'),
        say: 'At gate 1 Dev spot-checks three prices against the files. Yuzu Ponzu shows ' + yen(WRONG) + '; file B says <b>' + yen(RIGHT) + '</b>.',
        run: function (a) { dlPaintBase(a, 'dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2 dl-err'); dlState(a, 3, 'r..', 'b..'); a.flash(P + 'dl-err'); }, wait: 3800 },
      { line: dlAt('# Catch errors early', '- A wrong number in step 1 spreads to every later step', '- Fixing it at the gate costs minutes, not hours'),
        say: 'Fixed now, it costs ' + FIX_GATE + ' minutes. Found at the end, steps 2 and 3 would need redoing: ' + FIX_GATE + ' + ' + DSTEPS[1][1] + ' + ' + DSTEPS[2][1] + ' = <b>' + FIX_LATE + ' minutes</b>.',
        run: function (a) { dlPaintBase(a, 'dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2 dl-err dl-cost'); dlState(a, 3, 'r..', 'b..'); a.flash(P + 'dl-cost'); }, wait: 4000 },
      { line: dlAt('- 2. Build the comparison table', '- 3. Draft a one-page summary'),
        say: 'With the fix in, steps 2 and 3 run and pass their gates. Each review is quick because <b>each step is small</b>.',
        run: function (a) { dlPaintBase(a, 'dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2 dl-err dl-cost'); dlState(a, 3, 'ddd', 'ooo'); a.flash(P + 'dl-g1 ' + P + 'dl-g2'); }, wait: 3600 },
      { line: dlAt('# Humans stay in the loop', '- Sending, signing and paying: a person decides', '- The final judgement and the tone: a person decides'),
        say: 'Some steps never go to the assistant: <b>sending, signing, paying</b> and the final judgement stay with a person.',
        run: function (a) { dlPaintBase(a, 'dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2 dl-err dl-cost dl-human'); dlState(a, 3, 'ddd', 'ooo'); a.flash(P + 'dl-human'); }, wait: 3800 },
      { say: '<b>Brief</b> it, split it, check each gate, and keep the final say.',
        run: function (a) { dlPaintBase(a, 'dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2 dl-err dl-cost dl-human dl-moral'); dlState(a, 3, 'ddd', 'ooo'); }, wait: 3400 }
    ]
  });

  /* ======================= 3. Verifying Numbers and Citations ======================= */
  var vfCode = [
    '# Verifying Numbers and Citations',
    'Fluent text can hide wrong figures',
    'Check every number before it leaves you',
    '',
    '# Recompute',
    '- Add up the totals again yourself',
    '- Redo each percentage from its parts',
    '',
    '# Trace each figure',
    '- Every number points to one source',
    '- Units match: yen, thousands, millions',
    '',
    '# Check the citations',
    '- Does the source exist? Open it',
    '- Does it say what the draft claims?',
    '- Is the date recent enough, and stated?',
    '',
    '# Mark the result',
    '- Each line: verified, corrected or removed',
    '- No source found? The claim goes'
  ];
  var vfAt = finder(vfCode, 'verify-numbers-citations');
  var REG = [420, 260, 180, 140];           /* ¥M by region */
  var TOTAL = REG.reduce(function (s, v) { return s + v; }, 0);
  var DRAFT_TOTAL = 1100, LAST = 900, DRAFT_GROWTH = 12;
  var GROWTH = ((TOTAL - LAST) / LAST * 100).toFixed(1);
  if (TOTAL !== 1000 || GROWTH !== '11.1' || DRAFT_TOTAL === TOTAL) throw new Error('verify-numbers-citations: data drifted');
  var DRAFT = [
    'Kanto: ¥' + REG[0] + 'M',
    'Kansai: ¥' + REG[1] + 'M',
    'Chubu: ¥' + REG[2] + 'M',
    'Kyushu: 140,000 (¥ thousand)',
    'Total: ¥1,100M',
    'Up ' + DRAFT_GROWTH + '% on 2024 (¥' + LAST + 'M) [1]',
    '62% of shoppers read labels [2]',
    'The market grows 5% a year [3]'
  ];
  var FIXED = [
    DRAFT[0], DRAFT[1], DRAFT[2],
    'Kyushu: ¥' + REG[3] + 'M',
    'Total: ¥1,000M',
    'Up ' + GROWTH + '% on 2024 (¥' + LAST + 'M) [1]',
    '62% of shoppers read labels [2]',
    'The market grew 5% a year (2019 data) [3]'
  ];
  var MARK = { n: '', o: '✓', b: '✗', f: '✎', x: '–' };
  var FINAL = 'ooofffxf';
  var tally = { o: 0, f: 0, x: 0 };
  FINAL.split('').forEach(function (c) { tally[c]++; });
  if (tally.o !== 3 || tally.f !== 4 || tally.x !== 1 || FINAL.length !== DRAFT.length) throw new Error('verify-numbers-citations: tally');
  var vfRowsHtml = DRAFT.map(function (t, k) {
    return '<div class="' + P + 'row' + (k === 4 ? ' ' + P + 'sum' : '') + '" id="' + P + 'vf-r' + k + '"><span id="' + P + 'vf-t' + k + '">' + t + '</span><b class="' + P + 'mk" id="' + P + 'vf-m' + k + '"></b></div>';
  }).join('');
  /* spec: one char per draft line: n neutral, o verified, b wrong, f corrected, x removed */
  var vfRows = function (a, spec) {
    for (var k = 0; k < DRAFT.length; k++) {
      var c = spec.charAt(k);
      state(a, P + 'vf-r' + k, c === 'o' ? 'ok' : c === 'b' ? 'bad' : c === 'f' ? 'fix' : c === 'x' ? 'gone' : null);
      a.text(P + 'vf-t' + k, c === 'f' ? FIXED[k] : DRAFT[k]);
      a.text(P + 'vf-m' + k, MARK[c]);
    }
  };
  var vfCalc = function (a, n) { for (var k = 0; k < 3; k++) state(a, P + 'vf-c' + k, k < n ? null : 'off'); };
  var vfSrc = function (a, n) { for (var k = 0; k < 3; k++) state(a, P + 'vf-q' + k, k < n ? null : 'off'); };
  var vfPaint = painter('vf-draft vf-calc vf-src vf-tally vf-moral');
  S.push({
    level: 'adv', id: 'verify-numbers-citations', title: 'Verifying Numbers and Citations', pillar: 'Checking', file: 'verify-numbers-citations.md',
    tag: '<b>Recompute</b> every figure, <b>trace</b> it to a source, and open each citation before the draft leaves you.',
    code: vfCode.join('\n'),
    html:
      I(P + 'vf-draft', 20, 40, '<div class="hd">Assistant draft · regional sales</div>' + vfRowsHtml, { w: 370, cls: 'card gray hidden' }) +
      I(P + 'vf-calc', 410, 40, '<div class="hd">Recompute</div>' +
        '<div class="' + P + 'row" id="' + P + 'vf-c0"><span>' + REG.join(' + ') + ' = <b>' + TOTAL.toLocaleString('en-US') + '</b> (draft: ' + DRAFT_TOTAL.toLocaleString('en-US') + ')</span></div>' +
        '<div class="' + P + 'row" id="' + P + 'vf-c1"><span>(' + TOTAL.toLocaleString('en-US') + ' − ' + LAST + ') ÷ ' + LAST + ' = <b>' + GROWTH + '%</b> (draft: ' + DRAFT_GROWTH + '%)</span></div>' +
        '<div class="' + P + 'row" id="' + P + 'vf-c2"><span>140,000 thousand yen = <b>¥140M</b>: same value, same unit now</span></div>',
        { w: 370, cls: 'card blue hidden' }) +
      I(P + 'vf-src', 410, 206, '<div class="hd">Open each source</div>' +
        '<div class="' + P + 'row ' + P + 'ok" id="' + P + 'vf-q0"><i>[1]</i><span>Kawabe Foods annual report: found; it says ¥' + LAST + 'M for 2024</span></div>' +
        '<div class="' + P + 'row ' + P + 'bad" id="' + P + 'vf-q1"><i>[2]</i><span>“Food Trends Weekly” article: does not exist</span></div>' +
        '<div class="' + P + 'row ' + P + 'fix" id="' + P + 'vf-q2"><i>[3]</i><span>Industry survey: real, but from 2019</span></div>',
        { w: 370, cls: 'card purple hidden' }) +
      I(P + 'vf-tally', 20, 352, '<span class="chip green">✓ ' + tally.o + ' verified</span> <span class="chip amber">✎ ' + tally.f + ' corrected</span> <span class="chip red">– ' + tally.x + ' removed</span>',
        { w: 400, cls: P + 'chips hidden' }) +
      moral('vf-moral', 'Recompute, trace, open the source: then send'),
    steps: [
      { line: vfAt('# Verifying Numbers and Citations', 'Fluent text can hide wrong figures', 'Check every number before it leaves you'),
        say: 'The assistant drafted a regional sales summary for Kawabe Foods. It reads smoothly, but <b>every number</b> still needs checking.',
        run: function (a) { vfPaint(a, 'vf-draft'); vfRows(a, 'nnnnnnnn'); vfCalc(a, 0); vfSrc(a, 0); a.flash(P + 'vf-draft'); }, wait: 3600 },
      { line: vfAt('# Recompute', '- Add up the totals again yourself'),
        say: 'Add the regions yourself: ' + REG.join(' + ') + ' = <b>' + TOTAL.toLocaleString('en-US') + '</b>. The draft’s total of ' + DRAFT_TOTAL.toLocaleString('en-US') + ' is wrong.',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc'); vfRows(a, 'nnnnbnnn'); vfCalc(a, 1); vfSrc(a, 0); a.flash(P + 'vf-c0 ' + P + 'vf-r4'); }, wait: 3800 },
      { line: vfAt('- Redo each percentage from its parts'),
        say: 'Redo the growth from its parts: (' + TOTAL + ' − ' + LAST + ') ÷ ' + LAST + ' = <b>' + GROWTH + '%</b>, not ' + DRAFT_GROWTH + '%.',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc'); vfRows(a, 'nnnnbbnn'); vfCalc(a, 2); vfSrc(a, 0); a.flash(P + 'vf-c1 ' + P + 'vf-r5'); }, wait: 3800 },
      { line: vfAt('# Trace each figure', '- Every number points to one source', '- Units match: yen, thousands, millions'),
        say: 'Trace each region to the sales file: three match. Kyushu is in <b>thousands</b> while the rest are in millions, so it is rewritten as ¥140M.',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc'); vfRows(a, 'ooofbbnn'); vfCalc(a, 3); vfSrc(a, 0); a.flash(P + 'vf-c2 ' + P + 'vf-r3'); }, wait: 4000 },
      { line: vfAt('# Check the citations', '- Does the source exist? Open it', '- Does it say what the draft claims?'),
        say: 'Open each source. [1] exists and says ¥' + LAST + 'M for 2024. [2] <b>does not exist</b>: the assistant invented a plausible title.',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc vf-src'); vfRows(a, 'ooofbbbn'); vfCalc(a, 3); vfSrc(a, 2); a.flash(P + 'vf-q1 ' + P + 'vf-r6'); }, wait: 4000 },
      { line: vfAt('- Is the date recent enough, and stated?'),
        say: '[3] is real but from <b>2019</b>, and the draft presents it as today’s trend. The line now states the year.',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc vf-src'); vfRows(a, 'ooofbbbf'); vfCalc(a, 3); vfSrc(a, 3); a.flash(P + 'vf-q2 ' + P + 'vf-r7'); }, wait: 3800 },
      { line: vfAt('# Mark the result', '- Each line: verified, corrected or removed'),
        say: 'Correct the total and the growth line, so every line is now <b>verified or corrected</b>.',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc vf-src'); vfRows(a, 'ooofffbf'); vfCalc(a, 3); vfSrc(a, 3); a.flash(P + 'vf-r4 ' + P + 'vf-r5'); }, wait: 3400 },
      { line: vfAt('- No source found? The claim goes'),
        say: 'The “62%” claim has no real source, so it is <b>removed</b>, not softened.',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc vf-src'); vfRows(a, FINAL); vfCalc(a, 3); vfSrc(a, 3); a.flash(P + 'vf-r6'); }, wait: 3200 },
      { line: vfAt('- Each line: verified, corrected or removed'),
        say: 'Result: ' + tally.o + ' lines verified, ' + tally.f + ' corrected, ' + tally.x + ' removed. Only now does the summary go to the client.',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc vf-src vf-tally'); vfRows(a, FINAL); vfCalc(a, 3); vfSrc(a, 3); a.flash(P + 'vf-tally'); }, wait: 3600 },
      { say: '<b>Recompute</b>, trace, open the source; then send.',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc vf-src vf-tally vf-moral'); vfRows(a, FINAL); vfCalc(a, 3); vfSrc(a, 3); }, wait: 3400 }
    ]
  });

  /* ======================= 4. Privacy and Confidential Data ======================= */
  var pvCode = [
    '# Privacy and Confidential Data',
    'What you paste may leave your control',
    'Check the data class before you paste',
    '',
    '# Four classes',
    '- Public: already published, fine to use',
    '- Internal: for staff, approved tools only',
    '- Confidential: client or deal data, need-to-know',
    '- Personal: names, contacts, IDs: remove or anonymise',
    '',
    '# Approved tools only',
    '- Use the assistant your company approved',
    '- Know its settings: data retention, training use',
    '',
    '# Redact before you paste',
    '- Names become roles: Customer A, Person 1',
    '- Remove phone numbers, emails and ID numbers',
    '- Keep only what the task needs',
    '',
    '# Contracts and law',
    '- An NDA may forbid sharing client data with outside services',
    '- Privacy laws, such as Japan’s APPI, protect personal information',
    '- Unsure? Ask your manager or legal team first'
  ];
  var pvAt = finder(pvCode, 'privacy-rules');
  var CLS = ['pub', 'int', 'con', 'per'];
  var CLS_TONE = { pub: 'green', int: 'blue', con: 'amber', per: 'red' };
  var CLS_NAME = ['Public', 'Internal', 'Confidential', 'Personal'];
  var CLS_RULE = ['Fine to use', 'Approved tools only', 'Need-to-know only', 'Remove or anonymise'];
  var RAW = [
    ['Product', 'Yuzu Ponzu 500 ml', 'pub'],
    ['Complaint', 'The cap leaked in transit', 'int'],
    ['Weekly sales', '1,240 bottles', 'int'],
    ['Kawabe discount', '18% off list price', 'con'],
    ['Customer', 'Haruto Ishida', 'per'],
    ['Phone', '090-0000-1111', 'per']
  ];
  var count = function (upto) {
    var c = { pub: 0, int: 0, con: 0, per: 0 };
    for (var k = 0; k < upto; k++) c[RAW[k][2]]++;
    return c;
  };
  var ALLC = count(RAW.length);
  if (ALLC.pub !== 1 || ALLC.int !== 2 || ALLC.con !== 1 || ALLC.per !== 2) throw new Error('privacy-rules: data drifted');
  var pvRaw = RAW.map(function (r, k) {
    return '<div class="' + P + 'row" id="' + P + 'pv-r' + k + '"><i>' + r[0] + '</i><span>' + r[1] + '</span></div>';
  }).join('');
  var BX = [390, 590], BY = [40, 135];
  var pvBins = CLS.map(function (c, k) {
    return I(P + 'pv-b' + k, BX[k % 2], BY[k >> 1], '<div class="hd">' + CLS_NAME[k] + ' <b class="' + P + 'cnt" id="' + P + 'pv-n' + k + '">0</b></div><small class="' + P + 'sm">' + CLS_RULE[k] + '</small>',
      { w: 190, cls: 'card ' + CLS_TONE[c] + ' hidden' });
  }).join('');
  var REDACT = [['Name', '→ Customer A'], ['Phone', '→ removed'], ['Discount, sales', '→ not needed']];
  var pvRed = REDACT.map(function (r, k) {
    return '<div class="' + P + 'row" id="' + P + 'pv-x' + k + '"><i>' + r[0] + '</i><span>' + r[1] + '</span></div>';
  }).join('');
  var pvPaint = painter('pv-raw pv-red pv-b0 pv-b1 pv-b2 pv-b3 pv-tools pv-law pv-moral');
  /* classify the first n raw rows; show the first m redaction rows */
  var pvState = function (a, n, m) {
    var c = count(n);
    for (var k = 0; k < RAW.length; k++) tone(a, P + 'pv-r' + k, k < n ? CLS_TONE[RAW[k][2]] : null);
    CLS.forEach(function (key, j) { a.text(P + 'pv-n' + j, String(c[key])); });
    for (k = 0; k < REDACT.length; k++) state(a, P + 'pv-x' + k, k < m ? null : 'off');
  };
  var BINS = 'pv-b0 pv-b1 pv-b2 pv-b3';
  S.push({
    level: 'adv', id: 'privacy-rules', title: 'Privacy and Confidential Data', pillar: 'Safety', file: 'privacy-rules.md',
    tag: '<b>Classify</b> the data, use <b>approved tools</b> only, and <b>redact</b> what the task does not need before you paste.',
    code: pvCode.join('\n'),
    html:
      I(P + 'pv-raw', 20, 40, '<div class="hd">Aiko’s notes</div>' + pvRaw, { w: 350, cls: 'card gray hidden' }) +
      I(P + 'pv-red', 20, 40, '<div class="hd">What Aiko pastes</div>' +
        '<p class="' + P + 'p">“Customer A reports that the cap of a Yuzu Ponzu 500 ml bottle leaked in transit. Draft a polite apology with a replacement offer.”</p>' + pvRed,
        { w: 350, cls: 'card green hidden' }) +
      pvBins +
      I(P + 'pv-tools', 390, 232, '<div class="' + P + 'cells">' +
        '<span class="' + P + 'bad">✗ Personal free account</span><span class="' + P + 'ok">✓ Company-approved assistant</span></div>',
        { w: 390, cls: P + 'plain hidden' }) +
      I(P + 'pv-law', 20, 300, '<div class="hd">Contracts and law</div><div class="' + P + 'cells">' +
        '<span>NDA: may forbid sharing client data</span><span>APPI: protects personal information</span><span>Unsure? Ask first</span></div>',
        { w: 760, cls: 'card purple hidden' }) +
      moral('pv-moral', 'Classify it, use approved tools, paste only what the task needs'),
    steps: [
      { line: pvAt('# Privacy and Confidential Data', 'What you paste may leave your control'),
        say: 'Aiko wants help replying to a customer complaint. Her notes mix <b>several kinds of data</b>, and what she pastes may leave her control.',
        run: function (a) { pvPaint(a, 'pv-raw'); pvState(a, 0, 0); a.flash(P + 'pv-raw'); }, wait: 3800 },
      { line: pvAt('Check the data class before you paste', '# Four classes', '- Public: already published, fine to use', '- Internal: for staff, approved tools only'),
        say: 'First she sorts each line into a <b>class</b>. The product name is public; the complaint and the sales figure are internal.',
        run: function (a) { pvPaint(a, 'pv-raw ' + BINS); pvState(a, 3, 0); a.flash(P + 'pv-b0 ' + P + 'pv-b1'); }, wait: 3800 },
      { line: pvAt('- Confidential: client or deal data, need-to-know'),
        say: 'The discount Kawabe Foods negotiated is <b>confidential</b>: client deal data, for people who need to know.',
        run: function (a) { pvPaint(a, 'pv-raw ' + BINS); pvState(a, 4, 0); a.flash(P + 'pv-r3 ' + P + 'pv-b2'); }, wait: 3600 },
      { line: pvAt('- Personal: names, contacts, IDs: remove or anonymise'),
        say: 'The customer’s name and phone number are <b>personal data</b>: ' + ALLC.per + ' lines that must be removed or anonymised.',
        run: function (a) { pvPaint(a, 'pv-raw ' + BINS); pvState(a, 6, 0); a.flash(P + 'pv-r4 ' + P + 'pv-r5 ' + P + 'pv-b3'); }, wait: 3600 },
      { line: pvAt('# Approved tools only', '- Use the assistant your company approved', '- Know its settings: data retention, training use'),
        say: 'Internal data goes only into the <b>company-approved</b> assistant, never a personal free account. She knows how long it keeps data and whether it trains on it.',
        run: function (a) { pvPaint(a, 'pv-raw ' + BINS + ' pv-tools'); pvState(a, 6, 0); a.flash(P + 'pv-tools'); }, wait: 4000 },
      { line: pvAt('# Redact before you paste', '- Names become roles: Customer A, Person 1', '- Remove phone numbers, emails and ID numbers'),
        say: 'Before pasting she <b>redacts</b>: the name becomes “Customer A” and the phone number is removed.',
        run: function (a) { pvPaint(a, 'pv-red ' + BINS + ' pv-tools'); pvState(a, 6, 2); a.flash(P + 'pv-x0 ' + P + 'pv-x1'); }, wait: 3600 },
      { line: pvAt('- Keep only what the task needs'),
        say: 'An apology needs no discount and no sales figures, so they stay out. <b>Keep only what the task needs.</b>',
        run: function (a) { pvPaint(a, 'pv-red ' + BINS + ' pv-tools'); pvState(a, 6, 3); a.flash(P + 'pv-x2'); }, wait: 3600 },
      { line: pvAt('# Contracts and law', '- An NDA may forbid sharing client data with outside services', '- Privacy laws, such as Japan’s APPI, protect personal information', '- Unsure? Ask your manager or legal team first'),
        say: 'Rules also come from outside: a client <b>NDA</b> may forbid outside services, and privacy laws such as Japan’s APPI protect personal information. Unsure? Ask first.',
        run: function (a) { pvPaint(a, 'pv-red ' + BINS + ' pv-tools pv-law'); pvState(a, 6, 3); a.flash(P + 'pv-law'); }, wait: 4200 },
      { say: '<b>Classify</b> it, use approved tools, and paste only what the task needs.',
        run: function (a) { pvPaint(a, 'pv-red ' + BINS + ' pv-tools pv-law pv-moral'); pvState(a, 6, 3); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'reusable-templates': {
      facts: [
        ['Prompt template', 'a saved request with a fixed frame and slots you fill each time'],
        ['Slot', 'a marked gap such as {this week’s notes} that changes per run while the frame stays'],
        ['Role · Context · Task · Format · Checks', 'five slots that cover most work requests'],
        ['Version note', 'one line per change: what changed, why, and what happened to time and fixes'],
        ['Time saved', 'minutes per run before minus after, times how often you run it']
      ],
      pitfalls: [
        'Rewriting the whole template every week, so nothing can be compared.',
        'Changing three things at once and not knowing which one helped.',
        'Measuring only speed: a faster draft that needs more fixes is not better.',
        'Saving real client data inside the template instead of in the slot.'
      ],
      uses: [
        'Weekly status reports, meeting follow-ups and monthly summaries.',
        'A shared team library of templates with an owner and a version history.',
        'Standard replies to common customer questions, checked by a person before sending.'
      ],
      interview: [
        { q: 'How would you make an AI-assisted task repeatable for a team?', a: 'Turn it into a template with clear slots (role, context, task, format, checks), store it with a review checklist, give it an owner and version notes, and track minutes and fixes per run.' },
        { q: 'How do you know a new template version is better?', a: 'Change one thing, run it on the same kind of input, and compare time per run and the number of fixes. Keep it only if quality holds or improves.' }
      ]
    },
    'delegate-multistep': {
      facts: [
        ['Brief', 'inputs, goal and definition of done, written before the work starts'],
        ['Definition of done', 'a checkable finish line, e.g. “every price tagged with its source file”'],
        ['Gate', 'a review point between steps; the next step starts only after it passes'],
        ['Error spread', 'a mistake in an early step is copied into every later step'],
        ['Human in the loop', 'a person approves actions with real effect: sending, signing, paying']
      ],
      pitfalls: [
        'Handing over a vague, one-line ask and checking only the final result.',
        'Letting the assistant pick its own sources when you meant specific files.',
        'Skipping gates because the early output “looked fine”.',
        'Letting an automated flow send or approve something with no person checking it.'
      ],
      uses: [
        'Price or vendor comparisons built from supplied files.',
        'Research → outline → draft → translation pipelines for reports.',
        'Data clean-up done in stages, with spot checks after each stage.'
      ],
      interview: [
        { q: 'How do you delegate a long task to an AI assistant safely?', a: 'Write a brief with inputs, goal and a checkable done; split it into small steps; review at a gate after each step; and keep actions such as sending, signing and paying with a person.' },
        { q: 'Why review after each step rather than only at the end?', a: 'Errors spread. A wrong figure in step 1 flows into every later step, so catching it early costs minutes instead of redoing everything.' }
      ]
    },
    'verify-numbers-citations': {
      facts: [
        ['Recompute', 'add up totals and redo percentages yourself from the parts'],
        ['Trace', 'each figure points to one source you can open'],
        ['Unit check', 'yen vs thousands vs millions; per month vs per year'],
        ['Fabricated citation', 'a source that looks real but does not exist; assistants can produce these'],
        ['Stale data', 'a real figure from an old year presented as current']
      ],
      pitfalls: [
        'Trusting a number because the sentence around it is fluent.',
        'Checking that a source exists but not that it says what the draft claims.',
        'Softening an unsupported claim (“about 60%”) instead of removing it.',
        'Mixing units in one table so the total is silently wrong.'
      ],
      uses: [
        'Client reports, proposals and slides with figures.',
        'Market summaries that quote outside studies.',
        'Any message where a number will drive a decision or a price.'
      ],
      interview: [
        { q: 'An AI draft cites a study you cannot find. What do you do?', a: 'Treat it as unsupported: search for it, and if it cannot be found, remove the claim or replace it with a verified source. Never keep a citation you have not opened.' },
        { q: 'How do you check a percentage in a draft?', a: 'Find the parts it came from, redo the calculation, and check the base, the period and the units match the claim.' }
      ]
    },
    'privacy-rules': {
      facts: [
        ['Public', 'already published; fine to use'],
        ['Internal', 'for staff; only in tools the company approved'],
        ['Confidential', 'client, deal or strategy data; need-to-know only'],
        ['Personal information', 'data that identifies a person: name, contact details, ID numbers'],
        ['APPI', 'Japan’s Act on the Protection of Personal Information, the main personal-data law in Japan'],
        ['Redaction', 'removing or replacing identifying details before sharing']
      ],
      pitfalls: [
        'Pasting a whole email thread when only one sentence is needed.',
        'Using a personal account because the approved tool is “slower”.',
        'Forgetting that an NDA can cover tools, not just people.',
        'Replacing a name but leaving an order number or phone that still identifies the person.'
      ],
      uses: [
        'Drafting replies to customer complaints with names removed.',
        'Summarising contracts or proposals only in approved tools.',
        'Team rules that say which data classes may go into which tools.'
      ],
      interview: [
        { q: 'A colleague wants to paste a client spreadsheet into an AI assistant. What do you check?', a: 'The data class, whether the tool is company-approved, the client contract or NDA, and whether personal data can be removed. Paste only what the task needs, and ask if unsure.' },
        { q: 'What makes redaction effective?', a: 'Removing every identifier, not just names: contact details, ID or order numbers and rare details that point to one person, while keeping what the task needs.' }
      ]
    }
  });
})();
