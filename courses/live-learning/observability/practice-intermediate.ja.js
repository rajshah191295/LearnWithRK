/* Observability track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'obv-red-use': {
    quiz: [
      { q: 'RED の各文字は何の略ですか？', o: ['Requests、Errors、Disk', 'Reliability、Efficiency、Delay', 'Rate、Errors、Duration', 'Rate、Events、Data'], a: 2,
        why: 'RED：リクエストの Rate（レート）、Error（エラー率）、Duration（所要時間、レイテンシのパーセンタイル）。サービスの利用者が体験することを表します。' },
      { q: 'データベースホストの CPU が 98% で、25 件のリクエストが接続を待っています。「25 件待ち」は USE のどの文字ですか？', o: ['飽和', 'Errors（エラー）', 'Utilization（使用率）', 'Usage（利用量）'], a: 0,
        why: '飽和はリソースが満杯のために列に並んだ仕事です。使用率（CPU 98%）は忙しさを、エラーはタイムアウトなどの失敗を表します。' },
      { q: '5 分目にエラーが 0.6% から 4.0% に、p95 が 220 から 880 ms に跳ね上がり、トラフィックは約 120 req/s のままです。何が示唆されますか？', o: ['トラフィックの急増でサービスが過負荷になった', 'ユーザーがサイトを使わなくなった', 'ダッシュボードが間違っている', 'システム内部の何かが壊れた。需要は変わっていない'], a: 3,
        why: 'レートが横ばいでエラーとレイテンシが上がるなら、需要の増加ではなく内部の原因、ここでは飽和したデータベースを指します。' },
      { q: '1 分に 7,200 リクエストでエラーが 36 件。レートとエラー率は？', o: ['7,200 req/s、36%', '120 req/s、0.5%', '60 req/s、5%', '120 req/s、5%'], a: 1,
        why: '7,200 ÷ 60 = 毎秒 120 リクエスト。36 ÷ 7,200 = 0.005 = 0.5%。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 1 分ごとの行 <code>(requests, errors, p95_ms, pool_waiting)</code> から、1 分ごとに RED + USE の行を表示し、エラー率が 2% を超え、<b>かつ</b>プールに待ちがある分に印を付けてください。',
      hint: 'レート = リクエスト ÷ 60、エラー % = 100 × エラー ÷ リクエスト。2 つの条件は and で組み合わせます。',
      solution: [
        'ROWS = [(7200, 36, 210, 0), (7200, 43, 220, 1),',
        '        (7320, 293, 880, 12), (7200, 432, 1350, 25)]',
        'for m, (req, err, p95, wait) in enumerate(ROWS, start=1):',
        '    rate = req / 60',
        '    pct = 100 * err / req',
        '    flag = "<-- check the DB" if pct > 2 and wait > 0 else ""',
        '    print(m, round(rate), round(pct, 1), p95, wait, flag)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-percentiles': {
    quiz: [
      { q: '20 件のレイテンシ：18 件は 92〜140 ms、それに 1,900 ms と 3,200 ms。平均は 354 ms です。なぜ平均は誤解を招くのですか？', o: ['約 354 ms かかったリクエストは 1 件もなく、遅い 2 件が平均を引き上げた', '計算が間違っている', '平均は常に p50 より低い', '20 件はサンプルが多すぎる'], a: 0,
        why: 'レイテンシのデータは偏っています。平均は速い多数と遅い少数の間に落ち、どちらのグループも表しません。' },
      { q: '並べ替えた 20 個の値に最近順位法を使うと、p95 はどれですか？', o: ['140 ms', '3,200 ms', '1,900 ms', '354 ms'], a: 2,
        why: 'rank = ceil(0.95 × 20) = 19 で、19 番目の値は 1,900 ms です。' },
      { q: '1 つのページが 10 個のバックエンドを呼び、それぞれ 5% の確率で遅い（p95 超の）応答を返します。少なくとも 1 つの遅い呼び出しに当たるページ表示はおよそどれくらいですか？', o: ['5%', '40%', '10%', '95%'], a: 1,
        why: '1 − 0.95¹⁰ ≈ 0.40。ファンアウトがあると、ユーザーは 1 つのサービスの数字から想像するよりずっと頻繁にテールに出会います。' },
      { q: 'サーバー A の p95 は 200 ms、サーバー B の p95 は 600 ms です。両方を合わせた p95 は？', o: ['400 ms', '600 ms', '800 ms', '生データか合算したヒストグラムがなければ分からない'], a: 3,
        why: 'パーセンタイルは平均できません。各サーバーが処理したリクエスト数とその分布しだいです。ヒストグラムか生の値を合算しましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 最近順位法で <code>percentile(values, p)</code> を書き、レイテンシのリストについて平均、p50、p95、p99 と、p95 を超えるリクエストの数を示してください。',
      hint: 'まず並べ替えます。順位は整数演算で ceil(p × n ÷ 100)。p95 より厳密に大きい値を数えます。',
      solution: [
        'import math',
        'LAT = [120, 95, 3200, 101, 110, 1900, 98, 105, 140, 112,',
        '       92, 118, 100, 107, 125, 103, 130, 104, 115, 108]',
        'def percentile(values, p):',
        '    s = sorted(values)',
        '    return s[math.ceil(p * len(s) / 100) - 1]',
        'print(round(sum(LAT) / len(LAT)))  # 354',
        'for p in (50, 95, 99):',
        '    print(p, percentile(LAT, p))  # 108, 1900, 3200',
        'p95 = percentile(LAT, 95)',
        'print(sum(1 for v in LAT if v > p95))  # 1'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-otel': {
    quiz: [
      { q: 'Collector の OTLP のデフォルトポートは？', o: ['80 と 443', '5432 と 6379', '9090 と 9100', 'gRPC は 4317、HTTP は 4318'], a: 3,
        why: 'OTLP はデフォルトで 4317（gRPC）と 4318（HTTP）を使います。' },
      { q: 'パイプラインで memory_limiter と batch はどの順に置くべきですか？', o: ['batch が先、memory_limiter が最後', 'memory_limiter が先、batch が最後', '順番は関係ない', '一緒には使えない'], a: 1,
        why: 'memory_limiter はメモリが尽きる前にデータを拒否できるよう最初に、batch はエクスポート直前の最後に置きます。' },
      { q: 'なぜ各サービスではなく Collector で user.email を削除するのですか？', o: ['Collector のほうが文字列処理が速いから', 'サービスは属性を編集できないから', '1 つの集中ルールがすべてのサービスを守り、どのチームも忘れないから', 'バックエンドはメールを保存できないから'], a: 2,
        why: '集中処理なら、サービス側での配慮に加えて、プライバシーのルールを 1 か所で徹底できます。' },
      { q: 'トレースをベンダー A からベンダー B に移します。アプリが Collector に OTLP で送っている場合、何を変える必要がありますか？', o: ['Collector のエクスポーターの設定', '各言語の SDK', 'すべてのサービスのコード', '一度送ったデータは何も変えられない'], a: 0,
        why: 'アプリが知っているのは Collector だけです。バックエンドの交換や追加はエクスポーターの変更で、移行中は両方に送ることもできます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> Python で小さな「コレクター」を書いてください。各レコードに順に適用するプロセッサ関数のリストです。<code>user.email</code> を削除するもの、<code>deployment.environment = "prod"</code> を加えるもの、レコードを 3 件ずつまとめるものを加えます。',
      hint: '各プロセッサはレコードのリストを受け取り、新しいリストを返します。for ループで順に動かし、バッチ処理はリストのリストを返せばよいでしょう。',
      solution: [
        'RECORDS = [{"name": "checkout", "user.email": "a@example.com"},',
        '           {"name": "cart"}, {"name": "pay", "user.email": "b@example.com"},',
        '           {"name": "search"}]',
        'def mask(rs):',
        '    return [{k: v for k, v in r.items() if k != "user.email"} for r in rs]',
        'def enrich(rs):',
        '    return [{**r, "deployment.environment": "prod"} for r in rs]',
        'def batch(rs, size=3):',
        '    return [rs[i:i + size] for i in range(0, len(rs), size)]',
        'data = RECORDS',
        'for proc in (mask, enrich):',
        '    data = proc(data)',
        'for b in batch(data):',
        '    print(len(b), b[0])'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-correlate': {
    quiz: [
      { q: 'エグザンプラーとは何ですか？', o: ['サンプルのダッシュボード', 'メトリクスのデータ点と一緒に保存された、実際のリクエストのトレース ID', 'その日の最初のログ行', 'アラートルールの例'], a: 1,
        why: 'エグザンプラーは集計されたメトリクスの点を、トレースとして開ける 1 つの具体的なリクエストに結びつけます。' },
      { q: '原因を最も速く見つけられるのは、ふつうどの順番ですか？', o: ['ログ → メトリクス → トレース', 'ログだけ', 'トレース → メトリクス → ログ', 'メトリクス → トレース → ログ'], a: 3,
        why: 'メトリクスは何かがおかしいことといつかを示し、トレースはどこかを示し、そのトレースのログがなぜかを説明します。' },
      { q: '同じ分のログ 6 行のうち、2 行が trace_id a3f9c2 を持っています。その 2 行だけを取り出せるのは何ですか？', o: ['SDK が各ログ行に書き込む trace_id フィールドで絞り込むこと', 'タイムスタンプで照合すること', 'すべての行を手で読むこと', 'ログレベルで並べ替えること'], a: 0,
        why: '負荷が高いとタイムスタンプは重なります。共有の trace_id なら正確です。' },
      { q: 'メトリクスではサービスを「checkout-svc」、トレースでは「checkout」と呼んでいます。何がまずいですか？', o: ['何も問題ない', 'トレースが遅くなる', 'シグナル間のつながりが切れ、グラフからそのトレースへ移れなくなる', 'メトリクスが捨てられる'], a: 2,
        why: '相関は service.name などの共通の属性に頼っています。できればセマンティック規約と SDK の設定で、一度で合意しておきましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> エグザンプラー付きの p99 系列、トレースの dict、ログのリストから、エグザンプラーのトレースで最も遅いスパンと、そのトレースのすべてのログ行を表示する <code>explain(minute)</code> を書いてください。',
      hint: 'その分のエグザンプラーを引き、そのトレース ID のスパンを引き、同じ ID でログを絞り込みます。',
      solution: [
        'EXEMPLARS = {3: "a3f9c2", 4: "b81d07"}',
        'TRACES = {"a3f9c2": [("checkout", 1650), ("inventory.reserve", 1580)],',
        '          "b81d07": [("checkout", 1720), ("inventory.reserve", 1660)]}',
        'LOGS = [("a3f9c2", "ERROR", "lock wait timeout, sku 8812"),',
        '        ("77be01", "INFO", "cart loaded"),',
        '        ("b81d07", "ERROR", "lock wait timeout, sku 8812")]',
        'def explain(minute):',
        '    tid = EXEMPLARS[minute]',
        '    name, ms = max(TRACES[tid][1:], key=lambda s: s[1])',
        '    print(minute, tid, name, ms)',
        '    for t, level, msg in LOGS:',
        '        if t == tid:',
        '            print("  ", level, msg)',
        'explain(3)',
        'explain(4)  # same cause twice: a pattern, not a one-off'
      ].join('\n'),
      lang: 'python'
    }
  }
});
