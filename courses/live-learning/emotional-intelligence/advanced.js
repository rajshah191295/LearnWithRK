/* Emotional Intelligence track — Advanced lessons (level 'adv'): conflict with EQ, hard feedback,
 * motivation & resilience.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at(...)` (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names are fictional.
 * CSS: advanced.css (every class and id prefixed eq3-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* note line lookup: at('text a', 'text b') -> index (or array of indexes) of the first line containing each text */
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, brows (angry), three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="eq3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="eq3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="eq3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="eq3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="eq3-eye" cx="27" cy="18.5" r="1.8"/><circle class="eq3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="eq3-brow" d="M23.5 13 L29.5 15.5 M40.5 13 L34.5 15.5"/>' +
    '<path class="eq3-mo eq3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="eq3-mo eq3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="eq3-mo eq3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'eq3-fig ' + (cls || 'gray') + ' hidden' });
  };
  /* m: null | 'hap' | 'sad' | 'ang' */
  var mood = function (a, id, m) { a.rm(id, 'eq3-hap eq3-sad eq3-ang'); if (m) a.add(id, 'eq3-' + m); };
  /* speech bubble with a side tail: 'l' points left, 'r' points right; think = dashed thought bubble */
  var bub = function (id, x, y, w, side, cls) { return I(id, x, y, '', { w: w, cls: 'eq3-bub eq3-' + side + ' ' + (cls || 'gray') + ' hidden' }); };
  /* header strip at the top-left of the stage (the top-right corner stays clear for the player badge) */
  var strip = function (id, cls) { return I(id, 30, 16, '', { w: 560, cls: 'eq3-strip ' + (cls || 'blue') + ' hidden' }); };
  var head = function (a, id, title, sub) { a.text(id, '<b>' + title + '</b>' + (sub ? '<span>' + sub + '</span>' : '')); };

  /* heat meter (0-10) above a person */
  var meter = function (id, x, y) {
    return I(id, x, y, '<span class="eq3-ml">heat</span><span class="eq3-trk"><i id="' + id + '-f"></i></span><b id="' + id + '-v"></b>', { w: 124, cls: 'eq3-meter hidden' });
  };
  var heat = function (a, id, v) {
    a.css(id + '-f', 'width', (v * 10) + '%');
    a.text(id + '-v', v + '/10');
    tone(a, id, v >= 7 ? 'red' : v >= 4 ? 'amber' : 'green');
  };

  var S = [];

  /* ======================= 1. Conflict with emotional intelligence ======================= */
  var cfCode = [
    '# When conflict starts',
    '- Heat rises fast: voice, face, body',
    '- Amygdala hijack (Goleman): thinking narrows',
    '',
    '# 1. Notice and pause',
    '- Name it to yourself: “I’m getting angry”',
    '- Breathe; ask for a short break if needed',
    '',
    '# 2. Separate the person from the problem',
    'Soft on people, hard on the issue (Fisher & Ury)',
    '',
    '# 3. Speak with “I”, not “you”',
    '✗ “You always send designs late!”',
    '✓ “When the file came late, I felt stressed —',
    '   I need three days to test. Can we agree a date?”',
    'Observation → feeling → need → request (Rosenberg)',
    '',
    '# 4. Listen for their need',
    '- Paraphrase their view before you reply',
    '- Ask: “What matters most to you here?”',
    '',
    '# 5. Find the shared goal',
    '- Agree next steps: who, what, by when',
    '- Repair: “I said ‘always’. That wasn’t fair.”'
  ];
  var cfAt = finder('conflict-eq', cfCode);
  /* the facts of the case: testing needs 3 days, the file came 2 days late */
  var CF_NEED = 3, CF_LATE = 2, CF_LEFT = CF_NEED - CF_LATE;
  if (CF_LEFT !== 1) throw new Error('conflict-eq: case data');
  /* the agreed plan: handoff on day 2 (Tue) at 17:00, testing Wed..Fri (days 3..5), demo Monday */
  var CF_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var CF_HANDOFF = 2, CF_LASTTEST = 5;
  var CF_TEST = CF_LASTTEST - CF_HANDOFF;
  if (CF_TEST < CF_NEED) throw new Error('conflict-eq: plan data');
  /* heat per step: [Priya, Marco]. Once Priya pauses (step 3) her heat never rises; both end calm. */
  var CF_HEAT = [[7, 5], [9, 8], [5, 8], [4, 7], [4, 5], [3, 5], [3, 3], [2, 2], [2, 2]];
  (function () {
    if (CF_HEAT.length !== 9) throw new Error('conflict-eq: heat data');
    for (var k = 3; k < CF_HEAT.length; k++) if (CF_HEAT[k][0] > CF_HEAT[k - 1][0]) throw new Error('conflict-eq: heat data');
    var last = CF_HEAT[CF_HEAT.length - 1];
    if (last[0] > 3 || last[1] > 3) throw new Error('conflict-eq: heat data');
  })();
  var CF_NVC = [
    ['Observation', 'what happened', '“The file came 2 days late.”', 'blue'],
    ['Feeling', 'my emotion', '“I felt stressed.”', 'purple'],
    ['Need', 'what matters to me', '“I need ' + CF_NEED + ' days to test.”', 'amber'],
    ['Request', 'a clear, doable ask', '“Can we agree a handoff date?”', 'green']
  ];
  var CF_PAUSE = [
    ['Name it', '“I’m getting angry.”', 'blue'],
    ['Breathe', 'slow out-breath: 4 in · 6 out', 'purple'],
    ['Pause', '“Can we take ten minutes?”', 'green']
  ];
  var CF_ALL = ['c1-hd', 'c1-sit', 'c1-brain', 'c1-ptag', 'c1-pp', 'c1-you', 'c1-i', 'c1-nt', 'c1-ice', 'c1-goal',
    'c1-pri', 'c1-mar', 'c1-mp', 'c1-mm', 'c1-bp', 'c1-bm', 'c1-sum', 'c1-moral'].concat(ids('c1-p', 3), ids('c1-n', 4));
  var CF_PEOPLE = 'c1-hd c1-pri c1-mar c1-mp c1-mm';
  var h0 = function (j) { return Math.max.apply(null, CF_HEAT.map(function (h) { return h[j]; })); };
  var cfHeat = function (a, k) { heat(a, 'c1-mp', CF_HEAT[k][0]); heat(a, 'c1-mm', CF_HEAT[k][1]); };
  var cfLit = function (a, pre, n, upto) { range(n).forEach(function (k) { if (k < upto) a.add(pre + k, 'eq3-on'); else a.rm(pre + k, 'eq3-on'); }); };
  S.push({
    level: 'adv', id: 'conflict-eq', title: 'Conflict with Emotional Intelligence', pillar: 'Conflict', file: 'conflict.md',
    tag: 'Notice the heat, <b>pause</b>, speak with “I”, and look for the need under the words.',
    code: cfCode.join('\n'),
    html: strip('c1-hd', 'blue') +
      I('c1-sit', 120, 76, '<div class="hd">Friday 16:00 · launch review</div>' +
        '<div class="eq3-li">The new screens reached testing <b>' + CF_LATE + ' days late</b>.</div>' +
        '<div class="eq3-li">Testing needs ' + CF_NEED + ' days → only <b>' + CF_LEFT + ' day</b> left before Monday’s demo.</div>' +
        '<div class="eq3-li">Priya (QA lead) has worked late all week.</div>', { w: 560, cls: 'card amber hidden' }) +
      I('c1-brain', 120, 76, '<div class="hd">Amygdala hijack · the alarm takes over</div>' +
        '<div class="eq3-two"><div class="eq3-box red eq3-on"><b>Alarm system</b><small>amygdala · fast, emotional</small></div>' +
        '<div class="eq3-box gray eq3-dim"><b>Thinking brain</b><small>prefrontal cortex · slow, careful</small></div></div>' +
        '<div class="eq3-row"><span class="chip red">fight: blame back</span><span class="chip amber">flight: walk out</span><span class="chip gray">freeze: go silent</span></div>',
        { w: 560, cls: 'card red hidden' }) +
      CF_PAUSE.map(function (p, k) {
        return I('c1-p' + k, 120 + k * 195, 76, '<em>' + (k + 1) + '</em><b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 170, h: 104, cls: 'eq3-tile ' + p[2] + ' hidden' });
      }).join('') +
      I('c1-ptag', 120, 200, 'Putting a feeling into words often makes it less intense', { w: 560, cls: 'eq3-tag blue hidden' }) +
      I('c1-pp', 120, 76, '<div class="hd">Soft on the person · hard on the problem</div><div class="eq3-cols">' +
        '<div class="eq3-col green"><b>The person</b><div class="eq3-li">Marco · a colleague I respect</div><div class="eq3-li">He wants the launch to work too</div></div>' +
        '<div class="eq3-col amber"><b>The problem</b><div class="eq3-li">The design handoff was late</div><div class="eq3-li">Testing is squeezed to ' + CF_LEFT + ' day</div></div></div>',
        { w: 560, cls: 'card gray hidden' }) +
      I('c1-you', 120, 76, '<b>✗</b> “You <u>always</u> send designs late!”<small>blame · a label · “always” — he will defend, not listen</small>', { w: 560, cls: 'eq3-say red hidden' }) +
      I('c1-i', 120, 156, '<b>✓</b> “When the file came ' + CF_LATE + ' days late, I felt stressed — I need ' + CF_NEED + ' days to test. Can we agree a handoff date?”<small>what happened · feeling · need · request</small>', { w: 560, cls: 'eq3-say green hidden' }) +
      CF_NVC.map(function (n, k) {
        return I('c1-n' + k, 30 + k * 186, 76, '<b>' + n[0] + '</b><span>' + n[1] + '</span><small>' + n[2] + '</small>', { w: 172, h: 112, cls: 'eq3-tile ' + n[3] + ' hidden' });
      }).join('') +
      I('c1-nt', 140, 204, 'Observation → feeling → need → request · Nonviolent Communication', { w: 520, cls: 'eq3-tag purple hidden' }) +
      I('c1-ice', 120, 66, '<div class="eq3-above"><small>what Marco says · his position</small><b>“Your test plan is too strict!”</b></div>' +
        '<div class="eq3-below"><small>underneath · his needs and worries</small>' +
        '<div>The client changed the specs on Tuesday</div><div>He is worried Monday’s demo will fail</div><div>He feels blamed for something he couldn’t control</div></div>',
        { w: 560, h: 184, cls: 'eq3-ice hidden' }) +
      I('c1-goal', 120, 76, '<div class="hd">Shared goal: a demo that works on Monday</div>' +
        '<div class="eq3-fld"><i>Design handoff</i><b>' + CF_DAYS[CF_HANDOFF] + ' 17:00 · Marco</b></div>' +
        '<div class="eq3-fld"><i>Testing</i><b>' + CF_DAYS[CF_HANDOFF + 1] + '–' + CF_DAYS[CF_LASTTEST] + ' · ' + CF_TEST + ' days · Priya</b></div>' +
        '<div class="eq3-fld"><i>Spec changes</i><b>Marco tells Priya the same day</b></div>' +
        '<div class="eq3-fld"><i>Check-in</i><b>10 min daily, 9:30 · both</b></div>', { w: 560, cls: 'card green hidden' }) +
      I('c1-sum', 120, 62, '<div class="hd">Heat over the conversation · step by step</div>' + [['Priya', 0, 'blue'], ['Marco', 1, 'purple']].map(function (r) {
        return '<div class="eq3-hrow ' + r[2] + '"><b>' + r[0] + '</b><span class="eq3-spark">' + CF_HEAT.map(function (h, k) {
          var v = h[r[1]];
          return '<i class="' + (v >= 7 ? 'red' : v >= 4 ? 'amber' : 'green') + '" style="height:' + (v * 3.6) + 'px" title="' + (k + 1) + '"></i>';
        }).join('') + '</span><em>' + h0(r[1]) + ' → ' + CF_HEAT[CF_HEAT.length - 1][r[1]] + '</em></div>';
      }).join('') + '<div class="eq3-hnote">The peak came early. The pause turned it around.</div>', { w: 560, cls: 'card gray hidden' }) +
      meter('c1-mp', 20, 262) + meter('c1-mm', 656, 262) +
      fig('c1-pri', 48, 296, 'Priya', 'QA lead · you', 'blue') +
      fig('c1-mar', 688, 296, 'Marco', 'designer', 'purple') +
      bub('c1-bp', 140, 284, 250, 'l', 'blue') +
      bub('c1-bm', 410, 284, 250, 'r', 'purple') +
      moral('c1-moral', 'Calm yourself first, then solve the problem together'),
    steps: [
      { line: cfAt('# When conflict starts', '- Heat rises fast'), say: 'Friday, a late design file, a squeezed test plan. Priya is tired — and her <b>heat</b> rises fast.', run: function (a) {
        head(a, 'c1-hd', 'When conflict starts', 'the heat rises before we think');
        a.text('c1-bp', '“You <b>always</b> send designs late!”');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-sit c1-bp');
        mood(a, 'c1-pri', 'ang'); mood(a, 'c1-mar', 'sad');
        cfHeat(a, 0);
      }, wait: 3800 },
      { line: cfAt('- Amygdala hijack'), say: 'Marco fires back. In an <b>amygdala hijack</b> the alarm system takes over and careful thinking narrows.', run: function (a) {
        head(a, 'c1-hd', 'Amygdala hijack', 'fight, flight or freeze');
        a.text('c1-bm', '“Well, <b>your</b> team keeps changing the test plan!”');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-brain c1-bp c1-bm');
        mood(a, 'c1-pri', 'ang'); mood(a, 'c1-mar', 'ang');
        cfHeat(a, 1);
      }, wait: 4000 },
      { line: cfAt('# 1. Notice', '- Name it', '- Breathe'), say: 'Priya <b>notices</b> it: she names the feeling to herself, breathes out slowly and asks for a short break.', run: function (a) {
        head(a, 'c1-hd', '1 · Notice and pause', 'name it · breathe · take a break');
        a.text('c1-bp', '“I’m getting angry. Can we take <b>ten minutes</b> and come back to this?”');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-p0 c1-p1 c1-p2 c1-ptag c1-bp');
        mood(a, 'c1-pri', null); mood(a, 'c1-mar', 'ang');
        cfLit(a, 'c1-p', 3, 1);
        cfHeat(a, 1); heat(a, 'c1-mm', CF_HEAT[2][1]);
        a.later(700, function () { cfLit(a, 'c1-p', 3, 2); });
        a.later(1400, function () { cfLit(a, 'c1-p', 3, 3); heat(a, 'c1-mp', CF_HEAT[2][0]); });
      }, wait: 4200 },
      { line: cfAt('# 2. Separate', 'Soft on people'), say: 'Back in the room, she splits the <b>person</b> from the <b>problem</b>: respect for Marco, firmness on the late handoff.', run: function (a) {
        head(a, 'c1-hd', '2 · Person ≠ problem', 'Fisher & Ury, “Getting to Yes”');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-pp');
        mood(a, 'c1-pri', null); mood(a, 'c1-mar', null);
        cfHeat(a, 3);
      }, wait: 3800 },
      { line: cfAt('# 3. Speak', '✗ “You always', '✓ “When the file'), say: '“You always…” invites a defence. An <b>I-statement</b> says what happened and what she needs — without a label.', run: function (a) {
        head(a, 'c1-hd', '3 · Speak with “I”', 'describe, don’t accuse');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-you c1-i');
        mood(a, 'c1-pri', null); mood(a, 'c1-mar', null);
        cfHeat(a, 4);
      }, wait: 4200 },
      { line: cfAt('Observation → feeling'), say: 'The four parts: <b>observation</b>, <b>feeling</b>, <b>need</b>, <b>request</b> — facts first, then a clear ask.', run: function (a) {
        head(a, 'c1-hd', 'The four parts of an I-statement', 'Marshall Rosenberg’s model');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-n0 c1-n1 c1-n2 c1-n3 c1-nt');
        mood(a, 'c1-pri', null); mood(a, 'c1-mar', null);
        cfHeat(a, 5);
        cfLit(a, 'c1-n', 4, 1);
        range(3).forEach(function (k) { a.later(500 + k * 500, function () { cfLit(a, 'c1-n', 4, k + 2); }); });
      }, wait: 4000 },
      { line: cfAt('# 4. Listen', '- Paraphrase', '- Ask:'), say: 'Then she <b>listens</b> and paraphrases. Under Marco’s position sits a need: the client changed the specs, and he fears the demo failing.', run: function (a) {
        head(a, 'c1-hd', '4 · Listen for the need', 'the iceberg: position above, needs below');
        a.text('c1-bp', '“So the client changed the specs on Tuesday and you had to redo the screens?”');
        a.text('c1-bm', '“Yes. And I’m worried the demo fails.”');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-ice c1-bp c1-bm');
        mood(a, 'c1-pri', null); mood(a, 'c1-mar', null);
        cfHeat(a, 6);
      }, wait: 4400 },
      { line: cfAt('# 5. Find', '- Agree next'), say: 'Now they share one goal — a demo that works — and agree <b>who does what by when</b>. ' + CF_TEST + ' testing days fit again.', run: function (a) {
        head(a, 'c1-hd', '5 · Shared goal, clear next steps', 'who · what · by when');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-goal');
        mood(a, 'c1-pri', 'hap'); mood(a, 'c1-mar', 'hap');
        cfHeat(a, 7);
      }, wait: 4000 },
      { line: cfAt('- Repair'), say: 'Finally, a small <b>repair</b>: Priya owns her “always”. Repairs keep the relationship strong for the next conflict.', run: function (a) {
        head(a, 'c1-hd', 'Repair', 'own your part, briefly');
        a.text('c1-bp', '“I said ‘always’. That wasn’t fair — sorry.”');
        a.text('c1-bm', '“Thanks. I should have warned you sooner.”');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-sum c1-bp c1-bm c1-moral');
        mood(a, 'c1-pri', 'hap'); mood(a, 'c1-mar', 'hap');
        cfHeat(a, 8);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Giving & receiving hard feedback ======================= */
  var fbCode = [
    '# Before you give it',
    '- Check your intent: to help, not to vent',
    '- Private, soon, specific',
    '',
    '# SBI: Situation – Behaviour – Impact',
    'Situation: “In Tuesday’s client call…”',
    'Behaviour: “…you interrupted Ana three times.”',
    'Impact: “She stopped sharing her concerns.”',
    '- Then ask: “How did you see it?”',
    '',
    '# Avoid',
    '✗ The “sandwich”: praise hides the message',
    '✗ Labels: “rude”, “always”, “never”',
    '',
    '# Care + challenge',
    '- Care personally AND challenge directly',
    '  (Radical Candor, Kim Scott)',
    '',
    '# Receiving hard feedback',
    '- Notice your trigger: truth, relationship, identity',
    '  (Stone & Heen)',
    '- Breathe, say thanks, ask for an example',
    '',
    '# Close the loop',
    '- One next step and a check-in date'
  ];
  var fbAt = finder('hard-feedback', fbCode);
  /* the client call: 30 minutes; Sam interrupted at these minutes — must be exactly three */
  var FB_LEN = 30, FB_INT = [6, 14, 23];
  if (FB_INT.length !== 3 || FB_INT.some(function (m) { return m <= 0 || m >= FB_LEN; })) throw new Error('hard-feedback: call data');
  var FB_SBI = [
    ['S', 'Situation', 'when and where', '“In Tuesday’s client call…”', 'blue'],
    ['B', 'Behaviour', 'what you saw or heard', '“…you interrupted Ana three times.”', 'purple'],
    ['I', 'Impact', 'what it caused', '“She stopped sharing her concerns.”', 'amber']
  ];
  /* care (0/1) x challenge (0/1) */
  var FB_Q = [
    ['Ruinous empathy', 'kind, but nothing changes', 1, 0, 'amber'],
    ['Radical candor', 'kind and clear', 1, 1, 'green'],
    ['Manipulative insincerity', 'neither', 0, 0, 'gray'],
    ['Obnoxious aggression', 'clear, but hurtful', 0, 1, 'red']
  ];
  var FB_GX = 190, FB_GY = 62, FB_CW = 214, FB_CH = 104;  /* grid origin and cell size */
  var fbQ = function (k) { return { x: FB_GX + FB_Q[k][3] * FB_CW, y: FB_GY + (1 - FB_Q[k][2]) * FB_CH }; };
  if (FB_Q[1][2] !== 1 || FB_Q[1][3] !== 1) throw new Error('hard-feedback: quadrant data');
  var FB_DOT = function (k) { var q = fbQ(k); return { x: q.x + FB_CW - 30, y: q.y + 12 }; };
  var FB_TRIG = [
    ['Truth', '“That’s not what happened.”'],
    ['Relationship', '“Who are you to tell me?”'],
    ['Identity', '“I’m just bad with clients.”']
  ];
  var FB_ALL = ['c2-hd', 'c2-intent', 'c2-tl', 'c2-ask', 'c2-sand', 'c2-dot', 'c2-ax1', 'c2-ax2', 'c2-rcv', 'c2-plan',
    'c2-len', 'c2-sam', 'c2-bl', 'c2-bs', 'c2-moral'].concat(ids('c2-t', 3), ids('c2-q', 4));
  var FB_PEOPLE = 'c2-hd c2-len c2-sam';
  var FB_GRID = 'c2-q0 c2-q1 c2-q2 c2-q3 c2-ax1 c2-ax2 c2-dot';
  var fbDot = function (a, k) { var d = FB_DOT(k); a.move('c2-dot', d.x, d.y); };
  var fbTiles = function (n) { return ids('c2-t', n).join(' '); };
  S.push({
    level: 'adv', id: 'hard-feedback', title: 'Giving & Receiving Hard Feedback', pillar: 'Feedback', file: 'feedback.md',
    tag: 'Use <b>SBI</b> to say what happened and why it matters — and stay open when it is your turn to hear it.',
    code: fbCode.join('\n'),
    html: strip('c2-hd', 'purple') +
      I('c2-intent', 120, 76, '<div class="hd">Before you speak: check your intent</div>' +
        '<div class="eq3-li eq3-yes">✓ To help Sam grow and protect the client relationship</div>' +
        '<div class="eq3-li eq3-no">✗ To vent, or to prove I was right</div>' +
        '<div class="eq3-row"><span class="chip blue">private</span><span class="chip purple">soon · within a day or two</span><span class="chip green">specific</span></div>',
        { w: 560, cls: 'card purple hidden' }) +
      FB_SBI.map(function (t, k) {
        return I('c2-t' + k, 30 + k * 250, 70, '<b><em>' + t[0] + '</em> ' + t[1] + '</b><span>' + t[2] + '</span><small>' + t[3] + '</small>', { w: 236, h: 104, cls: 'eq3-tile eq3-sbi ' + t[4] + ' hidden' });
      }).join('') +
      I('c2-tl', 120, 182, '<div class="eq3-tlh"><span>Client call · ' + FB_LEN + ' min</span><span>' + FB_INT.length + ' interruptions</span></div>' +
        '<div class="eq3-tlt">' + FB_INT.map(function (m) {
          return '<i style="left:' + (100 * m / FB_LEN).toFixed(1) + '%"><em>' + m + '′</em></i>';
        }).join('') + '</div>' +
        '<div class="eq3-tlf"><span class="eq3-ok">✓ fact: “interrupted Ana ' + FB_INT.length + ' times”</span><span class="eq3-bad">✗ label: “you’re rude”</span></div>',
        { w: 560, cls: 'card gray hidden' }) +
      I('c2-ask', 120, 194, 'Feedback is a conversation, not a verdict — ask before you conclude', { w: 560, cls: 'eq3-tag blue hidden' }) +
      I('c2-sand', 120, 66, '<div class="hd">Two habits that blur the message</div><div class="eq3-cols">' +
        '<div class="eq3-col amber"><b>The “sandwich”</b><div class="eq3-sw"><span>praise</span><span class="eq3-lost">the real message</span><span>praise</span></div>' +
        '<small class="eq3-note">Many people hear only the praise.</small></div>' +
        '<div class="eq3-col red"><b>Labels</b><div class="eq3-li eq3-no">✗ “You’re rude.”</div><div class="eq3-li eq3-no">✗ “You <u>always</u> do this.”</div><div class="eq3-li eq3-no">✗ “You <u>never</u> listen.”</div></div></div>',
        { w: 560, cls: 'card gray hidden' }) +
      FB_Q.map(function (q, k) {
        var p = fbQ(k);
        return I('c2-q' + k, p.x, p.y, '<b>' + q[0] + '</b><small>' + q[1] + '</small>', { w: FB_CW - 6, h: FB_CH - 6, cls: 'eq3-quad ' + q[4] + ' hidden' });
      }).join('') +
      I('c2-ax1', FB_GX - 34, FB_GY, '<span>care personally →</span>', { w: 26, h: 2 * FB_CH - 6, cls: 'eq3-axv hidden' }) +
      I('c2-ax2', FB_GX, FB_GY + 2 * FB_CH + 2, 'challenge directly →', { w: 2 * FB_CW - 6, cls: 'eq3-axh hidden' }) +
      I('c2-dot', FB_DOT(0).x, FB_DOT(0).y, 'Lena', { cls: 'eq3-dot hidden' }) +
      I('c2-rcv', 120, 70, '<div class="hd">Your turn to hear it: notice the trigger</div>' +
        FB_TRIG.map(function (t) { return '<div class="eq3-li"><b>' + t[0] + '</b> trigger · ' + t[1] + '</div>'; }).join('') +
        '<div class="eq3-li eq3-yes">Breathe · thank them · ask for an example · decide later what to use</div>',
        { w: 560, cls: 'card blue hidden' }) +
      I('c2-plan', 120, 76, '<div class="hd">Agreed next step</div>' +
        '<div class="eq3-fld"><i>Next client call</i><b>pause 3 seconds before speaking</b></div>' +
        '<div class="eq3-fld"><i>Questions</i><b>write them down, ask at the end</b></div>' +
        '<div class="eq3-fld"><i>Check-in</i><b>Friday · 15 minutes</b></div>', { w: 560, cls: 'card green hidden' }) +
      fig('c2-len', 48, 296, 'Lena', 'team lead', 'purple eq3-mgr') +
      fig('c2-sam', 688, 296, 'Sam', 'analyst', 'blue') +
      bub('c2-bl', 140, 294, 250, 'l', 'purple') +
      bub('c2-bs', 410, 294, 250, 'r', 'blue') +
      moral('c2-moral', 'Specific, kind and clear — and open when it comes back to you'),
    steps: [
      { line: fbAt('# Before you give it', '- Check your intent', '- Private'), say: 'Lena needs to give Sam hard feedback. First she checks her <b>intent</b>: to help, not to vent.', run: function (a) {
        head(a, 'c2-hd', 'Before you give it', 'intent · private · soon · specific');
        a.text('c2-bl', 'Am I calm enough? What do I want for Sam?');
        paint(a, FB_ALL, FB_PEOPLE + ' c2-intent c2-bl');
        a.add('c2-bl', 'eq3-think');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', null);
      }, wait: 3800 },
      { line: fbAt('# SBI', 'Situation:'), say: '<b>SBI</b> starts with the <b>situation</b>: when and where — so Sam knows exactly which moment she means.', run: function (a) {
        head(a, 'c2-hd', 'SBI: Situation', 'Center for Creative Leadership model');
        a.rm('c2-bl', 'eq3-think');
        a.text('c2-bl', '“Sam, can I share something about Tuesday’s client call?”');
        paint(a, FB_ALL, FB_PEOPLE + ' ' + fbTiles(1) + ' c2-bl');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', null);
      }, wait: 3600 },
      { line: fbAt('Behaviour:'), say: '<b>Behaviour</b> is what a camera would record: three interruptions — a fact, not a label like “rude”.', run: function (a) {
        head(a, 'c2-hd', 'SBI: Behaviour', 'what a camera would record');
        a.rm('c2-bl', 'eq3-think');
        a.text('c2-bl', '“…you interrupted Ana <b>three times</b>.”');
        paint(a, FB_ALL, FB_PEOPLE + ' ' + fbTiles(2) + ' c2-tl c2-bl');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', null);
      }, wait: 4000 },
      { line: fbAt('Impact:'), say: '<b>Impact</b> says why it matters: the client went quiet, and the team missed her budget worry.', run: function (a) {
        head(a, 'c2-hd', 'SBI: Impact', 'why it matters');
        a.rm('c2-bl', 'eq3-think');
        a.text('c2-bl', '“After that, she stopped sharing her concerns — we missed her budget worry.”');
        paint(a, FB_ALL, FB_PEOPLE + ' ' + fbTiles(3) + ' c2-bl');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', 'sad');
      }, wait: 4000 },
      { line: fbAt('- Then ask'), say: 'Then she <b>asks</b> for Sam’s view. There may be a reason she can’t see — and asking keeps it a two-way talk.', run: function (a) {
        head(a, 'c2-hd', 'Then ask', 'curiosity, not a verdict');
        a.rm('c2-bl', 'eq3-think');
        a.text('c2-bl', '“How did you see it?”');
        a.text('c2-bs', '“I was worried we’d run out of time before the demo.”');
        paint(a, FB_ALL, FB_PEOPLE + ' ' + fbTiles(3) + ' c2-ask c2-bl c2-bs');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', null);
      }, wait: 4200 },
      { line: fbAt('# Avoid', '✗ The “sandwich”', '✗ Labels'), say: 'Two habits blur the message: the <b>praise sandwich</b> hides it, and <b>labels</b> attack the person instead of the action.', run: function (a) {
        head(a, 'c2-hd', 'Avoid', 'hidden messages and labels');
        paint(a, FB_ALL, FB_PEOPLE + ' c2-sand');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', null);
      }, wait: 4000 },
      { line: fbAt('# Care + challenge', '- Care personally', '(Radical Candor'), say: 'Kindness alone changes nothing; bluntness alone hurts. Aim for <b>care + challenge</b> together.', run: function (a) {
        head(a, 'c2-hd', 'Care + challenge', 'Radical Candor');
        fbDot(a, 0);
        paint(a, FB_ALL, 'c2-hd ' + FB_GRID);
        a.rm(ids('c2-q', 4), 'eq3-on');
        a.add('c2-q0', 'eq3-on');
        a.later(900, function () { fbDot(a, 1); a.rm('c2-q0', 'eq3-on'); a.add('c2-q1', 'eq3-on'); });
      }, wait: 4200 },
      { line: fbAt('# Receiving', '- Notice your trigger', '(Stone & Heen)', '- Breathe, say thanks'), say: 'Now Sam is <b>receiving</b>. Spot the trigger — truth, relationship or identity — then breathe and ask for an example.', run: function (a) {
        head(a, 'c2-hd', 'Receiving hard feedback', 'Stone & Heen, “Thanks for the Feedback”');
        a.rm('c2-bl', 'eq3-think');
        a.text('c2-bs', '“Thanks for telling me. Can you show me one moment from the call?”');
        paint(a, FB_ALL, FB_PEOPLE + ' c2-rcv c2-bs');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', null);
      }, wait: 4400 },
      { line: fbAt('# Close the loop', '- One next step'), say: 'They <b>close the loop</b>: one small, concrete change and a date to check in.', run: function (a) {
        head(a, 'c2-hd', 'Close the loop', 'one step · one date');
        a.rm('c2-bl', 'eq3-think');
        a.text('c2-bl', '“Thanks for hearing it. Let’s check in on Friday.”');
        paint(a, FB_ALL, FB_PEOPLE + ' c2-plan c2-bl c2-moral');
        mood(a, 'c2-len', 'hap'); mood(a, 'c2-sam', 'hap');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Motivation & resilience ======================= */
  var mrCode = [
    '# A setback',
    '- Asha fails her cloud exam: 61 / 100 (pass: 70)',
    '',
    '# Fixed vs growth mindset (Dweck)',
    '✗ “I’m just not smart enough.”',
    '✓ “I’m not there yet. What can I change?”',
    '',
    '# Explain it well: the 3 Ps (Seligman)',
    '- Personal: “Networking beat me”, not “I’m useless”',
    '- Pervasive: “this exam”, not “everything”',
    '- Permanent: “this time”, not “always”',
    '',
    '# What keeps you going (Deci & Ryan)',
    'Autonomy: choose how you study',
    'Competence: see yourself improve',
    'Relatedness: learn with others',
    '- An inner “why” outlasts rewards',
    '',
    '# Small wins',
    '- Start with the weakest part',
    '- Track progress weekly; rest is part of the plan',
    '',
    '# Resilience = dip, recover, grow',
    '- Low for weeks? Talk to someone you trust,',
    '  or to a doctor or counsellor'
  ];
  var mrAt = finder('resilience-motivation', mrCode);
  var MR_PASS = 70;
  var MR_SEC = [['Compute', 78], ['Storage', 72], ['Networking', 38], ['Security', 56]];
  var MR_TOTAL = MR_SEC.reduce(function (s, r) { return s + r[1]; }, 0) / MR_SEC.length;
  var MR_WEAK = MR_SEC.reduce(function (b, r, k) { return r[1] < MR_SEC[b][1] ? k : b; }, 0);
  if (MR_TOTAL !== 61 || MR_WEAK !== 2) throw new Error('resilience-motivation: exam data');
  /* weekly practice tests after the setback, then the resit; there must be a dip, and the resit must pass */
  var MR_WEEKS = [61, 66, 63, 71, 75], MR_RESIT = 79;
  (function () {
    var dip = MR_WEEKS.some(function (v, k) { return k > 0 && v < MR_WEEKS[k - 1]; });
    if (MR_WEEKS[0] !== MR_TOTAL || !dip || MR_RESIT < MR_PASS) throw new Error('resilience-motivation: progress data');
  })();
  var MR_DIPW = MR_WEEKS.reduce(function (b, v, k) { return k > 0 && v < MR_WEEKS[k - 1] ? k : b; }, -1);
  var MR_PS = [
    ['Personal', '“I’m useless.”', '“Networking beat me.”'],
    ['Pervasive', '“I fail at everything.”', '“This one exam.”'],
    ['Permanent', '“I’ll always fail.”', '“This time.”']
  ];
  var MR_SDT = [
    ['Autonomy', 'I choose how I study', 'labs, not just videos', 'blue'],
    ['Competence', 'I can see myself improve', 'weekly practice tests', 'purple'],
    ['Relatedness', 'I learn with others', 'Mei’s study group', 'green']
  ];
  var MR_WHY = ['Pass the exam', 'Design systems that don’t break', 'Feel capable — and help my team'];
  var mrBars = function () {
    return '<div class="hd">Exam result · overall ' + MR_TOTAL + ' / 100 · pass ' + MR_PASS + '</div><div class="eq3-bars">' +
      '<span class="eq3-pass" style="left:calc(110px + (100% - 160px) * ' + (MR_PASS / 100) + ')"><em>pass ' + MR_PASS + '</em></span>' +
      MR_SEC.map(function (r, k) {
        return '<div class="eq3-br" id="c3-r' + k + '"><span>' + r[0] + '</span><span class="eq3-trk"><i id="c3-f' + k + '"></i></span><b>' + r[1] + '</b></div>';
      }).join('') + '</div>';
  };
  var mrFill = function (a, on) { MR_SEC.forEach(function (r, k) { a.css('c3-f' + k, 'width', (on ? r[1] : 0) + '%'); tone(a, 'c3-r' + k, r[1] >= MR_PASS ? 'green' : r[1] >= 50 ? 'amber' : 'red'); }); };
  var MR_CH = 1.1;   /* px per point in the weekly chart */
  var mrChart = function () {
    var vals = MR_WEEKS.concat([MR_RESIT]);
    return '<div class="hd">Practice tests · weekly</div><div class="eq3-chart" style="height:' + (100 * MR_CH) + 'px">' +
      '<span class="eq3-cpass" style="bottom:' + (MR_PASS * MR_CH) + 'px"><em>pass ' + MR_PASS + '</em></span>' +
      vals.map(function (v, k) {
        var last = k === vals.length - 1;
        var cls = last ? 'green eq3-resit' : k === MR_DIPW ? 'amber' : v >= MR_PASS ? 'green' : 'blue';
        return '<span class="eq3-col-b ' + cls + '" id="c3-w' + k + '" style="left:' + (k * 14 + 2) + '%"><i style="height:' + (v * MR_CH) + 'px"><b>' + v + '</b></i><em>' + (last ? 'resit' : 'W' + (k + 1)) + '</em></span>';
      }).join('') + '</div>';
  };
  var MR_ALL = ['c3-hd', 'c3-bars', 'c3-mind', 'c3-ps', 'c3-why', 'c3-rew', 'c3-focus', 'c3-chart', 'c3-dipn', 'c3-curve', 'c3-help',
    'c3-asha', 'c3-mei', 'c3-ba', 'c3-bm', 'c3-moral'].concat(ids('c3-s', 3));
  var mrKnobs = function (a, right) { range(3).forEach(function (k) { a.css('c3-k' + k, 'left', right ? 'calc(100% - 16px)' : '0px'); tone(a, 'c3-p' + k, right ? 'green' : 'red'); }); };
  var mrWeeks = function (a, n) { range(MR_WEEKS.length + 1).forEach(function (k) { if (k < n) a.rm('c3-w' + k, 'eq3-off'); else a.add('c3-w' + k, 'eq3-off'); }); };
  S.push({
    level: 'adv', id: 'resilience-motivation', title: 'Motivation & Resilience', pillar: 'Motivation', file: 'motivation.md',
    tag: 'Read a setback as <b>“not yet”</b>, find your own “why”, and rebuild with small wins.',
    code: mrCode.join('\n'),
    html: strip('c3-hd', 'green') +
      I('c3-bars', 120, 66, mrBars(), { w: 560, cls: 'card gray hidden' }) +
      I('c3-focus', 120, 252, 'Start with <b>' + MR_SEC[MR_WEAK][0] + '</b> (' + MR_SEC[MR_WEAK][1] + '): one 45-minute lab a day', { w: 560, cls: 'eq3-tag amber hidden' }) +
      I('c3-mind', 120, 70, '<div class="hd">Two ways to read the same result · Carol Dweck</div><div class="eq3-cols">' +
        '<div class="eq3-col red" id="c3-fx"><b>Fixed mindset</b><div class="eq3-li">Ability is set at birth</div><div class="eq3-li">Avoid hard things</div><div class="eq3-li">Setback = “I’m not good”</div></div>' +
        '<div class="eq3-col green" id="c3-gr"><b>Growth mindset</b><div class="eq3-li">Ability grows with practice</div><div class="eq3-li">Seek useful challenge</div><div class="eq3-li">Setback = information</div></div></div>',
        { w: 560, cls: 'card gray hidden' }) +
      I('c3-ps', 120, 70, '<div class="hd">The 3 Ps · how you explain a setback</div>' + MR_PS.map(function (p, k) {
        return '<div class="eq3-ps red" id="c3-p' + k + '"><b>' + p[0] + '</b><span class="eq3-pl">' + p[1] + '</span><span class="eq3-slide"><i id="c3-k' + k + '"></i></span><span class="eq3-pr">' + p[2] + '</span></div>';
      }).join(''), { w: 560, cls: 'card gray hidden' }) +
      MR_SDT.map(function (t, k) {
        return I('c3-s' + k, 120 + k * 195, 76, '<b>' + t[0] + '</b><span>' + t[1] + '</span><small>' + t[2] + '</small>', { w: 170, h: 112, cls: 'eq3-tile ' + t[3] + ' hidden' });
      }).join('') +
      I('c3-why', 180, 62, '<div class="hd">Ask “why?” until it is yours</div>' + MR_WHY.map(function (w, k) {
        return (k ? '<div class="eq3-wa">↓ why?</div>' : '') + '<div class="eq3-wl" id="c3-y' + k + '">' + w + '</div>';
      }).join(''), { w: 340, cls: 'card green hidden' }) +
      I('c3-rew', 550, 120, '<b>Reward: a bonus</b><small>a reward helps start — an inner why keeps you going</small>', { w: 200, cls: 'eq3-rew hidden' }) +
      I('c3-chart', 120, 56, mrChart(), { w: 560, cls: 'card gray hidden' }) +
      I('c3-dipn', 120, 262, 'Week ' + (MR_DIPW + 1) + ': a busy week, score dipped — she rested and kept going', { w: 560, cls: 'eq3-tag amber hidden' }) +
      I('c3-curve', 120, 62, '<div class="hd">Resilience is not “never fall”</div>' +
        '<svg class="eq3-cv" viewBox="0 0 520 110" aria-hidden="true">' +
        '<line class="eq3-cvb" x1="10" y1="52" x2="510" y2="52"/>' +
        '<path class="eq3-cvp" d="M10 52 C70 52 80 100 130 100 C190 100 200 54 270 46 C340 38 400 22 510 10"/>' +
        '<circle cx="130" cy="100" r="5"/><circle cx="270" cy="46" r="5"/><circle cx="510" cy="10" r="5"/></svg>' +
        '<div class="eq3-cvl"><span style="left:6%">setback</span><span style="left:25%">dip</span><span style="left:52%">recover</span><span style="left:95%">grow</span></div>',
        { w: 560, cls: 'card green hidden' }) +
      I('c3-help', 120, 258, 'Low for weeks, or hard to cope? Talk to someone you trust — or a doctor or counsellor.', { w: 560, cls: 'eq3-tag amber hidden' }) +
      fig('c3-asha', 48, 296, 'Asha', 'cloud engineer', 'blue') +
      fig('c3-mei', 688, 296, 'Mei', 'study buddy', 'green') +
      bub('c3-ba', 140, 290, 300, 'l', 'blue') +
      bub('c3-bm', 410, 290, 250, 'r', 'green') +
      moral('c3-moral', 'Not “never fall” — fall, learn, and get back up with help'),
    steps: [
      { line: mrAt('# A setback', '- Asha fails'), say: 'Asha studied for weeks and scored <b>' + MR_TOTAL + '</b>. The pass mark is ' + MR_PASS + '. It stings.', run: function (a) {
        head(a, 'c3-hd', 'A setback', 'what happens next matters more');
        paint(a, MR_ALL, 'c3-hd c3-bars c3-asha');
        mrFill(a, false); a.rm(ids('c3-r', 4), 'eq3-hi');
        a.later(200, function () { mrFill(a, true); });
        mood(a, 'c3-asha', 'sad');
      }, wait: 3600 },
      { line: mrAt('# Fixed vs growth', '✗ “I’m just'), say: 'Her first thought is a <b>fixed</b> one: ability is set, so failing means “I’m not good enough”.', run: function (a) {
        head(a, 'c3-hd', 'Fixed mindset', 'a natural first reaction');
        a.text('c3-ba', 'I’m just not smart enough for cloud.');
        paint(a, MR_ALL, 'c3-hd c3-mind c3-asha c3-ba');
        a.add('c3-ba', 'eq3-think'); a.add('c3-gr', 'eq3-dim'); a.rm('c3-fx', 'eq3-dim');
        mood(a, 'c3-asha', 'sad');
      }, wait: 3800 },
      { line: mrAt('✓ “I’m not there yet'), say: 'Then she reframes with a <b>growth</b> mindset: “not yet”. The score becomes information, not a verdict.', run: function (a) {
        head(a, 'c3-hd', 'Growth mindset', 'the power of “yet”');
        a.text('c3-ba', 'I’m not there <b>yet</b>. What can I change?');
        paint(a, MR_ALL, 'c3-hd c3-mind c3-asha c3-ba');
        a.add('c3-ba', 'eq3-think'); a.add('c3-fx', 'eq3-dim'); a.rm('c3-gr', 'eq3-dim');
        mood(a, 'c3-asha', null);
      }, wait: 3800 },
      { line: mrAt('# Explain it well', '- Personal:', '- Pervasive:', '- Permanent:'), say: 'How we <b>explain</b> a setback matters: make it specific, limited and temporary — not about who we are.', run: function (a) {
        head(a, 'c3-hd', 'The 3 Ps', 'Martin Seligman · explanatory style');
        paint(a, MR_ALL, 'c3-hd c3-ps c3-asha');
        mrKnobs(a, false);
        a.later(800, function () { mrKnobs(a, true); });
        mood(a, 'c3-asha', null);
      }, wait: 4200 },
      { line: mrAt('# What keeps you going', 'Autonomy:', 'Competence:', 'Relatedness:'), say: 'Motivation lasts when three needs are met: <b>autonomy</b>, <b>competence</b> and <b>relatedness</b> (Self-Determination Theory).', run: function (a) {
        head(a, 'c3-hd', 'What keeps you going', 'Deci & Ryan · Self-Determination Theory');
        a.text('c3-bm', '“Join our Tuesday study group?”');
        paint(a, MR_ALL, 'c3-hd c3-s0 c3-s1 c3-s2 c3-asha c3-mei c3-bm');
        a.rm('c3-ba', 'eq3-think');
        mood(a, 'c3-asha', 'hap'); mood(a, 'c3-mei', 'hap');
      }, wait: 4200 },
      { line: mrAt('- An inner “why”'), say: 'Rewards can help you start, but an <b>inner “why”</b> keeps you going when it gets hard.', run: function (a) {
        head(a, 'c3-hd', 'Find your own “why”', 'intrinsic beats extrinsic over time');
        paint(a, MR_ALL, 'c3-hd c3-why c3-rew c3-asha');
        a.rm(ids('c3-y', 3), 'eq3-on'); a.add('c3-y2', 'eq3-on');
        mood(a, 'c3-asha', null);
      }, wait: 3800 },
      { line: mrAt('# Small wins', '- Start with the weakest'), say: 'Small wins: start where the gap is biggest — <b>' + MR_SEC[MR_WEAK][0] + '</b> at ' + MR_SEC[MR_WEAK][1] + ' — with one short lab a day.', run: function (a) {
        head(a, 'c3-hd', 'Small wins', 'one clear next step');
        paint(a, MR_ALL, 'c3-hd c3-bars c3-focus c3-asha');
        mrFill(a, true);
        a.rm(ids('c3-r', 4), 'eq3-hi'); a.add('c3-r' + MR_WEAK, 'eq3-hi');
        mood(a, 'c3-asha', null);
      }, wait: 3800 },
      { line: mrAt('- Track progress'), say: 'She tracks a practice test each week. One week dips — she rests and carries on. The resit: <b>' + MR_RESIT + '</b>, a pass.', run: function (a) {
        head(a, 'c3-hd', 'Track progress', 'dips are normal');
        paint(a, MR_ALL, 'c3-hd c3-chart c3-dipn c3-asha');
        mrWeeks(a, 1);
        range(MR_WEEKS.length).forEach(function (k) { a.later(350 + k * 350, function () { mrWeeks(a, k + 2); }); });
        mood(a, 'c3-asha', null);
        a.later(350 * (MR_WEEKS.length + 1), function () { mood(a, 'c3-asha', 'hap'); });
      }, wait: 4600 },
      { line: mrAt('# Resilience', '- Low for weeks', 'or to a doctor'), say: 'Resilience means <b>dip, recover, grow</b> — and asking for help is part of it, not a failure.', run: function (a) {
        head(a, 'c3-hd', 'Resilience', 'and when to get help');
        paint(a, MR_ALL, 'c3-hd c3-curve c3-help c3-asha c3-moral');
        mood(a, 'c3-asha', 'hap');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'conflict-eq': {
      facts: [
        ['Amygdala hijack', 'Daniel Goleman’s name for the moment strong emotion takes over before careful thinking catches up'],
        ['Affect labelling', 'putting a feeling into words (“I’m angry”) often lowers its intensity'],
        ['Person vs problem', 'from Fisher & Ury’s “Getting to Yes”: be soft on people and hard on the issue'],
        ['Nonviolent Communication', 'Marshall Rosenberg’s four parts: observation, feeling, need, request'],
        ['Repair', 'a short apology or a light word after a clash; strong teams are not conflict-free, they repair well']
      ],
      pitfalls: [
        'Trying to solve the problem while still “hot” — pause first.',
        'Using “always” and “never”: the other person will argue about the exception.',
        'A fake I-statement: “I feel that you are lazy” is still a label.',
        'Avoiding all conflict — issues grow and resentment builds.',
        'Winning the argument but losing the working relationship.'
      ],
      uses: [
        'A clash over deadlines or priorities between two teams.',
        'A heated review comment or chat thread: move it to a call, cool down first.',
        'Disagreeing with your manager: state the observation and your need, then ask what matters to them.'
      ],
      interview: [
        { q: 'Tell me about a conflict with a colleague. How did you handle it?', a: 'Describe how you noticed your own reaction, paused, separated the person from the problem, listened for their need, and agreed concrete next steps — then the result.' },
        { q: 'A teammate snaps at you in a meeting. What do you do?', a: 'Stay calm, don’t snap back, suggest picking it up after the meeting, then talk 1:1: what happened, how it landed, what each of you needs.' }
      ]
    },

    'hard-feedback': {
      facts: [
        ['SBI', 'Situation – Behaviour – Impact, a model from the Center for Creative Leadership'],
        ['Behaviour', 'what a camera would record — observable, not a guess about intent or character'],
        ['Radical Candor', 'Kim Scott’s idea: care personally and challenge directly, at the same time'],
        ['Three triggers', 'Stone & Heen: truth, relationship and identity triggers make feedback hard to hear'],
        ['Timing', 'feedback is usually most useful soon after the event and in private']
      ],
      pitfalls: [
        'The praise sandwich: the real message gets lost.',
        'Labels and generalisations (“you’re rude”, “always”).',
        'Feedback by email or in front of others for something sensitive.',
        'Defending yourself at once when you receive feedback.',
        'No follow-up: the talk happens, then nothing changes.'
      ],
      uses: [
        'A teammate’s habit is hurting client relationships.',
        'Peer feedback after a project retrospective.',
        'Receiving tough comments in a performance review: listen, thank, ask for examples, reflect later.'
      ],
      interview: [
        { q: 'How do you give difficult feedback?', a: 'Check my intent, do it privately and soon, use SBI (situation, behaviour, impact), ask for their view, and agree one next step with a check-in.' },
        { q: 'Tell me about feedback that was hard to hear.', a: 'Name the feedback, admit the first reaction, describe how you asked for examples, what you changed, and the result.' }
      ]
    },

    'resilience-motivation': {
      facts: [
        ['Growth mindset', 'Carol Dweck: believing ability can grow changes how we respond to setbacks; effects vary by person and setting'],
        ['The 3 Ps', 'Martin Seligman: personal, pervasive, permanent — how we explain bad events shapes how quickly we recover'],
        ['Self-Determination Theory', 'Deci & Ryan: autonomy, competence and relatedness support lasting motivation'],
        ['Intrinsic vs extrinsic', 'rewards can kick-start effort; an inner reason (interest, meaning) tends to last longer'],
        ['Progress principle', 'Amabile & Kramer: seeing small progress is one of the strongest everyday motivators']
      ],
      pitfalls: [
        '“Growth mindset” as empty praise (“just try harder”) without a better strategy.',
        'Toxic positivity: skipping the disappointment instead of feeling it, then moving on.',
        'Setting goals so big that there are no visible wins for weeks.',
        'Treating rest as weakness — tired brains learn and recover slowly.',
        'Struggling alone for too long instead of asking for help.'
      ],
      uses: [
        'After a failed exam, a rejected proposal or a lost deal.',
        'Coaching a teammate who says “I’m just not a numbers person”.',
        'Planning a long goal (a certification, a language) as weekly small wins.'
      ],
      interview: [
        { q: 'Tell me about a failure and what you learned.', a: 'Own it briefly, explain it specifically (not “I’m bad at…”), describe the changes you made, the progress you tracked and the result.' },
        { q: 'How do you stay motivated on long projects?', a: 'Connect the work to a reason I care about, choose how I work where I can, make progress visible in small wins, and work with others.' }
      ]
    }
  });
})();
