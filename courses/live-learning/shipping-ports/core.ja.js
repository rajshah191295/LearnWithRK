/* Shipping & Ports track: Foundations lessons (level 'core'): container, bulk and tanker ships and how each earns;
 * the TEU, liner loops and alliances; how ports and terminals make money.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (every class and id starts with shp). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var usd = function (n) { return '$' + num(n); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="shp-li' + (c ? ' shp-' + c : '') + '">' + h + '</div>'; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key */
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
  /* one lesson's stage kit: every id is shp1-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'shp1-' + key + '-' + k; };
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
  /* a simple side view of a ship: kind 'box' (container), 'bulk' or 'tank' */
  /* a closed ellipse as two half arcs (one arc with equal end points is ambiguous) */
  var oval = function (c, rx, ry) {
    return 'M ' + (c.x + rx) + ' ' + c.y + ' A ' + rx + ' ' + ry + ' 0 0 1 ' + (c.x - rx) + ' ' + c.y + ' A ' + rx + ' ' + ry + ' 0 0 1 ' + (c.x + rx) + ' ' + c.y;
  };
  var shipSvg = function (kind) {
    var s = '<svg class="shp-svg" viewBox="0 0 200 70" aria-hidden="true">';
    s += '<path class="sea" d="M0 66 Q12 62 25 66 T50 66 T75 66 T100 66 T125 66 T150 66 T175 66 T200 66"/>';
    s += '<path class="hull" d="M4 40 L196 40 L182 62 L16 62 Z"/>';
    s += '<rect class="deck" x="164" y="18" width="20" height="22" rx="2"/><rect class="deck" x="170" y="10" width="8" height="8"/>';
    if (kind === 'box') {
      for (var c = 0; c < 9; c++) for (var r = 0; r < 3; r++) s += '<rect class="bx b' + ((c * 3 + r * 2) % 5) + '" x="' + (14 + c * 16.5) + '" y="' + (31 - r * 8) + '" width="16" height="8"/>';
    } else if (kind === 'bulk') {
      for (var h = 0; h < 5; h++) s += '<rect class="deck" x="' + (16 + h * 29) + '" y="33" width="24" height="7" rx="2"/>';
      for (var q = 0; q < 4; q++) s += '<path class="pipe" d="M' + (43 + q * 29) + ' 40 L' + (43 + q * 29) + ' 16 L' + (56 + q * 29) + ' 24"/>';
    } else {
      s += '<path class="pipe" d="M14 36 L160 36"/><path class="pipe" d="M80 36 L80 28 L96 28 L96 36"/>';
      for (var t = 0; t < 6; t++) s += '<circle class="pipe" cx="' + (22 + t * 24) + '" cy="36" r="2.5"/>';
    }
    return s + '</svg>';
  };
  var S = [];

  /* ======================= 1. Container, bulk and tanker ships ======================= */
  var N1 = notes('sp-ship-types', [
    ['h', '# 海で貨物を運ぶ3つの方法'],
    ['box', 'コンテナ船: 鋼の箱に入れた完成品'],
    ['bulk', 'ばら積み船: 船倉に流し込むばら貨物'],
    ['tank', 'タンカー: タンクにポンプで送る液体'],
    ['b1', ''],
    ['h2', '# 2つのビジネスモデル'],
    ['liner', '定期船: 決まった航路と時刻表、1隻に多くの荷主'],
    ['tramp', '不定期船: 貨物のある所へ行く。1航海1貨物が多い'],
    ['b2', ''],
    ['h3', '# 稼ぎ方'],
    ['pay1', '定期船: コンテナ1本（1TEU）あたりの運賃'],
    ['pay2', '不定期船: 1tあたりの運賃、または1日あたりの用船料'],
    ['b3', ''],
    ['h4', '# 不定期船の1航海（MV Aozora、石炭）'],
    ['rev', '売上 = トン数 × 運賃率'],
    ['cost', '燃料費、港費、船の1日のコストを引く'],
    ['res', '残りが航海の結果']
  ]);
  /* MV Aozora (fictional bulk carrier), one coal voyage, example prices in USD */
  var V_T = 70000, V_RATE = 18, V_REV = V_T * V_RATE;
  var V_DAYS = 25, V_DAY = 14000;
  var V_COST = [['燃料', 420000, 'amber'], ['港費', 160000, 'purple'], ['船のコスト', V_DAYS * V_DAY, 'red']];
  var V_CT = sum(V_COST.map(function (r) { return r[1]; })), V_RES = V_REV - V_CT;
  if (V_REV !== 1260000 || V_CT !== 930000 || V_RES !== 330000) throw new Error('sp-ship-types: data drifted');
  var V_PX = 1 / 5000, V_BASE = 350, V_COLX = [40, 150, 260, 370, 480], V_CW = 90;
  var k1 = kit('t');
  var SHIPS = [
    ['box', 'コンテナ船', 'blue', '標準の箱に入った完成品を、クレーンで積む。', ['テレビ', '衣類', '自動車部品', '冷凍食品']],
    ['bulk', 'ばら積み船', 'amber', 'ばら貨物を大きな船倉に流し込むか、つかんで入れる。', ['鉄鉱石', '石炭', '穀物', 'セメント']],
    ['tank', 'タンカー', 'red', '液体をパイプでタンクに送る。', ['原油', 'ガソリン', '化学品', 'LNG（ガス運搬船）']]
  ];
  /* waterfall columns: revenue, then each cost hanging down, then the result */
  var vTop = V_BASE - V_REV * V_PX, vCols = [], vY = vTop;
  vCols.push(['売上', vTop, V_REV * V_PX, 'blue', V_REV]);
  V_COST.forEach(function (r) { vCols.push([r[0], vY, r[1] * V_PX, r[2], r[1]]); vY += r[1] * V_PX; });
  vCols.push(['結果', vY, V_BASE - vY, 'green', V_RES]);
  if (Math.round(V_BASE - vY) !== 66) throw new Error('sp-ship-types: chart drifted');
  /* liner loop: 4 ports on an ellipse */
  var L_C = { x: 205, y: 165 }, L_RX = 105, L_RY = 58;
  var L_PORT = ['港 A', '港 B', '港 C', '港 D'];
  var lPt = function (k) { var t = (-90 + 90 * k) * Math.PI / 180; return { x: Math.round(L_C.x + L_RX * Math.cos(t)), y: Math.round(L_C.y + L_RY * Math.sin(t)) }; };
  var L_COL = 'liner lport0 lport1 lport2 lport3 lship ltime';
  var T_COL = 'tramp tload tdis tship tnote';
  S.push({
    level: 'core', id: 'sp-ship-types', title: 'コンテナ船・ばら積み船・タンカー', pillar: 'ビジネス', file: 'ship-types.md',
    tag: '<b>貨物</b>が船を決め、船が船主の<b>稼ぎ方</b>を決めます。',
    code: N1.code,
    html: svg(k1.wire('loop', oval(L_C, L_RX, L_RY), { cls: 'shp-wb', marker: 'none' }) +
        k1.wire('tw', 'M 480 150 L 700 150', { cls: 'shp-wa' })) +
      SHIPS.map(function (s, k) {
        return k1.box('s' + k, 20 + k * 260, 36, hd(s[1]) + shipSvg(s[0]) + li(s[3]) +
          '<div class="shp1-cargo">' + s[4].map(function (c) { return '<span class="chip ' + s[2] + '">' + c + '</span>'; }).join('') + '</div>', { w: 240, cls: 'card ' + s[2] + ' shp-card shp1-ship' });
      }).join('') +
      k1.box('liner', 20, 36, '<b>定期船</b><small>毎週、同じ港を同じ順に</small>', { w: 370, h: 236, cls: 'shp-zone blue' }) +
      L_PORT.map(function (p, k) { var q = lPt(k); var lx = [q.x + 18, q.x + 16, q.x - 32, q.x - 80][k], ly = [q.y - 12, q.y - 12, q.y + 16, q.y - 12][k]; return k1.box('lport' + k, lx, ly, p, { w: 64, cls: 'shp1-port' }); }).join('') +
      k1.box('lship', L_C.x - 13, L_C.y - L_RY - 13, '🚢', { w: 26, h: 26, cls: 'shp-dot blue', style: 'font-size:14px' }) +
      k1.box('ltime', L_C.x - 90, L_C.y - 12, '毎週月曜に港 A を出港', { w: 180, cls: 'shp-cap shp-c' }) +
      k1.box('tramp', 410, 36, '<b>不定期船</b><small>次の貨物のある所へ</small>', { w: 370, h: 236, cls: 'shp-zone amber' }) +
      k1.box('tload', 420, 136, '積地港', { w: 80, cls: 'shp1-port' }) +
      k1.box('tdis', 680, 136, '揚地港', { w: 96, cls: 'shp1-port' }) +
      k1.box('tship', 600, 108, '🚢', { w: 26, h: 26, cls: 'shp-dot amber', style: 'font-size:14px' }) +
      k1.box('tnote', 430, 190, '用船者1社、貨物1つ、そして次を探す', { w: 330, cls: 'shp-cap shp-c' }) +
      k1.box('pay1', 20, 290, hd('定期船は箱ごとに稼ぐ') + li('コンテナ1本あたりの運賃、例えば <b>1TEUあたり$1,500</b>（例の価格）。'), { w: 370, cls: 'card blue shp-card' }) +
      k1.box('pay2', 410, 290, hd('不定期船はトン単位か日単位で稼ぐ') + li('運賃は例えば <b>$' + V_RATE + ' /t</b>、または用船料で例えば <b>' + usd(V_DAY) + ' /日</b>。'), { w: 370, cls: 'card amber shp-card' }) +
      vCols.map(function (c, k) {
        return k1.box('c' + k, V_COLX[k], c[1], '<span>' + usd(c[4]) + '</span>', { w: V_CW, h: Math.round(c[2]), cls: 'shp-seg ' + c[3] }) +
          k1.box('cl' + k, V_COLX[k] - 5, V_BASE + 6, c[0], { w: V_CW + 10, cls: 'shp-ax shp-c' });
      }).join('') +
      k1.box('vc', 580, 40, hd('MV Aozora · 石炭の航海') +
        '<div class="field"><i>貨物</i><b>' + num(V_T) + ' t</b></div>' +
        '<div class="field"><i>運賃</i><b>$' + V_RATE + ' / t</b></div>' +
        '<div class="field"><i>航海</i><b>' + V_DAYS + ' 日</b></div>' +
        '<div class="field"><i>船の日額</i><b>' + usd(V_DAY) + ' / 日</b></div>', { w: 200, cls: 'card amber shp-card' }) +
      k1.box('vr', 580, 296, '結果 <b>' + usd(V_RES) + '</b><br>' + Math.round(100 * V_RES / V_REV) + '%（売上比）', { w: 200, cls: 'shp-tag green' }) +
      k1.moral('箱か、ばらか、タンクか: 貨物がビジネスを決める'),
    steps: [
      { line: N1.at('h', 'box'), say: '<b>コンテナ船</b>は完成品を標準の鋼の箱に詰めて運ぶので、どんな貨物も同じクレーンで扱えます。', run: function (a) {
        k1.paint(a, 's0'); k1.wires(a, '');
      }, wait: 3400 },
      { line: N1.at('bulk'), say: '<b>ばら積み船</b>は鉄鉱石、石炭、穀物のようなばら貨物を、大きな船倉に流し込むか、つかんで入れて運びます。', run: function (a) {
        k1.paint(a, 's0 s1'); k1.wires(a, '');
      }, wait: 3400 },
      { line: N1.at('tank'), say: '<b>タンカー</b>はパイプで送り込む液体を運びます。LNGのような液化ガスは専用の<b>ガス運搬船</b>で運びます。', run: function (a) {
        k1.paint(a, 's0 s1 s2'); k1.wires(a, '');
      }, wait: 3600 },
      { line: N1.at('h2', 'liner'), say: 'コンテナ船は<b>定期船</b>として走ります。バスのように航路と時刻表を公表し、1隻に何百もの荷主の貨物を載せます。', run: function (a) {
        k1.paint(a, L_COL); k1.wires(a, 'loop');
        var p = function (k) { var q = lPt(k % 4); a.move(k1.id('lship'), q.x - 13, q.y - 13); };
        p(0); a.later(700, function () { p(1); }); a.later(1500, function () { p(2); }); a.later(2300, function () { p(3); }); a.later(3100, function () { p(4); });
      }, wait: 4200 },
      { line: N1.at('tramp'), say: 'ばら積み船やタンカーの多くは<b>不定期船</b>です。1つの貨物か一定期間だけ雇われ、用船者が必要な所へ行きます。', run: function (a) {
        k1.paint(a, L_COL + ' ' + T_COL); k1.wires(a, 'loop tw');
        var q = lPt(0); a.move(k1.id('lship'), q.x - 13, q.y - 13);
        a.move(k1.id('tship'), 470, 108); a.later(300, function () { a.move(k1.id('tship'), 640, 108); });
      }, wait: 3800 },
      { line: N1.at('h3', 'pay1', 'pay2'), say: 'だから稼ぎ方が違います。定期船は<b>箱ごと</b>に運賃を取り、不定期船の船主は貨物<b>1tあたり</b>か、1日あたりの<b>用船料</b>で稼ぎます。', run: function (a) {
        k1.paint(a, L_COL + ' ' + T_COL + ' pay1 pay2'); k1.wires(a, 'loop tw');
        var q = lPt(0); a.move(k1.id('lship'), q.x - 13, q.y - 13); a.move(k1.id('tship'), 640, 108);
      }, wait: 4000 },
      { line: N1.at('h4', 'rev'), say: '不定期船の1航海を追います: <b>MV Aozora</b> は石炭 ' + num(V_T) + ' t を1tあたり $' + V_RATE + ' で運ぶので、売上は <b>' + usd(V_REV) + '</b>.', run: function (a) {
        k1.paint(a, 'vc c0 cl0'); k1.wires(a, '');
      }, wait: 3600 },
      { line: N1.at('cost'), say: '燃料費、港費、そして船自体のコスト（1日 <b>' + usd(V_DAY) + ' </b>× ' + V_DAYS + ' 日）を差し引きます。', run: function (a) {
        k1.paint(a, 'vc c0 cl0 c1 cl1 c2 cl2 c3 cl3'); k1.wires(a, '');
      }, wait: 3600 },
      { line: N1.at('res'), say: 'この航海で残るのは <b>' + usd(V_RES) + '</b> です。運賃が下がったり燃料が上がったりすると、この結果はすぐ赤字になります。', run: function (a) {
        k1.paint(a, 'vc vr c0 cl0 c1 cl1 c2 cl2 c3 cl3 c4 cl4 moral'); k1.wires(a, '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The TEU, liner loops and alliances ======================= */
  var N2 = notes('sp-teu-loops', [
    ['h', '# 箱'],
    ['teu', '20フィートコンテナ = 1 TEU（20フィート換算単位）'],
    ['feu', '40フィートコンテナ = 2 TEU（FEUとも呼ぶ）'],
    ['b1', ''],
    ['h2', '# 定期航路のループ'],
    ['loop', 'ループは同じ港を決まった順に寄港する（寄港順序）'],
    ['days', '1周: 海上と港で56日'],
    ['ships', '週1便: 必要な船 = 56 ÷ 7 = 8'],
    ['b2', ''],
    ['h3', '# 船を埋める'],
    ['cap', '能力 14,000 TEU、この航海の予約 11,900 TEU'],
    ['util', '積載率 = 予約 ÷ 能力 = 85%'],
    ['b3', ''],
    ['h4', '# アライアンスと共同配船'],
    ['vsa', '複数の船社が1つのループに船を出し、スペースを分け合う'],
    ['why', '各社は全部の船を持たずに週1便を売れる']
  ]);
  var T_ROUND = 56, T_FREQ = 7, T_SHIPS = T_ROUND / T_FREQ;
  var T_CAP = 14000, T_BOOK = 11900, T_UTIL = Math.round(100 * T_BOOK / T_CAP);
  /* fictional lines sharing the loop: [name, ships, tone] */
  var T_LINE = [['Kumo Line', 3, 'blue'], ['Nami Line', 3, 'green'], ['Hoshi Line', 2, 'purple']];
  if (T_SHIPS !== 8 || T_UTIL !== 85 || sum(T_LINE.map(function (r) { return r[1]; })) !== T_SHIPS) throw new Error('sp-teu-loops: data drifted');
  var k2 = kit('u');
  var U_PORT = ['上海', '寧波', 'シンガポール', 'ロッテルダム', 'ハンブルク'];
  var U_C = { x: 285, y: 205 }, U_RX = 220, U_RY = 122;
  var uPt = function (deg) { var t = deg * Math.PI / 180; return { x: Math.round(U_C.x + U_RX * Math.cos(t)), y: Math.round(U_C.y + U_RY * Math.sin(t)) }; };
  var U_PDEG = [-150, -90, -30, 60, 120];
  var U_DOTS = []; for (var d = 0; d < T_SHIPS; d++) U_DOTS.push('dot' + d);
  var U_LOOP = 'p0 p1 p2 p3 p4 pd0 pd1 pd2 pd3 pd4 ';
  var uOwner = function (k) { var acc = 0; for (var j = 0; j < T_LINE.length; j++) { acc += T_LINE[j][1]; if (k < acc) return j; } return -1; };
  /* place n dots evenly round the loop; colour by owner if `own` */
  var uDots = function (a, n, own) {
    for (var k = 0; k < T_SHIPS; k++) {
      var q = uPt(-150 + 45 * k);
      a.move(k2.id('dot' + k), q.x - 11, q.y - 11);
      k2.tone(a, 'dot' + k, own ? T_LINE[uOwner(k)][2] : 'blue');
    }
    return U_DOTS.slice(0, n).join(' ');
  };
  var U_BW = 560, U_PXT = U_BW / T_CAP;
  S.push({
    level: 'core', id: 'sp-teu-loops', title: 'TEU・定期航路のループ・アライアンス', pillar: '定期船輸送', file: 'teu-loops.md',
    tag: 'コンテナ船社は<b>TEU</b>で数え、決まった<b>ループ</b>で船を回し、<b>アライアンス</b>で船を共有します。',
    code: N2.code,
    html: svg(k2.wire('loop', oval(U_C, U_RX, U_RY), { cls: 'shp-wb', marker: 'none' })) +
      k2.box('b20', 60, 70, '20フィート<small>1 TEU</small>', { w: 150, h: 70, cls: 'shp1-box blue' }) +
      k2.box('b40', 60, 190, '40フィート<small>2 TEU · FEU</small>', { w: 300, h: 70, cls: 'shp1-box amber' }) +
      k2.box('b20a', 60, 280, '1 TEU', { w: 150, h: 34, cls: 'shp1-box blue' }) +
      k2.box('b20b', 210, 280, '1 TEU', { w: 150, h: 34, cls: 'shp1-box blue' }) +
      k2.box('dim', 430, 60, hd('標準サイズ（外寸、概数）') +
        '<div class="field"><i>20フィート</i><b>6.1 × 2.44 × 2.59 m</b></div>' +
        '<div class="field"><i>40フィート</i><b>12.2 × 2.44 × 2.59 m</b></div>' +
        '<div class="field"><i>40フィート ハイキューブ</i><b>高さ 2.90 m</b></div>' +
        li('船の大きさ、港の取扱量、運賃はすべて<b>TEU</b>で数えます。'), { w: 350, cls: 'card blue shp-card' }) +
      U_PORT.map(function (p, k) { var t = U_PDEG[k] * Math.PI / 180, x = U_C.x + (U_RX + 34) * Math.cos(t), y = U_C.y + (U_RY + 24) * Math.sin(t); return k2.box('p' + k, Math.round(x - 44), Math.round(y - 12), p, { w: 88, cls: 'shp1-port' }); }).join('') +
      U_PORT.map(function (p, k) { var q = uPt(U_PDEG[k]); return k2.box('pd' + k, q.x - 5, q.y - 5, '', { w: 10, h: 10, cls: 'shp-dot gray' }); }).join('') +
      U_DOTS.map(function (x) { return k2.box(x, U_C.x - 11, U_C.y - 11, '🚢', { w: 22, h: 22, cls: 'shp-dot blue' }); }).join('') +
      k2.box('mid', U_C.x - 100, U_C.y - 24, '', { w: 200, cls: 'shp-cap shp-c' }) +
      k2.box('side', 560, 40, '', { w: 220, cls: 'card blue shp-card' }) +
      k2.box('capl', 40, 90, 'この航海 · 積んだTEUと能力', { w: 560, cls: 'shp-cap' }) +
      k2.box('capo', 40, 130, '<span>' + num(T_CAP) + ' TEU の能力</span>', { w: U_BW, h: 56, cls: 'shp-bar shp-out blue' }) +
      k2.box('capf', 40, 130, '<span>' + num(T_BOOK) + ' 予約済み</span>', { w: Math.round(T_BOOK * U_PXT), h: 56, cls: 'shp-bar green' }) +
      k2.box('capt', 40, 210, '積載率 <b>' + T_UTIL + '%</b> · ' + num(T_CAP - T_BOOK) + ' TEU は空のまま航海', { w: 400, cls: 'shp-tag green' }) +
      k2.box('capn', 40, 260, li('船は満載でも半分空でもほぼ同じコストで走るので、追加の予約1本はほぼ<b>利益</b>です。空きスロットは二度と取り戻せません。'), { w: 560, cls: 'shp-card' }) +
      k2.moral('TEUで数え、ループで回し、船を共有する'),
    steps: [
      { line: N2.at('h', 'teu'), say: '基本の単位は<b>TEU</b>、20フィートコンテナ1本です。大型コンテナ船は1万本をゆうに超えて積みます。', run: function (a) {
        k2.paint(a, 'b20 dim'); k2.wires(a, '');
      }, wait: 3400 },
      { line: N2.at('feu'), say: '最もよく使う箱は<b>40フィート</b>コンテナです。<b>2 TEU</b>と数え、FEUとも呼びます。', run: function (a) {
        k2.paint(a, 'b20 b40 b20a b20b dim'); k2.wires(a, '');
      }, wait: 3400 },
      { line: N2.at('h2', 'loop'), say: '定期航路の<b>ループ</b>は同じ港を同じ順に寄港します。この模式的なアジア〜欧州ループは5港に寄ります。', run: function (a) {
        k2.paint(a, U_LOOP + 'side'); k2.wires(a, 'loop'); uDots(a, 0, false);
        a.text(k2.id('side'), hd('寄港順序') + li(U_PORT.join(' → ') + ' → 上海に戻る'));
      }, wait: 3600 },
      { line: N2.at('days'), say: '1隻がループを1周し、荷役をして上海に戻るまで <b>' + T_ROUND + ' 日</b>かかります。', run: function (a) {
        k2.paint(a, U_LOOP + 'side mid dot0'); k2.wires(a, 'loop'); uDots(a, 1, false);
        a.text(k2.id('mid'), 'Day ' + T_ROUND + ' · 上海に帰着');
        a.text(k2.id('side'), hd('1隻で1周') + li('海上日数 + 港の日数 = <b>' + T_ROUND + ' 日</b>。') + li('1隻だけでは8週に1便しか出せません。'));
        var go = function (k) { var q = uPt(-150 + 45 * (k % 8)); a.move(k2.id('dot0'), q.x - 11, q.y - 11); };
        for (var k = 1; k <= 8; k++) (function (k) { a.later(380 * k, function () { go(k); }); })(k);
      }, wait: 4400 },
      { line: N2.at('ships'), say: '荷主は<b>毎週</b>の出港を望むので、船社は船を7日間隔で並べます: ' + T_ROUND + ' ÷ ' + T_FREQ + ' = <b>' + T_SHIPS + ' 隻</b>。', run: function (a) {
        k2.paint(a, U_LOOP + 'side mid ' + uDots(a, T_SHIPS, false)); k2.wires(a, 'loop');
        a.text(k2.id('mid'), T_SHIPS + ' 隻、7日間隔');
        a.text(k2.id('side'), hd('週1便') + li('必要な船 = 1周 ÷ 7') + li(T_ROUND + ' ÷ ' + T_FREQ + ' = <b>' + T_SHIPS + ' 隻</b>') + li('船が遅い → ループが長い → 船が増える。'));
      }, wait: 4000 },
      { line: N2.at('h3', 'cap'), say: '各船の<b>積載能力</b>は ' + num(T_CAP) + ' TEU。この航海で荷主が予約したのは ' + num(T_BOOK) + ' TEU です。', run: function (a) {
        k2.paint(a, 'capl capo capf'); k2.wires(a, '');
      }, wait: 3400 },
      { line: N2.at('util'), say: '予約 ÷ 能力 = <b>' + T_UTIL + '% の積載率</b>。空きスロットもそのまま航海するので、船社は埋めようと競います。', run: function (a) {
        k2.paint(a, 'capl capo capf capt capn'); k2.wires(a, '');
      }, wait: 4000 },
      { line: N2.at('h4', 'vsa'), say: '大型船8隻を1社でまかなえる船社はわずかです。<b>共同配船</b>の取り決めでは、3社が ' + T_LINE.map(function (r) { return r[1]; }).join(' + ') + ' 隻を出し合います。', run: function (a) {
        k2.paint(a, U_LOOP + 'side ' + uDots(a, T_SHIPS, true)); k2.wires(a, 'loop');
        a.text(k2.id('side'), hd('共有のループ') + T_LINE.map(function (r) { return '<div class="field"><i><span class="chip ' + r[2] + '">' + r[0] + '</span></i><b>' + r[1] + ' 隻</b></div>'; }).join('') + li('各社が<b>すべての</b>船にスペースを持ちます。'));
      }, wait: 4200 },
      { line: N2.at('why'), say: 'これで各社は自社船2〜3隻だけで<b>週1便</b>を売れます。多くのループを共有する船社のグループが<b>アライアンス</b>です。', run: function (a) {
        k2.paint(a, U_LOOP + 'side moral ' + uDots(a, T_SHIPS, true)); k2.wires(a, 'loop');
        a.text(k2.id('side'), hd('なぜ共有する？') + li('どのパートナーも週1便') + li('大きく、1本あたり安い船') + li('販売と価格決定は<b>別々</b>のまま'));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. How ports and terminals make money ======================= */
  var N3 = notes('sp-port-money', [
    ['h', '# 誰が何を持つか'],
    ['auth', '港湾管理者: 土地と水域を持ち、港を計画する（大家）'],
    ['term', 'ターミナルオペレーター: ターミナルを借り、クレーン、ヤード、ゲートを運営'],
    ['b1', ''],
    ['h2', '# 誰が何に払うか'],
    ['dues', '入港料: 港を使う船が、船の大きさに応じて払う'],
    ['lift', '荷役料: 船社がターミナルに、積み降ろす箱1本ごとに払う'],
    ['store', '保管料: 無料期間が過ぎたら1本1日ごと'],
    ['b2', ''],
    ['h3', '# Minato Container Terminal への1回の寄港'],
    ['call', '2,400 回 × ¥18,000 = 売上 ¥43.2M'],
    ['cost', '人件費、クレーン、電力、賃借料: ¥36M → 残り ¥7.2M'],
    ['b3', ''],
    ['h4', '# 1本の箱をめぐる連鎖'],
    ['chain', '荷主 → フォワーダー → 船社 → ターミナル → 税関 → トラック業者 → 荷受人']
  ]);
  var P_LIFTS = 2400, P_RATE = 18000, P_REV = P_LIFTS * P_RATE;
  var P_COST = [['人件費', 17000000, 'red'], ['クレーンと機器', 9000000, 'amber'], ['電力と燃料', 3000000, 'purple'], ['港への賃借料', 7000000, 'gray']];
  var P_CT = sum(P_COST.map(function (r) { return r[1]; })), P_RES = P_REV - P_CT;
  var P_FREE = 7, P_DAYRATE = 3000, P_KEPT = 10, P_STORE = (P_KEPT - P_FREE) * P_DAYRATE;
  if (P_REV !== 43200000 || P_CT !== 36000000 || P_RES !== 7200000 || P_STORE !== 9000) throw new Error('sp-port-money: data drifted');
  var k3 = kit('p');
  var P_PX = 330 / P_REV;
  var P_CH = [['荷送人', 'blue'], ['フォワーダー', 'purple'], ['船社', 'blue'], ['ターミナル', 'green'], ['税関', 'red'], ['トラック業者', 'amber'], ['荷受人', 'green']];
  var P_MAP = 'sea land auth ta tb';
  var pSide = function (a, h, rows) { a.text(k3.id('side'), hd(h) + rows.map(function (r) { return li(r); }).join('')); };
  var pBox = function (a, n) { for (var k = 0; k < 3; k++) a.move(k3.id('bx' + k), k < n ? 70 + k * 40 : 150 + k * 30, k < n ? 210 : 316); };
  S.push({
    level: 'core', id: 'sp-port-money', title: '港とターミナルの稼ぎ方', pillar: '港', file: 'port-money.md',
    tag: '港湾管理者は<b>大家</b>。ターミナルオペレーターは<b>箱を速く動かして</b>稼ぎます。',
    code: N3.code,
    html: k3.box('land', 20, 40, '', { w: 560, h: 250, cls: 'shp-land' }) +
      k3.box('sea', 20, 296, '', { w: 560, h: 96, cls: 'shp-sea' }) +
      k3.box('auth', 40, 52, '<b>港湾管理者</b><small>土地、岸壁、水域を持つ · 計画し貸し出す</small>', { w: 520, h: 54, cls: 'shp-node gray' }) +
      k3.box('ta', 40, 130, '<b>ターミナル A</b><small>Minato Container Terminal</small>', { w: 250, h: 150, cls: 'shp-zone green' }) +
      k3.box('tb', 310, 130, '<b>ターミナル B</b><small>別のオペレーター</small>', { w: 250, h: 150, cls: 'shp-zone gray' }) +
      k3.box('ship', 470, 330, '🚢', { w: 40, h: 34, cls: 'shp-dot blue' }) +
      [0, 1, 2].map(function (k) { return k3.box('bx' + k, 150 + k * 30, 316, '', { w: 34, h: 18, cls: 'shp-tok ' + ['blue', 'amber', 'red'][k] }); }).join('') +
      k3.box('days', 60, 240, '', { w: 220, cls: 'shp-tag amber' }) +
      k3.box('side', 600, 40, '', { w: 180, cls: 'card gray shp-card' }) +
      k3.box('call', 20, 50, hd('1回の寄港 · Minato Container Terminal') +
        '<div class="field"><i>荷役回数（積み + 降ろし）</i><b>' + num(P_LIFTS) + '</b></div>' +
        '<div class="field"><i>1回あたりの料金</i><b>' + yen(P_RATE) + '</b></div>' +
        '<div class="field"><i><b>売上</b></i><b>' + yen(P_REV) + '</b></div>' +
        P_COST.map(function (r) { return '<div class="field"><i>' + r[0] + '</i><b>' + yen(r[1]) + '</b></div>'; }).join(''), { w: 330, cls: 'card green shp-card' }) +
      k3.box('rl', 380, 70, '売上', { w: 120, cls: 'shp-blab' }) +
      k3.box('rb', 510, 64, '<span>¥43.2M</span>', { w: Math.round(P_REV * P_PX * 0.8), h: 34, cls: 'shp-bar blue' }) +
      k3.box('cl', 380, 120, 'コスト', { w: 120, cls: 'shp-blab' }) +
      k3.box('cb', 510, 114, '<span>¥36M</span>', { w: Math.round(P_CT * P_PX * 0.8), h: 34, cls: 'shp-bar red' }) +
      k3.box('res', 380, 170, '1寄港あたりの残り <b>' + yen(P_RES) + '</b> (' + Math.round(100 * P_RES / P_REV) + '%)', { w: 400, cls: 'shp-tag green' }) +
      k3.box('lev', 380, 220, li('賃借料とクレーンは、バースが忙しくても空いていても同じコストです。<b>1バースあたりの寄港を増やす</b>と、その固定費が薄まります。'), { w: 400, cls: 'shp-card' }) +
      P_CH.map(function (c, k) { return k3.box('n' + k, 8 + k * 113, 160, '<b>' + c[0] + '</b>', { w: 104, h: 56, cls: 'shp-node shp1-chain ' + c[1] }); }).join('') +
      k3.box('cbox', 30, 128, '', { w: 34, h: 18, cls: 'shp-tok amber' }) +
      k3.box('cnote', 40, 250, li('各段階で書類、料金、確認が加わります。どこか1つが遅れるだけで箱は待たされます。'), { w: 720, cls: 'shp-card' }) +
      k3.moral('ターミナルは箱を速く動かして稼ぐ'),
    steps: [
      { line: N3.at('h', 'auth'), say: '大きな港の多くは<b>港湾管理者</b>が運営します。土地、岸壁、水域を持ち、拡張を計画し、ターミナルを貸し出します。', run: function (a) {
        k3.paint(a, P_MAP + ' side'); pBox(a, 0); k3.mark(a, 'auth ta', 'auth', 'shp-on');
        pSide(a, '大家', ['岸壁と防波堤をつくる', '土地をオペレーターに貸す', '<b>賃借料</b>と<b>入港料</b>で稼ぐ']);
      }, wait: 3600 },
      { line: N3.at('term'), say: '<b>ターミナルオペレーター</b>はターミナルを1つ借りて運営します。岸壁クレーン、コンテナヤード、トラックゲートです。', run: function (a) {
        k3.paint(a, P_MAP + ' side'); pBox(a, 0); k3.mark(a, 'auth ta', 'ta', 'shp-on');
        pSide(a, 'オペレーター', ['クレーンとヤード機器を買う', 'クレーン運転士とプランナーを雇う', '<b>扱った箱</b>ごとに稼ぐ']);
      }, wait: 3600 },
      { line: N3.at('h2', 'dues'), say: '船が着きます。船主は航路と岸壁を使うため、船の大きさに応じた<b>入港料</b>を港湾管理者に払います。', run: function (a) {
        k3.paint(a, P_MAP + ' side ship'); pBox(a, 0); k3.mark(a, 'auth ta', '', 'shp-on');
        a.move(k3.id('ship'), 470, 330); a.later(200, function () { a.move(k3.id('ship'), 80, 316); });
        a.send(k3.id('ship'), k3.id('auth'), '入港料');
        pSide(a, '入港料', ['船が払う', '大きさ（トン数）で決まる', '<b>港湾管理者</b>に入る']);
      }, wait: 3800 },
      { line: N3.at('lift'), say: 'クレーンが箱を降ろし、積みます。<b>船社</b>がターミナルに<b>1回ごと</b>の料金を払い、荷主はそれをターミナル取扱料（THC）として目にします。', run: function (a) {
        k3.paint(a, P_MAP + ' side ship bx0 bx1 bx2'); a.move(k3.id('ship'), 80, 316); k3.mark(a, 'auth ta', 'ta', 'shp-on');
        pBox(a, 0); a.later(300, function () { pBox(a, 3); });
        pSide(a, '荷役料', ['<b>船社</b>が払う', '積み降ろす箱1本ごと', 'ターミナルの主な収入']);
      }, wait: 3800 },
      { line: N3.at('store'), say: 'コンテナはヤードでトラックを待ちます。<b>' + P_FREE + ' 日の無料期間</b>を過ぎると保管料が日ごとにかかります: ' + P_KEPT + ' 日置くと ' + yen(P_STORE) + '.', run: function (a) {
        k3.paint(a, P_MAP + ' side ship bx0 bx1 bx2 days'); a.move(k3.id('ship'), 80, 316); k3.mark(a, 'auth ta', 'ta', 'shp-on'); pBox(a, 3);
        a.text(k3.id('days'), 'Day ' + P_KEPT + ': ' + (P_KEPT - P_FREE) + ' 日 × ' + yen(P_DAYRATE));
        pSide(a, '保管', ['フリータイム: <b>' + P_FREE + ' 日</b>（例）', 'その後 ' + yen(P_DAYRATE) + ' /本/日', '荷主に早い引き取りを促す']);
      }, wait: 4000 },
      { line: N3.at('h3', 'call'), say: 'Minato Container Terminal への1回の寄港: <b>' + num(P_LIFTS) + ' 回</b> × 1回 ' + yen(P_RATE) + ' で、売上は <b>' + yen(P_REV) + '</b>.', run: function (a) {
        k3.paint(a, 'call rl rb'); k3.mark(a, 'auth ta', '', 'shp-on');
      }, wait: 3600 },
      { line: N3.at('cost'), say: '人件費、クレーン、電力、賃借料で ' + yen(P_CT) + '、残りは <b>' + yen(P_RES) + '</b> です。そのコストの大半は固定費です。', run: function (a) {
        k3.paint(a, 'call rl rb cl cb res lev');
      }, wait: 4000 },
      { line: N3.at('h4', 'chain'), say: '輸入コンテナ1本のまわりで、多くの会社が順に働きます。荷主、<b>フォワーダー</b>、船社、ターミナル、<b>税関</b>、トラック業者、荷受人です。', run: function (a) {
        var on = P_CH.map(function (c, k) { return 'n' + k; }).join(' ');
        k3.paint(a, on + ' cbox cnote');
        a.move(k3.id('cbox'), 43, 128);
        for (var k = 1; k < P_CH.length; k++) (function (k) { a.later(420 * k, function () { a.move(k3.id('cbox'), 43 + k * 113, 128); }); })(k);
      }, wait: 4600 },
      { line: N3.at('chain'), say: 'ターミナルにとって利益とは、<b>1バース・1週間あたりの荷役を増やす</b>ことです。速いクレーン、整ったヤード、短いトラックの列。', run: function (a) {
        var on = P_CH.map(function (c, k) { return 'n' + k; }).join(' ');
        k3.paint(a, on + ' cbox cnote moral'); a.move(k3.id('cbox'), 43 + 6 * 113, 128);
        k3.mark(a, on, 'n3', 'shp-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sp-ship-types': {
      facts: [
        ['定期船輸送', '決まった航路の定期便で、多くの荷主に開かれている。コンテナ輸送のほぼすべて。'],
        ['不定期船輸送', '1航海または一定期間雇われ、貨物のある所へ行く船。ばら積みとタンカーの大半。'],
        ['航海用船', '船主は指定港間で1つの貨物を運び、1tあたりの運賃を受け取る。'],
        ['定期用船', '用船者が一定期間、日額で船を借り、行き先を決める。'],
        ['載貨重量トン（DWT）', '船が積める貨物、燃料、物資の重さ（t）。ばら積み船やタンカーの大きさに使う。']
      ],
      pitfalls: [
        '貨物船をすべて「コンテナ船」と呼ぶ: ばら積みとタンカーの市場は顧客、契約、運賃の波が違う。',
        '空船の区間を忘れる: 不定期船は次の積地港まで空（バラスト）で走ることが多く、その時間にもお金がかかる。',
        '運賃収入を利益と読む: 燃料費、港費、船の日々のコストがその大半を取る。'
      ],
      uses: [
        '新しい顧客に、その貨物が海運市場のどの部分を使うか説明する。',
        '原料輸入で航海用船と定期用船のどちらにするか選ぶ。',
        '貨物を成約する前に航海の結果を見積もる。'
      ],
      interview: [
        { q: '定期船輸送と不定期船輸送の違いは？', a: '定期船は多くの荷主のために決まった航路で定期便を走らせ、主にコンテナを運びます。不定期船は1つの貨物か一定期間雇われ、用船者が必要な所へ行きます。ばら積み船やタンカーの大半はこの形です。' },
        { q: '定期用船と航海用船はどう違う？', a: '定期用船では用船者が日額の用船料を払って船に指示し、通常は燃料費と港費も払います。航海用船では船主が1航海の運賃を1tあたりで受け取り、それらのコストを負います。' }
      ]
    },
    'sp-teu-loops': {
      facts: [
        ['TEU', '20フィート換算単位: 20フィートコンテナ1本。40フィートの箱は2 TEU。'],
        ['寄港順序', '定期航路のループが寄港する港の決まった順番。'],
        ['共同配船協定（VSA）', '各社がループに船を出してスペースを交換する。販売と価格決定は各社が別々に行う。'],
        ['アライアンス（2025年時点）', 'Gemini Cooperation（Maersk、Hapag-Lloyd）、Ocean Alliance（CMA CGM、COSCO、Evergreen、OOCL）、Premier Alliance（ONE、HMM、Yang Ming）。MSCは単独でネットワークを運営。'],
        ['積載率', 'ある区間の 積んだTEU ÷ 能力のTEU。1本あたりコストを左右する最大の要因。']
      ],
      pitfalls: [
        '本数とTEUを混同する: 40フィートの箱1,000本は2,000 TEU。',
        '能力を「入る箱の数」と思い込む: 重量制限や空コンテナで、名目のTEUより下で頭打ちになることが多い。',
        'アライアンスが1つの価格を決めると思う: パートナーが共有するのは船で、顧客や運賃ではない。'
      ],
      uses: [
        '新しい週1便に何隻必要か計算する。',
        '同じ共有船でスペースを売る2社を比べる。',
        '取扱量をTEUで報告する船社の決算を読む。'
      ],
      interview: [
        { q: 'ループの1周が63日です。週1便には何隻必要？', a: '63 ÷ 7 = 9隻を1週間間隔で配置します。減速してループが70日になれば10隻必要です。' },
        { q: 'コンテナ船社はなぜアライアンスを組むの？', a: '各社がすべてのループのすべての船を負担しなくても、大きく効率的な船で多くの航路に週1便を出せるからです。船と寄港は共有しますが、販売と価格決定は別々です。' }
      ]
    },
    'sp-port-money': {
      facts: [
        ['地主型港湾（ランドロード型）', '公的な管理者が土地と岸壁を持ち、ターミナルを民間オペレーターに貸す。大きな港で最も一般的な形。'],
        ['ターミナルオペレーター', '賃貸借やコンセッションでターミナルを運営し、荷役料、保管料などのサービス料で稼ぐ。'],
        ['入港料', '港を使う船に課す料金。通常は船の大きさに基づく。'],
        ['THC', 'ターミナル取扱料: 船社がターミナル荷役の費用として貨物側に請求する額。'],
        ['フリータイム', '保管料、デマレージ、ディテンションがかかり始めるまで、箱がターミナル（または荷受人の元）にいられる日数。']
      ],
      pitfalls: [
        '港湾管理者がクレーンを動かしていると思う: 多くの地主型港湾では民間オペレーターが動かす。',
        'ターミナルのコストを変動費と考える: 賃借料、クレーン、人件費の多くは取扱量が少なくても同じ。',
        'フリータイムを無視する: 誰も箱を引き取らないと、安い輸入品では保管料が運賃を超えることもある。'
      ],
      uses: [
        '港の請求書を輸入者に説明する。',
        '同じバースでもっと寄港を取れるか判断する。',
        '箱が止まったとき誰に連絡するか整理する。'
      ],
      interview: [
        { q: 'コンテナの積み降ろしの代金をターミナルに払うのは誰？', a: '通常は船社で、箱1本ごとに払います。船社はそれをターミナル取扱料として荷主や荷受人から回収します。' },
        { q: '1時間ではなく箱ごとに稼ぐのに、なぜターミナルはクレーンの速さを気にするの？', a: 'コストの大半が固定費だからです。作業が速いとバースが早く空き、同じ週により多くの寄港と、より多くの有料の荷役が入ります。' }
      ]
    }
  });
})();
