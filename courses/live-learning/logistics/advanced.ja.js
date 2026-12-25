/* Logistics & Warehousing track: Advanced lessons (level 'adv'): TMS and route planning, inventory accuracy
 * and cycle counting, and automation, AI and operational risk.
 * Stage is 800 x 450 px. Notes panel; steps find their note lines by fixed keys (notes().at).
 * Every step paints its full end state (kit().paint shows exactly the listed items).
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Rules are described in general terms, as of 2026: general education, not legal advice.
 * People, companies and figures are fictional examples. CSS: advanced.css (every class and id starts with lga-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="lga-li' + (c ? ' lga-' + c : '') + '">' + h + '</div>'; };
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
  /* one lesson's stage kit: every id is lga-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'lga-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral lga-moral hidden' }); },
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

  /* ======================= 7. TMS and route planning ======================= */
  var N7 = notes('lg-tms-routing', [
    ['h', '# TMS · 輸配送管理システム'],
    ['orders', '入力：住所・サイズ・時間指定つきの配送依頼'],
    ['b1', ''],
    ['h2', '# ルート計画'],
    ['naive', '受付順に回ると走行距離がむだになる'],
    ['better', 'ルーティングエンジンが訪問順を並べ替えて距離を短縮'],
    ['window', '時間指定：決まった時刻までに届ける必要がある配送先'],
    ['b2', ''],
    ['h3', '# 積載計画'],
    ['fill', '積載率 = 積載量 ÷ 車両の容量'],
    ['cons', '積み合わせ：半分空の荷を 1 台にまとめる'],
    ['b3', ''],
    ['h4', '# TMS のその他の機能'],
    ['func', '運送会社の選定、手配、追跡、運賃請求のチェック'],
    ['real', '実際の道路：渋滞、駐車、運転時間、土地勘'],
    ['b4', ''],
    ['take', '走行距離を減らし積載率を上げる：安く、環境にもやさしい']
  ]);
  /* fictional stops: [name, x, y, cases] on a map where 1 px = 0.06 km */
  var R_STOP = [['Café Mori', 90, 110, 14], ['Shop Aoi', 250, 80, 20], ['Hotel Kaze', 400, 130, 24], ['School Midori', 420, 280, 12], ['Clinic Sora', 110, 280, 10], ['Office Nami', 300, 200, 16]];
  var R_DEPOT = [240, 330], R_KM = 0.06, R_KMH = 30, R_SERVICE = 10, R_START = 480;
  var R_NAIVE = [2, 4, 1, 3, 0, 5], R_BEST = [3, 2, 5, 1, 0, 4];
  var R_WIN = 0, R_WEND = 630;                   /* Café Mori must be served by 10:30 */
  var R_CAP = 120;
  var rDist = function (p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]) * R_KM; };
  var rPt = function (k) { return [R_STOP[k][1], R_STOP[k][2]]; };
  var rPlan = function (order) {
    var t = R_START, at = R_DEPOT, km = 0, eta = [];
    order.forEach(function (k) { var d = rDist(at, rPt(k)); km += d; t += d / R_KMH * 60; eta.push([k, Math.round(t)]); t += R_SERVICE; at = rPt(k); });
    var back = rDist(at, R_DEPOT); km += back; t += back / R_KMH * 60;
    return { km: km.toFixed(1), eta: eta, end: Math.round(t) };
  };
  var R_A = rPlan(R_NAIVE), R_B = rPlan(R_BEST);
  var rEta = function (p, k) { return p.eta.filter(function (e) { return e[0] === k; })[0][1]; };
  var R_SAVE = Math.round(100 * (1 - R_B.km / R_A.km));
  var R_LOAD = sum(R_STOP.map(function (s) { return s[3]; })), R_FILL = Math.round(100 * R_LOAD / R_CAP);
  var R_CONS = [45, 40], R_CONST = sum(R_CONS);
  if (R_A.km !== '109.9' || R_B.km !== '63.8' || R_SAVE !== 42 || rEta(R_A, R_WIN) !== 695 || rEta(R_B, R_WIN) !== 610 || R_A.end !== 760 || R_B.end !== 668 ||
    R_LOAD !== 96 || R_FILL !== 80 || R_CONST !== 85) throw new Error('lg-tms-routing: data drifted');
  var kr = kit('r');
  var rPath = function (order) {
    var pts = [R_DEPOT].concat(order.map(rPt)).concat([R_DEPOT]);
    return 'M ' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L ');
  };
  var R_MAPK = 'depot s0 s1 s2 s3 s4 s5 sl0 sl1 sl2 sl3 sl4 sl5 mapbox';
  var rTable = function (p, title) {
    return hd(title) + '<table class="lga-tbl"><tr><th>#</th><th>配送先</th><th class="lga-n">到着</th></tr>' +
      p.eta.map(function (e, n) {
        var bad = e[0] === R_WIN && e[1] > R_WEND, ok = e[0] === R_WIN && e[1] <= R_WEND;
        return '<tr' + (bad ? ' class="lga-bad"' : ok ? ' class="lga-ok"' : '') + '><td>' + (n + 1) + '</td><td>' + R_STOP[e[0]][0] + '</td><td class="lga-n">' + hhmm(e[1]) + '</td></tr>';
      }).join('') + '<tr><td></td><td>デポ帰着</td><td class="lga-n">' + hhmm(p.end) + '</td></tr></table>';
  };
  var rOrders = hd('本日の配送依頼 · バン 1 台') + '<table class="lga-tbl"><tr><th>配送先</th><th class="lga-n">ケース</th></tr>' +
    R_STOP.map(function (s, k) { return '<tr><td>' + s[0] + (k === R_WIN ? ' · 期限 ' + hhmm(R_WEND) : '') + '</td><td class="lga-n">' + s[3] + '</td></tr>'; }).join('') +
    '<tr><td><b>合計</b></td><td class="lga-n"><b>' + R_LOAD + '</b></td></tr></table>';
  S.push({
    level: 'adv', id: 'lg-tms-routing', title: 'TMS とルート計画', pillar: '輸送', file: 'tms.md',
    tag: 'TMS は訪問順を決め、車両を満たします：<b>走行距離は短く、積載率は高く</b>。',
    code: N7.code,
    html: kr.box('mapbox', 20, 40, '', { w: 450, h: 340, cls: 'lga-zone gray' }) +
      svg(kr.wire('wa', rPath(R_NAIVE), { cls: 'lga-wr lga-thick', marker: 'none' }) + kr.wire('wb', rPath(R_BEST), { cls: 'lga-wg lga-thick', marker: 'none' })) +
      kr.box('depot', R_DEPOT[0] - 34, R_DEPOT[1] - 16, '<b>デポ</b>', { w: 68, h: 32, cls: 'lga-node blue' }) +
      R_STOP.map(function (s, k) {
        return kr.box('s' + k, s[1] - 15, s[2] - 15, String(k + 1), { w: 30, h: 30, cls: 'lga-dot ' + (k === R_WIN ? 'amber' : 'blue') }) +
          kr.box('sl' + k, s[1] - 60, s[2] + 17, s[0], { w: 120, cls: 'lga-ax lga-c' });
      }).join('') +
      kr.box('ord', 486, 40, rOrders, { w: 296, cls: 'card blue lga-card' }) +
      kr.box('ta', 486, 40, rTable(R_A, '受付順'), { w: 296, cls: 'card red lga-card' }) +
      kr.box('tb', 486, 40, rTable(R_B, '最適化した順'), { w: 296, cls: 'card green lga-card' }) +
      kr.box('ka', 30, 388, '受付順：<b>' + R_A.km + ' km</b>', { w: 210, cls: 'lga-tag red' }) +
      kr.box('kb', 250, 388, '最適化：<b>' + R_B.km + ' km</b> (−' + R_SAVE + '%)', { w: 210, cls: 'lga-tag green' }) +
      kr.box('fh', 486, 50, 'バンの積載：ケース数と容量', { w: 296, cls: 'lga-cap' }) +
      kr.box('fcap', 486, 80, '', { w: 288, h: 44, cls: 'lga-bar gray' }) +
      kr.box('fbar', 486, 80, '<span>' + R_LOAD + ' / ' + R_CAP + '</span>', { w: Math.round(288 * R_LOAD / R_CAP), h: 44, cls: 'lga-bar green' }) +
      kr.box('ft', 486, 134, '積載率 = ' + R_LOAD + ' ÷ ' + R_CAP + ' = <b>' + R_FILL + '%</b>', { w: 288, cls: 'lga-tag green' }) +
      kr.box('ch', 486, 186, '同じ地域へ向かうトラック 2 台', { w: 296, cls: 'lga-cap' }) +
      R_CONS.map(function (f, k) {
        return kr.box('cc' + k, 486, 214 + k * 50, '', { w: 288, h: 40, cls: 'lga-bar gray' }) +
          kr.box('cb' + k, 486, 214 + k * 50, '<span>' + f + '%</span>', { w: Math.round(2.88 * f), h: 40, cls: 'lga-bar amber' });
      }).join('') +
      kr.box('cx', 486, 330, '1 台にまとめて <b>' + R_CONST + '%</b>：1 便削減', { w: 288, cls: 'lga-tag green' }) +
      kr.box('fn', 486, 40, hd('TMS はほかにも…') + li('コストとサービスで<b>運送会社</b>と輸送手段を選ぶ') + li('荷物を<b>手配</b>（テンダー）し、ラベルを印刷する') + li('出荷を<b>追跡</b>し、到着予定時刻を共有する') + li('<b>運賃請求</b>を契約料金と照合する'), { w: 296, cls: 'card purple lga-card' }) +
      kr.box('rl', 486, 40, hd('実際の道路') + li('渋滞や工事で所要時間が変わる') + li('各配送先の駐車場所と荷さばき場') + li('<b>運転時間</b>の上限がルートの長さを決める') + li('ドライバーの土地勘は今も重要', 'ok'), { w: 296, cls: 'card amber lga-card' }) +
      kr.moral('走行距離は短く、積載率は高く'),
    steps: [
      { line: N7.at('h', 'orders'), say: '<b>TMS</b> がバン 1 台分の本日の配送依頼を受け取ります： ' + R_STOP.length + ' か所、 ' + R_LOAD + ' ケース、うち 1 か所は<b>時間指定</b>つきです。', run: function (a) {
        kr.paint(a, R_MAPK + ' ord'); kr.wires(a, '');
      }, wait: 3600 },
      { line: N7.at('h2', 'naive'), say: '受付順に回ると町中をジグザグに走り、<b>' + R_A.km + ' km</b> になります。', run: function (a) {
        kr.paint(a, R_MAPK + ' ka ta'); kr.wires(a, 'wa');
      }, wait: 3600 },
      { line: N7.at('better'), say: 'ルーティングエンジンが訪問順を 1 周のループに並べ替えると <b>' + R_B.km + ' km</b>、走行距離は ' + R_SAVE + '% 減ります。', run: function (a) {
        kr.paint(a, R_MAPK + ' ka kb tb'); kr.wires(a, 'wb');
      }, wait: 3600 },
      { line: N7.at('window'), say: 'Café Mori には ' + hhmm(R_WEND) + 'までに届ける必要があります。受付順では到着が <b>' + hhmm(rEta(R_A, R_WIN)) + '</b>（遅延）、新しい順では <b>' + hhmm(rEta(R_B, R_WIN)) + '</b>.', run: function (a) {
        kr.paint(a, R_MAPK + ' kb tb'); kr.wires(a, 'wb'); a.flash(kr.id('s' + R_WIN));
      }, wait: 4000 },
      { line: N7.at('h3', 'fill'), say: '<b>積載率</b>（Fill rate）： ' + R_LOAD + ' ケースを ' + R_CAP + 'ケース積みのバンに載せると <b>' + R_FILL + '%</b>。空きスペースにも費用はかかるのに、何も稼ぎません。', run: function (a) {
        kr.paint(a, R_MAPK + ' fh fcap fbar ft'); kr.wires(a, 'wb'); a.move(kr.id('ft'), 486, 134);
      }, wait: 3800 },
      { line: N7.at('cons'), say: '<b>積み合わせ</b>：同じ地域へ向かう積載率 ' + R_CONS[0] + '% と ' + R_CONS[1] + '% のトラック 2 台を 1 台にまとめると <b>' + R_CONST + '%</b>.', run: function (a) {
        kr.paint(a, R_MAPK + ' fh fcap fbar ft ch cc0 cb0 cc1 cb1 cx'); kr.wires(a, 'wb'); a.move(kr.id('ft'), 486, 134);
      }, wait: 3800 },
      { line: N7.at('h4', 'func'), say: 'TMS はほかにも<b>運送会社の手配</b>、出荷の<b>追跡</b>、契約料金との<b>運賃請求チェック</b>を行います。', run: function (a) {
        kr.paint(a, R_MAPK + ' fn'); kr.wires(a, 'wb');
      }, wait: 3800 },
      { line: N7.at('real'), say: '計画は<b>実際の道路</b>で試されます：渋滞、駐車、運転時間。よいチームは地図にない情報をドライバーから集めます。', run: function (a) {
        kr.paint(a, R_MAPK + ' rl'); kr.wires(a, 'wb');
      }, wait: 3800 },
      { line: N7.at('take'), say: 'ルートが短く、車両が満載に近いほど、<b>コスト、CO₂、運転時間</b>が同時に減ります。', run: function (a) {
        kr.paint(a, R_MAPK + ' ft moral'); kr.wires(a, 'wb'); a.move(kr.id('ft'), 486, 60);
      }, wait: 3400 }
    ]
  });

  /* ======================= 8. Inventory accuracy and cycle counting ======================= */
  var N8 = notes('lg-inventory-accuracy', [
    ['h', '# 在庫精度'],
    ['rec', 'WMS の記録は、各ロケーションに何があるべきかを示す'],
    ['count', 'カウントで、実際に何があるかを確かめる'],
    ['b1', ''],
    ['h2', '# ロケーション単位で測る'],
    ['acc', 'ロケーション精度 = 一致したロケーション ÷ カウントしたロケーション'],
    ['units', '数量の合計が合っていても、ロケーションが違うことがある'],
    ['b2', ''],
    ['h3', '# 根本原因'],
    ['cause', 'スキャンなしの移動、格納ミス、ピッキングミス、破損、盗難'],
    ['fix', 'プロセスを直してから、理由コードつきで記録を修正する'],
    ['b3', ''],
    ['h4', '# 循環棚卸'],
    ['abc', '毎日少しずつカウントし、A 品目ほど頻繁に'],
    ['vs', '拠点を止めて年 1 回行う一斉棚卸の代わりに']
  ]);
  /* [location, SKU, system qty, counted qty] */
  var C_LOC = [
    ['A-01-1', 'TEA-500', 24, 24], ['A-01-2', 'GRN-500', 30, 25], ['A-01-3', 'COF-250', 36, 36], ['A-01-4', 'RICE-2K', 10, 10],
    ['A-02-1', 'MISO-1K', 18, 18], ['A-02-2', 'SOY-1L', 30, 30], ['A-02-3', 'NORI-10', 50, 50], ['A-02-4', 'UDON-5', 40, 40],
    ['B-02-1', 'GRN-500', 20, 25], ['B-02-2', 'SALT-1K', 12, 12], ['B-02-3', 'TEA-350', 22, 22], ['B-02-4', 'MIRIN', 16, 16]
  ];
  var C_BAD = C_LOC.map(function (r, k) { return r[2] !== r[3] ? k : -1; }).filter(function (k) { return k >= 0; });
  var C_OK = C_LOC.length - C_BAD.length, C_PCT = (100 * C_OK / C_LOC.length).toFixed(1);
  var C_SKU = 'GRN-500';
  var C_SYS = sum(C_LOC.filter(function (r) { return r[1] === C_SKU; }).map(function (r) { return r[2]; }));
  var C_CNT = sum(C_LOC.filter(function (r) { return r[1] === C_SKU; }).map(function (r) { return r[3]; }));
  /* cycle count plan: [class, locations, counts per year] */
  var C_PLAN = [['A', 200, 12, 'amber'], ['B', 600, 4, 'blue'], ['C', 1200, 1, 'gray']];
  var C_YEAR = sum(C_PLAN.map(function (p) { return p[1] * p[2]; })), C_DAYS = 250, C_DAY = C_YEAR / C_DAYS;
  if (C_BAD.join() !== '1,8' || C_PCT !== '83.3' || C_SYS !== 50 || C_CNT !== 50 || C_YEAR !== 6000 || C_DAY !== 24) throw new Error('lg-inventory-accuracy: data drifted');
  var ki = kit('i');
  var iX = function (k) { return 20 + (k % 4) * 112; }, iY = function (k) { return 44 + Math.floor(k / 4) * 92; };
  var I_CELLS = C_LOC.map(function (r, k) { return 'c' + k; }).join(' ');
  /* mode: 'sys' | 'count' | 'fixed' */
  var iCells = function (a, mode) {
    C_LOC.forEach(function (r, k) {
      var bad = r[2] !== r[3];
      var body = '<b>' + r[0] + '</b><small>' + r[1] + '</small>' +
        (mode === 'sys' ? '<small>システム ' + r[2] + '</small>' : mode === 'count' ? '<small>' + r[2] + ' → ' + r[3] + (bad ? ' ✗' : ' ✓') + '</small>' : '<small>' + r[3] + ' ✓</small>');
      a.text(ki.id('c' + k), body);
      ki.tone(a, 'c' + k, mode === 'count' ? (bad ? 'red' : 'green') : mode === 'fixed' ? 'green' : 'blue');
    });
  };
  /* the unscanned move: a token flies from A-01-2 to B-02-1 and stays there */
  var iMove = function (a) {
    a.move(ki.id('mvt'), iX(1) + 40, iY(1) + 26);
    a.later(300, function () { a.move(ki.id('mvt'), iX(8) + 50, iY(8) - 14); });
  };
  S.push({
    level: 'adv', id: 'lg-inventory-accuracy', title: '在庫精度と循環棚卸', pillar: '在庫', file: 'accuracy.md',
    tag: '<b>ロケーション単位</b>でカウントし、<b>根本原因</b>を見つけ、毎日少しずつ数えます。',
    code: N8.code,
    html: C_LOC.map(function (r, k) { return ki.box('c' + k, iX(k), iY(k), '', { w: 104, h: 80, cls: 'lga-node blue' }); }).join('') +
      ki.box('mvt', iX(8) + 50, iY(8) - 14, '5 箱', { w: 62, h: 28, cls: 'lga-tok red' }) +
      ki.box('acc', 470, 50, hd('ロケーション精度') + '<div class="lga-big">' + C_PCT + '%</div>' + li(C_OK + ' / ' + C_LOC.length + ' ロケーションが一致'), { w: 310, cls: 'card red lga-card' }) +
      ki.box('units', 470, 200, hd('数量 · ' + C_SKU) + li('システム ' + C_SYS + ' · 実数 ' + C_CNT + ' → <b>差異 0</b>') + li('それでも 2 か所が違う：5 ケースがスキャンなしで移動', 'bad'), { w: 310, cls: 'card amber lga-card' }) +
      ki.box('cause', 470, 50, hd('根本原因') + li('<b>スキャンなしの移動</b> ← 今回のケース', 'bad') + li('格納ロケーションの誤り') + li('ピッキングミス（品目や数量の誤り）') + li('破損が記録されていない') + li('盗難や紛失（ロス）'), { w: 310, cls: 'card amber lga-card' }) +
      ki.box('fix', 470, 50, hd('対策') + li('移動は RF タスクのみ：<b>移動元と移動先をスキャン</b>', 'ok') + li('2 件の記録を<b>理由コード</b>つきで修正', 'ok') + li('翌週に再カウント：<b>' + C_LOC.length + ' / ' + C_LOC.length + '</b>', 'ok'), { w: 310, cls: 'card green lga-card' }) +
      ki.box('ph', 20, 50, 'ABC 循環棚卸計画 · 年間カウント回数', { w: 440, cls: 'lga-cap' }) +
      C_PLAN.map(function (p, k) {
        return ki.box('pl' + k, 20, 90 + k * 70, '<b>' + p[0] + '</b>: ' + num(p[1]) + ' ロケーション × ' + p[2] + '/年', { w: 230, h: 50, cls: 'lga-blab' }) +
          ki.box('pb' + k, 260, 90 + k * 70, '<span>' + num(p[1] * p[2]) + '</span>', { w: Math.round(p[1] * p[2] / 15), h: 50, cls: 'lga-bar ' + p[3] });
      }).join('') +
      ki.box('pt', 20, 300, num(C_YEAR) + ' 回 ÷ ' + C_DAYS + ' 稼働日 = 1 日 <b>' + C_DAY + ' ロケーション</b>', { w: 440, cls: 'lga-tag green' }) +
      ki.box('vs', 470, 50, hd('年 1 回の一斉棚卸との比較') + li('週末に拠点を止める必要がない', 'ok') + li('誤りが 1 年後ではなく数週間で見つかる', 'ok') + li('よく動く品目を毎月チェック', 'ok'), { w: 310, cls: 'card blue lga-card' }) +
      ki.moral('数字だけでなく、プロセスを直す'),
    steps: [
      { line: N8.at('h', 'rec'), say: 'WMS の<b>記録</b>は、この ' + C_LOC.length + ' か所のロケーションそれぞれに何があるべきかを示しています。', run: function (a) {
        ki.paint(a, I_CELLS); iCells(a, 'sys');
      }, wait: 3200 },
      { line: N8.at('count'), say: 'カウント担当は記録を見ずに（<b>ブラインド</b>で）各ロケーションを数え、実際の数を入力します。', run: function (a) {
        ki.paint(a, I_CELLS); iCells(a, 'count');
      }, wait: 3600 },
      { line: N8.at('h2', 'acc'), say: '<b>' + C_OK + ' / ' + C_LOC.length + '</b> のロケーションが一致しているので、ロケーション精度は <b>' + C_PCT + '%</b> です。多くの拠点は 99% 以上を目指します。', run: function (a) {
        ki.paint(a, I_CELLS + ' acc'); iCells(a, 'count');
      }, wait: 3800 },
      { line: N8.at('units'), say: '合計で見ると ' + C_SKU + ' は、システム ' + C_SYS + '、実数 ' + C_CNT + '。<b>数量の合計は一致</b>していますが、2 つのロケーションはどちらも違います。', run: function (a) {
        ki.paint(a, I_CELLS + ' units mvt'); iMove(a); iCells(a, 'count');
      }, wait: 4000 },
      { line: N8.at('h3', 'cause'), say: '<b>なぜ</b>かを問います。今回は誰かが 5 ケースを A-01-2 から B-02-1 へ<b>スキャンせずに</b>移動していました。', run: function (a) {
        ki.paint(a, I_CELLS + ' cause mvt'); iMove(a); iCells(a, 'count');
      }, wait: 3800 },
      { line: N8.at('fix'), say: 'まず<b>プロセス</b>を直し（移動は RF タスクのみ）、次に理由コードつきで記録を修正します。再カウントは全件一致です。', run: function (a) {
        ki.paint(a, I_CELLS + ' fix'); iCells(a, 'fixed');
      }, wait: 3800 },
      { line: N8.at('h4', 'abc'), say: '<b>循環棚卸</b>：A ロケーションは毎月、B は四半期ごと、C は年 1 回カウントします。つまり 1 日 <b>' + C_DAY + ' ロケーション</b>です。', run: function (a) {
        ki.paint(a, 'ph pl0 pl1 pl2 pb0 pb1 pb2 pt'); ki.wires(a, '');
      }, wait: 3800 },
      { line: N8.at('vs'), say: '年 1 回の<b>一斉棚卸</b>と比べると、誤りは数週間で表面化し、拠点を止める必要もありません。', run: function (a) {
        ki.paint(a, 'ph pl0 pl1 pl2 pb0 pb1 pb2 pt vs'); ki.wires(a, '');
      }, wait: 3600 },
      { line: N8.at('fix', 'abc'), say: '精度は<b>プロセスの結果</b>です。毎日少しずつ数え、見つけた原因を一つずつ直します。', run: function (a) {
        ki.paint(a, 'ph pl0 pl1 pl2 pb0 pb1 pb2 pt vs moral'); ki.wires(a, '');
      }, wait: 3400 }
    ]
  });

  /* ======================= 9. Automation, AI and operational risk ======================= */
  var N9 = notes('lg-automation-ai', [
    ['h', '# 自動化が効く場所'],
    ['map', '各工程に、役立つ機械がある'],
    ['amr', 'AMR による Goods to Person：棚がピッカーのところへ来る'],
    ['case', '投資判断：回収期間 = 投資額 ÷ 年間の純削減額'],
    ['b1', ''],
    ['h2', '# AI の活用例'],
    ['fc', '受注を予測 → 日ごとの人員を計画'],
    ['more', 'スロッティング、到着予測、画像による破損チェック'],
    ['b2', ''],
    ['h3', '# リスク'],
    ['spof', '単一障害点：手作業の代替手順を用意する'],
    ['peak', '繁忙期：ピークに合わせて設計するか、あふれ分を計画する'],
    ['safe', '安全とルール：ロボットの近くの人、フォークリフト、危険物'],
    ['data', 'ロボットと AI にはきれいなデータが必要：寸法、重量、ロケーション'],
    ['b3', ''],
    ['take', '壊れたプロセスではなく、安定したプロセスを自動化する']
  ]);
  var X_FLOW = [['入荷', '寸法計測器'], ['格納', '自動倉庫'], ['ピッキング', 'AMR（棚搬送ロボット）'], ['梱包', '自動袋詰め'], ['出荷', '仕分け機']];
  var X_AI = ['人員予測', 'スロッティング', '到着予測', '破損チェック'];
  var X_RATE = [120, 280];                                         /* lines/h: manual batch vs AMR pilot */
  var X_INV = 120, X_FTE = 12, X_WAGE = 4.5, X_MAINT = 9;          /* ¥ million */
  var X_SAVE = X_FTE * X_WAGE, X_NET = X_SAVE - X_MAINT, X_PAY = (X_INV / X_NET).toFixed(1);
  var X_CUM = [0, 1, 2, 3, 4].map(function (y) { return y * X_NET - X_INV; });
  var X_FC = [5200, 4800, 6100, 5500, 7000], X_ACT = [5000, 5000, 6000, 5800, 7200], X_DAYS = ['月', '火', '水', '木', '金'];
  var X_ERR = (100 * sum(X_FC.map(function (f, k) { return Math.abs(f - X_ACT[k]) / X_ACT[k]; })) / X_FC.length).toFixed(1);
  var X_LPO = 3, X_STAFF = Math.ceil(X_FC[2] * X_LPO / X_RATE[0] / 8);
  var X_UP = 100, X_DOWN = 40, X_CAPD = 8000, X_PEAK = 12000;
  if (X_SAVE !== 54 || X_NET !== 45 || X_PAY !== '2.7' || X_CUM.join() !== '-120,-75,-30,15,60' || X_ERR !== '3.5' || X_STAFF !== 20) throw new Error('lg-automation-ai: data drifted');
  var kx = kit('x');
  var X_FLOWK = 'f0 f1 f2 f3 f4';
  var X_CH = 'a0 a1 a2 a3 a4';
  S.push({
    level: 'adv', id: 'lg-automation-ai', title: '自動化・AI・オペレーションリスク', pillar: 'デジタルと AI', file: 'automation.md',
    tag: 'ロボットと AI は<b>安定し、測定されたプロセス</b>の上で、止まったときの計画とともに効果を出します。',
    code: N9.code,
    html: X_FLOW.map(function (f, k) {
        return kx.box('f' + k, 20 + k * 154, 44, '<b>' + f[0] + '</b>', { w: 144, h: 40, cls: 'lga-node blue' }) +
          kx.box('a' + k, 20 + k * 154, 92, f[1], { w: 144, cls: 'lga-tag purple' });
      }).join('') +
      X_AI.map(function (n, k) { return kx.box('ai' + k, 20 + k * 192, 160, '🤖 ' + n, { w: 182, cls: 'lga-tag green' }); }).join('') +
      kx.box('amr', 20, 210, hd('Hikari での AMR 試験導入') + li('ロボットが棚を固定のピッキングステーションへ運ぶので、ピッカーは<b>歩かなくなる</b>。') + li('試験結果：<b>' + X_RATE[0] + ' → ' + X_RATE[1] + ' 行/時</b>。ベンダーの主張はまちまちなので、自社の受注で試す。'), { w: 440, cls: 'card purple lga-card' }) +
      kx.box('shelf', 520, 230, '🗄️ 棚', { w: 90, h: 34, cls: 'lga-tok amber' }) +
      kx.box('stn', 660, 300, '<b>ステーション</b>', { w: 120, h: 50, cls: 'lga-node green' }) +
      kx.box('bc', 20, 44, hd('投資判断（単位：百万円）') +
        '<div class="field"><i>投資額</i><b>' + X_INV + '</b></div><div class="field"><i>人件費削減： ' + X_FTE + ' 人 × ' + X_WAGE + '</i><b>' + X_SAVE + ' / 年</b></div>' +
        '<div class="field"><i>保守費</i><b>−' + X_MAINT + ' / 年</b></div><div class="field"><i><b>回収期間</b> = ' + X_INV + ' ÷ ' + X_NET + '</i><b>' + X_PAY + ' 年</b></div>', { w: 400, cls: 'card blue lga-card' }) +
      kx.box('cumh', 440, 44, '累積キャッシュ（0〜4 年目）', { w: 340, cls: 'lga-cap' }) +
      X_CUM.map(function (v, k) {
        var h = Math.round(Math.abs(v) * 1.1), y = v < 0 ? 230 : 230 - h;
        return kx.box('cu' + k, 450 + k * 66, y, '', { w: 50, h: h, cls: 'lga-bar ' + (v < 0 ? 'red' : 'green') }) +
          kx.box('cv' + k, 440 + k * 66, v < 0 ? y + h + 4 : y - 20, String(v), { w: 70, cls: 'lga-ax lga-c' });
      }).join('') +
      kx.box('fch', 20, 44, '1 日の受注数：予測と実績', { w: 440, cls: 'lga-cap' }) +
      X_FC.map(function (f, k) {
        return kx.box('ff' + k, 30 + k * 86, 330 - Math.round(f / 30), '', { w: 32, h: Math.round(f / 30), cls: 'lga-bar purple' }) +
          kx.box('fa' + k, 64 + k * 86, 330 - Math.round(X_ACT[k] / 30), '', { w: 32, h: Math.round(X_ACT[k] / 30), cls: 'lga-bar gray' }) +
          kx.box('fd' + k, 30 + k * 86, 336, X_DAYS[k], { w: 66, cls: 'lga-ax lga-c' });
      }).join('') +
      kx.box('fct', 470, 80, hd('人員計画') + li('平均予測誤差：<b>' + X_ERR + '%</b>') + li('水曜日： ' + num(X_FC[2]) + ' 件 × ' + X_LPO + ' ライン ÷ ' + X_RATE[0] + ' 行/時 ÷ 8 時間 → <b>' + X_STAFF + ' 人</b>') + li('紫 = 予測、灰色 = 実績'), { w: 310, cls: 'card purple lga-card' }) +
      kx.box('more', 470, 230, hd('その他の AI 活用') + li('<b>スロッティング</b>：毎週ロケーションを並べ替え') + li('<b>到着予測</b>：渋滞と履歴から配達時刻を予測') + li('<b>画像</b>：入荷時に破損した箱を見つける'), { w: 310, cls: 'card green lga-card' }) +
      kx.box('uh', 20, 190, 'ロボットが止まったときの処理能力', { w: 440, cls: 'lga-cap' }) +
      kx.box('u0', 20, 222, '<span>通常 ' + X_UP + '%</span>', { w: X_UP * 4, h: 40, cls: 'lga-bar green' }) +
      kx.box('u1', 20, 272, '<span>手作業の代替 ' + X_DOWN + '%</span>', { w: X_DOWN * 4, h: 40, cls: 'lga-bar red' }) +
      kx.box('spof', 470, 190, hd('故障への備え') + li('手作業の代替手順を用意し、訓練しておく') + li('予備部品を常備し、ベンダーの対応時間を契約に入れる') + li('バッテリー、ネットワーク、ソフトウェア更新'), { w: 310, cls: 'card red lga-card' }) +
      kx.box('peak', 20, 190, hd('繁忙期') + li('ロボットの処理能力 <b>' + num(X_CAPD) + '</b> 件/日、年末のピーク <b>' + num(X_PEAK) + '</b>.') + li('手作業のあふれ対応エリアと臨時スタッフで、超過分 <b>' + num(X_PEAK - X_CAPD) + '</b>.'), { w: 440, cls: 'card amber lga-card' }) +
      kx.box('safe', 470, 190, hd('安全とルール（日本、2026 年時点）') + li('ロボットのエリアと人のエリアを分ける') + li('最大荷重 1 t 以上のフォークリフトには技能講習の修了が必要') + li('危険物の貯蔵は規制されている') + li('一般的な学習用の情報であり、法的助言ではありません'), { w: 310, cls: 'card red lga-card' }) +
      kx.box('data', 20, 190, hd('まずデータ') + li('ロボットには各品目の<b>寸法と重量</b>が、AI にはきれいな履歴が必要。') + li('自動化の<b>前に</b>マスターデータとスキャンを直す。', 'ok'), { w: 440, cls: 'card blue lga-card' }) +
      kx.moral('壊れたプロセスではなく、安定したプロセスを自動化する'),
    steps: [
      { line: N9.at('h', 'map'), say: 'どの工程にも役立つ機械があり、<b>AI</b> はその計画を助けます。でも、どれも乱れたプロセスを単独では直せません。', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' ai0 ai1 ai2 ai3'); kx.mark(a, X_FLOWK, '', 'lga-on');
      }, wait: 3800 },
      { line: N9.at('amr'), say: '<b>Goods to Person</b>：自律走行ロボット（AMR）が棚をピッカーのところへ運びます。架空の試験導入では、生産性が ' + X_RATE[0] + ' から <b>' + X_RATE[1] + '</b> 行/時になりました。', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' amr shelf stn'); kx.mark(a, X_FLOWK, 'f2', 'lga-on'); a.move(kx.id('shelf'), 520, 230);
        a.later(400, function () { a.move(kx.id('shelf'), 675, 250); });
      }, wait: 4000 },
      { line: N9.at('case'), say: '投資判断：投資額 ¥' + X_INV + 'M、保守費を引いた削減額は年 ¥' + X_NET + 'M。<b>回収期間 ' + X_PAY + ' 年</b>です。', run: function (a) {
        kx.paint(a, 'bc cumh cu0 cu1 cu2 cu3 cu4 cv0 cv1 cv2 cv3 cv4');
      }, wait: 4000 },
      { line: N9.at('h2', 'fc'), say: 'AI で<b>受注を予測</b>すれば、日ごとの人員を計画できます。ここでの平均誤差は <b>' + X_ERR + '%</b>：水曜日は ' + X_STAFF + ' 人のピッカーが必要です。', run: function (a) {
        kx.paint(a, 'fch ff0 ff1 ff2 ff3 ff4 fa0 fa1 fa2 fa3 fa4 fd0 fd1 fd2 fd3 fd4 fct');
      }, wait: 4200 },
      { line: N9.at('more'), say: 'ほかにも役立つ AI：<b>スロッティング</b>、配達の<b>到着予測</b>、破損の<b>画像チェック</b>。どれも成功の測り方を明確にする必要があります。', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' ai0 ai1 ai2 ai3 more'); kx.mark(a, X_FLOWK, '', 'lga-on');
      }, wait: 3800 },
      { line: N9.at('h3', 'spof'), say: 'リスク：ロボットシステムは<b>単一障害点</b>です。止まると、手作業の代替では通常の <b>' + X_DOWN + '%</b> しか出せないかもしれません。', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' uh u0 u1 spof'); kx.mark(a, X_FLOWK, 'f2', 'lga-on');
      }, wait: 4000 },
      { line: N9.at('peak'), say: 'リスク：<b>繁忙期</b>。平均的な日に合わせた設備には、年末ピークのあふれ対応計画が必要です。', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' peak'); kx.mark(a, X_FLOWK, '', 'lga-on');
      }, wait: 3800 },
      { line: N9.at('safe'), say: '<b>安全とルール</b>：人とロボットを分け、フォークリフト運転者に資格を持たせ、危険物の保管ルールを守ります。', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' peak safe'); kx.mark(a, X_FLOWK, '', 'lga-on');
      }, wait: 3800 },
      { line: N9.at('data', 'take'), say: 'ロボットと AI は<b>データ</b>で動きます。まずマスターデータとスキャンを整え、それから<b>安定したプロセス</b>を自動化します。', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' data moral'); kx.mark(a, X_FLOWK, X_FLOWK, 'lga-on');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lg-tms-routing': {
      facts: [
        ['TMS（輸配送管理システム）', '輸送を計画・実行する：積載、ルート、運送会社、追跡、運賃請求。'],
        ['VRP', '配送計画問題：車両ごとの配送先とその順番を決める。ヒューリスティクスで解く。'],
        ['時間指定', '配送先が荷物を受け取れる時間帯。'],
        ['積載率', '使った積載量 ÷ 車両の容量（重量、容積、パレット数のいずれか）。'],
        ['テンダー（手配）', '運送会社に荷物を提示し、合意済みの料金で引き受けるか断るかを決めてもらうこと。']
      ],
      pitfalls: [
        '距離だけを最適化して時間指定を守れず、遅れた配達を受け取ってもらえない。',
        '軽くてかさばる貨物の積載率を重量で測る：容積で先に満杯になる。',
        'ドライバーの声を無視する：通れない道にバンを送る計画になる。'
      ],
      uses: [
        '配送車両の毎日のルート計画。',
        'コストと定時率で路線ごとに運送会社を選ぶ。',
        '運賃請求を契約料金と照合する。'
      ],
      interview: [
        { q: 'トラックの積載率をどう上げますか？', a: '同じ地域や同じ日の注文をまとめ、適切な車格を使い、顧客と配送曜日を決め、パレット化と積み付けを改善し、同じ路線の他の荷主と荷物を共有します。' },
        { q: 'なぜ毎朝のルート計画を完全に解けないのですか？', a: '訪問順の組み合わせは爆発的に増えます。エンジンはヒューリスティクスでとても良いルートを素早く見つけますし、渋滞やキャンセルなど現実の変化でいずれにせよ再計画が必要です。' }
      ]
    },
    'lg-inventory-accuracy': {
      facts: [
        ['ロケーション精度', 'カウントしたロケーションのうち、SKU と数量の両方が記録と一致した割合。'],
        ['循環棚卸', '全部を一度に数えず、毎日少数のロケーションを数えること。'],
        ['ブラインドカウント', 'カウント担当が予定数量を見ないので、確認するだけで済ませられない。'],
        ['理由コード', '在庫調整をした理由（破損、発見、紛失、カウント誤り）。'],
        ['ロス（シュリンク）', '盗難、破損、ミスで失われた在庫。']
      ],
      pitfalls: [
        '数量や金額の精度だけを報告する：ロケーション間の入れ違いが、合計の中に隠れる。',
        '原因を探さずに記録を直す：同じ誤りが翌週また起きる。',
        'カウント担当に予定数量を見せる：カウントがただの確認になる。'
      ],
      uses: [
        'WMS で毎日の循環棚卸計画を設定する。',
        '在庫調整の根本原因を毎週振り返る。',
        '一斉棚卸なしでも在庫記録が信頼できることを監査人に示す。'
      ],
      interview: [
        { q: 'なぜ在庫精度をロケーション単位で測るのですか？', a: 'ピッカーはロケーションへ行くからです。在庫が違う場所にあれば、SKU の合計数量が正しくても注文は失敗します。' },
        { q: 'ABC 循環棚卸はどう進めますか？', a: 'SKU やロケーションを動きや金額で順位づけします。A は頻繁に（例：毎月）、B はそれより少なく、C は年 1 回数え、誤りの影響が大きいところに労力を集めます。' }
      ]
    },
    'lg-automation-ai': {
      facts: [
        ['AMR', '自律走行搬送ロボット：固定の軌道なしに棚、トート、カートを運ぶ。'],
        ['Goods to Person（GTP）', 'ピッカーが在庫まで歩く代わりに、在庫が固定ステーションへ来る方式。'],
        ['AS/RS', '自動倉庫：高密度ラックの中をクレーンやシャトルが動く。'],
        ['回収期間', '投資額 ÷ 年間の純削減額。投資判断の最初の簡易チェック。'],
        ['予測誤差（MAPE）', '|予測 − 実績| ÷ 実績 の平均。小さいほど良い。']
      ],
      pitfalls: [
        'マスターデータが不十分なまま自動化する：寸法や重量が不明な品目でロボットが止まる。',
        '平均的な日に合わせて設備を決め、ピークの計画がない。',
        '人を再配置しないため、実際には起きない人件費削減を計上する。'
      ],
      uses: [
        'Goods to Person ロボットの投資判断資料を作る。',
        '受注予測から毎日の人員を計画する。',
        '稼働前に手作業の代替手順を設計する。'
      ],
      interview: [
        { q: '倉庫ロボットを買う前に何を確認しますか？', a: '受注特性と成長、現在の生産性、マスターデータの品質、ピークと平均の差、建物の制約、代替手順とサポート、そして自社の試験導入の数値にもとづく回収期間です。' },
        { q: '倉庫での現実的な AI 活用例を一つ挙げてください。', a: '日々の受注量を予測して人員を計画することです。拠点がすでに持つデータを使い、効果（残業、手待ち時間）を測りやすく、最終的な計画は人が決めます。' }
      ]
    }
  });
})();
