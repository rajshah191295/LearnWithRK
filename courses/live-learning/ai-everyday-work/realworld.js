/* AI for Everyday Work track: Real world lessons (level 'pro'): an AI-assisted client proposal,
 * a mistake caught by checking, and team guidelines for AI use.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s)
 * it illustrates, looked up by their FULL text with `at` (it throws if a line is missing, so the notes
 * and the steps cannot drift apart, in English or in Japanese).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest,
 * and every status text is set again), so a deep link or a jump lands on the same picture as playback.
 * Provider-neutral: "the assistant" is any AI chat assistant. All people, companies and figures are
 * fictional examples. Every class and id starts with taieveryday-pro- (CSS: realworld.css). */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'taieveryday-pro-';

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('full line a', 'full line b') -> index (or array of indexes) of the note line equal to each text */
  var finder = function (lines, who) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('ai-everyday-work realworld ' + who + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated, without the prefix) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[P + k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    var shown = Object.keys(keep);
    if (shown.length) a.show(shown);
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr, f) { return arr.reduce(function (s, v) { return s + (f ? f(v) : v); }, 0); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var field = function (label, value) { return '<div class="field"><i>' + label + '</i><b>' + value + '</b></div>'; };
  var S = [];

  /* ======================= 1. An AI-Assisted Client Proposal ======================= */
  /* hours per task: before (no assistant) and after (assistant + checks); people keep price & review */
  var CP_TASKS = [
    ['Outline', 4, 1], ['Research', 10, 4], ['First draft', 12, 4],
    ['Price and scope', 6, 6], ['JP / EN versions', 8, 3], ['Review gates', 4, 5]
  ];
  var CP_H0 = sum(CP_TASKS, function (t) { return t[1]; });
  var CP_H1 = sum(CP_TASKS, function (t) { return t[2]; });
  var CP_SAVE = Math.round((CP_H0 - CP_H1) / CP_H0 * 100);
  /* price in tenths of ¥1M, weeks per phase: set by the account lead, never by the assistant */
  var CP_PRICE = [['Discovery', 4, 18], ['Pilot in 3 stores', 8, 42], ['Rollout to 12 stores', 12, 60]];
  var CP_TOTAL = sum(CP_PRICE, function (p) { return p[2]; });
  var CP_WEEKS = sum(CP_PRICE, function (p) { return p[1]; });
  var yenM = function (t) { return '¥' + (t / 10).toFixed(1) + 'M'; };
  var yenMan = function (t) { return comma(t * 10) + '万円'; };
  if (CP_H0 !== 44 || CP_H1 !== 23 || CP_SAVE !== 48 || CP_TOTAL !== 120 || CP_WEEKS !== 24 || yenMan(CP_TOTAL) !== '1,200万円') {
    throw new Error('client-proposal: data drifted');
  }
  var cpCode = [
    '# An AI-Assisted Client Proposal',
    'Bluepine Consulting · client: Kawabe Foods',
    'Goal: cut food waste in 12 stores · 5 days to write',
    '',
    '# Let the assistant do the first pass',
    '- Outline: six sections from the brief',
    '- Research: public facts, each with a source',
    '- First draft: text to edit, not to send',
    '',
    '# People own the promises',
    '- Price, scope and dates: set by the account lead',
    '- Client facts: checked against the client’s own brief',
    '- Confidential data: only in approved tools',
    '',
    '# Two languages, one meaning',
    '- Draft in English, then a Japanese version',
    '- A fluent reviewer checks tone and keigo',
    '- Numbers must match in both versions',
    '',
    '# Three review gates',
    '- Gate 1: facts and sources (analyst)',
    '- Gate 2: price and commitments (manager)',
    '- Gate 3: language and tone (coordinator)',
    '',
    '# Result',
    '- Hours of work: ' + CP_H0 + ' → ' + CP_H1,
    '- The assistant drafts; people sign'
  ];
  var cpAt = finder(cpCode, 'client-proposal');

  var CP_STAGES = [['Brief', 'Human'], ['Outline', 'AI'], ['Research', 'AI + check'], ['Draft', 'AI'],
    ['Price', 'Human'], ['JP / EN', 'AI + check'], ['Review', 'Human']];
  var CP_SECT = ['Summary', 'Kawabe’s challenge', 'Our approach', 'Plan and price', 'Team', 'Risks and assumptions'];
  /* section status codes per step */
  var CP_ST = {
    e: ['—', 'gray'], o: ['Outline', 'gray'], r: ['Researched', 'blue'], d: ['AI draft', 'blue'],
    p: ['Price: to set', 'amber'], h: ['Human', 'purple'], c: ['Checked', 'green'], a: ['Approved', 'green']
  };
  var CP_STEP = ['eeeeee', 'oooooo', 'oroooo', 'drddpd', 'dcdhhd', 'dcdhhd', 'dcdhhd', 'aaaaaa', 'aaaaaa'];
  var CP_ACTIVE = [0, 1, 2, 3, 4, 4, 5, 6, 7];
  var CP_SIDE = ['brief', 'prompt', 'src', 'draft', 'price', 'data', 'lang', 'gates', 'hours'];
  var CP_ALL = ['doc', 'moral'].concat(CP_SIDE).map(function (k) { return P + 'cp-' + k; });

  var cpSide = function (k, html, t) { return I(P + 'cp-' + k, 410, 86, html, { w: 375, cls: 'card ' + t + ' ' + P + 'side hidden' }); };
  var cpBar = function (t) {
    var sc = 13;
    return '<div class="' + P + 'hrow"><span>' + t[0] + '</span><div class="' + P + 'hbars">' +
      '<i class="' + P + 'h0" style="width:' + t[1] * sc + 'px"></i><em>' + t[1] + ' h</em><br>' +
      '<i class="' + P + 'h1" style="width:' + t[2] * sc + 'px"></i><em>' + t[2] + ' h</em></div></div>';
  };
  var cpPaint = function (step) {
    return function (a) {
      var side = CP_SIDE[step];
      paint(a, CP_ALL, 'cp-doc cp-' + side + (step === CP_SIDE.length - 1 ? ' cp-moral' : ''));
      CP_STAGES.forEach(function (s, k) {
        var act = CP_ACTIVE[step];
        a.rm(P + 'cp-g' + k, P + 'now ' + P + 'done');
        if (k < act) a.add(P + 'cp-g' + k, P + 'done');
        if (k === act) a.add(P + 'cp-g' + k, P + 'now');
      });
      CP_STEP[step].split('').forEach(function (c, k) {
        a.text(P + 'cp-s' + k, CP_ST[c][0]); tone(a, P + 'cp-s' + k, CP_ST[c][1]);
      });
    };
  };
  var cpRun = function (step, extra) {
    var base = cpPaint(step);
    return function (a) { base(a); if (extra) extra(a); };
  };

  S.push({
    level: 'pro', id: 'client-proposal', title: 'An AI-Assisted Client Proposal', pillar: 'Client work', file: 'client-proposal.md',
    tag: 'The assistant writes the <b>first pass</b>; people own the <b>price, the promises and the facts</b>, checked at three gates.',
    code: cpCode.join('\n'),
    html:
      CP_STAGES.map(function (s, k) {
        return I(P + 'cp-g' + k, 15 + k * 111, 14, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 104, cls: P + 'stage' });
      }).join('') +
      I(P + 'cp-doc', 15, 86, '<div class="hd">Proposal · Kawabe Foods</div>' +
        CP_SECT.map(function (s, k) {
          return '<div class="' + P + 'sec"><span>' + (k + 1) + '. ' + s + '</span><b class="' + P + 'bdg gray" id="' + P + 'cp-s' + k + '">—</b></div>';
        }).join(''), { w: 380, cls: 'card gray hidden' }) +
      cpSide('brief', '<div class="hd">Brief from Kawabe Foods</div>' +
        field('Stores', '12') + field('Goal', 'Cut food waste') + field('Proposal due', 'in 5 days') + field('Written by', 'Aiko Mori'), 'gray') +
      cpSide('prompt', '<div class="hd">Prompt for the outline</div><p class="' + P + 'quote">“Here is a client brief. Propose six sections for a proposal to a retail client. Mark anything you are not sure of with [CHECK].”</p>' +
        '<p class="' + P + 'note">No prices, no client files: only the brief.</p>', 'blue') +
      cpSide('src', '<div class="hd">Research: every fact needs a source</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ Kawabe runs 12 stores · client brief</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ National food-loss data · official statistics page</div>' +
        '<div class="' + P + 'li ' + P + 'no">✗ “Rivals cut waste by 40%” · no source found</div>' +
        '<p class="' + P + 'note">Dev Patel opened each link. The claim with no source was removed.</p>', 'blue') +
      cpSide('draft', '<div class="hd">AI draft · 4. Plan and price</div>' +
        '<p class="' + P + 'quote">We propose three phases: discovery, a pilot in three stores, and a rollout to all twelve. <mark>[PRICE: Ken to set]</mark> <mark>[DATES: Ken to set]</mark></p>' +
        '<p class="' + P + 'note">The prompt said: leave price and dates as gaps for a person.</p>', 'blue') +
      cpSide('price', '<div class="hd">Set by Ken Ishida, account lead</div>' +
        CP_PRICE.map(function (p) { return field(p[0] + ' · ' + p[1] + ' wk', yenM(p[2])); }).join('') +
        '<div class="field ' + P + 'tot"><i>Total · ' + CP_WEEKS + ' wk</i><b>' + yenM(CP_TOTAL) + '</b></div>', 'purple') +
      cpSide('data', '<div class="hd">What goes into the assistant?</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ The brief, our outline, public facts</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ Notes with names and figures removed</div>' +
        '<div class="' + P + 'li ' + P + 'no">✗ Kawabe’s sales files (not cleared for any tool yet)</div>' +
        '<div class="' + P + 'li ' + P + 'no">✗ Our price list and other clients’ work</div>', 'amber') +
      cpSide('lang', '<div class="hd">English and Japanese must match</div>' +
        field('Total', yenM(CP_TOTAL) + ' = ' + yenMan(CP_TOTAL) + ' ✓') +
        field('Length', CP_WEEKS + ' weeks = ' + CP_WEEKS + '週間 ✓') +
        field('Tone', 'keigo checked ✓') +
        '<p class="' + P + 'note">The assistant drafts the Japanese; Aiko, a fluent reader, fixes tone and checks every number.</p>', 'green') +
      cpSide('gates', '<div class="hd">Three review gates</div>' +
        field('1 · Facts and sources', 'Dev ✓') + field('2 · Price and commitments', 'Ken ✓') + field('3 · Language and tone', 'Aiko ✓') +
        '<p class="' + P + 'note">Nothing goes to the client until all three are signed.</p>', 'green') +
      cpSide('hours', '<div class="hd">Hours: before → with the assistant</div>' + CP_TASKS.map(cpBar).join('') +
        '<div class="field ' + P + 'tot"><i>Total</i><b>' + CP_H0 + ' h → ' + CP_H1 + ' h (−' + CP_SAVE + '%)</b></div>', 'gray') +
      moral(P + 'cp-moral', 'The assistant drafts; people own the promises'),
    steps: [
      { line: cpAt('# An AI-Assisted Client Proposal', 'Bluepine Consulting · client: Kawabe Foods', 'Goal: cut food waste in 12 stores · 5 days to write'),
        say: 'Aiko Mori at Bluepine Consulting in Tokyo has <b>5 days</b> to write a proposal for Kawabe Foods: cut food waste in <b>12 stores</b>.',
        run: cpRun(0), wait: 3600 },
      { line: cpAt('# Let the assistant do the first pass', '- Outline: six sections from the brief'),
        say: 'She gives the assistant <b>only the brief</b> and asks for six sections, with <b>[CHECK]</b> on anything it is unsure of.',
        run: cpRun(1), wait: 3600 },
      { line: cpAt('- Research: public facts, each with a source'),
        say: 'Research: every fact needs a <b>source</b>. Dev opens each link. “Rivals cut waste by 40%” has none, so it goes.',
        run: cpRun(2, function (a) { a.flash(P + 'cp-s1'); }), wait: 4000 },
      { line: cpAt('- First draft: text to edit, not to send'),
        say: 'The first draft arrives in minutes. It is <b>text to edit</b>. Price and dates are left as <b>gaps</b> on purpose.',
        run: cpRun(3, function (a) { a.flash(P + 'cp-s3'); }), wait: 3800 },
      { line: cpAt('# People own the promises', '- Price, scope and dates: set by the account lead', '- Client facts: checked against the client’s own brief'),
        say: 'People own the promises. Ken sets three phases: <b>' + yenM(CP_TOTAL) + '</b> over <b>' + CP_WEEKS + ' weeks</b>. Client facts are checked against the brief.',
        run: cpRun(4, function (a) { a.flash(P + 'cp-s3 ' + P + 'cp-s4'); }), wait: 4200 },
      { line: cpAt('- Confidential data: only in approved tools'),
        say: 'Kawabe’s sales files stay <b>out</b> until they are cleared for an approved tool. Notes go in only with names and figures removed.',
        run: cpRun(5), wait: 4000 },
      { line: cpAt('# Two languages, one meaning', '- Draft in English, then a Japanese version', '- A fluent reviewer checks tone and keigo', '- Numbers must match in both versions'),
        say: 'The Japanese version: the assistant drafts it, and Aiko checks the <b>keigo</b> and that ' + yenM(CP_TOTAL) + ' is <b>' + yenMan(CP_TOTAL) + '</b> in both.',
        run: cpRun(6), wait: 4200 },
      { line: cpAt('# Three review gates', '- Gate 1: facts and sources (analyst)', '- Gate 2: price and commitments (manager)', '- Gate 3: language and tone (coordinator)'),
        say: 'Three <b>review gates</b>: facts, price and commitments, language. Each has one owner, and all three must sign.',
        run: cpRun(7), wait: 4000 },
      { line: cpAt('# Result', '- Hours of work: ' + CP_H0 + ' → ' + CP_H1, '- The assistant drafts; people sign'),
        say: 'Work fell from <b>' + CP_H0 + ' to ' + CP_H1 + ' hours</b> (−' + CP_SAVE + '%). Pricing took just as long, and review took <b>more</b>.',
        run: cpRun(8), wait: 4200 }
    ]
  });

  /* ======================= 2. A Mistake Caught by Checking ======================= */
  var MC_STORES = [['Store A', 120], ['Store B', 95], ['Store C', 140], ['Store D', 85]];
  var MC_DUP = 30;                        /* a week-13 subtotal row repeated in the export */
  var MC_BASE = 2000;                     /* kg wasted in the same quarter last year */
  var MC_TRUE = sum(MC_STORES, function (s) { return s[1]; });
  var MC_DRAFT = MC_TRUE + MC_DUP;
  var MC_P0 = Math.round(MC_DRAFT / MC_BASE * 100), MC_P1 = Math.round(MC_TRUE / MC_BASE * 100);
  if (MC_TRUE !== 440 || MC_DRAFT !== 470 || MC_P0 !== 24 || MC_P1 !== 22) throw new Error('mistake-caught: data drifted');

  var mcCode = [
    '# A Mistake Caught by Checking',
    'Q3 waste report for Kawabe Foods',
    'Drafted by the assistant from the store data',
    '',
    '# The draft looked finished',
    '- Clean layout, confident sentences',
    '- Polished is not the same as correct',
    '',
    '# Check 1: recompute every total',
    '- Add the numbers again from the source',
    '- ' + MC_DRAFT + ' kg in the draft, ' + MC_TRUE + ' kg in the data',
    '',
    '# Check 2: every statistic needs a source',
    '- “30% of retail food is wasted”: no source',
    '- No source found, so the line is removed',
    '',
    '# Check 3: dates against the plan',
    '- Draft: the pilot ended on 31 August',
    '- Plan: the pilot ended on 30 September',
    '',
    '# Blameless review',
    '- Ask what let it through, not who',
    '- A repeated row in the export, no check step',
    '',
    '# The new check',
    '- Numbers, sources and dates in every template',
    '- A second person for client-facing numbers'
  ];
  var mcAt = finder(mcCode, 'mistake-caught');

  /* report lines: [draft html, fixed html] (null = removed) */
  var MC_LINES = [
    ['Waste cut in the 4 pilot stores: <b>' + MC_DRAFT + ' kg</b>', 'Waste cut in the 4 pilot stores: <b>' + MC_TRUE + ' kg</b>'],
    ['Cut vs the baseline (' + comma(MC_BASE) + ' kg): <b>' + MC_P0 + '%</b>', 'Cut vs the baseline (' + comma(MC_BASE) + ' kg): <b>' + MC_P1 + '%</b>'],
    ['Industry studies show 30% of retail food is wasted', 'Removed: no source found'],
    ['The pilot ended on <b>31 August</b>', 'The pilot ended on <b>30 September</b>']
  ];
  /* per step: line states (d = draft, x = flagged wrong, f = fixed, r = removed) */
  var MC_LS = ['----', 'dddd', 'xxdd', 'ffdd', 'ffrd', 'ffrf', 'ffrf', 'ffrf', 'ffrf', 'ffrf'];
  /* per step: check states for numbers, sources, dates (- not run, x failed, f fixed) */
  var MC_CS = ['---', '---', 'x--', 'f--', 'ff-', 'fff', 'fff', 'fff', 'fff', 'fff'];
  var MC_CHECK = ['Numbers', 'Sources', 'Dates'];
  var MC_CTXT = { '-': ['not run', 'gray'], x: ['✗ wrong', 'red'], f: ['✓ fixed', 'green'] };
  var MC_SIDE = ['in', 'in', 'tab', 'tab', 'src', 'plan', 'sent', 'root', 'new', 'new'];
  var MC_ALL = ['rep', 'chk', 'moral', 'in', 'tab', 'src', 'plan', 'sent', 'root', 'new', 'dup'].map(function (k) { return P + 'mc-' + k; });

  var mcSide = function (k, html, t) { return I(P + 'mc-' + k, 420, 20, html, { w: 365, cls: 'card ' + t + ' ' + P + 'side hidden' }); };
  var mcRun = function (step, extra) {
    return function (a) {
      var ls = MC_LS[step];
      var on = (ls[0] === '-' ? '' : 'mc-rep mc-chk ') + 'mc-' + MC_SIDE[step] + (step === 3 ? ' mc-dup' : '') + (step === 9 ? ' mc-moral' : '');
      paint(a, MC_ALL, on);
      MC_LINES.forEach(function (l, k) {
        var id = P + 'mc-l' + k, s = ls[k];
        a.rm(id, P + 'bad ' + P + 'good ' + P + 'gone');
        a.text(id, s === 'f' || s === 'r' ? l[1] : l[0]);
        if (s === 'x') a.add(id, P + 'bad');
        if (s === 'f') a.add(id, P + 'good');
        if (s === 'r') a.add(id, P + 'gone');
      });
      MC_CHECK.forEach(function (c, k) {
        var st = MC_CTXT[MC_CS[step][k]];
        a.text(P + 'mc-c' + k, st[0]); tone(a, P + 'mc-c' + k, st[1]);
      });
      a.rm(P + 'mc-rowdup', P + 'bad');
      if (step === 3) a.add(P + 'mc-rowdup', P + 'bad');
      a.text(P + 'mc-tabtot', step >= 3 ? 'Real total: <b>' + MC_TRUE + ' kg</b>' : 'Your sum of the 4 stores: <b>' + MC_TRUE + ' kg</b>');
      if (extra) extra(a);
    };
  };

  S.push({
    level: 'pro', id: 'mistake-caught', title: 'A Mistake Caught by Checking', pillar: 'Verification', file: 'mistake-caught.md',
    tag: 'A polished AI draft had a <b>wrong total</b>, an <b>invented statistic</b> and a <b>wrong date</b>. Three checks caught them before the client did.',
    code: mcCode.join('\n'),
    html:
      I(P + 'mc-rep', 15, 20, '<div class="hd">Q3 report · Kawabe Foods · draft</div>' +
        MC_LINES.map(function (l, k) { return '<div class="' + P + 'rl" id="' + P + 'mc-l' + k + '">' + l[0] + '</div>'; }).join(''),
        { w: 390, cls: 'card blue hidden' }) +
      I(P + 'mc-chk', 15, 282, '<div class="hd">Checks before it goes out</div>' +
        MC_CHECK.map(function (c, k) { return '<div class="' + P + 'sec"><span>' + (k + 1) + '. ' + c + '</span><b class="' + P + 'bdg gray" id="' + P + 'mc-c' + k + '">not run</b></div>'; }).join(''),
        { w: 390, cls: 'card gray hidden' }) +
      mcSide('in', '<div class="hd">Friday 16:00 · due Monday 09:00</div>' +
        '<div class="' + P + 'li">📄 Store data export (spreadsheet)</div>' +
        '<div class="' + P + 'li">📅 Project plan</div>' +
        '<p class="' + P + 'quote">“Write a one-page Q3 summary of the waste pilot for the client.”</p>' +
        '<p class="' + P + 'note">Dev Patel reviews the draft before it is sent.</p>', 'gray') +
      mcSide('tab', '<div class="hd">Source: store data export</div>' +
        MC_STORES.map(function (s) { return field(s[0], s[1] + ' kg'); }).join('') +
        '<div class="field" id="' + P + 'mc-rowdup"><i>Week 13 subtotal (repeat)</i><b>' + MC_DUP + ' kg</b></div>' +
        '<p class="' + P + 'note" id="' + P + 'mc-tabtot">Your sum of the 4 stores: <b>' + MC_TRUE + ' kg</b></p>', 'purple') +
      I(P + 'mc-dup', 420, 296, '<b>' + MC_TRUE + ' + ' + MC_DUP + ' = ' + MC_DRAFT + '</b> · the repeated row was added twice', { w: 365, cls: P + 'flag red hidden' }) +
      mcSide('src', '<div class="hd">Where does “30%” come from?</div>' +
        '<div class="' + P + 'li ' + P + 'no">✗ Not in the client data</div>' +
        '<div class="' + P + 'li ' + P + 'no">✗ Not in our research folder</div>' +
        '<div class="' + P + 'li ' + P + 'no">✗ Asked the assistant for the source: it gave a study title nobody could find</div>' +
        '<p class="' + P + 'note">No source, no statistic. The line is removed.</p>', 'amber') +
      mcSide('plan', '<div class="hd">Project plan</div>' +
        field('Pilot start', '1 July') + field('Pilot end', '30 September') + field('Report due', '1 week after the end') +
        '<p class="' + P + 'note">The draft guessed “31 August”. The plan wins.</p>', 'blue') +
      mcSide('sent', '<div class="hd">Monday 08:40 · sent</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ Every number traced to the data</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ No claim without a source</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ Dates match the plan</div>' +
        '<p class="' + P + 'note">The client never saw the wrong version.</p>', 'green') +
      mcSide('root', '<div class="hd">Blameless review: what let it through?</div>' +
        '<div class="' + P + 'li">1. The export had a repeated subtotal row</div>' +
        '<div class="' + P + 'li">2. The prompt did not say “use only the attached data”</div>' +
        '<div class="' + P + 'li">3. The report template had no check step</div>' +
        '<p class="' + P + 'note">Not “the AI lied”, not “Dev was careless”: fix the process.</p>', 'purple') +
      mcSide('new', '<div class="hd">New check in every report template</div>' +
        '<div class="' + P + 'li ' + P + 'ok">☐ Recompute every total from the source</div>' +
        '<div class="' + P + 'li ' + P + 'ok">☐ Every statistic: source link, or delete it</div>' +
        '<div class="' + P + 'li ' + P + 'ok">☐ Dates and names against the plan</div>' +
        '<div class="' + P + 'li ' + P + 'ok">☐ A second person signs client-facing numbers</div>', 'green') +
      moral(P + 'mc-moral', 'Polished is not proof: check numbers, sources and dates'),
    steps: [
      { line: mcAt('# A Mistake Caught by Checking', 'Q3 waste report for Kawabe Foods', 'Drafted by the assistant from the store data'),
        say: 'Friday, 16:00. The Q3 waste report for Kawabe Foods is due on <b>Monday</b>. The assistant drafts it from the store data and the plan.',
        run: mcRun(0), wait: 3600 },
      { line: mcAt('# The draft looked finished', '- Clean layout, confident sentences', '- Polished is not the same as correct'),
        say: 'The draft looks <b>finished</b>: clean, confident, on time. But polished is not the same as <b>correct</b>.',
        run: mcRun(1), wait: 3600 },
      { line: mcAt('# Check 1: recompute every total', '- Add the numbers again from the source'),
        say: 'Check 1: Dev adds the four stores again from the source. He gets <b>' + MC_TRUE + ' kg</b>, not ' + MC_DRAFT + '. The total and the ' + MC_P0 + '% are wrong.',
        run: mcRun(2, function (a) { a.flash(P + 'mc-l0 ' + P + 'mc-l1'); }), wait: 4200 },
      { line: mcAt('- ' + MC_DRAFT + ' kg in the draft, ' + MC_TRUE + ' kg in the data'),
        say: 'The cause: a <b>repeated subtotal row</b> of ' + MC_DUP + ' kg in the export. Fixed: ' + MC_TRUE + ' kg, a <b>' + MC_P1 + '%</b> cut.',
        run: mcRun(3, function (a) { a.flash(P + 'mc-dup'); }), wait: 4000 },
      { line: mcAt('# Check 2: every statistic needs a source', '- “30% of retail food is wasted”: no source', '- No source found, so the line is removed'),
        say: 'Check 2: “30% of retail food is wasted”. Nobody can find a <b>source</b>, and the study the assistant named does not exist. The line goes.',
        run: mcRun(4, function (a) { a.flash(P + 'mc-l2'); }), wait: 4200 },
      { line: mcAt('# Check 3: dates against the plan', '- Draft: the pilot ended on 31 August', '- Plan: the pilot ended on 30 September'),
        say: 'Check 3: dates. The draft says the pilot ended on 31 August; the <b>plan</b> says 30 September. The plan wins.',
        run: mcRun(5, function (a) { a.flash(P + 'mc-l3'); }), wait: 3800 },
      { say: 'Monday, 08:40: the corrected report goes out. The client <b>never saw</b> the wrong version.',
        run: mcRun(6), wait: 3400 },
      { line: mcAt('# Blameless review', '- Ask what let it through, not who', '- A repeated row in the export, no check step'),
        say: 'A <b>blameless</b> review asks what let it through, not who. Three causes, all in the <b>process</b>.',
        run: mcRun(7), wait: 4000 },
      { line: mcAt('# The new check', '- Numbers, sources and dates in every template', '- A second person for client-facing numbers'),
        say: 'The fix: a <b>check list</b> in every report template, and a second person for any number a client will see.',
        run: mcRun(8), wait: 4000 },
      { say: 'Polished is not proof: check <b>numbers</b>, <b>sources</b> and <b>dates</b> every time.',
        run: mcRun(9), wait: 3400 }
    ]
  });

  /* ======================= 3. Team Guidelines for AI Use ======================= */
  var TG_TEAM = 14;
  var TG_SURVEY = [['Use AI weekly', 9, 'blue'], ['Unsure of rules', 3, 'amber'], ['Never use it', 2, 'gray']];
  var TG_AFTER = [['Signed the page', 14, 'green'], ['Asked for help', 6, 'blue'], ['Near misses told', 2, 'purple']];
  if (sum(TG_SURVEY, function (s) { return s[1]; }) !== TG_TEAM || TG_AFTER[0][1] !== TG_TEAM) throw new Error('team-guidelines: data drifted');

  var tgCode = [
    '# Team Guidelines for AI Use',
    'One page that everyone can follow',
    '',
    '# Why now',
    '- Everyone uses assistants in a different way',
    '- A near miss: a contract pasted into a personal tool',
    '',
    '# Sort data into four classes',
    '- Public · Internal · Confidential · Restricted',
    '',
    '# Three lists',
    '- Allowed: public and internal data in approved tools',
    '- Ask first: client data, anything sent out automatically',
    '- Never: restricted data, secrets, personal accounts',
    '',
    '# People stay responsible',
    '- You own what you send, whoever drafted it',
    '- Client-facing numbers get a second check',
    '- Decisions about people are never left to AI alone',
    '',
    '# Be open about it',
    '- Follow the client contract on AI use',
    '- When unsure, say how the assistant helped',
    '',
    '# Keep it alive',
    '- One-hour onboarding and a help channel',
    '- Report mistakes early, without blame',
    '- Review the page every quarter'
  ];
  var tgAt = finder(tgCode, 'team-guidelines');

  var TG_CLASS = [['Public', 'website, press releases', 'green'], ['Internal', 'team plans, own notes', 'blue'],
    ['Confidential', 'client files, prices', 'amber'], ['Restricted', 'personal data, health, My Number', 'red']];
  var TG_COLS = [
    ['Allowed', 'green', ['Drafting emails and reports', 'Summarising your own notes', 'Brainstorming and outlines']],
    ['Ask first', 'amber', ['Client files (approved tool + client OK)', 'Anything sent to customers automatically', 'A new tool or plug-in']],
    ['Never', 'red', ['Restricted data', 'Passwords and access keys', 'Client work in personal accounts']]
  ];
  var TG_RULES = [['You own the output', 'purple'], ['Second check on client numbers', 'purple'], ['Follow the client contract', 'blue'],
    ['Onboarding + help channel', 'green'], ['Review every quarter', 'green']];
  var TG_ALL = ['survey', 'miss', 'moral'].map(function (k) { return P + 'tg-' + k; })
    .concat(range(4).map(function (k) { return P + 'tg-d' + k; }))
    .concat(range(3).map(function (k) { return P + 'tg-col' + k; }))
    .concat(range(5).map(function (k) { return P + 'tg-r' + k; }));
  var tgBars = function (rows) {
    return rows.map(function (r, k) {
      return '<div class="' + P + 'srow"><span id="' + P + 'tg-sl' + k + '">' + r[0] + '</span><div class="' + P + 'strack"><i class="' + r[2] + '" id="' + P + 'tg-sb' + k + '" style="width:' +
        Math.round(r[1] / TG_TEAM * 100) + '%"></i></div><b id="' + P + 'tg-sv' + k + '">' + r[1] + '</b></div>';
    }).join('');
  };
  var tgSurvey = function (a, after) {
    var rows = after ? TG_AFTER : TG_SURVEY;
    a.text(P + 'tg-sh', after ? 'One quarter later' : 'Survey · ' + TG_TEAM + ' people');
    rows.forEach(function (r, k) {
      a.text(P + 'tg-sl' + k, r[0]); a.text(P + 'tg-sv' + k, String(r[1]));
      tone(a, P + 'tg-sb' + k, r[2]); a.css(P + 'tg-sb' + k, 'width', Math.round(r[1] / TG_TEAM * 100) + '%');
    });
  };
  /* step -> [visible items, survey after?] */
  var tgRun = function (on, after, extra) {
    return function (a) { paint(a, TG_ALL, 'tg-survey ' + on); tgSurvey(a, after); if (extra) extra(a); };
  };
  var D = 'tg-d0 tg-d1 tg-d2 tg-d3', C3 = 'tg-col0 tg-col1 tg-col2';

  S.push({
    level: 'pro', id: 'team-guidelines', title: 'Team Guidelines for AI Use', pillar: 'Governance', file: 'team-guidelines.md',
    tag: 'One page: <b>data classes</b>, what is <b>allowed</b>, what needs a <b>question first</b> and what is <b>never</b> done, plus who stays responsible.',
    code: tgCode.join('\n'),
    html:
      I(P + 'tg-survey', 15, 15, '<div class="hd" id="' + P + 'tg-sh">Team survey</div>' + tgBars(TG_SURVEY), { w: 240, cls: 'card gray hidden' }) +
      I(P + 'tg-miss', 270, 15, '<div class="hd">Near miss, last month</div>' +
        '<p class="' + P + 'quote">A client contract was pasted into a personal AI account to “make it shorter”.</p>' +
        '<p class="' + P + 'note">Nothing leaked, but nobody knew if it was allowed. Ken Ishida writes one page of rules.</p>',
        { w: 515, cls: 'card red hidden' }) +
      TG_CLASS.map(function (c, k) {
        return I(P + 'tg-d' + k, 270 + k * 130, 15, '<div class="hd">' + c[0] + '</div><small>' + c[1] + '</small>', { w: 120, cls: 'card ' + c[2] + ' ' + P + 'dcls hidden' });
      }).join('') +
      TG_COLS.map(function (c, k) {
        return I(P + 'tg-col' + k, 15 + k * 257, 150, '<div class="hd">' + c[0] + '</div>' +
          c[2].map(function (t) { return '<div class="' + P + 'li">' + t + '</div>'; }).join(''), { w: 250, cls: 'card ' + c[1] + ' ' + P + 'col hidden' });
      }).join('') +
      TG_RULES.map(function (r, k) {
        return I(P + 'tg-r' + k, 15 + k * 154, 334, r[0], { w: 146, cls: P + 'rule ' + r[1] + ' hidden' });
      }).join('') +
      moral(P + 'tg-moral', 'Clear rules make AI safe to use, not scary'),
    steps: [
      { line: tgAt('# Team Guidelines for AI Use', 'One page that everyone can follow', '# Why now', '- Everyone uses assistants in a different way'),
        say: 'Ken Ishida leads a team of <b>' + TG_TEAM + '</b>. ' + TG_SURVEY[0][1] + ' use an assistant every week, but ' + TG_SURVEY[1][1] + ' are <b>not sure</b> what is allowed.',
        run: tgRun('', false), wait: 3800 },
      { line: tgAt('- A near miss: a contract pasted into a personal tool'),
        say: 'Then a <b>near miss</b>: a client contract pasted into a personal account. Nothing leaked, but it shows the team needs rules.',
        run: tgRun('tg-miss', false), wait: 3800 },
      { line: tgAt('# Sort data into four classes', '- Public · Internal · Confidential · Restricted'),
        say: 'Rule one: sort data into <b>four classes</b>. The class, not the tool, decides what may go in.',
        run: tgRun(D, false), wait: 3800 },
      { line: tgAt('# Three lists', '- Allowed: public and internal data in approved tools'),
        say: '<b>Allowed</b>: public and internal data in the company’s <b>approved</b> tools. Drafting, summarising, brainstorming.',
        run: tgRun(D + ' tg-col0', false), wait: 3800 },
      { line: tgAt('- Ask first: client data, anything sent out automatically'),
        say: '<b>Ask first</b>: client files, anything sent to customers without a person reading it, or a new tool.',
        run: tgRun(D + ' tg-col0 tg-col1', false), wait: 3800 },
      { line: tgAt('- Never: restricted data, secrets, personal accounts'),
        say: '<b>Never</b>: restricted personal data such as health records or My Number, passwords, or client work in personal accounts.',
        run: tgRun(D + ' ' + C3, false), wait: 4000 },
      { line: tgAt('# People stay responsible', '- You own what you send, whoever drafted it', '- Client-facing numbers get a second check', '- Decisions about people are never left to AI alone'),
        say: 'People stay <b>responsible</b>: you own what you send, client numbers get a second check, and AI never decides about people alone.',
        run: tgRun(D + ' ' + C3 + ' tg-r0 tg-r1'), wait: 4200 },
      { line: tgAt('# Be open about it', '- Follow the client contract on AI use', '- When unsure, say how the assistant helped'),
        say: 'Be <b>open</b>: follow what each client contract says about AI, and when unsure, say how the assistant helped.',
        run: tgRun(D + ' ' + C3 + ' tg-r0 tg-r1 tg-r2'), wait: 3800 },
      { line: tgAt('# Keep it alive', '- One-hour onboarding and a help channel', '- Report mistakes early, without blame', '- Review the page every quarter'),
        say: 'Keep it alive: onboarding, a help channel, <b>blameless</b> reporting, and a review <b>every quarter</b>. After one quarter, all ' + TG_TEAM + ' have signed.',
        run: tgRun(D + ' ' + C3 + ' tg-r0 tg-r1 tg-r2 tg-r3 tg-r4', true), wait: 4400 },
      { say: 'Clear rules make AI <b>safe to use</b>, not scary.',
        run: tgRun(D + ' ' + C3 + ' tg-r0 tg-r1 tg-r2 tg-r3 tg-r4 tg-moral', true), wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'client-proposal': {
      facts: [
        ['First pass', 'Outline, research summary and first draft: the parts where the assistant saves the most time'],
        ['Human-owned parts', 'Price, scope, dates, named people and anything that commits the company'],
        ['Placeholder', 'A marked gap such as [PRICE: Ken to set] so the draft cannot invent a figure'],
        ['Review gate', 'A named owner signs one kind of check (facts, price, language) before the next step'],
        ['Bilingual check', 'Both language versions must carry the same numbers, dates and promises']
      ],
      pitfalls: [
        'Letting the draft state a price or a delivery date “for now”: it tends to survive into the final copy.',
        'Pasting the client’s internal files into a tool that is not approved for them.',
        'Trusting a fluent Japanese draft without a fluent reader: keigo and tone errors are easy to miss.',
        'Counting only the time saved on drafting and forgetting that review now takes longer.'
      ],
      uses: [
        'Proposals, statements of work and RFP answers in consulting and IT services.',
        'Bilingual JP/EN proposals for clients in Japan with overseas head offices.',
        'Reusing a proven outline and checklist for every new proposal.'
      ],
      interview: [
        { q: 'Which parts of a proposal would you never let an assistant write alone?', a: 'Price, scope, dates and any commitment, plus facts about the client. The assistant can draft around them, leaving marked gaps for the owner to fill.' },
        { q: 'How do you keep the English and Japanese versions consistent?', a: 'Write one master version, translate it, then check every number, date and promise side by side, and have a fluent reader fix tone and keigo.' }
      ]
    },
    'mistake-caught': {
      facts: [
        ['Recompute', 'Add totals again from the source data, never from the draft'],
        ['Invented source', 'An assistant can name a study or a link that does not exist; open it before you cite it'],
        ['Blameless review', 'Looks for the gap in the process that let a mistake through, not for a person to blame'],
        ['Root cause', 'Here: a repeated row in the export, a loose prompt and no check step'],
        ['Four-eyes check', 'A second person signs numbers that a client will see']
      ],
      pitfalls: [
        'Checking only the parts that look odd: wrong numbers in a polished draft look perfectly normal.',
        'Asking the assistant to “check its own work” and stopping there: it may repeat the mistake confidently.',
        'Fixing the one number and not the cause, so the same export breaks next quarter.',
        'Blaming the person or the tool: people then hide mistakes instead of reporting them.'
      ],
      uses: [
        'Monthly and quarterly client reports, dashboards and board packs.',
        'Any document with totals, percentages, statistics or dates.',
        'Post-incident reviews in any team that uses AI drafts.'
      ],
      interview: [
        { q: 'An AI-drafted report has a wrong total. What do you do?', a: 'Recompute from the source, find why it differs (here a repeated row), fix it, then check every other number, source and date, and add a check step so it cannot happen again.' },
        { q: 'What makes a review blameless?', a: 'It asks what let the mistake through: data, prompt, template, missing check. It fixes the process, so people keep reporting problems early.' }
      ]
    },
    'team-guidelines': {
      facts: [
        ['Data classes', 'Public, Internal, Confidential, Restricted: the class decides what may go into which tool'],
        ['Approved tool', 'A tool the company has checked and agreed terms for, such as how inputs are stored and used'],
        ['Allowed / Ask first / Never', 'Three short lists people can remember without reading a long policy'],
        ['Accountability', 'The person who sends a piece of work owns it, whoever or whatever drafted it'],
        ['Japan context', 'Personal data is covered by the Act on the Protection of Personal Information (APPI); My Number has extra strict rules']
      ],
      pitfalls: [
        'A ban on all AI: people then use personal accounts quietly, which is the real risk.',
        'A 20-page policy nobody reads: one page and three lists work better.',
        'Rules that name one product: tools change, data classes and responsibilities do not.',
        'Writing it once and never reviewing it as tools and contracts change.'
      ],
      uses: [
        'Teams starting to use AI assistants at work.',
        'Consulting and agency teams whose client contracts limit AI use.',
        'Onboarding new joiners with a clear, short set of rules.'
      ],
      interview: [
        { q: 'What goes into a good one-page AI policy for a team?', a: 'Data classes, what is allowed, what needs asking first and what is never done; who owns the output; disclosure rules; training and a help channel; and a regular review date.' },
        { q: 'Someone pasted client data into a personal AI account. How do you respond?', a: 'Treat it as an incident: check what was shared and tell the people who must know, follow the contract and the law, then make the rule clear and the approved route easy, without blame.' }
      ]
    }
  });
})();
