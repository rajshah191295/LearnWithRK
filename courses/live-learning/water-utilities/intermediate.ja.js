/* Water & Utilities track: Intermediate lessons (level 'mid'):
 * inside a treatment plant (with water-quality monitoring), district metered areas and night flow,
 * and the systems and data of a water utility (SCADA, GIS, smart meters) with its KPIs.
 * Stage is 800 x 450 px; NOTES panel, step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state; every number comes from the fixed data below, with checks that throw.
 * People, companies and figures are fictional examples. Every class and id starts with twaterutili- (CSS: intermediate.css). */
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

  /* ======================= 1. Inside a treatment plant ======================= */
  (function () {
    var p = P + 'm1-', ids = mk(p);
    var STAGES = [
      ['取水', 'スクリーンでごみを防ぐ', 'gray'],
      ['凝集', 'PAC で粒子をくっつける', 'blue'],
      ['フロック形成', 'ゆっくり混ぜてフロックに', 'blue'],
      ['沈殿', 'フロックが沈む', 'blue'],
      ['砂ろ過', '最も細かい粒子をとらえる', 'blue'],
      ['塩素消毒', '細菌を殺す', 'green']
    ];
    var TURB = [15, 2.0, 0.05], STORM = 120;            /* turbidity (example units): raw, settled, filtered; raw after a storm */
    var PAC = [20, 45];                                  /* coagulant dose mg/L: normal, storm */
    var CL = [1.2, 0.6, 0.3], CLMIN = 0.1;               /* free chlorine mg/L: plant, reservoir, far tap; legal minimum at the tap */
    var CLPLACE = ['浄水場', '配水池', '遠くの蛇口'];
    if (CL.some(function (c) { return c < CLMIN; }) || TURB[0] / TURB[2] !== 300 || STAGES.length !== 6) throw new Error('treatment: data');

    var SX = function (k) { return 20 + 126 * k; }, SW = 114;
    var B = ids('s0 s1 s2 s3 s4 s5'), WS = ids('w0 w1 w2 w3 w4');
    /* chlorine chart */
    var CX = [92, 252, 412], Y0 = 336, YS = 120;          /* y = Y0 - value * YS */
    var cy = function (v) { return Math.round(Y0 - v * YS); };
    var html = svg(WS.map(function (id, k) {
      return wire(id, 'M ' + (SX(k) + SW + 1) + ' 58 L ' + (SX(k + 1) - 3) + ' 58', { cls: P + 'wb' });
    }).join('') +
      tf('<g id="{0}" class="{1}sp">', p + 'chart', P) +
      tf('<path class="{0}axis" d="M 56 176 L 56 {1} L 450 {1}"/>', P, Y0) +
      tf('<path class="{0}thr" d="M 56 {1} L 450 {1}"/>', P, cy(CLMIN)) +
      tf('<polyline class="{0}curve" points="{1}"/>', P, CX.map(function (x, k) { return x + ',' + cy(CL[k]); }).join(' ')) +
      [0, 0.5, 1].map(function (v) { return tf('<text class="{0}svt" x="50" y="{1}" text-anchor="end">{2}</text>', P, cy(v) + 4, v); }).join('') +
      '</g>');
    STAGES.forEach(function (s, k) {
      html += box(B[k], SX(k), 22, SW, hd(s[0]) + '<small>' + s[1] + '</small>', s[2], P + 'node', 72);
    });
    html += chip(p + 't0', SX(0), 104, SW, '', 'amber');
    html += chip(p + 'pac', SX(1), 104, SW, '', 'blue');
    html += chip(p + 't1', SX(3), 104, SW, '濁度 ' + TURB[1], 'blue');
    html += chip(p + 't2', SX(4), 104, SW, '濁度 ' + TURB[2], 'green');
    html += chip(p + 'cl', SX(5), 104, SW, '塩素 ' + CL[0] + ' mg/L', 'green');
    html += I(p + 'ct', 60, 150, '管の中の遊離残留塩素（mg/L）', { cls: P + 'lbl hidden' });
    CL.forEach(function (c, k) {
      html += I(p + 'cd' + k, CX[k] - 6, cy(c) - 6, '', { cls: P + 'dot green hidden' });
      html += I(p + 'cv' + k, CX[k] - 50, Y0 + 8, '<b>' + CLPLACE[k] + '</b> ' + c, { w: 100, cls: P + 'lbl hidden', style: 'text-align:center' });
    });
    html += I(p + 'min', 300, cy(CLMIN) - 18, '最低 ' + CLMIN + ' （蛇口）', { cls: P + 'lbl hidden', style: 'color:var(--red)' });
    html += box(p + 'mon', 490, 150, 290, hd('毎分のオンライン監視') +
      [['濁度', 'blue'], ['残留塩素', 'green'], ['pH と電気伝導率', 'purple'], ['魚類監視水槽：有害物質流入の早期警報', 'amber']].map(function (r) {
        return tf('<div class="{0} {1}row"><i class="{1}sw"></i><b>{2}</b></div>', r[1], P, r[0]);
      }).join(''), 'gray');
    html += box(p + 'storm', 490, 290, 290, hd('大雨の警報') + '<small>原水の濁度が ' + TURB[0] + ' → ' + STORM +
      'に急上昇。運転員は凝集剤の注入率を ' + PAC[0] + ' → ' + PAC[1] + ' mg/L に上げ、ろ過水は ' + TURB[2] + ' のままです。</small>', 'red');
    html += moral(p + 'moral', '防護をつなげ、すべての段にセンサーを置く。');
    var CHART = ids('ct min cd0 cd1 cd2 cv0 cv1 cv2');
    var ALL = B.concat(ids('t0 pac t1 t2 cl mon storm moral'), CHART);

    var st = function (a, n, on, o) {
      o = o || {};
      paint(a, ALL, B.slice(0, n).concat(ids(on), o.chart ? CHART : []));
      wires(a, WS, WS.slice(0, Math.max(0, n - 1)));
      mark(a, [p + 'chart'], o.chart ? [p + 'chart'] : [], P + 'on');
      a.text(p + 't0', '濁度 ' + (o.storm ? STORM : TURB[0]));
      tone(a, p + 't0', o.storm ? 'red' : 'amber');
      a.text(p + 'pac', 'PAC ' + (o.storm ? PAC[1] : PAC[0]) + ' mg/L');
      mark(a, B, o.hl === undefined ? [] : [B[o.hl]], P + 'hl');
    };

    S.push({
      level: 'mid', id: 'treatment', title: '浄水場の中', pillar: '浄水', file: 'treatment.md',
      tag: '一般的な浄水場は段階的に粒子を除き、最後に <b>消毒</b> します。各工程をオンラインのセンサーが確認します。',
      code: [
        '# 浄水場の中',
        '取水：スクリーンで葉や魚を防ぐ',
        '凝集：PAC で細かい粒子をくっつける',
        'フロック形成：ゆっくり混ぜてフロックを育てる',
        '沈殿：フロックが沈む。濁度 15 → 2.0',
        '急速ろ過：濁度 2.0 → 0.05',
        '塩素消毒：浄水場出口で 1.2 mg/L',
        '',
        '# 管の中の塩素',
        '浄水場 1.2 → 配水池 0.6 → 遠くの蛇口 0.3 mg/L',
        '日本：蛇口で遊離残留塩素 0.1 mg/L 以上',
        '',
        '# オンライン監視',
        '濁度 · 残留塩素 · pH · 電気伝導率',
        '有害物質に反応する魚類監視水槽も',
        '',
        '# 大雨のあと',
        '原水濁度 15 → 120：PAC を 20 → 45 mg/L に',
        '',
        '# まとめ',
        '防護をつなげ、すべての段にセンサーを置く'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: '川の水は <b>スクリーン</b> を通って入ります。にごりの度合い、<b>濁度</b> は普段は 15（例の単位）です。',
          run: function (a) { st(a, 1, 't0', { hl: 0 }); }, wait: 3400 },
        { line: [2], say: 'PAC（ポリ塩化アルミニウム）などの <b>凝集剤</b> が、細かい粒子どうしを離している電荷を打ち消し、くっつけるようにします。',
          run: function (a) { st(a, 2, 't0 pac', { hl: 1 }); }, wait: 3800 },
        { line: [3], say: '<b>フロック形成</b>：羽根でゆっくり混ぜると、粒子は <b>フロック</b> という柔らかい塊に育ちます。',
          run: function (a) { st(a, 3, 't0 pac', { hl: 2 }); }, wait: 3400 },
        { line: [4], say: '<b>沈殿池</b> で重いフロックが底に沈みます。濁度は 15 から <b>2.0</b> に下がります。',
          run: function (a) { st(a, 4, 't0 pac t1', { hl: 3 }); a.flash(p + 't1'); }, wait: 3400 },
        { line: [5], say: '<b>急速ろ過池</b> が残りをとらえ、濁度は <b>0.05</b> に。ろ過池は 1〜2 日ごとに逆洗します。',
          run: function (a) { st(a, 5, 't0 pac t1 t2', { hl: 4 }); a.flash(p + 't2'); }, wait: 3600 },
        { line: [6], say: '<b>塩素</b> が細菌を殺します。水に一部が残る量を注入し、浄水場を出るときは <b>1.2 mg/L</b> です。',
          run: function (a) { st(a, 6, 't0 pac t1 t2 cl', { hl: 5 }); a.flash(p + 'cl'); }, wait: 3600 },
        { line: [8, 9, 10], say: '塩素は管の中で消費されます。配水池で 0.6、遠くの蛇口で 0.3。日本では蛇口で <b>0.1 mg/L</b> 以上残す必要があります。',
          run: function (a) { st(a, 6, 't0 pac t1 t2 cl', { chart: 1 }); a.flash(p + 'min'); }, wait: 4200 },
        { line: [12, 13, 14], say: '浄水場と管網の <b>オンラインセンサー</b> が毎分、制御室に報告します。原水で魚を飼い、生きた警報にしている浄水場も多くあります。',
          run: function (a) { st(a, 6, 't0 pac t1 t2 cl mon', { chart: 1 }); a.flash(p + 'mon'); }, wait: 4200 },
        { line: [16, 17], say: '大雨のあと原水濁度は <b>120</b> に跳ね上がります。運転員は凝集剤を 45 mg/L に増やし、ろ過水は 0.05 のままです。',
          run: function (a) { st(a, 6, 't0 pac t1 t2 cl mon storm', { chart: 1, storm: 1, hl: 1 }); a.flash(ids('t0 pac')); }, wait: 4200 },
        { line: [19, 20], say: 'どの工程も単独では完璧ではなく、組み合わせて安全な水になります。だからすべての防護にセンサーと警報があります。',
          run: function (a) { st(a, 6, 't0 pac t1 t2 cl mon storm moral', { chart: 1, storm: 1 }); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. District metered areas and night flow ======================= */
  (function () {
    var p = P + 'm2-', ids = mk(p);
    /* inflow to DMA Hinode-3, m³/h, hour 0 … 23 */
    var FLOW = [30, 25, 23, 22, 22, 26, 48, 80, 85, 70, 62, 60, 62, 58, 55, 56, 60, 72, 85, 88, 78, 62, 48, 36];
    var DAY = FLOW.reduce(function (s, v) { return s + v; }, 0);
    var MNF = Math.min.apply(null, FLOW), MNFH = FLOW.indexOf(MNF);
    var HOMES = 2000, LPH = 1.7, NONDOM = 2.6;           /* legitimate night use: litres per home per hour + businesses m³/h */
    var LEGIT = Math.round((HOMES * LPH / 1000 + NONDOM) * 10) / 10;
    var LEAKH = MNF - LEGIT;
    var NDF = 20;                                         /* night-day factor: hours, below 24 because daytime pressure is lower */
    var LEAKD = LEAKH * NDF;
    var SHARE = Math.round(100 * LEAKD / DAY);
    /* DMAs: [name, connections, leakage m³/day] */
    var DMAS = [['Hinode-1', 1500, 60], ['Hinode-2', 1800, 99], ['Hinode-3', HOMES, LEAKD]];
    var LPC = DMAS.map(function (d) { return Math.round(d[2] * 1000 / d[1]); });
    var MNF2 = 12, LEAK2 = (MNF2 - LEGIT) * NDF;
    if (DAY !== 1313 || MNF !== 22 || MNFH !== 3 || LEGIT !== 6 || LEAKH !== 16 || LEAKD !== 320 || SHARE !== 24 ||
      LPC.join() !== '40,55,160' || LEAK2 !== 120) throw new Error('night-flow: data');

    /* chart geometry */
    var X0 = 352, XW = 18, YB = 214, YK = 1.8;
    var hx = function (h) { return X0 + XW * h; }, fy = function (v) { return Math.round(YB - v * YK); };
    var pts = FLOW.map(function (v, h) { return hx(h) + ',' + fy(v); }).join(' ');
    var band = function (lo, hi, cls) {
      return tf('<path class="{0}" d="M {1} {2} L {3} {2} L {3} {4} L {1} {4} Z"/>', cls, hx(1), fy(hi), hx(5), fy(lo));
    };
    var html = svg(
      tf('<g id="{0}" class="{1}sp">', p + 'chart', P) +
      tf('<path class="{0}axis" d="M {1} 34 L {1} {2} L {3} {2}"/>', P, X0, YB, hx(23) + 6) +
      [0, 6, 12, 18].map(function (h) { return tf('<text class="{0}svt" x="{1}" y="{2}" text-anchor="middle">{3}:00</text>', P, hx(h), YB + 15, (h < 10 ? '0' : '') + h); }).join('') +
      [0, 50, 100].map(function (v) { return tf('<text class="{0}svt" x="{1}" y="{2}" text-anchor="end">{3}</text>', P, X0 - 5, fy(v) + 4, v); }).join('') +
      tf('<polyline class="{0}curve" points="{1}"/>', P, pts) + '</g>' +
      tf('<g id="{0}" class="{1}sp">', p + 'legit', P) + band(0, LEGIT, P + 'fillg') + '</g>' +
      tf('<g id="{0}" class="{1}sp">', p + 'leak', P) + band(LEGIT, MNF, P + 'fillr') + '</g>');
    /* DMA map */
    html += box(p + 'd0', 20, 20, 135, hd(DMAS[0][0]) + '<small>' + fmt(DMAS[0][1]) + ' 栓</small>', 'gray', '', 78);
    html += box(p + 'd1', 165, 20, 135, hd(DMAS[1][0]) + '<small>' + fmt(DMAS[1][1]) + ' 栓</small>', 'gray', '', 78);
    html += box(p + 'd2', 20, 108, 280, hd(DMAS[2][0]) + '<small>' + fmt(DMAS[2][1]) + ' 栓 · 流入メーター 1 か所、境界バルブは閉</small>', 'blue', '', 84);
    html += chip(p + 'meter', 236, 94, 64, 'Ⓜ 流入', 'blue');
    html += I(p + 'ylab', X0 - 30, 16, '流入量 m³/h', { cls: P + 'lbl hidden' });
    html += chip(p + 'pk', hx(19) - 66, fy(FLOW[19]) - 30, 132, '夕方のピーク ' + FLOW[19], 'amber');
    html += I(p + 'mnfd', hx(MNFH) - 6, fy(MNF) - 6, '', { cls: P + 'dot red hidden' });
    html += chip(p + 'mnf', hx(MNFH) - 40, fy(MNF) - 52, 128, 'MNF ' + MNF + ' m³/h（03:00）', 'red');
    html += box(p + 'calc', 20, 206, 290, hd('夜間流量 Hinode-3') +
      field('最小夜間流量', MNF + ' m³/h') + field('正当な夜間使用', LEGIT.toFixed(1) + ' m³/h', p + 'lg') +
      field('漏水量', LEAKH + ' m³/h', p + 'lk') + field('1 日あたり（× ' + NDF + ' h)', '–', p + 'ld'), 'gray');
    html += box(p + 'rank', 330, 246, 450, hd('1 栓 1 日あたりの漏水量') + DMAS.map(function (d, k) {
      return tf('<div class="{0}m2-r"><b>{1}</b>', P, d[0]) + tf('<span class="{0}hbar {1}"><i style="--v:{2}"></i></span>', P, k === 2 ? 'red' : 'gray', Math.round(100 * LPC[k] / 180)) +
        tf('<em>{0} L</em></div>', LPC[k]);
    }).join(''), 'gray');
    html += chip(p + 'fix', 330, 360, 450, '', 'green');
    html += moral(p + 'moral', '午前 3 時の数字が漏水の場所を教えてくれる。');
    var ALL = ids('d0 d1 d2 meter ylab pk mnfd mnf calc rank fix moral');
    var SPS = ids('chart legit leak');

    var st = function (a, on, sp, o) {
      o = o || {};
      paint(a, ALL, ids(on));
      mark(a, SPS, ids(sp || ''), P + 'on');
      a.text(p + 'ld', o.day ? fmt(LEAKD) + ' m³ · ' + SHARE + '%' : '–');
      tone(a, p + 'd2', o.red ? 'red' : 'blue');
      a.text(p + 'fix', tf('修理後：MNF {0} → 漏水 {1} m³/日（以前は {2}）', MNF2, LEAK2, LEAKD));
    };

    S.push({
      level: 'mid', id: 'night-flow', title: '配水ブロックと夜間流量', pillar: '漏水探知', file: 'night-flow.md',
      tag: '管網をメーター付きの区域に分け、<b>午前 3 時</b> の流入量を読みます。利用者の使用で説明できない分が漏水です。',
      code: [
        '# 配水ブロック（DMA）',
        '1 区域 500〜3,000 栓',
        '境界バルブを閉め、流入口はメーター付きの 1〜2 か所',
        '流入メーターは 15 分ごとに流量を記録',
        '',
        '# Hinode-3 の 1 日',
        'ピーク：朝と夕方',
        '最小夜間流量（MNF）：03:00 に 22 m³/h',
        '',
        '# 夜間流量から漏水を求める',
        '正当な夜間使用：2,000 戸 × 1.7 L/h + 2.6 = 6.0 m³/h',
        '漏水量 = 22 − 6 = 16 m³/h',
        '× 20 時間（夜は水圧が高い）= 320 m³/日',
        '= 流入した 1,313 m³ の 24%',
        '',
        '# 区域に順位を付ける',
        '1 栓 1 日あたりのリットル：40 · 55 · 160',
        '修理後：MNF 12 → 120 m³/日',
        '',
        '# まとめ',
        '午前 3 時の数字が漏水の場所を教えてくれる'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: '管網を <b>配水ブロック</b> に分けます。境界バルブを閉め、各区域にはメーター付きの 1〜2 か所からだけ水が入るようにします。',
          run: function (a) { st(a, 'd0 d1 d2 meter'); a.flash(p + 'meter'); }, wait: 4000 },
        { line: [3, 5], say: '流入メーターは 15 分ごとに流量を記録します。これは <b>Hinode-3</b> の 1 日を 1 時間ごとに見たものです。',
          run: function (a) { st(a, 'd0 d1 d2 meter ylab', 'chart'); }, wait: 3400 },
        { line: [6], say: '形は人の暮らしに沿っています。朝のピーク、長い昼間、そして 88 m³/h の <b>夕方のピーク</b>。',
          run: function (a) { st(a, 'd0 d1 d2 meter ylab pk', 'chart'); a.flash(p + 'pk'); }, wait: 3400 },
        { line: [7], say: '午前 3 時、ほとんどの人は寝ているのに水は流れています。<b>最小夜間流量</b> は 22 m³/h です。',
          run: function (a) { st(a, 'd0 d1 d2 meter ylab mnfd mnf', 'chart'); a.flash(p + 'mnf'); }, wait: 3600 },
        { line: [9, 10], say: '夜にも本当の使用はあります。トイレ、夜勤、病院。区域の住宅と事業所から推定すると <b>6.0 m³/h</b> です。',
          run: function (a) { st(a, 'd0 d1 d2 meter ylab mnfd mnf calc', 'chart legit'); a.flash(p + 'lg'); }, wait: 4000 },
        { line: [11], say: '残りが <b>漏水</b> です。22 − 6 = <b>16 m³/h</b>、昼も夜も穴から流れ出ています。',
          run: function (a) { st(a, 'd0 d1 d2 meter ylab mnfd mnf calc', 'chart legit leak', { red: 1 }); a.flash(p + 'lk'); }, wait: 3600 },
        { line: [12, 13], say: '夜は水圧が高く、漏水も速く流れます。24 ではなく約 <b>20 時間</b> を掛けると 1 日 320 m³、流入量の <b>24%</b> です。',
          run: function (a) { st(a, 'd0 d1 d2 meter ylab mnfd mnf calc', 'chart legit leak', { red: 1, day: 1 }); a.flash(p + 'ld'); }, wait: 4200 },
        { line: [15, 16], say: '区域は <b>1 栓 1 日あたりのリットル</b> で公平に比べます。40、55、160。漏水調査班はまず Hinode-3 へ向かいます。',
          run: function (a) { st(a, 'd0 d1 d2 meter calc rank', '', { red: 1, day: 1 }); a.flash(p + 'rank'); }, wait: 4000 },
        { line: [17], say: '修理後、夜間流量は <b>12 m³/h</b> に下がります。毎晩見ていれば、新しい破裂も数か月ではなく数日で分かります。',
          run: function (a) { st(a, 'd0 d1 d2 meter calc rank fix', '', { day: 1 }); a.flash(p + 'fix'); }, wait: 3800 },
        { line: [19, 20], say: '配水ブロック化は、大きく見えない損失を、測って順位を付けて直せる小さな区域に変えます。',
          run: function (a) { st(a, 'd0 d1 d2 meter calc rank fix moral', '', { day: 1 }); }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Systems, data and KPIs ======================= */
  (function () {
    var p = P + 'm3-', ids = mk(p);
    var FIELD = [
      ['f0', 'センサー', '流量、水圧、水位、水質'],
      ['f1', 'ポンプ場', 'PLC / RTU 制御装置'],
      ['f2', 'スマートメーター', '無線で 1 時間ごとに検針'],
      ['f3', '音響ロガー', '夜に漏水音を聞く']
    ];
    var SYS = [
      ['y0', 'SCADA + ヒストリアン', 'リアルタイムで監視・制御', 'purple'],
      ['y1', 'AMI ヘッドエンド + MDM', '検針値を集めて確認', 'blue'],
      ['y2', 'GIS', 'すべての管、バルブ、消火栓', 'green'],
      ['y3', '料金システム（CIS）', '需要者、メーター、請求', 'amber'],
      ['y4', '作業管理', '修理と作業指示', 'gray']
    ];
    var KPIS = [
      ['無収水', '配水量に対する %'], ['漏水量', 'L/栓/日'], ['破損', '年・100 km あたり'],
      ['更新率', '年・管路延長の %'], ['水質', '検査の適合率 %'], ['料金回収率', '費用に対する %']
    ];
    if (FIELD.length !== 4 || SYS.length !== 5 || KPIS.length !== 6) throw new Error('water-systems: data');

    var FY = function (k) { return 24 + 68 * k; }, YY = function (k) { return 16 + 68 * k; };
    /* wires: field → systems, systems → platform */
    var WF = ids('a0 a1 a2 a3'), WY = ids('b0 b1 b2 b3 b4');
    var PX = 560, PY = 30, PH = 96;
    var html = svg(
      wire(WF[0], 'M 182 ' + (FY(0) + 30) + ' L 246 ' + (YY(0) + 22), { cls: P + 'wp' }) +
      wire(WF[1], 'M 182 ' + (FY(1) + 30) + ' L 246 ' + (YY(0) + 40), { cls: P + 'wp' }) +
      wire(WF[2], 'M 182 ' + (FY(2) + 30) + ' L 246 ' + (YY(1) + 30), { cls: P + 'wb' }) +
      wire(WF[3], 'M 182 ' + (FY(3) + 30) + ' C 214 ' + (FY(3) + 30) + ', 214 356, 250 356 L 522 356 L 522 ' + (PY + PH - 10) + ' L ' + (PX - 4) + ' ' + (PY + PH - 10), { cls: P + 'wa' }) +
      WY.map(function (id, k) {
        return wire(id, 'M 474 ' + (YY(k) + 28) + ' L ' + (PX - 4) + ' ' + (PY + 20 + 14 * k), { cls: P + 'w' + ['p', 'b', 'g', 'a', 'm'][k] });
      }).join(''));
    FIELD.forEach(function (f, k) { html += box(p + f[0], 20, FY(k), 160, hd(f[1]) + '<small>' + f[2] + '</small>', 'gray', '', 62); });
    SYS.forEach(function (s, k) { html += box(p + s[0], 250, YY(k), 222, hd(s[1]) + '<small>' + s[2] + '</small>', s[3], '', 58); });
    html += chip(p + 'dmz', 482, YY(0) + 2, 70, 'DMZ', 'red');
    html += box(p + 'ot', 20, 302, 166, hd('OT セキュリティ') + '<small>SCADA は専用ネットワークに置き、データは一方向のコピーでのみ外に出す。</small>', 'red');
    html += box(p + 'plat', PX, PY, 220, hd('データ基盤') + '<small>資産 ID、メーター ID、DMA ID ですべてを結合</small>', 'blue', '', PH);
    html += box(p + 'use', PX, 140, 220, hd('用途') + '<small>ダッシュボード · 管網水理モデル · 漏水警報 · 管のリスクスコア</small>', 'green');
    html += box(p + 'kpi', PX, 222, 220, hd('水道事業の KPI') + KPIS.map(function (k) {
      return tf('<div class="{0}m3-k"><b>{1}</b><span>{2}</span></div>', P, k[0], k[1]);
    }).join(''), 'purple');
    html += moral(p + 'moral', 'SCADA は流れを、GIS は管を、料金はお金を見る。ID でつなげる。');
    var F = ids('f0 f1 f2 f3'), Y = ids('y0 y1 y2 y3 y4');
    var ALL = F.concat(Y, ids('dmz ot plat use kpi moral'));
    var st = function (a, on, w, hl) {
      paint(a, ALL, ids(on));
      wires(a, WF.concat(WY), ids(w || ''));
      mark(a, ALL, ids(hl || ''), P + 'hl');
    };
    var base = 'f0 f1 f2 f3 y0 y1 y2 y3 y4', bw = 'a0 a1 a2';

    S.push({
      level: 'mid', id: 'water-systems', title: 'SCADA・GIS・スマートメーター', pillar: 'システムと KPI', file: 'water-systems.md',
      tag: '水道事業はいくつかのシステムで動いています。流れは <b>SCADA</b>、管は <b>GIS</b>、需要者は <b>料金システム</b>。価値はそれらを結びつけることから生まれます。',
      code: [
        '# 現場',
        'センサー：流量、水圧、配水池水位、水質',
        'ポンプ場：PLC / RTU 制御装置',
        'スマートメーター：無線で 1 時間ごとに検針',
        '音響ロガー：夜に漏水音を聞く',
        '',
        '# 業務システム',
        'SCADA + ヒストリアン：リアルタイム制御、全データを保存',
        'AMI ヘッドエンド + MDM：検針値の収集と検証',
        'GIS：地図上の資産台帳',
        '料金システム（CIS）と作業管理',
        '',
        '# セキュリティ',
        'SCADA は専用の OT ネットワーク、DMZ 経由の一方向コピーで外へ',
        '',
        '# データ基盤',
        '資産 ID、メーター ID、DMA ID で結合',
        '用途：ダッシュボード、水理モデル、警報、リスクスコア',
        '',
        '# KPI',
        '無収水率 % · 漏水 L/栓/日 · 100 km あたり破損件数',
        '更新率 % · 水質適合率 % · 料金回収率 %',
        '',
        '# まとめ',
        'SCADA、GIS、料金を ID でつなげる'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: '管網の現場では <b>センサー</b> が流量、水圧、配水池の水位、水質を測ります。',
          run: function (a) { st(a, 'f0', '', 'f0'); }, wait: 3200 },
        { line: [2, 7], say: 'ポンプ場の制御装置（<b>PLC / RTU</b>）が値を <b>SCADA</b> に送り、運転員はそこでポンプやバルブを監視・操作します。<b>ヒストリアン</b> がすべての値を保存します。',
          run: function (a) { st(a, 'f0 f1 y0', 'a0 a1', 'y0'); }, wait: 4200 },
        { line: [3, 8], say: '<b>スマートメーター</b> は 1 時間ごとの値を無線でヘッドエンドに送り、<b>MDM</b> が確認して保存します。日本の事業者は、1〜2 か月ごとの人による検針を置き換えるため試行しています。',
          run: function (a) { st(a, 'f0 f1 f2 y0 y1', bw, 'f2 y1'); }, wait: 4400 },
        { line: [9], say: '<b>GIS</b> はすべての管を、管種、口径、布設年度付きの線として持ちます。事業者の資産台帳です。',
          run: function (a) { st(a, 'f0 f1 f2 y0 y1 y2', bw, 'y2'); }, wait: 3600 },
        { line: [10], say: '<b>料金システム</b> は需要者とメーターを、<b>作業管理</b> は修理を 1 件ずつ記録します。理想は管の GIS ID にひもづけることです。',
          run: function (a) { st(a, base, bw, 'y3 y4'); }, wait: 3800 },
        { line: [12, 13], say: 'SCADA は実際の設備を動かすので、専用の <b>OT ネットワーク</b> に置きます。データは <b>DMZ</b> を通る一方向のコピーでのみ外に出します。',
          run: function (a) { st(a, base + ' dmz ot', bw, 'dmz ot'); }, wait: 4000 },
        { line: [15, 16], say: '<b>データ基盤</b> がすべてをコピーし、<b>資産 ID、メーター ID、DMA ID</b> でレコードを結合します。音響ロガーは直接ここへ送ることが多いです。',
          run: function (a) { st(a, base + ' dmz ot plat f3', bw + ' a3 b0 b1 b2 b3 b4', 'plat'); }, wait: 4200 },
        { line: [17], say: 'その上に、ダッシュボード、管網の <b>水理モデル</b>、漏水警報、管のリスクスコアがのります。',
          run: function (a) { st(a, base + ' dmz ot plat f3 use', bw + ' a3 b0 b1 b2 b3 b4', 'use'); }, wait: 3600 },
        { line: [19, 20, 21], say: '結合したデータが事業者の報告する <b>KPI</b> になります。無収水、1 栓あたり漏水量、100 km あたり破損、更新率、水質、料金回収率。',
          run: function (a) { st(a, base + ' dmz ot plat f3 use kpi', bw + ' a3 b0 b1 b2 b3 b4', 'kpi'); }, wait: 4400 },
        { line: [23, 24], say: '各システムは事業の一面しか見ていません。共通の ID がなければ、分析のたびに何週間も表計算で突き合わせることになります。',
          run: function (a) { st(a, base + ' dmz ot plat f3 use kpi moral', bw + ' a3 b0 b1 b2 b3 b4', ''); }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'treatment': {
      facts: [
        ['濁度', '粒子による水のにごり。浄水場を通じた主要な管理値。'],
        ['凝集 / フロック形成', '凝集剤を加えて粒子をくっつけ、ゆっくり混ぜてフロックを育てること。'],
        ['急速ろ過', '凝集と沈殿のあとに行う、日本で最も一般的な浄水方法。'],
        ['遊離残留塩素', '水に残る塩素。日本では蛇口で 0.1 mg/L 以上が必要。'],
        ['高度浄水処理', 'オゾンと活性炭。味やにおい、微量の化学物質を除くために一部の都市が導入している。']
      ],
      pitfalls: [
        '塩素は多いほど安全と考えること。多すぎると味の苦情や副生成物の原因になる。',
        '管網を無視すること。浄水場を完璧な状態で出ても、古い管や水槽で塩素がなくなることがある。',
        '凝集剤の注入率を固定すること。原水は雨や季節で変わるので、ジャーテストとセンサーで確認する。'
      ],
      uses: [
        '運転員はオンラインの濁度とジャーテストから凝集剤の量を調整する。注入率を提案するモデルを使うこともある。',
        '管網の塩素センサーが行き止まりの滞留水を検出し、作業班が洗管する。'
      ],
      interview: [
        { q: '管の中で塩素が減るのはなぜですか？', a: '時間とともに有機物、管の内壁、生物膜と反応するので、長い滞留時間や古い管で消費される。' },
        { q: 'ろ過水の濁度が急に上がったら何が分かりますか？', a: 'ろ過の破過など、防護が壊れたか負荷を超えている。塩素で死ににくいクリプトスポリジウムなどへの警告でもある。' }
      ]
    },
    'night-flow': {
      facts: [
        ['DMA', '配水ブロック：流入口が決まっていてメーターが付いた区域。'],
        ['MNF', '最小夜間流量：最も少ない流入量。ふつう午前 2〜4 時。'],
        ['正当な夜間使用', '区域の住宅と事業所から推定した夜間の使用量。'],
        ['夜昼係数', '夜間の漏水量に掛けて 1 日分にする時間数。昼の水圧が低いので 24 より小さい。'],
        ['ステップテスト', '夜にバルブを 1 つずつ閉め、どの区間で漏水流量が消えるかを見る方法。']
      ],
      pitfalls: [
        '境界バルブの閉め忘れ。区域が閉じていないので数字に意味がなくなる。',
        '1 栓あたりや管路 1 km あたりではなく、m³ のまま区域を比べること。',
        '夜間の大口利用者（病院、工場）を忘れること。その使用が漏水に見えてしまう。'
      ],
      uses: [
        '事業者は毎日すべての配水ブロックの夜間流量を追い、上がったところへ漏水調査班を送る。',
        '配水ブロックは水圧管理にも役立ち、汚染事故の封じ込めも助ける。'
      ],
      interview: [
        { q: 'なぜ夜に漏水を測るのですか？', a: '利用者の使用が最も少なく予測しやすいので、残る流量の大半が漏水だから。' },
        { q: 'MNF 30 m³/h、正当な夜間使用 5 m³/h、夜昼係数 20 時間。1 日の漏水量は？', a: '(30 − 5) × 20 = 1 日 500 m³。' }
      ]
    },
    'water-systems': {
      facts: [
        ['SCADA', '監視制御・データ収集システム。浄水場やポンプをリアルタイムで監視・制御する。'],
        ['ヒストリアン', 'SCADA のすべての値をためる時系列データベース。'],
        ['AMI / MDM', 'スマートメーター基盤（メーター + 通信網 + ヘッドエンド）と、メーターデータ管理システム。'],
        ['GIS', '地理情報システム。地図上の資産台帳。'],
        ['管網水理モデル', '管網の流量と水圧のシミュレーション。SCADA のデータで校正する。']
      ],
      pitfalls: [
        'GIS の資産 ID を指さない修理記録。破損履歴がリスクモデルに使えない。',
        'SCADA を事務系ネットワークやインターネットに直接つなぐこと。',
        'KPI の定義を決める前にダッシュボードを買うこと。'
      ],
      uses: [
        '最初のデータ活用によくある案件：作業指示を GIS の管と結びつけ、破損履歴をつくる。',
        'スマートメーターのデータで宅内の漏水（夜も続く流量）を見つけ、配水ブロックの正当な夜間使用を推定する。'
      ],
      interview: [
        { q: 'なぜ SCADA を IT システムから分けるのですか？', a: '実際の設備を制御しているので、攻撃や誤った変更でポンプが止まったり薬品の注入を誤ったりしうる。分離がそのリスクを抑える。' },
        { q: '水道のデータ基盤で必ず求める 3 つの ID は？', a: '資産 ID（GIS）、メーターまたは需要者 ID（料金）、DMA ID。これで流れ、管、お金をつなげられる。' }
      ]
    }
  });
})();
