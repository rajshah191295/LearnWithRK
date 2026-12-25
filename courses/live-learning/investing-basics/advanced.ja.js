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
    var MIXES = [['慎重型', 30], ['バランス型', 60], ['成長型', 90]], BAD = [-40, 2];
    var BADR = MIXES.map(function (m) { return (m[1] * BAD[0] + (100 - m[1]) * BAD[1]) / 100; });
    if (Math.round(t1) !== 1188000 || !near(w1, 65.66, 0.01) || Math.round(sT) !== 712800 || Math.round(MOVE) !== 67200 ||
      Math.round(nr) !== 1044240 || Math.round(rb) !== 1059696 || BADR.join() !== '-10.6,-23.2,-35.8') throw new Error('allocation: data drifted');
    var N = notes('allocation', [
      ['t', '# 資産配分とリバランス'],
      ['', ''],
      ['a', '# 資産配分 = 組み合わせ'],
      ['a1', '- 株式は成長、債券は安定、現金は近い支出のため'],
      ['a2', '- 悪い年（株式 −40%、債券 +2%）では：'],
      ['a3', '- 30/70 → −10.6% · 60/40 → −23.2% · 90/10 → −35.8%'],
      ['', ''],
      ['d', '# ドリフト（配分のずれ）'],
      ['d1', '- ¥1,000,000 を 60/40 で'],
      ['d2', '- 株式 +30%、債券 +2% → 65.7/34.3'],
      ['', ''],
      ['r', '# リバランス'],
      ['r1', '- 株式を ¥67,200 売って債券を買う → 60/40 に戻る'],
      ['r2', '- 翌年 株式 −20%：¥1,059,696 対 ¥1,044,240'],
      ['', ''],
      ['h', '# やり方'],
      ['h1', '- 年に1回、または目標から5ポイントずれたとき'],
      ['h2', '- まず新しいお金で調整：売らずに済む'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 配分を決めたら、それを保つ']
    ]);
    var MX = 60, MW = 420;
    var html = st.I('mh', MX, 40, '<div class="ivb-cap">フミのポートフォリオ（架空）</div>', { w: MW }) +
      mix(st, 'm', MX, 80, MW, 56, 'blue', 'amber') +
      st.I('leg', MX, 146, '<span class="ivb-tag blue">株式</span> <span class="ivb-tag amber">債券</span>', { w: MW, cls: 'ivb-tagbox' }) +
      st.I('tg', MX + MW * SW - 1, 70, '', { w: 3, h: 76, cls: 'ivb-target' }) +
      st.I('tgl', MX + MW * SW - 50, 50, '目標 60%', { w: 100, cls: 'ivb-lbl ivb-c' }) +
      MIXES.map(function (m, i) {
        return st.I('xl' + i, MX, 210 + i * 56, T('{n} {s}/{b}', { n: m[0], s: m[1], b: 100 - m[1] }), { w: 150, h: 40, cls: 'ivb-hl' }) +
          mix(st, 'x' + i, MX + 160, 210 + i * 56, 200, 40, 'blue', 'amber') +
          st.I('xr' + i, MX + 370, 210 + i * 56 + 8, '<span class="ivb-tag red">' + BADR[i] + '%</span>', { w: 80, cls: 'ivb-tagbox' });
      }).join('') +
      st.I('xh', MX, 180, '<div class="ivb-cap">同じ悪い年を3つの配分で比べる<small>株式 −40%、債券 +2%（例）</small></div>', { w: MW }) +
      st.I('card', 520, 60, '', { w: 260, cls: 'card gray ivb-card' }) +
      st.I('y2', MX, 210, '', { w: MW, cls: 'card ivb-card' }) +
      st.moral('耐えられる配分を選び、それを保ちましょう');
    var mixes = function (a) { MIXES.forEach(function (m, i) { setMix(a, st, 'x' + i, 200 * m[1] / 100, m[1] + '', (100 - m[1]) + ''); }); };
    var XS = MIXES.map(function (m, i) { return 'xl' + i + ' x' + i + ' xr' + i; }).join(' ');
    var main = function (a, w) { setMix(a, st, 'm', MW * w / 100, T('株式 {p}%', { p: w.toFixed(1).replace('.0', '') }), T('債券 {p}%', { p: (100 - w).toFixed(1).replace('.0', '') })); };
    var TOP = 'mh m leg tg tgl card';
    var y2 = function (a) {
      st.text(a, 'y2', '<div class="hd">2年目：株式 −20%、債券 +3%</div>' +
        '<div class="ivb-ln"><span>リバランスなし（65.7/34.3）</span><b>' + yen(nr) + '</b></div>' +
        '<div class="ivb-ln ivb-good"><span>リバランスあり（60/40）</span><b>' + yen(rb) + '</b></div>' +
        '<div class="ivb-li">' + T('リバランスでリスクを決めた水準に保ち、この下落で <b>{v}</b> 守れました。', { v: yen(rb - nr) }) + '</div>');
    };
    S.push({
      level: 'adv', id: 'allocation', title: '資産配分とリバランス', pillar: 'ポートフォリオ', file: 'allocation.md',
      tag: '株式と債券の<b>組み合わせ</b>が値動きの大部分を決めます。相場が配分をずらし、<b>リバランス</b>が元に戻します。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 'a', 'a1'), say: '<b>資産配分</b>とは、お金を種類ごとに分けることです。株式は成長、債券は安定、現金は近い支出のため。フミは<b>株式60%・債券40%</b>を選びます。', run: function (a) {
          main(a, 60); st.tone(a, 'card', 'gray');
          st.text(a, 'card', '<div class="hd">¥1,000,000 を 60/40 で</div><div class="ivb-ln"><span>株式</span><b>' + yen(s0) + '</b></div><div class="ivb-ln"><span>債券</span><b>' + yen(b0) + '</b></div>');
          st.paint(a, TOP);
        }, wait: 4000 },
        { line: N.at('a2', 'a3'), say: '悪い年のつらさは配分で決まります。株式 −40%、債券 +2% の年、30/70 は約<b>11%</b>、60/40 は約<b>23%</b>、90/10 は約<b>36%</b>下がります。', run: function (a) {
          main(a, 60); mixes(a);
          st.text(a, 'card', '<div class="hd">選ぶ基準</div><div class="ivb-li"><b>時間：</b>そのお金はいつ必要？</div><div class="ivb-li"><b>気持ち：</b>売らずに耐えられる下落はどこまで？</div>');
          st.paint(a, TOP + ' xh ' + XS);
        }, wait: 4600 },
        { line: N.at('d', 'd1', 'd2'), say: '相場は配分を動かします。株式 <b>+30%</b>、債券 +2% の1年後、フミの資産は ¥1,188,000 ですが、株式が <b>65.7%</b> になり、選んだ以上のリスクを抱えています。', run: function (a) {
          main(a, w1); st.tone(a, 'card', 'amber');
          st.text(a, 'card', '<div class="hd">1年後</div><div class="ivb-ln"><span>株式</span><b>' + yen(s1) + '</b></div><div class="ivb-ln"><span>債券</span><b>' + yen(b1) + '</b></div><div class="ivb-ln ivb-on"><span>株式の割合</span><b>' + w1.toFixed(1) + '%</b></div><div class="ivb-li">これを<b>ドリフト</b>と呼びます。</div>');
          st.paint(a, TOP); a.flash(st.id('m'));
        }, wait: 4400 },
        { line: N.at('r', 'r1'), say: '<b>リバランス</b>では、株式を <b>¥67,200</b> 売って債券を買います。配分は 60/40 に戻り、上がった分を売って出遅れた分を買ったことになります。', run: function (a) {
          main(a, 60); st.tone(a, 'card', 'green');
          st.text(a, 'card', '<div class="hd">60/40 にリバランス</div><div class="ivb-ln"><span>株式の目標額</span><b>' + yen(sT) + '</b></div><div class="ivb-ln ivb-on"><span>株式 → 債券へ移す額</span><b>' + yen(MOVE) + '</b></div><div class="ivb-ln"><span>債券の目標額</span><b>' + yen(bT) + '</b></div>');
          st.paint(a, TOP); a.flash(st.id('m'));
        }, wait: 4400 },
        { line: N.at('r2'), say: 'その後、株式が20%下落。リバランスした方は <b>¥1,059,696</b>、ずれたままの方は ¥1,044,240 です。下落前の株式が少なかった分、打撃が小さく済みました。', run: function (a) {
          main(a, 60); y2(a); st.tone(a, 'card', 'green'); st.tone(a, 'y2', 'blue');
          st.paint(a, TOP + ' y2');
        }, wait: 4400 },
        { line: N.at('r'), say: '公平に言うと、株式が上がり続けていたら、リバランスはリターンを<b>下げて</b>いました。役目は毎年勝つことではなく、選んだ<b>リスク</b>を保つことです。', run: function (a) {
          main(a, 60); st.tone(a, 'card', 'gray');
          st.text(a, 'card', '<div class="hd">リバランスの目的</div><div class="ivb-li">ポートフォリオを選んだリスク水準に保つ。</div><div class="ivb-li">気分ではなくルールで「高く売って安く買う」。</div><div class="ivb-li">市場に勝つための方法ではない。</div>');
          st.paint(a, TOP);
        }, wait: 4200 },
        { line: N.at('h', 'h1'), say: 'シンプルに：<b>年に1回</b>確認するか、配分が目標から約<b>5ポイント</b>以上ずれたときだけ動きます。毎日見ると売買したくなるだけです。', run: function (a) {
          main(a, w1); st.tone(a, 'card', 'blue');
          st.text(a, 'card', '<div class="hd">シンプルなルール</div><div class="ivb-ln"><span>目標</span><b>60%</b></div><div class="ivb-ln"><span>動くのは下限 / 上限</span><b>55% / 65%</b></div><div class="ivb-ln ivb-on"><span>現在</span><b>' + w1.toFixed(1) + '%</b></div>');
          st.paint(a, TOP);
        }, wait: 4200 },
        { line: N.at('h2'), say: 'いちばん簡単なのは、<b>新しいお金</b>を目標に足りない方へ入れることです。売らない、手数料なし、課税口座なら利益への税金もかかりません。', run: function (a) {
          main(a, w1); st.tone(a, 'card', 'green');
          st.text(a, 'card', '<div class="hd">新しいお金でリバランス</div><div class="ivb-li">毎月の ¥30,000 を、配分が 60/40 近くに戻るまで<b>すべて債券</b>へ。</div><div class="ivb-li">その後はまた 60/40 で分けて入れる。</div>');
          st.paint(a, TOP); a.send(st.id('card'), st.id('m'), '+¥30,000');
        }, wait: 4200 },
        { line: N.at('k', 'k1'), say: '悪い年にも耐えられる配分を選び、書き留め、<b>ルールでリバランス</b>しましょう。この1つの決定は、ファンド選びより大切です。', run: function (a) {
          main(a, 60); mixes(a);
          st.text(a, 'card', '<div class="hd">選ぶ基準</div><div class="ivb-li"><b>時間：</b>そのお金はいつ必要？</div><div class="ivb-li"><b>気持ち：</b>売らずに耐えられる下落はどこまで？</div>');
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
      ['t', '# 相場の下落とあなたの行動'],
      ['t1', 'ダイキ（架空）は株式インデックスファンドに ¥2,000,000'],
      ['', ''],
      ['f', '# 下落'],
      ['f1', '- 8か月で相場が35%下落'],
      ['f2', '- ¥2,000,000 → 評価額 ¥1,300,000'],
      ['f3', '- −35% から戻るには +53.8% が必要'],
      ['', ''],
      ['p', '# 2人の投資家'],
      ['p1', '- 持ち続けた人：19か月目に ¥2,000,000、24か月目に ¥2,160,000'],
      ['p2', '- 狼狽売りした人：底で売り、19か月目に買い戻す'],
      ['p3', '- 最後は ¥1,404,000：¥756,000 少ない'],
      ['', ''],
      ['b', '# 脳のわな'],
      ['b1', '- 損の痛みは同じ額の得の喜びより大きい'],
      ['b2', '- 頻繁に見ると下落がずっと続くように感じる'],
      ['b3', '- ニュースや友人が行動をあおる'],
      ['', ''],
      ['d', '# 備え'],
      ['d1', '- 生活費のために売らなくて済む緊急資金'],
      ['d2', '- 書いた計画と毎月の自動購入'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 下落は、売ったときに損になる']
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
      st.I('y0', X0 - 40, YB + 6, '0か月目', { w: 80, cls: 'ivb-lbl ivb-c' }) +
      st.I('y24', px(24) - 40, YB + 6, '24か月目', { w: 80, cls: 'ivb-lbl ivb-c' }) +
      st.I('dlow', px(LOWM) - 8, py(LOW) - 8, '', { w: 16, h: 16, cls: 'ivb-dot red' }) +
      st.I('llow', px(LOWM) - 178, py(LOW) - 12, '<span class="ivb-tag red">' + T('−35% · {v}', { v: yen(BOTTOM) }) + '</span>', { w: 166, cls: 'ivb-tagbox' }) +
      st.I('dhold', px(24) - 8, py(IDX[24]) - 8, '', { w: 16, h: 16, cls: 'ivb-dot green' }) +
      st.I('lhold', px(24) - 150, py(IDX[24]) - 40, '<span class="ivb-tag green">' + T('持ち続けた人 {v}', { v: yen(HOLD) }) + '</span>', { w: 160, cls: 'ivb-tagbox' }) +
      st.I('lsell', px(LOWM) + 10, py(LOW) + 10, '<span class="ivb-tag amber">' + T('売った人は現金で待ち、{m}か月目に買い戻す', { m: BACK }) + '</span>', { w: 340, cls: 'ivb-tagbox' }) +
      st.I('card', 470, 50, '', { w: 310, cls: 'card gray ivb-card' }) +
      NEED.map(function (n, i) {
        var L = [10, 20, 35, 50][i];
        return st.I('nl' + i, 470, 190 + i * 40, T('{l}% 下落', { l: L }), { w: 80, h: 30, cls: 'ivb-hl' }) + hbar(st, 'n' + i, 560, 190 + i * 40, 160, 30, i === 2 ? 'red' : 'amber');
      }).join('') +
      st.I('nh', 470, 160, '<div class="ivb-cap">元に戻るのに必要な上昇率</div>', { w: 310 }) +
      st.moral('下落が本当の損になるのは、売ったときだけです');
    var NB = 'nh nl0 nl1 nl2 nl3 n0 n1 n2 n3';
    var need = function (a) { NEED.forEach(function (n, i) { setH(a, st, 'n' + i, '+' + n.toFixed(1) + '%', n * 1.4); }); };
    var LBL = 'y0 y24 card';
    S.push({
      level: 'adv', id: 'market-falls', title: '相場の下落とあなたの行動', pillar: '行動', file: 'market-falls.md',
      tag: '長期投資家なら誰でも大きな下落を経験します。損の多くは、その間に<b>人がとる行動</b>から生まれます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 'f', 'f1'), say: 'ダイキは株式インデックスファンドに <b>¥2,000,000</b> を持っています。そこから相場が8か月下がり続け、高値から <b>35%</b> 下落しました。', run: function (a) {
          st.text(a, 'card', '<div class="hd">8か月目</div><div class="ivb-li">ニュースは不安をあおり、友人は売り、アプリは毎日真っ赤です。</div>');
          st.paint(a, LBL + ' dlow', 'ax base fall');
        }, wait: 3800 },
        { line: N.at('f2'), say: '評価額では、彼の ¥2,000,000 は <b>¥1,300,000</b> になりました。でも、まだ何も失っていません。口数は同じままです。', run: function (a) {
          st.text(a, 'card', '<div class="hd">8か月目</div><div class="ivb-ln ivb-bad"><span>評価額</span><b>' + yen(BOTTOM) + '</b></div><div class="ivb-li">口数は同じで価格が下がっただけ：<b>含み損</b>です。</div>');
          st.paint(a, LBL + ' dlow llow', 'ax base fall'); a.flash(st.id('dlow'));
        }, wait: 3800 },
        { line: N.at('f3'), say: '下落の計算は厳しいものです。−35% のあとは、元に戻るのに <b>+53.8%</b> が必要です。−50% なら +100% です。', run: function (a) {
          need(a);
          st.text(a, 'card', '<div class="hd">回復に時間がかかる理由</div><div class="ivb-li">上昇は、下落したあとの<b>小さな</b>元手に対してかかるから。</div>');
          st.paint(a, LBL + ' dlow llow ' + NB, 'ax base fall');
        }, wait: 4200 },
        { line: N.at('p', 'p1'), say: 'ダイキは何もしません。この例では、相場は<b>19か月目</b>に元の高値へ戻り、24か月目には <b>¥2,160,000</b> になります。', run: function (a) {
          st.text(a, 'card', '<div class="hd">持ち続けた人</div><div class="ivb-ln ivb-good"><span>24か月目</span><b>' + yen(HOLD) + '</b></div><div class="ivb-li">実際の回復はもっと長くかかることもあります。持ち続けられるのは、近く使わないお金だけです。</div>');
          st.paint(a, LBL + ' dlow llow dhold lhold', 'ax base fall rise');
        }, wait: 4200 },
        { line: N.at('p2'), say: '友人のカイトは<b>慌てて</b>底で売ります。含み損が本当の損になり、「安心できる」まで現金で待ちます。', run: function (a) {
          st.text(a, 'card', '<div class="hd">狼狽売りした人</div><div class="ivb-ln ivb-bad"><span>8か月目の売却額</span><b>' + yen(BOTTOM) + '</b></div><div class="ivb-li">「安心」はたいてい、価格が回復した<b>あと</b>にしか戻ってきません。</div>');
          st.paint(a, LBL + ' dlow llow lsell', 'ax base fall cash');
        }, wait: 4200 },
        { line: N.at('p3'), say: 'カイトは19か月目に元の価格で買い戻します。24か月目の資産は <b>¥1,404,000</b>。何もしなかったダイキより <b>¥756,000 少ない</b>のです。', run: function (a) {
          st.text(a, 'card', '<div class="hd">24か月目</div><div class="ivb-ln ivb-good"><span>持ち続けた人</span><b>' + yen(HOLD) + '</b></div><div class="ivb-ln ivb-bad"><span>狼狽売りした人</span><b>' + yen(SELLER) + '</b></div><div class="ivb-ln ivb-on"><span>慌てた代償</span><b>' + yen(GAPV) + '</b></div>');
          st.paint(a, LBL + ' dlow llow dhold lhold lsell', 'ax base fall rise cash jump');
        }, wait: 4400 },
        { line: N.at('b', 'b1', 'b2', 'b3'), say: 'なぜ慌てるのでしょう？ <b>損の痛み</b>は同じ額の得の喜びより大きく、毎日見ると下落が終わらないように感じ、ニュースや友人が行動をあおるからです。', run: function (a) {
          st.text(a, 'card', '<div class="hd">脳のわな</div><div class="ivb-li"><b>損失回避：</b>¥100,000 の損は ¥100,000 の得より大きく感じる。</div><div class="ivb-li"><b>見すぎ：</b>日々の値動きはほとんどが雑音。</div><div class="ivb-li"><b>群集心理：</b>みんなが売るから売る。</div>');
          st.paint(a, LBL + ' dlow llow', 'ax base fall');
        }, wait: 4400 },
        { line: N.at('d', 'd1', 'd2'), say: '備えは下落の<b>前</b>に用意します。生活費のために売らなくて済む緊急資金、書いた計画、そして毎月の自動購入です。', run: function (a) {
          st.text(a, 'card', '<div class="hd">落ち着いているときに準備</div><div class="ivb-li">緊急資金は現金で、生活費の数か月分。</div><div class="ivb-li">1枚の計画書：「30%下落しても買い続け、売らない」。</div><div class="ivb-li">毎月の自動購入。口座を見る回数を減らす。</div>');
          st.paint(a, LBL + ' dlow dhold lhold', 'ax base fall rise');
        }, wait: 4400 },
        { line: N.at('k', 'k1'), say: '長期のお金にとって、下落は<b>売ったときに</b>損になります。下落時にどうするかは、相場が落ち着いているうちに決めておきましょう。', run: function (a) {
          st.text(a, 'card', '<div class="hd">24か月目</div><div class="ivb-ln ivb-good"><span>持ち続けた人</span><b>' + yen(HOLD) + '</b></div><div class="ivb-ln ivb-bad"><span>狼狽売りした人</span><b>' + yen(SELLER) + '</b></div><div class="ivb-ln ivb-on"><span>慌てた代償</span><b>' + yen(GAPV) + '</b></div>');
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
      ['t', '# 日本の税金と口座の種類'],
      ['t1', '2026年時点のルール。行動する前に公式情報を確認'],
      ['', ''],
      ['x', '# 課税口座'],
      ['x1', '- 売却益と配当に 20.315% の税金'],
      ['x2', '- 国税 15.315%（復興特別所得税を含む）+ 地方税 5%'],
      ['x3', '- 利益 ¥500,000 → 税金 ¥101,575、手元に ¥398,425'],
      ['x4', '- 特定口座（源泉徴収あり）：証券会社が処理'],
      ['', ''],
      ['n', '# NISA'],
      ['n1', '- 中での売却益と配当は非課税'],
      ['n2', '- 損失は他の利益と相殺できない'],
      ['', ''],
      ['i', '# iDeCo（個人型確定拠出年金）'],
      ['i1', '- 掛金は課税所得から差し引かれる'],
      ['i2', '- 月 ¥20,000、税率 10% + 10% → 税金が年約 ¥48,000 減る'],
      ['i3', '- 原則60歳まで引き出せない。受け取り時は控除つきで課税'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 非課税の制度をまず使い、その限界も知る']
    ]);
    var BX = 50, BW = 400;
    var html = st.I('gh', BX, 40, '<div class="ivb-cap">' + T('売却時の利益 {g}', { g: yen(GAIN) }) + '</div>', { w: BW }) +
      mix(st, 'g', BX, 80, BW, 56, 'green', 'red') +
      st.I('gl', BX, 146, '<span class="ivb-tag green">手元に残る</span> <span class="ivb-tag red">税金</span>', { w: BW, cls: 'ivb-tagbox' }) +
      st.I('split', BX, 190, '<div class="hd">20.315% の内訳</div>' +
        '<div class="ivb-ln"><span>所得税</span><b>15%</b></div>' +
        '<div class="ivb-ln"><span>復興特別所得税（15% の 2.1%）</span><b>0.315%</b></div>' +
        '<div class="ivb-ln"><span>住民税</span><b>5%</b></div>', { w: BW, cls: 'card red ivb-card' }) +
      st.I('acct', BX, 190, '<div class="hd">課税口座の種類</div>' +
        '<div class="ivb-li"><b>特定口座・源泉徴収あり</b>：証券会社が税金を計算して差し引く。通常、この分の確定申告は不要。</div>' +
        '<div class="ivb-li"><b>一般口座</b>：利益を自分で計算し、確定申告をする。</div>', { w: BW, cls: 'card blue ivb-card' }) +
      st.I('loss', BX, 190, '<div class="hd">NISA のトレードオフ</div>' +
        '<div class="ivb-li">NISA 内の損失は、他の利益と相殺することも、繰り越すことも<b>できない</b>。</div>' +
        '<div class="ivb-li">課税口座なら、損失で他の利益にかかる税金を減らせる。</div>', { w: BW, cls: 'card amber ivb-card' }) +
      st.I('ideco', BX, 40, '<div class="hd">iDeCo：入れるときに税の優遇</div>' +
        '<div class="ivb-ln"><span>掛金</span><b>' + T('{m} × 12 = {y}', { m: yen(IDECO_M), y: yen(IDECO_Y) }) + '</b></div>' +
        '<div class="ivb-ln"><span>税率の例</span><b>' + T('所得税 {i}% + 住民税 {r}%', { i: IT, r: RT }) + '</b></div>' +
        '<div class="ivb-ln ivb-good"><span>毎年減る税金（約）</span><b>' + yen(SAVE) + '</b></div>' +
        '<div class="ivb-li">実際の節税額は所得と税率しだい。所得税には小さな復興特別所得税も加わる。</div>', { w: BW, cls: 'card green ivb-card' }) +
      st.I('lock', BX, 250, '<div class="hd">注意点</div>' +
        '<div class="ivb-li">お金は原則<b>60歳まで引き出せない</b>。口座の手数料もかかる。</div>' +
        '<div class="ivb-li">受け取りは課税されるが、退職所得控除や公的年金等控除がある。</div>', { w: BW, cls: 'card amber ivb-card' }) +
      st.I('tbl', 480, 50, '<div class="hd">比較（簡略）</div>' +
        '<div class="ivb-row ivb-rh"><span></span><b>課税口座</b><b>NISA</b><b>iDeCo</b></div>' +
        '<div class="ivb-row"><span>入金時</span><b class="no">優遇なし</b><b class="no">優遇なし</b><b class="ok">所得控除</b></div>' +
        '<div class="ivb-row"><span>運用益</span><b class="no">20.315%</b><b class="ok">非課税</b><b class="ok">非課税</b></div>' +
        '<div class="ivb-row"><span>引き出し</span><b class="ok">いつでも</b><b class="ok">いつでも</b><b class="no">60歳から</b></div>', { w: 300, cls: 'card gray ivb-card' }) +
      st.I('src', 480, 250, '<div class="ivb-note">ルールは変わります。決める前に、<b>金融庁</b>の NISA ページ、<b>iDeCo 公式サイト</b>、<b>国税庁</b>を確認しましょう。</div>', { w: 300, cls: 'card gray ivb-card' }) +
      st.moral('非課税の制度をまず使い、その限界も知りましょう');
    var gain = function (a, taxed) {
      setMix(a, st, 'g', taxed ? BW * KEEP / GAIN : BW, taxed ? T('手元に {v}', { v: yen(KEEP) }) : T('手元に {v}', { v: yen(GAIN) }), taxed ? yen(TAX) : '');
    };
    var G = 'gh g gl';
    S.push({
      level: 'adv', id: 'tax-accounts', title: '日本の税金と口座の種類', pillar: '税金', file: 'tax-accounts.md',
      tag: '同じ投資でも、どの<b>口座</b>に入れるかで手元に残る額は大きく変わります。2026年時点、教育目的の内容です。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 'x', 'x1'), say: '日本の通常の口座（課税口座）では、売却益と配当に <b>20.315%</b> の税金がかかります。ケンタ（架空）は <b>¥500,000</b> の利益が出たところで売ります。', run: function (a) {
          gain(a, true); st.paint(a, G + ' tbl');
        }, wait: 4000 },
        { line: N.at('x2'), say: '税率の内訳は、所得税 <b>15%</b>、その 2.1% にあたる復興特別所得税（0.315%）、そして住民税 <b>5%</b> です。', run: function (a) {
          gain(a, true); st.paint(a, G + ' split tbl');
        }, wait: 4000 },
        { line: N.at('x3'), say: 'つまり ¥500,000 の利益のうち <b>¥101,575</b> が税金になり、ケンタの手元には <b>¥398,425</b> が残ります。', run: function (a) {
          gain(a, true); st.paint(a, G + ' split tbl'); a.flash(st.id('g'));
        }, wait: 3600 },
        { line: N.at('x4'), say: '多くの人は源泉徴収ありの<b>特定口座</b>を使います。証券会社が税金を計算して納めるので、通常この分の確定申告は不要です。', run: function (a) {
          gain(a, true); st.paint(a, G + ' acct tbl');
        }, wait: 4200 },
        { line: N.at('n', 'n1'), say: '<b>NISA</b> の中なら、同じ利益は<b>非課税</b>です。ケンタは ¥500,000 をまるごと受け取れます。何十年もの複利で、この差は大きくなります。', run: function (a) {
          gain(a, false); st.paint(a, G + ' tbl'); a.flash(st.id('g'));
        }, wait: 4000 },
        { line: N.at('n2'), say: 'トレードオフ：NISA 内の<b>損失</b>は他の利益と相殺できません。課税口座なら、税金を減らせたかもしれません。', run: function (a) {
          gain(a, false); st.paint(a, G + ' loss tbl');
        }, wait: 4000 },
        { line: N.at('i', 'i1', 'i2'), say: '<b>iDeCo</b> は入れるときに優遇があります。掛金が課税所得から差し引かれるのです。月 ¥20,000 なら、税率 10% + 10% の例で税金が<b>年約 ¥48,000</b> 減ります。', run: function (a) {
          st.paint(a, 'ideco tbl');
        }, wait: 4400 },
        { line: N.at('i3'), say: '注意点：iDeCo のお金は原則<b>60歳まで引き出せません</b>。口座の手数料もかかり、受け取り時には特別な控除つきで課税されます。', run: function (a) {
          st.paint(a, 'ideco lock tbl');
        }, wait: 4200 },
        { line: N.at('k', 'k1'), say: '非課税の制度は強力ですが、ルールや上限は変わります。自分の状況について必ず<b>公式情報を確認</b>しましょう。これは一般的な教育であり、税務アドバイスではありません。', run: function (a) {
          gain(a, false); st.paint(a, G + ' tbl src moral');
        }, wait: 4000 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'allocation': {
      facts: [['資産配分', 'お金を株式・債券・現金にどう分けるか'],
        ['ドリフト', '一部が速く増えて、配分が目標からずれていくこと'],
        ['リバランス', 'お金を目標の配分に戻すこと'],
        ['バランス型ファンド', '決まった配分を保ち、自動でリバランスしてくれる1本のファンド']],
      pitfalls: ['穏やかな相場のときに、暴落では耐えられない配分を選んでしまう。',
        'リバランスしすぎて、コストと判断の回数が増える。',
        '近く使う現金も計画の一部であり、投資に回すべきではないことを忘れる。'],
      uses: ['職場の DC の配分を一度決め、毎年見直す。',
        '売る代わりに、毎月の新しいお金でずれを直す。'],
      interview: [{ q: '上昇相場ではリターンを下げることもあるのに、なぜリバランスするのですか？', a: '目的が、リスクを選んだ水準に保つことだからです。しなければポートフォリオはどんどん株式に偏り、下落が最もこたえる状態になります。' }]
    },
    'market-falls': {
      facts: [['ドローダウン', '直前の高値からの下落率（%）'],
        ['含み損', 'まだ売っておらず確定していない評価額の下落'],
        ['損失回避', '同じ額でも、損の方が得より強く感じられること'],
        ['回復の計算', 'L の損失のあと、元に戻るには L ÷ (1 − L) の上昇が必要']],
      pitfalls: ['下落後に売り、安心できるまで待つ。たいていはもっと高く買い戻すことになる。',
        '下落の最中に必要になるかもしれないお金を投資する。',
        'どの下落もすぐ回復すると思い込む。何年もかかることもある。'],
      uses: ['30%下落したときに何をするかを短い計画に書く。',
        '悪いニュースのあと全部売りたがる同僚を落ち着かせる。'],
      interview: [{ q: '友人が30%の下落後に「もっと悪くなる前に」売りたいと言います。何を聞きますか？', a: 'そのお金はいつ必要ですか？ 計画に何か変化がありましたか、それとも価格だけですか？ 長期のお金で計画が変わっていないなら、売ることで含み損が本当の損になります。' }]
    },
    'tax-accounts': {
      facts: [['20.315%', '日本の課税口座での売却益・配当への税率（2026年時点）'],
        ['特定口座', '証券会社が損益を管理し、源泉徴収ありなら税金も納める'],
        ['NISA', '売却益と配当が非課税になる口座。年間と生涯の上限がある'],
        ['iDeCo', '個人型の確定拠出年金。掛金は所得控除の対象']],
      pitfalls: ['NISA の損失で他の利益の税金を減らせると思う。',
        '60歳前に必要になるかもしれないお金を iDeCo に入れる。',
        'NISA で日本株の配当を非課税にするには、証券会社経由で受け取る（株式数比例配分方式）必要がある。設定を確認しよう。'],
      uses: ['新しい毎月の積立をどの口座から始めるか決める。',
        'よくある質問に答える：「iDeCo を始めたら、なぜ税金が減ったの？」'],
      interview: [{ q: 'iDeCo には所得控除があるのに、先に NISA を選ぶ人がいるのはなぜですか？', a: '柔軟性です。NISA のお金はいつでも引き出せますが、iDeCo は原則60歳までロックされます。住宅資金を貯めている人や予定が定まらない人は、控除より引き出しやすさを重視することがあります。' }]
    }
  });
})();
