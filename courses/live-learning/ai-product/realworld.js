/* AI Product Management track — Real world lessons (level 'pro'), builder B:
 * case studies — shipping a writing assistant, when the model isn't good enough, an AI PRD end to end.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or
 * fast-forward lands on the same picture as live playback.
 * All companies, people, prices and figures are fictional. Every class and id is prefixed apm-b-.
 * CSS: realworld.css, plus the shared apm-b- building blocks in advanced.css. */
(function () {
  'use strict';
  var P = 'apm-b-';
  var I0 = LL.item, svg = LL.svg, wire0 = LL.wire;

  /* ---------- helpers: every id below is written WITHOUT the prefix and gets it here ---------- */
  var K = function (ids) {
    var list = Array.isArray(ids) ? ids : String(ids).split(/\s+/);
    return list.filter(Boolean).map(function (t) { return P + t; }).join(' ');
  };
  var I = function (id, x, y, html, o) {
    o = o || {};
    return I0(P + id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
  };
  var wire = function (id, d, o) { return wire0(P + id, d, o); };
  var wrap = function (a) {
    var w = {};
    ['show', 'hide', 'add', 'rm', 'css', 'move', 'text', 'set', 'draw', 'flash'].forEach(function (m) {
      w[m] = function (ids) { var args = [].slice.call(arguments); args[0] = K(ids); return a[m].apply(a, args); };
    });
    w.send = function (f, t, label, cls) { a.send(P + f, P + t, label, cls); };
    w.later = function (ms, fn) { a.later(ms, fn); };
    return w;
  };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var finder = function (name, lines) {
    lines.forEach(function (l) { if (l.length > 44) throw new Error(name + ': note line too long: ' + l); });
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
  var step = function (line, say, fn, wait) { return { line: line, say: say, run: function (a) { fn(wrap(a)); }, wait: wait || 4000 }; };
  var fmt = function (n) { return n.toLocaleString('en-US'); };

  var FIG = '<svg class="apm-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="apm-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="apm-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="apm-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="apm-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="apm-b-mo apm-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="apm-b-mo apm-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="apm-b-mo apm-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'apm-b-fig ' + (t || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'apm-b-hap apm-b-sad'); if (m) a.add(id, 'apm-b-' + m); };
  var bub = function (id, x, y, w, tail, t) { return I(id, x, y, '', { w: w, cls: 'apm-b-bub apm-b-' + tail + ' ' + (t || 'gray') }); };
  var li = function (html, cls) { return '<div class="apm-b-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var field = function (k, v, cls) { return '<div class="field' + (cls ? ' ' + cls : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; };

  var S = [];

  /* ======================= 1. Case: shipping a writing assistant ======================= */
  var waCode = [
    '# The brief (MailNest, fictional)',
    'Support agents: ~6 min to write a reply',
    'Goal: faster replies, same quality',
    '',
    '# Choose the level of autonomy',
    'suggest → draft → auto-send',
    '- Start with a draft a person reviews',
    '',
    '# Define success before building',
    '- Acceptance: drafts sent with light edits',
    '- Time per reply · CSAT must not drop',
    '- Cost per draft within budget',
    '',
    '# Beta: 40 agents, 2 weeks',
    '- Log every draft: kept, edited, dropped',
    '',
    '# A failure the evals missed',
    '- Drafts invented order numbers',
    '- Guardrail: facts only from the ticket',
    '- Unknown fact → [placeholder] to fill',
    '',
    '# Decide with the numbers',
    '- Time saved vs. quality held',
    '- Launch in stages; keep the kill switch'
  ];
  var waAt = finder('ap-writing-assistant', waCode);
  /* beta outcome of every draft: [label, count, tone] — fictional */
  var WA_B = [['sent as is', 360, 'green'], ['light edits', 540, 'blue'], ['heavy edits', 180, 'amber'], ['dropped', 120, 'red']];
  var WA_N = WA_B.reduce(function (s, b) { return s + b[1]; }, 0);
  var WA_ACC = (WA_B[0][1] + WA_B[1][1]) / WA_N * 100;
  if (WA_N !== 1200 || WA_ACC !== 75) throw new Error('ap-writing-assistant: beta data');
  var WA_T0 = 6.0, WA_T1 = 3.9, WA_AGENTS = 40, WA_PER_DAY = 60, WA_COST = 0.006;
  var WA_SAVE_MIN = Math.round(WA_AGENTS * WA_PER_DAY * (WA_T0 - WA_T1));
  var WA_SAVE_H = WA_SAVE_MIN / 60, WA_DAYCOST = WA_AGENTS * WA_PER_DAY * WA_COST;
  if (WA_SAVE_MIN !== 5040 || WA_SAVE_H !== 84 || !near(WA_DAYCOST, 14.4)) throw new Error('ap-writing-assistant: time data');
  var WA_INV0 = 18, WA_INV1 = 1;
  if ((WA_INV0 / WA_N * 100).toFixed(1) !== '1.5' || (WA_INV1 / WA_N * 100).toFixed(2) !== '0.08') throw new Error('ap-writing-assistant: guardrail data');
  var WA_TGT = [
    ['acceptance (sent as is + light edits)', '≥ 60%', WA_ACC + '%'],
    ['time per reply', '−25%', WA_T0.toFixed(1) + ' → ' + WA_T1.toFixed(1) + ' min'],
    ['CSAT (1–5)', '≥ 4.3', '4.4 → 4.4'],
    ['invented facts in sample', '0 known', WA_INV0 + ' → ' + WA_INV1],
    ['cost per draft', '≤ $0.01', '$' + WA_COST.toFixed(3)]
  ];
  var WA_AUTO = [
    ['Suggest', 'next words as you type', 'gray'],
    ['Draft', 'whole reply; agent edits and sends', 'blue'],
    ['Auto-send', 'no human check', 'red']
  ];
  var waTargets = function (a, withResult) {
    a.text('wa-tgt', '<div class="hd">Success, defined before building</div><div class="apm-b-tgt apm-b-tgth"><span>metric</span><em>target</em><b>' + (withResult ? 'beta' : '') + '</b></div>' +
      WA_TGT.map(function (t, k) {
        var ok = withResult && !(k === 3);
        return '<div class="apm-b-tgt' + (withResult ? (ok ? ' apm-b-ok' : ' apm-b-bad') : '') + '"><span>' + t[0] + '</span><em>' + t[1] + '</em><b>' + (withResult ? t[2] : '') + '</b></div>';
      }).join(''));
  };
  var WA_ALL = ['wa-brief', 'wa-rin', 'wa-omar', 'wa-lea', 'wa-br', 'wa-bo', 'wa-bl', 'wa-tgt', 'wa-funnel', 'wa-ticket', 'wa-draft', 'wa-fix', 'wa-rule',
    'wa-time', 'wa-plan', 'wa-why', 'wa-moral'].concat(ids('wa-a', 3));
  var WA_TEAM = 'wa-rin wa-omar wa-lea';
  S.push({
    level: 'pro', id: 'ap-writing-assistant', title: 'Case: Shipping a Writing Assistant', pillar: 'Case', file: 'writing-assistant.md',
    tag: 'A support team gets AI reply drafts: pick the autonomy level, define success, run a beta, catch a failure, then decide.',
    code: waCode.join('\n'),
    html: I('wa-brief', 90, 24, '<div class="hd">Brief · MailNest support inbox (fictional)</div>' +
        li('Agents spend <b>~' + WA_T0.toFixed(0) + ' min</b> writing each reply; queues grow on Mondays') +
        li('Goal: <b>faster replies, same quality</b> (CSAT must not drop)') +
        li('Idea: an AI that drafts the reply from the ticket'), { w: 620, cls: 'card blue' }) +
      fig('wa-rin', 130, 288, 'Rin', 'AI PM', 'blue') +
      fig('wa-omar', 368, 288, 'Omar', 'engineering', 'purple') +
      fig('wa-lea', 606, 288, 'Lea', 'design', 'green') +
      bub('wa-br', 60, 204, 300, 'bl', 'blue') +
      bub('wa-bo', 300, 204, 330, 'bl', 'purple') +
      bub('wa-bl', 440, 204, 300, 'br', 'green') +
      WA_AUTO.map(function (m, k) {
        return I('wa-a' + k, 60 + k * 236, 40, '<b>' + m[0] + '</b><small>' + m[1] + '</small>', { w: 210, h: 86, cls: 'apm-b-box ' + m[2] });
      }).join('') +
      I('wa-why', 60, 150, '', { w: 680, cls: 'card gray' }) +
      I('wa-tgt', 90, 24, '', { w: 620, cls: 'card purple' }) +
      I('wa-funnel', 40, 40, '<div class="hd">Beta · ' + WA_AGENTS + ' agents · ' + fmt(WA_N) + ' drafts (fictional)</div><div class="apm-b-stack apm-b-tall">' +
        WA_B.map(function (b) { return '<i class="' + b[2] + '" style="width:' + (b[1] / WA_N * 100) + '%">' + b[0] + '<br>' + b[1] + '</i>'; }).join('') +
        '</div><div class="apm-b-brace"><span style="width:' + WA_ACC + '%">accepted: ' + (WA_B[0][1] + WA_B[1][1]) + ' / ' + fmt(WA_N) + ' = <b>' + WA_ACC + '%</b> (target ≥ 60%)</span></div>' +
        '<div class="apm-b-p">Every draft is logged with what the agent did. Dropped drafts are read every day: they show where the model fails.</div>', { w: 720, cls: 'card gray' }) +
      I('wa-ticket', 30, 30, '<div class="hd">Ticket #2231</div><div class="apm-b-p">“Hi, my parcel still hasn’t arrived and it’s been 9 days. Can you check?” — Dana</div>' +
        '<div class="apm-b-meta">order number: <b>not given</b></div>', { w: 330, cls: 'card gray' }) +
      I('wa-draft', 390, 30, '<div class="hd">AI draft</div><div class="apm-b-p">Hi Dana, sorry for the wait! Your order <mark class="apm-b-bad">#48213</mark> left our warehouse on Monday and will arrive <mark class="apm-b-bad">tomorrow</mark>.</div>' +
        '<div class="apm-b-meta red">invented facts in <b>' + WA_INV0 + ' of ' + fmt(WA_N) + '</b> drafts (' + (WA_INV0 / WA_N * 100).toFixed(1) + '%)</div>', { w: 380, cls: 'card red' }) +
      I('wa-fix', 390, 30, '<div class="hd">AI draft · with the guardrail</div><div class="apm-b-p">Hi Dana, sorry for the wait! Could you send me your <mark class="apm-b-ph">[order number]</mark>? I will check the delivery status right away.</div>' +
        '<div class="apm-b-meta green">re-test on the same tickets: <b>' + WA_INV1 + ' of ' + fmt(WA_N) + '</b> (' + (WA_INV1 / WA_N * 100).toFixed(2) + '%)</div>', { w: 380, cls: 'card green' }) +
      I('wa-rule', 30, 226, '<div class="hd">Guardrail added to the spec</div>' +
        li('Order numbers, dates, prices: <b>only</b> if they appear in the ticket or the order system') +
        li('Unknown? Insert an amber <b>[placeholder]</b> the agent must fill before sending') +
        li('New eval cases: 50 tickets without an order number'), { w: 740, cls: 'card amber' }) +
      I('wa-time', 90, 30, '<div class="hd">Numbers for the decision</div>' +
        '<div class="apm-b-hbar"><span>before</span><i class="gray" style="width:100%"></i><b>' + WA_T0.toFixed(1) + ' min</b></div>' +
        '<div class="apm-b-hbar"><span>with drafts</span><i class="green" style="width:' + (100 * WA_T1 / WA_T0).toFixed(1) + '%"></i><b>' + WA_T1.toFixed(1) + ' min</b></div>' +
        field(WA_AGENTS + ' agents × ' + WA_PER_DAY + ' replies × ' + (WA_T0 - WA_T1).toFixed(1) + ' min', fmt(WA_SAVE_MIN) + ' min = ' + WA_SAVE_H + ' h / day') +
        field('AI cost: ' + fmt(WA_AGENTS * WA_PER_DAY) + ' drafts × $' + WA_COST.toFixed(3), '$' + WA_DAYCOST.toFixed(2) + ' / day') +
        field('CSAT', '4.4 → 4.4 · held'), { w: 620, cls: 'card green' }) +
      I('wa-plan', 90, 24, '<div class="hd">Decision: launch, in stages</div>' +
        li('25% of agents for 1 week → everyone; same gates as the beta') +
        li('Kill switch: one flag; agents fall back to saved reply templates') +
        li('Label every draft “AI draft — check before sending”') +
        li('Weekly review of dropped drafts; add failures to the eval set'), { w: 620, cls: 'card blue' }) +
      moral('wa-moral', 'Start with a human in the loop, measure what agents do, and fix what the beta finds'),
    steps: [
      step(waAt('# The brief', 'Support agents', 'Goal:'), '<b>MailNest</b> (fictional) wants faster support replies. The team: Rin (PM), Omar (engineering), Lea (design).', function (a) {
        a.text('wa-br', '“The goal is faster replies — <b>without</b> a drop in quality.”');
        mood(a, 'wa-rin wa-omar wa-lea', null);
        paint(a, WA_ALL, 'wa-brief ' + WA_TEAM + ' wa-br');
      }, 4200),
      step(waAt('# Choose the level', 'suggest →', '- Start with'), 'First choice: <b>how much autonomy</b>? Rin picks <b>draft</b>: the AI writes, the agent checks and sends.', function (a) {
        a.rm(ids('wa-a', 3), 'apm-b-now'); a.add('wa-a1', 'apm-b-now');
        a.text('wa-why', '<div class="hd">Why “draft”?</div>' +
          li('Suggest: small gain — agents still type most of the reply') +
          li('Auto-send: one invented promise goes straight to a customer', 'apm-b-no') +
          li('Draft: big time saving, and a person still owns every message', 'apm-b-yes'));
        paint(a, WA_ALL, ids('wa-a', 3).join(' ') + ' wa-why');
      }, 4400),
      step(waAt('# Define success', '- Acceptance', '- Time per reply', '- Cost per draft'), 'Before building, the team writes down <b>success</b>: acceptance, time per reply, CSAT, invented facts and cost.', function (a) {
        waTargets(a, false);
        paint(a, WA_ALL, 'wa-tgt');
      }, 4400),
      step(waAt('# Beta:', '- Log every draft'), 'A 2-week beta with ' + WA_AGENTS + ' agents. Of ' + fmt(WA_N) + ' drafts, <b>' + WA_ACC + '%</b> were sent as is or with light edits.', function (a) {
        paint(a, WA_ALL, 'wa-funnel');
      }, 4400),
      step(waAt('# A failure', '- Drafts invented'), 'Reading dropped drafts, Omar finds a pattern: when the ticket has no order number, the AI <b>invents one</b>.', function (a) {
        a.text('wa-bo', '“Dropped drafts show a pattern: no order number in the ticket → the AI makes one up.”');
        mood(a, 'wa-omar', 'sad');
        paint(a, WA_ALL, 'wa-ticket wa-draft wa-omar wa-bo');
        a.later(500, function () { a.flash('wa-draft', 'shake'); });
      }, 4400),
      step(waAt('- Guardrail:', '- Unknown fact'), 'The fix: facts only from the ticket; anything unknown becomes a <b>[placeholder]</b> the agent must fill.', function (a) {
        paint(a, WA_ALL, 'wa-ticket wa-fix wa-rule');
      }, 4600),
      step(waAt('# Decide with', '- Time saved'), 'Time per reply fell from ' + WA_T0.toFixed(1) + ' to ' + WA_T1.toFixed(1) + ' min — about <b>' + WA_SAVE_H + ' hours a day</b> — while CSAT held.', function (a) {
        paint(a, WA_ALL, 'wa-time');
      }, 4400),
      step(waAt('- Time saved', '- Acceptance'), 'Against the targets: everything is green except invented facts, which the guardrail brought down to ' + WA_INV1 + '.', function (a) {
        waTargets(a, true);
        paint(a, WA_ALL, 'wa-tgt');
      }, 4400),
      step(waAt('- Launch in stages'), 'Decision: launch in stages, with a kill switch, a clear “AI draft” label, and a weekly review of dropped drafts.', function (a) {
        a.text('wa-br', '“Ship it — and keep reading the dropped drafts.”');
        a.text('wa-bl', '“Every draft says <b>AI draft</b>, and placeholders are amber.”');
        mood(a, 'wa-rin wa-omar wa-lea', 'hap');
        paint(a, WA_ALL, 'wa-plan ' + WA_TEAM + ' wa-br wa-bl wa-moral');
      }, 4400)
    ]
  });

  /* ======================= 2. Case: when the model isn't good enough ======================= */
  var ngCode = [
    '# The situation (ClaimCo, fictional)',
    'Goal: auto-approve simple claims',
    'Model: 89.7% right · bar: 99%',
    '',
    '# Errors are not equal',
    '- A wrong approval costs far more',
    '- than a person reviewing the claim',
    '',
    '# Options when quality falls short',
    '1 Narrow the scope',
    '2 Keep a person in the loop',
    '3 Change the job the AI does',
    '4 Invest in data, then re-test',
    '5 Stop, and say so clearly',
    '',
    '# Slice by confidence',
    '- Some slices may already meet the bar',
    '- Automate only the slice that does',
    '',
    '# Change the job for the rest',
    '- AI summarises; a person decides',
    '',
    '# Set kill criteria in advance',
    '- A re-test date and a bar, written down',
    '- No sunk-cost drift'
  ];
  var ngAt = finder('ap-not-good-enough', ngCode);
  var NG_N = 10000, NG_BAR = 99;
  /* confidence slices: [label, share, accuracy %, tone] — fictional */
  var NG_SL = [['high confidence', 0.45, 99.2, 'green'], ['medium', 0.35, 90.0, 'amber'], ['low', 0.2, 68.0, 'red']];
  var NG_ACC = NG_SL.reduce(function (s, x) { return s + x[1] * x[2]; }, 0);
  if (NG_ACC.toFixed(1) !== '89.7') throw new Error('ap-not-good-enough: slice data');
  var NG_ERR_ALL = Math.round(NG_N * (100 - NG_ACC) / 100);
  var NG_HI = NG_N * NG_SL[0][1], NG_ERR_HI = Math.round(NG_HI * (100 - NG_SL[0][2]) / 100);
  if (NG_ERR_ALL !== 1026 || NG_HI !== 4500 || NG_ERR_HI !== 36) throw new Error('ap-not-good-enough: error data');
  var NG_WRONG = 600, NG_REVIEW = 9, NG_MIN = 12, NG_SUM_MIN = 9, NG_SPOT = 0.05;
  var NG_COST_AUTO = NG_ERR_ALL * NG_WRONG, NG_COST_PEOPLE = NG_N * NG_REVIEW;
  if (NG_COST_AUTO !== 615600 || NG_COST_PEOPLE !== 90000) throw new Error('ap-not-good-enough: cost data');
  var NG_H0 = NG_N * NG_MIN / 60;
  var NG_H_SPOT = NG_HI * NG_SPOT * NG_MIN / 60, NG_H_REST = (NG_N - NG_HI) * NG_SUM_MIN / 60;
  var NG_H1 = NG_H_SPOT + NG_H_REST, NG_SAVED = (1 - NG_H1 / NG_H0) * 100;
  if (NG_H0 !== 2000 || NG_H_SPOT !== 45 || NG_H_REST !== 825 || NG_H1 !== 870 || NG_SAVED.toFixed(1) !== '56.5') throw new Error('ap-not-good-enough: hours data');
  var NG_OPT = [
    ['1', 'Narrow the scope', 'automate only what meets the bar', 'green'],
    ['2', 'Person in the loop', 'AI proposes, a person approves', 'blue'],
    ['3', 'Change the job', 'summarise and flag, don’t decide', 'purple'],
    ['4', 'Invest in data', 'label more cases, re-test on a date', 'amber'],
    ['5', 'Stop', 'say so clearly; keep the learning', 'red']
  ];
  /* bar chart geometry */
  var ngY = function (v) { return 250 - (v - 60) * 5.4; };
  var ngChart = (function () {
    var s = '<svg class="apm-b-chart" viewBox="0 0 470 290" width="470" height="290" aria-hidden="true">';
    [60, 70, 80, 90, 100].forEach(function (v) {
      s += '<line class="apm-b-grid" x1="50" x2="460" y1="' + ngY(v) + '" y2="' + ngY(v) + '"/><text class="apm-b-ax" x="42" y="' + (ngY(v) + 4) + '" text-anchor="end">' + v + '%</text>';
    });
    NG_SL.forEach(function (x, k) {
      var cx = 120 + k * 130;
      s += '<rect id="' + P + 'ng-b' + k + '" class="apm-b-col ' + x[3] + '" x="' + (cx - 40) + '" y="' + ngY(x[2]) + '" width="80" height="' + (250 - ngY(x[2])) + '" rx="6"/>' +
        '<text class="apm-b-ptl" x="' + cx + '" y="' + (ngY(x[2]) - 8) + '" text-anchor="middle">' + x[2].toFixed(1) + '%</text>' +
        '<text class="apm-b-ax" x="' + cx + '" y="270" text-anchor="middle">' + x[0] + '</text>' +
        '<text class="apm-b-ax" x="' + cx + '" y="286" text-anchor="middle">' + Math.round(x[1] * 100) + '% of claims</text>';
    });
    return s + '<line class="apm-b-bar green" x1="50" x2="460" y1="' + ngY(NG_BAR) + '" y2="' + ngY(NG_BAR) + '"/>' +
      '<text class="apm-b-barl green" x="456" y="' + (ngY(NG_BAR) - 22) + '" text-anchor="end">bar ' + NG_BAR + '%</text></svg>';
  })();
  var NG_ALL = ['ng-mei', 'ng-jo', 'ng-bm', 'ng-bj', 'ng-gap', 'ng-cost', 'ng-opt', 'ng-chart', 'ng-side', 'ng-flow', 'ng-hours', 'ng-data', 'ng-kill', 'ng-final', 'ng-sum', 'ng-moral']
    .concat(ids('ng-o', 5), ids('ng-f', 3));
  var ngOpt = function (a, on) { range(5).forEach(function (k) { if (on.indexOf(k) >= 0) a.add('ng-o' + k, 'apm-b-now'); else a.rm('ng-o' + k, 'apm-b-now'); }); };
  var ngDim = function (a, on) { range(3).forEach(function (k) { if (on && k > 0) a.add('ng-b' + k, 'apm-b-dim'); else a.rm('ng-b' + k, 'apm-b-dim'); }); };
  var NG_OPTS = ids('ng-o', 5).join(' ');
  S.push({
    level: 'pro', id: 'ap-not-good-enough', title: 'Case: When the Model Isn’t Good Enough', pillar: 'Case', file: 'not-good-enough.md',
    tag: 'The model reaches 89.7%, the bar is 99%. Don’t force it: <b>narrow</b>, keep a person in the loop, <b>change the job</b> — or stop.',
    code: ngCode.join('\n'),
    html: svg(wire('ng-w0', 'M 222 200 L 306 200', {}) + wire('ng-w1', 'M 492 200 L 576 200', {})) +
      I('ng-gap', 90, 24, '<div class="hd">ClaimCo · auto-approve simple claims (fictional)</div>' +
        '<div class="apm-b-hbar"><span>model</span><i class="amber" style="width:' + NG_ACC.toFixed(1) + '%"></i><b>' + NG_ACC.toFixed(1) + '%</b></div>' +
        '<div class="apm-b-hbar"><span>bar</span><i class="green" style="width:' + NG_BAR + '%"></i><b>' + NG_BAR + '%</b></div>' +
        '<div class="apm-b-p">Six months of work. The demo looked great. The eval set says: <b>not good enough</b> to approve claims on its own.</div>', { w: 620, cls: 'card amber' }) +
      fig('ng-mei', 140, 288, 'Mei', 'AI PM', 'blue') +
      fig('ng-jo', 596, 288, 'Jo', 'claims lead', 'purple') +
      bub('ng-bm', 70, 204, 320, 'bl', 'blue') +
      bub('ng-bj', 410, 204, 320, 'br', 'purple') +
      I('ng-cost', 90, 24, '<div class="hd">One month · ' + fmt(NG_N) + ' claims · fictional costs</div>' +
        '<div class="apm-b-vs"><div class="apm-b-vsc red"><em>auto-approve everything</em><b>' + fmt(NG_ERR_ALL) + '</b><span>wrong decisions × $' + NG_WRONG + '</span><strong>$' + fmt(NG_COST_AUTO) + '</strong></div>' +
        '<div class="apm-b-vsc green"><em>people review everything</em><b>' + fmt(NG_N) + '</b><span>reviews × $' + NG_REVIEW + ' (' + NG_MIN + ' min)</span><strong>$' + fmt(NG_COST_PEOPLE) + '</strong></div></div>' +
        '<div class="apm-b-p">A wrong approval (paying a claim that should be checked) costs far more than a review. Accuracy alone hides that.</div>', { w: 620, cls: 'card gray' }) +
      NG_OPT.map(function (o, k) {
        return I('ng-o' + k, 30 + k * 150, 40, '<b>' + o[0] + '</b><span>' + o[1] + '</span><small>' + o[2] + '</small>', { w: 140, h: 150, cls: 'apm-b-opt ' + o[3] });
      }).join('') +
      I('ng-opt', 90, 216, 'Not “ship or kill”: five options. They can be combined.', { w: 620, cls: 'apm-b-tag gray' }) +
      I('ng-chart', 24, 40, ngChart, { w: 470, h: 290, cls: 'apm-b-chartbox' }) +
      I('ng-side', 510, 40, '', { w: 266, cls: 'card gray' }) +
      ['Claim (medium / low)', 'AI: summary + red flags', 'Person decides'].map(function (t, k) {
        return I('ng-f' + k, 40 + k * 270, 160, '<b>' + t + '</b><small>' + ['' + fmt(NG_N - NG_HI) + ' a month', 'missing papers, odd amounts', NG_MIN + ' → ' + NG_SUM_MIN + ' min each'][k] + '</small>', { w: 180, h: 80, cls: 'apm-b-box ' + ['gray', 'purple', 'blue'][k] });
      }).join('') +
      I('ng-sum', 150, 270, '<div class="hd">What the person sees</div>' + li('The claim in three lines') + li('Red flags: missing receipt, amount above the policy limit') + li('The final decision stays with the claims handler'), { w: 500, cls: 'card purple' }) +
      I('ng-flow', 90, 40, 'For the rest, the AI does a different job: it prepares the case. People still decide.', { w: 620, cls: 'apm-b-tag purple' }) +
      I('ng-hours', 90, 30, '<div class="hd">Claims team hours per month</div>' +
        '<div class="apm-b-hbar"><span>before</span><i class="gray" style="width:100%"></i><b>' + fmt(NG_H0) + ' h</b></div>' +
        '<div class="apm-b-hbar"><span>after</span><i class="green" style="width:' + (100 * NG_H1 / NG_H0).toFixed(1) + '%"></i><b>' + NG_H1 + ' h</b></div>' +
        field('spot-check ' + Math.round(NG_SPOT * 100) + '% of ' + fmt(NG_HI) + ' auto-approved × ' + NG_MIN + ' min', NG_H_SPOT + ' h') +
        field(fmt(NG_N - NG_HI) + ' claims with AI summary × ' + NG_SUM_MIN + ' min', NG_H_REST + ' h') +
        field('saved', '<b>' + NG_SAVED.toFixed(1) + '%</b>', 'apm-b-tot'), { w: 620, cls: 'card green' }) +
      I('ng-data', 90, 30, '<div class="hd">Option 4 · invest in data for the medium slice</div>' +
        li('Label 2,000 medium-confidence claims with the claims team') +
        li('Add them to training and to the eval set') +
        li('<b>Re-test in week 8</b> on the same eval set — not on a new demo'), { w: 620, cls: 'card amber' }) +
      I('ng-kill', 90, 30, '<div class="hd">Kill criteria, written down today</div>' +
        li('Week 8: medium slice &lt; ' + NG_BAR + '% → it stays with people. No extension.', 'apm-b-no') +
        li('Spot-checks find &gt; 1% wrong auto-approvals → turn auto-approve off') +
        li('Owner: Mei. Reviewed with Jo and finance.') +
        li('If we stop: write up what we learned and say it clearly.'), { w: 620, cls: 'card red' }) +
      I('ng-final', 90, 24, '<div class="hd">The plan Mei takes to the steering group</div>' +
        li('<b>Auto-approve</b> the high-confidence slice: ' + fmt(NG_HI) + ' claims a month, ' + Math.round(NG_SPOT * 100) + '% spot-checked', 'apm-b-yes') +
        li('<b>AI summaries</b> for the other ' + fmt(NG_N - NG_HI) + '; people decide') +
        li('<b>Re-test</b> the medium slice in week 8 against the written kill criteria'), { w: 620, cls: 'card green' }) +
      moral('ng-moral', 'Not good enough for everything can still be great for something'),
    steps: [
      step(ngAt('# The situation', 'Goal:', 'Model:'), '<b>ClaimCo</b> (fictional) wanted to auto-approve simple insurance claims. The model reaches <b>' + NG_ACC.toFixed(1) + '%</b>; the bar is ' + NG_BAR + '%.', function (a) {
        a.text('ng-bm', '“Six months in, and we’re 9 points short.”');
        a.text('ng-bj', '“Can’t we just launch it and fix it later?”');
        mood(a, 'ng-mei', 'sad'); mood(a, 'ng-jo', null);
        paint(a, NG_ALL, 'ng-gap ng-mei ng-jo ng-bm ng-bj');
      }, 4400),
      step(ngAt('# Errors are not', '- A wrong approval', '- than a person'), 'Errors are not equal. Auto-approving everything would mean ~' + fmt(NG_ERR_ALL) + ' wrong decisions a month — far more expensive than reviews.', function (a) {
        paint(a, NG_ALL, 'ng-cost');
      }, 4600),
      step(ngAt('# Options when', '1 Narrow', '2 Keep', '3 Change', '4 Invest', '5 Stop'), 'Not “ship or kill”. Mei lists <b>five options</b>; they can be combined.', function (a) {
        ngOpt(a, []);
        paint(a, NG_ALL, NG_OPTS + ' ng-opt');
        range(5).forEach(function (k) { a.later(200 + k * 220, function () { a.flash('ng-o' + k); }); });
      }, 4400),
      step(ngAt('# Slice by confidence', '- Some slices'), 'Slice the eval set by the model’s <b>confidence</b>. The average hides a slice that already passes the bar.', function (a) {
        ngDim(a, false);
        a.text('ng-side', '<div class="hd">Accuracy by slice</div>' + NG_SL.map(function (x) {
          return li('<b>' + x[0] + '</b> · ' + Math.round(x[1] * 100) + '% of claims · ' + x[2].toFixed(1) + '%', x[2] >= NG_BAR ? 'apm-b-yes' : 'apm-b-no');
        }).join('') + li('Average: ' + NG_ACC.toFixed(1) + '%'));
        paint(a, NG_ALL, 'ng-chart ng-side');
      }, 4600),
      step(ngAt('1 Narrow', '- Automate only'), 'Option 1: <b>narrow the scope</b>. Auto-approve only the high-confidence slice: ' + fmt(NG_HI) + ' claims, ~' + NG_ERR_HI + ' errors, with spot-checks.', function (a) {
        ngDim(a, true);
        a.text('ng-side', '<div class="hd">Auto-approve: high slice only</div>' +
          field('claims / month', fmt(NG_HI)) + field('expected errors', '~' + NG_ERR_HI) +
          li(NG_SL[0][2] + '% ≥ bar ' + NG_BAR + '% ✓', 'apm-b-yes') +
          li('Spot-check ' + Math.round(NG_SPOT * 100) + '% of them every week'));
        paint(a, NG_ALL, 'ng-chart ng-side');
      }, 4600),
      step(ngAt('3 Change the job', '# Change the job', '- AI summarises'), 'Options 2 + 3 for the rest: the AI <b>prepares</b> the case (summary, red flags) and a person decides — ' + NG_MIN + ' → ' + NG_SUM_MIN + ' min.', function (a) {
        a.draw('ng-w0 ng-w1');
        paint(a, NG_ALL, 'ng-flow ng-sum ' + ids('ng-f', 3).join(' '));
        a.later(400, function () { a.send('ng-f0', 'ng-f1', 'claim'); });
        a.later(1200, function () { a.send('ng-f1', 'ng-f2', 'summary'); });
      }, 4600),
      step(ngAt('2 Keep', '3 Change'), 'Together: team hours fall from ' + fmt(NG_H0) + ' to ' + NG_H1 + ' a month — <b>' + NG_SAVED.toFixed(1) + '%</b> saved, with no drop in decision quality.', function (a) {
        a.rm('ng-w0 ng-w1', 'drawn');
        paint(a, NG_ALL, 'ng-hours');
      }, 4600),
      step(ngAt('4 Invest'), 'Option 4 for later: label more medium-slice claims and <b>re-test on a fixed date</b>.', function (a) {
        a.rm('ng-w0 ng-w1', 'drawn');
        paint(a, NG_ALL, 'ng-data');
      }, 4200),
      step(ngAt('# Set kill criteria', '- A re-test', '- No sunk-cost', '5 Stop'), 'Write the <b>kill criteria</b> now, while nobody is attached: a date, a bar, an owner. No sunk-cost drift.', function (a) {
        paint(a, NG_ALL, 'ng-kill');
      }, 4400),
      step(ngAt('- No sunk-cost'), 'Mei and Jo agree: launch the narrow version, keep people on the rest, re-test in week 8.', function (a) {
        a.text('ng-bm', '“Auto-approve the clear cases now; people keep the rest.”');
        a.text('ng-bj', '“And my team gets summaries. That I can sell.”');
        mood(a, 'ng-mei ng-jo', 'hap');
        paint(a, NG_ALL, 'ng-final ng-mei ng-jo ng-bm ng-bj ng-moral');
      }, 4200)
    ]
  });

  /* ======================= 3. Case: an AI PRD, end to end ======================= */
  var pdCode = [
    '# AI PRD · StayEasy listing writer',
    '1 Problem & users',
    '2 What the AI does (in → out)',
    '3 Good and bad examples',
    '4 Quality bar + eval set',
    '5 Guardrails: what it must never do',
    '6 Uncertain output: UX + fallback',
    '7 Metrics: success, guardrail, cost',
    '8 Data & privacy',
    '9 Launch plan + kill switch',
    '10 Risks & open questions',
    '',
    '# Tips',
    '- One page; link the details',
    '- Examples beat adjectives',
    '- Every number has an owner'
  ];
  var pdAt = finder('ap-prd', pdCode);
  var PD_SEC = ['Problem & users', 'What the AI does', 'Examples', 'Quality bar', 'Guardrails', 'UX + fallback', 'Metrics', 'Data & privacy', 'Launch plan', 'Risks & questions'];
  var PD_DRAFTS = 20000, PD_COST = 0.02, PD_BUDGET = PD_DRAFTS * PD_COST;
  if (PD_BUDGET !== 400) throw new Error('ap-prd: cost data');
  var PD_EVAL = 150, PD_T0 = 25, PD_T1 = 10;
  var PD_CARDS = [
    ['1 · Problem & users', 'blue',
      li('New hosts take <b>~' + PD_T0 + ' min</b> to write a listing; 30% of new listings have under 50 words') +
      li('Users: <b>first-time hosts</b> on StayEasy (fictional holiday rentals)') +
      li('Goal: a clear, <b>accurate</b> listing, published faster') +
      li('Not in scope: prices, photos, translations')],
    ['2 · What the AI does', 'purple',
      '<div class="apm-b-io"><div><em>in</em>' + li('host checklist: rooms, amenities') + li('photo tags (e.g. “balcony”)') + li('area name') + '</div>' +
      '<div><em>out</em>' + li('title ≤ 60 characters') + li('description, 120–180 words') + li('host edits, then publishes — the AI never publishes') + '</div></div>'],
    ['3 · Good and bad examples', 'gray',
      li('✓ “Bright 2-bedroom flat, 5 minutes’ walk from the station, with a small balcony and fast Wi-Fi.”', 'apm-b-yes') +
      li('✗ “Luxury villa with a pool” — no pool in the checklist (invented amenity)', 'apm-b-no') +
      li('✗ “Perfect for young couples” — describes who guests should be', 'apm-b-no') +
      li('Examples beat adjectives: write 10 of each into the PRD')],
    ['4 · Quality bar + eval set', 'amber',
      field('eval set', PD_EVAL + ' sample listings, 2 reviewers') +
      field('invented amenities', '0 in ' + PD_EVAL) +
      field('readability ≥ 4 / 5', 'on ≥ 85%') +
      field('length in range', 'on ≥ 95%') +
      li('Re-run on every prompt or model change')],
    ['5 · Guardrails · it must never', 'red',
      li('invent amenities, views or distances', 'apm-b-no') +
      li('say who guests should or shouldn’t be', 'apm-b-no') +
      li('make safety, price or legal promises', 'apm-b-no') +
      li('How: checklist-only input + a check that every amenity in the text is in the checklist')],
    ['6 · Uncertain output: UX + fallback', 'green',
      li('Label: “<b>AI draft</b> — check before publishing”') +
      li('Each amenity is highlighted; hover shows its checklist item') +
      li('Buttons: Regenerate · Shorter · Write my own') +
      li('Model down or slow → a <b>fill-in template</b> instead')],
    ['7 · Metrics', 'blue',
      field('success: hosts who publish an AI draft', '≥ 60%') +
      field('time to publish', PD_T0 + ' → ' + PD_T1 + ' min') +
      field('guardrail: “not as described” complaints', 'no rise') +
      field('cost: ' + (PD_DRAFTS / 1000) + 'k drafts × $' + PD_COST.toFixed(2), '≤ $' + PD_BUDGET + ' / month')],
    ['8 · Data & privacy', 'purple',
      li('Only listing data goes to the model — no guest data') +
      li('Drafts are logged for 30 days for quality review') +
      li('Check the vendor contract: is our data used for training?') +
      li('Privacy team signs off (general education, not legal advice)')],
    ['9 · Launch plan + kill switch', 'green',
      li('Staff test listings → 5% of new hosts → 25% → all') +
      li('Gates: 0 confirmed invented amenities · complaints flat · cost on budget') +
      li('Kill switch: one flag → the fill-in template') +
      li('Owner: PM; on-call: listings team')],
    ['10 · Risks & open questions', 'amber',
      li('Vendor model update changes the tone → pin the version, re-run the eval set') +
      li('Hosts publish without reading → keep highlights, sample-check 1%') +
      li('Open: other languages? who reviews flagged drafts?')]
  ];
  var PD_WHY = [
    'Same as any PRD, but say why AI is the right tool here.',
    'Name the model’s job and its limits, one line each.',
    'Examples double as the first eval cases.',
    'No bar means no way to say “ready”.',
    'A rule without enforcement is only a wish.',
    'Plan for wrong, slow and down — not just right.',
    'AI cost grows with every use, so budget it.',
    'Prompts and logs can contain personal data.',
    'The kill switch must fall back to something that works.',
    'The model can change under you; plan for it.'
  ];
  if (PD_CARDS.length !== PD_SEC.length || PD_WHY.length !== PD_SEC.length) throw new Error('ap-prd: sections');
  var pdDoc = function (a, n) {
    range(PD_SEC.length).forEach(function (k) {
      a.rm('pd-d' + k, 'apm-b-done apm-b-cur');
      if (k < n) a.add('pd-d' + k, 'apm-b-done');
      if (k === n) a.add('pd-d' + k, 'apm-b-cur');
    });
    a.text('pd-cnt', Math.min(n + 1, PD_SEC.length) + ' / ' + PD_SEC.length + ' sections');
  };
  var pdCard = function (a, k) {
    a.text('pd-card', '<div class="hd">' + PD_CARDS[k][0] + '</div>' + PD_CARDS[k][2]);
    tone(a, 'pd-card', PD_CARDS[k][1]);
    a.text('pd-why', '<span class="chip purple">AI-specific</span> ' + PD_WHY[k]);
  };
  var PD_ALL = ['pd-doc', 'pd-card', 'pd-why', 'pd-moral'];
  var pdStep = function (k, say) {
    return step(pdAt((k + 1) + ' ' + PD_CARDS[k][0].split(' · ')[1].split(' ')[0]), say, function (a) {
      pdDoc(a, k); pdCard(a, k);
      paint(a, PD_ALL, 'pd-doc pd-card pd-why');
    }, 4600);
  };
  S.push({
    level: 'pro', id: 'ap-prd', title: 'Case: An AI PRD, End to End', pillar: 'Case', file: 'ai-prd.md',
    tag: 'Walk through a one-page <b>AI PRD</b>: behaviour, examples, quality bar, guardrails, fallback, metrics, data and launch.',
    code: pdCode.join('\n'),
    html: I('pd-doc', 24, 24, '<div class="apm-b-doch">PRD · Listing writer<small>StayEasy (fictional) · v0.3</small></div>' +
        PD_SEC.map(function (t, k) { return '<div id="' + P + 'pd-d' + k + '" class="apm-b-sec"><i>' + (k + 1) + '</i><span>' + t + '</span><b>✓</b></div>'; }).join('') +
        '<div id="' + P + 'pd-cnt" class="apm-b-cnt"></div>', { w: 250, cls: 'apm-b-doc' }) +
      I('pd-card', 296, 40, '', { w: 458, cls: 'card gray' }) +
      I('pd-why', 296, 324, '', { w: 458, cls: 'apm-b-why' }) +
      moral('pd-moral', 'A good AI PRD says what “good” looks like — and what happens when it isn’t'),
    steps: [
      step(pdAt('# AI PRD', '1 Problem'), 'An AI PRD has the usual parts — and some AI-only ones. Start with the <b>problem</b> and the users, not the model.', function (a) {
        pdDoc(a, 0); pdCard(a, 0);
        paint(a, PD_ALL, 'pd-doc pd-card pd-why');
      }, 4600),
      pdStep(1, 'Describe the AI’s job as <b>inputs → outputs</b>, and who has the final say (the host).'),
      pdStep(2, 'Show <b>good and bad examples</b>. They make “good” concrete for engineers, reviewers and the model.'),
      pdStep(3, 'Set the <b>quality bar</b> on a fixed eval set of ' + PD_EVAL + ' listings — the gate for every change.'),
      pdStep(4, 'List the <b>guardrails</b>: what it must never do, and how each rule is enforced.'),
      pdStep(5, 'Design for <b>uncertain output</b>: a clear label, visible sources, easy edits, and a fallback.'),
      pdStep(6, '<b>Metrics</b>: one for success, one guardrail that must not get worse, and a cost budget: $' + PD_BUDGET + ' a month.'),
      pdStep(7, '<b>Data & privacy</b>: what goes to the model, what is kept, and who signs off.'),
      pdStep(8, 'The <b>launch plan</b> reuses the ladder, gates and kill switch from the Advanced lessons.'),
      step(pdAt('10 Risks', '# Tips', '- One page', '- Examples beat', '- Every number'), 'Close with <b>risks and open questions</b>. Keep it to one page and give every number an owner.', function (a) {
        pdDoc(a, PD_SEC.length); pdCard(a, 9);
        paint(a, PD_ALL, 'pd-doc pd-card pd-why pd-moral');
      }, 4600)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ap-writing-assistant': {
      facts: [
        ['Autonomy level', 'suggest → draft → auto-send; each step up needs a higher quality bar and stronger guardrails'],
        ['Acceptance rate', 'share of drafts sent as is or with light edits; track heavy edits and drops separately'],
        ['Dropped drafts', 'the richest source of failure cases; read them regularly and add them to the eval set'],
        ['Grounding guardrail', 'facts such as order numbers, dates and prices may only come from the ticket or a system of record'],
        ['Placeholders', 'an unknown fact becomes a visible [placeholder] the person must fill before sending']
      ],
      pitfalls: [
        'Jumping straight to auto-send because the demo looked good.',
        'Measuring only “drafts generated”, not what agents did with them.',
        'Ignoring customer satisfaction while celebrating time saved.',
        'Fixing one failure in the prompt without adding it to the eval set.',
        'No fallback when the model is down — agents must still be able to reply.'
      ],
      uses: [
        'Reply drafts in a support inbox or a sales email tool.',
        'Internal writing helpers (release notes, incident summaries) with a human sender.',
        'Any “AI writes, person sends” feature.'
      ],
      interview: [
        { q: 'How would you measure an AI reply-draft feature?', a: 'Acceptance (sent as is or with light edits), heavy edits and drops, time per reply, CSAT as a guardrail, invented-fact rate from sample checks, and cost per draft — all defined before the beta.' },
        { q: 'The beta shows the AI invents order numbers. What do you do?', a: 'Add a guardrail: facts only from the ticket or order system; unknowns become placeholders. Add those cases to the eval set, re-test on the same tickets, and only then continue the rollout.' }
      ]
    },

    'ap-not-good-enough': {
      facts: [
        ['Average vs slices', 'an overall accuracy can hide slices (by confidence, type or customer) that already meet the bar'],
        ['Cost of errors', 'weigh each error type by its cost; a wrong approval and a wrong rejection are not equal'],
        ['Five options', 'narrow the scope, keep a person in the loop, change the job, invest in data, or stop'],
        ['Change the job', 'from deciding to preparing: summaries, red flags, routing — value without full autonomy'],
        ['Kill criteria', 'a re-test date, a bar and an owner, written before the result is known']
      ],
      pitfalls: [
        'Launching anyway and “fixing it later” when errors are expensive.',
        'Judging only the overall accuracy.',
        'Extending the project every month because so much has been spent (sunk cost).',
        'Stopping quietly — teams and stakeholders lose the learning.',
        'Forgetting spot-checks on the slice you do automate.'
      ],
      uses: [
        'Claims, refunds, credit decisions, content moderation queues.',
        'Any automation proposal where the model is close to, but below, the bar.',
        'Steering-committee reviews of long-running AI projects.'
      ],
      interview: [
        { q: 'Your model is 90% accurate but the business needs 99%. What are your options?', a: 'Slice the results to find a part that already meets 99% and automate only that; keep people in the loop for the rest, possibly changing the AI’s job to summarising and flagging; invest in data with a fixed re-test date; or stop and say so clearly.' },
        { q: 'How do you avoid sunk-cost drift on an AI project?', a: 'Write kill criteria in advance: a date, a measurable bar on a fixed eval set, an owner, and what happens if we miss it — then follow them.' }
      ]
    },

    'ap-prd': {
      facts: [
        ['AI-specific sections', 'AI behaviour (in → out), examples, quality bar + eval set, guardrails, uncertain-output UX, data & privacy'],
        ['Examples', 'concrete good and bad outputs are the clearest spec; they also seed the eval set'],
        ['Metric trio', 'a success metric, a guardrail metric that must not get worse, and a cost budget'],
        ['Fallback', 'what users get when the model is down, slow or switched off'],
        ['Not repeated here', 'the general PRD structure is in the Product Management track (Writing a PRD); this case adds the AI parts'],
        ['Privacy', 'describe what data goes to the model and who signs off — general education, not legal advice']
      ],
      pitfalls: [
        '“The AI writes great descriptions” — adjectives instead of examples and a measurable bar.',
        'No section on what happens when the AI is wrong or unavailable.',
        'Metrics without owners or without a cost budget.',
        'A ten-page PRD nobody reads — link details, keep the core on one page.',
        'Forgetting that a vendor model update can change behaviour.'
      ],
      uses: [
        'Kick-off of any AI feature with design, engineering, legal and support.',
        'Review gates: the eval set and guardrails become the launch checklist.',
        'Onboarding new team members to an AI feature.'
      ],
      interview: [
        { q: 'What does an AI PRD need that a normal PRD doesn’t?', a: 'A description of the AI’s inputs and outputs, good and bad examples, a quality bar on a fixed eval set, guardrails and how they are enforced, UX for uncertain output with a fallback, data and privacy notes, cost budget, and a staged launch with a kill switch.' },
        { q: 'How do you make “good output” testable?', a: 'Write concrete examples of good and bad outputs, turn them into an eval set with clear pass rules, and set the bar (e.g. 0 invented amenities in 150 listings) before building.' }
      ]
    }
  });
})();
