/* Telecommunications track: Intermediate lessons (level 'mid'):
 * how a mobile network carries data (with network KPIs), the OSS/BSS systems map (the track's sample
 * architecture diagram) and the path from usage records to a bill.
 * Same conventions as core.js: notes as [key, text] pairs found by key, K.scene() paints every step's end
 * state, all numbers come from fixed data with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: kit classes in core.css, tcm-m… ids here. */
(function () {
  'use strict';
  var K = window.TCM;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, num = K.num, node = K.node, tag = K.tag;
  var S = [];

  /* ======================= 1. How a mobile network carries data ======================= */
  var N1 = K.notes('tcm-mobile-network', [
    ['h', '# モバイルネットワークの4つの部分'],
    ['d', '1. 端末: SIMまたはeSIMの入ったスマホ'],
    ['r', '2. RAN: 基地局。それぞれがセルをカバー'],
    ['t', '3. 伝送: 基地局からコアへのバックホール'],
    ['c', '4. コア: SIMを確認し、トラフィックを流し、利用量を数える'],
    ['i', 'その先はインターネットとアプリへ'],
    ['', ''],
    ['h2', '# 移動と共有'],
    ['ho', 'ハンドオーバー: 通信が隣のセルに移る'],
    ['cap', 'セルの容量は、使っているユーザーで分け合う'],
    ['', ''],
    ['h3', '# ネットワークのKPI'],
    ['k1', '可用性 = 稼働時間（分）÷ 期間の総時間（分）'],
    ['k2', '切断率 = 切れた通話 ÷ 通話数'],
    ['k3', 'ほかに: スループット（Mbps）と遅延（ms）'],
    ['', ''],
    ['h4', '# 日本語の用語'],
    ['j1', 'ハンドオーバー handōbā · handover'],
    ['j2', '通信障害 tsūshin shōgai · network outage']
  ]);
  /* Aozora Telecom (fictional), one city cluster, one month */
  var M1 = { hoAtt: 12000, hoFail: 60, cap: 600, users: [40, 120], minutes: 30 * 24 * 60, down: 9, calls: 1000000, drops: 4000, tput: 85, lat: 25 };
  var M1_HO = K.r1(100 * M1.hoFail / M1.hoAtt);
  var M1_PER = M1.users.map(function (u) { return M1.cap / u; });
  var M1_AV = Math.round(10000 * (M1.minutes - M1.down) / M1.minutes) / 100;
  var M1_DR = Math.round(10000 * M1.drops / M1.calls) / 100;
  K.check(M1_HO === 0.5 && M1_PER.join() === '15,5' && M1.minutes === 43200 && M1_AV === 99.98 && M1_DR === 0.4, 'tcm-mobile-network');
  var M1_KPI = [
    ['可用性', fm('{0}%', num(M1_AV, 2)), '≥ 99.95%', M1_AV >= 99.95],
    ['切断率', fm('{0}%', num(M1_DR, 2)), '≤ 0.50%', M1_DR <= 0.5],
    ['スループット', fm('{0} Mbps', M1.tput), '≥ 50 Mbps', M1.tput >= 50],
    ['遅延', fm('{0} ms', M1.lat), '≤ 40 ms', M1.lat <= 40]
  ];
  K.check(M1_KPI.every(function (r) { return r[3]; }), 'tcm-mobile-network kpi');
  var p1 = 'tcm-m1-';
  var CELL = [[20, 'セルA'], [160, 'セルB'], [300, 'セルC']];
  var PH = [[52, 150], [214, 150]];
  S.push(K.scene({
    level: 'mid', id: 'tcm-mobile-network', title: 'モバイルネットワークがデータを運ぶしくみ', pillar: 'ネットワーク', file: 'mobile-network.md',
    tag: 'データは<b>スマホ → セル → バックホール → コア → インターネット</b>と進みます。移動中はハンドオーバーが通信をつなぎ、どのセルも容量を分け合っています。',
    p: p1, notes: N1,
    html: svg(
      wire(p1 + 'wa', 'M 105 140 C 110 236, 470 236, 530 136', { cls: 'tcm-wb' }) +
      wire(p1 + 'wb', 'M 245 140 C 250 214, 490 214, 550 136', { cls: 'tcm-wb' }) +
      wire(p1 + 'wc', 'M 385 140 C 400 190, 520 190, 570 136', { cls: 'tcm-wb' }) +
      wire(p1 + 'wt', 'M 620 98 L 648 90', {}) + wire(p1 + 'wi', 'M 715 122 L 715 148', {})) +
      CELL.map(function (c, k) {
        return I(p1 + 'c' + 'abc'[k], c[0], 40, '<span>' + c[1] + '</span>', { w: 170, h: 170, cls: 'tcm-circle blue hidden' }) +
          I(p1 + 's' + 'abc'[k], c[0] + 70, 110, '▲', { w: 30, h: 30, cls: 'tcm-site hidden' });
      }).join('') +
      node(p1 + 'tr', 500, 72, 120, 64, '伝送', '光 · マイクロ波', 'gray') +
      node(p1 + 'co', 648, 52, 132, 70, 'コア', 'SIM確認 · 経路 · 計測', 'green') +
      node(p1 + 'inet', 648, 148, 132, 56, 'インターネット', 'アプリ · 動画', 'purple') +
      tag(p1 + 'ph', PH[0][0], PH[0][1], 66, 'スマホ', 'amber') +
      tag(p1 + 'ho', 100, 214, 290, '', 'green') +
      tag(p1 + 'tl', 120, 214, 250, '', 'blue') +
      I(p1 + 'kpi', 500, 230, K.hd('エリアのKPI · 今月') + '<table class="tcm-tbl"><tr><th>KPI</th><th class="tcm-n">実績</th><th class="tcm-n">目標</th></tr>' +
        M1_KPI.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="tcm-n tcm-ok">' + r[1] + '</td><td class="tcm-n">' + r[2] + '</td></tr>'; }).join('') +
        '</table>', { w: 280, cls: 'card green tcm-card tcm-tblc hidden' }) +
      K.side(p1 + 'side', 20, 250, 460) +
      K.moral(p1 + 'moral', '無線、バックホール、コア。どこか1つが弱ければ、お客さまにはサービスが届かない'),
    draw: function (a, o) {
      var pos = PH[o.ph || 0];
      a.move(p1 + 'ph', pos[0], pos[1]);
      K.tone(a, p1 + 'cb', o.hot ? 'red' : 'blue');
      a.text(p1 + 'ho', fm('ハンドオーバー <b>{0}</b> 回 · 失敗 <b>{1}%</b>', num(M1.hoAtt), num(M1_HO, 1)));
      var u = o.hot ? 1 : 0;
      a.text(p1 + 'tl', fm('<b>{0}</b> 人 · 1人 <b>{1} Mbps</b>', M1.users[u], M1_PER[u]));
    },
    steps: [
      { at: ['h', 'd'], say: '始まりは<b>端末</b>です。SIMまたはeSIMに、ネットワークが確認する識別情報が入っています。',
        on: 'ca sa ph', side: ['1 · 端末', 'SIM（またはeSIM）には、契約者の識別情報とログイン用の鍵が入っている。', 'スマホは一番近い<b>基地局</b>と電波で通信する。'] },
      { at: ['r'], say: '<b>RAN</b>（無線アクセスネットワーク）は何千もの基地局でできています。それぞれが<b>セル</b>という範囲をカバーし、セルどうしは少し重なっています。',
        on: 'ca cb cc sa sb sc ph', side: ['2 · RAN', '隣り合うセルが同じ周波数を再利用するので、1つの都市で何百万台ものスマホに対応できる。', 'RANはネットワークの設備投資で最大の部分。'] },
      { at: ['t'], say: '<b>バックホール</b>回線が、光ファイバーやマイクロ波で各基地局のトラフィックをコアへ運びます。',
        on: 'ca cb cc sa sb sc ph tr', w: 'wa wb wc', side: ['3 · 伝送', '容量が最も大きいのは光ファイバー。光が高くつく場所にはマイクロ波で届ける。', 'バックホールを失った基地局は、無線が動いていても誰にもサービスできない。'] },
      { at: ['c'], say: '<b>コア</b>はSIMを確認し、データ通信を設定し、トラフィックを流し、請求のために<b>利用量を数え</b>ます。',
        on: 'ca cb cc sa sb sc ph tr co', w: 'wa wb wc wt', side: ['4 · コア', '認証: このSIMはネットワークを使ってよいか？', 'セッションと経路: スマホにアドレスと経路を与える。', '課金: 請求のために、使ったデータ量を記録する。'], run: function (a) { a.send(p1 + 'ph', p1 + 'co', 'ログイン'); } },
      { at: ['i'], say: 'コアからトラフィックは<b>インターネット</b>に出ていきます。見ている動画は同じ道を戻ってきます。',
        on: 'ca cb cc sa sb sc ph tr co inet', w: 'wa wb wc wt wi', side: ['行きと帰り', 'スマホ → セル → バックホール → コア → インターネット。そしてミリ秒単位で戻ってくる。', '今のトラフィックの大半は動画なので、容量は毎年増やす必要がある。'], run: function (a) { a.send(p1 + 'co', p1 + 'inet', 'データ'); } },
      { at: ['h2', 'ho'], say: fm('歩いていると、スマホはセルAからセルBに移ります。<b>ハンドオーバー</b>が通信を途切れさせずに移します。ここでは {0}% のハンドオーバーが失敗しました。', num(M1_HO, 1)),
        on: 'ca cb cc sa sb sc ph tr co inet ho', w: 'wa wb wc wt wi', ph: 1, side: ['ハンドオーバー', fm('{0} 回の試行、{1} 回失敗 = <b>{2}%</b>', num(M1.hoAtt), M1.hoFail, num(M1_HO, 1)), 'ハンドオーバーの失敗は、<b>通話の切断</b>や動画の停止になることが多い。'] },
      { at: ['cap'], say: fm('セルBには分け合える容量が <b>{0} Mbps</b> あります。使っているユーザーが {1} 人なら、1人あたり約 <b>{2} Mbps</b> です。', M1.cap, M1.users[0], M1_PER[0]),
        on: 'ca cb cc sa sb sc ph tr co inet tl', w: 'wa wb wc wt wi', ph: 1, side: ['容量の共有', fm('{0} Mbps ÷ {1} 人 = 1人 <b>{2} Mbps</b>', M1.cap, M1.users[0], M1_PER[0]), '容量は周波数、アンテナ、電波の状態で決まる。'] },
      { at: ['cap'], say: fm('近くでコンサートが始まりました。<b>{0} 人</b>が同じセルを分け合うので、1人あたりわずか <b>{1} Mbps</b> です。', M1.users[1], M1_PER[1]),
        on: 'ca cb cc sa sb sc ph tr co inet tl', w: 'wa wb wc wt wi', ph: 1, hot: 1, side: ['混雑', fm('{0} Mbps ÷ {1} 人 = 1人 <b>{2} Mbps</b>', M1.cap, M1.users[1], M1_PER[1]), '対策: 周波数を足す、セルを分割する、移動基地局車を出す。'], run: function (a) { a.flash(p1 + 'cb'); } },
      { at: ['h3', 'k1', 'k2', 'k3'], say: fm('運用チームはいくつかの<b>ネットワークKPI</b>を見ています。ここでは可用性 {0}%、切断率 {1}% で、どちらも目標内です。', num(M1_AV, 2), num(M1_DR, 2)),
        on: 'ca cb cc sa sb sc tr co inet kpi', w: 'wa wb wc wt wi', side: ['計算のしかた', fm('可用性: ({0} − {1}) ÷ {0} 分 = <b>{2}%</b>', num(M1.minutes), M1.down, num(M1_AV, 2)), fm('切断率: {0} ÷ {1} 通話 = <b>{2}%</b>', num(M1.drops), num(M1.calls), num(M1_DR, 2))], wait: 4600 },
      { at: ['h', 'd', 'r', 't', 'c'], say: '端末、無線、バックホール、コアがすべて同時に動く必要があります。お客さまに見えるのは、サービスが使えるかどうかだけです。',
        on: 'ca cb cc sa sb sc ph tr co inet moral', w: 'wa wb wc wt wi' }
    ]
  }));

  /* ======================= 2. OSS/BSS: the systems behind a telco ======================= */
  var N2 = K.notes('tcm-oss-bss', [
    ['h', '# BSS: 業務支援システム'],
    ['crm', 'CRM: お客さま、契約、問い合わせ履歴'],
    ['cat', '商品カタログ: プラン、オプション、価格'],
    ['om', 'オーダー管理: 1件の販売を作業に分ける'],
    ['bil', '課金・請求: 利用量から請求書まで'],
    ['', ''],
    ['h2', '# OSS: 運用支援システム'],
    ['inv', 'インベントリ: 電話番号、SIM、基地局、ポート'],
    ['prv', 'プロビジョニング: サービスを開通させる'],
    ['asr', '保守（アシュアランス）: アラーム、故障、性能'],
    ['', ''],
    ['h3', '# データ基盤'],
    ['dat', '利用記録、KPI、解約モデル、ネットワークモデル'],
    ['', ''],
    ['h4', '# 申込から開通まで（KPI）'],
    ['ota', '販売から回線が使えるまでの時間。フォールアウト = 止まったオーダー'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', '顧客管理 kokyaku kanri · customer management (CRM)'],
    ['j2', '開通 kaitsū · service activation']
  ]);
  /* one new 5G line at Aozora Telecom (fictional): minutes spent in each stage, and a month of orders */
  var M2_T = [['CRMで販売', 6], ['オーダー分割', 1], ['番号 + eSIM', 1], ['ネットワーク設定', 3], ['請求アカウント', 1]];
  var M2_OTA = K.sum(M2_T.map(function (r) { return r[1]; }));
  var M2_ORD = 2000, M2_STUCK = 60, M2_FALL = K.r1(100 * M2_STUCK / M2_ORD);
  K.check(M2_OTA === 12 && M2_FALL === 3, 'tcm-oss-bss');
  var p2 = 'tcm-m2-';
  S.push(K.scene({
    level: 'mid', id: 'tcm-oss-bss', title: 'OSS/BSS: 通信事業者を支えるシステム', pillar: 'ITシステム', file: 'oss-bss.md',
    tag: '<b>BSS</b>はビジネス（お客さま、オーダー、請求）を、<b>OSS</b>はネットワーク（インベントリ、開通、故障）を動かします。1件の販売がほぼすべての箱に触れます。',
    p: p2, notes: N2,
    html: svg(
      wire(p2 + 'w0', 'M 100 76 L 100 116', {}) + wire(p2 + 'w1', 'M 172 155 L 184 155', {}) + wire(p2 + 'w2', 'M 324 155 L 336 155', {}) +
      wire(p2 + 'w3', 'M 380 192 L 150 248', {}) + wire(p2 + 'w4', 'M 406 192 L 320 248', {}) + wire(p2 + 'w5', 'M 320 318 L 320 346', {}) +
      wire(p2 + 'w6', 'M 540 368 L 646 368 L 646 204 L 600 192', { cls: 'tcm-wa' }) + wire(p2 + 'w7', 'M 500 346 L 520 318', { cls: 'tcm-wr' }) +
      wire(p2 + 'w8', 'M 628 155 L 660 155', { cls: 'tcm-wp' }) + wire(p2 + 'w9', 'M 628 283 L 660 283', { cls: 'tcm-wp' })) +
      node(p2 + 'ch0', 40, 34, 120, 42, '店舗', '', 'blue') +
      node(p2 + 'ch1', 176, 34, 120, 42, 'ウェブ・アプリ', '', 'blue') +
      node(p2 + 'ch2', 312, 34, 120, 42, 'コールセンター', '', 'blue') +
      I(p2 + 'bss', 20, 90, '<span>BSS · 業務支援</span>', { w: 620, h: 120, cls: 'tcm-region blue hidden' }) +
      node(p2 + 'crm', 32, 116, 140, 76, 'CRM', 'お客さま · サポート', 'blue') +
      node(p2 + 'cat', 184, 116, 140, 76, 'カタログ', 'プラン · 価格', 'blue') +
      node(p2 + 'ord', 336, 116, 140, 76, 'オーダー管理', '販売 → 作業', 'blue') +
      node(p2 + 'bil', 488, 116, 140, 76, '請求', '課金 · 請求書', 'amber') +
      I(p2 + 'oss', 20, 222, '<span>OSS · 運用支援</span>', { w: 620, h: 110, cls: 'tcm-region green hidden' }) +
      node(p2 + 'inv', 32, 248, 180, 70, 'インベントリ', '番号 · SIM · ポート', 'green') +
      node(p2 + 'prv', 230, 248, 180, 70, 'プロビジョニング', 'サービスを開通', 'green') +
      node(p2 + 'asr', 428, 248, 200, 70, '保守', 'アラーム · 故障 · チケット', 'red') +
      I(p2 + 'tk', 32, 230, K.hd('1件のオーダー、4つの作業') + '<div class="tcm-terms">' +
        K.li('1. 電話番号を予約') + K.li('2. eSIMプロファイルを割り当て') + K.li('3. ネットワークで開通') + K.li('4. 請求アカウントを作成') +
        '</div>', { w: 596, cls: 'card blue tcm-card hidden' }) +
      node(p2 + 'net', 120, 346, 420, 44, 'ネットワーク', '無線 · 伝送 · コア', 'gray') +
      node(p2 + 'dat', 660, 90, 120, 242, 'データ基盤', '利用量 · KPI · モデル', 'purple') +
      tag(p2 + 'kp', 450, 40, 330, fm('申込から開通まで <b>{0} 分</b> · フォールアウト <b>{1}%</b>', M2_OTA, num(M2_FALL, 1)), 'green') +
      K.moral(p2 + 'moral', 'BSSは売って請求し、OSSは作って直す。データはそのすべての間を流れる'),
    steps: [
      { at: ['h', 'crm'], say: 'お客さまは店舗、オンライン、電話で申し込みます。どのチャネルも1つの<b>CRM</b>に書き込みます。お客さま、契約、問い合わせ履歴です。',
        on: 'ch0 ch1 ch2 bss crm', w: 'w0', run: function (a) { a.send(p2 + 'ch0', p2 + 'crm', '新規顧客'); } },
      { at: ['cat'], say: 'プランは<b>商品カタログ</b>から来ます。価格、データ容量、オプション、そして「光回線とのセットで500円引き」のようなルールです。',
        on: 'ch0 ch1 ch2 bss crm cat', w: 'w0 w1', run: function (a) { a.flash(p2 + 'cat'); } },
      { at: ['om'], say: '<b>オーダー管理</b>は販売をほかのシステム向けの作業に分け、回線が使えるようになるまで1つずつ追跡します。',
        on: 'ch0 ch1 ch2 bss crm cat ord tk', w: 'w0 w1 w2', run: function (a) { a.send(p2 + 'cat', p2 + 'ord', 'オーダー'); }, wait: 4200 },
      { at: ['h2', 'inv'], say: 'OSSの<b>インベントリ</b>はすべての電話番号、SIM、基地局、ポートを把握していて、番号とeSIMプロファイルを予約します。',
        on: 'ch0 ch1 ch2 bss crm cat ord oss inv', w: 'w0 w1 w2 w3', run: function (a) { a.send(p2 + 'ord', p2 + 'inv', '予約'); } },
      { at: ['prv'], say: '<b>プロビジョニング</b>がサービスを開通させます。新しい契約者をコアネットワークに登録し、SIMがログインできるようにします。',
        on: 'ch0 ch1 ch2 bss crm cat ord oss inv prv net', w: 'w0 w1 w2 w3 w4 w5', run: function (a) { a.send(p2 + 'prv', p2 + 'net', '開通'); } },
      { at: ['bil'], say: '回線が使えるようになると、ネットワークは<b>利用量</b>を課金・請求システムに送ります。そこでプランに沿って料金を計算し、毎月の請求書を作ります。',
        on: 'ch0 ch1 ch2 bss crm cat ord bil oss inv prv net', w: 'w0 w1 w2 w3 w4 w5 w6', run: function (a) { a.send(p2 + 'net', p2 + 'bil', '利用量'); } },
      { at: ['asr'], say: '何かが壊れると、ネットワークは<b>アラーム</b>を出します。保守システムはアラームをまとめ、チケットを起票し、影響を受けるお客さまをサポートに知らせます。',
        on: 'ch0 ch1 ch2 bss crm cat ord bil oss inv prv asr net', w: 'w0 w1 w2 w3 w4 w5 w6 w7', run: function (a) { a.send(p2 + 'net', p2 + 'asr', 'アラーム'); } },
      { at: ['h3', 'dat'], say: 'すべてのシステムが<b>データ基盤</b>にデータを送ります。利用記録、KPI、解約モデル、ネットワーク計画はすべてここから始まります。',
        on: 'ch0 ch1 ch2 bss crm cat ord bil oss inv prv asr net dat', w: 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9' },
      { at: ['h4', 'ota'], say: fm('すべてをつなぐ重要なKPIが<b>申込から開通まで</b>の時間です。この回線は {0} 分かかり、今月の {2} 件のオーダーのうち {1}% が止まりました（<b>フォールアウト</b>）。', M2_OTA, num(M2_FALL, 1), num(M2_ORD)),
        on: 'ch0 ch1 ch2 bss crm cat ord bil oss inv prv asr net dat kp', w: 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9', run: function (a) { a.flash(p2 + 'kp'); }, wait: 4400 },
      { at: ['h', 'h2', 'h3'], say: 'BSSは売って請求し、OSSは作って直し、データ基盤は両方から学びます。通信のITプロジェクトの多くは、このどれかの箱を変えるものです。',
        on: 'ch0 ch1 ch2 bss crm cat ord bil oss inv prv asr net dat moral', w: 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9' }
    ]
  }));

  /* ======================= 3. From usage to bill ======================= */
  var N3 = K.notes('tcm-usage-to-bill', [
    ['h', '# 利用記録'],
    ['cdr', 'ネットワークは通信ごとに記録（CDR）を書く'],
    ['', ''],
    ['h2', '# メディエーション'],
    ['med', '集める、確認する、重複を除く、顧客データを付ける'],
    ['', ''],
    ['h3', '# レーティング（料金計算）'],
    ['rat', 'プランを適用: データ容量、超過、通話料'],
    ['dis', '次に割引。たとえば光回線とのセット割'],
    ['', ''],
    ['h4', '# 請求書'],
    ['bill', 'プラン + 利用料 − 割引 = 小計'],
    ['tax', '日本の消費税: 10%'],
    ['', ''],
    ['h5', '# レベニューアシュアランス'],
    ['ra', 'ネットワークから請求までの間で失われた利用量 = 漏れ'],
    ['', ''],
    ['h6', '# 日本語の用語'],
    ['j1', '請求書 seikyūsho · bill, invoice'],
    ['j2', '料金プラン ryōkin puran · price plan']
  ]);
  /* customer of Aozora Telecom (fictional), May: [date, service (0 data, 1 voice), quantity, duplicate?] */
  var M3_R = [['05/03', 0, 4.0, 0], ['05/09', 1, 6, 0], ['05/12', 0, 6.5, 0], ['05/12', 0, 6.5, 1], ['05/20', 0, 8.5, 0], ['05/27', 1, 4, 0], ['05/30', 0, 3.0, 0]];
  var M3_P = { fee: 2980, gb: 20, over: 500, perMin: 44, bundle: 500, tax: 0.10 };
  var M3_OK = M3_R.filter(function (r) { return !r[3]; });
  var M3_GB = K.sum(M3_OK.filter(function (r) { return r[1] === 0; }).map(function (r) { return r[2]; }));
  var M3_MIN = K.sum(M3_OK.filter(function (r) { return r[1] === 1; }).map(function (r) { return r[2]; }));
  var M3_OGB = Math.max(0, M3_GB - M3_P.gb), M3_OV = M3_OGB * M3_P.over, M3_VO = M3_MIN * M3_P.perMin;
  var M3_SUB = M3_P.fee + M3_OV + M3_VO - M3_P.bundle, M3_TAX = Math.round(M3_SUB * M3_P.tax), M3_TOT = M3_SUB + M3_TAX;
  /* revenue assurance across the base */
  var M3_RA = { lines: 1000000, usage: 1440, lost: 0.005 };
  var M3_LEAK = M3_RA.lines * M3_RA.usage * M3_RA.lost, M3_LEAKY = M3_LEAK * 12;
  K.check(M3_GB === 22 && M3_MIN === 10 && M3_OV === 1000 && M3_VO === 440 && M3_SUB === 3920 && M3_TAX === 392 && M3_TOT === 4312 &&
    M3_OV + M3_VO === M3_RA.usage && M3_LEAK === 7200000 && M3_LEAKY === 86400000, 'tcm-usage-to-bill');
  var p3 = 'tcm-m3-';
  var SVC = ['データ', '音声'];
  var rowsHtml = function () {
    return K.hd('利用記録 · 5月') + '<table class="tcm-tbl"><tr><th>日付</th><th>サービス</th><th class="tcm-n">量</th><th>確認</th></tr>' +
      M3_R.map(function (r, k) {
        return '<tr id="' + p3 + 'r' + k + '"><td>' + r[0] + '</td><td>' + SVC[r[1]] + '</td><td class="tcm-n">' +
          (r[1] === 0 ? fm('{0} GB', num(r[2], 1)) : fm('{0} 分', r[2])) + '</td><td id="' + p3 + 'k' + k + '"></td></tr>';
      }).join('') + '</table>';
  };
  /* bill lines: [label, value, shown from bill stage n] */
  var BILL = [
    [fm('プラン（{0} GB込み）', M3_P.gb), yen(M3_P.fee), 1],
    [fm('データ超過 {0} GB × {1}', M3_OGB, yen(M3_P.over)), yen(M3_OV), 1],
    [fm('通話 {0} 分 × {1}', M3_MIN, yen(M3_P.perMin)), yen(M3_VO), 2],
    ['光回線セット割', '−' + yen(M3_P.bundle), 3],
    ['小計', yen(M3_SUB), 4],
    [fm('消費税 {0}%', Math.round(M3_P.tax * 100)), yen(M3_TAX), 4],
    ['合計', yen(M3_TOT), 4]
  ];
  S.push(K.scene({
    level: 'mid', id: 'tcm-usage-to-bill', title: '利用量から請求書へ: メディエーションと料金計算', pillar: '請求', file: 'usage-to-bill.md',
    tag: '生の利用記録は<b>整えられ</b>（メディエーション）、プランに沿って<b>値段が付き</b>（レーティング）、<b>合計されて</b>請求書になります。記録を1件失うごとに売上が失われます。',
    p: p3, notes: N3,
    html: svg(wire(p3 + 'w0', 'M 330 90 L 346 90', {}) + wire(p3 + 'w1', 'M 416 112 L 416 146', {}) + wire(p3 + 'w2', 'M 486 168 L 500 140', {})) +
      I(p3 + 'tbl', 20, 36, rowsHtml(), { w: 310, cls: 'card gray tcm-card hidden' }) +
      node(p3 + 'med', 346, 56, 140, 56, 'メディエーション', '確認 · 整形', 'blue') +
      node(p3 + 'rat', 346, 146, 140, 56, 'レーティング', 'プランを適用', 'purple') +
      I(p3 + 'bill', 500, 36, '', { w: 280, cls: 'card green tcm-card tcm-bill hidden' }) +
      tag(p3 + 'use', 346, 214, 140, '', 'amber') +
      tag(p3 + 'ra', 500, 298, 280, fm('毎月 <b>{0}</b> の漏れ', yen(M3_LEAK)), 'red') +
      K.side(p3 + 'side', 20, 288, 466) +
      K.moral(p3 + 'moral', '記録を整え、プランを適用し、合計する。途中で何も失わない'),
    draw: function (a, o) {
      var b = o.bill || 0;
      a.text(p3 + 'bill', K.hd('請求書 · 5月') + BILL.filter(function (r) { return r[2] <= b; }).map(function (r, k, arr) {
        return '<div class="field' + (k === arr.length - 1 && b === 4 ? ' tcm-total' : '') + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>';
      }).join(''));
      var med = !!o.med;
      M3_R.forEach(function (r, k) {
        a.text(p3 + 'k' + k, med ? (r[3] ? '重複' : 'OK') : '');
        if (med && r[3]) a.add(p3 + 'k' + k, 'tcm-drop'); else a.rm(p3 + 'k' + k, 'tcm-drop');
        if (med && !r[3]) a.add(p3 + 'k' + k, 'tcm-ok'); else a.rm(p3 + 'k' + k, 'tcm-ok');
        if (med && r[3]) a.add(p3 + 'r' + k, 'tcm-x'); else a.rm(p3 + 'r' + k, 'tcm-x');
      });
      a.text(p3 + 'use', fm('<b>{0} GB</b> · {1} 分', num(M3_GB, 1), M3_MIN));
    },
    steps: [
      { at: ['h', 'cdr'], say: 'お客さまがデータを使ったり電話をかけたりするたびに、ネットワークは<b>利用記録</b>（CDR）を書きます。誰が、いつ、何を、どれだけ使ったかです。',
        on: 'tbl', side: ['利用記録', 'CDR = 通話明細記録。データ通信も記録を作る。', '多くのネットワーク機器から、さまざまな形式で、毎時何百万件も届く。'] },
      { at: ['h2', 'med'], say: '<b>メディエーション</b>は記録を集めて確認し、<b>重複</b>を取り除きます。05/12 のデータ通信は2回届いていました。',
        on: 'tbl med', w: 'w0', med: 1, side: ['メディエーション', '確認: 形式、項目の欠け、重複、未知のSIMからの記録。', '各記録にお客さまとプランを付け、料金計算に備える。'], run: function (a) { a.flash(p3 + 'k3'); } },
      { at: ['rat'], say: fm('メディエーションの後、今月の合計はデータ <b>{0} GB</b>、通話 <b>{1} 分</b>です。', num(M3_GB, 1), M3_MIN),
        on: 'tbl med rat use', w: 'w0 w1', med: 1, side: ['今月の利用量', fm('データ: 4.0 + 6.5 + 8.5 + 3.0 = <b>{0} GB</b>', num(M3_GB, 1)), fm('通話: 6 + 4 = <b>{0} 分</b>', M3_MIN)], run: function (a) { a.send(p3 + 'med', p3 + 'rat', '整形済み'); } },
      { at: ['rat'], say: fm('<b>レーティング</b>でプランを適用します。{1} で {0} GB が含まれているので、超えた {2} GB は1GBあたり {3} です。', M3_P.gb, yen(M3_P.fee), M3_OGB, yen(M3_P.over)),
        on: 'tbl med rat use bill', w: 'w0 w1 w2', med: 1, bill: 1, side: ['データ容量と超過', fm('{0} GB 使用 − {1} GB 込み = <b>{2} GB</b> 超過', num(M3_GB, 1), M3_P.gb, M3_OGB), fm('{0} × {1} = <b>{2}</b>', M3_OGB, yen(M3_P.over), yen(M3_OV))] },
      { at: ['rat'], say: fm('通話は1分ごとに計算します。{0} 分 × {1} で <b>{2}</b> です。', M3_MIN, yen(M3_P.perMin), yen(M3_VO)),
        on: 'tbl med rat use bill', w: 'w0 w1 w2', med: 1, bill: 2, side: ['通話料の計算', fm('{0} 分 × {1} = <b>{2}</b>', M3_MIN, yen(M3_P.perMin), yen(M3_VO)), '代わりに通話定額をオプションで付けるプランも多い。'] },
      { at: ['dis'], say: fm('このお客さまは家で光回線も使っているので、<b>セット割</b> {0} が適用されます。', yen(M3_P.bundle)),
        on: 'tbl med rat use bill', w: 'w0 w1 w2', med: 1, bill: 3, side: ['割引', '割引はカタログから来る: セット割、家族割、キャンペーン。', 'セット割はARPUを少し下げるが、解約を大きく減らす。'] },
      { at: ['h4', 'bill', 'tax'], say: fm('小計 {0} に消費税10%の {1} を足して、請求額は <b>{2}</b> です。', yen(M3_SUB), yen(M3_TAX), yen(M3_TOT)),
        on: 'tbl med rat use bill', w: 'w0 w1 w2', med: 1, bill: 4, side: ['合計する', fm('{0} + {1} + {2} − {3} = <b>{4}</b>', yen(M3_P.fee), yen(M3_OV), yen(M3_VO), yen(M3_P.bundle), yen(M3_SUB)), fm('税: {0} × 10% = <b>{1}</b>', yen(M3_SUB), yen(M3_TAX))], run: function (a) { a.flash(p3 + 'bill'); }, wait: 4400 },
      { at: ['h5', 'ra'], say: fm('利用記録の0.5%が請求まで届かないと、100万回線で月 <b>{0}</b>、年 <b>{1}</b> が失われます。それを見つけるのが<b>レベニューアシュアランス</b>です。', yen(M3_LEAK), yen(M3_LEAKY)),
        on: 'tbl med rat use bill ra', w: 'w0 w1 w2', med: 1, bill: 4, side: ['売上の漏れ', fm('{0} 回線 × {1} 利用料 × 0.5% = <b>{2}</b>', num(M3_RA.lines), yen(M3_RA.usage), yen(M3_LEAK)), 'レベニューアシュアランスのチームは、ネットワーク、メディエーション、レーティング、請求の各段階で記録の件数を比べる。'], wait: 4600 },
      { at: ['h', 'h2', 'h3', 'h4'], say: '記録、メディエーション、レーティング、請求。請求システムはパイプラインで、その品質は円で測られます。',
        on: 'tbl med rat use bill ra moral', w: 'w0 w1 w2', med: 1, bill: 4 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tcm-mobile-network': {
      facts: [['RAN', '無線アクセスネットワーク: 基地局、アンテナ、無線装置'], ['バックホール', '基地局からコアへの回線。光ファイバーまたはマイクロ波'], ['コアネットワーク', '契約者を認証し、セッションと移動を管理し、トラフィックを流し、課金データを作る。5Gでは新しい5Gコア（5GC）を使う'], ['ハンドオーバー', '通信中のセッションを途切れさせずに別のセルへ移すこと'], ['可用性', 'サービスが使える時間の割合。30日の月で99.98%なら停止は約9分']],
      pitfalls: ['ネットワーク全体の平均だけを見る。混雑したセルが1つあるだけで、駅やスタジアム全体が使えなくなる。', '無線の容量を足すときにバックホールを忘れる。ボトルネックが移るだけ。', '測り方（基地局単位、セル単位、お客さまの利用時間単位）を言わずに可用性を報告する。'],
      uses: ['ネットワーク監視センター（NOC）のダッシュボードを読む。', 'イベントに一時的な容量の追加が必要な理由を事業部門に説明する。', 'ネットワーク監視プロジェクトでアラームとKPIを設計する。'],
      interview: [{ q: '容量600 Mbpsのセルに、使っているユーザーが120人います。1人あたりいくらで、何ができますか？', a: '1人約5 Mbpsです。対策: 周波数やキャリアを足す、基地局やスモールセルを増やしてセルを分割する、イベントなら移動基地局車を出す。' }, { q: '基地局の無線は動いているのに、お客さまがサービスを使えないのはなぜですか？', a: '経路にはバックホールとコアも必要だからです。伝送回線やコアの機能が故障すると、基地局はインターネットにつながりません。' }]
    },
    'tcm-oss-bss': {
      facts: [['BSS', '業務支援システム: CRM、商品カタログ、オーダー管理、課金・請求'], ['OSS', '運用支援システム: インベントリ、プロビジョニング（開通）、保守（故障と性能）'], ['オーダーのフォールアウト', '途中で止まり、手作業が必要になるオーダー。重要な品質KPI'], ['オンラインチャージング', 'リアルタイムの残高確認。プリペイドやデータ上限に使う'], ['TM Forum', '業界団体。多くの通信事業者がそのフレームワークやオープンAPIでOSS/BSSを記述している']],
      pitfalls: ['古いプランをすべて新しいカタログにコピーする。複雑さが新しいシステムに移るだけ。', 'オーダー管理を単純なキューとして扱う。キャンセル、再試行、一部の失敗に対応する必要がある。', 'データ基盤ではなく、本番システムに直接レポートを作る。'],
      uses: ['新しいプロジェクト（たとえばCRMの変更）をシステムマップ上に位置づける。', 'お客さまの回線がまだ使えない理由を追う。オーダーのどの作業が失敗したか。', '設計書でBSSとOSSのインターフェースを定義する。'],
      interview: [{ q: 'OSSとBSSの違いは何ですか？', a: 'BSSはビジネスを支えます: お客さま、商品、オーダー、請求。OSSはネットワークを支えます: インベントリ、開通、監視、故障修理。' }, { q: 'オーダーのフォールアウトが3%から8%に増えました。どこを見ますか？', a: '止まったオーダーがどの作業で止まっているかを見ます。番号やSIMの予約、ネットワークでの開通、請求アカウントの作成のどれか。そのうえで、そのシステムやインターフェースの最近の変更を確認します。' }]
    },
    'tcm-usage-to-bill': {
      facts: [['CDR', '通話（課金）明細記録: 誰が、いつ、何を、どれだけ使ったかを示す1件の利用イベント'], ['メディエーション', '料金計算の前に記録を集め、検証し、重複を除き、情報を付け加える'], ['レーティング', 'お客さまのプラン、データ容量、割引に沿って利用量に値段を付ける'], ['レベニューアシュアランス', '課金対象のイベントがすべて正しく請求されているかを確認する'], ['総額表示', '日本では、消費者に示す価格は消費税込みでなければならない']],
      pitfalls: ['重複を通してしまう。お客さまに過大請求し、苦情につながる。', '確認で弾かれた記録を、修正して再計算するキューなしに捨てる。', '料金計算を再テストせずにカタログのプランルールを変える。'],
      uses: ['新しい料金プランを発売前にサンプルの利用量でテストする。', '予想外の請求についてのお客さまの苦情を調べる。', 'レベニューアシュアランスチームのために記録件数の突き合わせを設定する。'],
      interview: [{ q: 'お客さまは20 GBプランで22 GB使い、超過は1GBあたり¥500、さらに通話を¥44で10分。¥500の割引があり、プランは¥2,980です。消費税10%込みの請求額は？', a: '小計 2,980 + 1,000 + 440 − 500 = ¥3,920。税 ¥392。合計 ¥4,312。' }, { q: '売上の漏れをどう見つけますか？', a: '各段階（ネットワーク、メディエーション、レーティング、請求書）で記録の件数と量を突き合わせ、差を調べ、弾かれた記録を修正・再計算されるまで追跡します。' }]
    }
  });
})();
