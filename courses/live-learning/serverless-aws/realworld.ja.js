/* Serverless on AWS track: Real world lessons (level 'pro'): a flash-sale incident, a cost review for a
 * client, and a serverless project for a Japanese retailer.
 * Stage is 800 x 450 px. Lessons are built with SVL.lesson (kit.js): every step paints its full end state.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Prices are example list prices (US East) for teaching; check the official AWS pricing pages.
 * People, companies and figures are fictional examples (Kumo Tickets, Minato Mart). */
(function () {
  'use strict';
  var K = window.SVL, svg = LL.svg;
  var N = K.node, F = K.field, W = K.wire;
  var S = [];

  /* ======================= 10. Incident: the 10:00 ticket sale ======================= */
  var FS = { writes: 3000, partWcu: 1000, shards: 10 };
  FS.over = FS.writes / FS.partWcu;
  FS.perShard = FS.writes / FS.shards;
  if (FS.over !== 3 || FS.perShard !== 300) throw new Error('flash-sale-incident: data');
  var fsTl = ['10:00', '10:01', '10:03', '10:09', '10:25'];
  var fsAll = 'svl-fs-api svl-fs-fn svl-fs-db svl-fs-w1 svl-fs-w2';

  S.push(K.lesson({
    level: 'pro', id: 'flash-sale-incident', title: '障害対応：10:00 のチケット販売', pillar: '運用', file: 'postmortem.py',
    tag: 'コンサートのチケット販売が 10:00 JST に始まり、チェックアウトが失敗します。原因は Lambda ではなく DynamoDB の<b>ホットパーティション</b>で、<b>リトライ</b>がそれを悪化させました。タイムライン、対策、ブレームレスなポストモーテムを追いましょう。',
    code: [
      '# Kumo Tickets · postmortem data (fictional)',
      'WRITES_PER_S = 3000          # seat holds at 10:00',
      'PARTITION_WCU = 1000         # max writes/s on one partition key (1 KB items)',
      '',
      '# Before: every seat hold for the concert used ONE key',
      'pk_before = "EVENT#1001"',
      'print(WRITES_PER_S / PARTITION_WCU)   # 3.0 x over -> throttled',
      '',
      '# Retries without jitter made it worse',
      'retry = {"max_attempts": 5, "jitter": False}',
      '',
      '# After: spread writes across 10 shard keys',
      'SHARDS = 10',
      'def pk_after(seat_no):',
      '    return f"EVENT#1001#{seat_no % SHARDS}"',
      'print(WRITES_PER_S / SHARDS)          # 300 per key: fine',
      '',
      '# And buffer: API -> SQS -> worker (max concurrency 50)',
      'actions = ["shard keys", "SQS buffer", "retry with jitter",',
      '           "alarm on ThrottledRequests", "load test at 2x"]'
    ].join('\n'),
    html: svg(W('svl-fs-w1', 'M 170 110 L 230 110') + W('svl-fs-w2', 'M 400 110 L 460 110') +
      W('svl-fs-w3', 'M 315 160 L 315 186') + W('svl-fs-w4', 'M 400 214 L 460 160')) +
      N('svl-fs-api', 20, 70, 150, 'API Gateway', '6,000 rps', 'blue') +
      N('svl-fs-fn', 230, 70, 170, 'Lambda: hold-seat', 'OK', 'purple') +
      N('svl-fs-db', 460, 70, 320, 'DynamoDB: seats', 'OK', 'green') +
      N('svl-fs-q', 230, 186, 170, 'SQS: seat-holds', 'バッファ', 'amber') +
      fsTl.map(function (t, i) { return K.chip('svl-fs-t' + i, 20 + i * 152, 270, '<b>' + t + '</b>', 'gray'); }).join('') +
      K.label('svl-fs-tl', 20, 336, '', 760) +
      N('svl-fs-pm', 460, 186, 320, 'ポストモーテムのアクション', '–', 'gray') +
      K.moral('svl-fs-moral', '本当のボトルネックを見つけ、設計を直し、誰も責めずに記録する'),
    init: { set: { 'svl-fs-fnb': 'OK', 'svl-fs-dbb': 'OK', 'svl-fs-apib': '6,000 rps', 'svl-fs-pmb': '–', 'svl-fs-tl': '' } },
    steps: [
      { line: ['WRITES_PER_S', '# Kumo Tickets'], show: fsAll + ' svl-fs-t0 svl-fs-tl', tone: { 'svl-fs-t0': 'blue' },
        set: { 'svl-fs-tl': '<b>10:00</b> 販売開始。毎秒 6,000 リクエストが届き、うち約 3,000 が座席の確保。' },
        send: [['svl-fs-api', 'svl-fs-fn', 'hold'], ['svl-fs-fn', 'svl-fs-db', 'write']],
        say: 'Kumo Tickets が人気コンサートのチケットを <b>10:00 JST</b> に発売します。トラフィックはほぼゼロから毎秒 6,000 リクエストに跳ね上がります。' },
      { line: 'print(WRITES_PER_S / PARTITION_WCU)', show: '+ svl-fs-t1', tone: { 'svl-fs-t1': 'red', 'svl-fs-db': 'red', 'svl-fs-fn': 'amber' },
        set: { 'svl-fs-dbb': 'EVENT#1001 で <b>ThrottlingException</b>', 'svl-fs-fnb': 'エラー率 38% · 処理時間が増加', 'svl-fs-tl': '<b>10:01</b> SNS でチェックアウトのエラーが話題に。Lambda は正常、DynamoDB が書き込みを拒否。' },
        say: '1 分後、エラーが出始めます。当番のエンジニアが見ると Lambda は正常に動いていますが、DynamoDB が 1 つのキーに対して<b>スロットリング</b>エラーを返しています。' },
      { line: ['pk_before', 'PARTITION_WCU'], show: '+ svl-fs-t2', tone: { 'svl-fs-t2': 'amber', 'svl-fs-db': 'red' },
        set: { 'svl-fs-dbb': '1 つのキー：毎秒 3,000 書き込み · 上限 1,000 → <b>3 倍超過</b>', 'svl-fs-tl': '<b>10:03</b> 原因判明：すべての座席確保が同じパーティションキーに書き込んでいた。' },
        say: '原因は、すべての座席確保が<b>1 つのパーティションキー</b> EVENT#1001 を使っていたことです。1 つのパーティションが受けられるのは、オンデマンドモードでも<b>毎秒約 1,000 件の書き込み</b>までです。3,000 はその 3 倍です。' },
      { line: ['retry = {', 'jitter'], show: '+', tone: { 'svl-fs-fn': 'red', 'svl-fs-api': 'red' },
        set: { 'svl-fs-fnb': 'クライアントが同じ瞬間に 5 回リトライ', 'svl-fs-apib': '6,000 → 11,000 rps', 'svl-fs-tl': '<b>10:03</b> ジッターなしのリトライ：全クライアントが揃ってリトライし、負荷がほぼ倍に。' },
        say: 'さらに悪いことに、アプリは<b>ジッターなし</b>で最大 5 回リトライするため、数千のクライアントが同じ瞬間にリトライします。リトライが第二のトラフィックの波になります。' },
      { line: ['# And buffer', 'pk_after', 'SHARDS = 10'], show: fsAll + ' svl-fs-q svl-fs-w3 svl-fs-w4 svl-fs-t0 svl-fs-t1 svl-fs-t2 svl-fs-t3 svl-fs-tl',
        tone: { 'svl-fs-t3': 'green', 'svl-fs-fn': 'purple', 'svl-fs-api': 'blue', 'svl-fs-db': 'amber' },
        set: { 'svl-fs-fnb': 'すぐに「受付済み」を返す', 'svl-fs-apib': '6,000 rps', 'svl-fs-dbb': 'ワーカーが一定のペースで書き込む', 'svl-fs-tl': '<b>10:09</b> 暫定対応：フィーチャーフラグで座席確保を SQS へ送り、ワーカーが一定のペースで書き込む。' },
        send: [['svl-fs-fn', 'svl-fs-q', 'hold'], ['svl-fs-q', 'svl-fs-db', 'batch']],
        say: 'まずは暫定対応です。用意しておいたフラグで座席確保を <b>SQS キュー</b>へ送ります。顧客には「お席を確保しています」と表示され、同時実行数に上限を設けたワーカーが着実に書き込みます。' },
      { line: ['def pk_after', 'return f"EVENT#1001#', 'print(WRITES_PER_S / SHARDS)'], show: '+ svl-fs-t4', tone: { 'svl-fs-t4': 'green', 'svl-fs-db': 'green' },
        set: { 'svl-fs-dbb': '10 キー × 各毎秒 300 書き込み', 'svl-fs-tl': '<b>10:25</b> 恒久対策をデプロイ：座席確保は 10 個のシャードキーを使い、各キー毎秒 300 書き込み。' },
        say: '本当の対策はキー設計にあります：<b>書き込みシャーディング</b>です。キーに <code>seat_no % 10</code> を加えると書き込みが 10 キーに分散され、それぞれ<b>毎秒約 300 件</b>になります。' },
      { line: ['actions =', '"alarm on ThrottledRequests"'], show: fsAll + ' svl-fs-q svl-fs-w3 svl-fs-w4 svl-fs-pm', tone: { 'svl-fs-pm': 'blue' },
        set: { 'svl-fs-pmb': '1. ホットキーをシャーディング<br>2. ピーク用の SQS バッファ<br>3. <b>ジッター付き</b>指数バックオフ<br>4. DynamoDB のスロットリングにアラーム<br>5. 予測の 2 倍で負荷試験' },
        say: '<b>ポストモーテム</b>には担当者と期日付きのアクションを挙げます。<b>ブレームレス</b>であること：誰がミスをしたかではなく、なぜ設計がそれを許したのかを問います。' },
      { line: '# Before', show: fsAll + ' svl-fs-q svl-fs-w3 svl-fs-w4 svl-fs-pm svl-fs-tl',
        set: { 'svl-fs-tl': '日本では、影響と今後の対応を記した短い<b>お詫び</b>の告知をすばやく出すことが期待されます。次の販売の前に、文面を事業側と合意しておきましょう。' },
        say: '顧客とのコミュニケーションも重要です。日本のユーザーは、何が起きたか、次回何が変わるかを記した迅速で明確な<b>お詫び</b>の告知を期待します。テンプレートを事前に用意しましょう。' },
      { line: '# After', show: fsAll + ' svl-fs-q svl-fs-w3 svl-fs-w4 svl-fs-moral', tone: { 'svl-fs-db': 'green' },
        set: { 'svl-fs-dbb': 'シャードキー · アラーム設定済み' },
        say: 'サーバーレスがなくしたのはサーバーであって、<b>上限</b>ではありません。今日の教訓：各サービスの上限を知り、顧客より先にピークを試験すること。' }
    ]
  }));

  /* ======================= 11. Cost review for a client ======================= */
  var CR = { memGb: 0.5, durS: 0.2, gbs: 0.0000166667, gbsArm: 0.0000133334, req: 0.20, api: 1.00, container: 300, month: 30 * 86400 };
  var crCost = function (rps, gbsPrice) {
    var n = rps * CR.month;
    return n / 1e6 * CR.req + CR.memGb * CR.durS * n * (gbsPrice || CR.gbs) + n / 1e6 * CR.api;
  };
  var CR_RPS = [2, 20, 50];
  var CR_V = CR_RPS.map(function (r) { return crCost(r); });
  var CR_ARM = crCost(50, CR.gbsArm);
  var CR_BREAK = CR.container / (crCost(1));
  if (CR_V.map(function (v) { return v.toFixed(2); }).join() !== '14.86,148.61,371.52' || CR_ARM.toFixed(2) !== '328.32' ||
    Math.round(CR_BREAK) !== 40) throw new Error('cost-review: data');
  var crW = function (v) { return K.pct(v / 400); };

  S.push(K.lesson({
    level: 'pro', id: 'cost-review', title: 'コストレビュー：サーバーレスかコンテナか', pillar: 'コスト', file: 'cost_model.py',
    tag: 'クライアントから、サーバーレスを続けるべきかと聞かれました。料金をモデル化しましょう。従量課金は<b>少ない、または変動の大きい</b>トラフィックでは安く、忙しく<b>安定した</b> API ではコンテナのほうが安いこともあります。AWS だけでなく人のコストも含めます。',
    code: [
      '# Example list prices (US East); check the official pricing pages',
      'REQ = 0.20 / 1e6          # Lambda, per request',
      'GBS = 0.0000166667        # Lambda x86, per GB-second',
      'API = 1.00 / 1e6          # HTTP API, per request',
      'MONTH = 30 * 86400',
      '',
      'def serverless(rps, mem_gb=0.5, dur_s=0.2, gbs=GBS):',
      '    n = rps * MONTH',
      '    return n * REQ + mem_gb * dur_s * n * gbs + n * API',
      '',
      'for rps in (2, 20, 50):',
      '    print(rps, round(serverless(rps), 2))   # 14.86 148.61 371.52',
      '',
      'CONTAINERS = 300          # example: 2 tasks + load balancer, flat',
      'print(round(CONTAINERS / serverless(1)))    # break-even ~40 rps',
      'print(round(serverless(50, gbs=0.0000133334), 2))  # arm64: 328.32'
    ].join('\n'),
    html:
      K.label('svl-cr-l', 20, 28, 'AWS の月額コスト（例の価格、$0〜$400）', 560) +
      CR_RPS.map(function (r, i) { return K.bar('svl-cr-b' + i, 20, 60 + i * 38, 560, 'サーバーレス ' + r + ' rps', i === 2 ? 'amber' : 'green'); }).join('') +
      K.bar('svl-cr-bc', 20, 174, 560, 'コンテナ（定額）', 'blue') +
      K.bar('svl-cr-ba', 20, 212, 560, 'サーバーレス 50 rps、arm64', 'purple') +
      N('svl-cr-f', 600, 28, 180, '月額', '–', 'gray') +
      N('svl-cr-ppl', 20, 254, 370, '隠れたコスト', '–', 'red') +
      N('svl-cr-rec', 410, 254, 370, '推奨', '–', 'green') +
      K.moral('svl-cr-moral', '実際のトラフィックでモデル化し、料金だけでなく人とリスクも数える'),
    init: { set: { 'svl-cr-fb': '–', 'svl-cr-pplb': '–', 'svl-cr-recb': '–' } },
    steps: [
      { line: ['REQ =', 'GBS =', 'API ='], show: 'svl-cr-f', set: { 'svl-cr-fb': F('リクエスト', '$0.20 / M') + F('GB-s', '$0.0000167') + F('HTTP API', '$1.00 / M') },
        say: '小さな学習アプリ会社のクライアントが尋ねます：「AWS の料金が増えています。コンテナに移るべきでしょうか？」まずは価格の入力（例の定価）から始めます。' },
      { line: ['def serverless', 'n = rps * MONTH', 'return n * REQ'], show: '+ svl-cr-l',
        set: { 'svl-cr-fb': 'リクエスト + GB 秒 + API 呼び出し' },
        say: 'サーバーレスのコストは<b>トラフィックに比例して</b>増えます：リクエスト数 × 単価、メモリ × 処理時間、そして API Gateway の呼び出しごとの料金です。' },
      { line: 'for rps in (2, 20, 50)', show: '+ svl-cr-b0 svl-cr-b1', set: { 'svl-cr-b0v': K.usd(CR_V[0], 2), 'svl-cr-b1v': K.usd(CR_V[1], 2), 'svl-cr-fb': '2 rps → ' + K.usd(CR_V[0], 2) + '<br>20 rps → ' + K.usd(CR_V[1], 2) },
        css: { 'svl-cr-b0f|width': crW(CR_V[0]), 'svl-cr-b1f|width': crW(CR_V[1]) },
        say: '平均で毎秒 2 リクエストなら月額は約 <b>' + K.usd(CR_V[0], 2) + '</b>、20 rps なら約 <b>' + K.usd(CR_V[1], 2) + '</b> です。夜間と週末はコストがかかりません。' },
      { line: ['CONTAINERS = 300', 'print(rps, round'], show: '+ svl-cr-b2 svl-cr-bc', set: { 'svl-cr-b2v': K.usd(CR_V[2], 2), 'svl-cr-bcv': K.usd(CR.container, 0), 'svl-cr-fb': '50 rps → ' + K.usd(CR_V[2], 2) + '<br>コンテナ → ' + K.usd(CR.container, 0) },
        css: { 'svl-cr-b0f|width': crW(CR_V[0]), 'svl-cr-b1f|width': crW(CR_V[1]), 'svl-cr-b2f|width': crW(CR_V[2]), 'svl-cr-bcf|width': crW(CR.container) },
        say: 'このクライアントの実際の平均は <b>50 rps</b> で、一日中安定しています： ' + K.usd(CR_V[2], 2) + '。小さな常時稼働のコンテナ構成は、この例では定額で約 ' + K.usd(CR.container, 0) + ' です。ここではコンテナのほうが安く見えます。' },
      { line: 'print(round(CONTAINERS / serverless(1)))', show: '+', set: { 'svl-cr-fb': '損益分岐点 ≈ <b>' + Math.round(CR_BREAK) + ' rps</b>（平均）' },
        say: '<b>損益分岐点</b>は平均で約 ' + Math.round(CR_BREAK) + ' rps です。それより低いか、急なピークと静かな時間があるならサーバーレスが有利で、それより高く安定した負荷なら常時稼働の容量が有利です。' },
      { line: 'gbs=0.0000133334', show: '+ svl-cr-ba', set: { 'svl-cr-bav': K.usd(CR_ARM, 2), 'svl-cr-fb': 'arm64 で ' + K.usd(CR_V[2] - CR_ARM, 2) + ' 節約/月' },
        css: { 'svl-cr-baf|width': crW(CR_ARM) },
        say: 'まずは手軽な対策から。<b>arm64</b>（Graviton）に切り替えると GB 秒の単価が約 20% 下がります： ' + K.usd(CR_ARM, 2) + '。メモリの調整と処理時間の短縮も効果があります。' },
      { line: 'CONTAINERS = 300', show: '+ svl-cr-ppl', set: { 'svl-cr-pplb': 'コンテナ：イメージのパッチ適用、スケーリングルール、容量のオンコール。このチームでは<b>月 2〜4 人日</b>ほど' },
        say: 'AWS の料金がコストのすべてではありません。コンテナにはイメージのパッチ適用、スケーリングルール、容量のオンコールが必要です。4 人のチームにとって<b>月数人日</b>は、 ' + K.usd(CR_V[2] - CR.container, 0) + ' の差よりはるかに高くつきます。' },
      { line: 'for rps in (2, 20, 50)', show: '+ svl-cr-rec',
        set: { 'svl-cr-recb': '1. 今はサーバーレスを継続し、arm64 へ移行<br>2. よく読まれるデータをキャッシュして呼び出しを削減<br>3. 安定して約 150 rps を超えたら再検討' },
        say: '推奨：サーバーレスを続け、手軽な対策を適用し、見直しの明確な<b>トリガー</b>を決めます。数字とトリガーのある判断は、クライアントが承認しやすいものです。' },
      { line: 'def serverless', show: 'svl-cr-l svl-cr-b0 svl-cr-b1 svl-cr-b2 svl-cr-bc svl-cr-ba svl-cr-f svl-cr-moral',
        say: 'どちらかが常に安いわけではありません。<b>自分たちのトラフィック</b>でモデル化し、人のコストを加え、次にいつ見直すかを書き留めましょう。' }
    ]
  }));

  /* ======================= 12. A project for a Japanese retailer ======================= */
  var JP = { weeks: [2, 3, 4, 2, 1] };
  JP.total = JP.weeks.reduce(function (s, w) { return s + w; }, 0);
  if (JP.total !== 12) throw new Error('japan-project: data');
  var jpAll = 'svl-jp-app svl-jp-api svl-jp-fn svl-jp-db svl-jp-w1 svl-jp-w2 svl-jp-w3';

  S.push(K.lesson({
    level: 'pro', id: 'japan-project', title: 'プロジェクト：日本の小売チェーン向けポイントアプリ', pillar: 'クライアント案件', file: 'project_plan.yaml', lang: 'yaml',
    tag: '大阪のスーパーマーケットチェーンが<b>ポイントアプリ</b>のバックエンドを求めています。要件（国内でのデータ保管、災害対策、セキュリティレビュー、承認プロセス）を、サーバーレスの設計と<b>12 週間の計画</b>に落とし込みます。',
    code: [
      'client: Minato Mart (fictional, 120 stores in Kansai)',
      'goal: points app backend, 300k members in year 1',
      'requirements:',
      '  data_location: Japan',
      '  primary_region: ap-northeast-1   # Tokyo',
      '  dr_region: ap-northeast-3        # Osaka',
      '  personal_data: follow APPI; check the official guidance',
      '  peak: Sunday 10:00 flyer sale',
      'design:',
      '  auth: Amazon Cognito',
      '  api: API Gateway (HTTP API) + Lambda',
      '  data: DynamoDB global table (Tokyo + Osaka)',
      '  events: EventBridge -> Step Functions (monthly expiry)',
      '  observability: CloudWatch alarms, X-Ray traces',
      'plan_weeks:',
      '  discovery_and_ringi: 2',
      '  build_core_api: 3',
      '  points_rules_and_batch: 4',
      '  security_review_and_load_test: 2',
      '  pilot_10_stores: 1'
    ].join('\n'),
    html: K.region('svl-jp-rg', 10, 30, 780, 140, 'ap-northeast-1 · 東京') + svg(W('svl-jp-w1', 'M 130 110 L 170 110') + W('svl-jp-w2', 'M 320 110 L 360 110') + W('svl-jp-w3', 'M 500 110 L 540 110') +
      W('svl-jp-w4', 'M 620 150 L 620 186') + W('svl-jp-w5', 'M 430 150 L 430 186')) +
      N('svl-jp-app', 20, 80, 110, 'アプリ', '会員', 'gray') +
      N('svl-jp-api', 170, 80, 150, 'API Gateway', 'Cognito でログイン', 'blue') +
      N('svl-jp-fn', 360, 80, 140, 'Lambda', 'ポイント API', 'purple') +
      N('svl-jp-db', 540, 80, 240, 'DynamoDB', '東京', 'green') +
      N('svl-jp-dr', 540, 186, 240, '大阪のレプリカ', 'グローバルテーブル', 'green') +
      N('svl-jp-ev', 300, 186, 220, '定期ワークフロー', 'EventBridge + Step Functions：毎月のポイント失効', 'amber') +
      JP.weeks.map(function (w, i) {
        var x = 20 + JP.weeks.slice(0, i).reduce(function (s, v) { return s + v; }, 0) * 63;
        return LL.item('svl-jp-p' + i, x, 290, '<b>' + w + 'w</b>', { w: w * 63 - 4, cls: 'svl-row ' + ['gray', 'blue', 'purple', 'red', 'green'][i] + ' hidden' });
      }).join('') +
      K.label('svl-jp-pl', 20, 262, '計画：12 週間', 760) +
      K.label('svl-jp-note', 20, 326, '', 760) +
      K.moral('svl-jp-moral', '各要件を設計上の選択と計画の 1 行に変える'),
    init: { set: { 'svl-jp-note': '', 'svl-jp-dbb': '東京' } },
    steps: [
      { line: ['client:', 'goal:'], show: 'svl-jp-app svl-jp-note',
        set: { 'svl-jp-note': 'Minato Mart：120 店舗、現在は紙のポイントカード、1 年目の目標はアプリ会員 30 万人。' },
        say: 'あなたの会社が、関西のスーパーマーケットチェーン <b>Minato Mart</b> からプロジェクトを受注します。紙のポイントカードをアプリに置き換えたいので、バックエンドが必要です。' },
      { line: ['data_location: Japan', 'primary_region', 'personal_data'], show: '+ svl-jp-rg', set: { 'svl-jp-note': '会員データは日本国内に置きます。プライバシーのルール：<b>個人情報保護法（APPI）</b>（公式のガイダンスをクライアントの法務担当と確認）。' },
        say: '要件 1：会員データは<b>日本国内</b>に置かなければなりません。すべて<b>東京リージョン</b>で動かします。プライバシーは日本の個人情報保護法（APPI）に従い、詳細はクライアントの法務担当が確認します。' },
      { line: ['auth: Amazon Cognito', 'api: API Gateway'], show: '+ svl-jp-api svl-jp-fn svl-jp-w1 svl-jp-w2',
        set: { 'svl-jp-note': 'ログインはマネージドサービスが担い、チームは業務ルールだけを書きます。' },
        say: '設計：会員ログインに <b>Cognito</b>、JWT オーソライザー付きの <b>HTTP API</b>、ポイントのルールには小さな Lambda 関数を使います。' },
      { line: ['data: DynamoDB global table', 'dr_region'], show: '+ svl-jp-db svl-jp-w3 svl-jp-dr svl-jp-w4', set: { 'svl-jp-dbb': '東京（プライマリ）', 'svl-jp-note': '<b>グローバルテーブル</b>が災害対策のため、数秒以内に大阪へデータをコピーします。' },
        say: '日本では地震のリスクがあるため、災害対策は現実的なテーマです。DynamoDB の<b>グローバルテーブル</b>が<b>大阪リージョン</b>にコピーを持つので、東京に問題が起きてもサービスを移せます。' },
      { line: ['events: EventBridge', 'peak: Sunday'], show: '+ svl-jp-ev svl-jp-w5', set: { 'svl-jp-note': 'ポイントは毎月失効：定期ワークフロー。日曜のチラシセール：ピークを負荷試験。' },
        say: 'ポイントは毎月<b>失効</b>します。EventBridge のスケジュールが Step Functions のワークフローを開始します。日曜 10:00 の<b>チラシセール</b>が、計画と試験の対象となるピークです。' },
      { line: ['discovery_and_ringi', 'build_core_api'], show: jpAll + ' svl-jp-rg svl-jp-dr svl-jp-ev svl-jp-w4 svl-jp-w5 svl-jp-pl svl-jp-p0 svl-jp-p1 svl-jp-note',
        set: { 'svl-jp-note': '1〜2 週目：要件調査と社内承認（<b>稟議</b>）。3〜5 週目：コア API。' },
        say: '計画は要件調査とクライアントの社内承認、つまり<b>稟議</b>から始まります。押印のために上へ回される文書です。添付できる明確なコスト見積もりとリスク一覧を渡しましょう。' },
      { line: ['points_rules_and_batch', 'security_review'], show: '+ svl-jp-p2 svl-jp-p3',
        set: { 'svl-jp-note': '6〜9 週目：ポイントのルールとバッチ。10〜11 週目：クライアントのセキュリティチェックリストと負荷試験。' },
        say: '日本の大企業には詳細な<b>セキュリティチェックリスト</b>があることが多いです。それと負荷試験に 2 週間を見込み、証跡（設定、試験結果）を用意しておきましょう。' },
      { line: ['pilot_10_stores', 'observability'], show: '+ svl-jp-p4',
        set: { 'svl-jp-note': '12 週目：アラームとトレースを有効にして 10 店舗で試験運用し、その後エリアごとに展開。' },
        say: '最後はアラームとトレースを有効にした 10 店舗での<b>試験運用</b>で締めくくり、その後エリアごとに展開します。合計 ' + JP.total + ' 週間です。' },
      { line: 'requirements:', show: jpAll + ' svl-jp-rg svl-jp-dr svl-jp-ev svl-jp-w4 svl-jp-w5 svl-jp-pl svl-jp-p0 svl-jp-p1 svl-jp-p2 svl-jp-p3 svl-jp-p4 svl-jp-moral',
        say: 'どの要件も<b>設計上の選択</b>と<b>計画の 1 行</b>になりました。このトレーサビリティこそ、クライアントやレビュアーが求めるものです。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'flash-sale-incident': {
      facts: [['パーティションのスループット', '1 つのパーティションは毎秒最大 3,000 読み込みユニットと 1,000 書き込みユニットに対応'],
        ['書き込みシャーディング', 'ホットキーに接尾辞（ランダムまたは計算値）を付け、書き込みをパーティションに分散する'],
        ['ジッター', 'リトライの待ち時間に加えるランダムなばらつき。クライアントが同時にリトライしないように'],
        ['ブレームレスなポストモーテム', 'タイムライン、影響、根本原因、担当者付きのアクション。人ではなくシステムに焦点を当てる']],
      pitfalls: ['ボトルネックが下流のサービスなのに、Lambda のメトリクスだけを見る。',
        'すぐに、上限なくリトライし、障害をさらに大きくする。',
        '実際のトラフィックは 1 つのイベントや商品に集中するのに、均等なランダムキーで試験する。'],
      uses: ['チケット販売、限定商品の発売、キャンペーンの開始。', '計画されたトラフィックのピーク前の設計レビュー全般。'],
      interview: [{ q: 'Lambda は正常に見えるのにユーザーにはエラーが出ています。どこを見ますか？', a: '下流です：データベースのスロットリング、パートナー API のエラー、接続数の上限。トレースで 1 つのリクエストを追い、サービスごとにエラーメトリクスを比べます。' },
        { q: 'ホットパーティションはどう直しますか？', a: 'キーを分散し（書き込みシャーディングや、より良いキーの選択）、書き込みはキューでバッファし、よく読まれるデータにはキャッシュを使います。' }]
    },
    'cost-review': {
      facts: [['従量課金', 'Lambda と HTTP API はリクエストと処理時間で課金。トラフィックがゼロならコストもほぼゼロ'],
        ['損益分岐点', '定額の選択肢が従量課金より安くなるトラフィック水準'],
        ['Graviton (arm64)', 'Lambda では x86 より GB 秒あたりの価格が低く、速度は同等以上のことが多い'],
        ['総保有コスト（TCO）', 'AWS の料金 + エンジニアリングと運用の時間 + リスク']],
      pitfalls: ['ピークに合わせたコンテナの見積もりを、平均に合わせたサーバーレスの見積もりと比べる。',
        'データ転送、ログ、NAT ゲートウェイの料金を無視する。コンピュートより大きくなることもある。',
        'デフォルトの 128 MB や過大なメモリ設定を、測定せずにそのままにする。'],
      uses: ['アーキテクチャレビューと年間予算の計画。', '「なぜ料金が増えているのか？」に数字で答える。'],
      interview: [{ q: 'コンテナが Lambda より安くなるのはどんなときですか？', a: '常時稼働の容量がよく使われる、多くて安定したトラフィックのときです。少ない、または変動の大きいトラフィックでは、通常は従量課金のほうが安くなります。' },
        { q: 'Lambda の料金を下げるために最初に確認するのは？', a: '関数ごとのメモリと処理時間（測定に基づいて適正化）、arm64、バッチ処理やキャッシュによる呼び出し回数の削減、そしてログの量です。' }]
    },
    'japan-project': {
      facts: [['ap-northeast-1 / ap-northeast-3', 'AWS の東京・大阪リージョン。組み合わせれば国内だけで完結する災害対策が設計できる'],
        ['DynamoDB グローバルテーブル', '複数リージョンにレプリケートされるテーブル。通常 1 秒以内に複製される'],
        ['稟議（ringi）', '提案書を回覧して承認を得る、日本企業の社内承認プロセス'],
        ['APPI', '日本の個人情報の保護に関する法律。公式のガイダンスと法的助言を確認すること']],
      pitfalls: ['承認とセキュリティレビューの期間を計画で過小評価する。',
        'レビュアーが日本語で仕事をするクライアントに、英語だけの資料を書く。',
        'フェイルオーバーを試験せず、災害対策をスライドの上だけで済ませる。'],
      uses: ['小売のポイント・クーポンアプリ、予約システム、会員ポータル。', '日本の大企業向けの提案と見積もり。'],
      interview: [{ q: '「データは日本国内に」と災害対策をどう両立させますか？', a: '東京で運用して大阪へレプリケートし（例：DynamoDB グローバルテーブルと S3 レプリケーション）、バックアップも国内リージョンに置き、フェイルオーバーを試験します。' },
        { q: '日本のクライアントがプロジェクトを承認しやすくなるものは？', a: '稟議のプロセスに合った、日本語での明確なスコープ、コスト見積もり、リスク一覧、スケジュール。そしてセキュリティチェックリスト用の証跡です。' }]
    }
  });
})();
