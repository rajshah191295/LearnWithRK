/* Accounting, Audit & Tax for System Builders track: Real-world lessons (level 'pro'):
 * a client project (getting a billing system ready for the invoice system), a year-end incident
 * (duplicate postings), and the Japanese accounting calendar and market.
 * Same conventions as core.js (reuses window.TACC): notes lines found by key, every step paints its full end
 * state, numbers from fixed data with checks that throw, sentences with numbers built with f('text {0}', v).
 * Japan facts are structural, as of December 2026. People, companies and figures are fictional examples.
 * General education, not accounting, tax or legal advice.
 * CSS: shared kit in core.css (+ advanced.css); this level's extras in realworld.css (prefix taccounting-). */
(function () {
  'use strict';
  var T = window.TACC;
  var I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, num = T.num, hd = T.hd, paint = T.paint, side = T.side, tbl = T.tbl;

  T.ACC['5700'] = '外注運送費';
  var S = [];

  /* ======================= 1. Case: getting a billing system invoice-ready ======================= */
  var P1_N = T.notes('invoice-readiness-case', [
    ['h1', '# 事例：Hoshino Trading、2023年'],
    ['b1', '大阪の食品・包装資材の卸売会社（架空）'],
    ['b2', '目標：2023年10月1日から適格請求書を発行'],
    ['s0', ''],
    ['h2', '# 作業'],
    ['w1', '- 請求、購買、マスターのギャップ分析'],
    ['w2', '- 請求書を再設計し、税の端数処理を直す'],
    ['w3', '- すべての仕入先の登録を確認'],
    ['w4', '- 並行稼働、本番稼働、ハイパーケア'],
    ['s1', ''],
    ['h3', '# 2026年秋のフォローアップ'],
    ['f1', '- 未登録仕入先の控除が50%に下がる'],
    ['s2', ''],
    ['h4', '# 教訓'],
    ['t1', '法の期限は動かない：まず法の範囲を固め、追加機能は後で']
  ]);
  var P1_INV = 18000, P1_DIFF = [['±1円', 480, 'amber'], ['±2円', 60, 'red']], P1_DTOT = T.sum(P1_DIFF.map(function (d) { return d[1]; }));
  var P1_PCT = P1_DTOT / P1_INV * 100;
  var P1_SUP = [['登録あり、名称一致', 1020, 'green'], ['未登録', 150, 'amber'], ['番号または名称の不一致', 30, 'red']];
  var P1_NSUP = T.sum(P1_SUP.map(function (s) { return s[1]; }));
  var P1_UNREG = 33000000, P1_UNTAX = P1_UNREG / 11;
  var P1_LOST80 = P1_UNTAX * 20 / 100, P1_LOST50 = P1_UNTAX * 50 / 100;
  T.check(P1_DTOT === 540 && P1_PCT === 3 && P1_NSUP === 1200 && P1_UNTAX === 3000000 && P1_LOST80 === 600000 && P1_LOST50 === 1500000, 'invoice-readiness-case');
  var P1_GAPS = [['G1 請求書のレイアウト', '登録番号なし、税率ごとの税額なし', 'red'], ['G2 税の端数処理', '行ごとに端数処理して合計', 'red'],
    ['G3 月次の請求書', '納品の一覧に税率ごとの合計なし', 'amber'], ['G4 仕入先マスター', '登録番号も登録状態もなし', 'amber'], ['G5 リベートと返品', '適格返還請求書なし', 'purple']];
  var P1_ALL = ['taccounting-p1-main', 'taccounting-p1-tag', 'taccounting-p1-side', 'taccounting-p1-moral'];
  var p1Gaps = function (on, done) {
    return hd('ギャップ分析') + '<div class="taccounting-grid">' + P1_GAPS.map(function (g, k) {
      return T.cell(g[0] + (done && done.indexOf(k) >= 0 ? ' ✓' : ''), '<span>' + g[1] + '</span>', done && done.indexOf(k) >= 0 ? 'green' : g[2], on === k);
    }).join('') + '</div>';
  };
  S.push({
    level: 'pro', id: 'invoice-readiness-case', title: '事例：請求をインボイス制度に対応させる', pillar: '顧客プロジェクト', file: 'invoice-case.md',
    tag: 'ある卸売会社には、<b>適格請求書</b>を発行できるまで6か月しかありませんでした。ギャップ分析、端数処理の修正、仕入先の確認、そして後回しにして戻ってきた1項目の話です。',
    code: P1_N.code,
    html: I('taccounting-p1-main', 20, 20, '', { w: 450, h: 366, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-p1-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-p1-side') +
      T.moral('taccounting-p1-moral', 0, 398, 800, '法の期限は動かない：まず法の範囲を固め、追加機能は後で'),
    steps: [
      { line: P1_N.at('h1', 'b1', 'b2'), say: f('2023年春。<b>Hoshino Trading</b>は食品（8%）と包装資材（10%）を小売店に売り、月に約{0}枚の請求書を発行しています。10月1日から適格請求書を発行しなければなりません。', num(P1_INV)), run: function (a) {
        a.text('taccounting-p1-main', hd('顧客の概要') + tbl([['品目', ''], ['値', '']], [['事業', '食品・包装資材の卸売、大阪'], ['月の請求書枚数', num(P1_INV)], ['仕入先', num(P1_NSUP)],
          ['請求システム', '自社開発、15年もの'], ['経理', 'パッケージERP'], ['期限', '2023年10月1日（法律で固定）']], ['', '', '', '', '', 'warn']));
        side(a, 'taccounting-p1-side', 'あなたの役割', ['システムインテグレーターの5人チームを率いる。', '1枚の請求書に税率が混ざるので、ソフトウェア専業の会社より難しい。', ['日付は動かせない。', 'taccounting-warn']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4200 },
      { line: P1_N.at('h2', 'w1'), say: '2週間のヒアリングと請求書サンプルの調査で、<b>5つのギャップ</b>が見つかります。G1、G2、G4は期限に間に合わせるために必須。G5はまれなので、顧客は後回しにしたいと言います。', run: function (a) {
        a.text('taccounting-p1-main', p1Gaps(-1));
        side(a, 'taccounting-p1-side', '法を基準に優先順位をつける', ['必須：G1、G2、G3、G4。', ['2週間を節約するため、G5は「フェーズ2」へ。', 'taccounting-warn'], '誰が何を決めたかを議事録に残す。']);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4200 },
      { line: P1_N.at('w2'), say: 'G1とG3：請求書と月次の請求書を再設計し、<b>登録番号</b>、軽減税率の印、<b>税率ごとの</b>合計と税額を載せます。', run: function (a) {
        a.text('taccounting-p1-main', hd('請求書の項目：変更前と変更後') + tbl([['項目', ''], ['変更前', 'c'], ['変更後', 'c']], [
          ['登録番号', '—', '✓'], ['軽減税率の印（※）', '—', '✓'], ['税率ごとの合計', '—', '✓'], ['税率ごとの税額', '合計のみ', '✓'], ['宛先名', '✓', '✓'], ['日付', '✓', '✓']],
          ['bad', 'bad', 'bad', 'bad', 'ok', 'ok']));
        side(a, 'taccounting-p1-side', '月次の請求書', ['Hoshinoは多くの納品分を、月に1回まとめて小売店に請求する。', '月次の請求書が適格請求書になるので、同じ項目を持たせる。']);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4200 },
      { line: P1_N.at('w2'), say: f('G2：チームは1か月分の請求書を、新しい「税率ごとに1回」のルールで再計算します。{1}枚中<b>{0}</b>枚、{2}%が異なり、差はすべて1円か2円です。', P1_DTOT, num(P1_INV), P1_PCT), run: function (a) {
        a.text('taccounting-p1-main', p1Gaps(1) + hd(f('再計算：{1}枚中{0}枚が異なる', P1_DTOT, num(P1_INV))) + T.hbars(P1_DIFF.map(function (d) { return [d[0], d[1], d[2]]; }), P1_DTOT, 200));
        side(a, 'taccounting-p1-side', '切り替える前に再計算', ['過去の請求書は発行したまま。新しいルールは10月1日から。', ['大口顧客には早めに伝える：合計が1円変わることがある。', 'taccounting-yes']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4400 },
      { line: P1_N.at('w3'), say: f('G4：{0}社の仕入先すべてを国税庁の公表サイトと照合します。一致が{1}社、未登録が{2}社、電話で確認が必要なのが{3}社です。', num(P1_NSUP), num(P1_SUP[0][1]), P1_SUP[1][1], P1_SUP[2][1]), run: function (a) {
        a.text('taccounting-p1-main', p1Gaps(3) + hd('仕入先の確認') + T.hbars(P1_SUP, P1_NSUP, 200));
        side(a, 'taccounting-p1-side', 'マスターデータの作業', ['新しい項目：番号、状態、登録上の名称、確認日。', '公表サイトにはダウンロードとAPIがあるので、確認を毎月繰り返せる。', ['不一致30件：桁の誤りか、社名の変更。', 'taccounting-warn']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4400 },
      { line: P1_N.at('w4'), say: '9月は両方のバージョンをまるまる1か月並行して動かします。既知の端数差を除けば税率ごとの合計は一致し、<b>10月1日</b>の本番稼働が承認されます。', run: function (a) {
        a.text('taccounting-p1-main', hd('計画') + tbl([['フェーズ', ''], ['時期', ''], ['完了条件', '']], [
          ['分析', '4月', 'ギャップの承認'], ['設計', '5月', '請求書レイアウトの承認'], ['開発', '6月–7月', '単体テスト合格'], ['テスト + 並行稼働', '8月–9月', '新旧の差を説明済'],
          ['本番稼働', '10月1日', '最初の請求書を確認'], ['ハイパーケア', '10月', '課題を解決']], ['', '', '', 'ok', 'ok', '']));
        side(a, 'taccounting-p1-side', '並行稼働', ['同じ入力を新旧のロジックで処理し、顧客と税率ごとに比べる。', ['差はすべて、想定どおりの端数差かバグのどちらか。', 'taccounting-yes']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4200 },
      { line: P1_N.at('w4'), say: 'ハイパーケアの2週目：スーパーのチェーンが<b>リベート</b>の通知書を、適格返還請求書ではないとして受け取りを拒否します。後回しにしたG5が急ぎで戻ってきました。', run: function (a) {
        a.text('taccounting-p1-main', p1Gaps(4, [0, 1, 2, 3]));
        side(a, 'taccounting-p1-side', 'リベートも対象', ['売り手がお金を返すとき（返品、値引き、リベート）は、適格返還請求書を発行しなければならない。', ['件数は「まれ」でも金額は大きい：そのチェーンは毎年大きなリベートを受けている。', 'taccounting-no']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4400 },
      { line: P1_N.at('h3', 'f1'), say: f('2026年10月：未登録仕入先からの仕入の控除が80%から50%に下がります。そうした仕入が{0}なら、控除できない税は年{1}から<b>{2}</b>に増えます。', T.yen(P1_UNREG), num(P1_LOST80), num(P1_LOST50)), run: function (a) {
        a.text('taccounting-p1-main', hd('Hoshinoが毎年控除できない税') + T.hbars([['2026年9月まで（20%を失う）', P1_LOST80, 'amber'], ['2026年10月から（50%を失う）', P1_LOST50, 'red'], ['2029年10月から（すべて失う）', P1_UNTAX, 'red']], P1_UNTAX, 180) +
          T.small(f('仕入{0}に含まれる税 = {1}', num(P1_UNREG), num(P1_UNTAX))));
        side(a, 'taccounting-p1-side', '選択肢', ['主要な仕入先に登録の予定を聞く。', '価格をケースごとに一緒に見直す。', ['一方的な値下げを強いない：公正取引委員会が買い手に注意を促している。', 'taccounting-warn']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4600 },
      { line: P1_N.at('h4', 't1'), say: '教訓：<b>法</b>が求めるものをすべて先に範囲に入れ、切り替える前に実データで再計算し、マスターデータの確認を毎月のジョブにすること。', run: function (a) {
        a.text('taccounting-p1-main', p1Gaps(-1, [0, 1, 2, 3, 4]));
        a.text('taccounting-p1-tag', '5つのギャップをすべて解消 · 仕入先の確認は毎月実行');
        side(a, 'taccounting-p1-side', 'まとめ', ['法で必要な項目を範囲から外すなら、リスクの責任者をはっきりさせる。', '新しい税のロジックで、実データ1か月分を再計算する。', ['登録状態は変わる：スケジュールを決めて再確認する。', 'taccounting-yes']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-tag taccounting-p1-side taccounting-p1-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Incident: duplicate postings at year-end ======================= */
  var P2_N = T.notes('year-end-duplicate-incident', [
    ['h1', '# 障害：請求書の二重計上'],
    ['i1', 'Minato Logistics（架空）、年次決算、WD2'],
    ['s0', ''],
    ['h2', '# 時系列'],
    ['l1', '09:10 インターフェースがタイムアウト、オペレーターが再実行'],
    ['l2', '11:30 照合で買掛金に差が見つかる'],
    ['l3', '11:45 計上を凍結、17:00の支払処理を保留'],
    ['l4', '13:00 根本原因：1回目の実行は確定していた'],
    ['l5', '15:00 重複を逆仕訳で取り消す（削除しない）'],
    ['l6', '16:30 差がゼロに、支払処理を再開'],
    ['s1', ''],
    ['h3', '# 対策'],
    ['a1', '- 発生元の一意のID、コントロールトータル、再実行の手順書'],
    ['s2', ''],
    ['h4', '# ポイント'],
    ['t1', '再実行を安全に、照合は早く、削除ではなく逆仕訳']
  ]);
  var P2_N_INV = 312, P2_AMT = 46800000, P2_SRC = 210000000, P2_ERP = P2_SRC + P2_AMT;
  T.check(P2_ERP === 256800000 && P2_AMT / P2_N_INV === 150000, 'year-end-duplicate-incident');
  var P2_NODE = ['taccounting-p2-wf', 'taccounting-p2-erp', 'taccounting-p2-pay'], P2_WIRE = ['taccounting-p2-w0', 'taccounting-p2-w1'];
  var P2_ALL = P2_NODE.concat(['taccounting-p2-main', 'taccounting-p2-side', 'taccounting-p2-moral']);
  var P2_TL = [['09:10', 'タイムアウト、再実行'], ['11:30', '差を発見'], ['11:45', '凍結 + 保留'], ['13:00', '根本原因'], ['15:00', '逆仕訳'], ['16:30', '差ゼロ']];
  var p2Tl = function (k) {
    return '<div class="taccounting-tl">' + P2_TL.map(function (t, j) { return '<div class="' + (j < k ? 'done' : j === k ? 'now' : '') + '"><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join('') + '</div>';
  };
  var p2Pic = function (a, wires, on, bad, extra) {
    T.wires(a, P2_WIRE, wires);
    T.mark(a, P2_NODE, on, 'taccounting-on');
    T.mark(a, P2_NODE, bad, 'taccounting-bad');
    paint(a, P2_ALL, P2_NODE.concat(extra));
  };
  S.push({
    level: 'pro', id: 'year-end-duplicate-incident', title: '障害：年度末に請求書を二重計上', pillar: '運用', file: 'duplicate-incident.md',
    tag: '再実行したインターフェースが、年次決算の最中に仕入先の請求書312件を二重に計上しました。照合がそれを見つけたのは、支払処理が支払ってしまう<b>数時間前</b>でした。',
    code: P2_N.code,
    html: svg(wire('taccounting-p2-w0', T.line(150, 45, 176, 45), {}) + wire('taccounting-p2-w1', T.line(306, 45, 332, 45), {})) +
      I('taccounting-p2-wf', 20, 20, '<b>請求書ワークフロー</b><small>承認済みの請求</small>', { w: 130, h: 52, cls: 'taccounting-node blue hidden' }) +
      I('taccounting-p2-erp', 176, 20, '<b>ERP買掛金</b><small>買掛金 + GL 2100</small>', { w: 130, h: 52, cls: 'taccounting-node green hidden' }) +
      I('taccounting-p2-pay', 332, 20, '<b>支払処理</b><small>本日 17:00</small>', { w: 138, h: 52, cls: 'taccounting-node amber hidden' }) +
      I('taccounting-p2-main', 20, 86, '', { w: 450, h: 300, cls: 'card gray taccounting-panel hidden' }) +
      T.sideBox('taccounting-p2-side') +
      T.moral('taccounting-p2-moral', 0, 398, 800, '再実行を安全に、照合は早く、削除ではなく逆仕訳'),
    steps: [
      { line: P2_N.at('h1', 'i1'), say: 'Minato Logisticsは3月の年度末を締めています。承認された請求は<b>請求書ワークフロー</b>からERPの買掛金に流れ、17:00の支払処理で支払われます。', run: function (a) {
        a.text('taccounting-p2-main', hd('年次決算のWD2') + p2Tl(-1) + tbl([['システム', ''], ['持つもの', '']], [['請求書ワークフロー', '承認済み・未払の請求（発生元）'], ['ERP買掛金', '買掛金の補助元帳とGLの2100勘定'], ['支払処理', 'ERPが期日と言うものを支払う']]));
        side(a, 'taccounting-p2-side', '状況', ['年度末：監査人が来週来る。取締役会資料ももうすぐ締切。', '本日の支払処理：約900社の仕入先。']);
        p2Pic(a, P2_WIRE, [], [], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4000 },
      { line: P2_N.at('h2', 'l1'), say: f('09:10：夜間のインターフェースがタイムアウトし、オペレーターが再実行します。ERPには今、その請求書<b>{0}</b>件が二重に入っています。', P2_N_INV), run: function (a) {
        a.text('taccounting-p2-main', hd('09:10 · インターフェースのバッチ') + p2Tl(0) + tbl([['', ''], ['請求書', 'n'], ['金額', 'n']], [['ワークフローが送信', String(P2_N_INV), num(P2_AMT)], ['ERPに計上', String(P2_N_INV * 2), num(P2_AMT * 2)]], ['', 'bad']));
        side(a, 'taccounting-p2-side', '誰も気づかなかったこと', ['タイムアウトがオペレーターに届く前に、1回目の実行は確定していた。', ['インターフェースは同じ請求書をもう一度受け付けた。', 'taccounting-no']]);
        p2Pic(a, P2_WIRE, ['taccounting-p2-erp'], [], ['taccounting-p2-main', 'taccounting-p2-side']);
        a.send('taccounting-p2-wf', 'taccounting-p2-erp', '×2');
      }, wait: 4200 },
      { line: P2_N.at('l2'), say: f('11:30：毎日の<b>照合</b>で、ワークフローの未払の請求（{0}）とERPの買掛金（{1}）を比べます。差：{2}。', num(P2_SRC), num(P2_ERP), num(P2_AMT)), run: function (a) {
        a.text('taccounting-p2-main', hd('11:30 · 発生元 vs ERP') + p2Tl(1) + tbl([['側', ''], ['未払の請求', 'n']], [['請求書ワークフロー', num(P2_SRC)], ['ERP買掛金（2100）', num(P2_ERP)], ['差', num(P2_AMT)]], ['', '', 'tot bad']));
        side(a, 'taccounting-p2-side', '統制が見つけた', ['毎日の照合は、昨年の小さな障害のあとに追加されたもの。', ['これがなければ、差は支払のあと、月末に表に出ていた。', 'taccounting-warn']]);
        p2Pic(a, P2_WIRE, [], ['taccounting-p2-erp'], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4400 },
      { line: P2_N.at('l3'), say: '11:45：まず封じ込めます。インターフェースを止め、買掛金の計上を凍結し、<b>支払処理を保留</b>してから、経理責任者と財務に知らせます。', run: function (a) {
        a.text('taccounting-p2-main', hd('11:45 · 封じ込め') + p2Tl(2) + tbl([['対応', ''], ['担当', '']], [['インターフェースを停止', 'IT運用'], ['買掛金の計上を凍結', '経理'], ['17:00の支払処理を保留', '財務'], ['1時間ごとに状況を報告', '障害対応リーダー']], ['ok', 'ok', 'ok', '']));
        side(a, 'taccounting-p2-side', '被害を止める', [f('二重に払えば{0}が誤って送金され、取り戻すのに何週間もかかる。', T.yen(P2_AMT)), ['まず保留、調査はその後。', 'taccounting-yes']]);
        p2Pic(a, [], [], ['taccounting-p2-pay'], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4200 },
      { line: P2_N.at('l4'), say: '13:00：根本原因。インターフェースには発生元の請求書ごとの<b>一意のキーがなく</b>、再実行ですべてがもう一度計上されました。手順書には「再実行するだけ」と書かれていました。', run: function (a) {
        a.text('taccounting-p2-main', hd('13:00 · なぜなぜ分析（短縮版）') + p2Tl(3) + tbl([['なぜ？', ''], ['なぜなら', '']], [
          ['請求書が二重計上された', 'バッチが2回動いた'], ['2回動いた', 'タイムアウトが失敗に見えた'], ['2回目が受け付けられた', 'ERPに発生元の一意のIDがない'], ['後のチェックがない', 'コントロールトータルは月末だけ']], ['', '', 'bad', 'bad']));
        side(a, 'taccounting-p2-side', '責めない', ['オペレーターは手順書どおりに動いた。', ['直すのはシステムと手順書で、人ではない。', 'taccounting-yes']]);
        p2Pic(a, [], ['taccounting-p2-erp'], [], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4400 },
      { line: P2_N.at('l5'), say: f('15:00：{0}件の重複を、元の仕訳を参照する1つのバッチで<b>逆仕訳</b>してデータを直します。何も削除しないので、監査証跡は完全なままです。', P2_N_INV), run: function (a) {
        a.text('taccounting-p2-main', hd('15:00 · 逆仕訳バッチ REV-0331') + p2Tl(4) + T.entryTbl([['2100', P2_AMT, 0], ['5700', 0, P2_AMT]]) +
          T.small(f('逆仕訳{0}件、それぞれ重複した仕訳を参照 · 税の行も同じように逆仕訳', P2_N_INV)));
        side(a, 'taccounting-p2-side', '逆仕訳で、削除しない', ['監査人は何が起きたかを聞く。逆仕訳がそれを示す。', ['バッチ自体にもコントロールトータル：312 / 46,800,000。', 'taccounting-yes']]);
        p2Pic(a, [], ['taccounting-p2-erp'], [], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4400 },
      { line: P2_N.at('l6'), say: '16:30：照合の<b>差がゼロ</b>になります。財務は30分遅れの17:30に支払処理を再開し、各仕入先に1回だけ支払います。', run: function (a) {
        a.text('taccounting-p2-main', hd('16:30 · 発生元 vs ERP') + p2Tl(5) + tbl([['側', ''], ['未払の請求', 'n']], [['請求書ワークフロー', num(P2_SRC)], ['ERP買掛金（2100）', num(P2_SRC)], ['差', '0']], ['', '', 'tot ok']));
        side(a, 'taccounting-p2-side', '結果', [['二重払いなし、年度末の数字も正しい。', 'taccounting-yes'], '代償：30分の遅れと午後いっぱいの作業。']);
        p2Pic(a, P2_WIRE, P2_NODE, [], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4200 },
      { line: P2_N.at('h3', 'a1'), say: '事後レビューで、担当と期日つきの対策を4つ決めます。同じ失敗が「気をつける」ではなく、<b>起こりえない</b>ようにするためです。', run: function (a) {
        a.text('taccounting-p2-main', hd('事後レビューの対策') + tbl([['対応', ''], ['担当', ''], ['期日', '']], [
          ['発生元の請求書に一意のID、ERPは重複を拒否', 'IT', '4月'], ['毎回のバッチ後に件数 + 金額を確認', 'IT', '4月'],
          ['手順書：再実行の前に状態を確認', '運用', '来週'], ['差がゼロでなければ支払処理を止める', '財務', '4月']]));
        side(a, 'taccounting-p2-side', 'よい対策', ['システムを変え、誤りを不可能にするか数分で見つかるようにする。', 'それぞれ担当1人と期日がある。', '報告書を監査人と共有する。']);
        p2Pic(a, P2_WIRE, [], [], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4400 },
      { line: P2_N.at('h4', 't1'), say: '3つの習慣が年度末を救いました：<b>毎日の照合</b>、<b>まず封じ込め</b>、<b>削除ではなく逆仕訳</b>。4つ目の安全な再実行は、いまや組み込まれています。', run: function (a) {
        a.text('taccounting-p2-main', hd('時系列') + p2Tl(6) + T.small('検知まで2時間20分 · 封じ込めまで15分 · 当日中に修正'));
        side(a, 'taccounting-p2-side', 'まとめ', ['どのインターフェースも安全に再実行できること。', '決算中は発生元と元帳を毎日照合する。', ['まず支払を保留し、データは逆仕訳で直す。', 'taccounting-yes']]);
        p2Pic(a, P2_WIRE, P2_NODE, [], ['taccounting-p2-main', 'taccounting-p2-side', 'taccounting-p2-moral']);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Japan: the accounting calendar and market ======================= */
  var P3_N = T.notes('japan-accounting-calendar', [
    ['h1', '# 日本：会計年度'],
    ['y1', '会社は決算日を選べる。最も多いのは3月'],
    ['s0', ''],
    ['h2', '# 3月31日決算のあと'],
    ['d1', '- 4月–5月：決算と監査'],
    ['d2', '- 税務申告は2か月以内（5月31日）'],
    ['d3', '- 法人税：1か月の延長がよくある'],
    ['d4', '- 6月下旬：株主総会'],
    ['d5', '- 有価証券報告書は3か月以内（上場会社）'],
    ['s1', ''],
    ['h3', '# 毎月と12月'],
    ['m1', '- 源泉所得税は翌月10日までに納付'],
    ['m2', '- 従業員の税の年末調整'],
    ['s2', ''],
    ['h4', '# 人とシステム'],
    ['p1', '- 社内の経理、税理士、公認会計士'],
    ['p2', '- e-Taxで申告、クラウド会計、ERP'],
    ['s3', ''],
    ['t1', 'カレンダーは人の頭ではなく、システムに組み込む']
  ]);
  /* last day of the month that is m months after the year-end month (Date.UTC month index; day 0 = last day of previous month) */
  var P3_FYE = [2026, 3];
  var p3End = function (m) { var d = new Date(Date.UTC(P3_FYE[0], P3_FYE[1] + m, 0)); return d.toISOString().slice(0, 10); };
  var P3_TAX = p3End(2), P3_EXT = p3End(3), P3_SEC = p3End(3);
  T.check(p3End(0) === '2026-03-31' && P3_TAX === '2026-05-31' && P3_EXT === '2026-06-30' && P3_SEC === '2026-06-30', 'japan-accounting-calendar');
  /* months on the strip: [label, events] (events are indexes into P3_EV) */
  var P3_EV = [['年次決算', 'blue'], ['監査', 'purple'], ['税務申告の期限', 'amber'], ['株主総会', 'green'], ['有価証券報告書', 'green'], ['法人税（延長）', 'amber']];
  var P3_MON = [['3月', [0]], ['4月', [1]], ['5月', [1, 2]], ['6月', [3, 4, 5]]];
  var P3_ALL = ['taccounting-p3-cal', 'taccounting-p3-main', 'taccounting-p3-tag', 'taccounting-p3-side', 'taccounting-p3-moral'];
  var p3Cal = function (hi) {
    return '<div class="taccounting-mon">' + P3_MON.map(function (m) {
      return '<div><b>' + m[0] + ' 2026</b>' + m[1].map(function (e) {
        return '<span class="' + P3_EV[e][1] + (hi.indexOf(e) >= 0 ? ' on' : '') + '">' + P3_EV[e][0] + '</span>';
      }).join('') + '</div>';
    }).join('') + '</div>';
  };
  S.push({
    level: 'pro', id: 'japan-accounting-calendar', title: '日本：会計カレンダーと市場', pillar: '日本市場', file: 'japan-calendar.md',
    tag: '3月決算のあと、日本の会社は決算、監査、<b>2か月以内の税務申告</b>、6月の株主総会と進みます。システムもそのペースについていかなければなりません。',
    code: P3_N.code,
    html: I('taccounting-p3-cal', 20, 20, '', { w: 450, h: 140, cls: 'hidden' }) +
      I('taccounting-p3-main', 20, 172, '', { w: 450, h: 214, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-p3-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-p3-side') +
      T.moral('taccounting-p3-moral', 0, 398, 800, 'カレンダーは人の頭ではなく、システムに組み込む'),
    steps: [
      { line: P3_N.at('h1', 'y1'), say: '日本の会社は決算日を自由に選べますが、上場会社では<b>3月31日</b>が圧倒的に多いです。Minato Logisticsもその1社です。', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([0]));
        a.text('taccounting-p3-main', hd('Minato Logistics K.K.（架空）') + tbl([['品目', ''], ['値', '']], [['事業年度', '2025年4月 – 2026年3月'], ['上場', 'はい、東京の市場に上場'], ['決算日', p3End(0)]]));
        side(a, 'taccounting-p3-side', 'なぜ3月？', ['国の会計年度（4月–3月）と同じ。', 'そのため、何千社もの期限が同じ週に集中する。', '監査法人と税理士は4月–6月が最も忙しい。']);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4200 },
      { line: P3_N.at('h2', 'd1'), say: '4月と5月：年次決算、そして外部の監査法人による<b>監査</b>。上場会社やその他の大会社に必要です。', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([0, 1]));
        a.text('taccounting-p3-main', hd('決算と監査') + tbl([['作業', ''], ['時期', '']], [['年次決算', '4月上旬'], ['取引所への決算短信', '4月下旬から5月中旬が多い'], ['監査の往査', '4月–5月']]));
        side(a, 'taccounting-p3-side', '監査人が必要とするもの', ['試算表、照合、明細表。', '統制の証跡（J-SOX）。', ['元帳から作る、きれいで再現できるレポートは何週間も節約する。', 'taccounting-yes']]);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4200 },
      { line: P3_N.at('d2', 'd3'), say: f('<b>法人税</b>と<b>消費税</b>の申告期限は2か月以内、{0}です。監査と総会が後になる場合、法人税は1か月延長して{1}にすることがよくあります。', P3_TAX, P3_EXT), run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([2, 5]));
        a.text('taccounting-p3-main', hd('税の期限') + tbl([['申告', ''], ['期日', '']], [['法人税', P3_TAX], ['消費税 (consumption tax)', P3_TAX], ['1か月延長した法人税', P3_EXT]], ['hi', 'hi', '']) +
          T.small('一般に、税の納付は延長しても元の期限まで。最新のルールを確認する。'));
        side(a, 'taccounting-p3-side', '2か月は短い', ['税務調整は元帳から始まる：減価償却の限度、交際費、税区分ごとの消費税。', ['すべての行の税区分（上級レベル）がここで役に立つ。', 'taccounting-yes']]);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4600 },
      { line: P3_N.at('d4', 'd5'), say: f('6月下旬には<b>株主総会</b>があり、上場会社は3か月以内、{0}までに有価証券報告書を提出します。', P3_SEC), run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([3, 4]));
        a.text('taccounting-p3-main', hd('開示') + tbl([['書類', ''], ['法律', ''], ['時期', '']], [['事業報告と計算書類', '会社法', '総会のため'],
          ['有価証券報告書', '金融商品取引法', f('{0}まで', P3_SEC)], ['内部統制報告書（J-SOX）', '同じ法律', '有価証券報告書とあわせて']]));
        side(a, 'taccounting-p3-side', '6月のピーク', ['3月決算の多くの会社が、6月下旬の数日に総会を開く。', '開示チームは早く最終の数字が必要：遅い修正はすべての書類に波及する。']);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4400 },
      { line: P3_N.at('h3', 'm1', 'm2'), say: '給与には独自のリズムがあります：給与から源泉徴収した所得税は翌月<b>10日</b>までに納め、12月には<b>年末調整</b>で各従業員の税を精算します。', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([]));
        a.text('taccounting-p3-main', hd('給与のカレンダー') + tbl([['内容', ''], ['時期', '']], [['源泉所得税の納付', '毎月10日まで'], ['従業員の住民税の納付', '毎月10日まで'],
          ['年末調整', '12月（または最後）の給与で'], ['従業員へ源泉徴収票', '1月']]));
        side(a, 'taccounting-p3-side', '年末調整', ['雇用主が各従業員の年間の所得税を計算し直し、差額を還付または徴収する。', 'その結果、多くの従業員は自分で確定申告をしなくてよい。', ['12月は給与業務のピーク。', 'taccounting-warn']]);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4600 },
      { line: P3_N.at('h3'), say: '商習慣がデータの形を決めます。多くの会社は<b>締め日</b>で請求し、翌月末に支払うので、1枚の請求書が1か月分の納品をまとめることがよくあります。', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([]));
        a.text('taccounting-p3-main', hd('よくある支払条件') + tbl([['条件', ''], ['意味', '']], [['月末締め翌月末払い', '月末に締め、翌月末に支払'], ['20日締め翌月10日払い', '20日に締め、翌月10日に支払'],
          ['五十日（ごとうび）', '5と0のつく日：支払が集中']]));
        side(a, 'taccounting-p3-side', '作る人へ', ['取引先ごとに締め日と支払日をモデル化する。', '月次の請求書は多くの納品を1枚にまとめる。', ['DSOは仕組み上長く見える：ここでは30–60日ほどが普通。', 'taccounting-yes']]);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4400 },
      { line: P3_N.at('h4', 'p1'), say: '帳簿には3つの職業が関わります：社内の<b>経理</b>、資格を持つ<b>税理士</b>、そして監査をする<b>公認会計士</b>です。', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([]));
        a.text('taccounting-p3-main', hd('誰が何をするか') + '<div class="taccounting-grid">' +
          T.cell('経理 · 社内の会計担当', '<span>日々の帳簿、決算、支払</span>', 'blue', false) +
          T.cell('税理士', '<span>顧客の税務申告と税務相談</span>', 'amber', false) +
          T.cell('公認会計士', '<span>法定監査。ふつうは監査法人を通じて</span>', 'purple', false) + '</div>');
        side(a, 'taccounting-p3-side', '一緒に働く', ['小さな会社は帳簿を自分でつけ、データを税理士に送ることが多い。', ['役割ごとに必要な出力を用意する：試算表、元帳、税の集計。', 'taccounting-yes']]);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4400 },
      { line: P3_N.at('p2'), say: 'システムは会社の規模で分かれます：小さな会社は銀行明細を取り込む<b>クラウド会計</b>、大きなグループはERP。オンライン申告は<b>e-Tax</b>で、大法人には義務です。', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([]));
        a.text('taccounting-p3-main', hd('規模別の市場') + tbl([['規模', ''], ['よくあるシステム', '']], [['個人事業主、小さな会社', '銀行・カードの明細を取り込むクラウド会計'], ['中堅', 'パッケージの会計 + 販売・購買モジュール'],
          ['大きなグループ', 'ERP、連結、税務のツール'], ['申告', 'e-Tax（国税）とeLTAX（地方税）']]) +
          T.small('資本金が¥100 millionを超える会社は、法人税と消費税の申告を電子で行わなければならない。'));
        side(a, 'taccounting-p3-side', 'トレンド', ['インボイス制度と電子帳簿のルールで、多くの会社がデジタル化した。', '次はPeppolの電子インボイスとAIによる仕訳。', '日本語のUI、日本の税区分、国内のサポートが、多くの商談の決め手になる。']);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4600 },
      { line: P3_N.at('t1'), say: 'カレンダーを<b>システムの日付</b>にします：期間のロック、申告用の抽出、給与のジョブ、リマインダー。すべて会社の決算日から動きます。', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([0, 1, 2, 3, 4, 5]));
        a.text('taccounting-p3-main', hd('決算日から計算する日付') + tbl([['できごと', ''], ['ルール', ''], ['日付', '']], [['決算日', '—', p3End(0)], ['税務申告', '+2か月', P3_TAX], ['有価証券報告書', '+3か月', P3_SEC]], ['', 'hi', 'hi']));
        a.text('taccounting-p3-tag', '1つの決算日の設定がすべての期限を動かす');
        side(a, 'taccounting-p3-side', 'まとめ', ['3月決算 → 税は5月、総会と有価証券報告書は6月。', '源泉は10日まで、年末調整は12月。', ['期限は設定から計算する。日付をハードコードしない。', 'taccounting-yes']]);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-tag taccounting-p3-side taccounting-p3-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'invoice-readiness-case': {
      facts: [['ギャップ分析', '今のシステムや書類を、新しいルールが求めるものと比べること'], ['並行稼働', '同じデータで新旧のロジックを動かし、差をすべて説明すること'],
        ['適格返還請求書 (qualified return invoice)', '売り手がお金を返すときに発行する書類：返品、値引き、リベート'], ['ハイパーケア', '本番稼働直後の、手厚い支援の期間']],
      pitfalls: ['法で必要な項目を、金額を確かめずに「まれ」だからと範囲から外す。', '実データで再計算せずに税のロジックを切り替える。',
        '仕入先の登録を、繰り返すジョブではなく一度きりの確認として扱う。', '合計が変わることを、顧客から苦情が来てから伝える。'],
      uses: ['日本の多くの会社が2023年にこうしたプロジェクトを行った。', '同じ型は、日付の決まったあらゆるルール変更に使える：税率変更、電子帳簿のルール、新しい報告。'],
      interview: [{ q: '顧客が期限に間に合わせるため、法で必要な機能を後回しにしたいと言います。どうしますか？', a: 'リスクをはっきりさせます：法が何を求めるか、そのケースの頻度と金額、顧客が書類を拒否したら何が起きるか。何もしないのではなく、最小限の対応版（手作業のテンプレートでも）を提案し、決定とリスクの責任者を記録します。' }]
    },
    'year-end-duplicate-incident': {
      facts: [['冪等性', '同じ操作を2回しても、1回と同じ結果になること'], ['封じ込め', '原因を直す前に、被害が広がるのを止めること'],
        ['逆仕訳', '借方と貸方を入れ替え、元の仕訳を参照する新しい仕訳'], ['責めない事後レビュー', '人ではなく、システムとプロセスを直すためのレビュー']],
      pitfalls: ['データベースで重複した仕訳を直接削除し、監査証跡を壊す。', '失敗したバッチが一部確定していないか確かめずに再実行する。',
        '照合の差が残ったまま支払処理を始める。', '「気をつける」のような、担当も期日もない対策。'],
      uses: ['経理業務の手順書：状態を確認し、足りないものだけを再実行する。', '支払処理の事前チェック：発生元と元帳が合わなければ止める。'],
      interview: [{ q: '再実行しても安全なGLインターフェースをどう設計しますか？', a: '各発生元の書類に一意のIDを持たせ、一意制約つきで仕訳に保存します。インターフェースはすでに計上されたIDを飛ばすか拒否します。各バッチに件数と金額のコントロールトータルを持たせて自動で確認し、手順書では再実行の前にバッチの状態を確認します。' }]
    },
    'japan-accounting-calendar': {
      facts: [['3月決算', '日本の上場会社で最も多い決算月'], ['税務申告の期限', '法人税と消費税：決算日から2か月以内。法人税は1か月の延長がよくある'],
        ['有価証券報告書', '上場会社の年次の提出書類。決算日から3か月以内'], ['年末調整', '雇用主が12月に各従業員の年間の所得税を精算する'],
        ['e-Tax', '国税庁のオンライン申告システム']],
      pitfalls: ['会社の決算日の設定を読まずに、コードに「3月31日」をハードコードする。', '3月決算の会社が最も忙しい4月–6月に、システムの切り替えを計画する。',
        '請求のデータモデルで締め日と支払条件を無視する。', '多くの国のように、どの会社も暦年が事業年度だと思い込む。'],
      uses: ['決算日から作る決算カレンダーのツールとリマインダー。', '税区分ごとの申告用の抽出。税理士やe-Taxにそのまま渡せる。'],
      interview: [{ q: '3月決算の日本の顧客で、会計システムの本番稼働を避けるべき時期は？', a: '3月下旬から6月まで：年次決算、監査、税務申告、株主総会、有価証券報告書がすべて重なります。月次決算のあと、期間をロックした状態で、落ち着いた四半期の初めを選びます。' }]
    }
  });
})();
