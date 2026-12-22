/* Cross-Cultural Collaboration track — Real world lessons (level 'pro'):
 * Japan–India collaboration, leading a multicultural team, a team collaboration playbook.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * Patterns described here are common tendencies, never rules about any one person.
 * CSS: realworld.css (every class and id prefixed cc4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  /* minutes after midnight -> "13:30" */
  var hm = function (m) { m = ((m % 1440) + 1440) % 1440; return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, who) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('cross-cultural realworld ' + who + ': note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for leads ---- */
  var FIG = '<svg class="cc4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cc4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cc4-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cc4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cc4-eye" cx="27" cy="18.5" r="1.8"/><circle class="cc4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cc4-mo cc4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cc4-mo cc4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cc4-mo cc4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'cc4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'cc4-hap cc4-sad'); if (m) a.add(id, 'cc4-' + m); };
  /* speech bubble; tail: l / r (pointing left / right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cc4-bub cc4-t' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="cc4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Japan–India collaboration ======================= */
  /* working hours, minutes after local midnight; JST = IST + 3:30 */
  var JI_TOKYO = [9 * 60, 18 * 60], JI_PUNE = [9 * 60 + 30, 18 * 60 + 30], JI_OFF = 3 * 60 + 30;
  var JI_PUNEJ = [JI_PUNE[0] + JI_OFF, JI_PUNE[1] + JI_OFF];
  var JI_WIN = [Math.max(JI_TOKYO[0], JI_PUNEJ[0]), Math.min(JI_TOKYO[1], JI_PUNEJ[1])];
  var JI_WINH = (JI_WIN[1] - JI_WIN[0]) / 60;
  if (hm(JI_WIN[0]) !== '13:00' || hm(JI_WIN[1]) !== '18:00' || JI_WINH !== 5) throw new Error('japan-india-teams: hours data');
  var jiCode = [
    '# Japan–India collaboration',
    '(common patterns — people and companies vary)',
    '',
    '# Working hours · IST = JST − 3:30',
    'Tokyo ' + hm(JI_TOKYO[0]) + '–' + hm(JI_TOKYO[1]) + ' JST · Pune ' + hm(JI_PUNE[0]) + '–' + hm(JI_PUNE[1]) + ' IST',
    'Shared window: ' + hm(JI_WIN[0]) + '–' + hm(JI_WIN[1]) + ' JST (' + JI_WINH + ' h)',
    '- Meet in the window; hand off at its end',
    '',
    '# Reporting',
    'Japan side often expects early, frequent updates',
    '- Bad news early, with facts and options',
    '- 日報 nippō: a short daily report',
    '',
    '# “Yes” and silence',
    '“Yes” may mean “I heard you”, not “done”',
    '- Confirm what, who, by when — in writing',
    '',
    '# Quality',
    '- Agree a Definition of Done + checklist',
    '- Self-review before you send',
    '',
    '# Specs and questions',
    '- Unwritten assumptions → Q&A sheet',
    '- Ask early; answer within 1 working day',
    '',
    '# Tips for the India side',
    '- Report early; exact numbers; be on time',
    '- “I will check by 15:00 JST”, not just “yes”',
    '',
    '# Tips for the Japan side',
    '- Write the unwritten: context, why, examples',
    '- Clear feedback, and say what is good',
    '- Build the relationship: video on, visits',
    '',
    '# Bridge SE · ブリッジSE',
    '- Bridges language, context and both styles'
  ];
  var jiAt = finder(jiCode, 'japan-india-teams');
  /* hours chart: axis 8:00–23:00 JST */
  var JI_AX = [8 * 60, 23 * 60];
  var jiPct = function (m) { return (100 * (m - JI_AX[0]) / (JI_AX[1] - JI_AX[0])).toFixed(2) + '%'; };
  var jiBar = function (lab, sub, r, t) {
    return '<div class="cc4-hrow"><span class="cc4-hl">' + lab + (sub ? '<small>' + sub + '</small>' : '') + '</span><span class="cc4-htr">' +
      '<i class="' + t + '" style="left:' + jiPct(r[0]) + ';width:calc(' + jiPct(r[1]) + ' - ' + jiPct(r[0]) + ')">' + hm(r[0]) + '–' + hm(r[1]) + '</i></span></div>';
  };
  var jiHours = function () {
    return '<div class="hd">Working hours · all shown in JST</div>' +
      jiBar('Tokyo', 'JST', JI_TOKYO, 'purple') +
      jiBar('Pune', hm(JI_PUNE[0]) + '–' + hm(JI_PUNE[1]) + ' IST', JI_PUNEJ, 'blue') +
      jiBar('Shared', JI_WINH + ' hours', JI_WIN, 'green') +
      '<div class="cc4-hrow"><span class="cc4-hl"></span><span class="cc4-htr cc4-ax">' + [9, 12, 15, 18, 21].map(function (h) {
        return '<em style="left:' + jiPct(h * 60) + '">' + h + '</em>';
      }).join('') + '</span></div>' +
      li('Stand-ups and decisions go <b>inside</b> the window; Pune hands work over to Tokyo at its end.');
  };
  /* same issue found on day 2 — two habits. 0 none, 1 update, 2 issue found (kept quiet), 3 surprise, 4 issue + options */
  var JI_TL = [
    { n: 'fix quietly, report at the end', d: [0, 2, 0, 0, 3] },
    { n: 'report early, with options', d: [1, 4, 1, 1, 1] }
  ];
  var JI_DOT = { 0: ['gray', '—'], 1: ['green', 'update'], 2: ['amber', 'issue found'], 3: ['red', 'surprise: late'], 4: ['amber', 'issue + 2 options'] };
  var jiUpd = JI_TL.map(function (r) { return r.d.filter(function (v) { return v === 1 || v === 4; }).length; });
  if (jiUpd[0] !== 0 || jiUpd[1] !== 5) throw new Error('japan-india-teams: timeline data');
  var jiTimeline = function () {
    return '<div class="hd">Same issue on day 2 · two habits</div>' + JI_TL.map(function (r, i) {
      return '<div class="cc4-tln">' + r.n + ' <b>· ' + jiUpd[i] + ' updates</b></div><div class="cc4-days">' + r.d.map(function (v, k) {
        return '<span class="cc4-wk ' + JI_DOT[v][0] + '"><i></i><em>D' + (k + 1) + '</em><small>' + JI_DOT[v][1] + '</small></span>';
      }).join('') + '</div>';
    }).join('');
  };
  /* daily report: the date must really be a Thursday; progress is computed */
  var JI_DATE = new Date(2027, 0, 14), JI_DONE = 3, JI_TOTAL = 4;
  if (JI_DATE.getDay() !== 4) throw new Error('japan-india-teams: date data');
  var JI_PCT = Math.round(100 * JI_DONE / JI_TOTAL);
  if (JI_PCT !== 75) throw new Error('japan-india-teams: progress data');
  var JI_DSTR = (JI_DATE.getMonth() + 1) + '/' + JI_DATE.getDate() + ' (Thu)';
  var jiNippo = function () {
    return '<div class="hd">日報 nippō · daily report · ' + JI_DSTR + '</div>' +
      '<div class="field"><i>done</i><b>login API: ' + JI_DONE + ' / ' + JI_TOTAL + ' endpoints (' + JI_PCT + '%)</b></div>' +
      '<div class="field"><i>next</i><b>endpoint ' + JI_TOTAL + ' + unit tests</b></div>' +
      '<div class="field"><i>issue</i><b>password rule unclear → Q-07</b></div>' +
      '<div class="field"><i>status</i><b class="cc4-amb">on track if Q-07 is answered by Fri</b></div>' +
      li('Five lines, every day, even when all is fine — no surprises.');
  };
  var JI_DOD = ['Matches the spec and the Q&A answers', 'Self-review with the team checklist', 'Unit tests pass', 'Screens checked: labels, typos, layout', 'Fix log updated for the client'];
  var jiDod = function (a, n) { range(JI_DOD.length).forEach(function (k) { if (k < n) a.add('cc4-a-d' + k, 'cc4-ok'); else a.rm('cc4-a-d' + k, 'cc4-ok'); }); };
  var JI_QA = [
    ['Q-07', 'Password rule: minimum length?', '1/13', '8+ chars, 1 number', 'closed', 'green'],
    ['Q-08', 'Error text: Japanese, English or both?', '1/14', '—', 'open · due 1/15', 'amber']
  ];
  var jiQa = function () {
    return '<div class="hd">Q&amp;A sheet · QA表</div><div class="cc4-qa"><span>no</span><span>question</span><span>asked</span><span>answer</span>' +
      JI_QA.map(function (q) {
        return '<b>' + q[0] + '</b><em>' + q[1] + '</em><span>' + q[2] + '</span><em class="' + q[5] + '">' + q[3] + '<small>' + q[4] + '</small></em>';
      }).join('') + '</div>' +
      li('One shared list: nothing gets lost in chat, and both sides see what is still open.');
  };
  var JI_ALL = ['cc4-a-rt', 'cc4-a-rp', 'cc4-a-sato', 'cc4-a-mori', 'cc4-a-priya', 'cc4-a-arjun', 'cc4-a-card', 'cc4-a-bs', 'cc4-a-ba', 'cc4-a-yes', 'cc4-a-ken', 'cc4-a-kc', 'cc4-a-moral'];
  var JI_BASE = 'cc4-a-rt cc4-a-rp cc4-a-sato cc4-a-mori cc4-a-priya cc4-a-arjun';
  var JI_FIGS = 'cc4-a-sato cc4-a-mori cc4-a-priya cc4-a-arjun';
  /* reset shared state; hot: 't' Tokyo, 'p' Pune, '' none */
  var jiReset = function (a, hot) {
    a.rm('cc4-a-rt cc4-a-rp', 'cc4-hot');
    if (hot === 't') a.add('cc4-a-rt', 'cc4-hot');
    if (hot === 'p') a.add('cc4-a-rp', 'cc4-hot');
    mood(a, JI_FIGS, null);
    a.rm('cc4-a-w0 cc4-a-w1', 'drawn');
  };
  var jiCard = function (a, t, html) { a.text('cc4-a-card', html); tone(a, 'cc4-a-card', t); };
  S.push({
    level: 'pro', id: 'japan-india-teams', title: 'Japan–India Collaboration', pillar: 'Teams', file: 'japan-india.md',
    tag: 'Two strong work cultures: agree <b>hours, reporting, quality and questions</b> — and adapt from both sides.',
    code: jiCode.join('\n'),
    html: svg(wire('cc4-a-w0', 'M 330 176 L 200 176', {}) + wire('cc4-a-w1', 'M 470 176 L 600 176', {})) +
      I('cc4-a-rt', 16, 52, '<span class="region-l">Tokyo · Sakura Systems</span>', { w: 176, h: 286, cls: 'region cc4-reg purple hidden' }) +
      I('cc4-a-rp', 608, 52, '<span class="region-l">Pune · Lotus Tech</span>', { w: 176, h: 286, cls: 'region cc4-reg blue hidden' }) +
      fig('cc4-a-sato', 72, 86, 'Sato', 'kachō · client PM', 'purple cc4-mgr') +
      fig('cc4-a-mori', 72, 212, 'Mori', 'QA lead', 'purple') +
      fig('cc4-a-priya', 664, 86, 'Priya', 'team lead', 'blue cc4-mgr') +
      fig('cc4-a-arjun', 664, 212, 'Arjun', 'developer', 'blue') +
      I('cc4-a-card', 208, 52, '', { w: 384, cls: 'card gray cc4-card hidden' }) +
      bub('cc4-a-bs', 210, 76, 300, 'l', 'purple') +
      bub('cc4-a-ba', 290, 186, 300, 'r', 'blue') +
      I('cc4-a-yes', 208, 276, '', { w: 384, cls: 'card amber cc4-card hidden' }) +
      fig('cc4-a-ken', 368, 120, 'Kenji', 'bridge SE', 'green cc4-mgr') +
      I('cc4-a-kc', 222, 236, '<div class="hd">Bridge SE · ブリッジSE</div>' +
        li('Japanese + English; knows both ways of working') +
        li('Turns unwritten context into written specs') +
        li('Not the only channel: the teams still talk directly'), { w: 356, cls: 'card green hidden' }) +
      moral('cc4-a-moral', 'Both sides adapt: write the unwritten, report early, confirm in writing'),
    steps: [
      { line: jiAt('# Japan–India', '(common patterns'), say: 'Sakura Systems in Tokyo hires Lotus Tech in Pune to build a login module. Two strong work cultures — and the patterns we see are <b>common, not universal</b>.', run: function (a) {
        jiReset(a, '');
        jiCard(a, 'gray', '<div class="hd">Project · booking app, login module</div>' +
          li('<b>Sakura Systems</b> (Tokyo): client and product owner') +
          li('<b>Lotus Tech</b> (Pune): designs and builds the module') +
          li('Both sides are skilled; most friction comes from <b>different defaults</b>') +
          li('Treat every pattern as a question to ask, not a label'));
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
      }, wait: 4200 },
      { line: jiAt('# Working hours', 'Tokyo ', 'Shared window', '- Meet in the window'), say: 'India is <b>3½ hours behind</b> Japan. Tokyo 9–18 and Pune 9:30–18:30 IST share a <b>' + JI_WINH + '-hour window</b>: ' + hm(JI_WIN[0]) + '–' + hm(JI_WIN[1]) + ' JST.', run: function (a) {
        jiReset(a, '');
        jiCard(a, 'green', jiHours());
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
      }, wait: 4400 },
      { line: jiAt('# Reporting', 'Japan side often', '- Bad news early'), say: 'Many Japanese managers expect <b>bad news early</b>. Fixing a problem quietly and reporting at the deadline feels like a surprise; reporting on day 2 with options builds trust.', run: function (a) {
        jiReset(a, 'p');
        jiCard(a, 'amber', jiTimeline());
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
        a.send('cc4-a-priya', 'cc4-a-sato', 'issue + 2 options');
      }, wait: 4600 },
      { line: jiAt('- 日報'), say: 'A short <b>daily report</b> (日報 nippō): done, next, issues, status. Exact numbers, every day — even when all is fine.', run: function (a) {
        jiReset(a, 'p');
        jiCard(a, 'blue', jiNippo());
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
        a.send('cc4-a-priya', 'cc4-a-sato', '日報');
      }, wait: 4200 },
      { line: jiAt('# “Yes”', '“Yes” may mean', '- Confirm what'), say: 'A quick <b>“yes”</b> may mean “I heard you” or “I will try”. In Tokyo it was heard as a promise. Better: check, then confirm a time in writing.', run: function (a) {
        jiReset(a, '');
        a.text('cc4-a-bs', 'Can the login screen be ready by <b>Friday</b>?');
        a.text('cc4-a-ba', '“Yes, no problem!”<small>Sato hears: a firm commitment. Arjun means: I will try.</small>');
        a.text('cc4-a-yes', '<div class="hd">Say what you can commit to</div>' +
          li('✗ “Yes, no problem.” — then Friday slips', 'cc4-no') +
          li('✓ “Let me check the effort. I will confirm by <b>15:00 JST today</b>.”', 'cc4-yes'));
        mood(a, 'cc4-a-sato', 'hap');
        paint(a, JI_ALL, JI_BASE + ' cc4-a-bs cc4-a-ba cc4-a-yes');
      }, wait: 4800 },
      { line: jiAt('# Quality', '- Agree a Definition', '- Self-review'), say: 'For many Japanese clients, a typo or a layout slip reads as a lack of care. Agree a <b>Definition of Done</b> and self-review before sending.', run: function (a) {
        jiReset(a, 't');
        jiCard(a, 'green', '<div class="hd">Definition of Done · login screen</div>' + JI_DOD.map(function (d, k) {
          return '<div class="cc4-li cc4-chk" id="cc4-a-d' + k + '"><i></i>' + d + '</div>';
        }).join(''));
        jiDod(a, 0);
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
        range(JI_DOD.length).forEach(function (k) { a.later(300 + k * 380, function () { jiDod(a, k + 1); }); });
        a.later(300 + JI_DOD.length * 380, function () { mood(a, 'cc4-a-mori', 'hap'); });
      }, wait: 4600 },
      { line: jiAt('# Specs', '- Unwritten', '- Ask early'), say: 'Specs often leave things <b>unwritten</b> that “everyone knows” in Tokyo. Don’t guess — log the question in a shared <b>Q&amp;A sheet</b>, and answer within a working day.', run: function (a) {
        jiReset(a, '');
        jiCard(a, 'purple', jiQa());
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
        a.send('cc4-a-arjun', 'cc4-a-mori', 'Q-08');
      }, wait: 4600 },
      { line: jiAt('# Tips for the India', '- Report early;', '- “I will check'), say: 'Tips for the <b>India side</b>: report early with exact numbers, be on time, and commit to a checked answer instead of a quick “yes”.', run: function (a) {
        jiReset(a, 'p');
        jiCard(a, 'blue', '<div class="hd">Working with a Japanese client</div>' +
          li('Report <b>early</b>, bad news first, with options') +
          li('Exact numbers and dates; follow their formats') +
          li('Be on time; join calls a minute early') +
          li('“I will check and reply by 15:00 JST” beats “yes”') +
          li('Ask for missing context instead of assuming'));
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
      }, wait: 4400 },
      { line: jiAt('# Tips for the Japan', '- Write the unwritten', '- Clear feedback', '- Build the relationship'), say: 'Tips for the <b>Japan side</b>: write down the context and the “why”, give clear feedback (including what is good), and invest in the relationship.', run: function (a) {
        jiReset(a, 't');
        jiCard(a, 'purple', '<div class="hd">Working with an Indian team</div>' +
          li('Write the unwritten: context, <b>why</b>, examples') +
          li('Say clearly what must change — and what is good') +
          li('Answer questions fast: a 1-day wait is a lost day') +
          li('Video on, visits, small talk: trust is personal too') +
          li('Ask “what is hard?” — not only “any questions?”'));
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
      }, wait: 4400 },
      { line: jiAt('# Bridge SE', '- Bridges'), say: 'Many projects add a <b>bridge SE</b> who knows both languages and both styles — a bridge, not a wall between the teams.', run: function (a) {
        jiReset(a, '');
        a.draw('cc4-a-w0 cc4-a-w1');
        mood(a, JI_FIGS + ' cc4-a-ken', 'hap');
        paint(a, JI_ALL, JI_BASE + ' cc4-a-ken cc4-a-kc cc4-a-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Leading a multicultural team ======================= */
  var ML_TEAM = [
    ['A', 'Aiko', 'Osaka', 'purple'],
    ['R', 'Ravi', 'Chennai', 'amber'],
    ['L', 'Lena', 'Berlin', 'blue'],
    ['D', 'Diego', 'São Paulo', 'green'],
    ['S', 'Sam', 'Chicago', 'gray']
  ];
  /* team survey: each person rates their own style 1–10 on four of Erin Meyer's Culture Map scales (fictional data) */
  var ML_SC = [
    ['Communicating', 'low-context', 'high-context', [8, 6, 2, 6, 3], 'Communicating'],
    ['Evaluating · feedback', 'direct', 'indirect', [8, 6, 1, 5, 4], 'Feedback'],
    ['Deciding', 'consensual', 'top-down', [3, 7, 4, 6, 7], 'Deciding'],
    ['Scheduling', 'linear time', 'flexible time', [2, 6, 2, 7, 3], 'Scheduling']
  ];
  var ML_SPREAD = ML_SC.map(function (s) { return Math.max.apply(null, s[3]) - Math.min.apply(null, s[3]); });
  var ML_BIG = ML_SPREAD.indexOf(Math.max.apply(null, ML_SPREAD));
  if (ML_SPREAD.join() !== '6,7,4,5' || ML_BIG !== 1) throw new Error('multicultural-leadership: survey data');
  /* speaking minutes in a 30-minute meeting, before and after round-robin + pre-read */
  var ML_TALK = { before: [1, 3, 11, 6, 9], after: [5, 6, 7, 6, 6] };
  if (sum(ML_TALK.before) !== 30 || sum(ML_TALK.after) !== 30) throw new Error('multicultural-leadership: talk data');
  var mlCode = [
    '# Leading a multicultural team',
    'Map people, not passports',
    '',
    '# 1. Map the team (Erin Meyer’s scales)',
    '- Each person rates their own style, 1–10',
    '- The biggest gaps = where friction starts',
    '',
    '# 2. Feedback',
    '- Ask each person how they like feedback',
    '- Same message; adjust the wrapping',
    '',
    '# 3. Decisions',
    '- Say how we decide before we discuss',
    '',
    '# 4. Meetings',
    '- Pre-read 24 h before; round-robin turns',
    '- Written input counts as much as talk',
    '',
    '# 5. Time',
    '- Mark every deadline hard or soft',
    '',
    '# 6. Trust both ways',
    '- Task trust: deliver what you promise',
    '- Relationship trust: 1:1s, social time',
    '',
    '# 7. Fairness',
    '- Rotate meeting times and visible work',
    '- Turn the differences into team norms'
  ];
  var mlAt = finder(mlCode, 'multicultural-leadership');
  var mlPos = function (v) { return (100 * (v - 1) / 9).toFixed(2) + '%'; };
  var mlChart = function () {
    return '<div class="hd">Team map · self-ratings 1–10</div>' + ML_SC.map(function (s, r) {
      var lo = Math.min.apply(null, s[3]), hi = Math.max.apply(null, s[3]), seen = {};
      return '<div class="cc4-sc" id="cc4-b-r' + r + '"><div class="cc4-scn"><b>' + s[0] + '</b><span>' + s[1] + ' ← → ' + s[2] + '</span><em>gap ' + ML_SPREAD[r] + '</em></div>' +
        '<div class="cc4-sct"><i class="cc4-spr" style="left:' + mlPos(lo) + ';width:calc(' + mlPos(hi) + ' - ' + mlPos(lo) + ')"></i>' +
        s[3].map(function (v, p) {
          var n = seen[v] || 0; seen[v] = n + 1;
          return '<b class="cc4-dot ' + ML_TEAM[p][3] + '" style="left:calc(' + mlPos(v) + ' + ' + (n * 13) + 'px)">' + ML_TEAM[p][0] + '</b>';
        }).join('') + '</div></div>';
    }).join('');
  };
  var mlTalk = function () {
    var max = Math.max.apply(null, ML_TALK.before.concat(ML_TALK.after));
    var bar = function (v, t) { return '<i class="' + t + '" style="width:' + Math.round(100 * v / max) + '%"></i><em>' + v + '</em>'; };
    return '<div class="hd">Minutes speaking · 30-min meeting</div><div class="cc4-tk"><span></span><small>before</small><small>after</small>' +
      ML_TEAM.map(function (m, k) {
        return '<b>' + m[1] + '</b><span class="cc4-tkb">' + bar(ML_TALK.before[k], 'gray') + '</span><span class="cc4-tkb">' + bar(ML_TALK.after[k], m[3]) + '</span>';
      }).join('') + '</div>' +
      li('Pre-read + round-robin + a chat box for written input: every voice gets in.');
  };
  var ML_ALL = ['cc4-b-chart', 'cc4-b-side', 'cc4-b-moral'].concat(ids('cc4-b-p', ML_TEAM.length));
  var ML_FIGS = ids('cc4-b-p', ML_TEAM.length).join(' ');
  /* stage of the chart: 0 no dots, 1 dots, 2 dots + gaps; hi = highlighted scale row (-1 none); glow = person indexes */
  var mlSet = function (a, st, hi, glow) {
    a.rm('cc4-b-chart', 'cc4-st1 cc4-st2'); if (st) a.add('cc4-b-chart', 'cc4-st' + st);
    range(ML_SC.length).forEach(function (r) { a.rm('cc4-b-r' + r, 'cc4-on cc4-big'); if (r === hi) a.add('cc4-b-r' + r, 'cc4-on'); if (st === 2 && r === ML_BIG) a.add('cc4-b-r' + r, 'cc4-big'); });
    a.rm(ML_FIGS, 'cc4-glow'); mood(a, ML_FIGS, null);
    (glow || []).forEach(function (p) { a.add('cc4-b-p' + p, 'cc4-glow'); });
  };
  var mlSide = function (a, t, html) { a.text('cc4-b-side', html); tone(a, 'cc4-b-side', t); };
  var ML_ON = 'cc4-b-chart cc4-b-side ' + ML_FIGS;
  S.push({
    level: 'pro', id: 'multicultural-leadership', title: 'Leading a Multicultural Team', pillar: 'Leadership', file: 'leading-team.md',
    tag: 'Map <b>each person’s</b> style, find the biggest gaps, then lead with clear, shared norms.',
    code: mlCode.join('\n'),
    html: I('cc4-b-chart', 20, 16, mlChart(), { w: 470, cls: 'card gray cc4-chart hidden' }) +
      ML_TEAM.map(function (m, k) { return fig('cc4-b-p' + k, 44 + k * 92, 276, m[1], m[2], m[3]); }).join('') +
      I('cc4-b-side', 512, 52, '', { w: 270, cls: 'card gray cc4-side hidden' }) +
      moral('cc4-b-moral', 'Adapt to each person — then make the rules of the team explicit'),
    steps: [
      { line: mlAt('# Leading a', 'Map people'), say: 'Five people, five cities, one product team. Nationality gives a hint at most — <b>map the people</b>, not their passports.', run: function (a) {
        mlSet(a, 0, -1, []);
        mlSide(a, 'gray', '<div class="hd">Your new team</div>' +
          li('Aiko · Ravi · Lena · Diego · Sam') + li('5 cities, 3 time zones, 1 product') +
          li('Everyone grew up with different “normal” ways to give feedback, decide and plan') +
          li('Your job: make those differences an asset, not friction'));
        paint(a, ML_ALL, 'cc4-b-side ' + ML_FIGS);
      }, wait: 4200 },
      { line: mlAt('# 1. Map', '- Each person rates'), say: 'Each person places <b>themselves</b> on Erin Meyer’s Culture Map scales — a quick team survey, 1 to 10.', run: function (a) {
        mlSet(a, 1, -1, []);
        mlSide(a, 'blue', '<div class="hd">Culture Map · Erin Meyer</div>' +
          li('8 scales; we use 4 that matter for this team') +
          li('Self-ratings start a conversation — they are not test scores') +
          li('Positions are <b>relative</b>: “direct” only means more direct than the others'));
        paint(a, ML_ALL, ML_ON);
      }, wait: 4400 },
      { line: mlAt('- The biggest gaps'), say: 'Look at the <b>spread</b> on each scale. The widest gap here is feedback (' + ML_SPREAD[ML_BIG] + ' points) — that is where hurt feelings are most likely.', run: function (a) {
        mlSet(a, 2, -1, []);
        mlSide(a, 'red', '<div class="hd">Gaps = friction risk</div>' + ML_SC.map(function (s, r) {
          return '<div class="field"><i>' + s[4] + '</i><b' + (r === ML_BIG ? ' class="cc4-red"' : '') + '>' + ML_SPREAD[r] + '</b></div>';
        }).join('') + li('Start with the biggest gap: <b>feedback</b>'));
        paint(a, ML_ALL, ML_ON);
      }, wait: 4400 },
      { line: mlAt('# 2. Feedback', '- Ask each person', '- Same message'), say: 'Lena (1) prefers blunt feedback; Aiko (8) prefers it softer and in private. Keep the <b>message</b> the same — adjust the <b>wrapping</b>.', run: function (a) {
        mlSet(a, 2, 1, [0, 2]);
        mlSide(a, 'blue', '<div class="hd">Same message, two wrappings</div>' +
          li('<b>Lena</b>: “The demo had two bugs. Fix them before Friday.”') +
          li('<b>Aiko</b>, 1:1: “The demo was clear. Two small bugs — could we fix them by Friday?”') +
          li('Both hear the same facts and deadline. Ask each person: “How do you like feedback?”'));
        paint(a, ML_ALL, ML_ON);
      }, wait: 4800 },
      { line: mlAt('# 3. Decisions', '- Say how we decide'), say: 'Ravi and Sam expect the lead to decide; Aiko expects everyone to agree first. Say <b>how</b> the decision will be made before the discussion starts.', run: function (a) {
        mlSet(a, 2, 2, [0, 1, 4]);
        mlSide(a, 'purple', '<div class="hd">Name the decision mode</div>' +
          li('<b>I decide</b> after hearing everyone — by Thursday') +
          li('<b>We agree</b> together — needs more time') +
          li('<b>You decide</b> — I delegate it to the owner') +
          li('Once decided, everyone commits, even those who disagreed'));
        paint(a, ML_ALL, ML_ON);
      }, wait: 4600 },
      { line: mlAt('# 4. Meetings', '- Pre-read', '- Written input'), say: 'In open discussion, Lena and Sam talked for 20 of 30 minutes. A pre-read, round-robin turns and written input <b>balance the voices</b>.', run: function (a) {
        mlSet(a, 2, -1, []);
        mlSide(a, 'green', mlTalk());
        paint(a, ML_ALL, ML_ON);
      }, wait: 4800 },
      { line: mlAt('# 5. Time', '- Mark every'), say: 'Diego and Ravi see a deadline as a target that can flex; Aiko and Lena see it as fixed. Mark each one <b>hard</b> or <b>soft</b>.', run: function (a) {
        mlSet(a, 2, 3, [1, 3]);
        mlSide(a, 'amber', '<div class="hd">Hard or soft?</div>' +
          li('<b>Hard</b>: client demo, Fri 17:00 CET — it cannot move') +
          li('<b>Soft</b>: internal draft, aim for Wed — tell me a day early if it moves') +
          li('Write the time zone on every deadline'));
        paint(a, ML_ALL, ML_ON);
      }, wait: 4400 },
      { line: mlAt('# 6. Trust', '- Task trust', '- Relationship trust'), say: 'Some people trust you because you <b>deliver</b>; others because they <b>know</b> you. Lead with both.', run: function (a) {
        mlSet(a, 2, -1, []);
        mlSide(a, 'purple', '<div class="hd">Two kinds of trust</div>' +
          li('<b>Task</b>: keep promises, share progress, be consistent') +
          li('<b>Relationship</b>: regular 1:1s, ask about life, not just work') +
          li('Remote? Five minutes of small talk at the start of a call is not wasted time'));
        paint(a, ML_ALL, ML_ON);
      }, wait: 4400 },
      { line: mlAt('# 7. Fairness', '- Rotate', '- Turn the differences'), say: 'Rotate inconvenient meeting times and visible work, then write the team’s <b>own norms</b> down — that is next lesson’s playbook.', run: function (a) {
        mlSet(a, 2, -1, []);
        mood(a, ML_FIGS, 'hap');
        mlSide(a, 'green', '<div class="hd">Fair and explicit</div>' +
          li('Rotate the early/late meeting slot') +
          li('Share the visible, career-building work') +
          li('Credit people in public, by name') +
          li('Write down: feedback, decisions, deadlines → team norms'));
        paint(a, ML_ALL, ML_ON + ' cc4-b-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. A team collaboration playbook ======================= */
  var PB_STAND = 13 * 60 + 30;   /* stand-up in JST */
  if (hm(PB_STAND - JI_OFF) !== '10:00') throw new Error('collaboration-playbook: stand-up data');
  if (PB_STAND < JI_WIN[0] || PB_STAND >= JI_WIN[1]) throw new Error('collaboration-playbook: stand-up outside window');
  /* response times, hours */
  var PB_RESP = [['Chat', 'urgent / blocking', 2, 'h in the window'], ['Email', 'decisions, formal requests', 1, 'working day'], ['Tickets', 'every task and bug', 1, 'working day'], ['Meeting', 'discuss, not decide alone', 0, '']];
  var PB_SEC = [
    ['Purpose & roles', 'Login module by June · one owner per part · bridge SE: Kenji'],
    ['Channels', 'Chat: urgent, reply ≤ ' + PB_RESP[0][2] + ' h · email: decisions · tasks in tickets'],
    ['Meetings & hours', 'Window ' + hm(JI_WIN[0]) + '–' + hm(JI_WIN[1]) + ' JST · stand-up ' + hm(PB_STAND) + ' JST = ' + hm(PB_STAND - JI_OFF) + ' IST'],
    ['Language', 'Simple English · no idioms · JP/EN glossary · write it down'],
    ['Decisions', 'Owner decides · blocked > 1 day → lead · > 3 days → managers'],
    ['Quality & feedback', 'Definition of Done · checklist · feedback 1:1, both ways'],
    ['Calendar', 'Holidays of both countries in one calendar · buffer before breaks'],
    ['Review', 'Health check every 4 weeks · update: v1 → v2']
  ];
  /* health check (scores ×10, 1–5 scale): week 0 and week 4 */
  var PB_HC = [['Clear expectations', 24, 38], ['Fast answers', 20, 36], ['I feel heard', 28, 36], ['Right first time', 24, 34]];
  var PB_AVG = [1, 2].map(function (c) { return sum(PB_HC.map(function (r) { return r[c]; })) / PB_HC.length / 10; });
  if (PB_AVG[0] !== 2.4 || PB_AVG[1] !== 3.6) throw new Error('collaboration-playbook: health data');
  /* scenario: a bug reported Friday 17:30 JST */
  var PB_BUG = 17 * 60 + 30;
  var PB_SCN = [
    [PB_BUG, 'Mori (Tokyo) files ticket + chat ping', 2],
    [PB_BUG + 15, 'Arjun (Pune) replies: “on it, update by 21:00 JST”', 2],
    [PB_BUG + 150, 'Fix done, self-reviewed against the DoD', 6],
    [PB_BUG + 210, 'Handover note; Tokyo reviews Monday 9:00', 5]
  ];
  if (hm(PB_BUG - JI_OFF) !== '14:00' || PB_SCN[1][0] - PB_SCN[0][0] > PB_RESP[0][2] * 60) throw new Error('collaboration-playbook: scenario data');
  if (PB_SCN[PB_SCN.length - 1][0] > JI_PUNEJ[1]) throw new Error('collaboration-playbook: scenario after Pune hours');
  var pbCode = [
    '# Team playbook · Tokyo × Pune',
    'A working agreement the team writes together',
    '',
    '1 Purpose & roles: goal, owners, bridge SE',
    '2 Channels: chat urgent ≤ ' + PB_RESP[0][2] + ' h · email ≤ 1 day',
    '3 Meetings: window ' + hm(JI_WIN[0]) + '–' + hm(JI_WIN[1]) + ' JST',
    '  stand-up ' + hm(PB_STAND) + ' JST = ' + hm(PB_STAND - JI_OFF) + ' IST',
    '4 Language: simple English, glossary',
    '5 Decisions: who decides; when to escalate',
    '6 Quality: Definition of Done; feedback norms',
    '7 Calendar: holidays of both countries',
    '8 Review: health check every 4 weeks',
    '',
    '# Test it',
    '- Walk a real scenario through the rules',
    '',
    '# Keep it alive',
    '- Measure, discuss, update: v1 → v2'
  ];
  var pbAt = finder(pbCode, 'collaboration-playbook');
  if (pbCode.filter(function (l) { return /^\d /.test(l); }).length !== PB_SEC.length) throw new Error('collaboration-playbook: sections');
  var PB_ALL = ['cc4-c-doc', 'cc4-c-side', 'cc4-c-moral'];
  /* n sections written; cur = highlighted section index (-1 none); use = sections used in the scenario */
  var pbDoc = function (a, n, cur, use, ver) {
    PB_SEC.forEach(function (s, k) {
      var id = 'cc4-c-s' + k;
      a.rm(id, 'cc4-off cc4-cur cc4-use');
      if (k >= n) a.add(id, 'cc4-off');
      if (k === cur) a.add(id, 'cc4-cur');
      if ((use || []).indexOf(k) >= 0) a.add(id, 'cc4-use');
    });
    a.text('cc4-c-ver', ver ? 'v2 · updated after review' : 'v1 · draft ' + n + ' / ' + PB_SEC.length);
  };
  var pbSide = function (a, t, html) { a.text('cc4-c-side', html); tone(a, 'cc4-c-side', t); };
  var pbStep = function (k, line, say, t, html) {
    return { line: line, say: say, run: function (a) {
      pbDoc(a, k + 1, k);
      pbSide(a, t, html);
      paint(a, PB_ALL, 'cc4-c-doc cc4-c-side');
      a.flash('cc4-c-s' + k);
    }, wait: 4400 };
  };
  S.push({
    level: 'pro', id: 'collaboration-playbook', title: 'A Team Collaboration Playbook', pillar: 'Teams', file: 'playbook.md',
    tag: 'Turn good intentions into a <b>written working agreement</b>: channels, hours, language, decisions, quality — and review it.',
    code: pbCode.join('\n'),
    html: I('cc4-c-doc', 20, 14, '<div class="cc4-doch"><b>Team playbook · Tokyo × Pune</b><span id="cc4-c-ver"></span></div><div class="cc4-pbg">' +
        PB_SEC.map(function (s, k) {
          return '<div class="cc4-sec" id="cc4-c-s' + k + '"><b><i>' + (k + 1) + '</i>' + s[0] + '</b><span>' + s[1] + '</span></div>';
        }).join('') + '</div>', { w: 470, cls: 'cc4-doc hidden' }) +
      I('cc4-c-side', 510, 52, '', { w: 272, cls: 'card gray cc4-side hidden' }) +
      moral('cc4-c-moral', 'Agree the rules together, write them down, and update them as you learn'),
    steps: [
      { line: pbAt('# Team playbook', 'A working agreement'), say: 'Good intentions are not enough across two countries. A <b>playbook</b> (working agreement) writes the team’s defaults down — made together, not handed down.', run: function (a) {
        pbDoc(a, 0, -1);
        pbSide(a, 'gray', '<div class="hd">Why write it down?</div>' +
          li('Each side’s “normal” is invisible to the other') +
          li('Written rules can be read in a second language, at any hour') +
          li('Built in one workshop with both sites, 60–90 min') +
          li('Short: one page, eight sections'));
        paint(a, PB_ALL, 'cc4-c-doc cc4-c-side');
      }, wait: 4400 },
      pbStep(0, pbAt('1 Purpose'), 'Start with <b>purpose and roles</b>: the shared goal, who owns what, and who bridges the two sites.', 'blue',
        '<div class="hd">1 · Purpose & roles</div>' + li('One shared goal both sites can repeat') + li('One named owner per module or task') + li('Bridge SE helps with context — owners still talk directly')),
      pbStep(1, pbAt('2 Channels'), 'Agree <b>which channel for what</b>, and how fast people reply — the biggest source of silent frustration.', 'purple',
        '<div class="hd">2 · Channels & reply times</div>' + PB_RESP.map(function (r) {
          return li('<b>' + r[0] + '</b> · ' + r[1] + '<span class="cc4-rt">' + (r[2] ? '≤ ' + r[2] + ' ' + r[3] : 'agenda first') + '</span>');
        }).join('')),
      pbStep(2, pbAt('3 Meetings', '  stand-up'), 'Put meetings in the <b>' + JI_WINH + '-hour shared window</b>. The ' + hm(PB_STAND) + ' JST stand-up is ' + hm(PB_STAND - JI_OFF) + ' in Pune.', 'green',
        '<div class="hd">3 · Meetings & hours</div>' + li('Shared window ' + hm(JI_WIN[0]) + '–' + hm(JI_WIN[1]) + ' JST') + li('Stand-up ' + hm(PB_STAND) + ' JST = ' + hm(PB_STAND - JI_OFF) + ' IST, 15 min') +
        li('Agenda 24 h before; written minutes the same day') + li('Always write times with the zone: JST / IST')),
      pbStep(3, pbAt('4 Language'), 'English is a <b>second language</b> for many on both sides. Keep it simple and write the key points down.', 'amber',
        '<div class="hd">4 · Language</div>' + li('Short sentences, no idioms or slang') + li('Shared JP/EN glossary of project terms') + li('Key points in chat or slides, not only spoken') + li('“Could you say that again?” is always welcome')),
      pbStep(4, pbAt('5 Decisions'), 'Say <b>who decides</b>, and when a blocked task must be escalated — so bad news travels early.', 'red',
        '<div class="hd">5 · Decisions & escalation</div>' + li('The owner decides after hearing input') +
        '<div class="cc4-lad"><span class="green">blocked</span><span class="amber">&gt; 1 day → team lead</span><span class="red">&gt; 3 days → both managers</span></div>' +
        li('Escalating early is a duty, not a complaint')),
      pbStep(5, pbAt('6 Quality'), 'Write the <b>Definition of Done</b> and how feedback is given — privately, specifically, in both directions.', 'green',
        '<div class="hd">6 · Quality & feedback</div>' + li('One Definition of Done, one review checklist') + li('Feedback 1:1, specific, with an example') + li('Tokyo → Pune <b>and</b> Pune → Tokyo')),
      pbStep(6, pbAt('7 Calendar'), 'Put both countries’ <b>holidays</b> in one shared calendar and plan buffers before long breaks.', 'purple',
        '<div class="hd">7 · Calendar</div>' + li('<b>Japan</b>: Golden Week, Obon, New Year') + li('<b>India</b>: Diwali, Holi, regional holidays') + li('Release dates never right before a long break')),
      { line: pbAt('# Test it', '- Walk a real'), say: 'Test the rules: a bug at <b>Friday ' + hm(PB_BUG) + ' JST</b> (' + hm(PB_BUG - JI_OFF) + ' in Pune). The playbook says what happens next — no one has to guess.', run: function (a) {
        pbDoc(a, PB_SEC.length - 1, -1, [1, 4, 5]);
        pbSide(a, 'blue', '<div class="hd">Scenario · Friday</div>' + PB_SCN.map(function (s) {
          return '<div class="cc4-scn2"><b>' + hm(s[0]) + ' JST</b><span>' + s[1] + ' <em>§' + s[2] + '</em></span></div>';
        }).join(''));
        paint(a, PB_ALL, 'cc4-c-doc cc4-c-side');
      }, wait: 4800 },
      { line: pbAt('8 Review', '# Keep it alive', '- Measure'), say: 'After 4 weeks, a short <b>health check</b>: the average rose from ' + PB_AVG[0].toFixed(1) + ' to ' + PB_AVG[1].toFixed(1) + ' out of 5. Discuss the lowest score and update the playbook.', run: function (a) {
        pbDoc(a, PB_SEC.length, PB_SEC.length - 1, null, true);
        pbSide(a, 'green', '<div class="hd">Health check · 1–5</div><div class="cc4-hc"><span></span><small>wk 0</small><small>wk 4</small>' +
          PB_HC.map(function (r) {
            return '<b>' + r[0] + '</b><span class="cc4-hcb"><i class="gray" style="width:' + (r[1] * 2) + '%"></i><em>' + (r[1] / 10).toFixed(1) + '</em></span>' +
              '<span class="cc4-hcb"><i class="green" style="width:' + (r[2] * 2) + '%"></i><em>' + (r[2] / 10).toFixed(1) + '</em></span>';
          }).join('') + '<b>Average</b><span class="cc4-hcb"><em>' + PB_AVG[0].toFixed(1) + '</em></span><span class="cc4-hcb"><em>' + PB_AVG[1].toFixed(1) + '</em></span></div>');
        paint(a, PB_ALL, 'cc4-c-doc cc4-c-side cc4-c-moral');
      }, wait: 4800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-india-teams': {
      facts: [
        ['Time difference', 'India (IST, UTC+5:30) is 3 h 30 min behind Japan (JST, UTC+9); neither country uses daylight saving time, so the gap stays the same all year'],
        ['Shared window', 'standard office hours overlap for about 4–5 hours, in the Japanese afternoon and the Indian morning'],
        ['報連相 ho-ren-so', 'report, inform, consult — many Japanese managers expect frequent updates and bad news early'],
        ['Bridge SE', 'a common role in Japanese offshore projects: an engineer who bridges language, specs and work styles between the client and the offshore team'],
        ['Q&A sheet (QA表)', 'a shared, numbered list of spec questions with dates, answers and status; many Japanese clients expect one']
      ],
      pitfalls: [
        'Reading every “yes” as a commitment — or saying “yes” before checking the effort.',
        'Specs that rely on context “everyone in Tokyo knows”.',
        'Fixing problems quietly and reporting only at the deadline.',
        'Questions asked in chat and lost; answers that take several days.',
        'Treating these patterns as facts about individuals — always ask the person.'
      ],
      uses: [
        'Kickoff of an offshore development contract between a Japanese client and an Indian vendor.',
        'An Indian engineer joining a team in Japan, or a Japanese manager leading a team in India.',
        'Setting up a daily report and a Q&A sheet in the first week of a project.'
      ],
      interview: [
        { q: 'Your Japanese client asks if the feature can be ready by Friday. You are not sure. What do you say?', a: '“Let me check the effort with the team. I will confirm by 15:00 JST today.” — then reply on time, with a date I can keep, or options if Friday is not possible.' },
        { q: 'As a Japanese PM, how would you help an Indian team deliver what you expect?', a: 'Write down the context and the reasons, give examples of “done”, answer questions within a day, give clear feedback including what is good, and build a personal relationship with video calls and visits.' }
      ]
    },

    'multicultural-leadership': {
      facts: [
        ['The Culture Map', 'Erin Meyer’s 8 scales: communicating, evaluating, persuading, leading, deciding, trusting, disagreeing, scheduling'],
        ['Relative positions', 'what matters is where people sit compared with each other, not an absolute score'],
        ['Upgraders / downgraders', 'words like “absolutely” or “slightly” strengthen or soften criticism; listeners from different cultures decode them differently'],
        ['Two kinds of trust', 'task-based (from reliable work) and relationship-based (from knowing the person)'],
        ['Explicit norms', 'diverse teams often outperform similar ones — when they share clear ways of working; without them, they often underperform']
      ],
      pitfalls: [
        'Leading everyone the way you would like to be led.',
        'Assuming one person’s style from their nationality.',
        'Letting the fastest speakers dominate meetings and calling it “open discussion”.',
        'Always putting the inconvenient meeting time on the same people.',
        'Changing how decisions are made without saying so.'
      ],
      uses: [
        'Your first month leading a team spread over several countries.',
        'A team survey and discussion on the Culture Map scales in a team workshop.',
        'Redesigning a weekly meeting with a pre-read, round-robin turns and written input.'
      ],
      interview: [
        { q: 'One team member gives very blunt feedback, another finds it hurtful. What do you do?', a: 'Talk to each 1:1. Explain the difference in styles without blaming. Agree a team norm — e.g. criticism in private, with an example and a suggestion — and ask the direct person to keep the facts but adjust the wrapping.' },
        { q: 'How do you make sure quieter team members are heard?', a: 'Send a pre-read, use round-robin turns, accept written input in chat or a doc, ask people by name for their view, and follow up 1:1.' }
      ]
    },

    'collaboration-playbook': {
      facts: [
        ['Working agreement', 'also called a team charter or team playbook: the team’s explicit rules for how it works together'],
        ['Made together', 'people follow rules they helped to write; both sites should join the workshop'],
        ['Core sections', 'purpose and roles, channels and reply times, meetings and hours, language, decisions and escalation, quality and feedback, calendar, review'],
        ['Health check', 'a short, regular survey (e.g. 1–5 scores) that shows which part of the agreement needs work'],
        ['Living document', 'versioned and reviewed every few weeks; new members read it in their first week']
      ],
      pitfalls: [
        'One side writes the playbook and sends it to the other.',
        'A 20-page document nobody reads — keep it to one page.',
        'Rules with no numbers: “reply quickly” instead of “reply within 2 hours in the window”.',
        'Writing it once and never reviewing it.',
        'Times without a time zone.'
      ],
      uses: [
        'Kickoff of a new offshore or nearshore project.',
        'A team that keeps having the same misunderstanding (late answers, surprise delays).',
        'Onboarding a new member: the playbook is their first read.'
      ],
      interview: [
        { q: 'What would you put in a working agreement for a two-country team?', a: 'Purpose and roles, channels with reply times, the shared meeting window and times in both zones, language rules, how decisions are made and when to escalate, the Definition of Done and feedback norms, a shared holiday calendar, and a review cadence.' },
        { q: 'How do you know if the playbook works?', a: 'Test it with real scenarios, run a short health check every few weeks, look at the lowest score together, and update the playbook.' }
      ]
    }
  });
})();
