/* Economics Basics track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights its note lines, found by key
 * with N.at(...), so translated notes never break the lookup. Every step paints its full end state (paint() shows exactly
 * the listed items and draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared) and core.css. Every class and id starts with ecb-. */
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

  /* ======================= 1. Scarcity, choice and opportunity cost ======================= */
  (function () {
    var p = 'ecb-a-';
    var N = notes('scarcity-choice', [
      ['h1', '# 希少性'],
      ['s1', '欲しいものに限りはないが、資源には限りがある'],
      ['s2', '資源：人、時間、土地、機械、お金'],
      ['b1', ''],
      ['h2', '# 選択と機会費用'],
      ['c1', 'どんな選択も何かをあきらめる'],
      ['c2', '機会費用＝あきらめた最善の選択肢'],
      ['c3', 'ホシ工房：自転車20 → 40台でスクーター10台を失う'],
      ['b2', ''],
      ['h3', '# 生産可能性フロンティア（PPF）'],
      ['p1', '1つの工房が作れる最善の組み合わせすべて'],
      ['p2', '曲線の内側：人や機械が遊んでいる'],
      ['p3', '外側：今の資源では不可能'],
      ['p4', '外側にふくらむ：自転車を増やすほど失うスクーターが増える'],
      ['b3', ''],
      ['h4', '# 成長'],
      ['g1', '人手、技能、より良い道具が曲線を外へ押し出す'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', 'タダのものはない：あきらめるものを数えよう']
    ]);
    /* Hoshi Works (fictional): best mixes per month, [bikes, scooters] */
    var PPF = [[0, 100], [20, 95], [40, 85], [60, 65], [80, 35], [100, 0]];
    var OC = PPF.slice(1).map(function (q, k) { return PPF[k][1] - q[1]; });
    var GROW = 1.2, PPF2 = PPF.map(function (q) { return [q[0] * GROW, q[1] * GROW]; });
    var B = [40, 50], C = [70, 70];
    /* C sits outside today's curve (between 60 and 80 bikes) but inside the grown one */
    var onCurve = function (pts, x) { for (var k = 1; k < pts.length; k++) if (x <= pts[k][0]) { var t = (x - pts[k - 1][0]) / (pts[k][0] - pts[k - 1][0]); return pts[k - 1][1] + t * (pts[k][1] - pts[k - 1][1]); } return 0; };
    if (OC.join() !== '5,10,20,30,35' || OC[1] !== 10 || onCurve(PPF, C[0]) >= C[1] || onCurve(PPF2, C[0]) <= C[1] || onCurve(PPF, B[0]) <= B[1]) throw new Error('scarcity-choice: data');
    var ch = chart(p, 'c', { x: 74, y: 54, w: 330, h: 280, xmax: 120, ymax: 130 }, {
      xt: [0, 20, 40, 60, 80, 100, 120], yt: [0, 25, 50, 75, 100, 125], xl: '月あたりの自転車', yl: '月あたりのスクーター'
    });
    var X = ch.X, Y = ch.Y;
    var stairs = 'M ' + X(0) + ' ' + Y(100) + PPF.slice(1).map(function (q, k) { return ' L ' + X(q[0]) + ' ' + Y(PPF[k][1]) + ' L ' + X(q[0]) + ' ' + Y(q[1]); }).join('');
    var html = svg(ch.wires + ch.curve('ppf', PPF, 'ecb-blue') + ch.curve('ppf2', PPF2, 'ecb-green') +
        wire(p + 'stairs', stairs, { marker: 'none', cls: 'ecb-amber ecb-thin' }) +
        wire(p + 'ocw', 'M ' + X(20) + ' ' + Y(95) + ' L ' + X(40) + ' ' + Y(95) + ' L ' + X(40) + ' ' + (Y(85) - 4), { cls: 'ecb-red ecb-thin' })) +
      ch.html +
      PPF.map(function (q, k) { return ch.dot('q' + k, q[0], q[1], 'blue'); }).join('') +
      OC.map(function (d, k) { return I(p + 'sd' + k, Math.round(X(PPF[k + 1][0]) + 5), Math.round((Y(PPF[k][1]) + Y(PPF[k + 1][1])) / 2 - 7), '−' + d, { cls: 'ecb-lbl amber hidden' }); }).join('') +
      I(p + 'te0', X(0) + 14, Y(100) - 30, 'すべてスクーター：100', { cls: 'ecb-tag blue hidden' }) +
      I(p + 'te1', X(100) - 60, Y(0) - 40, 'すべて自転車：100', { cls: 'ecb-tag blue hidden' }) +
      I(p + 'ocl', X(40) + 10, Y(95) - 34, 'スクーター10台を失う', { cls: 'ecb-tag red hidden' }) +
      ch.dot('ptb', B[0], B[1], 'gray') + I(p + 'tgb', X(B[0]) + 16, Y(B[1]) - 12, 'B · 遊んでいる人手', { cls: 'ecb-tag gray hidden' }) +
      ch.dot('ptc', C[0], C[1], 'red') + I(p + 'tgc', X(C[0]) + 16, Y(C[1]) - 40, 'C · まだ不可能', { w: 126, cls: 'ecb-tag red hidden' }) +
      I(p + 'wants', 30, 50, hd('欲しいもの · 限りなし') + '<div class="row">' +
        ['新しいスマホ', '旅行', '広い部屋', '自由な時間', 'きれいな空気', 'より良い学校', '新しい自転車', '電車の増便'].map(function (w, k) {
          return '<span class="chip ' + ['blue', 'purple', 'green', 'amber'][k % 4] + '">' + w + '</span>';
        }).join('') + '</div>', { w: 400, cls: 'card blue hidden' }) +
      I(p + 'res', 30, 236, hd('資源 · 限りあり') +
        '<div class="field"><i>ホシ工房の人員</i><b>40人</b></div>' +
        '<div class="field"><i>工房</i><b>1棟</b></div>' +
        '<div class="field"><i>時間</i><b>1か月</b></div>', { w: 400, cls: 'card amber hidden' }) +
      sideCard(p + 'side', 456, 24, 326) +
      moral(p + 'moral', 'どんな選択にもコストがある：あきらめた最善の選択肢');
    var paint = stage(p, html);
    var AX = ch.ax;
    var Q = 'q0 q1 q2 q3 q4 q5';
    var cTone = function (a, grown) {
      tone(a, [p + 'ptc', p + 'tgc'], grown ? 'green' : 'red');
      a.text(p + 'tgc', grown ? 'C · 今は可能' : 'C · まだ不可能');
    };
    S.push({
      level: 'core', id: 'scarcity-choice', title: '希少性、選択、機会費用', pillar: '希少性', file: 'scarcity.md',
      tag: '資源には限りがあるので、どんな選択にもコストがあります。それは<b>あきらめた最善の選択肢</b>です。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 's1', 's2'), say: '<b>希少性</b>：欲しいものに限りはありませんが、人、時間、土地、機械には限りがあります。だから経済学があるのです。', run: function (a) {
          side(a, p + 'side', '希少性', [li('私たちはいつも作れる以上に<b>多く</b>を欲しがります。'), li('だから、持っているものの使い方を<b>選ぶ</b>必要があります。'), li('経済学はその選択を研究します。')]);
          cTone(a, false);
          paint(a, 'wants res side');
        }, wait: 3600 },
        { line: N.at('h2', 'c1'), say: 'ホシ工房には1か月、40人の働き手がいます。<b>自転車100台</b>か<b>スクーター100台</b>、あるいはその組み合わせを作れます。<b>選ぶ</b>必要があります。', run: function (a) {
          side(a, p + 'side', 'ホシ工房 · 1か月', [li('全員でスクーター：<b>スクーター100台</b>、自転車0台。'), li('全員で自転車：<b>自転車100台</b>、スクーター0台。'), li('その間はすべて<b>選択</b>です。')]);
          cTone(a, false);
          paint(a, AX + ' q0 q5 te0 te1 side');
        }, wait: 3600 },
        { line: N.at('h3', 'p1'), say: '最善の組み合わせを結ぶと<b>生産可能性フロンティア</b>（PPF）になります。工房が作れるものの限界線です。', run: function (a) {
          side(a, p + 'side', 'PPF', [li('各点は<b>最善の組み合わせ</b>：遊んでいる人も無駄もありません。'), li(PPF.map(function (q) { return q[0] + '/' + q[1]; }).join(' · ')), li('月あたりの自転車 / スクーター')]);
          cTone(a, false);
          paint(a, AX + ' ppf ' + Q + ' side');
        }, wait: 3800 },
        { line: N.at('c2', 'c3'), say: '自転車を20台から40台にすると、スクーターは95 → 85台。その20台の<b>機会費用</b>は<b>スクーター10台</b>です。', run: function (a) {
          side(a, p + 'side', '機会費用', [li('<b>あきらめた最善の選択肢</b>の価値。'), li(fmt('自転車20 → 40台：スクーターは{0} → {1}台に減る。', PPF[1][1], PPF[2][1])), li(fmt('自転車20台追加の費用＝<b>スクーター{0}台</b>。', OC[1]), 'ecb-hi')]);
          cTone(a, false);
          paint(a, AX + ' ppf q1 q2 ocw ocl side');
        }, wait: 3800 },
        { line: N.at('p4'), say: '自転車を20台増やすごとに、失うスクーターは<b>増えます</b>。5、10、20、30、そして35台。スクーターが得意な人ほど後に移るので、曲線は外側にふくらみます。', run: function (a) {
          side(a, p + 'side', '増えていく機会費用', OC.map(function (d, k) {
            return li('<span class="ecb-mini amber" style="width:' + d * 4 + 'px"></span>' + fmt('自転車 {0} → {1}台：スクーター −{2}台', PPF[k][0], PPF[k + 1][0], d));
          }));
          cTone(a, false);
          paint(a, AX + ' ppf stairs ' + Q + ' sd0 sd1 sd2 sd3 sd4 side');
        }, wait: 4200 },
        { line: N.at('p2'), say: '点<b>B</b>（自転車40台、スクーター50台）は曲線の<b>内側</b>です。人や機械が遊んでいて、何も失わずにもっと作れます。', run: function (a) {
          side(a, p + 'side', '曲線の内側', [li('<b>B</b>：自転車40台＋スクーター50台。'), li('曲線上なら、自転車40台でスクーター<b>85</b>台が作れる。'), li('スクーター35台分が遊びで失われている。トレードオフではなく<b>無駄</b>。', 'ecb-no')]);
          cTone(a, false);
          paint(a, AX + ' ppf ' + Q + ' ptb tgb side');
        }, wait: 3800 },
        { line: N.at('p3'), say: '点<b>C</b>（自転車70台、スクーター70台）は曲線の<b>外側</b>です。今の人手と道具では作れません。', run: function (a) {
          side(a, p + 'side', '曲線の外側', [li('<b>C</b>：自転車70台＋スクーター70台。'), li('自転車70台なら、スクーターは約<b>50</b>台まで。'), li('Cを望んでも可能にはならない。', 'ecb-no')]);
          cTone(a, false);
          paint(a, AX + ' ppf ' + Q + ' ptb tgb ptc tgc side');
        }, wait: 3800 },
        { line: N.at('h4', 'g1'), say: 'チームを訓練したり、より良い道具を買ったりすると、曲線全体が<b>外側</b>へ動きます（ここでは20%）。今やCは可能です。これが<b>経済成長</b>です。', run: function (a) {
          side(a, p + 'side', '成長', [li('人手、技能、機械が増える：生産<b>+20%</b>。'), li('PPFが<b>外側</b>へ移動する。'), li('Cは新しい曲線の内側に入った。', 'ecb-yes')]);
          cTone(a, true);
          paint(a, AX + ' ppf ppf2 ptb tgb ptc tgc side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: '希少性は選択を迫り、どんな選択にも<b>機会費用</b>があります。良い判断は、得るものだけでなく失うものも数えます。', run: function (a) {
          side(a, p + 'side', 'まとめ', [li('希少性 → 選択 → 機会費用。'), li('曲線上＝効率的、内側＝無駄、外側＝まだ不可能。'), li('成長は曲線を外へ動かす。')]);
          cTone(a, true);
          paint(a, AX + ' ppf ppf2 ' + Q + ' side moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Supply, demand and equilibrium ======================= */
  /* Iced coffee in a small town (fictional): Qd = 700 − P, Qs = 2P − 200 (P in yen, Q in cups per day) */
  var qd = function (P) { return 700 - P; }, qs = function (P) { return 2 * P - 200; };
  var EQ_P = 300, EQ_Q = 400;
  if (qd(EQ_P) !== EQ_Q || qs(EQ_P) !== EQ_Q) throw new Error('supply-demand: equilibrium');
  var marketChart = function (p) {
    return chart(p, 'c', { x: 74, y: 54, w: 330, h: 280, xmax: 800, ymax: 600 }, {
      xt: [0, 200, 400, 600, 800], yt: [0, 100, 200, 300, 400, 500, 600], yf: function (v) { return '¥' + v; },
      xl: '1日あたりの杯数', yl: '1杯の価格'
    });
  };
  (function () {
    var p = 'ecb-b-';
    var N = notes('supply-demand', [
      ['h1', '# 需要：各価格で買い手が欲しい量'],
      ['d1', '価格↑ → 需要量↓（需要の法則）'],
      ['b1', ''],
      ['h2', '# 供給：各価格で売り手が出す量'],
      ['s1', '価格↑ → 供給量↑'],
      ['b2', ''],
      ['h3', '# 均衡'],
      ['e1', '2つが交わる点：¥300、1日400杯'],
      ['b3', ''],
      ['h4', '# 不均衡'],
      ['o1', '価格が高すぎる → 売れ残り → 価格が下がる'],
      ['o2', '価格が安すぎる → 品不足 → 価格が上がる'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '価格は買い手と売り手をつり合わせるシグナル']
    ]);
    var PR = [500, 400, 300, 200];
    var ch = marketChart(p), X = ch.X, Y = ch.Y;
    var html = svg(ch.wires + ch.line('dl', [[qd(550), 550], [qd(50), 50]], 'ecb-blue') + ch.line('sl', [[0, 100], [800, 500]], 'ecb-amber') +
        ch.guide('geq', EQ_Q, EQ_P)) +
      ch.html +
      PR.map(function (P, k) { return ch.dot('d' + k, qd(P), P, 'blue') + ch.dot('s' + k, qs(P), P, 'amber'); }).join('') +
      I(p + 'dlab', X(qd(60)) + 6, Y(60) - 22, 'D', { cls: 'ecb-lbl blue hidden' }) +
      I(p + 'slab', X(780) - 4, Y(490) - 26, 'S', { cls: 'ecb-lbl amber hidden' }) +
      ch.dot('eq', EQ_Q, EQ_P, 'green') + I(p + 'teq', X(EQ_Q) + 14, Y(EQ_P) + 8, '¥300 · 400杯', { cls: 'ecb-tag green hidden' }) +
      I(p + 'pl', ch.b.x, 0, '', { w: 10, h: 2, cls: 'ecb-pline red hidden' }) +
      I(p + 'gap', 0, 0, '', { w: 10, h: 12, cls: 'ecb-gap red hidden' }) +
      I(p + 'tgap', 0, 0, '', { w: 168, cls: 'ecb-tag red hidden' }) +
      I(p + 'push', ch.b.x + 6, 0, '', { w: 30, cls: 'ecb-arrow red hidden' }) +
      sideCard(p + 'side', 456, 24, 326) +
      moral(p + 'moral', '買い手と売り手が合意するまで価格は動く');
    var paint = stage(p, html);
    var AX = ch.ax;
    /* paint a price line at P with the gap between demand and supply */
    var gapAt = function (a, P) {
      var d = qd(P), s = qs(P), lo = Math.min(d, s), hi = Math.max(d, s), y = Y(P);
      a.move(p + 'pl', ch.b.x, Math.round(y - 1)); a.css(p + 'pl', 'width', Math.round(X(hi) - ch.b.x) + 'px');
      a.move(p + 'gap', Math.round(X(lo)), Math.round(y - 6)); a.css(p + 'gap', 'width', Math.round(X(hi) - X(lo)) + 'px');
      a.move(p + 'tgap', Math.round((X(lo) + X(hi)) / 2 - 84), Math.round(P > EQ_P ? y - 40 : y + 12));
      a.text(p + 'tgap', s > d ? fmt('売れ残り：{0}杯', s - d) : fmt('品不足：{0}杯', d - s));
      a.move(p + 'push', ch.b.x + 6, Math.round(P > EQ_P ? y + 6 : y - 30));
      a.text(p + 'push', P > EQ_P ? '↓' : '↑');
    };
    var table = function (sup) {
      return '<table class="ecb-tbl"><tr><th>価格</th><th>需要</th>' + (sup ? '<th>供給</th>' : '') + '</tr>' +
        PR.map(function (P) { return '<tr><td>¥' + P + '</td><td>' + qd(P) + '</td>' + (sup ? '<td>' + qs(P) + '</td>' : '') + '</tr>'; }).join('') + '</table>';
    };
    var D4 = 'd0 d1 d2 d3', S4 = 's0 s1 s2 s3', LINES = 'dl sl dlab slab';
    S.push({
      level: 'core', id: 'supply-demand', title: '需要、供給、均衡', pillar: '市場', file: 'market.md',
      tag: '価格が上がると買い手は減らし、売り手は増やします。価格は両者が<b>出会う</b>ところに落ち着きます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1'), say: '<b>需要</b>は、町の買い手が各価格で何杯欲しいかを示します。¥500なら200杯、¥200なら500杯です。', run: function (a) {
          side(a, p + 'side', 'アイスコーヒー · 需要', [table(false), li('1日の杯数、町の全カフェ合計')]);
          paint(a, AX + ' ' + D4 + ' side');
        }, wait: 3600 },
        { line: N.at('d1'), say: '点を結ぶと<b>需要曲線</b>になります。右下がりで、価格が高いほど欲しい杯数は<b>減ります</b>。', run: function (a) {
          side(a, p + 'side', '需要の法則', [li('価格↑ → 需要量↓。'), li('紅茶に替えたり、家でいれたり、やめたりする人がいる。')]);
          paint(a, AX + ' ' + D4 + ' dl dlab side');
        }, wait: 3600 },
        { line: N.at('h2', 's1'), say: '<b>供給</b>は右上がりです。価格が高いとカフェは営業時間を延ばし、<b>より多く</b>売ります。1杯あたりの稼ぎが増えるからです。', run: function (a) {
          side(a, p + 'side', '供給', [table(true), li('価格↑ → 供給量↑。')]);
          paint(a, AX + ' ' + D4 + ' ' + S4 + ' ' + LINES + ' side');
        }, wait: 3800 },
        { line: N.at('h3', 'e1'), say: '2つの曲線は<b>¥300、400杯</b>で交わります。これが<b>均衡</b>です。¥300で欲しい人は全員買えます。', run: function (a) {
          side(a, p + 'side', '均衡', [li(fmt('¥{0}のとき：需要{1}＝供給{2}。', EQ_P, qd(EQ_P), qs(EQ_P)), 'ecb-yes'), li('行列も売れ残りもない。'), li('誰にも価格を変える理由がない。')]);
          paint(a, AX + ' ' + LINES + ' eq teq geq side');
        }, wait: 3800 },
        { line: N.at('h4', 'o1'), say: '<b>¥400</b>では買い手は300杯、カフェは600杯作ります。300杯の<b>売れ残り</b>が出ます。', run: function (a) {
          gapAt(a, 400);
          side(a, p + 'side', '価格が高すぎる', [li(fmt('¥400のとき：需要{0}、供給{1}。', qd(400), qs(400))), li(fmt('1日{0}杯の<b>売れ残り</b>。', qs(400) - qd(400)), 'ecb-no')]);
          paint(a, AX + ' ' + LINES + ' pl gap tgap side');
        }, wait: 3800 },
        { line: N.at('o1'), say: '売れ残りをなくすため、カフェは値下げします。¥350では売れ残りは150杯に減り、価格は¥300に向かって下がり続けます。', run: function (a) {
          gapAt(a, 350);
          side(a, p + 'side', '売れ残り → 価格が下がる', [li('カフェは割引し、作る量を減らす。'), li(fmt('¥350のとき：需要{0}、供給{1}。', qd(350), qs(350))), li(fmt('差：{0}杯、縮小中。', qs(350) - qd(350)))]);
          paint(a, AX + ' ' + LINES + ' pl gap tgap push side');
        }, wait: 3800 },
        { line: N.at('o2'), say: '<b>¥200</b>では買い手は500杯欲しいのに、カフェは200杯しか作りません。300杯の<b>品不足</b>で長い行列ができます。', run: function (a) {
          gapAt(a, 200);
          side(a, p + 'side', '価格が安すぎる', [li(fmt('¥200のとき：需要{0}、供給{1}。', qd(200), qs(200))), li(fmt('1日{0}杯の<b>品不足</b>。', qd(200) - qs(200)), 'ecb-no')]);
          paint(a, AX + ' ' + LINES + ' pl gap tgap side');
        }, wait: 3800 },
        { line: N.at('o2'), say: '店の外まで行列ができれば、カフェは値上げしてもっと作れます。¥250では不足は150杯で、価格は¥300に向かって上がります。', run: function (a) {
          gapAt(a, 250);
          side(a, p + 'side', '品不足 → 価格が上がる', [li('売り手は値上げし、作る量を増やす。'), li(fmt('¥250のとき：需要{0}、供給{1}。', qd(250), qs(250))), li(fmt('差：{0}杯、縮小中。', qd(250) - qs(250)))]);
          paint(a, AX + ' ' + LINES + ' pl gap tgap push side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: '売れ残りは価格を下げ、品不足は価格を上げます。こうして市場は<b>均衡</b>に落ち着きます。価格がシグナルです。', run: function (a) {
          side(a, p + 'side', 'まとめ', [li('需要は右下がり、供給は右上がり。'), li('売れ残り → 価格↓。品不足 → 価格↑。'), li('¥300は誰かが決めたのではなく、市場が見つけた。')]);
          paint(a, AX + ' ' + LINES + ' eq teq geq side moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Shifts: when the curves move ======================= */
  (function () {
    var p = 'ecb-c-';
    var N = notes('demand-shifts', [
      ['h1', '# 曲線に沿った移動'],
      ['m1', 'その財自身の価格だけが変化 → 曲線に沿って動く'],
      ['b1', ''],
      ['h2', '# 需要がシフトするのは…'],
      ['d1', '所得、好み、天気、関連する財の価格、'],
      ['d2', '買い手の数、予想が変わったとき'],
      ['d3', '猛暑：どの価格でも+150杯 → ¥350、500杯'],
      ['b2', ''],
      ['h3', '# 供給がシフトするのは…'],
      ['s1', 'コスト、技術、売り手の数、天候が変わったとき'],
      ['s2', '豆の価格上昇：−150杯 → ¥350、350杯'],
      ['b3', ''],
      ['h4', '# 両方同時'],
      ['x1', '価格は必ず上がる。量は変化の大きさしだい'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', 'まず問う：どの曲線が、どちらへ動いた？']
    ]);
    var qd2 = function (P) { return 850 - P; }, qs2 = function (P) { return 2 * P - 350; };
    var E0 = [400, 300], ED = [500, 350], ES = [350, 350], EB = [450, 400];
    if (qd2(ED[1]) !== ED[0] || qs(ED[1]) !== ED[0] || qd(ES[1]) !== ES[0] || qs2(ES[1]) !== ES[0] || qd2(EB[1]) !== EB[0] || qs2(EB[1]) !== EB[0]) throw new Error('demand-shifts: data');
    var ch = marketChart(p), X = ch.X, Y = ch.Y;
    var html = svg(ch.wires +
        ch.line('dl', [[qd(550), 550], [qd(50), 50]], 'ecb-blue') + ch.line('sl', [[0, 100], [800, 500]], 'ecb-amber') +
        ch.line('dl2', [[qd2(560), 560], [qd2(50), 50]], 'ecb-purple') + ch.line('sl2', [[0, 175], [700, 525]], 'ecb-red') +
        ch.line('dg2', [[qd2(560), 560], [qd2(50), 50]], 'ecb-purple ecb-ghost') + ch.line('sg2', [[0, 175], [700, 525]], 'ecb-red ecb-ghost') +
        wire(p + 'dshw', 'M ' + X(qd(450)) + ' ' + Y(450) + ' L ' + (X(qd2(450)) - 6) + ' ' + Y(450), { cls: 'ecb-purple ecb-thin' }) +
        wire(p + 'sshw', 'M ' + X(qs(450)) + ' ' + Y(450) + ' L ' + (X(qs2(450)) + 6) + ' ' + Y(450), { cls: 'ecb-red ecb-thin' }) +
        wire(p + 'mvw', 'M ' + (X(E0[0]) - 6) + ' ' + (Y(E0[1]) - 6) + ' L ' + (X(300) + 8) + ' ' + (Y(400) + 8), { cls: 'ecb-blue ecb-thin' }) +
        ch.guide('gdd', ED[0], ED[1]) + ch.guide('gds', ES[0], ES[1]) + ch.guide('gdb', EB[0], EB[1])) +
      ch.html +
      I(p + 'dlab', X(qd(60)) + 6, Y(60) - 22, 'D', { cls: 'ecb-lbl blue hidden' }) +
      I(p + 'slab', X(780) - 4, Y(490) - 26, 'S', { cls: 'ecb-lbl amber hidden' }) +
      I(p + 'dlab2', X(qd2(60)) - 10, Y(60) - 24, 'D2', { cls: 'ecb-lbl purple hidden' }) +
      I(p + 'slab2', X(690) - 14, Y(520) - 26, 'S2', { cls: 'ecb-lbl red hidden' }) +
      ch.dot('eq', E0[0], E0[1], 'green') + ch.dot('mv', 300, 400, 'blue') +
      I(p + 'tmv', X(300) - 124, Y(400) - 34, '¥400なら：300杯', { cls: 'ecb-tag blue hidden' }) +
      ch.dot('eqd', ED[0], ED[1], 'purple') + I(p + 'tgd', X(ED[0]) + 14, Y(ED[1]) - 6, '¥350 · 500', { cls: 'ecb-tag purple hidden' }) +
      ch.dot('eqs', ES[0], ES[1], 'red') + I(p + 'tgs', X(ES[0]) - 104, Y(ES[1]) - 34, '¥350 · 350', { cls: 'ecb-tag red hidden' }) +
      ch.dot('eqb', EB[0], EB[1], 'purple') + I(p + 'tgb', X(EB[0]) + 14, Y(EB[1]) - 6, '¥400 · 450', { cls: 'ecb-tag purple hidden' }) +
      sideCard(p + 'side', 456, 24, 326) +
      moral(p + 'moral', 'どの曲線が、どちらへ動いた？ そして新しい交点を読む');
    var paint = stage(p, html);
    var AX = ch.ax, BASE = AX + ' dl sl dlab slab';
    var eqTone = function (a, faded) { tone(a, p + 'eq', faded ? 'gray' : 'green'); };
    S.push({
      level: 'core', id: 'demand-shifts', title: 'シフト：曲線が動くとき', pillar: '市場', file: 'shifts.md',
      tag: '価格の変化は曲線<b>に沿って</b>動き、それ以外の変化は曲線全体を<b>シフト</b>させます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'm1'), say: '価格だけが変わると、買い手は同じ需要曲線<b>に沿って動きます</b>。¥400なら400杯ではなく300杯を求めます。', run: function (a) {
          eqTone(a, false);
          side(a, p + 'side', '曲線に沿った移動', [li('原因：コーヒー<b>自身の価格</b>。'), li('¥300 → ¥400：400 → 300杯。'), li('同じ曲線、新しい点。')]);
          paint(a, BASE + ' eq mv mvw tmv side');
        }, wait: 3600 },
        { line: N.at('h2', 'd1', 'd2'), say: '買い手の欲しい量を変えるほかの要因は、曲線全体を<b>シフト</b>させます。所得、好み、天気、ほかの価格、予想などです。', run: function (a) {
          eqTone(a, false);
          side(a, p + 'side', '需要のシフト要因', [li('<b>所得</b>増 → たいていの財の需要が増える。'), li('<b>代替財</b>（紅茶）が値上がり → コーヒーが増える。'), li('<b>補完財</b>（ペストリー）が値上がり → コーヒーが減る。'), li('<b>好み、天気、予想</b>、買い手の増加。')]);
          paint(a, BASE + ' eq dg2 dshw side');
        }, wait: 4000 },
        { line: N.at('d3'), say: '<b>猛暑</b>：どの価格でも買い手は150杯多く欲しがります。需要は右へシフトし、新しい交点は<b>¥350、500杯</b>です。', run: function (a) {
          eqTone(a, true);
          side(a, p + 'side', '需要が右へシフト', [li('D → D2：各価格で+150杯。'), li(fmt('価格 ¥{0} → <b>¥{1}</b>', E0[1], ED[1]), 'ecb-hi'), li(fmt('杯数 {0} → <b>{1}</b>', E0[0], ED[0]), 'ecb-hi')]);
          paint(a, BASE + ' eq dl2 dlab2 eqd tgd gdd side');
        }, wait: 3800 },
        { line: N.at('d3'), say: '需要が増えると価格と量が<b>両方</b>上がります。需要が減る（寒くて雨の週）と、両方下がります。', run: function (a) {
          eqTone(a, true);
          side(a, p + 'side', '結果の読み方', [li('需要↑ → 価格↑、量↑。', 'ecb-yes'), li('需要↓ → 価格↓、量↓。'), li('変わったのは売り手ではなく買い手。')]);
          paint(a, BASE + ' eq dl2 dlab2 eqd tgd gdd side');
        }, wait: 3600 },
        { line: N.at('h3', 's1'), say: '<b>供給</b>は売るためのコストが変わるとシフトします。材料、賃金、エネルギー、新しい機械、カフェの数などです。', run: function (a) {
          eqTone(a, false);
          side(a, p + 'side', '供給のシフト要因', [li('<b>投入コスト</b>増 → 供給は左へ。'), li('<b>技術の進歩</b> → 右へ。'), li('<b>売り手の増加</b> → 右へ。'), li('作物の<b>不作</b> → 左へ。')]);
          paint(a, BASE + ' eq sg2 sshw side');
        }, wait: 3800 },
        { line: N.at('s2'), say: 'コーヒー豆が値上がりし、カフェはどの価格でも150杯少なく出します。供給は左へシフトし、新しい交点は<b>¥350、350杯</b>です。', run: function (a) {
          eqTone(a, true);
          side(a, p + 'side', '供給が左へシフト', [li('S → S2：各価格で−150杯。'), li(fmt('価格 ¥{0} → <b>¥{1}</b>', E0[1], ES[1]), 'ecb-hi'), li(fmt('杯数 {0} → <b>{1}</b>', E0[0], ES[0]), 'ecb-no')]);
          paint(a, BASE + ' eq sl2 slab2 eqs tgs gds side');
        }, wait: 3800 },
        { line: N.at('h4', 'x1'), say: '猛暑<b>と</b>豆の値上がりが同時に来ると、価格は<b>¥400</b>まで上がります。量は450杯。ここでは需要のシフトのほうが大きいからです。', run: function (a) {
          eqTone(a, true);
          side(a, p + 'side', '両方がシフト', [li('需要は右＋供給は左。'), li(fmt('価格 ¥{0} → <b>¥{1}</b>：確実に上がる。', E0[1], EB[1]), 'ecb-hi'), li(fmt('杯数 {0} → {1}：どちらのシフトが大きいかしだい。', E0[0], EB[0]))]);
          paint(a, AX + ' dl sl dlab slab dl2 sl2 dlab2 slab2 eq eqb tgb gdb side');
        }, wait: 4000 },
        { line: N.at('h2', 'h3'), say: 'ほとんどのニュースは4つのケースで読めます。動いた曲線を見つけ、価格と量の向きを読みましょう。', run: function (a) {
          eqTone(a, false);
          side(a, p + 'side', '4つのケース', ['<table class="ecb-tbl"><tr><th>変化</th><th>価格</th><th>量</th></tr>' +
            '<tr><td>需要 ↑</td><td>↑</td><td>↑</td></tr><tr><td>需要 ↓</td><td>↓</td><td>↓</td></tr>' +
            '<tr><td>供給 ↑</td><td>↓</td><td>↑</td></tr><tr><td>供給 ↓</td><td>↑</td><td>↓</td></tr></table>']);
          paint(a, BASE + ' eq side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: '価格の変化は曲線<b>に沿った</b>移動、それ以外は<b>シフト</b>です。どの曲線がどちらへ動いたかを問いましょう。', run: function (a) {
          eqTone(a, true);
          side(a, p + 'side', 'まとめ', [li('自身の価格 → 曲線に沿った移動。'), li('ほかの原因 → 曲線がシフト。'), li('そして新しい交点を読む。')]);
          paint(a, BASE + ' dl2 sl2 dlab2 slab2 eq eqd eqs eqb side moral');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scarcity-choice': {
      facts: [
        ['希少性', '人々が欲しいものに比べて資源が限られていること'],
        ['機会費用', 'あきらめた最善の選択肢の価値'],
        ['PPF', '与えられた資源と技術で作れる最善の組み合わせの限界線'],
        ['効率的な点', 'PPF上：片方を増やすには、もう片方を減らすしかない'],
        ['経済成長', 'PPFが外側へ移ること：人、技能、資本の増加や技術の進歩'],
        ['サンクコスト（埋没費用）', 'すでに使って取り戻せないお金や時間。次の選択を左右すべきではない']
      ],
      pitfalls: [
        'お金だけを数えること。時間や資源の次善の使い道もコスト。',
        '将来の選択肢を比べず、サンクコスト（「もう払ったから」）で決めること。',
        '曲線の内側の点をトレードオフと考えること。それは無駄で、両方を増やせる。'
      ],
      uses: [
        '次の四半期、どのプロジェクトにチームを充てるかを決めるマネージャー。',
        '試験前に、アルバイトと勉強時間をはかりにかける学生。',
        '1つの予算から医療、防衛、学校への支出を選ぶ政府。'
      ],
      interview: [
        { q: '2年間の修士課程に進む機会費用は何ですか？', a: '学費だけではありません。2年間あきらめる給料と職務経験もです。その総費用を期待される利益と比べましょう。' },
        { q: 'PPFがふつう外側にふくらむのはなぜですか？', a: '資源はすべてに同じように向いているわけではありません。片方の財に資源を多く移すほど不向きな資源を使うので、1単位増やすごとに失うもう片方の財が増えます。' }
      ]
    },
    'supply-demand': {
      facts: [
        ['需要', 'ほかの条件が同じとき、各価格で買い手が欲しい量'],
        ['供給', 'ほかの条件が同じとき、各価格で売り手が出す量'],
        ['均衡', '需要量と供給量が等しくなる価格'],
        ['超過供給（売れ残り）', '今の価格で供給が需要を上回る。価格を押し下げる'],
        ['超過需要（品不足）', '今の価格で需要が供給を上回る。価格を押し上げる'],
        ['上限価格 / 下限価格', '法律上の上限（品不足を招きうる）または下限（売れ残りを招きうる）']
      ],
      pitfalls: [
        '「需要」（曲線全体）と「需要量」（曲線上の1点）を混同すること。',
        '誰かが均衡価格を決めると思うこと。多くの買い手と売り手から生まれる。',
        '「ほかの条件が同じ」を忘れること。曲線は所得、好み、コストが変わらないと仮定している。'
      ],
      uses: [
        'コンサートのチケットが額面以上で転売される：公式価格が均衡より低かったしるし。',
        '季節の売れ残りをシーズン後に値下げ：売れ残りの解消。',
        '一部の都市の家賃規制：貸し出される部屋が減りうる上限価格。'
      ],
      interview: [
        { q: '市がタクシー料金を市場価格より低く制限しました。何が起きると予想しますか？', a: '品不足です。安い料金で乗りたい人が、運転手が提供する数より多くなります。待ち時間が延び、運転手はほかの地域や時間帯に移るでしょう。' },
        { q: '自由な市場で、売れ残りが長く続かないのはなぜですか？', a: '売れ残りを抱えた売り手は値下げします。価格が下がると需要量が増え供給量が減り、差が縮まります。' }
      ]
    },
    'demand-shifts': {
      facts: [
        ['曲線に沿った移動', 'その財自身の価格の変化だけで起きる'],
        ['需要のシフト', '所得、好み、関連する財の価格、予想、買い手の数'],
        ['供給のシフト', '投入コスト、技術、売り手の数、税、天候'],
        ['代替財', '代わりに使うもの（コーヒーの代わりの紅茶）：その価格↑ → もう一方の需要↑'],
        ['補完財', '一緒に使うもの（プリンターとインク）：その価格↑ → もう一方の需要↓'],
        ['正常財 / 劣等財', '所得が増えると需要が増える / 減る']
      ],
      pitfalls: [
        '「価格が上がったので需要が減った」と言うこと。値上がりは曲線に沿った移動で、需要そのものはシフトしていない。',
        '違う曲線を動かすこと。コストの変化が動かすのは需要ではなく供給。',
        '両方の曲線が動くときに量を予測すること。大きさが分からなければ、確実なのは片方の向きだけ。'
      ],
      uses: [
        '猛暑の予報で冷たい飲み物を多く仕入れる小売店（需要のシフト）。',
        '不作の後の食料価格の上昇（供給の左シフト）。',
        '生産が安くなり、何年も下がり続けた薄型テレビの価格（供給の右シフト）。'
      ],
      interview: [
        { q: '電気自動車の電池が安くなりました。電気自動車の市場はどうなりますか？', a: 'コストが下がり供給は右へシフトするので、価格は下がり、量は増える傾向にあります。' },
        { q: '所得が増え、同時に新しい工場ができました。価格について何が言えますか？', a: '需要も供給も右へシフトします。量は確実に増えますが、価格はどちらのシフトが大きいかで上にも下にも動きえます。' }
      ]
    }
  });
})();
