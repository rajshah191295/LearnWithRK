/* User Research track: Foundations lessons (level 'core'): why research, choosing a method, asking good questions.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); steps find their note line by its
 * full text with `at` (it throws if a line is missing, so notes and steps cannot drift apart).
 * Every step calls view(a, k), which paints the whole picture for step k, so a deep link or a jump lands on
 * the same picture as playback. Every class and id starts with uxr1- (CSS: core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var vis = function (a, ids, on) { if (on) a.show(ids); else a.hide(ids); };
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'uxr1-off'); else a.rm(ids, 'uxr1-off'); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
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
  /* steps: [line, say, wait?]; every step runs view(a, k) */
  var steps = function (list, view) {
    return list.map(function (s, k) { return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { view(a, k); } }; });
  };
  var S = [];

  /* ======================= 1. Why User Research? ======================= */
  var wrCode = [
    '# Why User Research?',
    'Teams guess what users need',
    'Research swaps guesses for evidence',
    '',
    '# Assumptions hide in every plan',
    '- Who the user is',
    '- What problem they have',
    '- How they solve it today',
    '',
    '# Test the risky ones first',
    '- 5 short interviews',
    '- Each assumption: holds, fails or unclear',
    '',
    '# Cheap to change early',
    '- A sketch costs hours to fix',
    '- Shipped code costs weeks',
    '',
    '# Research is not',
    '- Asking users to design for you',
    '- A one-time phase before launch'
  ];
  var wrAt = finder(wrCode, 'why-research');
  /* votes = how many of the 5 parents confirmed each assumption; 4+ holds, 1 or less fails, else unclear */
  var WR_PPL = 5;
  var WR = [
    { t: 'Parents cook for 4 or more', v: 5 },
    { t: 'They plan meals a week ahead', v: 1 },
    { t: 'Price matters more than time', v: 1 },
    { t: 'They order on a phone', v: 4 },
    { t: 'Kids choose the menu', v: 3 }
  ];
  var verdict = function (v) { return v >= 4 ? 'v1' : v <= 1 ? 'v2' : 'v3'; };
  var WR_N = { v1: 0, v2: 0, v3: 0 };
  WR.forEach(function (r) { WR_N[verdict(r.v)]++; });
  var WR_COST = [4, 16, 120]; /* this team's estimate: hours to fix one wrong guess at each stage */
  if (WR_N.v1 !== 2 || WR_N.v2 !== 2 || WR_N.v3 !== 1 || WR_COST[2] / WR_COST[0] !== 30) throw new Error('why-research: data drifted');
  var WR_LBL = { v1: 'holds', v2: 'fails', v3: 'unclear' };
  var WR_TONE = { v1: 'green', v2: 'red', v3: 'gray' };
  var WR_STAGE = ['sketch', 'prototype', 'after launch'];
  var wrRows = WR.map(function (r, k) {
    return '<div class="uxr1-arow" id="uxr1-wr-r' + k + '"><span>A' + (k + 1) + ' · ' + r.t + '</span><b class="uxr1-st amber" id="uxr1-wr-s' + k + '">guess</b></div>';
  }).join('');
  var wrPpl = '';
  for (var p = 0; p < WR_PPL; p++) wrPpl += '<i class="uxr1-av" id="uxr1-wr-p' + p + '">P' + (p + 1) + '</i>';
  var wrBars = WR_COST.map(function (h, k) {
    return '<div class="uxr1-brow"><span>' + WR_STAGE[k] + '</span><div class="uxr1-track"><i class="uxr1-fill ' + ['green', 'amber', 'red'][k] + '" id="uxr1-wr-b' + k + '"></i></div><b>' + h + ' h</b></div>';
  }).join('');
  var WR_ALL = 'uxr1-wr-plan uxr1-wr-ppl uxr1-wr-q uxr1-wr-new uxr1-wr-cost uxr1-wr-not uxr1-wr-moral';
  S.push({
    level: 'core', id: 'why-research', title: 'Why User Research?', pillar: 'Basics', file: 'why-research.md',
    tag: 'Every plan rests on <b>guesses about users</b>; research tests the risky ones before you build.',
    code: wrCode.join('\n'),
    html:
      I('uxr1-wr-plan', 20, 36, '<div class="hd">Kumo Kitchen · Family Plan</div><div class="uxr1-claim" id="uxr1-wr-claim">“Families will love a weekly plan.”</div>' + wrRows, { w: 410, cls: 'card blue hidden' }) +
      I('uxr1-wr-ppl', 450, 36, '<div class="hd">5 interviews · 30 min each</div><div class="uxr1-avs">' + wrPpl + '</div><div class="uxr1-cap" id="uxr1-wr-tally">2 hold · 2 fail · 1 unclear</div>', { w: 330, cls: 'card purple hidden' }) +
      I('uxr1-wr-q', 450, 156, '<b>P3:</b> “We decide at 5 pm, every day. A week ahead? Never.”', { w: 330, cls: 'uxr1-bub amber hidden' }) +
      I('uxr1-wr-cost', 450, 232, '<div class="hd">hours to fix one wrong guess</div>' + wrBars, { w: 330, cls: 'card gray hidden' }) +
      I('uxr1-wr-new', 20, 282, '<div class="hd">New plan</div>Dinner for tonight, chosen in 15 minutes', { w: 410, cls: 'card green hidden' }) +
      I('uxr1-wr-not', 20, 358, '<span class="chip red">✗ users design it for you</span> <span class="chip red">✗ one phase, then done</span>', { w: 760, cls: 'uxr1-chips hidden' }) +
      moral('uxr1-wr-moral', 'Test your riskiest guesses with real users before you build'),
    steps: steps([
      [wrAt('# Why User Research?', 'Teams guess what users need'), 'The Kumo Kitchen team is sure families want a <b>weekly Family Plan</b>. Nobody has asked a family yet.', 3200],
      [wrAt('# Assumptions hide in every plan', '- Who the user is', '- What problem they have', '- How they solve it today'), 'Every plan rests on <b>assumptions</b>: who the user is, what problem they have, how they cope today. Here are five.'],
      [wrAt('# Test the risky ones first', '- 5 short interviews'), 'Instead of debating, the team runs <b>five short interviews</b> with parents who cook for a family.'],
      [wrAt('- Each assumption: holds, fails or unclear'), 'Each assumption gets a verdict: <b>2 hold, 2 fail, 1 unclear</b>. Two of the five guesses were wrong.', 3800],
      [wrAt('Research swaps guesses for evidence'), 'The biggest miss: families do not plan a week ahead. P3 says <b>“We decide at 5 pm, every day.”</b>'],
      [wrAt('Research swaps guesses for evidence'), 'So the team changes the idea <b>before building it</b>: dinner for tonight, chosen in 15 minutes.'],
      [wrAt('# Cheap to change early', '- A sketch costs hours to fix', '- Shipped code costs weeks'), 'In this team’s estimates, fixing a wrong guess costs <b>4 hours</b> on a sketch and <b>120 hours</b> after launch: 30 times more.', 3800],
      [wrAt('# Research is not', '- Asking users to design for you', '- A one-time phase before launch'), 'Research is not asking users to design the product, and not a <b>one-time phase</b>. Keep checking as you build.'],
      [wrAt('Research swaps guesses for evidence'), 'Test your riskiest <b>guesses</b> with real users before you build.']
    ], function (a, k) {
      var on = ['uxr1-wr-plan'];
      if (k >= 2) on.push('uxr1-wr-ppl');
      if (k === 4 || k === 5) on.push('uxr1-wr-q');
      if (k >= 5) on.push('uxr1-wr-new');
      if (k >= 6) on.push('uxr1-wr-cost');
      if (k >= 7) on.push('uxr1-wr-not');
      if (k >= 8) on.push('uxr1-wr-moral');
      a.hide(WR_ALL); a.show(on.join(' '));
      WR.forEach(function (r, i) {
        var id = 'uxr1-wr-s' + i, v = verdict(r.v);
        off(a, 'uxr1-wr-r' + i, k < 1);
        if (k >= 3) { a.text(id, WR_LBL[v] + ' · ' + r.v + '/' + WR_PPL); tone(a, id, WR_TONE[v]); }
        else { a.text(id, 'guess'); tone(a, id, 'amber'); }
        a.rm('uxr1-wr-r' + i, 'uxr1-hit');
        if (k === 4 && i === 1) a.add('uxr1-wr-r' + i, 'uxr1-hit');
      });
      off(a, 'uxr1-wr-claim', k >= 5);
      off(a, 'uxr1-wr-tally', k < 3);
      for (var i = 0; i < WR_PPL; i++) { a.rm('uxr1-wr-p' + i, 'uxr1-done'); if (k >= 3) a.add('uxr1-wr-p' + i, 'uxr1-done'); }
      WR_COST.forEach(function (h, i) { a.css('uxr1-wr-b' + i, 'width', k >= 6 ? Math.round(h / WR_COST[2] * 100) + '%' : '0%'); });
      if (k === 1) a.flash('uxr1-wr-plan');
      if (k === 2) for (var j = 0; j < WR_PPL; j++) a.send('uxr1-wr-p' + j, 'uxr1-wr-plan', '✎');
      if (k === 5) a.flash('uxr1-wr-new');
    })
  });

  /* ======================= 2. Choosing a Method ======================= */
  var mmCode = [
    '# Choosing a Method',
    'Start from the question, not the tool',
    '',
    '# Two axes',
    '- Say vs do: what people tell you, what they actually do',
    '- Why vs how many: qualitative vs quantitative',
    '',
    '# Four corners',
    '- Interviews: say + why',
    '- Surveys: say + how many',
    '- Usability tests: do + why',
    '- Analytics and A/B tests: do + how many',
    '',
    '# Match the question',
    '- “Why do people quit sign-up?” → watch and ask',
    '- “How many use dark mode?” → count it',
    '',
    '# The say–do gap',
    '- People predict their own behaviour badly',
    '- Trust what they did over what they say they will do'
  ];
  var mmAt = finder(mmCode, 'methods-map');
  var MM_SAID = 70, MM_DID = 22; /* % of 500 trial users who said they would cook weekly vs did in month one */
  var MM_N = 500;
  if (Math.round(MM_N * MM_SAID / 100) !== 350 || Math.round(MM_N * MM_DID / 100) !== 110) throw new Error('methods-map: data drifted');
  var MM_ALL = 'uxr1-mm-start uxr1-mm-ax uxr1-mm-ay uxr1-mm-ydo uxr1-mm-ysay uxr1-mm-xwhy uxr1-mm-xnum uxr1-mm-ut uxr1-mm-an uxr1-mm-iv uxr1-mm-sv uxr1-mm-q0 uxr1-mm-q1 uxr1-mm-gap uxr1-mm-moral';
  S.push({
    level: 'core', id: 'methods-map', title: 'Choosing a Method', pillar: 'Methods', file: 'methods-map.md',
    tag: 'Pick the method from the question: <b>say or do</b>, and <b>why or how many</b>.',
    code: mmCode.join('\n'),
    html:
      svg(wire('uxr1-mm-ay', 'M 245 44 L 245 362', { cls: 'hidden' }) + wire('uxr1-mm-ax', 'M 36 203 L 454 203', { cls: 'hidden' })) +
      I('uxr1-mm-ydo', 252, 34, 'DO: what they do', { w: 190, cls: 'uxr1-axl hidden' }) +
      I('uxr1-mm-ysay', 252, 352, 'SAY: what they tell you', { w: 200, cls: 'uxr1-axl hidden' }) +
      I('uxr1-mm-xwhy', 40, 208, 'WHY · qualitative', { w: 190, cls: 'uxr1-axl hidden' }) +
      I('uxr1-mm-xnum', 258, 208, 'HOW MANY · quantitative', { w: 196, cls: 'uxr1-axl uxr1-r hidden' }) +
      I('uxr1-mm-ut', 52, 70, '<b>Usability tests</b><small>watch them try tasks</small>', { w: 180, cls: 'uxr1-meth blue hidden' }) +
      I('uxr1-mm-an', 262, 70, '<b>Analytics · A/B tests</b><small>count real behaviour</small>', { w: 180, cls: 'uxr1-meth purple hidden' }) +
      I('uxr1-mm-iv', 52, 240, '<b>Interviews</b><small>hear their stories</small>', { w: 180, cls: 'uxr1-meth green hidden' }) +
      I('uxr1-mm-sv', 262, 240, '<b>Surveys</b><small>ask many people</small>', { w: 180, cls: 'uxr1-meth amber hidden' }) +
      I('uxr1-mm-start', 490, 36, '<div class="hd">start here</div>What do we need to <b>know</b> to make the next decision?', { w: 290, cls: 'card gray hidden' }) +
      I('uxr1-mm-q0', 510, 150, '“Why do people quit sign-up?”', { w: 180, cls: 'uxr1-qcard blue hidden' }) +
      I('uxr1-mm-q1', 510, 214, '“How many use dark mode?”', { w: 180, cls: 'uxr1-qcard purple hidden' }) +
      I('uxr1-mm-gap', 490, 236, '<div class="hd">500 trial users</div>' +
        '<div class="uxr1-brow"><span>said “weekly”</span><div class="uxr1-track"><i class="uxr1-fill amber" id="uxr1-mm-g0"></i></div><b>' + MM_SAID + '%</b></div>' +
        '<div class="uxr1-brow"><span>did weekly</span><div class="uxr1-track"><i class="uxr1-fill red" id="uxr1-mm-g1"></i></div><b>' + MM_DID + '%</b></div>' +
        '<div class="uxr1-cap">the say–do gap</div>', { w: 290, cls: 'card red hidden' }) +
      moral('uxr1-mm-moral', 'Start from the question, then pick the corner that answers it'),
    steps: steps([
      [mmAt('# Choosing a Method', 'Start from the question, not the tool'), 'Before picking a method, write the <b>question</b> you need answered to make the next decision.', 3200],
      [mmAt('# Two axes', '- Say vs do: what people tell you, what they actually do'), 'First axis: do you need what people <b>say</b> (opinions, plans) or what they <b>do</b> (real behaviour)?'],
      [mmAt('- Why vs how many: qualitative vs quantitative'), 'Second axis: do you need to know <b>why</b> (qualitative, few people) or <b>how many</b> (quantitative, many people)?'],
      [mmAt('# Four corners', '- Interviews: say + why', '- Surveys: say + how many'), 'The <b>say</b> corners: interviews explain why; surveys count opinions across many people.'],
      [mmAt('- Usability tests: do + why', '- Analytics and A/B tests: do + how many'), 'The <b>do</b> corners: usability tests show why people struggle; analytics and A/B tests count what they really do.'],
      [mmAt('# Match the question', '- “Why do people quit sign-up?” → watch and ask'), '“Why do people quit sign-up?” is a <b>why + do</b> question: watch a few people try it.', 3600],
      [mmAt('- “How many use dark mode?” → count it'), '“How many use dark mode?” is a <b>how many + do</b> question: count it in analytics. No interviews needed.', 3600],
      [mmAt('# The say–do gap', '- People predict their own behaviour badly', '- Trust what they did over what they say they will do'), 'In a trial, <b>70%</b> said they would cook weekly, but only <b>22%</b> did. When you can, measure behaviour.', 3800],
      [mmAt('Start from the question, not the tool'), 'Start from the <b>question</b>, then pick the corner that answers it.']
    ], function (a, k) {
      var on = ['uxr1-mm-start'];
      if (k >= 1) on.push('uxr1-mm-ay', 'uxr1-mm-ydo', 'uxr1-mm-ysay');
      if (k >= 2) on.push('uxr1-mm-ax', 'uxr1-mm-xwhy', 'uxr1-mm-xnum');
      if (k >= 3) on.push('uxr1-mm-iv', 'uxr1-mm-sv');
      if (k >= 4) on.push('uxr1-mm-ut', 'uxr1-mm-an');
      if (k >= 5) on.push('uxr1-mm-q0');
      if (k >= 6) on.push('uxr1-mm-q1');
      if (k >= 7) on.push('uxr1-mm-gap');
      if (k >= 8) on.push('uxr1-mm-moral');
      a.hide(MM_ALL); a.show(on.join(' '));
      vis(a, 'uxr1-mm-ay', k >= 1); vis(a, 'uxr1-mm-ax', k >= 2);
      a.rm('uxr1-mm-ax uxr1-mm-ay', 'drawn');
      if (k >= 1) a.draw('uxr1-mm-ay'); if (k >= 2) a.draw('uxr1-mm-ax');
      if (k >= 5) a.move('uxr1-mm-q0', 52, 132); else a.move('uxr1-mm-q0', 510, 150);
      if (k >= 6) a.move('uxr1-mm-q1', 262, 132); else a.move('uxr1-mm-q1', 510, 214);
      a.rm('uxr1-mm-ut uxr1-mm-an', 'glow');
      if (k === 5) a.add('uxr1-mm-ut', 'glow');
      if (k === 6) a.add('uxr1-mm-an', 'glow');
      a.css('uxr1-mm-g0', 'width', k >= 7 ? MM_SAID + '%' : '0%');
      a.css('uxr1-mm-g1', 'width', k >= 7 ? MM_DID + '%' : '0%');
    })
  });

  /* ======================= 3. Asking Good Questions ======================= */
  var gqCode = [
    '# Asking Good Questions',
    'The question shapes the answer',
    '',
    '# Leading questions',
    '- “Don’t you love the new design?” pushes a yes',
    '- Neutral: “What do you think of this page?”',
    '',
    '# Guesses about the future',
    '- “Would you pay for this?” gets a polite yes',
    '- Ask about the past: “Tell me about the last time…”',
    '',
    '# Yes/no questions',
    '- They end the story',
    '- Open: “Walk me through…”, “What happened next?”',
    '',
    '# Dig deeper',
    '- “Why was that?” “Can you show me?”',
    '- Silence: wait three seconds',
    '',
    '# Checklist',
    '- Neutral · about the past · open · one thing at a time'
  ];
  var gqAt = finder(gqCode, 'good-questions');
  /* each row: weak question + answer, better question + answer; depth 1-5 = how much usable detail */
  var GQ = [
    { bad: 'Don’t you love the new design?', badA: 'Yes, it’s nice!', badD: 1, good: 'What do you think of this page?', goodA: 'Honestly, I can’t find the menu. Is it under the logo?', goodD: 4 },
    { bad: 'Would you pay ¥500 a month for this?', badA: 'Probably, yes.', badD: 1, good: 'Tell me about the last time you paid for a recipe app.', goodA: 'I never have. I watch free cooking videos on my phone.', goodD: 4 },
    { bad: 'Do you cook on weekdays?', badA: 'Yes.', badD: 1, good: 'Walk me through last Wednesday’s dinner.', goodA: 'I got home at 7, opened the fridge, and made rice with whatever was left.', goodD: 5 }
  ];
  if (GQ.length !== 3 || GQ.some(function (r) { return !(r.goodD > r.badD); })) throw new Error('good-questions: data drifted');
  var GQ_ALL = 'uxr1-gq-q0 uxr1-gq-q1 uxr1-gq-q2 uxr1-gq-a0 uxr1-gq-a1 uxr1-gq-a2 uxr1-gq-dig uxr1-gq-chk uxr1-gq-moral';
  var gqHtml = GQ.map(function (r, k) {
    var y = 30 + k * 96;
    return I('uxr1-gq-q' + k, 20, y, '<div class="hd" id="uxr1-gq-h' + k + '">weak</div><div class="uxr1-qt" id="uxr1-gq-t' + k + '"></div>', { w: 360, cls: 'card red hidden' }) +
      I('uxr1-gq-a' + k, 410, y, '<div class="uxr1-qt" id="uxr1-gq-r' + k + '"></div><div class="uxr1-depth"><span>detail</span><div class="uxr1-track"><i class="uxr1-fill" id="uxr1-gq-d' + k + '"></i></div></div>', { w: 370, cls: 'uxr1-bub gray hidden' });
  }).join('');
  S.push({
    level: 'core', id: 'good-questions', title: 'Asking Good Questions', pillar: 'Interviewing', file: 'good-questions.md',
    tag: 'Neutral, open questions about <b>what really happened</b> get honest, detailed answers.',
    code: gqCode.join('\n'),
    html: gqHtml +
      I('uxr1-gq-dig', 20, 322, '<span class="chip blue">“Why was that?”</span> <span class="chip blue">“Can you show me?”</span> <span class="chip blue">… wait 3 seconds</span>', { w: 760, cls: 'uxr1-chips hidden' }) +
      I('uxr1-gq-chk', 20, 358, '<span class="chip green">✓ neutral</span> <span class="chip green">✓ about the past</span> <span class="chip green">✓ open</span> <span class="chip green">✓ one thing at a time</span>', { w: 760, cls: 'uxr1-chips hidden' }) +
      moral('uxr1-gq-moral', 'Ask what happened, not what they would do'),
    steps: steps([
      [gqAt('# Asking Good Questions', 'The question shapes the answer', '# Leading questions', '- “Don’t you love the new design?” pushes a yes'), 'The question shapes the answer. “Don’t you love it?” is a <b>leading</b> question: people are polite and say yes.', 3600],
      [gqAt('- Neutral: “What do you think of this page?”'), 'A <b>neutral</b> question lets them be honest, and now you learn the menu is hard to find.', 3600],
      [gqAt('# Guesses about the future', '- “Would you pay for this?” gets a polite yes'), '“Would you pay ¥500 a month?” asks for a <b>guess about the future</b>. People are bad at those, and kind.', 3600],
      [gqAt('- Ask about the past: “Tell me about the last time…”'), 'Ask about the <b>past</b> instead. The real story: she has never paid; free videos already do the job.', 3600],
      [gqAt('# Yes/no questions', '- They end the story'), 'A <b>yes/no</b> question gets one word, and the story ends there.'],
      [gqAt('- Open: “Walk me through…”, “What happened next?”'), 'An <b>open</b> question (“Walk me through…”) brings back a real evening, with times and details.', 3600],
      [gqAt('# Dig deeper', '- “Why was that?” “Can you show me?”', '- Silence: wait three seconds'), 'Then <b>dig deeper</b>: ask why, ask them to show you, and stay quiet for a few seconds. People fill the silence.', 3800],
      [gqAt('# Checklist', '- Neutral · about the past · open · one thing at a time'), 'Before each interview, check every question: <b>neutral, about the past, open, one thing</b> at a time.'],
      [gqAt('The question shapes the answer'), 'Ask what <b>happened</b>, not what they would do.']
    ], function (a, k) {
      var on = [];
      GQ.forEach(function (r, i) {
        var shown = k >= i * 2, better = k >= i * 2 + 1;
        if (shown) on.push('uxr1-gq-q' + i, 'uxr1-gq-a' + i);
        a.text('uxr1-gq-h' + i, better ? 'better' : 'weak');
        a.text('uxr1-gq-t' + i, '“' + (better ? r.good : r.bad) + '”');
        a.text('uxr1-gq-r' + i, '“' + (better ? r.goodA : r.badA) + '”');
        tone(a, 'uxr1-gq-q' + i, better ? 'green' : 'red');
        tone(a, 'uxr1-gq-a' + i, better ? 'green' : 'gray');
        a.css('uxr1-gq-d' + i, 'width', (better ? r.goodD : r.badD) * 20 + '%');
      });
      if (k >= 6) on.push('uxr1-gq-dig');
      if (k >= 7) on.push('uxr1-gq-chk');
      if (k >= 8) on.push('uxr1-gq-moral');
      a.hide(GQ_ALL); a.show(on.join(' '));
      if (k < 6 && k % 2 === 1) a.flash('uxr1-gq-a' + ((k - 1) / 2));
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-research': {
      facts: [
        ['User research', 'Learning about the people who use a product: their goals, problems and behaviour, to guide decisions'],
        ['Assumption', 'Something the team believes about users but has not checked'],
        ['Riskiest assumption', 'The belief that would sink the idea if wrong; test it first'],
        ['Generative vs evaluative', 'Generative research finds problems worth solving; evaluative research checks a design that exists'],
        ['Continuous discovery', 'Talking to users every week or two, not only in one big phase']
      ],
      pitfalls: [
        'Doing research only to prove a decision that is already made.',
        'Asking users what to build instead of learning what they need.',
        'Treating research as a phase that ends before development starts.',
        'Talking only to friendly customers or colleagues.'
      ],
      uses: [
        'Checking a new feature idea with five interviews before a sprint starts.',
        'Finding why a launched feature is not used.',
        'Settling a team debate with evidence instead of opinions.'
      ],
      interview: [
        { q: 'Why do user research if the team already knows the customer?', a: 'Teams know their own view. Research checks the riskiest assumptions with real people, which is cheapest before anything is built.' },
        { q: 'What is the difference between generative and evaluative research?', a: 'Generative research explores needs and problems; evaluative research tests whether a specific design works.' }
      ]
    },
    'methods-map': {
      facts: [
        ['Qualitative', 'Few people, rich detail; answers why and how'],
        ['Quantitative', 'Many people, numbers; answers how many and how much'],
        ['Attitudinal', 'What people say: opinions, beliefs, intentions'],
        ['Behavioural', 'What people do: clicks, choices, task success'],
        ['Say–do gap', 'The difference between what people say they do and what they actually do']
      ],
      pitfalls: [
        'Picking the method you know instead of the one the question needs.',
        'Using a survey to answer “why”: you only get the options you thought of.',
        'Treating stated intent (“I would buy it”) as a forecast.',
        'Running analytics without a question, then finding patterns by chance.'
      ],
      uses: [
        'Usability tests before a redesign ships.',
        'A survey to size how many customers share a problem found in interviews.',
        'Analytics to see where people drop out of a funnel.'
      ],
      interview: [
        { q: 'A stakeholder wants a survey to learn why customers churn. What do you suggest?', a: 'Start with interviews or exit conversations to learn the reasons, then use a survey to measure how common each reason is.' },
        { q: 'What is the say–do gap and how do you handle it?', a: 'People predict their own behaviour poorly. Prefer behavioural data or past behaviour, and treat intentions as weak signals.' }
      ]
    },
    'good-questions': {
      facts: [
        ['Leading question', 'A question that suggests the answer you want'],
        ['Open question', 'Cannot be answered with yes or no; starts with what, how, tell me, walk me through'],
        ['Past behaviour', 'What people actually did last time; more reliable than guesses about the future'],
        ['Probe', 'A follow-up such as “Why was that?” or “Can you show me?”'],
        ['Double-barrelled', 'Two questions in one; you cannot tell which part the answer is about']
      ],
      pitfalls: [
        'Pitching the idea and then asking if they like it.',
        'Filling every silence; people often add the most useful detail after a pause.',
        'Asking two things at once.',
        'Asking about prices in the abstract instead of what they pay today.'
      ],
      uses: [
        'Writing a discussion guide for customer interviews.',
        'Reviewing a colleague’s question list before fieldwork.',
        'Sales and support calls: the same skills work there.'
      ],
      interview: [
        { q: 'How would you rewrite “Would you use this feature?”', a: 'Ask about the last time they had the problem: “Tell me about the last time you needed to…” and what they did then.' },
        { q: 'Why are yes/no questions risky in interviews?', a: 'They end the story and let the interviewer’s framing decide the answer; open questions let the participant lead.' }
      ]
    }
  });
})();
