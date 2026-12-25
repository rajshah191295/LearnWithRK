/* Power Generation & Power Plants track: Intermediate lessons (level 'mid'): plant operations and the control
 * room, DCS / SCADA and the data stack (with a sample architecture), and plant KPIs.
 * Same lesson() builder as core.js (kept in each file so the level files stay independent): steps point at note
 * lines by key, and every step paints its full end state. Every number on stage comes from the fixed data below,
 * with checks that throw if they drift. All companies, plants and figures are fictional. Prefix: tpowerplant-. */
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

  /* ======================= 4. The control room: running a unit through the day ======================= */
  var U_MAX = 450, RAMP = 5; /* MW per minute (example unit) */
  /* dispatch targets: [hour the change starts, MW] (fictional Unit 2 of Minato Thermal) */
  var SCH = [[0, 200], [6, 350], [8, 450], [21, 300]];
  var DAY_MWH = SCH.reduce(function (s, p, k) { var end = k + 1 < SCH.length ? SCH[k + 1][0] : 24; return s + p[1] * (end - p[0]); }, 0);
  var rampMin = function (k) { return Math.abs(SCH[k][1] - SCH[k - 1][1]) / RAMP; };
  var R1 = rampMin(1), R2 = rampMin(2);
  /* start-up times of this example unit, hours */
  var STARTS = [['ホットスタート', '停止 8 h 未満のあと', 2, 'green'], ['ウォームスタート', '1–2 日停止のあと', 4, 'amber'], ['コールドスタート', '数日停止後', 8, 'red']];
  /* an alarm flood: [priority, count, tone] */
  var ALM = [['高', 4, 'red'], ['中', 18, 'amber'], ['低', 118, 'gray']];
  var ALM_N = sum(ALM.map(function (x) { return x[1]; }));
  if (DAY_MWH !== 8650 || R1 !== 30 || R2 !== 20 || ALM_N !== 140) throw new Error('pp-control-room: data drifted');
  var CX = 70, CY = 400, SXH = 28, SYM = 0.5;
  var cx = function (h) { return CX + h * SXH; }, cy = function (mw) { return CY - mw * SYM; };
  /* target path with ramps at RAMP MW/min */
  var PATH = (function () {
    var d = 'M ' + cx(0) + ' ' + cy(SCH[0][1]);
    for (var k = 1; k < SCH.length; k++) {
      var h = SCH[k][0], dur = rampMin(k) / 60;
      d += ' L ' + cx(h) + ' ' + cy(SCH[k - 1][1]) + ' L ' + (cx(h + dur)).toFixed(1) + ' ' + cy(SCH[k][1]);
    }
    return d + ' L ' + cx(24) + ' ' + cy(SCH[SCH.length - 1][1]);
  })();
  var dotAt = function (h, mw) { return { left: (cx(h) - 7).toFixed(1) + 'px', top: (cy(mw) - 7) + 'px' }; };
  var CHART = 'cax cyl c0 c6 c12 c18 c24 cmax cmin';
  var STA = ['sb0', 'sb1', 'sb2'].join(' ');
  S.push(lesson({
    level: 'mid', id: 'pp-control-room', pre: 'm1', title: '中央制御室：ユニットの一日の運転', pillar: '運転', file: 'operations.md',
    tag: 'シフト班がユニットを<b>安全に、目標どおり</b>に保ちます。給電計画に従い、起動・停止を行い、<b>重要な警報</b>に対応します。',
    notes: [
      ['h1', '# 発電所を動かす人たち'],
      ['o1', 'シフト班が24/7でユニットを監視・操作'],
      ['o2', '当直長が判断し、制御室運転員が操作し、現場運転員が現場を確認'],
      ['o3', 'シフト交代ごとに引き継ぎ：状態、警報、作業中の案件'],
      ['b1', ''],
      ['h2', '# 給電計画に従う'],
      ['d1', '系統運用者または自社の給電指令所がMW目標を送る'],
      ['d2', 'ユニットは出力変化速度（MW/分）で上げ下げする'],
      ['d3', '目標未達はお金と系統の安定を損なう'],
      ['b2', ''],
      ['h3', '# 起動'],
      ['s1', 'ホットスタート（短い停止のあと）：最も速い'],
      ['s2', 'コールドスタート（数日停止のあと）：最も遅く、熱応力も最大'],
      ['s3', '起動のたびに部品が傷む：回数を数える'],
      ['b3', ''],
      ['h4', '# 警報'],
      ['a1', '警報が多すぎると重要な一件が埋もれる'],
      ['a2', '優先度付け、警報レビュー、迷惑警報の解消で警報を役立つものに保つ'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '運転 = 安全で目標どおりの出力を、シフトごとに']
    ],
    items: [
      ['sup', 40, 60, 230, 0, 'card purple tpowerplant-box', hd('当直長') + li('判断し、給電と連絡') + li('シフト中の安全に責任')],
      ['ops', 285, 60, 230, 0, 'card blue tpowerplant-box', hd('制御室運転員') + li('画面を監視し、設定値を変更') + li('ユニットの起動・停止・負荷調整')],
      ['fld', 530, 60, 230, 0, 'card green tpowerplant-box', hd('現場運転員') + li('現場を巡回し、目と耳で確認') + li('修理のために機器を隔離')],
      ['hand', 140, 230, 520, 0, 'card amber tpowerplant-box', hd('シフト引き継ぎ · 07:00') +
        li('<b>状態：</b>2号機 200 MW、全系統正常') + li('<b>警報：</b>給水ポンプBの軸受温度高、監視中') + li('<b>作業中：</b>冷却水スクリーンの作業許可 2-118、隔離継続中')],
      ['ctitle', 70, 40, 520, 0, 'tpowerplant-cap', 'Minato Thermal 2号機（架空）· 本日の給電目標'],
      ['cax', CX, CY, 24 * SXH, 2, 'tpowerplant-axis', ''],
      ['cyl', CX - 2, cy(U_MAX), 2, U_MAX * SYM, 'tpowerplant-axis', ''],
      ['c0', cx(0) - 20, CY + 6, 40, 0, 'tpowerplant-axl', '0 h'],
      ['c6', cx(6) - 20, CY + 6, 40, 0, 'tpowerplant-axl', '6 h'],
      ['c12', cx(12) - 20, CY + 6, 40, 0, 'tpowerplant-axl', '12 h'],
      ['c18', cx(18) - 20, CY + 6, 40, 0, 'tpowerplant-axl', '18 h'],
      ['c24', cx(24) - 20, CY + 6, 40, 0, 'tpowerplant-axl', '24 h'],
      ['cmax', 4, cy(U_MAX) - 8, 60, 0, 'tpowerplant-axl', U_MAX + ' MW'],
      ['cmin', 4, cy(200) - 8, 60, 0, 'tpowerplant-axl', '200 MW'],
      ['dot', 0, 0, 14, 14, 'tpowerplant-dot amber', ''],
      ['rcard', 330, 282, 300, 0, 'card amber tpowerplant-box', ''],
      ['sb0', 240, 140, STARTS[0][2] * 60, 34, 'tpowerplant-bar green', STARTS[0][2] + ' h'],
      ['sb1', 240, 200, STARTS[1][2] * 60, 34, 'tpowerplant-bar amber', STARTS[1][2] + ' h'],
      ['sb2', 240, 260, STARTS[2][2] * 60, 34, 'tpowerplant-bar red', STARTS[2][2] + ' h'],
      ['sl0', 24, 136, 206, 0, 'tpowerplant-cap', '<b>' + STARTS[0][0] + '</b><br>' + STARTS[0][1]],
      ['sl1', 24, 196, 206, 0, 'tpowerplant-cap', '<b>' + STARTS[1][0] + '</b><br>' + STARTS[1][1]],
      ['sl2', 24, 256, 206, 0, 'tpowerplant-cap', '<b>' + STARTS[2][0] + '</b><br>' + STARTS[2][1]],
      ['snote', 30, 330, 740, 0, 'card gray tpowerplant-box', li('起動指令から全負荷までの時間（例のユニット）。コールドスタートでは厚い金属をゆっくり温めます。起動のたびに部品寿命を少しずつ消費するため、発電所は<b>起動回数を数えます</b>。')],
      ['flood', 40, 60, 330, 0, 'card red tpowerplant-box', hd('警報の洪水 · 14:00–14:10') + '<div class="tpowerplant-big">' + ALM_N + ' 件の警報</div>' + li('冷却水ポンプのトリップひとつで、警報が連鎖します。重要なのはどれでしょう？')],
      ['ab0', 420, 120, ALM[0][1] * 2.6, 30, 'tpowerplant-bar red', ''],
      ['ab1', 420, 170, ALM[1][1] * 2.6, 30, 'tpowerplant-bar amber', ''],
      ['ab2', 420, 220, ALM[2][1] * 2.6, 30, 'tpowerplant-bar gray', ''],
      ['al0', 420, 96, 340, 0, 'tpowerplant-axl', ALM[0][0] + ' 優先度: ' + ALM[0][1]],
      ['al1', 420, 146, 340, 0, 'tpowerplant-axl', ALM[1][0] + ' 優先度: ' + ALM[1][1]],
      ['al2', 420, 196, 340, 0, 'tpowerplant-axl', ALM[2][0] + ' 優先度: ' + ALM[2][1]],
      ['afix', 40, 290, 720, 0, 'card green tpowerplant-box', hd('警報を役立てる') + li('まず<b>' + ALM[0][1] + ' 件の高優先度</b>警報を表示し、それぞれに明確な対応を付ける。') + li('警報件数を毎週レビューし、迷惑警報を直すか削除する。')],
      ['moral', 0, 400, 800, 0, 'moral tpowerplant-moral', '<span>安全に、目標どおり、シフトごとに</span>']
    ],
    wires: [['tgt', PATH, 'tpowerplant-pow']],
    css0: { dot: dotAt(0, SCH[0][1]) },
    steps: [
      { k: ['h1', 'o1', 'o2'], say: '発電所は眠りません。<b>シフト班</b>が24/7で運転します。判断する当直長、操作する制御室運転員、そして歩いて現場を確認する現場運転員です。',
        on: 'sup ops fld' },
      { k: 'o3', say: 'シフト交代のたびに<b>引き継ぎ</b>があります。ユニットの状態、監視中の警報、残っている作業です。不十分な引き継ぎは、事故の典型的な原因です。',
        on: 'sup ops fld hand', flash: 'hand' },
      { k: ['h2', 'd1'], say: '毎日、<b>給電指令所</b>が毎時のMW目標を送ってきます。2号機はこの計画に従います： ' + SCH[0][1] + ' MW（夜間）、 ' + U_MAX + ' MW（日中）。',
        on: 'ctitle ' + CHART + ' dot', w: 'tgt', css: { dot: dotAt(0, SCH[0][1]) } },
      { k: 'd2', say: '06:00、目標は ' + SCH[1][1] + ' MW に上がります。このユニットは毎分<b>' + RAMP + ' MW</b>で出力を変えられるので、上昇には<b>' + R1 + ' 分</b>かかります。',
        on: 'ctitle ' + CHART + ' dot rcard', w: 'tgt', css: { dot: dotAt(6 + R1 / 60, SCH[1][1]) },
        set: { rcard: hd('06:00 の上昇') + li('(' + SCH[1][1] + ' − ' + SCH[0][1] + ') MW ÷ ' + RAMP + ' MW/min = <b>' + R1 + ' 分</b>') } },
      { k: 'd2', say: '08:00 には全負荷の ' + U_MAX + ' MW まで<b>' + R2 + ' 分</b>で上げます。上昇中、運転員は蒸気温度を注意深く監視します。金属を均一に温める必要があるからです。',
        on: 'ctitle ' + CHART + ' dot rcard', w: 'tgt', css: { dot: dotAt(8 + R2 / 60, SCH[2][1]) },
        set: { rcard: hd('08:00 の上昇') + li('(' + SCH[2][1] + ' − ' + SCH[1][1] + ') MW ÷ ' + RAMP + ' MW/min = <b>' + R2 + ' 分</b>') + li('監視：蒸気温度、振動') } },
      { k: 'd3', say: '計画どおりに運転すると、今日は<b>' + fmt(DAY_MWH) + ' MWh</b>を発電します。不足すると、その分を他から（しばしば高値で）買うことになり、系統も弱くなります。',
        on: 'ctitle ' + CHART + ' dot rcard', w: 'tgt', css: { dot: dotAt(22, SCH[3][1]) },
        set: { rcard: hd('今日の数字') + '<div class="tpowerplant-big">' + fmt(DAY_MWH) + ' MWh</div>' + li('目標未達 → 不足分を購入（しばしば高値）') } },
      { k: ['h3', 's1', 's2', 's3'], say: '冷えたユニットの起動は時間がかかります。このユニットはホットスタートで<b>' + STARTS[0][2] + ' 時間</b>、コールドスタートでは<b>' + STARTS[2][2] + ' 時間</b>かかります。起動のたびに部品寿命を消費するため、起動回数を数えます。',
        on: STA + ' sl0 sl1 sl2 snote' },
      { k: ['h4', 'a1'], say: 'ポンプがトリップしただけで、十分間に<b>' + ALM_N + ' 件の警報</b>が出ることがあります。このような洪水の中では、本当に重要なひとつを見落としがちです。',
        on: 'flood ab0 ab1 ab2 al0 al1 al2', tone: { ab0: 'gray', ab1: 'gray' } },
      { k: ['a2', 'h5', 't1'], say: 'よい警報管理では、<b>' + ALM[0][1] + ' 件の高優先度</b>警報を先頭に出し、それぞれに対応を示し、迷惑警報を減らし続けます。安全で目標どおりの出力を、シフトごとに。',
        on: 'flood ab0 ab1 ab2 al0 al1 al2 afix moral', tone: { ab0: 'red', ab1: 'amber' }, flash: 'ab0', wait: 4600 }
    ]
  }));

  /* ======================= 5. DCS, SCADA and the plant data stack ======================= */
  var TAGS = 25000, PER_DAY = TAGS * 86400;
  /* steam temperature loop: [measured °C, spray valve %] before and after correction */
  var SP = 540, LOOP = [[548, 30], [540, 42]];
  if (PER_DAY !== 2160000000 || LOOP[0][0] - SP !== 8) throw new Error('pp-scada-dcs: data drifted');
  /* layer bands: [id, y, h, label] */
  var BANDS = [['lv4', 40, 58, 'レベル4 · オフィスIT'], ['dmz', 108, 36, 'DMZ'], ['lv3', 154, 58, 'レベル3 · プラント系'],
    ['lv2', 222, 58, 'レベル2 · 運転'], ['lv1', 290, 58, 'レベル1 · 制御'], ['lv0', 358, 70, 'レベル0 · 現場']];
  var band = function (b) { return [b[0], 10, b[1], 540, b[2], 'tpowerplant-region tpowerplant-band' + (b[0] === 'dmz' ? ' tpowerplant-dmz' : ''), '<span>' + b[3] + '</span>']; };
  var SENS = [['TT', '温度'], ['PT', '圧力'], ['FT', 'flow'], ['VT', '振動'], ['CV', 'valve']];
  S.push(lesson({
    level: 'mid', id: 'pp-scada-dcs', pre: 'm2', title: 'DCS・SCADAと発電所のデータ基盤', pillar: 'システム', file: 'systems.md',
    tag: 'センサーはユニットを動かす<b>DCS</b>に信号を送り、独立した<b>安全システム</b>はユニットをトリップできます。データは<b>ヒストリアン</b>に上がり、守られた<b>DMZ</b>を通ってITへ出ていきます。',
    notes: [
      ['h1', '# 制御システム'],
      ['c1', 'センサーが計測：温度、圧力、流量、振動'],
      ['c2', 'DCS（分散制御システム）：ユニットを動かす制御ループ'],
      ['c3', '安全システム（SIS / 保護）：制限を超えたらユニットをトリップ'],
      ['c4', 'SCADA：遠隔地（ダム、変電所）を監視・制御'],
      ['b1', ''],
      ['h2', '# 制御ループ'],
      ['k1', '計測 → 設定値と比較 → 弁を動かす → 繰り返し'],
      ['b2', ''],
      ['h3', '# データ基盤'],
      ['x1', 'ヒストリアン：全タグを、例えば毎秒、何年も保存'],
      ['x2', 'CMMS：作業指示、予備品、保全履歴'],
      ['x3', '分析：KPI、性能監視、状態監視'],
      ['b3', ''],
      ['h4', '# ネットワーク階層（パデューモデル風）'],
      ['l1', 'レベル0–1：現場機器とコントローラ'],
      ['l2', 'レベル2：運転員画面（HMI）'],
      ['l3', 'レベル3：ヒストリアンなどのプラント系'],
      ['l4', 'DMZ、その先にレベル4：オフィスITとクラウド'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '制御はプラントの中に。データは守られた出口から出る']
    ],
    items: BANDS.map(band).concat(SENS.map(function (s, k) {
      return ['s' + k, 130 + k * 82, 384, 76, 36, 'tpowerplant-node gray', s[0] + '<small>' + s[1] + '</small>'];
    })).concat([
      ['dcs', 140, 300, 170, 40, 'tpowerplant-node blue', 'DCSコントローラ'],
      ['sis', 340, 300, 170, 40, 'tpowerplant-node red', '安全システム（SIS）'],
      ['hmi', 140, 232, 170, 40, 'tpowerplant-node blue', 'HMI画面'],
      ['eng', 340, 232, 170, 40, 'tpowerplant-node gray', 'エンジニアリング端末'],
      ['his', 140, 164, 170, 40, 'tpowerplant-node purple', 'ヒストリアン'],
      ['perf', 340, 164, 170, 40, 'tpowerplant-node purple', '性能監視'],
      ['fw', 200, 111, 250, 30, 'tpowerplant-node red', 'ファイアウォール · 一方向データ'],
      ['cmms', 140, 50, 110, 40, 'tpowerplant-node green', 'CMMS'],
      ['erp', 270, 50, 110, 40, 'tpowerplant-node green', 'ERP'],
      ['cloud', 400, 50, 130, 40, 'tpowerplant-node green', '分析'],
      ['info', 566, 40, 224, 0, 'card blue tpowerplant-box', ''],
      ['dam', 590, 250, 190, 44, 'tpowerplant-node blue', '遠隔ダム · 40 km<small>RTU + 無線 / 光ファイバー</small>'],
      ['sub', 590, 330, 190, 44, 'tpowerplant-node blue', '変電所<small>RTU</small>'],
      ['moral', 562, 130, 230, 0, 'moral tpowerplant-moral', '<span>制御は中に、データは守られた出口から外へ</span>']
    ]),
    wires: [
      ['wsd', 'M 250 384 L 225 342', 'tpowerplant-thin'], ['wsd2', 'M 414 384 L 245 342', 'tpowerplant-thin'],
      ['wcv', 'M 210 342 L 482 384', 'tpowerplant-pow'],
      ['wsi', 'M 332 384 L 400 342', 'tpowerplant-hot'],
      ['wdh', 'M 225 300 L 225 274', ''], ['whh', 'M 225 232 L 225 206', ''],
      ['whf', 'M 225 164 L 300 143', 'tpowerplant-ok'], ['wfc', 'M 330 111 L 330 92', 'tpowerplant-ok'],
      ['wdam', 'M 588 272 L 312 252', 'tpowerplant-cool'], ['wsub', 'M 588 352 L 312 258', 'tpowerplant-cool']
    ],
    steps: [
      { k: ['h1', 'c1'], say: '何千もの<b>センサー</b>が温度（TT）、圧力（PT）、流量（FT）、振動（VT）を計測し、制御弁（CV）などの<b>操作端</b>がプラントに働きかけます。',
        on: 'lv0 s0 s1 s2 s3 s4 info',
        set: { info: hd('レベル0 · 現場') + li('センサーは<b>4–20 mA</b>またはデジタル信号を送る') + li('各信号が<b>タグ</b>、例：<b>2-TT-104</b>') } },
      { k: 'c2', say: '<b>DCS</b>（分散制御システム）はそれを読み取り、燃料・空気・水・蒸気など数百の制御ループを同時に回します。',
        on: 'lv0 lv1 s0 s1 s2 s3 s4 dcs info', w: 'wsd wsd2 wcv',
        set: { info: hd('DCS') + li('多数のコントローラが、それぞれ一秒未満の周期でループを実行') + li('冗長化：一台が故障しても予備が引き継ぐ') } },
      { k: ['h2', 'k1'], say: 'ループの一例：蒸気温度は<b>' + SP + '°C</b>に保つ必要があります。計測値は<b>' + LOOP[0][0] + '°C</b>, ' + (LOOP[0][0] - SP) + ' °C高すぎるため、コントローラは減温スプレー弁を開きます。',
        on: 'lv0 lv1 s0 s1 s2 s3 s4 dcs info', w: 'wsd wsd2 wcv', tone: { s0: 'red', s4: 'amber' }, send: [['s0', 'dcs', LOOP[0][0] + '°C'], ['dcs', 's4', '開']],
        set: { info: hd('蒸気温度ループ') + li('設定値 <b>' + SP + '°C</b>') + li('計測値 <b>' + LOOP[0][0] + '°C</b> (+' + (LOOP[0][0] - SP) + ')') + li('スプレー弁 ' + LOOP[0][1] + '% → <b>' + LOOP[1][1] + '%</b>') } },
      { k: 'k1', say: '温度は<b>' + LOOP[1][0] + '°C</b>に戻り、弁開度は ' + LOOP[1][1] + '% で安定します。計測し、比較し、調整し、繰り返す。制御ループがしていることはこれだけです。とても速く、一日中。',
        on: 'lv0 lv1 s0 s1 s2 s3 s4 dcs info', w: 'wsd wsd2 wcv', tone: { s0: 'green', s4: 'gray' },
        set: { info: hd('目標に復帰') + li('計測値 <b>' + LOOP[1][0] + '°C</b> = 設定値') + li('弁開度 <b>' + LOOP[1][1] + '%</b>') } },
      { k: 'c3', say: 'DCSの横には独立した<b>安全システム</b>があります。たとえば振動が高すぎるなど制限を超えると、DCSが何をしていても、単独でユニットを<b>トリップ</b>させます。',
        on: 'lv0 lv1 s0 s1 s2 s3 s4 dcs sis info', w: 'wsd wsd2 wcv wsi', tone: { s0: 'gray', s3: 'red' }, send: [['s3', 'sis', '制限超過！']],
        set: { info: hd('安全システム') + li('専用のハードウェアとセンサー') + li('シンプルで試験済みのロジック：制限超過で<b>トリップ</b>') + li('安全システムが守り、DCSが制御する') } },
      { k: ['x1', 'l2', 'l3'], say: '運転員はすべてを<b>HMI</b>画面で見ます。<b>ヒストリアン</b>は全タグを保存します。 ' + fmt(TAGS) + ' タグを毎秒記録すると、1日に<b>' + fmt(PER_DAY) + ' 個の値</b>になります。',
        on: 'lv0 lv1 lv2 lv3 s0 s1 s2 s3 s4 dcs sis hmi eng his perf info', w: 'wsd wsd2 wcv wsi wdh whh', tone: { s3: 'gray' }, send: [['dcs', 'his', 'タグ']],
        set: { info: hd('ヒストリアン') + li(fmt(TAGS) + ' タグ × 86,400 秒') + li('= <b>' + fmt(PER_DAY) + '</b> 個の値／日') + li('何年も保存：KPIやAIの材料') } },
      { k: ['x2', 'x3', 'h4', 'l4'], say: 'オフィス系（<b>CMMS</b>、ERP、分析）はそのデータを必要としますが、制御に届いてはいけません。データはファイアウォールや一方向ゲートウェイを備えた<b>DMZ</b>を通って出ていきます。',
        on: 'lv0 lv1 lv2 lv3 dmz lv4 s0 s1 s2 s3 s4 dcs sis hmi eng his perf fw cmms erp cloud info', w: 'wsd wsd2 wcv wsi wdh whh whf wfc', send: [['his', 'fw', 'コピー'], ['fw', 'cloud', 'データ']],
        set: { info: hd('パデューモデル風の階層') + li('下位レベルは制御、上位レベルは計画') + li('通信は<b>上へ、外へ</b>。下へは流さない') + li('インターネットからコントローラへの直接経路はなし') } },
      { k: 'c4', say: '<b>SCADA</b>は、40 km上流のダムや変電所のような遠くの設備を、無線や光ファイバー経由のRTU（遠隔端末装置）で監視・制御します。',
        on: 'lv0 lv1 lv2 lv3 dmz lv4 s0 s1 s2 s3 s4 dcs sis hmi eng his perf fw cmms erp cloud dam sub', w: 'wsd wsd2 wcv wsi wdh whh whf wfc wdam wsub', send: [['dam', 'hmi', 'ゲート2: 35%']] },
      { k: ['h5', 't1'], say: 'まとめると：センサーが制御に信号を送り、安全は独立し、ヒストリアンがすべてを保存し、データは守られた出口から出ていきます。発電所のITプロジェクトの多くは<b>レベル3か4</b>に接続します。',
        on: 'lv0 lv1 lv2 lv3 dmz lv4 s0 s1 s2 s3 s4 dcs sis hmi eng his perf fw cmms erp cloud dam sub moral', w: 'wsd wsd2 wcv wsi wdh whh whf wfc wdam wsub', flash: 'fw', wait: 4600 }
    ]
  }));

  /* ======================= 6. Plant KPIs ======================= */
  /* Hikari CCGT Unit 1 (fictional), one year */
  var KMW = 400, YH = 8760, PO = 504, FO = 96, RUN = 6600, AVG = 345;
  var AVH = YH - PO - FO, SBY = AVH - RUN;
  var MWH = RUN * AVG, CF = Math.round(1000 * MWH / (KMW * YH)) / 10;
  var AF = Math.round(1000 * AVH / YH) / 10, FOR = Math.round(1000 * FO / (RUN + FO)) / 10;
  var HR = 6000, EFF = Math.round(100 * 3600 / HR), FUEL_GJ = HR * MWH / 1000;
  var HR2 = HR * 1.01, XTRA = Math.round((HR2 - HR) * MWH / 1000), YEN_GJ = 2000, XCOST = XTRA * YEN_GJ;
  if (AVH !== 8160 || SBY !== 1560 || MWH !== 2277000 || CF !== 65 || AF !== 93.2 || FOR !== 1.4 || EFF !== 60 ||
    FUEL_GJ !== 13662000 || XTRA !== 136620 || XCOST !== 273240000) throw new Error('pp-kpis: data drifted');
  var YX = 40, YW = 720, ys = function (h) { return Math.round(h * YW / YH * 10) / 10; };
  /* year segments: [id, hours, tone, label] */
  var SEG = [['y0', RUN, 'green', '運転 ' + fmt(RUN) + ' h'], ['y1', SBY, 'gray', '待機 ' + fmt(SBY) + ' h'],
    ['y2', PO, 'amber', '計画停止 ' + PO + ' h'], ['y3', FO, 'red', '計画外停止 ' + FO + ' h']];
  var segx = [], sx = YX;
  SEG.forEach(function (s) { segx.push(sx); sx += ys(s[1]); });
  var YEAR = 'yb y0 y1 y2 y3 yl0 yl1 yl2 yl3';
  S.push(lesson({
    level: 'mid', id: 'pp-kpis', pre: 'm3', title: '発電所のKPI：設備利用率、稼働率、熱消費率', pillar: 'KPI', file: 'kpis.md',
    tag: '<b>設備利用率</b>はどれだけ使われたか、<b>稼働率</b>はどれだけ信頼できたか、<b>熱消費率</b>は kWh あたりどれだけ燃料を使ったかを示します。',
    notes: [
      ['h1', '# 設備利用率'],
      ['f1', '設備利用率 = 発電量 ÷（定格MW × 期間の時間）'],
      ['f2', '理由を問わず、どれだけ使われたかを示す'],
      ['b1', ''],
      ['h2', '# 稼働率'],
      ['a1', '稼働率 = 運転可能な時間 ÷ 期間の時間'],
      ['a2', '計画停止と計画外停止で下がる'],
      ['a3', '計画外停止率 = 計画外停止時間 ÷（運転時間 + 計画外停止時間）'],
      ['b2', ''],
      ['h3', '# 熱消費率と効率'],
      ['r1', '熱消費率 = 投入燃料エネルギー ÷ 発電量（kJ/kWh）'],
      ['r2', '効率 = 3,600 ÷ 熱消費率（1 kWh = 3,600 kJ）'],
      ['r3', '熱消費率が低い = kWh あたりの燃料が少ない'],
      ['b3', ''],
      ['h4', '# KPIはまとめて読む'],
      ['g1', '低い設備利用率 + 高い稼働率 = 安い競合がいるだけで、壊れた発電所ではない'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '使用、信頼性、効率：三つの別々の問い']
    ],
    items: [
      ['ytitle', YX, 50, YW, 0, 'tpowerplant-cap', 'Hikari CCGT 1号機（架空）· ' + KMW + ' MW · 年間 = ' + fmt(YH) + ' h'],
      ['yb', YX, 80, YW, 44, 'tpowerplant-bar gray', ''],
      ['y0', segx[0], 80, ys(RUN), 44, 'tpowerplant-bar green', ''],
      ['y1', segx[1], 80, ys(SBY), 44, 'tpowerplant-bar gray', ''],
      ['y2', segx[2], 80, ys(PO), 44, 'tpowerplant-bar amber', ''],
      ['y3', segx[3], 80, ys(FO), 44, 'tpowerplant-bar red', ''],
      ['yl0', segx[0], 130, 200, 0, 'tpowerplant-cap', SEG[0][3]],
      ['yl1', 360, 130, 150, 0, 'tpowerplant-cap', SEG[1][3]],
      ['yl2', 520, 130, 150, 0, 'tpowerplant-cap', SEG[2][3]],
      ['yl3', 680, 130, 90, 0, 'tpowerplant-cap', SEG[3][3]],
      ['k0', 30, 196, 236, 0, 'card green tpowerplant-box', hd('設備利用率') + li(fmt(MWH) + ' MWh ÷ (' + KMW + ' MW × ' + fmt(YH) + ' h)') + '<div class="tpowerplant-big">' + CF.toFixed(1) + '%</div>'],
      ['k1', 282, 196, 236, 0, 'card blue tpowerplant-box', hd('稼働率') + li(fmt(AVH) + ' h ÷ ' + fmt(YH) + ' h') + '<div class="tpowerplant-big">' + AF + '%</div>'],
      ['k2', 534, 196, 236, 0, 'card red tpowerplant-box', hd('計画外停止率') + li(FO + ' ÷ (' + fmt(RUN) + ' + ' + FO + ')') + '<div class="tpowerplant-big">' + FOR + '%</div>'],
      ['read', 30, 340, 740, 0, 'card amber tpowerplant-box', li('<b>' + CF.toFixed(1) + '% の利用</b>なのに<b>' + AF + '% 運転可能</b>： ' + fmt(SBY) + ' 時間、ユニットは準備できていましたが、より安い電源（昼の太陽光、原子力、石炭）が先に使われました。信頼性の問題ではありません。')],
      ['hr', 30, 196, 360, 0, 'card purple tpowerplant-box', hd('熱消費率') + li('投入燃料: ' + fmt(FUEL_GJ) + ' GJ') + li('発電量: ' + fmt(MWH) + ' MWh') + '<div class="tpowerplant-big">' + fmt(HR) + ' kJ/kWh</div>'],
      ['eff', 410, 196, 360, 0, 'card green tpowerplant-box', hd('効率') + li('3,600 ÷ ' + fmt(HR)) + '<div class="tpowerplant-big">' + EFF + '%</div>'],
      ['cost', 30, 340, 740, 0, 'card red tpowerplant-box', li('熱消費率がわずか<b>1%</b>悪化するだけで（' + fmt(HR2) + ' kJ/kWh。例：圧縮機の汚れ）、年間<b>' + fmt(XTRA) + ' GJ</b>多く燃料を使います。¥' + fmt(YEN_GJ) + '/GJ なら<b>¥' + Math.round(XCOST / 1e6) + ' 百万</b>です。')],
      ['moral', 0, 404, 800, 0, 'moral tpowerplant-moral', '<span>使用、信頼性、効率：三つの別々の問い</span>']
    ],
    steps: [
      { k: 'h1', say: '<b>Hikari CCGT 1号機</b>： ' + KMW + ' MW です。ある年の運転（ ' + fmt(YH) + ' 時間）を三つのKPIで評価します。',
        on: 'ytitle yb' },
      { k: ['a2'], say: '年間の内訳：運転<b>' + fmt(RUN) + ' 時間</b>、待機 ' + fmt(SBY) + ' 時間（準備済みだが呼ばれず）、計画停止 ' + PO + ' 時間、そして計画外停止<b>' + FO + ' 時間</b>です。',
        on: 'ytitle ' + YEAR },
      { k: ['f1', 'f2'], say: '<b>設備利用率</b> = 発電量 ÷ 最大限発電できた量。 ' + fmt(MWH) + ' MWh ÷ (' + KMW + ' MW × ' + fmt(YH) + ' h) = <b>' + CF.toFixed(1) + '%</b>.',
        on: 'ytitle ' + YEAR + ' k0', flash: 'y0' },
      { k: ['h2', 'a1'], say: '<b>稼働率</b>は、使われたかどうかに関係なく、運転<b>できた</b>時間を数えます： ' + fmt(AVH) + ' ÷ ' + fmt(YH) + ' = <b>' + AF + '%</b>.',
        on: 'ytitle ' + YEAR + ' k0 k1', flash: 'y0 y1' },
      { k: 'a3', say: '<b>計画外停止率</b>は、必要なときにどれだけ故障したかを示します： ' + FO + ' ÷ (' + fmt(RUN) + ' + ' + FO + ') = <b>' + FOR + '%</b>。低いほど良好です。',
        on: 'ytitle ' + YEAR + ' k0 k1 k2', flash: 'y3' },
      { k: ['h4', 'g1'], say: '<b>まとめて</b>読みます：利用はわずか ' + CF.toFixed(1) + '% なのに、稼働は ' + AF + '%。ユニットは信頼できます。安い電源が動いている間、ただ待機していただけです。',
        on: 'ytitle ' + YEAR + ' k0 k1 k2 read', flash: 'y1' },
      { k: ['h3', 'r1'], say: '<b>熱消費率</b>は投入燃料 ÷ 発電量です。今年は： ' + fmt(FUEL_GJ) + ' GJ で ' + fmt(MWH) + ' MWh を発電 = <b>' + fmt(HR) + ' kJ/kWh</b>。',
        on: 'ytitle ' + YEAR + ' hr' },
      { k: ['r2', 'r3'], say: 'kWh ひとつは 3,600 kJ なので、効率 = 3,600 ÷ 熱消費率 = <b>' + EFF + '%</b>。熱消費率が<b>低い</b>ほど、kWh あたりの燃料は少なくなります。',
        on: 'ytitle ' + YEAR + ' hr eff' },
      { k: ['h5', 't1'], say: '小さなずれが高くつきます：熱消費率がわずか 1% 悪化するだけで、年間の燃料費は約<b>¥' + Math.round(XCOST / 1e6) + ' 百万</b>増えます。だから発電所は毎日これを追跡します。',
        on: 'ytitle ' + YEAR + ' hr eff cost moral', flash: 'cost', wait: 4800 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pp-control-room': {
      facts: [['給電指令', '系統運用者または自社の給電指令所からの、どれだけ発電するかの指示'],
        ['出力変化速度', 'ユニットが出力を変えられる速さ（MW/分）'], ['最低安定出力', '停止せずに安全に保てる最低出力'],
        ['ホット / ウォーム / コールドスタート', '停止していた時間、つまり金属の冷え具合で分けた起動の種類'],
        ['シフト引き継ぎ', '班の間で状態・警報・作業中案件を正式に引き渡すこと'], ['警報の洪水', '短時間に運転員が対応できる以上の警報']],
      pitfalls: ['記憶頼みの引き継ぎ：作業中の許可や異常な値が抜け落ちる。', '目標に合わせるため、許容以上の速さで出力を上げる：熱応力で部品寿命が縮む。',
        'すべての警報を同等に扱う：高優先度の警報が洪水に埋もれる。'],
      uses: ['運転日誌や引き継ぎアプリの設計。', '発電所とトレーディング部門の間の給電指令インターフェースの要件定義。', 'DCSチームと進める警報合理化プロジェクト。'],
      interview: [{ q: '出力変化速度が 5 MW/分のユニット。200 から 350 MW まで何分？', a: '150 MW ÷ 毎分 5 MW = 30 分。' },
        { q: '発電所はなぜ起動回数を数えるのですか？', a: '起動のたびに厚い金属部品が加熱・冷却され、疲労寿命の一部を消費するからです。タービンの保守周期は、運転時間だけでなく起動回数でも決まることが多いです。' }]
    },
    'pp-scada-dcs': {
      facts: [['DCS', '分散制御システム：発電所を動かすコントローラと画面'], ['SCADA', '広域に分散した設備のための監視制御・データ収集'],
        ['SIS', '安全計装システム：ユニットをトリップさせる独立した保護'], ['タグ', '計測・制御する一つの点、例：ある温度'],
        ['ヒストリアン', '時系列のタグデータを何年も保存するデータベース'], ['RTU', '遠隔端末装置：遠隔地にあるSCADAの機器'],
        ['パデューモデル', '現場機器から業務ITまで、産業ネットワークの階層を示す参照モデル']],
      pitfalls: ['オフィスITから制御ネットワークに直接アクセスさせる（「ダッシュボードひとつのためだけ」）。', '安全と制御のロジックを一つのシステムに混在させる：安全機能の独立性が失われる。',
        'ヒストリアンではなくコントローラから直接データを取る：コントローラに負荷がかかる。'],
      uses: ['新しい分析基盤の接続先を計画する（通常はレベル3かDMZ）。', 'OTセキュリティレビューのためのデータフローの整理。', 'ソフトウェアチームに「設定値を書くだけ」がなぜ許されないかを説明する。'],
      interview: [{ q: 'DCSとSCADAの違いは何ですか？', a: 'DCSは一つの拠点の発電所を、多数の高速で密に連携した制御ループで動かします。SCADAは、ダムや変電所のように広域に分散した設備を、遠隔装置と通信回線を通じて監視・制御します。' },
        { q: 'なぜ発電所は安全システムをDCSから分けておくのですか？', a: '制御システムの故障や誤った変更があっても、保護が働かなくならないようにするためです。安全システムは専用のセンサー、ロジック、試験を持ちます。' }]
    },
    'pp-kpis': {
      facts: [['設備利用率', '発電量 ÷（定格容量 × 時間）'], ['稼働率', '運転可能な時間 ÷ 期間の時間'],
        ['計画外停止率', '計画外停止時間 ÷（運転時間 + 計画外停止時間）'], ['熱消費率', '投入燃料エネルギー ÷ 発電量（kJ/kWh）'],
        ['効率', '3,600 ÷ 熱消費率（kJ/kWh）'], ['発電端と送電端', '発電端は発電機の出口、送電端は所内消費を差し引いた後']],
      pitfalls: ['低い設備利用率を信頼性の問題と呼ぶ：まず稼働率を確認する。', '発電端の熱消費率と送電端のもの、またはLHVとHHVを比べてしまう。',
        '率を計算するときに暦時間と運転時間を混同する。'],
      uses: ['月次の発電所性能レポート。', '発電所群のユニット間のベンチマーク。', '熱消費率の改善分から、圧縮機洗浄や設備更新の効果を金額で示す。'],
      interview: [{ q: '設備利用率 40%、稼働率 95% のユニット。何がわかりますか？', a: 'ほぼ一年中準備できていましたが、運転は半分未満で、ほとんど呼ばれなかったということです。理由は故障ではなく、経済性か需要です。' },
        { q: '熱消費率を効率に変えるには？', a: '3,600 を kJ/kWh の熱消費率で割ります。熱消費率 6,000 kJ/kWh なら効率 60% です。' }]
    }
  });
})();
