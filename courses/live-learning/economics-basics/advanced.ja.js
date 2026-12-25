/* Economics Basics track: Advanced lessons (level 'adv').
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights its note lines, found by key
 * with N.at(...), so translated notes never break the lookup. Every step paints its full end state (paint() shows exactly
 * the listed items and draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared) and advanced.css. Every class and id starts with ecb-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- shared helpers (the same block in every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="ecb-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  /* fmt('Surplus of {0} cups', 300): one whole sentence per string, so it translates as a whole */
  var fmt = function (s) { var v = [].slice.call(arguments, 1); return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k]; }); };
  var num = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(Math.abs(n)); };
  var pct = function (n, d) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d === undefined ? 1 : d) + '%'; };
  var close = function (x, y, e) { return Math.abs(x - y) <= (e || 1e-9); };
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral ecb-moral hidden' }); };
  var sideCard = function (id, x, y, w, t) { return I(id, x, y, '', { w: w, cls: 'card ' + (t || 'gray') + ' ecb-side hidden' }); };
  var side = function (a, id, title, rows) { a.text(id, hd(title) + rows.join('')); };
  /* notes panel: pairs of [key, line]; at('k1', 'k2') -> line index (or array), so translations never break it */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('economics-basics ' + name + ': no note line ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* stage(prefix, html) -> paint(a, 'short ids'): shows exactly those items, draws exactly those wires.
   * Items or wires with class ecb-fix are always on. Every step calls it, so a jump paints the full end state. */
  var stage = function (pfx, html) {
    var items = [], wires = [], re = /id="([^"]+)" class="([^"]*)"/g, m;
    while ((m = re.exec(html))) {
      if (/\becb-fix\b/.test(m[2])) continue;
      if (/^wire\b/.test(m[2])) wires.push(m[1]); else if (/^item\b/.test(m[2])) items.push(m[1]);
    }
    return function (a, on) {
      var keep = {};
      on.split(/\s+/).filter(Boolean).forEach(function (k) {
        if (items.indexOf(pfx + k) < 0 && wires.indexOf(pfx + k) < 0) throw new Error('economics-basics: unknown stage id ' + pfx + k);
        keep[pfx + k] = 1;
      });
      var off = items.filter(function (k) { return !keep[k]; }), shown = items.filter(function (k) { return keep[k]; });
      if (off.length) a.hide(off);
      if (shown.length) a.show(shown);
      wires.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    };
  };
  /* a chart: b = { x, y, w, h, xmax, ymax }; returns pixel maps, axis html/wires and the short ids of the axes */
  var chart = function (pfx, k, b, o) {
    var X = function (v) { return b.x + v / b.xmax * b.w; }, Y = function (v) { return b.y + b.h - v / b.ymax * b.h; };
    var r1 = function (v) { return Math.round(v * 10) / 10; };
    var spans = (o.xt || []).map(function (v) { return '<span class="ecb-xt" style="left:' + r1(X(v)) + 'px;top:' + (b.y + b.h + 6) + 'px">' + (o.xf ? o.xf(v) : v) + '</span>'; })
      .concat((o.yt || []).map(function (v) { return '<span class="ecb-yt" style="left:' + (b.x - 6) + 'px;top:' + r1(Y(v)) + 'px">' + (o.yf ? o.yf(v) : v) + '</span>'; }))
      .concat(['<span class="ecb-ttl" style="left:' + (b.x + 8) + 'px;top:' + (b.y - 22) + 'px;width:' + (o.yw || 220) + 'px">' + o.yl + '</span>',
        '<span class="ecb-ttl ecb-r" style="left:' + (b.x + b.w - (o.xw || 200) + 10) + 'px;top:' + (b.y + b.h + 22) + 'px;width:' + (o.xw || 200) + 'px">' + o.xl + '</span>']);
    return {
      X: X, Y: Y, b: b,
      ax: k + 'axx ' + k + 'axy ' + k + 'axl',
      wires: wire(pfx + k + 'axx', 'M ' + b.x + ' ' + (b.y + b.h) + ' L ' + (b.x + b.w + 12) + ' ' + (b.y + b.h), { cls: 'ecb-ax' }) +
        wire(pfx + k + 'axy', 'M ' + b.x + ' ' + (b.y + b.h) + ' L ' + b.x + ' ' + (b.y - 12), { cls: 'ecb-ax' }),
      html: I(pfx + k + 'axl', 0, 0, spans.join(''), { w: 800, h: 450, cls: 'ecb-axl hidden' }),
      /* straight line through data points [[x, y], ...] */
      line: function (id, pts, cls) { return wire(pfx + id, pts.map(function (p, i) { return (i ? 'L ' : 'M ') + r1(X(p[0])) + ' ' + r1(Y(p[1])); }).join(' '), { marker: 'none', cls: cls }); },
      /* smooth curve through data points (Catmull-Rom) */
      curve: function (id, pts, cls) {
        var q = pts.map(function (p) { return [X(p[0]), Y(p[1])]; }), d = 'M ' + r1(q[0][0]) + ' ' + r1(q[0][1]);
        for (var i = 0; i < q.length - 1; i++) {
          var p0 = q[i - 1] || q[i], p1 = q[i], p2 = q[i + 1], p3 = q[i + 2] || q[i + 1];
          d += ' C ' + r1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + r1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + r1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' +
            r1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + r1(p2[0]) + ' ' + r1(p2[1]);
        }
        return wire(pfx + id, d, { marker: 'none', cls: cls });
      },
      /* dashed guides from a point down to the x axis and across to the y axis */
      guide: function (id, x, y) {
        return wire(pfx + id, 'M ' + r1(X(x)) + ' ' + r1(Y(y)) + ' L ' + r1(X(x)) + ' ' + (b.y + b.h) + ' M ' + r1(X(x)) + ' ' + r1(Y(y)) + ' L ' + b.x + ' ' + r1(Y(y)), { marker: 'none', cls: 'ecb-guide' });
      },
      dot: function (id, x, y, t) { return I(pfx + id, Math.round(X(x) - 8), Math.round(Y(y) - 8), '', { w: 16, h: 16, cls: 'ecb-dot ' + (t || 'blue') + ' hidden' }); },
      moveDot: function (a, id, x, y) { a.move(pfx + id, Math.round(X(x) - 8), Math.round(Y(y) - 8)); }
    };
  };

  var S = [];

  /* ======================= 8. Central banks and monetary policy ======================= */
  (function () {
    var p = 'ecb-h-';
    var N = notes('central-bank', [
      ['h1', '# 目標：物価の安定'],
      ['g1', '多くの中央銀行は約2%のインフレを目指す'],
      ['b1', ''],
      ['h2', '# 主な手段：政策金利'],
      ['k1', 'アオランドのインフレ5% → 銀行は2% → 3%に利上げ'],
      ['b2', ''],
      ['h3', '# 利上げはこう伝わる'],
      ['k2', 'ローン・住宅ローン・債券の金利が上がる'],
      ['k3', '借入と支出が減り、貯蓄の得が増える'],
      ['k4', '通貨が強くなりやすい → 輸入品が安くなる'],
      ['k5', '需要が冷える → 値上がりが鈍る'],
      ['k6', 'タイムラグ：効果が出切るまで1〜2年かかることが多い'],
      ['b3', ''],
      ['h4', '# 不況のとき'],
      ['s1', '利下げ。ゼロ近くでは債券を買い、期待に働きかける'],
      ['s2', '日本銀行：2016年にマイナス金利 → 2024年3月に終了'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '締めすぎれば雇用が減り、緩めすぎればインフレが定着する']
    ]);
    /* Aoland (fictional): quarterly inflation after the hike, policy rate by quarter */
    var INF = [5.0, 4.9, 4.7, 4.2, 3.6, 3.0, 2.6, 2.3, 2.1], RATE = [2, 3, 3, 3, 3, 3, 3, 2.75, 2.5], TARGET = 2;
    var falling = INF.every(function (v, k) { return !k || v <= INF[k - 1]; });
    if (INF.length !== 9 || RATE.length !== 9 || !falling || INF[8] - TARGET > 0.2 || RATE[1] - RATE[0] !== 1) throw new Error('central-bank: data');
    /* chain: [title, effect after a hike, effect after a cut, tone] */
    var CHAIN = [
      ['政策金利', '↑ 2% → 3%', '↓ 利下げ', 'purple'],
      ['ローン・債券金利', '↑ 借入が割高に', '↓ 借入が割安に', 'blue'],
      ['借入と支出', '↓ 住宅購入・投資が減る', '↑ 増える', 'amber'],
      ['モノへの需要', '↓ 冷える', '↑ 回復する', 'green'],
      ['インフレ', '↓ 2%に向けて鈍化', '↑ 2%に向けて上昇', 'red']
    ];
    var SIDE = [['通貨', '↑ 強くなる', '↓ 弱くなる', 'blue'], ['輸入物価', '↓ 安くなる', '↑ 高くなる', 'amber']];
    var NY = function (k) { return 30 + k * 72; };
    var ch = chart(p, 'c', { x: 70, y: 62, w: 350, h: 250, xmax: 8, ymax: 6 }, {
      xt: [0, 2, 4, 6, 8], yt: [0, 1, 2, 3, 4, 5, 6], yf: function (v) { return v + '%'; }, xl: '利上げ後の四半期', yl: '年率 %', xw: 220
    });
    var html = svg(
        CHAIN.slice(1).map(function (c, k) { return wire(p + 'w' + k, 'M 125 ' + (NY(k) + 52) + ' L 125 ' + (NY(k + 1) - 4), { cls: 'ecb-thin' }); }).join('') +
        wire(p + 'wb0', 'M 220 ' + (NY(0) + 26) + ' L 300 ' + (NY(1) - 4), { cls: 'ecb-thin' }) +
        wire(p + 'wb1', 'M 330 ' + (NY(1) + 52) + ' L 330 ' + (NY(2) - 4), { cls: 'ecb-thin' }) +
        wire(p + 'wb2', 'M 330 ' + (NY(2) + 52) + ' L 226 ' + (NY(4) + 20), { cls: 'ecb-thin' }) +
        ch.wires + ch.line('tgt', [[0, TARGET], [8, TARGET]], 'ecb-green ecb-ghost') +
        ch.curve('inf', INF.map(function (v, k) { return [k, v]; }), 'ecb-red') +
        wire(p + 'rate', RATE.map(function (v, k) { return (k ? 'L ' : 'M ') + ch.X(k) + ' ' + ch.Y(v) + ' L ' + ch.X(k + (k < 8 ? 1 : 0)) + ' ' + ch.Y(v); }).join(' '), { marker: 'none', cls: 'ecb-purple ecb-thin' })) +
      CHAIN.map(function (c, k) { return I(p + 'n' + k, 30, NY(k), '', { w: 190, h: 52, cls: 'ecb-node ' + c[3] + ' hidden' }); }).join('') +
      SIDE.map(function (c, k) { return I(p + 'm' + k, 250, NY(k + 1), '', { w: 160, h: 52, cls: 'ecb-node ' + c[3] + ' hidden' }); }).join('') +
      ch.html + ch.dot('d0', 0, INF[0], 'red') +
      I(p + 'tt', ch.X(5), ch.Y(TARGET) + 6, fmt('目標 {0}%', TARGET), { cls: 'ecb-lbl green hidden' }) +
      I(p + 'ti', ch.X(0) + 14, ch.Y(INF[0]) - 30, fmt('インフレ {0}%', INF[0].toFixed(1)), { cls: 'ecb-tag red hidden' }) +
      I(p + 'tr', ch.X(1.2), ch.Y(3) - 22, '政策金利', { cls: 'ecb-lbl purple hidden' }) +
      I(p + 'tl', ch.X(4.6), ch.Y(5.9), '効果はゆっくり現れる', { w: 180, cls: 'ecb-tag amber hidden' }) +
      sideCard(p + 'side', 456, 24, 326) +
      moral(p + 'moral', '金利は需要を操る：穏やかに、そして遅れて');
    var paint = stage(p, html);
    var NODES = 'n0 n1 n2 n3 n4 w0 w1 w2 w3', BR = 'm0 m1 wb0 wb1 wb2';
    /* chain text for 'up' (hike) or 'down' (cut); `on` = how many chain nodes are lit */
    var chain = function (a, mode, on, br) {
      CHAIN.forEach(function (c, k) {
        a.text(p + 'n' + k, '<b>' + c[0] + '</b><small>' + (k < on ? (mode === 'up' ? c[1] : c[2]) : '') + '</small>');
        a[k < on ? 'add' : 'rm'](p + 'n' + k, 'ecb-on'); a[k < on ? 'rm' : 'add'](p + 'n' + k, 'ecb-dim');
      });
      SIDE.forEach(function (c, k) {
        a.text(p + 'm' + k, '<b>' + c[0] + '</b><small>' + (br ? (mode === 'up' ? c[1] : c[2]) : '') + '</small>');
        a[br ? 'add' : 'rm'](p + 'm' + k, 'ecb-on');
      });
    };
    S.push({
      level: 'adv', id: 'central-bank', title: '中央銀行と金融政策', pillar: '政策', file: 'central-bank.md',
      tag: '中央銀行が動かすのは短期金利ひとつ。その効果がローン、支出、通貨を通って物価へ<b>伝わります</b>。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'g1'), say: '架空のアオランド中央銀行はインフレ<b>2%</b>を目指しています。いまの物価上昇率は年<b>5%</b>で、速すぎます。', run: function (a) {
          side(a, p + 'side', '物価の安定', [li('多くの中央銀行がインフレ約<b>2%</b>を目標にしています。日本銀行は2013年に2%の目標を導入しました。'), li('アオランドは目標を大きく上回っています。', 'ecb-no')]);
          paint(a, ch.ax + ' tgt tt d0 ti side');
        }, wait: 3800 },
        { line: N.at('h2', 'k1'), say: '主な手段は<b>政策金利</b>、つまり銀行どうしが貸し借りする短期の金利です。これを2%から<b>3%</b>に引き上げます。', run: function (a) {
          chain(a, 'up', 1, false);
          side(a, p + 'side', '政策金利', [li('中央銀行は銀行間の翌日物金利を誘導します。'), li('ほかの多くの金利はこれより上に決まります。')]);
          paint(a, NODES + ' side');
        }, wait: 3800 },
        { line: N.at('h3', 'k2'), say: '銀行はそれを反映し、<b>ローン、住宅ローン、債券利回り</b>が上がります。お金を借りるのが割高になります。', run: function (a) {
          chain(a, 'up', 2, false);
          side(a, p + 'side', 'ステップ1 · 金利', [li('変動金利のローンはすぐに金利が変わります。'), li('新しい固定金利ローンは長期金利に連動します。')]);
          paint(a, NODES + ' side');
        }, wait: 3600 },
        { line: N.at('k3'), say: '家庭は住宅や車の購入を先送りし、企業は新工場を延期します。貯蓄の得が増え、<b>支出が鈍ります</b>。', run: function (a) {
          chain(a, 'up', 3, false);
          side(a, p + 'side', 'ステップ2 · 支出', [li('月々の返済が増え、使えるお金が減ります。'), li('2%なら採算が合った計画も、3%では合わないことがあります。')]);
          paint(a, NODES + ' side');
        }, wait: 3800 },
        { line: N.at('k4'), say: '金利が上がると海外からお金が集まり、<b>通貨が強くなりやすく</b>なります。輸入品が自国通貨で安くなります。', run: function (a) {
          chain(a, 'up', 3, true);
          side(a, p + 'side', 'ステップ3 · 通貨', [li('投資家は高い金利を求めてお金を移します。'), li('通貨が強くなると、輸入燃料や食品の価格が下がります。')]);
          paint(a, NODES + ' ' + BR + ' side');
        }, wait: 3800 },
        { line: N.at('k5'), say: '支出が減り輸入品が安くなると<b>需要が冷え</b>、企業の値上げが緩やかになり、インフレが下がります。', run: function (a) {
          chain(a, 'up', 5, true);
          side(a, p + 'side', 'ステップ4 · 物価', [li('企業は値上げを価格に転嫁しにくくなります。'), li('インフレ予想が下がり、賃上げ要求も落ち着きます。')]);
          paint(a, NODES + ' ' + BR + ' side');
        }, wait: 3800 },
        { line: N.at('k6'), say: '効果はゆっくりです。アオランドのインフレは2年かけて5%から約<b>2.1%</b>へ下がります。中央銀行は今の数字ではなく<b>予測</b>に基づいて動く必要があります。', run: function (a) {
          side(a, p + 'side', '長く不確かなタイムラグ', [li(fmt('インフレ {0}% → {1}%（{2}四半期）', INF[0].toFixed(1), INF[8].toFixed(1), INF.length - 1)), li('目標に近づくと、銀行は再び利下げを始めます。')]);
          paint(a, ch.ax + ' tgt tt inf rate tr tl side');
        }, wait: 4200 },
        { line: N.at('h4', 's1', 's2'), say: '不況のときは<b>逆</b>に働きます。利下げで支出を支えます。金利がゼロに近いと、中央銀行は債券を買い、低金利を続けると約束します。', run: function (a) {
          chain(a, 'down', 5, true);
          side(a, p + 'side', '金利がゼロに達したら', [li('<b>債券の買い入れ</b>（量的緩和）と<b>フォワードガイダンス</b>。'), li('日本銀行は2016年からマイナス金利を採用し、2024年3月に終了しました。17年ぶりの利上げでした。')]);
          paint(a, NODES + ' ' + BR + ' side');
        }, wait: 4200 },
        { line: N.at('h5', 't1'), say: '上げすぎれば雇用が失われ、足りなければ高インフレが定着します。だから中央銀行はふつう日々の政治から<b>独立</b>しています。', run: function (a) {
          chain(a, 'up', 5, true);
          side(a, p + 'side', 'まとめ', [li('金利ひとつ → ローン → 支出と通貨 → 物価。'), li('効果が出るまで1〜2年かかります。'), li('現在の金利は中央銀行の公式サイトで確認しましょう。')]);
          paint(a, NODES + ' ' + BR + ' side moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 9. Trade and comparative advantage ======================= */
  (function () {
    var p = 'ecb-i-';
    var N = notes('comparative-advantage', [
      ['h1', '# 2つの国、労働時間はそれぞれ120時間'],
      ['a1', 'アオランド：米2時間、チップ4時間 · ミドリア：米6時間、チップ6時間'],
      ['a2', '絶対優位：アオランドはどちらも速い'],
      ['b1', ''],
      ['h2', '# 決め手は機会費用'],
      ['o1', 'アオランド：チップ1個＝米2 · ミドリア：チップ1個＝米1'],
      ['o2', '比較優位：ミドリア → チップ、アオランド → 米'],
      ['b2', ''],
      ['h3', '# 特化して貿易する'],
      ['s1', '世界の生産：米40＋チップ25 → 米50＋チップ25'],
      ['s2', 'チップ10と米15を交換：両国とも米が＋5'],
      ['b3', ''],
      ['h4', '# 落とし穴'],
      ['c1', '国全体は得をするが、損をする労働者や企業もいる'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', 'コストの違いがあれば、片方が全部得意でも貿易は得になる']
    ]);
    var HRS = 120;
    /* hours per unit: [rice, chips] */
    var C = [{ n: 'アオランド', h: [2, 4], t: 'blue' }, { n: 'ミドリア', h: [6, 6], t: 'green' }];
    C.forEach(function (c) { c.oc = c.h[1] / c.h[0]; });
    /* output [rice, chips] in each state */
    var make = function (c, hRice) { return [(hRice) / c.h[0], (HRS - hRice) / c.h[1]]; };
    var ST = {
      none: [make(C[0], 60), make(C[1], 60)],
      spec: [make(C[0], 100), make(C[1], 0)]
    };
    var TR = [10, 15]; /* Midoria sends 10 chips, Aoland sends 15 rice */
    ST.trade = [[ST.spec[0][0] - TR[1], ST.spec[0][1] + TR[0]], [ST.spec[1][0] + TR[1], ST.spec[1][1] - TR[0]]];
    var world = function (s) { return [s[0][0] + s[1][0], s[0][1] + s[1][1]]; };
    ['none', 'spec', 'trade'].forEach(function (k) { ST[k].push(world(ST[k])); });
    var PRICE = TR[1] / TR[0];
    if (C[0].oc !== 2 || C[1].oc !== 1 || ST.none.join() !== '30,15,10,10,40,25' || ST.spec.join() !== '50,5,0,20,50,25' ||
      ST.trade.join() !== '35,15,15,10,50,25' || !(PRICE > C[1].oc && PRICE < C[0].oc)) throw new Error('comparative-advantage: data');
    var BASE = 330, U = 2.8, GX = [40, 172, 304];
    var html = svg(wire(p + 'base', 'M 24 ' + BASE + ' L 440 ' + BASE, { marker: 'none', cls: 'ecb-ax' })) +
      I(p + 'tbl', 30, 20, '', { w: 410, cls: 'card gray ecb-side hidden' }) +
      GX.map(function (x, g) {
        return I(p + 'r' + g, x, BASE - 10, '', { w: 52, h: 10, cls: 'ecb-bar ecb-v amber hidden' }) +
          I(p + 'c' + g, x + 58, BASE - 10, '', { w: 52, h: 10, cls: 'ecb-bar ecb-v purple hidden' }) +
          I(p + 'g' + g, x - 6, BASE + 6, ['アオランド', 'ミドリア', '世界'][g], { w: 122, cls: 'ecb-cap ecb-c hidden' });
      }).join('') +
      I(p + 'key', 40, 362, '<span class="ecb-mini amber" style="width:14px"></span>米 <span class="ecb-mini purple" style="width:14px;margin-left:10px"></span>チップ', { cls: 'ecb-cap hidden' }) +
      I(p + 'gw', GX[2] - 10, 158, '', { w: 132, cls: 'ecb-tag green ecb-front hidden' }) +
      I(p + 'ga', GX[0] - 4, 158, '米 +5', { w: 112, cls: 'ecb-tag green ecb-front hidden' }) +
      I(p + 'gm', GX[1] - 4, 158, '米 +5', { w: 112, cls: 'ecb-tag green ecb-front hidden' }) +
      sideCard(p + 'side', 456, 24, 326) +
      moral(p + 'moral', '失うものが最も少ないものを作り、残りは貿易で手に入れる');
    var paint = stage(p, html);
    var BARS = 'base key r0 c0 g0 r1 c1 g1 r2 c2 g2';
    var bars = function (a, st) {
      var s = ST[st];
      [0, 1, 2].forEach(function (g) {
        [['r', s[g][0]], ['c', s[g][1]]].forEach(function (b) {
          var h = Math.max(2, Math.round(b[1] * U));
          a.move(p + b[0] + g, GX[g] + (b[0] === 'c' ? 58 : 0), BASE - h); a.css(p + b[0] + g, 'height', h + 'px');
          a.text(p + b[0] + g, b[1] ? String(b[1]) : '');
        });
      });
    };
    var table = function (a, oc, hiRow) {
      a.text(p + 'tbl', hd('1単位を作るのにかかる時間') + '<table class="ecb-tbl"><tr><th></th><th>米</th><th>チップ</th>' + (oc ? '<th>チップ1個の費用</th>' : '') + '</tr>' +
        C.map(function (c, k) {
          return '<tr class="' + (hiRow === k ? 'ecb-on' : '') + '"><td>' + c.n + '</td><td>' + c.h[0] + ' h</td><td>' + c.h[1] + ' h</td>' + (oc ? '<td>' + fmt('米 {0}', c.oc) + '</td>' : '') + '</tr>';
        }).join('') + '</table>');
    };
    S.push({
      level: 'adv', id: 'comparative-advantage', title: '貿易と比較優位', pillar: '貿易', file: 'trade.md',
      tag: '国は、作るときに失うものが<b>最も少ない</b>ものを作ることで、貿易から得をします。片方が何でも得意でもそうです。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'a1'), say: '架空の2か国にはそれぞれ<b>120時間</b>の労働時間があります。アオランドは米に2時間、チップに4時間。ミドリアはどちらも6時間かかります。', run: function (a) {
          table(a, false, -1);
          side(a, p + 'side', '前提', [li('2つの財：<b>米</b>とコンピューターの<b>チップ</b>。'), li('時間は同じでも、技術や道具が違います。')]);
          paint(a, 'tbl side');
        }, wait: 3800 },
        { line: N.at('a2'), say: 'アオランドは<b>両方</b>で速く、<b>絶対優位</b>を持っています。では、すべて自分で作り、貿易はしないほうがよいのでしょうか？', run: function (a) {
          table(a, false, 0);
          side(a, p + 'side', '絶対優位', [li('アオランド：米<b>も</b>チップも少ない時間で作れる。'), li('意外にも、それでも貿易は両国の役に立ちます。')]);
          paint(a, 'tbl side');
        }, wait: 3600 },
        { line: N.at('a1'), say: '貿易がなければ、各国は時間を半分ずつ使います。アオランドは米30とチップ15、ミドリアは10と10。世界の合計は<b>米40、チップ25</b>です。', run: function (a) {
          table(a, false, -1); bars(a, 'none');
          side(a, p + 'side', '貿易なし · それぞれ60時間ずつ', [li('アオランド：60 ÷ 2 = 米30、60 ÷ 4 = チップ15。'), li('ミドリア：60 ÷ 6 = 米10、チップ10。')]);
          paint(a, 'tbl ' + BARS + ' side');
        }, wait: 4000 },
        { line: N.at('h2', 'o1'), say: 'チップ1個を作るために、あきらめる米の量で<b>費用</b>を見ます。アオランドでは4時間＝米2、ミドリアでは6時間＝米1です。', run: function (a) {
          table(a, true, -1); bars(a, 'none');
          side(a, p + 'side', 'チップ1個の機会費用', [li(fmt('アオランド：米 {0}', C[0].oc)), li(fmt('ミドリア：米 {0}', C[1].oc), 'ecb-yes'), li('チップはミドリアで作るほうが<b>安い</b>。')]);
          paint(a, 'tbl ' + BARS + ' side');
        }, wait: 4000 },
        { line: N.at('o2'), say: 'つまりミドリアはチップに<b>比較優位</b>があり、アオランドは米に比較優位があります（米1つの費用はチップ半分だけ）。', run: function (a) {
          table(a, true, 1); bars(a, 'none');
          side(a, p + 'side', '比較優位', [li('ミドリア → <b>チップ</b>（米で測った費用が最も低い）。'), li('アオランド → <b>米</b>（米1つにつきチップ½、ミドリアでは1）。')]);
          paint(a, 'tbl ' + BARS + ' side');
        }, wait: 3800 },
        { line: N.at('h3', 's1'), say: 'ミドリアはチップだけを作ります（20個）。アオランドは米に100時間、チップに20時間。世界の生産は<b>米50、チップ25</b>になり、米が10増えます。', run: function (a) {
          table(a, true, -1); bars(a, 'spec');
          a.text(p + 'gw', fmt('米 +{0}', ST.spec[2][0] - ST.none[2][0]));
          side(a, p + 'side', '特化する', [li('アオランド：米50＋チップ5。'), li('ミドリア：米0＋チップ20。'), li('同じ時間で<b>より多く</b>生産。', 'ecb-yes')]);
          paint(a, 'tbl ' + BARS + ' gw side');
        }, wait: 4200 },
        { line: N.at('s2'), say: 'ミドリアは<b>チップ10</b>を送り、<b>米15</b>を受け取ります。チップ1個＝米1.5で、両国それぞれの費用の間の価格です。', run: function (a) {
          table(a, true, -1); bars(a, 'trade');
          if (!a.instant) a.send(p + 'c1', p + 'c0', fmt('チップ {0}', TR[0]));
          side(a, p + 'side', '貿易', [li(fmt('価格：チップ1個＝米 {0}。', PRICE)), li('アオランドは自国の費用（米2）より安く手に入れる。'), li('ミドリアは自国の費用（米1）より多く受け取る。')]);
          paint(a, 'tbl ' + BARS + ' side');
        }, wait: 4000 },
        { line: N.at('h4', 'c1'), say: 'どちらもチップの量は前と同じで、<b>米が5多く</b>なります。ただしアオランドのチップ生産者は競争にさらされます。得をするのは国全体で、全員ではありません。', run: function (a) {
          table(a, true, -1); bars(a, 'trade');
          side(a, p + 'side', '得をする人、損をする人', [li('アオランド：米35、チップ15（以前は30、15）。', 'ecb-yes'), li('ミドリア：米15、チップ10（以前は10、10）。', 'ecb-yes'), li('縮小する産業の働き手には、時間と訓練と支援が必要です。', 'ecb-no')]);
          paint(a, 'tbl ' + BARS + ' ga gm side');
        }, wait: 4200 },
        { line: N.at('h5', 't1'), say: '貿易の利益は、何でも一番であることではなく、機会費用の<b>違い</b>から生まれます。だから豊かな国も貧しい国も貿易をします。', run: function (a) {
          table(a, true, -1); bars(a, 'trade');
          side(a, p + 'side', 'まとめ', [li('絶対優位：少ない時間で作れる。'), li('比較優位：機会費用が低い。'), li('現実の貿易には輸送費、政治、リスクが加わります。')]);
          paint(a, 'tbl ' + BARS + ' ga gm side moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 10. Market failure: externalities ======================= */
  (function () {
    var p = 'ecb-j-';
    var N = notes('market-failure', [
      ['h1', '# 市場がうまくいかないとき'],
      ['m1', '他人が受けるコストや便益が価格に反映されない'],
      ['b1', ''],
      ['h2', '# 負の外部性：製紙工場'],
      ['e1', '市場：1日400パック、¥300'],
      ['e2', '排水が近隣に1パックあたり¥150の負担、支払われない'],
      ['e3', '社会的費用曲線＝供給＋¥150'],
      ['e4', '社会にとって最適：300パック、¥400'],
      ['e5', '100パック多すぎる → 1日¥7,500の損失'],
      ['b2', ''],
      ['h3', '# 解決策'],
      ['f1', '1パック¥150の税（ピグー税）→ 300パック'],
      ['f2', '規制と上限 · 排出権取引 · 補助金'],
      ['b3', ''],
      ['h4', '# ほかの市場の失敗'],
      ['o1', '公共財 · 情報の非対称性 · 市場支配力'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '抜け落ちたコストを価格に入れる']
    ]);
    var EXT = 150;
    var qd = function (P) { return 700 - P; }, qs = function (P) { return 2 * P - 200; }, qsoc = function (P) { return 2 * (P - EXT) - 200; };
    var mpc = function (Q) { return (Q + 200) / 2; }, msc = function (Q) { return mpc(Q) + EXT; };
    var EQ = [400, 300], SO = [300, 400];
    var LOSS = 0.5 * (EQ[0] - SO[0]) * (msc(EQ[0]) - EQ[1]);
    var TAXREV = EXT * SO[0], SELLER = SO[1] - EXT;
    if (qd(EQ[1]) !== EQ[0] || qs(EQ[1]) !== EQ[0] || qd(SO[1]) !== SO[0] || qsoc(SO[1]) !== SO[0] || msc(EQ[0]) !== 450 || LOSS !== 7500 || TAXREV !== 45000 || SELLER !== 250) throw new Error('market-failure: data');
    var ch = chart(p, 'c', { x: 74, y: 54, w: 330, h: 280, xmax: 800, ymax: 600 }, {
      xt: [0, 200, 400, 600, 800], yt: [0, 100, 200, 300, 400, 500, 600], yf: function (v) { return '¥' + v; }, xl: '1日あたりの紙のパック数', yl: '1パックの価格', xw: 220
    });
    var X = ch.X, Y = ch.Y;
    var tri = 'M ' + X(SO[0]) + ' ' + Y(SO[1]) + ' L ' + X(EQ[0]) + ' ' + Y(msc(EQ[0])) + ' L ' + X(EQ[0]) + ' ' + Y(EQ[1]) + ' Z';
    var html = svg(ch.wires +
        ch.line('dl', [[qd(550), 550], [qd(50), 50]], 'ecb-blue') + ch.line('sl', [[0, 100], [800, 500]], 'ecb-amber') +
        ch.line('ml', [[0, 250], [700, 600]], 'ecb-red') +
        wire(p + 'up0', 'M ' + X(200) + ' ' + Y(mpc(200)) + ' L ' + X(200) + ' ' + (Y(msc(200)) + 6), { cls: 'ecb-red ecb-thin' }) +
        wire(p + 'up1', 'M ' + X(500) + ' ' + Y(mpc(500)) + ' L ' + X(500) + ' ' + (Y(msc(500)) + 6), { cls: 'ecb-red ecb-thin' }) +
        wire(p + 'tri', tri, { marker: 'none', cls: 'ecb-area' }) +
        ch.guide('geq', EQ[0], EQ[1]) + ch.guide('gso', SO[0], SO[1])) +
      ch.html +
      I(p + 'rev', X(0), Y(SO[1]), fmt('税 ¥{0}', num(TAXREV)), { w: Math.round(X(SO[0]) - X(0)), h: Math.round(Y(SELLER) - Y(SO[1])), cls: 'ecb-rect green hidden' }) +
      I(p + 'dlab', X(qd(60)) + 6, Y(60) - 22, 'D', { cls: 'ecb-lbl blue hidden' }) +
      I(p + 'slab', X(780) - 4, Y(490) - 26, 'S', { cls: 'ecb-lbl amber hidden' }) +
      I(p + 'mlab', X(560) - 10, Y(530) - 30, '社会的費用', { cls: 'ecb-lbl red hidden' }) +
      I(p + 'ul', X(500) + 6, Y(mpc(500)) - 46, '+¥150', { cls: 'ecb-lbl red hidden' }) +
      ch.dot('eq', EQ[0], EQ[1], 'amber') + I(p + 'teq', X(EQ[0]) + 14, Y(EQ[1]) + 6, '市場：400', { cls: 'ecb-tag amber hidden' }) +
      ch.dot('so', SO[0], SO[1], 'green') + I(p + 'tso', X(SO[0]) - 130, Y(SO[1]) - 36, '最適：300', { w: 110, cls: 'ecb-tag green hidden' }) +
      I(p + 'tl', X(EQ[0]) + 14, Y(msc(EQ[0])) - 10, fmt('損失 ¥{0}/日', num(LOSS)), { cls: 'ecb-tag red hidden' }) +
      sideCard(p + 'side', 456, 24, 326) +
      moral(p + 'moral', 'コストが価格から抜け落ちると、市場は作りすぎる');
    var paint = stage(p, html);
    var BASE = ch.ax + ' dl sl dlab slab';
    S.push({
      level: 'adv', id: 'market-failure', title: '市場の失敗と外部性', pillar: '政策', file: 'externalities.md',
      tag: '取引の外にいる人にコストがかかると、市場価格は低すぎ、市場は<b>作りすぎ</b>ます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'm1', 'h2', 'e1'), say: '川沿いの製紙工場は、需要と供給が交わる<b>¥300で1日400パック</b>を売っています。ここまではふつうの市場です。', run: function (a) {
          side(a, p + 'side', 'ふつうの市場？', [li('供給は工場<b>自身</b>のコスト（パルプ、賃金、エネルギー）を示します。'), li('買い手も売り手も¥300で満足しています。')]);
          paint(a, BASE + ' eq teq geq side');
        }, wait: 3600 },
        { line: N.at('e2'), say: 'しかし排水は漁業に害を与え、町は浄化に<b>1パックあたり¥150</b>を払います。取引の当事者は誰も払いません。これが<b>外部費用</b>です。', run: function (a) {
          side(a, p + 'side', '外部性', [li('取引の<b>外</b>にいる人へのコスト（または便益）。'), li('ここでは：浄化費用、減った魚、健康リスク。'), li('工場のコストに加えて1パックあたり¥150。', 'ecb-no')]);
          paint(a, BASE + ' eq teq up0 up1 ul side');
        }, wait: 3800 },
        { line: N.at('e3'), say: 'すべての単位に¥150を足すと<b>社会的費用</b>曲線になります。各パックが社会に与える本当のコストです。', run: function (a) {
          side(a, p + 'side', '私的費用と社会的費用', [li('私的費用：工場が払う分。'), li('社会的費用＝私的費用＋<b>¥150</b>。')]);
          paint(a, BASE + ' ml mlab up0 up1 ul eq teq side');
        }, wait: 3600 },
        { line: N.at('e4'), say: '需要と社会的費用が交わるのは<b>¥400で300パック</b>。すべてのコストを数えたうえで作る価値のある量です。', run: function (a) {
          side(a, p + 'side', '社会的最適', [li(fmt('需要＝社会的費用となるのは<b>{0}パック</b>、¥{1}。', SO[0], SO[1]), 'ecb-yes'), li('害を含めても、買い手はこれらのパックにお金を払います。')]);
          paint(a, BASE + ' ml mlab so tso gso eq teq side');
        }, wait: 3800 },
        { line: N.at('e5'), say: '市場は<b>100パック作りすぎ</b>ています。追加の1パックは、買い手の評価より社会への費用が大きく、損失は<b>1日¥7,500</b>です。', run: function (a) {
          side(a, p + 'side', '死荷重（デッドウェイト・ロス）', [li('三角形：½ × 100パック × ¥150 = 1日<b>¥7,500</b>。'), li('ある集団から別の集団へ移っただけでなく、価値が失われています。', 'ecb-no')]);
          paint(a, BASE + ' ml mlab so tso eq teq tri tl side');
        }, wait: 4000 },
        { line: N.at('h3', 'f1'), say: '<b>1パック¥150の税</b>で害を価格に入れます。供給は社会的費用まで上がり、市場は自ら<b>300パック</b>を選びます。', run: function (a) {
          side(a, p + 'side', 'ピグー税', [li('買い手は¥400を払い、工場は¥250を受け取ります。'), li(fmt('税収：¥150 × {0} = 1日<b>¥{1}</b>。浄化費用をまかなえます。', SO[0], num(TAXREV)), 'ecb-yes')]);
          paint(a, BASE + ' ml mlab so tso gso rev side');
        }, wait: 4200 },
        { line: N.at('f2'), say: 'ほかの手段：排水の<b>規制</b>、汚染の総量を決める<b>排出権取引</b>、ワクチンのように外部に便益があるものへの<b>補助金</b>。', run: function (a) {
          side(a, p + 'side', '手段の選び方', [li('<b>税</b>：価格を決め、量が調整される。'), li('<b>排出権</b>：量を決め、価格が調整される。'), li('<b>規制</b>：簡単だが、全員に同じ上限。'), li('<b>補助金</b>：正の外部性に。')]);
          paint(a, BASE + ' ml mlab so tso side');
        }, wait: 4000 },
        { line: N.at('h4', 'o1'), say: '市場は<b>公共財</b>（街灯）、<b>情報の非対称性</b>（中古車）、<b>市場支配力</b>（独占）でも失敗します。', run: function (a) {
          side(a, p + 'side', 'ほかの失敗', [li('<b>公共財</b>：料金を取りにくく、作られる量が少なすぎる。'), li('<b>情報の非対称性</b>：片方だけが多くを知っている。'), li('<b>市場支配力</b>：価格が高く、生産が少ない。'), li('日本は化石燃料にCO₂の量に応じて課税しています（2012年からの温暖化対策税）。税率は公式情報で確認してください。')]);
          paint(a, BASE + ' ml mlab side');
        }, wait: 4200 },
        { line: N.at('h5', 't1'), say: '外部性があると、市場は有害なものを作りすぎ、有益なものを作らなさすぎます。良い政策は抜け落ちたコストを<b>価格に入れ</b>ます。', run: function (a) {
          side(a, p + 'side', 'まとめ', [li('社会的費用＝私的費用＋外部費用。'), li('対策：税、排出権、規制、補助金。'), li('政府も失敗します。対策のコストも比べましょう。')]);
          paint(a, BASE + ' ml mlab so tso eq teq tri side moral');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'central-bank': {
      facts: [
        ['中央銀行', '通貨を発行し、金融政策を決める（日本：日本銀行）'],
        ['政策金利', '中央銀行が誘導する短期金利。ほかの金利がそれに続く'],
        ['インフレ目標', '多くの中央銀行は約2%を目指す。日本銀行は2013年から'],
        ['量的緩和', '短期金利がゼロ近くのとき、債券などを買って長期金利を下げること'],
        ['フォワードガイダンス', '政策の見通しを市場に伝え、期待に働きかけること'],
        ['波及のタイムラグ', 'インフレへの効果が出切るまで1〜2年かかることが多い']
      ],
      pitfalls: [
        '中央銀行がすべての金利を決めると思うこと。誘導するのは1つで、残りは市場が決める。',
        '利上げが数週間で効くと期待すること。主な効果はずっと後に出る。',
        '金融政策（中央銀行、金利）と財政政策（政府、税と支出）を混同すること。'
      ],
      uses: [
        '政策変更の後、銀行は変動金利ローンの金利を見直す。',
        '金利上昇が予想されると、企業は投資計画と借入を見直す。',
        '為替トレーダーは中央銀行の発表に数分で反応する。'
      ],
      interview: [
        { q: 'インフレがすでに下がっているのに、中央銀行が利上げすることがあるのはなぜですか？', a: '政策は遅れて効くため、1〜2年先の予測に基づいて動きます。インフレが目標を上回り続けると予想されれば、引き締めを続けることがあります。' },
        { q: '利上げはふつう、その国の為替レートにどう影響しますか？', a: '金利が上がると海外のお金が集まりやすく、通貨が強くなります。それが輸入物価を下げ、インフレを抑えます。' }
      ]
    },
    'comparative-advantage': {
      facts: [
        ['絶対優位', 'ほかの生産者より少ない資源で財を作れること'],
        ['比較優位', 'ほかの生産者より低い機会費用で財を作れること'],
        ['交易条件', '財を交換する比率。両方が得をするには、双方の費用の間に入る必要がある'],
        ['特化', '比較優位のある財に資源を集中すること'],
        ['リカード（1817年）', 'デヴィッド・リカードがイギリスとポルトガルの例で比較優位を示した'],
        ['関税', '輸入品にかかる税。一部の生産者を守るが、買い手の価格は上がる']
      ],
      pitfalls: [
        '何でも得意な国は貿易で得をしないと思うこと。',
        '国内で誰が損をするかを無視すること。産業が縮むと地域全体が打撃を受けることがある。',
        '輸送費、貿易障壁、サプライチェーンのリスクを忘れること。利益が小さくなる。'
      ],
      uses: [
        'シニアエンジニアは、自分のほうが速くても簡単な作業を任せる。難しい問題に使う時間のほうが価値が高いから。',
        '国は比較的安く作れるものを輸出し、残りを輸入する。',
        '企業は、ほかの会社の機会費用が低い仕事を外注する。'
      ],
      interview: [
        { q: '弁護士はアシスタントより速くタイプできます。自分でタイプすべきですか？', a: 'ふつうはしません。彼女の機会費用（報酬が出る法律業務）はずっと高いので、タイプの比較優位はアシスタントにあります。' },
        { q: 'なぜ経済学者は、貿易で両国とも豊かになれると言うのですか？', a: '比較優位に従って特化すると総生産が増えます。双方の費用の間の価格で交換すれば、どちらも単独より多く消費できます。' }
      ]
    },
    'market-failure': {
      facts: [
        ['外部性', '取引の外にいる人へのコストや便益で、価格に含まれないもの'],
        ['社会的費用', '私的費用＋外部費用'],
        ['死荷重（デッドウェイト・ロス）', '量が効率的な水準でないために失われる価値'],
        ['ピグー税', '1単位あたりの外部費用と同じ額の税。A・C・ピグーにちなむ'],
        ['キャップ・アンド・トレード', '汚染の総量に上限を設け、企業が売買できる排出枠を配る仕組み'],
        ['公共財', '非競合性と非排除性を持つ（街灯、防衛）。市場では作られる量が少なすぎる']
      ],
      pitfalls: [
        '汚染があれば市場の失敗だと思うこと。目標はゼロではなく適切な量。',
        '外部費用を測らずに税を決めること。高すぎても低すぎても価値が失われる。',
        '政府の介入は必ず役立つと思うこと。規則の設計が悪かったり、利害関係者に左右されたりする。'
      ],
      uses: [
        '多くの国や地域の炭素税や排出量取引制度。',
        '混雑する都心に車で入るときの渋滞課金。',
        '買い手以外の人にも利益があるワクチン接種や研究への補助金。'
      ],
      interview: [
        { q: '汚染に対する税とキャップ・アンド・トレードの違いは何ですか？', a: '税は汚染の価格を決め、量が調整されます。キャップ・アンド・トレードは量を決め、排出枠の価格が調整されます。' },
        { q: '正の外部性の例を挙げてください。', a: 'ワクチン接種：ほかの人も守るため、支援がないと社会にとって最適な量より少なくしか受けられません。' }
      ]
    }
  });
})();
