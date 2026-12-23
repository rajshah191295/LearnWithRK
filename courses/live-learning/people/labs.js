/* People track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js.
 * Decision games and simulators built on the models taught in each scene. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;

  /* ---- small local drawing kit (theme-aware: colours via CSS variables) ---- */
  function kit(L) {
    var k = {};
    k.el = function (tag, a, p, st) { var e = L.svg(tag, a || {}, p == null ? undefined : p); if (st) e.setAttribute('style', st); return e; };
    k.g = function (p) { return L.svg('g', {}, p); };
    k.t = function (x, y, s, o) {
      o = o || {};
      var e = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'start', 'font-size': o.s || 15, 'font-weight': o.w || 400 }, o.p);
      e.textContent = s;
      if (o.f) e.style.fill = o.f; else if (o.dim) e.style.fill = 'var(--muted)';
      return e;
    };
    k.wrap = function (e, s, max, lh) {
      while (e.firstChild) e.removeChild(e.firstChild);
      var words = String(s).split(' '), line = '', lines = [];
      words.forEach(function (w) { if ((line + ' ' + w).trim().length > max && line) { lines.push(line); line = w; } else line = (line + ' ' + w).trim(); });
      if (line) lines.push(line);
      lines.forEach(function (ln, i) { var ts = L.svg('tspan', { x: e.getAttribute('x'), dy: i ? (lh || 20) : 0 }, e); ts.textContent = ln; });
      return lines.length;
    };
    k.box = function (x, y, w, h, o, p) {
      o = o || {};
      return k.el('rect', { x: x, y: y, width: w, height: h, rx: o.rx === undefined ? 10 : o.rx }, p,
        'fill:' + (o.fill || 'var(--surface)') + ';stroke:' + (o.stroke || 'var(--line)') + ';stroke-width:' + (o.sw || 1.5) + (o.op !== undefined ? ';fill-opacity:' + o.op : ''));
    };
    k.line = function (x1, y1, x2, y2, col, w, p, dash) {
      return k.el('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'stroke-width': w || 2, 'stroke-dasharray': dash || '' }, p, 'stroke:' + (col || 'var(--line-strong)'));
    };
    k.clear = function (g) { while (g.firstChild) g.removeChild(g.firstChild); };
    k.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    k.pct = function (v) { return Math.round(v * 100) + '%'; };
    /* simple line chart frame: returns {sx, sy, g} */
    k.chart = function (x, y, w, h, xmax, ymax, xl, yl) {
      var g = k.g();
      k.line(x, y + h, x + w, y + h, 'var(--muted)', 1.5, g);
      k.line(x, y, x, y + h, 'var(--muted)', 1.5, g);
      if (xl) k.t(x + w, y + h + 22, xl, { a: 'end', dim: 1, s: 14, p: g });
      if (yl) k.t(x + 6, y - 8, yl, { dim: 1, s: 14, p: g });
      return { g: g, sx: function (v) { return x + v / xmax * w; }, sy: function (v) { return y + h - v / ymax * h; } };
    };
    return k;
  }
  var C = { red: '#D3261F', blue: '#3B7DD8', amber: '#E8962E', purple: '#9B5FC0', teal: '#0FA38F', green: '#2E9E4F' };
  /* a quiz helper: shuffles items with a seeded rng, tracks score */
  function shuffle(L, arr, seed) {
    var r = L.rand(seed || 1), a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ======================= Situational leadership ======================= */
  LABS['situational-leadership'] = {
    title: 'Pick the right style for each person',
    goal: 'Read the person and the task, then choose a style. Remember: it is per task — a new task starts again at the beginning.',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var CASES = [
        ['Priya', 'New graduate, eager and excited. First client report ever.', 1],
        ['Arun', 'Three months on the report. Still making mistakes and feeling discouraged.', 2],
        ['Mei', 'Has written this report well many times, but doubts herself after a tough review.', 3],
        ['Leo', 'Expert, confident — runs production deployments every week.', 4],
        ['Leo again', 'The same expert is asked to give his first ever conference talk. Keen, no experience.', 1],
        ['Tom', 'Two months into data modelling. The work got harder and his motivation is dipping.', 2],
        ['Sara', 'Skilled analyst, unsure of herself with a new stakeholder she has never met.', 3],
        ['Ana', 'Has owned the monthly forecast for two years. Capable and confident.', 4]
      ];
      var NAMES = { 1: 'S1 Directing', 2: 'S2 Coaching', 3: 'S3 Supporting', 4: 'S4 Delegating' };
      var POS = { 1: [0, 0], 2: [1, 0], 3: [1, 1], 4: [0, 1] }; /* col: support low/high, row: directive high/low */
      var order = shuffle(L, CASES, 3), i = 0, pick = null, score = 0, answered = 0;
      var nameT = k.t(30, 60, '', { w: 800, s: 22 });
      var descT = k.t(30, 96, '', { s: 16 });
      var fbT = k.t(30, 230, '', { s: 16, w: 700 });
      k.box(20, 26, 360, 290, { rx: 16, fill: 'transparent' });
      var GX = 440, GY = 40, CW = 160, CHh = 120, cells = {};
      k.t(GX + CW, 330, 'supportive behaviour →', { a: 'middle', dim: 1, s: 14 });
      var yl = k.t(GX - 14, GY + CHh, 'directive →', { a: 'middle', dim: 1, s: 14 });
      yl.setAttribute('transform', 'rotate(-90 ' + (GX - 14) + ' ' + (GY + CHh) + ')');
      [1, 2, 3, 4].forEach(function (s) {
        var x = GX + POS[s][0] * CW, y = GY + POS[s][1] * CHh;
        cells[s] = k.box(x + 4, y + 4, CW - 8, CHh - 8, { rx: 12 });
        k.t(x + CW / 2, y + CHh / 2 - 2, NAMES[s].split(' ')[0], { a: 'middle', w: 800, s: 20 });
        k.t(x + CW / 2, y + CHh / 2 + 22, NAMES[s].split(' ')[1], { a: 'middle', s: 15 });
      });
      var btns = [1, 2, 3, 4].map(function (s) { return L.button(NAMES[s], function () { if (pick !== null) return; pick = s; answered++; if (s === order[i][2]) score++; L.update(); }); });
      L.button('Next person →', function () { i = (i + 1) % order.length; if (i === 0) { score = 0; answered = 0; } pick = null; L.update(); }, { primary: true });
      var oS = L.out('Score'), oP = L.out('Person');
      L.on(function () {
        var c = order[i];
        nameT.textContent = c[0];
        k.wrap(descT, c[1], 36, 22);
        [1, 2, 3, 4].forEach(function (s) {
          var col = pick === null ? 'var(--surface)' : s === c[2] ? C.green : s === pick ? C.red : 'var(--surface)';
          cells[s].style.fill = col; cells[s].style.fillOpacity = pick === null || (s !== c[2] && s !== pick) ? 1 : 0.35;
        });
        btns.forEach(function (b) { b.disabled = pick !== null; });
        var fb = '';
        if (pick !== null) {
          if (pick === c[2]) fb = '✓ ' + NAMES[c[2]] + ' fits.';
          else if (pick > c[2] + 1 || (pick === 4 && c[2] <= 2)) fb = '✗ Too hands-off: delegating to a novice = abandoning.';
          else if (pick < c[2] - 1 || (pick === 1 && c[2] >= 3)) fb = '✗ Too controlling: directing an expert = micromanaging.';
          else fb = '✗ Close — best fit is ' + NAMES[c[2]] + '.';
        }
        k.wrap(fbT, fb, 36, 22); fbT.style.fill = pick === c[2] ? C.green : C.red;
        oS.set(score + ' / ' + answered, answered && score === answered ? 'good' : '');
        oP.set((i + 1) + ' / ' + order.length);
        var why = { 1: 'new and eager → high direction, low support', 2: 'learning but discouraged → direct and support', 3: 'able but unsure → listen and encourage', 4: 'able and confident → hand it over' };
        L.say(pick === null ? 'Directive = tell what, how and when. Supportive = listen, encourage, involve. Which mix does <b>' + c[0] + '</b> need?' : '<b>' + c[0] + '</b>: ' + why[c[2]] + '.');
      });
    }
  };

  /* ======================= SBI feedback builder ======================= */
  LABS['feedback-sbi'] = {
    title: 'Build feedback that lands: Situation · Behavior · Impact',
    goal: 'Choose a specific or a vague version of each part and watch how actionable — and how defensive — it gets.',
    h: 320,
    build: function (L) {
      var k = kit(L);
      var T = {
        crit: { S: ['In Tuesday’s client call,', 'Lately,'], B: ['you interrupted the client 3 times.', 'you’ve been unprofessional.'], I: ['They stopped sharing details.', 'It’s just not okay.'] },
        praise: { S: ['In today’s demo,', 'Recently,'], B: ['you paused to invite questions;', 'you did great;'], I: ['the client signed off on the spot.', 'nice job.'] }
      };
      var mode = L.select({ label: 'Feedback type', options: [['crit', 'Criticism'], ['praise', 'Praise']], value: 'crit' });
      var opt = [['0', 'Specific'], ['1', 'Vague']];
      var sS = L.select({ label: 'Situation — when and where', options: opt, value: '1' });
      var sB = L.select({ label: 'Behavior — what you saw or heard', options: opt, value: '1' });
      var sI = L.select({ label: 'Impact — the effect it had', options: opt, value: '1' });
      var ask = L.check({ label: 'Then ask: “How did it look to you?”', value: false });
      var oA = L.out('Actionable'), oD = L.out('Defensiveness');
      k.box(20, 20, 760, 150, { rx: 18 });
      var lines = ['S', 'B', 'I'].map(function (p, i) {
        k.t(44, 62 + i * 38, p, { w: 800, s: 18, f: [C.teal, C.blue, C.purple][i] });
        return k.t(76, 62 + i * 38, '', { s: 18 });
      });
      var askT = k.t(44, 200, '', { s: 17, w: 700, f: C.teal });
      var meters = k.g();
      L.on(function () {
        var m = T[mode.value], pick = { S: +sS.value, B: +sB.value, I: +sI.value };
        ['S', 'B', 'I'].forEach(function (p, i) { lines[i].textContent = '“' + m[p][pick[p]] + '”'; lines[i].style.fill = pick[p] ? C.red : 'var(--text)'; });
        askT.textContent = ask.value ? 'You: “How did it look to you?” → it becomes a two-way talk' : '';
        var spec = 3 - pick.S - pick.B - pick.I;
        var def = mode.value === 'praise' ? 0 : Math.max(0, Math.min(1, 0.1 + pick.B * 0.45 + pick.I * 0.2 + pick.S * 0.1 - (ask.value ? 0.15 : 0)));
        k.clear(meters);
        [['Actionable', spec / 3, C.green], [mode.value === 'praise' ? 'Repeatable (they know what to do again)' : 'Defensiveness', mode.value === 'praise' ? spec / 3 : def, mode.value === 'praise' ? C.blue : C.red]].forEach(function (r, i) {
          var y = 236 + i * 40;
          k.t(44, y + 17, r[0], { s: 15, p: meters, w: 700 });
          k.box(360, y, 360, 22, { rx: 11, fill: 'var(--surface-2)' }, meters);
          k.box(360, y, Math.max(22, 360 * r[1]), 22, { rx: 11, fill: r[2], stroke: 'transparent' }, meters);
        });
        oA.set(spec + ' / 3', spec === 3 ? 'good' : spec ? 'warn' : 'bad');
        oD.set(mode.value === 'praise' ? '—' : k.pct(def), def > 0.5 ? 'bad' : def < 0.25 ? 'good' : 'warn');
        L.say(mode.value === 'crit' && pick.B ? 'A <b>label</b> (“unprofessional”) is a judgement: no facts, nothing to fix — people get defensive. Describe the behaviour you saw.'
          : spec === 3 && mode.value === 'crit' && !ask.value ? 'Clear SBI. Now make it two-way: ask how it looked to them, then agree next steps.'
          : spec === 3 && mode.value === 'praise' ? 'Specific praise tells them exactly what to <b>repeat</b> — “nice job” doesn’t.'
          : spec === 3 ? 'Specific, factual, two-way: feedback they can act on. Give it soon — criticism in private.'
          : 'Make each part specific: when and where, what you saw or heard, and the effect it had.');
      });
    }
  };

  /* ======================= One-on-ones planner ======================= */
  LABS['one-on-ones'] = {
    title: 'Plan a 30-minute one-on-one',
    goal: 'Spend the minutes, set who talks, and see whether it is their meeting — or a status meeting in disguise.',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var TOP = [['Status update', 10, C.red], ['Wins', 3, C.green], ['Blockers', 5, C.amber], ['Growth & career', 0, C.purple], ['Wellbeing', 2, C.teal], ['Feedback both ways', 0, C.blue]];
      var sl = TOP.map(function (t) { return L.slider({ label: t[0], min: 0, max: 20, step: 1, value: t[1], fmt: function (v) { return v + ' min'; } }); });
      var talk = L.slider({ label: 'Manager talks', min: 10, max: 90, step: 5, value: 70, fmt: function (v) { return v + '%'; } });
      var agenda = L.check({ label: 'Report adds topics first', value: false });
      var notes = L.check({ label: 'Shared notes: owner + date', value: false });
      var oT = L.out('Minutes used'), oH = L.out('Health');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var X = 30, W = 740, per = W / 30, x = X, used = 0;
        k.t(X, 30, '30-minute slot', { dim: 1, s: 14, p: g });
        k.box(X, 40, W, 44, { rx: 10, fill: 'var(--surface-2)' }, g);
        sl.forEach(function (s, i) {
          var m = s.value; if (!m) return;
          var w = m * per;
          k.box(x, 40, w, 44, { rx: 6, fill: TOP[i][2], stroke: 'var(--surface)', sw: 2 }, g);
          if (w > 50) k.t(x + w / 2, 67, m + 'm', { a: 'middle', s: 14, w: 700, f: '#fff', p: g });
          x += w; used += m;
        });
        if (used > 30) { k.line(X + W, 32, X + W, 92, C.red, 3, g); k.t(X + W, 108, 'over time!', { a: 'end', s: 14, w: 700, f: C.red, p: g }); }
        var topics = sl.slice(1).filter(function (s) { return s.value > 0; }).length;
        var checks = [
          ['Fits in 30 minutes', used <= 30 && used >= 20],
          ['Status ≤ 5 min (it belongs in the tracker)', sl[0].value <= 5],
          ['Their meeting, their agenda', agenda.value],
          ['Balanced mix: ≥ 4 of wins, blockers, growth, wellbeing, feedback', topics >= 4],
          ['They do most of the talking', talk.value < 50],
          ['Actions closed: owner + date, reviewed next time', notes.value]
        ];
        var ok = 0;
        checks.forEach(function (c, i) {
          if (c[1]) ok++;
          var y = 140 + i * 30;
          k.t(X, y, c[1] ? '✓' : '✗', { s: 18, w: 800, f: c[1] ? C.green : C.red, p: g });
          k.t(X + 26, y, c[0], { s: 15, p: g });
        });
        oT.set(used + ' / 30', used > 30 ? 'bad' : used < 20 ? 'warn' : 'good');
        oH.set(ok + ' / 6', ok === 6 ? 'good' : ok >= 4 ? 'warn' : 'bad');
        L.say(sl[0].value > 5 ? '“So… what’s the status?” — that is a <b>status meeting</b>. Move status to the tracker and spend the time on them.'
          : talk.value >= 50 ? 'You are talking ' + talk.value + '% of the time. Ask open questions, then pause — let them talk.'
          : ok === 6 ? 'A healthy one-on-one: their agenda, a balanced mix, mostly listening, and actions that get closed.'
          : 'Getting there — ' + (6 - ok) + ' check' + (6 - ok > 1 ? 's' : '') + ' still open.');
      });
    }
  };

  /* ======================= Delegation levels ======================= */
  LABS['delegation'] = {
    title: 'How much should you hand over?',
    goal: 'Set the person’s skill and the risk of the task, then pick a delegation level. Low skill or high risk → lower level.',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var LV = [['Do as told', '“Use vendor B; here’s the template.”'], ['Research and report', '“Compare three vendors for me.”'], ['Recommend', '“Which would you pick? I’ll decide.”'], ['Decide and inform', '“Your call; tell me what you chose.”'], ['Full ownership', '“Vendor choices are yours now.”']];
      var skill = L.slider({ label: 'Their skill at this task', min: 1, max: 5, step: 1, value: 4, fmt: function (v) { return ['', 'new', 'basic', 'solid', 'strong', 'expert'][v]; } });
      var risk = L.slider({ label: 'Risk if it goes wrong', min: 1, max: 5, step: 1, value: 2, fmt: function (v) { return ['', 'tiny', 'low', 'medium', 'high', 'severe'][v]; } });
      var pick = 0;
      [1, 2, 3, 4, 5].forEach(function (n) { L.button('Level ' + n, function () { pick = n; L.update(); }); });
      var oR = L.out('Suggested level'), oC = L.out('Check-ins');
      var steps = [], texts = [];
      LV.forEach(function (lv, i) {
        var y = 286 - i * 58, x = 30 + i * 40;
        steps.push(k.box(x, y, 400, 48, { rx: 12 }));
        k.t(x + 16, y + 21, (i + 1) + '. ' + lv[0], { w: 800, s: 16 });
        texts.push(k.t(x + 16, y + 40, lv[1], { s: 14, dim: 1 }));
      });
      var fbT = k.t(610, 120, '', { s: 16, w: 700 });
      var fb2 = k.t(610, 210, '', { s: 15 });
      L.on(function () {
        var rec = Math.max(1, Math.min(5, Math.round((skill.value + (6 - risk.value)) / 2)));
        steps.forEach(function (s, i) {
          var n = i + 1;
          s.style.stroke = n === rec ? C.teal : 'var(--line)'; s.style.strokeWidth = n === rec ? 3 : 1.5;
          s.style.strokeDasharray = n === rec ? '7 4' : '';
          s.style.fill = n === pick ? (Math.abs(pick - rec) <= 0 ? C.green : Math.abs(pick - rec) === 1 ? C.amber : C.red) : 'var(--surface)';
          s.style.fillOpacity = n === pick ? 0.28 : 1;
        });
        var cad = rec <= 2 ? 'daily' : rec <= 4 ? 'weekly' : 'monthly';
        oR.set('Level ' + rec); oC.set(cad);
        var msg = '', tone = 'var(--text)';
        if (!pick) msg = 'Pick a level →';
        else if (pick === rec) { msg = '✓ Good match.'; tone = C.green; }
        else if (pick > rec + 1) { msg = '✗ Dumping: autonomy without context.'; tone = C.red; }
        else if (pick < rec - 1) { msg = '✗ Micromanaging: control without need.'; tone = C.red; }
        else { msg = '≈ Close — level ' + rec + ' fits better.'; tone = C.amber; }
        k.wrap(fbT, msg, 20, 22); fbT.style.fill = tone;
        k.wrap(fb2, 'Dashed = suggested. Check in ' + cad + '; check-ins scale down as trust grows.', 22, 20);
        L.say('Skill <b>' + skill.value + '/5</b>, risk <b>' + risk.value + '/5</b> → level ' + rec + ' (“' + LV[rec - 1][0] + '”). ' + (risk.value >= 4 ? 'High risk pulls the level down even for strong people.' : skill.value <= 2 ? 'Low skill: give context and check in often.' : 'Raise the level as they prove themselves.'));
      });
    }
  };

  /* ======================= Herzberg two-factor ======================= */
  LABS['motivation-herzberg'] = {
    title: 'Two separate scales: hygiene vs motivators',
    goal: 'Fix the hygiene factors and watch complaints stop — then see whether anyone is actually motivated.',
    h: 320,
    build: function (L) {
      var k = kit(L);
      var HY = ['Pay & benefits', 'Policies', 'Conditions', 'Supervision & security'];
      var MO = ['Achievement', 'Recognition', 'Meaningful work', 'Growth', 'Responsibility'];
      var hy = HY.map(function (h, i) { return L.check({ label: 'Hygiene: ' + h, value: i !== 0 }); });
      var mo = MO.map(function (m, i) { return L.check({ label: 'Motivator: ' + m, value: i === 1 }); });
      var oD = L.out('Dissatisfaction'), oE = L.out('Engagement');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var h = hy.filter(function (t) { return t.value; }).length / 4, m = mo.filter(function (t) { return t.value; }).length / 5;
        var scale = function (y, title, left, right, val, col, items, tg) {
          k.t(30, y, title, { w: 800, s: 17, p: g });
          k.box(30, y + 14, 740, 28, { rx: 14, fill: 'var(--surface-2)' }, g);
          k.box(30, y + 14, Math.max(28, 740 * val), 28, { rx: 14, fill: col, stroke: 'transparent' }, g);
          k.t(30, y + 62, left, { s: 14, dim: 1, p: g }); k.t(770, y + 62, right, { a: 'end', s: 14, dim: 1, p: g });
          items.forEach(function (it, i) { k.t(30 + i * 150, y + 88, (tg[i].value ? '● ' : '○ ') + it, { s: 14, p: g, f: tg[i].value ? col : 'var(--muted)', w: 700 }); });
        };
        scale(30, 'Hygiene factors', 'Dissatisfied', 'No complaints — not drive', h, h === 1 ? C.teal : C.red, HY, hy);
        scale(180, 'Motivators', 'No engagement', 'Engaged, putting in effort', m, C.purple, MO, mo);
        oD.set(k.pct(1 - h), h < 1 ? 'bad' : 'good'); oE.set(k.pct(m), m >= 0.6 ? 'good' : m ? 'warn' : 'bad');
        L.say(h === 1 && m === 0 ? 'Hygiene all fixed, no motivators: <b>no complaints — but no drive</b>. Better pay alone does not create engagement.'
          : h < 1 && m >= 0.6 ? 'Motivated by the work, yet hygiene gaps still cause dissatisfaction. The two scales move <b>separately</b>.'
          : h === 1 && m >= 0.6 ? 'Both handled: hygiene stops dissatisfaction, motivators build engagement. (A useful lens; later research is mixed.)'
          : 'Myth: one scale from unhappy to motivated. Herzberg: two separate scales. Try fixing only hygiene.');
      });
    }
  };

  /* ======================= Conflict modes (Thomas–Kilmann) ======================= */
  LABS['handling-conflict'] = {
    title: 'Pick a conflict style for the situation',
    goal: 'Drag the dot (or use the two sliders) to set how assertive and how cooperative you will be. Each situation has a style that fits best.',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var X = 60, Y = 20, W = 400, H = 290;
      var STY = { Competing: [0.12, 0.88], Collaborating: [0.88, 0.88], Compromising: [0.5, 0.5], Avoiding: [0.12, 0.12], Accommodating: [0.88, 0.12] };
      var DESC = { Competing: 'I win, you lose', Collaborating: 'find a win–win', Compromising: 'split the difference', Avoiding: 'sidestep it for now', Accommodating: 'you win, I yield' };
      /* display names (translated in labs.ja.js); STY / DESC keys stay English ids */
      var NM = { Competing: 'Competing', Collaborating: 'Collaborating', Compromising: 'Compromising', Avoiding: 'Avoiding', Accommodating: 'Accommodating' };
      var SIT = [['emerg', 'Emergency, safety call', 'Competing'], ['them', 'Matters far more to them', 'Accommodating'], ['trivial', 'Trivial, or cool off first', 'Avoiding'], ['time', 'Time pressure, equal power', 'Compromising'], ['big', 'Important, time to talk', 'Collaborating']];
      var sit = L.select({ label: 'Situation', options: SIT.map(function (s) { return [s[0], s[1]]; }), value: 'big' });
      var oS = L.out('Your style'), oF = L.out('Fits?');
      k.box(X, Y, W, H, { rx: 12, fill: 'transparent' });
      k.t(X + W / 2, Y + H + 26, 'cooperative: meet their concerns →', { a: 'middle', dim: 1, s: 14 });
      var yl = k.t(X - 20, Y + H / 2, 'assertive: my concerns →', { a: 'middle', dim: 1, s: 14 });
      yl.setAttribute('transform', 'rotate(-90 ' + (X - 20) + ' ' + (Y + H / 2) + ')');
      var lab = {};
      Object.keys(STY).forEach(function (s) {
        var p = STY[s];
        lab[s] = k.t(X + p[0] * W, Y + (1 - p[1]) * H + (p[1] > 0.5 ? 6 : 4), NM[s], { a: p[0] < 0.3 ? 'start' : p[0] > 0.7 ? 'end' : 'middle', s: 15, w: 700, dim: 1 });
        if (p[0] < 0.3) lab[s].setAttribute('x', X + 10); if (p[0] > 0.7) lab[s].setAttribute('x', X + W - 10);
      });
      var pos = [0.3, 0.7];
      var dot = k.el('circle', { r: 14 }, null, 'fill:' + C.red + ';stroke:var(--surface);stroke-width:3');
      L.drag(dot, function (x, y) { pos = [k.clamp((x - X) / W, 0, 1), k.clamp(1 - (y - Y) / H, 0, 1)]; L.update(); }, { label: 'Your position on the grid' });
      /* keyboard path: the same two axes as sliders (drag stays as a shortcut) */
      var pc = function (v) { return Math.round(v) + '%'; };
      var aS = L.slider({ label: 'Assertive (my concerns)', min: 0, max: 100, step: 1, value: 70, fmt: pc });
      var cS = L.slider({ label: 'Cooperative (their concerns)', min: 0, max: 100, step: 1, value: 30, fmt: pc });
      aS.input.addEventListener('input', function () { pos[1] = aS.value / 100; }, true);
      cS.input.addEventListener('input', function () { pos[0] = cS.value / 100; }, true);
      L.on(function () { aS.set(Math.round(pos[1] * 100)); cS.set(Math.round(pos[0] * 100)); });
      var nT = k.t(500, 70, '', { w: 800, s: 24 }), dT = k.t(500, 100, '', { s: 16, dim: 1 }), fT = k.t(500, 160, '', { s: 16, w: 700 });
      L.on(function () {
        var best = null, bd = 9;
        Object.keys(STY).forEach(function (s) { var p = STY[s], d = Math.hypot(p[0] - pos[0], p[1] - pos[1]); if (d < bd) { bd = d; best = s; } });
        dot.setAttribute('cx', X + pos[0] * W); dot.setAttribute('cy', Y + (1 - pos[1]) * H);
        Object.keys(lab).forEach(function (s) { lab[s].style.fill = s === best ? C.red : 'var(--muted)'; });
        var want = SIT.filter(function (s) { return s[0] === sit.value; })[0][2], ok = NM[best] === want;
        nT.textContent = NM[best]; dT.textContent = DESC[best];
        k.wrap(fT, ok ? '✓ Fits: ' + SIT.filter(function (s) { return s[0] === sit.value; })[0][1].toLowerCase() + '.' : '✗ Here ' + want + ' usually fits better.', 26, 22);
        fT.style.fill = ok ? C.green : C.red;
        oS.set(NM[best]); oF.set(ok ? 'Yes' : 'No', ok ? 'good' : 'bad');
        L.say(best === 'Collaborating' && ok ? 'Collaborate: separate people from the problem, ask for <b>interests behind positions</b>, then generate options (Fisher & Ury).'
          : ok ? 'No style is always right — <b>' + NM[best] + '</b> is the fit for this situation.'
          : 'Each style has its place. Drag towards <b>' + want + '</b> for this situation.');
      });
    }
  };

  /* ======================= OKR scoring ======================= */
  LABS['goals-okrs'] = {
    title: 'Score the quarter’s OKR',
    goal: 'Objective: “Delight customers with fast, friendly help”. Move each key result to where the quarter ended. Each KR scores the share of the gap closed.',
    h: 320,
    build: function (L) {
      var k = kit(L);
      var KR = [
        { n: 'KR1 first reply time', from: 8, to: 2, unit: 'h', sl: L.slider({ label: 'KR1: first reply time (8h → 2h)', min: 1, max: 9, step: 0.5, value: 3.5, fmt: function (v) { return v + ' h'; } }) },
        { n: 'KR2 satisfaction', from: 80, to: 90, unit: '%', sl: L.slider({ label: 'KR2: satisfaction (80% → 90%)', min: 75, max: 95, step: 1, value: 87, fmt: function (v) { return v + '%'; } }) },
        { n: 'KR3 help articles live', from: 40, to: 100, unit: '', sl: L.slider({ label: 'KR3: help articles (40 → 100)', min: 30, max: 120, step: 5, value: 80, fmt: function (v) { return v; } }) }
      ];
      var oA = L.out('OKR score'), oV = L.out('Verdict');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var sum = 0;
        KR.forEach(function (r, i) {
          var sc = k.clamp((r.sl.value - r.from) / (r.to - r.from), 0, 1); sum += sc;
          var y = 30 + i * 80;
          k.t(30, y + 16, r.n + ': ' + r.from + r.unit + ' → ' + r.to + r.unit + ', ended at ' + r.sl.value + r.unit, { s: 15, w: 700, p: g });
          k.box(30, y + 28, 600, 26, { rx: 13, fill: 'var(--surface-2)' }, g);
          k.box(30, y + 28, Math.max(26, 600 * sc), 26, { rx: 13, fill: sc >= 0.7 ? C.green : sc >= 0.4 ? C.amber : C.red, stroke: 'transparent' }, g);
          k.line(30 + 600 * 0.7, y + 22, 30 + 600 * 0.7, y + 60, 'var(--text)', 1.5, g, '3 3');
          k.t(660, y + 48, sc.toFixed(1), { s: 22, w: 800, p: g });
        });
        k.t(30 + 420, 282, '0.7 line: a good result on a stretch goal', { a: 'middle', s: 14, dim: 1, p: g });
        var avg = sum / 3;
        oA.set(avg.toFixed(2), avg >= 0.6 && avg < 0.95 ? 'good' : avg >= 0.95 ? 'warn' : 'bad');
        oV.set(avg >= 0.95 ? 'Too safe?' : avg >= 0.6 ? 'Good stretch' : avg >= 0.4 ? 'Partial' : 'Missed');
        L.say(avg >= 0.95 ? 'Everything at 1.0? The goals were probably <b>too safe</b> — next quarter, stretch further.'
          : avg >= 0.6 ? 'About <b>0.7</b> on a stretch OKR is a good result. Keep the objective; adjust tactics in the weekly check-ins.'
          : 'Well short. Check in weekly with a confidence level per KR, so you can change tactics early.');
      });
    }
  };

  /* ======================= Difficult conversation (branching) ======================= */
  LABS['difficult-conversations'] = {
    title: 'Talk it through: deadlines keep slipping',
    goal: 'Three deadlines slipped by about a week. Choose what you say at each step and watch trust and defensiveness.',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var R = [
        { stage: 'Open', them: null, opts: [['“You’re unreliable.”', -25, 40, 'A label: it triggers the identity conversation — “Am I bad at my job?”'], ['“The last three deadlines slipped by about a week. Can we talk?”', 15, -5, 'Neutral and specific: facts, not a verdict.'], ['“Everyone has noticed you’re behind.”', -20, 30, 'Blame plus an audience — very defensive.']] },
        { stage: 'Listen', them: 'Honestly, project B keeps pulling me in every day.', opts: [['“That sounds like a lot.”', 15, -15, 'Acknowledging is not agreeing — it lowers the alarm.'], ['“Everyone’s busy.”', -15, 20, 'Dismisses their side; they stop sharing.'], ['“So it’s project B’s fault?”', -5, 10, 'Back to blame.']] },
        { stage: 'Contribution', them: 'I didn’t want to say no to B’s lead.', opts: [['“Whose fault is it, then?”', -15, 20, 'Blame looks backwards.'], ['“What did we each add? I didn’t check your load either.”', 20, -15, 'Contribution: shared and fixable.'], ['“Let’s not dwell on it.”', 0, 0, 'Avoids it — the cause stays.']] },
        { stage: 'Next steps', them: 'What should we do?', opts: [['“Just try harder.”', -10, 10, 'No plan, no owner.'], ['“Move B to a peer, flag risks early in our 1:1, review in 2 weeks.”', 20, -10, 'Concrete steps, owners, a review date.'], ['“Let me know if anything changes.”', -5, 0, 'Vague — likely to repeat.']] }
      ];
      var step, trust, def, log;
      function reset() { step = 0; trust = 50; def = 20; log = []; }
      reset();
      var choice = function (j) { if (step >= R.length) return; var o = R[step].opts[j]; trust = k.clamp(trust + o[1], 0, 100); def = k.clamp(def + o[2], 0, 100); log.push([step, j]); step++; L.update(); };
      ['A', 'B', 'C'].forEach(function (l, j) { L.button('Say ' + l, function () { choice(j); }, j === 0 ? { primary: true } : undefined); });
      L.button('Start over', function () { reset(); L.update(); });
      var oT = L.out('Trust'), oD = L.out('Defensiveness');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        k.t(30, 30, step < R.length ? 'Step ' + (step + 1) + ' of 4 · ' + R[step].stage : 'Conversation done', { w: 800, s: 17, p: g });
        var y = 58;
        if (log.length) {
          var l = log[log.length - 1], o = R[l[0]].opts[l[1]];
          var t1 = k.t(30, y + 14, '', { s: 15, p: g, w: 700 }); y += 22 * k.wrap(t1, 'You: ' + o[0], 70, 20);
          var t2 = k.t(30, y + 14, '', { s: 14, p: g, f: o[1] > 0 ? C.green : o[1] < 0 ? C.red : C.amber }); y += 20 * k.wrap(t2, '→ ' + o[3], 78, 18) + 8;
        }
        if (step < R.length) {
          if (R[step].them) { var t3 = k.t(30, y + 14, '', { s: 15, p: g, f: C.blue, w: 700 }); y += 22 * k.wrap(t3, 'Them: “' + (def > 60 ? 'Look, I’m doing my best.' : R[step].them) + '”', 70, 20) + 6; }
          R[step].opts.forEach(function (o, j) {
            var t = k.t(30, y + 16, '', { s: 15, p: g }); var n = k.wrap(t, ['A', 'B', 'C'][j] + '  ' + o[0], 72, 20);
            y += 20 * n + 10;
          });
        } else {
          k.t(30, y + 20, trust >= 80 && def <= 20 ? '✓ A plan you both own. Review together in 2 weeks.' : 'It ended — but trust is shaky. Try again with facts, listening and shared steps.', { s: 16, w: 700, p: g, f: trust >= 80 ? C.green : C.red });
        }
        [['Trust', trust, C.teal], ['Defensiveness', def, C.red]].forEach(function (m, i) {
          var x = 560 + i * 110;
          k.t(x + 40, 300 - 200 - 12, m[0], { a: 'middle', s: 13, dim: 1, p: g });
          k.box(x + 20, 100, 40, 200, { rx: 10, fill: 'var(--surface-2)' }, g);
          k.box(x + 20, 300 - 2 * m[1], 40, Math.max(4, 2 * m[1]), { rx: 10, fill: m[2], stroke: 'transparent' }, g);
          k.t(x + 40, 324, m[1] + '', { a: 'middle', s: 15, w: 800, p: g });
        });
        oT.set(trust + '', trust >= 70 ? 'good' : trust < 40 ? 'bad' : 'warn'); oD.set(def + '', def > 50 ? 'bad' : def < 25 ? 'good' : 'warn');
        L.say('Three conversations in one: <b>what happened</b>, <b>feelings</b> and <b>identity</b> (“Am I good at my job?”). ' + (def > 50 ? 'Defensiveness is high — they are protecting their identity.' : 'Keep it factual and curious.'));
      });
    }
  };

  /* ======================= GROW coaching ======================= */
  LABS['coaching-grow'] = {
    title: 'Coach with GROW: sort the questions',
    goal: 'Tag each coaching question with its GROW stage — or, in “Tell or ask?”, decide when to tell and when to ask.',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var Q = shuffle(L, [['What do you want from this?', 'G'], ['What’s happening right now?', 'R'], ['What have you tried so far?', 'R'], ['What could you do?', 'O'], ['What else?', 'O'], ['Which will you do, by when?', 'W'], ['How sure are you, 1–10?', 'W'], ['What would success look like?', 'G']], 4);
      var S = shuffle(L, [['The fire alarm is going off and someone heads for the lift.', 'Tell', 'Urgent and safety: tell.'], ['A brand-new hire on day one needs the deploy checklist.', 'Tell', 'Brand-new: tell (then ask later).'], ['A senior engineer wants to get better at presenting.', 'Ask', 'Growth and skill: ask.'], ['Your report asks how to handle a tricky client next week.', 'Ask', 'Ownership: ask what they could do first.'], ['A teammate is about to delete the production database by mistake.', 'Tell', 'Safety and urgency: tell now.']], 6);
      var mode = L.select({ label: 'Mode', options: [['grow', 'Sort GROW questions'], ['tell', 'Tell or ask?']], value: 'grow' });
      var st = { qi: 0, si: 0, placed: [], score: 0, n: 0, last: null };
      var btn = {};
      ['G', 'R', 'O', 'W', 'Tell', 'Ask'].forEach(function (b) {
        btn[b] = L.button(b === 'G' ? 'G · Goal' : b === 'R' ? 'R · Reality' : b === 'O' ? 'O · Options' : b === 'W' ? 'W · Will' : b, function () { answer(b); });
      });
      L.button('Restart', function () { st = { qi: 0, si: 0, placed: [], score: 0, n: 0, last: null }; L.update(); });
      var oS = L.out('Score');
      function answer(b) {
        if (mode.value === 'grow') {
          if (st.qi >= Q.length) return;
          var q = Q[st.qi], ok = q[1] === b; st.n++; if (ok) st.score++;
          st.placed.push([q[0], q[1], ok]); st.last = ok ? '✓ Last answer: right, ' + q[1] : '✗ Last answer: “' + q[0] + '” is ' + q[1]; st.qi++;
        } else {
          if (st.si >= S.length) return;
          var s = S[st.si], ok2 = s[1] === b; st.n++; if (ok2) st.score++;
          st.last = (ok2 ? '✓ ' : '✗ ') + 'Last one — ' + s[2]; st.si++;
        }
        L.update();
      }
      var g = k.g(), lastMode = 'grow';
      L.on(function () {
        if (mode.value !== lastMode) { lastMode = mode.value; st.last = null; }
        var grow = mode.value === 'grow';
        ['G', 'R', 'O', 'W'].forEach(function (b) { btn[b].style.display = grow ? '' : 'none'; });
        ['Tell', 'Ask'].forEach(function (b) { btn[b].style.display = grow ? 'none' : ''; });
        k.clear(g);
        if (grow) {
          var cur = Q[st.qi];
          k.t(30, 34, cur ? 'Question ' + (st.qi + 1) + ' of ' + Q.length + ':' : 'All sorted — a full GROW conversation.', { dim: 1, s: 14, p: g });
          if (cur) k.t(30, 66, '“' + cur[0] + '”', { s: 22, w: 800, p: g });
          if (st.last) k.t(30, 96, st.last, { s: 15, w: 700, f: st.last[0] === '✓' ? C.green : C.red, p: g });
          ['G', 'R', 'O', 'W'].forEach(function (s, i) {
            var x = 30 + i * 188;
            k.box(x, 118, 178, 200, { rx: 12 }, g);
            k.t(x + 12, 142, s + ' · ' + ['Goal', 'Reality', 'Options', 'Will'][i], { s: 15, w: 800, f: [C.blue, C.amber, C.purple, C.teal][i], p: g });
            st.placed.filter(function (p) { return p[1] === s; }).forEach(function (p, j) {
              var t = k.t(x + 12, 170 + j * 44, '', { s: 14, p: g, f: p[2] ? 'var(--text)' : C.red });
              k.wrap(t, p[0], 22, 17);
            });
          });
        } else {
          var sc = S[st.si];
          k.t(30, 40, sc ? 'Situation ' + (st.si + 1) + ' of ' + S.length : 'Done', { dim: 1, s: 14, p: g });
          if (sc) { var t = k.t(30, 80, '', { s: 21, w: 800, p: g }); k.wrap(t, sc[0], 54, 28); }
          if (st.last) { var f = k.t(30, 190, '', { s: 16, w: 700, f: st.last[0] === '✓' ? C.green : C.red, p: g }); k.wrap(f, st.last, 64, 22); }
          k.line(60, 290, 740, 290, 'var(--line-strong)', 3, g);
          k.t(60, 316, 'Tell: urgent, safety, brand-new', { s: 14, p: g, dim: 1 });
          k.t(740, 316, 'Ask: growth, ownership, skill', { a: 'end', s: 14, p: g, dim: 1 });
        }
        oS.set(st.score + ' / ' + st.n, st.n && st.score === st.n ? 'good' : '');
        L.say(grow ? 'GROW (Alexander, Fine & Whitmore, 1980s): <b>Goal</b> → <b>Reality</b> → <b>Options</b> → <b>Will</b>. After “What else?” — stay quiet.'
          : 'Telling is quick, but it’s <b>your</b> answer. Default to asking; tell when it is urgent, about safety, or brand-new.');
      });
    }
  };
})();
