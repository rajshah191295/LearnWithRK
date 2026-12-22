/* Cross-Cultural Collaboration track — Foundations (level 'core'): culture dimensions (Hofstede, Erin Meyer's
 * Culture Map), high- vs low-context communication (Edward T. Hall), direct vs indirect feedback.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights the note
 * line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures with fictional names; positions on scales are personal styles
 * chosen for the example, not labels for any country. CSS: core.css (every class and id prefixed cc1-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="cc1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cc1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cc1-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cc1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cc1-eye" cx="27" cy="18.5" r="1.8"/><circle class="cc1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cc1-mo cc1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cc1-mo cc1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cc1-mo cc1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'cc1-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'cc1-hap cc1-sad'); if (m) a.add(id, 'cc1-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); th = thought bubble */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cc1-bub cc1-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Culture Dimensions ======================= */
  var cdCode = [
    '# Culture Dimensions',
    'Culture: shared habits a group learns',
    'Hofstede: “software of the mind”',
    'Most of it is hidden, like an iceberg',
    '',
    '# Hofstede’s six dimensions',
    '- Power distance: how much hierarchy is accepted',
    '- Individualism vs collectivism',
    '- Uncertainty avoidance: need for rules',
    '- Motivation: achievement vs quality of life',
    '- Long-term vs short-term orientation',
    '- Indulgence vs restraint',
    '',
    '# Erin Meyer’s Culture Map: 8 scales',
    '- Communicating · Evaluating · Persuading',
    '- Leading · Deciding · Trusting',
    '- Disagreeing · Scheduling',
    '',
    '# Position is relative',
    '- Same person: “direct” to one, “indirect” to another',
    '- Compare your style with theirs, not with a label',
    '',
    '# Averages, not people',
    '- Dimensions describe group averages',
    '- Individuals vary a lot within a group',
    '',
    '# Use it well',
    '- Treat a model as a first guess, then ask',
    '- Map yourself first: where do you sit?'
  ];
  var cdAt = finder(cdCode, 'culture-dimensions');

  var CD_HOF = [
    ['Power distance', 'how much people accept unequal power', 'purple'],
    ['Individualism', '“I” first or “we” first', 'blue'],
    ['Uncertainty avoidance', 'comfort with ambiguity vs need for rules', 'amber'],
    ['Motivation', 'winning and achievement vs quality of life', 'green'],
    ['Long-term orientation', 'tradition and now vs future and saving', 'blue'],
    ['Indulgence', 'enjoying life freely vs keeping restraint', 'amber']
  ];
  var CD_MEYER = [
    ['Communicating', 'low-context', 'high-context'],
    ['Evaluating', 'direct negative feedback', 'indirect negative feedback'],
    ['Persuading', 'principles first', 'applications first'],
    ['Leading', 'egalitarian', 'hierarchical'],
    ['Deciding', 'consensual', 'top-down'],
    ['Trusting', 'task-based', 'relationship-based'],
    ['Disagreeing', 'open debate', 'avoids open debate'],
    ['Scheduling', 'linear time', 'flexible time']
  ];
  if (CD_HOF.length !== 6 || CD_MEYER.length !== 8) throw new Error('culture-dimensions: model data');

  /* one "evaluating" scale, 0 = very direct, 10 = very indirect; personal styles for the example */
  var CD_SX = 60, CD_SW = 680;
  var cdPx = function (v) { return CD_SX + v * CD_SW / 10; };
  var CD_PEOPLE = [
    ['Ravi', 'product lead', 1.5, 'blue'],
    ['Mia', 'designer', 5, 'green'],
    ['Aiko', 'engineer', 8.5, 'purple']
  ];
  if (!(CD_PEOPLE[0][2] < CD_PEOPLE[1][2] && CD_PEOPLE[1][2] < CD_PEOPLE[2][2])) throw new Error('culture-dimensions: scale data');

  /* two groups as bell curves on the same scale; one person from group A sits past group B's average */
  var CD_GA = 3.5, CD_GB = 6.5, CD_SD = 1.5, CD_LENA = 7.2, CD_BASE = 330, CD_PEAK = 150;
  if (!(CD_LENA > CD_GB && CD_GB - CD_GA === 3)) throw new Error('culture-dimensions: curve data');
  var cdCurve = function (mu) {
    var pts = [];
    for (var v = 0; v <= 10.0001; v += 0.25) {
      var y = CD_BASE - CD_PEAK * Math.exp(-Math.pow(v - mu, 2) / (2 * CD_SD * CD_SD));
      pts.push((pts.length ? 'L' : 'M') + cdPx(v).toFixed(1) + ' ' + y.toFixed(1));
    }
    return pts.join(' ');
  };
  var cdLenaY = CD_BASE - CD_PEAK * Math.exp(-Math.pow(CD_LENA - CD_GA, 2) / (2 * CD_SD * CD_SD));

  var CD_ALL = ['cc1-d-team', 'cc1-d-ice', 'cc1-d-under', 'cc1-d-def', 'cc1-d-meyer', 'cc1-d-scale', 'cc1-d-vr', 'cc1-d-va',
    'cc1-d-same', 'cc1-d-curves', 'cc1-d-gal', 'cc1-d-gbl', 'cc1-d-lena', 'cc1-d-avg', 'cc1-d-tips', 'cc1-d-pd0', 'cc1-d-pd1', 'cc1-d-moral']
    .concat(ids('cc1-d-p', 3), ids('cc1-d-h', 6));
  var CD_TEAM = 'cc1-d-team cc1-d-p0 cc1-d-p1 cc1-d-p2 cc1-d-def cc1-d-ice';
  var CD_TILES = ids('cc1-d-h', 6).join(' ');
  var cdPeople = function (a, onScale) {
    CD_PEOPLE.forEach(function (p, k) {
      if (onScale) a.move('cc1-d-p' + k, cdPx(p[2]) - 32, 128); else a.move('cc1-d-p' + k, 40 + k * 130, 104);
      mood(a, 'cc1-d-p' + k, null);
    });
  };
  var cdTile = function (a, k) { a.rm(ids('cc1-d-h', 6), 'cc1-on cc1-dim'); if (k >= 0) { a.add(ids('cc1-d-h', 6), 'cc1-dim'); a.rm('cc1-d-h' + k, 'cc1-dim'); a.add('cc1-d-h' + k, 'cc1-on'); } };

  S.push({
    level: 'core', id: 'culture-dimensions', title: 'Culture Dimensions', pillar: 'Models', file: 'culture-map.md',
    tag: 'Hofstede’s dimensions and Erin Meyer’s <b>Culture Map</b>: useful maps of group <b>tendencies</b>, never labels for people.',
    code: cdCode.join('\n'),
    html:
      I('cc1-d-team', 20, 44, 'NovaWorks · one project team, three countries', { w: 400, cls: 'cc1-strip hidden' }) +
      CD_PEOPLE.map(function (p, k) { return fig('cc1-d-p' + k, 40 + k * 130, 104, p[0], p[1], p[3]); }).join('') +
      I('cc1-d-def', 20, 236, '<div class="hd">culture =</div><div class="cc1-p">the shared habits, values and expectations a group <b>learns</b>' +
        ' — Geert Hofstede called it the “software of the mind”.</div>', { w: 390, cls: 'card blue hidden' }) +
      I('cc1-d-ice', 440, 64, '<svg class="cc1-ice" viewBox="0 0 330 320" aria-hidden="true">' +
        '<rect class="cc1-sea" x="0" y="86" width="330" height="234" rx="12"/>' +
        '<path class="cc1-berg" d="M130 86 L150 26 L172 14 L196 44 L214 86 Z"/>' +
        '<path class="cc1-berg cc1-deep" d="M130 86 L214 86 L268 150 L292 236 L240 306 L104 310 L46 246 L66 150 Z"/>' +
        '<line class="cc1-wl" x1="0" y1="86" x2="330" y2="86"/></svg>' +
        '<div class="cc1-iset cc1-itop"><b>you can see</b>language · food · dress · greetings</div>' +
        '<div class="cc1-iset cc1-ibot" id="cc1-d-under"><b>hidden below the surface</b>' +
        '<span>views on hierarchy</span><span>how to give feedback</span><span>time and deadlines</span>' +
        '<span>how trust is built</span><span>how to disagree</span></div>', { w: 330, h: 320, cls: 'cc1-iceitem hidden' }) +
      CD_HOF.map(function (h, k) {
        return I('cc1-d-h' + k, 20 + (k % 3) * 260, 60 + Math.floor(k / 3) * 92, '<b>' + h[0] + '</b><small>' + h[1] + '</small>',
          { w: 240, h: 78, cls: 'cc1-tile ' + h[2] + ' hidden' });
      }).join('') +
      I('cc1-d-pd0', 20, 254, '<div class="hd">lower power distance (often)</div>' +
        '<div class="cc1-org cc1-flat"><i></i><i></i><i></i><i></i></div>' +
        '<div class="cc1-li">first names, even for the CEO</div><div class="cc1-li">juniors challenge the boss in meetings</div>',
        { w: 370, cls: 'card green hidden' }) +
      I('cc1-d-pd1', 410, 254, '<div class="hd">higher power distance (often)</div>' +
        '<div class="cc1-org cc1-tall"><i></i><i></i><i></i></div>' +
        '<div class="cc1-li">titles and rank shown with respect</div><div class="cc1-li">concerns go through your manager</div>',
        { w: 370, cls: 'card purple hidden' }) +
      I('cc1-d-meyer', 20, 56, '<div class="hd">Erin Meyer · The Culture Map (2014) · 8 scales</div>' + CD_MEYER.map(function (m) {
        return '<div class="cc1-mrow"><b>' + m[0] + '</b><span class="cc1-ml">' + m[1] + '</span><i class="cc1-mbar"></i><span class="cc1-mr">' + m[2] + '</span></div>';
      }).join(''), { w: 760, cls: 'card purple hidden' }) +
      I('cc1-d-scale', CD_SX, 230, '<i class="cc1-sbar"></i>' + CD_PEOPLE.map(function (p) {
        return '<i class="cc1-sdot ' + p[3] + '" style="left:' + (p[2] * CD_SW / 10) + 'px"></i>';
      }).join('') + '<span class="cc1-sl">◀ more direct negative feedback</span><span class="cc1-sr">more indirect ▶</span>',
        { w: CD_SW, h: 50, cls: 'cc1-scale hidden' }) +
      bub('cc1-d-vr', 20, 50, 320, 'th', 'blue') +
      bub('cc1-d-va', 500, 50, 250, 'th', 'purple') +
      I('cc1-d-same', 180, 302, 'Mia did not change — only the viewpoint did', { w: 440, cls: 'cc1-tag amber hidden' }) +
      I('cc1-d-curves', 0, 0, '<svg class="cc1-crv" viewBox="0 0 800 400" width="800" height="400" aria-hidden="true">' +
        '<path class="cc1-ca" d="' + cdCurve(CD_GA) + '"/><path class="cc1-cb" d="' + cdCurve(CD_GB) + '"/>' +
        '<line class="cc1-axis" x1="' + CD_SX + '" y1="' + CD_BASE + '" x2="' + (CD_SX + CD_SW) + '" y2="' + CD_BASE + '"/>' +
        '<line class="cc1-mean cc1-ma" x1="' + cdPx(CD_GA) + '" y1="' + (CD_BASE - CD_PEAK) + '" x2="' + cdPx(CD_GA) + '" y2="' + CD_BASE + '"/>' +
        '<line class="cc1-mean cc1-mb" x1="' + cdPx(CD_GB) + '" y1="' + (CD_BASE - CD_PEAK) + '" x2="' + cdPx(CD_GB) + '" y2="' + CD_BASE + '"/>' +
        '</svg><span class="cc1-axl" style="left:' + CD_SX + 'px;top:' + (CD_BASE + 8) + 'px">◀ more direct</span>' +
        '<span class="cc1-axl cc1-axr" style="left:' + (CD_SX + CD_SW - 200) + 'px;top:' + (CD_BASE + 8) + 'px">more indirect ▶</span>',
        { w: 800, h: 400, cls: 'cc1-curves hidden' }) +
      I('cc1-d-gal', cdPx(CD_GA) - 80, CD_BASE - CD_PEAK - 30, 'group A average', { w: 160, cls: 'cc1-cl blue hidden' }) +
      I('cc1-d-gbl', cdPx(CD_GB) - 80, CD_BASE - CD_PEAK - 30, 'group B average', { w: 160, cls: 'cc1-cl purple hidden' }) +
      I('cc1-d-lena', cdPx(CD_LENA) - 8, cdLenaY - 8, '<i></i><span>Lena · group A</span>', { w: 16, h: 16, cls: 'cc1-pin hidden' }) +
      I('cc1-d-avg', 20, 50, 'each curve = many people in one group', { w: 340, cls: 'cc1-tag gray hidden' }) +
      I('cc1-d-tips', 130, 96, '<div class="hd">use the maps well</div>' +
        '<div class="cc1-li"><b>①</b> a model is a first guess — then <b>ask</b> the person</div>' +
        '<div class="cc1-li"><b>②</b> map <b>yourself</b> first: where do you sit on each scale?</div>' +
        '<div class="cc1-li"><b>③</b> look at the <b>gap</b> between you, not at the label</div>' +
        '<div class="cc1-li"><b>④</b> say “often” and “many”, never “all” or “always”</div>', { w: 540, cls: 'card green hidden' }) +
      moral('cc1-d-moral', 'Cultural models describe groups — ask the person in front of you'),
    steps: [
      { line: cdAt('# Culture Dimensions', 'Culture: shared', 'Hofstede: “software'), say: 'Ravi, Mia and Aiko work in one team across three countries. Each brings habits they <b>learned</b> growing up and at work.', run: function (a) {
        cdPeople(a, false);
        paint(a, CD_ALL, CD_TEAM);
      }, wait: 3400 },
      { line: cdAt('Most of it is hidden'), say: 'Culture is like an <b>iceberg</b>: food and greetings are easy to see; views on hierarchy, feedback and time are hidden below.', run: function (a) {
        cdPeople(a, false);
        paint(a, CD_ALL, CD_TEAM + ' cc1-d-under');
        a.flash('cc1-d-under');
      }, wait: 3800 },
      { line: cdAt('# Hofstede’s six', '- Individualism', '- Uncertainty', '- Motivation', '- Long-term', '- Indulgence'), say: 'Geert Hofstede compared work values in many countries and described <b>six dimensions</b> where groups tend to differ.', run: function (a) {
        cdTile(a, -1);
        paint(a, CD_ALL, CD_TILES);
        range(6).forEach(function (k) { a.later(120 * k, function () { a.flash('cc1-d-h' + k); }); });
      }, wait: 3800 },
      { line: cdAt('- Power distance'), say: '<b>Power distance</b>: how much people accept unequal power. It shapes how you speak to a boss and who talks in meetings.', run: function (a) {
        cdTile(a, 0);
        paint(a, CD_ALL, CD_TILES + ' cc1-d-pd0 cc1-d-pd1');
      }, wait: 4000 },
      { line: cdAt('# Erin Meyer’s', '- Communicating', '- Leading', '- Disagreeing'), say: 'Erin Meyer’s <b>Culture Map</b> is built for work: <b>8 scales</b>, from how we communicate to how we schedule.', run: function (a) {
        paint(a, CD_ALL, 'cc1-d-meyer');
      }, wait: 4000 },
      { line: cdAt('# Position is relative', '- Same person'), say: 'On the <b>evaluating</b> scale, Ravi finds Mia indirect; Aiko finds the same Mia quite direct.', run: function (a) {
        cdPeople(a, true);
        a.text('cc1-d-vr', 'Ravi: “Mia hints a lot — just say it!”');
        a.text('cc1-d-va', 'Aiko: “Mia is very blunt.”');
        paint(a, CD_ALL, 'cc1-d-p0 cc1-d-p1 cc1-d-p2 cc1-d-scale cc1-d-vr cc1-d-va');
        mood(a, 'cc1-d-p1', 'sad');
      }, wait: 4000 },
      { line: cdAt('- Compare your style'), say: 'Mia did not change. What matters is the <b>gap</b> between two people’s styles, not where a label says they “should” be.', run: function (a) {
        cdPeople(a, true);
        a.text('cc1-d-vr', 'Ravi: “Mia hints a lot — just say it!”');
        a.text('cc1-d-va', 'Aiko: “Mia is very blunt.”');
        paint(a, CD_ALL, 'cc1-d-p0 cc1-d-p1 cc1-d-p2 cc1-d-scale cc1-d-vr cc1-d-va cc1-d-same');
      }, wait: 3800 },
      { line: cdAt('# Averages, not people', '- Dimensions describe', '- Individuals vary'), say: 'Scores describe <b>averages</b>. The curves overlap a lot: Lena, from the more direct group A, is more indirect than group B’s average.', run: function (a) {
        paint(a, CD_ALL, 'cc1-d-curves cc1-d-gal cc1-d-gbl cc1-d-avg');
        a.later(900, function () { a.show('cc1-d-lena'); a.flash('cc1-d-lena'); });
      }, wait: 4400 },
      { line: cdAt('# Use it well', '- Treat a model', '- Map yourself'), say: 'Use the maps as a <b>first guess</b>. Map yourself, look at the gap, then <b>ask</b> how the other person likes to work.', run: function (a) {
        paint(a, CD_ALL, 'cc1-d-tips');
      }, wait: 3800 },
      { say: 'Cultural models describe <b>groups</b> — the person in front of you may be different.', run: function (a) {
        paint(a, CD_ALL, 'cc1-d-tips cc1-d-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. High vs Low Context ======================= */
  var hlCode = [
    '# High vs Low Context',
    'Edward T. Hall (1976):',
    'Where does the meaning live?',
    '',
    '# Low-context style',
    '- Meaning is in the words',
    '- Say it plainly, repeat key points',
    '- Put it in writing',
    '',
    '# High-context style',
    '- Meaning is also in tone, silence, history',
    '- Read between the lines',
    '- Japanese: 空気を読む kuuki wo yomu',
    '',
    '# When styles meet',
    '- “That may be a little difficult…”',
    '- Low-context ear: hard, but possible',
    '- Meant: no, we can’t',
    '',
    '# If you are low-context',
    '- Listen for soft signals and pauses',
    '- Ask open questions, in private',
    '',
    '# If you are high-context',
    '- In mixed teams, say it more plainly',
    '',
    '# Team habit',
    '- Mixed team? Default to low-context',
    '- Recap decisions in writing'
  ];
  var hlAt = finder(hlCode, 'high-low-context');
  /* share of the meaning carried by the words vs by the context, per person (percent) */
  var HL_BARS = [['Leo', 80, 'blue'], ['Aiko', 30, 'purple']];
  HL_BARS.forEach(function (b) { if (!(b[1] > 0 && b[1] < 100)) throw new Error('high-low-context: bar data'); });
  if (!(HL_BARS[0][1] - HL_BARS[1][1] === 50)) throw new Error('high-low-context: bar data');
  /* the deadline story: asked for the 15th, possible on the 22nd */
  var HL_ASK = 15, HL_REAL = 22;
  if (HL_REAL - HL_ASK !== 7) throw new Error('high-low-context: date data');
  var HL_SIGNALS = [
    ['“That may be a little difficult.”', 'often: no, or a serious problem'],
    ['“We will consider it.”', 'often: probably not'],
    ['a long pause, no reply', 'often: a concern not yet said'],
    ['“I understand, but…”', 'often: I disagree']
  ];
  var HL_ALL = ['cc1-c-title', 'cc1-c-leo', 'cc1-c-aiko', 'cc1-c-bl', 'cc1-c-ba', 'cc1-c-bars', 'cc1-c-b0', 'cc1-c-b1',
    'cc1-c-tl', 'cc1-c-ta', 'cc1-c-miss', 'cc1-c-sig', 'cc1-c-recap', 'cc1-c-moral'];
  var HL_BASE = 'cc1-c-title cc1-c-leo cc1-c-aiko';
  var hlBars = function (a, n) {
    HL_BARS.forEach(function (b, k) {
      a.css('cc1-c-w' + k, 'width', (k < n ? b[1] : 0) + '%');
      a.css('cc1-c-x' + k, 'width', (k < n ? 100 - b[1] : 0) + '%');
    });
  };
  var hlMood = function (a, l, k) { mood(a, 'cc1-c-leo', l); mood(a, 'cc1-c-aiko', k); };

  S.push({
    level: 'core', id: 'high-low-context', title: 'High vs Low Context', pillar: 'Communication', file: 'context.md',
    tag: 'Is the meaning in the <b>words</b>, or around them? Hall’s high- and low-context styles, and how to bridge them.',
    code: hlCode.join('\n'),
    html:
      I('cc1-c-title', 20, 44, 'Where does the meaning live? · Edward T. Hall', { w: 420, cls: 'cc1-strip hidden' }) +
      fig('cc1-c-leo', 60, 266, 'Leo', 'project manager', 'blue cc1-mgr') +
      fig('cc1-c-aiko', 330, 266, 'Aiko', 'lead engineer', 'purple') +
      bub('cc1-c-bl', 20, 150, 270, 'bl', 'blue') +
      bub('cc1-c-ba', 300, 150, 270, 'bl', 'purple') +
      I('cc1-c-bars', 590, 60, '<div class="hd">meaning carried by…</div>' + HL_BARS.map(function (b, k) {
        return '<div class="cc1-brow"><span>' + b[0] + '</span><div class="cc1-stack"><i class="cc1-w" id="cc1-c-w' + k + '">' + b[1] + '%</i>' +
          '<i class="cc1-x" id="cc1-c-x' + k + '">' + (100 - b[1]) + '%</i></div></div>';
      }).join('') + '<div class="cc1-key"><i class="cc1-kw"></i>words <i class="cc1-kx"></i>context</div>', { w: 190, cls: 'card gray hidden' }) +
      I('cc1-c-b0', 590, 200, '<span class="chip blue">explicit</span><span class="chip blue">precise</span><span class="chip blue">written</span>', { w: 190, cls: 'cc1-chips hidden' }) +
      I('cc1-c-b1', 590, 266, '<span class="chip purple">tone</span><span class="chip purple">silence</span><span class="chip purple">history</span>', { w: 190, cls: 'cc1-chips hidden' }) +
      bub('cc1-c-tl', 20, 96, 270, 'th', 'blue') +
      I('cc1-c-ta', 300, 96, '', { w: 360, cls: 'cc1-tag purple hidden' }) +
      I('cc1-c-miss', 20, 96, 'The ' + HL_ASK + 'th: nothing delivered — both feel let down', { w: 550, cls: 'cc1-tag red hidden' }) +
      I('cc1-c-sig', 450, 56, '<div class="hd">soft signals · what they often mean</div>' + HL_SIGNALS.map(function (s) {
        return '<div class="cc1-sg"><b>' + s[0] + '</b><span>→ ' + s[1] + '</span></div>';
      }).join(''), { w: 330, cls: 'card amber hidden' }) +
      I('cc1-c-recap', 450, 64, '<div class="hd">✉ written recap · sent after the call</div>' +
        '<div class="cc1-li"><b>Decision:</b> ship on the ' + HL_REAL + 'nd, not the ' + HL_ASK + 'th</div>' +
        '<div class="cc1-li"><b>Why:</b> test data arrives late</div>' +
        '<div class="cc1-li"><b>Owner:</b> Aiko · <b>check-in:</b> the 18th</div>' +
        '<div class="cc1-li">Anything I missed? Please reply.</div>', { w: 330, cls: 'card green hidden' }) +
      moral('cc1-c-moral', 'In a mixed team, say it plainly — and listen for what is not said'),
    steps: [
      { line: hlAt('# High vs Low Context', 'Edward T. Hall', 'Where does the meaning'), say: 'Anthropologist Edward T. Hall asked a simple question: when people talk, <b>where does the meaning live</b>?', run: function (a) {
        hlBars(a, 0); hlMood(a, null, null);
        paint(a, HL_ALL, HL_BASE + ' cc1-c-bars');
      }, wait: 3200 },
      { line: hlAt('# Low-context style', '- Meaning is in the words', '- Say it plainly', '- Put it in writing'), say: 'Leo has a <b>low-context</b> style: about ' + HL_BARS[0][1] + '% of his meaning is in the words. Say it plainly, then write it down.', run: function (a) {
        hlBars(a, 1); hlMood(a, null, null);
        a.text('cc1-c-bl', '“To be clear: the release is on the ' + HL_ASK + 'th. Can you confirm by email?”');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-bars cc1-c-bl cc1-c-b0');
      }, wait: 3800 },
      { line: hlAt('# High-context style', '- Meaning is also in tone', '- Read between', '- Japanese: 空気'), say: 'Aiko’s style is more <b>high-context</b>: tone, pauses and shared history carry much of the meaning. In Japan this is called reading the air.', run: function (a) {
        hlBars(a, 2); hlMood(a, null, null);
        a.text('cc1-c-ba', '<span class="cc1-jp">空気を読む</span> kuuki wo yomu<small>“read the air”: notice what is not said</small>');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-bars cc1-c-ba cc1-c-b0 cc1-c-b1');
      }, wait: 4000 },
      { line: hlAt('# When styles meet', '- “That may be', '- Low-context ear', '- Meant: no'), say: 'Leo asks for the ' + HL_ASK + 'th. Aiko says it “may be a little difficult”. Leo hears <b>possible</b>; Aiko meant <b>no</b>.', run: function (a) {
        hlBars(a, 2); hlMood(a, 'hap', null);
        a.text('cc1-c-ba', '“The ' + HL_ASK + 'th… that may be a little difficult.”');
        a.text('cc1-c-tl', 'Leo thinks: “Difficult but possible. Great!”');
        a.text('cc1-c-ta', 'Aiko meant: “We can’t make the ' + HL_ASK + 'th.”');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-ba cc1-c-tl cc1-c-ta');
      }, wait: 4400 },
      { line: hlAt('- Meant: no'), say: 'Nobody lied and nobody was careless. Two styles met, and the <b>real message got lost</b> in between.', run: function (a) {
        hlBars(a, 2); hlMood(a, 'sad', 'sad');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-miss');
      }, wait: 3600 },
      { line: hlAt('# If you are low-context', '- Listen for soft signals', '- Ask open questions'), say: 'Leo’s skill: notice <b>soft signals</b>, then ask an open question, in private, without pushing for a yes.', run: function (a) {
        hlMood(a, null, null);
        a.text('cc1-c-bl', '“What would make the ' + HL_ASK + 'th hard? What date feels safe?”');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-sig cc1-c-bl');
      }, wait: 4200 },
      { line: hlAt('# If you are high-context', '- In mixed teams'), say: 'Aiko’s skill: in a mixed team, say the key point <b>more plainly</b>: what is not possible, and what is.', run: function (a) {
        hlMood(a, null, null);
        a.text('cc1-c-bl', '“What would make the ' + HL_ASK + 'th hard? What date feels safe?”');
        a.text('cc1-c-ba', '“We can’t make the ' + HL_ASK + 'th. The test data comes late. The ' + HL_REAL + 'nd is safe.”');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-bl cc1-c-ba');
      }, wait: 4000 },
      { line: hlAt('# Team habit', '- Mixed team?', '- Recap decisions'), say: 'Team habit: in mixed teams, <b>default to low-context</b> and send a short <b>written recap</b> after each decision.', run: function (a) {
        hlMood(a, 'hap', 'hap');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-recap');
        a.send('cc1-c-leo', 'cc1-c-aiko', '✉ recap');
      }, wait: 4000 },
      { say: 'Say it <b>plainly</b> for the team — and keep listening for what is <b>not</b> said.', run: function (a) {
        hlMood(a, 'hap', 'hap');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-recap cc1-c-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Direct vs Indirect Feedback ======================= */
  var fbCode = [
    '# Direct vs Indirect Feedback',
    'Erin Meyer’s “evaluating” scale:',
    'how plainly we say what is wrong',
    '',
    '# Direct style',
    '- Plain words: “Section 2 is wrong.”',
    '- Often seen as honest and efficient',
    '',
    '# Indirect style',
    '- Softened, wrapped in positives',
    '- Often seen as kind, keeps harmony',
    '',
    '# Upgraders and downgraders',
    '- Up: totally, absolutely, strongly',
    '- Down: perhaps, a little, kind of',
    '',
    '# When styles meet',
    '- Soft message, direct listener: “optional”',
    '- Blunt message, indirect listener: “angry!”',
    '',
    '# Adapt',
    '- Ask how they like feedback',
    '- Negative feedback in private, 1:1',
    '- Fact, impact, request; then check',
    '- “What will you change first?”'
  ];
  var fbAt = finder(fbCode, 'feedback-styles');
  /* a simple model: strength 0–10. The problem itself is a 6 ("must fix by Friday").
     Downgraders lower what is said; an indirect listener adds strength back when decoding. */
  var FB_MEANT = 6;
  var FB_DOWN = [['Nice work overall!', -1], ['Perhaps', -1], ['a little', -2]];
  var FB_SAID = { lena: FB_MEANT, hiro: FB_MEANT + FB_DOWN.reduce(function (s, d) { return s + d[1]; }, 0) };
  var FB_DECODE = { sam: 0, yuna: 4 };
  var fbHeard = function (giver, listener) { return Math.min(10, FB_SAID[giver] + FB_DECODE[listener]); };
  if (FB_SAID.hiro !== 2 || fbHeard('hiro', 'sam') !== 2 || fbHeard('lena', 'yuna') !== 10 ||
    fbHeard('lena', 'sam') !== FB_MEANT || fbHeard('hiro', 'yuna') !== FB_MEANT) throw new Error('feedback-styles: data');
  var FB_GIVERS = ['lena', 'hiro'], FB_LISTENERS = ['sam', 'yuna'];

  var FB_ALL = ['cc1-f-prob', 'cc1-f-lena', 'cc1-f-hiro', 'cc1-f-sam', 'cc1-f-yuna', 'cc1-f-bg', 'cc1-f-th',
    'cc1-f-meter', 'cc1-f-words', 'cc1-f-mx', 'cc1-f-tips', 'cc1-f-chip', 'cc1-f-moral'];
  var fbBar = function (a, k, v, t) {
    a.css('cc1-f-m' + k, 'width', (v === null ? 0 : v * 10) + '%');
    a.text('cc1-f-v' + k, v === null ? '–' : String(v));
    tone(a, 'cc1-f-m' + k, t);
  };
  /* meter: said / heard (null = not shown yet) */
  var fbMeter = function (a, said, heard) {
    fbBar(a, 0, FB_MEANT, 'amber');
    fbBar(a, 1, said, said === null ? null : said === FB_MEANT ? 'green' : 'blue');
    fbBar(a, 2, heard, heard === null ? null : heard === FB_MEANT ? 'green' : 'red');
    if (said === null) a.hide('cc1-f-r1'); else a.show('cc1-f-r1');
    if (heard === null) a.hide('cc1-f-r2'); else a.show('cc1-f-r2');
  };
  var FB_HIRO_MSG = '“<u>Nice work overall!</u> <u>Perhaps</u> section 2 could be checked <u>a little</u> more?”';
  var FB_LENA_MSG = '“Section 2 is wrong. Please fix the numbers by Friday.”';

  S.push({
    level: 'core', id: 'feedback-styles', title: 'Direct vs Indirect Feedback', pillar: 'Feedback', file: 'feedback.md',
    tag: 'The same problem can sound <b>harsh</b> or <b>optional</b>: how feedback styles differ, and how to adapt.',
    code: fbCode.join('\n'),
    html:
      I('cc1-f-prob', 20, 44, 'Sam’s report: section 2 numbers are wrong · fix by Friday', { w: 440, cls: 'cc1-strip hidden' }) +
      bub('cc1-f-bg', 60, 96, 400, 'bl', 'gray') +
      fig('cc1-f-lena', 70, 172, 'Lena', 'manager · direct', 'blue cc1-mgr') +
      fig('cc1-f-hiro', 70, 172, 'Hiro', 'manager · indirect', 'purple cc1-mgr') +
      fig('cc1-f-sam', 70, 290, 'Sam', 'used to direct talk', 'green') +
      fig('cc1-f-yuna', 70, 290, 'Yuna', 'used to indirect talk', 'amber') +
      bub('cc1-f-th', 190, 300, 270, 'th', 'gray') +
      I('cc1-f-meter', 490, 60, '<div class="hd">strength of the message · 0–10 (illustrative)</div>' +
        ['meant', 'said', 'heard'].map(function (n, k) {
          return '<div class="cc1-mt" id="' + (k ? 'cc1-f-r' + k : 'cc1-f-r0') + '"><span>' + n + '</span><div class="cc1-track"><i class="cc1-fill" id="cc1-f-m' + k + '"></i></div><b id="cc1-f-v' + k + '">–</b></div>';
        }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('cc1-f-words', 490, 212, '<div class="hd">softeners in Hiro’s words</div>' + FB_DOWN.map(function (d) {
        return '<div class="cc1-wd"><span>“' + d[0] + '”</span><b>' + d[1] + '</b></div>';
      }).join('') + '<div class="cc1-wd cc1-wsum"><span>' + FB_MEANT + ' meant → said</span><b>' + FB_SAID.hiro + '</b></div>' +
        '<div class="cc1-cap">up: totally · absolutely · strongly</div>', { w: 290, cls: 'card purple hidden' }) +
      I('cc1-f-mx', 490, 212, '<div class="hd">who hears what · meant ' + FB_MEANT + '</div>' +
        '<div class="cc1-mx"><span></span><span>to Sam</span><span>to Yuna</span>' + FB_GIVERS.map(function (g, i) {
          return '<span>' + ['Lena', 'Hiro'][i] + '</span>' + FB_LISTENERS.map(function (l) {
            var h = fbHeard(g, l);
            return '<b class="' + (h === FB_MEANT ? 'green' : 'red') + '">' + h + '</b>';
          }).join('');
        }).join('') + '</div>', { w: 290, cls: 'card gray hidden' }) +
      I('cc1-f-chip', 190, 196, '', { w: 300, cls: 'cc1-chips hidden' }) +
      I('cc1-f-tips', 20, 96, '<div class="hd">adapt your feedback</div>' +
        '<div class="cc1-li"><b>①</b> ask early: “How do you like to get feedback?”</div>' +
        '<div class="cc1-li"><b>②</b> negative feedback in <b>private</b>, one to one</div>' +
        '<div class="cc1-li"><b>③</b> <b>fact</b> → <b>impact</b> → <b>request</b>, with a date</div>' +
        '<div class="cc1-li"><b>④</b> check: “What will you change first?”</div>' +
        '<div class="cc1-li"><b>⑤</b> when you listen, adjust for the speaker’s style</div>', { w: 440, cls: 'card green hidden' }) +
      moral('cc1-f-moral', 'Know your own volume — and check what the other person heard'),
    steps: [
      { line: fbAt('# Direct vs Indirect', 'Erin Meyer’s “evaluating”', 'how plainly'), say: 'Sam’s report has wrong numbers in section 2. It must be fixed by Friday: on our 0–10 scale, the problem is a <b>' + FB_MEANT + '</b>.', run: function (a) {
        fbMeter(a, null, null);
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-sam');
        mood(a, 'cc1-f-sam', null);
      }, wait: 3600 },
      { line: fbAt('# Direct style', '- Plain words', '- Often seen as honest'), say: 'Lena has a <b>direct</b> style: plain words, no softeners. What she says is as strong as what she means.', run: function (a) {
        fbMeter(a, FB_SAID.lena, null);
        a.text('cc1-f-bg', FB_LENA_MSG); tone(a, 'cc1-f-bg', 'blue');
        a.text('cc1-f-chip', '<span class="chip blue">honest</span><span class="chip blue">efficient</span>');
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-lena cc1-f-bg cc1-f-chip');
      }, wait: 3800 },
      { line: fbAt('# Indirect style', '- Softened', '- Often seen as kind'), say: 'Hiro has an <b>indirect</b> style: the same point, softened and wrapped in praise. It protects harmony and face.', run: function (a) {
        fbMeter(a, FB_SAID.hiro, null);
        a.text('cc1-f-bg', FB_HIRO_MSG); tone(a, 'cc1-f-bg', 'purple');
        a.text('cc1-f-chip', '<span class="chip purple">kind</span><span class="chip purple">keeps harmony</span>');
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-hiro cc1-f-bg cc1-f-chip');
      }, wait: 3800 },
      { line: fbAt('# Upgraders and', '- Up: totally', '- Down: perhaps'), say: 'Meyer calls these words <b>downgraders</b> (perhaps, a little) and <b>upgraders</b> (totally, absolutely). Hiro’s three softeners take a ' + FB_MEANT + ' down to a <b>' + FB_SAID.hiro + '</b>.', run: function (a) {
        fbMeter(a, FB_SAID.hiro, null);
        a.text('cc1-f-bg', FB_HIRO_MSG); tone(a, 'cc1-f-bg', 'purple');
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-hiro cc1-f-bg cc1-f-words');
      }, wait: 4200 },
      { line: fbAt('# When styles meet', '- Soft message'), say: 'Sam is used to direct talk, so he takes the words at face value: <b>' + fbHeard('hiro', 'sam') + '</b> out of 10. “Optional — maybe next week.”', run: function (a) {
        fbMeter(a, FB_SAID.hiro, fbHeard('hiro', 'sam'));
        a.text('cc1-f-bg', FB_HIRO_MSG); tone(a, 'cc1-f-bg', 'purple');
        a.text('cc1-f-th', 'Sam thinks: “Small thing. I’ll look next week.”'); tone(a, 'cc1-f-th', 'green');
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-hiro cc1-f-bg cc1-f-sam cc1-f-th');
        mood(a, 'cc1-f-sam', 'hap');
        a.send('cc1-f-hiro', 'cc1-f-sam', 'feedback');
      }, wait: 4200 },
      { line: fbAt('- Blunt message'), say: 'Yuna is used to softened messages, so she adds strength back. Lena’s plain words land at <b>' + fbHeard('lena', 'yuna') + '</b>: “She is furious with me.”', run: function (a) {
        fbMeter(a, FB_SAID.lena, fbHeard('lena', 'yuna'));
        a.text('cc1-f-bg', FB_LENA_MSG); tone(a, 'cc1-f-bg', 'blue');
        a.text('cc1-f-th', 'Yuna thinks: “She is furious. Am I failing?”'); tone(a, 'cc1-f-th', 'amber');
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-lena cc1-f-bg cc1-f-yuna cc1-f-th');
        mood(a, 'cc1-f-yuna', 'sad');
        a.send('cc1-f-lena', 'cc1-f-yuna', 'feedback');
      }, wait: 4200 },
      { line: fbAt('- Soft message', '- Blunt message'), say: 'Put together: the message lands as meant only when the styles <b>match</b>. Mismatches go both ways.', run: function (a) {
        fbMeter(a, null, null);
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-mx cc1-f-lena cc1-f-yuna');
        mood(a, 'cc1-f-yuna', null);
        a.flash('cc1-f-mx');
      }, wait: 4000 },
      { line: fbAt('# Adapt', '- Ask how they like', '- Negative feedback in private', '- Fact, impact', '- “What will you change'), say: 'To adapt: ask how people like feedback, keep criticism <b>private</b>, give fact, impact and request — then <b>check</b> what they heard.', run: function (a) {
        fbMeter(a, null, null);
        paint(a, FB_ALL, 'cc1-f-meter cc1-f-mx cc1-f-tips');
      }, wait: 4400 },
      { say: 'Know your own <b>volume</b> — and check what the other person actually <b>heard</b>.', run: function (a) {
        fbMeter(a, null, null);
        paint(a, FB_ALL, 'cc1-f-meter cc1-f-mx cc1-f-tips cc1-f-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'culture-dimensions': {
      facts: [
        ['Hofstede', 'Geert Hofstede’s research (from the 1970s, first with IBM staff in many countries) led to six dimensions of national culture'],
        ['Six dimensions', 'power distance, individualism, uncertainty avoidance, motivation (achievement vs quality of life), long-term orientation, indulgence'],
        ['The Culture Map', 'Erin Meyer (2014): 8 work-focused scales — communicating, evaluating, persuading, leading, deciding, trusting, disagreeing, scheduling'],
        ['Cultural relativity', 'Meyer stresses that what matters is where cultures sit relative to each other, not the absolute position'],
        ['Group averages', 'country scores describe averages; the spread inside one country is often larger than the gap between countries']
      ],
      pitfalls: [
        'Turning a group average into a label for one person (“She is from X, so she must…”).',
        'Assuming company, generation, profession or personality matter less than nationality: they often matter as much.',
        'Using the models to judge one style as better: each style works well inside its own context.',
        'Forgetting your own position: you look “direct” or “indirect” to others too.'
      ],
      uses: [
        'Preparing to work with a new team, client or partner in another country.',
        'Explaining a recurring misunderstanding without blaming people.',
        'A team workshop: each person marks where they sit on Meyer’s 8 scales.',
        'Onboarding people who join a multicultural team.'
      ],
      interview: [
        { q: 'How would you use a model like Hofstede’s or Meyer’s with a new overseas team?', a: 'As a first guess, not a rule. I would map my own style, note where the gaps might be, then ask the team directly how they like to communicate, give feedback and decide, and adjust from what I see.' },
        { q: 'What is wrong with saying “people from country X are indirect”?', a: 'It turns an average into a stereotype. Individuals vary a lot within any group, and “indirect” is relative: the same person can seem direct to one colleague and indirect to another.' }
      ]
    },
    'high-low-context': {
      facts: [
        ['Edward T. Hall', 'American anthropologist; introduced high- and low-context communication in “Beyond Culture” (1976)'],
        ['Low-context', 'good communication is precise, simple and clear; messages are taken at face value and repeated in writing'],
        ['High-context', 'good communication is layered and nuanced; much is read from tone, relationship, timing and what is left unsaid'],
        ['Kuuki wo yomu', '空気を読む, “reading the air”: the Japanese phrase for sensing what others feel or mean without being told'],
        ['Mixed teams', 'Erin Meyer suggests multicultural teams use low-context habits by default, since shared context is thin']
      ],
      pitfalls: [
        'Treating “maybe”, “we will consider it” or silence as a yes.',
        'Hearing plain, repeated points as rude or as a sign the speaker thinks you are slow.',
        'Writing a recap that only one side reads; ask people to reply and correct it.',
        'Asking a junior colleague “Can you do it?” in front of the group, where saying no is hard.'
      ],
      uses: [
        'Deadline and scope talks across offices.',
        'Meeting minutes and chat summaries for remote teams.',
        'Reading client emails where a polite phrase may hide a concern.',
        'Onboarding: explain your team’s “say it plainly” norm early.'
      ],
      interview: [
        { q: 'A teammate says a deadline “may be a little difficult”. What do you do?', a: 'I treat it as a possible no. I follow up one to one with an open question — what makes it hard, what date feels safe — and then confirm the new plan in writing.' },
        { q: 'What does “default to low-context” mean for a global team?', a: 'Say the key point plainly, explain the why, agree owners and dates out loud, and send a short written recap, because the team cannot rely on shared background to fill gaps.' }
      ]
    },
    'feedback-styles': {
      facts: [
        ['Evaluating scale', 'Erin Meyer’s scale for how directly negative feedback is given, from direct to indirect'],
        ['Upgraders', 'words that strengthen a message: absolutely, totally, strongly, completely'],
        ['Downgraders', 'words that soften it: perhaps, a little, kind of, slightly, maybe; also wrapping criticism in praise'],
        ['Two scales', 'a culture can be low-context yet indirect with criticism, or high-context yet blunt with criticism'],
        ['Private by default', 'in most cultures, negative feedback in front of others causes loss of face; give it one to one']
      ],
      pitfalls: [
        'Assuming your own volume is “normal” and the other person is too harsh or too vague.',
        'Overcorrecting: a direct person who copies indirect style badly may sound sarcastic.',
        'The feedback sandwich with an indirect listener: the praise may hide the real message entirely.',
        'Never checking what the listener understood or plans to change.'
      ],
      uses: [
        'Code and design reviews across offices.',
        'Performance conversations with a multicultural team.',
        'Reading feedback from a client or a manager with a different style.',
        'Writing review comments that are clear but respectful.'
      ],
      interview: [
        { q: 'You need to give critical feedback to a colleague used to a very indirect style. How?', a: 'In private, start with the relationship and intent, use a few softeners, but keep the request clear: the fact, the impact, what I need and by when. Then ask what they will change first, so I know the message landed.' },
        { q: 'A teammate says your feedback felt harsh. What do you do?', a: 'Thank them, ask which words felt harsh, and explain the intent. I would agree how they prefer feedback, adjust my wording, and keep the core request clear.' }
      ]
    }
  });
})();
