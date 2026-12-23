/* AI Product Management track — Advanced lessons (level 'adv'), builder B:
 * roadmaps for probabilistic products, pricing AI features (inference cost), staged launches & kill switches.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or
 * fast-forward lands on the same picture as live playback.
 * All companies, people, prices and figures are fictional. Every class and id is prefixed apm-b-.
 * CSS: advanced.css (shared apm-b- building blocks, also used by realworld.js). */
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
  var money = function (v, d) { return '$' + v.toFixed(d === undefined ? 2 : d); };

  /* a person: head, body, eyes, mouths (ok / happy / sad) */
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

  var S = [];

  /* ======================= 1. Roadmaps for probabilistic products ======================= */
  var rmCode = [
    '# Why feature-date roadmaps break',
    'Model quality is unknown until you try',
    '- A date + scope promise becomes a guess',
    '',
    '# Plan around problems and quality bars',
    '- Row = a problem + a "good enough" bar',
    '- e.g. 75% of fields right → assist mode',
    '',
    '# Stages with exit criteria',
    'Explore → Prototype → Beta → GA',
    '- Time-box research spikes (e.g. 2 weeks)',
    '- Move on only when the exit bar is met',
    '',
    '# Watch the quality curve',
    '- Early gains are fast; then it flattens',
    '- Plan a smaller fallback scope',
    '- At the time-box: ship, pivot or stop',
    '',
    '# A portfolio of bets',
    '- Chance × value = expected value',
    '- Mix safe bets with a moonshot',
    '',
    '# Talk in confidence, not dates',
    '- Now / Next / Later + confidence level',
    '- Give ranges; update every sprint'
  ];
  var rmAt = finder('ai-roadmap', rmCode);
  /* offline eval score (% of CRM fields filled correctly) after each 2-week sprint — fictional */
  var RM_SCORE = [62, 71, 77, 80, 81, 81.5];
  var RM_ASSIST = 75, RM_AUTO = 90;
  var rmFirst = function (bar) { for (var k = 0; k < RM_SCORE.length; k++) if (RM_SCORE[k] >= bar) return k; return -1; };
  if (rmFirst(RM_ASSIST) !== 2 || rmFirst(RM_AUTO) !== -1) throw new Error('ai-roadmap: score data');
  var RM_LAST_GAIN = RM_SCORE[5] - RM_SCORE[4], RM_FIRST_GAIN = RM_SCORE[1] - RM_SCORE[0];
  if (!(RM_FIRST_GAIN === 9 && near(RM_LAST_GAIN, 0.5))) throw new Error('ai-roadmap: curve data');
  /* bets: [name, chance, value if it works (fictional points), tone, kind] */
  var RM_BETS = [
    ['Call summaries', 0.8, 30, 'green', 'safe'],
    ['Auto-fill CRM fields', 0.5, 60, 'amber', 'medium'],
    ['Deal-risk prediction', 0.2, 120, 'purple', 'moonshot']
  ];
  var RM_EV = RM_BETS.map(function (b) { return Math.round(b[1] * b[2] * 10) / 10; });
  var RM_EV_SUM = RM_EV.reduce(function (s, v) { return s + v; }, 0);
  if (RM_EV.join() !== '24,30,24' || RM_EV_SUM !== 78) throw new Error('ai-roadmap: bet data');
  /* chart geometry (inside the chart item, 480 x 330) */
  var rmX = function (k) { return 84 + k * 70; };
  var rmY = function (v) { return 290 - (v - 50) * 5.2; };
  var rmChart = (function () {
    var s = '<svg class="apm-b-chart" viewBox="0 0 480 330" width="480" height="330" aria-hidden="true">';
    [50, 60, 70, 80, 90, 100].forEach(function (v) {
      s += '<line class="apm-b-grid" x1="56" x2="470" y1="' + rmY(v) + '" y2="' + rmY(v) + '"/>' +
        '<text class="apm-b-ax" x="48" y="' + (rmY(v) + 4) + '" text-anchor="end">' + v + '%</text>';
    });
    RM_SCORE.forEach(function (v, k) {
      s += '<text class="apm-b-ax" x="' + rmX(k) + '" y="312" text-anchor="middle">S' + (k + 1) + '</text>';
    });
    s += '<line class="apm-b-bar amber" x1="56" x2="470" y1="' + rmY(RM_ASSIST) + '" y2="' + rmY(RM_ASSIST) + '"/>' +
      '<text class="apm-b-barl amber" x="64" y="' + (rmY(RM_ASSIST) - 7) + '">assist bar ' + RM_ASSIST + '%</text>' +
      '<line class="apm-b-bar green" x1="56" x2="470" y1="' + rmY(RM_AUTO) + '" y2="' + rmY(RM_AUTO) + '"/>' +
      '<text class="apm-b-barl green" x="64" y="' + (rmY(RM_AUTO) - 7) + '">automate bar ' + RM_AUTO + '%</text>' +
      '<line id="' + P + 'rm-tb" class="apm-b-tb apm-b-off" x1="' + (rmX(5) + 22) + '" x2="' + (rmX(5) + 22) + '" y1="24" y2="292"/>' +
      '<text id="' + P + 'rm-tbl" class="apm-b-barl red apm-b-off" x="' + (rmX(5) + 18) + '" y="20" text-anchor="end">time-box ends</text>';
    RM_SCORE.forEach(function (v, k) {
      if (k) s += '<line id="' + P + 'rm-s' + k + '" class="apm-b-seg apm-b-off" x1="' + rmX(k - 1) + '" y1="' + rmY(RM_SCORE[k - 1]) + '" x2="' + rmX(k) + '" y2="' + rmY(v) + '"/>';
    });
    RM_SCORE.forEach(function (v, k) {
      s += '<circle id="' + P + 'rm-p' + k + '" class="apm-b-pt apm-b-off" cx="' + rmX(k) + '" cy="' + rmY(v) + '" r="6"/>' +
        '<text id="' + P + 'rm-v' + k + '" class="apm-b-ptl apm-b-off" x="' + rmX(k) + '" y="' + (rmY(v) + 22) + '" text-anchor="middle">' + v + '</text>';
    });
    return s + '<text class="apm-b-ax" x="263" y="328" text-anchor="middle">sprint (2 weeks each)</text></svg>';
  })();
  var rmCurve = function (a, n) {
    range(RM_SCORE.length).forEach(function (k) {
      var list = ['rm-p' + k, 'rm-v' + k].concat(k ? ['rm-s' + k] : []);
      if (k < n) a.rm(list, 'apm-b-off'); else a.add(list, 'apm-b-off');
      if (k < n && RM_SCORE[k] >= RM_ASSIST) a.add('rm-p' + k, 'apm-b-pass'); else a.rm('rm-p' + k, 'apm-b-pass');
    });
  };
  var rmTimebox = function (a, on) { if (on) a.rm('rm-tb rm-tbl', 'apm-b-off'); else a.add('rm-tb rm-tbl', 'apm-b-off'); };
  var RM_STAGES = [
    ['Explore', '2-week spike', 'Exit: a prototype hits 60% on 50 sample calls', 'gray'],
    ['Prototype', '4–6 weeks', 'Exit: offline eval ≥ 75% (assist bar)', 'blue'],
    ['Beta', '5% of reps', 'Exit: reps keep ≥ 70% of suggestions', 'amber'],
    ['GA', 'everyone', 'Watch: quality, cost, complaints', 'green']
  ];
  var RM_NNL = [
    ['Now', 'high', 'green', [['Call summaries', 'in beta · bar met'], ['Assist mode for CRM fields', 'reps confirm each field']]],
    ['Next', 'medium', 'amber', [['Auto-fill for 3 easy fields', 'if ≥ 90% on those fields'], ['Summary in Japanese', '4–8 weeks']]],
    ['Later', 'low', 'purple', [['Deal-risk prediction', 'research spike first'], ['Full auto-fill', 'needs a better model or data']]]
  ];
  var RM_ALL = ['rm-cls', 'rm-warn', 'rm-pm', 'rm-vp', 'rm-bp', 'rm-bv', 'rm-prob', 'rm-gate', 'rm-gnote', 'rm-chart', 'rm-side',
    'rm-port', 'rm-mix', 'rm-upd', 'rm-moral'].concat(ids('rm-st', 4), ids('rm-col', 3));
  var RM_PEOPLE = 'rm-pm rm-vp';
  var rmStage = function (a, on) { range(4).forEach(function (k) { a.rm('rm-st' + k, 'apm-b-now'); }); if (on >= 0) a.add('rm-st' + on, 'apm-b-now'); };
  S.push({
    level: 'adv', id: 'ai-roadmap', title: 'Roadmaps for Probabilistic Products', pillar: 'Strategy', file: 'ai-roadmap.md',
    tag: 'You can’t promise a date for “good enough”: plan AI work as <b>bets with quality bars</b>, stages and time-boxes.',
    code: rmCode.join('\n'),
    html: svg(range(3).map(function (k) {
      var x = 30 + k * 186 + 170;
      return wire('rm-a' + k, 'M ' + (x + 2) + ' 150 L ' + (x + 14) + ' 150', {});
    }).join('')) +
      I('rm-cls', 90, 24, '<div class="hd">Fieldnote · feature-date roadmap (the old way)</div><div class="apm-b-cols">' +
        [['Q1', 'Call summaries'], ['Q2', 'Auto-fill CRM fields'], ['Q3', 'Deal-risk prediction']].map(function (c) {
          return '<div class="apm-b-colq"><em>' + c[0] + '</em><b>' + c[1] + '</b><span class="chip red">quality: ?</span></div>';
        }).join('') + '</div>', { w: 620, cls: 'card gray' }) +
      I('rm-warn', 90, 196, 'Each date assumes the model will be good enough — nobody knows that yet', { w: 620, cls: 'apm-b-tag red' }) +
      I('rm-prob', 90, 24, '<div class="hd">Plan the problem, not the feature</div>' +
        li('<b>Problem</b> · sales reps spend ~20 min a day typing call notes into the CRM') +
        '<div class="apm-b-bars">' +
        '<div class="apm-b-barrow amber"><b>' + RM_ASSIST + '%</b><span>of fields right → <b>assist</b>: suggest, the rep confirms</span></div>' +
        '<div class="apm-b-barrow green"><b>' + RM_AUTO + '%</b><span>of fields right → <b>automate</b>: fill without review</span></div></div>',
        { w: 620, cls: 'card blue' }) +
      fig('rm-pm', 120, 300, 'Noor', 'AI PM', 'blue') +
      fig('rm-vp', 600, 300, 'Kai', 'sales lead', 'purple') +
      bub('rm-bv', 420, 236, 300, 'br', 'purple') +
      bub('rm-bp', 60, 236, 330, 'bl', 'blue') +
      RM_STAGES.map(function (s, k) {
        return I('rm-st' + k, 30 + k * 186, 70, '<b>' + s[0] + '</b><em>' + s[1] + '</em><small>' + s[2] + '</small>', { w: 170, h: 160, cls: 'apm-b-stage ' + s[3] });
      }).join('') +
      I('rm-gate', 30, 24, 'Stage gates · each stage has a time-box and an exit bar', { w: 600, cls: 'apm-b-cap' }) +
      I('rm-gnote', 130, 262, 'Exit bar not met at the time-box? Don’t drift on — decide: ship smaller, pivot or stop.', { w: 540, cls: 'apm-b-tag amber' }) +
      I('rm-chart', 24, 28, rmChart, { w: 480, h: 330, cls: 'apm-b-chartbox' }) +
      I('rm-side', 520, 50, '', { w: 260, cls: 'card gray' }) +
      I('rm-port', 90, 24, '<div class="hd">Three bets · expected value = chance × value (fictional points)</div>' +
        RM_BETS.map(function (b, k) {
          return '<div class="apm-b-bet ' + b[3] + '"><span class="apm-b-betn"><b>' + b[0] + '</b><small>' + b[4] + '</small></span>' +
            '<span class="apm-b-betm">' + Math.round(b[1] * 100) + '% × ' + b[2] + '</span>' +
            '<span class="apm-b-betb"><i style="width:' + RM_EV[k] * 6 + 'px"></i></span><b class="apm-b-betv">' + RM_EV[k] + '</b></div>';
        }).join('') + '<div class="apm-b-betsum">portfolio expected value <b>' + RM_EV_SUM + '</b></div>', { w: 620, cls: 'card gray' }) +
      I('rm-mix', 90, 300, 'Similar expected value, very different risk: one safe bet funds the learning; the moonshot gets a spike, not a date.', { w: 620, cls: 'apm-b-tag purple' }) +
      RM_NNL.map(function (c, k) {
        return I('rm-col' + k, 30 + k * 248, 44, '<div class="hd">' + c[0] + ' <span class="chip ' + c[2] + '">confidence: ' + c[1] + '</span></div>' +
          c[3].map(function (r) { return li('<b>' + r[0] + '</b><small>' + r[1] + '</small>'); }).join(''), { w: 232, h: 240, cls: 'card ' + c[2] });
      }).join('') +
      I('rm-upd', 130, 306, 'Updated every sprint · ranges, not dates · a slip is news, not a surprise', { w: 540, cls: 'apm-b-tag blue' }) +
      moral('rm-moral', 'Promise the problem and the bar — let the evidence set the date'),
    steps: [
      step(rmAt('# Why feature-date', 'Model quality'), 'A classic roadmap promises <b>features on dates</b>. With AI, nobody knows yet whether the model will be good enough.', function (a) {
        a.text('rm-bv', '“So auto-fill ships in Q2, right? I told my team.”');
        mood(a, 'rm-vp', null); mood(a, 'rm-pm', 'sad');
        paint(a, RM_ALL, 'rm-cls rm-warn ' + RM_PEOPLE + ' rm-bv');
      }, 4200),
      step(rmAt('- A date + scope'), 'Fixed date + fixed scope + unknown quality = a <b>guess</b>. Something has to give, usually quality.', function (a) {
        a.text('rm-bv', '“So auto-fill ships in Q2, right? I told my team.”');
        a.text('rm-bp', '“Q2 is a guess. Fixed date and fixed scope only work if the model is good enough — we don’t know that yet.”');
        mood(a, 'rm-vp', 'sad'); mood(a, 'rm-pm', null);
        paint(a, RM_ALL, 'rm-cls rm-warn ' + RM_PEOPLE + ' rm-bp');
      }, 4200),
      step(rmAt('# Plan around problems', '- Row = a problem', '- e.g. 75%'), 'Each row becomes a <b>problem</b> plus a <b>quality bar</b>: what “good enough” means, and what you ship at each level.', function (a) {
        a.text('rm-bp', '“We commit to the problem and the bar. Assist mode can ship as soon as we hit 75%.”');
        mood(a, 'rm-vp', 'hap'); mood(a, 'rm-pm', 'hap');
        paint(a, RM_ALL, 'rm-prob ' + RM_PEOPLE + ' rm-bp');
      }, 4400),
      step(rmAt('Explore → Prototype', '- Time-box', '- Move on only'), 'Work moves through <b>stages</b>. Each one has a time-box and an exit bar; you move right only when the bar is met.', function (a) {
        a.draw('rm-a0 rm-a1 rm-a2');
        rmStage(a, -1);
        paint(a, RM_ALL, 'rm-gate rm-gnote ' + ids('rm-st', 4).join(' '));
        a.later(400, function () { rmStage(a, 1); });
      }, 4400),
      step(rmAt('# Watch the quality', '- Early gains'), 'Track the offline eval score every sprint. Early gains are fast (+' + RM_FIRST_GAIN + ' points), then the curve <b>flattens</b>.', function (a) {
        a.rm('rm-a0 rm-a1 rm-a2', 'drawn');
        rmCurve(a, 4); rmTimebox(a, false);
        a.text('rm-side', '<div class="hd">Quality curve</div>' +
          li('Sprint 1 → 2: <b>+' + RM_FIRST_GAIN + '</b> points') +
          li('Sprint 3 → 4: <b>+' + (RM_SCORE[3] - RM_SCORE[2]) + '</b> points') +
          li('Each point now costs more work. That is normal for ML.'));
        paint(a, RM_ALL, 'rm-chart rm-side');
      }, 4400),
      step(rmAt('- Plan a smaller'), 'The <b>assist</b> bar (' + RM_ASSIST + '%) was met in sprint ' + (rmFirst(RM_ASSIST) + 1) + '. That is the fallback scope: suggestions the rep confirms.', function (a) {
        rmCurve(a, 4); rmTimebox(a, false);
        a.text('rm-side', '<div class="hd">Fallback scope</div>' +
          li('<b>' + RM_SCORE[2] + '%</b> in sprint 3 ≥ assist bar ' + RM_ASSIST + '%', 'apm-b-yes') +
          li('Ship <b>assist mode</b> to beta now: the rep checks each field.') +
          li('Users get value while the team keeps improving.'));
        paint(a, RM_ALL, 'rm-chart rm-side');
      }, 4400),
      step(rmAt('- At the time-box'), 'At the time-box the score is ' + RM_SCORE[5] + '% (+' + RM_LAST_GAIN + ' in the last sprint), far from ' + RM_AUTO + '%. Decide — don’t drift.', function (a) {
        rmCurve(a, 6); rmTimebox(a, true);
        a.text('rm-side', '<div class="hd">Decision at the time-box</div>' +
          li('<b>Ship</b>: assist mode to everyone', 'apm-b-yes') +
          li('<b>Pivot</b>: auto-fill only the 3 easiest fields') +
          li('<b>Stop</b>: full auto-fill moves to Later', 'apm-b-no') +
          li('Re-open it if a better model or more data arrives.'));
        paint(a, RM_ALL, 'rm-chart rm-side');
      }, 4600),
      step(rmAt('# A portfolio', '- Chance × value', '- Mix safe'), 'Treat the roadmap as a <b>portfolio of bets</b>: chance × value. A safe bet, a medium bet and one moonshot.', function (a) {
        rmCurve(a, 0); rmTimebox(a, false);
        paint(a, RM_ALL, 'rm-port rm-mix');
      }, 4400),
      step(rmAt('# Talk in confidence', '- Now / Next', '- Give ranges'), 'Share it as <b>Now / Next / Later</b> with a confidence level, ranges instead of dates, and update it every sprint.', function (a) {
        paint(a, RM_ALL, ids('rm-col', 3).join(' ') + ' rm-upd');
      }, 4400),
      step(rmAt('- Give ranges'), 'Stakeholders get honesty instead of a slipping date.', function (a) {
        paint(a, RM_ALL, ids('rm-col', 3).join(' ') + ' rm-upd rm-moral');
      }, 3600)
    ]
  });

  /* ======================= 2. Pricing AI features ======================= */
  var prCode = [
    '# AI features have a real unit cost',
    'Every request burns tokens = money',
    '- cost = in tokens × in price',
    '-      + out tokens × out price',
    '',
    '# Usage is uneven',
    '- A few heavy users drive most cost',
    '- Check margin per user type, not avg',
    '',
    '# Price from value, not from cost',
    '- Cost is the floor; value is the ceiling',
    '',
    '# Pick a model that caps the tail',
    '- Flat + fair use · credits · usage',
    '- Hybrid: plan includes N, then pay more',
    '',
    '# Pull the cost levers',
    '- Route easy jobs to a smaller model',
    '- Cache repeats; trim the context',
    '',
    '# No bill shock',
    '- Show a usage meter; warn before limits',
    '(all prices here are fictional)'
  ];
  var prAt = finder('ai-pricing', prCode);
  /* fictional prices per 1,000 tokens and a typical meeting summary */
  var PR_IN = 6000, PR_OUT = 800, PR_PIN = 0.002, PR_POUT = 0.008;
  var PR_CIN = PR_IN / 1000 * PR_PIN, PR_COUT = PR_OUT / 1000 * PR_POUT, PR_COST = PR_CIN + PR_COUT;
  if (!near(PR_CIN, 0.012) || !near(PR_COUT, 0.0064) || !near(PR_COST, 0.0184)) throw new Error('ai-pricing: unit cost');
  var PR_PRICE = 8;
  /* user types: [key, label, share of users, summaries / month, tone] */
  var PR_U = [['l', 'Light', 0.5, 10, 'green'], ['t', 'Typical', 0.4, 40, 'blue'], ['h', 'Heavy', 0.1, 400, 'red']];
  var PR_UC = PR_U.map(function (u) { return u[3] * PR_COST; });
  var PR_MG = PR_UC.map(function (c) { return (PR_PRICE - c) / PR_PRICE * 100; });
  var PR_AVG = PR_U.reduce(function (s, u, k) { return s + u[2] * PR_UC[k]; }, 0);
  var PR_SHARE = PR_U.map(function (u, k) { return u[2] * PR_UC[k] / PR_AVG * 100; });
  if (PR_MG.map(function (m) { return m.toFixed(1); }).join() !== '97.7,90.8,8.0' || PR_AVG.toFixed(4) !== '1.1224' ||
      Math.round(PR_SHARE[2]) !== 66) throw new Error('ai-pricing: user data');
  /* hybrid plan: 100 included, then a fictional $0.04 per summary */
  var PR_INCL = 100, PR_OVER = 0.04;
  var PR_HBILL = PR_PRICE + Math.max(0, PR_U[2][3] - PR_INCL) * PR_OVER;
  var PR_HMG = (PR_HBILL - PR_UC[2]) / PR_HBILL * 100;
  if (!near(PR_HBILL, 20) || PR_HMG.toFixed(1) !== '63.2') throw new Error('ai-pricing: hybrid data');
  /* routing: 70% of summaries to a small model at a fictional $0.0023 each */
  var PR_SMALL = 0.0023, PR_ROUTE = 0.7;
  var PR_BLEND = (1 - PR_ROUTE) * PR_COST + PR_ROUTE * PR_SMALL;
  var PR_DROP = (1 - PR_BLEND / PR_COST) * 100;
  if (PR_BLEND.toFixed(5) !== '0.00713' || Math.round(PR_DROP) !== 61) throw new Error('ai-pricing: routing data');
  var PR_HROUTE = PR_U[2][3] * PR_BLEND, PR_HRMG = (PR_PRICE - PR_HROUTE) / PR_PRICE * 100;
  if (PR_HROUTE.toFixed(2) !== '2.85' || Math.round(PR_HRMG) !== 64) throw new Error('ai-pricing: heavy routing data');
  /* value: 10 min saved per summary, typical user, fictional $30/h */
  var PR_MIN = 10, PR_RATE = 30;
  var PR_HRS = PR_U[1][3] * PR_MIN / 60, PR_VAL = PR_HRS * PR_RATE;
  if (PR_HRS.toFixed(1) !== '6.7' || Math.round(PR_VAL) !== 200) throw new Error('ai-pricing: value data');
  var PR_USED = 82;
  var PR_MODELS = [
    ['Flat + fair use', 'Simple to sell; a soft cap protects you', 'gray'],
    ['Credits', 'Plan includes credits; buy more packs', 'blue'],
    ['Pure usage', 'Pay per summary; hard to budget for buyers', 'amber'],
    ['Hybrid', '$' + PR_PRICE + ' includes ' + PR_INCL + ', then ' + money(PR_OVER) + ' each', 'green']
  ];
  var prUser = function (k, withMargin) {
    var u = PR_U[k];
    return '<div class="hd">' + u[1] + ' · ' + Math.round(u[2] * 100) + '% of users</div>' +
      '<div class="field"><i>summaries / month</i><b>' + u[3] + '</b></div>' +
      '<div class="field"><i>AI cost / month</i><b>' + money(PR_UC[k]) + '</b></div>' +
      '<div class="apm-b-meter"><i style="width:' + Math.max(3, PR_UC[k] / PR_UC[2] * 100) + '%"></i></div>' +
      (withMargin ? '<div class="field apm-b-mg"><i>margin at $' + PR_PRICE + '</i><b>' + PR_MG[k].toFixed(1) + '%</b></div>' : '');
  };
  var prUsers = function (a, withMargin) {
    range(3).forEach(function (k) {
      a.text('pr-u' + k, prUser(k, withMargin));
      tone(a, 'pr-u' + k, withMargin && PR_MG[k] < 50 ? 'red' : PR_U[k][4]);
    });
  };
  var PR_ALL = ['pr-in', 'pr-model', 'pr-out', 'pr-cost', 'pr-vs', 'pr-math', 'pr-share', 'pr-val', 'pr-hy', 'pr-lev', 'pr-meter', 'pr-cap', 'pr-note', 'pr-lev2', 'pr-moral']
    .concat(ids('pr-u', 3), ids('pr-f', 3), ids('pr-m', 4));
  var PR_FLOW = 'pr-in pr-model pr-out pr-cost';
  var PR_USERS = ids('pr-u', 3).concat(ids('pr-f', 3)).join(' ');
  S.push({
    level: 'adv', id: 'ai-pricing', title: 'Pricing AI Features', pillar: 'Business', file: 'ai-pricing.md',
    tag: 'Every AI request has a <b>real cost</b>. Price from value, check margin per user type, and cap the heavy tail.',
    code: prCode.join('\n'),
    html: svg(wire('pr-w1', 'M 246 104 L 300 104', {}) + wire('pr-w2', 'M 484 104 L 538 104', {})) +
      I('pr-in', 40, 66, '<b>Meeting transcript</b><small>' + PR_IN.toLocaleString('en-US') + ' tokens in</small>', { w: 204, h: 76, cls: 'apm-b-box blue' }) +
      I('pr-model', 302, 66, '<b>AI model</b><small>priced per 1,000 tokens</small>', { w: 180, h: 76, cls: 'apm-b-box purple' }) +
      I('pr-out', 540, 66, '<b>Summary</b><small>' + PR_OUT + ' tokens out</small>', { w: 204, h: 76, cls: 'apm-b-box green' }) +
      I('pr-cost', 200, 168, '≈ <b>' + money(PR_COST, 4) + '</b> per summary · Notewise (fictional prices)', { w: 400, cls: 'apm-b-tag amber' }) +
      I('pr-vs', 150, 214, 'A classic SaaS button costs almost nothing per click. This one costs money every time.', { w: 500, cls: 'apm-b-tag gray' }) +
      I('pr-math', 170, 262, '<div class="hd">Cost per summary</div>' +
        '<div class="field"><i>' + PR_IN.toLocaleString('en-US') + ' in × ' + money(PR_PIN, 3) + ' / 1k</i><b>' + money(PR_CIN, 4) + '</b></div>' +
        '<div class="field"><i>' + PR_OUT + ' out × ' + money(PR_POUT, 3) + ' / 1k</i><b>' + money(PR_COUT, 4) + '</b></div>' +
        '<div class="field apm-b-tot"><i>total</i><b>' + money(PR_COST, 4) + '</b></div>', { w: 460, cls: 'card amber' }) +
      range(3).map(function (k) {
        return fig('pr-f' + k, 40 + k * 246 + 82, 14, ['Lin', 'Ravi', 'Ola'][k], PR_U[k][1].toLowerCase() + ' user', PR_U[k][4]) +
          I('pr-u' + k, 40 + k * 246, 122, '', { w: 228, cls: 'card ' + PR_U[k][4] });
      }).join('') +
      I('pr-share', 40, 300, '<div class="apm-b-cap">share of total AI cost</div><div class="apm-b-stack">' + PR_U.map(function (u, k) {
        return '<i class="' + u[4] + '" style="width:' + PR_SHARE[k].toFixed(1) + '%">' + (PR_SHARE[k] > 7 ? u[1] + ' ' + Math.round(PR_SHARE[k]) + '%' : '') + '</i>';
      }).join('') + '</div><div class="apm-b-p">Only <b>' + Math.round(PR_U[2][2] * 100) + '%</b> of users, but <b>' + Math.round(PR_SHARE[2]) + '%</b> of the cost. The average margin (' +
        ((PR_PRICE - PR_AVG) / PR_PRICE * 100).toFixed(0) + '%) hides it.</div>', { w: 720 }) +
      I('pr-val', 40, 40, '<div class="hd">Where should the price sit? (typical user, not to scale)</div><div class="apm-b-ladder">' +
        '<div class="apm-b-rung red"><b>' + money(PR_UC[1]) + '</b><span>cost to serve</span><small>the floor</small></div>' +
        '<div class="apm-b-rung blue"><b>$' + PR_PRICE + '</b><span>price</span><small>add-on / month</small></div>' +
        '<div class="apm-b-rung green"><b>≈ $' + Math.round(PR_VAL) + '</b><span>value to the user</span><small>' + PR_HRS.toFixed(1) + ' h saved × $' + PR_RATE + '/h</small></div></div>' +
        '<div class="apm-b-p">' + PR_U[1][3] + ' summaries × ' + PR_MIN + ' min saved = ' + PR_HRS.toFixed(1) + ' hours a month. Price well below the value, well above the cost.</div>', { w: 720, cls: 'card gray' }) +
      PR_MODELS.map(function (m, k) {
        return I('pr-m' + k, 40 + (k % 2) * 366, 40 + Math.floor(k / 2) * 92, '<b>' + m[0] + '</b><small>' + m[1] + '</small>', { w: 350, h: 78, cls: 'apm-b-box ' + m[2] });
      }).join('') +
      I('pr-hy', 140, 236, '<div class="hd">Heavy user on the hybrid plan</div>' +
        '<div class="field"><i>bill: $' + PR_PRICE + ' + ' + (PR_U[2][3] - PR_INCL) + ' × ' + money(PR_OVER) + '</i><b>' + money(PR_HBILL) + '</b></div>' +
        '<div class="field"><i>AI cost</i><b>' + money(PR_UC[2]) + '</b></div>' +
        '<div class="field apm-b-tot"><i>margin (was ' + PR_MG[2].toFixed(1) + '%)</i><b>' + PR_HMG.toFixed(1) + '%</b></div>', { w: 520, cls: 'card green' }) +
      I('pr-lev', 40, 40, '<div class="hd">Cost levers · cost per summary</div>' +
        '<div class="apm-b-hbar"><span>before</span><i class="red" style="width:100%"></i><b>' + money(PR_COST, 4) + '</b></div>' +
        '<div class="apm-b-hbar"><span>after routing</span><i class="green" style="width:' + (100 * PR_BLEND / PR_COST).toFixed(1) + '%"></i><b>' + money(PR_BLEND, 4) + '</b></div>' +
        li('<b>Route</b> ' + Math.round(PR_ROUTE * 100) + '% of summaries (short, simple meetings) to a small model at ' + money(PR_SMALL, 4) + ' → <b>−' + Math.round(PR_DROP) + '%</b>') +
        li('<b>Cache</b> repeated work; <b>trim</b> the transcript (drop small talk) before sending it') +
        li('Check quality after each lever: a cheap wrong summary is not a saving.'), { w: 720, cls: 'card gray' }) +
      I('pr-meter', 140, 40, '<div class="hd">Your AI summaries this month</div><div class="apm-b-meter apm-b-big"><i style="width:' + PR_USED + '%"></i><em style="left:80%"></em></div>' +
        '<div class="apm-b-p"><b>' + PR_USED + ' of ' + PR_INCL + '</b> included summaries used · after that ' + money(PR_OVER) + ' each</div>', { w: 520, cls: 'card amber' }) +
      I('pr-cap', 140, 160, '<span class="chip amber">warn at 80%</span><span class="chip blue">admin spend limit</span><span class="chip red">hard cap on the free tier</span>', { w: 520, cls: 'apm-b-row' }) +
      I('pr-lev2', 120, 268, 'Heavy user at a flat $' + PR_PRICE + ': cost ' + money(PR_UC[2]) + ' → ' + money(PR_HROUTE) + ' · margin ' + PR_MG[2].toFixed(0) + '% → ' + PR_HRMG.toFixed(0) + '%', { w: 560, cls: 'apm-b-tag green' }) +
      I('pr-note', 160, 214, '<b>Notewise</b> · You have used 80% of your included summaries. Extra ones cost ' + money(PR_OVER) + ' each — or switch to the Team plan.', { w: 480, cls: 'apm-b-bub apm-b-bl blue' }) +
      moral('pr-moral', 'Value sets the price, cost sets the floor — and the heavy tail needs a cap'),
    steps: [
      step(prAt('# AI features have', 'Every request'), 'An AI summary is not free to serve: every request sends <b>tokens</b> to a model, and tokens cost money.', function (a) {
        a.draw('pr-w1 pr-w2');
        paint(a, PR_ALL, PR_FLOW + ' pr-vs');
        a.later(300, function () { a.send('pr-in', 'pr-model', PR_IN.toLocaleString('en-US') + ' tok'); });
        a.later(1100, function () { a.send('pr-model', 'pr-out', PR_OUT + ' tok'); });
      }, 4200),
      step(prAt('- cost = in tokens', '-      + out'), 'Cost per request = tokens in × input price + tokens out × output price: here <b>' + money(PR_COST, 4) + '</b>.', function (a) {
        a.draw('pr-w1 pr-w2');
        paint(a, PR_ALL, PR_FLOW + ' pr-math');
      }, 4200),
      step(prAt('# Usage is uneven', '- A few heavy'), 'Users differ a lot: a heavy user makes <b>' + (PR_U[2][3] / PR_U[1][3]) + '×</b> more summaries than a typical one.', function (a) {
        a.rm('pr-w1 pr-w2', 'drawn');
        prUsers(a, false); mood(a, 'pr-f2', null);
        paint(a, PR_ALL, PR_USERS);
      }, 4200),
      step(prAt('- Check margin'), 'At a flat <b>$' + PR_PRICE + '</b>, light users give ' + PR_MG[0].toFixed(0) + '% margin — the heavy user only <b>' + PR_MG[2].toFixed(1) + '%</b>.', function (a) {
        prUsers(a, true);
        paint(a, PR_ALL, PR_USERS);
        mood(a, 'pr-f2', 'sad');
        a.later(300, function () { a.flash('pr-u2'); });
      }, 4400),
      step(prAt('- A few heavy', '- Check margin'), 'The average looks fine, but <b>' + Math.round(PR_U[2][2] * 100) + '%</b> of users cause <b>' + Math.round(PR_SHARE[2]) + '%</b> of the cost. Plan for the tail.', function (a) {
        prUsers(a, true);
        paint(a, PR_ALL, PR_USERS + ' pr-share');
        mood(a, 'pr-f2', 'sad');
      }, 4400),
      step(prAt('# Price from value', '- Cost is the floor'), 'Cost is only the <b>floor</b>. The price comes from <b>value</b>: hours saved for the user.', function (a) {
        paint(a, PR_ALL, 'pr-val');
      }, 4400),
      step(prAt('# Pick a model', '- Flat + fair', '- Hybrid'), 'Pick a pricing model that caps the tail. A <b>hybrid</b> plan keeps the heavy user profitable at ' + PR_HMG.toFixed(0) + '% margin.', function (a) {
        a.rm(ids('pr-m', 4), 'apm-b-now');
        a.add('pr-m3', 'apm-b-now');
        paint(a, PR_ALL, ids('pr-m', 4).join(' ') + ' pr-hy');
      }, 4600),
      step(prAt('# Pull the cost', '- Route easy', '- Cache'), 'Lower the floor too: route easy jobs to a <b>smaller model</b>, cache, trim the input — and re-check quality.', function (a) {
        paint(a, PR_ALL, 'pr-lev pr-lev2');
      }, 4600),
      step(prAt('# No bill shock', '- Show a usage', '(all prices'), 'Make usage visible: a meter, a warning before the limit, spend caps for admins. No bill shock.', function (a) {
        paint(a, PR_ALL, 'pr-meter pr-cap pr-note pr-moral');
      }, 4200)
    ]
  });

  /* ======================= 3. Staged launches & kill switches ======================= */
  var slCode = [
    '# Never launch AI to everyone at once',
    'Real users find failures evals missed',
    '',
    '# The rollout ladder',
    'staff → 1% → 5% → 25% → 100%',
    '- Hold each rung long enough to learn',
    '',
    '# Gates agreed before launch',
    '- Quality: thumbs-down rate',
    '- Safety: flagged answers per 10k',
    '- Speed + cost: p95 latency, $ per chat',
    '- Any red gate → stop or roll back',
    '',
    '# Kill switch',
    '- One flag turns the AI path off',
    '- Named owners pull it, no meeting',
    '',
    '# Fallbacks, from best to safest',
    'big model → small model → FAQ links',
    '→ hide the feature; the page still works',
    '',
    '# Launch runbook',
    '- Dashboards, on-call, comms ready',
    '- Fix, re-test, then climb again'
  ];
  var slAt = finder('staged-launch', slCode);
  /* gates: [label, limit, unit, decimals] — a value passes when value <= limit (fictional) */
  var SL_G = [
    ['thumbs-down rate', 8, '%', 1],
    ['flagged per 10k', 2, '', 0],
    ['p95 latency', 3, ' s', 1],
    ['cost per chat', 0.01, '', 3]
  ];
  /* rungs: [label, hold] */
  var SL_R = [['staff', '1 week'], ['1%', '3 days'], ['5%', '1 week'], ['25%', '1 week'], ['100%', 'watch']];
  /* measured values per rung (fictional); index 3 = first try at 25%, 4 = 25% after the fix, 5 = 100% */
  var SL_V = [
    [6.1, 0, 2.4, 0.008],
    [6.8, 1, 2.6, 0.008],
    [7.2, 1, 2.7, 0.009],
    [11.5, 2, 2.9, 0.009],
    [7.0, 1, 2.8, 0.009],
    [7.1, 1, 2.9, 0.009]
  ];
  var slPass = function (v) { return v.every(function (x, g) { return x <= SL_G[g][1]; }); };
  if (SL_V.map(slPass).join() !== 'true,true,true,false,true,true' || !(SL_V[3][0] > SL_G[0][1])) throw new Error('staged-launch: gate data');
  var SL_FB = [
    ['Big model', 'best answers', 'green'],
    ['Small model', 'if slow or erroring', 'blue'],
    ['FAQ links', 'search, no AI', 'amber'],
    ['Hide the chat', 'page still works', 'gray']
  ];
  var slFmt = function (g, v) { var G = SL_G[g]; return (g === 3 ? '$' : '') + v.toFixed(G[3]) + G[2]; };
  var slGates = function (a, row) {
    SL_G.forEach(function (G, g) {
      var v = row ? row[g] : null, ok = v === null || v <= G[1];
      a.text('sl-gv' + g, v === null ? '—' : slFmt(g, v));
      a.text('sl-gs' + g, v === null ? '' : ok ? '✓' : '✗ red');
      tone(a, 'sl-gr' + g, v === null ? 'gray' : ok ? 'green' : 'red');
    });
  };
  /* rung states: string of 5 chars: d done, n now, f fail, t todo */
  var slLadder = function (a, st) {
    range(5).forEach(function (k) {
      a.rm('sl-r' + k, 'apm-b-now');
      tone(a, 'sl-r' + k, { d: 'green', n: 'blue', f: 'red', t: 'gray' }[st[k]]);
      if (st[k] === 'n' || st[k] === 'f') a.add('sl-r' + k, 'apm-b-now');
    });
  };
  var slSwitch = function (a, on) {
    if (on) a.add('sl-ks', 'apm-b-on'); else a.rm('sl-ks', 'apm-b-on');
    a.text('sl-kst', on ? 'ON' : 'OFF');
  };
  var slFb = function (a, n) { range(4).forEach(function (k) { if (k === n) a.add('sl-fb' + k, 'apm-b-now'); else a.rm('sl-fb' + k, 'apm-b-now'); }); };
  var SL_ALL = ['sl-big', 'sl-bigt', 'sl-crowd', 'sl-ksn', 'sl-lad', 'sl-gates', 'sl-side', 'sl-ks', 'sl-sam', 'sl-bs', 'sl-fbh', 'sl-msg', 'sl-run', 'sl-moral']
    .concat(ids('sl-r', 5), ids('sl-fb', 4));
  var SL_LAD = 'sl-lad ' + ids('sl-r', 5).join(' ');
  var slSide = function (a, hd, rows) { a.text('sl-side', '<div class="hd">' + hd + '</div>' + rows.map(function (r) { return li(r[0], r[1]); }).join('')); };
  S.push({
    level: 'adv', id: 'staged-launch', title: 'Staged Launches & Kill Switches', pillar: 'Launch', file: 'staged-launch.md',
    tag: 'Climb a <b>rollout ladder</b> with gates agreed in advance, and keep a <b>kill switch</b> and fallbacks ready.',
    code: slCode.join('\n'),
    html: svg(range(3).map(function (k) {
      var x = 40 + k * 186 + 160;
      return wire('sl-fa' + k, 'M ' + (x + 2) + ' 236 L ' + (x + 24) + ' 236', {});
    }).join('')) +
      I('sl-big', 200, 60, '<b>Day 1: 100% of users</b><small>Shopwise shopping assistant · big-bang launch</small>', { w: 400, h: 96, cls: 'apm-b-box red' }) +
      I('sl-bigt', 140, 190, 'One bad answer pattern reaches every customer before anyone notices.', { w: 520, cls: 'apm-b-tag red' }) +
      I('sl-lad', 40, 20, 'rollout ladder · share of users with the AI assistant', { w: 600, cls: 'apm-b-cap' }) +
      SL_R.map(function (r, k) {
        return I('sl-r' + k, 40 + k * 142, 48, '<b>' + r[0] + '</b><small>hold ' + r[1] + '</small>', { w: 128, h: 56, cls: 'apm-b-rungbox gray' });
      }).join('') +
      I('sl-gates', 40, 126, '<div class="hd">Launch gates · agreed before day 1</div>' + SL_G.map(function (G, g) {
        return '<div id="' + P + 'sl-gr' + g + '" class="apm-b-gate gray"><span>' + G[0] + '</span><em>≤ ' + slFmt(g, G[1]) + '</em><b id="' + P + 'sl-gv' + g + '">—</b><i id="' + P + 'sl-gs' + g + '"></i></div>';
      }).join(''), { w: 430, cls: 'card gray' }) +
      I('sl-side', 494, 126, '', { w: 270, cls: 'card gray' }) +
      I('sl-ks', 470, 130, '<span class="apm-b-ksl">AI assistant</span><span class="apm-b-toggle"><i></i></span><b id="' + P + 'sl-kst">ON</b>', { w: 290, cls: 'apm-b-ks' }) +
      I('sl-ksn', 470, 200, '<div class="hd">A good kill switch</div>' + li('One flag, no deploy, works in seconds') + li('Named owners: on-call PM, safety lead') + li('Tested before launch, not during the incident'), { w: 290, cls: 'card red' }) +
      I('sl-crowd', 200, 250, range(40).map(function () { return '<i></i>'; }).join(''), { w: 400, cls: 'apm-b-crowd' }) +
      fig('sl-sam', 150, 280, 'Sam', 'on-call PM', 'blue') +
      bub('sl-bs', 60, 170, 340, 'bl', 'blue') +
      I('sl-fbh', 40, 150, 'Fallback chain · each step is worse, but safer — the page never breaks', { w: 600, cls: 'apm-b-cap' }) +
      SL_FB.map(function (f, k) {
        return I('sl-fb' + k, 40 + k * 186, 196, '<b>' + f[0] + '</b><small>' + f[1] + '</small>', { w: 160, h: 80, cls: 'apm-b-box ' + f[2] });
      }).join('') +
      I('sl-msg', 160, 300, '<b>What the customer sees</b><br>“Our assistant is taking a short break. Here are answers to common questions: …”', { w: 480, cls: 'apm-b-bub apm-b-bl gray' }) +
      I('sl-run', 494, 126, '<div class="hd">Launch runbook</div>' +
        li('Live dashboard for all 4 gates') + li('On-call PM + engineer, named') + li('Who may pull the switch: Sam, Lee') +
        li('Support team briefed; status message ready') + li('Rollback = change one flag value'), { w: 270, cls: 'card blue' }) +
      moral('sl-moral', 'Climb slowly, watch the gates, and make “off” a one-click decision'),
    steps: [
      step(slAt('# Never launch', 'Real users'), 'A big-bang launch shows the AI to <b>everyone at once</b>. Real users find failures your evals missed.', function (a) {
        a.rm(ids('sl-fa', 3), 'drawn');
        paint(a, SL_ALL, 'sl-big sl-bigt sl-crowd');
      }, 4000),
      step(slAt('# The rollout ladder', 'staff →', '- Hold each'), 'Instead, climb a <b>ladder</b>: staff first, then 1%, 5%, 25%, 100%. Hold each rung long enough to learn.', function (a) {
        slLadder(a, 'ttttt');
        paint(a, SL_ALL, SL_LAD);
        range(5).forEach(function (k) { a.later(200 + k * 250, function () { a.flash('sl-r' + k); }); });
      }, 4200),
      step(slAt('# Gates agreed', '- Quality:', '- Safety:', '- Speed + cost:'), 'Agree the <b>gates</b> before day 1: quality, safety, speed and cost, each with a limit and an owner.', function (a) {
        slLadder(a, 'ttttt'); slGates(a, null);
        slSide(a, 'Why agree them first?', [['In the moment, everyone wants to keep going.'], ['A written limit turns “should we stop?” into a fact.'], ['Owner per gate: PM, safety, eng, finance.']]);
        paint(a, SL_ALL, SL_LAD + ' sl-gates sl-side');
      }, 4400),
      step(slAt('staff →'), 'Staff use it for a week. All four gates are <b>green</b>, so the team climbs.', function (a) {
        slLadder(a, 'ntttt'); slGates(a, SL_V[0]);
        slSide(a, 'Rung 1 · staff', [['Staff test real tasks, report odd answers.'], ['All gates green ✓', 'apm-b-yes']]);
        paint(a, SL_ALL, SL_LAD + ' sl-gates sl-side');
      }, 4000),
      step(slAt('- Hold each'), '1%, then 5% of customers: thumbs-down creeps up to ' + SL_V[2][0] + '%, still under the ' + SL_G[0][1] + '% limit.', function (a) {
        slLadder(a, 'ddntt'); slGates(a, SL_V[2]);
        slSide(a, 'Rung 3 · 5% of users', [['Thumbs-down ' + SL_V[1][0] + '% → ' + SL_V[2][0] + '%: watch it.'], ['All gates still green ✓', 'apm-b-yes']]);
        paint(a, SL_ALL, SL_LAD + ' sl-gates sl-side');
      }, 4200),
      step(slAt('- Any red gate'), 'At 25%, thumbs-down jumps to <b>' + SL_V[3][0] + '%</b> — a red gate. The team rolls back to 5% the same day.', function (a) {
        slLadder(a, 'dddft'); slGates(a, SL_V[3]);
        slSide(a, 'Rung 4 · 25% — red gate', [['Thumbs-down ' + SL_V[3][0] + '% &gt; ' + SL_G[0][1] + '%', 'apm-b-no'], ['Cause: Spanish questions were not in the eval set.'], ['Action: back to 5%; add 200 Spanish examples.']]);
        paint(a, SL_ALL, SL_LAD + ' sl-gates sl-side');
        a.later(400, function () { a.flash('sl-gr0', 'shake'); });
      }, 4600),
      step(slAt('# Kill switch', '- One flag', '- Named owners'), 'For something serious (e.g. a harmful answer), the <b>kill switch</b> turns the AI path off for everyone. A named owner pulls it — no meeting.', function (a) {
        slLadder(a, 'dddft'); slSwitch(a, true);
        a.text('sl-bs', '“Two flagged answers in ten minutes — I’m switching it off and paging the team.”');
        paint(a, SL_ALL, SL_LAD + ' sl-ks sl-ksn sl-sam sl-bs');
        mood(a, 'sl-sam', 'sad');
        a.later(900, function () { slSwitch(a, false); a.flash('sl-ks'); });
      }, 4600),
      step(slAt('# Fallbacks', 'big model →', '→ hide the feature'), 'With the AI off, the page falls back step by step: a smaller model, then plain <b>FAQ links</b>, then hiding the chat.', function (a) {
        slLadder(a, 'dddft'); slSwitch(a, false);
        a.draw(ids('sl-fa', 3));
        slFb(a, 2);
        paint(a, SL_ALL, 'sl-fbh sl-msg ' + ids('sl-fb', 4).join(' '));
      }, 4600),
      step(slAt('- Fix, re-test'), 'After the fix, the eval set includes Spanish. 25% is green (' + SL_V[4][0] + '%), then 100% (' + SL_V[5][0] + '%).', function (a) {
        a.rm(ids('sl-fa', 3), 'drawn'); slFb(a, -1); slSwitch(a, true);
        slLadder(a, 'ddddn'); slGates(a, SL_V[5]);
        paint(a, SL_ALL, SL_LAD + ' sl-gates sl-run');
      }, 4400),
      step(slAt('# Launch runbook', '- Dashboards'), 'A short <b>runbook</b> makes it routine: dashboards, on-call names, who may pull the switch, support briefed.', function (a) {
        a.rm(ids('sl-fa', 3), 'drawn'); slFb(a, -1); slSwitch(a, true);
        slLadder(a, 'ddddd'); slGates(a, SL_V[5]);
        paint(a, SL_ALL, SL_LAD + ' sl-gates sl-run sl-moral');
      }, 4200)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-roadmap': {
      facts: [
        ['Probabilistic product', 'its quality is a distribution, not a yes/no; you learn how good it can get only by building and measuring'],
        ['Quality bar', 'the measured level (on an agreed eval set) at which a given scope is safe and useful to ship'],
        ['Stage gate', 'Explore → Prototype → Beta → GA; each stage has a time-box and an exit bar'],
        ['Fallback scope', 'a smaller version (assist instead of automate, fewer fields, one language) that ships at a lower bar'],
        ['Expected value', 'chance of success × value if it works — a way to compare bets, not a forecast to promise'],
        ['Not repeated here', 'general outcome roadmaps and RICE scoring are covered in the Product Management track; this lesson adds the AI-specific uncertainty']
      ],
      pitfalls: [
        'Putting “AI auto-fill · Q2” on a slide before any prototype exists.',
        'Letting a research spike run with no time-box (“two more weeks”, every two weeks).',
        'Measuring progress by demos instead of a fixed eval set.',
        'Only moonshots on the roadmap — nothing ships for a year.',
        'Hiding uncertainty: stakeholders feel misled when a date slips without warning.'
      ],
      uses: [
        'Quarterly planning for a team with both classic features and AI bets.',
        'Explaining to sales what they can promise customers (assist now, automation “Later”).',
        'Deciding whether to keep funding a model improvement that has plateaued.'
      ],
      interview: [
        { q: 'How do you put an AI feature on a roadmap when you don’t know if the model will work?', a: 'I write the problem and a quality bar instead of a feature and a date, run a time-boxed spike, and show it as Now/Next/Later with a confidence level. I also define a fallback scope that can ship at a lower bar.' },
        { q: 'Your model improved +9 points in the first sprint and +0.5 in the last. What do you do?', a: 'Treat it as a plateau. At the time-box I would ship what meets a bar (e.g. assist mode), pivot to a narrower scope, or stop — and note what would make us re-open it, such as new data or a better model.' }
      ]
    },

    'ai-pricing': {
      facts: [
        ['Unit cost', 'tokens in × input price + tokens out × output price (plus any tools or retrieval); prices here are fictional'],
        ['Heavy tail', 'usage of AI features is often very uneven; a small share of users can drive most of the cost'],
        ['Value-based price', 'set from the value to the customer (time saved, revenue); cost sets the floor'],
        ['Pricing models', 'flat with fair use, credits, pure usage, or a hybrid (plan includes N, then overage)'],
        ['Cost levers', 'model routing, caching, shorter context, batching non-urgent work — always re-check quality'],
        ['Not repeated here', 'general pricing and packaging (tiers, anchors, good-better-best) is in the Product Management track']
      ],
      pitfalls: [
        'Pricing an AI add-on like a classic SaaS feature with “unlimited” use.',
        'Checking only the average margin, which hides the heavy users.',
        'Promising a price based on today’s model cost without a buffer for change.',
        'Cutting cost with a smaller model without measuring the quality drop.',
        'Surprise overage bills that make customers churn.'
      ],
      uses: [
        'Choosing the included amount for a plan from the usage distribution.',
        'A finance review: margin per user segment and a cost forecast for the next quarter.',
        'Deciding whether a free tier needs hard caps.'
      ],
      interview: [
        { q: 'How would you price an AI summary add-on?', a: 'Estimate the value (time saved), compute cost per request and per user segment, and choose a model that keeps the heavy tail profitable — often a hybrid with an included amount and overage, plus a usage meter so there is no bill shock.' },
        { q: 'Margins on the AI add-on are shrinking. What levers do you have?', a: 'Route simple requests to a smaller model, cache repeated work, trim the input, adjust the included amount or overage price, and add fair-use limits — while measuring quality after each change.' }
      ]
    },

    'staged-launch': {
      facts: [
        ['Rollout ladder', 'staff → small % → larger % → everyone; hold each rung long enough to see real behaviour'],
        ['Launch gates', 'pre-agreed limits for quality, safety, latency and cost, each with an owner'],
        ['Kill switch', 'a feature flag that turns the AI path off instantly without a deploy'],
        ['Fallback chain', 'degrade step by step to a safer path (smaller model, non-AI search, hide) so the page keeps working'],
        ['Runbook', 'dashboards, on-call names, who may pull the switch, support and comms ready'],
        ['Not repeated here', 'flag and canary mechanics are in the DevOps (Feature Flags) and MLOps (Canary & A/B) lessons; this lesson is the PM’s side: gates, fallbacks and decisions']
      ],
      pitfalls: [
        'Agreeing gate limits after launch, when everyone wants to keep going.',
        'A kill switch that needs a deploy or a meeting to pull.',
        'No fallback: turning the AI off breaks the page.',
        'Rolling out by percentage only, missing a segment (a language, a region) that fails.',
        'Climbing again after a fix without re-running the eval set.'
      ],
      uses: [
        'Launching a customer-facing chat assistant.',
        'Switching to a new model version behind the same feature.',
        'Turning on an AI feature in a new market or language.'
      ],
      interview: [
        { q: 'Design the launch plan for an AI assistant.', a: 'A ladder (staff, 1%, 5%, 25%, 100%) with hold times; gates for thumbs-down rate, flagged answers, p95 latency and cost per chat agreed in advance; a kill switch with named owners; a fallback chain; and a runbook with dashboards and comms.' },
        { q: 'A gate turns red at 25%. What happens?', a: 'Roll back to the last green rung (or pull the kill switch if it is a safety issue), find the cause, add the failing cases to the eval set, fix, re-test, then climb again.' }
      ]
    }
  });
})();
