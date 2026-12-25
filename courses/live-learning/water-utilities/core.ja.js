/* Water & Utilities track: Foundations lessons (level 'core'):
 * the water cycle as a business, tariffs and cost recovery, and the water balance (non-revenue water).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines
 * (translations keep one string per line, so the numbers stay aligned).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples. Every class and id starts with twaterutili- (CSS: core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'twaterutili-';
  var TONES = 'gray blue green red amber purple';
  var lst = function (s) { return Array.isArray(s) ? s : String(s).split(/\s+/).filter(Boolean); };
  var mk = function (p) { return function (keys) { return lst(keys).map(function (k) { return p + k; }); }; };
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var tf = function (tpl) { var args = arguments; return tpl.replace(/\{(\d)\}/g, function (m, n) { return args[+n + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var box = function (id, x, y, w, html, t, more, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 1. From source to tap and back ======================= */
  (function () {
    var p = P + 'c1-', ids = mk(p);
    /* [name, what, tone, x, y] : top row runs left → right, bottom row right → left */
    var NW = 170, TY = 14, BY = 112, NH = 66;
    var NX = [20, 213, 406, 599];
    var NODES = [
      ['水源', '川、ダム湖、地下水', 'blue', NX[0], TY],
      ['浄水場', '飲める水にする', 'blue', NX[1], TY],
      ['配水', '配水池、ポンプ、配水管', 'blue', NX[2], TY],
      ['需要者', '建物ごとの給水管とメーター', 'amber', NX[3], TY],
      ['下水管', '使った水を運ぶ', 'purple', NX[3], BY],
      ['下水処理場', 'もう一度きれいにする', 'purple', NX[2], BY],
      ['川', 'きれいな水が戻る', 'green', NX[0], BY]
    ];
    var BILL = [['水道', 3300, 'blue'], ['下水道', 2700, 'purple']];
    var M3 = 20;
    var TOTAL = BILL[0][1] + BILL[1][1];
    var PERM3 = TOTAL / M3;
    /* the water bureau's yearly costs: [label, %, tone, fixed?] */
    var COST = [
      ['減価償却費', 38, 'purple', 1], ['修繕費', 20, 'blue', 1], ['人件費', 15, 'green', 1],
      ['電力・薬品', 10, 'red', 0], ['支払利息', 7, 'amber', 1], ['その他', 10, 'gray', 1]
    ];
    var CSUM = COST.reduce(function (s, c) { return s + c[1]; }, 0);
    var FIXED = COST.reduce(function (s, c) { return s + (c[3] ? c[1] : 0); }, 0);
    if (TOTAL !== 6000 || PERM3 !== 300 || CSUM !== 100 || FIXED !== 90 || NODES.length !== 7) throw new Error('water-cycle: data');

    var N = ids('n0 n1 n2 n3 n4 n5 n6'), W = ids('w0 w1 w2 w3 w4 w5 w6');
    var ALL = N.concat(ids('b0 b1 bill cost moral'));
    var mid = TY + NH / 2, bmid = BY + NH / 2;
    var PATHS = [
      'M ' + (NX[0] + NW + 2) + ' ' + mid + ' L ' + (NX[1] - 4) + ' ' + mid,
      'M ' + (NX[1] + NW + 2) + ' ' + mid + ' L ' + (NX[2] - 4) + ' ' + mid,
      'M ' + (NX[2] + NW + 2) + ' ' + mid + ' L ' + (NX[3] - 4) + ' ' + mid,
      'M ' + (NX[3] + 85) + ' ' + (TY + NH + 2) + ' L ' + (NX[3] + 85) + ' ' + (BY - 4),
      'M ' + (NX[3] - 2) + ' ' + bmid + ' L ' + (NX[2] + NW + 4) + ' ' + bmid,
      'M ' + (NX[2] - 2) + ' ' + bmid + ' L ' + (NX[0] + NW + 4) + ' ' + bmid,
      'M ' + (NX[0] + 85) + ' ' + (BY - 2) + ' L ' + (NX[0] + 85) + ' ' + (TY + NH + 4)
    ];
    var WC = ['wb', 'wb', 'wb', 'wp', 'wp', 'wp', 'wg'];
    var html = svg(W.map(function (id, k) { return wire(id, PATHS[k], { cls: P + WC[k] + ' ' + P + 'thick' }); }).join(''));
    NODES.forEach(function (n, k) {
      html += box(N[k], n[3], n[4], NW, hd(n[0]) + '<small>' + n[1] + '</small>', n[2], P + 'node ' + p + 'node', NH);
    });
    html += chip(p + 'b0', 20, 194, 372, '水道 · 水道料金でまかなう', 'blue');
    html += chip(p + 'b1', 408, 194, 362, '下水道 · 汚水は使用者、雨水は税金', 'purple');
    html += box(p + 'bill', 20, 236, 230, hd('請求の例 · ' + M3 + ' m³') +
      field(BILL[0][0], '¥' + fmt(BILL[0][1])) + field(BILL[1][0], '¥' + fmt(BILL[1][1])) +
      field('合計', '¥' + fmt(TOTAL)) + tf('<small>1 m³ あたり約 ¥{0}</small>', PERM3), 'amber');
    html += box(p + 'cost', 268, 236, 502, hd('水道局のお金の使い道') +
      tf('<div class="{0}stack">', P) + COST.map(function (c) { return tf('<i class="{0}" style="width:{1}%"></i>', c[2], c[1]); }).join('') + '</div>' +
      tf('<div class="{0}grid2">', P) + COST.map(function (c) {
        return tf('<div class="{0} {1}row"><i class="{1}sw"></i>', c[2], P) + '<b>' + c[0] + '</b>' + tf('<span>{0}%</span></div>', c[1]);
      }).join('') + '</div>', 'gray');
    html += moral(p + 'moral', '水はぐるりと循環し、お金の多くは管に使われる。');

    var st = function (a, on, nw) { paint(a, ALL, on); wires(a, W, W.slice(0, nw)); };
    var upto = function (k) { return N.slice(0, k + 1); };

    S.push({
      level: 'core', id: 'water-cycle', title: '水源から蛇口へ、そして川へ', pillar: 'バリューチェーン', file: 'water-cycle.md',
      tag: '水は <b>水源 → 浄水 → 配水 → 需要者 → 下水管 → 下水処理場</b> と流れて川に戻ります。この循環を 2 つの公営事業が分担します。',
      code: [
        '# 水源から蛇口へ、そして川へ',
        '水源：川、ダム湖、地下水',
        '浄水場：原水を飲める水にする',
        '配水：配水池、ポンプ、配水管で水圧を保つ',
        '需要者：建物ごとに給水管とメーター',
        '下水管：使った水は主に重力で流れる',
        '下水処理場：川に戻す前にきれいにする',
        '',
        '# 2 つの公営事業',
        '- 水道：水道料金でまかなう',
        '- 下水道：汚水は使用者、雨水は税金',
        '',
        '# 請求の例：1 か月 20 m³',
        '- 水道 ¥3,300 + 下水道 ¥2,700 = ¥6,000',
        '',
        '# お金の使い道',
        '- 費用の約 90% は固定費：管、施設、職員',
        '- 水量に比例して増えるのは電力と薬品だけ',
        '',
        '# まとめ',
        '水はぐるりと循環し、お金の多くは管に使われる'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: '始まりは <b>水源</b> です。川の取水口、ダム湖、地下水の井戸。事業者は水を取る権利（水利権）を持っています。',
          run: function (a) { st(a, upto(0), 0); a.flash(N[0]); }, wait: 3400 },
        { line: [2], say: '<b>浄水場</b> は濁りと細菌を取り除き、原水を飲み水にします。',
          run: function (a) { st(a, upto(1), 1); a.send(N[0], N[1], '💧'); }, wait: 3200 },
        { line: [3], say: '<b>配水</b> では、多くは高台にある配水池に水をため、ポンプで何千 km もの配水管の <b>水圧</b> を保ちます。',
          run: function (a) { st(a, upto(2), 2); a.send(N[1], N[2], '💧'); }, wait: 3600 },
        { line: [4], say: 'すべての建物は <b>給水管</b> と <b>メーター</b> でつながっています。料金はメーターの検針値で決まります。',
          run: function (a) { st(a, upto(3), 3); a.send(N[2], N[3], '💧'); }, wait: 3400 },
        { line: [5], say: '使った水は <b>下水管</b> を通って出ていきます。主に重力で流れ、ポンプ場で補うこともあります。',
          run: function (a) { st(a, upto(4), 4); a.send(N[3], N[4], '💧'); }, wait: 3200 },
        { line: [6], say: '<b>下水処理場</b> は、汚れを食べる微生物などを使って水をきれいにし、川へ戻します。これで循環が閉じます。',
          run: function (a) { st(a, upto(6), 7); a.send(N[5], N[6], '💧'); }, wait: 3800 },
        { line: [8, 9, 10], say: 'この循環は、多くは市が運営する 2 つの事業が分担します。<b>水道</b> は水道料金で、<b>下水道</b> は汚水分を使用者が払い、雨水の排水は税金でまかないます。',
          run: function (a) { st(a, upto(6).concat(ids('b0 b1')), 7); a.flash(ids('b0 b1')); }, wait: 4400 },
        { line: [12, 13], say: '1 か月に <b>20 m³</b> 使う家庭の例では、水道 ¥3,300、下水道 ¥2,700 で <b>¥6,000</b>、1 m³ あたり約 ¥300 です。',
          run: function (a) { st(a, upto(6).concat(ids('b0 b1 bill')), 7); a.flash(p + 'bill'); }, wait: 3800 },
        { line: [15, 16, 17], say: 'そのお金の多くは <b>資産</b> のために使われます。減価償却、修繕、人件費、利息。費用の約 <b>90%</b> は、売る水の量が変わっても変わりません。',
          run: function (a) { st(a, upto(6).concat(ids('b0 b1 bill cost')), 7); a.flash(p + 'cost'); }, wait: 4200 },
        { line: [19, 20], say: 'この循環を覚えておきましょう。以降のレッスンはその一部を拡大して見ていきます。固定費の話が、この業界の問題の多くを説明します。',
          run: function (a) { st(a, upto(6).concat(ids('b0 b1 bill cost moral')), 7); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Tariffs and cost recovery ======================= */
  (function () {
    var p = P + 'c2-', ids = mk(p);
    var BASIC = 1000;
    /* volume blocks: [from m³, to m³ (Infinity = open), yen per m³] */
    var BLOCKS = [[1, 10, 100], [11, 20, 180], [21, 30, 240], [31, Infinity, 300]];
    var bill = function (m3) {
      return BASIC + BLOCKS.reduce(function (s, b) {
        var lo = b[0] - 1, hi = b[1] === Infinity ? m3 : Math.min(m3, b[1]);
        return s + Math.max(0, hi - lo) * b[2];
      }, 0);
    };
    /* households: [label, m³ per month, tone] */
    var HH = [['単身', 8, 'green'], ['家族', 20, 'blue'], ['大家族', 35, 'purple']];
    var BILLS = HH.map(function (h) { return bill(h[1]); });
    var PER = HH.map(function (h, k) { return Math.round(BILLS[k] / h[1]); });
    /* the utility, per year: billed volume (million m³), total cost (¥ million), average price (¥/m³), fixed share */
    var VOL = 35, COSTY = 6300, PRICE = 171, FIX = 0.9, DROP = 0.1;
    var UNIT = COSTY / VOL;
    var REV = VOL * PRICE;
    var REC = Math.round(1000 * REV / COSTY) / 10;
    var VOL2 = VOL * (1 - DROP);
    var REV2 = VOL2 * PRICE;
    var COST2 = Math.round(COSTY * (FIX + (1 - FIX) * (1 - DROP)));
    var REC2 = Math.round(1000 * REV2 / COST2) / 10;
    var NEED = Math.round(COST2 / VOL2);
    var RISE = Math.round(100 * (NEED / PRICE - 1));
    if (BILLS.join() !== '1800,3800,7700' || PER.join() !== '225,190,220' || UNIT !== 180 || REV !== 5985 || REC !== 95 ||
      COST2 !== 6237 || REC2 !== 86.4 || NEED !== 198 || RISE !== 16) throw new Error('tariffs: data');

    var BARS = ids('h0 h1 h2'), CAPS = ids('k0 k1 k2');
    var ALL = BARS.concat(CAPS, ids('rule tariff cost drop moral'));
    var BMAX = 9000;
    var rng = function (b) { return b[1] === Infinity ? b[0] + ' m³ 以上' : b[0] + '–' + b[1] + ' m³'; };
    var html = box(p + 'rule', 300, 20, 470, hd('独立採算') +
      '<small>公営の水道事業は独自の会計で運営されます。管の更新も含め、事業の費用は利用者の料金でまかなうのが原則です。</small>', 'gray');
    html += box(p + 'tariff', 20, 20, 250, hd('月額料金の例') +
      tf('<table class="{0}c2-tbl">', P) + '<tr><td>基本料金</td><td>¥' + fmt(BASIC) + '</td></tr>' +
      BLOCKS.map(function (b) { return '<tr><td>' + rng(b) + '</td><td>' + tf('¥{0}/m³', b[2]) + '</td></tr>'; }).join('') + '</table>', 'blue');
    HH.forEach(function (h, k) {
      var x = 320 + 155 * k;
      html += I(BARS[k], x, 22, '<i></i><em>¥' + fmt(BILLS[k]) + '</em>', { w: 110, h: 120, cls: P + 'c2-bar ' + h[2] + ' hidden', style: '--v:' + Math.round(100 * BILLS[k] / BMAX) });
      html += I(CAPS[k], x - 15, 148, '<b>' + h[0] + '</b> · ' + h[1] + ' m³' + tf('<br><span id="{0}"></span>', p + 'per' + k), { w: 140, cls: P + 'c2-cap hidden' });
    });
    html += box(p + 'cost', 20, 210, 360, hd('事業者の 1 年') +
      field('有収水量', VOL + 'M m³') + field('総費用', '¥' + fmt(COSTY) + 'M') +
      field('給水原価', '¥' + UNIT, p + 'unit') + field('供給単価', '¥' + PRICE, p + 'price') +
      field('料金回収率', '–', p + 'rec'), 'gray');
    html += box(p + 'drop', 400, 210, 370, hd('有収水量が 10% 減ると') +
      field('有収水量', VOL2 + 'M m³') + field('収入', '¥' + fmt(Math.round(REV2)) + 'M · −10%') +
      field('費用', '¥' + fmt(COST2) + 'M · −1%') + field('料金回収率', REC2 + '%') +
      field('収支が合う単価', '–', p + 'need'), 'red');
    html += moral(p + 'moral', '費用は固定、収入は水量しだい。需要が減るとどの事業者も苦しくなる。');

    var st = function (a, on, o) {
      o = o || {};
      paint(a, ALL, ids(on));
      HH.forEach(function (h, k) { a.text(p + 'per' + k, o.per ? tf('1 m³ あたり ¥{0}', PER[k]) : ''); });
      a.text(p + 'rec', o.rec ? REC + '%' : '–');
      tone(a, p + 'cost', o.rec ? 'amber' : 'gray');
      a.text(p + 'need', o.need ? tf('¥{0} · +{1}%', NEED, RISE) : '–');
    };

    S.push({
      level: 'core', id: 'tariffs', title: '料金と料金回収率', pillar: '収入', file: 'tariffs.md',
      tag: '料金は <b>基本料金 + 1 m³ あたりの従量料金</b> です。それで費用をまかなえているかを示すのが <b>料金回収率</b> です。',
      code: [
        '# 料金と料金回収率',
        '公営水道は独自の会計で運営：',
        '料金で事業の全費用をまかなうのが原則',
        '',
        '# 料金の例（月額）',
        '基本料金 ¥1,000',
        '1–10 m³ ¥100 · 11–20 m³ ¥180',
        '21〜30 m³ ¥240 · 31 m³ 以上 ¥300',
        '',
        '# 3 つの家庭',
        '- 8 m³ → ¥1,800 · 20 m³ → ¥3,800 · 35 m³ → ¥7,700',
        '- 1 m³ あたり：¥225 · ¥190 · ¥220',
        '',
        '# 料金回収率',
        '給水原価 = 総費用 ÷ 有収水量 = ¥180',
        '回収率 = 供給単価 ÷ 給水原価 = 171 ÷ 180 = 95%',
        '',
        '# 需要が 10% 減ると',
        '- 収入 −10%、費用は −1% だけ（90% が固定費）',
        '- 回収率 86.4%、収支が合う単価 ¥198（+16%）',
        '',
        '# まとめ',
        '費用は固定、収入は水量しだい'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: '多くの水道事業は独自の会計を持つ <b>公営企業</b> です。事業の費用は税金ではなく料金でまかなうのが原則です。',
          run: function (a) { st(a, 'rule'); a.flash(p + 'rule'); }, wait: 3600 },
        { line: [4, 5, 6, 7], say: 'よくある料金体系は <b>基本料金</b> と <b>従量料金の段階</b> です。使う量が増えるほど 1 m³ あたりの単価が上がります。',
          run: function (a) { st(a, 'rule tariff'); a.flash(p + 'tariff'); }, wait: 3600 },
        { line: [9, 10], say: '<b>8 m³</b> 使う単身者は、基本料金 ¥1,000 と 8 × ¥100 で <b>¥1,800</b> です。',
          run: function (a) { st(a, 'tariff h0 k0'); a.flash(BARS[0]); }, wait: 3400 },
        { line: [10], say: '20 m³ 使う家族は <b>¥3,800</b>。35 m³ 使う大家族は最上段に入り <b>¥7,700</b> です。',
          run: function (a) { st(a, 'tariff h0 k0 h1 k1 h2 k2'); a.flash(BARS.slice(1)); }, wait: 3600 },
        { line: [11], say: '1 m³ あたりでは ¥225、¥190、¥220。少量の利用者には <b>基本料金</b> が重く、多量の利用者には <b>段階料金</b> で追加分の単価が上がります。',
          run: function (a) { st(a, 'tariff h0 k0 h1 k1 h2 k2', { per: 1 }); a.flash(CAPS); }, wait: 4200 },
        { line: [13, 14], say: '次は事業者側です。年間費用 ¥6,300M を有収水量 3,500 万 m³ で割ると <b>給水原価は 1 m³ あたり ¥180</b>。利用者が払う供給単価は ¥171 です。',
          run: function (a) { st(a, 'tariff h0 k0 h1 k1 h2 k2 cost', { per: 1 }); a.flash(ids('unit price')); }, wait: 4200 },
        { line: [15], say: '¥171 ÷ ¥180 = <b>料金回収率 95%</b>。100% を下回ると、差は積立金や市の一般会計から出ることになります。',
          run: function (a) { st(a, 'tariff h0 k0 h1 k1 h2 k2 cost', { per: 1, rec: 1 }); a.flash(p + 'rec'); }, wait: 4000 },
        { line: [17, 18, 19], say: '有収水量が 10% 減ると収入も 10% 減りますが、<b>費用の 90% は固定費</b> なので費用は 1% しか減りません。回収率は <b>86.4%</b> に下がります。',
          run: function (a) { st(a, 'tariff h0 k0 h1 k1 h2 k2 cost drop', { per: 1, rec: 1 }); a.flash(p + 'drop'); }, wait: 4200 },
        { line: [19, 21, 22], say: '収支を合わせるには供給単価を <b>¥198（+16%）</b> に上げるか、費用を下げるしかありません。人口が減る町が直面する苦しさです。',
          run: function (a) { st(a, 'tariff h0 k0 h1 k1 h2 k2 cost drop moral', { per: 1, rec: 1, need: 1 }); a.flash(p + 'need'); }, wait: 4000 }
      ]
    });
  })();

  /* ======================= 3. The water balance and non-revenue water ======================= */
  (function () {
    var p = P + 'c3-', ids = mk(p);
    /* m³ per day */
    var INPUT = 100000;
    var BILLED_M = 86000, BILLED_U = 1000, UNBILLED = 1500, APPARENT = 2500, REAL = 9000;
    var BILLED = BILLED_M + BILLED_U;
    var AUTH = BILLED + UNBILLED;
    var LOSS = APPARENT + REAL;
    var NRW = INPUT - BILLED;
    var NRWP = Math.round(100 * NRW / INPUT);
    var COSTP = 40, PRICE = 171;                    /* ¥/m³: variable production cost, average tariff */
    var VREAL = Math.round(REAL * 365 * COSTP / 1e6), VAPP = Math.round(APPARENT * 365 * PRICE / 1e6);
    if (AUTH + LOSS !== INPUT || AUTH !== 88500 || LOSS !== 11500 || NRW !== 13000 || NRWP !== 13 || VREAL !== 131 || VAPP !== 156)
      throw new Error('water-balance: data');

    var cell = function (id, x, y, w, h, label, val, t, sub) {
      return box(id, x, y, w, '<b>' + label + '</b><span class="' + P + 'big">' + fmt(val) + '</span>' + (sub ? '<small>' + sub + '</small>' : ''), t, P + 'cell ' + p + 'cell', h);
    };
    var XA = 20, XB = 172, XC = 354, XD = 586;
    var html = cell(p + 'in', XA, 16, 140, 298, '配水量', INPUT, 'blue', '1 日に管網へ送る m³');
    html += cell(p + 'auth', XB, 16, 170, 170, '許可された使用量', AUTH, 'green');
    html += cell(p + 'loss', XB, 192, 170, 122, '損失水量', LOSS, 'red');
    html += cell(p + 'bil', XC, 16, 220, 114, '有収の使用量', BILLED, 'green', 'メーターあり ' + fmt(BILLED_M) + ' · メーターなし ' + fmt(BILLED_U));
    html += cell(p + 'unb', XC, 136, 220, 50, '無収の許可使用量', UNBILLED, 'amber');
    html += cell(p + 'app', XC, 192, 220, 50, '見かけの損失', APPARENT, 'amber');
    html += cell(p + 'real', XC, 248, 220, 66, '物理的損失', REAL, 'red', '漏水、破裂、あふれ');
    html += cell(p + 'rw', XD, 16, 194, 114, '有収水量', BILLED, 'green', tf('配水量の {0}%', 100 - NRWP));
    html += cell(p + 'nrw', XD, 136, 194, 178, '無収水量', NRW, 'red', tf('配水量の {0}%', NRWP));
    html += box(p + 'vr', 20, 326, 370, hd('物理的損失：年 ¥' + VREAL + 'M') + '<small>' + fmt(REAL) + ' m³/日 × ¥' + COSTP + ' （1 m³ の生産費）</small>', 'red');
    html += box(p + 'va', 410, 326, 370, hd('見かけの損失：年 ¥' + VAPP + 'M') + '<small>' + fmt(APPARENT) + ' m³/日 × ¥' + PRICE + ' （平均単価）</small>', 'amber');
    html += moral(p + 'moral', '無収水量とは、お金をかけてつくったのに売れなかった水。');
    var ALL = ids('in auth loss bil unb app real rw nrw vr va moral');
    var st = function (a, on, hl) { paint(a, ALL, ids(on)); mark(a, ALL, hl ? ids(hl) : [], P + 'hl'); };

    S.push({
      level: 'core', id: 'water-balance', title: '無収水量と水収支', pillar: '損失', file: 'water-balance.md',
      tag: '管網に入った水は 1 m³ ごとに、<b>料金を取る</b> か、料金なしで使われるか、<b>失われる</b> かのどれかです。料金を取らなかった水すべてが無収水量です。',
      code: [
        '# 水収支（m³/日）',
        '配水量：100,000',
        '= 許可された使用量 88,500 + 損失水量 11,500',
        '',
        '# 許可された使用量',
        '- 有収：メーターあり 86,000 + メーターなし 1,000 = 87,000',
        '- 無収：消火栓、管の洗浄 = 1,500',
        '',
        '# 損失水量',
        '- 見かけ：メーターの過小計量、盗水、データの誤り = 2,500',
        '- 物理的：漏水、破裂、水槽のあふれ = 9,000',
        '',
        '# 無収水量（NRW）',
        'NRW = 配水量 − 有収 = 13,000 = 13%',
        '',
        '# 損失の年間コスト',
        '- 物理的：9,000 × 生産費 ¥40 ≈ ¥131M',
        '- 見かけ：2,500 × 供給単価 ¥171 ≈ ¥156M',
        '',
        '# まとめ',
        '無収水量とは、お金をかけてつくったのに売れなかった水'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'まず浄水場が管網へ送る水量、<b>配水量</b> から始めます。ここでは 1 日 100,000 m³ です。',
          run: function (a) { st(a, 'in', 'in'); }, wait: 3200 },
        { line: [2], say: 'それは、使うことが認められた <b>許可された使用量</b>（88,500）と <b>損失水量</b>（11,500）に分かれます。',
          run: function (a) { st(a, 'in auth loss', 'auth loss'); }, wait: 3600 },
        { line: [4, 5], say: '<b>有収の使用量</b> は利用者が料金を払う 87,000 m³ で、多くはメーターで検針します。',
          run: function (a) { st(a, 'in auth loss bil', 'bil'); }, wait: 3400 },
        { line: [6], say: '認められていても料金を取らない使用もあります。消火、管の洗浄、配水池の清掃。ここでは <b>1,500 m³</b> です。',
          run: function (a) { st(a, 'in auth loss bil unb', 'unb'); }, wait: 3400 },
        { line: [8, 9], say: '<b>見かけの損失</b> は利用者に届いたのに料金が払われない水です。古いメーターの過小計量、盗水、請求データの誤り。',
          run: function (a) { st(a, 'in auth loss bil unb app', 'app'); }, wait: 3600 },
        { line: [10], say: '<b>物理的損失</b> は実際に失われる水です。配水管や給水管の漏水と破裂、水槽のあふれ。ここでは 1 日 9,000 m³ です。',
          run: function (a) { st(a, 'in auth loss bil unb app real', 'real'); }, wait: 3600 },
        { line: [12, 13], say: '料金を取らなかった水すべてが <b>無収水量</b> です。100,000 − 87,000 = 13,000 m³、配水量の <b>13%</b> です。',
          run: function (a) { st(a, 'in auth loss bil unb app real rw nrw', 'nrw'); }, wait: 3800 },
        { line: [15, 16, 17], say: '価値の測り方は違います。漏れた 1 m³ の損は <b>生産費</b>、払われなかった 1 m³ の損は <b>料金</b> です。ここでは量の少ない見かけの損失のほうが金額は大きくなります。',
          run: function (a) { st(a, 'in auth loss bil unb app real rw nrw vr va', 'vr va'); }, wait: 4400 },
        { line: [19, 20], say: '何かを直す前にこの水収支をつくりましょう。漏水を探すべきか、メーターと請求を直すべきかが分かります。',
          run: function (a) { st(a, 'in auth loss bil unb app real rw nrw vr va moral', ''); }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'water-cycle': {
      facts: [
        ['上水道', '水源、浄水、需要者への配水まで、飲み水を届ける事業。'],
        ['下水道', '汚水（多くの都市では雨水も）を集めて処理し、川や海へ戻す事業。'],
        ['配水池', '多くは高台にあり、浄水をためて 1 日の需要の波をならす池。'],
        ['給水管', '配水管から建物へ引き込む細い管。ふつうメーターが付く。'],
        ['公営企業', '市が運営し独自の会計を持つ事業。主に税金ではなく料金でまかなう。']
      ],
      pitfalls: [
        '水が安いから運営も安いと考えること。費用がかかるのは水そのものではなく管網。',
        '下水道を忘れること。同じ請求書で、水道とほぼ同じ額を払うことも多い。',
        '各工程をばらばらに考えること。管の破裂も浄水の不具合も下水のあふれも、同じ利用者に影響する。'
      ],
      uses: [
        'コンサルタントは水道の案件をこの図から始め、範囲（水源、管網、需要者、下水）を合意する。',
        '予算の見直しでは工程ごとに費用を分け、1 m³ あたりのお金の行き先を見る。'
      ],
      interview: [
        { q: '水道の費用の多くが固定費なのはなぜですか？', a: 'お金は寿命の長い資産（管、浄水場、配水池）と、それを動かす職員に使われるから。処理量に比例して増えるのは電力と薬品だけ。' },
        { q: '合流式で雨水の排水費用は誰が払いますか？', a: '一般に、汚水分は使用者が料金で払い、雨水分は公費でまかなう。雨は特定の利用者が原因ではないから。' }
      ]
    },
    'tariffs': {
      facts: [
        ['基本料金', '毎月定額の料金。メーターの口径で決まることが多い。'],
        ['従量料金', '使った 1 m³ ごとの料金。段階的に上がることが多い。'],
        ['給水原価', '給水にかかる総費用 ÷ 有収水量。'],
        ['供給単価', '給水収益 ÷ 有収水量。'],
        ['料金回収率', '供給単価 ÷ 給水原価。100% 以上なら料金で費用をまかなえている。']
      ],
      pitfalls: [
        '固定費が大半の事業で基本料金を低くすること。収入が天候や需要で大きくぶれる。',
        '地形、水源、管の年齢を見ずに町どうしの料金を比べること。',
        '小さな値上げを何年も先送りし、結局一度に大きくつらい値上げが必要になること。'
      ],
      uses: [
        '事業者は数年ごとに、長期の財政計画と施設更新の必要額に照らして料金を見直す。',
        '逓増の段階料金は節水を促し、基本的な量を払いやすく保つために使われる。'
      ],
      interview: [
        { q: '料金回収率が 95% の事業者。これは何を意味しますか？', a: '料金で 1 m³ あたりの給水費用の 95% しかまかなえていない。残りは積立金、借入、一般会計から出ており、長くは続かない。' },
        { q: '需要の減少が水道事業にこれほど痛いのはなぜですか？', a: '収入は水量とともに減るが費用の大半は固定なので、給水原価が上がり、回収率が下がるから。' }
      ]
    },
    'water-balance': {
      facts: [
        ['配水量', '一定期間に管網へ送ったすべての水。'],
        ['無収水量（NRW）', '配水量 − 有収の使用量。'],
        ['見かけの損失', '使われたのに料金が払われない水：メーターの過小計量、盗水、データの誤り。'],
        ['物理的損失', '管、継手、水槽から実際に失われる水。'],
        ['有収率', '有収水量 ÷ 配水量。日本の事業者がよく公表する指標。']
      ],
      pitfalls: [
        '無収水量を割合だけで示すこと。使用量が多いと良く見える。管路 1 km あたりの m³ や、1 栓 1 日あたりのリットルも使う。',
        'すべての損失を料金で評価すること。水が不足していない限り、漏れた 1 m³ の損は生産費だけ。',
        '推定値で水収支をつくり、正確だと思い込むこと。どの数字にも誤差の幅がある。'
      ],
      uses: [
        '国際水協会（IWA）の標準水収支は、あらゆる無収水対策の出発点。',
        '規制当局や融資機関は、無収水量と 1 栓あたりの物理的損失で事業者を比べる。'
      ],
      interview: [
        { q: '無収水量と損失水量の違いは何ですか？', a: '無収水量には消火などの無収の許可使用も含まれる。損失水量は見かけの損失と物理的損失だけ。' },
        { q: '見かけの損失が 1 m³ あたりで物理的損失より高くつくことがあるのはなぜですか？', a: 'その水は本来料金を全額払うはずの利用者に届いているから。漏れた 1 m³ で失うのは生産費だけ。' }
      ]
    }
  });
})();
