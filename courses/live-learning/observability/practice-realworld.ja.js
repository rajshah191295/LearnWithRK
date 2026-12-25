/* Observability track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons (realworld.js).
 * Numbers match the lesson data; prices are example prices. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'obv-incident': {
    quiz: [
      { q: 'セールは 21:00 に始まり、アラートは 21:03 に鳴り、エラーは 21:22 に正常に戻りました。検知までの時間と復旧までの時間は？', o: ['3 分と 19 分', '3 分と 22 分', '22 分と 3 分', '5 分と 22 分'], a: 1,
        why: 'どちらも影響の開始（21:00）から測ります。21:03 に検知で 3 分、21:22 に復旧で 22 分です。' },
      { q: 'チェックアウトの半分がクーポンを使います。クーポンありは 18%、それ以外は 0.4% が失敗します。全体のエラー率は？', o: ['4.6%', '18.4%', '0.4%', '9.2%'], a: 3,
        why: '0.5 × 18% + 0.5 × 0.4% = 9% + 0.2% = 9.2%。0.1% のバジェットに対して、バーンレートは 92 です。' },
      { q: '原因はクーポン DB のコネクションプールが満杯なことです。最初にすべきことは？', o: ['緩和：クーポンの併用をオフにして負荷を減らす', '誰がプールサイズを変えたか探す', 'ポストモーテムを書く', 'セール後にトラフィックが減るのを待つ'], a: 0,
        why: 'まずユーザーへの影響を止めます（フラグをオフ、ロールバック、スケール）。根本原因と教訓は、ユーザーが安全になってからです。' },
      { q: 'ポストモーテムが「ブレームレス」であるとはどういうことですか？', o: ['誰も書き残さない', '管理職だけが参加する', '人を罰するのではなく、仕組みと状況に焦点を当てる', '対応項目を省く'], a: 2,
        why: '責められないと分かれば人は事実を率直に話し、より良い対策（テスト、アラート、上限、ランブック）につながります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 障害タイムラインのヘルパーを書いてください。開始からの経過として <code>(minute, text)</code> のイベントを受け取り、それぞれを JST の時刻（開始 21:00）で表示し、検知までの時間（最初のアラートのイベント）と復旧までの時間（最後のイベント）を表示します。',
      hint: 'datetime と timedelta(minutes=m) を使います。アラートのイベントには "alert" のような検索できる言葉で印を付けましょう。',
      solution: [
        'from datetime import datetime, timedelta',
        'START = datetime(2026, 11, 27, 21, 0)  # JST',
        'EVENTS = [(0, "sale starts"), (3, "alert: fast burn"),',
        '          (11, "trace: coupon.validate timeout"),',
        '          (18, "flag off"), (22, "recovered")]',
        'for m, text in EVENTS:',
        '    print((START + timedelta(minutes=m)).strftime("%H:%M"), text)',
        'detect = next(m for m, t in EVENTS if t.startswith("alert"))',
        'recover = EVENTS[-1][0]',
        'print("detect", detect, "min, recover", recover, "min")'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-rollout': {
    quiz: [
      { q: '12 台のサーバーにログがあり、アラートメールが 1 日 300 通のお客様にとって、最初の一歩として最善なのは？', o: ['いちばん人気のオブザーバビリティツールを買う', '40 のサービスすべてを一度に計装する', '最も大事な少数のユーザージャーニーを選び、そこから始める', 'アラートをすべて削除する'], a: 2,
        why: 'ジャーニーが優先順位と SLO の目標を与えます。ツールや全体のカバーは後からで、全部から始めると力が分散します。' },
      { q: 'ログの UTC 時刻が 12:00:05Z です。日本標準時では何時ですか？', o: ['21:00:05', '12:00:05', '03:00:05', '20:00:05'], a: 0,
        why: 'JST は一年中 UTC+9 です（日本には夏時間がありません）：12:00 + 9 h = 21:00。' },
      { q: 'アラートが 1 日 300 通から 18 通になりました。ノイズは何パーセント減りましたか？', o: ['18%', '82%', '6%', '94%'], a: 3,
        why: '1 − 18 ÷ 300 = 0.94、つまりアラートは 94% 減りました。' },
      { q: 'お客様のログにある個人データについて、妥当な考え方はどれですか？', o: ['何でもログに残す。ストレージは安い', '電話番号などの個人データはマスクするか削除し、APPI のガイダンスとお客様のポリシーを確認する', '個人データのルールはデータベースにしか適用されない', 'ディスクを暗号化すれば何でもログに残せる'], a: 1,
        why: '発生元か Collector で最小化とマスクを行い、要件は公式のガイダンスとお客様に確認します。これは一般的な教育であり、法的な助言ではありません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> フェーズ計画のチェッカーを書いてください。フェーズ <code>(name, start_week, end_week)</code> を受け取り、すき間や重なりがないことを確かめ、合計の週数と、指定した週に進行中のフェーズを表示します。',
      hint: '各フェーズは前のフェーズが終わった週に始まる必要があります。進行中のフェーズは start ≤ week &lt; end で探します。',
      solution: [
        'PHASES = [("assess", 0, 2), ("instrument 3 journeys", 2, 8),',
        '          ("SLOs + burn alerts", 8, 12), ("runbooks + on-call", 12, 16)]',
        'for prev, cur in zip(PHASES, PHASES[1:]):',
        '    assert cur[1] == prev[2], f"gap or overlap before {cur[0]}"',
        'print("total weeks:", PHASES[-1][2] - PHASES[0][1])  # 16',
        'def active(week):',
        '    return next(n for n, s, e in PHASES if s <= week < e)',
        'print(active(5), "|", active(10))'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-cost': {
    quiz: [
      { q: '月 $8,100 の請求のうち、ログが $6,000 です。おおよそどれくらいの割合ですか？', o: ['74%', '50%', '26%', '90%'], a: 0,
        why: '6,000 ÷ 8,100 ≈ 0.74。いちばん大きな項目から始めましょう。' },
      { q: 'DEBUG 行は 12,000 GB のログの 40% で、例の価格は 1 GB あたり $0.50 です。オフにするといくら節約できますか？', o: ['$600', '$4,800', '$2,400', '$6,000'], a: 2,
        why: '40% × 12,000 GB = 4,800 GB、× $0.50 = 月 $2,400。' },
      { q: '最も危険な削減はどれですか？', o: ['本番の DEBUG ログをやめる', 'エラートレースをサンプリングで捨てる', 'アクセスログをアーカイブ層に移す', 'メトリクスから pod ラベルを外す'], a: 1,
        why: 'エラートレースはまさに障害中に必要なものです。エラーは 100% 残し、代わりに退屈な量を減らしましょう。' },
      { q: '請求が $8,100 から $2,730 に下がりました。削減率は？', o: ['約 34%', '約 50%', '約 73%', '約 66%'], a: 3,
        why: '1 − 2,730 ÷ 8,100 ≈ 0.66、つまり約 3 分の 2 の削減です。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 小さな「もしも」計算機を作りましょう。例の価格を使う <code>bill()</code> 関数と、アクション（入力を変える関数）のリストです。1 つずつ適用し、それぞれの節約額を表示します。',
      hint: '入力は dict に入れます。各アクションは新しい dict を返し、前後の請求額を計算します。',
      solution: [
        'PRICES = {"log_gb": 0.50, "archive_gb": 0.03, "series": 0.003, "span_gb": 0.30}',
        'def bill(x):',
        '    return round(sum(x[k] * PRICES[k] for k in PRICES))',
        'state = {"log_gb": 12_000, "archive_gb": 0, "series": 400_000, "span_gb": 3_000}',
        'ACTIONS = [("drop DEBUG", lambda x: {**x, "log_gb": x["log_gb"] * 0.6}),',
        '           ("archive access logs", lambda x: {**x, "log_gb": x["log_gb"] - 3000, "archive_gb": 3000}),',
        '           ("remove pod label", lambda x: {**x, "series": 150_000}),',
        '           ("tail sampling", lambda x: {**x, "span_gb": x["span_gb"] * 0.1})]',
        'print("before", bill(state))  # 8100',
        'for name, act in ACTIONS:',
        '    new = act(state)',
        '    print(name, bill(state) - bill(new))',
        '    state = new',
        'print("after", bill(state))  # 2730'
      ].join('\n'),
      lang: 'python'
    }
  }
});
