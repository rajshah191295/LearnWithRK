/* Cross-Cultural Collaboration track — Advanced lessons (level 'adv'):
 * remote teams across time zones, working in a shared second language, conflict across cultures.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names, teams and companies are fictional.
 * CSS: advanced.css (every class and id prefixed cc3-). */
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
        if (hit < 0) throw new Error('cross-cultural ' + name + ': note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for managers ---- */
  var FIG = '<svg class="cc3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cc3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cc3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cc3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cc3-eye" cx="27" cy="18.5" r="1.8"/><circle class="cc3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cc3-mo cc3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cc3-mo cc3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cc3-mo cc3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'cc3-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'cc3-hap cc3-sad'); if (m) a.add(id, 'cc3-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cc3-bub cc3-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var strip = function (id, x, y, w, cls) { return I(id, x, y, '', { w: w, cls: 'cc3-strip ' + (cls || 'purple') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="cc3-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Remote teams across time zones ======================= */
  var tzCode = [
    '# Remote teams across time zones',
    'Tokyo UTC+9 · Bengaluru UTC+5:30 · Berlin UTC+1 (winter)',
    '',
    '# Find the overlap',
    '- Map everyone’s working hours on one clock (UTC)',
    '- Overlap = hours when everyone is working',
    '- Protect it for decisions and discussion',
    '',
    '# Async by default',
    '- Write it down: decision, why, owner, next step',
    '- End-of-day handoff note: done / next / blocked',
    '- “Follow the sun”: work moves with the clock',
    '',
    '# Fair meetings',
    '- Rotate the inconvenient slot',
    '- Record it and share notes for anyone absent',
    '',
    '# Response norms',
    '- Agree reply times (e.g. within 1 working day)',
    '- Urgent = call; everything else = message',
    '- Respect off-hours: use scheduled send'
  ];
  var tzAt = finder(tzCode, 'remote-time-zones');
  /* [name, city, UTC offset in hours, tone]; everyone works 09:00–18:00 local */
  var TZ = [
    ['Haruki', 'Tokyo', 9, 'purple'],
    ['Priya', 'Bengaluru', 5.5, 'amber'],
    ['Lena', 'Berlin', 1, 'blue']
  ];
  var TZ_DAY = [9, 18];
  var tzSpan = function (c) { return [TZ_DAY[0] - c[2], TZ_DAY[1] - c[2]]; };          /* working hours in UTC */
  var tzOver = function (list) {
    var lo = Math.max.apply(null, list.map(function (c) { return tzSpan(c)[0]; }));
    var hi = Math.min.apply(null, list.map(function (c) { return tzSpan(c)[1]; }));
    return hi > lo ? [lo, hi] : null;
  };
  var tzLen = function (s) { return s ? s[1] - s[0] : 0; };
  var tzFmt = function (h) { h = ((h % 24) + 24) % 24; var m = Math.round((h - Math.floor(h)) * 60); return ('0' + Math.floor(h)).slice(-2) + ':' + ('0' + m).slice(-2); };
  var TZ_ALL3 = tzOver(TZ);
  var TZ_PAIRS = [[0, 1], [1, 2], [0, 2]].map(function (p) { return { p: p, h: tzLen(tzOver([TZ[p[0]], TZ[p[1]]])) }; });
  /* hours of the day when at least one person is working (spans are contiguous here: 0–9, 3.5–12.5, 8–17) */
  var TZ_COVER = Math.max.apply(null, TZ.map(function (c) { return tzSpan(c)[1]; })) - Math.min.apply(null, TZ.map(function (c) { return tzSpan(c)[0]; }));
  if (tzLen(TZ_ALL3) !== 1 || TZ_ALL3[0] !== 8 || TZ_PAIRS[0].h !== 5.5 || TZ_PAIRS[1].h !== 4.5 || TZ_PAIRS[2].h !== 1 || TZ_COVER !== 17) throw new Error('remote-time-zones: overlap data');
  /* the "same moment" in step 1 */
  var TZ_NOW = 8.5;
  var tzPart = function (h) { return h < 12 ? 'morning' : h < 16 ? 'afternoon' : 'end of the day'; };
  if (tzFmt(TZ_NOW + TZ[0][2]) !== '17:30' || tzFmt(TZ_NOW + TZ[1][2]) !== '14:00' || tzFmt(TZ_NOW + TZ[2][2]) !== '09:30') throw new Error('remote-time-zones: clock data');
  /* weekly 1-hour meeting: fixed 09:00 UTC vs a 3-week rotation */
  var TZ_FIXED = [9, 9, 9], TZ_ROT = [9, 7, 8];
  var tzOut = function (slot, c) { var s = slot + c[2]; s = ((s % 24) + 24) % 24; return s < TZ_DAY[0] || s + 1 > TZ_DAY[1]; };
  var tzTally = function (slots) { return TZ.map(function (c) { return slots.filter(function (s) { return tzOut(s, c); }).length; }); };
  var TZ_FT = tzTally(TZ_FIXED), TZ_RT = tzTally(TZ_ROT);
  if (TZ_FT.join() !== '3,0,0' || TZ_RT.join() !== '1,0,1') throw new Error('remote-time-zones: rotation data');

  /* grid geometry */
  var TZ_X0 = 190, TZ_PX = 23, TZ_RY = [112, 160, 208], TZ_BH = 34;
  var TZ_GRID = ['cc3-tregion', 'cc3-tax'].concat(ids('cc3-tl', 3), ids('cc3-tb', 3));
  var TZ_ALL = TZ_GRID.concat(ids('cc3-tf', 3), ids('cc3-tc', 3), ['cc3-tnow', 'cc3-tband', 'cc3-tloc', 'cc3-tpairs', 'cc3-tcore',
    'cc3-tdoc', 'cc3-thand', 'cc3-tcov', 'cc3-trot', 'cc3-trec', 'cc3-tnorm', 'cc3-tmoral']);
  var tzGrid = TZ_GRID.join(' ');
  var tzFigY = function (a, y) { range(3).forEach(function (k) { a.move('cc3-tf' + k, 120 + k * 248, y); }); };
  S.push({
    level: 'adv', id: 'remote-time-zones', title: 'Remote Teams across Time Zones', pillar: 'Remote work', file: 'time-zones.md',
    tag: 'Find the <b>overlap</b>, protect it, and let everything else run <b>async</b> — with fair meetings and clear reply norms.',
    code: tzCode.join('\n'),
    html:
      /* step 1: three people, one moment */
      strip('cc3-tnow', 150, 20, 500, 'gray') +
      TZ.map(function (c, k) {
        return fig('cc3-tf' + k, 120 + k * 248, 120, c[0], c[1] + ' · UTC' + (c[2] % 1 ? '+' + Math.floor(c[2]) + ':30' : '+' + c[2]), c[3]) +
          I('cc3-tc' + k, 72 + k * 248, 250, '<b>' + tzFmt(TZ_NOW + c[2]) + '</b><small>' + tzPart(TZ_NOW + c[2]) + '</small>', { w: 160, cls: 'cc3-clock ' + c[3] + ' hidden' });
      }).join('') +
      /* the grid */
      I('cc3-tregion', 20, 48, '<span class="region-l">working hours 09:00–18:00 local · shown in UTC</span>', { w: 760, h: 214, cls: 'region hidden' }) +
      I('cc3-tax', 0, 0, '<span class="cc3-axl" style="left:40px;top:84px">UTC →</span>' + range(9).map(function (k) {
        return '<span class="cc3-axl" style="left:' + (TZ_X0 + k * 3 * TZ_PX - 18) + 'px;top:84px">' + (k === 8 ? '24:00' : tzFmt(k * 3)) + '</span>' +
          '<i class="cc3-tick" style="left:' + (TZ_X0 + k * 3 * TZ_PX) + 'px;top:102px;height:146px"></i>';
      }).join(''), { w: 800, h: 450, cls: 'cc3-axis hidden' }) +
      TZ.map(function (c, k) {
        var sp = tzSpan(c);
        return I('cc3-tl' + k, 38, TZ_RY[k] + 7, '<b>' + c[1] + '</b> <small>' + c[0] + '</small>', { w: 150, cls: 'cc3-rowl ' + c[3] + ' hidden' }) +
          I('cc3-tb' + k, TZ_X0 + sp[0] * TZ_PX, TZ_RY[k], tzFmt(TZ_DAY[0]) + '–' + tzFmt(TZ_DAY[1]) + ' local', { w: (sp[1] - sp[0]) * TZ_PX, h: TZ_BH, cls: 'cc3-bar ' + c[3] + ' hidden' });
      }).join('') +
      I('cc3-tband', TZ_X0 + TZ_ALL3[0] * TZ_PX - 2, TZ_RY[0] - 8, '', { w: tzLen(TZ_ALL3) * TZ_PX + 4, h: TZ_RY[2] + TZ_BH - TZ_RY[0] + 16, cls: 'cc3-band hidden' }) +
      I('cc3-tloc', 40, 278, '<div class="hd">' + tzLen(TZ_ALL3) + ' shared hour a day (' + tzFmt(TZ_ALL3[0]) + '–' + tzFmt(TZ_ALL3[1]) + ' UTC)</div><div class="cc3-row">' +
        TZ.map(function (c) { return '<span class="chip ' + c[3] + '"><b>' + c[1] + '</b> ' + tzFmt(TZ_ALL3[0] + c[2]) + '–' + tzFmt(TZ_ALL3[1] + c[2]) + '</span>'; }).join('') + '</div>', { w: 720, cls: 'card green hidden' }) +
      I('cc3-tpairs', 40, 278, '<div class="hd">Overlap by pair</div><div class="cc3-row">' + TZ_PAIRS.map(function (p) {
        return '<span class="chip ' + (p.h >= 4 ? 'green' : 'amber') + '">' + TZ[p.p[0]][1] + '+' + TZ[p.p[1]][1] + ' <b>' + p.h + ' h</b></span>';
      }).join('') + '<span class="chip green">all three <b>' + tzLen(TZ_ALL3) + ' h</b></span></div>', { w: 720, cls: 'card gray hidden' }) +
      I('cc3-tcore', 200, 372, 'core hour → decisions and live discussion only', { w: 400, cls: 'cc3-tag green hidden' }) +
      I('cc3-tcov', 40, 278, '<div class="hd">Follow the sun</div><div class="cc3-p">Someone is working <b>' + TZ_COVER + ' of 24</b> hours a day. Each handoff note lets the next person carry on without a meeting.</div>', { w: 720, cls: 'card blue hidden' }) +
      /* async decision record */
      I('cc3-tdoc', 130, 34, '<div class="hd">Decision log · checkout redesign</div>' +
        '<div class="field"><i>decision</i><b>Ship the new checkout to 10% of users first</b></div>' +
        '<div class="field"><i>why</i><b>Limits risk; we learn from real data</b></div>' +
        '<div class="field"><i>owner</i><b>Priya</b></div>' +
        '<div class="field"><i>next step</i><b>Lena sets up the 10% flag by Thu</b></div>' +
        '<div class="cc3-p cc3-muted">Anyone can read it in their own morning — no meeting needed.</div>', { w: 540, cls: 'card purple hidden' }) +
      I('cc3-thand', 130, 18, '<div class="hd">Handoff · Haruki → Priya · ' + tzFmt(TZ_DAY[1]) + ' Tokyo</div>' +
        li('<b>✓ Done</b> payment form tests pass') +
        li('<b>→ Next</b> fix the coupon field on mobile') +
        li('<b>⚠ Blocked</b> need the new API key from Lena') +
        li('<b>? Question</b> keep the old layout for tablets?'), { w: 540, cls: 'card amber hidden' }) +
      /* fair meetings */
      I('cc3-trot', 100, 30, '<div class="hd">Weekly team call · 1 hour · rotating slot</div>' +
        '<div class="cc3-tbl"><span class="cc3-th">week</span><span class="cc3-th">UTC</span>' + TZ.map(function (c) { return '<span class="cc3-th">' + c[1] + '</span>'; }).join('') +
        TZ_ROT.map(function (s, w) {
          return '<span class="cc3-td"><b>W' + (w + 1) + '</b></span><span class="cc3-td">' + tzFmt(s) + '</span>' + TZ.map(function (c) {
            return '<span class="cc3-td ' + (tzOut(s, c) ? 'cc3-out' : 'cc3-in') + '">' + tzFmt(s + c[2]) + (tzOut(s, c) ? ' ✗' : '') + '</span>';
          }).join('');
        }).join('') +
        '<span class="cc3-td cc3-sum cc3-span2">out of hours</span>' + TZ_RT.map(function (n) { return '<span class="cc3-td cc3-sum"><b>' + n + '</b> of 3</span>'; }).join('') +
        '</div><div class="cc3-p cc3-muted">Fixed ' + tzFmt(TZ_FIXED[0]) + ' UTC every week instead: ' + TZ[0][1] + ' stays late <b>' + TZ_FT[0] + ' of 3</b> weeks.</div>', { w: 600, cls: 'card gray hidden' }) +
      I('cc3-trec', 150, 330, '+ record it · share notes · collect questions in writing first', { w: 500, cls: 'cc3-tag blue hidden' }) +
      I('cc3-tnorm', 130, 30, '<div class="hd">Team response norms</div>' +
        li('<b>Chat / email</b> reply within 1 working day (your own day)') +
        li('<b>Urgent</b> production down or customer blocked → call') +
        li('<b>Off-hours</b> schedule send; no reply expected until morning') +
        li('<b>Status</b> show your hours in your profile'), { w: 540, cls: 'card blue hidden' }) +
      moral('cc3-tmoral', 'Protect the overlap, write everything else down, share the inconvenience'),
    steps: [
      { line: tzAt('# Remote', 'Tokyo UTC+9'), say: 'One team, three cities. At the <b>same moment</b> Haruki is finishing his day, Priya is after lunch and Lena has just started.', run: function (a) {
        a.text('cc3-tnow', 'The same moment · <b>' + tzFmt(TZ_NOW) + ' UTC</b>');
        tzFigY(a, 120);
        TZ.forEach(function (c, k) { mood(a, 'cc3-tf' + k, null); });
        paint(a, TZ_ALL, 'cc3-tnow ' + ids('cc3-tf', 3).join(' ') + ' ' + ids('cc3-tc', 3).join(' '));
      }, wait: 3800 },
      { line: tzAt('- Map everyone'), say: 'Put everyone’s <b>09:00–18:00</b> on one clock. In UTC the three working days sit at different places.', run: function (a) {
        paint(a, TZ_ALL, tzGrid);
      }, wait: 3600 },
      { line: tzAt('- Overlap ='), say: 'The <b>overlap</b> is where all three bars meet: just <b>' + tzLen(TZ_ALL3) + ' hour</b> a day — late for Tokyo, early for Berlin.', run: function (a) {
        paint(a, TZ_ALL, tzGrid + ' cc3-tband cc3-tloc');
        a.flash('cc3-tband');
      }, wait: 4200 },
      { line: tzAt('- Protect it'), say: 'Pairs overlap more. Keep the one shared hour for <b>decisions and discussion</b>; do status updates in writing.', run: function (a) {
        paint(a, TZ_ALL, tzGrid + ' cc3-tband cc3-tpairs cc3-tcore');
      }, wait: 4000 },
      { line: tzAt('# Async', '- Write it down'), say: 'Async by default: write down the <b>decision, why, owner and next step</b>, so nobody has to wait for a call.', run: function (a) {
        paint(a, TZ_ALL, 'cc3-tdoc');
      }, wait: 3800 },
      { line: tzAt('- End-of-day handoff'), say: 'At the end of his day Haruki leaves a <b>handoff note</b>: done, next, blocked — and any question.', run: function (a) {
        tzFigY(a, 262);
        TZ.forEach(function (c, k) { mood(a, 'cc3-tf' + k, k < 2 ? 'hap' : null); });
        paint(a, TZ_ALL, 'cc3-thand ' + ids('cc3-tf', 3).join(' '));
        a.send('cc3-tf0', 'cc3-tf1', 'handoff');
      }, wait: 3800 },
      { line: tzAt('- “Follow the sun”'), say: '<b>Follow the sun</b>: Tokyo hands to Bengaluru, Bengaluru to Berlin — work moves on for ' + TZ_COVER + ' hours a day.', run: function (a) {
        paint(a, TZ_ALL, tzGrid + ' cc3-tcov');
        a.send('cc3-tb0', 'cc3-tb1', 'note');
        a.later(800, function () { a.send('cc3-tb1', 'cc3-tb2', 'note'); });
      }, wait: 3800 },
      { line: tzAt('- Rotate', '- Record it'), say: 'When a call must sit outside someone’s hours, <b>rotate</b> it so the same person is not always the one staying late.', run: function (a) {
        paint(a, TZ_ALL, 'cc3-trot cc3-trec');
      }, wait: 4200 },
      { line: tzAt('- Agree reply', '- Urgent =', '- Respect off-hours'), say: 'Agree <b>reply times</b> and what counts as urgent. Then nobody feels they must answer at midnight.', run: function (a) {
        paint(a, TZ_ALL, 'cc3-tnorm cc3-tmoral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Working in a shared second language ======================= */
  var slCode = [
    '# Working in a shared second language',
    'Many team members use English as a 2nd or 3rd language',
    '',
    '# Write and speak for clarity',
    '- Short sentences, one idea each',
    '- Plain words: no idioms, slang or sports metaphors',
    '- Prefer one-word verbs: “delay”, not “push back”',
    '- Write dates and numbers so they can’t be misread',
    '',
    '# In meetings',
    '- Slow down, pause, let others finish',
    '- Share the agenda and slides in advance',
    '- Check understanding with open questions',
    '  “What will you do first?” not “Is that clear?”',
    '',
    '# After meetings',
    '- Written summary: decisions, owners, dates',
    '',
    '# Mindset',
    '- Accent ≠ ability; fluency ≠ competence',
    '- Native speakers often need to adapt the most',
    '- Translation tools help; check key terms'
  ];
  var slAt = finder(slCode, 'non-native-english');
  /* [name, place, first language, native English?, tone] */
  var SL_P = [
    ['Aiko', 'Osaka', 'Japanese', 0, 'purple'],
    ['Rohan', 'Pune', 'Marathi', 0, 'amber'],
    ['Marta', 'São Paulo', 'Portuguese', 0, 'green'],
    ['Tom', 'Leeds', 'English', 1, 'blue']
  ];
  var SL_NON = SL_P.filter(function (p) { return !p[3]; }).length;
  if (SL_NON !== 3) throw new Error('non-native-english: people data');
  /* dates, checked to be the stated weekdays */
  var SL_MON = ['January', 'February', 'March', 'April'], SL_WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var slDate = function (d) { return SL_WD[d.getDay()] + ' ' + d.getDate() + ' ' + SL_MON[d.getMonth()]; };
  var SL_OLD = new Date(2027, 2, 3), SL_NEW = new Date(2027, 2, 10), SL_DUE = new Date(2027, 1, 22), SL_MEET = new Date(2027, 1, 23);
  if (SL_OLD.getDay() !== 3 || SL_NEW.getDay() !== 3 || SL_DUE.getDay() !== 1 || SL_MEET.getDay() !== 2) throw new Error('non-native-english: date data');
  /* the messy message: [brackets] mark idioms */
  var SL_BEFORE = 'Hey folks, just a [heads-up] — we’re going to [push back] the go-live [a tad], so let’s [touch base] early next week and [circle back] on the [ballpark] numbers.';
  var SL_AFTER = 'Hello team. We will move the launch from ' + slDate(SL_OLD) + ' to ' + slDate(SL_NEW) + '. Please send your cost estimates by ' + slDate(SL_DUE) + '. We will decide on ' + slDate(SL_MEET) + '.';
  var slIdioms = function (t) { return (t.match(/\[[^\]]+\]/g) || []).length; };
  var slStats = function (t) {
    var plain = t.replace(/[\[\]]/g, '');
    var sents = plain.split(/[.!?](?:\s|$)/).filter(function (s) { return s.trim(); });
    var words = plain.split(/\s+/).filter(function (w) { return /[A-Za-z0-9]/.test(w); }).length;
    return { s: sents.length, w: words, avg: Math.round(words / sents.length) };
  };
  var SL_SB = slStats(SL_BEFORE), SL_SA = slStats(SL_AFTER);
  if (slIdioms(SL_BEFORE) !== 6 || SL_SB.s !== 1 || SL_SB.w !== 28 || SL_SA.s !== 4 || SL_SA.w !== 31 || SL_SA.avg !== 8) throw new Error('non-native-english: message data');
  var slMark = function (t) { return t.replace(/\[([^\]]+)\]/g, '<span class="cc3-idiom">$1</span>'); };
  var SL_SWAP = [['push back', 'delay / move'], ['touch base', 'talk / meet'], ['circle back', 'return to'], ['heads-up', 'note / warning'], ['ballpark', 'rough'], ['a tad', 'a little']];
  /* share of talk time in a 30-minute call, % */
  var SL_TALK = [
    { n: 'before', v: [10, 15, 20, 55] },
    { n: 'after', v: [20, 25, 25, 30] }
  ];
  SL_TALK.forEach(function (r) { if (sum(r.v) !== 100) throw new Error('non-native-english: talk data'); });
  var SL_ALL = ids('cc3-ef', 4).concat(ids('cc3-el', 4), ['cc3-estrip', 'cc3-emsg', 'cc3-eaiko', 'cc3-ebub', 'cc3-ecnt', 'cc3-eswap', 'cc3-eafter',
    'cc3-estat', 'cc3-edate', 'cc3-etalk', 'cc3-eagenda', 'cc3-eq1', 'cc3-eq2', 'cc3-esum', 'cc3-emind', 'cc3-emoral']);
  var slMsg = function (a, dim, mark) {
    if (dim) a.add('cc3-emsg', 'cc3-dim'); else a.rm('cc3-emsg', 'cc3-dim');
    if (mark) a.add('cc3-emsg', 'cc3-mark'); else a.rm('cc3-emsg', 'cc3-mark');
  };
  S.push({
    level: 'adv', id: 'non-native-english', title: 'Working in a Shared Second Language', pillar: 'Language', file: 'shared-english.md',
    tag: 'Most global teams work in a <b>second language</b>. Plain words, short sentences and written summaries help everyone.',
    code: slCode.join('\n'),
    html: strip('cc3-estrip', 130, 20, 540, 'blue') +
      SL_P.map(function (p, k) {
        return fig('cc3-ef' + k, 118 + k * 180, 122, p[0], p[1], p[4]) +
          I('cc3-el' + k, 70 + k * 180, 250, '1st: ' + p[2], { w: 160, cls: 'cc3-tag ' + (p[3] ? 'blue' : 'gray') + ' hidden' });
      }).join('') +
      I('cc3-emsg', 40, 26, '<div class="hd">Tom · #launch</div><div class="cc3-msg">' + slMark(SL_BEFORE) + '</div>', { w: 640, cls: 'card gray cc3-msgc hidden' }) +
      fig('cc3-eaiko', 110, 280, 'Aiko', 'reads it twice', 'purple') +
      bub('cc3-ebub', 70, 180, 310, 'bl', 'purple') +
      I('cc3-ecnt', 420, 196, '<span class="chip red"><b>' + slIdioms(SL_BEFORE) + '</b> idioms</span><span class="chip amber"><b>' + SL_SB.w + '</b> words · <b>' + SL_SB.s + '</b> sentence</span>', { w: 340, cls: 'cc3-row hidden' }) +
      I('cc3-eswap', 40, 184, '<div class="hd">Swap idioms and phrasal verbs for plain words</div><div class="cc3-swap">' + SL_SWAP.map(function (s) {
        return '<span><s>' + s[0] + '</s> → <b>' + s[1] + '</b></span>';
      }).join('') + '</div>', { w: 720, cls: 'card green hidden' }) +
      I('cc3-eafter', 40, 160, '<div class="hd">Rewritten</div><div class="cc3-msg">' + SL_AFTER.replace(/\. /g, '.<br>') + '</div>', { w: 640, cls: 'card green cc3-msgc hidden' }) +
      I('cc3-estat', 40, 330, '<span class="chip amber">words per sentence <b>' + SL_SB.avg + ' → ' + SL_SA.avg + '</b></span><span class="chip red">idioms <b>' + slIdioms(SL_BEFORE) + ' → ' + slIdioms(SL_AFTER) + '</b></span><span class="chip green">every date has a weekday</span>', { w: 720, cls: 'cc3-row hidden' }) +
      I('cc3-edate', 110, 30, '<div class="hd">Can it be misread?</div>' +
        '<div class="cc3-dt"><span class="cc3-big">03/04/2027</span><span class="chip amber">3 April? (day first)</span><span class="chip amber">4 March? (month first)</span></div>' +
        '<div class="cc3-dt"><span class="cc3-big">1.500</span><span class="chip amber">one and a half?</span><span class="chip amber">fifteen hundred?</span></div>' +
        '<div class="cc3-dt"><span class="cc3-big">at 3</span><span class="chip amber">whose 3 o’clock?</span></div>' +
        li('<b>Write</b> ' + slDate(SL_OLD) + ' 2027 · 1,500 units · 15:00 IST (UTC+5:30)', 'cc3-yes'), { w: 580, cls: 'card gray hidden' }) +
      I('cc3-etalk', 110, 24, '<div class="hd">Share of talk time · 30-minute call</div>' + SL_TALK.map(function (r) {
        return '<div class="cc3-tk"><span class="cc3-tkn">' + r.n + '</span><span class="cc3-tks">' + r.v.map(function (v, k) {
          return '<i class="' + SL_P[k][4] + '" style="width:' + Math.round(v * 4.8) + 'px">' + (v >= 15 ? SL_P[k][0] + ' ' : '') + v + '%</i>';
        }).join('') + '</span></div>';
      }).join(''), { w: 580, cls: 'card gray hidden' }) +
      I('cc3-eagenda', 110, 228, '<div class="hd">What changed</div>' +
        li('Agenda and slides sent the day before → time to prepare') +
        li('Tom slows down and waits 3 seconds after each question') +
        li('“Aiko, what do you think?” — a direct, friendly invitation'), { w: 580, cls: 'card blue hidden' }) +
      I('cc3-eq1', 40, 40, '<div class="hd">✗ Closed question</div>' +
        li('<b>Tom</b> “Is that clear?”') + li('<b>Aiko</b> “Yes.”') +
        '<div class="cc3-p cc3-muted">“Yes” may mean “I heard you”, not “I understood”. Few people say “no” in front of the group.</div>', { w: 350, h: 236, cls: 'card red hidden' }) +
      I('cc3-eq2', 410, 40, '<div class="hd">✓ Open question</div>' +
        li('<b>Tom</b> “What will you do first?”') + li('<b>Rohan</b> “Send the estimates by Friday.”') + li('<b>Tom</b> “Thanks — it’s ' + slDate(SL_DUE) + ', actually.”') +
        '<div class="cc3-p cc3-muted">The answer shows what was understood — and the mistake is caught early.</div>', { w: 350, h: 236, cls: 'card green hidden' }) +
      I('cc3-esum', 130, 30, '<div class="hd">Summary · launch call · ' + slDate(SL_MEET) + '</div>' +
        '<div class="field"><i>decision</i><b>Launch moves to ' + slDate(SL_NEW) + '</b></div>' +
        '<div class="field"><i>owner</i><b>Rohan: cost estimates</b></div>' +
        '<div class="field"><i>due</i><b>' + slDate(SL_DUE) + ', 17:00 IST</b></div>' +
        '<div class="field"><i>open</i><b>Marta checks the Brazil holiday</b></div>' +
        '<div class="cc3-p cc3-muted">Short lines, plain words — easy to read, and easy to paste into a translation tool.</div>', { w: 540, cls: 'card purple hidden' }) +
      I('cc3-emind', 60, 100, '<div class="cc3-tiles">' +
        '<div class="cc3-tile purple"><b>Accent ≠ ability</b><span>Judge the idea, not the grammar</span></div>' +
        '<div class="cc3-tile blue"><b>Natives adapt too</b><span>Clear English is a skill — not “dumbing down”</span></div>' +
        '<div class="cc3-tile green"><b>Tools help</b><span>Use translation; double-check key terms and numbers</span></div></div>', { w: 680, cls: 'cc3-plain hidden' }) +
      moral('cc3-emoral', 'Plain words, short sentences, open questions, written summaries'),
    steps: [
      { line: slAt('# Working in', 'Many team members'), say: 'In this team, <b>' + SL_NON + ' of ' + SL_P.length + '</b> people work in English as a second (or third) language.', run: function (a) {
        a.text('cc3-estrip', 'Team language: English · <b>' + SL_NON + ' of ' + SL_P.length + '</b> use it as a 2nd language');
        SL_P.forEach(function (p, k) { mood(a, 'cc3-ef' + k, 'hap'); });
        paint(a, SL_ALL, 'cc3-estrip ' + ids('cc3-ef', 4).join(' ') + ' ' + ids('cc3-el', 4).join(' '));
      }, wait: 3600 },
      { line: slAt('- Plain words'), say: 'Tom’s message is friendly — but it is full of <b>idioms</b>. Aiko reads it twice and is still unsure.', run: function (a) {
        slMsg(a, false, true);
        a.text('cc3-ebub', '“Push back” — earlier or later? What is “a tad”? And “ballpark”?');
        mood(a, 'cc3-eaiko', 'sad');
        paint(a, SL_ALL, 'cc3-emsg cc3-eaiko cc3-ebub cc3-ecnt');
      }, wait: 4200 },
      { line: slAt('- Prefer one-word'), say: 'Phrasal verbs and idioms are hard to translate. A <b>plain one-word verb</b> is usually clearer.', run: function (a) {
        slMsg(a, false, true);
        paint(a, SL_ALL, 'cc3-emsg cc3-eswap');
      }, wait: 3800 },
      { line: slAt('- Short sentences'), say: 'Rewritten: <b>short sentences</b>, one idea each, exact dates. Longer in words, but much easier to read.', run: function (a) {
        slMsg(a, true, false);
        paint(a, SL_ALL, 'cc3-emsg cc3-eafter cc3-estat');
      }, wait: 4200 },
      { line: slAt('- Write dates'), say: 'Dates, numbers and times are read differently around the world. Write them so they <b>cannot be misread</b>.', run: function (a) {
        paint(a, SL_ALL, 'cc3-edate');
      }, wait: 4000 },
      { line: slAt('- Slow down', '- Share the agenda'), say: 'In calls, the native speaker often talks most. <b>Slowing down</b>, pausing and sending the agenda early changes that.', run: function (a) {
        paint(a, SL_ALL, 'cc3-etalk cc3-eagenda');
      }, wait: 4200 },
      { line: slAt('- Check understanding', '“What will you do'), say: '“Is that clear?” almost always gets “yes”. An <b>open question</b> shows what was really understood.', run: function (a) {
        paint(a, SL_ALL, 'cc3-eq1 cc3-eq2');
      }, wait: 4400 },
      { line: slAt('- Written summary'), say: 'After the call, send a short <b>written summary</b>: reading is easier than listening in a second language.', run: function (a) {
        paint(a, SL_ALL, 'cc3-esum');
      }, wait: 3800 },
      { line: slAt('- Accent', '- Native speakers', '- Translation tools'), say: 'Judge ideas, not accents. Clear English is a <b>shared</b> job — and the native speakers often have the most to change.', run: function (a) {
        paint(a, SL_ALL, 'cc3-emind cc3-emoral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Conflict across cultures ======================= */
  var cfCode = [
    '# Conflict across cultures',
    'Same event, different readings',
    '',
    '# Disagreeing scale (Erin Meyer)',
    'Confrontational ←→ Avoids confrontation',
    '- Open debate can feel healthy… or like an attack',
    '- Positions are relative: it depends who is looking',
    '',
    '# Spot it early',
    '- Signals: silence, shorter replies, “fine”',
    '- Going via a manager can mean “too risky to say directly”',
    '',
    '# A 4-step path',
    '1. Private first: talk 1:1, not in the group',
    '2. Describe behaviour + impact, not character',
    '3. Ask their view: “How did it look from your side?”',
    '4. Agree a team norm and write it down',
    '',
    '# Tools',
    '- Separate the idea from the person',
    '- A neutral bridge person if trust is low',
    '- Depersonalise: written pre-reads, anonymous input'
  ];
  var cfAt = finder(cfCode, 'cross-cultural-conflict');
  /* people on this team on the disagreeing scale: 0 = very confrontational, 100 = avoids confrontation */
  var CF_SC = [['Ivo', 10, 'gray'], ['Lukas', 25, 'blue'], ['Sofia', 50, 'green'], ['Ananya', 70, 'amber'], ['Kenji', 85, 'purple']];
  var CF_X0 = 90, CF_W = 620;
  var cfX = function (v) { return CF_X0 + v / 100 * CF_W; };
  var CF_D_AN = CF_SC[3][1] - CF_SC[1][1], CF_D_IVO = CF_SC[1][1] - CF_SC[0][1];
  if (CF_D_AN !== 45 || CF_D_IVO !== 15) throw new Error('cross-cultural-conflict: scale data');
  /* Ananya's replies in the team channel during the week: [day, words, sample] */
  var CF_REP = [['Mon', 48, 'Pushed the cache layer — happy to explain the design!'], ['Tue', 35, '(after the review) I will look at the comments.'],
    ['Wed', 20, 'Working on it.'], ['Thu', 6, 'Ok.'], ['Fri', 1, 'fine']];
  for (var r = 1; r < CF_REP.length; r++) if (!(CF_REP[r][1] < CF_REP[r - 1][1])) throw new Error('cross-cultural-conflict: reply data');
  var CF_BMAX = 300;
  var CF_CHAIN = [['Ananya', 'developer · Pune', 'amber'], ['Meera', 'her manager', 'amber cc3-mgr'], ['Jonas', 'Lukas’s manager', 'blue cc3-mgr'], ['Lukas', 'developer · Munich', 'blue']];
  var CF_ALL = ['cc3-ccom', 'cc3-clk', 'cc3-can', 'cc3-cbl', 'cc3-cba', 'cc3-chead', 'cc3-cscale', 'cc3-cends', 'cc3-cnote', 'cc3-crel',
    'cc3-creply', 'cc3-csig', 'cc3-cesc', 'cc3-cbj', 'cc3-ccall', 'cc3-cpriv', 'cc3-cbi', 'cc3-cnorm', 'cc3-ctools', 'cc3-cmoral']
    .concat(ids('cc3-cd', CF_SC.length), ids('cc3-cq', 4));
  var CF_SCALE = 'cc3-chead cc3-cscale cc3-cends ' + ids('cc3-cd', CF_SC.length).join(' ');
  var CF_CALL = 'cc3-ccall cc3-clk cc3-can';
  var cfHi = function (a, k) { range(CF_SC.length).forEach(function (j) { if (j === k || (k === -2 && (j === 0 || j === 1 || j === 3))) a.add('cc3-cd' + j, 'cc3-on'); else a.rm('cc3-cd' + j, 'cc3-on'); }); };
  var cfPos = function (a, call) {
    if (call) { a.move('cc3-clk', 200, 250); a.move('cc3-can', 560, 250); a.move('cc3-cbl', 200, 50); a.move('cc3-cba', 296, 140); }
    else { a.move('cc3-clk', 110, 270); a.move('cc3-can', 626, 270); a.move('cc3-cbl', 40, 150); a.move('cc3-cba', 440, 150); }
  };
  S.push({
    level: 'adv', id: 'cross-cultural-conflict', title: 'Conflict across Cultures', pillar: 'Conflict', file: 'conflict.md',
    tag: 'The same comment can read as <b>honest</b> or as an <b>attack</b>. Spot the signals early and repair it in private.',
    code: cfCode.join('\n'),
    html:
      I('cc3-ccom', 190, 18, '<div class="hd"># team-review · code review</div><div class="cc3-p"><b>Lukas:</b> This approach is wrong. The cache layer must be rewritten.</div>', { w: 420, cls: 'card gray hidden' }) +
      fig('cc3-clk', 110, 270, 'Lukas', 'developer · Munich', 'blue') +
      fig('cc3-can', 626, 270, 'Ananya', 'developer · Pune', 'amber') +
      bub('cc3-cbl', 40, 150, 320, 'bl', 'blue') +
      bub('cc3-cba', 440, 150, 320, 'br', 'amber') +
      /* the scale */
      strip('cc3-chead', 170, 20, 460, 'purple') +
      I('cc3-cscale', CF_X0, 160, '', { w: CF_W, h: 10, cls: 'cc3-scale hidden' }) +
      I('cc3-cends', 0, 0, '<span class="cc3-end" style="left:' + CF_X0 + 'px;top:126px">← confrontational</span>' +
        '<span class="cc3-end cc3-r" style="left:' + (CF_X0 + CF_W - 260) + 'px;top:126px">avoids confrontation →</span>', { w: 800, h: 450, cls: 'cc3-axis hidden' }) +
      CF_SC.map(function (p, k) {
        return I('cc3-cd' + k, cfX(p[1]) - 17, 154, '<i></i><b>' + p[0] + '</b>', { w: 34, cls: 'cc3-dot ' + p[2] + ' hidden' });
      }).join('') +
      I('cc3-cnote', 150, 236, 'dots = people on this team, not national scores; individuals vary', { w: 500, cls: 'cc3-tag gray hidden' }) +
      I('cc3-crel', 90, 236, li('<b>To Ananya</b> Lukas sits ' + CF_D_AN + ' points to the left → he seems <b>very blunt</b>') +
        li('<b>To Ivo</b> Lukas sits ' + CF_D_IVO + ' points to the right → he seems <b>quite careful</b>') +
        '<div class="cc3-p cc3-muted">Same Lukas, same words — only the viewer changed.</div>', { w: 620, cls: 'card purple hidden' }) +
      /* signals */
      I('cc3-creply', 100, 26, '<div class="hd">Ananya’s replies in #team · words per message</div>' + CF_REP.map(function (d) {
        return '<div class="cc3-rp"><span class="cc3-rpd">' + d[0] + '</span><span class="cc3-rpb"><i style="width:' + Math.max(4, Math.round(d[1] / CF_REP[0][1] * CF_BMAX)) + 'px"></i><b>' + d[1] + '</b></span><span class="cc3-rps">' + d[2] + '</span></div>';
      }).join(''), { w: 600, cls: 'card amber hidden' }) +
      I('cc3-csig', 100, 300, '<span class="chip amber">silence in calls</span><span class="chip amber">shorter replies</span><span class="chip amber">“fine”</span><span class="chip amber">camera off</span>', { w: 600, cls: 'cc3-row hidden' }) +
      /* escalation chain */
      CF_CHAIN.map(function (p, k) { return fig('cc3-cq' + k, 90 + k * 190, 250, p[0], p[1], p[2]); }).join('') +
      I('cc3-cesc', 40, 30, '<div class="hd">Ananya → Meera → Jonas → Lukas</div><div class="cc3-p">For many people, raising it through a manager is the <b>safe, respectful</b> route — not going behind someone’s back.</div>', { w: 360, cls: 'card amber hidden' }) +
      bub('cc3-cbj', 420, 120, 300, 'br', 'blue') +
      /* 1:1 call */
      I('cc3-ccall', 120, 26, '<span class="region-l">1:1 video call · just the two of them</span>', { w: 560, h: 364, cls: 'region hidden' }) +
      I('cc3-cpriv', 270, 356, 'not in the team channel', { w: 260, cls: 'cc3-tag green hidden' }) +
      I('cc3-cbi', 140, 64, li('✗ <b>character</b> “You are too sensitive.”', 'cc3-no') + li('✓ <b>behaviour + impact</b> “My comment was public and blunt. It may have felt like criticism in front of everyone.”', 'cc3-yes'), { w: 520, cls: 'card gray hidden' }) +
      I('cc3-cnorm', 110, 26, '<div class="hd">Team norm · code reviews</div>' +
        li('<b>1</b> Comment = question + reason + suggestion') +
        li('<b>2</b> Big design concerns: a short call first, then the channel') +
        li('<b>3</b> Talk about the code, not the person: “this function…”') +
        li('<b>4</b> Anyone may ask: “Please be more direct” or “Please soften this”') +
        '<div class="cc3-p cc3-muted">Written in the team wiki · new members read it in week 1</div>', { w: 580, cls: 'card green hidden' }) +
      I('cc3-ctools', 40, 100, '<div class="cc3-tiles">' +
        '<div class="cc3-tile blue"><b>Idea ≠ person</b><span>“Let’s test this idea” — not “your idea is wrong”</span></div>' +
        '<div class="cc3-tile purple"><b>Bridge person</b><span>Someone both sides trust helps when trust is low</span></div>' +
        '<div class="cc3-tile green"><b>Depersonalise</b><span>Pre-reads, written comments, anonymous input</span></div></div>', { w: 720, cls: 'cc3-plain hidden' }) +
      moral('cc3-cmoral', 'Read the signals, go private, talk about behaviour, agree the norm'),
    steps: [
      { line: cfAt('# Conflict', 'Same event'), say: 'Lukas leaves a short review comment. <b>Same words, two readings</b>: helpful honesty — or public criticism.', run: function (a) {
        cfPos(a, false);
        a.text('cc3-cbl', 'Honest and useful. It’s about the code, not about her.');
        a.text('cc3-cba', 'He criticised my work in front of the whole team.');
        mood(a, 'cc3-clk', null); mood(a, 'cc3-can', 'sad');
        paint(a, CF_ALL, 'cc3-ccom cc3-clk cc3-can cc3-cbl cc3-cba');
      }, wait: 4200 },
      { line: cfAt('# Disagreeing', 'Confrontational ←'), say: 'Erin Meyer’s <b>disagreeing scale</b>: from open, direct debate to avoiding open confrontation.', run: function (a) {
        a.text('cc3-chead', 'Disagreeing scale · <b>Erin Meyer</b>');
        cfHi(a, -1);
        paint(a, CF_ALL, CF_SCALE + ' cc3-cnote');
      }, wait: 3800 },
      { line: cfAt('- Open debate', '- Positions are relative'), say: 'Positions are <b>relative</b>. To Ananya, Lukas seems very blunt; to Ivo, the same Lukas seems careful.', run: function (a) {
        a.text('cc3-chead', 'Disagreeing scale · <b>Erin Meyer</b>');
        cfHi(a, -2);
        paint(a, CF_ALL, CF_SCALE + ' cc3-crel');
      }, wait: 4400 },
      { line: cfAt('- Signals'), say: 'The conflict is not loud. It shows as <b>shorter and shorter replies</b>, then “fine”.', run: function (a) {
        paint(a, CF_ALL, 'cc3-creply cc3-csig');
      }, wait: 4200 },
      { line: cfAt('- Going via a manager'), say: 'Ananya tells her manager, who calls Lukas’s manager. Lukas is surprised — but for many, this is the <b>polite</b> route.', run: function (a) {
        a.text('cc3-cbj', '“Why didn’t she just tell me?”');
        range(4).forEach(function (k) { mood(a, 'cc3-cq' + k, k === 0 ? 'sad' : null); });
        paint(a, CF_ALL, ids('cc3-cq', 4).join(' ') + ' cc3-cesc cc3-cbj');
        a.send('cc3-cq0', 'cc3-cq1', 'concern');
        a.later(800, function () { a.send('cc3-cq1', 'cc3-cq2', 'concern'); });
        a.later(1600, function () { a.send('cc3-cq2', 'cc3-cq3', 'concern'); });
      }, wait: 4400 },
      { line: cfAt('1. Private first'), say: 'Step 1: Lukas asks for a <b>private 1:1</b> call. Repair happens away from the audience.', run: function (a) {
        cfPos(a, true);
        a.text('cc3-cbl', '“Do you have 15 minutes today? I’d like to hear how the review felt.”');
        mood(a, 'cc3-clk', null); mood(a, 'cc3-can', null);
        paint(a, CF_ALL, CF_CALL + ' cc3-cbl cc3-cpriv');
      }, wait: 3800 },
      { line: cfAt('2. Describe behaviour'), say: 'Step 2: describe the <b>behaviour and its impact</b> — never a label for the person.', run: function (a) {
        cfPos(a, true);
        mood(a, 'cc3-clk', null); mood(a, 'cc3-can', null);
        paint(a, CF_ALL, CF_CALL + ' cc3-cbi cc3-cpriv');
      }, wait: 4200 },
      { line: cfAt('3. Ask their view'), say: 'Step 3: <b>ask and listen</b>. Ananya had a reason for the design that Lukas did not know.', run: function (a) {
        cfPos(a, true);
        a.text('cc3-cbl', '“How did it look from your side?”');
        a.text('cc3-cba', '“It felt like everyone saw I failed. I kept the old API limits in mind — that’s why the cache looks like this.”');
        mood(a, 'cc3-clk', null); mood(a, 'cc3-can', null);
        paint(a, CF_ALL, CF_CALL + ' cc3-cbl cc3-cba');
        a.later(1400, function () { mood(a, 'cc3-clk', 'hap'); mood(a, 'cc3-can', 'hap'); });
      }, wait: 4600 },
      { line: cfAt('4. Agree a team norm'), say: 'Step 4: turn the lesson into a <b>written team norm</b>, so the next review goes better for everyone.', run: function (a) {
        paint(a, CF_ALL, 'cc3-cnorm');
      }, wait: 4200 },
      { line: cfAt('- Separate the idea', '- A neutral bridge', '- Depersonalise'), say: 'Useful tools: separate the <b>idea</b> from the person, use a <b>bridge</b> person, and make input less personal.', run: function (a) {
        paint(a, CF_ALL, 'cc3-ctools cc3-cmoral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'remote-time-zones': {
      facts: [
        ['Overlap', 'the hours when everyone is at work; across Asia, Europe and the Americas it can be one hour or none'],
        ['UTC', 'one shared clock for planning; tools that show each person’s local time next to it prevent mistakes'],
        ['Daylight saving', 'Europe and the US change clocks twice a year (on different dates); Japan and India do not — the overlap moves'],
        ['Async-first', 'written decisions, handoff notes and recorded demos let work continue while others sleep'],
        ['Follow the sun', 'work passes between regions at the end of each day; it only works with clear handoffs']
      ],
      pitfalls: [
        'Always putting the meeting at the time that suits head office.',
        'Treating a late reply as a lack of commitment — it may be night time there.',
        'Using the shared hour for status updates that could be a written note.',
        'Forgetting public holidays: Golden Week in Japan, Diwali in India, Christmas in Europe.',
        'Messaging at 23:00 their time and expecting an answer “quickly”.'
      ],
      uses: [
        'A team calendar that shows working hours and holidays for every location.',
        'A daily written stand-up in chat instead of a call that excludes one region.',
        'An end-of-day handoff template: done / next / blocked / question.'
      ],
      interview: [
        { q: 'Your team spans Tokyo, Bengaluru and Berlin. How would you organise meetings?', a: 'Map hours in UTC, find the overlap (about one hour), keep it for decisions, do status updates async, rotate any out-of-hours slot, and record calls with written notes.' },
        { q: 'How do you stop async work from slowing decisions down?', a: 'Write requests with full context and a clear question, set a reply-time norm and a decision deadline, and name the owner who decides if nobody objects.' }
      ]
    },

    'non-native-english': {
      facts: [
        ['Global English', 'most people who use English at work speak it as a second or third language'],
        ['Idioms', 'phrases like “touch base” or “ballpark” do not translate word by word and can confuse'],
        ['Phrasal verbs', 'verb + particle (“put off”, “push back”) often have several meanings; one-word verbs are clearer'],
        ['Listening load', 'listening in a second language is tiring; written follow-ups and pauses reduce the load'],
        ['Date formats', 'day-month-year, month-day-year and year-month-day are all common; spell the month to be safe']
      ],
      pitfalls: [
        'Taking “yes” as proof of understanding.',
        'Speaking faster or louder instead of simpler.',
        'Judging a colleague’s skill by their accent or grammar.',
        'Long, joking messages full of local slang and sports references.',
        'Correcting someone’s English in front of the group.'
      ],
      uses: [
        'Send the agenda and slides a day before a call.',
        'End every meeting with a written summary: decisions, owners, dates.',
        'Agree a small glossary of project terms so everyone, and every translation tool, uses the same words.'
      ],
      interview: [
        { q: 'How would you make your communication clearer for a team that works in English as a second language?', a: 'Short sentences, plain one-word verbs, no idioms, exact dates with the month spelled out, agendas in advance, open questions to check understanding, and a written summary after each call.' },
        { q: 'A colleague rarely speaks in meetings. What could you try?', a: 'Share materials early, pause after questions, invite them by name in a friendly way, offer written input as an option, and ask for their view 1:1.' }
      ]
    },

    'cross-cultural-conflict': {
      facts: [
        ['Disagreeing scale', 'from Erin Meyer’s Culture Map: how openly people disagree, from confrontational to avoiding confrontation'],
        ['Relative positions', 'how direct someone seems depends on where the viewer sits on the scale'],
        ['Face', 'many cultures put weight on not embarrassing someone in public; private repair protects face'],
        ['Indirect escalation', 'raising a concern through a manager or a third person can be a respectful choice, not disloyalty'],
        ['Behaviour + impact', 'describing a specific action and its effect is easier to hear than a judgement about character']
      ],
      pitfalls: [
        'Treating silence as agreement, or a calm “fine” as “all good”.',
        'Repairing a public conflict in public — it can add to the loss of face.',
        'Explaining people by nationality (“they are always like that”) instead of asking.',
        'Labelling the other person: “too sensitive”, “too aggressive”.',
        'Fixing one incident but never agreeing a norm, so it happens again.'
      ],
      uses: [
        'A code-review norm: question + reason + suggestion, big concerns on a call first.',
        'A trusted bridge person when two sites have low trust.',
        'Anonymous or written input in retrospectives so quieter voices are heard.'
      ],
      interview: [
        { q: 'A colleague from another office has gone quiet after a tough meeting. What do you do?', a: 'Notice the signals, reach out privately, describe what happened and its possible impact, ask how it looked from their side, and agree together how to handle it next time.' },
        { q: 'How do you handle disagreement in a team where some people are very direct and others avoid conflict?', a: 'Make the norms explicit: separate ideas from people, use written or anonymous input, big concerns 1:1 first, and let people ask for more or less directness.' }
      ]
    }
  });
})();
