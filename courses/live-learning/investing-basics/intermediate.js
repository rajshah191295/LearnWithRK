/* Financial Investing Basics track: Intermediate lessons (level 'mid'):
 * diversification, index funds and costs, investing a fixed amount every month.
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

  /* ======================= 4. Diversification ======================= */
  (function () {
    var st = stage('ivb-m1-');
    var START = 1000000, CRASH = -80, NCO = 20, EACH = START / NCO;
    var RET = [-80, 12, 5, -3, 20, 8, -10, 15, 6, 2, 30, -5, 9, 11, -2, 4, 18, 7, -6, 10];
    var MKT = [-31, -18, -27, -22, -35, -20, -29, -24, -16, -33, -26, -21, -28, -19, -30, -23, -25, -17, -32, -24];
    var ONE = Math.round(START * (1 + CRASH / 100)), HIT = EACH * CRASH / 100, AFTER = START + HIT;
    var TOT = RET.reduce(function (s, r) { return s + EACH * (1 + r / 100); }, 0), PCT = (TOT / START - 1) * 100;
    var MTOT = MKT.reduce(function (s, r) { return s + EACH * (1 + r / 100); }, 0), MPCT = (MTOT / START - 1) * 100;
    /* umbrella shop and ice-cream shop: [rainy, sunny] returns in % */
    var UMB = [20, -10], ICE = [-10, 20], MIX = [(UMB[0] + ICE[0]) / 2, (UMB[1] + ICE[1]) / 2];
    if (ONE !== 200000 || EACH !== 50000 || HIT !== -40000 || AFTER !== 960000 || Math.round(TOT) !== 1025500 || !near(PCT, 2.55, 0.001) ||
      Math.round(MTOT) !== 750000 || !near(MPCT, -25, 0.001) || MIX[0] !== 5 || MIX[1] !== 5 || RET.length !== NCO || MKT.length !== NCO)
      throw new Error('diversify: data drifted');
    var N = notes('diversify', [
      ['t', '# Diversification'],
      ['t1', 'Hana (fictional) invests ¥1,000,000'],
      ['', ''],
      ['o', '# All in one company'],
      ['o1', '- Kumo Robotics falls 80% → ¥200,000 left'],
      ['', ''],
      ['s', '# Spread over 20 companies'],
      ['s1', '- ¥50,000 each'],
      ['s2', '- One falls 80% → −¥40,000, only −4%'],
      ['s3', '- All 20 together: +2.6% for the year'],
      ['', ''],
      ['p', '# Pick things that move differently'],
      ['p1', '- Umbrella shop: rainy +20%, sunny −10%'],
      ['p2', '- Ice-cream shop: rainy −10%, sunny +20%'],
      ['p3', '- Half and half: +5% in either weather'],
      ['', ''],
      ['l', '# The limit'],
      ['l1', '- A market-wide fall hits almost everything'],
      ['l2', '- Also spread across countries, asset types and time'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Do not let one company decide your future']
    ]);
    var GX = 40, GY = 70, TW = 66, TH = 56, GAP = 8;
    var tx = function (i) { return GX + (i % 5) * (TW + GAP); }, ty = function (i) { return GY + Math.floor(i / 5) * (TH + GAP); };
    var tiles = function (a, mode) {
      for (var i = 0; i < NCO; i++) {
        var r = mode === 'all' ? RET[i] : mode === 'mkt' ? MKT[i] : (mode === 'one' && i === 0 ? CRASH : null);
        var t = r === null ? 'blue' : r < 0 ? 'red' : 'green';
        st.tone(a, 'g' + i, t);
        st.text(a, 'g' + i, (i === 0 ? 'Kumo' : '#' + (i + 1)) + '<small>' + (r === null ? '¥50,000' : (r > 0 ? '+' : '') + r + '%') + '</small>');
      }
    };
    var G = []; for (var i = 0; i < NCO; i++) G.push('g' + i);
    var GRID = G.join(' ');
    var weather = function (a, k) {
      var w = k === 0 ? '🌧 Rainy year' : '☀ Sunny year';
      st.text(a, 'wx', '<div class="ivb-cap">' + w + '</div>');
      var row = function (key, name, r) {
        st.text(a, key, '<div class="hd">' + name + '</div><div class="ivb-big ' + (r > 0 ? 'green' : 'red') + '">' + (r > 0 ? '+' : '') + r + '%</div>');
        st.tone(a, key, r > 0 ? 'green' : 'red');
      };
      row('um', 'Umbrella shop', UMB[k]); row('ic', 'Ice-cream shop', ICE[k]);
      st.text(a, 'mx', '<div class="hd">Half in each</div><div class="ivb-big blue">+' + MIX[k] + '%</div>');
    };
    S.push({
      level: 'mid', id: 'diversify', title: 'Diversification', pillar: 'Diversify', file: 'diversify.md',
      tag: 'Spreading money over many investments means one disaster costs a little, not everything.',
      code: N.code,
      html: G.map(function (k, i) { return st.I(k, tx(i), ty(i), '', { w: TW, h: TH, cls: 'ivb-tile blue' }); }).join('') +
        st.I('one', 60, 90, '', { w: 300, h: 220, cls: 'ivb-tile blue' }) +
        st.I('gh', 40, 30, '<div class="ivb-cap">Hana’s ¥1,000,000</div>', { w: 360 }) +
        st.I('card', 440, 60, '', { w: 330, cls: 'card gray ivb-card' }) +
        st.I('wx', 40, 40, '', { w: 720, cls: 'ivb-c' }) +
        st.I('um', 60, 110, '', { w: 200, cls: 'card ivb-card ivb-c' }) +
        st.I('ic', 300, 110, '', { w: 200, cls: 'card ivb-card ivb-c' }) +
        st.I('mx', 540, 110, '', { w: 200, cls: 'card blue ivb-card ivb-c' }) +
        st.I('wn', 60, 250, '<div class="ivb-note">Each shop alone has good and bad years. Together, one’s bad year is the other’s good year, so the mix moves much less.</div>', { w: 680, cls: 'ivb-c' }) +
        st.moral('Do not let one company decide your future'),
      steps: [
        { line: N.at('t', 't1', 'o'), say: 'Hana puts all <b>¥1,000,000</b> into one exciting company, Kumo Robotics (fictional).', run: function (a) {
          st.tone(a, 'one', 'blue'); st.text(a, 'one', '<div class="ivb-big">Kumo Robotics<small>¥1,000,000 · 100% of Hana’s money</small></div>');
          st.text(a, 'card', '<div class="hd">One basket</div><div class="ivb-li">If Kumo does well, Hana does well. If Kumo fails, so does her plan.</div>');
          st.paint(a, 'gh one card');
        }, wait: 3400 },
        { line: N.at('o1'), say: 'A failed product and a scandal: Kumo’s shares fall <b>80%</b>. Hana has <b>¥200,000</b> left, and it may never come back.', run: function (a) {
          st.tone(a, 'one', 'red'); st.text(a, 'one', '<div class="ivb-big red">' + yen(ONE) + '<small>Kumo Robotics fell ' + CRASH + '%</small></div>');
          st.text(a, 'card', '<div class="hd">One basket</div><div class="ivb-ln ivb-bad"><span>Hana’s money</span><b>' + yen(ONE) + '</b></div><div class="ivb-li">One company’s bad news became Hana’s whole result.</div>');
          st.paint(a, 'gh one card'); a.flash(st.id('one'));
        }, wait: 3800 },
        { line: N.at('s', 's1'), say: 'Instead, split the money over <b>20 different companies</b>: <b>¥50,000</b> each.', run: function (a) {
          tiles(a, 'none');
          st.text(a, 'card', '<div class="hd">20 baskets</div><div class="ivb-ln"><span>In each company</span><b>' + yen(EACH) + '</b></div><div class="ivb-li">Each company is only <b>5%</b> of the money.</div>');
          st.paint(a, 'gh card ' + GRID);
        }, wait: 3400 },
        { line: N.at('s2'), say: 'Kumo still falls 80%. But it was only ¥50,000, so Hana loses <b>¥40,000</b>: about <b>4%</b> of her money.', run: function (a) {
          tiles(a, 'one');
          st.text(a, 'card', '<div class="hd">20 baskets</div><div class="ivb-ln ivb-bad"><span>Loss on Kumo</span><b>−' + yen(-HIT) + '</b></div><div class="ivb-ln"><span>Hana’s money</span><b>' + yen(AFTER) + '</b></div><div class="ivb-li">A disaster became a <b>bad day</b>, not a ruined plan.</div>');
          st.paint(a, 'gh card ' + GRID); a.flash(st.id('g0'));
        }, wait: 3800 },
        { line: N.at('s3'), say: 'Meanwhile the other companies have their own years. Add them all up and the portfolio ends <b>+2.6%</b>, even with Kumo’s crash inside it.', run: function (a) {
          tiles(a, 'all');
          st.text(a, 'card', '<div class="hd">All 20 after one year</div><div class="ivb-ln ivb-good"><span>Portfolio</span><b>' + yen(TOT) + '</b></div><div class="ivb-ln"><span>Change</span><b>+' + PCT.toFixed(1) + '%</b></div><div class="ivb-li">Winners and losers partly <b>cancel out</b>.</div>');
          st.paint(a, 'gh card ' + GRID);
        }, wait: 4000 },
        { line: N.at('p', 'p1', 'p2'), say: 'It works best with things that move <b>differently</b>. In a rainy year the umbrella shop gains 20% and the ice-cream shop loses 10%.', run: function (a) {
          weather(a, 0); st.paint(a, 'wx um ic');
        }, wait: 3800 },
        { line: N.at('p3'), say: 'In a sunny year it flips. Holding <b>half of each</b> earns <b>+5%</b> in either weather: the swings cancel, the return stays.', run: function (a) {
          weather(a, 1); st.paint(a, 'wx um ic mx wn'); a.flash(st.id('mx'));
        }, wait: 4200 },
        { line: N.at('l', 'l1', 'l2'), say: 'The limit: in a <b>market-wide</b> fall almost everything drops together, here −25%. So spread across <b>countries and asset types</b> too, and keep a long horizon.', run: function (a) {
          tiles(a, 'mkt');
          st.text(a, 'card', '<div class="hd">A market-wide fall</div><div class="ivb-ln ivb-bad"><span>Portfolio</span><b>' + yen(MTOT) + '</b></div><div class="ivb-ln"><span>Change</span><b>' + MPCT.toFixed(0) + '%</b></div><div class="ivb-li">Diversification removes the risk of <b>one company</b>, not the risk of the whole market.</div>');
          st.paint(a, 'gh card ' + GRID);
        }, wait: 4400 },
        { line: N.at('k', 'k1'), say: 'Diversification is the closest thing to a free lunch: <b>less risk</b> from any single company without giving up the market’s return.', run: function (a) {
          tiles(a, 'all');
          st.text(a, 'card', '<div class="hd">All 20 after one year</div><div class="ivb-ln ivb-good"><span>Portfolio</span><b>' + yen(TOT) + '</b></div><div class="ivb-ln"><span>Change</span><b>+' + PCT.toFixed(1) + '%</b></div><div class="ivb-li">Winners and losers partly <b>cancel out</b>.</div>');
          st.paint(a, 'gh card moral ' + GRID);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 5. Index Funds and Costs ======================= */
  (function () {
    var st = stage('ivb-m2-');
    /* a five-company mini index, weighted by market value (¥ trillion, fictional) */
    var CO = [['Asahi Motors', 30, 'blue'], ['Hikari Bank', 24, 'purple'], ['Nami Foods', 18, 'green'], ['Tsubasa Air', 16, 'amber'], ['Mori Pharma', 12, 'red']];
    var CAP = CO.reduce(function (s, c) { return s + c[1]; }, 0);
    var WT = CO.map(function (c) { return c[1] / CAP * 100; });
    var START = 1000000, GROSS = 5, FEE_I = 0.1, FEE_A = 1.5, YRS = 30, LOAD = 3;
    var grow = function (fee, n) { return START * Math.pow(1 + (GROSS - fee) / 100, n); };
    var VI = Math.round(grow(FEE_I, YRS)), VA = Math.round(grow(FEE_A, YRS)), GAP = VI - VA;
    var FI1 = START * FEE_I / 100, FA1 = START * FEE_A / 100, LOADY = START * LOAD / 100;
    var INV = 1000000, BUY = INV * WT[0] / 100;
    if (CAP !== 100 || WT[0] !== 30 || VI !== 4200149 || VA !== 2806794 || GAP !== 1393355 || FI1 !== 1000 || FA1 !== 15000 || LOADY !== 30000 || BUY !== 300000)
      throw new Error('index-funds: data drifted');
    var N = notes('index-funds', [
      ['t', '# Index Funds and Costs'],
      ['', ''],
      ['i', '# An index is a list with weights'],
      ['i1', '- Mini index (fictional): 5 companies by market value'],
      ['i2', '- Asahi Motors is 30% of the index'],
      ['', ''],
      ['f', '# Two kinds of fund'],
      ['f1', '- Index fund: holds the whole list, same weights'],
      ['f2', '- Active fund: a manager picks, tries to beat the index'],
      ['', ''],
      ['c', '# Costs (example)'],
      ['c1', '- Index fund: 0.1% a year · Active fund: 1.5% a year'],
      ['c2', '- Taken from the fund every day: you never see a bill'],
      ['c3', '- ¥1,000,000, 5% before costs, 30 years:'],
      ['c4', '- 0.1% → ¥4,200,149 · 1.5% → ¥2,806,794'],
      ['c5', '- Some funds also charge a 3% sales fee up front'],
      ['', ''],
      ['e', '# Evidence'],
      ['e1', '- Over long periods, most active funds trail their index after costs'],
      ['', ''],
      ['j', '# Japanese terms'],
      ['j1', '- 投資信託 toushi shintaku · investment trust (fund)'],
      ['j2', '- 信託報酬 shintaku houshuu · yearly fund fee'],
      ['j3', '- 基準価額 kijun kagaku · price of one unit · ノーロード · no sales fee'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- You cannot control returns; you can control costs']
    ]);
    var BX = 40, BW = 380;
    var segs = function (pre, y, h) {
      var x = BX, out = '';
      CO.forEach(function (c, i) {
        var w = Math.round(BW * WT[i] / 100);
        out += st.I(pre + i, x, y, '<b>' + WT[i] + '%</b>', { w: w - 4, h: h, cls: 'ivb-tile ' + c[2] });
        x += w;
      });
      return out;
    };
    var SEG = function (p) { return CO.map(function (c, i) { return p + i; }).join(' '); };
    var X0 = 60, XS = 12, YB = 340, YT = 70, VMAX = 4.5e6, VMIN = 0.8e6;
    var px = function (n) { return X0 + n * XS; }, py = function (v) { return YB - (v - VMIN) / (VMAX - VMIN) * (YB - YT); };
    var pts = function (fee) { var p = []; for (var n = 0; n <= YRS; n++) p.push([px(n), py(grow(fee, n))]); return p; };
    var html = svg(
      st.W('ax', 'M' + X0 + ' ' + YB + ' L' + px(YRS) + ' ' + YB + ' M' + X0 + ' ' + YB + ' L' + X0 + ' ' + (YT - 10), 'ivb-ax') +
      st.W('li', path(pts(FEE_I)), 'green ivb-fat') +
      st.W('la', path(pts(FEE_A)), 'red ivb-fat')) +
      st.I('ih', BX, 40, '<div class="ivb-cap">Mini index: 5 companies, weighted by size</div>', { w: BW }) +
      segs('s', 70, 60) +
      st.I('leg', BX, 140, CO.map(function (c) { return '<span class="ivb-tag ' + c[2] + '">' + c[0] + '</span>'; }).join(' '), { w: BW, cls: 'ivb-tagbox' }) +
      st.I('fh', BX, 230, '<div class="ivb-cap">Index fund: copies the list<small>¥1,000,000 → ¥300,000 in Asahi Motors, and so on</small></div>', { w: BW }) +
      segs('x', 280, 50) +
      st.I('ah', BX, 230, '<div class="ivb-cap">Active fund: a manager’s picks<small>bets on 2 companies to beat the index</small></div>', { w: BW }) +
      st.I('a0', BX, 280, '<b>55%</b>', { w: 205, h: 50, cls: 'ivb-tile purple' }) +
      st.I('a1', BX + 209, 280, '<b>45%</b>', { w: 167, h: 50, cls: 'ivb-tile amber' }) +
      st.I('card', 450, 60, '', { w: 320, cls: 'card gray ivb-card' }) +
      st.I('y0', X0 - 40, YB + 6, 'start', { w: 80, cls: 'ivb-lbl ivb-c' }) +
      st.I('y30', px(YRS) - 40, YB + 6, '30 years', { w: 80, cls: 'ivb-lbl ivb-c' }) +
      st.I('vi', px(YRS) - 150, py(VI) - 30, '<span class="ivb-tag green">0.1% · ' + yen(VI) + '</span>', { w: 160, cls: 'ivb-tagbox' }) +
      st.I('va', px(YRS) - 150, py(VA) + 8, '<span class="ivb-tag red">1.5% · ' + yen(VA) + '</span>', { w: 160, cls: 'ivb-tagbox' }) +
      st.I('gap', 450, 236, '<span class="ivb-tag amber">' + T('the fee gap costs <b>{v}</b>', { v: yen(GAP) }) + '</span>', { w: 320, cls: 'ivb-tagbox' }) +
      st.I('jp', 450, 60, '<div class="hd">Reading a Japanese fund page</div>' +
        '<div class="ivb-ln"><span>投資信託</span><b>fund</b></div>' +
        '<div class="ivb-ln"><span>信託報酬</span><b>yearly fee</b></div>' +
        '<div class="ivb-ln"><span>基準価額</span><b>unit price</b></div>' +
        '<div class="ivb-ln"><span>ノーロード</span><b>no sales fee</b></div>' +
        '<div class="ivb-ln"><span>純資産総額</span><b>fund size</b></div>', { w: 320, cls: 'card blue ivb-card' }) +
      st.moral('You cannot control returns, but you can control costs');
    var LINES = 'y0 y30 vi va';
    S.push({
      level: 'mid', id: 'index-funds', title: 'Index Funds and Costs', pillar: 'Funds', file: 'index-funds.md',
      tag: 'An <b>index fund</b> simply holds a whole market list. Its low cost is a head start that compounds every year.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 'i', 'i1'), say: 'An <b>index</b> is a list of companies with weights. This fictional mini index holds 5 companies, weighted by their <b>market value</b>.', run: function (a) {
          st.text(a, 'card', '<div class="hd">What an index is</div><div class="ivb-li">A ruler for “how did the market do?”. Real indexes hold from dozens to thousands of companies.</div>');
          st.paint(a, 'ih leg card ' + SEG('s'));
        }, wait: 3800 },
        { line: N.at('i2'), say: 'Asahi Motors is the biggest company, so it is <b>30%</b> of the index. When it moves, the index moves most.', run: function (a) {
          st.text(a, 'card', '<div class="hd">Weights</div>' + CO.map(function (c, i) { return '<div class="ivb-ln' + (i === 0 ? ' ivb-on' : '') + '"><span>' + c[0] + '</span><b>' + WT[i] + '%</b></div>'; }).join(''));
          st.paint(a, 'ih leg card ' + SEG('s')); a.flash(st.id('s0'));
        }, wait: 3600 },
        { line: N.at('f', 'f1'), say: 'An <b>index fund</b> copies the list: of ¥1,000,000, it puts ¥300,000 in Asahi Motors, and so on. Its result is the market’s result, minus a small fee.', run: function (a) {
          st.text(a, 'card', '<div class="hd">Index fund</div><div class="ivb-li">No forecasts and little trading, so it is <b>cheap</b> to run.</div><div class="ivb-li">You get the market return, never much more or less.</div>');
          st.paint(a, 'ih leg card fh ' + SEG('s') + ' ' + SEG('x'));
        }, wait: 4000 },
        { line: N.at('f2'), say: 'An <b>active fund</b> pays a manager to pick winners and beat the index. Research and trading cost money, so its fee is higher.', run: function (a) {
          st.text(a, 'card', '<div class="hd">Active fund</div><div class="ivb-li">May beat the index, or trail it. You find out only afterwards.</div><div class="ivb-li">Fees are charged <b>either way</b>.</div>');
          st.paint(a, 'ih leg card ah a0 a1 ' + SEG('s'));
        }, wait: 3800 },
        { line: N.at('c', 'c1', 'c2'), say: 'Fees look tiny: 0.1% vs 1.5% a year, taken from the fund <b>every day</b>. On ¥1,000,000 that is ¥1,000 vs ¥15,000 in the first year, and it grows with the balance.', run: function (a) {
          st.text(a, 'card', '<div class="hd">Yearly fee on ¥1,000,000</div><div class="ivb-ln ivb-good"><span>Index fund 0.1%</span><b>' + yen(FI1) + '</b></div><div class="ivb-ln ivb-bad"><span>Active fund 1.5%</span><b>' + yen(FA1) + '</b></div><div class="ivb-li">You never get a bill: the fee is already inside the unit price.</div>');
          st.paint(a, 'ih leg card ' + SEG('s'));
        }, wait: 4200 },
        { line: N.at('c3', 'c4'), say: 'Over 30 years at 5% before costs: ¥4,200,149 with the 0.1% fund, ¥2,806,794 with the 1.5% fund. The fee gap costs <b>¥1,393,355</b>.', run: function (a) {
          st.text(a, 'card', '<div class="hd">After 30 years</div><div class="ivb-ln ivb-good"><span>Fee 0.1%</span><b>' + yen(VI) + '</b></div><div class="ivb-ln ivb-bad"><span>Fee 1.5%</span><b>' + yen(VA) + '</b></div><div class="ivb-li">The active fund must beat the index by 1.4% <b>every year</b> just to tie.</div>');
          st.paint(a, LINES + ' gap card', 'ax li la'); a.flash(st.id('gap'));
        }, wait: 4400 },
        { line: N.at('c5', 'e', 'e1'), say: 'Some funds add a <b>sales fee</b> of around 3% when you buy: ¥30,000 gone on day one. And studies keep finding that over long periods <b>most active funds trail their index</b> after costs.', run: function (a) {
          st.text(a, 'card', '<div class="hd">Two more checks</div><div class="ivb-ln ivb-bad"><span>3% sales fee on ¥1,000,000</span><b>' + yen(LOADY) + '</b></div><div class="ivb-li">Past winners rarely stay winners, and you cannot know them in advance.</div>');
          st.paint(a, LINES + ' card', 'ax li la');
        }, wait: 4400 },
        { line: N.at('j', 'j1', 'j2', 'j3'), say: 'On a Japanese fund page, look for <b>信託報酬</b> (the yearly fee), <b>基準価額</b> (unit price) and <b>ノーロード</b> (no sales fee).', run: function (a) {
          st.paint(a, LINES + ' jp', 'ax li la');
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: 'Nobody controls returns. <b>Costs</b> are the one part you choose, and every yen of fee saved stays invested and compounds.', run: function (a) {
          st.text(a, 'card', '<div class="hd">After 30 years</div><div class="ivb-ln ivb-good"><span>Fee 0.1%</span><b>' + yen(VI) + '</b></div><div class="ivb-ln ivb-bad"><span>Fee 1.5%</span><b>' + yen(VA) + '</b></div><div class="ivb-li">The active fund must beat the index by 1.4% <b>every year</b> just to tie.</div>');
          st.paint(a, LINES + ' gap card moral', 'ax li la');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 6. Investing a Fixed Amount Every Month ======================= */
  (function () {
    var st = stage('ivb-m3-');
    var AMT = 10000, PRICE = [1000, 800, 500, 800, 1000, 1250], RISE = [1000, 1050, 1100, 1150, 1200, 1250];
    var UNITS = PRICE.map(function (p) { return AMT / p; });
    var TU = UNITS.reduce(function (s, u) { return s + u; }, 0), PAID = AMT * PRICE.length;
    var AVGC = PAID / TU, AVGP = PRICE.reduce(function (s, p) { return s + p; }, 0) / PRICE.length;
    var LAST = PRICE[PRICE.length - 1], VAL = TU * LAST, GAIN = Math.round((VAL / PAID - 1) * 100);
    var LUMP = PAID / PRICE[0] * LAST;
    var RU = RISE.reduce(function (s, p) { return s + AMT / p; }, 0), RVAL = RU * LAST, RLUMP = PAID / RISE[0] * LAST;
    if (TU !== 73 || PAID !== 60000 || Math.round(AVGC) !== 822 || Math.round(AVGP) !== 892 || VAL !== 91250 || GAIN !== 52 ||
      LUMP !== 75000 || Math.round(RVAL) !== 67055 || RLUMP !== 75000) throw new Error('monthly-investing: data drifted');
    var N = notes('monthly-investing', [
      ['t', '# Investing a Fixed Amount Every Month'],
      ['t1', '¥10,000 into one fund on payday, 6 months'],
      ['', ''],
      ['b', '# Same yen, different units'],
      ['b1', '- Price ¥1,000 → 10 units'],
      ['b2', '- Price ¥500 → 20 units: cheap months buy more'],
      ['b3', '- 6 months: ¥60,000 → 73 units'],
      ['', ''],
      ['a', '# Average cost vs average price'],
      ['a1', '- Average price ¥892 · your average cost ¥822'],
      ['a2', '- At ¥1,250: worth ¥91,250 (+52%)'],
      ['', ''],
      ['h', '# Honest comparison'],
      ['h1', '- All ¥60,000 in month 1 → ¥75,000 here'],
      ['h2', '- In a steady rise: lump sum ¥75,000 vs monthly ¥67,055'],
      ['h3', '- The real strength: a habit with no timing decisions'],
      ['', ''],
      ['j', '# In Japan: つみたて (tsumitate)'],
      ['j1', '- Automatic monthly purchase from your salary account'],
      ['j2', '- Keep going when prices fall: that is when units are cheap'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Automate it, then leave it alone']
    ]);
    var X0 = 70, XS = 64, PT = 50, PB = 170, PMIN = 400, PMAX = 1300, UB = 360, UK = 7;
    var px = function (i) { return X0 + 20 + i * XS; }, py = function (p) { return PB - (p - PMIN) / (PMAX - PMIN) * (PB - PT); };
    var ppts = PRICE.map(function (p, i) { return [px(i), py(p)]; });
    var MO = PRICE.map(function (p, i) { return T('Month {m}', { m: i + 1 }); });
    var html = svg(
      st.W('pax', 'M' + X0 + ' ' + PB + ' L' + (px(5) + 30) + ' ' + PB, 'ivb-ax') +
      st.W('pl', path(ppts), 'blue ivb-fat') +
      st.W('avg', 'M' + X0 + ' ' + py(AVGC).toFixed(1) + ' L' + (px(5) + 30) + ' ' + py(AVGC).toFixed(1), 'green dashed') +
      st.W('avp', 'M' + X0 + ' ' + py(AVGP).toFixed(1) + ' L' + (px(5) + 30) + ' ' + py(AVGP).toFixed(1), 'amber dashed') +
      st.W('uax', 'M' + X0 + ' ' + UB + ' L' + (px(5) + 30) + ' ' + UB, 'ivb-ax')) +
      st.I('ph', X0, 26, '<div class="ivb-cap">Price of one unit</div>', { w: 360 }) +
      PRICE.map(function (p, i) {
        return st.I('pd' + i, px(i) - 7, py(p) - 7, '', { w: 14, h: 14, cls: 'ivb-dot blue' }) +
          st.I('pv' + i, px(i) - 30, py(p) - 26, yen(p), { w: 60, cls: 'ivb-lbl ivb-c' }) +
          bar(st, 'u' + i, px(i) - 20, UB - 160, 40, 160, 'green', MO[i]);
      }).join('') +
      st.I('uh', X0, 184, '<div class="ivb-cap">Units bought with ¥10,000</div>', { w: 360 }) +
      st.I('lc', px(5) + 34, py(AVGC) - 2, '<span class="ivb-tag green">' + yen(AVGC) + '</span>', { w: 70, cls: 'ivb-tagbox' }) +
      st.I('lp', px(5) + 34, py(AVGP) - 28, '<span class="ivb-tag amber">' + yen(AVGP) + '</span>', { w: 70, cls: 'ivb-tagbox' }) +
      st.I('card', 520, 50, '', { w: 260, cls: 'card gray ivb-card' }) +
      st.moral('Automate it, then leave it alone');
    var units = function (a, n) {
      PRICE.forEach(function (p, i) { setBar(a, st, 'u' + i, i < n ? String(Math.round(UNITS[i] * 10) / 10) : '', i < n ? UNITS[i] * UK : 0); });
    };
    var upTo = function (n) {
      var k = []; for (var i = 0; i < n; i++) k.push('pd' + i, 'pv' + i); return k.join(' ');
    };
    var U = PRICE.map(function (p, i) { return 'u' + i; }).join(' ');
    var ALLP = 'ph uh card ' + upTo(6) + ' ' + U;
    S.push({
      level: 'mid', id: 'monthly-investing', title: 'Investing a Fixed Amount Every Month', pillar: 'Habits', file: 'monthly-investing.md',
      tag: 'A fixed amount every month buys <b>more units when prices are low</b>, and turns investing into a habit with no timing decisions.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 'b', 'b1'), say: 'Yuto (fictional) invests <b>¥10,000</b> in a fund every payday. In month 1 a unit costs ¥1,000, so he gets <b>10 units</b>.', run: function (a) {
          units(a, 1);
          st.text(a, 'card', '<div class="hd">Month 1</div><div class="ivb-ln"><span>¥10,000 ÷ ¥1,000</span><b>10 units</b></div>');
          st.paint(a, 'ph uh card ' + upTo(1) + ' ' + U, 'pax uax');
        }, wait: 3600 },
        { line: N.at('b2'), say: 'Prices fall. In month 3 a unit costs only ¥500, and the same ¥10,000 buys <b>20 units</b>. Cheap months automatically buy more.', run: function (a) {
          units(a, 3);
          st.text(a, 'card', '<div class="hd">Month 3</div><div class="ivb-ln ivb-on"><span>¥10,000 ÷ ¥500</span><b>20 units</b></div><div class="ivb-li">A falling price feels bad, but it is a <b>sale</b> for a monthly buyer.</div>');
          st.paint(a, 'ph uh card ' + upTo(3) + ' ' + U, 'pax uax pl'); a.flash(st.id('u2'));
        }, wait: 4000 },
        { line: N.at('b3'), say: 'After 6 months Yuto has paid <b>¥60,000</b> and owns <b>73 units</b>.', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">After 6 months</div><div class="ivb-ln"><span>Paid in</span><b>' + yen(PAID) + '</b></div><div class="ivb-ln"><span>Units owned</span><b>' + TU + '</b></div>');
          st.paint(a, ALLP, 'pax uax pl');
        }, wait: 3400 },
        { line: N.at('a', 'a1'), say: 'The average <b>price</b> over the months was ¥892, but Yuto’s average <b>cost</b> per unit is only <b>¥822</b>, because he bought more units when they were cheap.', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">Cost per unit</div><div class="ivb-ln"><span>Average price (amber)</span><b>' + yen(AVGP) + '</b></div><div class="ivb-ln ivb-good"><span>Your cost: ¥60,000 ÷ 73 (green)</span><b>' + yen(AVGC) + '</b></div>');
          st.paint(a, ALLP + ' lc lp', 'pax uax pl avg avp');
        }, wait: 4400 },
        { line: N.at('a2'), say: 'In month 6 the price is ¥1,250. His 73 units are worth <b>¥91,250</b>: <b>+52%</b> on ¥60,000, although the price only rose 25% from the start.', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">Value in month 6</div><div class="ivb-ln"><span>73 × ¥1,250</span><b>' + yen(VAL) + '</b></div><div class="ivb-ln ivb-good"><span>Gain</span><b>+' + GAIN + '%</b></div>');
          st.paint(a, ALLP + ' lc lp', 'pax uax pl avg avp');
        }, wait: 4000 },
        { line: N.at('h', 'h1', 'h2'), say: 'Be honest, though. Putting all ¥60,000 in on day one gives ¥75,000 here. In a <b>steadily rising</b> market a lump sum wins: ¥75,000 vs ¥67,055.', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">Lump sum vs monthly</div>' +
            '<div class="ivb-ln"><span>Dip path: lump sum</span><b>' + yen(LUMP) + '</b></div><div class="ivb-ln ivb-good"><span>Dip path: monthly</span><b>' + yen(VAL) + '</b></div>' +
            '<div class="ivb-ln ivb-good"><span>Steady rise: lump sum</span><b>' + yen(RLUMP) + '</b></div><div class="ivb-ln"><span>Steady rise: monthly</span><b>' + yen(RVAL) + '</b></div>');
          st.paint(a, ALLP, 'pax uax pl');
        }, wait: 4600 },
        { line: N.at('h3'), say: 'The real strength of monthly investing is <b>behaviour</b>: it fits a salary, needs no guess about timing, and turns falls into cheap purchases instead of panic.', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">Why people use it</div><div class="ivb-li">Invest as you earn: most people get money monthly anyway.</div><div class="ivb-li">No “is now a good time?” question to get wrong.</div><div class="ivb-li">Less regret when prices fall soon after buying.</div>');
          st.paint(a, ALLP, 'pax uax pl');
        }, wait: 4200 },
        { line: N.at('j', 'j1', 'j2'), say: 'In Japan this is called <b>つみたて</b> (tsumitate): an automatic monthly purchase. The key is to <b>keep going</b> when prices fall, because that is when units are cheap.', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">つみたて · tsumitate</div><div class="ivb-li">Set the amount and the day once, at your broker or bank.</div><div class="ivb-li">Stopping in a fall skips the cheapest months, like month 3 here.</div>');
          st.paint(a, ALLP, 'pax uax pl'); a.flash(st.id('u2'));
        }, wait: 4200 },
        { line: N.at('k', 'k1'), say: 'Pick a sensible amount, <b>automate it</b>, and leave it alone through good and bad months.', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">Cost per unit</div><div class="ivb-ln"><span>Average price (amber)</span><b>' + yen(AVGP) + '</b></div><div class="ivb-ln ivb-good"><span>Your cost: ¥60,000 ÷ 73 (green)</span><b>' + yen(AVGC) + '</b></div>');
          st.paint(a, ALLP + ' moral', 'pax uax pl');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'diversify': {
      facts: [['Diversification', 'Spreading money over many investments so no single one decides the result'],
        ['Correlation', 'How much two investments move together; low correlation diversifies best'],
        ['Company risk', 'Risk from one firm’s news; diversification can almost remove it'],
        ['Market risk', 'Risk that the whole market falls; diversification cannot remove it']],
      pitfalls: ['Owning many funds that all hold the same big companies, and calling it diversified.',
        'Holding a large part of your savings in your own employer’s shares: your job and savings then depend on one company.',
        'Expecting diversification to stop a market-wide fall.'],
      uses: ['Checking a workplace pension plan: is it all in one product or spread out?',
        'Explaining why a global index fund is a common simple core for long-term savers.'],
      interview: [{ q: 'Why is diversification called a “free lunch”?', a: 'Because spreading money over many investments lowers the risk from any single company without lowering the expected return of the market as a whole.' }]
    },
    'index-funds': {
      facts: [['Index', 'A list of companies with weights that measures a market'],
        ['Market-cap weighting', 'Bigger companies (by total share value) get bigger weights'],
        ['Trust fee (信託報酬)', 'The yearly cost of a Japanese investment trust, taken from fund assets'],
        ['Tracking difference', 'How far an index fund’s return falls short of its index, mainly because of costs']],
      pitfalls: ['Comparing funds by last year’s return instead of cost and what they hold.',
        'Ignoring a sales fee because it is “only once”.',
        'Assuming “index fund” means safe: it is only as diversified as its index.'],
      uses: ['Choosing between two funds that track the same index: compare fees and fund size.',
        'Spotting that an expensive fund needs to beat the market every year just to match a cheap one.'],
      interview: [{ q: 'Why do low-cost index funds often beat active funds over long periods?', a: 'Before costs, all investors together earn the market return. Active funds charge more, so on average they must trail after costs, and few keep winning long enough to be picked in advance.' }]
    },
    'monthly-investing': {
      facts: [['Dollar-cost averaging', 'Investing a fixed amount at regular intervals (in yen: the same idea)'],
        ['Unit', 'One share of a fund; its price is the 基準価額'],
        ['Average cost', 'Total paid ÷ units owned'],
        ['Lump sum', 'Investing all available money at once']],
      pitfalls: ['Stopping the monthly plan in a fall, which skips the cheapest purchases.',
        'Believing monthly investing guarantees a profit: it does not if prices fall and stay down.',
        'Keeping a large lump sum in cash for years “to average in” and losing time in the market.'],
      uses: ['Setting up an automatic monthly purchase on payday.',
        'Explaining to a nervous first-time investor why a fall soon after starting is not a disaster.'],
      interview: [{ q: 'Is investing monthly better than investing a lump sum?', a: 'When prices mostly rise, a lump sum invested early often ends higher. Monthly investing wins on behaviour: it matches income, avoids timing decisions and lowers regret. Many people simply invest monthly because that is how they earn.' }]
    }
  });
})();
