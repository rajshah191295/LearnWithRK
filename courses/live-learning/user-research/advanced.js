/* User Research track: Advanced lessons (level 'adv'): synthesis, bias / ethics / privacy, mixing methods.
 * Stage is 800 x 450 px. NOTES panel; steps find their note line by full text with `at`.
 * Every step calls view(a, k), which paints the whole picture for step k (deep links match playback).
 * Every class and id starts with uxr3- (CSS: advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'uxr3-off'); else a.rm(ids, 'uxr3-off'); };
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
  var steps = function (list, view) {
    return list.map(function (s, k) { return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { view(a, k); } }; });
  };
  var S = [];

  /* ======================= 7. From Notes to Insights ======================= */
  var syCode = [
    '# From Notes to Insights',
    'Eight interviews give a wall of notes',
    '',
    '# Affinity mapping',
    '- One observation per sticky note',
    '- Group notes that belong together',
    '- Name each group with a short sentence',
    '',
    '# Count people, not notes',
    '- “6 of 8 people” beats “lots of notes”',
    '- One talkative person can fill a whole group',
    '',
    '# Insight = what + why + so what',
    '- What we saw',
    '- Why it happens',
    '- What it means for the product',
    '',
    '# Keep the evidence',
    '- Link every insight to its notes and quotes'
  ];
  var syAt = finder(syCode, 'synthesis');
  var SY_PPL = 8;
  var SY = [
    { t: 'Decides dinner on the train home', p: 1, c: 0 },
    { t: 'Read the price page 3 times', p: 3, c: 1 },
    { t: 'Hates washing many pans', p: 2, c: 2 },
    { t: 'Checks the fridge at 6 pm', p: 2, c: 0 },
    { t: 'Compared us with the supermarket', p: 3, c: 1 },
    { t: 'No plan before Friday', p: 4, c: 0 },
    { t: 'Asked about hidden fees', p: 3, c: 1 },
    { t: 'Picks recipes in the store', p: 5, c: 0 },
    { t: 'Chooses one-pot meals', p: 5, c: 2 },
    { t: 'Wants a free trial first', p: 6, c: 1 },
    { t: 'Cooks what is on sale', p: 7, c: 0 },
    { t: 'Asks the kids at 5 pm', p: 8, c: 0 }
  ];
  var SY_CL = [
    { h: 'Dinner is decided late', notes: '6 notes', ppl: '6 of 8 people', nN: 6, nP: 6, tone: 'blue' },
    { h: 'Price feels unclear', notes: '4 notes', ppl: '2 of 8 people', nN: 4, nP: 2, tone: 'amber' },
    { h: 'Clean-up is a pain', notes: '2 notes', ppl: '2 of 8 people', nN: 2, nP: 2, tone: 'green' }
  ];
  SY_CL.forEach(function (c, ci) {
    var mine = SY.filter(function (n) { return n.c === ci; });
    var ppl = {}; mine.forEach(function (n) { ppl[n.p] = 1; });
    if (mine.length !== c.nN || Object.keys(ppl).length !== c.nP) throw new Error('synthesis: data drifted');
  });
  if (SY.length !== 12) throw new Error('synthesis: data drifted');
  /* scattered start positions and cluster positions */
  var syHome = SY.map(function (n, i) { var col = i % 4, row = Math.floor(i / 4); return [28 + col * 190 + (row % 2 ? 40 : 0) + (i * 37 % 23), 40 + row * 92 + (i * 53 % 29)]; });
  var syIdx = [0, 0, 0];
  var syGroup = SY.map(function (n) { var j = syIdx[n.c]++; return [20 + n.c * 262 + (j % 2) * 122, 76 + Math.floor(j / 2) * 60]; });
  var syHtml = SY.map(function (n, i) {
    return I('uxr3-sy-n' + i, syHome[i][0], syHome[i][1], '<span>' + n.t + '</span><b>P' + n.p + '</b>', { w: 116, cls: 'uxr3-note hidden' });
  }).join('') + SY_CL.map(function (c, ci) {
    return I('uxr3-sy-h' + ci, 20 + ci * 262, 30, c.h, { w: 240, cls: 'uxr3-gh ' + c.tone + ' hidden' }) +
      I('uxr3-sy-c' + ci, 20 + ci * 262, 262, '', { w: 240, cls: 'uxr3-cnt hidden' });
  }).join('');
  var SY_IDS = SY.map(function (n, i) { return 'uxr3-sy-n' + i; });
  var SY_ALL = SY_IDS.join(' ') + ' uxr3-sy-h0 uxr3-sy-h1 uxr3-sy-h2 uxr3-sy-c0 uxr3-sy-c1 uxr3-sy-c2 uxr3-sy-ins uxr3-sy-moral';
  S.push({
    level: 'adv', id: 'synthesis', title: 'From Notes to Insights', pillar: 'Synthesis', file: 'synthesis.md',
    tag: 'Group the notes, <b>count people, not notes</b>, and write insights that say what to do.',
    code: syCode.join('\n'),
    html: syHtml +
      I('uxr3-sy-ins', 20, 300, '<div class="uxr3-ins"><div><b>What</b>6 of 8 people choose dinner after 5 pm</div>' +
        '<div id="uxr3-sy-why"><b>Why</b>work ends late; plans change daily</div><div id="uxr3-sy-so"><b>So what</b>sell “tonight in 15 min”, not a weekly plan</div></div>' +
        '<div class="uxr3-cap" id="uxr3-sy-ev">evidence: 6 notes from 6 people · 3 quotes</div>', { w: 760, cls: 'card purple hidden' }) +
      moral('uxr3-sy-moral', 'Count people, keep the evidence, and say what it means'),
    steps: steps([
      [syAt('# From Notes to Insights', 'Eight interviews give a wall of notes'), 'Eight interviews leave a <b>wall of notes</b>. On their own, they say nothing yet.', 3200],
      [syAt('# Affinity mapping', '- One observation per sticky note'), 'Each note holds <b>one observation</b> and the participant who said it, so it can move freely.'],
      [syAt('- Group notes that belong together'), 'The team moves notes that belong together into <b>groups</b>. Nobody decides the groups in advance.', 3600],
      [syAt('- Name each group with a short sentence'), 'Each group gets a <b>name that is a sentence</b>, not a single word like “price”.'],
      [syAt('# Count people, not notes'), 'The price group looks big: <b>4 notes</b>. Is it the biggest problem?', 3200],
      [syAt('- “6 of 8 people” beats “lots of notes”', '- One talkative person can fill a whole group'), 'Count people: three of the four price notes come from <b>P3</b> alone. Only 2 of 8 people, while 6 of 8 decide dinner late.', 4200],
      [syAt('# Insight = what + why + so what', '- What we saw'), 'Now write the <b>insight</b>. Start with what you saw: 6 of 8 people choose dinner after 5 pm.', 3600],
      [syAt('- Why it happens', '- What it means for the product'), 'Add <b>why</b> it happens and <b>so what</b>: the product should help tonight, not plan the week.', 3800],
      [syAt('# Keep the evidence', '- Link every insight to its notes and quotes'), 'Link the insight to its <b>evidence</b>: the six notes and the quotes behind them. Anyone can check it.'],
      [syAt('Eight interviews give a wall of notes'), 'Count <b>people</b>, keep the evidence, and say what it means.']
    ], function (a, k) {
      var on = SY_IDS.slice();
      if (k >= 3) on.push('uxr3-sy-h0', 'uxr3-sy-h1', 'uxr3-sy-h2');
      if (k >= 4) on.push('uxr3-sy-c0', 'uxr3-sy-c1', 'uxr3-sy-c2');
      if (k >= 6) on.push('uxr3-sy-ins');
      if (k >= 9) on.push('uxr3-sy-moral');
      a.hide(SY_ALL); a.show(on.join(' '));
      SY.forEach(function (n, i) {
        var id = 'uxr3-sy-n' + i, pos = k >= 2 ? syGroup[i] : syHome[i];
        a.move(id, pos[0], pos[1]);
        tone(a, id, k >= 2 ? SY_CL[n.c].tone : 'amber');
        a.rm(id, 'glow uxr3-loud');
        if (k === 1 && i === 0) a.add(id, 'glow');
        if (k === 5 && n.p === 3) a.add(id, 'uxr3-loud');
        if (k === 8 && n.c === 0) a.add(id, 'glow');
      });
      SY_CL.forEach(function (c, ci) {
        a.text('uxr3-sy-c' + ci, k >= 5 ? c.notes + ' · <b>' + c.ppl + '</b>' : c.notes);
        a.rm('uxr3-sy-c' + ci, 'uxr3-big uxr3-win');
        if (k === 4 && ci === 1) a.add('uxr3-sy-c' + ci, 'uxr3-big');
        if (k >= 5 && ci === 0) a.add('uxr3-sy-c' + ci, 'uxr3-win');
      });
      off(a, 'uxr3-sy-why uxr3-sy-so', k < 7);
      off(a, 'uxr3-sy-ev', k < 8);
    })
  });

  /* ======================= 8. Bias, Ethics and Privacy ======================= */
  var beCode = [
    '# Bias, Ethics and Privacy',
    'A biased sample or careless data breaks trust',
    '',
    '# Sampling bias',
    '- Recruiting only fans or power users',
    '- Mix new, regular and lapsed users',
    '',
    '# Confirmation bias',
    '- Noticing only what supports the plan',
    '- A second person re-reads the notes',
    '- Write down what would prove you wrong',
    '',
    '# Consent',
    '- Say why, what is recorded and who sees it',
    '- They can stop at any time, no questions',
    '',
    '# Protect personal data',
    '- Collect only what you need',
    '- Use P1, P2… instead of names',
    '- Delete raw recordings on a set date',
    '- Japan: the APPI applies; check the official guidance'
  ];
  var beAt = finder(beCode, 'bias-ethics');
  var BE_BAD = { power: 8 }, BE_MIX = { fresh: 3, regular: 3, lapsed: 2 };
  var BE_FOR = 9, BE_AG1 = 1, BE_AG2 = 6, BE_DAYS = 90;
  if (BE_BAD.power !== BE_MIX.fresh + BE_MIX.regular + BE_MIX.lapsed || BE_AG2 <= BE_AG1 || BE_FOR + BE_AG2 !== 15) throw new Error('bias-ethics: data drifted');
  var beSq = '';
  for (var q = 0; q < 8; q++) beSq += '<i class="uxr3-sq" id="uxr3-be-q' + q + '"></i>';
  var BE_STAGE = ['1 · Recruit', '2 · Session', '3 · Notes', '4 · Storage'];
  var bePipe = BE_STAGE.map(function (t, i) { return I('uxr3-be-p' + i, 20 + i * 195, 26, t, { w: 175, cls: 'uxr3-stage hidden' }); }).join('') +
    svg([0, 1, 2].map(function (i) { return wire('uxr3-be-w' + i, 'M ' + (197 + i * 195) + ' 45 L ' + (213 + i * 195) + ' 45', { cls: 'hidden' }); }).join(''));
  var BE_ALL = 'uxr3-be-p0 uxr3-be-p1 uxr3-be-p2 uxr3-be-p3 uxr3-be-w0 uxr3-be-w1 uxr3-be-w2 uxr3-be-rec uxr3-be-con uxr3-be-tal uxr3-be-sto uxr3-be-appi uxr3-be-moral';
  S.push({
    level: 'adv', id: 'bias-ethics', title: 'Bias, Ethics and Privacy', pillar: 'Ethics', file: 'bias-ethics.md',
    tag: 'Fair samples, honest reading of the evidence, <b>real consent</b> and careful handling of personal data.',
    code: beCode.join('\n'),
    html: bePipe +
      I('uxr3-be-rec', 20, 82, '<div class="hd">who we recruited</div><div class="uxr3-sqs">' + beSq + '</div><div class="uxr3-lab" id="uxr3-be-rl"></div>', { w: 175, cls: 'card red hidden' }) +
      I('uxr3-be-con', 215, 82, '<div class="hd">consent</div><div class="uxr3-li">✓ why we do this</div><div class="uxr3-li">✓ what we record</div><div class="uxr3-li">✓ who sees it</div><div class="uxr3-li">✓ stop any time</div>', { w: 175, cls: 'card green hidden' }) +
      I('uxr3-be-tal', 410, 82, '<div class="hd">evidence noted</div>' +
        '<div class="uxr3-trow"><span>for the plan</span><b>' + BE_FOR + '</b></div><div class="uxr3-trow"><span>against</span><b id="uxr3-be-ag"></b></div><div class="uxr3-lab" id="uxr3-be-tl"></div>', { w: 175, cls: 'card amber hidden' }) +
      I('uxr3-be-sto', 605, 82, '<div class="hd">stored record</div><div class="uxr3-rec" id="uxr3-be-raw"><div>Aiko Tanaka</div><div>aiko@example.com</div><div>age 34 · Setagaya</div></div>' +
        '<div class="uxr3-rec uxr3-safe" id="uxr3-be-anon"><div>P4</div><div>parent, 30s</div><div>raw video: delete after ' + BE_DAYS + ' days</div></div>', { w: 175, cls: 'card red hidden' }) +
      I('uxr3-be-appi', 20, 330, '<span class="chip purple">Japan: Act on the Protection of Personal Information (APPI)</span> <span class="chip gray">education only · check the official guidance</span>', { w: 760, cls: 'uxr3-chips hidden' }) +
      moral('uxr3-be-moral', 'Fair sample, honest reading, real consent, minimal data'),
    steps: steps([
      [beAt('# Bias, Ethics and Privacy', 'A biased sample or careless data breaks trust'), 'A study passes through four stages. Bias or careless data at any of them can <b>break the results</b>, or people’s trust.', 3600],
      [beAt('# Sampling bias', '- Recruiting only fans or power users'), 'The team recruited from its most active users: <b>8 of 8 are power users</b>. They will not see what confuses newcomers.', 3800],
      [beAt('- Mix new, regular and lapsed users'), 'A fairer sample: <b>3 new, 3 regular, 2 lapsed</b> users. The people who left often teach the most.', 3600],
      [beAt('# Confirmation bias', '- Noticing only what supports the plan'), 'The lead researcher noted <b>9 points for</b> the plan and only 1 against. That is suspicious.', 3600],
      [beAt('- A second person re-reads the notes', '- Write down what would prove you wrong'), 'A second person re-reads the notes and finds <b>6 points against</b>. Decide in advance what evidence would change your mind.', 4000],
      [beAt('# Consent', '- Say why, what is recorded and who sees it', '- They can stop at any time, no questions'), '<b>Consent</b> is clear and freely given: why, what is recorded, who sees it, and that they can stop at any time.', 3800],
      [beAt('# Protect personal data', '- Collect only what you need'), 'The stored record holds a name, an email and an address area. Most of it is <b>not needed</b> for the research.', 3600],
      [beAt('- Use P1, P2… instead of names', '- Delete raw recordings on a set date'), 'Keep only what you need: <b>P4</b> instead of the name, a rough profile, and raw video deleted after 90 days.', 3800],
      [beAt('- Japan: the APPI applies; check the official guidance'), 'In Japan, personal data is covered by the <b>APPI</b>. This is general education: check the official guidance and your company’s policy.', 3800],
      [beAt('A biased sample or careless data breaks trust'), 'Fair sample, honest reading, <b>real consent</b>, minimal data.']
    ], function (a, k) {
      var on = ['uxr3-be-p0', 'uxr3-be-p1', 'uxr3-be-p2', 'uxr3-be-p3', 'uxr3-be-w0', 'uxr3-be-w1', 'uxr3-be-w2'];
      if (k >= 1) on.push('uxr3-be-rec');
      if (k >= 3) on.push('uxr3-be-tal');
      if (k >= 5) on.push('uxr3-be-con');
      if (k >= 6) on.push('uxr3-be-sto');
      if (k >= 8) on.push('uxr3-be-appi');
      if (k >= 9) on.push('uxr3-be-moral');
      a.hide(BE_ALL); a.show(on.join(' '));
      a.rm('uxr3-be-w0 uxr3-be-w1 uxr3-be-w2', 'drawn'); a.draw('uxr3-be-w0 uxr3-be-w1 uxr3-be-w2');
      var cols = k >= 2 ? ['blue', 'blue', 'blue', 'purple', 'purple', 'purple', 'amber', 'amber'] : ['purple', 'purple', 'purple', 'purple', 'purple', 'purple', 'purple', 'purple'];
      cols.forEach(function (c, i) { tone(a, 'uxr3-be-q' + i, c); });
      a.text('uxr3-be-rl', k >= 2 ? '3 new · 3 regular · 2 lapsed' : '8 of 8 power users');
      tone(a, 'uxr3-be-rec', k >= 2 ? 'green' : 'red');
      a.text('uxr3-be-ag', String(k >= 4 ? BE_AG2 : BE_AG1));
      a.text('uxr3-be-tl', k >= 4 ? 'after a second reading' : 'one reader only');
      tone(a, 'uxr3-be-tal', k >= 4 ? 'green' : 'amber');
      off(a, 'uxr3-be-raw', k >= 7); off(a, 'uxr3-be-anon', k < 7);
      tone(a, 'uxr3-be-sto', k >= 7 ? 'green' : 'red');
      [0, 1, 2, 3].forEach(function (i) { a.rm('uxr3-be-p' + i, 'uxr3-act'); });
      var act = { 1: 0, 2: 0, 3: 2, 4: 2, 5: 1, 6: 3, 7: 3 }[k];
      if (act !== undefined) a.add('uxr3-be-p' + act, 'uxr3-act');
    })
  });

  /* ======================= 9. What vs Why: Mixing Methods ======================= */
  var mxCode = [
    '# What vs Why: Mixing Methods',
    'Numbers show where; people show why',
    '',
    '# Step 1: analytics finds the drop',
    '- Sign-up funnel: 10,000 start, 3,410 finish',
    '- The biggest drop is at the address step',
    '',
    '# Step 2: watch people at that step',
    '- 6 sessions: 4 people stuck at the postcode',
    '- They typed full-width digits; the form refused them',
    '',
    '# Step 3: fix it and measure',
    '- Accept both digit widths; fill the address from the postcode',
    '- A/B test: finish rate 34.1% → 41.0%',
    '',
    '# Triangulate',
    '- Two methods that agree beat one method alone'
  ];
  var mxAt = finder(mxCode, 'mixed-methods');
  var MX = [10000, 8200, 4100, 3690, 3410];
  var MX_LBL = ['start', 'email', 'address', 'payment', 'finish'];
  var MX_DROP = MX.map(function (v, i) { return i ? Math.round((1 - v / MX[i - 1]) * 100) : 0; });
  var MX_RATE = Math.round(MX[4] / MX[0] * 1000) / 10, MX_B = 41.0;
  var MX_SES = 6, MX_STUCK = 4;
  if (MX_DROP.join() !== '0,18,50,10,8' || MX_RATE !== 34.1 || MX_DROP.indexOf(Math.max.apply(null, MX_DROP)) !== 2) throw new Error('mixed-methods: data drifted');
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var mxRows = MX.map(function (v, i) {
    return '<div class="uxr3-frow" id="uxr3-mx-r' + i + '"><span>' + MX_LBL[i] + '</span><div class="uxr3-track"><i class="uxr3-fill" id="uxr3-mx-b' + i + '"></i></div><b>' + fmt(v) + '</b><em id="uxr3-mx-d' + i + '">' + (i ? '−' + MX_DROP[i] + '%' : '') + '</em></div>';
  }).join('');
  var mxAv = '';
  for (var s = 0; s < MX_SES; s++) mxAv += '<i class="uxr3-av" id="uxr3-mx-a' + s + '">P' + (s + 1) + '</i>';
  var MX_ALL = 'uxr3-mx-fun uxr3-mx-why uxr3-mx-ses uxr3-mx-form uxr3-mx-ab uxr3-mx-tri uxr3-mx-moral';
  S.push({
    level: 'adv', id: 'mixed-methods', title: 'What vs Why: Mixing Methods', pillar: 'Mixed methods', file: 'mixed-methods.md',
    tag: 'Analytics shows <b>where</b> people drop; watching them shows <b>why</b>; an A/B test shows whether the fix works.',
    code: mxCode.join('\n'),
    html:
      I('uxr3-mx-fun', 20, 26, '<div class="hd">sign-up funnel · last 30 days</div>' + mxRows, { w: 400, cls: 'card blue hidden' }) +
      I('uxr3-mx-why', 20, 232, '<span class="chip amber">analytics shows WHERE, not WHY</span>', { w: 400, cls: 'uxr3-chips hidden' }) +
      I('uxr3-mx-ses', 440, 26, '<div class="hd">6 usability sessions</div><div class="uxr3-avs">' + mxAv + '</div><div class="uxr3-cap">4 of 6 stuck at the postcode</div>', { w: 340, cls: 'card purple hidden' }) +
      I('uxr3-mx-form', 440, 138, '<div class="hd">address step</div><div class="uxr3-fl">Postcode 〒</div>' +
        '<div class="uxr3-in uxr3-err" id="uxr3-mx-in0">１２３－４５６７</div><div class="uxr3-msg" id="uxr3-mx-e">✗ Enter a valid postcode</div>' +
        '<div class="uxr3-in uxr3-okin" id="uxr3-mx-in1">123-4567 ✓</div><div class="uxr3-msg uxr3-good" id="uxr3-mx-f">✓ address filled in automatically</div>', { w: 340, cls: 'card red hidden' }) +
      I('uxr3-mx-ab', 440, 280, '<div class="hd">A/B test · finish rate</div>' +
        '<div class="uxr3-frow"><span>A · old</span><div class="uxr3-track"><i class="uxr3-fill gray" id="uxr3-mx-ab0"></i></div><b>' + MX_RATE + '%</b></div>' +
        '<div class="uxr3-frow"><span>B · fixed</span><div class="uxr3-track"><i class="uxr3-fill green" id="uxr3-mx-ab1"></i></div><b>' + MX_B.toFixed(1) + '%</b></div>', { w: 340, cls: 'card green hidden' }) +
      I('uxr3-mx-tri', 20, 290, '<span class="chip blue">analytics: where</span> <span class="chip purple">sessions: why</span> <span class="chip green">A/B test: did it work?</span>', { w: 400, cls: 'uxr3-chips hidden' }) +
      moral('uxr3-mx-moral', 'Numbers find the problem; people explain it; a test proves the fix'),
    steps: steps([
      [mxAt('# What vs Why: Mixing Methods', 'Numbers show where; people show why', '# Step 1: analytics finds the drop'), 'Kumo Kitchen’s sign-up has a problem. Step one: look at the <b>funnel</b> in analytics.', 3200],
      [mxAt('- Sign-up funnel: 10,000 start, 3,410 finish'), 'Of <b>10,000</b> people who start, only <b>3,410</b> finish: a 34.1% finish rate.'],
      [mxAt('- The biggest drop is at the address step'), 'The biggest drop is at the <b>address step</b>: half the people who reach it leave.', 3600],
      [mxAt('Numbers show where; people show why'), 'But analytics cannot say <b>why</b>. Is it the form, the price, or something else?'],
      [mxAt('# Step 2: watch people at that step', '- 6 sessions: 4 people stuck at the postcode'), 'Step two: six usability sessions on that step. <b>4 of 6</b> people get stuck at the postcode field.', 3600],
      [mxAt('- They typed full-width digits; the form refused them'), 'They type the postcode with a Japanese keyboard in <b>full-width digits</b>, and the form says it is invalid.', 3800],
      [mxAt('# Step 3: fix it and measure', '- Accept both digit widths; fill the address from the postcode'), 'The fix: accept <b>both digit widths</b> and fill in the address from the postcode.', 3600],
      [mxAt('- A/B test: finish rate 34.1% → 41.0%'), 'Step three: an <b>A/B test</b> with enough users to trust the gap. The finish rate rises from 34.1% to 41.0%.', 3800],
      [mxAt('# Triangulate', '- Two methods that agree beat one method alone'), 'Three methods, one story. When methods <b>agree</b>, you can act with confidence.'],
      [mxAt('Numbers show where; people show why'), 'Numbers find the problem; <b>people explain it</b>; a test proves the fix.']
    ], function (a, k) {
      var on = ['uxr3-mx-fun'];
      if (k >= 3) on.push('uxr3-mx-why');
      if (k >= 4) on.push('uxr3-mx-ses');
      if (k >= 5) on.push('uxr3-mx-form');
      if (k >= 7) on.push('uxr3-mx-ab');
      if (k >= 8) on.push('uxr3-mx-tri');
      if (k >= 9) on.push('uxr3-mx-moral');
      a.hide(MX_ALL); a.show(on.join(' '));
      MX.forEach(function (v, i) {
        a.css('uxr3-mx-b' + i, 'width', k >= 1 ? (v / MX[0] * 100).toFixed(1) + '%' : (i ? '0%' : '100%'));
        off(a, 'uxr3-mx-d' + i, k < 2);
        a.rm('uxr3-mx-r' + i, 'uxr3-hit');
      });
      if (k >= 2) a.add('uxr3-mx-r2', 'uxr3-hit');
      for (var i = 0; i < MX_SES; i++) { a.rm('uxr3-mx-a' + i, 'uxr3-stuck'); if (k >= 4 && i < MX_STUCK) a.add('uxr3-mx-a' + i, 'uxr3-stuck'); }
      var fixed = k >= 6;
      off(a, 'uxr3-mx-in0 uxr3-mx-e', fixed); off(a, 'uxr3-mx-in1 uxr3-mx-f', !fixed);
      tone(a, 'uxr3-mx-form', fixed ? 'green' : 'red');
      a.css('uxr3-mx-ab0', 'width', k >= 7 ? MX_RATE * 2 + '%' : '0%');
      a.css('uxr3-mx-ab1', 'width', k >= 7 ? MX_B * 2 + '%' : '0%');
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'synthesis': {
      facts: [
        ['Affinity mapping', 'Grouping observations bottom-up into themes, often on sticky notes or a digital whiteboard'],
        ['Theme', 'A pattern that shows up across several participants'],
        ['Insight', 'What we saw + why it happens + what it means for the product'],
        ['Frequency by people', 'Count how many participants show a pattern, not how many notes mention it'],
        ['Research repository', 'A shared, searchable store of findings with links to evidence']
      ],
      pitfalls: [
        'Starting with categories you already believe in and filling them.',
        'Letting one talkative participant dominate a theme.',
        'Writing “insights” that are only facts with no so-what.',
        'Presenting percentages from 8 interviews as if they were survey data.'
      ],
      uses: [
        'Turning a week of interviews into a one-page summary.',
        'Building personas or journey maps from real evidence.',
        'Feeding product decisions and the backlog with linked findings.'
      ],
      interview: [
        { q: 'How do you go from interview notes to insights?', a: 'Break notes into single observations, group them bottom-up, name groups with sentences, count participants per theme, then write what, why and so what, linked to evidence.' },
        { q: 'One participant mentioned price ten times. Is price your top theme?', a: 'Not necessarily. Count people, not mentions; if only one or two of eight raised it, it is a minority view, worth noting but not the main finding.' }
      ]
    },
    'bias-ethics': {
      facts: [
        ['Sampling bias', 'The people studied differ systematically from the people you care about'],
        ['Confirmation bias', 'Noticing and remembering evidence that supports what you already believe'],
        ['Informed consent', 'Clear, freely given agreement after explaining purpose, recording, use and the right to stop'],
        ['Data minimisation', 'Collect and keep only the personal data you need, for as long as you need it'],
        ['APPI (Japan)', 'Japan’s Act on the Protection of Personal Information; rules for handling personal data (check the official guidance)']
      ],
      pitfalls: [
        'Recruiting colleagues or fans because it is quick.',
        'Sharing recordings with faces and names in open chat channels.',
        'Keeping raw videos forever “just in case”.',
        'Pressuring people to continue a session they want to stop.'
      ],
      uses: [
        'A consent form and data plan reviewed before every study.',
        'Pseudonymised notes (P1, P2…) in the research repository.',
        'Two people synthesising together to reduce one person’s bias.'
      ],
      interview: [
        { q: 'How do you reduce bias in your research?', a: 'Recruit a sample that matches the target users, use neutral questions, have a second person read the data, and write down beforehand what would prove the hypothesis wrong.' },
        { q: 'What do you do with session recordings after a study?', a: 'Store them with restricted access, use participant codes instead of names, share short clips only with consent, and delete raw files on the date in the plan, following company policy and local law.' }
      ]
    },
    'mixed-methods': {
      facts: [
        ['Funnel', 'The share of people who pass each step of a flow'],
        ['Mixed methods', 'Combining quantitative and qualitative methods to answer one question'],
        ['Triangulation', 'Checking a finding with two or more independent sources'],
        ['A/B test', 'Randomly show versions A and B and compare a metric; needs enough users for a reliable result'],
        ['Full-width digits', 'Japanese input often produces full-width numbers (１２３); forms should accept both widths']
      ],
      pitfalls: [
        'Guessing the “why” from analytics alone and building the wrong fix.',
        'Running an A/B test too short or too small, then trusting a random gap.',
        'Watching sessions with no clear question, so nothing changes.',
        'Ignoring local input habits such as full-width characters.'
      ],
      uses: [
        'Fixing a checkout or sign-up drop.',
        'Explaining a sudden change in a dashboard metric.',
        'Validating a redesign before rolling it out to everyone.'
      ],
      interview: [
        { q: 'Analytics shows a big drop at one step. What do you do next?', a: 'Watch a few people use that step to learn why, form a fix, then confirm it with an A/B test or a before/after measure.' },
        { q: 'Why combine qualitative and quantitative research?', a: 'Numbers show where and how much; observation shows why. Together they reduce the risk of a confident but wrong conclusion.' }
      ]
    }
  });
})();
