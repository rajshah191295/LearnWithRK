/* Economics Basics track: Intermediate lessons (level 'mid').
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights its note lines, found by key
 * with N.at(...), so translated notes never break the lookup. Every step paints its full end state (paint() shows exactly
 * the listed items and draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared) and intermediate.css. Every class and id starts with ecb-. */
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

  /* ======================= 4. Price elasticity of demand ======================= */
  (function () {
    var p = 'ecb-d-';
    var N = notes('elasticity', [
      ['h1', '# 需要の価格弾力性'],
      ['e1', '価格の変化に買い手がどれだけ強く反応するか'],
      ['e2', '弾力性＝数量の変化率 ÷ 価格の変化率'],
      ['b1', ''],
      ['h2', '# 売上＝価格×数量'],
      ['r1', '塩 価格+10% → 販売数−2% → 売上増'],
      ['r2', 'ラテ 価格+10% → 杯数−25% → 売上減'],
      ['b2', ''],
      ['h3', '# 数字の読み方'],
      ['n1', '1より大きい：弾力的 · 1より小さい：非弾力的'],
      ['b3', ''],
      ['h4', '# 需要が弾力的になるのは…'],
      ['m1', '近い代替品がある'],
      ['m2', '予算に占める割合が大きいとき'],
      ['m3', '必需品ではなく嗜好品のとき · 買い手に調整する時間があるとき'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '値上げの前に、買い手がどう反応するかを問う']
    ]);
    /* fictional: a 1 kg salt pack in a supermarket chain, a latte in one café, per day */
    var G = [
      { k: 's', P0: 100, Q0: 1000, P1: 110, Q1: 980 },
      { k: 'l', P0: 500, Q0: 400, P1: 550, Q1: 300 }
    ];
    G.forEach(function (g) {
      g.dP = 100 * (g.P1 - g.P0) / g.P0; g.dQ = 100 * (g.Q1 - g.Q0) / g.Q0; g.E = Math.abs(g.dQ / g.dP);
      g.R0 = g.P0 * g.Q0; g.R1 = g.P1 * g.Q1; g.dR = 100 * (g.R1 - g.R0) / g.R0;
    });
    if (!close(G[0].dP, 10) || !close(G[1].dP, 10) || !close(G[0].E, 0.2) || !close(G[1].E, 2.5) || G[0].R1 !== 107800 || G[1].R1 !== 165000 ||
      !close(G[0].dR, 7.8) || !close(G[1].dR, -17.5)) throw new Error('elasticity: data');
    var cs = chart(p, 's', { x: 64, y: 58, w: 280, h: 214, xmax: 1200, ymax: 140 }, { xt: [0, 400, 800, 1200], yt: [0, 50, 100], yf: function (v) { return '¥' + v; }, xl: '1日あたりのパック数', yl: '価格', yw: 60 });
    var cl = chart(p, 'l', { x: 470, y: 58, w: 280, h: 214, xmax: 500, ymax: 700 }, { xt: [0, 100, 200, 300, 400, 500], yt: [0, 250, 500], yf: function (v) { return '¥' + v; }, xl: '1日あたりの杯数', yl: '価格', yw: 60 });
    G[0].c = cs; G[1].c = cl;
    var rect = function (g, id, P, Q, cls) {
      var c = g.c;
      return I(p + id, c.b.x, Math.round(c.Y(P)), '', { w: Math.round(c.X(Q) - c.b.x), h: Math.round(c.Y(0) - c.Y(P)), cls: 'ecb-rect ' + cls + ' hidden' });
    };
    var setRect = function (a, g, id, P, Q, label) {
      var c = g.c;
      a.move(p + id, c.b.x, Math.round(c.Y(P)));
      a.css(p + id, 'width', Math.round(c.X(Q) - c.b.x) + 'px'); a.css(p + id, 'height', Math.round(c.Y(0) - c.Y(P)) + 'px');
      a.text(p + id, label);
    };
    var html = svg(cs.wires + cl.wires +
        cs.line('sdem', [[940, 130], [1060, 70]], 'ecb-blue') + cl.line('ldem', [[100, 650], [480, 460]], 'ecb-blue')) +
      cs.html + cl.html +
      rect(G[0], 'sr0', G[0].P0, G[0].Q0, 'gray') + rect(G[0], 'sr', G[0].P0, G[0].Q0, 'green') +
      rect(G[1], 'lr0', G[1].P0, G[1].Q0, 'gray') + rect(G[1], 'lr', G[1].P0, G[1].Q0, 'green') +
      cs.dot('sd', G[0].Q0, G[0].P0, 'blue') + cl.dot('ld', G[1].Q0, G[1].P0, 'blue') +
      I(p + 'st', 150, 28, '塩 · 1kgパック', { w: 190, cls: 'ecb-tag blue hidden' }) +
      I(p + 'lt', 556, 28, 'ラテ · 1杯', { w: 190, cls: 'ecb-tag blue hidden' }) +
      I(p + 'se', 96, 56, '', { w: 170, cls: 'ecb-tag amber ecb-front hidden' }) +
      I(p + 'le', 646, 150, '', { w: 128, cls: 'ecb-tag amber ecb-front hidden' }) +
      I(p + 'note', 40, 322, '', { w: 720, cls: 'card gray ecb-side hidden' }) +
      moral(p + 'moral', '弾力的な需要は値上げを罰し、非弾力的な需要は許す');
    var paint = stage(p, html);
    var AX = cs.ax + ' ' + cl.ax + ' sdem ldem st lt';
    var note = function (a, t, rows) { a.text(p + 'note', hd(t) + rows.join('')); };
    /* state of each good: 0 = before, 1 = after the price rise */
    var good = function (a, g, st) {
      var P = st ? g.P1 : g.P0, Q = st ? g.Q1 : g.Q0, R = st ? g.R1 : g.R0;
      setRect(a, g, g.k + 'r', P, Q, yen(R));
      setRect(a, g, g.k + 'r0', g.P0, g.Q0, '');
      tone(a, p + g.k + 'r', st ? (g.R1 > g.R0 ? 'green' : 'red') : 'blue');
      g.c.moveDot(a, g.k + 'd', Q, P);
      a.text(p + g.k + 'e', fmt('弾力性 {0}<br>売上 {1}', g.E.toFixed(1), pct(g.dR)));
    };
    S.push({
      level: 'mid', id: 'elasticity', title: '需要の価格弾力性', pillar: '市場', file: 'elasticity.md',
      tag: '同じ10%の値上げでも、ある商品では売上が<b>増え</b>、別の商品では<b>減り</b>ます。どちらになるかは弾力性で分かります。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'e1'), say: '2つの売り手がどちらも<b>10%</b>値上げします。稼ぎは増えるでしょうか、減るでしょうか？ 買い手がどれだけ強く<b>反応</b>するかしだいです。', run: function (a) {
          good(a, G[0], 0); good(a, G[1], 0);
          note(a, '問い', [li('スーパーは塩を¥100から¥110に、カフェはラテを¥500から¥550に値上げします。その後、稼ぎが増えるのはどちらでしょう？')]);
          paint(a, AX + ' sd ld note');
        }, wait: 3600 },
        { line: N.at('h2'), say: '売上は<b>価格×数量</b>、つまり点の下の長方形の面積です。塩：¥100 × 1,000パック＝1日<b>¥100,000</b>。', run: function (a) {
          good(a, G[0], 0); good(a, G[1], 0);
          note(a, '売上＝価格×数量', [li(fmt('塩：¥{0} × {1}パック＝1日<b>{2}</b>。', G[0].P0, num(G[0].Q0), yen(G[0].R0)))]);
          paint(a, AX + ' sd ld sr note');
        }, wait: 3600 },
        { line: N.at('r1'), say: '塩は¥110になっても、販売数は<b>980</b>までしか減りません。長方形は高くなり、幅はほとんど変わらず、売上は<b>¥107,800</b>に増えます。', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 0);
          note(a, '塩：買い手はほとんど反応しない', [li(fmt('価格{0}、販売数{1}、売上<b>{2}</b>。', pct(G[0].dP, 0), pct(G[0].dQ, 0), pct(G[0].dR)), 'ecb-yes')]);
          paint(a, AX + ' sd ld sr0 sr se note');
        }, wait: 3800 },
        { line: N.at('h2'), say: 'ラテ：¥500 × 400杯＝1日<b>¥200,000</b>。', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 0);
          note(a, '値上げ前のラテ', [li(fmt('ラテ：¥{0} × {1}杯＝1日<b>{2}</b>。', G[1].P0, G[1].Q0, yen(G[1].R0)))]);
          paint(a, AX + ' sd ld sr0 sr se lr note');
        }, wait: 3200 },
        { line: N.at('r2'), say: '¥550では多くの客が隣のカフェへ行き、販売数は<b>300</b>に落ちます。売上は<b>¥165,000</b>に減ります。', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 1);
          note(a, 'ラテ：買い手は強く反応する', [li(fmt('価格{0}、杯数{1}、売上<b>{2}</b>。', pct(G[1].dP, 0), pct(G[1].dQ, 0), pct(G[1].dR)), 'ecb-no')]);
          paint(a, AX + ' sd ld sr0 sr se lr0 lr le note');
        }, wait: 3800 },
        { line: N.at('e2', 'n1'), say: '<b>弾力性</b>＝数量の変化率 ÷ 価格の変化率。塩：2 ÷ 10＝<b>0.2</b>（非弾力的）。ラテ：25 ÷ 10＝<b>2.5</b>（弾力的）。', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 1);
          note(a, '弾力性＝数量の変化率 ÷ 価格の変化率', [li(fmt('塩：{0} ÷ {1}＝<b>{2}</b> → 1未満：<b>非弾力的</b>。', Math.abs(G[0].dQ), G[0].dP, G[0].E.toFixed(1))),
            li(fmt('ラテ：{0} ÷ {1}＝<b>{2}</b> → 1超：<b>弾力的</b>。', Math.abs(G[1].dQ), G[1].dP, G[1].E.toFixed(1)))]);
          paint(a, AX + ' sd ld sr0 sr se lr0 lr le note');
        }, wait: 4200 },
        { line: N.at('h4', 'm1', 'm2', 'm3'), say: 'なぜ違うのでしょう？ ラテには隣に<b>近い代替品</b>があります。塩には代わりがなく、安く、必需品です。', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 1);
          note(a, '需要が弾力的になるのは…', [li('<b>近い代替品</b>があるとき（別のカフェ、別のブランド）。'),
            li('予算に占める<b>割合が大きい</b>、必需品でなく<b>嗜好品</b>、または買い手に調整する<b>時間</b>があるとき。')]);
          paint(a, AX + ' sd ld sr se lr le note');
        }, wait: 4000 },
        { line: N.at('n1'), say: 'ルール：<b>非弾力的</b>な需要では値上げで売上が増え、<b>弾力的</b>な需要では減ります。値下げはその逆です。', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 1);
          note(a, '値上げと売上', [li('非弾力的（1未満）：価格↑ → 売上<b>↑</b>。', 'ecb-yes'), li('弾力的（1超）：価格↑ → 売上<b>↓</b>。', 'ecb-no')]);
          paint(a, AX + ' sd ld sr se lr le note');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: '弾力性は「値上げすべきか？」を数字にします。決める前に、過去の価格変更や小さなテストから推定しましょう。', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 1);
          note(a, 'まとめ', [li('売上＝価格×数量。どちらが勝つかは弾力性が教えてくれる。')]);
          paint(a, AX + ' sd ld sr se lr le note moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 5. Measuring the economy: GDP ======================= */
  (function () {
    var p = 'ecb-e-';
    var N = notes('gdp-measure', [
      ['h1', '# GDP · 国内総生産'],
      ['g1', 'すべての最終財・サービスの市場価値'],
      ['g2', '一国で一定期間（四半期、1年）に生産されたもの'],
      ['b1', ''],
      ['h2', '# 各モノは1回だけ数える'],
      ['v1', '小麦¥100 → 小麦粉¥150 → パン¥250'],
      ['v2', 'すべての売上を足す（¥500）と小麦を3回数えてしまう'],
      ['v3', '付加価値：100 + 50 + 100 = ¥250 = パン'],
      ['b2', ''],
      ['h3', '# 支出から見る'],
      ['s1', 'GDP = C + I + G + (X − M)'],
      ['s2', '含まれない：中古品の売買、年金、家事'],
      ['b3', ''],
      ['h4', '# 名目と実質'],
      ['r1', '実質GDPは価格変化を除く：名目+8%、物価+5%'],
      ['r2', '1人あたり：GDP ÷ 人口'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', 'GDPが測るのは生産であって、幸せではない']
    ]);
    /* a loaf of bread through three firms (yen) */
    var CHAIN = [['農家', '小麦', 100, 'green'], ['製粉所', '小麦粉', 150, 'amber'], ['パン屋', 'パン', 250, 'blue']];
    var SALES = CHAIN.reduce(function (s, c) { return s + c[2]; }, 0);
    var VA = CHAIN.map(function (c, k) { return c[2] - (k ? CHAIN[k - 1][2] : 0); });
    var VA_SUM = VA.reduce(function (s, v) { return s + v; }, 0);
    /* Natsu Island (fictional), ¥ billion per year */
    var C = 300, Iv = 80, Gv = 100, Xv = 70, Mv = 50, GDP = C + Iv + Gv + Xv - Mv;
    var NOM2 = 540, DEF = 1.05, REAL2 = NOM2 / DEF, POP = 100000;
    var PERCAP = GDP * 1e9 / POP;
    if (SALES !== 500 || VA.join() !== '100,50,100' || VA_SUM !== 250 || GDP !== 500 || Math.round(REAL2) !== 514 ||
      Math.round(100 * (NOM2 / GDP - 1)) !== 8 || !close(100 * (REAL2 / GDP - 1), 2.857, 0.001) || PERCAP !== 5000000) throw new Error('gdp-measure: data');
    var SC = 0.66, BX = 130;
    var WF = [['C', 0, C, 'blue', '家計'], ['I', C, C + Iv, 'purple', '企業の投資'], ['G', C + Iv, C + Iv + Gv, 'amber', '政府'],
      ['X', C + Iv + Gv, C + Iv + Gv + Xv, 'green', '輸出'], ['M', C + Iv + Gv + Xv, GDP, 'red', '輸入'], ['GDP', 0, GDP, 'gray', '']];
    var WB = 336, WS = 0.5;
    var col = function (id, k, lo, hi, t, label) {
      var top = WB - Math.max(lo, hi) * WS, h = Math.abs(hi - lo) * WS;
      return I(p + id, 40 + k * 68, Math.round(top), label, { w: 56, h: Math.round(h), cls: 'ecb-bar ecb-v ' + t + ' hidden' });
    };
    var html = svg(
        wire(p + 'w0', 'M 152 92 L 176 92', { cls: 'ecb-thin' }) + wire(p + 'w1', 'M 298 92 L 322 92', { cls: 'ecb-thin' }) +
        wire(p + 'wb', 'M 30 ' + WB + ' L 446 ' + WB, { marker: 'none', cls: 'ecb-ax' })) +
      I(p + 'def', 30, 40, hd('GDPが数えるもの…') + '<div class="row">' +
        ['市場価値', '最終財・サービス', '国内で生産されたもの', '一定期間のもの'].map(function (w, k) { return '<span class="chip ' + ['blue', 'green', 'amber', 'purple'][k] + '">' + w + '</span>'; }).join('') +
        '</div>' + li('会社の国籍ではなく、生産が行われた場所で数える。'), { w: 420, cls: 'card blue hidden' }) +
      CHAIN.map(function (c, k) {
        return I(p + 'n' + k, 30 + k * 146, 62, '<b>' + c[0] + '</b><small>' + fmt('{0}を販売', c[1]) + '</small><small>¥' + c[2] + '</small>', { w: 122, h: 62, cls: 'ecb-node ' + c[3] + ' hidden' });
      }).join('') +
      I(p + 'sl', 20, 166, 'すべての売上', { w: 104, h: 40, cls: 'ecb-bl hidden' }) +
      CHAIN.map(function (c, k) {
        var x0 = BX + CHAIN.slice(0, k).reduce(function (s, d) { return s + d[2]; }, 0) * SC;
        return I(p + 's' + k, Math.round(x0), 166, '¥' + c[2], { w: Math.round(c[2] * SC), h: 40, cls: 'ecb-seg ' + c[3] + ' hidden' });
      }).join('') +
      I(p + 'st', BX, 212, fmt('¥{0}：小麦を3回数えている', SALES), { w: 330, cls: 'ecb-tag red hidden' }) +
      I(p + 'vl', 20, 262, '付加価値', { w: 104, h: 40, cls: 'ecb-bl hidden' }) +
      VA.map(function (v, k) {
        var x0 = BX + VA.slice(0, k).reduce(function (s, d) { return s + d; }, 0) * SC;
        return I(p + 'v' + k, Math.round(x0), 262, '+' + v, { w: Math.round(v * SC), h: 40, cls: 'ecb-seg ' + CHAIN[k][3] + ' hidden' });
      }).join('') +
      I(p + 'vt', BX, 308, fmt('¥{0}＝パンの価格', VA_SUM), { w: 300, cls: 'ecb-tag green hidden' }) +
      WF.map(function (w, k) { return col('c' + k, k, w[1], w[2], w[3], (k === 4 ? '−' : '') + Math.abs(w[2] - w[1])); }).join('') +
      WF.map(function (w, k) { return I(p + 'cl' + k, 36 + k * 68, WB + 6, '<b>' + w[0] + '</b>' + (w[4] ? '<br><small>' + w[4] + '</small>' : ''), { w: 64, cls: 'ecb-cap ecb-c hidden' }); }).join('') +
      I(p + 'wt', 40, 40, 'ナツ島 · 年間（10億円）', { w: 400, cls: 'ecb-cap hidden' }) +
      [['r0', '1年目', GDP, 'gray'], ['r1', '2年目 名目', NOM2, 'amber'], ['r2', '2年目 実質', REAL2, 'green']].map(function (r, k) {
        return I(p + r[0], 60 + k * 130, Math.round(WB - r[2] * WS), num(r[2]), { w: 90, h: Math.round(r[2] * WS), cls: 'ecb-bar ecb-v ' + r[3] + ' hidden' }) +
          I(p + r[0] + 'l', 50 + k * 130, WB + 6, r[1], { w: 110, cls: 'ecb-cap ecb-c hidden' });
      }).join('') +
      I(p + 'pc', 40, 120, '', { w: 400, cls: 'ecb-big ecb-c hidden' }) +
      sideCard(p + 'side', 476, 24, 306) +
      moral(p + 'moral', 'GDPが測るのはどれだけ作ったかで、どれだけ良く暮らしているかではない');
    var paint = stage(p, html);
    var CH = 'n0 n1 n2 w0 w1';
    var COLS = 'wb wt c0 c1 c2 c3 c4 c5 cl0 cl1 cl2 cl3 cl4 cl5';
    S.push({
      level: 'mid', id: 'gdp-measure', title: '経済を測る：GDP', pillar: 'マクロ', file: 'gdp.md',
      tag: 'GDPは一国で作られたすべての価値を合計します。<b>各モノは1回だけ数えます</b>。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'g1', 'g2'), say: '<b>GDP</b>は、一国の中で一定期間（ふつう四半期か1年）に作られたすべての<b>最終</b>財・サービスの市場価値です。', run: function (a) {
          side(a, p + 'side', 'なぜ測るのか？', [li('経済が<b>成長</b>しているか縮んでいるかを見るため。'), li('GDPが2四半期続けて減ると<b>景気後退</b>とみなす、という目安がよく使われます。')]);
          paint(a, 'def side');
        }, wait: 3800 },
        { line: N.at('h2', 'v1'), say: 'パン1斤を追いましょう。農家が小麦を¥100で、製粉所が小麦粉を¥150で、パン屋がパンを¥250で売ります。', run: function (a) {
          side(a, p + 'side', 'パン1斤、3つの会社', [li('小麦から小麦粉を、小麦粉からパンを作る。'), li('<b>最終</b>財はパンだけ。ほかは<b>中間投入</b>。')]);
          paint(a, CH + ' side');
        }, wait: 3600 },
        { line: N.at('v2'), say: 'すべての売上を足すと¥500。でも小麦は小麦粉に、小麦粉はパンに含まれています。これが<b>二重計算</b>です。', run: function (a) {
          side(a, p + 'side', '二重計算', [li(fmt('100 + 150 + 250 = <b>¥{0}</b>', SALES), 'ecb-no'), li('¥100の小麦が3回数えられている。')]);
          paint(a, CH + ' sl s0 s1 s2 st side');
        }, wait: 3800 },
        { line: N.at('v3'), say: '各段階の<b>付加価値</b>だけを数えます。100 + 50 + 100 = <b>¥250</b>で、最終的なパンの価格とぴったり同じです。', run: function (a) {
          side(a, p + 'side', '付加価値', [li('各社の売上から、ほかの会社から買った分を引いたもの。'), li(fmt('{0} + {1} + {2} = <b>¥{3}</b>', VA[0], VA[1], VA[2], VA_SUM), 'ecb-yes')]);
          paint(a, CH + ' sl s0 s1 s2 vl v0 v1 v2 vt side');
        }, wait: 3800 },
        { line: N.at('h3', 's1'), say: 'あるいは、誰が<b>支出</b>したかで数えます。家計（C）＋企業の投資（I）＋政府（G）＋輸出−輸入（X − M）。ナツ島：<b>5,000億円</b>。', run: function (a) {
          side(a, p + 'side', 'GDP = C + I + G + (X − M)', [li(fmt('{0} + {1} + {2} + ({3} − {4}) = <b>{5}</b>', C, Iv, Gv, Xv, Mv, GDP)), li('輸入は海外で作られたので差し引く。')]);
          paint(a, COLS + ' side');
        }, wait: 4200 },
        { line: N.at('s2'), say: '<b>含まれない</b>ものもあります。中古品（前の年に作られた）、年金（移転で、新しい生産ではない）、家庭での無償労働です。', run: function (a) {
          side(a, p + 'side', 'GDPに含まれない', [li('中古車の売買：前の年に作られたもの。', 'ecb-no'), li('年金や給付：お金が移るだけで、何も作られない。', 'ecb-no'), li('家での料理や介護：無償なので測られない。', 'ecb-no')]);
          paint(a, COLS + ' side');
        }, wait: 3800 },
        { line: N.at('h4', 'r1'), say: '翌年のGDPは5,400億円で<b>+8%</b>。でも物価が5%上がったので、<b>実質</b>GDPは約5,140億円。実質成長は約<b>2.9%</b>にすぎません。', run: function (a) {
          side(a, p + 'side', '名目と実質', [li('<b>名目</b>：その時点の価格で。'), li(fmt('<b>実質</b>：{0} ÷ {1} ≈ {2}', NOM2, DEF.toFixed(2), Math.round(REAL2))), li(fmt('実質成長 ≈ <b>{0}</b>', pct(100 * (REAL2 / GDP - 1))), 'ecb-hi')]);
          paint(a, 'wb r0 r1 r2 r0l r1l r2l side');
        }, wait: 4200 },
        { line: N.at('r2'), say: '生活水準を比べるには人口で割ります。5,000億円 ÷ 10万人＝1人あたり<b>500万円</b>。', run: function (a) {
          a.text(p + 'pc', fmt('1人あたり ¥{0}', num(PERCAP)) + '<small>' + fmt('{0}0億円 ÷ {1}人', GDP, num(POP)) + '</small>');
          side(a, p + 'side', '1人あたり実質GDP', [li('国や年を比べるのに向いている。'), li('日本では内閣府が四半期ごとにGDPを公表しています。')]);
          paint(a, 'pc side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: 'GDPは生産を測る最良の単一指標ですが、余暇、環境、所得の分配は無視します。ほかの数字と合わせて読みましょう。', run: function (a) {
          side(a, p + 'side', 'まとめ', [li('付加価値を、1回だけ数える。'), li('C + I + G + (X − M).'), li('比べるときは実質・1人あたりの数字で。')]);
          paint(a, COLS + ' side moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 6. Inflation and the price index ======================= */
  (function () {
    var p = 'ecb-f-';
    var N = notes('inflation-cpi', [
      ['h1', '# インフレ'],
      ['i1', '時間とともに物価が全般的に上がること'],
      ['i2', 'バスケットで測る：CPI（消費者物価指数）'],
      ['b1', ''],
      ['h2', '# 森家のバスケット（月あたり）'],
      ['k1', '¥65,000 → ¥66,950 · 指数100 → 103.0 · +3.0%'],
      ['k2', '大きな品目ほど効く：見出しではなく重み'],
      ['b2', ''],
      ['h3', '# あなたへの影響'],
      ['p1', '現金¥100,000で、以前の¥97,087分しか買えない'],
      ['p2', '実質賃金＝賃金の伸び−インフレ（+2% − 3% ≈ −1%）'],
      ['b3', ''],
      ['h4', '# 物価が上がる理由'],
      ['c1', 'ディマンドプル · コストプッシュ · 予想'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '実質で考える：お金で何が買えるか']
    ]);
    /* fictional household basket, yen per month: [item, year 1, year 2, tone] */
    var BK = [['米', 2000, 2600, 'amber'], ['電気代', 8000, 8400, 'purple'], ['定期券', 10000, 10000, 'blue'], ['その他の食費', 40000, 41200, 'green'], ['携帯電話', 5000, 4750, 'gray']];
    var T1 = BK.reduce(function (s, b) { return s + b[1]; }, 0), T2 = BK.reduce(function (s, b) { return s + b[2]; }, 0);
    var IDX = 100 * T2 / T1, INF = IDX - 100;
    var CONTRIB = BK.map(function (b) { return 100 * (b[2] - b[1]) / T1; });
    var CASH = 100000, CASH_REAL = CASH / (IDX / 100);
    var WAGE = 300000, WAGE2 = WAGE * 1.02, REALW = 100 * ((WAGE2 / WAGE) / (IDX / 100) - 1);
    if (T1 !== 65000 || T2 !== 66950 || !close(IDX, 103) || !close(CONTRIB.reduce(function (s, v) { return s + v; }, 0), 3) || Math.round(CASH_REAL) !== 97087 ||
      WAGE2 !== 306000 || !close(REALW, -0.97, 0.01)) throw new Error('inflation-cpi: data');
    var SC = 0.0052, BX = 128, ROW = function (k) { return 52 + k * 46; };
    var bw = function (v) { return Math.max(4, Math.round(v * SC)); };
    var html = svg(wire(p + 'ax', 'M ' + BX + ' 44 L ' + BX + ' 276', { marker: 'none', cls: 'ecb-ax' }) +
        wire(p + 'zx', 'M 240 70 L 240 250', { marker: 'none', cls: 'ecb-ax' }) +
        [0, 1, 2].map(function (k) { return wire(p + 'cw' + k, 'M 190 ' + (88 + k * 96) + ' L 268 ' + (88 + k * 96 + (1 - k) * 60), { cls: 'ecb-thin' }); }).join('')) +
      BK.map(function (b, k) {
        return I(p + 'l' + k, 14, ROW(k), b[0], { w: 106, h: 30, cls: 'ecb-bl hidden' }) +
          I(p + 'b' + k, BX, ROW(k), '', { w: bw(b[1]), h: 30, cls: 'ecb-bar ' + b[3] + ' hidden' }) +
          I(p + 'v' + k, BX + bw(b[1]) + 6, ROW(k) + 8, '', { cls: 'ecb-bv hidden' });
      }).join('') +
      I(p + 'tot', 30, 288, '', { w: 420, cls: 'ecb-tag green hidden' }) +
      I(p + 'pp0', 40, 70, fmt('現金 ¥{0}', num(CASH)), { w: 400, h: 48, cls: 'ecb-bar ecb-out blue hidden' }) +
      I(p + 'pp1', 40, 150, fmt('1年前の¥{0}分しか買えない', num(CASH_REAL)), { w: Math.round(400 * CASH_REAL / CASH), h: 48, cls: 'ecb-bar ecb-out amber hidden' }) +
      I(p + 'pp2', 40 + Math.round(400 * CASH_REAL / CASH), 150, '', { w: 400 - Math.round(400 * CASH_REAL / CASH), h: 48, cls: 'ecb-bar red hidden' }) +
      I(p + 'ppt', 40, 224, fmt('インフレで失った分：約¥{0}', num(CASH - CASH_REAL)), { w: 400, cls: 'ecb-tag red hidden' }) +
      [['rw0', '賃金', 2, 'green'], ['rw1', '物価', 3, 'red'], ['rw2', '実質賃金', REALW, 'amber']].map(function (r, k) {
        var w = Math.round(Math.abs(r[2]) * 60);
        return I(p + r[0] + 'l', 24, 86 + k * 60, r[1], { w: 100, h: 34, cls: 'ecb-bl hidden' }) +
          I(p + r[0], r[2] >= 0 ? 240 : 240 - w, 86 + k * 60, pct(r[2]), { w: w, h: 34, cls: 'ecb-bar ' + r[3] + ' hidden', style: 'justify-content:center' });
      }).join('') +
      [['ディマンドプル', 'モノより支出が多い', 'blue'], ['コストプッシュ', 'エネルギー、賃金、通貨安', 'amber'], ['予想', '誰もが値上がりを予想', 'purple']].map(function (c, k) {
        return I(p + 'cn' + k, 20, 60 + k * 96, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 170, h: 58, cls: 'ecb-node ' + c[2] + ' hidden' });
      }).join('') +
      I(p + 'cp', 272, 116, '<b>物価 ↑</b><small>インフレ</small>', { w: 150, h: 64, cls: 'ecb-node red ecb-on hidden' }) +
      sideCard(p + 'side', 470, 24, 312) +
      moral(p + 'moral', 'インフレは、お金で買えるものを静かに減らす');
    var paint = stage(p, html);
    var ROWS = 'ax ' + BK.map(function (b, k) { return 'l' + k + ' b' + k + ' v' + k; }).join(' ');
    /* basket bars: year 1 or year 2 */
    var basket = function (a, yr) {
      BK.forEach(function (b, k) {
        var v = yr ? b[2] : b[1];
        a.css(p + 'b' + k, 'width', bw(v) + 'px');
        a.move(p + 'v' + k, BX + bw(v) + 6, ROW(k) + 8);
        var ch = 100 * (b[2] - b[1]) / b[1];
        a.text(p + 'v' + k, yen(v) + (yr ? ' (' + pct(ch, 0) + ')' : ''));
      });
      a.text(p + 'tot', yr ? fmt('バスケット ¥{0} → ¥{1} · 指数100 → {2} · <b>{3}</b>', num(T1), num(T2), IDX.toFixed(1), pct(INF)) : fmt('バスケット合計：¥{0}＝指数100', num(T1)));
    };
    S.push({
      level: 'mid', id: 'inflation-cpi', title: 'インフレと物価指数', pillar: 'マクロ', file: 'inflation.md',
      tag: 'インフレは家計が買うものの<b>バスケット</b>で測ります。大事なのは、お金でまだ何が買えるかです。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'i1', 'i2'), say: '<b>インフレ</b>は物価の全般的な上昇です。測るために、統計担当者は毎月同じ<b>バスケット</b>の価格を調べます。', run: function (a) {
          basket(a, 0);
          side(a, p + 'side', 'バスケット', [li('一般的な家計が買うもの：食料、エネルギー、交通、電話、家賃…'), li('例：架空の<b>森</b>家の1か月。')]);
          paint(a, 'ax l0 l1 l2 l3 l4 side');
        }, wait: 3600 },
        { line: N.at('h2'), say: '1年目：バスケットは月<b>¥65,000</b>。最大の品目はその他の食費で、米は小さい。', run: function (a) {
          basket(a, 0);
          side(a, p + 'side', '1年目の価格', [li(fmt('合計：<b>¥{0}</b>', num(T1))), li('これが<b>基準</b>：指数＝100。')]);
          paint(a, ROWS + ' tot side');
        }, wait: 3600 },
        { line: N.at('k1'), say: '2年目：米+30%、電気代+5%、食費+3%、携帯プラン−5%。バスケットは<b>¥66,950</b>になり、指数<b>103.0</b>、インフレ<b>3.0%</b>です。', run: function (a) {
          basket(a, 1);
          side(a, p + 'side', '2年目の価格', [li(fmt('¥{0} ÷ ¥{1} × 100 = <b>{2}</b>', num(T2), num(T1), IDX.toFixed(1))), li(fmt('インフレ＝<b>{0}</b>', pct(INF)), 'ecb-hi')]);
          paint(a, ROWS + ' tot side');
        }, wait: 4200 },
        { line: N.at('k2'), say: '米は30%上がっても1ポイント未満、その他の食費は3%しか上がらないのに約2ポイント。合計を決めるのは<b>重み</b>です。', run: function (a) {
          basket(a, 1);
          side(a, p + 'side', 'インフレへの寄与（ポイント）', CONTRIB.map(function (c, k) {
            return li('<span class="ecb-mini ' + BK[k][3] + '" style="width:' + Math.round(Math.abs(c) * 40 + 2) + 'px"></span>' + fmt('{0}：{1} pt', BK[k][0], (c >= 0 ? '+' : '−') + Math.abs(c).toFixed(2)));
          }));
          paint(a, ROWS + ' tot side');
        }, wait: 4200 },
        { line: N.at('h3', 'p1'), say: '¥100,000を1年間引き出しにしまっておくと、以前の約<b>¥97,087</b>分しか買えなくなります。インフレは現金への見えない税です。', run: function (a) {
          side(a, p + 'side', '購買力', [li(fmt('¥{0} ÷ {1} ≈ <b>¥{2}</b>', num(CASH), (IDX / 100).toFixed(2), num(CASH_REAL)))]);
          paint(a, 'pp0 pp1 pp2 ppt side');
        }, wait: 3800 },
        { line: N.at('p2'), say: '2%の昇給は良く聞こえますが、物価が3%上がれば<b>実質賃金</b>は約<b>1%</b>下がります。給料で買えるものが減ります。', run: function (a) {
          side(a, p + 'side', '実質賃金', [li(fmt('賃金 ¥{0} → ¥{1}（+2%）', num(WAGE), num(WAGE2))), li('物価 +3%'), li(fmt('実質賃金 ≈ <b>{0}</b>', pct(REALW)), 'ecb-no')]);
          paint(a, 'zx rw0 rw1 rw2 rw0l rw1l rw2l side');
        }, wait: 3800 },
        { line: N.at('h4', 'c1'), say: '物価が上がるのは、支出が供給を上回るとき（<b>ディマンドプル</b>）、コストが上がるとき（<b>コストプッシュ</b>）、誰もが値上がりを<b>予想</b>して行動するときです。', run: function (a) {
          side(a, p + 'side', '低すぎても問題', [li('<b>デフレ</b>（物価の下落）は買い物の先送りを招くことがあります。'), li('日本では物価が横ばいか下落する年が長く続きました。2022年からインフレは日本銀行の2%目標を上回りました。')]);
          paint(a, 'cn0 cn1 cn2 cw0 cw1 cw2 cp side');
        }, wait: 4200 },
        { line: N.at('k1', 'p1'), say: '公式統計も同じ考え方を大規模に使います。日本のCPIは総務省統計局が毎月公表しています。', run: function (a) {
          basket(a, 1);
          side(a, p + 'side', 'ニュースの読み方', [li('<b>総合</b>CPI：バスケットのすべて。'), li('<b>コア</b>指標は、生鮮食品やエネルギーなど変動の大きい品目を除きます。'), li('あなた自身のバスケットは平均と違うかもしれない。')]);
          paint(a, ROWS + ' tot side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: 'インフレはバスケットの価格の変化です。いつもお金で<b>何が買えるか</b>を問いましょう。実質賃金、実質貯蓄、実質成長です。', run: function (a) {
          basket(a, 1);
          side(a, p + 'side', 'まとめ', [li('指数＝今のバスケット ÷ 基準のバスケット × 100。'), li('見出しより重みが大事。'), li('実質 ≈ 名目 − インフレ（おおよそ）。')]);
          paint(a, ROWS + ' tot side moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 7. Interest rates and compounding ======================= */
  (function () {
    var p = 'ecb-g-';
    var N = notes('interest-compound', [
      ['h1', '# 金利＝時間に対するお金の価格'],
      ['i1', '預ける人は受け取り、借りる人は払う'],
      ['b1', ''],
      ['h2', '# 単利と複利 · ¥1,000,000を3%で'],
      ['s1', '単利：毎年元本の3% → ¥1,300,000'],
      ['c1', '複利：利息にも利息 → ¥1,343,916'],
      ['c2', '72の法則：72 ÷ 3 = 約24年で2倍'],
      ['b2', ''],
      ['h3', '# 実質金利'],
      ['r1', '≈ 名目金利 − インフレ：3% − 2% ≈ 1%'],
      ['b3', ''],
      ['h4', '# ¥3,000,000を5年で借りる'],
      ['l1', '2%：月¥52,583 · 利息¥155,000'],
      ['l2', '4%：月¥55,250 · 利息¥314,974'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '小さな金利差も時間とともに大きくなる']
    ]);
    var P0 = 1000000, R = 0.03, YRS = [0, 2, 4, 6, 8, 10];
    var simple = function (y) { return P0 * (1 + R * y); }, comp = function (y) { return P0 * Math.pow(1 + R, y); };
    var pay = function (P, y, n) { var r = y / 12; return P * r / (1 - Math.pow(1 + r, -n)); };
    var L = [0.02, 0.04].map(function (y) { var m = pay(3000000, y, 60); return { y: y, m: m, int: m * 60 - 3000000 }; });
    var DBL = 72 / (R * 100);
    if (simple(10) !== 1300000 || Math.round(comp(10)) !== 1343916 || DBL !== 24 || !(comp(24) > 2 && comp(23) < 2 * P0) ||
      Math.round(L[0].m) !== 52583 || Math.round(L[1].m) !== 55250 || Math.round(L[0].int / 1000) !== 155 || Math.round(L[1].int) !== 314974) throw new Error('interest-compound: data');
    var ch = chart(p, 'c', { x: 84, y: 54, w: 350, h: 260, xmax: 6, ymax: 1600000 }, {
      xt: YRS.map(function (y, k) { return k + 0.5; }), xf: function (v) { return String(YRS[Math.round(v - 0.5)]); },
      yt: [0, 500000, 1000000, 1500000], yf: function (v) { return v ? '¥' + (v / 1e6).toFixed(1) + 'M' : '¥0'; }, xl: '年', yl: '貯蓄', yw: 100
    });
    var bar = function (id, k, v, dx, t) {
      return I(p + id, Math.round(ch.X(k + 0.5) + dx), Math.round(ch.Y(v)), '', { w: 22, h: Math.round(ch.Y(0) - ch.Y(v)), cls: 'ecb-bar ecb-v ' + t + ' hidden' });
    };
    var html = svg(ch.wires) + ch.html +
      YRS.map(function (y, k) { return bar('s' + k, k, simple(y), -24, 'gray') + bar('k' + k, k, comp(y), 2, 'blue'); }).join('') +
      I(p + 'ts', Math.round(ch.X(5.5) - 98), Math.round(ch.Y(comp(10)) - 34), '', { w: 124, cls: 'ecb-tag gray hidden' }) +
      I(p + 'tk', Math.round(ch.X(5.5) - 98), Math.round(ch.Y(comp(10)) - 64), '', { w: 124, cls: 'ecb-tag blue hidden' }) +
      I(p + 'key', 96, 358, '<span class="ecb-mini gray" style="width:14px"></span>単利 <span class="ecb-mini blue" style="width:14px;margin-left:10px"></span>複利', { cls: 'ecb-cap hidden' }) +
      L.map(function (l, k) {
        var w = Math.round(l.int / 1000);
        return I(p + 'll' + k, 24, 110 + k * 90, fmt('金利{0}%のローン', l.y * 100), { w: 96, h: 44, cls: 'ecb-bl hidden' }) +
          I(p + 'lb' + k, 128, 110 + k * 90, yen(Math.round(l.int)), { w: w, h: 44, cls: 'ecb-bar ' + (k ? 'red' : 'amber') + ' hidden', style: 'justify-content:center' });
      }).join('') +
      I(p + 'lh', 30, 60, '¥3,000,000を5年 · 支払う利息の合計', { w: 410, cls: 'ecb-cap hidden' }) +
      [['リスク', '返してもらえるか？', 'red'], ['期間', '長いほどふつうは高い', 'blue'], ['インフレ', '予想される値上がり', 'amber'], ['中央銀行', '政策金利', 'purple']].map(function (f, k) {
        return I(p + 'f' + k, 24 + (k % 2) * 206, 54 + Math.floor(k / 2) * 190, '<b>' + f[0] + '</b><small>' + f[1] + '</small>', { w: 190, h: 56, cls: 'ecb-node ' + f[2] + ' hidden' });
      }).join('') +
      I(p + 'fr', 130, 172, '<b>金利</b><small>ローンや預金の</small>', { w: 190, h: 56, cls: 'ecb-node green ecb-on hidden' }) +
      sideCard(p + 'side', 470, 24, 312) +
      moral(p + 'moral', '時間と金利が、お金がいくらに育つかを決める');
    var paint = stage(p, html);
    var AX = ch.ax + ' key';
    var SB = YRS.map(function (y, k) { return 's' + k; }).join(' '), KB = YRS.map(function (y, k) { return 'k' + k; }).join(' ');
    var tags = function (a) {
      a.text(p + 'ts', yen(simple(10))); a.text(p + 'tk', yen(Math.round(comp(10))));
    };
    S.push({
      level: 'mid', id: 'interest-compound', title: '金利と複利', pillar: 'お金', file: 'interest.md',
      tag: '金利は<b>時間に対するお金の価格</b>です。複利は小さな金利を大きく育てます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'i1'), say: '<b>金利</b>は、お金を一定期間使うための価格です。預ける人は銀行に貸して受け取り、借りる人は払います。', run: function (a) {
          tags(a);
          side(a, p + 'side', 'なぜ金利があるのか', [li('今日のお金は、後の同じ額より価値がある。'), li('貸す人は今使うのをあきらめ、リスクも負う。')]);
          paint(a, AX + ' s0 k0 side');
        }, wait: 3600 },
        { line: N.at('h2', 's1'), say: '<b>単利</b>：元本¥1,000,000の3%を毎年受け取るので、年+¥30,000。10年後は<b>¥1,300,000</b>。', run: function (a) {
          tags(a);
          side(a, p + 'side', '単利', [li('<b>元本</b>にだけ利息がつく。'), li('一直線に増える：毎年+¥30,000。')]);
          paint(a, AX + ' ' + SB + ' side');
        }, wait: 3800 },
        { line: N.at('c1'), say: '<b>複利</b>では過去の利息にも利息がつきます。毎年の増え方が少しずつ大きくなります。', run: function (a) {
          tags(a);
          side(a, p + 'side', '複利', [li('1年目：+¥30,000。2年目：+¥30,900。3年目：+¥31,827…'), li('価値＝元本 × (1 + 金利)<sup>年数</sup>')]);
          paint(a, AX + ' ' + SB + ' ' + KB + ' side');
        }, wait: 3800 },
        { line: N.at('s1', 'c1'), say: '10年後、複利では<b>¥1,343,916</b>で約¥44,000多くなります。30年、40年では差がとても大きくなります。', run: function (a) {
          tags(a);
          side(a, p + 'side', '10年目', [li(fmt('単利：<b>{0}</b>', yen(simple(10)))), li(fmt('複利：<b>{0}</b>', yen(Math.round(comp(10)))), 'ecb-yes'), li(fmt('差：{0}', yen(Math.round(comp(10) - simple(10)))))]);
          paint(a, AX + ' ' + SB + ' ' + KB + ' ts tk side');
        }, wait: 3800 },
        { line: N.at('c2'), say: '簡単な確認法が<b>72の法則</b>です。72を金利で割ります。3%なら約<b>24年</b>で2倍、6%なら約12年です。', run: function (a) {
          tags(a);
          side(a, p + 'side', '72の法則', [li(fmt('72 ÷ 3 = <b>{0}年</b>で2倍', DBL)), li(fmt('確認：1.03<sup>24</sup> = {0}', comp(24) / P0 > 2 ? (comp(24) / P0).toFixed(2) : '?')), li('借金やインフレにも使える。')]);
          paint(a, AX + ' ' + SB + ' ' + KB + ' ts tk side');
        }, wait: 3800 },
        { line: N.at('h3', 'r1'), say: '本当に得をする分は<b>実質</b>金利、つまり名目金利からインフレを引いたものです。金利3%でインフレ2%なら、買える力は約<b>1%</b>しか増えません。', run: function (a) {
          tags(a);
          side(a, p + 'side', '名目金利と実質金利', [li('名目金利：<b>3%</b>'), li('インフレ：<b>2%</b>'), li('実質金利 ≈ <b>1%</b>', 'ecb-hi'), li('インフレが金利を上回ると、貯蓄の価値は減る。')]);
          paint(a, AX + ' ' + KB + ' side');
        }, wait: 3800 },
        { line: N.at('h4', 'l1', 'l2'), say: '借りる人には同じ計算が逆に働きます。¥3,000,000を5年で借りると、<b>4%</b>の利息は2%の約<b>2倍</b>です。', run: function (a) {
          side(a, p + 'side', '月々の返済額', [li(fmt('2%：月<b>{0}</b>', yen(Math.round(L[0].m)))), li(fmt('4%：月<b>{0}</b>', yen(Math.round(L[1].m)))), li('同じローン、同じ期間：変わったのは金利だけ。')]);
          paint(a, 'lh ll0 ll1 lb0 lb1 side');
        }, wait: 4000 },
        { line: N.at('h1'), say: '金利は<b>リスク</b>、<b>期間</b>、予想<b>インフレ</b>、そしてほかの金利の土台となる<b>中央銀行</b>の政策金利で変わります。', run: function (a) {
          side(a, p + 'side', '金利を決めるもの', [li('リスクの高い借り手 → 高い金利。'), li('カードローンは住宅ローンよりはるかに高い。'), li('中央銀行が動くと、多くの金利が続く。')]);
          paint(a, 'f0 f1 f2 f3 fr side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: '金利は時間の価格です。複利は早く貯める人に報い、長く高い借金を罰します。', run: function (a) {
          tags(a);
          side(a, p + 'side', 'まとめ', [li('複利＝利息にも利息。'), li('2倍になる年数は72の法則で。'), li('実質金利 ≈ 名目 − インフレ。')]);
          paint(a, AX + ' ' + SB + ' ' + KB + ' ts tk side moral');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'elasticity': {
      facts: [
        ['需要の価格弾力性', '需要量の変化率 ÷ 価格の変化率（正の数で表す）'],
        ['弾力的', '1超：数量が価格以上に反応する。値上げで売上が減る'],
        ['非弾力的', '1未満：数量の反応が価格より小さい。値上げで売上が増える'],
        ['単位弾力的', 'ちょうど1：売上は変わらない'],
        ['中間点法', '元の値と新しい値の平均を使うので、上げても下げても同じ答えになる'],
        ['所得弾力性 / 交差弾力性', '所得の変化 / 別の財の価格への反応']
      ],
      pitfalls: [
        'すべての価格で弾力性が同じと思うこと。直線の需要曲線では、曲線上で弾力性が変わる。',
        '時間を無視すること。長期では買い手はもっと調整する（新しい習慣、代替品）。',
        '売上と利益を混同すること。値下げで売上が増えても、コストが増えれば利益は減りうる。'
      ],
      uses: [
        '小売や旅行の価格担当チームは、展開前に小さな価格変更をテストする。',
        '政府がたばこや燃料に課税するのは、需要が非弾力的で税収が安定することも理由の一つ。',
        'サブスクリプション事業は、値上げ後に何人が解約するかを推定する。'
      ],
      interview: [
        { q: '当社製品の弾力性は約0.4です。値上げすべきですか？', a: '数量の減り方が価格の上がり方より小さいので、売上はおそらく増えます。利益、競合、長期の反応を確認し、まず小さなグループでテストしましょう。' },
        { q: '1つのブランドの需要が、製品全体の需要より弾力的なのはなぜですか？', a: '1つのブランドには近い代替品（ほかのブランド）があります。製品全体では代わりが少ないので、全体の価格への反応は小さくなります。' }
      ]
    },
    'gdp-measure': {
      facts: [
        ['GDP', '一国で一定期間に生産された最終財・サービスの市場価値'],
        ['付加価値', '企業の売上から、ほかの企業から買った投入物を引いたもの'],
        ['支出アプローチ', 'C + I + G + (X − M)'],
        ['実質GDP', '一定の価格で測ったGDP。量の変化だけを示す'],
        ['GDPデフレーター', '名目GDP ÷ 実質GDP × 100：幅広い物価指数'],
        ['GNI（国民総所得）', '国の居住者が得た所得。海外からの所得も含む']
      ],
      pitfalls: [
        '付加価値ではなく中間財を数えること（二重計算）。',
        'インフレ率が大きく違う年どうしで名目GDPを比べること。',
        'GDPを幸福度と読むこと。余暇、健康、環境、格差は含まれない。'
      ],
      uses: [
        '中央銀行や政府は四半期GDPを見て、景気が過熱しているか減速しているかを判断する。',
        '企業はGDP予測を売上や採用の計画に使う。',
        '投資家は投資先を決めるとき、国ごとのGDP成長を比べる。'
      ],
      interview: [
        { q: '日本の自動車メーカーがアメリカで車を作ります。どの国のGDPに数えられますか？', a: 'アメリカのGDPです。GDPは国内での生産を数えるからです。日本に送られる利益は日本のGDPではなくGNIに入ります。' },
        { q: '名目GDPが4%増え、物価も4%上がりました。経済は成長しましたか？', a: '実質GDPはほぼ横ばいです。増えた分はすべて物価上昇によるもので、生産は増えていません。' }
      ]
    },
    'inflation-cpi': {
      facts: [
        ['インフレ', '物価水準の全般的かつ持続的な上昇'],
        ['CPI', '消費者物価指数：決まったバスケットの財・サービスの費用の推移'],
        ['指数', '今のバスケット費用 ÷ 基準期間のバスケット費用 × 100'],
        ['デフレ', '物価の全般的な下落'],
        ['実質賃金', 'インフレ調整後の賃金：給料で買えるもの'],
        ['2%目標', '日本銀行（2013年から）を含む多くの中央銀行が約2%のインフレを目指している']
      ],
      pitfalls: [
        '1つの価格（米）の上昇を、物価全体の上昇であるインフレと混同すること。',
        '重みを無視すること。バスケットの大きな品目が指数を最も動かす。',
        'インフレ率の低下を物価の下落と思うこと。物価は上がり続けており、上がり方が緩やかになっただけ。'
      ],
      uses: [
        '賃金交渉では、実質賃金を保つ昇給を求める根拠にCPIを使う。',
        '年金や給付の一部は物価指数で調整される。',
        '企業は投入物価格のインフレを追い、自社の価格改定を計画する。'
      ],
      interview: [
        { q: '中央銀行が0%ではなく約2%のインフレを目標にするのはなぜですか？', a: '少しのインフレがあると、不況時に実質金利を下げる余地ができます。また、支出の先送りを招きうるデフレのリスクを避けられます。' },
        { q: '給料が3%上がり、インフレは4%でした。暮らしは良くなりましたか？', a: 'いいえ。実質賃金は約1%下がり、給料で買えるものは1年前より減りました。' }
      ]
    },
    'interest-compound': {
      facts: [
        ['金利', 'お金を借りる価格。年率%で表す'],
        ['複利', '過去の利息にもつく利息：価値＝元本 × (1 + r)ⁿ'],
        ['72の法則', '2倍になる年数 ≈ 72 ÷ 金利（%）'],
        ['実質金利', '≈ 名目金利 − インフレ'],
        ['実質年率（APR）', '一部の手数料を含めた、ローンの年間コスト'],
        ['固定と変動', '固定金利は変わらない。変動金利は市場金利に連動する']
      ],
      pitfalls: [
        '月々の返済額だけでローンを比べること。期間を延ばすと返済額は下がるが、利息の合計は増える。',
        '貯蓄の利回りを判断するとき、インフレを忘れること。',
        '借金の複利を無視すること。未払いのカード残高はすぐに増える。'
      ],
      uses: [
        '2つの銀行の住宅ローン案を比べる。',
        '目標まで貯蓄が育つのに何年かかるか計画する。',
        '企業が銀行ローンのコストとプロジェクトの利回りを比べる。'
      ],
      interview: [
        { q: 'どちらが多く増えますか：100万円を5%で10年、それとも2.5%で20年？', a: '5%で10年 ≈ 163万円、2.5%で20年 ≈ 164万円。ほぼ同じです。長い期間の複利が、低い金利をほぼ埋め合わせます。' },
        { q: '預金金利が1%でインフレが3%です。実質リターンは？', a: '約−2%です。円では増えますが、買えるものは毎年減ります。' }
      ]
    }
  });
})();
