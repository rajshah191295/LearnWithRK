/* Industrial IoT & Smart Factory track: Real-world lessons (level 'pro'): a client project from pilot to five
 * plants, a data incident (OEE above 100%), and how smart factory projects run in Japan.
 * Uses window.SMF from core.js. Classes and ids start with smf13- … smf15- (CSS: realworld.css).
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * People, companies and figures are fictional examples (Kitaura Kogyo and Minato Systems are not real companies). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var SMF = window.SMF;
  var tone = SMF.tone, moral = SMF.moral, node = SMF.node, num = SMF.num, pct = SMF.pct, mil = SMF.mil, near = SMF.near;
  var S = [];

  /* ======================= 13. Client Case: From Pilot to Five Plants ======================= */
  var pcL = [
    '# Client Case: From Pilot to Five Plants',
    'Kitaura Kogyo: 5 plants, 20 press lines, and a president who wants “a smart factory”',
    'The system integrator: Minato Systems',
    '',
    '# 1. Pick one problem',
    '- Interviews on the genba: minor stops on the press lines are the biggest loss',
    '- Goal: OEE on press line 1 from 72% to 78% in 6 months',
    '',
    '# 2. A small pilot (3 months, ¥12M)',
    '- 2 presses, 1 edge gateway, an OEE screen at the line',
    '- A 10-minute stand-up each morning on yesterday’s top 3 stops',
    '',
    '# 3. Measure honestly',
    '- Baseline 72% from signals, not from the paper log',
    '- Month 1: 74% · month 2: 76% · month 3: 77%',
    '',
    '# 4. Put a value on it',
    '- 1 OEE point on one line = ¥1.5M a year (agreed with finance)',
    '- Pilot line: +5 points = ¥7.5M a year',
    '',
    '# 5. Scale with a template',
    '- Same tag names, state rules and screens on every line',
    '- 20 lines × ¥4M = ¥80M',
    '- Expected: 20 lines × 5 points × ¥1.5M = ¥150M a year',
    '- Payback: ¥80M ÷ ¥150M × 12 = 6.4 months',
    '',
    '# What made it work',
    '- The line leader owned the target, not the IT team',
    '- Kaizen fixed the stops; the software only showed them',
    '',
    '# Why many pilots stall',
    '- No baseline, no owner, a one-off build nobody can copy'
  ];
  var pcAt = SMF.finder(pcL, 'smf-pilot-case');
  var BASE = 72, MONTHS = [74, 76, 77], TARGET = 78, VPT = 1500000, PILOT = 12000000, PLANTS = [6, 4, 4, 3, 3], PER_LINE = 4000000;
  var GAINPT = MONTHS[2] - BASE, LINES = PLANTS.reduce(function (s, n) { return s + n; }, 0);
  var PGAIN = GAINPT * VPT, ROLL = LINES * PER_LINE, EXP = LINES * GAINPT * VPT, PAYB = ROLL / EXP * 12;
  if (GAINPT !== 5 || LINES !== 20 || PGAIN !== 7500000 || ROLL !== 80000000 || EXP !== 150000000 || !near(PAYB, 6.4))
    throw new Error('smf-pilot-case: data drifted');
  var PH = ['1 · Problem', '2 · Pilot', '3 · Measure', '4 · Value', '5 · Scale'];
  var OEEV = [BASE].concat(MONTHS), OEEL = ['Base', 'M1', 'M2', 'M3'];
  var oh = function (v) { return ((v - 60) / 20 * 100).toFixed(0) + 'px'; };
  var plantHtml = '', li = 0;
  PLANTS.forEach(function (n, p) {
    var d = ''; for (var k = 0; k < n; k++) { d += '<i id="smf13-l' + li + '"></i>'; li++; }
    plantHtml += '<div class="smf13-pl"><small>Plant ' + (p + 1) + '</small><span>' + d + '</span></div>';
  });
  var ALL_LINES = []; for (var q = 0; q < LINES; q++) ALL_LINES.push('smf13-l' + q);
  var cf = function (k, label, val) { return '<div class="field hidden" id="smf13-f' + k + '"><i>' + label + '</i><b>' + val + '</b></div>'; };
  var phase = function (a, n) { for (var k = 0; k < PH.length; k++) tone(a, 'smf13-p' + k, k < n ? 'green' : 'gray'); };
  S.push({
    level: 'pro', id: 'smf-pilot-case', title: 'Client Case: From Pilot to Five Plants', pillar: 'Client project', file: 'pilot-case.md',
    tag: 'Start with <b>one loss</b>, prove it with honest numbers, put a yen value on it, then scale a <b>template</b>.',
    code: pcL.join('\n'),
    html:
      PH.map(function (p, k) { return node('smf13-p' + k, 20 + k * 152, 10, p, '', 140, 'gray'); }).join('') +
      I('smf13-oee', 20, 64, '<div class="hd">Press line 1 · OEE</div><div class="smf13-ch">' +
        '<b class="smf13-tg hidden" id="smf13-tg" style="bottom:' + oh(TARGET) + '"><em>target ' + TARGET + '%</em></b>' +
        OEEV.map(function (v, k) {
          return '<div class="smf13-col"><span class="smf13-bv" id="smf13-v' + k + '"></span><i class="smf13-b" id="smf13-b' + k + '"></i><small>' + OEEL[k] + '</small></div>';
        }).join('') + '</div><div class="smf-cap">axis starts at 60%</div>', { w: 280, cls: 'card blue hidden' }) +
      I('smf13-case', 320, 64, '<div class="hd">The business case (example figures)</div><div class="smf13-grid">' +
        cf(0, 'Pilot cost', mil(PILOT)) + cf(1, 'Value of 1 point', mil(VPT) + '/yr') + cf(2, 'Pilot line gain', mil(PGAIN) + '/yr') +
        cf(3, 'Roll-out, 20 lines', mil(ROLL)) + cf(4, 'Expected gain', mil(EXP) + '/yr') + cf(5, 'Payback', PAYB.toFixed(1) + ' months') + '</div>',
        { w: 460, cls: 'card amber hidden' }) +
      I('smf13-work', 320, 212, '<div class="hd">What made it work</div><div class="smf-chips"><span class="chip green">The line leader owned the target</span>' +
        '<span class="chip green">Kaizen fixed the stops</span></div>', { w: 460, cls: 'card green hidden' }) +
      I('smf13-stall', 320, 212, '<div class="hd">Why many pilots stall</div><div class="smf-chips"><span class="chip red">No baseline</span>' +
        '<span class="chip red">No owner</span><span class="chip red">A one-off build</span></div>', { w: 460, cls: 'card red hidden' }) +
      I('smf13-plants', 20, 294, '<div class="hd">Kitaura Kogyo · 20 press lines</div><div class="smf13-pls">' + plantHtml + '</div>', { w: 760, cls: 'card gray hidden' }) +
      moral('smf13-moral', 'One loss, honest numbers, a copyable template'),
    steps: [
      { line: pcAt('# Client Case: From Pilot to Five Plants', 'Kitaura Kogyo: 5 plants, 20 press lines, and a president who wants “a smart factory”', 'The system integrator: Minato Systems'),
        say: 'Kitaura Kogyo has 5 plants and 20 press lines. The president wants “a <b>smart factory</b>”. The integrator Minato Systems gets the job.',
        run: function (a) { a.show('smf13-p0 smf13-p1 smf13-p2 smf13-p3 smf13-p4 smf13-plants'); }, wait: 3800 },
      { line: pcAt('# 1. Pick one problem', '- Interviews on the genba: minor stops on the press lines are the biggest loss', '- Goal: OEE on press line 1 from 72% to 78% in 6 months'),
        say: 'Minato does not start with technology. Interviews on the shop floor find the biggest loss: <b>minor stops</b>. Goal: OEE from 72% to 78%.',
        run: function (a) {
          phase(a, 1); a.show('smf13-oee smf13-tg');
          a.css('smf13-b0', 'height', oh(BASE)); a.text('smf13-v0', BASE + '%');
        }, wait: 4200 },
      { line: pcAt('# 2. A small pilot (3 months, ¥12M)', '- 2 presses, 1 edge gateway, an OEE screen at the line', '- A 10-minute stand-up each morning on yesterday’s top 3 stops'),
        say: 'A <b>3-month pilot</b> on one line: 2 presses, an edge gateway and an OEE screen. Each morning, 10 minutes on yesterday’s top 3 stops.',
        run: function (a) { phase(a, 2); a.add('smf13-l0', 'smf13-on'); a.flash('smf13-l0'); }, wait: 4200 },
      { line: pcAt('# 3. Measure honestly', '- Baseline 72% from signals, not from the paper log', '- Month 1: 74% · month 2: 76% · month 3: 77%'),
        say: 'The baseline came from <b>signals</b>, not the paper log, so the gains are real: 74%, 76%, then <b>77%</b>, close to the target.',
        run: function (a) {
          phase(a, 3);
          MONTHS.forEach(function (v, k) { a.later(400 * k, function () { a.css('smf13-b' + (k + 1), 'height', oh(v)); a.text('smf13-v' + (k + 1), v + '%'); }); });
        }, wait: 4200 },
      { line: pcAt('# 4. Put a value on it', '- 1 OEE point on one line = ¥1.5M a year (agreed with finance)', '- Pilot line: +5 points = ¥7.5M a year'),
        say: 'Finance agrees that one OEE point on one line is worth <b>¥1.5M a year</b>. The pilot’s +5 points: ¥7.5M a year, from a ¥12M pilot.',
        run: function (a) { phase(a, 4); a.show('smf13-case smf13-f0 smf13-f1 smf13-f2'); }, wait: 4200 },
      { line: pcAt('# 5. Scale with a template', '- Same tag names, state rules and screens on every line', '- 20 lines × ¥4M = ¥80M'),
        say: 'To scale, Minato builds a <b>template</b>: the same tag names, state rules and screens everywhere. That cuts the cost to ¥4M a line.',
        run: function (a) {
          phase(a, 5); a.show('smf13-f3');
          ALL_LINES.forEach(function (id, k) { a.later(60 * k, function () { a.add(id, 'smf13-on'); }); });
        }, wait: 4200 },
      { line: pcAt('- Expected: 20 lines × 5 points × ¥1.5M = ¥150M a year', '- Payback: ¥80M ÷ ¥150M × 12 = 6.4 months'),
        say: 'If every line gains 5 points, that is <b>¥150M a year</b> for ¥80M. Payback in about <b>6.4 months</b>: an easy approval.',
        run: function (a) { a.show('smf13-f4 smf13-f5'); a.flash('smf13-f5'); }, wait: 4000 },
      { line: pcAt('# What made it work', '- The line leader owned the target, not the IT team', '- Kaizen fixed the stops; the software only showed them'),
        say: 'What made it work: the <b>line leader</b> owned the target, and the stops were fixed by kaizen. The software only made them visible.',
        run: function (a) { a.show('smf13-work'); }, wait: 4000 },
      { line: pcAt('# Why many pilots stall', '- No baseline, no owner, a one-off build nobody can copy'),
        say: 'Many pilots <b>stall</b>: no baseline to prove gains, no owner on the line, and a one-off build that cannot be copied to the next plant.',
        run: function (a) { a.hide('smf13-work'); a.show('smf13-stall'); }, wait: 4000 },
      { line: pcAt('# 1. Pick one problem'),
        say: 'Sell the <b>result</b>, not the platform: one loss, honest numbers, a yen value, then a template that copies.',
        run: function (a) { a.show('smf13-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 14. Incident: OEE Says 104% ======================= */
  var inL = [
    '# Incident: OEE Says 104%',
    'Monday 08:10: the plant manager calls; press 5 shows OEE 104%',
    '',
    '# Triage',
    '- OEE above 100% is impossible: a data problem, not a miracle',
    '- Freeze the report and tell its users the number is wrong',
    '',
    '# Find the change',
    '- Saturday: a contractor updated the PLC program on press 5',
    '- The count rung now fires at clamp and again at eject',
    '- Every stroke counts twice: parts and rejects both doubled',
    '',
    '# Let the factors speak',
    '- Availability 66.7% · Performance 160% · Quality 97.5%',
    '- Performance above 100% points straight at the counter',
    '',
    '# Fix and correct',
    '- Restore the rung; halve the counts since Saturday, marked as corrected',
    '- Real shift: 480 parts, 12 rejects → OEE 52%',
    '',
    '# Stop it happening again',
    '- Alert when any OEE factor goes above 100%',
    '- PLC changes go through change control, and the IIoT team is told',
    '- A tag contract: what each tag means and who may change it',
    '',
    '# Blameless review',
    '- Ask what let it happen, not who did it'
  ];
  var inAt = SMF.finder(inL, 'smf-data-incident');
  var IPLAN = 450, IRUN = 300, ICYC = 0.5, ICNT = 480, IREJ = 12;
  var f3 = function (cnt, rej) { var av = IRUN / IPLAN, pf = ICYC * cnt / IRUN, ql = (cnt - rej) / cnt; return [av, pf, ql, av * pf * ql]; };
  var REALF = f3(ICNT, IREJ), BADF = f3(2 * ICNT, 2 * IREJ);
  if (pct(REALF[0]) !== '66.7%' || !near(REALF[1], 0.8) || !near(REALF[2], 0.975) || !near(REALF[3], 0.52) ||
      !near(BADF[1], 1.6) || !near(BADF[3], 1.04)) throw new Error('smf-data-incident: data drifted');
  var TLN = [['Sat 14:00', 'PLC changed'], ['Mon 08:10', 'The call'], ['08:30', 'Report frozen'], ['10:00', 'Root cause'], ['12:00', 'Fixed']];
  var ticks = function (id, n) { var t = ''; for (var k = 0; k < n; k++) t += '<i class="' + (k % 2 ? 'smf14-x' : '') + '"></i>'; return '<span class="smf14-tk" id="' + id + '">' + t + '</span>'; };
  var setF = function (a, f) {
    ['a', 'p', 'q'].forEach(function (n, k) {
      a.css('smf14-' + n + '-f', 'width', Math.min(100, f[k] * 100).toFixed(1) + '%'); a.text('smf14-' + n + '-v', pct(f[k], f[k] > 1 ? 0 : 1));
      a.rm('smf14-' + n + '-f', 'red'); if (f[k] > 1) a.add('smf14-' + n + '-f', 'red');
    });
  };
  S.push({
    level: 'pro', id: 'smf-data-incident', title: 'Incident: OEE Says 104%', pillar: 'Incident', file: 'data-incident.md',
    tag: 'An impossible number is a <b>data incident</b>: freeze it, find the change, fix the data, and add guardrails.',
    code: inL.join('\n'),
    html:
      TLN.map(function (t, k) { return node('smf14-t' + k, 20 + k * 152, 10, t[0], t[1], 140, 'gray'); }).join('') +
      I('smf14-dash', 20, 76, '<div class="hd">Press 5 · OEE, Monday report</div><div class="smf-big" id="smf14-n" style="--c:var(--red)">104%</div>' +
        SMF.bar('smf14-a', 'Availability', 'blue', 96) + SMF.bar('smf14-p', 'Performance', 'purple', 96) + SMF.bar('smf14-q', 'Quality', 'green', 96),
        { w: 360, cls: 'card red hidden' }) +
      I('smf14-frz', 250, 90, 'FROZEN', { cls: 'smf14-stamp hidden' }) +
      I('smf14-rung', 400, 76, '<div class="hd">Count logic on press 5</div>' +
        '<div class="smf14-row"><small>Strokes</small>' + ticks('smf14-st', 16) + '</div>' +
        '<div class="smf14-row"><small>Counted</small>' + ticks('smf14-ct', 16) + '</div>' +
        '<div class="smf-txt" id="smf14-why">Before: count at eject only</div>', { w: 380, cls: 'card gray hidden' }) +
      I('smf14-guard', 20, 248, '<div class="hd">Guardrails</div>' +
        '<div class="field hidden" id="smf14-g0"><i>Alert if any OEE factor is above 100%</i></div>' +
        '<div class="field hidden" id="smf14-g1"><i>PLC change control tells the IIoT team</i></div>' +
        '<div class="field hidden" id="smf14-g2"><i>Tag contract: meaning and owner</i></div>', { w: 470, cls: 'card green hidden' }) +
      I('smf14-bl', 510, 248, '<div class="hd">Blameless review</div><div class="smf-txt">Ask <b>what</b> let it happen, not <b>who</b> did it. The contractor followed the process that existed.</div>',
        { w: 270, cls: 'card purple hidden' }) +
      moral('smf14-moral', 'Impossible numbers are incidents: freeze, trace, fix, guard'),
    steps: [
      { line: inAt('# Incident: OEE Says 104%', 'Monday 08:10: the plant manager calls; press 5 shows OEE 104%'),
        say: 'Monday, 08:10. The plant manager calls, delighted: press 5 shows <b>OEE 104%</b> for Saturday’s shift.',
        run: function (a) { a.show('smf14-t1 smf14-dash'); tone(a, 'smf14-t1', 'red'); }, wait: 3600 },
      { line: inAt('# Triage', '- OEE above 100% is impossible: a data problem, not a miracle', '- Freeze the report and tell its users the number is wrong'),
        say: 'OEE cannot pass 100%, so this is a <b>data incident</b>. First, freeze the report and tell its users the number is wrong.',
        run: function (a) { a.show('smf14-t2 smf14-frz'); tone(a, 'smf14-t2', 'amber'); }, wait: 4000 },
      { line: inAt('# Find the change', '- Saturday: a contractor updated the PLC program on press 5', '- The count rung now fires at clamp and again at eject'),
        say: 'What changed? On <b>Saturday</b> a contractor updated the PLC program. The counting rung now fires at clamp and again at eject.',
        run: function (a) { a.show('smf14-t0 smf14-rung'); tone(a, 'smf14-t0', 'red'); a.text('smf14-why', 'Since Saturday: count at clamp and at eject'); }, wait: 4200 },
      { line: inAt('- Every stroke counts twice: parts and rejects both doubled'),
        say: 'So every stroke counts <b>twice</b>. Both the part counter and the reject counter doubled.',
        run: function (a) { a.add('smf14-ct', 'smf14-dbl'); a.flash('smf14-ct'); }, wait: 3800 },
      { line: inAt('# Let the factors speak', '- Availability 66.7% · Performance 160% · Quality 97.5%', '- Performance above 100% points straight at the counter'),
        say: 'The three factors give it away: availability and quality look normal, but <b>performance 160%</b> means more parts than the press can make.',
        run: function (a) { setF(a, BADF); a.show('smf14-t3'); tone(a, 'smf14-t3', 'green'); a.flash('smf14-p'); }, wait: 4400 },
      { line: inAt('# Fix and correct', '- Restore the rung; halve the counts since Saturday, marked as corrected', '- Real shift: 480 parts, 12 rejects → OEE 52%'),
        say: 'Restore the rung, halve the counts since Saturday and <b>mark them as corrected</b>. The real shift: 480 parts, OEE <b>52%</b>, a bad day.',
        run: function (a) {
          setF(a, REALF); a.set('smf14-n', pct(REALF[3], 0)); a.hide('smf14-frz'); a.rm('smf14-ct', 'smf14-dbl');
          a.text('smf14-why', 'Fixed: count at eject only'); a.show('smf14-t4'); tone(a, 'smf14-t4', 'green'); tone(a, 'smf14-dash', 'blue');
        }, wait: 4400 },
      { line: inAt('# Stop it happening again', '- Alert when any OEE factor goes above 100%'),
        say: 'Now stop it happening again. A <b>guardrail</b> alerts when any OEE factor goes above 100%, before a manager sees it.',
        run: function (a) { a.show('smf14-guard smf14-g0'); }, wait: 3800 },
      { line: inAt('- PLC changes go through change control, and the IIoT team is told', '- A tag contract: what each tag means and who may change it'),
        say: 'PLC changes go through <b>change control</b> that also tells the IIoT team, and a tag contract says what each tag means and who owns it.',
        run: function (a) { a.show('smf14-g1 smf14-g2'); }, wait: 4200 },
      { line: inAt('# Blameless review', '- Ask what let it happen, not who did it'),
        say: 'The review is <b>blameless</b>: the contractor followed the process that existed. The process had a gap, so fix the process.',
        run: function (a) { a.show('smf14-bl'); }, wait: 4000 },
      { line: inAt('- OEE above 100% is impossible: a data problem, not a miracle'),
        say: 'When a number looks too good, treat it like an outage: <b>freeze, trace, fix, guard</b>.',
        run: function (a) { a.show('smf14-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 15. The Japan Market ======================= */
  var jpL = [
    '# The Japan Market: Monozukuri Meets IIoT',
    'How smart factory projects really run in Japan',
    '',
    '# Strengths to build on',
    '- Monozukuri (ものづくり): pride in making things well',
    '- Kaizen and genba: improve daily, decide where the work happens',
    '- Strong automation makers and machine builders at home',
    '',
    '# The pressures',
    '- Fewer workers: veterans retire and young hires are scarce',
    '- Kitaura press shop: 9 of 22 skilled setters are over 60',
    '- Skill transfer (技能伝承): capture veterans’ know-how as data',
    '- Most suppliers are small firms with tiny IT teams',
    '',
    '# How projects are bought',
    '- Often through an SIer or the machine builder',
    '- Nemawashi first: talk to each stakeholder one by one',
    '- Then a ringi: the proposal collects approval stamps up the line',
    '- A PoC is expected first; beware endless PoCs that never scale',
    '',
    '# What works on the genba',
    '- Start from a problem the line leader names',
    '- Simple screens in Japanese, at the line, for operators too',
    '',
    '# Words you will hear',
    '- 見える化 mieruka · チョコ停 choko-tei · 段取り替え dandori-gae · 稼働率 kadō-ritsu'
  ];
  var jpAt = SMF.finder(jpL, 'smf-japan-market');
  var SETTERS = 22, OVER60 = 9;
  if (pct(OVER60 / SETTERS, 0) !== '41%') throw new Error('smf-japan-market: data drifted');
  var it = function (id, title, sub) { return '<div class="smf15-it hidden" id="' + id + '"><b>' + title + '</b><span>' + sub + '</span></div>'; };
  var RINGI = [['課長', 'Section chief'], ['部長', 'Department head'], ['工場長', 'Plant manager'], ['役員', 'Executive']];
  var WORDS = [['見える化', 'mieruka', 'Making problems visible'], ['チョコ停', 'choko-tei', 'Minor stops'],
    ['段取り替え', 'dandori-gae', 'Changeover'], ['稼働率', 'kadō-ritsu', 'Operating rate']];
  S.push({
    level: 'pro', id: 'smf-japan-market', title: 'The Japan Market: Monozukuri Meets IIoT', pillar: 'Japan market', file: 'japan-market.md',
    tag: 'Build on <b>kaizen and the genba</b>, answer the labour shortage, and win consensus through <b>nemawashi and ringi</b>.',
    code: jpL.join('\n'),
    html:
      I('smf15-str', 20, 10, '<div class="hd">Strengths</div>' + it('smf15-s0', 'Monozukuri', 'Pride in making things well') +
        it('smf15-s1', 'Kaizen and genba', 'Improve daily, where the work happens') + it('smf15-s2', 'Makers at home', 'Automation makers and machine builders'),
        { w: 240, cls: 'card green hidden' }) +
      I('smf15-pr', 280, 10, '<div class="hd">Pressures</div>' + SMF.bar('smf15-b', '60+', 'red', 30) +
        '<div class="smf-cap" id="smf15-bc">9 of 22 skilled setters are over 60</div>' +
        it('smf15-p0', 'Skill transfer', 'Capture know-how as data') + it('smf15-p1', 'Small suppliers', 'Tiny IT teams'),
        { w: 240, cls: 'card red hidden' }) +
      I('smf15-buy', 540, 10, '<div class="hd">How projects are bought</div>' +
        '<div class="smf15-via">Via an SIer or the machine builder</div>' +
        '<div class="smf15-nm hidden" id="smf15-nm">Nemawashi: one by one, first</div>' +
        RINGI.map(function (r, k) { return '<div class="smf15-rg hidden" id="smf15-r' + k + '"><span>' + r[0] + ' · ' + r[1] + '</span><b id="smf15-k' + k + '">承認</b></div>'; }).join('') +
        '<div class="smf-chips hidden" id="smf15-poc" style="margin-top:6px"><span class="chip amber">PoC first, then scale</span></div>',
        { w: 240, cls: 'card blue hidden' }) +
      I('smf15-gb', 20, 266, '<div class="hd">What works on the genba</div>' + it('smf15-g0', 'The line leader names the problem', 'Not head office, not the vendor') +
        it('smf15-g1', 'Simple screens in Japanese', 'At the line, for operators too'), { w: 370, cls: 'card purple hidden' }) +
      I('smf15-wd', 410, 266, '<div class="hd">Words you will hear</div>' + WORDS.map(function (w, k) {
        return '<div class="smf15-w hidden" id="smf15-w' + k + '"><b>' + w[0] + '</b><i>' + w[1] + '</i><span>' + w[2] + '</span></div>';
      }).join(''), { w: 370, cls: 'card amber hidden' }) +
      moral('smf15-moral', 'Win the genba first, then the ringi'),
    steps: [
      { line: jpAt('# The Japan Market: Monozukuri Meets IIoT', '# Strengths to build on', '- Monozukuri (ものづくり): pride in making things well'),
        say: 'Japanese plants start from a strong base: <b>monozukuri</b>, a deep pride in making things well.',
        run: function (a) { a.show('smf15-str smf15-s0'); }, wait: 3600 },
      { line: jpAt('- Kaizen and genba: improve daily, decide where the work happens', '- Strong automation makers and machine builders at home'),
        say: '<b>Kaizen</b> (daily improvement) and the <b>genba</b> (the real place of work) are habits, and many automation makers are Japanese.',
        run: function (a) { a.show('smf15-s1'); a.later(300, function () { a.show('smf15-s2'); }); }, wait: 4000 },
      { line: jpAt('# The pressures', '- Fewer workers: veterans retire and young hires are scarce', '- Kitaura press shop: 9 of 22 skilled setters are over 60'),
        say: 'The pressure is <b>people</b>. Veterans retire and hiring is hard. At Kitaura’s press shop, 9 of 22 skilled setters are over 60.',
        run: function (a) { a.show('smf15-pr'); a.css('smf15-b-f', 'width', pct(OVER60 / SETTERS)); a.text('smf15-b-v', pct(OVER60 / SETTERS, 0)); }, wait: 4200 },
      { line: jpAt('- Skill transfer (技能伝承): capture veterans’ know-how as data', '- Most suppliers are small firms with tiny IT teams'),
        say: 'So IIoT is often sold as <b>skill transfer</b>: turning a veteran’s feel for a machine into data. And most suppliers are small, with tiny IT teams.',
        run: function (a) { a.show('smf15-p0'); a.later(300, function () { a.show('smf15-p1'); }); }, wait: 4200 },
      { line: jpAt('# How projects are bought', '- Often through an SIer or the machine builder'),
        say: 'Projects are usually bought through a <b>system integrator</b> (SIer) or the machine builder, not built in-house.',
        run: function (a) { a.show('smf15-buy'); }, wait: 3600 },
      { line: jpAt('- Nemawashi first: talk to each stakeholder one by one'),
        say: 'Before any meeting comes <b>nemawashi</b>: talking to each stakeholder one by one, so nobody is surprised.',
        run: function (a) { a.show('smf15-nm'); a.flash('smf15-nm'); }, wait: 3800 },
      { line: jpAt('- Then a ringi: the proposal collects approval stamps up the line'),
        say: 'Then the <b>ringi</b>: a written proposal travels up the hierarchy and collects an approval stamp at each level.',
        run: function (a) {
          RINGI.forEach(function (r, k) { a.later(400 * k, function () { a.show('smf15-r' + k); a.add('smf15-k' + k, 'smf15-ok'); }); });
        }, wait: 4400 },
      { line: jpAt('- A PoC is expected first; beware endless PoCs that never scale'),
        say: 'A <b>PoC</b> (proof of concept) is expected first. Agree up front what result moves it to roll-out, or it becomes one PoC after another.',
        run: function (a) { a.show('smf15-poc'); }, wait: 4000 },
      { line: jpAt('# What works on the genba', '- Start from a problem the line leader names', '- Simple screens in Japanese, at the line, for operators too'),
        say: 'On the genba, start from a problem the <b>line leader</b> names, and put simple Japanese screens at the line for operators, not only managers.',
        run: function (a) { a.show('smf15-gb smf15-g0 smf15-g1'); }, wait: 4200 },
      { line: jpAt('# Words you will hear', '- 見える化 mieruka · チョコ停 choko-tei · 段取り替え dandori-gae · 稼働率 kadō-ritsu'),
        say: 'Learn the words you will hear: <b>mieruka</b> (making problems visible), choko-tei (minor stops), dandori-gae (changeover), kadō-ritsu.',
        run: function (a) {
          a.show('smf15-wd');
          [0, 1, 2, 3].forEach(function (k) { a.later(250 * k, function () { a.show('smf15-w' + k); }); });
          a.later(1100, function () { a.show('smf15-moral'); });
        }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'smf-pilot-case': {
      facts: [
        ['Pilot (PoC)', 'A small, time-boxed trial that must prove a measurable result'],
        ['Baseline', 'The measured value before the change; without it no gain can be proven'],
        ['Value per OEE point', 'Extra good output from one point of OEE, priced with finance'],
        ['Template', 'Reusable tag names, state rules, screens and set-up steps for the next line'],
        ['Payback', 'One-off cost ÷ yearly gain × 12, in months']
      ],
      pitfalls: [
        'Starting with a platform choice before naming the loss it should reduce.',
        'Measuring the baseline from paper logs and the result from signals: the gain is not comparable.',
        'Custom work on every line, so the roll-out costs as much as the pilot.'
      ],
      uses: [
        'Writing a one-page business case with baseline, target, value per point and payback.',
        'Agreeing scale-up criteria before the pilot starts.',
        'Building a roll-out template while running the pilot, not after.'
      ],
      interview: [
        { q: 'The pilot met 77% against a 78% target. Do you scale?', a: 'Probably yes: the gain of 5 points is real, measured from signals, and worth far more than the roll-out cost. Explain the gap, and keep the daily stop review that produced the gain.' },
        { q: 'How do you make a roll-out cheaper than the pilot?', a: 'Standardize: the same tag naming, state rules, screens and hardware on every line, with a checklist so the plant team can do most of the set-up.' }
      ]
    },
    'smf-data-incident': {
      facts: [
        ['Data incident', 'Wrong data reaching users, handled like an outage: contain, find the cause, fix, prevent'],
        ['Guardrail', 'An automatic check that blocks or flags impossible values, such as a factor above 100%'],
        ['Change control', 'A process where changes are reviewed, approved and announced before they happen'],
        ['Tag contract', 'An agreement on what each tag means, its unit and who may change it'],
        ['Blameless review', 'A post-incident review that looks for gaps in the system, not a person to blame']
      ],
      pitfalls: [
        'Quietly fixing the number without telling the people who already used it.',
        'Overwriting the stored data with no mark that it was corrected.',
        'Blaming the contractor, so next time nobody reports problems.'
      ],
      uses: [
        'Range checks on every KPI and every counter in the data pipeline.',
        'Adding the IIoT team to the PLC change process.',
        'Writing a short incident report with timeline, cause and actions.'
      ],
      interview: [
        { q: 'A dashboard shows an impossible number. What do you do first?', a: 'Contain it: mark or freeze the report and tell its users. Then look for recent changes in the source, the pipeline and the calculation, and use the parts of the number to narrow it down.' },
        { q: 'How do you stop a PLC change breaking analytics?', a: 'Put the IIoT team in the PLC change process, keep a tag contract with meanings and owners, and add automatic checks that flag impossible or sudden jumps in values.' }
      ]
    },
    'smf-japan-market': {
      facts: [
        ['Monozukuri (ものづくり)', 'The craft and pride of making things; a common theme in Japanese manufacturing'],
        ['Genba (現場)', 'The real place where work happens, such as the shop floor'],
        ['Nemawashi (根回し)', 'Building agreement with each stakeholder before the formal decision'],
        ['Ringi (稟議)', 'A written proposal that collects approvals up the hierarchy'],
        ['Gino denshō (技能伝承)', 'Passing skills from experienced workers to the next generation']
      ],
      pitfalls: [
        'Presenting a big idea at a meeting with no nemawashi: people object to avoid surprise.',
        'English-only or complex screens that operators never open.',
        'Running PoC after PoC with no agreed rule for when to roll out.'
      ],
      uses: [
        'Framing an IIoT proposal as skill transfer and labour saving.',
        'Working with the customer’s SIer, who often owns the relationship.',
        'Showing results on the genba first, then in the ringi document.'
      ],
      interview: [
        { q: 'How would you get a smart factory budget approved at a Japanese manufacturer?', a: 'Find a sponsor, do nemawashi with the plant manager, IT, quality and finance, run a small PoC with agreed success criteria, then write the ringi with the measured result and payback.' },
        { q: 'Why do many Japanese plants care about skill transfer?', a: 'Experienced workers are retiring and hiring is hard. Capturing their settings, checks and judgement as data and standard work keeps quality when they leave.' }
      ]
    }
  });
})();
