/* Capital Markets & Trading track: Foundations lessons (level 'core'): primary and secondary markets, asset classes, the value chain.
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

  /* ======================= 1. Primary and secondary markets ======================= */
  var PS_NEW = 8000000, PS_PX = 1250, PS_FEE_PCT = 4, PS_OLD = 12000000;      /* IPO: new shares, offer price ¥, fee %, shares before */
  var PS_QTY = 1000, PS_DAY2 = 1400;                                          /* day-2 trade: shares, price ¥ */
  var PS_RAISE = PS_NEW * PS_PX, PS_FEE = PS_RAISE * PS_FEE_PCT / 100, PS_NET = PS_RAISE - PS_FEE;
  var PS_SEC = PS_QTY * PS_DAY2, PS_SH = PS_OLD + PS_NEW, PS_CAP = PS_SH * PS_DAY2;
  if (PS_RAISE !== 1e10 || PS_FEE !== 4e8 || PS_NET !== 9.6e9 || PS_SEC !== 1.4e6 || PS_SH !== 2e7 || PS_CAP !== 2.8e10) throw new Error('primary-secondary: data');
  var ps = notes('primary-secondary', [
    ['h1', '# Two markets'],
    ['p1', 'Primary: a company sells NEW securities and receives the cash'],
    ['p2', 'Secondary: investors trade EXISTING securities with each other'],
    ['b1', ''],
    ['h2', '# Hoshi Robotics IPO (fictional)'],
    ['ipo', f('{0} new shares × offer price {1} = {2}', num(PS_NEW), yen(PS_PX), yen(PS_RAISE))],
    ['fee', f('Underwriting fee {0}% = {1} · Hoshi keeps {2}', PS_FEE_PCT, yen(PS_FEE), yen(PS_NET))],
    ['b2', ''],
    ['h3', '# Day 2 on the exchange'],
    ['sec', f('Investor A sells {0} shares to investor B at {1}', num(PS_QTY), yen(PS_DAY2))],
    ['zero', 'Hoshi receives nothing from that trade'],
    ['cap', f('Market value = {0} shares × {1} = {2}', num(PS_SH), yen(PS_DAY2), yen(PS_CAP))],
    ['b3', ''],
    ['h4', '# Why the secondary market matters'],
    ['w1', 'Liquidity: IPO buyers know they can sell later'],
    ['w2', 'Price discovery: the price shows what investors think'],
    ['w3', 'Primary deals also include follow-on offerings and new bonds']
  ]);
  var PS_W = ['cmtc-ps-w0', 'cmtc-ps-w1', 'cmtc-ps-w2', 'cmtc-ps-w3', 'cmtc-ps-w4', 'cmtc-ps-w5', 'cmtc-ps-w6', 'cmtc-ps-w7'];
  var PS_ALL = ['cmtc-ps-l1', 'cmtc-ps-iss', 'cmtc-ps-uw', 'cmtc-ps-inv', 'cmtc-ps-raise', 'cmtc-ps-fee', 'cmtc-ps-l2', 'cmtc-ps-sa',
    'cmtc-ps-ex', 'cmtc-ps-sb', 'cmtc-ps-sec', 'cmtc-ps-cap', 'cmtc-ps-side', 'cmtc-ps-moral'];
  var PS_TOP = 'cmtc-ps-l1 cmtc-ps-iss cmtc-ps-uw cmtc-ps-inv';
  var PS_LOW = ' cmtc-ps-l2 cmtc-ps-sa cmtc-ps-ex cmtc-ps-sb';
  var psSide = function (a, html) { a.text('cmtc-ps-side', html); };
  S.push({
    level: 'core', id: 'primary-secondary', title: 'Primary and Secondary Markets', pillar: 'Business', file: 'two-markets.md',
    tag: 'In the <b>primary</b> market a company raises new money; in the <b>secondary</b> market investors trade with each other.',
    code: ps.code,
    html: svg(
      wire('cmtc-ps-w0', 'M 148 62 L 184 62', {}) + wire('cmtc-ps-w1', 'M 318 62 L 354 62', {}) +
      wire('cmtc-ps-w2', 'M 354 92 L 318 92', { cls: 'cmtk-cash' }) + wire('cmtc-ps-w3', 'M 184 92 L 148 92', { cls: 'cmtk-cash' }) +
      wire('cmtc-ps-w4', 'M 148 252 L 184 252', {}) + wire('cmtc-ps-w5', 'M 318 252 L 354 252', {}) +
      wire('cmtc-ps-w6', 'M 354 282 L 318 282', { cls: 'cmtk-cash' }) + wire('cmtc-ps-w7', 'M 184 282 L 148 282', { cls: 'cmtk-cash' })) +
      cap('cmtc-ps-l1', 16, 14, 474, 'Primary market · new shares') +
      box('cmtc-ps-iss', 16, 40, 132, 72, 'Hoshi Robotics', 'issuer', 'purple') +
      box('cmtc-ps-uw', 186, 40, 132, 72, 'Underwriter', 'securities firm', 'amber') +
      box('cmtc-ps-inv', 356, 40, 134, 72, 'New investors', 'funds and people', 'blue') +
      tag('cmtc-ps-raise', 16, 124, 474, f('{0} new shares × {1} = <b>{2}</b> raised', num(PS_NEW), yen(PS_PX), yen(PS_RAISE)), 'purple') +
      tag('cmtc-ps-fee', 16, 158, 474, f('Fee {0}% = {1} · Hoshi keeps <b>{2}</b>', PS_FEE_PCT, yen(PS_FEE), yen(PS_NET)), 'amber') +
      cap('cmtc-ps-l2', 16, 204, 474, 'Secondary market · existing shares') +
      box('cmtc-ps-sa', 16, 230, 132, 72, 'Investor A', f('sells {0}', num(PS_QTY)), 'blue') +
      box('cmtc-ps-ex', 186, 230, 132, 72, 'Exchange', 'matches orders', 'green') +
      box('cmtc-ps-sb', 356, 230, 134, 72, 'Investor B', f('buys {0}', num(PS_QTY)), 'blue') +
      tag('cmtc-ps-sec', 16, 314, 474, f('{0} × {1} = {2} from B to A · Hoshi gets <b>¥0</b>', num(PS_QTY), yen(PS_DAY2), yen(PS_SEC)), 'red') +
      tag('cmtc-ps-cap', 16, 350, 474, f('Market value: {0} shares × {1} = <b>{2}</b>', num(PS_SH), yen(PS_DAY2), yen(PS_CAP)), 'green') +
      SIDE('cmtc-ps-side') +
      moral('cmtc-ps-moral', 'Companies raise money once in the primary market; the secondary market keeps it tradable'),
    steps: [
      { line: ps.at('h1', 'p1', 'p2'), say: 'There are two kinds of market for the same shares and bonds: one where a company <b>raises money</b>, one where investors <b>trade</b> among themselves.', run: function (a) {
        psSide(a, hd('Two markets') + li('<b>Primary</b>: new securities, the issuer gets the cash.') + li('<b>Secondary</b>: existing securities change hands; the issuer is not involved.'));
        paint(a, PS_ALL, 'cmtc-ps-l1 cmtc-ps-iss cmtc-ps-side'); wires(a, PS_W, ''); mark(a, PS_ALL, '', 'cmtk-dim');
      }, wait: 3600 },
      { line: ps.at('h2'), say: 'Hoshi Robotics, a fictional company, wants money for a new factory. It hires an <b>underwriter</b>, a securities firm, to run its IPO.', run: function (a) {
        psSide(a, hd('The underwriter') + li('Sets the <b>offer price</b> with the company, after asking big investors what they would pay.') + li('Sells the shares and may buy any left over, so it takes <b>risk</b>.'));
        paint(a, PS_ALL, 'cmtc-ps-l1 cmtc-ps-iss cmtc-ps-uw cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w0'); mark(a, PS_ALL, '', 'cmtk-dim');
        a.flash('cmtc-ps-uw');
      }, wait: 3800 },
      { line: ps.at('ipo'), say: f('Investors buy <b>{0}</b> new shares at {1}. Shares flow right, cash flows left: Hoshi raises <b>{2}</b>.', num(PS_NEW), yen(PS_PX), yen(PS_RAISE)), run: function (a) {
        psSide(a, hd('IPO · initial public offering') + li('The first time a company sells shares to the public and <b>lists</b> them on an exchange.') + li(f('{0} × {1} = <b>{2}</b>', num(PS_NEW), yen(PS_PX), yen(PS_RAISE))));
        paint(a, PS_ALL, PS_TOP + ' cmtc-ps-raise cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w0 cmtc-ps-w1 cmtc-ps-w2 cmtc-ps-w3'); mark(a, PS_ALL, '', 'cmtk-dim');
        if (!a.instant) a.send('cmtc-ps-inv', 'cmtc-ps-iss', yen(PS_RAISE), 'ok');
      }, wait: 4000 },
      { line: ps.at('fee'), say: f('The underwriter keeps a fee of {0}%, which is <b>{1}</b>. Hoshi receives <b>{2}</b> to build its factory.', PS_FEE_PCT, yen(PS_FEE), yen(PS_NET)), run: function (a) {
        psSide(a, hd('Who earns what') + li(f('Underwriter: <b>{0}</b> for pricing, selling and taking the risk.', yen(PS_FEE))) + li(f('Hoshi: <b>{0}</b> of new money, paid once.', yen(PS_NET))));
        paint(a, PS_ALL, PS_TOP + ' cmtc-ps-raise cmtc-ps-fee cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w0 cmtc-ps-w1 cmtc-ps-w2 cmtc-ps-w3'); mark(a, PS_ALL, '', 'cmtk-dim');
        a.flash('cmtc-ps-fee');
      }, wait: 3800 },
      { line: ps.at('h3', 'sec'), say: f('Next day the shares trade on the exchange. Investor A sells {0} shares to investor B at {1}.', num(PS_QTY), yen(PS_DAY2)), run: function (a) {
        psSide(a, hd('Secondary market') + li('Buyers and sellers meet on an <b>exchange</b> (or another venue) through their brokers.') + li('Most daily trading in shares is secondary trading.'));
        paint(a, PS_ALL, PS_TOP + PS_LOW + ' cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w4 cmtc-ps-w5 cmtc-ps-w6 cmtc-ps-w7'); mark(a, PS_ALL, 'cmtc-ps-uw cmtc-ps-inv', 'cmtk-dim');
        if (!a.instant) a.send('cmtc-ps-sb', 'cmtc-ps-sa', yen(PS_SEC), 'ok');
      }, wait: 3800 },
      { line: ps.at('zero'), say: f('{0} moves from B to A. Hoshi gets <b>nothing</b>: the company is not a party to secondary trades.', yen(PS_SEC)), run: function (a) {
        psSide(a, hd('So why does Hoshi care?') + li('A rising price makes the <b>next</b> share sale easier and cheaper.') + li('Managers are often paid partly in shares.'));
        paint(a, PS_ALL, PS_TOP + PS_LOW + ' cmtc-ps-sec cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w4 cmtc-ps-w5 cmtc-ps-w6 cmtc-ps-w7'); mark(a, PS_ALL, 'cmtc-ps-uw cmtc-ps-inv cmtc-ps-iss', 'cmtk-dim');
        a.flash('cmtc-ps-sec');
      }, wait: 3800 },
      { line: ps.at('cap'), say: f('Every trade sets a price. {0} shares × {1} gives a <b>market value</b> of {2}.', num(PS_SH), yen(PS_DAY2), yen(PS_CAP)), run: function (a) {
        psSide(a, hd('Market capitalisation') + li(f('All shares, old and new: {0} + {1} = <b>{2}</b>.', num(PS_OLD), num(PS_NEW), num(PS_SH))) + li('It moves with every trade, but the company\'s cash does not.'));
        paint(a, PS_ALL, PS_TOP + PS_LOW + ' cmtc-ps-sec cmtc-ps-cap cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w4 cmtc-ps-w5 cmtc-ps-w6 cmtc-ps-w7'); mark(a, PS_ALL, 'cmtc-ps-uw cmtc-ps-inv', 'cmtk-dim');
        a.flash('cmtc-ps-cap');
      }, wait: 3800 },
      { line: ps.at('h4', 'w1', 'w2'), say: 'The secondary market is what makes the primary market work: nobody buys an IPO they could never sell.', run: function (a) {
        psSide(a, hd('Two jobs of the secondary market') + li('<b>Liquidity</b>: you can turn shares back into cash quickly.') + li('<b>Price discovery</b>: millions of orders agree on a price.'));
        paint(a, PS_ALL, PS_TOP + PS_LOW + ' cmtc-ps-cap cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w0 cmtc-ps-w1 cmtc-ps-w2 cmtc-ps-w3 cmtc-ps-w4 cmtc-ps-w5 cmtc-ps-w6 cmtc-ps-w7'); mark(a, PS_ALL, '', 'cmtk-dim');
      }, wait: 3800 },
      { line: ps.at('w3'), say: 'The same split applies to bonds: a new bond issue is primary; trading it later is secondary.', run: function (a) {
        psSide(a, hd('In Japanese') + li(jp('発行市場', 'hakkou shijou', 'primary market')) + li(jp('流通市場', 'ryuutsuu shijou', 'secondary market')) + li(jp('新規上場', 'shinki joujou', 'IPO, new listing')));
        paint(a, PS_ALL, PS_TOP + PS_LOW + ' cmtc-ps-side cmtc-ps-moral'); wires(a, PS_W, 'cmtc-ps-w0 cmtc-ps-w1 cmtc-ps-w2 cmtc-ps-w3 cmtc-ps-w4 cmtc-ps-w5 cmtc-ps-w6 cmtc-ps-w7'); mark(a, PS_ALL, '', 'cmtk-dim');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. The main asset classes ======================= */
  /* worked examples, all fictional: dividend, bond coupon, FX move, futures margin */
  var AC_SH = 500, AC_DIV = 30, AC_FACE = 1000000, AC_CPN_BP = 120, AC_USD = 10000, AC_FX0 = 150, AC_FX1 = 152;
  var AC_NOTION = 5000000, AC_MARGIN_PCT = 5, AC_MOVE_PCT = 2;
  var AC_DIVY = AC_SH * AC_DIV, AC_CPN = AC_FACE * AC_CPN_BP / 10000, AC_FXG = AC_USD * (AC_FX1 - AC_FX0);
  var AC_MARGIN = AC_NOTION * AC_MARGIN_PCT / 100, AC_PNL = AC_NOTION * AC_MOVE_PCT / 100, AC_PNLP = 100 * AC_PNL / AC_MARGIN;
  if (AC_DIVY !== 15000 || AC_CPN !== 12000 || AC_FXG !== 20000 || AC_MARGIN !== 250000 || AC_PNL !== 100000 || AC_PNLP !== 40) throw new Error('asset-classes: data');
  /* [title, what you hold, tone, where it mostly trades: 0 exchange, 1 OTC, 2 both] */
  var AC = [['Equities', 'a share of a company', 'blue', 0], ['Bonds', 'a loan to a government or company', 'purple', 1],
    ['FX', 'one currency for another', 'green', 1], ['Commodities', 'oil, metals, crops', 'amber', 0], ['Derivatives', 'a contract on another asset', 'red', 2]];
  var AC_WHERE = ['Exchange', 'OTC', 'Both'];
  var AC_B = ids('cmtc-ac-c', 5), AC_T = ids('cmtc-ac-t', 5);
  var AC_ALL = AC_B.concat(AC_T, ['cmtc-ac-ex', 'cmtc-ac-side', 'cmtc-ac-moral']);
  var ac = notes('asset-classes', [
    ['h1', '# Five asset classes'],
    ['eq', 'Equities (shares): own part of a company · dividends + price'],
    ['bd', 'Bonds (fixed income): lend money · coupons, repaid at maturity'],
    ['fx', 'FX: swap one currency for another · the most traded market'],
    ['cm', 'Commodities: oil, gold, wheat · mostly via futures'],
    ['dv', 'Derivatives: futures, options, swaps · value comes from another asset'],
    ['b1', ''],
    ['h2', '# Worked examples (fictional)'],
    ['x1', f('{0} shares × {1} dividend = {2} a year', num(AC_SH), yen(AC_DIV), yen(AC_DIVY))],
    ['x2', f('Bond {0} × {1}% coupon = {2} a year', yen(AC_FACE), (AC_CPN_BP / 100).toFixed(1), yen(AC_CPN))],
    ['x3', f('USD {0} bought at {1}, sold at {2} = {3} gain', num(AC_USD), AC_FX0, AC_FX1, yen(AC_FXG))],
    ['x4', f('Futures {0} with {1} margin: a {2}% move = {3} ({4}% of margin)', yen(AC_NOTION), yen(AC_MARGIN), AC_MOVE_PCT, yen(AC_PNL), AC_PNLP)],
    ['b2', ''],
    ['h3', '# Where they trade'],
    ['w1', 'Exchange: shares, listed futures and options'],
    ['w2', 'OTC (dealer to client): most bonds, FX and swaps']
  ]);
  var acSide = function (a, html) { a.text('cmtc-ac-side', html); };
  var acFocus = function (a, k) {
    AC_B.forEach(function (id, j) { if (k < 0 || j === k) a.rm(id, 'cmtk-dim'); else a.add(id, 'cmtk-dim'); });
    mark(a, AC_B, k >= 0 ? AC_B[k] : '', 'cmtk-on');
  };
  S.push({
    level: 'core', id: 'asset-classes', title: 'The Main Asset Classes', pillar: 'Products', file: 'asset-classes.md',
    tag: 'Shares, bonds, currencies, commodities and derivatives: <b>what you hold</b> decides how you earn and what can go wrong.',
    code: ac.code,
    html: AC.map(function (r, k) {
      return I(AC_B[k], 16, 30 + k * 72, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 330, h: 62, cls: 'cmtk-box cmtc-cls ' + r[2] + ' hidden' }) +
        I(AC_T[k], 360, 48 + k * 72, AC_WHERE[r[3]], { w: 120, cls: 'cmtc-where ' + ['blue', 'amber', 'purple'][r[3]] + ' hidden' });
    }).join('') +
      cap('cmtc-ac-ex', 356, 6, 130, 'Where it trades') +
      SIDE('cmtc-ac-side') +
      moral('cmtc-ac-moral', 'Know what you hold: it decides how you earn and what can go wrong'),
    steps: [
      { line: ac.at('h1'), say: 'Almost everything traded in capital markets falls into five families, called <b>asset classes</b>.', run: function (a) {
        acSide(a, hd('Asset class') + li('A group of instruments that behave alike and are traded in similar ways.') + li('Banks and funds organise their desks by asset class.'));
        paint(a, AC_ALL, AC_B.join(' ') + ' cmtc-ac-side'); acFocus(a, -1);
      }, wait: 3400 },
      { line: ac.at('eq', 'x1'), say: f('<b>Equities</b>: you own a slice of a company. {0} shares paying {1} each bring {2} a year, plus any price gain or loss.', num(AC_SH), yen(AC_DIV), yen(AC_DIVY)), run: function (a) {
        acSide(a, hd('Equities · shares') + li('Earn: <b>dividends</b> and price changes.') + li('Risk: the company does badly; shareholders are paid <b>last</b> if it fails.'));
        paint(a, AC_ALL, AC_B.join(' ') + ' cmtc-ac-side'); acFocus(a, 0);
      }, wait: 3800 },
      { line: ac.at('bd', 'x2'), say: f('<b>Bonds</b>: you lend money. A {0} bond with a {1}% coupon pays {2} a year and the face value back at the end.', yen(AC_FACE), (AC_CPN_BP / 100).toFixed(1), yen(AC_CPN)), run: function (a) {
        acSide(a, hd('Bonds · fixed income') + li('Earn: fixed <b>coupons</b>, then the principal at maturity.') + li('Risk: the issuer defaults, or interest rates rise and the bond\'s price falls.'));
        paint(a, AC_ALL, AC_B.join(' ') + ' cmtc-ac-side'); acFocus(a, 1);
      }, wait: 3800 },
      { line: ac.at('fx', 'x3'), say: f('<b>FX</b>: buy USD {0} at {1} yen and sell at {2}, and you make {3}. Exporters, importers and investors all need FX.', num(AC_USD), AC_FX0, AC_FX1, yen(AC_FXG)), run: function (a) {
        acSide(a, hd('FX · foreign exchange') + li('Prices are quoted in pairs, such as <b>USD/JPY</b>.') + li('Trades run around the clock on weekdays, mostly between banks and dealers.'));
        paint(a, AC_ALL, AC_B.join(' ') + ' cmtc-ac-side'); acFocus(a, 2);
      }, wait: 3800 },
      { line: ac.at('cm'), say: '<b>Commodities</b>: oil, metals and crops. Most traders never touch a barrel; they trade <b>futures</b> on the commodity.', run: function (a) {
        acSide(a, hd('Commodities') + li('Users such as airlines and food makers lock in prices.') + li('Prices react to weather, wars and stock levels.'));
        paint(a, AC_ALL, AC_B.join(' ') + ' cmtc-ac-side'); acFocus(a, 3);
      }, wait: 3600 },
      { line: ac.at('dv', 'x4'), say: f('<b>Derivatives</b> take their value from another asset. A futures contract worth {0} needs only {1} of margin, so a {2}% move is {3}% of your money.', yen(AC_NOTION), yen(AC_MARGIN), AC_MOVE_PCT, AC_PNLP), run: function (a) {
        acSide(a, hd('Derivatives') + li('<b>Futures</b>: buy or sell later at a price fixed now. <b>Options</b>: the right, not the duty. <b>Swaps</b>: exchange cash flows.') + li(f('Leverage: {0} on {1} of margin.', yen(AC_PNL), yen(AC_MARGIN)), 'cmtk-bad'));
        paint(a, AC_ALL, AC_B.join(' ') + ' cmtc-ac-side'); acFocus(a, 4);
      }, wait: 4200 },
      { line: ac.at('h3', 'w1', 'w2'), say: 'They also trade in different places: shares on <b>exchanges</b>; most bonds, FX and swaps <b>over the counter</b> (OTC), directly with dealers.', run: function (a) {
        acSide(a, hd('Exchange vs OTC') + li('<b>Exchange</b>: standard products, one order book, public prices.') + li('<b>OTC</b>: a dealer quotes a price to its client; contracts can be tailored.'));
        paint(a, AC_ALL, AC_B.concat(AC_T).join(' ') + ' cmtc-ac-ex cmtc-ac-side'); acFocus(a, -1);
      }, wait: 4000 },
      { line: ac.at('w2'), say: 'For OTC trades there is no exchange in the middle, so each side carries the risk that the other <b>fails to pay</b>. Rules now push many standard swaps into central clearing.', run: function (a) {
        acSide(a, hd('Why "where" matters') + li('Exchange trades are cleared by a <b>central counterparty</b>.') + li('OTC trades need credit lines, collateral and legal contracts between the two firms.'));
        paint(a, AC_ALL, AC_B.concat(AC_T).join(' ') + ' cmtc-ac-ex cmtc-ac-side'); acFocus(a, -1);
        a.flash(AC_T[1] + ' ' + AC_T[2] + ' ' + AC_T[4]);
      }, wait: 4000 },
      { line: ac.at('h1'), say: 'The plumbing is similar for all five: an order, a match, then clearing and settlement. The next levels follow that path.', run: function (a) {
        acSide(a, hd('In Japanese') + li(jp('株式', 'kabushiki', 'equities')) + li(jp('債券', 'saiken', 'bonds')) + li(jp('為替', 'kawase', 'FX')) + li(jp('先物', 'sakimono', 'futures')));
        paint(a, AC_ALL, AC_B.concat(AC_T).join(' ') + ' cmtc-ac-ex cmtc-ac-side cmtc-ac-moral'); acFocus(a, -1);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. The value chain: who earns what ======================= */
  /* one fictional order: a fund buys 10,000 shares of Minato Foods at ¥2,000; fees are example fees */
  var VC_QTY = 10000, VC_PX = 2000, VC_HALF = 1;                    /* shares, mid price ¥, half-spread ¥ */
  var VC_NOT = VC_QTY * VC_PX;
  /* [who, side of the chain, yen earned on this order, how, tone] */
  var VC = [['Broker', 'sell side', VC_NOT * 5 / 10000, 'commission 0.05%', 'amber'], ['Market maker', 'sell side', VC_QTY * VC_HALF, 'half the spread', 'red'],
    ['Exchange', 'venue', VC_NOT * 2 / 100000, 'trading fee', 'green'], ['Clearing house', 'post-trade', VC_NOT / 100000, 'clearing fee', 'purple'],
    ['Custodian', 'post-trade', VC_NOT / 10000, 'safekeeping, per year', 'gray']];
  var VC_TOT = sum(VC.map(function (r) { return r[2]; }));
  var VC_BP = Math.round(VC_TOT / VC_NOT * 10000 * 10) / 10;
  if (VC_NOT !== 2e7 || VC[0][2] !== 10000 || VC[1][2] !== 10000 || VC[2][2] !== 400 || VC[3][2] !== 200 || VC[4][2] !== 2000 || VC_TOT !== 22600 || VC_BP !== 11.3) throw new Error('value-chain: data');
  var vc = notes('value-chain', [
    ['h1', '# Buy side and sell side'],
    ['buy', 'Buy side: funds, pension funds, insurers · invest money'],
    ['sell', 'Sell side: securities firms · sell services to the buy side'],
    ['infra', 'Infrastructure: exchange, clearing house, custodian'],
    ['b1', ''],
    ['h2', f('# One order: buy {0} Minato Foods at {1}', num(VC_QTY), yen(VC_PX))],
    ['n', f('Value of the order: {0}', yen(VC_NOT))],
    ['r0', f('Broker commission 0.05% = {0}', yen(VC[0][2]))],
    ['r1', f('Market maker: {0} half-spread × {1} = {2}', yen(VC_HALF), num(VC_QTY), yen(VC[1][2]))],
    ['r2', f('Exchange {0} · clearing {1} · custody {2} a year', yen(VC[2][2]), yen(VC[3][2]), yen(VC[4][2]))],
    ['tot', f('Total {0} = {1} bp of the order (example fees)', yen(VC_TOT), VC_BP)],
    ['b2', ''],
    ['h3', '# What follows'],
    ['s1', 'Tiny fee per trade × huge volume: a scale business'],
    ['s2', 'Big one-off fees come from underwriting and advice']
  ]);
  var VC_X = [16, 114, 212, 310, 408];
  var VC_B = ids('cmtc-vc-b', 5), VC_BAR = ids('cmtc-vc-r', 5), VC_LAB = ids('cmtc-vc-l', 5);
  var VC_W = ['cmtc-vc-w0', 'cmtc-vc-w1', 'cmtc-vc-w2', 'cmtc-vc-w3'];
  var VC_ALL = VC_B.concat(VC_BAR, VC_LAB, ['cmtc-vc-fund', 'cmtc-vc-ord', 'cmtc-vc-tot', 'cmtc-vc-side', 'cmtc-vc-moral']);
  var VC_PXW = 0.027;                                           /* bar px per yen (10,000 -> 270 px) */
  var vcBars = function (n) { return range(n).map(function (k) { return VC_BAR[k] + ' ' + VC_LAB[k]; }).join(' '); };
  var vcSide = function (a, html) { a.text('cmtc-vc-side', html); };
  S.push({
    level: 'core', id: 'value-chain', title: 'The Value Chain: Who Earns What', pillar: 'Business', file: 'value-chain.md',
    tag: 'One order touches a broker, a market maker, an exchange, a clearing house and a custodian, and <b>each takes a small fee</b>.',
    code: vc.code,
    html: svg(range(4).map(function (k) { return wire(VC_W[k], 'M ' + (VC_X[k] + 84) + ' 136 L ' + (VC_X[k + 1] + 2) + ' 136', {}); }).join('')) +
      box('cmtc-vc-fund', 16, 20, 180, 62, 'Sakura Pension Fund', 'buy side', 'blue') +
      tag('cmtc-vc-ord', 210, 36, 280, f('Buy {0} × {1} = <b>{2}</b>', num(VC_QTY), yen(VC_PX), yen(VC_NOT)), 'blue') +
      VC.map(function (r, k) { return box(VC_B[k], VC_X[k], 104, 86, 64, r[0], r[1], r[4]); }).join('') +
      VC.map(function (r, k) {
        return I(VC_LAB[k], 16, 196 + k * 34, r[0] + ' · ' + r[3], { w: 190, h: 28, cls: 'cmtk-blab hidden' }) +
          I(VC_BAR[k], 214, 196 + k * 34, '<span>' + yen(r[2]) + '</span>', { w: Math.max(70, Math.round(r[2] * VC_PXW)), h: 28, cls: 'cmtk-bar ' + r[4] + ' hidden' });
      }).join('') +
      tag('cmtc-vc-tot', 16, 366, 474, f('Total <b>{0}</b> on a {1} order = {2} bp', yen(VC_TOT), yen(VC_NOT), VC_BP), 'purple') +
      SIDE('cmtc-vc-side') +
      moral('cmtc-vc-moral', 'Many hands touch each trade, and each earns a small fee on huge volume'),
    steps: [
      { line: vc.at('h1', 'buy'), say: 'The <b>buy side</b> owns the money: pension funds, asset managers, insurers. They decide what to buy.', run: function (a) {
        vcSide(a, hd('Buy side') + li('Invests for savers and pensioners.') + li('Pays for trading, research and access to markets.'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-side'); wires(a, VC_W, ''); mark(a, VC_B, '', 'cmtk-on');
      }, wait: 3400 },
      { line: vc.at('sell', 'infra'), say: 'The <b>sell side</b> (securities firms) and the market <b>infrastructure</b> sell services to it. Follow one order through them.', run: function (a) {
        vcSide(a, hd('The chain') + li('<b>Sell side</b>: broker, market maker, underwriter.') + li('<b>Infrastructure</b>: exchange, clearing house, custodian. Few firms, heavily regulated.'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side ' + VC_B.join(' ')); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, '', 'cmtk-on');
      }, wait: 3800 },
      { line: vc.at('h2', 'n', 'r0'), say: f('The fund buys {0} shares at {1}: an order worth {2}. Its <b>broker</b> charges 0.05%, which is {3}.', num(VC_QTY), yen(VC_PX), yen(VC_NOT), yen(VC[0][2])), run: function (a) {
        vcSide(a, hd('Broker') + li('Takes the order, checks it, and sends it to the best market.') + li('Earns a <b>commission</b> per trade.'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side ' + VC_B.join(' ') + ' ' + vcBars(1)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, VC_B[0], 'cmtk-on');
      }, wait: 3800 },
      { line: vc.at('r1'), say: f('A <b>market maker</b> quotes to buy and sell at all times. Buying at its ask, {0} above the middle price, costs the fund {1}.', yen(VC_HALF), yen(VC[1][2])), run: function (a) {
        vcSide(a, hd('Market maker') + li(f('Quotes <b>bid {0}</b> and <b>ask {1}</b>.', num(VC_PX - VC_HALF), num(VC_PX + VC_HALF))) + li('Earns the <b>spread</b> in return for always being there to trade.'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side ' + VC_B.join(' ') + ' ' + vcBars(2)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, VC_B[1], 'cmtk-on');
      }, wait: 4000 },
      { line: vc.at('r2'), say: f('The <b>exchange</b> charges {0} to match the trade. It also sells market data and listing services.', yen(VC[2][2])), run: function (a) {
        vcSide(a, hd('Exchange') + li('Runs the order book and the matching engine.') + li('Revenue: <b>trading fees</b>, <b>market data</b>, listing fees.'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side ' + VC_B.join(' ') + ' ' + vcBars(3)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, VC_B[2], 'cmtk-on');
      }, wait: 3800 },
      { line: vc.at('r2'), say: f('The <b>clearing house</b> ({0}) guarantees the trade; the <b>custodian</b> keeps the shares safe for {1} a year.', yen(VC[3][2]), yen(VC[4][2])), run: function (a) {
        vcSide(a, hd('After the trade') + li('<b>Clearing house</b>: stands between buyer and seller so neither depends on the other.') + li('<b>Custodian</b>: holds securities, collects dividends, handles corporate events.'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side ' + VC_B.join(' ') + ' ' + vcBars(5)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, VC_B[3] + ' ' + VC_B[4], 'cmtk-on');
      }, wait: 4000 },
      { line: vc.at('tot'), say: f('Altogether <b>{0}</b>, just {1} basis points of the order. One basis point (bp) is 0.01%.', yen(VC_TOT), VC_BP), run: function (a) {
        vcSide(a, hd(f('{0} bp in total', VC_BP)) + li(f('{0} ÷ {1} = {2}%', yen(VC_TOT), yen(VC_NOT), (100 * VC_TOT / VC_NOT).toFixed(3))) + li('Fees are example fees; real ones vary by firm, client and market.'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side cmtc-vc-tot ' + VC_B.join(' ') + ' ' + vcBars(5)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, '', 'cmtk-on');
        a.flash('cmtc-vc-tot');
      }, wait: 3800 },
      { line: vc.at('h3', 's1', 's2'), say: 'Tiny fees only pay off at huge volume, so this is a <b>technology and scale</b> business. Underwriting and advice bring the big one-off fees.', run: function (a) {
        vcSide(a, hd('Two business models') + li('<b>Flow</b>: millions of small trades, automated end to end.') + li('<b>Deals</b>: few, large fees, such as IPOs and mergers.'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side cmtc-vc-tot ' + VC_B.join(' ') + ' ' + vcBars(5)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, '', 'cmtk-on');
      }, wait: 4000 },
      { line: vc.at('h1'), say: 'Keep this chain in mind: every later lesson zooms into one of its links.', run: function (a) {
        vcSide(a, hd('In Japanese') + li(jp('証券会社', 'shouken gaisha', 'securities firm')) + li(jp('取引所', 'torihikijo', 'exchange')) + li(jp('手数料', 'tesuuryou', 'fee, commission')));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side cmtc-vc-moral ' + VC_B.join(' ') + ' ' + vcBars(5)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, '', 'cmtk-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'primary-secondary': {
      facts: [['Primary market', 'New securities sold by the issuer, which receives the money'], ['Secondary market', 'Existing securities traded between investors'],
        ['IPO', 'Initial public offering: first sale of shares to the public and listing'], ['Follow-on offering', 'A listed company sells more new shares later'],
        ['Underwriter', 'Securities firm that prices, sells and may guarantee a new issue']],
      pitfalls: ['Thinking a company gains cash when its share price rises: it gains only when it sells new shares.', 'Forgetting that new shares dilute existing owners: each now owns a smaller slice.',
        'Treating market value as money the company has in the bank.'],
      uses: ['Investment banks run IPOs and bond issues (equity and debt capital markets teams).', 'Exchanges compete to win listings, which bring fees and trading volume.'],
      interview: [{ q: 'A company\'s shares double after its IPO. How much more money does the company have?', a: 'None from that rise: secondary trades are between investors. The higher price helps only future fundraising and share-based pay.' },
        { q: 'Why would investors buy an IPO at all?', a: 'For a share in future growth, and because a liquid secondary market lets them sell later. Without that liquidity they would demand a much lower price.' }]
    },
    'asset-classes': {
      facts: [['Equity', 'Ownership share; dividends and price changes'], ['Fixed income', 'Bonds and loans that pay set interest (coupons)'],
        ['FX', 'Currency pairs such as USD/JPY'], ['Commodity', 'Physical goods, mostly traded through futures'],
        ['Derivative', 'Futures, forwards, options, swaps: value derived from an underlying'], ['OTC', 'Over the counter: traded directly between two parties, not on an exchange']],
      pitfalls: ['Calling bonds "safe": their price falls when interest rates rise, and issuers can default.', 'Ignoring leverage: a small margin can control a large position in futures.',
        'Assuming all trading happens on exchanges: most bonds, FX and swaps are traded OTC.'],
      uses: ['Trading floors are split into desks by asset class (equities, rates, credit, FX, commodities).', 'Risk and IT systems often differ per asset class, which makes firm-wide views hard.'],
      interview: [{ q: 'Why do bond prices fall when interest rates rise?', a: 'An old bond pays a fixed coupon. When new bonds pay more, the old one is worth less, so its price drops until its yield matches the market.' },
        { q: 'What is the difference between exchange-traded and OTC derivatives?', a: 'Exchange-traded ones are standard and centrally cleared, with public prices. OTC ones can be tailored but are bilateral, so they need credit lines, collateral and legal agreements, though many standard swaps are now centrally cleared too.' }]
    },
    'value-chain': {
      facts: [['Buy side', 'Asset managers, pension funds, insurers, hedge funds'], ['Sell side', 'Securities firms: brokerage, market making, underwriting, research'],
        ['Market maker', 'Quotes buy and sell prices and earns the spread'], ['Basis point (bp)', '0.01%; fees and spreads are quoted in bp'],
        ['Custodian', 'Holds securities and handles dividends and corporate actions']],
      pitfalls: ['Forgetting the spread: crossing it is a real trading cost even with zero commission.', 'Mixing up the clearing house (guarantees trades) and the custodian (keeps assets).',
        'Seeing the fees as small: on huge volumes they fund entire firms.'],
      uses: ['Firms use transaction cost analysis (TCA) to measure what each trade really cost.', 'Exchange groups earn a large part of their revenue from market data and post-trade services, not only trading fees.'],
      interview: [{ q: 'How does a market maker make money, and what risk does it take?', a: 'It buys at the bid and sells at the ask, earning the spread. In return it holds inventory that can lose value if prices move before it can trade out.' },
        { q: 'Why is trading called a scale business?', a: 'Fees per trade are a few basis points, so profit comes from very high volume on automated systems whose fixed cost is shared across many trades.' }]
    }
  });
})();
