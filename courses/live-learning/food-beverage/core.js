/* Food & Beverage track: Foundations lessons (level 'core'): how a restaurant makes money, seats, turns
 * and average check, formats and franchising, and the food value chain. Also defines the small stage kit
 * (window.TFOODBEV) that the other three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires), so jumping lands on the same picture as playback. Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tfoodbevera-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';

  /* ---------------- kit (shared with intermediate.js, advanced.js, realworld.js) ---------------- */
  var TONES = 'gray blue green red amber purple';
  var group = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var K = {
    TONES: TONES,
    n: function (n) { return (n < 0 ? '−' : '') + group(n); },
    yen: function (n) { return (n < 0 ? '−' : '') + '¥' + group(n); },
    pct: function (x, d) { return (x * 100).toFixed(d || 0) + '%'; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tfoodbevera-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    field: function (label, value) { return '<div class="field"><i>' + label + '</i><b>' + value + '</b></div>'; },
    jp: function (j, r, e) {
      return '<span class="tfoodbevera-jp">' + j + '</span> <span class="tfoodbevera-ro">' + r + '</span>' + (e ? ' <span class="tfoodbevera-en">· ' + e + '</span>' : '');
    },
    tile: function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); },
    node: function (title, sub) { return '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''); },
    /* rows: array of arrays (cells); head: array; hi: index of a highlighted row (or -1) */
    table: function (head, rows, hi) {
      return '<table class="tfoodbevera-tbl"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
        rows.map(function (r, k) { return '<tr' + (k === hi ? ' class="tfoodbevera-hi"' : '') + '>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    },
    /* notes panel: pairs of [key, line]; at('key', ...) -> array of line indexes; throws on an unknown key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0 || !arguments[k]) throw new Error('food-beverage ' + name + ': no notes line ' + arguments[k]);
            out.push(i);
          }
          return out;
        }
      };
    },
    /* a lesson stage: items and wires get the prefix; paint(a, 'k1 k2 w1') shows / draws exactly those keys */
    stage: function (pre) {
      var items = [], wires = [];
      var id = function (k) { return pre + k; };
      var list = function (ks) { return (typeof ks === 'string' ? ks.split(/\s+/) : ks).filter(Boolean); };
      var ids = function (ks) { return list(ks).map(id).join(' '); };
      var st = {
        id: id, ids: ids,
        I: function (k, x, y, html, o) {
          o = o || {};
          items.push(k);
          return LL.item(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
        },
        W: function (k, d, o) { wires.push(k); return LL.wire(pre + k, d, o || {}); },
        paint: function (a, on) {
          var keep = {};
          list(on).forEach(function (k) { keep[k] = 1; });
          list(on).forEach(function (k) { if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('food-beverage ' + pre + ': unknown key ' + k); });
          var off = items.filter(function (k) { return !keep[k]; });
          var show = items.filter(function (k) { return keep[k]; });
          if (off.length) a.hide(ids(off));
          if (show.length) a.show(ids(show));
          wires.forEach(function (k) { if (keep[k]) a.draw(pre + k); else a.rm(pre + k, 'drawn'); });
        },
        text: function (a, k, html) { a.text(ids(k), html); },
        tone: function (a, ks, t) { a.rm(ids(ks), TONES); if (t) a.add(ids(ks), t); },
        /* add class c to exactly the keys in `on` among `all` */
        mark: function (a, all, on, c) {
          var keep = {};
          list(on).forEach(function (k) { keep[k] = 1; });
          list(all).forEach(function (k) { if (keep[k]) a.add(id(k), c); else a.rm(id(k), c); });
        }
      };
      return st;
    }
  };
  window.TFOODBEV = K;

  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, field = K.field;
  var S = [];

  /* ======================= 1. How a restaurant makes money ======================= */
  (function () {
    var st = K.stage('tfoodbevera-c1-');
    var I = st.I;
    var nt = K.notes('restaurant-pl', [
      ['h1', '# How a Restaurant Makes Money'],
      ['sales', 'Sales: food and drinks guests pay for'],
      ['food', 'Food cost (F): ingredients and drinks bought'],
      ['labour', 'Labour cost (L): wages, part-timers, benefits'],
      ['prime', 'Prime cost = F + L  (FLコスト) · aim for about 60%'],
      ['rent', 'Rent (R) · F + L + R (FLR) about 70% or less'],
      ['other', 'Other: utilities, card and app fees, supplies, repairs'],
      ['op', 'Operating profit = sales − all of the above'],
      ['', ''],
      ['h2', '# One month at Izakaya Tsubame (fictional, 40 seats)'],
      ['month', 'Sales ¥8.0M · prime cost ¥4.8M · profit ¥0.64M'],
      ['lever', 'Food cost +2 points (waste) → profit −25%'],
      ['', ''],
      ['h3', '# Takeaway'],
      ['take', 'Watch prime cost every week: it decides profit']
    ]);
    var at = nt.at;
    /* every ¥1,000 of sales: [label, amount (negative = cost), tone] */
    var WF = [['Sales', 1000, 'blue'], ['Food & drink', -300, 'red'], ['Labour', -300, 'amber'],
      ['Rent', -100, 'purple'], ['Other costs', -220, 'gray'], ['Profit', 0, 'green']];
    var PRIME = -(WF[1][1] + WF[2][1]);
    var FLR = PRIME - WF[3][1];
    var PROFIT = 1000 + sum(WF.slice(1, 5).map(function (w) { return w[1]; }));
    /* one month, in yen */
    var M_SALES = 8000000, M_PRIME = M_SALES * PRIME / 1000, M_OP = M_SALES * PROFIT / 1000;
    var LEV_FOOD = M_SALES * 0.02, M_OP2 = M_OP - LEV_FOOD;
    var EXTRA = 5 * 25 * 1200; /* one more part-timer: 5 h a day, 25 days, ¥1,200 an hour */
    if (PRIME !== 600 || FLR !== 700 || PROFIT !== 80 || M_PRIME !== 4800000 || M_OP !== 640000 ||
      LEV_FOOD !== 160000 || M_OP2 !== 480000 || LEV_FOOD / M_OP !== 0.25 || EXTRA !== 150000) throw new Error('restaurant-pl: data');
    /* waterfall geometry: column k spans [lo, hi] yen */
    var SPAN = [], run = 1000;
    WF.forEach(function (w, k) {
      if (k === 0) SPAN.push([0, 1000]);
      else if (k === 5) SPAN.push([0, PROFIT]);
      else { SPAN.push([run + w[1], run]); run += w[1]; }
    });
    if (SPAN[4][0] !== PROFIT) throw new Error('restaurant-pl: waterfall');
    var BASE = 340, SC = 0.25, X0 = 30, DX = 94, CW = 64;
    var VAL = [1000, WF[1][1], WF[2][1], WF[3][1], WF[4][1], PROFIT];
    var cols = range(6).map(function (k) { return 'col' + k + ' val' + k + ' xl' + k; });
    var upto = function (n) { return cols.slice(0, n + 1).join(' ') + ' axis'; };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var top = function (k) { return Math.round(BASE - SPAN[k][1] * SC); };
    S.push({
      level: 'core', id: 'restaurant-pl', title: 'How a Restaurant Makes Money', pillar: 'Business', file: 'restaurant-pl.md',
      tag: 'Out of every ¥1,000 a guest pays, a healthy restaurant keeps <b>less than ¥100</b>, and two costs decide it.',
      code: nt.code,
      html:
        I('axis', X0 - 8, BASE, '', { w: 6 * DX - 10, h: 2, cls: 'tfoodbevera-axis' }) +
        WF.map(function (w, k) {
          var lo = SPAN[k][0], hi = SPAN[k][1], x = X0 + k * DX;
          return I('col' + k, x, top(k), '', { w: CW, h: Math.max(4, Math.round((hi - lo) * SC)), cls: 'tfoodbevera-col ' + w[2] }) +
            I('val' + k, x - 14, top(k) - 21, yen(VAL[k]), { w: CW + 28, cls: 'tfoodbevera-val' }) +
            I('xl' + k, x - 14, BASE + 8, w[0], { w: CW + 28, cls: 'tfoodbevera-xl' });
        }).join('') +
        I('ptag', X0 + DX - 10, 16, 'Prime cost ' + yen(PRIME) + ' · ' + pct(PRIME / 1000), { w: 2 * DX + 6, cls: 'tfoodbevera-tag red' }) +
        I('rtag', X0 + 3 * DX - 30, top(3) - 62, 'FLR ' + pct(FLR / 1000), { w: CW + 60, cls: 'tfoodbevera-tag purple' }) +
        I('side', 600, 56, '', { w: 188, cls: 'card gray tfoodbevera-side' }) +
        I('t0', 24, 70, K.tile('Sales · one month', yen(M_SALES)), { w: 172, cls: 'tfoodbevera-tile blue' }) +
        I('t1', 210, 70, K.tile('Prime cost', yen(M_PRIME), pct(M_PRIME / M_SALES) + ' of sales'), { w: 172, cls: 'tfoodbevera-tile red' }) +
        I('t2', 396, 70, K.tile('Operating profit', yen(M_OP), pct(M_OP / M_SALES) + ' of sales'), { w: 190, cls: 'tfoodbevera-tile green' }) +
        I('l0', 24, 200, K.tile('Food cost +2 points', '−' + yen(LEV_FOOD), 'profit ' + yen(M_OP) + ' → ' + yen(M_OP2)), { w: 270, cls: 'tfoodbevera-tile red' }) +
        I('l1', 316, 200, K.tile('One extra part-timer, 5 h a day', '−' + yen(EXTRA), 'labour 30% → ' + pct((M_SALES * 0.3 + EXTRA) / M_SALES, 1)), { w: 270, cls: 'tfoodbevera-tile amber' }) +
        I('moral', 0, 392, '<span>Prime cost (food + labour) decides whether a restaurant makes money</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'sales'), say: 'Every ¥1,000 a guest pays at Izakaya Tsubame is <b>sales</b>: food and drinks. Most of it is already spoken for.', run: function (a) {
          side(a, 'Sales', ['What guests pay for food and drinks.', 'Our example: every ¥1,000 of sales.']);
          st.paint(a, upto(0) + ' side');
        }, wait: 3400 },
        { line: at('food'), say: '<b>Food cost</b> (F): ' + yen(-WF[1][1]) + ' pays for ingredients and drinks, ' + pct(-WF[1][1] / 1000) + ' of sales.', run: function (a) {
          side(a, 'Food cost (F)', ['Ingredients and drinks used, not just bought.', 'Waste and big portions push it up.']);
          st.paint(a, upto(1) + ' side');
        }, wait: 3400 },
        { line: at('labour'), say: '<b>Labour cost</b> (L): another ' + yen(-WF[2][1]) + ' for kitchen and floor staff, including part-timers.', run: function (a) {
          side(a, 'Labour cost (L)', ['Wages, part-timers, social insurance.', 'Restaurants need many hands at peak times.']);
          st.paint(a, upto(2) + ' side');
        }, wait: 3400 },
        { line: at('prime'), say: 'Food plus labour is the <b>prime cost</b> (in Japan, the FL cost): ' + pct(PRIME / 1000) + ' of sales. Many operators aim to keep it near 60%.', run: function (a) {
          side(a, 'Prime cost', ['F + L: the two costs a manager can change every week.', 'Above about 65%, profit gets hard.']);
          st.paint(a, upto(2) + ' ptag side');
          a.flash(st.ids('col1 col2'));
        }, wait: 3800 },
        { line: at('rent'), say: '<b>Rent</b> (R) takes ' + yen(-WF[3][1]) + '. Food, labour and rent together (<b>FLR</b>) come to ' + pct(FLR / 1000) + '.', run: function (a) {
          side(a, 'Rent (R)', ['Fixed: it does not shrink in a quiet month.', 'A rule of thumb: FLR about 70% or less.']);
          st.paint(a, upto(3) + ' ptag rtag side');
        }, wait: 3600 },
        { line: at('other'), say: 'Utilities, card and delivery-app fees, supplies and repairs take ' + yen(-WF[4][1]) + ' more.', run: function (a) {
          side(a, 'Other costs', ['Gas and electricity for the kitchen.', 'Card, QR and delivery-app fees grow with cashless sales.']);
          st.paint(a, upto(4) + ' ptag rtag side');
        }, wait: 3600 },
        { line: at('op'), say: 'Only <b>' + yen(PROFIT) + '</b> is left as operating profit: ' + pct(PROFIT / 1000) + ' of sales, a good result for a restaurant.', run: function (a) {
          side(a, 'Operating profit', ['What is left after every cost.', 'Many restaurants earn less, some lose money.']);
          st.paint(a, upto(5) + ' ptag rtag side');
          a.flash(st.id('col5'));
        }, wait: 3600 },
        { line: at('h2', 'month'), say: 'In a month, ' + yen(M_SALES) + ' of sales becomes <b>' + yen(M_OP) + '</b> of profit, while prime cost is ' + yen(M_PRIME) + '.', run: function (a) {
          side(a, 'One month', ['Big sales, small profit.', 'Prime cost is six times bigger than profit.']);
          st.paint(a, 't0 t1 t2 side');
        }, wait: 3600 },
        { line: at('lever'), say: 'So small slips hurt: <b>2 points</b> more food cost from waste cuts profit by a quarter, and one extra part-timer costs ' + yen(EXTRA) + ' a month.', run: function (a) {
          side(a, 'Small changes, big effect', ['Waste, over-portioning and extra shifts.', 'Each one comes straight out of profit.']);
          st.paint(a, 't0 t1 t2 l0 l1 side');
        }, wait: 4200 },
        { line: at('h3', 'take'), say: 'Restaurants live on a thin margin. Managers watch <b>prime cost</b> every week, not once a year.', run: function (a) {
          side(a, 'Takeaway', ['Track F, L and FLR weekly.', 'The next lessons show where each comes from.']);
          st.paint(a, 't0 t1 t2 l0 l1 side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'restaurant-pl': {
        facts: [['Food cost % (原価率 genka-ritsu)', 'Cost of food and drinks used ÷ food and drink sales.'],
          ['Labour cost % (人件費率)', 'All staff costs (wages, part-timers, benefits) ÷ sales.'],
          ['Prime cost (FLコスト)', 'Food cost + labour cost; many operators aim for about 60% of sales.'],
          ['FLR', 'Food + labour + rent; a common rule of thumb is about 70% of sales or less.'],
          ['Operating profit', 'What is left after all running costs, before interest and tax.']],
        pitfalls: ['Measuring food cost from purchases only, without counting stock: the number jumps up and down.',
          'Cutting labour so far that service slows and guests stop coming back.',
          'Looking at the P&L once a month, when it is too late to fix last month.'],
        uses: ['Weekly manager reviews of F, L and FLR by store.', 'Checking whether a new site can pay its rent before signing.',
          'Comparing stores in a chain on the same cost lines.'],
        interview: [{ q: 'A restaurant has sales of ¥8M, food cost ¥2.4M and labour ¥2.4M. What is the prime cost %, and is it healthy?',
          a: 'Prime cost = ¥4.8M ÷ ¥8M = 60%. That is around the usual target; whether it is healthy also depends on rent and other costs.' }]
      }
    });
  })();

  /* ======================= 2. Seats, turns and average check ======================= */
  (function () {
    var st = K.stage('tfoodbevera-c2-');
    var I = st.I;
    var nt = K.notes('seats-turns', [
      ['h1', '# Where restaurant sales come from'],
      ['f1', 'Sales = covers × average check'],
      ['f2', 'Covers = seats × turns (how often each seat is used)'],
      ['', ''],
      ['h2', '# Izakaya Tsubame (fictional), 40 seats'],
      ['lunch', 'Lunch: 2.0 turns × ¥1,000 check'],
      ['dinner', 'Dinner: 1.5 turns × ¥4,000 check'],
      ['day', 'Day ¥320,000 · 25 days → ¥8.0M a month'],
      ['revpash', 'RevPASH = sales ÷ (seats × open hours)'],
      ['', ''],
      ['h3', '# Two levers'],
      ['turns', '- More turns: faster service, better table use'],
      ['check', '- Higher check: one more drink, a dessert, a set'],
      ['', ''],
      ['take', '→ Know which lever you are pulling, and its cost']
    ]);
    var at = nt.at;
    var SEATS = 40, DAYS = 25;
    /* meal periods: [name, turns, average check, open hours] */
    var MEAL = [['Lunch', 2.0, 1000, 2], ['Dinner', 1.5, 4000, 5]];
    var COV = MEAL.map(function (m) { return SEATS * m[1]; });
    var SALES = MEAL.map(function (m, k) { return COV[k] * m[2]; });
    var DAY = sum(SALES), MONTH = DAY * DAYS;
    var RP = MEAL.map(function (m, k) { return SALES[k] / (SEATS * m[3]); });
    var T_UP = 0.25, T_COV = SEATS * T_UP, T_DAY = T_COV * MEAL[1][2], T_MONTH = T_DAY * DAYS;
    var C_UP = 300, C_DAY = COV[1] * C_UP, C_MONTH = C_DAY * DAYS;
    if (COV[0] !== 80 || COV[1] !== 60 || SALES[0] !== 80000 || SALES[1] !== 240000 || DAY !== 320000 || MONTH !== 8000000 ||
      RP[0] !== 1000 || RP[1] !== 1200 || T_COV !== 10 || T_MONTH !== 1000000 || C_DAY !== 18000 || C_MONTH !== 450000) throw new Error('seats-turns: data');
    var seats = function (n, cls) {
      return '<div class="tfoodbevera-seats">' + range(SEATS).map(function (k) { return '<span' + (k < n ? ' class="' + cls + '"' : '') + '></span>'; }).join('') + '</div>';
    };
    var grid = function (a, title, n, cls) { st.text(a, 'grid', hd(title) + seats(n, cls)); };
    var PX = 4, BX = 300; /* bar: 4 px per cover */
    var bar = function (a, k, covers) {
      a.css(st.id('bar' + k), 'width', Math.max(8, covers * PX) + 'px');
      st.text(a, 'bar' + k, '<span>' + covers + '</span>');
    };
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var BARS = 'lab0 bar0 lab1 bar1 tk0 tk1 tk2';
    S.push({
      level: 'core', id: 'seats-turns', title: 'Seats, Turns and Average Check', pillar: 'Business', file: 'seats-turns.md',
      tag: 'Restaurant sales are <b>covers × average check</b>, and covers are seats × turns.',
      code: nt.code,
      html:
        I('grid', 24, 56, '', { w: 244, cls: 'card gray tfoodbevera-card' }) +
        I('form', BX, 52, '<b>Sales</b> = covers × average check · covers = seats × turns', { w: 476, cls: 'tfoodbevera-tag blue' }) +
        I('lab0', BX, 98, 'Lunch covers · ' + MEAL[0][1].toFixed(1) + ' turns', { w: 300, h: 22, cls: 'tfoodbevera-blab' }) +
        I('bar0', BX, 122, '', { w: 8, h: 28, cls: 'tfoodbevera-bar blue' }) +
        I('lab1', BX, 160, 'Dinner covers · ' + MEAL[1][1].toFixed(1) + ' turns', { w: 300, h: 22, cls: 'tfoodbevera-blab' }) +
        I('bar1', BX, 184, '', { w: 8, h: 28, cls: 'tfoodbevera-bar amber' }) +
        range(3).map(function (k) { return I('tk' + k, BX + (k + 1) * SEATS * PX, 118, '', { w: 2, h: 100, cls: 'tfoodbevera-tick' }); }).join('') +
        I('t0', 24, 252, K.tile('Lunch', yen(SALES[0]), COV[0] + ' × ' + yen(MEAL[0][2])), { w: 178, cls: 'tfoodbevera-tile blue' }) +
        I('t1', 214, 252, K.tile('Dinner', yen(SALES[1]), COV[1] + ' × ' + yen(MEAL[1][2])), { w: 178, cls: 'tfoodbevera-tile amber' }) +
        I('t2', 404, 252, K.tile('One day', yen(DAY), (COV[0] + COV[1]) + ' covers'), { w: 178, cls: 'tfoodbevera-tile purple' }) +
        I('t3', 594, 252, K.tile('One month', yen(MONTH), DAYS + ' days open'), { w: 182, cls: 'tfoodbevera-tile green' }) +
        I('r0', 24, 252, K.tile('RevPASH · lunch', yen(RP[0]), yen(SALES[0]) + ' ÷ (' + SEATS + ' × ' + MEAL[0][3] + ' h)'), { w: 240, cls: 'tfoodbevera-tile blue' }) +
        I('r1', 280, 252, K.tile('RevPASH · dinner', yen(RP[1]), yen(SALES[1]) + ' ÷ (' + SEATS + ' × ' + MEAL[1][3] + ' h)'), { w: 240, cls: 'tfoodbevera-tile amber' }) +
        I('v0', 24, 252, K.tile('+' + T_UP + ' dinner turns', '+' + yen(T_MONTH), '+' + T_COV + ' covers a day · a month'), { w: 300, cls: 'tfoodbevera-tile green' }) +
        I('v1', 340, 252, K.tile('+' + yen(C_UP) + ' dinner check', '+' + yen(C_MONTH), COV[1] + ' covers × ' + yen(C_UP) + ' · a month'), { w: 300, cls: 'tfoodbevera-tile purple' }) +
        I('note', 24, 330, '', { w: 752, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 392, '<span>Sales = seats × turns × average check: pull the lever that fits your format</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'f1', 'f2'), say: 'Restaurant sales have a simple shape: <b>covers</b> (guests served) × <b>average check</b> (spend per guest). Covers come from seats × turns.', run: function (a) {
          grid(a, 'Dining room · ' + SEATS + ' seats', 0, '');
          note(a, 'A <b>turn</b> is one full use of the seats. 2 turns = every seat was used twice.');
          st.paint(a, 'grid form note');
        }, wait: 3800 },
        { line: at('h2', 'lunch'), say: 'At 11:30 the lunch crowd fills all ' + SEATS + ' seats: that is <b>one turn</b>, ' + SEATS + ' covers.', run: function (a) {
          grid(a, 'Lunch · first seating', SEATS, 'tfoodbevera-l');
          bar(a, 0, SEATS); bar(a, 1, 0);
          note(a, 'Lunch guests eat quickly: set meals, short stays, a low check.');
          st.paint(a, 'grid form lab0 bar0 tk0 tk1 tk2 note');
        }, wait: 3600 },
        { line: at('lunch'), say: 'The seats fill a second time: <b>' + MEAL[0][1].toFixed(1) + ' turns</b>, ' + COV[0] + ' covers × ' + yen(MEAL[0][2]) + ' = ' + yen(SALES[0]) + '.', run: function (a) {
          grid(a, 'Lunch · second seating', SEATS, 'tfoodbevera-l');
          bar(a, 0, COV[0]); bar(a, 1, 0);
          note(a, 'Fast lunch service is what makes the second turn possible.');
          st.paint(a, 'grid form lab0 bar0 tk0 tk1 tk2 t0 note');
        }, wait: 3600 },
        { line: at('dinner'), say: 'Dinner turns only <b>' + MEAL[1][1].toFixed(1) + ' times</b>: guests stay longer. But each spends ' + yen(MEAL[1][2]) + ', so dinner brings ' + yen(SALES[1]) + '.', run: function (a) {
          grid(a, 'Dinner · long stays', SEATS, 'tfoodbevera-d');
          bar(a, 0, COV[0]); bar(a, 1, COV[1]);
          note(a, 'Drinks drive the dinner check at an izakaya.');
          st.paint(a, 'grid form ' + BARS + ' t0 t1 note');
        }, wait: 3800 },
        { line: at('day'), say: 'One day: ' + yen(DAY) + '. Over ' + DAYS + ' open days that is <b>' + yen(MONTH) + '</b>, the sales line of the last lesson.', run: function (a) {
          grid(a, 'Dinner · long stays', SEATS, 'tfoodbevera-d');
          bar(a, 0, COV[0]); bar(a, 1, COV[1]);
          note(a, 'Dinner has fewer covers but brings three times the sales of lunch.');
          st.paint(a, 'grid form ' + BARS + ' t0 t1 t2 t3 note');
        }, wait: 3800 },
        { line: at('revpash'), say: '<b>RevPASH</b> (revenue per available seat hour) compares periods fairly: ' + yen(RP[0]) + ' at lunch, ' + yen(RP[1]) + ' at dinner.', run: function (a) {
          bar(a, 0, COV[0]); bar(a, 1, COV[1]);
          note(a, 'It answers: how much does one seat earn in one open hour? Useful when deciding opening hours.');
          st.paint(a, 'grid form ' + BARS + ' r0 r1 note');
        }, wait: 4000 },
        { line: at('h3', 'turns'), say: 'Lever one: <b>turns</b>. ' + T_UP + ' more dinner turns means ' + T_COV + ' more covers a day, about <b>+' + yen(T_MONTH) + '</b> a month.', run: function (a) {
          bar(a, 0, COV[0]); bar(a, 1, COV[1] + T_COV);
          note(a, 'Faster ordering, clearing and payment free tables sooner, but only if guests are waiting.');
          st.paint(a, 'grid form ' + BARS + ' v0 note');
        }, wait: 4000 },
        { line: at('check'), say: 'Lever two: <b>average check</b>. ' + yen(C_UP) + ' more per dinner guest is <b>+' + yen(C_MONTH) + '</b> a month, with no extra seats.', run: function (a) {
          bar(a, 0, COV[0]); bar(a, 1, COV[1]);
          note(a, 'A second drink, a dessert or a set menu. Staff suggestions and the menu design both help.');
          st.paint(a, 'grid form ' + BARS + ' v0 v1 note');
        }, wait: 4000 },
        { line: at('take'), say: 'The levers pull against each other: rushing guests can lower the check. Pick the lever that fits the <b>format</b>.', run: function (a) {
          bar(a, 0, COV[0]); bar(a, 1, COV[1]);
          note(a, 'A ramen shop lives on turns; an izakaya lives on the check.');
          st.paint(a, 'grid form ' + BARS + ' v0 v1 note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'seats-turns': {
        facts: [['Cover', 'One guest served (one place setting).'],
          ['Average check (客単価 kyaku-tanka)', 'Sales ÷ covers for a period; spend per guest.'],
          ['Table turn (回転数 kaiten-sū)', 'Covers ÷ seats; how many times each seat was used.'],
          ['RevPASH', 'Revenue per available seat hour: sales ÷ (seats × open hours).'],
          ['Seat occupancy', 'Guests seated ÷ seats; a party of 2 at a 4-seat table leaves 2 seats empty.']],
        pitfalls: ['Counting turns per table but sales per seat: mixing the two gives nonsense.',
          'Pushing turns when there is no queue: guests feel rushed and nothing is gained.',
          'Raising the check with price rises alone, which can cut covers.'],
        uses: ['Choosing opening hours by RevPASH per hour of the day.', 'Planning table mix (2-tops vs 4-tops) for a new site.',
          'Setting a staff target for drink suggestions at dinner.'],
        interview: [{ q: 'A 50-seat restaurant serves 120 dinner covers at an average check of ¥3,500. What are the turns and the dinner sales?',
          a: 'Turns = 120 ÷ 50 = 2.4. Sales = 120 × ¥3,500 = ¥420,000.' }]
      }
    });
  })();

  /* ======================= 3. Formats and franchising ======================= */
  (function () {
    var st = K.stage('tfoodbevera-c3-');
    var I = st.I;
    var nt = K.notes('formats-franchise', [
      ['h1', '# Three restaurant formats'],
      ['fsr', 'Full-service: table service, wide menu'],
      ['qsr', 'Quick-service: order at a counter or machine, few items'],
      ['izk', 'Izakaya: drinks-led, long stays, many small dishes'],
      ['cmp', 'Same logic, different mix of check, covers, F and L'],
      ['', ''],
      ['h2', '# Who owns the store?'],
      ['own', 'Company-owned (直営): the chain pays and keeps everything'],
      ['fc', 'Franchise (FC): an owner runs it under the brand'],
      ['fee', 'Franchisee pays royalty 5% + ad fund 2% of sales'],
      ['hq', 'Franchisor earns fees from 100 stores'],
      ['', ''],
      ['take', '→ Format sets the economics; ownership sets who carries the risk']
    ]);
    var at = nt.at;
    /* formats: [key, name, example, average check, covers a day, food %, labour %, tone] */
    var F = [['f0', 'Full-service', 'family restaurant', 2500, 150, 0.30, 0.32, 'blue'],
      ['f1', 'Quick-service', 'gyudon, ramen, burgers', 750, 600, 0.34, 0.24, 'red'],
      ['f2', 'Izakaya', 'drinks-led pub dining', 3800, 80, 0.28, 0.31, 'amber']];
    var DAYS = F.map(function (f) { return f[3] * f[4]; });
    var PR = F.map(function (f) { return Math.round((f[5] + f[6]) * 100); });
    if (DAYS[0] !== 375000 || DAYS[1] !== 450000 || DAYS[2] !== 304000 || PR[0] !== 62 || PR[1] !== 58 || PR[2] !== 59) throw new Error('formats-franchise: data');
    /* franchise store, one month */
    var FS = 5000000, PRE = 0.10, ROY = 0.05, AD = 0.02, NSTORE = 100;
    var PRE_Y = FS * PRE, ROY_Y = FS * ROY, AD_Y = FS * AD, KEEP = PRE_Y - ROY_Y - AD_Y, HQ = ROY_Y * NSTORE;
    if (PRE_Y !== 500000 || ROY_Y !== 250000 || AD_Y !== 100000 || KEEP !== 150000 || HQ !== 25000000) throw new Error('formats-franchise: fc');
    var card = function (k, n) {
      var f = F[k];
      var rows = [field('Average check', yen(f[3])), field('Covers a day', String(f[4])), field('Sales a day', yen(DAYS[k])),
        field('Food cost', pct(f[5])), field('Labour', pct(f[6])), field('Prime cost', PR[k] + '%')];
      return hd(f[1]) + '<div class="tfoodbevera-cap">' + f[2] + '</div>' + rows.slice(0, n).join('');
    };
    var cards = function (a, n) { range(3).forEach(function (k) { st.text(a, F[k][0], card(k, n)); }); };
    var CARDS = 'f0 f1 f2';
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    /* franchise view */
    var FCX = 24, FCW = 230;
    var BX0 = 266, w = function (y) { return Math.round(y / PRE_Y * 236); }; /* ¥500,000 -> 236 px */
    S.push({
      level: 'core', id: 'formats-franchise', title: 'Formats and Franchising', pillar: 'Business', file: 'formats-franchise.md',
      tag: 'Full-service, quick-service and izakaya earn money in <b>different ways</b>, and a franchise splits the profit with HQ.',
      code: nt.code,
      html:
        LL.svg(st.W('w0', 'M 254 112 L 386 112', {}) + st.W('w1', 'M 386 152 L 254 152', {})) +
        F.map(function (f, k) { return I(f[0], 24 + k * 256, 44, '', { w: 240, cls: 'card ' + f[7] + ' tfoodbevera-card' }); }).join('') +
        I('hq', FCX, 84, K.node('Franchisor (HQ)', 'brand · recipes · systems · supply'), { w: FCW, h: 96, cls: 'tfoodbevera-node purple' }) +
        I('own', 386, 84, K.node('Franchisee', 'an independent owner runs the store'), { w: FCW, h: 96, cls: 'tfoodbevera-node green' }) +
        I('dn', 262, 82, 'know-how →', { w: 118, cls: 'tfoodbevera-cap' }) +
        I('up', 262, 158, '← fees', { w: 118, cls: 'tfoodbevera-cap' }) +
        I('p0', FCX, 194, 'Profit before fees <b>' + yen(PRE_Y) + '</b>', { w: 236, h: 26, cls: 'tfoodbevera-blab' }) +
        I('b0', BX0, 194, '', { w: w(PRE_Y), h: 26, cls: 'tfoodbevera-bar green' }) +
        I('p1', FCX, 226, 'Royalty ' + pct(ROY) + ' <b>−' + yen(ROY_Y) + '</b>', { w: 236, h: 26, cls: 'tfoodbevera-blab' }) +
        I('b1', BX0, 226, '', { w: w(ROY_Y), h: 26, cls: 'tfoodbevera-bar purple' }) +
        I('p2', FCX, 258, 'Ad fund ' + pct(AD) + ' <b>−' + yen(AD_Y) + '</b>', { w: 236, h: 26, cls: 'tfoodbevera-blab' }) +
        I('b2', BX0 + w(ROY_Y), 258, '', { w: w(AD_Y), h: 26, cls: 'tfoodbevera-bar gray' }) +
        I('p3', FCX, 290, 'Owner keeps <b>' + yen(KEEP) + '</b>', { w: 236, h: 26, cls: 'tfoodbevera-blab' }) +
        I('b3', BX0 + w(ROY_Y + AD_Y), 290, '', { w: w(KEEP), h: 26, cls: 'tfoodbevera-bar green' }) +
        I('st', 520, 188, K.tile('Franchise store sales', yen(FS), 'one month'), { w: 256, cls: 'tfoodbevera-tile blue' }) +
        I('hqt', 520, 260, K.tile('HQ royalties · ' + NSTORE + ' stores', yen(HQ), 'a month, with no store rent or staff'), { w: 256, cls: 'tfoodbevera-tile purple' }) +
        I('note', 24, 338, '', { w: 752, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 392, '<span>Format sets the economics; ownership sets who carries the risk</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'fsr', 'qsr', 'izk'), say: 'Three common formats: <b>full-service</b>, <b>quick-service</b> and the <b>izakaya</b>. Each one is a different money machine.', run: function (a) {
          cards(a, 0);
          note(a, 'Full-service brings food to the table. Quick-service guests order at a counter, tablet or ticket machine.');
          st.paint(a, CARDS + ' note');
        }, wait: 3800 },
        { line: at('fsr', 'qsr'), say: 'Quick-service sells <b>cheap checks in big volume</b>: ' + F[1][4] + ' covers × ' + yen(F[1][3]) + '. Full-service sells fewer, larger checks.', run: function (a) {
          cards(a, 3);
          note(a, 'Quick-service: ' + yen(DAYS[1]) + ' a day from a small menu and fast service.');
          st.paint(a, CARDS + ' note');
        }, wait: 3800 },
        { line: at('izk'), say: 'The izakaya has the highest check (' + yen(F[2][3]) + ') and the fewest covers: guests stay for hours and <b>order drinks</b>.', run: function (a) {
          cards(a, 3);
          note(a, 'Drinks such as beer and highballs often cost less to make than food, which helps the food cost %.');
          st.paint(a, CARDS + ' note');
          a.flash(st.id('f2'));
        }, wait: 3800 },
        { line: at('cmp'), say: 'The cost mix differs too. Quick-service keeps <b>labour</b> low with a simple menu; the izakaya keeps <b>food cost</b> low with drinks.', run: function (a) {
          cards(a, 6);
          note(a, 'All three land near a 60% prime cost, by different routes: ' + PR[0] + '%, ' + PR[1] + '%, ' + PR[2] + '%.');
          st.paint(a, CARDS + ' note');
        }, wait: 4000 },
        { line: at('h2', 'own', 'fc'), say: 'Next question: who owns the store? <b>Company-owned</b> (直営) stores keep all the profit and risk. In a <b>franchise</b>, a local owner runs the store under the brand.', run: function (a) {
          note(a, 'The franchisor (HQ) gives the brand, recipes, systems and supply; the franchisee pays fees.');
          st.paint(a, 'hq own w0 w1 dn up note');
        }, wait: 4200 },
        { line: at('fee'), say: 'A franchise store sells ' + yen(FS) + ' a month and makes ' + yen(PRE_Y) + ' before fees. Royalty <b>' + pct(ROY) + '</b> and ad fund ' + pct(AD) + ' are paid on <b>sales</b>, not profit.', run: function (a) {
          note(a, 'Fees on sales are paid even in a month with no profit.');
          st.paint(a, 'hq own w0 w1 dn up p0 b0 p1 b1 p2 b2 st note');
        }, wait: 4200 },
        { line: at('fee'), say: 'The owner keeps <b>' + yen(KEEP) + '</b>, ' + pct(KEEP / FS) + ' of sales. In return they get a known brand and a tested system.', run: function (a) {
          note(a, 'Before signing, an owner checks the fees against a realistic P&L, not the best case.');
          st.paint(a, 'hq own w0 w1 dn up p0 b0 p1 b1 p2 b2 p3 b3 st note');
          a.flash(st.id('b3'));
        }, wait: 4000 },
        { line: at('hq'), say: 'HQ earns ' + yen(ROY_Y) + ' from each store, so ' + NSTORE + ' stores bring <b>' + yen(HQ) + '</b> a month without paying their rent or staff.', run: function (a) {
          note(a, 'Franchising grows a brand fast with other people’s money, but HQ has less control over each store.');
          st.paint(a, 'hq own w0 w1 dn up p0 b0 p1 b1 p2 b2 p3 b3 st hqt note');
        }, wait: 4000 },
        { line: at('take'), say: 'The <b>format</b> sets check, covers and cost mix; <b>ownership</b> sets who carries the risk and who shares the profit.', run: function (a) {
          note(a, 'One bad franchise store can hurt the whole brand, so HQ audits quality and hygiene.');
          st.paint(a, 'hq own w0 w1 dn up p0 b0 p1 b1 p2 b2 p3 b3 st hqt note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'formats-franchise': {
        facts: [['Full-service restaurant (FSR)', 'Table service: staff take orders and bring food; family restaurants, dinner restaurants.'],
          ['Quick-service restaurant (QSR)', 'Order and pay first at a counter, kiosk or ticket machine; few items, fast.'],
          ['Company-owned (直営 chokuei)', 'The chain owns and runs the store; it keeps all profit and all risk.'],
          ['Franchise (フランチャイズ, FC)', 'An independent owner runs the store under the brand and pays fees.'],
          ['Royalty', 'A fee the franchisee pays HQ, usually a % of sales, for the brand and support.']],
        pitfalls: ['Comparing a quick-service food cost % with a full-service one as if they were the same business.',
          'A franchisee planning on best-case sales: fees on sales stay the same in a bad month.',
          'A franchisor growing store numbers faster than it can train and audit owners.'],
        uses: ['Choosing a format for a new site from its traffic, rent and labour market.', 'Checking a franchise offer against a realistic P&L.',
          'Deciding which stores to run directly and which to franchise.'],
        interview: [{ q: 'A franchise store sells ¥5M a month with 10% profit before fees. Royalty is 5% and ad fund 2% of sales. What does the owner keep, and what if sales fall 20% and profit before fees falls to 6%?',
          a: 'Normally ¥500,000 − ¥250,000 − ¥100,000 = ¥150,000. At ¥4M sales: ¥240,000 − ¥200,000 − ¥80,000 = −¥40,000, a loss, because fees follow sales.' }]
      }
    });
  })();

  /* ======================= 4. The food value chain ======================= */
  (function () {
    var st = K.stage('tfoodbevera-c4-');
    var I = st.I;
    var nt = K.notes('food-value-chain', [
      ['h1', '# From farm to plate'],
      ['farm', '1. Farms and fisheries grow and catch'],
      ['maker', '2. Food makers process: cut, cook, freeze, pack'],
      ['whole', '3. Wholesalers and markets (卸 · 市場) combine and deliver'],
      ['ck', '4. Central kitchen: a chain preps once for all stores'],
      ['rest', '5. The restaurant cooks and serves'],
      ['guest', '6. Guests: dine-in, takeout or delivery'],
      ['flows', 'Goods flow down; money and orders flow back up'],
      ['', ''],
      ['h2', '# One ¥1,000 order, two channels'],
      ['din', 'Dine-in: ¥700 left after food cost'],
      ['del', 'Delivery app: fee 35% + packaging → ¥300 left'],
      ['', ''],
      ['take', '→ Every step adds cost and risk; control the steps you can']
    ]);
    var at = nt.at;
    /* chain: [key, name, sub, tone] */
    var CH = [['n0', 'Farm · fishery', 'grow, catch', 'green'], ['n1', 'Food maker', 'process, pack', 'blue'],
      ['n2', 'Wholesaler', 'combine, deliver', 'gray'], ['n3', 'Central kitchen', 'prep for all stores', 'purple'],
      ['n4', 'Restaurant', 'cook, serve', 'amber'], ['n5', 'Guest', 'eat in · take out', 'red']];
    var NX = function (k) { return 14 + k * 132; }, NW = 116, NY = 58, NH = 66;
    var nodes = CH.map(function (c) { return c[0]; });
    var upto = function (n) {
      var out = nodes.slice(0, n + 1);
      for (var k = 0; k < n; k++) out.push('w' + k);
      return out.join(' ');
    };
    /* one ¥1,000 order: [label, yen, tone] */
    var PRICE = 1000;
    var DIN = [['Food', 300, 'red'], ['Left for labour, rent, profit', 700, 'green']];
    var DEL = [['App fee 35%', 350, 'purple'], ['Food', 300, 'red'], ['Pack', 50, 'gray'], ['Left', 300, 'green']];
    if (sum(DIN.map(function (d) { return d[1]; })) !== PRICE || sum(DEL.map(function (d) { return d[1]; })) !== PRICE ||
      DEL[0][1] !== PRICE * 0.35 || DIN[1][1] !== 700 || DEL[3][1] !== 300) throw new Error('food-value-chain: data');
    var SX = 180, SPX = 0.56; /* ¥1 = 0.56 px -> ¥1,000 = 560 px */
    var segs = function (pre, arr, y) {
      var x = SX;
      return arr.map(function (d, k) {
        var wpx = Math.round(d[1] * SPX), h = I(pre + k, x, y, '<b>' + yen(d[1]) + '</b><small>' + d[0] + '</small>', { w: wpx, h: 46, cls: 'tfoodbevera-seg ' + d[2] });
        x += wpx; return h;
      }).join('');
    };
    var SEGD = 'dl d0 d1', SEGV = 'vl e0 e1 e2 e3';
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var pk = function (a, from, to, label, d) { a.later(d || 0, function () { a.send(st.id(from), st.id(to), label); }); };
    S.push({
      level: 'core', id: 'food-value-chain', title: 'The Food Value Chain', pillar: 'Value chain', file: 'food-value-chain.md',
      tag: 'Food passes through <b>many hands</b> before it reaches the plate, and each one takes a share.',
      code: nt.code,
      html:
        LL.svg(range(5).map(function (k) { return st.W('w' + k, 'M ' + (NX(k) + NW + 2) + ' ' + (NY + NH / 2) + ' L ' + (NX(k + 1) - 3) + ' ' + (NY + NH / 2), {}); }).join('')) +
        CH.map(function (c, k) { return I(c[0], NX(k), NY, K.node(c[1], c[2]), { w: NW, h: NH, cls: 'tfoodbevera-node ' + c[3] }); }).join('') +
        I('g0', 14, 140, 'Goods ↓ · money and orders ↑', { w: 380, cls: 'tfoodbevera-cap' }) +
        I('dl', 24, 186, 'Dine-in', { w: 150, h: 46, cls: 'tfoodbevera-blab' }) +
        segs('d', DIN, 186) +
        I('vl', 24, 246, 'Delivery app', { w: 150, h: 46, cls: 'tfoodbevera-blab' }) +
        segs('e', DEL, 246) +
        I('note', 24, 316, '', { w: 752, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 392, '<span>Every step adds cost and risk: control the steps you can</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'farm'), say: 'It starts at <b>farms and fisheries</b>. Their prices move with weather, season and catch, and restaurants feel it.', run: function (a) {
          note(a, 'A bad cabbage harvest or a poor catch can raise a restaurant’s food cost within weeks.');
          st.paint(a, upto(0) + ' note');
          st.mark(a, nodes, 'n0', 'tfoodbevera-on');
        }, wait: 3600 },
        { line: at('maker'), say: '<b>Food makers</b> turn raw food into ready-to-use products: cut vegetables, sauces, frozen gyoza, noodles.', run: function (a) {
          note(a, 'Products for restaurants are called 業務用 (gyōmu-yō, for business use): big packs, steady quality.');
          st.paint(a, upto(1) + ' note');
          st.mark(a, nodes, 'n1', 'tfoodbevera-on');
        }, wait: 3600 },
        { line: at('whole'), say: '<b>Wholesalers and markets</b> combine many suppliers into one delivery, often every day.', run: function (a) {
          note(a, 'A small restaurant may buy fish at a local market and dry goods from one wholesaler.');
          st.paint(a, upto(2) + ' note');
          st.mark(a, nodes, 'n2', 'tfoodbevera-on');
        }, wait: 3600 },
        { line: at('ck'), say: 'Chains add a <b>central kitchen</b> (CK): sauces, cutting and cooking happen once, and chilled food goes to every store.', run: function (a) {
          note(a, 'Same taste in every store, less skill and space needed in each kitchen, but one mistake reaches all stores.');
          st.paint(a, upto(3) + ' note');
          st.mark(a, nodes, 'n3', 'tfoodbevera-on');
        }, wait: 3800 },
        { line: at('rest', 'guest'), say: 'The <b>restaurant</b> finishes, cooks and serves. Guests eat in, take out or order through a <b>delivery app</b>.', run: function (a) {
          note(a, 'Each channel needs different packaging, timing and pricing.');
          st.paint(a, upto(5) + ' note');
          st.mark(a, nodes, 'n4 n5', 'tfoodbevera-on');
        }, wait: 3600 },
        { line: at('flows'), say: '<b>Goods</b> flow down the chain. <b>Money</b> and <b>orders</b> flow back up, and each step keeps a margin.', run: function (a) {
          note(a, 'Each step adds a margin, a delivery and a chance of delay, waste or contamination.');
          st.paint(a, upto(5) + ' g0 note');
          st.mark(a, nodes, '', 'tfoodbevera-on');
          pk(a, 'n0', 'n4', 'goods'); pk(a, 'n5', 'n4', '¥', 500); pk(a, 'n4', 'n2', 'order', 900);
        }, wait: 4000 },
        { line: at('h2', 'din'), say: 'Now one ¥1,000 order. Eaten <b>in the restaurant</b>, ' + yen(DIN[1][1]) + ' is left after food cost to pay staff, rent and profit.', run: function (a) {
          note(a, 'This is the 30% food cost from the first lesson.');
          st.paint(a, upto(5) + ' g0 ' + SEGD + ' note');
        }, wait: 3800 },
        { line: at('del'), say: 'Through a <b>delivery app</b>, the app takes a fee (here ' + pct(DEL[0][1] / PRICE) + ') and packaging costs ' + yen(DEL[2][1]) + ': only <b>' + yen(DEL[3][1]) + '</b> is left.', run: function (a) {
          note(a, 'That is why many restaurants set higher prices on delivery menus, or push their own pickup orders.');
          st.paint(a, upto(5) + ' g0 ' + SEGD + ' ' + SEGV + ' note');
          a.flash(st.id('e0'));
        }, wait: 4200 },
        { line: at('take'), say: 'Every step adds <b>cost and risk</b>. Chains control what they can: central kitchens, direct buying and their own order channels.', run: function (a) {
          note(a, 'Later lessons follow food safety and traceability along this same chain.');
          st.paint(a, upto(5) + ' g0 ' + SEGD + ' ' + SEGV + ' note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'food-value-chain': {
        facts: [['業務用 (gyōmu-yō)', 'Products made for restaurants and caterers: bigger packs, steady specs.'],
          ['Wholesaler (卸 oroshi) and market (市場 ichiba)', 'Combine many suppliers and deliver to restaurants, often daily.'],
          ['Central kitchen (CK, セントラルキッチン)', 'A chain’s own food factory that preps food for many stores.'],
          ['Delivery aggregator', 'An app that lists many restaurants, takes orders and often sends couriers, for a fee on each order.'],
          ['Food loss (食品ロス)', 'Food that could have been eaten but is thrown away, at any step of the chain.']],
        pitfalls: ['Pricing delivery the same as dine-in without counting the app fee and packaging.',
          'Relying on one supplier for a key ingredient with no backup.',
          'Treating the central kitchen as free: it has its own staff, rent, trucks and waste.'],
        uses: ['Deciding what to make in the CK and what to cook in store.', 'Setting delivery-menu prices and portion sizes.',
          'Planning supplier backups for key ingredients.'],
        interview: [{ q: 'A ¥1,000 delivery order pays a 35% app fee, ¥300 food and ¥50 packaging. What price keeps ¥700 after these costs, if fee and food cost both grow with price?',
          a: 'Left = price × (1 − 0.35 − 0.30) − 50 = 0.35 × price − 50. For ¥700: price = 750 ÷ 0.35 ≈ ¥2,143. Price alone cannot fix it, so chains also cut portions or push their own pickup.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
