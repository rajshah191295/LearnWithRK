/* Accounting, Audit & Tax for System Builders track: Intermediate lessons (level 'mid'):
 * order-to-cash and procure-to-pay, the systems map (the track's sample architecture diagram), and the
 * month-end close with its KPIs.
 * Same conventions as core.js (reuses window.TACC): notes lines found by key, every step paints its full end
 * state, numbers from fixed data with checks that throw, sentences with numbers built with f('text {0}', v).
 * People, companies and figures are fictional examples. General education, not accounting or tax advice.
 * CSS: shared kit in core.css; this level's extras in intermediate.css (prefix taccounting-). */
(function () {
  'use strict';
  var T = window.TACC;
  var I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, num = T.num, hd = T.hd, paint = T.paint, side = T.side, tbl = T.tbl, acc = T.acc;

  T.ACC['5600'] = '支払手数料';
  var S = [];

  /* ======================= 1. Order-to-cash and procure-to-pay ======================= */
  var M1_N = T.notes('order-to-cash', [
    ['h1', '# 受注から入金まで (O2C)'],
    ['o1', '受注 → 納品 → 請求 → 回収 → 入金消込'],
    ['o2', '- 受注は約束：まだ仕訳はない'],
    ['o3', '- 請求：借方 売掛金 / 貸方 売上'],
    ['o4', '- 入金：借方 現金 / 貸方 売掛金'],
    ['s0', ''],
    ['h2', '# 購買から支払まで (P2P)'],
    ['p1', '購買依頼 → 発注 → 検収 → 請求書 → 支払'],
    ['p2', '- 3点照合：発注 = 検収 = 請求書'],
    ['p3', '- 請求書：借方 費用または資産 / 貸方 買掛金'],
    ['s1', ''],
    ['h3', '# KPI'],
    ['k1', 'DSO = 売掛金 ÷ 売上 × 日数'],
    ['k2', 'DPO = 買掛金 ÷ 仕入 × 日数'],
    ['s2', ''],
    ['h4', '# ポイント'],
    ['t1', '補助元帳は明細を、総勘定元帳は合計を持つ']
  ]);
  var M1_INV = 500000;
  /* open invoices on 31 May: [invoice, customer, amount, days outstanding, bucket index] */
  var M1_AGE = [['INV-2055', 'Aoba Clinic', 600000, 12, 0], ['INV-2031', 'Kawase Dental', 250000, 41, 1], ['INV-2012', 'Sora Pharmacy', 350000, 75, 2]];
  var M1_BUCKETS = ['0–30日', '31–60日', '61–90日'];
  var M1_AR = T.sum(M1_AGE.map(function (r) { return r[2]; })), M1_SALES = 1800000, M1_DAYS = 30;
  var M1_DSO = M1_AR / M1_SALES * M1_DAYS;
  var M1_PRICE = 30000, M1_POQ = 10, M1_GRQ = 10, M1_INQ = 12;
  var M1_AP = 600000, M1_PURCH = 900000, M1_DPO = M1_AP / M1_PURCH * M1_DAYS;
  T.check(M1_AR === 1200000 && M1_DSO === 20 && M1_DPO === 20 && M1_PRICE * M1_POQ === 300000 && M1_PRICE * M1_INQ === 360000, 'order-to-cash');
  M1_AGE.forEach(function (r) { T.check(r[4] === (r[3] <= 30 ? 0 : r[3] <= 60 ? 1 : 2), 'order-to-cash aging'); });
  var M1_LBL = {
    o2c: ['受注', '納品', '請求', '回収', '入金消込'],
    p2p: ['購買依頼', '発注', '検収', '請求', '支払']
  };
  var M1_NODE = T.ids('taccounting-m1-n', 5), M1_WIRE = T.ids('taccounting-m1-w', 4);
  var M1_ALL = M1_NODE.concat(['taccounting-m1-main', 'taccounting-m1-tag', 'taccounting-m1-side', 'taccounting-m1-moral']);
  var m1Flow = function (a, mode, k) {
    M1_NODE.forEach(function (id, j) { a.text(id, '<b>' + M1_LBL[mode][j] + '</b>'); });
    T.tone(a, M1_NODE, mode === 'o2c' ? 'green' : 'amber');
    T.mark(a, M1_NODE, k < 0 ? [] : M1_NODE.slice(k, k + 1), 'taccounting-on');
    T.wires(a, M1_WIRE, M1_WIRE.slice(0, Math.max(0, k)));
  };
  var m1Age = function (hiDso) {
    var rows = M1_AGE.map(function (r) { return [r[0], r[1], num(r[2]), String(r[3]), M1_BUCKETS[r[4]]]; });
    rows.push(['', '売掛金合計', num(M1_AR), '', '']);
    return hd('売掛金の年齢表 · 5月31日') + tbl([['請求', ''], ['顧客', ''], ['金額', 'n'], ['日数', 'n'], ['区分', '']], rows,
      function (k) { return k === M1_AGE.length ? 'tot' : k === 2 ? 'warn' : ''; }) +
      (hiDso ? T.small(f('DSO = {0} ÷ {1} × {2} = <b>{3}日</b>', num(M1_AR), num(M1_SALES), M1_DAYS, M1_DSO)) : '');
  };
  var m1Match = function (inq) {
    var ok = inq === M1_POQ;
    return hd(ok ? '3点照合 · 訂正後の請求書' : '3点照合 · Hikari Supply') + tbl([['書類', ''], ['数量', 'n'], ['単価', 'n'], ['金額', 'n']], [
      ['PO-55（発注）', String(M1_POQ), num(M1_PRICE), num(M1_POQ * M1_PRICE)],
      ['GR-81（検収）', String(M1_GRQ), num(M1_PRICE), num(M1_GRQ * M1_PRICE)],
      ['請求書 HS-907', String(inq), num(M1_PRICE), num(inq * M1_PRICE)]], ['', '', ok ? 'ok' : 'bad']) +
      T.small(ok ? '3つが一致 → 請求書を計上して支払える。' : f('請求数量{0} ≠ 検収{1} → 保留し、仕入先に差し戻す。', inq, M1_GRQ));
  };
  S.push({
    level: 'mid', id: 'order-to-cash', title: '受注から入金、購買から支払まで', pillar: '業務プロセス', file: 'o2c-p2p.md',
    tag: 'お金は<b>受注から入金まで</b>で入り、<b>購買から支払まで</b>で出ていきます。各ステップに書類が残り、仕訳を作るのは一部のステップだけです。',
    code: M1_N.code,
    html: svg(M1_WIRE.map(function (id, k) { return wire(id, T.line(20 + k * 92 + 84, 42, 20 + (k + 1) * 92, 42), {}); }).join('')) +
      M1_NODE.map(function (id, k) { return I(id, 20 + k * 92, 20, '', { w: 84, h: 44, cls: 'taccounting-node green hidden' }); }).join('') +
      I('taccounting-m1-main', 20, 78, '', { w: 450, h: 308, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-m1-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-m1-side') +
      T.moral('taccounting-m1-moral', 0, 398, 800, '補助元帳は明細を、総勘定元帳は合計を持つ'),
    steps: [
      { line: M1_N.at('h1', 'o1'), say: 'Kumo Labsは<b>受注から入金まで</b>でお金を稼ぎます。顧客の注文から銀行への入金まで5つのステップです。', run: function (a) {
        m1Flow(a, 'o2c', -1); T.mark(a, M1_NODE, M1_NODE, 'taccounting-on'); T.wires(a, M1_WIRE, M1_WIRE);
        a.text('taccounting-m1-main', hd('誰が何をするか') + tbl([['ステップ', ''], ['チーム', ''], ['システム', '']], [
          ['受注', '売上', 'CRM / 販売'], ['納品', 'デリバリー', 'プロジェクト管理ツール'], ['請求', '請求', '請求システム'], ['回収', '財務', '銀行'], ['入金消込', '経理', '売掛金の補助元帳']]));
        side(a, 'taccounting-m1-side', '受注から入金まで', ['<b>O2C</b>とも呼ぶ。日本語ではよく販売管理。', '経理が目にする前に、多くのチームとシステムが関わる。']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 3800 },
      { line: M1_N.at('o2'), say: f('Aoba Clinicが{0}のサポート作業を注文します（SO-118）。受注はただの<b>約束</b>です。まだ何も稼いでいないので、仕訳はありません。', T.yen(M1_INV)), run: function (a) {
        m1Flow(a, 'o2c', 0);
        a.text('taccounting-m1-main', hd('受注 SO-118') + tbl([['項目', ''], ['値', '']], [['顧客', 'Aoba Clinic'], ['品目', 'サポート作業、5月分'], ['金額', T.yen(M1_INV)], ['状態', '未完了、未納品']]) +
          T.small('仕訳：なし。受注は販売システムの中だけにある。'));
        side(a, 'taccounting-m1-side', 'まだ会計ではない', ['収益には署名ではなく納品が必要。', ['よくあるバグ：受注を保存した時点で売上を計上する。', 'taccounting-no']]);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 3800 },
      { line: M1_N.at('o3'), say: f('作業が納品され、請求書INV-2041が送られます。ここで仕訳が生まれます：<b>借方 売掛金、貸方 売上</b> {0}。', num(M1_INV)), run: function (a) {
        m1Flow(a, 'o2c', 2);
        a.text('taccounting-m1-main', hd('請求書INV-2041を計上') + T.entryTbl([['1200', M1_INV, 0], ['4100', 0, M1_INV]]) +
          hd('売掛金の補助元帳：請求書ごとに1行') + tbl([['顧客', ''], ['請求', ''], ['未回収', 'n']], [['Aoba Clinic', 'INV-2041', num(M1_INV)]], ['hi']));
        side(a, 'taccounting-m1-side', '2つの場所、1つの金額', ['<b>売掛金の補助元帳</b>は、誰がいくら払うべきかを請求書ごとに知っている。', '総勘定元帳が見るのは1200勘定の合計だけ。これが<b>統制勘定</b>。']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
        a.send(M1_NODE[1], M1_NODE[2], 'INV');
      }, wait: 4000 },
      { line: M1_N.at('o4'), say: 'Aoba Clinicが支払います。<b>入金消込</b>で銀行の明細をINV-2041に照合し、借方 現金、貸方 売掛金を計上します。', run: function (a) {
        m1Flow(a, 'o2c', 4);
        a.text('taccounting-m1-main', hd('銀行明細を請求書に照合') + tbl([['銀行明細', ''], ['金額', 'n'], ['照合', '']], [
          ['AOBA CLINIC INV2041', num(M1_INV), 'INV-2041 · 消込済'], ['KAWASE D', num(88000), '参照なし · 未消込']], ['ok', 'warn']) +
          T.entryTbl([['1100', M1_INV, 0], ['1200', 0, M1_INV]]));
        side(a, 'taccounting-m1-side', '入金消込', [['振込に参照番号あり → 自動で照合。', 'taccounting-yes'], ['参照なし → 人が照合する。それまでは未消込の入金として待つ。', 'taccounting-warn'],
          '日本の振込は振込人名がカタカナで届くので、照合ルールではよく名前を比べる。']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 4200 },
      { line: M1_N.at('h3', 'k1'), say: f('未回収の請求書は<b>年齢区分</b>に分けます。未回収{0}、月の売上{1}なので、<b>DSO</b>は{2}日です。', num(M1_AR), num(M1_SALES), M1_DSO), run: function (a) {
        m1Flow(a, 'o2c', 3);
        a.text('taccounting-m1-main', m1Age(true));
        side(a, 'taccounting-m1-side', '売上債権回転日数', ['何日分の売上がまだ回収されていないか。', ['Sora Pharmacyは75日遅れ：貸倒れになる前に督促する。', 'taccounting-warn'],
          'DSOが低い = 現金が早く入る。']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 4200 },
      { line: M1_N.at('h2', 'p1'), say: f('お金は<b>購買から支払まで</b>で出ていきます。Kumo Labsは発注書PO-55で、モニターを{0}台、1台{1}で注文します。', M1_POQ, num(M1_PRICE)), run: function (a) {
        m1Flow(a, 'p2p', 1);
        a.text('taccounting-m1-main', hd('発注書 PO-55') + tbl([['項目', ''], ['値', '']], [['仕入先', 'Hikari Supply'], ['品目', 'モニター'], ['数量', String(M1_POQ)],
          ['単価', num(M1_PRICE)], ['金額', num(M1_POQ * M1_PRICE)], ['承認者', 'チームリーダー']]) + T.small('仕訳：まだなし。発注も約束。'));
        side(a, 'taccounting-m1-side', '購買から支払まで', ['<b>P2P</b>とも呼ぶ。日本語では購買管理。', '承認された発注で、何を、いくつ、いくらで買うかを、お金を使う<b>前に</b>決める。']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 4000 },
      { line: M1_N.at('p2'), say: f('仕入先の請求書は{0}台ですが、倉庫が受け取ったのは{1}台。<b>3点照合</b>が失敗し、請求書は保留されます。', M1_INQ, M1_GRQ), run: function (a) {
        m1Flow(a, 'p2p', 3);
        a.text('taccounting-m1-main', m1Match(M1_INQ));
        side(a, 'taccounting-m1-side', '3点照合', ['発注 = 合意した内容。検収 = 届いたもの。請求書 = 求められた額。', [f('請求どおりに払うと{0}の払いすぎ。', T.yen((M1_INQ - M1_GRQ) * M1_PRICE)), 'taccounting-no'],
          'システムは小さな許容差（端数など）は認め、それ以外は止める。']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 4200 },
      { line: M1_N.at('p3', 'k2'), say: f('訂正後の請求書は一致したので計上します：借方 器具備品、貸方 <b>買掛金</b> {0}。未払{1}、月の仕入{2}なので、<b>DPO</b>は{3}日です。', num(M1_POQ * M1_PRICE), num(M1_AP), num(M1_PURCH), M1_DPO), run: function (a) {
        m1Flow(a, 'p2p', 4);
        a.text('taccounting-m1-main', m1Match(M1_POQ) + T.entryTbl([['1500', M1_POQ * M1_PRICE, 0], ['2100', 0, M1_POQ * M1_PRICE]]));
        side(a, 'taccounting-m1-side', '支払期日に払う', ['<b>支払処理</b>で、照合済みで期日が来た請求書をまとめて払う。', f('DPO = {0} ÷ {1} × {2} = {3}日。', num(M1_AP), num(M1_PURCH), M1_DAYS, M1_DPO),
          '遅く払えば仕入先が困り、早く払えば資金が減る。約束の日に払う。']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 4400 },
      { line: M1_N.at('h4', 't1'), say: 'どちらの流れも<b>補助元帳</b>（誰がいくら）に入り、総勘定元帳の<b>統制勘定</b>に集計されます。両者の合計は常に一致しなければなりません。', run: function (a) {
        m1Flow(a, 'o2c', -1); T.mark(a, M1_NODE, M1_NODE, 'taccounting-on'); T.wires(a, M1_WIRE, M1_WIRE);
        a.text('taccounting-m1-main', hd('補助元帳 = 統制勘定') + tbl([['補助元帳', ''], ['明細の合計', 'n'], ['総勘定元帳の勘定', ''], ['総勘定元帳の残高', 'n']], [
          ['売掛金（顧客）', num(M1_AR), '1200', num(M1_AR)], ['買掛金（仕入先）', num(M1_AP), '2100', num(M1_AP)]], ['ok', 'ok']));
        a.text('taccounting-m1-tag', 'DSO 20日 · DPO 20日 · 補助元帳と総勘定元帳が一致');
        side(a, 'taccounting-m1-side', 'まとめ', ['受注と発注は約束。請求書と支払が仕訳を作る。', '3点照合が払いすぎを防ぐ。', ['補助元帳の合計 = 総勘定元帳の統制勘定。', 'taccounting-yes']]);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-tag taccounting-m1-side taccounting-m1-moral'));
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Systems map (sample architecture) ======================= */
  var M2_N = T.notes('accounting-systems-map', [
    ['h1', '# 会計システムの全体図'],
    ['a1', '発生元システム：請求、購買、給与、経費、銀行'],
    ['a2', 'マスターデータ：勘定科目、税区分、取引先'],
    ['a3', '自動仕訳エンジン：業務のできごと → ルールで仕訳行に'],
    ['a4', '総勘定元帳 (GL)：ただ1つの正式な帳簿'],
    ['a5', 'レポートとBI：GLを読む。入力し直さない'],
    ['s0', ''],
    ['h2', '# インターフェース'],
    ['i1', '- 各バッチに件数とコントロールトータルを持たせる'],
    ['i2', '- 各イベントに一意のIDがあるので、再送しても安全'],
    ['s1', ''],
    ['h3', '# ポイント'],
    ['t1', 'GLへは一方向に流し、つなぎ目ごとにコントロールトータル']
  ]);
  /* source systems: [label, sub-label] */
  var M2_SRC = [['請求', '請求書'], ['購買', '仕入先の請求'], ['給与', '給与'], ['費用', '経費精算'], ['銀行明細の取込', '銀行明細']];
  var M2_CNT = 128, M2_TOT = 18400000, M2_LOST = 150000;
  T.check(M2_SRC.length === 5 && M2_TOT - M2_LOST === 18250000, 'accounting-systems-map');
  var M2_SN = T.ids('taccounting-m2-s', 5), M2_SW = T.ids('taccounting-m2-sw', 5);
  var M2_KEYS = ['taccounting-m2-md', 'taccounting-m2-pe', 'taccounting-m2-gl', 'taccounting-m2-bi'];
  var M2_W = ['taccounting-m2-w0', 'taccounting-m2-w1', 'taccounting-m2-w2'];
  var M2_ALL = M2_SN.concat(M2_KEYS, ['taccounting-m2-side', 'taccounting-m2-moral']);
  var M2_NODES = M2_SN.concat(M2_KEYS);
  var m2Pic = function (a, on, wires, hi, bad) {
    T.wires(a, M2_SW.concat(M2_W), wires);
    T.mark(a, M2_NODES, hi || [], 'taccounting-on');
    T.mark(a, M2_NODES, bad || [], 'taccounting-bad');
    paint(a, M2_ALL, on);
  };
  S.push({
    level: 'mid', id: 'accounting-systems-map', title: 'システム全体図：発生元、自動仕訳、総勘定元帳', pillar: 'システム', file: 'systems-map.md',
    tag: 'ほとんどの仕訳は<b>ほかのシステム</b>が作ります。自動仕訳エンジンがそのイベントを仕訳行に変え、コントロールトータルが途中で何も失われていないことを証明します。',
    code: M2_N.code,
    html: svg(M2_SW.map(function (id, k) { return wire(id, T.line(130, 48 + k * 72, 176, 190), {}); }).join('') +
      wire('taccounting-m2-w0', T.line(300, 190, 336, 190), {}) + wire('taccounting-m2-w1', T.line(403, 86, 403, 128), { cls: 'dashed' }) +
      wire('taccounting-m2-w2', T.line(403, 252, 403, 296), {})) +
      M2_SRC.map(function (s, k) { return I(M2_SN[k], 20, 20 + k * 72, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 110, h: 56, cls: 'taccounting-node blue hidden' }); }).join('') +
      I('taccounting-m2-md', 336, 20, '<b>マスターデータ</b><small>勘定 · 税区分 · 取引先</small>', { w: 134, h: 66, cls: 'taccounting-node purple hidden' }) +
      I('taccounting-m2-pe', 176, 140, '<b>自動仕訳エンジン</b><small>イベント → ルールで仕訳行</small>', { w: 124, h: 100, cls: 'taccounting-node amber hidden' }) +
      I('taccounting-m2-gl', 336, 128, '<b>総勘定元帳</b><small>仕訳 · 残高</small>', { w: 134, h: 124, cls: 'taccounting-node green hidden' }) +
      I('taccounting-m2-bi', 336, 296, '<b>レポート &amp; BI</b><small>財務諸表 · KPI</small>', { w: 134, h: 70, cls: 'taccounting-node gray hidden' }) +
      T.sideBox('taccounting-m2-side') +
      T.moral('taccounting-m2-moral', 0, 398, 800, 'GLへは一方向に流し、つなぎ目ごとにコントロールトータル'),
    steps: [
      { line: M2_N.at('h1', 'a1'), say: 'Kumo Labsには5つの<b>発生元システム</b>があります。それぞれが業務のできごと（請求書、仕入先の請求、給与、経費精算、銀行明細）を自分のデータベースに記録します。', run: function (a) {
        side(a, 'taccounting-m2-side', '仕訳はどこから始まるか', ['経理担当者が手で入力する仕訳はごくわずか。', 'ほとんどは請求、購買、給与、経費、銀行が作る。', 'それぞれの発生元が自分の<b>明細</b>を持つ。']);
        m2Pic(a, M2_SN.concat('taccounting-m2-side'), [], M2_SN);
      }, wait: 3800 },
      { line: M2_N.at('a2'), say: 'すべてのシステムが<b>マスターデータ</b>を共有します：勘定科目表、税区分、顧客と仕入先の一覧です。', run: function (a) {
        side(a, 'taccounting-m2-side', 'マスターは1つ、使う人は多数', ['請求システムとGLで顧客コードや税率が食い違うと、仕訳が壊れる。', ['マスターごとに持ち主を1人決め、そこから変更を配る。', 'taccounting-yes']]);
        m2Pic(a, M2_SN.concat('taccounting-m2-md taccounting-m2-side'), [], ['taccounting-m2-md']);
      }, wait: 3800 },
      { line: M2_N.at('a3'), say: '<b>自動仕訳エンジン</b>は各イベントを受け取り、手入力ではなくルールで、釣り合う仕訳行に変えます。', run: function (a) {
        side(a, 'taccounting-m2-side', '自動仕訳エンジン', ['日本のチームはよく自動仕訳と呼ぶ。', '業務データと会計データをつなぐ橋。', 'ルールは設定なので、変更にはレビューが必要。']);
        m2Pic(a, M2_SN.concat('taccounting-m2-md taccounting-m2-pe taccounting-m2-side'), M2_SW, ['taccounting-m2-pe']);
        a.send(M2_SN[0], 'taccounting-m2-pe', 'イベント');
      }, wait: 3800 },
      { line: M2_N.at('a3'), say: 'ルールの実例：¥500,000の「請求書発行」イベントは<b>借方 1200、貸方 4100</b>になり、顧客と製品はディメンションとして残ります。', run: function (a) {
        a.text('taccounting-m2-side', hd('ルール：請求書発行') + tbl([['イベントの項目', ''], ['値', '']], [['type', 'invoice.issued'], ['amount', num(500000)], ['customer', 'C-12'], ['product', 'サポート']]) +
          tbl([['行', ''], ['借方', 'n'], ['貸方', 'n']], [['1200（顧客 C-12）', num(500000), ''], ['4100（サポート）', '', num(500000)]], ['', '']) + T.small('税の行は上級レベルで追加します。'));
        m2Pic(a, M2_SN.concat('taccounting-m2-md taccounting-m2-pe taccounting-m2-side'), M2_SW, ['taccounting-m2-pe', M2_SN[0]]);
      }, wait: 4200 },
      { line: M2_N.at('a4'), say: '仕訳行は、ただ1つの正式な帳簿である<b>総勘定元帳</b>に入ります。GLが持つのは勘定ごとの合計で、明細は発生元に残ります。', run: function (a) {
        side(a, 'taccounting-m2-side', '総勘定元帳', ['日本語では総勘定元帳。ふつうはERPの1モジュール。', '1200勘定は合計1つ。顧客ごとの内訳は請求システムが知っている。', ['ドリルダウンのリンク（イベントID）で、GLの行から発生元へ飛べる。', 'taccounting-yes']]);
        m2Pic(a, M2_SN.concat('taccounting-m2-md taccounting-m2-pe taccounting-m2-gl taccounting-m2-side'), M2_SW.concat('taccounting-m2-w0 taccounting-m2-w1'), ['taccounting-m2-gl']);
        a.send('taccounting-m2-pe', 'taccounting-m2-gl', '仕訳行');
      }, wait: 4000 },
      { line: M2_N.at('h2', 'i1'), say: f('インターフェースのバッチには必ず<b>コントロールトータル</b>があります。請求システムは{0}件、{1}を送り、GLも同じだけ受け取ったので、このつなぎ目は証明されました。', M2_CNT, T.yen(M2_TOT)), run: function (a) {
        a.text('taccounting-m2-side', hd('コントロールトータル · 請求 → GL') + tbl([['', ''], ['件数', 'n'], ['金額', 'n']], [['送信', String(M2_CNT), num(M2_TOT)], ['受信', String(M2_CNT), num(M2_TOT)]], ['', 'ok']) +
          T.li('件数と合計が一致 → バッチは完全。', 'taccounting-yes') + T.li('月末ではなく、毎回の実行後に自動で確認する。'));
        m2Pic(a, M2_SN.concat('taccounting-m2-md taccounting-m2-pe taccounting-m2-gl taccounting-m2-side'), M2_SW.concat('taccounting-m2-w0 taccounting-m2-w1'), [M2_SN[0], 'taccounting-m2-gl']);
      }, wait: 4200 },
      { line: M2_N.at('i1', 'i2'), say: f('翌日、ネットワークエラーでイベントが1件落ちます：送信{0}、受信{1}、不足{2}。チェックはすぐに失敗し、イベントは<b>IDで再送</b>されるので、二重に計上されません。', M2_CNT, M2_CNT - 1, T.yen(M2_LOST)), run: function (a) {
        a.text('taccounting-m2-side', hd('コントロールトータル · 次の実行') + tbl([['', ''], ['件数', 'n'], ['金額', 'n']], [['送信', String(M2_CNT), num(M2_TOT)], ['受信', String(M2_CNT - 1), num(M2_TOT - M2_LOST)]], ['', 'bad']) +
          T.li(f('差：1件、{0}。アラートを出した。', num(M2_LOST)), 'taccounting-no') + T.li('同じイベントIDで再送：GLはすでにあるIDを飛ばす。', 'taccounting-yes'));
        m2Pic(a, M2_SN.concat('taccounting-m2-md taccounting-m2-pe taccounting-m2-gl taccounting-m2-side'), M2_SW.concat('taccounting-m2-w0 taccounting-m2-w1'), [], ['taccounting-m2-pe']);
      }, wait: 4400 },
      { line: M2_N.at('a5'), say: '<b>レポートとBI</b>はGLから読みます。誰も数字を手でスプレッドシートに写さないので、どのレポートも元帳とつながります。', run: function (a) {
        side(a, 'taccounting-m2-side', 'レポート', ['財務諸表、KPI、税務申告はすべてGLの残高から始まる。', '分析用にデータウェアハウスが毎晩GLをコピーすることもある。', ['ルール：レポートは読むだけ。書き戻さない。', 'taccounting-yes']]);
        m2Pic(a, M2_SN.concat(M2_KEYS, 'taccounting-m2-side'), M2_SW.concat(M2_W), ['taccounting-m2-bi']);
      }, wait: 4000 },
      { line: M2_N.at('h3', 't1'), say: '全体図は<b>一方向</b>に流れます：発生元 → 自動仕訳エンジン → GL → レポート。マスターデータを共有し、つなぎ目ごとにコントロールトータルがあります。', run: function (a) {
        side(a, 'taccounting-m2-side', 'まとめ', ['発生元は明細を、GLは合計を持つ。', 'ほとんどの仕訳は人ではなくルールが作る。', ['すべてのインターフェースに件数 + 合計 + 一意のID。', 'taccounting-yes']]);
        m2Pic(a, M2_SN.concat(M2_KEYS, 'taccounting-m2-side taccounting-m2-moral'), M2_SW.concat(M2_W), M2_NODES);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Month-end close and its KPIs ======================= */
  var M3_N = T.notes('month-end-close', [
    ['h1', '# 月次決算'],
    ['c1', 'WD1：締め（カットオフ）、補助元帳を締める'],
    ['c2', 'WD2：銀行と統制勘定を照合'],
    ['c3', 'WD3：決算整理仕訳（未払・前払、減価償却）'],
    ['c4', 'WD4：変動をレビュー、期間をロック、報告'],
    ['s0', ''],
    ['h2', '# 照合'],
    ['r1', '- 2つの情報源が一致するか、差をすべて説明する'],
    ['s1', ''],
    ['h3', '# KPI'],
    ['k1', '- 締め日数、手入力の仕訳、ロック後の修正'],
    ['s2', ''],
    ['h4', '# ポイント'],
    ['t1', '速い決算とは、毎月行う小さなチェックの一覧である']
  ]);
  /* bank reconciliation, 31 May */
  var M3_BANK = 2350000, M3_GL = 2480000, M3_DIT = 300000, M3_OUT = 120000, M3_FEE = 2200, M3_UNREC = 52200;
  var M3_BADJ = M3_BANK + M3_DIT - M3_OUT, M3_GADJ = M3_GL - M3_FEE + M3_UNREC;
  var M3_EQUIP = 300000, M3_LIFE = 60, M3_DEP = M3_EQUIP / M3_LIFE;
  /* flux review: [account, April, May] */
  var M3_FLUX = [['5100', 200000, 200000], ['5200', 180000, 261000], ['5400', 20000, 20000]];
  var M3_PCT = Math.round((M3_FLUX[1][2] - M3_FLUX[1][1]) / M3_FLUX[1][1] * 100);
  var M3_DAYS = [9, 8, 8, 7, 5, 4], M3_MON = ['12月', '1月', '2月', '3月', '4月', '5月'];
  T.check(M3_BADJ === 2530000 && M3_GADJ === M3_BADJ && M3_DEP === 5000 && M3_PCT === 45 && M3_DAYS.length === M3_MON.length, 'month-end-close');
  var M3_CAL = [['WD1', '締め · 売掛金と買掛金を締める', 'blue'], ['WD2', '銀行と統制勘定を照合', 'purple'], ['WD3', '未払計上 · 減価償却', 'amber'], ['WD4', 'レビュー · ロック · 報告', 'green']];
  var M3_ALL = ['taccounting-m3-cal', 'taccounting-m3-main', 'taccounting-m3-tag', 'taccounting-m3-side', 'taccounting-m3-moral'];
  var m3Cal = function (on) {
    return '<div class="taccounting-grid" style="grid-template-columns:repeat(4,1fr)">' + M3_CAL.map(function (c, k) { return T.cell(c[0], '<span>' + c[1] + '</span>', c[2], on === k); }).join('') + '</div>';
  };
  var m3Rec = function () {
    return hd('銀行勘定調整 · 5月31日') + tbl([['銀行側', ''], ['金額', 'n'], ['帳簿側', ''], ['金額', 'n']], [
      ['銀行残高証明', num(M3_BANK), 'GLの現金 1100', num(M3_GL)],
      ['+ 未達の入金', num(M3_DIT), '− 未記帳の振込手数料', num(M3_FEE)],
      ['− 未決済の支払', num(M3_OUT), '+ 未記帳の入金', num(M3_UNREC)],
      ['調整後の銀行残高', num(M3_BADJ), '調整後の帳簿残高', num(M3_GADJ)]], ['', '', '', 'tot ok']);
  };
  S.push({
    level: 'mid', id: 'month-end-close', title: '月次決算とそのKPI', pillar: '決算', file: 'month-end-close.md',
    tag: '月の締めは<b>チェックのカレンダー</b>です。締め、照合、修正、レビュー、ロックを行い、何営業日かかったかで測ります。',
    code: M3_N.code,
    html: I('taccounting-m3-cal', 20, 20, '', { w: 450, h: 96, cls: 'hidden' }) +
      I('taccounting-m3-main', 20, 128, '', { w: 450, h: 258, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-m3-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-m3-side') +
      T.moral('taccounting-m3-moral', 0, 398, 800, '速い決算とは、毎月行う小さなチェックの一覧である'),
    steps: [
      { line: M3_N.at('h1', 'c1', 'c2', 'c3', 'c4'), say: 'Kumo Labsは5月を4<b>営業日</b>（WD1–WD4）で締めます。日ごとに担当者つきの決まった作業があります。', run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(-1));
        a.text('taccounting-m3-main', hd('決算チェックリスト（抜粋）') + tbl([['作業', ''], ['担当', ''], ['日', 'c']], [
          ['5月分の請求書と請求を締める', '請求 / 買掛金', 'WD1'], ['銀行勘定調整', '経理', 'WD2'], ['売掛金・買掛金 vs GL', '経理', 'WD2'],
          ['未払計上、減価償却', '経理', 'WD3'], ['変更のレビュー', '経理責任者', 'WD4'], ['5月をロック', '経理責任者', 'WD4']]));
        side(a, 'taccounting-m3-side', '決算', ['日本語では<b>月次決算</b>（月ごと）と年次決算（年度末）。', '毎月同じ手順なので、一覧にし、担当を決め、自動化できる。']);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 3800 },
      { line: M3_N.at('c1'), say: '<b>締め（カットオフ）</b>で、各できごとを正しい月に入れます。5月31日に納品した作業は、請求が6月2日でも5月のものです。', run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(0));
        a.text('taccounting-m3-main', hd('締めのチェック') + tbl([['できごと', ''], ['発生', ''], ['記録', ''], ['月', '']], [
          ['Aoba Clinicへのサポート', '5月31日', '6月2日', '5月'], ['サーバー費の請求', '5月の使用分', '6月5日', '5月'], ['ノートPCを発注', '5月30日', '—', '6月（納品時）']], ['ok', 'ok', '']));
        side(a, 'taccounting-m3-side', '締め（カットオフ）', ['決めるのは書類の日付ではなく<b>できごと</b>の日付。', '次に売掛金と買掛金の補助元帳を5月で締める：新しいものは6月へ。']);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4000 },
      { line: M3_N.at('c2', 'h2', 'r1'), say: f('<b>銀行勘定調整</b>：銀行は{0}、GLは{1}。わかっている4項目で差が説明でき、両側とも{2}に調整されます。', num(M3_BANK), num(M3_GL), num(M3_BADJ)), run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(1));
        a.text('taccounting-m3-main', m3Rec());
        side(a, 'taccounting-m3-side', '調整項目', ['タイミング：まだ明細にない入金、まだ決済されていない支払。', '帳簿にないもの：振込手数料と顧客からの入金。', ['差の1円1円に理由がある。', 'taccounting-yes']]);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4400 },
      { line: M3_N.at('c2', 'r1'), say: '帳簿側の項目には仕訳が必要です：<b>振込手数料</b>と、記帳漏れの顧客入金を計上します。タイミングの項目は翌月に自然に解消します。', run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(1));
        a.text('taccounting-m3-main', hd('調整から生まれる仕訳') + T.entryTbl([['5600', M3_FEE, 0], ['1100', 0, M3_FEE]], null, true) + T.entryTbl([['1100', M3_UNREC, 0], ['1200', 0, M3_UNREC]], null, true) +
          T.small('補助元帳も：売掛金明細 1,200,000 = GL 1200 · 買掛金明細 600,000 = GL 2100'));
        side(a, 'taccounting-m3-side', '直すのは帳簿で、銀行ではない', ['仕訳が必要なのは帳簿側の項目だけ。', ['説明できない差を、適当な勘定に「埋め合わせ」しない。', 'taccounting-no']]);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4200 },
      { line: M3_N.at('c3'), say: f('<b>決算整理仕訳</b>：まだ請求されていない費用を計上し、減価償却費を計上します。{0}のサーバーを{1}か月で償却すると、月{2}です。', num(M3_EQUIP), M3_LIFE, num(M3_DEP)), run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(2));
        a.text('taccounting-m3-main', hd('減価償却 · 5月') + T.entryTbl([['5300', M3_DEP, 0], ['1510', 0, M3_DEP]]) +
          T.small(f('{0} ÷ {1}か月 = 月{2}（定額法、残存価額なし。この例の場合）', num(M3_EQUIP), M3_LIFE, num(M3_DEP))));
        side(a, 'taccounting-m3-side', '入力せず、生成する', ['固定資産台帳がすべての資産の減価償却費を計算する。', '残りは未払・前払のスケジュール（基礎レベル）が計上する。', '生成したバッチには必ずコントロールトータルがある。']);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4200 },
      { line: M3_N.at('c4'), say: f('<b>増減分析</b>：各勘定を前月と比べます。サーバー費は{0}%増えて20%の基準を超えたので、承認の前に誰かが説明しなければなりません。', M3_PCT), run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(3));
        a.text('taccounting-m3-main', hd('増減分析 · 4月 vs 5月') + tbl([['勘定科目', ''], ['4月', 'n'], ['5月', 'n'], ['増減', 'n']],
          M3_FLUX.map(function (r) { return [acc(r[0]), num(r[1]), num(r[2]), Math.round((r[2] - r[1]) / r[1] * 100) + '%']; }), ['', 'warn', '']) +
          T.small('コメント：5月10日に新しい顧客環境が稼働（想定どおり）。'));
        side(a, 'taccounting-m3-side', '「なぜ？」と聞く', ['大きな変動から、勘定の誤り、未払計上の漏れ、二重計上が見つかる。', 'ルールを決める。例：20%超かつ¥50,000超 → 説明する。']);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4200 },
      { line: M3_N.at('c4'), say: '次に経理責任者が<b>5月をロック</b>します。後から5月の日付で計上しようとしても拒否され、修正は参照つきで6月に入れます。', run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(3));
        a.text('taccounting-m3-main', hd('期間の状態') + tbl([['期間', ''], ['状態', ''], ['計上', '']], [['4月', 'ロック済', '拒否'], ['5月', 'ロック済（WD4）', '拒否'], ['6月', '未回収', '可']], ['', 'hi', 'ok']) +
          T.small('POST 2026-05-28 … → 409 period_locked'));
        side(a, 'taccounting-m3-side', 'なぜロックする？', ['経営陣に送ったレポートが、知らないうちに変わってはいけない。', ['「気をつけて」と頼むのではなく、システムでロックする。', 'taccounting-yes']]);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4000 },
      { line: M3_N.at('h3', 'k1'), say: f('いちばん大事なKPIは<b>締め日数</b>です。自動化とチェックリストで、Kumo Labsは{1}の{0}日から{3}の{2}日になりました。', M3_DAYS[0], M3_MON[0], M3_DAYS[5], M3_MON[5]), run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(-1));
        a.text('taccounting-m3-main', hd('締めにかかった営業日数') + T.hbars(M3_MON.map(function (m, k) { return [m, M3_DAYS[k], k > 3 ? 'green' : 'amber', f('{0}日', M3_DAYS[k])]; }), 10, 200) +
          T.small('ほかのKPI：手入力仕訳の割合 · 期限内の照合 · ロック後の修正'));
        side(a, 'taccounting-m3-side', '決算のKPI', ['<b>締め日数</b>：月末から数字をロックするまでの営業日数。', '手入力の仕訳が少ない = 誤りが少ない。', 'ロック後の修正はゼロに近いのがよい。']);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4200 },
      { line: M3_N.at('h4', 't1'), say: '速い決算は急ぐことではありません。<b>小さなチェック</b>（締め、照合、増減分析、ロック）を毎月同じやり方で行うことです。', run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(-1));
        a.text('taccounting-m3-main', m3Rec());
        a.text('taccounting-m3-tag', '5月：4営業日で締め · 銀行と補助元帳を照合済 · ロック済');
        side(a, 'taccounting-m3-side', 'まとめ', ['締めはできごとの日付で。', '照合：2つの情報源が一致するか、差をすべて説明する。', ['レビューしてロックし、締め日数を測る。', 'taccounting-yes']]);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-tag taccounting-m3-side taccounting-m3-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'order-to-cash': {
      facts: [['受注から入金まで（販売管理）', '受注、納品、請求、回収、入金消込'], ['購買から支払まで（購買管理）', '購買依頼、発注、検収、仕入先の請求書、支払'],
        ['3点照合', '支払の前に、発注、検収、仕入先の請求書が一致していること'], ['統制勘定', '残高が補助元帳の合計と等しいGLの勘定（例：1200）'],
        ['DSO / DPO', 'まだ回収されていない売上の日数 / まだ支払っていない仕入の日数']],
      pitfalls: ['納品時ではなく、受注を保存した時点で売上を計上する。', '売掛金や買掛金の統制勘定に直接手で仕訳を入れられるようにして、補助元帳と合わなくなる。',
        '検収なしで仕入先の請求書を払い、過大請求や架空請求を招く。', '未消込の入金を何か月も放置し、延滞している顧客が見えなくなる。'],
      uses: ['ERPの販売・購買モジュールは、請求と支払の時点で自動的にGLへ計上する。', '財務チームは売掛金の年齢表と買掛金の支払予定から資金繰りを予測する。'],
      interview: [{ q: '売掛金の補助元帳とGLの1200勘定が¥88,000違います。どこを見ますか？', a: '1200に直接入れた手入力の仕訳、GLへの計上に失敗した請求書や入金、タイミング（補助元帳の項目が別の期間の日付になっている）を見ます。根本原因を直し、統制勘定への直接計上を禁止します。' },
        { q: '3点照合は何を防ぎますか？', a: '注文していない、届いていない、または数量や価格を誤って請求されたものへの支払を防ぎます。予防的な統制で、ふつうはERPの中で小さな許容差つきで自動化されています。' }]
    },
    'accounting-systems-map': {
      facts: [['発生元システム', '業務のできごとを記録するシステム：請求、購買、給与、経費、銀行'], ['自動仕訳エンジン', 'イベントを釣り合う仕訳行に変えるルール'],
        ['総勘定元帳 (general ledger)', 'ただ1つの正式な帳簿。仕訳行と残高を持つ'], ['コントロールトータル', 'バッチの件数と合計。インターフェースの両側で比べる'],
        ['冪等性キー', '再送しても二重計上されないための一意のイベントID']],
      pitfalls: ['コントロールトータルのないインターフェース：失われたり重複したりしたイベントに、決算まで誰も気づかない。', 'システムごとに税区分や顧客コードのコピーを持ち、だんだん食い違う。',
        'GLの数字をスプレッドシートに入力し直してレポートを作り、帳簿と合わなくなる。', 'レビューもテストもせずに本番の転記ルールを変える。'],
      uses: ['ERPプロジェクト（SAP、Oracle、国産ERP）は、労力の多くをインターフェースと転記ルールにかける。', '監査人はイベントIDを使って、GLの行のサンプルを発生元の書類までたどる。'],
      interview: [{ q: 'GLへのインターフェースを、安全に再実行できるようにするには？', a: 'すべてのイベントに一意のIDを付けて仕訳に保存し、GLはすでにあるIDを拒否します。バッチごとに件数と金額のコントロールトータルを持たせ、自動で確認し、差があればアラートを出します。' }]
    },
    'month-end-close': {
      facts: [['月次決算 (month-end close)', '月の帳簿を確定すること：締め、照合、修正、レビュー、ロック'], ['締め（カットオフ）', '各できごとを、それが起きた期間に記録すること'],
        ['銀行勘定調整', '銀行の明細と現金勘定の差を、すべて説明すること'], ['増減分析', '勘定残高の大きな変動を、前期や予算と比べてレビューすること'],
        ['締め日数', '期末から数字がロックされるまでの営業日数']],
      pitfalls: ['説明できない照合差を仮勘定や雑勘定に入れて、そのまま忘れる。', '期間を開けたままにして、遅れて入った仕訳が送付済みのレポートを変えてしまう。',
        '照合を月中に少しずつではなく、最終日にまとめて行う。', '速さだけを測り、品質（ロック後の修正）が悪くなる。'],
      uses: ['決算管理ツールは、作業ごとにチェックリスト、担当、証跡を記録する。', '監査人は照合と期間ロックの設定を、重要な統制としてレビューする。'],
      interview: [{ q: '9日かかっている決算を短くするには？', a: '作業とその順番を洗い出し、照合と未払計上を月中に移し（継続的な会計）、補助元帳からの計上とコントロールトータルを自動化し、増減分析の基準を決め、システムで期間をロックします。締め日数とロック後の修正を一緒に追います。' }]
    }
  });
})();
