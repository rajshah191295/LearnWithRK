/* Health & Fitness Basics track: Real-world lessons (level 'pro'): reading a Japanese health check, a release-crunch week,
 * a team wellness plan for a client. Stage is 800 x 450 px; the right panel is a NOTES panel (step `line` = 0-indexed note lines).
 * Every step paints its full end state (lesson() + go(a, k)); numbers come from fixed data with drift checks.
 * Every class and id starts with hfb- (CSS: realworld.css, shared pieces in core.css).
 * General education, not medical, legal or HR advice; rules are as of 2026, check the official source.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var S = [];
  var lesson = function (o) {
    var ids = Object.keys(o.vis);
    var paint = function (a, k) {
      var on = [], off = [];
      ids.forEach(function (id) { var r = o.vis[id]; (k >= r[0] && k <= (r.length > 1 ? r[1] : 99) ? on : off).push(id); });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
    S.push({
      level: 'pro', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.join('\n'), html: o.html,
      steps: o.steps.map(function (s, k) {
        return { line: s[0], say: s[1], wait: s[2] || 3800, run: function (a) { paint(a, k); if (o.go) o.go(a, k); } };
      })
    });
  };
  var H = ' h';

  /* ======================= 10. Reading Your Health Check (Japan) ======================= */
  var HC_H = 1.72, HC_W = 78, HC_WAIST = 88, HC_SYS = 134, HC_DIA = 86, HC_LOSS = 2;
  var HC_WAIST_M = 85, HC_WAIST_F = 90;
  var bmi = function (w) { return Math.round(w / (HC_H * HC_H) * 10) / 10; };
  var HC_BMI = bmi(HC_W), HC_BMI2 = bmi(HC_W - HC_LOSS);
  var HC_BP = HC_SYS >= 140 || HC_DIA >= 90 ? 3 : HC_SYS >= 130 || HC_DIA >= 80 ? 2 : HC_SYS >= 120 ? 1 : 0;
  var HC_RISK = HC_SYS >= 130 || HC_DIA >= 85;
  if (HC_BMI !== 26.4 || HC_BMI2 !== 25.7 || HC_BP !== 2 || !HC_RISK || !(HC_WAIST >= HC_WAIST_M)) throw new Error('hf-health-check: data drifted');
  var BMI_LO = 16, BMI_PX = 20;
  var bx = function (v) { return Math.round((v - BMI_LO) * BMI_PX); };
  var scale = function (labels) {
    var cuts = [16, 18.5, 25, 30, 34], tones = ['blue', 'green', 'amber', 'red'];
    return '<div class="hfb-scale">' + labels.map(function (l, k) {
      return '<i class="' + tones[k] + '" style="width:' + (bx(cuts[k + 1]) - bx(cuts[k])) + 'px">' + l + '</i>';
    }).join('') + '</div>';
  };
  var ticks = '<div class="hfb-ticks">' + [18.5, 25, 30].map(function (v) { return '<em style="left:' + bx(v) + 'px">' + v + '</em>'; }).join('') + '</div>';
  var HC_F = [['hfb-hc-fh', 'Height', '172 cm'], ['hfb-hc-fw', 'Weight', HC_W + ' kg'], ['hfb-hc-fb', 'BMI', ''],
    ['hfb-hc-fa', 'Waist', HC_WAIST + ' cm'], ['hfb-hc-fp', 'Blood pressure', HC_SYS + '/' + HC_DIA]];
  var BP_CAT = [['Normal', '<120 / <80'], ['High-normal', '120–129 / <80'], ['Elevated', '130–139 / 80–89'], ['Hypertension', '≥140 / ≥90']];
  lesson({
    id: 'hf-health-check', title: 'Reading Your Health Check (Japan)', pillar: 'Real world', file: 'health-check.md',
    tag: 'Turn the yearly <b>kenko shindan</b> report into three numbers you understand and one plan.',
    notes: [
      '# Reading Your Health Check (Japan)',
      'Employers in Japan run a yearly health check',
      'Education only: talk to a doctor about your results',
      '',
      '# BMI = kg ÷ m²',
      '- WHO: 25–29.9 overweight, 30+ obese',
      '- Japan (JASSO): 25+ is already obesity',
      '',
      '# Waist (metabolic syndrome screening)',
      '- Men 85 cm or more, women 90 cm or more',
      '',
      '# Blood pressure (JSH 2019, clinic)',
      '- 130–139 / 80–89: elevated',
      '- 140 / 90 or more: hypertension',
      '',
      '# Specific health guidance (ages 40–74)',
      '- Large waist + risk factors → guidance',
      '- Since 2024: success ≈ −2 cm waist, −2 kg',
      '',
      '# Plan',
      '- Three small habits, recheck next year'
    ],
    html:
      I('hfb-hc-rep', 20, 16, '<div class="hd">Health check · Takeshi, 45</div>' + HC_F.map(function (f) {
        return '<div class="hfb-hc-f" id="' + f[0] + '"><span>' + f[1] + '</span><b id="' + f[0] + 'v">' + f[2] + '</b></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('hfb-hc-bmi', 340, 16, '<div class="hd">BMI = ' + HC_W + ' ÷ ' + HC_H + '² = ' + HC_BMI + '</div>' +
        '<div class="hfb-cap" style="margin-top:0">WHO</div><div style="position:relative">' + scale(['Under', 'Normal', 'Overweight', 'Obese']) +
        '<span class="hfb-pin" id="hfb-hc-pin" style="left:' + bx(HC_BMI) + 'px"><b id="hfb-hc-pv">' + HC_BMI + '</b></span></div>' + ticks +
        '<div id="hfb-hc-jp"><div class="hfb-cap">Japan (JASSO)</div>' + scale(['Under', 'Normal', 'Obesity 1', 'Obesity 2+']) + '</div>',
        { w: 440, cls: 'card amber hidden' }) +
      I('hfb-hc-waist', 340, 214, '<div class="hd">Waist</div><div class="hfb-txt">Takeshi <b>' + HC_WAIST + ' cm</b> · line for men <b>' + HC_WAIST_M + ' cm</b> (women ' + HC_WAIST_F + ' cm)</div>' +
        '<div class="hfb-meter"><i class="hfb-fill red" style="width:' + (HC_WAIST / 100 * 100) + '%"></i><span class="hfb-mark" style="left:' + HC_WAIST_M + '%"><em>' + HC_WAIST_M + '</em></span></div>',
        { w: 440, cls: 'card red hidden' }) +
      I('hfb-hc-bp', 340, 214, '<div class="hd">Blood pressure ' + HC_SYS + '/' + HC_DIA + '</div><div class="hfb-chips">' + BP_CAT.map(function (c, k) {
        return '<span class="chip ' + (k === HC_BP ? 'amber' : 'gray') + '" style="' + (k === HC_BP ? 'font-weight:700' : 'opacity:.6') + '">' + c[0] + ' ' + c[1] + '</span>';
      }).join('') + '</div>', { w: 440, cls: 'card amber hidden' }) +
      I('hfb-hc-sg', 340, 214, '<div class="hd">Specific health guidance</div><div class="hfb-txt">Waist over the line <b>+</b> blood pressure risk → usually offered ' +
        '<b>tokutei hoken shido</b>: advice and follow-up from a nurse, dietitian or doctor.</div>', { w: 440, cls: 'card purple hidden' }) +
      I('hfb-hc-plan', 340, 214, '<div class="hd">Takeshi’s 3-month plan</div><div class="hfb-chk hfb-done"><i>✓</i><span>8,000 steps a day</span></div>' +
        '<div class="hfb-chk hfb-done"><i>✓</i><span>Two alcohol-free days a week</span></div><div class="hfb-chk hfb-done"><i>✓</i><span>Balanced plate at lunch</span></div>',
        { w: 440, cls: 'card green hidden' }) +
      I('hfb-hc-tgt', 340, 214, '<div class="hd">Target: −2 cm waist, −2 kg</div><div class="hfb-txt">' + HC_W + ' → <b>' + (HC_W - HC_LOSS) + ' kg</b> · BMI ' + HC_BMI + ' → <b>' + HC_BMI2 + '</b></div>' +
        '<div class="hfb-cap">Still above 25, but a real first step</div>', { w: 440, cls: 'card green hidden' }) +
      I('hfb-hc-edu', 20, 250, '<div class="hfb-txt"><b>Education only.</b> Results need a doctor’s reading: ask the occupational physician (sangyoi) or your clinic.</div>',
        { w: 300, cls: 'card blue hidden' }) +
      moral('hfb-hc-moral', 'The numbers start the talk; small habits change them'),
    vis: {
      'hfb-hc-rep': [0], 'hfb-hc-bmi': [1], 'hfb-hc-waist': [3, 3], 'hfb-hc-bp': [4, 4], 'hfb-hc-sg': [5, 5],
      'hfb-hc-plan': [6, 6], 'hfb-hc-tgt': [7], 'hfb-hc-edu': [5], 'hfb-hc-moral': [8]
    },
    go: function (a, k) {
      a.text('hfb-hc-fbv', k >= 1 ? String(k >= 7 ? HC_BMI2 : HC_BMI) : '–');
      a.text('hfb-hc-fwv', (k >= 7 ? HC_W - HC_LOSS : HC_W) + ' kg');
      a.text('hfb-hc-pv', String(k >= 7 ? HC_BMI2 : HC_BMI));
      a.css('hfb-hc-pin', 'left', bx(k >= 7 ? HC_BMI2 : HC_BMI) + 'px');
      tone(a, 'hfb-hc-fb', k >= 2 ? 'amber' : k === 1 ? 'blue' : '');
      tone(a, 'hfb-hc-fa', k >= 3 ? 'red' : '');
      tone(a, 'hfb-hc-fp', k >= 4 ? 'amber' : '');
      tone(a, 'hfb-hc-fw', k >= 7 ? 'green' : '');
      a.rm('hfb-hc-jp', 'hfb-off'); if (k < 2) a.add('hfb-hc-jp', 'hfb-off');
    },
    steps: [
      [[0, 1, 2], 'Takeshi (45, a fictional engineer) gets his yearly company health check. A few numbers on page one tell most of the story.'],
      [[4], 'Start with <b>BMI</b>: weight divided by height squared. 78 ÷ 1.72² = <b>26.4</b>.'],
      [[5, 6], 'WHO calls 25–29.9 overweight. Japan’s obesity society sets the line lower: <b>BMI 25 or more is already obesity</b>, as related diseases rise from there.', 4400],
      [[8, 9], 'Japan’s metabolic-syndrome screening flags a waist of <b>85 cm or more for men</b> (90 cm for women). Takeshi: 88 cm.'],
      [[11, 12, 13], 'Blood pressure 134/86 is in the <b>“elevated”</b> band of Japan’s 2019 hypertension guideline: not hypertension yet, but a warning.', 4200],
      [[15, 16], 'A large waist plus a risk factor such as blood pressure: people aged 40–74 are usually offered <b>specific health guidance</b>.', 4200],
      [[19, 20], 'With the occupational physician, Takeshi picks <b>three small habits</b> for three months instead of a crash diet.'],
      [[17], 'Since 2024 the guidance counts success mainly as <b>2 cm off the waist and 2 kg off</b>. 76 kg gives BMI 25.7. Check the official source.', 4400],
      [[2, 20], 'Use the report to <b>start a conversation</b> with a doctor, not to diagnose yourself.']
    ]
  });

  /* ======================= 11. Surviving a Release-Crunch Week ======================= */
  var CW_NEED = 7.5, CW_PX = 12;
  var CW_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var CW_A = [6, 5, 4.5, 5, 6, 10, 9];                 /* no plan */
  var CW_B = [7, 6.5, 6.5, 6.5, 7, 8, 7.5];            /* sleep floor of 6.5 h */
  var debt = function (r, upto) { var t = 0; for (var i = 0; i <= upto; i++) t += CW_NEED - r[i]; return t; };
  var CW_A5 = debt(CW_A, 4), CW_A7 = debt(CW_A, 6), CW_B5 = debt(CW_B, 4), CW_B7 = debt(CW_B, 6);
  var OT_BEFORE = 30, OT_A = 15, OT_B = 8, OT_CAP = 45, OT_YEAR = 360;
  if (CW_A5 !== 11 || CW_A7 !== 7 || CW_B5 !== 4 || CW_B7 !== 3.5 || OT_BEFORE + OT_A !== OT_CAP || OT_BEFORE + OT_B !== 38) throw new Error('hf-crunch-week: data drifted');
  var cwBars = CW_DAYS.map(function (d, k) { return '<div class="hfb-cw-d"><div class="hfb-cw-b" id="hfb-cw-b' + k + '"><span id="hfb-cw-v' + k + '"></span></div></div>'; }).join('');
  lesson({
    id: 'hf-crunch-week', title: 'Surviving a Release-Crunch Week', pillar: 'Real world', file: 'crunch-week.md',
    tag: 'Deadlines happen. Protect a <b>sleep floor</b> and a few rules, then plan the recovery.',
    notes: [
      '# Surviving a Release-Crunch Week',
      'Release on Friday; the team works late all week',
      '',
      '# Sleep debt',
      '- Debt = need − sleep, night after night',
      '- Tired people feel fine but make more mistakes',
      '- Weekend lie-ins repay only part',
      '- And shift the body clock (social jet lag)',
      '',
      '# Crunch rules',
      '- Sleep floor: at least 6.5 h, every night',
      '- No messages after 22:00; a clear hand-off',
      '- Caffeine cut-off 14:00',
      '- 10-min walk after lunch; real meals',
      '',
      '# Japan: overtime limits',
      '- In principle 45 h a month, 360 h a year',
      '- Check your company agreement with HR',
      '',
      '# After the release',
      '- Recovery time and a calm retrospective'
    ],
    html:
      I('hfb-cw-ch', 20, 16, '<div class="hd" id="hfb-cw-h"></div><div class="hfb-cw-bars">' + cwBars +
        '<span class="hfb-cw-need" style="bottom:' + (CW_NEED * CW_PX) + 'px"></span></div>' +
        '<div class="hfb-cw-lb">' + CW_DAYS.map(function (d) { return '<em>' + d + '</em>'; }).join('') + '</div>' +
        '<div class="hfb-cap">Dashed line: sleep need of ' + CW_NEED + ' hours</div>', { w: 420, cls: 'card purple hidden' }) +
      I('hfb-cw-debt', 460, 16, '<div class="hd">Sleep debt</div><div class="hfb-big" id="hfb-cw-dv"></div>' +
        '<div class="hfb-meter"><i class="hfb-fill" id="hfb-cw-df"></i></div><div class="hfb-cap" id="hfb-cw-dc"></div>', { w: 320, cls: 'card red hidden' }) +
      I('hfb-cw-eff', 460, 172, '<div class="hd">What a sleep debt does</div><div class="hfb-txt">Attention and reaction time drop, mood suffers, and people often <b>rate themselves as fine</b>. ' +
        'In a release week, that means more mistakes.</div>', { w: 320, cls: 'card red hidden' }) +
      I('hfb-cw-wk', 460, 172, '<div class="hd">Weekend lie-in</div><div class="hfb-txt">Sleeping until noon repays part of the debt, but shifts the body clock: <b>Monday feels like jet lag</b>.</div>',
        { w: 320, cls: 'card amber hidden' }) +
      I('hfb-cw-rules', 20, 244, '<div class="hd">Sora’s crunch rules</div><div class="hfb-chips">' +
        '<span class="chip purple">Sleep floor 6.5 h</span><span class="chip blue">No messages after 22:00</span>' +
        '<span class="chip amber">Caffeine cut-off 14:00</span><span class="chip green">10-min walk after lunch</span><span class="chip red">Order real meals</span></div>',
        { w: 420, cls: 'card green hidden' }) +
      I('hfb-cw-ot', 460, 172, '<div class="hd">Sora’s overtime this month</div>' +
        '<div class="hfb-row" style="grid-template-columns:70px 1fr 48px"><span>No plan</span><div class="hfb-meter"><i class="hfb-fill red" id="hfb-cw-oa"></i>' +
        '<span class="hfb-mark" style="left:' + (OT_CAP / 60 * 100) + '%"></span></div><b>' + (OT_BEFORE + OT_A) + H + '</b></div>' +
        '<div class="hfb-row" style="grid-template-columns:70px 1fr 48px"><span>With rules</span><div class="hfb-meter"><i class="hfb-fill green" id="hfb-cw-ob"></i>' +
        '<span class="hfb-mark" style="left:' + (OT_CAP / 60 * 100) + '%"></span></div><b>' + (OT_BEFORE + OT_B) + H + '</b></div>' +
        '<div class="hfb-cap">Dashed line: 45 h a month (principle, Japan) · check with HR</div>', { w: 320, cls: 'card amber hidden' }) +
      moral('hfb-cw-moral', 'In a crunch, protect a sleep floor and plan the recovery'),
    vis: { 'hfb-cw-ch': [0], 'hfb-cw-debt': [1], 'hfb-cw-eff': [2, 2], 'hfb-cw-wk': [3, 3], 'hfb-cw-rules': [5], 'hfb-cw-ot': [6], 'hfb-cw-moral': [7] },
    go: function (a, k) {
      var plan = k >= 4, row = plan ? CW_B : CW_A, upto = k >= 3 ? 6 : 4;
      CW_DAYS.forEach(function (d, i) {
        var v = i <= upto ? row[i] : 0;
        a.css('hfb-cw-b' + i, 'height', (v * CW_PX) + 'px');
        a.text('hfb-cw-v' + i, v ? String(v) : '');
        tone(a, 'hfb-cw-b' + i, v >= CW_NEED ? 'green' : v >= 6.5 ? 'purple' : 'red');
      });
      a.text('hfb-cw-h', plan ? 'Sora’s sleep · with a sleep floor' : 'Sora’s sleep · release week, no plan');
      var dv = plan ? (k >= 4 ? CW_B7 : CW_B5) : (upto === 6 ? CW_A7 : CW_A5);
      a.text('hfb-cw-dv', dv + '<small>hours</small>');
      a.css('hfb-cw-df', 'width', (dv / 12 * 100) + '%');
      tone(a, 'hfb-cw-df', dv > 5 ? 'red' : 'amber');
      tone(a, 'hfb-cw-debt', dv > 5 ? 'red' : 'green');
      a.text('hfb-cw-dc', plan ? 'Floor of 6.5 h: debt ' + CW_B5 + ' h by Friday, ' + CW_B7 + ' h on Sunday' :
        upto === 6 ? CW_A5 + ' h by Friday, still ' + CW_A7 + ' h after the weekend' : 'Mon–Fri, against a need of ' + CW_NEED + ' h');
      a.css('hfb-cw-oa', 'width', ((OT_BEFORE + OT_A) / 60 * 100) + '%');
      a.css('hfb-cw-ob', 'width', ((OT_BEFORE + OT_B) / 60 * 100) + '%');
    },
    steps: [
      [[0, 1], 'Sora leads a team at a fictional payments company. Release is on Friday, and every night gets <b>shorter</b>.'],
      [[3, 4], 'Against a need of 7.5 h, the short nights add up: <b>11 hours of sleep debt</b> by Friday.'],
      [[5], 'Sleep debt hurts attention and reaction time, and people often <b>feel fine while getting worse</b>. In a release week, that means bugs and incidents.', 4400],
      [[6, 7], 'Sleeping 10 and 9 hours at the weekend repays <b>only part</b> of the debt and shifts the body clock: Monday feels like jet lag.', 4200],
      [[9, 10], 'Next crunch, Sora sets a <b>sleep floor of 6.5 hours</b>. The work still gets done; the debt is 4 hours by Friday, not 11.'],
      [[9, 11, 12, 13], 'A few <b>crunch rules</b> for the whole team: no messages after 22:00, a caffeine cut-off, a walk after lunch and real meals.', 4200],
      [[15, 16, 17], 'In Japan, overtime is capped at <b>45 hours a month and 360 a year</b> in principle. Without rules Sora would hit 45 this month.', 4200],
      [[19, 20], 'After the release, plan <b>recovery</b>: time off in lieu, normal hours, and a calm retrospective on why the crunch happened.']
    ]
  });

  /* ======================= 12. A Team Wellness Plan for a Client ======================= */
  var TP_STAFF = 120, TP_JOIN = 78, TP_ACTIVE = 54, TP_STEP0 = 5200, TP_STEP1 = 6400, TP_SLP0 = 6.1, TP_SLP1 = 6.5, TP_MIN_GROUP = 10;
  var pc = function (a, b) { return Math.round(a / b * 100); };
  var TP_JPCT = pc(TP_JOIN, TP_STAFF), TP_KEEP = pc(TP_ACTIVE, TP_JOIN), TP_APCT = pc(TP_ACTIVE, TP_STAFF), TP_UP = pc(TP_STEP1 - TP_STEP0, TP_STEP0);
  var TP_SUP = Math.round((TP_SLP1 - TP_SLP0) * 10) / 10;
  if (TP_JPCT !== 65 || TP_KEEP !== 69 || TP_APCT !== 45 || TP_UP !== 23 || TP_SUP !== 0.4) throw new Error('hf-team-plan: data drifted');
  var TP_FUN = [['Invited', TP_STAFF, '100%'], ['Joined', TP_JOIN, TP_JPCT + '%'], ['Active wk 12', TP_ACTIVE, TP_APCT + '%']];
  lesson({
    id: 'hf-team-plan', title: 'A Team Wellness Plan for a Client', pillar: 'Real world', file: 'team-plan.md',
    tag: 'Design a 12-week programme that people <b>join, keep and trust</b>, and report it honestly.',
    notes: [
      '# A Team Wellness Plan for a Client',
      'Client: IT division, 120 people, mostly at desks',
      'Japan: firms with 50+ workers run a yearly stress check',
      '',
      '# 1. Baseline',
      '- Anonymous survey: steps, sleep, breakfast',
      '',
      '# 2. Privacy first',
      '- Health data is sensitive personal data (APPI)',
      '- Opt-in, consent, groups of 10+ only',
      '- No individual data to managers',
      '',
      '# 3. Three levers',
      '- Move: team step totals, walking 1:1s',
      '- Sleep: no messages after 21:00',
      '- Food: better options at the office',
      '',
      '# 4. Measure',
      '- Joined, still active, steps, sleep',
      '',
      '# 5. Pitfalls',
      '- Rankings shame; only the fit join',
      '',
      '# Takeaway',
      '- Make it voluntary, social and private'
    ],
    html:
      I('hfb-tp-brief', 20, 16, '<div class="hd">Client brief · Minato Logistics IT</div><div class="hfb-txt"><b>' + TP_STAFF + ' people</b>, mostly at desks. HR wants a 12-week programme for <b>movement and sleep</b>.</div>' +
        '<div class="hfb-cap">Yearly stress check already in place (50+ workers)</div>', { w: 360, cls: 'card blue hidden' }) +
      I('hfb-tp-base', 400, 16, '<div class="hd">Baseline · anonymous survey</div><div class="hfb-tp-kpi">' +
        '<div class="amber"><b>' + TP_STEP0.toLocaleString('en-US') + '</b><small>average steps a day</small></div>' +
        '<div class="purple"><b>' + TP_SLP0 + H + '</b><small>average sleep</small></div></div>', { w: 380, cls: 'card gray hidden' }) +
      I('hfb-tp-priv', 20, 160, '<div class="hd">Privacy rules</div>' +
        '<div class="hfb-chk hfb-done"><i>✓</i><span>Health data is <b>sensitive personal data</b> under Japan’s APPI: opt-in with consent</span></div>' +
        '<div class="hfb-chk hfb-done"><i>✓</i><span>Report only groups of <b>' + TP_MIN_GROUP + '+ people</b></span></div>' +
        '<div class="hfb-chk hfb-done"><i>✓</i><span>No individual data goes to managers</span></div>', { w: 760, cls: 'card purple hidden' }) +
      I('hfb-tp-l0', 20, 160, '<div class="hd">Move</div><div class="hfb-txt">Team step totals (not rankings), walking 1:1s, any activity counts</div>', { w: 240, cls: 'card green hidden' }) +
      I('hfb-tp-l1', 280, 160, '<div class="hd">Sleep</div><div class="hfb-txt">No work messages after 21:00, no meetings before 9:30</div>', { w: 240, cls: 'card purple hidden' }) +
      I('hfb-tp-l2', 540, 160, '<div class="hd">Food</div><div class="hfb-txt">Healthier options in the office shop and vending machines</div>', { w: 240, cls: 'card amber hidden' }) +
      I('hfb-tp-fun', 20, 160, '<div class="hd">Who took part</div><div class="hfb-tp-fun">' + TP_FUN.map(function (f, k) {
        return '<div class="hfb-tp-fr"><span>' + f[0] + '</span><div class="hfb-meter"><i class="hfb-fill blue" id="hfb-tp-f' + k + '"></i></div><b>' + f[1] + ' · ' + f[2] + '</b></div>';
      }).join('') + '</div>', { w: 420, cls: 'card blue hidden' }) +
      I('hfb-tp-res', 460, 160, '<div class="hd">Week 12 vs baseline</div><div class="hfb-tp-kpi">' +
        '<div class="green"><b>+' + TP_UP + '%</b><small>steps (' + TP_STEP1.toLocaleString('en-US') + ')</small></div>' +
        '<div class="green"><b>+' + TP_SUP + H + '</b><small>sleep (self-report)</small></div>' +
        '<div class="blue"><b>' + TP_KEEP + '%</b><small>of joiners still active</small></div>' +
        '<div class="amber"><b>' + TP_APCT + '%</b><small>of all staff active</small></div></div>', { w: 320, cls: 'card green hidden' }) +
      I('hfb-tp-pit', 20, 300, '<div class="hd">Pitfalls and fixes</div><div class="hfb-txt">Rankings shame people and the already-fit join first → <b>team totals</b>, ' +
        'any activity counts, managers take part, and data stays private.</div>', { w: 760, cls: 'card red hidden' }) +
      moral('hfb-tp-moral', 'Voluntary, social and private: then report it honestly'),
    vis: {
      'hfb-tp-brief': [0], 'hfb-tp-base': [1], 'hfb-tp-priv': [2, 2], 'hfb-tp-l0': [3, 3], 'hfb-tp-l1': [3, 3], 'hfb-tp-l2': [3, 3],
      'hfb-tp-fun': [4], 'hfb-tp-res': [5], 'hfb-tp-pit': [6, 6], 'hfb-tp-moral': [7]
    },
    go: function (a, k) {
      TP_FUN.forEach(function (f, i) { a.css('hfb-tp-f' + i, 'width', (k >= 4 ? f[1] / TP_STAFF * 100 : 0) + '%'); });
    },
    steps: [
      [[0, 1, 2], 'Your client, the IT division of a fictional logistics firm, has <b>120 people</b> at desks. HR asks for a 12-week movement and sleep programme.', 4200],
      [[4, 5], 'Start with an <b>anonymous baseline</b>: about 5,200 steps a day and 6.1 hours of sleep on average.'],
      [[7, 8, 9, 10], 'Health data is <b>sensitive personal data</b> under Japan’s privacy law. Make joining opt-in, report only groups of 10 or more, and keep managers out of individual data.', 4600],
      [[12, 13, 14, 15], 'Pick <b>three levers</b> people feel: team step totals and walking 1:1s, quiet evenings for sleep, better food at the office.', 4200],
      [[17, 18], '78 of 120 joined (65%), and <b>54 were still active</b> in week 12: 69% of joiners, 45% of all staff.', 4200],
      [[18], 'Group results: steps up <b>23%</b> to 6,400, sleep up 0.4 hours by self-report. Honest, modest and real.'],
      [[20, 21], 'Watch the traps: <b>rankings shame</b> people and mostly the already-fit join. Team totals and managers who take part fix much of it.', 4200],
      [[23, 24], 'Report participation and trends at group level, and propose the next 12 weeks. <b>Trust</b> is what keeps people in.']
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hf-health-check': {
      facts: [
        ['Kenko shindan (健康診断)', 'Regular health check that employers in Japan must provide to workers, usually once a year'],
        ['Tokutei kenshin (特定健診)', 'Specific health check focused on metabolic syndrome, for people aged 40–74'],
        ['Tokutei hoken shido (特定保健指導)', 'Specific health guidance offered after the check when waist or BMI and risk factors are high'],
        ['JASSO obesity', 'The Japan Society for the Study of Obesity treats BMI 25 or more as obesity'],
        ['Sangyoi (産業医)', 'Occupational physician; workplaces with 50 or more workers must appoint one']
      ],
      pitfalls: [
        'Reading one number in isolation, or comparing with a foreign guideline without noticing the different cut-offs.',
        'Self-diagnosing from the report instead of asking a doctor.',
        'Ignoring “needs follow-up” (要再検査) marks until next year.',
        'Starting a crash diet right after the result.'
      ],
      uses: [
        'Put last year’s and this year’s report side by side and look at the trends.',
        'Bring three questions to the occupational physician or your clinic.',
        'Turn the guidance into two or three habits with dates.'
      ],
      interview: [
        { q: 'A colleague has BMI 26 and says “WHO only calls that overweight”. What is the Japan view?', a: 'JASSO treats BMI 25 or more as obesity (grade 1), because related diseases rise from that level in Japanese people. Either way, a doctor should read it with the other results.' },
        { q: 'What usually leads to specific health guidance?', a: 'A waist over the line (85 cm men, 90 cm women) or a high BMI, combined with risk factors such as blood pressure, blood sugar or lipids, in people aged 40–74.' }
      ]
    },
    'hf-crunch-week': {
      facts: [
        ['Sleep debt', 'The running total of sleep below your need'],
        ['Social jet lag', 'The gap between body-clock timing on workdays and free days'],
        ['Sleep floor', 'A minimum number of hours protected even in busy weeks'],
        ['Overtime limit (Japan)', 'In principle 45 hours a month and 360 a year under the Labour Standards Act, since 2019 (2020 for smaller firms); special clauses have upper limits'],
        ['36 agreement (36協定)', 'Labour-management agreement required before employees may work overtime in Japan']
      ],
      pitfalls: [
        'Treating crunches as normal and planning the next one the same way.',
        'Leaders sending late-night messages that push the whole team to reply.',
        'Living on energy drinks and convenience-store snacks for a week.',
        'Skipping the retrospective because “we shipped”.'
      ],
      uses: [
        'Agree a sleep floor and message curfew at the start of a crunch.',
        'Rotate late shifts so no one works every late night.',
        'Book recovery days in the calendar before the release.'
      ],
      interview: [
        { q: 'Your team is in a release crunch. What two rules do you set first?', a: 'A sleep floor (for example 6.5 h) and a clear message curfew with a hand-off, because tired people make more mistakes.' },
        { q: 'Why does a weekend lie-in not fix a week of short sleep?', a: 'It repays only part of the debt and shifts the body clock, so Monday feels like jet lag.' }
      ]
    },
    'hf-team-plan': {
      facts: [
        ['Stress check (ストレスチェック)', 'Yearly check of work stress that workplaces with 50 or more workers in Japan must offer'],
        ['Kenko keiei (健康経営)', 'Health and productivity management; METI runs a certification for companies that invest in staff health'],
        ['Special care-required personal information', 'Under Japan’s APPI, health data needs consent to collect and careful handling'],
        ['Participation rate', 'People who joined ÷ people invited'],
        ['Retention', 'People still active at the end ÷ people who joined']
      ],
      pitfalls: [
        'Public individual leaderboards that shame people.',
        'Collecting more health data than the programme needs.',
        'Reporting results for tiny groups, which can identify people.',
        'Claiming health outcomes from a 12-week step challenge.'
      ],
      uses: [
        'Team step totals and walking meetings in a hybrid office.',
        'Quiet-hours rules for chat and email to protect sleep.',
        'Quarterly group-level reports to HR with participation and trends.'
      ],
      interview: [
        { q: 'HR wants to see each employee’s step count. How do you respond?', a: 'Explain that health data is sensitive personal data, propose opt-in with consent and group-level reports of 10+ people, and keep individual data away from managers.' },
        { q: '78 of 120 joined and 54 were active at the end. How do you report it?', a: 'Participation 65%, retention 69% of joiners, 45% of all staff active, with the step and sleep trends at group level.' }
      ]
    }
  });
})();
