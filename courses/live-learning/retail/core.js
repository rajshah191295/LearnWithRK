/* Retail track: Foundations lessons (level 'core'): how a store makes money, the value chain,
 * store formats and margin maths. Also defines the small stage kit (window.TRETAIL) that the other
 * three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires), so jumping lands on the same picture as playback. Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tretail-.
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
    li: function (html, cls) { return '<div class="tretail-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    jp: function (j, r, e) {
      return '<span class="tretail-jp">' + j + '</span> <span class="tretail-ro">' + r + '</span>' + (e ? ' <span class="tretail-en">· ' + e + '</span>' : '');
    },
    tile: function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); },
    node: function (title, sub) { return '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''); },
    /* notes panel: pairs of [key, line]; at('key', ...) -> line index (or array); throws on an unknown key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0 || !arguments[k]) throw new Error('retail ' + name + ': no notes line ' + arguments[k]);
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
          list(on).forEach(function (k) { if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('retail ' + pre + ': unknown key ' + k); });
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
  window.TRETAIL = K;

  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. How a store makes money ======================= */
  (function () {
    var st = K.stage('tretail-c1-');
    var I = st.I;
    var nt = K.notes('store-money', [
      ['h1', '# How a Store Makes Money'],
      ['sales', 'Sales: what customers pay at the till'],
      ['cogs', 'Cost of goods sold (COGS): what we paid suppliers'],
      ['gm', 'Gross margin = sales − COGS  (粗利 arari)'],
      ['', ''],
      ['h2', '# Running costs (operating expenses)'],
      ['staff', '- Staff wages: usually the biggest one'],
      ['rent', '- Rent for the store'],
      ['other', '- Utilities, card fees, packaging, other'],
      ['op', 'Operating profit = gross margin − running costs'],
      ['', ''],
      ['h3', '# One month at Hikari Mart (fictional)'],
      ['month', 'Sales ¥30.0M · gross margin ¥9.0M · profit ¥0.9M'],
      ['lever', '+1 point of margin → profit +33%'],
      ['drop', 'Sales −10%, costs fixed → profit 0'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'Thin margins: small leaks decide profit']
    ]);
    var at = nt.at;
    /* one ¥1,000 basket: [label, amount (negative = cost), tone] */
    var WF = [['Sales', 1000, 'blue'], ['Cost of goods', -700, 'red'], ['Gross margin', 0, 'green'],
      ['Staff', -140, 'amber'], ['Rent', -80, 'amber'], ['Other costs', -50, 'amber'], ['Profit', 0, 'purple']];
    var GM = WF[0][1] + WF[1][1];
    var OPEX = -(WF[3][1] + WF[4][1] + WF[5][1]);
    var PROFIT = GM - OPEX;
    /* one month, in yen */
    var M_SALES = 30000000, M_GM = M_SALES * GM / 1000, M_OPEX = M_SALES * OPEX / 1000, M_OP = M_GM - M_OPEX;
    var LEVER = M_SALES * 0.01, LEVER_PCT = LEVER / M_OP;
    var DROP_GM = M_GM * 0.9, DROP_OP = DROP_GM - M_OPEX;
    if (GM !== 300 || OPEX !== 270 || PROFIT !== 30 || M_GM !== 9000000 || M_OPEX !== 8100000 || M_OP !== 900000 ||
      LEVER !== 300000 || Math.round(LEVER_PCT * 100) !== 33 || DROP_OP !== 0) throw new Error('store-money: data');
    /* waterfall geometry: column k spans [lo, hi] yen */
    var SPAN = [], run = 0;
    WF.forEach(function (w, k) {
      if (k === 0) { SPAN.push([0, w[1]]); run = w[1]; }
      else if (k === 2) SPAN.push([0, GM]);
      else if (k === 6) SPAN.push([0, PROFIT]);
      else { SPAN.push([run + w[1], run]); run += w[1]; }
      if (k === 2) run = GM;
    });
    if (SPAN[5][0] !== PROFIT) throw new Error('store-money: waterfall');
    var BASE = 330, SC = 0.25, X0 = 24, DX = 82, CW = 60;
    var VAL = [WF[0][1], WF[1][1], GM, WF[3][1], WF[4][1], WF[5][1], PROFIT];
    var cols = range(7).map(function (k) { return 'col' + k + ' val' + k + ' xl' + k; });
    var upto = function (n) { return cols.slice(0, n + 1).join(' ') + ' axis'; };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'core', id: 'store-money', title: 'How a Store Makes Money', pillar: 'Business', file: 'store-money.md',
      tag: 'Out of every ¥1,000 a customer pays, a typical store keeps only a <b>few percent</b> as profit.',
      code: nt.code,
      html:
        I('axis', X0 - 8, BASE, '', { w: 7 * DX - 6, h: 2, cls: 'tretail-axis' }) +
        WF.map(function (w, k) {
          var lo = SPAN[k][0], hi = SPAN[k][1], x = X0 + k * DX;
          return I('col' + k, x, Math.round(BASE - hi * SC), '', { w: CW, h: Math.max(4, Math.round((hi - lo) * SC)), cls: 'tretail-col ' + w[2] }) +
            I('val' + k, x - 12, Math.round(BASE - hi * SC) - 21, yen(VAL[k]), { w: CW + 24, cls: 'tretail-val' }) +
            I('xl' + k, x - 10, BASE + 8, w[0], { w: CW + 20, cls: 'tretail-xl' });
        }).join('') +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tretail-side' }) +
        I('cap', 24, 40, 'One ¥1,000 basket at Hikari Mart', { w: 560, cls: 'tretail-cap' }) +
        I('t0', 24, 96, K.tile('Sales · one month', yen(M_SALES)), { w: 136, cls: 'tretail-tile blue' }) +
        I('t1', 170, 96, K.tile('Gross margin', yen(M_GM), pct(M_GM / M_SALES)), { w: 136, cls: 'tretail-tile green' }) +
        I('t2', 316, 96, K.tile('Running costs', yen(M_OPEX)), { w: 136, cls: 'tretail-tile amber' }) +
        I('t3', 462, 96, K.tile('Operating profit', yen(M_OP), pct(M_OP / M_SALES)), { w: 136, cls: 'tretail-tile purple' }) +
        I('l0', 24, 230, K.tile('Margin +1 point', '+' + yen(LEVER), 'profit +' + pct(LEVER_PCT)), { w: 270, cls: 'tretail-tile green' }) +
        I('l1', 316, 230, K.tile('Sales −10%, costs fixed', 'profit ' + yen(DROP_OP), 'gross margin ' + yen(DROP_GM) + ' = costs'), { w: 282, cls: 'tretail-tile red' }) +
        I('moral', 0, 392, '<span>Thin margins: profit hides in small leaks and levers</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'sales'), say: 'Every ¥1,000 a customer pays at Hikari Mart is <b>sales</b> (revenue), but most of it is not the store’s to keep.', run: function (a) {
          side(a, 'Sales', ['What customers pay at the till, before any cost.', 'Our example: one ¥1,000 basket.']);
          st.paint(a, upto(0) + ' side cap');
        }, wait: 3400 },
        { line: at('cogs'), say: '<b>Cost of goods sold</b>: ' + yen(-WF[1][1]) + ' of it pays the suppliers who made and delivered the products.', run: function (a) {
          side(a, 'Cost of goods sold', ['The price the store paid for what it sold.', yen(-WF[1][1]) + ' of the ' + yen(1000) + ' goes back up the chain.']);
          st.paint(a, upto(1) + ' side cap');
        }, wait: 3400 },
        { line: at('gm'), say: 'What is left is <b>gross margin</b> (粗利, arari): ' + yen(GM) + ', or ' + pct(GM / 1000) + ' of sales.', run: function (a) {
          side(a, 'Gross margin', ['Sales minus cost of goods.', 'Buyers fight for every point of it.']);
          st.paint(a, upto(2) + ' side cap');
          a.flash(st.id('col2'));
        }, wait: 3400 },
        { line: at('h2', 'staff'), say: 'Now the running costs. <b>Staff wages</b> take ' + yen(-WF[3][1]) + ', usually the biggest store cost.', run: function (a) {
          side(a, 'Running costs', ['Costs to open the doors every day.', 'Staff: shifts, part-timers, managers.']);
          st.paint(a, upto(3) + ' side cap');
        }, wait: 3400 },
        { line: at('rent', 'other'), say: '<b>Rent</b> takes ' + yen(-WF[4][1]) + ' and utilities, card fees and the rest another ' + yen(-WF[5][1]) + '.', run: function (a) {
          side(a, 'Rent and the rest', ['Rent is fixed: it does not shrink in a bad month.', 'Card fees grow with cashless payment.']);
          st.paint(a, upto(5) + ' side cap');
        }, wait: 3400 },
        { line: at('op'), say: 'Only <b>' + yen(PROFIT) + '</b> remains as operating profit: ' + pct(PROFIT / 1000) + ' of sales.', run: function (a) {
          side(a, 'Operating profit', ['Gross margin minus running costs.', 'A few percent is normal for food retail.']);
          st.paint(a, upto(6) + ' side cap');
          a.flash(st.id('col6'));
        }, wait: 3600 },
        { line: at('h3', 'month'), say: 'Over a month that is ' + yen(M_SALES) + ' of sales but only <b>' + yen(M_OP) + '</b> of profit.', run: function (a) {
          side(a, 'One month', ['Big sales numbers, small profit.', 'Every line is worth checking.']);
          st.paint(a, 't0 t1 t2 t3 side');
        }, wait: 3600 },
        { line: at('lever', 'drop'), say: 'Margins are thin, so small changes are huge: <b>+1 point</b> of margin lifts profit by a third; <b>10% fewer sales</b> wipes it out.', run: function (a) {
          side(a, 'Levers', ['Better buying, fewer markdowns, less waste.', 'Rent and staff stay when sales fall.']);
          st.paint(a, 't0 t1 t2 t3 l0 l1 side');
        }, wait: 4200 },
        { line: at('h4', 'take'), say: 'Retail is a <b>thin-margin, high-volume</b> business: profit comes from many small, well-controlled details.', run: function (a) {
          side(a, 'Takeaway', ['Watch margin, waste, shrink and labour hours.', 'The next lessons show where each comes from.']);
          st.paint(a, 't0 t1 t2 t3 l0 l1 side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'store-money': {
        facts: [['Gross margin (粗利)', 'Sales minus cost of goods sold; the money that pays for the store.'],
          ['Operating expenses', 'Staff, rent, utilities, card fees, logistics, marketing.'],
          ['Operating profit', 'Gross margin minus operating expenses; often only a few percent of sales in food retail.'],
          ['Fixed vs variable cost', 'Rent does not move with sales; card fees and some labour do.']],
        pitfalls: ['Reading big sales numbers as success: a store can grow sales and lose money.',
          'Forgetting that fixed costs stay when sales fall, so profit falls much faster than sales.',
          'Mixing up gross margin (after cost of goods) with profit (after every cost).'],
        uses: ['Store P&L reviews each month with the area manager.', 'Deciding whether a new store or a renovation will pay back.',
          'Setting price and promotion rules that protect margin.'],
        interview: [{ q: 'A store has 30% gross margin and 27% running costs. Sales fall 10%. What happens to profit?',
          a: 'Gross margin falls by 10% (from 30 to 27 points of the old sales), but most running costs are fixed, so profit drops to about zero. Thin-margin businesses are very sensitive to volume.' }]
      }
    });
  })();

  /* ======================= 2. The retail value chain ======================= */
  (function () {
    var st = K.stage('tretail-c2-');
    var I = st.I;
    var nt = K.notes('value-chain', [
      ['h1', '# The Retail Value Chain'],
      ['links', 'Maker → wholesaler → distribution centre → store → customer'],
      ['', ''],
      ['h2', '# Three flows'],
      ['goods', '- Goods flow down to the customer'],
      ['money', '- Money flows back up to the maker'],
      ['data', '- Data (POS sales) flows back up too'],
      ['', ''],
      ['h3', '# Who keeps what of ¥1,000'],
      ['split', 'Maker cost ¥450 · maker ¥150 · wholesaler ¥100 · store ¥300'],
      ['', ''],
      ['h4', '# Distribution centre (DC)'],
      ['dc', 'Many suppliers in, a few combined trucks out per store'],
      ['', ''],
      ['h5', '# Japan'],
      ['jp1', '卸 oroshi / 問屋 ton’ya · wholesaler: a strong link in Japan'],
      ['jp2', 'Daily deliveries, sorted by temperature zone'],
      ['', ''],
      ['take', '→ The store is where goods, money and data meet']
    ]);
    var at = nt.at;
    /* [name, japanese, tone] */
    var N = [['Maker', 'メーカー', 'purple'], ['Wholesaler', '卸 · 問屋', 'blue'], ['Distribution centre', '物流センター', 'gray'],
      ['Store', '店舗', 'green'], ['Customer', 'お客様', 'amber']];
    /* price ladder of one item: maker cost, maker price, wholesale price, shelf price */
    var COST = 450, MAKER_P = 600, WHOLE_P = 700, SHELF = 1000;
    var SPLIT = [['Maker cost', COST, 'gray'], ['Maker', MAKER_P - COST, 'purple'], ['Wholesaler', WHOLE_P - MAKER_P, 'blue'], ['Store', SHELF - WHOLE_P, 'green']];
    if (sum(SPLIT.map(function (s) { return s[1]; })) !== SHELF || SPLIT[3][1] !== 300) throw new Error('value-chain: data');
    var SUPPLIERS = 40, ZONES = 3;
    var NX = function (k) { return 16 + k * 156; }, NY = 66, NW = 132;
    var nodes = range(5).map(function (k) { return 'n' + k; }).join(' ');
    var arrows = range(4).map(function (k) { return 'w' + k; }).join(' ');
    var prices = range(5).map(function (k) { return 'p' + k; }).join(' ');
    var segs = range(4).map(function (k) { return 's' + k; }).join(' ');
    var BX = 50, BS = 0.7;
    var segX = [], acc = 0;
    SPLIT.forEach(function (s) { segX.push(BX + Math.round(acc * BS)); acc += s[1]; });
    var PCHIP = ['cost ' + yen(COST) + ' · sells ' + yen(MAKER_P), 'sells ' + yen(WHOLE_P), 'cost inside the prices', 'shelf price ' + yen(SHELF), 'pays ' + yen(SHELF)];
    var note = function (a, html) { st.text(a, 'note', html); };
    var chain = nodes + ' ' + arrows;
    var sendRow = function (a, from, to, label, cls) {
      var step = from < to ? 1 : -1, n = 0;
      for (var k = from; k !== to; k += step) {
        (function (p, q, d) { a.later(d, function () { a.send(st.id('n' + p), st.id('n' + q), label, cls); }); })(k, k + step, n * 420);
        n++;
      }
    };
    S.push({
      level: 'core', id: 'value-chain', title: 'The Retail Value Chain', pillar: 'Value chain', file: 'value-chain.md',
      tag: 'Goods flow <b>down</b> to the customer; money and sales data flow back <b>up</b>.',
      code: nt.code,
      html:
        LL.svg(range(4).map(function (k) { return st.W('w' + k, 'M ' + (NX(k) + NW + 2) + ' 100 L ' + (NX(k + 1) - 4) + ' 100', {}); }).join('')) +
        N.map(function (n, k) {
          return I('n' + k, NX(k), NY, K.node(n[0], n[1]), { w: NW, h: 68, cls: 'tretail-node ' + n[2] }) +
            I('p' + k, NX(k), 148, PCHIP[k], { w: NW, cls: 'tretail-tag ' + n[2] });
        }).join('') +
        I('bcap', BX, 222, 'Who keeps what of one ¥1,000 item', { w: 700, cls: 'tretail-cap' }) +
        SPLIT.map(function (s, k) {
          return I('s' + k, segX[k], 248, '<b>' + yen(s[1]) + '</b><small>' + s[0] + '</small>', { w: Math.round(s[1] * BS) - 2, h: 54, cls: 'tretail-seg ' + s[2] });
        }).join('') +
        I('d0', 60, 222, K.tile('Each supplier delivers', SUPPLIERS + ' trucks', 'per store per day'), { w: 300, cls: 'tretail-tile red' }) +
        I('d1', 440, 222, K.tile('Through a DC', ZONES + ' trucks', 'ambient · chilled · frozen'), { w: 300, cls: 'tretail-tile green' }) +
        I('note', 16, 322, '', { w: 768, cls: 'card gray tretail-card' }) +
        I('moral', 0, 392, '<span>The store is where goods, money and data meet</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'links'), say: 'A product passes through several <b>links</b> before a customer takes it home.', run: function (a) {
          note(a, li('Each link adds a service: making, buying in bulk, sorting, selling.'));
          st.paint(a, chain + ' note');
          st.mark(a, nodes, '', 'tretail-on');
        }, wait: 3400 },
        { line: at('h2', 'goods'), say: '<b>Goods flow down</b>: from the maker’s factory, through the wholesaler and the DC, to the shelf and the customer.', run: function (a) {
          note(a, li('Each link holds some <b>inventory</b>, a buffer against surprises.'));
          st.paint(a, chain + ' note');
          st.mark(a, nodes, '', 'tretail-on');
          sendRow(a, 0, 4, '▪ goods');
        }, wait: 3800 },
        { line: at('split'), say: 'Each link buys low and sells higher. The item costs ' + yen(COST) + ' to make and sells for ' + yen(SHELF) + ' on the shelf.', run: function (a) {
          note(a, li('The DC adds no price of its own; its cost is paid through fees inside these margins.'));
          st.paint(a, chain + ' ' + prices + ' note');
          st.mark(a, nodes, '', 'tretail-on');
        }, wait: 3800 },
        { line: at('h3', 'split'), say: 'Of the ' + yen(SHELF) + ', the store keeps ' + yen(SPLIT[3][1]) + ': the <b>gross margin</b> from the last lesson.', run: function (a) {
          note(a, li('The maker keeps ' + yen(SPLIT[1][1]) + ', the wholesaler ' + yen(SPLIT[2][1]) + ', the store ' + yen(SPLIT[3][1]) + '. All pay their own costs from it.'));
          st.paint(a, chain + ' ' + prices + ' bcap ' + segs + ' note');
          st.mark(a, nodes, 'n3', 'tretail-on');
        }, wait: 4000 },
        { line: at('money'), say: '<b>Money flows up</b>: the customer pays the store, the store pays the wholesaler, the wholesaler pays the maker.', run: function (a) {
          note(a, li('Payment terms matter: a store that sells before it pays its supplier funds itself with that cash.'));
          st.paint(a, chain + ' bcap ' + segs + ' note');
          st.mark(a, nodes, '', 'tretail-on');
          sendRow(a, 4, 0, '¥', 'tretail-pk');
        }, wait: 3800 },
        { line: at('data'), say: '<b>Data flows up</b> too: POS sales data tells buyers and makers what really sells, store by store, day by day.', run: function (a) {
          note(a, li('Sharing sales data with suppliers lets them plan production and avoid both waste and empty shelves.'));
          st.paint(a, chain + ' note');
          st.mark(a, nodes, 'n3', 'tretail-on');
          sendRow(a, 3, 0, 'POS data');
        }, wait: 3800 },
        { line: at('h4', 'dc'), say: 'A <b>distribution centre</b> collects goods from ' + SUPPLIERS + ' suppliers and sends each store just ' + ZONES + ' combined trucks.', run: function (a) {
          note(a, li('Fewer trucks at the back door means less receiving work in the store and lower transport cost.'));
          st.paint(a, chain + ' d0 d1 note');
          st.mark(a, nodes, 'n2', 'tretail-on');
        }, wait: 3800 },
        { line: at('h5', 'jp1', 'jp2'), say: 'In Japan, <b>wholesalers</b> (卸, 問屋) are a strong link, and stores often get several deliveries a day, sorted by temperature zone.', run: function (a) {
          note(a, li(jp('卸', 'oroshi', 'wholesale') + ' · ' + jp('問屋', 'ton’ya', 'wholesaler') + ' · ' + jp('物流センター', 'butsuryū sentā', 'DC')));
          st.paint(a, chain + ' note');
          st.mark(a, nodes, 'n1', 'tretail-on');
        }, wait: 3800 },
        { line: at('take'), say: 'The store is the one place where <b>goods, money and data</b> all meet, which is why store systems matter so much.', run: function (a) {
          st.paint(a, chain + ' ' + prices + ' bcap ' + segs + ' moral');
          st.mark(a, nodes, 'n3', 'tretail-on');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'value-chain': {
        facts: [['Maker (メーカー)', 'Produces the goods; also called the manufacturer or brand owner.'],
          ['Wholesaler (卸・問屋)', 'Buys from many makers, sells to many stores; adds credit, sorting and delivery.'],
          ['Distribution centre (DC)', 'Receives, stores or cross-docks goods, then builds one combined delivery per store.'],
          ['Cross-docking', 'Goods pass through the DC the same day without being stored.']],
        pitfalls: ['Thinking the cheapest supplier price is the cheapest total cost: delivery, minimum orders and returns count too.',
          'Optimising one link (e.g. full trucks) while causing empty shelves at the store.',
          'Keeping POS data inside the store, so suppliers forecast blind.'],
        uses: ['Negotiating terms with suppliers (price, delivery days, payment terms).', 'Designing DC delivery routes and schedules.',
          'Sharing sales data with key suppliers for joint planning.'],
        interview: [{ q: 'Why would a retailer pay to run its own distribution centre?',
          a: 'To combine many supplier deliveries into a few store trucks, cut store receiving work and transport cost, keep shelves fuller with more frequent deliveries, and gain control over inventory and data.' }]
      }
    });
  })();

  /* ======================= 3. Store formats and margin maths ======================= */
  (function () {
    var st = K.stage('tretail-c3-');
    var I = st.I;
    var nt = K.notes('store-formats', [
      ['h1', '# Store Formats'],
      ['cvs', 'Convenience store: small, ~3,000 items, close by'],
      ['sm', 'Supermarket: food first, wide range, weekly shop'],
      ['dept', 'Department store: brands, service, gifts'],
      ['ec', 'E-commerce: endless aisle, delivered'],
      ['', ''],
      ['h2', '# Core terms'],
      ['sku', 'SKU: one sellable variant (colour × size)'],
      ['jan', 'JAN code: the 13-digit barcode the POS scans'],
      ['', ''],
      ['h3', '# Margin maths'],
      ['margin', 'Margin % = (price − cost) ÷ price'],
      ['markup', 'Markup % = (price − cost) ÷ cost'],
      ['markdown', 'Markdown: a price cut eats margin fast'],
      ['', ''],
      ['take', '→ Know your format, count in SKUs, think in margin']
    ]);
    var at = nt.at;
    /* [name, floor, items, visit, tone, japanese] (typical, rounded) */
    var F = [['Convenience store', '~100–200 m²', '~3,000', 'daily, minutes', 'green', 'コンビニ'],
      ['Supermarket', '~1,000–3,000 m²', '~10,000+', 'weekly shop', 'blue', 'スーパー'],
      ['Department store', 'many floors', 'brand counters', 'gifts, fashion', 'purple', '百貨店'],
      ['E-commerce', 'no shelf', 'endless aisle', 'any time', 'amber', 'EC · ネット通販']];
    var COLORS = ['navy', 'red', 'green'], SIZES = ['S', 'M', 'L', 'XL'], SKUS = COLORS.length * SIZES.length;
    var COST = 700, PRICE = 1000, MD_PRICE = 800;
    var MARGIN = (PRICE - COST) / PRICE, MARKUP = (PRICE - COST) / COST, MD_MARGIN = (MD_PRICE - COST) / MD_PRICE;
    var UNITS = (PRICE - COST) / (MD_PRICE - COST);
    if (SKUS !== 12 || pct(MARGIN) !== '30%' || pct(MARKUP, 1) !== '42.9%' || pct(MD_MARGIN, 1) !== '12.5%' || UNITS !== 3) throw new Error('store-formats: data');
    var cards = range(4).map(function (k) { return 'f' + k; }).join(' ');
    var BS = 0.6, BX = 40;
    var note = function (a, html) { st.text(a, 'note', html); };
    S.push({
      level: 'core', id: 'store-formats', title: 'Store Formats and Margin Maths', pillar: 'Basics', file: 'formats.md',
      tag: 'Each <b>format</b> wins a different shopping trip, and every format lives on <b>margin maths</b>.',
      code: nt.code,
      html:
        F.map(function (f, k) {
          return I('f' + k, 16 + k * 194, 50, hd(f[0]) + '<div class="tretail-en">' + f[5] + '</div>' +
            li('<b>Floor</b> ' + f[1]) + li('<b>Items</b> ' + f[2]) + li('<b>Visit</b> ' + f[3]), { w: 180, cls: 'card tretail-card ' + f[4] });
        }).join('') +
        I('sku', 40, 56, hd('One T-shirt, ' + SKUS + ' SKUs') +
          '<div class="tretail-sku">' + COLORS.map(function (c, i) {
            return SIZES.map(function (s) { return '<span class="s' + i + '">' + s + '</span>'; }).join('');
          }).join('') + '</div>' +
          li(COLORS.length + ' colours × ' + SIZES.length + ' sizes = <b>' + SKUS + '</b> things to count, order and price'), { w: 320, cls: 'card blue tretail-card' }) +
        I('jan', 400, 56, hd('JAN code') + '<div class="tretail-stripes"></div><div class="tretail-code" style="text-align:center">4 912345 678904</div>' +
          li('One code per SKU; the POS looks up name and price by it.'), { w: 340, cls: 'card purple tretail-card' }) +
        I('bcap', BX, 46, 'One item: cost ' + yen(COST) + ', price ' + yen(PRICE), { w: 700, cls: 'tretail-cap' }) +
        I('b0', BX, 72, '<b>' + yen(COST) + '</b><small>cost</small>', { w: Math.round(COST * BS) - 2, h: 50, cls: 'tretail-seg gray' }) +
        I('b1', BX + Math.round(COST * BS), 72, '<b>' + yen(PRICE - COST) + '</b><small>margin</small>', { w: Math.round((PRICE - COST) * BS) - 2, h: 50, cls: 'tretail-seg green' }) +
        I('m0', BX, 140, K.tile('Margin · on price', pct(MARGIN), yen(PRICE - COST) + ' ÷ ' + yen(PRICE)), { w: 250, cls: 'tretail-tile green' }) +
        I('m1', BX + 270, 140, K.tile('Markup · on cost', pct(MARKUP, 1), yen(PRICE - COST) + ' ÷ ' + yen(COST)), { w: 250, cls: 'tretail-tile blue' }) +
        I('dcap', BX, 232, 'Marked down to ' + yen(MD_PRICE), { w: 700, cls: 'tretail-cap' }) +
        I('d0', BX, 256, '<b>' + yen(COST) + '</b><small>cost</small>', { w: Math.round(COST * BS) - 2, h: 50, cls: 'tretail-seg gray' }) +
        I('d1', BX + Math.round(COST * BS), 256, '<b>' + yen(MD_PRICE - COST) + '</b>', { w: Math.round((MD_PRICE - COST) * BS) - 2, h: 50, cls: 'tretail-seg red' }) +
        I('m2', BX + 540, 140, K.tile('Margin after markdown', pct(MD_MARGIN, 1), yen(MD_PRICE - COST) + ' ÷ ' + yen(MD_PRICE)), { w: 180, cls: 'tretail-tile red' }) +
        I('m3', BX + 540, 240, K.tile('Units to earn ' + yen(PRICE - COST), '×' + UNITS, 'instead of ×1'), { w: 180, cls: 'tretail-tile amber' }) +
        I('note', 16, 332, '', { w: 768, cls: 'card gray tretail-card' }) +
        I('moral', 0, 392, '<span>Know your format, count in SKUs, think in margin</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1'), say: 'Retail comes in <b>formats</b>; each is built for a different shopping trip.', run: function (a) {
          note(a, li('Figures are typical and rounded; real stores vary a lot.'));
          st.paint(a, cards + ' note');
          st.mark(a, cards, '', 'tretail-dim');
        }, wait: 3400 },
        { line: at('cvs', 'sm'), say: 'A <b>convenience store</b> packs about 3,000 items into a small shop near home; a <b>supermarket</b> carries far more for the weekly shop.', run: function (a) {
          note(a, li('Small shelf space means every item must earn its place: that is why konbini replace slow sellers quickly.'));
          st.paint(a, cards + ' note');
          st.mark(a, cards, 'f2 f3', 'tretail-dim');
        }, wait: 3800 },
        { line: at('dept', 'ec'), say: 'A <b>department store</b> sells brands, service and gifts; <b>e-commerce</b> has an endless aisle but pays for delivery.', run: function (a) {
          note(a, li('Many Japanese department stores use ' + jp('消化仕入', 'shōka shiire', 'consignment buying') + ': the store books the purchase only when the item sells, so the brand carries the stock risk.'));
          st.paint(a, cards + ' note');
          st.mark(a, cards, 'f0 f1', 'tretail-dim');
        }, wait: 4200 },
        { line: at('h2', 'sku'), say: 'Retailers count in <b>SKUs</b> (stock keeping units): one T-shirt in ' + COLORS.length + ' colours and ' + SIZES.length + ' sizes is ' + SKUS + ' SKUs.', run: function (a) {
          note(a, li('Each SKU has its own stock, sales and price. A supermarket manages thousands of them per store.'));
          st.paint(a, 'sku note');
        }, wait: 3800 },
        { line: at('jan'), say: 'Each SKU carries a <b>JAN code</b>, Japan’s name for the 13-digit EAN barcode. The POS scans it to find the name and price.', run: function (a) {
          note(a, li('Same product, same code, in every store: that is what lets sales data be added up across a chain.'));
          st.paint(a, 'sku jan note');
        }, wait: 3800 },
        { line: at('h3', 'margin'), say: '<b>Margin</b> is profit as a share of the <b>price</b>: ' + yen(PRICE - COST) + ' on ' + yen(PRICE) + ' is ' + pct(MARGIN) + '.', run: function (a) {
          note(a, li('Retailers plan and report in margin, because sales are what the till records.'));
          st.paint(a, 'bcap b0 b1 m0 note');
        }, wait: 3600 },
        { line: at('markup'), say: '<b>Markup</b> is the same ' + yen(PRICE - COST) + ' as a share of the <b>cost</b>: ' + pct(MARKUP, 1) + '. Mixing the two is a classic mistake.', run: function (a) {
          note(a, li('“We add 30%” on cost gives only ' + pct(0.3 / 1.3, 1) + ' margin, not 30%.'));
          st.paint(a, 'bcap b0 b1 m0 m1 note');
        }, wait: 3800 },
        { line: at('markdown'), say: 'A <b>markdown</b> to ' + yen(MD_PRICE) + ' leaves only ' + yen(MD_PRICE - COST) + ': margin falls to ' + pct(MD_MARGIN, 1) + ', and you must sell ' + UNITS + ' units to earn what one did.', run: function (a) {
          note(a, li('That is why good buying and forecasting matter: every unsold item ends up marked down or thrown away.'));
          st.paint(a, 'bcap b0 b1 m0 m1 dcap d0 d1 m2 m3 note');
        }, wait: 4200 },
        { line: at('take'), say: 'Know your <b>format</b>, count in <b>SKUs</b> and think in <b>margin</b>: the rest of the track builds on these three.', run: function (a) {
          st.paint(a, 'bcap b0 b1 m0 m1 dcap d0 d1 m2 m3 moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'store-formats': {
        facts: [['SKU', 'Stock keeping unit: one sellable variant with its own stock count.'],
          ['JAN code', 'Japanese Article Number: Japan’s name for the EAN-13 barcode (8-digit short form too).'],
          ['Margin vs markup', 'Margin divides by price, markup divides by cost: 30% margin = 42.9% markup.'],
          ['消化仕入 (consignment buying)', 'The department store records the purchase only when the item sells.']],
        pitfalls: ['Quoting markup when the plan asks for margin, which overstates profit.',
          'Adding SKUs without removing any: stock, space and work grow faster than sales.',
          'Treating markdowns as free promotions: each one cuts margin sharply.'],
        uses: ['Pricing a new product from its cost and a target margin.', 'Range reviews that cut slow SKUs from the shelf.',
          'Choosing a format for a new site (traffic, size, local shoppers).'],
        interview: [{ q: 'An item costs ¥700. What price gives a 30% margin, and what markup is that?',
          a: 'Price = cost ÷ (1 − margin) = 700 ÷ 0.7 = ¥1,000. Markup = 300 ÷ 700 ≈ 42.9%.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
