/* Observability track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * Numbers match the lesson data; prices are example prices. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'obv-burn-rate': {
    quiz: [
      { q: '30 日で 99.9% の SLO では、完全停止はどれだけ許されますか？', o: ['4.3 分', '7.2 時間', '43.2 分', '3 日'], a: 2,
        why: '30 × 24 × 60 = 43,200 分の 0.1% は 43.2 分です。' },
      { q: '99.9% の SLO でエラー率が 1.8% です。バーンレートはいくつで、30 日分のバジェットはあとどれくらいでなくなりますか？', o: ['18、約 40 時間', '1.8、約 17 日', '180、約 4 時間', '0.18、なくならない'], a: 0,
        why: 'バーンレート = 0.018 ÷ 0.001 = 18。バジェットは 720 h ÷ 18 = 40 h でなくなります。' },
      { q: 'バーンレート 14.4 が 1 時間続くと、30 日分のバジェットのどれだけを使いますか？', o: ['0.5%', '1%', '14.4%', '2%'], a: 3,
        why: '14.4 × 1 h ÷ 720 h = 0.02 = 2%。だから 1 時間で 14.4 は、速い消費でページするしきい値としてよく使われます。' },
      { q: 'なぜ各バーンレートのルールは短いウィンドウ（1 時間のルールなら 5 分など）も確認するのですか？', o: ['2 倍の頻度でページするため', '問題が直ったらすぐアラートが止まり、短いスパイクだけでは発報しないようにするため', '長いウィンドウは不正確だから', 'ストレージを節約するため'], a: 1,
        why: '両方のウィンドウがしきい値を超えることを条件にすると、精度を保ちつつ、エラー率が下がればすぐアラートが解除されます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 99.9% の SLO 向けに、<b>両方</b>のウィンドウのバーンが 14.4 以上のときだけ <code>"page"</code> を、それ以外は <code>"ok"</code> を返す <code>check(error_rate_1h, error_rate_5m)</code> を書いてください。本物の障害、短いスパイク、回復後で試しましょう。',
      hint: 'バーン = エラー率 ÷ 0.001。burn(1h) ≥ 14.4 かつ burn(5m) ≥ 14.4 のときだけページします。',
      solution: [
        'BUDGET = 1 - 0.999',
        'def burn(rate):',
        '    return rate / BUDGET',
        'def check(rate_1h, rate_5m, threshold=14.4):',
        '    if burn(rate_1h) >= threshold and burn(rate_5m) >= threshold:',
        '        return "page"',
        '    return "ok"',
        'print(check(0.018, 0.020))  # page: real incident',
        'print(check(0.004, 0.050))  # ok: short spike, 1 h burn only 4',
        'print(check(0.016, 0.0005)) # ok: fixed, 5 m window recovered'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-cardinality': {
    quiz: [
      { q: 'ラベル route（12 種類）、status（5）、region（3）を持つメトリクスは、時系列をいくつ持ちえますか？', o: ['180', '60', '20', '1,800'], a: 0,
        why: 'ラベルは掛け算です：12 × 5 × 3 = 180 通りで、それぞれが 1 本の系列です。' },
      { q: 'その 180 系列に、40 種類の値を持つ pod ラベルを足すといくつになりますか？', o: ['220', '1,800', '7,200', '72,000'], a: 2,
        why: '180 × 40 = 7,200 系列です。' },
      { q: '50,000 種類の値を持つ user_id はどこに置くべきですか？', o: ['メトリクスのラベルとして', 'トレースの属性と構造化ログに', 'メトリクス名の中に', 'どこにも置かない。決して記録しない'], a: 1,
        why: '上限のない ID はメトリクスの系列を爆発させます。トレースとログは各イベントを 1 回だけ保存するので、ユーザー単位の詳細はそこに置きます（個人データには注意して）。' },
      { q: 'Pod が 40 個しかなくても、なぜ pod ラベルは余計なコストになるのですか？', o: ['Pod は高いから', 'ならない', 'Pod が多くのデータを送るから', 'Pod 名はデプロイのたびに変わり、古い系列が終わって新しい系列が始まるから（チャーン）'], a: 3,
        why: '短命なラベル値は新しい系列を作り続けます。しばらくは古いものと新しいものの両方を保存し、料金を払います。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>「ラベルレビュー」関数を書いてください。ラベル → 異なる値の数の dict と系列数の上限を受け取り、系列の合計を表示し、上限を超えたら、外すと最も節約になるラベルを提案します。',
      hint: '合計 = すべての値の数の積。ラベルを外すと合計はその値の数で割られるので、値が最も多いラベルが最も節約になります。',
      solution: [
        'from math import prod',
        'def review(labels, limit=10_000):',
        '    total = prod(labels.values())',
        '    print("series:", total)',
        '    if total > limit:',
        '        worst = max(labels, key=labels.get)',
        '        print("remove", worst, "->", total // labels[worst])',
        'review({"route": 12, "status": 5, "region": 3})',
        'review({"route": 12, "status": 5, "region": 3, "user_id": 50_000})',
        '# series: 180 · series: 9000000, remove user_id -> 180'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-sampling': {
    quiz: [
      { q: 'ヘッドサンプリングで 10,000 トレースの 10% を残します。100 件のエラートレースのうち、いくつ残りますか？', o: ['100', '50', '0', '10'], a: 3,
        why: '判断は結果が分かる前に行われるので、エラーも同じ 10% の割合で残ります。約 10 件です。' },
      { q: 'テールサンプリングでエラー 100 件すべて、遅いトレース 200 件すべて、残り 9,700 件の 5% を残します。残るトレースはいくつですか？', o: ['300', '785', '1,000', '9,700'], a: 1,
        why: '100 + 200 + 0.05 × 9,700 = 100 + 200 + 485 = 785.' },
      { q: 'テールサンプリングでは、なぜ 1 つのトレースの全スパンが同じ Collector に届く必要があるのですか？', o: ['よりよく圧縮するため', 'そうしないと Collector がバックエンドと通信できないから', '判断にはトレース全体が必要で、ばらばらのスパンはまとめて判断できないから', 'ヘッドサンプリングでのみ必要'], a: 2,
        why: 'テールの判断は完成したトレースを見ます。トレース ID でルーティングし（たとえばロードバランシングエクスポーターで）、1 つの Collector が全体を見られるようにします。' },
      { q: 'ヘッドサンプリングの判断を下流のサービスに伝えるのは何ですか？', o: ['traceparent ヘッダーの sampled フラグ', '別の API 呼び出し', '共有のデータベース行', 'ログレベル'], a: 0,
        why: 'traceparent の最後のフィールド（01 = sampled）がリクエストと一緒に伝わるので、どのサービスも同じ選択をします。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> テールサンプリングをシミュレートしましょう。トレースを <code>(id, status, duration_ms)</code> として受け取り、エラーはすべて、2,000 ms を超えるトレースもすべて、残りは決定的に 5%（安定したハッシュで <code>hash(id) % 100 &lt; 5</code>）を残します。種類ごとに残した数を表示してください。',
      hint: 'Python 組み込みの hash() は文字列の値が実行ごとに変わります。安定した値には id に zlib.crc32 を使いましょう。',
      solution: [
        'import zlib',
        'def keep(trace):',
        '    tid, status, ms = trace',
        '    if status == "ERROR" or ms > 2000:',
        '        return True',
        '    return zlib.crc32(tid.encode()) % 100 < 5',
        'TRACES = [(f"t{i}", "ERROR" if i % 100 == 0 else "OK",',
        '           2500 if i % 50 == 1 else 120) for i in range(10_000)]',
        'kept = [t for t in TRACES if keep(t)]',
        'print(len(kept))',
        'print(sum(1 for t in kept if t[1] == "ERROR"))  # all 100 errors',
        'print(sum(1 for t in kept if t[2] > 2000))      # all 200 slow'
      ].join('\n'),
      lang: 'python'
    }
  }
});
