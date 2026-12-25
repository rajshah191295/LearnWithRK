/* Serverless on AWS track: Advanced lessons (level 'adv'): Step Functions with retries and a saga,
 * idempotency with DynamoDB conditional writes, and concurrency limits and cold starts.
 * Stage is 800 x 450 px. Lessons are built with SVL.lesson (kit.js): every step paints its full end state.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Quotas and prices are example values as of 2026; check the official AWS documentation.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.SVL, svg = LL.svg;
  var N = K.node, F = K.field, W = K.wire;
  var S = [];

  /* ======================= 7. Step Functions: retries and a saga ======================= */
  var SF = { interval: 2, attempts: 3, backoff: 2 };
  SF.waits = K.range(SF.attempts).map(function (k) { return SF.interval * Math.pow(SF.backoff, k); });
  SF.waitSum = SF.waits.reduce(function (s, w) { return s + w; }, 0);
  if (SF.waits.join() !== '2,4,8' || SF.waitSum !== 14) throw new Error('step-functions: data');
  var sfAll = 'svl-sf-st svl-sf-a svl-sf-b svl-sf-c svl-sf-ok svl-sf-w1 svl-sf-w2 svl-sf-w3 svl-sf-w4';

  S.push(K.lesson({
    level: 'adv', id: 'step-functions', title: 'Step Functions：リトライとサーガ', pillar: 'ワークフロー', file: 'order_flow.yaml', lang: 'yaml',
    tag: '<b>ステートマシン</b>は処理の流れをコードの外に出します。各ステップがひとつのステートになり、<b>Retry</b> は一時的なエラーをバックオフ付きで再試行し、<b>Catch</b> は後のステップが確定的に失敗したときに補償ステップを実行します。',
    code: [
      'StartAt: ReserveStock',
      'States:',
      '  ReserveStock:',
      '    Type: Task',
      '    Resource: arn:aws:states:::lambda:invoke',
      '    Next: ChargeCard',
      '  ChargeCard:',
      '    Type: Task',
      '    Resource: arn:aws:states:::lambda:invoke',
      '    Retry:',
      '      - ErrorEquals: [PaymentTimeout]',
      '        IntervalSeconds: 2',
      '        MaxAttempts: 3',
      '        BackoffRate: 2',
      '    Catch:',
      '      - ErrorEquals: [States.ALL]',
      '        Next: ReleaseStock',
      '    Next: ShipOrder',
      '  ShipOrder:',
      '    Type: Task',
      '    Resource: arn:aws:states:::sqs:sendMessage',
      '    End: true',
      '  ReleaseStock:          # compensation',
      '    Type: Task',
      '    Resource: arn:aws:states:::lambda:invoke',
      '    Next: OrderFailed',
      '  OrderFailed:',
      '    Type: Fail',
      '    Error: PaymentDeclined'
    ].join('\n'),
    html: svg(
      W('svl-sf-w1', 'M 110 86 L 110 110') + W('svl-sf-w2', 'M 110 160 L 110 184') + W('svl-sf-w3', 'M 110 234 L 110 258') +
      W('svl-sf-w4', 'M 110 308 L 110 330') + W('svl-sf-w5', 'M 200 209 L 470 209') + W('svl-sf-w6', 'M 560 234 L 560 290')) +
      N('svl-sf-st', 20, 40, 180, '開始', '注文 H-5521', 'gray') +
      N('svl-sf-a', 20, 112, 180, 'ReserveStock', 'Lambda', 'blue') +
      N('svl-sf-b', 20, 186, 180, 'ChargeCard', 'Lambda', 'blue') +
      N('svl-sf-c', 20, 260, 180, 'ShipOrder', 'SQS メッセージ', 'blue') +
      N('svl-sf-ok', 20, 332, 180, '成功', '注文を出荷', 'green') +
      N('svl-sf-rel', 470, 186, 180, 'ReleaseStock', '在庫の確保を取り消す', 'amber') +
      N('svl-sf-fail', 470, 292, 180, 'OrderFailed', 'Error: PaymentDeclined', 'red') +
      N('svl-sf-log', 230, 40, 550, '実行履歴', '–', 'purple') +
      K.label('svl-sf-note', 230, 120, '', 220) +
      K.moral('svl-sf-moral', '一時的なものはリトライ、確定したものは補償、すべては履歴で確認'),
    init: { set: { 'svl-sf-logb': '–', 'svl-sf-note': '', 'svl-sf-bb': 'Lambda' } },
    steps: [
      { line: ['StartAt', 'States:'], show: sfAll,
        say: '注文には 3 つのステップがあります：在庫の確保、カードへの請求、出荷。Lambda が次の Lambda を呼ぶ代わりに、<b>Step Functions のステートマシン</b>が流れを定義します。' },
      { line: ['ReserveStock:', 'Next: ChargeCard'], show: sfAll + ' svl-sf-log', tone: { 'svl-sf-st': 'green', 'svl-sf-a': 'green' },
        set: { 'svl-sf-logb': 'ReserveStock ✓ 2 冊を確保' }, send: [['svl-sf-st', 'svl-sf-a', 'input']],
        say: '各 <b>Task</b> ステートはサービス（ここでは Lambda 関数）を呼び出し、その出力を次のステートへ渡します。ステップ間の状態を持つのはサービスで、あなたのコードではありません。' },
      { line: ['ChargeCard:', 'Retry:', 'ErrorEquals: [PaymentTimeout]'], show: '+ svl-sf-note', tone: { 'svl-sf-b': 'amber' },
        set: { 'svl-sf-bb': 'PaymentTimeout', 'svl-sf-logb': 'ReserveStock ✓ · ChargeCard ✗ PaymentTimeout', 'svl-sf-note': '決済代行会社の応答が一時的に遅れました。' },
        say: 'カード請求がタイムアウトしました。決済代行会社が一瞬遅くなっただけです。これは<b>一時的な</b>エラーなので、もう一度試す価値があります。' },
      { line: ['IntervalSeconds: 2', 'MaxAttempts: 3', 'BackoffRate: 2'], show: '+', tone: { 'svl-sf-b': 'amber' },
        set: { 'svl-sf-bb': 'リトライ間隔 ' + SF.waits.join(' s, ') + ' s', 'svl-sf-note': '待ち時間は 2 × 2<sup>n</sup> で増えます。合計 ' + SF.waitSum + ' s.' },
        say: '<b>Retry</b> は 2 秒、4 秒、8 秒と待ちます（毎回 間隔 × バックオフ率）。リトライは最大 3 回、合計 ' + SF.waitSum + ' 秒です。待ち時間を伸ばすことで、相手側が回復する時間を作れます。' },
      { line: ['Next: ShipOrder', 'ShipOrder:', 'End: true'], show: sfAll + ' svl-sf-log svl-sf-note', tone: { 'svl-sf-st': 'green', 'svl-sf-a': 'green', 'svl-sf-b': 'green', 'svl-sf-c': 'green' },
        set: { 'svl-sf-bb': '2 回目のリトライで請求成功', 'svl-sf-logb': 'ReserveStock ✓ · ChargeCard ✓ (retry 2) · ShipOrder ✓', 'svl-sf-note': 'Lambda のコードにリトライ処理は一切ありません。' },
        send: [['svl-sf-b', 'svl-sf-c', 'paid']],
        say: '2 回目のリトライが成功し、流れは <b>ShipOrder</b> へ進みます。このステートは Lambda を挟まず、倉庫のキューへ直接メッセージを送ります。' },
      { line: ['Catch:', 'States.ALL', 'Next: ReleaseStock'], show: 'svl-sf-st svl-sf-a svl-sf-b svl-sf-w1 svl-sf-w2 svl-sf-w5 svl-sf-rel svl-sf-log svl-sf-note',
        tone: { 'svl-sf-st': 'green', 'svl-sf-a': 'green', 'svl-sf-b': 'red' },
        set: { 'svl-sf-bb': 'CardDeclined', 'svl-sf-logb': '注文 H-5522 · ReserveStock ✓ · ChargeCard ✗ CardDeclined', 'svl-sf-note': 'カード拒否は<b>確定</b>エラーです。リトライしても解決しません。' },
        send: [['svl-sf-b', 'svl-sf-rel', 'error', 'bad']],
        say: '別の注文では、カードが<b>拒否</b>されました。Retry はこのエラーに一致しないため、<b>Catch</b> が引き継ぎ、ReleaseStock へ進みます。' },
      { line: ['ReleaseStock:', '# compensation'], show: '+', tone: { 'svl-sf-rel': 'green' },
        set: { 'svl-sf-logb': 'H-5522 · ChargeCard ✗ · ReleaseStock ✓（2 冊を戻す）', 'svl-sf-note': '<b>サーガ</b>：各ステップに取り消しステップがあります。' },
        say: '在庫はすでに確保済みなので、戻す必要があります。この<b>補償</b>ステップこそ<b>サーガパターン</b>の核心です。共有トランザクションはなくても、各ステップに取り消し手段があります。' },
      { line: ['OrderFailed:', 'Type: Fail'], show: '+ svl-sf-w6 svl-sf-fail', tone: { 'svl-sf-rel': 'green' },
        set: { 'svl-sf-logb': 'H-5522 · ReleaseStock ✓ · OrderFailed (PaymentDeclined)' },
        say: '実行は明確なエラー名を持つ <b>Fail</b> ステートで終わり、アラームやダッシュボードで件数を数えられます。各ステップとその入出力はすべて<b>実行履歴</b>に残ります。' },
      { line: 'StartAt', show: sfAll + ' svl-sf-w5 svl-sf-w6 svl-sf-rel svl-sf-fail svl-sf-moral',
        tone: { 'svl-sf-st': 'gray', 'svl-sf-a': 'blue', 'svl-sf-b': 'blue', 'svl-sf-c': 'blue', 'svl-sf-rel': 'amber' }, set: { 'svl-sf-bb': 'Lambda' },
        say: '<b>Standard</b> ワークフロー（最長 1 年、状態遷移ごとの課金）はこのような注文に向き、<b>Express</b> ワークフロー（最長 5 分、実行回数と時間で課金）は大量の短いフローに向きます。' }
    ]
  }));

  /* ======================= 8. Idempotency with conditional writes ======================= */
  var ID = { amount: 4800, ttlH: 24 };
  ID.charges = { without: 2, withKey: 1 };
  if (ID.charges.without * ID.amount !== 9600 || ID.ttlH * 3600 !== 86400) throw new Error('idempotency: data');

  S.push(K.lesson({
    level: 'adv', id: 'idempotency', title: '条件付き書き込みによる冪等性', pillar: '信頼性', file: 'pay.py',
    tag: 'リトライがあると、同じイベントが<b>2 回</b>届くことがあります。DynamoDB の<b>条件付き書き込み</b>で<b>冪等性キー</b>を保存すれば、2 回目の実行は再請求せずに 1 回目の結果を返します。',
    code: [
      'class ConditionFailed(Exception): pass',
      'TABLE = {}   # stand-in for a DynamoDB table',
      '',
      'def put_if_absent(key, item):',
      '    # real call: put_item(..., ConditionExpression=',
      '    #     "attribute_not_exists(pk)")',
      '    if key in TABLE:',
      '        raise ConditionFailed(key)',
      '    TABLE[key] = item',
      '',
      'CHARGES = []',
      'def handler(event):',
      '    key = "PAY#" + event["idempotency_key"]',
      '    try:',
      '        put_if_absent(key, {"status": "IN_PROGRESS", "ttl_h": 24})',
      '    except ConditionFailed:',
      '        return TABLE[key].get("result", "still running")',
      '    CHARGES.append(event["amount"])          # the side effect',
      '    TABLE[key].update(status="DONE", result="charged 4800")',
      '    return TABLE[key]["result"]',
      '',
      'e = {"idempotency_key": "ord-7781", "amount": 4800}',
      'print(handler(e), handler(e), len(CHARGES))  # charged 4800 charged 4800 1'
    ].join('\n'),
    html: svg(W('svl-id-w1', 'M 190 120 L 290 120') + W('svl-id-w2', 'M 510 120 L 590 120') + W('svl-id-w3', 'M 400 170 L 400 230')) +
      N('svl-id-ev1', 20, 70, 170, 'イベント（1 回目）', 'ord-7781 · ¥4,800', 'blue') +
      N('svl-id-ev2', 20, 170, 170, 'イベント（2 回目）', 'ord-7781 · ¥4,800', 'amber') +
      N('svl-id-fn', 290, 70, 220, 'Lambda: pay', '待機中', 'purple') +
      N('svl-id-psp', 590, 70, 190, '決済代行会社', '請求回数: 0', 'gray') +
      N('svl-id-tb', 290, 232, 220, '冪等性テーブル', '空', 'green') +
      N('svl-id-cust', 590, 232, 190, '顧客のカード', '請求額 ¥0', 'gray') +
      K.label('svl-id-note', 20, 290, '', 250) +
      K.moral('svl-id-moral', 'イベントが何回届いても、副作用は 1 回だけ'),
    init: { set: { 'svl-id-fnb': '待機中', 'svl-id-pspb': '請求回数: 0', 'svl-id-tbb': '空', 'svl-id-custb': '請求額 ¥0', 'svl-id-note': '' } },
    steps: [
      { line: ['CHARGES = []', 'CHARGES.append'], show: 'svl-id-ev1 svl-id-fn svl-id-psp svl-id-cust svl-id-w1 svl-id-w2 svl-id-note',
        set: { 'svl-id-fnb': '請求中…', 'svl-id-pspb': '請求回数: 1', 'svl-id-custb': '請求額 ¥4,800', 'svl-id-note': '請求は成功したのに、応答が失われました。' },
        send: [['svl-id-ev1', 'svl-id-fn', 'event'], ['svl-id-fn', 'svl-id-psp', '¥4,800']], tone: { 'svl-id-fn': 'red' },
        say: '注文 ord-7781 に ¥4,800 が請求されます。その直後、確認する前に関数が<b>タイムアウト</b>しました。請求は済んでいるのに、システムはそれを知りません。' },
      { line: 'CHARGES.append', show: '+ svl-id-ev2', tone: { 'svl-id-fn': 'red', 'svl-id-cust': 'red' },
        set: { 'svl-id-fnb': 'リトライで同じコードが実行される', 'svl-id-pspb': '請求回数: 2', 'svl-id-custb': '請求額 <b>¥9,600</b>', 'svl-id-note': '少なくとも 1 回の配信 + 副作用 = <b>二重請求</b>。' },
        send: [['svl-id-ev2', 'svl-id-fn', 'retry', 'bad'], ['svl-id-fn', 'svl-id-psp', '¥4,800', 'bad']],
        say: 'キューは設計どおりリトライします。対策がなければコードは<b>もう一度</b>請求し、顧客は 1 件の注文に ¥9,600 を払うことになります。怒りの電話がかかってきます。' },
      { line: ['key = "PAY#"', 'def handler'], show: 'svl-id-ev1 svl-id-fn svl-id-psp svl-id-cust svl-id-tb svl-id-w1 svl-id-w2 svl-id-w3 svl-id-note',
        tone: { 'svl-id-fn': 'purple', 'svl-id-cust': 'gray' },
        set: { 'svl-id-fnb': 'key = <code>PAY#ord-7781</code>', 'svl-id-pspb': '請求回数: 0', 'svl-id-custb': '請求額 ¥0', 'svl-id-note': 'キーは試行ごとのランダムな ID ではなく、<b>業務</b>（注文 ID）から作ります。' },
        say: '対策：各操作に、リトライしても変わらない<b>冪等性キー</b>（注文 ID など）を付け、副作用を起こす前に記録します。' },
      { line: ['put_if_absent(key, {"status"', 'ConditionExpression', 'attribute_not_exists'], show: '+', tone: { 'svl-id-tb': 'green' },
        set: { 'svl-id-tbb': '<code>PAY#ord-7781</code> · IN_PROGRESS', 'svl-id-note': 'キーが<b>新しい</b>場合だけ書き込みが成功します。' },
        send: [['svl-id-fn', 'svl-id-tb', 'put if absent']],
        say: '<code>attribute_not_exists(pk)</code> を指定した<b>条件付き書き込み</b>は、キーがまだ無い場合だけ保存します。DynamoDB は確認と書き込みをひとつのアトミックな操作で行うので、2 つの実行が両方成功することはありません。' },
      { line: ['CHARGES.append', 'status="DONE"'], show: '+', tone: { 'svl-id-fn': 'green' },
        set: { 'svl-id-fnb': '請求は 1 回だけ', 'svl-id-pspb': '請求回数: 1', 'svl-id-custb': '請求額 ¥4,800', 'svl-id-tbb': '<code>PAY#ord-7781</code> · DONE · 結果を保存' },
        send: [['svl-id-fn', 'svl-id-psp', '¥4,800', 'ok']],
        say: '勝った実行だけがカードに請求し、その<b>結果</b>をキーの横に保存します。' },
      { line: ['except ConditionFailed', 'return TABLE[key].get("result"'], show: '+ svl-id-ev2', tone: { 'svl-id-fn': 'green', 'svl-id-tb': 'amber' },
        set: { 'svl-id-fnb': '条件不一致 → 保存済みの結果を返す', 'svl-id-note': 'リトライには<b>同じ答え</b>が返り、新たな請求はありません。' },
        send: [['svl-id-ev2', 'svl-id-fn', 'retry'], ['svl-id-tb', 'svl-id-fn', 'DONE']],
        say: 'リトライが届きます。キーがすでにあるので条件付き書き込みは<b>失敗</b>し、保存済みの結果を返します。請求回数は <b>1</b> のままです。' },
      { line: ['"still running"', '"ttl_h": 24'], show: '+', tone: { 'svl-id-tb': 'green' },
        set: { 'svl-id-tbb': 'IN_PROGRESS → "still running" · TTL 24 時間', 'svl-id-note': '古いキーは <b>DynamoDB TTL</b> で期限切れになります。' },
        say: '最初の実行がまだ処理中にリトライが届いた場合は、IN_PROGRESS を見て引き下がります。<b>TTL</b> 属性を使えば、DynamoDB が 24 時間後に古いキーを追加料金なしで削除します。' },
      { line: 'print(handler(e)', show: 'svl-id-ev1 svl-id-ev2 svl-id-fn svl-id-psp svl-id-tb svl-id-cust svl-id-w1 svl-id-w2 svl-id-w3 svl-id-note',
        set: { 'svl-id-note': 'Powertools for AWS Lambda には既製の<b>冪等性</b>ユーティリティがあります。' },
        say: '2 回の呼び出し、1 回の請求、同じ 2 つの答え。自作する必要はありません。<b>Powertools for AWS Lambda</b> ライブラリには DynamoDB テーブルを使う冪等性ユーティリティがあります。' },
      { line: 'def handler', show: 'svl-id-ev1 svl-id-ev2 svl-id-fn svl-id-psp svl-id-tb svl-id-cust svl-id-moral',
        say: 'サーバーレスでは、どこでも<b>少なくとも 1 回</b>の配信を前提にしましょう。冪等なハンドラーなら、リトライはリスクではなく安全網になります。' }
    ]
  }));

  /* ======================= 9. Concurrency, throttles and cold starts ======================= */
  var CC = { durS: 0.25, normalRps: 200, saleRps: 5000, account: 1000, reserved: 100, cold: 0.01 };
  CC.normal = CC.normalRps * CC.durS;
  CC.sale = CC.saleRps * CC.durS;
  CC.otherLeft = CC.account - CC.reserved;
  if (CC.normal !== 50 || CC.sale !== 1250 || CC.otherLeft !== 900) throw new Error('concurrency: data');
  var ccW = function (v) { return K.pct(v / 1400); };

  S.push(K.lesson({
    level: 'adv', id: 'concurrency', title: '同時実行数、スロットリング、コールドスタート', pillar: 'スケール', file: 'capacity.py',
    tag: '<b>同時実行数 = 1 秒あたりのリクエスト数 × 処理時間。</b>リージョン内のすべての関数がひとつのアカウント上限を共有するので、計画が必要です。重要なものに容量を確保し、スパイクはバッファし、速さが必須のものだけを温めておきます。',
    code: [
      'DURATION_S = 0.25',
      'ACCOUNT_LIMIT = 1000        # default per Region (raise by request)',
      '',
      'def concurrency(rps, dur=DURATION_S):',
      '    return rps * dur',
      '',
      'print(concurrency(200))     # normal day: 50',
      'print(concurrency(5000))    # flash sale: 1250 > 1000',
      '',
      'RESERVED = {"checkout": 100}  # guaranteed AND capped',
      'others = ACCOUNT_LIMIT - sum(RESERVED.values())   # 900',
      '',
      '# Options for the spike',
      '# 1. Queue writes in SQS; workers drain at a steady pace',
      '# 2. Provisioned concurrency: N environments kept warm (paid hourly)',
      '# 3. SnapStart (Java, Python, .NET): restore a saved snapshot',
      '# 4. Smaller package, init less, pick arm64 for cost'
    ].join('\n'),
    html:
      K.bar('svl-cc-b1', 20, 60, 560, '通常日: 200 rps', 'green') +
      K.bar('svl-cc-b2', 20, 100, 560, 'セール: 5,000 rps', 'red') +
      K.bar('svl-cc-b3', 20, 140, 560, 'アカウント上限', 'gray') +
      K.label('svl-cc-l', 20, 28, '必要な同時実行数（0〜1,400）', 560) +
      N('svl-cc-f', 600, 28, 180, '計算式', 'rps × 秒', 'blue') +
      N('svl-cc-res', 20, 190, 360, 'アカウント全体: 1,000', '–', 'purple') +
      N('svl-cc-opt', 400, 190, 380, '選択肢', '–', 'amber') +
      K.label('svl-cc-note', 20, 330, '', 760) +
      K.moral('svl-cc-moral', '公開日の前に計算する：rps × 処理時間 を上限と比べる'),
    init: { set: { 'svl-cc-fb': 'rps × 秒', 'svl-cc-resb': '–', 'svl-cc-optb': '–', 'svl-cc-note': '', 'svl-cc-b1v': '', 'svl-cc-b2v': '', 'svl-cc-b3v': '' } },
    steps: [
      { line: ['def concurrency', 'return rps * dur'], show: 'svl-cc-f svl-cc-note',
        set: { 'svl-cc-fb': '<b>rps × 処理時間</b>', 'svl-cc-note': '1 つの実行環境は一度に 1 リクエストを処理します。' },
        say: '1 つの環境は一度に 1 つのリクエストしか処理しないので、同時に動いている数は<b>1 秒あたりのリクエスト数 × 平均処理時間</b>になります。' },
      { line: 'print(concurrency(200))', show: '+ svl-cc-l svl-cc-b1', set: { 'svl-cc-b1v': '50', 'svl-cc-fb': '200 × 0.25 s = <b>50</b>' },
        css: { 'svl-cc-b1f|width': ccW(CC.normal) },
        say: '通常日のストアは毎秒 200 リクエスト、各 0.25 秒です。同時実行数はわずか <b>50</b> です。' },
      { line: ['ACCOUNT_LIMIT', 'print(concurrency(5000))'], show: '+ svl-cc-b2 svl-cc-b3',
        set: { 'svl-cc-b2v': '1,250', 'svl-cc-b3v': '1,000', 'svl-cc-fb': '5,000 × 0.25 s = <b>1,250</b>', 'svl-cc-note': '上限を 250 超過 → <b>スロットリング</b>（API Gateway 経由では 429）。' },
        css: { 'svl-cc-b1f|width': ccW(CC.normal), 'svl-cc-b2f|width': ccW(CC.sale), 'svl-cc-b3f|width': ccW(CC.account) },
        say: 'セールでは 5,000 rps になり、<b>1,250</b> が必要です。デフォルトのアカウント上限はリージョンあたり <b>1,000</b> で、全関数で共有します。超えた分の呼び出しは<b>スロットリング</b>されます。' },
      { line: ['RESERVED =', 'others ='], show: '+ svl-cc-res',
        set: { 'svl-cc-resb': F('checkout（予約済み）', '100') + F('その他すべての関数', '900'), 'svl-cc-note': '予約 = 1 つの関数にとっての下限<b>かつ</b>上限。' },
        say: '<b>予約済み同時実行数</b>で checkout 用に 100 を確保すれば、忙しい画像リサイズ処理に奪われることはありません。同時に上限でもあり、checkout は 100 を超えて使えません。' },
      { line: '# 1. Queue writes', show: '+ svl-cc-opt', tone: { 'svl-cc-opt': 'green' },
        set: { 'svl-cc-optb': '<b>1. バッファ</b>：注文を SQS で受け付け、300/s で処理', 'svl-cc-note': 'キューがスパイクを吸収し、何も失われません。' },
        say: '選択肢 1：注文を <b>SQS</b> に入れ、最大同時実行数を決めたワーカーが一定のペースで処理します。顧客にはすぐに「注文を受け付けました」と表示されます。' },
      { line: '# 2. Provisioned concurrency', show: '+', tone: { 'svl-cc-opt': 'amber' },
        set: { 'svl-cc-optb': '<b>2. プロビジョニングされた同時実行</b>：09:50〜11:00 に 200 環境を待機', 'svl-cc-note': 'これらはコールドスタートなし。ただしアイドル中も時間単位で課金されます。' },
        say: '選択肢 2：<b>プロビジョニングされた同時実行</b>は、トラフィックが来る前に環境を初期化しておきます。有効な間は課金されるので、セールの時間帯だけに設定します。' },
      { line: ['# 3. SnapStart', '# 4. Smaller package'], show: '+', tone: { 'svl-cc-opt': 'blue' },
        set: { 'svl-cc-optb': '<b>3. SnapStart</b> · <b>4. 軽い初期化</b>：ライブラリを減らし、遅延 import', 'svl-cc-note': 'ここでは約 1% の呼び出しがコールドスタート。1 回ごとを安くします。' },
        say: '選択肢 3 と 4 はコールドスタート自体を短くします。<b>SnapStart</b> は保存済みのスナップショットから復元し、小さなパッケージと少ない初期化処理は起動を速くします。' },
      { line: 'ACCOUNT_LIMIT', show: 'svl-cc-l svl-cc-b1 svl-cc-b2 svl-cc-b3 svl-cc-f svl-cc-res svl-cc-opt svl-cc-note', tone: { 'svl-cc-opt': 'green' },
        set: { 'svl-cc-optb': 'さらに：セールの数週間前に<b>クォータ引き上げ</b>を申請', 'svl-cc-note': 'Service Quotas コンソール：現在値を確認し、引き上げを申請し、負荷試験を行う。' },
        say: 'アカウント上限は<b>ソフトクォータ</b>です。公開よりかなり前に引き上げを申請し、そのうえで<b>負荷試験</b>をします。下流の上限も忘れずに。データベースも同じピークに耐える必要があります。' },
      { line: 'def concurrency', show: 'svl-cc-l svl-cc-b1 svl-cc-b2 svl-cc-b3 svl-cc-f svl-cc-res svl-cc-moral',
        say: '「サーバーレスは自動でスケールする」は上限までの話です。キャパシティ計画は今も重要で、使うのは<b>ひとつの簡単な式</b>だけです。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'step-functions': {
      facts: [['Amazon States Language', 'ステートを定義する JSON（SAM では YAML も可）：Task、Choice、Parallel、Map、Wait、Pass、Succeed、Fail'],
        ['Retry', 'ErrorEquals、IntervalSeconds、MaxAttempts、BackoffRate（任意で MaxDelaySeconds、JitterStrategy）'],
        ['Catch', '一致したエラーをフォールバック先のステート（多くは補償ステップ）へ送る'],
        ['Standard と Express', 'Standard：最長 1 年、各ステップは exactly-once、状態遷移ごとの課金。Express：最長 5 分、at-least-once（非同期）または at-most-once（同期）、リクエストごとの課金']],
      pitfalls: ['決して成功しないエラー（カード拒否、不正な入力）をリトライして、時間とお金を無駄にする。',
        'フロー全体を 1 つの Lambda に入れ、15 分の上限に達し、進捗も見えなくなる。',
        'ステート間で大きなデータを渡す。上限は 256 KB なので、代わりに S3 への参照を渡す。'],
      uses: ['補償付きの注文・予約フロー（サーガ）。', 'Map ステートで数千のファイルを並列処理するバッチジョブ。'],
      interview: [{ q: 'サーガとは何ですか？', a: '長い業務トランザクションをローカルなステップに分け、後のステップが失敗したら各ステップを取り消す補償処理を実行する方式です。分散ロックや分散トランザクションを使いません。' },
        { q: 'Lambda から Lambda を呼ぶ代わりに Step Functions を使う理由は？', a: '状態、リトライ、タイムアウト、エラー時の経路が宣言され、実行履歴で見えます。関数は小さく保て、待つだけの関数に料金を払わずに済みます。' }]
    },
    'idempotency': {
      facts: [['冪等', '操作を 2 回実行しても、1 回実行したのと同じ結果になること'],
        ['条件付き書き込み', 'ConditionExpression を付けた put_item または update_item。条件が偽なら ConditionalCheckFailedException で失敗'],
        ['少なくとも 1 回（at-least-once）', '非同期呼び出し、SQS 標準キュー、ストリームは同じイベントを複数回届けることがある'],
        ['TTL', '有効期限を持つ DynamoDB の属性。期限切れの項目はバックグラウンドで無料削除される']],
      pitfalls: ['ハンドラー内で生成したランダムな ID をキーにする。リトライのたびに変わってしまう。',
        '読んでから書く方式で確認する。2 つの実行が同時に「存在しない」と読むことがある。',
        '副作用の後でキーを保存する。その間にクラッシュすると、また繰り返される。'],
      uses: ['決済、返金、メール送信、アカウント作成。', '200 を受け取るまでリトライするパートナーからの Webhook。'],
      interview: [{ q: '「読んでから書く」ではなく条件付き書き込みを使う理由は？', a: '条件の確認と書き込みがサーバー側でアトミックに行われるため、同時に動く 2 つの実行が両方成功することはありません。読んでから書く方式には競合状態があります。' },
        { q: '冪等性キーはどこから来ますか？', a: '業務上の操作や呼び出し元から取ります。たとえば注文 ID や Idempotency-Key ヘッダーです。これならリトライのたびに同じ値になります。' }]
    },
    'concurrency': {
      facts: [['アカウントの同時実行数', 'デフォルトはリージョンあたり同時実行 1,000、全関数で共有。ソフトクォータ'],
        ['予約済み同時実行数', '1 つの関数の取り分を保証し、上限も設ける。0 にすると関数は停止する'],
        ['プロビジョニングされた同時実行', '事前に初期化された環境。設定中は課金され、安定した低レイテンシを得る'],
        ['スケーリング速度', '各関数は 10 秒ごとに最大 1,000 の同時実行を追加できる（2024 年時点）']],
      pitfalls: ['同じアカウント・リージョンのテストやバッチが、本番と同じ枠を使うことを忘れる。',
        'データベースやパートナー API が耐えられる以上に Lambda をスケールさせる。',
        '1 時間のピークのために、プロビジョニングされた同時実行を 1 か月中オンにしておく。'],
      uses: ['チケット販売、キャンペーン開始、年末セールなど、急なピークがあるもの。', '予約済み同時実行数で、重要な関数を騒がしい隣人から守る。'],
      interview: [{ q: '同時実行数はどう見積もりますか？', a: 'ピーク時の 1 秒あたりリクエスト数 × 平均処理時間（秒）です。それをアカウントのクォータや下流の上限と比べます。' },
        { q: '予約済みとプロビジョニング、どちらを使いますか？', a: '予約済みは追加料金なしで容量を確保し上限を設けます。プロビジョニングはコールドスタートを避けるため環境を温めておき、オンの間は料金がかかります。' }]
    }
  });
})();
