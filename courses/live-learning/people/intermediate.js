/* Managing People track — Intermediate lessons (level 'mid'): practical manager skills.
 * Listening in a 1:1, structured hiring interviews, fair performance reviews, recognition.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback.
 * Reuses the track's figure / bubble / meter look (pp-* in track.css); new visuals: intermediate.css (dpp-m-*). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var r1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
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

  /* ---- a person (same figure as the core lessons): head, body, eyes, three mouths, optional tie ---- */
  var FIG = '<svg class="pp-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pp-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="pp-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="pp-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pp-eye" cx="27" cy="18.5" r="1.8"/><circle class="pp-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pp-mo pp-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pp-mo pp-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pp-mo pp-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'pp-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'pp-hap pp-sad'); if (m) a.add(id, 'pp-' + m); };
  /* speech bubble; tail: l / r (pointing left / right), bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'pp-bub pp-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  var meter = function (id, label, t) {
    return '<div class="pp-mrow ' + t + '"><span>' + label + '</span><span class="pp-track"><i id="' + id + '"></i></span><b id="' + id + '-v">–</b></div>';
  };
  var setM = function (a, id, pct, txt) { a.css(id, 'width', pct + '%'); a.text(id + '-v', txt); };
  /* a checklist: items before k are done, item k is current, later ones hidden */
  var progress = function (a, pre, n, k) {
    range(n).forEach(function (j) {
      a.rm(pre + j, 'pp-done dpp-m-now');
      if (j < k) { a.show(pre + j); a.add(pre + j, 'pp-done'); }
      else if (j === k) { a.show(pre + j); a.add(pre + j, 'dpp-m-now'); }
      else a.hide(pre + j);
    });
  };

  var S = [];

  /* ======================= 1. Listening in a 1:1 ======================= */
  var alCode = [
    '# Listening in a 1:1 (manager skill)',
    'Goal: understand first, then act',
    '',
    '# Notice the gap',
    'Words: “It’s fine. Just busy.”',
    'Signals: short answers, flat voice, eyes down',
    '',
    '# Trap: fixing too early',
    '✗ “Just prioritise better!”',
    '  (advice before you know the problem)',
    '',
    '# Five listening moves',
    '1. Get curious: “Tell me more about busy.”',
    '2. Reflect the content in your own words',
    '3. Name the feeling, as a question',
    '4. Ask one open question, then pause',
    '5. Summarise and check: “Did I get that right?”',
    '',
    '# Then act together',
    '- Agree actions: an owner and a date each',
    '',
    '# Check yourself after the 1:1',
    '- Talk share: aim for under half',
    '- Open questions, reflections, fixes'
  ];
  var alAt = finder(alCode, 'active-listening');
  var AL_MOVES = ['Notice the gap', 'Hold the fix, get curious', 'Reflect the content', 'Name the feeling', 'Ask, then pause', 'Summarise and check', 'Agree actions'];
  /* two versions of the same 1:1: [who, seconds talking, what kind of turn] */
  var AL_BEFORE = [['ana', 10, ''], ['leo', 45, 'fix'], ['ana', 8, ''], ['leo', 60, 'interrupt'], ['ana', 12, ''], ['leo', 30, 'fix']];
  var AL_AFTER = [['leo', 15, 'open'], ['ana', 40, ''], ['leo', 12, 'reflect'], ['ana', 70, ''], ['leo', 10, 'feel'], ['ana', 55, ''],
    ['leo', 20, 'open'], ['ana', 25, ''], ['leo', 18, 'summary']];
  var alSecs = function (t, who) { return sum(t.filter(function (x) { return x[0] === who; }).map(function (x) { return x[1]; })); };
  var alShare = function (t) { var l = alSecs(t, 'leo'); return Math.round(100 * l / (l + alSecs(t, 'ana'))); };
  var alCount = function (t, kinds) { return t.filter(function (x) { return kinds.indexOf(x[2]) !== -1; }).length; };
  var AL_ROWS = [
    ['Leo’s talk share', function (t) { return alShare(t) + '%'; }],
    ['open questions', function (t) { return String(alCount(t, ['open'])); }],
    ['reflections', function (t) { return String(alCount(t, ['reflect', 'feel', 'summary'])); }],
    ['fixes + interruptions', function (t) { return String(alCount(t, ['fix', 'interrupt'])); }]
  ];
  var AL_B = AL_ROWS.map(function (r) { return r[1](AL_BEFORE); }), AL_A = AL_ROWS.map(function (r) { return r[1](AL_AFTER); });
  if (AL_B.join() !== '82%,0,0,3' || AL_A.join() !== '28%,2,3,0') throw new Error('active-listening: data');
  var alTalk = function (a, leo) {
    a.css('dpp-m-al-tl', 'width', leo + '%'); a.css('dpp-m-al-ta', 'width', (100 - leo) + '%');
    a.text('dpp-m-al-tlv', 'Leo ' + leo + '%'); a.text('dpp-m-al-tav', 'Ana ' + (100 - leo) + '%');
  };
  var alTag = function (a, text, t) { a.show('dpp-m-al-tag'); a.text('dpp-m-al-tag', text); tone(a, 'dpp-m-al-tag', t); };
  var AL_SIL = 6;
  S.push({
    level: 'mid', id: 'active-listening', title: 'Listening in a 1:1', pillar: 'Listening', file: 'listening-1on1.md',
    tag: 'Hold back the quick fix: <b>reflect, name the feeling, ask and pause</b>, check you understood, then act together.',
    code: alCode.join('\n'),
    html:
      I('dpp-m-al-sig', 24, 44, '<div class="hd">Ana says</div><div class="dpp-m-quote">“It’s fine. Just busy.”</div>' +
        '<div class="hd">…but Ana shows</div><div class="row"><span class="chip amber">short answers</span>' +
        '<span class="chip amber">flat voice</span><span class="chip amber">eyes down</span></div>', { w: 440, cls: 'card amber hidden' }) +
      I('dpp-m-al-act', 24, 44, '<div class="hd">agreed actions · shared notes</div>' +
        '<div class="pp-li blue">☐ <b>Leo</b>: take Ana off on-call for 2 weeks · Fri</div>' +
        '<div class="pp-li green">☐ <b>Ana</b>: list what can wait until after the release · Wed</div>', { w: 440, cls: 'card green hidden' }) +
      fig('dpp-m-al-leo', 24, 214, 'Leo', 'manager', 'blue pp-mgr hidden') +
      fig('dpp-m-al-ana', 400, 270, 'Ana', 'engineer', 'green hidden') +
      bub('dpp-m-al-bl', 100, 214, 220, 'l', 'blue') +
      bub('dpp-m-al-ba', 170, 272, 216, 'r', 'green') +
      I('dpp-m-al-tag', 376, 240, '', { w: 112, cls: 'pp-tag gray hidden' }) +
      I('dpp-m-al-tt', 24, 352, 'talk time', { cls: 'pp-title hidden' }) +
      I('dpp-m-al-talk', 110, 348, '<div class="pp-split"><i id="dpp-m-al-tl" class="blue" style="width:50%"></i><i id="dpp-m-al-ta" class="green" style="width:50%"></i></div>' +
        '<div class="pp-splitl"><span id="dpp-m-al-tlv" style="color:var(--blue)">Leo 50%</span><span id="dpp-m-al-tav" style="color:var(--green)">Ana 50%</span></div>',
        { w: 240, cls: 'hidden' }) +
      I('dpp-m-al-mv', 490, 44, '<div class="hd">Leo’s listening moves</div>' +
        AL_MOVES.map(function (t, k) { return '<div class="pp-li blue hidden" id="dpp-m-al-m' + k + '">' + (k + 1) + '. ' + t + '</div>'; }).join(''),
        { w: 290, cls: 'card blue hidden' }) +
      I('dpp-m-al-sil', 490, 316, '<div class="hd">pause · let the silence work</div><div class="dpp-m-sil">' +
        range(AL_SIL).map(function (k) { return '<i id="dpp-m-al-s' + k + '">' + (k + 1) + 's</i>'; }).join('') + '</div>',
        { w: 290, cls: 'card purple hidden' }) +
      I('dpp-m-al-sc', 490, 44, '<div class="hd">after the 1:1 · self-check</div>' +
        '<div class="dpp-m-tb dpp-m-th"><span></span><b>before</b><b>after</b></div>' +
        AL_ROWS.map(function (r, k) {
          return '<div class="dpp-m-tb"><span>' + r[0] + '</span><b class="red">' + AL_B[k] + '</b><b class="green">' + AL_A[k] + '</b></div>';
        }).join(''), { w: 290, cls: 'card purple hidden' }) +
      moral('dpp-m-al-moral', 'Understand first: reflect, ask, pause, check — then act together'),
    steps: [
      { line: alAt('Words:', 'Signals:'), say: 'Ana says “fine”, but her <b>signals</b> say something else. A good listener notices the gap.', run: function (a) {
        a.show('dpp-m-al-sig dpp-m-al-leo dpp-m-al-ana dpp-m-al-mv'); a.hide('dpp-m-al-bl');
        talk(a, 'dpp-m-al-ba', '“It’s fine. Just busy.”'); mood(a, 'dpp-m-al-ana', null); alTag(a, 'guarded', 'amber');
        progress(a, 'dpp-m-al-m', AL_MOVES.length, 0);
      }, wait: 3000 },
      { line: alAt('# Trap', '✗ “Just', '(advice before'), say: 'Trap: Leo jumps to <b>advice</b> before he knows the problem. Ana closes up, and Leo does most of the talking.', run: function (a) {
        talk(a, 'dpp-m-al-bl', '“Just prioritise better. Try time-blocking!”');
        a.later(600, function () { talk(a, 'dpp-m-al-ba', '“…Sure. OK.”'); mood(a, 'dpp-m-al-ana', 'sad'); alTag(a, 'closed', 'red'); });
        a.show('dpp-m-al-tt dpp-m-al-talk'); alTalk(a, alShare(AL_BEFORE));
      }, wait: 3200 },
      { line: alAt('1. Get curious'), say: 'Rewind. Leo <b>holds the fix</b> and gets curious about the word “busy”.', run: function (a) {
        mood(a, 'dpp-m-al-ana', null); alTag(a, 'guarded', 'amber'); progress(a, 'dpp-m-al-m', AL_MOVES.length, 1);
        talk(a, 'dpp-m-al-bl', '“Tell me more about busy.”');
        a.later(600, function () { talk(a, 'dpp-m-al-ba', '“The release and the support rota hit the same week.”'); });
      }, wait: 3000 },
      { line: alAt('2. Reflect'), say: '<b>Reflect</b> the content in your own words. It shows you heard, and lets Ana correct you.', run: function (a) {
        progress(a, 'dpp-m-al-m', AL_MOVES.length, 2);
        talk(a, 'dpp-m-al-bl', '“So the release and on-call both landed on you this week.”');
        a.later(600, function () { talk(a, 'dpp-m-al-ba', '“Yes. Both at once.”'); });
      }, wait: 3000 },
      { line: alAt('3. Name the feeling'), say: '<b>Name the feeling</b> as a question, not a verdict. Ana can say yes or no, and she opens up.', run: function (a) {
        progress(a, 'dpp-m-al-m', AL_MOVES.length, 3);
        talk(a, 'dpp-m-al-bl', '“That sounds stressful. Is it?”');
        a.later(600, function () { talk(a, 'dpp-m-al-ba', '“Honestly, I’m worried I’m dropping things.”'); alTag(a, 'opening up', 'blue'); });
      }, wait: 3200 },
      { line: alAt('4. Ask one open'), say: 'Ask <b>one open question</b>, then stay quiet. A few seconds of silence gives Ana room to find the real issue.', run: function (a) {
        progress(a, 'dpp-m-al-m', AL_MOVES.length, 4); a.hide('dpp-m-al-ba'); a.show('dpp-m-al-sil');
        talk(a, 'dpp-m-al-bl', '“What’s the hardest part?”');
        range(AL_SIL).forEach(function (k) { a.rm('dpp-m-al-s' + k, 'dpp-m-on'); a.later(300 + k * 250, function () { a.add('dpp-m-al-s' + k, 'dpp-m-on'); }); });
        a.later(300 + AL_SIL * 250, function () { talk(a, 'dpp-m-al-ba', '“The on-call nights. I can’t focus the next day.”'); });
        alTalk(a, alShare(AL_AFTER));
      }, wait: 3600 },
      { line: alAt('5. Summarise'), say: '<b>Summarise and check</b>. Now both know the real problem: on-call nights, not time management.', run: function (a) {
        progress(a, 'dpp-m-al-m', AL_MOVES.length, 5); a.hide('dpp-m-al-sil');
        talk(a, 'dpp-m-al-bl', '“So on-call nights hurt your focus. Did I get that right?”');
        a.later(700, function () { talk(a, 'dpp-m-al-ba', '“Exactly.”'); mood(a, 'dpp-m-al-ana', 'hap'); alTag(a, 'understood', 'green'); });
      }, wait: 3200 },
      { line: alAt('# Then act', '- Agree actions'), say: 'Only now do they <b>act</b>: each action has an owner and a date in the shared notes.', run: function (a) {
        progress(a, 'dpp-m-al-m', AL_MOVES.length, 6); a.hide('dpp-m-al-sig dpp-m-al-bl dpp-m-al-ba');
        a.show('dpp-m-al-act'); mood(a, 'dpp-m-al-ana', 'hap'); mood(a, 'dpp-m-al-leo', 'hap'); alTag(a, 'understood', 'green');
      }, wait: 3000 },
      { line: alAt('- Talk share', '- Open questions'), say: 'A quick self-check: Leo’s talk share fell from <b>' + AL_B[0] + '</b> to <b>' + AL_A[0] + '</b>, with more questions and no fixes.', run: function (a) {
        a.hide('dpp-m-al-mv'); a.show('dpp-m-al-sc'); a.show('dpp-m-al-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Structured Hiring Interviews ======================= */
  var hiCode = [
    '# Structured hiring interviews',
    'Goal: predict job performance, fairly',
    '',
    '# Trap: the unstructured chat',
    '✗ “Great chat. We both love cycling!”',
    '  (similarity and first-impression bias)',
    '',
    '# 1. Start from the role',
    '- 4 competencies the job really needs',
    '',
    '# 2. Same questions for every candidate',
    '- Past behaviour: “Tell me about a time…”',
    '- Probe: “What did you do? What happened?”',
    '',
    '# 3. Score with an anchored scale',
    '1 = no example · 2 = vague example',
    '3 = clear example, own actions',
    '4 = clear, own actions, measured result',
    '- Score each answer right after, with notes',
    '',
    '# 4. Debrief without anchoring',
    '- Each interviewer submits scores first',
    '- Then discuss the biggest gaps, with evidence',
    '- Decide on the scorecard, not the mood'
  ];
  var hiAt = finder(hiCode, 'hiring-interviews');
  var HI_COMP = ['Problem solving', 'Ownership', 'Teamwork', 'Communication'];
  var HI_Q = ['Tell me about a hard problem you solved.', 'Tell me about a mistake you owned.', 'Tell me about a disagreement in a team.', 'Tell me about explaining something complex.'];
  var HI_SCALE = [['1', 'no example', 'red'], ['2', 'vague example', 'amber'], ['3', 'clear example, own actions', 'blue'], ['4', '… plus a measured result', 'green']];
  var HI_WHO = ['Leo', 'Mia', 'Joe'];
  /* scores[competency][interviewer], on the 1–4 scale */
  var HI_SC = {
    ken: [[3, 2, 3], [2, 2, 1], [3, 3, 3], [4, 4, 3]],
    rina: [[4, 3, 4], [3, 4, 3], [3, 3, 3], [3, 2, 3]]
  };
  var hiCell = function (c, k) { return r1(sum(HI_SC[c][k]) / HI_WHO.length); };
  var hiAll = function (c) { var all = []; HI_SC[c].forEach(function (row) { all = all.concat(row); }); return all; };
  var hiTot = function (c) { return r1(sum(hiAll(c)) / hiAll(c).length); };
  var hiBy = function (c, w) { return r1(sum(HI_SC[c].map(function (row) { return row[w]; })) / HI_COMP.length); };
  if (hiTot('ken') !== '2.8' || hiTot('rina') !== '3.2' || hiCell('ken', 3) !== '3.7' || hiCell('rina', 0) !== '3.7' ||
      HI_WHO.map(function (w, k) { return hiBy('ken', k) + '/' + hiBy('rina', k); }).join() !== '3.0/3.3,2.8/3.0,2.5/3.3') throw new Error('hiring-interviews: data');
  var hiFill = function (a, c, on) {
    range(HI_COMP.length).forEach(function (k) { a.text('dpp-m-hi-' + c + k, on ? hiCell(c, k) : '–'); });
    a.text('dpp-m-hi-' + c + 't', '–');
  };
  var hiCand = function (a, c) {
    if (c === 'ken') { a.show('dpp-m-hi-ken'); a.hide('dpp-m-hi-rina'); } else { a.show('dpp-m-hi-rina'); a.hide('dpp-m-hi-ken'); }
  };
  var hiCards = function (a, show) { a.hide('dpp-m-hi-gut dpp-m-hi-comp dpp-m-hi-qs dpp-m-hi-sca'); if (show) a.show(show); };
  S.push({
    level: 'mid', id: 'hiring-interviews', title: 'Structured Hiring Interviews', pillar: 'Hiring', file: 'hiring.md',
    tag: 'Same job-based questions for everyone, an <b>anchored scorecard</b>, and scores locked in before the debrief.',
    code: hiCode.join('\n'),
    html:
      I('dpp-m-hi-gut', 24, 44, '<div class="hd">Leo’s gut feel after 45 min</div><div class="dpp-m-quote">“Hire Ken. Great energy!”</div>' +
        '<div class="row"><span class="chip red">similar hobby</span><span class="chip red">first impression</span><span class="chip red">no evidence</span></div>',
        { w: 400, cls: 'card red hidden' }) +
      I('dpp-m-hi-comp', 24, 44, '<div class="hd">the role · backend engineer</div>' +
        HI_COMP.map(function (t, k) { return '<div class="pp-li blue hidden" id="dpp-m-hi-c' + k + '"><b>' + (k + 1) + '</b> · ' + t + '</div>'; }).join(''),
        { w: 400, cls: 'card blue hidden' }) +
      I('dpp-m-hi-qs', 24, 44, '<div class="hd">same questions, same order</div>' +
        HI_Q.map(function (t, k) { return '<div class="pp-li purple" id="dpp-m-hi-q' + k + '"><b>Q' + (k + 1) + '</b> ' + t + '</div>'; }).join(''),
        { w: 400, cls: 'card purple hidden' }) +
      I('dpp-m-hi-sca', 24, 44, '<div class="hd">anchored scale · every answer</div>' +
        HI_SCALE.map(function (s) { return '<div class="dpp-m-band ' + s[2] + '"><i>' + s[0] + '</i><span>' + s[1] + '</span></div>'; }).join(''),
        { w: 400, cls: 'card green hidden' }) +
      fig('dpp-m-hi-leo', 36, 262, 'Leo', 'hiring manager', 'blue pp-mgr hidden') +
      fig('dpp-m-hi-ken', 330, 262, 'Ken', 'candidate', 'amber hidden') +
      fig('dpp-m-hi-rina', 330, 262, 'Rina', 'candidate', 'purple hidden') +
      bub('dpp-m-hi-bl', 112, 236, 210, 'l', 'blue') +
      bub('dpp-m-hi-bc', 116, 300, 204, 'r', 'amber') +
      I('dpp-m-hi-sc', 440, 44, '<div class="dpp-m-tb dpp-m-th"><span>scorecard · avg of 3</span><b>Ken</b><b>Rina</b></div>' +
        HI_COMP.map(function (t, k) {
          return '<div class="dpp-m-tb"><span>' + t + '</span><b id="dpp-m-hi-ken' + k + '">–</b><b id="dpp-m-hi-rina' + k + '">–</b></div>';
        }).join('') +
        '<div class="dpp-m-tb dpp-m-tt"><span>overall</span><b id="dpp-m-hi-kent">–</b><b id="dpp-m-hi-rinat">–</b></div>',
        { w: 340, cls: 'card gray hidden' }) +
      I('dpp-m-hi-ind', 440, 272, '<div class="hd">scores in before anyone talks</div>' +
        HI_WHO.map(function (w, k) {
          return '<div class="dpp-m-tb dpp-m-lk hidden" id="dpp-m-hi-w' + k + '"><span>🔒 ' + w + '</span><b>' + hiBy('ken', k) + '</b><b>' + hiBy('rina', k) + '</b></div>';
        }).join(''), { w: 340, cls: 'card amber hidden' }) +
      I('dpp-m-hi-dec', 440, 272, '<div class="hd">debrief decision</div>' +
        '<div class="pp-li green"><b>Offer Rina</b>: stronger problem solving, ownership</div>' +
        '<div class="pp-li blue"><b>Ken</b>: strong communication, as the chat showed</div>', { w: 340, cls: 'card green hidden dpp-m-wrap' }) +
      moral('dpp-m-hi-moral', 'Same questions, anchored scores, independent votes — then decide'),
    steps: [
      { line: hiAt('✗ “Great chat', '(similarity'), say: 'An unstructured chat feels great, but Leo’s “yes” comes from a shared hobby and a <b>first impression</b>.', run: function (a) {
        hiCards(a, 'dpp-m-hi-gut'); a.show('dpp-m-hi-leo'); hiCand(a, 'ken'); mood(a, 'dpp-m-hi-ken', 'hap'); mood(a, 'dpp-m-hi-leo', 'hap');
        talk(a, 'dpp-m-hi-bl', '“You cycle too? Me too!”');
        a.later(600, function () { talk(a, 'dpp-m-hi-bc', '“Every weekend!”'); tone(a, 'dpp-m-hi-bc', 'amber'); });
      }, wait: 3200 },
      { line: hiAt('# 1. Start', '- 4 competencies'), say: 'Start from the <b>role</b>: name the few competencies this job really needs, before meeting anyone.', run: function (a) {
        hiCards(a, 'dpp-m-hi-comp'); a.hide('dpp-m-hi-bl dpp-m-hi-bc'); mood(a, 'dpp-m-hi-ken', null); mood(a, 'dpp-m-hi-leo', null);
        a.show('dpp-m-hi-sc'); hiFill(a, 'ken', false); hiFill(a, 'rina', false);
        range(HI_COMP.length).forEach(function (k) { a.later(k * 220, function () { a.show('dpp-m-hi-c' + k); }); });
      }, wait: 3000 },
      { line: hiAt('# 2. Same', '- Past behaviour'), say: 'One <b>past-behaviour question</b> per competency, asked the same way to every candidate.', run: function (a) {
        hiCards(a, 'dpp-m-hi-qs'); a.hide('dpp-m-hi-bc');
        talk(a, 'dpp-m-hi-bl', '“Tell me about a hard problem you solved.”');
      }, wait: 3000 },
      { line: hiAt('- Probe'), say: 'A vague “we” answer gets a <b>probe</b>: what did <i>you</i> do, and what happened?', run: function (a) {
        hiCards(a, 'dpp-m-hi-qs');
        talk(a, 'dpp-m-hi-bc', '“We fixed it as a team.”'); tone(a, 'dpp-m-hi-bc', 'amber');
        a.later(700, function () { talk(a, 'dpp-m-hi-bl', '“What did you do, exactly? What was the result?”'); });
      }, wait: 3200 },
      { line: hiAt('# 3. Score', '1 = no', '3 = clear', '4 = clear'), say: 'Each score has an <b>anchor</b>: a written description, so “3” means the same to every interviewer.', run: function (a) {
        hiCards(a, 'dpp-m-hi-sca'); a.hide('dpp-m-hi-bl dpp-m-hi-bc');
      }, wait: 3000 },
      { line: hiAt('- Score each'), say: 'Score each answer <b>right after</b> it, with a note. Ken’s column fills in: strong on communication, weak on ownership.', run: function (a) {
        hiCards(a, 'dpp-m-hi-sca'); hiCand(a, 'ken'); hiFill(a, 'ken', true); hiFill(a, 'rina', false); a.flash('dpp-m-hi-sc');
      }, wait: 3000 },
      { line: hiAt('- Past behaviour', '- Score each'), say: 'Rina gets the <b>same four questions</b>. Quieter in small talk, but her answers carry clear actions and results.', run: function (a) {
        hiCand(a, 'rina'); hiFill(a, 'ken', true); hiFill(a, 'rina', true); a.flash('dpp-m-hi-sc');
        talk(a, 'dpp-m-hi-bc', '“I traced it to a cache bug and cut errors by 90%.”'); tone(a, 'dpp-m-hi-bc', 'purple');
      }, wait: 3200 },
      { line: hiAt('# 4. Debrief', '- Each interviewer'), say: 'Before the debrief, all three interviewers <b>submit their scores</b>, so the loudest voice cannot anchor the rest.', run: function (a) {
        a.hide('dpp-m-hi-bc dpp-m-hi-dec'); a.show('dpp-m-hi-ind');
        range(HI_WHO.length).forEach(function (k) { a.later(k * 300, function () { a.show('dpp-m-hi-w' + k); }); });
      }, wait: 3200 },
      { line: hiAt('- Then discuss', '- Decide on'), say: 'Overall: Ken <b>' + hiTot('ken') + '</b>, Rina <b>' + hiTot('rina') + '</b>. The team decides on evidence, not on the best chat.', run: function (a) {
        a.hide('dpp-m-hi-ind dpp-m-hi-bc'); a.show('dpp-m-hi-dec');
        a.set('dpp-m-hi-kent', hiTot('ken')); a.set('dpp-m-hi-rinat', hiTot('rina')); a.add('dpp-m-hi-rinat', 'dpp-m-win');
        mood(a, 'dpp-m-hi-rina', 'hap'); a.show('dpp-m-hi-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Fair Performance Reviews ======================= */
  var prCode = [
    '# Fair performance reviews',
    'Rate the whole year, on evidence',
    '',
    '# Trap: recency bias',
    '✗ Rating from the last 6 weeks only',
    '  (one late launch in November)',
    '',
    '# 1. Keep an evidence log all year',
    '- One short note a month: what happened',
    '',
    '# 2. Rate “what” against the goals',
    '- Average goal achievement → the scale',
    'Below 70% → 1 · Below expectations',
    '70–89% → 2 · Partly meets',
    '90–109% → 3 · Meets',
    '110% and up → 4 · Exceeds',
    '',
    '# 3. Calibrate across managers',
    '- Compare ratings and evidence side by side',
    '- Correct lenient and harsh raters',
    '',
    '# 4. No surprises in the review',
    '- Every issue was raised when it happened',
    '- Their self-review first, then yours',
    '- End with 2 growth goals for next year'
  ];
  var prAt = finder(prCode, 'performance-reviews');
  var PR_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var PR_LOG = ['green', 'green', 'amber', 'green', 'green', 'green', 'green', 'green', 'green', 'green', 'red', 'amber'];
  var PR_MEM = [10, 11];   /* what memory alone keeps: the last two months */
  var PR_POS = PR_LOG.filter(function (t) { return t === 'green'; }).length;
  var PR_GOALS = [['Ship the mobile app', 100], ['Cut support tickets', 95], ['Mentor 2 juniors', 120], ['Launch billing v2', 70]];
  var PR_AVG = Math.round(sum(PR_GOALS.map(function (g) { return g[1]; })) / PR_GOALS.length);
  var PR_BANDS = [[0, '1 · Below expectations', 'red'], [70, '2 · Partly meets', 'amber'], [90, '3 · Meets', 'blue'], [110, '4 · Exceeds', 'green']];
  var prBand = function (pct) { var b = 0; PR_BANDS.forEach(function (x, k) { if (pct >= x[0]) b = k; }); return b; };
  var PR_DRAFT = prBand(PR_GOALS[3][1]);   /* memory sees only the late billing launch */
  var PR_FAIR = prBand(PR_AVG);
  /* calibration: two managers' ratings for their three people, before and after comparing evidence */
  var PR_CAL = [['Leo', [4, 4, 4], [3, 4, 3]], ['Mia', [2, 3, 2], [3, 3, 2]]];
  var prMean = function (xs) { return r1(sum(xs) / xs.length); };
  if (PR_POS !== 9 || PR_LOG.length !== 12 || PR_AVG !== 96 || PR_DRAFT !== 1 || PR_FAIR !== 2 ||
      PR_CAL.map(function (m) { return prMean(m[1]) + '>' + prMean(m[2]); }).join() !== '4.0>3.3,2.3>2.7') throw new Error('performance-reviews: data');
  var prX = function (v) { return ((v - 1) / 3 * 100) + '%'; };
  var prCal = function (a, after) {
    PR_CAL.forEach(function (m, i) {
      var xs = after ? m[2] : m[1];
      xs.forEach(function (v, k) { a.css('dpp-m-pr-d' + i + k, 'left', prX(v)); });
      a.text('dpp-m-pr-cm' + i, 'avg ' + prMean(xs));
    });
    a.set('dpp-m-pr-ch', after ? 'calibrated on evidence' : 'first drafts');
  };
  var prRight = function (a, show) { a.hide('dpp-m-pr-goals dpp-m-pr-scale dpp-m-pr-cal dpp-m-pr-agenda'); if (show) a.show(show); };
  var prRate = function (a, b, src) { a.set('dpp-m-pr-rt', PR_BANDS[b][1]); tone(a, 'dpp-m-pr-rt', PR_BANDS[b][2]); a.text('dpp-m-pr-fh', src); };
  S.push({
    level: 'mid', id: 'performance-reviews', title: 'Fair Performance Reviews', pillar: 'Reviews', file: 'reviews.md',
    tag: 'Rate the <b>whole year</b> from an evidence log, map results to a defined scale, calibrate, and never surprise anyone.',
    code: prCode.join('\n'),
    html:
      I('dpp-m-pr-log', 24, 44, '<div class="hd">Ana’s evidence log · one note a month</div><div class="dpp-m-mons">' +
        PR_MON.map(function (m, k) { return '<div class="dpp-m-mon" id="dpp-m-pr-m' + k + '"><span>' + m + '</span><i class="' + PR_LOG[k] + '"></i></div>'; }).join('') +
        '</div>', { w: 752, cls: 'card gray hidden' }) +
      I('dpp-m-pr-form', 24, 156, '<div class="hd" id="dpp-m-pr-fh">draft · from memory</div>' +
        '<div class="field"><i>what · goals</i><b id="dpp-m-pr-wt">–</b></div>' +
        '<div class="field"><i>how · log notes</i><b id="dpp-m-pr-hw">–</b></div>' +
        '<div class="field"><i>rating</i><b id="dpp-m-pr-rt" class="dpp-m-pill">–</b></div>' +
        '<div class="field"><i>surprises</i><b id="dpp-m-pr-su">–</b></div>', { w: 360, cls: 'card blue hidden' }) +
      I('dpp-m-pr-raised', 24, 336, '<span class="chip green">✓ the late launch was discussed in the 1:1 on 14 Nov</span>', { w: 360, cls: 'hidden' }) +
      I('dpp-m-pr-goals', 404, 156, '<div class="hd">“what” · goal achievement</div>' +
        PR_GOALS.map(function (g, k) { return meter('dpp-m-pr-g' + k, g[0], g[1] >= 90 ? 'green' : 'amber'); }).join('') +
        '<div class="dpp-m-res" id="dpp-m-pr-avg">average: –</div>', { w: 372, cls: 'card green hidden dpp-m-wide' }) +
      I('dpp-m-pr-scale', 404, 156, '<div class="hd">rating scale · defined in advance</div>' +
        PR_BANDS.map(function (b, k) {
          return '<div class="dpp-m-band ' + b[2] + '" id="dpp-m-pr-b' + k + '"><i>' + (k === 0 ? '&lt;70%' : k === 3 ? '110%+' : b[0] + '–' + (PR_BANDS[k + 1][0] - 1) + '%') + '</i><span>' + b[1] + '</span></div>';
        }).join(''), { w: 372, cls: 'card blue hidden' }) +
      I('dpp-m-pr-cal', 404, 156, '<div class="hd" id="dpp-m-pr-ch">first drafts</div>' +
        '<div class="dpp-m-calax"><span></span><span class="dpp-m-ticks">' + [1, 2, 3, 4].map(function (v) { return '<i style="left:' + prX(v) + '">' + v + '</i>'; }).join('') + '</span><span></span></div>' +
        PR_CAL.map(function (m, i) {
          return '<div class="dpp-m-calrow"><b>' + m[0] + '’s team</b><span class="dpp-m-caltr">' +
            range(3).map(function (k) { return '<i id="dpp-m-pr-d' + i + k + '" style="left:' + prX(m[1][k]) + ';top:' + (4 + k * 7) + 'px"></i>'; }).join('') +
            '</span><em id="dpp-m-pr-cm' + i + '">–</em></div>';
        }).join('') + '<div class="pp-sub">each dot = one person’s rating</div>', { w: 372, cls: 'card purple hidden' }) +
      I('dpp-m-pr-agenda', 404, 156, '<div class="hd">the review meeting</div>' +
        '<div class="pp-li blue"><b>1</b> · Ana’s self-review first</div>' +
        '<div class="pp-li blue"><b>2</b> · Evidence and the rating, no new issues</div>' +
        '<div class="pp-li green"><b>3</b> · Two growth goals for next year</div>', { w: 372, cls: 'card green hidden' }) +
      moral('dpp-m-pr-moral', 'A whole year of evidence, a defined scale, calibration — and no surprises'),
    steps: [
      { line: prAt('# Trap', '✗ Rating', '(one late'), say: 'Writing from memory, Leo recalls only the last weeks: one late launch. Draft rating: <b>' + PR_BANDS[PR_DRAFT][1] + '</b>. That is <b>recency bias</b>.', run: function (a) {
        a.show('dpp-m-pr-log dpp-m-pr-form'); prRight(a, null); a.hide('dpp-m-pr-raised');
        range(12).forEach(function (k) { var mem = PR_MEM.indexOf(k) !== -1; a.rm('dpp-m-pr-m' + k, 'dpp-m-fog dpp-m-mem'); a.add('dpp-m-pr-m' + k, mem ? 'dpp-m-mem' : 'dpp-m-fog'); });
        a.text('dpp-m-pr-wt', 'billing v2 was late'); a.text('dpp-m-pr-hw', '–'); a.text('dpp-m-pr-su', '–');
        prRate(a, PR_DRAFT, 'draft · from memory'); tone(a, 'dpp-m-pr-form', 'red');
      }, wait: 3400 },
      { line: prAt('# 1. Keep', '- One short'), say: 'The <b>evidence log</b> brings back the whole year: ' + PR_POS + ' of 12 monthly notes are positive.', run: function (a) {
        range(12).forEach(function (k) { a.rm('dpp-m-pr-m' + k, 'dpp-m-fog dpp-m-mem'); a.later(k * 90, function () { a.flash('dpp-m-pr-m' + k); }); });
        a.set('dpp-m-pr-hw', PR_POS + ' of 12 notes positive'); tone(a, 'dpp-m-pr-form', 'blue');
      }, wait: 3000 },
      { line: prAt('# 2. Rate', '- Average goal'), say: 'Rate the “what” against the <b>goals</b>: one was late, but the average is ' + PR_AVG + '%.', run: function (a) {
        prRight(a, 'dpp-m-pr-goals');
        PR_GOALS.forEach(function (g, k) { a.later(k * 250, function () { setM(a, 'dpp-m-pr-g' + k, Math.min(100, g[1] / 1.2), g[1] + '%'); }); });
        a.set('dpp-m-pr-avg', 'average: ' + PR_AVG + '%'); a.set('dpp-m-pr-wt', PR_AVG + '% of goals');
      }, wait: 3200 },
      { line: prAt('Below 70%', '70–89%', '90–109%', '110% and up'), say: 'A <b>scale defined in advance</b> turns ' + PR_AVG + '% into <b>' + PR_BANDS[PR_FAIR][1] + '</b>, not a mood.', run: function (a) {
        prRight(a, 'dpp-m-pr-scale');
        range(4).forEach(function (k) { a.rm('dpp-m-pr-b' + k, 'dpp-m-now'); });
        a.add('dpp-m-pr-b' + PR_FAIR, 'dpp-m-now');
        prRate(a, PR_FAIR, 'from evidence');
      }, wait: 3200 },
      { line: prAt('# 3. Calibrate', '- Compare'), say: 'In <b>calibration</b>, managers lay their drafts side by side. Leo rated everyone 4; Mia rates hard.', run: function (a) {
        prRight(a, 'dpp-m-pr-cal'); prCal(a, false);
      }, wait: 3200 },
      { line: prAt('- Correct lenient'), say: 'Comparing evidence pulls both towards the <b>same standard</b>: a 3 in Leo’s team now means a 3 in Mia’s.', run: function (a) {
        prRight(a, 'dpp-m-pr-cal'); prCal(a, true);
      }, wait: 3200 },
      { line: prAt('# 4. No surprises', '- Every issue'), say: '<b>No surprises</b>: the late launch was already discussed in November, so the review only confirms it.', run: function (a) {
        a.show('dpp-m-pr-raised'); a.set('dpp-m-pr-su', 'none'); a.add('dpp-m-pr-m10', 'dpp-m-mem');
      }, wait: 3000 },
      { line: prAt('- Their self-review', '- End with 2'), say: 'In the meeting Ana speaks <b>first</b>, then Leo; it ends looking forward, with two growth goals.', run: function (a) {
        prRight(a, 'dpp-m-pr-agenda'); a.rm('dpp-m-pr-m10', 'dpp-m-mem');
      }, wait: 3000 },
      { say: 'Fair reviews are built all year: <b>log, scale, calibrate</b>, and talk early.', run: function (a) {
        a.hide('dpp-m-pr-raised'); a.show('dpp-m-pr-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Recognition that Lands ======================= */
  var rcCode = [
    '# Recognition that lands',
    'Goal: people see what to repeat',
    '',
    '# Trap: generic praise',
    '✗ “Great job, everyone!”',
    '  (who? for what? nobody can tell)',
    '',
    '# Make it specific',
    '- Name the person and the action',
    '- Say the impact it had',
    '',
    '# Make it timely',
    '- Within days, not at the yearly review',
    '',
    '# Fit the person',
    '- Public shout-out, private note or a new task:',
    '  ask each person what they prefer',
    '',
    '# Make it fair',
    '- Count who you thanked this quarter',
    '- See invisible work: on-call, reviews, docs',
    '- Invite peer thanks, not only yours'
  ];
  var rcAt = finder(rcCode, 'recognition');
  var RC_TEAM = [
    { n: 'Ken', r: 'frontend', t: 'blue', p: 'public' },
    { n: 'Maya', r: 'designer', t: 'purple', p: 'private' },
    { n: 'Tomo', r: 'backend', t: 'green', p: 'new task' },
    { n: 'Sam', r: 'tester', t: 'amber', p: 'public' },
    { n: 'Ana', r: 'on-call', t: 'gray', p: 'private' }
  ];
  /* thanks given per person: Q1 manager only; Q2 manager + peers */
  var RC_Q1 = [7, 5, 3, 1, 0];
  var RC_Q2M = [3, 3, 3, 4, 4], RC_Q2P = [3, 2, 3, 2, 3];
  var RC_Q2 = RC_Q2M.map(function (v, k) { return v + RC_Q2P[k]; });
  var RC_DAYS_B = [30, 21, 14, 45, 21], RC_DAYS_A = [1, 2, 3, 2, 1];
  var median = function (xs) { var s = xs.slice().sort(function (x, y) { return x - y; }); return s[(s.length - 1) / 2]; };
  var rcShare = function (xs) { return Math.round(100 * Math.max.apply(null, xs) / sum(xs)); };
  if (sum(RC_Q1) !== 16 || rcShare(RC_Q1) !== 44 || sum(RC_Q2) !== 30 || rcShare(RC_Q2) !== 23 || sum(RC_Q2P) !== 13 ||
      Math.min.apply(null, RC_Q2) !== 5 || median(RC_DAYS_B) !== 21 || median(RC_DAYS_A) !== 2) throw new Error('recognition: data');
  var RC_MAX = 8;
  var rcFx = function (k) { return 24 + k * 88; };
  var rcBars = function (a, xs, head) {
    a.set('dpp-m-rc-ch', head);
    xs.forEach(function (v, k) { setM(a, 'dpp-m-rc-b' + k, Math.round(v / RC_MAX * 100), String(v)); });
  };
  var rcMsg = function (a, head, quote, t) { a.text('dpp-m-rc-mh', head); a.set('dpp-m-rc-mq', quote); tone(a, 'dpp-m-rc-msg', t); a.show('dpp-m-rc-msg'); };
  var RC_MISS = ['who?', 'for what?', 'so what?'], RC_HAVE = ['✓ person', '✓ action', '✓ impact'];
  var rcChips = function (a, ok) {
    range(3).forEach(function (k) { a.text('dpp-m-rc-c' + k, (ok ? RC_HAVE : RC_MISS)[k]); tone(a, 'dpp-m-rc-c' + k, ok ? 'green' : 'red'); });
  };
  var rcLeft = function (a, show) { a.hide('dpp-m-rc-msg dpp-m-rc-time dpp-m-rc-kudos'); if (show) a.show(show); };
  var rcMoods = function (a, list) { RC_TEAM.forEach(function (p, k) { mood(a, 'dpp-m-rc-f' + k, list[k]); }); };
  S.push({
    level: 'mid', id: 'recognition', title: 'Recognition that Lands', pillar: 'Motivation', file: 'recognition.md',
    tag: 'Thanks that is <b>specific, timely, fitted to the person and fairly spread</b>, including the work nobody sees.',
    code: rcCode.join('\n'),
    html:
      I('dpp-m-rc-msg', 24, 44, '<div class="hd" id="dpp-m-rc-mh">–</div><div class="dpp-m-quote dpp-m-ql" id="dpp-m-rc-mq">–</div><div class="row">' +
        range(3).map(function (k) { return '<span class="chip gray" id="dpp-m-rc-c' + k + '">–</span>'; }).join('') + '</div>', { w: 430, cls: 'card gray hidden' }) +
      I('dpp-m-rc-time', 24, 44, '<div class="hd">days from the act to the thanks (median)</div>' +
        meter('dpp-m-rc-t0', 'before', 'red') + meter('dpp-m-rc-t1', 'now', 'green') +
        '<div class="pp-sub">the sooner, the clearer the link to the action</div>', { w: 430, cls: 'card blue hidden' }) +
      I('dpp-m-rc-kudos', 24, 44, '<div class="hd">#kudos channel · peers thank peers</div>' +
        '<div class="pp-li green"><b>Tomo → Sam</b>: thanks for pairing on the flaky test</div>' +
        '<div class="pp-li purple"><b>Maya → Ana</b>: your runbook saved my on-call night</div>' +
        '<div class="pp-li blue"><b>Sam → Ken</b>: the new error page made testing easy</div>', { w: 430, cls: 'card green hidden' }) +
      RC_TEAM.map(function (p, k) {
        return fig('dpp-m-rc-f' + k, rcFx(k), 262, p.n, p.r, p.t + ' hidden') +
          I('dpp-m-rc-p' + k, rcFx(k) - 10, 232, p.p, { w: 84, cls: 'pp-tag ' + p.t + ' hidden' });
      }).join('') +
      I('dpp-m-rc-chart', 480, 44, '<div class="hd" id="dpp-m-rc-ch">thanks given · Q1</div>' +
        RC_TEAM.map(function (p, k) { return meter('dpp-m-rc-b' + k, p.n, p.t); }).join('') +
        '<div class="dpp-m-res" id="dpp-m-rc-sh">–</div>', { w: 300, cls: 'card gray hidden' }) +
      I('dpp-m-rc-inv', 480, 262, '<div class="hd">invisible work · Ana</div>' +
        '<div class="row"><span class="chip gray">on-call</span><span class="chip gray">code reviews</span><span class="chip gray">runbooks</span></div>' +
        '<div class="pp-sub">no demo, no launch, so nobody sees it</div>', { w: 300, cls: 'card amber hidden' }) +
      moral('dpp-m-rc-moral', 'Specific, soon, in their style, and fairly spread — including the unseen work'),
    steps: [
      { line: rcAt('# Trap', '✗ “Great job', '(who?'), say: '“Great job, everyone!” is kind, but <b>nobody</b> can tell what to repeat.', run: function (a) {
        rcLeft(a, null); rcMsg(a, 'from Leo · to the team', '“Great job, everyone!”', 'red'); rcChips(a, false);
        RC_TEAM.forEach(function (p, k) { a.show('dpp-m-rc-f' + k); a.hide('dpp-m-rc-p' + k); });
        rcMoods(a, [null, null, null, null, null]);
      }, wait: 3000 },
      { line: rcAt('# Make it specific', '- Name the', '- Say the impact'), say: 'Specific thanks names the <b>person</b>, the <b>action</b> and the <b>impact</b>, so Sam knows exactly what mattered.', run: function (a) {
        rcLeft(a, null); rcMsg(a, 'from Leo · to Sam', '“Sam, your load test found the memory leak before launch. That saved us a weekend outage. Thank you.”', 'green');
        rcChips(a, true); rcMoods(a, [null, null, null, 'hap', null]); a.flash('dpp-m-rc-f3');
      }, wait: 3400 },
      { line: rcAt('# Make it timely', '- Within days'), say: 'Make it <b>timely</b>: Leo used to thank people ' + median(RC_DAYS_B) + ' days later; now it takes ' + median(RC_DAYS_A) + '.', run: function (a) {
        rcLeft(a, 'dpp-m-rc-time');
        setM(a, 'dpp-m-rc-t0', Math.round(median(RC_DAYS_B) / 30 * 100), median(RC_DAYS_B) + ' days');
        a.later(500, function () { setM(a, 'dpp-m-rc-t1', Math.round(median(RC_DAYS_A) / 30 * 100), median(RC_DAYS_A) + ' days'); });
      }, wait: 3000 },
      { line: rcAt('# Fit the person', '- Public shout', 'ask each person'), say: '<b>Fit the person</b>: Ken loves a public shout-out, Maya prefers a private note, Tomo would rather get a new challenge.', run: function (a) {
        rcLeft(a, 'dpp-m-rc-time');
        RC_TEAM.forEach(function (p, k) { a.later(k * 200, function () { a.show('dpp-m-rc-p' + k); }); });
      }, wait: 3200 },
      { line: rcAt('# Make it fair', '- Count who'), say: 'Count the thanks: Ken got ' + rcShare(RC_Q1) + '% of Q1’s ' + sum(RC_Q1) + '. <b>Ana got none.</b>', run: function (a) {
        a.show('dpp-m-rc-chart'); rcBars(a, RC_Q1, 'thanks given · Q1 · from Leo');
        a.set('dpp-m-rc-sh', 'top share: ' + rcShare(RC_Q1) + '% · lowest: ' + Math.min.apply(null, RC_Q1));
        rcMoods(a, [null, null, null, null, 'sad']); a.add('dpp-m-rc-f4', 'dpp-m-hl');
      }, wait: 3200 },
      { line: rcAt('- See invisible'), say: 'Ana’s work is <b>invisible</b>: on-call, reviews, runbooks. Leo thanks her for it, in private, as she prefers.', run: function (a) {
        a.rm('dpp-m-rc-f4', 'dpp-m-hl'); a.show('dpp-m-rc-inv'); rcLeft(a, null);
        rcMsg(a, 'from Leo · private note to Ana', '“Ana, you fixed the payment outage at 2 a.m. and wrote up the cause. Customers never noticed. Thank you.”', 'green');
        rcChips(a, true); rcMoods(a, [null, null, null, null, 'hap']);
      }, wait: 3400 },
      { line: rcAt('- Invite peer'), say: '<b>Peers</b> see more than the manager does. A kudos channel lets the team thank each other.', run: function (a) {
        rcLeft(a, 'dpp-m-rc-kudos');
        [[2, 3], [1, 4], [3, 0]].forEach(function (pr, k) { a.later(k * 450, function () { a.send('dpp-m-rc-f' + pr[0], 'dpp-m-rc-f' + pr[1], '★', ''); }); });
        rcMoods(a, ['hap', null, null, 'hap', 'hap']);
      }, wait: 3200 },
      { line: rcAt('- Count who', '- Invite peer'), say: 'Q2: ' + sum(RC_Q2) + ' thanks, ' + sum(RC_Q2P) + ' of them from peers. Nobody gets more than ' + rcShare(RC_Q2) + '%, and everyone gets at least ' + Math.min.apply(null, RC_Q2) + '.', run: function (a) {
        a.hide('dpp-m-rc-inv'); rcBars(a, RC_Q2, 'thanks given · Q2 · Leo + peers');
        a.set('dpp-m-rc-sh', 'top share: ' + rcShare(RC_Q2) + '% · lowest: ' + Math.min.apply(null, RC_Q2));
        rcMoods(a, ['hap', 'hap', 'hap', 'hap', 'hap']);
      }, wait: 3400 },
      { say: 'Recognition is a skill: <b>specific, soon, in their style, fairly spread</b>.', run: function (a) {
        a.show('dpp-m-rc-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ----------------------------- Go deeper ----------------------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'active-listening': {
      facts: [
        ['Core idea', 'understand before you act: the first problem a person names is often not the real one'],
        ['Reflecting', 'restate the content in your own words; it proves you heard and invites correction'],
        ['Naming feelings', 'offer it as a question (“Sounds stressful — is it?”) so the person can accept or correct it'],
        ['Silence', 'after an open question, wait a few seconds; people often add the most important part then'],
        ['Self-check', 'talk share, open questions, reflections, fixes and interruptions are easy to count after a 1:1']
      ],
      pitfalls: [
        'Solving the first problem you hear before checking it is the real one.',
        'Reflecting like a parrot (repeating the exact words) instead of in your own words.',
        'Telling people how they feel (“You’re stressed”) instead of asking.',
        'Filling every silence because it feels awkward.',
        'Listening well, then never acting: understanding must end in agreed actions.'
      ],
      uses: [
        'A report who answers “fine” in every 1:1 but seems flat.',
        'Someone bringing a complaint about a colleague, before you take sides.',
        'Skip-level meetings, where people are slower to speak openly.',
        'Exit interviews and stay interviews.'
      ],
      interview: [
        { q: 'How do you find out what is really going on with a team member who says everything is fine?', a: 'I notice the gap between words and signals, hold back advice, ask open questions and reflect what I hear. I name a possible feeling as a question, leave silence, then summarise and check. Only when we agree on the real problem do we agree actions with owners and dates.' },
        { q: 'How do you know you are listening well in your 1:1s?', a: 'I check myself after some 1:1s: did I talk less than half the time, how many open questions did I ask, did I summarise, and did I jump in with fixes? I also ask the person whether the 1:1s are useful to them.' }
      ]
    },
    'hiring-interviews': {
      facts: [
        ['Structured interview', 'the same job-related questions, in the same order, scored against the same written anchors'],
        ['Why', 'research on selection methods finds structured interviews predict job performance better than unstructured ones'],
        ['Behavioural questions', '“Tell me about a time…”: past behaviour in a similar situation is the evidence'],
        ['Anchored scale', 'each score level has a description, so interviewers mean the same thing by a “3”'],
        ['Independent scoring', 'scores are submitted before the debrief to avoid anchoring on the first or loudest opinion']
      ],
      pitfalls: [
        'Deciding in the first minutes and spending the rest of the interview confirming it.',
        'Hiring people who are “like us” (similarity bias) and calling it culture fit.',
        'Accepting “we did…” answers without probing for the candidate’s own actions.',
        'Changing questions for each candidate, so scores cannot be compared.',
        'Debriefing before scores are written down, so the most senior voice decides.'
      ],
      uses: [
        'Every hiring loop, including internal moves and promotions.',
        'Splitting competencies across interviewers so each goes deeper on fewer areas.',
        'Training new interviewers with example answers for each anchor.',
        'Reviewing hiring outcomes later to see which competencies predicted success.'
      ],
      interview: [
        { q: 'How do you make your interviews fair and predictive?', a: 'I derive a few competencies from the role, ask every candidate the same behavioural questions, probe for their own actions and results, and score each answer right away on an anchored 1–4 scale. Every interviewer submits scores before the debrief, and we decide on the evidence.' },
        { q: 'Two interviewers disagree strongly about a candidate. What do you do?', a: 'Look at the competency with the biggest gap and ask each to share the evidence behind their score. Often one probed deeper or heard a different example. If the evidence is still thin, we name it as a gap rather than averaging opinions.' }
      ]
    },
    'performance-reviews': {
      facts: [
        ['Recency bias', 'giving the last weeks or months too much weight in a yearly rating'],
        ['Evidence log', 'short, dated notes through the year: results, behaviour, feedback given'],
        ['What and how', 'results against goals, and the behaviours used to get them, are judged separately'],
        ['Calibration', 'managers compare ratings and evidence across teams so the same rating means the same performance'],
        ['No surprises', 'nothing negative should appear first in the review; it belongs in the 1:1 when it happened']
      ],
      pitfalls: [
        'Writing the review the night before from memory.',
        'Halo effect: one big success (or failure) colours every rating.',
        'Lenient or harsh raters whose scales never get compared.',
        'Mixing the pay conversation with the development conversation so nobody hears the feedback.',
        'Ending with the rating instead of with goals for next year.'
      ],
      uses: [
        'Yearly or half-yearly reviews and promotion cases.',
        'Calibration meetings between managers of similar roles.',
        'Writing a self-review: the same evidence log works for your own review.',
        'Preparing a manager handover when a team changes manager.'
      ],
      interview: [
        { q: 'How do you avoid recency bias in performance reviews?', a: 'I keep a short evidence note per person every month, compare results with the goals set at the start, and map them to a scale defined in advance. I also ask for the person’s self-review, which often reminds me of early wins.' },
        { q: 'What is calibration and why does it matter?', a: 'Managers bring their draft ratings and evidence and compare them side by side. It corrects lenient and harsh raters so a “meets” means the same in every team, which matters for fairness in pay and promotion.' }
      ]
    },
    'recognition': {
      facts: [
        ['Specific', 'name the person, the action and the impact, so they know what to repeat'],
        ['Timely', 'thanks soon after the act keeps the link between action and result clear'],
        ['Personal fit', 'some people like public praise, others a private note or a new responsibility: ask'],
        ['Fair spread', 'count who you recognise; visible work (demos, launches) tends to get most of it'],
        ['Peer recognition', 'colleagues see much more of the daily work than the manager does']
      ],
      pitfalls: [
        'Generic praise (“great job, everyone”) that nobody can act on.',
        'Saving all thanks for the yearly review.',
        'Praising someone in public who finds it embarrassing.',
        'Always thanking the same visible people and missing support, reviews and documentation.',
        'Using recognition instead of fixing unfair pay or workload.'
      ],
      uses: [
        'Weekly team meetings: one or two specific thank-yous with the impact.',
        'A shared kudos channel for peer thanks.',
        'A quarterly check of who was recognised and for what.',
        'Writing evidence for reviews: recognition notes double as evidence.'
      ],
      interview: [
        { q: 'How do you recognise your team’s work?', a: 'I make it specific (person, action, impact), give it within days, and fit the form to the person: public, private or a new challenge. Each quarter I check who I thanked so quieter work like on-call and reviews is not missed, and I encourage peer thanks.' },
        { q: 'One team member never seems to get credit. What do you do?', a: 'Find out what they actually do, often invisible work like support or reviews, and make it visible: thank them specifically in the way they prefer, mention the impact to stakeholders, and make sure it counts in their review.' }
      ]
    }
  });
})();
