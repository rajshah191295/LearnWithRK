/* Decision Making & Critical Thinking track — Foundations lessons (level 'core'):
 * cognitive biases, first-principles thinking, checking arguments.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes'). Each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing, so notes and
 * steps cannot drift apart). People are simple schematic SVG figures (managers wear a tie).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: core.css (dm1-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="dm1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="dm1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="dm1-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="dm1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="dm1-eye" cx="27" cy="18.5" r="1.8"/><circle class="dm1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="dm1-mo dm1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="dm1-mo dm1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="dm1-mo dm1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'dm1-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'dm1-hap dm1-sad'); if (m) a.add(id, 'dm1-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'dm1-bub dm1-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* a horizontal bar row: label | track | value (value text set by the step) */
  var bar = function (id, label, cls) {
    return '<div class="dm1-bar ' + cls + '" id="' + id + '"><span>' + label + '</span><div class="dm1-bt"><i class="dm1-bf" id="' + id + '-f"></i></div><b id="' + id + '-v">–</b></div>';
  };
  var fill = function (a, id, pct, val) { a.css(id + '-f', 'width', pct + '%'); a.text(id + '-v', val); };

  var S = [];

  /* ======================= 1. Cognitive Biases ======================= */
  var cbCode = [
    '# Two ways of thinking (Kahneman)',
    'System 1: fast, automatic, intuitive',
    'System 2: slow, effortful, deliberate',
    '(System 1 runs most of the day, and is usually right)',
    'A bias = a mental shortcut that misfires in a predictable way',
    '',
    '# Anchoring',
    '- The first number you see pulls your estimate',
    '- Fix: make your own estimate before you look',
    '',
    '# Confirmation bias',
    '- We notice evidence that agrees with us',
    '- Fix: ask “what would prove me wrong?”',
    '',
    '# Availability',
    '- Vivid, recent events feel more likely',
    '- Fix: check the base rate (how often it really happens)',
    '',
    '# When to slow down',
    '- Big, costly or hard-to-undo choices',
    '- Name the bias out loud',
    '- Use a checklist or a second opinion',
    '(knowing about biases is not enough; build in checks)'
  ];
  var cbAt = finder(cbCode, 'cognitive-biases');

  /* anchoring: same task, two teams see a different first number (illustrative data, days) */
  var ANCHOR = { lowSeen: 10, highSeen: 60, lowEst: 18, highEst: 41, actual: 28, scale: 60 };
  var ANCHOR_GAP = ANCHOR.highEst - ANCHOR.lowEst;
  if (ANCHOR_GAP !== 23 || !(ANCHOR.lowEst < ANCHOR.actual && ANCHOR.actual < ANCHOR.highEst) ||
      ANCHOR.lowSeen > ANCHOR.lowEst || ANCHOR.highSeen < ANCHOR.highEst) throw new Error('cognitive-biases: anchor data');
  var apct = function (v) { return Math.round(v / ANCHOR.scale * 100); };

  /* confirmation: evidence about a vendor; [kind, text] (for = agrees with the hunch) */
  var EVID = [['for', 'Great demo'], ['for', 'Friendly sales team'], ['for', '5★ reviews on their own site'],
    ['against', 'Missed 2 deadlines'], ['against', 'Price 20% higher'], ['against', 'Failed a security check']];
  var nFor = EVID.filter(function (e) { return e[0] === 'for'; }).length, nAg = EVID.length - nFor;
  if (nFor !== 3 || nAg !== 3) throw new Error('cognitive-biases: evidence data');

  /* availability: how likely is the next release to break the site? */
  var AV = { feels: 30, outages: 1, releases: 200, scale: 40 };
  var AV_RATE = AV.outages / AV.releases * 100;
  if (AV_RATE !== 0.5 || AV.feels / AV_RATE !== 60) throw new Error('cognitive-biases: base-rate data');
  var avpct = function (v) { return Math.max(1.5, v / AV.scale * 100); };

  var cbThink = function (a, tag, html) { talk(a, 'dm1-cb-th', '<i class="dm1-btag">' + tag + '</i>' + html); a.show('dm1-cb-d1 dm1-cb-d2'); };
  var cbRow = function (a, k) { a.rm('dm1-cb-r' + k, 'dm1-wait'); a.add('dm1-cb-r' + k, 'dm1-on'); a.flash('dm1-cb-r' + k); };
  var cbFix = function (a, k) { a.rm('dm1-cb-f' + k, 'dm1-off'); a.rm('dm1-cb-r' + k, 'dm1-on'); };
  var ROWS = [
    ['Anchoring', 'the first number pulls you', '✓ estimate before you look', 'blue'],
    ['Confirmation', 'we see what agrees with us', '✓ ask what would prove me wrong', 'purple'],
    ['Availability', 'vivid = feels common', '✓ check the base rate', 'amber']
  ];
  S.push({
    level: 'core', id: 'cognitive-biases', title: 'Cognitive Biases', pillar: 'Thinking', file: 'cognitive-biases.md',
    tag: 'Fast thinking is usually right but <b>predictably wrong</b> in places: anchoring, confirmation and availability, and a fix for each.',
    code: cbCode.join('\n'),
    html:
      /* System 1 / System 2 */
      I('dm1-cb-s1', 20, 50, '<b>System 1 · fast</b><small>automatic · intuitive</small><span>Effortless, always on.</span><i>e.g. 2 + 2, reading a face</i>',
        { w: 215, cls: 'card dm1-sys amber hidden' }) +
      I('dm1-cb-s2', 245, 50, '<b>System 2 · slow</b><small>deliberate · effortful</small><span>Careful, but tires quickly.</span><i>e.g. 17 × 24, comparing loans</i>',
        { w: 215, cls: 'card dm1-sys blue hidden' }) +
      I('dm1-cb-tg', 20, 182, 'usually right · sometimes predictably wrong', { cls: 'dm1-tag amber hidden' }) +
      /* anchoring */
      I('dm1-cb-an', 20, 46, '<div class="hd">Same task, different first number</div>' +
        bar('dm1-cb-a0', 'Team A · first saw “' + ANCHOR.lowSeen + ' days”', 'blue') +
        bar('dm1-cb-a1', 'Team B · first saw “' + ANCHOR.highSeen + ' days”', 'amber') +
        bar('dm1-cb-a2', 'Actual time taken', 'green') +
        '<div class="dm1-note" id="dm1-cb-an-n">average estimates · illustrative numbers</div>',
        { w: 440, cls: 'card blue hidden' }) +
      /* confirmation */
      EVID.map(function (e, k) {
        return I('dm1-cb-e' + k, 20 + (k % 3) * 150, 46 + Math.floor(k / 3) * 60,
          '<i id="dm1-cb-e' + k + '-k">' + (e[0] === 'for' ? 'agrees' : 'not checked') + '</i><span id="dm1-cb-e' + k + '-t">' + (e[0] === 'for' ? e[1] : '?') + '</span>',
          { w: 140, h: 50, cls: 'dm1-ev ' + (e[0] === 'for' ? 'green' : 'gray dm1-face') + ' hidden' });
      }).join('') +
      I('dm1-cb-tally', 20, 170, '', { cls: 'dm1-tag green hidden' }) +
      /* availability */
      I('dm1-cb-av', 20, 46, '<div class="hd">Will the next release break the site?</div>' +
        bar('dm1-cb-v0', 'Feels like (after last week)', 'red') +
        bar('dm1-cb-v1', 'Data: ' + AV.outages + ' in ' + AV.releases + ' releases', 'green') +
        '<div class="dm1-note" id="dm1-cb-av-n">&nbsp;</div>',
        { w: 440, cls: 'card amber hidden' }) +
      /* when to slow down */
      I('dm1-cb-ck', 20, 46, '<div class="hd">Switch on System 2 when…</div>' +
        '<div class="dm1-ck blue"><i>1</i>the choice is big, costly or hard to undo</div>' +
        '<div class="dm1-ck purple"><i>2</i>you can name the bias out loud</div>' +
        '<div class="dm1-ck green"><i>3</i>a checklist or a second opinion is cheap</div>',
        { w: 440, cls: 'card blue hidden' }) +
      /* Asha + her thoughts */
      fig('dm1-cb-asha', 210, 296, 'Asha', 'team lead · ShopCo', 'purple hidden') +
      I('dm1-cb-th', 40, 222, '', { w: 380, cls: 'dm1-bub dm1-th purple hidden' }) +
      I('dm1-cb-d1', 252, 274, '', { w: 11, h: 11, cls: 'dm1-dot purple hidden' }) +
      I('dm1-cb-d2', 246, 288, '', { w: 7, h: 7, cls: 'dm1-dot purple hidden' }) +
      /* tracker */
      I('dm1-cb-trk', 490, 46, '<div class="hd">bias tracker</div>' + ROWS.map(function (r, k) {
        return '<div class="dm1-tr ' + r[3] + ' dm1-wait" id="dm1-cb-r' + k + '"><b>' + r[0] + '</b><small>' + r[1] + '</small>' +
          '<em class="dm1-off" id="dm1-cb-f' + k + '">' + r[2] + '</em></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      moral('dm1-cb-moral', 'Trust fast thinking for small things; slow down and check when it matters'),
    steps: [
      { line: cbAt('# Two ways', 'System 1: fast', 'System 2: slow'), say: 'Psychologist Daniel <b>Kahneman</b> describes two modes: <b>System 1</b> is fast and automatic, <b>System 2</b> is slow and deliberate.', run: function (a) {
        a.show('dm1-cb-asha dm1-cb-s1'); a.later(500, function () { a.show('dm1-cb-s2'); });
      }, wait: 3400 },
      { line: cbAt('(System 1 runs', 'A bias = '), say: 'System 1 does most of the work and is usually right. A <b>bias</b> is when its shortcut misfires in a <b>predictable</b> way.', run: function (a) {
        a.add('dm1-cb-s1', 'glow'); a.show('dm1-cb-tg dm1-cb-trk'); a.flash('dm1-cb-tg');
      }, wait: 3400 },
      { line: cbAt('# Anchoring', '- The first number'), say: 'Two teams estimate the <b>same</b> task. One first hears “10 days”, the other “60 days”. Their estimates end up 23 days apart.', run: function (a) {
        a.hide('dm1-cb-s1 dm1-cb-s2 dm1-cb-tg'); a.rm('dm1-cb-s1', 'glow');
        a.show('dm1-cb-an'); cbRow(a, 0);
        fill(a, 'dm1-cb-a0', apct(ANCHOR.lowEst), ANCHOR.lowEst + ' d');
        a.later(500, function () { fill(a, 'dm1-cb-a1', apct(ANCHOR.highEst), ANCHOR.highEst + ' d'); });
        a.later(900, function () { a.set('dm1-cb-an-n', 'same task · estimates <b>' + ANCHOR_GAP + ' days</b> apart'); });
        cbThink(a, 'Asha thinks', 'Someone said ' + ANCHOR.lowSeen + ' days… so maybe 15?');
      }, wait: 3800 },
      { line: cbAt('- Fix: make your own estimate'), say: 'The task really took <b>' + ANCHOR.actual + ' days</b>. Fix: write down <b>your own</b> estimate (from past work) before you hear anyone’s number.', run: function (a) {
        fill(a, 'dm1-cb-a2', apct(ANCHOR.actual), ANCHOR.actual + ' d'); a.flash('dm1-cb-a2');
        cbFix(a, 0);
        cbThink(a, 'Asha, before looking', 'Similar jobs took 25–30 days. That’s my estimate.');
      }, wait: 3600 },
      { line: cbAt('# Confirmation', '- We notice evidence'), say: 'Asha likes VendorCo. She reads every point that <b>agrees</b> with her, and never turns over the rest.', run: function (a) {
        a.hide('dm1-cb-an'); cbRow(a, 1);
        a.show('dm1-cb-e0 dm1-cb-e1 dm1-cb-e2');
        a.later(500, function () { a.show('dm1-cb-e3 dm1-cb-e4 dm1-cb-e5'); });
        a.show('dm1-cb-tally'); a.text('dm1-cb-tally', 'she checked: ' + nFor + ' for · 0 against'); tone(a, 'dm1-cb-tally', 'green');
        cbThink(a, 'Asha thinks', 'VendorCo is clearly the best choice.'); mood(a, 'dm1-cb-asha', 'hap');
      }, wait: 3600 },
      { line: cbAt('- Fix: ask “what would'), say: 'Fix: ask “<b>what would prove me wrong?</b>” and look for it on purpose. The other side appears.', run: function (a) {
        EVID.forEach(function (e, k) {
          if (e[0] !== 'against') return;
          a.later(300 * (k - nFor), function () {
            a.rm('dm1-cb-e' + k, 'dm1-face'); tone(a, 'dm1-cb-e' + k, 'red');
            a.text('dm1-cb-e' + k + '-k', 'disagrees'); a.text('dm1-cb-e' + k + '-t', e[1]); a.flash('dm1-cb-e' + k);
          });
        });
        a.text('dm1-cb-tally', 'she checked: ' + nFor + ' for · ' + nAg + ' against'); tone(a, 'dm1-cb-tally', 'amber');
        cbFix(a, 1); mood(a, 'dm1-cb-asha', null);
        cbThink(a, 'Asha asks', 'What would prove me wrong?');
      }, wait: 3800 },
      { line: cbAt('# Availability', '- Vivid, recent'), say: 'Last week a release broke the site. It is <b>vivid</b>, so another outage now feels like a 30% risk.', run: function (a) {
        a.hide('dm1-cb-e0 dm1-cb-e1 dm1-cb-e2 dm1-cb-e3 dm1-cb-e4 dm1-cb-e5 dm1-cb-tally');
        a.show('dm1-cb-av'); cbRow(a, 2);
        fill(a, 'dm1-cb-v0', avpct(AV.feels), '≈' + AV.feels + '%');
        cbThink(a, 'Asha feels', 'Last week was awful. It will happen again!'); mood(a, 'dm1-cb-asha', 'sad');
      }, wait: 3600 },
      { line: cbAt('- Fix: check the base rate'), say: 'Fix: check the <b>base rate</b>. The log shows ' + AV.outages + ' outage in ' + AV.releases + ' releases: <b>' + AV_RATE + '%</b>, 60 times smaller than it felt.', run: function (a) {
        fill(a, 'dm1-cb-v1', avpct(AV_RATE), AV_RATE + '%'); a.flash('dm1-cb-v1');
        a.set('dm1-cb-av-n', AV.outages + ' ÷ ' + AV.releases + ' = <b>' + AV_RATE + '%</b> · feeling was ' + (AV.feels / AV_RATE) + '× too high');
        cbFix(a, 2); mood(a, 'dm1-cb-asha', null);
        cbThink(a, 'Asha checks', 'Base rate ' + AV_RATE + '%. Ship it, with a rollback plan.');
      }, wait: 3800 },
      { line: cbAt('# When to slow down', '- Big, costly', '- Name the bias', '- Use a checklist', '(knowing about'), say: 'You can’t switch biases off. For <b>big</b> or hard-to-undo choices, slow down and build in <b>checks</b>.', run: function (a) {
        a.hide('dm1-cb-av'); a.show('dm1-cb-ck'); a.flash('dm1-cb-ck');
        mood(a, 'dm1-cb-asha', 'hap');
        cbThink(a, 'Asha decides', 'Big choice? Then System 2, and a second opinion.');
        a.show('dm1-cb-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. First-Principles Thinking ======================= */
  var fpCode = [
    '# Two ways to reason',
    '- By analogy: copy what is usually done',
    '- First principles: break a problem down to basic truths',
    '  then rebuild a solution from those truths',
    '',
    '# Step 1: State the goal, not a solution',
    '✗ “We need a bigger office”',
    '✓ “The team can work and meet well”',
    '',
    '# Step 2: List the assumptions',
    '- Everyone comes in every day?',
    '- Each person needs their own desk?',
    '- We have too few desks?',
    '',
    '# Step 3: Ask “why?” until you reach facts',
    '- Check data, not opinions',
    '- Keep only what is true',
    '',
    '# Step 4: Rebuild from the facts',
    '- List options that meet the goal',
    '- Compare cost and effect',
    '',
    '# When to use it',
    '- Big, stuck or expensive problems',
    '- Not every small choice: it takes time'
  ];
  var fpAt = finder(fpCode, 'first-principles');

  /* desk use: people in the office each weekday (badge log), team size and desks */
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  var INOFF = [20, 30, 22, 16, 7];
  var TEAM = 40, DESKS = 32, ROOM = 12, CH = 84;
  var inSum = INOFF.reduce(function (s, v) { return s + v; }, 0);
  var AVG = inSum / INOFF.length, PEAK = Math.max.apply(null, INOFF), PEAK_DAY = INOFF.indexOf(PEAK);
  if (inSum !== 95 || AVG !== 19 || PEAK !== 30 || PEAK_DAY !== 1 || PEAK > DESKS || PEAK <= ROOM) throw new Error('first-principles: desk data');
  var vh = function (v) { return Math.round(v / TEAM * CH); };
  /* options, yen per year */
  var BIG_OFFICE = 6000000, HALL_DAY = 20000, WEEKS = 50, HALL = HALL_DAY * WEEKS;
  if (HALL !== 1000000 || BIG_OFFICE / HALL !== 6) throw new Error('first-principles: cost data');
  var comma = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (v) { return '¥' + (v / 1000000).toFixed(1) + 'M'; };

  var ASSUME = ['Everyone comes in every day?', 'Each person needs their own desk?', 'We have too few desks?'];
  var FACTS = ['On average ' + AVG + ' of ' + TEAM + ' people are in', 'Busiest day: ' + PEAK + ' people, ' + DESKS + ' desks', 'Tuesday meeting: ' + PEAK + ' people, room for ' + ROOM];
  var fpAss = function (a, k) { a.text('dm1-fp-a' + k + '-i', '✗'); a.add('dm1-fp-a' + k, 'dm1-x'); tone(a, 'dm1-fp-a' + k, 'red'); };
  S.push({
    level: 'core', id: 'first-principles', title: 'First-Principles Thinking', pillar: 'Thinking', file: 'first-principles.md',
    tag: 'Instead of copying what is “usually done”, break the problem down to <b>facts</b> and rebuild a solution from them.',
    code: fpCode.join('\n'),
    html:
      /* pipeline */
      I('dm1-fp-p0', 20, 60, '<b>Problem</b><small>as people say it</small>', { w: 124, cls: 'dm1-step amber hidden' }) +
      I('dm1-fp-p1', 178, 60, '<b>Basic truths</b><small>facts you can check</small>', { w: 124, cls: 'dm1-step blue hidden' }) +
      I('dm1-fp-p2', 336, 60, '<b>New solution</b><small>rebuilt from facts</small>', { w: 124, cls: 'dm1-step green hidden' }) +
      svg(wire('dm1-fp-w0', 'M146 84 L174 84') + wire('dm1-fp-w1', 'M304 84 L332 84')) +
      I('dm1-fp-an', 20, 160, '✗ by analogy: “others moved, so we should”', { cls: 'dm1-tag red hidden' }) +
      /* desk-use chart */
      I('dm1-fp-ch', 20, 46, '<div class="hd">People in the office (team of ' + TEAM + ')</div>' +
        '<div class="dm1-vc">' +
        '<span class="dm1-vy" style="bottom:' + (CH - 6) + 'px">' + TEAM + '</span><span class="dm1-vy" style="bottom:-5px">0</span>' +
        '<div class="dm1-vl hidden" id="dm1-fp-dl" style="bottom:' + vh(DESKS) + 'px"><span>' + DESKS + ' desks</span></div>' +
        INOFF.map(function (v, k) { return '<div class="dm1-vb blue" id="dm1-fp-b' + k + '" style="left:' + (14 + k * 72) + 'px"><b>' + v + '</b></div>'; }).join('') +
        '</div><div class="dm1-vx">' + DAYS.map(function (d, k) { return '<i style="left:' + (14 + k * 72) + 'px">' + d + '</i>'; }).join('') + '</div>',
        { w: 440, cls: 'card blue hidden' }) +
      /* options */
      I('dm1-fp-op', 20, 46, '<div class="hd">Options that meet the goal (per year)</div>' +
        '<div class="dm1-ck red" id="dm1-fp-o0"><i>A</i>Bigger office · +' + yen(BIG_OFFICE) + '</div>' +
        '<div class="dm1-ck green" id="dm1-fp-o1"><i>B</i>Hire a hall on Tuesdays · ' + yen(HALL) + '</div>' +
        '<div class="dm1-ck green" id="dm1-fp-o2"><i>C</i>Shared desks, as now · ¥0</div>' +
        '<div class="dm1-note" id="dm1-fp-op-n">&nbsp;</div>',
        { w: 440, cls: 'card green hidden' }) +
      /* people */
      fig('dm1-fp-ken', 60, 296, 'Ken', 'office manager', 'amber dm1-mgr hidden') +
      fig('dm1-fp-you', 390, 296, 'You', 'team lead', 'blue hidden') +
      bub('dm1-fp-bk', 38, 230, 200, 'bl', 'amber') +
      bub('dm1-fp-by', 248, 230, 210, 'br', 'blue') +
      /* worksheet */
      I('dm1-fp-ws', 490, 46, '<div class="hd">worksheet</div>' +
        '<div class="dm1-sub">1 · goal</div>' +
        '<div class="dm1-ws gray" id="dm1-fp-g"><i id="dm1-fp-g-i">?</i><span id="dm1-fp-g-t">…</span></div>' +
        '<div class="dm1-sub">2 · assumptions</div>' +
        ASSUME.map(function (s, k) { return '<div class="dm1-ws amber hidden" id="dm1-fp-a' + k + '"><i id="dm1-fp-a' + k + '-i">?</i><span>' + s + '</span></div>'; }).join('') +
        '<div class="dm1-sub">3 · facts</div>' +
        FACTS.map(function (s, k) { return '<div class="dm1-ws blue hidden" id="dm1-fp-f' + k + '"><i>•</i><span>' + s + '</span></div>'; }).join('') +
        '<div class="dm1-sub">4 · rebuild</div>' +
        '<div class="dm1-ws green hidden" id="dm1-fp-r"><i>✓</i><span>Keep the office; hall on Tuesdays</span></div>',
        { w: 290, cls: 'card gray hidden' }) +
      moral('dm1-fp-moral', 'Question the assumptions, then build from what is true'),
    steps: [
      { line: fpAt('# Two ways to reason', '- By analogy'), say: 'Ken says the office is full: “Growing companies move. We need a <b>bigger office</b>.” That is reasoning <b>by analogy</b>.', run: function (a) {
        a.show('dm1-fp-ken dm1-fp-you');
        talk(a, 'dm1-fp-bk', 'Growing firms move. We need a bigger office!');
        a.later(600, function () { a.show('dm1-fp-an'); });
      }, wait: 3600 },
      { line: fpAt('- First principles:', '  then rebuild'), say: '<b>First principles</b> means breaking the problem down to basic truths, then rebuilding a solution from them.', run: function (a) {
        a.show('dm1-fp-p0'); a.later(300, function () { a.draw('dm1-fp-w0'); a.show('dm1-fp-p1'); });
        a.later(700, function () { a.draw('dm1-fp-w1'); a.show('dm1-fp-p2'); });
        a.show('dm1-fp-ws');
      }, wait: 3400 },
      { line: fpAt('# Step 1', '✗ “We need', '✓ “The team'), say: 'Step 1: state the <b>goal</b>, not a solution. “Bigger office” is a solution; the goal is a team that can <b>work and meet well</b>.', run: function (a) {
        a.hide('dm1-fp-an dm1-fp-bk'); a.add('dm1-fp-p0', 'glow');
        talk(a, 'dm1-fp-by', 'What do we actually need the office to do?');
        a.text('dm1-fp-g-i', '✓'); a.set('dm1-fp-g-t', 'The team can work and meet well'); tone(a, 'dm1-fp-g', 'green');
      }, wait: 3600 },
      { line: fpAt('# Step 2', '- Everyone comes', '- Each person', '- We have too few'), say: 'Step 2: list the <b>assumptions</b> hiding inside “we need a bigger office”.', run: function (a) {
        a.hide('dm1-fp-bk dm1-fp-by');
        ASSUME.forEach(function (s, k) { a.later(300 * k, function () { a.show('dm1-fp-a' + k); a.flash('dm1-fp-a' + k); }); });
      }, wait: 3200 },
      { line: fpAt('# Step 3', '- Check data'), say: 'Step 3: ask “why?” and check <b>data</b>, not opinions. The badge log shows who is really in each day.', run: function (a) {
        a.rm('dm1-fp-p0', 'glow'); a.add('dm1-fp-p1', 'glow');
        a.hide('dm1-fp-p0 dm1-fp-p1 dm1-fp-p2 dm1-fp-w0 dm1-fp-w1'); a.rm('dm1-fp-w0 dm1-fp-w1', 'drawn');
        a.show('dm1-fp-ch');
        INOFF.forEach(function (v, k) { a.later(150 * k, function () { a.css('dm1-fp-b' + k, 'height', vh(v) + 'px'); }); });
        a.later(900, function () { a.show('dm1-fp-dl'); });
      }, wait: 3600 },
      { line: fpAt('- Keep only what is true', '- Everyone comes', '- Each person', '- We have too few'), say: 'On average only <b>' + AVG + ' of ' + TEAM + '</b> come in. Even the busiest day (' + PEAK + ') fits ' + DESKS + ' desks. All three assumptions fail.', run: function (a) {
        a.add('dm1-fp-b' + PEAK_DAY, 'dm1-pk'); tone(a, 'dm1-fp-b' + PEAK_DAY, 'amber');
        a.show('dm1-fp-f0 dm1-fp-f1');
        ASSUME.forEach(function (s, k) { a.later(250 * k, function () { fpAss(a, k); }); });
      }, wait: 3800 },
      { line: fpAt('# Step 3', '✓ “The team'), say: 'So what feels “full”? Keep asking why: on <b>Tuesday</b> the whole team meets, and the biggest room seats only ' + ROOM + '.', run: function (a) {
        talk(a, 'dm1-fp-by', 'When exactly does it feel full?');
        a.later(600, function () { talk(a, 'dm1-fp-bk', 'Tuesdays! ' + PEAK + ' of us, and the big room fits ' + ROOM + '.'); });
        a.show('dm1-fp-f2'); a.flash('dm1-fp-f2'); a.flash('dm1-fp-b' + PEAK_DAY);
      }, wait: 3800 },
      { line: fpAt('# Step 4', '- List options', '- Compare cost'), say: 'Step 4: <b>rebuild</b>. List options that meet the goal and compare cost. A hall on Tuesdays costs a sixth of a bigger office.', run: function (a) {
        a.hide('dm1-fp-ch dm1-fp-bk dm1-fp-by');
        a.show('dm1-fp-op');
        a.later(500, function () { a.set('dm1-fp-op-n', 'B: ¥' + comma(HALL_DAY) + ' × ' + WEEKS + ' weeks = <b>' + yen(HALL) + '</b> · A costs ' + (BIG_OFFICE / HALL) + '× more'); });
        a.show('dm1-fp-r'); a.flash('dm1-fp-r'); mood(a, 'dm1-fp-ken', 'hap'); mood(a, 'dm1-fp-you', 'hap');
      }, wait: 4000 },
      { line: fpAt('# When to use', '- Big, stuck', '- Not every small'), say: 'Use it for <b>big, stuck or expensive</b> problems. It takes time, so don’t rebuild every small choice from scratch.', run: function (a) {
        talk(a, 'dm1-fp-bk', 'Let’s try the hall for a month, then check.');
        a.show('dm1-fp-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Checking Arguments ======================= */
  var caCode = [
    '# The parts of an argument',
    'Claim: what you are asked to believe',
    'Evidence: the facts offered for it',
    'Reasoning: why the evidence supports the claim',
    '',
    '# Check the evidence',
    '- Is it relevant, and is it enough?',
    '- Compare with a baseline',
    '- Correlation is not causation',
    '',
    '# Common fallacies',
    '- Ad hominem: attacking the person',
    '- Straw man: attacking a weaker version',
    '- False dilemma: only two options offered',
    '- Appeal to popularity: “everyone does it”',
    '- Hasty generalisation: one story → a rule',
    '',
    '# Argue fairly',
    '- Steelman: restate the best version first',
    '- Attack ideas, not people',
    '- Ask: what evidence would change my mind?'
  ];
  var caAt = finder(caCode, 'checking-arguments');

  /* sales growth this quarter (%): the branch that switched tools vs the branches that did not */
  var GROW = { switched: 12, others: 10, scale: 15 };
  var LIFT = GROW.switched - GROW.others;
  if (LIFT !== 2 || GROW.others <= 0) throw new Error('checking-arguments: growth data');
  /* the fair test: a trial with a clear success bar */
  var TRIAL = { weeks: 4, teams: 2, target: 20 };
  if (TRIAL.weeks * TRIAL.teams !== 8) throw new Error('checking-arguments: trial data');

  var FALL = [['Ad hominem', 'attacks the person'], ['Straw man', 'attacks a weaker version'], ['False dilemma', 'only two options'],
    ['Popularity', '“everyone does it”'], ['Hasty generalisation', 'one story → a rule']];
  var caSpot = function (a, k) { a.show('dm1-ca-l' + k); a.flash('dm1-ca-l' + k); };
  var stamp = function (a, txt) { a.text('dm1-ca-st', txt); a.show('dm1-ca-st'); };
  var quiet = function (a) { a.hide('dm1-ca-bm dm1-ca-bl dm1-ca-br'); };
  S.push({
    level: 'core', id: 'checking-arguments', title: 'Checking Arguments', pillar: 'Critical thinking', file: 'checking-arguments.md',
    tag: 'Split an argument into <b>claim, evidence and reasoning</b>, test the evidence, and spot the common fallacies.',
    code: caCode.join('\n'),
    html:
      /* evidence chart */
      I('dm1-ca-ev', 20, 46, '<div class="hd">Sales growth this quarter</div>' +
        bar('dm1-ca-g0', 'Branch B (switched tool)', 'purple') +
        bar('dm1-ca-g1', 'Other branches (no switch)', 'gray') +
        '<div class="dm1-note" id="dm1-ca-ev-n">&nbsp;</div>',
        { w: 440, cls: 'card purple hidden' }) +
      /* steelman + fair test */
      I('dm1-ca-sm', 20, 46, '<div class="hd">Steelman, then test</div>' +
        '<div class="dm1-ck green"><i>1</i>Best version: “Replies could be faster.”</div>' +
        '<div class="dm1-ck blue hidden" id="dm1-ca-t1"><i>2</i>Trial: ' + TRIAL.teams + ' teams × ' + TRIAL.weeks + ' weeks, measure reply time</div>' +
        '<div class="dm1-ck blue hidden" id="dm1-ca-t2"><i>3</i>Roll out if replies are ' + TRIAL.target + '% faster</div>',
        { w: 440, cls: 'card green hidden' }) +
      I('dm1-ca-st', 60, 190, '', { cls: 'dm1-stamp red hidden' }) +
      /* people */
      fig('dm1-ca-mia', 40, 296, 'Mia', 'proposes ChatHub', 'purple hidden') +
      fig('dm1-ca-leo', 200, 296, 'Leo', 'supports Mia', 'amber hidden') +
      fig('dm1-ca-ravi', 360, 296, 'Ravi', 'has doubts', 'green hidden') +
      bub('dm1-ca-bm', 18, 236, 300, 'bl', 'purple') +
      bub('dm1-ca-bl', 176, 236, 284, 'bl', 'amber') +
      bub('dm1-ca-br', 150, 236, 310, 'br', 'green') +
      /* argument check */
      I('dm1-ca-ck', 490, 46, '<div class="hd">argument check</div>' +
        '<div class="dm1-fd gray" id="dm1-ca-c"><small>claim</small><span id="dm1-ca-c-t">–</span></div>' +
        '<div class="dm1-fd gray" id="dm1-ca-e"><small>evidence</small><span id="dm1-ca-e-t">–</span></div>' +
        '<div class="dm1-fd gray" id="dm1-ca-r"><small>reasoning</small><span id="dm1-ca-r-t">–</span></div>' +
        '<div class="dm1-sub">fallacies spotted</div>' +
        FALL.map(function (f, k) { return '<div class="dm1-fl red hidden" id="dm1-ca-l' + k + '"><b>' + f[0] + '</b><small>' + f[1] + '</small></div>'; }).join(''),
        { w: 290, cls: 'card gray hidden' }) +
      moral('dm1-ca-moral', 'Test the claim, the evidence and the reasoning, then argue with the best version'),
    steps: [
      { line: caAt('# The parts', 'Claim:'), say: 'Mia makes a <b>claim</b>: every team should move to ChatHub. A claim is what you are asked to believe.', run: function (a) {
        a.show('dm1-ca-mia dm1-ca-leo dm1-ca-ravi dm1-ca-ck');
        talk(a, 'dm1-ca-bm', 'We should move every team to ChatHub.');
        a.set('dm1-ca-c-t', 'Every team should move to ChatHub'); tone(a, 'dm1-ca-c', 'purple');
      }, wait: 3400 },
      { line: caAt('Evidence:', 'Reasoning:'), say: 'Her <b>evidence</b>: Branch B switched and sales rose ' + GROW.switched + '%. The <b>reasoning</b> links them: the tool caused the rise.', run: function (a) {
        talk(a, 'dm1-ca-bm', 'Branch B switched, and their sales rose ' + GROW.switched + '%!');
        a.set('dm1-ca-e-t', 'Branch B: sales +' + GROW.switched + '% after switching'); tone(a, 'dm1-ca-e', 'purple');
        a.later(500, function () { a.set('dm1-ca-r-t', 'So the tool caused the rise?'); tone(a, 'dm1-ca-r', 'amber'); });
      }, wait: 3600 },
      { line: caAt('# Check the evidence', '- Is it relevant', '- Compare with a baseline', '- Correlation is not'), say: 'Compare with a <b>baseline</b>: branches that did not switch grew ' + GROW.others + '%. The gap is ' + LIFT + ' points, and it may not be caused by the tool at all.', run: function (a) {
        quiet(a); a.show('dm1-ca-ev');
        fill(a, 'dm1-ca-g0', GROW.switched / GROW.scale * 100, '+' + GROW.switched + '%');
        a.later(500, function () { fill(a, 'dm1-ca-g1', GROW.others / GROW.scale * 100, '+' + GROW.others + '%'); });
        a.later(900, function () { a.set('dm1-ca-ev-n', 'difference: <b>' + LIFT + ' points</b> · a busy season lifted everyone'); });
        a.set('dm1-ca-r-t', 'Weak: correlation, not causation'); tone(a, 'dm1-ca-r', 'red');
      }, wait: 4000 },
      { line: caAt('- Ad hominem'), say: 'Ravi doubts the numbers. Leo replies by attacking <b>Ravi</b>, not his point: an <b>ad hominem</b>.', run: function (a) {
        talk(a, 'dm1-ca-br', 'I’m not sure the tool caused that rise.');
        a.later(700, function () { talk(a, 'dm1-ca-bl', 'Ravi always hates new tools. Ignore him.'); a.hide('dm1-ca-br'); mood(a, 'dm1-ca-ravi', 'sad'); });
        a.later(1100, function () { stamp(a, 'AD HOMINEM'); caSpot(a, 0); });
      }, wait: 3600 },
      { line: caAt('- Straw man', '- False dilemma'), say: 'Then Leo twists Ravi’s doubt into a weaker position (<b>straw man</b>) and offers only two options (<b>false dilemma</b>).', run: function (a) {
        quiet(a); talk(a, 'dm1-ca-bl', 'So you want us stuck on email forever?');
        stamp(a, 'STRAW MAN + FALSE DILEMMA'); caSpot(a, 1); a.later(300, function () { caSpot(a, 2); });
      }, wait: 3600 },
      { line: caAt('- Appeal to popularity'), say: 'Mia adds “every big company uses it”. Popular does not mean right <b>for us</b>.', run: function (a) {
        quiet(a); talk(a, 'dm1-ca-bm', 'Every big company uses ChatHub now.');
        stamp(a, 'APPEAL TO POPULARITY'); caSpot(a, 3);
      }, wait: 3400 },
      { line: caAt('- Hasty generalisation'), say: 'Leo: “My friend’s team loves it.” One story is turned into a rule: a <b>hasty generalisation</b>.', run: function (a) {
        quiet(a); talk(a, 'dm1-ca-bl', 'My friend’s team loves it. So it works!');
        stamp(a, 'HASTY GENERALISATION'); caSpot(a, 4);
      }, wait: 3400 },
      { line: caAt('# Argue fairly', '- Steelman', '- Attack ideas'), say: 'Ravi argues fairly. He <b>steelmans</b> first: he restates Mia’s best point, then questions the idea, not the person.', run: function (a) {
        quiet(a); a.hide('dm1-ca-st dm1-ca-ev'); mood(a, 'dm1-ca-ravi', null);
        talk(a, 'dm1-ca-br', 'Your best point: replies could be faster. Let’s test that.');
        a.show('dm1-ca-sm'); mood(a, 'dm1-ca-mia', 'hap');
      }, wait: 3600 },
      { line: caAt('- Ask: what evidence'), say: 'Agree up front what evidence would <b>change your mind</b>: a ' + TRIAL.weeks + '-week trial, with a clear bar of ' + TRIAL.target + '% faster replies.', run: function (a) {
        a.show('dm1-ca-t1'); a.later(400, function () { a.show('dm1-ca-t2'); a.flash('dm1-ca-t2'); });
        talk(a, 'dm1-ca-bm', 'Deal. If replies aren’t ' + TRIAL.target + '% faster, we drop it.');
        a.hide('dm1-ca-br'); mood(a, 'dm1-ca-ravi', 'hap'); mood(a, 'dm1-ca-leo', 'hap');
        a.set('dm1-ca-r-t', 'To test: a ' + TRIAL.weeks + '-week trial decides'); tone(a, 'dm1-ca-r', 'green');
        a.show('dm1-ca-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cognitive-biases': {
      facts: [
        ['System 1 / System 2', 'Terms popularised by Daniel Kahneman in <i>Thinking, Fast and Slow</i> (2011), building on his work with Amos Tversky'],
        ['Heuristic', 'A mental shortcut. Usually useful; a bias is when it errs in a consistent, predictable direction'],
        ['Anchoring', 'Tversky & Kahneman (1974): estimates moved toward an obviously random starting number'],
        ['Availability', 'We judge how likely something is by how easily examples come to mind: vivid news, recent events'],
        ['Base rate', 'How often something happens in the whole group, before the details of this case']
      ],
      pitfalls: [
        'Thinking that knowing about a bias protects you from it: build checks into the process instead.',
        'Calling every disagreement “bias”: name the specific shortcut and the evidence.',
        'Slowing down for every small choice: System 2 is tiring; save it for choices that matter.',
        'Spotting biases in others but not in yourself (the “bias blind spot”).'
      ],
      uses: [
        'Estimates and planning: write your own number before seeing anyone else’s.',
        'Hiring and vendor choice: list what would count against your favourite before you decide.',
        'Risk reviews: compare a vivid recent event with the long-run base rate.',
        'Negotiations, where the first offer often anchors the whole discussion.'
      ],
      interview: [
        { q: 'Give an example of a cognitive bias at work and how you guard against it.', a: 'Anchoring in estimates: I ask the team to write private estimates first, then compare, so the first number spoken doesn’t pull everyone.' },
        { q: 'What is the difference between System 1 and System 2?', a: 'System 1 is fast, automatic and intuitive; System 2 is slow and effortful. Most of the time System 1 is fine; for big or unusual decisions we deliberately use System 2 and checks.' }
      ]
    },
    'first-principles': {
      facts: [
        ['Origin', 'Aristotle described a “first principle” as the first basis from which a thing is known'],
        ['Analogy vs first principles', 'Analogy copies a known solution (fast, often good enough); first principles rebuilds from facts (slower, can find better answers)'],
        ['Five whys', 'A related technique from Toyota’s production system: ask “why?” repeatedly to reach a root cause'],
        ['Goal vs solution', 'Rewrite “we need X” as “we need to achieve Y”; X becomes one option among several']
      ],
      pitfalls: [
        'Treating opinions or habits as facts: a “basic truth” must be checkable.',
        'Rebuilding everything from scratch, even small decisions: it takes time.',
        'Ignoring constraints that really are true (law, safety, budget).',
        'Stopping at the first “why”: the real pain (here, Tuesday meetings) is often a level deeper.'
      ],
      uses: [
        'Big spending decisions: offices, tools, hiring plans.',
        'Product design: what does the user actually need, not what competitors built.',
        'Cost reduction: price each part of a process from its basic inputs.',
        'Stuck projects where “the way we always do it” has stopped working.'
      ],
      interview: [
        { q: 'Explain first-principles thinking with an example.', a: 'State the goal, list assumptions, check them against data, then rebuild. E.g. “we need a bigger office” became “we need meeting space on Tuesdays” after looking at badge data, which was far cheaper.' },
        { q: 'When would you NOT use first-principles thinking?', a: 'For small, reversible or routine choices where a proven pattern works. Analogy is faster and usually fine there.' }
      ]
    },
    'checking-arguments': {
      facts: [
        ['Toulmin model', 'Stephen Toulmin (1958): claim, grounds (evidence) and warrant (the reasoning that links them), plus qualifiers and rebuttals'],
        ['Correlation vs causation', 'Two things moving together does not show one caused the other; a third factor (like season) may drive both'],
        ['Baseline / control', 'Compare against a similar group that did not get the change'],
        ['Steelman', 'The opposite of a straw man: restate the strongest version of the other view before you respond'],
        ['Fallacy', 'A common pattern of faulty reasoning; spotting one weakens the argument but does not prove the claim false']
      ],
      pitfalls: [
        'Shouting “fallacy!” to win: name the issue kindly and get back to the evidence.',
        'Rejecting a true claim because it was argued badly (the “fallacy fallacy”).',
        'Accepting numbers without a baseline: “+12%” compared with what?',
        'Holding the other side’s evidence to a higher standard than your own.'
      ],
      uses: [
        'Reviewing business cases and proposals before approving spend.',
        'Reading vendor claims, news and reports with numbers.',
        'Meetings that turn personal: steer back to ideas and evidence.',
        'Designing small trials with a success bar agreed in advance.'
      ],
      interview: [
        { q: 'A colleague says a new tool raised sales 12%. How do you check that?', a: 'Ask for a baseline: what did similar teams without the tool do in the same period? Look for other causes (season, campaigns), then propose a small, fair trial with a measure agreed up front.' },
        { q: 'What is a straw man, and how do you avoid it?', a: 'Attacking a weaker, distorted version of someone’s view. Avoid it by steelmanning: restate their best argument and check they agree before you respond.' }
      ]
    }
  });
})();
