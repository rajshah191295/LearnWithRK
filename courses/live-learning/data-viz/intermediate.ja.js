/* Data Visualization track: Intermediate lessons (level 'mid'): colour with a purpose, small multiples,
 * and decluttering with direct labels.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (a draw(a, state) helper sets every item), so jumping lands on the
 * same picture as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with tdataviz- (CSS: intermediate.css; shared chart pieces in core.css).
 * Uses window.TDV, the chart helpers defined in core.js.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, T = window.TDV;
  var S = [];

  /* ======================= 1. Colour with a purpose ======================= */
  (function () {
    var P = 'tdataviz-m1-';
    var REG = ['関西', '関東', '九州', '中部', '東北', '中国', '北海道', '四国'];
    var LATE = [9.4, 5.2, 4.8, 4.4, 4.0, 3.6, 3.1, 2.9];          /* % of parcels late, November */
    var CHG = [4.1, -1.1, 0.5, 0.3, 0.2, -0.2, -0.4, -0.6];       /* change vs last November, points */
    var sum1 = Math.round(T.sum(LATE) * 10) / 10;
    T.must(sum1 === 37.4 && LATE.every(function (v, i) { return i === 0 || v <= LATE[i - 1]; }) &&
      (LATE[0] / LATE[1]).toFixed(1) === '1.8' && CHG.filter(function (v) { return v > 0; }).length === 4, 'colour-with-purpose');
    var RAIN = ['red', 'tdataviz-or', 'amber', 'green', 'tdataviz-teal', 'tdataviz-sky', 'blue', 'purple'];
    var bars = REG.map(function (r, i) { return P + 'b' + i; });
    var vals = REG.map(function (r, i) { return P + 'v' + i; });
    var cbars = REG.map(function (r, i) { return P + 'c' + i; });

    var lvl = T.txt(P + 'sub', 0, 36, '遅延して届いた荷物の割合 · 11月', 'tdataviz-ts') +
      REG.map(function (r, i) {
        var y = 54 + i * 31;
        return T.txt('', 92, y + 16, r, 'tdataviz-tl', 'end') +
          T.rect(bars[i], 100, y, (LATE[i] * 32).toFixed(1), 22, 'tdataviz-bar tdataviz-gx tdataviz-mute', 3) +
          T.txt(vals[i], 106 + LATE[i] * 32, y + 16, LATE[i].toFixed(1) + '%', 'tdataviz-tv');
      }).join('');
    var Z = 280;
    var chg = T.txt('', 0, 36, '前年11月との差 · ポイント', 'tdataviz-ts') +
      T.ln('', Z, 46, Z, 300, 'tdataviz-ax') +
      REG.map(function (r, i) {
        var y = 54 + i * 31, v = CHG[i], w = Math.abs(v) * 40;
        return T.txt('', 92, y + 16, r, 'tdataviz-tl', 'end') +
          T.rect(cbars[i], v >= 0 ? Z : (Z - w).toFixed(1), y, w.toFixed(1), 22, 'tdataviz-bar ' + (v >= 0 ? 'tdataviz-dv-up' : 'tdataviz-dv-dn'), 3) +
          T.txt('', v >= 0 ? Z + w + 6 : Z - w - 6, y + 16, (v > 0 ? '+' : '') + v.toFixed(1), 'tdataviz-tv', v >= 0 ? 'start' : 'end');
      }).join('');

    var sw = function (list) { return '<div class="tdataviz-sws">' + list.map(function (h) { return '<i style="background:' + h + '"></i>'; }).join('') + '</div>'; };
    var OI = ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7', '#000000'];
    var BL = ['#deebf7', '#c6dbef', '#9ecae1', '#6baed6', '#3182bd', '#08519c', '#08306b'];
    var RB = ['#b2182b', '#ef8a62', '#fddbc7', '#f7f7f7', '#d1e5f0', '#67a9cf', '#2166ac'];
    var lx = function (k) { return 14 + k * 20; };
    var wave = function (base, amp) { return T.pts([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return [lx(k), base - k * 2 - amp * Math.sin(k)]; })); };
    var mini = function (y, c1, c2, label, lab) {
      return '<g transform="translate(0,' + y + ')">' + T.rect('', 0, 0, 228, 70, 'tdataviz-frame', 6) +
        '<path d="' + wave(46, 4) + '" class="tdataviz-ln" style="stroke:' + c1 + '"/>' +
        '<path d="' + wave(30, 3) + '" class="tdataviz-ln" style="stroke:' + c2 + '"/>' +
        (lab ? T.txt('', 200, 16, '計画', 'tdataviz-tv', 'end') + T.txt('', 200, 62, '実績', 'tdataviz-tv', 'end') : '') +
        T.txt('', 8, 86, label, 'tdataviz-ts') + '</g>';
    };
    var cb = mini(0, '#d7301f', '#1a9850', '設計どおり：赤と緑', false) +
      mini(100, '#8f8650', '#9b8d55', '多くの読み手にはこう見える', false) +
      mini(200, '#D55E00', '#0072B2', '修正版：オレンジと青＋ラベル', true);

    var ALL = [P + 'chart', P + 'lvl', P + 'chg', P + 'cat', P + 'seq', P + 'div', P + 'cb', P + 'n', P + 'moral'];
    var paint = T.paint(ALL);
    /* st: { g: 'lvl'|'chg', mode: 'rain'|'grey'|'hi', title: 0|1, side: 'id id', note: [tone, html], moral } */
    var draw = function (a, st) {
      var on = [P + 'chart', P + st.g].concat(st.side ? st.side.split(' ').map(function (k) { return P + k; }) : []);
      if (st.note) on.push(P + 'n');
      if (st.moral) on.push(P + 'moral');
      paint(a, on.join(' '));
      bars.forEach(function (id, i) {
        T.tone(a, id, st.mode === 'rain' ? RAIN[i] : st.mode === 'hi' && i === 0 ? 'tdataviz-ver' : 'tdataviz-mute');
      });
      a.rm(vals, 'tdataviz-faint');
      if (st.mode === 'hi') a.add(vals.slice(1), 'tdataviz-faint');
      a.text(P + 'title', st.g === 'chg' ? '関西は悪化、ほとんどの地域は改善' :
        st.title ? '遅延がいちばん多いのは関西：9.4%' : '地域別の遅延配送');
      if (st.note) T.say(a, P + 'n', st.note[0], st.note[1]);
    };

    S.push({
      level: 'mid', id: 'colour-with-purpose', title: '目的のある色', pillar: '色', file: 'colour.py',
      tag: '色には<b>意味</b>を持たせます。文脈はグレー、メッセージには1つのアクセント、そしてデータに合ったパレットの種類を選びます。',
      code: [
        '# Kaze Logistics · share of parcels delivered late (%)',
        'late = {"Kansai": 9.4, "Kanto": 5.2, "Kyushu": 4.8, "Chubu": 4.4,',
        '        "Tohoku": 4.0, "Chugoku": 3.6, "Hokkaido": 3.1, "Shikoku": 2.9}',
        'GREY, ACCENT = "#B8B8B8", "#D55E00"',
        'colors = [ACCENT if r == "Kansai" else GREY for r in late]',
        'title = f"Kansai has the most late deliveries: {late[\'Kansai\']}%"',
        '# categorical (no order): distinct hues, e.g. Okabe-Ito',
        'OKABE_ITO = ["#E69F00", "#56B4E9", "#009E73", "#F0E442",',
        '             "#0072B2", "#D55E00", "#CC79A7", "#000000"]',
        '# sequential (ordered values): one hue, light to dark',
        'seq_cmap = "Blues"',
        '# diverging (a meaningful middle, here 0 = no change)',
        'div_cmap = "RdBu"',
        '# never rely on red vs green alone: add labels or shapes'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(500, 310, T.txt(P + 'title', 0, 16, '地域別の遅延配送', 'tdataviz-tt') +
          T.g(P + 'lvl', 'hidden', lvl) + T.g(P + 'chg', 'hidden', chg)), { w: 500, h: 310, cls: 'hidden' }) +
        I(P + 'cat', 536, 16, '<div class="hd">カテゴリー</div>' + sw(OI) + '<div class="tdataviz-sml">順序なし：店舗、製品。色相は6〜8個程度まで。</div>',
          { w: 248, cls: 'card blue hidden' }) +
        I(P + 'seq', 536, 124, '<div class="hd">連続（シーケンシャル）</div>' + sw(BL) + '<div class="tdataviz-sml">順序あり：低から高へ。1つの色相を淡から濃へ。</div>',
          { w: 248, cls: 'card blue hidden' }) +
        I(P + 'div', 536, 232, '<div class="hd">発散（ダイバージング）</div>' + sw(RB) + '<div class="tdataviz-sml">意味のある中央：ゼロ、目標、平均。</div>',
          { w: 248, cls: 'card blue hidden' }) +
        I(P + 'cb', 548, 20, T.svg(232, 300, cb), { w: 232, h: 300, cls: 'hidden' }) +
        T.note(P + 'n', 16, 340, 768) +
        T.moral(P + 'moral', 398, '文脈はグレー、メッセージに1色'),
      steps: [
        { line: [0, 1, 2], say: '8つの地域に8つの色。にぎやかに見えますが、色には<b>意味がありません</b>。目は、そこにないメッセージを探してしまいます。', run: function (a) {
          draw(a, { g: 'lvl', mode: 'rain' });
        }, wait: 3600 },
        { line: [3], say: 'まずすべてを<b>グレー</b>にします。グラフが落ち着き、再び位置が仕事をします。', run: function (a) {
          draw(a, { g: 'lvl', mode: 'grey' });
        }, wait: 3200 },
        { line: [3, 4], say: '次に<b>1本</b>の棒だけにアクセント色を付けます。ラベルを読む前に関西が目に飛び込みます。', run: function (a) {
          draw(a, { g: 'lvl', mode: 'hi' });
        }, wait: 3200 },
        { line: [5], say: '言葉でも伝えます。<b>タイトル</b>が発見を述べ、色がそれを指し示します。関西は2位の地域の1.8倍です。', run: function (a) {
          draw(a, { g: 'lvl', mode: 'hi', title: 1 });
        }, wait: 3600 },
        { line: [6, 7, 8], say: '<b>カテゴリー</b>パレットは順序のないグループ用です。Okabe-Itoは、色覚に多様性のある読み手にも区別しやすいよう設計された有名なセットです。', run: function (a) {
          draw(a, { g: 'lvl', mode: 'hi', title: 1, side: 'cat' });
        }, wait: 3800 },
        { line: [9, 10], say: '<b>連続</b>パレットは、密度や価格のような順序のある値用です。1つの色相を淡い（低い）から濃い（高い）へ。', run: function (a) {
          draw(a, { g: 'lvl', mode: 'hi', title: 1, side: 'cat seq' });
        }, wait: 3600 },
        { line: [11, 12], say: '<b>発散</b>パレットには意味のある中央が必要です。前年との差にはゼロがあります。赤は悪化、青は改善です。', run: function (a) {
          draw(a, { g: 'chg', mode: 'hi', side: 'cat seq div' });
        }, wait: 3800 },
        { line: [13], say: '男性の数%（女性はずっと少数）は赤緑の色覚特性を持っています。その人たちには<b>赤と緑</b>の組み合わせがほとんど同じに見えることがあります。', run: function (a) {
          draw(a, { g: 'chg', mode: 'hi', side: 'cb', note: ['amber', '修正：色覚に配慮した組み合わせ（オレンジと青）を使い、<b>さらに</b>2つ目の手がかりを加えます：直接ラベル、線の種類、形。'] });
        }, wait: 4200 },
        { line: [3, 4, 5], say: '色は飾りではなく蛍光ペンです。文脈はグレー、メッセージに1つのアクセント、データに合うパレット。', run: function (a) {
          draw(a, { g: 'lvl', mode: 'hi', title: 1, side: 'cb', moral: true });
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Small multiples ======================= */
  (function () {
    var P = 'tdataviz-m2-';
    var NM = ['梅田', '難波', '神戸', '京都', '奈良', '堺'];
    var D = [
      [100, 102, 104, 103, 106, 108, 110, 111, 113, 115],
      [90, 91, 93, 92, 94, 95, 95, 97, 98, 99],
      [80, 82, 83, 85, 86, 87, 78, 72, 70, 68],
      [70, 71, 70, 72, 73, 72, 74, 75, 74, 76],
      [50, 52, 51, 53, 54, 55, 57, 58, 60, 62],
      [60, 59, 61, 60, 62, 61, 63, 62, 64, 63]
    ];                                                  /* weekly sales, ¥ million, 10 weeks */
    var LAST = D.map(function (s) { return s[9]; });
    var BYLAST = [0, 1, 2, 3, 4, 5].sort(function (x, y) { return LAST[y] - LAST[x]; });
    T.must(D[2][5] - D[2][9] === 19 && BYLAST.join() === '0,1,3,2,5,4' &&
      D.every(function (s) { return s.length === 10 && Math.min.apply(null, s) >= 40 && Math.max.apply(null, s) <= 120; }), 'small-multiples');
    var TN = ['blue', 'tdataviz-or', 'red', 'tdataviz-teal', 'purple', 'tdataviz-pink'];

    /* spaghetti: x 60..500, y 40..290 for 40..120 */
    var sx = function (k) { return 60 + k * 46; }, sy = T.lin(40, 120, 290, 40);
    var spag = T.txt('', 0, 16, '店舗別の週間売上（百万円）', 'tdataviz-tt') +
      [40, 60, 80, 100, 120].map(function (v) { return T.ln('', 50, sy(v), 480, sy(v), 'tdataviz-gr') + T.txt('', 44, sy(v) + 4, String(v), 'tdataviz-tx', 'end'); }).join('') +
      D.map(function (s, i) { return T.path('', T.pts(s.map(function (v, k) { return [sx(k), sy(v)]; })), 'tdataviz-ln tdataviz-draw ' + TN[i]); }).join('') +
      NM.map(function (n, i) {
        return '<g transform="translate(530,' + (60 + i * 26) + ')">' + T.rect('', 0, -9, 18, 4, 'tdataviz-bar ' + TN[i]) +
          T.txt('', 26, -3, n, 'tdataviz-tl') + '</g>';
      }).join('');
    /* small multiples: panel 230 x 130, inner plot x 14..214, y 24..104 for 40..120 */
    var px = function (k) { return 14 + k * 22; }, py = T.lin(40, 120, 104, 24);
    var line = function (s) { return T.pts(s.map(function (v, k) { return [px(k), py(v)]; })); };
    var POS = function (slot) { return 'translate(' + (24 + (slot % 3) * 250) + 'px,' + (30 + Math.floor(slot / 3) * 150) + 'px)'; };
    var drop = T.g(P + 'drop', 'hidden', T.ln('', px(5), py(87) - 6, px(5), py(68) + 6, 'tdataviz-dash tdataviz-red') +
      T.txt('', px(6) + 4, py(80), 'W6から−19', 'tdataviz-tc tdataviz-red'));
    var panels = D.map(function (s, i) {
      return '<g id="' + P + 'p' + i + '" style="transform:' + POS(i) + '">' +
        T.ln('', 10, 104, 220, 104, 'tdataviz-ax') + T.ln('', 10, 64, 220, 64, 'tdataviz-gr') + T.ln('', 10, 24, 220, 24, 'tdataviz-gr') +
        T.g(P + 'x' + i, 'hidden', D.map(function (o, j) { return j === i ? '' : T.path('', line(o), 'tdataviz-ln tdataviz-thin tdataviz-mute'); }).join('')) +
        T.path(P + 'l' + i, line(s), 'tdataviz-ln ' + TN[i]) +
        T.txt('', 10, 12, NM[i], 'tdataviz-tl') +
        T.txt('', 220, 12, String(s[9]), 'tdataviz-tv', 'end') +
        T.g(P + 'yt' + i, 'hidden', T.txt('', 6, 108, '40', 'tdataviz-tx', 'end') + T.txt('', 6, 68, '80', 'tdataviz-tx', 'end') + T.txt('', 6, 28, '120', 'tdataviz-tx', 'end')) +
        (i === 2 ? drop : '') + '</g>';
    }).join('');

    var ALL = [P + 'spag', P + 'mult', P + 'n', P + 'moral'];
    var paint = T.paint(ALL);
    var ctx = D.map(function (s, i) { return P + 'x' + i; });
    var yts = D.map(function (s, i) { return P + 'yt' + i; });
    var lns = D.map(function (s, i) { return P + 'l' + i; });
    /* st: { v: 'spag'|'mult', ctx, ticks, focus, order: [...], note, moral } */
    var draw = function (a, st) {
      var on = [P + st.v];
      if (st.note) on.push(P + 'n');
      if (st.moral) on.push(P + 'moral');
      paint(a, on.join(' '));
      if (st.ctx) a.show(ctx); else a.hide(ctx);
      var order = st.order || [0, 1, 2, 3, 4, 5];
      order.forEach(function (i, slot) { a.css(P + 'p' + i, 'transform', POS(slot)); });
      a.hide(yts);
      if (st.ticks) order.forEach(function (i, slot) { if (slot % 3 === 0) a.show(P + 'yt' + i); });
      lns.forEach(function (id, i) { T.tone(a, id, st.focus ? (i === 2 ? 'red' : 'tdataviz-ok') : TN[i]); });
      if (st.focus) a.show(P + 'drop'); else a.hide(P + 'drop');
      if (st.note) T.say(a, P + 'n', st.note[0], st.note[1]);
    };

    S.push({
      level: 'mid', id: 'small-multiples', title: 'スパゲッティよりスモールマルチプル', pillar: 'レイアウト', file: 'multiples.py',
      tag: '1つのグラフに線が多すぎると<b>スパゲッティ</b>になります。系列ごとに<b>共通の目盛り</b>の小さなパネルを与えれば、パターンが見えてきます。',
      code: [
        '# Kinoko Bakery · weekly sales by store (¥ million)',
        'import matplotlib.pyplot as plt',
        'sales = load_weekly_sales()          # 6 stores x 10 weeks',
        'fig, ax = plt.subplots()             # one chart, six lines',
        'for store, s in sales.items():',
        '    ax.plot(s, label=store)',
        'ax.legend()                          # eyes jump back and forth',
        '# small multiples: one panel per store, same y-axis',
        'fig, axes = plt.subplots(2, 3, sharex=True, sharey=True)',
        'order = sorted(sales, key=lambda k: -sales[k][-1])',
        'for ax, store in zip(axes.flat, order):',
        '    for other in sales.values():',
        '        ax.plot(other, color="#DDDDDD", lw=1)  # context',
        '    ax.plot(sales[store], color="#0072B2", lw=2)',
        '    ax.set_title(store, loc="left")'
      ].join('\n'),
      html:
        I(P + 'spag', 16, 14, T.svg(700, 310, spag), { w: 700, h: 310, cls: 'hidden' }) +
        I(P + 'mult', 0, 14, T.svg(800, 310, T.txt('', 24, 10, '店舗別の週間売上（百万円）· 全パネルで同じy軸', 'tdataviz-tt') + panels), { w: 800, h: 310, cls: 'hidden' }) +
        T.note(P + 'n', 16, 336, 768) +
        T.moral(P + 'moral', 398, '系列ごとに1パネル、目盛りは共通'),
      steps: [
        { line: [2, 3, 4, 5, 6], say: '6店舗、10週、1つのグラフ。線が交差して絡み、読み手は色を解読するために何度も<b>凡例</b>を見に行きます。', run: function (a) {
          draw(a, { v: 'spag' });
        }, wait: 3600 },
        { line: [6], say: '実際の問いを試しましょう：<b>6週目以降に落ちたのはどの店？</b> 答えはこの中にありますが、色を1本ずつたどらないと見つかりません。', run: function (a) {
          draw(a, { v: 'spag', note: ['amber', 'スパゲッティは1〜2本の線なら機能します。6本だと、交差のたびに読み手の手間が増えます。'] });
        }, wait: 3600 },
        { line: [7, 8], say: '分けましょう：<b>スモールマルチプル</b>で店舗ごとに小さなパネルを1つ。各線に余裕ができ、名前がパネルに載るので凡例は要りません。', run: function (a) {
          draw(a, { v: 'mult' });
        }, wait: 3600 },
        { line: [8], say: 'パネルは<b>1つのy軸を共有</b>します（40〜120）。高さを比べられるので、梅田は本当に奈良の約2倍だと分かります。', run: function (a) {
          draw(a, { v: 'mult', ticks: true, note: ['blue', 'パネルごとに目盛りが違うと、小さな店のわずかな揺れが本当の落ち込みと同じくらい大きく見えます。断りがない限り目盛りは共通にします。'] });
        }, wait: 4000 },
        { line: [11, 12], say: '各パネルに他の店舗を薄い<b>グレーの文脈</b>として加えます。これで各店舗をグループ全体と一目で比べられます。', run: function (a) {
          draw(a, { v: 'mult', ticks: true, ctx: true });
        }, wait: 3600 },
        { line: [13], say: '大事なものだけに色を付けます：全体は落ち着いた青、問題のある店舗は<b>赤</b>。神戸は6週目から19（百万円/週）落ちました。', run: function (a) {
          draw(a, { v: 'mult', ticks: true, ctx: true, focus: true });
        }, wait: 3800 },
        { line: [9, 10], say: 'パネルを意味のある順に<b>並べ</b>ます。ここでは最新週の高い順です。神戸は順位を下げます。', run: function (a) {
          draw(a, { v: 'mult', ticks: true, ctx: true, focus: true, order: BYLAST });
        }, wait: 3600 },
        { line: [8, 9, 10, 11, 12, 13, 14], say: 'コードでは1回の呼び出しです：<b>subplots(2, 3, sharey=True)</b>、あとは同じ小さな描画をループで。', run: function (a) {
          draw(a, { v: 'mult', ticks: true, ctx: true, focus: true, order: BYLAST,
            note: ['green', 'スモールマルチプルは地図、棒グラフ、ヒストグラムにも使えます：同じグラフ、同じ目盛り、グループごとに1パネル。'] });
        }, wait: 3600 },
        { line: [7, 8], say: '線が絡んだら色を足さず、共通の目盛りのスモールマルチプルに分けて、大事な1つを強調します。', run: function (a) {
          draw(a, { v: 'mult', ticks: true, ctx: true, focus: true, order: BYLAST, moral: true });
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Declutter and label directly ======================= */
  (function () {
    var P = 'tdataviz-m3-';
    var MON = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    var SOLO = [1200, 1180, 1150, 1130, 1120, 1100, 1080, 1060, 1050, 1040, 1030, 1020];
    var TEAM = [400, 450, 520, 600, 680, 760, 850, 940, 1030, 1120, 1200, 1290];
    var CROSS = TEAM.findIndex(function (v, k) { return v > SOLO[k]; });
    T.must(CROSS === 9 && TEAM[9] === 1120 && SOLO[9] === 1040 && TEAM[11] - TEAM[0] === 890, 'declutter-and-label');
    var x = function (k) { return 70 + k * 36; }, y = T.lin(0, 1400, 280, 40);
    var heavy = T.range(15).map(function (k) { return T.ln('', 60, y(k * 100), 470, y(k * 100), 'tdataviz-gr tdataviz-heavy'); }).join('') +
      T.range(12).map(function (k) { return T.ln('', x(k), 40, x(k), 280, 'tdataviz-gr tdataviz-heavy'); }).join('');
    var light = [0, 400, 800, 1200].map(function (v) { return T.ln('', 60, y(v), 470, y(v), 'tdataviz-gr'); }).join('');
    var ydec = T.range(8).map(function (k) { return T.txt('', 54, y(k * 200) + 4, (k * 200) + '.00', 'tdataviz-tx', 'end'); }).join('');
    var ycln = [0, 400, 800, 1200].map(function (v) { return T.txt('', 54, y(v) + 4, T.comma(v), 'tdataviz-tx', 'end'); }).join('');
    var xtil = MON.map(function (m, k) { return '<text class="tdataviz-tx" x="' + x(k) + '" y="296" text-anchor="end" transform="rotate(-40 ' + x(k) + ' 296)">2025-' + (k < 9 ? '0' : '') + (k + 1) + '</text>'; }).join('');
    var xcln = MON.map(function (m, k) { return T.txt('', x(k), 298, m, 'tdataviz-tx', 'middle'); }).join('');
    var marks = SOLO.map(function (v, k) { return T.dot('', x(k), y(v), 4.5, 'tdataviz-dot tdataviz-m-mk'); }).join('') +
      TEAM.map(function (v, k) { return T.dot('', x(k), y(v), 4.5, 'tdataviz-dot tdataviz-m-mk2'); }).join('');
    var legend = T.rect('', 478, 120, 78, 52, 'tdataviz-box', 4) +
      T.rect('', 486, 134, 14, 4, 'tdataviz-bar tdataviz-ok') + T.txt('', 506, 139, 'ソロ', 'tdataviz-tx') +
      T.rect('', 486, 156, 14, 4, 'tdataviz-bar tdataviz-or') + T.txt('', 506, 161, 'チーム', 'tdataviz-tx');
    var direct = T.txt(P + 'ds', x(11) + 8, y(SOLO[11]) + 16, 'ソロ 1,020', 'tdataviz-tc') +
      T.txt(P + 'dt', x(11) + 8, y(TEAM[11]) - 2, 'チーム 1,290', 'tdataviz-tc');
    var note = T.dot('', x(9), y(1120), 6, 'tdataviz-m-ring') +
      T.ln('', x(9) - 4, y(1120) + 8, x(9) - 40, 222, 'tdataviz-dash') +
      T.txt('', x(9) - 44, 238, '10月：チーム 1,120 対 ソロ 1,040', 'tdataviz-ts', 'end') +
      T.txt('', x(9) - 44, 254, 'チームが初めて上回った月', 'tdataviz-ts', 'end');

    var svg = T.txt(P + 'title', 0, 16, 'プラン別の月間登録数', 'tdataviz-tt') +
      T.rect(P + 'frame', 2, 26, 560, 290, 'tdataviz-frame') +
      T.g(P + 'heavy', '', heavy) + T.g(P + 'light', 'hidden', light) +
      T.g(P + 'ydec', '', ydec) + T.g(P + 'ycln', 'hidden', ycln) +
      T.g(P + 'xtil', '', xtil) + T.g(P + 'xcln', 'hidden', xcln) +
      T.path(P + 'solo', T.pts(SOLO.map(function (v, k) { return [x(k), y(v)]; })), 'tdataviz-ln tdataviz-ok') +
      T.path(P + 'team', T.pts(TEAM.map(function (v, k) { return [x(k), y(v)]; })), 'tdataviz-ln tdataviz-or') +
      T.g(P + 'marks', '', marks) + T.g(P + 'legend', '', legend) + T.g(P + 'direct', 'hidden', direct) + T.g(P + 'note', 'hidden', note);

    var STEPS = ['枠と濃いグリッドを消す', '点のマーカーを消す', '丸めた読みやすいラベル', '線に直接ラベル',
      '文脈をグレーに', 'タイトルで発見を述べる', '大事な瞬間に注記'];
    var lis = STEPS.map(function (s, i) { return P + 'k' + i; });
    var ALL = [P + 'list', P + 'n', P + 'moral'];
    var paint = T.paint(ALL);
    var draw = function (a, k, extra) {
      paint(a, P + 'list' + (extra || ''));
      var vis = function (id, on) { if (on) a.show(P + id); else a.hide(P + id); };
      vis('frame', k < 1); vis('heavy', k < 1); vis('light', k >= 1);
      vis('marks', k < 2);
      vis('ydec', k < 3); vis('xtil', k < 3); vis('ycln', k >= 3); vis('xcln', k >= 3);
      vis('legend', k < 4); vis('direct', k >= 4);
      T.tone(a, P + 'solo', k >= 5 ? 'tdataviz-mute' : 'tdataviz-ok');
      T.tone(a, P + 'ds', k >= 5 ? 'tdataviz-mute' : 'tdataviz-ok');
      T.tone(a, P + 'team', 'tdataviz-or'); T.tone(a, P + 'dt', 'tdataviz-or');
      a.text(P + 'title', k >= 6 ? '10月、チームの登録数がソロを逆転' : 'プラン別の月間登録数');
      vis('note', k >= 7);
      a.rm(lis, 'on');
      a.add(lis.slice(0, Math.min(k, 7)), 'on');
    };

    S.push({
      level: 'mid', id: 'declutter-and-label', title: 'すっきりさせて直接ラベル', pillar: '明快さ', file: 'declutter.py',
      tag: 'すべての印は<b>存在理由</b>が必要です。データを運ばないものを消し、線の終わりにラベルを付け、タイトルに発見を語らせます。',
      code: [
        '# Tanuki Notes · monthly signups by plan (2025)',
        'ax.plot(months, solo, marker="o"); ax.plot(months, team, marker="o")',
        'for s in ["top", "right"]:',
        '    ax.spines[s].set_visible(False)      # no box',
        'ax.grid(axis="y", color="#E5E5E5")       # light, y only',
        'ax.plot(months, solo, marker=None)       # no markers',
        'ax.yaxis.set_major_formatter("{x:,.0f}")  # 1,200 not 1200.00',
        'ax.text(11.2, solo[-1], "Solo 1,020")    # label at the line end',
        'ax.text(11.2, team[-1], "Team 1,290")    # ...so no legend',
        'ax.lines[0].set_color("#B8B8B8")         # context in grey',
        'ax.set_title("Team signups passed Solo in October", loc="left")',
        'ax.annotate("Oct: Team 1,120 vs Solo 1,040", xy=(9, 1120),',
        '            xytext=(5, 700), arrowprops={"arrowstyle": "-"})'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(566, 316, svg), { w: 566, h: 316 }) +
        I(P + 'list', 596, 16, '<div class="hd">整理</div><ol>' + STEPS.map(function (s, i) { return '<li id="' + lis[i] + '">' + s + '</li>'; }).join('') + '</ol>',
          { w: 188, cls: 'card gray tdataviz-list hidden' }) +
        T.note(P + 'n', 16, 344, 768) +
        T.moral(P + 'moral', 398, '飾りのインクを減らし、メッセージに使う'),
      steps: [
        { line: [0, 1], say: 'ツールの既定のグラフ：枠、密なグリッド、すべての点にマーカー、斜めの日付、軸に<b>1200.00</b>、そして線から遠い凡例。', run: function (a) {
          draw(a, 0);
        }, wait: 3800 },
        { line: [2, 3, 4], say: '<b>枠</b>と濃いグリッドを消します。値を読む助けに、薄い横線を少しだけ残します。', run: function (a) { draw(a, 1); }, wait: 3200 },
        { line: [5], say: '<b>マーカー</b>を消します。月次データの折れ線に毎月の点は不要です。線がすでに各点を示しています。', run: function (a) { draw(a, 2); }, wait: 3400 },
        { line: [6], say: 'ラベルを<b>読みやすく</b>：1200.00ではなく1,200、斜めの日付ではなく水平の短い月名にします。', run: function (a) { draw(a, 3); }, wait: 3400 },
        { line: [7, 8], say: '<b>線の終わりに直接ラベル</b>を付けます。凡例が消え、目が行ったり来たりしなくなります。', run: function (a) { draw(a, 4); }, wait: 3400 },
        { line: [9], say: '文脈の系列を<b>グレー</b>にします。話の主役はチームなので、チームだけが色を保ちます。', run: function (a) { draw(a, 5); }, wait: 3200 },
        { line: [10], say: '一般的なタイトルを<b>発見</b>に置き換えます：「10月、チームの登録数がソロを逆転」。読み手は何を見ればよいか分かります。', run: function (a) { draw(a, 6); }, wait: 3600 },
        { line: [11, 12], say: '最後に、大事な瞬間をグラフ上で数字と一緒に<b>注記</b>します。', run: function (a) {
          draw(a, 7, ' ' + P + 'n');
          T.say(a, P + 'n', 'green', '同じデータ、同じグラフの種類。加えたのは言葉だけで、消したものはすべて飾りでした。');
        }, wait: 3800 },
        { line: [10, 11], say: 'すっきりさせるとは引き算です。飾りのインクを減らしてメッセージに使い、ラベルは目がすでにある場所に置きます。', run: function (a) {
          draw(a, 7, ' ' + P + 'moral');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'colour-with-purpose': {
      facts: [
        ['強調色', 'すべてグレーにし、読み手が気づくべきものに1つのアクセント'],
        ['カテゴリーパレット', '順序のないグループに異なる色相。6〜8個程度まで'],
        ['連続パレット', '順序のある値（低 → 高）に1つの色相を淡から濃へ'],
        ['発散パレット', '0、目標、平均など、意味のある中央で出会う2つの色相'],
        ['Okabe-Ito', 'よくある色覚特性でも区別できるよう選ばれた、公開済みの8色セット']
      ],
      pitfalls: [
        '棒にすでにラベルがあるのに、棒ごとに違う色を付ける：色が意味を持たなくなる。',
        '順序のあるデータに虹色のスケール：色相の切れ目が、データにない境界を作る。',
        '2つの系列の違いが赤と緑だけ。',
        '自然な中央のないデータに発散パレットを使う。'
      ],
      uses: [
        'すべてのレポートで「いま話しているもの」に1つのアクセント色を使うハウススタイル。',
        '売上密度のヒートマップには連続パレット、予算との差の地図には発散パレット。',
        '公開前に色覚シミュレーターでダッシュボードを確認する。'
      ],
      interview: [
        { q: '発散パレットはいつ使いますか？', a: '値にゼロの変化や目標のような意味のある中央があり、両方向が重要なときです。そうでなければ連続パレットです。' },
        { q: '色覚に多様性のある読み手にも伝わるグラフにするには？', a: '色覚に配慮したパレットを使い、色だけに頼らず、直接ラベルや形、線の種類を加え、シミュレーターで確認します。' }
      ]
    },
    'small-multiples': {
      facts: [
        ['スモールマルチプル', '同じ種類・同じ目盛りの小さなグラフを、グループごとに並べたグリッド'],
        ['共通の軸', '全パネルが同じ目盛りを使うので、パネル間で高さを比べられる'],
        ['個別の軸', 'パネルごとに目盛りを持つ。形だけを見るなら可だが、そう明記する'],
        ['文脈の線', '注目する系列の後ろに薄いグレーで描いた他の系列'],
        ['matplotlib', '<code>plt.subplots(rows, cols, sharex=True, sharey=True)</code> は軸のグリッドを返す']
      ],
      pitfalls: [
        '断りなくパネルごとにy目盛りが違う：小さな変化が大きく見える。',
        'パネルがランダムな順：意味のある値か自然な順序（ABC順、地域、時間）で並べる。',
        '小さなパネルが多すぎる：ラベルが読めなくなるなら、先にまとめるか絞り込む。'
      ],
      uses: [
        '週次レビューでの店舗別・地域別の売上推移。',
        '何かが広がった様子を示す、年ごとに1枚の地図。',
        'チーム間で同じ指標の分布（ヒストグラム）を比べる。'
      ],
      interview: [
        { q: '折れ線グラフに8本の系列が重なっています。どうしますか？', a: '大事な1〜2本を強調して残りをグレーにするか、共通のy軸のスモールマルチプルに分けます。' },
        { q: 'パネルごとにy軸を持たせるのはどんなときですか？', a: '水準ではなく各系列の形だけが大事なときで、目盛りが違うことをはっきり示します。' }
      ]
    },
    'declutter-and-label': {
      facts: [
        ['データインク', 'データを表すインク。そうでないインク（枠、濃いグリッド、効果）を消すというタフトの考え方'],
        ['直接ラベル', '各線の終わりに置いた系列名。凡例の代わり'],
        ['アクションタイトル', 'テーマではなく発見を述べるタイトル（「10月、チームがソロを逆転」）'],
        ['注記', '大事な点に矢印や印を付けた短いメモ'],
        ['数値の書式', '桁区切り、適切な丸め、タイトルか軸ラベルに単位']
      ],
      pitfalls: [
        'ツールの既定をそのまま使う：何も加えない凡例、マーカー、グリッド。',
        '消しすぎる：読み手が数字を確かめるのに必要な軸や単位まで消す。',
        '斜めや縦の軸ラベル。代わりに横棒にするか、ラベルを短くする。'
      ],
      uses: [
        '書き出した表計算のグラフを、数分でスライド用のグラフにする。',
        'すべてのmatplotlibグラフに同じすっきりした既定値を適用するチームのスタイル関数。',
        '凡例や小さな文字から先に読めなくなるスマホでも読めるレポートのグラフ。'
      ],
      interview: [
        { q: '凡例より直接ラベルがよいのはなぜですか？', a: '色を照合するために凡例と線の間を目が行き来しなくて済むからです。名前がデータのある場所にあります。' },
        { q: 'よいグラフのタイトルとは？', a: '読み手に持ち帰ってほしい1つの発見を、平易な言葉で、できれば鍵となる数字と一緒に述べるものです。' }
      ]
    }
  });
})();
