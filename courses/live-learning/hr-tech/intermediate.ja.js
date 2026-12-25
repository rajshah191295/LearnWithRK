/* Human Resources & HR Tech track: Intermediate lessons (level 'mid'): the HR systems map (sample architecture),
 * the hiring funnel in an ATS, and payroll as data (a simplified gross-to-net example checked in code).
 * Uses the THR helper kit from core.js. Notes are [key, text] pairs found by key.
 * Every step paints its full end state; every number comes from fixed data with checks that throw.
 * People, companies and figures are fictional examples; rates are example rates, not official tables.
 * CSS: intermediate.css (every class and id prefixed thrtech-). */
(function () {
  'use strict';
  var T = window.THR, I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;
  var S = [];

  /* ======================= 1. The HR systems map ======================= */
  var A_N = T.notes('hr-systems', [
    ['h1', '# 人事システムの全体図'],
    ['d1', '人事システム = 人に関する基幹システム'],
    ['d2', '誰が、どの職務で、どの契約で働いているか'],
    ['s0', ''],
    ['h2', '# データの流れ'],
    ['f1', '- ATS → 人事システム: 採用者が従業員になる'],
    ['f2', '- 人事システム → ID管理: 初日にアカウント作成、最終日に停止'],
    ['f3', '- 人事システム → タレント・勤怠: 人とチーム'],
    ['f4', '- 勤怠 → 給与計算: 労働時間'],
    ['f5', '- 給与計算 → 会計、銀行、行政'],
    ['s1', ''],
    ['h3', '# 連携のルール'],
    ['r1', '- すべてのシステムで一つの社員番号'],
    ['r2', '- 各項目のオーナーは一つのシステム'],
    ['r3', '- すべてのインターフェースを監視'],
    ['s2', ''],
    ['h4', '# まとめ'],
    ['t1', '人事システムが源、ほかはそれを購読する']
  ]);
  /* nodes: [key, name, sub, tone, x, y] (HRIS is drawn as a database) */
  var A_NODE = [['ats', 'ATS', 'candidates', 'green', 14, 35], ['idp', 'ID管理', 'ITアカウント', 'gray', 330, 35],
    ['tal', 'タレント・研修', '目標、評価', 'purple', 14, 180], ['att', '勤怠', '打刻、休暇', 'amber', 330, 180],
    ['acc', '会計', 'journals', 'blue', 14, 320], ['pay', '給与計算', '総支給 → 手取り', 'red', 172, 320], ['ext', '銀行・行政', '振込、届出', 'gray', 330, 320]];
  var A_NW = 116, A_NH = 50;
  /* wires: [from point, to point, label] */
  var A_WIRE = [[100, 85, 196, 170], [264, 170, 360, 85], [170, 205, 134, 205], [290, 205, 326, 205],
    [230, 242, 230, 316], [362, 230, 276, 316], [170, 345, 134, 345], [290, 345, 326, 345]];
  var A_IF = A_WIRE.length;
  T.check(A_IF === 8 && A_NODE.length === 7, 'hr-systems');
  var A_B = A_NODE.map(function (n) { return 'thrtech-sy-' + n[0]; }), A_W = T.ids('thrtech-sy-w', A_IF);
  var A_ALL = A_B.concat(['thrtech-sy-hris', 'thrtech-sy-side', 'thrtech-sy-moral']);
  var aOn = function (a, keys) { mark(a, A_B, keys.map(function (k) { return 'thrtech-sy-' + k; }), 'thrtech-on'); };
  var aBase = function (a, on, w, side) {
    aOn(a, on); a.text('thrtech-sy-side', side);
    paint(a, A_ALL, A_B.concat('thrtech-sy-hris thrtech-sy-side')); wires(a, A_W, w);
  };
  var aW = function (list) { return list.map(function (k) { return 'thrtech-sy-w' + k; }); };
  S.push({
    level: 'mid', id: 'hr-systems', title: '人事システムの全体図', pillar: 'アーキテクチャ', file: 'systems.md',
    tag: 'サンプルのアーキテクチャ: <b>人事システム</b>が基幹システムで、ATS、ID管理、勤怠、給与計算がそこへデータをやり取りします。',
    code: A_N.code,
    html: svg(A_WIRE.map(function (p, k) { return wire('thrtech-sy-w' + k, T.line(p[0], p[1], p[2], p[3]), {}); }).join('')) +
      A_NODE.map(function (n) { return I('thrtech-sy-' + n[0], n[4], n[5], '<b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: A_NW, h: A_NH, cls: 'thrtech-node ' + n[3] + ' hidden' }); }).join('') +
      I('thrtech-sy-hris', 172, 168, '<b>人事システム</b><small>基幹システム</small>', { w: 116, h: 74, cls: 'thrtech-db hidden' }) +
      T.side('thrtech-sy-side') +
      T.moral('thrtech-sy-moral', '人事システムが源、ほかはそれを購読する'),
    steps: [
      { line: A_N.at('h1'), say: '中規模の会社は、人事を<b>いくつものシステム</b>で回しています。この図は典型的なサンプル構成です。', run: function (a) {
        aBase(a, [], [], hd('1つを囲む7つのシステム') + li('箱はそれぞれ別の製品やモジュールで、ベンダーが違うこともよくあります。') +
          li('線は<b>インターフェース</b>、つまりデータが行き来する場所です。'));
      }, wait: 3400 },
      { line: A_N.at('d1', 'd2'), say: '中央にあるのが基幹システムの<b>人事システム</b>: 誰が、どの職務で、どの上司の下で、どの契約で働いているか。', run: function (a) {
        aBase(a, [], [], hd('人事システム: 基幹システム') + kv([['社員番号', 'E-1042'], ['職務・等級', '店舗リーダー、G3'], ['管理職', 'E-0877'], ['契約', 'フルタイム']]) +
          li('2つのシステムで人の情報が食い違ったら、人事システムが正です。', 'thrtech-yes'));
        a.flash('thrtech-sy-hris');
      }, wait: 3800 },
      { line: A_N.at('h2', 'f1'), say: '候補者が内定を承諾すると、<b>ATS</b>が採用者を人事システムに送ります。誰も名前を二度入力しません。', run: function (a) {
        aBase(a, ['ats'], aW([0]), hd('採用イベント') + li('ATS → 人事システム: 氏名、職務、入社日、提示した給与。') + li('候補者の記録が、新しい番号を持つ従業員の記録になります。'));
        a.send('thrtech-sy-ats', 'thrtech-sy-hris', 'new hire');
      }, wait: 3600 },
      { line: A_N.at('f2'), say: '人事システムは<b>ID管理</b>システムに、初日の前にアカウントを作り、最終日に閉じるよう伝えます。', run: function (a) {
        aBase(a, ['ats', 'idp'], aW([0, 1]), hd('入社・異動・退職') + li('入社: 役割に応じたアカウントとアクセス。') + li('異動: 新しい職務に合わせてアクセスを変更。') +
          li('退職: 最終日にすべて停止。', 'thrtech-no'));
        a.send('thrtech-sy-hris', 'thrtech-sy-idp', 'accounts');
      }, wait: 3800 },
      { line: A_N.at('f3'), say: 'タレントと勤怠のシステムは、人事システムから<b>人とチーム</b>を読みます。誰が誰の部下で、誰がどのシフトか。', run: function (a) {
        aBase(a, ['ats', 'idp', 'tal', 'att'], aW([0, 1, 2, 3]), hd('人のデータ配信') + li('タレント: 組織図、目標、評価サイクル。') + li('勤怠: 就業規則、シフト、休暇残高。'));
        a.send('thrtech-sy-hris', 'thrtech-sy-tal', 'org'); a.send('thrtech-sy-hris', 'thrtech-sy-att', 'people');
      }, wait: 3600 },
      { line: A_N.at('f4'), say: '毎月、<b>給与計算</b>は人事システムから給与データを、勤怠から労働時間を受け取ります。', run: function (a) {
        aBase(a, ['ats', 'idp', 'tal', 'att', 'pay'], aW([0, 1, 2, 3, 4, 5]), hd('給与計算の入力') + li('人事システムから: 給与、手当、税と保険の情報。') +
          li('勤怠から: 労働時間、残業、深夜労働、取得した休暇。'));
        a.send('thrtech-sy-att', 'thrtech-sy-pay', 'hours'); a.send('thrtech-sy-hris', 'thrtech-sy-pay', 'pay data');
      }, wait: 3600 },
      { line: A_N.at('f5'), say: '給与計算は会計に<b>仕訳</b>を、銀行に振込ファイルを、税務署と保険の窓口に届出を送ります。', run: function (a) {
        aBase(a, A_NODE.map(function (n) { return n[0]; }), A_W, hd('給与計算の出力') + li('会計: 部門別の人件費と未払額。') +
          li('銀行: 給料日に従業員1人1件の振込。') + li('行政: 税と社会保険の届出。'));
        a.send('thrtech-sy-pay', 'thrtech-sy-acc', 'journal'); a.send('thrtech-sy-pay', 'thrtech-sy-ext', 'transfers');
      }, wait: 3800 },
      { line: A_N.at('h3', 'r1', 'r2', 'r3'), say: f('これで<b>{0}本のインターフェース</b>です。どれにも共通の社員番号、項目ごとの明確なオーナー、そして監視が必要です。', A_IF), run: function (a) {
        aBase(a, A_NODE.map(function (n) { return n[0]; }), A_W, hd(f('インターフェース{0}本', A_IF)) + li('入社と退職は<b>リアルタイム</b> (API、イベント): アクセスはすぐ変える必要があります。') +
          li('労働時間と給与結果は<b>バッチ</b> (夜間や月次のファイル)。') + li('インターフェースの失敗は、間違った給与明細か、開いたままのアカウントを意味します。', 'thrtech-no'));
      }, wait: 4200 },
      { line: A_N.at('h4', 't1'), say: '人事システムが<b>源</b>で、ほかのシステムはすべてそれを購読します。ここが正しければ、ほかもそろいます。', run: function (a) {
        aBase(a, A_NODE.map(function (n) { return n[0]; }), A_W, hd('設計チェック') + li('人に関する基幹システムはちょうど一つか?') + li('一人の人を社員番号で7つのシステムすべて追えるか?'));
        a.show('thrtech-sy-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The hiring funnel ======================= */
  var B_N = T.notes('hiring-funnel', [
    ['h1', '# 採用ファネル'],
    ['d1', 'ATSはすべての候補者を段階ごとに追う'],
    ['s0', ''],
    ['h2', '# 段階ごとの人数と通過率'],
    ['c1', '- 応募 → 書類通過 → 面接 → 内定 → 承諾'],
    ['c2', '- 通過率 = 次の段階 ÷ この段階'],
    ['c3', '- いちばん大きい漏れから直す'],
    ['s1', ''],
    ['h3', '# 採用者はどこから来るか'],
    ['o1', '- 採用経路: チャネルごとの歩留まり'],
    ['s2', ''],
    ['h4', '# 速さとコスト'],
    ['k1', '- 採用リードタイム: 求人開始 → 内定承諾'],
    ['k2', '- 採用単価 = 採用コスト合計 ÷ 採用人数'],
    ['s3', ''],
    ['h5', '# きれいなデータ'],
    ['q1', '- 自由記述ではなく評価シートと不採用理由'],
    ['q2', '- 不採用者のデータは予定どおり削除'],
    ['s4', ''],
    ['h6', '# まとめ'],
    ['t1', '段階ごとに測り、いちばん大きい漏れを直す']
  ]);
  var B_ST = [['応募', 600], ['書類通過', 150], ['面接', 40], ['内定', 10], ['承諾', 8]];
  var B_CONV = B_ST.slice(1).map(function (s, k) { return s[1] / B_ST[k][1]; });
  /* sources: [channel, applicants, hires] */
  var B_SRC = [['求人サイト', 500, 3], ['リファラル', 60, 3], ['人材紹介会社', 40, 2]];
  var B_DAYS = [['書類選考', 7], ['面接', 18], ['内定', 6], ['意思決定', 7]], B_TTH = T.sum(B_DAYS.map(function (d) { return d[1]; }));
  var B_COST = [['求人サイト', 1000000], ['紹介手数料', 3500000], ['採用担当の工数', 500000]], B_CTOT = T.sum(B_COST.map(function (c) { return c[1]; }));
  var B_HIRES = B_ST[4][1], B_CPH = B_CTOT / B_HIRES;
  T.check(T.sum(B_SRC.map(function (s) { return s[1]; })) === B_ST[0][1] && T.sum(B_SRC.map(function (s) { return s[2]; })) === B_HIRES &&
    B_CONV.map(function (c) { return T.pct(c); }).join() === '25.0%,26.7%,25.0%,80.0%' && B_TTH === 38 && B_CTOT === 5000000 && B_CPH === 625000, 'hiring-funnel');
  var B_X = 124, B_MAXW = 300, B_ROWY = function (k) { return 34 + 60 * k; };
  var B_W = function (n) { return Math.round(36 + B_MAXW * n / B_ST[0][1]); };
  var B_L = T.ids('thrtech-fn-l', 5), B_B = T.ids('thrtech-fn-b', 5), B_C = T.ids('thrtech-fn-c', 4);
  var B_ALL = B_L.concat(B_B, B_C, ['thrtech-fn-tag', 'thrtech-fn-side', 'thrtech-fn-moral']);
  var bBars = function (a, n, hot) {
    B_ST.forEach(function (s, k) { a.css('thrtech-fn-b' + k, 'width', (k < n ? B_W(s[1]) : 0) + 'px'); });
    mark(a, B_C, (hot || []).map(function (k) { return 'thrtech-fn-c' + k; }), 'thrtech-on');
  };
  var bShow = function (a, n, conv, extra) {
    paint(a, B_ALL, B_L.concat(B_B.slice(0, n), conv ? B_C : [], ['thrtech-fn-side'], extra || []));
  };
  S.push({
    level: 'mid', id: 'hiring-funnel', title: 'ATSの採用ファネル', pillar: '採用', file: 'funnel.md',
    tag: 'ATSは採用を、測れる<b>ファネル</b>に変えます: 段階ごとの人数、通過率、経路、採用リードタイム、採用単価。',
    code: B_N.code,
    html: B_ST.map(function (s, k) {
      return I('thrtech-fn-l' + k, 10, B_ROWY(k), s[0], { w: 106, h: 40, cls: 'thrtech-blab hidden' }) +
        I('thrtech-fn-b' + k, B_X, B_ROWY(k), '<span>' + num(s[1]) + '</span>', { w: 0, h: 40, cls: 'thrtech-bar ' + (k === 4 ? 'green' : 'blue') + ' hidden' });
    }).join('') +
      B_CONV.map(function (c, k) { return I('thrtech-fn-c' + k, 372, B_ROWY(k + 1) + 8, '↓ ' + T.pct(c), { w: 82, cls: 'thrtech-tag gray hidden' }); }).join('') +
      I('thrtech-fn-tag', 10, 334, '', { w: 450, cls: 'thrtech-tag amber hidden' }) +
      T.side('thrtech-fn-side') +
      T.moral('thrtech-fn-moral', '段階ごとに測り、いちばん大きい漏れを直す'),
    steps: [
      { line: B_N.at('h1', 'd1'), say: 'クモフーズは店舗スタッフを採用中です。候補者は全員<b>ATS</b>の中にいて、段階・経路・履歴を持っています。', run: function (a) {
        bBars(a, 1);
        a.text('thrtech-fn-side', hd('一つのパイプライン') + li(f('今シーズンは<b>{0}</b>人が応募しました。', num(B_ST[0][1]))) +
          li('ATSは書類通過、面接、内定、採用、不採用のすべての動きを日付つきで記録します。'));
        bShow(a, 1);
      }, wait: 3400 },
      { line: B_N.at('h2', 'c1'), say: f('段階ごとに数が減ります: 応募{0}人、承諾{1}人。この形が<b>ファネル</b>です。', num(B_ST[0][1]), B_HIRES), run: function (a) {
        bBars(a, 5);
        a.text('thrtech-fn-side', hd('段階ごとの人数') + kv(B_ST.map(function (s) { return [s[0], num(s[1])]; })));
        bShow(a, 5);
      }, wait: 3600 },
      { line: B_N.at('c2'), say: '<b>通過率</b> = 次の段階 ÷ この段階。何人かだけでなく、どこで候補者が抜けるかがわかります。', run: function (a) {
        bBars(a, 5);
        a.text('thrtech-fn-side', hd('通過率') + kv(B_CONV.map(function (c, k) { return [B_ST[k][0] + ' → ' + B_ST[k + 1][0], T.pct(c)]; })) +
          li(f('全体: {0} ÷ {1} = <b>{2}</b>', B_HIRES, num(B_ST[0][1]), T.pct(B_HIRES / B_ST[0][1]))));
        bShow(a, 5, true);
      }, wait: 3800 },
      { line: B_N.at('c3'), say: f('いちばん大きい漏れは<b>書類選考</b>で、通過は{0}だけ。もっと明確な求人広告なら、少なくても質の高い応募が集まります。', T.pct(B_CONV[0], 0)), run: function (a) {
        bBars(a, 5, [0, 3]);
        a.text('thrtech-fn-side', hd('漏れを読む') + li(f('書類通過{0}: 広告が合わない人を集めていないか?', T.pct(B_CONV[0], 0)), 'thrtech-no') +
          li(f('内定承諾{0}: 辞退した2人に理由を聞く。', T.pct(B_CONV[3], 0))));
        bShow(a, 5, true);
      }, wait: 3800 },
      { line: B_N.at('h3', 'o1'), say: '<b>経路</b>で分けると、リファラルは応募者の5%が採用になり、求人サイトは1%未満です。', run: function (a) {
        bBars(a, 5);
        a.text('thrtech-fn-side', hd('採用経路') + kv(B_SRC.map(function (s) { return [s[0], f('{0} → {1} ({2})', s[1], s[2], T.pct(s[2] / s[1]))]; })) +
          li('紹介会社も歩留まりは良いですが、1件ごとに高い手数料がかかります。'));
        bShow(a, 5, true);
      }, wait: 3800 },
      { line: B_N.at('h4', 'k1'), say: f('<b>採用リードタイム</b>は{0}日。そのうち面接に{1}日かかり、待つ間に良い候補者はほかの内定を受けてしまいます。', B_TTH, B_DAYS[1][1]), run: function (a) {
        bBars(a, 5);
        a.text('thrtech-fn-tag', f('採用リードタイム: <b>{0}日</b>', B_TTH) + ' = ' + B_DAYS.map(function (d) { return d[1]; }).join(' + '));
        a.text('thrtech-fn-side', hd('段階ごとの日数') + kv(B_DAYS.map(function (d) { return [d[0], f('{0}日', d[1])]; }).concat([['採用リードタイム', f('{0}日', B_TTH), 1]])));
        bShow(a, 5, true, 'thrtech-fn-tag');
      }, wait: 3800 },
      { line: B_N.at('k2'), say: f('<b>採用単価</b> = 採用コスト合計 ÷ 採用人数 = {0} ÷ {1} = <b>{2}</b>。', yen(B_CTOT), B_HIRES, yen(B_CPH)), run: function (a) {
        bBars(a, 5);
        a.text('thrtech-fn-tag', f('採用単価: {0} ÷ {1} = <b>{2}</b>', yen(B_CTOT), B_HIRES, yen(B_CPH)));
        a.text('thrtech-fn-side', hd('今シーズンの採用コスト') + kv(B_COST.map(function (c) { return [c[0], yen(c[1])]; }).concat([['合計', yen(B_CTOT), 1]])) +
          li('社内の工数も数えないと、数字が実際より良く見えます。'));
        bShow(a, 5, true, 'thrtech-fn-tag');
      }, wait: 4000 },
      { line: B_N.at('h5', 'q1', 'q2'), say: '数字はデータの質しだいです。<b>評価シート</b>と決まった不採用理由を使い、古い候補者データは予定どおり削除します。', run: function (a) {
        bBars(a, 5);
        a.text('thrtech-fn-side', hd('きれいなATSデータ') + li('全候補者に同じ基準の評価シート。') + li('不採用理由は自由記述ではなく決まったリストから。') +
          li('不採用者のデータは方針で決めた期間だけ保管。', 'thrtech-yes'));
        bShow(a, 5, true);
      }, wait: 4000 },
      { line: B_N.at('h6', 't1'), say: '<b>段階ごとに</b>測り、いちばん大きい漏れから直します。', run: function (a) {
        bBars(a, 5, [0]);
        a.text('thrtech-fn-side', hd('採用の4つのKPI') + li('段階ごとの通過率') + li('採用経路') + li(f('採用リードタイム ({0}日)', B_TTH)) + li(f('採用単価 ({0})', yen(B_CPH))));
        bShow(a, 5, true, 'thrtech-fn-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Payroll as data: gross to net ======================= */
  var C_N = T.notes('gross-to-net', [
    ['h1', '# データとしての給与計算'],
    ['d1', '入力 + ルール → 給与明細'],
    ['d2', '簡略化した例。料率は例です'],
    ['s0', ''],
    ['h2', '# 支給'],
    ['e1', '- 基本給 (人事システムから)'],
    ['e2', '- 残業代 = 時間 × 時給 × 1.25'],
    ['e3', '- 通勤手当 (一定額まで非課税)'],
    ['e4', '= 総支給額'],
    ['s1', ''],
    ['h3', '# 控除'],
    ['x1', '- 社会保険: 健康保険、厚生年金、雇用保険'],
    ['x2', '- 所得税: 毎月源泉徴収'],
    ['x3', '- 住民税: 市区町村が決めた定額'],
    ['s2', ''],
    ['h4', '# 差引支給額 (手取り)'],
    ['n1', '手取り = 総支給 − 控除合計'],
    ['n2', 'チェック: 合計は毎月一致しなければならない'],
    ['s3', ''],
    ['h5', '# まとめ'],
    ['t1', '給与明細の各行は、データと日付つきのルール']
  ]);
  var C_BASE = 320000, C_HRS = 160, C_RATE = C_BASE / C_HRS, C_OTH = 10, C_PREM = 1.25, C_OT = C_OTH * C_RATE * C_PREM, C_COMM = 15000;
  var C_GROSS = C_BASE + C_OT + C_COMM;
  /* example social insurance rates (employee share), simplified to actual pay instead of the standard monthly grade */
  var C_SIR = [['健康保険', 0.05], ['厚生年金', 0.0915], ['雇用保険', 0.0055]];
  var C_SIV = C_SIR.map(function (r) { return Math.round(C_GROSS * r[1]); }), C_SI = T.sum(C_SIV);
  var C_TAXABLE = C_GROSS - C_COMM - C_SI, C_TAXR = 0.03, C_TAX = Math.floor(C_TAXABLE * C_TAXR), C_RES = 15000;
  var C_DED = C_SI + C_TAX + C_RES, C_NET = C_GROSS - C_DED;
  T.check(C_RATE === 2000 && C_OT === 25000 && C_GROSS === 360000 && C_SIV.join() === '18000,32940,1980' && C_SI === 52920 &&
    C_TAXABLE === 292080 && C_TAX === 8762 && C_NET === 283318 && C_NET + C_DED === C_GROSS, 'gross-to-net');
  /* the split bar: [id, amount, tone, label] */
  var C_SEG = [['thrtech-gn-s0', C_NET, 'green', '手取り'], ['thrtech-gn-s1', C_SI, 'amber', '社会保険'], ['thrtech-gn-s2', C_TAX, 'red', '所得税'], ['thrtech-gn-s3', C_RES, 'purple', '住民税']];
  T.check(C_SEG.map(function (s) { return T.pct(s[1] / C_GROSS); }).join() === '78.7%,14.7%,2.4%,4.2%', 'gross-to-net split');
  var C_BX = 330, C_BW = 450;
  var C_ALL = ['thrtech-gn-earn', 'thrtech-gn-ded', 'thrtech-gn-side', 'thrtech-gn-leg', 'thrtech-gn-moral'].concat(C_SEG.map(function (s) { return s[0]; }));
  /* earnings rows shown: n (0..4); deductions rows: m (0..4) */
  var cSlip = function (a, n, m) {
    var e = [['基本給', yen(C_BASE)], [f('残業 {0}時間', C_OTH), yen(C_OT)], ['通勤手当', yen(C_COMM)], ['総支給額', yen(C_GROSS)]];
    a.text('thrtech-gn-earn', hd('給与明細 · 森 愛子 · 12月') + e.map(function (r, k) { return fld(r[0], r[1], k >= n ? 'thrtech-off' : k === 3 ? 'thrtech-good' : ''); }).join(''));
    var d = [['社会保険', '−' + yen(C_SI)], ['所得税', '−' + yen(C_TAX)], ['住民税', '−' + yen(C_RES)], ['手取り', yen(C_NET)]];
    a.text('thrtech-gn-ded', hd('控除 → 手取り') + d.map(function (r, k) { return fld(r[0], r[1], k >= m ? 'thrtech-off' : k === 3 ? 'thrtech-good' : ''); }).join(''));
  };
  var cBar = function (a, on) {
    var x = C_BX;
    C_SEG.forEach(function (s) {
      var w = on ? Math.round(s[1] / C_GROSS * C_BW) : 0;
      a.css(s[0], 'left', x + 'px'); a.css(s[0], 'width', w + 'px'); x += w;
    });
  };
  var cShow = function (a, bar, extra) {
    cBar(a, bar);
    paint(a, C_ALL, ['thrtech-gn-earn', 'thrtech-gn-ded', 'thrtech-gn-side'].concat(bar ? C_SEG.map(function (s) { return s[0]; }).concat('thrtech-gn-leg') : [], extra || []));
  };
  S.push({
    level: 'mid', id: 'gross-to-net', title: 'データとしての給与計算: 総支給から手取りまで', pillar: '給与計算', file: 'gross-to-net.md',
    tag: '簡略化した給与明細の計算例: <b>支給</b>が総支給額になり、<b>控除</b>で手取りになります。どの行もルールに従います。',
    code: C_N.code,
    html: I('thrtech-gn-earn', 14, 22, '', { w: 300, cls: 'card blue thrtech-card thrtech-slip hidden' }) +
      I('thrtech-gn-ded', 14, 202, '', { w: 300, cls: 'card amber thrtech-card thrtech-slip hidden' }) +
      I('thrtech-gn-side', 330, 22, '', { w: 450, cls: 'card gray thrtech-side hidden' }) +
      C_SEG.map(function (s) { return I(s[0], C_BX, 290, '', { w: 0, h: 30, cls: 'thrtech-bar ' + s[2] + ' hidden' }); }).join('') +
      I('thrtech-gn-leg', C_BX, 328, C_SEG.map(function (s) { return '<span class="chip ' + s[2] + '">' + s[3] + ' ' + T.pct(s[1] / C_GROSS) + '</span>'; }).join(' '), { w: C_BW, cls: 'thrtech-legend hidden' }) +
      T.moral('thrtech-gn-moral', '給与明細の各行は、データと日付つきのルール'),
    steps: [
      { line: C_N.at('h1', 'd1', 'd2'), say: '給与計算は<b>データとルール</b>です。愛子さんの12月の給与明細を、簡略化して1行ずつ作ってみましょう。', run: function (a) {
        cSlip(a, 0, 0);
        a.text('thrtech-gn-side', hd('入力 + ルール → 給与明細') + kv([['マスターデータ (人事システム)', '給与、手当、税の情報'], ['月次データ', 'hours from attendance'], ['ルール', '料率と表 (日付つき)']]) +
          li('ここでの料率は<b>例</b>です。実際は保険者、年度、本人の状況で変わります。'));
        cShow(a, false);
      }, wait: 3800 },
      { line: C_N.at('h2', 'e1'), say: f('まず人事システムの<b>基本給</b>から: 月{0}。', yen(C_BASE)), run: function (a) {
        cSlip(a, 1, 0);
        a.text('thrtech-gn-side', hd('基本給') + li(f('契約上の月給: <b>{0}</b>。', yen(C_BASE))) + li('マスターデータから来るので、人事システムの記録が違えば給与明細も違います。'));
        cShow(a, false); a.flash('thrtech-gn-earn');
      }, wait: 3400 },
      { line: C_N.at('e2'), say: f('<b>残業代</b>: 時給 {0} ÷ {1}時間 = {2}。{3}時間 × {2} × {4} = {5}。', yen(C_BASE), C_HRS, yen(C_RATE), C_OTH, C_PREM, yen(C_OT)), run: function (a) {
        cSlip(a, 2, 0);
        a.text('thrtech-gn-side', hd('残業代') + kv([['時給', f('{0} ÷ {1}時間 = {2}', yen(C_BASE), C_HRS, yen(C_RATE))], ['割増', '× 1.25'],
          ['残業代', f('{0}時間 × {1} × 1.25 = {2}', C_OTH, yen(C_RATE), yen(C_OT)), 1]]) +
          li('時間は記憶ではなく勤怠記録から取ります。'));
        cShow(a, false);
      }, wait: 4000 },
      { line: C_N.at('e3', 'e4'), say: f('<b>通勤手当</b>{0}を足すと、総支給額は<b>{1}</b>です。', yen(C_COMM), yen(C_GROSS)), run: function (a) {
        cSlip(a, 4, 0);
        a.text('thrtech-gn-side', hd('総支給額') + kv([['基本給', yen(C_BASE)], ['残業代', yen(C_OT)], ['通勤手当', yen(C_COMM)], ['総支給', yen(C_GROSS), 1]]) +
          li('通勤手当は一定額まで非課税ですが、社会保険の計算には含まれます。'));
        cShow(a, false);
      }, wait: 3800 },
      { line: C_N.at('h3', 'x1'), say: f('<b>社会保険</b>: 健康保険、厚生年金、雇用保険を給与の割合で。合計{0}です。', yen(C_SI)), run: function (a) {
        cSlip(a, 4, 1);
        a.text('thrtech-gn-side', hd('社会保険 (本人負担分)') +
          kv(C_SIR.map(function (r, k) { return [r[0] + ' ' + (r[1] * 100).toFixed(2) + '%', yen(C_SIV[k])]; }).concat([['合計', yen(C_SI), 1]])) +
          li('簡略化しています。実際の保険料は今月の給与ではなく<b>標準報酬月額</b>の等級で決まります。会社もほぼ同じ額を上乗せで負担します。'));
        cShow(a, false);
      }, wait: 4400 },
      { line: C_N.at('x2'), say: f('<b>所得税</b>は課税対象額から源泉徴収します: {0} − {1} − {2} = {3}。例の税率{4}で{5}。', yen(C_GROSS), yen(C_COMM), yen(C_SI), yen(C_TAXABLE), T.pct(C_TAXR, 0), yen(C_TAX)), run: function (a) {
        cSlip(a, 4, 2);
        a.text('thrtech-gn-side', hd('所得税') + kv([['総支給', yen(C_GROSS)], ['− 通勤手当 (非課税)', yen(C_COMM)], ['− 社会保険', yen(C_SI)], ['課税対象額', yen(C_TAXABLE), 1],
          [f('例の税率 {0}', T.pct(C_TAXR, 0)), yen(C_TAX)]]) +
          li('実際は月額の<b>源泉徴収税額表</b>で、給与と扶養親族の数から金額が決まります。'));
        cShow(a, false);
      }, wait: 4400 },
      { line: C_N.at('x3'), say: f('<b>住民税</b>は月{0}の定額です。市区町村が前年の所得から決め、会社は天引きするだけです。', yen(C_RES)), run: function (a) {
        cSlip(a, 4, 3);
        a.text('thrtech-gn-side', hd('住民税') + li('市区町村が前年の所得から計算します。') + li('6月から翌年5月まで、ほぼ12等分で天引きします。') +
          li('給与計算では計算せず、市区町村から届いた金額を保存します。', 'thrtech-yes'));
        cShow(a, false);
      }, wait: 3800 },
      { line: C_N.at('h4', 'n1'), say: f('<b>手取り</b> = {0} − {1} = <b>{2}</b>。総支給の約{3}が愛子さんの口座に届きます。', yen(C_GROSS), yen(C_DED), yen(C_NET), T.pct(C_NET / C_GROSS, 0)), run: function (a) {
        cSlip(a, 4, 4);
        a.text('thrtech-gn-side', hd('総支給から手取りへ') + kv([['総支給', yen(C_GROSS)], ['控除', '−' + yen(C_DED)], ['手取り', yen(C_NET), 1]]) +
          li('下の棒は、総支給の1円1円がどこへ行くかを示します。'));
        cShow(a, true);
      }, wait: 4000 },
      { line: C_N.at('n2', 'h5', 't1'), say: '給与システムは毎回チェックします: 合計が<b>一致</b>し、料率に適用開始日があり、すべての行が勘定科目に対応しているか。', run: function (a) {
        cSlip(a, 4, 4);
        a.text('thrtech-gn-side', hd('毎回のチェック') + li(f('手取り + 控除 = 総支給: {0} + {1} = {2} ✓', yen(C_NET), yen(C_DED), yen(C_GROSS)), 'thrtech-yes') +
          li('料率ごとに開始日があるので、昨年の給与明細もそのまま再計算できます。') + li('各行は仕訳のための勘定科目に対応します。'));
        cShow(a, true, 'thrtech-gn-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hr-systems': {
      facts: [['基幹システム (正のシステム)', 'コピー同士が食い違ったときに正とされる唯一のシステム。人については通常、人事システム'],
        ['入社・異動・退職 (JML)', '人事イベントで動くアクセスの手続き: 作成、変更、削除'],
        ['インターフェース', '2つのシステム間のデータの流れ。リアルタイム (API、イベント) かバッチ (ファイル)'],
        ['項目のオーナー', '各項目は1つのシステムでだけ編集し、ほかは読むだけ']],
      pitfalls: ['管理職が3つのシステムで役職名を編集でき、組織図が給与とずっと合わない。',
        '退職の更新を週次バッチで流し、元社員が何日もアクセスできる。',
        'アラートのないインターフェース: ファイルの失敗が、誰かの給与が間違って初めてわかる。'],
      uses: ['この図を描くことが、ほとんどの人事システムプロジェクトの第一歩です。',
        'セキュリティ監査では、退職者を人事システムからID管理システムまで追跡します。'],
      interview: [{ q: 'なぜアカウント作成を動かすのはID管理システムではなく人事システムであるべきですか?', a: '人事システムが業務上のイベント (入社、異動、退職) と日付を知っているからです。人事イベントでアカウントが自動で動けば、アクセスは時間どおりに始まって終わり、ITチケットではなく職務に結びつきます。' }]
    },
    'hiring-funnel': {
      facts: [['通過率', '次の段階に進んだ候補者 ÷ この段階の候補者'],
        ['採用リードタイム', '求人の開始 (または応募) から内定承諾までの日数。どちらか明記する'],
        ['採用単価', '社外・社内の採用コスト合計 ÷ 採用人数'],
        ['採用経路', '採用者がどこから来たか: 求人サイト、リファラル、紹介会社、直接応募']],
      pitfalls: ['書類通過率がとても低いのに、応募者の多さを喜ぶ。',
        '採用担当と面接官の工数を採用単価から外す。',
        '数えることも偏りを調べることもできない、自由記述の不採用理由。'],
      uses: ['毎週の採用レビュー: どの段階が詰まっているか、どの職種に新しい広告が必要か。',
        '遅くて高いチャネルからリファラルへ予算を移す。'],
      interview: [{ q: '応募600人、書類通過150人、面接40人、内定10人、承諾8人。まずどこを見ますか?', a: '通過が25%だけの書類選考です。広告やチャネルが合わない応募者を集めているかもしれません。次に80%の内定承諾率で、辞退した2人に理由を聞きます。' }]
    },
    'gross-to-net': {
      facts: [['総支給額', '控除前のすべての支給: 給与、残業代、手当'],
        ['手取り', '控除の後に口座に届く額'],
        ['源泉徴収', '会社が毎月天引きし、税務署に納める所得税'],
        ['標準報酬月額', '日本の社会保険料の基準になる給与の等級 (標準報酬月額)']],
      pitfalls: ['料率を適用開始日つきで保存せず、コードに直書きする。',
        '通勤手当を税と社会保険で同じに扱う。',
        '各行を公式のルールと違う方法で端数処理し、合計が1円ずれる。'],
      uses: ['従業員に給与明細を1行ずつ説明する。',
        '新しい給与システムを従業員ごとに古いシステムと照合してテストする。'],
      interview: [{ q: '給与計算はなぜ料率を適用開始日つきで保存するのですか?', a: '料率は変わる (4月や年度替わりが多い) からです。日付があれば各期間にその時点のルールを使え、遡及払いを再計算でき、監査のために古い給与明細を正確に再現できます。' }]
    }
  });
})();
