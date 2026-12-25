/* Mobility & MaaS track: Intermediate lessons (level 'mid'): how dispatch matches a ride, the parts of a MaaS
 * platform (planner, booking, payment, settlement, data), and fleet KPIs with break-even utilisation.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint).
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared) + intermediate.css; every class and id starts with tmaas-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−' : '') + '¥' + Math.abs(Math.round(n)).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="tmaas-li' + (c ? ' tmaas-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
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
  /* one lesson's stage kit: every id is tmaas-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'tmaas-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral tmaas-moral hidden' }); },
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
  var list = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); };
  var S = [];


  /* ======================= 1. Matching a ride: dispatch and ETA ======================= */
  var N1 = notes('maas-dispatch', [
    ['h', '# 1回の乗車の流れ'],
    ['req', '1 · 依頼: 利用者が乗車地と降車地を指定し、アプリが運賃を見積もる'],
    ['match', '2 · マッチング: 配車は直線距離ではなくETAでドライバーを選ぶ'],
    ['pick', '3 · 迎車: ドライバーが利用者の所へ向かう。待ち時間が迎車ETA'],
    ['trip', '4 · 乗車: GPSの軌跡がルート、距離、時間を記録する'],
    ['pay', '5 · 支払いと評価: カードに請求、ドライバーに支払い、双方が評価'],
    ['b1', ''],
    ['h2', '# ETAが距離に勝つ理由'],
    ['eta', '川、一方通行、渋滞で実際の走行時間は変わる'],
    ['b2', ''],
    ['h3', '# バッチマッチング'],
    ['batch', '数秒間依頼を集め、全員をまとめて組み合わせる'],
    ['b3', ''],
    ['h4', '# 配車のKPI'],
    ['kpi', '迎車ETA、マッチ率、キャンセル、ドライバーの空き時間']
  ]);
  /* cars: [name, straight-line km, ETA min, x, y] */
  var DP_CAR = [['A', 0.8, 9, 196, 120], ['B', 1.9, 4, 410, 300], ['C', 1.4, 6, 400, 44]];
  var DP_FARE = 1900, DP_DRV = DP_FARE * 0.75;
  var DP_NEAR = 0, DP_BEST = 0;
  DP_CAR.forEach(function (c, k) { if (c[1] < DP_CAR[DP_NEAR][1]) DP_NEAR = k; if (c[2] < DP_CAR[DP_BEST][2]) DP_BEST = k; });
  /* batch matching: ETA minutes, rows = riders R1, R2; columns = cars X, Y */
  var DP_M = [[4, 5], [6, 11]];
  var DP_GREEDY = DP_M[0][0] + DP_M[1][1], DP_BATCH = DP_M[0][1] + DP_M[1][0];
  if (DP_NEAR !== 0 || DP_BEST !== 1 || DP_DRV !== 1425 || DP_GREEDY !== 15 || DP_BATCH !== 11) throw new Error('maas-dispatch: data drifted');
  var k1 = kit('dp');
  var DP_RX = 330, DP_RY = 170, DP_DX = 52, DP_DY = 60;
  var DP_MAP = 'map riv brg rid';
  var DP_CARS = list('c', 3);
  var dpCars = function (a, done) {
    DP_CAR.forEach(function (c, k) { a.move(k1.id('c' + k), c[3], c[4]); });
    if (done === 'pick') a.move(k1.id('c1'), DP_RX + 30, DP_RY - 2);
    if (done === 'trip') a.move(k1.id('c1'), DP_DX + 30, DP_DY - 2);
  };
  var dpMark = function (a, near, best) {
    DP_CAR.forEach(function (c, k) {
      k1.tone(a, 'c' + k, k === best ? 'green' : k === near ? 'red' : 'amber');
    });
  };
  var dpCard = function (a, title, rows) { a.text(k1.id('info'), hd(title) + rows); };
  var dpTable = function (eta) {
    return '<table class="tmaas-tbl"><tr><th>車</th><th class="tmaas-n">直線距離</th><th class="tmaas-n">走行時間（ETA）</th></tr>' +
      DP_CAR.map(function (c, k) {
        return '<tr class="' + (eta && k === DP_BEST ? 'tmaas-ok' : !eta && k === DP_NEAR ? 'tmaas-hi' : '') + '"><td>' + c[0] + '</td><td class="tmaas-n">' + c[1] + ' km</td><td class="tmaas-n">' + (eta ? c[2] + ' 分' : '?') + '</td></tr>';
      }).join('') + '</table>';
  };
  S.push({
    level: 'mid', id: 'maas-dispatch', title: '乗車のマッチング: 配車とETA', pillar: '運営', file: 'dispatch.md',
    tag: '配車は、利用者と<b>いちばん早く</b>着けるドライバーを結びます。それは必ずしも<b>いちばん近い</b>ドライバーではありません。',
    code: N1.code,
    html: k1.box('map', 16, 20, '', { w: 470, h: 360, cls: 'tmaas-map' }) +
      k1.box('riv', 250, 20, '', { w: 30, h: 360, cls: 'tmaas-river' }) +
      k1.box('brg', 238, 318, '', { w: 54, h: 26, cls: 'tmaas-bridge' }) +
      k1.box('rid', DP_RX, DP_RY, '🙋', { w: 30, h: 30, cls: 'tmaas-dot blue' }) +
      k1.box('dst', DP_DX, DP_DY, '🏁', { w: 30, h: 30, cls: 'tmaas-dot green' }) +
      DP_CAR.map(function (c, k) { return k1.box('c' + k, c[3], c[4], '🚗 ' + c[0], { w: 54, h: 28, cls: 'tmaas-tok amber' }); }).join('') +
      k1.box('lb', 292, 350, '唯一の橋', { w: 120, cls: 'tmaas-ax' }) +
      k1.box('info', 504, 20, '', { w: 280, cls: 'card tmaas-card blue' }) +
      k1.box('bt', 504, 20, '', { w: 280, cls: 'card tmaas-card purple' }) +
      k1.moral('到着時間でマッチングし、多くの利用者をまとめて組む'),
    steps: [
      { line: N1.at('h', 'req'), say: '利用者が乗車地と降車地を指定します。ドライバーを探す前に、アプリが<b>運賃を見積もります</b>: ' + yen(DP_FARE) + '.', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info'); dpCars(a, '');
        dpCard(a, '1 · 依頼', fld('乗車地', '川沿い、東側') + fld('降車地', '旧市街、西側') + fld('見積運賃', yen(DP_FARE)));
      }, wait: 3600 },
      { line: N1.at('match'), say: '近くに空車が3台あります。配車は1〜2秒で1台を選ぶ必要があるので、地図上で比べます。', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info lb ' + DP_CARS); dpCars(a, ''); dpMark(a, -1, -1);
        dpCard(a, '2 · マッチング: 空車3台', dpTable(false));
      }, wait: 3600 },
      { line: N1.at('match', 'eta'), say: '車<b>A</b>は直線でわずか ' + DP_CAR[0][1] + ' kmですが、<b>川の向こう側</b>にいます。', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info lb ' + DP_CARS); dpCars(a, ''); dpMark(a, DP_NEAR, -1);
        dpCard(a, '2 · 近い＝速い、ではない', dpTable(false) + li('利用者の所へ行くには、Aは<b>唯一の橋</b>まで下って戻らなければなりません。'));
      }, wait: 3800 },
      { line: N1.at('match', 'eta'), say: 'ルート検索エンジンが各車を<b>走行時間</b>に変えます。車<b>B</b>は ' + DP_CAR[1][2] + ' 分で着くので、Bが担当します。', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info lb ' + DP_CARS); dpCars(a, ''); dpMark(a, DP_NEAR, DP_BEST);
        dpCard(a, '2 · ETAでマッチング', dpTable(true) + li('ETA = 到着予定時刻。道路地図とリアルタイムの交通状況から計算。', 'ok'));
      }, wait: 4000 },
      { line: N1.at('pick'), say: 'Bが乗車地へ向かいます。利用者の待ち時間は<b>迎車ETA</b>: ' + DP_CAR[1][2] + ' 分。利用者が最も気にする数字です。', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info c1'); dpCars(a, 'pick'); dpMark(a, -1, DP_BEST);
        dpCard(a, '3 · 迎車', fld('ドライバー', '車B') + fld('迎車ETA', DP_CAR[1][2] + ' 分') + li('待ちが長いと利用者は<b>キャンセル</b>し、ドライバーの移動は無駄になります。'));
      }, wait: 3800 },
      { line: N1.at('trip'), say: '乗車中、アプリは<b>GPSの軌跡</b>（ルート、距離、時間）を記録します。運賃や苦情の証拠になります。', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info c1'); dpMark(a, -1, DP_BEST);
        if (a.instant) dpCars(a, 'trip');
        else { a.move(k1.id('c1'), 262, 316); a.later(1200, function () { a.move(k1.id('c1'), DP_DX + 30, DP_DY - 2); }); }
        dpCard(a, '4 · 乗車', fld('ルート', '橋を渡って旧市街へ') + fld('記録', '数秒ごとのGPS位置') + li('軌跡は将来のETAの学習にも使われる。'));
      }, wait: 4000 },
      { line: N1.at('pay'), say: '降車時にカードへ請求され、ドライバーは<b>' + yen(DP_DRV) + '</b>（75%）を受け取り、双方が互いを<b>評価</b>します。', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info c1'); dpCars(a, 'trip'); dpMark(a, -1, DP_BEST);
        dpCard(a, '5 · 支払いと評価', fld('利用者の支払い', yen(DP_FARE)) + fld('ドライバーの受取', yen(DP_DRV)) + fld('プラットフォームの取り分', yen(DP_FARE - DP_DRV)) + li('評価は両側の品質を高く保つのに役立つ。'));
      }, wait: 3800 },
      { line: N1.at('h3', 'batch'), say: '混雑時、1件ずつのマッチングは時間の無駄です。利用者2人と車2台で<b>先着順</b>にすると、待ち時間の合計は ' + DP_GREEDY + ' 分です。', run: function (a) {
        k1.paint(a, 'bt'); dpCars(a, '');
        a.text(k1.id('bt'), hd('利用者2人、車2台（ETA、分）') +
          '<table class="tmaas-tbl"><tr><th></th><th class="tmaas-n">車X</th><th class="tmaas-n">車Y</th></tr>' +
          '<tr><td>利用者1</td><td class="tmaas-n"><b>' + DP_M[0][0] + '</b></td><td class="tmaas-n">' + DP_M[0][1] + '</td></tr>' +
          '<tr><td>利用者2</td><td class="tmaas-n">' + DP_M[1][0] + '</td><td class="tmaas-n"><b>' + DP_M[1][1] + '</b></td></tr></table>' +
          li('先着順: 利用者1がXを取り(' + DP_M[0][0] + ')、利用者2は残ったY(' + DP_M[1][1] + ')。合計<b>' + DP_GREEDY + ' 分</b>。', 'bad'));
      }, wait: 4200 },
      { line: N1.at('batch', 'h4', 'kpi'), say: '<b>バッチマッチング</b>は数秒待ち、全員を一度に組み合わせます: ' + DP_M[0][1] + ' + ' + DP_M[1][0] + ' = <b>' + DP_BATCH + ' 分</b>。長い待ちもキャンセルも減ります。', run: function (a) {
        k1.paint(a, 'bt moral'); dpCars(a, '');
        a.text(k1.id('bt'), hd('バッチ: 全員をまとめて組む') +
          '<table class="tmaas-tbl"><tr><th></th><th class="tmaas-n">車X</th><th class="tmaas-n">車Y</th></tr>' +
          '<tr><td>利用者1</td><td class="tmaas-n">' + DP_M[0][0] + '</td><td class="tmaas-n"><b>' + DP_M[0][1] + '</b></td></tr>' +
          '<tr><td>利用者2</td><td class="tmaas-n"><b>' + DP_M[1][0] + '</b></td><td class="tmaas-n">' + DP_M[1][1] + '</td></tr></table>' +
          li('合計<b>' + DP_BATCH + ' 分</b>（先着順なら ' + DP_GREEDY + ' 分）', 'ok') + li('KPI: 迎車ETA、マッチ率、キャンセル、ドライバーの空き時間。'));
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Inside a MaaS platform ======================= */
  var N2 = notes('maas-platform', [
    ['h', '# MaaSプラットフォームの5つの部品'],
    ['app', '利用者アプリ → APIゲートウェイ: すべての依頼の入口は一つ'],
    ['plan', '経路検索: 静的な時刻表（GTFS）＋リアルタイムのフィード'],
    ['live', 'リアルタイムデータ: 遅延（GTFS-Realtime）、空き自転車（GBFS）、タクシーのETA'],
    ['book', '予約: 各事業者のAPIを呼び、自転車を確保し、席を予約する'],
    ['pay', '決済: 移動全体でカード請求は一回'],
    ['settle', '精算: 各事業者に、プラットフォーム手数料を引いた取り分を渡す'],
    ['b1', ''],
    ['h2', '# データと信頼'],
    ['acct', 'アカウントと同意: 個人情報は示した目的にだけ使う'],
    ['dw', 'データウェアハウス: 移動記録 → KPIと交通網の計画']
  ]);
  /* trip legs: [operator, fare] and the platform fee from operators */
  var PF_LEG = [['シェアサイクル', 200], ['鉄道', 280], ['バス', 300]];
  var PF_FEE = 0.05;
  var PF_TOTAL = sum(PF_LEG.map(function (l) { return l[1]; }));
  var PF_NET = PF_LEG.map(function (l) { return l[1] * (1 - PF_FEE); });
  var PF_KEEP = PF_TOTAL - sum(PF_NET);
  if (PF_TOTAL !== 780 || PF_NET.join() !== '190,266,285' || Math.round(PF_KEEP) !== 39) throw new Error('maas-platform: data drifted');
  var k2 = kit('pf');
  var PF_SVC = [['plan', '🗺️', '経路検索', 'ルート、時刻、料金'], ['book', '🎫', '予約', '確保とチケット'], ['pay', '💳', '決済と精算', '請求は一回、支払いは各社へ'], ['acct', '🔐', 'アカウントと同意', '本人確認、目的、保存期間']];
  var PF_OPS = [['rail', '🚆', '鉄道事業者', 'GTFS + GTFS-RT'], ['bus', '🚌', 'バス事業者', 'GTFS + GTFS-RT'], ['bike', '🚲', 'シェアサイクル', 'GBFS＋解錠API'], ['taxi', '🚕', 'タクシー配車', 'ETA＋予約API']];
  var PF_Y = function (k) { return 24 + k * 86; };
  var pfNode = function (r, tone) { return '<span class="tmaas-ico">' + r[1] + '</span><b>' + r[2] + '</b><small>' + r[3] + '</small>'; };
  var PF_ALLW = 'wa wg0 wg1 wg2 wg3 wf0 wf1 wf2 wb0 wb1 wb2 wp0 wp1 wp2 wd';
  var PF_BASE = 'app gw info plan book pay acct rail bus bike taxi';
  var pfInfo = function (a, title, body) { a.text(k2.id('info'), hd(title) + body); };
  var pfWire = function (k, x1, y1, x2, y2, cls) { return k2.wire(k, 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2, { cls: cls }); };
  S.push({
    level: 'mid', id: 'maas-platform', title: 'MaaSプラットフォームの中身', pillar: 'システム', file: 'platform.md',
    tag: 'MaaSアプリは、すべての事業者とつながる<b>経路検索・予約・決済・精算</b>のサービスの上にある薄い画面です。',
    code: N2.code,
    html: svg(
        pfWire('wa', 140, 271, 166, 271, 'tmaas-wb') +
        [0, 1, 2, 3].map(function (k) { return pfWire('wg' + k, 276, 271, 316, PF_Y(k) + 34, 'tmaas-wb'); }).join('') +
        [0, 1, 2].map(function (k) { return pfWire('wf' + k, 606, PF_Y(k) + 30, 486, PF_Y(0) + 30, 'tmaas-wa'); }).join('') +
        [0, 1, 2].map(function (k) { return pfWire('wb' + k, 486, PF_Y(1) + 40, 606, PF_Y(k) + 44, 'tmaas-wg'); }).join('') +
        [0, 1, 2].map(function (k) { return pfWire('wp' + k, 486, PF_Y(2) + 34, 606, PF_Y(k) + 38, 'tmaas-wp'); }).join('') +
        pfWire('wd', 148, 306, 148, 318, 'tmaas-wl')) +
      k2.box('app', 20, 236, '<span class="tmaas-ico">📱</span><b>利用者アプリ</b><small>画面は一つ</small>', { w: 120, h: 70, cls: 'tmaas-node blue' }) +
      k2.box('gw', 168, 236, '<span class="tmaas-ico">🚪</span><b>APIゲートウェイ</b><small>認証、制限</small>', { w: 108, h: 70, cls: 'tmaas-node gray' }) +
      PF_SVC.map(function (r, k) { return k2.box(r[0], 318, PF_Y(k), pfNode(r), { w: 168, h: 68, cls: 'tmaas-node purple' }); }).join('') +
      PF_OPS.map(function (r, k) { return k2.box(r[0], 608, PF_Y(k), pfNode(r), { w: 172, h: 68, cls: 'tmaas-node amber' }); }).join('') +
      k2.box('info', 20, 24, '', { w: 256, cls: 'card tmaas-card gray' }) +
      k2.box('dw', 20, 318, '<span class="tmaas-ico">🗄️</span><b>データウェアハウス</b><small>移動 → KPI、計画</small>', { w: 256, h: 66, cls: 'tmaas-node green' }) +
      k2.moral('データは事業者から入り、お金は事業者へ戻っていく'),
    steps: [
      { line: N2.at('h', 'app'), say: '<b>利用者アプリ</b>のすべての操作は、一つの<b>APIゲートウェイ</b>を通ります。誰からの呼び出しかを確かめ、乱用を制限します。', run: function (a) {
        k2.paint(a, 'app gw info'); k2.wires(a, 'wa');
        pfInfo(a, '入口', li('アプリは業務ルールを持たず、サービスが返すものを表示するだけ。'));
      }, wait: 3600 },
      { line: N2.at('app'), say: 'ゲートウェイの後ろに四つのサービス、その後ろに<b>事業者</b>がいて、それぞれ独自のシステムを持っています。', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wa wg0 wg1 wg2 wg3');
        pfInfo(a, '四つのサービス、四つの事業者', li('プラットフォームは電車も自転車も運行しない。運行する事業者と<b>つながる</b>。'));
      }, wait: 3800 },
      { line: N2.at('plan'), say: '<b>経路検索</b>は、各事業者の時刻表を<b>GTFS</b>（停留所・路線・時刻のオープンな形式）で読み込みます。', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wa wg0 wf0 wf1'); k2.mark(a, 'plan rail bus', 'plan rail bus', 'tmaas-on');
        pfInfo(a, '静的データ', li('GTFS = General Transit Feed Specification: 時刻表が変わるたびに更新されるテキストファイル。'));
      }, wait: 3800 },
      { line: N2.at('live'), say: 'リアルタイムのフィードが今の状況を加えます: 電車の遅延（<b>GTFS-Realtime</b>）、ポートごとの空き自転車（<b>GBFS</b>）、タクシーのETA。', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wa wg0 wf0 wf1 wf2'); k2.mark(a, 'plan rail bus bike', 'plan rail bus bike', 'tmaas-on');
        pfInfo(a, 'リアルタイムデータ', li('時刻表だけで作った計画は、最初の遅延で崩れる。') + li('フィードは数秒〜数分ごとに取得する。'));
        a.send(k2.id('bike'), k2.id('plan'), '空き12台', 'amber');
      }, wait: 4000 },
      { line: N2.at('book'), say: '<b>予約</b>は各事業者のAPIを呼びます。自転車を確保し、バスの席を予約し、チケットを発行します。一つの区間が失敗したら、他の区間は解放します。', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wa wg1 wb0 wb1 wb2'); k2.mark(a, 'plan book rail bus bike', 'book rail bus bike', 'tmaas-on');
        pfInfo(a, '予約', li('全区間か、何もなしか: 半分だけの予約は予約なしより悪い。'));
        a.send(k2.id('book'), k2.id('bike'), 'hold', 'green');
      }, wait: 4000 },
      { line: N2.at('pay'), say: '<b>決済</b>は利用者に一度だけ請求します: ' + PF_LEG.map(function (l) { return yen(l[1]); }).join(' + ') + ' = <b>' + yen(PF_TOTAL) + '</b>。', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wa wg2'); k2.mark(a, 'plan book pay rail bus bike', 'pay', 'tmaas-on');
        pfInfo(a, '請求は一回', PF_LEG.map(function (l) { return fld(l[0], yen(l[1])); }).join('') + fld('<b>利用者の支払い</b>', '<b>' + yen(PF_TOTAL) + '</b>'));
        a.send(k2.id('app'), k2.id('pay'), yen(PF_TOTAL), 'purple');
      }, wait: 3800 },
      { line: N2.at('settle'), say: '<b>精算</b>では、各事業者に運賃から ' + Math.round(PF_FEE * 100) + '%のプラットフォーム手数料を引いて支払います。この移動でプラットフォームが受け取るのは<b>' + yen(PF_KEEP) + '</b>です。', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wg2 wp0 wp1 wp2'); k2.mark(a, 'plan book pay rail bus bike', 'pay rail bus bike', 'tmaas-on');
        pfInfo(a, '精算（手数料5%）', PF_LEG.map(function (l, k) { return fld(l[0], yen(PF_NET[k])); }).join('') + fld('<b>プラットフォーム</b>', '<b>' + yen(PF_KEEP) + '</b>'));
        a.send(k2.id('pay'), k2.id('rail'), yen(PF_NET[1]), 'purple');
      }, wait: 4200 },
      { line: N2.at('h2', 'acct'), say: '<b>アカウント</b>サービスは本人情報と同意を管理します。位置データは個人情報なので、利用者が同意した目的にだけ使います。', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wa wg3'); k2.mark(a, 'plan book pay acct rail bus bike', 'acct', 'tmaas-on');
        pfInfo(a, '信頼', li('保存は最小限、理由を示し、決めた時期に削除する。') + li('事業者が受け取るのは移動に必要な情報だけで、プロフィール全体ではない。'));
      }, wait: 4000 },
      { line: N2.at('dw'), say: 'すべての移動は<b>データウェアハウス</b>に入ります。そこからKPI、精算レポート、交通網を計画する根拠が生まれます。', run: function (a) {
        k2.paint(a, PF_BASE + ' dw moral'); k2.wires(a, PF_ALLW); k2.mark(a, 'plan book pay acct rail bus bike', '', 'tmaas-on');
        pfInfo(a, '全体像', li('入: 時刻表、リアルタイムのフィード、予約。') + li('出: チケット、支払い、KPI。'));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Fleet KPIs: utilisation and cost per car ======================= */
  var N3 = notes('maas-kpis', [
    ['h', '# カーシェア車両の1日'],
    ['hours', '供給能力 = 台数 × 24 h（台・時間）'],
    ['util', '稼働率 = 予約時間 ÷ 台・時間'],
    ['rev', '1台1日あたり売上 = 予約時間 × 料金 ÷ 台数'],
    ['cost', '1台1日あたり費用: リース、保険、清掃、駐車場、システム'],
    ['b1', ''],
    ['h2', '# 損益分岐稼働率'],
    ['be', '1台1日あたり費用 ÷ (24 h × 1時間あたり料金)'],
    ['b2', ''],
    ['h3', '# トレードオフ'],
    ['trade', '車を増やす → より多くの人の近くに車があるが、1台の稼ぎは減る'],
    ['b3', ''],
    ['h4', '# KPIセット'],
    ['set', '稼働率、1台1日あたり売上、見つけやすさ、損傷率、NPS']
  ]);
  var FK_CARS = 40, FK_BOOKED = 288, FK_PRICE = 900; /* ¥15 a minute */
  var FK_COST = [['リース', 2400, 'gray'], ['保険', 600, 'blue'], ['清掃と充電', 900, 'green'], ['駐車場', 1200, 'amber'], ['システムとサポート', 600, 'purple']];
  var FK_CH = FK_CARS * 24, FK_UTIL = FK_BOOKED / FK_CH, FK_REV = FK_BOOKED * FK_PRICE / FK_CARS;
  var FK_CT = sum(FK_COST.map(function (c) { return c[1]; })), FK_MG = FK_REV - FK_CT;
  var FK_BE = FK_CT / (24 * FK_PRICE);
  var FK_RAIN = 0.25, FK_RREV = FK_RAIN * 24 * FK_PRICE, FK_RMG = FK_RREV - FK_CT;
  var FK_CARS2 = 50, FK_BOOKED2 = 330, FK_UTIL2 = FK_BOOKED2 / (FK_CARS2 * 24), FK_REV2 = FK_BOOKED2 * FK_PRICE / FK_CARS2, FK_MG2 = FK_REV2 - FK_CT;
  var FK_AV = [62, 74]; /* % of members with a free car within a 5-minute walk */
  var pct = function (v) { return (Math.round(v * 1000) / 10) + '%'; };
  if (FK_CH !== 960 || pct(FK_UTIL) !== '30%' || FK_REV !== 6480 || FK_CT !== 5700 || FK_MG !== 780 || pct(FK_BE) !== '26.4%' ||
      FK_RREV !== 5400 || FK_RMG !== -300 || pct(FK_UTIL2) !== '27.5%' || FK_REV2 !== 5940 || FK_MG2 !== 240) throw new Error('maas-kpis: data drifted');
  var k3 = kit('fk');
  var FK_DOTS = list('d', 50), FK_D40 = list('d', 40);
  var FK_GX = 22, FK_PX = 280, FK_MX = 340, FK_MPX = 0.062;
  var fkBusy = function (a, n, total) {
    for (var k = 0; k < 50; k++) {
      a.rm(k3.id('d' + k), 'tmaas-busy tmaas-new');
      if (k < n) a.add(k3.id('d' + k), 'tmaas-busy');
      else if (k >= 40 && k < total) a.add(k3.id('d' + k), 'tmaas-new');
    }
  };
  var fkUtil = function (a, u, label) {
    a.css(k3.id('uf'), 'width', Math.round(u * FK_PX) + 'px');
    k3.tone(a, 'uf', u >= FK_BE ? 'green' : 'red');
    a.text(k3.id('ul'), label);
  };
  var fkMoney = function (a, rev) {
    a.css(k3.id('rev'), 'width', Math.round(rev * FK_MPX) + 'px');
    a.text(k3.id('rev'), '<span>' + yen(rev) + '</span>');
  };
  var fkInfo = function (a, title, body) { a.text(k3.id('info'), hd(title) + body); };
  var FK_CX = [];
  (function () { var x = FK_MX; FK_COST.forEach(function (c) { FK_CX.push(x); x += Math.round(c[1] * FK_MPX); }); })();
  var FK_MONEY = 'rl rev cl ' + list('c', 5) + ' ct';
  S.push({
    level: 'mid', id: 'maas-kpis', title: '車両のKPI: 稼働率と1台あたりの費用', pillar: 'KPI', file: 'fleet-kpis.md',
    tag: 'シェアカーが元を取れるのは<b>損益分岐稼働率</b>を上回るときだけ。車を増やすと利用者には便利ですが、稼働率は下がります。',
    code: N3.code,
    html: k3.box('gh', 20, 16, '車両: ' + FK_CARS + ' 台 × 24 h = <b>' + FK_CH + ' 台・時間</b>', { w: 300, cls: 'tmaas-cap' }) +
      Array.apply(null, Array(50)).map(function (_, k) {
        return k3.box('d' + k, FK_GX + (k % 10) * 28, 46 + Math.floor(k / 10) * 28, '', { w: 22, h: 22, cls: 'tmaas-car' });
      }).join('') +
      k3.box('ut', FK_GX, 222, '', { w: FK_PX, h: 30, cls: 'tmaas-track' }) +
      k3.box('uf', FK_GX, 222, '', { w: 10, h: 30, cls: 'tmaas-bar green' }) +
      k3.box('be', FK_GX + Math.round(FK_BE * FK_PX) - 1, 214, '', { w: 3, h: 46, cls: 'tmaas-mark' }) +
      k3.box('bl', FK_GX + Math.round(FK_BE * FK_PX) - 60, 264, '損益分岐 ' + pct(FK_BE), { w: 120, cls: 'tmaas-ax tmaas-c' }) +
      k3.box('ul', FK_GX, 194, '', { w: 300, cls: 'tmaas-cap' }) +
      k3.box('rl', FK_MX, 16, '1台1日あたりの売上', { w: 300, cls: 'tmaas-cap' }) +
      k3.box('rev', FK_MX, 40, '', { w: 10, h: 34, cls: 'tmaas-bar blue' }) +
      k3.box('cl', FK_MX, 86, '1台1日あたりの費用 · ' + yen(FK_CT), { w: 300, cls: 'tmaas-cap' }) +
      FK_COST.map(function (c, k) { return k3.box('c' + k, FK_CX[k], 110, '', { w: Math.round(c[1] * FK_MPX), h: 34, cls: 'tmaas-seg ' + c[2] }); }).join('') +
      k3.box('ct', FK_MX, 150, FK_COST.map(function (c) { return '<span class="tmaas-key ' + c[2] + '">' + c[0] + ' ' + yen(c[1]) + '</span>'; }).join(''), { w: 440, cls: 'tmaas-keys' }) +
      k3.box('info', FK_MX, 214, '', { w: 440, cls: 'card tmaas-card gray' }) +
      k3.box('tbl', FK_MX, 16, hd('カーシェア車両のKPIセット') +
        '<table class="tmaas-tbl"><tr><th>KPI</th><th>計算式</th><th>当社</th></tr>' +
        '<tr><td>稼働率</td><td>予約時間 ÷ 台・時間</td><td>' + pct(FK_UTIL) + '</td></tr>' +
        '<tr><td>1台1日の売上</td><td>売上 ÷ 台数</td><td>' + yen(FK_REV) + '</td></tr>' +
        '<tr><td>見つけやすさ</td><td>5分以内に車がある会員</td><td>' + FK_AV[0] + '%</td></tr>' +
        '<tr><td>損傷率</td><td>損傷報告 ÷ 利用回数</td><td>毎週追う</td></tr></table>', { w: 440, cls: 'card tmaas-card purple' }) +
      k3.moral('もう1台買う前に、損益分岐稼働率を知っておく'),
    steps: [
      { line: N3.at('h', 'hours'), say: '<b>' + FK_CARS + ' 台</b>の車両は1日24時間貸し出せます。つまり毎日<b>' + FK_CH + ' 台・時間</b>の供給能力です。', run: function (a) {
        k3.paint(a, 'gh ' + FK_D40); fkBusy(a, 0, 40);
      }, wait: 3400 },
      { line: N3.at('util'), say: '今日、会員は<b>' + FK_BOOKED + ' 時間</b>予約しました。稼働率 = ' + FK_BOOKED + ' ÷ ' + FK_CH + ' = <b>' + pct(FK_UTIL) + '</b>: どの時点でも40台中およそ12台が貸出中です。', run: function (a) {
        k3.paint(a, 'gh ut uf ul ' + FK_D40); fkBusy(a, 12, 40); fkUtil(a, FK_UTIL, '稼働率 <b>' + pct(FK_UTIL) + '</b>');
      }, wait: 4000 },
      { line: N3.at('rev'), say: '1分¥15（1時間' + yen(FK_PRICE) + ' ）で、車両全体の売上は ' + yen(FK_BOOKED * FK_PRICE) + '、つまり<b>' + yen(FK_REV) + ' （1台1日あたり）</b>です。', run: function (a) {
        k3.paint(a, 'gh ut uf ul rl rev ' + FK_D40); fkBusy(a, 12, 40); fkUtil(a, FK_UTIL, '稼働率 <b>' + pct(FK_UTIL) + '</b>'); fkMoney(a, FK_REV);
      }, wait: 3800 },
      { line: N3.at('cost'), say: 'どの車も予約の有無にかかわらず毎日<b>費用</b>がかかります。リース、保険、清掃、駐車場、システムで合計<b>' + yen(FK_CT) + '</b>。', run: function (a) {
        k3.paint(a, 'gh ut uf ul ' + FK_MONEY + ' ' + FK_D40); fkBusy(a, 12, 40); fkUtil(a, FK_UTIL, '稼働率 <b>' + pct(FK_UTIL) + '</b>'); fkMoney(a, FK_REV);
      }, wait: 4000 },
      { line: N3.at('rev', 'cost'), say: '売上から費用を引くと<b>' + yen(FK_MG) + ' （1台1日あたり）</b>、車両全体で約 ' + yen(FK_MG * FK_CARS) + ' が残ります。薄いですが、プラスです。', run: function (a) {
        k3.paint(a, 'gh ut uf ul info ' + FK_MONEY + ' ' + FK_D40); fkBusy(a, 12, 40); fkUtil(a, FK_UTIL, '稼働率 <b>' + pct(FK_UTIL) + '</b>'); fkMoney(a, FK_REV);
        fkInfo(a, '1台1日あたりの利益', fld('売上', yen(FK_REV)) + fld('費用', '−' + yen(FK_CT)) + fld('<b>利益</b>', '<b>' + yen(FK_MG) + '</b>'));
        k3.tone(a, 'info', 'green');
      }, wait: 4000 },
      { line: N3.at('h2', 'be'), say: '<b>損益分岐稼働率</b> = ' + yen(FK_CT) + ' ÷ (24 h × ' + yen(FK_PRICE) + ') = <b>' + pct(FK_BE) + '</b>。この線を下回ると、どの車も赤字です。', run: function (a) {
        k3.paint(a, 'gh ut uf ul be bl info ' + FK_MONEY + ' ' + FK_D40); fkBusy(a, 12, 40); fkUtil(a, FK_UTIL, '稼働率 <b>' + pct(FK_UTIL) + '</b>'); fkMoney(a, FK_REV);
        fkInfo(a, '損益分岐', li('1台1日の費用 ÷ 1日フルに予約された場合の売上。') + fld('損益分岐稼働率', '<b>' + pct(FK_BE) + '</b>'));
        k3.tone(a, 'info', 'amber');
      }, wait: 4200 },
      { line: N3.at('be'), say: '雨の週には稼働率が<b>' + pct(FK_RAIN) + '</b>に下がります。売上は ' + yen(FK_RREV) + ' に落ち、どの車も1日<b> ' + yen(-FK_RMG) + '</b>の赤字になります。', run: function (a) {
        k3.paint(a, 'gh ut uf ul be bl info ' + FK_MONEY + ' ' + FK_D40); fkBusy(a, 10, 40); fkUtil(a, FK_RAIN, '雨の週: 稼働率 <b>' + pct(FK_RAIN) + '</b>'); fkMoney(a, FK_RREV);
        fkInfo(a, '損益分岐を下回る', fld('売上', yen(FK_RREV)) + fld('費用', '−' + yen(FK_CT)) + fld('<b>利益</b>', '<b>' + yen(FK_RMG) + '</b>'));
        k3.tone(a, 'info', 'red');
      }, wait: 4200 },
      { line: N3.at('h3', 'trade'), say: '10台増やすと、5分以内に車が見つかる会員が増えます（<b>' + FK_AV[0] + '% → ' + FK_AV[1] + '%</b>）。しかし稼働率は ' + pct(FK_UTIL2) + ' に、利益は<b>' + yen(FK_MG2) + '</b>。', run: function (a) {
        k3.paint(a, 'ut uf ul be bl info ' + FK_MONEY + ' ' + FK_DOTS); fkBusy(a, 14, 50); fkUtil(a, FK_UTIL2, FK_CARS2 + ' 台: 稼働率 <b>' + pct(FK_UTIL2) + '</b>'); fkMoney(a, FK_REV2);
        fkInfo(a, FK_CARS2 + ' 台 ← 従来 ' + FK_CARS, fld('見つけやすさ（5分以内に車）', FK_AV[0] + '% → ' + FK_AV[1] + '%') + fld('1台1日の利益', yen(FK_MG) + ' → ' + yen(FK_MG2)) +
          li('サービスは良く、利益は薄く: ただの得ではなく<b>トレードオフ</b>です。'));
        k3.tone(a, 'info', 'amber');
      }, wait: 4400 },
      { line: N3.at('h4', 'set'), say: 'だから車両チームは小さな<b>KPIセット</b>をまとめて見ます。稼働率、1台1日の売上、見つけやすさ、損傷。数字一つだけでは判断しません。', run: function (a) {
        k3.paint(a, 'gh ut uf ul be bl tbl moral ' + FK_D40); fkBusy(a, 12, 40); fkUtil(a, FK_UTIL, '稼働率 <b>' + pct(FK_UTIL) + '</b>');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'maas-dispatch': {
      facts: [
        ['配車', '依頼ごとにドライバーや車両を割り当てるシステム。'],
        ['ETA', '到着予定時刻: 道路網とリアルタイムの交通状況から出す走行時間。'],
        ['バッチマッチング', '短い時間枠で依頼を集め、全員分の割り当てをまとめて解くこと。'],
        ['マッチ率', 'ドライバーが見つかった依頼の割合。'],
        ['GPSの軌跡', '乗車中に記録された位置。運賃、紛争の解決、ETAの改善に使う。']
      ],
      pitfalls: [
        '直線距離で割り当て、川、線路、一方通行を無視する。',
        'ピーク時に1人ずつマッチングし、一部の利用者を非常に長く待たせる。',
        '予約を取るために楽観的なETAを見せ、結局キャンセルで利用者を失う。'
      ],
      uses: [
        '川や線路で二分された都市向けに、タクシーアプリの配車ルールを調整する。',
        '利用者が遅れに気づかない範囲でバッチの時間枠（数秒）を決め、待ち時間を減らす。',
        '見積もりと実際の迎車時間を比べ、キャンセル急増の原因を説明する。'
      ],
      interview: [
        { q: '距離ではなくETAでマッチングするのはなぜですか？', a: '利用者が気にするのは待ち時間です。道路網、渋滞、川などの障害で、走行時間は直線距離と大きく変わります。' },
        { q: 'バッチマッチングは何と何を引き換えにしていますか？', a: 'マッチングまでに数秒増えますが、待っている利用者と空きドライバーを全員まとめて組むことで、合計と最悪の待ち時間が減ります。' }
      ]
    },
    'maas-platform': {
      facts: [
        ['GTFS', 'General Transit Feed Specification: 公共交通の停留所、路線、時刻表のオープンな形式。'],
        ['GTFS-Realtime', 'リアルタイムデータの拡張: 遅延、車両位置、運行情報。'],
        ['GBFS', 'General Bikeshare Feed Specification: シェアサイクルやキックボードのオープンな形式。ポートごとの空き台数など。'],
        ['精算', '利用者の支払いを分け、手数料を引いた取り分を各事業者に渡すこと。'],
        ['APIゲートウェイ', 'サービスへの呼び出しを認証し、回数を制限する唯一の入口。']
      ],
      pitfalls: [
        '区間を1つずつ予約し、一つが失敗したときに他を解放する手段がない。',
        '静的な時刻表だけで計画し、最初の遅延で計画が崩れる。',
        '移動に必要以上の個人情報を集める、または削除の予定なしに保存する。'
      ],
      uses: [
        '提案書で都市のMaaSアプリの目標アーキテクチャを描く。',
        '連携リストを書く: どの事業者がフィードと予約APIを提供しているか。',
        '各事業者が毎月受け取る精算レポートを設計する。'
      ],
      interview: [
        { q: 'GTFSとGTFS-Realtimeの違いは何ですか？', a: 'GTFSは計画上の運行（停留所、路線、時刻表）を、めったに変わらないファイルで表します。GTFS-Realtimeは今起きていること（遅延、車両位置、運行情報）を流します。' },
        { q: '精算が決済と別のサービスなのはなぜですか？', a: '決済は利用者への一回の請求、精算は手数料・払い戻し・レポートを伴う事業者への多数の支払いです。動くタイミングが違い、それぞれ独自の監査証跡が必要です。' }
      ]
    },
    'maas-kpis': {
      facts: [
        ['稼働率', '予約された車両時間 ÷ 利用可能な車両時間。'],
        ['1台1日あたりの売上', '車両全体の売上 ÷ 台数。1台1日あたりの費用と比べる。'],
        ['損益分岐稼働率', '1台1日あたりの費用 ÷ 1日フルに予約された場合の売上。'],
        ['見つけやすさ', '少し歩けば空き車両が見つかる会員の割合。'],
        ['再配置（リバランス）', '需要が生まれる場所へ車両を動かすこと。車両が増えるほど費用も増える。']
      ],
      pitfalls: [
        '稼働率が損益分岐を上回り続けるか確かめずに、見つけやすさのために車両を増やす。',
        '平均だけを見る。平日は良くても週末は赤字、またはその逆がありうる。',
        '予約の有無にかかわらず1台ごとにかかる清掃・充電・駐車場の費用を入れ忘れる。'
      ],
      uses: [
        '新しい地区に何台置くかを決める。',
        '車両事業計画で最低稼働率の目標を決める。',
        'ステーションが元を取るには駐車場代を下げる必要があると、地主に説明する。'
      ],
      interview: [
        { q: '損益分岐稼働率はどう計算しますか？', a: '車両1台の1日の総費用を、1日中予約された場合の売上で割ります。その時間の割合を下回ると、車両は赤字です。' },
        { q: '予約が増えても、車両を増やすと利益が悪化しうるのはなぜですか？', a: '予約の伸びはふつう車両の増加より遅いので、1台あたりの予約時間が減り、固定の1日費用は変わらないからです。' }
      ]
    }
  });
})();
