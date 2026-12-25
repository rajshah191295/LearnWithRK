/* Power Generation & Power Plants track: Foundations lessons (level 'core'):
 * the value chain and how a generator earns, how a thermal plant works, nuclear and hydro.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each note line has a fixed key, and steps
 * point at lines by key (so the Japanese copy stays aligned).
 * Every step paints its full end state: lesson() works out, for every step, the complete state of every
 * item it ever changes (text, tone, CSS) and the exact set of visible items and drawn wires, so a deep
 * link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if they drift.
 * All companies, plants and figures are fictional examples. Every class and id starts with tpowerplant-
 * (CSS: core.css holds the shared classes used by all four levels). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpowerplant-', TONES = 'gray blue green red amber purple';
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (t) { return '<div class="tpowerplant-li">' + t + '</div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };

  /* lesson(o): o.pre (id prefix), o.notes [[key, line]], o.items [[id, x, y, w, h, cls, html]],
   * o.wires [[id, d, cls]], o.css0 { id: { prop: value } } (start values of any CSS a step changes),
   * o.steps [{ k: key | [keys], say, on: 'visible ids', w: 'drawn wires', set: { id: html },
   * tone: { id: tone }, css: { id: { prop: value } }, send: [[from, to, label]], flash: 'ids', wait }] */
  function lesson(o) {
    var pre = P + o.pre + '-';
    var keys = o.notes.map(function (n) { return n[0]; });
    var at = function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error('power-plants ' + o.id + ': ノート行がありません: ' + k); return i; };
    var base = {}, tone0 = {}, all = [];
    var html = o.items.map(function (it) {
      if (base[it[0]] !== undefined) throw new Error('power-plants ' + o.id + ': 項目が重複しています: ' + it[0]);
      base[it[0]] = it[6]; all.push(pre + it[0]);
      var m = (' ' + it[5] + ' ').match(/ (gray|blue|green|red|amber|purple) /);
      tone0[it[0]] = m ? m[1] : '';
      return I(pre + it[0], it[1], it[2], it[6], { w: it[3] || undefined, h: it[4] || undefined, cls: it[5] + ' hidden' });
    }).join('');
    var wids = (o.wires || []).map(function (w) { return w[0]; });
    if (wids.length) html = svg(o.wires.map(function (w) { return wire(pre + w[0], w[1], { cls: w[2] || '' }); }).join('')) + html;
    var need = function (k, pool, what) { if (pool.indexOf(k) < 0) throw new Error('power-plants ' + o.id + ': 不明な ' + what + ' ' + k); };
    var list = function (s, pool, what) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { need(k, pool, what); return pre + k; }); };
    var names = Object.keys(base);
    /* start state of everything any step changes */
    var st = {};
    o.steps.forEach(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).html = base[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).tone = tone0[k]; });
      Object.keys(s.css || {}).forEach(function (k) {
        need(k, names, 'item'); st[k] = st[k] || {}; st[k].css = st[k].css || {};
        Object.keys(s.css[k]).forEach(function (p) {
          if (!o.css0 || !o.css0[k] || o.css0[k][p] === undefined) throw new Error('power-plants ' + o.id + ': 開始値がありません: ' + k + ' ' + p);
          st[k].css[p] = o.css0[k][p];
        });
      });
    });
    var steps = o.steps.map(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { st[k].html = s.set[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { st[k].tone = s.tone[k]; });
      Object.keys(s.css || {}).forEach(function (k) { Object.keys(s.css[k]).forEach(function (p) { st[k].css[p] = s.css[k][p]; }); });
      var snap = JSON.parse(JSON.stringify(st)), changed = s.set || {};
      var on = list(s.on, names, 'item'), won = list(s.w, wids, 'wire'), fl = list(s.flash, names, 'item');
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      (s.send || []).forEach(function (x) { need(x[0], names, 'item'); need(x[1], names, 'item'); });
      return {
        line: [].concat(s.k).map(at), say: s.say, wait: s.wait || 3800,
        run: function (a) {
          Object.keys(snap).forEach(function (k) {
            var v = snap[k], id = pre + k;
            if (v.html !== undefined) { if (changed[k] !== undefined && !a.instant) a.set(id, v.html); else a.text(id, v.html); }
            if (v.tone !== undefined) { a.rm(id, TONES); if (v.tone) a.add(id, v.tone); }
            if (v.css) Object.keys(v.css).forEach(function (p) { a.css(id, p, v.css[p]); });
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          wids.forEach(function (w) { if (won.indexOf(pre + w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
          if (fl.length) a.flash(fl);
          (s.send || []).forEach(function (x) { a.send(pre + x[0], pre + x[1], x[2]); });
        }
      };
    });
    return { level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.map(function (n) { return n[1]; }).join('\n'), html: html, steps: steps };
  }

  var S = [];

  /* ======================= 1. The value chain and how a generator earns ======================= */
  /* [name, what] of each link in the chain */
  var VC = [['燃料', 'LNG · 石炭 · ウラン'], ['発電', '発電所'], ['送電', '高圧送電線'],
    ['配電', '配電線'], ['小売', '請求・契約'], ['需要家', '家庭・工場']];
  var VC_MW = 500, VC_H = 10, VC_MWH = VC_MW * VC_H;
  /* merit order, cheapest running cost first: [name, MW, running cost ¥/kWh] (fictional region) */
  var MO = [['太陽光 &amp; 風力', 1200, 0], ['原子力', 1000, 2], ['石炭', 1500, 6], ['LNG コンバインド', 2000, 9], ['石油ピーカー', 800, 20]];
  var MO_X = 80, MO_BASE = 390, MO_SX = 0.1, MO_SY = 10;
  var moCum = [], c = 0;
  MO.forEach(function (u) { moCum.push(c); c += u[1]; });
  var MO_TOTAL = c;
  var marginal = function (demand) { for (var k = 0; k < MO.length; k++) if (moCum[k] + MO[k][1] >= demand) return k; throw new Error('メリットオーダー: 需要が大きすぎます'); };
  var D1 = 5000, D2 = 6000, M1 = marginal(D1), M2 = marginal(D2);
  var P1 = MO[M1][2], P2 = MO[M2][2];
  var COAL = 2, COAL_MW = MO[COAL][1];
  /* coal margin per hour in yen: (price − cost) ¥/kWh × MW × 1,000 kWh/MWh */
  var CM1 = (P1 - MO[COAL][2]) * COAL_MW * 1000, CM2 = (P2 - MO[COAL][2]) * COAL_MW * 1000;
  if (VC_MWH !== 5000 || MO_TOTAL !== 6500 || M1 !== 3 || M2 !== 4 || P1 !== 9 || P2 !== 20 || CM1 !== 4500000 || CM2 !== 21000000) throw new Error('pp-value-chain: データがずれています');
  var moBar = function (k) {
    var h = Math.max(4, MO[k][2] * MO_SY);
    return ['mo' + k, MO_X + Math.round(moCum[k] * MO_SX), MO_BASE - h, Math.round(MO[k][1] * MO_SX) - 2, h, 'tpowerplant-col gray', ''];
  };
  var moLab = function (k) {
    return ['ml' + k, MO_X + Math.round(moCum[k] * MO_SX), MO_BASE + 4, Math.round(MO[k][1] * MO_SX) - 2, 0, 'tpowerplant-axl',
      MO[k][0] + '<br><b>¥' + MO[k][2] + '</b>'];
  };
  var demX = function (d) { return (MO_X + Math.round(d * MO_SX)) + 'px'; };
  var VC_ITEMS = VC.map(function (v, k) { return ['n' + k, 14 + k * 131, 30, 118, 58, 'tpowerplant-node gray', v[0] + '<small>' + v[1] + '</small>']; });
  var VC_WIRES = VC.slice(0, 5).map(function (v, k) { var x = 14 + k * 131 + 118; return ['w' + k, 'M ' + x + ' 59 L ' + (x + 12) + ' 59', '']; });
  var CHAIN = 'n0 n1 n2 n3 n4 n5', CW = 'w0 w1 w2 w3 w4';
  var BARS = 'mo0 mo1 mo2 mo3 mo4 ml0 ml1 ml2 ml3 ml4 axis';
  S.push(lesson({
    level: 'core', id: 'pp-value-chain', pre: 'c1', title: '燃料からコンセントへ: 発電所の稼ぎ方', pillar: 'ビジネス', file: 'value-chain.md',
    tag: '発電所が <b>kWh</b> をつくり、送配電網が運び、小売が売ります。発電所が稼げるのは、<b>運転コストが十分安く</b>、必要なときに<b>使える</b>ときです。',
    notes: [
      ['h1', '# 電気のバリューチェーン'],
      ['v1', '燃料 → 発電 → 送電 → 配電 → 小売 → 需要家'],
      ['v2', '発電事業者が kWh をつくり、送配電網が運び、小売が売る'],
      ['b1', ''],
      ['h2', '# kW と kWh'],
      ['p1', 'kW / MW = 電力: 今この瞬間にエネルギーが流れる速さ'],
      ['p2', 'kWh / MWh = 電力量: 電力 × 時間'],
      ['p3', '500 MW で 10 時間 = 5,000 MWh'],
      ['b2', ''],
      ['h3', '# 発電事業者の収入源'],
      ['m1', 'エネルギー: 市場や相対契約で MWh を売る'],
      ['m2', '容量: ピーク時に使えることへの対価'],
      ['m3', '調整力: 系統が呼び出せる予備力を持つ'],
      ['b3', ''],
      ['h4', '# メリットオーダー'],
      ['o1', '運転コストの安い順に給電される'],
      ['o2', '最後に必要なユニットが市場価格を決める'],
      ['o3', 'kWh あたりの利益 = 価格 − 運転コスト'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '運転コストが安く、必要なときに使える発電所が稼ぐ']
    ],
    items: VC_ITEMS.concat([
      ['info', 40, 130, 720, 0, 'card blue tpowerplant-box', ''],
      ['kw', 50, 120, 320, 0, 'card amber tpowerplant-box', hd('電力 (kW, MW)') + '<div class="tpowerplant-big">' + VC_MW + ' MW</div>' + li('エネルギーが<b>今この瞬間</b>に流れる速さ。車の速度のようなもの')],
      ['kwh', 430, 120, 320, 0, 'card green tpowerplant-box', hd('電力量 (kWh, MWh)') + '<div class="tpowerplant-big">' + fmt(VC_MWH) + ' MWh</div>' + li(VC_MW + ' MW × ' + VC_H + ' 時間: 車が進んだ距離のようなもの')],
      ['ebar', 430, 300, 0, 26, 'tpowerplant-bar green', ''],
      ['eax', 430, 332, 320, 0, 'tpowerplant-axl', '0 h → ' + VC_H + ' 時間の運転'],
      ['r0', 30, 120, 236, 0, 'card green tpowerplant-box', hd('1 · エネルギー') + li('<b>MWh</b> を売る: 卸電力市場か相対契約で') + li('つくった kWh ごとに支払い')],
      ['r1', 282, 120, 236, 0, 'card blue tpowerplant-box', hd('2 · 容量') + li('年間ピーク時に<b>使える</b>状態でいる') + li('使われなくても、待機している kW ごとに支払い')],
      ['r2', 534, 120, 236, 0, 'card purple tpowerplant-box', hd('3 · 調整力') + li('系統が数秒〜数分で呼び出せる<b>予備力</b>を持つ') + li('柔軟性への対価')],
      ['axis', MO_X - 4, MO_BASE, MO_TOTAL * MO_SX + 8, 2, 'tpowerplant-axis', ''],
      ['ytitle', 372, 150, 136, 0, 'tpowerplant-cap', '棒の高さ = 運転コスト (¥/kWh) · 幅 = MW'],
      ['dem', 0, 130, 3, MO_BASE - 130, 'tpowerplant-vline', '<span>需要 ' + fmt(D1) + ' MW</span>'],
      ['price', 90, 96, 240, 0, 'card amber tpowerplant-box', ''],
      ['marg', 90, 222, 240, 0, 'card green tpowerplant-box', ''],
      ['moral', 0, 20, 800, 0, 'moral tpowerplant-moral', '<span>運転が安い + ピークに使える = 稼げる発電所</span>']
    ]).concat(MO.map(function (u, k) { return moBar(k); })).concat(MO.map(function (u, k) { return moLab(k); })),
    wires: VC_WIRES,
    css0: { ebar: { width: '0px' }, dem: { left: demX(D1) } },
    steps: [
      { k: ['h1', 'v1'], say: '電気は<b>バリューチェーン</b>を通ってコンセントに届きます: 燃料、発電、送電、配電、小売、そして需要家です。',
        on: CHAIN + ' info', w: CW,
        set: { info: hd('ひとつの鎖、たくさんの会社') + li('それぞれの輪は別の仕事で、多くは別の会社です。') + li('このトラックは<b>発電</b>の輪、つまり発電所を扱います。') } },
      { k: 'v2', say: '<b>発電事業者</b>が kWh をつくり、<b>送配電</b>会社が電線で運び、<b>小売</b>事業者が請求書で売ります。',
        on: CHAIN + ' info', w: CW, tone: { n1: 'green', n2: 'blue', n3: 'blue', n4: 'purple' },
        set: { info: hd('誰が何をするか') + li('<b>発電</b>(緑): エネルギーを売るために競争します。') + li('<b>送配電</b>(青): 電線。すべての発電・小売事業者が使う規制事業です。') + li('<b>小売</b>(紫): 顧客を取り合い、請求書を送ります。') } },
      { k: ['h2', 'p1'], say: '<b>電力</b>(kW・MW)は、今この瞬間にエネルギーが流れる速さです。大型ユニットの出力は <b>' + VC_MW + ' MW</b> です。',
        on: 'kw', flash: 'kw' },
      { k: ['p2', 'p3'], say: '<b>電力量</b>(kWh・MWh)は電力 × 時間です: ' + VC_MW + ' MW で ' + VC_H + ' 時間運転すると <b>' + fmt(VC_MWH) + ' MWh</b> になります。発電所の収入の大半は電力量によるものです。',
        on: 'kw kwh ebar eax', css: { ebar: { width: '320px' } }, send: [['kw', 'kwh', 'MW × h']] },
      { k: ['h3', 'm1', 'm2', 'm3'], say: '発電事業者の収入源は最大で<b>三つ</b>: 売った電力量、ピークに備える容量、そして調整用の予備力です。',
        on: 'r0 r1 r2' },
      { k: ['h4', 'o1'], say: 'どの発電所が動くのでしょう? 系統は<b>メリットオーダー</b>、つまり運転コストの安い順に使います。風力と太陽光はほぼゼロ、石油が最も高くなります。',
        on: BARS + ' ytitle', tone: { mo0: 'green', mo1: 'purple', mo2: 'gray', mo3: 'blue', mo4: 'red' } },
      { k: 'o2', say: '需要 ' + fmt(D1) + ' MW のとき、最後に必要なユニットは <b>' + MO[M1][0] + '</b> で、これが価格を決めます: <b>¥' + P1 + '/kWh</b>。右側のユニットは止まったままです。',
        on: BARS + ' ytitle dem price', css: { dem: { left: demX(D1) } }, tone: { mo4: 'gray' },
        set: { price: hd('市場価格') + '<div class="tpowerplant-big">¥' + P1 + '/kWh</div>' + li('価格を決めたのは <b>' + MO[M1][0] + '</b>(最後に必要なユニット)') } },
      { k: 'o3', say: '動いているユニットはすべてこの価格を受け取ります。石炭のコストは ¥' + MO[COAL][2] + 'なので、<b>¥' + (P1 - MO[COAL][2]) + '/kWh</b> を稼ぎ、約 <b>¥' + (CM1 / 1e6) + ' M/時</b>(石炭 ' + fmt(COAL_MW) + ' MW 分)になります。',
        on: BARS + ' ytitle dem price marg', flash: 'mo2', tone: { mo2: 'amber' },
        set: { marg: hd('石炭の利益') + li('¥' + P1 + ' − ¥' + MO[COAL][2] + ' = <b>¥' + (P1 - MO[COAL][2]) + '/kWh</b>') + li('× ' + fmt(COAL_MW) + ' MW = <b>¥' + (CM1 / 1e6) + 'M/時</b>') } },
      { k: ['h5', 't1'], say: '夕方のピークで需要は ' + fmt(D2) + ' MW に達し、<b>' + MO[M2][0] + '</b> が必要になって価格は ¥' + P2 + 'に跳ね上がり、石炭は一時間に ¥' + (CM2 / 1e6) + 'M を稼ぎます。ピーク時に使えることが利益になります。',
        on: BARS + ' ytitle dem price marg moral', css: { dem: { left: demX(D2) } }, tone: { mo4: 'red' },
        set: { dem: '<span>ピーク ' + fmt(D2) + ' MW</span>',
          price: hd('ピーク価格') + '<div class="tpowerplant-big">¥' + P2 + '/kWh</div>' + li('価格を決めたのは <b>' + MO[M2][0] + '</b>'),
          marg: hd('ピーク時の石炭の利益') + li('¥' + P2 + ' − ¥' + MO[COAL][2] + ' = <b>¥' + (P2 - MO[COAL][2]) + '/kWh</b>') + li('× ' + fmt(COAL_MW) + ' MW = <b>¥' + (CM2 / 1e6) + 'M/時</b>') },
        wait: 4600 }
    ]
  }));

  /* ======================= 2. How a thermal plant makes electricity ======================= */
  /* where 100 units of fuel energy go in an example steam (coal) unit, and the combined-cycle comparison */
  var TH = [['電気', 40, 'green'], ['冷却水(復水器)', 50, 'blue'], ['煙突 &amp; その他の損失', 10, 'gray']];
  var TH_IN = sum(TH.map(function (t) { return t[1]; }));
  var EFF_ST = TH[0][1], EFF_CC = 60;
  var HR_ST = Math.round(3600 * 100 / EFF_ST), HR_CC = Math.round(3600 * 100 / EFF_CC);
  var SAVE = Math.round(100 * (1 - HR_CC / HR_ST));
  if (TH_IN !== 100 || HR_ST !== 9000 || HR_CC !== 6000 || SAVE !== 33) throw new Error('pp-thermal: データがずれています');
  var TH_X = 80, TH_SX = 6.4;
  var thx = [], tx = TH_X;
  TH.forEach(function (t) { thx.push(tx); tx += t[1] * TH_SX; });
  var SCHEME = 'fuel boiler turb gen grid cond fpump sea';
  S.push(lesson({
    level: 'core', id: 'pp-thermal', pre: 'c2', title: '火力発電所が電気をつくるしくみ', pillar: '火力', file: 'thermal.md',
    tag: '火が<b>蒸気</b>をつくり、蒸気が<b>タービン</b>を回し、タービンが<b>発電機</b>を回します。kWh ごとに必要な燃料の量が、その発電所の<b>効率</b>です。',
    notes: [
      ['h1', '# 火力発電: 熱 → 蒸気 → 回転 → 電気'],
      ['s1', '1. ボイラーで燃料(石炭・LNG・石油)を燃やす'],
      ['s2', '2. ボイラーの水が高圧の蒸気になる'],
      ['s3', '3. 蒸気がタービンを回す'],
      ['s4', '4. タービンが発電機を回す: 電気'],
      ['s5', '5. 復水器が蒸気を水に戻す(海水で冷却)'],
      ['s6', '6. 給水ポンプが水をボイラーへ戻す: 閉じたループ'],
      ['b1', ''],
      ['h2', '# エネルギーの行き先(蒸気ユニットの例)'],
      ['e1', '燃料エネルギー 100 を投入'],
      ['e2', '約 40 が電気として出る'],
      ['e3', '残りの大半は冷却水へ出る'],
      ['e4', '一部は煙突から出る'],
      ['b2', ''],
      ['h3', '# コンバインドサイクル (CCGT)'],
      ['c1', 'ガスタービンがガスを燃やして発電機を回す'],
      ['c2', 'その高温の排気で、二台目のタービン用の蒸気をつくる'],
      ['c3', '一つの燃料で二台のタービン: 効率は約 60%'],
      ['b3', ''],
      ['h4', '# まとめ'],
      ['t1', '火力発電はすべて熱を回転に変える。効率が燃料費を決める']
    ],
    items: [
      ['fuel', 40, 46, 180, 0, 'tpowerplant-tag amber', '燃料: 石炭 · LNG · 石油'],
      ['boiler', 50, 110, 150, 150, 'tpowerplant-node red', 'ボイラー<small>燃料を燃やし、水を沸かす</small>'],
      ['turb', 300, 125, 150, 80, 'tpowerplant-node amber', '蒸気タービン<small>蒸気 → 回転</small>'],
      ['gen', 520, 125, 130, 80, 'tpowerplant-node green', '発電機<small>回転 → 電気</small>'],
      ['grid', 690, 145, 96, 0, 'tpowerplant-tag green', '系統へ'],
      ['cond', 300, 290, 150, 70, 'tpowerplant-node blue', '復水器<small>蒸気 → 水</small>'],
      ['fpump', 60, 330, 130, 54, 'tpowerplant-node gray', '給水ポンプ<small>水 → ボイラー</small>'],
      ['sea', 490, 300, 170, 0, 'tpowerplant-tag blue', '海水の取水 / 放水(冷却)'],
      ['label', 300, 60, 380, 0, 'tpowerplant-cap', ''],
      ['ein', TH_X, 150, 100 * TH_SX, 40, 'tpowerplant-bar amber', '投入燃料エネルギー: ' + TH_IN],
      ['es0', thx[0], 240, TH[0][1] * TH_SX, 40, 'tpowerplant-bar green', TH[0][1]],
      ['es1', thx[1], 240, TH[1][1] * TH_SX, 40, 'tpowerplant-bar blue', TH[1][1]],
      ['es2', thx[2], 240, TH[2][1] * TH_SX, 40, 'tpowerplant-bar gray', TH[2][1]],
      ['el0', thx[0], 288, TH[0][1] * TH_SX, 0, 'tpowerplant-axl', TH[0][0]],
      ['el1', thx[1], 288, TH[1][1] * TH_SX, 0, 'tpowerplant-axl', TH[1][0]],
      ['el2', thx[2] - 60, 288, TH[2][1] * TH_SX + 60, 0, 'tpowerplant-axl', TH[2][0]],
      ['enote', TH_X, 340, 100 * TH_SX, 0, 'card gray tpowerplant-box', ''],
      ['gt', 50, 120, 160, 74, 'tpowerplant-node red', 'ガスタービン<small>ガスを燃やして回る</small>'],
      ['ga', 50, 270, 160, 52, 'tpowerplant-node green', '発電機 A'],
      ['hrsg', 290, 120, 170, 74, 'tpowerplant-node amber', '排熱回収ボイラー<small>高温排気 → 蒸気</small>'],
      ['st', 550, 120, 160, 74, 'tpowerplant-node amber', '蒸気タービン<small>蒸気 → 回転</small>'],
      ['gb', 550, 270, 160, 52, 'tpowerplant-node green', '発電機 B'],
      ['cmp', 270, 250, 230, 0, 'card green tpowerplant-box', ''],
      ['moral', 0, 400, 800, 0, 'moral tpowerplant-moral', '<span>熱 → 蒸気 → 回転 → 電気。効率が燃料費を決める</span>']
    ],
    wires: [
      ['wf', 'M 125 76 L 125 108', 'tpowerplant-hot'],
      ['ws', 'M 200 160 L 298 160', 'tpowerplant-hot'],
      ['wsh', 'M 450 165 L 518 165', 'tpowerplant-pow'],
      ['wg', 'M 650 165 L 688 165', 'tpowerplant-pow'],
      ['wc', 'M 375 205 L 375 288', 'tpowerplant-cool'],
      ['wp', 'M 300 335 L 192 352', 'tpowerplant-cool'],
      ['wb', 'M 125 330 L 125 262', 'tpowerplant-cool'],
      ['wx', 'M 210 157 L 288 157', 'tpowerplant-hot'],
      ['wst', 'M 460 157 L 548 157', 'tpowerplant-hot'],
      ['wga', 'M 130 194 L 130 268', 'tpowerplant-pow'],
      ['wgb', 'M 630 194 L 630 268', 'tpowerplant-pow']
    ],
    steps: [
      { k: ['h1', 's1'], say: '火力発電所の始まりは<b>火</b>です。石炭、ガス (LNG)、石油が<b>ボイラー</b>で燃え、何千本もの管の中の水を温めます。',
        on: 'fuel boiler label', w: 'wf', set: { label: '蒸気ユニットの例 · 水の流れを追う' } },
      { k: ['s2', 's3'], say: '水は<b>高圧の蒸気</b>になり、<b>タービン</b>へ勢いよく流れ込んで高速で回します。',
        on: 'fuel boiler turb label', w: 'wf ws', send: [['boiler', 'turb', '蒸気']] },
      { k: 's4', say: 'タービンの軸が<b>発電機</b>を回します。銅のコイルの中で磁石が回って電気が生まれ、系統へ送られます。',
        on: 'fuel boiler turb gen grid label', w: 'wf ws wsh wg', send: [['gen', 'grid', 'MW']] },
      { k: ['s5', 's6'], say: '使い終わった蒸気は<b>復水器</b>で冷やされて水に戻ります。日本では海水で冷やすことが多く、<b>給水ポンプ</b>がその水を送り返します。水は<b>閉じたループ</b>を回ります。',
        on: SCHEME + ' label', w: 'wf ws wsh wg wc wp wb', send: [['cond', 'fpump', '水']] },
      { k: ['h2', 'e1'], say: '次は<b>エネルギー</b>を追いましょう。この蒸気ユニットに燃料エネルギーを <b>' + TH_IN + ' 単位</b> 入れると…',
        on: 'ein label', set: { label: '蒸気ユニットの例 · エネルギーの行き先' } },
      { k: ['e2', 'e3', 'e4'], say: '…約 <b>' + TH[0][1] + '</b> が電気になります。約 <b>' + TH[1][1] + '</b> は温かい冷却水として、残りは煙突から出ていきます。復水器で熱を失うのは物理法則であり、故障ではありません。',
        on: 'ein es0 es1 es2 el0 el1 el2 enote label',
        set: { enote: li('効率 = ' + TH[0][1] + ' ÷ ' + TH_IN + ' = <b>' + EFF_ST + '%</b>。kWh あたりの燃料: 3,600 ÷ ' + (EFF_ST / 100) + ' = <b>' + fmt(HR_ST) + ' kJ/kWh</b>。') } },
      { k: ['h3', 'c1'], say: '<b>コンバインドサイクル</b>発電所 (CCGT) の主役は<b>ガスタービン</b>です。地上に据えたジェットエンジンのようなもので、自分の発電機を回します。',
        on: 'gt ga label', w: 'wga', set: { label: 'コンバインドサイクル (CCGT) · 一つの燃料で二台のタービン' } },
      { k: 'c2', say: 'ガスタービンの排気はまだとても熱いので、<b>排熱回収ボイラー</b>がそれで蒸気をつくり、二台目の<b>蒸気タービン</b>を回します。',
        on: 'gt ga hrsg st gb label', w: 'wga wx wst wgb', send: [['gt', 'hrsg', '高温排ガス'], ['hrsg', 'st', '蒸気']] },
      { k: ['c3', 'h4', 't1'], say: '一つの燃料で二台のタービンを回すと、効率は約 <b>' + EFF_CC + '%</b> に達し、<b>燃料は約三分の一少なく</b>済みます(kWh あたり、 ' + EFF_ST + '% の蒸気ユニットとの比較)。だから新しいガス火力はコンバインドサイクルなのです。',
        on: 'gt ga hrsg st gb label cmp moral', w: 'wga wx wst wgb',
        set: { cmp: hd('kWh あたりの燃料') + li('汽力ユニット ' + EFF_ST + '%: <b>' + fmt(HR_ST) + ' kJ</b>') + li('CCGT ' + EFF_CC + '%: <b>' + fmt(HR_CC) + ' kJ</b> (−' + SAVE + '%)') },
        wait: 4600 }
    ]
  }));

  /* ======================= 3. Nuclear and hydro ======================= */
  /* hydro: P = rho × g × Q × H × eta (fictional dam) */
  var RHO = 1000, G = 9.81, Q = 80, HEAD = 250, ETA = 0.9;
  var PW = RHO * G * Q * HEAD * ETA, PMW = Math.round(PW / 1e5) / 10;
  /* pumped storage round trip */
  var PS_IN = 1000, PS_RT = 75, PS_OUT = PS_IN * PS_RT / 100;
  if (PMW !== 176.6 || PS_OUT !== 750) throw new Error('pp-nuclear-hydro: データがずれています');
  var RODS = [0, 1, 2, 3, 4];
  var NUC = 'vessel ' + RODS.map(function (k) { return 'fr' + k; }).join(' ') + ' crod';
  S.push(lesson({
    level: 'core', id: 'pp-nuclear-hydro', pre: 'c3', title: '原子力と水力: 発電機を回す別の方法', pillar: '原子力 &amp; 水力', file: 'nuclear-hydro.md',
    tag: '原子力発電所は<b>核分裂の熱</b>で蒸気をつくり、水力発電所は<b>落ちる水</b>を使います。どちらも最後は同じタービンと発電機です。',
    notes: [
      ['h1', '# 原子力: 火の代わりに核分裂の熱'],
      ['n1', 'ウラン燃料が分裂(核分裂)して熱を出す'],
      ['n2', '制御棒が中性子を吸収し、反応を制御・停止する'],
      ['n3', 'BWR: 原子炉容器の中で水が沸騰する'],
      ['n4', 'PWR: 加圧されたループが別の蒸気ループを温める'],
      ['n5', '日本は両方を運転。タービン側は火力と同じ'],
      ['b1', ''],
      ['h2', '# 水力: タービンを通って落ちる水'],
      ['y1', '出力 ≈ 水の密度 × g × 流量 × 落差 × 効率'],
      ['y2', '落差 = 水が落ちる高さ、流量 = 毎秒の m³'],
      ['y3', '数分で起動: ピークと需給調整に向く'],
      ['b2', ''],
      ['h3', '# 揚水発電'],
      ['q1', '電気が安い・余るときに水を上へ汲み上げる'],
      ['q2', 'ピーク時にタービンを通して流す'],
      ['q3', '汲み上げに使った電力の約 70–80% を取り戻す'],
      ['b3', ''],
      ['h4', '# まとめ'],
      ['t1', '熱源や水源は違っても、タービンと発電機は同じ']
    ],
    items: [
      ['vessel', 60, 110, 180, 230, 'tpowerplant-vessel amber', '<span>原子炉容器</span>'],
      ['fr0', 86, 180, 14, 130, 'tpowerplant-rod', ''],
      ['fr1', 112, 180, 14, 130, 'tpowerplant-rod', ''],
      ['fr2', 138, 180, 14, 130, 'tpowerplant-rod', ''],
      ['fr3', 164, 180, 14, 130, 'tpowerplant-rod', ''],
      ['fr4', 190, 180, 14, 130, 'tpowerplant-rod', ''],
      ['crod', 99, 60, 82, 0, 'tpowerplant-crod', '<i></i><i></i><i></i><i></i>'],
      ['nstat', 280, 110, 230, 0, 'card amber tpowerplant-box', ''],
      ['bwr', 280, 110, 230, 0, 'card blue tpowerplant-box', hd('BWR · 沸騰水型') + li('水が<b>原子炉容器内で沸騰</b>し、その蒸気が直接タービンへ向かいます。') + li('ループは一つ、より単純')],
      ['pwr', 540, 110, 230, 0, 'card purple tpowerplant-box', hd('PWR · 加圧水型') + li('高い圧力で原子炉の水が<b>沸騰しない</b>ようにします。') + li('蒸気発生器が<b>二つ目のループ</b>を温め、それがタービンを回します。')],
      ['jp', 280, 330, 490, 0, 'tpowerplant-tag gray', '日本は両方の型を使用: 電力会社ごとに選んだ設計'],
      ['res', 40, 90, 200, 70, 'tpowerplant-water', '<span>上部調整池</span>'],
      ['tur', 330, 330, 130, 56, 'tpowerplant-node amber', 'タービン + 発電機'],
      ['low', 520, 360, 230, 50, 'tpowerplant-water', '<span>川 / 下部調整池</span>'],
      ['head', 262, 160, 60, 170, 'tpowerplant-head', '<span>落差 ' + HEAD + ' m</span>'],
      ['calc', 500, 70, 280, 0, 'card green tpowerplant-box', ''],
      ['ps', 40, 400, 440, 0, 'tpowerplant-tag blue', ''],
      ['moral', 0, 20, 800, 0, 'moral tpowerplant-moral', '<span>核分裂の熱でも落ちる水でも: 同じタービン、同じ発電機</span>']
    ],
    wires: [
      ['wpen', 'M 200 160 C 260 220 290 290 330 350', 'tpowerplant-cool'],
      ['wout', 'M 460 360 L 518 380', 'tpowerplant-cool'],
      ['wup', 'M 520 372 C 420 250 260 220 160 162', 'tpowerplant-pump']
    ],
    css0: { crod: { top: '60px' }, vessel: { '--glow': '0' } },
    steps: [
      { k: ['h1', 'n1'], say: '原子炉では、<b>燃料棒</b>の中のウラン原子が分裂(核分裂)して熱を出します。この熱がボイラーの火の代わりです。',
        on: NUC + ' nstat', css: { crod: { top: '60px' }, vessel: { '--glow': '1' } },
        set: { nstat: hd('定格出力運転中') + li('燃料棒は高温 · 制御棒は<b>引き抜き</b>') + li('熱 → 水 → 蒸気') } },
      { k: 'n2', say: '<b>制御棒</b>は中性子を吸収します。差し込むと反応が弱まり、全部差し込むと(<b>スクラム</b>)止まります。ただし<b>崩壊熱</b>は冷やし続けなければなりません。',
        on: NUC + ' nstat', css: { crod: { top: '150px' }, vessel: { '--glow': '0.25' } }, tone: { nstat: 'blue' },
        set: { nstat: hd('制御棒挿入: 停止') + li('制御棒<b>挿入</b> → 核分裂が止まる') + li('<b>崩壊熱</b>は続く: 冷却を止めてはいけない') } },
      { k: 'n3', say: '<b>沸騰水型原子炉</b> (BWR) では、容器の中で水が沸騰し、その蒸気が直接タービンへ向かいます。',
        on: NUC + ' bwr', css: { crod: { top: '60px' }, vessel: { '--glow': '1' } } },
      { k: ['n4', 'n5'], say: '<b>加圧水型原子炉</b> (PWR) では、原子炉の水は圧力で液体のまま保たれ、二つ目のループを温めます。日本は両方の型を運転しています。蒸気から先は普通のタービン建屋です。',
        on: NUC + ' bwr pwr jp', css: { crod: { top: '60px' }, vessel: { '--glow': '1' } } },
      { k: ['h2', 'y1', 'y2'], say: '<b>水力</b>発電所に燃料はいりません。水が貯水池から管(水圧管路)を通って落ち、タービンを回します。落ちる高さが<b>落差</b>です。',
        on: 'res tur low head', w: 'wpen wout', send: [['res', 'tur', '水']] },
      { k: 'y1', say: '出力 ≈ 密度 × g × 流量 × 落差 × 効率。<b>' + Q + ' m³/s</b> の水が <b>' + HEAD + ' m</b> 落ちて効率 ' + Math.round(ETA * 100) + '% なら、約 <b>' + PMW + ' MW</b> です。',
        on: 'res tur low head calc', w: 'wpen wout',
        set: { calc: hd('ダムの例') + li(fmt(RHO) + ' kg/m³ × ' + G + ' × ' + Q + ' m³/s × ' + HEAD + ' m × ' + ETA) + '<div class="tpowerplant-big">≈ ' + PMW + ' MW</div>' } },
      { k: 'y3', say: '水力ユニットは<b>数分</b>で起動でき、出力も素早く変えられるので、ピーク時や系統の需給調整に重宝されます。',
        on: 'res tur low head calc', w: 'wpen wout', flash: 'tur',
        set: { calc: hd('系統が水力を好む理由') + li('燃料費ゼロ、運転中の CO₂ ゼロ') + li('<b>数分</b>で起動、素早く出力変更') + li('水と立地に制約される') } },
      { k: ['h3', 'q1'], say: '<b>揚水</b>発電所は、電気が安い・余るとき(夜間や晴れた昼)に逆向きに動き、水を<b>上へ</b>汲み上げます。使う電力は ' + fmt(PS_IN) + ' MWh です。',
        on: 'res tur low head ps', w: 'wup', tone: { ps: 'blue' }, send: [['low', 'res', '揚水']],
        set: { ps: '揚水: 安い電力 ' + fmt(PS_IN) + ' MWh を使用' } },
      { k: ['q2', 'q3', 'h4', 't1'], say: 'ピーク時には水を再び落とし、約 <b>' + fmt(PS_OUT) + ' MWh</b>(' + PS_RT + '%)を取り戻します。エネルギーは失いますが、最も価値の高い時間に移せます: 巨大な電池です。',
        on: 'res tur low head ps moral', w: 'wpen wout', tone: { ps: 'green' }, send: [['res', 'tur', 'ピーク']],
        set: { ps: '発電: ピーク時に ' + fmt(PS_OUT) + ' MWh(' + PS_RT + '%)を回収' }, wait: 4600 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pp-value-chain': {
      facts: [['kW / MW', '電力: 今この瞬間にエネルギーが流れる速さ'], ['kWh / MWh', '電力量: 電力 × 時間。請求や販売の多くが数えるもの'],
        ['メリットオーダー', '運転(限界)コストの低い順にユニットを使う'],
        ['限界ユニット', '需要を満たすのに最後に必要なユニット。多くの市場で価格を決める'],
        ['容量支払い', 'ピーク時に使えることへの対価。kW あたりで支払われる'],
        ['アンシラリー / 調整力サービス', '系統運用者が調達する予備力と周波数制御']],
      pitfalls: ['MW と MWh の混同: 500 MW の発電所は「一日に 500 MW つくる」わけではない。',
        '運転コストに建設費を含めてしまう: メリットオーダーは、もう一 kWh つくるコストだけを使う。',
        '年に数百時間しか動かないピーカーでも、容量収入とピーク価格で採算が合うことを忘れる。'],
      uses: ['新しい IT・データチームに発電所の事業モデルを説明する。', '卸電力価格のチャートを読む: 価格の急騰は高いユニットが必要になった時間を示す。'],
      interview: [{ q: '運転コストの安い発電所が、需要が高いときにより多く稼げるのはなぜですか?', a: '価格は限界ユニットが決めます。需要が増えると、より高いユニットが価格を決め、動いている安いユニットはすべて、価格と自分の運転コストとの大きな差を稼ぎます。' },
        { q: '容量収入とエネルギー収入の違いは何ですか?', a: 'エネルギー収入は、つくった kWh ごとに支払われます。容量収入は、実際に呼ばれるかどうかに関係なく、ピークに備えて使える状態にしている kW ごとに支払われます。' }]
    },
    'pp-thermal': {
      facts: [['ランキンサイクル', '水と蒸気のループ: ポンプ、沸騰、タービンでの膨張、復水'], ['復水器', '排気蒸気を冷やして水に戻す。最大の熱損失で、物理法則で決まる'],
        ['超臨界 / 超々臨界', '石炭ユニットの効率を上げるための非常に高い蒸気圧力と温度'],
        ['CCGT', 'ガスタービン複合発電: ガスタービンと、その排熱で動く蒸気タービンの組み合わせ'],
        ['HRSG', '排熱回収ボイラー: コンバインドサイクル発電所のボイラー'], ['効率', '3,600 ÷ 熱消費率 (kJ/kWh)']],
      pitfalls: ['復水器の損失を「直せる無駄」と呼ぶ: その大半は熱を仕事に変えるための代償。',
        '違う基準で効率を比べる: 同じ発電所でも LHV と HHV では数ポイント違う。',
        '冷却水を忘れる: 発電所が海や川の近くにあるのは、それも理由の一つ。'],
      uses: ['現場見学や IT プロジェクトのキックオフで発電所の系統図を読む。', '古い蒸気ユニットを CCGT に置き換えると、kWh あたりの燃料と CO₂ が減る理由を説明する。'],
      interview: [{ q: 'コンバインドサイクル発電所が、ガスタービン単体より効率が高いのはなぜですか?', a: 'ガスタービンの排気はまだとても熱いからです。コンバインドサイクル発電所はそれで二台目のタービン用の蒸気をつくるので、同じ燃料からより多くの電気が得られます。' },
        { q: '蒸気発電所では、エネルギーの大部分はどこへ行きますか?', a: '復水器の冷却水です。熱を仕事に変えると、必ず低温側で熱を捨てることになります。' }]
    },
    'pp-nuclear-hydro': {
      facts: [['核分裂', 'ウラン235 などの重い原子が分裂し、熱を出すこと'], ['制御棒', '中性子を吸収して連鎖反応を制御・停止する'],
        ['スクラム', '制御棒を一気に全挿入して原子炉を停止すること'], ['崩壊熱', '停止後も燃料から出続ける熱。冷却が必要'],
        ['BWR / PWR', '沸騰水型原子炉 / 加圧水型原子炉'], ['落差', '水力発電所で水が落ちる高さ'],
        ['揚水発電', '水を上へ汲み上げてエネルギーを蓄え、後で放出できる水力']],
      pitfalls: ['止まった原子炉は冷却不要と考える: 崩壊熱は長く続く。',
        '水の量を考えずに水力の出力を使う: 渇水の年はダムがつくれる電力量が減る。',
        '揚水発電をエネルギー源と呼ぶ: 戻す量より多くを使う。価値はタイミングにある。'],
      uses: ['原子力は一定出力で運転し、水力がピークに追従する理由を発電所の人と話す。', '流量と落差から水力地点の規模を見積もる。'],
      interview: [{ q: 'BWR と PWR の主な違いは何ですか?', a: 'BWR では、原子炉容器の中で水が沸騰し、その蒸気が直接タービンを回します。PWR では、原子炉の水は沸騰しないよう加圧され、それが二つ目のループを温めて蒸気をつくります。' },
        { q: 'エネルギーを失うのに、なぜ揚水発電をつくるのですか?', a: '安い電力や余った電力を買い、価値の高いピーク時に戻せるからです。さらに系統の需給を素早く調整するのにも役立ちます。' }]
    }
  });
})();
