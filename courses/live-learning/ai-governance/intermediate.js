/* AI Governance & Regulation track — Intermediate lessons (level 'mid'): an AI inventory and risk register,
 * AI impact assessments, and model cards & transparency.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Company, people and systems are fictional (Brightwell Co., as in the Foundations lessons).
 * Laws are described by structure, as of 2026. General education, not legal advice.
 * CSS: intermediate.css (prefix agv-a-); shared pieces (side card, rows, bars, people) live in core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (n, d) { return Math.round(n / d * 1000) / 10; };
  var check = function (ok, nm) { if (!ok) throw new Error('ai-governance intermediate ' + nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('ai-governance ' + nm + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    [].concat(on).join(' ').split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    var shown = all.filter(function (k) { return keep[k]; });
    if (shown.length) a.show(shown);
  };
  /* set exactly these modifier classes (from the list `all`) on an element */
  var mods = function (a, id, all, on) { a.rm(id, all.join(' ')); if (on.length) a.add(id, on.join(' ')); };
  var FIG = '<svg class="agv-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="agv-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="agv-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="agv-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="agv-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="agv-a-mo" d="M26.5 25.5 Q32 29.5 37.5 25.5"/></svg>';
  var fig = function (id, x, y, name, role, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'agv-a-fig ' + (t || 'gray') + ' hidden' });
  };
  var side = function (id, y) { return I(id, 516, y || 60, '', { w: 264, cls: 'card gray agv-a-side hidden' }); };
  var li = function (html, t) { return '<div class="agv-a-li' + (t ? ' ' + t : '') + '">' + html + '</div>'; };
  var kv = function (k, v, t) { return '<div class="agv-a-kv' + (t ? ' ' + t : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var bar = function (lab, n, d, t, shown) {
    return '<div class="agv-a-bar ' + (t || 'blue') + '"><span>' + lab + '</span><span class="agv-a-track"><i style="width:' +
      (n / d * 100).toFixed(1) + '%"></i></span><b>' + (shown === undefined ? n : shown) + '</b></div>';
  };
  var note = function (html) { return '<div class="agv-a-note">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. AI inventory & risk register ======================= */
  var ivCode = [
    '# AI inventory: you can’t govern what',
    '  you can’t see',
    '- Search 4 sources: purchases, expense',
    '  claims, app & plug-in lists, a survey',
    '',
    '# One row per AI USE',
    '- Name · owner · purpose · vendor/model',
    '- Data used · people affected · status',
    '',
    '# Triage: four yes/no questions',
    'P: uses personal data?',
    'R: affects jobs, money, rights?',
    'D: decides or strongly shapes a decision?',
    'C: customer-facing?',
    '- R and D → high · P or C → medium · else low',
    '',
    '# Risk register: one row per RISK',
    '- Score = likelihood (1–5) × impact (1–5)',
    '- 12+ red · 6–11 amber · 1–5 green',
    '- Add controls → re-score the residual risk',
    '',
    '# Keep it alive',
    '- Owner + next review date on every row',
    '- Update on: new use, model change,',
    '  incident, quarterly review',
    '',
    'General education, not legal advice.'
  ];
  var ivAt = finder(ivCode, 'ai-inventory');
  var IV_SRC = [['Purchases', 'blue'], ['Expenses', 'amber'], ['App lists', 'purple'], ['Survey', 'green']];
  /* [name, owner, sources, P, R, D, C] — the same 11 uses as in “Why AI Governance” */
  var IV_U = [
    ['CV screener', 'Kenji · HR', [0, 3], 1, 1, 1, 0],
    ['Support chatbot', 'Ana · Support', [0, 2, 3], 1, 0, 0, 1],
    ['Demand forecast', 'Leo · Supply', [0, 3], 0, 0, 0, 0],
    ['Return-fraud flags', 'Sami · Stores', [0], 1, 1, 1, 1],
    ['Public chat tool', 'Noor · IT', [1], 1, 0, 0, 0],
    ['Meeting transcriber', 'Noor · IT', [2], 1, 0, 0, 0],
    ['Price suggestions', 'Eli · Pricing', [0], 0, 0, 0, 1],
    ['Code assistant', 'Tao · Eng.', [2], 0, 0, 0, 0],
    ['Ad copy writer', 'Rio · Mktg', [1], 0, 0, 0, 0],
    ['Translation plug-in', 'Ivy · Ops', [2], 0, 0, 0, 0],
    ['Slide maker', 'Ben · Sales', [1], 0, 0, 0, 0]
  ];
  var IV_SRC_N = IV_SRC.map(function (_, s) { return IV_U.filter(function (u) { return u[2].indexOf(s) >= 0; }).length; });
  check(IV_SRC_N.join() === '5,3,4,3' && IV_U.every(function (u) { return u[2].length > 0; }), 'ai-inventory sources');
  var ivTier = function (u) { return u[4] && u[5] ? 0 : (u[3] || u[6]) ? 1 : 2; };
  var IV_TIER = IV_U.map(ivTier);
  var IV_TN = [0, 1, 2].map(function (t) { return IV_TIER.filter(function (x) { return x === t; }).length; });
  check(IV_TN.join() === '2,4,5', 'ai-inventory tiers');
  var IV_TT = ['red', 'amber', 'green'], IV_TL = ['high', 'medium', 'low'];
  /* risk register: [id, system, risk, L, I, residual L, residual I, control] */
  var IV_R = [
    ['R1', 'CV screener', 'scores career gaps lower', 3, 5, 2, 5, 'drop the gap feature · bias test each release · a person reviews every rejection'],
    ['R2', 'Support chatbot', 'promises refunds policy forbids', 4, 3, 2, 3, 'answer only from policy text · hand off exceptions'],
    ['R3', 'Public chat tool', 'customer data pasted in', 3, 4, 1, 4, 'block it · approved internal tool · training'],
    ['R4', 'Return-fraud flags', 'unequal flags by area', 3, 4, 3, 4, ''],
    ['R5', 'Demand forecast', 'drifts after new stores open', 3, 2, 3, 2, ''],
    ['R6', 'Meeting transcriber', 'records people without notice', 2, 3, 2, 3, '']
  ];
  var band = function (s) { return s >= 12 ? 'red' : s >= 6 ? 'amber' : 'green'; };
  var IV_SC = IV_R.map(function (r) { return r[3] * r[4]; }), IV_RS = IV_R.map(function (r) { return r[5] * r[6]; });
  check(IV_SC.join() === '15,12,12,12,6,6' && IV_RS.slice(0, 3).join() === '10,6,4', 'ai-inventory scores');
  check(IV_SC.filter(function (s) { return band(s) === 'red'; }).length === 4, 'ai-inventory bands');
  /* heat map geometry: likelihood → x, impact → y (5 at the top) */
  var HM_X = 330, HM_Y = 92, HM_C = 34;
  var hmPos = function (k, L, Im, res) {
    var same = IV_R.map(function (r, j) { return [j, res && j < 3 ? r[5] : r[3], res && j < 3 ? r[6] : r[4]]; })
      .filter(function (q) { return q[1] === L && q[2] === Im; }).map(function (q) { return q[0]; });
    var i = same.indexOf(k), n = same.length;
    var off = n > 1 ? (i === 0 ? -7 : 7) : 0;
    return { x: HM_X + (L - 1) * HM_C + 6 + off, y: HM_Y + (5 - Im) * HM_C + 6 + (n > 1 ? (i === 0 ? -5 : 5) : 0) };
  };
  var IV_DOTS = ids('agv-a-i-d', IV_R.length), IV_RR = ids('agv-a-i-r', IV_R.length);
  var IV_ALL = ['agv-a-i-tbl', 'agv-a-i-side', 'agv-a-i-hm', 'agv-a-i-ax', 'agv-a-i-moral'].concat(ids('agv-a-i-s', 4), IV_DOTS, IV_RR);
  var IV_COLS = ['agv-a-c-own', 'agv-a-c-q', 'agv-a-c-tier'];
  var ivRows = function (a, hot) { IV_U.forEach(function (_, k) { if (hot.indexOf(k) >= 0) a.add('agv-a-i-u' + k, 'agv-a-hot'); else a.rm('agv-a-i-u' + k, 'agv-a-hot'); }); };
  var ivDots = function (a, res) {
    IV_R.forEach(function (r, k) {
      var L = res && k < 3 ? r[5] : r[3], Im = res && k < 3 ? r[6] : r[4], p = hmPos(k, L, Im, res);
      a.move('agv-a-i-d' + k, p.x, p.y); tone(a, 'agv-a-i-d' + k, band(L * Im));
      a.text('agv-a-i-r' + k + 's', res && k < 3 ? '<s>' + IV_SC[k] + '</s> ' + L * Im : IV_SC[k]);
      tone(a, 'agv-a-i-r' + k, band(L * Im));
    });
  };
  var tick = function (v) { return v ? '<i class="agv-a-yes">✓</i>' : '<i class="agv-a-no">·</i>'; };

  S.push({
    level: 'mid', id: 'ai-inventory', title: 'AI Inventory & Risk Register', pillar: 'Operations', file: 'ai-inventory.md',
    tag: 'List every AI <b>use</b>, triage it with four questions, then score its <b>risks</b> and track the controls.',
    code: ivCode.join('\n'),
    html: svg('') +
      IV_SRC.map(function (s, k) {
        return I('agv-a-i-s' + k, 20 + k * 121, 36, '<i class="agv-a-sd ' + s[1] + '"></i><span>' + s[0] + '</span><b>' + IV_SRC_N[k] + '</b>', { w: 114, h: 34, cls: 'agv-a-src ' + s[1] + ' hidden' });
      }).join('') +
      I('agv-a-i-tbl', 20, 80, '<div class="agv-a-tr agv-a-th"><span>AI use</span><span class="agv-a-col-own">owner</span><span>found via</span>' +
        '<span class="agv-a-col-q">P</span><span class="agv-a-col-q">R</span><span class="agv-a-col-q">D</span><span class="agv-a-col-q">C</span><span class="agv-a-col-tier">tier</span></div>' +
        IV_U.map(function (u, k) {
          return '<div class="agv-a-tr" id="agv-a-i-u' + k + '"><span><b>' + u[0] + '</b></span><span class="agv-a-col-own">' + u[1] + '</span><span>' +
            IV_SRC.map(function (s, j) { return '<i class="agv-a-sd ' + (u[2].indexOf(j) >= 0 ? s[1] : 'agv-a-off') + '"></i>'; }).join('') + '</span>' +
            [3, 4, 5, 6].map(function (c) { return '<span class="agv-a-col-q">' + tick(u[c]) + '</span>'; }).join('') +
            '<span class="agv-a-col-tier"><em class="agv-a-tg ' + IV_TT[IV_TIER[k]] + '">' + IV_TL[IV_TIER[k]] + '</em></span></div>';
        }).join(''), { w: 480, cls: 'agv-a-tbl hidden' }) +
      IV_R.map(function (r, k) {
        return I('agv-a-i-r' + k, 20, 92 + k * 46, '<span class="agv-a-rid">' + r[0] + '</span><span class="agv-a-rtx"><b>' + r[1] + '</b><small>' + r[2] + '</small></span>' +
          '<span class="agv-a-rsc"><small>L' + r[3] + '×I' + r[4] + '</small><b id="agv-a-i-r' + k + 's">' + IV_SC[k] + '</b></span>', { w: 292, h: 40, cls: 'agv-a-risk gray hidden' });
      }).join('') +
      I('agv-a-i-hm', HM_X, HM_Y, range(25).map(function (c) {
        var L = c % 5 + 1, Im = 5 - Math.floor(c / 5);
        return '<i class="' + band(L * Im) + '"></i>';
      }).join(''), { w: HM_C * 5, h: HM_C * 5, cls: 'agv-a-hm hidden' }) +
      I('agv-a-i-ax', HM_X, HM_Y + HM_C * 5 + 6, '<span>→ likelihood</span><span>↑ impact</span>', { w: HM_C * 5, cls: 'agv-a-ax hidden' }) +
      IV_R.map(function (r, k) { var p = hmPos(k, r[3], r[4], false); return I('agv-a-i-d' + k, p.x, p.y, r[0], { w: 22, h: 22, cls: 'agv-a-dot ' + band(IV_SC[k]) + ' hidden' }); }).join('') +
      side('agv-a-i-side', 84) +
      moral('agv-a-i-moral', 'Find it · own it · triage it · score it · review it'),
    steps: [
      { line: ivAt('# AI inventory', 'you can’t see', '- Search 4 sources', 'claims, app'), say: 'Step one: <b>find</b> every AI use. Four sources together reveal all ' + IV_U.length + ' — no single source finds more than ' + Math.max.apply(null, IV_SRC_N) + '.', run: function (a) {
        mods(a, 'agv-a-i-tbl', IV_COLS, []); ivRows(a, []); ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">Found by each source</div>' + IV_SRC.map(function (s, k) { return bar(s[0], IV_SRC_N[k], IV_U.length, s[1]); }).join('') +
          note('The survey alone found only ' + IV_SRC_N[3] + '. Free tools hide in expense claims and browser plug-ins.'));
        tone(a, 'agv-a-i-side', 'blue');
        paint(a, IV_ALL, ['agv-a-i-tbl', 'agv-a-i-side'].concat(ids('agv-a-i-s', 4)));
      }, wait: 3800 },
      { line: ivAt('# One row per AI USE', '- Name · owner', '- Data used'), say: 'Each <b>use</b> gets one row — and a named <b>owner</b> in the business, not just in IT.', run: function (a) {
        mods(a, 'agv-a-i-tbl', IV_COLS, ['agv-a-c-own']); ivRows(a, [0]); ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">Row · CV screener</div>' + kv('owner', 'Kenji · HR') + kv('purpose', 'rank applicants') +
          kv('vendor / model', 'HireRank (fictional)') + kv('data', 'CVs, test scores') + kv('people affected', 'job applicants') + kv('status', 'live since 2025') +
          note('One tool used for two jobs = two rows.'));
        tone(a, 'agv-a-i-side', 'blue');
        paint(a, IV_ALL, ['agv-a-i-tbl', 'agv-a-i-side'].concat(ids('agv-a-i-s', 4)));
      }, wait: 3800 },
      { line: ivAt('# Triage:', 'P: uses', 'R: affects', 'D: decides', 'C: customer'), say: 'Triage with four quick yes/no questions: <b>P</b>ersonal data? <b>R</b>ights or money? <b>D</b>ecision? <b>C</b>ustomer-facing?', run: function (a) {
        mods(a, 'agv-a-i-tbl', IV_COLS, ['agv-a-c-own', 'agv-a-c-q']); ivRows(a, []); ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">Four questions</div>' + li('<b>P</b> · uses personal data?') + li('<b>R</b> · affects jobs, money, housing, rights?') +
          li('<b>D</b> · decides, or strongly shapes, a decision about a person?') + li('<b>C</b> · faces customers directly?') + note('Two minutes per row. Deep work comes later, only where needed.'));
        tone(a, 'agv-a-i-side', 'purple');
        paint(a, IV_ALL, ['agv-a-i-tbl', 'agv-a-i-side'].concat(ids('agv-a-i-s', 4)));
      }, wait: 3800 },
      { line: ivAt('- R and D → high'), say: 'A simple rule turns answers into a tier: <b>' + IV_TN[0] + '</b> high, <b>' + IV_TN[1] + '</b> medium, <b>' + IV_TN[2] + '</b> low.', run: function (a) {
        mods(a, 'agv-a-i-tbl', IV_COLS, ['agv-a-c-own', 'agv-a-c-q', 'agv-a-c-tier']);
        ivRows(a, IV_TIER.map(function (t, k) { return t === 0 ? k : -1; }).filter(function (k) { return k >= 0; })); ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">Tier rule</div>' + li('R <b>and</b> D → <b>high</b>: deep review, impact assessment', 'red') +
          li('P <b>or</b> C → <b>medium</b>: standard review', 'amber') + li('otherwise → <b>low</b>: light check', 'green') +
          IV_TL.map(function (t, k) { return bar(t, IV_TN[k], IV_U.length, IV_TT[k]); }).join(''));
        tone(a, 'agv-a-i-side', 'amber');
        paint(a, IV_ALL, ['agv-a-i-tbl', 'agv-a-i-side'].concat(ids('agv-a-i-s', 4)));
      }, wait: 3800 },
      { line: ivAt('# Risk register', '- Score ='), say: 'Now the <b>risk register</b>: one row per <b>risk</b>, scored likelihood × impact. Career-gap bias: 3 × 5 = <b>' + IV_SC[0] + '</b>.', run: function (a) {
        ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">Scoring · 1 to 5</div>' + kv('likelihood 3', 'could happen') + kv('impact 5', 'unfair hiring decisions') +
          kv('score', '3 × 5 = ' + IV_SC[0], 'red') + note('Inventory = what AI we have. Register = what could go wrong with it.'));
        tone(a, 'agv-a-i-side', 'red');
        paint(a, IV_ALL, ['agv-a-i-side'].concat(IV_RR));
        if (!a.instant) IV_RR.forEach(function (id, k) { a.later(k * 140, function () { a.flash(id); }); });
      }, wait: 3800 },
      { line: ivAt('- 12+ red'), say: 'Plot them on a <b>heat map</b>: four risks score 12 or more — <b>red</b>, act first.', run: function (a) {
        ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">Bands</div>' + kv('12 – 25', 'red · act now', 'red') + kv('6 – 11', 'amber · plan', 'amber') + kv('1 – 5', 'green · watch', 'green') +
          note('Pick your bands once and keep them, so scores compare over time.'));
        tone(a, 'agv-a-i-side', 'gray');
        paint(a, IV_ALL, ['agv-a-i-side', 'agv-a-i-hm', 'agv-a-i-ax'].concat(IV_RR, IV_DOTS));
      }, wait: 3600 },
      { line: ivAt('- Add controls'), say: 'Add <b>controls</b> and re-score what is left: R1 ' + IV_SC[0] + ' → ' + IV_RS[0] + ', R2 ' + IV_SC[1] + ' → ' + IV_RS[1] + ', R3 ' + IV_SC[2] + ' → ' + IV_RS[2] + '.', run: function (a) {
        ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">Controls → residual risk</div>' +
          IV_R.slice(0, 3).map(function (r, k) { return li('<b>' + r[0] + '</b> ' + r[7] + ' · <b>' + IV_SC[k] + ' → ' + IV_RS[k] + '</b>', band(IV_RS[k])); }).join('') +
          note('Impact often stays the same; controls mostly cut likelihood.'));
        tone(a, 'agv-a-i-side', 'green');
        paint(a, IV_ALL, ['agv-a-i-side', 'agv-a-i-hm', 'agv-a-i-ax'].concat(IV_RR, IV_DOTS));
        a.later(400, function () { ivDots(a, true); });
      }, wait: 4000 },
      { line: ivAt('# Keep it alive', '- Owner + next review', '- Update on:', 'incident, quarterly'), say: 'A register is <b>alive</b>: every row has an owner and a review date, and it is updated on every change or incident.', run: function (a) {
        ivDots(a, true);
        a.text('agv-a-i-side', '<div class="hd">R4 · still red</div>' + kv('owner', 'Sami · Stores') + kv('next step', 'impact assessment') + kv('review by', 'end of next month') +
          li('Update triggers: new use · model or vendor change · incident · each quarter') + note('R4 gets a full impact assessment — the next lesson.'));
        tone(a, 'agv-a-i-side', 'amber');
        paint(a, IV_ALL, ['agv-a-i-side', 'agv-a-i-hm', 'agv-a-i-ax'].concat(IV_RR, IV_DOTS));
        a.add('agv-a-i-r3', 'glow');
      }, wait: 3800 },
      { line: ivAt('General education'), say: 'Find it, own it, triage it, score it, review it. The two lists together answer “what AI do we have, and what are we doing about it?”', run: function (a) {
        ivDots(a, true); a.rm('agv-a-i-r3', 'glow');
        mods(a, 'agv-a-i-tbl', IV_COLS, ['agv-a-c-own', 'agv-a-c-q', 'agv-a-c-tier']); ivRows(a, []);
        a.text('agv-a-i-side', '<div class="hd">Two lists</div>' + kv('inventory', IV_U.length + ' AI uses') + kv('register', IV_R.length + ' risks') +
          kv('red after controls', IV_R.filter(function (r, k) { return band(k < 3 ? IV_RS[k] : IV_SC[k]) === 'red'; }).length, 'red') + note('General education, not legal advice.'));
        tone(a, 'agv-a-i-side', 'green');
        paint(a, IV_ALL, ['agv-a-i-side', 'agv-a-i-hm', 'agv-a-i-ax', 'agv-a-i-moral'].concat(IV_RR, IV_DOTS));
      }, wait: 4000 }
    ]
  });
  /* the step above shows 1 red after controls (R4) */
  check(IV_R.filter(function (r, k) { return band(k < 3 ? IV_RS[k] : IV_SC[k]) === 'red'; }).length === 1, 'ai-inventory residual');

  /* ======================= 2. AI impact assessments ======================= */
  var iaCode = [
    '# AI impact assessment (AIA)',
    '- Before launch, and again on big changes',
    '- Brightwell case: return-fraud flags',
    '',
    '1. Describe: purpose, data, how it decides',
    '2. People: who benefits, who bears risk?',
    '3. Harms: what could go wrong, how badly?',
    '4. Measure: test on real-looking data',
    '5. Mitigate: change the design',
    '6. Decide: go / go with conditions / no-go',
    '',
    '# Pilot: 2,000 returns',
    '- 120 flagged, 30 confirmed → 25% right',
    '- North 4.0% flagged vs South 8.0%',
    '- Limit we chose: gap ratio ≤ 1.25',
    '',
    '# Mitigations',
    '- Drop postcode (a proxy for area)',
    '- A flag = a check, never a refusal',
    '- Customers can explain; staff script',
    '- Re-test: 70 flagged, 28 right → 40%',
    '- North 3.4% vs South 3.6% → ratio 1.06',
    '',
    '# Related assessments (as of 2026)',
    '- DPIA under GDPR for high privacy risk',
    '- FRIA under the EU AI Act for some',
    '  deployers of high-risk AI',
    '',
    'General education, not legal advice.'
  ];
  var iaAt = finder(iaCode, 'impact-assessment');
  var IA_PH = ['Describe', 'People', 'Harms', 'Measure', 'Mitigate', 'Decide'];
  var IA_N = 2000, IA_AREA = 1000, IA_LIMIT = 1.25;
  var IA_B = { north: 40, south: 80, conf: 30 }, IA_A = { north: 34, south: 36, conf: 28 };
  var iaFl = function (r) { return r.north + r.south; };
  var IA_B_FL = iaFl(IA_B), IA_A_FL = iaFl(IA_A);
  var IA_B_P = pct(IA_B.conf, IA_B_FL), IA_A_P = pct(IA_A.conf, IA_A_FL);
  var IA_B_R = Math.round(IA_B.south / IA_B.north * 100) / 100, IA_A_R = Math.round(IA_A.south / IA_A.north * 100) / 100;
  check(IA_B_FL === 120 && IA_A_FL === 70 && IA_B_P === 25 && IA_A_P === 40 && IA_B.north + IA_B.south <= IA_N, 'impact-assessment flags');
  check(IA_B_R === 2 && IA_A_R === 1.06 && IA_B_R > IA_LIMIT && IA_A_R <= IA_LIMIT, 'impact-assessment ratio');
  check(pct(IA_B.north, IA_AREA) === 4 && pct(IA_B.south, IA_AREA) === 8 && pct(IA_A.north, IA_AREA) === 3.4 && pct(IA_A.south, IA_AREA) === 3.6, 'impact-assessment rates');
  var IA_HON_B = IA_B_FL - IA_B.conf, IA_HON_A = IA_A_FL - IA_A.conf;
  check(IA_HON_B === 90 && IA_HON_A === 42, 'impact-assessment honest');
  /* pipeline boxes: [label, sub before, sub after] */
  var IA_BOX = [['Return', 'at the till', 'at the till'], ['Model score', 'risk 0–100', 'risk 0–100'], ['Flag', 'refuse if high', 'ask for a check'], ['Staff', 'follow the flag', 'routine check · script'], ['Outcome', 'refund or refuse', 'customer can explain']];
  var IA_DATA = ['purchase history', 'return history', 'store', 'postcode'];
  var IA_PEOPLE = [['Rin', 'customer', 'blue', 'quick refunds', 'wrongly suspected'], ['Jo', 'store staff', 'purple', 'clear guidance', 'awkward moments'], ['Kai', 'fraud analyst', 'green', 'fewer losses', 'over-trusting the score'], ['South area', 'customers', 'amber', 'same service as North', 'flagged twice as often']];
  var IA_PILLS = ids('agv-a-a-p', 6), IA_BOXES = ids('agv-a-a-b', 5), IA_DC = ids('agv-a-a-c', 4), IA_FIGS = ids('agv-a-a-f', 4), IA_TAGS = ids('agv-a-a-t', 4);
  var IA_PIPE = IA_BOXES.concat(IA_DC, ['agv-a-a-dl']);
  var IA_ALL = ['agv-a-a-side', 'agv-a-a-pilot', 'agv-a-a-dec', 'agv-a-a-moral', 'agv-a-a-dl'].concat(IA_PILLS, IA_BOXES, IA_DC, IA_FIGS, IA_TAGS);
  var iaPh = function (a, k) { a.rm(IA_PILLS, 'agv-a-on agv-a-done'); IA_PILLS.forEach(function (id, j) { if (j < k) a.add(id, 'agv-a-done'); if (j === k) a.add(id, 'agv-a-on'); }); };
  var iaPipe = function (a, after) {
    IA_BOX.forEach(function (b, k) { a.text('agv-a-a-b' + k + 's', after ? b[2] : b[1]); });
    tone(a, ['agv-a-a-b2', 'agv-a-a-b3', 'agv-a-a-b4'], after ? 'green' : 'gray');
    if (after) a.add('agv-a-a-c3', 'agv-a-cut'); else a.rm('agv-a-a-c3', 'agv-a-cut');
  };
  var iaProxy = function (a, on) { tone(a, 'agv-a-a-c3', on ? 'red' : 'gray'); };
  var iaTags = function (a, mode) {
    IA_PEOPLE.forEach(function (p, k) {
      a.text('agv-a-a-t' + k, mode === 'harm' ? '⚠ ' + p[4] : '✓ ' + p[3]);
      tone(a, 'agv-a-a-t' + k, mode === 'harm' ? 'red' : 'green');
    });
  };
  var iaPilot = function (a, after) {
    var r = after ? IA_A : IA_B, fl = after ? IA_A_FL : IA_B_FL, p = after ? IA_A_P : IA_B_P, ra = after ? IA_A_R : IA_B_R;
    a.text('agv-a-a-pilot', '<div class="hd">' + (after ? 'Re-test after changes' : 'Pilot · ' + IA_N.toLocaleString('en') + ' returns') + '</div>' +
      '<div class="agv-a-tiles"><div><b>' + fl + '</b><small>flagged</small></div><div><b>' + r.conf + '</b><small>confirmed fraud</small></div>' +
      '<div class="' + (after ? 'green' : 'red') + '"><b>' + p + '%</b><small>flags that were right</small></div></div>' +
      bar('North · ' + IA_AREA, r.north, 100, 'blue', pct(r.north, IA_AREA).toFixed(1) + '%') + bar('South · ' + IA_AREA, r.south, 100, after ? 'blue' : 'red', pct(r.south, IA_AREA).toFixed(1) + '%') +
      kv('gap ratio South ÷ North', ra.toFixed(2) + (ra > IA_LIMIT ? ' ✗' : ' ✓'), ra > IA_LIMIT ? 'red' : 'green'));
    tone(a, 'agv-a-a-pilot', after ? 'green' : 'red');
  };

  S.push({
    level: 'mid', id: 'impact-assessment', title: 'AI Impact Assessments', pillar: 'Assessment', file: 'impact-assessment.md',
    tag: 'An impact assessment asks <b>who could be hurt and how</b> — then measures it and <b>changes the design</b> before launch.',
    code: iaCode.join('\n'),
    html: svg(range(4).map(function (k) { var x = 20 + k * 98 + 86; return wire('agv-a-a-w' + k, 'M' + x + ' 192 L' + (x + 10) + ' 192'); }).join('')) +
      IA_PH.map(function (p, k) { return I('agv-a-a-p' + k, 20 + k * 81, 40, '<i>' + (k + 1) + '</i>' + p, { w: 76, h: 32, cls: 'agv-a-ph hidden' }); }).join('') +
      IA_BOX.map(function (b, k) {
        return I('agv-a-a-b' + k, 20 + k * 98, 160, '<b>' + b[0] + '</b><small id="agv-a-a-b' + k + 's">' + b[1] + '</small>', { w: 88, h: 64, cls: 'agv-a-box gray hidden' });
      }).join('') +
      I('agv-a-a-dl', 20, 262, 'Data the model uses', { cls: 'label hidden' }) +
      IA_DATA.map(function (d, k) { return I('agv-a-a-c' + k, 20 + k * 120, 286, d, { w: 112, cls: 'agv-a-mini agv-a-dc gray hidden' }); }).join('') +
      IA_PEOPLE.map(function (p, k) {
        return fig('agv-a-a-f' + k, 46 + k * 120, 140, p[0], p[1], p[2]) +
          I('agv-a-a-t' + k, 20 + k * 120, 270, '', { w: 116, cls: 'agv-a-tag green hidden' });
      }).join('') +
      I('agv-a-a-pilot', 20, 96, '', { w: 480, cls: 'card red agv-a-pilot hidden' }) +
      I('agv-a-a-dec', 20, 96, '<div class="agv-a-stamp">GO · WITH CONDITIONS</div>' +
        '<div class="agv-a-li green">Flags only ask for a check — never refuse</div>' +
        '<div class="agv-a-li green">Gap ratio monitored monthly; pause if &gt; ' + IA_LIMIT + '</div>' +
        '<div class="agv-a-li green">Staff trained; customers can explain</div>' +
        '<div class="agv-a-sign"><span>Sami · owner ✓</span><span>AI review board ✓</span><span>Review in 3 months</span></div>', { w: 480, cls: 'card green agv-a-dec hidden' }) +
      side('agv-a-a-side', 96) +
      moral('agv-a-a-moral', 'A good assessment changes the design, not just the paperwork'),
    steps: [
      { line: iaAt('# AI impact assessment', '- Before launch', '- Brightwell case'), say: 'Risk R4 was red, so the return-fraud flags get a full <b>AI impact assessment</b>: six steps, done <b>before</b> launch.', run: function (a) {
        iaPh(a, -1); iaPipe(a, false); iaProxy(a, false); iaTags(a, 'ben');
        a.text('agv-a-a-side', '<div class="hd">Why now?</div>' + li('A model flags returns that look like fraud.') + li('It touches <b>customers</b> and could treat some <b>unfairly</b>.') +
          li('Cheapest time to change a design: before it ships.') + note('Also redo it when the purpose, data or model changes a lot.'));
        tone(a, 'agv-a-a-side', 'purple');
        paint(a, IA_ALL, ['agv-a-a-side'].concat(IA_PILLS, IA_PIPE));
        a.rm(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3'], 'drawn');
        if (!a.instant) a.flash(IA_PILLS);
      }, wait: 3800 },
      { line: iaAt('1. Describe'), say: '<b>Describe</b> it plainly: a score at the till; a high score flags the return; staff follow the flag.', run: function (a) {
        iaPh(a, 0); iaPipe(a, false); iaProxy(a, false); iaTags(a, 'ben');
        a.text('agv-a-a-side', '<div class="hd">1 · Describe</div>' + kv('purpose', 'cut return fraud') + kv('decides?', 'flag → refuse (today)') + kv('data', IA_DATA.length + ' inputs') +
          note('Write it so a customer could follow it. If you can’t, that is a finding.'));
        tone(a, 'agv-a-a-side', 'blue');
        paint(a, IA_ALL, ['agv-a-a-side'].concat(IA_PILLS, IA_PIPE));
        a.draw(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3']);
      }, wait: 3600 },
      { line: iaAt('2. People'), say: '<b>People</b>: who benefits, and who carries the risk? Include groups, not just individuals.', run: function (a) {
        iaPh(a, 1); iaPipe(a, false); iaProxy(a, false); iaTags(a, 'ben');
        a.rm(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3'], 'drawn');
        a.text('agv-a-a-side', '<div class="hd">2 · People</div>' + li('Customers (Rin) · store staff (Jo) · fraud team (Kai)') + li('Groups: customers in different areas, older customers without receipts') +
          note('Ask the people affected — e.g. a few store staff and a customer panel.'));
        tone(a, 'agv-a-a-side', 'blue');
        paint(a, IA_ALL, ['agv-a-a-side'].concat(IA_PILLS, IA_FIGS, IA_TAGS));
      }, wait: 3600 },
      { line: iaAt('3. Harms'), say: '<b>Harms</b>: honest people wrongly suspected, staff over-trusting the score — and one area flagged far more often.', run: function (a) {
        iaPh(a, 2); iaPipe(a, false); iaProxy(a, false); iaTags(a, 'harm');
        a.rm(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3'], 'drawn');
        a.text('agv-a-a-side', '<div class="hd">3 · Harms · severity</div>' + li('Honest customer refused, embarrassed · <b>high</b>', 'red') +
          li('Unequal treatment by area · <b>high</b>', 'red') + li('Staff stop thinking · <b>medium</b>', 'amber') + li('Data used beyond its purpose · <b>medium</b>', 'amber'));
        tone(a, 'agv-a-a-side', 'red');
        paint(a, IA_ALL, ['agv-a-a-side'].concat(IA_PILLS, IA_FIGS, IA_TAGS));
      }, wait: 3800 },
      { line: iaAt('4. Measure', '# Pilot:', '- 120 flagged', '- North 4.0%', '- Limit we chose'), say: '<b>Measure</b> on a pilot: only <b>' + IA_B_P + '%</b> of flags are right, and South is flagged <b>' + IA_B_R + '×</b> as often as North.', run: function (a) {
        iaPh(a, 3); iaPipe(a, false); iaProxy(a, false); iaPilot(a, false);
        a.text('agv-a-a-side', '<div class="hd">4 · Measure</div>' + kv('honest customers flagged', IA_HON_B, 'red') + kv('gap limit (our choice)', '≤ ' + IA_LIMIT) +
          note('3 of 4 flags hit honest people. The limit was agreed <b>before</b> the pilot.'));
        tone(a, 'agv-a-a-side', 'red');
        paint(a, IA_ALL, ['agv-a-a-side', 'agv-a-a-pilot'].concat(IA_PILLS));
      }, wait: 4000 },
      { line: iaAt('5. Mitigate', '- Drop postcode', '- A flag = a check', '- Customers can explain'), say: '<b>Mitigate</b> by changing the design: drop <b>postcode</b> (a proxy for area), and make a flag mean “check”, never “refuse”.', run: function (a) {
        iaPh(a, 4); iaProxy(a, true); iaPipe(a, false);
        a.text('agv-a-a-side', '<div class="hd">5 · Mitigate</div>' + li('Remove postcode: it stands in for area.', 'green') + li('Flag → a routine check, with a polite script.', 'green') +
          li('Customer can explain; a manager decides.', 'green') + li('Log every flag and outcome.', 'green'));
        tone(a, 'agv-a-a-side', 'green');
        paint(a, IA_ALL, ['agv-a-a-side'].concat(IA_PILLS, IA_PIPE));
        a.draw(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3']);
        a.later(600, function () { iaPipe(a, true); });
      }, wait: 4000 },
      { line: iaAt('- Re-test:', '- North 3.4%'), say: '<b>Re-test</b>: ' + IA_A_FL + ' flagged, <b>' + IA_A_P + '%</b> right, and the gap ratio falls to <b>' + IA_A_R.toFixed(2) + '</b> — inside the limit.', run: function (a) {
        iaPh(a, 4); iaProxy(a, true); iaPipe(a, true); iaPilot(a, true);
        a.rm(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3'], 'drawn');
        a.text('agv-a-a-side', '<div class="hd">Before → after</div>' + kv('flagged', IA_B_FL + ' → ' + IA_A_FL) + kv('right', IA_B_P + '% → ' + IA_A_P + '%', 'green') +
          kv('honest people flagged', IA_HON_B + ' → ' + IA_HON_A, 'green') + kv('gap ratio', IA_B_R.toFixed(2) + ' → ' + IA_A_R.toFixed(2), 'green') + note('Slightly fewer frauds caught (30 → 28): a trade-off, written down.'));
        tone(a, 'agv-a-a-side', 'green');
        paint(a, IA_ALL, ['agv-a-a-side', 'agv-a-a-pilot'].concat(IA_PILLS));
      }, wait: 4000 },
      { line: iaAt('6. Decide'), say: '<b>Decide</b>: go, go with conditions, or no-go — signed by the owner, with a date to look again.', run: function (a) {
        iaPh(a, 5); iaProxy(a, true); iaPipe(a, true);
        a.rm(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3'], 'drawn');
        a.text('agv-a-a-side', '<div class="hd">6 · Decide</div>' + li('<b>Go</b>: risks acceptable as designed') + li('<b>Go with conditions</b>: launch with listed controls', 'green') +
          li('<b>No-go</b>: harms too high or cannot be measured', 'red') + note('Record who decided, why, and what would reopen the decision.'));
        tone(a, 'agv-a-a-side', 'green');
        paint(a, IA_ALL, ['agv-a-a-side', 'agv-a-a-dec'].concat(IA_PILLS));
      }, wait: 3800 },
      { line: iaAt('# Related assessments', '- DPIA', '- FRIA', 'deployers of high-risk', 'General education'), say: 'Laws may require related assessments (as of 2026): a <b>DPIA</b> for high privacy risk, a <b>FRIA</b> for some high-risk AI. One joined-up AIA can feed both.', run: function (a) {
        iaPh(a, 6); iaProxy(a, true); iaPipe(a, true);
        a.rm(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3'], 'drawn');
        a.text('agv-a-a-side', '<div class="hd">Related (as of 2026)</div>' + li('<b>DPIA</b> · GDPR data protection impact assessment, when processing is likely high risk to people') +
          li('<b>FRIA</b> · EU AI Act fundamental-rights impact assessment, for some deployers of high-risk AI (e.g. public bodies)') + note('Check which apply with your privacy and legal teams. General education, not legal advice.'));
        tone(a, 'agv-a-a-side', 'gray');
        paint(a, IA_ALL, ['agv-a-a-side', 'agv-a-a-dec', 'agv-a-a-moral'].concat(IA_PILLS));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Model cards & transparency ======================= */
  var tdCode = [
    '# Transparency: the right information,',
    '  for the right person, at the right time',
    '',
    '# Four audiences, four documents',
    '- Users → a notice at the point of use',
    '- People decided about → reason + appeal',
    '- Reviewers → a model card',
    '- Auditors/regulators → technical file',
    '',
    '# Model card (Mitchell et al., 2019)',
    '- Intended use · out-of-scope uses',
    '- Data · evaluation BY GROUP',
    '- Limitations · owner · version & date',
    '- Datasheets do the same for datasets',
    '',
    '# Brightwell Helper, by language',
    '- EN 94.0% · JA 88.0% · ES 81.0%',
    '- Overall 90.9% hides the Spanish gap',
    '',
    '# Keep it true',
    '- Update the card with every release',
    '- A stale card is worse than none',
    '',
    '# Law (as of 2026): e.g. the EU AI Act',
    '  asks to disclose chatbots, label',
    '  AI media, document high-risk systems',
    '',
    'General education, not legal advice.'
  ];
  var tdAt = finder(tdCode, 'transparency-docs');
  var TD_AUD = [['Users', 'at the point of use', 'AI notice', 'blue'], ['People decided about', 'when a decision lands', 'Reason + how to appeal', 'purple'],
    ['Internal reviewers', 'before launch, each release', 'Model card', 'green'], ['Auditors &amp; regulators', 'on request', 'Technical documentation', 'amber']];
  /* evaluation by language: [label, correct, total] */
  var TD_EV = [['English', 470, 500], ['Japanese', 176, 200], ['Spanish', 81, 100]];
  var TD_ACC = TD_EV.map(function (e) { return pct(e[1], e[2]); });
  var TD_ALLC = sum(TD_EV.map(function (e) { return e[1]; })), TD_ALLN = sum(TD_EV.map(function (e) { return e[2]; }));
  var TD_OV = pct(TD_ALLC, TD_ALLN);
  check(TD_ACC.join() === '94,88,81' && TD_ALLN === 800 && TD_OV === 90.9, 'transparency-docs eval');
  var TD_BAR = 90;
  check(TD_ACC.filter(function (x) { return x < TD_BAR; }).length === 2 && TD_OV > TD_BAR, 'transparency-docs bar');
  var TD_SEC = [['Intended use', 'Answer order, delivery and returns questions for Brightwell customers'],
    ['Out of scope', 'Medical, legal or money advice · decisions about refunds over the policy · anyone under 16'],
    ['Data', 'Help-centre articles + 30k past chats (personal data removed)'],
    ['Evaluation', ''],
    ['Limitations', 'Weaker in Spanish · can be wrong about delivery dates · no memory between chats'],
    ['Owner · version', 'Ana · Support · v2.3 · updated 2026-11']];
  var TD_ROWS = ids('agv-a-t-a', 4), TD_SECS = ids('agv-a-t-s', TD_SEC.length);
  var TD_ALL = ['agv-a-t-side', 'agv-a-t-card', 'agv-a-t-moral'].concat(TD_ROWS);
  var tdRow = function (a, k) { TD_ROWS.forEach(function (id, j) { a.rm(id, 'glow dim'); if (k >= 0) a.add(id, j === k ? 'glow' : 'dim'); }); };
  var tdSec = function (a, ks) { TD_SECS.forEach(function (id, j) { a.rm(id, 'agv-a-hot dim'); if (ks.length) a.add(id, ks.indexOf(j) >= 0 ? 'agv-a-hot' : 'dim'); }); };
  var tdBars = function (a, on) { TD_EV.forEach(function (_, k) { a.css('agv-a-t-e' + k, 'width', on ? TD_ACC[k] + '%' : '0%'); }); };
  var tdVer = function (a, stale) { a.text('agv-a-t-ver', stale ? 'v2.2 · English only ✗ stale' : 'v2.3 · 2026-11'); tone(a, 'agv-a-t-ver', stale ? 'red' : 'green'); };

  S.push({
    level: 'mid', id: 'transparency-docs', title: 'Model Cards & Transparency', pillar: 'Transparency', file: 'transparency.md',
    tag: 'Different people need different facts: a <b>notice</b> for users, a <b>reason</b> for those decided about, a <b>model card</b> for reviewers.',
    code: tdCode.join('\n'),
    html: svg('') +
      TD_AUD.map(function (r, k) {
        return I('agv-a-t-a' + k, 20, 64 + k * 80, '<span class="agv-a-aud"><b>' + r[0] + '</b><small>' + r[1] + '</small></span><span class="agv-a-arr">→</span><span class="agv-a-doc">' + r[2] + '</span>',
          { w: 480, h: 66, cls: 'agv-a-lad ' + r[3] + ' hidden' });
      }).join('') +
      I('agv-a-t-card', 20, 40, '<div class="agv-a-mch"><b>Model card · Brightwell Helper</b><em id="agv-a-t-ver" class="green">v2.3 · 2026-11</em></div>' +
        TD_SEC.map(function (s, k) {
          return '<div class="agv-a-mcs" id="agv-a-t-s' + k + '"><i>' + s[0] + '</i>' + (k === 3 ?
            '<div class="agv-a-ev">' + TD_EV.map(function (e, j) {
              return '<div class="agv-a-evr' + (TD_ACC[j] < TD_BAR ? ' agv-a-low' : '') + '"><span>' + e[0] + ' · n=' + e[2] + '</span><span class="agv-a-track"><i id="agv-a-t-e' + j + '" style="width:0%"></i></span><b>' + TD_ACC[j].toFixed(1) + '%</b></div>';
            }).join('') + '<div class="agv-a-evr agv-a-ovr"><span>Overall · n=' + TD_ALLN + '</span><span></span><b>' + TD_OV.toFixed(1) + '%</b></div></div>' :
            '<span>' + s[1] + '</span>') + '</div>';
        }).join(''), { w: 480, cls: 'agv-a-mc hidden' }) +
      side('agv-a-t-side', 64) +
      moral('agv-a-t-moral', 'Short, plain, honest, current — and written for its reader'),
    steps: [
      { line: tdAt('# Transparency:', 'for the right person', '# Four audiences'), say: 'Transparency is not one long document. It is the <b>right information</b> for each <b>audience</b>, at the moment they need it.', run: function (a) {
        tdRow(a, -1); tdSec(a, []); tdBars(a, false); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">One system · four readers</div>' + li('Brightwell Helper: the support chatbot.') + li('Each reader needs a different depth.') +
          note('This lesson goes deeper than the short model-card mentions in other tracks: who reads what, and how to keep it true.'));
        tone(a, 'agv-a-t-side', 'gray');
        paint(a, TD_ALL, ['agv-a-t-side'].concat(TD_ROWS));
      }, wait: 3800 },
      { line: tdAt('- Users →'), say: '<b>Users</b> need a short notice where they meet the AI: it is AI, it can be wrong, and how to reach a person.', run: function (a) {
        tdRow(a, 0); tdSec(a, []); tdBars(a, false); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">AI notice · in the chat</div>' +
          '<div class="agv-a-chat"><b>Helper</b>Hi, I’m Brightwell’s <u>AI assistant</u>. I can make mistakes. Type “person” to reach our team.</div>' +
          li('Plain words, at the start, not in a footer.', 'blue') + li('Say what happens to the chat data.', 'blue'));
        tone(a, 'agv-a-t-side', 'blue');
        paint(a, TD_ALL, ['agv-a-t-side'].concat(TD_ROWS));
      }, wait: 3800 },
      { line: tdAt('- Reviewers →', '# Model card', '- Datasheets'), say: 'For <b>reviewers</b>, a <b>model card</b>: a short, standard summary of what the model is for, how it was tested, and where it fails.', run: function (a) {
        tdSec(a, []); tdBars(a, true); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">Model card</div>' + li('Proposed by Mitchell et al. (2019).') + li('<b>Datasheets for datasets</b> (Gebru et al.) do the same for data.') +
          li('<b>System cards</b> describe a whole product built from several models.') + note('One or two pages. Link to detail; don’t paste it.'));
        tone(a, 'agv-a-t-side', 'green');
        paint(a, TD_ALL, ['agv-a-t-side', 'agv-a-t-card']);
      }, wait: 3800 },
      { line: tdAt('- Intended use'), say: 'Say what it is <b>for</b> — and, just as clearly, what it is <b>not</b> for. Out-of-scope uses stop misuse before it starts.', run: function (a) {
        tdSec(a, [0, 1]); tdBars(a, true); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">Why out-of-scope matters</div>' + li('A team wanted Helper to decide refunds above policy — the card already says no.', 'red') +
          li('Ties to the risk tier: a new use needs a new review.') + note('Write uses as concrete tasks, not “customer service”.'));
        tone(a, 'agv-a-t-side', 'green');
        paint(a, TD_ALL, ['agv-a-t-side', 'agv-a-t-card']);
      }, wait: 3800 },
      { line: tdAt('- Data · evaluation BY GROUP', '# Brightwell Helper, by language', '- EN 94.0%', '- Overall'), say: 'Report results <b>by group</b>. Overall <b>' + TD_OV.toFixed(1) + '%</b> looks fine — but Spanish is only <b>' + TD_ACC[2].toFixed(1) + '%</b>.', run: function (a) {
        tdSec(a, [2, 3]); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">Correct answers · test set</div>' + TD_EV.map(function (e, k) { return kv(e[0], e[1] + ' / ' + e[2] + ' = ' + TD_ACC[k].toFixed(1) + '%', TD_ACC[k] < TD_BAR ? 'amber' : ''); }).join('') +
          kv('overall', TD_ALLC + ' / ' + TD_ALLN + ' = ' + TD_OV.toFixed(1) + '%') + note('English is ' + Math.round(TD_EV[0][2] / TD_ALLN * 100) + '% of the tests, so it drowns out the others.'));
        tone(a, 'agv-a-t-side', 'amber');
        paint(a, TD_ALL, ['agv-a-t-side', 'agv-a-t-card']);
        tdBars(a, false); a.later(300, function () { tdBars(a, true); });
      }, wait: 4200 },
      { line: tdAt('- Limitations'), say: 'Be honest about <b>limitations</b> and what you do about them: Spanish chats now reach a person after one failed answer.', run: function (a) {
        tdSec(a, [4, 5]); tdBars(a, true); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">Limitation → action</div>' + li('Weaker in Spanish → hand off to a person sooner; more Spanish training data next release.', 'green') +
          li('Wrong delivery dates → read dates only from the order system.', 'green') + note('A named owner and version make the card accountable.'));
        tone(a, 'agv-a-t-side', 'green');
        paint(a, TD_ALL, ['agv-a-t-side', 'agv-a-t-card']);
      }, wait: 3800 },
      { line: tdAt('- People decided about'), say: 'People affected by a <b>decision</b> need a <b>reason</b> they can understand and a way to <b>challenge</b> it.', run: function (a) {
        tdRow(a, 1); tdSec(a, []); tdBars(a, true); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">Return check · what Rin sees</div>' +
          '<div class="agv-a-chat"><b>Store note</b>Your return needs a quick routine check because the receipt and item don’t match. You can explain, and a manager decides.</div>' +
          li('Main reason, in plain words.', 'purple') + li('Who decides and how to appeal.', 'purple'));
        tone(a, 'agv-a-t-side', 'purple');
        paint(a, TD_ALL, ['agv-a-t-side'].concat(TD_ROWS));
      }, wait: 3800 },
      { line: tdAt('# Keep it true', '- Update the card', '- A stale card'), say: 'Keep it <b>true</b>. Card v2.2 still said “English only” after Japanese went live — a <b>stale</b> card misleads reviewers.', run: function (a) {
        tdSec(a, [5]); tdBars(a, true); tdVer(a, true);
        a.text('agv-a-t-side', '<div class="hd">Change log</div>' + kv('v2.2', 'English only', 'red') + kv('v2.3', '+ Japanese, Spanish', 'green') +
          li('Update the card in the same release checklist as the model.') + note('Store it with the code, so it is versioned too.'));
        tone(a, 'agv-a-t-side', 'red');
        paint(a, TD_ALL, ['agv-a-t-side', 'agv-a-t-card']);
        a.later(900, function () { tdVer(a, false); });
      }, wait: 4000 },
      { line: tdAt('- Auditors/regulators', '# Law (as of 2026)', 'asks to disclose', 'AI media, document', 'General education'), say: 'Laws are adding duties (as of 2026): <b>disclose</b> chatbots, <b>label</b> AI-made media, and keep <b>technical documentation</b> for high-risk systems.', run: function (a) {
        tdRow(a, 3); tdSec(a, []); tdBars(a, true); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">Avoid transparency theatre</div>' + li('A 40-page PDF nobody reads ✗', 'red') + li('Short, plain, findable, current ✓', 'green') +
          note('Duties differ by law and role. General education, not legal advice.'));
        tone(a, 'agv-a-t-side', 'amber');
        paint(a, TD_ALL, ['agv-a-t-side', 'agv-a-t-moral'].concat(TD_ROWS));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-inventory': {
      facts: [
        ['Inventory', 'one row per AI use: name, owner, purpose, vendor/model, data, people affected, status, last review'],
        ['Sources', 'purchase records, expense claims, app and plug-in lists, single sign-on logs, a short team survey'],
        ['Triage', 'a few yes/no questions (personal data, rights or money, decision role, customer-facing) map each use to a review level'],
        ['Risk register', 'one row per risk: likelihood × impact, controls, residual score, owner, review date'],
        ['Why it matters', 'many frameworks and standards (e.g. NIST AI RMF “Map”, ISO/IEC 42001) expect you to know what AI you have; general education, not legal advice']
      ],
      pitfalls: [
        'Listing tools instead of uses — one tool used for two purposes has two different risks.',
        'Owners only in IT; the business owner must own the outcome.',
        'Scoring once and never again: the register goes stale within a quarter.',
        'Treating a 1–5 score as precise science; it is a way to rank and discuss, not a measurement.',
        'Adding controls on paper without checking they work.'
      ],
      uses: [
        'The first 30 days of an AI governance programme.',
        'Answering a customer questionnaire: “list the AI systems that process our data”.',
        'Preparing for an audit or a certification such as ISO/IEC 42001.'
      ],
      interview: [
        { q: 'How would you build an AI inventory in a company that has none?', a: 'Combine several sources — purchases, expenses, app/plug-in lists, sign-on logs and a short survey — and record one row per <b>use</b> with a named business owner. Triage each with a few yes/no questions so only high-risk uses get deep reviews.' },
        { q: 'What is the difference between inherent and residual risk?', a: '<b>Inherent</b> risk is the score before controls; <b>residual</b> risk is what remains after controls that actually work. Controls usually cut likelihood; impact often stays, which is why some risks stay amber.' }
      ]
    },
    'impact-assessment': {
      facts: [
        ['Steps', 'describe · people · harms · measure · mitigate · decide (and review)'],
        ['When', 'before launch, and again when purpose, data, model or context changes a lot'],
        ['Decision options', 'go · go with conditions · no-go, signed by an accountable owner'],
        ['Related (as of 2026)', 'GDPR DPIA when processing is likely to be high risk to people; EU AI Act fundamental-rights impact assessment (FRIA) for some deployers of high-risk systems, such as public bodies'],
        ['Proxy', 'a feature that stands in for a protected or sensitive trait (e.g. postcode for area or background)'],
        ['Note', 'the 1.25 gap limit in the lesson is a choice Brightwell made, not a legal threshold; general education, not legal advice']
      ],
      pitfalls: [
        'Filling in the form after launch, so nothing can change.',
        'Listing harms without measuring them on realistic data.',
        'Looking only at overall accuracy, missing gaps between groups.',
        'No affected people consulted — only the team that built it.',
        'Treating “go with conditions” as “go” and never checking the conditions.'
      ],
      uses: [
        'Any AI that shapes decisions about customers, staff or citizens.',
        'Combining with a privacy assessment so teams fill in one joined-up document.',
        'Procurement: asking a vendor for the evidence your assessment needs.'
      ],
      interview: [
        { q: 'Your pilot shows one area is flagged twice as often as another. What do you do?', a: 'Look for proxies (e.g. postcode), check whether the base rates really differ, change the design (drop the proxy, make flags a check not a refusal, let people explain), and <b>re-measure</b> against a limit agreed beforehand. Record the trade-offs and the decision.' },
        { q: 'How is an AI impact assessment different from a DPIA?', a: 'A DPIA focuses on risks from processing personal data; an AIA looks wider — fairness, safety, over-reliance, effects on groups — even when little personal data is involved. Many teams run one combined assessment that covers both.' }
      ]
    },
    'transparency-docs': {
      facts: [
        ['Audiences', 'users (AI notice) · people decided about (reason + appeal) · reviewers (model card) · auditors and regulators (technical documentation)'],
        ['Model card', 'Mitchell et al., 2019: intended use, out-of-scope uses, data, evaluation by group, limitations, owner, version'],
        ['Datasheets for datasets', 'Gebru et al.: why and how a dataset was made, what is in it, and its limits'],
        ['Disaggregated evaluation', 'report results per group or language; an average can hide a weak group'],
        ['Law (as of 2026)', 'e.g. the EU AI Act includes duties to tell people they are interacting with AI, to mark AI-generated content, and to keep technical documentation for high-risk systems; general education, not legal advice']
      ],
      pitfalls: [
        'Transparency theatre: long documents nobody can find or read.',
        'Only reporting the overall score.',
        'Cards that are never updated after the model changes.',
        'Notices hidden in terms of service instead of at the point of use.',
        'Explanations that list features but give no way to challenge the decision.'
      ],
      uses: [
        'Launch reviews: the model card is the reviewer’s first read.',
        'Vendor assessments: ask for the provider’s model or system card.',
        'Customer trust: a plain-language AI notice and help page.'
      ],
      interview: [
        { q: 'What would you put in a model card for a support chatbot?', a: 'Intended use and out-of-scope uses, training and test data, results <b>by language or customer group</b>, known limitations with what you do about them, the owner, and the version and date.' },
        { q: 'A model’s overall accuracy is 91%. Why is that not enough?', a: 'Averages hide groups. If most tests are in one language, a weak language barely moves the average. Report each group separately and set a bar every group must meet.' }
      ]
    }
  });
})();
