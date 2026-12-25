/* Logistics & Warehousing track: Intermediate lessons (level 'mid'): the WMS as system of record, picking
 * methods and pick rate, and the systems map with the core logistics KPIs.
 * Stage is 800 x 450 px. Notes panel; steps find their note lines by fixed keys (notes().at).
 * Every step paints its full end state (kit().paint shows exactly the listed items).
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: intermediate.css (every class and id starts with lgm-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="lgm-li' + (c ? ' lgm-' + c : '') + '">' + h + '</div>'; };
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
  /* one lesson's stage kit: every id is lgm-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'lgm-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral lgm-moral hidden' }); },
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

  /* ======================= 4. WMS: the warehouse's system of record ======================= */
  var N4 = notes('lg-wms', [
    ['h', '# WMS · 倉庫管理システム'],
    ['what', 'すべてのロケーションと、そこに何がいくつあるかを知っている'],
    ['addr', 'ロケーション番地：通路 - 列 - 段。例：B-02-1'],
    ['b1', ''],
    ['h2', '# 入荷側（インバウンド）'],
    ['asn', 'ASN が届く → WMS が入荷タスクを作る'],
    ['put', '指示格納：WMS がロケーションを選ぶ'],
    ['scan', 'ロケーションと商品の RF スキャンで移動を確定する'],
    ['b2', ''],
    ['h3', '# 出荷側（アウトバウンド）'],
    ['alloc', '引当：どの在庫を使うか。FEFO = 期限の早いものから出す'],
    ['pick', 'ピッキングタスク → スキャン → 在庫記録が減る'],
    ['wrong', '誤スキャンはその場でエラー。翌週のクレームにはならない'],
    ['b3', ''],
    ['rule', 'スキャンしていなければ、起きていないのと同じ']
  ]);
  /* rack map: [location, SKU, qty, expiry] ('' = empty) */
  var M_LOC = [
    ['A-01-1', 'TEA-500', 24, '2027-03'], ['A-02-1', 'COF-250', 36, '2027-06'], ['A-03-1', 'RICE-2K', 10, '2027-12'], ['A-04-1', '', 0, ''],
    ['B-01-1', 'MISO-1K', 18, '2027-02'], ['B-02-1', '', 0, ''], ['B-03-1', 'SOY-1L', 30, '2028-01'], ['B-04-1', 'NORI-10', 50, '2027-08']
  ];
  var M_IN = 40, M_INEXP = '2027-09', M_OUT = 6, M_DEST = 5, M_SRC = 0, M_WRONG = 1;
  var M_T0 = M_LOC[0][2], M_T1 = M_T0 + M_IN, M_T2 = M_T1 - M_OUT, M_A2 = M_T0 - M_OUT;
  if (M_T1 !== 64 || M_T2 !== 58 || M_A2 !== 18 || M_LOC[M_DEST][1] !== '' || M_LOC[M_SRC][3] >= M_INEXP) throw new Error('lg-wms: data drifted');
  var kw = kit('w');
  var wCellX = function (k) { return 24 + (k % 4) * 96; }, wCellY = function (k) { return k < 4 ? 62 : 168; };
  var wCell = function (k, sku, qty) {
    return '<b>' + M_LOC[k][0] + '</b><small>' + (sku ? sku + ' · ' + qty : '空き') + '</small>';
  };
  var W_CELLS = M_LOC.map(function (r, k) { return 'c' + k; }).join(' ');
  /* paint every cell: dest / src quantities for this step */
  var wCells = function (a, dest, src, on) {
    M_LOC.forEach(function (r, k) {
      var sku = r[1], q = r[2];
      if (k === M_DEST && dest) { sku = 'TEA-500'; q = dest; }
      if (k === M_SRC) q = src;
      a.text(kw.id('c' + k), wCell(k, sku, q));
    });
    kw.mark(a, W_CELLS, on, 'lgm-on');
  };
  var wRec = function (rows, total, hot) {
    return hd('WMS · TEA-500 の在庫') + '<table class="lgm-tbl"><tr><th>ロケーション</th><th class="lgm-n">数量</th><th>期限</th></tr>' +
      rows.map(function (r, k) { return '<tr' + (k === hot ? ' class="lgm-ok"' : '') + '><td>' + r[0] + '</td><td class="lgm-n">' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') +
      '<tr><td><b>合計</b></td><td class="lgm-n"><b>' + total + '</b></td><td></td></tr></table>';
  };
  var W_R1 = [[M_LOC[0][0], M_T0, M_LOC[0][3]]];
  var W_R2 = [[M_LOC[0][0], M_T0, M_LOC[0][3]], [M_LOC[M_DEST][0], M_IN, M_INEXP]];
  var W_R3 = [[M_LOC[0][0], M_A2, M_LOC[0][3]], [M_LOC[M_DEST][0], M_IN, M_INEXP]];
  var W_BASE = W_CELLS + ' dock pack rec';
  S.push({
    level: 'mid', id: 'lg-wms', title: 'WMS：倉庫の記録システム', pillar: 'システム', file: 'wms.md',
    tag: 'すべての移動を<b>スキャン</b>するので、<b>WMS</b> はすべてのロケーションとすべての在庫を把握しています。',
    code: N4.code,
    html: svg(kw.wire('pw', 'M 120 300 C 200 280 ' + (wCellX(M_DEST) + 40) + ' 280 ' + (wCellX(M_DEST) + 44) + ' 240', { cls: 'dashed lgm-wb' })) +
      M_LOC.map(function (r, k) { return kw.box('c' + k, wCellX(k), wCellY(k), wCell(k, r[1], r[2]), { w: 90, h: 72, cls: 'lgm-node ' + (k < 4 ? 'blue' : 'purple') }); }).join('') +
      kw.box('dock', 24, 290, '<b>入荷バース</b>', { w: 180, h: 44, cls: 'lgm-node gray' }) +
      kw.box('pack', 220, 290, '<b>梱包エリア</b>', { w: 180, h: 44, cls: 'lgm-node gray' }) +
      kw.box('addr', 24, 350, 'B-02-1 = 通路 <b>B</b> · 列 <b>02</b> · 段 <b>1</b>', { w: 376, cls: 'lgm-tag blue' }) +
      kw.box('rec', 420, 48, '', { w: 360, cls: 'card blue lgm-card' }) +
      kw.box('task', 420, 220, '', { w: 360, cls: 'card amber lgm-card' }) +
      kw.box('tok', 64, 296, '📦 ' + M_IN, { w: 90, h: 32, cls: 'lgm-tok amber' }) +
      kw.box('err', 420, 220, hd('✗ ロケーション違い') + li('スキャンしたのは <b>' + M_LOC[M_WRONG][0] + '</b>、正しくは <b>' + M_LOC[M_SRC][0] + '</b>。ハンディ端末が警告音を出し、ピッキングを止めます。', 'bad'), { w: 360, cls: 'card red lgm-card' }) +
      kw.moral('スキャンしていなければ、起きていないのと同じ'),
    steps: [
      { line: N4.at('h', 'what', 'addr'), say: '<b>WMS</b> はすべてのロケーションの地図を持っています。<b>B-02-1</b> のような番地は、通路 B、列 02、段 1 を意味します。', run: function (a) {
        kw.paint(a, W_CELLS + ' dock pack addr'); wCells(a, 0, M_T0, 'c' + M_DEST); kw.wires(a, '');
      }, wait: 3600 },
      { line: N4.at('what'), say: 'ロケーションごとに<b>SKU、数量、期限</b>を記録します。ここでは ' + M_T0 + ' 個の TEA-500 が A-01-1 にあります。', run: function (a) {
        kw.paint(a, W_BASE); wCells(a, 0, M_T0, 'c0'); kw.wires(a, ''); a.text(kw.id('rec'), wRec(W_R1, M_T0, -1));
      }, wait: 3400 },
      { line: N4.at('h2', 'asn'), say: '<b>ASN</b> によると ' + M_IN + ' 個の TEA-500（期限 ' + M_INEXP + '）が届きます。WMS は<b>入荷タスク</b>を作ります。', run: function (a) {
        kw.paint(a, W_BASE + ' task tok'); wCells(a, 0, M_T0, ''); kw.wires(a, ''); a.move(kw.id('tok'), 64, 296);
        a.text(kw.id('rec'), wRec(W_R1, M_T0, -1));
        a.text(kw.id('task'), hd('タスク · 入荷') + li('ASN-0912：<b>' + M_IN + ' × TEA-500</b>、期限 ' + M_INEXP) + li('入荷バースで数えて照合する'));
      }, wait: 3600 },
      { line: N4.at('put'), say: '<b>指示格納</b>：WMS がロケーションを決めます。条件に合う空きロケーション、ここでは <b>' + M_LOC[M_DEST][0] + '</b>.', run: function (a) {
        kw.paint(a, W_BASE + ' task tok'); wCells(a, 0, M_T0, 'c' + M_DEST); kw.wires(a, 'pw'); a.move(kw.id('tok'), 64, 296);
        a.text(kw.id('rec'), wRec(W_R1, M_T0, -1));
        a.text(kw.id('task'), hd('タスク · 格納') + li('移動 <b>' + M_IN + ' × TEA-500</b> → <b>' + M_LOC[M_DEST][0] + '</b>') + li('ルール：空いている、パレットが入る、ピッキングエリアに近い'));
      }, wait: 3600 },
      { line: N4.at('scan'), say: '作業者はまず<b>ロケーション</b>、次に<b>商品</b>をスキャンします。そこで初めて記録が変わります：TEA-500 の合計 ' + M_T0 + ' → <b>' + M_T1 + '</b>.', run: function (a) {
        kw.paint(a, W_BASE + ' task tok'); wCells(a, M_IN, M_T0, 'c' + M_DEST); kw.wires(a, 'pw');
        a.move(kw.id('tok'), wCellX(M_DEST), wCellY(M_DEST) - 34);
        a.text(kw.id('rec'), wRec(W_R2, M_T1, 1));
        a.text(kw.id('task'), hd('RF スキャナー') + li('ロケーションをスキャン ' + M_LOC[M_DEST][0] + ' ✓', 'ok') + li('商品 TEA-500 をスキャン ✓ · 数量 ' + M_IN, 'ok'));
      }, wait: 3800 },
      { line: N4.at('h3', 'alloc'), say: '注文には ' + M_OUT + ' 個の TEA-500 が必要です。WMS は <b>FEFO</b> で<b>引当</b>します：期限が最も早い、A-01-1 の在庫です。', run: function (a) {
        kw.paint(a, W_BASE + ' task'); wCells(a, M_IN, M_T0, 'c' + M_SRC); kw.wires(a, '');
        a.text(kw.id('rec'), wRec(W_R2, M_T1, 0));
        a.text(kw.id('task'), hd('タスク · ピッキング') + li('ウェーブ 3 で必要 <b>' + M_OUT + ' × TEA-500</b>') + li('FEFO： ' + M_LOC[M_SRC][3] + ' < ' + M_INEXP + ' → <b>' + M_LOC[M_SRC][0] + '</b>'));
      }, wait: 3800 },
      { line: N4.at('pick'), say: 'ピッカーは A-01-1 をスキャンして ' + M_OUT + '個取ります。記録はその場所で <b>' + M_A2 + '</b>、合計で <b>' + M_T2 + '</b> に減ります。', run: function (a) {
        kw.paint(a, W_BASE + ' task'); wCells(a, M_IN, M_A2, 'c' + M_SRC); kw.wires(a, '');
        a.text(kw.id('rec'), wRec(W_R3, M_T2, 0));
        a.text(kw.id('task'), hd('RF スキャナー') + li('ロケーションをスキャン ' + M_LOC[M_SRC][0] + ' ✓', 'ok') + li('ピッキング ' + M_OUT + ' ✓ · 残り ' + M_A2, 'ok'));
        a.send(kw.id('c' + M_SRC), kw.id('pack'), '6 × TEA');
      }, wait: 3600 },
      { line: N4.at('wrong'), say: 'ピッカーが<b>違うロケーション</b>をスキャンすると、ハンディ端末がその場で止めます。誤った商品がお客さまに届く前に。', run: function (a) {
        kw.paint(a, W_BASE + ' err'); wCells(a, M_IN, M_A2, 'c' + M_WRONG); kw.wires(a, '');
        a.text(kw.id('rec'), wRec(W_R3, M_T2, -1));
      }, wait: 3600 },
      { line: N4.at('rule'), say: '記録の質はスキャンの質で決まります。<b>スキャンしていなければ、起きていないのと同じです。</b>', run: function (a) {
        kw.paint(a, W_BASE + ' moral'); wCells(a, M_IN, M_A2, 'c' + M_SRC + ' c' + M_DEST); kw.wires(a, '');
        a.text(kw.id('rec'), wRec(W_R3, M_T2, -1));
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Picking methods and pick rate ======================= */
  var N5 = notes('lg-picking', [
    ['h', '# ピッキング：多くの DC で最大の人件費'],
    ['disc', 'シングル：1 人、1 注文、1 回の歩行'],
    ['split', '1 行あたりの時間 = 歩行 + ピッキングとスキャン + その他'],
    ['batch', 'バッチ：1 回の歩行で複数の注文をカートに集める'],
    ['zone', 'ゾーン：各ピッカーは 1 つのエリアにとどまり、トートが次へ流れる'],
    ['wave', 'ウェーブ：運送会社の締め時刻に合わせて注文をまとめてリリース'],
    ['b1', ''],
    ['h2', '# スロッティング'],
    ['abc', 'ABC：少数の SKU がピッキングの大半を占める'],
    ['slot', 'A 品目は梱包の近く、腰の高さに置く'],
    ['b2', ''],
    ['h3', '# ピッキング生産性'],
    ['rate', 'ピッキング生産性 = ピッキング行数 ÷ 作業時間'],
    ['cut', '減らすのは歩行。ピッキングではない']
  ]);
  /* seconds per order line: [travel, pick & scan, other] */
  var P_SEC = { disc: [40, 15, 5], batch: [20, 15, 5], slot: [10, 15, 5] };
  var pRate = function (r) { return 3600 / sum(r); };
  var P_R = [pRate(P_SEC.disc), pRate(P_SEC.batch), pRate(P_SEC.slot)];
  var P_TRAVEL = Math.round(100 * P_SEC.disc[0] / sum(P_SEC.disc));
  /* picks per SKU in one week, sorted */
  var P_FREQ = [450, 350, 60, 40, 30, 25, 20, 12, 8, 5];
  var P_TOT = sum(P_FREQ), P_A = Math.round(100 * (P_FREQ[0] + P_FREQ[1]) / P_TOT), P_ASKU = Math.round(100 * 2 / P_FREQ.length);
  if (P_R[0] !== 60 || P_R[1] !== 90 || P_R[2] !== 120 || P_TRAVEL !== 67 || P_TOT !== 1000 || P_A !== 80 || P_ASKU !== 20) throw new Error('lg-picking: data drifted');
  var kp = kit('p');
  var P_RACK = [80, 170, 260, 350];
  var P_PATH = {
    disc: 'M 90 362 L 140 362 L 140 96 L 140 362 L 320 362 L 320 120 L 320 362 L 150 362',
    batch: 'M 90 362 L 140 362 L 140 66 L 230 66 L 230 340 L 320 340 L 320 66 L 410 66 L 410 362 L 150 362',
    slot: 'M 90 362 L 140 362 L 140 296 L 230 296 L 230 362 L 150 362'
  };
  var P_PX = 5;   /* px per second in the time bars */
  var pBar = function (pre, y, secs) {
    var x = 470, out = '', lab = ['歩行', 'ピッキング', 'その他'], tone = ['red', 'blue', 'gray'];
    secs.forEach(function (s, k) { out += kp.box(pre + k, x, y, s >= 10 ? lab[k] + ' ' + s + ' s' : s + ' s', { w: s * P_PX, h: 40, cls: 'lgm-seg ' + tone[k] }); x += s * P_PX; });
    return out;
  };
  var P_MAP = 'r0 r1 r2 r3 pack';
  S.push({
    level: 'mid', id: 'lg-picking', title: 'ピッキング方式と生産性', pillar: 'オペレーション', file: 'picking.md',
    tag: 'ピッキング時間の大半は<b>歩行</b>です。バッチピッキングと賢い<b>スロッティング</b>で減らせます。',
    code: N5.code,
    html: svg(kp.wire('wd', P_PATH.disc, { cls: 'lgm-wr lgm-thick' }) + kp.wire('wb', P_PATH.batch, { cls: 'lgm-wa lgm-thick' }) + kp.wire('ws', P_PATH.slot, { cls: 'lgm-wg lgm-thick' })) +
      P_RACK.map(function (x, k) { return kp.box('r' + k, x, 60, '<b>' + 'ABCD'.charAt(k) + '</b>', { w: 34, h: 270, cls: 'lgm-node gray' }); }).join('') +
      kp.box('pack', 20, 346, '<b>梱包</b>', { w: 66, h: 34, cls: 'lgm-node green' }) +
      kp.box('hot', 112, 270, '<b>A</b>', { w: 26, h: 50, cls: 'lgm-node amber lgm-on' }) +
      kp.box('hot2', 144, 270, '<b>A</b>', { w: 26, h: 50, cls: 'lgm-node amber lgm-on' }) +
      kp.box('lab', 30, 22, '', { w: 400, cls: 'lgm-tag gray' }) +
      kp.box('bh', 470, 60, '注文 1 行あたりの秒数', { w: 310, cls: 'lgm-cap' }) +
      pBar('d', 90, P_SEC.disc) + pBar('b', 90, P_SEC.batch) + pBar('s', 90, P_SEC.slot) +
      kp.box('rt', 470, 142, '', { w: 310, cls: 'lgm-tag blue' }) +
      kp.box('zw', 470, 200, hd('ゾーンとウェーブ') + li('<b>ゾーン</b>：各ピッカーが 1 つのエリアを担当し、トートはコンベヤでゾーン間を流れる。') + li('<b>ウェーブ</b>：注文をまとめてリリースし、運送会社ごとの締め時刻までにそろうよう時間を合わせる。'), { w: 310, cls: 'card purple lgm-card' }) +
      kp.box('ah', 470, 54, 'SKU ごとのピッキング回数（1 週間）', { w: 310, cls: 'lgm-cap' }) +
      P_FREQ.map(function (f, k) { return kp.box('f' + k, 470 + k * 31, 330 - Math.round(f * 0.5), '', { w: 26, h: Math.round(f * 0.5), cls: 'lgm-bar ' + (k < 2 ? 'amber' : k < 5 ? 'blue' : 'gray') }); }).join('') +
      kp.box('at', 470, 342, '<b>' + P_ASKU + '%</b> の SKU（A）= ピッキングの <b>' + P_A + '%</b>', { w: 310, cls: 'lgm-tag amber' }) +
      ['シングル', 'バッチ', 'バッチ + スロッティング'].map(function (n, k) {
        return kp.box('cn' + k, 450, 112 + k * 64, n, { w: 120, h: 40, cls: 'lgm-blab' }) +
          kp.box('cb' + k, 580, 112 + k * 64, '<span>' + P_R[k] + '</span>', { w: P_R[k] * 1.6, h: 40, cls: 'lgm-bar ' + ['red', 'amber', 'green'][k] });
      }).join('') +
      kp.box('ch', 450, 70, 'ピッキング生産性（行/時）', { w: 330, cls: 'lgm-cap' }) +
      kp.moral('減らすのは歩行。ピッキングではない'),
    steps: [
      { line: N5.at('h', 'disc'), say: '<b>シングルピッキング</b>：1 人が 1 注文のために通路を歩き、梱包場に戻って、また始めます。', run: function (a) {
        kp.paint(a, P_MAP + ' lab'); kp.wires(a, 'wd'); a.text(kp.id('lab'), 'シングル：1 回の歩行で <b>1 注文</b>');
      }, wait: 3400 },
      { line: N5.at('split'), say: '1 行あたりの時間を計ります：<b>' + P_SEC.disc[0] + ' 秒の歩行</b>、 ' + P_SEC.disc[1] + ' 秒のピッキングとスキャン、 ' + P_SEC.disc[2] + ' 秒のその他。歩行が <b>' + P_TRAVEL + '%</b>.', run: function (a) {
        kp.paint(a, P_MAP + ' lab bh d0 d1 d2 rt'); kp.wires(a, 'wd'); a.text(kp.id('lab'), 'シングル：1 回の歩行で <b>1 注文</b>');
        a.text(kp.id('rt'), sum(P_SEC.disc) + ' 秒/行 → <b>' + P_R[0] + ' 行/時</b>');
      }, wait: 3800 },
      { line: N5.at('batch'), say: '<b>バッチピッキング</b>：1 回の歩行で、4 注文分のトートを載せたカートを満たします。1 行あたりの歩行が半分になり、生産性は <b>' + P_R[1] + '</b>.', run: function (a) {
        kp.paint(a, P_MAP + ' lab bh b0 b1 b2 rt'); kp.wires(a, 'wb'); a.text(kp.id('lab'), 'バッチ：1 回の歩行で <b>4 注文</b>');
        a.text(kp.id('rt'), sum(P_SEC.batch) + ' 秒/行 → <b>' + P_R[1] + ' 行/時</b>');
      }, wait: 3800 },
      { line: N5.at('zone', 'wave'), say: '<b>ゾーン</b>ピッキングでは各ピッカーが 1 つのエリアにとどまり、<b>ウェーブ</b>では運送会社ごとの締め時刻に合わせて注文をまとめてリリースします。', run: function (a) {
        kp.paint(a, P_MAP + ' lab zw'); kp.wires(a, 'wb'); a.text(kp.id('lab'), '方式は組み合わせられる');
      }, wait: 3800 },
      { line: N5.at('h2', 'abc'), say: '<b>ABC 分析</b>：SKU をピッキング回数で順位づけします。上位 <b>' + P_ASKU + '%</b> の SKU が、全ピッキングの <b>' + P_A + '%</b> を占めます。', run: function (a) {
        kp.paint(a, P_MAP + ' ah at f0 f1 f2 f3 f4 f5 f6 f7 f8 f9'); kp.wires(a, '');
      }, wait: 3800 },
      { line: N5.at('slot'), say: '<b>スロッティング</b>：A 品目を梱包場の隣、腰の高さに移します。ほとんどの歩行がとても短くなります。', run: function (a) {
        kp.paint(a, P_MAP + ' lab hot hot2 ah at f0 f1 f2 f3 f4 f5 f6 f7 f8 f9'); kp.wires(a, 'ws'); a.text(kp.id('lab'), 'A 品目は梱包場に近い最初の通路へ');
        a.flash([kp.id('hot'), kp.id('hot2')]);
      }, wait: 3800 },
      { line: N5.at('slot', 'rate'), say: 'バッチピッキングとスロッティングで、歩行は 1 行あたり <b>' + P_SEC.slot[0] + ' 秒</b>に減ります：<b>' + P_R[2] + ' 行/時</b>です。', run: function (a) {
        kp.paint(a, P_MAP + ' lab hot hot2 bh s0 s1 s2 rt'); kp.wires(a, 'ws'); a.text(kp.id('lab'), 'バッチ + スロッティング');
        a.text(kp.id('rt'), sum(P_SEC.slot) + ' 秒/行 → <b>' + P_R[2] + ' 行/時</b>');
      }, wait: 3800 },
      { line: N5.at('h3', 'rate'), say: '<b>ピッキング生産性</b> = 行数 ÷ 作業時間。同じ人数のまま、生産性は <b>' + P_R[0] + ' → ' + P_R[1] + ' → ' + P_R[2] + '</b> 行/時になりました。', run: function (a) {
        kp.paint(a, P_MAP + ' hot hot2 ch cn0 cn1 cn2 cb0 cb1 cb2'); kp.wires(a, 'ws');
      }, wait: 3800 },
      { line: N5.at('cut'), say: 'ピッキングそのものは速くなっていません。効果は<b>歩行の削減</b>から生まれました。', run: function (a) {
        kp.paint(a, P_MAP + ' hot hot2 ch cn0 cn1 cn2 cb0 cb1 cb2 moral'); kp.wires(a, 'ws');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Systems map and logistics KPIs ======================= */
  var N6 = notes('lg-systems-kpis', [
    ['h', '# システム全体図'],
    ['oms', 'OMS／EC サイト：お客さまの注文を受ける'],
    ['erp', 'ERP：品目マスター、購買、財務、請求'],
    ['wms', 'WMS：建物の中の在庫とタスク'],
    ['tms', 'TMS：積載を計画し、運送会社を手配し、出荷を追跡する'],
    ['car', '運送会社：モノを運び、追跡イベントと配達証明（POD）を返す'],
    ['b1', ''],
    ['h2', '# 1 週間の KPI'],
    ['otd', '定時配送率 = 時間どおりの注文 ÷ 注文'],
    ['acc', '出荷精度 = 誤りのない注文 ÷ 注文'],
    ['rate', 'ピッキング生産性 = 行数 ÷ ピッキング時間'],
    ['cpo', '注文あたりコスト = 総コスト ÷ 注文'],
    ['inv', '在庫精度 = 正しいロケーション ÷ カウントしたロケーション'],
    ['d2s', '入荷〜格納 = 到着から格納までの平均時間'],
    ['b2', ''],
    ['data', 'KPI はすべてシステムのイベントから作られる：悪いスキャンは悪い KPI']
  ]);
  /* [key, name, sub, x, y, tone] */
  var K_SYS = [
    ['cust', 'お客さま', '注文する', 20, 150, 'gray'],
    ['oms', 'OMS', 'EC サイトの注文', 200, 50, 'blue'],
    ['erp', 'ERP', '品目、お金', 200, 260, 'purple'],
    ['wms', 'WMS', '在庫、タスク', 400, 150, 'amber'],
    ['sup', '仕入先', '商品と ASN を送る', 400, 320, 'gray'],
    ['tms', 'TMS', '積載、運送会社', 600, 50, 'green'],
    ['car', '運送会社', 'トラック、追跡', 600, 260, 'red']
  ];
  var K_BW = 160, K_BH = 62;
  var kPos = {}; K_SYS.forEach(function (s) { kPos[s[0]] = s; });
  var kc = function (k, side) {
    var s = kPos[k], x = s[3], y = s[4];
    return side === 'r' ? [x + K_BW, y + K_BH / 2] : side === 'l' ? [x, y + K_BH / 2] : side === 't' ? [x + K_BW / 2, y] : [x + K_BW / 2, y + K_BH];
  };
  var kLine = function (p, q) { return 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]; };
  /* [wire key, from, side, to, side] */
  var K_WIRE = [
    ['e1', 'cust', 'r', 'oms', 'l'], ['e2', 'oms', 'r', 'wms', 'l'], ['e3', 'erp', 'r', 'wms', 'l'], ['e4', 'sup', 't', 'wms', 'b'],
    ['e5', 'wms', 'r', 'tms', 'l'], ['e6', 'tms', 'b', 'car', 't'], ['e7', 'car', 'l', 'wms', 'r']
  ];
  /* one week at Kumo Mart's DC */
  var K_ORD = 5000, K_ONTIME = 4750, K_ERR = 25, K_LINES = 18000, K_HRS = 200, K_COST = 3000000, K_LOCS = 500, K_LOCOK = 485, K_D2S = [3, 5, 4, 6];
  var K_V = {
    otd: (100 * K_ONTIME / K_ORD).toFixed(1), acc: (100 * (K_ORD - K_ERR) / K_ORD).toFixed(1), rate: K_LINES / K_HRS,
    cpo: K_COST / K_ORD, inv: (100 * K_LOCOK / K_LOCS).toFixed(1), d2s: (sum(K_D2S) / K_D2S.length).toFixed(1)
  };
  if (K_V.otd !== '95.0' || K_V.acc !== '99.5' || K_V.rate !== 90 || K_V.cpo !== 600 || K_V.inv !== '97.0' || K_V.d2s !== '4.5') throw new Error('lg-systems-kpis: data drifted');
  /* [key, name, value, formula, source, example target, tone] */
  var K_TILE = [
    ['otd', '定時配送率', K_V.otd + '%', num(K_ONTIME) + ' ÷ ' + num(K_ORD), 'TMS + 運送会社のイベント', '目標 98%', 'red'],
    ['acc', '出荷精度', K_V.acc + '%', num(K_ORD - K_ERR) + ' ÷ ' + num(K_ORD), 'WMS + クレーム', '目標 99.8%', 'amber'],
    ['rate', 'ピッキング生産性', K_V.rate + ' 行/時', num(K_LINES) + ' ÷ ' + K_HRS + ' h', 'WMS のスキャン + 勤怠', '目標 85', 'green'],
    ['cpo', '注文あたりコスト', yen(K_V.cpo), yen(K_COST) + ' ÷ ' + num(K_ORD), 'ERP の財務', '目標 ¥650', 'green'],
    ['inv', '在庫精度', K_V.inv + '%', K_LOCOK + ' ÷ ' + K_LOCS + ' ロケーション', 'WMS の循環棚卸', '目標 99%', 'red'],
    ['d2s', '入荷〜格納時間（Dock-to-stock）', K_V.d2s + ' h', '(' + K_D2S.join(' + ') + ') ÷ ' + K_D2S.length, 'WMS の入荷実績', '目標 8 時間', 'green']
  ];
  var kk = kit('k');
  var K_NODES = K_SYS.map(function (s) { return 'n' + s[0]; }).join(' ');
  var K_TILES = K_TILE.map(function (t) { return 't' + t[0]; });
  S.push({
    level: 'mid', id: 'lg-systems-kpis', title: 'システム全体図と物流 KPI', pillar: 'データと KPI', file: 'systems.md',
    tag: '注文、ASN、追跡イベントは <b>OMS、ERP、WMS、TMS、運送会社</b>の間を流れ、KPI はそのイベントから作られます。',
    code: N6.code,
    html: svg(K_WIRE.map(function (w) {
        var p = kc(w[1], w[2]), q = kc(w[3], w[4]);
        if (w[0] === 'e7') { p = [p[0], p[1] + 8]; q = [q[0], q[1] + 12]; }
        if (w[0] === 'e5') { p = [p[0], p[1] - 8]; }
        return kk.wire(w[0], kLine(p, q), { cls: w[0] === 'e7' ? 'lgm-wr' : '' });
      }).join('')) +
      K_SYS.map(function (s) { return kk.box('n' + s[0], s[3], s[4], '<b>' + s[1] + '</b><small>' + s[2] + '</small>', { w: K_BW, h: K_BH, cls: 'lgm-node ' + s[5] }); }).join('') +
      K_TILE.map(function (t, k) {
        return kk.box('t' + t[0], 16 + (k % 3) * 258, 46 + Math.floor(k / 3) * 166, hd(t[1]) + '<div class="lgm-big">' + t[2] + '</div>' +
          '<div class="lgm-ax">' + t[3] + '</div><div class="row"><span class="chip">' + t[4] + '</span></div><div class="lgm-ax">' + t[5] + '</div>', { w: 250, h: 156, cls: 'card gray lgm-card lgm-kpi' });
      }).join('') +
      kk.moral('KPI はすべてシステムのイベントから作られる', 392),
    steps: [
      { line: N6.at('h', 'oms', 'erp', 'wms', 'tms', 'car'), say: '典型的なシステム全体図：注文の <b>OMS</b>、品目とお金の <b>ERP</b>、建物の中の <b>WMS</b>、輸送の <b>TMS</b>、そして<b>運送会社</b>。', run: function (a) {
        kk.paint(a, K_NODES); kk.wires(a, 'e1 e2 e3 e4 e5 e6 e7'); kk.mark(a, K_NODES, '', 'lgm-on');
      }, wait: 4200 },
      { line: N6.at('oms'), say: 'お客さまがネットで注文します。<b>OMS</b> は支払いを確認し、注文を WMS へ送ります。', run: function (a) {
        kk.paint(a, K_NODES); kk.wires(a, 'e1 e2 e3 e4 e5 e6 e7'); kk.mark(a, K_NODES, 'ncust noms nwms', 'lgm-on');
        a.send(kk.id('ncust'), kk.id('noms'), '注文'); a.later(700, function () { a.send(kk.id('noms'), kk.id('nwms'), '注文'); });
      }, wait: 3600 },
      { line: N6.at('erp', 'wms'), say: '<b>ERP</b> は品目マスター（寸法、重量）を持ち、仕入先は <b>ASN</b> を送ります。WMS は<b>ロケーションごと</b>の在庫を持ちます。', run: function (a) {
        kk.paint(a, K_NODES); kk.wires(a, 'e1 e2 e3 e4 e5 e6 e7'); kk.mark(a, K_NODES, 'nerp nsup nwms', 'lgm-on');
        a.send(kk.id('nerp'), kk.id('nwms'), '品目'); a.send(kk.id('nsup'), kk.id('nwms'), 'ASN');
      }, wait: 3800 },
      { line: N6.at('tms'), say: '注文が梱包されると、WMS は<b>出荷情報</b>（重量、サイズ、住所）を送ります。<b>TMS</b> は運送会社を選んで手配します。', run: function (a) {
        kk.paint(a, K_NODES); kk.wires(a, 'e1 e2 e3 e4 e5 e6 e7'); kk.mark(a, K_NODES, 'nwms ntms ncar', 'lgm-on');
        a.send(kk.id('nwms'), kk.id('ntms'), '出荷情報'); a.later(700, function () { a.send(kk.id('ntms'), kk.id('ncar'), '手配'); });
      }, wait: 3800 },
      { line: N6.at('car'), say: '運送会社は<b>追跡イベント</b>と<b>配達証明</b>（POD）を返します。これらのイベントが定時率の KPI と請求に使われます。', run: function (a) {
        kk.paint(a, K_NODES); kk.wires(a, 'e1 e2 e3 e4 e5 e6 e7'); kk.mark(a, K_NODES, 'ncar nwms', 'lgm-on');
        a.send(kk.id('ncar'), kk.id('nwms'), 'POD', 'ok');
      }, wait: 3800 },
      { line: N6.at('h2', 'otd'), say: 'DC の 1 週間： ' + num(K_ONTIME) + ' / ' + num(K_ORD) + ' 件が時間どおりに届いたので、<b>定時配送率は ' + K_V.otd + '%</b>。目標の 98% を下回っています。', run: function (a) {
        kk.paint(a, K_TILES[0]); kk.wires(a, ''); kk.tone(a, K_TILES[0], 'red');
      }, wait: 3800 },
      { line: N6.at('acc', 'rate'), say: '<b>出荷精度</b> ' + K_V.acc + '% (' + K_ERR + ' 件に誤り)、<b>ピッキング生産性</b>は 1 時間あたり ' + K_V.rate + ' 行です。', run: function (a) {
        kk.paint(a, K_TILES.slice(0, 3).join(' ')); kk.wires(a, ''); kk.tone(a, K_TILES[0], 'red'); kk.tone(a, K_TILES[1], 'amber'); kk.tone(a, K_TILES[2], 'green');
      }, wait: 3800 },
      { line: N6.at('cpo', 'inv', 'd2s'), say: '<b>注文あたりコスト</b> ' + yen(K_V.cpo) + '、<b>在庫精度</b> ' + K_V.inv + '%、<b>入荷〜格納</b> ' + K_V.d2s + ' 時間。2 つの KPI が赤です。', run: function (a) {
        kk.paint(a, K_TILES.join(' ')); kk.wires(a, '');
        K_TILE.forEach(function (t, k) { kk.tone(a, K_TILES[k], t[6]); });
      }, wait: 4200 },
      { line: N6.at('data'), say: 'どのタイルも<b>システムのイベント</b>から作られます。スキャン漏れや運送会社のイベント遅れは、作業だけでなく KPI も狂わせます。', run: function (a) {
        kk.paint(a, K_TILES.join(' ') + ' moral'); kk.wires(a, '');
        K_TILE.forEach(function (t, k) { kk.tone(a, K_TILES[k], t[6]); });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lg-wms': {
      facts: [
        ['WMS（倉庫管理システム）', '在庫をロケーション単位で管理し、倉庫の作業を指示するソフトウェア。'],
        ['RF／ハンディ端末', '画面つきのバーコードスキャナー。タスクを表示し、移動を一つずつ確定する。'],
        ['指示格納', 'WMS がルール（空き、サイズ、近さ）で保管ロケーションを選ぶ。'],
        ['FIFO / FEFO', '先入れ先出し／期限の早いものから出す：どの在庫から出すかのルール。'],
        ['ロットと期限', 'ロケーションごとに管理するロット番号と賞味期限。食品や医薬品では必須。']
      ],
      pitfalls: [
        'カウントせずにシステムの在庫を「直す」ことを許す：記録が現実から離れていく。',
        'マスターデータの誤り（ケース入数や重量の誤り）：格納ルールが入らないロケーションを選ぶ。',
        '「今回だけ」のスキャン省略を許す：例外が当たり前になる。'
      ],
      uses: [
        'リコール対象ロットの在庫を数分で見つける。',
        '繁忙期に新しい臨時スタッフを作業へ案内する。',
        '3PL の顧客に在庫をリアルタイムで見せる。'
      ],
      interview: [
        { q: 'ERP の在庫と WMS の在庫は何が違いますか？', a: 'ERP は通常、財務と計画のために拠点単位の在庫を持ちます。WMS は建物の中でロケーション・ロット・状態ごとの在庫を持ち、作業を動かします。両者は定期的に突き合わせます。' },
        { q: '食品ではなぜ FIFO ではなく FEFO を使うのですか？', a: '商品はいつも期限順に届くとは限りません。FEFO なら期限の早いものから出すので、棚で期限切れになる在庫が減り、お客さまにも十分な賞味期限で届きます。' }
      ]
    },
    'lg-picking': {
      facts: [
        ['注文行', '1 注文の中の 1 SKU（数量は問わない）。ピッキング生産性の一般的な単位。'],
        ['バッチピッキング', '1 回の歩行で複数の注文を、別々のトートに同時にピッキングする。'],
        ['ゾーンピッキング', 'ピッカーは 1 つのエリアにとどまり、注文がゾーン間を移動する。'],
        ['ウェーブピッキング', '注文を時間を区切ったまとまりでリリースする。運送会社やルートごとが多い。'],
        ['ABC／スロッティング', 'SKU をピッキング回数で順位づけし、よく動く品目を最良のロケーションに置く。']
      ],
      pitfalls: [
        '注文特性（1 注文あたりの行数、商品サイズ）が違う拠点どうしで生産性を比べる。',
        '一度スロッティングしたきりにする：需要は季節や販促で変わる。',
        '注文をまとめすぎて、梱包での仕分けが節約した歩行より長くかかる。'
      ],
      uses: [
        '新しい EC 顧客のピッキング方式を選ぶ。',
        '年末のピーク前にスロッティングし直す。',
        'ゾーンごとに公平な生産性目標を決める。'
      ],
      interview: [
        { q: 'ロボットを買わずにピッキング生産性をどう上げますか？', a: '時間がどこに使われているかを測ります。たいてい歩行が大半なので、バッチやゾーンでピッキングし、よく動く品目を梱包場の近くへ移し、ウェーブ間の待ち時間をなくします。' },
        { q: 'なぜ生産性を個数ではなく行数で測るのですか？', a: '1 行ごとに歩行、探索、スキャンが必要です。同じ SKU を 10 個取るのは 1 個とほとんど変わりません。行数のほうが作業量をよく表します。' }
      ]
    },
    'lg-systems-kpis': {
      facts: [
        ['OMS', '受注管理システム：お客さまの注文を受け付け、振り分ける。'],
        ['TMS（輸配送管理システム）', '輸配送管理システム：積載計画、運送会社の手配、追跡、運賃請求。'],
        ['POD', '配達証明：配達を確認するサイン、写真、スキャン。'],
        ['EDI / API', 'システムが注文、ASN、イベントをやり取りする方法。古い EDI と新しい API のどちらもよく使われる。'],
        ['SLA', 'サービスレベル合意：3PL が顧客に約束する KPI 目標。']
      ],
      pitfalls: [
        '約束した出荷日に対して定時率を測り、お客さまが実際に受け取った配達は測らない。',
        '拠点ごとに KPI の定義が違い、比較できない。',
        '平均だけを報告する：ひどい 1 日が良い週次の数字に隠れる。'
      ],
      uses: [
        '新しい顧客の立ち上げでシステム連携を設計する。',
        '3PL との週次 KPI レビューを作る。',
        'KPI の悪化を、その原因となったシステムのイベントまでたどる。'
      ],
      interview: [
        { q: 'ロケーション別在庫の「正」となるシステムはどれですか？', a: 'WMS です。ERP は拠点ごとの財務上の在庫を持ち、両者は突き合わせますが、タスクとロケーションは WMS にあります。' },
        { q: '倉庫のダッシュボードにどの KPI を載せますか？', a: '定時出荷率または定時配送率、出荷精度、ピッキング生産性（行/時）、注文あたりコスト、在庫精度、入荷〜格納時間です。それぞれに明確な計算式と目標をつけます。' }
      ]
    }
  });
})();
