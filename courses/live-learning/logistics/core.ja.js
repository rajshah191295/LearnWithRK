/* Logistics & Warehousing track: Foundations lessons (level 'core'): how logistics companies make money,
 * the chain from factory to front door, and the flows inside a warehouse.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with lgc-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="lgc-li' + (c ? ' lgc-' + c : '') + '">' + h + '</div>'; };
  var hhmm = function (m) { var h = Math.floor(m / 60), r = m % 60; return (h < 10 ? '0' : '') + h + ':' + (r < 10 ? '0' : '') + r; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
  var notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  /* one lesson's stage kit: every id is lgc-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'lgc-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral lgc-moral hidden' }); },
      paint: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        var off = all.filter(function (x) { return !keep[x]; }), sh = all.filter(function (x) { return keep[x]; });
        if (off.length) a.hide(off);
        if (sh.length) a.show(sh);
      },
      wires: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        wl.forEach(function (x) { if (keep[x]) a.draw(x); else a.rm(x, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(id(k), TONES); if (t) a.add(id(k), t); },
      mark: function (a, keys, on, c) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        ids(keys).forEach(function (x) { if (keep[x]) a.add(x, c); else a.rm(x, c); });
      }
    };
  };
  var S = [];

  /* ======================= 1. How logistics companies make money ======================= */
  var N1 = notes('lg-money', [
    ['h', '# 誰が誰に払うか'],
    ['shipper', '荷主：商品の持ち主。運ぶことと保管することに対価を払う'],
    ['carrier', '- 運送会社：トラック、船、航空機を持つ。運行・km・kg ごとに収入'],
    ['tpl', '- 3PL 倉庫：保管パレット数と処理件数に応じて収入'],
    ['fwd', '- フォワーダー：他社の輸送スペースを手配し、差額で稼ぐ'],
    ['b1', ''],
    ['h2', '# Hikari Logistics（3PL）の Sakura Foods 向け 1 か月'],
    ['rev', '売上 = 保管 + 荷役 + 輸送 + 付帯作業'],
    ['cost', 'コスト：最大は人件費、次に輸送費と場所代'],
    ['margin', '利益は売上の数 % にとどまることが多い'],
    ['b2', ''],
    ['h3', '# なぜ重要か'],
    ['wage', '賃金や燃料が少し上がるだけで利益が消える'],
    ['prod', 'だから生産性（人時あたりの処理件数）が利益のカギ']
  ]);
  /* Hikari Logistics -> Sakura Foods, one month: [label, quantity text, amount] */
  var M_REV = [
    ['保管', '400 パレット × 4 週 × ¥1,500', 400 * 4 * 1500],
    ['荷役', '12,000 件 × ¥150', 12000 * 150],
    ['輸送', 'トラック 120 便 × ¥15,000', 120 * 15000],
    ['付帯作業', 'ラベル 6,000 枚 × ¥50', 6000 * 50]
  ];
  var M_COST = [['人件費', 2500000], ['場所代', 1300000], ['輸送', 1550000], ['IT・設備', 400000], ['間接費', 250000]];
  var M_RT = sum(M_REV.map(function (r) { return r[2]; })), M_CT = sum(M_COST.map(function (r) { return r[1]; }));
  var M_PROFIT = M_RT - M_CT, M_PCT = (100 * M_PROFIT / M_RT).toFixed(1);
  var M_WAGE = 1.10, M_CT2 = M_CT + M_COST[0][1] * (M_WAGE - 1), M_PROFIT2 = M_RT - M_CT2, M_PCT2 = (100 * M_PROFIT2 / M_RT).toFixed(1);
  if (M_RT !== 6300000 || M_CT !== 6000000 || M_PROFIT !== 300000 || M_PCT !== '4.8' || Math.round(M_PROFIT2) !== 50000 || M_PCT2 !== '0.8') throw new Error('lg-money: data drifted');
  var M_PX = 1 / 25000, M_BASE = 362;          /* column scale: 40 px per ¥1M */
  var M_TONE_R = ['blue', 'purple', 'amber', 'green'], M_TONE_C = ['red', 'gray', 'amber', 'blue', 'purple'];
  var km = kit('m');
  var mRevH = M_REV.map(function (r) { return Math.round(r[2] * M_PX); });
  var mCostH = function (f) { return M_COST.map(function (r, k) { return Math.round(r[1] * (k === 0 ? f : 1) * M_PX); }); };
  var mSeg = function (pre, x, hs, labels, tones) {
    var y = M_BASE, out = '';
    hs.forEach(function (h, k) {
      y -= h;
      out += km.box(pre + k, x, y, h >= 28 ? labels[k] : '', { w: 120, h: h, cls: 'lgc-seg ' + tones[k] });
    });
    return out;
  };
  /* re-stack the cost column for a wage factor f */
  var mStack = function (a, f) {
    var y = M_BASE;
    mCostH(f).forEach(function (h, k) { y -= h; a.css(km.id('c' + k), 'height', h + 'px'); a.move(km.id('c' + k), 640, y); });
  };
  var M_PROV = 'prov0 prov1 prov2 ship';
  var mInv = function () {
    return hd('請求書 · Hikari → Sakura Foods · 6 月') +
      M_REV.map(function (r) { return '<div class="field"><i>' + r[0] + ' <small>' + r[1] + '</small></i><b>' + yen(r[2]) + '</b></div>'; }).join('') +
      '<div class="field"><i><b>売上合計</b></i><b>' + yen(M_RT) + '</b></div>';
  };
  var mCost = function (f) {
    return hd('Hikari が Sakura Foods に対応するコスト') +
      M_COST.map(function (r, k) { return '<div class="field"><i>' + r[0] + '</i><b>' + yen(r[1] * (k === 0 ? f : 1)) + '</b></div>'; }).join('') +
      '<div class="field"><i><b>コスト合計</b></i><b>' + yen(M_CT + M_COST[0][1] * (f - 1)) + '</b></div>';
  };
  var M_COLS = 'r0 r1 r2 r3 rl';
  var M_CCOLS = 'c0 c1 c2 c3 c4 cl';
  S.push({
    level: 'core', id: 'lg-money', title: '物流企業はどう稼ぐか', pillar: 'ビジネス', file: 'money.md',
    tag: '物流企業は<b>スペース、時間、移動</b>を売り、利益率は数 % にとどまることが多いです。',
    code: N1.code,
    html: svg(['0', '1', '2'].map(function (k) { return km.wire('w' + k, 'M 206 205 C 260 205 270 ' + (100 + 120 * k) + ' 322 ' + (100 + 120 * k), {}); }).join('')) +
      km.box('ship', 30, 160, '<span class="lgc-ico">🏭</span><b>荷主</b><small>Sakura Foods</small>', { w: 176, h: 90, cls: 'lgc-node blue' }) +
      km.box('prov0', 330, 50, hd('🚚 運送会社') + li('トラック、船、航空機を持つ。<b>運行ごと、km ごと、kg ごと</b>に収入を得る。'), { w: 440, h: 100, cls: 'card amber lgc-card' }) +
      km.box('prov1', 330, 170, hd('🏬 3PL 倉庫') + li('顧客の商品を保管・荷役する。<b>パレットあたり週いくら</b>、<b>注文 1 件いくら</b>で収入を得る。'), { w: 440, h: 100, cls: 'card purple lgc-card' }) +
      km.box('prov2', 330, 290, hd('📋 フォワーダー') + li('他社のトラック、船、航空機のスペースを手配する。仕入値と販売値の<b>差額</b>で稼ぐ。'), { w: 440, h: 100, cls: 'card green lgc-card' }) +
      km.box('inv', 20, 52, mInv(), { w: 420, cls: 'card blue lgc-card' }) +
      km.box('cst', 20, 52, mCost(1), { w: 420, cls: 'card red lgc-card' }) +
      mSeg('r', 480, mRevH, M_REV.map(function (r) { return r[0]; }), M_TONE_R) +
      mSeg('c', 640, mCostH(1), M_COST.map(function (r) { return r[0]; }), M_TONE_C) +
      km.box('rl', 480, 368, '売上', { w: 120, cls: 'lgc-cap lgc-c' }) +
      km.box('cl', 640, 368, 'コスト', { w: 120, cls: 'lgc-cap lgc-c' }) +
      km.box('gap', 460, 46, '利益 <b>' + yen(M_PROFIT) + '</b> = <b>' + M_PCT + '%</b>', { w: 320, cls: 'lgc-tag green' }) +
      km.box('gap2', 460, 46, '賃金 +10% → 利益 <b>' + yen(M_PROFIT2) + '</b> = <b>' + M_PCT2 + '%</b>', { w: 320, cls: 'lgc-tag red' }) +
      km.box('note', 20, 300, li('人件費はコストの <b>' + Math.round(100 * M_COST[0][1] / M_CT) + '%</b>：人が荷降ろし、保管、ピッキング、梱包、積み込みを行う。'), { w: 420, cls: 'lgc-card' }) +
      km.moral('薄い利益率：生産性こそが利益'),
    steps: [
      { line: N1.at('h', 'shipper'), say: '<b>荷主</b>は商品を持ち、それを<b>保管し運ぶ</b>ために物流企業に料金を払います。', run: function (a) {
        km.paint(a, 'ship ' + M_PROV); km.wires(a, 'w0 w1 w2'); km.mark(a, 'ship', 'ship', 'lgc-on');
      }, wait: 3400 },
      { line: N1.at('carrier'), say: '<b>運送会社</b>は車両を持ちます。運行・km・kg ごとに支払われるので、<b>満載のトラック</b>が稼ぎを生みます。', run: function (a) {
        km.paint(a, 'ship prov0'); km.wires(a, 'w0'); a.send(km.id('ship'), km.id('prov0'), '¥ / 便');
      }, wait: 3400 },
      { line: N1.at('tpl'), say: '<b>3PL</b>（サードパーティー・ロジスティクス）倉庫は<b>スペースと荷役</b>に課金します：パレットあたり週いくら、注文 1 件いくら。', run: function (a) {
        km.paint(a, 'ship prov0 prov1'); km.wires(a, 'w0 w1'); a.send(km.id('ship'), km.id('prov1'), '¥ / パレット');
      }, wait: 3400 },
      { line: N1.at('fwd'), say: '<b>フォワーダー</b>はトラックや船を持たないことが多く、他社のスペースを手配して<b>差額</b>で稼ぎます。', run: function (a) {
        km.paint(a, 'ship ' + M_PROV); km.wires(a, 'w0 w1 w2'); a.send(km.id('ship'), km.id('prov2'), '¥ 差額');
      }, wait: 3400 },
      { line: N1.at('h2', 'rev'), say: '架空の 3PL、<b>Hikari Logistics</b> の Sakura Foods 向け 1 か月：4 種類の料金の合計は <b>' + yen(M_RT) + '</b>.', run: function (a) {
        km.paint(a, 'inv'); km.wires(a, ''); mStack(a, 1);
      }, wait: 3800 },
      { line: N1.at('rev'), say: '料金を積み上げます：最大は<b>保管</b>、次が荷役と輸送です。', run: function (a) {
        km.paint(a, 'inv ' + M_COLS); km.wires(a, ''); mStack(a, 1);
      }, wait: 3400 },
      { line: N1.at('cost'), say: '次に顧客対応のコスト：最大は<b>人件費</b>です。すべての箱を人が動かすからです。', run: function (a) {
        km.paint(a, 'cst note ' + M_COLS + ' ' + M_CCOLS); km.wires(a, ''); a.text(km.id('cst'), mCost(1)); mStack(a, 1);
      }, wait: 3800 },
      { line: N1.at('margin'), say: '売上からコストを引くと <b>' + yen(M_PROFIT) + '</b>：利益率はわずか <b>' + M_PCT + '%</b>.', run: function (a) {
        km.paint(a, 'cst note gap ' + M_COLS + ' ' + M_CCOLS); km.wires(a, ''); a.text(km.id('cst'), mCost(1)); mStack(a, 1);
      }, wait: 3600 },
      { line: N1.at('h3', 'wage', 'prod'), say: '賃金が 10% 上がると、利益は <b>' + yen(M_PROFIT2) + '</b> まで下がります。だから物流企業は<b>生産性</b>を追い求めます。', run: function (a) {
        km.paint(a, 'cst gap2 moral ' + M_COLS + ' ' + M_CCOLS); km.wires(a, ''); a.text(km.id('cst'), mCost(M_WAGE)); mStack(a, M_WAGE); a.flash(km.id('c0'));
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. From factory to front door ======================= */
  var N2 = notes('lg-value-chain', [
    ['h', '# 工場から玄関までのチェーン'],
    ['nodes', '工場 → 物流センター（DC）→ ハブ → お客さま'],
    ['b1', ''],
    ['h2', '# 3 つの区間'],
    ['first', '- ファーストマイル：工場から DC へ、パレット単位で満載'],
    ['dc', '- DC：在庫を保管し、パレットをケースや単品にばらす'],
    ['middle', '- ミドルマイル（幹線輸送）：DC からハブへ、大型トラック、多くは夜間'],
    ['last', '- ラストマイル：ハブから玄関へ、1 個ずつ'],
    ['b2', ''],
    ['h3', '# 単位'],
    ['units', 'パレット → ケース（箱）→ ピース（単品）'],
    ['sku', 'SKU：在庫管理の最小単位。例：緑茶 500 ml'],
    ['b3', ''],
    ['h4', '# 2 つの流れ'],
    ['info', 'モノはチェーンを下り、注文とデータは上る'],
    ['lead', 'リードタイム：注文から配達まで。全区間の合計']
  ]);
  var V_NODE = [['🏭', '工場', 'Sakura Foods の工場'], ['🏬', 'DC', 'Hikari、埼玉'], ['🔀', 'ハブ', '仕分けハブ'], ['🏠', 'お客さま', '玄関']];
  var V_X = [20, 230, 440, 650], V_W = 130, V_Y = 86, V_H = 84;
  var V_LEG = [['ファーストマイル', 'トラックでパレット満載'], ['ミドルマイル', '幹線輸送、多くは夜間'], ['ラストマイル', 'バンで小口配送']];
  var V_CASES = 48, V_EACH = 24, V_PALLET = V_CASES * V_EACH;
  var V_LT = [['ピッキング・梱包', 6, 'purple'], ['幹線輸送', 10, 'blue'], ['ハブ仕分け', 4, 'gray'], ['ラストマイル', 8, 'green']];
  var V_LTT = sum(V_LT.map(function (r) { return r[1]; }));
  if (V_PALLET !== 1152 || V_LTT !== 28 || V_NODE.length !== 4) throw new Error('lg-value-chain: data drifted');
  var V_HPX = 24;
  var kv = kit('v');
  var vMid = function (k) { return V_X[k] + V_W / 2; };
  var V_NODES = 'n0 n1 n2 n3';
  var vTone = ['amber', 'purple', 'blue', 'green'];
  var vLeg = function (k) {
    return hd(V_LEG[k][0]) + li(['工場は DC へ<b>パレット満載</b>で出荷します：1 台で行き先 1 か所、1 個あたりは安い。',
      'DC と地域ハブの間を満載のトラックが走ります。多くは夜間で、立ち寄りは少なく距離は長い。',
      'バンが多くの家を回り、1 軒に 1 個：立ち寄りが最も多く、<b>1 個あたりのコストが最も高い</b>ことが多い。'][k]);
  };
  S.push({
    level: 'core', id: 'lg-value-chain', title: '工場から玄関まで', pillar: 'バリューチェーン', file: 'chain.md',
    tag: 'モノは<b>区間と受け渡し</b>の連なりを下り、注文とデータは上っていきます。',
    code: N2.code,
    html: svg([0, 1, 2].map(function (k) { return kv.wire('g' + k, 'M ' + (V_X[k] + V_W + 4) + ' 128 L ' + (V_X[k + 1] - 6) + ' 128', { cls: 'lgc-thick' }); }).join('') +
        kv.wire('i0', 'M ' + vMid(3) + ' ' + (V_Y - 4) + ' Q ' + ((vMid(3) + vMid(1)) / 2) + ' 14 ' + (vMid(1) + 10) + ' ' + (V_Y - 6), { cls: 'dashed lgc-wb' }) +
        kv.wire('i1', 'M ' + vMid(1) + ' ' + (V_Y - 4) + ' Q ' + ((vMid(1) + vMid(0)) / 2) + ' 34 ' + (vMid(0) + 8) + ' ' + (V_Y - 6), { cls: 'dashed lgc-wb' })) +
      V_NODE.map(function (n, k) { return kv.box('n' + k, V_X[k], V_Y, '<span class="lgc-ico">' + n[0] + '</span><b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: V_W, h: V_H, cls: 'lgc-node ' + vTone[k] }); }).join('') +
      V_LEG.map(function (l, k) { return kv.box('l' + k, V_X[k] + V_W, 180, '<b>' + l[0] + '</b>', { w: V_X[k + 1] - V_X[k] - V_W, cls: 'lgc-cap lgc-c' }); }).join('') +
      [0, 1, 2].map(function (k) { return kv.box('leg' + k, 20, 230, vLeg(k), { w: 760, cls: 'card ' + vTone[k + 1] + ' lgc-card' }); }).join('') +
      kv.box('dc', 20, 230, hd('DC の中') + li('在庫は注文が来るまでここで待ちます。パレットで入り、<b>ケースや単品</b>で出ていきます。'), { w: 760, cls: 'card purple lgc-card' }) +
      kv.box('u0', 60, 236, '<b>1 パレット</b><small>' + V_CASES + ' ケース</small>', { w: 170, h: 70, cls: 'lgc-node amber' }) +
      kv.box('u1', 300, 236, '<b>1 ケース</b><small>' + V_EACH + ' 本</small>', { w: 170, h: 70, cls: 'lgc-node purple' }) +
      kv.box('u2', 540, 236, '<b>1 ピース</b><small>ボトル 1 本</small>', { w: 170, h: 70, cls: 'lgc-node green' }) +
      kv.box('ux', 60, 322, '1 パレット = ' + V_CASES + ' × ' + V_EACH + ' = <b>' + num(V_PALLET) + '</b> 本、すべて同じ <b>SKU</b>（緑茶 500 ml）', { w: 650, cls: 'lgc-tag amber' }) +
      kv.box('ord', 330, 2, '<b>注文</b>と在庫データは上流へ', { w: 300, cls: 'lgc-tag blue' }) +
      kv.box('lth', 40, 222, '注文から玄関まで：リードタイム（時間）', { w: 600, cls: 'lgc-cap' }) +
      V_LT.map(function (r, k) {
        var x = 40 + V_HPX * sum(V_LT.slice(0, k).map(function (q) { return q[1]; }));
        return kv.box('t' + k, x, 250, r[0] + '<br>' + r[1] + ' h', { w: r[1] * V_HPX - 2, h: 54, cls: 'lgc-seg ' + r[2] });
      }).join('') +
      kv.box('ltt', 40, 318, 'リードタイム合計 <b>' + V_LTT + ' 時間</b>：今日注文して明日届く', { w: 520, cls: 'lgc-tag green' }) +
      kv.moral('モノは下流へ、情報は上流へ'),
    steps: [
      { line: N2.at('h', 'nodes'), say: '緑茶 1 本を、<b>工場</b>からお客さまの<b>玄関</b>まで追いかけます。', run: function (a) {
        kv.paint(a, V_NODES); kv.wires(a, ''); kv.mark(a, V_NODES, '', 'lgc-on');
      }, wait: 3200 },
      { line: N2.at('h2', 'first'), say: '<b>ファーストマイル</b>は、パレット満載で工場から物流センター（DC）へ運びます。', run: function (a) {
        kv.paint(a, V_NODES + ' l0 leg0'); kv.wires(a, 'g0'); kv.mark(a, V_NODES, 'n0 n1', 'lgc-on');
        a.send(kv.id('n0'), kv.id('n1'), 'パレット');
      }, wait: 3400 },
      { line: N2.at('dc'), say: '<b>DC</b> は注文が来るまで在庫を持ち、パレットを<b>ケースや単品</b>にばらします。', run: function (a) {
        kv.paint(a, V_NODES + ' l0 dc'); kv.wires(a, 'g0'); kv.mark(a, V_NODES, 'n1', 'lgc-on');
      }, wait: 3400 },
      { line: N2.at('middle'), say: '<b>ミドルマイル</b>（幹線輸送）は、満載のトラックで DC から地域ハブへ運びます。多くは夜間です。', run: function (a) {
        kv.paint(a, V_NODES + ' l0 l1 leg1'); kv.wires(a, 'g0 g1'); kv.mark(a, V_NODES, 'n1 n2', 'lgc-on');
        a.send(kv.id('n1'), kv.id('n2'), 'カゴ車');
      }, wait: 3400 },
      { line: N2.at('last'), say: '<b>ラストマイル</b>は 1 軒ずつ、立ち寄り 1 回につき 1 個：立ち寄りが最も多く、1 個あたりのコストも最も高い区間です。', run: function (a) {
        kv.paint(a, V_NODES + ' l0 l1 l2 leg2'); kv.wires(a, 'g0 g1 g2'); kv.mark(a, V_NODES, 'n2 n3', 'lgc-on');
        a.send(kv.id('n2'), kv.id('n3'), '荷物');
      }, wait: 3400 },
      { line: N2.at('h3', 'units', 'sku'), say: '単位は途中で小さくなります：<b>パレット</b>には ' + V_CASES + ' ケース、<b>ケース</b>には ' + V_EACH + ' 本が入ります。商品の種類ごとに 1 つの <b>SKU</b> です。', run: function (a) {
        kv.paint(a, V_NODES + ' l0 l1 l2 u0 u1 u2 ux'); kv.wires(a, 'g0 g1 g2'); kv.mark(a, V_NODES, '', 'lgc-on');
      }, wait: 4000 },
      { line: N2.at('h4', 'info'), say: '情報は<b>逆向き</b>に流れます：お客さまの注文は DC へ、DC の補充発注は工場へ。', run: function (a) {
        kv.paint(a, V_NODES + ' l0 l1 l2 ord'); kv.wires(a, 'g0 g1 g2 i0 i1'); kv.mark(a, V_NODES, 'n3 n1 n0', 'lgc-on');
        a.send(kv.id('n3'), kv.id('n1'), '注文', 'ok');
      }, wait: 3600 },
      { line: N2.at('lead'), say: '<b>リードタイム</b>は各区間の合計です：ここでは ' + V_LT.map(function (r) { return r[1]; }).join(' + ') + ' = <b>' + V_LTT + ' 時間</b>で、注文から玄関まで届きます。', run: function (a) {
        kv.paint(a, V_NODES + ' l0 l1 l2 lth t0 t1 t2 t3 ltt'); kv.wires(a, 'g0 g1 g2'); kv.mark(a, V_NODES, '', 'lgc-on');
      }, wait: 4000 },
      { line: N2.at('info', 'lead'), say: '<b>受け渡し</b>のたびに時間、コスト、ミスの機会が増えます。よい物流は不要な受け渡しをなくします。', run: function (a) {
        kv.paint(a, V_NODES + ' l0 l1 l2 lth t0 t1 t2 t3 ltt moral'); kv.wires(a, 'g0 g1 g2 i0 i1'); kv.mark(a, V_NODES, V_NODES, 'lgc-on');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Inside a warehouse: receive to ship ======================= */
  var N3 = notes('lg-warehouse-flow', [
    ['h', '# 6 つのエリア、5 つの流れ'],
    ['zones', 'バース → 検品 → 保管 → ピッキング → 梱包 → 出荷'],
    ['b1', ''],
    ['h2', '# 入荷側（インバウンド）'],
    ['recv', '1. 入荷：入荷バースでトラックの荷を降ろす'],
    ['asn', '   ASN（事前出荷通知）と照合して検品'],
    ['put', '2. 格納：在庫を保管ロケーションへ移し、スキャンする'],
    ['d2s', '   入荷〜格納時間 = 格納時刻 − 到着時刻'],
    ['b2', ''],
    ['h3', '# 出荷側（アウトバウンド）'],
    ['pick', '3. ピッキング：注文された商品をロケーションから取り出す'],
    ['pack', '4. 梱包：適切な箱、重量チェック、送り状ラベル'],
    ['ship', '5. 出荷：運送会社別に仕分け、締め時刻までに積み込む'],
    ['cyc', '   リリース〜出荷時間 = 積込時刻 − 注文リリース時刻'],
    ['b3', ''],
    ['scan', 'すべての移動がスキャンなので、システムは在庫の場所を知っている']
  ]);
  var W_ZONE = [['入荷バース', '荷降ろし'], ['検品', 'ASN と照合'], ['保管', 'ラック'], ['ピッキング', 'ピッキング棚'], ['梱包', '作業台'], ['出荷', '運送会社別レーン']];
  var W_ICO = ['🚚', '📋', '🗄️', '🧺', '📦', '🚛'];
  var W_TONE = ['blue', 'blue', 'purple', 'amber', 'amber', 'green'];
  var W_X = function (k) { return 14 + k * 130; }, W_ZW = 122;
  /* inbound times (minutes after midnight): arrive, unloaded, checked, stored */
  var W_IN = [480, 510, 550, 640];
  var W_OUT = [780, 805, 820, 880], W_CUT = 900;      /* order released, picked, packed, loaded; carrier cut-off */
  var W_ASN = 20, W_GOT = 19, W_LOC = 'A-03-2';
  var W_D2S = W_IN[3] - W_IN[0], W_R2S = W_OUT[3] - W_OUT[0], W_BUF = W_CUT - W_OUT[3];
  if (W_D2S !== 160 || W_R2S !== 100 || W_BUF !== 20 || W_ASN - W_GOT !== 1) throw new Error('lg-warehouse-flow: data drifted');
  var kw = kit('w');
  var W_ZONES = 'z0 z1 z2 z3 z4 z5';
  var wTok = function (k) { return W_X(k) + 11; };
  var wTime = function (rows, total, label) {
    return hd(label) + '<div class="row">' + rows.map(function (r) { return '<span class="chip">' + r[0] + ' <b>' + hhmm(r[1]) + '</b></span>'; }).join('') + '</div>' +
      (total ? li(total) : '');
  };
  var W_INROWS = [['到着', W_IN[0]], ['荷降ろし', W_IN[1]], ['検品', W_IN[2]], ['格納', W_IN[3]]];
  var W_OUTROWS = [['リリース', W_OUT[0]], ['ピッキング', W_OUT[1]], ['梱包', W_OUT[2]], ['積込', W_OUT[3]]];
  var wZone = function (a, on) { kw.mark(a, W_ZONES, on, 'lgc-on'); };
  S.push({
    level: 'core', id: 'lg-warehouse-flow', title: '倉庫の中：入荷から出荷まで', pillar: 'オペレーション', file: 'warehouse.md',
    tag: '在庫は<b>入荷と格納</b>で入り、<b>ピッキング、梱包、出荷</b>で出ていきます。',
    code: N3.code,
    html: W_ZONE.map(function (z, k) { return kw.box('z' + k, W_X(k), 40, '<span class="lgc-ico">' + W_ICO[k] + '</span><b>' + z[0] + '</b><small>' + z[1] + '</small>', { w: W_ZW, h: 236, cls: 'lgc-zone ' + W_TONE[k] }); }).join('') +
      kw.box('inb', wTok(0), 150, '🚚 ' + W_ASN + ' 箱', { w: 100, h: 34, cls: 'lgc-tok blue' }) +
      kw.box('flag', W_X(1) - 4, 196, W_GOT + ' / ' + W_ASN + ' · <b>1 箱不足</b>', { w: 130, cls: 'lgc-tag red' }) +
      kw.box('loc', W_X(2) + 6, 196, 'ロケーション <b>' + W_LOC + '</b>', { w: 110, cls: 'lgc-tag purple' }) +
      kw.box('ord', wTok(2), 150, '📦 #4471', { w: 100, h: 34, cls: 'lgc-tok amber' }) +
      kw.box('cut', W_X(5) + 4, 196, '締め <b>' + hhmm(W_CUT) + '</b>', { w: 114, cls: 'lgc-tag green' }) +
      kw.box('tin', 14, 290, '', { w: 772, cls: 'card blue lgc-card' }) +
      kw.box('tout', 14, 290, '', { w: 772, cls: 'card amber lgc-card' }) +
      kw.box('intro', 14, 290, hd('1 つの倉庫、2 つの向き') + li('<b>入荷側</b>（左半分）はトラックを保管在庫に変え、<b>出荷側</b>（右半分）は注文を積み込み済みの荷物に変えます。'), { w: 772, cls: 'card gray lgc-card' }) +
      kw.moral('すべての移動はスキャン：システムは在庫の場所を知っている'),
    steps: [
      { line: N3.at('h', 'zones'), say: '倉庫は<b>エリア</b>の連なりです：在庫は左から入り、右から出ていきます。', run: function (a) {
        kw.paint(a, W_ZONES + ' intro'); wZone(a, '');
      }, wait: 3200 },
      { line: N3.at('h2', 'recv'), say: '<b>入荷</b>：トラックが ' + hhmm(W_IN[0]) + ' に到着。積荷は ' + W_ASN + ' 箱で、入荷バースで荷降ろしします。', run: function (a) {
        kw.paint(a, W_ZONES + ' inb tin'); wZone(a, 'z0'); a.move(kw.id('inb'), wTok(0), 150); a.text(kw.id('inb'), '🚚 ' + W_ASN + ' 箱');
        a.text(kw.id('tin'), wTime(W_INROWS.slice(0, 2), '', '入荷のタイムライン'));
      }, wait: 3400 },
      { line: N3.at('asn'), say: 'すべての箱を、仕入先が送ったものの一覧である <b>ASN</b> と照合します。1 箱が<b>足りない</b>ので、その場で記録します。', run: function (a) {
        kw.paint(a, W_ZONES + ' inb flag tin'); wZone(a, 'z1'); a.move(kw.id('inb'), wTok(1), 150); a.text(kw.id('inb'), '✓ ' + W_GOT + ' 箱');
        a.text(kw.id('tin'), wTime(W_INROWS.slice(0, 3), '', '入荷のタイムライン'));
      }, wait: 3800 },
      { line: N3.at('put'), say: '<b>格納</b>：在庫を保管ロケーションへ移し、そこでスキャンします。これでシステム上の置き場所は <b>' + W_LOC + '</b>.', run: function (a) {
        kw.paint(a, W_ZONES + ' inb loc tin'); wZone(a, 'z2'); a.move(kw.id('inb'), wTok(2), 150); a.text(kw.id('inb'), '✓ ' + W_GOT + ' 箱');
        a.text(kw.id('tin'), wTime(W_INROWS, '', '入荷のタイムライン'));
      }, wait: 3600 },
      { line: N3.at('d2s'), say: '<b>入荷〜格納時間</b>： ' + hhmm(W_IN[0]) + ' 〜 ' + hhmm(W_IN[3]) + ' で <b>' + W_D2S + ' 分</b>。それまで、その在庫は販売できません。', run: function (a) {
        kw.paint(a, W_ZONES + ' inb loc tin'); wZone(a, 'z0 z1 z2'); a.move(kw.id('inb'), wTok(2), 150); a.text(kw.id('inb'), '✓ ' + W_GOT + ' 箱');
        a.text(kw.id('tin'), wTime(W_INROWS, '入荷〜格納 = ' + hhmm(W_IN[3]) + ' − ' + hhmm(W_IN[0]) + ' = <b>' + W_D2S + ' 分</b>', '入荷のタイムライン'));
      }, wait: 3800 },
      { line: N3.at('h3', 'pick'), say: '時刻 ' + hhmm(W_OUT[0]) + ' に注文 #4471 がリリースされます。ピッカーがロケーションから商品を取り出します：<b>ピッキング</b>。', run: function (a) {
        kw.paint(a, W_ZONES + ' ord tout'); wZone(a, 'z3'); a.move(kw.id('ord'), wTok(3), 150);
        a.text(kw.id('tout'), wTime(W_OUTROWS.slice(0, 2), '', '出荷のタイムライン'));
      }, wait: 3400 },
      { line: N3.at('pack'), say: '<b>梱包</b>：適切な箱のサイズ、注文との重量チェック、送り状ラベル。', run: function (a) {
        kw.paint(a, W_ZONES + ' ord tout'); wZone(a, 'z4'); a.move(kw.id('ord'), wTok(4), 150);
        a.text(kw.id('tout'), wTime(W_OUTROWS.slice(0, 3), '', '出荷のタイムライン'));
      }, wait: 3400 },
      { line: N3.at('ship', 'cyc'), say: '<b>出荷</b>：運送会社別レーンに仕分け、積み込み完了は ' + hhmm(W_OUT[3]) + ', <b>' + W_BUF + ' 分</b>の余裕を残して ' + hhmm(W_CUT) + ' の締めに間に合います。', run: function (a) {
        kw.paint(a, W_ZONES + ' ord cut tout'); wZone(a, 'z5'); a.move(kw.id('ord'), wTok(5), 150);
        a.text(kw.id('tout'), wTime(W_OUTROWS, 'リリース〜出荷 = ' + hhmm(W_OUT[3]) + ' − ' + hhmm(W_OUT[0]) + ' = <b>' + W_R2S + ' 分</b>', '出荷のタイムライン'));
      }, wait: 3800 },
      { line: N3.at('scan'), say: 'どの移動も<b>スキャン</b>だったので、システムはすべての箱と注文の場所をいつでも把握しています。', run: function (a) {
        kw.paint(a, W_ZONES + ' inb ord moral'); wZone(a, W_ZONES); a.move(kw.id('inb'), wTok(2), 150); a.move(kw.id('ord'), wTok(5), 150);
        a.text(kw.id('inb'), '✓ ' + W_GOT + ' 箱');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lg-money': {
      facts: [
        ['荷主', '商品を所有し、物流サービスを買う会社。'],
        ['運送会社', '車両を持ち運行する。運行・距離・重量・個数ごとに料金を設定する。'],
        ['3PL', 'サードパーティー・ロジスティクス：契約にもとづき顧客の倉庫業務（多くは輸送も）を担う。'],
        ['フォワーダー', '他社の輸送手段を使って輸送を手配する。国際輸送が多く、予約や書類を扱う。'],
        ['契約物流', 'パレット・注文・付帯作業ごとの料金で結ぶ、複数年の 3PL 契約。']
      ],
      pitfalls: [
        '保管料だけで見積もり、荷役を忘れる：動きの速い顧客は、ラックが満杯でも赤字になりうる。',
        '人件費を固定費とみなす：ピークには追加人員が要り、残業が利益を食う。',
        '長期契約で燃料や賃金の変動を無視する：指数連動条項や見直し条項を入れる。'
      ],
      uses: [
        '見込みのパレット数、注文数、行数から新しい 3PL 契約の料金を決める。',
        '注文サイズが小さくなったとき、1 件あたり料金が上がった理由を顧客に説明する。',
        'どの顧客を伸ばし、どの顧客の料金を見直すかを決める。'
      ],
      interview: [
        { q: '3PL はどう稼ぎますか？', a: '保管（パレットや m² あたり期間いくら）、荷役（注文・行・箱あたり）、付帯作業、ときには輸送にも課金します。主なコストは人件費なので、利益は生産性で決まります。' },
        { q: 'なぜ物流の利益率は薄いのですか？', a: 'サービスを比較しやすく、買い手はたびたび入札をやり直し、人件費・燃料・賃料などのコストは市場とともに動くからです。勝負は高い価格ではなく、信頼性と生産性です。' }
      ]
    },
    'lg-value-chain': {
      facts: [
        ['ファーストマイル', '生産者から最初の倉庫やハブまで。'],
        ['ミドルマイル／幹線輸送', '倉庫やハブの間の長い区間。たいてい満載のトラック。'],
        ['ラストマイル（ラストワンマイル）', 'お客さまへの最後の区間。立ち寄りが多く、荷は少ない。'],
        ['SKU', '在庫管理単位：個別に管理する商品のバリエーション（サイズ、味、入数）。'],
        ['リードタイム', '注文してから受け取るまでの時間。各工程の合計。']
      ],
      pitfalls: [
        '単位の取り違え：10 ケースの注文は 10 個ではない。必ず単位を明記する。',
        '輸送費だけを見て、DC で在庫を持つコストを無視する。',
        '情報の流れを忘れる：遅れの多くは遅いトラックではなく、遅い・誤った注文が原因。'
      ],
      uses: [
        '物流プロジェクトの前に顧客のサプライチェーンを図にする。',
        'どの区間が最もリードタイムやコストを増やしているかを見つける。',
        '仕入先とパレット・ケースの入数を取り決める。'
      ],
      interview: [
        { q: 'ミドルマイルとラストマイルの違いは何ですか？', a: 'ミドルマイルは拠点間でまとめた荷を、たいてい満載のトラックで、少ない立ち寄りで運びます。ラストマイルは 1 件ずつの注文を多くの住所に届けるので、立ち寄りが多く、1 個あたりのコストが高くなります。' },
        { q: 'SKU とは何ですか？', a: '在庫管理単位です。味や入数など、会社が個別に管理する最小の商品バリエーションのこと。在庫、価格、ロケーションは SKU ごとに管理します。' }
      ]
    },
    'lg-warehouse-flow': {
      facts: [
        ['ASN', '事前出荷通知：トラックに何が載っているかを示す、仕入先からの電子リスト。'],
        ['格納', '入荷した在庫を保管ロケーションへ移し、記録すること。'],
        ['入荷〜格納時間（Dock-to-stock）', '到着してから在庫が格納され、引当可能になるまでの分・時間。'],
        ['ピッキング棚', 'ピッカーが商品を取る場所。保管エリアから補充される。'],
        ['締め時刻（カットオフ）', '運送会社の最終集荷時刻。それ以降の注文は翌日出荷。']
      ],
      pitfalls: [
        'ASN と照合せずに入荷する：欠品が数週間後に見つかり、請求できない。',
        'ロケーションをスキャンせずに格納する：在庫が「消える」。',
        '大きすぎる箱で梱包する：運賃はサイズで決まるので、空気にお金を払うことになる。'
      ],
      uses: [
        '新しい倉庫を歩き、各エリアと流れに名前をつける。',
        '入荷〜格納時間を測り、新しい在庫が売れない理由を調べる。',
        '運送会社の締め時刻から逆算して出荷作業を計画する。'
      ],
      interview: [
        { q: '倉庫の主な工程を順番に挙げてください。', a: '入荷（ASN との照合を含む）、格納、保管、ピッキング、梱包、出荷です。拠点によっては、ピッキングと梱包の間にラベル貼りやセット組みなどの付帯作業が入ります。' },
        { q: 'なぜ入荷〜格納時間が重要なのですか？', a: '到着しても格納されていない在庫は、ピッキングも販売もできません。入荷〜格納が長いと、商品がバースに置かれたまま欠品が起きます。' }
      ]
    }
  });
})();
