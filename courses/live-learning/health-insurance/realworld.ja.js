/* Health Insurance & Claims track: Real-world lessons (level 'pro'): a client project that cuts a hospital's
 * returned claims, the Japan market and where vendors fit, and an eligibility incident after an insurer merger.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by exact text
 * (finder throws if a line is missing). Every step paints its full end state, so a deep link or a jump lands
 * on the same picture as playback. Every number on stage comes from the fixed data in the file, with checks
 * that throw if it drifts. Classes reuse the shared hic1- look (core.css); ids and own classes start with hic4.
 * People, companies and figures are fictional examples. Japan facts in outline, as of 2026.
 * General education, not legal, medical or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var pct = function (a, b) { return Math.round(1000 * a / b) / 10; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="hic1-li">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + t + ' hic1-c hidden' }); };
  var node = function (id, x, y, w, h, t, html) { return I(id, x, y, html, { w: w, h: h, cls: 'hic1-node ' + t + ' hidden' }); };
  var tag = function (id, x, y, w, t, html) { return I(id, x, y, html, { w: w, cls: 'hic1-tag ' + t + ' hidden' }); };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hic1-moral hidden' }); };
  var sidebox = function (id) { return I(id, 540, 16, '', { w: 244, cls: 'card gray hic1-side hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('health-insurance ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  var list = function (on) { return (Array.isArray(on) ? on.join(' ') : on).split(/\s+/).filter(Boolean); };
  var paint = function (a, all, on) {
    var keep = {}, shown = list(on);
    shown.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.length) a.show(shown);
  };
  var wires = function (a, all, on) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. Client case: cutting a hospital's returned claims ======================= */
  var csCode = [
    '# 依頼(架空の顧客)',
    '- 港総合病院、月9,000件の請求',
    '- 返戻3.0%; 目標: 3か月で1.0%',
    '',
    '# まず測る',
    '- 月270件の返戻、約¥37.8百万の入金が遅れる',
    '- 原因を並べる: 2つで4分の3を占める',
    '',
    '# 根本原因と対策',
    '- 資格: 月1回の確認 → 毎回の受診でオンライン確認',
    '- 傷病名漏れ: 病名なしのオーダー → カルテで入力を促す',
    '- 古いルール: レセコンが未更新 → ベンダーの更新と事前点検',
    '',
    '# 責任者付きの計画',
    '- 受付リーダー、診療録リーダー、ITリーダー; 毎週30分のレビュー',
    '',
    '# 3か月後',
    '- 返戻90件: 1.0%',
    '- 毎月約¥25百万が遅れなくなった',
    '',
    '# まとめ',
    '- 測り、原因を並べ、請求だけでなく手順を直す'
  ];
  var csAt = finder('case', csCode);
  var CS = { claims: 9000, avg: 140000 };
  /* causes: [label, before, after, tone] */
  var CS_C = [['資格', 120, 30, 'blue'], ['傷病名漏れ', 80, 25, 'purple'], ['古いルール', 45, 20, 'amber'], ['その他', 25, 15, 'gray']];
  var CS_B = sum(CS_C.map(function (c) { return c[1]; })), CS_A = sum(CS_C.map(function (c) { return c[2]; }));
  var CS_TOP2 = Math.round(100 * (CS_C[0][1] + CS_C[1][1]) / CS_B);
  var CS_LATE_B = CS_B * CS.avg / 1e6, CS_LATE_A = CS_A * CS.avg / 1e6, CS_FREE = Math.round((CS_LATE_B - CS_LATE_A) * 10) / 10;
  if (CS_B !== 270 || CS_A !== 90 || pct(CS_B, CS.claims) !== 3 || pct(CS_A, CS.claims) !== 1 || CS_TOP2 !== 74 ||
    Math.round(CS_LATE_B * 10) / 10 !== 37.8 || Math.round(CS_LATE_A * 10) / 10 !== 12.6 || CS_FREE !== 25.2) throw new Error('case: data');
  var CS_SC = 2.4; /* px per claim */
  var CS_R = ids('hic4c-r', 4), CS_A2 = ids('hic4c-a', 4), CS_L = ids('hic4c-l', 4), CS_F = ids('hic4c-f', 3);
  var CS_ALL = CS_R.concat(CS_A2, CS_L, CS_F, ['hic4c-brief', 'hic4c-base', 'hic4c-pl', 'hic4c-plan', 'hic4c-res', 'hic4c-side', 'hic4c-moral']);
  var csY = function (k) { return 190 + k * 48; };
  var csBars = function (a, after, hl) {
    CS_C.forEach(function (c, k) {
      a.css(CS_R[k], 'width', Math.round(c[1] * CS_SC) + 'px');
      a.text(CS_R[k], after ? '' : String(c[1]));
      a.css(CS_A2[k], 'width', Math.round(c[2] * CS_SC) + 'px');
      a.text(CS_A2[k], after ? String(c[2]) : '');
    });
    mark(a, CS_R, hl, 'hic1-hl');
    a.css(CS_R.join(' '), 'opacity', after ? '.35' : '1');
    return CS_R.concat(CS_L, after ? CS_A2 : []).join(' ');
  };
  S.push({
    level: 'pro', id: 'hik-case-returns', title: '顧客事例: 病院の返戻を減らす', pillar: 'プロジェクト', file: 'case.md',
    tag: '3か月のプロジェクト: <b>測り、原因を並べ、手順を直す</b>と、病院は期日どおりに入金を受けられます。',
    code: csCode.join('\n'),
    html:
      card('hic4c-brief', 20, 20, 480, 'blue', hd('港総合病院(架空)') +
        fld('月の請求件数', num(CS.claims)) + fld('現在の返戻', '3.0%') + fld('3か月後の目標', '1.0%')) +
      card('hic4c-base', 20, 20, 480, 'red', hd('基準値(1か月)') +
        fld('返戻件数', CS_B) + fld('遅れて入る額', f('¥{0}百万', CS_LATE_B.toFixed(1)))) +
      I('hic4c-pl', 20, 166, '原因別の月の返戻件数', { w: 480, cls: 'hic1-cap hidden' }) +
      CS_C.map(function (c, k) {
        return I(CS_L[k], 20, csY(k) + 6, c[0], { w: 150, cls: 'hic1-bl hidden' }) +
          I(CS_R[k], 170, csY(k), '', { w: 10, h: 32, cls: 'hic1-bar ' + c[3] + ' hidden' }) +
          I(CS_A2[k], 170, csY(k), '', { w: 10, h: 32, cls: 'hic1-bar green hic4-after hidden' });
      }).join('') +
      card('hic4c-f0', 20, 20, 480, 'blue', hd('資格 · 対策') + '<small class="hic1-cap">' + '毎回の受診でオンライン確認し、月の締め前にも再確認' + '</small>') +
      card('hic4c-f1', 20, 20, 480, 'purple', hd('傷病名漏れ · 対策') + '<small class="hic1-cap">' + '検査や薬をオーダーするとき、カルテが病名を求める' + '</small>') +
      card('hic4c-f2', 20, 20, 480, 'amber', hd('古いルール · 対策') + '<small class="hic1-cap">' + '改定後のベンダー更新と、10日前の事前点検' + '</small>') +
      card('hic4c-plan', 20, 20, 480, 'gray', hd('責任者付きの計画') + '<table class="hic1-tbl">' +
        '<tr><th>' + '対策' + '</th><th>' + '責任者' + '</th><th class="hic1-n">' + '週' + '</th></tr>' +
        '<tr><td>' + '毎回の受診で確認' + '</td><td>' + '受付リーダー' + '</td><td class="hic1-n">1–2</td></tr>' +
        '<tr><td>' + '病名入力の促し' + '</td><td>' + '診療録リーダー' + '</td><td class="hic1-n">2–6</td></tr>' +
        '<tr><td>' + '更新と事前点検' + '</td><td>' + 'ITリーダー' + '</td><td class="hic1-n">1–4</td></tr></table>') +
      card('hic4c-res', 20, 20, 480, 'green', hd('3か月後') +
        fld('返戻件数', f('{0} → {1}', CS_B, CS_A)) + fld('返戻率', '3.0% → 1.0%') + fld('毎月の遅れて入る額', f('¥{0}百万減', CS_FREE))) +
      sidebox('hic4c-side') +
      moral('hic4c-moral', '測り、原因を並べ、請求だけでなく手順を直す'),
    steps: [
      { line: csAt('# 依頼(架空の顧客)', '- 港総合病院、月9,000件の請求', '- 返戻3.0%; 目標: 3か月で1.0%'), say: f('顧客は<b>港総合病院</b>。月{0}件の請求のうち<b>3.0%</b>が返戻されています。経理部長は3か月で1.0%を望んでいます。', num(CS.claims)), run: function (a) {
        side(a, 'hic4c-side', '依頼', ['返戻は入金の遅れと手戻りを意味する。', '目標と測り方を合意する。', 'あなたはコンサルタントです。']);
        csBars(a, false, ''); paint(a, CS_ALL, 'hic4c-brief hic4c-side');
      }, wait: 4000 },
      { line: csAt('# まず測る', '- 月270件の返戻、約¥37.8百万の入金が遅れる'), say: f('まず測ります。1か月で<b>{0}</b>件の返戻、約<b>¥{1}百万</b>の入金が1か月以上遅れます。', CS_B, CS_LATE_B.toFixed(1)), run: function (a) {
        side(a, 'hic4c-side', '基準値', ['3か月分の返戻通知を集める。', f('返戻1件の平均: ¥{0}。', num(CS.avg)), '件数と金額で数える。']);
        var on = csBars(a, false, ''); paint(a, CS_ALL, 'hic4c-base hic4c-pl hic4c-side ' + on);
      }, wait: 4000 },
      { line: csAt('- 原因を並べる: 2つで4分の3を占める'), say: f('返戻を原因別に並べます。<b>資格</b>と<b>傷病名漏れ</b>で{0}%: ここから始めます。', CS_TOP2), run: function (a) {
        side(a, 'hic4c-side', 'パレート図で見る', ['大きい原因から。', '各グループのサンプルを読んで分類を確かめる。', '「その他」は小さいまま。']);
        var on = csBars(a, false, 'hic4c-r0 hic4c-r1'); paint(a, CS_ALL, 'hic4c-base hic4c-pl hic4c-side ' + on);
      }, wait: 4000 },
      { line: csAt('# 根本原因と対策', '- 資格: 月1回の確認 → 毎回の受診でオンライン確認'), say: f('なぜ資格? 受付が保険を<b>月1回</b>しか確認せず、転職を見逃していました。対策: <b>毎回の受診</b>でオンライン確認。(月{0}件)', CS_C[0][1]), run: function (a) {
        side(a, 'hic4c-side', '症状ではなく根本原因', ['手順のステップに着くまで「なぜ」を繰り返す。', '確認は1回数秒。', '月の締め前に再確認。']);
        var on = csBars(a, false, 'hic4c-r0'); paint(a, CS_ALL, 'hic4c-f0 hic4c-pl hic4c-side ' + on);
      }, wait: 4200 },
      { line: csAt('- 傷病名漏れ: 病名なしのオーダー → カルテで入力を促す'), say: '傷病名漏れ: 医師が病名を入れずに検査をオーダーしていました。対策: オーダーの時点でカルテが<b>病名を求める</b>ようにします。', run: function (a) {
        side(a, 'hic4c-side', '発生源で直す', ['後で担当者が穴埋めするのは遅く危険。', 'まず医師と変更を合意する。', '各診療科に自分の数字を見せる。']);
        var on = csBars(a, false, 'hic4c-r1'); paint(a, CS_ALL, 'hic4c-f1 hic4c-pl hic4c-side ' + on);
      }, wait: 4000 },
      { line: csAt('- 古いルール: レセコンが未更新 → ベンダーの更新と事前点検'), say: '古いルール: レセコンが前回の<b>診療報酬改定</b>の一部を反映していませんでした。対策: ベンダーの更新と、10日前の全請求の<b>事前点検</b>です。', run: function (a) {
        side(a, 'hic4c-side', 'システム', ['改定のたびにルールが一斉に変わる。', '先月の実際の請求で更新をテストする。']);
        var on = csBars(a, false, 'hic4c-r2'); paint(a, CS_ALL, 'hic4c-f2 hic4c-pl hic4c-side ' + on);
      }, wait: 4000 },
      { line: csAt('# 責任者付きの計画', '- 受付リーダー、診療録リーダー、ITリーダー; 毎週30分のレビュー'), say: 'すべての対策に<b>責任者</b>と期限の週を決めます。短い<b>週次レビュー</b>で原因別の返戻を追います。', run: function (a) {
        side(a, 'hic4c-side', 'プロジェクトを回す', ['責任者はコンサルタントではなく病院内に。', 'グラフ1枚を毎週更新。', '障害は経理部長にエスカレーション。']);
        var on = csBars(a, false, ''); paint(a, CS_ALL, 'hic4c-plan hic4c-pl hic4c-side ' + on);
      }, wait: 4000 },
      { line: csAt('# 3か月後', '- 返戻90件: 1.0%'), say: f('3か月後、返戻は月{0}件から<b>{1}</b>件に減り、<b>1.0%</b>になりました。すべての原因が減り、資格がいちばん減りました。', CS_B, CS_A), run: function (a) {
        side(a, 'hic4c-side', '前(薄い色)と後', CS_C.map(function (c) { return f('{0}: {1} → {2}', c[0], c[1], c[2]); }));
        var on = csBars(a, true, ''); paint(a, CS_ALL, 'hic4c-res hic4c-pl hic4c-side ' + on);
      }, wait: 4200 },
      { line: csAt('- 毎月約¥25百万が遅れなくなった'), say: f('金額では、毎月約<b>¥{0}百万</b>が遅れなくなり、職員の手戻りの時間も大きく減りました。', CS_FREE), run: function (a) {
        side(a, 'hic4c-side', '価値を報告する', [f('遅れて入る額: 月¥{0}百万 → ¥{1}百万。', CS_LATE_B.toFixed(1), CS_LATE_A.toFixed(1)), '請求を直す時間も減少。', 'プロジェクト後も週次のグラフを続ける。']);
        var on = csBars(a, true, ''); paint(a, CS_ALL, 'hic4c-res hic4c-pl hic4c-side ' + on);
        a.flash('hic4c-res');
      }, wait: 4000 },
      { line: csAt('# まとめ', '- 測り、原因を並べ、請求だけでなく手順を直す'), say: 'この手法はどんな請求の問題にも使えます: <b>測り、原因を並べ、手順を直し</b>、測り続けます。', run: function (a) {
        side(a, 'hic4c-side', '覚えておくこと', ['原因別の基準値。', '大きい原因から、根本で。', '責任者、週次レビュー、円での価値。']);
        var on = csBars(a, true, ''); paint(a, CS_ALL, 'hic4c-res hic4c-pl hic4c-side hic4c-moral ' + on);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The Japan market: who buys what ======================= */
  var mkCode = [
    '# 公的な中核',
    '- 保険診療は年¥45兆超',
    '- 病院約8,000、診療所10万超、薬局約6万',
    '- 何千もの保険者: 健保組合、協会けんぽ、国保、広域連合、共済',
    '',
    '# 変化を動かすもの',
    '- 高齢化: 高齢者ほど医療を多く使う',
    '- 2年ごとの診療報酬改定: すべての請求システムが一斉に更新',
    '- 政府のデジタル化の推進: オンライン資格確認、電子処方箋、情報共有',
    '',
    '# 民間の上乗せ',
    '- 民間の医療保険やがん保険が、公的制度でカバーされない分を現金で払う',
    '- 例: 個室、収入の減少、先進医療の技術料',
    '',
    '# ニッチ市場の規模(架空のベンダー、ホシ・ヘルステック)',
    '- 4,000診療所 × 月¥30,000 × 12 = 年¥1,440百万',
    '- 初年度に5%を獲得: ¥72百万',
    '',
    '# まとめ',
    '- 公的なルールが市場を決め、ベンダーはその変化に乗って勝つ'
  ];
  var mkAt = finder('market', mkCode);
  /* market map: [id suffix, x, y, w, tone, title, sub] */
  var MK_N = [
    ['pay', 20, 30, 150, 'green', '保険者', '何千も'],
    ['rev', 186, 30, 150, 'purple', '審査機関', '支払基金 · 国保連'],
    ['prov', 352, 30, 150, 'blue', '医療機関', '病院 · 診療所 · 薬局'],
    ['pat', 352, 150, 150, 'gray', '患者', '自己負担'],
    ['ven', 186, 150, 150, 'amber', 'ITベンダー', 'カルテ · 請求 · 保険者システム'],
    ['prv', 20, 150, 150, 'red', '民間保険会社', '医療 · がんの保障']
  ];
  var MK_ID = MK_N.map(function (n) { return 'hic4m-' + n[0]; });
  var MK = { clinics: 4000, fee: 30000, share: 5 };
  var MK_TAM = MK.clinics * MK.fee * 12 / 1e6, MK_Y1 = MK_TAM * MK.share / 100;
  if (MK_TAM !== 1440 || MK_Y1 !== 72) throw new Error('market: data');
  var MK_D = ids('hic4m-d', 3);
  var MK_ALL = MK_ID.concat(MK_D, ['hic4m-core', 'hic4m-gap', 'hic4m-size', 'hic4m-side', 'hic4m-moral']);
  var MK_W = ids('hic4m-w', 4);
  S.push({
    level: 'pro', id: 'hik-japan-market', title: '日本市場: 誰が何を買うか', pillar: '市場', file: 'market.md',
    tag: 'ルールで動く巨大な公的中核と、その上の民間の層。<b>ベンダーはルール変更のたびに成長します</b>。',
    code: mkCode.join('\n'),
    html:
      svg(wire('hic4m-w0', 'M 352 64 L 340 64', {}) + wire('hic4m-w1', 'M 186 64 L 174 64', {}) +
        wire('hic4m-w2', 'M 261 150 L 261 102', { cls: 'dashed' }) + wire('hic4m-w3', 'M 336 186 L 348 186', { cls: 'dashed' })) +
      MK_N.map(function (n, k) { return node(MK_ID[k], n[1], n[2], n[3], 72, n[4], '<b>' + n[5] + '</b><small>' + n[6] + '</small>'); }).join('') +
      card('hic4m-core', 20, 240, 480, 'green', hd('公的な中核(概数)') +
        fld('保険診療(年間)', '¥45兆超') + fld('病院 · 診療所 · 薬局', '8k · 100k+ · 60k')) +
      tag('hic4m-d0', 20, 250, 156, 'amber', '<b>高齢化</b> · 1人あたり医療の増加') +
      tag('hic4m-d1', 186, 250, 156, 'purple', '<b>診療報酬改定</b> · 2年ごと') +
      tag('hic4m-d2', 352, 250, 156, 'blue', '<b>デジタル化</b> · 資格確認、電子処方箋') +
      card('hic4m-gap', 20, 240, 480, 'red', hd('公的制度でカバーされないもの') +
        fld('個室、食事', '患者負担') + fld('収入の減少、先進医療の技術料', '民間の保障')) +
      card('hic4m-size', 20, 240, 480, 'amber', hd('ホシ・ヘルステック(架空): 診療所向けの請求事前点検') +
        fld(f('{0}診療所 × ¥{1} × 12', num(MK.clinics), num(MK.fee)), f('年¥{0}百万', num(MK_TAM))) +
        fld(f('初年度: その{0}%', MK.share), f('¥{0}百万', MK_Y1))) +
      sidebox('hic4m-side') +
      moral('hic4m-moral', '公的なルールが市場を決め、ベンダーはその変化に乗って勝つ'),
    steps: [
      { line: mkAt('# 公的な中核', '- 保険診療は年¥45兆超'), say: '日本は保険診療に年<b>¥45兆超</b>を使い、そのほぼすべてがここまで学んだ公的制度を通ります。', run: function (a) {
        side(a, 'hic4m-side', '公的な市場', ['価格は企業ではなく点数表で決まる。', '高齢化とともに支出が増える。']);
        paint(a, MK_ALL, 'hic4m-pay hic4m-rev hic4m-prov hic4m-side'); wires(a, MK_W, 'hic4m-w0 hic4m-w1'); mark(a, MK_ID, '', 'hic1-hl');
      }, wait: 3800 },
      { line: mkAt('- 病院約8,000、診療所10万超、薬局約6万', '- 何千もの保険者: 健保組合、協会けんぽ、国保、広域連合、共済'), say: '買い手: 約<b>8,000の病院</b>、<b>10万超の診療所</b>、約<b>6万の薬局</b>、そして何千もの保険者です。', run: function (a) {
        side(a, 'hic4m-side', '誰がITを買うか', ['病院: 大きなシステム、長い商談。', '診療所: 多数の小さな買い手、パッケージ製品。', '保険者: 適用、給付、データのシステム。']);
        paint(a, MK_ALL, 'hic4m-pay hic4m-rev hic4m-prov hic4m-core hic4m-side'); wires(a, MK_W, 'hic4m-w0 hic4m-w1'); mark(a, MK_ID, 'hic4m-prov hic4m-pay', 'hic1-hl');
      }, wait: 4000 },
      { line: mkAt('- 何千もの保険者: 健保組合、協会けんぽ、国保、広域連合、共済'), say: 'その周りに<b>ITベンダー</b>、<b>患者</b>、<b>民間保険会社</b>がいます。すべての参加者が請求の流れにつながっています。', run: function (a) {
        side(a, 'hic4m-side', '全体の地図', ['ベンダーはカルテ、レセコン、保険者システムを作る。', '患者は自己負担を払う。', '民間保険会社は上乗せの保障を加える。']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, 'hic4m-ven hic4m-pat hic4m-prv', 'hic1-hl');
      }, wait: 4000 },
      { line: mkAt('# 変化を動かすもの', '- 高齢化: 高齢者ほど医療を多く使う'), say: '変化を動かす力は3つ。1つ目は<b>高齢化</b>: 高齢者ははるかに多く医療を使うので、支出と業務量は増え続けます。', run: function (a) {
        side(a, 'hic4m-side', '高齢化', ['請求、慢性疾患の医療、在宅医療が増える。', '働き手は減る。', '自動化の需要が高まる。']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-d0 hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, '', 'hic1-hl');
      }, wait: 3800 },
      { line: mkAt('- 2年ごとの診療報酬改定: すべての請求システムが一斉に更新'), say: '2つ目は2年ごとの<b>診療報酬改定</b>: 全国のレセコンが決まった周期で一斉に更新しなければなりません。', run: function (a) {
        side(a, 'hic4m-side', '改定ラッシュ', ['ベンダーは改定に合わせて人員を計画する。', '病院は時間に追われて更新をテストする。', '誤りの原因になる(顧客事例を参照)。']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-d0 hic4m-d1 hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, 'hic4m-ven', 'hic1-hl');
      }, wait: 4000 },
      { line: mkAt('- 政府のデジタル化の推進: オンライン資格確認、電子処方箋、情報共有'), say: '3つ目は政府の<b>デジタル化の推進</b>: オンライン資格確認、電子処方箋、情報共有。どの段階も新しい製品や更新の機会です。', run: function (a) {
        side(a, 'hic4m-side', 'デジタル化の推進', ['医療機関への補助金を伴うことが多い。', '期限が需要を生む。', 'セキュリティの要件も高まる。']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-d0 hic4m-d1 hic4m-d2 hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, 'hic4m-ven', 'hic1-hl');
      }, wait: 4000 },
      { line: mkAt('# 民間の上乗せ', '- 民間の医療保険やがん保険が、公的制度でカバーされない分を現金で払う', '- 例: 個室、収入の減少、先進医療の技術料'), say: 'その上に<b>民間の層</b>があります: 個室、収入の減少、先進医療の技術料など、公的制度でカバーされない分を現金で払う医療保険やがん保険です。', run: function (a) {
        side(a, 'hic4m-side', '民間の保障', ['通常は1日あたりや治療1回あたりの定額。', '公的制度に上乗せするもので、代わりにはならない。', '請求には病院の書類が必要。']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-gap hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, 'hic4m-prv', 'hic1-hl');
      }, wait: 4200 },
      { line: mkAt('# ニッチ市場の規模(架空のベンダー、ホシ・ヘルステック)', '- 4,000診療所 × 月¥30,000 × 12 = 年¥1,440百万'), say: f('架空のベンダー<b>ホシ・ヘルステック</b>が診療所向けの請求事前点検の市場を見積もります: 対象{0}診療所 × 月¥{1} = 年<b>¥{2}百万</b>。', num(MK.clinics), num(MK.fee), num(MK_TAM)), run: function (a) {
        side(a, 'hic4m-side', '積み上げで見積もる', ['「医療全体」ではなく実際の買い手を数える。', 'どの診療所? 自前の請求担当がいるところ。', '価値から値付け: 返戻の減少。']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-size hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, 'hic4m-ven hic4m-prov', 'hic1-hl');
      }, wait: 4200 },
      { line: mkAt('- 初年度に5%を獲得: ¥72百万'), say: f('初年度にその{0}%を獲得すると<b>¥{1}百万</b>です。診療報酬改定の前に発売すると提案しやすくなります。', MK.share, MK_Y1), run: function (a) {
        side(a, 'hic4m-side', '市場に出る', ['レセコンベンダーと提携する。', '導入前後の返戻率を示す。', '日本語のサポートと資料は必須。']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-size hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, 'hic4m-ven', 'hic1-hl');
        a.flash('hic4m-size');
      }, wait: 4000 },
      { line: mkAt('# まとめ', '- 公的なルールが市場を決め、ベンダーはその変化に乗って勝つ'), say: '日本の医療保険市場では<b>公的なルールが形を決めます</b>。企業は皆が変化についていけるよう助けることで勝ちます。', run: function (a) {
        side(a, 'hic4m-side', '覚えておくこと', ['巨大な公的中核と、その上の民間の層。', '高齢化、診療報酬改定、デジタル化の推進。', 'ニッチは実際の買い手から見積もる。']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-d0 hic4m-d1 hic4m-d2 hic4m-side hic4m-moral'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Incident: claims bounced after a merger ======================= */
  var inCode = [
    '# 変更(架空)',
    '- 4月1日: カエデ食品健保がサクラシステムズ健保に合併',
    '- 被保険者2,400人と被扶養者1,600人が新しい保険者番号に移る',
    '',
    '# 何が起きたか',
    '- 4月2日〜4日: 移った多くの人について医療機関で「記録なし」',
    '- 登録ジョブが被保険者だけを送り、被扶養者を送らなかった',
    '',
    '# 対応',
    '- トリアージ: 誰が、いつから、何人',
    '- 修正: 被扶養者1,600人を登録し、件数の一致を確認',
    '- 医療機関と加入者に、何をすべきか、どの番号を使うかを伝える',
    '- 旧番号に送った4月分の請求は戻るので、新しい番号に請求',
    '',
    '# 予防',
    '- 本番前に全件でリハーサル',
    '- 毎晩突き合わせる: 自分たちの人数 = 全国のサービスの人数',
    '- 「記録なし」の回答が急増したらアラート',
    '',
    '# まとめ',
    '- 資格の変更には、両側で一致する件数が必要'
  ];
  var inAt = finder('incident', inCode);
  var IN = { mem: 2400, dep: 1600, oldClaims: 380 };
  var IN_ALLP = IN.mem + IN.dep;
  /* "no record" answers for moved people, 1–7 April */
  var IN_DAY = [6, 120, 140, 135, 30, 7, 5];
  var IN_PEAK = Math.max.apply(null, IN_DAY);
  if (IN_ALLP !== 4000 || IN_PEAK !== 140 || IN_DAY.length !== 7 || sum(IN_DAY) !== 443) throw new Error('incident: data');
  var IN_SC = 0.9; /* px per answer */
  var IN_B = ids('hic4i-b', 7);
  var IN_ALL = IN_B.concat(['hic4i-merge', 'hic4i-old', 'hic4i-new', 'hic4i-bl', 'hic4i-why', 'hic4i-rec', 'hic4i-tri', 'hic4i-msg', 'hic4i-clm', 'hic4i-prev', 'hic4i-side', 'hic4i-moral']);
  var IN_W = ['hic4i-w0'];
  var inRec = function (a, fixed) {
    a.text('hic4i-rec', hd('件数の突き合わせ') + fld('自分たちのシステム', num(IN_ALLP)) + fld('全国のサービス', num(fixed ? IN_ALLP : IN.mem)) + fld('差', fixed ? '0' : num(IN.dep)));
    tone(a, 'hic4i-rec', fixed ? 'green' : 'red');
  };
  var inBars = function (a, n) {
    IN_DAY.forEach(function (v, k) {
      var h = k < n ? Math.max(4, Math.round(v * IN_SC)) : 0;
      a.css(IN_B[k], 'height', h + 'px'); a.move(IN_B[k], 30 + k * 66, 372 - h);
      a.text(IN_B[k], k < n && h > 20 ? String(v) : '');
      tone(a, IN_B[k], v > 50 ? 'red' : 'gray');
    });
    return IN_B.slice(0, n).join(' ');
  };
  S.push({
    level: 'pro', id: 'hik-incident', title: '障害事例: 合併後に請求が戻ってきた', pillar: '障害', file: 'incident.md',
    tag: '保険者の合併で全国のサービスにデータの一部しか送られませんでした。<b>件数の突き合わせ</b>をしていれば初日の前に見つかっていました。',
    code: inCode.join('\n'),
    html:
      svg(wire('hic4i-w0', 'M 174 66 L 340 66', {})) +
      node('hic4i-old', 20, 30, 154, 72, 'gray', '<b>カエデ食品健保</b><small>旧保険者番号</small>') +
      node('hic4i-new', 340, 30, 160, 72, 'blue', '<b>サクラシステムズ健保</b><small>新保険者番号</small>') +
      tag('hic4i-merge', 186, 34, 142, 'purple', f('<b>4月1日</b> · {0}人が移る', num(IN_ALLP))) +
      I('hic4i-bl', 30, 196, '移った人への「記録なし」の回答、4月1日〜7日', { w: 470, cls: 'hic1-cap hidden' }) +
      IN_B.map(function (id, k) { return I(id, 30 + k * 66, 372, '', { w: 52, h: 0, cls: 'hic1-bar gray hic4-col hidden' }); }).join('') +
      card('hic4i-why', 20, 20, 480, 'red', hd('根本原因') + fld('登録ジョブが送ったのは', f('被保険者{0}人', num(IN.mem))) + fld('漏れ', f('被扶養者{0}人', num(IN.dep)))) +
      card('hic4i-rec', 20, 20, 240, 'red', '') +
      card('hic4i-tri', 270, 20, 230, 'amber', hd('トリアージ') + fld('誰', '被扶養者') + fld('開始', '4月1日')) +
      card('hic4i-msg', 20, 20, 480, 'blue', hd('知らせる') + '<small class="hic1-cap">' + '医療機関: 新しい保険者番号を使う。加入者: 保障は途切れていません' + '</small>') +
      card('hic4i-clm', 20, 20, 480, 'amber', hd('請求の後始末') + fld('旧番号への4月分の請求', IN.oldClaims) + fld('結果', '返戻後、新しい保険者に請求')) +
      card('hic4i-prev', 20, 20, 480, 'green', hd('再発防止') + fld('本番前', '全件でリハーサル') + fld('毎晩', '件数を突き合わせ') + fld('監視', '「記録なし」の急増でアラート')) +
      sidebox('hic4i-side') +
      moral('hic4i-moral', '資格の変更には、両側で一致する件数が必要'),
    steps: [
      { line: inAt('# 変更(架空)', '- 4月1日: カエデ食品健保がサクラシステムズ健保に合併', '- 被保険者2,400人と被扶養者1,600人が新しい保険者番号に移る'), say: f('<b>4月1日</b>、架空のカエデ食品健保がサクラシステムズの健保組合に合併します。被保険者{0}人と被扶養者{1}人に<b>新しい保険者番号</b>が付きます。', num(IN.mem), num(IN.dep)), run: function (a) {
        side(a, 'hic4i-side', 'よくある変更', ['費用が上がると健保組合の合併が起きる。', '加入者にとって保障はそのまま続くはず。', 'あなたは保険者のIT部門の一員です。']);
        inBars(a, 0); paint(a, IN_ALL, 'hic4i-old hic4i-new hic4i-merge hic4i-side'); wires(a, IN_W, 'hic4i-w0');
      }, wait: 4000 },
      { line: inAt('# 何が起きたか', '- 4月2日〜4日: 移った多くの人について医療機関で「記録なし」'), say: f('4月2日から、医療機関のオンライン確認が移った多くの人に「<b>記録なし</b>」と答え、1日最大{0}件に。電話が殺到します。', IN_PEAK), run: function (a) {
        side(a, 'hic4i-side', '症状', ['患者は全額払いや別の証明を求められる。', '医療機関はどの保険者に請求すべきか分からない。', '最初に気づくのはヘルプデスク。']);
        var on = inBars(a, 4); paint(a, IN_ALL, 'hic4i-old hic4i-new hic4i-merge hic4i-bl hic4i-side ' + on); wires(a, IN_W, 'hic4i-w0');
      }, wait: 4000 },
      { line: inAt('# 対応', '- トリアージ: 誰が、いつから、何人'), say: 'まずトリアージ: <b>誰が</b>、<b>いつから</b>、<b>何人</b>。「記録なし」はすべて被扶養者で、被保険者は問題ありません。', run: function (a) {
        side(a, 'hic4i-side', 'トリアージ', ['確認失敗を人の種類別に集計する。', 'はっきりしたパターンは1つの原因を指す。', '障害として起票し、リーダーを決める。']);
        inRec(a, false);
        var on = inBars(a, 4); paint(a, IN_ALL, 'hic4i-rec hic4i-tri hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
      }, wait: 4000 },
      { line: inAt('- 登録ジョブが被保険者だけを送り、被扶養者を送らなかった'), say: f('根本原因: 合併の登録ジョブは<b>被保険者{0}人だけ</b>を送りました。被扶養者{1}人は全国のサービスに届きませんでした。', num(IN.mem), num(IN.dep)), run: function (a) {
        side(a, 'hic4i-side', 'なぜ', ['ジョブは被保険者だけのレポートから複製された。', 'テストは被扶養者のいない小さなサンプルだった。', '誰も総件数を比べなかった。']);
        var on = inBars(a, 4); paint(a, IN_ALL, 'hic4i-why hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
      }, wait: 4000 },
      { line: inAt('- 修正: 被扶養者1,600人を登録し、件数の一致を確認'), say: f('修正: 被扶養者{0}人を登録し、<b>突き合わせ</b>ます: 自分たちのシステムに{1}人、全国のサービスに{1}人。差はゼロです。', num(IN.dep), num(IN_ALLP)), run: function (a) {
        side(a, 'hic4i-side', '直して証明する', ['直すだけでは不十分: 件数の一致を示す。', '翌日には「記録なし」の回答が減る。']);
        inRec(a, true);
        var on = inBars(a, 7); paint(a, IN_ALL, 'hic4i-rec hic4i-tri hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
      }, wait: 4200 },
      { line: inAt('- 医療機関と加入者に、何をすべきか、どの番号を使うかを伝える'), say: '知らせる: 医療機関には<b>新しい保険者番号</b>を、加入者には保障が<b>途切れていない</b>ことと、全額払った分の請求方法を伝えます。', run: function (a) {
        side(a, 'hic4i-side', '連絡', ['短く、平易に、日本語で。', 'ウェブサイトに1ページ、加入者に1通の手紙。', 'ヘルプデスクの台本も同じ言葉で。']);
        var on = inBars(a, 7); paint(a, IN_ALL, 'hic4i-msg hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
      }, wait: 4000 },
      { line: inAt('- 旧番号に送った4月分の請求は戻るので、新しい番号に請求'), say: f('後始末: 5月、4月分の請求<b>{0}</b>件が旧番号に送られました。6月に返戻され、新しい保険者に再請求されます。', IN.oldClaims), run: function (a) {
        side(a, 'hic4i-side', '障害には後始末がある', ['請求は診療の1か月後に届く。', '最後の1件が支払われるまで追う。', '審査機関に前もって知らせる。']);
        var on = inBars(a, 7); paint(a, IN_ALL, 'hic4i-clm hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
      }, wait: 4000 },
      { line: inAt('# 予防', '- 本番前に全件でリハーサル', '- 毎晩突き合わせる: 自分たちの人数 = 全国のサービスの人数'), say: '再発防止: 本番前の<b>全件でのリハーサル</b>と、自分たちの人数と全国のサービスの<b>毎晩の突き合わせ</b>です。', run: function (a) {
        side(a, 'hic4i-side', '責めない振り返り', ['人ではなく手順を直す。', 'すべてのテストデータに被扶養者を入れる。', '件数はいちばん安いテスト。']);
        var on = inBars(a, 7); paint(a, IN_ALL, 'hic4i-prev hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
      }, wait: 4000 },
      { line: inAt('- 「記録なし」の回答が急増したらアラート'), say: f('そして<b>監視</b>: 普段の日の「記録なし」は約{0}件です。たとえば30件でアラートを出していれば、4月2日の朝に鳴っていました。', IN_DAY[0]), run: function (a) {
        side(a, 'hic4i-side', '早く見つける', ['ジョブのログだけでなく、利用者が感じる信号を見る。', '共有の受信箱ではなく、当番の人に通知する。']);
        var on = inBars(a, 7); paint(a, IN_ALL, 'hic4i-prev hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
        a.flash('hic4i-b1');
      }, wait: 4000 },
      { line: inAt('# まとめ', '- 資格の変更には、両側で一致する件数が必要'), say: '資格はすべての請求の土台です。資格の変更には、本番の前も後も<b>両側で一致する件数</b>が必要です。', run: function (a) {
        side(a, 'hic4i-side', '覚えておくこと', ['トリアージ: 誰が、いつから、何人。', '修正、突き合わせ、連絡、請求の後始末。', 'リハーサル、毎晩の件数確認、アラート。']);
        inRec(a, true);
        var on = inBars(a, 7); paint(a, IN_ALL, 'hic4i-old hic4i-new hic4i-merge hic4i-bl hic4i-side hic4i-moral ' + on); wires(a, IN_W, 'hic4i-w0');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hik-case-returns': {
      facts: [
        ['返戻率', '返戻率: 返戻された請求 ÷ 送った請求。件数か金額かを示す。'],
        ['パレート分析', '原因を大きさ順に並べる。上位の少数で問題の大半が説明できることが多い。'],
        ['根本原因', '誤りを生む手順のステップ。「なぜ」を繰り返して見つける。'],
        ['事前点検', '10日に送る前に、ルールで請求を点検すること。']
      ],
      pitfalls: [
        '返戻を1件ずつ直し、原因を取り除かない。',
        '同じ方法で測った基準値なしに目標を決める。',
        'コンサルタントを対策の責任者にする: 責任者は顧客内に置く。'
      ],
      uses: [
        '病院の収益サイクルのプロジェクト。',
        'ベンダーのプリセールス: 顧客自身の返戻の原因を見せる。',
        '請求品質の月次管理レポート。'
      ],
      interview: [
        { q: '病院の返戻率が3%です。どこから始めますか?', a: '返戻通知から原因別の基準値を測り、原因を並べ、サンプルで分類を確かめ、責任者と週次レビューを決めて大きな原因を根本から直します。' },
        { q: 'プロジェクトの価値はどう示しますか?', a: '件数と円で示します: 月の返戻の前後、毎月の遅れて入る額、手戻りで節約した職員の時間です。' }
      ]
    },
    'hik-japan-market': {
      facts: [
        ['国民医療費', '国民医療費: 近年は年¥45兆超。'],
        ['診療報酬改定', '診療報酬改定。2年ごとで、すべての請求システムが更新を必要とする。'],
        ['先進医療', '先進医療: 技術料は公的保険の対象外で、民間の特約が払うことが多い。'],
        ['医療DX', '政府の医療のデジタル化の取り組み: オンライン資格確認、電子処方箋、情報共有。']
      ],
      pitfalls: [
        '実際の買い手を数えず、医療費全体の一部として製品の市場を見積もる。',
        '発売やプロジェクトの計画で診療報酬改定の日程を無視する。',
        '民間の保障を公的保険の代わりとして売る: 上乗せにすぎません。'
      ],
      uses: [
        'ベンダーは改定やデジタル化の期限に合わせて製品と人員を計画する。',
        'コンサルタントが保険者やIT企業のためにニッチを見積もる。',
        '民間保険会社は公的制度でカバーされない部分に合わせて商品を設計する。'
      ],
      interview: [
        { q: 'ITベンダーにとって診療報酬改定はなぜ重要ですか?', a: 'すべてのレセコンと多くの病院システムが、決まった日程で同時に更新しなければなりません。定期的な仕事の源であり、リスクの源でもあります。' },
        { q: '診療所向けの製品の市場を見積もってください。', a: '実際に買いそうな診療所を数え、提供価値に基づく価格を掛け、現実的な初年度のシェアを仮定し、営業の処理能力と照らし合わせます。' }
      ]
    },
    'hik-incident': {
      facts: [
        ['合併', '保険者の合併: 加入者は新しい保険者番号に移り、保障は続く。'],
        ['突き合わせ', '2つのシステムの件数や記録を一致するまで比べること。'],
        ['リハーサル', '本番前に実際の量でデータ変更を通しで試すこと。'],
        ['責めない振り返り', '人を責めるのではなく手順を直す事後レビュー。']
      ],
      pitfalls: [
        'あるグループ全体(ここでは被扶養者)が抜けた小さなサンプルでテストする。',
        '利用者が見る結果ではなく、ジョブの成功だけを監視する。',
        '請求の後始末が終わる前に障害を閉じる。'
      ],
      uses: [
        '保険者のIT部門が合併、システム移行、年次更新を行う。',
        'ヘルプデスクが電話のパターンに気づく。',
        'ベンダーが資格のインターフェースに突き合わせレポートを加える。'
      ],
      interview: [
        { q: '一部の加入者について医療機関から「記録なし」の報告が来ます。まず何をしますか?', a: 'トリアージ: 誰が、いつから、何人影響を受けているか。パターン(ここでは被扶養者だけ)を探し、リーダーを決めて障害を起票し、修正、件数の突き合わせ、連絡を行います。' },
        { q: 'どの管理策が1つあればこれを防げましたか?', a: '自分たちの適用システムと全国のサービスの総件数の突き合わせを、本番前のリハーサルとその後毎晩行うことです。' }
      ]
    }
  });
})();
