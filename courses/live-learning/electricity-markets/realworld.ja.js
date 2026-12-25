/* Electricity Markets & Retail track: Real-world lessons (level 'pro'):
 * an incident (a winter price spike), a client project (replacing a billing system) and the Japan market map.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; notes lines are found by key (N.at('k')).
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples; prices are example prices. Japan facts are structural.
 * Every class and id starts with telectricit- (kit in core.css, this level in realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telectricit-';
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
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('electricity-markets ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var S = [];

  /* ======================= 1. Incident: a winter price spike ======================= */
  (function () {
    var p = P + 'r1-', ids = mk(p);
    var PX = [15, 13, 12, 40, 90, 120, 60, 22];       /* daily average spot ¥/kWh over eight days (fictional replay) */
    var PLAN = 14, DAYMWH = 200, HR = 0.75, MARGIN_M = 10;
    var OPEN = DAYMWH * (1 - HR);
    var EXC = PX.map(function (x) { return x - PLAN; });
    var SUMX = sum(EXC);
    var HEDGED = OPEN * 1000 * SUMX / 1e6, UNHEDGED = DAYMWH * 1000 * SUMX / 1e6;
    var PEAK = Math.max.apply(null, PX);
    if (OPEN !== 50 || SUMX !== 260 || HEDGED !== 13 || UNHEDGED !== 52 || PEAK !== 120 || MARGIN_M !== 10) throw new Error('em-spike-case: data');

    var BASE = 340, K = 1.6, GX = function (d) { return 34 + 54 * d; };
    var B = PX.map(function (x, d) { return p + 'b' + d; }), V = PX.map(function (x, d) { return p + 'v' + d; });
    var OPT = ['A · すぐに値上げ', 'B · 翌月分の先渡を買い増す', 'C · 新規申込みを止める', 'D · 顧客に節電を依頼し、早めに知らせる'];
    var OR = OPT.map(function (o, k) { return p + 'o' + k; });
    var ALL = ids('ctx axl pl tot pos cost opt les moral').concat(B, V);
    var html = svg(tf('<path id="{0}axis" class="{1}axis" d="M 24 340 L 466 340"></path>', p, P) +
      tf('<path id="{0}pl" class="{1}grid" d="M 24 {2} L 466 {2}"></path>', p, P, BASE - K * PLAN));
    html += chip(p + 'ctx', 14, 14, 772, '1月 · 寒波 · 燃料の供給がひっ迫 · 架空の再現', 'gray');
    html += chip(p + 'tot', 24, 58, 440, '8日間：75%ヘッジで+¥13.0M · ヘッジなしなら+¥52M', 'red');
    PX.forEach(function (x, d) {
      var h = Math.round(K * x);
      html += I(B[d], GX(d), BASE - h, '', { w: 38, h: h, cls: P + 'blk ' + (x > 30 ? 'red' : 'blue') + ' hidden' });
      html += I(V[d], GX(d) - 8, BASE - h - 18, '¥' + x, { w: 54, cls: P + 'lbl ' + P + 'c ' + p + 'v hidden' });
    });
    html += I(p + 'axl', GX(0) - 8, 346, PX.map(function (x, d) {
      return tf('<span class="{0}lbl" style="position:absolute;left:{1}px;width:54px;text-align:center">D{2}</span>', P, 54 * d, d + 1);
    }).join(''), { w: 440, cls: 'hidden' });
    html += box(p + 'pos', 486, 58, 300, hd('ほしぞら電気のポジション') + field('冬の需要', '1日200 MWh') + field('¥14でヘッジ', '75%') +
      field('スポットにさらす量', '1日50 MWh'), 'blue');
    html += box(p + 'cost', 486, 200, 300, hd('¥14と比べた追加費用') + field('オープン50 MWh × (スポット − 14)', '+¥13.0M') + field('まったくヘッジしなければ', '+¥52M') +
      '<small>通常の月の利益：¥10M</small>', 'red');
    html += I(p + 'opt', 486, 58, hd('5日目の選択肢') + OPT.map(function (o, k) {
      return tf('<div id="{0}" class="{1}row gray"><i class="{1}sw"></i><b>', OR[k], P) + o + '</b></div>';
    }).join(''), { w: 300, cls: 'card amber ' + P + 'box hidden' });
    html += box(p + 'les', 486, 236, 300, hd('嵐が過ぎた後') + '<small>¥100超でストレステスト · オープンな割合に上限 · 手元資金と融資枠を確保 · 市場連動プランを分かりやすく説明</small>', 'green');
    html += moral(p + 'moral', 'まず最悪の週を生き延び、成長はその次です。');

    var N = notes('em-spike-case', [
      ['h1', '# インシデント：冬の価格高騰（架空の再現）'],
      ['cx', '1月、寒波と燃料の供給ひっ迫'],
      ['ps', '冬の需要は1日200 MWh、75%を¥14でヘッジ'],
      ['op', 'スポットにさらす量：1日50 MWh'],
      ['b1', ''],
      ['h2', '# スポット価格の日平均（¥/kWh）'],
      ['px', 'D1–D8: 15 13 12 40 90 120 60 22'],
      ['ex', '追加費用 = 50 MWh × (スポット − 14) = +¥13.0M'],
      ['un', 'ヘッジなし：200 MWh × (スポット − 14) = +¥52M'],
      ['cs', '市場への支払いは数日以内、顧客の支払いは翌月'],
      ['b2', ''],
      ['h3', '# 5日目の選択肢'],
      ['oa', 'A：すぐに値上げ → 契約上の通知が必要、信頼が下がる'],
      ['ob', 'B：翌月分の先渡を買い増す → リスクに上限'],
      ['oc', 'C：新規申込みを止める → オープンな量が増えない'],
      ['od', 'D：顧客に節電を依頼し、早めに説明'],
      ['b3', ''],
      ['h4', '# その後'],
      ['l1', '¥100超でストレステスト、オープンな割合に上限'],
      ['l2', '手元資金と融資枠、分かりやすい料金の条件'],
      ['tk', 'まとめ：まず最悪の週を生き延びる']
    ]);
    var st = function (a, nd, on, hl, bad) {
      paint(a, ALL, ids('ctx axl pl ' + on).concat(B.slice(0, nd), V.slice(0, nd)));
      a.show(p + 'axis');
      mark(a, OR, ids(hl || ''), P + 'hl');
      OR.forEach(function (id) { tone(a, id, 'gray'); });
      ids(hl || '').forEach(function (id) { tone(a, id, 'green'); });
      ids(bad || '').forEach(function (id) { tone(a, id, 'red'); });
    };

    S.push({
      level: 'pro', id: 'em-spike-case', title: 'インシデント：冬の価格高騰', pillar: 'インシデント', file: 'price-spike.md',
      tag: '寒い週には卸価格が何倍にも跳ね上がることがあります。実務の再現で、小売事業者にいくらかかるか、なぜ資金が足りなくなるか、5日目に何を決めるかを見ます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'cx', 'ps', 'op'), say: '1月。ほしぞら電気の顧客は<b>1日200 MWh</b>を必要とします。75%を¥14でヘッジしたので、<b>1日50 MWh</b>はスポット価格で買います。',
          run: function (a) { st(a, 3, 'pos'); }, wait: 4400 },
        { line: N.at('h2', 'px'), say: '寒波が来て、燃料の在庫が減ります。4日目に日平均が<b>¥40</b>に跳ね上がります。',
          run: function (a) { st(a, 4, 'pos'); a.flash(B[3]); }, wait: 4000 },
        { line: N.at('px'), say: '5日目と6日目は<b>¥90と¥120</b>に達します。大げさな話ではありません。2021年1月には、JEPXの一部のコマで1kWhあたり¥200を超えました。',
          run: function (a) { st(a, 6, 'pos'); a.flash(B[5]); }, wait: 4800 },
        { line: N.at('ex', 'un'), say: 'オープンな1MWhごとに (スポット − 14) の追加費用がかかります。8日間で<b>+¥13.0M</b>、通常の1か月の利益を超えます。ヘッジなしなら<b>+¥52M</b>でした。',
          run: function (a) { st(a, 8, 'pos cost'); a.flash(p + 'cost'); }, wait: 4800 },
        { line: N.at('cs'), say: 'さらに悪いことに、これは<b>資金繰り</b>の問題です。市場とインバランスの支払いは数日以内に来るのに、顧客が1月分を払うのは2月です。',
          run: function (a) { st(a, 8, 'pos cost tot'); a.flash(p + 'tot'); }, wait: 4400 },
        { line: N.at('h3', 'oa', 'ob', 'oc', 'od'), say: '5日目、危機対応チームが選択肢を並べます。どれにも代償があります。お金か、顧客か、信頼か。',
          run: function (a) { st(a, 8, 'tot opt'); }, wait: 4200 },
        { line: N.at('ob', 'oc', 'od'), say: 'チームは<b>B、C、D</b>を選びます。翌月のリスクに上限をかけ、オープンな量を増やさず、顧客に節電を頼みます。<b>A</b>は却下です。固定契約には通知が必要で、突然の値上げは信頼を壊します。',
          run: function (a) { st(a, 8, 'tot opt', 'o1 o2 o3', 'o0'); }, wait: 5000 },
        { line: N.at('h4', 'l1', 'l2'), say: 'その後、取締役会は新しいルールを決めます。<b>¥100超</b>でのストレステスト、オープンな割合の上限、手元資金と融資枠の確保、そして市場連動プランの分かりやすい説明です。',
          run: function (a) { st(a, 8, 'tot opt les', 'o1 o2 o3', 'o0'); a.flash(p + 'les'); }, wait: 4800 },
        { line: N.at('tk'), say: '小売事業者が普通の月に倒れることはまれです。倒れるのは最悪の週なので、まずそれに備えましょう。',
          run: function (a) { st(a, 8, 'tot opt les moral', 'o1 o2 o3', 'o0'); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. Client project: replacing a billing system ======================= */
  (function () {
    var p = P + 'r2-', ids = mk(p);
    var BILLS = 120000;
    var ROUNDS = [1800, 240, 12];
    var CAUSE = [['端数処理：行ごとか合計か', 1100], ['月の途中での段階の境', 500], ['燃料費調整：別の月の単価', 200]];
    var PCT = ROUNDS.map(function (n) { return Math.round(10000 * n / BILLS) / 100; });
    if (sum(CAUSE.map(function (c) { return c[1]; })) !== ROUNDS[0] || PCT.join() !== '1.5,0.2,0.01') throw new Error('em-billing-case: data');

    var PH = ['調査', '設計', '移行', '並行運用', '切り替え'];
    var PI = PH.map(function (x, k) { return p + 'p' + k; });
    var RB = ROUNDS.map(function (n, k) { return p + 'r' + k; });
    var CB = CAUSE.map(function (c, k) { return p + 'c' + k; });
    var ALL = ids('ctx mig cz gl moral').concat(PI, RB);
    var html = box(p + 'ctx', 14, 14, 772, hd('顧客企業：くもい電気（架空） · 120,000件') + '<small>旧料金計算パッケージのサポートが終了。新プランの追加に何か月もかかる</small>', 'gray');
    PH.forEach(function (x, k) {
      html += I(PI[k], 14 + 156 * k, 88, x, { w: 148, cls: P + 'chip gray hidden' });
    });
    html += box(p + 'mig', 14, 136, 360, hd('移行リハーサル') + field('契約', '120,000 = 120,000') + field('供給地点特定番号', 'all matched'), 'blue');
    ROUNDS.forEach(function (n, k) {
      html += I(RB[k], 14, 136 + 72 * k, tf('<div class="{0}row" style="margin:0"><b>', P) + '並行運用 ' + (k + 1) + tf('</b><span>{0} · {1}%</span></div>', fmt(n), PCT[k]) +
        tf('<span class="{0}hbar" style="--c:var(--{1})"><i style="--v:{2}"></i></span>', P, k === 2 ? 'green' : 'red', Math.max(1, Math.round(100 * n / ROUNDS[0]))), { w: 360, cls: 'card ' + (k === 2 ? 'green' : 'red') + ' ' + P + 'box hidden' });
    });
    html += I(p + 'cz', 394, 136, hd('1回目：1,800件が違う理由') + CAUSE.map(function (c, k) {
      return tf('<div id="{0}" class="{1}row amber"><i class="{1}sw"></i><b>', CB[k], P) + c[0] + tf('</b><span>{0}</span></div>', fmt(c[1]));
    }).join(''), { w: 392, cls: 'card amber ' + P + 'box hidden' });
    html += box(p + 'gl', 394, 270, 392, hd('本番稼働の判定基準') + '<small>説明のつかない違い0件 · 問題のない3サイクル · 切り戻しリハーサル済み · コールセンターに説明済み</small>', 'green');
    html += moral(p + 'moral', '顧客の目に触れる前に、新システムを請求1件ずつ証明しましょう。');

    var N = notes('em-billing-case', [
      ['h1', '# 顧客プロジェクト：くもい電気の新料金計算'],
      ['cx', '顧客120,000件、旧パッケージはサポート終了'],
      ['ph', '調査 → 設計 → 移行 → 並行運用 → 切り替え'],
      ['mg', '移行リハーサル：件数と供給地点特定番号が一致'],
      ['b1', ''],
      ['h2', '# 並行運用：同じメーターデータを両システムに'],
      ['r1', '1回目：1,800件が不一致（1.5%）'],
      ['c1', '  1,100件 端数処理：行ごとか合計か'],
      ['c2', '  500件 月の途中の段階の境（入居、切替）'],
      ['c3', '  200件 燃料費調整を別の月から取得'],
      ['r2', '2回目：240件（0.2%） · 3回目：12件、すべて説明済み'],
      ['b2', ''],
      ['h3', '# 本番稼働の判定基準'],
      ['gl', '説明のつかない違い0件、問題のない3サイクル'],
      ['rb', '切り戻しリハーサル済み、コールセンターに説明済み'],
      ['b3', ''],
      ['tk', 'まとめ：顧客の目に触れる前に請求1件ずつ証明する']
    ]);
    var st = function (a, nph, on, hl) {
      paint(a, ALL, ids('ctx ' + on).concat(PI.slice(0, nph)));
      mark(a, PI.concat(CB), ids(hl || ''), P + 'hl');
    };

    S.push({
      level: 'pro', id: 'em-billing-case', title: '顧客プロジェクト：料金計算システムの入れ替え', pillar: '顧客プロジェクト', file: 'billing-project.md',
      tag: '小売事業者の料金計算システムは、毎月すべての顧客に関わります。入れ替えが成功するのは、<b>並行運用</b>で新しい請求が古い請求と一致するか、違いが説明できると証明されたときです。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'cx'), say: '顧客企業の<b>くもい電気</b>は、サポートが終わるパッケージで120,000件の顧客に請求しています。新しいプランを追加するのに何か月もかかります。',
          run: function (a) { st(a, 0, ''); }, wait: 4000 },
        { line: N.at('ph'), say: '計画は五つのフェーズです。いちばんリスクが高いのは作ることではなく、正しさを証明すること、つまり<b>並行運用</b>です。',
          run: function (a) { st(a, 5, '', 'p3'); }, wait: 4000 },
        { line: N.at('mg'), say: 'まず、すべての契約と22桁の供給地点特定番号が新システムに入り、件数が一致するまで<b>データ移行</b>のリハーサルを繰り返します。',
          run: function (a) { st(a, 5, 'mig', 'p2'); }, wait: 4400 },
        { line: N.at('h2', 'r1'), say: '次に1か月分のメーターデータを<b>両方のシステム</b>に流し、すべての請求を比べます。1回目は<b>1,800件</b>、1.5%が一致しません。',
          run: function (a) { st(a, 5, 'r0', 'p3'); a.flash(RB[0]); }, wait: 4400 },
        { line: N.at('c1'), say: '最大の原因は、旧システムが行ごとに円未満を丸め、新システムは合計だけを丸めていたことです。1,100件が¥1か¥2違い、どちらのルールが正しいかを仕様で決める必要があります。',
          run: function (a) { st(a, 5, 'r0 cz', 'c0'); }, wait: 4800 },
        { line: N.at('c2', 'c3'), say: '次に、段階の境が日割りされていなかった<b>月の途中</b>（入居や切替）の500件と、<b>燃料費調整</b>の単価を別の月から取っていた200件です。',
          run: function (a) { st(a, 5, 'r0 cz', 'c1 c2'); }, wait: 4800 },
        { line: N.at('r2'), say: '修正後、2回目の違いは<b>240件</b>、3回目はわずか<b>12件</b>で、すべて説明がつき、いくつかは旧システムのバグでした。',
          run: function (a) { st(a, 5, 'r0 r1 r2 cz', ''); a.flash(RB[2]); }, wait: 4400 },
        { line: N.at('h3', 'gl', 'rb'), say: '<b>本番稼働の判定基準</b>は、説明のつかない違いがゼロ、問題のない3サイクル、切り戻しのリハーサル、コールセンターへの説明です。日本の顧客は1円まで正しい請求を期待します。',
          run: function (a) { st(a, 5, 'r0 r1 r2 cz gl', 'p4'); a.flash(p + 'gl'); }, wait: 4800 },
        { line: N.at('tk'), say: '料金計算のプロジェクトの判定はシンプルで厳しいものです。同じ入力なら同じ請求、そうでなければ理由を文書にします。',
          run: function (a) { st(a, 5, 'r0 r1 r2 cz gl moral', 'p4'); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. The Japan market map ======================= */
  (function () {
    var p = P + 'r3-', ids = mk(p);
    /* [key, name, x, y, hz, example area price ¥/kWh in one midday slot] (0 = not in JEPX) */
    var AR = [
      ['hk', '北海道', 340, 22, 50, 15], ['th', '東北', 340, 84, 50, 15], ['tk', '東京', 340, 146, 50, 15],
      ['hr', '北陸', 226, 104, 60, 11], ['cb', '中部', 226, 166, 60, 11], ['ks', '関西', 112, 166, 60, 11],
      ['cg', '中国', 112, 104, 60, 11], ['sk', '四国', 112, 228, 60, 11], ['ky', '九州', 8, 228, 60, 8],
      ['ok', '沖縄', 14, 312, 60, 0]
    ];
    var SYS = 12;
    var JEPX = AR.filter(function (r) { return r[5] > 0; }).length;
    var EAST = AR.filter(function (r) { return r[4] === 50; }).length;
    if (AR.length !== 10 || JEPX !== 9 || EAST !== 3) throw new Error('em-japan-market: data');
    var AI = AR.map(function (r) { return p + r[0]; });
    var CHK = ['小売事業者として経済産業省に登録', 'JEPXに加入し、バランシンググループを作る', '各送配電事業者と託送契約', '広域機関との接続：計画とスイッチング', 'CIS、料金計算、メーターデータを準備', '日本語の契約書類とサポート'];
    var CR = CHK.map(function (c, k) { return p + 'k' + k; });
    var W = ids('w0');
    var ALL = ids('hz50 hz60 iso jx sp mk chk moral').concat(AI);
    var html = svg(wire(W[0], 'M 334 70 L 334 220', { cls: P + 'wa', marker: 'none' }));
    AR.forEach(function (r, k) {
      html += I(AI[k], r[2], r[3], tf('<b>{0}</b><span id="{1}v"></span>', r[1], AI[k]), { w: 100, cls: P + 'chip ' + p + 'area ' + (r[4] === 50 ? 'blue' : 'amber') + ' hidden' });
    });
    html += I(p + 'hz50', 346, 214, '東 50 Hz', { w: 100, cls: P + 'lbl ' + P + 'c hidden' });
    html += I(p + 'hz60', 222, 214, '西 60 Hz', { w: 100, cls: P + 'lbl ' + P + 'c hidden' });
    html += I(p + 'iso', 126, 314, '本土の系統とつながっていない', { w: 200, cls: P + 'lbl hidden' });
    html += box(p + 'jx', 470, 18, 316, hd('JEPX') + field('前日市場', '入札は10:00締切') + field('時間前市場', '1時間前まで'), 'purple');
    html += box(p + 'sp', 470, 148, 316, hd('昼のあるコマ') + field('システムプライス', '¥' + SYS) + '<small>エリア間の連系線がいっぱい：東¥15、西¥11、九州¥8</small>', 'purple');
    html += box(p + 'mk', 470, 270, 316, hd('その他の市場') + '<small>容量市場 · 非化石価値 · ベースロード · 先物</small>', 'gray');
    html += I(p + 'chk', 470, 18, hd('参入チェックリスト') + CHK.map(function (c, k) {
      return tf('<div id="{0}" class="{1}row green"><i class="{1}sw"></i><b>', CR[k], P) + c + '</b></div>';
    }).join(''), { w: 316, cls: 'card green ' + P + 'box hidden' });
    html += moral(p + 'moral', '10のエリア、二つの周波数、一つの取引所。売る前に地図を知りましょう。');

    var N = notes('em-japan-market', [
      ['h1', '# 日本の市場の地図'],
      ['ar', '10エリア、それぞれに送配電事業者'],
      ['hz', '東は50 Hz、西は60 Hz。変換所でつながる'],
      ['ok', '沖縄は本土の系統とつながっていない'],
      ['b1', ''],
      ['h2', '# JEPX'],
      ['da', '前日市場：48コマ、入札は前日10:00締切'],
      ['id', '時間前市場：コマの1時間前まで取引'],
      ['sp', 'システムプライスは一つ。連系線がいっぱいならエリアプライス'],
      ['ex', 'コマの例：システム¥12 · 東¥15 · 西¥11 · 九州¥8'],
      ['mk', 'ほかに：容量、非化石価値、ベースロード、先物'],
      ['b2', ''],
      ['h3', '# 新しい小売事業者として参入する'],
      ['c1', '経済産業省に登録、JEPXに加入、バランシンググループを作る'],
      ['c2', '託送契約、計画とスイッチングのための広域機関との接続'],
      ['c3', 'CIS、料金計算、メーターデータ、日本語の書類とサポート'],
      ['b3', ''],
      ['tk', 'まとめ：売る前に地図を知る']
    ]);
    var st = function (a, on, prices, nChk) {
      paint(a, ALL, AI.concat(ids(on)));
      wires(a, W, lst(on).indexOf('hz50') >= 0 ? W : []);
      AR.forEach(function (r, k) { a.text(AI[k] + 'v', prices && r[5] ? ' ¥' + r[5] : ''); });
      mark(a, AI, prices ? AI.filter(function (id, k) { return AR[k][5] === 8 || AR[k][5] === 15; }) : [], P + 'hl');
      CR.forEach(function (id, k) { if (k < (nChk || 0)) a.rm(id, P + 'off'); else a.add(id, P + 'off'); });
    };
    var map = 'hz50 hz60 iso';

    S.push({
      level: 'pro', id: 'em-japan-market', title: '日本の電力市場：エリア、周波数、JEPX', pillar: '日本市場', file: 'japan-market.md',
      tag: '日本の電力系統には<b>10のエリア</b>、二つの周波数、そして一つの取引所<b>JEPX</b>があります。エリア間の連系線がいっぱいになると、価格はエリアごとに分かれます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'ar'), say: '日本は<b>10のエリア</b>に分かれ、それぞれに送配電事業者があり、送配電網、メーター、そしてリアルタイムの需給バランスを担っています。',
          run: function (a) { st(a, ''); }, wait: 4000 },
        { line: N.at('hz'), say: '東は<b>50 Hz</b>、西は<b>60 Hz</b>です。両者をつなぐのは周波数変換所だけなので、東西の間で電気は自由には流れません。',
          run: function (a) { st(a, 'hz50 hz60'); }, wait: 4400 },
        { line: N.at('ok'), say: '<b>沖縄</b>は本土の系統とまったくつながっていないので、取引所の外にあります。JEPXで取引するのは9エリアです。',
          run: function (a) { st(a, map); a.flash(AI[9]); }, wait: 4000 },
        { line: N.at('h2', 'da', 'id'), say: '<b>JEPX</b>の前日市場は48コマすべてに価格を付け、入札は前日の10:00に締め切られます。時間前市場は各コマの1時間前まで開いています。',
          run: function (a) { st(a, map + ' jx'); a.flash(p + 'jx'); }, wait: 4600 },
        { line: N.at('sp', 'ex'), say: '各コマにはまず一つの<b>システムプライス</b>が付きます。エリア間の連系線がいっぱいになると価格が分かれ、ここでは東が¥15、晴れた九州は¥8で約定します。',
          run: function (a) { st(a, map + ' jx sp', true); a.flash(p + 'sp'); }, wait: 4800 },
        { line: N.at('mk'), say: 'スポット市場の周りには、将来の発電所を確保する<b>容量市場</b>、<b>非化石価値</b>の取引、ベースロード商品、先物などの市場があります。',
          run: function (a) { st(a, map + ' jx sp mk', true); }, wait: 4400 },
        { line: N.at('h3', 'c1'), say: '新規参入者、たとえば日本に進出する海外のエネルギー会社なら、チェックリストは<b>登録</b>、JEPXへの加入、<b>バランシンググループ</b>から始まります。',
          run: function (a) { st(a, map + ' chk', true, 2); }, wait: 4400 },
        { line: N.at('c2', 'c3'), say: '続いて託送契約、広域機関との接続、CIS、料金計算とメーターデータ、そして<b>日本語</b>の契約書類とサポートです。',
          run: function (a) { st(a, map + ' chk', true, 6); }, wait: 4400 },
        { line: N.at('tk'), say: '価格も計画も商品も、すべてこの地図に沿っています。料金プランを設計する前に覚えましょう。',
          run: function (a) { st(a, map + ' chk moral', true, 6); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'em-spike-case': {
      facts: [['オープンポジション', '前もって固定せず、スポット価格で買う数量'],
        ['ストレステスト', '極端な価格の推移で事業計画を試すこと'],
        ['市場連動型プラン', 'JEPX価格に連動する小売価格。リスクが顧客に移る'],
        ['担保', '取引額が膨らんだときに市場や相手方が求める現金や保証'],
        ['2021年1月', '寒波とLNGの供給ひっ迫で、JEPXの一部のコマが1kWhあたり¥200を超えた']],
      pitfalls: ['市場への支払いが顧客の支払いよりずっと早いのに、月の平均で資金を計画すること。',
        '最悪の場合を顧客にはっきり伝えずに市場連動プランを売ること。',
        '新しい顧客が増えるたびにオープンな量が増えるのに、全力で販売を続けること。'],
      uses: ['リスクチームは四半期ごとに高騰シナリオを試算し、必要な資金を取締役会に報告します。',
        '財務部門はストレステストに見合ったコミットメントラインを確保します。',
        '危機対応の手順書には、ヘッジ、販売、顧客へのメッセージをだれが決めるかが書かれています。'],
      interview: [{ q: '黒字の小売事業者が、価格の高騰で倒産しうるのはなぜですか？', a: 'オープンな量はすぐに高騰した価格で買わねばならず、市場とインバランスの支払いは数日以内に来ますが、顧客は後から古い価格で払うだけです。損益に表れる前に資金が尽きるのです。' }]
    },
    'em-billing-case': {
      facts: [['並行運用', '同じ入力で新旧のシステムを動かし、すべての出力を比べること'],
        ['突合', '移行元と移行先で件数と合計が一致することを証明すること'],
        ['日割り', '月の途中の分について料金と段階の境を按分すること'],
        ['切り替え', '旧システムから新システムへの計画的な切り替え'],
        ['切り戻し', '切り替えに失敗したときに旧システムに戻すこと']],
      pitfalls: ['¥1の違いを誤差として扱うこと。顧客も監査人も気づきます。',
        '丸1か月のケースだけを試し、入居、退去、切替を見落とすこと。',
        'コールセンターに説明しないままにして、最初の誤請求が苦情の波になること。'],
      uses: ['システムインテグレーターは、料金計算の切り替え前に3回以上の並行サイクルを回します。',
        '業務の責任者が、説明のついた違いを一つずつ書面で承認します。',
        'プロジェクトマネージャーは、運営委員会が確認できる本番稼働の判定基準を決めます。'],
      interview: [{ q: '新しい料金計算システムの準備ができたと、どう判断しますか？', a: '同じメーターデータで何回かの請求サイクルを並行して回し、すべての違いを直すか説明して承認を得て、切り替えと切り戻しのリハーサルをし、本番稼働の前にカスタマーサービスに説明します。' }]
    },
    'em-japan-market': {
      facts: [['10エリア', '北海道、東北、東京、中部、北陸、関西、中国、四国、九州、沖縄'],
        ['50 / 60 Hz', '東日本は50 Hz、西日本は60 Hz。周波数変換所でつながる'],
        ['市場分断', '連系線がいっぱいのとき、エリアプライスがシステムプライスと分かれること'],
        ['スポット市場（前日市場）', '翌日の48コマを対象とするJEPXのオークション。入札は10:00締切'],
        ['容量市場', '将来の年度に十分な発電能力を確保する']],
      pitfalls: ['全国で一つの価格だと思い込むこと。エリアプライスは何時間も分かれることがあります。',
        'あるエリアでの発売を、別のエリアのシステムと契約で計画すること。',
        '参入計画で、日本語の書類とサービスを軽く見ること。'],
      uses: ['料金チームは、各エリアのプランにシステムプライスではなくエリアプライスを使います。',
        '参入支援のコンサルタントが、登録とシステムのチェックリストを作ります。',
        'トレーダーは入札のときに連系線の制約を見ます。'],
      interview: [{ q: '同じコマで、東京の小売事業者が九州の事業者より多く払うことがあるのはなぜですか？', a: 'エリア間の連系線がいっぱいになると、JEPXはエリアプライスに分かれます。九州は昼に太陽光が余り、東は足りないことがあるので、東のエリアプライスが高くなります。' }]
    }
  });
})();
