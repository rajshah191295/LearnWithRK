/* Agriculture & AgriTech track: Intermediate lessons (level 'mid'): the season as a process with farm records,
 * a sample farm data architecture (sensors to decisions), and the KPIs used to compare farms.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies, prices and figures are fictional examples. CSS: core.css + intermediate.css (prefix agr-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.round(Math.abs(n)).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="agr-li' + (c ? ' agr-' + c : '') + '">' + h + '</div>'; };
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
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'agr-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral agr-moral hidden' }); },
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
  var tbl = function (head, rows) {
    return '<table class="agr-m-tbl"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  };
  var S = [];

  /* ======================= 1. The season as a process, and its records ======================= */
  var N1 = notes('ag-farm-records', [
    ['h', '# 作期はひとつのプロセス'],
    ['plan', '1. 計画：作物・品種・圃場を決め、資材を注文'],
    ['prep', '2. 準備：土壌分析、耕起、元肥'],
    ['plant', '3. 植付け：播種や田植え。日付と品種を記録'],
    ['man', '4. 管理：水、除草、防除、追肥'],
    ['harv', '5. 収穫：圃場ごとに計量・選別'],
    ['b1', ''],
    ['h2', '# 営農記録（FMIS）'],
    ['row', '作業ごとに1行：圃場 · 日付 · 作業 · 資材 · 量 · 時間'],
    ['cost', '行を積み上げると、圃場別・kg あたりの費用になる'],
    ['spray', '防除の行が、買い手や GAP 監査にラベル遵守を証明する'],
    ['b2', ''],
    ['h3', '# まとめ'],
    ['tk', '記録がなければ、圃場別の費用も買い手への証明もない']
  ]);
  /* Midori Farm (same as Foundations): 3 rice fields in 10a units; variable costs and fixed costs from lesson 1 */
  var R_FLD = [['A', 30, 560, 1080000], ['B', 40, 540, 1520000], ['C', 30, 520, 1100000]];
  var R_FIX = 6800000, R_PRICE = 250, R_AREA = sum(R_FLD.map(function (f) { return f[1]; }));
  var R_KG = R_FLD.map(function (f) { return f[1] * f[2]; });
  var R_SHARE = R_FLD.map(function (f) { return R_FIX * f[1] / R_AREA; });
  var R_CPK = R_FLD.map(function (f, k) { return (f[3] + R_SHARE[k]) / R_KG[k]; });
  var R_ALL = (sum(R_FLD.map(function (f) { return f[3]; })) + R_FIX) / sum(R_KG);
  var R_SPRAY = [2, 2, 3], R_MAX = 2;
  if (R_AREA !== 100 || sum(R_KG) !== 54000 || sum(R_FLD.map(function (f) { return f[3]; })) !== 3700000 || R_SHARE[1] !== 2720000 ||
    Math.round(R_CPK[0]) !== 186 || Math.round(R_CPK[1]) !== 196 || Math.round(R_CPK[2]) !== 201 || Math.round(R_ALL) !== 194 ||
    R_SPRAY.filter(function (n) { return n > R_MAX; }).length !== 1) throw new Error('ag-farm-records: data drifted');
  var kr = kit('rec');
  var R_STEP = [['📋', '計画'], ['🧪', '準備'], ['🌱', '植付け'], ['💧', '管理'], ['🌾', '収穫']];
  var R_SX = [20, 178, 336, 494, 652], R_SW = 128;
  var rChips = R_STEP.map(function (s, k) {
    return kr.box('c' + k, R_SX[k], 22, '<span class="agr-ico">' + s[0] + '</span><b>' + s[1] + '</b>', { w: R_SW, h: 58, cls: 'agr-node green' });
  }).join('');
  var rWires = svg([0, 1, 2, 3].map(function (k) { return kr.wire('w' + k, 'M ' + (R_SX[k] + R_SW) + ' 51 L ' + (R_SX[k + 1] - 4) + ' 51', {}); }).join(''));
  var R_CHIPS = 'c0 c1 c2 c3 c4';
  var rField = function (k, harvest) {
    var f = R_FLD[k];
    return '<b>圃場 ' + f[0] + '</b><small>' + (f[1] / 10).toFixed(1) + ' ha</small>' + (harvest ? '<small>' + num(R_KG[k]) + ' kg</small>' : '');
  };
  var R_LOG = [
    ['A', '4月18日', '元肥', '40 kg / 10a', '6 h'],
    ['B', '5月14日', '田植え', '苗', '30 h'],
    ['C', '6月6日', '除草剤', '1 L / 10a', '5 h'],
    ['A', '7月2日', '防除：製品 K', '100 mL / 10a', '4 h'],
    ['C', '7月30日', '防除：製品 K', '100 mL / 10a', '4 h'],
    ['B', '9月20日', '収穫', num(R_KG[1]) + ' kg', '42 h']
  ];
  var rLog = function (n) {
    return hd('作業記録 · 作業ごとに1行') + tbl(['圃場', '日付', '作業', '資材 / 量', '時間'], R_LOG.slice(0, n));
  };
  var rCost = hd('圃場別の費用（固定費は面積で配分）') +
    tbl(['圃場', '直接費', '固定費の配分', '収穫', '費用 / kg'], R_FLD.map(function (f, k) {
      return ['<b>' + f[0] + '</b>', yen(f[3]), yen(R_SHARE[k]), num(R_KG[k]) + ' kg', '<b>' + yen(R_CPK[k]) + '</b>'];
    })) + li('農場平均 <b>' + yen(R_ALL) + ' / kg</b>（価格 ' + yen(R_PRICE) + ' / kg）。');
  var rSpray = hd('防除チェック · 製品 K（架空）') +
    li('ラベル：1シーズン最大 <b>' + R_MAX + ' 回</b>まで。') +
    tbl(['圃場', '記録された回数', '状態'], R_FLD.map(function (f, k) {
      return ['<b>' + f[0] + '</b>', String(R_SPRAY[k]), R_SPRAY[k] > R_MAX ? '⚠️ <b>ラベル超過</b>' : '✅ OK'];
    })) + li('圃場 C の米は出荷<b>前に</b>止め、農協に確認します。', 'bad');
  var R_FBASE = 'fa fb fc';
  S.push({
    level: 'mid', id: 'ag-farm-records', title: '作期はひとつのプロセス：営農記録', pillar: 'プロセス', file: 'farm-records.md',
    tag: '作期は<b>計画 → 準備 → 植付け → 管理 → 収穫</b>と進みます。全ての作業を記録すれば、<b>圃場別の費用</b>と<b>買い手への証明</b>になります。',
    code: N1.code,
    html: rWires + rChips +
      kr.box('fa', 20, 104, rField(0), { w: 110, h: 104, cls: 'agr-node green' }) +
      kr.box('fb', 136, 104, rField(1), { w: 110, h: 104, cls: 'agr-node green' }) +
      kr.box('fc', 20, 214, rField(2), { w: 226, h: 76, cls: 'agr-node green' }) +
      kr.box('log', 262, 104, rLog(3), { w: 518, cls: 'card blue agr-card' }) +
      kr.box('cost', 262, 104, rCost, { w: 518, cls: 'card green agr-card' }) +
      kr.box('spray', 262, 104, rSpray, { w: 518, cls: 'card amber agr-card' }) +
      kr.box('cheap', 20, 300, 'kg あたり最安：<b>圃場 A</b>', { w: 226, cls: 'agr-tag green' }) +
      kr.moral('全ての作業を記録する。それが圃場別の費用になり、買い手への証明になる'),
    steps: [
      { line: N1.at('h', 'plan'), say: '農業の作期は5段階の<b>プロセス</b>です。植えるずっと前の<b>計画</b>から始まります：作物、品種、圃場、資材。', run: function (a) {
        kr.paint(a, R_CHIPS); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, 'c0', 'agr-on');
      }, wait: 3600 },
      { line: N1.at('prep'), say: 'Midori Farm の 10 ha は、実は<b>3つの圃場</b>です。圃場ごとに違うので、それぞれ土壌分析と元肥を行います。', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, 'c1', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, false)); });
      }, wait: 3800 },
      { line: N1.at('plant', 'man', 'row'), say: '全ての作業は<b>営農管理システム（FMIS）</b>に1行として入ります：圃場、日付、作業、資材、量、時間。', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' log'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, 'c2 c3', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, false)); }); a.text(kr.id('log'), rLog(3));
      }, wait: 4000 },
      { line: N1.at('man', 'row'), say: '夏の間に記録は増えます：除草、防除、水管理。スマホアプリなら1行が<b>現場で数タップ</b>です。', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' log'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, 'c3', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, false)); }); a.text(kr.id('log'), rLog(6));
      }, wait: 3800 },
      { line: N1.at('harv'), say: '収穫では圃場ごとに<b>別々に計量</b>します：A は ' + num(R_KG[0]) + ' kg、B は ' + num(R_KG[1]) + ' kg、C は ' + num(R_KG[2]) + ' kg。', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' log'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, 'c4', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, true)); }); a.text(kr.id('log'), rLog(6));
      }, wait: 3800 },
      { line: N1.at('h2', 'cost'), say: '圃場ごとの直接費に面積で配分した固定費を足し、収穫量で割ります：圃場別の <b>kg あたり費用</b>です。', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' cost'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, '', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, true)); });
      }, wait: 4200 },
      { line: N1.at('cost'), say: '圃場 A は kg あたり <b>' + yen(R_CPK[0]) + '</b>、圃場 C は <b>' + yen(R_CPK[2]) + '</b>。記録がなければ、3つとも農場平均の ' + yen(R_ALL) + '.', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' cost cheap'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, '', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, true)); }); kr.tone(a, 'fa', 'green'); kr.tone(a, 'fc', 'green'); a.flash(kr.id('fa'));
      }, wait: 4200 },
      { line: N1.at('spray'), say: '記録は<b>証明</b>でもあります。製品 K は1シーズン2回までですが、記録では圃場 C で<b>3回</b>。出荷前に止めます。', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' spray'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, 'c3', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, true)); }); kr.tone(a, 'fa', 'green'); kr.tone(a, 'fc', 'red');
      }, wait: 4400 },
      { line: N1.at('h3', 'tk'), say: '記録は、あらゆる農業システムの<b>原材料</b>です：費用、買い手の監査、そして AgriTech ツールの土台となるデータ。', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' spray moral'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, '', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, true)); }); kr.tone(a, 'fa', 'green'); kr.tone(a, 'fc', 'red');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Sample architecture: sensors to decisions ======================= */
  var N2 = notes('ag-data-arch', [
    ['h', '# 構成例：センサーから判断まで'],
    ['src', 'データ源：土壌センサー、気象ステーション、トラクターの GNSS、ドローン画像'],
    ['net', '圃場のネットワーク：LPWA（例：LoRaWAN）やモバイル。電波は途切れがち'],
    ['edge', 'エッジゲートウェイ：回線断の間、データをためておく'],
    ['ing', '取り込み：IoT ハブがデータを並べ、時系列 DB に入れる'],
    ['fmis', 'FMIS：圃場、作物、作業、資材。基幹となる記録システム'],
    ['lake', 'データレイク：分析やモデル用の画像と履歴'],
    ['app', 'アプリ：ダッシュボード、警報、可変施肥マップ'],
    ['back', '圃場へ戻す：ドローンやトラクター用の処方ファイル'],
    ['b1', ''],
    ['h2', '# 設計のルール'],
    ['r1', '- 圃場 ID が全てのデータ源をつなぐ'],
    ['r2', '- 遅れや欠損を前提にする'],
    ['r3', '- 農場のデータの持ち主と共有範囲を決める']
  ]);
  /* 24 soil sensors, one reading every 10 minutes; one sensor reporting every 5 minutes through a 3-hour outage */
  var D_SENS = 24, D_EVERY = 10, D_DAY = D_SENS * (24 * 60 / D_EVERY);
  var D_OUT_H = 3, D_OUT_EVERY = 5, D_BUF = D_OUT_H * 60 / D_OUT_EVERY;
  if (D_DAY !== 3456 || D_BUF !== 36) throw new Error('ag-data-arch: data drifted');
  var kd = kit('arc');
  var D_SRC = [['🌡️', '土壌センサー', D_SENS + ' 本'], ['⛅', '気象ステーション', '雨、風、気温'], ['🚜', 'トラクター', 'GNSS の軌跡、散布量'], ['🛸', 'ドローン', '圃場の画像']];
  var D_SY = [30, 96, 162, 228];
  var dSrc = D_SRC.map(function (s, k) {
    return kd.box('s' + k, 20, D_SY[k], '<span class="agr-ico">' + s[0] + '</span><b>' + s[1] + '</b><small>' + s[2] + '</small>', { w: 150, h: 60, cls: 'agr-node blue' });
  }).join('');
  var D_SRCS = 's0 s1 s2 s3';
  var dNode = function (k, x, y, w, h, ico, t, sub, tone) {
    return kd.box(k, x, y, '<span class="agr-ico">' + ico + '</span><b>' + t + '</b><small>' + sub + '</small>', { w: w, h: h, cls: 'agr-node ' + tone });
  };
  var dWires = svg(
    [0, 1, 2, 3].map(function (k) { return kd.wire('ws' + k, 'M 170 ' + (D_SY[k] + 30) + ' L 196 ' + (D_SY[k] + 30) + ' L 196 152 L 202 152', {}); }).join('') +
    kd.wire('wg', 'M 320 152 L 362 120', {}) +
    kd.wire('wt', 'M 432 132 L 432 166', {}) +
    kd.wire('wf', 'M 502 100 L 532 100', {}) +
    kd.wire('wl', 'M 502 196 L 532 196', {}) +
    kd.wire('wa1', 'M 672 100 L 680 100', {}) + kd.wire('wa2', 'M 672 196 L 680 196', {}) +
    kd.wire('wb', 'M 735 252 L 735 304 L 95 304 L 95 290', { cls: 'agr-wire-g' }));
  S.push({
    level: 'mid', id: 'ag-data-arch', title: '農業データの構成：センサーから判断まで', pillar: 'システム', file: 'farm-data.md',
    tag: '圃場のデータは<b>センサー → ゲートウェイ → クラウド → アプリ</b>と流れ、機械へ戻ります。<b>圃場 ID</b> が全てをつなぎ、設計は<b>欠損データ</b>を前提にします。',
    code: N2.code,
    html: dWires + dSrc +
      dNode('gw', 202, 112, 118, 80, '📡', 'エッジゲートウェイ', 'LPWA / モバイル', 'purple') +
      kd.box('buf', 192, 200, '回線断 3 時間：<b>' + D_BUF + ' 件</b>がバッファで待機', { w: 140, cls: 'agr-tag purple' }) +
      kd.box('cloud', 348, 22, 'クラウド', { w: 436, h: 240, cls: 'agr-zone blue' }) +
      dNode('ing', 362, 58, 140, 72, '📥', 'IoT ハブ', 'データを並べる', 'blue') +
      dNode('ts', 362, 168, 140, 60, '📈', '時系列 DB', '時刻順のデータ', 'blue') +
      dNode('fmis', 532, 58, 140, 72, '🗂️', 'FMIS', '基幹の記録', 'green') +
      dNode('lake', 532, 168, 140, 60, '🗄️', 'データレイク', '画像、履歴', 'gray') +
      dNode('app', 680, 58, 96, 192, '📱', 'アプリ', 'ダッシュボード、警報、VR マップ', 'amber') +
      kd.box('rate', 362, 236, '<b>' + num(D_DAY) + '</b> 件／日の土壌データ', { w: 300, cls: 'agr-tag blue' }) +
      kd.box('rx', 300, 290, '処方ファイル → ドローン', { w: 220, cls: 'agr-tag green' }) +
      kd.box('r1', 20, 330, '🔑 一つの<b>圃場 ID</b> で全てをつなぐ', { w: 246, cls: 'agr-tag' }) +
      kd.box('r2', 277, 330, '⏳ <b>遅れと欠損</b>を前提に', { w: 246, cls: 'agr-tag' }) +
      kd.box('r3', 534, 330, '🤝 まず<b>データの所有</b>を合意', { w: 246, cls: 'agr-tag' }) +
      kd.moral('センサーは安い。データをつなぎ、信頼し、行動に移すことこそが本当の仕事'),
    steps: [
      { line: N2.at('h', 'src'), say: 'つながる農場には多くの<b>データ源</b>があります：土壌センサー、気象ステーション、トラクターの GNSS 軌跡、ドローン画像。', run: function (a) {
        kd.paint(a, D_SRCS); kd.wires(a, '');
      }, wait: 3600 },
      { line: N2.at('net'), say: '圃場は Wi-Fi から遠い。センサーは小さなデータを<b>省電力広域ネットワーク</b>（LPWA、例：LoRaWAN）やモバイル回線でゲートウェイへ送ります。', run: function (a) {
        kd.paint(a, D_SRCS + ' gw'); kd.wires(a, 'ws0 ws1 ws2 ws3'); a.send(kd.id('s0'), kd.id('gw'), '23%');
      }, wait: 4000 },
      { line: N2.at('edge'), say: '電波は途切れがち。回線が 3 時間切れると、ゲートウェイはデータを<b>ためておきます</b>： ' + D_BUF + ' 件（5分ごとに送るセンサー1台分）。', run: function (a) {
        kd.paint(a, D_SRCS + ' gw buf'); kd.wires(a, 'ws0 ws1 ws2 ws3'); a.flash(kd.id('buf'));
      }, wait: 4000 },
      { line: N2.at('ing'), say: 'クラウドでは <b>IoT ハブ</b>がデータを並べ、<b>時系列 DB</b> が保存します：1日 ' + num(D_DAY) + ' 件、土壌プローブ ' + D_SENS + ' 本から。', run: function (a) {
        kd.paint(a, D_SRCS + ' gw cloud ing ts rate'); kd.wires(a, 'ws0 ws1 ws2 ws3 wg wt'); a.send(kd.id('gw'), kd.id('ing'), 'data');
      }, wait: 4000 },
      { line: N2.at('fmis'), say: '<b>FMIS</b> は基幹の記録システムです：圃場、作物、作業、資材。データは<b>圃場と作物</b>に結び付いて初めて意味を持ちます。', run: function (a) {
        kd.paint(a, D_SRCS + ' gw cloud ing ts rate fmis'); kd.wires(a, 'ws0 ws1 ws2 ws3 wg wt wf');
      }, wait: 4000 },
      { line: N2.at('lake'), say: 'ドローン画像や長年の履歴など大きなファイルは<b>データレイク</b>へ。分析担当やモデルが使えます。', run: function (a) {
        kd.paint(a, D_SRCS + ' gw cloud ing ts rate fmis lake'); kd.wires(a, 'ws0 ws1 ws2 ws3 wg wt wf wl'); a.send(kd.id('s3'), kd.id('lake'), '🖼️');
      }, wait: 3800 },
      { line: N2.at('app'), say: '<b>アプリ</b>が行動に変えます：ダッシュボード、スマホへの霜や乾燥の<b>警報</b>、施肥マップ。', run: function (a) {
        kd.paint(a, D_SRCS + ' gw cloud ing ts rate fmis lake app'); kd.wires(a, 'ws0 ws1 ws2 ws3 wg wt wf wl wa1 wa2'); a.flash(kd.id('app'));
      }, wait: 3800 },
      { line: N2.at('back'), say: '<b>処方ファイル</b>が機械へ戻ると、ループが閉じます。ドローンやトラクターが圃場ごとに量を変えます。', run: function (a) {
        kd.paint(a, D_SRCS + ' gw cloud ing ts fmis lake app rx'); kd.wires(a, 'ws0 ws1 ws2 ws3 wg wt wf wl wa1 wa2 wb');
      }, wait: 4000 },
      { line: N2.at('h2', 'r1', 'r2', 'r3'), say: '3つのルール：一つの<b>圃場 ID</b> で全てをつなぐ、<b>遅れと欠損</b>を前提に設計する、農場の<b>データの所有</b>をまず合意する。', run: function (a) {
        kd.paint(a, D_SRCS + ' gw cloud ing ts fmis lake app rx r1 r2 r3 moral'); kd.wires(a, 'ws0 ws1 ws2 ws3 wg wt wf wl wa1 wa2 wb');
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Farm KPIs ======================= */
  var N3 = notes('ag-farm-kpis', [
    ['h', '# 一つの農協の稲作農家4軒（ベンチマーク）'],
    ['yield', '収量 = 収穫 kg ÷ 面積（10a）'],
    ['cpk', 'kg あたり費用 = 費用合計 ÷ 収穫 kg'],
    ['lab', '労働時間 = 作業時間 ÷ 面積（10a）'],
    ['mar', '10a あたり利益 = (売上 − 費用) ÷ 面積'],
    ['b1', ''],
    ['h2', '# 表の読み方'],
    ['trap', '収量が最も高い農場が、最も儲かるとは限らない'],
    ['scale', '規模があれば、機械と労働をより広い土地に分散できる'],
    ['gap', 'トップとの差 = (自分の費用 − トップの費用) × 自分の kg'],
    ['b2', ''],
    ['h3', '# まとめ'],
    ['tk', '収量だけでなく、kg あたり費用と利益で農場を判断する']
  ]);
  /* [name, area in 10a, kg, total costs ¥, work hours]; same price for all */
  var K_FARM = [['Midori', 100, 54000, 10500000, 1800], ['Kawase', 40, 23200, 5200000, 1040], ['Sato Agri', 300, 156000, 27000000, 3600], ['Hoshino', 60, 30600, 7000000, 1500]];
  var K_PRICE = 250;
  var K_Y = K_FARM.map(function (f) { return f[2] / f[1]; });
  var K_C = K_FARM.map(function (f) { return f[3] / f[2]; });
  var K_L = K_FARM.map(function (f) { return f[4] / f[1]; });
  var K_M = K_FARM.map(function (f) { return (f[2] * K_PRICE - f[3]) / f[1]; });
  var K_GAP = (K_C[0] - K_C[2]) * K_FARM[0][2];
  if (K_Y.join() !== '540,580,520,510' || K_L.join() !== '18,26,12,25' || Math.round(K_C[0] * 10) !== 1944 || Math.round(K_C[2] * 10) !== 1731 ||
    Math.round(K_C[3] * 10) !== 2288 || K_M[0] !== 30000 || K_M[1] !== 15000 || K_M[2] !== 40000 || Math.round(K_M[3]) !== 10833 ||
    Math.round(K_GAP) !== 1153846) throw new Error('ag-farm-kpis: data drifted');
  var kk = kit('kpi');
  var K_X0 = 150, K_MAXW = 260, K_Y0 = 62, K_DY = 62;
  var K_MET = [
    { k: 'area', t: '面積', v: K_FARM.map(function (f) { return f[1] / 10; }), f: function (v) { return v + ' ha'; }, best: 2 },
    { k: 'yield', t: '収量（kg / 10a）', v: K_Y, f: function (v) { return num(v) + ' kg'; }, best: 1 },
    { k: 'cpk', t: 'kg あたり費用', v: K_C, f: function (v) { return yen(v); }, best: 2 },
    { k: 'lab', t: '労働時間（時間 / 10a）', v: K_L, f: function (v) { return v + ' h'; }, best: 2 },
    { k: 'mar', t: '10a あたり利益', v: K_M, f: function (v) { return yen(v); }, best: 2 }
  ];
  var kRows = K_FARM.map(function (f, k) {
    return kk.box('n' + k, 20, K_Y0 + k * K_DY + 10, '<b>' + f[0] + '</b>', { w: 122, cls: 'agr-cap' }) +
      kk.box('b' + k, K_X0, K_Y0 + k * K_DY, '', { w: 100, h: 40, cls: 'agr-bar green' }) +
      kk.box('v' + k, K_X0 + 110, K_Y0 + k * K_DY + 10, '', { w: 110, cls: 'agr-cap' });
  }).join('');
  var K_ROWS = [0, 1, 2, 3].map(function (k) { return 'n' + k + ' b' + k + ' v' + k; }).join(' ');
  var kShow = function (a, m) {
    var M = K_MET[m], mx = Math.max.apply(null, M.v);
    a.text(kk.id('ttl'), M.t);
    M.v.forEach(function (v, k) {
      var w = Math.max(8, Math.round(K_MAXW * v / mx));
      a.css(kk.id('b' + k), 'width', w + 'px');
      a.move(kk.id('v' + k), K_X0 + w + 8, K_Y0 + k * K_DY + 10);
      a.text(kk.id('v' + k), M.f(v));
      kk.tone(a, 'b' + k, k === M.best ? 'green' : 'gray');
    });
  };
  var K_INFO = [
    hd('ベンチマーク') + li('一つの農協の4軒が毎年数字を共有し、<b>自分の位置</b>を確かめます。') + li('同じ作物、同じ地域、同じ価格： ' + yen(K_PRICE) + ' / kg）。'),
    hd('収量') + li('<b>kg ÷ 面積</b>。作物の育ち具合を示します。') + li('良い状態：年ごとに安定し、地域のトップに近い。'),
    hd('kg あたり費用') + li('<b>費用合計 ÷ kg</b>。kg あたりの価格と比べます。') + li('良い状態：価格を十分下回る。Sato Agri は ' + yen(K_C[2]) + '.'),
    hd('10a あたり労働時間') + li('<b>時間 ÷ 面積</b>。大型機械と圃場の集約で減ります。') + li('良い状態：圃場がまとまるにつれ、毎年減っていく。'),
    hd('10a あたり利益') + li('<b>(売上 − 費用) ÷ 面積</b>。10a ごとの本当の稼ぎ。') + li('Kawase：収量は最高、でも <b>' + yen(K_M[1]) + '</b>.', 'bad')
  ];
  var K_BASE = 'ttl info ' + K_ROWS;
  S.push({
    level: 'mid', id: 'ag-farm-kpis', title: '農業の KPI：収量・kg あたり費用・労働時間・利益', pillar: 'KPI', file: 'farm-kpis.md',
    tag: '<b>収量・kg あたり費用・10a あたり労働時間・10a あたり利益</b>で農場を比べます。収量が最も高い農場が、最も稼ぐとは限りません。',
    code: N3.code,
    html: kk.box('ttl', 20, 24, '面積', { w: 480, cls: 'agr-cap' }) + kRows +
      kk.box('info', 540, 54, K_INFO[0], { w: 240, cls: 'card blue agr-card' }) +
      kk.box('trap', 20, 318, '🌾 収量トップ：<b>Kawase</b> · 💴 利益トップ：<b>Sato Agri</b>', { w: 500, cls: 'agr-tag amber' }) +
      kk.box('scale', 540, 250, li('Sato Agri は <b>30 ha</b>。コンバイン1台とチーム一つで、はるかに広い土地をこなします。'), { w: 240, cls: 'agr-card' }) +
      kk.box('gap', 20, 318, 'Sato Agri の kg あたり費用なら、Midori は年 <b>' + yen(K_GAP) + '</b>／年', { w: 500, cls: 'agr-tag green' }) +
      kk.moral('収量だけでなく、kg あたり費用と利益で農場を判断する'),
    steps: [
      { line: N3.at('h'), say: '一つの農協の稲作農家4軒が数字を比べます。まず<b>規模</b>：農業法人の Sato Agri は 30 ha です。', run: function (a) {
        kk.paint(a, K_BASE); kShow(a, 0); a.text(kk.id('info'), K_INFO[0]);
      }, wait: 3800 },
      { line: N3.at('yield'), say: '<b>収量</b>は 10a あたりの kg。圃場あたり最も多く作るのは Kawase：<b>580 kg</b>。Sato Agri が最も少ない。', run: function (a) {
        kk.paint(a, K_BASE); kShow(a, 1); a.text(kk.id('info'), K_INFO[1]);
      }, wait: 3800 },
      { line: N3.at('cpk'), say: '<b>kg あたり費用</b>は費用合計 ÷ kg。ここで順位が逆転：Sato Agri は <b>' + yen(K_C[2]) + '</b>、Hoshino は ' + yen(K_C[3]) + '.', run: function (a) {
        kk.paint(a, K_BASE); kShow(a, 2); a.text(kk.id('info'), K_INFO[2]);
      }, wait: 4000 },
      { line: N3.at('lab'), say: '<b>労働時間</b>は 10a あたりの作業時間。Sato Agri はわずか <b>12 時間</b>。小さく散らばった田の Kawase は 26 時間。', run: function (a) {
        kk.paint(a, K_BASE); kShow(a, 3); a.text(kk.id('info'), K_INFO[3]);
      }, wait: 4000 },
      { line: N3.at('mar'), say: '<b>10a あたり利益</b>は、費用を引いた後の 10a ごとの稼ぎ。Sato Agri は ' + yen(K_M[2]) + '。収量トップの Kawase はわずか <b>' + yen(K_M[1]) + '</b>.', run: function (a) {
        kk.paint(a, K_BASE); kShow(a, 4); a.text(kk.id('info'), K_INFO[4]);
      }, wait: 4200 },
      { line: N3.at('h2', 'trap'), say: 'よくある落とし穴です：<b>収量トップ</b>が<b>最も儲かる</b>農場とは限りません。収量は利益の要素の一つにすぎません。', run: function (a) {
        kk.paint(a, K_BASE + ' trap'); kShow(a, 4); a.text(kk.id('info'), K_INFO[4]); a.flash(kk.id('trap'));
      }, wait: 4000 },
      { line: N3.at('scale'), say: 'Sato Agri が勝つ理由は？ <b>規模</b>です。同じコンバインとチームで 30 ha をこなすので、kg あたりの機械費と労働が下がります。', run: function (a) {
        kk.paint(a, 'ttl scale trap ' + K_ROWS); kShow(a, 3);
      }, wait: 4000 },
      { line: N3.at('gap'), say: 'ベンチマークは目標になります。Midori が Sato Agri の kg あたり費用に届けば、年 <b>' + yen(K_GAP) + '</b> の節約。', run: function (a) {
        kk.paint(a, K_BASE + ' gap'); kShow(a, 2); a.text(kk.id('info'), K_INFO[2]); a.flash(kk.id('b0'));
      }, wait: 4200 },
      { line: N3.at('h3', 'tk'), say: 'だから農場も金融機関も AgriTech 製品も、<b>kg あたり費用と利益</b>を追い、収量はその要素の一つとして使うべきです。', run: function (a) {
        kk.paint(a, K_BASE + ' gap moral'); kShow(a, 4); a.text(kk.id('info'), K_INFO[4]);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ag-farm-records': {
      facts: [
        ['FMIS', '営農管理システム：圃場、作物、作業、資材、収穫、費用を管理するソフトウェア'],
        ['作業記録', '作業ごとの記録：圃場、日付、作業、資材、量、時間、担当者'],
        ['圃場台帳', '農場の圃場一覧。ID、面積、所有か借地か、作物、土壌データ'],
        ['費用配分', '一つの圃場に結び付かない費用（機械、地代）を面積や時間で分けること'],
        ['GAP', '農業生産工程管理：食の安全・環境・労働安全の基準。監査で確認される']
      ],
      pitfalls: [
        'シーズンの終わりに記憶で記録を書くこと。日付や量がずれ、監査で抜けが見つかります。',
        '農場全体の費用しか記録せず、赤字の圃場が良い圃場の陰に隠れること。',
        '固定の圃場 ID ではなく、変わる呼び名（「川沿いの田」）を使うこと。'
      ],
      uses: [
        '農協が、農産物を受け入れる前に組合員に防除記録を求める。',
        '農場が、kg あたり費用をもとに、どの借地を返すか決める。',
        'FMIS ベンダーが、手袋をしたままでも数タップで作業を記録できるスマホ画面を設計する。'
      ],
      interview: [
        { q: '機械の費用を圃場にどう配分しますか？', a: '費用の発生の仕方に合った基準を使います：記録があれば圃場ごとの機械稼働時間、なければ面積。ルールを明示し、毎年同じように適用し、配分した費用の合計が総額と一致するか確かめます。' },
        { q: '買い手が農場の防除記録を気にするのはなぜですか？', a: '登録された製品だけを、ラベルの量・回数・収穫前日数で使ったことを示す必要があるからです。記録は、監査や残留検査で不合格になったときの証拠です。' }
      ]
    },
    'ag-data-arch': {
      facts: [
        ['LPWA', '省電力広域ネットワーク：少ない電池で小さなメッセージを遠くへ送る。LoRaWAN がその一例'],
        ['GNSS', '全球測位衛星システム（GPS など）。補正を使えばトラクターを数 cm の精度で誘導できる'],
        ['時系列 DB', '時刻付きの大量のデータ向けのデータベース。時間範囲で検索する'],
        ['処方マップ', 'ゾーンごとの量を記したマップ。機械が読み取り、進みながら散布量を変える'],
        ['ISOBUS（ISO 11783）', 'メーカーの違うトラクターと作業機が通信するための規格']
      ],
      pitfalls: [
        'センサーは常につながっていると思い込むこと。農村の電波、電池切れ、動物などで欠損が起きます。',
        '圃場 ID やセンサーの位置なしにデータを保存し、作物と結び付けられないこと。',
        '農場のデータの持ち主と共有できる相手を決めずに、データ事業を始めること。'
      ],
      uses: [
        'どの圃場から水をやるべきか知らせる、乾燥の警報。',
        '午前3時に果樹農家を起こす、気象ステーションからの霜の警報。',
        'トラクターの GNSS 軌跡と作業記録を結び付け、圃場ごとの実際の作業時間を出す。'
      ],
      interview: [
        { q: '土壌センサーが6時間送信を止めました。システムはどうすべきですか？', a: '可能ならエッジでためておき、欠損はゼロではなく欠損として記録し、ダッシュボードでセンサーを「古い」と表示し、影響があるときだけ警報を出します。データが遅れて届いたら、測定時刻で保存します。' },
        { q: '農業データ基盤で基幹の記録システムとは何で、なぜ重要ですか？', a: '多くは FMIS です。圃場、作物、作業を持っています。センサーや画像のデータは、圃場と作物に結び付いて初めて役立つので、FMIS の圃場 ID が他の全てのデータ源が持つべきキーです。' }
      ]
    },
    'ag-farm-kpis': {
      facts: [
        ['収量', '面積あたりの生産量。例：10a あたりの kg。作物の育ち具合は示すが、儲かったかは示さない'],
        ['kg あたり費用', '費用合計 ÷ 収穫 kg。kg あたりの価格と比べる'],
        ['10a あたり労働時間', '作業時間 ÷ 面積。大型機械と圃場の集約で減る'],
        ['10a あたり利益', '(売上 − 費用) ÷ 面積。それぞれの土地の本当の稼ぎ'],
        ['ベンチマーク', '自分の数字を似た農場と比べ、差と目標を見つけること']
      ],
      pitfalls: [
        '収量だけで農場を順位付けすること。採算が合わなくても資材を多く使う農場が有利になります。',
        '作物・地域・価格の違う農場を、同じものとして比べること。',
        '家族労働を時間から外し、小さな農場を実際より安く見せること。'
      ],
      uses: [
        '農協が毎年出す組合員向けレポートで、各農場にグループ内の位置を示す。',
        '銀行が、農地や機械のための融資の前に kg あたり費用を確認する。',
        'AgriTech 企業が価値を示す：「当社のサービスで 10a あたりの労働時間が 18 時間から 14 時間に減りました」。'
      ],
      interview: [
        { q: '農場 A は農場 B より収量が高いのに、利益は低い。なぜでしょう？', a: 'A は増えた収量で稼ぐ以上に、10a あたりの資材・労働・機械にお金をかけているのかもしれません。一方 B は規模が大きく、固定費をより広い土地に分散しています。10a あたり利益と kg あたり費用はそれを示しますが、収量は示しません。' },
        { q: '農家に最初に見せる KPI はどれで、なぜですか？', a: 'kg あたり費用を kg あたりの価格と並べて見せます。1 kg ごとに儲かっているか、余裕がどれだけあるかが一目で分かります。次に圃場別・費目別に分け、何を直すか探します。' }
      ]
    }
  });
})();
