/* Construction & Real Estate track: Intermediate lessons (level 'mid'): cost and schedule control with
 * earned value, BIM levels and the common data environment (with a sample systems architecture), and
 * pricing a building from NOI and the cap rate.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes().at).
 * Every step paints its full end state (kit().paint), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared) + intermediate.css (every class and id starts with crx-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var f = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };
  var num = function (n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var my = function (n, d) { return (n < 0 ? '−¥' : '¥') + num(Math.abs(n), d) + 'M'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="crx-li' + (c ? ' crx-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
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
    var id = function (k) { return 'crx-m-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral crx-moral hidden' }); },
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

  /* ======================= 1. Earned value ======================= */
  /* Kitamura Construction, steel frame package: budget ¥600M over 10 months. Status at the end of month 5. ¥ millions. */
  var E_PLAN = [0, 20, 60, 120, 200, 290, 380, 460, 520, 570, 600];      /* cumulative planned value by month */
  var E_BAC = E_PLAN[10], E_NOW = 5;
  var E_UNITS = 40, E_DONE = 17;                                          /* 10 floors × 4 zones of frame */
  var E_PV = E_PLAN[E_NOW], E_EV = E_BAC * E_DONE / E_UNITS, E_AC = 300;
  var E_SV = E_EV - E_PV, E_CV = E_EV - E_AC;
  var E_SPI = (E_EV / E_PV).toFixed(2), E_CPI = (E_EV / E_AC).toFixed(2);
  var E_EAC = Math.round(E_BAC / (E_EV / E_AC)), E_VAC = E_BAC - E_EAC, E_ETC = E_EAC - E_AC;
  if (E_BAC !== 600 || E_PV !== 290 || E_EV !== 255 || E_SV !== -35 || E_CV !== -45 || E_SPI !== '0.88' || E_CPI !== '0.85' ||
      E_EAC !== 706 || E_VAC !== -106 || E_ETC !== 406) throw new Error('cr-earned-value: data drifted');
  var EX = function (m) { return 60 + 40 * m; }, EY = function (v) { return Math.round(380 - 0.45 * v); };
  var N1 = notes('cr-earned-value', [
    ['h', '# アーンドバリュー:3つの数字'],
    ['bac', f('BAC(完成時総予算):10か月で {0}', my(E_BAC))],
    ['pv', 'PV(計画価値):今までに予定していた作業、円換算'],
    ['ac', 'AC(実コスト):実際に使ったお金'],
    ['ev', 'EV(出来高価値):実際に終えた作業を予算単価で評価'],
    ['b1', ''],
    ['h2', f('# {0} か月目の状況', E_NOW)],
    ['sv', f('SV = EV − PV = {0} → 工程が遅れている', my(E_SV))],
    ['spi', f('SPI = EV ÷ PV = {0}', E_SPI)],
    ['cv', f('CV = EV − AC = {0} → コスト超過', my(E_CV))],
    ['cpi', f('CPI = EV ÷ AC = {0}', E_CPI)],
    ['b2', ''],
    ['h3', '# 予測'],
    ['eac', f('EAC = BAC ÷ CPI = {0}(効率が変わらない場合)', my(E_EAC))],
    ['act', '原因を探す:手戻り、職人の待ち、鉄骨の遅れ']
  ]);
  var ke = kit('e');
  var E_PATH = 'M ' + E_PLAN.map(function (v, m) { return EX(m) + ' ' + EY(v); }).join(' L ');
  var E_ROWS = [
    ['PV', '計画価値', my(E_PV), 'blue'], ['EV', '出来高価値', my(E_EV), 'green'], ['AC', '実コスト', my(E_AC), 'red'],
    ['SV', 'EV − PV', my(E_SV), 'amber'], ['SPI', 'EV ÷ PV', E_SPI, 'amber'], ['CV', 'EV − AC', my(E_CV), 'red'], ['CPI', 'EV ÷ AC', E_CPI, 'red'],
    ['EAC', 'BAC ÷ CPI', my(E_EAC), 'purple'], ['VAC', 'BAC − EAC', my(E_VAC), 'purple']
  ];
  var eStat = function (keys) {
    return hd(f('{0} か月目の状況', E_NOW)) + E_ROWS.filter(function (r) { return keys.indexOf(r[0]) >= 0; }).map(function (r) {
      return '<div class="field ' + r[3] + '"><i><b>' + r[0] + '</b> ' + r[1] + '</i><b>' + r[2] + '</b></div>';
    }).join('');
  };
  var E_CH = 'ax pv mline bac yl0 yl1 xl';
  var eGrid = function () {
    var out = '';
    for (var fl = 0; fl < 10; fl++) for (var z = 0; z < 4; z++) {
      var k = fl * 4 + z;
      out += ke.box('c' + k, 130 + z * 52, 342 - fl * 28, '', { w: 46, h: 22, cls: 'crx-cell ' + (k < E_DONE ? 'green' : 'gray') });
    }
    return out;
  };
  var E_CELLS = (function () { var r = []; for (var k = 0; k < E_UNITS; k++) r.push('c' + k); return r.join(' '); })();
  S.push({
    level: 'mid', id: 'cr-earned-value', title: 'アーンドバリュー:予算どおり、工程どおり?', pillar: 'プロジェクト管理', file: 'earned-value.md',
    tag: '<b>終えた作業</b>(出来高価値)を計画とも、コストとも比べます。コストを計画とだけ比べてはいけません。',
    code: N1.code,
    html: svg(ke.wire('ax', 'M ' + EX(0) + ' 60 L ' + EX(0) + ' 380 L ' + (EX(10) + 40) + ' 380', { cls: 'crx-ax', marker: 'none' }) +
        ke.wire('pv', E_PATH, { cls: 'crx-wb crx-thick', marker: 'none' }) +
        ke.wire('mline', 'M ' + EX(E_NOW) + ' 70 L ' + EX(E_NOW) + ' 380', { cls: 'crx-wl dashed', marker: 'none' }) +
        ke.wire('fc', 'M ' + EX(E_NOW) + ' ' + EY(E_AC) + ' L ' + (EX(10) + 30) + ' ' + EY(E_EAC), { cls: 'crx-wp dashed', marker: 'none' }) +
        ke.wire('bacl', 'M ' + EX(0) + ' ' + EY(E_BAC) + ' L ' + (EX(10) + 40) + ' ' + EY(E_BAC), { cls: 'crx-wl dashed', marker: 'none' })) +
      ke.box('yl0', 8, EY(E_BAC) - 8, '600', { w: 46, cls: 'crx-ax crx-r' }) +
      ke.box('yl1', 8, EY(300) - 8, '300', { w: 46, cls: 'crx-ax crx-r' }) +
      ke.box('xl', EX(0), 388, '0 → 10 か月・¥M、累計', { w: 420, cls: 'crx-ax' }) +
      ke.box('bac', EX(3), EY(E_BAC) - 34, f('BAC <b>{0}</b>:計画(PV)のSカーブ', my(E_BAC)), { w: 300, cls: 'crx-tag blue' }) +
      ke.box('dpv', EX(E_NOW) - 7, EY(E_PV) - 7, '', { w: 14, h: 14, cls: 'crx-dot blue' }) +
      ke.box('dev', EX(E_NOW) - 7, EY(E_EV) - 7, '', { w: 14, h: 14, cls: 'crx-dot green' }) +
      ke.box('dac', EX(E_NOW) - 7, EY(E_AC) - 7, '', { w: 14, h: 14, cls: 'crx-dot red' }) +
      ke.box('deac', EX(10) + 24, EY(E_EAC) - 7, '', { w: 14, h: 14, cls: 'crx-dot purple' }) +
      ke.box('leac', EX(4) + 10, 16, f('完成時の予測 <b>{0}</b>', my(E_EAC)), { w: 250, cls: 'crx-tag purple' }) +
      ke.box('stat', 530, 40, eStat(['PV']), { w: 250, cls: 'card gray crx-card crx-m-stat' }) +
      ke.box('wrong', 530, 300, li(f('計画 {1} に対して {0} を使った:「{2} 超えただけ」?これはコストを計画と比べており、問題を隠します。', my(E_AC), my(E_PV), my(E_AC - E_PV)), 'bad'), { w: 250, cls: 'crx-card' }) +
      eGrid() +
      ke.box('gl', 130, 42, '鉄骨:10階 × 4工区', { w: 260, cls: 'crx-cap' }) +
      ke.box('gev', 360, 200, f('{1} 単位のうち {0} 完了 = <b>{2}%</b><br>EV = {2}% × {3} = <b>{4}</b>', E_DONE, E_UNITS, (100 * E_DONE / E_UNITS).toFixed(1), my(E_BAC), my(E_EV)), { w: 160, cls: 'crx-tag green' }) +
      ke.box('act', 530, 300, li('CPIは進捗20%を過ぎるとたいてい安定します。最後ではなく今、<b>原因</b>を直します。', 'bad'), { w: 250, cls: 'crx-card' }) +
      ke.moral('アーンドバリュー:計画・出来高・コストを並べて見る'),
    steps: [
      { line: N1.at('h', 'bac'), say: f('鉄骨工事の予算(<b>BAC</b>)は10か月で {0}。月ごとに並べた計画は<b>Sカーブ</b>になります。', my(E_BAC)), run: function (a) {
        ke.paint(a, 'ax pv bac yl0 yl1 xl'); ke.wires(a, 'ax pv bacl');
      }, wait: 3800 },
      { line: N1.at('pv'), say: f('{0} か月目の終わり、計画では {1} 分の作業が終わっているはずです。これが<b>計画価値</b>(PV)です。', E_NOW, my(E_PV)), run: function (a) {
        ke.paint(a, E_CH + ' dpv stat'); ke.wires(a, 'ax pv mline bacl'); a.text(ke.id('stat'), eStat(['PV']));
      }, wait: 3800 },
      { line: N1.at('ac'), say: f('経理によると {0} を使いました。<b>実コスト</b>(AC)です。計画より {1} 多いだけ。良い知らせでしょうか?', my(E_AC), my(E_AC - E_PV)), run: function (a) {
        ke.paint(a, E_CH + ' dpv dac stat wrong'); ke.wires(a, 'ax pv mline bacl'); a.text(ke.id('stat'), eStat(['PV', 'AC']));
      }, wait: 4000 },
      { line: N1.at('ev'), say: f('<b>終えた作業</b>を測るまでは分かりません。{1} 単位のうち {0} が完了しているので、<b>出来高価値</b>は {2} です。', E_DONE, E_UNITS, my(E_EV)), run: function (a) {
        ke.paint(a, E_CELLS + ' gl gev stat'); ke.wires(a, ''); a.text(ke.id('stat'), eStat(['PV', 'EV', 'AC']));
      }, wait: 4400 },
      { line: N1.at('pv', 'ac', 'ev'), say: '3つをグラフに置くと、緑のEVの点は計画とコストの両方より<b>下</b>にあります。', run: function (a) {
        ke.paint(a, E_CH + ' dpv dev dac stat'); ke.wires(a, 'ax pv mline bacl'); a.text(ke.id('stat'), eStat(['PV', 'EV', 'AC']));
      }, wait: 3800 },
      { line: N1.at('h2', 'sv', 'spi'), say: f('工程:SV = EV − PV = <b>{0}</b>、SPI = <b>{1}</b>。計画した作業の {1} 分しか進んでいません。', my(E_SV), E_SPI), run: function (a) {
        ke.paint(a, E_CH + ' dpv dev dac stat'); ke.wires(a, 'ax pv mline bacl'); a.text(ke.id('stat'), eStat(['PV', 'EV', 'AC', 'SV', 'SPI']));
      }, wait: 4200 },
      { line: N1.at('cv', 'cpi'), say: f('コスト:CV = EV − AC = <b>{0}</b>、CPI = <b>{1}</b>。¥1 使っても ¥{1} 分の作業しかできていません。', my(E_CV), E_CPI), run: function (a) {
        ke.paint(a, E_CH + ' dpv dev dac stat'); ke.wires(a, 'ax pv mline bacl'); a.text(ke.id('stat'), eStat(['PV', 'EV', 'AC', 'SV', 'SPI', 'CV', 'CPI']));
      }, wait: 4200 },
      { line: N1.at('h3', 'eac'), say: f('この効率が続けば、この工事は BAC ÷ CPI = <b>{0}</b>、予算を {1} 超えます。', my(E_EAC), my(-E_VAC)), run: function (a) {
        ke.paint(a, E_CH + ' dpv dev dac deac leac stat'); ke.wires(a, 'ax pv mline bacl fc'); a.text(ke.id('stat'), eStat(['PV', 'EV', 'AC', 'SPI', 'CPI', 'EAC', 'VAC']));
      }, wait: 4200 },
      { line: N1.at('act'), say: '数字は何も直してくれません。まだ手を打てるうちに<b>原因</b>(手戻り、職人の待ち、鉄骨の遅れ)を探します。', run: function (a) {
        ke.paint(a, E_CH + ' dpv dev dac deac leac stat act moral'); ke.wires(a, 'ax pv mline bacl fc'); a.text(ke.id('stat'), eStat(['SPI', 'CPI', 'EAC', 'VAC']));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. BIM and the common data environment ======================= */
  var B_LV = [['レベル0', '紙と管理されていないCAD', 'gray'], ['レベル1', '管理されたCAD、会社ごとのファイル', 'blue'],
    ['レベル2', '分野別モデル+CDE', 'green'], ['レベル3', '完全に共有された一つのモデル', 'purple']];
  var B_ST = [['WIP', '作業中', 'gray'], ['共有', '他チーム向け', 'blue'], ['公開', '使用承認済み', 'green'], ['保管', '履歴、読み取り専用', 'purple']];
  var B_CL = 140, B_ISS = 35, B_FIX = 28;
  if (B_LV.length !== 4 || B_ST.length !== 4 || B_FIX > B_ISS || B_ISS > B_CL) throw new Error('cr-bim-cde: data drifted');
  var N2 = notes('cr-bim-cde', [
    ['h', '# BIMの成熟度レベル'],
    ['l0', 'レベル0:紙と管理されていないCAD図面'],
    ['l1', 'レベル1:標準に沿ったCAD。ただしファイルは会社ごと'],
    ['l2', 'レベル2:分野ごとに3Dモデルを作り、CDEで共有'],
    ['l3', 'レベル3:一つの共有・統合モデル(まだまれ)'],
    ['b1', ''],
    ['h2', '# 共通データ環境(CDE)'],
    ['st', '状態:作業中 → 共有 → 公開 → 保管'],
    ['gate', '状態を移すたびにチェック、レビュー、承認を通す'],
    ['fed', f('モデルを統合して干渉チェック:{0} 件の干渉 → {1} 件の課題', B_CL, B_ISS)],
    ['b2', ''],
    ['h3', '# CDEの周りのシステム'],
    ['sys', 'モデル作成・干渉チェック・4D工程・5Dコスト・現場アプリ'],
    ['hand', '引き渡し:設備データ(例:COBie)→ FMシステム']
  ]);
  var kb = kit('b');
  var B_X = [20, 215, 410, 605];
  var B_LVS = 'v0 v1 v2 v3';
  var B_SX = [40, 230, 420, 610];
  var B_STS = 's0 s1 s2 s3';
  var bLvCard = [
    hd('レベル0') + li('紙の図面やばらばらのCADファイルをメールで送る。') + li('どれが最新版か誰にも分からない。', 'bad'),
    hd('レベル1') + li('命名・レイヤーの標準があるCAD。設計で一部3Dも使う。') + li('ファイルは会社ごとに持ち、共有は書き出しで行う。', 'bad'),
    hd('レベル2') + li('意匠・構造・設備がそれぞれ共通の標準で<b>3Dモデル</b>を作ります。') + li('モデルは<b>CDE</b>に集まり、チェックのために統合されます。ISO 19650シリーズはこれを土台にしています。', 'ok'),
    hd('レベル3') + li('建物の生涯を通じて、全員がリアルタイムで編集する一つの統合モデル。') + li('多くのプロジェクトでは、日常というより目標です。')
  ];
  /* systems architecture: [key, x, y, w, title, sub, tone] */
  var B_SYS = [['a0', 20, 110, 200, 'モデル作成ツール', '意匠、構造、設備のモデル', 'blue'],
    ['a1', 20, 220, 200, '干渉チェック', '統合モデルのチェック', 'amber'],
    ['a2', 580, 90, 200, '4D:工程との連携', 'モデル要素 ↔ 作業', 'purple'],
    ['a3', 580, 180, 200, '5D:数量とコスト', '数量拾い → 積算', 'green'],
    ['a4', 580, 270, 200, '現場アプリ', '指摘、チェックリスト、写真', 'red'],
    ['a5', 20, 310, 200, 'FMシステム(CAFM)', '資産、保守、保証', 'gray']];
  var B_SYSK = B_SYS.map(function (r) { return r[0]; }).join(' ');
  var bSysWire = function (r) {
    var cx = r[1] < 300 ? r[1] + r[3] : r[1], cy = r[2] + 34;
    var tx = r[1] < 300 ? 300 : 500;
    return kb.wire('w' + r[0], 'M ' + cx + ' ' + cy + ' C ' + ((cx + tx) / 2) + ' ' + cy + ' ' + ((cx + tx) / 2) + ' 210 ' + tx + ' 210', { cls: 'crx-wl', marker: 'none' });
  };
  S.push({
    level: 'mid', id: 'cr-bim-cde', title: 'BIMのレベルと共通データ環境', pillar: 'システムとデータ', file: 'bim-cde.md',
    tag: 'BIMは一つの大きなファイルではありません。<b>担当と状態を持つモデル</b>を<b>共通データ環境</b>で共有するものです。',
    code: N2.code,
    html: svg([0, 1, 2].map(function (k) { return kb.wire('st' + k, 'M ' + (B_SX[k] + 152) + ' 236 L ' + (B_SX[k + 1] - 4) + ' 236', {}); }).join('') +
        B_SYS.map(bSysWire).join('') +
        kb.wire('f0', 'M 170 150 C 250 150 260 190 320 200', {}) + kb.wire('f1', 'M 170 220 L 316 220', {}) + kb.wire('f2', 'M 170 290 C 250 290 260 250 320 240', {})) +
      B_LV.map(function (l, k) { return kb.box('v' + k, B_X[k], 30, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 175, h: 70, cls: 'crx-node ' + l[2] }); }).join('') +
      bLvCard.map(function (h, k) { return kb.box('vc' + k, 20, 130, h, { w: 760, cls: 'card ' + B_LV[k][2] + ' crx-card' }); }).join('') +
      B_ST.map(function (s, k) { return kb.box('s' + k, B_SX[k], 200, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 150, h: 72, cls: 'crx-node ' + s[2] }); }).join('') +
      kb.box('g0', 182, 160, 'チェック', { w: 60, cls: 'crx-cap crx-c' }) +
      kb.box('g1', 352, 150, 'レビュー+承認', { w: 100, cls: 'crx-cap crx-c' }) +
      kb.box('g2', 550, 150, '旧版', { w: 100, cls: 'crx-cap crx-c' }) +
      kb.box('stt', 40, 120, 'CDEの状態(ISO 19650)', { w: 400, cls: 'crx-cap' }) +
      kb.box('tok', B_SX[0] + 20, 290, 'STR-L05 · rev C', { w: 110, cls: 'crx-tag amber' }) +
      kb.box('m0', 20, 120, '<b>意匠</b><small>壁、部屋、扉</small>', { w: 150, h: 60, cls: 'crx-node blue' }) +
      kb.box('m1', 20, 190, '<b>構造</b><small>梁、柱、床版</small>', { w: 150, h: 60, cls: 'crx-node amber' }) +
      kb.box('m2', 20, 260, '<b>設備</b><small>ダクト、配管、配線</small>', { w: 150, h: 60, cls: 'crx-node purple' }) +
      kb.box('fed', 320, 180, '<span class="crx-ico">🧊</span><b>統合モデル</b>', { w: 150, h: 80, cls: 'crx-node green' }) +
      kb.box('cl', 500, 120, hd('干渉チェック') + fld('干渉の件数', B_CL) + fld('課題にまとめた件数', B_ISS) + fld('公開前に解決', B_FIX) +
        li('例:ダクトが梁を貫通している。モデル上なら1時間で直せるが、現場で見つかると手戻りと遅れになる。'), { w: 280, cls: 'card amber crx-card' }) +
      kb.box('cde', 300, 170, '<span class="crx-ico">🗄️</span><b>CDE</b><small>状態付きの唯一の情報源</small>', { w: 200, h: 80, cls: 'crx-node blue' }) +
      B_SYS.map(function (r) { return kb.box(r[0], r[1], r[2], '<b>' + r[4] + '</b><small>' + r[5] + '</small>', { w: r[3], h: 68, cls: 'crx-node ' + r[6] }); }).join('') +
      kb.box('ho', 260, 300, li('引き渡し時、モデルの設備データ(型式、製造番号、保証、保守周期)は段ボール箱の紙ではなく<b>FMシステム</b>に流れます。', 'ok'), { w: 300, cls: 'crx-card' }) +
      kb.moral('担当と状態を持つ、唯一の情報源'),
    steps: [
      { line: N2.at('h', 'l0'), say: 'BIMの成熟度はよく<b>レベル</b>で表されます。レベル0では、図面は紙やばらばらのCADファイルでやり取りされます。', run: function (a) {
        kb.paint(a, B_LVS + ' vc0'); kb.wires(a, ''); kb.mark(a, B_LVS, 'v0', 'crx-on');
      }, wait: 3600 },
      { line: N2.at('l1'), say: 'レベル1では、CADは標準に沿っていますが、各社は<b>自社のファイル</b>を持ったままです。共有は書き出してメールで送ることです。', run: function (a) {
        kb.paint(a, B_LVS + ' vc1'); kb.wires(a, ''); kb.mark(a, B_LVS, 'v1', 'crx-on');
      }, wait: 3600 },
      { line: N2.at('l2'), say: 'レベル2では、分野ごとに<b>3Dモデル</b>を作り、<b>共通データ環境</b>(CDE)で共有します。多くのBIMプロジェクトの目標はここです。', run: function (a) {
        kb.paint(a, B_LVS + ' vc2'); kb.wires(a, ''); kb.mark(a, B_LVS, 'v2', 'crx-on');
      }, wait: 4000 },
      { line: N2.at('l3'), say: 'レベル3は、建物の生涯にわたり全員が使う<b>一つの統合モデル</b>です。実務ではまだまれです。', run: function (a) {
        kb.paint(a, B_LVS + ' vc3'); kb.wires(a, ''); kb.mark(a, B_LVS, 'v3', 'crx-on');
      }, wait: 3600 },
      { line: N2.at('h2', 'st', 'gate'), say: 'CDEではすべてのファイルが<b>状態</b>を持ちます。構造モデルは作業中から共有へ、承認されると公開へ進みます。', run: function (a) {
        kb.paint(a, 'stt ' + B_STS + ' g0 g1 g2 tok'); kb.wires(a, 'st0 st1 st2'); kb.mark(a, B_STS, 's2', 'crx-on');
        a.move(kb.id('tok'), B_SX[2] + 20, 290);
      }, wait: 4200 },
      { line: N2.at('fed'), say: f('3つのモデルを統合して<b>干渉チェック</b>をします。{0} 件の干渉は {1} 件の実際の課題にまとまり、{2} 件は公開前に解決されます。', B_CL, B_ISS, B_FIX), run: function (a) {
        kb.paint(a, 'm0 m1 m2 fed cl'); kb.wires(a, 'f0 f1 f2'); kb.mark(a, 'fed', 'fed', 'crx-on');
      }, wait: 4400 },
      { line: N2.at('h3', 'sys'), say: 'システム構成の例:中心に<b>CDE</b>があり、モデル作成、干渉チェック、工程(4D)、コスト(5D)、現場アプリがすべてそこから読み取ります。', run: function (a) {
        kb.paint(a, 'cde a0 a1 a2 a3 a4'); kb.wires(a, 'wa0 wa1 wa2 wa3 wa4'); kb.mark(a, 'cde ' + B_SYSK, 'cde', 'crx-on');
      }, wait: 4400 },
      { line: N2.at('hand'), say: '引き渡し時に設備データが<b>FMシステム</b>に流れます。施工者が去った後もモデルは働き続けます。', run: function (a) {
        kb.paint(a, 'cde ' + B_SYSK + ' ho'); kb.wires(a, 'wa0 wa1 wa2 wa3 wa4 wa5'); kb.mark(a, 'cde ' + B_SYSK, 'a5', 'crx-on');
        a.send(kb.id('cde'), kb.id('a5'), '設備データ', 'ok');
      }, wait: 4200 },
      { line: N2.at('l2', 'st', 'hand'), say: 'BIMの価値は3Dの絵ではありません。設計から運営まで続く<b>共有され、確認済みで、状態がはっきりしたデータ</b>です。', run: function (a) {
        kb.paint(a, 'cde ' + B_SYSK + ' moral'); kb.wires(a, 'wa0 wa1 wa2 wa3 wa4 wa5'); kb.mark(a, 'cde ' + B_SYSK, 'cde', 'crx-on');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. NOI and the cap rate ======================= */
  /* Aoba Square (from the Foundations level). ¥ millions a year. */
  var N_AREA = 8000, N_RENT = 3750, N_VACP = 5;
  var N_GPR = N_AREA * N_RENT * 12 / 1e6, N_VAC = N_GPR * N_VACP / 100, N_EGI = N_GPR - N_VAC;
  var N_OPEX = [['PM報酬', 10], ['保守・清掃', 36], ['水道光熱費(共用部)', 22], ['固定資産税等', 28], ['保険', 6]];
  var N_OT = sum(N_OPEX.map(function (r) { return r[1]; }));
  var N_NOI = N_EGI - N_OT, N_CAP = 4.8;
  var nVal = function (noi, cap) { return Math.round(noi / (cap / 100)); };
  var N_VAL = nVal(N_NOI, N_CAP), N_CUT = 12, N_NOI2 = N_NOI + N_CUT, N_VAL2 = nVal(N_NOI2, N_CAP);
  var N_CAPS = [4.5, 4.8, 5.0];
  if (N_GPR !== 360 || N_VAC !== 18 || N_EGI !== 342 || N_OT !== 102 || N_NOI !== 240 || N_VAL !== 5000 || nVal(240, 4.5) !== 5333 ||
      nVal(240, 5.0) !== 4800 || N_VAL2 !== 5250) throw new Error('cr-noi-cap: data drifted');
  var N3 = notes('cr-noi-cap', [
    ['h', '# 賃料からNOIへ'],
    ['gpr', f('満室想定賃料:{0} m² × ¥{1} × 12 = {2}', num(N_AREA), num(N_RENT), my(N_GPR))],
    ['vac', f('− 空室・貸倒れ {0}% = {1} → 回収額 {2}', N_VACP, my(N_VAC), my(N_EGI))],
    ['opex', f('− 運営費 {0}:PM、保守、光熱費、税、保険', my(N_OT))],
    ['noi', f('= NOI(純収益)年 {0}', my(N_NOI))],
    ['not', 'NOIに含めない:借入金利、減価償却、法人税、大規模な資本的支出'],
    ['b1', ''],
    ['h2', '# NOIから価値へ'],
    ['cap', f('キャップレート = NOI ÷ 価格、類似取引から読む:{0}%', N_CAP)],
    ['val', f('価値 = NOI ÷ キャップレート = {0} ÷ {1}% = {2}', my(N_NOI), N_CAP, my(N_VAL))],
    ['sens', f('キャップ {0}% → {1}・キャップ {2}% → {3}', N_CAPS[0], my(nVal(N_NOI, N_CAPS[0])), N_CAPS[2].toFixed(1), my(nVal(N_NOI, N_CAPS[2])))],
    ['b2', ''],
    ['h3', '# てこ'],
    ['lever', f('費用を年 {0} 削減 → NOI {1} → 価値 {2}', my(N_CUT), my(N_NOI2), my(N_VAL2))]
  ]);
  var kn = kit('n');
  var N_X0 = 230, N_PX = 1.35;
  /* waterfall rows: [key, label, start, width value, tone] */
  var nRows = function (cut) {
    var ot = N_OT - cut, noi = N_NOI + cut;
    return [['r0', '満室想定賃料', 0, N_GPR, 'blue', my(N_GPR)], ['r1', '空室・貸倒れ', N_EGI, N_VAC, 'red', my(-N_VAC)],
      ['r2', '回収賃料', 0, N_EGI, 'blue', my(N_EGI)], ['r3', '運営費', noi, ot, 'red', my(-ot)], ['r4', 'NOI', 0, noi, 'green', my(noi)]];
  };
  var nPaintRows = function (a, cut) {
    nRows(cut).forEach(function (r) {
      a.css(kn.id(r[0]), 'width', Math.round(r[3] * N_PX) + 'px'); a.move(kn.id(r[0]), N_X0 + Math.round(r[2] * N_PX), kn.Y[r[0]]);
      a.text(kn.id(r[0]), r[5]);
    });
  };
  kn.Y = { r0: 40, r1: 82, r2: 124, r3: 166, r4: 208 };
  var N_RK = 'r0 r1 r2 r3 r4', N_LK = 'q0 q1 q2 q3 q4';
  var nOpex = hd(f('運営費:年 {0}', my(N_OT))) + N_OPEX.map(function (r) { return fld(r[0], my(r[1])); }).join('');
  var nCell = function (k, noi, on) {
    var c = N_CAPS[k];
    return '<b>' + f('キャップ {0}%', c.toFixed(1)) + '</b><span class="crx-big">' + my(nVal(noi, c)) + '</span>';
  };
  S.push({
    level: 'mid', id: 'cr-noi-cap', title: 'NOIとキャップレート:建物の値付け', pillar: '評価', file: 'noi-cap.md',
    tag: '収益物件は<b>純収益(NOI)</b>から値付けします:価値 = NOI ÷ <b>キャップレート</b>。',
    code: N3.code,
    html: nRows(0).map(function (r, k) {
      return kn.box('q' + k, 20, kn.Y[r[0]] + 6, r[1], { w: 200, cls: 'crx-cap crx-r' }) +
        kn.box(r[0], N_X0 + Math.round(r[2] * N_PX), kn.Y[r[0]], r[5], { w: Math.round(r[3] * N_PX), h: 32, cls: 'crx-seg ' + r[4] });
    }).join('') +
      kn.box('opx', 230, 254, nOpex, { w: 420, cls: 'card red crx-card' }) +
      kn.box('notn', 230, 254, hd('NOIより下の項目') + '<div class="row"><span class="chip">借入金利</span><span class="chip">減価償却</span><span class="chip">法人税</span><span class="chip">大規模修繕</span></div>' +
        li('NOIは所有者の資金調達ではなく<b>建物</b>そのものを表すので、建物どうしを比べられます。'), { w: 520, cls: 'card gray crx-card' }) +
      kn.box('fx', 20, 262, hd('キャップレート') + li(f('類似のオフィスは NOI ÷ 価格 ≈ <b>{0}%</b> となる価格で売れました。', N_CAP)) +
        li(f('価値 = <b>{0}</b> ÷ <b>{1}%</b>', my(N_NOI), N_CAP)), { w: 300, cls: 'card purple crx-card' }) +
      N_CAPS.map(function (c, k) { return kn.box('v' + k, 340 + k * 150, 270, nCell(k, N_NOI), { w: 138, h: 90, cls: 'crx-cell ' + (k === 1 ? 'purple' : 'gray') }); }).join('') +
      kn.box('lw', 340, 366, 'キャップレートが低い = 価格が高い(リスクが低いと見られる)', { w: 438, cls: 'crx-cap crx-c' }) +
      kn.box('lv', 20, 262, hd('てこ') + li(f('省エネと契約の見直しで費用を年 <b>{0}</b> 削減。', my(N_CUT))) +
        li(f('{0}% では、NOI ¥1 が約 ¥{1} の価値になります。', N_CAP, (100 / N_CAP).toFixed(1))), { w: 300, cls: 'card green crx-card' }) +
      kn.moral('価値 = NOI ÷ キャップレート'),
    steps: [
      { line: N3.at('h', 'gpr'), say: f('まず<b>満室想定賃料</b>から。{0} m² を月 ¥{1}/m² で、年 {2} です。', num(N_AREA), num(N_RENT), my(N_GPR)), run: function (a) {
        kn.paint(a, 'q0 r0'); nPaintRows(a, 0);
      }, wait: 3600 },
      { line: N3.at('vac'), say: f('空室もあり、支払いが遅れるテナントもいます。<b>空室・貸倒れ</b>を {0}% 見込むと、実際の回収額は {1} です。', N_VACP, my(N_EGI)), run: function (a) {
        kn.paint(a, 'q0 q1 q2 r0 r1 r2'); nPaintRows(a, 0);
      }, wait: 3800 },
      { line: N3.at('opex'), say: f('所有者は<b>運営費</b>を払います。管理、保守、共用部の光熱費、固定資産税、保険。合計 {0} です。', my(N_OT)), run: function (a) {
        kn.paint(a, 'q0 q1 q2 q3 r0 r1 r2 r3 opx'); nPaintRows(a, 0);
      }, wait: 4200 },
      { line: N3.at('noi', 'not'), say: f('残りが<b>NOI</b>、年 {0} です。金利、減価償却、税金は含めないので、NOIは建物そのものを表します。', my(N_NOI)), run: function (a) {
        kn.paint(a, N_LK + ' ' + N_RK + ' notn'); nPaintRows(a, 0);
      }, wait: 4200 },
      { line: N3.at('h2', 'cap'), say: f('<b>キャップレート</b>は市場が決めます。最近売れた類似の建物の NOI ÷ 価格 です。ここでは {0}% です。', N_CAP), run: function (a) {
        kn.paint(a, N_LK + ' ' + N_RK + ' fx'); nPaintRows(a, 0);
      }, wait: 4000 },
      { line: N3.at('val'), say: f('価値 = NOI ÷ キャップレート = {0} ÷ {1}% = <b>{2}</b>。最初のレベルの売却価格と一致します。', my(N_NOI), N_CAP, my(N_VAL)), run: function (a) {
        kn.paint(a, N_LK + ' ' + N_RK + ' fx v1'); nPaintRows(a, 0); a.text(kn.id('v1'), nCell(1, N_NOI));
      }, wait: 4000 },
      { line: N3.at('sens'), say: f('キャップレートが少し動くだけで価格は大きく動きます。{0}% なら {1}、{2}% なら {3} です。', N_CAPS[0], my(nVal(N_NOI, N_CAPS[0])), N_CAPS[2].toFixed(1), my(nVal(N_NOI, N_CAPS[2]))), run: function (a) {
        kn.paint(a, N_LK + ' ' + N_RK + ' fx v0 v1 v2 lw'); nPaintRows(a, 0);
        [0, 1, 2].forEach(function (k) { a.text(kn.id('v' + k), nCell(k, N_NOI)); });
      }, wait: 4400 },
      { line: N3.at('h3', 'lever'), say: f('運営費を年 {0} 削ると、NOIは {1} になります。{2}% で、建物の価値は <b>{3}</b> になります。', my(N_CUT), my(N_NOI2), N_CAP, my(N_VAL2)), run: function (a) {
        kn.paint(a, N_LK + ' ' + N_RK + ' lv v1'); nPaintRows(a, N_CUT); a.text(kn.id('v1'), nCell(1, N_NOI2)); a.flash(kn.id('v1'));
      }, wait: 4400 },
      { line: N3.at('noi', 'val', 'lever'), say: f('だから所有者は1円のコストも気にします。キャップレート {0}% では、NOIが ¥1 増えると価値は約 ¥{1} 増えます。', N_CAP, (100 / N_CAP).toFixed(1)), run: function (a) {
        kn.paint(a, N_LK + ' ' + N_RK + ' lv v1 moral'); nPaintRows(a, N_CUT); a.text(kn.id('v1'), nCell(1, N_NOI2));
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cr-earned-value': {
      facts: [
        ['BAC', '完成時総予算:その作業の承認済み予算の総額。'],
        ['PV / EV / AC', '計画価値、出来高価値、実コスト。すべて金額で、基準日までの累計です。'],
        ['SPI = EV ÷ PV', '1.0未満:計画より作業が進んでいない。'],
        ['CPI = EV ÷ AC', '1.0未満:1円使っても1円分の計画作業ができていない。'],
        ['EAC = BAC ÷ CPI', 'コスト効率が変わらない場合のよく使う予測式。他の式もあります。'],
        ['出来高の計上ルール', '作業をどう出来高とみなすか:施工済みの数量、マイルストーン、作業ごとの0/50/100%など。']
      ],
      pitfalls: [
        '実コストを計画と比べる。「多く使った」と「多く進んだ」を混同します。',
        '数えた数量やマイルストーンではなく、「進捗率」の勘でEVを測る。',
        '終盤の良いSPIを成功と読む。工事が遅れていても、作業が終わるにつれSPIは1.0に戻っていきます。'
      ],
      uses: [
        '大規模な建設・インフラ工事の月次コスト報告。',
        '下請の出来高請求を、実測した作業量と照合する。',
        '早期警報:CPIが約0.9を下回ったら挽回計画を立てる。'
      ],
      interview: [
        { q: '計画より支出が少ないプロジェクトは予算内と言えますか?', a: 'そうとは限りません。出来高価値が必要です。作業が少なければ、工程遅れとコスト超過が同時に起きていることもあります。コストはEVとAC、工程はEVとPVで比べます。' },
        { q: 'CPI 0.85 は何を意味しますか?', a: '1円使っても0.85円分の計画作業しかできていないということです。このままなら最終コストはおよそ予算 ÷ 0.85、約18%超過になります。' }
      ]
    },
    'cr-bim-cde': {
      facts: [
        ['BIM', 'ビルディング・インフォメーション・モデリング:データ(種類、寸法、メーカー、コスト)を持つ3Dモデルを、建物の生涯にわたって使うこと。'],
        ['BIMレベル0〜3', '英国発の成熟度の尺度。プロジェクトがどれだけ情報を共有できているかを表すのによく使われます。'],
        ['ISO 19650', 'BIMを使った情報管理の国際規格。CDEの流れも含みます。'],
        ['CDEの状態', '作業中、共有、公開、保管。'],
        ['統合モデル', '閲覧とチェックのために分野別モデルを重ねたもの。各チームは自分のモデルの担当を持ち続けます。'],
        ['4D / 5D', 'モデルを工程(4D)や数量・コスト(5D)とつなげたもの。'],
        ['COBie', '設備データを施設管理者に引き渡すための一般的な形式。']
      ],
      pitfalls: [
        '標準、命名、責任分担を決める前にBIMソフトを買う。',
        '統合モデルを誰でも編集できるものとして扱う。各モデルの担当ははっきりさせておく必要があります。',
        '設備データを引き渡しまで放置し、集める時間も予算も誰にもない。'
      ],
      uses: [
        '施工前の干渉チェックで現場の手戻りを減らす。',
        '積算や出来高請求の確認のための数量拾い。',
        '施設管理のための資産台帳と保守計画に情報を渡す。'
      ],
      interview: [
        { q: '共通データ環境とは何ですか?', a: 'プロジェクトのすべての情報を置く、合意された場所と手順です。各ファイルは作業中、共有、公開、保管といった状態を持ち、誰もがどの版を使ってよいか分かります。' },
        { q: '一つのモデルを作らず、なぜモデルを統合するのですか?', a: '各分野が自分のモデルの担当と責任を持ち、自分のツールで作業できる一方、重ねた画面で干渉チェックと調整もできるからです。' }
      ]
    },
    'cr-noi-cap': {
      facts: [
        ['満室想定賃料(GPR)', 'すべての区画が現在の賃料で埋まった場合の賃料。'],
        ['実効総収入(EGI)', '満室想定賃料から空室・貸倒れを引いたもの(その他収入があれば加える)。'],
        ['NOI', '実効総収入から運営費を引いたもの。借入金利、減価償却、法人税、大規模な資本的支出の前の数字です。'],
        ['キャップレート', 'NOI ÷ 価値。類似の建物の最近の取引から読み取ります。'],
        ['直接還元法', '価値 = 安定時のNOI ÷ キャップレート。評価方法の一つです(他にDCF法、取引事例比較法)。']
      ],
      pitfalls: [
        '空室が異常な年や一時的な費用を含む1年のNOIを使う。安定時のNOIを使います。',
        '借入金利を運営費に入れる。借入の違う建物どうしを比べられなくなります。',
        'キャップレートの小さな変化が価値を大きく動かすことを忘れる。4.8%から5.0%で価値は4%下がります。',
        'これを投資助言と受け取る。例の数字を使った一般的な学習用の内容です。'
      ],
      uses: [
        'オフィス、店舗、マンションの売買時の鑑定や簡易な価格チェック。',
        'アセットマネージャーが、費用削減や賃料上昇がどれだけ価値を生むかを示す。',
        '金融機関が価値とNOIをもとに融資額を決める。'
      ],
      interview: [
        { q: 'NOIが ¥240M、キャップレートが4.8%です。価値はいくらですか?', a: '¥240M ÷ 0.048 = ¥5,000M.' },
        { q: 'キャップレートが低いと価格が高くなるのはなぜですか?', a: '価値 = NOI ÷ キャップレートだからです。買主は安全または成長すると見る建物には低い利回りを受け入れるので、同じNOIでも高く払います。' }
      ]
    }
  });
})();
