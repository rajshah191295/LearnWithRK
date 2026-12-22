/* Emotional Intelligence track — Intermediate lessons (level 'mid'): empathy, social skills & rapport,
 * stress & coping. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at` (it throws if a
 * looked-up line is missing, so notes and steps cannot drift apart). People are simple schematic SVG
 * figures; moods change the mouth. Every step sets its end state directly (a.later runs immediately
 * while fast-forwarding), so a deep link lands on the same picture as live playback.
 * Numbers on stage come from fixed data below, with checks that throw if they drift.
 * CSS: intermediate.css (eq2-*). */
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="eq2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="eq2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="eq2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="eq2-eye" cx="27" cy="18.5" r="1.8"/><circle class="eq2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="eq2-mo eq2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="eq2-mo eq2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="eq2-mo eq2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'eq2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'eq2-hap eq2-sad'); if (m) a.add(id, 'eq2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); th = thought bubble */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'eq2-bub eq2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  var tagSet = function (a, id, txt, t) { a.show(id); a.set(id, txt); tone(a, id, t); };
  var BTH = function (t) { return '<i class="eq2-btag">' + t + '</i>'; };

  var S = [];

  /* ======================= 1. Empathy ======================= */
  var emCode = [
    '# Empathy',
    'Understanding what someone feels, and why',
    '(Goleman: a core part of EQ)',
    '',
    '# Three kinds (Goleman & Ekman)',
    '- Cognitive: “I understand your view”',
    '- Emotional: “I feel it with you”',
    '- Compassionate: “I want to help”',
    '',
    '# Perspective-taking',
    '- What do they see that I don’t?',
    '- What might they be feeling?',
    '- What do they need right now?',
    '',
    '# Responses that block',
    '✗ “At least it’s only one report.”',
    '✗ “Here’s what you should do…”',
    '',
    '# Responses that connect',
    '✓ “That sounds really stressful.”',
    '✓ “What would help most right now?”',
    '',
    '# Look after yourself too',
    '- Feeling everything can drain you',
    '- Care, but keep a little distance',
    '- Empathy is not the same as agreeing'
  ];
  var emAt = finder(emCode, 'empathy');
  var KINDS = [['cognitive', 'I see your view', 'blue'], ['emotional', 'I feel it with you', 'purple'], ['compassionate', 'I want to help', 'green']];
  var VIEW = [['sees', 'a report due at 5, no sleep'], ['feels', 'tired, worried, a bit ashamed'], ['needs', 'a little help, not a lecture']];
  var RESP = [
    ['✗', 'At least it’s only one report.', 'dismisses the feeling', 'red'],
    ['✗', 'Here’s what you should do…', 'jumps to advice', 'red'],
    ['✓', 'That sounds really stressful.', 'names the feeling', 'green'],
    ['✓', 'What would help most right now?', 'offers help', 'green']
  ];
  /* your energy when you soak up every feeling vs. care with a little distance (percent) */
  var EN_FULL = 100, EN_SOAK = 30, EN_CARE = 70;
  if (KINDS.length !== 3 || VIEW.length !== 3 || RESP.length !== 4 || EN_SOAK >= EN_CARE || EN_CARE > EN_FULL) throw new Error('empathy: data');
  var kindOn = function (a, ks) { [0, 1, 2].forEach(function (k) { a.rm('eq2-em-k' + k, 'eq2-on'); }); ks.forEach(function (k) { a.add('eq2-em-k' + k, 'eq2-on'); }); };
  var emEnergy = function (a, v, txt, t) { a.css('eq2-em-fill', 'width', v + '%'); a.set('eq2-em-ev', v + '% · ' + txt); tone(a, 'eq2-em-en', t); };
  S.push({
    level: 'mid', id: 'empathy', title: 'Empathy', pillar: 'Empathy', file: 'empathy.md',
    tag: 'Understanding what someone feels and <b>why</b>: cognitive, emotional and compassionate empathy, and perspective-taking.',
    code: emCode.join('\n'),
    html:
      fig('eq2-em-you', 70, 236, 'You', 'team lead', 'blue hidden') +
      fig('eq2-em-lena', 330, 236, 'Lena', 'teammate', 'purple hidden') +
      I('eq2-em-tag', 307, 208, '', { w: 110, cls: 'eq2-tag gray hidden' }) +
      bub('eq2-em-thy', 20, 60, 230, 'th', 'blue') +
      bub('eq2-em-thl', 200, 46, 262, 'th', 'purple') +
      bub('eq2-em-bl', 190, 104, 252, 'br', 'purple') +
      bub('eq2-em-by', 20, 172, 236, 'bl', 'blue') +
      I('eq2-em-kinds', 480, 46, '<div class="hd">three kinds of empathy</div>' + KINDS.map(function (k, i) {
        return '<div class="eq2-row eq2-wide ' + k[2] + '" id="eq2-em-k' + i + '"><b>' + k[0] + '</b><span>“' + k[1] + '”</span></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('eq2-em-view', 480, 196, '<div class="hd">her view</div>' + VIEW.map(function (v, i) {
        return '<div class="eq2-row eq2-narrow purple hidden" id="eq2-em-v' + i + '"><b>' + v[0] + '</b><span>' + v[1] + '</span></div>';
      }).join(''), { w: 300, cls: 'card purple hidden' }) +
      I('eq2-em-resp', 480, 196, '<div class="hd">what you say</div>' + RESP.map(function (r, i) {
        return '<div class="eq2-say ' + r[3] + ' hidden" id="eq2-em-r' + i + '"><i>' + r[0] + '</i><span>' + r[2] + '</span></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('eq2-em-en', 20, 348, '<div class="eq2-enl">your energy <b id="eq2-em-ev">' + EN_FULL + '%</b></div>' +
        '<div class="eq2-bar"><span id="eq2-em-fill" style="width:' + EN_FULL + '%"></span></div>', { w: 236, cls: 'eq2-en green hidden' }) +
      I('eq2-em-agree', 276, 352, '<span class="chip amber">empathy ≠ agreeing</span>', { w: 190, cls: 'hidden' }) +
      moral('eq2-em-moral', 'Understand first, then ask what would help'),
    steps: [
      { line: emAt('Understanding what someone', '(Goleman'), say: 'Lena comes in late and quiet. Your first thought is a <b>judgment</b>. Empathy starts by asking what she feels, and <b>why</b>.', run: function (a) {
        a.show('eq2-em-you eq2-em-lena'); mood(a, 'eq2-em-lena', 'sad');
        tagSet(a, 'eq2-em-tag', 'late again', 'amber');
        a.later(500, function () { talk(a, 'eq2-em-thy', BTH('first thought') + 'Late again. So careless.'); });
      }, wait: 3200 },
      { line: emAt('# Three kinds', '- Cognitive', '- Emotional', '- Compassionate'), say: 'There are <b>three kinds</b>: understanding her view, feeling it with her, and wanting to help.', run: function (a) {
        a.show('eq2-em-kinds');
        KINDS.forEach(function (k, i) { a.later(i * 300, function () { a.flash('eq2-em-k' + i); }); });
      }, wait: 3200 },
      { line: emAt('# Perspective-taking', '- What do they see', '- What might they', '- What do they need'), say: '<b>Perspective-taking</b>: what does she see, feel and need? Her night looks very different from the inside.', run: function (a) {
        a.hide('eq2-em-thy'); a.show('eq2-em-view');
        talk(a, 'eq2-em-thl', BTH('Lena, inside') + 'My son was sick all night. The report is due at 5. I’ll look bad.');
        VIEW.forEach(function (v, i) { a.later(400 + i * 350, function () { a.show('eq2-em-v' + i); a.flash('eq2-em-v' + i); }); });
      }, wait: 4000 },
      { line: emAt('# Responses that block', '✗ “At least'), say: '“At least…” tries to cheer her up, but it <b>shrinks</b> the feeling. She feels dismissed.', run: function (a) {
        a.hide('eq2-em-thl eq2-em-view'); a.show('eq2-em-resp eq2-em-r0');
        talk(a, 'eq2-em-by', '“At least it’s only one report.”'); a.flash('eq2-em-r0');
        a.later(600, function () { tagSet(a, 'eq2-em-tag', 'dismissed', 'red'); });
      }, wait: 3200 },
      { line: emAt('✗ “Here’s what'), say: 'Jumping straight to <b>advice</b> skips the person. It can feel like a lecture.', run: function (a) {
        a.show('eq2-em-r1'); a.flash('eq2-em-r1');
        talk(a, 'eq2-em-by', '“Here’s what you should do: plan better.”');
        a.later(600, function () { tagSet(a, 'eq2-em-tag', 'lectured', 'red'); });
      }, wait: 3200 },
      { line: emAt('# Responses that connect', '✓ “That sounds'), say: 'Naming the feeling shows <b>cognitive</b> empathy with warmth. She feels heard.', run: function (a) {
        a.show('eq2-em-r2'); a.flash('eq2-em-r2'); kindOn(a, [0, 1]);
        talk(a, 'eq2-em-by', '“That sounds really stressful.”');
        a.later(600, function () { mood(a, 'eq2-em-lena', null); tagSet(a, 'eq2-em-tag', 'heard', 'blue'); talk(a, 'eq2-em-bl', '“It is. I barely slept.”'); });
      }, wait: 3400 },
      { line: emAt('✓ “What would help'), say: 'Then <b>compassionate</b> empathy: ask what would help. She knows best what she needs.', run: function (a) {
        a.show('eq2-em-r3'); a.flash('eq2-em-r3'); kindOn(a, [2]);
        talk(a, 'eq2-em-by', '“What would help most right now?”');
        a.later(700, function () { mood(a, 'eq2-em-lena', 'hap'); mood(a, 'eq2-em-you', 'hap'); tagSet(a, 'eq2-em-tag', 'helped', 'green'); talk(a, 'eq2-em-bl', '“Could you take the slides? I’ll do the numbers.”'); });
      }, wait: 3600 },
      { line: emAt('# Look after yourself', '- Feeling everything', '- Care, but keep'), say: 'Soaking up every feeling <b>drains</b> you. Care, but keep a little distance so you can keep helping.', run: function (a) {
        a.hide('eq2-em-by eq2-em-bl'); kindOn(a, []); a.show('eq2-em-en');
        emEnergy(a, EN_SOAK, 'soaking it up', 'red'); mood(a, 'eq2-em-you', 'sad');
        a.later(1400, function () { emEnergy(a, EN_CARE, 'caring, steady', 'green'); mood(a, 'eq2-em-you', null); });
      }, wait: 3800 },
      { line: emAt('- Empathy is not the same'), say: 'Empathy is <b>not agreeing</b>: you can understand her and still keep the deadline. Understand first, then help.', run: function (a) {
        a.show('eq2-em-agree eq2-em-moral'); a.flash('eq2-em-agree');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Social Skills & Rapport ======================= */
  var ssCode = [
    '# Social skills & rapport',
    'Rapport = mutual trust and ease',
    '(built in small moments, over time)',
    '',
    '# Start well',
    '- Use their name, smile, welcome them',
    '',
    '# Keep it going',
    '- Ask open questions (what, how)',
    '- Listen more than you talk',
    '- Find common ground',
    '',
    '# Small signals matter',
    '- Warm tone, nods, eye contact (as fits the culture)',
    '- Match their energy; don’t copy them',
    '',
    '# Bids for connection (Gottman)',
    '- A bid: a small reach for attention',
    '- Turn toward: respond, even briefly',
    '- Turn away: ignore it',
    '- Turn against: snap or mock',
    '',
    '# Repair when it slips',
    '- Notice it, own it lightly',
    '  “Sorry, I was distracted. Show me again?”',
    '',
    '# Be genuine',
    '- Skills help, but interest must be real'
  ];
  var ssAt = finder(ssCode, 'social-skills');
  /* rapport meter: start value, then one change per moment (fixed data, checked below) */
  var RAP0 = 20;
  var RAP = [
    ['used her name, welcomed her', 10],
    ['asked an open question', 15],
    ['listened, found common ground', 10],
    ['warm tone, nods', 5],
    ['turned away from her bid', -15],
    ['repaired it', 15]
  ];
  var RAPV = [RAP0];
  RAP.forEach(function (r, k) { RAPV.push(RAPV[k] + r[1]); });
  if (RAPV.join(',') !== '20,30,45,55,60,45,60') throw new Error('social-skills: data');
  var RLEV = function (v) { return v < 30 ? ['strangers', 'gray'] : v < 50 ? ['warming up', 'amber'] : ['easy, trusting', 'green']; };
  var BIDS = [['toward', '“Oh nice, show me!”', 'green'], ['away', '(eyes on phone) “Mm-hm.”', 'amber'], ['against', '“Not now, I’m busy.”', 'red']];
  if (BIDS.length !== 3) throw new Error('social-skills: bids');
  var rap = function (a, k) {
    var v = RAPV[k], lv = RLEV(v);
    a.css('eq2-ss-fill', 'width', v + '%'); a.set('eq2-ss-v', v + ' / 100'); a.text('eq2-ss-lv', lv[0]); tone(a, 'eq2-ss-meter', lv[1]);
    if (k === 0) { a.text('eq2-ss-last', 'just met'); tone(a, 'eq2-ss-last', 'gray'); return; }
    var d = RAP[k - 1][1];
    a.set('eq2-ss-last', RAP[k - 1][0] + ' <b>' + (d > 0 ? '+' : '') + d + '</b>'); tone(a, 'eq2-ss-last', d > 0 ? 'green' : 'red');
  };
  S.push({
    level: 'mid', id: 'social-skills', title: 'Social Skills & Rapport', pillar: 'Relationships', file: 'rapport.md',
    tag: 'Rapport is built in <b>small moments</b>: open questions, real listening, and turning toward people’s “bids”.',
    code: ssCode.join('\n'),
    html:
      fig('eq2-ss-you', 70, 236, 'You', 'data team', 'blue hidden') +
      fig('eq2-ss-maya', 330, 236, 'Maya', 'new designer', 'green hidden') +
      I('eq2-ss-ph', 128, 268, '📱', { w: 24, cls: 'eq2-phone hidden' }) +
      bub('eq2-ss-bm', 190, 104, 252, 'br', 'green') +
      bub('eq2-ss-by', 20, 172, 236, 'bl', 'blue') +
      I('eq2-ss-qx', 20, 46, '<div class="eq2-say red"><i>✗</i><span>“Do you like design?” → “Yes.”</span></div>', { w: 300, cls: 'hidden' }) +
      I('eq2-ss-sig', 20, 60, '<div class="row"><span class="chip blue">🙂 warm tone</span><span class="chip blue">nods</span>' +
        '<span class="chip blue">eye contact, as fits</span></div><div class="row"><span class="chip purple">match energy, don’t copy</span></div>',
        { w: 440, cls: 'hidden' }) +
      I('eq2-ss-meter', 480, 46, '<div class="hd">rapport</div>' +
        '<div class="eq2-bar big"><span id="eq2-ss-fill" style="width:' + RAP0 + '%"></span></div>' +
        '<div class="eq2-scl"><b id="eq2-ss-lv">strangers</b><span id="eq2-ss-v">' + RAP0 + ' / 100</span></div>' +
        '<div class="eq2-last gray" id="eq2-ss-last">just met</div>', { w: 300, cls: 'card gray hidden' }) +
      I('eq2-ss-bids', 480, 196, '<div class="hd">“Look at my sketch!” · 3 replies</div>' + BIDS.map(function (b, i) {
        return '<div class="eq2-row eq2-mid ' + b[2] + '" id="eq2-ss-b' + i + '"><b>' + b[0] + '</b><span>' + b[1] + '</span></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      moral('eq2-ss-moral', 'Rapport is many small moments: turn toward people'),
    steps: [
      { line: ssAt('Rapport = mutual', '(built in small'), say: '<b>Rapport</b> is mutual trust and ease. Maya is new; right now you are strangers.', run: function (a) {
        a.show('eq2-ss-you eq2-ss-maya eq2-ss-meter'); rap(a, 0);
      }, wait: 2800 },
      { line: ssAt('# Start well', '- Use their name'), say: 'Start well: use her <b>name</b>, smile, and make her feel welcome.', run: function (a) {
        talk(a, 'eq2-ss-by', '“Hi Maya! I’m Alex, from data. Welcome!”');
        a.later(600, function () { mood(a, 'eq2-ss-you', 'hap'); mood(a, 'eq2-ss-maya', 'hap'); talk(a, 'eq2-ss-bm', '“Thanks, Alex!”'); rap(a, 1); });
      }, wait: 3000 },
      { line: ssAt('- Ask open questions'), say: 'A closed question gets “yes”. An <b>open</b> question (what, how) invites her story.', run: function (a) {
        a.hide('eq2-ss-bm'); a.show('eq2-ss-qx'); a.flash('eq2-ss-qx');
        talk(a, 'eq2-ss-by', '“What got you into design?”');
        a.later(700, function () { talk(a, 'eq2-ss-bm', '“I loved drawing maps as a kid, then apps…”'); rap(a, 2); });
      }, wait: 3400 },
      { line: ssAt('- Listen more', '- Find common ground'), say: 'You <b>listen</b> more than you talk, and find <b>common ground</b>.', run: function (a) {
        a.hide('eq2-ss-qx');
        talk(a, 'eq2-ss-bm', '“…and I run by the river on weekends.”');
        a.later(700, function () { talk(a, 'eq2-ss-by', '“Me too! Which route do you take?”'); rap(a, 3); });
      }, wait: 3400 },
      { line: ssAt('# Small signals', '- Warm tone', '- Match their energy'), say: 'Small signals matter: warm tone, nods, eye contact as fits the culture. <b>Match</b> energy, don’t copy moves.', run: function (a) {
        a.hide('eq2-ss-bm eq2-ss-by'); a.show('eq2-ss-sig'); a.flash('eq2-ss-sig'); rap(a, 4);
      }, wait: 3400 },
      { line: ssAt('- A bid:', '- Turn away'), say: 'Later Maya makes a <b>bid</b>: a small reach for attention. You keep your eyes on your phone.', run: function (a) {
        a.hide('eq2-ss-sig'); a.show('eq2-ss-ph');
        talk(a, 'eq2-ss-bm', '“Look, my first sketch for the app!”');
        a.later(700, function () { talk(a, 'eq2-ss-by', '“Mm-hm.”'); mood(a, 'eq2-ss-maya', 'sad'); mood(a, 'eq2-ss-you', null); rap(a, 5); });
      }, wait: 3400 },
      { line: ssAt('# Bids for connection', '- Turn toward', '- Turn away', '- Turn against'), say: 'John Gottman’s research: people <b>turn toward</b>, away from, or against bids. Turning toward builds trust.', run: function (a) {
        a.show('eq2-ss-bids');
        BIDS.forEach(function (b, i) { a.later(i * 350, function () { a.flash('eq2-ss-b' + i); }); });
      }, wait: 3600 },
      { line: ssAt('# Repair', '- Notice it', '“Sorry, I was'), say: 'Slips happen. <b>Repair</b> quickly and lightly: notice it, own it, turn toward.', run: function (a) {
        a.hide('eq2-ss-ph'); a.add('eq2-ss-b0', 'eq2-on');
        talk(a, 'eq2-ss-by', '“Sorry, I was distracted. Show me again?”');
        a.later(700, function () { mood(a, 'eq2-ss-maya', 'hap'); mood(a, 'eq2-ss-you', 'hap'); talk(a, 'eq2-ss-bm', '“Sure! Here’s the home screen.”'); rap(a, 6); });
      }, wait: 3600 },
      { line: ssAt('# Be genuine', '- Skills help'), say: 'These skills only work with <b>real</b> interest. Rapport is many small moments: turn toward people.', run: function (a) {
        a.show('eq2-ss-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Stress & Coping ======================= */
  var scCode = [
    '# Stress & coping',
    'Stress: demands feel bigger than your resources',
    '(some pressure helps; too much harms)',
    '',
    '# The stress curve (Yerkes–Dodson)',
    '- Too little: bored, flat',
    '- Just right: focused, energised',
    '- Too much: anxious, mistakes, tired',
    '',
    '# Spot your signs early',
    '- Body: tight shoulders, poor sleep',
    '- Mind: racing thoughts, short temper',
    '- Behaviour: skipping breaks, snapping',
    '',
    '# Coping options (Lazarus & Folkman)',
    '- Problem-focused: change the situation',
    '  (plan, prioritise, ask for help)',
    '- Emotion-focused: change how you feel',
    '  (breathe, move, talk, reframe)',
    '- Avoidance: scrolling, numbing',
    '  (quick relief, problem stays)',
    '',
    '# Pick by control',
    '- Can I change it? → problem-focused',
    '- Can’t change it? → emotion-focused',
    '',
    '# When to get help',
    '- Stress lasts weeks or hurts sleep and health',
    '- Talk to your manager, a doctor or a counsellor',
    '(general education, not medical advice)'
  ];
  var scAt = finder(scCode, 'stress-coping');
  /* inverted-U: performance = 100 - 4 * (pressure - 5)^2, pressure 0..10 */
  var perf = function (p) { return 100 - 4 * (p - 5) * (p - 5); };
  var PX = function (p) { return 60 + p * 36; }, PY = function (v) { return 330 - v * 2.4; };
  var curve = [];
  for (var p = 0; p <= 10; p += 0.25) curve.push((curve.length ? 'L ' : 'M ') + PX(p).toFixed(1) + ' ' + PY(perf(p)).toFixed(1));
  /* Mei's states: pressure on the curve, demands and resources (0..10) */
  var ST = {
    calm: { p: 4, d: 6, r: 7, lab: 'manageable', t: 'blue' },
    low: { p: 1, d: 2, r: 8, lab: 'bored', t: 'gray' },
    mid: { p: 5, d: 6, r: 7, lab: 'focused', t: 'green' },
    high: { p: 9, d: 9, r: 4, lab: 'overwhelmed', t: 'red' },
    coped: { p: 6, d: 7, r: 7, lab: 'coping', t: 'green' }
  };
  if (perf(ST.low.p) !== 36 || perf(ST.mid.p) !== 100 || perf(ST.high.p) !== 36 || perf(ST.coped.p) !== 96) throw new Error('stress-coping: data');
  var ZONES = [[1, 'too little', 'gray'], [5, 'just right', 'green'], [9, 'too much', 'red']];
  var SIGNS = [['body', 'tight shoulders, poor sleep'], ['mind', 'racing thoughts, short temper'], ['behaviour', 'skipping breaks, snapping']];
  var COPE = [['problem-focused', 'plan · prioritise · ask for help', 'green'], ['emotion-focused', 'breathe · walk · talk · reframe', 'blue'], ['avoidance', 'endless scrolling: quick relief', 'red']];
  var CTRL = [['Deadline moved up', 'can change', 're-plan, ask for help', 'green'], ['Team reorg rumours', 'can’t change', 'walk, talk it through', 'blue']];
  if (SIGNS.length !== 3 || COPE.length !== 3 || CTRL.length !== 2) throw new Error('stress-coping: lists');
  var scSet = function (a, k, showDot) {
    var s = ST[k];
    a.css('eq2-sc-dfill', 'width', s.d * 10 + '%'); a.css('eq2-sc-rfill', 'width', s.r * 10 + '%');
    a.set('eq2-sc-dv', s.d + ' / 10'); a.set('eq2-sc-rv', s.r + ' / 10');
    a.text('eq2-sc-st', s.lab); tone(a, 'eq2-sc-st', s.t);
    if (!showDot) return;
    var x = PX(s.p), y = PY(perf(s.p));
    a.show('eq2-sc-dot eq2-sc-dl'); a.move('eq2-sc-dot', x - 10, y - 10); a.move('eq2-sc-dl', x - 90, y - 44);
    a.set('eq2-sc-dl', s.lab + ' · perf ' + perf(s.p)); tone(a, 'eq2-sc-dot eq2-sc-dl', s.t);
  };
  var bars = function (id, lab, cls) {
    return '<div class="eq2-dr"><span>' + lab + '</span><div class="eq2-bar ' + cls + '"><span id="' + id + 'fill"></span></div><b id="' + id + 'v">–</b></div>';
  };
  S.push({
    level: 'mid', id: 'stress-coping', title: 'Stress & Coping', pillar: 'Stress', file: 'stress-coping.md',
    tag: 'The <b>stress curve</b>, your early warning signs, and choosing <b>problem-</b> or <b>emotion-focused</b> coping by what you can control.',
    code: scCode.join('\n'),
    html: svg(
      wire('eq2-sc-ax', 'M 50 330 L 450 330', { cls: 'eq2-axis' }) +
      wire('eq2-sc-ay', 'M 50 330 L 50 70', { cls: 'eq2-axis' }) +
      wire('eq2-sc-cv', curve.join(' '), { cls: 'eq2-curve', marker: 'none' })) +
      I('eq2-sc-yl', 58, 62, '↑ performance', { cls: 'eq2-axl hidden' }) +
      I('eq2-sc-xl', 60, 364, 'pressure →', { w: 390, cls: 'eq2-axl hidden', style: 'text-align:right;' }) +
      ZONES.map(function (z, i) {
        return I('eq2-sc-z' + i, PX(z[0]) - 50, 338, z[1], { w: 100, cls: 'eq2-zl ' + z[2] + ' hidden' });
      }).join('') +
      fig('eq2-sc-mei', 376, 52, 'Mei', 'analyst', 'purple hidden') +
      I('eq2-sc-dot', PX(4) - 10, PY(perf(4)) - 10, '', { w: 20, h: 20, cls: 'eq2-dot gray hidden' }) +
      I('eq2-sc-dl', PX(4) - 90, PY(perf(4)) - 44, '', { w: 180, cls: 'eq2-tag gray hidden' }) +
      I('eq2-sc-dr', 480, 46, '<div class="hd">demands vs resources</div>' + bars('eq2-sc-d', 'demands', 'red') + bars('eq2-sc-r', 'resources', 'green') +
        '<div class="eq2-scl"><span>Mei feels</span><b id="eq2-sc-st" class="blue">–</b></div>', { w: 300, cls: 'card gray hidden' }) +
      I('eq2-sc-signs', 480, 192, '<div class="hd">Mei’s early signs</div>' + SIGNS.map(function (s, i) {
        return '<div class="eq2-row amber hidden" id="eq2-sc-s' + i + '"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>';
      }).join(''), { w: 300, cls: 'card amber hidden' }) +
      I('eq2-sc-cope', 480, 192, '<div class="hd">coping options</div>' + COPE.map(function (c, i) {
        return '<div class="eq2-row eq2-col ' + c[2] + ' hidden" id="eq2-sc-c' + i + '"><b>' + c[0] + '</b><span>' + c[1] + '</span></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('eq2-sc-ctrl', 480, 192, '<div class="hd">can I change it?</div>' + CTRL.map(function (c, i) {
        return '<div class="eq2-row eq2-col ' + c[3] + ' hidden" id="eq2-sc-k' + i + '"><b>' + c[0] + ' · ' + c[1] + '</b><span>→ ' + c[2] + '</span></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('eq2-sc-help', 480, 192, '<div class="hd">when to get help</div>' +
        '<div class="eq2-row eq2-col purple"><b>lasts for weeks, or hurts sleep</b><span>→ manager, doctor or counsellor</span></div>' +
        '<div class="eq2-note">General education, not medical advice.</div>', { w: 300, cls: 'card purple hidden' }) +
      moral('eq2-sc-moral', 'Spot your signs early, then change what you can and care for what you can’t'),
    steps: [
      { line: scAt('Stress: demands', '(some pressure'), say: 'Stress is when <b>demands</b> feel bigger than your <b>resources</b>. Some pressure helps; too much harms.', run: function (a) {
        a.show('eq2-sc-mei eq2-sc-dr'); scSet(a, 'calm', false);
      }, wait: 3000 },
      { line: scAt('# The stress curve'), say: 'The <b>stress curve</b> (after Yerkes and Dodson): performance rises with pressure, then falls.', run: function (a) {
        a.draw('eq2-sc-ax eq2-sc-ay'); a.show('eq2-sc-yl eq2-sc-xl');
        a.later(500, function () { a.draw('eq2-sc-cv'); });
        ZONES.forEach(function (z, i) { a.later(900 + i * 300, function () { a.show('eq2-sc-z' + i); }); });
      }, wait: 3400 },
      { line: scAt('- Too little'), say: 'With <b>too little</b> pressure, Mei is bored and flat. Performance is low.', run: function (a) {
        scSet(a, 'low', true); mood(a, 'eq2-sc-mei', null);
      }, wait: 3000 },
      { line: scAt('- Just right'), say: 'At the <b>right</b> level she is focused and energised: the top of the curve.', run: function (a) {
        scSet(a, 'mid', true); mood(a, 'eq2-sc-mei', 'hap');
      }, wait: 3000 },
      { line: scAt('- Too much'), say: 'Then a big launch lands. <b>Too much</b> pressure: anxious, more mistakes, tired. Performance drops.', run: function (a) {
        scSet(a, 'high', true); mood(a, 'eq2-sc-mei', 'sad'); a.flash('eq2-sc-dr', 'shake');
      }, wait: 3200 },
      { line: scAt('# Spot your signs', '- Body', '- Mind', '- Behaviour'), say: 'Learn <b>your</b> early signs, in body, mind and behaviour, so you notice before it builds up.', run: function (a) {
        a.show('eq2-sc-signs');
        SIGNS.forEach(function (s, i) { a.later(i * 400, function () { a.show('eq2-sc-s' + i); a.flash('eq2-sc-s' + i); }); });
      }, wait: 3400 },
      { line: scAt('# Coping options', '- Problem-focused', '- Emotion-focused', '- Avoidance'), say: 'Coping options (Lazarus and Folkman): change the <b>situation</b>, change how you <b>feel</b>, or avoid it (quick relief, problem stays).', run: function (a) {
        a.hide('eq2-sc-signs'); a.show('eq2-sc-cope');
        COPE.forEach(function (c, i) { a.later(i * 400, function () { a.show('eq2-sc-c' + i); a.flash('eq2-sc-c' + i); }); });
      }, wait: 3800 },
      { line: scAt('# Pick by control', '- Can I change it?', '- Can’t change it?'), say: 'Pick by <b>control</b>: re-plan the deadline with her manager; for the reorg rumours, walk and talk it through. Mei is back near the top.', run: function (a) {
        a.hide('eq2-sc-cope'); a.show('eq2-sc-ctrl');
        CTRL.forEach(function (c, i) { a.later(i * 500, function () { a.show('eq2-sc-k' + i); a.flash('eq2-sc-k' + i); }); });
        a.later(1200, function () { scSet(a, 'coped', true); mood(a, 'eq2-sc-mei', null); });
      }, wait: 4000 },
      { line: scAt('# When to get help', '- Stress lasts', '- Talk to your', '(general education'), say: 'If stress lasts for <b>weeks</b> or hurts sleep or health, talk to your manager, a doctor or a counsellor.', run: function (a) {
        a.hide('eq2-sc-ctrl'); a.show('eq2-sc-help eq2-sc-moral'); a.flash('eq2-sc-help');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'empathy': {
      facts: [
        ['Empathy', 'sensing and understanding another person’s feelings and point of view; one of Goleman’s five EQ parts'],
        ['Cognitive empathy', 'understanding how someone sees things (perspective-taking); you can do it without feeling the same'],
        ['Emotional empathy', 'feeling some of what they feel; builds closeness but can tire you out'],
        ['Compassionate empathy', 'understanding + feeling + moving to help (Goleman and Paul Ekman’s three-way split)'],
        ['Empathic distress', 'researchers such as Tania Singer separate draining “feeling with” from steadier “caring for” (compassion)']
      ],
      pitfalls: [
        '“At least…” replies: they try to cheer up but shrink the feeling.',
        'Jumping to advice or your own story before the person feels heard.',
        'Assuming you know how they feel: ask and check (“It sounds like… is that right?”).',
        'Confusing empathy with agreeing or lowering standards: you can understand and still hold the line.'
      ],
      uses: [
        'One-to-ones when a teammate is struggling.',
        'Customer complaints: name the frustration before fixing the issue.',
        'Feedback: imagine how it will land before you give it.',
        'Design and product work: user interviews are applied cognitive empathy.'
      ],
      interview: [
        { q: 'A colleague says, “I’m so behind, I can’t do this.” What do you say first?', a: 'Reflect the feeling before solving: “That sounds overwhelming.” Then ask: “What would help most right now?” Offer help only after they feel heard.' },
        { q: 'What is the difference between cognitive and emotional empathy?', a: 'Cognitive empathy is understanding someone’s view; emotional empathy is feeling some of their emotion. Good leaders use both, plus compassion (acting to help), while keeping enough distance to stay steady.' }
      ]
    },
    'social-skills': {
      facts: [
        ['Social skills', 'Goleman’s fifth EQ part: building relationships, influence, teamwork, handling conflict'],
        ['Rapport', 'a sense of mutual trust, ease and understanding between people'],
        ['Bids', 'John Gottman’s term for small reaches for attention or connection (a comment, a joke, a question)'],
        ['Turning toward', 'in Gottman’s studies, couples who stayed together turned toward each other’s bids far more often'],
        ['Open questions', 'start with what / how / tell me about; they invite stories, not one-word answers']
      ],
      pitfalls: [
        'Treating rapport as a trick: copying posture or flattering feels fake fast.',
        'Talking about yourself most of the time.',
        'Missing bids when busy: phone out, eyes on the screen.',
        'Assuming one style fits all: eye contact, small talk and humour vary across cultures and people.'
      ],
      uses: [
        'Onboarding new teammates.',
        'First meetings with clients or partners.',
        'Remote work: on video, bids are easy to miss; react to chat messages and camera moments.',
        'Repairing a relationship after a tense meeting.'
      ],
      interview: [
        { q: 'How do you build rapport with a new stakeholder quickly?', a: 'Use their name, ask open questions about their goals, listen more than talk, find common ground, follow up on what they said. Keep it genuine.' },
        { q: 'You snapped at a colleague in a busy moment. What now?', a: 'Repair soon and lightly: “Sorry, I was short with you earlier. What did you want to show me?” Then turn toward them properly.' }
      ]
    },
    'stress-coping': {
      facts: [
        ['Stress appraisal', 'Lazarus & Folkman: stress depends on how we judge demands against our resources'],
        ['Yerkes–Dodson', '1908 finding often drawn as an inverted U: moderate arousal helps performance, high arousal hurts (especially on hard tasks)'],
        ['Problem-focused coping', 'acting on the cause: plan, prioritise, negotiate scope, ask for help'],
        ['Emotion-focused coping', 'managing the feeling: breathing, exercise, talking, reframing'],
        ['Control', 'match the tool to what you can control; many situations need both kinds']
      ],
      pitfalls: [
        'Waiting until you are exhausted to notice stress.',
        'Only using avoidance (scrolling, numbing): relief now, the problem remains.',
        'Only “calming down” when the real fix is changing the workload.',
        'Treating long-lasting stress as something to push through alone.'
      ],
      uses: [
        'Before big launches: agree priorities early with your manager.',
        'Weekly check: how are my body, mind and behaviour signs?',
        'Team retros: talk about workload as a team problem, not a personal failing.',
        'Knowing where support is: manager, HR, employee assistance programme, doctor.'
      ],
      interview: [
        { q: 'Tell me how you handle stress.', a: 'Notice early signs, separate what I can change from what I can’t, use problem-focused steps (re-plan, ask for help) and emotion-focused ones (exercise, talking). Seek support early if it lasts.' },
        { q: 'A teammate seems stressed for weeks and is sleeping badly. What do you do?', a: 'Check in privately and listen. Help with what you can (workload, priorities), and encourage them to talk to their manager, a doctor or a counsellor. You are not their therapist.' }
      ]
    }
  });
})();
