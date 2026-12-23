/* Data Engineering track — Intermediate (builder A): orchestration & DAGs, dimensional modelling, incremental loads.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Steps run in order from a fresh stage (jumping replays them instantly), so playback and fast-forward end on
 * the same picture. Every element id and class is prefixed den-a-. CSS: intermediate.css, plus the shared
 * den-a- pieces in core.css (node, row, note, kpi, ln, kv). */
(function () {
  'use strict';
  var P = 'den-a-';
  var px = function (ids) {
    return (Array.isArray(ids) ? ids : String(ids).trim().split(/\s+/)).filter(Boolean).map(function (i) { return P + i; });
  };
  var I = function (id, x, y, html, o) { return LL.item(P + id, x, y, html, o); };
  var svg = LL.svg;
  var wire = function (id, d, o) { return LL.wire(P + id, d, o); };
  var hl = function (id, html, cls, tag) {
    tag = tag || 'span';
    return '<' + tag + ' id="' + P + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + html + '</' + tag + '>';
  };
  var api = function (a) {
    var w = {};
    ['show', 'hide', 'draw', 'flash', 'add', 'rm', 'css', 'move', 'text', 'set'].forEach(function (k) {
      w[k] = function (ids, p, v) { a[k](px(ids), p, v); };
    });
    w.later = function (ms, fn) { a.later(ms, fn); };
    w.send = function (f, t, label, cls) { a.send(typeof f === 'string' ? P + f : f, typeof t === 'string' ? P + t : t, label, cls); };
    Object.defineProperty(w, 'instant', { get: function () { return a.instant; } });
    return w;
  };
  var lesson = function (o) {
    o.steps = o.steps.map(function (s) {
      var c = {}; Object.keys(s).forEach(function (k) { c[k] = s[k]; });
      c.run = function (a) { s.run(api(a)); };
      return c;
    });
    return o;
  };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var node = function (id, x, y, w, h, icon, title, val, tn) {
    return I(id, x, y, '<div class="den-a-nt"><span class="den-a-ic">' + icon + '</span><b>' + title + '</b></div>' +
      hl(id + 'v', val, 'den-a-nv', 'div'), { w: w, h: h, cls: 'den-a-node ' + tn + ' hidden' });
  };
  var row = function (id, x, y, w, cols, cells, tn, head) {
    return I(id, x, y, cells.map(function (c, k) { return hl(id + 'c' + k, c, 'den-a-cell'); }).join(''),
      { w: w, h: 24, cls: 'den-a-row ' + (head ? 'den-a-th ' : '') + (tn || 'gray') + ' hidden', style: 'grid-template-columns:' + cols + ';' });
  };
  var cells = function (a, id, list) { list.forEach(function (c, k) { a.text(id + 'c' + k, c); }); };
  var note = function (id, x, y, w, html, tn) { return I(id, x, y, hl(id + 't', html), { w: w, cls: 'den-a-note ' + (tn || 'amber') + ' hidden' }); };
  var thousands = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var S = [];

  /* ======================= 1. Orchestration & DAGs ======================= */
  var OC_T = ['ext_orders', 'ext_custs', 'clean_orders', 'build_sales', 'report'];
  var OC_DEP = { ext_orders: [], ext_custs: [], clean_orders: ['ext_orders'], build_sales: ['clean_orders', 'ext_custs'], report: ['build_sales'] };
  /* Kahn's algorithm, ready tasks taken in insertion order (what graphlib's static_order gives for this DAG) */
  var ocTopo = function () {
    var done = {}, out = [];
    while (out.length < OC_T.length) {
      var ready = OC_T.filter(function (t) { return !done[t] && OC_DEP[t].every(function (d) { return done[d]; }); });
      if (!ready.length) throw new Error('orchestration: cycle');
      ready.forEach(function (t) { done[t] = 1; out.push(t); });
    }
    return out;
  };
  var OC_ORD = ocTopo();
  /* run one day; fails[t] = attempts that fail before success (>= tries means the task fails) */
  var ocRun = function (fails, state) {
    var st = {}, tries = {}; Object.keys(state || {}).forEach(function (k) { st[k] = state[k]; });
    OC_ORD.forEach(function (t) {
      if (st[t] === 'ok') return;
      if (OC_DEP[t].some(function (d) { return st[d] !== 'ok'; })) { st[t] = 'skipped'; return; }
      var f = fails[t] || 0;
      tries[t] = Math.min(f + 1, 3);
      st[t] = f >= 3 ? 'failed' : 'ok';
    });
    return { st: st, tries: tries };
  };
  var OC_D1 = ocRun({ clean_orders: 1 });
  var OC_D2 = ocRun({ ext_custs: 3 });
  var OC_D2R = ocRun({}, OC_D2.st);
  var ocCount = function (st, v) { return OC_T.filter(function (t) { return st[t] === v; }).length; };
  if (OC_ORD.join() !== OC_T.join() || ocCount(OC_D1.st, 'ok') !== 5 || OC_D1.tries.clean_orders !== 2 ||
    OC_D2.st.ext_custs !== 'failed' || ocCount(OC_D2.st, 'skipped') !== 2 || ocCount(OC_D2.st, 'ok') !== 2 ||
    ocCount(OC_D2R.st, 'ok') !== 5 || Object.keys(OC_D2R.tries).length !== 3) throw new Error('orchestration: data');
  var OC_POS = [[30, 40], [30, 196], [235, 40], [440, 118], [630, 118]];
  var OC_W = 150, OC_H = 56;
  var ocNodes = ids('oc-n', 5), ocEdges = ids('oc-e', 4), ocBadges = ids('oc-b', 5);
  var ocSt = function (a, k, text, tn) { a.text('oc-n' + k + 'v', text); tone(a, 'oc-n' + k, tn); a.rm('oc-n' + k, 'dim'); };
  var OC_TXT = { ok: ['ok', 'green'], failed: ['failed ×3', 'red'], skipped: ['skipped', 'gray'] };
  var ocShow = function (a, st) {
    OC_T.forEach(function (t, k) { var s = OC_TXT[st[t]]; ocSt(a, k, s[0], s[1]); if (st[t] === 'skipped') a.add('oc-n' + k, 'dim'); });
  };
  var ocLine = function (d, r) {
    var n = Object.keys(r.tries).length, retries = Object.keys(r.tries).filter(function (t) { return r.tries[t] > 1 && r.st[t] === 'ok'; }).length;
    var parts = ['ran ' + n, 'ok ' + ocCount(r.st, 'ok')];
    if (ocCount(r.st, 'failed')) parts.push('failed ' + ocCount(r.st, 'failed'));
    if (ocCount(r.st, 'skipped')) parts.push('skipped ' + ocCount(r.st, 'skipped'));
    if (retries) parts.push('retried ' + retries);
    return '<b>' + d + '</b> · ' + parts.join(' · ');
  };

  S.push(lesson({
    level: 'mid', id: 'orchestration', title: 'Orchestration & DAGs', pillar: 'Orchestration', file: 'dag.py',
    tag: 'An <b>orchestrator</b> runs pipeline tasks in dependency order — a <b>DAG</b> — with retries, skips and safe reruns, instead of hoping fixed cron times line up.',
    code: [
      'from graphlib import TopologicalSorter',
      'DAG = {                     # task: needs',
      '    "ext_orders": [], "ext_custs": [],',
      '    "clean_orders": ["ext_orders"],',
      '    "build_sales": ["clean_orders",',
      '                    "ext_custs"],',
      '    "report": ["build_sales"]}',
      '',
      'def run_task(t, tries=3):',
      '    for n in range(1, tries + 1):',
      '        try:',
      '            return TASKS[t]()',
      '        except IOError:      # flaky source',
      '            log(t, "retry", n)',
      '    raise RuntimeError(t)',
      '',
      'def run_dag(state):         # one day',
      '    ts = TopologicalSorter(DAG)',
      '    for t in ts.static_order():',
      '        if state.get(t) == "ok":',
      '            continue         # rerun: keep',
      '        if any(state.get(d) != "ok"',
      '               for d in DAG[t]):',
      '            state[t] = "skipped"; continue',
      '        try:',
      '            run_task(t); state[t] = "ok"',
      '        except RuntimeError:',
      '            state[t] = "failed"'
    ].join('\n'),
    html: svg(
      wire('oc-e0', 'M182,68 L233,68') +
      wire('oc-e1', 'M387,74 C410,74 412,140 438,140') +
      wire('oc-e2', 'M182,224 C320,224 360,158 438,158') +
      wire('oc-e3', 'M592,146 L628,146')
    ) +
      OC_T.map(function (t, k) {
        return node('oc-n' + k, OC_POS[k][0], OC_POS[k][1], OC_W, OC_H, ['📥', '📥', '🧹', '🧱', '📊'][k], t, 'waiting', 'gray') +
          I('oc-b' + k, OC_POS[k][0] - 10, OC_POS[k][1] - 11, String(OC_ORD.indexOf(t) + 1), { w: 24, h: 24, cls: 'den-a-badge purple hidden' });
      }).join('') +
      I('oc-day', 440, 40, 'run · ' + hl('oc-dv', '2026-12-01', '', 'b'), { cls: 'chip blue hidden' }) +
      I('oc-h', 30, 276, '<div class="hd">run history</div>' + range(3).map(function (k) { return hl('oc-h' + k, '&nbsp;', 'den-a-ln', 'div'); }).join(''),
        { w: 420, cls: 'card purple hidden' }) +
      note('oc-nt', 470, 276, 310, '–', 'amber') +
      moral('oc-moral', 398, 'Declare what needs what; let the orchestrator handle order, retries and reruns'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6], say: 'ShopCo’s nightly job has 5 tasks. Some need others first: sales cannot be built before the orders are cleaned.', run: function (a) {
        ocNodes.forEach(function (id, k) { a.later(120 * k, function () { a.show(id); }); });
        a.show('oc-nt');
        a.text('oc-ntt', 'With plain cron, each task starts at a fixed time (02:00, 02:30, 03:00) and only <b>hopes</b> the one before has finished.');
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5, 6], say: 'Write the needs down as a <b>DAG</b>: a Directed Acyclic Graph. Arrows point from a task to the tasks that need it, and there are no loops.', run: function (a) {
        a.draw(ocEdges);
        a.text('oc-ntt', 'No cycles means there is always at least one valid order to run the tasks in.');
      }, wait: 3000 },
      { line: [0, 17, 18], say: 'A <b>topological sort</b> turns the DAG into a run order: ' + OC_ORD.map(function (t, k) { return (k + 1) + ' ' + t; }).join(', ') + '.', run: function (a) {
        ocBadges.forEach(function (id, k) { a.later(150 * k, function () { a.show(id); }); });
        a.text('oc-ntt', 'Tasks 1 and 2 need nothing, so a real orchestrator can run them <b>in parallel</b>.');
      }, wait: 3200 },
      { line: [18, 24, 25], say: 'Run the night of <b>2026-12-01</b>. The two extracts have no needs, so they go first.', run: function (a) {
        a.show('oc-day oc-h');
        ocSt(a, 0, 'running…', 'blue'); ocSt(a, 1, 'running…', 'blue');
        a.later(700, function () { ocSt(a, 0, 'ok', 'green'); ocSt(a, 1, 'ok', 'green'); });
        a.hide('oc-nt');
      }, wait: 2600 },
      { line: [8, 9, 10, 11, 12, 13, 14], say: 'clean_orders hits a network timeout. Instead of failing the whole night, the orchestrator <b>retries</b> — attempt 2 works.', run: function (a) {
        ocSt(a, 0, 'ok', 'green'); ocSt(a, 1, 'ok', 'green');
        ocSt(a, 2, 'retry 1…', 'amber'); a.add('oc-n2', 'glow');
        a.later(900, function () { a.rm('oc-n2', 'glow'); ocSt(a, 2, 'ok · try ' + OC_D1.tries.clean_orders, 'green'); });
      }, wait: 3000 },
      { line: [21, 22, 24, 25], say: 'build_sales and report run once all their needs are ok. The night ends with 5 green tasks and one retry in the log.', run: function (a) {
        a.rm('oc-n2', 'glow'); ocSt(a, 2, 'ok · try ' + OC_D1.tries.clean_orders, 'green');
        ocSt(a, 3, 'ok', 'green');
        a.later(400, function () { ocSt(a, 4, 'ok', 'green'); });
        a.set('oc-h0', ocLine('12-01', OC_D1));
      }, wait: 3000 },
      { line: [21, 22, 23, 26, 27], say: 'Next night the customer API is down for all 3 tries. ext_custs <b>fails</b>, so build_sales and report are <b>skipped</b> — no half-built report reaches Finance.', run: function (a) {
        a.set('oc-dv', '2026-12-02');
        ocShow(a, OC_D2.st);
        a.add('oc-n1', 'glow');
        a.set('oc-h1', ocLine('12-02', OC_D2));
        a.show('oc-nt'); tone(a, 'oc-nt', 'red');
        a.text('oc-ntt', 'The orchestrator alerts the on-call engineer. Tasks that do not depend on the failure (clean_orders) still finish.');
      }, wait: 3800 },
      { line: [19, 20], say: 'When the API is back, <b>rerun the day</b>. Tasks already ok are kept; only the failed task and the ones after it run.', run: function (a) {
        a.rm('oc-n1', 'glow');
        ocSt(a, 0, 'ok · kept', 'green'); ocSt(a, 2, 'ok · kept', 'green');
        ocSt(a, 1, 'ok', 'green');
        a.later(400, function () { ocSt(a, 3, 'ok', 'green'); });
        a.later(800, function () { ocSt(a, 4, 'ok', 'green'); });
        a.set('oc-h2', ocLine('12-02 rerun', OC_D2R));
        tone(a, 'oc-nt', 'green');
        a.text('oc-ntt', 'Reruns are only safe if every task is <b>idempotent</b>: running it twice gives the same result (see Incremental Loads).');
      }, wait: 3800 },
      { line: [16, 17, 18], say: 'Dependencies, retries, skips and reruns: that is what an orchestrator gives you over a list of cron jobs.', run: function (a) {
        a.show('oc-moral');
      }, wait: 3600 }
    ]
  }));

  /* ======================= 2. Dimensional modelling ======================= */
  var SS_PROD = [['Tea', 'Drinks', 300], ['Coffee', 'Drinks', 450], ['Mochi', 'Snacks', 200]];
  var SS_STORE = [['Osaka', 'West'], ['Tokyo', 'East']];
  var SS_DATE = [['20261201', 'Tue'], ['20261202', 'Wed'], ['20261203', 'Thu']];
  /* order lines: [date index, product index, store index, qty] */
  var SS_LINES = [[0, 0, 0, 2], [0, 2, 1, 3], [1, 1, 0, 1], [1, 0, 1, 4], [2, 2, 0, 5], [2, 1, 1, 2]];
  var ssAmt = function (l) { return SS_PROD[l[1]][2] * l[3]; };
  var SS_GROUPS = [];
  ['Drinks', 'Snacks'].forEach(function (c) {
    ['East', 'West'].forEach(function (r) {
      var v = SS_LINES.filter(function (l) { return SS_PROD[l[1]][1] === c && SS_STORE[l[2]][1] === r; })
        .reduce(function (s, l) { return s + ssAmt(l); }, 0);
      SS_GROUPS.push([c, r, v]);
    });
  });
  var SS_TOTAL = SS_LINES.reduce(function (s, l) { return s + ssAmt(l); }, 0);
  var SS_GSUM = SS_GROUPS.reduce(function (s, g) { return s + g[2]; }, 0);
  if (SS_GROUPS.map(function (g) { return g[2]; }).join() !== '2100,1050,600,1000' || SS_TOTAL !== 4750 || SS_GSUM !== SS_TOTAL) throw new Error('star-schema: data');
  var SS_FCOLS = '82px 70px 1fr 70px 1fr 40px 60px';
  var ssFlat = ids('ss-f', SS_LINES.length);
  var ssCard = function (id, x, y, w, title, head, lines, tn) {
    return I(id, x, y, '<div class="hd">' + title + '</div><div class="den-a-ln den-a-mh">' + head + '</div>' +
      lines.map(function (l, k) { return hl(id + 'l' + k, l, 'den-a-ln', 'div'); }).join(''), { w: w, cls: 'card ' + tn + ' hidden' });
  };
  var pad = function (s, n) { s = String(s); while (s.length < n) s += ' '; return s.replace(/ /g, '&nbsp;'); };
  var lpad = function (s, n) { s = String(s); while (s.length < n) s = ' ' + s; return s.replace(/ /g, '&nbsp;'); };

  S.push(lesson({
    level: 'mid', id: 'star-schema', title: 'Dimensional Modelling', pillar: 'Modelling', file: 'star.py',
    tag: 'A <b>star schema</b> puts the numbers in a long, thin <b>fact table</b> and the descriptions in small <b>dimension tables</b>, so analysts can slice any measure by any attribute.',
    code: [
      'import sqlite3',
      'db = sqlite3.connect(":memory:")',
      'db.executescript("""',
      'CREATE TABLE dim_product(',
      '  product_key INTEGER PRIMARY KEY,',
      '  name, category);',
      'CREATE TABLE dim_store(',
      '  store_key INTEGER PRIMARY KEY,',
      '  city, region, valid_from, valid_to);',
      'CREATE TABLE dim_date(',
      '  date_key INTEGER PRIMARY KEY,',
      '  day, month, weekday);',
      '-- grain: one row per order line',
      'CREATE TABLE fact_sales(date_key,',
      '  product_key, store_key, qty, amount);',
      '""")',
      'load_dims(db); load_facts(db)  # 6 lines',
      'Q = """SELECT p.category, s.region,',
      '         SUM(f.amount)',
      '  FROM fact_sales f',
      '  JOIN dim_product p USING (product_key)',
      '  JOIN dim_store s USING (store_key)',
      '  GROUP BY 1, 2"""',
      'db.execute(Q).fetchall()   # 4 groups',
      '# SCD type 2: a store changes region ->',
      '# close its row, add a row with a new key'
    ].join('\n'),
    html: svg(
      wire('ss-w0', 'M280,140 L262,100', { marker: 'none' }) +
      wire('ss-w1', 'M520,140 L538,100', { marker: 'none' }) +
      wire('ss-w2', 'M280,236 L262,262', { marker: 'none' })
    ) +
      I('ss-src', 16, 14, '<span class="region-l">source · one wide row per order line</span>', { w: 768, h: 232, cls: 'region hidden' }) +
      row('ss-fh', 28, 42, 744, SS_FCOLS, ['date', 'product', 'category', 'city', 'region', 'qty', 'amount'], 'gray', true) +
      SS_LINES.map(function (l, i) {
        return row('ss-f' + i, 28, 70 + i * 28, 744, SS_FCOLS, ['2026-12-0' + (l[0] + 1), SS_PROD[l[1]][0], '<b>' + SS_PROD[l[1]][1] + '</b>',
          SS_STORE[l[2]][0], '<b>' + SS_STORE[l[2]][1] + '</b>', String(l[3]), '¥' + ssAmt(l)], 'blue');
      }).join('') +
      I('ss-grain', 16, 258, 'grain = <b>one row per order line</b>', { cls: 'chip amber big hidden' }) +
      ssCard('ss-dp', 20, 14, 242, 'dim_product', 'key name    category',
        SS_PROD.map(function (p, k) { return '<b>' + (k + 1) + '</b>&nbsp;&nbsp; ' + pad(p[0], 7) + ' ' + p[1]; }), 'blue') +
      ssCard('ss-ds', 538, 14, 242, 'dim_store', 'key city    region',
        SS_STORE.map(function (s, k) { return '<b>' + (k + 1) + '</b>&nbsp;&nbsp; ' + pad(s[0], 7) + ' ' + hl('ss-r' + k, s[1]); }).concat(['&nbsp;']), 'purple') +
      ssCard('ss-dd', 20, 244, 242, 'dim_date', 'date_key   weekday',
        SS_DATE.map(function (d) { return '<b>' + d[0] + '</b>&nbsp;&nbsp; ' + d[1]; }), 'gray') +
      ssCard('ss-fact', 280, 104, 240, 'fact_sales', 'date&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;p s qty&nbsp;&nbsp;amt',
        SS_LINES.map(function (l) { return '<i>' + SS_DATE[l[0]][0] + '</i> ' + (l[1] + 1) + ' ' + (l[2] + 1) + ' ' + lpad(l[3], 3) + ' <b>' + lpad(ssAmt(l), 5) + '</b>'; }), 'amber') +
      ssCard('ss-res', 538, 244, 242, 'revenue by group', 'category region     ¥',
        SS_GROUPS.map(function (g) { return pad(g[0], 8) + ' ' + pad(g[1], 6) + ' <b>' + lpad(thousands(g[2]), 5) + '</b>'; }).concat(['&nbsp;']), 'green') +
      note('ss-nt', 538, 158, 242, '–', 'amber') +
      moral('ss-moral', 398, 'Facts hold the numbers, dimensions hold the words'),
    steps: [
      { line: 16, say: 'The source gives one wide row per order line. Analysts ask “revenue by category and region” all day — and words like <b>Drinks</b> and <b>West</b> repeat on every row.', run: function (a) {
        a.show('ss-src ss-fh');
        ssFlat.forEach(function (id, i) { a.later(100 * i, function () { a.show(id); }); });
      }, wait: 3200 },
      { line: 12, say: 'First pick the <b>grain</b>: what one row of the fact table means. Here it is one row per order line. Every other choice follows from it.', run: function (a) {
        a.show('ss-grain'); a.add('ss-f0', 'glow'); tone(a, 'ss-f0', 'amber');
      }, wait: 3000 },
      { line: [3, 4, 5, 6, 7, 8, 9, 10, 11], say: 'Move the descriptions into <b>dimension</b> tables: product, store and date. Each row gets a small whole-number <b>surrogate key</b>.', run: function (a) {
        a.hide(['ss-src', 'ss-fh', 'ss-grain'].concat(ssFlat));
        a.show('ss-dp ss-ds ss-dd');
      }, wait: 3000 },
      { line: [12, 13, 14], say: 'The <b>fact</b> table keeps only keys and numbers (the <b>measures</b> qty and amount). Draw it in the middle and you see why it is called a star.', run: function (a) {
        a.show('ss-fact');
        a.later(300, function () { a.draw('ss-w0 ss-w1 ss-w2'); });
      }, wait: 3000 },
      { line: [17, 18, 19, 20, 21, 22, 23], say: 'Any question is the same shape: join the fact to the dimensions you need, then group. Revenue by category and region gives <b>4 rows</b>.', run: function (a) {
        a.show('ss-res');
        if (!a.instant) { a.send('ss-dp', 'ss-res', 'category'); a.later(300, function () { a.send('ss-ds', 'ss-res', 'region'); }); }
      }, wait: 3200 },
      { line: 18, say: 'Amount is <b>additive</b>: the 4 groups sum to ¥' + thousands(SS_GSUM) + ', the same as all 6 facts. A unit price is not — you would average it, never add it.', run: function (a) {
        a.add('ss-res', 'glow');
        a.set('ss-resl4', '✓ total <b>¥' + thousands(SS_GSUM) + '</b> = all 6 facts');
      }, wait: 3200 },
      { line: [8, 24, 25], say: 'From 12-04 the Osaka store reports to a new region, <b>Central</b>. A <b>type 2</b> change closes the old row and adds key 3. Old sales keep key 1, so last week still counts as West.', run: function (a) {
        a.rm('ss-res', 'glow');
        a.set('ss-dsl2', '<b>3</b>&nbsp;&nbsp; ' + pad('Osaka', 7) + ' <b>Central</b> <i>from 12-04</i>');
        a.add('ss-dsl2', 'den-a-new');
        a.text('ss-r0', 'West <i>to 12-03</i>');
      }, wait: 4000 },
      { line: [2, 3], say: 'Why not the fully normalised tables from the SQL track? Normalisation protects <b>writes</b> in an app; a star schema makes <b>reads</b> simple and fast for analysis.', run: function (a) {
        a.show('ss-nt');
        a.text('ss-ntt', 'App tables avoid repeats so updates are safe; a star keeps joins short for reports.');
      }, wait: 3800 },
      { line: [13, 14], say: 'Pick the grain, put measures in the fact, put words in the dimensions.', run: function (a) {
        a.show('ss-moral');
      }, wait: 3600 }
    ]
  }));

  /* ======================= 3. Incremental loads & idempotency ======================= */
  var IL_SRC0 = [[1, 500, '09:00'], [2, 300, '09:15'], [3, 700, '09:30'], [4, 200, '09:40'], [5, 450, '09:50']];
  var IL_SRC1 = IL_SRC0.map(function (r) { return r[0] === 3 ? [3, 750, '10:30'] : r; }).concat([[6, 600, '10:20'], [7, 350, '10:40']]);
  var ilAfter = function (rows, wm) {
    return rows.filter(function (r) { return r[2] > wm; }).sort(function (x, y) { return x[2] < y[2] ? -1 : 1; });
  };
  var IL_R1 = ilAfter(IL_SRC0, '');
  var IL_WM1 = IL_R1[IL_R1.length - 1][2];
  var IL_R2 = ilAfter(IL_SRC1, IL_WM1);
  var IL_WM2 = IL_R2[IL_R2.length - 1][2];
  var ilUpsert = function (tgt, rows) {
    var out = tgt.map(function (r) { return r.slice(); });
    rows.forEach(function (r) {
      var k = out.findIndex(function (o) { return o[0] === r[0]; });
      if (k >= 0) out[k] = r.slice(); else out.push(r.slice());
    });
    return out;
  };
  var sumAmt = function (rows) { return rows.reduce(function (s, r) { return s + r[1]; }, 0); };
  var IL_T1 = IL_R1.slice();
  var IL_N8 = IL_T1.concat(IL_R2), IL_N11 = IL_N8.concat(IL_R2);
  var IL_OK = ilUpsert(ilUpsert(IL_T1, IL_R2), IL_R2);
  if (IL_R1.length !== 5 || IL_WM1 !== '09:50' || IL_R2.map(function (r) { return r[0]; }).join() !== '6,3,7' || IL_WM2 !== '10:40' ||
    sumAmt(IL_T1) !== 2150 || IL_N8.length !== 8 || sumAmt(IL_N8) !== 3850 || IL_N11.length !== 11 || sumAmt(IL_N11) !== 5550 ||
    IL_OK.length !== 7 || sumAmt(IL_OK) !== 3150 || sumAmt(IL_SRC1) !== 3150) throw new Error('incremental-loads: data');
  var IL_COLS = '34px 1fr 64px';
  var ilSrc = ids('il-s', 7), ilTgt = ids('il-t', 11);
  var ilSrcIdx = function (id) { return id - 1; };          /* source row slot for an order id */
  /* draw the target table: rows = [id, amount, updated], tn = tone per row */
  var ilTarget = function (a, rows, tn) {
    ilTgt.forEach(function (id, k) {
      if (k < rows.length) { cells(a, id, ['<b>' + rows[k][0] + '</b>', String(rows[k][1]), rows[k][2]]); tone(a, id, tn(rows[k], k)); a.show(id); }
      else a.hide(id);
    });
  };
  var ilCount = function (a, rows, tn) {
    a.set('il-c0', String(rows.length)); a.set('il-c1', thousands(sumAmt(rows)));
    tone(a, 'il-cnt', tn);
  };
  var ilDupTone = function (rows) {
    return function (r) { return rows.filter(function (o) { return o[0] === r[0]; }).length > 1 ? 'red' : 'green'; };
  };

  S.push(lesson({
    level: 'mid', id: 'incremental-loads', title: 'Incremental Loads & Idempotency', pillar: 'Reliability', file: 'incremental.py',
    tag: 'Load only what changed since the last run (a <b>watermark</b>), and make every load <b>idempotent</b> — running it twice must give the same table as running it once.',
    code: [
      'import sqlite3',
      'src = sqlite3.connect("shop.db")',
      'dw = sqlite3.connect("dw.db")',
      'UPSERT = ("INSERT INTO orders VALUES(?,?,?)"',
      '          " ON CONFLICT(id) DO UPDATE SET"',
      '          " amount = excluded.amount,"',
      '          " updated = excluded.updated")',
      '',
      'def watermark():',
      '    cur = dw.execute("SELECT ts FROM wm"',
      '        " WHERE tbl = \'orders\'")',
      '    return (cur.fetchone() or ("",))[0]',
      '',
      'def run():',
      '    rows = src.execute(',
      '        "SELECT id, amount, updated"',
      '        " FROM orders WHERE updated > ?"',
      '        " ORDER BY updated",',
      '        (watermark(),)).fetchall()',
      '    with dw:          # one transaction',
      '        dw.executemany(UPSERT, rows)',
      '        if rows:',
      '            dw.execute("REPLACE INTO wm"',
      '                " VALUES (\'orders\', ?)",',
      '                (rows[-1][2],))',
      '# naive: plain INSERT, then save wm later',
      'run(); run()   # same result: idempotent'
    ].join('\n'),
    html: svg() +
      I('il-sr', 16, 14, '<span class="region-l">source · shop.db orders</span>', { w: 280, h: 244, cls: 'region hidden' }) +
      row('il-sh', 28, 40, 256, IL_COLS, ['id', 'amount', 'updated'], 'gray', true) +
      range(7).map(function (k) { return row('il-s' + k, 28, 66 + k * 26, 256, IL_COLS, ['–', '–', '–'], 'blue'); }).join('') +
      I('il-tr', 504, 14, '<span class="region-l">target · dw.db orders</span>', { w: 280, h: 362, cls: 'region hidden' }) +
      row('il-th', 516, 40, 256, IL_COLS, ['id', 'amount', 'updated'], 'gray', true) +
      range(11).map(function (k) { return row('il-t' + k, 516, 66 + k * 27, 256, IL_COLS, ['–', '–', '–'], 'green'); }).join('') +
      I('il-wm', 314, 40, '<div class="den-a-kpi"><small>watermark</small>' + hl('il-wv', '—', '', 'b') + '</div>' + hl('il-ws', '&nbsp;', 'den-a-sub', 'div'),
        { w: 172, cls: 'card purple hidden' }) +
      I('il-run', 314, 136, hl('il-rt', '–'), { w: 172, cls: 'chip blue hidden den-a-cc' }) +
      note('il-nt', 314, 178, 172, '–', 'amber') +
      I('il-cnt', 16, 272, '<div class="hd">target check</div>' +
        '<div class="den-a-kv"><i>rows</i>' + hl('il-c0', '0', '', 'b') + '</div>' +
        '<div class="den-a-kv"><i>SUM(amount)</i>' + hl('il-c1', '0', '', 'b') + '</div>' +
        '<div class="den-a-kv"><i>source truth</i><b>' + IL_SRC1.length + ' rows · ' + thousands(sumAmt(IL_SRC1)) + '</b></div>', { w: 280, cls: 'card gray hidden' }) +
      moral('il-moral', 398, 'Load only what changed — and make running twice the same as running once'),
    steps: [
      { line: [1, 2], say: 'ShopCo’s orders live in the shop database. Copying the whole table every night is fine for 5 rows, not for 50 million. Load only what <b>changed</b>.', run: function (a) {
        a.show('il-sr il-sh il-tr il-th il-wm');
        IL_SRC0.forEach(function (r, k) { cells(a, 'il-s' + k, ['<b>' + r[0] + '</b>', String(r[1]), r[2]]); a.later(100 * k, function () { a.show('il-s' + k); }); });
        a.text('il-ws', 'nothing loaded yet');
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 13, 14, 15, 16, 17, 18], say: '<b>Run 1</b>: the watermark is empty, so every row counts as new. Load 5 rows, then remember the newest <b>updated</b> time seen: <b>' + IL_WM1 + '</b>.', run: function (a) {
        a.show('il-run'); a.set('il-rt', 'run 1 · read ' + IL_R1.length + ' of ' + IL_SRC0.length);
        ilTarget(a, IL_T1, function () { return 'green'; });
        a.set('il-wv', IL_WM1); a.text('il-ws', 'saved after run 1');
        a.show('il-cnt'); ilCount(a, IL_T1, 'gray');
      }, wait: 3200 },
      { line: [15, 16], say: 'During the day orders <b>6</b> and <b>7</b> arrive and order <b>3</b> is edited (700 → 750). Every change moves its <b>updated</b> time forward.', run: function (a) {
        IL_SRC1.forEach(function (r, k) {
          cells(a, 'il-s' + k, ['<b>' + r[0] + '</b>', String(r[1]), r[2]]);
          tone(a, 'il-s' + k, r[0] === 3 ? 'amber' : r[0] > 5 ? 'green' : 'blue');
          a.show('il-s' + k);
        });
        a.flash('il-s2', 'changed');
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 18], say: '<b>Run 2</b> asks only for rows with updated &gt; ' + IL_WM1 + ': exactly <b>' + IL_R2.length + '</b> rows (3, 6, 7) instead of all ' + IL_SRC1.length + '.', run: function (a) {
        ilSrc.forEach(function (id, k) {
          var hit = IL_R2.some(function (r) { return ilSrcIdx(r[0]) === k; });
          if (hit) a.add(id, 'glow'); else a.add(id, 'dim');
        });
        a.set('il-rt', 'run 2 · read ' + IL_R2.length + ' of ' + IL_SRC1.length);
      }, wait: 3000 },
      { line: 25, say: 'A <b>naive</b> load does a plain INSERT and saves the watermark later, in a separate step. Order 3 is now in the target <b>twice</b> — and the job crashes before the watermark is saved.', run: function (a) {
        a.rm(ilSrc, 'glow dim');
        ilTarget(a, IL_N8, ilDupTone(IL_N8));
        tone(a, 'il-wm', 'red'); a.set('il-ws', '✗ crash: still ' + IL_WM1);
        ilCount(a, IL_N8, 'red');
        a.show('il-nt'); tone(a, 'il-nt', 'red'); a.text('il-ntt', 'plain INSERT: a changed row becomes a second row');
      }, wait: 3800 },
      { line: 25, say: 'The scheduler retries. The watermark still says ' + IL_WM1 + ', so the same 3 rows come again: <b>' + IL_N11.length + ' rows</b>, total <b>' + thousands(sumAmt(IL_N11)) + '</b> instead of ' + thousands(sumAmt(IL_OK)) + '. Every retry makes it worse.', run: function (a) {
        ilTarget(a, IL_N11, ilDupTone(IL_N11));
        a.set('il-rt', 'retry · read ' + IL_R2.length + ' again');
        ilCount(a, IL_N11, 'red');
        a.text('il-ntt', 'not idempotent: each rerun adds rows');
      }, wait: 3800 },
      { line: [3, 4, 5, 6, 20], say: 'Fix 1: <b>upsert</b> on the key. If the id exists, update it in place; if not, insert it. Load the same 3 rows once or ten times: <b>' + IL_OK.length + ' rows, ' + thousands(sumAmt(IL_OK)) + '</b>.', run: function (a) {
        ilTarget(a, IL_OK, function (r) { return r[0] === 3 ? 'amber' : 'green'; });
        ilCount(a, IL_OK, 'green');
        tone(a, 'il-nt', 'green'); a.text('il-ntt', 'upsert: same key → same row');
      }, wait: 3600 },
      { line: [19, 21, 22, 23, 24, 26], say: 'Fix 2: write the data and the watermark in <b>one transaction</b>. A crash leaves both unchanged, so a retry simply redoes the same work. Running twice = running once: <b>idempotent</b>.', run: function (a) {
        tone(a, 'il-wm', 'green'); a.set('il-wv', IL_WM2); a.set('il-ws', 'saved with the data');
        a.set('il-rt', 'run twice → same');
        a.text('il-ntt', 'data + watermark commit together');
      }, wait: 4000 },
      { line: [16, 20, 26], say: 'Read since the watermark, upsert by key, commit both together.', run: function (a) {
        a.show('il-moral');
      }, wait: 3600 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'orchestration': {
      facts: [
        ['DAG', 'Directed Acyclic Graph: tasks are nodes, “needs” are edges, and there are no loops'],
        ['Topological order', 'Any order where every task comes after the tasks it needs; Python has <code>graphlib.TopologicalSorter</code>'],
        ['Retries', 'Re-run a failed task a few times with a delay (often growing: 1, 2, 4 minutes) for flaky sources'],
        ['Logical date', 'Each run processes one period (for example the day 2026-12-01), so reruns and backfills target a specific day']
      ],
      pitfalls: [
        'Retrying tasks that are not idempotent: each retry can load the same data again.',
        'Using wall-clock “today” inside tasks instead of the run’s logical date, so a rerun on Monday loads Monday’s data for Sunday’s run.',
        'One giant task that does everything: when it fails, nothing can be retried or rerun on its own.'
      ],
      uses: [
        'Nightly warehouse loads with many sources and dependent transforms.',
        'Backfills: re-running a DAG for a range of past dates after a bug fix.',
        'Mixing work types in one flow: extracts, SQL models, quality checks and report refreshes.'
      ],
      interview: [
        { q: 'Why is a DAG better than cron jobs at fixed times?', a: 'Cron only knows the clock. A DAG knows the dependencies, so a task starts when its inputs are ready, failures stop the tasks that depend on them, and reruns can start from the failed point.' },
        { q: 'What happens to downstream tasks when a task fails?', a: 'They are marked skipped or upstream-failed and do not run, so incomplete data is not published. After the fix, the failed task and its downstream tasks are rerun.' },
        { q: 'What should every task in a DAG guarantee?', a: 'Idempotency: running it again for the same logical date gives the same result. That makes retries, reruns and backfills safe.' }
      ]
    },

    'star-schema': {
      facts: [
        ['Grain', 'What one fact row means (one order line, one daily balance). Decide it first'],
        ['Fact table', 'Foreign keys to dimensions plus numeric measures; long and thin'],
        ['Dimension table', 'Descriptive attributes with a surrogate key; short and wide'],
        ['SCD type 1 vs 2', 'Type 1 overwrites the old value (history lost); type 2 adds a new row with validity dates (history kept)']
      ],
      pitfalls: [
        'Mixing grains in one fact table (order lines and order totals), which double-counts when summed.',
        'Summing non-additive measures such as unit price, ratios or account balances across time.',
        'Using source system ids as dimension keys, so a source change or a second source breaks every join.'
      ],
      uses: [
        'Sales, finance and product analytics in a warehouse.',
        'BI tools: slicing measures by dimension attributes with drag-and-drop.',
        'Shared, conformed dimensions (one dim_date, one dim_customer) reused by many fact tables.'
      ],
      interview: [
        { q: 'How is a star schema different from a normalised app schema?', a: 'A normalised schema avoids repeated data so updates are safe; it suits apps that write a lot. A star schema accepts some repetition in dimensions so analytic queries need only a few simple joins.' },
        { q: 'What is a surrogate key and why use one?', a: 'A warehouse-made integer key for a dimension row. It isolates the warehouse from source id changes and lets one real entity have several versions (SCD type 2).' },
        { q: 'When would you use SCD type 2?', a: 'When reports must show history as it was, for example sales by the region a store belonged to at the time of the sale.' }
      ]
    },

    'incremental-loads': {
      facts: [
        ['Watermark', 'The highest change marker already loaded (an updated time or an increasing id); the next run reads only rows above it'],
        ['Upsert / MERGE', 'Insert new keys and update existing ones in one statement, so repeated loads do not duplicate rows'],
        ['Idempotent', 'Running the same load twice gives the same result as running it once'],
        ['Partition overwrite', 'Another idempotent pattern: delete the day’s partition, then insert it again, in one transaction']
      ],
      pitfalls: [
        'Rows that commit late with an older updated time slip under the watermark; re-read a small overlap window and let the upsert absorb repeats.',
        'Hard deletes in the source never show up in an updated-time query; use soft-delete flags or change data capture.',
        'Saving the watermark before the data is committed: a crash then skips rows forever.'
      ],
      uses: [
        'Nightly loads of large, slowly changing tables from app databases.',
        'Hourly syncs from APIs that support “changed since” filters.',
        'Safe retries and backfills in an orchestrated DAG.'
      ],
      interview: [
        { q: 'What does idempotent mean for a data load, and why does it matter?', a: 'Running it twice for the same input leaves the target exactly as running it once. Jobs fail and get retried, so non-idempotent loads create duplicates.' },
        { q: 'Why save the watermark in the same transaction as the data?', a: 'So a crash cannot leave them out of step. Either both move forward or neither does, and the retry reads the same rows again.' },
        { q: 'What can a timestamp watermark miss?', a: 'Hard deletes, rows whose updated time is not changed by the app, and transactions that commit after a later timestamp was already read. Overlap windows, soft deletes or CDC cover these.' }
      ]
    }
  });
})();
