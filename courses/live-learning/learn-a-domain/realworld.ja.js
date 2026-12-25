/* How to Learn a New Domain Fast track: Real world lessons (level 'pro'):
 * the first two weeks on a client project in Japan (業務ヒアリング, 業務フロー図), a misunderstanding
 * that cost a sprint, and the domain map deliverable.
 * Running example: Hoshi Foods (a regional food wholesaler in Osaka) and its vendor Sakura Systems
 * (Aya, team lead; Ken, developer). People, companies and figures are fictional examples.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by their FULL
 * text (at(...) throws if a line is missing, and identical strings translate identically).
 * Every step paints its full end state from a visibility table (VIS: key -> [first step, last step]),
 * so a deep link lands on the same picture as playback. Every class and id starts with tlearnadoma-p-
 * (CSS: realworld.css). */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'tlearnadoma-p-';
  var TONES = 'gray blue green red amber purple';

  var ids = function (keys) { return keys.split(' ').map(function (k) { return P + k; }).join(' '); };
  var tone = function (a, keys, t) { a.rm(ids(keys), TONES); a.add(ids(keys), t); };
  var vis = function (a, k, table) {
    Object.keys(table).forEach(function (key) {
      var r = table[key];
      if (k >= r[0] && k <= r[1]) a.show(P + key); else a.hide(P + key);
    });
  };
  var onIf = function (a, cond, keys, cls) { a[cond ? 'add' : 'rm'](ids(keys), cls); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var j = lines.indexOf(arguments[k]);
        if (j < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(j);
      }
      return out;
    };
  };
  var moral = function (key, text) { return I(P + key, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var steps = function (list, paint) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { paint(a, k); } };
    });
  };
  var num = function (n) { return n.toLocaleString('en-US'); };
  /* rows that appear one by one: rows(a, prefix, count, shownCount) */
  var rows = function (a, pre, n, shown) { for (var j = 0; j < n; j++) a[j < shown ? 'rm' : 'add'](P + pre + j, 'tlearnadoma-p-off'); };

  var S = [];

  /* ======================= 1. The First Two Weeks on a Client Project in Japan ======================= */
  var N1 = [
    '# 日本の顧客案件での最初の2週間',
    'Hoshi Foods の仕組みを学ぶ10営業日',
    '',
    '# 1〜2日目：まず読む',
    '- 提案書、旧システムのマニュアル、帳票の見本',
    '- キックオフ：目的、連絡先、日程',
    '',
    '# 質問は事前に送る',
    '- 42 問の質問票',
    '- 会議の前に同僚に確認できる',
    '',
    '# 3〜5日目：業務ヒアリング',
    '- 部署ごとに1回：営業、倉庫、経理',
    '- 30 問はその場で回答',
    '- 12 問は確認のため持ち帰り',
    '',
    '# 毎日の議事録',
    '- 議事録は翌朝に送付',
    '- 顧客が書面で確認・訂正',
    '',
    '# 6〜7日目：描く',
    '- 業務フロー図、As-Is',
    '- 用語集：48 語',
    '',
    '# 8〜10日目：レビューと報告',
    '- 顧客とのレビュー：訂正 9 件',
    '- 持ち帰りの回答 7 件が届き、5 件は未決',
    '- 2週目の報告：フロー v1.0、用語集、未決の質問',
    '',
    '# まとめ',
    '- 準備し、書き留め、顧客とレビューする'
  ];
  var at1 = finder(N1, 'first-two-weeks-japan');
  var DAYS = 10, DX = 76, DW = 70;
  var Q = { sent: 42, room: 30, back: 12, later: 7 };
  var OPEN = Q.back - Q.later, CORR = 9, TERMS = 48;
  if (Q.room + Q.back !== Q.sent || OPEN !== 5 || DAYS * DX - (DX - DW) !== 754) throw new Error('first-two-weeks-japan: data drifted');
  /* blocks: [key, first day (0-based), days spanned, row, html, tone] */
  var BLOCKS = [
    ['b0', 0, 2, 0, '資料を読む · キックオフ', 'blue'],
    ['b1', 1, 1, 1, '質問票を送る', 'amber'],
    ['b2', 2, 1, 0, '<small>ヒアリング</small>営業', 'purple'],
    ['b3', 3, 1, 0, '<small>ヒアリング</small>倉庫', 'purple'],
    ['b4', 4, 1, 0, '<small>ヒアリング</small>経理', 'purple'],
    ['b5', 2, 3, 1, '議事録は毎翌朝', 'gray'],
    ['b6', 5, 2, 0, '業務フロー図 + 用語集', 'green'],
    ['b7', 7, 1, 0, 'レビュー', 'amber'],
    ['b8', 8, 1, 0, '修正 · 確認', 'blue'],
    ['b9', 9, 1, 0, '2週目の報告', 'green']
  ];
  var DAYL = ['1日目', '2日目', '3日目', '4日目', '5日目', '6日目', '7日目', '8日目', '9日目', '10日目'];
  if (DAYL.length !== DAYS) throw new Error('first-two-weeks-japan: day labels');
  var dayX = function (d) { return 20 + d * DX; };
  var V1 = {
    days: [0, 8], b0: [1, 7], b1: [2, 7], b2: [3, 7], b3: [3, 7], b4: [3, 7], b5: [5, 7], b6: [6, 7], b7: [7, 7], b8: [7, 7], b9: [7, 7],
    qs: [2, 7], dl: [5, 7], m1: [8, 8]
  };
  var paint1 = function (a, k) {
    vis(a, k, V1);
    rows(a, 'q', 5, k >= 7 ? 5 : k >= 4 ? 3 : k >= 3 ? 2 : 1);
    rows(a, 'd', 4, k >= 7 ? 4 : k >= 6 ? 3 : 1);
    a.text(P + 'fv', k >= 7 ? 'v1.0 · ' + CORR + ' 件の訂正を反映' : 'v0.9 下書き');
    for (var d = 0; d < DAYS; d++) {
      var on = (k === 1 && d < 2) || (k === 2 && d === 1) || ((k === 3 || k === 4) && d >= 2 && d <= 4) || (k === 5 && d >= 3 && d <= 5) || (k === 6 && d >= 5 && d <= 6) || (k === 7 && d >= 7);
      onIf(a, on, 'dy' + d, 'tlearnadoma-p-now');
    }
    if (k === 2) a.flash(P + 'q0');
    if (k === 4) a.flash(P + 'q2');
    if (k === 5) a.flash(P + 'b5');
    if (k === 7) a.flash(ids('q3 q4'));
  };
  S.push({
    level: 'pro', id: 'first-two-weeks-japan', title: '日本の顧客案件での最初の2週間', pillar: '日本', file: 'first-two-weeks-japan.md',
    tag: '10日間：読み、質問を早めに送り、<b>業務ヒアリング</b>を行い、議事録を書き、<b>業務フロー図</b>を描いてレビューします。',
    code: N1.join('\n'),
    html:
      I(P + 'days', 20, 20, Array.apply(null, Array(DAYS)).map(function (x, d) {
        return '<div class="tlearnadoma-p-day" id="' + P + 'dy' + d + '" style="left:' + d * DX + 'px;width:' + DW + 'px">' + DAYL[d] + '</div>';
      }).join('') + '<div class="tlearnadoma-p-wk" style="left:0;width:' + (5 * DX - 6) + 'px">1週目</div><div class="tlearnadoma-p-wk" style="left:' + 5 * DX + 'px;width:' + (5 * DX - 6) + 'px">2週目</div>',
        { w: 760, h: 50, cls: 'tlearnadoma-p-tl hidden' }) +
      BLOCKS.map(function (b) {
        return I(P + b[0], dayX(b[1]), 82 + b[3] * 54, b[4], { w: b[2] * DX - (DX - DW), cls: 'tlearnadoma-p-blk ' + b[5] + ' hidden' });
      }).join('') +
      I(P + 'qs', 20, 200, '<div class="hd">質問票</div>' + [
        ['ヒアリング前に送付', Q.sent],
        ['その場で回答', Q.room],
        ['持ち帰り', Q.back],
        ['後で書面で回答', Q.later],
        ['2週間後も未決', OPEN]
      ].map(function (r, j) { return '<div class="field tlearnadoma-p-off" id="' + P + 'q' + j + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''),
        { w: 370, cls: 'card amber hidden' }) +
      I(P + 'dl', 410, 200, '<div class="hd">ここまでの成果物</div>' + [
        '議事録 × 3、顧客の確認済み',
        '業務フロー図(As-Is)<b id="' + P + 'fv"></b>',
        '用語集: ' + TERMS + ' 語',
        'QA 表：未決の質問 ' + OPEN + ' 件(担当者付き)'
      ].map(function (t, j) { return '<div class="tlearnadoma-p-li tlearnadoma-p-off" id="' + P + 'd' + j + '">' + t + '</div>'; }).join(''),
        { w: 370, cls: 'card green hidden' }) +
      moral('m1', '準備し、書き留め、顧客とレビューする'),
    steps: steps([
      [at1('# 日本の顧客案件での最初の2週間', 'Hoshi Foods の仕組みを学ぶ10営業日'), 'Aya のチームが Hoshi Foods の案件に参加します。設計が始まる前にビジネスを理解するための期間は<b>10営業日</b>です。', 3800],
      [at1('# 1〜2日目：まず読む', '- 提案書、旧システムのマニュアル、帳票の見本', '- キックオフ：目的、連絡先、日程'), '1〜2日目：<b>まず読みます</b>。提案書、旧システムのマニュアル、実際の帳票の見本。そしてキックオフで目的と連絡先を決めます。', 4000],
      [at1('# 質問は事前に送る', '- 42 問の質問票', '- 会議の前に同僚に確認できる'), 'Aya は 42 問の<b>質問票</b>を事前に送ります。会議の前に同僚に確認できるからです。', 4000],
      [at1('# 3〜5日目：業務ヒアリング', '- 部署ごとに1回：営業、倉庫、経理', '- 30 問はその場で回答'), '3〜5日目：部署ごとに<b>業務ヒアリング</b>。30 問はその場で回答が出ます。', 3800],
      [at1('- 12 問は確認のため持ち帰り'), '12 問は<b>持ち帰り</b>になります。その場の人が、答える前に他の人に確認するのです。その遅れを計画に入れておきます。', 4000],
      [at1('# 毎日の議事録', '- 議事録は翌朝に送付', '- 顧客が書面で確認・訂正'), '各回の後、Ken は翌朝に<b>議事録</b>を送ります。顧客は書面で確認または訂正します。', 4000],
      [at1('# 6〜7日目：描く', '- 業務フロー図、As-Is', '- 用語集：48 語'), '6〜7日目：チームは As-Is の<b>業務フロー図</b>を描き、用語集を 48 語に増やします。', 3800],
      [at1('# 8〜10日目：レビューと報告', '- 顧客とのレビュー：訂正 9 件', '- 持ち帰りの回答 7 件が届き、5 件は未決', '- 2週目の報告：フロー v1.0、用語集、未決の質問'), '8日目：顧客との<b>レビュー</b>で訂正が 9 件。10日目までに持ち帰りの回答が 7 件届き、5 件はまだ未決で、それぞれ担当者が付いています。', 4400],
      [at1('# まとめ', '- 準備し、書き留め、顧客とレビューする'), '<b>準備</b>し、書き留め、顧客とレビューしましょう。', 3200]
    ], paint1)
  });

  /* ======================= 2. The Misunderstanding That Cost a Sprint ======================= */
  var N2 = [
    '# スプリントを失った誤解',
    'チケットに欠けていた一語：単位',
    '',
    '# チケット',
    '- 「スタッフが注文数量を入力する」',
    '- チームは個数(バラ)だと思い込んだ',
    '- テストデータは作り物：1、2、3',
    '',
    '# スプリントレビューのデモ',
    '- Ueno-san が豆腐を 10 注文',
    '- システム：10 個、¥800',
    '- Ueno-san の意味は 12 個入りの 10 ケース',
    '- 正解：120 個、¥9,600',
    '',
    '# 波及',
    '- 在庫、価格、請求書、レポートがすべて誤り',
    '- 次のスプリントは手戻りに：4 人 × 10 日',
    '',
    '# 根本原因',
    '- 単位の用語集エントリがない',
    '- 誰も「10 って何が？」と聞かなかった',
    '- 実際の注文を例に使わなかった',
    '',
    '# 対策',
    '- 用語集：数量には単位がある。入数 = 1ケースの個数',
    '- 先週の実際の注文をテストデータに',
    '- ケースと個数の受け入れテスト',
    '',
    '# まとめ',
    '- 「10 って何が？」と聞く：単位は目の前に隠れている'
  ];
  var at2 = finder(N2, 'misunderstanding-sprint');
  var QTY = 10, IRISU = 12, PRICE = 80, TEAM = 4, SPRINT_DAYS = 10, DAY_RATE = 60000;
  var WRONG = { pcs: QTY, yen: QTY * PRICE }, RIGHT = { pcs: QTY * IRISU, yen: QTY * IRISU * PRICE };
  var PDAYS = TEAM * SPRINT_DAYS, COST = PDAYS * DAY_RATE;
  if (WRONG.yen !== 800 || RIGHT.pcs !== 120 || RIGHT.yen !== 9600 || RIGHT.yen / WRONG.yen !== IRISU || PDAYS !== 40 || COST !== 2400000)
    throw new Error('misunderstanding-sprint: data drifted');
  var RIPPLE = ['在庫の引き当て：12 分の 1', '注文明細ごとの価格', '請求書と締め日の処理', '売上レポートと KPI'];
  var V2 = {
    tk: [0, 7], scr: [2, 4], ue: [2, 3], rip: [4, 5], cost: [5, 6], root: [6, 7], fix: [7, 7], m2: [8, 8]
  };
  var paint2 = function (a, k) {
    vis(a, k, V2);
    rows(a, 't', 3, k >= 1 ? 3 : 1);
    a.text(P + 'ue', k >= 3 ? '10 は 10 <b>ケース</b>のことです！1ケースの入数は ' + IRISU + '.' : '豆腐を 10 お願いします。');
    tone(a, 'ue', k >= 3 ? 'red' : 'purple');
    a.text(P + 'sp', num(WRONG.pcs) + ' 個' + (k >= 3 ? ' ✗ → ' + num(RIGHT.pcs) + ' 個' : ''));
    a.text(P + 'sy', '¥' + num(WRONG.yen) + (k >= 3 ? ' ✗ → ¥' + num(RIGHT.yen) : ''));
    tone(a, 'scr', k >= 3 ? 'red' : 'blue');
    onIf(a, k >= 1 && k <= 6, 't1 t2', 'tlearnadoma-p-bad');
    onIf(a, k === 7, 'tk', 'tlearnadoma-p-fixed');
    a.text(P + 't1', k === 7 ? '数量はケース単位。入数は商品マスタから' : '思い込み：数量 = 個数(バラ)');
    a.text(P + 't2', k === 7 ? 'テストデータ：先週の実際の注文' : 'テストデータ：1、2、3(作り物)');
    a.text(P + 'tkh', k === 7 ? 'チケット #207 · 書き直し' : 'チケット #207 · スプリント 3');
    tone(a, 'tk', k === 7 ? 'green' : 'blue');
    if (k === 2) a.flash(P + 'scr');
    if (k === 3) a.flash(ids('sp sy'));
    if (k === 4) RIPPLE.forEach(function (r, j) { a.later(250 * j, function () { a.flash(P + 'r' + j); }); });
    if (k === 5) a.flash(P + 'cv');
  };
  S.push({
    level: 'pro', id: 'misunderstanding-sprint', title: 'スプリントを失った誤解', pillar: '事例', file: 'misunderstanding-sprint.md',
    tag: 'チームは<b>個数</b>で数え、顧客は<b>ケース</b>のつもりでした。単位一つの欠落でスプリントが丸ごと失われました。',
    code: N2.join('\n'),
    html:
      I(P + 'tk', 20, 20, '<div class="hd" id="' + P + 'tkh"></div>' +
        '<div class="tlearnadoma-p-li" id="' + P + 't0">スタッフが注文数量を入力する</div>' +
        '<div class="tlearnadoma-p-li tlearnadoma-p-off" id="' + P + 't1">思い込み：数量 = 個数(バラ)</div>' +
        '<div class="tlearnadoma-p-li tlearnadoma-p-off" id="' + P + 't2">テストデータ：1、2、3(作り物)</div>', { w: 290, cls: 'card blue hidden' }) +
      I(P + 'scr', 326, 20, '<div class="hd">注文入力 · デモ</div>' +
        '<div class="field"><i>品目</i><b>豆腐(絹ごし)</b></div><div class="field"><i>数量</i><b>' + QTY + '</b></div>' +
        '<div class="field"><i>在庫引き当て</i><b id="' + P + 'sp"></b></div><div class="field"><i>請求明細</i><b id="' + P + 'sy"></b></div>',
        { w: 300, cls: 'card blue hidden' }) +
      I(P + 'ue', 642, 30, '', { w: 138, cls: 'tlearnadoma-p-bub purple hidden' }) +
      I(P + 'rip', 20, 226, '<div class="hd">波及：手戻りリスト</div>' + RIPPLE.map(function (r, j) {
        return '<div class="tlearnadoma-p-li tlearnadoma-p-red" id="' + P + 'r' + j + '">' + r + '</div>';
      }).join(''), { w: 370, cls: 'card red hidden' }) +
      I(P + 'cost', 410, 226, '<div class="hd">一語欠けたコスト</div>' +
        '<div class="field"><i>手戻り</i><b>' + TEAM + ' 人 × ' + SPRINT_DAYS + ' 日 = ' + PDAYS + ' 人日</b></div>' +
        '<div class="tlearnadoma-p-big" id="' + P + 'cv">≈ ¥' + num(COST) + '</div>' +
        '<div class="tlearnadoma-p-sm">例示単価 1日 ¥' + num(DAY_RATE) + ' · 質問一つなら 5 分で済んだ</div>', { w: 370, cls: 'card amber hidden' }) +
      I(P + 'root', 20, 226, '<div class="hd">根本原因</div>' +
        '<div class="tlearnadoma-p-li">単位の用語集エントリがない</div>' +
        '<div class="tlearnadoma-p-li">誰も「10 って何が？」と聞かなかった</div>' +
        '<div class="tlearnadoma-p-li">実際の注文を例に使わなかった</div>', { w: 370, cls: 'card purple hidden' }) +
      I(P + 'fix', 410, 226, '<div class="hd">対策</div>' +
        '<div class="tlearnadoma-p-li">用語集：数量 + 単位(ケース / バラ)、入数 = ' + IRISU + '</div>' +
        '<div class="tlearnadoma-p-li">テストデータ：先週の実際の注文</div>' +
        '<div class="tlearnadoma-p-li tlearnadoma-p-code">入数 ' + IRISU + 'で ' + QTY + ' ケース注文 → ' + RIGHT.pcs + ' 個、¥' + num(RIGHT.yen) + '</div>', { w: 370, cls: 'card green hidden' }) +
      moral('m2', '「10 って何が？」と聞く：単位は目の前に隠れている'),
    steps: steps([
      [at2('# スプリントを失った誤解', 'チケットに欠けていた一語：単位', '# チケット', '- 「スタッフが注文数量を入力する」'), 'スプリント 3。チケット #207 は簡単そうです：「スタッフが<b>注文数量</b>を入力する」', 3400],
      [at2('- チームは個数(バラ)だと思い込んだ', '- テストデータは作り物：1、2、3'), 'チームは数量を<b>個数</b>(バラ)だと思い込みます。テストデータは作り物の 1、2、3。テストはすべて通ります。', 3800],
      [at2('# スプリントレビューのデモ', '- Ueno-san が豆腐を 10 注文', '- システム：10 個、¥800'), 'スプリントレビューで、Ueno-san が実際の注文を入力します：<b>豆腐 10</b>。システムは 10 個を引き当て、¥800 を請求します。', 3800],
      [at2('- Ueno-san の意味は 12 個入りの 10 ケース', '- 正解：120 個、¥9,600'), 'Ueno-san は顔をしかめます：10 とは 12 個入りの 10 <b>ケース</b>のこと。正解は 120 個で ¥9,600。12 倍です。', 4200],
      [at2('# 波及', '- 在庫、価格、請求書、レポートがすべて誤り'), '<b>波及</b>：在庫の引き当て、価格、請求書、レポートがすべて間違った単位を使っていました。', 3800],
      [at2('- 次のスプリントは手戻りに：4 人 × 10 日'), '次のスプリントは手戻りになります：4 人 × 10 日 = <b>40 人日</b>、例示単価で約 ¥2.4M です。', 4000],
      [at2('# 根本原因', '- 単位の用語集エントリがない', '- 誰も「10 って何が？」と聞かなかった', '- 実際の注文を例に使わなかった'), '<b>根本原因</b>：単位の用語集エントリがなく、誰も「10 って何が？」と聞かず、実際の注文を例に使わなかったこと。', 4200],
      [at2('# 対策', '- 用語集：数量には単位がある。入数 = 1ケースの個数', '- 先週の実際の注文をテストデータに', '- ケースと個数の受け入れテスト'), '<b>対策</b>：単位と入数(1ケースの個数)を書いた用語集エントリ、実際の注文のテストデータ、そして受け入れテスト。', 4200],
      [at2('# まとめ', '- 「10 って何が？」と聞く：単位は目の前に隠れている'), '<b>「10 って何が？」</b>と聞きましょう。単位は目の前に隠れています。', 3200]
    ], paint2)
  });

  /* ======================= 3. The Domain Map Deliverable ======================= */
  var N3 = [
    '# ドメインマップという成果物',
    'ビジネスの仕組みをまとめた1ページ',
    '',
    '# 学んだことから作る',
    '- 関係者とお金：誰が誰に何の対価を払うか',
    '- 主要業務：受注から入金まで',
    '- システムとデータ：5 システム、再入力の流れ 3',
    '- 計算式付きの KPI、ルールとリスク',
    '- 主要な用語と未決の質問',
    '',
    '# 顧客とレビューする',
    '- レビューのコメント 6 件、すべて対応',
    '- v1.0 を日付と責任者付きで保存',
    '',
    '# 誰が使うか',
    '- 新メンバー：最初のチケットまで 10 日ではなく 4 日',
    '- 見積もりと変更要求',
    '- IT と AI が役立つ場所を選ぶ',
    '',
    '# まとめ',
    '- 顧客とチームが共に合意する1ページ'
  ];
  var at3 = finder(N3, 'domain-map-deliverable');
  var MAP = { sales: 4800, margin: 15, procs: 6, systems: 5, retyped: 3, kpis: 4, risks: 5, terms: 48, open: 5 };
  var REVIEW = 6, ONBOARD = [10, 4];
  if (MAP.sales * MAP.margin / 100 !== 720 || MAP.retyped > MAP.systems || ONBOARD[0] - ONBOARD[1] !== 6 || REVIEW !== 6)
    throw new Error('domain-map-deliverable: data drifted');
  /* tiles: [key, x, y, w, h, title, body, tone] */
  var TILES = [
    ['t0', 34, 62, 256, 84, '関係者とお金', 'メーカー → Hoshi Foods → ' + num(1200) + ' 社の顧客 · 売上 ¥' + num(MAP.sales) + 'M、粗利率 ' + MAP.margin + '%', 'blue'],
    ['t1', 302, 62, 246, 84, '主要業務', '受注 → ピッキング → 出荷 → 配送 → 請求 → 入金', 'blue'],
    ['t2', 34, 154, 256, 74, 'システムとデータ', MAP.systems + ' システム · 再入力の流れ ' + MAP.retyped + ' 本', 'purple'],
    ['t3', 302, 154, 246, 74, 'KPIs', MAP.kpis + ' 個の KPI、それぞれに計算式', 'green'],
    ['t4', 34, 236, 256, 66, 'ルールとリスク', 'インボイス、HACCP、リコール · リスク ' + MAP.risks + ' 件', 'amber'],
    ['t5', 302, 236, 246, 66, '用語集', MAP.terms + ' 語 · JP / EN', 'green'],
    ['t6', 34, 310, 514, 66, '未決の質問', MAP.open + ' 件が未決。それぞれ担当者と期限付き：返品、リコール…', 'red']
  ];
  var V3 = {
    page: [0, 7], t0: [1, 7], t1: [2, 7], t2: [3, 7], t3: [4, 7], t4: [4, 7], t5: [5, 7], t6: [5, 7], rev: [6, 7], use: [7, 7], m3: [8, 8]
  };
  var paint3 = function (a, k) {
    vis(a, k, V3);
    a.text(P + 'pv', k >= 6 ? 'v1.0 · レビュー済み' : 'v0.9 · 下書き');
    tone(a, 'pv', k >= 6 ? 'green' : 'amber');
    onIf(a, k >= 6, 'page', 'tlearnadoma-p-ok');
    var fl = [null, 't0', 't1', 't2', 't3 t4', 't5 t6', null, null, null][k];
    if (fl) a.flash(ids(fl));
    if (k === 6) a.flash(P + 'rev');
    if (k === 7) a.flash(P + 'use');
  };
  S.push({
    level: 'pro', id: 'domain-map-deliverable', title: 'ドメインマップという成果物', pillar: '成果物', file: 'domain-map-deliverable.md',
    tag: '学んだことすべてを<b>1ページ</b>にまとめ、顧客とレビューし、バージョンを管理します。',
    code: N3.join('\n'),
    html:
      I(P + 'page', 20, 16, '<div class="tlearnadoma-p-ph"><b>Hoshi Foods · ドメインマップ</b><span class="chip amber" id="' + P + 'pv"></span></div>', { w: 540, h: 372, cls: 'tlearnadoma-p-page hidden' }) +
      TILES.map(function (t) {
        return I(P + t[0], t[1], t[2], '<div class="hd">' + t[5] + '</div><div class="tlearnadoma-p-tb">' + t[6] + '</div>', { w: t[3], h: t[4], cls: 'card ' + t[7] + ' tlearnadoma-p-tile hidden' });
      }).join('') +
      I(P + 'rev', 580, 16, '<div class="hd">顧客レビュー</div>' +
        '<div class="tlearnadoma-p-li">' + REVIEW + ' 件のコメント、すべて対応済み</div>' +
        '<div class="tlearnadoma-p-li">v1.0 · 日付入り · 責任者：Aya</div>' +
        '<div class="tlearnadoma-p-li">プロジェクト文書と一緒に保管</div>', { w: 200, cls: 'card green hidden' }) +
      I(P + 'use', 580, 196, '<div class="hd">誰が使うか</div>' +
        '<div class="tlearnadoma-p-li">新メンバーの Rin：最初のチケットまで <b>' + ONBOARD[1] + '</b> 日(以前は ' + ONBOARD[0] + ' 日)</div>' +
        '<div class="tlearnadoma-p-li">見積もりと変更要求</div>' +
        '<div class="tlearnadoma-p-li">IT と AI が役立つ場所</div>', { w: 200, cls: 'card blue hidden' }) +
      moral('m3', '顧客とチームが共に合意する1ページ'),
    steps: steps([
      [at3('# ドメインマップという成果物', 'ビジネスの仕組みをまとめた1ページ', '# 学んだことから作る'), 'ディスカバリーの最後に、Aya のチームは<b>ドメインマップ</b>を納めます。Hoshi Foods の仕組みをまとめた1ページです。', 3800],
      [at3('- 関係者とお金：誰が誰に何の対価を払うか'), 'まず<b>関係者とお金</b>：メーカー、Hoshi Foods、1,200 社の顧客。売上 ¥4,800M、粗利率 15%。', 3800],
      [at3('- 主要業務：受注から入金まで'), '次に<b>主要業務</b>。受注から入金までを、詳しい 業務フロー図 にリンクして載せます。', 3400],
      [at3('- システムとデータ：5 システム、再入力の流れ 3'), '<b>システムとデータ</b>：5 つのシステムと、まだ手で再入力している 3 つの流れ。', 3400],
      [at3('- 計算式付きの KPI、ルールとリスク'), '計算式付きの<b>KPI</b>と、仕事を形づくる<b>ルールとリスク</b>。', 3600],
      [at3('- 主要な用語と未決の質問'), '<b>用語集</b>と未決の質問。それぞれ担当者と期限付きです。未知は隠さず見せます。', 3800],
      [at3('# 顧客とレビューする', '- レビューのコメント 6 件、すべて対応', '- v1.0 を日付と責任者付きで保存'), '顧客が<b>レビュー</b>します：コメント 6 件、すべて対応。バージョン 1.0 を日付と責任者付きで保存します。', 3800],
      [at3('# 誰が使うか', '- 新メンバー：最初のチケットまで 10 日ではなく 4 日', '- 見積もりと変更要求', '- IT と AI が役立つ場所を選ぶ'), '<b>誰が使うか？</b>Rin のような新メンバーは早く立ち上がり、チームは見積もり、変更要求、IT と AI が役立つ場所選びに使います。', 4400],
      [at3('# まとめ', '- 顧客とチームが共に合意する1ページ'), '<b>顧客とチーム</b>が共に合意する1ページ。', 3200]
    ], paint3)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'first-two-weeks-japan': {
      facts: [
        ['業務ヒアリング', '業務ヒアリング：今どう仕事をしているかについて、部署ごとに行う構造化インタビュー'],
        ['業務フロー図', '業務フロー図：多くは部署ごとのスイムレーン。現行(As-Is)と新(To-Be)を描く'],
        ['議事録', '会議の記録。会議後すぐに送り、顧客が確認する。合意したことの書面の記録'],
        ['持ち帰り', '答える前に社内で確認するため質問を持ち帰ること。よくある普通のことなので、時間を見込んでおく'],
        ['質問票 / QA表', '事前に送る質問票と、未決の質問・担当者・回答を管理する QA 表']
      ],
      pitfalls: [
        '最初の会議で最終回答を期待すること。決定には先に社内の合意が要ることが多い。',
        '「全員いたから」と議事録を省くこと。2週間後には記憶が食い違う。',
        '日々の仕事をする人ではなく、プロジェクトの窓口だけに聞くこと。',
        'フロー図を一人で描き、「完成」してから見せること。'
      ],
      uses: [
        '日本のシステム案件のディスカバリーフェーズを計画する。',
        '顧客の期待をそろえる：顧客に何を、いつまでに求めるか。',
        '要件定義と基本設計へのインプットを作る。'
      ],
      interview: [
        { q: '日本の新しい顧客案件で、最初の2週間をどう計画しますか？', a: '既存の資料を読み、キックオフを行い、質問を事前に送り、部署ごとにヒアリングし、翌朝に議事録を送り、As-Is のフローと用語集を描いて顧客とレビューし、未決の質問を担当者付きで管理します。' },
        { q: '顧客の窓口が「確認して折り返します」と言い続けます。どう対応しますか？', a: '普通のこととして扱います：各項目を担当者と期限付きで QA 表に記録し、丁寧にフォローし、確認済みの部分で仕事を進めます。' }
      ]
    },
    'misunderstanding-sprint': {
      facts: [
        ['ケース / バラ', 'ケースとバラ：卸売の数量はケース、小売は個数のことが多い'],
        ['入数(いりすう)', '1ケースや1パックに入っている個数。商品マスタの重要な項目'],
        ['単位', 'どの数量にも単位が必要：個、ケース、kg、リットル。換算はマスタデータに置く'],
        ['受け入れテスト', '顧客の実例で書くテスト：Given(前提)、When(操作)、Then(結果)'],
        ['スプリントレビュー', 'スプリント終わりのデモ。ユーザーが成果物を試す、誤解を安く見つけられる最後の機会']
      ],
      pitfalls: [
        '規模や単位の誤りを隠す、作り物のテストデータ(1、2、3)。',
        '単位・範囲・例なしに項目名(「数量」)だけを書いたチケット。',
        '言わなかった顧客を責めること。聞くのはチームの仕事。',
        'コードだけ直して用語集を直さず、次のチームが同じ誤りを繰り返すこと。'
      ],
      uses: [
        '受け入れ基準に実例と単位を書いたチケットにする。',
        '根本原因と業務の変更を含む短い振り返りを行う。',
        '単位と換算の項目を早めにデータモデルに入れる。'
      ],
      interview: [
        { q: '要件の誤解と、その後に何を変えたかを教えてください。', a: '思い込み、どう見つかったか、コスト、根本原因(用語集エントリなし、作り物のテストデータ)、そして対策(用語集、実例、受け入れテスト)を説明します。' },
        { q: '単位や意味の誤りを、デモの前にどう見つけますか？', a: 'すべての数字に「何の？」と聞き、顧客の実際の書類を例に使い、顧客自身の数字で受け入れテストを書きます。' }
      ]
    },
    'domain-map-deliverable': {
      facts: [
        ['ドメインマップ', 'ビジネスの1ページの概要：関係者、お金、業務、システム、KPI、ルール、用語、未決の質問'],
        ['コンテキスト図', 'システムやビジネスを、周りの人やシステムと一緒に描いた図'],
        ['バージョン管理', '各版にバージョン、日付、責任者、変更一覧がある'],
        ['生きた文書', '一度書いて忘れるのではなく、チームが学ぶたびに更新する'],
        ['トレーサビリティ', '各部分が詳しい元資料にリンクする：フロー図、用語集、KPI シート、リスク登録簿']
      ],
      pitfalls: [
        '詳細の詰め込みすぎ。マップは詳細を指し示すもので、置き換えるものではない。',
        '完成して見せるために未決の質問を隠すこと。それが一番役立つ部分。',
        '責任者がおらず、1か月後には古くなること。',
        'ベンダーの言葉だけで書くこと。顧客自身の用語(JP / EN)を使う。'
      ],
      uses: [
        '新メンバーのオンボーディングを数週間ではなく1日で。',
        '見積もり、変更要求、AI ユースケースのスコープ決め。',
        '要件と基本設計のレビューで共有する出発点。'
      ],
      interview: [
        { q: '新しい顧客の1ページのドメインマップに何を載せますか？', a: '誰が誰に何の対価を払うか、主要業務、システムとデータの流れ、計算式付きの主要 KPI、主なルールとリスク、主要な用語、担当者付きの未決の質問です。' },
        { q: '最初の1か月の後もドメインマップを役立つものに保つには？', a: '責任者を決め、バージョンを付け、ヒアリングや変更要求のたびに更新し、オンボーディングや見積もりで使って、間違っていれば誰かが気づくようにします。' }
      ]
    }
  });
})();
