/* Travel & Airlines track: Advanced lessons (level 'adv'): irregular operations, overbooking and passenger rights, and digital/AI offers with guardrails. General education, not legal advice.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples (Hoshi Air, airline code ZZ). CSS: core.css + advanced.css (prefix tvl-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var f = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="tvl-li' + (c ? ' tvl-' + c : '') + '">' + h + '</div>'; };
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
  /* one lesson's stage kit: every id is tvl-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'tvl-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral tvl-moral hidden' }); },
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

  /* ======================= 1. Irregular operations ======================= */
  var N1 = notes('ta-irops', [
    ['h', '# 1機で1日4便'],
    ['turn', '最小折り返し35分、計画の折り返し40分 = 余裕5分'],
    ['b1', ''],
    ['h2', '# 遅延は広がる'],
    ['hit', '霧：最初の便が60分遅れて出発'],
    ['prop', '各折り返しが吸収できるのは余裕分だけ：遅延は次へ転がる'],
    ['crew', '乗員Bは16:30までに勤務終了が必要：4便目は上限を超える'],
    ['b2', ''],
    ['h3', '# リカバリー'],
    ['opts', '選択肢：機材の入れ替え、往復1組の欠航、予備乗員の呼び出し'],
    ['swap', '入れ替え：予備機が3便目と4便目を定刻で運航'],
    ['trade', '余裕と予備機にはお金がかかる。遅延はもっと高くつく']
  ]);
  /* minutes after 06:00. legs: [route, scheduled departure, block minutes, passengers] */
  var R_LEGS = [['HND–CTS', 60, 95, 160], ['CTS–HND', 195, 95, 150], ['HND–FUK', 330, 115, 170], ['FUK–HND', 485, 105, 165]];
  var R_MINT = 35, R_DLY = 60, R_LIMIT = 630;
  var R_ACT = (function () {
    var out = [], ready = -1;
    R_LEGS.forEach(function (l, k) {
      var dep = k === 0 ? l[1] + R_DLY : Math.max(l[1], ready + R_MINT);
      out.push([dep, dep - l[1]]); ready = dep + l[2];
    });
    return out;
  })();
  var R_DELAYS = R_ACT.map(function (x) { return x[1]; });
  var R_TOT = sum(R_DELAYS), R_PAX = sum(R_LEGS.map(function (l) { return l[3]; }));
  var R_END = R_ACT[3][0] + R_LEGS[3][2], R_PLANEND = R_LEGS[3][1] + R_LEGS[3][2];
  var R_TOT2 = R_DELAYS[0] + R_DELAYS[1], R_PAX2 = R_LEGS[0][3] + R_LEGS[1][3];
  var R_FREE = R_ACT[1][0] + R_LEGS[1][2];
  var hm = function (m) { var t = 360 + m, h = Math.floor(t / 60), mm = t % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };
  if (R_DELAYS.join() !== '60,55,50,45' || R_TOT !== 210 || R_PAX !== 645 || hm(R_END) !== '16:35' || hm(R_PLANEND) !== '15:50' ||
      R_TOT2 !== 115 || R_PAX2 !== 310 || hm(R_FREE) !== '11:45' || R_LEGS[1][1] - (R_LEGS[0][1] + R_LEGS[0][2]) !== 40) throw new Error('ta-irops: data drifted');
  var kr = kit('r');
  var RX = function (m) { return 110 + m; };
  var R_Y = [90, 158, 226];
  var leg = function (k, row, l, dep, late, tone) {
    return kr.box(k, RX(dep), R_Y[row], l[0] + (late ? '<span class="tvl-late">+' + late + '</span>' : ''), { w: l[2], h: 30, cls: 'tvl-bar tvl-leg ' + tone });
  };
  var rHtml = '';
  [60, 180, 300, 420, 540, 660].forEach(function (m, k) { rHtml += kr.box('t' + k, RX(m) - 20, 58, hm(m), { w: 40, cls: 'tvl-ax tvl-c' }); });
  R_LEGS.forEach(function (l, k) {
    rHtml += leg('p' + k, 0, l, l[1], 0, 'blue');
    if (k < 3) rHtml += kr.box('g' + k, RX(l[1] + l[2]), R_Y[0], '40', { w: 40, h: 30, cls: 'tvl-bar tvl-hollow tvl-mid gray' });
    rHtml += leg('a' + k, 1, l, R_ACT[k][0], R_DELAYS[k], k ? 'amber' : 'red');
    if (k >= 2) rHtml += leg('x' + k, 2, l, l[1], 0, 'green');
  });
  var R_P = 'p0 p1 p2 p3', R_A = 'a0 a1 a2 a3', R_AX = 't0 t1 t2 t3 t4 t5 lp la';
  var rCard = function (k, x, title, tone, rows) {
    return kr.box(k, x, 268, hd(title) + rows.map(function (r) { return fld(r[0], r[1]); }).join(''), { w: 370, cls: 'card ' + tone + ' tvl-card tvl-tight' });
  };
  S.push({
    level: 'adv', id: 'ta-irops', title: 'イレギュラー運航：1つの遅延が広がるしくみ', pillar: '運航リスク', file: 'irops.md',
    tag: '朝の1便の遅れが1日全体を遅らせることがあります。どこまで広がるかは<b>余裕時間、予備機、乗員の勤務上限</b>で決まります。',
    code: N1.code,
    html:
      kr.box('ttl', 20, 16, f('機体 JA01ZZ · Hoshi Air · 最小折り返し {0} 分', R_MINT), { w: 470, cls: 'tvl-tag blue' }) +
      kr.box('lp', 14, R_Y[0] + 4, '計画', { w: 90, cls: 'tvl-cap' }) +
      kr.box('la', 14, R_Y[1] + 4, '実績', { w: 90, cls: 'tvl-cap' }) +
      kr.box('ls', 14, R_Y[2] - 2, '予備機 JA02ZZ', { w: 90, cls: 'tvl-cap' }) +
      rHtml +
      kr.box('lim', RX(R_LIMIT), 52, '', { w: 2, h: 210, cls: 'tvl-vline red' }) +
      kr.box('liml', RX(R_LIMIT) - 150, 22, '乗員Bの上限 16:30', { w: 146, cls: 'tvl-ax tvl-r' }) +
      kr.box('spa', RX(0), R_Y[2] + 6, f('JA01ZZ は {0} に空き、予備機になる', hm(R_FREE)), { w: 320, cls: 'tvl-cap' }) +
      rCard('c1', 20, '対応なし：遅延が転がり続ける', 'red', [['遅延分数（到着）', R_TOT], ['遅れた旅客', R_PAX], ['4便目の到着', hm(R_END)]]) +
      rCard('c2', 410, '予備機に入れ替え', 'green', [['遅延分数（到着）', R_TOT2], ['遅れた旅客', R_PAX2], ['4便目の到着', hm(R_PLANEND)]]) +
      kr.box('opt', 410, 268, hd('リカバリーの選択肢') + li('予備機に入れ替える') + li('往復1組を欠航にする') + li('予備乗員を呼ぶ'), { w: 370, cls: 'card purple tvl-card' }) +
      kr.moral('余裕と予備機にはお金がかかる。遅延はもっと高くつく', 412),
    steps: [
      { line: N1.at('h'), say: f('機体 JA01ZZ は今日<b>4便</b>を飛びます。羽田–札幌の往復、続いて羽田–福岡の往復で、旅客は {0} 人です。', R_PAX), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P);
      }, wait: 3800 },
      { line: N1.at('turn'), say: f('便と便の間には、降機、清掃、給油、搭乗のために最低<b>{0} 分</b>が必要です。計画は40分なので、各折り返しに<b>5分の余裕</b>があります。', R_MINT), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P + ' g0 g1 g2'); a.flash(kr.id('g0'));
      }, wait: 4000 },
      { line: N1.at('h2', 'hit'), say: f('羽田で朝霧が発生し、最初の便が<b>{0} 分遅れて</b>出発します。', R_DLY), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P + ' g0 g1 g2 a0');
      }, wait: 3400 },
      { line: N1.at('prop'), say: f('各折り返しが吸収できるのは5分だけなので、遅延は<b>次へ転がります</b>：+{0}、+{1}、+{2}。これが<b>玉突き遅延</b>（リアクショナリー遅延）です。', R_DELAYS[1], R_DELAYS[2], R_DELAYS[3]), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P + ' g0 g1 g2 ' + R_A);
      }, wait: 4000 },
      { line: N1.at('prop'), say: f('何もしなければ、到着の<b>遅延は計 {0} 分</b>、<b>{1} 人</b>が遅れます。乗り継ぎや翌朝の始発便にも影響が出かねません。', R_TOT, R_PAX), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P + ' g0 g1 g2 ' + R_A + ' c1');
      }, wait: 4000 },
      { line: N1.at('crew'), say: f('さらに悪いことに、3–4便目の乗員は<b>16:30</b>までに勤務を終える必要があります。4便目の到着は<b>{0}</b>になり、この乗員では勤務上限のため運航できません。', hm(R_END)), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P + ' g0 g1 g2 ' + R_A + ' c1 lim liml'); a.flash(kr.id('a3'));
      }, wait: 4200 },
      { line: N1.at('h3', 'opts'), say: '<b>オペレーション・コントロール・センター</b>（OCC）が選択肢を検討します。機材の入れ替え、往復1組の欠航、予備乗員の呼び出しです。どれにもコストがあります。', run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P + ' g0 g1 g2 ' + R_A + ' c1 lim liml opt');
      }, wait: 4000 },
      { line: N1.at('swap'), say: f('羽田には予備機 JA02ZZ が待機しています。3便目と4便目を<b>定刻</b>で運航し、JA01ZZ は {0} に到着して新しい予備機になります。遅延分数は<b>{1}</b>に減ります。', hm(R_FREE), R_TOT2), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ls ' + R_P + ' a0 a1 x2 x3 spa c1 c2 lim liml');
      }, wait: 4400 },
      { line: N1.at('trade'), say: '余裕を長くすると機体の時間が無駄になり、予備機はほとんどの日は何も稼ぎません。それでも航空会社が両方に払うのは、広がる遅延のほうが高くつくからです。ホテル、乗り継ぎ失敗、乗員、そして信頼です。', run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ls ' + R_P + ' a0 a1 x2 x3 c1 c2 lim liml moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Overbooking ======================= */
  var N2 = notes('ta-overbooking', [
    ['h', '# 予約しても来ない旅客がいる'],
    ['ns', '搭乗率（ショーアップ率）94%：180予約 → 約169人'],
    ['spoil', '空席1つで運賃1人分（¥16,400）を失う'],
    ['db', '搭乗拒否はもっと高い（ここでは ¥40,000）'],
    ['b1', ''],
    ['h2', '# 予約上限を選ぶ'],
    ['tbl', '期待コスト = 空席数 × 運賃 + 拒否人数 × コスト'],
    ['best', '勝つのは期待コストが最小の上限。リスクゼロではない'],
    ['b2', ''],
    ['h3', '# ルールと公平さ'],
    ['vol', 'まず条件を示して自発的な協力者を募る'],
    ['law', 'EU：法律で補償額が決まっている · 日本：各社のルール'],
    ['move', '搭乗拒否のコストが上がると最適な上限は下がる']
  ]);
  var O_CAP = 180, O_SHOW = 0.94, O_FARE = 16400, O_DB = 40000, O_DB2 = 80000;
  var O_N = [180, 184, 188, 190, 192, 196];
  var oStats = function (n) {
    var q = 1 - O_SHOW, pr = Math.pow(q, n), e = 0, d = 0, pd = 0;
    for (var k = 0; k <= n; k++) {
      if (k > 0) pr = pr * (n - k + 1) / k * O_SHOW / q;
      if (k < O_CAP) e += pr * (O_CAP - k);
      if (k > O_CAP) { d += pr * (k - O_CAP); pd += pr; }
    }
    return { e: e, d: d, pd: pd };
  };
  var O_ST = O_N.map(oStats);
  var oCost = function (s, db) { return Math.round(O_FARE * s.e + db * s.d); };
  var O_C = O_ST.map(function (s) { return oCost(s, O_DB); }), O_C2 = O_ST.map(function (s) { return oCost(s, O_DB2); });
  var oBest = function (c) { var b = 0; c.forEach(function (v, k) { if (v < c[b]) b = k; }); return b; };
  var O_B = oBest(O_C), O_B2 = oBest(O_C2);
  if (O_C.join() !== '177120,115739,66394,61920,80444,180159' || O_N[O_B] !== 190 || O_N[O_B2] !== 188 || O_C2[O_B2] !== 75331 ||
      O_ST[0].e.toFixed(1) !== '10.8' || (100 * O_ST[O_B].pd).toFixed(1) !== '29.1' || Math.round(O_CAP * O_SHOW) !== 169) throw new Error('ta-overbooking: data drifted');
  var ko = kit('o');
  var O_COLS = ['予約上限', '空席', '拒否', '期待コスト'];
  var oRow = function (cells, b) { return '<div class="tvl-orow' + (b ? ' tvl-oh' : '') + '">' + cells.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div>'; };
  var O_PX = 250 / 182000;
  var oHtml = ko.box('hdr', 20, 56, oRow(O_COLS, 1), { w: 440, cls: 'tvl-otab' });
  O_N.forEach(function (n, k) {
    oHtml += ko.box('r' + k, 20, 86 + 34 * k, oRow([n, O_ST[k].e.toFixed(1), O_ST[k].d.toFixed(2), yen(O_C[k])]), { w: 440, cls: 'tvl-otab card gray' });
    oHtml += ko.box('b' + k, 480, 92 + 34 * k, yen(O_C[k]), { w: Math.round(O_C[k] * O_PX), h: 22, cls: 'tvl-bar ' + (k === O_B ? 'green' : 'gray') });
  });
  var O_R = 'r1 r2 r3 r4 r5', O_BS = 'b0 b1 b2 b3 b4 b5';
  S.push({
    level: 'adv', id: 'ta-overbooking', title: 'オーバーブッキング、ノーショーと旅客の権利', pillar: '規制とリスク', file: 'overbooking.md',
    tag: '来ない旅客がいるため、航空会社は座席数より多く販売します。その上限は、ルールを伴う<b>値段のついたリスク</b>です。',
    code: N2.code,
    html:
      ko.box('ttl', 20, 16, f('ZZ 101 · {0} 席 · ショーアップ率 {1}% · 運賃 {2} · 搭乗拒否 {3}', O_CAP, Math.round(100 * O_SHOW), yen(O_FARE), yen(O_DB)), { w: 760, cls: 'tvl-tag blue' }) +
      oHtml +
      ko.box('bh', 480, 60, '1便あたりの期待コスト', { w: 300, cls: 'tvl-cap' }) +
      ko.box('risk', 480, 300, f('{0} では、誰かが搭乗拒否になる確率が <b>{1}%</b>', O_N[O_B], (100 * O_ST[O_B].pd).toFixed(1)), { w: 300, cls: 'tvl-tag amber' }) +
      ko.box('vol', 20, 292, hd('まず協力者を募る') + li('ゲートで「後の便に変更してバウチャーを受け取りませんか？」') + li('それでも足りないときだけ、明確なルールで搭乗をお断り'), { w: 440, cls: 'card purple tvl-card' }) +
      ko.box('law', 20, 292, hd('ルールは市場ごとに違う') + li('<b>EU</b>：法律で補償額が決まっている（距離により €250、€400、€600）') + li('<b>日本</b>：EUのような法律はなく、各社の運送約款による'), { w: 760, cls: 'card gray tvl-card' }) +
      ko.box('mv', 480, 300, f('搭乗拒否 {0} なら、最適な上限は <b>{1}</b> に下がる', yen(O_DB2), O_N[O_B2]), { w: 300, cls: 'tvl-tag red' }) +
      ko.moral('オーバーブッキングは値段のついたリスク：モデル化し、協力者を募り、ルールを守る', 410),
    steps: [
      { line: N2.at('h', 'ns'), say: f('Hoshi Air の実績では、予約した旅客の<b>{0}%</b>が来ます。ちょうど {1} 席だけ売ると、来るのは約<b>{2}</b>人で、平均 {3} 席が空席のまま飛びます。', Math.round(100 * O_SHOW), O_CAP, Math.round(O_CAP * O_SHOW), O_ST[0].e.toFixed(1)), run: function (a) {
        ko.paint(a, 'ttl hdr r0'); ko.mark(a, 'r0 ' + O_R, '', 'tvl-on');
      }, wait: 4200 },
      { line: N2.at('spoil'), say: f('空席1つにつき {0} の運賃を失います。オーバーブッキングしない場合の期待コストは {1} × {0} = 1便あたり<b>{2}</b>です。', yen(O_FARE), O_ST[0].e.toFixed(1), yen(O_C[0])), run: function (a) {
        ko.paint(a, 'ttl hdr r0'); ko.mark(a, 'r0 ' + O_R, 'r0', 'tvl-on');
      }, wait: 4000 },
      { line: N2.at('db'), say: f('そこで航空会社は座席数より多くの予約を受けます。{0} 人を超えて来ると、誰かが<b>搭乗拒否</b>になります。補償、振替、お詫びで、ここでは1人あたり<b>{1}</b>です。', O_CAP, yen(O_DB)), run: function (a) {
        ko.paint(a, 'ttl hdr r0'); ko.mark(a, 'r0 ' + O_R, '', 'tvl-on');
      }, wait: 4000 },
      { line: N2.at('h2', 'tbl'), say: '予約上限ごとの空席と拒否人数の期待値は、94%のショーアップ率（二項モデル）から求まります。予約が増えるほど空席は減り、拒否は増えます。', run: function (a) {
        ko.paint(a, 'ttl hdr r0 ' + O_R); ko.mark(a, 'r0 ' + O_R, '', 'tvl-on');
      }, wait: 4400 },
      { line: N2.at('best'), say: f('両方のコストを足すと、最も安い上限は<b>{0}</b>で1便あたり<b>{1}</b>。オーバーブッキングしない場合の約3分の1です。', O_N[O_B], yen(O_C[O_B])), run: function (a) {
        ko.paint(a, 'ttl hdr bh r0 ' + O_R + ' ' + O_BS); ko.mark(a, 'r0 ' + O_R, 'r' + O_B, 'tvl-on');
      }, wait: 4200 },
      { line: N2.at('best'), say: f('最適な上限でもリスクはゼロではありません。{0} では少なくとも1人が拒否される確率が<b>{1}%</b>あります。モデルが最小にするのは平均で、最悪の日ではありません。', O_N[O_B], (100 * O_ST[O_B].pd).toFixed(1)), run: function (a) {
        ko.paint(a, 'ttl hdr bh r0 ' + O_R + ' ' + O_BS + ' risk'); ko.mark(a, 'r0 ' + O_R, 'r' + O_B, 'tvl-on');
      }, wait: 4200 },
      { line: N2.at('h3', 'vol'), say: '満席を超えた便では、ゲートがまず条件（バウチャー、マイル、後の便）を示して<b>協力者</b>を募ります。ほとんどはここで解決し、誰も無理に降ろされません。', run: function (a) {
        ko.paint(a, 'ttl hdr r0 ' + O_R + ' vol risk'); ko.mark(a, 'r0 ' + O_R, 'r' + O_B, 'tvl-on');
      }, wait: 4200 },
      { line: N2.at('law'), say: 'ルールは違います。<b>EU</b>では規則が距離に応じた定額の補償を定めています。<b>日本</b>にはEUのような法律がなく、各社の運送約款と協力者制度が適用されます。', run: function (a) {
        ko.paint(a, 'ttl hdr r0 ' + O_R + ' law'); ko.mark(a, 'r0 ' + O_R, 'r' + O_B, 'tvl-on');
      }, wait: 4400 },
      { line: N2.at('move'), say: f('法律が厳しくなったり評判へのリスクが大きくなったりすると、拒否1件のコストが上がります。{0} なら最適な上限は<b>{1}</b>に下がります。モデルは方針を数字に変えます。', yen(O_DB2), O_N[O_B2]), run: function (a) {
        ko.paint(a, 'ttl hdr bh r0 ' + O_R + ' ' + O_BS + ' vol mv moral'); ko.mark(a, 'r0 ' + O_R, 'r' + O_B2, 'tvl-on');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Digital and AI: offers and orders ======================= */
  var N3 = notes('ta-ai-offers', [
    ['h', '# 届け出運賃からオファーへ'],
    ['old', '従来：運賃は事前に届け出、付帯サービスは別売り'],
    ['offer', '新方式：航空会社がリクエストごとにバンドルを組む（NDC）'],
    ['order', 'PNR + 航空券 + EMD の代わりに1つのオーダー（IATA ONE Order）'],
    ['b1', ''],
    ['h2', '# AIが役立つところ'],
    ['fc', 'レベニューマネジメントのための需要予測'],
    ['rank', 'パーソナライズしたオファーを対照群と比べて検証'],
    ['ops', 'イレギュラー時の振替、チャットアシスタント、予知保全'],
    ['b2', ''],
    ['h3', '# ガードレール'],
    ['guard', '総額表示、センシティブなデータは使わない、個人情報保護法（APPI、GDPR）'],
    ['human', '安全は人が判断し、モデルはドリフトを監視する']
  ]);
  var D_BUN = [['ライト', 14000, '座席のみ · 受託手荷物なし', 'gray'], ['スタンダード', 16500, '手荷物 + 座席指定', 'blue'], ['フレックス', 23000, '手荷物 + 座席 + 変更無料', 'purple']];
  var D_OLD = [['運賃 K', 17000], ['受託手荷物', 2000], ['座席指定', 1000]];
  var D_V = 10000, D_FARE = 15000, D_A = { conv: 0.030, anc: 900 }, D_B = { conv: 0.033, anc: 1050 };
  var dRev = function (g) { return Math.round(D_V * g.conv) * (D_FARE + g.anc); };
  var D_RA = dRev(D_A), D_RB = dRev(D_B), D_UP = (100 * (D_RB / D_RA - 1)).toFixed(1);
  if (D_RA !== 4770000 || D_RB !== 5296500 || D_UP !== '11.0' || sum(D_OLD.map(function (r) { return r[1]; })) !== 20000) throw new Error('ta-ai-offers: data drifted');
  var kd = kit('d');
  var dHtml = D_BUN.map(function (b, k) {
    return kd.box('u' + k, 20 + 180 * k, 20, hd(b[0]) + '<div class="tvl-kv">' + yen(b[1]) + '</div><div class="tvl-kf">' + b[2] + '</div>', { w: 168, style: 'min-height:104px', cls: 'card ' + b[3] + ' tvl-card tvl-tile' });
  }).join('');
  var D_AI = [['fc', '📈', '需要予測', 'レベニューマネジメント'], ['rk', '🎯', 'オファーの順位付け', 'どのバンドルを先に見せるか'], ['dis', '🔁', 'イレギュラー時の振替', '行列の前に選択肢を提示'], ['mx', '🔧', '予知保全', 'センサーデータ → 点検']];
  dHtml += D_AI.map(function (x, k) { return kd.box(x[0], 570, 20 + 60 * k, '<b>' + x[1] + ' ' + x[2] + '</b><small>' + x[3] + '</small>', { w: 210, h: 52, cls: 'tvl-node green' }); }).join('');
  var D_ALLAI = 'fc rk dis mx', D_U = 'u0 u1 u2';
  S.push({
    level: 'adv', id: 'ta-ai-offers', title: 'デジタルとAI：運賃からオファーへ', pillar: 'デジタルとAI', file: 'ai-offers.md',
    tag: '航空会社は<b>届け出運賃</b>から<b>オファーとオーダー</b>へ移りつつあり、明確なガードレールの中でAIが選び、値付けします。',
    code: N3.code,
    html: dHtml +
      kd.box('old', 20, 20, hd('従来の方法：運賃は1つ、付帯は後から') + D_OLD.map(function (r) { return fld(r[0], yen(r[1])); }).join(''), { w: 528, cls: 'card gray tvl-card' }) +
      kd.box('ord', 20, 134, hd('1つのオーダー記録') + li('PNR + 電子航空券 + EMD を置き換える') + li('すべての商品と支払いを1か所に'), { w: 528, cls: 'card blue tvl-card' }) +
      kd.box('ab', 20, 134, hd(f('A/Bテスト · 訪問者 {0} 人あたりの収入', num(D_V))) +
        fld(f('対照群：購入 {0}% · 付帯 {1}', (100 * D_A.conv).toFixed(1), yen(D_A.anc)), yen(D_RA)) +
        fld(f('AI順位付け：購入 {0}% · 付帯 {1}', (100 * D_B.conv).toFixed(1), yen(D_B.anc)), yen(D_RB)) +
        fld('<b>増加率</b>', '+' + D_UP + '%'), { w: 528, cls: 'card green tvl-card' }) +
      kd.box('grd', 20, 276, hd('ガードレール') + li('総額を表示し、センシティブな個人データで値付けしない') + li('個人情報保護法に従う：日本は APPI、EU は GDPR') + li('整備の判断は有資格の整備士が承認し、モデルのドリフトを監視'), { w: 760, cls: 'card red tvl-card' }) +
      kd.box('drift', 570, 270, '急なショック（パンデミック）は過去データに基づく予測を壊す', { w: 210, cls: 'tvl-tag amber' }) +
      kd.moral('AIはオファーを選んで値付けし、何を使ってよいかはルールが決める', 414),
    steps: [
      { line: N3.at('h', 'old'), say: f('従来の方法では、運賃は運賃配信機関に<b>事前に届け出</b>られ、誰にも同じように表示されます。手荷物や座席は後から売られ、旅行会社の画面では見えないことも多くあります。ここでの合計：{0}。', yen(20000)), run: function (a) {
        kd.paint(a, 'old');
      }, wait: 4200 },
      { line: N3.at('offer'), say: '<b>NDC</b>では、航空会社がリクエストごとに<b>オファー</b>を組みます。ライト、スタンダード、フレックスなどのバンドルを、写真や座席表付きで、自社サイトにも旅行会社にも同じように届けます。', run: function (a) {
        kd.paint(a, D_U); kd.mark(a, D_U, 'u1', 'tvl-on');
      }, wait: 4200 },
      { line: N3.at('order'), say: 'IATAの<b>ONE Order</b>の考え方はさらに進んでいます。1つの<b>オーダー</b>記録がすべての商品と支払いを持ち、別々のPNR、電子航空券、EMDを置き換えます。', run: function (a) {
        kd.paint(a, D_U + ' ord'); kd.mark(a, D_U, '', 'tvl-on');
      }, wait: 4200 },
      { line: N3.at('h2', 'fc'), say: 'AIの活用例1：<b>需要予測</b>。レベニューマネジメントシステムは便とクラスごとの予約を予測し、運賃のレッスンで見た上限を決めます。', run: function (a) {
        kd.paint(a, D_U + ' ord fc'); kd.mark(a, D_U, '', 'tvl-on'); kd.mark(a, D_ALLAI, 'fc', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('rank'), say: f('活用例2：<b>オファーの順位付け</b>。モデルがどのバンドルを先に見せるかを選びます。対照群と比べて購入する人と付帯を足す人が増え、訪問者 {0} 人あたりの収入が<b>{1}%</b>増えます。', num(D_V), D_UP), run: function (a) {
        kd.paint(a, D_U + ' ab fc rk'); kd.mark(a, D_U, 'u1', 'tvl-on'); kd.mark(a, D_ALLAI, 'rk', 'tvl-on');
      }, wait: 4400 },
      { line: N3.at('ops'), say: '活用例3と4：<b>イレギュラー時の振替</b>は旅客が列に並ぶ前にアプリで新しい便を提示し、<b>予知保全</b>はセンサーデータから故障前の部品を見つけます。', run: function (a) {
        kd.paint(a, D_U + ' ab ' + D_ALLAI); kd.mark(a, D_U, '', 'tvl-on'); kd.mark(a, D_ALLAI, 'dis mx', 'tvl-on');
      }, wait: 4400 },
      { line: N3.at('h3', 'guard'), say: 'まずガードレールです。<b>総額</b>を表示し、センシティブな個人データで値付けせず、日本の<b>APPI</b>やEUの<b>GDPR</b>などの個人情報保護法に従います。', run: function (a) {
        kd.paint(a, D_U + ' ab ' + D_ALLAI + ' grd'); kd.mark(a, D_U, '', 'tvl-on'); kd.mark(a, D_ALLAI, '', 'tvl-on');
      }, wait: 4400 },
      { line: N3.at('human'), say: '過去データで学習したモデルは、世の中が変わると外れます。パンデミックでほとんどの需要予測が崩れました。<b>ドリフト</b>を監視し、代替手段を用意し、安全の判断は有資格者に任せます。', run: function (a) {
        kd.paint(a, D_U + ' ab fc rk dis drift'); kd.mark(a, D_U, '', 'tvl-on'); kd.mark(a, D_ALLAI, 'fc', 'tvl-on');
      }, wait: 4400 },
      { line: N3.at('offer', 'human'), say: 'つまりAIは<b>オファーの選択と値付け</b>やイレギュラー対応の強い味方ですが、どのデータを使ってよいか、誰が承認するかは航空会社のルールが決めます。', run: function (a) {
        kd.paint(a, D_U + ' ab ' + D_ALLAI + ' grd moral'); kd.mark(a, D_U, '', 'tvl-on'); kd.mark(a, D_ALLAI, '', 'tvl-on');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ta-irops': {
      facts: [['IROPS', 'イレギュラー運航：遅延、ダイバート、欠航'], ['ターンアラウンド', '到着から次の出発までの地上時間'], ['玉突き遅延', '前の便の遅れが原因の遅延（リアクショナリー遅延）'], ['OCC', 'オペレーション・コントロール・センター：機材入れ替え、欠航、乗員変更を決める'], ['乗員の勤務上限', 'パイロットと客室乗務員の法定の最大勤務時間']],
      pitfalls: ['最初の便だけ直して、残りのローテーションを見ない。', '乗員がゲートで勤務上限に達するまで上限を忘れている。', '遅延コストを測らずに、機体の稼働を上げるため余裕を削る。'],
      uses: ['悪天候の日、OCCチームはローテーションを何度も組み直す。', 'スケジュール担当は遅延実績からブロックタイムと折り返しの余裕を決める。', 'リカバリーツールは総コストが最小になる入れ替えや欠航を提案する。'],
      interview: [{ q: '遅延中に航空会社がわざと往復1組を欠航にするのはなぜですか？', a: '往復1組を欠航にすると、機体が先回りして定刻に戻れるので、その日の残りの便と乗員の勤務上限を守れます。後の便がすべて遅れるより、影響を受ける旅客は全体として少なくなります。' }]
    },
    'ta-overbooking': {
      facts: [['ノーショー', '予約したのに搭乗しない旅客'], ['予約許容数（オーソライゼーションレベル）', '座席数を超えて何件まで予約を受けるか'], ['スポイレージ', '需要があったのに空席のまま飛んだ座席'], ['搭乗拒否', '満席のため確定済みの旅客の搭乗を断ること'], ['EU261', '搭乗拒否、欠航、長時間遅延の補償に関するEU規則']],
      pitfalls: ['どの路線、曜日、運賃クラスにも同じショーアップ率を使う。', '平均だけを最適化し、最悪の日を無視する。', '協力者を募る前に搭乗を断る。'],
      uses: ['レベニューマネジメントシステムは便ごとのオーバーブッキング上限を自動で設定する。', 'ゲート係員は満席超過の便で協力者への提案を行う。', '法務チームは就航するすべての市場の旅客の権利のルールを整理する。'],
      interview: [{ q: '悪い評判を避けるため、オーバーブッキングをやめればよいのでは？', a: 'そうするとノーショーによる空席が大きく確実な損失になり、それを補うために運賃が上がります。適切な上限のモデル、協力者への提案、公平なルールで、両方のコストを低く保てます。' }]
    },
    'ta-ai-offers': {
      facts: [['オファー', '1つのリクエストのために組んだ価格付きのバンドル'], ['オーダー', '購入と支払いのすべてを持つ1つの記録'], ['ONE Order', 'PNR、電子航空券、EMDをオーダーに置き換えるIATAのプログラム'], ['A/Bテスト', '変更を対照群と比べる'], ['モデルのドリフト', '世の中が変わったためにモデルの精度が落ちること']],
      pitfalls: ['顧客に不公平と見られる、またはセンシティブなデータを使う個別価格。', '対照群なしで効果を主張する。', 'ショックの後に予測を確かめずに信じる。'],
      uses: ['航空会社は自社サイトでバンドルや順位付けをテストしている。', 'レベニューマネジメントは機械学習による予測を使っている。', 'チャットアシスタントやアプリがイレギュラー時に旅客を振り替える。'],
      interview: [{ q: 'ベンダーが「AI価格設定で収入が15%増えた」と言っています。何を確認しますか？', a: 'どの対照群と比べたのか、期間と路線は？搭乗率とイールドのどちらが動いたのか、苦情はどうなったか？どのデータを使い、それは個人情報保護法の下で許されているか？' }]
    }
  });
})();
