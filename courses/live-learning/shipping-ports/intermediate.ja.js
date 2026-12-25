/* Shipping & Ports track: Intermediate lessons (level 'mid'): the milestones of one import box, the IT systems
 * and messages of a port (sample architecture), and the KPIs of a container terminal.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared shp-) + intermediate.css (shp2-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="shp-li' + (c ? ' shp-' + c : '') + '">' + h + '</div>'; };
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
    var id = function (k) { return 'shp2-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral shp-moral hidden' }); },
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

  /* ======================= 1. The journey of an import box ======================= */
  var N1 = notes('sp-box-journey', [
    ['h', '# 輸入コンテナ1本の9つのマイルストーン'],
    ['book', '1 ブッキング: 船社がスペースを確定し、空コンテナを出す'],
    ['gin', '2 ゲートイン: 詰めた箱が輸出ターミナルに入る'],
    ['load', '3 本船に積まれ、船が出港'],
    ['bl', '4 B/L発行。書類が買主へ'],
    ['dis', '5 輸入ターミナルで荷揚げ'],
    ['cus', '6 輸入許可: 輸入申告が通る'],
    ['do', '7 D/O（荷渡指図書）: 船社がコンテナを引き渡す（運賃支払済み）'],
    ['gout', '8 トラックでゲートアウトし荷受人へ'],
    ['mt', '9 空コンテナをデポへ返却'],
    ['b1', ''],
    ['h2', '# マイルストーンはすべてイベント'],
    ['ev', 'どこかのシステムが記録する: 何が、どの箱で、どこで、いつ'],
    ['b2', ''],
    ['h3', '# 輸入滞留時間'],
    ['dw', '滞留 = ゲートアウト時刻 − 荷揚げ時刻']
  ]);
  /* box KMLU 482931 (fictional) from Shanghai to Tokyo; time = [day, hour, minute], day 0 = sailing day */
  var EV = [
    ['book', 'ブッキング確定', '船社のブッキングシステム', '上海', [-10, 9, 0]],
    ['gin', 'ゲートイン（実入り）', 'ターミナルのTOS', '上海のターミナル', [-2, 14, 20]],
    ['load', '本船に積載', 'ターミナルのTOS', '上海のターミナル', [-1, 3, 10]],
    ['bl', 'B/L発行', '船社の書類システム', '上海', [0, 10, 0]],
    ['dis', '荷揚げ', 'ターミナルのTOS', '東京のターミナル', [18, 6, 40]],
    ['cus', '輸入許可', '通関システム', '東京', [19, 11, 0]],
    ['do', 'D/O（荷渡指図書）', '船社の書類システム', '東京', [19, 15, 30]],
    ['gout', 'ゲートアウト（実入り）', 'ターミナルのゲート', '東京のターミナル', [21, 9, 40]],
    ['mt', '空コンテナ返却', 'デポのシステム', '東京のデポ', [23, 13, 0]]
  ];
  var hrs = function (t) { return t[0] * 24 + t[1] + t[2] / 60; };
  var stamp = function (t) { return 'Day ' + (t[0] < 0 ? '−' + (-t[0]) : t[0]) + ' · ' + (t[1] < 10 ? '0' : '') + t[1] + ':' + (t[2] < 10 ? '0' : '') + t[2]; };
  var J_DWELL = Math.round(hrs(EV[7][4]) - hrs(EV[4][4])), J_SEA = EV[4][4][0] - EV[3][4][0];
  if (J_DWELL !== 75 || J_SEA !== 18 || EV.length !== 9) throw new Error('sp-box-journey: data drifted');
  var k1 = kit('j');
  /* node positions: row 1 left to right (export), row 2 right to left (import) */
  var J_POS = [[30, 30], [225, 30], [420, 30], [615, 30], [640, 176], [485, 176], [330, 176], [175, 176], [20, 176]];
  var J_W = [150, 150, 150, 150, 140, 140, 140, 140, 140];
  var J_TONE = ['blue', 'blue', 'blue', 'purple', 'green', 'red', 'purple', 'green', 'gray'];
  var J_NAME = ['ブッキング', 'ゲートイン', '積載・出港', 'B/L発行', '荷揚げ', '輸入許可', 'D/O（荷渡指図書）', 'ゲートアウト', '空コンテナ返却'];
  var jNodes = EV.map(function (e, k) { return 'n' + k; }).join(' ');
  var jUpto = function (n) { var o = []; for (var k = 0; k < n; k++) o.push('n' + k); return o.join(' '); };
  var jBox = function (a, k) { var p = J_POS[k]; a.move(k1.id('box'), p[0] + J_W[k] / 2 - 18, p[1] - 14); };
  var jStat = function (a, k, extra) {
    var e = EV[k];
    a.text(k1.id('stat'), hd('イベント ' + (k + 1) + ' / 9 · コンテナ KMLU 482931') + fld('何が', e[1]) + fld('どこで', e[3]) + fld('いつ', stamp(e[4])) + fld('記録者', e[2]) + (extra || ''));
  };
  var jOn = function (a, n) { k1.mark(a, jNodes, jUpto(n), 'shp-on'); };
  var J_ROW = EV.map(function (e) {
    return '<tr><td>' + e[1] + '</td><td>' + e[3] + '</td><td class="shp-n">' + stamp(e[4]) + '</td><td>' + e[2] + '</td></tr>';
  }).join('');
  S.push({
    level: 'mid', id: 'sp-box-journey', title: '輸入コンテナの旅', pillar: '業務プロセス', file: 'box-journey.md',
    tag: '1本のコンテナは<b>9つのマイルストーン</b>を通り、その一つ一つがどこかのシステムが記録する<b>イベント</b>です。',
    code: N1.code,
    html: svg(
        k1.wire('r1', 'M 180 59 L 225 59 M 375 59 L 420 59 M 570 59 L 615 59', { cls: 'shp-wb' }) +
        k1.wire('sea', 'M 765 76 C 800 104 800 150 780 190', { cls: 'shp-wb shp-thick' }) +
        k1.wire('r2', 'M 640 205 L 625 205 M 485 205 L 470 205 M 330 205 L 315 205 M 175 205 L 160 205', { cls: 'shp-wg' })) +
      EV.map(function (e, k) {
        return k1.box('n' + k, J_POS[k][0], J_POS[k][1], '<b>' + J_NAME[k] + '</b><small>' + e[3] + '</small>', { w: J_W[k], h: 58, cls: 'shp-node ' + J_TONE[k] });
      }).join('') +
      k1.box('days', 630, 118, J_SEA + ' 日間の航海', { w: 120, cls: 'shp-tag blue' }) +
      k1.box('box', 90, 32, '箱', { w: 36, h: 18, cls: 'shp-tok amber' }) +
      k1.box('stat', 20, 256, '', { w: 760, cls: 'card gray shp-card shp2-stat' }) +
      k1.box('log', 20, 24, hd('コンテナ KMLU 482931 のイベントログ') +
        '<table class="shp-tbl"><tr><th>イベント</th><th>場所</th><th class="shp-n">日時</th><th>記録者</th></tr>' + J_ROW + '</table>', { w: 760, cls: 'card blue shp-card' }) +
      k1.box('dwl', 20, 330, '荷揚げ ' + stamp(EV[4][4]) + ' → ゲートアウト ' + stamp(EV[7][4]) + ' = <b>' + J_DWELL + ' 時間</b>の輸入滞留', { w: 760, cls: 'shp-tag amber' }) +
      k1.moral('全員が「よし」と言って初めてコンテナは動く'),
    steps: [
      { line: N1.at('h', 'book'), say: '上海の荷主が船社にスペースを<b>ブッキング</b>します。船社は確定し、デポから<b>空コンテナ</b>を出します。', run: function (a) {
        k1.paint(a, jNodes + ' box stat'); k1.wires(a, 'r1 sea r2'); jOn(a, 1); jBox(a, 0); jStat(a, 0);
      }, wait: 3600 },
      { line: N1.at('gin'), say: '荷主がコンテナに詰め、トラックが輸出ターミナルへ運びます。ゲートが<b>ゲートイン</b>を記録します。ターミナルが持つ最初のイベントです。', run: function (a) {
        k1.paint(a, jNodes + ' box stat'); k1.wires(a, 'r1 sea r2'); jOn(a, 2); jBox(a, 1); jStat(a, 1);
      }, wait: 3600 },
      { line: N1.at('load'), say: '岸壁クレーンがコンテナを計画したスロットに<b>積み</b>、船はループへ出港します。', run: function (a) {
        k1.paint(a, jNodes + ' box stat'); k1.wires(a, 'r1 sea r2'); jOn(a, 3); jBox(a, 2); jStat(a, 2);
      }, wait: 3400 },
      { line: N1.at('bl'), say: '船社が<b>船荷証券</b>を発行します。コンテナが海上にいる間に書類は買主へ届きます。航海は ' + J_SEA + ' 日間です。', run: function (a) {
        k1.paint(a, jNodes + ' box stat days'); k1.wires(a, 'r1 sea r2'); jOn(a, 4); jBox(a, 3); jStat(a, 3);
      }, wait: 3800 },
      { line: N1.at('dis'), say: '東京でコンテナが<b>荷揚げ</b>され、ヤードに積まれます。ここで滞留時間の時計が動き出します。', run: function (a) {
        k1.paint(a, jNodes + ' box stat days'); k1.wires(a, 'r1 sea r2'); jOn(a, 5); jBox(a, 4); jStat(a, 4);
      }, wait: 3400 },
      { line: N1.at('cus', 'do'), say: '2つの鍵が開く必要があります。<b>税関</b>が輸入申告を許可し、運賃が払われたら船社が<b>D/O</b>を出します。', run: function (a) {
        k1.paint(a, jNodes + ' box stat days'); k1.wires(a, 'r1 sea r2'); jOn(a, 7); jBox(a, 6);
        jStat(a, 6, li('輸入許可: 完了 (' + stamp(EV[5][4]) + ')', 'ok') + li('D/O: 完了 (' + stamp(EV[6][4]) + ')', 'ok'));
      }, wait: 4200 },
      { line: N1.at('gout', 'mt'), say: 'それで初めてトラックが引き取れます: <b>ゲートアウト</b>。荷を降ろした後、空コンテナはデポに戻り、旅は終わります。', run: function (a) {
        k1.paint(a, jNodes + ' box stat days'); k1.wires(a, 'r1 sea r2'); jOn(a, 9); jBox(a, 7); a.later(900, function () { jBox(a, 8); });
        jStat(a, 8);
      }, wait: 4000 },
      { line: N1.at('h2', 'ev'), say: 'マイルストーンはそれぞれ別のシステムが書く状態<b>イベント</b>です。船社、ターミナル、税関、デポ。合わせるとコンテナの物語になります。', run: function (a) {
        k1.paint(a, 'log'); k1.wires(a, '');
      }, wait: 4200 },
      { line: N1.at('h3', 'dw'), say: '2つのイベントから重要なKPIが出ます: <b>輸入滞留時間</b> = ゲートアウト − 荷揚げ = <b>' + J_DWELL + ' 時間</b>。滞留が長いとヤードが埋まります。', run: function (a) {
        k1.paint(a, 'log dwl moral'); k1.wires(a, '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Port IT: systems and messages ======================= */
  var N2 = notes('sp-port-systems', [
    ['h', '# ターミナルの頭脳'],
    ['tos', 'TOS（ターミナルオペレーティングシステム）: バース、ヤード、クレーンの計画'],
    ['b1', ''],
    ['h2', '# 船が着く前のメッセージ'],
    ['bap', 'BAPLIE: ベイプラン。どの箱がどのスロットにあるか'],
    ['cop', 'COPRAR: 積む箱と降ろす箱のリスト'],
    ['b2', ''],
    ['h3', '# 寄港中と寄港後'],
    ['wo', '作業指示がクレーンとヤード機器へ'],
    ['coa', 'COARRI: 実際に積み降ろした箱の報告'],
    ['b3', ''],
    ['h4', '# ターミナルのまわり'],
    ['cus', '通関システム: 申告が入り、許可が出る'],
    ['pcs', '港湾コミュニティシステム: 多数の接続の代わりにハブ1つ'],
    ['gate', 'ゲート: カメラが番号を読む。CODECOがゲートイン/アウトを報告'],
    ['data', 'データ基盤: イベントがKPIとAI予測になる']
  ]);
  var A_N = 6, A_P2P = A_N * (A_N - 1) / 2, A_HUB = A_N;
  if (A_P2P !== 15 || A_HUB !== 6) throw new Error('sp-port-systems: data drifted');
  var k2 = kit('s');
  var A_NODE = [
    ['line', 20, 40, '船社', 'ブッキング · 積付計画', 'blue'],
    ['fwd', 20, 190, 'フォワーダー / 通関業者', 'ブッキング · 申告', 'purple'],
    ['cus', 20, 330, '通関システム', '申告 · 許可', 'red'],
    ['pcs', 315, 330, '港湾コミュニティシステム', '共有のハブ1つ', 'amber'],
    ['tos', 300, 172, 'ターミナルオペレーティングシステム', 'バース · ヤード · クレーン計画', 'green'],
    ['eq', 610, 40, 'クレーンとヤード機器', '画面に作業指示', 'gray'],
    ['gate', 610, 190, 'ゲートカメラ（OCR）', 'コンテナと車両の番号を読む', 'gray'],
    ['data', 610, 330, 'データ基盤', 'イベント → KPI、AI', 'purple']
  ];
  var aAll = A_NODE.map(function (n) { return n[0]; }).join(' ');
  var aInfo = function (a, h, rows) { a.text(k2.id('info'), hd(h) + rows.map(function (r) { return li(r); }).join('')); };
  var A_W = 'wl weq wg wf wc wp wd';
  S.push({
    level: 'mid', id: 'sp-port-systems', title: '港のIT: システムとメッセージ', pillar: 'システム', file: 'port-systems.md',
    tag: 'ターミナルは1つの<b>TOS</b>で動き、多くのパートナーが<b>標準メッセージ</b>でデータを送り、読み取ります。',
    code: N2.code,
    html: svg(
        k2.wire('wl', 'M 190 71 L 300 192', { cls: 'shp-wb' }) +
        k2.wire('weq', 'M 500 192 L 610 71', { cls: 'shp-wl' }) +
        k2.wire('wg', 'M 610 221 L 500 221', { cls: 'shp-wl' }) +
        k2.wire('wf', 'M 190 221 L 340 330', { cls: 'shp-wa' }) +
        k2.wire('wc', 'M 190 361 L 315 361', { cls: 'shp-wr' }) +
        k2.wire('wp', 'M 400 330 L 400 256', { cls: 'shp-wa' }) +
        k2.wire('wd', 'M 500 250 L 610 352', { cls: 'shp-wl' })) +
      A_NODE.map(function (n) {
        return k2.box(n[0], n[1], n[2], '<b>' + n[3] + '</b><small>' + n[4] + '</small>', { w: n[0] === 'tos' ? 200 : 170, h: n[0] === 'tos' ? 84 : 62, cls: 'shp-node ' + n[5] });
      }).join('') +
      k2.box('info', 222, 20, '', { w: 356, cls: 'card gray shp-card shp2-info' }) +
      k2.moral('イベントとメッセージが正しければ、どのシステムもデータを信頼できる'),
    steps: [
      { line: N2.at('h', 'tos'), say: '中心にあるのは<b>ターミナルオペレーティングシステム</b>（TOS）です。船にどのバースを割り当てるか、各コンテナをどこに積むか、各クレーンが次に何をするかを計画します。', run: function (a) {
        k2.paint(a, 'tos info'); k2.wires(a, ''); k2.mark(a, aAll, 'tos', 'shp-on');
        aInfo(a, 'TOSの計画', ['バース計画: どの船を、どの岸壁に、いつ', 'ヤード計画: すべての箱に置き場所', 'クレーン計画: すべての荷役の順番']);
      }, wait: 3800 },
      { line: N2.at('h2', 'bap'), say: '到着前に船社が<b>BAPLIE</b>を送ります。どの箱が船のどのスロットにあるかを示すベイプランです。', run: function (a) {
        k2.paint(a, 'tos line info'); k2.wires(a, 'wl'); k2.mark(a, aAll, 'line', 'shp-on');
        a.send(k2.id('line'), k2.id('tos'), 'BAPLIE');
        aInfo(a, 'UN/EDIFACTメッセージ', ['どの船社とターミナルも読める標準形式', '<b>BAPLIE</b> = ベイプラン（何がどこに積まれているか）']);
      }, wait: 3800 },
      { line: N2.at('cop'), say: '<b>COPRAR</b>はここで降ろす箱と積む箱を並べます。TOSはこれでクレーンの順番とヤードの置き場所を計画します。', run: function (a) {
        k2.paint(a, 'tos line info'); k2.wires(a, 'wl'); k2.mark(a, aAll, 'tos', 'shp-on');
        a.send(k2.id('line'), k2.id('tos'), 'COPRAR');
        aInfo(a, '寄港を計画', ['<b>COPRAR</b> = 積み・降ろしリスト', 'TOSがクレーンの順番を組む', '箱ごとにヤードの置き場所を選ぶ']);
      }, wait: 3800 },
      { line: N2.at('h3', 'wo', 'coa'), say: '寄港中は<b>作業指示</b>がクレーンとヤード機器の画面に流れます。終わるとTOSは<b>COARRI</b>を送ります。実際に動かした内容です。', run: function (a) {
        k2.paint(a, 'tos line eq info'); k2.wires(a, 'wl weq'); k2.mark(a, aAll, 'eq', 'shp-on');
        a.send(k2.id('tos'), k2.id('eq'), '作業指示');
        a.later(1200, function () { a.send(k2.id('tos'), k2.id('line'), 'COARRI'); });
        aInfo(a, '実行と報告', ['荷役は1回ごとに機器の画面で確定', '<b>COARRI</b> = 積み降ろし実績の報告', '船社が自社の記録を更新']);
      }, wait: 4200 },
      { line: N2.at('h4', 'cus'), say: 'フォワーダーが<b>通関システム</b>（日本ではNACCS）に輸入申告をします。許可の決定はターミナルに届かなければなりません。', run: function (a) {
        k2.paint(a, 'tos line eq fwd cus pcs info'); k2.wires(a, 'wl weq wf wc wp'); k2.mark(a, aAll, 'cus', 'shp-on');
        a.send(k2.id('fwd'), k2.id('cus'), '申告');
        a.later(1100, function () { a.send(k2.id('cus'), k2.id('pcs'), '許可'); });
        aInfo(a, '税関', ['申告: 貨物、価格、HSコード', 'リスク審査の後に<b>許可</b>', '許可がなければゲートアウトなし']);
      }, wait: 4200 },
      { line: N2.at('pcs'), say: '関係者が ' + A_N + ' 者いると、各ペアをつなぐのに <b>' + A_P2P + '</b> 本のインターフェースが要ります。<b>港湾コミュニティシステム</b>は1つのハブで、わずか ' + A_HUB + ' 本で済みます。', run: function (a) {
        k2.paint(a, 'tos line eq fwd cus pcs info'); k2.wires(a, 'wl weq wf wc wp'); k2.mark(a, aAll, 'pcs', 'shp-on');
        a.send(k2.id('pcs'), k2.id('tos'), '許可');
        aInfo(a, 'なぜハブか', ['1対1: n × (n − 1) ÷ 2 = <b>' + A_P2P + '</b> 本', 'ハブ1つ経由: <b>' + A_HUB + '</b> 本', '各者は1回だけ接続']);
      }, wait: 4400 },
      { line: N2.at('gate'), say: 'ゲートでは<b>カメラ</b>がコンテナと車両の番号を読みます。TOSは許可とブッキングを確認し、船社に<b>CODECO</b>のゲート報告を送ります。', run: function (a) {
        k2.paint(a, 'tos line eq fwd cus pcs gate info'); k2.wires(a, 'wl weq wg wf wc wp'); k2.mark(a, aAll, 'gate', 'shp-on');
        a.send(k2.id('gate'), k2.id('tos'), 'コンテナ番号');
        a.later(1100, function () { a.send(k2.id('tos'), k2.id('line'), 'CODECO'); });
        aInfo(a, 'ゲート', ['OCRが番号を読む。紙は不要', '確認: 許可、D/O、ブッキング', '<b>CODECO</b> = ゲートイン / ゲートアウトの報告']);
      }, wait: 4200 },
      { line: N2.at('data'), say: 'すべてのイベントは<b>データ基盤</b>にも入ります。滞留、クレーンの速さ、ゲート時間を測り、AI予測を学習させる場所です。', run: function (a) {
        k2.paint(a, aAll + ' info'); k2.wires(a, A_W); k2.mark(a, aAll, 'data', 'shp-on');
        a.send(k2.id('tos'), k2.id('data'), 'イベント');
        aInfo(a, 'データ基盤', ['全イベントのコピー', 'KPIダッシュボード', '予測: 到着時刻、ヤードの負荷']);
      }, wait: 4200 },
      { line: N2.at('tos', 'pcs', 'data'), say: 'これが全体像です。TOS1つ、標準メッセージ、共有ハブ、データ層。港のITプロジェクトの多くは、このうち1つを変えるものです。', run: function (a) {
        k2.paint(a, aAll + ' info moral'); k2.wires(a, A_W); k2.mark(a, aAll, '', 'shp-on');
        aInfo(a, '参考アーキテクチャ', ['パートナー → メッセージ → TOS', 'TOS → 機器とゲート', 'すべて → データ基盤']);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Terminal KPIs ======================= */
  var N3 = notes('sp-terminal-kpis', [
    ['h', '# バースで（1回の寄港）'],
    ['call', '停泊30 h、クレーン作業25 h、2,400回'],
    ['gcp', 'クレーン生産性 = 荷役回数 ÷ クレーン時間'],
    ['bp', 'バース生産性 = 荷役回数 ÷ 停泊時間'],
    ['b1', ''],
    ['h2', '# 1週間で見る'],
    ['occ', 'バース占有率 = 使用時間 ÷ 利用可能時間'],
    ['q', '約75〜80%を超えると、船が待ち始める'],
    ['b2', ''],
    ['h3', '# ヤードとゲート'],
    ['yard', 'ヤード使用率 = ヤード内のTEU ÷ ヤード能力'],
    ['gate', 'トラックのターンタイム = ゲートアウト − ゲートイン（1台ごと）'],
    ['b3', ''],
    ['h4', '# スコアカード'],
    ['card', '少数のKPIを、式と目標つきで追う']
  ]);
  var K_MOVES = 2400, K_CR = 3, K_CH = 25, K_BH = 30;
  var K_GCP = K_MOVES / (K_CR * K_CH), K_BP = K_MOVES / K_BH;
  /* week at Minato Container Terminal: [berth, start hour, length] */
  var K_CALLS = [[0, 0, 30], [0, 40, 26], [0, 80, 34], [0, 125, 30], [1, 10, 28], [1, 50, 36], [1, 95, 30], [1, 135, 38]];
  var K_BERTHS = 2, K_WEEK = 168, K_USED = sum(K_CALLS.map(function (c) { return c[2]; }));
  var K_OCC = Math.round(100 * K_USED / (K_BERTHS * K_WEEK));
  var K_YT = 9600, K_YC = 12000, K_YU = Math.round(100 * K_YT / K_YC);
  var K_TRUCK = [38, 45, 71, 49, 58, 51], K_TT = sum(K_TRUCK) / K_TRUCK.length, K_TTGOAL = 45;
  if (K_GCP !== 32 || K_BP !== 80 || K_USED !== 252 || K_OCC !== 75 || K_YU !== 80 || K_TT !== 52) throw new Error('sp-terminal-kpis: data drifted');
  /* relative waiting time ρ ÷ (1 − ρ): a simple queue model */
  var K_RHO = [50, 60, 70, 80, 90];
  var kW = function (r) { return (r / 100) / (1 - r / 100); };
  var k3 = kit('k');
  var T_X0 = 60, T_PX = 680 / K_BH;
  var tx = function (h) { return Math.round(T_X0 + h * T_PX); };
  var W_X0 = 140, W_PX = 630 / K_WEEK;
  var C_X0 = 80, C_Y0 = 340, C_PXX = 360 / 40, C_PXY = 200 / 9;
  var cP = function (r) { return { x: Math.round(C_X0 + (r - 50) * C_PXX), y: Math.round(C_Y0 - kW(r) * C_PXY) }; };
  var cPath = 'M ' + K_RHO.map(function (r) { var p = cP(r); return p.x + ' ' + p.y; }).join(' L ');
  var K_CARD = [
    ['クレーン生産性', '荷役回数 ÷ クレーン時間', K_GCP + ' / h', '30+ / h', 'green'],
    ['バース生産性', '荷役回数 ÷ 停泊時間', K_BP + ' / h', '75+ / h', 'green'],
    ['バース占有率', '使用時間 ÷ 利用可能時間', K_OCC + '%', '上限 75%', 'amber'],
    ['ヤード使用率', 'ヤード内TEU ÷ 能力', K_YU + '%', '上限 75%', 'red'],
    ['トラックのターンタイム', 'ゲートアウト − ゲートイン', K_TT + ' 分', '上限 ' + K_TTGOAL + ' 分', 'red']
  ];
  var tBerth = 'tl t0 t1 t2 ta0 ta1 ta2 ta3';
  var tCr = 'c0 c1 c2 cl0 cl1 cl2';
  var wAll = K_CALLS.map(function (c, k) { return 'w' + k; }).join(' ') + ' wb0 wb1 wax wt';
  var qAll = 'qax qay qlab qnow qnl ' + K_RHO.map(function (r, k) { return 'qd' + k + ' qx' + k; }).join(' ');
  var yAll = []; for (var yb = 0; yb < 10; yb++) yAll.push('y' + yb); yAll = yAll.join(' ');
  var gAll = K_TRUCK.map(function (t, k) { return 'g' + k; }).join(' ') + ' ggoal';
  S.push({
    level: 'mid', id: 'sp-terminal-kpis', title: 'ターミナルのKPI: バース・ヤード・ゲート', pillar: 'KPIs', file: 'terminal-kpis.md',
    tag: '<b>式</b>のある少数のKPIで、ターミナルが速いか、満杯か、詰まっているかが分かります。',
    code: N3.code,
    html: svg(k3.wire('qa', 'M ' + C_X0 + ' 110 L ' + C_X0 + ' ' + C_Y0 + ' L ' + (C_X0 + 370) + ' ' + C_Y0, { cls: 'shp-wl', marker: 'none' }) +
        k3.wire('qc', cPath, { cls: 'shp-wr shp-thick', marker: 'none' })) +
      /* berth timeline of one call */
      k3.box('tl', 20, 30, 'Minato Container Terminal への1回の寄港 · Kumo Line の船', { w: 760, cls: 'shp-cap' }) +
      k3.box('t0', tx(0), 60, '<span>係留</span>', { w: tx(2) - tx(0), h: 34, cls: 'shp-seg gray' }) +
      k3.box('t1', tx(2), 60, '<span>クレーン作業 · ' + K_CH + ' h</span>', { w: tx(27) - tx(2), h: 34, cls: 'shp-seg green' }) +
      k3.box('t2', tx(27), 60, '<span>出港</span>', { w: tx(30) - tx(27), h: 34, cls: 'shp-seg gray' }) +
      [0, 10, 20, 30].map(function (h, k) { return k3.box('ta' + k, tx(h) - 20, 98, h + ' h', { w: 40, cls: 'shp-ax shp-c' }); }).join('') +
      [0, 1, 2].map(function (k) {
        return k3.box('cl' + k, 0, 136 + k * 40, 'クレーン ' + (k + 1), { w: tx(2) - 6, h: 30, cls: 'shp-blab' }) +
          k3.box('c' + k, tx(2), 136 + k * 40, '<span>' + num(K_MOVES / K_CR) + ' 回</span>', { w: tx(27) - tx(2), h: 30, cls: 'shp-bar blue' });
      }).join('') +
      k3.box('gcp', 60, 270, 'クレーン生産性 = ' + num(K_MOVES) + ' ÷ (' + K_CR + ' × ' + K_CH + ' h) = <b>' + K_GCP + ' 回 / h</b>', { w: 680, cls: 'shp-tag blue' }) +
      k3.box('bp', 60, 316, 'バース生産性 = ' + num(K_MOVES) + ' ÷ ' + K_BH + ' h = <b>' + K_BP + ' 回 / h</b>: 船社が実感する数字', { w: 680, cls: 'shp-tag green' }) +
      /* week of berth occupancy */
      k3.box('wt', 20, 40, 'Minato Container Terminal の1週間 · 1ブロック = 1回の寄港', { w: 760, cls: 'shp-cap' }) +
      k3.box('wb0', 20, 80, 'バース 1', { w: 110, h: 50, cls: 'shp-blab' }) +
      k3.box('wb1', 20, 150, 'バース 2', { w: 110, h: 50, cls: 'shp-blab' }) +
      K_CALLS.map(function (c, k) {
        return k3.box('w' + k, Math.round(W_X0 + c[1] * W_PX), 80 + c[0] * 70, '<span>' + c[2] + ' h</span>', { w: Math.round(c[2] * W_PX), h: 50, cls: 'shp-seg ' + (c[0] ? 'purple' : 'blue') });
      }).join('') +
      k3.box('wax', W_X0, 210, '月 → 日 · 1バース168時間', { w: 630, cls: 'shp-ax shp-c' }) +
      k3.box('occ', 60, 260, '占有率 = ' + K_USED + ' h ÷ (' + K_BERTHS + ' × ' + K_WEEK + ' h) = <b>' + K_OCC + '%</b>', { w: 680, cls: 'shp-tag amber' }) +
      /* queue curve */
      k3.box('qay', 10, 120, '待ち<br>時間', { w: 64, cls: 'shp-ax shp-c' }) +
      K_RHO.map(function (r, k) { return k3.box('qx' + k, cP(r).x - 22, C_Y0 + 6, r + '%', { w: 44, cls: 'shp-ax shp-c' }); }).join('') +
      k3.box('qax', C_X0, C_Y0 + 26, 'バース占有率', { w: 360, cls: 'shp-ax shp-c' }) +
      k3.box('qnow', cP(75).x - 6, cP(75).y - 6, '', { w: 12, h: 12, cls: 'shp-dot amber' }) +
      k3.box('qnl', cP(75).x - 150, cP(75).y - 40, '今週: ' + K_OCC + '%', { w: 130, cls: 'shp-tag amber' }) +
      K_RHO.map(function (r, k) { var p = cP(r); return k3.box('qd' + k, p.x - 6, p.y - 6, '', { w: 12, h: 12, cls: 'shp-dot red' }); }).join('') +
      k3.box('qlab', 470, 80, hd('なぜバースを埋め切らない？') +
        li('船は均等には着きません。占有率が上がるほど、船が着いたときにバースがふさがっている確率も上がります。') +
        li('この単純なモデルでは、90%での待ちは70%のときの <b>' + Math.round(kW(90) / kW(70) * 10) / 10 + '倍</b>です。') +
        li('だからターミナルは100%よりずっと前に新しいバースを計画します。'), { w: 310, cls: 'card red shp-card' }) +
      /* yard */
      k3.box('yl', 20, 40, 'コンテナヤード · 10ブロック · 能力 ' + num(K_YC) + ' TEU', { w: 760, cls: 'shp-cap' }) +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) {
        return k3.box('y' + k, 30 + (k % 5) * 150, 80 + Math.floor(k / 5) * 90, '<div class="shp2-fill"></div><span>' + (k < 8 ? '満杯' : '空き') + '</span>', { w: 130, h: 70, cls: 'shp2-blk' + (k < 8 ? ' shp2-full' : '') });
      }).join('') +
      k3.box('yu', 60, 270, 'ヤード使用率 = ' + num(K_YT) + ' ÷ ' + num(K_YC) + ' TEU = <b>' + K_YU + '%</b>', { w: 680, cls: 'shp-tag red' }) +
      k3.box('yn', 60, 316, li('約75%を超えると箱が埋もれます。トラックが求める箱に届くまで、クレーンは他の箱を動かさなければなりません（<b>リハンドル</b>）。'), { w: 680, cls: 'shp-card' }) +
      /* gate */
      k3.box('gl', 20, 40, '今朝のトラック6台 · ゲートインからゲートアウトまでの分', { w: 760, cls: 'shp-cap' }) +
      K_TRUCK.map(function (t, k) {
        return k3.box('g' + k, 120, 76 + k * 34, '<span>' + t + ' 分</span>', { w: t * 7, h: 26, cls: 'shp-bar ' + (t > K_TTGOAL ? 'red' : 'green') });
      }).join('') +
      K_TRUCK.map(function (t, k) { return k3.box('gt' + k, 20, 76 + k * 34, 'トラック ' + (k + 1), { w: 92, h: 26, cls: 'shp-blab' }); }).join('') +
      k3.box('ggoal', 120 + K_TTGOAL * 7, 70, '', { w: 2, h: 210, cls: 'shp2-goal' }) +
      k3.box('gtt', 60, 300, '平均ターンタイム = ' + sum(K_TRUCK) + ' ÷ ' + K_TRUCK.length + ' = <b>' + K_TT + ' 分</b> · 目標 ' + K_TTGOAL + ' 分', { w: 680, cls: 'shp-tag red' }) +
      /* scorecard */
      k3.box('card', 20, 30, hd('週次スコアカード · Minato Container Terminal') +
        '<table class="shp-tbl"><tr><th>KPI</th><th>式</th><th class="shp-n">今週</th><th class="shp-n">目標</th></tr>' +
        K_CARD.map(function (r) { return '<tr><td><span class="chip ' + r[4] + '">' + r[0] + '</span></td><td>' + r[1] + '</td><td class="shp-n">' + r[2] + '</td><td class="shp-n">' + r[3] + '</td></tr>'; }).join('') +
        '</table>', { w: 760, cls: 'card gray shp-card' }) +
      k3.box('cardn', 60, 290, li('クレーンとバースは問題なし。ボトルネックは<b>ヤード</b>と<b>ゲート</b>です。まず滞留とトラックの到着を直します。'), { w: 680, cls: 'shp-card' }) +
      k3.moral('バース、ヤード、ゲートを測り、いちばん遅い所を直す'),
    steps: [
      { line: N3.at('h', 'call'), say: 'まず1回の寄港から。船はバースに <b>' + K_BH + ' 時間</b>いますが、クレーンが働くのは <b>' + K_CH + '</b> 時間だけです。残りは係留と固縛にかかります。', run: function (a) {
        k3.paint(a, tBerth); k3.wires(a, '');
      }, wait: 3800 },
      { line: N3.at('gcp'), say: K_CR + ' 基のクレーンで ' + num(K_MOVES) + ' 回を分担します。<b>クレーン生産性</b> = 荷役回数 ÷ クレーン時間 = 1基あたり <b>' + K_GCP + ' 回 / 時</b>です。', run: function (a) {
        k3.paint(a, tBerth + ' ' + tCr + ' gcp'); k3.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('bp'), say: '船社が気にするのは港での時間です。<b>バース生産性</b> = 全荷役回数 ÷ 停泊時間 = <b>' + K_BP + ' 回 / 時</b>。1隻あたりのクレーンを増やすと上がります。', run: function (a) {
        k3.paint(a, tBerth + ' ' + tCr + ' gcp bp'); k3.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('h2', 'occ'), say: '次は1週間全体です: ' + K_CALLS.length + ' 回の寄港。 ' + K_BERTHS + ' バースで使ったのは ' + K_USED + ' / ' + (K_BERTHS * K_WEEK) + ' 時間。<b>バース占有率</b>は <b>' + K_OCC + '%</b>.', run: function (a) {
        k3.paint(a, wAll + ' occ'); k3.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('q'), say: 'なぜ100%を目指さないの？到着は不均一なので、占有率が上がると<b>待ちが急に増えます</b>。プランナーは約75〜80%を「混雑」とみなします。', run: function (a) {
        k3.paint(a, qAll); k3.wires(a, 'qa qc');
      }, wait: 4400 },
      { line: N3.at('h3', 'yard'), say: 'ヤードには ' + num(K_YT) + ' TEU（能力 ' + num(K_YC) + ' TEU）が入っています: <b>' + K_YU + '% の使用率</b>。混んだヤードはリハンドルが増え、トラックが遅くなります。', run: function (a) {
        k3.paint(a, 'yl ' + yAll + ' yu yn'); k3.wires(a, '');
      }, wait: 4200 },
      { line: N3.at('gate'), say: '<b>トラックのターンタイム</b> = ゲートアウト − ゲートイン。6台の平均は <b>' + K_TT + ' 分</b>で、目標の ' + K_TTGOAL + '分を超えています。トラック業者が最初に気づく数字です。', run: function (a) {
        var gt = K_TRUCK.map(function (t, k) { return 'gt' + k; }).join(' ');
        k3.paint(a, 'gl ' + gAll + ' ' + gt + ' gtt'); k3.wires(a, '');
      }, wait: 4200 },
      { line: N3.at('h4', 'card'), say: 'これらを1枚の<b>スコアカード</b>にまとめます。各KPIに式と目標を添えて。バースは緑、ヤードとゲートは赤です。', run: function (a) {
        k3.paint(a, 'card'); k3.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('card'), say: 'スコアカードが示す本当のボトルネックはクレーンではなく、<b>滞留とトラックの到着</b>です。次のレッスンでまさにそこを直します。', run: function (a) {
        k3.paint(a, 'card cardn moral'); k3.wires(a, '');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sp-box-journey': {
      facts: [
        ['ゲートイン / ゲートアウト', 'コンテナがトラックゲートを通ってターミナルに出入りする瞬間。どちらも記録されるイベント。'],
        ['D/O（荷渡指図書）', '輸入コンテナを引き渡す船社の許可。通常は運賃と諸料金の支払い後に出る。'],
        ['輸入許可', '貨物の輸入を認める税関の決定。'],
        ['滞留時間', 'コンテナがターミナルにいる時間。輸入なら荷揚げからゲートアウトまで、など。'],
        ['空コンテナ返却', '空コンテナを船社が指定したデポに戻すこと。返却が遅れるとディテンション料がかかることがある。']
      ],
      pitfalls: [
        '「荷揚げ済み」を「引き取り可能」と考える: 輸入許可とD/Oも必要。',
        '船の到着時刻をコンテナの到着と読む: 大型船では荷揚げに1日以上かかることもある。',
        '空コンテナの区間を忘れる: 空コンテナが戻って初めて旅は終わる。'
      ],
      uses: [
        '「私のコンテナはどこ？」と聞く買主に、イベント一覧を読んで答える。',
        'どちらの鍵（税関かD/Oか）でコンテナが止まっているか見つける。',
        '滞留時間を測ってヤードの場所を計画する。'
      ],
      interview: [
        { q: '3日前に荷揚げされたコンテナがまだ出ていません。何を確認する？', a: '税関の許可が出たか、船社がD/Oを出したか（運賃支払済み）、トラックを手配したか。イベント一覧でどの段階が抜けているか分かります。' },
        { q: '輸入滞留時間はどう計算する？', a: 'コンテナごとに ゲートアウト時刻 − 荷揚げ時刻 を出し、平均か、5日超など上限を超えた割合を見ます。' }
      ]
    },
    'sp-port-systems': {
      facts: [
        ['TOS', 'ターミナルオペレーティングシステム: バース、ヤードの置き場所、クレーン作業、ゲートの動きを計画し記録する。'],
        ['BAPLIE', 'UN/EDIFACTのベイプランメッセージ: 船のどのスロットにどのコンテナがあるか。'],
        ['COPRAR / COARRI', 'ターミナルへの積み・降ろし指示 / 実際に積み降ろした内容の報告。'],
        ['CODECO', 'ターミナルやデポから船社へのゲートイン・ゲートアウト報告。'],
        ['港湾コミュニティシステム（PCS）', '港の関係者をつなぎ、各者が1回だけ接続すればよい共有の基盤。'],
        ['NACCS', '日本の税関・港湾手続きの電子システム。']
      ],
      pitfalls: [
        'すべてのパートナーと1対1でつなぐ: 接続の数はパートナーの数よりずっと速く増える。',
        'どのパートナーもきれいなデータを送ると思い込む: 間違ったコンテナ番号や遅れたベイプランがクレーン計画を壊す。',
        'KPIレポートをTOS自体に載せ、重い問い合わせで本番の運用を遅くする。'
      ],
      uses: [
        '港のITプロジェクトの最初にシステム地図を描く。',
        'メッセージの経路をたどって、届かない許可を追跡する。',
        '分析用にTOSのイベントをコピーするデータ基盤を設計する。'
      ],
      interview: [
        { q: '港湾コミュニティシステムはなぜ連携の手間を減らすの？', a: '各者が他の全員ではなくハブに1回だけ接続するからです。n者いれば、1対1では n × (n − 1) ÷ 2 本、ハブなら n 本です。' },
        { q: '到着する船のどこにコンテナがあるかをターミナルに伝えるメッセージは？', a: '船社からのBAPLIE（ベイプラン）です。その後COPRARが降ろす物と積む物を並べます。' }
      ]
    },
    'sp-terminal-kpis': {
      facts: [
        ['クレーン生産性', '荷役回数 ÷ クレーン作業時間。忙しいターミナルではクレーン1基あたり1時間25〜35回が多い。'],
        ['バース生産性', '荷役回数 ÷ 船がバースにいる時間。船社が気にする数字。'],
        ['バース占有率', '使用時間 ÷ 利用可能時間。高いと待ちが急に増える。'],
        ['ヤード使用率', 'ヤード内のTEU ÷ ヤード能力。高いとリハンドルが増える。'],
        ['トラックのターンタイム', 'トラック1台の ゲートアウト − ゲートイン。トラック業者にとって主なKPI。']
      ],
      pitfalls: [
        'クレーン時間と停泊時間を混同する: 同じ寄港でも率が大きく変わる。',
        'バース占有率100%を目指す: その前に待ちと遅れが爆発する。',
        '平均だけを報告する: 何時間も止まった数台が、良い平均の中に隠れる。'
      ],
      uses: [
        '船社との週次の実績レビュー。',
        'クレーン、ヤード、ゲートのどれに投資するか選ぶ。',
        'ターミナル契約でサービス水準を決める。'
      ],
      interview: [
        { q: '荷役1,800回、クレーン3基が各20時間、船の停泊は24時間でした。2つの生産性を出してください。', a: 'クレーン生産性 = 1,800 ÷ 60 = 1時間30回。バース生産性 = 1,800 ÷ 24 = 1時間75回。' },
        { q: 'クレーンが速いターミナルでも、なぜトラック業者が怒ることがあるの？', a: 'トラック業者が体感するのは岸壁ではなくヤードとゲートです。満杯のヤード、埋もれた箱、ゲートの列があれば、クレーンが速くてもターンタイムは延びます。' }
      ]
    }
  });
})();
