/* Power Grid & Transmission track: Advanced lessons (level 'adv'):
 * smart meters and demand response, outages (N-1, cascades, FLISR, black start), renewables, forecasting and AI.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples; Japan facts are stated as of the mid-2020s.
 * Every class and id starts with tpowergrid- (shared kit in core.css, lesson styles in advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpowergrid-';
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
  var box = function (id, x, y, w, html, t, more) { return I(id, x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 7. Smart meters and demand response ======================= */
  (function () {
    var p = P + 'a1-', ids = mk(p);
    /* Kawana Foods (a factory), kW in each 30-minute slot from 16:00; the DR event covers slots 2-5 (17:00-19:00) */
    var BASE = [700, 720, 800, 820, 840, 830, 760, 720];
    var ACT = [700, 720, 580, 600, 620, 610, 760, 720];
    var EVS = [2, 3, 4, 5], COMMIT = 200, PRICE = 40;
    var CUT = EVS.map(function (k) { return BASE[k] - ACT[k]; });
    var AVG = CUT.reduce(function (s, v) { return s + v; }, 0) / CUT.length;
    var KWH = CUT.reduce(function (s, v) { return s + v * 0.5; }, 0);
    var PCT = Math.round(100 * AVG / COMMIT), PAY = KWH * PRICE;
    if (CUT.join() !== '220,220,220,220' || AVG !== 220 || KWH !== 440 || PCT !== 110 || PAY !== 17600) throw new Error('demand-response: data');

    var SX = function (k) { return 74 + 56 * k; }, BW = 40, BY = 330, KY = 0.22;
    var U = ids('u0 u1 u2 u3 u4 u5 u6 u7'), O = ids('o2 o3 o4 o5'), DL = ids('d2 d3 d4 d5'), TL = ids('t0 t1 t2 t3');
    var html = svg(tf('<path id="{0}axes" class="{1}axis" d="M 62 110 L 62 330 L 530 330"></path>', p, P) +
      wire(p + 'ra', 'M 262 200 L 536 63', { cls: P + 'wg' }) + wire(p + 'rb', 'M 262 212 L 536 123', { cls: P + 'wb' }) + wire(p + 'rc', 'M 262 224 L 536 183', { cls: P + 'wp' }));
    html += I(p + 'ev', SX(2) - 8, 80, '<span>DR発動 17:00–19:00</span>', { w: 56 * 4, h: 250, cls: p + 'ev hidden' });
    BASE.forEach(function (v, k) {
      html += I(U[k], SX(k), BY - v * KY, '', { w: BW, h: v * KY, cls: P + 'blk blue hidden', style: 'background:color-mix(in srgb, var(--c) 60%, transparent)' });
    });
    EVS.forEach(function (k, j) {
      html += I(O[j], SX(k) - 2, BY - BASE[k] * KY - 2, '', { w: BW + 4, h: BASE[k] * KY + 2, cls: p + 'base hidden' });
      html += I(DL[j], SX(k) - 8, BY - BASE[k] * KY - 22, '−' + CUT[j], { w: BW + 16, cls: P + 'lbl ' + p + 'cut hidden', style: 'text-align:center' });
    });
    [0, 2, 4, 6].forEach(function (k, j) { html += I(TL[j], SX(k) - 10, 336, (16 + k / 2) + ':00', { w: 60, cls: P + 'lbl hidden' }); });
    html += I(p + 'yl', 66, 356, '30分コマごとのkW', { cls: P + 'lbl hidden' });
    html += box(p + 'old', 40, 40, 220, hd('従来メーター') + '<small>月1回、検針員が読み取り</small>' + field('先月', '412,000 kWh'), 'gray');
    html += box(p + 'new', 40, 170, 220, hd('スマートメーター') + '<small>30分ごとに自動送信:1日48コマ</small>' +
      tf('<div class="{0}a1-spark">', P) + BASE.map(function (v) { return tf('<i style="height:{0}px"></i>', Math.round(v / 25)); }).join('') + '</div>', 'green');
    html += chip(p + 'ca', 540, 50, 244, '<b>Aルート</b> → 送配電事業者(MDMS)', 'green');
    html += chip(p + 'cb', 540, 110, 244, '<b>Bルート</b> → 需要家自身のEMS', 'blue');
    html += chip(p + 'cc', 540, 170, 244, '<b>Cルート</b> → 第三者', 'purple');
    html += box(p + 'cust', 560, 30, 224, hd('カワナ食品') + field('アグリゲーター', 'ひかりDR') + field('契約削減量', '−' + COMMIT + ' kW') + field('単価(例)', '¥' + PRICE + '/kWh'), 'gray');
    html += box(p + 'set', 560, 186, 224, hd('精算') +
      tf('<div id="{0}s0">', p) + field('コマ当たり削減', AVG + ' kW') + '</div>' +
      tf('<div id="{0}s1">', p) + field('削減電力量', KWH + ' kWh') + '</div>' +
      tf('<div id="{0}s2">', p) + field('達成率', PCT + '%') + '</div>' +
      tf('<div id="{0}s3">', p) + field('支払額', '¥' + fmt(PAY)) + '</div>', 'green');
    html += moral(p + 'moral', '30分ごとに計量すれば、「ピーク時に使用を減らす」ことに対価を払えるようになります。');

    var CH = ['axes', 'yl', 't0', 't1', 't2', 't3'].concat(U.map(function (u, k) { return 'u' + k; }));
    var ALL = U.concat(O, DL, TL, ids('axes yl ev old new ca cb cc cust set s0 s1 s2 s3 moral'));
    var W = ids('ra rb rc');
    /* act: event slots show the actual (lower) use */
    var st = function (a, on, w, act) {
      paint(a, ALL, ids(on));
      wires(a, W, ids(w || ''));
      if (on.indexOf('axes') >= 0) a.add(p + 'axes', P + 'on'); else a.rm(p + 'axes', P + 'on');
      EVS.forEach(function (k) {
        var v = act ? ACT[k] : BASE[k];
        a.css(U[k], 'height', (v * KY) + 'px');
        a.move(U[k], SX(k), BY - v * KY);
        tone(a, U[k], act ? 'green' : 'blue');
      });
    };
    var OB = O.map(function (o, j) { return 'o' + EVS[j]; }), DB = DL.map(function (d, j) { return 'd' + EVS[j]; });

    S.push({
      level: 'adv', id: 'demand-response', title: 'スマートメーターとデマンドレスポンス', pillar: 'スマートグリッド', file: 'demand-response.md',
      tag: 'スマートメーターは30分ごとに計量するため、<b>ピーク時に使用を減らした</b>需要家をベースラインと比較して測り、対価を支払うことができます。',
      code: [
        '# スマートメーター',
        '従来メーター:月1回の検針 · スマートメーター:30分ごと',
        '日本のデータルート:A(送配電事業者)、B(需要家のEMS)、',
        '  C(送配電事業者経由で第三者へ)',
        '',
        '# カワナ食品のデマンドレスポンス(DR)',
        '発動 17:00–19:00:200 kW以上を削減(ひかりDR経由)',
        'ベースライン:本来使っていたはずの量(過去の類似日)',
        '実績:冷凍庫を事前冷却、1ラインを停止',
        '削減量 = ベースライン − 実績 = コマ当たり220 kW',
        '削減電力量 = 220 kW × 2 h = 440 kWh',
        '',
        '# 精算(単価例 ¥40/kWh)',
        '契約量の110%を達成 → ¥17,600',
        '',
        'まとめ:30分ごとに計量すれば、ピーク時の削減に対価を払える'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: '従来のメーターは月に1回、検針員が読み取るため、数値は1つだけです。<b>スマートメーター</b>は30分ごとに記録して自動で送信し、1日48個の値になります。',
          run: function (a) { st(a, ['old', 'new'], ''); a.flash(p + 'new'); }, wait: 4000 },
        { line: [2, 3], say: '日本ではデータが3つの経路で流れます。送配電事業者へ向かう<b>Aルート</b>、需要家自身のエネルギー管理システムへ向かう<b>Bルート</b>、そして第三者へ向かう<b>Cルート</b>です。',
          run: function (a) { st(a, ['old', 'new', 'ca', 'cb', 'cc'], 'ra rb rc'); }, wait: 4400 },
        { line: [5], say: 'こちらは工場を持つカワナ食品の、普段の午後です。夕方の早い時間帯には約<b>800 kW</b>を使っており、ちょうど系統のピークと重なります。',
          run: function (a) { st(a, CH.concat(['cust']), ''); }, wait: 3800 },
        { line: [6], say: '前日、アグリゲーターのひかりDRが<b>DR</b>を発動します。17:00から19:00まで、200 kW以上を削減する内容です。',
          run: function (a) { st(a, CH.concat(['cust', 'ev']), ''); a.flash(p + 'ev'); }, wait: 3800 },
        { line: [7], say: 'まず<b>ベースライン</b>です。発動がなければ工場が使っていたはずの量を、最近の類似日から推定します。',
          run: function (a) { st(a, CH.concat(['cust', 'ev']).concat(OB), ''); }, wait: 3800 },
        { line: [8], say: '発動中、工場は冷凍庫を事前に冷やし、1ラインを停止します。スマートメーターがコマごとに<b>実績</b>の使用量を記録します。',
          run: function (a) { st(a, CH.concat(['cust', 'ev']).concat(OB), '', true); }, wait: 4000 },
        { line: [9, 10], say: '削減量 = ベースライン − 実績 = 各コマで<b>220 kW</b>です。2時間で、ピーク時に<b>440 kWh</b>を使わずに済んだことになります。',
          run: function (a) { st(a, CH.concat(['cust', 'ev', 'set', 's0', 's1']).concat(OB, DB), '', true); }, wait: 4000 },
        { line: [12, 13], say: '精算:契約量200 kWに対して220 kWなので<b>110%</b>です。例として1 kWhあたり¥40とすると、カワナ食品は<b>¥17,600</b>を受け取ります。',
          run: function (a) { st(a, CH.concat(['cust', 'ev', 'set', 's0', 's1', 's2', 's3']).concat(OB, DB), '', true); a.flash(p + 'set'); }, wait: 4200 },
        { line: [15], say: '30分ごとに計量することで、「ピーク時に使用を減らす」ことに対価を払えるようになります。難しいのは、不正に操作できない公正なベースラインを作ることです。',
          run: function (a) { st(a, CH.concat(['cust', 'ev', 'set', 's0', 's1', 's2', 's3', 'moral']).concat(OB, DB), '', true); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 8. Outages, N-1 and restoration ======================= */
  (function () {
    var p = P + 'a2-', ids = mk(p);
    var LOAD = 900, RATE = 600;
    var two = LOAD / 2, oneLeft = LOAD, three = LOAD / 3, afterThree = LOAD / 2;
    var pct = function (mw) { return Math.round(100 * mw / RATE); };
    /* feeder sections: customers in each; the fault is in section 2 */
    var SEC = [1200, 900, 700, 600], FAULT = 2;
    var OUT = SEC.reduce(function (s, v) { return s + v; }, 0);
    var BACK_UP = SEC[0] + SEC[1], BACK_TIE = SEC[3], LEFT = OUT - BACK_UP - BACK_TIE;
    if (two !== 450 || pct(two) !== 75 || pct(oneLeft) !== 150 || three !== 300 || afterThree !== 450 || OUT !== 3400 || BACK_UP !== 2100 || BACK_TIE !== 600 || LEFT !== 700 || SEC[FAULT] !== LEFT) throw new Error('outages: data');

    var LY = [78, 118, 158], LN = ['A', 'B', 'C'];
    var L = ids('l0 l1 l2'), F = ids('f0 f1 f2');
    var SX = function (k) { return 150 + 132 * k; }, SW = 108;
    var SECS = ids('c0 c1 c2 c3'), SWS = ids('k0 k1 k2 k3 tie');
    var html = svg(L.map(function (id, k) { return wire(id, 'M 172 ' + LY[k] + ' L 606 ' + LY[k], { cls: P + 'wg ' + P + 'thick', marker: 'none' }); }).join('') +
      wire(p + 'feed', 'M 112 312 L 676 312', { cls: P + 'wm ' + P + 'thick', marker: 'none' }));
    html += box(p + 'grid', 30, 50, 140, hd('系統') + '<small>基幹系統からの電力</small>', 'purple');
    html += box(p + 'city', 610, 50, 174, hd('都市') + field('負荷', LOAD + ' MW') + tf('<div id="{0}cst" class="{1}txt"></div>', p, P), 'green');
    L.forEach(function (id, k) { html += I(F[k], 290, LY[k] - 14, '', { w: 200, cls: P + 'chip green hidden' }); });
    html += box(p + 'n1', 30, 196, 360, hd('N-1チェック') + tf('<div id="{0}n1t" class="{1}txt"></div>', p, P), 'amber');
    html += I(p + 'bolt', 230, LY[0] - 44, '⚡', { cls: p + 'bolt hidden' });
    html += box(p + 'hok', 30, 40, 754, hd('エリア全体が停電したら') +
      '<small>復旧は、外部電源なしで起動できる<b>ブラックスタート</b>電源(多くは水力)から始め、系統を島ごとに組み立て直します。2018年9月、大地震の後に北海道エリア全体が停電しましたが、大半の需要家は約2日以内に電気が戻りました。</small>', 'red');
    /* distribution feeder */
    html += box(p + 'sub', 20, 284, 92, hd('変電所') + '<small>遮断器</small>', 'purple');
    SEC.forEach(function (c, k) {
      html += box(SECS[k], SX(k), 290, SW, tf('<b>{0}</b>', fmt(c)) + '<small>需要家</small>', 'green', p + 'sec');
    });
    [130, SX(1) - 14, SX(2) - 14, SX(3) - 14].forEach(function (x, k) { html += I(SWS[k], x - 7, 305, '', { w: 14, h: 14, cls: p + 'sw green hidden' }); });
    html += I(SWS[4], SX(3) + SW + 12, 305, '', { w: 14, h: 14, cls: p + 'sw gray hidden' });
    html += box(p + 'nb', 690, 290, 94, hd('隣の配電線') + '<small>連系開閉器</small>', 'blue');
    html += I(p + 'out', 20, 248, '', { w: 300, cls: P + 'chip red hidden' });
    html += moral(p + 'moral', 'N-1で計画し、素早く切り離し、区間ごとに復旧する。');

    var ALL = F.concat(SECS, SWS, ids('grid city n1 bolt hok sub nb out moral'));
    var LT = function (k) { return '線路 ' + LN[k]; };
    /* lines: array of MW per line (null = not built, -1 = tripped) */
    var lines = function (a, mw, cityState) {
      var on = [];
      mw.forEach(function (v, k) {
        if (v === null) { a.rm(L[k], 'drawn'); return; }
        a.draw(L[k]); on.push(F[k]);
        a.rm(L[k], P + 'wg ' + P + 'wa ' + P + 'wr ' + P + 'wm ' + P + 'dash');
        if (v < 0) { a.add(L[k], P + 'wm ' + P + 'dash'); a.text(F[k], tf('{0}:<b>遮断</b>', LT(k))); tone(a, F[k], 'gray'); return; }
        var c = pct(v) > 100 ? 'r' : pct(v) > 80 ? 'a' : 'g';
        a.add(L[k], P + 'w' + c);
        a.text(F[k], tf('{0}: <b>{1} / {2} MW</b>', LT(k), v, RATE));
        tone(a, F[k], c === 'r' ? 'red' : c === 'a' ? 'amber' : 'green');
      });
      tone(a, p + 'city', cityState === 'dark' ? 'red' : 'green');
      a.text(p + 'cst', cityState === 'dark' ? '<b>停電</b>' : '送電中');
      return on;
    };
    /* feeder state: 'ok' | 'fault' | 'fixed' */
    var feeder = function (a, s) {
      SEC.forEach(function (c, k) {
        var dark = s === 'fault' || (s === 'fixed' && k === FAULT);
        tone(a, SECS[k], dark ? 'red' : k === FAULT + 1 && s === 'fixed' ? 'blue' : 'green');
      });
      tone(a, SWS[0], s === 'fault' ? 'red' : 'green');
      tone(a, SWS[1], 'green');
      tone(a, SWS[2], s === 'fixed' ? 'red' : 'green');
      tone(a, SWS[3], s === 'fixed' ? 'red' : 'green');
      tone(a, SWS[4], s === 'fixed' ? 'green' : 'gray');
      a.text(p + 'out', s === 'fault' ? tf('停電需要家数:<b>{0}</b>', fmt(OUT)) : tf('停電需要家数:{0} → <b>{1}</b>', fmt(OUT), fmt(LEFT)));
    };
    var T = ['grid', 'city'];
    var D = ['sub', 'nb', 'c0', 'c1', 'c2', 'c3', 'k0', 'k1', 'k2', 'k3', 'tie'];
    var st = function (a, on, mw, city, n1, fs) {
      var f = mw ? lines(a, mw, city) : [];
      if (!mw) L.forEach(function (id) { a.rm(id, 'drawn'); });
      paint(a, ALL, ids(on).concat(f));
      if (n1) a.text(p + 'n1t', n1);
      if (fs) { feeder(a, fs); a.draw(p + 'feed'); } else a.rm(p + 'feed', 'drawn');
    };
    var N1BAD = tf('線路Aが遮断すると、線路Bが<b>{0} MW</b> = 定格の{1}%を負います。✗ N-1を満たしません。', oneLeft, pct(oneLeft));
    var N1OK = tf('3回線がそれぞれ{0} MWを送ります。1回線が遮断しても、残り2回線がそれぞれ<b>{1} MW</b> = {2}%を負います。✓ N-1を満たします。', three, afterThree, pct(afterThree));

    S.push({
      level: 'adv', id: 'outages', title: '停電、N-1と復旧', pillar: '信頼度', file: 'outages.md',
      tag: '系統は<b>どの設備が1つ</b>失われても耐えられるように計画されます(N-1)。それでも故障が起きたときは、保護装置が切り離し、区間ごとに復旧します。',
      code: [
        '# 送電:N-1基準',
        '都市の負荷 900 MW · 各線路の定格 600 MW',
        '2回線:各450 MW(75%)',
        'N-1チェック:1回線喪失 → 残りに900 MW = 150%',
        '→ N-1を満たさない',
        '落雷で線路Aが遮断 → 線路Bが過負荷',
        '線路Bも遮断 → 停電(連鎖停止)',
        '',
        '# 対策',
        '3回線:各300 MW、1回線喪失 → 450 MW(75%)✓',
        '',
        '# 配電:FLISR',
        '区間3で事故 → 遮断器開放 → 3,400需要家が停電',
        '事故区間を切り離し、遮断器と連系開閉器を投入',
        '→ 修理を待つのは700需要家のみ',
        '',
        '# エリア全体の停電',
        'ブラックスタート電源から島ごとに再起動',
        '(北海道、2018年9月)',
        'まとめ:N-1で計画し、素早く切り離し、区間ごとに復旧'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'ある都市は<b>900 MW</b>を必要とし、定格<b>600 MW</b>の線路2回線から供給されています。各線路は450 MW、定格の75%を送っており、問題なさそうに見えます。',
          run: function (a) { st(a, T, [two, two, null], 'ok'); }, wait: 3800 },
        { line: [3, 4], say: '<b>N-1基準</b>は、どれか1つの設備が故障しても、すべてが制限内に収まるかを問います。ここでは1回線を失うと、もう1回線に900 MWがかかります。安全ではありません。',
          run: function (a) { st(a, T.concat(['n1']), [two, two, null], 'ok', N1BAD); a.flash(p + 'n1'); }, wait: 4400 },
        { line: [5], say: '線路Aに落雷します。保護リレーが一瞬で事故を除去し、線路Bが900 MWすべてを送ることになります。定格の<b>150%</b>です。',
          run: function (a) { st(a, T.concat(['n1', 'bolt']), [-1, oneLeft, null], 'ok', N1BAD); }, wait: 4200 },
        { line: [6], say: '過負荷保護により線路Bも遮断し、都市は停電します。1つの故障が次の故障を引き起こしました。これが<b>連鎖停止</b>です。',
          run: function (a) { st(a, T.concat(['n1']), [-1, -1, null], 'dark', N1BAD); a.flash(p + 'city'); }, wait: 3800 },
        { line: [8, 9], say: '対策は、3回線目を建設するか、潮流を制限することです。3回線で各300 MWなら、どれか1回線を失っても1回線あたり450 MWです。<b>N-1を満たします</b>。',
          run: function (a) { st(a, T.concat(['n1']), [three, three, three], 'ok', N1OK); a.flash(p + 'n1'); }, wait: 4200 },
        { line: [11, 12], say: '配電線の区間3で、樹木が電線に接触します。変電所の遮断器が開き、4区間すべての<b>3,400需要家</b>が停電します。',
          run: function (a) { st(a, D.concat(['out']), null, 'ok', null, 'fault'); a.flash(p + 'c2'); }, wait: 4200 },
        { line: [13, 14], say: '<b>FLISR</b>が事故箇所を特定し、両側の開閉器を開いて、遮断器を再投入し、隣の配電線との連系開閉器を閉じます。作業班を待つのは<b>700</b>需要家だけです。',
          run: function (a) { st(a, D.concat(['out']), null, 'ok', null, 'fixed'); a.flash(p + 'out'); }, wait: 4600 },
        { line: [16, 17, 18], say: 'エリア全体が停電した場合、復旧は<b>ブラックスタート</b>電源から始まり、系統を島ごとに組み立て直します。北海道は2018年9月にこれを経験しました。',
          run: function (a) { st(a, D.concat(['out', 'hok']), null, 'ok', null, 'fixed'); }, wait: 4600 },
        { line: [19], say: 'N-1で計画し、素早く切り離し、区間ごとに復旧します。信頼度は、嵐が来るずっと前から設計に組み込まれているのです。',
          run: function (a) { st(a, D.concat(['out', 'hok', 'moral']), null, 'ok', null, 'fixed'); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 9. Renewables, forecasting and AI ======================= */
  (function () {
    var p = P + 'a3-', ids = mk(p);
    /* a spring weekday in an area with a lot of solar, MW by hour */
    var DEM = [600, 580, 570, 565, 570, 600, 660, 720, 760, 780, 790, 795, 790, 795, 800, 810, 830, 880, 920, 900, 850, 780, 700, 640];
    var SOL = [0, 0, 0, 0, 0, 0, 20, 120, 280, 430, 540, 600, 620, 590, 500, 360, 190, 50, 0, 0, 0, 0, 0, 0];
    var NET = DEM.map(function (v, h) { return v - SOL[h]; });
    var MUST = 300, BAT = 100, BATE = 400;
    var CURT = NET.reduce(function (s, v) { return s + Math.max(0, MUST - v); }, 0);
    var SOAK = NET.reduce(function (s, v) { return s + Math.min(BAT, Math.max(0, MUST - v)); }, 0);
    var LOWN = Math.min.apply(null, NET), LOWH = NET.indexOf(LOWN);
    var RAMP = NET[18] - NET[15];
    var FH = [9, 10, 11, 12, 13, 14, 15], FC = [400, 520, 640, 680, 640, 520, 380];
    var ERR = FH.map(function (h, k) { return Math.abs(FC[k] - SOL[h]); });
    var MAE = Math.round(ERR.reduce(function (s, v) { return s + v; }, 0) / ERR.length);
    var BIG = Math.max.apply(null, ERR), BIGH = FH[ERR.indexOf(BIG)];
    if (LOWN !== 170 || LOWH !== 12 || CURT !== 380 || SOAK !== 345 || SOAK > BATE || CURT - SOAK !== 35 || RAMP !== 470 || MAE !== 34 || BIG !== 60 || BIGH !== 12 || Math.max.apply(null, SOL) !== 620) throw new Error('renewables-ai: data');

    var X = function (h) { return 70 + 19.5 * h; }, Y = function (v) { return 330 - 0.24 * v; };
    var line = function (arr) { return 'M ' + arr.map(function (v, h) { return X(h).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(' L '); };
    var solArea = line(SOL) + ' L ' + X(23) + ' 330 L ' + X(0) + ' 330 Z';
    /* curtailment: between the must-run line and the net load where the net load is below it (hours 9-14) */
    var cut = [];
    for (var h = 9; h <= 14; h++) cut.push(X(h).toFixed(1) + ' ' + Y(Math.min(NET[h], MUST)).toFixed(1));
    var cutArea = 'M ' + cut.join(' L ') + ' L ' + X(14).toFixed(1) + ' ' + Y(MUST).toFixed(1) + ' L ' + X(9).toFixed(1) + ' ' + Y(MUST).toFixed(1) + ' Z';
    var fcLine = 'M ' + FH.map(function (h, k) { return X(h).toFixed(1) + ' ' + Y(FC[k]).toFixed(1); }).join(' L ');
    var SP = ids('sol cut');
    var W = ids('dem net must ramp fc');
    var html = svg(tf('<path id="{0}axes" class="{1}axis" d="M 62 90 L 62 330 L 530 330"></path>', p, P) +
      tf('<path id="{0}sol" class="{1}area {1}amber {1}sp" d="{2}"></path>', p, P, solArea) +
      tf('<path id="{0}cut" class="{1}area {1}redf {1}sp" d="{2}"></path>', p, P, cutArea) +
      wire(p + 'dem', line(DEM), { cls: P + 'wb ' + P + 'thick', marker: 'none' }) +
      wire(p + 'net', line(NET), { cls: P + 'wp ' + P + 'thick', marker: 'none' }) +
      wire(p + 'must', 'M 64 ' + Y(MUST) + ' L 528 ' + Y(MUST), { cls: P + 'wr ' + P + 'dash', marker: 'none' }) +
      wire(p + 'fc', fcLine, { cls: P + 'wa ' + P + 'dash', marker: 'none' }) +
      wire(p + 'ramp', 'M ' + (X(15) + 14) + ' ' + (Y(NET[15]) + 6).toFixed(1) + ' L ' + (X(18) + 10) + ' ' + (Y(NET[18]) + 22).toFixed(1), { cls: P + 'wr ' + P + 'thick' }));
    [0, 500, 1000].forEach(function (v, k) { html += I(p + 'y' + k, 14, Y(v) - 8, fmt(v), { w: 42, cls: P + 'lbl hidden', style: 'text-align:right' }); });
    [0, 6, 12, 18].forEach(function (hh, k) { html += I(p + 'x' + k, X(hh) - 20, 336, (hh < 10 ? '0' : '') + hh + ':00', { w: 40, cls: P + 'lbl hidden', style: 'text-align:center' }); });
    html += I(p + 'ld', X(19) - 10, Y(DEM[19]) - 34, '需要', { cls: P + 'chip blue hidden' });
    html += I(p + 'ls', X(9) - 10, Y(SOL[11]) + 60, '太陽光', { cls: P + 'chip amber hidden' });
    html += I(p + 'ln', X(4) - 10, Y(NET[4]) + 18, '残余需要 = 需要 − 太陽光', { cls: P + 'chip purple hidden' });
    html += I(p + 'lm', X(19), Y(MUST) + 8, tf('最低出力運転 {0} MW', MUST), { cls: P + 'chip red hidden' });
    html += I(p + 'lr', 395, 236, tf('3 hで+{0} MW', RAMP), { cls: P + 'chip red hidden' });
    html += I(p + 'lf', X(5) - 20, Y(FC[3]) - 30, '前日AI予測', { cls: P + 'chip amber hidden' });
    var R = ids('r0 r1 r2 r3');
    html += box(p + 'st', 556, 30, 228, hd('1日の数字') +
      tf('<div id="{0}">', R[0]) + field('太陽光ピーク', Math.max.apply(null, SOL) + ' MW') + '</div>' +
      tf('<div id="{0}">', R[1]) + field('残余需要の最低', tf('{0} MW, {1}:00', LOWN, LOWH)) + '</div>' +
      tf('<div id="{0}">', R[2]) + field('出力制御量', CURT + ' MWh') + '</div>' +
      tf('<div id="{0}">', R[3]) + field('夕方の立ち上がり', '+' + RAMP + ' MW') + '</div>', 'gray');
    html += box(p + 'bat', 556, 196, 228, hd('蓄電池を追加') + field('規模', BAT + ' MW / ' + BATE + ' MWh') + field('吸収量', SOAK + ' MWh') + field('残る出力制御', (CURT - SOAK) + ' MWh') +
      '<small>…そして夕方の立ち上がりで放電します。</small>', 'green');
    html += box(p + 'ai', 556, 196, 228, hd('太陽光予測 09–15') + field('平均絶対誤差', MAE + ' MW') + field('最大の外れ', tf('{1}:00に{0} MW', BIG, BIGH)) +
      '<small>気象モデル + 衛星の雲画像 + 発電所データ。誤差の大きさで確保すべき予備力が決まります。</small>', 'amber');
    html += moral(p + 'moral', '太陽はタダ。その需給を合わせるのが仕事。');

    var CH = ['axes', 'y0', 'y1', 'y2', 'x0', 'x1', 'x2', 'x3'];
    var ALL = ids(CH.concat(['ld', 'ls', 'ln', 'lm', 'lr', 'lf', 'st', 'bat', 'ai', 'moral'])).concat(R);
    var st = function (a, on, w, sp) {
      paint(a, ALL, ids(on));
      wires(a, W, ids(w));
      mark(a, SP, ids(sp || ''), P + 'on');
      if (on.indexOf('axes') >= 0) a.add(p + 'axes', P + 'on'); else a.rm(p + 'axes', P + 'on');
    };

    S.push({
      level: 'adv', id: 'renewables-ai', title: '再生可能エネルギー、予測とAI', pillar: 'デジタルとAI', file: 'renewables-ai.md',
      tag: '太陽光は1日の形を<b>ダックカーブ</b>に変えます。出力制御されかねない昼の余剰と、急な夕方の立ち上がりです。蓄電池とAI予測が需給バランスの維持に役立ちます。',
      code: [
        '# 太陽光の多い春の平日',
        '需要:夜は低く、18:00に920 MWのピーク',
        '太陽光:正午に最大620 MW、夜はゼロ',
        '残余需要 = 需要 − 太陽光(他の電源がまかなう分)',
        '→「ダックカーブ」',
        '',
        '最低出力運転:300 MW以上',
        '12:00の残余需要:わずか170 MW',
        '出力制御:太陽光380 MWhを停止',
        '夕方の立ち上がり 15:00 → 18:00:+470 MW',
        '',
        '蓄電池 100 MW / 400 MWh:345 MWhを吸収',
        '→ 出力制御は35 MWhのみ、吸収分は夕方に放電',
        '',
        '# AI予測',
        '前日の太陽光予測 09:00–15:00',
        '平均絶対誤差 34 MW · 最大の外れ 60 MW(雲)',
        'まとめ:太陽はタダ、その需給を合わせるのが仕事'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: '太陽光の多いエリアの、春の平日です。需要だけを見るとおなじみの形です。夜は低く、日中は高めで、18:00に<b>920 MWのピーク</b>があります。',
          run: function (a) { st(a, CH.concat(['ld', 'st']), 'dem'); }, wait: 3800 },
        { line: [2], say: '<b>太陽光</b>は正午ごろに620 MWまで上がり、夕方のピーク前にゼロになります。',
          run: function (a) { st(a, CH.concat(['ld', 'ls', 'st', 'r0']), 'dem', 'sol'); }, wait: 3600 },
        { line: [3, 4], say: '他の電源がまかなうのは<b>残余需要</b>、つまり需要から太陽光を引いた分だけです。垂れ下がったお腹と急な首の形から、<b>ダックカーブ</b>と呼ばれます。',
          run: function (a) { st(a, CH.concat(['ld', 'ls', 'ln', 'st', 'r0']), 'dem net', 'sol'); }, wait: 4200 },
        { line: [6, 7], say: '一部の電源は最低出力を下回れません。ここでは安定性と予備力のために<b>300 MW</b>が運転を続ける必要があります。正午の残余需要はわずか<b>170 MW</b>です。',
          run: function (a) { st(a, CH.concat(['ln', 'lm', 'st', 'r0', 'r1']), 'dem net must', 'sol'); }, wait: 4200 },
        { line: [8], say: '余剰の行き場がないため、系統運用者は太陽光の停止を指示します。これが<b>出力制御</b>です。ここでは380 MWhのタダのエネルギーが捨てられます。',
          run: function (a) { st(a, CH.concat(['ln', 'lm', 'st', 'r0', 'r1', 'r2']), 'dem net must', 'sol cut'); }, wait: 4400 },
        { line: [9], say: 'そして需要が増える中で日が沈みます。残余需要は<b>3時間で470 MW</b>上昇します。出力変化の速い電源、水力、他エリアからの受電がこれに追従しなければなりません。',
          run: function (a) { st(a, CH.concat(['ln', 'lm', 'lr', 'st', 'r0', 'r1', 'r2', 'r3']), 'dem net must ramp', 'sol cut'); }, wait: 4200 },
        { line: [11, 12], say: '<b>100 MW / 400 MWhの蓄電池</b>が正午に充電し、余剰のうち345 MWhを吸収します。出力制御は35 MWhだけになり、蓄えた電力は夕方の立ち上がりをまかなうのに役立ちます。',
          run: function (a) { st(a, CH.concat(['ln', 'lm', 'lr', 'st', 'r0', 'r1', 'r2', 'r3', 'bat']), 'dem net must ramp', 'sol cut'); a.flash(p + 'bat'); }, wait: 4600 },
        { line: [14, 15, 16], say: 'これらはすべて予測に基づいて動いています。気象データと衛星の雲画像をもとにした<b>AIモデル</b>が前日に太陽光を予測しました。平均誤差は<b>34 MW</b>で、最も外れたのは正午でした。',
          run: function (a) { st(a, CH.concat(['ls', 'lf', 'st', 'r0', 'r1', 'r2', 'r3', 'ai']), 'dem fc', 'sol'); }, wait: 4600 },
        { line: [17], say: '太陽はタダですが、その需給を合わせるのが仕事です。予測が良くなれば、予備力は小さく、出力制御は少なく、電気は安くなります。',
          run: function (a) { st(a, CH.concat(['ls', 'lf', 'st', 'r0', 'r1', 'r2', 'r3', 'ai', 'moral']), 'dem fc', 'sol'); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'demand-response': {
      facts: [
        ['スマートメーター', '使用量を一定間隔(日本では30分)で記録し、遠隔で送信するメーター。'],
        ['A / B / Cルート', '日本のスマートメーターのデータ経路。送配電事業者へ、需要家自身のEMSへ、送配電事業者経由で第三者へ。'],
        ['デマンドレスポンス', '需要家に対価を払い、電気を使う時間を変えてもらうこと。通常はピーク時の削減。'],
        ['ベースライン', '発動がなければ需要家が使っていたはずの量の推定値。'],
        ['アグリゲーター', '多くの需要家の柔軟性を束ね、1つのリソースとして販売する事業者。'],
        ['ネガワット', '需要の削減を供給と同じように扱ったもの。']
      ],
      pitfalls: [
        '操作できるベースライン:「類似日」に余分に電気を使うと、後の支払いが水増しされます。',
        'リバウンドの無視:移した負荷は発動直後に戻ってくることが多いです。',
        '計画された休日の操業停止など、どのみち起きていた削減を数えてしまうこと。'
      ],
      uses: [
        'アグリゲーターは、工場・ビル・蓄電池の柔軟性を容量市場や需給調整市場に供出しています。',
        '小売事業者は、需給ひっ迫日にポイントや割引を付ける家庭向けピーク節電プログラムを運営しています。'
      ],
      interview: [
        { q: '定義上「使わなかった電力」である「削減量」を、どう測るのですか?', a: '過去の類似日から作ったベースライン(発動当日の朝の実績で補正することもあります)と比べます。削減量はベースラインから計量した実績を引いたものです。' },
        { q: 'なぜDRにはスマートメーターが必要なのですか?', a: '支払いには時間帯ごとの証拠が必要です。月1回の検針では、17:00から19:00の間に何が起きたかを示せません。' }
      ]
    },
    'outages': {
      facts: [
        ['N-1', 'どれか1つの設備(線路、変圧器、発電機)を失っても、系統が制限内に収まること。'],
        ['保護リレー', '事故を検出して遮断器を開放する装置。通常は一瞬で動作。'],
        ['連鎖停止', '1つの停止が他の設備を過負荷にし、さらなる遮断を引き起こすこと。'],
        ['FLISR', '配電線での事故点標定、切り離し、送電再開。'],
        ['ブラックスタート', '外部電源なしで起動できる電源から系統を再起動すること。']
      ],
      pitfalls: [
        'N-1を「予備線が1本」と読むこと。実際は、あらゆる負荷水準で、想定事故を1つずつすべて確認する必要があります。',
        'ブラックスタートを机上だけで検証すること。実際の再起動には、訓練、燃料、系統電源なしで動く通信が必要です。',
        '系統構成が変われば保護の整定も変える必要があることを忘れること。'
      ],
      uses: [
        '運用者はEMSで、実系統に対する想定事故解析を数分ごとに実行しています。',
        '配電自動化により、配電線事故の後、大半の需要家が数分以内に復旧します。'
      ],
      interview: [
        { q: '負荷率75%で問題のない系統が、なぜそれでも安全でないことがあるのですか?', a: '安全性は想定事故の後で判断するからです。1回線を失うと他が過負荷になるなら、今は何も過負荷でなくても、その系統はN-1を満たしていません。' },
        { q: 'FLISRは何をするのですか?', a: '事故表示器から事故区間を見つけ、その周りの開閉器を開き、健全区間に変電所と隣の配電線から再送電します。' }
      ]
    },
    'renewables-ai': {
      facts: [
        ['残余需要', '需要から変動型再エネを引いたもの。調整可能な電源が供給すべき量。'],
        ['ダックカーブ', '太陽光の多い系統で見られる、残余需要の昼の落ち込みと夕方の急上昇。'],
        ['出力制御', '供給が系統の受け入れ可能量を超えそうなとき、再エネに出力の抑制を指示すること。九州では2018年以降、頻繁に実施。'],
        ['最低出力運転', '安定性のために一部の電源と予備力が維持すべき最低出力。'],
        ['MAE', '予測の平均絶対誤差(MW)。']
      ],
      pitfalls: [
        '予測を平均誤差だけで評価すること。予備力を食いつぶすのは、まれな大外れです。',
        '蓄電池を無限とみなすこと。どれだけ長く吸収・供給できるかは、エネルギー量(MWh)で制限されます。',
        '出力制御の前に、連系線で余剰を隣のエリアへ送れることを忘れること。'
      ],
      uses: [
        '系統運用者や太陽光発電事業者は、前日計画や時間前取引にAI予測を使っています。',
        '系統用蓄電池は、価格差を利用した充放電や需給調整市場の商品で収益を得ています。'
      ],
      interview: [
        { q: 'なぜ太陽光は夕方を楽にするどころか、難しくするのですか?', a: '需要が増えるちょうどそのときに太陽光の出力が下がるため、調整可能な電源は数時間で非常に速く出力を上げなければならないからです。' },
        { q: '予測が良くなると、なぜお金の節約になるのですか?', a: '想定誤差が小さければ、確保する予備力が減り、直前の高コストな対応も出力制御も少なくなるからです。' }
      ]
    }
  });
})();
