/* ERP Basics track — Advanced lessons (level 'adv'): integrations (EDI, APIs), configuration vs customisation
 * (fit to standard), data migration, period-end close.
 * Uses the helper kit window.TERP from core.js (notes by key, paint/wires full end state, f() sentences).
 * Numbers come from the fixed data below, with checks that throw if they drift.
 * All companies, people and figures are fictional. CSS: advanced.css (+ shared rules in core.css). */
(function () {
  'use strict';
  var T = window.TERP, I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;
  var S = [];

  /* ======================= 9. Integrations: EDI and APIs ======================= */
  var I_N = T.notes('erp-integrations', [
    ['h1', '# ERP は単独では動かない'],
    ['d1', '得意先、仕入先、銀行、ネットショップ、物流'],
    ['s0', ''],
    ['h2', '# EDI · 電子データ交換'],
    ['e1', '企業間でやり取りする標準ビジネスメッセージ'],
    ['e2', '例：UN/EDIFACT ORDERS、ANSI X12 850'],
    ['e3', '多くはバッチ処理。AS2 またはネットワーク事業者経由'],
    ['s1', ''],
    ['h3', '# API'],
    ['a1', '他システムがリアルタイムで ERP を直接呼び出す'],
    ['a2', '例：POST /sales-orders に JSON → 受注番号'],
    ['s2', ''],
    ['h4', '# 安全に保つためのルール'],
    ['r1', '- 取引先コードを自社マスタに変換'],
    ['r2', '- 冪等性：同じメッセージが2回来ても受注は1件'],
    ['r3', '- エラーはキューへ。黙って捨てない'],
    ['r4', '- 個別接続ではなくハブ（ミドルウェア）'],
    ['s3', ''],
    ['h5', '# まとめ'],
    ['t1', '明確な取り決めと監視で連携する']
  ]);
  var I_EDI = 120, I_ERR = 1, I_OK = I_EDI - I_ERR, I_SYS = 6, I_P2P = I_SYS * (I_SYS - 1) / 2, I_HUB = I_SYS;
  T.check(I_OK === 119 && I_P2P === 15 && I_HUB === 6, 'erp-integrations');
  var I_ALL = ['terp-i-rt', 'terp-i-ws', 'terp-i-mw', 'terp-i-db', 'terp-i-q', 'terp-i-side', 'terp-i-p2p', 'terp-i-hub', 'terp-i-moral'];
  var I_W = ['terp-i-w0', 'terp-i-w1', 'terp-i-w2', 'terp-i-w3'];
  var iMw = function (a, body) { a.text('terp-i-mw', hd('連携ハブ') + (body || '<small class="terp-cap">ミドルウェア / iPaaS</small>')); };
  var iBase = function (a) {
    a.text('terp-i-rt', hd('小売業者 · キタマート') + '<div class="row"><span class="chip">EDI</span><span class="chip">夜間バッチ</span></div>');
    a.text('terp-i-ws', hd('ネットショップ') + '<div class="row"><span class="chip">REST API</span><span class="chip">リアルタイム</span></div>');
    iMw(a);
  };
  var iQ = function (a, ok, err, extra) { a.text('terp-i-q', hd('監視') + fld('計上済み', ok, 'terp-good') + fld('エラーキュー内', err, err ? 'terp-bad' : '') + (extra || '')); };
  S.push({
    level: 'adv', id: 'erp-integrations', title: 'システム連携：EDI と API', pillar: '連携', file: 'integration.md',
    tag: '受注は <b>EDI</b> でバッチ、<b>API</b> でリアルタイムに届きます。マッピング、冪等性、エラーキューで安全に処理します。',
    code: I_N.code,
    html: svg(wire('terp-i-w0', T.line(192, 74, 258, 112), {}) + wire('terp-i-w1', T.line(192, 206, 258, 160), {}) + wire('terp-i-w2', T.line(442, 130, 498, 112), {}) +
      wire('terp-i-w3', T.line(552, 160, 640, 196), { cls: 'dashed' })) +
      I('terp-i-rt', 20, 30, '', { w: 172, cls: 'card terp-card amber hidden' }) +
      I('terp-i-ws', 20, 160, '', { w: 172, cls: 'card terp-card purple hidden' }) +
      I('terp-i-mw', 258, 70, '', { w: 184, cls: 'card terp-card blue hidden' }) +
      I('terp-i-db', 498, 60, '<b>ERP</b><small>受注</small>', { w: 110, h: 96, cls: 'terp-db hidden' }) +
      I('terp-i-q', 624, 170, '', { w: 156, cls: 'card terp-card gray hidden' }) +
      I('terp-i-p2p', 20, 30, '', { w: 370, cls: 'card terp-card red hidden' }) +
      I('terp-i-hub', 410, 30, '', { w: 370, cls: 'card terp-card green hidden' }) +
      I('terp-i-side', 20, 290, '', { w: 760, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-i-moral', 0, 404, 800, '明確な取り決めと監視で連携する'),
    steps: [
      { line: I_N.at('h1', 'd1'), say: 'ERP は単独では動きません。得意先、仕入先、銀行、ネットショップ、運送会社がすべて ERP とデータをやり取りし、そのつながり一つひとつが<b>システム連携</b>です。', run: function (a) {
        iBase(a);
        a.text('terp-i-side', hd('ホシサイクルに受注が届く2つの経路') + li('大手小売のキタマートは <b>EDI</b> で注文を送ります。') + li('ホシサイクル自社のネットショップは <b>API</b> で注文を送ります。'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-side'); wires(a, I_W, 'terp-i-w0 terp-i-w1 terp-i-w2');
      }, wait: 3600 },
      { line: I_N.at('h2', 'e1', 'e2', 'e3'), say: f('<b>EDI</b> は企業間で標準のビジネスメッセージを送る仕組みです。今夜のキタマートのファイルには、標準の注文フォーマットで <b>{0}件の注文</b>が入っています。', I_EDI), run: function (a) {
        iBase(a);
        a.text('terp-i-side', hd('EDI') + li('両社は<b>標準メッセージ</b>（例：UN/EDIFACT ORDERS や ANSI X12 850）と通信手段（AS2 またはネットワーク事業者）を取り決めます。') +
          li('通常はバッチ処理で、毎晩または毎時ファイルを送ります。確実で1件あたりのコストは安いものの、取引先ごとの立ち上げに時間がかかります。'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-side'); wires(a, I_W, 'terp-i-w0 terp-i-w1 terp-i-w2');
        a.send('terp-i-rt', 'terp-i-mw', f('{0}件の注文', I_EDI));
      }, wait: 4000 },
      { line: I_N.at('r1'), say: 'ハブは取引先コードをホシサイクルのマスタに<b>マッピング</b>します。キタマートの品目コードは品目 M-200 に、店舗コードは出荷先の得意先になります。', run: function (a) {
        iBase(a);
        iMw(a, '<div class="terp-map"><i>KM-77821</i><b>→</b><span>M-200</span><i>店舗 0412</i><b>→</b><span>C-100-12</span><i>数量 2 CS</i><b>→</b><span>24 個</span></div>');
        a.text('terp-i-side', hd('マッピング') + li('取引先は<b>自社の</b>コードを使います。マッピング表でそれを自社マスタに変換します。') +
          li('単位も同様：12個入りケース（CS）2箱 = 24個。単位マッピングの誤りは典型的な障害です。', 'terp-no'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-side'); wires(a, I_W, 'terp-i-w0 terp-i-w1 terp-i-w2');
        a.send('terp-i-mw', 'terp-i-db', 'SO ×120');
      }, wait: 4200 },
      { line: I_N.at('h3', 'a1', 'a2'), say: 'ネットショップは <b>API</b> を使います。顧客が「購入」を押した瞬間に ERP を呼び出し、1秒以内に受注番号が返ります。', run: function (a) {
        iBase(a);
        a.text('terp-i-side', hd('API（リアルタイム）') + li('JSON で <b>POST /sales-orders</b> → 応答：受注 SO-5120 を作成。') +
          li('即時なので、ショップで在庫や納期を表示できます。ただし ERP は常に稼働し、高速でなければなりません。'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-side'); wires(a, I_W, 'terp-i-w0 terp-i-w1 terp-i-w2');
        a.send('terp-i-ws', 'terp-i-mw', 'WEB-88123'); a.later(600, function () { a.send('terp-i-mw', 'terp-i-db', 'POST'); });
        a.later(1200, function () { a.send('terp-i-db', 'terp-i-ws', 'SO-5120', 'ok'); });
      }, wait: 4000 },
      { line: I_N.at('r2'), say: 'タイムアウトが起きると、ショップは<b>同じ注文を2回送信</b>します。ERP は外部参照 WEB-88123 を再び受け取ると、重複を作らずに最初の受注を返します。', run: function (a) {
        iBase(a);
        iMw(a, '<div class="terp-map"><i>WEB-88123</i><b>→</b><span>SO-5120</span><i>WEB-88123</i><b>→</b><span>既に SO-5120</span></div>');
        a.text('terp-i-side', hd('冪等性') + li('すべてのメッセージに一意の<b>外部参照</b>が付きます。') +
          li('同じ参照が再び来ても結果は同じ。受注の重複も二重出荷も起きません。', 'terp-yes'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-side'); wires(a, I_W, 'terp-i-w0 terp-i-w1 terp-i-w2');
        a.send('terp-i-ws', 'terp-i-mw', 'WEB-88123（再送）', 'bad');
      }, wait: 4200 },
      { line: I_N.at('r3'), say: f('EDI の1行に不明な品目コードがあります。その行は<b>エラーキュー</b>へ。{0}件は計上済み、{1}件は担当者がマッピングを直して再処理するのを待っています。', I_OK, I_ERR), run: function (a) {
        iBase(a); iQ(a, I_OK, I_ERR);
        a.text('terp-i-side', hd('エラーを見える化') + li('不正なメッセージを黙って捨てない。1行のためにファイル全体を止めない。') +
          li('担当者がアラートを受け、コードマッピングを修正してメッセージを再処理します。', 'terp-yes'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-q terp-i-side'); wires(a, I_W, I_W);
        a.flash('terp-i-q');
      }, wait: 4200 },
      { line: I_N.at('r3'), say: '修正後、キューは空になり、すべての注文が取り込まれました。監視画面は他の業務プロセスと同様に毎朝確認します。', run: function (a) {
        iBase(a); iQ(a, I_EDI, 0);
        a.text('terp-i-side', hd('監視') + li(f('EDI 注文 {0}件中 {0}件を計上。ネットショップの注文は2回ではなく1回。', I_EDI), 'terp-yes') +
          li('良い監視画面は取引先ごとの件数と金額を表示するので、ファイルの欠落にも気づけます。'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-q terp-i-side'); wires(a, I_W, I_W);
      }, wait: 3800 },
      { line: I_N.at('r4'), say: f('なぜハブなのか？ {0}システムを<b>個別接続</b>すると最大 {1} 本のインターフェースが必要ですが、ハブ経由なら {2} 本です。', I_SYS, I_P2P, I_HUB), run: function (a) {
        a.text('terp-i-p2p', hd(f('個別接続 · {0}本', I_P2P)) + li('すべてのシステムが互いに直接通信します。') + li('変更のたびに複数の接続が壊れ、全体像を誰も把握できません。', 'terp-no'));
        a.text('terp-i-hub', hd(f('ハブ · {0}本', I_HUB)) + li('各システムはハブに1回つなぐだけです。') + li('マッピング、再試行、ログ、アラートを1か所で管理します。', 'terp-yes'));
        a.text('terp-i-side', hd('ミドルウェア / iPaaS') + li(f('n システムの個別接続：最大 n × (n − 1) ÷ 2 = {0} × {1} ÷ 2 = <b>{2}</b>。', I_SYS, I_SYS - 1, I_P2P)) +
          li('例：エンタープライズ・サービス・バス（ESB）やクラウド連携基盤（iPaaS）。'));
        paint(a, I_ALL, 'terp-i-p2p terp-i-hub terp-i-side'); wires(a, I_W, '');
      }, wait: 4400 },
      { line: I_N.at('h5', 't1'), say: '<b>明確な取り決めで連携します</b>：合意したフォーマット、マッピングしたコード、一意の参照、エラーキュー、そしてそれを監視する担当者。', run: function (a) {
        iBase(a); iQ(a, I_EDI, 0);
        a.text('terp-i-side', hd('チェックリスト') + li('標準が必要な取引先には EDI、リアルタイムのアプリには API。') + li('マッピング · 冪等性 · エラーキュー · 監視 · ハブ', 'terp-yes'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-q terp-i-side terp-i-moral'); wires(a, I_W, I_W);
      }, wait: 4000 }
    ]
  });

  /* ======================= 10. Configuration vs customisation ======================= */
  var J_N = T.notes('fit-to-standard', [
    ['h1', '# 標準か、自社流か'],
    ['d1', 'ERP にはほとんどの業務に標準プロセスがある'],
    ['s0', ''],
    ['h2', '# ギャップへの4つの答え'],
    ['l1', '1. 標準プロセスを採用する'],
    ['l2', '2. 設定：コードなしの設定変更'],
    ['l3', '3. 拡張：コアの外で API 経由のコード'],
    ['l4', '4. コア改修：最後の手段'],
    ['s1', ''],
    ['h3', '# Fit to Standard'],
    ['w1', 'まず標準を見せ、本当のギャップだけを議論する'],
    ['w2', '×：白紙に要望を集める'],
    ['s2', ''],
    ['h4', '# クリーンコア'],
    ['c1', '改修が少ない → アップグレードが速く安い'],
    ['c2', '差別化は顧客獲得につながる所だけ'],
    ['s3', ''],
    ['h5', '# まとめ'],
    ['t1', 'まず設定、拡張は外で、改修は最後']
  ]);
  /* 120 requirements from workshops: [label, count, tone] */
  var J_REQ = [['標準のまま', 78, 'green'], ['設定', 26, 'blue'], ['拡張', 12, 'amber'], ['コア改修', 4, 'red']];
  var J_TOTAL = T.sum(J_REQ.map(function (r) { return r[1]; }));
  var J_OLD = 400, J_DAY_MOD = 1.5, J_DAY_EXT = 0.5;
  var J_OLD_D = J_OLD * J_DAY_MOD, J_NEW_D = J_REQ[3][1] * J_DAY_MOD + J_REQ[2][1] * J_DAY_EXT;
  T.check(J_TOTAL === 120 && J_OLD_D === 600 && J_NEW_D === 12, 'fit-to-standard');
  /* rungs: [title, text, tone] */
  var J_RG = [['標準を採用', 'システムではなく業務を変える', 'green'], ['設定', '設定：支払条件、上限、伝票タイプ', 'blue'],
    ['拡張', '別アプリやアドオン、API 経由', 'amber'], ['コアを改修', 'ベンダーのコードを変更：最後の手段', 'red']];
  var J_R = T.ids('terp-j-r', 4), J_B = T.ids('terp-j-b', 4), J_BL = T.ids('terp-j-bl', 4);
  var J_ALL = J_R.concat(J_B, J_BL, ['terp-j-side', 'terp-j-c0', 'terp-j-c1', 'terp-j-cl0', 'terp-j-cl1', 'terp-j-ch', 'terp-j-bh', 'terp-j-moral']);
  var J_PX = 3.4;
  var jRungs = function (a, on) { mark(a, J_R, on.map(function (k) { return 'terp-j-r' + k; }), 'terp-on'); };
  S.push({
    level: 'adv', id: 'fit-to-standard', title: '設定とカスタマイズ', pillar: 'Fit to Standard', file: 'fit.md',
    tag: '採用、<b>設定</b>、拡張、改修：ギャップを埋める順番です。コアを改修すると、アップグレードのたびに時間と費用が増えます。',
    code: J_N.code,
    html: J_RG.map(function (r, k) {
      return I('terp-j-r' + k, 20, 30 + k * 70, '<i>' + (k + 1) + '</i><div><b>' + r[0] + '</b>' + r[1] + '</div>', { w: 330, h: 58, cls: 'terp-rung ' + r[2] + ' hidden' });
    }).join('') +
      I('terp-j-bh', 380, 30, f('ワークショップ後の要件 {0}件', J_TOTAL), { w: 400, cls: 'terp-cap hidden' }) +
      J_REQ.map(function (r, k) {
        return I('terp-j-bl' + k, 380, 62 + k * 44, r[0], { w: 120, h: 32, cls: 'terp-blab hidden' }) +
          I('terp-j-b' + k, 510, 62 + k * 44, '<span>' + r[1] + '</span>', { w: Math.max(Math.round(r[1] * J_PX), 30), h: 32, cls: 'terp-bar ' + r[2] + ' hidden' });
      }).join('') +
      I('terp-j-ch', 380, 30, 'アップグレードごとの再テスト工数（人日）', { w: 400, cls: 'terp-cap hidden' }) +
      I('terp-j-cl0', 380, 66, '旧システム', { w: 110, h: 36, cls: 'terp-blab hidden' }) +
      I('terp-j-c0', 500, 66, '<span>' + J_OLD_D + '</span>', { w: 270, h: 36, cls: 'terp-bar red hidden' }) +
      I('terp-j-cl1', 380, 114, 'クリーンコア', { w: 110, h: 36, cls: 'terp-blab hidden' }) +
      I('terp-j-c1', 500, 114, '<span>' + J_NEW_D + '</span>', { w: Math.max(Math.round(270 * J_NEW_D / J_OLD_D), 30), h: 36, cls: 'terp-bar green hidden' }) +
      I('terp-j-side', 380, 230, '', { w: 400, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-j-moral', 0, 404, 800, 'まず設定、拡張は外で、改修は最後'),
    steps: [
      { line: J_N.at('h1', 'd1'), say: 'どの ERP にも、ほとんどの業務に<b>標準プロセス</b>があります。業務側が別のやり方を望むと<b>ギャップ</b>が生まれます。どう埋めますか？', run: function (a) {
        jRungs(a, []);
        a.text('terp-j-side', hd('ギャップ') + li('「営業担当は15%まで値引きを承認し、それを超えると支店長が承認する」。これは標準でしょうか？ 一部はそうです。') + li('考えられる答えは4つ、この順番です。'));
        paint(a, J_ALL, J_R.concat('terp-j-side'));
      }, wait: 3800 },
      { line: J_N.at('h2', 'l1'), say: 'まず問うのは、<b>標準を採用</b>できるかどうか。「自社流」は単なる習慣であることが多く、標準プロセスで十分、またはより良い場合もあります。', run: function (a) {
        jRungs(a, [0]);
        a.text('terp-j-side', hd('1 · 採用') + li('システムではなく業務を変える：今も将来も最も安上がりです。', 'terp-yes') + li('「標準のやり方で仕事をする」と言えるリーダーが必要です。'));
        paint(a, J_ALL, J_R.concat('terp-j-side'));
      }, wait: 3800 },
      { line: J_N.at('l2'), say: '<b>設定</b>はベンダーが提供する設定項目を使います：支払条件、承認上限、伝票タイプなど。コードがないのでアップグレード後も残ります。', run: function (a) {
        jRungs(a, [1]);
        a.text('terp-j-side', hd('2 · 設定') + li('値引き承認：営業担当は15%まで、それ以上は管理者。コードではなく設定です。', 'terp-yes') + li('それでも設計、テスト、文書化は必要です。'));
        paint(a, J_ALL, J_R.concat('terp-j-side'));
      }, wait: 3800 },
      { line: J_N.at('l3'), say: '<b>拡張</b>はコアの外にコードを追加します。公開 API や拡張ポイントを通じて ERP とやり取りする別アプリやアドオンです。', run: function (a) {
        jRungs(a, [2]);
        a.text('terp-j-side', hd('3 · 拡張') + li('例：外回りの社員向けに、API 経由で受注を登録するモバイルアプリ。') + li('コアは標準のまま。アップグレード時に拡張は作り直さず、再テストするだけです。'));
        paint(a, J_ALL, J_R.concat('terp-j-side'));
      }, wait: 3800 },
      { line: J_N.at('l4'), say: '<b>コア改修</b>はベンダー自身のコードを変更します。法令や業務上どうしても必要な場合もありますが、アップグレードのたびに再確認が必要です。', run: function (a) {
        jRungs(a, [3]);
        a.text('terp-j-side', hd('4 · 改修') + li('ベンダーがコードを変えるたびに、改修部分が壊れる可能性があります。', 'terp-no') + li('ビジネスケースと、保守費用を負担するオーナーがいる場合に限り認めます。'));
        paint(a, J_ALL, J_R.concat('terp-j-side'));
      }, wait: 3800 },
      { line: J_N.at('h3', 'w1', 'w2'), say: f('<b>Fit to Standard</b> ワークショップでは、まず標準プロセスが動く様子を見せ、その後で本当のギャップを挙げてもらいます。ここでは {0}件の要件のうち {1}件がそのまま適合しました。', J_TOTAL, J_REQ[0][1]), run: function (a) {
        jRungs(a, [0, 1, 2, 3]);
        a.text('terp-j-side', hd('Fit to Standard') + li('従来型の「フィットギャップ」：白紙に要望を集める → 数百件のカスタマイズ要求。') +
          li(f('まずデモ → 拡張は {0}件、コア改修は {1}件だけ。', J_REQ[2][1], J_REQ[3][1]), 'terp-yes'));
        paint(a, J_ALL, J_R.concat(J_B, J_BL, ['terp-j-bh', 'terp-j-side']));
      }, wait: 4400 },
      { line: J_N.at('h4', 'c1'), say: f('なぜ重要か：旧システムには {0}件の改修があり、アップグレードごとに約 <b>{1}人日</b>の再テストが必要でした。クリーンな設計なら約 <b>{2}</b> です。', J_OLD, J_OLD_D, J_NEW_D), run: function (a) {
        jRungs(a, [3]);
        a.text('terp-j-side', hd('アップグレード費用') + li(f('旧：{0} × {1}日 = {2}', J_OLD, J_DAY_MOD, J_OLD_D), 'terp-no') +
          li(f('新：{0} × {1} + {2} × {3} = {4}', J_REQ[3][1], J_DAY_MOD, J_REQ[2][1], J_DAY_EXT, J_NEW_D), 'terp-yes') + li('説明用の数値です。実際のプロジェクトでも、これほどの差になることがよくあります。'));
        paint(a, J_ALL, J_R.concat(['terp-j-ch', 'terp-j-c0', 'terp-j-c1', 'terp-j-cl0', 'terp-j-cl1', 'terp-j-side']));
      }, wait: 4400 },
      { line: J_N.at('c2'), say: '<b>クリーンコア</b>を保ちます：他社と同じ部分は標準のまま、本当に顧客獲得につながる部分だけ差別化し、その差はコアの外に作ります。', run: function (a) {
        jRungs(a, [0, 1, 2]);
        a.text('terp-j-side', hd('判断のための質問') + li('「これで顧客を獲得しているのか、それとも昔からそうしているだけか？」') +
          li('財務、購買、給与：通常は標準。独自の価格設定サービス：拡張の可能性あり。'));
        paint(a, J_ALL, J_R.concat(['terp-j-ch', 'terp-j-c0', 'terp-j-c1', 'terp-j-cl0', 'terp-j-cl1', 'terp-j-side']));
      }, wait: 4200 },
      { line: J_N.at('h5', 't1'), say: '<b>まず設定、拡張は外で、改修は最後</b>。標準で埋めないギャップには、すべて理由を書き残します。', run: function (a) {
        jRungs(a, [0, 1, 2, 3]);
        a.text('terp-j-side', hd('決定記録') + li('各ギャップ：選んだ答え（1–4）、理由、オーナー、費用。') + li('1チームで決めず、設計委員会がレビューします。'));
        paint(a, J_ALL, J_R.concat(J_B, J_BL, ['terp-j-bh', 'terp-j-side', 'terp-j-moral']));
      }, wait: 4000 }
    ]
  });

  /* ======================= 11. Data migration ======================= */
  var K_N = T.notes('data-migration', [
    ['h1', '# データ移行'],
    ['d1', '新しい ERP の稼働開始に必要なものを移す'],
    ['s0', ''],
    ['h2', '# 何を移すか'],
    ['w1', '- マスタデータ：得意先、品目、仕入先'],
    ['w2', '- 未決済項目：未入金の請求書、未完了の受注'],
    ['w3', '- 残高：勘定残高、在庫数量と金額'],
    ['w4', '- 履歴：通常は移さず、旧システムをアーカイブ'],
    ['s1', ''],
    ['h3', '# 手順'],
    ['p1', '抽出 → クレンジング → マッピング → ロード → 照合'],
    ['p2', 'ロード順：マスタ → 未決済項目 → 残高'],
    ['s2', ''],
    ['h4', '# リハーサル'],
    ['m1', 'エラーが目標を下回るまで模擬ロード'],
    ['m2', '件数と金額を照合し、オーナーが承認'],
    ['s3', ''],
    ['h5', '# まとめ'],
    ['t1', '移行は少なく、クレンジングは早く、すべての数字を照合']
  ]);
  var K_SRC = 5200, K_DUP = 340, K_OLD = 1260, K_MIG = K_SRC - K_DUP - K_OLD;
  var K_MOCK = [288, 90, 11], K_TARGET = 0.5;
  var K_RATE = K_MOCK.map(function (e) { return Math.round(1000 * e / K_MIG) / 10; });
  var K_ITEMS = 1450, K_VAL = 312400000, K_MISS = 3, K_MISSV = 450000;
  T.check(K_MIG === 3600 && K_RATE[0] === 8 && K_RATE[1] === 2.5 && K_RATE[2] === 0.3 && K_RATE[2] < K_TARGET && K_RATE[1] > K_TARGET, 'data-migration');
  var K_STEP = ['抽出', 'クレンジング', 'マッピング', 'ロード', '照合'];
  var K_P = T.ids('terp-k-p', 5), K_PW = T.ids('terp-k-a', 4), K_MB = T.ids('terp-k-m', 3), K_ML = T.ids('terp-k-ml', 3);
  var K_ALL = K_P.concat(K_MB, K_ML, ['terp-k-det', 'terp-k-side', 'terp-k-mh', 'terp-k-tgt', 'terp-k-moral']);
  var kPipe = function (a, done, now) {
    mark(a, K_P, done.map(function (k) { return 'terp-k-p' + k; }), 'terp-done');
    mark(a, K_P, now < 0 ? [] : ['terp-k-p' + now], 'terp-on');
  };
  var K_MPX = 0.9;
  S.push({
    level: 'adv', id: 'data-migration', title: 'データ移行', pillar: '移行', file: 'migration.md',
    tag: '抽出、クレンジング、マッピング、ロード、照合、そして数字が合うまで<b>リハーサル</b>。移行が本番稼働日の姿を決めます。',
    code: K_N.code,
    html: svg(T.range(4).map(function (k) { return wire('terp-k-a' + k, T.line(20 + k * 154 + 142, 51, 20 + (k + 1) * 154 - 2, 51), {}); }).join('')) +
      K_STEP.map(function (s, k) { return I('terp-k-p' + k, 20 + k * 154, 24, '<b>' + s + '</b>', { w: 140, h: 54, cls: 'terp-node terp-chain gray hidden' }); }).join('') +
      I('terp-k-det', 20, 104, '', { w: 380, cls: 'card terp-card blue hidden' }) +
      I('terp-k-side', 420, 104, '', { w: 360, cls: 'card gray terp-side hidden' }) +
      I('terp-k-mh', 20, 104, '模擬ロードごとのエラー件数', { w: 380, cls: 'terp-cap hidden' }) +
      K_MOCK.map(function (e, k) {
        return I('terp-k-ml' + k, 20, 136 + k * 46, f('模擬 {0}', k + 1), { w: 70, h: 34, cls: 'terp-blab hidden' }) +
          I('terp-k-m' + k, 100, 136 + k * 46, '<span>' + f('{0} · {1}%', e, K_RATE[k]) + '</span>', { w: Math.max(Math.round(e * K_MPX), 96), h: 34, cls: 'terp-bar ' + (K_RATE[k] < K_TARGET ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I('terp-k-tgt', 20, 280, f('目標：本番前に {0}% 未満', K_TARGET), { w: 380, cls: 'terp-tag green hidden' }) +
      T.moral('terp-k-moral', 0, 404, 800, '移行は少なく、クレンジングは早く、すべての数字を照合'),
    steps: [
      { line: K_N.at('h1', 'd1', 'h2', 'w1', 'w2', 'w3', 'w4'), say: '<b>データ移行</b>では、新しい ERP の開始に必要なもの（マスタデータ、未決済項目、残高）を移します。通常、何年分もの履歴は移し<b>ません</b>。', run: function (a) {
        kPipe(a, [], -1);
        a.text('terp-k-det', hd('移すもの') + li('<b>マスタ</b>：得意先、品目、仕入先') + li('<b>未決済項目</b>：未入金の請求書、未完了の受注と発注') +
          li('<b>残高</b>：勘定残高、在庫数量と金額'));
        a.text('terp-k-side', hd('移さないもの') + li('完了した受注や古い請求書：旧システムを参照専用で残すか、アーカイブします。') + li('移すレコードはすべて、クレンジング、マッピング、チェックが必要です。'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 4200 },
      { line: K_N.at('h3', 'p1'), say: f('<b>抽出</b>：旧システムには {0}件の得意先レコードがあります。クレンジングはここから、本番稼働のずっと前に始まります。', num(K_SRC)), run: function (a) {
        kPipe(a, [], 0);
        a.text('terp-k-det', hd('抽出 · 得意先') + fld('旧システムのレコード', num(K_SRC)) + li('ステージングテーブルに取り込み、チームが作業できるようにします。'));
        a.text('terp-k-side', hd('オーナーは誰？') + li('正しさを決めるのは業務側のデータオーナー。IT は移すだけです。') + li('クレンジングは数か月前から始めます。'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 3800 },
      { line: K_N.at('p1'), say: f('<b>クレンジング</b>：重複 {0}件を統合し、3年間取引のない得意先 {1}件を除外。残りは {2}件です。', K_DUP, num(K_OLD), num(K_MIG)), run: function (a) {
        kPipe(a, [0], 1);
        a.text('terp-k-det', hd('クレンジング') + fld('旧システムのレコード', num(K_SRC)) + fld('統合した重複', '−' + K_DUP) + fld('非アクティブ（移行しない）', '−' + num(K_OLD)) + fld('移行対象', num(K_MIG), 'terp-good'));
        a.text('terp-k-side', hd('重複') + li('「サクラバイクショップ」と「（株）サクラバイクショップ」が同じ住所：同一の得意先です。') + li('移行量を減らすことが、最も安いデータ品質対策です。', 'terp-yes'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 4200 },
      { line: K_N.at('p1'), say: 'すべての項目と値を<b>マッピング</b>します：旧得意先番号を新番号に、旧支払条件コードを新コードに、自由記述を正式なコードに。', run: function (a) {
        kPipe(a, [0, 1], 2);
        a.text('terp-k-det', hd('マッピングルール') + '<div class="terp-map"><i>CUST_NO 004417</i><b>→</b><span>C-100</span><i>PAY_TERM N30</i><b>→</b><span>30日払い</span><i>「大阪府」</i><b>→</b><span>地域 27</span></div>');
        a.text('terp-k-side', hd('項目と値のマッピング') + li('マッピング定義書で合意し、データオーナーが承認します。') + li('旧番号は参照項目に残します。何年もその番号で検索されるからです。'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 4200 },
      { line: K_N.at('p2'), say: '正しい順番で<b>ロード</b>します：マスタ、次に未決済項目、最後に残高。得意先が存在しないうちは、その未入金請求書はロードできません。', run: function (a) {
        kPipe(a, [0, 1, 2], 3);
        a.text('terp-k-det', hd('ロード順') + li('1 · 得意先、品目、仕入先') + li(f('2 · 未決済項目：未入金の請求書 {0}件、{1}', num(K_ITEMS), yen(K_VAL))) + li('3 · 勘定残高と在庫'));
        a.text('terp-k-side', hd('ツール') + li('ベンダーの移行ツール、ロードテンプレート、API を使い、手入力はしません。') + li('実行ごとにログを残します：何がロードされ、何が失敗し、なぜか。'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 4200 },
      { line: K_N.at('m2'), say: f('<b>照合</b>：旧システムと新システムで件数と金額が一致しなければなりません。両方とも {0}件、{1}。業務オーナーが承認します。', num(K_ITEMS), yen(K_VAL)), run: function (a) {
        kPipe(a, [0, 1, 2, 3], 4);
        a.text('terp-k-det', hd('未決済の売掛金') + fld('旧システム', f('{0} · {1}', num(K_ITEMS), yen(K_VAL))) + fld('新 ERP', f('{0} · {1}', num(K_ITEMS), yen(K_VAL)), 'terp-good') + fld('差異', '0 · ¥0', 'terp-good'));
        a.text('terp-k-side', hd('承認') + li('残高は経理、得意先は営業、在庫は倉庫が承認します。', 'terp-yes') + li('承認なしに本番稼働なし。'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 4200 },
      { line: K_N.at('h4', 'm1'), say: f('最初から完璧にできる人はいないので、チームは<b>模擬ロード</b>を行います。エラー率は {0}% → {1}% → {2}% と下がり、目標の {3}% を下回りました。', K_RATE[0], K_RATE[1], K_RATE[2], K_TARGET), run: function (a) {
        kPipe(a, [0, 1, 2, 3, 4], -1);
        a.text('terp-k-side', hd('模擬ロード') + li('各模擬ロードでは、テストシステムで全工程を時間を計って実行します。') + li('失敗したレコードだけでなく、原因（ルール、クレンジング）を直します。') +
          li('最後の模擬ロードは、切替の本番さながらのリハーサルです。'));
        paint(a, K_ALL, K_P.concat(K_MB, K_ML, ['terp-k-mh', 'terp-k-tgt', 'terp-k-side'])); wires(a, K_PW, K_PW);
      }, wait: 4400 },
      { line: K_N.at('m2'), say: f('模擬2の照合で、請求書 {0}件（{1}）の欠落が見つかりました。旧システムで得意先がブロックされており、ルールがそれらを除外していたのです。', K_MISS, yen(K_MISSV)), run: function (a) {
        kPipe(a, [0, 1, 2, 3], 4);
        a.text('terp-k-det', hd('模擬2 · 未決済の売掛金') + fld('旧システム', f('{0} · {1}', num(K_ITEMS), yen(K_VAL))) +
          fld('新 ERP', f('{0} · {1}', num(K_ITEMS - K_MISS), yen(K_VAL - K_MISSV)), 'terp-bad') + fld('差異', f('{0} · {1}', K_MISS, yen(K_MISSV)), 'terp-bad'));
        a.text('terp-k-side', hd('根本原因') + li('ブロック中の得意先にも債権は残っています。その未決済項目は移す必要があります。', 'terp-no') + li('対策：ブロック状態を保ったまま得意先を移行。模擬3で一致しました。', 'terp-yes'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 4400 },
      { line: K_N.at('h5', 't1'), say: '<b>移行は少なく、クレンジングは早く、リハーサルを重ね、すべての数字を照合する。</b>初日にロードした不良データは、2日目には全員の問題になります。', run: function (a) {
        kPipe(a, [0, 1, 2, 3, 4], -1);
        a.text('terp-k-side', hd('ポイント') + li(f('移すのは {0}件。{1}件ではありません。', num(K_MIG), num(K_SRC))) + li('模擬3回。差異はすべて説明済み。', 'terp-yes'));
        paint(a, K_ALL, K_P.concat(K_MB, K_ML, ['terp-k-mh', 'terp-k-tgt', 'terp-k-side', 'terp-k-moral'])); wires(a, K_PW, K_PW);
      }, wait: 4000 }
    ]
  });

  /* ======================= 12. Period-end close ======================= */
  var L_N = T.notes('period-end-close', [
    ['h1', '# 期末決算'],
    ['d1', 'その月の帳簿を完全かつ正確にし、締める'],
    ['s0', ''],
    ['h2', '# 主な決算作業'],
    ['c1', '- カットオフ：出荷・入荷をすべて正しい月に'],
    ['c2', '- 未払計上：発生済みで未請求の費用'],
    ['c3', '- 固定資産の減価償却実行'],
    ['c4', '- 未決済項目の外貨換算替え'],
    ['c5', '- 補助元帳と総勘定元帳を照合'],
    ['c6', '- 会社間取引：双方の一致が必要'],
    ['c7', '- 会計期間を締めて、報告'],
    ['s1', ''],
    ['h3', '# KPI'],
    ['k1', '決算日数：月末後の営業日数'],
    ['s2', ''],
    ['h4', '# まとめ'],
    ['t1', '早い決算は日々の丁寧な処理から']
  ]);
  /* tasks: [label, start day index, length, tone] ; day columns: D-1, D0, D+1 .. D+4 */
  var L_DAYS = ['−1日', '0日', '+1日', '+2日', '+3日', '+4日'];
  var L_T = [['カットオフ', 0, 2, 'blue'], ['未払計上、GR/IR', 2, 1, 'amber'], ['減価償却', 2, 1, 'purple'], ['外貨換算替え', 2, 1, 'purple'],
    ['勘定照合', 2, 2, 'green'], ['会社間取引', 3, 1, 'amber'], ['期間締め', 4, 1, 'red'], ['レポート', 4, 2, 'blue']];
  var L_ASSET = 36000000, L_LIFE = 120, L_DEP = L_ASSET / L_LIFE;
  var L_USD = 50000, L_R0 = 145, L_R1 = 150, L_FX0 = L_USD * L_R0, L_FX1 = L_USD * L_R1, L_FXL = L_FX1 - L_FX0;
  var L_ACC = 820000, L_IC = 5000000, L_SUB = 48600000, L_GL = 48630000, L_DIFF = L_GL - L_SUB;
  var L_HIST = [8, 6, 5, 4];
  T.check(L_DEP === 300000 && L_FX0 === 7250000 && L_FX1 === 7500000 && L_FXL === 250000 && L_DIFF === 30000 && L_HIST[3] === 4, 'period-end-close');
  var L_X0 = 200, L_CW = 66;
  var L_D = T.ids('terp-l-d', 6), L_TL = T.ids('terp-l-t', 8), L_TB = T.ids('terp-l-b', 8);
  var L_ALL = L_D.concat(L_TL, L_TB, ['terp-l-side', 'terp-l-moral']);
  /* now = tasks highlighted; done = tasks finished */
  var lGantt = function (a, now, done) {
    mark(a, L_TB, now.map(function (k) { return 'terp-l-b' + k; }), 'terp-on');
    mark(a, L_TL, now.map(function (k) { return 'terp-l-t' + k; }), 'terp-on');
    mark(a, L_TB, done.map(function (k) { return 'terp-l-b' + k; }), 'terp-done');
  };
  var lShow = function (a, extra) { paint(a, L_ALL, L_D.concat(L_TL, L_TB, T.split(extra))); };
  S.push({
    level: 'adv', id: 'period-end-close', title: '期末決算', pillar: '決算', file: 'close.md',
    tag: 'カットオフ、未払計上、減価償却、換算替え、照合、そして<b>期間をロック</b>。決算カレンダーが1か月を信頼できる数字に変えます。',
    code: L_N.code,
    html: L_DAYS.map(function (d, k) { return I('terp-l-d' + k, L_X0 + k * L_CW, 24, d, { w: L_CW - 4, cls: 'terp-day' + (k === 1 ? ' terp-me' : '') + ' hidden' }); }).join('') +
      L_T.map(function (t, k) {
        return I('terp-l-t' + k, 20, 60 + k * 40, t[0], { w: 170, h: 30, cls: 'terp-task hidden' }) +
          I('terp-l-b' + k, L_X0 + t[1] * L_CW, 60 + k * 40, '', { w: t[2] * L_CW - 4, h: 30, cls: 'terp-gbar ' + t[3] + ' hidden' });
      }).join('') +
      I('terp-l-side', 606, 24, '', { w: 174, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-l-moral', 0, 404, 800, '早い決算は日々の丁寧な処理から'),
    steps: [
      { line: L_N.at('h1', 'd1', 'h2'), say: '<b>期末決算</b>では、その月の帳簿を完全かつ正確にしてから締めます。決算カレンダーは、すべての作業を日ごとに並べたものです。', run: function (a) {
        lGantt(a, [], []);
        a.text('terp-l-side', hd('ホシサイクルの決算カレンダー') + li('各作業に担当者と日程があります。') + li(f('前四半期は <b>{0}</b> 営業日かかりました。', L_HIST[0])));
        lShow(a, 'terp-l-side');
      }, wait: 3800 },
      { line: L_N.at('c1'), say: '<b>カットオフ</b>：最終日に出荷した商品はその月に計上しなければなりません。翌月に計上すると、売上が誤った期間に入ります。', run: function (a) {
        lGantt(a, [0], []);
        a.text('terp-l-side', hd('カットオフ') + li('倉庫は深夜0時までにすべての出庫と入庫を計上します。') + li('計上遅れ = 売上と原価が誤った月に入る。', 'terp-no'));
        lShow(a, 'terp-l-side');
      }, wait: 3800 },
      { line: L_N.at('c2'), say: f('<b>未払計上</b>では、電気代など発生済みで未請求の費用を見積額 {0} で計上します。古い GR/IR 項目も見直します。', yen(L_ACC)), run: function (a) {
        lGantt(a, [1], [0]);
        a.text('terp-l-side', hd('未払計上') + li(f('Dr 水道光熱費、Cr 未払費用 <b>{0}</b>。翌月、請求書が届いたら戻し入れます。', yen(L_ACC))));
        lShow(a, 'terp-l-side');
      }, wait: 3800 },
      { line: L_N.at('c3'), say: f('<b>減価償却の実行</b>で各資産の月次費用を計上します：{0} の機械を {1}か月で償却すると月 {2} です。', yen(L_ASSET), L_LIFE, yen(L_DEP)), run: function (a) {
        lGantt(a, [2], [0, 1]);
        a.text('terp-l-side', hd('減価償却') + li(f('定額法：{0} ÷ {1} = <b>{2}</b>', yen(L_ASSET), L_LIFE, yen(L_DEP))) + li('1つのバッチジョブで全資産分を計上します。'));
        lShow(a, 'terp-l-side');
      }, wait: 3800 },
      { line: L_N.at('c4'), say: f('<b>外貨換算替え</b>：USD {0} の買掛金が1ドル {1}円で計上されていました。月末レートは {2} なので現在の価値は {3}、{4} の評価損です。', num(L_USD), L_R0, L_R1, yen(L_FX1), yen(L_FXL)), run: function (a) {
        lGantt(a, [3], [0, 1, 2]);
        a.text('terp-l-side', hd('外貨換算替え') + li(f('{0} → {1}', yen(L_FX0), yen(L_FX1)))  + li(f('損失 <b>{0}</b>（レートは例）', yen(L_FXL)), 'terp-no'));
        lShow(a, 'terp-l-side');
      }, wait: 4200 },
      { line: L_N.at('c5'), say: f('<b>勘定照合</b>：売掛金の補助元帳は {0}、総勘定元帳の統制勘定は {1}。差額 {2} は締める前に説明しなければなりません。', yen(L_SUB), yen(L_GL), yen(L_DIFF)), run: function (a) {
        lGantt(a, [4], [0, 1, 2, 3]);
        a.text('terp-l-side', hd('照合') + li(f('差額 <b>{0}</b>：手動仕訳が統制勘定に直接計上されていました。', yen(L_DIFF)), 'terp-no') + li('対策：統制勘定への直接計上をブロック。', 'terp-yes'));
        lShow(a, 'terp-l-side');
      }, wait: 4400 },
      { line: L_N.at('c6'), say: f('<b>会社間取引</b>：ホシサイクル日本法人が米国子会社に {0} の部品を販売しました。両社が同じ金額を計上しないと、連結が合いません。', yen(L_IC)), run: function (a) {
        lGantt(a, [5], [0, 1, 2, 3, 4]);
        a.text('terp-l-side', hd('会社間取引') + li(f('日本：売掛金 {0}', yen(L_IC))) + li(f('米国：買掛金 {0}', yen(L_IC)), 'terp-yes') + li('一致を確認し、連結で相殺消去します。'));
        lShow(a, 'terp-l-side');
      }, wait: 4200 },
      { line: L_N.at('c7'), say: 'その後、<b>会計期間を締めます</b>。以後は誰も計上できず、レポートが確定します。日本企業の多くは3月31日が決算日です。', run: function (a) {
        lGantt(a, [6, 7], [0, 1, 2, 3, 4, 5]);
        a.text('terp-l-side', hd('ロックと報告') + li('締めた期間：遅れた計上は拒否されます（「全部か無しか」のルールを思い出してください）。') + li('年度末にはさらに監査と年次報告が加わります。'));
        lShow(a, 'terp-l-side');
      }, wait: 4200 },
      { line: L_N.at('h3', 'k1', 'h4', 't1'), say: f('<b>決算日数</b>は4四半期で {0} から {1} に短縮しました。月末に頑張ったからではなく、カットオフ、消込、照合を<b>毎日</b>行ったからです。', L_HIST[0], L_HIST[3]), run: function (a) {
        lGantt(a, [], [0, 1, 2, 3, 4, 5, 6, 7]);
        a.text('terp-l-side', hd('早い決算') + li(f('四半期ごとの決算日数：{0} → {1} → {2} → <b>{3}</b>', L_HIST[0], L_HIST[1], L_HIST[2], L_HIST[3]), 'terp-yes') +
          li('日次の照合と自動消込。') + li('手動仕訳を減らし、担当者付きのチェックリストを使う。'));
        lShow(a, 'terp-l-side terp-l-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'erp-integrations': {
      facts: [['EDI', '電子データ交換：企業間でやり取りする標準ビジネスメッセージ'], ['API', '他システムが直接呼び出すインターフェース。多くは JSON を使う REST'],
        ['冪等性', '同じメッセージを2回処理しても、1回と同じ結果になること'], ['ミドルウェア / iPaaS', 'メッセージの変換、振り分け、再試行、ログ記録を行うハブ'],
        ['エラーキュー', '失敗したメッセージが修正・再処理を待つ場所']],
      pitfalls: ['メッセージに一意の参照がなく、再送で受注が重複する。', '誰も読まないログファイルにしか出ないエラー。',
        '単位のマッピング誤り（ケースと個）。', 'すべてのシステム同士を直接つなぐ。'],
      uses: ['大手小売業や自動車メーカーは、注文、納品書、請求書を EDI でやり取りしています。', 'ネットショップやモバイルアプリは、ERP の API を通じてリアルタイムで受注を登録します。'],
      interview: [{ q: 'API ではなく EDI を選ぶのはどんなときですか？', a: '取引先が標準メッセージ形式を求め、業務上バッチ交換で問題ない場合です。API は自社で管理するリアルタイムのアプリ間連携に向いています。' },
        { q: '再送で受注が重複するのをどう防ぎますか？', a: 'すべてのメッセージに一意の外部参照を付け、受信側を冪等にします。既に受け取った参照なら、既存の結果を返します。' }]
    },
    'fit-to-standard': {
      facts: [['設定', 'ベンダー提供の設定。コードなし'], ['拡張', 'API や拡張ポイントを通じた、コア外のカスタムコード'],
        ['改修', 'ベンダー自身のコードの変更'], ['Fit to Standard', '動く標準プロセスから始めるワークショップ'], ['クリーンコア', 'ERPのコアを標準のまま保ち、アップグレードを容易にする']],
      pitfalls: ['旧システムを新しいERPの中で作り直す。', '各部門が自分たちのカスタマイズ要望を自ら承認する。',
        '拡張機能を「無料」とみなし、保守費用を予算化しない。'],
      uses: ['設計審査機関がすべてのギャップと選んだ対応策をレビューします。', 'クラウドERPは頻繁にアップグレードされるため、クリーンなコアが報われます。'],
      interview: [{ q: 'ユーザーが旧システムとまったく同じ独自画面を強く求めています。どうしますか？', a: '標準プロセスを見せ、旧画面がどんな業務上の成果をもたらしていたかを尋ね、設定や教育で対応を試みます。そのうえで初めて、ビジネスケースを添えて拡張を検討します。' }]
    },
    'data-migration': {
      facts: [['未決済項目', '引き継ぐ未入金の請求書や未完了の注文'], ['模擬移行', 'テスト環境での移行の本番さながらのリハーサル'],
        ['照合', '新旧で件数と金額が一致することの証明'], ['マッピング', '旧項目・旧コードから新しいものへの変換ルール']],
      pitfalls: ['「念のため」何年分もの履歴を移行する。', '本稼働直前の1週間でデータをクレンジングする。',
        '金額を見ずに件数だけを確認する。', '業務部門が所有するデータの承認をIT部門に任せる。'],
      uses: ['経理部門が新ERPの期首試算表を承認します。', '本稼働後は、参照専用の旧システムアーカイブで過去の照会に対応します。'],
      interview: [{ q: 'なぜ未決済項目より先にマスタデータを移行するのですか？', a: '未決済項目はマスタを参照します。請求書には得意先が、発注書には仕入先と品目が必要です。順序を誤ると、取込みが失敗するか、参照が壊れたデータができます。' }]
    },
    'period-end-close': {
      facts: [['カットオフ', '各取引を発生した期間に計上すること'], ['未払計上', '請求書の到着前に計上する費用'],
        ['外貨換算替え', '外貨建て未決済項目を月末レートで換算し直すこと'], ['統制勘定', '補助元帳（売掛金・買掛金）を集計する総勘定元帳の勘定'],
        ['締め日数', '期末から確定数値までの営業日数']],
      pitfalls: ['統制勘定に手動仕訳を計上する。', '照合作業を最終日まで残しておく。', '遅れて届いた伝票を処理する前に期間を締める。'],
      uses: ['担当者と期限付きの締めチェックリストを毎日追跡します。', '連結前にグループ会社間取引を自動照合します。'],
      interview: [{ q: '10日かかる締めをどう短縮しますか？', a: '作業を月末前に前倒しし（日次照合・消込）、未払計上と外貨換算を自動化し、手動仕訳を減らし、担当者付きのチェックリストで進捗を管理します。' }]
    }
  });
})();
