/* Financial Investing Basics track: Foundations lessons (level 'core'):
 * why invest at all (inflation), compound growth, risk and return.
 * Stage is 800 x 450 px; notes panel lines are found by fixed keys. Every step paints its full end state.
 * Every class and id starts with ivb- (CSS: core.css holds the shared pieces).
 * People, companies, funds and figures are fictional examples. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var T = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return '¥' + fmt(n); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* a lesson's stage: every item is toggled by paint(); every wire is drawn or undrawn by paint() */
  var stage = function (pre) {
    var keys = [], wk = [];
    var st = {
      id: function (k) { return k.split(' ').map(function (x) { return pre + x; }).join(' '); },
      I: function (k, x, y, html, o) {
        o = o || {}; keys.push(k);
        return I(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      W: function (k, d, cls, marker) { wk.push(k); return wire(pre + k, d, { cls: 'ivb-w ' + (cls || ''), marker: marker || 'none' }); },
      moral: function (text) { return st.I('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral ivb-moral' }); },
      paint: function (a, shown, drawn) {
        var on = shown ? shown.split(' ') : [];
        var off = keys.filter(function (k) { return on.indexOf(k) < 0; });
        if (off.length) a.hide(st.id(off.join(' ')));
        if (on.length) a.show(st.id(shown));
        var dw = drawn ? drawn.split(' ') : [];
        wk.forEach(function (k) { if (dw.indexOf(k) >= 0) a.add(pre + k, 'drawn'); else a.rm(pre + k, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(st.id(k), TONES); if (t) a.add(st.id(k), t); },
      text: function (a, k, html) { a.text(pre + k, html); },
      h: function (a, k, h, h2) { a.css(pre + k, '--h', Math.round(h) + 'px'); a.css(pre + k, '--h2', Math.round(h2 || 0) + 'px'); },
      w: function (a, k, w) { a.css(pre + k, '--w', Math.round(w) + 'px'); }
    };
    return st;
  };
  /* a vertical bar item: fill (+ optional second fill on top), value above, label below */
  var bar = function (st, k, x, y, w, h, tone, label) {
    return st.I(k, x, y, '<i class="ivb-f"></i><i class="ivb-f2"></i><b class="ivb-bv"></b><span class="ivb-bl">' + label + '</span>', { w: w, h: h, cls: 'ivb-bar ' + tone });
  };
  var hbar = function (st, k, x, y, w, h, tone) {
    return st.I(k, x, y, '<i class="ivb-hf"></i><b class="ivb-hv"></b>', { w: w, h: h, cls: 'ivb-hbar ' + tone });
  };
  var inner = function (a, id, sel, html) { var e = a.el(id); if (e) e.querySelector(sel).innerHTML = html; };
  var setBar = function (a, st, k, val, h, h2) { st.h(a, k, h, h2); inner(a, st.id(k), '.ivb-bv', val); };
  var setH = function (a, st, k, val, w) { st.w(a, k, w); inner(a, st.id(k), '.ivb-hv', val); };
  var near = function (x, y, tol) { return Math.abs(x - y) <= (tol || 0.5); };
  var path = function (pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '); };

  var S = [];

  /* ======================= 1. Why Invest at All? ======================= */
  (function () {
    var st = stage('ivb-c1-');
    var START = 1000000, INF = 0.02, SAVE = 0.002, INV = 0.04, BASKET = 1000, YEARS = [0, 10, 20];
    var grow = function (r, n) { return START * Math.pow(1 + r, n); };
    var price = function (n) { return BASKET * Math.pow(1 + INF, n); };
    var baskets = function (v, n) { return Math.round(v / price(n)); };
    var P10 = Math.round(price(10)), P20 = Math.round(price(20));
    var CASH20 = baskets(START, 20), SAVE20V = grow(SAVE, 20), SAVE20 = baskets(SAVE20V, 20), INV20V = grow(INV, 20), INV20 = baskets(INV20V, 20);
    var CASH10 = baskets(START, 10), LOST = Math.round(100 - CASH20 / 10);
    /* an example path: yearly returns that average out near 4% but include falling years */
    var RET = [12, -8, 15, 6, -15, 20, 9, 3, -4, 11, 7, -12, 18, 5, 2, -6, 14, 8, -3, 4];
    var PATHV = [START]; RET.forEach(function (r) { PATHV.push(PATHV[PATHV.length - 1] * (1 + r / 100)); });
    var DOWN = RET.filter(function (r) { return r < 0; }).length, END = PATHV[20];
    if (P10 !== 1219 || P20 !== 1486 || CASH10 !== 820 || CASH20 !== 673 || LOST !== 33 || Math.round(SAVE20V) !== 1040769 || SAVE20 !== 700 ||
      Math.round(INV20V) !== 2191123 || INV20 !== 1475 || DOWN !== 6 || END < 2.0e6 || END > 2.4e6) throw new Error('why-invest: data drifted');
    var N = notes('why-invest', [
      ['t', '# Why Invest at All?'],
      ['t1', 'Mika (fictional) has ¥1,000,000 of savings'],
      ['', ''],
      ['i', '# Inflation'],
      ['i1', '- Prices rise about 2% a year (example)'],
      ['i2', '- A ¥1,000 basket costs ¥1,486 after 20 years'],
      ['i3', '- Cash at home buys 33% less after 20 years'],
      ['', ''],
      ['o', '# Three choices over 20 years'],
      ['o1', '- Cash at home: ¥1,000,000 → 673 baskets'],
      ['o2', '- Savings at 0.2%: ¥1,040,769 → 700 baskets'],
      ['o3', '- Invested at 4% (example): ¥2,191,123 → 1,475 baskets'],
      ['', ''],
      ['r', '# Not a straight line'],
      ['r1', '- Real investments fall in some years'],
      ['r2', '- Real return ≈ return − inflation'],
      ['', ''],
      ['h', '# Which money to invest'],
      ['h1', '- Needed within about 3 years: keep it safe'],
      ['h2', '- Long-term money: can ride out the swings'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Cash is safe from swings, not from inflation']
    ]);
    var K = 110 / 1e6, BASE = 330;
    var ax = 60, aw = 340, top = 96, bot = 296;
    var pmax = 2.6e6, pmin = 0.8e6;
    var px = function (n) { return 440 + n * (300 / 20); }, py = function (v) { return bot - (v - pmin) / (pmax - pmin) * (bot - top); };
    var smooth = []; var real = [];
    for (var n = 0; n <= 20; n++) { smooth.push([px(n), py(grow(INV, n))]); real.push([px(n), py(PATHV[n])]); }
    var YLBL = ['Year 0', 'Year 10', 'Year 20'];
    var years = function (a, k) {
      st.text(a, 'yr', YLBL.map(function (l, i) { return '<span' + (i === k ? ' class="on"' : '') + '>' + l + '</span>'; }).join(''));
    };
    var bk = function (a, n, rows, on) {
      st.text(a, 'bk', '<div class="hd">' + T('A basket of groceries: <b>{p}</b>', { p: yen(price(n)) }) + '</div>' +
        rows.map(function (r, i) {
          return '<div class="ivb-ln' + (on === i ? ' ivb-on' : '') + '"><span>' + r[0] + '</span><b>' + T('{n} baskets', { n: fmt(r[1]) }) + '</b></div>';
        }).join(''));
    };
    var bars = function (a, n, show) {
      var vals = [START, grow(SAVE, n), grow(INV, n)];
      ['cash', 'save', 'inv'].forEach(function (k, i) { setBar(a, st, k, yen(vals[i]), show[i] ? vals[i] * K : 0); });
    };
    S.push({
      level: 'core', id: 'why-invest', title: 'Why Invest at All?', pillar: 'Inflation', file: 'why-invest.md',
      tag: 'Prices creep up every year, so money that sits still slowly <b>buys less</b>. Investing aims to grow faster than prices.',
      code: N.code,
      html: svg(
        st.W('base', 'M' + ax + ' ' + BASE + ' L' + (ax + aw) + ' ' + BASE, 'ivb-ax') +
        st.W('cax', 'M440 ' + bot + ' L740 ' + bot + ' M440 ' + bot + ' L440 ' + (top - 10), 'ivb-ax') +
        st.W('csm', path(smooth), 'blue dashed') +
        st.W('crl', path(real), 'green ivb-fat')) +
        st.I('yr', ax, 22, '', { w: aw, cls: 'ivb-k1-year' }) +
        bar(st, 'cash', ax + 25, 70, 70, 260, 'gray', 'Cash at home') +
        bar(st, 'save', ax + 135, 70, 70, 260, 'blue', 'Savings at 0.2%') +
        bar(st, 'inv', ax + 245, 70, 70, 260, 'green', 'Invested at 4% (example)') +
        st.I('bk', 430, 60, '', { w: 340, cls: 'card amber ivb-card' }) +
        st.I('lost', 430, 250, '<span class="ivb-tag red">' + T('Cash at home lost <b>{p}%</b> of its buying power', { p: LOST }) + '</span>', { w: 340, cls: 'ivb-tagbox' }) +
        st.I('ch', 440, 50, '<div class="ivb-cap">The 4% is an average, not a promise<small>example yearly returns, 20 years</small></div>', { w: 330 }) +
        st.I('chl', 600, py(END) - 40, '<span class="ivb-tag green">' + T('ends at {v}', { v: yen(END) }) + '</span>', { w: 150, cls: 'ivb-tagbox' }) +
        st.I('chd', 450, 304, '<span class="ivb-tag red">' + T('{n} of 20 years fell', { n: DOWN }) + '</span>', { w: 300, cls: 'ivb-tagbox' }) +
        st.I('real', 430, 60, '<div class="hd">Real return</div>' +
          '<div class="ivb-big green">≈ 4% − 2% = 2%<small>return minus inflation, a year</small></div>' +
          '<div class="ivb-li">What counts is how much more you can <b>buy</b>, not how many yen you have.</div>', { w: 340, cls: 'card green ivb-card' }) +
        st.I('hz', 430, 60, '<div class="hd">Which money to invest?</div>' +
          '<div class="ivb-li"><b>Needed within about 3 years</b> (rent, a move, emergencies): keep it in cash or deposits.</div>' +
          '<div class="ivb-li"><b>Not needed for 10+ years</b>: can be invested and ride out bad years.</div>', { w: 340, cls: 'card blue ivb-card' }) +
        st.moral('Cash is safe from swings, but not from inflation'),
      steps: [
        { line: N.at('t', 't1'), say: 'Mika has <b>¥1,000,000</b> of savings. Today a basket of groceries costs ¥1,000, so her money buys <b>1,000 baskets</b>.', run: function (a) {
          years(a, 0); bars(a, 0, [1, 0, 0]); bk(a, 0, [['Cash at home', baskets(START, 0)]], 0);
          st.paint(a, 'yr cash bk', 'base'); a.flash(st.id('cash'));
        }, wait: 3600 },
        { line: N.at('i', 'i1'), say: 'Prices rise about <b>2% a year</b> in this example (inflation). After 10 years the basket costs <b>¥1,219</b>, and the same yen buy only 820 baskets.', run: function (a) {
          years(a, 1); bars(a, 10, [1, 0, 0]); bk(a, 10, [['Cash at home', CASH10]], 0);
          st.paint(a, 'yr cash bk', 'base'); a.flash(st.id('bk'));
        }, wait: 3800 },
        { line: N.at('i2', 'i3'), say: 'After 20 years the basket costs <b>¥1,486</b>. The pile of cash looks the same, but it buys <b>33% less</b>.', run: function (a) {
          years(a, 2); bars(a, 20, [1, 0, 0]); bk(a, 20, [['Cash at home', CASH20]], 0);
          st.paint(a, 'yr cash bk lost', 'base'); a.flash(st.id('lost'));
        }, wait: 3800 },
        { line: N.at('o', 'o1', 'o2'), say: 'A savings account paying <b>0.2%</b> grows to ¥1,040,769: it buys 700 baskets, still well below today’s 1,000.', run: function (a) {
          years(a, 2); bars(a, 20, [1, 1, 0]); bk(a, 20, [['Cash at home', CASH20], ['Savings at 0.2%', SAVE20]], 1);
          st.paint(a, 'yr cash save bk', 'base'); a.flash(st.id('save'));
        }, wait: 3800 },
        { line: N.at('o3'), say: 'Investing means owning a share of businesses or lending to them, and they pay you for it. At an example <b>4% a year</b> the money becomes ¥2,191,123: <b>1,475 baskets</b>.', run: function (a) {
          years(a, 2); bars(a, 20, [1, 1, 1]); bk(a, 20, [['Cash at home', CASH20], ['Savings at 0.2%', SAVE20], ['Invested at 4%', INV20]], 2);
          st.paint(a, 'yr cash save inv bk', 'base'); a.flash(st.id('inv'));
        }, wait: 4000 },
        { line: N.at('r', 'r1'), say: 'But 4% is an <b>average</b>, not a promise. A real path jumps around: in this example <b>6 of 20 years fell</b>, and the end value is never known in advance.', run: function (a) {
          years(a, 2); bars(a, 20, [1, 1, 1]);
          st.paint(a, 'yr cash save inv ch chl chd', 'base cax csm crl');
        }, wait: 4200 },
        { line: N.at('r2'), say: 'What matters is the <b>real return</b>: the return minus inflation. 4% growth with 2% inflation means you can buy about <b>2% more</b> each year.', run: function (a) {
          years(a, 2); bars(a, 20, [1, 1, 1]);
          st.paint(a, 'yr cash save inv real', 'base');
        }, wait: 3800 },
        { line: N.at('h', 'h1', 'h2'), say: 'So invest only <b>long-term money</b>. Money you may need within a few years belongs in cash or deposits, where a bad year cannot hit it.', run: function (a) {
          years(a, 2); bars(a, 20, [1, 1, 1]);
          st.paint(a, 'yr cash save inv hz', 'base');
        }, wait: 3800 },
        { line: N.at('k', 'k1'), say: 'Cash protects you from <b>swings</b>; investing helps protect you from <b>inflation</b>. Most people need some of both.', run: function (a) {
          years(a, 2); bars(a, 20, [1, 1, 1]); bk(a, 20, [['Cash at home', CASH20], ['Savings at 0.2%', SAVE20], ['Invested at 4%', INV20]], 2);
          st.paint(a, 'yr cash save inv bk moral', 'base');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Compound Growth ======================= */
  (function () {
    var st = stage('ivb-c2-');
    var MONTHLY = 30000, R = [0, 0.03, 0.05], YRS = [10, 20, 30];
    var fv = function (p, r, y) { return r === 0 ? p * 12 * y : p * (Math.pow(1 + r / 12, 12 * y) - 1) / (r / 12); };
    var V5 = YRS.map(function (y) { return Math.round(fv(MONTHLY, 0.05, y)); });
    var PAID = YRS.map(function (y) { return MONTHLY * 12 * y; });
    var GAIN = V5.map(function (v, i) { return v - PAID[i]; });
    var BYR = R.map(function (r) { return Math.round(fv(MONTHLY, r, 30)); });
    var SATO = Math.round(fv(MONTHLY, 0.05, 20)), SATO2 = Math.round(fv(2 * MONTHLY, 0.05, 20));
    var D5 = 72 / 5, D3 = 72 / 3;
    var Y1 = 100000 * 0.05, Y2 = 105000 * 0.05, Y3 = 110250 * 0.05, Y3V = Math.round(100000 * Math.pow(1.05, 3));
    if (V5.join() !== '4658468,12331010,24967759' || PAID.join() !== '3600000,7200000,10800000' || GAIN[2] !== 14167759 ||
      BYR.join() !== '10800000,17482107,24967759' || SATO !== 12331010 || SATO2 !== 24662020 || !near(D5, 14.4, 0.01) || D3 !== 24 ||
      Y1 !== 5000 || Y3V !== 115763 || Y2 !== 5250 || !near(Y3, 5512.5, 0.01)) throw new Error('compound: data drifted');
    var N = notes('compound', [
      ['t', '# Compound Growth'],
      ['t1', 'Growth earns growth of its own'],
      ['', ''],
      ['s', '# The snowball'],
      ['s1', '- ¥100,000 at 5%: +¥5,000, then +¥5,250, then +¥5,513'],
      ['', ''],
      ['p', '# Ren (fictional): ¥30,000 a month from age 25, at 5%'],
      ['p1', '- 10 years: paid ¥3.6M → ¥4,658,468'],
      ['p2', '- 20 years: paid ¥7.2M → ¥12,331,010'],
      ['p3', '- 30 years: paid ¥10.8M → ¥24,967,759'],
      ['', ''],
      ['r', '# Same plan, different rates (30 years)'],
      ['r1', '- 0%: ¥10,800,000 · 3%: ¥17,482,107 · 5%: ¥24,967,759'],
      ['r2', '- Rule of 72: years to double ≈ 72 ÷ rate'],
      ['', ''],
      ['e', '# Starting late'],
      ['e1', '- Sato starts at 35: 20 years → ¥12,331,010'],
      ['e2', '- Even ¥60,000 a month → ¥24,662,020'],
      ['', ''],
      ['c', '# Caveats'],
      ['c1', '- 5% is an example; real years go up and down'],
      ['c2', '- Fees and tax slow the snowball'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Time is the strongest ingredient']
    ]);
    var K = 250 / 25e6, BASE = 350;
    var bx = [70, 190, 310];
    var hx = 230, hw = 430, HK = hw / 25e6;
    var html = svg(st.W('base', 'M40 ' + BASE + ' L420 ' + BASE, 'ivb-ax')) +
      st.I('snow', 40, 60, '<div class="hd">¥100,000 at 5% a year</div>' +
        '<div class="ivb-ln"><span>Year 1: 5% of ¥100,000</span><b>+¥5,000</b></div>' +
        '<div class="ivb-ln"><span>Year 2: 5% of ¥105,000</span><b>+¥5,250</b></div>' +
        '<div class="ivb-ln ivb-on"><span>Year 3: 5% of ¥110,250</span><b>+¥5,513</b></div>' +
        '<div class="ivb-li">The growth itself starts to <b>earn growth</b>. That is compounding.</div>', { w: 380, cls: 'card blue ivb-card' }) +
      st.I('ball', 460, 110, '<div class="ivb-big blue">' + yen(Y3V) + '<small>after 3 years: +' + yen(Y3V - 100000) + ', more than 3 × ¥5,000</small></div>', { w: 300 }) +
      st.I('leg', 40, 40, '<span class="ivb-tag blue">money paid in</span> <span class="ivb-tag green">growth</span>', { w: 380, cls: 'ivb-tagbox' }) +
      YRS.map(function (y, i) { return bar(st, 'b' + i, bx[i], 90, 80, 260, 'blue', T('{y} years', { y: y })); }).join('') +
      st.I('card', 450, 70, '', { w: 320, cls: 'card green ivb-card' }) +
      R.map(function (r, i) {
        return st.I('hl' + i, 40, 110 + i * 70, T('at {r}%', { r: r * 100 }), { w: 170, h: 40, cls: 'ivb-hl' }) + hbar(st, 'h' + i, hx, 110 + i * 70, hw, 40, ['gray', 'blue', 'green'][i]);
      }).join('') +
      st.I('rh', 40, 60, '<div class="ivb-cap">Ren’s ¥30,000 a month after 30 years</div>', { w: 600 }) +
      st.I('r72', 230, 320, '<span class="ivb-tag amber">' + T('Rule of 72: at 5% money doubles in about <b>{a}</b> years; at 3% in about <b>{b}</b>', { a: D5, b: D3 }) + '</span>', { w: 540, cls: 'ivb-tagbox' }) +
      st.I('el0', 40, 120, 'Ren · from 25, ¥30,000', { w: 170, h: 44, cls: 'ivb-hl' }) + hbar(st, 'e0', hx, 120, hw, 44, 'green') +
      st.I('el1', 40, 190, 'Sato · from 35, ¥30,000', { w: 170, h: 44, cls: 'ivb-hl' }) + hbar(st, 'e1', hx, 190, hw, 44, 'amber') +
      st.I('el2', 40, 260, 'Sato · from 35, ¥60,000', { w: 170, h: 44, cls: 'ivb-hl' }) + hbar(st, 'e2', hx, 260, hw, 44, 'red') +
      st.I('eh', 40, 60, '<div class="ivb-cap">Value at age 55, at 5% a year</div>', { w: 600 }) +
      st.I('cav', 450, 70, '<div class="hd">Read the small print</div>' +
        '<div class="ivb-li"><b>5% is an example.</b> Real returns are uneven: some years fall.</div>' +
        '<div class="ivb-li"><b>Fees and tax</b> take a slice of every year’s growth, so they compound too.</div>' +
        '<div class="ivb-li">Compounding also works <b>against</b> you on debt.</div>', { w: 320, cls: 'card amber ivb-card' }) +
      st.moral('Start early, keep going, and let time do the heavy lifting');
    var rent = function (a, n, on) {
      YRS.forEach(function (y, i) {
        if (i < n) setBar(a, st, 'b' + i, T('¥{v}M', { v: (V5[i] / 1e6).toFixed(1) }), PAID[i] * K, GAIN[i] * K);
        else setBar(a, st, 'b' + i, '', 0, 0);
      });
      var i = n - 1;
      st.text(a, 'card', '<div class="hd">' + T('After {y} years', { y: YRS[i] }) + '</div>' +
        '<div class="ivb-ln"><span>Paid in</span><b>' + yen(PAID[i]) + '</b></div>' +
        '<div class="ivb-ln ivb-good"><span>Growth</span><b>+' + yen(GAIN[i]) + '</b></div>' +
        '<div class="ivb-ln ivb-on"><span>Total</span><b>' + yen(V5[i]) + '</b></div>' +
        (on ? '<div class="ivb-li">' + on + '</div>' : ''));
    };
    var BARS = 'base leg b0 b1 b2 card';
    var rates = function (a) { R.forEach(function (r, i) { setH(a, st, 'h' + i, yen(BYR[i]), BYR[i] * HK); }); };
    var early = function (a, n) {
      var v = [V5[2], SATO, SATO2];
      for (var i = 0; i < 3; i++) setH(a, st, 'e' + i, i < n ? yen(v[i]) : '', i < n ? v[i] * HK : 0);
    };
    S.push({
      level: 'core', id: 'compound', title: 'Compound Growth', pillar: 'Compounding', file: 'compound.md',
      tag: 'When growth stays invested it <b>earns growth of its own</b>, so time matters more than almost anything else.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 's', 's1'), say: '¥100,000 growing at 5% earns <b>¥5,000</b> in year 1. In year 2 it earns 5% of ¥105,000: <b>¥5,250</b>. The growth itself is now growing.', run: function (a) {
          st.paint(a, 'snow ball', '');
        }, wait: 4000 },
        { line: N.at('p', 'p1'), say: 'Ren invests <b>¥30,000 a month</b> from age 25, at an example 5% a year. After 10 years he has paid in ¥3.6M and holds about <b>¥4.66M</b>.', run: function (a) {
          rent(a, 1); st.paint(a, BARS, 'base'); a.flash(st.id('b0'));
        }, wait: 4000 },
        { line: N.at('p2'), say: 'After 20 years: ¥7.2M paid in, about <b>¥12.3M</b> in the account. The green growth part is catching up with what he paid.', run: function (a) {
          rent(a, 2); st.paint(a, BARS, 'base'); a.flash(st.id('b1'));
        }, wait: 4000 },
        { line: N.at('p3'), say: 'After 30 years: ¥10.8M paid in, about <b>¥25.0M</b> in total. Now the <b>growth is bigger</b> than everything he paid in.', run: function (a) {
          rent(a, 3, 'Most of the growth arrives in the <b>last</b> ten years.'); st.paint(a, BARS, 'base'); a.flash(st.id('b2'));
        }, wait: 4200 },
        { line: N.at('r', 'r1'), say: 'Same ¥30,000 a month for 30 years: at 0% it stays ¥10.8M, at 3% it is ¥17.5M, at 5% it is <b>¥25.0M</b>. Small rate gaps grow large over time.', run: function (a) {
          rates(a); st.paint(a, 'rh hl0 hl1 hl2 h0 h1 h2', '');
        }, wait: 4200 },
        { line: N.at('r2'), say: 'A quick check: the <b>Rule of 72</b>. Divide 72 by the yearly rate to get the years to double: about <b>14.4 years</b> at 5%, 24 at 3%.', run: function (a) {
          rates(a); st.paint(a, 'rh hl0 hl1 hl2 h0 h1 h2 r72', ''); a.flash(st.id('r72'));
        }, wait: 4000 },
        { line: N.at('e', 'e1', 'e2'), say: 'Sato starts 10 years later, at 35. By 55 he has <b>¥12.3M</b>. Even paying <b>double</b>, ¥60,000 a month, he ends with less than Ren.', run: function (a) {
          early(a, 3); st.paint(a, 'eh el0 el1 el2 e0 e1 e2', ''); a.flash(st.id('e2'));
        }, wait: 4400 },
        { line: N.at('c', 'c1', 'c2'), say: 'These are <b>example</b> numbers. Real returns are uneven, and <b>fees and tax</b> take a slice of each year’s growth, so they compound too.', run: function (a) {
          rent(a, 3); st.paint(a, 'base leg b0 b1 b2 cav', 'base');
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: 'Compounding rewards <b>time</b> most of all: start early, keep paying in, and leave the growth invested.', run: function (a) {
          early(a, 3); st.paint(a, 'eh el0 el1 el2 e0 e1 e2 moral', '');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Risk and Return ======================= */
  (function () {
    var st = stage('ivb-c3-');
    var START = 1000000, STEADY = 3, BUMPY = [18, -12, 25, 8, -20, 15, 10, -5, 22, 6];
    var SV = [START], BV = [START];
    for (var y = 0; y < 10; y++) { SV.push(SV[y] * (1 + STEADY / 100)); BV.push(BV[y] * (1 + BUMPY[y] / 100)); }
    var AVG = BUMPY.reduce(function (s, v) { return s + v; }, 0) / 10;
    var WORST = Math.min.apply(null, BUMPY), BEST = Math.max.apply(null, BUMPY), WI = BUMPY.indexOf(WORST);
    var HALF = START * 1.5 * 0.5;
    if (Math.round(SV[10]) !== 1343916 || Math.round(BV[10]) !== 1742883 || AVG !== 6.7 || WORST !== -20 || BEST !== 25 || WI !== 4 || HALF !== 750000)
      throw new Error('risk-return: data drifted');
    var N = notes('risk-return', [
      ['t', '# Risk and Return'],
      ['t1', 'Two fictional funds, ¥1,000,000 each, 10 years'],
      ['', ''],
      ['f', '# The funds'],
      ['f1', '- Steady Fund: +3% every year → ¥1,343,916'],
      ['f2', '- Bumpy Fund: average +6.7% a year → ¥1,742,883'],
      ['f3', '- Bumpy’s worst year: −20% (year 5)'],
      ['', ''],
      ['r', '# Risk = how much results swing'],
      ['r1', '- Bumpy’s years ranged from −20% to +25%'],
      ['r2', '- +50% then −50% leaves ¥750,000, not ¥1,000,000'],
      ['', ''],
      ['l', '# The trade-off'],
      ['l1', '- Deposits → bonds → stocks: more swing, higher expected return'],
      ['l2', '- Higher risk does not guarantee higher return'],
      ['', ''],
      ['h', '# Match risk to the person'],
      ['h1', '- Needed next year? A −20% year could land then'],
      ['h2', '- Ask: could I hold on through a bad year?'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Return is the reward for living with risk']
    ]);
    var X0 = 60, XS = 30, YT = 70, YB = 330, VMIN = 0.8e6, VMAX = 1.9e6;
    var px = function (n) { return X0 + n * XS; }, py = function (v) { return YB - (v - VMIN) / (VMAX - VMIN) * (YB - YT); };
    var sPts = SV.map(function (v, n) { return [px(n), py(v)]; }), bPts = BV.map(function (v, n) { return [px(n), py(v)]; });
    /* yearly return bars around a zero line */
    var ZY = 210, RK = 5, RX0 = 80, RXS = 34;
    var html = svg(
      st.W('ax', 'M' + X0 + ' ' + YB + ' L' + px(10) + ' ' + YB + ' M' + X0 + ' ' + YB + ' L' + X0 + ' ' + (YT - 10), 'ivb-ax') +
      st.W('ws', path(sPts), 'blue ivb-fat') +
      st.W('wb', path(bPts), 'amber ivb-fat') +
      st.W('zero', 'M' + (RX0 - 10) + ' ' + ZY + ' L' + (RX0 + 10 * RXS) + ' ' + ZY, 'ivb-ax') +
      st.W('sax', 'M470 330 L760 330 M470 330 L470 70', 'ivb-ax', 'm-arrow')) +
      st.I('y0', X0 - 40, YB + 6, 'start', { w: 80, cls: 'ivb-lbl ivb-c' }) +
      st.I('y10', px(10) - 40, YB + 6, 'year 10', { w: 80, cls: 'ivb-lbl ivb-c' }) +
      st.I('ls', px(10) + 8, py(SV[10]) - 10, T('Steady {v}', { v: yen(SV[10]) }), { w: 140, cls: 'ivb-lbl' }) +
      st.I('lb', px(10) + 8, py(BV[10]) - 10, T('Bumpy {v}', { v: yen(BV[10]) }), { w: 140, cls: 'ivb-lbl' }) +
      st.I('dot', px(WI + 1) - 8, py(BV[WI + 1]) - 8, '', { w: 16, h: 16, cls: 'ivb-dot red' }) +
      st.I('worst', px(WI + 1) - 70, py(BV[WI + 1]) + 14, '<span class="ivb-tag red">' + T('year {y}: {r}%', { y: WI + 1, r: WORST }) + '</span>', { w: 140, cls: 'ivb-tagbox' }) +
      st.I('fund', 520, 60, '<div class="hd">Two funds, ¥1,000,000 each</div>' +
        '<div class="ivb-ln"><span>Steady Fund</span><b>+3% every year</b></div>' +
        '<div class="ivb-ln"><span>Bumpy Fund</span><b>' + T('average +{a}%', { a: AVG }) + '</b></div>', { w: 260, cls: 'card gray ivb-card' }) +
      BUMPY.map(function (r, i) {
        var h = Math.abs(r) * RK, x = RX0 + i * RXS;
        return st.I('rb' + i, x, r > 0 ? ZY - h : ZY, '', { w: 24, h: h, cls: 'ivb-rbar ' + (r > 0 ? 'green' : 'red') }) +
          st.I('rv' + i, x - 8, r > 0 ? ZY - h - 18 : ZY + h + 3, (r > 0 ? '+' : '') + r, { w: 40, cls: 'ivb-lbl ivb-c' });
      }).join('') +
      st.I('st', RX0 - 10, ZY - 3 * RK, '', { w: 10 * RXS, h: 3 * RK, cls: 'ivb-rband blue' }) +
      st.I('rh', 70, 12, '<div class="ivb-cap">Yearly returns, %<small>green and red bars: Bumpy · blue band: Steady +3%</small></div>', { w: 360 }) +
      st.I('rng', 70, 350, '<span class="ivb-tag amber">' + T('Bumpy ranged from <b>{w}%</b> to <b>+{b}%</b>', { w: WORST, b: BEST }) + '</span>', { w: 340, cls: 'ivb-tagbox' }) +
      st.I('half', 470, 60, '<div class="hd">The average trap</div>' +
        '<div class="ivb-ln"><span>Start</span><b>¥1,000,000</b></div>' +
        '<div class="ivb-ln ivb-good"><span>Year 1: +50%</span><b>¥1,500,000</b></div>' +
        '<div class="ivb-ln ivb-bad"><span>Year 2: −50%</span><b>' + yen(HALF) + '</b></div>' +
        '<div class="ivb-li">The average return is 0%, yet ¥250,000 is gone. <b>Big swings cost growth.</b></div>', { w: 300, cls: 'card red ivb-card' }) +
      st.I('ylab', 478, 60, 'expected return ↑', { w: 120, cls: 'ivb-lbl' }) +
      st.I('xlab', 620, 336, 'swing (risk) →', { w: 140, cls: 'ivb-lbl ivb-r' }) +
      st.I('a0', 490, 280, '<span class="ivb-tag gray">Deposits</span>', { w: 100, cls: 'ivb-tagbox' }) +
      st.I('a1', 560, 210, '<span class="ivb-tag blue">Bonds</span>', { w: 100, cls: 'ivb-tagbox' }) +
      st.I('a2', 650, 110, '<span class="ivb-tag amber">Stocks</span>', { w: 100, cls: 'ivb-tagbox' }) +
      st.I('anote', 470, 350, '<span class="ivb-lbl">Positions show the idea only, not measured values.</span>', { w: 300 }) +
      st.I('hz', 520, 60, '<div class="hd">Match risk to the person</div>' +
        '<div class="ivb-li"><b>Time:</b> money needed next year should not sit in Bumpy: a −20% year could land right then.</div>' +
        '<div class="ivb-li"><b>Ability:</b> stable income and an emergency fund help you hold on.</div>' +
        '<div class="ivb-li"><b>Comfort:</b> if a −20% year would make you sell, choose less swing.</div>', { w: 260, cls: 'card blue ivb-card' }) +
      st.moral('Return is the reward for living with risk, and it is never guaranteed');
    var LINE = 'y0 y10 ls lb';
    var RBARS = BUMPY.map(function (r, i) { return 'rb' + i + ' rv' + i; }).join(' ') + ' st rh';
    S.push({
      level: 'core', id: 'risk-return', title: 'Risk and Return', pillar: 'Risk', file: 'risk-return.md',
      tag: 'Investments that can earn more usually <b>swing</b> more. Risk is the size of those swings, and it must fit the person.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 'f', 'f1'), say: 'Two fictional funds start with <b>¥1,000,000</b>. Steady Fund gains <b>3% every year</b>: a smooth line to ¥1,343,916.', run: function (a) {
          st.paint(a, 'y0 y10 ls fund', 'ax ws');
        }, wait: 3800 },
        { line: N.at('f2'), say: 'Bumpy Fund averages <b>+6.7% a year</b> and ends higher, at ¥1,742,883. But look at the road it took.', run: function (a) {
          st.paint(a, LINE + ' fund', 'ax ws wb');
        }, wait: 3800 },
        { line: N.at('f3'), say: 'In year 5 Bumpy fell <b>20%</b>. Someone who needed the money that year, or panicked and sold, would have done far worse than Steady.', run: function (a) {
          st.paint(a, LINE + ' fund dot worst', 'ax ws wb'); a.flash(st.id('dot'));
        }, wait: 4000 },
        { line: N.at('r', 'r1'), say: '<b>Risk</b> here means how widely results swing around the average. Bumpy’s years ranged from <b>−20% to +25%</b>; Steady’s never moved from +3%.', run: function (a) {
          st.paint(a, RBARS + ' rng', 'zero');
        }, wait: 4200 },
        { line: N.at('r2'), say: 'Swings also cost growth. <b>+50% then −50%</b> averages 0%, but ¥1,000,000 becomes <b>¥750,000</b>: losses hit a bigger base.', run: function (a) {
          st.paint(a, RBARS + ' half', 'zero'); a.flash(st.id('half'));
        }, wait: 4200 },
        { line: N.at('l', 'l1'), say: 'Across asset types the pattern holds: <b>deposits</b> barely swing, <b>bonds</b> swing more, <b>stocks</b> swing most and have usually earned the most over long periods.', run: function (a) {
          st.paint(a, RBARS + ' ylab xlab a0 a1 a2 anote', 'zero sax');
        }, wait: 4400 },
        { line: N.at('l2'), say: 'Careful: higher risk means a higher <b>expected</b> return, not a guaranteed one. A risky bet can lose for many years in a row.', run: function (a) {
          st.paint(a, LINE + ' fund dot worst', 'ax ws wb'); a.flash(st.id('worst'));
        }, wait: 3800 },
        { line: N.at('h', 'h1', 'h2'), say: 'So the right risk depends on the person: <b>when</b> the money is needed, whether they can <b>afford</b> a bad year, and whether they would <b>stay calm</b>.', run: function (a) {
          st.paint(a, LINE + ' hz', 'ax ws wb');
        }, wait: 4200 },
        { line: N.at('k', 'k1'), say: 'Return is the <b>reward for living with risk</b>. Choose the amount of swing you can actually live with.', run: function (a) {
          st.paint(a, LINE + ' fund moral', 'ax ws wb');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-invest': {
      facts: [['Inflation', 'The general rise in prices; the same yen buy less over time'],
        ['Real return', 'Return after inflation, roughly return − inflation rate'],
        ['Purchasing power', 'What your money can actually buy'],
        ['Emergency fund', 'Cash for surprises, often a few months of living costs, kept out of investments']],
      pitfalls: ['Judging savings by the number of yen instead of what they can buy.',
        'Investing money that is needed soon (a deposit for a flat, next year’s tuition).',
        'Treating an example average return as a promise.'],
      uses: ['Deciding how much of a bonus to keep in deposits and how much to invest for the long term.',
        'Explaining to family why “safe” cash still carries a quiet cost over decades.'],
      interview: [{ q: 'Is keeping all your money in a bank account risk-free?', a: 'It is free of market swings, and in Japan deposits are protected up to a limit per bank, but it carries inflation risk: if prices rise faster than the interest, buying power falls every year.' }]
    },
    'compound': {
      facts: [['Compounding', 'Earning returns on earlier returns, not just on the money paid in'],
        ['Rule of 72', '72 ÷ yearly rate ≈ years to double (a rough guide for small rates)'],
        ['Monthly investing', 'Paying a fixed amount in every month; each payment starts compounding when it arrives'],
        ['Time horizon', 'How long the money can stay invested']],
      pitfalls: ['Waiting for the “perfect moment” and losing years of compounding.',
        'Forgetting that fees and tax compound too, in the other direction.',
        'Taking growth out each year, which stops the snowball.'],
      uses: ['Showing a new graduate why starting with a small monthly amount now beats a larger amount later.',
        'Checking a sales claim quickly: “doubles in 5 years” means about 14% a year, which is very high.'],
      interview: [{ q: 'Why does most of the growth arrive near the end of a long plan?', a: 'Each year’s growth is a percentage of a bigger balance, and the balance includes earlier growth. The amount added per year keeps rising, so the last decade adds the most.' }]
    },
    'risk-return': {
      facts: [['Risk (volatility)', 'How widely returns swing around their average'],
        ['Expected return', 'A long-run average you might expect, not a promise'],
        ['Volatility drag', 'Big ups and downs lower compound growth: +50% then −50% loses 25%'],
        ['Risk tolerance', 'Your ability and willingness to live through falls']],
      pitfalls: ['Looking only at the average return and ignoring the worst year.',
        'Assuming higher risk always pays off: it pays only on average and over long periods, if at all.',
        'Choosing an investment that you would sell in panic at the first big fall.'],
      uses: ['Matching a savings goal with its date: house deposit in 2 years vs pension in 30 years.',
        'Reading a fund factsheet: look at the range of yearly returns, not just the headline number.'],
      interview: [{ q: 'Two funds both averaged 6% a year. Are they equally good?', a: 'Not necessarily. The one with smaller swings usually grows more in compound terms and is easier to hold. Compare the range of returns, the worst falls and the costs too.' }]
    }
  });
})();
