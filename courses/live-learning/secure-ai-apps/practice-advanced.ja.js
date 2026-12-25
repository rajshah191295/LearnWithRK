/* Secure Coding for AI Apps track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Prices are fictional example prices. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tool-least-privilege': {
    quiz: [
      { q: 'エージェントが refund(order=9001) を提案しました。注文 9001 の持ち主は u-552、セッションのユーザーは u-208 です。どうなるべき？', o: ['返金する。モデルが決めたのだから', 'モデルにもう一度確認させる', 'セッションのユーザーが注文の持ち主ではないので、コードで拒否する', '人の承認に回す'], a: 2,
        why: '所有者はセッションの身元を使ってコードで確認する絶対のルールです。承認キューは、許可されているがリスクのある操作のためのもので、そもそも許されない依頼のためのものではありません。' },
      { q: '自動処理の上限が ¥5,000 のとき、本人の注文の ¥12,000 の返金はどうなる？', o: ['スタッフの承認を待つ', 'すぐに返金される', '拒否される', '3 回の返金に分割される'], a: 0,
        why: '本人の注文なので許可されますが、上限を超えるので人の承認が必要です。上限を避けるための分割こそ、1 日の合計上限でも捕まえるべきものです。' },
      { q: 'get_my_orders が user_id 引数を受け取らないほうがよいのはなぜ？', o: ['API が速くなるから', 'モデルは数値を扱えないから', 'トークンのコストが減るから', '他人の注文を読むようモデルに指示させないため。ツールはユーザーをセッションから読む'], a: 3,
        why: 'モデルが ID を渡すなら、インジェクションはどんな ID でも渡せます。身元をセッションから取れば、その選択肢をモデルから取り上げられます。' },
      { q: 'ショップエージェントの「過剰なエージェンシー」を最も減らす変更は？', o: ['「ツールは慎重に使うこと」と書いたシステムプロンプト', 'send_email や delete_account など、不要なツールを外す', 'より大きなモデルを使う', '呼び出しをログに残すが、すべて許可する'], a: 1,
        why: '存在しないツールは悪用できません。プロンプトはモデルが無視しうる助言で、ログは後から教えてくれるだけです。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>run_tool</code> に<b>1 日の合計</b>を加えてください。ユーザーごとの自動返金は 1 日合計 ¥10,000 まで、それを超える分は人の承認に回します。¥4,000 の返金 3 回が「完了、完了、保留」になることを示してください。',
      hint: 'ユーザーごとに今日の自動返金の合計を dict で持ちます。返金の前に「合計 + 金額 &gt; DAILY_AUTO」を確認します。',
      solution: [
        'AUTO_LIMIT, DAILY_AUTO = 5000, 10000',
        'refunded_today = {}',
        '',
        'def refund(user, amount):',
        '    total = refunded_today.get(user, 0)',
        '    if amount > AUTO_LIMIT or total + amount > DAILY_AUTO:',
        '        return "pending: human approval"',
        '    refunded_today[user] = total + amount',
        '    return f"refunded ¥{amount:,}"',
        '',
        'for _ in range(3):',
        '    print(refund("u-208", 4000))',
        '# refunded ¥4,000 / refunded ¥4,000 / pending: human approval'
      ].join('\n'),
      lang: 'python'
    }
  },
  'rag-access-control': {
    quiz: [
      { q: '絞り込みなしでは、Kenji への上位 3 件は d2、d1、d5 でした。別の顧客のものは何件？', o: ['0', '1', '3', '2'], a: 3,
        why: 'd2（Hoshi の価格条件）と d5（Hoshi の割引リスト）は Hoshi Foods のチャンクです。Kaede のものは d1 だけでした。' },
      { q: 'システムプロンプトの「Kaede の文書だけを使うこと」では足りないのはなぜ？', o: ['禁止されたテキストがすでにプロンプトにあり、インジェクションやミスで明かされうるから', 'モデルはシステムプロンプトを完全に無視するから', '文が長すぎるから', '検索が遅くなるから'], a: 0,
        why: 'アクセス制御は、テキストがモデルに届く前に行う必要があります。いったんコンテキストに入ったら、繰り返されるのを確実に止める方法はありません。' },
      { q: '後絞り込みでは d1 しか残りませんでした。前絞り込みでは何が返る？', o: ['d2, d1, d5', 'd1, d3, d4', 'd1, d4, d6', 'd1 のみ'], a: 2,
        why: '前絞り込みは先に禁止チャンクを除き、その後で順位を付けます: d1（0.88）、d4（0.79）、d6（0.72）。Kenji は人事ではないので d3 は除かれます。' },
      { q: 'テナントのラベルがない PDF がアップロードされました。取り込みパイプラインはどうすべき？', o: ['全員向けに索引に入れる', '最初のテナントの下に入れる', 'どのテナントのものかモデルに聞く', 'ラベルが付くまで索引に入れない（フェイルクローズ）'], a: 3,
        why: 'フェイルクローズ: ラベルのないデータは検索に出しません。推測したり全員に共有したりすることが、テナントをまたぐ漏えいの原因です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>search(query_scores, user, k)</code> を書いてください。テナントと対象者でチャンクを前絞り込みし、スコアで順位を付け、上位 k 件の ID を返します。テナントのないチャンクは決して返してはいけません。',
      hint: 'テナントがないときに False を返す関数で先に絞り込み、その後スコアで並べます。',
      solution: [
        'CHUNKS = [  # id, tenant, audience, score',
        '    ("c1", "kaede", "all", 0.90), ("c2", None, "all", 0.95),',
        '    ("c3", "hoshi", "all", 0.93), ("c4", "kaede", "hr", 0.80),',
        '    ("c5", "kaede", "all", 0.70)]',
        '',
        'def allowed(c, user):',
        '    tenant, audience = c[1], c[2]',
        '    return tenant is not None and tenant == user["tenant"] \\',
        '        and audience in user["roles"]',
        '',
        'def search(chunks, user, k):',
        '    ok = [c for c in chunks if allowed(c, user)]',
        '    return [c[0] for c in sorted(ok, key=lambda c: -c[3])[:k]]',
        '',
        'print(search(CHUNKS, {"tenant": "kaede", "roles": {"all"}}, 3))',
        '# [\'c1\', \'c5\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'cost-limits': {
    quiz: [
      { q: '例の価格が入力 100 万トークンあたり $2、出力 100 万トークンあたり $8 のとき、入力 100,000・出力 4,000 トークンのリクエスト 1 件はいくら？', o: ['$0.20', '$0.232', '$2.32', '$0.032'], a: 1,
        why: '0.1M × $2 = $0.20 と 0.004M × $8 = $0.032、合計 $0.232 です。' },
      { q: '入力 8,000・出力 800 トークンの上限で、1 日 200,000 トークンの予算ならフルサイズのリクエストは何回？', o: ['25', '20', '22', '23'], a: 2,
        why: 'フルサイズの 1 回は 8,800 トークン。200,000 ÷ 8,800 = 22.7 なので 22 回まで。23 回目で予算を超えます。' },
      { q: '毎分 20 リクエストのレート制限に加えて、サイズの上限が必要なのはなぜ？', o: ['レート制限はトークンではなくリクエストを数えるので、巨大なプロンプト数件でも大きなコストになる', 'チャット API ではレート制限が効かないから', 'サイズの上限で回答が正確になるから', '必要ない'], a: 0,
        why: 'コストはトークンに比例します。サイズの上限がなければ、毎分 20 件の巨大なリクエストでも大きな請求になります。' },
      { q: 'エージェントが 1 つのタスクで検索ツールをループで呼び続けます。止めるのはどの制御？', o: ['より長いシステムプロンプト', 'より大きなモデル', 'IP ごとのレート制限', '1 タスクあたりのツールのステップ数の上限と時間制限'], a: 3,
        why: 'ループの上限は、決まったステップ数や秒数でタスクを終わらせ、分かりやすいメッセージを返します。プロンプトではモデルが止まる保証はできません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 小さな <code>TokenBucket</code> クラスを書いてください。容量 20、毎分 20 補充。<code>allow(now)</code> はトークンを 1 つ取って True を返し、空なら False を返します。同じ瞬間の 25 回の呼び出しが True 20 回、False 5 回になることを示してください。',
      hint: 'トークン数と最後に補充した時刻を持ちます。呼び出しごとに（経過秒数 × 毎秒の補充量）を足し、容量で頭打ちにしてから 1 つ取ります。',
      solution: [
        'class TokenBucket:',
        '    def __init__(self, capacity=20, per_minute=20):',
        '        self.cap, self.rate = capacity, per_minute / 60',
        '        self.tokens, self.last = capacity, 0.0',
        '',
        '    def allow(self, now):',
        '        self.tokens = min(self.cap, self.tokens + (now - self.last) * self.rate)',
        '        self.last = now',
        '        if self.tokens >= 1:',
        '            self.tokens -= 1',
        '            return True',
        '        return False            # caller replies HTTP 429',
        '',
        'b = TokenBucket()',
        'res = [b.allow(0.0) for _ in range(25)]',
        'print(res.count(True), res.count(False))   # 20 5'
      ].join('\n'),
      lang: 'python'
    }
  }
});
