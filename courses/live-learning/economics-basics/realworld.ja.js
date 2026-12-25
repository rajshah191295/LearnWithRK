/* Economics Basics track: Real world lessons (level 'pro').
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights its note lines, found by key
 * with N.at(...), so translated notes never break the lookup. Every step paints its full end state (paint() shows exactly
 * the listed items and draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared) and realworld.css. Every class and id starts with ecb-. */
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

  /* ======================= 11. Raising prices when costs rise ======================= */
  (function () {
    var p = 'ecb-k-';
    var N = notes('cost-pass-through', [
      ['h1', '# こもれびコーヒー · 東京の1店舗 · 月あたり'],
      ['c1', '1杯の原価 ¥180 → ¥220（豆、牛乳、エネルギー）'],
      ['c2', '価格¥480 · 10,000杯 · 利益¥3.0M → ¥2.6M'],
      ['b1', ''],
      ['h2', '# 選択肢（弾力性の推定1.2）'],
      ['o1', '据え置き¥480：¥2.60M'],
      ['o2', 'A · ¥520：杯数−10% → ¥2.70M'],
      ['o3', 'B · ¥550：杯数−17.5% → ¥2.72M、常連の離脱が多い'],
      ['b2', ''],
      ['h3', '# 弾力性が実は2.0なら'],
      ['r1', 'A ¥2.50M · B ¥2.34M：どちらも据え置きより悪い'],
      ['r2', 'Aの損益分岐：杯数の減少は最大13.3%まで'],
      ['b3', ''],
      ['h4', '# 計画'],
      ['p1', 'Aを2店舗で4週間テストし、似た店舗と比べる'],
      ['p2', '早めに告知し、理由を説明し、¥480の小さいサイズを残す'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '根拠に基づく価格設定：推定し、テストし、それから展開']
    ]);
    var P0 = 480, C0 = 180, C1 = 220, Q0 = 10000;
    var vol = function (P, e) { return Q0 * (1 - e * (P - P0) / P0); };
    var profit = function (P, e, c) { return (P - (c === undefined ? C1 : c)) * vol(P, e); };
    var OPT = [['以前', P0, C0], ['据え置き', P0, C1], ['A ¥520', 520, C1], ['B ¥550', 550, C1]];
    var E = [1.2, 2.0];
    var PR = OPT.map(function (o) { return E.map(function (e) { return profit(o[1], e, o[2]); }); });
    var BE = 100 * (1 - profit(P0, 0) / (520 - C1) / Q0);
    if (PR[0][0] !== 3000000 || PR[1][0] !== 2600000 || !close(PR[2][0], 2700000, 1e-6) || !close(PR[3][0], 2722500, 1e-6) ||
      !close(PR[2][1], 2500000, 1e-6) || !close(PR[3][1], 2337500, 1e-6) || !close(vol(520, 1.2), 9000, 1e-9) || !close(vol(550, 1.2), 8250, 1e-9) ||
      !close(BE, 13.33, 0.01)) throw new Error('cost-pass-through: data');
    var BASE = 330, SC = 1 / 15000, GX = function (k) { return 44 + k * 102; };
    var html = svg(wire(p + 'base', 'M 24 ' + BASE + ' L 444 ' + BASE, { marker: 'none', cls: 'ecb-ax' }) +
        wire(p + 'hold', 'M 24 ' + (BASE - PR[1][0] * SC) + ' L 444 ' + (BASE - PR[1][0] * SC), { marker: 'none', cls: 'ecb-guide' })) +
      /* cost stacks */
      [[0, C0, '以前'], [1, C1, '現在']].map(function (r) {
        var y = 90 + r[0] * 90, k = r[0];
        return I(p + 'sl' + k, 20, y, r[2], { w: 70, h: 44, cls: 'ecb-bl hidden' }) +
          I(p + 'sc' + k, 98, y, fmt('原価 ¥{0}', r[1]), { w: Math.round(r[1] * 0.7), h: 44, cls: 'ecb-seg red hidden' }) +
          I(p + 'sm' + k, 98 + Math.round(r[1] * 0.7), y, fmt('利幅 ¥{0}', P0 - r[1]), { w: Math.round((P0 - r[1]) * 0.7), h: 44, cls: 'ecb-seg green hidden' });
      }).join('') +
      I(p + 'sh', 30, 50, fmt('¥{0}の1杯', P0), { w: 400, cls: 'ecb-cap hidden' }) +
      /* profit bars */
      OPT.map(function (o, k) {
        return E.map(function (e, j) {
          var v = PR[k][j], h = Math.round(v * SC);
          return I(p + 'b' + k + j, GX(k) + j * 42, BASE - h, (v / 1e6).toFixed(2), { w: 38, h: h, cls: 'ecb-bar ecb-v ' + (k === 0 ? 'gray' : j ? 'red' : 'blue') + ' hidden' });
        }).join('') + I(p + 'l' + k, GX(k) - 10, BASE + 6, o[0], { w: 100, cls: 'ecb-cap ecb-c hidden' });
      }).join('') +
      I(p + 'ph', 30, 30, '月の粗利（百万円）', { w: 410, cls: 'ecb-cap hidden' }) +
      I(p + 'key', 40, 366, '<span class="ecb-mini blue" style="width:14px"></span>弾力性 1.2 <span class="ecb-mini red" style="width:14px;margin-left:10px"></span>弾力性 2.0', { cls: 'ecb-cap hidden' }) +
      I(p + 'pilot', 30, 60, '', { w: 410, cls: 'card blue ecb-side hidden' }) +
      sideCard(p + 'side', 460, 24, 322) +
      moral(p + 'moral', '損益分岐を知り、小さくテストしてから決める');
    var paint = stage(p, html);
    var STACK = 'sh sl0 sc0 sm0 sl1 sc1 sm1', AX = 'base ph l0 l1 l2 l3';
    S.push({
      level: 'pro', id: 'cost-pass-through', title: 'コストが上がったときの値上げ', pillar: '価格設定', file: 'pricing.md',
      tag: '原価が1杯¥40上がりました。カフェは値上げすべきか、するならいくらか？ <b>弾力性</b>、<b>損益分岐</b>、<b>テスト</b>を使います。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'c1'), say: 'こもれびコーヒー（架空）はラテを¥480で売っています。豆、牛乳、エネルギーで1杯の原価が<b>¥180から¥220</b>に上がりました。', run: function (a) {
          side(a, p + 'side', '利幅の圧迫', [li('輸入豆が値上がりした。円安も一因。'), li(fmt('1杯の利幅：¥{0} → <b>¥{1}</b>', P0 - C0, P0 - C1), 'ecb-no')]);
          paint(a, STACK + ' side');
        }, wait: 3800 },
        { line: N.at('c2', 'o1'), say: '月10,000杯なら、何もしなければ粗利は<b>¥3.0Mから¥2.6M</b>に減ります。価格を据え置くことも1つの決定です。', run: function (a) {
          side(a, p + 'side', '何もしない', [li(fmt('以前：¥{0} × {1} = <b>¥{2}</b>', P0 - C0, num(Q0), num(PR[0][0]))), li(fmt('現在：¥{0} × {1} = <b>¥{2}</b>', P0 - C1, num(Q0), num(PR[1][0])), 'ecb-no')]);
          paint(a, AX + ' b00 b10 side');
        }, wait: 3800 },
        { line: N.at('h2', 'o2'), say: '昨年の小さな価格変更から、弾力性は約<b>1.2</b>と推定されます。¥520（+8.3%）では杯数が約10%減って9,000杯、利益は<b>¥2.70M</b>です。', run: function (a) {
          side(a, p + 'side', '案A · ¥520', [li(fmt('価格 +{0}% × 1.2 = 杯数 −{1}%', (100 * 40 / P0).toFixed(1), (1.2 * 100 * 40 / P0).toFixed(0))), li(fmt('(¥520 − ¥220) × {0} = <b>¥{1}</b>', num(vol(520, 1.2)), num(PR[2][0])), 'ecb-yes')]);
          paint(a, AX + ' hold b00 b10 b20 side');
        }, wait: 4000 },
        { line: N.at('o3'), say: '¥550では利益は少し高い<b>¥2.72M</b>ですが、月1,750杯減ります。隣のコンビニを試す常連が増え、戻ってこないかもしれません。', run: function (a) {
          side(a, p + 'side', '案B · ¥550', [li(fmt('杯数 −{0}% → {1}', (1.2 * 100 * 70 / P0).toFixed(1), num(vol(550, 1.2)))), li(fmt('利益 <b>¥{0}</b>', num(PR[3][0])))]);
          paint(a, AX + ' hold b00 b10 b20 b30 side');
        }, wait: 4000 },
        { line: N.at('h3', 'r1'), say: '弾力性はあくまで<b>推定</b>です。買い手の反応が2.0なら、どちらの値上げも据え置きより利益が<b>少なく</b>なります：A ¥2.50M、B ¥2.34M。', run: function (a) {
          side(a, p + 'side', '感応度分析', ['<table class="ecb-tbl"><tr><th></th><th>弾力性1.2</th><th>弾力性2.0</th></tr>' +
            OPT.slice(1).map(function (o, k) { return '<tr><td>' + o[0] + '</td><td>' + (PR[k + 1][0] / 1e6).toFixed(2) + '</td><td>' + (PR[k + 1][1] / 1e6).toFixed(2) + '</td></tr>'; }).join('') + '</table>',
            li('Bのほうがリスクの高い賭け。', 'ecb-no')]);
          paint(a, AX + ' hold key b00 b10 b11 b20 b21 b30 b31 side');
        }, wait: 4200 },
        { line: N.at('r2'), say: 'もっと明快な問い：Aは何杯まで減っても据え置きに勝つか？ ¥2.6M ÷ ¥300 = 8,667杯なので、<b>13.3%</b>までの減少です。', run: function (a) {
          side(a, p + 'side', '損益分岐の数量', [li(fmt('¥{0} ÷ ¥{1} ≈ {2}杯', num(PR[1][0]), 520 - C1, num(PR[1][0] / (520 - C1)))), li(fmt('杯数の減少が<b>{0}%</b>未満ならAの勝ち。', BE.toFixed(1)), 'ecb-hi')]);
          paint(a, AX + ' hold key b10 b20 b21 side');
        }, wait: 4000 },
        { line: N.at('h4', 'p1'), say: 'だから<b>テスト</b>します。12店舗のうち2店舗で4週間¥520にし、¥480のままの似た店舗と杯数を比べます。', run: function (a) {
          a.text(p + 'pilot', hd('テスト計画') + li('<b>テスト</b>：2店舗で¥520 · <b>比較対象</b>：似た2店舗で¥480。') +
            li('<b>測るもの</b>：1日の杯数、常連の来店、平均客単価。') + li(fmt('<b>中止基準</b>：杯数が{0}%超減ったら元に戻す。', Math.round(BE))));
          side(a, p + 'side', 'なぜ比較対象が必要？', [li('天気、休日、近くの新しいオフィスも売上を変える。'), li('似た店舗と比べると、価格の効果を切り分けられる。')]);
          paint(a, 'pilot side');
        }, wait: 4200 },
        { line: N.at('p2'), say: '値上げの仕方も大事です。日本では企業はふつう理由を添えて価格改定を<b>事前に告知</b>します。こっそりカップを小さくするのは批判されがちです。', run: function (a) {
          a.text(p + 'pilot', hd('ほかの手段') + li('価格に敏感な常連向けに¥480の小さいサイズを残す。') + li('プレミアムサイズやペストリー付きのセットを加える。') + li('無駄を減らす：牛乳、営業時間、エネルギー。'));
          side(a, p + 'side', '伝え方', [li('2週間前に店内で告知する。'), li('何が変わったかを伝える（豆、牛乳、エネルギー）。'), li('こっそりカップを小さくするのは<b>ステルス値上げ</b>と呼ばれ、信頼を損ないうる。', 'ecb-no')]);
          paint(a, 'pilot side');
        }, wait: 4200 },
        { line: N.at('h5', 't1'), say: 'コストの上昇は選択を迫ります。価格ではなく<b>利益</b>で選択肢を比べ、損益分岐を知り、小さなテストに決めさせましょう。', run: function (a) {
          side(a, p + 'side', 'まとめ', [li('価格据え置きもコストのある選択。'), li('弾力性は推定：感応度分析をする。'), li('損益分岐の数量＋テスト＋明確なメッセージ。')]);
          paint(a, AX + ' hold key b00 b10 b11 b20 b21 b30 b31 side moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 12. A weak yen: winners and losers ======================= */
  (function () {
    var p = 'ecb-l-';
    var N = notes('weak-yen', [
      ['h1', '# 為替レート'],
      ['x1', 'ある通貨を別の通貨で表した価格：1ドルあたりの円'],
      ['x2', '1ドル¥110 → ¥150 ＝ 円安'],
      ['b1', ''],
      ['h2', '# 得をする人、損をする人'],
      ['w1', '輸出企業：$50,000の機械 → ¥5.5Mが¥7.5Mに'],
      ['w2', '輸入企業：月$200,000の豆 → ¥22Mが¥30Mに'],
      ['w3', 'インバウンド観光は増加 · 家計は輸入品に多く払う'],
      ['b2', ''],
      ['h3', '# 企業にできること'],
      ['d1', 'コストを転嫁 · 吸収 · 仕入れ先を変える'],
      ['d2', '為替予約：6か月間¥140に固定 → ¥28M'],
      ['d3', 'ナチュラルヘッジ：費用と売上の通貨をそろえる'],
      ['b3', ''],
      ['h5', '# まとめ'],
      ['t1', '1つの予測ではなく、レートの幅で計画する']
    ]);
    var R0 = 110, R1 = 150, FWD = 140, MACH = 50000, BEANS = 200000;
    var M = function (usd, r) { return usd * r / 1e6; };
    var SCN = [130, 150, 155];
    if (M(MACH, R0) !== 5.5 || M(MACH, R1) !== 7.5 || M(BEANS, R0) !== 22 || M(BEANS, R1) !== 30 || M(BEANS, FWD) !== 28 ||
      Math.round(100 * (R1 / R0 - 1)) !== 36 || M(BEANS, SCN[0]) !== 26 || M(BEANS, SCN[2]) !== 31) throw new Error('weak-yen: data');
    var GX0 = 40, GW = 400, gx = function (r) { return GX0 + (r - 100) / 60 * GW; };
    var XS = 40, IS = 10;
    var html = svg(wire(p + 'track', 'M ' + GX0 + ' 76 L ' + (GX0 + GW) + ' 76', { marker: 'none', cls: 'ecb-ax' })) +
      I(p + 'ticks', 0, 0, [100, 110, 120, 130, 140, 150, 160].map(function (r) { return '<span class="ecb-xt" style="left:' + gx(r) + 'px;top:86px">¥' + r + '</span>'; }).join(''), { w: 800, h: 450, cls: 'ecb-axl hidden' }) +
      I(p + 'gh', GX0, 30, '1米ドルあたりの円', { w: 160, cls: 'ecb-cap hidden' }) +
      I(p + 'gs', GX0 + 170, 30, '← 円高 · 円安 →', { w: 230, cls: 'ecb-cap ecb-r hidden' }) +
      I(p + 'mk', gx(R0) - 9, 67, '', { w: 18, h: 18, cls: 'ecb-dot purple hidden' }) +
      I(p + 'mt', gx(R0) - 40, 104, '', { w: 80, cls: 'ecb-tag purple ecb-c hidden' }) +
      I(p + 'xl', 20, 150, '<div><b>みなとロボティクス</b><br><small>輸出企業 · 機械1台</small></div>', { w: 124, h: 44, cls: 'ecb-bl hidden' }) +
      I(p + 'xb', 152, 150, '', { w: 220, h: 44, cls: 'ecb-bar green hidden' }) +
      I(p + 'il', 20, 220, '<div><b>さくらフーズ</b><br><small>輸入企業 · 月の豆代</small></div>', { w: 124, h: 44, cls: 'ecb-bl hidden' }) +
      I(p + 'ib', 152, 220, '', { w: 220, h: 44, cls: 'ecb-bar red hidden' }) +
      I(p + 'hl', 20, 290, '<div><b>ヘッジあり</b><br><small>¥140で為替予約</small></div>', { w: 124, h: 44, cls: 'ecb-bl hidden' }) +
      I(p + 'hb', 152, 290, fmt('¥{0}M', M(BEANS, FWD)), { w: Math.round(M(BEANS, FWD) * IS), h: 44, cls: 'ecb-bar blue hidden' }) +
      I(p + 'ht', 152 + Math.round(M(BEANS, FWD) * IS) + 8, 300, '何が起きても固定', { w: 160, cls: 'ecb-cap hidden' }) +
      sideCard(p + 'side', 460, 24, 322) +
      moral(p + 'moral', '為替の動きは、得をする人と損をする人の間でお金を動かす');
    var paint = stage(p, html);
    var G = 'track ticks gh gs mk mt';
    var rate = function (a, r) {
      a.move(p + 'mk', Math.round(gx(r) - 9), 67);
      a.move(p + 'mt', Math.round(gx(r) - 40), 104); a.text(p + 'mt', '¥' + r);
      a.css(p + 'xb', 'width', Math.round(M(MACH, r) * XS) + 'px'); a.text(p + 'xb', fmt('¥{0}M', M(MACH, r).toFixed(1)));
      a.css(p + 'ib', 'width', Math.round(M(BEANS, r) * IS) + 'px'); a.text(p + 'ib', fmt('¥{0}M', M(BEANS, r)));
    };
    S.push({
      level: 'pro', id: 'weak-yen', title: '円安：得をする人、損をする人', pillar: '貿易', file: 'weak-yen.md',
      tag: '円安になると輸出企業は円での収入が増え、輸入企業は支払いが増えます。レートの<b>幅</b>で計画しましょう。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'x1'), say: '<b>為替レート</b>は、ある通貨を別の通貨で表した価格です。1ドル¥110なら、$1は¥110です。', run: function (a) {
          rate(a, R0);
          side(a, p + 'side', 'レートの読み方', [li('<b>1米ドルあたりの円</b>で表す。'), li('1ドルあたりの円が増える＝<b>円安</b>。'), li('レートは金利、貿易、リスクで動く。')]);
          paint(a, G + ' side');
        }, wait: 3600 },
        { line: N.at('x2'), say: '円が<b>¥150</b>まで下がります。1ドルを買うのに36%多くの円が必要です。実際、2022〜2024年には円が1ドル¥150を超えて下がることがありました。', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', '円安', [li(fmt('1ドル ¥{0} → ¥{1}', R0, R1)), li('日米の大きな金利差が理由の一つでした。')]);
          paint(a, G + ' side');
        }, wait: 3800 },
        { line: N.at('h2', 'w1'), say: 'みなとロボティクスは機械を<b>$50,000</b>で売ります。¥110なら¥5.5M、¥150なら同じ機械で<b>¥7.5M</b>です。', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', '輸出企業：得をする', [li('同じドル価格で、円が増える。', 'ecb-yes'), li('あるいはドル価格を下げて受注を増やす。'), li('ただし輸入部品やエネルギーも高くなる。')]);
          paint(a, G + ' xl xb side');
        }, wait: 3800 },
        { line: N.at('w2'), say: 'さくらフーズは月<b>$200,000</b>のコーヒー豆を輸入しています。支払いは¥22Mから<b>¥30M</b>に増えます。', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', '輸入企業：損をする', [li(fmt('費用が月+¥{0}M。', M(BEANS, R1) - M(BEANS, R0)), 'ecb-no'), li('その豆を買うカフェが次に影響を受ける。')]);
          paint(a, G + ' xl xb il ib side');
        }, wait: 3800 },
        { line: N.at('w3'), say: '訪問者にとって日本は安くなり、インバウンド観光は2024年に過去最多になりました。家計は輸入燃料や食品に多く払います。', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', '経済全体では', [li('<b>得をする</b>：輸出企業、観光、海外収入のある企業。', 'ecb-yes'), li('<b>損をする</b>：輸入企業、輸入エネルギーや食品を買う家計。', 'ecb-no')]);
          paint(a, G + ' xl xb il ib side');
        }, wait: 3800 },
        { line: N.at('h3', 'd1'), say: 'さくらフーズは、コストを<b>転嫁</b>する（売上減のリスク）、<b>吸収</b>する（利益減）、ほかの仕入れ先に<b>切り替える</b>ことができます。', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', '選択肢', [li('<b>転嫁</b>：カフェへの価格を上げる。'), li('<b>吸収</b>：しばらく低い利幅を受け入れる。'), li('<b>切り替え</b>：ほかの産地やブレンド。'), li('<b>ヘッジ</b>：レートを前もって固定する。')]);
          paint(a, G + ' il ib side');
        }, wait: 3800 },
        { line: N.at('d2'), say: '<b>為替予約</b>で今後6か月、1ドル¥140に固定します。円が130になっても155になっても、支払いは<b>¥28M</b>です。', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', 'ヘッジあり・なし（月あたり）', ['<table class="ecb-tbl"><tr><th>レート</th><th>ヘッジなし</th><th>ヘッジあり</th></tr>' +
            SCN.map(function (r) { return '<tr><td>¥' + r + '</td><td>¥' + M(BEANS, r) + 'M</td><td>¥' + M(BEANS, FWD) + 'M</td></tr>'; }).join('') + '</table>',
            li('ヘッジで買えるのは<b>確実性</b>で、より良い価格ではありません。¥130なら多く払うことになります。')]);
          paint(a, G + ' il ib hl hb ht side');
        }, wait: 4200 },
        { line: N.at('d3'), say: '<b>ナチュラルヘッジ</b>は通貨をそろえます。部品もドルで買う輸出企業や、顧客の近くで生産する企業は、どんな動きにも影響を受けにくくなります。', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', 'ナチュラルヘッジ', [li('ドルの費用がドルの売上を相殺する。'), li('多くの日本メーカーが海外で生産するのは、これも理由の一つ。'), li('ヘッジ商品は複雑：銀行と公式のルールで確認する。')]);
          paint(a, G + ' xl xb il ib side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: '為替レートを確実に予測できる人はいません。<b>誰が得をし、誰が損をするか</b>を知り、レートの幅で計画しましょう。一般的な教育であり、投資助言ではありません。', run: function (a) {
          rate(a, R1);
          side(a, p + 'side', 'まとめ', [li('円安：輸出と観光は得、輸入企業は支払い増。'), li('選ぶ：転嫁、吸収、切り替え、ヘッジ。'), li('1つの数字ではなく幅で計画する。')]);
          paint(a, G + ' xl xb il ib hl hb side moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 13. When interest rates rise ======================= */
  (function () {
    var p = 'ecb-m-';
    var N = notes('rate-rise', [
      ['h1', '# ゼロ金利近くが何年も続いた後の金利上昇'],
      ['a1', '変動金利の借り手が最初に影響を受け、預金者は得をする'],
      ['b1', ''],
      ['h2', '# 田中金属 · ¥100Mの変動金利ローン'],
      ['f1', '1.0% → 1.5%：利息 年¥1.0M → ¥1.5M'],
      ['f2', 'インタレスト・カバレッジ：利益¥6M ÷ 利息＝6.0× → 4.0×'],
      ['f3', '2.5%でのストレステスト：¥2.5M、カバレッジ2.4×'],
      ['f4', '新しい機械は4%を稼ぐ：ローン金利との差が縮む'],
      ['b2', ''],
      ['h3', '# 伊藤家 · ¥30Mの変動金利住宅ローン、35年'],
      ['m1', '0.5% → 1.0%：月¥77,876 → ¥84,686'],
      ['m2', '契約を確認：返済額変更のルールは契約ごとに違う'],
      ['b3', ''],
      ['h4', '# 預金者'],
      ['s1', '¥5Mの預金：0.02% → 0.2% ＝ 年¥1,000 → ¥10,000'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '必要になる前に、高い金利でストレステストを']
    ]);
    var LOAN = 100e6, OP = 6e6, RT = [0.01, 0.015, 0.025];
    var INT = RT.map(function (r) { return LOAN * r; }), COV = INT.map(function (i) { return OP / i; });
    var RET = 0.04;
    var pay = function (P, y, n) { var r = y / 12; return P * r / (1 - Math.pow(1 + r, -n)); };
    var MR = [0.005, 0.01, 0.015], MP = MR.map(function (r) { return pay(30e6, r, 420); });
    var DEP = 5e6, DR = [0.0002, 0.002], DI = DR.map(function (r) { return DEP * r; });
    if (Math.round(INT[0]) !== 1e6 || Math.round(INT[1]) !== 1.5e6 || Math.round(INT[2]) !== 2.5e6 || !close(COV[0], 6) || !close(COV[1], 4) || !close(COV[2], 2.4) ||
      Math.round(MP[0]) !== 77876 || Math.round(MP[1]) !== 84686 || Math.round(MP[2]) !== 91855 || Math.round(DI[0]) !== 1000 || Math.round(DI[1]) !== 10000) throw new Error('rate-rise: data');
    var BASE = 320;
    var vbar = function (id, x, h, label, t) { return I(p + id, x, BASE - h, label, { w: 64, h: h, cls: 'ecb-bar ecb-v ' + t + ' hidden' }); };
    var cap = function (id, x, text) { return I(p + id, x - 18, BASE + 6, text, { w: 100, cls: 'ecb-cap ecb-c hidden' }); };
    var html = svg(wire(p + 'base', 'M 24 ' + BASE + ' L 444 ' + BASE, { marker: 'none', cls: 'ecb-ax' }) +
        wire(p + 'ret', 'M 24 ' + (BASE - RET * 100 * 55) + ' L 444 ' + (BASE - RET * 100 * 55), { marker: 'none', cls: 'ecb-green ecb-ghost' })) +
      [['企業', '田中金属 · ローン', '↓ 支払い増', 'red'], ['家計', '伊藤家 · 住宅ローン', '↓ 支払い増', 'amber'], ['預金者', '預金口座', '↑ 受け取り増', 'green']].map(function (n, k) {
        return I(p + 'a' + k, 40, 50 + k * 96, '<b>' + n[0] + ' · ' + n[1] + '</b><small>' + n[2] + '</small>', { w: 380, h: 64, cls: 'ecb-node ' + n[3] + ' hidden' });
      }).join('') +
      I(p + 'fh', 30, 30, '田中金属 · 年間の利息（百万円）', { w: 410, cls: 'ecb-cap hidden' }) +
      INT.map(function (v, k) { return vbar('i' + k, 70 + k * 130, Math.round(v / 1e6 * 80), (v / 1e6).toFixed(1), ['blue', 'amber', 'red'][k]) + cap('ic' + k, 70 + k * 130, (RT[k] * 100).toFixed(1) + '%'); }).join('') +
      COV.map(function (c, k) { return I(p + 'cv' + k, 70 + k * 130 - 22, BASE - Math.round(INT[k] / 1e6 * 80) - 32, fmt('カバレッジ {0}×', c.toFixed(1)), { w: 108, cls: 'ecb-tag ' + ['blue', 'amber', 'red'][k] + ' hidden' }); }).join('') +
      I(p + 'rh', 30, 30, '機械の利回りとローン金利（年%）', { w: 410, cls: 'ecb-cap hidden' }) +
      I(p + 'rl', 300, BASE - RET * 100 * 55 - 26, fmt('機械の利回り {0}%', RET * 100), { cls: 'ecb-lbl green hidden' }) +
      RT.map(function (r, k) { return vbar('r' + k, 70 + k * 130, Math.round(r * 100 * 55), (r * 100).toFixed(1) + '%', ['blue', 'amber', 'red'][k]) + cap('rc' + k, 70 + k * 130, fmt('差 {0} pt', ((RET - r) * 100).toFixed(1))); }).join('') +
      I(p + 'mh', 30, 30, '伊藤家 · 月々の返済額', { w: 410, cls: 'ecb-cap hidden' }) +
      MP.map(function (v, k) { return vbar('m' + k, 70 + k * 130, Math.round((v - 60000) / 150), yen(Math.round(v)), ['blue', 'amber', 'red'][k]) + cap('mc' + k, 70 + k * 130, (MR[k] * 100).toFixed(1) + '%'); }).join('') +
      I(p + 'mz', 30, BASE + 40, '変化が見えるよう、棒は¥60,000から始まる', { w: 410, cls: 'ecb-cap hidden' }) +
      I(p + 'dh', 30, 30, '¥5Mの預金 · 年間の利息（税引前）', { w: 410, cls: 'ecb-cap hidden' }) +
      DI.map(function (v, k) { return vbar('d' + k, 120 + k * 160, Math.round(v / 50), yen(v), k ? 'green' : 'gray') + cap('dc' + k, 120 + k * 160, (DR[k] * 100).toFixed(2) + '%'); }).join('') +
      sideCard(p + 'side', 460, 24, 322) +
      moral(p + 'moral', '自分のリスクを知り、高い金利で試し、余裕資金を持つ');
    var paint = stage(p, html);
    S.push({
      level: 'pro', id: 'rate-rise', title: '金利が上がるとき', pillar: 'お金', file: 'rate-rise.md',
      tag: '金利の上昇は、<b>変動金利</b>の事業ローン、住宅ローン、預金口座に違う形で効きます。起きる前にストレステストをしましょう。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'a1'), say: '日本ではゼロ近い金利が何年も続いた後、金利が上がり始めました。誰が影響を受けるでしょう？ まず<b>変動金利の借り手</b>、そして<b>預金者</b>は得をします。', run: function (a) {
          side(a, p + 'side', '3つの架空のケース', [li('銀行ローンのある金属部品メーカー。'), li('住宅ローンのある家族。'), li('銀行預金のある預金者。')]);
          paint(a, 'a0 a1 a2 side');
        }, wait: 3600 },
        { line: N.at('h2', 'f1'), say: '田中金属は変動金利で<b>¥100M</b>を借りています。1.0%から1.5%への上昇で、年間の利息は<b>¥1.0Mから¥1.5M</b>に増えます。', run: function (a) {
          side(a, p + 'side', '田中金属', [li(fmt('¥100M × {0}% = ¥{1}M', (RT[0] * 100).toFixed(1), (INT[0] / 1e6).toFixed(1))), li(fmt('¥100M × {0}% = <b>¥{1}M</b>', (RT[1] * 100).toFixed(1), (INT[1] / 1e6).toFixed(1)), 'ecb-no')]);
          paint(a, 'base fh i0 i1 ic0 ic1 side');
        }, wait: 3800 },
        { line: N.at('f2'), say: '<b>インタレスト・カバレッジ</b>＝営業利益 ÷ 利息。利益¥6Mなら<b>6.0×</b>から<b>4.0×</b>に下がります。銀行はこの数字を見ています。', run: function (a) {
          side(a, p + 'side', 'インタレスト・カバレッジ', [li('利益で利息を何回払えるか。'), li('カバレッジが低い＝悪い年への余裕が少ない。')]);
          paint(a, 'base fh i0 i1 ic0 ic1 cv0 cv1 side');
        }, wait: 3800 },
        { line: N.at('f3'), say: '<b>ストレステスト</b>はこう問います：金利がさらに1ポイント上がったら？ 2.5%なら利息は¥2.5Mで、カバレッジはわずか<b>2.4×</b>です。', run: function (a) {
          side(a, p + 'side', '起きる前に計画する', [li('ローンの一部の金利を固定する。'), li('余裕資金で繰り上げ返済する。'), li('数か月分のコストを現金で確保する。')]);
          paint(a, 'base fh i0 i1 i2 ic0 ic1 ic2 cv0 cv1 cv2 side');
        }, wait: 4000 },
        { line: N.at('f4'), say: '新しい機械は年約<b>4%</b>を稼ぎます。1.0%で借りれば3ポイントの差がありましたが、2.5%ではリスクのための差は<b>1.5ポイント</b>しかありません。', run: function (a) {
          side(a, p + 'side', 'ハードルレート', [li('利回りがお金のコスト<b>＋</b>リスク分の上乗せを上回るときだけ投資する。'), li('金利が上がると最も弱い計画から消える：こうして政策は需要を冷やす。')]);
          paint(a, 'base rh ret rl r0 r1 r2 rc0 rc1 rc2 side');
        }, wait: 4000 },
        { line: N.at('h3', 'm1'), say: '伊藤家は<b>¥30M</b>、35年の変動金利住宅ローンがあります。0.5%から1.0%になると、返済額は月約<b>¥6,800</b>増えます。', run: function (a) {
          side(a, p + 'side', '月々の返済額', MP.map(function (v, k) { return li(fmt('{0}%: <b>{1}</b>', (MR[k] * 100).toFixed(1), yen(Math.round(v))), k === 1 ? 'ecb-hi' : ''); }));
          paint(a, 'base mh m0 m1 m2 mc0 mc1 mc2 mz side');
        }, wait: 4000 },
        { line: N.at('m2'), say: '近年、日本の新しい住宅ローンの多くは変動金利です。返済額の変更を先送りする契約も多いですが、増えた利息は<b>支払う必要が残ります</b>。自分の契約を確認しましょう。', run: function (a) {
          side(a, p + 'side', '契約を読む', [li('多くの変動金利ローンは数年ごとにしか返済額を見直さず、1回の上げ幅に上限がある。'), li('先送りは免除ではない：返済額のうち利息に回る分が増える。', 'ecb-no'), li('一般的な教育であり、金融に関する助言ではありません。')]);
          paint(a, 'base mh m0 m1 m2 mc0 mc1 mc2 mz side');
        }, wait: 4200 },
        { line: N.at('h4', 's1'), say: '預金者は得をします。<b>¥5M</b>の預金が0.02%から0.2%になると、利息は年¥1,000から<b>¥10,000</b>になります（税引前）。', run: function (a) {
          side(a, p + 'side', '預金者', [li('利息は10倍だが、約2%のインフレにはまだ届かない。'), li('実質リターン＝金利 − インフレ。')]);
          paint(a, 'base dh d0 d1 dc0 dc1 side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: '利上げは借り手から預金者へお金を動かします。自分の<b>リスク</b>を知り、高い金利で試し、固定か変動かを意識して選びましょう。', run: function (a) {
          side(a, p + 'side', 'まとめ', [li('+1ポイントでのカバレッジと返済額。'), li('投資は新しいお金のコストを上回る必要がある。'), li('公式情報と自分の契約を確認する。')]);
          paint(a, 'a0 a1 a2 side moral');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cost-pass-through': {
      facts: [
        ['コスト転嫁', 'コスト上昇のうち、企業が価格に反映する割合'],
        ['粗利', '（価格 − 1単位あたりの変動費）× 販売数'],
        ['損益分岐の数量', '新しい価格で以前の利益を得るのに必要な数量'],
        ['感応度分析', '前提を変えて判断をやり直すこと（例：弾力性1.2と2.0）'],
        ['比較対象グループ', '効果を切り分けるため、以前の価格のままにする似た店舗や顧客'],
        ['ステルス値上げ', '同じ価格で中身を減らすこと。日本ではしばしば批判される']
      ],
      pitfalls: [
        '利益ではなく売上や価格で選択肢を比べること。',
        '幅を持たせず、弾力性の推定を1つだけ信じること。',
        '比較対象なしでテストし、天気や休日の影響を価格の効果と見誤ること。'
      ],
      uses: [
        'コスト上昇を受けて価格改定を告知する日本の飲食チェーン。',
        'まず一部の新規ユーザーで値上げをテストするサブスクリプション事業。',
        '原価データを使って小売と価格交渉するメーカー。'
      ],
      interview: [
        { q: 'コストが10%上がりました。価格も10%上げるべきですか？', a: '自動的には上げません。数量の反応を推定し、いくつかの価格で利益を比べ、損益分岐の数量を求め、全面展開の前にテストします。' },
        { q: '一部の店舗で価格変更の効果をどう測りますか？', a: '同じ週に、テスト店舗と似た比較対象店舗を比べ（差の差の考え方）、数量、来店、平均客単価を追います。' }
      ]
    },
    'weak-yen': {
      facts: [
        ['為替レート', 'ある通貨を別の通貨で表した価格（日本：1米ドルあたりの円）'],
        ['円安', '1ドルあたりの円が増える：輸出は円での収入が増え、輸入は高くなる'],
        ['円高', '1ドルあたりの円が減る：輸入は安く、輸出企業の収入は減る'],
        ['為替予約（先渡し契約）', '将来、決まったレートで通貨を交換することを今約束する契約'],
        ['ナチュラルヘッジ', '同じ通貨の費用と収入が互いに相殺し合う'],
        ['パススルー（転嫁）', '為替の動きがどれだけ国内価格に表れるか']
      ],
      pitfalls: [
        '円安を単純に良い・悪いと言うこと。集団の間でお金を動かすもの。',
        '「勝つ」ためにヘッジすること。ヘッジは不確実性を取り除くもので、レートが有利に動けば損になることもある。',
        '輸出企業も部品やエネルギーを輸入していることを忘れること。'
      ],
      uses: [
        '日本のメーカーは年間計画の前提となる為替レートを公表する。',
        '食品やエネルギーの輸入企業は、将来のドル購入の一部をヘッジする。',
        '円安のとき、ホテルや小売は海外からの客の増加に備える。'
      ],
      interview: [
        { q: '円が10%下がりました。顧客のうち最も危ないのはどこですか？', a: 'ドルで買って円で売り、利幅が薄く価格決定力が弱いところです。食品やエネルギーの輸入企業などです。' },
        { q: '企業がリスクの一部だけをヘッジすることがあるのはなぜですか？', a: 'レートが有利に動いたときの利益を一部残しながらリスクを減らすため、そして将来の数量が不確かだからです。' }
      ]
    },
    'rate-rise': {
      facts: [
        ['変動金利', '市場の基準金利に連動し、ローンの期間中に変わる'],
        ['固定金利', '約束した期間は変わらない'],
        ['インタレスト・カバレッジ', '営業利益 ÷ 支払利息'],
        ['ストレステスト', '+1ポイントなど、悪いシナリオの影響を確かめること'],
        ['ハードルレート', '計画を実行する価値があるために必要な最低の利回り'],
        ['パーセントポイント', '2つの率の差：1.0% → 1.5%は+0.5ポイント（+50%）']
      ],
      pitfalls: [
        'パーセントポイントとパーセントの変化を混同すること。',
        '返済額の変更が先送りされれば、増えた利息が消えると思うこと。',
        '費用を比べずに、金利不安のピークですべての借入を固定すること。'
      ],
      uses: [
        '中央銀行の決定の後、財務チームがローンの財務制限条項をストレステストする。',
        '家族が固定金利と変動金利の住宅ローンを比べる。',
        '借入コストが変わったとき、企業が投資計画の優先順位を付け直す。'
      ],
      interview: [
        { q: 'ローン金利が1.0%から1.5%になりました。0.5%の上昇ですか、50%の上昇ですか？', a: '意味は違いますが両方です。+0.5パーセントポイントで、金利も利息の支払いも50%増えています。' },
        { q: '金利上昇を心配する小さな会社にどう助言しますか？', a: 'リスクを測り、+1〜2ポイントでカバレッジをストレステストし、借入の一部の固定化を検討し、現金の余裕を持ち、新しいお金のコストで投資を見直すよう助言します。銀行や公式情報も案内します。' }
      ]
    }
  });
})();
