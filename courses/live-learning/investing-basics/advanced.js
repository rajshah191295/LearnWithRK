/* Financial Investing Basics track: Advanced lessons (level 'adv'):
 * asset allocation and rebalancing, market falls and behaviour, tax and account types in Japan.
 * Stage is 800 x 450 px; notes panel lines are found by fixed keys. Every step paints its full end state.
 * Every class and id starts with ivb- (CSS: core.css shared pieces + advanced.css).
 * People, companies, funds and figures are fictional examples. Tax rules as of 2026. General education, not financial or tax advice. */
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

  /* a split bar: left part (--w) in one tone over a track in another tone */
  var mix = function (st, k, x, y, w, h, tl, tr) {
    return st.I(k, x, y, '<i class="ivb-ms ' + tl + '"></i><b class="ivb-mlab ivb-ml"></b><b class="ivb-mlab ivb-mr"></b>', { w: w, h: h, cls: 'ivb-mix ' + tr });
  };
  var setMix = function (a, st, k, w, left, right) {
    st.w(a, k, w);
    var e = a.el(st.id(k));
    if (e) { e.querySelector('.ivb-ml').innerHTML = left; e.querySelector('.ivb-mr').innerHTML = right; }
  };

  /* ======================= 7. Asset Allocation and Rebalancing ======================= */
  (function () {
    var st = stage('ivb-a1-');
    var START = 1000000, SW = 0.6, R1 = [30, 2], R2 = [-20, 3];
    var s0 = START * SW, b0 = START - s0;
    var s1 = s0 * (1 + R1[0] / 100), b1 = b0 * (1 + R1[1] / 100), t1 = s1 + b1, w1 = s1 / t1 * 100;
    var sT = t1 * SW, MOVE = s1 - sT, bT = t1 - sT;
    var nr = s1 * (1 + R2[0] / 100) + b1 * (1 + R2[1] / 100), rb = sT * (1 + R2[0] / 100) + bT * (1 + R2[1] / 100);
    /* three example mixes in one bad year: stocks −40%, bonds +2% */
    var MIXES = [['Cautious', 30], ['Balanced', 60], ['Growth', 90]], BAD = [-40, 2];
    var BADR = MIXES.map(function (m) { return (m[1] * BAD[0] + (100 - m[1]) * BAD[1]) / 100; });
    if (Math.round(t1) !== 1188000 || !near(w1, 65.66, 0.01) || Math.round(sT) !== 712800 || Math.round(MOVE) !== 67200 ||
      Math.round(nr) !== 1044240 || Math.round(rb) !== 1059696 || BADR.join() !== '-10.6,-23.2,-35.8') throw new Error('allocation: data drifted');
    var N = notes('allocation', [
      ['t', '# Asset Allocation and Rebalancing'],
      ['', ''],
      ['a', '# Allocation = the mix'],
      ['a1', '- Stocks for growth, bonds for calm, cash for needs'],
      ['a2', '- In a bad year (stocks −40%, bonds +2%):'],
      ['a3', '- 30/70 → −10.6% · 60/40 → −23.2% · 90/10 → −35.8%'],
      ['', ''],
      ['d', '# Drift'],
      ['d1', '- ¥1,000,000 at 60/40'],
      ['d2', '- Stocks +30%, bonds +2% → 65.7/34.3'],
      ['', ''],
      ['r', '# Rebalance'],
      ['r1', '- Sell ¥67,200 of stocks, buy bonds → back to 60/40'],
      ['r2', '- Next year stocks −20%: ¥1,059,696 vs ¥1,044,240'],
      ['', ''],
      ['h', '# How'],
      ['h1', '- Once a year, or when 5 points off target'],
      ['h2', '- Use new money first: no selling needed'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Choose the mix, then keep it']
    ]);
    var MX = 60, MW = 420;
    var html = st.I('mh', MX, 40, '<div class="ivb-cap">Fumi’s portfolio (fictional)</div>', { w: MW }) +
      mix(st, 'm', MX, 80, MW, 56, 'blue', 'amber') +
      st.I('leg', MX, 146, '<span class="ivb-tag blue">stocks</span> <span class="ivb-tag amber">bonds</span>', { w: MW, cls: 'ivb-tagbox' }) +
      st.I('tg', MX + MW * SW - 1, 70, '', { w: 3, h: 76, cls: 'ivb-target' }) +
      st.I('tgl', MX + MW * SW - 50, 50, 'target 60%', { w: 100, cls: 'ivb-lbl ivb-c' }) +
      MIXES.map(function (m, i) {
        return st.I('xl' + i, MX, 210 + i * 56, T('{n} {s}/{b}', { n: m[0], s: m[1], b: 100 - m[1] }), { w: 150, h: 40, cls: 'ivb-hl' }) +
          mix(st, 'x' + i, MX + 160, 210 + i * 56, 200, 40, 'blue', 'amber') +
          st.I('xr' + i, MX + 370, 210 + i * 56 + 8, '<span class="ivb-tag red">' + BADR[i] + '%</span>', { w: 80, cls: 'ivb-tagbox' });
      }).join('') +
      st.I('xh', MX, 180, '<div class="ivb-cap">The same bad year for three mixes<small>stocks −40%, bonds +2% (example)</small></div>', { w: MW }) +
      st.I('card', 520, 60, '', { w: 260, cls: 'card gray ivb-card' }) +
      st.I('y2', MX, 210, '', { w: MW, cls: 'card ivb-card' }) +
      st.moral('Choose the mix you can live with, then keep it');
    var mixes = function (a) { MIXES.forEach(function (m, i) { setMix(a, st, 'x' + i, 200 * m[1] / 100, m[1] + '', (100 - m[1]) + ''); }); };
    var XS = MIXES.map(function (m, i) { return 'xl' + i + ' x' + i + ' xr' + i; }).join(' ');
    var main = function (a, w) { setMix(a, st, 'm', MW * w / 100, T('stocks {p}%', { p: w.toFixed(1).replace('.0', '') }), T('bonds {p}%', { p: (100 - w).toFixed(1).replace('.0', '') })); };
    var TOP = 'mh m leg tg tgl card';
    var y2 = function (a) {
      st.text(a, 'y2', '<div class="hd">Year 2: stocks −20%, bonds +3%</div>' +
        '<div class="ivb-ln"><span>Not rebalanced (65.7/34.3)</span><b>' + yen(nr) + '</b></div>' +
        '<div class="ivb-ln ivb-good"><span>Rebalanced (60/40)</span><b>' + yen(rb) + '</b></div>' +
        '<div class="ivb-li">' + T('Rebalancing kept the risk at the chosen level and saved <b>{v}</b> in this fall.', { v: yen(rb - nr) }) + '</div>');
    };
    S.push({
      level: 'adv', id: 'allocation', title: 'Asset Allocation and Rebalancing', pillar: 'Portfolio', file: 'allocation.md',
      tag: 'The <b>mix</b> of stocks and bonds sets most of the ride. Markets push the mix off target; <b>rebalancing</b> pulls it back.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 'a', 'a1'), say: '<b>Asset allocation</b> is the split of your money between types: stocks for growth, bonds for calm, cash for near-term needs. Fumi chooses <b>60% stocks, 40% bonds</b>.', run: function (a) {
          main(a, 60); st.tone(a, 'card', 'gray');
          st.text(a, 'card', '<div class="hd">¥1,000,000 at 60/40</div><div class="ivb-ln"><span>Stocks</span><b>' + yen(s0) + '</b></div><div class="ivb-ln"><span>Bonds</span><b>' + yen(b0) + '</b></div>');
          st.paint(a, TOP);
        }, wait: 4000 },
        { line: N.at('a2', 'a3'), say: 'The mix decides how bad a bad year feels. With stocks −40% and bonds +2%, a 30/70 mix loses about <b>11%</b>, 60/40 about <b>23%</b>, 90/10 about <b>36%</b>.', run: function (a) {
          main(a, 60); mixes(a);
          st.text(a, 'card', '<div class="hd">Pick by</div><div class="ivb-li"><b>Time:</b> when is the money needed?</div><div class="ivb-li"><b>Comfort:</b> which loss could you sit through without selling?</div>');
          st.paint(a, TOP + ' xh ' + XS);
        }, wait: 4600 },
        { line: N.at('d', 'd1', 'd2'), say: 'Markets move the mix. After a year of stocks <b>+30%</b> and bonds +2%, Fumi has ¥1,188,000, but stocks are now <b>65.7%</b>: more risk than she chose.', run: function (a) {
          main(a, w1); st.tone(a, 'card', 'amber');
          st.text(a, 'card', '<div class="hd">After year 1</div><div class="ivb-ln"><span>Stocks</span><b>' + yen(s1) + '</b></div><div class="ivb-ln"><span>Bonds</span><b>' + yen(b1) + '</b></div><div class="ivb-ln ivb-on"><span>Stocks share</span><b>' + w1.toFixed(1) + '%</b></div><div class="ivb-li">This is called <b>drift</b>.</div>');
          st.paint(a, TOP); a.flash(st.id('m'));
        }, wait: 4400 },
        { line: N.at('r', 'r1'), say: 'To <b>rebalance</b>, she sells <b>¥67,200</b> of stocks and buys bonds. The mix is back to 60/40: she sold some of what rose and bought what lagged.', run: function (a) {
          main(a, 60); st.tone(a, 'card', 'green');
          st.text(a, 'card', '<div class="hd">Rebalance to 60/40</div><div class="ivb-ln"><span>Target stocks</span><b>' + yen(sT) + '</b></div><div class="ivb-ln ivb-on"><span>Move stocks → bonds</span><b>' + yen(MOVE) + '</b></div><div class="ivb-ln"><span>Target bonds</span><b>' + yen(bT) + '</b></div>');
          st.paint(a, TOP); a.flash(st.id('m'));
        }, wait: 4400 },
        { line: N.at('r2'), say: 'Then stocks fall 20%. The rebalanced portfolio ends at <b>¥1,059,696</b>, the drifted one at ¥1,044,240. Less stock going into the fall meant a smaller hit.', run: function (a) {
          main(a, 60); y2(a); st.tone(a, 'card', 'green'); st.tone(a, 'y2', 'blue');
          st.paint(a, TOP + ' y2');
        }, wait: 4400 },
        { line: N.at('r'), say: 'Be fair: if stocks had kept rising, rebalancing would have <b>lowered</b> the return. Its job is to keep the <b>risk</b> you chose, not to win every year.', run: function (a) {
          main(a, 60); st.tone(a, 'card', 'gray');
          st.text(a, 'card', '<div class="hd">What rebalancing is for</div><div class="ivb-li">Keeps the portfolio at the risk level you chose.</div><div class="ivb-li">Makes you sell high and buy low by rule, not by feeling.</div><div class="ivb-li">Not a way to beat the market.</div>');
          st.paint(a, TOP);
        }, wait: 4200 },
        { line: N.at('h', 'h1'), say: 'Keep it simple: check <b>once a year</b>, or act only when the mix is more than about <b>5 points</b> off target. Checking daily just invites trading.', run: function (a) {
          main(a, w1); st.tone(a, 'card', 'blue');
          st.text(a, 'card', '<div class="hd">A simple rule</div><div class="ivb-ln"><span>Target</span><b>60%</b></div><div class="ivb-ln"><span>Act if below / above</span><b>55% / 65%</b></div><div class="ivb-ln ivb-on"><span>Now</span><b>' + w1.toFixed(1) + '%</b></div>');
          st.paint(a, TOP);
        }, wait: 4200 },
        { line: N.at('h2'), say: 'Easiest of all: point <b>new money</b> at whatever is under target. No selling, no fees, and in a taxable account no tax on gains.', run: function (a) {
          main(a, w1); st.tone(a, 'card', 'green');
          st.text(a, 'card', '<div class="hd">Rebalance with new money</div><div class="ivb-li">Monthly ¥30,000 goes <b>all into bonds</b> until the mix is back near 60/40.</div><div class="ivb-li">Then split new money 60/40 again.</div>');
          st.paint(a, TOP); a.send(st.id('card'), st.id('m'), '+¥30,000');
        }, wait: 4200 },
        { line: N.at('k', 'k1'), say: 'Choose a mix you can live with in a bad year, write it down, and <b>rebalance by rule</b>. That one decision matters more than picking funds.', run: function (a) {
          main(a, 60); mixes(a);
          st.text(a, 'card', '<div class="hd">Pick by</div><div class="ivb-li"><b>Time:</b> when is the money needed?</div><div class="ivb-li"><b>Comfort:</b> which loss could you sit through without selling?</div>');
          st.tone(a, 'card', 'gray'); st.paint(a, TOP + ' xh moral ' + XS);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 8. Market Falls and Your Behaviour ======================= */
  (function () {
    var st = stage('ivb-a2-');
    var START = 2000000;
    /* index level by month (fictional): a 35% fall, then a recovery */
    var IDX = [100, 97, 92, 86, 80, 74, 70, 67, 65, 69, 74, 79, 83, 86, 90, 93, 95, 97, 99, 100, 100, 103, 105, 106, 108];
    var LOW = Math.min.apply(null, IDX), LOWM = IDX.indexOf(LOW), BACK = IDX.indexOf(100, 1);
    var val = function (m) { return START * IDX[m] / 100; };
    var HOLD = val(24), BOTTOM = val(LOWM);
    var SELLER = BOTTOM * IDX[24] / IDX[BACK], GAPV = HOLD - SELLER;
    var NEED = [10, 20, 35, 50].map(function (l) { return (1 / (1 - l / 100) - 1) * 100; });
    if (LOW !== 65 || LOWM !== 8 || BACK !== 19 || HOLD !== 2160000 || BOTTOM !== 1300000 || Math.round(SELLER) !== 1404000 || Math.round(GAPV) !== 756000 ||
      NEED.map(function (n) { return n.toFixed(1); }).join() !== '11.1,25.0,53.8,100.0' || IDX.length !== 25) throw new Error('market-falls: data drifted');
    var N = notes('market-falls', [
      ['t', '# Market Falls and Your Behaviour'],
      ['t1', 'Daiki (fictional) holds ¥2,000,000 in a stock index fund'],
      ['', ''],
      ['f', '# The fall'],
      ['f1', '- The market falls 35% over 8 months'],
      ['f2', '- ¥2,000,000 → ¥1,300,000 on paper'],
      ['f3', '- Back from −35% needs +53.8%'],
      ['', ''],
      ['p', '# Two investors'],
      ['p1', '- Holder: back to ¥2,000,000 in month 19, ¥2,160,000 in month 24'],
      ['p2', '- Panic seller: sells at the bottom, buys back in month 19'],
      ['p3', '- Ends with ¥1,404,000: ¥756,000 less'],
      ['', ''],
      ['b', '# Brain traps'],
      ['b1', '- Losses hurt more than equal gains please'],
      ['b2', '- Checking often makes falls feel constant'],
      ['b3', '- News and friends push you to act'],
      ['', ''],
      ['d', '# Defences'],
      ['d1', '- An emergency fund, so you never sell to pay bills'],
      ['d2', '- A written plan and automatic monthly buying'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- A fall becomes a loss when you sell']
    ]);
    var X0 = 60, XS = 15, YT = 60, YB = 320, VMIN = 55, VMAX = 115;
    var px = function (m) { return X0 + m * XS; }, py = function (v) { return YB - (v - VMIN) / (VMAX - VMIN) * (YB - YT); };
    var pts = function (a, b) { var p = []; for (var m = a; m <= b; m++) p.push([px(m), py(IDX[m])]); return p; };
    var html = svg(
      st.W('ax', 'M' + X0 + ' ' + YB + ' L' + px(24) + ' ' + YB + ' M' + X0 + ' ' + YB + ' L' + X0 + ' ' + (YT - 10), 'ivb-ax') +
      st.W('base', 'M' + X0 + ' ' + py(100) + ' L' + px(24) + ' ' + py(100), 'gray dashed ivb-thin') +
      st.W('fall', path(pts(0, LOWM)), 'red ivb-fat') +
      st.W('rise', path(pts(LOWM, 24)), 'green ivb-fat') +
      st.W('cash', 'M' + px(LOWM) + ' ' + py(LOW) + ' L' + px(BACK) + ' ' + py(LOW), 'amber ivb-fat') +
      st.W('jump', 'M' + px(BACK) + ' ' + py(LOW) + ' L' + px(BACK) + ' ' + py(100), 'amber dashed', 'm-arrow')) +
      st.I('y0', X0 - 40, YB + 6, 'month 0', { w: 80, cls: 'ivb-lbl ivb-c' }) +
      st.I('y24', px(24) - 40, YB + 6, 'month 24', { w: 80, cls: 'ivb-lbl ivb-c' }) +
      st.I('dlow', px(LOWM) - 8, py(LOW) - 8, '', { w: 16, h: 16, cls: 'ivb-dot red' }) +
      st.I('llow', px(LOWM) - 178, py(LOW) - 12, '<span class="ivb-tag red">' + T('−35% · {v}', { v: yen(BOTTOM) }) + '</span>', { w: 166, cls: 'ivb-tagbox' }) +
      st.I('dhold', px(24) - 8, py(IDX[24]) - 8, '', { w: 16, h: 16, cls: 'ivb-dot green' }) +
      st.I('lhold', px(24) - 150, py(IDX[24]) - 40, '<span class="ivb-tag green">' + T('holder {v}', { v: yen(HOLD) }) + '</span>', { w: 160, cls: 'ivb-tagbox' }) +
      st.I('lsell', px(LOWM) + 10, py(LOW) + 10, '<span class="ivb-tag amber">' + T('seller waits in cash, rebuys in month {m}', { m: BACK }) + '</span>', { w: 340, cls: 'ivb-tagbox' }) +
      st.I('card', 470, 50, '', { w: 310, cls: 'card gray ivb-card' }) +
      NEED.map(function (n, i) {
        var L = [10, 20, 35, 50][i];
        return st.I('nl' + i, 470, 190 + i * 40, T('fall {l}%', { l: L }), { w: 80, h: 30, cls: 'ivb-hl' }) + hbar(st, 'n' + i, 560, 190 + i * 40, 160, 30, i === 2 ? 'red' : 'amber');
      }).join('') +
      st.I('nh', 470, 160, '<div class="ivb-cap">Gain needed to get back</div>', { w: 310 }) +
      st.moral('A fall becomes a real loss only when you sell');
    var NB = 'nh nl0 nl1 nl2 nl3 n0 n1 n2 n3';
    var need = function (a) { NEED.forEach(function (n, i) { setH(a, st, 'n' + i, '+' + n.toFixed(1) + '%', n * 1.4); }); };
    var LBL = 'y0 y24 card';
    S.push({
      level: 'adv', id: 'market-falls', title: 'Market Falls and Your Behaviour', pillar: 'Behaviour', file: 'market-falls.md',
      tag: 'Every long-term investor lives through big falls. The damage usually comes from <b>what people do</b> during them.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 'f', 'f1'), say: 'Daiki holds <b>¥2,000,000</b> in a stock index fund. Then the market falls for 8 months, <b>35%</b> from the top.', run: function (a) {
          st.text(a, 'card', '<div class="hd">Month 8</div><div class="ivb-li">Headlines are scary, friends are selling, and the app is red every day.</div>');
          st.paint(a, LBL + ' dlow', 'ax base fall');
        }, wait: 3800 },
        { line: N.at('f2'), say: 'On paper his ¥2,000,000 is now <b>¥1,300,000</b>. Nothing is lost yet: he still owns the same number of units.', run: function (a) {
          st.text(a, 'card', '<div class="hd">Month 8</div><div class="ivb-ln ivb-bad"><span>Value</span><b>' + yen(BOTTOM) + '</b></div><div class="ivb-li">Same units, lower price: a <b>paper loss</b>.</div>');
          st.paint(a, LBL + ' dlow llow', 'ax base fall'); a.flash(st.id('dlow'));
        }, wait: 3800 },
        { line: N.at('f3'), say: 'Falls are cruel maths: after −35% you need <b>+53.8%</b> to get back. After −50% you need +100%.', run: function (a) {
          need(a);
          st.text(a, 'card', '<div class="hd">Why recovery takes time</div><div class="ivb-li">The gain is earned on a <b>smaller</b> base than the loss.</div>');
          st.paint(a, LBL + ' dlow llow ' + NB, 'ax base fall');
        }, wait: 4200 },
        { line: N.at('p', 'p1'), say: 'Daiki does nothing. In this example the market is back at the old top in <b>month 19</b>, and by month 24 he has <b>¥2,160,000</b>.', run: function (a) {
          st.text(a, 'card', '<div class="hd">The holder</div><div class="ivb-ln ivb-good"><span>Month 24</span><b>' + yen(HOLD) + '</b></div><div class="ivb-li">Real recoveries can take much longer. Holding works only with money you do not need soon.</div>');
          st.paint(a, LBL + ' dlow llow dhold lhold', 'ax base fall rise');
        }, wait: 4200 },
        { line: N.at('p2'), say: 'His friend Kaito <b>panics</b> and sells at the bottom. The paper loss becomes a real one, and he waits in cash until things “feel safe”.', run: function (a) {
          st.text(a, 'card', '<div class="hd">The panic seller</div><div class="ivb-ln ivb-bad"><span>Sold in month 8 for</span><b>' + yen(BOTTOM) + '</b></div><div class="ivb-li">Safe-feeling usually returns only <b>after</b> prices have recovered.</div>');
          st.paint(a, LBL + ' dlow llow lsell', 'ax base fall cash');
        }, wait: 4200 },
        { line: N.at('p3'), say: 'Kaito buys back in month 19, at the old price. By month 24 he has <b>¥1,404,000</b>: <b>¥756,000 less</b> than Daiki, who did nothing.', run: function (a) {
          st.text(a, 'card', '<div class="hd">Month 24</div><div class="ivb-ln ivb-good"><span>Holder</span><b>' + yen(HOLD) + '</b></div><div class="ivb-ln ivb-bad"><span>Panic seller</span><b>' + yen(SELLER) + '</b></div><div class="ivb-ln ivb-on"><span>Cost of panic</span><b>' + yen(GAPV) + '</b></div>');
          st.paint(a, LBL + ' dlow llow dhold lhold lsell', 'ax base fall rise cash jump');
        }, wait: 4400 },
        { line: N.at('b', 'b1', 'b2', 'b3'), say: 'Why do people panic? <b>Losses hurt more</b> than equal gains please, checking every day makes a fall feel endless, and news and friends push us to act.', run: function (a) {
          st.text(a, 'card', '<div class="hd">Brain traps</div><div class="ivb-li"><b>Loss aversion:</b> a ¥100,000 loss feels bigger than a ¥100,000 gain.</div><div class="ivb-li"><b>Over-checking:</b> daily prices are mostly noise.</div><div class="ivb-li"><b>Herding:</b> selling because everyone is.</div>');
          st.paint(a, LBL + ' dlow llow', 'ax base fall');
        }, wait: 4400 },
        { line: N.at('d', 'd1', 'd2'), say: 'Defences are set up <b>before</b> the fall: an emergency fund so you never sell to pay bills, a written plan, and automatic monthly buying.', run: function (a) {
          st.text(a, 'card', '<div class="hd">Set up in calm times</div><div class="ivb-li">Emergency fund in cash: a few months of costs.</div><div class="ivb-li">A one-page plan: “In a 30% fall I will keep buying and not sell.”</div><div class="ivb-li">Automatic monthly purchases; look at the account less often.</div>');
          st.paint(a, LBL + ' dlow dhold lhold', 'ax base fall rise');
        }, wait: 4400 },
        { line: N.at('k', 'k1'), say: 'For long-term money, a fall becomes a loss <b>when you sell</b>. Decide what you will do in a fall while markets are calm.', run: function (a) {
          st.text(a, 'card', '<div class="hd">Month 24</div><div class="ivb-ln ivb-good"><span>Holder</span><b>' + yen(HOLD) + '</b></div><div class="ivb-ln ivb-bad"><span>Panic seller</span><b>' + yen(SELLER) + '</b></div><div class="ivb-ln ivb-on"><span>Cost of panic</span><b>' + yen(GAPV) + '</b></div>');
          st.paint(a, LBL + ' dlow llow dhold lhold lsell moral', 'ax base fall rise cash jump');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 9. Tax and Account Types in Japan ======================= */
  (function () {
    var st = stage('ivb-a3-');
    var GAIN = 500000, NAT = 15.315, LOC = 5, RATE = NAT + LOC;
    var TAX = GAIN * RATE / 100, KEEP = GAIN - TAX;
    var IDECO_M = 20000, IDECO_Y = IDECO_M * 12, IT = 10, RT = 10, SAVE = IDECO_Y * (IT + RT) / 100;
    if (!near(RATE, 20.315, 1e-9) || !near(TAX, 101575, 1e-6) || !near(KEEP, 398425, 1e-6) || !near(15 * 1.021, NAT, 1e-9) || IDECO_Y !== 240000 || SAVE !== 48000)
      throw new Error('tax-accounts: data drifted');
    var N = notes('tax-accounts', [
      ['t', '# Tax and Account Types in Japan'],
      ['t1', 'Rules as of 2026; check the official sources before acting'],
      ['', ''],
      ['x', '# Taxable account'],
      ['x1', '- Gains and dividends taxed 20.315%'],
      ['x2', '- 15.315% national (incl. reconstruction surtax) + 5% local'],
      ['x3', '- ¥500,000 gain → ¥101,575 tax, ¥398,425 kept'],
      ['x4', '- 特定口座 with withholding: the broker handles it'],
      ['', ''],
      ['n', '# NISA'],
      ['n1', '- Gains and dividends inside are tax-free'],
      ['n2', '- Losses cannot be offset against other gains'],
      ['', ''],
      ['i', '# iDeCo (private pension)'],
      ['i1', '- Contributions are deducted from taxable income'],
      ['i2', '- ¥20,000 a month at 10% + 10% tax rates → about ¥48,000 less tax a year'],
      ['i3', '- Locked until age 60 in principle; taxed on withdrawal with deductions'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Use the tax-free wrappers first, and know their limits']
    ]);
    var BX = 50, BW = 400;
    var html = st.I('gh', BX, 40, '<div class="ivb-cap">' + T('A {g} gain when you sell', { g: yen(GAIN) }) + '</div>', { w: BW }) +
      mix(st, 'g', BX, 80, BW, 56, 'green', 'red') +
      st.I('gl', BX, 146, '<span class="ivb-tag green">you keep</span> <span class="ivb-tag red">tax</span>', { w: BW, cls: 'ivb-tagbox' }) +
      st.I('split', BX, 190, '<div class="hd">Where 20.315% comes from</div>' +
        '<div class="ivb-ln"><span>Income tax</span><b>15%</b></div>' +
        '<div class="ivb-ln"><span>Reconstruction surtax (2.1% of the 15%)</span><b>0.315%</b></div>' +
        '<div class="ivb-ln"><span>Resident (local) tax</span><b>5%</b></div>', { w: BW, cls: 'card red ivb-card' }) +
      st.I('acct', BX, 190, '<div class="hd">Taxable account types</div>' +
        '<div class="ivb-li"><b>特定口座・源泉徴収あり</b>: the broker works out the tax and withholds it; usually no tax return needed for it.</div>' +
        '<div class="ivb-li"><b>一般口座</b>: you work out gains yourself and file a tax return.</div>', { w: BW, cls: 'card blue ivb-card' }) +
      st.I('loss', BX, 190, '<div class="hd">The NISA trade-off</div>' +
        '<div class="ivb-li">A loss inside NISA <b>cannot</b> be offset against gains elsewhere, or carried forward.</div>' +
        '<div class="ivb-li">In a taxable account, losses can reduce tax on other gains.</div>', { w: BW, cls: 'card amber ivb-card' }) +
      st.I('ideco', BX, 40, '<div class="hd">iDeCo: tax relief on the way in</div>' +
        '<div class="ivb-ln"><span>Contribution</span><b>' + T('{m} × 12 = {y}', { m: yen(IDECO_M), y: yen(IDECO_Y) }) + '</b></div>' +
        '<div class="ivb-ln"><span>Example tax rates</span><b>' + T('income {i}% + resident {r}%', { i: IT, r: RT }) + '</b></div>' +
        '<div class="ivb-ln ivb-good"><span>Less tax each year (about)</span><b>' + yen(SAVE) + '</b></div>' +
        '<div class="ivb-li">Real savings depend on your income and tax rate; the income tax also carries the small surtax.</div>', { w: BW, cls: 'card green ivb-card' }) +
      st.I('lock', BX, 250, '<div class="hd">The catch</div>' +
        '<div class="ivb-li">Money is <b>locked until 60</b> in principle; account fees apply.</div>' +
        '<div class="ivb-li">Withdrawals are taxed, with retirement or pension deductions.</div>', { w: BW, cls: 'card amber ivb-card' }) +
      st.I('tbl', 480, 50, '<div class="hd">Compare (simplified)</div>' +
        '<div class="ivb-row ivb-rh"><span></span><b>Taxable</b><b>NISA</b><b>iDeCo</b></div>' +
        '<div class="ivb-row"><span>Money in</span><b class="no">no relief</b><b class="no">no relief</b><b class="ok">deducted</b></div>' +
        '<div class="ivb-row"><span>Growth</span><b class="no">20.315%</b><b class="ok">tax-free</b><b class="ok">tax-free</b></div>' +
        '<div class="ivb-row"><span>Access</span><b class="ok">any time</b><b class="ok">any time</b><b class="no">from 60</b></div>', { w: 300, cls: 'card gray ivb-card' }) +
      st.I('src', 480, 250, '<div class="ivb-note">Rules change. Check the <b>FSA</b> NISA pages, the <b>official iDeCo site</b> and the <b>National Tax Agency</b> before deciding.</div>', { w: 300, cls: 'card gray ivb-card' }) +
      st.moral('Use the tax-free wrappers first, and know their limits');
    var gain = function (a, taxed) {
      setMix(a, st, 'g', taxed ? BW * KEEP / GAIN : BW, taxed ? T('keep {v}', { v: yen(KEEP) }) : T('keep {v}', { v: yen(GAIN) }), taxed ? yen(TAX) : '');
    };
    var G = 'gh g gl';
    S.push({
      level: 'adv', id: 'tax-accounts', title: 'Tax and Account Types in Japan', pillar: 'Tax', file: 'tax-accounts.md',
      tag: 'The same investment can leave you very different amounts depending on the <b>account</b> it sits in. As of 2026; education only.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 'x', 'x1'), say: 'In a normal (taxable) account in Japan, gains and dividends are taxed at <b>20.315%</b>. Kenta (fictional) sells with a <b>¥500,000</b> gain.', run: function (a) {
          gain(a, true); st.paint(a, G + ' tbl');
        }, wait: 4000 },
        { line: N.at('x2'), say: 'The rate is <b>15%</b> income tax, plus the reconstruction surtax of 2.1% on that (0.315%), plus <b>5%</b> resident tax.', run: function (a) {
          gain(a, true); st.paint(a, G + ' split tbl');
        }, wait: 4000 },
        { line: N.at('x3'), say: 'So of the ¥500,000 gain, <b>¥101,575</b> goes in tax and Kenta keeps <b>¥398,425</b>.', run: function (a) {
          gain(a, true); st.paint(a, G + ' split tbl'); a.flash(st.id('g'));
        }, wait: 3600 },
        { line: N.at('x4'), say: 'Most people use a <b>特定口座</b> (specified account) with withholding: the broker calculates and pays the tax, so there is usually no tax return to file for it.', run: function (a) {
          gain(a, true); st.paint(a, G + ' acct tbl');
        }, wait: 4200 },
        { line: N.at('n', 'n1'), say: 'Inside <b>NISA</b>, the same gain is <b>tax-free</b>: Kenta keeps all ¥500,000. Over decades of compounding, that gap grows large.', run: function (a) {
          gain(a, false); st.paint(a, G + ' tbl'); a.flash(st.id('g'));
        }, wait: 4000 },
        { line: N.at('n2'), say: 'The trade-off: a <b>loss</b> inside NISA cannot be offset against gains elsewhere. In a taxable account it could reduce your tax.', run: function (a) {
          gain(a, false); st.paint(a, G + ' loss tbl');
        }, wait: 4000 },
        { line: N.at('i', 'i1', 'i2'), say: '<b>iDeCo</b> gives relief on the way in: contributions are deducted from taxable income. ¥20,000 a month at example rates of 10% + 10% cuts tax by about <b>¥48,000 a year</b>.', run: function (a) {
          st.paint(a, 'ideco tbl');
        }, wait: 4400 },
        { line: N.at('i3'), say: 'The catch: iDeCo money is <b>locked until 60</b> in principle, there are account fees, and withdrawals are taxed, with special deductions.', run: function (a) {
          st.paint(a, 'ideco lock tbl');
        }, wait: 4200 },
        { line: N.at('k', 'k1'), say: 'Tax-free wrappers are powerful, but rules and limits change. Always <b>check the official source</b> for your situation. This is general education, not tax advice.', run: function (a) {
          gain(a, false); st.paint(a, G + ' tbl src moral');
        }, wait: 4000 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'allocation': {
      facts: [['Asset allocation', 'How money is split across stocks, bonds and cash'],
        ['Drift', 'The mix moving away from target as some parts grow faster'],
        ['Rebalancing', 'Moving money back to the target mix'],
        ['Balanced fund', 'One fund that holds a fixed mix and rebalances for you']],
      pitfalls: ['Choosing a mix in a calm market that you cannot stand in a crash.',
        'Rebalancing too often, which adds costs and decisions.',
        'Forgetting cash you need soon is part of the plan and should not be invested.'],
      uses: ['Setting a workplace DC allocation once and reviewing it yearly.',
        'Using new monthly money to fix drift instead of selling.'],
      interview: [{ q: 'Why rebalance if it can lower returns in a rising market?', a: 'Because its purpose is to keep risk at the chosen level. Without it, a portfolio drifts towards more and more stocks, exactly when a fall would hurt most.' }]
    },
    'market-falls': {
      facts: [['Drawdown', 'A fall from a previous peak, in %'],
        ['Paper loss', 'A fall in value you have not realised by selling'],
        ['Loss aversion', 'Losses feel stronger than gains of the same size'],
        ['Recovery maths', 'After a loss of L, you need a gain of L ÷ (1 − L) to get back']],
      pitfalls: ['Selling after a fall and waiting to feel safe, which usually means buying back higher.',
        'Investing money that may be needed during a fall.',
        'Assuming every fall recovers quickly: some take many years.'],
      uses: ['Writing a short plan of what you will do in a 30% fall.',
        'Calming a colleague who wants to sell everything after bad news.'],
      interview: [{ q: 'A friend wants to sell after a 30% fall “before it gets worse”. What do you ask?', a: 'When do you need this money? Has anything changed in your plan, or only the price? If it is long-term money and the plan has not changed, selling turns a paper loss into a real one.' }]
    },
    'tax-accounts': {
      facts: [['20.315%', 'Tax on gains and dividends in a Japanese taxable account (as of 2026)'],
        ['特定口座 (specified account)', 'Broker tracks gains; with withholding it also pays the tax'],
        ['NISA', 'A tax-free account for gains and dividends, with yearly and lifetime limits'],
        ['iDeCo', 'An individual defined-contribution pension; contributions are tax-deductible']],
      pitfalls: ['Expecting to use a NISA loss to cut tax on other gains.',
        'Putting money you may need before 60 into iDeCo.',
        'For dividends on Japanese shares in NISA to be tax-free, the broker must pay them (the share-proportional method); check the setting.'],
      uses: ['Deciding which account a new monthly plan should use first.',
        'Answering a common question: “Why did my tax go down after joining iDeCo?”'],
      interview: [{ q: 'Why might someone choose NISA before iDeCo even though iDeCo gives a deduction?', a: 'Flexibility. NISA money can be withdrawn any time, while iDeCo is locked until 60 in principle. Someone saving for a home or with uncertain plans may value access more than the deduction.' }]
    }
  });
})();
