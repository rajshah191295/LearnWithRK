/* Fashion & Apparel track: Foundations lessons (level 'core'): how a garment makes money, the season
 * calendar and lead times, and the four business models (wholesale brand, SPA, fast fashion, luxury).
 * Also defines the small stage kit (window.TFASHION) that the other three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires), so jumping lands on the same picture as playback. Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tfashion-.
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
    /* millions of yen, e.g. ¥6.96M */
    ym: function (n, d) { return (n < 0 ? '−' : '') + '¥' + (Math.abs(n) / 1e6).toFixed(d === undefined ? 2 : d) + 'M'; },
    pct: function (x, d) { return (x * 100).toFixed(d || 0) + '%'; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    keys: function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); },
    /* fmt('Sold {0} of {1}', a, b): one translatable sentence with numbered holes */
    fmt: function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tfashion-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    jp: function (j, r, e) {
      return '<span class="tfashion-jp">' + j + '</span> <span class="tfashion-ro">' + r + '</span>' + (e ? ' <span class="tfashion-en">· ' + e + '</span>' : '');
    },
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
            if (i < 0 || !arguments[k]) throw new Error('fashion ' + name + ': no notes line ' + arguments[k]);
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
          list(on).forEach(function (k) { keep[k] = 1; });
          list(on).forEach(function (k) { if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('fashion ' + pre + ': unknown key ' + k); });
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
  window.TFASHION = K;

  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp, F = K.fmt;
  var S = [];

  /* ======================= 1. How a garment makes money ======================= */
  (function () {
    var st = K.stage('tfashion-c1-');
    var I = st.I;
    var nt = K.notes('garment-money', [
      ['h1', '# One jacket, from factory to till'],
      ['fob', 'Factory price (FOB): fabric + trims + sewing + factory margin'],
      ['landed', 'Landed cost: + freight, insurance, import duty, handling'],
      ['whole', 'Wholesale price: what the brand charges the store'],
      ['ticket', 'Ticket price: what the customer sees on the tag'],
      ['', ''],
      ['h2', '# Then the season happens'],
      ['md', 'Not everything sells at full price: markdowns'],
      ['real', 'Realised margin < planned margin (IMU)'],
      ['', ''],
      ['h3', '# Kumo Apparel jacket (fictional)'],
      ['num', 'FOB ¥2,000 · landed ¥2,400 · wholesale ¥4,800 · ticket ¥12,000'],
      ['mult', 'Ticket ÷ FOB = 6×: the multiple pays for risk'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'Fashion makes its money in full-price sell-through']
    ]);
    var at = nt.at;
    /* factory price parts (yen per jacket) */
    var FOB_PARTS = [['Fabric', 900], ['Trims (buttons, zip, labels)', 200], ['Cut, make, trim (sewing)', 600], ['Factory overhead and profit', 300]];
    var FOB = sum(FOB_PARTS.map(function (p) { return p[1]; }));
    var LAND_PARTS = [['Freight and insurance', 150], ['Import duty (example 10%)', 200], ['Port and handling', 50]];
    var LANDED = FOB + sum(LAND_PARTS.map(function (p) { return p[1]; }));
    var WHOLE = LANDED * 2, TICKET = WHOLE * 2.5;
    var BRAND_GM = (WHOLE - LANDED) / WHOLE, IMU = (TICKET - WHOLE) / TICKET;
    /* the season: 100 jackets bought by the store */
    var UNITS = 100, FULL = 60, MD_OFF = 0.5, MD_PRICE = TICKET * (1 - MD_OFF);
    var PLAN_REV = UNITS * TICKET, REV = FULL * TICKET + (UNITS - FULL) * MD_PRICE, AVG = REV / UNITS;
    var COST = UNITS * WHOLE, REAL = (REV - COST) / REV, MULT = TICKET / FOB;
    if (FOB !== 2000 || LANDED !== 2400 || WHOLE !== 4800 || TICKET !== 12000 || BRAND_GM !== 0.5 || IMU !== 0.6 ||
      REV !== 960000 || AVG !== 9600 || REAL !== 0.5 || MULT !== 6 || PLAN_REV !== 1200000) throw new Error('garment-money: data');
    var COLS = [['Factory price (FOB)', FOB, 'gray'], ['Landed cost', LANDED, 'blue'], ['Wholesale price', WHOLE, 'purple'], ['Ticket price', TICKET, 'green']];
    var BASE = 330, SC = 0.02, X0 = 40, DX = 136, CW = 84;
    var col = function (k) { return 'col' + k + ' val' + k + ' xl' + k; };
    var upto = function (n) { return range(n + 1).map(col).join(' ') + ' axis cap'; };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var SEGW = 520;
    S.push({
      level: 'core', id: 'garment-money', title: 'How a Garment Makes Money', pillar: 'Business', file: 'garment-money.md',
      tag: 'A jacket’s ticket price is <b>six times</b> its factory price, and markdowns decide how much of that is real.',
      code: nt.code,
      html:
        I('axis', X0 - 10, BASE, '', { w: 4 * DX - 30, h: 2, cls: 'tfashion-axis' }) +
        COLS.map(function (c, k) {
          var x = X0 + k * DX, h = Math.round(c[1] * SC);
          return I('col' + k, x, BASE - h, '', { w: CW, h: h, cls: 'tfashion-col ' + c[2] }) +
            I('val' + k, x - 16, BASE - h - 22, yen(c[1]), { w: CW + 32, cls: 'tfashion-val' }) +
            I('xl' + k, x - 18, BASE + 8, c[0], { w: CW + 36, cls: 'tfashion-xl' });
        }).join('') +
        I('r0', X0 + CW - 2, 196, '×1.2', { w: 56, cls: 'tfashion-tag gray' }) +
        I('r1', X0 + DX + CW - 2, 160, '×2', { w: 56, cls: 'tfashion-tag purple' }) +
        I('r2', X0 + 2 * DX + CW - 2, 120, '×2.5', { w: 56, cls: 'tfashion-tag green' }) +
        I('cap', 24, 40, 'One Kumo Apparel jacket (fictional)', { w: 560, cls: 'tfashion-cap' }) +
        I('side', 600, 56, '', { w: 188, cls: 'card gray tfashion-side' }) +
        /* the season */
        I('bcap', 24, 70, F('The store bought {0} jackets at {1} each', UNITS, yen(WHOLE)), { w: 560, cls: 'tfashion-cap' }) +
        I('b0', 30, 100, '<span>' + F('{0} at full price', FULL) + '</span>', { w: Math.round(SEGW * FULL / UNITS), h: 46, cls: 'tfashion-seg blue' }) +
        I('b1', 30 + Math.round(SEGW * FULL / UNITS), 100, '<span>' + F('{0} at 50% off', UNITS - FULL) + '</span>', { w: Math.round(SEGW * (UNITS - FULL) / UNITS), h: 46, cls: 'tfashion-seg amber' }) +
        I('t0', 30, 176, K.tile('Planned sales', yen(PLAN_REV), F('{0} × {1}', UNITS, yen(TICKET))), { w: 164, cls: 'tfashion-tile gray' }) +
        I('t1', 208, 176, K.tile('Actual sales', yen(REV), F('average {0}', yen(AVG))), { w: 164, cls: 'tfashion-tile amber' }) +
        I('t2', 386, 176, K.tile('Cost of 100 jackets', yen(COST)), { w: 164, cls: 'tfashion-tile purple' }) +
        I('t3', 30, 276, K.tile('Planned margin (IMU)', pct(IMU)), { w: 250, cls: 'tfashion-tile gray' }) +
        I('t4', 300, 276, K.tile('Realised margin', pct(REAL), F('{0} points lost to markdowns', Math.round((IMU - REAL) * 100))), { w: 250, cls: 'tfashion-tile red' }) +
        I('moral', 0, 392, '<span>Fashion makes its money in full-price sell-through</span>', { w: 800, cls: 'moral tfashion-moral' }),
      steps: [
        { line: at('h1', 'ticket'), say: 'A jacket hangs in a store with a <b>' + yen(TICKET) + '</b> tag. Where does that money go? Follow it from the factory to the till.', run: function (a) {
          side(a, 'The price ladder', ['Factory → importer → brand → store.', 'Each step adds cost, margin and risk.']);
          st.paint(a, col(3) + ' axis cap side');
        }, wait: 3600 },
        { line: at('fob'), say: F('The factory sells the jacket for <b>{0}</b> “FOB” (free on board): loaded on the ship, ready to export.', yen(FOB)), run: function (a) {
          side(a, 'Factory price · FOB', FOB_PARTS.map(function (p) { return p[0] + ' <b>' + yen(p[1]) + '</b>'; }));
          st.paint(a, upto(0) + ' side');
          a.flash(st.id('col0'));
        }, wait: 3800 },
        { line: at('landed'), say: F('Shipping, insurance, import duty and handling bring it to a <b>landed cost</b> of {0} in the warehouse.', yen(LANDED)), run: function (a) {
          side(a, 'Landed cost', LAND_PARTS.map(function (p) { return p[0] + ' <b>+' + yen(p[1]) + '</b>'; }));
          st.paint(a, upto(1) + ' r0 side');
        }, wait: 3800 },
        { line: at('whole'), say: F('The brand sells it to stores for <b>{0}</b>, twice the landed cost: a {1} gross margin that pays for design, samples and sales teams.', yen(WHOLE), pct(BRAND_GM)), run: function (a) {
          side(a, 'Wholesale price', ['The brand’s margin pays designers, samples, showrooms and unsold returns.']);
          st.paint(a, upto(2) + ' r0 r1 side');
        }, wait: 4000 },
        { line: at('ticket'), say: F('The store prices it at <b>{0}</b>, 2.5× wholesale. Its planned margin, the <b>initial markup (IMU)</b>, is {1}.', yen(TICKET), pct(IMU)), run: function (a) {
          side(a, 'Ticket price', ['IMU = (ticket − cost) ÷ ticket.', 'It must pay staff, rent and the markdowns to come.']);
          st.paint(a, upto(3) + ' r0 r1 r2 side');
          a.flash(st.id('col3'));
        }, wait: 4000 },
        { line: at('h2', 'md'), say: F('Then the season happens. Of {0} jackets, only <b>{1}</b> sell at full price; the other {2} go at 50% off.', UNITS, FULL, UNITS - FULL), run: function (a) {
          side(a, 'Markdowns', ['A markdown is a permanent price cut.', 'Weather, trends and sizes all decide who buys.']);
          st.paint(a, 'bcap b0 b1 side');
        }, wait: 3800 },
        { line: at('real'), say: F('Sales are <b>{0}</b>, not {1}: the average price fell to {2}.', yen(REV), yen(PLAN_REV), yen(AVG)), run: function (a) {
          side(a, 'Money in', ['Planned sales assume every unit sells at the ticket price.', 'That almost never happens.']);
          st.paint(a, 'bcap b0 b1 t0 t1 t2 side');
        }, wait: 3800 },
        { line: at('real'), say: F('So the planned {0} margin becomes a <b>realised {1}</b>. Ten points of margin went to markdowns.', pct(IMU), pct(REAL)), run: function (a) {
          side(a, 'Realised margin', ['(sales − cost) ÷ sales, after markdowns.', 'Buyers are judged on this number.']);
          st.paint(a, 'bcap b0 b1 t0 t1 t2 t3 t4 side');
        }, wait: 3800 },
        { line: at('h3', 'num', 'mult'), say: F('Ticket ÷ factory price = <b>{0}×</b>. That multiple is not greed: it pays for guessing demand months ahead, and for the units that do not sell.', MULT), run: function (a) {
          side(a, 'Why 6×?', ['Unsold stock, markdowns, samples, stores and staff.', 'Lower risk → lower multiple.']);
          st.paint(a, upto(3) + ' r0 r1 r2 side');
        }, wait: 4200 },
        { line: at('h4', 'take'), say: 'Every extra jacket sold at <b>full price</b> moves the realised margin back towards the plan. The rest of this track is about how.', run: function (a) {
          side(a, 'Takeaway', ['Watch full-price sell-through and markdowns.', 'Next: why the bet is placed so early.']);
          st.paint(a, 'bcap b0 b1 t0 t1 t2 t3 t4 side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'garment-money': {
        facts: [['FOB (free on board)', 'An Incoterms rule: the seller’s price covers the goods loaded on the ship; the buyer pays freight from there.'],
          ['Landed cost', 'FOB + freight + insurance + import duty + handling: the real cost in your warehouse.'],
          ['IMU (initial markup)', '(ticket price − cost) ÷ ticket price: the margin you plan before any markdown.'],
          ['Realised (maintained) margin', 'The margin after markdowns, discounts and shrink: the one that pays the bills.'],
          ['CMT', 'Cut, make, trim: the sewing part of the factory price.']],
        pitfalls: ['Comparing factory quotes without adding freight and duty: a cheaper FOB can mean a dearer landed cost.',
          'Reporting IMU as if it were the margin you will earn.',
          'Cutting the factory price by ¥100 while ignoring a 10-point markdown problem.'],
        uses: ['Costing a new style before the buy is approved.', 'Choosing between two factories or two countries of origin.',
          'Explaining to finance why the ticket price is a multiple of cost.'],
        interview: [{ q: 'A jacket has a 60% initial markup, but 40% of units sell at half price. What is the realised margin?',
          a: 'Per 100 units at ticket ¥12,000 and cost ¥4,800: sales = 60 × 12,000 + 40 × 6,000 = ¥960,000; cost ¥480,000; realised margin = 50%. Markdowns took 10 points.' }]
      }
    });
  })();

  /* ======================= 2. The season calendar and lead times ======================= */
  (function () {
    var st = K.stage('tfashion-c2-');
    var I = st.I;
    var nt = K.notes('season-calendar', [
      ['h1', '# Two main seasons'],
      ['ssaw', 'SS = spring/summer · AW = autumn/winter'],
      ['', ''],
      ['h2', '# AW 2027, planned from September 2026'],
      ['p0', 'Trend and concept: Sep–Oct 2026'],
      ['p1', 'Design and range plan: Nov–Jan'],
      ['p2', 'Samples and costing: Jan–Mar'],
      ['p3', 'Buy: orders placed in March 2027'],
      ['p4', 'Fabric and making: Apr–Jun'],
      ['p5', 'Shipping and customs: Jul'],
      ['p6', 'In store at full price: Aug–Nov'],
      ['p7', 'Markdown and sale: Dec–Jan 2028'],
      ['', ''],
      ['h3', '# What it means'],
      ['lead', 'Money is committed 5 months before the first sale'],
      ['now', 'Today (Dec 2026): three seasons are live at once'],
      ['chase', 'Chase re-orders: about 6 weeks, from booked fabric'],
      ['', ''],
      ['take', '→ Long lead time = big bets on unknown demand']
    ]);
    var at = nt.at;
    /* months from Sep 2026 (index 0) to Jan 2028 (index 16) */
    var NM = 17, X0 = 152, MW = 35, Y0 = 76, RH = 24;
    var month = function (i) { return (8 + i) % 12 + 1; };
    /* phases of AW27: [name, start, end (exclusive), tone] */
    var PH = [['Trend and concept', 0, 2, 'gray'], ['Design and range plan', 2, 5, 'purple'], ['Samples and costing', 4, 7, 'blue'],
      ['Buy (orders placed)', 6, 7, 'red'], ['Fabric and making', 7, 10, 'amber'], ['Shipping and customs', 10, 11, 'gray'],
      ['In store, full price', 11, 15, 'green'], ['Markdown and sale', 15, 17, 'red']];
    var BUY = PH[3][1], FIRST_SALE = PH[6][1], LEAD = FIRST_SALE - BUY, CONCEPT_TO_SHELF = FIRST_SALE - PH[0][1];
    var TODAY = 3 + 23 / 31; /* 24 December 2026 */
    var CHASE_WEEKS = 6, CHASE_START = 12, CHASE_END = CHASE_START + CHASE_WEEKS * 7 / 30.4;
    if (LEAD !== 5 || CONCEPT_TO_SHELF !== 11 || month(0) !== 9 || month(4) !== 1 || month(16) !== 1 || PH[7][2] !== NM) throw new Error('season-calendar: data');
    var mx = function (m) { return Math.round(X0 + m * MW); };
    var bars = function (n) { return range(n).map(function (k) { return 'pl' + k + ' pb' + k; }).join(' '); };
    var axis = 'yr0 yr1 yr2 ' + K.keys('m', NM);
    var note = function (a, html) { st.text(a, 'note', html); };
    S.push({
      level: 'core', id: 'season-calendar', title: 'The Season Calendar and Lead Times', pillar: 'Calendar', file: 'season-calendar.md',
      tag: 'An autumn coat is designed almost a year before it reaches the store, and paid for <b>five months</b> before the first sale.',
      code: nt.code,
      html:
        I('yr0', mx(0), 34, '2026', { w: 4 * MW, cls: 'tfashion-yr' }) +
        I('yr1', mx(4), 34, '2027', { w: 12 * MW, cls: 'tfashion-yr' }) +
        I('yr2', mx(16), 34, '2028', { w: MW + 10, cls: 'tfashion-yr' }) +
        range(NM).map(function (i) { return I('m' + i, mx(i), 54, String(month(i)), { w: MW, cls: 'tfashion-mon' + (month(i) === 1 ? ' tfashion-jan' : '') }); }).join('') +
        PH.map(function (p, k) {
          return I('pl' + k, 16, Y0 + k * RH, p[0], { w: 132, h: RH - 4, cls: 'tfashion-plab' }) +
            I('pb' + k, mx(p[1]) + 1, Y0 + k * RH, '', { w: (p[2] - p[1]) * MW - 2, h: RH - 6, cls: 'tfashion-gbar ' + p[3] });
        }).join('') +
        I('buyline', mx(BUY), Y0 - 4, '', { w: 2, h: 8 * RH + 4, cls: 'tfashion-vline red' }) +
        I('gap', mx(BUY) + 4, Y0 + 6 * RH + 22, F('{0} months: paid, not yet selling', LEAD), { w: LEAD * MW - 8, cls: 'tfashion-tag red' }) +
        I('today', Math.round(X0 + TODAY * MW), 30, '', { w: 2, h: 8 * RH + 104, cls: 'tfashion-vline purple' }) +
        I('todayl', Math.round(X0 + TODAY * MW) + 6, 32, 'Today · 24 Dec 2026', { w: 140, cls: 'tfashion-flag purple' }) +
        I('o0l', 16, Y0 + 8 * RH + 6, 'AW 2026 season', { w: 132, h: RH - 4, cls: 'tfashion-plab' }) +
        I('o0', mx(0) + 1, Y0 + 8 * RH + 6, '<span>full price → sale</span>', { w: 5 * MW - 2, h: RH - 6, cls: 'tfashion-gbar tfashion-glab green' }) +
        I('o1l', 16, Y0 + 9 * RH + 6, 'SS 2027 season', { w: 132, h: RH - 4, cls: 'tfashion-plab' }) +
        I('o1', mx(1) + 1, Y0 + 9 * RH + 6, '<span>making → shipping</span>', { w: 4 * MW - 2, h: RH - 6, cls: 'tfashion-gbar tfashion-glab amber' }) +
        I('chase', mx(CHASE_START), Y0 + 6 * RH + 4, '', { w: Math.round((CHASE_END - CHASE_START) * MW), h: 10, cls: 'tfashion-gbar tfashion-chase purple' }) +
        I('chasel', mx(10), Y0 + 7 * RH + 3, F('chase: {0} weeks', CHASE_WEEKS), { w: 130, cls: 'tfashion-flag purple' }) +
        I('note', 16, 330, '', { w: 768, cls: 'card gray tfashion-card' }) +
        I('moral', 0, 392, '<span>Long lead time means big bets on unknown demand</span>', { w: 800, cls: 'moral tfashion-moral' }),
      steps: [
        { line: at('h1', 'ssaw'), say: 'Fashion runs on <b>seasons</b>: SS (spring/summer) and AW (autumn/winter), often split into smaller drops.', run: function (a) {
          note(a, li('We follow one season, <b>AW 2027</b>: autumn and winter clothes that reach stores in August 2027.'));
          st.paint(a, axis + ' note');
        }, wait: 3400 },
        { line: at('h2', 'p0', 'p1'), say: 'Work starts in <b>September 2026</b>: trend research and a concept, then designs and a <b>range plan</b> (how many styles, at which prices).', run: function (a) {
          note(a, li('The range plan says, for example: 30 knit styles, 4 price points, 3 colour stories.'));
          st.paint(a, axis + ' ' + bars(2) + ' note');
        }, wait: 3800 },
        { line: at('p2'), say: '<b>Samples and costing</b> overlap the design work: factories make samples, buyers try them and agree the price.', run: function (a) {
          note(a, li('Each sample round travels between the design office and the factory, so it takes weeks.'));
          st.paint(a, axis + ' ' + bars(3) + ' note');
        }, wait: 3600 },
        { line: at('p3'), say: 'In <b>March 2027</b> the buyer places the orders. Most of the season’s money is now committed.', run: function (a) {
          note(a, li('After this point, changing the quantity is slow and expensive: fabric is booked and lines are planned.'));
          st.paint(a, axis + ' ' + bars(4) + ' buyline note');
          a.flash(st.id('pb3'));
        }, wait: 3800 },
        { line: at('p4', 'p5'), say: 'Fabric is woven and dyed, garments are sewn, then shipped and cleared through <b>customs</b>.', run: function (a) {
          note(a, li('Fabric is usually the slowest part. Sea freight from Asia adds weeks more.'));
          st.paint(a, axis + ' ' + bars(6) + ' buyline note');
        }, wait: 3600 },
        { line: at('p6', 'p7'), say: 'The coats sell at <b>full price</b> from August to November, then go on <b>sale</b> in December and January.', run: function (a) {
          note(a, li('Japan’s winter sale season starts around New Year; summer sales in July.'));
          st.paint(a, axis + ' ' + bars(8) + ' buyline note');
        }, wait: 3600 },
        { line: at('h3', 'lead'), say: F('From the buy to the first sale is <b>{0} months</b>. From concept to shelf is {1} months.', LEAD, CONCEPT_TO_SHELF), run: function (a) {
          note(a, li('The buyer must guess colours, sizes and quantities for a winter that has not started.'));
          st.paint(a, axis + ' ' + bars(8) + ' buyline gap note');
        }, wait: 4000 },
        { line: at('now'), say: 'Today, <b>24 December 2026</b>, three seasons are live at once: AW26 is on sale, SS27 is shipping, AW27 is being designed.', run: function (a) {
          note(a, li('Merchandisers juggle three seasons every week. Planning systems must hold all of them.'));
          st.paint(a, axis + ' ' + bars(8) + ' today todayl o0 o0l o1 o1l note');
        }, wait: 4200 },
        { line: at('chase'), say: F('To react inside the season, brands book fabric early and <b>chase</b> best-sellers: a re-order in about {0} weeks.', CHASE_WEEKS), run: function (a) {
          note(a, li('Many Japanese retailers plan in <b>52 weeks</b> (' + jp('52週MD', 'gojūni-shū MD') + '), not just two seasons, and adjust weekly.'));
          st.paint(a, axis + ' ' + bars(8) + ' buyline chase chasel note');
        }, wait: 4000 },
        { line: at('take'), say: 'The longer the lead time, the bigger the bet on unknown demand. Shorter lead times and chases <b>reduce the risk</b>.', run: function (a) {
          note(a, li('Next: four business models, four ways to handle this bet.'));
          st.paint(a, axis + ' ' + bars(8) + ' buyline gap chase chasel note moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'season-calendar': {
        facts: [['SS / AW', 'Spring/summer and autumn/winter: the two main seasons, often split into drops or months.'],
          ['Range plan', 'The plan for a season: number of styles, price points, colours and depth.'],
          ['Lead time', 'Time from order to goods in the warehouse; from concept to shelf it is much longer.'],
          ['Chase (re-order)', 'An in-season repeat order of a best-seller, often from fabric booked in advance.'],
          ['52-week MD (52週MD)', 'Weekly merchandising plan used by many Japanese retailers instead of two big seasons.']],
        pitfalls: ['Committing 100% of the budget at the buy, leaving nothing to chase best-sellers.',
          'Planning only one season at a time when three are live at once.',
          'Forgetting that a late shipment loses full-price weeks that never come back.'],
        uses: ['Building the critical-path calendar for a new season.', 'Deciding how much of the buy to hold back for chases.',
          'Explaining to a new IT team why planning data spans 18 months.'],
        interview: [{ q: 'Why does a fashion buyer hold part of the budget back at the start of the season?',
          a: 'Demand is unknown when orders are placed months ahead. Holding budget (open-to-buy) lets the buyer chase best-sellers in season with short lead times instead of being stuck with the first guess.' }]
      }
    });
  })();

  /* ======================= 3. Business models ======================= */
  (function () {
    var st = K.stage('tfashion-c3-');
    var I = st.I;
    var nt = K.notes('business-models', [
      ['h1', '# Four ways to run a fashion business'],
      ['', ''],
      ['whole', 'Wholesale brand: designs and sources, stores sell'],
      ['spa', 'SPA: one company from design to its own stores'],
      ['ff', 'Fast fashion: many styles, small runs, weeks to react'],
      ['lux', 'Luxury: few units, high prices, protect the brand'],
      ['', ''],
      ['h2', '# Same volume, opposite strategies'],
      ['iso', 'SPA 300 styles × 50,000 = fast fashion 5,000 × 3,000'],
      ['', ''],
      ['h3', '# Compare (illustrative figures)'],
      ['cmp', 'Lead time · full-price sell-through · gross margin'],
      ['jp', 'Japan: SPA is strong; department stores host brands'],
      ['', ''],
      ['take', '→ Each model answers: how much to commit, and when?']
    ]);
    var at = nt.at;
    /* [key, model, fictional company, styles per season, units per style, lead weeks, full-price sell-through, gross margin, tone] */
    var M = [['w', 'Wholesale brand', 'Ren Brand', 400, 1500, 36, 0.55, 0.48, 'blue'],
      ['s', 'SPA', 'Sora Basics', 300, 50000, 26, 0.70, 0.50, 'green'],
      ['f', 'Fast fashion', 'Kaze Mode', 5000, 3000, 4, 0.75, 0.55, 'amber'],
      ['l', 'Luxury', 'Atelier Hoshi', 600, 300, 40, 0.85, 0.70, 'purple']];
    var TOT = M.map(function (m) { return m[3] * m[4]; });
    if (TOT[0] !== 600000 || TOT[1] !== 15000000 || TOT[2] !== 15000000 || TOT[3] !== 180000) throw new Error('business-models: data');
    var lg = Math.log10;
    var PX = function (styles) { return 70 + (lg(styles) - 2) / 2 * 380; };
    var PY = function (units) { return 320 - (lg(units) - 2) / 3 * 240; };
    var R = function (k) { return Math.max(12, Math.round(30 * Math.sqrt(TOT[k] / 15000000))); };
    var ISO = 15000000;
    var isoA = [150, ISO / 150], isoB = [10000, ISO / 10000];
    if (Math.round(isoA[1]) !== 100000) throw new Error('business-models: iso');
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var plot = 'ax ay xl yl x0 x1 x2 y0 y1 y2 y3';
    var bub = function (ks) { return ks.split('').map(function (k) { return 'b' + k + ' n' + k; }).join(' '); };
    S.push({
      level: 'core', id: 'business-models', title: 'Wholesale, SPA, Fast Fashion and Luxury', pillar: 'Models', file: 'business-models.md',
      tag: 'SPA and fast fashion can sell the <b>same number of garments</b> with opposite strategies: few styles deep, or many styles shallow.',
      code: nt.code,
      html:
        LL.svg(st.W('iso', 'M ' + PX(isoA[0]).toFixed(1) + ' ' + PY(isoA[1]).toFixed(1) + ' L ' + PX(isoB[0]).toFixed(1) + ' ' + PY(isoB[1]).toFixed(1), { cls: 'dashed', marker: 'none' })) +
        I('ax', 70, 320, '', { w: 380, h: 2, cls: 'tfashion-axis' }) +
        I('ay', 69, 80, '', { w: 2, h: 240, cls: 'tfashion-axisv' }) +
        I('xl', 120, 352, 'Styles per season (log scale) →', { w: 300, cls: 'tfashion-xl' }) +
        I('yl', 8, 46, '↑ Units per style', { w: 200, cls: 'tfashion-cap' }) +
        [100, 1000, 10000].map(function (v, k) { return I('x' + k, PX(v) - 30, 326, K.n(v), { w: 60, cls: 'tfashion-tick' }); }).join('') +
        [100, 1000, 10000, 100000].map(function (v, k) { return I('y' + k, 8, PY(v) - 8, K.n(v), { w: 56, cls: 'tfashion-tick tfashion-r' }); }).join('') +
        M.map(function (m, k) {
          var r = R(k), x = PX(m[3]), y = PY(m[4]);
          return I('b' + m[0], Math.round(x - r), Math.round(y - r), '', { w: 2 * r, h: 2 * r, cls: 'tfashion-dot ' + m[8] }) +
            I('n' + m[0], Math.round(x + r + 6), Math.round(y - 18), '<b>' + m[1] + '</b><small>' + m[2] + '</small>', { w: 130, cls: 'tfashion-blab ' + m[8] });
        }).join('') +
        I('isol', 300, 70, F('{0} units a season', K.n(ISO)), { w: 170, cls: 'tfashion-tag gray' }) +
        I('side', 600, 56, '', { w: 188, cls: 'card gray tfashion-side' }) +
        I('tbl', 16, 60, '<table class="tfashion-tbl"><tr><th></th>' + M.map(function (m) { return '<th class="' + m[8] + '">' + m[1] + '</th>'; }).join('') + '</tr>' +
          '<tr><td>Lead time</td>' + M.map(function (m) { return '<td>' + F('{0} wks', m[5]) + '</td>'; }).join('') + '</tr>' +
          '<tr><td>Full-price sell-through</td>' + M.map(function (m) { return '<td>' + pct(m[6]) + '</td>'; }).join('') + '</tr>' +
          '<tr><td>Gross margin</td>' + M.map(function (m) { return '<td>' + pct(m[7]) + '</td>'; }).join('') + '</tr>' +
          '<tr><td>Who holds unsold stock</td><td>store, or brand via returns</td><td>own stores</td><td>own stores</td><td>own boutiques</td></tr></table>',
        { w: 568, cls: 'card gray tfashion-card' }) +
        I('jpn', 16, 286, li(F('In Japan, the <b>SPA</b> model is strong in casual wear, while many <b>department-store brands</b> sell through {0}: see the Real world level.', jp('消化仕入', 'shōka shiire', 'sale-based buying'))), { w: 568, cls: 'card green tfashion-card' }) +
        I('moral', 0, 392, '<span>Each model answers one question: how much to commit, and when?</span>', { w: 800, cls: 'moral tfashion-moral' }),
      steps: [
        { line: at('h1'), say: 'Plot every fashion company by <b>how many styles</b> it makes and <b>how many units of each</b>. Four models land in very different places.', run: function (a) {
          side(a, 'The map', ['Across: width of the range.', 'Up: depth of each buy.']);
          st.paint(a, plot + ' side');
        }, wait: 3400 },
        { line: at('whole'), say: '<b>Wholesale brand</b>: designs and sources, then sells to department stores and shops. The store decides what reaches the floor.', run: function (a) {
          side(a, 'Wholesale brand', ['Sells collections to stores twice a year.', 'Long lead time, limited view of real sales.']);
          st.paint(a, plot + ' ' + bub('w') + ' side');
        }, wait: 3800 },
        { line: at('spa'), say: '<b>SPA</b> (specialty retailer of private-label apparel): one company owns design, sourcing and its own stores. Few styles, bought very deep.', run: function (a) {
          side(a, 'SPA', ['Basics in many colours and sizes.', 'Huge volume per style lowers the factory price.', 'Sees every sale in its own POS.']);
          st.paint(a, plot + ' ' + bub('ws') + ' side');
        }, wait: 4000 },
        { line: at('ff'), say: '<b>Fast fashion</b>: thousands of styles in small runs. Test, then re-order winners within <b>weeks</b>, often from nearby factories.', run: function (a) {
          side(a, 'Fast fashion', ['Small first buys limit the cost of a wrong guess.', 'Speed beats forecast accuracy.']);
          st.paint(a, plot + ' ' + bub('wsf') + ' side');
        }, wait: 3800 },
        { line: at('h2', 'iso'), say: F('SPA and fast fashion both make <b>{0}</b> units a season: 300 × 50,000 or 5,000 × 3,000. Opposite answers to the same demand.', K.n(ISO)), run: function (a) {
          side(a, 'Deep or wide', ['SPA: bet big on proven basics.', 'Fast fashion: many small bets, then double the winners.']);
          st.paint(a, plot + ' ' + bub('wsf') + ' iso isol side');
        }, wait: 4200 },
        { line: at('lux'), say: '<b>Luxury</b>: few units per style, very high prices, own boutiques. Scarcity and full prices protect the brand.', run: function (a) {
          side(a, 'Luxury', ['Avoids markdowns: discounting hurts the brand.', 'Unsold stock goes to private sales or outlets.']);
          st.paint(a, plot + ' ' + bub('wsfl') + ' iso isol side');
        }, wait: 3800 },
        { line: at('h3', 'cmp'), say: 'Compare them on <b>lead time</b>, <b>full-price sell-through</b> and <b>gross margin</b> (illustrative figures for four fictional companies).', run: function (a) {
          side(a, 'Read the table', ['Short lead time → higher full-price sell-through.', 'Owning stores → owning the unsold stock.']);
          st.paint(a, 'tbl side');
        }, wait: 4400 },
        { line: at('jp'), say: 'In Japan, the <b>SPA</b> model is strong in casual wear, and department stores host many brands on <b>sale-based terms</b>.', run: function (a) {
          side(a, 'Japan', ['SPA chains: own stores, own factories network.', 'Department stores: brand counters with brand staff.']);
          st.paint(a, 'tbl jpn side');
        }, wait: 4000 },
        { line: at('take'), say: 'Every model is an answer to one question: <b>how much to commit, and when</b>. The rest of the track works through that bet.', run: function (a) {
          side(a, 'Takeaway', ['Commit late and small, or early and big.', 'Systems and data follow from that choice.']);
          st.paint(a, plot + ' ' + bub('wsfl') + ' iso isol side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'business-models': {
        facts: [['SPA', 'Specialty retailer of private-label apparel: one company from design to its own stores.'],
          ['Wholesale model', 'The brand sells collections to retailers, who own the shop floor and often the unsold risk.'],
          ['Fast fashion', 'Wide, shallow ranges with very short lead times and quick re-orders of winners.'],
          ['Vertical integration', 'Owning or controlling more steps of the chain: design, sourcing, making, stores.'],
          ['Full-price sell-through', 'Share of units bought that sell before any markdown.']],
        pitfalls: ['Copying fast-fashion speed without nearby factories or booked fabric: you get the cost, not the speed.',
          'Assuming SPA means “cheap”: it means control of the whole chain.',
          'Treating luxury like volume retail and discounting, which damages the brand.'],
        uses: ['Choosing an operating model for a new brand.', 'Explaining why systems differ between a wholesale brand and an SPA.',
          'Judging a supplier’s or client’s risk from where they sit on the map.'],
        interview: [{ q: 'How can an SPA and a fast-fashion retailer sell the same volume with different strategies?',
          a: 'The SPA makes few styles and buys each very deep (e.g. 300 × 50,000), betting on proven basics. Fast fashion makes many styles in small runs (5,000 × 3,000) and re-orders winners quickly. Same total, different risk.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
