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
  var OC_TXT = { ok: ['ok', 'green'], failed: ['失敗 ×3', 'red'], skipped: ['skipped', 'gray'] };
  var ocShow = function (a, st) {
    OC_T.forEach(function (t, k) { var s = OC_TXT[st[t]]; ocSt(a, k, s[0], s[1]); if (st[t] === 'skipped') a.add('oc-n' + k, 'dim'); });
  };
  var ocLine = function (d, r) {
    var n = Object.keys(r.tries).length, retries = Object.keys(r.tries).filter(function (t) { return r.tries[t] > 1 && r.st[t] === 'ok'; }).length;
    var parts = ['実行 ' + n, '成功 ' + ocCount(r.st, 'ok')];
    if (ocCount(r.st, 'failed')) parts.push('失敗 ' + ocCount(r.st, 'failed'));
    if (ocCount(r.st, 'skipped')) parts.push('スキップ ' + ocCount(r.st, 'skipped'));
    if (retries) parts.push('リトライ ' + retries);
    return '<b>' + d + '</b> · ' + parts.join(' · ');
  };

  S.push(lesson({
    level: 'mid', id: 'orchestration', title: 'オーケストレーションと DAG', pillar: 'オーケストレーション', file: 'dag.py',
    tag: '<b>オーケストレーター</b>は、パイプラインのタスクを依存関係の順序（<b>DAG</b>）で実行し、リトライ、スキップ、安全な再実行を行います。cron の固定時刻がうまくかみ合うことを祈る必要はありません。',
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
        return node('oc-n' + k, OC_POS[k][0], OC_POS[k][1], OC_W, OC_H, ['📥', '📥', '🧹', '🧱', '📊'][k], t, '待機中', 'gray') +
          I('oc-b' + k, OC_POS[k][0] - 10, OC_POS[k][1] - 11, String(OC_ORD.indexOf(t) + 1), { w: 24, h: 24, cls: 'den-a-badge purple hidden' });
      }).join('') +
      I('oc-day', 440, 40, '実行 · ' + hl('oc-dv', '2026-12-01', '', 'b'), { cls: 'chip blue hidden' }) +
      I('oc-h', 30, 276, '<div class="hd">実行履歴</div>' + range(3).map(function (k) { return hl('oc-h' + k, '&nbsp;', 'den-a-ln', 'div'); }).join(''),
        { w: 420, cls: 'card purple hidden' }) +
      note('oc-nt', 470, 276, 310, '–', 'amber') +
      moral('oc-moral', 398, '何が何を必要とするかを宣言し、順序・リトライ・再実行はオーケストレーターに任せる'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6], say: 'ShopCo の夜間ジョブには 5 つのタスクがあります。先に他のタスクを必要とするものもあります。注文のクレンジングが終わるまで、売上は作れません。', run: function (a) {
        ocNodes.forEach(function (id, k) { a.later(120 * k, function () { a.show(id); }); });
        a.show('oc-nt');
        a.text('oc-ntt', '素の cron では、各タスクが固定時刻（02:00、02:30、03:00）に始まり、前のタスクが終わっていることを<b>祈る</b>だけです。');
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5, 6], say: '依存関係を <b>DAG</b>（有向非巡回グラフ）として書き出します。矢印はタスクから、それを必要とするタスクへ向かい、ループはありません。', run: function (a) {
        a.draw(ocEdges);
        a.text('oc-ntt', '循環がないので、タスクを実行できる正しい順序が必ず 1 つ以上あります。');
      }, wait: 3000 },
      { line: [0, 17, 18], say: '<b>トポロジカルソート</b>で DAG を実行順序に変換します： ' + OC_ORD.map(function (t, k) { return (k + 1) + ' ' + t; }).join(', ') + '.', run: function (a) {
        ocBadges.forEach(function (id, k) { a.later(150 * k, function () { a.show(id); }); });
        a.text('oc-ntt', 'タスク 1 と 2 は何も必要としないので、実際のオーケストレーターなら<b>並列</b>に実行できます。');
      }, wait: 3200 },
      { line: [18, 24, 25], say: '<b>2026-12-01</b> の夜の実行です。2 つの抽出タスクは依存がないので、最初に実行されます。', run: function (a) {
        a.show('oc-day oc-h');
        ocSt(a, 0, '実行中…', 'blue'); ocSt(a, 1, '実行中…', 'blue');
        a.later(700, function () { ocSt(a, 0, 'ok', 'green'); ocSt(a, 1, 'ok', 'green'); });
        a.hide('oc-nt');
      }, wait: 2600 },
      { line: [8, 9, 10, 11, 12, 13, 14], say: 'clean_orders がネットワークのタイムアウトに遭遇します。オーケストレーターは夜間の処理全体を失敗させず、<b>リトライ</b>します。2 回目の試行で成功します。', run: function (a) {
        ocSt(a, 0, 'ok', 'green'); ocSt(a, 1, 'ok', 'green');
        ocSt(a, 2, 'リトライ 1…', 'amber'); a.add('oc-n2', 'glow');
        a.later(900, function () { a.rm('oc-n2', 'glow'); ocSt(a, 2, 'ok · 試行 ' + OC_D1.tries.clean_orders, 'green'); });
      }, wait: 3000 },
      { line: [21, 22, 24, 25], say: 'build_sales と report は、必要なタスクがすべて ok になってから実行されます。この夜は、5 つの緑のタスクと、ログに残った 1 回のリトライで終わります。', run: function (a) {
        a.rm('oc-n2', 'glow'); ocSt(a, 2, 'ok · 試行 ' + OC_D1.tries.clean_orders, 'green');
        ocSt(a, 3, 'ok', 'green');
        a.later(400, function () { ocSt(a, 4, 'ok', 'green'); });
        a.set('oc-h0', ocLine('12-01', OC_D1));
      }, wait: 3000 },
      { line: [21, 22, 23, 26, 27], say: '翌晩、顧客 API が 3 回の試行すべてでダウンしています。ext_custs が<b>失敗</b>するので、build_sales と report は<b>スキップ</b>されます。作りかけのレポートが経理に届くことはありません。', run: function (a) {
        a.set('oc-dv', '2026-12-02');
        ocShow(a, OC_D2.st);
        a.add('oc-n1', 'glow');
        a.set('oc-h1', ocLine('12-02', OC_D2));
        a.show('oc-nt'); tone(a, 'oc-nt', 'red');
        a.text('oc-ntt', 'オーケストレーターがオンコールのエンジニアにアラートを送ります。失敗に依存しないタスク（clean_orders）は最後まで実行されます。');
      }, wait: 3800 },
      { line: [19, 20], say: 'API が復旧したら、<b>その日を再実行</b>します。すでに ok のタスクはそのまま残り、失敗したタスクとその後続だけが実行されます。', run: function (a) {
        a.rm('oc-n1', 'glow');
        ocSt(a, 0, 'ok · 維持', 'green'); ocSt(a, 2, 'ok · 維持', 'green');
        ocSt(a, 1, 'ok', 'green');
        a.later(400, function () { ocSt(a, 3, 'ok', 'green'); });
        a.later(800, function () { ocSt(a, 4, 'ok', 'green'); });
        a.set('oc-h2', ocLine('12-02 再実行', OC_D2R));
        tone(a, 'oc-nt', 'green');
        a.text('oc-ntt', '再実行が安全なのは、すべてのタスクが<b>べき等</b>な場合だけです。2 回実行しても同じ結果になることです（「増分ロードとべき等性」を参照）。');
      }, wait: 3800 },
      { line: [16, 17, 18], say: '依存関係、リトライ、スキップ、再実行。これが、cron ジョブの一覧に比べてオーケストレーターがもたらすものです。', run: function (a) {
        a.show('oc-moral');
      }, wait: 3600 }
    ]
  }));

  /* ======================= 2. Dimensional modelling ======================= */
  var SS_PROD = [['Tea', '飲み物', 300], ['Coffee', '飲み物', 450], ['Mochi', 'Snacks', 200]];
  var SS_STORE = [['Osaka', 'West'], ['Tokyo', 'East']];
  var SS_DATE = [['20261201', '火'], ['20261202', '水'], ['20261203', '木']];
  /* order lines: [date index, product index, store index, qty] */
  var SS_LINES = [[0, 0, 0, 2], [0, 2, 1, 3], [1, 1, 0, 1], [1, 0, 1, 4], [2, 2, 0, 5], [2, 1, 1, 2]];
  var ssAmt = function (l) { return SS_PROD[l[1]][2] * l[3]; };
  var SS_GROUPS = [];
  ['飲み物', 'Snacks'].forEach(function (c) {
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
    level: 'mid', id: 'star-schema', title: 'ディメンショナルモデリング', pillar: 'モデリング', file: 'star.py',
    tag: '<b>スタースキーマ</b>は、数値を縦に長く細い<b>ファクトテーブル</b>に、説明を小さな<b>ディメンションテーブル</b>に置きます。これにより、アナリストはどの指標もどの属性でも切り分けられます。',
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
      I('ss-src', 16, 14, '<span class="region-l">ソース · 注文明細 1 行につき横に広い 1 行</span>', { w: 768, h: 232, cls: 'region hidden' }) +
      row('ss-fh', 28, 42, 744, SS_FCOLS, ['date', 'product', 'category', 'city', 'region', 'qty', 'amount'], 'gray', true) +
      SS_LINES.map(function (l, i) {
        return row('ss-f' + i, 28, 70 + i * 28, 744, SS_FCOLS, ['2026-12-0' + (l[0] + 1), SS_PROD[l[1]][0], '<b>' + SS_PROD[l[1]][1] + '</b>',
          SS_STORE[l[2]][0], '<b>' + SS_STORE[l[2]][1] + '</b>', String(l[3]), '¥' + ssAmt(l)], 'blue');
      }).join('') +
      I('ss-grain', 16, 258, '粒度 = <b>注文明細 1 行につき 1 行</b>', { cls: 'chip amber big hidden' }) +
      ssCard('ss-dp', 20, 14, 242, 'dim_product', 'key name    category',
        SS_PROD.map(function (p, k) { return '<b>' + (k + 1) + '</b>&nbsp;&nbsp; ' + pad(p[0], 7) + ' ' + p[1]; }), 'blue') +
      ssCard('ss-ds', 538, 14, 242, 'dim_store', 'key city    region',
        SS_STORE.map(function (s, k) { return '<b>' + (k + 1) + '</b>&nbsp;&nbsp; ' + pad(s[0], 7) + ' ' + hl('ss-r' + k, s[1]); }).concat(['&nbsp;']), 'purple') +
      ssCard('ss-dd', 20, 244, 242, 'dim_date', 'date_key   weekday',
        SS_DATE.map(function (d) { return '<b>' + d[0] + '</b>&nbsp;&nbsp; ' + d[1]; }), 'gray') +
      ssCard('ss-fact', 280, 104, 240, 'fact_sales', 'date&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;p s qty&nbsp;&nbsp;amt',
        SS_LINES.map(function (l) { return '<i>' + SS_DATE[l[0]][0] + '</i> ' + (l[1] + 1) + ' ' + (l[2] + 1) + ' ' + lpad(l[3], 3) + ' <b>' + lpad(ssAmt(l), 5) + '</b>'; }), 'amber') +
      ssCard('ss-res', 538, 244, 242, 'グループ別売上', 'category region     ¥',
        SS_GROUPS.map(function (g) { return pad(g[0], 8) + ' ' + pad(g[1], 6) + ' <b>' + lpad(thousands(g[2]), 5) + '</b>'; }).concat(['&nbsp;']), 'green') +
      note('ss-nt', 538, 158, 242, '–', 'amber') +
      moral('ss-moral', 398, 'ファクトは数値を、ディメンションは言葉を持つ'),
    steps: [
      { line: 16, say: 'ソースは注文明細 1 行につき、横に広い 1 行を返します。アナリストは一日中「カテゴリー別・地域別の売上」を尋ねます。そして <b>Drinks</b> や <b>West</b> といった言葉が毎行繰り返されます。', run: function (a) {
        a.show('ss-src ss-fh');
        ssFlat.forEach(function (id, i) { a.later(100 * i, function () { a.show(id); }); });
      }, wait: 3200 },
      { line: 12, say: 'まず<b>粒度</b>を決めます。ファクトテーブルの 1 行が何を意味するかです。ここでは注文明細 1 行につき 1 行です。他のすべての選択はここから決まります。', run: function (a) {
        a.show('ss-grain'); a.add('ss-f0', 'glow'); tone(a, 'ss-f0', 'amber');
      }, wait: 3000 },
      { line: [3, 4, 5, 6, 7, 8, 9, 10, 11], say: '説明を<b>ディメンション</b>テーブル（商品、店舗、日付）に移します。各行には、小さな整数の<b>サロゲートキー</b>が付きます。', run: function (a) {
        a.hide(['ss-src', 'ss-fh', 'ss-grain'].concat(ssFlat));
        a.show('ss-dp ss-ds ss-dd');
      }, wait: 3000 },
      { line: [12, 13, 14], say: '<b>ファクト</b>テーブルには、キーと数値（<b>メジャー</b>の qty と amount）だけを残します。中央に描くと、なぜスターと呼ばれるのかがわかります。', run: function (a) {
        a.show('ss-fact');
        a.later(300, function () { a.draw('ss-w0 ss-w1 ss-w2'); });
      }, wait: 3000 },
      { line: [17, 18, 19, 20, 21, 22, 23], say: 'どんな質問も同じ形です。ファクトを必要なディメンションと結合し、グループ化します。カテゴリー別・地域別の売上は <b>4 行</b>になります。', run: function (a) {
        a.show('ss-res');
        if (!a.instant) { a.send('ss-dp', 'ss-res', 'category'); a.later(300, function () { a.send('ss-ds', 'ss-res', 'region'); }); }
      }, wait: 3200 },
      { line: 18, say: 'amount は<b>加算可能</b>です：4 グループの合計は ¥' + thousands(SS_GSUM) + 'で、6 件のファクト全体と同じです。単価はそうではありません。平均はとっても、合計はしません。', run: function (a) {
        a.add('ss-res', 'glow');
        a.set('ss-resl4', '✓ 合計 <b>¥' + thousands(SS_GSUM) + '</b> = 6 件のファクト全体');
      }, wait: 3200 },
      { line: [8, 24, 25], say: '12-04 から、大阪の店舗は新しい地域 <b>Central</b> の所属になります。<b>タイプ 2</b> の変更では古い行を閉じ、キー 3 を追加します。過去の売上はキー 1 のままなので、先週分は引き続き West として集計されます。', run: function (a) {
        a.rm('ss-res', 'glow');
        a.set('ss-dsl2', '<b>3</b>&nbsp;&nbsp; ' + pad('Osaka', 7) + ' <b>Central</b> <i>12-04 から</i>');
        a.add('ss-dsl2', 'den-a-new');
        a.text('ss-r0', 'West <i>12-03 まで</i>');
      }, wait: 4000 },
      { line: [2, 3], say: 'SQL トラックで学んだ完全に正規化されたテーブルではないのはなぜでしょうか？ 正規化はアプリの<b>書き込み</b>を守ります。スタースキーマは、分析のための<b>読み取り</b>をシンプルで高速にします。', run: function (a) {
        a.show('ss-nt');
        a.text('ss-ntt', 'アプリのテーブルは重複を避けて安全に更新できるようにし、スターはレポートのための結合を短く保ちます。');
      }, wait: 3800 },
      { line: [13, 14], say: '粒度を決め、メジャーはファクトに、言葉はディメンションに置く。', run: function (a) {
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
    level: 'mid', id: 'incremental-loads', title: '増分ロードとべき等性', pillar: '信頼性', file: 'incremental.py',
    tag: '前回の実行以降に変わったものだけをロードし（<b>ウォーターマーク</b>）、すべてのロードを<b>べき等</b>にします。2 回実行しても、1 回実行したときと同じテーブルにならなければなりません。',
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
      I('il-sr', 16, 14, '<span class="region-l">ソース · shop.db orders</span>', { w: 280, h: 244, cls: 'region hidden' }) +
      row('il-sh', 28, 40, 256, IL_COLS, ['id', 'amount', 'updated'], 'gray', true) +
      range(7).map(function (k) { return row('il-s' + k, 28, 66 + k * 26, 256, IL_COLS, ['–', '–', '–'], 'blue'); }).join('') +
      I('il-tr', 504, 14, '<span class="region-l">ターゲット · dw.db orders</span>', { w: 280, h: 362, cls: 'region hidden' }) +
      row('il-th', 516, 40, 256, IL_COLS, ['id', 'amount', 'updated'], 'gray', true) +
      range(11).map(function (k) { return row('il-t' + k, 516, 66 + k * 27, 256, IL_COLS, ['–', '–', '–'], 'green'); }).join('') +
      I('il-wm', 314, 40, '<div class="den-a-kpi"><small>ウォーターマーク</small>' + hl('il-wv', '—', '', 'b') + '</div>' + hl('il-ws', '&nbsp;', 'den-a-sub', 'div'),
        { w: 172, cls: 'card purple hidden' }) +
      I('il-run', 314, 136, hl('il-rt', '–'), { w: 172, cls: 'chip blue hidden den-a-cc' }) +
      note('il-nt', 314, 178, 172, '–', 'amber') +
      I('il-cnt', 16, 272, '<div class="hd">ターゲットの確認</div>' +
        '<div class="den-a-kv"><i>行数</i>' + hl('il-c0', '0', '', 'b') + '</div>' +
        '<div class="den-a-kv"><i>SUM(amount)</i>' + hl('il-c1', '0', '', 'b') + '</div>' +
        '<div class="den-a-kv"><i>source truth</i><b>' + IL_SRC1.length + ' 行 · ' + thousands(sumAmt(IL_SRC1)) + '</b></div>', { w: 280, cls: 'card gray hidden' }) +
      moral('il-moral', 398, '変わったものだけをロードし、2 回実行しても 1 回と同じにする'),
    steps: [
      { line: [1, 2], say: 'ShopCo の注文はショップのデータベースにあります。毎晩テーブル全体をコピーするのは、5 行なら問題ありませんが、5,000 万行では無理です。<b>変わった</b>ものだけをロードします。', run: function (a) {
        a.show('il-sr il-sh il-tr il-th il-wm');
        IL_SRC0.forEach(function (r, k) { cells(a, 'il-s' + k, ['<b>' + r[0] + '</b>', String(r[1]), r[2]]); a.later(100 * k, function () { a.show('il-s' + k); }); });
        a.text('il-ws', 'まだ何もロードしていない');
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 13, 14, 15, 16, 17, 18], say: '<b>実行 1</b>：ウォーターマークが空なので、すべての行が新規扱いです。5 行をロードし、見えた中で最新の <b>updated</b> 時刻を記録します：<b>' + IL_WM1 + '</b>.', run: function (a) {
        a.show('il-run'); a.set('il-rt', '実行 1 · 読み込み ' + IL_R1.length + ' / ' + IL_SRC0.length);
        ilTarget(a, IL_T1, function () { return 'green'; });
        a.set('il-wv', IL_WM1); a.text('il-ws', '実行 1 の後に保存');
        a.show('il-cnt'); ilCount(a, IL_T1, 'gray');
      }, wait: 3200 },
      { line: [15, 16], say: '日中に注文 <b>6</b> と <b>7</b> が届き、注文 <b>3</b> が編集されます（700 → 750）。変更のたびに、その行の <b>updated</b> 時刻が進みます。', run: function (a) {
        IL_SRC1.forEach(function (r, k) {
          cells(a, 'il-s' + k, ['<b>' + r[0] + '</b>', String(r[1]), r[2]]);
          tone(a, 'il-s' + k, r[0] === 3 ? 'amber' : r[0] > 5 ? 'green' : 'blue');
          a.show('il-s' + k);
        });
        a.flash('il-s2', 'changed');
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 18], say: '<b>実行 2</b> は updated &gt; ' + IL_WM1 + 'の行だけを要求します：ちょうど <b>' + IL_R2.length + '</b> 行（3、6、7）だけです。全件の行数は ' + IL_SRC1.length + '.', run: function (a) {
        ilSrc.forEach(function (id, k) {
          var hit = IL_R2.some(function (r) { return ilSrcIdx(r[0]) === k; });
          if (hit) a.add(id, 'glow'); else a.add(id, 'dim');
        });
        a.set('il-rt', '実行 2 · 読み込み ' + IL_R2.length + ' / ' + IL_SRC1.length);
      }, wait: 3000 },
      { line: 25, say: '<b>素朴な</b>ロードは単純な INSERT を行い、ウォーターマークは後で別のステップとして保存します。注文 3 がターゲットに<b>2 回</b>入りました。しかも、ウォーターマークを保存する前にジョブがクラッシュします。', run: function (a) {
        a.rm(ilSrc, 'glow dim');
        ilTarget(a, IL_N8, ilDupTone(IL_N8));
        tone(a, 'il-wm', 'red'); a.set('il-ws', '✗ クラッシュ：まだ ' + IL_WM1);
        ilCount(a, IL_N8, 'red');
        a.show('il-nt'); tone(a, 'il-nt', 'red'); a.text('il-ntt', '単純な INSERT：変更された行が 2 行目になる');
      }, wait: 3800 },
      { line: 25, say: 'スケジューラーがリトライします。ウォーターマークはまだ ' + IL_WM1 + 'のままなので、同じ 3 行が再び来ます：<b>' + IL_N11.length + ' 行</b>、合計 <b>' + thousands(sumAmt(IL_N11)) + '</b>。本来は ' + thousands(sumAmt(IL_OK)) + '。リトライのたびに悪化します。', run: function (a) {
        ilTarget(a, IL_N11, ilDupTone(IL_N11));
        a.set('il-rt', 'リトライ · 読み込み ' + IL_R2.length + ' 件を再度');
        ilCount(a, IL_N11, 'red');
        a.text('il-ntt', 'べき等でない：再実行のたびに行が増える');
      }, wait: 3800 },
      { line: [3, 4, 5, 6, 20], say: '修正 1：キーで <b>upsert</b> します。id が存在すればその場で更新し、なければ挿入します。同じ 3 行を 1 回ロードしても 10 回ロードしても：<b>' + IL_OK.length + ' 行、 ' + thousands(sumAmt(IL_OK)) + '</b>.', run: function (a) {
        ilTarget(a, IL_OK, function (r) { return r[0] === 3 ? 'amber' : 'green'; });
        ilCount(a, IL_OK, 'green');
        tone(a, 'il-nt', 'green'); a.text('il-ntt', 'upsert：同じキー → 同じ行');
      }, wait: 3600 },
      { line: [19, 21, 22, 23, 24, 26], say: '修正 2：データとウォーターマークを<b>1 つのトランザクション</b>で書き込みます。クラッシュしてもどちらも変わらないので、リトライは同じ作業をやり直すだけです。2 回実行 = 1 回実行：<b>べき等</b>です。', run: function (a) {
        tone(a, 'il-wm', 'green'); a.set('il-wv', IL_WM2); a.set('il-ws', 'データと一緒に保存');
        a.set('il-rt', '2 回実行 → 同じ結果');
        a.text('il-ntt', 'データ + ウォーターマークを一緒にコミット');
      }, wait: 4000 },
      { line: [16, 20, 26], say: 'ウォーターマーク以降を読み、キーで upsert し、両方を一緒にコミットする。', run: function (a) {
        a.show('il-moral');
      }, wait: 3600 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'orchestration': {
      facts: [
        ['DAG', '有向非巡回グラフ（Directed Acyclic Graph）：タスクがノード、「必要とする」関係がエッジで、ループはない'],
        ['トポロジカル順序', 'すべてのタスクが、それが必要とするタスクの後に来る順序。Python には <code>graphlib.TopologicalSorter</code> がある'],
        ['リトライ', '不安定なソースに備え、失敗したタスクを間隔を空けて数回再実行する（間隔は 1、2、4 分のように伸ばすことが多い）'],
        ['論理日付', '各実行は 1 つの期間（例：2026-12-01 の 1 日）を処理するので、再実行やバックフィルは特定の日を対象にできる']
      ],
      pitfalls: [
        'べき等でないタスクをリトライすること。リトライのたびに同じデータが再びロードされる恐れがあります。',
        'タスク内で実行の論理日付ではなく実時間の「今日」を使うこと。月曜日に再実行すると、日曜日の実行に月曜日のデータがロードされてしまいます。',
        'すべてを行う巨大な 1 つのタスク。失敗したとき、どの部分も単独でリトライや再実行ができません。'
      ],
      uses: [
        '多数のソースと依存する変換を持つ、データウェアハウスへの夜間ロード。',
        'バックフィル：バグ修正後に、過去の日付の範囲に対して DAG を再実行する。',
        '1 つのフローで種類の異なる処理を組み合わせる：抽出、SQL モデル、品質チェック、レポートの更新。'
      ],
      interview: [
        { q: '固定時刻の cron ジョブより DAG が優れているのはなぜですか？', a: 'cron は時計しか知りません。DAG は依存関係を知っているので、タスクは入力の準備ができたときに始まり、失敗するとそれに依存するタスクが止まり、再実行は失敗した地点から始められます。' },
        { q: 'タスクが失敗したとき、下流のタスクはどうなりますか？', a: 'スキップ（または upstream-failed）としてマークされ、実行されません。そのため、不完全なデータが公開されることはありません。修正後、失敗したタスクとその下流のタスクを再実行します。' },
        { q: 'DAG のすべてのタスクが保証すべきことは何ですか？', a: 'べき等性です。同じ論理日付で再実行しても同じ結果になることです。これにより、リトライ、再実行、バックフィルが安全になります。' }
      ]
    },

    'star-schema': {
      facts: [
        ['粒度', 'ファクトの 1 行が何を意味するか（注文明細 1 行、1 日の残高 1 件）。最初に決める'],
        ['ファクトテーブル', 'ディメンションへの外部キーと数値のメジャー。縦に長く細い'],
        ['ディメンションテーブル', 'サロゲートキーを持つ説明的な属性。短く横に広い'],
        ['SCD タイプ 1 と 2', 'タイプ 1 は古い値を上書きする（履歴は失われる）。タイプ 2 は有効期間付きの新しい行を追加する（履歴が残る）']
      ],
      pitfalls: [
        '1 つのファクトテーブルに粒度を混在させること（注文明細と注文合計）。合計すると二重計上になります。',
        '単価、比率、口座残高などの加算できないメジャーを、期間をまたいで合計すること。',
        'ソースシステムの ID をディメンションのキーに使うこと。ソースの変更や 2 つ目のソースで、すべての結合が壊れます。'
      ],
      uses: [
        'データウェアハウスでの売上、財務、プロダクトの分析。',
        'BI ツール：ドラッグ＆ドロップで、メジャーをディメンションの属性で切り分ける。',
        '多くのファクトテーブルで再利用される、共有の適合ディメンション（dim_date も dim_customer も 1 つだけ）。'
      ],
      interview: [
        { q: 'スタースキーマは、正規化されたアプリのスキーマとどう違いますか？', a: '正規化されたスキーマはデータの重複を避けて安全に更新できるようにするので、書き込みの多いアプリに向いています。スタースキーマはディメンションにある程度の重複を許し、分析クエリが少数の単純な結合だけで済むようにします。' },
        { q: 'サロゲートキーとは何で、なぜ使うのですか？', a: 'ディメンションの行に対してデータウェアハウスが採番する整数キーです。ソースの ID の変更からウェアハウスを切り離し、1 つの実体に複数のバージョン（SCD タイプ 2）を持たせられます。' },
        { q: 'SCD タイプ 2 はどんなときに使いますか？', a: 'レポートで履歴を当時のまま示す必要があるときです。たとえば、販売時点で店舗が所属していた地域ごとの売上です。' }
      ]
    },

    'incremental-loads': {
      facts: [
        ['ウォーターマーク', 'ロード済みの最大の変更マーカー（updated 時刻や増加する id）。次の実行はそれより大きい行だけを読む'],
        ['Upsert / MERGE', '新しいキーは挿入し、既存のキーは更新することを 1 つの文で行う。繰り返しロードしても行が重複しない'],
        ['べき等', '同じロードを 2 回実行しても、1 回実行したときと同じ結果になる'],
        ['パーティションの上書き', 'もう 1 つのべき等なパターン：その日のパーティションを削除してから再び挿入することを、1 つのトランザクションで行う']
      ],
      pitfalls: [
        '古い updated 時刻のまま遅れてコミットされた行は、ウォーターマークの下をすり抜けます。小さな重複ウィンドウを読み直し、重複は upsert で吸収します。',
        'ソースでの物理削除は、updated 時刻によるクエリには決して現れません。論理削除フラグか CDC（変更データキャプチャ）を使います。',
        'データのコミット前にウォーターマークを保存すること。クラッシュすると、その行は永久にスキップされます。'
      ],
      uses: [
        'アプリのデータベースにある、大きくてゆっくり変化するテーブルの夜間ロード。',
        '「この時点以降の変更」フィルターに対応した API からの毎時の同期。',
        'オーケストレーションされた DAG での、安全なリトライとバックフィル。'
      ],
      interview: [
        { q: 'データのロードにとって、べき等とはどういう意味で、なぜ重要なのですか？', a: '同じ入力で 2 回実行しても、ターゲットは 1 回実行したときとまったく同じになるということです。ジョブは失敗してリトライされるものなので、べき等でないロードは重複を生みます。' },
        { q: 'なぜウォーターマークをデータと同じトランザクションで保存するのですか？', a: 'クラッシュしても、両者がずれないようにするためです。両方が進むか、どちらも進まないかのどちらかになり、リトライは同じ行を再び読みます。' },
        { q: 'タイムスタンプのウォーターマークが見逃し得るものは何ですか？', a: '物理削除、アプリが updated 時刻を更新しない行、そしてより新しいタイムスタンプがすでに読まれた後にコミットされたトランザクションです。重複ウィンドウ、論理削除、CDC でこれらをカバーします。' }
      ]
    }
  });
})();
