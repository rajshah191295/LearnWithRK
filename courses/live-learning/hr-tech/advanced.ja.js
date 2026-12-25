/* Human Resources & HR Tech track: Advanced lessons (level 'adv'): employee data privacy and access by role,
 * working-time rules coded in the attendance system (Japan's overtime caps), and AI in hiring with a fairness check.
 * Uses the THR helper kit from core.js. Notes are [key, text] pairs found by key.
 * Every step paints its full end state; every number comes from fixed data with checks that throw.
 * People, companies and figures are fictional examples. General education, not legal advice.
 * CSS: advanced.css (every class and id prefixed thrtech-). */
(function () {
  'use strict';
  var T = window.THR, I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;
  var S = [];

  /* ======================= 1. Employee data: privacy and access ======================= */
  var A_N = T.notes('hr-access', [
    ['h1', '# 従業員データは機微情報'],
    ['d1', '- 個人データ: 氏名、住所、銀行口座'],
    ['d2', '- 特に注意: 健康情報、マイナンバー'],
    ['s0', ''],
    ['h2', '# 役割ごとのアクセス (最小権限)'],
    ['r1', '- 各役割は仕事に必要な項目だけを見る'],
    ['r2', '- 管理職は自分のチームだけを見る'],
    ['r3', '- 健康診断の結果は管理職ではなく産業保健スタッフへ'],
    ['s1', ''],
    ['h3', '# マイナンバー'],
    ['m1', '- 使うのは税と社会保険の手続きだけ'],
    ['m2', '- 最少人数で、分けて保管し、閲覧はすべて記録'],
    ['s2', ''],
    ['h4', '# 保管・見直し・削除'],
    ['k1', '- アクセス権は四半期ごとに見直す'],
    ['k2', '- 記録は法律が求める期間だけ保管し、その後削除'],
    ['s3', ''],
    ['h5', '# まとめ'],
    ['t1', '必要な人だけ: 役割ごと、項目ごと、期限つきで']
  ]);
  var A_F = ['連絡先', '給与', '口座', '健康', 'マイナンバー'];
  var A_R = ['同僚', '管理職', '人事', '給与計算', '産業保健'];
  /* who may see which field (1 = yes) */
  var A_M = [[1, 0, 0, 0, 0], [1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [1, 1, 1, 0, 1], [1, 0, 0, 1, 0]];
  var A_CELLS = A_F.length * A_R.length, A_OPEN = T.sum(A_M.map(function (r) { return T.sum(r); }));
  var A_HR = 6, A_IT = 2, A_PAYROLL = 2, A_BEFORE = A_HR + A_IT, A_EMP = 412;
  T.check(A_CELLS === 25 && A_OPEN === 11 && T.pct(A_OPEN / A_CELLS, 0) === '44%' && A_BEFORE === 8, 'hr-access');
  var A_ALL = ['thrtech-ac-grid', 'thrtech-ac-count', 'thrtech-ac-log', 'thrtech-ac-side', 'thrtech-ac-moral'];
  /* mode: 'blank' | 'flat' | n (rows filled with the target rights); hot: columns to highlight */
  var aGrid = function (a, mode, hot) {
    hot = hot || [];
    var h = '<div class="thrtech-gh"></div>' + A_F.map(function (c, j) { return '<div class="thrtech-gh' + (hot.indexOf(j) >= 0 ? ' thrtech-hot' : '') + '">' + c + '</div>'; }).join('');
    A_R.forEach(function (r, i) {
      h += '<div class="thrtech-gr">' + r + '</div>';
      A_F.forEach(function (c, j) {
        var cls = 'thrtech-cell', t = '·';
        if (mode === 'flat') { cls += ' thrtech-open'; t = '✓'; }
        else if (typeof mode === 'number' && i < mode) { cls += A_M[i][j] ? ' thrtech-ok' : ' thrtech-ng'; t = A_M[i][j] ? '✓' : '✗'; }
        if (hot.indexOf(j) >= 0) cls += ' thrtech-hotc';
        h += '<div class="' + cls + '">' + t + '</div>';
      });
    });
    a.text('thrtech-ac-grid', h);
  };
  var aShow = function (a, side, extra) { a.text('thrtech-ac-side', side); paint(a, A_ALL, ['thrtech-ac-grid', 'thrtech-ac-side'].concat(extra || [])); };
  S.push({
    level: 'adv', id: 'hr-access', title: '従業員データ: プライバシーとアクセス', pillar: 'プライバシー', file: 'access.md',
    tag: '人事システムは会社の中でも特に機微なデータを持ちます。各役割には<b>仕事に必要な項目だけ</b>を与え、それ以外は記録します。',
    code: A_N.code,
    html: I('thrtech-ac-grid', 14, 26, '', { w: 452, cls: 'thrtech-grid thrtech-acgrid hidden' }) +
      I('thrtech-ac-count', 14, 252, '', { w: 452, cls: 'thrtech-tag gray hidden' }) +
      I('thrtech-ac-log', 14, 292, '', { w: 452, cls: 'card gray thrtech-card thrtech-log hidden' }) +
      T.side('thrtech-ac-side') +
      T.moral('thrtech-ac-moral', '必要な人だけ: 役割ごと、項目ごと、期限つきで'),
    steps: [
      { line: A_N.at('h1', 'd1'), say: f('クモフーズの人事システムには<b>{0}</b>人分の従業員記録があります。誰がどの部分を見てよいのでしょうか。', A_EMP), run: function (a) {
        aGrid(a, 'blank');
        aShow(a, hd('人事記録の中身') + li('氏名・住所・電話: 多くの人が必要とします。') + li('給与と銀行口座: 必要な人はわずかです。') +
          li('行は役割、列はデータの種類です。マスを一つずつ埋めていきます。'));
      }, wait: 3600 },
      { line: A_N.at('d2'), say: '<b>特に注意</b>が必要なデータが2種類あります。健康情報と、税と社会保障のための日本の個人番号であるマイナンバーです。', run: function (a) {
        aGrid(a, 'blank', [3, 4]);
        aShow(a, hd('特に注意が必要なデータ') + li('<b>健康情報</b> (健診結果、病気) は、日本の個人情報保護法で「要配慮個人情報」にあたります。') +
          li('<b>マイナンバー</b>には専用の法律があり、使える目的が限られています。'));
      }, wait: 4000 },
      { line: A_N.at('h2'), say: f('古いやり方: すべてを見られる「人事」ロールが一つだけ。人事スタッフ{0}人とIT管理者{1}人が、マイナンバーまで全項目を開けました。', A_HR, A_IT), run: function (a) {
        aGrid(a, 'flat');
        a.text('thrtech-ac-count', f('開放: <b>{0} / {0}</b> マス', A_CELLS));
        a.rm('thrtech-ac-count', T.TONES); a.add('thrtech-ac-count', 'red');
        aShow(a, hd('一つのロールで全部') + li(f('<b>{0}</b>人が全従業員のマイナンバーを見られます。', A_BEFORE), 'thrtech-no') +
          li('パスワードが一つ盗まれるだけで、会社全体が漏れます。'), 'thrtech-ac-count');
      }, wait: 4000 },
      { line: A_N.at('r1', 'r2'), say: '<b>最小権限</b>: 何もない状態から始め、各仕事に必要なものだけを足します。同僚は連絡先だけ、管理職は自分のチームに限って給与も見ます。', run: function (a) {
        aGrid(a, 2);
        aShow(a, hd('人ではなく役割で') + li('同僚: 社内名簿だけ。') + li('管理職: 昇給の検討のため、<b>自分のチーム</b>の給与。') +
          li('これは行単位のルールです。同じ項目でも、見られる従業員は一部だけです。'));
      }, wait: 4200 },
      { line: A_N.at('r1'), say: '人事は判断のため連絡先と給与を見ます。<b>給与計算</b>はさらに、給与を払い届出をするため銀行口座とマイナンバーが必要です。', run: function (a) {
        aGrid(a, 4);
        aShow(a, hd('人事と給与計算') + li('人事: 採用・異動・評価のための連絡先と給与。') +
          li('給与計算: 振込のための口座、税と社会保険の届出のためのマイナンバー。') + li('どちらも健康診断の結果は不要です。', 'thrtech-yes'));
      }, wait: 4000 },
      { line: A_N.at('r3'), say: f('健康診断の結果は<b>産業保健スタッフ</b>だけへ。これで{1}マス中{0}マス ({2}) が開き、どれにも理由があります。', A_OPEN, A_CELLS, T.pct(A_OPEN / A_CELLS, 0)), run: function (a) {
        aGrid(a, 5);
        a.text('thrtech-ac-count', f('開放: <b>{0} / {1}</b> マス ({2})', A_OPEN, A_CELLS, T.pct(A_OPEN / A_CELLS, 0)));
        a.rm('thrtech-ac-count', T.TONES); a.add('thrtech-ac-count', 'green');
        aShow(a, hd('健康情報') + li('管理職が知るのは「軽い仕事が必要」ということで、診断名ではありません。') +
          li('開いているマスは、どれも仕事で説明できます。', 'thrtech-yes'), 'thrtech-ac-count');
      }, wait: 4000 },
      { line: A_N.at('h3', 'm1', 'm2'), say: f('マイナンバー: 開けるのは<b>給与計算スタッフ{0}人</b>だけになり、{1}人から減りました。分けて保管し、マスク表示し、届出にだけ使います。', A_PAYROLL, A_BEFORE), run: function (a) {
        aGrid(a, 5, [4]);
        a.text('thrtech-ac-count', f('マイナンバーを見られる人: {0} → <b>{1}</b>', A_BEFORE, A_PAYROLL));
        a.rm('thrtech-ac-count', T.TONES); a.add('thrtech-ac-count', 'green');
        aShow(a, hd('マイナンバーのルール') + li('税と社会保険の手続きのためにだけ集める。') + li('暗号化した別の保管場所に置き、マスクして表示する。') +
          li('その手続きに不要になったら削除する。'), 'thrtech-ac-count');
      }, wait: 4200 },
      { line: A_N.at('h4', 'k1', 'k2'), say: '機微なデータの閲覧はすべて<b>記録</b>されます。アクセス権は四半期ごとに見直し、法定の保存期間が終わった記録は削除します。', run: function (a) {
        aGrid(a, 5);
        a.text('thrtech-ac-log', hd('アクセスログ') + fld('10:12 · 給与計算 · E-1042', 'マイナンバー閲覧') + fld('10:15 · 管理職 · E-0877', '給与 (自チーム)') +
          fld('10:31 · 人事 · E-1042', '健康: 拒否', 'thrtech-bad'));
        aShow(a, hd('長くきれいに保つ') + li('四半期の見直し: その人はまだその役割が必要か?') + li('退職者のアクセスは最終日に終了。') +
          li('古い記録は「念のため」残さず、予定どおり削除。'), 'thrtech-ac-log');
      }, wait: 4200 },
      { line: A_N.at('h5', 't1'), say: '必要な人だけ: <b>役割ごと、項目ごと、期限つきで</b>。良い人事ソフトでは、これがおまけではなく標準です。', run: function (a) {
        aGrid(a, 5);
        aShow(a, hd('設計チェック') + li('開いているマスはすべて仕事に結びついているか?') + li('機微なデータの閲覧はすべて記録されているか?') + li('各記録に削除する日が決まっているか?'), 'thrtech-ac-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Working-time rules in the attendance system ======================= */
  var B_N = T.notes('overtime-rules', [
    ['h1', '# 労働時間のルール (日本)'],
    ['d1', '法定労働時間: 1日8時間、週40時間'],
    ['d2', '残業には労使協定 (36協定) が必要'],
    ['s0', ''],
    ['h2', '# 残業の上限'],
    ['c1', '- 原則の上限: 月45時間、年360時間'],
    ['c2', '- 特別条項: 45時間超は年6か月まで'],
    ['c3', '- 単月100時間未満 (休日労働を含む)'],
    ['c4', '- 2〜6か月の平均: 80時間以内'],
    ['c5', '- 年間の残業: 720時間以内'],
    ['s1', ''],
    ['h3', '# 割増賃金'],
    ['p1', '- 残業 × 1.25、月60時間超は × 1.5'],
    ['s2', ''],
    ['h4', '# システムがすること'],
    ['a1', '- すべての期間の組み合わせを毎日チェック'],
    ['a2', '- 違反の後ではなく前に警告'],
    ['s3', ''],
    ['h5', '# まとめ'],
    ['t1', 'ルールをコードに、違反の前に警告を']
  ]);
  /* Ken's overtime hours (including holiday work), January to June */
  var B_MON = ['1月', '2月', '3月', '4月', '5月', '6月'], B_H = [40, 58, 72, 86, 82, 44];
  var B_PX = 2.4, B_BASE = 330, B_X0 = 70, B_DX = 64, B_BW = 44;
  var bY = function (h) { return Math.round(B_BASE - h * B_PX); };
  var avg = function (from, to) { var s = B_H.slice(from, to + 1); return T.sum(s) / s.length; };
  var B_OVER45 = B_H.filter(function (h) { return h > 45; }).length, B_YTD = T.sum(B_H);
  var B_NEED = 80 * 2 - B_H[3];
  var B_RATE = 2500, B_OT60 = 60 * B_RATE * 1.25, B_OTX = (B_H[3] - 60) * B_RATE * 1.5, B_APR = B_OT60 + B_OTX;
  T.check(avg(2, 3) === 79 && avg(1, 3) === 72 && avg(0, 3) === 64 && avg(3, 4) === 84 && avg(2, 4) === 80 && B_NEED === 74 &&
    B_OVER45 === 4 && B_YTD === 382 && Math.max.apply(null, B_H) < 100 && B_OT60 === 187500 && B_OTX === 97500 && B_APR === 285000, 'overtime-rules');
  var B_B = T.ids('thrtech-ot-b', 6), B_M = T.ids('thrtech-ot-m', 6), B_L = ['thrtech-ot-l45', 'thrtech-ot-l80', 'thrtech-ot-l100'];
  var B_ALL = B_B.concat(B_M, B_L, ['thrtech-ot-axis', 'thrtech-ot-cap', 'thrtech-ot-avg', 'thrtech-ot-side', 'thrtech-ot-moral']);
  /* n bars shown; tones: per bar 'blue' | 'amber' | 'red' */
  var bBars = function (a, n, tones) {
    B_H.forEach(function (h, k) {
      var on = k < n;
      a.css('thrtech-ot-b' + k, 'top', (on ? bY(h) : B_BASE) + 'px');
      a.css('thrtech-ot-b' + k, 'height', (on ? B_BASE - bY(h) : 0) + 'px');
      T.tone(a, 'thrtech-ot-b' + k, (tones && tones[k]) || (h > 45 ? 'amber' : 'blue'));
    });
  };
  var bShow = function (a, n, lines, side, extra) {
    a.text('thrtech-ot-side', side);
    paint(a, B_ALL, B_B.slice(0, n).concat(B_M, lines.map(function (k) { return B_L[k]; }), ['thrtech-ot-axis', 'thrtech-ot-cap', 'thrtech-ot-side'], extra || []));
  };
  S.push({
    level: 'adv', id: 'overtime-rules', title: '勤怠システムに組み込む労働時間のルール', pillar: 'コンプライアンス', file: 'overtime.md',
    tag: '日本の残業は、月・年・<b>複数月の平均</b>で上限が決まっています。良い勤怠システムはすべての期間を確かめ、違反の前に警告します。',
    code: B_N.code,
    html: I('thrtech-ot-cap', 20, 22, 'ケン · 月ごとの残業時間', { w: 440, cls: 'thrtech-cap hidden' }) +
      I('thrtech-ot-axis', 40, B_BASE, '', { w: 420, h: 2, cls: 'thrtech-axis hidden' }) +
      B_H.map(function (h, k) {
        return I('thrtech-ot-b' + k, B_X0 + B_DX * k, B_BASE, '<span>' + h + '</span>', { w: B_BW, h: 0, cls: 'thrtech-bar thrtech-vbar blue hidden' }) +
          I('thrtech-ot-m' + k, B_X0 + B_DX * k - 6, B_BASE + 6, B_MON[k], { w: B_BW + 12, cls: 'thrtech-cap thrtech-mid hidden' });
      }).join('') +
      I('thrtech-ot-l45', 40, bY(45), '<span>45時間</span>', { w: 420, h: 2, cls: 'thrtech-hline amber hidden' }) +
      I('thrtech-ot-l80', 40, bY(80), '<span>80時間</span>', { w: 420, h: 2, cls: 'thrtech-hline red hidden' }) +
      I('thrtech-ot-l100', 40, bY(100), '<span>100時間</span>', { w: 420, h: 2, cls: 'thrtech-hline red hidden' }) +
      I('thrtech-ot-avg', 160, 358, '', { w: 300, cls: 'thrtech-tag red hidden' }) +
      T.side('thrtech-ot-side') +
      T.moral('thrtech-ot-moral', 'ルールをコードに、違反の前に警告を'),
    steps: [
      { line: B_N.at('h1', 'd1'), say: '勤怠システムは出勤と退勤をすべて記録します。法定の<b>1日8時間・週40時間</b>を超える労働が残業です。', run: function (a) {
        bBars(a, 1);
        bShow(a, 1, [], hd('ケン、店舗のチームリーダー') + li(f('1月: 残業<b>{0}時間</b>。', B_H[0])) +
          li('棒1本が1か月の残業です (休日労働を含む)。'));
      }, wait: 3600 },
      { line: B_N.at('d2', 'h2', 'c1'), say: '残業は従業員との<b>36協定</b>があって初めて認められます。原則の上限は月45時間、年360時間です。', run: function (a) {
        bBars(a, 3);
        bShow(a, 3, [0], hd('36協定') + li('労働基準法第36条にちなんだ名前です。') +
          li('原則の上限: 月<b>45時間</b>、年<b>360時間</b>。') + li(f('2月の{0}時間と3月の{1}時間は45時間を超えています。', B_H[1], B_H[2]), 'thrtech-no'));
      }, wait: 4000 },
      { line: B_N.at('c2', 'c3'), say: f('<b>特別条項</b>があれば繁忙月はさらに働けますが、年6か月までで、1か月100時間以上は決して認められません。4月: {0}時間。', B_H[3]), run: function (a) {
        bBars(a, 4);
        bShow(a, 4, [0, 2], hd('特別条項') + kv([['45時間を超えた月', f('6か月中{0}か月', 3)], ['最も多い月', f('{0}時間 (上限: 100未満)', B_H[3])]]) +
          li('どちらの上限も休日労働を含みます。'));
      }, wait: 4000 },
      { line: B_N.at('c4'), say: f('いちばん難しいルール: 2〜6か月のどの<b>平均</b>も80時間以内でなければなりません。4月末時点ではすべて合格で、3〜4月は{0}時間です。', avg(2, 3)), run: function (a) {
        bBars(a, 4);
        a.text('thrtech-ot-avg', f('5月は<b>{0}時間</b>以内に抑える必要', B_NEED));
        a.rm('thrtech-ot-avg', T.TONES); a.add('thrtech-ot-avg', 'amber');
        bShow(a, 4, [0, 1, 2], hd('4月末時点の複数月平均') +
          kv([['3〜4月', f('{0}時間 ✓', avg(2, 3))], ['2〜4月', f('{0}時間 ✓', avg(1, 3))], ['1〜4月', f('{0}時間 ✓', avg(0, 3))]]) +
          li(f('予測: 80 × 2 − {0} = 5月に使えるのは<b>{1}時間</b>。', B_H[3], B_NEED), 'thrtech-yes'), 'thrtech-ot-avg');
      }, wait: 4400 },
      { line: B_N.at('c4'), say: f('警告に誰も動きませんでした。5月は{0}時間で、4〜5月の平均は<b>{1}時間</b>。単月で100時間に達した月がなくても、法律違反です。', B_H[4], avg(3, 4)), run: function (a) {
        bBars(a, 5, [null, null, null, 'red', 'red']);
        a.text('thrtech-ot-avg', f('4〜5月の平均: <b>{0}時間</b> &gt; 80時間', avg(3, 4)));
        a.rm('thrtech-ot-avg', T.TONES); a.add('thrtech-ot-avg', 'red');
        bShow(a, 5, [0, 1, 2], hd('違反') + kv([['4〜5月', f('{0}時間 ✗', avg(3, 4))], ['3〜5月', f('{0}時間 ✓', avg(2, 4))]]) +
          li('ちょうど80時間は合格: 上限は「80時間以内」です。') + li('一つの期間が違反すれば十分アウト。システムはすべてを確かめる必要があります。', 'thrtech-no'), 'thrtech-ot-avg');
      }, wait: 4400 },
      { line: B_N.at('c2', 'c5'), say: f('6月は{0}時間に下がりました。6か月の合計は{1}時間で年720時間の上限を下回り、45時間超の月は6か月の枠のうち{2}か月です。', B_H[5], B_YTD, B_OVER45), run: function (a) {
        bBars(a, 6, [null, null, null, 'red', 'red']);
        bShow(a, 6, [0, 1, 2], hd('年初から') + kv([['1〜6月の残業', f('{0}時間', B_YTD)], ['年間の上限', '720時間'], ['45時間を超えた月', f('6か月中{0}か月', B_OVER45)]]) +
          li('残りの期間で45時間を超えてよい月は、あと2か月だけです。'));
      }, wait: 4000 },
      { line: B_N.at('h3', 'p1'), say: f('賃金も変わります。月<b>60時間</b>を超える残業は1.25ではなく1.5倍。ケンの4月の残業代: <b>{0}</b>。', yen(B_APR)), run: function (a) {
        bBars(a, 6, [null, null, null, 'red', 'red']);
        bShow(a, 6, [0], hd(f('4月の賃金 · 時給{0}', yen(B_RATE))) +
          kv([['60時間 × 1.25', yen(B_OT60)], [f('{0}時間 × 1.5', B_H[3] - 60), yen(B_OTX)], ['残業代', yen(B_APR), 1]]) +
          li('このルールは今では会社の規模を問わず適用されます。'));
      }, wait: 4200 },
      { line: B_N.at('h4', 'a1', 'a2'), say: 'そこでシステムは<b>すべての期間を毎日</b>確かめ、まだ間に合ううちに管理職へ警告し、ルールを破るシフトの追加を止めます。', run: function (a) {
        bBars(a, 6, [null, null, null, 'red', 'red']);
        bShow(a, 6, [0, 1, 2], hd('良い勤怠ソフト') + li('2〜6か月のすべての期間を毎日、予測つきでチェック。') +
          li('上限を超える前に管理職と人事へアラート。') + li('月80時間を超えると、本人は医師の面接指導を申し出られます。'));
      }, wait: 4200 },
      { line: B_N.at('h5', 't1'), say: 'ルールをコードにし、すべての期間を確かめ、<b>違反の前に警告</b>します。翌月に見つける報告では遅すぎます。', run: function (a) {
        bBars(a, 6, [null, null, null, 'red', 'red']);
        bShow(a, 6, [0, 1, 2], hd('コードにする5つの上限') + li('原則の上限 45時間 / 360時間') + li('45時間超は6か月まで') + li('単月100時間未満 · 平均80時間 · 年720時間'), 'thrtech-ot-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. AI in hiring, with guardrails ======================= */
  var C_N = T.notes('ai-hiring', [
    ['h1', '# 人事のAI'],
    ['u1', '- 書類選考、日程調整、離職リスク、ヘルプデスク'],
    ['u2', '- 人について決めるときはリスクが高い'],
    ['s0', ''],
    ['h2', '# 結果を確かめる'],
    ['o1', '- グループごとの選考通過率'],
    ['o2', '- インパクト比 = 低い率 ÷ 高い率'],
    ['o3', '- 0.8未満 (5分の4ルール): 調べる'],
    ['s1', ''],
    ['h3', '# 原因を見つけて直す'],
    ['f1', '- 過去の採用から学んだ代理変数'],
    ['f2', '- 取り除き、学習し直し、もう一度テスト'],
    ['s2', ''],
    ['h4', '# ガードレール'],
    ['g1', '- モデルは順位をつけ、人が決める'],
    ['g2', '- 候補者に伝え、説明し、見直しを認める'],
    ['g3', '- EU AI法: 採用のAIは高リスク'],
    ['s3', ''],
    ['h5', '# まとめ'],
    ['t1', 'グループ別に結果を確かめ、人が責任を持つ']
  ]);
  /* [group, applicants, passed before fix, passed after fix] */
  var C_G = [['グループA', 360, 108, 96], ['グループB', 240, 42, 54]];
  var C_APPS = C_G[0][1] + C_G[1][1], C_PASS = C_G[0][2] + C_G[1][2], C_PASS2 = C_G[0][3] + C_G[1][3];
  var C_R1 = C_G.map(function (g) { return g[2] / g[1]; }), C_R2 = C_G.map(function (g) { return g[3] / g[1]; });
  var C_IR1 = C_R1[1] / C_R1[0], C_IR2 = C_R2[1] / C_R2[0];
  T.check(C_APPS === 600 && C_PASS === 150 && C_PASS2 === 150 && T.pct(C_R1[0]) === '30.0%' && T.pct(C_R1[1]) === '17.5%' &&
    T.pct(C_R2[0]) === '26.7%' && T.pct(C_R2[1]) === '22.5%' && C_IR1.toFixed(2) === '0.58' && C_IR2.toFixed(2) === '0.84', 'ai-hiring');
  var C_U = [['書類選考', 'red'], ['面接の日程調整', 'green'], ['離職リスク', 'amber'], ['人事ヘルプデスクBot', 'blue']];
  /* features: [name, proxy?] */
  var C_FT = [['食品衛生の資格', 0], ['シフトに入れる日', 0], ['卒業からの年数', 1], ['1年超のブランク', 1], ['過去の採用者と同じ学校', 1]];
  var C_PX = 600; /* px per 100% selection rate */
  var C_UI = T.ids('thrtech-ai-u', 4), C_P = T.ids('thrtech-ai-p', 3), C_W = T.ids('thrtech-ai-w', 2);
  var C_BL = T.ids('thrtech-ai-bl', 2), C_BB = T.ids('thrtech-ai-b', 2);
  var C_ALL = C_UI.concat(C_P, C_BL, C_BB, ['thrtech-ai-ratio', 'thrtech-ai-feat', 'thrtech-ai-side', 'thrtech-ai-moral']);
  var cBars = function (a, rates) {
    C_G.forEach(function (g, k) {
      a.css('thrtech-ai-b' + k, 'width', (rates ? Math.round(rates[k] * C_PX) : 0) + 'px');
      a.text('thrtech-ai-b' + k, '<span>' + (rates ? T.pct(rates[k]) : '') + '</span>');
    });
  };
  var cRatio = function (a, ir) {
    a.text('thrtech-ai-ratio', f('インパクト比 <b>{0}</b>', ir.toFixed(2)));
    T.tone(a, 'thrtech-ai-ratio', ir < 0.8 ? 'red' : 'green');
  };
  var cFeat = function (a, mode) {
    a.text('thrtech-ai-feat', hd('モデルが重視するもの') + '<div class="thrtech-feats">' + C_FT.map(function (ft) {
      var c = 'chip ' + (ft[1] && mode ? (mode === 'cut' ? 'gray thrtech-cut' : 'red') : 'blue');
      return '<span class="' + c + '">' + ft[0] + '</span>';
    }).join('') + '</div>');
  };
  var cShow = function (a, o) {
    mark(a, C_UI, o.use ? ['thrtech-ai-u0'] : [], 'thrtech-on');
    a.text('thrtech-ai-side', o.side);
    var on = C_UI.concat('thrtech-ai-side');
    if (o.pipe) on = on.concat(C_P);
    if (o.rates) on = on.concat(C_BL, C_BB);
    if (o.ratio) on.push('thrtech-ai-ratio');
    if (o.feat) on.push('thrtech-ai-feat');
    if (o.moral) on.push('thrtech-ai-moral');
    paint(a, C_ALL, on); wires(a, C_W, o.pipe ? C_W : []);
    cBars(a, o.rates);
  };
  S.push({
    level: 'adv', id: 'ai-hiring', title: '採用のAI: ガードレールつきの書類選考', pillar: 'AI', file: 'ai-hiring.md',
    tag: 'AIは600通の履歴書を数秒で仕分けますが、昔の偏りを写すこともあります。<b>グループ別に結果を確かめ</b>、決定は人が行います。',
    code: C_N.code,
    html: svg(wire('thrtech-ai-w0', T.line(144, 121, 166, 121), {}) + wire('thrtech-ai-w1', T.line(300, 121, 322, 121), {})) +
      C_U.map(function (u, k) { return I('thrtech-ai-u' + k, 14 + 114 * k, 22, '<b>' + u[0] + '</b>', { w: 106, h: 50, cls: 'thrtech-node ' + u[1] + ' hidden' }); }).join('') +
      I('thrtech-ai-p0', 14, 96, '<b>応募者</b><small>' + num(C_APPS) + ' 件</small>', { w: 130, h: 50, cls: 'thrtech-node gray hidden' }) +
      I('thrtech-ai-p1', 170, 96, '<b>選考モデル</b><small>スコア 0〜100</small>', { w: 130, h: 50, cls: 'thrtech-node purple hidden' }) +
      I('thrtech-ai-p2', 326, 96, '<b>採用担当</b><small>' + f('上位{0}件を確認', C_PASS) + '</small>', { w: 130, h: 50, cls: 'thrtech-node green hidden' }) +
      C_G.map(function (g, k) {
        return I('thrtech-ai-bl' + k, 14, 172 + 44 * k, f('{0} · {1}', g[0], g[1]), { w: 108, h: 34, cls: 'thrtech-blab hidden' }) +
          I('thrtech-ai-b' + k, 130, 172 + 44 * k, '', { w: 0, h: 34, cls: 'thrtech-bar ' + (k ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      I('thrtech-ai-ratio', 326, 196, '', { w: 140, cls: 'thrtech-tag red hidden' }) +
      I('thrtech-ai-feat', 14, 264, '', { w: 452, cls: 'card gray thrtech-card hidden' }) +
      T.side('thrtech-ai-side') +
      T.moral('thrtech-ai-moral', 'グループ別に結果を確かめ、人が責任を持つ'),
    steps: [
      { line: C_N.at('h1', 'u1', 'u2'), say: 'AIは今や多くの人事ツールに入っています。リスクは用途しだいで、ヘルプデスクの回答は低く、<b>人についての決定</b>は高くなります。', run: function (a) {
        cShow(a, { side: hd('よくある4つの使い方') + li('<b>書類選考</b>: 応募者に順位をつけ、誰にチャンスがあるかを決めます。', 'thrtech-no') +
          li('<b>離職リスク</b>: 辞めそうな人を示します。扱いに注意。') + li('<b>日程調整</b>と<b>ヘルプデスク</b>: 時間を節約し、リスクは低め。', 'thrtech-yes') });
      }, wait: 4000 },
      { line: C_N.at('u1'), say: f('クモフーズは選考モデルを導入します。<b>{0}</b>通の履歴書を採点し、上位{1}件が採用担当へ回ります。', num(C_APPS), C_PASS), run: function (a) {
        cShow(a, { use: 1, pipe: 1, side: hd('選考の流れ') + li('ベンダーは過去の採用者の履歴書でモデルを学習させました。') +
          li('採用担当が何日も読む手間を省きます。') + li('でも、その選び方は公平でしょうか?') });
      }, wait: 3800 },
      { line: C_N.at('h2', 'o1'), say: f('<b>結果</b>を確かめます。グループAの通過率は{0}、グループBは{1}しかありません。モデルはグループを見ていないのに、差は大きいのです。', T.pct(C_R1[0]), T.pct(C_R1[1])), run: function (a) {
        cShow(a, { use: 1, pipe: 1, rates: C_R1, side: hd('通過率 = 通過 ÷ 応募') +
          kv(C_G.map(function (g, k) { return [g[0], f('{0} ÷ {1} = {2}', g[2], g[1], T.pct(C_R1[k]))]; })) +
          li('性別や年齢層などのグループは、公平性の監視のためだけに別途集めます。') });
      }, wait: 4200 },
      { line: C_N.at('o2', 'o3'), say: f('インパクト比 = {0} ÷ {1} = <b>{2}</b>。0.8未満なら、米国の採用指針の「5分の4ルール」は「調べよ」と言います。', T.pct(C_R1[1]), T.pct(C_R1[0]), C_IR1.toFixed(2)), run: function (a) {
        cRatio(a, C_IR1);
        cShow(a, { use: 1, pipe: 1, rates: C_R1, ratio: 1, side: hd('インパクト比') + li(f('{0} ÷ {1} = <b>{2}</b>', T.pct(C_R1[1]), T.pct(C_R1[0]), C_IR1.toFixed(2)), 'thrtech-no') +
          li('0.8未満は警告であって、偏りの証拠ではありません。') + li('意味するのは「止まって理由を調べる」ことです。') });
      }, wait: 4200 },
      { line: C_N.at('h3', 'f1'), say: '原因: モデルは過去の採用者から学び、卒業からの年数やブランクなど、グループと連動する<b>代理変数</b>を拾っていました。', run: function (a) {
        cRatio(a, C_IR1); cFeat(a, 'proxy');
        cShow(a, { use: 1, pipe: 1, rates: C_R1, ratio: 1, feat: 1, side: hd('代理変数') + li('中立に見えて、年齢や家族の介護、経歴と連動します。') +
          li('過去の採用の傾向が、未来のルールになってしまいます。', 'thrtech-no') });
      }, wait: 4200 },
      { line: C_N.at('f2'), say: f('代理変数を外し、学習し直して再テスト: {0}と{1}、比は<b>{2}</b>。通過は変わらず{3}件で、仕事に関係するスキルで選ばれます。', T.pct(C_R2[0]), T.pct(C_R2[1]), C_IR2.toFixed(2), C_PASS2), run: function (a) {
        cRatio(a, C_IR2); cFeat(a, 'cut');
        cShow(a, { use: 1, pipe: 1, rates: C_R2, ratio: 1, feat: 1, side: hd('修正の後') +
          kv(C_G.map(function (g, k) { return [g[0], f('{0} ÷ {1} = {2}', g[3], g[1], T.pct(C_R2[k]))]; })) +
          li(f('インパクト比<b>{0}</b>で、0.8を上回りました。', C_IR2.toFixed(2)), 'thrtech-yes') });
      }, wait: 4200 },
      { line: C_N.at('h4', 'g1', 'g2'), say: 'ガードレール: モデルは<b>順位をつけ</b>、採用担当が<b>決めます</b>。候補者にはAIの利用を伝え、主な理由を示し、人による見直しを求められるようにします。', run: function (a) {
        cRatio(a, C_IR2); cFeat(a, 'cut');
        cShow(a, { use: 1, pipe: 1, rates: C_R2, ratio: 1, side: hd('人が責任を持つ') + li('採用担当は低スコアの履歴書も一部読みます。') +
          li('不採用にはすべて、人が説明できる理由があります。') + li('公平性は毎月テストし直します。データは変わるからです。', 'thrtech-yes') });
      }, wait: 4200 },
      { line: C_N.at('g3'), say: '法律も追いついてきています。<b>EU AI法</b>は採用や労務管理のAIを高リスクとします。日本では個人情報保護法がデータに適用され、政府のAIガイドラインが公平性を求めています。', run: function (a) {
        cRatio(a, C_IR2);
        cShow(a, { use: 1, pipe: 1, rates: C_R2, ratio: 1, side: hd('ルールと契約') + li('EU AI法: 採用のAIは「高リスク」で、テスト・記録・人による監督の義務があります。') +
          li('日本: 応募者データには個人情報保護法が適用され、AI事業者ガイドラインは公平性と透明性を求めています。') +
          li('契約: ベンダーはテスト結果を共有し、監査を認めること。') });
      }, wait: 4400 },
      { line: C_N.at('h5', 't1'), say: '<b>グループ別に</b>結果を確かめ、代理変数を外し、人についての決定には必ず人が責任を持ちます。', run: function (a) {
        cRatio(a, C_IR2);
        cShow(a, { use: 1, pipe: 1, rates: C_R2, ratio: 1, moral: 1, side: hd('AIを使い始める前に') + li('どんな決定に関わるか?') + li('公平性をどう、どのくらいの頻度でテストするか?') + li('誰がその判断を覆せるか?') });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hr-access': {
      facts: [['最小権限', '各役割には仕事に必要なアクセスだけを与え、初期状態では何も与えないこと'],
        ['役割ベースのアクセス制御 (RBAC)', '権限は役割 (管理職、給与計算など) に与え、人には役割を割り当てる'],
        ['要配慮個人情報', '健康や病歴など、特に保護が必要なデータを指す日本の用語 (要配慮個人情報)'],
        ['マイナンバー', '日本の12桁の個人番号。雇用主は税と社会保険の手続きのためにだけ集める']],
      pitfalls: ['人事チーム全員に一つの「人事管理者」ロールを与え、誰もがすべてを見られる。',
        '健康診断の結果を直属の管理職に送る。',
        'マイナンバーカードのコピーを共有フォルダやメールに残す。'],
      uses: ['新しい人事システムの稼働時にロールを設計する。',
        '監査やセキュリティのチームが求める四半期ごとのアクセス見直し。'],
      interview: [{ q: '管理職が自分のチームの健康診断結果を見たいと言います。どうしますか?', a: '結果そのものは断ります。産業保健スタッフが結果を見て、軽作業など必要な働き方だけを管理職に伝えます。健康情報は特に注意が必要で、必要な人にだけ共有します。' }]
    },
    'overtime-rules': {
      facts: [['36協定 (サブロク協定)', '労働基準法第36条に基づく労使協定。残業をさせる前に必要'],
        ['原則の上限', '月45時間、年360時間'],
        ['特別条項の上限', '単月100時間未満、2〜6か月平均80時間以内 (どちらも休日労働を含む)、年720時間、45時間超は年6か月まで'],
        ['割増賃金', '25%以上。月60時間を超える残業は50%以上']],
      pitfalls: ['単月だけを確かめ、2〜6か月の平均を見落とす。',
        '100時間と80時間のチェックから休日労働を外す。',
        '違反を防ぐ予測ではなく、1か月後に違反を見つける報告。'],
      uses: ['勤怠ソフトでアラートとシフトの制限を設定する。',
        '管理職と衛生委員会への毎月の労働時間レポート。'],
      interview: [{ q: '3月72時間、4月86時間。5月の残業はどこまでできますか?', a: '最大74時間です。そうすれば4〜5月の平均が80時間以内に収まります (80 × 2 − 86)。システムは4月末に管理職へ警告すべきです。' }]
    },
    'ai-hiring': {
      facts: [['選考通過率', 'グループごとの、通過した候補者 ÷ 応募した候補者'],
        ['インパクト比', '低いグループの通過率 ÷ 高いグループの通過率'],
        ['5分の4ルール', '米国の採用指針: インパクト比が0.8未満なら、不利な影響があるおそれを示す'],
        ['代理変数', '中立に見えて、保護される属性と強く連動する入力']],
      pitfalls: ['性別や年齢を見ていないから、モデルは公平だと思い込む。',
        '公平性を導入時に一度だけテストし、その後は確かめない。',
        '人が確認しないまま、モデルに候補者を不採用にさせる。'],
      uses: ['選考ツールを買う前のベンダー調査。',
        '人事と法務への毎月の公平性レポート。'],
      interview: [{ q: 'グループAの通過率は30%、グループBは17.5%です。どう結論しますか?', a: 'インパクト比は0.58で、目安の0.8を下回ります。偏りの証拠ではありませんが、必ず調べます。代理変数を探し、学習データを確かめ、直して再テストしてからモデルを使います。' }]
    }
  });
})();
