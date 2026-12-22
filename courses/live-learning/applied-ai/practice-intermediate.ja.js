/* Applied AI track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'demand-forecasting': {
    quiz: [
      { q: '手法を比較する前に、レッスンで直近 4 週を隠すのはなぜですか？', o: ['グラフを短くするため', '各手法を、一度も見ていない週、つまり本当の未来のような週で評価するため', '直近の週は常に間違っているから', 'MAPE は 4 つの値でしか機能しないから'], a: 1,
        why: '当てはめに使ったデータで手法を評価すると、未来に対してどれだけ外れるかが見えなくなります。直近の週をまとめて取り分けることが、公正なテストになります。' },
      { q: 'ある週の販売数は 250 パック、予測は 240 でした。その週の絶対パーセント誤差はいくつですか？', o: ['10%', '2.5%', '4%', '0.4%'], a: 2,
        why: '|250 − 240| ÷ 250 = 0.04 = 4%。MAPE は、すべてのテスト週におけるこの値の平均です。' },
      { q: 'ここで移動平均の予測がうまくいかないのはなぜですか？', o: ['横ばいなので、上昇トレンドも給料日のスパイクも捉えられないから', '使う週の数が多すぎるから', '常にゼロを予測するから', '12 週では計算できないから'], a: 0,
        why: '直近 4 週の平均は 1 つの数値の繰り返しなので、増加にも 4 週のサイクルにも追従できません。' },
      { q: '予測は 305.4、安全在庫は 11.2、手持ち在庫は 40 パックです。FreshCo は何パック発注すべきですか？', o: ['305', '265', '357', '277'], a: 3,
        why: '305.4 + 11.2 − 40 = 276.6。端数で目標を下回らないよう、切り上げて 277。' }
    ],
    tryit: {
      task: '<code>backtest(sales, stock)</code> を書いてください。<code>(short, left_over)</code>、つまり在庫切れで売れなかったパック数と、売れ残ったパック数を返します。レッスンの 4 つのテスト週で、従来のルール（在庫 = 先週の売上）と予測 + 安全在庫を比較してください。<code>(66, 48)</code> と <code>(0, 26)</code> になるはずです。',
      hint: '各週について、不足は <code>max(0, sold - stock)</code>、売れ残りは <code>max(0, stock - sold)</code> です。テスト週における従来のルールの在庫は、第 12〜15 週の売上を 1 週ずらしたもの、つまり <code>sales[11:15]</code> です。',
      solution: [
        'import numpy as np',
        '',
        'def backtest(sold, stock):',
        '    sold, stock = np.array(sold), np.array(stock)',
        '    short = np.maximum(0, sold - stock).sum()',
        '    left = np.maximum(0, stock - sold).sum()',
        '    return int(short), int(left)',
        '',
        'sales = [234, 189, 188, 218, 245, 222, 202, 242,',
        '         276, 231, 223, 265, 287, 259, 239, 283]',
        'test = sales[12:]',
        'old = sales[11:15]                    # last week’s sales',
        'new = [297, 260, 250, 287]            # ceil(pred + 11.2)',
        'print(backtest(test, old))            # (66, 48)',
        'print(backtest(test, new))            # (0, 26)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'document-ai': {
    quiz: [
      { q: 'OCR はパイプラインに何を渡しますか？', o: ['完成したデータベースレコード', '取引先の銀行口座情報', '単語、ページ上の位置、それぞれの信頼度', '請求書を支払うかどうかの判断'], a: 2,
        why: 'OCR はピクセルを、位置の枠と信頼度付きのテキストに変換します。その単語を名前付きの項目に割り当てるのは別のステップです。' },
      { q: '合計金額が信頼度 0.62 で読み取られ、しきい値は 0.90 です。どうなりますか？', o: ['人間のレビュー担当者に回される', 'そのまま保存される', '請求書全体が削除される', 'しきい値が自動的に下げられる'], a: 0,
        why: 'しきい値を下回る項目は人に回されます。担当者はその部分の切り抜きだけを見て修正します。' },
      { q: 'モデルがすでに信頼度を出しているのに、なぜ「小計 + 税 = 合計」というルールを加えるのですか？', o: ['ルールで OCR が速くなるから', 'モデルは自信満々で間違えることがあり、ルールは辻褄の合わない数値を捕まえられるから', 'ルールがあれば OCR が不要になるから', '信頼度スコアは常に 1.0 だから'], a: 1,
        why: '信頼度は 1 つの項目についての値です。項目をまたぐルールは文書全体の整合性を確認し、読み取りミス（や紙そのものの誤り）を見つけます。' },
      { q: 'このパイプラインのビジネス価値を最もよく示す数値はどれですか？', o: ['スキャン画像のサイズ', 'OCR で読み取った単語数', 'モデルのパラメータ数', 'ストレートスルー率と削減できた人の作業時間'], a: 3,
        why: '価値は成果で測ります。人の手を介さずに処理できた請求書の割合と、月 120 時間から 6 時間に減った手作業です。' }
    ],
    tryit: {
      task: '<code>route(fields, threshold)</code> を書いてください。<code>fields</code> は項目名を <code>(value, confidence)</code> に対応付け、さらに <code>"lines"</code> として <code>(qty, price)</code> のリストを持ちます。人がレビューすべき項目名のリストを返します。対象は信頼度が低い項目、またはルール <code>subtotal + tax == total</code> を満たさない項目です。浮動小数点の思わぬ誤差を避けるため、<b>セント単位</b>で計算します。レッスンの請求書では <code>["total"]</code> が返るはずです。',
      hint: '金額は <code>round(x * 100)</code> で変換します。<code>conf &lt; threshold</code> の項目名を集め、合計のルールを満たさず、まだリストにない場合は <code>"total"</code> を追加します。',
      solution: [
        'def cents(x):',
        '    return round(x * 100)',
        '',
        'def route(f, threshold=0.90):',
        '    review = [k for k, (v, c) in f.items() if c < threshold]',
        '    sub, tax, tot = (cents(f[k][0]) for k in ("subtotal", "tax", "total"))',
        '    lines = sum(q * cents(p) for q, p in f["lines"][0])',
        '    if lines != sub and "subtotal" not in review:',
        '        review.append("subtotal")',
        '    if sub + tax != tot and "total" not in review:',
        '        review.append("total")',
        '    return review',
        '',
        'invoice = {',
        '    "vendor": ("Maple Office Co.", 0.98),',
        '    "lines": ([(12, 45.0), (4, 120.0), (3, 45.0)], 0.97),',
        '    "subtotal": (1155.00, 0.95),',
        '    "tax": (115.50, 0.94),',
        '    "total": (1210.50, 0.62),',
        '}',
        'print(route(invoice))        # [\'total\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'support-assistant': {
    quiz: [
      { q: 'アシスタントが検索したヘルプ記事<b>だけ</b>に基づいて回答するのはなぜですか？', o: ['運用コストが安いから', 'すべての記述が実際のポリシーに根拠を持ち、引用元で確認できるようにするため', 'モデルが自由な文章を書けないから', '回答を長くするため'], a: 1,
        why: '根拠がないと、モデルは締め切り時刻や価格、返金ルールをでっち上げることがあります。引用があれば、担当者やチェック処理が各文を検証できます。' },
      { q: '意図の信頼度が 0.96、最上位の記事のスコアが 0.92 です。<code>min()</code> を使うと、信頼度はいくつですか？', o: ['0.92', '0.96', '0.94', '1.88'], a: 0,
        why: '回答の信頼性は最も弱い部分で決まるため、レッスンでは最小値の 0.92 を採ります。' },
      { q: 'あるチケットは信頼度 0.90 ですが、緊急度が<b>高</b>です。レッスンのルールでは、どこに回されますか？', o: ['0.90 ≥ 0.85 なので自動送信される', '返信なしでクローズされる', '下書きを用意したうえで、担当者に回される', '書き直しのために顧客に戻される'], a: 2,
        why: '自動送信には、十分な信頼度と、緊急度が高くないことの両方が必要です。緊急の案件には必ず人が対応します。' },
      { q: '8 件中 5 件のチケットが自動送信されましたが、1 人の顧客がチケットを再オープンしました。自己解決率（deflection rate）はいくつですか？', o: ['62.5%', '100%', '37.5%', '50%'], a: 3,
        why: '担当者なしで解決し、<b>かつ</b>再オープンされなかったチケットだけを数えます。4 / 8 = 50% です。' }
    ],
    tryit: {
      task: '<code>p_intent</code>、<code>top_score</code>、<code>grounded</code>、<code>urgency</code> を持つ dict から <code>"auto"</code> または <code>"agent"</code> を返す <code>route(ticket, threshold=0.85)</code> を書いてください。次に、<code>"auto"</code> に振り分けられ、再オープンされなかったチケットを数える <code>deflection(tickets)</code> を書きます。自分で作ったいくつかのチケットで試してみましょう。',
      hint: '根拠がある場合、信頼度は <code>min(p_intent, top_score)</code>、ない場合は 0 です。信頼度 ≥ しきい値で、緊急度が <code>"high"</code> でないときだけ自動送信します。',
      solution: [
        'def route(t, threshold=0.85):',
        '    conf = min(t["p_intent"], t["top_score"]) if t["grounded"] else 0.0',
        '    if conf >= threshold and t["urgency"] != "high":',
        '        return "auto"',
        '    return "agent"',
        '',
        'def deflection(tickets):',
        '    solved = [t for t in tickets',
        '              if route(t) == "auto" and not t["reopened"]]',
        '    return len(solved) / len(tickets)',
        '',
        'tickets = [',
        '    dict(p_intent=.96, top_score=.92, grounded=True, urgency="medium", reopened=False),',
        '    dict(p_intent=.95, top_score=.90, grounded=True, urgency="high", reopened=False),',
        '    dict(p_intent=.71, top_score=.80, grounded=True, urgency="low", reopened=False),',
        '    dict(p_intent=.93, top_score=.88, grounded=True, urgency="low", reopened=True),',
        ']',
        'print([route(t) for t in tickets])   # auto, agent, agent, auto',
        'print(deflection(tickets))           # 0.25'
      ].join('\n'),
      lang: 'python'
    }
  }
});
