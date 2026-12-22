/* Communication & Influence track — Real world lessons (level 'pro'): briefing a senior leader,
 * the one-page proposal, communicating in a crisis.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed cm4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, who) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('communication realworld ' + who + ': note line not found: ' + arguments[k]);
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
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr, f) { return arr.reduce(function (s, v) { return s + (f ? f(v) : v); }, 0); };
  var money = function (n) { return '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var clock = function (m) { var t = 540 + m; return ('0' + Math.floor(t / 60)).slice(-2) + ':' + ('0' + (t % 60)).slice(-2); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for managers ---- */
  var FIG = '<svg class="cm4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cm4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cm4-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cm4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cm4-eye" cx="27" cy="18.5" r="1.8"/><circle class="cm4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cm4-mo cm4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cm4-mo cm4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cm4-mo cm4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'cm4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'cm4-hap cm4-sad'); if (m) a.add(id, 'cm4-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cm4-bub cm4-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Briefing a senior leader ======================= */
  var ebCode = [
    '# Briefing a senior leader · 2 minutes',
    'Bottom line first: the headline in one sentence',
    'So what: why it matters to them',
    'Status at a glance: green / amber / red',
    'Risk: what could go wrong + what you are doing',
    'Ask: one clear decision or the help you need',
    'Next: what happens, and when',
    '',
    '# Before you go in',
    '- Cut the history; keep detail in a back-up note',
    '- Round the numbers; time yourself',
    '',
    '# In the room',
    '- Answer the question they ask, briefly',
    '- “I don’t know yet — I’ll confirm by 3 pm”',
    '- Close: repeat the decision',
    '- Follow up in writing the same day'
  ];
  var ebAt = finder(ebCode, 'executive-briefing');
  /* project facts (fixed data) — every number on stage is derived from these */
  var EB = { plan: 7, launch: 14, pilots: 10, bugs: 14, fixed: 11, budget: 92, scope: 95 };
  var EB_OPEN = EB.bugs - EB.fixed, EB_SLIP = EB.launch - EB.plan, EB_LATE = EB.launch - EB.pilots;
  if (EB_OPEN !== 3 || EB_SLIP !== 7 || EB_LATE !== 4) throw new Error('executive-briefing: project data');
  /* Sam's messy notes, in the order things happened, and where each one ends up */
  var EB_NOTES = [
    ['Kicked off in January; team of 6', 'cut'],
    ['3 Feb: the vendor changed their API', 'risk'],
    ['We rebuilt the sync module (2 weeks)', 'back'],
    ['Testing found ' + EB.bugs + ' bugs; ' + EB.fixed + ' fixed', 'stat'],
    ['Launch now likely ' + EB.launch + ' Mar, not ' + EB.plan + ' Mar', 'head'],
    ['2 pilot customers start on ' + EB.pilots + ' Mar', 'so'],
    ['Short of testers; Platform has 2 free', 'ask'],
    ['Budget ' + EB.budget + '% used; ' + EB.scope + '% of scope done', 'stat']
  ];
  /* slot key -> [order in the briefing, tag text, tone] */
  var EB_SLOT = {
    head: [0, '→ bottom line', 'blue'], so: [1, '→ so what', 'purple'], stat: [2, '→ status', 'green'],
    risk: [3, '→ risk', 'amber'], ask: [4, '→ ask', 'red'], next: [5, '→ next', 'gray'],
    cut: [5, '✗ cut', 'gray'], back: [5, '→ back-up note', 'gray']
  };
  var EB_RAG = [['scope', EB.scope + '% done', 'green'], ['time', '+1 week', 'amber'], ['budget', EB.budget + '% used', 'green'], ['quality', EB_OPEN + ' bugs open', 'amber']];
  var EB_ROWS = [
    ['head', 'Bottom line', 'Launch moves 1 week, to <b>' + EB.launch + ' Mar</b>. To hold that date I need <b>2 testers</b>.'],
    ['so', 'So what', 'Our 2 pilot customers start ' + EB_LATE + ' days late. I will tell them this week.'],
    ['stat', 'Status', '<span class="cm4-rag">' + EB_RAG.map(function (r) { return '<span class="chip ' + r[2] + '">' + r[0] + ' · ' + r[1] + '</span>'; }).join('') + '</span>'],
    ['risk', 'Risk', 'The vendor API may change again → contract tests + a weekly vendor call.'],
    ['ask', 'Ask', 'Approve 2 testers from Platform for 2 weeks — <b>by Friday</b>.'],
    ['next', 'Next', 'Go / no-go on ' + (EB.launch - 1) + ' Mar. I’ll send you a note after.']
  ];
  /* the 2-minute budget, in seconds */
  var EB_TIME = [['head', 15, 'blue'], ['so', 15, 'purple'], ['stat', 20, 'green'], ['risk', 20, 'amber'], ['ask', 20, 'red'], ['next', 10, 'gray'], ['q', 20, 'gray']];
  var EB_STORY = [20, 25, 30, 30];   /* seconds of history Sam spends before reaching the point */
  if (sum(EB_TIME, function (t) { return t[1]; }) !== 120 || sum(EB_STORY) !== 105) throw new Error('executive-briefing: time data');
  var EB_TW = 344, EB_PX = EB_TW / 120;
  var mmss = function (s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  var ebTimer = function (n) {
    /* n < 0: story-first draft; otherwise the first n briefing segments are used */
    var segs, used, cap;
    if (n < 0) {
      used = sum(EB_STORY);
      segs = '<i class="gray cm4-hatch" style="width:' + Math.round(used * EB_PX) + 'px">history</i>';
      cap = '<b>' + mmss(used) + '</b> of history — the point is still not reached';
    } else {
      var part = EB_TIME.slice(0, n);
      used = sum(part, function (t) { return t[1]; });
      segs = part.map(function (t) { return '<i class="' + t[2] + '" style="width:' + Math.round(t[1] * EB_PX) + 'px"></i>'; }).join('');
      cap = n === EB_TIME.length - 1 ? '<b>' + mmss(used) + '</b> + 0:20 for questions = 2:00'
        : n === EB_TIME.length ? 'the questions fit: <b>2:00</b>' : '<b>' + mmss(used) + '</b> used of 2:00';
    }
    return '<div class="cm4-tcap">⏱ ' + cap + '</div><div class="cm4-tbar">' + segs + '</div>';
  };
  /* tags on Sam's notes: show where each note went, for slots up to `upto` */
  var ebTags = function (a, upto) {
    EB_NOTES.forEach(function (nt, k) {
      var s = EB_SLOT[nt[1]], on = s[0] <= upto;
      a.text('e1-t' + k, on ? s[1] : '');
      tone(a, 'e1-t' + k, on ? s[2] : null);
      if (on) a.add('e1-n' + k, 'cm4-used'); else a.rm('e1-n' + k, 'cm4-used');
      if (on && nt[1] === 'cut') a.add('e1-n' + k, 'cm4-cut'); else a.rm('e1-n' + k, 'cm4-cut');
    });
  };
  var ebRows = function (a, upto) {
    EB_ROWS.forEach(function (r, k) {
      if (k <= upto) a.rm('e1-r' + k, 'cm4-off'); else a.add('e1-r' + k, 'cm4-off');
      if (k === upto) a.add('e1-r' + k, 'cm4-now'); else a.rm('e1-r' + k, 'cm4-now');
    });
  };
  var EB_ALL = ['e1-notes', 'e1-brief', 'e1-tm', 'e1-sam', 'e1-dana', 'e1-bd', 'e1-bs', 'e1-mail', 'e1-moral'];
  var EB_TALK = 'e1-sam e1-dana e1-bd e1-bs e1-tm';
  var ebBuild = function (k) {
    return function (a) {
      a.move('e1-notes', 30, 16);
      ebTags(a, k); ebRows(a, k);
      a.text('e1-tm', ebTimer(k + 1));
      paint(a, EB_ALL, 'e1-notes e1-brief e1-tm');
      a.flash('e1-r' + k);
    };
  };
  S.push({
    level: 'pro', id: 'executive-briefing', title: 'Briefing a Senior Leader', pillar: 'Upward', file: 'briefing.md',
    tag: 'Two minutes with a busy leader: <b>bottom line first</b>, then status, risk and one clear ask.',
    code: ebCode.join('\n'),
    html: I('e1-notes', 420, 48, '<div class="hd">Sam’s notes · in the order it happened</div>' + EB_NOTES.map(function (nt, k) {
      return '<div id="e1-n' + k + '" class="cm4-note"><span>' + nt[0] + '</span><em id="e1-t' + k + '" class="cm4-mt"></em></div>';
    }).join(''), { w: 370, cls: 'card gray hidden' }) +
      I('e1-brief', 414, 40, '<div class="hd">The 2-minute briefing</div>' + EB_ROWS.map(function (r, k) {
        return '<div id="e1-r' + k + '" class="cm4-brow cm4-off ' + EB_SLOT[r[0]][2] + '"><i>' + r[1] + '</i><span>' + r[2] + '</span></div>';
      }).join(''), { w: 362, cls: 'card blue hidden' }) +
      I('e1-tm', 30, 330, '', { w: 370, cls: 'cm4-tmr hidden' }) +
      fig('e1-dana', 50, 214, 'Dana', 'VP', 'purple cm4-mgr') +
      fig('e1-sam', 320, 214, 'Sam', 'project lead', 'blue') +
      bub('e1-bd', 30, 26, 340, 'bl', 'purple') +
      bub('e1-bs', 40, 118, 350, 'br', 'blue') +
      I('e1-mail', 30, 40, '', { w: 370, cls: 'card green cm4-mail hidden' }) +
      moral('e1-moral', 'Lead with the point, ask for one thing, and follow up in writing'),
    steps: [
      { line: ebAt('# Briefing a senior'), say: 'Dana, a VP, has <b>two minutes</b>. Sam starts at the beginning of the story — and time runs out before the point.', run: function (a) {
        a.move('e1-notes', 420, 48); ebTags(a, -1); ebRows(a, -1);
        a.text('e1-bd', '“I have two minutes before the board. Where are we?”');
        a.text('e1-bs', '“So, back in January we kicked off with a team of six, and then in February the vendor…”');
        a.text('e1-tm', ebTimer(-1));
        mood(a, 'e1-dana', 'sad'); mood(a, 'e1-sam', null);
        paint(a, EB_ALL, EB_TALK + ' e1-notes');
      }, wait: 4200 },
      { line: ebAt('Bottom line first'), say: '<b>Bottom line first</b>: one sentence with the news and what you need. Find it in the notes — it was item 5.', run: ebBuild(0), wait: 3800 },
      { line: ebAt('So what'), say: '<b>So what</b>: say why it matters to <b>them</b> — here, two pilot customers start 4 days late.', run: ebBuild(1), wait: 3600 },
      { line: ebAt('Status at a glance'), say: '<b>Status at a glance</b>: four colour chips say more in 20 seconds than a paragraph of detail.', run: ebBuild(2), wait: 3600 },
      { line: ebAt('Risk:'), say: '<b>Risk</b>: name what could go wrong, and in the same breath what you are doing about it.', run: ebBuild(3), wait: 3600 },
      { line: ebAt('Ask:'), say: '<b>The ask</b>: one clear decision, with a date. Leaders can act on a clear request.', run: ebBuild(4), wait: 3600 },
      { line: ebAt('Next:', '- Cut the history', '- Round the numbers'), say: '<b>Next</b> closes the update. The history is cut, the rebuild goes to a back-up note — and the whole thing fits with time to spare.', run: ebBuild(5), wait: 4200 },
      { line: ebAt('- Answer the question', '- “I don’t know yet'), say: 'In the room, answer the <b>question asked</b>, briefly. If you don’t know, say so and give a time.', run: function (a) {
        ebTags(a, 5); ebRows(a, 5); a.rm('e1-r5', 'cm4-now');
        a.text('e1-tm', ebTimer(EB_TIME.length));
        a.text('e1-bd', '“Can Platform really spare two testers?”');
        a.text('e1-bs', '“I don’t know yet — I’ll confirm with their lead and tell you by 3 pm.”');
        mood(a, 'e1-dana', null); mood(a, 'e1-sam', null);
        paint(a, EB_ALL, EB_TALK + ' e1-brief');
      }, wait: 4200 },
      { line: ebAt('- Close: repeat', '- Follow up in writing'), say: 'Close by repeating the decision, then <b>put it in writing</b> the same day.', run: function (a) {
        ebTags(a, 5); ebRows(a, 5); a.rm('e1-r5', 'cm4-now');
        a.text('e1-tm', ebTimer(EB_TIME.length));
        a.text('e1-mail', '<div class="hd">Follow-up · same day</div>' +
          '<div class="cm4-li"><b>Subject:</b> Decision — 2 testers approved; launch ' + EB.launch + ' Mar</div>' +
          '<div class="cm4-li">Thanks, Dana. As agreed: Platform lends 2 testers for 2 weeks.</div>' +
          '<div class="cm4-li">Next: go / no-go on ' + (EB.launch - 1) + ' Mar. I’ll update you then.</div>');
        mood(a, 'e1-dana', 'hap');
        paint(a, EB_ALL, 'e1-brief e1-mail e1-tm e1-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The one-page proposal ======================= */
  var opCode = [
    '# The one-page proposal',
    'Title = the decision you want',
    'Summary: problem, proposal, ask in 3 lines',
    '',
    '# Six short sections',
    '1. Problem — with evidence',
    '2. Proposal — what, who, when',
    '3. Benefits and costs — in numbers',
    '4. Options considered (incl. “do nothing”)',
    '5. Risks — and how you will handle them',
    '6. The ask + next steps, with a date',
    '',
    '# Test it',
    '- 30-second skim: title + summary + ask',
    '- Cut adjectives; keep numbers',
    '- Detail goes in an appendix'
  ];
  var opAt = finder(opCode, 'one-page-proposal');
  /* the business case (fixed data) */
  var OP = { tickets: 1200, statusPct: 40, wait: 26, target: 8, agents: 10, hrs: 3, weeks: 48, rate: 40, setup: 6000, yearly: 18000 };
  var OP_STATUS = OP.tickets * OP.statusPct / 100;
  var OP_SAVE = OP.agents * OP.hrs * OP.weeks * OP.rate;
  var OP_COST = OP.setup + OP.yearly;
  var OP_NET = OP_SAVE - OP_COST;
  var OP_PAYBACK = Math.ceil(OP_COST / (OP_SAVE / 12));
  if (OP_STATUS !== 480 || OP_SAVE !== 57600 || OP_COST !== 24000 || OP_NET !== 33600 || OP_PAYBACK !== 5) throw new Error('one-page-proposal: business data');
  var OP_START = new Date(2027, 3, 1), OP_END = new Date(2027, 3, 29);
  if ((OP_END - OP_START) / 864e5 !== 28) throw new Error('one-page-proposal: pilot dates');
  var OP_OPTS = [
    ['A · do nothing', '$0', OP.wait + ' h', 'red'],
    ['B · hire 2 agents', '$110k/yr', '~10 h', 'amber'],
    ['C · pilot ✓', '$' + OP_COST / 1000 + 'k yr 1', '< 10 h', 'green']
  ];
  var OP_SECS = [
    ['title', '', 'Approve a 4-week self-service pilot (' + money(OP_COST) + ')'],
    ['sum', 'Summary', 'Customers wait ' + OP.wait + ' h for a first reply; ' + OP.statusPct + '% ask “where is my order?”. A help centre + auto-reply can cut that below 10 h. Ask: ' + money(OP_COST) + ' + a pilot from 1 Apr.'],
    ['prob', '1 · Problem', 'First reply takes ' + OP.wait + ' h (target ' + OP.target + ' h). ' + OP_STATUS + ' of ' + OP.tickets.toLocaleString('en-US') + ' tickets a month are order-status questions.'],
    ['prop', '2 · Proposal', 'Help centre + order-status auto-reply. Owner: Rina (support lead). Pilot: 1 product line, 4 weeks.'],
    ['ben', '3 · Benefits & costs', 'Saves ' + money(OP_SAVE) + ' a year. Costs ' + money(OP.setup) + ' setup + ' + money(OP.yearly) + '/yr. Pays back in ~' + OP_PAYBACK + ' months.'],
    ['opt', '4 · Options', '<span class="cm4-opts">' + OP_OPTS.map(function (o) {
      return '<span class="' + o[3] + '"><b>' + o[0] + '</b><em>' + o[1] + ' · wait ' + o[2] + '</em></span>';
    }).join('') + '</span>'],
    ['risk', '5 · Risks', 'Customers ignore it → pilot first, measure use. Agents worry → saved time goes to complex cases.'],
    ['ask', '6 · Ask', '<b>Decision by 15 Mar:</b> approve ' + money(OP_COST) + ' + the pilot. Kickoff 1 Apr, results 29 Apr.']
  ];
  var OP_SIDE = [
    ['Who reads it?', 'Lee, Head of Operations: five minutes between meetings, decides from the top of the page. A one-page proposal forces <b>you</b> to choose what matters.'],
    ['Title = the decision', 'Not “Support improvements” but the decision you want. The summary gives problem, proposal and ask in three lines.'],
    ['Problem, with evidence', 'Numbers the reader can check. No adjectives like “huge” or “terrible” — the 26 hours speak for themselves.'],
    ['Proposal', 'What exactly, who owns it, when. A small <b>pilot</b> makes it easier to say yes.'],
    ['Benefits & costs', '<div class="cm4-calc">' +
      '<div>' + OP.agents + ' agents × ' + OP.hrs + ' h × ' + OP.weeks + ' wk × $' + OP.rate + '</div><div>= <b>' + money(OP_SAVE) + '</b> saved a year</div>' +
      '<div>cost ' + money(OP.setup) + ' + ' + money(OP.yearly) + ' = <b>' + money(OP_COST) + '</b></div>' +
      '<div>net in year 1: <b>' + money(OP_NET) + '</b></div>' +
      '<div>' + money(OP_COST) + ' ÷ ' + money(OP_SAVE / 12) + '/mo ≈ <b>' + OP_PAYBACK + ' months</b></div></div>'],
    ['Options considered', 'Always include <b>do nothing</b>. Showing real alternatives tells the reader you thought it through — and why your choice wins.'],
    ['Risks', 'Name the risks before the reader does, each with a plan. It builds trust.'],
    ['The ask', 'What decision, by when, and what happens next. Without a date, a proposal waits forever.'],
    ['30-second skim test', 'Read only the title, the summary and the ask. Could Lee say yes from those alone? If not, rewrite them.']
  ];
  if (OP_SIDE.length !== OP_SECS.length + 1) throw new Error('one-page-proposal: side notes');
  /* sections 0..upto are filled; `now` (array of indexes) are highlighted */
  var opSecs = function (a, upto, now) {
    OP_SECS.forEach(function (s, k) {
      var on = upto === 'skim' ? now.indexOf(k) >= 0 : k <= upto;
      if (on) a.rm('p2-s' + k, 'cm4-off'); else a.add('p2-s' + k, 'cm4-off');
      if (now.indexOf(k) >= 0) a.add('p2-s' + k, 'cm4-now'); else a.rm('p2-s' + k, 'cm4-now');
    });
  };
  var opSide = function (a, k) { a.text('p2-side', '<div class="hd">' + OP_SIDE[k][0] + '</div><div class="cm4-p">' + OP_SIDE[k][1] + '</div>'); };
  var OP_ALL = ['p2-page', 'p2-side', 'p2-moral'];
  /* section k (the title step also fills the summary); side note k+1 for the title, k otherwise */
  var opStep = function (k, line, say, wait) {
    var upto = k === 0 ? 1 : k, now = k === 0 ? [0, 1] : [k];
    return { line: line, say: say, run: function (a) {
      opSecs(a, upto, now); opSide(a, k === 0 ? 1 : k);
      paint(a, OP_ALL, 'p2-page p2-side');
      now.forEach(function (j) { a.flash('p2-s' + j); });
    }, wait: wait || 3800 };
  };
  var OP_SKIM = [0, 1, OP_SECS.length - 1];
  S.push({
    level: 'pro', id: 'one-page-proposal', title: 'The One-Page Proposal', pillar: 'Writing', file: 'proposal.md',
    tag: 'Put a whole decision on <b>one page</b>: problem, proposal, numbers, options, risks — and a dated ask.',
    code: opCode.join('\n'),
    html: I('p2-page', 24, 12, OP_SECS.map(function (s, k) {
      return '<div id="p2-s' + k + '" class="cm4-sec cm4-off' + (k === 0 ? ' cm4-title' : '') + '">' + (s[1] ? '<i>' + s[1] + '</i>' : '') + '<span>' + s[2] + '</span></div>';
    }).join(''), { w: 476, cls: 'cm4-page hidden' }) +
      I('p2-side', 516, 56, '', { w: 262, cls: 'card purple hidden' }) +
      moral('p2-moral', 'One page, one decision, numbers you can check'),
    steps: [
      { line: opAt('# The one-page proposal'), say: 'Rina wants budget for a support pilot. The reader decides from the top of the page — so the page has a fixed shape.', run: function (a) {
        opSecs(a, -1, []); opSide(a, 0);
        paint(a, OP_ALL, 'p2-page p2-side');
      }, wait: 3800 },
      opStep(0, opAt('Title =', 'Summary:'), 'The <b>title is the decision</b> you want; the summary gives problem, proposal and ask in three lines.'),
      opStep(2, opAt('1. Problem'), 'The <b>problem</b>, with evidence: a 26-hour wait and 480 order-status tickets a month.'),
      opStep(3, opAt('2. Proposal'), 'The <b>proposal</b>: what, who owns it, when — as a small pilot that is easy to approve.'),
      opStep(4, opAt('3. Benefits'), '<b>Benefits and costs</b> in numbers: $57,600 saved a year against $24,000 — payback in about 5 months.', 4400),
      opStep(5, opAt('4. Options'), '<b>Options considered</b>, including “do nothing”, show why your choice wins.'),
      opStep(6, opAt('5. Risks'), '<b>Risks</b>, each with a plan: say them before the reader does.'),
      opStep(7, opAt('6. The ask'), '<b>The ask</b>: a decision, a date and the next steps.'),
      { line: opAt('- 30-second skim', '- Cut adjectives', '- Detail goes'), say: '<b>Skim test</b>: title + summary + ask alone should be enough to say yes. Everything else is support.', run: function (a) {
        opSecs(a, 'skim', OP_SKIM); opSide(a, OP_SIDE.length - 1);
        paint(a, OP_ALL, 'p2-page p2-side p2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Communicating in a crisis ======================= */
  var ccCode = [
    '# Communicating in a crisis',
    'Speed beats polish: first message in minutes',
    '',
    '# The first message · 4 parts',
    '1. What happened (what we know)',
    '2. Who is affected',
    '3. What we are doing now',
    '4. When the next update comes',
    '',
    '# Rules',
    '- Facts only; say what you don’t know yet',
    '- One voice, one source of truth',
    '- Same facts, tailored to each audience',
    '- Update on a fixed rhythm, even with no news',
    '- Apologise sincerely; don’t shift blame',
    '',
    '# After',
    '- “Resolved” note: what, impact, fix, next',
    '- Blameless review → what we will change'
  ];
  var ccAt = finder(ccCode, 'crisis-communication');
  /* incident timeline, minutes after 09:00: [minutes, short label, tone] */
  var CC_EV = [[5, 'start', 'red'], [12, 'alert', 'red'], [20, '1st msg', 'blue'], [50, 'update', 'blue'], [80, 'update', 'blue'], [101, 'fixed', 'green'], [110, 'resolved', 'green']];
  var CC_MSGS = [2, 3, 4, 6];   /* indexes of the events that are messages */
  var CC_REPLY = CC_EV[2][0] - CC_EV[1][0];
  var CC_GAPS = CC_MSGS.slice(1).map(function (e, k) { return CC_EV[e][0] - CC_EV[CC_MSGS[k]][0]; });
  var CC_DOWN = CC_EV[5][0] - CC_EV[0][0];
  if (CC_REPLY !== 8 || CC_REPLY > 10 || CC_GAPS.some(function (g) { return g > 30; }) || CC_DOWN !== 96) throw new Error('crisis-communication: timeline data');
  var CC_DUR = Math.floor(CC_DOWN / 60) + ' h ' + (CC_DOWN % 60) + ' min';
  var CC_X0 = 20, CC_PX = 700 / 120;
  var ccX = function (m) { return Math.round(CC_X0 + m * CC_PX); };
  var CC_FIRST = [
    ['What happened', 'Since ' + clock(CC_EV[0][0]) + ', many card payments at checkout are failing.'],
    ['Who is affected', 'Customers paying by card. Orders already placed are safe.'],
    ['What we’re doing', 'Our team is working on it now. Please try again later or pay by wallet.'],
    ['Next update', 'By ' + clock(CC_EV[3][0]) + ' — sooner if it is fixed.']
  ];
  var CC_AUD = [
    ['Customers', 'blue', ['What do I do now?', 'Try again later or pay by wallet', 'Your order data is safe']],
    ['Our team', 'green', ['Where do I look?', 'One channel: #incident', 'Support uses the status-page text']],
    ['Leaders', 'purple', ['How big, how long?', 'Card checkout down since ' + clock(CC_EV[0][0]), 'Decision: pause the email campaign?']]
  ];
  var CC_CH = [['support team', 44], ['social media', 98], ['sales', 152], ['leaders', 206]];
  var CC_REVIEW = [
    'What happened, minute by minute?',
    'Why did each decision make sense at the time?',
    'What made it hard to spot or fix?',
    'What will we change — owner + date?'
  ];
  var ccTl = function (a, upto, gaps) {
    CC_EV.forEach(function (e, k) {
      if (k <= upto) a.rm('c3-e' + k, 'cm4-off'); else a.add('c3-e' + k, 'cm4-off');
      if (k === upto) a.add('c3-e' + k, 'cm4-now'); else a.rm('c3-e' + k, 'cm4-now');
    });
    if (gaps) a.show(ids('c3-g', CC_GAPS.length)); else a.hide(ids('c3-g', CC_GAPS.length));
  };
  var ccPair = function (a, hb, bad, hg, good) {
    a.text('c3-bad', '<div class="hd">✗ ' + hb + '</div><div class="cm4-quote">' + bad + '</div>');
    a.text('c3-good', '<div class="hd">✓ ' + hg + '</div><div class="cm4-quote">' + good + '</div>');
  };
  var ccWires = function (a, on) { range(CC_CH.length).forEach(function (k) { if (on) a.draw('c3-w' + k); else a.rm('c3-w' + k, 'drawn'); }); };
  var CC_ALL = ['c3-tl', 'c3-alarm', 'c3-msg', 'c3-side', 'c3-bad', 'c3-good', 'c3-mei', 'c3-page', 'c3-same', 'c3-done', 'c3-rev', 'c3-moral']
    .concat(ids('c3-r', 3), ids('c3-ch', CC_CH.length), ids('c3-a', CC_AUD.length));
  var ccMsg = function (a, rows, head) {
    a.text('c3-msg', '<div class="hd">' + head + '</div>' + rows.map(function (r, k) {
      return '<div class="cm4-mrow"><i>' + (k + 1) + '</i><span><b>' + r[0] + '</b> ' + r[1] + '</span></div>';
    }).join(''));
  };
  S.push({
    level: 'pro', id: 'crisis-communication', title: 'Communicating in a Crisis', pillar: 'Crisis', file: 'incident-comms.md',
    tag: 'When things break: speak <b>early</b>, stick to <b>facts</b>, use <b>one voice</b> and update on a fixed rhythm.',
    code: ccCode.join('\n'),
    html: svg(CC_CH.map(function (c, k) {
      return wire('c3-w' + k, 'M 392 150 C 430 150, 430 ' + (c[1] + 16) + ', 466 ' + (c[1] + 16), {});
    }).join('')) +
      I('c3-tl', 30, 318, '<div class="cm4-axis"></div>' + CC_EV.map(function (e, k) {
        return '<div id="c3-e' + k + '" class="cm4-ev cm4-off ' + e[2] + '" style="left:' + ccX(e[0]) + 'px"><em>' + e[1] + '</em><i></i><small>' + clock(e[0]) + '</small></div>';
      }).join('') + CC_GAPS.map(function (g, k) {
        var x0 = ccX(CC_EV[CC_MSGS[k]][0]), x1 = ccX(CC_EV[CC_MSGS[k + 1]][0]);
        return '<div id="c3-g' + k + '" class="cm4-gap hidden" style="left:' + x0 + 'px;width:' + (x1 - x0) + 'px">' + g + ' min</div>';
      }).join(''), { w: 740, h: 70, cls: 'cm4-tline hidden' }) +
      I('c3-alarm', 30, 24, '<div class="hd">⚠ ' + clock(CC_EV[1][0]) + ' · alert</div><div class="cm4-p">Card payments at checkout are failing. Cause: unknown.</div>', { w: 290, cls: 'card red hidden' }) +
      bub('c3-r0', 360, 50, 300, 'bl', 'gray') + bub('c3-r1', 380, 132, 300, 'br', 'gray') + bub('c3-r2', 340, 214, 300, 'bl', 'gray') +
      I('c3-msg', 30, 14, '', { w: 450, cls: 'card blue hidden' }) +
      I('c3-side', 506, 56, '', { w: 270, cls: 'card gray hidden' }) +
      I('c3-bad', 30, 48, '', { w: 360, h: 160, cls: 'card red hidden' }) +
      I('c3-good', 410, 48, '', { w: 360, h: 160, cls: 'card green hidden' }) +
      fig('c3-mei', 80, 104, 'Mei', 'incident lead', 'purple cm4-mgr') +
      I('c3-page', 212, 104, '<div class="hd">status page</div><div class="cm4-p">the single source of truth — everyone links here</div>', { w: 180, cls: 'card purple hidden' }) +
      CC_CH.map(function (c, k) { return I('c3-ch' + k, 470, c[1], c[0] + ' → same words', { w: 240, cls: 'cm4-tag blue hidden' }); }).join('') +
      I('c3-same', 120, 10, 'Same facts: card checkout down since ' + clock(CC_EV[0][0]) + ' · cause unknown · orders safe', { w: 560, cls: 'cm4-tag purple hidden' }) +
      CC_AUD.map(function (au, k) {
        return I('c3-a' + k, 30 + k * 250, 60, '<div class="hd">' + au[0] + '</div><div class="cm4-q">“' + au[2][0] + '”</div>' +
          au[2].slice(1).map(function (t) { return '<div class="cm4-li">' + t + '</div>'; }).join(''), { w: 236, cls: 'card ' + au[1] + ' hidden' });
      }).join('') +
      I('c3-done', 30, 14, '', { w: 450, cls: 'card green hidden' }) +
      I('c3-rev', 30, 24, '<div class="hd">Blameless review · 2 days later</div>' + CC_REVIEW.map(function (q, k) {
        return '<div class="cm4-li"><b>' + (k + 1) + '</b> ' + q + '</div>';
      }).join('') + '<div class="cm4-li cm4-no">✗ not “who is to blame?” — people hide problems if they fear blame</div>', { w: 470, cls: 'card purple hidden' }) +
      moral('c3-moral', 'Early, factual, one voice, regular — then learn without blame'),
    steps: [
      { line: ccAt('# Communicating in a crisis'), say: '09:12 at ParcelPal: card payments fail. While the company is <b>silent</b>, people fill the gap with guesses.', run: function (a) {
        ccTl(a, 1, false); ccWires(a, false);
        a.text('c3-r0', '<small>customer · social media</small>“Is ParcelPal down?? Did they get hacked?”');
        a.text('c3-r1', '<small>support agent · chat</small>“Customers are calling. What do I tell them?”');
        a.text('c3-r2', '<small>sales</small>“A big client is asking. Is it on our side?”');
        paint(a, CC_ALL, 'c3-tl c3-alarm c3-r0 c3-r1 c3-r2');
      }, wait: 4200 },
      { line: ccAt('Speed beats polish', '1. What happened', '2. Who is affected', '3. What we are doing', '4. When the next'), say: 'The <b>first message</b> goes out 8 minutes after the alert. Not perfect — but it has the four parts.', run: function (a) {
        ccTl(a, 2, false); ccWires(a, false);
        ccMsg(a, CC_FIRST, clock(CC_EV[2][0]) + ' · first message');
        a.text('c3-side', '<div class="hd">' + CC_REPLY + ' minutes after the alert</div><div class="cm4-p">You will not have every answer. Say what you know, what you are doing, and <b>when you will speak next</b> — that calms people most.</div>');
        paint(a, CC_ALL, 'c3-tl c3-msg c3-side');
      }, wait: 4400 },
      { line: ccAt('- Facts only'), say: '<b>Facts only.</b> Guessing the cause feels helpful, but a wrong guess must be taken back later — and trust goes with it.', run: function (a) {
        ccTl(a, 2, false); ccWires(a, false);
        ccPair(a, 'guessing', '“It looks like a cyber attack by hackers, but don’t worry, it will be fixed in 5 minutes!”',
          'facts + what we don’t know', '“We don’t know the cause yet. We will share it as soon as we confirm it. Next update by ' + clock(CC_EV[3][0]) + '.”');
        paint(a, CC_ALL, 'c3-tl c3-bad c3-good');
      }, wait: 4200 },
      { line: ccAt('- One voice'), say: '<b>One voice, one source of truth</b>: Mei writes the updates on the status page; every team links to it.', run: function (a) {
        ccTl(a, 2, false); ccWires(a, true);
        mood(a, 'c3-mei', null);
        paint(a, CC_ALL, 'c3-tl c3-mei c3-page ' + ids('c3-ch', CC_CH.length).join(' '));
      }, wait: 4000 },
      { line: ccAt('- Same facts, tailored'), say: '<b>Same facts, different needs</b>: customers want what to do, the team wants where to look, leaders want size and decisions.', run: function (a) {
        ccTl(a, 2, false); ccWires(a, false);
        paint(a, CC_ALL, 'c3-tl c3-same ' + ids('c3-a', CC_AUD.length).join(' '));
      }, wait: 4400 },
      { line: ccAt('- Update on a fixed rhythm'), say: '<b>A fixed rhythm</b>: an update every 30 minutes, even when the news is “still working on it”.', run: function (a) {
        ccTl(a, 4, true); ccWires(a, false);
        ccMsg(a, [['Status', 'Still failing for some card payments.'], ['Progress', 'We found the faulty service and are rolling back a change.'], ['Next update', 'By ' + clock(CC_EV[5][0] + 9) + '.']], clock(CC_EV[4][0]) + ' · update');
        a.text('c3-side', '<div class="hd">Rhythm: every ' + Math.max.apply(null, CC_GAPS) + ' min</div><div class="cm4-p">Silence makes people assume the worst. A promised update that arrives on time builds trust — even with no news.</div>');
        paint(a, CC_ALL, 'c3-tl c3-msg c3-side');
      }, wait: 4200 },
      { line: ccAt('- Apologise sincerely'), say: '<b>Apologise sincerely</b> and own it. Shifting blame to a supplier sounds like an excuse — even when they were involved.', run: function (a) {
        ccTl(a, 5, true); ccWires(a, false);
        ccPair(a, 'excuse', '“We apologise for any inconvenience caused by our payment partner’s systems.”',
          'sincere and specific', '“We’re sorry. For ' + CC_DUR + ', many of you could not pay by card. That’s on us, and here is what we are changing.”');
        paint(a, CC_ALL, 'c3-tl c3-bad c3-good');
      }, wait: 4400 },
      { line: ccAt('- “Resolved” note'), say: 'When it is fixed, send a <b>resolved</b> note: what happened, the impact, the fix, and what comes next.', run: function (a) {
        ccTl(a, 6, false); ccWires(a, false);
        a.text('c3-done', '<div class="hd">' + clock(CC_EV[6][0]) + ' · resolved</div>' + [
          ['What happened', 'A change to our payment service broke card checkout.'],
          ['Impact', 'Card payments failed from ' + clock(CC_EV[0][0]) + ' to ' + clock(CC_EV[5][0]) + ' (' + CC_DUR + ').'],
          ['Fix', 'We rolled the change back; checkout works again.'],
          ['Next', 'A full review this week, and a summary of what we change.']
        ].map(function (r, k) { return '<div class="cm4-mrow"><i>' + (k + 1) + '</i><span><b>' + r[0] + '</b> ' + r[1] + '</span></div>'; }).join(''));
        a.text('c3-side', '<div class="hd">Outage: ' + CC_DUR + '</div><div class="cm4-p">' + CC_MSGS.length + ' messages, the first after ' + CC_REPLY + ' min, then every ' + Math.max.apply(null, CC_GAPS) + ' min. Nobody had to guess.</div>');
        paint(a, CC_ALL, 'c3-tl c3-done c3-side');
      }, wait: 4200 },
      { line: ccAt('- Blameless review'), say: 'Afterwards, a <b>blameless review</b> asks what happened and what to change — not who to punish.', run: function (a) {
        ccTl(a, 6, false); ccWires(a, false);
        paint(a, CC_ALL, 'c3-tl c3-rev c3-moral');
      }, wait: 4400 }
    ]
  });
  if (CC_FIRST.length !== 4) throw new Error('crisis-communication: first message parts');

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'executive-briefing': {
      facts: [
        ['BLUF', '“Bottom line up front” — a military writing habit now common in business: the conclusion or request comes first'],
        ['Pyramid principle', 'Barbara Minto’s idea: start with the answer, then group the supporting points under it'],
        ['RAG status', 'red / amber / green for scope, time, budget and quality — a fast, shared language for “how is it going?”'],
        ['The ask', 'a decision, resources or air cover; one clear ask with a date is easier to act on than several vague ones'],
        ['Back-up note', 'the history and the detail still matter — keep them in a short appendix or a follow-up message']
      ],
      pitfalls: [
        'Telling the story in the order it happened, so the point comes last — or never.',
        'Hiding bad news in the middle; leaders usually prefer to hear it early and plainly.',
        'Bringing a problem with no options or recommendation.',
        'Guessing when you don’t know an answer instead of promising a follow-up by a set time.',
        'Leaving without confirming the decision, so each side remembers it differently.'
      ],
      uses: [
        'A two-minute update in a corridor, a lift or at the start of a leader’s meeting.',
        'The first lines of a status email: bottom line, status, risk, ask.',
        'Escalating a problem: the issue, the impact, the options and your recommendation.'
      ],
      interview: [
        { q: 'You have two minutes with your VP and your project is late. How do you structure it?', a: 'Bottom line first (new date and what I need), why it matters to them, status at a glance, the main risk and what I am doing, one clear ask with a date, next steps — then I follow up in writing.' },
        { q: 'The leader asks something you don’t know. What do you say?', a: 'I say I don’t know yet, and give a specific time when I will find out and come back — then I do it.' }
      ]
    },

    'one-page-proposal': {
      facts: [
        ['One page', 'the limit forces choices; anything the decision does not depend on goes to an appendix'],
        ['Title as the decision', '“Approve a 4-week pilot ($24,000)” tells the reader at once what they are asked to do'],
        ['Options', 'including “do nothing” shows the cost of inaction and that alternatives were considered'],
        ['Payback', 'cost ÷ monthly benefit — a simple, checkable number many leaders look for first'],
        ['Narrative memos', 'some companies replace slide decks with short written proposals read at the start of the meeting']
      ],
      pitfalls: [
        'A vague title such as “Support improvements” that hides the ask.',
        'Benefits as adjectives (“huge savings”) instead of numbers the reader can check.',
        'Only one option — it looks like the decision was already made.',
        'No date for the decision, so the proposal waits for months.',
        'Squeezing in tiny fonts to keep it on one page — cut instead.'
      ],
      uses: [
        'Asking for budget, headcount or a tool.',
        'Proposing a process change to your manager or another team.',
        'A pre-read for a decision meeting, sent a day or two before.'
      ],
      interview: [
        { q: 'What sections would you put in a one-page proposal?', a: 'A title that states the decision, a 3-line summary, then problem with evidence, proposal, benefits and costs in numbers, options considered, risks with mitigations, and the ask with a date and next steps.' },
        { q: 'How do you check a proposal before sending it?', a: 'A 30-second skim test: if someone reads only the title, summary and ask, can they say yes? Then cut adjectives, check every number and move detail to an appendix.' }
      ]
    },

    'crisis-communication': {
      facts: [
        ['First message', 'fast and incomplete beats slow and perfect; many teams aim for minutes, not hours'],
        ['Four parts', 'what happened, who is affected, what we are doing, when the next update comes'],
        ['Single source of truth', 'one status page or channel, and one person (or small team) who writes the updates'],
        ['Cadence', 'a promised, regular update rhythm — keep it even when there is no news'],
        ['Blameless review', 'a post-incident review that looks at systems and decisions, not at who to punish, so people share the full story']
      ],
      pitfalls: [
        'Waiting until you know everything before saying anything.',
        'Guessing the cause, then having to correct it publicly.',
        'Different teams giving different answers to customers.',
        '“We apologise for any inconvenience” — vague, passive and often read as insincere.',
        'Going quiet once it is fixed, with no summary of what will change.'
      ],
      uses: [
        'A service outage, a data issue or a product recall.',
        'Internal crises: a key system down, a reorganisation leak, a safety incident.',
        'A missed deadline with a big client — the same four-part first message works.'
      ],
      interview: [
        { q: 'Your service goes down. What goes in the first message?', a: 'What we know has happened, who is affected, what we are doing right now and what they can do, and when the next update will come. Facts only — say what we do not know yet.' },
        { q: 'Why run a blameless review after an incident?', a: 'If people fear blame they hide details, so the real causes stay. A blameless review looks at how systems and decisions led to the incident, and ends with concrete changes, owners and dates.' }
      ]
    }
  });
})();
