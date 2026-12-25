/* Fashion & Apparel track: Intermediate lessons (level 'mid'): core processes, IT systems, data and KPIs.
 * 1. Buying by size (the size curve)  2. Sell-through, weeks of cover and open-to-buy
 * 3. The SKU and the fashion systems map (sample architecture diagram).
 * Uses the stage kit window.TFASHION from core.js (paint() shows exactly the listed keys, so every step
 * paints its full end state). Notes lines are found by fixed keys with at(). Every number on stage comes from
 * the fixed data below, with checks that throw if it drifts. Every class and id starts with tfashion-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFASHION;
  var yen = K.yen, n = K.n, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp, F = K.fmt;
  var S = [];
  var sideOf = function (st) {
    return function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
  };

  /* ======================= 1. Buying by size: the size curve ======================= */
  (function () {
    var st = K.stage('tfashion-m1-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('size-curve', [
      ['h1', '# ニット1型、1,000点'],
      ['sizes', '5サイズ：XS · S · M · L · XL'],
      ['', ''],
      ['h2', '# 仕入れ1：均等に積む'],
      ['flat', '全サイズ200点ずつ'],
      ['res1', 'MとLは売り切れ、XSとXLは売れ残る'],
      ['broken', 'サイズ欠けは売れが遅く、値下げにつながる'],
      ['', ''],
      ['h3', '# 仕入れ2：サイズ構成比に従う'],
      ['curve', '前シーズン：XS 8% · S 22% · M 34% · L 24% · XL 12%'],
      ['res2', '消化率 79% → 98%'],
      ['pack', '1-2-3-2-1のアソートパックで店に送る'],
      ['', ''],
      ['take', '→ 均等ではなく、お客様が着るサイズを仕入れる']
    ]);
    var at = nt.at;
    var SZ = ['XS', 'S', 'M', 'L', 'XL'];
    var CURVE = [0.08, 0.22, 0.34, 0.24, 0.12];
    var TOTAL = 1000;
    var FLAT = [200, 200, 200, 200, 200];
    var CBUY = CURVE.map(function (c) { return Math.round(c * TOTAL); });
    /* this season's real demand (unknown when buying) */
    var DEM = [70, 230, 330, 250, 120];
    var PACK = [1, 2, 3, 2, 1], PACK_N = sum(PACK), PACKS = Math.floor(TOTAL / PACK_N);
    var sold = function (buy) { return buy.map(function (b, k) { return Math.min(b, DEM[k]); }); };
    var left = function (buy) { return buy.map(function (b, k) { return Math.max(0, b - DEM[k]); }); };
    var lost = function (buy) { return buy.map(function (b, k) { return Math.max(0, DEM[k] - b); }); };
    var SF = sum(sold(FLAT)), LF = sum(left(FLAT)), XF = sum(lost(FLAT));
    var SC_ = sum(sold(CBUY)), LC = sum(left(CBUY)), XC = sum(lost(CBUY));
    if (sum(CBUY) !== TOTAL || sum(FLAT) !== TOTAL || sum(DEM) !== TOTAL || Math.abs(sum(CURVE) - 1) > 1e-9 ||
      SF !== 790 || LF !== 210 || XF !== 210 || SC_ !== 980 || LC !== 20 || XC !== 20 || PACK_N !== 9 || PACKS !== 111) throw new Error('size-curve: data');
    var X0 = 50, DX = 100, BW = 64, BASE = 320, SCL = 0.55;
    var hy = function (v) { return Math.round(v * SCL); };
    var bx = function (k) { return X0 + k * DX; };
    /* overlay boxes: leftover (above demand) and lost sales (between bar top and demand) */
    var OV = [];
    var overlays = function (tag, buy) {
      return buy.map(function (b, k) {
        var out = '';
        if (b > DEM[k]) { OV.push('l' + tag + k); out += I('l' + tag + k, bx(k), BASE - hy(b), '', { w: BW, h: hy(b) - hy(DEM[k]), cls: 'tfashion-over amber' }); }
        if (DEM[k] > b) { OV.push('x' + tag + k); out += I('x' + tag + k, bx(k), BASE - hy(DEM[k]), '', { w: BW, h: hy(DEM[k]) - hy(b), cls: 'tfashion-lost red' }); }
        return out;
      }).join('');
    };
    var ovKeys = function (tag) { return OV.filter(function (k) { return k.charAt(1) === tag; }).join(' '); };
    var setBars = function (a, buy, dem) {
      buy.forEach(function (b, k) {
        var top = dem ? Math.max(b, DEM[k]) : b;
        a.css(st.id('b' + k), 'top', (BASE - hy(b)) + 'px');
        a.css(st.id('b' + k), 'height', hy(b) + 'px');
        a.move(st.id('v' + k), bx(k) - 10, BASE - hy(top) - 20);
        st.text(a, 'v' + k, n(b));
      });
    };
    var base = 'axis cap ' + K.keys('x', 5);
    var bars = K.keys('b', 5) + ' ' + K.keys('v', 5);
    var dems = K.keys('d', 5);
    var html =
      I('axis', X0 - 16, BASE, '', { w: 5 * DX, h: 2, cls: 'tfashion-axis' }) +
      I('cap', 24, 30, 'Sora Basics · クルーネックニット（架空）', { w: 540, cls: 'tfashion-cap' }) +
      SZ.map(function (s, k) {
        return I('b' + k, bx(k), BASE - hy(200), '', { w: BW, h: hy(200), cls: 'tfashion-col blue' }) +
          I('v' + k, bx(k) - 10, BASE - hy(200) - 20, n(200), { w: BW + 20, cls: 'tfashion-val' }) +
          I('x' + k, bx(k) - 10, BASE + 8, s, { w: BW + 20, cls: 'tfashion-xl tfashion-sz' }) +
          I('p' + k, bx(k) - 10, BASE + 30, pct(CURVE[k]), { w: BW + 20, cls: 'tfashion-tag purple' }) +
          I('k' + k, bx(k) - 10, BASE + 30, '×' + PACK[k], { w: BW + 20, cls: 'tfashion-tag green' }) +
          I('d' + k, bx(k) - 8, BASE - hy(DEM[k]) - 1, '', { w: BW + 16, h: 0, cls: 'tfashion-dem' });
      }).join('') +
      overlays('f', FLAT) + overlays('c', CBUY) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('t0', 600, 236, '', { w: 188, cls: 'tfashion-tile amber' }) +
      I('t1', 600, 310, '', { w: 188, cls: 'tfashion-tile red' }) +
      I('moral', 0, 392, '<span>均等ではなく、お客様が着るサイズを仕入れる</span>', { w: 800, cls: 'moral tfashion-moral' });
    var tiles = function (a, s, l, x) {
      st.text(a, 't0', K.tile('消化率', pct(s / TOTAL), F('{1}点中{0}点販売', n(s), n(TOTAL))));
      st.text(a, 't1', K.tile('販売機会ロス · 売れ残り', n(x) + ' · ' + n(l), '点'));
    };
    S.push({
      level: 'mid', id: 'size-curve', title: 'サイズ別の仕入れ：サイズ構成比', pillar: '仕入れ', file: 'size-curve.md',
      tag: '全サイズを<b>均等に</b>仕入れると、MとLは売り切れ、XSとXLは売れ残ります。<b>サイズ構成比</b>がそれを直します。',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'sizes'), say: F('バイヤーがニット1型を<b>{0}</b>点発注します。型は正しい。次は数量を<b>5つのサイズ</b>に分ける番です。', n(TOTAL)), run: function (a) {
          side(a, 'サイズの分け方', ['同じ型、5つのSKU。', 'サイズごとに別の在庫問題。']);
          setBars(a, FLAT);
          st.paint(a, base + ' side');
        }, wait: 3400 },
        { line: at('h2', 'flat'), say: '簡単な答え：<b>全サイズ200点ずつ</b>。公平に見え、発注も早い。', run: function (a) {
          side(a, '仕入れ1：均等に積む', ['200 × 5 = 1,000点。', 'データは使っていない。']);
          setBars(a, FLAT);
          st.paint(a, base + ' ' + bars + ' side');
        }, wait: 3400 },
        { line: at('res1'), say: F('実際の需要は均等ではありません。点線が需要です。<b>MとLは売り切れ</b>（赤、{0}点の販売機会ロス）、XSとXLは<b>売れ残り</b>（黄）です。', n(XF)), run: function (a) {
          side(a, '今シーズンの需要', SZ.map(function (s, k) { return s + ' <b>' + n(DEM[k]) + '</b>'; }));
          setBars(a, FLAT, true);
          st.paint(a, base + ' ' + bars + ' ' + dems + ' ' + ovKeys('f') + ' side');
        }, wait: 4000 },
        { line: at('broken'), say: F('売れるのは<b>{0}%</b>だけ。残りは<b>サイズ欠け</b>です。Mを着る人にはXSとXLしかないので、値下げが必要になります。', Math.round(SF / TOTAL * 100)), run: function (a) {
          side(a, 'サイズ欠け', ['主力サイズがなくなり、端のサイズが残る。', 'お客様はその型が「売り切れ」だと思う。']);
          setBars(a, FLAT, true);
          tiles(a, SF, LF, XF);
          st.paint(a, base + ' ' + bars + ' ' + dems + ' ' + ovKeys('f') + ' side t0 t1');
          a.flash(st.ids('t0 t1'));
        }, wait: 4000 },
        { line: at('h3', 'curve'), say: '前シーズンの販売から<b>サイズ構成比</b>が分かります。在庫があったときに各サイズが売れた割合です。', run: function (a) {
          side(a, 'サイズ構成比', ['前シーズンのサイズ別販売から。', '全サイズに在庫があった週の販売を使う。']);
          setBars(a, FLAT);
          st.paint(a, base + ' ' + bars + ' ' + K.keys('p', 5) + ' side');
        }, wait: 3800 },
        { line: at('curve'), say: '仕入れ2は構成比に従います：<b>' + CBUY.map(function (b, k) { return SZ[k] + ' ' + b; }).join(', ') + '</b>。同じ1,000点で、形が違います。', run: function (a) {
          side(a, '仕入れ2：構成比どおり', ['1,000 × 各サイズの割合。', '同じ予算、同じ型。']);
          setBars(a, CBUY);
          st.paint(a, base + ' ' + bars + ' ' + K.keys('p', 5) + ' side');
        }, wait: 3800 },
        { line: at('res2'), say: F('同じ需要に対して<b>{0}%</b>が売れます。売れ残りは{1}点、販売機会ロスは{2}点だけです。', Math.round(SC_ / TOTAL * 100), LC, XC), run: function (a) {
          side(a, '結果', ['構成比は完璧ではない：需要が少し動いた。', '小さな外れで、サイズ欠けにはならない。']);
          setBars(a, CBUY, true);
          tiles(a, SC_, LC, XC);
          st.paint(a, base + ' ' + bars + ' ' + dems + ' ' + ovKeys('c') + ' ' + K.keys('p', 5) + ' side t0 t1');
          a.flash(st.ids('t0'));
        }, wait: 4000 },
        { line: at('pack'), say: F('店には<b>アソートパック</b>が届きます。1-2-3-2-1の比率で{0}点入った1箱です。{1}パックで{2}点、構成比に近く、扱いも安くすみます。', PACK_N, PACKS, n(PACKS * PACK_N)), run: function (a) {
          side(a, 'アソートパック', ['1パックは1箱、1回のスキャン。', '小さな店はパックで、大きな店は追加のバラで受け取る。']);
          setBars(a, CBUY);
          st.paint(a, base + ' ' + bars + ' ' + K.keys('k', 5) + ' side');
        }, wait: 4000 },
        { line: at('take'), say: 'サイズ構成比は<b>店や地域</b>でも違うので、良い配分システムは店舗クラスターごとに構成比を持ちます。', run: function (a) {
          side(a, 'まとめ', ['サイズ構成比で仕入れ、配分する。', '型だけでなく、サイズ別の消化率を見る。']);
          setBars(a, CBUY);
          tiles(a, SC_, LC, XC);
          st.paint(a, base + ' ' + bars + ' ' + K.keys('p', 5) + ' side t0 t1 moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'size-curve': {
        facts: [['サイズ構成比', '1型の数量のうち各サイズが売れる割合。仕入れをサイズに分けるのに使う。'],
          ['SKU', '在庫管理単位：1つの型の1色・1サイズ。'],
          ['サイズ欠け', '主力サイズを失った型。残りは売れるのが遅い。'],
          ['アソートパック', '決まったサイズ比率（例：1-2-3-2-1）の箱。1単位として店に送る。'],
          ['販売機会ロス', 'サイズの欠品で応えられなかった需要。販売データには現れない。']],
        pitfalls: ['一部のサイズがすでに売り切れていた週の販売から構成比を作る。人気サイズを少なく数えてしまう。',
          '都心と郊外で売れるサイズが違うのに、全店に全国共通の構成比を使う。',
          'サイズの分け方が間違っていただけなのに、その型を「失敗」と判断する。'],
        uses: ['発注前に仕入れをサイズに分ける。', '倉庫とアソートパックの比率を決める。',
          '店舗クラスターへの在庫配分と、サイズ単位の補充計画。'],
        interview: [{ q: 'サイズ構成比は、全サイズに在庫があった週から作るべきなのはなぜですか？',
          a: 'サイズが売り切れると、需要は続いていても販売は止まるからです。欠品のある週を使うと人気サイズが実際より小さく見え、次の仕入れで同じ間違いを繰り返します。' }]
      }
    });
  })();

  /* ======================= 2. Sell-through, weeks of cover, open-to-buy ======================= */
  (function () {
    var st = K.stage('tfashion-m2-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('open-to-buy', [
      ['h1', '# レディースニット、秋（架空）'],
      ['recv', '1週目に10,000点入荷'],
      ['', ''],
      ['h2', '# 2つの週次KPI'],
      ['st', '消化率 = 販売数 ÷ 入荷数'],
      ['woc', '在庫週数 = 在庫 ÷ 今週の販売数'],
      ['', ''],
      ['h3', '# 来月のOTB（オープン・トゥ・バイ）、点数'],
      ['otb', 'OTB = 計画販売 + 計画期末在庫'],
      ['otb2', '      − 期首在庫 − 発注残'],
      ['hot', '販売が好調 → OTBが増える → 売れ筋を追加発注'],
      ['cold', '販売が不調 → OTBがマイナス → 発注を取り消すか遅らせる'],
      ['', ''],
      ['take', '→ 毎週見て、対応できる予算を残す']
    ]);
    var at = nt.at;
    var RECV = 10000;
    var WS = [800, 1000, 1200, 1100, 900, 800, 700, 600];
    var CUM = [], STOCK = [];
    WS.reduce(function (c, v, k) { CUM[k] = c + v; STOCK[k] = RECV - CUM[k]; return CUM[k]; }, 0);
    var ST4 = CUM[3] / RECV, WOC4 = STOCK[3] / WS[3], ST8 = CUM[7] / RECV, WOC8 = STOCK[7] / WS[7];
    /* OTB plan for the next month */
    var PS = 4000, PE = 6000, OPEN = 7000, ORD = 2000, OTB = PS + PE - OPEN - ORD;
    var PS_HOT = 5000, OTB_HOT = PS_HOT + PE - OPEN - ORD;
    var PS_COLD = 3000, PE_COLD = 5000, OTB_COLD = PS_COLD + PE_COLD - OPEN - ORD;
    if (CUM[7] !== 7100 || STOCK[3] !== 5900 || Math.round(ST4 * 100) !== 41 || WOC4.toFixed(1) !== '5.4' || Math.round(ST8 * 100) !== 71 ||
      WOC8.toFixed(1) !== '4.8' || OTB !== 1000 || OTB_HOT !== 2000 || OTB_COLD !== -1000) throw new Error('open-to-buy: data');
    var X0 = 40, DX = 64, BW = 44, BASE = 300, SCL = 0.11;
    var hy = function (v) { return Math.round(v * SCL); };
    var bx = function (k) { return X0 + k * DX; };
    var weeks = function (nw) { return range(nw).map(function (k) { return 'w' + k + ' s' + k + ' q' + k; }).join(' '); };
    var chart = 'axis cap ' + K.keys('wl', 8);
    var otbRow = function (vals, tones) {
      return vals.map(function (v, k) { return '<span class="tfashion-eq ' + tones[k] + '">' + v + '</span>'; }).join('');
    };
    var otbCard = function (a, title, ps, pe, res) {
      st.text(a, 'otb', hd(title) +
        '<div class="tfashion-eqrow">' + otbRow([K.tile('計画売上', n(ps)), '+', K.tile('計画期末在庫', n(pe)), '−', K.tile('期首在庫', n(OPEN)), '−', K.tile('発注残', n(ORD)), '=', K.tile('OTB', n(res))],
          ['green', 'op', 'blue', 'op', 'gray', 'op', 'gray', 'op', res < 0 ? 'red' : 'purple']) + '</div>');
    };
    S.push({
      level: 'mid', id: 'open-to-buy', title: '消化率、在庫週数、OTB', pillar: 'KPI', file: 'open-to-buy.md',
      tag: '2つの週次の数字がMDにラインの売れ行きを伝え、<b>OTB</b>がそれを追加でいくら発注するかに変えます。',
      code: nt.code,
      html:
        I('axis', X0 - 12, BASE, '', { w: 8 * DX, h: 2, cls: 'tfashion-axis' }) +
        I('cap', 24, 30, F('{0}点入荷後の週販', n(RECV)), { w: 520, cls: 'tfashion-cap' }) +
        WS.map(function (v, k) {
          return I('w' + k, bx(k), BASE - hy(v), '', { w: BW, h: hy(v), cls: 'tfashion-col blue' }) +
            I('s' + k, bx(k) - 10, BASE - hy(v) - 20, n(v), { w: BW + 20, cls: 'tfashion-val' }) +
            I('wl' + k, bx(k) - 10, BASE + 6, F('{0}週', k + 1), { w: BW + 20, cls: 'tfashion-xl' }) +
            I('q' + k, bx(k) - 10, BASE + 26, n(STOCK[k]), { w: BW + 20, cls: 'tfashion-tick' });
        }).join('') +
        I('ql', X0 - 12, BASE + 46, '週末の残り在庫 ↑', { w: 260, cls: 'tfashion-tick tfashion-l' }) +
        I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
        I('t0', 600, 236, K.tile('消化率 · 4週目', pct(ST4), F('{0} ÷ {1}', n(CUM[3]), n(RECV))), { w: 188, cls: 'tfashion-tile green' }) +
        I('t1', 600, 310, K.tile('在庫週数 · 4週目', WOC4.toFixed(1), F('{0} ÷ {1}', n(STOCK[3]), n(WS[3]))), { w: 188, cls: 'tfashion-tile blue' }) +
        I('t2', 600, 236, K.tile('消化率 · 8週目', pct(ST8), F('{0} ÷ {1}', n(CUM[7]), n(RECV))), { w: 188, cls: 'tfashion-tile green' }) +
        I('t3', 600, 310, K.tile('在庫週数 · 8週目', WOC8.toFixed(1), F('{0} ÷ {1}', n(STOCK[7]), n(WS[7]))), { w: 188, cls: 'tfashion-tile blue' }) +
        I('otb', 16, 60, '', { w: 568, cls: 'card gray tfashion-card' }) +
        I('chase', 16, 216, li(F('再予測：来月の販売は{1}ではなく{0}。OTBは倍の<b>{2}</b>になり、売れ筋の色を<b>追加発注</b>します。', n(PS_HOT), n(PS), n(OTB_HOT)), 'tfashion-good'), { w: 568, cls: 'card green tfashion-card' }) +
        I('cancel', 16, 216, li(F('販売{0}、期末在庫を{1}に削減：OTBは<b>{2}</b>。発注を遅らせるか取り消すか、値下げを計画します。', n(PS_COLD), n(PE_COLD), n(OTB_COLD)), 'tfashion-bad'), { w: 568, cls: 'card red tfashion-card' }) +
        I('kpi', 16, 60, '<table class="tfashion-tbl tfashion-kpi"><tr><th>KPI</th><th>計算式</th><th>分かること</th></tr>' +
          '<tr><td>消化率</td><td>販売 ÷ 入荷</td><td>仕入れは売れているか？</td></tr>' +
          '<tr><td>定価消化率</td><td>定価での販売 ÷ 入荷</td><td>仕入れは正しかったか？</td></tr>' +
          '<tr><td>在庫週数</td><td>在庫 ÷ 週販</td><td>在庫は多すぎ？少なすぎ？</td></tr>' +
          '<tr><td>OTB</td><td>計画 − 在庫 − 発注残</td><td>あといくら発注できるか？</td></tr>' +
          '<tr><td>GMROI</td><td>粗利 ÷ 平均在庫（原価）</td><td>在庫は稼いでいるか？</td></tr></table>', { w: 568, cls: 'card gray tfashion-card' }) +
        I('moral', 0, 392, '<span>毎週見て、対応できる予算を残す</span>', { w: 800, cls: 'moral tfashion-moral' }),
      steps: [
        { line: at('h1', 'recv'), say: F('ニットのラインに1週目で<b>{0}</b>点が入荷します。MDはこれから毎週月曜に見ていきます。', n(RECV)), run: function (a) {
          side(a, '週次レビュー', ['ラインごとの販売、在庫、発注。', '毎週月曜の朝。']);
          st.paint(a, chart + ' side');
        }, wait: 3400 },
        { line: at('recv'), say: '販売は3週目にピークを迎え、シーズンが進むと落ちていきます。各週の下は<b>残り在庫</b>です。', run: function (a) {
          side(a, '販売の曲線', ['早くピーク、その後下がる。', '在庫は毎週減る。']);
          st.paint(a, chart + ' ' + weeks(8) + ' ql side');
        }, wait: 3600 },
        { line: at('h2', 'st'), say: F('4週目の<b>消化率</b>：{1}点中{0}点販売で<b>{2}</b>。4週目の計画と比べます。', n(CUM[3]), n(RECV), pct(ST4)), run: function (a) {
          side(a, '消化率', ['初日からの累計。', '100%ではなく計画曲線と比べる。']);
          st.paint(a, chart + ' ' + weeks(4) + ' ql side t0');
          a.flash(st.id('t0'));
        }, wait: 3800 },
        { line: at('woc'), say: F('<b>在庫週数</b>：残り{0}点 ÷ 週{1}点 = <b>{2}週</b>。残り5週のシーズンに足りる在庫でしょうか？', n(STOCK[3]), n(WS[3]), WOC4.toFixed(1)), run: function (a) {
          side(a, '在庫週数', ['今のペースで在庫が何週もつか。', '高すぎ → 値下げのリスク。低すぎ → 販売機会ロス。']);
          st.paint(a, chart + ' ' + weeks(4) + ' ql side t0 t1');
          a.flash(st.id('t1'));
        }, wait: 4000 },
        { line: at('woc'), say: F('8週目、消化率は<b>{0}</b>、落ちるペースで在庫は{1}週分。値下げを計画する時期です。', pct(ST8), WOC8.toFixed(1)), run: function (a) {
          side(a, '8週目', ['販売は落ちているが、在庫週数は落ちない。', '次は値下げの判断。']);
          st.paint(a, chart + ' ' + weeks(8) + ' ql side t2 t3');
        }, wait: 3800 },
        { line: at('h3', 'otb', 'otb2'), say: F('<b>OTB</b>はまだ使える予算です。来月は：{0} + {1} − {2} − {3} = <b>{4}</b>点。', n(PS), n(PE), n(OPEN), n(ORD), n(OTB)), run: function (a) {
          otbCard(a, '来月のOTB（点数）', PS, PE, OTB);
          st.paint(a, 'otb');
        }, wait: 4200 },
        { line: at('hot'), say: F('販売が好調なら計画を上げます。OTBは<b>{0}</b>に増え、<b>追加発注</b>の費用になります。', n(OTB_HOT)), run: function (a) {
          otbCard(a, '販売が好調', PS_HOT, PE, OTB_HOT);
          st.paint(a, 'otb chase');
        }, wait: 4000 },
        { line: at('cold'), say: F('販売が不調なら、OTBは<b>マイナス</b>（{0}）。すでに持っているか発注した量が多すぎます。', n(OTB_COLD)), run: function (a) {
          otbCard(a, '販売が不調', PS_COLD, PE_COLD, OTB_COLD);
          st.paint(a, 'otb cancel');
        }, wait: 4000 },
        { line: at('st', 'woc', 'otb'), say: 'これらのKPIはどのMDレポートにも並び、<b>GMROI</b>が在庫が稼いでいるかを示します。', run: function (a) {
          st.paint(a, 'kpi');
        }, wait: 4400 },
        { line: at('take'), say: 'MDは<b>毎週</b>見て予算の一部を残しておくので、シーズンをただ眺めるのではなく、舵を取れます。', run: function (a) {
          side(a, 'まとめ', ['消化率：売れているか？', '在庫週数：どれだけもつか？', 'OTB：あと何を買えるか？']);
          st.paint(a, chart + ' ' + weeks(8) + ' ql side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'open-to-buy': {
        facts: [['消化率', '販売数 ÷ 入荷数。通常は最初の週からの累計。'],
          ['在庫週数', '在庫 ÷ 現在の週販ペース：在庫が何週もつか。'],
          ['OTB（オープン・トゥ・バイ）', '計画販売 + 計画期末在庫 − 期首在庫 − 発注残：まだ使える予算。'],
          ['GMROI', '粗利 ÷ 平均在庫（原価）：在庫1円あたりどれだけ粗利を稼ぐか。'],
          ['追加発注', '売れ筋のシーズン中の再発注。OTBから支払う。']],
        pitfalls: ['シーズン初めにOTBを使い切り、売れ筋を追加発注する余地を残さない。',
          '販売が急に落ちているのに、古い週の平均から在庫週数を読む。',
          '発注残を忘れ、OTBを実際より大きく見せてしまう。'],
        uses: ['月曜の商談会議。', '追加発注、保留、取消を決める。',
          'MDと経理で月次予算を合意する。'],
        interview: [{ q: '計画販売4,000、計画期末在庫6,000、期首在庫7,000、発注残2,000。OTBはいくつですか？',
          a: '4,000 + 6,000 − 7,000 − 2,000 = 1,000点。販売が5,000に再予測されればOTBは2,000に増え、追加発注に使えます。' }]
      }
    });
  })();

  /* ======================= 3. The SKU and the systems map ======================= */
  (function () {
    var st = K.stage('tfashion-m3-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('fashion-systems', [
      ['h1', '# SKU：型 × 色 × サイズ'],
      ['sku', 'KN2041（型）· 09 ネイビー（色）· M（サイズ）'],
      ['count', '300型 × 4色 × 5サイズ = 6,000 SKU'],
      ['', ''],
      ['h2', '# システム地図（アーキテクチャの例）'],
      ['plm', 'PLM：デザイン、仕様書、部材表（BOM）、原価計算'],
      ['mp', 'MD計画：品揃え計画、OTB、サイズ構成比'],
      ['erp', 'ERPとサプライヤーポータル：発注、出荷'],
      ['wms', 'WMSと配分：倉庫在庫、店舗への配送'],
      ['pos', 'POSとEC（OMS）：販売、返品、店舗在庫'],
      ['dwh', 'データ基盤：週次の販売を計画に戻す'],
      ['', ''],
      ['h3', '# すべての商品にある識別子'],
      ['jan', 'SKUごとのJANコード（バーコード）· 商品ごとのRFIDタグ'],
      ['', ''],
      ['take', '→ きれいな商品マスタを1つ、販売から計画への輪を1つ']
    ]);
    var at = nt.at;
    var STYLES = 300, COLS = 4, SIZES = 5, STORES = 800;
    var SKUS = STYLES * COLS * SIZES, CELLS = SKUS * STORES;
    if (SKUS !== 6000 || CELLS !== 4800000) throw new Error('fashion-systems: data');
    /* nodes: [key, title, sub, x, y, tone] (centres) */
    var NW = 160, NH = 64;
    var NODES = [['plm', 'PLM', 'デザイン、仕様書', 100, 120, 'purple'],
      ['mp', 'MD計画', '品揃え計画、OTB', 300, 120, 'blue'],
      ['erp', 'ERP + ポータル', '発注、ASN', 500, 120, 'amber'],
      ['wms', 'WMS + 配分', 'DC在庫、配送', 500, 250, 'gray'],
      ['pos', 'POS + EC', '販売、返品', 300, 250, 'green'],
      ['dwh', 'データ基盤', '履歴、予測', 100, 250, 'red']];
    var nk = function (k) { return 'n' + k; };
    var C = {};
    NODES.forEach(function (d) { C[d[0]] = d; });
    var edge = function (from, to) {
      var A = C[from], B = C[to];
      if (A[4] === B[4]) { var dir = B[3] > A[3] ? 1 : -1; return 'M ' + (A[3] + dir * NW / 2) + ' ' + A[4] + ' L ' + (B[3] - dir * (NW / 2 + 4)) + ' ' + B[4]; }
      var dv = B[4] > A[4] ? 1 : -1; return 'M ' + A[3] + ' ' + (A[4] + dv * NH / 2) + ' L ' + B[3] + ' ' + (B[4] - dv * (NH / 2 + 4));
    };
    var E = [['e0', 'plm', 'mp'], ['e1', 'mp', 'erp'], ['e2', 'erp', 'wms'], ['e3', 'wms', 'pos'], ['e4', 'pos', 'dwh']];
    var loopD = 'M 100 ' + (250 - NH / 2) + ' C 100 190, 300 200, 300 ' + (120 + NH / 2 + 4);
    var all = NODES.map(function (d) { return d[0]; });
    var nodesUpTo = function (k) { return all.slice(0, k).map(nk).join(' '); };
    var on = function (a, key) { st.mark(a, all.map(nk), key ? nk(key) : '', 'tfashion-on'); };
    var html =
      LL.svg(E.map(function (e) { return st.W(e[0], edge(e[1], e[2])); }).join('') + st.W('loop', loopD, { cls: 'dashed' })) +
      NODES.map(function (d) { return I(nk(d[0]), d[3] - NW / 2, d[4] - NH / 2, K.node(d[1], d[2]), { w: NW, h: NH, cls: 'tfashion-node ' + d[5] }); }).join('') +
      I('loopl', 150, 176, '週次の再予測', { w: 120, cls: 'tfashion-flag red' }) +
      /* SKU anatomy */
      I('k0', 60, 110, '<b>KN2041</b><small>型</small>', { w: 150, cls: 'tfashion-node purple' }) +
      I('k1', 240, 110, '<b>09 ネイビー</b><small>色</small>', { w: 150, cls: 'tfashion-node blue' }) +
      I('k2', 420, 110, '<b>M</b><small>サイズ</small>', { w: 150, cls: 'tfashion-node green' }) +
      I('kx0', 210, 124, '×', { w: 30, cls: 'tfashion-op' }) + I('kx1', 390, 124, '×', { w: 30, cls: 'tfashion-op' }) +
      I('ksku', 150, 200, '<span class="tfashion-code">SKU KN2041-09-M</span>', { w: 330, cls: 'tfashion-tag green' }) +
      I('c0', 30, 120, K.tile('型数', n(STYLES)), { w: 120, cls: 'tfashion-tile purple' }) +
      I('c1', 170, 120, K.tile('各色数', n(COLS)), { w: 120, cls: 'tfashion-tile blue' }) +
      I('c2', 310, 120, K.tile('各サイズ数', n(SIZES)), { w: 120, cls: 'tfashion-tile green' }) +
      I('c3', 450, 120, K.tile('SKU数', n(SKUS)), { w: 130, cls: 'tfashion-tile amber' }) +
      I('c4', 170, 220, K.tile(F('SKU × 店舗（{0}店）', STORES), n(CELLS), '計画する在庫の数'), { w: 260, cls: 'tfashion-tile red' }) +
      I('ids', 30, 318, li('どのSKUにも<b>JANコード</b>（日本の13桁のバーコード、EAN-13と同じ形式）があります。<b>RFID</b>タグは商品ごとのシリアル番号を加え、見えなくても電波で読み取れます。'), { w: 560, cls: 'card blue tfashion-card' }) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('moral', 0, 392, '<span>きれいな商品マスタを1つ、販売から計画へ戻る輪を1つ</span>', { w: 800, cls: 'moral tfashion-moral' });
    var sysKeys = function (k, extra) { return nodesUpTo(k) + ' ' + E.slice(0, Math.max(0, k - 1)).map(function (e) { return e[0]; }).join(' ') + ' ' + (extra || ''); };
    S.push({
      level: 'mid', id: 'fashion-systems', title: 'SKUとファッションのシステム地図', pillar: 'システム', file: 'fashion-systems.md',
      tag: '6つのシステムが1つの商品マスタを輪の中で受け渡します：<b>企画 → 計画 → 仕入れ → 移動 → 販売 → 学習</b>。',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'sku'), say: 'ファッションのITはすべて<b>SKU</b>にかかっています。1つの型の、1色・1サイズです。', run: function (a) {
          side(a, '商品マスタ', ['型：デザイン。', '色とサイズ：バリエーション。', 'SKUごとに計画し、仕入れ、数える。']);
          st.paint(a, 'k0 k1 k2 kx0 kx1 ksku side');
        }, wait: 3600 },
        { line: at('count'), say: F('控えめな品揃えでも爆発的に増えます：{0} × {1} × {2} = <b>{3} SKU</b>、{4}店では<b>{5}</b>の在庫の数になります。', STYLES, COLS, SIZES, n(SKUS), STORES, n(CELLS)), run: function (a) {
          side(a, 'なぜシステムか', ['480万のセルを手で計画する人はいない。', 'ルール、構成比、予測がそれを行う。']);
          st.paint(a, 'c0 c1 c2 c3 c4 side');
          a.flash(st.id('c4'));
        }, wait: 4000 },
        { line: at('h2', 'plm'), say: '<b>PLM</b>（製品ライフサイクル管理）はデザインを持ちます。スケッチ、工場向けの<b>仕様書</b>、部材表、原価です。', run: function (a) {
          side(a, 'PLM', ['型が生まれる場所。', '型と色のレコードを作る。']);
          st.paint(a, sysKeys(1, 'side')); on(a, 'plm');
        }, wait: 3800 },
        { line: at('mp'), say: '<b>MD計画</b>は、カテゴリーと店舗クラスターごとに品揃え計画、予算（OTB）、サイズ構成比を決めます。', run: function (a) {
          side(a, 'MD計画', ['何型を、どれだけ深く。', '月別・カテゴリー別の予算。']);
          st.paint(a, sysKeys(2, 'side')); on(a, 'mp');
        }, wait: 3800 },
        { line: at('erp'), say: '<b>ERP</b>が発注書を出し、<b>サプライヤーポータル</b>で工場が日程を確認して出荷通知（ASN）を送ります。', run: function (a) {
          side(a, 'ERP + ポータル', ['発注、原価、請求書。', 'ASN：事前出荷通知。各箱に何が入っているか。']);
          st.paint(a, sysKeys(3, 'side')); on(a, 'erp');
        }, wait: 3800 },
        { line: at('wms'), say: '<b>WMS</b>が物流センターで箱を受け取り、<b>配分</b>がどの店にどのサイズを送るかを決めます。', run: function (a) {
          side(a, 'WMS + 配分', ['入荷、保管、ピッキング、出荷。', '計画のサイズ構成比を使う。']);
          st.paint(a, sysKeys(4, 'side')); on(a, 'wms');
        }, wait: 3800 },
        { line: at('pos'), say: '店舗の<b>POS</b>とECの<b>OMS</b>がすべての販売と返品を記録し、店舗別の在庫を持ちます。', run: function (a) {
          side(a, 'POS + OMS', ['販売、返品、店舗在庫。', 'ネット注文を店から出荷することもできる。']);
          st.paint(a, sysKeys(5, 'side')); on(a, 'pos');
          a.send(st.id('nwms'), st.id('npos'), 'SKU');
        }, wait: 3800 },
        { line: at('dwh'), say: '<b>データ基盤</b>は毎晩販売と在庫を集め、<b>週次の再予測</b>を計画に戻します。輪が閉じます。', run: function (a) {
          side(a, '輪を閉じる', ['販売 → 予測 → 追加発注か値下げ。', '毎週、SKU・店舗ごとに。']);
          st.paint(a, sysKeys(6, 'loop loopl side')); on(a, 'dwh');
          a.send(st.id('ndwh'), st.id('nmp'), 'POS');
        }, wait: 4000 },
        { line: at('h3', 'jan'), say: '商品そのものには、レジ用にSKUごとの<b>JANコード</b>、そして多くのチェーンでは在庫を速く数えるための商品ごとの<b>RFIDタグ</b>があります。', run: function (a) {
          side(a, '識別子', ['JAN：SKUごと。', 'RFID：商品ごと、まとめて読む。']);
          st.paint(a, sysKeys(6, 'loop loopl ids side')); on(a, '');
        }, wait: 4000 },
        { line: at('take'), say: 'PLMの商品マスタが間違っていると、その後のすべてのシステムが間違います。<b>きれいなマスタデータ</b>と短い輪が目標です。', run: function (a) {
          side(a, 'まとめ', ['商品マスタは1つ、全員で共有。', '販売は毎週戻ってくる。']);
          st.paint(a, sysKeys(6, 'loop loopl side moral')); on(a, '');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'fashion-systems': {
        facts: [['PLM', '製品ライフサイクル管理：デザイン、仕様書、部材表、サンプル、原価計算。'],
          ['仕様書（テックパック）', '工場が型を作るのに必要な技術資料：寸法、素材、縫製方法、ラベル。'],
          ['ASN', '事前出荷通知：商品が届く前に送る、各箱の中身。'],
          ['OMS', '受注管理システム：ネット注文を倉庫や店に振り分け、返品を追跡する。'],
          ['JANコード', '日本の商品バーコード。EAN-13と互換で、GS1 Japanを通じて発行される。'],
          ['商品マスタ', 'すべての型・色・サイズの属性とコードを持つ共有のレコード。']],
        pitfalls: ['システムごとに色の名前やサイズのコードを持ち、レポートが一致しない。',
          'ネットと店舗の在庫を別々に扱い、一方が売り切れても他方には十分ある。',
          '夜間のデータ取り込みが、MDが必要な月曜の朝に遅れる。'],
        uses: ['小売変革の目標アーキテクチャを描く。', 'どのシステムがどのマスタデータを持つかを計画する。',
          '「1商品」が実際には何千ものSKUであることを開発者に説明する。'],
        interview: [{ q: '型と色のマスタはどのシステムが持つべきですか？その理由は？',
          a: '通常はPLMです。型と色はデザインの段階でそこで作られるからです。ERP、計画、WMS、POSは1つのソースから受け取り、どこでもコードと属性が一致するようにします。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
