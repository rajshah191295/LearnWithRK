/* Communication & Influence track — Advanced lessons (level 'adv'): difficult conversations,
 * influence without authority, handling objections.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: advanced.css (every class and id prefixed cm3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('communication advanced: note line not found: ' + arguments[k]);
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
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="cm3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cm3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="cm3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cm3-eye" cx="27" cy="18.5" r="1.8"/><circle class="cm3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cm3-mo cm3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cm3-mo cm3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cm3-mo cm3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'cm3-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'cm3-hap cm3-sad'); if (m) a.add(id, 'cm3-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); 'think' = dashed thought bubble without a tail */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cm3-bub cm3-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, cls, html) { return I(id, x, y, html || '', { w: w, cls: 'cm3-tag ' + (cls || 'gray') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="cm3-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Difficult conversations ======================= */
  var dcCode = [
    '# Difficult Conversations (Stone, Patton & Heen)',
    'Every hard talk is really three conversations',
    '',
    '# 1. The “What happened?” conversation',
    '- Drop “the truth”: you each see different data',
    '- Intent ≠ impact: don’t assume bad intent',
    '- Swap blame for contribution: what did we each add?',
    '',
    '# 2. The Feelings conversation',
    '- Feelings are part of the problem, not noise',
    '- Name them simply: “I felt frustrated”',
    '',
    '# 3. The Identity conversation',
    '- What does this say about me? (competent? good?)',
    '- Ground yourself before you start',
    '',
    '# Running the talk',
    '- Open with the “third story” (a neutral view)',
    '- Invite: “I’d like to understand your side”',
    '- Listen and acknowledge, then share your view',
    '- Solve it together; agree next steps'
  ];
  var dcAt = finder(dcCode);
  /* days late per sprint (fixed data) */
  var DC_LATE = [2, 1, 3];
  var DC_TOT = sum(DC_LATE);
  if (DC_LATE.length !== 3 || DC_TOT !== 6) throw new Error('difficult-conversations: data');
  var DC_LAYERS = [
    ['What happened?', 'facts, intent, contribution', 'blue'],
    ['Feelings', 'what each of us feels', 'amber'],
    ['Identity', 'what this says about me', 'purple']
  ];
  var DC_FLOW = ['third story', 'invite', 'listen', 'solve together'];
  var DC_AGREE = [
    'Spec freeze 2 days before each release',
    'Leo flags any risk to the date by Wednesday',
    'Priya confirms the date at sprint kickoff',
    '15-minute check-in after the next sprint'
  ];
  var DC_ALL = ['cm3-d-sit', 'cm3-d-pri', 'cm3-d-leo', 'cm3-d-ice', 'cm3-d-tp', 'cm3-d-tl', 'cm3-d-tag',
    'cm3-d-flow', 'cm3-d-sp', 'cm3-d-sl', 'cm3-d-agr', 'cm3-d-moral'];
  var DC_BASE = 'cm3-d-pri cm3-d-leo';
  var dcLayer = function (a, k) {
    range(3).forEach(function (j) {
      a.rm('cm3-d-L' + j, 'cm3-on cm3-dim');
      if (k === 'all') return;
      a.add('cm3-d-L' + j, j === k ? 'cm3-on' : 'cm3-dim');
    });
  };
  var dcFlow = function (a, n) {
    range(DC_FLOW.length).forEach(function (j) {
      a.rm('cm3-d-f' + j, 'cm3-on cm3-done');
      if (j < n - 1) a.add('cm3-d-f' + j, 'cm3-done');
      if (j === n - 1) a.add('cm3-d-f' + j, 'cm3-on');
    });
  };
  /* one "inner story" step: layer k, Priya's thought, Leo's thought, tag text + tone, moods */
  var dcInner = function (a, k, tp, tl, tg, tt, mp, ml) {
    dcLayer(a, k);
    a.text('cm3-d-tp', tp); a.text('cm3-d-tl', tl);
    if (tg) { a.text('cm3-d-tag', tg); tone(a, 'cm3-d-tag', tt || 'gray'); }
    mood(a, 'cm3-d-pri', mp); mood(a, 'cm3-d-leo', ml);
    paint(a, DC_ALL, DC_BASE + ' cm3-d-ice cm3-d-tp cm3-d-tl' + (tg ? ' cm3-d-tag' : ''));
  };
  S.push({
    level: 'adv', id: 'difficult-conversations', title: 'Difficult Conversations', pillar: 'Conversations', file: 'difficult-talk.md',
    tag: 'Under every hard talk sit <b>three conversations</b>: what happened, feelings and identity.',
    code: dcCode.join('\n'),
    html: I('cm3-d-sit', 30, 14, '<b>Situation</b> · Leo’s release notes were late 3 sprints running: ' +
        DC_LATE.map(function (d, k) { return '<span class="chip red">S' + (k + 1) + ' +' + d + 'd</span>'; }).join(' ') +
        ' <span class="cm3-tot">= ' + DC_TOT + ' days</span>', { w: 620, cls: 'cm3-sit hidden' }) +
      I('cm3-d-flow', 30, 14, DC_FLOW.map(function (f, k) {
        return '<span id="cm3-d-f' + k + '">' + (k + 1) + ' · ' + f + '</span>';
      }).join('<i>→</i>'), { w: 620, cls: 'cm3-flow hidden' }) +
      fig('cm3-d-pri', 50, 292, 'Priya', 'team lead', 'blue') +
      fig('cm3-d-leo', 686, 292, 'Leo', 'writer', 'amber') +
      I('cm3-d-ice', 296, 66, '<div class="cm3-icecap">what is said</div>' +
        DC_LAYERS.map(function (l, k) {
          return (k === 1 ? '<div class="cm3-water"><span>what is felt, unsaid</span></div>' : '') +
            '<div id="cm3-d-L' + k + '" class="cm3-layer ' + l[2] + (k ? ' cm3-under' : '') + '"><b>' + (k + 1) + ' · ' + l[0] + '</b><small>' + l[1] + '</small></div>';
        }).join(''), { w: 208, cls: 'cm3-ice hidden' }) +
      bub('cm3-d-tp', 26, 120, 252, 'think', 'blue') +
      bub('cm3-d-tl', 522, 120, 252, 'think', 'amber') +
      tag('cm3-d-tag', 214, 318, 372, 'gray') +
      bub('cm3-d-sp', 36, 62, 420, 'bl', 'blue') +
      bub('cm3-d-sl', 352, 178, 420, 'br', 'amber') +
      I('cm3-d-agr', 196, 70, '<div class="hd">Agreed next steps</div>' + DC_AGREE.map(function (t, k) {
        return li('<b>' + (k + 1) + '</b> ' + t);
      }).join(''), { w: 408, cls: 'card green hidden' }) +
      moral('cm3-d-moral', 'Get curious about their story before you tell yours'),
    steps: [
      { line: dcAt('# Difficult', 'Every hard talk'), say: 'Priya must raise late release notes with Leo. Under every hard talk sit <b>three conversations</b> at once.', run: function (a) {
        dcLayer(a, 'all'); mood(a, 'cm3-d-pri cm3-d-leo', null);
        paint(a, DC_ALL, DC_BASE + ' cm3-d-sit cm3-d-ice');
      }, wait: 3800 },
      { line: dcAt('# 1.', '- Drop'), say: '<b>What happened?</b> Each person holds different information — so each has a different story.', run: function (a) {
        dcInner(a, 0, '<small>Priya thinks</small>“Leo doesn’t take deadlines seriously.”',
          '<small>Leo thinks</small>“The spec changed twice and nobody said the date was fixed.”', 'two stories, built from different data', 'blue', 'sad', 'sad');
      }, wait: 4000 },
      { line: dcAt('- Intent'), say: '<b>Intent ≠ impact.</b> The impact on Priya is real — but Leo’s intent is hidden. Ask; don’t assume.', run: function (a) {
        dcInner(a, 0, '<small>impact on Priya</small>She stayed late twice to fix the release.',
          '<small>Leo’s intent</small>Get the notes right, not just fast.', 'impact is real · intent is hidden: ask', 'amber', 'sad', null);
      }, wait: 4000 },
      { line: dcAt('- Swap blame'), say: 'Swap <b>blame</b> (who is at fault?) for <b>contribution</b> (what did each of us add to this?).', run: function (a) {
        dcInner(a, 0, '<small>Priya’s part</small>Changed the spec late. Never said the date was fixed.',
          '<small>Leo’s part</small>Didn’t flag the delay. Waited instead of asking.', 'blame looks back · contribution looks forward', 'green', null, null);
      }, wait: 4000 },
      { line: dcAt('# 2.', '- Feelings are', '- Name them'), say: '<b>Feelings</b> are part of the problem. Name them simply, as your own: “I felt frustrated.”', run: function (a) {
        dcInner(a, 1, '<small>Priya feels</small>frustrated · worried · a bit unappreciated',
          '<small>Leo feels</small>embarrassed · defensive', '“I felt frustrated” — not “you made me angry”', 'amber', 'sad', 'sad');
      }, wait: 4000 },
      { line: dcAt('# 3.', '- What does this', '- Ground'), say: '<b>Identity</b>: each quietly asks “what does this say about me?” Ground yourself before you start.', run: function (a) {
        dcInner(a, 2, '<small>Priya wonders</small>“If I raise this, am I a harsh lead?”',
          '<small>Leo wonders</small>“Does this mean I’m bad at my job?”', 'one problem ≠ who you are', 'purple', null, 'sad');
      }, wait: 4000 },
      { line: dcAt('- Open with', '- Invite'), say: 'Open with the <b>third story</b> — what a neutral observer would say — then <b>invite</b> Leo’s view.', run: function (a) {
        dcFlow(a, 2); mood(a, 'cm3-d-pri', null); mood(a, 'cm3-d-leo', null);
        a.text('cm3-d-sp', '“The release notes have landed after the date three sprints running. I’d like to understand what’s happening on your side — and share how it’s affected me.”');
        paint(a, DC_ALL, DC_BASE + ' cm3-d-flow cm3-d-sp');
      }, wait: 4200 },
      { line: dcAt('- Listen and'), say: '<b>Listen and acknowledge</b> before you argue. Paraphrase what you heard — agreeing is not required.', run: function (a) {
        dcFlow(a, 3); mood(a, 'cm3-d-pri', null); mood(a, 'cm3-d-leo', null);
        a.text('cm3-d-sl', '“The spec kept moving, and I didn’t want to ship notes that were wrong.”');
        a.text('cm3-d-sp', '“So you were protecting quality, and the moving spec made that hard. That makes sense. For me, the late notes meant two late nights.”');
        paint(a, DC_ALL, DC_BASE + ' cm3-d-flow cm3-d-sp cm3-d-sl');
      }, wait: 4600 },
      { line: dcAt('- Solve it'), say: 'Then <b>solve it together</b>: each side changes something, and the next steps are written down.', run: function (a) {
        dcFlow(a, 4); mood(a, 'cm3-d-pri cm3-d-leo', 'hap');
        paint(a, DC_ALL, DC_BASE + ' cm3-d-flow cm3-d-agr cm3-d-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Influence without authority ======================= */
  var iwCode = [
    '# Influence without Authority',
    'You can’t order people — you can earn a yes',
    '',
    '# 1. Map the stakeholders (power × interest)',
    '- High power, high interest → manage closely',
    '- High power, low interest → keep satisfied',
    '- Low power, high interest → keep informed',
    '- Low power, low interest → monitor',
    '',
    '# 2. Learn what each one values',
    '- What do they care about? What worries them?',
    '',
    '# 3. Reciprocity (Cohen & Bradford: “currencies”)',
    '- Give first: help, information, credit, visibility',
    '- Pay in their currency, not yours',
    '',
    '# 4. Build a coalition',
    '- Start with allies; win one key sponsor',
    '- Let early supporters bring in others',
    '',
    '# 5. Make the ask',
    '- Small, specific, easy to say yes to',
    '- Ethical: no pressure, no hidden deals'
  ];
  var iwAt = finder(iwCode);
  /* stakeholders: [name, role, interest 0-10, power 0-10, cares about, worries, their currency, Maya's offer] */
  var IW = [
    ['Lena', 'VP Product', 8, 9, 'a roadmap users love', 'another meeting', 'insight', 'real customer quotes'],
    ['Dana', 'Eng director', 3, 8, 'team focus', 'losing dev time', 'time', 'fewer surprise bugs'],
    ['Omar', 'Support lead', 9, 4, 'being heard', 'nobody reads tickets', 'visibility', 'his team presents'],
    ['Kai', 'Sales manager', 6, 2, 'closing deals', 'losing customers', 'information', 'early news of fixes'],
    ['Sam', 'Finance', 2, 2, 'budget', 'hidden costs', '—', 'a one-line note: no new spend']
  ];
  var IW_Q = { close: ['manage closely', 'purple'], sat: ['keep satisfied', 'blue'], inf: ['keep informed', 'green'], mon: ['monitor', 'gray'] };
  var iwQuad = function (s) { return s[3] > 5 ? (s[2] > 5 ? 'close' : 'sat') : (s[2] > 5 ? 'inf' : 'mon'); };
  var IW_QS = IW.map(iwQuad);
  if (IW_QS.join(' ') !== 'close sat inf inf mon') throw new Error('influence-without-authority: grid data');
  /* plot area: interest 0..10 → x 70..430, power 0..10 → y 340..40 */
  var iwX = function (s) { return 70 + s[2] * 36; }, iwY = function (s) { return 340 - s[3] * 30; };
  /* supporters by step (indexes into IW) */
  var IW_SUP = { give: [2], allies: [2, 0], wide: [2, 0, 1, 3] };
  if (IW_SUP.wide.length !== 4) throw new Error('influence-without-authority: coalition data');
  var IW_ME = { x: 486, y: 298 };
  var IW_MEC = [IW_ME.x + 32, IW_ME.y + 32];
  var IW_ALL = ['cm3-i-map', 'cm3-i-ax', 'cm3-i-me', 'cm3-i-side', 'cm3-i-ask', 'cm3-i-moral'].concat(ids('cm3-i-q', 4), ids('cm3-i-s', IW.length));
  var IW_DOTS = ids('cm3-i-s', IW.length).join(' ');
  var IW_QLAB = ids('cm3-i-q', 4).join(' ');
  var IW_WIRES = ['cm3-i-w0', 'cm3-i-w1', 'cm3-i-w2', 'cm3-i-w3'];
  /* wires: Maya→Omar, Maya→Lena, Lena→Dana, Omar→Kai */
  var IW_WDEF = [[IW_MEC, 2], [IW_MEC, 0], [0, 1], [2, 3]];
  var iwPt = function (p) { return typeof p === 'number' ? [iwX(IW[p]), iwY(IW[p])] : p; };
  var iwWires = function (a, n) { IW_WIRES.forEach(function (w, k) { if (k < n) a.draw(w); else a.rm(w, 'drawn'); }); };
  /* dot tones: 'gray' all, 'quad' by quadrant, or supporters list */
  var iwDots = function (a, mode, sup) {
    IW.forEach(function (s, k) {
      var t = 'gray';
      if (mode === 'quad') t = IW_Q[IW_QS[k]][1];
      if (mode === 'sup') t = sup.indexOf(k) >= 0 ? 'green' : 'gray';
      tone(a, 'cm3-i-s' + k, t);
      a.rm('cm3-i-s' + k, 'cm3-sponsor');
    });
    if (mode === 'sup' && sup.indexOf(0) >= 0) a.add('cm3-i-s0', 'cm3-sponsor');
  };
  var iwSide = function (a, html, t) { a.text('cm3-i-side', html); tone(a, 'cm3-i-side', t || 'gray'); };
  var iwCount = function (sup) { return '<div class="cm3-count"><b>' + sup.length + ' / ' + IW.length + '</b> supporters</div>'; };
  S.push({
    level: 'adv', id: 'influence-without-authority', title: 'Influence without Authority', pillar: 'Influence', file: 'stakeholders.md',
    tag: 'No one reports to you? <b>Map</b> the stakeholders, <b>give first</b> in their currency, and grow a <b>coalition</b>.',
    code: iwCode.join('\n'),
    html: svg(
      '<g id="cm3-i-ax" class="cm3-axg hidden"><path class="cm3-axis" d="M 70 340 L 432 340 M 70 340 L 70 36"/>' +
      '<path class="cm3-mid" d="M 250 40 L 250 340 M 70 190 L 430 190"/></g>' +
      IW_WDEF.map(function (w, k) {
        var p = iwPt(w[0]), q = iwPt(w[1]);
        return wire(IW_WIRES[k], 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1], { cls: 'cm3-wire', marker: 'none' });
      }).join('')) +
      I('cm3-i-map', 30, 14, '<span class="region-l">stakeholder map</span><span class="cm3-ax cm3-axy">↑ power</span><span class="cm3-ax cm3-axx">interest →</span>', { w: 430, h: 372, cls: 'region cm3-map hidden' }) +
      [['close', 256, 168], ['sat', 76, 168], ['inf', 256, 318], ['mon', 76, 318]].map(function (q, k) {
        return I('cm3-i-q' + k, q[1], q[2], IW_Q[q[0]][0], { cls: 'cm3-qlab ' + IW_Q[q[0]][1] + ' hidden' });
      }).join('') +
      IW.map(function (s, k) {
        return I('cm3-i-s' + k, iwX(s) - 15, iwY(s) - 15, '<b>' + s[0].charAt(0) + '</b><small>' + s[0] + ' · ' + s[1] + '</small>', { w: 30, h: 30, cls: 'cm3-dot gray hidden' });
      }).join('') +
      fig('cm3-i-me', IW_ME.x, IW_ME.y, 'Maya', 'analyst · no reports', 'blue') +
      I('cm3-i-side', 484, 64, '', { w: 296, cls: 'card gray hidden' }) +
      bub('cm3-i-ask', 476, 150, 300, 'bl', 'blue') +
      moral('cm3-i-moral', 'Map, give first, build allies — then make a small, honest ask'),
    steps: [
      { line: iwAt('# Influence', 'You can’t order'), say: 'Maya wants a monthly <b>customer-insights review</b> — but she manages none of the people who must say yes.', run: function (a) {
        iwWires(a, 0); iwDots(a, 'gray'); mood(a, 'cm3-i-me', null);
        iwSide(a, '<div class="hd">Maya’s goal</div>' + li('A 30-minute monthly review of customer feedback with Product, Engineering, Support and Sales.') +
          li('She is an analyst: <b>no authority</b> over any of them.'), 'blue');
        paint(a, IW_ALL, 'cm3-i-me cm3-i-side');
      }, wait: 4000 },
      { line: iwAt('# 1. Map'), say: 'Step 1: <b>map</b> each person by power (can they block or fund it?) and interest (how much does it touch them?).', run: function (a) {
        iwWires(a, 0); iwDots(a, 'gray');
        iwSide(a, '<div class="hd">Scores · 0–10</div><div class="cm3-tbl"><span></span><i>interest</i><i>power</i>' +
          IW.map(function (s) { return '<span>' + s[0] + '</span><b>' + s[2] + '</b><b>' + s[3] + '</b>'; }).join('') + '</div>', 'gray');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS);
      }, wait: 4000 },
      { line: iwAt('- High power, high', '- High power, low', '- Low power, high', '- Low power, low'), say: 'Each quadrant gets a different approach: manage closely, keep satisfied, keep informed, or just monitor.', run: function (a) {
        iwWires(a, 0); iwDots(a, 'quad');
        iwSide(a, '<div class="hd">Approach</div>' + ['close', 'sat', 'inf', 'mon'].map(function (q) {
          var who = IW.filter(function (s, k) { return IW_QS[k] === q; }).map(function (s) { return s[0]; });
          return li('<b class="cm3-q-' + IW_Q[q][1] + '">' + IW_Q[q][0] + '</b> · ' + who.join(', '));
        }).join(''), 'purple');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS + ' ' + IW_QLAB);
      }, wait: 4200 },
      { line: iwAt('# 2. Learn', '- What do they care'), say: 'Step 2: learn what each person <b>cares about</b> and what <b>worries</b> them — usually by asking.', run: function (a) {
        iwWires(a, 0); iwDots(a, 'quad');
        iwSide(a, '<div class="hd">Cares about · worries</div>' + IW.slice(0, 4).map(function (s) {
          return li('<b>' + s[0] + '</b> ' + s[4] + ' · <em>' + s[5] + '</em>');
        }).join(''), 'amber');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS + ' ' + IW_QLAB);
      }, wait: 4200 },
      { line: iwAt('# 3. Reciprocity', '- Give first'), say: 'Step 3: <b>give first</b>. Maya sends Omar a report of the top support issues — help, with no strings attached.', run: function (a) {
        iwWires(a, 0); iwDots(a, 'sup', IW_SUP.give); mood(a, 'cm3-i-me', null);
        iwSide(a, '<div class="hd">Currencies you can give</div><div class="cm3-chips"><span class="chip blue">help</span><span class="chip green">information</span>' +
          '<span class="chip amber">credit</span><span class="chip purple">visibility</span></div>' + li('Maya → Omar: “top 10 ticket themes” report') + iwCount(IW_SUP.give), 'green');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS);
        a.send('cm3-i-me', 'cm3-i-s2', 'report', 'ok');
      }, wait: 4000 },
      { line: iwAt('- Pay in their'), say: 'Offer what <b>they</b> value. Dana values dev time, so Maya talks about fewer surprise bugs — not “customer empathy”.', run: function (a) {
        iwWires(a, 0); iwDots(a, 'sup', IW_SUP.give);
        iwSide(a, '<div class="hd">Their currency → Maya’s offer</div>' + IW.slice(0, 4).map(function (s) {
          return li('<b>' + s[0] + '</b> <i class="cm3-cur">' + s[6] + '</i> ' + s[7]);
        }).join(''), 'green');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS);
      }, wait: 4400 },
      { line: iwAt('# 4. Build', '- Start with allies'), say: 'Step 4: start a <b>coalition</b> with an ally (Omar), then win one key <b>sponsor</b> (Lena).', run: function (a) {
        iwWires(a, 2); iwDots(a, 'sup', IW_SUP.allies); mood(a, 'cm3-i-me', 'hap');
        iwSide(a, '<div class="hd">Coalition</div>' + li('<b>Omar</b> ally — his team’s issues get heard') +
          li('<b>Lena</b> sponsor ★ — wants real quotes for the roadmap') + iwCount(IW_SUP.allies), 'green');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS);
      }, wait: 4000 },
      { line: iwAt('- Let early'), say: 'Supporters bring in others: Lena reassures Dana, and Omar tells Kai. Sam is simply kept informed.', run: function (a) {
        iwWires(a, 4); iwDots(a, 'sup', IW_SUP.wide); mood(a, 'cm3-i-me', 'hap');
        iwSide(a, '<div class="hd">Coalition grows</div>' + li('Lena → <b>Dana</b>: “It should cut bug triage.”') +
          li('Omar → <b>Kai</b>: “Your clients’ issues go first.”') + li('<b>Sam</b>: a short note — no new spend') + iwCount(IW_SUP.wide), 'green');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS);
      }, wait: 4200 },
      { line: iwAt('# 5. Make', '- Small', '- Ethical'), say: 'Step 5: make a <b>small, specific</b> ask — a trial, not a big commitment — and keep it honest.', run: function (a) {
        iwWires(a, 4); iwDots(a, 'sup', IW_SUP.wide); mood(a, 'cm3-i-me', 'hap');
        a.text('cm3-i-ask', '“Could we try <b>one</b> 30-minute review next month, then decide together whether to keep it?”');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-ask cm3-i-moral ' + IW_DOTS);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Handling objections ======================= */
  var hoCode = [
    '# Handling Objections',
    'An objection is interest, not an attack',
    '',
    '# The loop',
    '1. Acknowledge: show you heard it',
    '   “That’s a fair concern.”',
    '2. Explore: ask before you answer',
    '   “What worries you most about it?”',
    '3. Respond: answer the real concern',
    '   - evidence, options, or a small trial',
    '4. Check: “Does that address it?”',
    '',
    '# Three kinds of objection',
    '- Misunderstanding → clarify the facts',
    '- Real drawback → admit it, show the trade-off',
    '- Hidden concern → keep exploring until it surfaces',
    '',
    '# Avoid',
    '✗ Arguing back at once (“No, you’re wrong”)',
    '✗ “Yes, but…” (cancels the acknowledgement)',
    '✗ Pretending a real cost doesn’t exist'
  ];
  var hoAt = finder(hoCode);
  /* licence numbers (fixed data) */
  var HO = { seats: 12, now: 8, next: 11 };
  var HO_NOW = HO.seats * HO.now, HO_NEXT = HO.seats * HO.next, HO_DIFF = HO_NEXT - HO_NOW;
  if (HO_NOW !== 96 || HO_NEXT !== 132 || HO_DIFF !== 36) throw new Error('handling-objections: data');
  var HO_LOOP = ['Acknowledge', 'Explore', 'Respond', 'Check'];
  var HO_TYPES = [
    ['Misunderstanding', 'blue', '“We’d lose all our ticket history.”', 'Clarify: history is imported; the old tool stays read-only.'],
    ['Real drawback', 'amber', '“We’ll be slower while we learn it.”', 'Admit it; show the trade-off and how you limit it.'],
    ['Hidden concern', 'purple', '“It’s too expensive.” → really: the last migration went badly', 'Keep exploring until the real worry surfaces.']
  ];
  var HO_ALL = ['cm3-h-loop', 'cm3-h-alex', 'cm3-h-ben', 'cm3-h-cara', 'cm3-h-ba', 'cm3-h-bb', 'cm3-h-bc', 'cm3-h-tag',
    'cm3-h-resp', 'cm3-h-avoid', 'cm3-h-moral'].concat(ids('cm3-h-t', HO_TYPES.length));
  var HO_PPL = 'cm3-h-loop cm3-h-alex cm3-h-ben cm3-h-cara';
  /* loop state: k = current step (-1 none), done = steps before k marked done ('all' = every step done) */
  var hoLoop = function (a, k) {
    range(4).forEach(function (j) {
      a.rm('cm3-h-l' + j, 'cm3-on cm3-done');
      if (k === 'all' || j < k) a.add('cm3-h-l' + j, 'cm3-done');
      else if (j === k) a.add('cm3-h-l' + j, 'cm3-on');
    });
  };
  var hoSay = function (a, id, html, t) { a.text(id, html); tone(a, id, t); };
  S.push({
    level: 'adv', id: 'handling-objections', title: 'Handling Objections', pillar: 'Persuasion', file: 'objections.md',
    tag: 'Treat an objection as interest: <b>acknowledge</b>, <b>explore</b>, <b>respond</b> — then check.',
    code: hoCode.join('\n'),
    html: I('cm3-h-loop', 30, 14, HO_LOOP.map(function (s, k) {
        return '<span id="cm3-h-l' + k + '"><b>' + (k + 1) + '</b> ' + s + '</span>';
      }).join('<i>→</i>') + '<i class="cm3-back">↺</i>', { w: 620, cls: 'cm3-flow cm3-loop hidden' }) +
      fig('cm3-h-alex', 60, 292, 'Alex', 'proposing', 'blue') +
      fig('cm3-h-cara', 580, 292, 'Cara', 'team lead', 'green') +
      fig('cm3-h-ben', 690, 292, 'Ben', 'finance', 'amber') +
      bub('cm3-h-ba', 36, 80, 350, 'bl', 'blue') +
      bub('cm3-h-bb', 414, 172, 350, 'br', 'amber') +
      bub('cm3-h-bc', 300, 172, 340, 'br', 'green') +
      tag('cm3-h-tag', 196, 318, 340, 'gray') +
      I('cm3-h-resp', 222, 62, '<div class="hd">Respond to the real concern</div>' +
        '<div class="cm3-sub">cost · ' + HO.seats + ' seats</div>' +
        '<div class="field"><i>today ' + HO.seats + ' × $' + HO.now + '</i><b>$' + HO_NOW + '/mo</b></div>' +
        '<div class="field"><i>TrackFlow ' + HO.seats + ' × $' + HO.next + '</i><b>$' + HO_NEXT + '/mo</b></div>' +
        '<div class="field cm3-diff"><i>difference</i><b>+$' + HO_DIFF + '/mo</b></div>' +
        '<div class="cm3-sub">the switch-over</div>' +
        li('2-week pilot with one team first') + li('Import tested before anyone moves') + li('Old tool stays read-only for 3 months'),
        { w: 350, cls: 'card green hidden' }) +
      HO_TYPES.map(function (t, k) {
        return I('cm3-h-t' + k, 30 + k * 250, 66, '<div class="hd">' + t[0] + '</div><div class="cm3-q">' + t[2] + '</div><div class="cm3-p">' + t[3] + '</div>',
          { w: 236, h: 196, cls: 'card ' + t[1] + ' hidden' });
      }).join('') +
      I('cm3-h-avoid', 404, 66, '<div class="hd">Avoid</div>' +
        li('✗ “No, you’re wrong” — they defend harder', 'cm3-no') +
        li('✗ “Yes, but…” — the “but” erases the “yes”', 'cm3-no') +
        li('✗ hiding a real cost — trust drops', 'cm3-no') +
        li('✓ “That’s fair. Tell me more…”', 'cm3-yes'), { w: 370, cls: 'card red hidden' }) +
      moral('cm3-h-moral', 'Understand the objection before you answer it'),
    steps: [
      { line: hoAt('# Handling', 'An objection is'), say: 'Alex proposes a new ticket tool. Ben objects at once. An objection means he is <b>engaged</b> — it is not an attack.', run: function (a) {
        hoLoop(a, -1); mood(a, 'cm3-h-alex cm3-h-cara', null); mood(a, 'cm3-h-ben', 'sad');
        hoSay(a, 'cm3-h-ba', '“I propose we move the team to <b>TrackFlow</b> next quarter.”', 'blue');
        hoSay(a, 'cm3-h-bb', '“It’s too expensive.”', 'amber');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba cm3-h-bb');
      }, wait: 3800 },
      { line: hoAt('✗ Arguing', '✗ “Yes, but'), say: 'The reflex is to <b>argue back</b>. It feels strong, but it makes the other person defend harder.', run: function (a) {
        hoLoop(a, -1); mood(a, 'cm3-h-alex', null); mood(a, 'cm3-h-ben', 'sad'); mood(a, 'cm3-h-cara', 'sad');
        hoSay(a, 'cm3-h-ba', '“No — it’s actually cheap. Yes, it costs more, <b>but</b> you’re missing the point.”', 'red');
        hoSay(a, 'cm3-h-bb', '“Then I’m against it.”', 'amber');
        a.text('cm3-h-tag', 'push → push back'); tone(a, 'cm3-h-tag', 'red');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba cm3-h-bb cm3-h-tag');
      }, wait: 3800 },
      { line: hoAt('1. Acknowledge', '“That’s a fair'), say: '① <b>Acknowledge</b>: show you heard it. This is not agreeing — it lowers the temperature.', run: function (a) {
        hoLoop(a, 0); mood(a, 'cm3-h-alex cm3-h-cara', null); mood(a, 'cm3-h-ben', null);
        hoSay(a, 'cm3-h-ba', '“That’s a fair concern — budgets are tight this quarter.”', 'blue');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba');
      }, wait: 3600 },
      { line: hoAt('2. Explore', '“What worries'), say: '② <b>Explore</b>: ask before you answer. The first objection is often not the real one.', run: function (a) {
        hoLoop(a, 1); mood(a, 'cm3-h-alex cm3-h-cara cm3-h-ben', null);
        hoSay(a, 'cm3-h-ba', '“What worries you most — the licence price, or the switch-over?”', 'blue');
        hoSay(a, 'cm3-h-bb', '“Honestly? Our last migration took three weeks and we lost ticket history.”', 'amber');
        a.text('cm3-h-tag', 'the real concern surfaced'); tone(a, 'cm3-h-tag', 'purple');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba cm3-h-bb cm3-h-tag');
      }, wait: 4200 },
      { line: hoAt('3. Respond', '- evidence'), say: '③ <b>Respond</b> to the real concern: be honest about the cost (+$' + HO_DIFF + ' a month) and make the switch-over safe.', run: function (a) {
        hoLoop(a, 2); mood(a, 'cm3-h-alex cm3-h-cara cm3-h-ben', null);
        paint(a, HO_ALL, HO_PPL + ' cm3-h-resp');
      }, wait: 4400 },
      { line: hoAt('4. Check'), say: '④ <b>Check</b>: ask if it answers the concern. If not, go round the loop again.', run: function (a) {
        hoLoop(a, 3); mood(a, 'cm3-h-alex cm3-h-ben', 'hap'); mood(a, 'cm3-h-cara', null);
        hoSay(a, 'cm3-h-ba', '“Does that address your concern?”', 'blue');
        hoSay(a, 'cm3-h-bb', '“Mostly. If the pilot import works, I’m in.”', 'amber');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba cm3-h-bb');
      }, wait: 3800 },
      { line: hoAt('# Three kinds', '- Misunderstanding', '- Hidden'), say: 'Objections come in three kinds. Clarify a <b>misunderstanding</b>; keep exploring a <b>hidden concern</b>.', run: function (a) {
        hoLoop(a, 'all'); mood(a, 'cm3-h-alex cm3-h-cara cm3-h-ben', null);
        paint(a, HO_ALL, HO_PPL + ' ' + ids('cm3-h-t', HO_TYPES.length).join(' '));
      }, wait: 4400 },
      { line: hoAt('- Real drawback', '✗ Pretending'), say: 'A <b>real drawback</b> deserves honesty: admit it, then show the trade-off and how you will limit it.', run: function (a) {
        hoLoop(a, 2); mood(a, 'cm3-h-alex', null); mood(a, 'cm3-h-cara', 'hap'); mood(a, 'cm3-h-ben', null);
        hoSay(a, 'cm3-h-bc', '“We’ll be slower while everyone learns it.”', 'green');
        hoSay(a, 'cm3-h-ba', '“True — expect a slower first week. A one-hour training and a cheat sheet will help.”', 'blue');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba cm3-h-bc');
      }, wait: 4200 },
      { line: hoAt('# Avoid', '✗ Arguing', '✗ “Yes, but', '✗ Pretending'), say: 'Avoid arguing, “yes, but…”, and hiding costs. Listen first — then answer the real concern.', run: function (a) {
        hoLoop(a, 'all'); mood(a, 'cm3-h-alex cm3-h-cara cm3-h-ben', 'hap');
        hoSay(a, 'cm3-h-ba', '“Thanks — those questions made the plan better.”', 'blue');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba cm3-h-avoid cm3-h-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'difficult-conversations': {
      facts: [
        ['Three conversations', 'from Stone, Patton & Heen’s book “Difficult Conversations”: what happened, feelings, identity'],
        ['Different data', 'people notice and remember different things, so each story feels true to its owner'],
        ['Intent vs impact', 'we judge others by their impact and ourselves by our intent — separate the two'],
        ['Contribution', 'asks what each person did that added to the problem; it makes change possible without blame'],
        ['Third story', 'how a neutral observer would describe the gap between the two views — a calm way to begin']
      ],
      pitfalls: [
        'Opening with your conclusion about their character (“you don’t care”).',
        'Hiding your feelings so well that the real issue never comes up.',
        'Arguing about who is right before you understand their story.',
        'Holding the talk in public, or by chat, when it needs a calm private space.',
        'Ending without clear next steps — the same problem returns.'
      ],
      uses: [
        'Raising a repeated missed deadline with a teammate.',
        'Telling a client a project will be late.',
        'Talking with a peer whose behaviour in meetings bothers you.'
      ],
      interview: [
        { q: 'How do you start a difficult conversation with a colleague?', a: 'Prepare by thinking through the three conversations, then open with a neutral “third story”, invite their view, listen and acknowledge, share my own view and feelings, and agree next steps together.' },
        { q: 'What is the difference between blame and contribution?', a: 'Blame asks who is at fault and looks backwards; contribution asks what each of us did that led here, so each person can change something going forward.' }
      ]
    },

    'influence-without-authority': {
      facts: [
        ['Power–interest grid', 'a common stakeholder map (often linked to Mendelow): manage closely, keep satisfied, keep informed, monitor'],
        ['Currencies', 'Cohen & Bradford’s idea: people trade in things they value — help, information, recognition, visibility, time'],
        ['Reciprocity', 'one of Cialdini’s principles: people tend to return help they received; give first and genuinely'],
        ['Sponsor', 'a senior supporter who can open doors and lend credibility to your idea'],
        ['Small asks', 'a time-boxed trial is easier to accept than a permanent change, and produces evidence']
      ],
      pitfalls: [
        'Pitching to everyone in the same way, in your own language instead of theirs.',
        'Treating reciprocity as a hidden deal or a debt to collect — it should be honest help.',
        'Ignoring a high-power, low-interest person who can quietly block you.',
        'Asking for a big commitment before anyone has seen it work.'
      ],
      uses: [
        'Getting another team to adopt a shared tool or process.',
        'Starting a cross-team initiative as an individual contributor.',
        'Winning budget or time for an improvement you cannot approve yourself.'
      ],
      interview: [
        { q: 'How have you influenced people you had no authority over?', a: 'I mapped who mattered by power and interest, learned what each cared about, helped them first in ways they valued, built allies and a sponsor, and then asked for a small trial.' },
        { q: 'What are “currencies” in influence?', a: 'Things people value that you can offer — help, information, credit, visibility, time saved. You influence best when you pay in their currency, not yours.' }
      ]
    },

    'handling-objections': {
      facts: [
        ['Acknowledge', 'shows you heard the concern; it is not the same as agreeing'],
        ['Explore', 'open questions (“what worries you most?”) often reveal a different, deeper concern'],
        ['Respond', 'match the response to the type: facts for misunderstandings, honesty and trade-offs for real drawbacks'],
        ['Check', 'confirms the concern is answered; if not, go round the loop again'],
        ['“Yes, and…”', 'keeps the acknowledgement; “yes, but…” often cancels it in the listener’s ear']
      ],
      pitfalls: [
        'Answering the first objection instantly instead of finding the real one.',
        'Winning the argument but losing the person.',
        'Denying a real cost — people usually know, and trust drops.',
        'Treating every objection as resistance instead of useful information.'
      ],
      uses: [
        'Presenting a proposal to finance or leadership.',
        'Answering a client’s pushback on price or timeline.',
        'Getting a team to adopt a new process or tool.'
      ],
      interview: [
        { q: 'How do you handle pushback on a proposal?', a: 'I acknowledge the concern, ask questions to understand what really worries them, respond with evidence, options or a small trial, and check that it answers the concern.' },
        { q: 'Someone says “It’s too expensive.” What do you do first?', a: 'Acknowledge it and explore: ask what worries them most about the cost. The real issue may be risk, timing or a past bad experience, not the price itself.' }
      ]
    }
  });
})();
