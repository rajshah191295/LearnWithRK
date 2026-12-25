/* ERP Basics track — Foundations lessons (level 'core'): what ERP is, modules, master data vs transactions,
 * the one-database idea.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; notes are [key, text] pairs and steps find
 * their lines by key (keys are never translated), so Japanese stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * Numbers on stage come from fixed data below, with checks that throw if they drift.
 * Hoshi Cycle Co., Sakura Bike Shop, Tanaka Parts and every figure are fictional.
 * This file also defines window.TERP, the small helper kit the other level files of this track reuse
 * (core.js always loads first). CSS: core.css (every class and id prefixed terp-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ======================= helper kit (shared by the whole track) ======================= */
  var TONES = 'gray blue green red amber purple';
  var T = window.TERP = {
    I: I, svg: svg, wire: wire, TONES: TONES,
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    ids: function (p, n) { return T.range(n).map(function (k) { return p + k; }); },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    /* f('Stock {0} → {1}', 50, 30): one translatable sentence with numbered slots */
    f: function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, k) { return String(args[+k + 1]); }); },
    num: function (n) { return Math.round(n).toLocaleString('en-US'); },
    yen: function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(Math.round(n)).toLocaleString('en-US'); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="terp-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    fld: function (k, v, cls) { return '<div class="field' + (cls ? ' ' + cls : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; },
    kv: function (rows) { return '<div class="terp-kv">' + rows.map(function (r) { return '<i>' + r[0] + '</i><span>' + r[1] + '</span>'; }).join('') + '</div>'; },
    moral: function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral terp-moral hidden' }); },
    check: function (ok, name) { if (!ok) throw new Error('erp ' + name + ': data drifted'); },
    /* notes panel from [key, text] pairs; at('k1', 'k2') -> line index (or array) by key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0) throw new Error('erp ' + name + ': no note line ' + arguments[k]);
            out.push(i);
          }
          return out.length === 1 ? out[0] : out;
        }
      };
    },
    /* show exactly the ids in `on` (space separated string or array) among `all` */
    paint: function (a, all, on) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      var off = all.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(off);
      if (list.length) a.show(list);
    },
    /* draw exactly the wires in `on` among `all` */
    wires: function (a, all, on) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    },
    /* add class c to exactly the ids in `on` among `all` */
    mark: function (a, all, on, c) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
    },
    /* 'a b' or ['a', 'b c'] -> ['a', 'b', 'c'] */
    split: function (on) { return [].concat(on).join(' ').split(/\s+/).filter(Boolean); },
    /* a straight wire path between two points */
    line: function (x1, y1, x2, y2) { return 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2; }
  };
  var tone = T.tone, f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;

  var S = [];

  /* ======================= 1. What ERP is ======================= */
  var A_N = T.notes('what-is-erp', [
    ['h1', '# ERP · Enterprise Resource Planning'],
    ['d1', 'One system for the core work of a company:'],
    ['d2', 'sell, buy, make, store, pay, report'],
    ['s0', ''],
    ['h2', '# Before ERP: islands'],
    ['b1', '- Each team keeps its own sheet or tool'],
    ['b2', '- The same order is typed again and again'],
    ['b3', '- Copies drift; month-end numbers disagree'],
    ['s1', ''],
    ['h3', '# With ERP'],
    ['e1', '- One shared database behind every team'],
    ['e2', '- Enter data once, everyone sees the same record'],
    ['e3', '- Reports come straight from live data'],
    ['s2', ''],
    ['h4', '# Examples (not advice)'],
    ['v1', 'SAP S/4HANA, Oracle, Microsoft Dynamics 365, Odoo …'],
    ['v2', 'Big or small, the core idea is the same'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Enter once, share everywhere']
  ]);
  /* Hoshi Cycle: one month */
  var A_ORDERS = 1200, A_REKEY = 3, A_MIN = 2, A_PRICE = 48000, A_MISSING = 50;
  var A_HOURS = A_ORDERS * A_REKEY * A_MIN / 60;
  var A_SALES = A_ORDERS * A_PRICE, A_BOOKED = (A_ORDERS - A_MISSING) * A_PRICE, A_GAP = A_SALES - A_BOOKED;
  T.check(A_HOURS === 120 && A_SALES === 57600000 && A_BOOKED === 55200000 && A_GAP === 2400000, 'what-is-erp');
  /* [name, own tool, tone] */
  var A_DEPT = [['Sales', 'orders.xlsx', 'blue'], ['Warehouse', 'stock.xlsx', 'amber'], ['Purchasing', 'buying.xlsx', 'purple'], ['Accounting', 'ledger tool', 'green']];
  var A_POS = [[20, 34], [262, 34], [20, 262], [262, 262]];
  var A_D = T.ids('terp-a-d', 4), A_W = T.ids('terp-a-w', 4);
  var A_ALL = A_D.concat(['terp-a-db', 'terp-a-side', 'terp-a-rk', 'terp-a-moral']);
  /* dept card: mode 'silo' (own file), 'erp' (screen on the shared database); rec = record line; bad = qty wrong */
  var aCards = function (a, mode, recs, bad) {
    A_DEPT.forEach(function (d, k) {
      var tool = mode === 'erp' ? '<span class="chip blue">ERP screen</span>' : '<span class="chip">' + d[1] + '</span>';
      a.text('terp-a-d' + k, hd(d[0]) + '<div class="row">' + tool + '</div>' + (recs[k] ? fld('SO-5001', recs[k], bad === k ? 'terp-bad' : '') : ''));
      if (bad === k) a.add('terp-a-d' + k, 'terp-bad'); else a.rm('terp-a-d' + k, 'terp-bad');
    });
  };
  var A_DBX = 175, A_DBY = 168, A_DBW = 120, A_DBH = 92;
  var aWire = function (k) {
    var p = A_POS[k], cx = p[0] + 100, cy = p[1] + (k < 2 ? 100 : 0);
    var tx = A_DBX + (k % 2 ? A_DBW - 18 : 18), ty = A_DBY + (k < 2 ? 6 : A_DBH - 6);
    return T.line(cx, cy, tx, ty);
  };
  S.push({
    level: 'core', id: 'what-is-erp', title: 'What ERP Is', pillar: 'ERP', file: 'erp.md',
    tag: 'ERP replaces islands of spreadsheets with <b>one shared system</b>: enter data once, every team sees the same record.',
    code: A_N.code,
    html: svg(A_W.map(function (id, k) { return wire(id, aWire(k), {}); }).join('')) +
      A_DEPT.map(function (d, k) {
        return I('terp-a-d' + k, A_POS[k][0], A_POS[k][1], '', { w: 200, cls: 'card terp-card terp-dept ' + d[2] + ' hidden' });
      }).join('') +
      I('terp-a-db', A_DBX, A_DBY, '<b>ERP</b><small>one database</small>', { w: A_DBW, h: A_DBH, cls: 'terp-db hidden' }) +
      I('terp-a-rk', 20, 176, '', { w: 442, cls: 'terp-tag red hidden' }) +
      I('terp-a-side', 488, 34, '', { w: 292, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-a-moral', 0, 398, 800, 'Enter once, share everywhere'),
    steps: [
      { line: A_N.at('h1', 'd1', 'd2'), say: '<b>ERP</b> (Enterprise Resource Planning) is one system for the core work of a company. First, life <b>without</b> it.', run: function (a) {
        aCards(a, 'silo', [], -1);
        a.text('terp-a-side', hd('Hoshi Cycle Co.') + li('Makes city bikes in Osaka; ' + f('<b>{0}</b> orders a month.', num(A_ORDERS))) +
          li('Each team keeps <b>its own</b> spreadsheet or small tool.'));
        paint(a, A_ALL, A_D.concat('terp-a-side')); wires(a, A_W, '');
      }, wait: 3600 },
      { line: A_N.at('h2', 'b1'), say: 'Before ERP, every team is an <b>island</b>: Sales, Warehouse, Purchasing and Accounting each keep their own records.', run: function (a) {
        aCards(a, 'silo', ['20 bikes'], -1);
        a.text('terp-a-side', hd('A new order') + li('Sakura Bike Shop orders <b>20 bikes</b>. Sales types it into orders.xlsx.') +
          li('The other teams do not see it yet.'));
        paint(a, A_ALL, A_D.concat('terp-a-side')); wires(a, A_W, '');
        a.flash('terp-a-d0');
      }, wait: 3400 },
      { line: A_N.at('b2'), say: 'The same order is <b>typed again</b> by the warehouse, by purchasing and by accounting: three extra copies.', run: function (a) {
        aCards(a, 'silo', ['20 bikes', '20 bikes', '20 bikes', '20 bikes'], -1);
        a.text('terp-a-rk', f('{0} orders × {1} re-typings × {2} min = <b>{3} hours</b> a month', num(A_ORDERS), A_REKEY, A_MIN, A_HOURS));
        a.text('terp-a-side', hd('Re-keying') + li('Every hand-over is an e-mail or a printout, then typing.') +
          li(f('That costs <b>{0} hours</b> a month, and nobody adds any value.', A_HOURS)));
        paint(a, A_ALL, A_D.concat('terp-a-side terp-a-rk')); wires(a, A_W, '');
        a.send('terp-a-d0', 'terp-a-d1', 'SO-5001'); a.later(500, function () { a.send('terp-a-d0', 'terp-a-d2', 'SO-5001'); });
        a.later(1000, function () { a.send('terp-a-d0', 'terp-a-d3', 'SO-5001'); });
      }, wait: 3800 },
      { line: A_N.at('b3'), say: 'Copies <b>drift</b>. One typo (200 instead of 20) and the warehouse now prepares ten times too many bikes.', run: function (a) {
        aCards(a, 'silo', ['20 bikes', '200 bikes', '20 bikes', '20 bikes'], 1);
        a.text('terp-a-side', hd('Which copy is true?') + li('The warehouse copy says <b>200</b>. Sales says <b>20</b>.') +
          li('Nobody notices until the truck is loaded.', 'terp-no'));
        paint(a, A_ALL, A_D.concat('terp-a-side')); wires(a, A_W, '');
        a.flash('terp-a-d1');
      }, wait: 3600 },
      { line: A_N.at('b3'), say: f('At month-end the numbers disagree: Sales reports {0}, Accounting booked {1}. Someone spends days finding the {2} gap.', yen(A_SALES), yen(A_BOOKED), yen(A_GAP)), run: function (a) {
        aCards(a, 'silo', [], -1);
        a.text('terp-a-d0', hd('Sales') + '<div class="row"><span class="chip">orders.xlsx</span></div>' + fld('Revenue', yen(A_SALES)));
        a.text('terp-a-d3', hd('Accounting') + '<div class="row"><span class="chip">ledger tool</span></div>' + fld('Revenue', yen(A_BOOKED), 'terp-bad'));
        a.add('terp-a-d3', 'terp-bad');
        a.text('terp-a-side', hd('Month-end') + li(f('{0} orders never reached Accounting.', A_MISSING)) +
          li(f('Gap: <b>{0}</b>. Finding it takes days of checking sheets line by line.', yen(A_GAP)), 'terp-no'));
        paint(a, A_ALL, A_D.concat('terp-a-side')); wires(a, A_W, '');
      }, wait: 4000 },
      { line: A_N.at('h3', 'e1'), say: 'ERP puts <b>one shared database</b> behind every team. Each team gets its own screens, but the data lives in one place.', run: function (a) {
        aCards(a, 'erp', [], -1);
        a.text('terp-a-side', hd('One database') + li('Sales, Warehouse, Purchasing and Accounting become <b>modules</b> of one system.') +
          li('Each module shows the data its team needs.'));
        paint(a, A_ALL, A_D.concat('terp-a-side terp-a-db')); wires(a, A_W, A_W);
      }, wait: 3600 },
      { line: A_N.at('e2'), say: 'Sales enters the order <b>once</b>. The warehouse, purchasing and accounting all read that same record, with no re-typing.', run: function (a) {
        aCards(a, 'erp', ['20 bikes', '20 bikes', '20 bikes', '20 bikes'], -1);
        a.text('terp-a-side', hd('Enter once') + li('There is only one SO-5001, so it cannot disagree with itself.', 'terp-yes') +
          li(f('Re-keying time: {0} h → <b>0 h</b>.', A_HOURS), 'terp-yes'));
        paint(a, A_ALL, A_D.concat('terp-a-side terp-a-db')); wires(a, A_W, A_W);
        a.send('terp-a-d0', 'terp-a-db', 'SO-5001');
        a.later(700, function () { a.send('terp-a-db', 'terp-a-d1', 'SO-5001', 'ok'); a.send('terp-a-db', 'terp-a-d2', 'SO-5001', 'ok'); a.send('terp-a-db', 'terp-a-d3', 'SO-5001', 'ok'); });
      }, wait: 3800 },
      { line: A_N.at('e3'), say: 'Reports read the <b>live data</b>, so Sales and Accounting show the same revenue: the month-end gap disappears by design.', run: function (a) {
        aCards(a, 'erp', [], -1);
        a.text('terp-a-d0', hd('Sales') + '<div class="row"><span class="chip blue">ERP screen</span></div>' + fld('Revenue', yen(A_SALES), 'terp-good'));
        a.text('terp-a-d3', hd('Accounting') + '<div class="row"><span class="chip blue">ERP screen</span></div>' + fld('Revenue', yen(A_SALES), 'terp-good'));
        a.text('terp-a-side', hd('One version of the truth') + li('Both reports read the same posted invoices.') +
          li(f('Gap: {0} → <b>¥0</b>.', yen(A_GAP)), 'terp-yes'));
        paint(a, A_ALL, A_D.concat('terp-a-side terp-a-db')); wires(a, A_W, A_W);
      }, wait: 3800 },
      { line: A_N.at('h4', 'v1', 'v2', 'h5', 't1'), say: 'Many vendors sell ERP, for big groups and for small firms. Names differ, but the <b>core idea</b> is the same.', run: function (a) {
        aCards(a, 'erp', [], -1);
        a.text('terp-a-side', hd('Examples, not advice') +
          '<div class="terp-vend"><span class="chip">SAP S/4HANA</span><span class="chip">Oracle</span><span class="chip">Microsoft Dynamics 365</span><span class="chip">Odoo</span></div>' +
          li('Cloud (rented) or on-premises (run in your own data centre).') +
          li('This track stays <b>vendor-neutral</b>: the ideas carry over.'));
        paint(a, A_ALL, A_D.concat('terp-a-side terp-a-db terp-a-moral')); wires(a, A_W, A_W);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. ERP modules ======================= */
  var B_N = T.notes('erp-modules', [
    ['h1', '# ERP modules'],
    ['d1', 'A module = the screens and rules for one area'],
    ['s0', ''],
    ['h2', '# Common modules'],
    ['m1', 'Sales · quotes, orders, deliveries, invoices'],
    ['m2', 'Inventory · stock by item and location'],
    ['m3', 'Production · bills of material, work orders'],
    ['m4', 'Purchasing · suppliers, purchase orders'],
    ['m5', 'Finance · ledgers, payables, receivables'],
    ['m6', 'HR · people, time, payroll'],
    ['s1', ''],
    ['h3', '# One order, many modules'],
    ['o1', 'Sales → Inventory → Production → Purchasing'],
    ['o2', 'Every step also lands in Finance'],
    ['s2', ''],
    ['h4', '# Names differ by vendor'],
    ['n1', 'e.g. SAP: SD, MM, PP, FI, CO · others: Order Management, Procurement …'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Modules are windows onto one shared dataset']
  ]);
  /* the order: 50 bikes; stock 30 -> build 20; each bike needs 2 wheels; wheel stock 10 -> buy 30; 1.5 h per bike */
  var B_ORDER = 50, B_STOCK = 30, B_BUILD = B_ORDER - B_STOCK, B_WPB = 2, B_WNEED = B_BUILD * B_WPB, B_WSTOCK = 10, B_WBUY = B_WNEED - B_WSTOCK;
  var B_HPB = 1.5, B_HOURS = B_BUILD * B_HPB, B_PRICE = 48000, B_REV = B_ORDER * B_PRICE, B_WPRICE = 4000, B_WCOST = B_WBUY * B_WPRICE;
  T.check(B_BUILD === 20 && B_WNEED === 40 && B_WBUY === 30 && B_HOURS === 30 && B_REV === 2400000 && B_WCOST === 120000, 'erp-modules');
  /* [name, holds, tone] */
  var B_MOD = [['Sales', 'orders, invoices', 'blue'], ['Inventory', 'stock by place', 'amber'], ['Production', 'BOMs, work orders', 'purple'],
    ['Purchasing', 'suppliers, POs', 'red'], ['Finance', 'ledgers, AR, AP', 'green'], ['HR', 'people, time, pay', 'gray']];
  var B_C = { x: 228, y: 222 }, B_RX = 168, B_RY = 150, B_BW = 150, B_BH = 56;
  var B_BOX = B_MOD.map(function (m, k) {
    var t = (-90 + 60 * k) * Math.PI / 180;
    return { x: Math.round(B_C.x + B_RX * Math.cos(t) - B_BW / 2), y: Math.round(B_C.y + B_RY * Math.sin(t) - B_BH / 2) };
  });
  var B_M = T.ids('terp-b-m', 6), B_W = T.ids('terp-b-w', 6);
  var B_ALL = B_M.concat(['terp-b-core', 'terp-b-side', 'terp-b-moral']);
  var bNodes = function (a, on, sub) {
    B_MOD.forEach(function (m, k) { a.text('terp-b-m' + k, '<b>' + m[0] + '</b><small>' + ((sub && sub[k]) || m[1]) + '</small>'); });
    mark(a, B_M, on.map(function (k) { return 'terp-b-m' + k; }), 'terp-on');
  };
  var bBase = function (a, on, sub, side) {
    bNodes(a, on, sub); a.text('terp-b-side', side);
    paint(a, B_ALL, B_M.concat('terp-b-core terp-b-side')); wires(a, B_W, B_W);
  };
  S.push({
    level: 'core', id: 'erp-modules', title: 'ERP Modules', pillar: 'Modules', file: 'modules.md',
    tag: 'Sales, inventory, production, purchasing, finance and HR are <b>modules</b>: different screens on the same data.',
    code: B_N.code,
    html: svg(B_BOX.map(function (b, k) { return wire('terp-b-w' + k, T.line(B_C.x, B_C.y, b.x + B_BW / 2, b.y + B_BH / 2), { cls: 'dashed' }); }).join('')) +
      B_MOD.map(function (m, k) { return I('terp-b-m' + k, B_BOX[k].x, B_BOX[k].y, '', { w: B_BW, h: B_BH, cls: 'terp-node ' + m[2] + ' hidden' }); }).join('') +
      I('terp-b-core', B_C.x - 60, B_C.y - 40, '<b>Shared data</b><small>one database</small>', { w: 120, h: 80, cls: 'terp-db hidden' }) +
      I('terp-b-side', 470, 40, '', { w: 310, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-b-moral', 0, 400, 800, 'Modules are windows onto one shared dataset'),
    steps: [
      { line: B_N.at('h1', 'd1'), say: 'A <b>module</b> is the set of screens, rules and data for one business area. All modules share one database.', run: function (a) {
        bBase(a, [], null, hd('Modules') + li('Each team works mostly in <b>its</b> module.') + li('Underneath, all modules read and write the <b>same tables</b>.'));
      }, wait: 3400 },
      { line: B_N.at('h2', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6'), say: 'The common ones: <b>Sales, Inventory, Production, Purchasing, Finance and HR</b>. Let us follow one order through them.', run: function (a) {
        bBase(a, [0, 1, 2, 3, 4, 5], null, hd('Six common modules') + li('Not every company uses all of them: a trading company may have no Production.') +
          li('Many firms start with Finance + Sales + Purchasing + Inventory.'));
      }, wait: 3600 },
      { line: B_N.at('h3', 'o1', 'm1'), say: f('<b>Sales</b>: Sakura Bike Shop orders {0} bikes. The order is saved once, in the shared database.', B_ORDER), run: function (a) {
        bBase(a, [0], [f('order: {0} bikes', B_ORDER)], hd('1 · Sales') + li(f('Sales order SO-5002: <b>{0} × City Bike C1</b> at {1}.', B_ORDER, yen(B_PRICE))) +
          li(f('Order value: <b>{0}</b>.', yen(B_REV))));
        a.flash('terp-b-m0');
      }, wait: 3400 },
      { line: B_N.at('m2'), say: f('<b>Inventory</b> checks stock: only {0} bikes are free, so {1} are missing.', B_STOCK, B_BUILD), run: function (a) {
        bBase(a, [0, 1], [f('order: {0} bikes', B_ORDER), f('free: {0} · short {1}', B_STOCK, B_BUILD)], hd('2 · Inventory') +
          li(f('{0} bikes can ship today.', B_STOCK)) + li(f('<b>{0}</b> must be built first.', B_BUILD), 'terp-no'));
        a.send('terp-b-m0', 'terp-b-m1', f('{0} bikes?', B_ORDER));
      }, wait: 3400 },
      { line: B_N.at('m3'), say: f('<b>Production</b> plans a work order for {0} bikes. The bill of material says each bike needs {1} wheels: {2} wheels in total.', B_BUILD, B_WPB, B_WNEED), run: function (a) {
        bBase(a, [1, 2], [null, f('free: {0} · short {1}', B_STOCK, B_BUILD), f('build {0} · {1} wheels', B_BUILD, B_WNEED)], hd('3 · Production') +
          li(f('Work order for <b>{0} bikes</b>.', B_BUILD)) + li(f('<b>Bill of material</b> (BOM): the parts list. {0} bikes × {1} wheels = <b>{2}</b>.', B_BUILD, B_WPB, B_WNEED)));
        a.send('terp-b-m1', 'terp-b-m2', f('build {0}', B_BUILD));
      }, wait: 3800 },
      { line: B_N.at('m4'), say: f('<b>Purchasing</b> sees {0} wheels in stock, so it orders {1} from Tanaka Parts.', B_WSTOCK, B_WBUY), run: function (a) {
        bBase(a, [2, 3], [null, null, f('build {0} · {1} wheels', B_BUILD, B_WNEED), f('PO: {0} wheels', B_WBUY)], hd('4 · Purchasing') +
          li(f('Need {0} wheels, have {1}: buy <b>{2}</b>.', B_WNEED, B_WSTOCK, B_WBUY)) + li(f('Purchase order to Tanaka Parts: {0} × {1} = <b>{2}</b>.', B_WBUY, yen(B_WPRICE), yen(B_WCOST))));
        a.send('terp-b-m2', 'terp-b-m3', f('{0} wheels', B_WNEED));
      }, wait: 3600 },
      { line: B_N.at('o2', 'm5', 'm6'), say: 'Every step also lands in <b>Finance</b>: what we owe the supplier, the value of stock, and later the revenue. HR adds the assembly hours.', run: function (a) {
        bBase(a, [4, 5], [null, null, null, null, 'AP, stock, revenue', f('{0} h assembly', B_HOURS)], hd('5 · Finance and HR') +
          li(f('<b>Payable</b> to Tanaka Parts: {0}.', yen(B_WCOST))) + li(f('<b>Revenue</b> when we invoice: {0}.', yen(B_REV))) +
          li(f('HR: {0} bikes × {1} h = <b>{2} h</b> of labour cost on the work order.', B_BUILD, B_HPB, B_HOURS)));
        a.send('terp-b-m3', 'terp-b-m4', yen(B_WCOST)); a.later(500, function () { a.send('terp-b-m0', 'terp-b-m4', yen(B_REV)); });
        a.later(900, function () { a.send('terp-b-m5', 'terp-b-m2', f('{0} h', B_HOURS)); });
      }, wait: 4000 },
      { line: B_N.at('h4', 'n1'), say: 'Vendors <b>name modules differently</b>, for example SAP uses short codes such as SD, MM and FI. The areas underneath are the same.', run: function (a) {
        bBase(a, [], ['SD', 'MM / WM', 'PP', 'MM', 'FI / CO', 'HCM'], hd('Same areas, other names') + li('SAP-style codes are shown on the modules as an example.') +
          li('Others say Order Management, Procurement, Financials …') + li('Learn the <b>process</b>; the labels follow.'));
      }, wait: 3800 },
      { line: B_N.at('h5', 't1'), say: 'So modules are <b>windows onto one dataset</b>. One customer order touched six modules without being typed twice.', run: function (a) {
        bNodes(a, [0, 1, 2, 3, 4, 5], null);
        a.text('terp-b-side', hd('One order, six modules') + li(f('{0} bikes sold, {1} built, {2} wheels bought, {3} h worked.', B_ORDER, B_BUILD, B_WBUY, B_HOURS)) +
          li('Typed once, in Sales. Everything else followed from shared data.', 'terp-yes'));
        paint(a, B_ALL, B_M.concat('terp-b-core terp-b-side terp-b-moral')); wires(a, B_W, B_W);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Master data vs transactions ======================= */
  var C_N = T.notes('master-vs-transaction', [
    ['h1', '# Master data'],
    ['m1', 'Things the business deals with again and again'],
    ['m2', 'customers, materials (items), suppliers, accounts'],
    ['m3', '- Changes rarely; reused by many documents'],
    ['s0', ''],
    ['h2', '# Transaction data'],
    ['t1', 'Events: orders, deliveries, invoices, payments'],
    ['t2', '- Many per day; each has a date and a number'],
    ['t3', '- Points to master data by ID, does not copy it'],
    ['t4', '- Posted documents are not edited: reverse them'],
    ['s1', ''],
    ['h3', '# Why the split matters'],
    ['w1', '- Fix the address once, every new order uses it'],
    ['w2', '- A wrong price in the master is wrong everywhere'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['k1', 'Master data is typed once and used thousands of times']
  ]);
  var C_PRICE = 48000, C_BAD = 4800, C_QTY = 20, C_ORDERS = 240;
  var C_VAL = C_QTY * C_PRICE, C_BADVAL = C_QTY * C_BAD, C_LOSS = C_VAL - C_BADVAL;
  T.check(C_VAL === 960000 && C_BADVAL === 96000 && C_LOSS === 864000, 'master-vs-transaction');
  /* master cards: [id suffix, title, rows, tone] */
  var C_MS = [
    ['c', 'Customer C-100', [['Name', 'Sakura Bike Shop'], ['Terms', 'Net 30'], ['Credit limit', yen(5000000)]], 'blue'],
    ['m', 'Material M-200', [['Name', 'City Bike C1'], ['Unit', 'piece'], ['Price', yen(C_PRICE)]], 'amber'],
    ['v', 'Supplier V-300', [['Name', 'Tanaka Parts'], ['Terms', 'Net 60'], ['Bank', '••• 4417']], 'purple']
  ];
  var cMaster = function (a, k, priceBad) {
    var m = C_MS[k], rows = m[2].slice();
    if (k === 1 && priceBad) rows[2] = ['Price', '<b class="terp-bad">' + yen(C_BAD) + '</b>'];
    a.text('terp-c-' + m[0], hd(m[1]) + kv(rows));
  };
  var C_MID = ['terp-c-c', 'terp-c-m', 'terp-c-v'];
  var C_DOCS = T.ids('terp-c-o', 3), C_W = ['terp-c-w0', 'terp-c-w1'];
  var C_ALL = C_MID.concat(C_DOCS, ['terp-c-tbl', 'terp-c-side', 'terp-c-stack', 'terp-c-moral']);
  var C_MY = [30, 152, 274];
  var cDoc = function (a, bad) {
    a.text('terp-c-o0', '<b>Sales order SO-5001</b>' + kv([['Customer', 'C-100'], ['Material', 'M-200'], ['Qty', C_QTY],
      ['Value', bad ? '<b class="terp-bad">' + yen(C_BADVAL) + '</b>' : yen(C_VAL)]]));
    if (bad) a.add('terp-c-o0', 'terp-bad'); else a.rm('terp-c-o0', 'terp-bad');
  };
  var cBase = function (a, priceBad) { if (!priceBad) a.rm('terp-c-m', 'terp-bad'); C_MS.forEach(function (m, k) { cMaster(a, k, priceBad); }); cDoc(a, priceBad); };
  S.push({
    level: 'core', id: 'master-vs-transaction', title: 'Master Data vs Transactions', pillar: 'Data', file: 'data.md',
    tag: '<b>Master data</b> (customers, items, suppliers) is typed once; <b>transactions</b> (orders, invoices) point to it thousands of times.',
    code: C_N.code,
    html: svg(wire('terp-c-w0', T.line(268, 300, 238, 80), {}) + wire('terp-c-w1', T.line(268, 318, 238, 200), {})) +
      C_MS.map(function (m, k) { return I('terp-c-' + m[0], 20, C_MY[k], '', { w: 218, cls: 'card terp-card ' + m[3] + ' hidden' }); }).join('') +
      I('terp-c-o0', 268, 262, '', { w: 190, cls: 'terp-doc blue terp-front hidden' }) +
      I('terp-c-o1', 278, 252, '<b>SO-5002</b>', { w: 190, h: 120, cls: 'terp-doc gray hidden' }) +
      I('terp-c-o2', 288, 242, '<b>SO-5003</b>', { w: 190, h: 120, cls: 'terp-doc gray hidden' }) +
      I('terp-c-stack', 268, 30, '', { w: 190, cls: 'terp-tag blue hidden' }) +
      I('terp-c-tbl', 20, 30, '', { w: 440, cls: 'card gray terp-card hidden' }) +
      I('terp-c-side', 488, 30, '', { w: 292, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-c-moral', 0, 400, 800, 'Typed once, used thousands of times'),
    steps: [
      { line: C_N.at('h1', 'm1', 'm2'), say: '<b>Master data</b> describes the things a company deals with again and again. First, the <b>customer</b> master.', run: function (a) {
        cBase(a, false);
        a.text('terp-c-side', hd('Customer master') + li('Who they are, where to deliver, how long they have to pay (<b>terms</b>), how much credit we allow.') +
          li('Entered once, when the customer is opened.'));
        paint(a, C_ALL, 'terp-c-c terp-c-side'); wires(a, C_W, '');
      }, wait: 3600 },
      { line: C_N.at('m2', 'm3'), say: 'The <b>material</b> master (the item) and the <b>supplier</b> master complete the picture. They change rarely.', run: function (a) {
        cBase(a, false);
        a.text('terp-c-side', hd('Material and supplier') + li('<b>Material</b>: name, unit of measure, sales price, and more (weight, cost, tax class).') +
          li('<b>Supplier</b>: who we buy from and how we pay them.') + li('A big firm has thousands of each.'));
        paint(a, C_ALL, C_MID.concat('terp-c-side')); wires(a, C_W, '');
      }, wait: 3600 },
      { line: C_N.at('h2', 't1', 't2'), say: '<b>Transaction data</b> records events: an order, a delivery, an invoice, a payment. Each has a number and a date.', run: function (a) {
        cBase(a, false);
        a.text('terp-c-side', hd('A transaction') + li('Sales order <b>SO-5001</b>, dated 2 June.') + li('Many per day; they pile up fast.'));
        paint(a, C_ALL, C_MID.concat('terp-c-o0 terp-c-side')); wires(a, C_W, '');
        a.flash('terp-c-o0');
      }, wait: 3400 },
      { line: C_N.at('t3'), say: f('The order stores only <b>IDs</b> (C-100, M-200) and a quantity. Price comes from the material master: {0} × {1} = {2}.', C_QTY, yen(C_PRICE), yen(C_VAL)), run: function (a) {
        cBase(a, false);
        a.text('terp-c-side', hd('Pointers, not copies') + li('The order points to C-100 and M-200.') +
          li(f('Value = {0} × {1} = <b>{2}</b>.', C_QTY, yen(C_PRICE), yen(C_VAL))) + li('Terms and address come from the customer master.'));
        paint(a, C_ALL, C_MID.concat('terp-c-o0 terp-c-side')); wires(a, C_W, 'terp-c-w0 terp-c-w1');
      }, wait: 3800 },
      { line: C_N.at('t2', 'm3'), say: f('Over a year, <b>{0} orders</b> point to the same customer record. One master, many transactions.', C_ORDERS), run: function (a) {
        cBase(a, false);
        a.text('terp-c-stack', f('<b>{0}</b> orders this year → C-100', C_ORDERS));
        a.text('terp-c-side', hd('One to many') + li(f('1 customer record, {0} orders.', C_ORDERS)) + li('Supplier V-300 is used by purchase orders the same way.'));
        paint(a, C_ALL, C_MID.concat(C_DOCS, ['terp-c-stack', 'terp-c-side'])); wires(a, C_W, C_W);
      }, wait: 3600 },
      { line: C_N.at('m3', 't2', 't4'), say: 'They behave differently: masters are <b>maintained</b>; posted transactions are <b>never edited</b>, only reversed by a new document.', run: function (a) {
        a.text('terp-c-tbl', hd('Master vs transaction') +
          '<div class="terp-kv" style="grid-template-columns:1.1fr 1fr 1fr"><i></i><span><b>Master</b></span><span><b>Transaction</b></span>' +
          '<i>Example</i><span>Customer C-100</span><span>Order SO-5001</span>' +
          '<i>Volume</i><span>thousands</span><span>millions</span>' +
          '<i>Changes</i><span>rarely, by owners</span><span>new ones daily</span>' +
          '<i>Fix a mistake</i><span>edit + log</span><span>reverse, re-post</span>' +
          '<i>Owner</i><span>data team</span><span>process users</span></div>');
        a.text('terp-c-side', hd('Why never edit?') + li('Posted documents are the <b>audit trail</b>. A correction is a new, visible document.') +
          li('Masters keep a <b>change log</b>: who changed what, when.'));
        paint(a, C_ALL, 'terp-c-tbl terp-c-side'); wires(a, C_W, '');
      }, wait: 4200 },
      { line: C_N.at('h3', 'w1'), say: 'The split pays off: Sakura moves shop, we fix the <b>address once</b>, and every new order and delivery uses it.', run: function (a) {
        cBase(a, false);
        a.text('terp-c-c', hd('Customer C-100') + kv([['Name', 'Sakura Bike Shop'], ['Address', '<b>new: Kita-ku</b>'], ['Terms', 'Net 30']]));
        a.text('terp-c-side', hd('One change, everywhere') + li('No hunting through 240 orders.', 'terp-yes') +
          li('Old, posted documents keep the old address: history stays true.'));
        paint(a, C_ALL, C_MID.concat('terp-c-o0 terp-c-side')); wires(a, C_W, 'terp-c-w0 terp-c-w1');
        a.flash('terp-c-c');
      }, wait: 3800 },
      { line: C_N.at('w2'), say: f('The danger is the same multiplier: someone types the price as {0} instead of {1}. Every new order is now wrong by a factor of ten.', yen(C_BAD), yen(C_PRICE)), run: function (a) {
        cBase(a, true);
        a.add('terp-c-m', 'terp-bad');
        a.text('terp-c-side', hd('Bad master data multiplies') + li(f('SO-5001 is billed at <b>{0}</b> instead of {1}.', yen(C_BADVAL), yen(C_VAL)), 'terp-no') +
          li(f('Lost on this order alone: <b>{0}</b>.', yen(C_LOSS)), 'terp-no') + li('That is why masters get owners, approvals and checks.'));
        paint(a, C_ALL, C_MID.concat('terp-c-o0 terp-c-side')); wires(a, C_W, 'terp-c-w0 terp-c-w1');
        a.flash('terp-c-m');
      }, wait: 4000 },
      { line: C_N.at('h4', 'k1'), say: 'Master data is <b>typed once and used thousands of times</b>, so its quality multiplies, for good or for bad.', run: function (a) {
        cBase(a, false); a.rm('terp-c-m', 'terp-bad');
        a.text('terp-c-stack', f('<b>{0}</b> orders this year → C-100', C_ORDERS));
        a.text('terp-c-side', hd('Remember') + li('<b>Master</b>: who and what. <b>Transaction</b>: what happened, when.') +
          li('Clean masters = clean orders, invoices and reports.', 'terp-yes'));
        paint(a, C_ALL, C_MID.concat(C_DOCS, ['terp-c-stack', 'terp-c-side', 'terp-c-moral'])); wires(a, C_W, C_W);
        a.rm('terp-c-m', 'terp-bad');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. The one-database idea ======================= */
  var D_N = T.notes('one-database', [
    ['h1', '# One event, one database'],
    ['e1', 'Warehouse posts the delivery of SO-5001'],
    ['s0', ''],
    ['h2', '# What updates at the same moment'],
    ['u1', '- Stock: on hand goes down'],
    ['u2', '- Finance: inventory value down, cost of sales up'],
    ['u3', '- Sales: order status = delivered, ready to bill'],
    ['u4', '- Planning: free stock for the next customer'],
    ['s1', ''],
    ['h3', '# All or nothing'],
    ['a1', 'One database transaction: if any part fails,'],
    ['a2', 'nothing is saved, so no half-posted delivery'],
    ['s2', ''],
    ['h4', '# Without one database'],
    ['b1', 'Separate systems synced by nightly batch:'],
    ['b2', 'numbers stay stale for hours, and syncs fail'],
    ['s3', ''],
    ['h5', '# The price'],
    ['p1', 'Tight links: a bad change ripples everywhere'],
    ['p2', 'So ERP needs governance and careful testing'],
    ['s4', ''],
    ['h6', '# Takeaway'],
    ['k1', 'One event updates every view at once']
  ]);
  var D_QTY = 20, D_ON = 50, D_AFTER = D_ON - D_QTY, D_COST = 30000, D_VAL = D_QTY * D_COST, D_INV0 = D_ON * D_COST, D_INV1 = D_AFTER * D_COST;
  var D_BATCH = 2, D_POST = 8, D_STALE = 24 - D_POST + D_BATCH;
  T.check(D_AFTER === 30 && D_VAL === 600000 && D_INV0 === 1500000 && D_INV1 === 900000 && D_STALE === 18, 'one-database');
  /* table cards on the right: [id, title, tone] */
  var D_TB = [['terp-d-t0', 'Stock', 'amber'], ['terp-d-t1', 'Finance', 'green'], ['terp-d-t2', 'Sales order', 'blue'], ['terp-d-t3', 'Planning', 'purple']];
  var D_TY = [14, 96, 214, 298];
  var D_T = D_TB.map(function (t) { return t[0]; }), D_W = T.ids('terp-d-w', 4);
  var D_ALL = D_T.concat(['terp-d-ev', 'terp-d-db', 'terp-d-side', 'terp-d-x', 'terp-d-moral']);
  /* state: 0 = before, 1 = after; fail = show rollback */
  var dTables = function (a, st, on) {
    var after = st === 1;
    a.text('terp-d-t0', hd('Stock · City Bike C1') + fld('On hand', after ? '<b>' + D_AFTER + '</b>' : D_ON, after ? 'terp-good' : ''));
    a.text('terp-d-t1', hd('Finance · ledger') + fld('Inventory', after ? yen(D_INV1) : yen(D_INV0), after ? 'terp-good' : '') +
      (after ? fld('Cost of sales', '+' + yen(D_VAL), 'terp-good') : ''));
    a.text('terp-d-t2', hd('Sales order SO-5001') + fld('Status', after ? 'delivered · to bill' : 'open', after ? 'terp-good' : ''));
    a.text('terp-d-t3', hd('Planning') + fld('Free to promise', after ? D_AFTER : D_ON, after ? 'terp-good' : ''));
    mark(a, D_T, on || [], 'terp-on');
  };
  S.push({
    level: 'core', id: 'one-database', title: 'One Event, One Database', pillar: 'Integration', file: 'one-db.md',
    tag: 'In ERP one business event, such as a delivery, updates <b>stock, finance, sales and planning at the same moment</b>.',
    code: D_N.code,
    html: svg(D_TY.map(function (y, k) { return wire('terp-d-w' + k, T.line(338, 210, 470, y + 34), {}); }).join('')) +
      I('terp-d-ev', 20, 150, '', { w: 190, cls: 'terp-doc amber hidden' }) +
      I('terp-d-db', 232, 160, '<b>ERP</b><small>one database</small>', { w: 110, h: 96, cls: 'terp-db hidden' }) +
      D_TB.map(function (t, k) { return I(t[0], 470, D_TY[k], '', { w: 310, cls: 'card terp-card terp-node-l ' + t[2] + ' hidden' }); }).join('') +
      I('terp-d-x', 20, 290, '', { w: 300, cls: 'terp-tag red hidden' }) +
      I('terp-d-side', 20, 22, '', { w: 300, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-d-moral', 0, 404, 800, 'One event updates every view at once'),
    steps: [
      { line: D_N.at('h1', 'e1'), say: f('The warehouse ships SO-5001: <b>{0} bikes</b>. In ERP that is one posting: a goods issue for a delivery.', D_QTY), run: function (a) {
        a.text('terp-d-ev', '<b>Post delivery</b>' + kv([['Order', 'SO-5001'], ['Qty', D_QTY], ['Item', 'City Bike C1']]));
        dTables(a, 0);
        paint(a, D_ALL, 'terp-d-ev terp-d-db'); wires(a, D_W, '');
      }, wait: 3200 },
      { line: D_N.at('h2', 'u1'), say: f('<b>Stock</b> drops from {0} to {1} the moment the posting is saved.', D_ON, D_AFTER), run: function (a) {
        a.text('terp-d-ev', '<b>Post delivery</b>' + kv([['Order', 'SO-5001'], ['Qty', D_QTY], ['Item', 'City Bike C1']]));
        dTables(a, 1, ['terp-d-t0']);
        paint(a, D_ALL, 'terp-d-ev terp-d-db terp-d-t0'); wires(a, D_W, 'terp-d-w0');
        a.send('terp-d-ev', 'terp-d-db', 'SO-5001'); a.later(600, function () { a.send('terp-d-db', 'terp-d-t0', '−' + D_QTY); });
      }, wait: 3400 },
      { line: D_N.at('u2'), say: f('<b>Finance</b> sees it too: inventory value falls by {0} ({1} × {2} cost) and cost of sales rises by the same amount.', yen(D_VAL), D_QTY, yen(D_COST)), run: function (a) {
        a.text('terp-d-ev', '<b>Post delivery</b>' + kv([['Order', 'SO-5001'], ['Qty', D_QTY], ['Item', 'City Bike C1']]));
        dTables(a, 1, ['terp-d-t1']);
        paint(a, D_ALL, 'terp-d-ev terp-d-db terp-d-t0 terp-d-t1'); wires(a, D_W, 'terp-d-w0 terp-d-w1');
        a.send('terp-d-db', 'terp-d-t1', yen(D_VAL));
      }, wait: 3800 },
      { line: D_N.at('u3', 'u4'), say: 'The <b>sales order</b> shows "delivered, ready to bill", and <b>planning</b> knows only 30 bikes are free for the next customer.', run: function (a) {
        a.text('terp-d-ev', '<b>Post delivery</b>' + kv([['Order', 'SO-5001'], ['Qty', D_QTY], ['Item', 'City Bike C1']]));
        dTables(a, 1, ['terp-d-t2', 'terp-d-t3']);
        paint(a, D_ALL, ['terp-d-ev', 'terp-d-db'].concat(D_T)); wires(a, D_W, D_W);
        a.send('terp-d-db', 'terp-d-t2', 'delivered'); a.later(400, function () { a.send('terp-d-db', 'terp-d-t3', String(D_AFTER)); });
      }, wait: 3800 },
      { line: D_N.at('h2', 'u1', 'u2', 'u3', 'u4'), say: 'Four views, <b>one posting</b>, no interfaces, no waiting. Everyone sees the same numbers at the same time.', run: function (a) {
        a.text('terp-d-ev', '<b>Post delivery</b>' + kv([['Order', 'SO-5001'], ['Qty', D_QTY], ['Item', 'City Bike C1']]));
        dTables(a, 1, D_T);
        paint(a, D_ALL, ['terp-d-ev', 'terp-d-db'].concat(D_T)); wires(a, D_W, D_W);
      }, wait: 3400 },
      { line: D_N.at('h3', 'a1', 'a2'), say: 'It is <b>all or nothing</b>: if the finance part fails (say the period is closed), the stock change is undone too.', run: function (a) {
        a.text('terp-d-ev', '<b>Post delivery</b>' + kv([['Order', 'SO-5001'], ['Qty', D_QTY], ['Item', 'City Bike C1']]));
        dTables(a, 0);
        a.text('terp-d-x', '✗ Finance: period closed → whole posting rolled back');
        paint(a, D_ALL, ['terp-d-ev', 'terp-d-db', 'terp-d-x'].concat(D_T)); wires(a, D_W, D_W);
        a.flash('terp-d-x');
      }, wait: 4000 },
      { line: D_N.at('h4', 'b1', 'b2'), say: f('Without one database, separate systems sync in a <b>nightly batch</b>. A delivery posted at {0}:00 reaches finance at {1}:00 next day: {2} hours stale.', D_POST, D_BATCH, D_STALE), run: function (a) {
        a.text('terp-d-side', hd('Separate systems') + li(f('Delivery posted at <b>{0}:00</b>; the batch to finance runs at <b>0{1}:00</b>.', D_POST, D_BATCH)) +
          li(f('For <b>{0} hours</b>, stock and finance disagree.', D_STALE), 'terp-no') + li('And when a batch fails, someone must find and re-send it.', 'terp-no'));
        dTables(a, 1, []);
        paint(a, D_ALL, ['terp-d-side'].concat(D_T)); wires(a, D_W, '');
      }, wait: 4200 },
      { line: D_N.at('h5', 'p1', 'p2'), say: 'The price of tight links: a <b>bad change</b> (a wrong setting, a buggy add-on) also ripples everywhere. ERP needs governance and testing.', run: function (a) {
        a.text('terp-d-side', hd('The price of integration') + li('One wrong account setting → every delivery posts to the wrong account.', 'terp-no') +
          li('So changes go through owners, a test system and approval.') + li('Later lessons: configuration, testing and cut-over.'));
        dTables(a, 1, []);
        paint(a, D_ALL, ['terp-d-side'].concat(D_T)); wires(a, D_W, '');
      }, wait: 4000 },
      { line: D_N.at('h6', 'k1'), say: 'The core of ERP: <b>one event updates every view at once</b>, in one database, all or nothing.', run: function (a) {
        a.text('terp-d-ev', '<b>Post delivery</b>' + kv([['Order', 'SO-5001'], ['Qty', D_QTY], ['Item', 'City Bike C1']]));
        dTables(a, 1, D_T);
        paint(a, D_ALL, ['terp-d-ev', 'terp-d-db', 'terp-d-moral'].concat(D_T)); wires(a, D_W, D_W);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-erp': {
      facts: [['ERP', 'Enterprise Resource Planning: one integrated system for core business processes'], ['Module', 'The part of an ERP for one area, such as sales or finance'],
        ['Single source of truth', 'One agreed copy of each record that every team reads'], ['Re-keying', 'Typing data that already exists in another system']],
      pitfalls: ['Treating ERP as an IT project only: it changes how every team works.', 'Keeping the old spreadsheets "just in case", so two truths live on.',
        'Expecting ERP to fix a broken process: it makes a broken process faster.'],
      uses: ['A manufacturer replaces 15 departmental tools with one ERP.', 'A growing start-up moves from accounting software to a small cloud ERP when it adds a warehouse.'],
      interview: [{ q: 'In one sentence, what problem does ERP solve?', a: 'It removes data silos: every department works on one shared database, so data is entered once and reports agree.' },
        { q: 'Name two signs a company has outgrown spreadsheets.', a: 'The same data is retyped between teams, and month-end numbers from different teams do not match without manual reconciliation.' }]
    },
    'erp-modules': {
      facts: [['Sales (SD / order management)', 'Quotes, orders, deliveries, billing'], ['Purchasing (MM / procurement)', 'Requisitions, purchase orders, goods receipts'],
        ['Production (PP / manufacturing)', 'Bills of material, routings, work orders, MRP'], ['Finance (FI) / Controlling (CO)', 'External books / internal cost and profit view'],
        ['BOM', 'Bill of material: the parts list of a product']],
      pitfalls: ['Designing each module alone: the value is in the hand-overs between them.', 'Buying every module on day one instead of phasing.',
        'Learning vendor codes (SD, MM) without the business process behind them.'],
      uses: ['A distributor runs Sales, Purchasing, Inventory and Finance, but no Production.', 'Material requirements planning (MRP) turns a sales order into work orders and purchase orders.'],
      interview: [{ q: 'Why does almost every module touch Finance?', a: 'Because almost every business event has a money effect: stock value, payables, receivables, revenue or cost. ERP posts it automatically.' }]
    },
    'master-vs-transaction': {
      facts: [['Master data', 'Long-lived records: customer, material, supplier, account'], ['Transaction data', 'Dated events: order, delivery, invoice, payment'],
        ['Configuration', 'A third kind: company codes, plants, document types, set once by the project'], ['Reversal', 'A new document that cancels a posted one, keeping the audit trail']],
      pitfalls: ['Creating a duplicate customer instead of finding the existing one.', 'Letting everyone edit masters with no owner or approval.',
        'Copying master data into documents by hand, so they drift.'],
      uses: ['A data team approves every new supplier before purchasing can use it.', 'A price change is entered in the master with a valid-from date.'],
      interview: [{ q: 'Is a price list master data or transaction data?', a: 'Master data (often called condition or pricing data): it is maintained and reused by many orders, not an event.' },
        { q: 'How do you correct a posted invoice?', a: 'You do not edit it. You post a reversal or a credit note and, if needed, a new correct invoice, so the audit trail stays complete.' }]
    },
    'one-database': {
      facts: [['Posting', 'Saving a business document so it updates stock and the books'], ['Database transaction', 'A group of changes saved together, all or nothing'],
        ['Batch interface', 'A job that moves data between systems on a schedule'], ['Real-time', 'Updated at the moment of posting, not later']],
      pitfalls: ['Assuming "integrated" means instant even when part of the landscape is still a separate system.', 'Changing a shared setting in production without testing the ripple effects.'],
      uses: ['Available-to-promise: sales can quote a delivery date from live stock.', 'A CFO sees margin by product the same day, without a month-end consolidation.'],
      interview: [{ q: 'What is the main benefit and the main risk of one shared database?', a: 'Benefit: one event updates every view at once, consistently. Risk: tight coupling, so a bad change or bad data spreads everywhere; you need governance and testing.' }]
    }
  });
})();
