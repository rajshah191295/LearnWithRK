/* Coaching & Mentoring track — Advanced lessons (level 'adv'): coaching through resistance,
 * running a mentoring programme, career conversations.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: advanced.css (every class and id prefixed co3-). */
(function () {
  'use strict';
  var I = LL.item;

  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('coaching advanced ' + name + ': note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="co3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="co3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="co3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="co3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="co3-eye" cx="27" cy="18.5" r="1.8"/><circle class="co3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="co3-mo co3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="co3-mo co3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="co3-mo co3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'co3-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'co3-hap co3-sad'); if (m) a.add(id, 'co3-' + m); };
  /* speech bubble anchored by its BOTTOM edge at y (it grows upwards); tail = px from the bubble's left edge */
  var bub = function (id, x, y, w, tail, cls) {
    return I(id, x, y, '', { w: w, h: 0, cls: 'co3-bub ' + (cls || 'gray') + ' hidden', style: '--tl:' + tail + 'px;' });
  };
  var say = function (a, id, html) { a.text(id, '<div class="co3-bi">' + html + '</div>'); };
  /* a headline strip (what the coach is doing now) */
  var strip = function (a, id, html, tone) {
    a.text(id, html); a.rm(id, 'gray blue green red amber purple'); a.add(id, tone || 'purple');
  };
  var li = function (html, cls) { return '<div class="co3-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Coaching through resistance ======================= */
  var crCode = [
    '# Resistance is information',
    'Signs: “yes, but…”, silence, blame, “just tell me”',
    'Often means: fear, lost autonomy, not ready, not their goal',
    '',
    '# The trap: the righting reflex',
    '✗ Arguing for change → they argue against it',
    '',
    '# Roll with it (Motivational Interviewing)',
    '- Reflect what you hear, without judging',
    '- Two-sided reflection: “part of you… and part of you…”',
    '- Readiness ruler: “0–10, how ready are you?”',
    '- “Why a 4 and not a 2?” → their own reasons',
    '',
    '# Hand back the choice',
    '- “It’s your call. What, if anything, will you try?”',
    '- One small experiment; review it next time',
    '',
    '# Know the limits',
    '- A performance problem → a clear manager conversation',
    '- Signs of distress → listen, signpost professional help',
    '- “Not ready now” is OK; leave the door open'
  ];
  var crAt = finder(crCode, 'coaching-resistance');
  /* readiness ruler: Sam's answer, the lower anchor the coach asks about, and the next step up */
  var CR = { score: 4, lower: 2, next: 5, max: 10 };
  if (!(CR.score >= 0 && CR.score <= CR.max && CR.lower < CR.score && CR.next === CR.score + 1)) throw new Error('coaching-resistance: ruler data');
  var ruler = function (mark, ghost, nxt) {
    return '<div class="co3-ruler">' + range(CR.max + 1).map(function (k) {
      var c = k === mark ? ' co3-on' : k === ghost ? ' co3-ghost' : k === nxt ? ' co3-next' : '';
      return '<i class="' + c.trim() + '">' + k + '</i>';
    }).join('') + '</div><div class="co3-rl"><span>not ready</span><span>very ready</span></div>';
  };
  var CR_ALL = ['co3-a-head', 'co3-a-maya', 'co3-a-sam', 'co3-a-bm', 'co3-a-bs', 'co3-a-side', 'co3-a-moral'];
  var CR_PEOPLE = 'co3-a-head co3-a-maya co3-a-sam co3-a-side';
  var crSide = function (a, hd, body, tone) {
    a.text('co3-a-side', '<div class="hd">' + hd + '</div>' + body);
    a.rm('co3-a-side', 'gray blue green red amber purple'); a.add('co3-a-side', tone || 'gray');
  };
  S.push({
    level: 'adv', id: 'coaching-resistance', title: 'Coaching through Resistance', pillar: 'Coaching', file: 'resistance.md',
    tag: 'When someone pushes back, don’t push harder: <b>reflect</b>, explore both sides and let them choose.',
    code: crCode.join('\n'),
    html: I('co3-a-head', 24, 22, '', { w: 430, cls: 'co3-strip purple hidden' }) +
      fig('co3-a-maya', 90, 292, 'Maya', 'coach', 'blue co3-mgr') +
      fig('co3-a-sam', 330, 292, 'Sam', 'team lead', 'amber') +
      bub('co3-a-bm', 20, 278, 210, 92, 'blue') +
      bub('co3-a-bs', 246, 278, 214, 112, 'amber') +
      I('co3-a-side', 486, 60, '', { w: 294, cls: 'card gray co3-side hidden' }) +
      moral('co3-a-moral', 'Don’t push harder — get curious, reflect, and let them choose'),
    steps: [
      { line: crAt('Signs:'), say: 'Sam has said “yes, but…” to every idea. That push-back has a name: <b>resistance</b> — and it shows up in many forms.', run: function (a) {
        strip(a, 'co3-a-head', 'Third coaching session · Sam’s weeks feel chaotic', 'purple');
        say(a, 'co3-a-bs', 'Yes, but I’ve tried that already.');
        crSide(a, 'Signs of resistance', li('“Yes, but…”') + li('Silence, very short answers') + li('Blaming others or “the system”') + li('“Just tell me what to do”') + li('Agreeing — then nothing happens'));
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 3600 },
      { line: crAt('Often means:'), say: 'Treat resistance as <b>information</b>, not a fight. What might it be telling you?', run: function (a) {
        strip(a, 'co3-a-head', 'Resistance is information', 'purple');
        say(a, 'co3-a-bm', '<i>(thinking)</i> What is this push-back telling me?');
        crSide(a, 'It often means…', li('<b>Fear</b> — of failing, of looking bad') + li('<b>Lost autonomy</b> — “someone is telling me what to do”') + li('<b>Not ready yet</b> — still weighing it up') + li('<b>Not their goal</b> — it’s the boss’s goal'), 'blue');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 3800 },
      { line: crAt('✗ Arguing'), say: 'The trap is the <b>righting reflex</b>: the coach argues for change, so the person argues against it.', run: function (a) {
        strip(a, 'co3-a-head', '✗ The righting reflex', 'red');
        say(a, 'co3-a-bm', 'Just make a daily plan — it really works!');
        say(a, 'co3-a-bs', 'You don’t get it. I don’t even have time to plan.');
        crSide(a, 'What happens', li('Coach pushes for change') + li('Sam defends the other side') + li('Each “but” makes the status quo stronger', 'co3-no') + '<div class="co3-p">People tend to believe what they hear themselves say.</div>', 'red');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', 'sad');
      }, wait: 3800 },
      { line: crAt('- Reflect what'), say: 'Instead, <b>roll with it</b>: reflect back what you hear, without judging. Sam relaxes.', run: function (a) {
        strip(a, 'co3-a-head', '✓ Roll with it: reflect', 'green');
        say(a, 'co3-a-bm', 'Sounds like you’ve tried a lot, and it’s been frustrating.');
        say(a, 'co3-a-bs', 'Exactly. Nothing ever sticks.');
        crSide(a, 'A reflection', li('Says back the meaning and the feeling') + li('Is a statement, not a question') + li('Doesn’t fix, judge or advise', 'co3-yes'), 'green');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 3600 },
      { line: crAt('- Two-sided'), say: 'Most people are <b>ambivalent</b>: they want change and doubt it. A two-sided reflection holds both.', run: function (a) {
        strip(a, 'co3-a-head', '✓ Two-sided reflection', 'green');
        say(a, 'co3-a-bm', 'Part of you wants calmer weeks, and part of you doubts any plan will last.');
        say(a, 'co3-a-bs', 'Yes… both, really.');
        crSide(a, 'Sam’s two sides', '<div class="co3-two"><div class="green"><b>Wants change</b><span>calmer weeks</span><span>no Friday panic</span></div>' +
          '<div class="amber"><b>Doubts</b><span>plans never last</span><span>no time to plan</span></div></div>', 'gray');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 4000 },
      { line: crAt('- Readiness ruler'), say: 'A <b>readiness ruler</b> makes it concrete: “On 0–10, how ready are you?” Sam says ' + CR.score + '.', run: function (a) {
        strip(a, 'co3-a-head', 'Readiness ruler', 'blue');
        say(a, 'co3-a-bm', 'On a scale of 0–10, how ready are you to try something?');
        say(a, 'co3-a-bs', 'Honestly? A ' + CR.score + '.');
        crSide(a, 'How ready?', ruler(CR.score, -1, -1) + '<div class="co3-p">Any number is fine. There is no “wrong” answer.</div>', 'blue');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 3800 },
      { line: crAt('“Why a 4'), say: 'Ask why it’s <b>not lower</b>. Now Sam gives the reasons for change — in Sam’s own words.', run: function (a) {
        strip(a, 'co3-a-head', '“Why a ' + CR.score + ' and not a ' + CR.lower + '?”', 'blue');
        say(a, 'co3-a-bm', 'Why a ' + CR.score + ' and not a ' + CR.lower + '?');
        say(a, 'co3-a-bs', 'Because I hate the Friday panic. My team deserves better.');
        crSide(a, 'Their own reasons', ruler(CR.score, CR.lower, CR.next) + li('Asking “why not lower?” draws out reasons <b>for</b> change') + li('Next: “What would move it to a ' + CR.next + '?”'), 'blue');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 4000 },
      { line: crAt('- “It’s your call', '- One small'), say: 'Hand back the <b>choice</b>. Sam picks one small experiment — so Sam owns it.', run: function (a) {
        strip(a, 'co3-a-head', '✓ Hand back the choice', 'green');
        say(a, 'co3-a-bm', 'It’s your call. What, if anything, would you like to try?');
        say(a, 'co3-a-bs', 'Block 30 minutes on Monday to plan the week.');
        crSide(a, 'One small experiment', li('<b>What:</b> 30-minute plan, Monday 9:00') + li('<b>For:</b> one week only') + li('<b>Review:</b> next session — what worked?') + li('Sam’s idea, Sam’s choice', 'co3-yes'), 'green');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-bm co3-a-bs');
        mood(a, 'co3-a-maya', 'hap'); mood(a, 'co3-a-sam', 'hap');
      }, wait: 3800 },
      { line: crAt('- A performance', '- Signs of distress', '- “Not ready now'), say: 'Know the <b>limits</b> of coaching: some situations need a manager conversation or professional help instead.', run: function (a) {
        strip(a, 'co3-a-head', 'Know the limits', 'amber');
        crSide(a, 'When to stop coaching', li('<b>Performance problem:</b> a clear, direct manager conversation') + li('<b>Distress</b> (low mood, can’t cope): listen, then signpost to professional help') + li('<b>Not ready now:</b> that’s OK — leave the door open'), 'amber');
        paint(a, CR_ALL, CR_PEOPLE + ' co3-a-moral');
        mood(a, 'co3-a-maya', null); mood(a, 'co3-a-sam', null);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Running a mentoring programme ======================= */
  var mpCode = [
    '# 1. Purpose',
    '- Who is it for, and what should change?',
    '',
    '# 2. Recruit',
    '- Volunteers, and a clear ask: 1 hour a month, 6 months',
    '',
    '# 3. Match',
    '- Score fit: mentee goal ↔ mentor strengths (0–5)',
    '- Never inside the same reporting line',
    '- Pick the pairing with the best total fit',
    '',
    '# 4. Kick off with an agreement',
    '- Goals, cadence, confidentiality, no-fault exit',
    '- The mentee drives the agenda',
    '',
    '# 5. Support the pairs',
    '- Short mentor training; a mid-point check-in',
    '',
    '# 6. Measure and close',
    '- Meetings held, goal progress, satisfaction',
    '- Celebrate, gather lessons, run it again'
  ];
  var mpAt = finder(mpCode, 'mentoring-programmes');
  /* matching data: mentees (rows) x mentors (columns), fit 0–5; BLOCK = same reporting line */
  var MP_TEES = [['Aiko', 'present with confidence'], ['Ben', 'move into product'], ['Chen', 'first-time team lead']];
  var MP_TORS = [['Dana', 'product lead'], ['Eli', 'eng. director'], ['Farah', 'sales director']];
  var MP_FIT = [[2, 3, 5], [5, 3, 1], [4, 5, 2]];
  var MP_BLOCK = [2, 1];   /* Eli is in Chen's reporting line */
  var perms = function (n) {
    if (n === 1) return [[0]];
    var out = [];
    perms(n - 1).forEach(function (p) { for (var k = 0; k <= p.length; k++) { var q = p.slice(); q.splice(k, 0, n - 1); out.push(q); } });
    return out;
  };
  var mpBest = function (allowBlocked) {
    var best = null, tot = -1;
    perms(3).forEach(function (p) {
      if (!allowBlocked && p[MP_BLOCK[0]] === MP_BLOCK[1]) return;
      var t = p.reduce(function (s, c, r) { return s + MP_FIT[r][c]; }, 0);
      if (t > tot) { tot = t; best = p; }
    });
    return { pick: best, total: tot };
  };
  var MP_NAIVE = mpBest(true), MP_OK = mpBest(false);
  if (MP_NAIVE.total !== 15 || MP_NAIVE.pick.join() !== '2,0,1' || MP_OK.total !== 12 || MP_OK.pick.join() !== '2,1,0') throw new Error('mentoring-programmes: match data');
  /* results for the 12 pairs: meetings held (of 6), goal progress (1 = clear progress), satisfaction (1–5) */
  var MP_MEET = [6, 6, 5, 6, 4, 5, 6, 3, 6, 5, 6, 5];
  var MP_GOAL = [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1];
  var MP_SAT = [5, 4, 5, 4, 4, 5, 5, 3, 5, 4, 5, 4];
  var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
  var MP_R = {
    meet: Math.round(100 * MP_MEET.filter(function (m) { return m >= 5; }).length / MP_MEET.length),
    goal: Math.round(100 * sum(MP_GOAL) / MP_GOAL.length),
    sat: (sum(MP_SAT) / MP_SAT.length).toFixed(1)
  };
  if (MP_MEET.length !== 12 || MP_R.meet !== 83 || MP_R.goal !== 75 || MP_R.sat !== '4.4') throw new Error('mentoring-programmes: results data');
  /* timeline: month 0..6 */
  var MP_TL = [['M0', 'launch · recruit', 'purple'], ['M1', 'match · kick-off', 'blue'], ['M2', 'meet', 'green'], ['M3', 'mid-point check-in', 'amber'],
    ['M4', 'meet', 'green'], ['M5', 'meet', 'green'], ['M6', 'close · celebrate', 'purple']];

  var mx = '<div class="co3-mx"><div class="co3-mh"></div>' +
    MP_TORS.map(function (t) { return '<div class="co3-mh"><b>' + t[0] + '</b><small>' + t[1] + '</small></div>'; }).join('') +
    MP_TEES.map(function (m, r) {
      return '<div class="co3-mr"><b>' + m[0] + '</b><small>' + m[1] + '</small></div>' +
        MP_TORS.map(function (t, c) { return '<div class="co3-cell" id="co3-b-c' + r + c + '">' + MP_FIT[r][c] + '</div>'; }).join('');
    }).join('') + '</div>';
  var MP_CELLS = [];
  range(3).forEach(function (r) { range(3).forEach(function (c) { MP_CELLS.push('co3-b-c' + r + c); }); });
  var mpCells = function (a, pick, showBlock) {
    a.rm(MP_CELLS.join(' '), 'co3-pick co3-blk co3-dim');
    if (showBlock) a.add('co3-b-c' + MP_BLOCK[0] + MP_BLOCK[1], 'co3-blk');
    if (pick) {
      a.add(MP_CELLS.join(' '), 'co3-dim');
      pick.forEach(function (c, r) { a.rm('co3-b-c' + r + c, 'co3-dim'); a.add('co3-b-c' + r + c, 'co3-pick'); });
    }
  };
  var pairLine = function (p) {
    return p.map(function (c, r) { return li('<b>' + MP_TEES[r][0] + '</b> ↔ ' + MP_TORS[c][0] + ' <span class="co3-num">' + MP_FIT[r][c] + '</span>'); }).join('');
  };
  var MP_ALL = ['co3-b-head', 'co3-b-purpose', 'co3-b-people', 'co3-b-mx', 'co3-b-tot', 'co3-b-doc', 'co3-b-tl', 'co3-b-stats', 'co3-b-side', 'co3-b-moral'];
  var mpSide = function (a, hd, body, tone) {
    a.text('co3-b-side', '<div class="hd">' + hd + '</div>' + body);
    a.rm('co3-b-side', 'gray blue green red amber purple'); a.add('co3-b-side', tone || 'gray');
  };
  var mpTot = function (a, label, n, tone) {
    a.text('co3-b-tot', label + ' <b>' + n + '</b>');
    a.rm('co3-b-tot', 'gray blue green red amber purple'); a.add('co3-b-tot', tone);
  };
  S.push({
    level: 'adv', id: 'mentoring-programmes', title: 'Running a Mentoring Programme', pillar: 'Mentoring', file: 'mentoring-programme.md',
    tag: 'A clear purpose, <b>careful matching</b>, a kick-off agreement, light support — and measure what changed.',
    code: mpCode.join('\n'),
    html: I('co3-b-head', 24, 22, '', { w: 440, cls: 'co3-strip purple hidden' }) +
      I('co3-b-purpose', 24, 90, '<div class="hd">Programme brief · NorthPeak</div>' +
        li('<b>For:</b> 12 people in their first year as team leads or switching roles') +
        li('<b>Change we want:</b> faster growth, more confidence, people stay') +
        li('<b>Not:</b> a performance tool — mentors never rate mentees'), { w: 440, cls: 'card purple hidden' }) +
      I('co3-b-people', 24, 90, '<div class="co3-cap">mentees (3 of 12)</div><div class="co3-row">' +
        MP_TEES.map(function (m) { return '<span class="chip amber"><b>' + m[0] + '</b>' + m[1] + '</span>'; }).join('') +
        '</div><div class="co3-cap" style="margin-top:14px">mentors (3 of 12)</div><div class="co3-row">' +
        MP_TORS.map(function (t) { return '<span class="chip blue"><b>' + t[0] + '</b>' + t[1] + '</span>'; }).join('') + '</div>', { w: 440, cls: 'hidden' }) +
      I('co3-b-mx', 24, 86, mx, { w: 440, cls: 'hidden' }) +
      I('co3-b-tot', 24, 334, '', { w: 440, cls: 'co3-tot gray hidden' }) +
      I('co3-b-doc', 24, 86, '<div class="co3-doch">Mentoring agreement · Chen &amp; Dana</div>' +
        li('<b>Goal:</b> lead my first team with confidence') +
        li('<b>Cadence:</b> 1 hour a month, 6 months; Chen books it') +
        li('<b>Confidential:</b> what we discuss stays between us') +
        li('<b>No-fault exit:</b> either of us can end it, no reason needed'), { w: 440, cls: 'co3-docx hidden' }) +
      I('co3-b-tl', 24, 96, '<div class="co3-cap">six-month programme</div><div class="co3-tl">' +
        MP_TL.map(function (m, k) { return '<div class="co3-tlm ' + m[2] + '" id="co3-b-m' + k + '"><i></i><b>' + m[0] + '</b><small>' + m[1] + '</small></div>'; }).join('') + '</div>', { w: 440, cls: 'hidden' }) +
      I('co3-b-stats', 24, 86, '<div class="co3-cap">after six months · 12 pairs</div><div class="co3-stats">' +
        '<div class="green"><b>' + MP_R.meet + '%</b><span>met 5+ times</span></div>' +
        '<div class="blue"><b>' + MP_R.goal + '%</b><span>clear goal progress</span></div>' +
        '<div class="purple"><b>' + MP_R.sat + '</b><span>satisfaction / 5</span></div></div>', { w: 440, cls: 'hidden' }) +
      I('co3-b-side', 496, 60, '', { w: 284, cls: 'card gray co3-side hidden' }) +
      moral('co3-b-moral', 'Design it, match it well, support it lightly — then measure and improve'),
    steps: [
      { line: mpAt('- Who is it for'), say: 'Start with <b>purpose</b>: who the programme is for, and what should change for them.', run: function (a) {
        strip(a, 'co3-b-head', '1 · Purpose', 'purple');
        mpSide(a, 'Ask first', li('Who is it for?') + li('What should be different in a year?') + li('How will we know?'), 'purple');
        paint(a, MP_ALL, 'co3-b-head co3-b-purpose co3-b-side');
        mpCells(a, null, false);
      }, wait: 3600 },
      { line: mpAt('- Volunteers'), say: 'Recruit <b>volunteers</b> on both sides, with a clear, small time ask.', run: function (a) {
        strip(a, 'co3-b-head', '2 · Recruit', 'purple');
        mpSide(a, 'The ask', li('<b>1 hour a month</b> for <b>6 months</b>') + li('Opt in — nobody is “assigned”') + li('Mentees write one goal when they apply'), 'amber');
        paint(a, MP_ALL, 'co3-b-head co3-b-people co3-b-side');
        mpCells(a, null, false);
      }, wait: 3600 },
      { line: mpAt('- Score fit'), say: 'Score how well each mentor’s strengths fit each mentee’s goal, from 0 to 5.', run: function (a) {
        strip(a, 'co3-b-head', '3 · Match: score the fit', 'blue');
        mpSide(a, 'Fit score 0–5', li('Mentee goal ↔ mentor strengths') + li('Ask mentees for 2–3 preferences') + li('Here: 3 of the 12 pairs'), 'blue');
        paint(a, MP_ALL, 'co3-b-head co3-b-mx co3-b-side');
        mpCells(a, null, false);
      }, wait: 3600 },
      { line: mpAt('- Score fit'), say: 'Tempting: every mentee gets a 5 — a perfect total of <b>' + MP_NAIVE.total + '</b>. But look who is paired with Chen.', run: function (a) {
        strip(a, 'co3-b-head', '3 · Match: the “perfect” answer?', 'blue');
        mpTot(a, 'total fit', MP_NAIVE.total, 'amber');
        mpSide(a, 'Looks perfect…', pairLine(MP_NAIVE.pick), 'amber');
        paint(a, MP_ALL, 'co3-b-head co3-b-mx co3-b-tot co3-b-side');
        mpCells(a, MP_NAIVE.pick, false);
      }, wait: 3800 },
      { line: mpAt('- Never inside'), say: 'Eli is in Chen’s <b>reporting line</b>. Mentees need to speak freely, without appraisal pressure — so that pair is out.', run: function (a) {
        strip(a, 'co3-b-head', '3 · Match: rule out conflicts', 'red');
        mpSide(a, 'Why not?', li('Eli is Chen’s manager’s manager') + li('Chen may not speak openly', 'co3-no') + li('Mentoring stays outside the reporting line'), 'red');
        paint(a, MP_ALL, 'co3-b-head co3-b-mx co3-b-side');
        mpCells(a, null, true);
      }, wait: 3800 },
      { line: mpAt('- Pick the pairing'), say: 'The best <b>allowed</b> pairing scores ' + MP_OK.total + '. Ben does not get his top pick — the whole set fits best.', run: function (a) {
        strip(a, 'co3-b-head', '3 · Match: best allowed total', 'green');
        mpTot(a, 'total fit', MP_OK.total, 'green');
        mpSide(a, 'Final pairs', pairLine(MP_OK.pick) + '<div class="co3-p">Check the total, not just one person’s top choice.</div>', 'green');
        paint(a, MP_ALL, 'co3-b-head co3-b-mx co3-b-tot co3-b-side');
        mpCells(a, MP_OK.pick, true);
      }, wait: 4000 },
      { line: mpAt('- Goals, cadence', '- The mentee drives'), say: 'Each pair starts with a short <b>agreement</b>: goal, cadence, confidentiality and a no-fault exit.', run: function (a) {
        strip(a, 'co3-b-head', '4 · Kick off with an agreement', 'purple');
        mpSide(a, 'Roles', li('<b>Mentee</b> drives: books, brings topics') + li('<b>Mentor</b> shares experience, asks questions') + li('<b>Programme lead</b> helps if a pair gets stuck'), 'purple');
        paint(a, MP_ALL, 'co3-b-head co3-b-doc co3-b-side');
        mpCells(a, null, false);
      }, wait: 3800 },
      { line: mpAt('- Short mentor training'), say: '<b>Support</b> lightly: a short mentor training at the start and a mid-point check-in at month 3.', run: function (a) {
        strip(a, 'co3-b-head', '5 · Support the pairs', 'amber');
        mpSide(a, 'Light support', li('1-hour mentor training: listen, ask, share') + li('Month 3: quick pulse — is the pair meeting?') + li('Re-match quietly if a pair isn’t working'), 'amber');
        paint(a, MP_ALL, 'co3-b-head co3-b-tl co3-b-side');
        mpCells(a, null, false);
      }, wait: 3800 },
      { line: mpAt('- Meetings held', '- Celebrate'), say: '<b>Measure</b> what changed, then celebrate, gather lessons and run it again.', run: function (a) {
        strip(a, 'co3-b-head', '6 · Measure and close', 'green');
        mpSide(a, 'Lessons for round 2', li('2 pairs met under 5 times → earlier nudge') + li('Ask mentors what support they missed') + li('Share stories, not just numbers'), 'green');
        paint(a, MP_ALL, 'co3-b-head co3-b-stats co3-b-side co3-b-moral');
        mpCells(a, null, false);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Career conversations ======================= */
  var ccCode = [
    '# Keep it separate from the performance review',
    '- Their career, their ownership; you support',
    '',
    '# 1. Look back',
    '- “When did work feel most energising?” → values',
    '',
    '# 2. Look ahead',
    '- “In 5 years, what would you love to be doing?”',
    '- Sweet spot: strengths × energy × what’s needed',
    '',
    '# 3. Options: a lattice, not a ladder',
    '- Up · across · deeper in the role · explore',
    '',
    '# 4. Plan the next 12 months',
    '- Name 1–2 skill gaps to close',
    '- Mix ~70% experience, 20% people, 10% courses',
    '',
    '# Be honest',
    '✗ Never promise a promotion you don’t control',
    '- Offer what you can: stretch work, intros, sponsorship',
    '',
    '# Follow up',
    '- Review the plan every quarter'
  ];
  var ccAt = finder(ccCode, 'career-conversations');
  /* skill gaps: [skill, now, target] on a 1–5 scale; the top 2 gaps become the plan */
  var CC_SK = [['Interviewing users', 2, 4], ['Turning notes into insights', 2, 4], ['Presenting findings', 3, 4]];
  var CC_GAP = CC_SK.map(function (s) { return s[2] - s[1]; });
  var CC_TOP = range(CC_SK.length).sort(function (x, y) { return CC_GAP[y] - CC_GAP[x] || x - y; }).slice(0, 2);
  if (CC_GAP.join() !== '2,2,1' || CC_TOP.join() !== '0,1') throw new Error('career-conversations: skill data');
  /* the plan: [action, kind, share of effort %] — kinds: 0 experience, 1 people, 2 courses */
  var CC_PLAN = [['Run 6 beta-user interviews', 0, 40], ['Write the beta insights report', 0, 30], ['Monthly chat with a researcher', 1, 20], ['Short interviewing course', 2, 10]];
  var CC_KIND = [['experience', 'green'], ['people', 'blue'], ['courses', 'purple']];
  var CC_MIX = [0, 1, 2].map(function (k) { return sum(CC_PLAN.filter(function (p) { return p[1] === k; }).map(function (p) { return p[2]; })); });
  if (CC_MIX.join() !== '70,20,10') throw new Error('career-conversations: plan data');
  var CC_OPT = [['Up', 'QA lead', 'gray'], ['Across', 'UX researcher', 'blue'], ['Deeper', 'own beta-user testing', 'green'], ['Explore', 'shadow research, 2 weeks', 'amber']];
  var CC_PICK = { 1: 'later', 2: 'now', 3: 'now' };

  var CC_ALL = ['co3-c-head', 'co3-c-lena', 'co3-c-tom', 'co3-c-bl', 'co3-c-bt', 'co3-c-side', 'co3-c-moral'];
  var CC_PEOPLE = 'co3-c-head co3-c-lena co3-c-tom co3-c-bl co3-c-bt co3-c-side';
  var ccSide = function (a, hd, body, tone) {
    a.text('co3-c-side', '<div class="hd">' + hd + '</div>' + body);
    a.rm('co3-c-side', 'gray blue green red amber purple'); a.add('co3-c-side', tone || 'gray');
  };
  var ccTalk = function (a, lena, tom, m) {
    say(a, 'co3-c-bl', lena); say(a, 'co3-c-bt', tom);
    mood(a, 'co3-c-lena', m && m[0]); mood(a, 'co3-c-tom', m && m[1]);
  };
  var venn = '<div class="co3-venn"><svg viewBox="0 0 300 200" aria-hidden="true">' +
    '<circle class="co3-vc blue" cx="114" cy="70" r="56"/><circle class="co3-vc green" cx="186" cy="70" r="56"/><circle class="co3-vc amber" cx="150" cy="124" r="56"/></svg>' +
    '<span class="co3-vl" style="left:0;top:6px">strengths</span><span class="co3-vl" style="right:6px;top:6px">energy</span>' +
    '<span class="co3-vl" style="left:0;right:0;text-align:center;top:186px">what the team needs</span>' +
    '<b class="co3-vs">user research</b></div>';
  var gaps = function () {
    return CC_SK.map(function (s, k) {
      var top = CC_TOP.indexOf(k) !== -1;
      return '<div class="co3-gap' + (top ? ' co3-on' : '') + '"><span>' + s[0] + '</span><div class="co3-gb">' +
        range(5).map(function (n) { return '<i class="' + (n < s[1] ? 'co3-now' : n < s[2] ? 'co3-tgt' : '') + '"></i>'; }).join('') +
        '</div><b>+' + CC_GAP[k] + '</b></div>';
    }).join('') + '<div class="co3-key"><i class="co3-now"></i>now <i class="co3-tgt"></i>target (1–5)</div>';
  };
  var mix = function () {
    return '<div class="co3-mix">' + CC_MIX.map(function (v, k) { return '<i class="' + CC_KIND[k][1] + '" style="width:' + v + '%">' + v + '%</i>'; }).join('') + '</div>' +
      CC_PLAN.map(function (p) { return '<div class="co3-act ' + CC_KIND[p[1]][1] + '"><i></i>' + p[0] + '<small>' + CC_KIND[p[1]][0] + '</small></div>'; }).join('');
  };
  S.push({
    level: 'adv', id: 'career-conversations', title: 'Career Conversations', pillar: 'Career', file: 'career-conversation.md',
    tag: 'Look back, look ahead, explore options in a <b>lattice</b>, and agree a small, honest plan.',
    code: ccCode.join('\n'),
    html: I('co3-c-head', 24, 22, '', { w: 400, cls: 'co3-strip purple hidden' }) +
      fig('co3-c-lena', 70, 292, 'Lena', 'manager', 'purple co3-mgr') +
      fig('co3-c-tom', 290, 292, 'Tom', 'QA engineer', 'green') +
      bub('co3-c-bl', 16, 278, 196, 82, 'purple') +
      bub('co3-c-bt', 222, 278, 196, 96, 'green') +
      I('co3-c-side', 446, 60, '', { w: 334, cls: 'card gray co3-side hidden' }) +
      moral('co3-c-moral', 'Their career, their choice — you bring curiosity, honesty and follow-up'),
    steps: [
      { line: ccAt('# Keep it separate', '- Their career'), say: 'A career conversation is <b>not</b> the performance review. It is about the future, and the person owns it.', run: function (a) {
        strip(a, 'co3-c-head', 'A separate meeting, just for this', 'purple');
        ccTalk(a, 'This isn’t your review. It’s about you — where you want to go.', 'Okay… I haven’t thought much about it.');
        ccSide(a, 'Two different meetings', '<div class="co3-two"><div class="gray"><b>Performance review</b><span>looks back</span><span>ratings, pay</span><span>manager leads</span></div>' +
          '<div class="purple"><b>Career conversation</b><span>looks ahead</span><span>no rating</span><span>they lead, you ask</span></div></div>');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 3800 },
      { line: ccAt('- “When did work'), say: '<b>Look back</b>: moments of energy reveal what someone values.', run: function (a) {
        strip(a, 'co3-c-head', '1 · Look back', 'blue');
        ccTalk(a, 'When did work feel most energising this year?', 'Beta week — talking to real users.', [null, 'hap']);
        ccSide(a, 'What Tom values', '<div class="co3-row">' + ['learning about people', 'real impact', 'some freedom'].map(function (v) { return '<span class="chip blue">' + v + '</span>'; }).join('') + '</div>' +
          '<div class="co3-p">Listen for verbs and feelings: “talking”, “figuring out”, “proud”.</div>', 'blue');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 3800 },
      { line: ccAt('- “In 5 years'), say: '<b>Look ahead</b>: invite a bigger picture — not a job title, but what they’d love to be doing.', run: function (a) {
        strip(a, 'co3-c-head', '2 · Look ahead', 'green');
        ccTalk(a, 'In five years, what would you love to be doing?', 'Maybe… understanding users full time?', [null, null]);
        ccSide(a, 'Dreams, not titles', li('Ask for 2–3 possible futures, not one') + li('“What would make that a great job?”') + li('Don’t judge or reality-check yet'), 'green');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 3800 },
      { line: ccAt('- Sweet spot'), say: 'Look for the <b>sweet spot</b> where strengths, energy and what the team needs overlap.', run: function (a) {
        strip(a, 'co3-c-head', '2 · Look ahead: the sweet spot', 'green');
        ccTalk(a, 'Where do your strengths, energy and our needs overlap?', 'User research, for our own product?', [null, 'hap']);
        ccSide(a, 'Sweet spot', venn, 'gray');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 4000 },
      { line: ccAt('- Up · across'), say: 'Careers are a <b>lattice</b>, not a ladder: up is one option — across, deeper and explore are others.', run: function (a) {
        strip(a, 'co3-c-head', '3 · Options: a lattice', 'amber');
        ccTalk(a, 'Up isn’t the only way. What about across, or deeper?', 'Deeper now… and across later?', [null, null]);
        ccSide(a, 'Tom’s options', '<div class="co3-opts">' + CC_OPT.map(function (o, k) {
          var p = CC_PICK[k];
          return '<div class="co3-opt ' + o[2] + (p ? ' co3-on' : '') + '"><b>' + o[0] + '</b><span>' + o[1] + '</span>' + (p ? '<em>' + (p === 'now' ? 'now' : 'later') + '</em>' : '') + '</div>';
        }).join('') + '</div>', 'gray');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 4000 },
      { line: ccAt('- Name 1–2'), say: 'Name the <b>skill gaps</b> for that direction, and pick the biggest one or two.', run: function (a) {
        strip(a, 'co3-c-head', '4 · Plan: skill gaps', 'blue');
        ccTalk(a, 'What would a researcher need that you’re still building?', 'Interviewing — and making sense of my notes.', [null, null]);
        ccSide(a, 'Gaps (biggest two first)', gaps(), 'blue');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 4000 },
      { line: ccAt('- Mix ~70%'), say: 'Most growth comes from <b>doing</b>: a common guide is ~70% experience, 20% people, 10% courses.', run: function (a) {
        strip(a, 'co3-c-head', '4 · Plan: 70 · 20 · 10', 'green');
        ccTalk(a, 'Want to run the beta interviews next quarter?', 'Yes! And a short course too.', ['hap', 'hap']);
        ccSide(a, 'Tom’s 12-month plan', mix(), 'green');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 4200 },
      { line: ccAt('✗ Never promise', '- Offer what you can'), say: 'Be <b>honest</b>: don’t promise a role you don’t control. Offer what you can actually do.', run: function (a) {
        strip(a, 'co3-c-head', 'Be honest', 'red');
        ccTalk(a, 'I can’t promise a role. I can introduce you to the research lead.', 'That’s fair. Thank you.', [null, null]);
        ccSide(a, 'Say this, not that', li('✗ “You’ll be a researcher by next year.”', 'co3-no') + li('✓ “I’ll give you the beta project.”', 'co3-yes') + li('✓ “I’ll introduce you to the research lead.”', 'co3-yes') + li('✓ “I’ll mention your work in planning.”', 'co3-yes'), 'gray');
        paint(a, CC_ALL, CC_PEOPLE);
      }, wait: 4000 },
      { line: ccAt('- Review the plan'), say: '<b>Follow up</b>: put a review in the calendar and revisit the plan every quarter.', run: function (a) {
        strip(a, 'co3-c-head', 'Follow up', 'purple');
        ccTalk(a, 'Let’s look at this again in three months.', 'I’ll bring notes from the interviews.', ['hap', 'hap']);
        ccSide(a, 'Next 12 months', '<div class="co3-qs">' + ['Q1', 'Q2', 'Q3', 'Q4'].map(function (q, k) { return '<span class="' + (k === 0 ? 'co3-on' : '') + '">' + q + ' review</span>'; }).join('') + '</div>' +
          '<div class="co3-p">Plans change — that’s fine. The habit of talking is what matters.</div>', 'purple');
        paint(a, CC_ALL, CC_PEOPLE + ' co3-c-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'coaching-resistance': {
      facts: [
        ['Motivational Interviewing', 'a collaborative conversation style (Miller & Rollnick) for strengthening a person’s own motivation to change'],
        ['Righting reflex', 'the urge to fix things and argue for change; it often makes people defend the status quo'],
        ['Ambivalence', 'wanting change and not wanting it at the same time — normal, not a flaw'],
        ['Change talk', 'the person’s own words for change: desire, ability, reasons, need, commitment'],
        ['Stages of change', 'the transtheoretical model (Prochaska & DiClemente): people may not be ready yet, and that shapes what helps']
      ],
      pitfalls: [
        'Arguing harder when you hear “yes, but”.',
        'Labelling someone as “resistant” instead of curious about why.',
        'Coaching a performance problem that needs a clear manager conversation.',
        'Trying to coach someone through distress instead of signposting to professional help.'
      ],
      uses: [
        'A team member who agrees in 1:1s but never changes anything.',
        'Someone sent to coaching by their boss who doesn’t want to be there.',
        'Supporting a change (new tool, new process) that people push back on.'
      ],
      interview: [
        { q: 'Your coachee says “yes, but” to every idea. What do you do?', a: 'Stop offering ideas. Reflect what I hear, use a two-sided reflection, ask a readiness ruler, and let them choose the next step.' },
        { q: 'What is a readiness ruler and why ask “why not lower”?', a: 'A 0–10 rating of readiness. Asking why it is not lower draws out the person’s own reasons for change, which are more persuasive than mine.' }
      ]
    },

    'mentoring-programmes': {
      facts: [
        ['Mentoring vs coaching', 'a mentor shares experience and advice; a coach mainly asks questions — programmes often blend both'],
        ['Matching', 'goal-to-strength fit plus mentee preferences works better than random pairing'],
        ['Reporting line', 'mentors outside the mentee’s reporting line make honest talk easier'],
        ['Reverse mentoring', 'a junior person mentors a senior one, e.g. on new tools or customer groups'],
        ['Group mentoring', 'one mentor with 3–5 mentees; scales when mentors are scarce']
      ],
      pitfalls: [
        'No clear purpose — pairs meet twice and drift.',
        'Assigning people instead of inviting volunteers.',
        'Matching by seniority only, ignoring the mentee’s goal.',
        'Measuring only sign-ups, never what changed.'
      ],
      uses: [
        'Onboarding new joiners faster.',
        'Growing first-time team leads.',
        'Supporting under-represented groups to progress.'
      ],
      interview: [
        { q: 'How would you match 20 mentees and 20 mentors?', a: 'Collect each mentee’s goal and preferences, score fit against mentor strengths, rule out reporting-line conflicts, then choose the pairing with the best total fit and check it by hand.' },
        { q: 'How do you know a mentoring programme worked?', a: 'Compare against the purpose: meetings held, goal progress, satisfaction, and longer-term signals such as retention or promotion — plus stories from participants.' }
      ]
    },

    'career-conversations': {
      facts: [
        ['Lattice career', 'growth can go up, across, deeper or into exploration — not only up a ladder'],
        ['70-20-10', 'a common rule of thumb (from research at the Center for Creative Leadership): most development comes from experience, then from people, then from courses'],
        ['Values', 'stories of energising moments reveal what someone values more reliably than asking directly'],
        ['Sponsorship', 'using your influence to create opportunities for someone, not just giving advice'],
        ['Cadence', 'short, regular check-ins (e.g. quarterly) beat one big yearly talk']
      ],
      pitfalls: [
        'Mixing it into the performance or pay review.',
        'Promising a promotion or role you don’t control.',
        'Assuming everyone wants to move up.',
        'Writing the plan for them instead of with them.'
      ],
      uses: [
        'A strong team member who seems restless.',
        'Someone asking “what’s next for me?”.',
        'Yearly planning for each person on your team.'
      ],
      interview: [
        { q: 'A report wants a role that doesn’t exist on your team. What do you do?', a: 'Explore what draws them to it, look for ways to grow towards it here (deeper, across, explore), be honest about what I can’t promise, and help with introductions.' },
        { q: 'How would you structure a career conversation?', a: 'Look back (energising moments → values), look ahead (possible futures, sweet spot), options (up, across, deeper, explore), then a 12-month plan with skill gaps and a 70-20-10 mix, reviewed quarterly.' }
      ]
    }
  });
})();
