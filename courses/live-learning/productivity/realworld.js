/* Productivity & Habits track — Real world lessons (level 'pro'): the weekly review, fewer & better meetings,
 * designing your personal system.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`; throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed pd4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var hm = function (min) { return min % 60 ? Math.floor(min / 60) + ' h ' + (min % 60) + ' m' : (min / 60) + ' h'; };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="pd4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pd4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="pd4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pd4-eye" cx="27" cy="18.5" r="1.8"/><circle class="pd4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pd4-mo pd4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pd4-mo pd4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pd4-mo pd4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'pd4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'pd4-hap pd4-sad'); if (m) a.add(id, 'pd4-' + m); };
  var li = function (html, cls) { return '<div class="pd4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  /* ---- a Mon–Fri week grid with time blocks (used by lessons 1 and 2) ---- */
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  var grid = function (h0, h1, rowH, colW) { return { h0: h0, h1: h1, rowH: rowH, colW: colW, x0: 40, y0: 26 }; };
  var gTop = function (g, s) { return g.y0 + (s - g.h0) * g.rowH; };
  var gHt = function (g, min) { return Math.max(min / 60 * g.rowH - 2, 4); };
  var gridHtml = function (g, blocks) {
    var out = DAYS.map(function (d, k) {
      return '<span class="pd4-gd" style="left:' + (g.x0 + k * g.colW) + 'px;width:' + (g.colW - 6) + 'px">' + d + '</span>';
    }).join('');
    for (var h = g.h0; h < g.h1; h++) {
      out += '<span class="pd4-gh" style="top:' + (gTop(g, h) - 6) + 'px">' + h + ':00</span>' +
        '<span class="pd4-gl" style="top:' + gTop(g, h) + 'px;left:' + g.x0 + 'px;width:' + (5 * g.colW - 6) + 'px"></span>';
    }
    return out + blocks.map(function (b) {
      if (b.s < g.h0 || b.s + b.m / 60 > g.h1) throw new Error('productivity realworld: block outside the grid: ' + b.id);
      return '<span id="' + b.id + '" class="pd4-blk ' + (b.cls || 'gray') + (gHt(g, b.m) < 14 ? ' pd4-tiny' : '') + '" style="left:' + (g.x0 + b.d * g.colW) + 'px;top:' + gTop(g, b.s) +
        'px;width:' + (g.colW - 8) + 'px;height:' + gHt(g, b.m) + 'px"><b>' + b.label + '</b></span>';
    }).join('');
  };
  /* check that no two blocks on the same day overlap */
  var noOverlap = function (blocks, name) {
    blocks.forEach(function (p, i) {
      blocks.forEach(function (q, j) {
        if (i < j && p.d === q.d && p.s < q.s + q.m / 60 && q.s < p.s + p.m / 60) throw new Error(name + ': blocks overlap');
      });
    });
  };

  var S = [];

  /* ======================= 1. The weekly review ======================= */
  var wrCode = [
    '# The weekly review · same slot, 45 minutes',
    'Why: a list you never review stops being trusted',
    'From David Allen’s Getting Things Done (GTD)',
    '',
    '# 1. Get clear (15 min)',
    '- Empty every inbox to zero: email, notes, chat',
    '- Each item: delete, do (< 2 min), delegate, defer',
    '- Mind sweep: write down what is still in your head',
    '',
    '# 2. Get current (15 min)',
    '- Look back: last week’s calendar → follow-ups',
    '- Look ahead: next 2 weeks → prep tasks',
    '- Every project has one next action',
    '- Check the waiting-for list; nudge if late',
    '',
    '# 3. Get creative (10 min)',
    '- Someday / maybe: start anything now?',
    '- Choose the week’s top 3 outcomes',
    '- Block calendar time for them',
    '',
    '# 4. Reflect (5 min)',
    '- What went well? What got in the way?',
    '- One small change for next week'
  ];
  var wrAt = finder(wrCode, 'weekly-review');
  var WR_PH = [['Get clear', 15, 'blue'], ['Get current', 15, 'purple'], ['Get creative', 10, 'amber'], ['Reflect', 5, 'green']];
  if (sum(WR_PH.map(function (p) { return p[1]; })) !== 45) throw new Error('weekly-review: phase minutes');
  var WR_IN = [['Email', 47], ['Notes app', 12], ['Chat mentions', 9]];
  var WR_ROUTE = [['delete / archive', 30, 'gray'], ['do now · under 2 min', 8, 'green'], ['delegate', 5, 'purple'], ['defer → task list', 25, 'blue']];
  var WR_INN = sum(WR_IN.map(function (r) { return r[1]; }));
  if (WR_INN !== 68 || sum(WR_ROUTE.map(function (r) { return r[1]; })) !== WR_INN) throw new Error('weekly-review: inbox data');
  var WR_LOOPS = ['Book car service', 'Reply to Ken’s idea', 'Renew passport?', 'Gift for Mum’s birthday', 'Fix slide 4 of the deck', 'Training budget?'];
  var WR_CLOUD = [[24, 84], [190, 76], [14, 130], [200, 124], [30, 176], [206, 170]];
  if (WR_CLOUD.length !== WR_LOOPS.length) throw new Error('weekly-review: loops data');
  var WR_DEFER = WR_ROUTE[3][1];
  var WR_LAST = [['Sprint planning', 'Client call · Nova Retail', 'Code review with Ken', '1:1 with Ana', 'Team retro']];
  var WR_LAST_HIT = [1, 2, 4];
  var WR_FU = ['Send notes from the Nova call', 'Thank Ken; log his 3 fixes', 'Turn retro actions into tasks'];
  var WR_NEXT = [['', 'Dentist 9:00', '', 'Board deck due', ''], ['Hiring panel', '', 'Ana’s farewell', '', 'Quarter ends']];
  var WR_NEXT_HIT = [3, 5, 7];
  var WR_PREP = ['Board deck: outline by Tuesday', 'Hiring panel: read 4 CVs first', 'Farewell: card + gift by Tuesday'];
  if (WR_LAST_HIT.length !== WR_FU.length || WR_NEXT_HIT.length !== WR_PREP.length) throw new Error('weekly-review: calendar data');
  var WR_PRJ = [['Board deck Q4', 'Outline 5 key slides'], ['Hire 2 engineers', 'Write the job ad'], ['Office move', null],
    ['Onboarding guide', 'Ask Ken to review'], ['Half marathon', 'Plan 3 short runs']];
  var WR_FIX = 'Email Lee for 2 quotes';
  var WR_WAIT = [['Budget sign-off', 'Finance', 6], ['New laptop', 'IT', 2]];
  var WR_LATE = 5;   /* nudge after this many days */
  if (WR_WAIT.filter(function (w) { return w[2] >= WR_LATE; }).length !== 1) throw new Error('weekly-review: waiting-for data');
  var WR_SOME = ['Learn basic Japanese', 'Team offsite', 'Rewrite the onboarding wiki', 'Start a blog'];
  var WR_PROMO = 1;
  var WR_TOP = [['Board deck sent by Thursday', 'blue', 'Deck · focus'], ['Job ad live', 'purple', 'Job ad · focus'], ['Three 30-min runs', 'green', 'Run']];
  /* focus blocks for the top 3: [outcome, day, start hour, minutes] */
  var WR_BLK = [[0, 0, 9, 120], [0, 1, 9, 120], [1, 2, 14, 120], [2, 0, 17.5, 30], [2, 2, 17.5, 30], [2, 4, 17.5, 30]];
  var WR_HRS = WR_TOP.map(function (t, k) { return sum(WR_BLK.filter(function (b) { return b[0] === k; }).map(function (b) { return b[3]; })); });
  if (WR_HRS[0] !== 240 || WR_HRS[1] !== 120 || WR_HRS[2] !== 90) throw new Error('weekly-review: focus blocks');
  var WR_MTG = [[0, 13, 60, 'Team sync'], [1, 14, 60, 'Client call'], [3, 10, 60, '1:1'], [4, 15, 60, 'Retro'], [2, 10, 60, 'Design review']];
  var WR_G = grid(9, 18, 28, 98);
  var wrBlocks = WR_MTG.map(function (m, k) { return { id: 'pd4-wm' + k, d: m[0], s: m[1], m: m[2], label: m[3], cls: 'gray pd4-mtg' }; })
    .concat(WR_BLK.map(function (b, k) { return { id: 'pd4-wb' + k, d: b[1], s: b[2], m: b[3], label: WR_TOP[b[0]][2], cls: WR_TOP[b[0]][1] + ' pd4-off' }; }));
  noOverlap(wrBlocks, 'weekly-review');
  var WR_REF = [['What went well?', 'Inbox zero every day; deck draft started early'], ['What got in the way?', 'Back-to-back meetings on Wednesday'], ['One change for next week', 'Protect Wednesday 9–11 as focus time']];

  var calHtml = function (title, weeks, hits) {
    return '<div class="hd">' + title + '</div><div class="pd4-cal pd4-cal' + weeks.length + '">' +
      DAYS.map(function (d) { return '<span class="pd4-dh">' + d + '</span>'; }).join('') +
      weeks.map(function (w, wi) {
        return w.map(function (ev, di) {
          var hit = hits.indexOf(wi * 5 + di) >= 0;
          return '<span class="pd4-cell' + (hit ? ' pd4-hit' : '') + '">' + (ev ? '<i>' + ev + '</i>' : '') + '</span>';
        }).join('');
      }).join('') + '</div>';
  };
  var listCard = function (title, items, cls) {
    return '<div class="hd">' + title + '</div>' + items.map(function (t) { return li(t, cls); }).join('');
  };
  var prjHtml = function (fixed) {
    return '<div class="hd">Projects · one next action each</div>' + WR_PRJ.map(function (p) {
      var na = p[1] || (fixed ? WR_FIX : null);
      return '<div class="pd4-prj' + (na ? '' : ' pd4-miss') + (!p[1] && fixed ? ' pd4-fixed' : '') + '"><b>' + p[0] + '</b><span>' +
        (na ? '→ ' + na : '✗ no next action') + '</span></div>';
    }).join('') + '<div class="pd4-cnt">' + (fixed ? WR_PRJ.length : WR_PRJ.length - 1) + ' / ' + WR_PRJ.length + ' have a next action</div>';
  };
  var WR_ALL = ['pd4-wbar', 'pd4-wmaya', 'pd4-whead', 'pd4-wwhy', 'pd4-wrt', 'pd4-wlist', 'pd4-wcal', 'pd4-wfu', 'pd4-wprj', 'pd4-wwait',
    'pd4-wsome', 'pd4-wtop', 'pd4-wwk', 'pd4-wleg', 'pd4-wref', 'pd4-wnext', 'pd4-wmoral'].concat(ids('pd4-wi', 3), ids('pd4-wl', WR_LOOPS.length));
  var wPhase = function (a, k) {
    WR_PH.forEach(function (p, j) {
      a.rm('pd4-wp' + j, 'pd4-on pd4-done');
      if (j < k) a.add('pd4-wp' + j, 'pd4-done');
      else if (j === k) a.add('pd4-wp' + j, 'pd4-on');
    });
  };
  var wLoopsCloud = function (a) { WR_LOOPS.forEach(function (t, k) { a.move('pd4-wl' + k, WR_CLOUD[k][0], WR_CLOUD[k][1]); a.rm('pd4-wl' + k, 'pd4-filed'); }); };
  var wLoopsList = function (a) { WR_LOOPS.forEach(function (t, k) { a.move('pd4-wl' + k, 396 + (k % 2) * 182, 132 + Math.floor(k / 2) * 56); a.add('pd4-wl' + k, 'pd4-filed'); }); };
  var wHead = function (a, clear) {
    a.text('pd4-whead', clear ? 'In Maya’s head: <b>0</b> — all on the list' : 'In Maya’s head: <b>' + WR_LOOPS.length + ' open loops</b>');
    tone(a, 'pd4-whead', clear ? 'green' : 'amber');
  };
  var wInbox = function (a, empty) {
    WR_IN.forEach(function (r, k) {
      a.text('pd4-wic' + k, empty ? '✓ 0' : String(r[1]));
      if (empty) a.add('pd4-wi' + k, 'pd4-zero'); else a.rm('pd4-wi' + k, 'pd4-zero');
    });
  };
  var wBlocks = function (a, n) { WR_BLK.forEach(function (b, k) { if (k < n) a.rm('pd4-wb' + k, 'pd4-off'); else a.add('pd4-wb' + k, 'pd4-off'); }); };

  S.push({
    level: 'pro', id: 'weekly-review', title: 'The Weekly Review', pillar: 'Systems', file: 'weekly-review.md',
    tag: 'Once a week, get <b>clear</b>, get <b>current</b>, get <b>creative</b> — so you can trust your own lists again.',
    code: wrCode.join('\n'),
    html: I('pd4-wbar', 30, 14, WR_PH.map(function (p, k) {
      return '<span id="pd4-wp' + k + '" class="pd4-ph ' + p[2] + '" style="flex:' + (p[1] + 20) + '"><b>' + (k + 1) + '</b> ' + p[0] + ' <small>' + p[1] + ' min</small></span>';
    }).join(''), { w: 610, cls: 'pd4-bar hidden' }) +
      fig('pd4-wmaya', 130, 236, 'Maya', 'product lead', 'blue') +
      WR_LOOPS.map(function (t, k) { return I('pd4-wl' + k, WR_CLOUD[k][0], WR_CLOUD[k][1], t, { w: 170, cls: 'pd4-sticky hidden' }); }).join('') +
      I('pd4-whead', 30, 350, '', { w: 300, cls: 'pd4-tag amber hidden' }) +
      I('pd4-wwhy', 380, 80, '<div class="hd">Friday 15:00 · 45 min · every week</div>' +
        li('A fixed slot, protected like a meeting with yourself.') +
        li('Skip it: lists go stale → your head takes over → stress.', 'pd4-no') +
        li('Do it: everything captured, current and chosen.', 'pd4-yes'), { w: 380, cls: 'card blue hidden' }) +
      WR_IN.map(function (r, k) {
        return I('pd4-wi' + k, 40, 84 + k * 88, '<span>' + r[0] + '</span><b id="pd4-wic' + k + '">' + r[1] + '</b>', { w: 280, h: 70, cls: 'pd4-inbox blue hidden' });
      }).join('') +
      I('pd4-wrt', 360, 80, '<div class="hd">' + WR_INN + ' items · one decision each</div>' + WR_ROUTE.map(function (r) {
        return '<div class="pd4-rrow ' + r[2] + '"><span>' + r[0] + '</span><i style="width:' + Math.round(150 * r[1] / WR_ROUTE[0][1]) + 'px"></i><b>' + r[1] + '</b></div>';
      }).join(''), { w: 400, cls: 'card gray hidden' }) +
      I('pd4-wlist', 380, 80, '<div class="hd">Task list · +' + WR_DEFER + ' deferred, +' + WR_LOOPS.length + ' from your head</div>' +
        '<div class="pd4-foot">Your head is empty → your mind is calmer</div>', { w: 380, h: 270, cls: 'card blue hidden' }) +
      I('pd4-wcal', 30, 80, '', { w: 470, cls: 'card purple hidden' }) +
      I('pd4-wfu', 520, 80, '', { w: 250, cls: 'card purple hidden' }) +
      I('pd4-wprj', 30, 80, '', { w: 450, cls: 'card purple hidden' }) +
      I('pd4-wwait', 500, 80, '<div class="hd">Waiting for</div>' + WR_WAIT.map(function (w) {
        var late = w[2] >= WR_LATE;
        return li('<b>' + w[0] + '</b> · ' + w[1] + '<br><small>asked ' + w[2] + ' days ago → ' + (late ? 'nudge today' : 'fine, wait') + '</small>', late ? 'pd4-no' : '');
      }).join(''), { w: 270, cls: 'card amber hidden' }) +
      I('pd4-wsome', 30, 80, '<div class="hd">Someday / maybe</div>' + WR_SOME.map(function (t, k) {
        return li(t + (k === WR_PROMO ? ' <small>→ start now: budget opens next month</small>' : ''), k === WR_PROMO ? 'pd4-yes' : '');
      }).join(''), { w: 340, cls: 'card amber hidden' }) +
      I('pd4-wtop', 400, 80, '<div class="hd">This week’s top 3 outcomes</div>' + WR_TOP.map(function (t, k) {
        return '<div class="pd4-top ' + t[1] + '"><b>' + (k + 1) + '</b>' + t[0] + '</div>';
      }).join(''), { w: 370, cls: 'card amber hidden' }) +
      I('pd4-wwk', 30, 76, gridHtml(WR_G, wrBlocks), { w: 540, h: 284, cls: 'pd4-wk hidden' }) +
      I('pd4-wleg', 590, 76, '<div class="hd">Blocked time</div>' + WR_TOP.map(function (t, k) {
        return '<div class="pd4-leg ' + t[1] + '"><i></i><span>' + t[0] + '</span><b>' + hm(WR_HRS[k]) + '</b></div>';
      }).join('') + '<div class="pd4-leg gray pd4-mtgk"><i></i><span>existing meetings</span></div>', { w: 180, cls: 'card gray hidden' }) +
      I('pd4-wref', 30, 80, '<div class="hd">Reflect · 5 minutes</div>' + WR_REF.map(function (r) {
        return '<div class="pd4-qa"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>';
      }).join(''), { w: 600, cls: 'card green hidden' }) +
      I('pd4-wnext', 30, 318, 'Next weekly review: <b>Friday 15:00</b> — already in the calendar', { w: 600, cls: 'pd4-tag green hidden' }) +
      moral('pd4-wmoral', 'Clear, current, creative: 45 minutes buys a week you can trust'),
    steps: [
      { line: wrAt('# The weekly review', 'Why:', 'From David'), say: 'Maya’s head is full of <b>open loops</b>. A weekly review is a fixed slot to bring every list up to date.', run: function (a) {
        wPhase(a, -1); wLoopsCloud(a); mood(a, 'pd4-wmaya', 'sad'); wHead(a, false);
        paint(a, WR_ALL, 'pd4-wbar pd4-wmaya pd4-whead pd4-wwhy ' + ids('pd4-wl', WR_LOOPS.length).join(' '));
      }, wait: 3800 },
      { line: wrAt('- Empty every inbox', '- Each item'), say: '<b>Get clear</b>: every inbox goes to zero. Each item gets one decision: delete, do, delegate or defer.', run: function (a) {
        wPhase(a, 0); wInbox(a, false);
        paint(a, WR_ALL, 'pd4-wbar pd4-wrt ' + ids('pd4-wi', 3).join(' '));
        a.later(900, function () { wInbox(a, true); });
      }, wait: 4000 },
      { line: wrAt('- Mind sweep'), say: 'A <b>mind sweep</b>: write down everything still in your head, and file it in the task list.', run: function (a) {
        wPhase(a, 0); wLoopsCloud(a); mood(a, 'pd4-wmaya', null); wHead(a, false);
        paint(a, WR_ALL, 'pd4-wbar pd4-wmaya pd4-whead pd4-wlist ' + ids('pd4-wl', WR_LOOPS.length).join(' '));
        a.later(500, function () { wLoopsList(a); mood(a, 'pd4-wmaya', 'hap'); wHead(a, true); });
      }, wait: 3800 },
      { line: wrAt('- Look back'), say: '<b>Get current</b>: look back at last week’s calendar. Meetings leave follow-ups behind.', run: function (a) {
        wPhase(a, 1);
        a.text('pd4-wcal', calHtml('Last week', WR_LAST, WR_LAST_HIT));
        a.text('pd4-wfu', listCard('Follow-ups found', WR_FU));
        paint(a, WR_ALL, 'pd4-wbar pd4-wcal pd4-wfu');
      }, wait: 3800 },
      { line: wrAt('- Look ahead'), say: 'Look ahead two weeks. A deadline next Thursday means a <b>prep task</b> this week.', run: function (a) {
        wPhase(a, 1);
        a.text('pd4-wcal', calHtml('Next 2 weeks', WR_NEXT, WR_NEXT_HIT));
        a.text('pd4-wfu', listCard('Prep tasks', WR_PREP));
        paint(a, WR_ALL, 'pd4-wbar pd4-wcal pd4-wfu');
      }, wait: 3800 },
      { line: wrAt('- Every project', '- Check the waiting'), say: 'Every project needs <b>one next action</b>. Anything you are waiting for too long gets a polite nudge.', run: function (a) {
        wPhase(a, 1);
        a.text('pd4-wprj', prjHtml(false));
        paint(a, WR_ALL, 'pd4-wbar pd4-wprj pd4-wwait');
        a.later(1100, function () { a.text('pd4-wprj', prjHtml(true)); });
      }, wait: 4200 },
      { line: wrAt('- Someday', '- Choose the week'), say: '<b>Get creative</b>: scan someday/maybe, then choose the week’s <b>top 3 outcomes</b>.', run: function (a) {
        wPhase(a, 2);
        paint(a, WR_ALL, 'pd4-wbar pd4-wsome pd4-wtop');
      }, wait: 3800 },
      { line: wrAt('- Block calendar'), say: 'Then <b>block time</b> for the top 3 around the meetings you already have. A goal with no time is only a wish.', run: function (a) {
        wPhase(a, 2); wBlocks(a, 0);
        paint(a, WR_ALL, 'pd4-wbar pd4-wwk pd4-wleg');
        WR_BLK.forEach(function (b, k) { a.later(300 + k * 220, function () { wBlocks(a, k + 1); }); });
      }, wait: 4000 },
      { line: wrAt('- What went well', '- One small change'), say: 'Finish with 5 minutes of <b>reflection</b> and one small change for next week.', run: function (a) {
        wPhase(a, 3); wBlocks(a, WR_BLK.length);
        paint(a, WR_ALL, 'pd4-wbar pd4-wref pd4-wnext pd4-wmoral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Fewer, better meetings ======================= */
  var mhCode = [
    '# 1. Does this need a meeting?',
    'Meet to decide, create or connect',
    'Status or FYI → write it instead (doc, chat)',
    'Cost: people × hours = person-hours',
    '',
    '# 2. Audit recurring meetings',
    '- Keep · shorten · make async · drop',
    '- Default 25 or 50 minutes, not 30 or 60',
    '',
    '# 3. Design the one you keep',
    'Purpose: one line, ending in a decision',
    '- Agenda with times, sent 2 days before',
    '- Invite only people who decide or contribute',
    '- Everyone else gets the notes',
    '',
    '# 4. Run it',
    '- Start on time; restate the outcome',
    '- A timekeeper and a parking lot',
    '- Capture decisions, owners, dates live',
    '',
    '# 5. Follow through',
    '- Notes within 24 hours',
    '- Re-audit the calendar every quarter'
  ];
  var mhAt = finder(mhCode, 'meeting-hygiene');
  /* Leo's recurring meetings: name, minutes, people, verdict, new minutes per instance, instances [day, start hour] */
  var MH = [
    ['Stand-up', 30, 7, 'shorten', [15, 15, 15, 15, 15], [[0, 9.5], [1, 9.5], [2, 9.5], [3, 9.5], [4, 9.5]]],
    ['Weekly status', 60, 8, 'async', [0], [[0, 10.5]]],
    ['Project sync', 60, 5, 'shorten', [50, 0], [[1, 14], [3, 14]]],
    ['1:1', 30, 2, 'keep', [30, 30, 30, 30], [[0, 15], [1, 11], [2, 15], [3, 11]]],
    ['Design review', 60, 6, 'shorten', [50], [[2, 10.5]]],
    ['Vendor call', 60, 4, 'keep', [60], [[3, 16]]],
    ['Cross-team FYI', 60, 12, 'drop', [0], [[4, 11]]],
    ['Brainstorm', 90, 6, 'shorten', [50], [[4, 14]]]
  ];
  var MH_SHORT = ['Stand-up', 'Status', 'Sync', '1:1', 'Design', 'Vendor', 'FYI', 'Ideas'];
  var MH_V = { keep: ['keep', 'green'], shorten: ['shorten', 'amber'], async: ['make async', 'blue'], drop: ['drop', 'red'] };
  var MH_WRITE = [1, 6];   /* status / FYI meetings: write it instead */
  var MH_STATUS = 1, MH_WEEKS = 46;
  MH.forEach(function (m) { if (m[4].length !== m[5].length) throw new Error('meeting-hygiene: meeting data'); });
  var mhInst = [];
  MH.forEach(function (m, i) { m[5].forEach(function (p, j) { mhInst.push({ i: i, j: j, d: p[0], s: p[1], m: m[1], nm: m[4][j], id: 'pd4-mb' + i + '-' + j }); }); });
  var MH_BEFORE = sum(mhInst.map(function (b) { return b.m; }));
  var MH_AFTER = sum(mhInst.map(function (b) { return b.nm; }));
  var MH_PH_B = sum(mhInst.map(function (b) { return b.m * MH[b.i][2]; })) / 60;
  var MH_PH_A = sum(mhInst.map(function (b) { return b.nm * MH[b.i][2]; })) / 60;
  var MH_N_B = mhInst.length, MH_N_A = mhInst.filter(function (b) { return b.nm > 0; }).length;
  if (MH_BEFORE !== 720 || MH_AFTER !== 405 || MH_PH_B !== 70.5 || Math.round(MH_PH_A * 10) !== 309 || MH_N_B !== 16 || MH_N_A !== 13) throw new Error('meeting-hygiene: calendar data');
  var MH_SPH = MH[MH_STATUS][1] / 60 * MH[MH_STATUS][2];
  if (MH_SPH !== 8 || MH_SPH * MH_WEEKS !== 368) throw new Error('meeting-hygiene: cost data');
  var MH_G = grid(9, 17, 36, 86);
  var mhBlocks = mhInst.map(function (b) { return { id: b.id, d: b.d, s: b.s, m: b.m, label: MH_SHORT[b.i], cls: 'gray' }; });
  noOverlap(mhBlocks, 'meeting-hygiene');
  var MH_AG = [['Goal + the 2 date options', 5, 'Leo'], ['Risks of each date', 10, 'Omar'], ['Decide', 8, 'Leo'], ['Owners + next steps', 2, 'Rina']];
  var MH_AGT = sum(MH_AG.map(function (g) { return g[1]; }));
  var MH_REAL = [5, 9, 8, 2];
  if (MH_AGT !== 25 || sum(MH_REAL) > MH_AGT) throw new Error('meeting-hygiene: agenda data');
  var MH_PPL = [['Leo', 'decides · product', 1], ['Omar', 'dates · engineering', 1], ['Rina', 'launch plan', 1], ['Bea', 'support readiness', 1],
    ['Chen', 'sales', 0], ['Dana', 'finance', 0], ['Ivo', 'design', 0], ['Kofi', 'QA', 0], ['Mei', 'docs', 0]];
  var MH_IN = MH_PPL.filter(function (p) { return p[2]; }).length;
  if (MH_IN !== 4 || MH_PPL.length !== 9) throw new Error('meeting-hygiene: invite data');
  var MH_DEC = [['Launch in week 42 (date B)', 'Leo', 'decided'], ['Beta for 50 users first', 'Omar', 'by next Fri'], ['Launch email draft', 'Rina', 'by Wed']];
  var MH_PARK = ['EU pricing?', 'New logo timing'];

  /* blocks: mode 'plain' | 'test' | 'verdict'; after = apply new lengths; focus = meeting index to glow (-1 none) */
  var mhPaint = function (a, mode, after, focus) {
    mhInst.forEach(function (b) {
      var m = MH[b.i], t = 'gray';
      if (mode === 'test') t = MH_WRITE.indexOf(b.i) >= 0 ? 'blue' : 'gray';
      if (mode === 'verdict') t = MH_V[m[3]][1];
      tone(a, b.id, t);
      var mins = after ? b.nm : b.m;
      a.css(b.id, 'height', gHt(MH_G, mins || b.m) + 'px');
      if (after && !b.nm) a.add(b.id, 'pd4-gone'); else a.rm(b.id, 'pd4-gone');
      if (gHt(MH_G, mins || b.m) < 14) a.add(b.id, 'pd4-tiny'); else a.rm(b.id, 'pd4-tiny');
      a.rm(b.id, 'pd4-focus pd4-dim');
      if (focus >= 0) a.add(b.id, b.i === focus ? 'pd4-focus' : 'pd4-dim');
    });
  };
  var mhPpl = function (a, split) {
    var nIn = 0, nOut = 0;
    MH_PPL.forEach(function (p, k) {
      var inside = !split || p[2], n = split ? (inside ? nIn++ : nOut++) : k;
      var x = (inside ? 46 : 426) + (n % 2) * 172, y = 118 + Math.floor(n / 2) * 44;
      a.move('pd4-mp' + k, x, y);
      tone(a, 'pd4-mp' + k, split ? (inside ? 'green' : 'gray') : 'blue');
    });
  };
  /* meeting in progress: n agenda items done; parking-lot chips and decisions appear as the agenda moves on */
  var MH_RUNK = [[], [], [0], [1, 'd0'], ['d1', 'd2']];
  var mhRun = function (a, n) {
    var on = {};
    MH_RUNK.slice(0, n + 1).forEach(function (l) { l.forEach(function (x) { on[x] = 1; }); });
    MH_AG.forEach(function (g, k) { if (k < n) a.rm('pd4-ma' + k, 'pd4-pend'); else a.add('pd4-ma' + k, 'pd4-pend'); });
    MH_PARK.forEach(function (p, k) { if (on[k]) a.rm('pd4-mk' + k, 'pd4-pend'); else a.add('pd4-mk' + k, 'pd4-pend'); });
    MH_DEC.forEach(function (d, k) { if (on['d' + k]) a.rm('pd4-md' + k, 'pd4-pend'); else a.add('pd4-md' + k, 'pd4-pend'); });
  };
  if (MH_RUNK.length !== MH_AG.length + 1) throw new Error('meeting-hygiene: run data');
  var MH_ALL = ['pd4-mcal', 'pd4-mside', 'pd4-mleg', 'pd4-mdes', 'pd4-mwhy', 'pd4-mgin', 'pd4-mgout', 'pd4-msave', 'pd4-mrun', 'pd4-mpark', 'pd4-mlog',
    'pd4-mnote', 'pd4-mbars', 'pd4-mmoral'].concat(ids('pd4-mp', MH_PPL.length));
  var sideHtml = function (title, rows) { return '<div class="hd">' + title + '</div>' + rows.map(function (r) { return li(r[0], r[1]); }).join(''); };
  var barRow = function (label, b, a, unit) {
    var w = function (v) { return Math.round(220 * v / b); };
    return '<div class="pd4-ba"><span>' + label + '</span><div><i class="red" style="width:' + w(b) + 'px"></i><em>' + unit(b) + '</em></div>' +
      '<div><i class="green" style="width:' + w(a) + 'px"></i><em>' + unit(a) + '</em></div></div>';
  };

  S.push({
    level: 'pro', id: 'meeting-hygiene', title: 'Fewer, Better Meetings', pillar: 'Meetings', file: 'meetings.md',
    tag: 'Audit the calendar, then make every meeting you keep <b>short, prepared and decisive</b>.',
    code: mhCode.join('\n'),
    html: I('pd4-mcal', 30, 74, gridHtml(MH_G, mhBlocks), { w: 470, h: 322, cls: 'pd4-wk hidden' }) +
      I('pd4-mside', 520, 74, '', { w: 250, cls: 'card gray hidden' }) +
      I('pd4-mleg', 30, 34, ['keep', 'shorten', 'async', 'drop'].map(function (k) {
        return '<span class="chip ' + MH_V[k][1] + '">' + MH_V[k][0] + '</span>';
      }).join(''), { w: 470, cls: 'pd4-row hidden' }) +
      I('pd4-mdes', 30, 74, '<div class="hd">Invite · Choose the launch date</div>' +
        '<div class="pd4-kv"><b>Purpose</b><span>Pick date A or date B for the launch.</span></div>' +
        '<div class="pd4-kv"><b>Outcome</b><span>One date, an owner for each next step.</span></div>' +
        '<div class="pd4-kv"><b>Pre-read</b><span>1-page options doc, sent Monday.</span></div>' +
        '<div class="pd4-ag">' + MH_AG.map(function (g) { return '<div><em>' + g[1] + ' min</em><span>' + g[0] + '</span><small>' + g[2] + '</small></div>'; }).join('') + '</div>' +
        '<div class="pd4-cnt">Total ' + MH_AGT + ' min · Wednesday 14:00</div>', { w: 460, cls: 'card green hidden' }) +
      I('pd4-mwhy', 510, 74, sideHtml('Why 25, not 30?', [
        ['Work expands to fill the time you give it.', ''],
        ['5 spare minutes to breathe, move and prepare for the next thing.', 'pd4-yes'],
        ['Back-to-back 30s leave no gap at all.', 'pd4-no']]), { w: 260, cls: 'card amber hidden' }) +
      I('pd4-mgin', 30, 74, '<div class="hd">Invited · decide or contribute</div>', { w: 360, h: 280, cls: 'card green hidden' }) +
      I('pd4-mgout', 410, 74, '<div class="hd">Informed · gets the notes</div>', { w: 360, h: 280, cls: 'card gray hidden' }) +
      I('pd4-msave', 130, 366, '9 invited → <b>' + MH_IN + '</b> · saves ' + (MH_PPL.length - MH_IN) + ' × ' + MH_AGT + ' min = <b>' + hm((MH_PPL.length - MH_IN) * MH_AGT) + '</b> of other people’s time', { w: 540, cls: 'pd4-tag green hidden' }) +
      MH_PPL.map(function (p, k) {
        return I('pd4-mp' + k, 46 + (k % 2) * 172, 118 + Math.floor(k / 2) * 44, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 160, cls: 'pd4-person blue hidden' });
      }).join('') +
      I('pd4-mrun', 30, 74, '<div class="hd">Wednesday 14:00 · started on time</div>' +
        '<div class="pd4-kv"><b>Outcome</b><span>“By 14:25 we pick one date.”</span></div>' +
        '<div class="pd4-kv"><b>Timekeeper</b><span>Rina</span></div>' +
        '<div class="pd4-ag">' + MH_AG.map(function (g, k) { return '<div id="pd4-ma' + k + '" class="pd4-pend"><em>' + MH_REAL[k] + ' / ' + g[1] + ' min</em><span>' + g[0] + '</span><small>✓</small></div>'; }).join('') + '</div>' +
        '<div class="pd4-cnt">Finished 14:' + sum(MH_REAL) + ' · ' + (MH_AGT - sum(MH_REAL)) + ' min early</div>', { w: 360, cls: 'card blue hidden' }) +
      I('pd4-mpark', 410, 74, '<div class="hd">Parking lot · later, not now</div><div class="pd4-row pd4-left">' + MH_PARK.map(function (p, k) {
        return '<span id="pd4-mk' + k + '" class="chip amber pd4-pend">' + p + '</span>';
      }).join('') + '</div>', { w: 360, cls: 'card amber hidden' }) +
      I('pd4-mlog', 410, 180, '<div class="hd">Decisions · owner · when</div>' + MH_DEC.map(function (d, k) {
        return '<div id="pd4-md' + k + '" class="pd4-dec pd4-pend"><span>' + d[0] + '</span><b>' + d[1] + '</b><em>' + d[2] + '</em></div>';
      }).join(''), { w: 360, cls: 'card green hidden' }) +
      I('pd4-mnote', 30, 74, '<div class="hd">Notes · sent the same day, 16:10</div>' +
        '<div class="pd4-kv"><b>To</b><span>4 invited + ' + (MH_PPL.length - MH_IN) + ' informed</span></div>' +
        '<div class="pd4-kv"><b>Decision</b><span>' + MH_DEC[0][0] + '</span></div>' +
        '<div class="pd4-kv"><b>Actions</b><span>' + MH_DEC.slice(1).map(function (d) { return d[0] + ' (' + d[1] + ', ' + d[2] + ')'; }).join(' · ') + '</span></div>' +
        '<div class="pd4-kv"><b>Parked</b><span>' + MH_PARK.join(' · ') + '</span></div>', { w: 360, cls: 'card green hidden' }) +
      I('pd4-mbars', 410, 74, '<div class="hd">Leo’s week · before → after</div>' +
        barRow('Meeting time', MH_BEFORE, MH_AFTER, hm) +
        barRow('Person-hours', MH_PH_B, MH_PH_A, function (v) { return v.toFixed(1) + ' h'; }) +
        barRow('Meetings', MH_N_B, MH_N_A, function (v) { return String(v); }) +
        '<div class="pd4-cnt">Next audit: first week of next quarter</div>', { w: 360, cls: 'card blue hidden' }) +
      moral('pd4-mmoral', 'Meet less, prepare more, decide in the room, write it down'),
    steps: [
      { line: mhAt('# 1. Does this need'), say: 'Leo’s calendar: <b>' + MH_N_B + ' meetings</b> and ' + hm(MH_BEFORE) + ' every week, with no long gaps for focused work.', run: function (a) {
        mhPaint(a, 'plain', false, -1);
        a.text('pd4-mside', sideHtml('A normal week', [
          [MH_N_B + ' recurring meetings', ''],
          ['<b>' + hm(MH_BEFORE) + '</b> in meetings', 'pd4-no'],
          ['Free time comes in 30–60 min pieces', 'pd4-no']]));
        tone(a, 'pd4-mside', 'gray');
        paint(a, MH_ALL, 'pd4-mcal pd4-mside');
      }, wait: 4000 },
      { line: mhAt('Cost:'), say: 'Count the <b>cost</b>: the weekly status meeting is ' + MH[MH_STATUS][2] + ' people × 1 hour = ' + MH_SPH + ' person-hours, every week.', run: function (a) {
        mhPaint(a, 'plain', false, MH_STATUS);
        a.text('pd4-mside', sideHtml('Cost of “Weekly status”', [
          [MH[MH_STATUS][2] + ' people × 1 h = <b>' + MH_SPH + ' person-hours</b>', ''],
          ['× ' + MH_WEEKS + ' working weeks = <b>' + (MH_SPH * MH_WEEKS) + ' h a year</b>', 'pd4-no'],
          ['≈ ' + Math.round(MH_SPH * MH_WEEKS / 40) + ' full work weeks of one person', 'pd4-no'],
          ['All of Leo’s meetings: <b>' + MH_PH_B.toFixed(1) + ' person-hours</b> a week', '']]));
        tone(a, 'pd4-mside', 'red');
        paint(a, MH_ALL, 'pd4-mcal pd4-mside');
      }, wait: 4400 },
      { line: mhAt('Meet to decide', 'Status or FYI'), say: 'The test: meet to <b>decide, create or connect</b>. Status and FYI can be <b>written</b> and read in 3 minutes.', run: function (a) {
        mhPaint(a, 'test', false, -1);
        a.text('pd4-mside', sideHtml('Does it need a meeting?', [
          ['Decide, create, connect → <b>meet</b>', 'pd4-yes'],
          ['Status, FYI → <b>write it</b>', ''],
          ['Weekly status → a written update', ''],
          ['Cross-team FYI → read the notes', '']]));
        tone(a, 'pd4-mside', 'blue');
        paint(a, MH_ALL, 'pd4-mcal pd4-mside');
      }, wait: 4000 },
      { line: mhAt('- Keep · shorten', '- Default 25'), say: '<b>Audit</b> every recurring meeting: keep, shorten, make async or drop. Shorter defaults: 25 or 50 minutes.', run: function (a) {
        mhPaint(a, 'verdict', false, -1);
        a.text('pd4-mside', '<div class="hd">Audit</div>' + MH.map(function (m) {
          return '<div class="pd4-vrow ' + MH_V[m[3]][1] + '"><span>' + m[0] + '</span><b>' + MH_V[m[3]][0] + '</b></div>';
        }).join(''));
        tone(a, 'pd4-mside', 'gray');
        paint(a, MH_ALL, 'pd4-mcal pd4-mside pd4-mleg');
      }, wait: 4200 },
      { line: mhAt('- Keep · shorten'), say: 'Apply it: ' + hm(MH_BEFORE) + ' becomes <b>' + hm(MH_AFTER) + '</b>, and the team gets back ' + (MH_PH_B - MH_PH_A).toFixed(1) + ' person-hours a week.', run: function (a) {
        mhPaint(a, 'verdict', false, -1);
        a.text('pd4-mside', sideHtml('After the audit', [
          ['Meetings: ' + MH_N_B + ' → <b>' + MH_N_A + '</b>', 'pd4-yes'],
          ['Time: ' + hm(MH_BEFORE) + ' → <b>' + hm(MH_AFTER) + '</b>', 'pd4-yes'],
          ['Person-hours: ' + MH_PH_B.toFixed(1) + ' → <b>' + MH_PH_A.toFixed(1) + '</b>', 'pd4-yes'],
          ['Freed slots become focus time', '']]));
        tone(a, 'pd4-mside', 'green');
        paint(a, MH_ALL, 'pd4-mcal pd4-mside pd4-mleg');
        a.later(500, function () { mhPaint(a, 'verdict', true, -1); });
      }, wait: 4200 },
      { line: mhAt('Purpose:', '- Agenda with times'), say: 'For a meeting you keep: a one-line <b>purpose</b> that ends in a decision, and an <b>agenda with times</b>, sent ahead.', run: function (a) {
        paint(a, MH_ALL, 'pd4-mdes pd4-mwhy');
      }, wait: 4200 },
      { line: mhAt('- Invite only', '- Everyone else'), say: 'Invite only the people who <b>decide or contribute</b>. Everyone else gets the notes and their time back.', run: function (a) {
        mhPpl(a, false);
        paint(a, MH_ALL, 'pd4-mgin pd4-mgout ' + ids('pd4-mp', MH_PPL.length).join(' '));
        a.later(700, function () { mhPpl(a, true); a.show('pd4-msave'); });
      }, wait: 4000 },
      { line: mhAt('- Start on time', '- A timekeeper', '- Capture decisions'), say: 'Run it: start on time, keep time, <b>park</b> side topics, and write decisions, owners and dates as you go.', run: function (a) {
        mhRun(a, 0);
        paint(a, MH_ALL, 'pd4-mrun pd4-mpark pd4-mlog');
        range(MH_AG.length).forEach(function (k) { a.later(500 + k * 650, function () { mhRun(a, k + 1); }); });
      }, wait: 4400 },
      { line: mhAt('- Notes within', '- Re-audit'), say: 'Send notes the same day, and <b>re-audit</b> the calendar every quarter — meetings grow back.', run: function (a) {
        paint(a, MH_ALL, 'pd4-mnote pd4-mbars pd4-mmoral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Designing your personal system ======================= */
  var psCode = [
    '# A personal system = a few trusted parts',
    'Capture: one inbox you always carry',
    'Clarify: what is it? what is the next action?',
    'Tasks: one list of next actions',
    'Calendar: fixed-time items + focus blocks',
    'Reference: notes you can search later',
    '',
    '# Design rules',
    '- Every item has exactly one home',
    '- Fewer tools beat more features',
    '- Make the right action the easy one',
    '',
    '# Rhythms keep it running',
    'Daily: 10-min plan + 10-min shutdown',
    'Weekly: the weekly review',
    'Quarterly: goals and roles check',
    '',
    '# Test it like a product',
    '- Run it for one week; log the friction',
    '- Keep what works, fix one thing, repeat'
  ];
  var psAt = finder(psCode, 'personal-system');
  var PS_SC = [['Email flags', 9], ['Sticky notes', 7], ['To-do app A', 8], ['To-do app B', 4], ['Chat “saved”', 5], ['Notebook', 6], ['In my head', 2]];
  var PS_POS = [[50, 92], [250, 80], [458, 92], [540, 178], [480, 262], [70, 262], [30, 178]];
  var PS_N = sum(PS_SC.map(function (s) { return s[1]; }));
  var PS_HOME = [['Tasks', 'one to-do app', 22, 'blue'], ['Calendar', 'work calendar', 6, 'purple'], ['Reference', 'notes app', 8, 'amber'], ['Trash', 'gone, no guilt', 5, 'gray']];
  if (PS_N !== 41 || PS_POS.length !== PS_SC.length || sum(PS_HOME.map(function (h) { return h[2]; })) !== PS_N) throw new Error('personal-system: item data');
  var PS_DROP = ['To-do app B', 'Chat “saved”', 'Sticky notes', 'Email flags'];
  if (PS_SC.length - PS_DROP.length - 1 !== 2) throw new Error('personal-system: tool data');   /* 7 places → 1 inbox + 4 homes; notebook & head feed the inbox */
  /* a day, 8:00–18:00: [start, minutes, label, tone] */
  var PS_DAY = [[8.5, 10, 'plan', 'amber'], [9, 120, 'focus · top 1', 'blue'], [11, 60, 'meetings', 'gray'], [12, 60, 'lunch', 'gray'],
    [13, 120, 'focus · top 2', 'blue'], [15, 90, 'email + small tasks', 'gray'], [16.5, 50, 'meetings', 'gray'], [17.33, 10, 'shut down', 'green']];
  var PS_DX = 40, PS_DW = 700, PS_H0 = 8, PS_H1 = 18;
  var psX = function (h) { return Math.round(PS_DX + (h - PS_H0) / (PS_H1 - PS_H0) * PS_DW); };
  PS_DAY.forEach(function (b, k) { if (k && b[0] < PS_DAY[k - 1][0] + PS_DAY[k - 1][1] / 60 - 0.01) throw new Error('personal-system: day overlaps'); });
  var PS_R = [['Daily', '2 × 10 min', 'Plan the day · shut it down', 20 * 5, 'amber'], ['Weekly', '45 min', 'The weekly review', 45, 'blue'], ['Quarterly', '2 h', 'Goals and roles · what to stop', 0, 'purple']];
  var PS_WEEK = sum(PS_R.map(function (r) { return r[3]; }));
  if (PS_WEEK !== 145) throw new Error('personal-system: rhythm minutes');
  var PS_EASY = [['Capture', 'a thought “I should…”', 'inbox widget on the phone home screen · 2 taps', 'head feels lighter'],
    ['Morning plan', 'first coffee', 'task list opens at login', 'top 3 written down'],
    ['Shutdown', '17:20 alarm', 'a 4-line checklist', 'say “done for today”'],
    ['Focus block', 'calendar block starts', 'chat closed, phone in a drawer', 'tick it off']];
  var PS_LOG = [['Inbox to zero', [1, 1, 1, 1, 1]], ['Morning plan', [1, 1, 0, 1, 0]], ['Shutdown', [1, 0, 1, 1, 1]]];
  var psRate = PS_LOG.map(function (r) { return Math.round(100 * sum(r[1]) / r[1].length); });
  var PS_ALLD = sum(PS_LOG.map(function (r) { return sum(r[1]); }));
  if (psRate.join() !== '100,60,80' || PS_ALLD !== 12) throw new Error('personal-system: test-week data');
  var PS_FRIC = [['Wed', 'Early meeting → skipped the morning plan'], ['Thu', 'A task stayed in chat → two homes again'], ['Fri', 'Plan skipped: Friday felt “too short”']];
  var PS_LOOP = [['Keep', 'inbox widget · shutdown alarm', 'green'], ['Fix one thing', 'plan tomorrow during the shutdown', 'amber'], ['Repeat', 'check it in next week’s review', 'blue']];

  var PS_ALL = ['pd4-psam', 'pd4-pq', 'pd4-pin', 'pd4-pcl', 'pd4-prule', 'pd4-pday', 'pd4-pplan', 'pd4-pshut', 'pd4-prt', 'pd4-peasy',
    'pd4-ptest', 'pd4-plog', 'pd4-pmoral'].concat(ids('pd4-ps', PS_SC.length), ids('pd4-ph', 4), ids('pd4-pr', 3), ids('pd4-pl', 3));
  var PS_FLOW = 'pd4-pin pd4-pcl ' + ids('pd4-ph', 4).join(' ');
  var psScatter = function (a) { PS_SC.forEach(function (s, k) { a.move('pd4-ps' + k, PS_POS[k][0], PS_POS[k][1]); }); };
  var psHomes = function (a, filled) {
    PS_HOME.forEach(function (h, k) { a.text('pd4-phc' + k, filled ? String(h[2]) : '0'); });
    a.text('pd4-pinc', filled ? '0' : String(PS_N));
  };
  var psWires = function (a, on) { range(5).forEach(function (k) { if (on) a.draw('pd4-pw' + k); else a.rm('pd4-pw' + k, 'drawn'); }); a.rm('pd4-pa0 pd4-pa1 pd4-pa2', 'drawn'); };
  var psOne = function (a, on) { if (on) a.add(ids('pd4-ph', 4).join(' ') + ' pd4-pin', 'pd4-one'); else a.rm(ids('pd4-ph', 4).join(' ') + ' pd4-pin', 'pd4-one'); };

  S.push({
    level: 'pro', id: 'personal-system', title: 'Designing Your Personal System', pillar: 'Systems', file: 'my-system.md',
    tag: 'One inbox, one home for every item, and simple <b>daily, weekly and quarterly rhythms</b> — then test it like a product.',
    code: psCode.join('\n'),
    html: svg(wire('pd4-pw0', 'M 190 205 L 246 205', {}) +
      PS_HOME.map(function (h, k) { return wire('pd4-pw' + (k + 1), 'M 380 205 C 415 205, 415 ' + (102 + k * 78) + ', 446 ' + (102 + k * 78), {}); }).join('') +
      wire('pd4-pa0', 'M 262 170 L 288 170', {}) + wire('pd4-pa1', 'M 512 170 L 538 170', {}) +
      wire('pd4-pa2', 'M 650 232 C 650 300, 150 300, 150 236', { cls: 'dashed' })) +
      fig('pd4-psam', 368, 168, 'Sam', 'team lead', 'purple') +
      PS_SC.map(function (s, k) { return I('pd4-ps' + k, PS_POS[k][0], PS_POS[k][1], s[0] + ' <b>' + s[1] + '</b>', { w: 150, cls: 'pd4-sticky hidden' }); }).join('') +
      I('pd4-pq', 210, 344, '<b>' + PS_N + ' open items</b> in <b>' + PS_SC.length + ' places</b> · “Where did I put that?”', { w: 380, cls: 'pd4-tag red hidden' }) +
      I('pd4-pin', 40, 160, '<span>Inbox</span><b id="pd4-pinc">' + PS_N + '</b><small>capture · phone + paper</small>', { w: 150, h: 92, cls: 'pd4-box blue hidden' }) +
      I('pd4-pcl', 250, 160, '<span>Clarify</span><small>What is it?<br>Next action?</small>', { w: 130, h: 92, cls: 'pd4-box amber pd4-dia hidden' }) +
      PS_HOME.map(function (h, k) {
        return I('pd4-ph' + k, 450, 72 + k * 78, '<span>' + h[0] + '</span><b id="pd4-phc' + k + '">' + h[2] + '</b><small>' + h[1] + '</small>', { w: 200, h: 62, cls: 'pd4-box pd4-home ' + h[3] + ' hidden' });
      }).join('') +
      I('pd4-prule', 40, 280, '<div class="hd">Each item has exactly one home</div>' +
        li(PS_SC.length + ' places → 1 inbox + ' + PS_HOME.length + ' homes', 'pd4-yes') +
        li(PS_DROP.map(function (t) { return '<s>' + t + '</s>'; }).join(' · '), 'pd4-no'), { w: 330, cls: 'card green hidden' }) +
      I('pd4-pday', 30, 76, '<div class="hd">Sam’s day</div><div class="pd4-day">' +
        range(PS_H1 - PS_H0 + 1).map(function (k) { return '<span class="pd4-dt" style="left:' + (psX(PS_H0 + k) - PS_DX) + 'px">' + (PS_H0 + k) + '</span>'; }).join('') +
        PS_DAY.map(function (b) {
          return '<i class="' + b[3] + (b[1] < 30 ? ' pd4-thin' : '') + '" style="left:' + (psX(b[0]) - PS_DX) + 'px;width:' + Math.max(psX(b[0] + b[1] / 60) - psX(b[0]) - 2, 6) + 'px">' + (b[1] >= 50 ? b[2] : '') + '</i>';
        }).join('') + '</div><div class="pd4-dmark"><span class="amber" style="left:' + (psX(PS_DAY[0][0]) - PS_DX - 30) + 'px">↑ 10-min plan</span>' +
        '<span class="green" style="left:' + (psX(PS_DAY[7][0]) - PS_DX - 90) + 'px">10-min shutdown ↑</span></div>', { w: 740, cls: 'card gray hidden' }) +
      I('pd4-pplan', 30, 230, '<div class="hd">Morning plan · 8:30</div>' + li('Check today’s calendar') + li('Pick the top 3 from the task list') + li('Put them into the focus blocks'), { w: 360, cls: 'card amber hidden' }) +
      I('pd4-pshut', 410, 230, '<div class="hd">Shutdown · 17:20</div>' + li('Capture loose ends into the inbox') + li('Glance at tomorrow’s calendar') + li('Say “done for today” — and stop'), { w: 360, cls: 'card green hidden' }) +
      PS_R.map(function (r, k) {
        return I('pd4-pr' + k, 30 + k * 250, 80, '<span class="pd4-rk">' + r[0] + '</span><b>' + r[1] + '</b><small>' + r[2] + '</small>', { w: 230, h: 150, cls: 'pd4-box pd4-rh ' + r[4] + ' hidden' });
      }).join('') +
      I('pd4-prt', 130, 260, '≈ <b>' + hm(PS_WEEK) + '</b> a week (+ 2 h a quarter) keeps the whole system trusted', { w: 540, cls: 'pd4-tag green hidden' }) +
      I('pd4-peasy', 30, 76, '<div class="pd4-et"><b>Habit</b><b>Cue</b><b>Make it easy</b><b>Reward</b></div>' + PS_EASY.map(function (r) {
        return '<div class="pd4-et"><b>' + r[0] + '</b><span>' + r[1] + '</span><span>' + r[2] + '</span><span>' + r[3] + '</span></div>';
      }).join(''), { w: 740, cls: 'card blue hidden' }) +
      I('pd4-ptest', 30, 76, '<div class="hd">Test week · did it happen?</div><div class="pd4-tt"><span></span>' +
        DAYS.map(function (d) { return '<em>' + d + '</em>'; }).join('') + '<em>rate</em></div>' +
        PS_LOG.map(function (r, k) {
          return '<div class="pd4-tt"><span>' + r[0] + '</span>' + r[1].map(function (v) { return '<i class="' + (v ? 'pd4-ok' : 'pd4-x') + '">' + (v ? '✓' : '✗') + '</i>'; }).join('') +
            '<b class="' + (psRate[k] >= 80 ? 'pd4-ok' : 'pd4-x') + '">' + psRate[k] + '%</b></div>';
        }).join('') + '<div class="pd4-cnt">' + PS_ALLD + ' of ' + (PS_LOG.length * 5) + ' habits done · weakest: morning plan</div>', { w: 460, cls: 'card gray hidden' }) +
      I('pd4-plog', 510, 76, '<div class="hd">Friction log</div>' + PS_FRIC.map(function (f) { return li('<b>' + f[0] + '</b> ' + f[1]); }).join(''), { w: 260, cls: 'card amber hidden' }) +
      PS_LOOP.map(function (l, k) {
        return I('pd4-pl' + k, 40 + k * 250, 110, '<span class="pd4-rk">' + (k + 1) + ' · ' + l[0] + '</span><small>' + l[1] + '</small>', { w: 220, h: 120, cls: 'pd4-box pd4-rh pd4-loop ' + l[2] + ' hidden' });
      }).join('') +
      moral('pd4-pmoral', 'Simple enough to keep, trusted enough to empty your head'),
    steps: [
      { line: psAt('# A personal system'), say: 'Sam has <b>' + PS_N + ' open items</b> spread across ' + PS_SC.length + ' places — so nothing can be fully trusted.', run: function (a) {
        psWires(a, false); psOne(a, false); psScatter(a); psHomes(a, false); mood(a, 'pd4-psam', 'sad'); a.move('pd4-psam', 368, 168);
        paint(a, PS_ALL, 'pd4-psam pd4-pq ' + ids('pd4-ps', PS_SC.length).join(' '));
      }, wait: 3800 },
      { line: psAt('Capture:'), say: '<b>Capture</b>: one inbox you always carry. Everything goes in first, without sorting.', run: function (a) {
        psWires(a, false); psOne(a, false); psScatter(a); psHomes(a, false);
        paint(a, PS_ALL, 'pd4-pin ' + ids('pd4-ps', PS_SC.length).join(' '));
        a.later(300, function () { PS_SC.forEach(function (s, k) { a.move('pd4-ps' + k, 40, 186); }); });
        a.later(1100, function () { a.hide(ids('pd4-ps', PS_SC.length)); a.flash('pd4-pin'); });
      }, wait: 3600 },
      { line: psAt('Clarify:', 'Tasks:', 'Calendar:', 'Reference:'), say: '<b>Clarify</b> each item once, then route it: a task, a calendar entry, reference — or trash.', run: function (a) {
        psOne(a, false); psHomes(a, false);
        paint(a, PS_ALL, PS_FLOW);
        psWires(a, true);
        PS_HOME.forEach(function (h, k) { a.later(400 + k * 250, function () { a.send('pd4-pcl', 'pd4-ph' + k, String(h[2])); }); });
        a.later(1500, function () { psHomes(a, true); });
      }, wait: 4200 },
      { line: psAt('- Every item has', '- Fewer tools'), say: '<b>One home per item</b>: ' + PS_SC.length + ' places shrink to one inbox and ' + PS_HOME.length + ' homes. Fewer tools, less searching.', run: function (a) {
        psWires(a, true); psHomes(a, true); psOne(a, true);
        paint(a, PS_ALL, PS_FLOW + ' pd4-prule');
      }, wait: 4000 },
      { line: psAt('Daily:'), say: 'A <b>daily rhythm</b>: 10 minutes to plan the morning, 10 minutes to shut the day down.', run: function (a) {
        psWires(a, false);
        paint(a, PS_ALL, 'pd4-pday pd4-pplan pd4-pshut');
      }, wait: 4200 },
      { line: psAt('Daily:', 'Weekly:', 'Quarterly:'), say: 'Three <b>rhythms</b> keep the system alive: daily, weekly, quarterly. About ' + hm(PS_WEEK) + ' a week.', run: function (a) {
        psWires(a, false);
        paint(a, PS_ALL, ids('pd4-pr', 3).join(' ') + ' pd4-prt');
      }, wait: 4000 },
      { line: psAt('- Make the right action'), say: 'Use the <b>habit loop</b>: a clear cue, low friction for the right action, and a small reward.', run: function (a) {
        psWires(a, false);
        paint(a, PS_ALL, 'pd4-peasy');
      }, wait: 4400 },
      { line: psAt('- Run it for one week'), say: '<b>Test it</b> for one week. Track what happened and log the friction — no blame, just data.', run: function (a) {
        psWires(a, false);
        paint(a, PS_ALL, 'pd4-ptest pd4-plog');
      }, wait: 4400 },
      { line: psAt('- Keep what works'), say: 'Then <b>iterate</b>: keep what works, fix one thing, and check it again next week.', run: function (a) {
        psWires(a, false);
        mood(a, 'pd4-psam', 'hap'); a.move('pd4-psam', 368, 296);
        paint(a, PS_ALL, ids('pd4-pl', 3).join(' ') + ' pd4-psam pd4-pmoral');
        a.draw('pd4-pa0 pd4-pa1 pd4-pa2');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'weekly-review': {
      facts: [
        ['Origin', 'the weekly review is a core habit of David Allen’s Getting Things Done (GTD) method'],
        ['Three phases', 'get clear (empty inboxes), get current (calendar, projects, waiting-for), get creative (someday/maybe, new ideas)'],
        ['Open loops', 'unfinished commitments you have not written down tend to keep pulling at your attention'],
        ['Next action', 'the very next visible, physical step on a project — “email Lee for quotes”, not “office move”'],
        ['Time', 'many people need 30–90 minutes; a fixed slot (often Friday afternoon or Monday morning) makes it stick']
      ],
      pitfalls: [
        'Doing the work during the review instead of deciding what the work is.',
        'Skipping it in busy weeks — exactly when it helps most.',
        'Projects with no next action: they quietly stall.',
        'Choosing ten “top priorities”: three is already a lot.',
        'Planning outcomes without blocking calendar time for them.'
      ],
      uses: [
        'A team lead running a short team version on Monday: wins, blockers, top 3 for the team.',
        'Freelancers checking every client project and invoice once a week.',
        'Students reviewing deadlines for the next two weeks and planning study blocks.'
      ],
      interview: [
        { q: 'How do you keep track of many projects at once?', a: 'One trusted list and a weekly review: I empty my inboxes, check last and next week’s calendar, make sure every project has a next action, then choose and block time for the week’s top 3.' },
        { q: 'You came back from a week off with 300 emails. What do you do?', a: 'Treat it as a mini weekly review: sort by sender/thread, delete or archive most, do 2-minute items, delegate, defer the rest into the task list, then re-plan the week.' }
      ]
    },

    'meeting-hygiene': {
      facts: [
        ['Person-hours', 'meeting cost = number of people × hours; a 1-hour meeting with 8 people costs 8 hours of work'],
        ['Good reasons to meet', 'to decide, to create together, or to build relationships — not to read out status'],
        ['Speedy meetings', 'many calendar tools can default to 25 / 50 minutes so people get a short break between meetings'],
        ['Parking lot', 'a visible list for off-topic points, so they are kept without derailing the meeting'],
        ['Parkinson’s law', 'work tends to expand to fill the time available — including meeting time']
      ],
      pitfalls: [
        'Inviting people “just in case” — send them the notes instead.',
        'No agenda, so the meeting becomes a discussion with no decision.',
        'Decisions made but not written down, so they are re-discussed next week.',
        'Cancelling a status meeting without replacing it with a written update.',
        'Recurring meetings that nobody owns or reviews.'
      ],
      uses: [
        'Replacing a weekly status call with a short written update in a shared doc.',
        'A quarterly “calendar clean-up” where each team lead re-checks every recurring meeting.',
        'Starting each decision meeting with the one-line purpose and ending with owners and dates.'
      ],
      interview: [
        { q: 'Your team says they have no time for deep work. What do you try first?', a: 'An audit of recurring meetings: count their person-hours, then keep, shorten, make async or drop each one, and protect the freed blocks as focus time. Review again in a quarter.' },
        { q: 'How do you run an effective decision meeting?', a: 'A one-line purpose and pre-read sent ahead, only the decision-makers and contributors invited, a timed agenda, a parking lot, and decisions with owners and dates captured live and sent the same day.' }
      ]
    },

    'personal-system': {
      facts: [
        ['Capture', 'getting things out of your head into a trusted inbox; the inbox should be quick to reach (a phone widget, a notebook)'],
        ['Clarify', 'deciding what each item means and the next action — once, not every time you look at it'],
        ['Homes', 'tasks list, calendar (only fixed-time items), reference notes, and trash'],
        ['Shutdown ritual', 'a short end-of-day routine (popularised by Cal Newport) that closes open loops so you can rest'],
        ['Habit design', 'cue, routine, reward — and making good actions easy and bad ones harder (as in James Clear’s Atomic Habits)']
      ],
      pitfalls: [
        'Switching apps every month instead of using one simple setup well.',
        'Putting “should do” tasks on the calendar — it fills up with things that then move every day.',
        'Building a perfect system on day one; most people do better starting small.',
        'Keeping tasks in chat, email and sticky notes as well — two homes means no home.',
        'Judging yourself for misses instead of treating them as data.'
      ],
      uses: [
        'Starting a new job: setting up one inbox, one task list and the rhythms in week one.',
        'A parent combining work and family tasks with one list and shared calendar.',
        'A team agreeing where tasks live (one tracker) and where decisions live (one doc).'
      ],
      interview: [
        { q: 'Describe how you organise your own work.', a: 'One inbox to capture, a quick clarify step, one task list, a calendar only for fixed-time things and focus blocks, and reference notes. I keep it alive with a daily plan and shutdown, a weekly review and a quarterly goals check.' },
        { q: 'Your system keeps breaking down. How do you fix it?', a: 'Treat it like a product: run it for a week, log where it breaks, keep what works and change one thing at a time — often by making the right action easier.' }
      ]
    }
  });
})();
