/* Project Management track — Advanced lessons (level 'adv'): earned value, change control, quality planning.
 * Builder B. Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights
 * the note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; lit() does the
 * same for chart lines), so a deep link or fast-forward lands on the same picture as live playback.
 * All numbers shown come from the fixed data below and are checked (throw on drift).
 * People and companies are fictional. CSS: advanced.css (every class and id prefixed pmg-b-); the generic
 * pmg-b- helper classes in advanced.css are also used by realworld.js. */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('project-management advanced: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var words = function (s) { return String(s).split(/\s+/).filter(Boolean); };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    words(on).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (words(on).length) a.show(words(on));
  };
  /* switch on exactly the svg parts in `on` among `all` (class pmg-b-on: draws lines, fades in labels) */
  var lit = function (a, all, on) {
    a.rm(all, 'pmg-b-on');
    if (words(on).length) a.add(words(on), 'pmg-b-on');
  };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var li = function (html, cls) { return '<div class="pmg-b-li ' + (cls || '') + '">' + html + '</div>'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var cap = function (t) { return '<div class="pmg-b-cap">' + t + '</div>'; };
  var sgn = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v); };

  var S = [];

  /* ======================= 1. Earned value ======================= */
  var evCode = [
    '# Earned value · are we on track?',
    'BAC budget at completion: 100k, 10 weeks',
    '',
    '# Three numbers at the status date',
    'PV planned value: work planned by now',
    'EV earned value: budget of work really done',
    'AC actual cost: what that work really cost',
    '',
    '# Variances (negative = bad)',
    'SV = EV − PV → schedule',
    'CV = EV − AC → cost',
    '',
    '# Indexes (below 1 = bad)',
    'SPI = EV / PV · CPI = EV / AC',
    '',
    '# Forecasts (if the trend continues)',
    'EAC = BAC / CPI · ETC = EAC − AC',
    'TCPI = (BAC − EV) / (BAC − AC)',
    '',
    '# Honest progress',
    '- Credit only finished work (0/100 rule)',
    '- Say it in words, not only ratios'
  ];
  var evAt = finder(evCode);
  /* cumulative values in k per week; PV runs to week 10, EV and AC are known up to the status date (week 5) */
  var EV_PV = [0, 6, 14, 24, 36, 50, 62, 74, 85, 94, 100];
  var EV_EV = [0, 5, 12, 20, 30, 40];
  var EV_AC = [0, 6, 13, 22, 35, 48];
  var EV_WEEKS = 10, EV_NOW = 5;
  /* work packages: [name, budget k, done 0/1] — EV = budget of finished packages (0/100 rule) */
  var EV_TASKS = [['Design', 10, 1], ['Data model', 10, 1], ['API', 20, 1], ['Screens', 20, 0], ['Testing', 25, 0], ['Launch', 15, 0]];
  var BAC = EV_PV[EV_WEEKS];
  var PV = EV_PV[EV_NOW], EV = EV_EV[EV_NOW], AC = EV_AC[EV_NOW];
  var SV = EV - PV, CV = EV - AC, SPI = EV / PV, CPI = EV / AC;
  var EAC = BAC / CPI, ETC = EAC - AC, VAC = BAC - EAC, TCPI = (BAC - EV) / (BAC - AC);
  var EV_FIN = EV_WEEKS / SPI;
  (function () {
    if (sum(EV_TASKS.map(function (t) { return t[1]; })) !== BAC) throw new Error('earned-value: task budgets');
    if (sum(EV_TASKS.map(function (t) { return t[1] * t[2]; })) !== EV) throw new Error('earned-value: EV from tasks');
    if (BAC !== 100 || PV !== 50 || EV !== 40 || AC !== 48) throw new Error('earned-value: data');
    if (SV !== -10 || CV !== -8 || !near(SPI, 0.8) || !near(+CPI.toFixed(2), 0.83)) throw new Error('earned-value: indexes');
    if (!near(EAC, 120) || !near(ETC, 72) || !near(VAC, -20) || +TCPI.toFixed(2) !== 1.15 || !near(EV_FIN, 12.5)) throw new Error('earned-value: forecasts');
  })();
  /* chart geometry (inside a 480 x 340 svg) */
  var CX = function (w) { return 50 + w * 30; }, CY = function (v) { return 300 - v * 1.9; };
  var pts = function (arr) { return arr.map(function (v, w) { return CX(w).toFixed(1) + ',' + CY(v).toFixed(1); }).join(' '); };
  var evSvg = (function () {
    var g = '';
    [0, 25, 50, 75, 100, 125].forEach(function (v) {
      g += '<line class="pmg-b-gr" x1="50" x2="446" y1="' + CY(v) + '" y2="' + CY(v) + '"/>' +
        '<text class="pmg-b-tx pmg-b-r" x="42" y="' + (CY(v) + 4) + '">' + v + '</text>';
    });
    for (var w = 0; w <= 13; w += 1) if (w % 2 === 0 || w === 13) g += '<text class="pmg-b-tx pmg-b-m" x="' + CX(w) + '" y="318">' + w + '</text>';
    g += '<text class="pmg-b-tx" x="446" y="334" text-anchor="end">week</text>' +
      '<text class="pmg-b-tx" x="8" y="40">k</text>' +
      '<line class="pmg-b-axl" x1="50" y1="300" x2="446" y2="300"/><line class="pmg-b-axl" x1="50" y1="300" x2="50" y2="46"/>';
    var nx = CX(EV_NOW);
    g += '<line id="pmg-b-e-now" class="pmg-b-sv pmg-b-nowl" x1="' + nx + '" x2="' + nx + '" y1="52" y2="300"/>' +
      '<text id="pmg-b-e-nowt" class="pmg-b-sv pmg-b-tx pmg-b-m" x="' + nx + '" y="48">today · week ' + EV_NOW + '</text>' +
      '<line id="pmg-b-e-bac" class="pmg-b-sv pmg-b-refl" x1="50" x2="446" y1="' + CY(BAC) + '" y2="' + CY(BAC) + '"/>' +
      '<text id="pmg-b-e-bact" class="pmg-b-sv pmg-b-tx pmg-b-b" x="56" y="' + (CY(BAC) - 5) + '">BAC ' + BAC + '</text>' +
      '<polyline id="pmg-b-e-pv" class="pmg-b-ln pmg-b-pv" pathLength="1" points="' + pts(EV_PV) + '"/>' +
      '<polyline id="pmg-b-e-ac" class="pmg-b-ln pmg-b-ac" pathLength="1" points="' + pts(EV_AC) + '"/>' +
      '<polyline id="pmg-b-e-ev" class="pmg-b-ln pmg-b-ev" pathLength="1" points="' + pts(EV_EV) + '"/>' +
      /* SV and CV brackets at the status date */
      '<line id="pmg-b-e-svb" class="pmg-b-sv pmg-b-brk pmg-b-red" x1="' + (nx + 5) + '" x2="' + (nx + 5) + '" y1="' + CY(EV) + '" y2="' + CY(PV) + '"/>' +
      '<text id="pmg-b-e-svt" class="pmg-b-sv pmg-b-tx pmg-b-b pmg-b-red" x="' + (nx + 22) + '" y="' + (CY(EV) - 4) + '">SV ' + sgn(SV) + '</text>' +
      '<line id="pmg-b-e-cvb" class="pmg-b-sv pmg-b-brk pmg-b-amb" x1="' + (nx + 13) + '" x2="' + (nx + 13) + '" y1="' + CY(EV) + '" y2="' + CY(AC) + '"/>' +
      '<text id="pmg-b-e-cvt" class="pmg-b-sv pmg-b-tx pmg-b-b pmg-b-amb" x="' + (nx + 22) + '" y="' + (CY(EV) + 14) + '">CV ' + sgn(CV) + '</text>' +
      /* forecast */
      '<line id="pmg-b-e-fc" class="pmg-b-sv pmg-b-fcl" x1="' + nx + '" y1="' + CY(AC) + '" x2="' + CX(EV_FIN) + '" y2="' + CY(EAC) + '"/>' +
      '<line id="pmg-b-e-eac" class="pmg-b-sv pmg-b-refl pmg-b-red" x1="50" x2="446" y1="' + CY(EAC) + '" y2="' + CY(EAC) + '"/>' +
      '<text id="pmg-b-e-eact" class="pmg-b-sv pmg-b-tx pmg-b-b pmg-b-red" x="56" y="' + (CY(EAC) - 5) + '">EAC ' + EAC + '</text>' +
      '<text id="pmg-b-e-fint" class="pmg-b-sv pmg-b-tx pmg-b-b pmg-b-red" x="446" y="' + (CY(EAC) - 6) + '" text-anchor="end">finish ≈ week ' + EV_FIN + '</text>';
    /* legend */
    [['pv', 'PV planned'], ['ev', 'EV earned'], ['ac', 'AC actual']].forEach(function (l, k) {
      g += '<g id="pmg-b-e-lg' + k + '" class="pmg-b-sv"><line class="pmg-b-lgl pmg-b-' + l[0] + '" x1="' + (300 + 0) + '" x2="' + 322 + '" y1="' + (232 + k * 20) + '" y2="' + (232 + k * 20) + '"/>' +
        '<text class="pmg-b-tx pmg-b-b" x="330" y="' + (236 + k * 20) + '">' + l[1] + '</text></g>';
    });
    return '<svg class="pmg-b-svg" viewBox="0 0 480 340" width="480" height="340" aria-hidden="true">' + g + '</svg>';
  })();
  var EV_ALL = ['pmg-b-e-chart', 'pmg-b-e-side', 'pmg-b-e-moral'];
  var EV_SV = ['pmg-b-e-now', 'pmg-b-e-nowt', 'pmg-b-e-bac', 'pmg-b-e-bact', 'pmg-b-e-pv', 'pmg-b-e-ac', 'pmg-b-e-ev', 'pmg-b-e-svb', 'pmg-b-e-svt',
    'pmg-b-e-cvb', 'pmg-b-e-cvt', 'pmg-b-e-fc', 'pmg-b-e-eac', 'pmg-b-e-eact', 'pmg-b-e-fint', 'pmg-b-e-lg0', 'pmg-b-e-lg1', 'pmg-b-e-lg2'];
  var EV_BASE = 'pmg-b-e-now pmg-b-e-nowt pmg-b-e-bac pmg-b-e-bact';
  var kv = function (k, v, cls) { return '<div class="pmg-b-kv ' + (cls || '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var evShow = function (a, side, svOn, items) {
    a.text('pmg-b-e-side', side);
    paint(a, EV_ALL, 'pmg-b-e-chart pmg-b-e-side ' + (items || ''));
    lit(a, EV_SV, EV_BASE + ' ' + svOn);
  };
  var EV_ALLV = 'pmg-b-e-pv pmg-b-e-ev pmg-b-e-ac pmg-b-e-lg0 pmg-b-e-lg1 pmg-b-e-lg2';
  S.push({
    level: 'adv', id: 'earned-value', title: 'Earned Value', pillar: 'Control', file: 'earned-value.md',
    tag: 'Compare <b>planned</b>, <b>earned</b> and <b>actual</b> to see if you are late or over budget — and forecast the end.',
    code: evCode.join('\n'),
    html: I('pmg-b-e-chart', 16, 50, evSvg, { w: 480, h: 340, cls: 'pmg-b-chart hidden' }) +
      I('pmg-b-e-side', 512, 56, '', { w: 268, cls: 'card gray pmg-b-side hidden' }) +
      moral('pmg-b-e-moral', 'Money spent is not progress — measure the value of finished work'),
    steps: [
      { line: evAt('BAC budget'), say: 'Week 5 of 10 on ShopCo’s site rebuild. The team has spent <b>48k</b> of a <b>100k</b> budget. About half the money at half the time — so on track?', run: function (a) {
        evShow(a, hd('Status · week ' + EV_NOW) + kv('Budget (BAC)', BAC + 'k') + kv('Spent so far', AC + 'k') + kv('Time used', EV_NOW + ' of ' + EV_WEEKS + ' weeks') +
          li('Spending looks normal… but <b>spent money says nothing about work done</b>.', 'pmg-b-warn'), '');
      }, wait: 3800 },
      { line: evAt('PV planned'), say: '<b>Planned value (PV)</b> is the budget of the work the plan said would be done by now: <b>' + PV + 'k</b> at week ' + EV_NOW + '.', run: function (a) {
        evShow(a, hd('Planned value') + kv('PV at week ' + EV_NOW, PV + 'k', 'blue') + li('The S-curve: slow start, fast middle, slow finish.') +
          li('It ends at BAC = ' + BAC + 'k in week ' + EV_WEEKS + '.'), 'pmg-b-e-pv pmg-b-e-lg0');
      }, wait: 3600 },
      { line: evAt('EV earned', 'Credit only'), say: '<b>Earned value (EV)</b> is the budget of the work actually <b>finished</b>. Only three packages are done: <b>' + EV + 'k</b>.', run: function (a) {
        evShow(a, hd('Earned value (0/100 rule)') + EV_TASKS.map(function (t) {
          return '<div class="pmg-b-kv ' + (t[2] ? 'green' : 'gray') + '"><span>' + (t[2] ? '✓ ' : '· ') + t[0] + '</span><b>' + (t[2] ? t[1] : 0) + ' / ' + t[1] + '</b></div>';
        }).join('') + kv('EV', EV + 'k', 'green pmg-b-tot'), 'pmg-b-e-pv pmg-b-e-ev pmg-b-e-lg0 pmg-b-e-lg1');
      }, wait: 4000 },
      { line: evAt('AC actual'), say: '<b>Actual cost (AC)</b> is what that work really cost: <b>' + AC + 'k</b>. Now we have three lines to compare.', run: function (a) {
        evShow(a, hd('Three numbers at week ' + EV_NOW) + kv('PV planned', PV + 'k', 'blue') + kv('EV earned', EV + 'k', 'green') + kv('AC actual', AC + 'k', 'amber') +
          li('Always compare EV with the other two — never PV with AC.'), EV_ALLV);
      }, wait: 3600 },
      { line: evAt('SV = EV', 'SPI = EV'), say: 'Schedule: <b>SV = ' + EV + ' − ' + PV + ' = ' + sgn(SV) + 'k</b>, <b>SPI = ' + SPI.toFixed(2) + '</b>. Only 80% of the work planned by now is done — we are <b>behind</b>.', run: function (a) {
        evShow(a, hd('Schedule') + kv('SV = EV − PV', sgn(SV) + 'k', 'red') + kv('SPI = EV / PV', SPI.toFixed(2), 'red') +
          li('SPI ' + SPI.toFixed(2) + ' → work is getting done at ' + Math.round(SPI * 100) + '% of the planned pace.'), EV_ALLV + ' pmg-b-e-svb pmg-b-e-svt');
      }, wait: 4200 },
      { line: evAt('CV = EV', 'SPI = EV'), say: 'Cost: <b>CV = ' + EV + ' − ' + AC + ' = ' + sgn(CV) + 'k</b>, <b>CPI = ' + CPI.toFixed(2) + '</b>. Each 1k spent buys only about 0.83k of planned work — we are <b>over budget</b>.', run: function (a) {
        evShow(a, hd('Cost') + kv('SV', sgn(SV) + 'k · SPI ' + SPI.toFixed(2), 'red') + kv('CV = EV − AC', sgn(CV) + 'k', 'amber') + kv('CPI = EV / AC', CPI.toFixed(2), 'amber') +
          li('Both below 1: <b>late and over budget</b> — even though spending looked “normal”.', 'pmg-b-warn'), EV_ALLV + ' pmg-b-e-svb pmg-b-e-svt pmg-b-e-cvb pmg-b-e-cvt');
      }, wait: 4200 },
      { line: evAt('EAC = BAC'), say: 'If the trend continues: <b>EAC = ' + BAC + ' / ' + CPI.toFixed(2) + ' ≈ ' + EAC + 'k</b> at the end, still <b>' + ETC + 'k</b> to spend, and finish near week ' + EV_FIN + '.', run: function (a) {
        evShow(a, hd('Forecast') + kv('EAC = BAC / CPI', EAC + 'k', 'red') + kv('ETC = EAC − AC', ETC + 'k') + kv('VAC = BAC − EAC', sgn(VAC) + 'k', 'red') +
          kv('Time ≈ ' + EV_WEEKS + ' / SPI', EV_FIN + ' weeks', 'red') + li('A forecast, not a fate: it assumes nothing changes.'),
          EV_ALLV + ' pmg-b-e-fc pmg-b-e-eac pmg-b-e-eact pmg-b-e-fint');
      }, wait: 4200 },
      { line: evAt('TCPI'), say: 'To still land on 100k, the rest must run at <b>TCPI = ' + (BAC - EV) + ' / ' + (BAC - AC) + ' ≈ ' + TCPI.toFixed(2) + '</b> — better than plan, while we have been worse. Time to re-plan, not hope.', run: function (a) {
        evShow(a, hd('Can we still hit 100k?') + kv('Work left (BAC − EV)', (BAC - EV) + 'k') + kv('Money left (BAC − AC)', (BAC - AC) + 'k') +
          kv('TCPI', TCPI.toFixed(2), 'red') + li('So far CPI is ' + CPI.toFixed(2) + '. Jumping to ' + TCPI.toFixed(2) + ' rarely happens by itself.') +
          li('Options: cut scope, ask for budget, change how we work.', 'pmg-b-ok'), EV_ALLV + ' pmg-b-e-fc pmg-b-e-eac pmg-b-e-eact pmg-b-e-fint');
      }, wait: 4400 },
      { line: evAt('Say it in words', 'Credit only'), say: 'Report it in plain words, and keep EV honest: credit <b>finished</b> work only, so “90% done” can’t hide a problem.', run: function (a) {
        evShow(a, hd('The status sentence') + '<div class="pmg-b-p">“We are about <b>' + Math.round((1 - SPI) * 100) + '% behind</b> schedule and spend about <b>' +
          Math.round((AC / EV - 1) * 100) + '% more</b> than planned for each piece of work. At this rate we finish near week ' + EV_FIN + ' at ' + EAC + 'k. ' +
          'We propose…”</div>', EV_ALLV + ' pmg-b-e-fc pmg-b-e-eac pmg-b-e-eact pmg-b-e-fint pmg-b-e-svb pmg-b-e-svt pmg-b-e-cvb pmg-b-e-cvt', 'pmg-b-e-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Change control ======================= */
  var ccCode = [
    '# Change control · protect the baseline',
    'Baseline = agreed scope, schedule, cost',
    'Change is normal; unmanaged change is not',
    '',
    '# The flow',
    '1 Request: who, what, why (in writing)',
    '2 Log it with an ID: CR-01, CR-02 …',
    '3 Impact: scope, time, cost, risk, quality',
    '4 Options: now, swap, later, or no',
    '5 Decide: the right person, by threshold',
    '6 Update the baseline and the plans',
    '7 Tell everyone; close the CR in the log',
    '',
    '# Thresholds (agree them at kickoff)',
    '- Small (≤ 1 day, no cost): the PM decides',
    '- Bigger: the sponsor or change board',
    '',
    '# Watch for scope creep',
    '- “Quick favours” that nobody logged',
    '- Gold plating: extras nobody asked for'
  ];
  var ccAt = finder(ccCode);
  var CC_BASE_D = 60, CC_BASE_K = 120;
  var CC_FAVOURS = [1, 1, 1, 1, 1];   /* days added by unlogged "quick favours" */
  var CC_CREEP = sum(CC_FAVOURS);
  /* change log: [id, title, days, cost k, decided by, decision key] */
  var CC_LOG = [
    ['CR-01', 'Loyalty points at checkout', 8, 12, 'sponsor', 'ok'],
    ['CR-02', 'Rename two menu labels', 1, 0, 'PM', 'ok'],
    ['CR-03', 'Second payment provider', 15, 30, 'sponsor', 'later'],
    ['CR-04', 'Export orders to CSV', 2, 3, 'sponsor', 'no']
  ];
  var CC_DEC = { ok: ['approved', 'green'], later: ['phase 2', 'amber'], no: ['rejected', 'red'], open: ['open', 'gray'] };
  var ccNewD = CC_BASE_D + CC_LOG[0][2], ccNewK = CC_BASE_K + CC_LOG[0][3];
  var ccApproved = CC_LOG.filter(function (r) { return r[5] === 'ok'; });
  var ccEndD = CC_BASE_D + sum(ccApproved.map(function (r) { return r[2]; }));
  var ccEndK = CC_BASE_K + sum(ccApproved.map(function (r) { return r[3]; }));
  (function () {
    if (CC_CREEP !== 5 || ccNewD !== 68 || ccNewK !== 132 || ccEndD !== 69 || ccEndK !== 132) throw new Error('change-control: data');
    /* threshold rule: small (<= 1 day and no cost) -> PM, otherwise sponsor */
    CC_LOG.forEach(function (r) { if ((r[2] <= 1 && r[3] === 0 ? 'PM' : 'sponsor') !== r[4]) throw new Error('change-control: threshold ' + r[0]); });
  })();
  var CC_ST = ['Request', 'Log', 'Impact & options', 'Decide', 'Update & tell'];
  var ccSt = function (a, cur) {
    CC_ST.forEach(function (s, k) { tone(a, 'pmg-b-c-s' + k, k < cur ? 'green' : k === cur ? 'amber' : 'gray'); });
  };
  var ccLog = function (a, rows) {
    a.text('pmg-b-c-log', hd('Change log') + (rows.length ? '<table class="pmg-b-tbl"><tr><th>ID</th><th>change</th><th>status</th></tr>' + rows.map(function (r) {
      var d = CC_DEC[r[1]];
      return '<tr><td><b>' + CC_LOG[r[0]][0] + '</b></td><td>' + CC_LOG[r[0]][1] + (rows.length > 2 ? '' : '<small>' + (r[1] === 'open' ? 'impact: pending' : sgn(CC_LOG[r[0]][2]) + ' d · ' + sgn(CC_LOG[r[0]][3]) + 'k · ' + CC_LOG[r[0]][4]) + '</small>') +
        '</td><td><span class="pmg-b-pill ' + d[1] + '">' + d[0] + '</span></td></tr>';
    }).join('') + '</table>' : li('(empty — nothing was ever asked for… officially)', 'pmg-b-warn')));
  };
  /* a bar comparing a baseline with a new value */
  var bar2 = function (label, base, now, unit, max, t) {
    return '<div class="pmg-b-b2"><span>' + label + '</span><div class="pmg-b-b2t"><i class="gray" style="width:' + (100 * base / max).toFixed(1) + '%">' + base + unit + '</i>' +
      (now > base ? '<i class="' + t + '" style="width:' + (100 * (now - base) / max).toFixed(1) + '%">' + sgn(now - base) + '</i>' : '') + '</div><b>' + now + unit + '</b></div>';
  };
  var CC_ALL = ['pmg-b-c-main', 'pmg-b-c-log', 'pmg-b-c-moral'].concat(CC_ST.map(function (s, k) { return 'pmg-b-c-s' + k; }));
  var CC_STS = CC_ST.map(function (s, k) { return 'pmg-b-c-s' + k; }).join(' ');
  var ccShow = function (a, cur, main, rows, extra) {
    ccSt(a, cur); a.text('pmg-b-c-main', main); ccLog(a, rows);
    paint(a, CC_ALL, CC_STS + ' pmg-b-c-main pmg-b-c-log ' + (extra || ''));
  };
  S.push({
    level: 'adv', id: 'change-control', title: 'Change Control', pillar: 'Control', file: 'change-control.md',
    tag: 'Say yes to change on purpose: <b>log</b> it, size its <b>impact</b>, let the right person <b>decide</b>, then update the baseline.',
    code: ccCode.join('\n'),
    html: CC_ST.map(function (s, k) {
      return I('pmg-b-c-s' + k, 16 + k * 152, 58, '<b>' + (k + 1) + '</b><span>' + s + '</span>', { w: 138, cls: 'pmg-b-st gray' + (k < CC_ST.length - 1 ? ' pmg-b-arr' : '') + ' hidden' });
    }).join('') +
      I('pmg-b-c-main', 16, 124, '', { w: 460, cls: 'card gray pmg-b-main hidden' }) +
      I('pmg-b-c-log', 492, 124, '', { w: 292, cls: 'card gray pmg-b-side hidden' }) +
      moral('pmg-b-c-moral', 'Change is fine. Surprise change is not — log it, size it, decide it'),
    steps: [
      { line: ccAt('“Quick favours”', 'Change is normal'), say: 'Hanami Travel’s app had a <b>' + CC_BASE_D + '-day</b> baseline. Five “quick favours”, each “only a day”, were never logged — now it is <b>' + (CC_BASE_D + CC_CREEP) + ' days</b> and nobody agreed to that.', run: function (a) {
        ccShow(a, -1, cap('Without change control') + '<div class="pmg-b-row">' + CC_FAVOURS.map(function (d, k) { return '<span class="chip amber">favour ' + (k + 1) + ' · ' + sgn(d) + ' d</span>'; }).join('') + '</div>' +
          bar2('schedule', CC_BASE_D, CC_BASE_D + CC_CREEP, ' d', 80, 'red') + li('No request, no impact check, no decision — this is <b>scope creep</b>.', 'pmg-b-warn'), []);
      }, wait: 4200 },
      { line: ccAt('1 Request'), say: 'Now Mika, the client, asks for something bigger: <b>loyalty points at checkout</b>. Step one: get it <b>in writing</b> — who, what and why.', run: function (a) {
        ccShow(a, 0, cap('Change request form') + '<div class="pmg-b-form">' + kv('From', 'Mika · client product owner') + kv('What', 'Loyalty points at checkout') +
          kv('Why', 'Bring customers back') + kv('Needed by', 'launch') + '</div>' + li('Writing it down turns a hallway wish into something you can size.'), []);
      }, wait: 3800 },
      { line: ccAt('2 Log'), say: 'Give it an ID and put it in the <b>change log</b>, even before anyone knows the cost. Nothing gets lost or done “on the side”.', run: function (a) {
        ccShow(a, 1, cap('Logged') + li('<b>CR-01</b> · loyalty points · raised by Mika') + li('Status: <b>open</b> · impact due in 2 days') +
          li('The log is the single list of every change, approved or not.'), [[0, 'open']]);
      }, wait: 3600 },
      { line: ccAt('3 Impact'), say: 'Size the impact on all five sides — not just “how many days”. CR-01 adds <b>' + CC_LOG[0][2] + ' days</b> on the critical path and <b>' + CC_LOG[0][3] + 'k</b>.', run: function (a) {
        ccShow(a, 2, cap('Impact of CR-01') + '<table class="pmg-b-tbl pmg-b-imp">' +
          '<tr><td>Scope</td><td>3 new screens, 1 new API</td></tr><tr><td>Time</td><td><b>' + sgn(CC_LOG[0][2]) + ' days</b> (on the critical path)</td></tr>' +
          '<tr><td>Cost</td><td><b>' + sgn(CC_LOG[0][3]) + 'k</b></td></tr><tr><td>Risk</td><td>new partner API we have not used</td></tr>' +
          '<tr><td>Quality</td><td>~40 more test cases</td></tr></table>', [[0, 'open']]);
      }, wait: 4200 },
      { line: ccAt('4 Options'), say: 'Offer <b>options</b>, not just a price: do it now, swap it for something of equal size, do it later, or don’t do it.', run: function (a) {
        ccShow(a, 2, cap('Options for CR-01') + '<div class="pmg-b-opts">' +
          '<div class="pmg-b-opt blue"><b>A · Now</b><small>' + sgn(CC_LOG[0][2]) + ' d · ' + sgn(CC_LOG[0][3]) + 'k</small></div>' +
          '<div class="pmg-b-opt green"><b>B · Swap</b><small>drop “wish list” (same size) · 0 d</small></div>' +
          '<div class="pmg-b-opt amber"><b>C · Later</b><small>phase 2, after launch</small></div>' +
          '<div class="pmg-b-opt red"><b>D · No</b><small>value too low for the cost</small></div></div>' +
          li('The person deciding should see the trade-off, not only a bill.'), [[0, 'open']]);
      }, wait: 4200 },
      { line: ccAt('5 Decide', '- Small', '- Bigger'), say: CC_LOG[0][2] + ' days is above the PM’s 1-day limit, so the <b>sponsor</b> decides. Ines picks <b>A</b>: loyalty points matter for revenue.', run: function (a) {
        ccShow(a, 3, cap('Who decides? (agreed at kickoff)') + '<div class="pmg-b-thr"><div class="green"><b>PM</b><small>≤ 1 day, no cost</small></div><div class="purple pmg-b-on"><b>Sponsor</b><small>anything bigger</small></div></div>' +
          li('CR-01: ' + CC_LOG[0][2] + ' days · ' + CC_LOG[0][3] + 'k → <b>sponsor</b>') + li('Decision: <b>approve option A</b> — Ines, 14 May, with the reason.', 'pmg-b-ok'), [[0, 'ok']]);
      }, wait: 4000 },
      { line: ccAt('6 Update'), say: 'Approved change becomes the <b>new baseline</b>: ' + CC_BASE_D + ' → <b>' + ccNewD + ' days</b>, ' + CC_BASE_K + 'k → <b>' + ccNewK + 'k</b>. Plans, WBS and risks follow.', run: function (a) {
        ccShow(a, 4, cap('New baseline') + bar2('schedule', CC_BASE_D, ccNewD, ' d', 80, 'blue') + bar2('budget', CC_BASE_K, ccNewK, 'k', 160, 'blue') +
          '<div class="pmg-b-row">' + ['WBS', 'schedule', 'budget', 'risk register', 'test plan'].map(function (s) { return '<span class="chip green">✓ ' + s + '</span>'; }).join('') + '</div>' +
          li('Now “late” is measured against 68 days, which everyone agreed to.'), [[0, 'ok']]);
      }, wait: 4200 },
      { line: ccAt('7 Tell'), say: 'Tell the team and stakeholders what changed and why, then <b>close</b> the CR in the log.', run: function (a) {
        ccShow(a, 5, cap('Message to the project channel') + '<div class="pmg-b-msg"><b>CR-01 approved:</b> loyalty points at checkout. Launch moves to <b>day ' + ccNewD + '</b>, budget <b>' + ccNewK + 'k</b>. ' +
          'Why: repeat customers drive revenue. Updated plan is in the project folder.</div>' + li('Everyone works from the same baseline again.', 'pmg-b-ok'), [[0, 'ok']]);
      }, wait: 4000 },
      { line: ccAt('Thresholds', '- Small', '- Bigger'), say: 'Over the project the log fills up: small CR-02 the PM approves alone; CR-03 waits for phase 2; CR-04 is declined. The baseline ends at <b>' + ccEndD + ' days</b> — every day explained.', run: function (a) {
        ccShow(a, 5, cap('End of project') + bar2('schedule', CC_BASE_D, ccEndD, ' d', 80, 'blue') + bar2('budget', CC_BASE_K, ccEndK, 'k', 160, 'blue') +
          li('Approved: ' + ccApproved.length + ' · phase 2: 1 · rejected: 1') + li('Compare: the unlogged favours added ' + CC_CREEP + ' days that nobody chose.', 'pmg-b-warn'),
          CC_LOG.map(function (r, k) { return [k, r[5]]; }), 'pmg-b-c-moral');
      }, wait: 4800 }
    ]
  });

  /* ======================= 3. Quality planning ======================= */
  var qpCode = [
    '# Quality planning · decide what good is',
    'Quality = meets needs and agreed criteria',
    'Gold plating (unasked extras) is not it',
    '',
    '# 1 Make it measurable',
    '“Fast” → 95% of pages load in ≤ 2 s',
    '“Easy” → 9 of 10 test users book alone',
    '',
    '# 2 QA and QC',
    'QA: check the process (reviews, audits)',
    'QC: check the product (tests, inspection)',
    '',
    '# 3 Plan checks where defects start',
    '- Review requirements and design early',
    '',
    '# 4 Cost of quality',
    'Good: prevention + appraisal',
    'Poor: internal + external failure',
    '',
    '# 5 Metrics with targets, then act',
    '- Missed target → find the main cause',
    '- Fix the process, not only the defect'
  ];
  var qpAt = finder(qpCode);
  /* cost of quality, k: prevention, appraisal, internal failure, external failure */
  var QP_CAT = [['prevention', 'green'], ['appraisal', 'blue'], ['internal failure', 'amber'], ['external failure', 'red']];
  var QP_A = [2, 6, 12, 20], QP_B = [6, 10, 6, 3];
  var qpTA = sum(QP_A), qpTB = sum(QP_B), qpSave = Math.round(100 * (qpTA - qpTB) / qpTA);
  /* defects found in testing by cause (Pareto) */
  var QP_PAR = [['Unclear requirements', 18], ['Coding slips', 9], ['Test data', 5], ['Environment', 3]];
  var qpPT = sum(QP_PAR.map(function (p) { return p[1]; }));
  var qpCum = (function () { var c = 0; return QP_PAR.map(function (p) { c += p[1]; return Math.round(100 * c / qpPT); }); })();
  /* metrics: [name, target, actual, met] */
  var QP_MET = [['Pages in ≤ 2 s (p95)', '≥ 95%', '97%', 1], ['Users who book alone', '≥ 9 of 10', '7 of 10', 0], ['Open critical defects', '0', '0', 1], ['Stories with clear criteria', '100%', '60%', 0]];
  (function () {
    if (qpTA !== 40 || qpTB !== 25 || qpSave !== 38) throw new Error('quality-planning: cost data');
    if (qpPT !== 35 || qpCum.join() !== '51,77,91,100') throw new Error('quality-planning: pareto data');
    if (sum(QP_A.slice(0, 2)) >= sum(QP_B.slice(0, 2)) || sum(QP_A.slice(2)) <= sum(QP_B.slice(2))) throw new Error('quality-planning: A vs B');
  })();
  var QK = 7;   /* px per k in the cost bars */
  var qpBar = function (p, vals, y) {
    var x = 132, out = '';
    vals.forEach(function (v, c) {
      out += I('pmg-b-q-' + p + c, x, y, v >= 3 ? String(v) : '', { w: v * QK, h: 34, cls: 'pmg-b-seg ' + QP_CAT[c][1] + ' hidden' });
      x += v * QK;
    });
    return out + I('pmg-b-q-' + p + 't', x + 10, y + 7, '= <b>' + sum(vals) + 'k</b>', { cls: 'pmg-b-tot2 hidden' });
  };
  var QP_ALL = ['pmg-b-q-main', 'pmg-b-q-side', 'pmg-b-q-moral', 'pmg-b-q-leg', 'pmg-b-q-la', 'pmg-b-q-lb', 'pmg-b-q-save', 'pmg-b-q-at', 'pmg-b-q-bt', 'pmg-b-q-ph']
    .concat(QP_A.map(function (v, c) { return 'pmg-b-q-a' + c; }), QP_B.map(function (v, c) { return 'pmg-b-q-b' + c; }),
      QP_PAR.map(function (p, k) { return 'pmg-b-q-p' + k; }));
  var QP_A_IDS = 'pmg-b-q-la pmg-b-q-at ' + QP_A.map(function (v, c) { return 'pmg-b-q-a' + c; }).join(' ');
  var QP_B_IDS = 'pmg-b-q-lb pmg-b-q-bt ' + QP_B.map(function (v, c) { return 'pmg-b-q-b' + c; }).join(' ');
  var QP_P_IDS = 'pmg-b-q-ph ' + QP_PAR.map(function (p, k) { return 'pmg-b-q-p' + k; }).join(' ');
  var qpShow = function (a, main, side, items) {
    if (main !== null) a.text('pmg-b-q-main', main);
    a.text('pmg-b-q-side', side);
    paint(a, QP_ALL, (main !== null ? 'pmg-b-q-main ' : '') + 'pmg-b-q-side ' + (items || ''));
  };
  var vm = function (from, to) { return '<div class="pmg-b-vm"><span class="pmg-b-vague">' + from + '</span><i>→</i><span class="pmg-b-meas">' + to + '</span></div>'; };
  S.push({
    level: 'adv', id: 'quality-planning', title: 'Quality Planning', pillar: 'Quality', file: 'quality-plan.md',
    tag: 'Decide what <b>good</b> means before you build, plan the checks, and spend on <b>prevention</b> instead of rework.',
    code: qpCode.join('\n'),
    html: I('pmg-b-q-main', 16, 56, '', { w: 480, cls: 'card gray pmg-b-main hidden' }) +
      I('pmg-b-q-side', 512, 56, '', { w: 268, cls: 'card gray pmg-b-side hidden' }) +
      I('pmg-b-q-leg', 16, 64, QP_CAT.map(function (c) { return '<span class="chip ' + c[1] + '">' + c[0] + '</span>'; }).join(''), { w: 480, cls: 'pmg-b-row hidden' }) +
      I('pmg-b-q-la', 20, 128, '<b>Project A</b><small>little prevention</small>', { w: 108, cls: 'pmg-b-blab hidden' }) +
      I('pmg-b-q-lb', 20, 218, '<b>Project B</b><small>prevention first</small>', { w: 108, cls: 'pmg-b-blab hidden' }) +
      qpBar('a', QP_A, 128) + qpBar('b', QP_B, 218) +
      I('pmg-b-q-save', 132, 290, '', { w: 340, cls: 'pmg-b-saveb hidden' }) +
      I('pmg-b-q-ph', 16, 60, 'Defects found in testing, by cause (' + qpPT + ')', { w: 480, cls: 'pmg-b-cap2 hidden' }) +
      QP_PAR.map(function (p, k) {
        return I('pmg-b-q-p' + k, 16, 96 + k * 62, '<span class="pmg-b-pn">' + p[0] + '</span><i class="' + (k === 0 ? 'red' : 'gray') + '" style="width:' + (p[1] * 13) + 'px">' + p[1] +
          '</i><em>cum. ' + qpCum[k] + '%</em>', { w: 480, cls: 'pmg-b-par hidden' });
      }).join('') +
      moral('pmg-b-q-moral', 'Plan quality in — you cannot inspect it in at the end'),
    steps: [
      { line: qpAt('Quality = meets', 'Gold plating'), say: 'For Midori Clinic’s booking app, <b>quality</b> means it does what patients and staff need, to criteria agreed up front — not extra polish nobody asked for.', run: function (a) {
        qpShow(a, cap('What quality is — and is not') + '<div class="pmg-b-two"><div class="green"><b>Fit for use</b><small>patients can book; staff see the day’s list</small></div>' +
          '<div class="blue"><b>Meets agreed criteria</b><small>written, testable, signed off</small></div></div>' +
          li('✗ <b>Gold plating</b>: animated calendars, 6 colour themes — cost and risk, no agreed value.', 'pmg-b-no'),
          hd('Quality plan · contents') + li('1 Quality criteria') + li('2 QA and QC activities') + li('3 Who checks what, when') + li('4 Metrics and targets') + li('5 What we do when we miss'));
      }, wait: 4200 },
      { line: qpAt('“Fast”', '“Easy”'), say: 'Turn vague wishes into <b>measurable</b> criteria. “Fast” and “easy” can’t be tested; “95% of pages in 2 seconds” can.', run: function (a) {
        qpShow(a, cap('Vague → measurable') + vm('“fast”', '95% of pages load in ≤ 2 s') + vm('“easy to use”', '9 of 10 test users book with no help') +
          vm('“reliable”', 'available 99.5% of clinic hours') + vm('“no bugs”', '0 open critical defects at launch'),
          hd('Why it matters') + li('The client and team agree <b>before</b> building.') + li('Each criterion becomes a test or a check.') + li('Sign-off is a fact, not a debate.', 'pmg-b-ok'));
      }, wait: 4200 },
      { line: qpAt('QA:', 'QC:'), say: '<b>QA</b> checks the <b>process</b> that makes the product; <b>QC</b> checks the <b>product</b> itself. You need both.', run: function (a) {
        qpShow(a, cap('Two kinds of checking') + '<div class="pmg-b-two"><div class="purple"><b>QA · quality assurance</b><small>Are we working the right way?</small>' +
          '<span>requirement reviews · coding standards · process audits · checklists</span></div>' +
          '<div class="blue"><b>QC · quality control</b><small>Is this output good?</small><span>tests · inspections · demos against criteria</span></div></div>' +
          li('QA prevents defects; QC finds them.'),
          hd('Example') + li('QA: every story gets a 15-min review with the clinic before build.') + li('QC: the booking flow runs against 40 test cases each release.'));
      }, wait: 4000 },
      { line: qpAt('# 3 Plan checks', '- Review requirements'), say: 'Plan a check for every phase, starting <b>early</b>. A defect is usually cheapest to fix in the phase where it was made.', run: function (a) {
        qpShow(a, cap('Checks across the project') + '<div class="pmg-b-tlq">' + [['Requirements', 'review with clinic', 'purple'], ['Design', 'design review', 'purple'],
          ['Build', 'code review + unit tests', 'blue'], ['Test', 'system tests', 'blue'], ['Accept', 'clinic UAT', 'green']].map(function (p) {
          return '<div class="' + p[2] + '"><b>' + p[0] + '</b><small>' + p[1] + '</small></div>';
        }).join('') + '</div>' + li('Found in the same phase: a quick edit. Found by a patient after launch: a fix, a release, an apology.'),
          hd('Who checks') + li('Requirements: Aya (analyst) + clinic lead') + li('Code: a second developer') + li('UAT: two reception staff'));
      }, wait: 4200 },
      { line: qpAt('# 4 Cost of quality', 'Good:', 'Poor:'), say: 'The <b>cost of quality</b> has four parts. Project A saved on prevention and paid in failures: <b>' + qpTA + 'k</b> in total.', run: function (a) {
        qpShow(a, null, hd('Cost of quality') + li('<b>Prevention</b>: training, reviews, clear criteria', 'green') + li('<b>Appraisal</b>: testing, inspection', 'blue') +
          li('<b>Internal failure</b>: rework before release', 'amber') + li('<b>External failure</b>: fixes, support, refunds after release', 'red'),
          'pmg-b-q-leg ' + QP_A_IDS);
      }, wait: 4200 },
      { line: qpAt('Good:', 'Poor:'), say: 'Project B spent more on prevention and appraisal — and far less on failure: <b>' + qpTB + 'k</b>, about <b>' + qpSave + '% less</b> overall.', run: function (a) {
        a.text('pmg-b-q-save', '<span class="chip green">B costs ' + (qpTA - qpTB) + 'k less · −' + qpSave + '%</span>');
        qpShow(a, null, hd('Compare') + li('A: good ' + sum(QP_A.slice(0, 2)) + 'k · poor ' + sum(QP_A.slice(2)) + 'k', 'red') +
          li('B: good ' + sum(QP_B.slice(0, 2)) + 'k · poor ' + sum(QP_B.slice(2)) + 'k', 'green') + li('Failure costs grow late and hit customers. Spend early.'),
          'pmg-b-q-leg pmg-b-q-save ' + QP_A_IDS + ' ' + QP_B_IDS);
      }, wait: 4400 },
      { line: qpAt('# 5 Metrics'), say: 'Track a few <b>metrics with targets</b>. Two are missing: only 7 of 10 users book alone, and 60% of stories have clear criteria.', run: function (a) {
        qpShow(a, cap('Quality dashboard · sprint 6') + '<table class="pmg-b-tbl pmg-b-met"><tr><th>metric</th><th>target</th><th>actual</th><th></th></tr>' + QP_MET.map(function (m) {
          return '<tr class="' + (m[3] ? 'green' : 'red') + '"><td>' + m[0] + '</td><td>' + m[1] + '</td><td><b>' + m[2] + '</b></td><td>' + (m[3] ? '✓' : '✗') + '</td></tr>';
        }).join('') + '</table>', hd('Good metrics') + li('Few, tied to the criteria') + li('Have a target and an owner') + li('Trigger an action when missed', 'pmg-b-ok'));
      }, wait: 4200 },
      { line: qpAt('- Missed target'), say: 'A <b>Pareto</b> chart of the ' + qpPT + ' defects shows one cause dominates: unclear requirements make up <b>' + qpCum[0] + '%</b>.', run: function (a) {
        qpShow(a, null, hd('Read the Pareto') + li('Sort causes, biggest first.') + li('“Unclear requirements”: ' + QP_PAR[0][1] + ' of ' + qpPT + ' = <b>' + qpCum[0] + '%</b>.', 'red') +
          li('Top two causes: ' + qpCum[1] + '% — fix these first.'), QP_P_IDS);
      }, wait: 4200 },
      { line: qpAt('- Fix the process'), say: 'Don’t just fix the 18 bugs — fix <b>why</b> they happen: add example-based acceptance criteria and a short review with the clinic to every story.', run: function (a) {
        qpShow(a, null, hd('Process fix (QA)') + li('Every story: 3 concrete examples of “done”.', 'green') + li('15-min review with the clinic before build.', 'green') +
          li('Re-check the metric after 2 sprints.') + li('Deming: build quality into the process.', 'pmg-b-ok'), QP_P_IDS + ' pmg-b-q-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'earned-value': {
      facts: [
        ['PV / EV / AC', 'planned value (budget of work scheduled), earned value (budget of work done), actual cost (what the done work cost)'],
        ['SV, CV', 'EV − PV and EV − AC; negative means behind schedule or over budget'],
        ['SPI, CPI', 'EV / PV and EV / AC; below 1 is bad. CPI tends to be stable once a project is a fair way in, so it is useful for forecasts'],
        ['EAC', 'estimate at completion. BAC / CPI assumes the current cost trend continues; AC + (BAC − EV) assumes the rest goes to plan'],
        ['TCPI', '(BAC − EV) / (BAC − AC): the efficiency needed on the remaining work to finish on budget'],
        ['Earned schedule', 'a refinement that measures schedule in time units; plain SPI drifts back to 1.0 at the end of a late project']
      ],
      pitfalls: [
        'Comparing actual cost with planned value directly — it mixes up “late” and “cheap”.',
        'Generous % complete (“90% done” for weeks) — use 0/100 or 50/50 rules for small work packages.',
        'Reporting ratios without a plain sentence and a proposal.',
        'Treating EAC as a fate rather than a warning you can act on.'
      ],
      uses: [
        'Monthly status for a fixed-budget project with a clear WBS.',
        'Spotting trouble early: CPI and SPI below about 0.9 deserve a conversation.',
        'Agile variants exist too: earned value per completed story points against a release plan.'
      ],
      interview: [
        { q: 'PV = 50, EV = 40, AC = 48. What is the status?', a: 'SV = −10 and SPI = 0.8: behind schedule. CV = −8 and CPI ≈ 0.83: over budget. If the trend continues, EAC = 100 / 0.83 ≈ 120.' },
        { q: 'Why do we need EV at all — isn’t comparing spend with plan enough?', a: 'Spend vs plan can look perfect while little work is done. EV measures progress in the same unit as cost, so you can separate schedule and cost problems.' }
      ]
    },

    'change-control': {
      facts: [
        ['Baseline', 'the approved version of scope, schedule and cost that progress is measured against'],
        ['Change request (CR)', 'a written request with an ID, logged before it is sized or decided'],
        ['Impact analysis', 'effects on scope, schedule, cost, risk and quality — plus options'],
        ['Change control board', 'the group (or the sponsor) authorised to approve larger changes; thresholds are agreed up front'],
        ['Scope creep', 'uncontrolled growth in scope, often through many small unlogged favours'],
        ['Related lesson', 'Methodologies → Waterfall covers why late change costs more; this lesson is the day-to-day process']
      ],
      pitfalls: [
        'Doing “small” favours without logging them.',
        'Sizing only days and ignoring risk and quality.',
        'Presenting a price without options (swap, later, no).',
        'Approving a change but never updating the baseline — then calling the project “late”.'
      ],
      uses: [
        'Client projects, especially fixed-price ones, where scope is part of the contract.',
        'Internal projects with a sponsor and a fixed launch date.',
        'In agile teams the backlog absorbs most change; release-level scope, budget or date changes still need a decision.'
      ],
      interview: [
        { q: 'A senior client asks a developer directly for a “tiny” extra feature. What do you do?', a: 'Thank them, log it as a CR, size the impact quickly, and route it by the agreed threshold. Tell the developer to point such asks to the CR process.' },
        { q: 'What goes into an impact analysis?', a: 'Scope, schedule (is it on the critical path?), cost, risk and quality effects, and options such as swap, defer or decline.' }
      ]
    },

    'quality-planning': {
      facts: [
        ['Quality', 'conformance to agreed requirements and fitness for use (Crosby; Juran)'],
        ['QA vs QC', 'QA improves and checks the process; QC inspects and tests the outputs'],
        ['Cost of quality', 'prevention + appraisal (cost of good quality) and internal + external failure (cost of poor quality)'],
        ['Pareto', 'a bar chart of causes sorted by size; often a few causes explain most defects'],
        ['Deming', 'quality comes from improving the process, not from inspecting at the end (plan–do–check–act)'],
        ['Related lessons', 'Methodologies → V-Model covers test levels; this lesson is about planning quality for the whole project']
      ],
      pitfalls: [
        'Vague criteria (“fast”, “user-friendly”) that nobody can test.',
        'Leaving all quality work to a test phase at the end.',
        'Gold plating: adding unasked extras and calling it quality.',
        'Tracking many metrics with no target, owner or action.'
      ],
      uses: [
        'A one-page quality plan at the start of any project.',
        'Agreeing acceptance criteria and a definition of done with a client.',
        'Running a Pareto on defects every few sprints to choose a process fix.'
      ],
      interview: [
        { q: 'What is the difference between QA and QC?', a: 'QA is about the process — reviews, standards, audits — and aims to prevent defects. QC checks the product — tests, inspections — and finds defects.' },
        { q: 'How would you justify spending more on reviews?', a: 'With the cost of quality: prevention and appraisal are usually much cheaper than rework and failures found by customers. Show the failure costs of the last project.' }
      ]
    }
  });
})();
