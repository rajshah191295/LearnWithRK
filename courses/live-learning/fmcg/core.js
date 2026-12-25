/* Consumer Goods & FMCG track: Foundations lessons (level 'core'): how a maker makes money, brands and
 * portfolios, route to market, sell-in vs sell-out. Also defines the small stage kit (window.TFMCG) that the
 * other three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires), so jumping lands on the same picture as playback. Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tfmcg-.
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
    /* ¥ with one decimal for millions / billions: m(2.6) -> ¥2.6M */
    m: function (n, unit) { return (n < 0 ? '−' : '') + '¥' + (Math.round(Math.abs(n) * 10) / 10).toFixed(Math.abs(n) % 1 ? 1 : 0) + (unit || 'M'); },
    pct: function (x, d) { return (x * 100).toFixed(d || 0) + '%'; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tfmcg-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    row: function (label, value, cls) { return '<div class="tfmcg-row' + (cls ? ' ' + cls : '') + '"><small>' + label + '</small><b>' + value + '</b></div>'; },
    tile: function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); },
    node: function (title, sub) { return '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''); },
    /* notes panel: pairs of [key, line]; at('key', ...) -> line indexes; throws on an unknown key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0 || !arguments[k]) throw new Error('fmcg ' + name + ': no notes line ' + arguments[k]);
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
      return {
        id: id, ids: ids,
        I: function (k, x, y, html, o) {
          o = o || {};
          items.push(k);
          return LL.item(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
        },
        W: function (k, d, o) { wires.push(k); return LL.wire(pre + k, d, o || {}); },
        paint: function (a, on) {
          var keep = {};
          list(on).forEach(function (k) {
            if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('fmcg ' + pre + ': unknown key ' + k);
            keep[k] = 1;
          });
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
    }
  };
  window.TFMCG = K;

  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];

  /* ======================= 1. How an FMCG maker makes money ======================= */
  (function () {
    var st = K.stage('tfmcg-c1-');
    var I = st.I;
    var nt = K.notes('maker-pnl', [
      ['h1', '# How an FMCG Maker Makes Money'],
      ['gross', 'Gross sales: invoiced at list price'],
      ['trade', '- Trade spend: discounts and fees paid to the trade'],
      ['net', 'Net sales = gross sales − trade spend'],
      ['', ''],
      ['h2', '# Below net sales'],
      ['cogs', '- Cost of goods: ingredients, packs, factory'],
      ['gp', 'Gross profit = net sales − cost of goods'],
      ['ap', '- Advertising & promotion (A&P): pull shoppers'],
      ['sga', '- Selling & admin: sales team, logistics, office'],
      ['op', 'Operating profit = gross profit − A&P − S&A'],
      ['', ''],
      ['h3', '# Hoshino Brands, per ¥1,000 at list price'],
      ['ex', 'Net ¥800 · gross profit ¥400 · profit ¥120'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'Push through the trade, pull the shopper']
    ]);
    var at = nt.at;
    /* per ¥1,000 at list price: [label, amount (negative = cost), tone]; totals are computed */
    var WF = [['Gross sales', 1000, 'blue'], ['Trade spend', -200, 'red'], ['Net sales', 0, 'blue'], ['Cost of goods', -400, 'gray'],
      ['Gross profit', 0, 'green'], ['Advertising', -120, 'amber'], ['Selling & admin', -160, 'amber'], ['Operating profit', 0, 'purple']];
    var NET = WF[0][1] + WF[1][1];
    var GP = NET + WF[3][1];
    var OP = GP + WF[5][1] + WF[6][1];
    if (NET !== 800 || GP !== 400 || OP !== 120 || GP / NET !== 0.5 || OP / NET !== 0.15 || -WF[1][1] / WF[0][1] !== 0.2) throw new Error('maker-pnl: data');
    var SPAN = [], run = 0, VAL = [];
    WF.forEach(function (w, k) {
      if (w[1] > 0) { SPAN.push([0, w[1]]); run = w[1]; VAL.push(w[1]); }
      else if (w[1] === 0) { SPAN.push([0, run]); VAL.push(run); }
      else { SPAN.push([run + w[1], run]); run += w[1]; VAL.push(w[1]); }
    });
    if (VAL[2] !== NET || VAL[4] !== GP || VAL[7] !== OP) throw new Error('maker-pnl: waterfall');
    var BASE = 330, SC = 0.25, X0 = 22, DX = 70, CW = 52;
    var cols = range(8).map(function (k) { return 'col' + k + ' val' + k + ' xl' + k; });
    var upto = function (n) { return cols.slice(0, n + 1).join(' ') + ' axis cap side'; };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'core', id: 'maker-pnl', title: 'How an FMCG Maker Makes Money', pillar: 'Business', file: 'maker-pnl.md',
      tag: 'A maker invoices at list price, then gives a <b>fifth</b> back to the trade before it earns a yen.',
      code: nt.code,
      html:
        I('axis', X0 - 8, BASE, '', { w: 7 * DX + CW + 16, h: 2, cls: 'tfmcg-axis' }) +
        WF.map(function (w, k) {
          var lo = SPAN[k][0], hi = SPAN[k][1], x = X0 + k * DX;
          return I('col' + k, x, Math.round(BASE - hi * SC), '', { w: CW, h: Math.max(4, Math.round((hi - lo) * SC)), cls: 'tfmcg-col ' + w[2] }) +
            I('val' + k, x - 9, Math.round(BASE - hi * SC) - 19, yen(VAL[k]), { w: CW + 18, cls: 'tfmcg-val' }) +
            I('xl' + k, x - 8, BASE + 7, w[0], { w: CW + 16, cls: 'tfmcg-xl' });
        }).join('') +
        I('cap', 22, 26, 'Hoshino Brands: ¥1,000 of snacks at list price', { w: 560, cls: 'tfmcg-cap' }) +
        I('side', 598, 50, '', { w: 190, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>Push products through the trade, pull shoppers to the shelf</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'gross'), say: 'Hoshino Brands (a fictional snack and drinks maker) invoices <b>' + yen(WF[0][1]) + '</b> of goods at list price: its <b>gross sales</b>.', run: function (a) {
          side(a, 'Gross sales', ['The list price × cases shipped.', 'Customers are the <b>trade</b>: wholesalers and retailers, not shoppers.']);
          st.paint(a, upto(0));
        }, wait: 3600 },
        { line: at('trade'), say: 'Straight away <b>' + yen(-WF[1][1]) + '</b> goes back as <b>trade spend</b>: discounts, rebates and fees for displays and listings.', run: function (a) {
          side(a, 'Trade spend', ['Often the biggest cost after the goods themselves.', pct(-WF[1][1] / WF[0][1]) + ' of gross sales here.']);
          st.paint(a, upto(1));
          a.flash(st.id('col1'));
        }, wait: 3800 },
        { line: at('net'), say: 'What is left is <b>net sales</b>: ' + yen(NET) + '. This is the top line in the annual report.', run: function (a) {
          side(a, 'Net sales', ['Also called net revenue.', 'Gross-to-net: the gap between list price and what the maker really earns.']);
          st.paint(a, upto(2));
        }, wait: 3600 },
        { line: at('h2', 'cogs'), say: 'Making the snacks costs <b>' + yen(-WF[3][1]) + '</b>: ingredients, packaging, factory labour and energy.', run: function (a) {
          side(a, 'Cost of goods', ['Rises with oil, grain and yen moves.', 'One reason makers ask retailers for price increases.']);
          st.paint(a, upto(3));
        }, wait: 3600 },
        { line: at('gp'), say: '<b>Gross profit</b> is ' + yen(GP) + ', or ' + pct(GP / NET) + ' of net sales. Branded makers earn far more per yen than retailers.', run: function (a) {
          side(a, 'Gross profit', ['Branded goods carry a price premium.', 'That premium must pay for the brand itself.']);
          st.paint(a, upto(4));
          a.flash(st.id('col4'));
        }, wait: 3800 },
        { line: at('ap'), say: '<b>Advertising and promotion</b> (A&amp;P) take ' + yen(-WF[5][1]) + ': TV, digital ads, sampling. This builds the brand that shoppers ask for.', run: function (a) {
          side(a, 'A&amp;P', ['Spent on <b>shoppers</b>, not on the trade.', 'Cut it for long and the brand fades.']);
          st.paint(a, upto(5));
        }, wait: 3800 },
        { line: at('sga'), say: '<b>Selling and admin</b> take ' + yen(-WF[6][1]) + ': key-account teams, field sales, logistics and head office.', run: function (a) {
          side(a, 'Selling &amp; admin', ['Logistics costs rise as truck drivers get scarce.', 'Sales teams cost money per account served.']);
          st.paint(a, upto(6));
        }, wait: 3600 },
        { line: at('op', 'h3', 'ex'), say: '<b>Operating profit</b> is ' + yen(OP) + ': ' + pct(OP / NET) + ' of net sales, ' + pct(OP / WF[0][1]) + ' of the list-price value.', run: function (a) {
          side(a, 'Operating profit', [row('Net sales', yen(NET)) + row('Gross margin', pct(GP / NET)) + row('Operating margin', pct(OP / NET), 'tfmcg-sum')]);
          st.paint(a, upto(7));
          a.flash(st.id('col7'));
        }, wait: 4000 },
        { line: at('h4', 'take'), say: 'Two big levers: <b>trade spend pushes</b> products into stores, <b>A&amp;P pulls</b> shoppers to them. Most of this track is about spending both well.', run: function (a) {
          side(a, 'Push and pull', ['<b>Push</b>: trade spend ' + yen(-WF[1][1]) + '.', '<b>Pull</b>: A&amp;P ' + yen(-WF[5][1]) + '.', 'Together more than profit.']);
          st.paint(a, upto(7) + ' moral');
        }, wait: 4000 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'maker-pnl': {
        facts: [['Gross sales', 'Cases shipped × list price, before any trade deduction.'],
          ['Trade spend', 'Money paid to wholesalers and retailers: price discounts, rebates, display and listing fees.'],
          ['Net sales (net revenue)', 'Gross sales minus trade spend; under modern accounting rules most trade spend reduces revenue rather than counting as a cost.'],
          ['A&P', 'Advertising and consumer promotion: media, sampling, coupons aimed at shoppers.'],
          ['Gross-to-net', 'The bridge from gross sales to net sales; a key report for finance and sales.']],
        pitfalls: ['Celebrating gross sales growth while trade spend grows faster, so net sales fall.',
          'Treating trade spend as a sales cost that nobody owns; it is often bigger than the whole A&P budget.',
          'Cutting A&P to hit a quarter: profit rises now, the brand weakens later.'],
        uses: ['Monthly gross-to-net review between sales and finance.', 'Annual budget: how much to put into push (trade) versus pull (A&P).',
          'Explaining to a retail buyer why a price increase is needed when cost of goods rises.'],
        interview: [{ q: 'Why do FMCG makers report net sales, not gross sales?',
          a: 'Because a large share of list-price sales is given back to the trade as discounts, rebates and fees. Net sales is what the maker actually earns, so it is the real top line; the gap (gross-to-net) is managed as its own KPI.' }]
      }
    });
  })();

  /* ======================= 2. Brands and portfolios ======================= */
  (function () {
    var st = K.stage('tfmcg-c2-');
    var I = st.I;
    var nt = K.notes('brand-portfolio', [
      ['h1', '# Brands and Portfolios'],
      ['brand', 'Brand: a promise shoppers recognise and pay for'],
      ['port', 'Portfolio: all the brands one maker owns'],
      ['', ''],
      ['h2', '# Map each brand'],
      ['axes', 'Share of its category × growth of the category'],
      ['defend', '- Defend & fund: big share, slow category'],
      ['flank', '- Flanker: guards the flagship at another price'],
      ['build', '- Build: small share, fast-growing category'],
      ['fix', '- Fix or exit: small share, shrinking category'],
      ['', ''],
      ['h3', '# Money follows the role'],
      ['ap', 'A&P split by job, not by last year’s sales'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'Every brand needs a clear job']
    ]);
    var at = nt.at;
    /* [name, category, net sales ¥bn, brand share %, category growth %, tone, A&P share %, label x, label y] */
    var B = [
      ['Karin Chips', 'Snacks', 18, 30, -2, 'blue', 30, 474, 276],
      ['Karin Light', 'Snacks', 4, 7, 6, 'blue', 7, 97, 137],
      ['Sora Green Tea', 'Drinks', 12, 15, 5, 'green', 25, 197, 233],
      ['Mugi Barley Tea', 'Drinks', 3, 5, -3, 'gray', 3, 142, 290],
      ['Fuwa Detergent', 'Home care', 9, 22, 0, 'purple', 15, 287, 294],
      ['Pika Protein Bar', 'Snacks', 2, 9, 12, 'amber', 20, 188, 95]
    ];
    var TOTAL = sum(B.map(function (b) { return b[2]; }));
    var APSUM = sum(B.map(function (b) { return b[6]; }));
    if (TOTAL !== 48 || APSUM !== 100 || B[0][2] / TOTAL !== 0.375) throw new Error('brand-portfolio: data');
    var PX = function (share) { return 60 + share * 12.5; };
    var PY = function (g) { return 330 - (g + 5) * 13; };
    var R = function (s) { return Math.round(9 * Math.sqrt(s)); };
    var SPLIT_X = PX(20), SPLIT_Y = PY(3);
    var QUAD = [['qbuild', 60, 70, SPLIT_X - 60, SPLIT_Y - 70, 'Build', 'amber'], ['qlead', SPLIT_X, 70, 560 - SPLIT_X, SPLIT_Y - 70, 'Invest to lead', 'green'],
      ['qfix', 60, SPLIT_Y, SPLIT_X - 60, 330 - SPLIT_Y, 'Fix or exit', 'red'], ['qdef', SPLIT_X, SPLIT_Y, 560 - SPLIT_X, 330 - SPLIT_Y, 'Defend & fund', 'blue tfmcg-qr']];
    var bubs = range(6).map(function (k) { return 'b' + k + ' bl' + k; }).join(' ');
    var quads = QUAD.map(function (q) { return q[0]; }).join(' ');
    var frame = 'xax yax xlab ylab';
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'core', id: 'brand-portfolio', title: 'Brands and Portfolios', pillar: 'Brands', file: 'brand-portfolio.md',
      tag: 'A maker owns a <b>portfolio</b> of brands, and each one needs its own job and its own budget.',
      code: nt.code,
      html:
        QUAD.map(function (q) { return I(q[0], q[1], q[2], '<span>' + q[5] + '</span>', { w: q[3], h: q[4], cls: 'tfmcg-quad ' + q[6] }); }).join('') +
        I('xax', 60, 330, '', { w: 500, h: 2, cls: 'tfmcg-axis' }) +
        I('yax', 60, 60, '', { w: 2, h: 270, cls: 'tfmcg-vaxis' }) +
        I('xlab', 60, 338, 'Brand share of its category →  (0% to 40%)', { w: 500, cls: 'tfmcg-ql' }) +
        I('ylab', 66, 40, '↑ Category growth per year  (−5% to +15%)', { w: 490, cls: 'tfmcg-ql' }) +
        B.map(function (b, k) {
          var r = R(b[2]), x = PX(b[3]), y = PY(b[4]);
          return I('b' + k, x - r, y - r, '', { w: 2 * r, h: 2 * r, cls: 'tfmcg-bub ' + b[5] }) +
            I('bl' + k, b[7], b[8], b[0] + '<small>¥' + b[2] + 'bn · ' + b[3] + '%</small>', { w: 96, cls: 'tfmcg-blab' });
        }).join('') +
        I('side', 586, 50, '', { w: 202, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>Give every brand a job, then fund it for that job</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'brand'), say: 'A <b>brand</b> is a promise shoppers recognise. It lets Hoshino charge more than a no-name pack and still sell.', run: function (a) {
          side(a, 'Karin Chips', ['Flagship brand: ¥' + B[0][2] + 'bn net sales.', 'Shoppers ask for it by name, so stores must stock it.']);
          st.paint(a, 'b0 bl0 side');
        }, wait: 3600 },
        { line: at('port'), say: 'Hoshino owns <b>six brands</b> worth ¥' + TOTAL + 'bn. Bubble size is net sales. Together they are a <b>portfolio</b>.', run: function (a) {
          side(a, 'The portfolio', ['Snacks, drinks and home care.', 'Some brands earn the money, others will earn it later.']);
          st.paint(a, bubs + ' side');
        }, wait: 3800 },
        { line: at('h2', 'axes'), say: 'Place each brand by its <b>share of its category</b> (across) and how fast the <b>category grows</b> (up).', run: function (a) {
          side(a, 'Two questions', ['Are we strong where we play?', 'Is the place we play getting bigger?']);
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side');
        }, wait: 3800 },
        { line: at('defend'), say: 'Karin Chips and Fuwa have a big share of slow categories: <b>defend and fund</b>. Karin Chips alone is ' + pct(B[0][2] / TOTAL, 1) + ' of sales.', run: function (a) {
          side(a, 'Defend &amp; fund', ['Keep the shelf, the price and the quality.', 'Their profit pays for the other brands.']);
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side');
          a.flash(st.ids('b0 b4'));
        }, wait: 3800 },
        { line: at('flank'), say: '<b>Karin Light</b> is a flanker: lower fat, same brand name. It meets a new need without asking shoppers to trust a new name.', run: function (a) {
          side(a, 'Flanker', ['Guards the flagship against rivals and private brands.', 'Risk: it may only take sales from the flagship.']);
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side');
          a.flash(st.id('b1'));
        }, wait: 3800 },
        { line: at('build'), say: '<b>Pika Protein Bar</b> is small, but its category grows ' + B[5][4] + '% a year: <b>build</b> it before rivals take the space.', run: function (a) {
          side(a, 'Build', ['Invest ahead of sales: listings, sampling, ads.', 'Set a date to judge it: grow share or stop.']);
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side');
          a.flash(st.id('b5'));
        }, wait: 3800 },
        { line: at('fix'), say: '<b>Mugi Barley Tea</b> has a small share of a shrinking category: <b>fix or exit</b>. Sell it, cut it back, or give it a new reason to exist.', run: function (a) {
          side(a, 'Fix or exit', ['It still costs shelf space, factory time and sales effort.', 'The Advanced level shows how to cut products safely.']);
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side');
          a.flash(st.id('b3'));
        }, wait: 3800 },
        { line: at('h3', 'ap'), say: 'Money follows the role: Pika gets <b>' + B[5][6] + '%</b> of the A&amp;P budget on just ' + pct(B[5][2] / TOTAL) + ' of sales.', run: function (a) {
          st.text(a, 'side', hd('A&amp;P share vs sales share') + B.map(function (b) { return row(b[0], b[6] + '% · ' + pct(b[2] / TOTAL)); }).join(''));
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side');
        }, wait: 4200 },
        { line: at('h4', 'take'), say: 'A portfolio is managed like investments: <b>clear roles, matching budgets</b>, and a regular review.', run: function (a) {
          side(a, 'Takeaway', ['Defend the earners.', 'Build a few bets on purpose.', 'Fix or exit the rest.']);
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'brand-portfolio': {
        facts: [['Flagship brand', 'The biggest, best-known brand; often most of the profit.'],
          ['Flanker', 'A variant under the same or a related name that covers a nearby need or price point.'],
          ['Master brand vs house of brands', 'One strong name on many products, versus many separate brand names under one company.'],
          ['Brand equity', 'The extra value a name adds: price premium, loyalty, easier listings with retailers.'],
          ['Portfolio review', 'A yearly look at each brand’s role, share, growth and profit.']],
        pitfalls: ['Spreading A&P evenly, so no brand gets enough to move.',
          'Launching flankers that only cannibalise the flagship.',
          'Keeping a weak brand for history’s sake while it uses shelf space and factory time.'],
        uses: ['Annual brand plans and A&P budgets.', 'Deciding which brands to sell, buy or merge.',
          'Explaining to retail buyers what each brand brings to their shelf.'],
        interview: [{ q: 'A brand has a large share of a slowly shrinking category. What is its job in the portfolio?',
          a: 'Usually defend and fund: protect distribution, price and quality efficiently, and use its profit to build brands in growing categories. Heavy new investment rarely pays back in a shrinking category.' }]
      }
    });
  })();

  /* ======================= 3. Route to market ======================= */
  (function () {
    var st = K.stage('tfmcg-c3-');
    var I = st.I;
    var nt = K.notes('route-to-market', [
      ['h1', '# From Factory to Shelf'],
      ['q', 'Who carries Hoshino’s goods to thousands of stores?'],
      ['', ''],
      ['h2', '# Why wholesalers exist'],
      ['direct', '6 makers × 8 retailers direct = 48 links'],
      ['hub', 'Through one wholesaler: 6 + 8 = 14 links'],
      ['job', '- Mixed deliveries, credit, stock, data'],
      ['', ''],
      ['h3', '# Price build-up of one bag'],
      ['price', 'Maker ¥130 → wholesaler ¥140 → shelf ¥200'],
      ['', ''],
      ['h4', '# Channels'],
      ['mix', 'Supermarket · convenience · drugstore · e-commerce'],
      ['fit', '- Each channel needs its own packs and prices'],
      ['', ''],
      ['h5', '# Takeaway'],
      ['take', 'Route to market sets reach, cost and what you see']
    ]);
    var at = nt.at;
    var NM = 6, NR = 8;
    var DIRECT = NM * NR, HUB = NM + NR;
    /* price of one bag, ex-tax: maker price, wholesale price, shelf price */
    var P = [130, 140, 200], COST = 75;
    /* channel mix of Hoshino's net sales, % */
    var MIX = [['Supermarkets', 45, 'blue'], ['Convenience stores', 25, 'green'], ['Drugstores', 15, 'purple'], ['E-commerce', 8, 'amber'], ['Other', 7, 'gray']];
    if (DIRECT !== 48 || HUB !== 14 || sum(MIX.map(function (m) { return m[1]; })) !== 100 || P[2] - P[1] !== 60 || P[1] - P[0] !== 10 || P[0] - COST !== 55) throw new Error('route-to-market: data');
    var MY = function (k) { return 64 + k * 46; }, RY = function (k) { return 50 + k * 36; };
    var MX = 30, MW = 92, RX = 420, RW = 104, HX = 222, HY = 160, HW = 110;
    var mk = range(NM).map(function (k) { return 'm' + k; }).join(' ');
    var rt = range(NR).map(function (k) { return 'r' + k; }).join(' ');
    var dw = range(DIRECT).map(function (k) { return 'd' + k; }).join(' ');
    var hw = range(HUB).map(function (k) { return 'h' + k; }).join(' ');
    var net = mk + ' ' + rt + ' mh rh';
    var wires = '';
    range(NM).forEach(function (i) {
      range(NR).forEach(function (j) {
        wires += st.W('d' + (i * NR + j), 'M ' + (MX + MW) + ' ' + (MY(i) + 13) + ' L ' + RX + ' ' + (RY(j) + 13), { cls: 'tfmcg-wire', marker: 'none' });
      });
    });
    range(NM).forEach(function (i) { wires += st.W('h' + i, 'M ' + (MX + MW) + ' ' + (MY(i) + 13) + ' L ' + HX + ' ' + (HY + 30), { cls: 'tfmcg-wire tfmcg-hot', marker: 'none' }); });
    range(NR).forEach(function (j) { wires += st.W('h' + (NM + j), 'M ' + (HX + HW) + ' ' + (HY + 30) + ' L ' + RX + ' ' + (RY(j) + 13), { cls: 'tfmcg-wire tfmcg-hot', marker: 'none' }); });
    var PT = [['Hoshino sells', P[0], 'purple', 'Cost ' + yen(COST) + ' · keeps ' + yen(P[0] - COST)], ['Wholesaler sells', P[1], 'blue', 'keeps ¥' + (P[1] - P[0])], ['Shelf price', P[2], 'green', 'retailer keeps ¥' + (P[2] - P[1])]];
    var pts = 'p0 p1 p2 pa0 pa1';
    var mixes = range(MIX.length).map(function (k) { return 'x' + k + ' xb' + k; }).join(' ') + ' xcap';
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'core', id: 'route-to-market', title: 'From Factory to Shelf: Route to Market', pillar: 'Distribution', file: 'route-to-market.md',
      tag: 'Most consumer goods reach the shelf through a <b>wholesaler</b>, because it turns thousands of links into a few.',
      code: nt.code,
      html:
        LL.svg(wires) +
        I('mh', MX, 30, '<b>Makers</b>', { w: MW, cls: 'tfmcg-cap' }) +
        I('rh', RX, 22, '<b>Retailers</b>', { w: RW, cls: 'tfmcg-cap' }) +
        range(NM).map(function (k) { return I('m' + k, MX, MY(k), (k === 0 ? 'Hoshino' : 'Maker ' + (k + 1)), { w: MW, h: 26, cls: 'tfmcg-node ' + (k === 0 ? 'purple' : 'gray') }); }).join('') +
        range(NR).map(function (k) { return I('r' + k, RX, RY(k), 'Retailer ' + (k + 1), { w: RW, h: 26, cls: 'tfmcg-node green' }); }).join('') +
        I('hub', HX, HY, K.node('Wholesaler', '問屋 ton’ya'), { w: HW, h: 60, cls: 'tfmcg-node blue tfmcg-on' }) +
        I('cnt', 30, 352, '', { w: 494, cls: 'tfmcg-tag amber' }) +
        PT.map(function (p, k) {
          return I('p' + k, 30 + k * 176, 110, K.tile(p[0], yen(p[1]), p[3]), { w: 150, cls: 'tfmcg-tile ' + p[2] });
        }).join('') +
        I('pa0', 184, 132, '→', { w: 20, cls: 'tfmcg-cap' }) + I('pa1', 360, 132, '→', { w: 20, cls: 'tfmcg-cap' }) +
        I('xcap', 30, 40, 'Where Hoshino’s net sales are made', { w: 494, cls: 'tfmcg-cap' }) +
        MIX.map(function (m, k) {
          return I('x' + k, 30, 76 + k * 52, m[0], { w: 150, cls: 'tfmcg-cap' }) +
            I('xb' + k, 180, 70 + k * 52, '<b>' + m[1] + '%</b>', { w: Math.round(m[1] * 7), h: 30, cls: 'tfmcg-seg ' + m[2] });
        }).join('') +
        I('side', 560, 50, '', { w: 228, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>Your route to market sets your reach, your cost and what you can see</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'q'), say: 'Hoshino’s snacks are sold in <b>thousands of stores</b>. Someone has to move small, mixed loads to each one, every week.', run: function (a) {
          side(a, 'The question', ['Many makers on one side.', 'Many retailers on the other.', 'Who connects them?']);
          st.paint(a, net + ' side');
        }, wait: 3600 },
        { line: at('h2', 'direct'), say: 'If every maker served every retailer directly, ' + NM + ' makers and ' + NR + ' retailers would need <b>' + DIRECT + ' links</b>: orders, trucks, invoices.', run: function (a) {
          side(a, 'Direct', [DIRECT + ' trading links.', 'Each store gets many small deliveries a day.']);
          st.text(a, 'cnt', 'Links: <b>' + DIRECT + '</b>');
          st.paint(a, net + ' ' + dw + ' cnt side');
        }, wait: 4000 },
        { line: at('hub'), say: 'Put a <b>wholesaler</b> in the middle and the same trade needs only <b>' + HUB + ' links</b>. That saving is why wholesalers exist.', run: function (a) {
          side(a, 'Through a wholesaler', [HUB + ' links instead of ' + DIRECT + '.', 'One truck carries many makers’ goods to a store.']);
          st.text(a, 'cnt', 'Links: <b>' + HUB + '</b> instead of ' + DIRECT);
          st.paint(a, net + ' hub ' + hw + ' cnt side');
          a.flash(st.id('hub'));
        }, wait: 4000 },
        { line: at('job'), say: 'A wholesaler does more than carry boxes: it <b>mixes deliveries</b>, gives the retailer <b>credit</b>, holds <b>stock</b> and passes on <b>data</b>.', run: function (a) {
          side(a, 'What a wholesaler does', ['Mixed loads from many makers.', 'Credit and collection of money.', 'Stock close to the stores.', 'Shipment data back to makers.']);
          st.text(a, 'cnt', 'Links: <b>' + HUB + '</b> instead of ' + DIRECT);
          st.paint(a, net + ' hub ' + hw + ' cnt side');
        }, wait: 4200 },
        { line: at('h3', 'price'), say: 'One bag: Hoshino sells it for ' + yen(P[0]) + ', the wholesaler for ' + yen(P[1]) + ', and the shopper pays <b>' + yen(P[2]) + '</b> on the shelf.', run: function (a) {
          side(a, 'Price build-up', ['Each link is paid for its service.', 'The wholesaler’s cut is thin; the retailer’s is larger.']);
          st.paint(a, pts + ' side');
        }, wait: 4000 },
        { line: at('price'), say: 'The retailer keeps <b>' + yen(P[2] - P[1]) + '</b> (' + pct((P[2] - P[1]) / P[2]) + ' of the shelf price) but also pays rent, staff and waste.', run: function (a) {
          side(a, 'Who keeps what', [row('Hoshino', yen(P[0]) + ' (before its costs)') + row('Wholesaler', yen(P[1] - P[0])) + row('Retailer', yen(P[2] - P[1]))]);
          st.paint(a, pts + ' side');
          a.flash(st.id('p2'));
        }, wait: 4000 },
        { line: at('h4', 'mix'), say: 'Hoshino sells through several <b>channels</b>. Supermarkets are the biggest, and e-commerce is small but growing.', run: function (a) {
          side(a, 'Channel mix', ['Big chains may buy direct from the maker.', 'E-commerce adds a route that skips the store.']);
          st.paint(a, mixes + ' side');
        }, wait: 3800 },
        { line: at('fit'), say: 'Each channel needs its own <b>pack sizes, prices and promotions</b>: small packs for convenience stores, multipacks for drugstores, cases online.', run: function (a) {
          side(a, 'Fit the channel', ['Convenience: single packs, new items often.', 'Drugstores: multipacks, low prices.', 'E-commerce: cases, delivered home.']);
          st.paint(a, mixes + ' side');
        }, wait: 4000 },
        { line: at('h5', 'take'), say: 'The route to market decides <b>who you reach, what it costs</b>, and how much you can see of the final shopper.', run: function (a) {
          side(a, 'Takeaway', ['Every link adds service and cost.', 'The more links, the later you see real demand.']);
          st.paint(a, mixes + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'route-to-market': {
        facts: [['Route to market (RTM)', 'The chain of partners and channels a product passes through to reach shoppers.'],
          ['Wholesaler (問屋 ton’ya / 卸 oroshi)', 'Buys from many makers and sells mixed loads to retailers; also gives credit and handles returns.'],
          ['Direct account', 'A retailer the maker ships to directly, without a wholesaler.'],
          ['Channel', 'A type of outlet: supermarket, convenience store, drugstore, discounter, e-commerce.'],
          ['D2C', 'Direct to consumer: the maker sells online to shoppers itself.']],
        pitfalls: ['Cutting out the wholesaler to save its margin, then finding you must do its work yourself.',
          'One price and pack for every channel: convenience and drugstore shoppers buy very differently.',
          'Forgetting that every extra link delays the demand signal you see.'],
        uses: ['Designing how a new product reaches stores in a new region.', 'Negotiating service fees with wholesalers.',
          'Choosing which channels get which pack sizes.'],
        interview: [{ q: 'Why might a maker keep using wholesalers even for large retailers?',
          a: 'Because the wholesaler combines many makers’ goods into one delivery, gives credit, holds stock and handles small orders and returns. Doing that alone often costs the maker more than the wholesaler’s margin.' }]
      }
    });
  })();

  /* ======================= 4. Sell-in vs sell-out ======================= */
  (function () {
    var st = K.stage('tfmcg-c4-');
    var I = st.I;
    var nt = K.notes('sell-in-sell-out', [
      ['h1', '# Sell-in vs Sell-out'],
      ['in', 'Sell-in: what we ship to the trade (our sales)'],
      ['out', 'Sell-out: what shoppers buy at the till (POS)'],
      ['gap', 'The gap sits as stock in the trade'],
      ['', ''],
      ['h2', '# Karin Chips at Sakura Market, 8 weeks'],
      ['fwd', 'Week 3: retailer buys ahead of a promotion'],
      ['promo', 'Week 4: promotion, shoppers buy 140 cases'],
      ['load', 'Week 8: quarter-end push, shoppers unchanged'],
      ['', ''],
      ['h3', '# Weeks of cover'],
      ['woc', 'Stock ÷ weekly sell-out: 240 ÷ 100 = 2.4 weeks'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'Shipments are not sales: shoppers decide']
    ]);
    var at = nt.at;
    var IN = [100, 100, 170, 70, 90, 100, 100, 150];
    var OUT = [100, 100, 100, 140, 100, 100, 100, 100];
    var START = 200;
    var STOCK = [], s = START;
    IN.forEach(function (v, k) { s += v - OUT[k]; STOCK.push(s); });
    var SIN = sum(IN), SOUT = sum(OUT);
    if (SIN !== 880 || SOUT !== 840 || STOCK[7] !== 240 || STOCK[2] !== 270 || STOCK[3] !== 200 || STOCK[7] - START !== SIN - SOUT) throw new Error('sell-in-sell-out: data');
    var BASE = 290, X0 = 44, DX = 64, BW = 22;
    var weeks = range(8);
    var bars = function (kind, n) { return weeks.slice(0, n).map(function (k) { return kind + k; }).join(' '); };
    var ALLIN = bars('i', 8), ALLOUT = bars('o', 8), STK = bars('s', 8), WK = bars('w', 8);
    var frame = 'axis leg ' + WK;
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var hot = function (a, ks) { st.mark(a, weeks.map(function (k) { return 'w' + k; }).join(' '), ks, 'tfmcg-on'); };
    S.push({
      level: 'core', id: 'sell-in-sell-out', title: 'Sell-in vs Sell-out', pillar: 'Key terms', file: 'sell-in-out.md',
      tag: 'The maker books <b>sell-in</b>, but the brand only grows when shoppers buy: <b>sell-out</b>.',
      code: nt.code,
      html:
        I('axis', X0 - 6, BASE, '', { w: 8 * DX, h: 2, cls: 'tfmcg-axis' }) +
        I('leg', X0, 24, '<span style="color:var(--purple)">■</span> Sell-in: shipped to the retailer &nbsp; <span style="color:var(--green)">■</span> Sell-out: bought by shoppers', { w: 520, cls: 'tfmcg-cap' }) +
        weeks.map(function (k) {
          var x = X0 + k * DX;
          return I('i' + k, x, BASE - IN[k], '<span class="tfmcg-bv">' + IN[k] + '</span>', { w: BW, h: IN[k], cls: 'tfmcg-col purple' }) +
            I('o' + k, x + BW + 2, BASE - OUT[k], '<span class="tfmcg-bv">' + OUT[k] + '</span>', { w: BW, h: OUT[k], cls: 'tfmcg-col green' }) +
            I('w' + k, x - 4, BASE + 6, 'W' + (k + 1), { w: 2 * BW + 10, cls: 'tfmcg-tag gray' }) +
            I('s' + k, x - 4, BASE + 36, STOCK[k], { w: 2 * BW + 10, cls: 'tfmcg-tag amber' });
        }).join('') +
        I('slab', X0 - 6, BASE + 62, 'Stock in the trade at week end (cases)', { w: 520, cls: 'tfmcg-cap' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>Shipments are not sales: the shopper decides</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'in'), say: '<b>Sell-in</b> is what Hoshino ships and invoices to Sakura Market (a fictional supermarket chain). It is Hoshino’s revenue.', run: function (a) {
          side(a, 'Sell-in', ['Cases shipped per week.', 'Seen at once in the maker’s own systems.']);
          st.paint(a, frame + ' ' + ALLIN + ' side'); hot(a, '');
        }, wait: 3600 },
        { line: at('out'), say: '<b>Sell-out</b> is what shoppers buy at Sakura’s tills, read from the retailer’s POS data. It is real demand.', run: function (a) {
          side(a, 'Sell-out', ['Cases sold to shoppers per week.', 'The maker sees it only if the retailer shares it.']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' side'); hot(a, '');
        }, wait: 3600 },
        { line: at('gap'), say: 'Whatever is shipped but not yet bought sits as <b>stock in the trade</b>: on Sakura’s shelves and in its warehouse.', run: function (a) {
          side(a, 'The gap', ['Stock = start + sell-in − sell-out.', 'It started at ' + START + ' cases.']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side'); hot(a, '');
        }, wait: 3800 },
        { line: at('h2', 'fwd'), say: 'Week 3: Sakura buys <b>' + IN[2] + ' cases</b> at the promotion price, ahead of the promotion. Stock jumps to ' + STOCK[2] + '.', run: function (a) {
          side(a, 'Forward buying', ['The retailer stocks up while the deal price lasts.', 'Sell-in rises; shoppers have not moved yet.']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side'); hot(a, 'w2');
        }, wait: 3800 },
        { line: at('promo'), say: 'Week 4: the promotion runs. Shoppers buy <b>' + OUT[3] + ' cases</b>, while Hoshino ships only ' + IN[3] + '.', run: function (a) {
          side(a, 'Promotion week', ['Sell-out peaks one week after sell-in.', 'Judge a promotion by sell-out, not by the order.']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side'); hot(a, 'w3');
        }, wait: 3800 },
        { line: at('load'), say: 'Week 8: the sales team pushes <b>' + IN[7] + ' cases</b> to close the quarter. Shoppers still buy ' + OUT[7] + '. Stock climbs to ' + STOCK[7] + '.', run: function (a) {
          side(a, 'Loading the trade', ['Also called pipeline filling.', 'This quarter looks good; next quarter pays for it.']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side'); hot(a, 'w7');
          a.flash(st.id('s7'));
        }, wait: 4000 },
        { line: at('h3', 'woc'), say: '<b>Weeks of cover</b> = stock ÷ weekly sell-out: ' + STOCK[7] + ' ÷ ' + OUT[7] + ' = ' + (STOCK[7] / OUT[7]).toFixed(1) + ' weeks, up from ' + (START / OUT[0]).toFixed(1) + '. Sakura will order less next month.', run: function (a) {
          side(a, 'Weeks of cover', [row('Start', (START / OUT[0]).toFixed(1) + ' weeks') + row('Week 8', (STOCK[7] / OUT[7]).toFixed(1) + ' weeks', 'tfmcg-sum'), 'Too much cover also means old stock and waste.']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side'); hot(a, 'w7');
        }, wait: 4200 },
        { line: at('gap'), say: 'Over 8 weeks, sell-in was <b>' + SIN + '</b> and sell-out ' + SOUT + '. The extra ' + (SIN - SOUT) + ' cases are not sales yet; they are stock.', run: function (a) {
          side(a, 'Eight weeks', [row('Sell-in', SIN) + row('Sell-out', SOUT) + row('Into stock', '+' + (SIN - SOUT), 'tfmcg-sum'), 'Finance reports sell-in; brand health is sell-out.']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side'); hot(a, '');
        }, wait: 4000 },
        { line: at('h4', 'take'), say: 'Watch both lines. <b>Sell-in</b> shows what the trade bought; <b>sell-out</b> shows whether the brand is really growing.', run: function (a) {
          side(a, 'Takeaway', ['Plan with sell-out.', 'Ask for the retailer’s POS data.', 'Be wary of quarter-end spikes.']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side moral'); hot(a, '');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'sell-in-sell-out': {
        facts: [['Sell-in', 'Maker shipments to wholesalers and retailers; the maker’s invoiced sales.'],
          ['Sell-out', 'Sales to shoppers at the till, measured by the retailer’s POS.'],
          ['Sell-through', 'In this industry, often what a wholesaler ships on to retailers.'],
          ['Trade inventory', 'Stock held by wholesalers and retailers between sell-in and sell-out.'],
          ['Weeks of cover', 'Trade stock ÷ average weekly sell-out.']],
        pitfalls: ['Reading a big order as a successful launch before any shopper has bought.',
          'Loading the trade at quarter end: the next quarter starts with a hole.',
          'Comparing sell-in and sell-out without lining up the timing (orders come a week or more earlier).'],
        uses: ['Sales reviews with key accounts using shared POS data.', 'Spotting pipeline filling before it becomes returns or waste.',
          'Building forecasts from shopper demand instead of last year’s orders.'],
        interview: [{ q: 'Sell-in grew 10% this quarter but sell-out grew 2%. What do you check?',
          a: 'Whether the trade is building stock: weeks of cover by account, forward buying ahead of promotions, and quarter-end pushes. If cover is rising, expect weaker orders next quarter, and judge the brand on the 2%.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
