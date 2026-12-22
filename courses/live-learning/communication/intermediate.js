/* Communication & Influence track — Intermediate lessons (level 'mid'): persuasion with integrity,
 * presenting, writing clearly. Stage is 800 x 450 px; the right-hand panel is a NOTES panel
 * (lang: 'notes'). Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * People are simple schematic SVG figures (managers wear a tie); moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (cm2-*). */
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
  var FIG = '<svg class="cm2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cm2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cm2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cm2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cm2-eye" cx="27" cy="18.5" r="1.8"/><circle class="cm2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cm2-mo cm2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cm2-mo cm2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cm2-mo cm2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'cm2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'cm2-hap cm2-sad'); if (m) a.add(id, 'cm2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cm2-bub cm2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html, t) { a.text(id, html); if (t) tone(a, id, t); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. Persuasion with Integrity ======================= */
  var psCode = [
    '# Persuasion with Integrity',
    'Goal: help them see why “yes” is good for them',
    '(not tricking them into it)',
    '',
    '# Aristotle’s three appeals',
    'Ethos: credibility (why trust you?)',
    'Logos: logic and evidence',
    'Pathos: feelings and values',
    '- Strong cases use all three',
    '',
    '# Asha asks Ken for a test tool',
    'Ethos: “I triaged our bug reports for 6 months”',
    'Logos: “42 bugs reached customers last quarter”',
    '  “Teams using the tool cut that by half”',
    'Pathos: “Nobody wants another Friday-night outage”',
    '',
    '# Cialdini’s principles (Influence, 1984)',
    'Reciprocity, Commitment, Social proof,',
    'Authority, Liking, Scarcity, Unity (added 2016)',
    '',
    '# Use them honestly',
    '✓ Social proof: “Two teams already use it” (true)',
    '✓ Commitment: start with a small pilot',
    '✓ Reciprocity: “I’ll run the pilot myself”',
    '✗ Fake scarcity: “The price doubles tomorrow!”',
    '',
    '# The integrity test',
    '- Is every claim true?',
    '- Is it good for them too?',
    '- Would I be happy if they saw my method?'
  ];
  var psAt = finder(psCode, 'persuasion');
  /* Ken's buy-in (0-100): start, then + ethos, + logos, + pathos, + honest principles */
  var BUY = [20], GAIN = [15, 25, 20, 10], FAKE = 30;
  GAIN.forEach(function (g, k) { BUY.push(BUY[k] + g); });
  /* the evidence: escaped bugs, cut rate, hours to fix each one after release */
  var BUGS = 42, CUT = 0.5, FIX_H = 3, FEWER = BUGS * CUT, SAVED = FEWER * FIX_H;
  if (BUY[4] !== 90 || FAKE >= BUY[1] || FEWER !== 21 || SAVED !== 63) throw new Error('persuasion: data');
  /* Cialdini's seven principles: [name, short meaning] */
  var CIAL = [['Reciprocity', 'give first'], ['Commitment', 'a small yes first'], ['Social proof', 'people like us do it'],
    ['Authority', 'real expertise'], ['Liking', 'people we like'], ['Scarcity', 'rare or ending soon'], ['Unity', 'a shared “we”']];
  if (CIAL.length !== 7) throw new Error('persuasion: principles');
  var NODES = [['ethos', 'Ethos', 'credibility', 175, 44, 'blue'], ['logos', 'Logos', 'evidence', 40, 112, 'green'], ['pathos', 'Pathos', 'feelings', 310, 112, 'purple']];
  var node = function (a, on) { /* on: list of node indexes lit */
    NODES.forEach(function (n, k) { var id = 'cm2-ps-' + n[0]; tone(a, id, on.indexOf(k) >= 0 ? n[5] : 'gray'); a.rm(id, 'cm2-on'); if (on.indexOf(k) >= 0) a.add(id, 'cm2-on'); });
  };
  var buy = function (a, v, label, t) {
    a.css('cm2-ps-fill', 'width', v + '%'); a.set('cm2-ps-val', v + ' / 100'); a.text('cm2-ps-lab', label); tone(a, 'cm2-ps-meter', t);
  };
  /* marks on the principle rows: m = { index: 'ok' | 'no' } */
  var cmark = function (a, m) {
    CIAL.forEach(function (c, k) {
      var r = 'cm2-ps-c' + k, v = m[k];
      tone(a, r, v === 'ok' ? 'green' : v === 'no' ? 'red' : 'gray');
      a.text('cm2-ps-m' + k, v === 'ok' ? '✓' : v === 'no' ? '✗' : '');
    });
  };
  S.push({
    level: 'mid', id: 'persuasion', title: 'Persuasion with Integrity', pillar: 'Influence', file: 'persuasion.md',
    tag: 'Credibility, evidence and feeling (<b>ethos, logos, pathos</b>), plus Cialdini’s principles, used honestly.',
    code: psCode.join('\n'),
    html: svg(
      wire('cm2-ps-l1', 'M 230 88 L 120 114', { cls: 'dashed', marker: 'none' }) +
      wire('cm2-ps-l2', 'M 230 88 L 340 114', { cls: 'dashed', marker: 'none' }) +
      wire('cm2-ps-l3', 'M 150 136 L 310 136', { cls: 'dashed', marker: 'none' })) +
      NODES.map(function (n) {
        return I('cm2-ps-' + n[0], n[3], n[4], '<b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: 110, cls: 'cm2-node gray hidden' });
      }).join('') +
      fig('cm2-ps-asha', 70, 290, 'Asha', 'QA lead', 'blue hidden') +
      fig('cm2-ps-ken', 362, 290, 'Ken', 'eng. manager', 'amber cm2-mgr hidden') +
      bub('cm2-ps-ba', 20, 188, 262, 'bl', 'blue') +
      bub('cm2-ps-bk', 292, 206, 160, 'br', 'amber') +
      I('cm2-ps-tag', 330, 250, '', { cls: 'cm2-tag gray hidden' }) +
      I('cm2-ps-meter', 490, 46, '<div class="hd">Ken’s buy-in</div><div class="cm2-bar"><span class="cm2-fill" id="cm2-ps-fill" style="width:' + BUY[0] + '%"></span></div>' +
        '<div class="cm2-scl"><span id="cm2-ps-lab">not sure yet</span><b id="cm2-ps-val">' + BUY[0] + ' / 100</b></div>', { w: 290, cls: 'card gray hidden' }) +
      I('cm2-ps-ev', 490, 146, '<div class="hd">the evidence (logos)</div>' +
        '<div class="cm2-kv"><span>bugs that reached customers, last quarter</span><b>' + BUGS + '</b></div>' +
        '<div class="cm2-kv"><span>cut seen by teams using the tool</span><b>' + Math.round(CUT * 100) + '%</b></div>' +
        '<div class="cm2-kv"><span>fewer escaped bugs</span><b>' + FEWER + '</b></div>' +
        '<div class="cm2-kv"><span>hours to fix each after release</span><b>' + FIX_H + ' h</b></div>' +
        '<div class="cm2-kv cm2-tot"><span>hours saved per quarter</span><b>' + SAVED + ' h</b></div>', { w: 290, cls: 'card green hidden' }) +
      I('cm2-ps-cial', 490, 146, '<div class="hd">Cialdini’s principles</div>' + CIAL.map(function (c, k) {
        return '<div class="cm2-crow gray" id="cm2-ps-c' + k + '"><b>' + c[0] + '</b><span>' + c[1] + '</span><i id="cm2-ps-m' + k + '"></i></div>';
      }).join(''), { w: 290, cls: 'card purple hidden' }) +
      I('cm2-ps-test', 490, 146, '<div class="hd">the integrity test</div>' +
        '<div class="cm2-q green"><i>1</i>Is every claim true?</div>' +
        '<div class="cm2-q green"><i>2</i>Is it good for them too?</div>' +
        '<div class="cm2-q green"><i>3</i>Would I be happy if they saw my method?</div>', { w: 290, cls: 'card green hidden' }) +
      moral('cm2-ps-moral', 'Persuade with true reasons that serve them too'),
    steps: [
      { line: psAt('Goal: help them', '(not tricking'), say: 'Persuasion is helping someone see why <b>yes</b> is good for them, not tricking them into it.', run: function (a) {
        a.show('cm2-ps-asha cm2-ps-ken cm2-ps-meter'); buy(a, BUY[0], 'not sure yet', 'gray');
        talk(a, 'cm2-ps-ba', '“Can we buy an automated test tool?”');
        a.later(600, function () { talk(a, 'cm2-ps-bk', '“Hmm. Why?”'); });
      }, wait: 3000 },
      { line: psAt('Ethos: credibility', 'Logos: logic', 'Pathos: feelings', '- Strong cases'), say: 'Aristotle named three appeals: <b>ethos</b> (credibility), <b>logos</b> (evidence) and <b>pathos</b> (feelings). Strong cases use all three.', run: function (a) {
        a.hide('cm2-ps-ba cm2-ps-bk');
        a.show('cm2-ps-ethos cm2-ps-logos cm2-ps-pathos'); a.draw('cm2-ps-l1 cm2-ps-l2 cm2-ps-l3'); node(a, []);
        NODES.forEach(function (n, k) { a.later(k * 300, function () { a.flash('cm2-ps-' + n[0]); }); });
      }, wait: 3200 },
      { line: psAt('Ethos: “I triaged'), say: '<b>Ethos</b> first: why should Ken trust Asha on this? She has triaged the bug reports for six months.', run: function (a) {
        node(a, [0]); a.hide('cm2-ps-bk');
        talk(a, 'cm2-ps-ba', '“I’ve triaged our bug reports for 6 months.”');
        buy(a, BUY[1], 'listening', 'blue');
      }, wait: 3200 },
      { line: psAt('Logos: “42 bugs', '“Teams using the tool'), say: '<b>Logos</b>: the evidence. ' + BUGS + ' bugs reached customers; halving that saves about <b>' + SAVED + ' hours</b> a quarter.', run: function (a) {
        node(a, [0, 1]); a.show('cm2-ps-ev'); a.hide('cm2-ps-cial cm2-ps-test');
        talk(a, 'cm2-ps-ba', '“' + BUGS + ' bugs reached customers last quarter. Teams with the tool cut that by half.”');
        buy(a, BUY[2], 'interested', 'green');
      }, wait: 3600 },
      { line: psAt('Pathos: “Nobody'), say: '<b>Pathos</b>: connect to what Ken cares about. Nobody wants another Friday-night outage.', run: function (a) {
        node(a, [0, 1, 2]); a.hide('cm2-ps-tag');
        talk(a, 'cm2-ps-ba', '“Nobody wants another Friday-night outage.”');
        a.later(600, function () { talk(a, 'cm2-ps-bk', '“True. That one hurt.”'); });
        mood(a, 'cm2-ps-ken', 'hap'); buy(a, BUY[3], 'leaning yes', 'green');
      }, wait: 3400 },
      { line: psAt('# Cialdini', 'Reciprocity, Commitment', 'Authority, Liking'), say: 'Robert Cialdini described <b>principles</b> that make people say yes. They work, so they can help or harm.', run: function (a) {
        a.hide('cm2-ps-ev cm2-ps-test cm2-ps-ba cm2-ps-bk cm2-ps-tag'); a.show('cm2-ps-cial'); cmark(a, {});
        mood(a, 'cm2-ps-ken', null); mood(a, 'cm2-ps-asha', null); buy(a, BUY[3], 'leaning yes', 'green');
      }, wait: 3200 },
      { line: psAt('✓ Social proof', '✓ Commitment', '✓ Reciprocity'), say: 'Used <b>honestly</b>: true social proof, a small pilot first (commitment), and Asha offers to run it (reciprocity).', run: function (a) {
        a.hide('cm2-ps-tag'); mood(a, 'cm2-ps-ken', 'hap'); mood(a, 'cm2-ps-asha', null);
        cmark(a, { 0: 'ok', 1: 'ok', 2: 'ok' });
        talk(a, 'cm2-ps-ba', '“Two teams already use it. Try a 4-week pilot? I’ll run it.”', 'blue');
        buy(a, BUY[4], 'ready to try', 'green');
      }, wait: 3600 },
      { line: psAt('✗ Fake scarcity'), say: 'The temptation: <b>fake</b> urgency. If Ken finds out it is not true, trust collapses, and not just for this request.', run: function (a) {
        cmark(a, { 0: 'ok', 1: 'ok', 2: 'ok', 5: 'no' }); a.hide('cm2-ps-bk');
        talk(a, 'cm2-ps-ba', '✗ “Decide now, the price doubles tomorrow!”', 'red');
        mood(a, 'cm2-ps-ken', 'sad'); mood(a, 'cm2-ps-asha', null);
        a.show('cm2-ps-tag'); a.text('cm2-ps-tag', 'trust ↓'); tone(a, 'cm2-ps-tag', 'red'); a.flash('cm2-ps-tag', 'shake');
        buy(a, FAKE, 'if he finds out', 'red');
      }, wait: 3600 },
      { line: psAt('- Is every claim', '- Is it good', '- Would I be happy'), say: 'The <b>integrity test</b>: every claim true, good for them too, and you would be happy for them to see your method.', run: function (a) {
        a.hide('cm2-ps-cial cm2-ps-tag cm2-ps-ba cm2-ps-bk'); a.show('cm2-ps-test'); a.flash('cm2-ps-test');
        mood(a, 'cm2-ps-ken', null); buy(a, BUY[4], 'ready to try', 'green');
      }, wait: 3400 },
      { line: psAt('Goal: help them'), say: 'Ken agrees to a <b>pilot</b>. Honest persuasion wins the yes and keeps the trust for next time.', run: function (a) {
        talk(a, 'cm2-ps-bk', '“OK, let’s run the 4-week pilot.”');
        mood(a, 'cm2-ps-ken', 'hap'); mood(a, 'cm2-ps-asha', 'hap'); a.show('cm2-ps-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Presenting ======================= */
  var prCode = [
    '# Presenting',
    'A talk is not a document:',
    '- The audience can’t scroll back',
    '- They listen OR read, not both',
    '',
    '# One idea per slide',
    '- Title = the message, as a sentence',
    '  ✗ “Q3 checkout update”',
    '  ✓ “Checkout errors fell 40%”',
    '- One number or picture, few words',
    '',
    '# A simple structure',
    'Opening: why it matters + bottom line',
    'Body: three points, signposted',
    'Close: recap + one clear ask',
    '',
    '# A 10-minute plan',
    'Opening 1 min · 3 points × 2.5 min · Close 1.5 min',
    '',
    '# Rehearse out loud',
    '- Time it; cut content, don’t speak faster',
    '- Three runs: 13:40 → 11:20 → 9:50',
    '',
    '# Delivery',
    '- Pause after key points',
    '- Look at people, not the slides',
    '- Nerves are normal; slow down'
  ];
  var prAt = finder(prCode, 'presenting');
  /* talk plan in minutes: [label, minutes, tone] */
  var PLAN = [['open', 1, 'blue'], ['point 1', 2.5, 'green'], ['point 2', 2.5, 'green'], ['point 3', 2.5, 'green'], ['close', 1.5, 'amber']];
  var TOTAL = PLAN.reduce(function (s, p) { return s + p[1]; }, 0);
  /* rehearsal run times in seconds vs the 10-minute slot */
  var RUNS = [13 * 60 + 40, 11 * 60 + 20, 9 * 60 + 50], SLOT = 600, MAXS = 900;
  var mmss = function (s) { var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; };
  /* the headline number: failed checkouts 5% (June) -> 3% (September) */
  var ERR0 = 5, ERR1 = 3, DROP = Math.round((ERR0 - ERR1) / ERR0 * 100);
  if (TOTAL !== 10 || RUNS[0] <= SLOT || RUNS[2] > SLOT || mmss(RUNS[2]) !== '9:50' || DROP !== 40) throw new Error('presenting: data');
  /* slides: [title, big, sub]. 0 = title slide, 1 = wall of text, 2..6 = the five one-idea slides */
  var WALL = ['Checkout error rate improved from June to September', 'Root cause analysis: card timeouts, address bugs', 'Retry logic added in July, tested in August',
    'Address validation rewritten (shared lib v2)', 'Monitoring dashboards updated for on-call', 'Mobile app still on old checkout code',
    'Proposal: port the fix to mobile in Q1', 'Needs 2 engineers for 6 weeks, plus QA time'];
  var SL = [
    ['Checkout project', '', 'team update · ShopCo'],
    ['Q3 checkout update', '', ''],
    ['1 in 20 checkouts used to fail', ERR0 + '%', 'of checkouts failed in June'],
    ['Checkout errors fell ' + DROP + '%', ERR0 + '% → ' + ERR1 + '%', 'failed checkouts, June vs September'],
    ['Most failures were card timeouts', '70%', 'of failed checkouts'],
    ['Mobile is next: same fix, more reach', '60%', 'of orders come from mobile'],
    ['Ask: approve the mobile rollout by 1 March', '2 × 6', 'engineers × weeks']
  ];
  var THUMB = ['open', '1', '2', '3', 'ask'];
  var slide = function (a, k) {
    var s = SL[k], body;
    if (k === 1) body = '<ul class="cm2-wall">' + WALL.map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul>';
    else body = (s[1] ? '<div class="cm2-big">' + s[1] + '</div>' : '') + (s[2] ? '<div class="cm2-sub">' + s[2] + '</div>' : '');
    a.text('cm2-pr-slide', '<div class="cm2-st' + (k === 1 ? ' cm2-small' : '') + '">' + s[0] + '</div>' + body);
    tone(a, 'cm2-pr-slide', k === 1 ? 'red' : k === 6 ? 'amber' : 'blue');
    THUMB.forEach(function (t, j) { a.rm('cm2-pr-t' + j, 'cm2-on'); if (j === k - 2) a.add('cm2-pr-t' + j, 'cm2-on'); });
  };
  var seg = function (a, on) { PLAN.forEach(function (p, j) { a.rm('cm2-pr-g' + j, 'cm2-on'); if (on.indexOf(j) >= 0) a.add('cm2-pr-g' + j, 'cm2-on'); }); };
  var row = function (a, on) { [0, 1, 2].forEach(function (j) { a.rm('cm2-pr-p' + j, 'cm2-on'); if (j === on) a.add('cm2-pr-p' + j, 'cm2-on'); }); };
  var aud = function (a, m) { a.rm('cm2-pr-a0 cm2-pr-a1 cm2-pr-a2', 'cm2-hap cm2-sad'); if (m) a.add('cm2-pr-a0 cm2-pr-a1 cm2-pr-a2', 'cm2-' + m); };
  var runs = function (a, n) { RUNS.forEach(function (r, j) { if (j < n) a.show('cm2-pr-r' + j); else a.hide('cm2-pr-r' + j); }); };
  S.push({
    level: 'mid', id: 'presenting', title: 'Presenting', pillar: 'Speaking', file: 'presenting.md',
    tag: 'A clear <b>structure</b>, one idea per slide, and out-loud <b>rehearsal</b> turn an update into a talk people remember.',
    code: prCode.join('\n'),
    html:
      I('cm2-pr-slide', 20, 44, '', { w: 300, h: 170, cls: 'cm2-slide blue hidden' }) +
      I('cm2-pr-thumbs', 20, 224, THUMB.map(function (t, j) { return '<span class="cm2-th" id="cm2-pr-t' + j + '">' + t + '</span>'; }).join(''), { w: 300, cls: 'cm2-thumbs hidden' }) +
      fig('cm2-pr-you', 384, 222, 'Asha', 'presenting', 'blue hidden') +
      fig('cm2-pr-a0', 40, 300, 'Ken', 'manager', 'amber cm2-mgr hidden') +
      fig('cm2-pr-a1', 150, 300, 'Mia', 'product', 'purple hidden') +
      fig('cm2-pr-a2', 260, 300, 'Raj', 'finance', 'green hidden') +
      bub('cm2-pr-bub', 326, 112, 150, 'br', 'blue') +
      I('cm2-pr-tag', 92, 264, 'reading, not listening', { cls: 'cm2-tag red hidden' }) +
      I('cm2-pr-ttl', 490, 46, '<div class="hd">slide titles</div>' +
        '<div class="cm2-xrow red">✗ Q3 checkout update <small>topic</small></div>' +
        '<div class="cm2-xrow green">✓ Checkout errors fell ' + DROP + '% <small>message</small></div>', { w: 290, cls: 'card gray hidden' }) +
      I('cm2-pr-plan', 490, 46, '<div class="hd">talk plan · ' + TOTAL + ' min</div>' +
        '<div class="cm2-prow blue" id="cm2-pr-p0"><b>Opening</b><span>why it matters + bottom line</span></div>' +
        '<div class="cm2-prow green" id="cm2-pr-p1"><b>Body</b><span>three points, signposted</span></div>' +
        '<div class="cm2-prow amber" id="cm2-pr-p2"><b>Close</b><span>recap + one clear ask</span></div>' +
        '<div class="cm2-segs hidden" id="cm2-pr-segs">' + PLAN.map(function (p, j) {
          return '<span class="cm2-seg ' + p[2] + '" id="cm2-pr-g' + j + '" style="width:' + (p[1] / TOTAL * 100) + '%">' + p[1] + '</span>';
        }).join('') + '</div>', { w: 290, cls: 'card gray hidden' }) +
      I('cm2-pr-runs', 490, 234, '<div class="hd">rehearsals (out loud)</div>' + RUNS.map(function (r, j) {
        var t = r > SLOT ? 'red' : 'green';
        return '<div class="cm2-run ' + t + ' hidden" id="cm2-pr-r' + j + '"><b>run ' + (j + 1) + '</b><span class="cm2-rbar"><span style="width:' + (r / MAXS * 100) + '%"></span>' +
          '<i style="left:' + (SLOT / MAXS * 100) + '%"></i></span><em>' + mmss(r) + '</em></div>';
      }).join('') + '<div class="cm2-rnote">line = ' + (SLOT / 60) + '-minute slot</div>', { w: 290, cls: 'card gray hidden' }) +
      I('cm2-pr-dlv', 490, 234, '<div class="hd">delivery</div>' +
        '<div class="row"><span class="chip blue">⏸ pause after key points</span><span class="chip green">👀 look at people</span>' +
        '<span class="chip purple">🐢 slow down</span></div>', { w: 290, cls: 'card gray hidden' }) +
      moral('cm2-pr-moral', 'Tell them the point, show one idea at a time, and rehearse out loud'),
    steps: [
      { line: prAt('A talk is not a document', '- The audience can’t'), say: 'A talk is <b>not a document</b>: the audience hears it once and can’t scroll back.', run: function (a) {
        a.show('cm2-pr-slide cm2-pr-you cm2-pr-a0 cm2-pr-a1 cm2-pr-a2'); a.hide('cm2-pr-thumbs cm2-pr-tag cm2-pr-bub');
        slide(a, 0); aud(a, null);
      }, wait: 3000 },
      { line: prAt('- They listen OR read'), say: 'A wall of text splits attention: people <b>read</b> the slide instead of listening to you.', run: function (a) {
        slide(a, 1); a.hide('cm2-pr-thumbs cm2-pr-ttl'); aud(a, 'sad');
        a.show('cm2-pr-tag'); a.flash('cm2-pr-tag');
        talk(a, 'cm2-pr-bub', '“So, as you can see here…”');
      }, wait: 3200 },
      { line: prAt('# One idea per slide', '- Title = the message', '✗ “Q3', '✓ “Checkout errors', '- One number'), say: '<b>One idea per slide</b>. The title states the message as a sentence; one number carries it.', run: function (a) {
        slide(a, 3); a.hide('cm2-pr-tag cm2-pr-bub cm2-pr-plan'); a.show('cm2-pr-thumbs cm2-pr-ttl'); a.flash('cm2-pr-ttl'); aud(a, null);
      }, wait: 3600 },
      { line: prAt('# A simple structure', 'Opening: why', 'Body: three', 'Close: recap'), say: 'A simple structure: an <b>opening</b> with the bottom line, a <b>body</b> of three points, a <b>close</b> with one ask.', run: function (a) {
        a.hide('cm2-pr-ttl cm2-pr-bub'); a.show('cm2-pr-plan'); a.hide('cm2-pr-segs'); row(a, -1); seg(a, []);
        slide(a, 2);
        [0, 1, 2].forEach(function (j) { a.later(j * 300, function () { a.flash('cm2-pr-p' + j); }); });
      }, wait: 3400 },
      { line: prAt('Opening: why', 'Opening 1 min'), say: 'Plan the <b>' + TOTAL + ' minutes</b>. Open with why it matters to <b>them</b>: one in twenty checkouts used to fail.', run: function (a) {
        a.show('cm2-pr-plan cm2-pr-segs'); row(a, 0); seg(a, [0]); slide(a, 2); aud(a, null);
        talk(a, 'cm2-pr-bub', '“1 in 20 of our checkouts used to fail.”');
      }, wait: 3600 },
      { line: prAt('Body: three', 'Opening 1 min'), say: '<b>Signpost</b> each point so people know where they are: “Second: why it worked.”', run: function (a) {
        a.show('cm2-pr-plan cm2-pr-segs'); row(a, 1); seg(a, [1, 2, 3]); slide(a, 4); aud(a, 'hap');
        talk(a, 'cm2-pr-bub', '“Second: why it worked.”');
      }, wait: 3400 },
      { line: prAt('# Rehearse out loud', '- Time it', '- Three runs'), say: 'Rehearse <b>out loud</b> with a timer. Run 1 is ' + mmss(RUNS[0]) + ': cut content, don’t talk faster. Run 3 fits.', run: function (a) {
        a.hide('cm2-pr-bub cm2-pr-dlv'); a.show('cm2-pr-runs'); runs(a, 1); a.flash('cm2-pr-r0');
        a.later(700, function () { runs(a, 2); a.flash('cm2-pr-r1'); });
        a.later(1400, function () { runs(a, 3); a.flash('cm2-pr-r2'); });
      }, wait: 3800 },
      { line: prAt('- Pause after', '- Look at people', '- Nerves are normal'), say: 'Delivery: <b>pause</b> after key points, look at people, not the slides. Nerves are normal; slow down.', run: function (a) {
        a.hide('cm2-pr-runs'); a.show('cm2-pr-dlv'); a.flash('cm2-pr-dlv'); aud(a, 'hap');
        talk(a, 'cm2-pr-bub', '“That is a 40% drop.” <small>(pause)</small>');
      }, wait: 3400 },
      { line: prAt('Close: recap', 'Opening 1 min'), say: 'Close with a short recap and <b>one clear ask</b>, with a date. Then take questions.', run: function (a) {
        a.hide('cm2-pr-dlv cm2-pr-runs'); a.show('cm2-pr-plan cm2-pr-segs'); row(a, 2); seg(a, [4]); slide(a, 6); aud(a, 'hap');
        talk(a, 'cm2-pr-bub', '“Can we approve the mobile rollout by 1 March?”');
        a.show('cm2-pr-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Writing Clearly ======================= */
  /* word counts of the "before" and "after" email bodies (counted once from the text below) */
  var WORDS = [92, 52], WPM = 200;
  var SECS = WORDS.map(function (w) { return Math.round(w / WPM * 60); });
  if (SECS[0] !== 28 || SECS[1] !== 16 || WORDS[1] >= WORDS[0]) throw new Error('writing-clearly: data');
  var wcCode = [
    '# Writing Clearly',
    'Busy readers skim; many decide in seconds',
    'Write so they can act in 30 seconds',
    '',
    '# Subject line = topic + what you need',
    '✗ “Update”',
    '✓ “Decision by Thu: logging vendor A or B?”',
    '',
    '# The ask goes first',
    '- First line: what you need, from whom, by when',
    '- Then the background',
    '',
    '# Short paragraphs',
    '- One idea per paragraph, 2–3 sentences',
    '- White space helps skimming',
    '',
    '# Lists for options and steps',
    '- Bullets for choices; numbers for steps',
    '',
    '# Make the next step clear',
    '- Who does what, by when',
    '',
    '# Cut what doesn’t help',
    '- ' + WORDS[0] + ' words → ' + WORDS[1] + ' words',
    '- About ' + SECS[0] + ' s → ' + SECS[1] + ' s to read (' + WPM + ' words/min)',
    '',
    '# Before you send',
    '- Reread it as the reader',
    '- One topic per email',
    '- Docs: summary first, clear headings'
  ];
  var wcAt = finder(wcCode, 'writing-clearly');
  var SUBJ = ['Update', 'Decision by Thu: logging vendor A or B?'];
  var P = function (t, c) { return '<p' + (c ? ' class="' + c + '"' : '') + '>' + t + '</p>'; };
  var ASK = 'Could you pick logging vendor A or B by <b>Thursday 5 pm</b>?';
  var BURIED = 'It would be great if you could let us know which one you prefer, ideally by Thursday,';
  /* the email body at each stage of the rewrite */
  var BODY = [
    P('Hi Ken,') + P('Hope you are well. As you know, the team has been looking at logging vendors for a few weeks now, and we have had several meetings about it. ' +
      'There were many opinions, and we also compared pricing, support and setup. Vendor A is cheaper, at ¥40k a month, but Vendor B has 24/7 support, which matters for night incidents. ' +
      '<mark class="cm2-bury">' + BURIED + '</mark> because our current contract ends on Friday and we need time to sign. Thanks!'),
    P('Hi Ken,') + P(ASK, 'cm2-ask') + P('Hope you are well. As you know, the team has been looking at logging vendors for a few weeks now, and we have had several meetings about it. ' +
      'There were many opinions, and we also compared pricing, support and setup. Vendor A is cheaper, at ¥40k a month, but Vendor B has 24/7 support, which matters for night incidents. Our contract ends on Friday.'),
    P('Hi Ken,') + P(ASK, 'cm2-ask') + P('Our contract ends on Friday, so we must sign this week.') +
      P('We compared pricing, support and setup. A is cheaper (¥40k a month); B has 24/7 support for night incidents.'),
    P('Hi Ken,') + P(ASK, 'cm2-ask') + P('Our contract ends on Friday, so we must sign this week.') +
      '<ul class="cm2-opts"><li><b>A:</b> ¥40k a month, email support</li><li><b>B:</b> ¥55k a month, 24/7 support for night incidents</li></ul>' + P('My pick: <b>B</b>.'),
    P('Hi Ken,') + P(ASK, 'cm2-ask') + P('Our contract ends on Friday, so we must sign this week.') +
      '<ul class="cm2-opts"><li><b>A:</b> ¥40k a month, email support</li><li><b>B:</b> ¥55k a month, 24/7 support for night incidents</li></ul>' + P('My pick: <b>B</b>.') +
      P('Once you reply, <b>I will sign on Friday</b>.', 'cm2-next') + P('Asha')
  ];
  var CHECKS = ['subject says what you need', 'the ask goes first', 'short paragraphs', 'a list for the options', 'next step: who, what, when', 'cut what doesn’t help'];
  var mail = function (a, s, b) {
    a.text('cm2-wc-subj', SUBJ[s]); tone(a, 'cm2-wc-sline', s ? 'green' : 'red');
    a.text('cm2-wc-body', BODY[b]);
  };
  var ticks = function (a, n) {
    CHECKS.forEach(function (c, k) { var r = 'cm2-wc-k' + k; tone(a, r, k < n ? 'green' : 'gray'); a.text('cm2-wc-km' + k, k < n ? '✓' : ''); });
    if (n > 0 && n <= CHECKS.length) a.flash('cm2-wc-k' + (n - 1));
  };
  S.push({
    level: 'mid', id: 'writing-clearly', title: 'Writing Clearly', pillar: 'Writing', file: 'writing-clearly.md',
    tag: 'Emails and docs a busy reader can act on in <b>30 seconds</b>: a clear subject, the ask first, short paragraphs.',
    code: wcCode.join('\n'),
    html:
      I('cm2-wc-mail', 20, 44, '<div class="cm2-mh"><span>To: <b>Ken</b></span><span>From: <b>Asha</b></span></div>' +
        '<div class="cm2-ms red" id="cm2-wc-sline"><i>Subject:</i> <b id="cm2-wc-subj">' + SUBJ[0] + '</b></div>' +
        '<div class="cm2-mb" id="cm2-wc-body"></div>', { w: 440, h: 342, cls: 'cm2-mail hidden' }) +
      I('cm2-wc-chk', 490, 46, '<div class="hd">checklist</div>' + CHECKS.map(function (c, k) {
        return '<div class="cm2-ck gray" id="cm2-wc-k' + k + '"><i id="cm2-wc-km' + k + '"></i>' + c + '</div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('cm2-wc-stats', 490, 286, '<div class="hd">length</div>' +
        '<div class="cm2-kv"><span>before</span><b class="cm2-red">' + WORDS[0] + ' words · ~' + SECS[0] + ' s</b></div>' +
        '<div class="cm2-kv"><span>after</span><b class="cm2-grn">' + WORDS[1] + ' words · ~' + SECS[1] + ' s</b></div>' +
        '<div class="cm2-rnote">reading at ' + WPM + ' words a minute</div>', { w: 290, cls: 'card green hidden' }) +
      I('cm2-wc-tips', 490, 286, '<div class="hd">before you send</div>' +
        '<div class="row"><span class="chip blue">reread as the reader</span><span class="chip purple">one topic per email</span>' +
        '<span class="chip green">docs: summary first</span></div>', { w: 290, cls: 'card gray hidden' }) +
      I('cm2-wc-reply', 238, 300, '<i>Re: Decision by Thu</i>“B. Go ahead, thanks!” <small>Ken · 4 min later</small>', { w: 220, cls: 'cm2-reply green hidden' }) +
      I('cm2-wc-flag', 300, 52, 'the ask is buried', { cls: 'cm2-tag red hidden' }) +
      moral('cm2-wc-moral', 'Lead with the ask, keep it short, make the next step obvious'),
    steps: [
      { line: wcAt('Busy readers skim', 'Write so they can act'), say: 'Busy readers <b>skim</b>. This email makes Ken read everything to find out what Asha needs.', run: function (a) {
        a.show('cm2-wc-mail cm2-wc-chk cm2-wc-flag'); a.hide('cm2-wc-stats cm2-wc-tips cm2-wc-reply');
        mail(a, 0, 0); ticks(a, 0); a.flash('cm2-wc-flag', 'shake');
      }, wait: 3400 },
      { line: wcAt('# Subject line', '✗ “Update”', '✓ “Decision by Thu'), say: 'Subject line: say the topic <b>and</b> what you need. “Update” tells Ken nothing.', run: function (a) {
        a.show('cm2-wc-flag'); mail(a, 1, 0); ticks(a, 1); a.flash('cm2-wc-sline');
      }, wait: 3200 },
      { line: wcAt('# The ask goes first', '- First line', '- Then the background'), say: 'Put the <b>ask first</b>: what you need, from whom, by when. Background comes after.', run: function (a) {
        a.hide('cm2-wc-flag'); mail(a, 1, 1); ticks(a, 2);
      }, wait: 3200 },
      { line: wcAt('- One idea per paragraph', '- White space'), say: '<b>Short paragraphs</b>, one idea each. White space makes the email easy to skim.', run: function (a) {
        a.hide('cm2-wc-flag'); mail(a, 1, 2); ticks(a, 3);
      }, wait: 3000 },
      { line: wcAt('- Bullets for choices'), say: 'Options go in a <b>list</b>, side by side, plus a recommendation. Ken can compare at a glance.', run: function (a) {
        a.hide('cm2-wc-flag'); mail(a, 1, 3); ticks(a, 4);
      }, wait: 3200 },
      { line: wcAt('- Who does what'), say: 'Make the <b>next step</b> clear: who does what, by when. Ken knows exactly what his reply triggers.', run: function (a) {
        a.hide('cm2-wc-flag'); mail(a, 1, 4); ticks(a, 5);
      }, wait: 3200 },
      { line: wcAt('# Cut what', '- ' + WORDS[0] + ' words', '- About'), say: 'Cutting: <b>' + WORDS[0] + ' → ' + WORDS[1] + ' words</b>, about ' + SECS[0] + ' s → ' + SECS[1] + ' s to read, and nothing useful lost.', run: function (a) {
        a.hide('cm2-wc-flag cm2-wc-tips'); mail(a, 1, 4); ticks(a, 6); a.show('cm2-wc-stats'); a.flash('cm2-wc-stats');
      }, wait: 3400 },
      { line: wcAt('- Reread it', '- One topic', '- Docs: summary'), say: 'Before sending, <b>reread as the reader</b>. One topic per email. Docs work the same: summary first.', run: function (a) {
        a.hide('cm2-wc-flag cm2-wc-stats'); mail(a, 1, 4); ticks(a, 6); a.show('cm2-wc-tips'); a.flash('cm2-wc-tips');
      }, wait: 3400 },
      { line: wcAt('Write so they can act'), say: 'Ken replies in four minutes. Clear writing gets <b>faster</b> decisions.', run: function (a) {
        a.hide('cm2-wc-flag cm2-wc-stats cm2-wc-tips'); mail(a, 1, 4); ticks(a, 6);
        a.show('cm2-wc-reply'); a.flash('cm2-wc-reply'); a.show('cm2-wc-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'persuasion': {
      facts: [
        ['Ethos', 'credibility: experience, track record, honesty about limits. Often earned before you speak'],
        ['Logos', 'reasons and evidence: data, examples, a clear chain from problem to proposal'],
        ['Pathos', 'feelings and values: why it matters to <b>this</b> person, not only to you'],
        ['Cialdini', 'Influence (1984): reciprocity, commitment & consistency, social proof, authority, liking, scarcity; unity added in Pre-Suasion (2016)'],
        ['Persuasion vs manipulation', 'persuasion gives true reasons the other person can check; manipulation hides the method or the facts']
      ],
      pitfalls: [
        'All logic, no feeling: a strong spreadsheet nobody cares about.',
        'All feeling, no evidence: it works once, then people stop trusting your stories.',
        'Fake urgency, fake popularity or borrowed authority: if found out, trust is lost for a long time.',
        'Arguing for what <b>you</b> want without asking what the other person needs.'
      ],
      uses: [
        'Asking for budget, people or time.',
        'Proposing a process change to your team.',
        'Getting a stakeholder to agree to a pilot instead of a big commitment.',
        'Writing the “why” section of a proposal.'
      ],
      interview: [
        { q: 'How would you convince a sceptical manager to try a new tool?', a: 'Build credibility (what I have seen first-hand), bring evidence (numbers, other teams’ results), link it to what they care about, and lower the risk with a small, time-boxed pilot I run myself.' },
        { q: 'Where is the line between persuasion and manipulation?', a: 'Use the integrity test: are all my claims true, is it good for them too, and would I be comfortable if they saw exactly how I made my case? If any answer is no, it is manipulation.' }
      ]
    },
    'presenting': {
      facts: [
        ['One idea per slide', 'a slide title that is a full sentence (the “assertion”) plus one supporting visual is easier to follow than a list of bullets'],
        ['Split attention', 'people struggle to read dense text and listen at the same time; dense slides compete with the speaker'],
        ['Signposting', 'short phrases like “Second…” or “To sum up…” tell listeners where they are'],
        ['Rule of three', 'three points are easy to remember and easy to signpost'],
        ['Rehearsal', 'saying it out loud, timed, finds problems that reading silently misses']
      ],
      pitfalls: [
        'Reading the slides aloud.',
        'Starting with background and only reaching the point at the end.',
        'Running over time by speaking faster instead of cutting content.',
        'Ending on “Any questions?” with no clear ask or next step.'
      ],
      uses: [
        'Team updates and demos.',
        'Asking leadership for a decision or budget.',
        'Conference or meetup talks.',
        'Online presentations: even more need for one idea per slide and clear signposting.'
      ],
      interview: [
        { q: 'You have 10 minutes to present a project result to leadership. How do you structure it?', a: 'One minute opening with why it matters and the bottom line, three points of about two and a half minutes each with signposts, and a close with a recap and one clear ask. Rehearse out loud to fit the slot.' },
        { q: 'Your rehearsal runs 3 minutes over. What do you do?', a: 'Cut content, not speed: remove the weakest point or detail, move backup data to an appendix, and rehearse again with a timer.' }
      ]
    },
    'writing-clearly': {
      facts: [
        ['BLUF', '“bottom line up front”: lead with the conclusion or the ask, then the detail'],
        ['Subject line', 'the topic plus what you need and by when, e.g. “Decision by Thu: vendor A or B?”'],
        ['Skimming', 'readers often scan the first lines, headings and lists before deciding to read the rest'],
        ['Reading speed', 'roughly 200–250 words a minute for most adult readers: shorter text gets read'],
        ['One topic', 'one email per topic makes replies, search and forwarding easier']
      ],
      pitfalls: [
        'Burying the request in the last paragraph.',
        'Vague subjects like “Update”, “Question” or “Hi”.',
        'A wall of text with several topics mixed together.',
        'No deadline or owner, so nothing happens.'
      ],
      uses: [
        'Emails asking for a decision, approval or information.',
        'Status updates: summary first, details after.',
        'Design docs and proposals: a summary section at the top.',
        'Chat messages: the same rules work, even shorter.'
      ],
      interview: [
        { q: 'You need a quick decision from a busy director by email. How do you write it?', a: 'A subject with the decision and deadline, the ask in the first line, the options in a short list with my recommendation, and the next step once they reply. Under 100 words if I can.' },
        { q: 'How do you make a long design doc easy to use?', a: 'A short summary at the top (problem, proposal, decision needed), clear headings, short paragraphs, lists and tables for comparisons, and detail moved to an appendix.' }
      ]
    }
  });
})();
