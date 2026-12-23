/* Managing Teams track — Intermediate lessons (level 'mid'): running good retrospectives, writing a team
 * charter, running effective meetings, and making working agreements.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback.
 * Reuses the track's people/cards (tm-* in track.css); new visuals live in intermediate.css (dtm-m-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(nm + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var check = function (ok, nm) { if (!ok) throw new Error(nm + ': data drifted'); };
  /* a person (track figure) and a centred name under it */
  var fig = function (id, x, y, t, cls) { return I(id, x, y, '', { w: 34, h: 44, cls: 'tm-fig ' + (t || 'gray') + (cls ? ' ' + cls : '') }); };
  var name = function (id, cx, y, text) { return I(id, cx - 40, y, text, { w: 80, cls: 'tm-name' }); };
  var bub = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'tm-bub dtm-m-wrap ' + (cls || '') + ' hidden' }); };
  /* show exactly one card out of a group */
  var only = function (a, group, id) { a.hide(group); if (id) a.show(id); };

  var S = [];

  /* ======================= 1. Running good retrospectives ======================= */
  var rtCode = [
    '# Running a good retrospective',
    '- Goal: improve HOW we work, not WHAT we build',
    '- Five phases (Derby & Larsen), 60 min for 2 weeks',
    '',
    '1. Set the stage (5 min)',
    '- Read the Prime Directive (Norm Kerth):',
    '  “everyone did the best job they could”',
    '- Anonymous safety check, 1–5',
    '2. Gather data (15 min)',
    '- Write alone first, then share',
    '- Format here: Start / Stop / Keep',
    '3. Generate insights (20 min)',
    '- Group the notes, dot-vote: 3 dots each',
    '- Ask “why?” until you reach a cause',
    '4. Decide what to do (15 min)',
    '- 1–2 actions: owner, date, how we check',
    '5. Close (5 min)',
    '- Return on time invested (ROTI), 1–5',
    '',
    '# Follow-through',
    '- Review last retro’s actions FIRST',
    '- Put actions on the sprint board',
    '# Keep it fresh: rotate formats',
    '- Mad/Sad/Glad · Sailboat · 4Ls · Timeline'
  ];
  var rtAt = finder(rtCode, 'retrospectives');
  var RT_PH = [['Set the stage', 5], ['Gather data', 15], ['Generate insights', 20], ['Decide what to do', 15], ['Close', 5]];
  var RT_MIN = sum(RT_PH.map(function (p) { return p[1]; }));
  check(RT_MIN === 60, 'retrospectives minutes');
  /* six sticky notes: [column 0 Start / 1 Stop / 2 Keep, text]; dots from a 6-person team, 3 dots each */
  var RT_COLS = ['Start', 'Stop', 'Keep'];
  var RT_NOTES = [
    [0, 'Pair on releases'], [0, 'Demo earlier'],
    [1, 'Late scope changes'], [1, 'Friday deploys'],
    [2, 'Daily pairing'], [2, 'Clear sprint goal']
  ];
  var RT_PEOPLE = 6, RT_DOTS_EACH = 3;
  var RT_DOTS = [2, 1, 7, 4, 3, 1];
  check(sum(RT_DOTS) === RT_PEOPLE * RT_DOTS_EACH, 'retrospectives dots');
  var RT_ORDER = range(RT_NOTES.length).sort(function (x, y) { return RT_DOTS[y] - RT_DOTS[x] || x - y; });
  var RT_TOP = RT_ORDER[0];
  check(RT_TOP === 2, 'retrospectives top note');
  var RT_SAFE = [4, 3, 5, 2, 4, 3];
  check(RT_SAFE.length === RT_PEOPLE, 'retrospectives safety votes');
  var RT_SAFE_AVG = r1(sum(RT_SAFE) / RT_SAFE.length), RT_SAFE_MIN = Math.min.apply(null, RT_SAFE);
  check(RT_SAFE_AVG === 3.5 && RT_SAFE_MIN === 2, 'retrospectives safety');
  var RT_ROTI = [4, 4, 5, 3, 4, 4];
  var RT_ROTI_AVG = sum(RT_ROTI) / RT_ROTI.length;
  check(RT_ROTI_AVG === 4, 'retrospectives roti');
  var RT_WHY = ['Requests arrive mid-sprint', 'Stakeholders miss sprint planning', 'The invite goes out the day before', 'No fixed planning slot'];
  /* follow-through: last quarter (many actions, never reviewed) vs this quarter (few, reviewed first) */
  var RT_FT = [{ made: 12, done: 2, t: 'red', lab: 'Last quarter · actions never reviewed' }, { made: 6, done: 5, t: 'green', lab: 'This quarter · reviewed first' }];
  var pct = function (d, m) { return Math.round(d / m * 100); };
  check(pct(RT_FT[0].done, RT_FT[0].made) === 17 && pct(RT_FT[1].done, RT_FT[1].made) === 83, 'retrospectives follow-through');
  var RT_FMT = ['Start / Stop / Keep', 'Mad / Sad / Glad', 'Sailboat', '4Ls', 'Timeline'];

  var rtNx = function (k) { return 20 + RT_NOTES[k][0] * 160 + 10; };
  var rtNy = function (k) { return 140 + (k % 2) * 46; };
  var RT_RIGHT = 'dtm-m-rt-safe dtm-m-rt-gd dtm-m-rt-vote dtm-m-rt-why dtm-m-rt-act dtm-m-rt-roti dtm-m-rt-ft dtm-m-rt-fmt';
  var rtPhase = function (a, k) { a.rm(ids('dtm-m-rt-p', 5), 'tm-on'); if (k >= 0) a.add('dtm-m-rt-p' + k, 'tm-on'); };

  S.push({
    level: 'mid', id: 'retrospectives', title: 'Running Good Retrospectives', pillar: 'Improvement', file: 'retro-plan.md',
    tag: 'A retro is a short, safe meeting that ends in <b>one or two real changes</b> — and checks them next time.',
    code: rtCode.join('\n'),
    html: svg('') +
      RT_PH.map(function (p, k) {
        return I('dtm-m-rt-p' + k, 20 + k * 152, 40, '<b>' + p[0] + '</b><small>' + p[1] + ' min</small>', { w: 144, h: 42, cls: 'dtm-m-pill' });
      }).join('') +
      I('dtm-m-rt-tot', 20, 88, 'Total: <b>' + RT_MIN + ' min</b> for a two-week sprint', { w: 300, cls: 'label' }) +
      RT_COLS.map(function (c, k) {
        return I('dtm-m-rt-c' + k, 20 + k * 160, 108, '<span class="region-l">' + c + '</span>', { w: 150, h: 204, cls: 'region' });
      }).join('') +
      RT_NOTES.map(function (n, k) {
        return I('dtm-m-rt-n' + k, rtNx(k), rtNy(k), '<span>' + n[1] + '</span><i class="dtm-m-dot hidden" id="dtm-m-rt-d' + k + '">' + RT_DOTS[k] + '</i>',
          { w: 130, h: 38, cls: 'dtm-m-sticky ' + ['blue', 'red', 'green'][n[0]] + ' hidden' });
      }).join('') +
      I('dtm-m-rt-pd', 20, 322, '<b>Prime Directive</b> “Everyone did the best job they could, given what they knew at the time.”',
        { w: 470, cls: 'dtm-m-quote hidden' }) +
      I('dtm-m-rt-safe', 516, 108, '<div class="hd">Safety check · anonymous</div>' +
        '<div class="dtm-m-votes">' + RT_SAFE.map(function (v, k) { return '<i class="dtm-m-v ' + (v <= 2 ? 'red' : v >= 4 ? 'green' : 'amber') + '" id="dtm-m-rt-s' + k + '">' + v + '</i>'; }).join('') + '</div>' +
        '<div class="dtm-m-kv"><i>average</i><b>' + RT_SAFE_AVG + ' / 5</b></div>' +
        '<div class="dtm-m-kv"><i>lowest</i><b>' + RT_SAFE_MIN + '</b></div>' +
        '<div class="dtm-m-note">A low score: start with what went well, keep names out.</div>', { w: 264, cls: 'card purple hidden' }) +
      I('dtm-m-rt-gd', 516, 108, '<div class="hd">Gather data</div>' +
        '<div class="dtm-m-step"><i>1</i>Write alone, in silence (5 min)</div>' +
        '<div class="dtm-m-step"><i>2</i>Each person reads theirs out</div>' +
        '<div class="dtm-m-step"><i>3</i>Facts first, then feelings</div>' +
        '<div class="dtm-m-note">Silent writing lets quiet people be heard before the loudest voice sets the tone.</div>', { w: 264, cls: 'card blue hidden' }) +
      I('dtm-m-rt-vote', 516, 108, '<div class="hd">Dot vote · top three</div>' +
        RT_ORDER.slice(0, 3).map(function (k, j) {
          return '<div class="dtm-m-bar' + (j === 0 ? ' dtm-m-hot' : '') + '"><span>' + RT_NOTES[k][1] + '</span><span class="dtm-m-track"><i style="width:' +
            (RT_DOTS[k] / RT_DOTS[RT_TOP] * 100).toFixed(0) + '%"></i></span><b>' + RT_DOTS[k] + '</b></div>';
        }).join('') +
        '<div class="dtm-m-calc">' + RT_PEOPLE + ' people × ' + RT_DOTS_EACH + ' dots = ' + (RT_PEOPLE * RT_DOTS_EACH) + '</div>', { w: 264, cls: 'card amber hidden' }) +
      I('dtm-m-rt-why', 516, 108, '<div class="hd">Ask “why?”</div>' +
        RT_WHY.map(function (w, k) {
          return '<div class="dtm-m-why' + (k === RT_WHY.length - 1 ? ' dtm-m-root' : '') + ' hidden" id="dtm-m-rt-w' + k + '"><i>' + (k === RT_WHY.length - 1 ? '★' : (k + 1)) + '</i>' + w + '</div>';
        }).join('') +
        '<div class="dtm-m-note">Stop at a cause the team can change.</div>', { w: 264, cls: 'card amber hidden' }) +
      I('dtm-m-rt-act', 516, 108, '<div class="hd">Action · one is enough</div>' +
        '<div class="dtm-m-kv"><i>what</i><b>Fixed planning slot</b></div>' +
        '<div class="dtm-m-kv"><i>owner</i><b>Mia</b></div>' +
        '<div class="dtm-m-kv"><i>by</i><b>next sprint</b></div>' +
        '<div class="dtm-m-kv"><i>check</i><b>at the next retro</b></div>', { w: 264, cls: 'card green hidden' }) +
      I('dtm-m-rt-roti', 516, 108, '<div class="hd">Close · ROTI</div>' +
        '<div class="dtm-m-sub">Was this hour worth it? 1 = no, 5 = very</div>' +
        '<div class="dtm-m-votes">' + RT_ROTI.map(function (v) { return '<i class="dtm-m-v ' + (v >= 4 ? 'green' : 'amber') + '">' + v + '</i>'; }).join('') + '</div>' +
        '<div class="dtm-m-kv"><i>average</i><b>' + RT_ROTI_AVG.toFixed(1) + ' / 5</b></div>' +
        '<div class="dtm-m-note">Ask the 3s what would make it a 5.</div>', { w: 264, cls: 'card purple hidden' }) +
      I('dtm-m-rt-ft', 516, 108, '<div class="hd">Follow-through</div>' +
        RT_FT.map(function (f, k) {
          return '<div class="dtm-m-ft ' + f.t + '"><small>' + f.lab + '</small><span class="dtm-m-track"><i id="dtm-m-rt-fi' + k + '" style="width:0"></i></span>' +
            '<b>' + f.done + ' of ' + f.made + ' done · ' + pct(f.done, f.made) + '%</b></div>';
        }).join('') +
        '<div class="dtm-m-note">Fewer actions, reviewed first, actually happen.</div>', { w: 264, cls: 'card green hidden' }) +
      I('dtm-m-rt-fmt', 516, 108, '<div class="hd">Rotate the format</div>' +
        '<div class="dtm-m-chips">' + RT_FMT.map(function (f, k) { return '<span class="chip' + (k === 0 ? ' dtm-m-cur' : '') + '">' + f + '</span>'; }).join('') + '</div>' +
        '<div class="dtm-m-note">Same questions every time → same answers. A new format gives a new angle.</div>', { w: 264, cls: 'card blue hidden' }) +
      moral('dtm-m-rt-moral', 'A retro is only as good as the change it makes'),
    steps: [
      { line: rtAt('# Running a good', '- Goal:', '- Five phases'), say: 'A retrospective improves <b>how</b> the team works. A good one has <b>five phases</b> — about ' + RT_MIN + ' minutes for a two-week sprint.', run: function (a) {
        rtPhase(a, -1); a.flash(ids('dtm-m-rt-p', 5));
      }, wait: 3000 },
      { line: rtAt('1. Set the stage', '- Read the Prime', '“everyone did', '- Anonymous safety'), say: '<b>Set the stage</b>: read the Prime Directive, then an anonymous safety check. Average ' + RT_SAFE_AVG + ', but one person says <b>' + RT_SAFE_MIN + '</b> — start gently.', run: function (a) {
        rtPhase(a, 0); a.show('dtm-m-rt-pd'); only(a, RT_RIGHT, 'dtm-m-rt-safe');
        a.flash('dtm-m-rt-s3', 'shake');
      }, wait: 3600 },
      { line: rtAt('2. Gather data', '- Write alone', '- Format here'), say: '<b>Gather data</b>: everyone writes notes alone first, then reads them out — Start, Stop, Keep.', run: function (a) {
        rtPhase(a, 1); only(a, RT_RIGHT, 'dtm-m-rt-gd');
        RT_NOTES.forEach(function (_, k) { a.later(k * 200, function () { a.show('dtm-m-rt-n' + k); }); });
      }, wait: 3400 },
      { line: rtAt('3. Generate insights', '- Group the notes'), say: '<b>Dot vote</b>: ' + RT_PEOPLE + ' people × ' + RT_DOTS_EACH + ' dots. “Late scope changes” wins with <b>' + RT_DOTS[RT_TOP] + '</b> of ' + sum(RT_DOTS) + '.', run: function (a) {
        rtPhase(a, 2); a.show(RT_NOTES.map(function (_, k) { return 'dtm-m-rt-n' + k; }));
        only(a, RT_RIGHT, 'dtm-m-rt-vote');
        RT_NOTES.forEach(function (_, k) { a.later(k * 150, function () { a.show('dtm-m-rt-d' + k); }); });
        a.later(1000, function () { a.add('dtm-m-rt-n' + RT_TOP, 'glow'); });
      }, wait: 3400 },
      { line: rtAt('- Ask “why?”'), say: 'Then ask <b>why</b>, again and again, until you reach a cause the team can change: there is <b>no fixed planning slot</b>.', run: function (a) {
        rtPhase(a, 2); only(a, RT_RIGHT, 'dtm-m-rt-why'); a.add('dtm-m-rt-n' + RT_TOP, 'glow');
        RT_WHY.forEach(function (_, k) { a.later(k * 450, function () { a.show('dtm-m-rt-w' + k); }); });
      }, wait: 3600 },
      { line: rtAt('4. Decide what', '- 1–2 actions'), say: '<b>Decide</b>: one action with an <b>owner</b>, a <b>date</b> and a way to check it. Not a wish list.', run: function (a) {
        rtPhase(a, 3); a.rm('dtm-m-rt-n' + RT_TOP, 'glow'); only(a, RT_RIGHT, 'dtm-m-rt-act');
        a.send('dtm-m-rt-n' + RT_TOP, 'dtm-m-rt-act', 'action', 'ok');
      }, wait: 3200 },
      { line: rtAt('5. Close', '- Return on time'), say: '<b>Close</b>: a quick “return on time invested” vote. Average <b>' + RT_ROTI_AVG.toFixed(1) + '</b> — ask the 3s what would make it a 5.', run: function (a) {
        rtPhase(a, 4); only(a, RT_RIGHT, 'dtm-m-rt-roti');
      }, wait: 3200 },
      { line: rtAt('# Follow-through', '- Review last', '- Put actions'), say: 'The real test is <b>follow-through</b>: ' + RT_FT[0].made + ' actions never reviewed → ' + pct(RT_FT[0].done, RT_FT[0].made) + '% done. ' + RT_FT[1].made + ' actions reviewed first → <b>' + pct(RT_FT[1].done, RT_FT[1].made) + '%</b>.', run: function (a) {
        rtPhase(a, -1); only(a, RT_RIGHT, 'dtm-m-rt-ft');
        a.css('dtm-m-rt-fi0', 'width', '0'); a.css('dtm-m-rt-fi1', 'width', '0');
        a.later(300, function () { RT_FT.forEach(function (f, k) { a.css('dtm-m-rt-fi' + k, 'width', pct(f.done, f.made) + '%'); }); });
      }, wait: 3600 },
      { line: rtAt('# Keep it fresh', '- Mad/Sad'), say: 'Rotate the <b>format</b> now and then, so people see the sprint from a new angle. Then: one real change, checked next time.', run: function (a) {
        rtPhase(a, -1); only(a, RT_RIGHT, 'dtm-m-rt-fmt');
        a.later(600, function () { a.show('dtm-m-rt-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Team charter ======================= */
  var chCode = [
    '# Team charter: one page, written together',
    '- New team “Lumio Pay”, 5 people',
    '- Test: ask each “what is this team for?”',
    '',
    '# 1. Purpose: one sentence, why we exist',
    '# 2. Customers: who we serve',
    '# 3. Goals: each with a number',
    '- From a baseline to a target',
    '# 4. Scope: what is in — and OUT',
    '- An “out” list stops scope creep',
    '# 5. Roles & skills',
    '- Who does what; find the gaps early',
    '# 6. Ways of working',
    '- Stakeholders: who, how, how often',
    '- Our working agreements (own lesson)',
    '',
    '# Write it in a kickoff workshop',
    '- Everyone drafts, everyone signs',
    '# Keep it alive',
    '- Review each quarter, and when a goal',
    '  or a member changes'
  ];
  var chAt = finder(chCode, 'team-charter');
  var CH_PEOPLE = [['Mia', 'blue'], ['Theo', 'green'], ['Ines', 'purple'], ['Ravi', 'amber'], ['Sol', 'blue']];
  /* each person's answer to "what is this team for?", as a key into CH_ANS */
  var CH_ANS = ['Fast bug fixes', 'New features', 'Lower costs', 'The payments API', 'Help support'];
  var CH_BEFORE = [0, 1, 2, 3, 4];
  var distinct = function (arr) { return arr.filter(function (v, i) { return arr.indexOf(v) === i; }).length; };
  check(distinct(CH_BEFORE) === 5 && CH_BEFORE.length === CH_PEOPLE.length, 'team-charter answers');
  var CH_CELLS = [
    ['Purpose', 'Small shops get paid on day one'],
    ['Customers', 'New shop owners and our sales team'],
    ['Goals', '3 goals, each with a number'],
    ['Scope', 'In: sign-up to first payment'],
    ['Roles & skills', '5 people · 1 skill gap'],
    ['Ways of working', 'Stakeholders and agreements']
  ];
  var CH_GOALS = [
    ['Days from sign-up to first payment', 5, 1, ''],
    ['Shops still active after 30 days', 40, 60, '%'],
    ['Support tickets per 100 sign-ups', 12, 6, '']
  ];
  var CH_IN = ['Sign-up and identity check', 'First payment set-up', 'Onboarding help'];
  var CH_OUT = ['Card readers', 'Loans', 'Large enterprise clients'];
  var CH_SKILLS = ['Backend', 'Mobile', 'Payments', 'Fraud rules'];
  var CH_MATRIX = [[1, 0, 1, 0], [1, 1, 0, 0], [0, 1, 0, 0], [1, 0, 1, 0], [0, 0, 1, 0]];
  var CH_COVER = CH_SKILLS.map(function (_, s) { return sum(CH_MATRIX.map(function (row) { return row[s]; })); });
  var CH_GAP = CH_COVER.indexOf(0);
  check(CH_GAP === 3 && CH_COVER.filter(function (c) { return c === 0; }).length === 1, 'team-charter skills');
  var CH_STAKE = [['Risk team', 'weekly 30-min sync'], ['Sales', 'demo every sprint'], ['Support', 'shared channel, daily']];
  var chFx = function (k) { return 56 + k * 94; };
  var CH_RIGHT = 'dtm-m-ch-goals dtm-m-ch-scope dtm-m-ch-skills dtm-m-ch-stake dtm-m-ch-sign dtm-m-ch-live';
  var chCell = function (a, k) { a.show('dtm-m-ch-v' + k); a.add('dtm-m-ch-c' + k, 'dtm-m-filled'); };
  var chFocus = function (a, k) { a.rm(ids('dtm-m-ch-c', 6), 'glow'); if (k >= 0) a.add('dtm-m-ch-c' + k, 'glow'); };
  var chAnswers = function (a, aligned) {
    CH_PEOPLE.forEach(function (_, k) {
      if (aligned) { a.text('dtm-m-ch-a' + k, 'Day-one payments'); tone(a, 'dtm-m-ch-a' + k, 'green'); }
      else { a.text('dtm-m-ch-a' + k, CH_ANS[CH_BEFORE[k]]); tone(a, 'dtm-m-ch-a' + k, 'red'); }
    });
  };

  S.push({
    level: 'mid', id: 'team-charter', title: 'Writing a Team Charter', pillar: 'Team setup', file: 'team-charter.md',
    tag: 'One page, written together: <b>why</b> the team exists, what it aims for, what is out of scope and who does what.',
    code: chCode.join('\n'),
    html: svg('') +
      I('dtm-m-ch-q', 20, 18, 'Asked: <b>“What is this team for?”</b>', { w: 480, cls: 'label' }) +
      CH_PEOPLE.map(function (p, k) {
        return fig('dtm-m-ch-f' + k, chFx(k), 42, p[1]) + name('dtm-m-ch-n' + k, chFx(k) + 17, 88, p[0]) +
          I('dtm-m-ch-a' + k, chFx(k) + 17 - 45, 106, CH_ANS[CH_BEFORE[k]], { w: 90, cls: 'dtm-m-ans red hidden' });
      }).join('') +
      CH_CELLS.map(function (c, k) {
        return I('dtm-m-ch-c' + k, 20 + (k % 2) * 244, 154 + Math.floor(k / 2) * 76, '<b>' + (k + 1) + '. ' + c[0] + '</b>' +
          '<span class="hidden" id="dtm-m-ch-v' + k + '">' + c[1] + '</span>', { w: 234, h: 70, cls: 'dtm-m-cell blue' });
      }).join('') +
      I('dtm-m-ch-goals', 516, 40, '<div class="hd">Goals · baseline → target</div>' +
        CH_GOALS.map(function (g, k) {
          return '<div class="dtm-m-goal hidden" id="dtm-m-ch-g' + k + '"><small>' + g[0] + '</small><b>' + g[1] + g[3] + ' → ' + g[2] + g[3] + '</b></div>';
        }).join(''), { w: 264, cls: 'card green hidden' }) +
      I('dtm-m-ch-scope', 516, 40, '<div class="hd">Scope</div>' +
        '<div class="dtm-m-lst green"><b>In</b>' + CH_IN.map(function (s) { return '<span>✓ ' + s + '</span>'; }).join('') + '</div>' +
        '<div class="dtm-m-lst red hidden" id="dtm-m-ch-out"><b>Out (for now)</b>' + CH_OUT.map(function (s) { return '<span>✗ ' + s + '</span>'; }).join('') + '</div>',
        { w: 264, cls: 'card blue hidden' }) +
      I('dtm-m-ch-skills', 516, 40, '<div class="hd">Skills map</div>' +
        '<table class="dtm-m-mx"><tr><th></th>' + CH_SKILLS.map(function (s, j) { return '<th id="dtm-m-ch-sk' + j + '">' + s + '</th>'; }).join('') + '</tr>' +
        CH_PEOPLE.map(function (p, k) {
          return '<tr><td>' + p[0] + '</td>' + CH_MATRIX[k].map(function (v, j) { return '<td class="' + (v ? 'dtm-m-y' : 'dtm-m-n') + (j === CH_GAP ? ' dtm-m-gapc' : '') + '">' + (v ? '●' : '·') + '</td>'; }).join('') + '</tr>';
        }).join('') + '</table>' +
        '<div class="dtm-m-note hidden" id="dtm-m-ch-fix">Gap: nobody knows fraud rules → borrow an expert from Risk, one day a week.</div>',
        { w: 264, cls: 'card purple hidden' }) +
      I('dtm-m-ch-stake', 516, 40, '<div class="hd">Stakeholders · how we talk</div>' +
        CH_STAKE.map(function (s) { return '<div class="dtm-m-kv"><i>' + s[0] + '</i><b>' + s[1] + '</b></div>'; }).join('') +
        '<div class="dtm-m-note">Plus our working agreements: how we review, meet and decide.</div>', { w: 264, cls: 'card amber hidden' }) +
      I('dtm-m-ch-sign', 516, 40, '<div class="hd">Kickoff workshop · 2 hours</div>' +
        '<div class="dtm-m-sub">Draft each section together, then sign.</div>' +
        '<div class="dtm-m-sigs">' + CH_PEOPLE.map(function (p, k) { return '<span class="dtm-m-sig hidden" id="dtm-m-ch-s' + k + '">✓ ' + p[0] + '</span>'; }).join('') + '</div>' +
        '<div class="dtm-m-kv"><i>signed</i><b>' + CH_PEOPLE.length + ' / ' + CH_PEOPLE.length + '</b></div>' +
        '<div class="dtm-m-kv"><i>different answers</i><b>' + distinct(CH_BEFORE) + ' → 1</b></div>', { w: 264, cls: 'card green hidden' }) +
      I('dtm-m-ch-live', 516, 40, '<div class="hd">Keep it alive</div>' +
        '<div class="dtm-m-sub">Review the charter when…</div>' +
        '<div class="dtm-m-step"><i>1</i>a new quarter starts</div>' +
        '<div class="dtm-m-step"><i>2</i>someone joins or leaves</div>' +
        '<div class="dtm-m-step"><i>3</i>a goal or the scope changes</div>' +
        '<div class="dtm-m-ver"><span class="chip">v1 · March</span><span class="chip green">v2 · June</span></div>', { w: 264, cls: 'card blue hidden' }) +
      moral('dtm-m-ch-moral', 'Write it together, keep it to one page, review it often'),
    steps: [
      { line: chAt('# Team charter', '- New team', '- Test:'), say: 'Ask the five people on the new <b>Lumio Pay</b> team what the team is for: <b>' + distinct(CH_BEFORE) + ' different answers</b>.', run: function (a) {
        chAnswers(a, false); a.show(ids('dtm-m-ch-a', 5)); a.flash(ids('dtm-m-ch-a', 5), 'shake'); only(a, CH_RIGHT, null); chFocus(a, -1);
      }, wait: 3000 },
      { line: chAt('# 1. Purpose', '# 2. Customers'), say: 'A charter starts with <b>purpose</b> — one sentence on why the team exists — and <b>who it serves</b>.', run: function (a) {
        chCell(a, 0); a.later(600, function () { chCell(a, 1); }); chFocus(a, 0);
        a.later(600, function () { chFocus(a, 1); });
      }, wait: 3200 },
      { line: chAt('# 3. Goals', '- From a baseline'), say: '<b>Goals</b> each get a number, from today’s baseline to a target: ' + CH_GOALS[0][1] + ' days to first payment → <b>' + CH_GOALS[0][2] + '</b>.', run: function (a) {
        chCell(a, 2); chFocus(a, 2); only(a, CH_RIGHT, 'dtm-m-ch-goals');
        CH_GOALS.forEach(function (_, k) { a.later(k * 350, function () { a.show('dtm-m-ch-g' + k); }); });
      }, wait: 3400 },
      { line: chAt('# 4. Scope', '- An “out” list'), say: '<b>Scope</b>: say what is in — and write an <b>out</b> list. It is the easiest way to say no to scope creep later.', run: function (a) {
        chCell(a, 3); chFocus(a, 3); only(a, CH_RIGHT, 'dtm-m-ch-scope');
        a.later(700, function () { a.show('dtm-m-ch-out'); });
      }, wait: 3400 },
      { line: chAt('# 5. Roles', '- Who does what'), say: '<b>Roles and skills</b>: map who knows what. Nobody knows <b>fraud rules</b> — better to find that gap on day one.', run: function (a) {
        chCell(a, 4); chFocus(a, 4); only(a, CH_RIGHT, 'dtm-m-ch-skills');
        a.add('dtm-m-ch-sk' + CH_GAP, 'dtm-m-gaph');
        a.later(800, function () { a.show('dtm-m-ch-fix'); });
      }, wait: 3600 },
      { line: chAt('# 6. Ways of working', '- Stakeholders:', '- Our working'), say: '<b>Ways of working</b>: list stakeholders and how often you talk, and link the team’s working agreements.', run: function (a) {
        chCell(a, 5); chFocus(a, 5); only(a, CH_RIGHT, 'dtm-m-ch-stake');
      }, wait: 3200 },
      { line: chAt('# Write it in a kickoff', '- Everyone drafts'), say: 'Write it <b>together</b> in a kickoff workshop and sign it. Ask the question again: <b>one answer</b>.', run: function (a) {
        chFocus(a, -1); only(a, CH_RIGHT, 'dtm-m-ch-sign');
        CH_PEOPLE.forEach(function (_, k) { a.later(k * 220, function () { a.show('dtm-m-ch-s' + k); }); });
        a.later(1300, function () { chAnswers(a, true); a.flash(ids('dtm-m-ch-a', 5)); });
      }, wait: 3600 },
      { line: chAt('# Keep it alive', '- Review each quarter', '  or a member'), say: 'A charter is <b>alive</b>: review it each quarter, and whenever someone joins or leaves or a goal changes.', run: function (a) {
        chFocus(a, -1); only(a, CH_RIGHT, 'dtm-m-ch-live');
      }, wait: 3200 },
      { say: 'One page, written together, reviewed often — and the whole team gives the <b>same answer</b>.', run: function (a) {
        only(a, CH_RIGHT, 'dtm-m-ch-live'); a.show('dtm-m-ch-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Effective meetings ======================= */
  var mtCode = [
    '# Running an effective meeting',
    '- Weekly project sync: 10 people, 60 min',
    '- No agenda, no clear outcome',
    '',
    '# Before: should this be a meeting?',
    '- Share status → write it instead',
    '- Decide, solve, build trust → meet',
    '# Purpose and outcome in the invite',
    '- “Decide the v2 launch date”',
    '# Agenda with time boxes',
    '# Only the people who are needed',
    '- Others get the notes',
    '# Roles',
    '- Facilitator, timekeeper, note-taker',
    '',
    '# During',
    '- Off-topic → the parking lot',
    '- Hear every voice (go round the table)',
    '# Close: read back decisions + actions',
    '- Owner and date on every action',
    '- Notes out the same day',
    '',
    '# Cost = people × hours, every week',
    '- Audit recurring meetings each quarter:',
    '  keep, shrink, go async, or cancel'
  ];
  var mtAt = finder(mtCode, 'effective-meetings');
  var MT_BEFORE = { n: 10, min: 60 }, MT_AFTER = { n: 5, min: 30 };
  var MT_WEEKS = 52;
  var ph = function (m) { return m.n * m.min / 60; };
  var MT_AGENDA = [['Open risks', 10], ['Compare two dates', 10], ['Decide and next steps', 10]];
  check(sum(MT_AGENDA.map(function (x) { return x[1]; })) === MT_AFTER.min, 'effective-meetings agenda');
  var MT_SAVE = ph(MT_BEFORE) - ph(MT_AFTER);
  check(ph(MT_BEFORE) === 10 && ph(MT_AFTER) === 2.5 && Math.round(MT_SAVE / ph(MT_BEFORE) * 100) === 75 && MT_SAVE * MT_WEEKS === 390, 'effective-meetings cost');
  var MT_KEEP = [0, 1, 2, 5, 7];   /* seats that stay: decider + contributors */
  check(MT_KEEP.length === MT_AFTER.n, 'effective-meetings people');
  var MT_ROLES = [[0, 'F', 'Facilitator', 'keeps to purpose and agenda'], [1, 'T', 'Timekeeper', 'calls each time box'], [5, 'N', 'Note-taker', 'writes decisions and actions']];
  var mtX = function (k) { return 50 + (k % 5) * 64; }, mtY = function (k) { return k < 5 ? 72 : 144; };
  var MT_RIGHT = 'dtm-m-mt-test dtm-m-mt-roles dtm-m-mt-park dtm-m-mt-close dtm-m-mt-audit';
  var mtCost = function (a, m) {
    a.set('dtm-m-mt-ph', String(ph(m))); a.text('dtm-m-mt-calc', m.n + ' people × ' + m.min + ' min');
    a.text('dtm-m-mt-yr', '= ' + ph(m) * MT_WEEKS + ' person-hours a year');
  };

  S.push({
    level: 'mid', id: 'effective-meetings', title: 'Running Effective Meetings', pillar: 'Process', file: 'meetings.md',
    tag: 'A meeting earns its cost with a clear <b>purpose</b>, a timed agenda, the right few people — and written decisions.',
    code: mtCode.join('\n'),
    html: svg('') +
      I('dtm-m-mt-room', 20, 40, '<span class="region-l">Weekly project sync</span>', { w: 360, h: 186, cls: 'region' }) +
      range(10).map(function (k) {
        return fig('dtm-m-mt-f' + k, mtX(k), mtY(k), ['blue', 'green', 'purple', 'amber', 'blue'][k % 5]) +
          I('dtm-m-mt-m' + k, mtX(k) + 24, mtY(k) - 8, '', { cls: 'tm-mark gray hidden' });
      }).join('') +
      I('dtm-m-mt-gone', 30, 196, '5 others get the notes instead', { w: 340, cls: 'dtm-m-sub hidden' }) +
      I('dtm-m-mt-inv', 400, 40, '<div class="hd">Invite</div>' +
        '<div class="dtm-m-kv"><i>purpose</i><b id="dtm-m-mt-pu">—</b></div>' +
        '<div class="dtm-m-kv"><i>outcome</i><b id="dtm-m-mt-ou">—</b></div>' +
        '<div class="dtm-m-kv"><i>agenda</i><b id="dtm-m-mt-agv">none</b></div>' +
        MT_AGENDA.map(function (x, k) { return '<div class="dtm-m-ag hidden" id="dtm-m-mt-ag' + k + '"><span>' + x[0] + '</span><b>' + x[1] + ' min</b></div>'; }).join('') +
'', { w: 380, cls: 'card gray dtm-m-tight' }) +
      I('dtm-m-mt-cost', 20, 240, '<div class="hd">Cost of this meeting</div>' +
        '<div class="tm-big"><b id="dtm-m-mt-ph">' + ph(MT_BEFORE) + '</b><small>person-hours every week</small></div>' +
        '<div class="tm-calc" id="dtm-m-mt-calc">' + MT_BEFORE.n + ' people × ' + MT_BEFORE.min + ' min</div>' +
        '<div class="tm-calc" id="dtm-m-mt-yr">= ' + ph(MT_BEFORE) * MT_WEEKS + ' person-hours a year</div>' +
        '<div class="dtm-m-save hidden" id="dtm-m-mt-save">saved: ' + MT_SAVE + ' h a week · ' + (MT_SAVE * MT_WEEKS) + ' h a year</div>', { w: 360, cls: 'card red' }) +
      I('dtm-m-mt-test', 400, 240, '<div class="hd">Meet or write?</div>' +
        '<div class="dtm-m-ag"><span>Share status</span><b class="dtm-m-tagc amber">write it</b></div>' +
        '<div class="dtm-m-ag"><span>Decide · solve · build trust</span><b class="dtm-m-tagc green">meet</b></div>' +
        '<div class="dtm-m-note">This sync must decide the v2 launch date — so it stays a meeting.</div>', { w: 380, cls: 'card blue hidden' }) +
      I('dtm-m-mt-roles', 400, 240, '<div class="hd">Roles</div>' +
        MT_ROLES.map(function (r) { return '<div class="dtm-m-ag"><span><span class="dtm-m-rl">' + r[1] + '</span>' + r[2] + '</span><b>' + r[3] + '</b></div>'; }).join(''), { w: 380, cls: 'card purple hidden' }) +
      I('dtm-m-mt-park', 400, 240, '<div class="hd">Parking lot</div>' +
        '<div class="dtm-m-ag hidden" id="dtm-m-mt-pk"><span>New logo for v2?</span><b>next week</b></div>' +
        '<div class="dtm-m-note">Off-topic ideas are kept, not lost — and the meeting stays on purpose. Go round the table so every voice is heard.</div>', { w: 380, cls: 'card amber hidden' }) +
      I('dtm-m-mt-close', 400, 240, '<div class="hd">Read back before you leave</div>' +
        '<div class="dtm-m-ag"><span><b class="dtm-m-tagc purple">decision</b> v2 launches 14 May</span><b></b></div>' +
        '<div class="dtm-m-ag"><span><b class="dtm-m-tagc green">action</b> release plan</span><b>Ravi · Fri</b></div>' +
        '<div class="dtm-m-ag"><span><b class="dtm-m-tagc green">action</b> tell support</span><b>Mia · Thu</b></div>' +
        '<div class="dtm-m-note">Notes go to everyone, the same day.</div>', { w: 380, cls: 'card green hidden' }) +
      I('dtm-m-mt-audit', 400, 240, '<div class="hd">Quarterly meeting audit</div>' +
        '<div class="dtm-m-chips"><span class="chip green">keep</span><span class="chip blue">shrink</span><span class="chip amber">go async</span><span class="chip red">cancel</span></div>' +
        '<div class="dtm-m-note">Look at every recurring meeting: still needed? the right people? the right length?</div>', { w: 380, cls: 'card blue hidden' }) +
      moral('dtm-m-mt-moral', 'Clear purpose, few people, timed agenda, written decisions'),
    steps: [
      { line: mtAt('# Running an effective', '- Weekly project sync', '- No agenda'), say: 'The weekly sync: <b>' + MT_BEFORE.n + ' people</b>, ' + MT_BEFORE.min + ' minutes, no agenda. That is <b>' + ph(MT_BEFORE) + ' person-hours</b> every week.', run: function (a) {
        a.flash(ids('dtm-m-mt-f', 10)); mtCost(a, MT_BEFORE); tone(a, 'dtm-m-mt-cost', 'red'); only(a, MT_RIGHT, null);
      }, wait: 3200 },
      { line: mtAt('# Before: should', '- Share status', '- Decide, solve'), say: 'First ask: should this be a meeting? <b>Status</b> can be written. Meet to <b>decide</b>, solve or build trust.', run: function (a) {
        only(a, MT_RIGHT, 'dtm-m-mt-test');
      }, wait: 3200 },
      { line: mtAt('# Purpose and outcome', '- “Decide the v2'), say: 'Put the <b>purpose</b> and the <b>outcome</b> you want in the invite, so people arrive ready.', run: function (a) {
        a.text('dtm-m-mt-pu', 'Decide the v2 launch date'); a.text('dtm-m-mt-ou', 'A date and an owner');
        tone(a, 'dtm-m-mt-inv', 'blue'); a.flash('dtm-m-mt-inv');
      }, wait: 3000 },
      { line: mtAt('# Agenda with time'), say: 'An <b>agenda with time boxes</b>: three items, ten minutes each — ' + MT_AFTER.min + ' minutes, not ' + MT_BEFORE.min + '.', run: function (a) {
        a.text('dtm-m-mt-agv', 'total ' + MT_AFTER.min + ' min');
        MT_AGENDA.forEach(function (_, k) { a.later(k * 300, function () { a.show('dtm-m-mt-ag' + k); }); });
      }, wait: 3200 },
      { line: mtAt('# Only the people', '- Others get'), say: 'Invite only the people needed to decide or contribute: <b>' + MT_AFTER.n + '</b> instead of ' + MT_BEFORE.n + '. The rest read the notes.', run: function (a) {
        range(10).forEach(function (k) { if (MT_KEEP.indexOf(k) < 0) a.add('dtm-m-mt-f' + k, 'tm-faded'); });
        a.show('dtm-m-mt-gone');
      }, wait: 3200 },
      { line: mtAt('# Roles', '- Facilitator'), say: 'Give three <b>roles</b>: a facilitator, a timekeeper and a note-taker.', run: function (a) {
        only(a, MT_RIGHT, 'dtm-m-mt-roles');
        MT_ROLES.forEach(function (r, k) { a.later(k * 250, function () { a.text('dtm-m-mt-m' + r[0], r[1]); tone(a, 'dtm-m-mt-m' + r[0], 'purple'); a.show('dtm-m-mt-m' + r[0]); }); });
      }, wait: 3000 },
      { line: mtAt('# During', '- Off-topic', '- Hear every'), say: 'A new idea comes up that is off-topic: put it in the <b>parking lot</b> and keep to the purpose.', run: function (a) {
        only(a, MT_RIGHT, 'dtm-m-mt-park');
        a.send('dtm-m-mt-f2', 'dtm-m-mt-park', 'idea'); a.later(700, function () { a.show('dtm-m-mt-pk'); });
      }, wait: 3200 },
      { line: mtAt('# Close: read back', '- Owner and date', '- Notes out'), say: '<b>Close</b>: read back the decision and every action with an owner and a date. Send the notes the same day.', run: function (a) {
        only(a, MT_RIGHT, 'dtm-m-mt-close');
      }, wait: 3200 },
      { line: mtAt('# Cost = people', '- Audit recurring', '  keep, shrink'), say: 'New cost: <b>' + ph(MT_AFTER) + '</b> person-hours a week — ' + MT_SAVE * MT_WEEKS + ' hours a year back. Audit recurring meetings every quarter.', run: function (a) {
        mtCost(a, MT_AFTER); tone(a, 'dtm-m-mt-cost', 'green'); a.show('dtm-m-mt-save'); only(a, MT_RIGHT, 'dtm-m-mt-audit');
        a.later(900, function () { a.show('dtm-m-mt-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. Working agreements ======================= */
  var waCode = [
    '# Working agreements',
    '- Rules the team writes for itself',
    '- Start from real friction (the last retro)',
    '',
    '# A good agreement passes 3 tests',
    '- Specific: says exactly what we do',
    '- Observable: you can see if it happened',
    '- Ours: the team wrote it and agreed',
    '✗ “Be responsive”',
    '✓ “Review pull requests within 1 working day”',
    '',
    '# Agree by consent: fist of five',
    '- 5 = love it … 1 = I block it',
    '- Any 1 or 2: hear the concern, amend',
    '- Adopt when everyone shows 3 or more',
    '',
    '# Make it visible, keep it short',
    '- 5–7 agreements, pinned where we work',
    '# Use it in the moment',
    '- Anyone can point to it, kindly',
    '# Review in retros',
    '- Measure; change or drop what fails'
  ];
  var waAt = finder(waCode, 'working-agreements');
  var WA_PAIN = ['Pull requests wait 3 days', 'Meetings overrun', 'Pinged at 22:00', 'Who is on call?'];
  var WA_AGREE = ['Review pull requests within 1 working day', 'End on time; overrun → book a new slot', 'No messages after 19:00 unless on call', 'On-call name pinned in the channel'];
  var WA_AMEND = 'Reply in your own hours; urgent → call on-call';
  var WA_VAGUE = 'Be responsive';
  var WA_PEOPLE = [['Mia', 'blue'], ['Theo', 'green'], ['Kai', 'purple'], ['Ines', 'amber'], ['Ravi', 'blue']];
  var WA_V1 = [5, 4, 1, 4, 3], WA_V2 = [5, 4, 4, 5, 4];
  var low = function (v) { return Math.min.apply(null, v); };
  var WA_BLOCK = WA_V1.indexOf(low(WA_V1));
  check(low(WA_V1) === 1 && WA_BLOCK === 2 && low(WA_V2) >= 3 && WA_V1.length === WA_PEOPLE.length && WA_V2.length === WA_PEOPLE.length, 'working-agreements votes');
  /* pull-request wait (days) for five PRs before and after the agreement */
  var WA_PR0 = [3, 2.5, 4, 3, 2.5], WA_PR1 = [1, 0.5, 1, 0.5, 1];
  var avg = function (v) { return r1(sum(v) / v.length); };
  check(avg(WA_PR0) === 3 && avg(WA_PR1) === 0.8, 'working-agreements pr wait');
  var waY = function (k) { return 62 + k * 50; };
  var waFx = function (k) { return 36 + k * 98; };
  var WA_RIGHT = 'dtm-m-wa-test dtm-m-wa-fist dtm-m-wa-board dtm-m-wa-rev';
  var waVotes = function (a, v) {
    v.forEach(function (n, k) { a.text('dtm-m-wa-v' + k, String(n)); tone(a, 'dtm-m-wa-v' + k, n <= 2 ? 'red' : n >= 4 ? 'green' : 'amber'); a.show('dtm-m-wa-v' + k); });
    a.text('dtm-m-wa-low', String(low(v))); tone(a, 'dtm-m-wa-lowr', low(v) <= 2 ? 'red' : 'green');
  };
  var waTests = function (a, ok) {
    range(3).forEach(function (k) { a.text('dtm-m-wa-t' + k, ok ? '✓' : '✗'); tone(a, 'dtm-m-wa-t' + k, ok ? 'green' : 'red'); });
  };

  S.push({
    level: 'mid', id: 'working-agreements', title: 'Working Agreements', pillar: 'Team norms', file: 'working-agreements.md',
    tag: 'Turn real friction into a few <b>specific, team-made</b> rules, agree them by consent, and check them in retros.',
    code: waCode.join('\n'),
    html: svg(range(4).map(function (k) { return wire('dtm-m-wa-ar' + k, 'M 246 ' + (waY(k) + 21) + ' L 270 ' + (waY(k) + 21), { cls: 'dtm-m-arrow' }); }).join('')) +
      I('dtm-m-wa-h0', 20, 38, 'Friction · from the last retro', { w: 220, cls: 'label' }) +
      I('dtm-m-wa-h1', 276, 38, 'Draft agreement', { w: 240, cls: 'label hidden' }) +
      WA_PAIN.map(function (p, k) { return I('dtm-m-wa-p' + k, 20, waY(k), p, { w: 222, h: 42, cls: 'dtm-m-sticky red hidden' }); }).join('') +
      WA_AGREE.map(function (p, k) { return I('dtm-m-wa-a' + k, 276, waY(k), p, { w: 240, h: 42, cls: 'dtm-m-sticky dtm-m-wrap green hidden' }); }).join('') +
      WA_PEOPLE.map(function (p, k) {
        return fig('dtm-m-wa-f' + k, waFx(k), 322, p[1]) + name('dtm-m-wa-n' + k, waFx(k) + 17, 368, p[0]) +
          I('dtm-m-wa-v' + k, waFx(k) + 26, 312, '', { cls: 'tm-mark gray hidden' });
      }).join('') +
      bub('dtm-m-wa-b0', 150, 272, 250, '“My day runs 12:00 to 21:00.”', 'purple') +
      bub('dtm-m-wa-b1', 20, 268, 300, '“Our agreement says one working day — can I review it now?”', 'green') +
      I('dtm-m-wa-test', 540, 40, '<div class="hd">Three tests</div>' +
        '<div class="dtm-m-quote" id="dtm-m-wa-q">“' + WA_VAGUE + '”</div>' +
        [['Specific', 'says exactly what we do'], ['Observable', 'you can see if it happened'], ['Ours', 'the team wrote it']].map(function (t, k) {
          return '<div class="dtm-m-ag"><span><b>' + t[0] + '</b> · ' + t[1] + '</span><b class="dtm-m-tagc red" id="dtm-m-wa-t' + k + '">✗</b></div>';
        }).join(''), { w: 240, cls: 'card purple hidden' }) +
      I('dtm-m-wa-fist', 540, 40, '<div class="hd">Fist of five</div>' +
        '<div class="dtm-m-sub">5 love it · 3 can live with it · 1 block</div>' +
        '<div class="dtm-m-quote" id="dtm-m-wa-fq">“' + WA_AGREE[2] + '”</div>' +
        '<div class="dtm-m-kv red" id="dtm-m-wa-lowr"><i>lowest vote</i><b id="dtm-m-wa-low">–</b></div>' +
        '<div class="dtm-m-note" id="dtm-m-wa-fn">Any 1 or 2: hear the concern, then amend.</div>', { w: 240, cls: 'card amber hidden' }) +
      I('dtm-m-wa-board', 540, 40, '<div class="hd">Pinned in the team channel</div>' +
        range(4).map(function (k) { return '<div class="dtm-m-pin" id="dtm-m-wa-pn' + k + '">' + (k === 2 ? WA_AMEND : WA_AGREE[k]) + '</div>'; }).join('') +
        '<div class="dtm-m-note">Keep it to 5–7, on one screen.</div>', { w: 240, cls: 'card green hidden' }) +
      I('dtm-m-wa-rev', 540, 40, '<div class="hd">Retro check · PR wait</div>' +
        '<div class="dtm-m-ft red"><small>Before · average days</small><span class="dtm-m-track"><i id="dtm-m-wa-r0" style="width:0"></i></span><b>' + avg(WA_PR0) + ' days</b></div>' +
        '<div class="dtm-m-ft green"><small>After · average days</small><span class="dtm-m-track"><i id="dtm-m-wa-r1" style="width:0"></i></span><b>' + avg(WA_PR1) + ' days</b></div>' +
        '<div class="dtm-m-note">Works → keep. Ignored → change it or drop it.</div>', { w: 240, cls: 'card blue hidden' }) +
      moral('dtm-m-wa-moral', 'Few, specific, agreed by all — and checked in every retro'),
    steps: [
      { line: waAt('# Working agreements', '- Rules the team', '- Start from real'), say: 'Working agreements are rules a team writes <b>for itself</b>. Start from real friction: four pains from the last retro.', run: function (a) {
        only(a, WA_RIGHT, null);
        WA_PAIN.forEach(function (_, k) { a.later(k * 250, function () { a.show('dtm-m-wa-p' + k); }); });
      }, wait: 3200 },
      { line: waAt('# A good agreement', '- Specific', '- Observable', '- Ours', '✗ “Be responsive”'), say: 'A first draft for slow reviews: “' + WA_VAGUE + '”. It fails all <b>three tests</b> — not specific, not observable, nobody agreed it.', run: function (a) {
        a.show('dtm-m-wa-h1 dtm-m-wa-a0'); a.text('dtm-m-wa-a0', WA_VAGUE); tone(a, 'dtm-m-wa-a0', 'red'); a.draw('dtm-m-wa-ar0');
        only(a, WA_RIGHT, 'dtm-m-wa-test'); a.text('dtm-m-wa-q', '“' + WA_VAGUE + '”'); waTests(a, false);
      }, wait: 3400 },
      { line: waAt('✓ “Review pull'), say: 'Rewrite it: “<b>' + WA_AGREE[0] + '</b>”. Now anyone can see whether it happened. Draft the others the same way.', run: function (a) {
        only(a, WA_RIGHT, 'dtm-m-wa-test');
        a.text('dtm-m-wa-a0', WA_AGREE[0]); tone(a, 'dtm-m-wa-a0', 'green'); a.flash('dtm-m-wa-a0');
        a.text('dtm-m-wa-q', '“' + WA_AGREE[0] + '”'); waTests(a, true);
        [1, 2, 3].forEach(function (k, j) { a.later(500 + j * 250, function () { a.show('dtm-m-wa-a' + k); a.draw('dtm-m-wa-ar' + k); }); });
      }, wait: 3400 },
      { line: waAt('# Agree by consent', '- 5 = love it', '- Any 1 or 2'), say: '<b>Fist of five</b> on “no messages after 19:00”: ' + WA_PEOPLE[WA_BLOCK][0] + ' shows <b>' + low(WA_V1) + '</b>. Stop and hear why.', run: function (a) {
        only(a, WA_RIGHT, 'dtm-m-wa-fist'); a.text('dtm-m-wa-fq', '“' + WA_AGREE[2] + '”'); a.text('dtm-m-wa-a2', WA_AGREE[2]);
        a.add('dtm-m-wa-a2', 'glow'); waVotes(a, WA_V1);
        a.later(900, function () { a.show('dtm-m-wa-b0'); a.flash('dtm-m-wa-v' + WA_BLOCK, 'shake'); });
      }, wait: 3600 },
      { line: waAt('- Any 1 or 2', '- Adopt when'), say: 'Amend it so it works for Kai too: “<b>' + WA_AMEND + '</b>”. Lowest vote now <b>' + low(WA_V2) + '</b> — adopted.', run: function (a) {
        only(a, WA_RIGHT, 'dtm-m-wa-fist'); a.hide('dtm-m-wa-b0');
        a.text('dtm-m-wa-a2', WA_AMEND); a.text('dtm-m-wa-fq', '“' + WA_AMEND + '”'); a.flash('dtm-m-wa-a2');
        waVotes(a, WA_V2); a.set('dtm-m-wa-fn', 'Everyone shows 3 or more: adopt it.');
      }, wait: 3600 },
      { line: waAt('# Make it visible', '- 5–7 agreements'), say: 'Make them <b>visible</b>: pin the short list where the team works. Five to seven is plenty.', run: function (a) {
        a.rm('dtm-m-wa-a2', 'glow'); a.hide(ids('dtm-m-wa-v', 5)); only(a, WA_RIGHT, 'dtm-m-wa-board');
        a.flash(ids('dtm-m-wa-pn', 4));
      }, wait: 3000 },
      { line: waAt('# Use it in the moment', '- Anyone can point'), say: 'Use it <b>in the moment</b>: a pull request has waited two days, and a teammate points to the agreement — kindly, with an offer to help.', run: function (a) {
        only(a, WA_RIGHT, 'dtm-m-wa-board'); a.hide(ids('dtm-m-wa-v', 5)); a.show('dtm-m-wa-b1'); a.add('dtm-m-wa-pn0', 'dtm-m-pin-on');
      }, wait: 3400 },
      { line: waAt('# Review in retros', '- Measure;'), say: 'At the next retro, <b>measure</b>: pull requests waited ' + avg(WA_PR0) + ' days on average, now <b>' + avg(WA_PR1) + '</b>. Keep what works; change or drop the rest.', run: function (a) {
        a.hide('dtm-m-wa-b1'); a.rm('dtm-m-wa-pn0', 'dtm-m-pin-on'); only(a, WA_RIGHT, 'dtm-m-wa-rev');
        a.css('dtm-m-wa-r0', 'width', '0'); a.css('dtm-m-wa-r1', 'width', '0');
        a.later(300, function () {
          a.css('dtm-m-wa-r0', 'width', '100%'); a.css('dtm-m-wa-r1', 'width', (avg(WA_PR1) / avg(WA_PR0) * 100).toFixed(0) + '%');
        });
      }, wait: 3600 },
      { say: 'Few agreements, specific and team-made, checked in every retro: that is how norms <b>stick</b>.', run: function (a) {
        a.hide('dtm-m-wa-b1'); only(a, WA_RIGHT, 'dtm-m-wa-rev'); a.show('dtm-m-wa-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'retrospectives': {
      facts: [
        ['Five phases', 'set the stage · gather data · generate insights · decide what to do · close (Esther Derby &amp; Diana Larsen, <i>Agile Retrospectives</i>, 2006)'],
        ['Prime Directive', 'Norm Kerth (2001): everyone did the best job they could, given what they knew, their skills, the resources and the situation'],
        ['Time', 'about 45–60 minutes for a two-week sprint; longer after a big release or incident'],
        ['Actions', 'one or two per retro, each with an owner, a date and a way to check']
      ],
      pitfalls: [
        'Leaving with ten actions and no owners, then never looking at them again.',
        'The manager talks first and sets the tone; quiet people stop writing.',
        'Turning the retro into a blame session about one person.',
        'Using the same format every time until people give the same answers.',
        'Skipping the retro when the team is busy — exactly when it matters most.'
      ],
      uses: [
        'End of every sprint or iteration.',
        'After a release, an incident or a project phase (a longer “project retro”).',
        'With a new team after its first month, to agree early fixes.'
      ],
      interview: [
        { q: 'Your team’s retros feel pointless. Nothing changes. What do you do?', a: 'Make follow-through visible: start each retro by reviewing last time’s actions, limit the output to one or two actions with an <b>owner and date</b>, and put them on the sprint board. Rotate the format and check psychological safety — if people do not speak, nothing real comes up.' },
        { q: 'How do you keep a retro safe when one topic involves a single person’s mistake?', a: 'Read the Prime Directive, focus on the <b>system</b> (process, tools, information) not the person, use anonymous input if safety scores are low, and talk to the person privately beforehand if needed.' }
      ]
    },
    'team-charter': {
      facts: [
        ['What', 'a one-page agreement on purpose, customers, goals, scope, roles and ways of working'],
        ['When', 'in a kickoff workshop for a new team, or when a team’s mission changes'],
        ['Goals', 'each goal has a baseline and a target, so progress can be measured'],
        ['Lifespan', 'a living document: review it each quarter and when members or goals change']
      ],
      pitfalls: [
        'A manager writes it alone and sends it round: nobody owns it.',
        'Goals without numbers, so nobody can tell if the team is winning.',
        'No “out of scope” list, so every request lands on the team.',
        'Writing ten pages; nobody reads past the first.',
        'Filing it away after the kickoff and never reviewing it.'
      ],
      uses: [
        'Launching a new product or platform team.',
        'Merging two teams, or after a reorg.',
        'A cross-company project team (client + vendor) that needs a shared purpose.'
      ],
      interview: [
        { q: 'You are given a new team that already disagrees on priorities. Where do you start?', a: 'Run a short chartering workshop: agree the <b>purpose</b> and customers first, then measurable goals and an explicit <b>out-of-scope</b> list. The disagreement usually comes from different unspoken goals; writing them down together surfaces it.' },
        { q: 'How is a team charter different from a project plan?', a: 'The plan says <b>what</b> will be done and <b>when</b>. The charter says <b>why</b> the team exists, who it serves, how success is measured and how the team works together. It outlives any single plan.' }
      ]
    },
    'effective-meetings': {
      facts: [
        ['Cost', 'people × hours: a 60-minute meeting with 10 people costs 10 person-hours'],
        ['Purpose', 'meet to decide, solve problems or build relationships; write status updates instead'],
        ['Roles', 'facilitator, timekeeper, note-taker (one person can hold two in a small meeting)'],
        ['Close', 'read back decisions and actions, each with an owner and a date']
      ],
      pitfalls: [
        'Inviting everyone “to keep them in the loop” instead of sending notes.',
        'No outcome in the invite, so the meeting ends without a decision.',
        'Letting the most senior or loudest person use most of the time.',
        'Decisions made but not written down — then argued again next week.',
        'Recurring meetings that nobody reviews, long after their reason has gone.'
      ],
      uses: [
        'Weekly project or status syncs.',
        'Decision meetings with stakeholders.',
        'A quarterly audit of the team’s meeting calendar.'
      ],
      interview: [
        { q: 'Your team says they spend too much time in meetings. What do you do?', a: 'Audit the recurring meetings: list each with people × length. For each, decide <b>keep, shrink, go async or cancel</b>. Move status to written updates, cut attendee lists to the decision makers, and add purpose + agenda to what stays. Check again after a month.' },
        { q: 'How do you run a meeting where one person dominates?', a: 'Set the agenda and timebox up front, use a facilitator, go <b>round the table</b> or start with silent writing, and park off-topic points. Talk to the person privately afterwards if it keeps happening.' }
      ]
    },
    'working-agreements': {
      facts: [
        ['What', 'a short list of rules the team writes for itself about how it works together'],
        ['Good test', 'specific, observable, and owned by the team'],
        ['Fist of five', 'a consent check: 5 = love it, 3 = can live with it, 1 = block; amend until everyone shows 3+'],
        ['Size', 'about 5–7 agreements, visible where the team works']
      ],
      pitfalls: [
        'Vague values (“be respectful”) that nobody can check.',
        'A manager hands down the rules: compliance, not ownership.',
        'Twenty agreements that nobody remembers.',
        'Nobody points to them in the moment, so they fade.',
        'Never reviewing them, so outdated rules stay on the wall.'
      ],
      uses: [
        'A new team after its charter, or after a retro shows repeated friction.',
        'Distributed teams agreeing reply times and meeting hours.',
        'Joining a client project, to agree how both sides review and communicate.'
      ],
      interview: [
        { q: 'A teammate keeps breaking an agreement the team made. What do you do?', a: 'Point to the agreement early and kindly, ideally with an offer to help. If it continues, talk one to one to find out why — the rule may not fit their situation. Bring it to the retro: <b>change the agreement</b> or the system, not just the person.' },
        { q: 'How do you get real agreement rather than silent nodding?', a: 'Use a visible consent check such as <b>fist of five</b>. Any 1 or 2 means you stop, hear the concern and amend the wording before adopting it.' }
      ]
    }
  });
})();
