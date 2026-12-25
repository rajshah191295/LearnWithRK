/* Capital Markets & Trading track: Intermediate lessons (level 'mid'): the order book, from order to settlement, front/middle/back office, market data, FIX and latency.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate; yen() writes
 * money the way each language reads it (¥9.6 bn / 96億円).
 * People, companies and figures are fictional examples. Japan facts are structural, as of 2026.
 * General education, not investment or legal advice.
 * CSS: kit classes cmtk- in core.css; each level's ids and classes in its own CSS file. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var JA = !!(window.RK && RK.lang === 'ja');
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var trim = function (v) { return String(parseFloat(v.toFixed(2))); };
  /* money in yen, written the way each language reads it: ¥9.6 bn / 96億円, ¥1.4 m / 140万円 */
  var yen = function (v) {
    var s = v < 0 ? '−' : '', x = Math.abs(v);
    if (JA) {
      if (x >= 1e8) return s + num(+trim(x / 1e8), (x / 1e8) % 1 ? 1 : 0) + '億円';
      if (x >= 1e4) return s + num(+trim(x / 1e4), (x / 1e4) % 1 ? 1 : 0) + '万円';
      return s + num(x) + '円';
    }
    if (x >= 1e9) return s + '¥' + trim(x / 1e9) + ' bn';
    if (x >= 1e6) return s + '¥' + trim(x / 1e6) + ' m';
    return s + '¥' + num(x);
  };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="cmtk-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral cmtk-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) { return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'cmtk-box ' + (t || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'cmtk-tag ' + (t || 'gray') + ' hidden' }); };
  var cap = function (id, x, y, w, html) { return I(id, x, y, html, { w: w, cls: 'cmtk-cap hidden' }); };
  /* the explanation card on the right of the stage */
  var SIDE = function (id) { return I(id, 516, 20, '', { w: 268, cls: 'card gray cmtk-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="cmtk-jp">' + j + '</span> <span class="cmtk-ro">' + r + '</span>' + (e ? ' <span class="cmtk-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('capital-markets ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` (space separated) among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. The order book ======================= */
  /* Sora Air (fictional): [price ¥, quantity]; asks listed from the top of the screen down (highest first) */
  var OB_ASK = [[1003, 300], [1002, 500], [1001, 200]], OB_BID = [[1000, 400], [999, 600], [998, 300]];
  var OB_LIM = [999, 400], OB_MKT = 600;                                   /* new limit buy (price, qty) and market buy qty */
  /* sweep the asks from the best (lowest) price up */
  var OB_FILLS = (function () {
    var left = OB_MKT, out = [];
    OB_ASK.slice().reverse().forEach(function (r) { if (left > 0) { var q = Math.min(left, r[1]); out.push([r[0], q]); left -= q; } });
    if (left) throw new Error('order-book: book too thin');
    return out;
  })();
  var OB_COST = sum(OB_FILLS.map(function (x) { return x[0] * x[1]; }));
  var OB_AVG = OB_COST / OB_MKT, OB_SLIP = OB_COST - OB_MKT * OB_ASK[2][0];
  var OB_LEFT = OB_ASK[1][1] - OB_FILLS[1][1];
  if (OB_FILLS.length !== 2 || OB_FILLS[0][1] !== 200 || OB_FILLS[1][1] !== 400 || OB_COST !== 601000 || OB_AVG.toFixed(2) !== '1001.67' ||
    OB_SLIP !== 400 || OB_LEFT !== 100) throw new Error('order-book: data');
  var ob = notes('order-book', [
    ['h1', '# The order book (Sora Air, fictional)'],
    ['bid', 'Bids: orders to buy, best (highest) on top'],
    ['ask', 'Asks: orders to sell, best (lowest) at the bottom'],
    ['spr', f('Best bid {0} · best ask {1} · spread ¥{2}', num(OB_BID[0][0]), num(OB_ASK[2][0]), OB_ASK[2][0] - OB_BID[0][0])],
    ['b1', ''],
    ['h2', '# Limit order: a price you name'],
    ['lim', f('Buy {0} at {1}: waits in the book', OB_LIM[1], num(OB_LIM[0]))],
    ['pt', 'Price-time priority: best price first, then first come'],
    ['b2', ''],
    ['h3', '# Market order: trade now, any price'],
    ['mkt', f('Buy {0} at market', OB_MKT)],
    ['f1', f('Fills {0} at {1} + {2} at {3}', OB_FILLS[0][1], num(OB_FILLS[0][0]), OB_FILLS[1][1], num(OB_FILLS[1][0]))],
    ['avg', f('Average ¥{0} · {1} more than at the best ask', num(OB_AVG, 2), yen(OB_SLIP))],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Limit order: price certain, fill not'],
    ['t2', 'Market order: fill certain, price not']
  ]);
  var OB_A = ids('cmtm-ob-sk', 3), OB_B = ids('cmtm-ob-bd', 3);
  var OB_ALL = OB_A.concat(OB_B, ['cmtm-ob-hd', 'cmtm-ob-bb', 'cmtm-ob-ba', 'cmtm-ob-sp', 'cmtm-ob-tk', 'cmtm-ob-fl', 'cmtm-ob-av', 'cmtm-ob-side', 'cmtm-ob-moral']);
  var OB_BOOK = OB_A.concat(OB_B).join(' ') + ' cmtm-ob-hd';
  var obRow = function (bq, px, aq) { return '<span class="cmtk-bq">' + bq + '</span><span class="cmtk-px">' + px + '</span><span class="cmtk-aq">' + aq + '</span>'; };
  /* state 0: start · 1: limit buy rests at 999 · 2: market buy has swept the asks */
  var obState = function (a, st) {
    OB_ASK.forEach(function (r, k) {
      var q = r[1];
      if (st === 2 && k === 2) q = 0;
      if (st === 2 && k === 1) q = OB_LEFT;
      a.text(OB_A[k], obRow('', num(r[0]), q ? num(q) : '—'));
      if (st === 2 && k === 2) a.add(OB_A[k], 'cmtk-gone'); else a.rm(OB_A[k], 'cmtk-gone');
    });
    OB_BID.forEach(function (r, k) {
      a.text(OB_B[k], obRow(st >= 1 && r[0] === OB_LIM[0] ? num(r[1]) + ' + <b>' + num(OB_LIM[1]) + '</b>' : num(r[1]), num(r[0]), ''));
    });
    var bestAsk = st === 2 ? OB_ASK[1][0] : OB_ASK[2][0];
    a.text('cmtm-ob-bb', f('Best bid <b>{0}</b>', num(OB_BID[0][0])));
    a.text('cmtm-ob-ba', f('Best ask <b>{0}</b>', num(bestAsk)));
    a.text('cmtm-ob-sp', f('Spread <b>¥{0}</b>', bestAsk - OB_BID[0][0]));
  };
  var obSide = function (a, html) { a.text('cmtm-ob-side', html); };
  var OB_INFO = ' cmtm-ob-bb cmtm-ob-ba cmtm-ob-sp';
  S.push({
    level: 'mid', id: 'order-book', title: 'The Order Book: Limit and Market Orders', pillar: 'Trading', file: 'order-book.md',
    tag: 'An exchange keeps every waiting order in a <b>book</b>. Limit orders wait in it; market orders take from it.',
    code: ob.code,
    html: I('cmtm-ob-hd', 30, 40, '<span>Bid qty</span><span>Price ¥</span><span>Ask qty</span>', { w: 300, cls: 'cmtk-head hidden' }) +
      OB_A.map(function (id, k) { return I(id, 30, 64 + k * 34, '', { w: 300, h: 30, cls: 'cmtk-row red hidden' }); }).join('') +
      OB_B.map(function (id, k) { return I(id, 30, 172 + k * 34, '', { w: 300, h: 30, cls: 'cmtk-row blue hidden' }); }).join('') +
      tag('cmtm-ob-ba', 346, 98, 150, '', 'red') + tag('cmtm-ob-sp', 346, 134, 150, '', 'amber') + tag('cmtm-ob-bb', 346, 172, 150, '', 'blue') +
      I('cmtm-ob-tk', 30, 290, '', { w: 466, cls: 'cmtk-msg blue hidden' }) +
      tag('cmtm-ob-fl', 30, 330, 466, f('Filled {0} at {1} + {2} at {3}', OB_FILLS[0][1], num(OB_FILLS[0][0]), OB_FILLS[1][1], num(OB_FILLS[1][0])), 'green') +
      tag('cmtm-ob-av', 30, 364, 466, f('Average <b>¥{0}</b> · {1} more than {2} shares at the best ask', num(OB_AVG, 2), yen(OB_SLIP), OB_MKT), 'amber') +
      SIDE('cmtm-ob-side') +
      moral('cmtm-ob-moral', 'A limit order waits for its price; a market order takes what the book offers'),
    steps: [
      { line: ob.at('h1', 'bid', 'ask'), say: 'This is the <b>order book</b> for Sora Air shares: buy orders (bids) below, sell orders (asks) above, each with a price and a quantity.', run: function (a) {
        obState(a, 0); mark(a, OB_A.concat(OB_B), '', 'cmtk-hl');
        obSide(a, hd('Reading the book') + li('<b>Bids</b> in blue: people waiting to buy.') + li('<b>Asks</b> in red: people waiting to sell.') + li('Nobody trades until a buyer and a seller agree on a price.'));
        paint(a, OB_ALL, OB_BOOK + ' cmtm-ob-side');
      }, wait: 3800 },
      { line: ob.at('spr'), say: f('The highest bid is {0}, the lowest ask {1}. The gap of ¥{2} is the <b>spread</b>.', num(OB_BID[0][0]), num(OB_ASK[2][0]), OB_ASK[2][0] - OB_BID[0][0]), run: function (a) {
        obState(a, 0); mark(a, OB_A.concat(OB_B), OB_A[2] + ' ' + OB_B[0], 'cmtk-hl');
        obSide(a, hd('Top of the book') + li('<b>Best bid</b> and <b>best ask</b> are the prices you can trade at right now.') + li('A narrow spread means a liquid, cheap-to-trade share.'));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-side');
      }, wait: 3800 },
      { line: ob.at('h2', 'lim'), say: f('A trader sends a <b>limit order</b>: buy {0} at {1} or less. Nobody sells that cheap, so it joins the book and waits.', OB_LIM[1], num(OB_LIM[0])), run: function (a) {
        obState(a, 1); mark(a, OB_A.concat(OB_B), OB_B[1], 'cmtk-hl');
        a.text('cmtm-ob-tk', f('<b>Limit</b> BUY {0} @ ¥{1}', OB_LIM[1], num(OB_LIM[0])));
        obSide(a, hd('Limit order') + li('You set the <b>worst price</b> you accept.') + li('It trades only if the market comes to your price, maybe never.'));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-tk cmtm-ob-side');
        a.flash(OB_B[1]);
      }, wait: 3800 },
      { line: ob.at('pt'), say: f('At {0} there were already {1} shares waiting. The new {2} queue <b>behind</b> them: best price first, then first come.', num(OB_LIM[0]), num(OB_BID[1][1]), OB_LIM[1]), run: function (a) {
        obState(a, 1); mark(a, OB_A.concat(OB_B), OB_B[1], 'cmtk-hl');
        a.text('cmtm-ob-tk', f('<b>Limit</b> BUY {0} @ ¥{1}', OB_LIM[1], num(OB_LIM[0])));
        obSide(a, hd('Price-time priority') + li('1. A better price always goes first.') + li('2. At the same price, the earlier order goes first.') + li('This is why speed matters to some traders.'));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-tk cmtm-ob-side');
      }, wait: 4000 },
      { line: ob.at('h3', 'mkt'), say: f('Now someone sends a <b>market order</b> to buy {0}: "buy now, at whatever price the book offers".', OB_MKT), run: function (a) {
        obState(a, 1); mark(a, OB_A.concat(OB_B), OB_A[2] + ' ' + OB_A[1], 'cmtk-hl');
        a.text('cmtm-ob-tk', f('<b>Market</b> BUY {0}', OB_MKT));
        obSide(a, hd('Market order') + li('No price limit: it takes the best asks one level at a time until it is filled.'));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-tk cmtm-ob-side');
      }, wait: 3600 },
      { line: ob.at('f1'), say: f('It takes all {0} at {1}, then {2} of the {3} at {4}. The order <b>walked up the book</b>.', OB_FILLS[0][1], num(OB_FILLS[0][0]), OB_FILLS[1][1], OB_ASK[1][1], num(OB_FILLS[1][0])), run: function (a) {
        obState(a, 2); mark(a, OB_A.concat(OB_B), OB_A[1], 'cmtk-hl');
        a.text('cmtm-ob-tk', f('<b>Market</b> BUY {0}', OB_MKT));
        obSide(a, hd('Two fills') + li(f('{0} × {1} = {2}', OB_FILLS[0][1], num(OB_FILLS[0][0]), yen(OB_FILLS[0][0] * OB_FILLS[0][1]))) + li(f('{0} × {1} = {2}', OB_FILLS[1][1], num(OB_FILLS[1][0]), yen(OB_FILLS[1][0] * OB_FILLS[1][1]))));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-tk cmtm-ob-fl cmtm-ob-side');
        a.flash('cmtm-ob-fl');
      }, wait: 4000 },
      { line: ob.at('avg'), say: f('The average price is <b>¥{0}</b>. Compared with buying all {1} at the best ask, that cost {2} extra: this is <b>slippage</b>.', num(OB_AVG, 2), OB_MKT, yen(OB_SLIP)), run: function (a) {
        obState(a, 2); mark(a, OB_A.concat(OB_B), '', 'cmtk-hl');
        a.text('cmtm-ob-tk', f('<b>Market</b> BUY {0}', OB_MKT));
        obSide(a, hd('Average price') + li(f('{0} ÷ {1} = ¥{2}', yen(OB_COST), OB_MKT, num(OB_AVG, 2))) + li('Big orders move the price against themselves (<b>market impact</b>).'));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-tk cmtm-ob-fl cmtm-ob-av cmtm-ob-side');
        a.flash('cmtm-ob-av');
      }, wait: 4000 },
      { line: ob.at('spr', 'f1'), say: f('The book has changed: the best ask is now {0} and the spread has widened to ¥{1}. Other traders see it at once.', num(OB_ASK[1][0]), OB_ASK[1][0] - OB_BID[0][0]), run: function (a) {
        obState(a, 2); mark(a, OB_A.concat(OB_B), OB_A[1] + ' ' + OB_B[0], 'cmtk-hl');
        a.text('cmtm-ob-tk', f('<b>Market</b> BUY {0}', OB_MKT));
        obSide(a, hd('Depth and liquidity') + li('<b>Depth</b> is how much is waiting at each price.') + li('A thin book means even a modest order moves the price.'));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-tk cmtm-ob-side');
        a.flash('cmtm-ob-sp');
      }, wait: 3800 },
      { line: ob.at('h4', 't1', 't2'), say: 'The choice is always the same trade-off: a <b>limit</b> order fixes the price but may not fill; a <b>market</b> order fills but may cost more.', run: function (a) {
        obState(a, 2); mark(a, OB_A.concat(OB_B), '', 'cmtk-hl');
        obSide(a, hd('In Japanese') + li(jp('板', 'ita', 'order book')) + li(jp('指値注文', 'sashine chuumon', 'limit order')) + li(jp('成行注文', 'nariyuki chuumon', 'market order')));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-side cmtm-ob-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. From order to settlement ======================= */
  var LC_QTY = 20000, LC_PX = 2000, LC_LIM = 50000000;                    /* the order and the client's credit limit */
  var LC_VAL = LC_QTY * LC_PX, LC_USE = Math.round(100 * LC_VAL / LC_LIM);
  /* Kitsune Securities' trades in Minato Foods today (fictional): bought / sold [shares, average price] */
  var LC_BUY = [50000, 2000], LC_SELL = [42000, 2010];
  var LC_BV = LC_BUY[0] * LC_BUY[1], LC_SV = LC_SELL[0] * LC_SELL[1];
  var LC_NETSH = LC_BUY[0] - LC_SELL[0], LC_NETCASH = LC_BV - LC_SV, LC_GROSS = LC_BV + LC_SV;
  var LC_CUT = Math.round(100 * (1 - LC_NETCASH / LC_GROSS));
  if (LC_VAL !== 4e7 || LC_USE !== 80 || LC_BV !== 1e8 || LC_SV !== 84420000 || LC_NETSH !== 8000 || LC_NETCASH !== 15580000 || LC_GROSS !== 184420000 || LC_CUT !== 92) throw new Error('order-lifecycle: data');
  var lc = notes('order-lifecycle', [
    ['h1', '# The life of an order'],
    ['s1', '1. Client → broker\'s OMS: order captured'],
    ['s2', f('2. Pre-trade check: {0} vs limit {1} → pass', yen(LC_VAL), yen(LC_LIM))],
    ['s3', '3. Router → exchange: matched in the order book'],
    ['s4', '4. Execution report back · trade captured'],
    ['s5', '5. Clearing: the CCP becomes the counterparty'],
    ['s6', '6. Settlement: shares and cash swap (DvP)'],
    ['b1', ''],
    ['h2', '# Netting at the CCP (Kitsune Securities)'],
    ['n1', f('Bought {0} for {1} · sold {2} for {3}', num(LC_BUY[0]), yen(LC_BV), num(LC_SELL[0]), yen(LC_SV))],
    ['n2', f('Settles only: receive {0} shares, pay {1}', num(LC_NETSH), yen(LC_NETCASH))],
    ['b2', ''],
    ['h3', '# Settlement cycle'],
    ['t2', 'T+2: Japan\'s shares settle two business days after the trade'],
    ['t1', 'Shorter cycle = less time at risk, but less time to fix errors']
  ]);
  /* boxes: [id, x, y, title, sub, tone] */
  var LC_BX = [['cmtm-lc-cl', 16, 40, 'Client', 'fund or person', 'blue'], ['cmtm-lc-om', 140, 40, 'OMS', 'broker\'s order system', 'amber'],
    ['cmtm-lc-rt', 264, 40, 'Router', 'picks the venue', 'amber'], ['cmtm-lc-ex', 388, 40, 'Exchange', 'matching engine', 'green'],
    ['cmtm-lc-tc', 388, 176, 'Trade capture', 'confirm, book', 'gray'], ['cmtm-lc-cc', 264, 176, 'CCP', 'clearing house', 'purple'],
    ['cmtm-lc-sd', 140, 176, 'CSD', 'settlement', 'purple'], ['cmtm-lc-ac', 16, 176, 'Client account', 'shares + cash', 'blue']];
  var LC_B = LC_BX.map(function (r) { return r[0]; });
  var LC_W = ids('cmtm-lc-w', 7);
  var LC_WP = ['M 122 72 L 138 72', 'M 246 72 L 262 72', 'M 370 72 L 386 72', 'M 440 106 L 440 174', 'M 386 208 L 370 208', 'M 262 208 L 246 208', 'M 138 208 L 122 208'];
  var LC_T = ids('cmtm-lc-t', 3);
  var LC_TL = [['T', 'Trade · execution report · booking'], ['T+1', 'Confirm and agree details · CCP works out net figures'], ['T+2', 'Settlement: shares and cash swap']];
  var LC_ALL = LC_B.concat(LC_T, ['cmtm-lc-chk', 'cmtm-lc-fill', 'cmtm-lc-net', 'cmtm-lc-side', 'cmtm-lc-moral']);
  var lcUpTo = function (n) { return LC_B.slice(0, n).join(' '); };
  var lcWires = function (n) { return LC_W.slice(0, n).join(' '); };
  var lcSide = function (a, html) { a.text('cmtm-lc-side', html); };
  S.push({
    level: 'mid', id: 'order-lifecycle', title: 'From Order to Settlement', pillar: 'Process', file: 'order-lifecycle.md',
    tag: 'An order is checked, routed and matched in milliseconds; <b>clearing and settlement</b> then take days. Follow one end to end.',
    code: lc.code,
    html: svg(LC_W.map(function (id, k) { return wire(id, LC_WP[k], {}); }).join('')) +
      LC_BX.map(function (r) { return box(r[0], r[1], r[2], 106, 66, r[3], r[4], r[5]); }).join('') +
      tag('cmtm-lc-chk', 16, 118, 354, f('Check: {0} vs limit {1} ({2}%) → <b>pass</b>', yen(LC_VAL), yen(LC_LIM), LC_USE), 'green') +
      tag('cmtm-lc-fill', 16, 118, 354, f('Filled {0} @ ¥{1} · report sent back', num(LC_QTY), num(LC_PX)), 'green') +
      tag('cmtm-lc-net', 16, 254, 476, f('Gross {0} → net {1} cash: <b>{2}% less</b> to move', yen(LC_GROSS), yen(LC_NETCASH), LC_CUT), 'purple') +
      LC_TL.map(function (r, k) { return I(LC_T[k], 16 + k * 160, 296, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 152, h: 92, cls: 'cmtk-box ' + ['gray', 'amber', 'purple'][k] + ' hidden' }); }).join('') +
      SIDE('cmtm-lc-side') +
      moral('cmtm-lc-moral', 'Trading takes milliseconds; clearing and settlement make it final'),
    steps: [
      { line: lc.at('h1', 's1'), say: 'A client sends an order to buy shares. It lands in the broker\'s <b>OMS</b>, the order management system.', run: function (a) {
        lcSide(a, hd('OMS') + li('Records every order and its status: new, partly filled, filled, cancelled.') + li('Knows the client\'s positions and limits.'));
        paint(a, LC_ALL, lcUpTo(2) + ' cmtm-lc-side'); wires(a, LC_W, lcWires(1)); mark(a, LC_B, 'cmtm-lc-om', 'cmtk-on');
      }, wait: 3600 },
      { line: lc.at('s2'), say: f('Before anything leaves the firm, <b>pre-trade checks</b> run: {0} of shares is {1}% of the client\'s {2} limit, so it passes.', yen(LC_VAL), LC_USE, yen(LC_LIM)), run: function (a) {
        lcSide(a, hd('Pre-trade risk checks') + li('Credit or cash limit, maximum order size, price far from the market, banned stocks.') + li('They take microseconds and stop costly mistakes.'));
        paint(a, LC_ALL, lcUpTo(2) + ' cmtm-lc-chk cmtm-lc-side'); wires(a, LC_W, lcWires(1)); mark(a, LC_B, 'cmtm-lc-om', 'cmtk-on');
        a.flash('cmtm-lc-chk');
      }, wait: 4000 },
      { line: lc.at('s3'), say: 'A <b>router</b> sends the order to a trading venue. On the exchange, the <b>matching engine</b> pairs it with sell orders in the book.', run: function (a) {
        lcSide(a, hd('Routing and matching') + li('Where several venues trade the same share, a smart order router looks for the best price.') + li('The matching engine applies price-time priority.'));
        paint(a, LC_ALL, lcUpTo(4) + ' cmtm-lc-side'); wires(a, LC_W, lcWires(3)); mark(a, LC_B, 'cmtm-lc-ex', 'cmtk-on');
        if (!a.instant) a.send('cmtm-lc-om', 'cmtm-lc-ex', f('BUY {0}', num(LC_QTY)));
      }, wait: 3800 },
      { line: lc.at('s4'), say: 'The exchange sends back an <b>execution report</b>. The trade is now done, and it is captured and confirmed in the broker\'s back-office systems.', run: function (a) {
        lcSide(a, hd('After the match') + li('The client sees "filled" within milliseconds.') + li('But no shares or cash have moved yet: that is the job of clearing and settlement.'));
        paint(a, LC_ALL, lcUpTo(5) + ' cmtm-lc-fill cmtm-lc-side'); wires(a, LC_W, lcWires(4)); mark(a, LC_B, 'cmtm-lc-tc', 'cmtk-on');
      }, wait: 4000 },
      { line: lc.at('s5'), say: 'The trade goes to the <b>CCP</b>, the central counterparty. It becomes the buyer to every seller and the seller to every buyer.', run: function (a) {
        lcSide(a, hd('Novation') + li('The original trade is replaced by two trades with the CCP.') + li('If one firm fails, the CCP still completes the deal, using the <b>margin</b> it collected.'));
        paint(a, LC_ALL, lcUpTo(6) + ' cmtm-lc-side'); wires(a, LC_W, lcWires(5)); mark(a, LC_B, 'cmtm-lc-cc', 'cmtk-on');
      }, wait: 4000 },
      { line: lc.at('h2', 'n1', 'n2'), say: f('The CCP also <b>nets</b>. Kitsune Securities bought {0} and sold {1} shares today; it settles only the difference: {2} shares and {3}.', num(LC_BUY[0]), num(LC_SELL[0]), num(LC_NETSH), yen(LC_NETCASH)), run: function (a) {
        lcSide(a, hd('Netting') + li(f('Cash: {0} − {1} = <b>{2}</b>', yen(LC_BV), yen(LC_SV), yen(LC_NETCASH))) + li(f('Shares: {0} − {1} = <b>{2}</b>', num(LC_BUY[0]), num(LC_SELL[0]), num(LC_NETSH))));
        paint(a, LC_ALL, lcUpTo(6) + ' cmtm-lc-net cmtm-lc-side'); wires(a, LC_W, lcWires(5)); mark(a, LC_B, 'cmtm-lc-cc', 'cmtk-on');
        a.flash('cmtm-lc-net');
      }, wait: 4400 },
      { line: lc.at('s6'), say: 'At the <b>CSD</b>, the central securities depository, shares and cash move at the same moment: <b>delivery versus payment</b>.', run: function (a) {
        lcSide(a, hd('DvP') + li('Delivery versus payment: no shares without cash, no cash without shares.') + li('Shares are electronic records in the CSD; nobody ships paper.'));
        paint(a, LC_ALL, lcUpTo(8) + ' cmtm-lc-side'); wires(a, LC_W, lcWires(7)); mark(a, LC_B, 'cmtm-lc-sd cmtm-lc-ac', 'cmtk-on');
      }, wait: 4000 },
      { line: lc.at('h3', 't2', 't1'), say: 'All of this follows a calendar. Japanese shares settle on <b>T+2</b>: two business days after the trade date (T).', run: function (a) {
        lcSide(a, hd('T+N') + li('Japan moved from T+3 to <b>T+2</b> in 2019.') + li('The United States moved to <b>T+1</b> in 2024.') + li('Shorter means less risk, but tighter deadlines for operations.'));
        paint(a, LC_ALL, lcUpTo(8) + ' ' + LC_T.join(' ') + ' cmtm-lc-side'); wires(a, LC_W, lcWires(7)); mark(a, LC_B, '', 'cmtk-on');
      }, wait: 4400 },
      { line: lc.at('h1'), say: 'Front to back, one order touches at least eight systems and four firms. Any one of them can delay settlement.', run: function (a) {
        lcSide(a, hd('In Japanese') + li(jp('約定', 'yakujou', 'execution, a done trade')) + li(jp('清算', 'seisan', 'clearing')) + li(jp('決済', 'kessai', 'settlement')));
        paint(a, LC_ALL, lcUpTo(8) + ' ' + LC_T.join(' ') + ' cmtm-lc-side cmtm-lc-moral'); wires(a, LC_W, lcWires(7)); mark(a, LC_B, '', 'cmtk-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Front, middle and back office ======================= */
  var FO_TR = 12000, FO_STP = 11640, FO_FAIL = 24;                          /* one day at Kitsune Securities (fictional) */
  var FO_EXC = FO_TR - FO_STP, FO_STPP = Math.round(100 * FO_STP / FO_TR), FO_FAILP = (100 * FO_FAIL / FO_TR).toFixed(1);
  if (FO_EXC !== 360 || FO_STPP !== 97 || FO_FAILP !== '0.2') throw new Error('three-offices: data');
  /* [heading, sub, tone, three roles, systems] */
  var FO = [['Front office', 'earns revenue', 'blue', ['Sales · clients\' orders', 'Trading · prices, positions', 'Research · ideas'], 'OMS / EMS · pricing · market data'],
    ['Middle office', 'controls risk', 'amber', ['Risk · limits, VaR', 'Product control · daily P&L', 'Compliance · rules'], 'Risk engine · P&L system'],
    ['Back office', 'makes it final', 'purple', ['Confirmation · agree terms', 'Settlement · deliver and pay', 'Reconciliation · match records'], 'Settlement · ledger · recs']];
  var FO_X = [16, 182, 348];
  var FO_H = ids('cmtm-fo-h', 3), FO_SY = ids('cmtm-fo-s', 3), FO_K = ids('cmtm-fo-k', 3);
  var FO_R = [ids('cmtm-fo-ra', 3), ids('cmtm-fo-rb', 3), ids('cmtm-fo-rc', 3)];
  var FO_ALL = FO_H.concat(FO_SY, FO_K, FO_R[0], FO_R[1], FO_R[2], ['cmtm-fo-side', 'cmtm-fo-moral']);
  var foCols = function (n) { var out = []; for (var c = 0; c < n; c++) out = out.concat([FO_H[c]], FO_R[c]); return out.join(' '); };
  var fo = notes('three-offices', [
    ['h1', '# Three offices'],
    ['fr', 'Front: sales, trading, research · faces clients, earns revenue'],
    ['md', 'Middle: risk, product control, compliance · checks the front'],
    ['bk', 'Back: confirmation, settlement, reconciliation · makes trades final'],
    ['b1', ''],
    ['h2', '# Systems'],
    ['sy', 'Front: OMS/EMS · middle: risk engine, P&L · back: settlement, ledger'],
    ['b2', ''],
    ['h3', '# A day at Kitsune Securities (fictional)'],
    ['k1', f('{0} trades · {1} straight through = STP {2}%', num(FO_TR), num(FO_STP), FO_STPP)],
    ['k2', f('{0} exceptions fixed by hand · {1} settlement fails ({2}%)', FO_EXC, FO_FAIL, FO_FAILP)],
    ['b3', ''],
    ['h4', '# Rule'],
    ['ind', 'The middle office is independent of the traders it checks']
  ]);
  var foSide = function (a, html) { a.text('cmtm-fo-side', html); };
  S.push({
    level: 'mid', id: 'three-offices', title: 'Front, Middle and Back Office', pillar: 'Operations', file: 'three-offices.md',
    tag: 'The <b>front</b> office makes the trade, the <b>middle</b> office checks the risk, the <b>back</b> office makes it final.',
    code: fo.code,
    html: FO.map(function (c, k) {
      return box(FO_H[k], FO_X[k], 20, 150, 56, c[0], c[1], c[2]) +
        c[3].map(function (r, j) { return I(FO_R[k][j], FO_X[k], 86 + j * 44, r, { w: 150, h: 38, cls: 'cmtk-msg ' + c[2] + ' hidden' }); }).join('') +
        tag(FO_SY[k], FO_X[k], 222, 150, c[4], c[2]);
    }).join('') +
      I(FO_K[0], 16, 290, '<small>STP rate</small><b>' + FO_STPP + '%</b><i>' + f('{0} of {1}', num(FO_STP), num(FO_TR)) + '</i>', { w: 150, cls: 'cmtk-kpi green hidden' }) +
      I(FO_K[1], 182, 290, '<small>Exceptions</small><b>' + FO_EXC + '</b><i>fixed by hand</i>', { w: 150, cls: 'cmtk-kpi amber hidden' }) +
      I(FO_K[2], 348, 290, '<small>Settlement fails</small><b>' + FO_FAIL + '</b><i>' + FO_FAILP + '%</i>', { w: 150, cls: 'cmtk-kpi red hidden' }) +
      SIDE('cmtm-fo-side') +
      moral('cmtm-fo-moral', 'Front makes the trade, middle checks the risk, back makes it final'),
    steps: [
      { line: fo.at('h1'), say: 'A securities firm is split into three offices. Each trade passes through all three, from left to right.', run: function (a) {
        foSide(a, hd('Why three?') + li('Different skills: selling, controlling, processing.') + li('<b>Separation</b>: the people who take risk must not also check it.'));
        paint(a, FO_ALL, FO_H.join(' ') + ' cmtm-fo-side'); mark(a, FO_H, '', 'cmtk-on');
      }, wait: 3400 },
      { line: fo.at('fr'), say: 'The <b>front office</b> faces clients and markets: sales take orders, traders price and hold positions, research produces ideas.', run: function (a) {
        foSide(a, hd('Front office') + li('Paid for revenue, so it is the most visible part of the firm.') + li('Works in real time during market hours.'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(1) + ' cmtm-fo-side'); mark(a, FO_H, FO_H[0], 'cmtk-on');
      }, wait: 3800 },
      { line: fo.at('md'), say: 'The <b>middle office</b> watches the front: risk limits, an independent daily profit and loss (P&L), and compliance with the rules.', run: function (a) {
        foSide(a, hd('Middle office') + li('<b>Product control</b> works out P&L with its own prices, not the traders\'.') + li('<b>Risk</b> can force a desk to cut a position.'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(2) + ' cmtm-fo-side'); mark(a, FO_H, FO_H[1], 'cmtk-on');
      }, wait: 4000 },
      { line: fo.at('bk'), say: 'The <b>back office</b> (operations) confirms each trade with the other side, settles it, and reconciles every record.', run: function (a) {
        foSide(a, hd('Back office') + li('<b>Reconciliation</b>: our records vs the CSD, the custodian, the bank account.') + li('Also handles corporate actions such as dividends and splits.'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(3) + ' cmtm-fo-side'); mark(a, FO_H, FO_H[2], 'cmtk-on');
      }, wait: 4000 },
      { line: fo.at('h2', 'sy'), say: 'Each office runs its own systems, and the trade record is passed between them.', run: function (a) {
        foSide(a, hd('Systems') + li('Every hand-off is a chance for data to break: a wrong account, a missing field.') + li('One shared trade ID links the records.'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(3) + ' ' + FO_SY.join(' ') + ' cmtm-fo-side'); mark(a, FO_H, '', 'cmtk-on');
        if (!a.instant) { a.send(FO_SY[0], FO_SY[1], 'Trade'); a.later(700, function () { a.send(FO_SY[1], FO_SY[2], 'Trade'); }); }
      }, wait: 3800 },
      { line: fo.at('h3', 'k1'), say: f('Kitsune Securities did {0} trades today. {1} flowed through with no human touch: an <b>STP rate</b> of {2}%.', num(FO_TR), num(FO_STP), FO_STPP), run: function (a) {
        foSide(a, hd('STP · straight-through processing') + li(f('{0} ÷ {1} = {2}%', num(FO_STP), num(FO_TR), FO_STPP)) + li('Higher STP means lower cost and fewer errors.'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(3) + ' ' + FO_SY.join(' ') + ' ' + FO_K[0] + ' cmtm-fo-side'); mark(a, FO_H, '', 'cmtk-on');
      }, wait: 3800 },
      { line: fo.at('k2'), say: f('The other {0} needed a person: a missing account, a price that did not agree. {1} trades failed to settle on time ({2}%).', FO_EXC, FO_FAIL, FO_FAILP), run: function (a) {
        foSide(a, hd('Exceptions and fails') + li('A <b>settlement fail</b>: shares or cash not delivered on the due date.') + li('Fails cost money (penalties, funding) and must be explained.'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(3) + ' ' + FO_SY.join(' ') + ' ' + FO_K.join(' ') + ' cmtm-fo-side'); mark(a, FO_H, '', 'cmtk-on');
        a.flash(FO_K[2]);
      }, wait: 4000 },
      { line: fo.at('h4', 'ind'), say: 'One rule matters most: the middle office is <b>independent</b>. Several famous trading losses grew because a trader could also control the checks.', run: function (a) {
        foSide(a, hd('Segregation of duties') + li('Traders cannot book, confirm or settle their own trades.') + li('Risk and product control report outside the trading line.'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(3) + ' ' + FO_SY.join(' ') + ' ' + FO_K.join(' ') + ' cmtm-fo-side'); mark(a, FO_H, FO_H[1], 'cmtk-on');
      }, wait: 4200 },
      { line: fo.at('h1'), say: 'When you join a project at a securities firm, the first question is: which office is this for?', run: function (a) {
        foSide(a, hd('In Japanese') + li(jp('フロント', 'furonto', 'front office')) + li(jp('ミドル', 'midoru', 'middle office')) + li(jp('バックオフィス', 'bakku ofisu', 'back office')));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(3) + ' ' + FO_SY.join(' ') + ' ' + FO_K.join(' ') + ' cmtm-fo-side cmtm-fo-moral'); mark(a, FO_H, '', 'cmtk-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Market data, FIX and low latency ======================= */
  /* latency budget in microseconds (fictional desk): [stage, µs] */
  var MD_LAT = [['Data in', 8], ['Decode', 4], ['Decide', 5], ['Risk check', 3], ['Order out', 10]];
  var MD_TOT = sum(MD_LAT.map(function (r) { return r[1]; }));
  var MD_BIG = MD_LAT[0][1] + MD_LAT[4][1], MD_BIGP = Math.round(100 * MD_BIG / MD_TOT);
  if (MD_TOT !== 30 || MD_BIG !== 18 || MD_BIGP !== 60) throw new Error('market-data-fix: data');
  var md = notes('market-data-fix', [
    ['h1', '# Market data'],
    ['l1', 'Level 1: best bid, best ask, last trade'],
    ['l2', 'Level 2: the depth, several prices on each side'],
    ['b1', ''],
    ['h2', '# FIX: the common language for orders'],
    ['m1', 'Messages of tag=value pairs'],
    ['m2', '35=D new order · 35=8 execution report'],
    ['m3', '55 symbol · 54 side · 38 quantity · 40 type · 44 price'],
    ['b2', ''],
    ['h3', f('# Latency budget: {0} µs (fictional)', MD_TOT)],
    ['lt', 'Data in 8 · decode 4 · decide 5 · risk 3 · order out 10'],
    ['co', f('Network legs = {0}% → colocation', MD_BIGP)],
    ['b3', ''],
    ['h4', '# Who needs speed?'],
    ['sp', 'Market makers and arbitrage: yes · a pension fund: rarely']
  ]);
  var MD_X = [16, 114, 212, 310, 408];
  var MD_B = ids('cmtm-md-b', 5), MD_W = ids('cmtm-md-w', 4);
  var MD_ALL = MD_B.concat(['cmtm-md-l1', 'cmtm-md-l2', 'cmtm-md-fx', 'cmtm-md-er', 'cmtm-md-tot', 'cmtm-md-side', 'cmtm-md-moral']);
  var mdBoxes = function (a, withUs) {
    MD_LAT.forEach(function (r, k) { a.text(MD_B[k], '<b>' + r[0] + '</b>' + (withUs ? '<small>' + r[1] + ' µs</small>' : '')); });
  };
  var MD_NOS = '8=FIX.4.4 | <b>35=D</b> | 55=SORA | 54=1 | 38=600 | 40=2 | 44=1001';
  var MD_ER = '<b>35=8</b> | 55=SORA | 150=F | 39=2 | 32=600 | 31=1001';
  var mdSide = function (a, html) { a.text('cmtm-md-side', html); };
  S.push({
    level: 'mid', id: 'market-data-fix', title: 'Market Data, FIX and Low Latency', pillar: 'Systems', file: 'market-data-fix.md',
    tag: 'Prices stream <b>in</b> as market data, orders go <b>out</b> as FIX messages, and for some firms every microsecond counts.',
    code: md.code,
    html: svg(range(4).map(function (k) { return wire(MD_W[k], 'M ' + (MD_X[k] + 90) + ' 168 L ' + (MD_X[k + 1] - 2) + ' 168', {}); }).join('')) +
      I('cmtm-md-l1', 16, 20, '<small>Level 1 · SORA</small><b>1,000 / 1,001</b><i>bid / ask · last 1,001</i>', { w: 200, cls: 'cmtk-kpi blue hidden' }) +
      I('cmtm-md-l2', 232, 20, '<small>Level 2 · depth</small><i>bid 1,000 × 400 · ask 1,001 × 200</i><i>bid 999 × 600 · ask 1,002 × 500</i><i>bid 998 × 300 · ask 1,003 × 300</i>', { w: 262, cls: 'cmtk-kpi purple hidden' }) +
      MD_LAT.map(function (r, k) { return I(MD_B[k], MD_X[k], 140, '', { w: 88, h: 56, cls: 'cmtk-box ' + (k === 0 || k === 4 ? 'red' : 'gray') + ' hidden' }); }).join('') +
      I('cmtm-md-fx', 16, 236, MD_NOS, { w: 478, cls: 'cmtk-msg amber hidden' }) +
      I('cmtm-md-er', 16, 286, MD_ER, { w: 478, cls: 'cmtk-msg green hidden' }) +
      tag('cmtm-md-tot', 16, 210, 478, f('Total <b>{0} µs</b> · data in + order out = {1} µs ({2}%)', MD_TOT, MD_BIG, MD_BIGP), 'red') +
      SIDE('cmtm-md-side') +
      moral('cmtm-md-moral', 'Data in, decision, order out: standard messages and short wires win'),
    steps: [
      { line: md.at('h1', 'l1'), say: 'Every trading screen starts with <b>market data</b>. Level 1 is the top of the book: best bid, best ask and the last trade.', run: function (a) {
        mdBoxes(a, false);
        mdSide(a, hd('Market data') + li('Sent by the exchange as a stream of updates, thousands per second for busy shares.') + li('Exchanges sell it: it is a big source of their revenue.'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-side'); wires(a, MD_W, '');
      }, wait: 3600 },
      { line: md.at('l2'), say: '<b>Level 2</b> shows the depth: several prices on each side, the same book you saw in the order-book lesson.', run: function (a) {
        mdBoxes(a, false);
        mdSide(a, hd('Why depth matters') + li('Shows how much you can trade before the price moves.') + li('Algorithms read it to decide how fast to trade.'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side'); wires(a, MD_W, '');
      }, wait: 3600 },
      { line: md.at('h1'), say: 'Inside a trading firm the data passes a chain: it arrives, a <b>feed handler</b> decodes it, a strategy decides, a risk check runs, and an order goes out.', run: function (a) {
        mdBoxes(a, false);
        mdSide(a, hd('Tick to trade') + li('The time from a price change arriving to your order leaving is called <b>tick-to-trade</b>.'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
      }, wait: 4000 },
      { line: md.at('h2', 'm1'), say: 'Orders travel as <b>FIX</b> messages. FIX is a public standard, so a fund can talk to many brokers in one language.', run: function (a) {
        mdBoxes(a, false);
        mdSide(a, hd('FIX protocol') + li('Financial Information eXchange: used since the 1990s for orders and fills.') + li('Each field is <b>tag=value</b>; the tag is a number.'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side cmtm-md-fx ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
      }, wait: 3800 },
      { line: md.at('m2', 'm3'), say: 'Read it: <b>35=D</b> is a new order; 55 is the symbol, 54=1 means buy, 38 the quantity, 40=2 a limit order, 44 the price.', run: function (a) {
        mdBoxes(a, false);
        mdSide(a, hd('This order') + li('Buy 600 SORA, limit ¥1,001.') + li('The real message also carries IDs, time and checksum fields; this one is shortened.'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side cmtm-md-fx ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
        a.flash('cmtm-md-fx');
      }, wait: 4200 },
      { line: md.at('m2'), say: 'The answer is an <b>execution report</b> (35=8): 39=2 says filled, 32 and 31 give the quantity and price of the fill.', run: function (a) {
        mdBoxes(a, false);
        mdSide(a, hd('Execution report') + li('Sent for every change: accepted, partly filled, filled, cancelled, rejected.') + li('The OMS updates the order status from these.'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side cmtm-md-fx cmtm-md-er ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
        a.flash('cmtm-md-er');
      }, wait: 4000 },
      { line: md.at('h3', 'lt'), say: f('Now time it. This fictional desk needs <b>{0} microseconds</b> from data in to order out. A microsecond is a millionth of a second.', MD_TOT), run: function (a) {
        mdBoxes(a, true);
        mdSide(a, hd('Latency budget') + li('Each stage gets a budget, measured with precise clocks.') + li('A human blink takes about 100,000 µs.'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side cmtm-md-tot ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
      }, wait: 4000 },
      { line: md.at('co'), say: f('The two network legs take {0} of the {1} µs. So firms rent racks inside the exchange\'s data centre: <b>colocation</b>.', MD_BIG, MD_TOT), run: function (a) {
        mdBoxes(a, true);
        mdSide(a, hd('Colocation') + li('Shorter cables mean less travel time for the signal.') + li('Exchanges usually give co-located firms equal cable lengths, to be fair.'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side cmtm-md-tot ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
        a.flash(MD_B[0] + ' ' + MD_B[4]);
      }, wait: 4000 },
      { line: md.at('h4', 'sp'), say: 'Speed matters to market makers and arbitrage traders. A pension fund buying over a week cares far more about <b>impact</b> than microseconds.', run: function (a) {
        mdBoxes(a, true);
        mdSide(a, hd('In Japanese') + li(jp('時価情報', 'jika jouhou', 'market data')) + li(jp('気配', 'kehai', 'quotes, bids and asks')) + li(jp('低遅延', 'teichien', 'low latency')));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side cmtm-md-fx cmtm-md-er cmtm-md-tot cmtm-md-moral ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'order-book': {
      facts: [['Bid / ask', 'Best price to sell into / buy from'], ['Spread', 'Ask minus bid; the cost of trading at once'],
        ['Limit order', 'Trades only at your price or better'], ['Market order', 'Trades at once at the best available prices'],
        ['Price-time priority', 'Better price first, then earlier time'], ['Slippage', 'Difference between expected and actual average price']],
      pitfalls: ['Sending a big market order into a thin book and paying far above the screen price.', 'Assuming a limit order will fill because the price touched it: others may be ahead in the queue.',
        'Reading only the top of the book and ignoring depth.'],
      uses: ['Exchanges publish the book as market data; trading screens show it as a ladder.', 'Algorithms split big orders into small limit orders to reduce impact.'],
      interview: [{ q: 'When would you use a limit order rather than a market order?', a: 'When the price matters more than speed, in thin or volatile markets, or for large orders. Use a market order when you must trade now and the book is deep.' },
        { q: 'What is price-time priority?', a: 'The matching rule on most exchanges: the best price trades first, and among orders at the same price the earliest one trades first.' }]
    },
    'order-lifecycle': {
      facts: [['OMS', 'Order management system: orders, status, positions'], ['Execution report', 'Exchange or broker message saying what was filled'],
        ['CCP', 'Central counterparty: buyer to every seller, seller to every buyer'], ['Netting', 'Settling only the net difference of many trades'],
        ['CSD', 'Central securities depository: holds securities as electronic records'], ['DvP', 'Delivery versus payment: shares and cash move together']],
      pitfalls: ['Thinking a trade is finished when it is filled: shares and cash move only at settlement.', 'Ignoring business days: T+2 skips weekends and holidays.',
        'Forgetting that a CCP itself must be protected, through margin and default funds.'],
      uses: ['Operations teams track every trade from execution to settlement and chase breaks.', 'Shorter settlement cycles force firms to automate confirmation and funding.'],
      interview: [{ q: 'Why do markets use a central counterparty?', a: 'It removes the risk of each firm depending on many others, nets positions to cut the amounts moved, and manages defaults with margin and a default fund.' },
        { q: 'What does T+2 mean?', a: 'Settlement happens two business days after the trade date. A Monday trade settles on Wednesday if both days are business days.' }]
    },
    'three-offices': {
      facts: [['Front office', 'Sales, trading, research'], ['Middle office', 'Risk management, product control (P&L), compliance'],
        ['Back office', 'Confirmations, settlement, reconciliation, corporate actions'], ['STP', 'Straight-through processing: no manual touch'],
        ['Settlement fail', 'Securities or cash not delivered on the settlement date']],
      pitfalls: ['Letting traders amend their own trade records or prices.', 'Measuring the back office only by cost and ignoring fails and breaks.',
        'Assuming every firm draws the lines the same way: names and boundaries differ.'],
      uses: ['IT projects are usually scoped by office: a front-office OMS, a middle-office risk system, a back-office settlement platform.', 'STP rate and fails are standard operations KPIs reported to management.'],
      interview: [{ q: 'Why must product control be independent of trading?', a: 'Traders are paid on P&L, so they have a reason to mark positions in their own favour. Independent prices and reporting lines stop hidden losses.' },
        { q: 'What does a reconciliation do?', a: 'It compares two records of the same thing, such as our positions vs the custodian\'s, and flags differences (breaks) to investigate.' }]
    },
    'market-data-fix': {
      facts: [['Level 1', 'Best bid, best ask, last trade'], ['Level 2', 'Order book depth'], ['FIX', 'Open messaging standard for orders and executions'],
        ['35=D / 35=8', 'New order single / execution report'], ['Colocation', 'Servers placed in the exchange data centre'], ['Tick-to-trade', 'Time from market data in to order out']],
      pitfalls: ['Using stale or delayed data for trading decisions without knowing it.', 'Measuring average latency only: the slow outliers cause the damage.',
        'Spending on speed when the strategy does not need it.'],
      uses: ['Buy-side firms connect to many brokers through FIX networks.', 'Market data licences and feeds are a large cost line for trading firms.'],
      interview: [{ q: 'What is FIX and why is it useful?', a: 'An open, tag=value messaging standard for orders, fills and related data. Because everyone uses it, one connection style works with many brokers and venues.' },
        { q: 'Why do firms pay for colocation?', a: 'Network travel time is often the largest part of latency. Placing servers next to the matching engine cuts it, which matters for market making and arbitrage.' }]
    }
  });
})();
