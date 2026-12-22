/* Cross-Cultural Collaboration track — Intermediate lessons (level 'mid'): building trust,
 * decision styles, time & scheduling. Stage is 800 x 450 px; the right-hand panel is a NOTES panel
 * (lang: 'notes'). Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * People are simple schematic SVG figures (leads wear a tie); moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (cc2-*). */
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
  var FIG = '<svg class="cc2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cc2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cc2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cc2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cc2-eye" cx="27" cy="18.5" r="1.8"/><circle class="cc2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cc2-mo cc2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cc2-mo cc2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cc2-mo cc2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>',
      { w: 64, cls: 'cc2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'cc2-hap cc2-sad'); if (m) a.add(id, 'cc2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); th = thought bubble (dashed, no tail) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cc2-bub cc2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. Building Trust ======================= */
  var tsCode = [
    '# Two kinds of trust',
    'Cognitive trust: from the head',
    '  “I trust your work.”',
    'Affective trust: from the heart',
    '  “I trust you as a person.”',
    '(Erin Meyer, The Culture Map: Trusting scale)',
    '',
    '# Task-based trust',
    '- Built by doing good work together',
    '- Reliable, on time, competent = trusted',
    '- Quick to start, easy to end',
    '',
    '# Relationship-based trust',
    '- Built by time together: meals, chats, stories',
    '- Slow to build, lasts through problems',
    '- The work follows the relationship',
    '',
    '# When styles meet',
    '- Straight to business can feel cold',
    '- Long small talk can feel like wasted time',
    '',
    '# If you are task-based',
    '- Make time to connect: coffee, a meal',
    '- Share a little about yourself',
    '- Don’t rush the first meeting',
    '',
    '# If you are relationship-based',
    '- Show results early; let work speak',
    '- Directness is not rudeness',
    '- Expect less personal talk at first',
    '',
    '# Build both',
    '- Deliver like a task person',
    '- Connect like a relationship person',
    '(people vary more than countries)'
  ];
  var tsAt = finder(tsCode, 'trust-styles');
  /* Ravi's trust in Lena, 0-100: [head (cognitive), heart (affective)] after each event */
  var TS_START = [20, 10];
  var TS_EV = [
    ['draft delivered on time', 25, 0],
    ['call: straight to the agenda', 0, -5],
    ['virtual coffee, shared stories', 0, 25],
    ['bug fixed the same day', 15, 0],
    ['dinner on the site visit', 0, 20]
  ];
  var TS_LV = [TS_START.slice()];
  TS_EV.forEach(function (e, k) { TS_LV.push([TS_LV[k][0] + e[1], TS_LV[k][1] + e[2]]); });
  var TS_END = TS_LV[TS_LV.length - 1];
  if (TS_EV.length !== 5 || TS_END[0] !== 60 || TS_END[1] !== 50) throw new Error('trust-styles: data');
  var tsLv = function (a, k) {
    var v = TS_LV[k];
    a.css('cc2-ts-f0', 'width', v[0] + '%'); a.css('cc2-ts-f1', 'width', v[1] + '%');
    a.set('cc2-ts-v0', String(v[0])); a.set('cc2-ts-v1', String(v[1]));
  };
  var tsLog = function (a, k) { a.show('cc2-ts-e' + k); a.flash('cc2-ts-e' + k); };
  var tsEvt = function (a, html, t) { a.show('cc2-ts-evt'); a.text('cc2-ts-evt-t', html); tone(a, 'cc2-ts-evt', t); a.flash('cc2-ts-evt'); };
  var sgn = function (n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n); };
  S.push({
    level: 'mid', id: 'trust-styles', title: 'Building Trust', pillar: 'Trust', file: 'trust-styles.md',
    tag: 'Trust from the <b>head</b> (good work) and from the <b>heart</b> (time together): task-based and relationship-based cultures weigh them differently.',
    code: tsCode.join('\n'),
    html:
      I('cc2-ts-scale', 20, 46, '<div class="cc2-pins"><span class="cc2-pin blue" style="left:14%">Lena</span><span class="cc2-pin purple" style="left:80%">Ravi</span></div>' +
        '<div class="cc2-track"></div><div class="cc2-scl"><span>task-based</span><span>relationship-based</span></div>', { w: 440, cls: 'hidden' }) +
      fig('cc2-ts-lena', 60, 250, 'Lena', 'project lead', 'blue hidden') +
      fig('cc2-ts-ravi', 330, 250, 'Ravi', 'client lead', 'purple cc2-mgr hidden') +
      I('cc2-ts-tl', 20, 112, '', { w: 190, cls: 'cc2-bub cc2-th blue hidden' }) +
      I('cc2-ts-tr', 240, 112, '', { w: 210, cls: 'cc2-bub cc2-th purple hidden' }) +
      bub('cc2-ts-bl', 20, 178, 190, 'bl', 'blue') +
      bub('cc2-ts-br', 220, 178, 200, 'br', 'purple') +
      I('cc2-ts-evt', 134, 292, '<span class="cc2-tag" id="cc2-ts-evt-t"></span>', { w: 196, cls: 'cc2-evt gray hidden' }) +
      I('cc2-ts-card', 490, 46, '<div class="hd">Ravi’s trust in Lena</div>' +
        '<div class="cc2-mtr blue"><div class="cc2-ml"><b>head</b><span>cognitive</span><i id="cc2-ts-v0">' + TS_START[0] + '</i></div>' +
        '<div class="cc2-bar"><span id="cc2-ts-f0" style="width:' + TS_START[0] + '%"></span></div></div>' +
        '<div class="cc2-mtr green"><div class="cc2-ml"><b>heart</b><span>affective</span><i id="cc2-ts-v1">' + TS_START[1] + '</i></div>' +
        '<div class="cc2-bar"><span id="cc2-ts-f1" style="width:' + TS_START[1] + '%"></span></div></div>' +
        '<div class="cc2-sub">what happened</div>' +
        TS_EV.map(function (e, k) {
          var d = e[1] || e[2], t = d < 0 ? 'red' : e[1] ? 'blue' : 'green';
          return '<div class="cc2-log ' + t + ' hidden" id="cc2-ts-e' + k + '"><i>' + sgn(d) + '</i><b>' + (e[1] ? 'head' : 'heart') + '</b>' + e[0] + '</div>';
        }).join(''),
        { w: 290, cls: 'card gray hidden' }) +
      I('cc2-ts-tip', 20, 122, '<span class="chip green">✓ deliver small wins</span><span class="chip purple">✓ connect: time, meals</span>', { w: 196, cls: 'cc2-stack hidden' }) +
      moral('cc2-ts-moral', 'Deliver like a task person, connect like a relationship person'),
    steps: [
      { line: tsAt('Cognitive trust', '“I trust your work', 'Affective trust', '“I trust you as', '(Erin Meyer'), say: 'Trust comes in two kinds: from the <b>head</b> (“your work is good”) and from the <b>heart</b> (“I know you”).', run: function (a) {
        a.show('cc2-ts-lena cc2-ts-ravi cc2-ts-card cc2-ts-scale'); tsLv(a, 0);
      }, wait: 3200 },
      { line: tsAt('- Built by doing good', '- Reliable, on time', '- Quick to start'), say: 'In <b>task-based</b> cultures, trust grows from good work. Lena sends a solid draft, on time: the <b>head</b> meter rises.', run: function (a) {
        talk(a, 'cc2-ts-bl', 'Here’s the draft, as promised.');
        tsEvt(a, sgn(TS_EV[0][1]) + ' head · on time', 'blue');
        mood(a, 'cc2-ts-lena', 'hap'); tsLv(a, 1); tsLog(a, 0);
      }, wait: 3400 },
      { line: tsAt('- Built by time together', '- Slow to build', '- The work follows'), say: 'In <b>relationship-based</b> cultures, trust grows from time together. Ravi likes the draft, but still wonders who Lena <b>is</b>.', run: function (a) {
        a.hide('cc2-ts-bl cc2-ts-evt');
        talk(a, 'cc2-ts-br', 'Good draft. Thank you.');
        a.later(600, function () { talk(a, 'cc2-ts-tr', 'Good work… but I don’t really know her yet.'); });
      }, wait: 3400 },
      { line: tsAt('# When styles meet', '- Straight to business'), say: 'First video call. Lena jumps <b>straight to the agenda</b>. To Ravi, that can feel cold: the <b>heart</b> meter dips.', run: function (a) {
        a.hide('cc2-ts-br cc2-ts-tr'); mood(a, 'cc2-ts-lena', null);
        talk(a, 'cc2-ts-bl', 'Hi! Let’s go through the agenda.');
        a.later(600, function () { talk(a, 'cc2-ts-tr', 'Only business. A bit cold.'); mood(a, 'cc2-ts-ravi', 'sad'); });
        tsEvt(a, sgn(TS_EV[1][2]) + ' heart · no small talk', 'red'); tsLv(a, 2); tsLog(a, 1);
      }, wait: 3600 },
      { line: tsAt('- Long small talk'), say: 'Next call, Ravi opens with fifteen minutes about family and the weekend. Lena worries it is <b>wasted time</b>.', run: function (a) {
        a.hide('cc2-ts-bl cc2-ts-tr cc2-ts-evt'); mood(a, 'cc2-ts-ravi', 'hap');
        talk(a, 'cc2-ts-br', 'How was your weekend? My daughter…');
        a.later(600, function () { talk(a, 'cc2-ts-tl', 'We have a deadline…'); mood(a, 'cc2-ts-lena', 'sad'); });
      }, wait: 3400 },
      { line: tsAt('# If you are task-based', '- Make time to connect', '- Share a little', '- Don’t rush the first'), say: 'Lena adapts: a <b>virtual coffee</b>, no agenda, and she shares a little about herself. The <b>heart</b> meter climbs.', run: function (a) {
        a.hide('cc2-ts-tl cc2-ts-br'); mood(a, 'cc2-ts-lena', 'hap'); mood(a, 'cc2-ts-ravi', 'hap');
        talk(a, 'cc2-ts-bl', 'Coffee chat? No agenda today.');
        a.later(600, function () { talk(a, 'cc2-ts-br', 'I’d like that!'); });
        tsEvt(a, sgn(TS_EV[2][2]) + ' heart · coffee chat', 'green'); tsLv(a, 3); tsLog(a, 2);
      }, wait: 3600 },
      { line: tsAt('# Build both', '- Deliver like', '- Connect like'), say: 'She keeps <b>both</b> going: a bug fixed the same day (head), dinner on the site visit (heart).', run: function (a) {
        a.hide('cc2-ts-bl cc2-ts-br');
        tsEvt(a, sgn(TS_EV[3][1]) + ' head · fast fix', 'blue'); tsLv(a, 4); tsLog(a, 3);
        a.later(900, function () { tsEvt(a, sgn(TS_EV[4][2]) + ' heart · team dinner', 'green'); tsLv(a, 5); tsLog(a, 4); });
      }, wait: 3800 },
      { line: tsAt('# If you are relationship-based', '- Show results early', '- Directness is not', '- Expect less personal'), say: 'It works the other way too: <b>relationship-based</b> people can show results early and not read directness as rudeness.', run: function (a) {
        a.hide('cc2-ts-evt'); a.show('cc2-ts-tip'); a.flash('cc2-ts-tip');
        talk(a, 'cc2-ts-tr', 'Lena is direct because she respects my time.');
      }, wait: 3600 },
      { line: tsAt('(people vary'), say: 'Countries are only a starting point: <b>people vary</b>. Deliver like a task person, connect like a relationship person.', run: function (a) {
        a.hide('cc2-ts-tr'); a.show('cc2-ts-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Decision Styles ======================= */
  var dsCode = [
    '# Two ways to decide',
    'Consensual: the group agrees, then acts',
    'Top-down: one person decides, then all act',
    '(Erin Meyer, The Culture Map: Deciding scale)',
    '',
    '# Consensual',
    '- Nemawashi 根回し: talk 1:1 before the meeting',
    '- Ringi 稟議: a proposal circulates for approval',
    '- Slow to decide (a “big D” decision)',
    '- Then fast, aligned action; hard to change',
    '',
    '# Top-down',
    '- The boss decides, often after quick input',
    '- Fast to decide (a “small d” decision)',
    '- Decisions can be revisited as facts change',
    '',
    '# When styles meet',
    '- Consensual can look “slow, indecisive”',
    '- Top-down can look “pushy”',
    '- A changed decision can look unreliable',
    '',
    '# Agree how you decide',
    '- Who decides? Who is consulted?',
    '- By when? Is it final, or can it change?',
    '- Write it down; share before meetings',
    '',
    '# Remember',
    '- Neither style is better',
    '- Many teams mix them by topic'
  ];
  var dsAt = finder(dsCode, 'decision-styles');
  /* illustrative project, in weeks: [decide, act]. Same finish, different shape. */
  var DS_WEEKS = 10;
  var DS_CON = [6, 4], DS_TOP = [1, 9], DS_REV = [3, 5];
  if (DS_CON[0] + DS_CON[1] !== DS_WEEKS || DS_TOP[0] + DS_TOP[1] !== DS_WEEKS ||
      DS_REV.some(function (w) { return w <= DS_TOP[0] || w >= DS_WEEKS; })) throw new Error('decision-styles: data');
  var pct = function (w) { return (w / DS_WEEKS * 100) + '%'; };
  /* ringi route: Lisa drafts, Omar stamps, Haru (lead) stamps last */
  var DS_FX = [120, 210, 30];
  var dsDoc = function (a, k) { a.move('cc2-ds-doc', DS_FX[k] - 23, 158); };
  var dsStamp = function (a, n) { for (var k = 0; k < 3; k++) { if (k < n) a.add('cc2-ds-st' + k, 'cc2-on'); else a.rm('cc2-ds-st' + k, 'cc2-on'); } a.set('cc2-ds-stn', n + ' / 3'); };
  var CHECK = ['Who decides? Who is consulted?', 'By when is it decided?', 'Is it final, or can it change?', 'Written down, shared early'];
  S.push({
    level: 'mid', id: 'decision-styles', title: 'Decision Styles', pillar: 'Decisions', file: 'decision-styles.md',
    tag: '<b>Consensual</b> teams agree first and then move fast; <b>top-down</b> teams decide fast and adjust later. Agree how you will decide.',
    code: dsCode.join('\n'),
    html: svg(
      wire('cc2-ds-n0', 'M 152 252 Q 197 212 242 252', { cls: 'dashed cc2-nw', marker: 'none' }) +
      wire('cc2-ds-n1', 'M 152 252 Q 107 212 62 252', { cls: 'dashed cc2-nw', marker: 'none' })) +
      I('cc2-ds-zc', 20, 56, 'consensual · Haru’s team', { cls: 'cc2-tag amber hidden' }) +
      I('cc2-ds-zt', 296, 56, 'top-down · Dev’s team', { cls: 'cc2-tag purple hidden' }) +
      fig('cc2-ds-haru', 30, 262, 'Haru', 'team lead', 'amber cc2-mgr hidden') +
      fig('cc2-ds-lisa', 120, 262, 'Lisa', 'analyst', 'green hidden') +
      fig('cc2-ds-omar', 210, 262, 'Omar', 'engineer', 'blue hidden') +
      fig('cc2-ds-dev', 370, 262, 'Dev', 'director', 'purple cc2-mgr hidden') +
      I('cc2-ds-doc', DS_FX[0] - 23, 158, '<b>稟議 ringi</b><span>Plan B proposal</span><div class="cc2-stamps">' +
        [0, 1, 2].map(function (k) { return '<i id="cc2-ds-st' + k + '"></i>'; }).join('') + '<em id="cc2-ds-stn">0 / 3</em></div>', { w: 110, cls: 'cc2-doc amber hidden' }) +
      bub('cc2-ds-bh', 20, 186, 210, 'bl', 'amber') +
      bub('cc2-ds-bd', 250, 186, 200, 'br', 'purple') +
      I('cc2-ds-th', 20, 112, '', { w: 210, cls: 'cc2-bub cc2-th amber hidden' }) +
      I('cc2-ds-td', 250, 112, '', { w: 200, cls: 'cc2-bub cc2-th purple hidden' }) +
      I('cc2-ds-tl', 490, 46, '<div class="hd">same project, two shapes</div>' +
        '<div class="cc2-row"><b class="amber">consensual</b><div class="cc2-lane">' +
          '<span class="cc2-seg cc2-dec hidden" id="cc2-ds-c0" style="width:' + pct(DS_CON[0]) + '">decide</span>' +
          '<span class="cc2-seg cc2-act hidden" id="cc2-ds-c1" style="width:' + pct(DS_CON[1]) + '">act</span></div></div>' +
        '<div class="cc2-row"><b class="purple">top-down</b><div class="cc2-lane">' +
          '<span class="cc2-seg cc2-dec hidden" id="cc2-ds-t0" style="width:' + pct(DS_TOP[0]) + '"></span>' +
          '<span class="cc2-seg cc2-act hidden" id="cc2-ds-t1" style="width:' + pct(DS_TOP[1]) + '">act</span>' +
          DS_REV.map(function (w, k) { return '<i class="cc2-rev hidden" id="cc2-ds-r' + k + '" style="left:' + pct(w) + '">↻</i>'; }).join('') +
        '</div></div>' +
        '<div class="cc2-axis"><span>week 0</span><span>' + DS_WEEKS + ' weeks</span></div>' +
        '<div class="cc2-note" id="cc2-ds-nt">–</div>',
        { w: 290, cls: 'card gray hidden' }) +
      I('cc2-ds-ck', 490, 220, '<div class="hd">agree how you decide</div>' + CHECK.map(function (c, k) {
        return '<div class="cc2-ck green" id="cc2-ds-k' + k + '"><i>✓</i>' + c + '</div>';
      }).join(''), { w: 290, cls: 'card green hidden' }) +
      moral('cc2-ds-moral', 'Before you decide, agree how you will decide'),
    steps: [
      { line: dsAt('Consensual: the group', 'Top-down: one person', '(Erin Meyer'), say: 'Two ways to decide: <b>consensual</b> (the group agrees, then acts) and <b>top-down</b> (one person decides, then all act).', run: function (a) {
        a.show('cc2-ds-zc cc2-ds-zt cc2-ds-haru cc2-ds-lisa cc2-ds-omar cc2-ds-dev cc2-ds-tl');
        a.set('cc2-ds-nt', 'Haru’s team and Dev’s team start a joint project.');
      }, wait: 3200 },
      { line: dsAt('- Nemawashi'), say: 'Haru’s team works by consensus. Before any meeting, Lisa talks to each person <b>one-to-one</b>: <b>nemawashi</b>, “preparing the roots”.', run: function (a) {
        a.draw('cc2-ds-n0'); a.later(400, function () { a.draw('cc2-ds-n1'); });
        talk(a, 'cc2-ds-bh', 'Lisa: “Could I get your view on Plan B?”');
      }, wait: 3400 },
      { line: dsAt('- Ringi', '- Slow to decide'), say: 'Then a <b>ringi</b> proposal circulates: Omar stamps, and Haru stamps last. It takes <b>' + DS_CON[0] + ' weeks</b>, but everyone is on board.', run: function (a) {
        a.hide('cc2-ds-bh'); a.rm('cc2-ds-n0 cc2-ds-n1', 'drawn'); a.show('cc2-ds-doc');
        dsDoc(a, 0); dsStamp(a, 0);
        a.later(500, function () { dsDoc(a, 1); dsStamp(a, 1); });
        a.later(1000, function () { dsDoc(a, 2); dsStamp(a, 2); });
        a.later(1500, function () { dsStamp(a, 3); a.show('cc2-ds-c0'); a.flash('cc2-ds-c0'); a.set('cc2-ds-nt', 'Consensual: decided in week ' + DS_CON[0] + '.'); });
      }, wait: 3800 },
      { line: dsAt('- Then fast, aligned'), say: 'Once decided, action is <b>fast and aligned</b>: everyone already agreed. The decision is firm and hard to change.', run: function (a) {
        a.hide('cc2-ds-doc'); a.show('cc2-ds-c1'); a.flash('cc2-ds-c1');
        mood(a, 'cc2-ds-haru', 'hap'); mood(a, 'cc2-ds-lisa', 'hap'); mood(a, 'cc2-ds-omar', 'hap');
        a.set('cc2-ds-nt', 'Consensual: ' + DS_CON[1] + ' weeks of smooth action.');
      }, wait: 3200 },
      { line: dsAt('# Top-down', '- The boss decides', '- Fast to decide'), say: 'Dev’s team is <b>top-down</b>. Dev hears quick input and decides in the first meeting: week ' + DS_TOP[0] + '.', run: function (a) {
        talk(a, 'cc2-ds-bd', 'We go with Plan B. Start Monday.');
        a.show('cc2-ds-t0'); a.flash('cc2-ds-t0'); a.add('cc2-ds-dev', 'glow');
        a.set('cc2-ds-nt', 'Top-down: decided in week ' + DS_TOP[0] + '.');
      }, wait: 3200 },
      { line: dsAt('- Decisions can be revisited'), say: 'When new facts arrive, Dev <b>adjusts</b> the plan. Both teams finish in ' + DS_WEEKS + ' weeks: same result, different shape.', run: function (a) {
        a.rm('cc2-ds-dev', 'glow');
        talk(a, 'cc2-ds-bd', 'New data: switch to Plan C.');
        a.show('cc2-ds-t1'); a.flash('cc2-ds-t1');
        DS_REV.forEach(function (w, k) { a.later(300 + k * 300, function () { a.show('cc2-ds-r' + k); a.flash('cc2-ds-r' + k); }); });
        a.set('cc2-ds-nt', 'Both finish in ' + DS_WEEKS + ' weeks (illustrative).');
      }, wait: 3600 },
      { line: dsAt('# When styles meet', '- Consensual can look', '- Top-down can look', '- A changed decision'), say: 'In a joint meeting the styles clash. Dev wants a decision <b>today</b>; Haru must <b>check with the team</b>. Each misreads the other.', run: function (a) {
        talk(a, 'cc2-ds-bd', 'Can we decide today?');
        a.later(500, function () { talk(a, 'cc2-ds-bh', 'We need to check with the team first.'); });
        a.later(1000, function () {
          talk(a, 'cc2-ds-td', 'So slow. Why can’t they decide?'); talk(a, 'cc2-ds-th', 'So pushy. And he keeps changing plans.');
          mood(a, 'cc2-ds-haru', 'sad'); mood(a, 'cc2-ds-dev', 'sad');
        });
      }, wait: 4000 },
      { line: dsAt('# Agree how you decide', '- Who decides?', '- By when?', '- Write it down'), say: 'The fix: before deciding, agree <b>how</b> you will decide: who decides, who is consulted, by when, and whether it can change.', run: function (a) {
        a.hide('cc2-ds-bh cc2-ds-bd cc2-ds-th cc2-ds-td');
        mood(a, 'cc2-ds-haru', 'hap'); mood(a, 'cc2-ds-dev', 'hap');
        a.show('cc2-ds-ck');
        CHECK.forEach(function (c, k) { a.later(k * 300, function () { a.flash('cc2-ds-k' + k); }); });
      }, wait: 3800 },
      { line: dsAt('- Neither style', '- Many teams mix'), say: 'Neither style is better, and many teams mix them by topic. Before you decide, agree <b>how</b> you will decide.', run: function (a) {
        a.show('cc2-ds-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Time & Scheduling ======================= */
  var tmCode = [
    '# Two ways to see time',
    'Linear: one thing at a time, in order',
    'Flexible: many things at once, adapt',
    '(Erin Meyer, The Culture Map: Scheduling scale)',
    '',
    '# Linear-time habits',
    '- Plan, then follow the plan',
    '- Start and end on time',
    '- Interruptions feel disruptive',
    '',
    '# Flexible-time habits',
    '- The plan is a guide; adapt as things come',
    '- People and urgent needs come first',
    '- Several things in parallel is normal',
    '',
    '# The 10:00 meeting',
    '- Linear: 10:00 means 10:00',
    '- Flexible: about 10:00; urgent needs first',
    '- Agenda: a strict order vs a loose list',
    '',
    '# “By Friday”',
    '- Linear: a firm promise',
    '- Flexible: a target that may move',
    '- Ask: is it fixed or flexible?',
    '',
    '# Agree as a team',
    '- Define “on time” (e.g. within 2 minutes)',
    '- Mark deadlines: hard or soft',
    '- Flag delays early, not on the day',
    '- Keep a buffer for the unexpected',
    '',
    '# Both have strengths',
    '- Linear: predictable, easy to plan',
    '- Flexible: adaptable, responsive'
  ];
  var tmAt = finder(tmCode, 'time-styles');
  /* a morning 9:00-13:00 (240 min): [label key, start, minutes, tone]. Rows must tile 0..240 with no gaps. */
  var TM_DAY = 240;
  var TM_LIN = [['A', 0, 90, 'blue'], ['B', 90, 90, 'blue'], ['C', 180, 60, 'blue']];
  var TM_FLX = [['A', 0, 40, 'green'], ['!', 40, 30, 'amber'], ['B', 70, 50, 'green'], ['A', 120, 40, 'green'], ['C', 160, 50, 'green'], ['B', 210, 30, 'green']];
  var tiles = function (row) { var t = 0; return row.every(function (b) { var ok = b[1] === t; t += b[2]; return ok; }) && t === TM_DAY; };
  /* the 10:00 meeting agenda, minutes */
  var TM_AG = [['Status round', 10], ['Release plan', 20], ['Budget', 20], ['Next steps', 10]];
  var TM_AG_SUM = TM_AG.reduce(function (s, r) { return s + r[1]; }, 0);
  var TM_LATE = 7;
  if (!tiles(TM_LIN) || !tiles(TM_FLX) || TM_AG_SUM !== 60) throw new Error('time-styles: data');
  var gantt = function (p, row) {
    return row.map(function (b, k) {
      return '<span class="cc2-blk ' + b[3] + ' hidden" id="' + p + k + '" style="left:' + (b[1] / TM_DAY * 100) + '%;width:' + (b[2] / TM_DAY * 100) + '%">' + b[0] + '</span>';
    }).join('');
  };
  var tmRow = function (a, p, n) { for (var k = 0; k < n; k++) (function (k) { a.later(k * 220, function () { a.show(p + k); a.flash(p + k); }); })(k); };
  var tmAg = function (a, k) { for (var j = 0; j < TM_AG.length; j++) { if (j === k) a.add('cc2-tm-a' + j, 'cc2-on'); else a.rm('cc2-tm-a' + j, 'cc2-on'); } };
  var tmClock = function (a, t, c) { a.set('cc2-tm-clk-t', t); tone(a, 'cc2-tm-clk', c); };
  var mm = function (n) { return (n < 10 ? '0' : '') + n; };
  var AGREE = ['“On time” = within 2 minutes', 'Deadlines marked hard or soft', 'Flag delays early', 'Keep a buffer'];
  S.push({
    level: 'mid', id: 'time-styles', title: 'Time & Scheduling', pillar: 'Time', file: 'time-styles.md',
    tag: '<b>Linear</b> time: one thing at a time, on schedule. <b>Flexible</b> time: adapt as things come. Same words like “10:00” or “Friday” can mean different things.',
    code: tmCode.join('\n'),
    html:
      I('cc2-tm-clk', 170, 56, '<span class="cc2-clk"></span><b id="cc2-tm-clk-t">09:58</b>', { w: 120, cls: 'cc2-clock gray hidden' }) +
      fig('cc2-tm-mia', 60, 250, 'Mia', 'linear habits', 'blue hidden') +
      fig('cc2-tm-kir', 330, 250, 'Kiran', 'flexible habits', 'green hidden') +
      I('cc2-tm-tl', 20, 112, '', { w: 200, cls: 'cc2-bub cc2-th blue hidden' }) +
      I('cc2-tm-tr', 236, 112, '', { w: 216, cls: 'cc2-bub cc2-th green hidden' }) +
      bub('cc2-tm-bl', 20, 178, 200, 'bl', 'blue') +
      bub('cc2-tm-br', 236, 178, 200, 'br', 'green') +
      I('cc2-tm-tag', 150, 300, '', { w: 160, cls: 'cc2-evt gray hidden' }) +
      I('cc2-tm-gt', 490, 46, '<div class="hd">one morning, two styles</div>' +
        '<div class="cc2-row"><b class="blue">linear</b><div class="cc2-lane">' + gantt('cc2-tm-l', TM_LIN) + '</div></div>' +
        '<div class="cc2-row"><b class="green">flexible</b><div class="cc2-lane">' + gantt('cc2-tm-f', TM_FLX) + '</div></div>' +
        '<div class="cc2-axis"><span>9:00</span><span>11:00</span><span>13:00</span></div>',
        { w: 290, cls: 'card gray hidden' }) +
      I('cc2-tm-ag', 490, 222, '<div class="hd">10:00 meeting · agenda</div>' + TM_AG.map(function (r, k) {
        return '<div class="cc2-ag" id="cc2-tm-a' + k + '"><i>' + (k + 1) + '</i><span>' + r[0] + '</span><b>' + r[1] + ' min</b></div>';
      }).join('') + '<div class="cc2-ag cc2-tot"><i></i><span>total</span><b>' + TM_AG_SUM + ' min</b></div>', { w: 290, cls: 'card blue hidden' }) +
      I('cc2-tm-ok', 490, 222, '<div class="hd">team time agreement</div>' + AGREE.map(function (c, k) {
        return '<div class="cc2-ck green" id="cc2-tm-k' + k + '"><i>✓</i>' + c + '</div>';
      }).join(''), { w: 290, cls: 'card green hidden' }) +
      I('cc2-tm-str', 20, 160, '<span class="chip blue">linear: predictable</span> <span class="chip green">flexible: adaptable</span>', { w: 440, cls: 'hidden', style: 'text-align:center;' }) +
      moral('cc2-tm-moral', 'Say what “on time” and “by Friday” mean for your team'),
    steps: [
      { line: tmAt('Linear: one thing', 'Flexible: many things', '(Erin Meyer'), say: 'Two ways to see time: <b>linear</b> (one thing at a time, in order) and <b>flexible</b> (many things at once, adapting).', run: function (a) {
        a.show('cc2-tm-mia cc2-tm-kir cc2-tm-gt');
      }, wait: 3000 },
      { line: tmAt('- Plan, then follow', '- Start and end on time', '- Interruptions feel'), say: 'Mia works <b>linearly</b>: task A, then B, then C, each in its block. An interruption feels like a problem.', run: function (a) {
        tmRow(a, 'cc2-tm-l', TM_LIN.length); mood(a, 'cc2-tm-mia', 'hap');
        talk(a, 'cc2-tm-bl', 'A, then B, then C. Done by 13:00.');
      }, wait: 3200 },
      { line: tmAt('- The plan is a guide', '- People and urgent', '- Several things'), say: 'Kiran works <b>flexibly</b>: a client calls at 9:40, so Kiran helps first, then moves between tasks. All three still get done.', run: function (a) {
        a.hide('cc2-tm-bl'); tmRow(a, 'cc2-tm-f', TM_FLX.length); mood(a, 'cc2-tm-kir', 'hap');
        talk(a, 'cc2-tm-br', 'Client first! Then back to A, B, C.');
      }, wait: 3400 },
      { line: tmAt('# The 10:00 meeting', '- Linear: 10:00 means'), say: 'The 10:00 meeting. Mia joins at 09:58 with a <b>' + TM_AG_SUM + '-minute</b> agenda. Kiran is still with a client.', run: function (a) {
        a.hide('cc2-tm-br'); mood(a, 'cc2-tm-kir', null); mood(a, 'cc2-tm-mia', null);
        a.show('cc2-tm-clk cc2-tm-ag'); tmClock(a, '09:58', 'blue'); tmAg(a, -1);
        a.add('cc2-tm-kir', 'cc2-away');
        a.later(700, function () { tmClock(a, '10:' + mm(TM_LATE - 2), 'amber'); talk(a, 'cc2-tm-tl', 'It’s past 10:00. Where is Kiran?'); mood(a, 'cc2-tm-mia', 'sad'); });
      }, wait: 3600 },
      { line: tmAt('- Flexible: about 10:00'), say: 'Kiran joins at 10:' + mm(TM_LATE) + ': “a client needed me.” To Kiran that was the <b>right priority</b>; to Mia it feels <b>disrespectful</b>.', run: function (a) {
        a.rm('cc2-tm-kir', 'cc2-away'); tmClock(a, '10:' + mm(TM_LATE), 'red');
        talk(a, 'cc2-tm-br', 'Sorry! A client needed me.');
        a.later(600, function () { talk(a, 'cc2-tm-tr', 'Helping the client mattered more.'); });
      }, wait: 3600 },
      { line: tmAt('- Agenda: a strict order'), say: 'Kiran jumps to the <b>budget</b> (item 3) while Mia is on item 1. For Mia the agenda is an order; for Kiran it is a loose list.', run: function (a) {
        a.hide('cc2-tm-tl cc2-tm-tr'); tmClock(a, '10:12', 'gray');
        tmAg(a, 0);
        a.later(500, function () { talk(a, 'cc2-tm-br', 'Quick one on the budget…'); tmAg(a, 2); a.flash('cc2-tm-a2', 'shake'); });
        a.later(900, function () { talk(a, 'cc2-tm-bl', 'We’re still on item 1.'); });
      }, wait: 3600 },
      { line: tmAt('# “By Friday”', '- Linear: a firm', '- Flexible: a target', '- Ask: is it fixed'), say: '“Can you send it <b>by Friday</b>?” “Sure!” Mia hears a <b>promise</b>; Kiran means a <b>target</b>. Ask: is it fixed or flexible?', run: function (a) {
        a.hide('cc2-tm-clk'); tmAg(a, -1); mood(a, 'cc2-tm-mia', null);
        talk(a, 'cc2-tm-bl', 'Can you send it by Friday?');
        a.later(500, function () { talk(a, 'cc2-tm-br', 'Sure!'); });
        a.later(900, function () { talk(a, 'cc2-tm-tl', 'Friday = a promise.'); talk(a, 'cc2-tm-tr', 'Friday = a target.'); });
        a.later(1200, function () { a.show('cc2-tm-tag'); a.text('cc2-tm-tag', '<span class="cc2-tag">fixed or flexible?</span>'); tone(a, 'cc2-tm-tag', 'amber'); a.flash('cc2-tm-tag'); });
      }, wait: 3800 },
      { line: tmAt('# Agree as a team', '- Define “on time”', '- Mark deadlines', '- Flag delays', '- Keep a buffer'), say: 'The fix is a short <b>team agreement</b>: what “on time” means, which deadlines are hard, and flagging delays early.', run: function (a) {
        a.hide('cc2-tm-bl cc2-tm-br cc2-tm-tl cc2-tm-tr cc2-tm-tag cc2-tm-ag'); a.show('cc2-tm-ok');
        mood(a, 'cc2-tm-mia', 'hap'); mood(a, 'cc2-tm-kir', 'hap');
        AGREE.forEach(function (c, k) { a.later(k * 300, function () { a.flash('cc2-tm-k' + k); }); });
      }, wait: 3800 },
      { line: tmAt('# Both have strengths', '- Linear: predictable', '- Flexible: adaptable'), say: 'Both have strengths: linear is <b>predictable</b>, flexible is <b>adaptable</b>. Say what your time words mean.', run: function (a) {
        a.show('cc2-tm-str cc2-tm-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'trust-styles': {
      facts: [
        ['Cognitive trust', 'confidence in someone’s skill and reliability: “from the head”'],
        ['Affective trust', 'closeness and care for the person: “from the heart”'],
        ['Trusting scale', 'Erin Meyer’s Culture Map places cultures from task-based to relationship-based; e.g. the US and Denmark often lean task-based, India, China and Brazil often relationship-based'],
        ['Peach and coconut', 'a common image: some cultures are friendly at once but slow to get close (peach); others are reserved at first but warm once you are in (coconut)'],
        ['Mixed at work', 'in relationship-based settings, business and personal trust are often hard to separate']
      ],
      pitfalls: [
        'Skipping all small talk to “save time” with a relationship-based partner.',
        'Reading a task-based colleague’s directness or quick goodbye as a lack of interest.',
        'Thinking one dinner is enough: affective trust grows over repeated contact.',
        'Using country averages to judge one person; individuals vary widely.'
      ],
      uses: [
        'Kicking off a project with a new offshore or client team.',
        'Planning a site visit: leave time for meals, not only meetings.',
        'Remote teams: short, regular “no agenda” coffee calls.',
        'Rebuilding trust after a mistake: fix it fast (head) and talk openly (heart).'
      ],
      interview: [
        { q: 'You are task-based and starting work with a relationship-based partner. What do you change?', a: 'Keep delivering reliably, but invest time in the relationship: open calls with personal talk, share a little about yourself, accept meal invitations, and don’t rush the first meeting.' },
        { q: 'Why can relationship-based trust survive problems better?', a: 'It rests on knowing and caring about the person, not only on the last result, so one late delivery does not erase it. It takes longer to build for the same reason.' }
      ]
    },
    'decision-styles': {
      facts: [
        ['Deciding scale', 'Erin Meyer’s scale from consensual to top-down; e.g. Japan and Sweden often consensual, India and China often top-down, the US often in between'],
        ['Nemawashi 根回し', '“preparing the roots”: quiet one-to-one talks to build agreement before a formal meeting'],
        ['Ringi 稟議', 'a written proposal that circulates and collects approval stamps (hanko), usually ending with senior people'],
        ['Big D / small d', 'a consensual decision is slow but firm (big D); a top-down decision is fast and can be changed (small d)'],
        ['Hidden mix', 'many top-down cultures still consult informally; many consensual cultures have a clear final approver']
      ],
      pitfalls: [
        'Pushing a consensual team to “just decide in this meeting”.',
        'Assuming a top-down boss’s decision is final forever, then feeling betrayed when it changes.',
        'Treating silence or “we will check” as agreement.',
        'Waiting for everyone’s approval in a team where the boss expects to decide alone.'
      ],
      uses: [
        'Joint projects between head office and an overseas team.',
        'Writing a RACI or decision log at project kick-off.',
        'Planning the timeline: add time for consultation where it is the norm.',
        'Sending proposals early so people can prepare (nemawashi by email).'
      ],
      interview: [
        { q: 'A partner team keeps saying “we need to check internally”. What do you do?', a: 'Accept it as their process. Ask who is involved and by when they expect a decision, send material early, and offer to answer questions one-to-one. Plan the schedule around it.' },
        { q: 'How do you avoid decision-style clashes in a mixed team?', a: 'Agree the decision process up front: who decides, who is consulted, the deadline, and whether a decision can be revisited. Write it down and share it.' }
      ]
    },
    'time-styles': {
      facts: [
        ['Scheduling scale', 'Erin Meyer’s scale from linear-time to flexible-time; e.g. Germany, Switzerland and Japan often linear, India, Brazil and Nigeria often flexible'],
        ['Monochronic / polychronic', 'Edward T. Hall’s older terms for doing one thing at a time vs many things at once'],
        ['Linear strength', 'predictable plans, reliable meetings, easy coordination across many people'],
        ['Flexible strength', 'quick response to change, people and urgent needs handled first'],
        ['Context matters', 'the same person may be linear at work and flexible at home, or strict with clients and relaxed in-house']
      ],
      pitfalls: [
        'Assuming “by Friday” means the same thing to everyone.',
        'Reading lateness as disrespect without asking what happened.',
        'Sticking to the agenda so rigidly that an urgent issue gets no time.',
        'Leaving no buffer in a plan that depends on flexible-time partners.'
      ],
      uses: [
        'Setting meeting rules for a multi-country team.',
        'Project plans: marking hard deadlines vs targets.',
        'Status updates: asking for early warning of slips.',
        'Client work where some partners keep strict schedules and others adapt.'
      ],
      interview: [
        { q: 'Your teammate often joins meetings 5–10 minutes late. What do you do?', a: 'Ask privately and without blame what gets in the way, explain why punctuality matters for this meeting, and agree a team rule (e.g. join within 2 minutes, or message if late).' },
        { q: 'How do you make a deadline clear across cultures?', a: 'State the date and time zone, say whether it is hard or a target and why, and ask the person to flag any risk early rather than on the day.' }
      ]
    }
  });
})();
