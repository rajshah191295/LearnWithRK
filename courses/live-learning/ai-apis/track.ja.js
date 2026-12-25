/* Building with AI APIs track: cheat sheet + mini project (rendered by renderResource in player.js).
 * `client` is a generic, provider-neutral stand-in, not a real SDK. Model tiers and prices are fictional
 * example prices per 1M tokens: small $0.25 in / $1.25 out, medium $3 / $15, large $15 / $75.
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'チャット呼び出し',
      rows: [
        ['メッセージ', 'ターンのリストで、各ターンに <code>role</code>（user / assistant）と <code>content</code> があります。毎回リスト全体を送ります'],
        ['システムプロンプト', '常に効く指示：役割、口調、ルール、出力形式。キャッシュできるよう内容を固定しておきます'],
        ['レスポンス', '<code>text</code>、<code>stop_reason</code>（end / max_tokens / tool_call）、<code>usage</code>（入力・出力トークン数）'],
        ['トークン', 'モデルが読み書きする単語の断片。入力と出力で単価が異なり、トークン単位で課金されます'],
        ['コンテキストウィンドウ', '入力＋出力が収まる必要があります。<code>max_tokens</code> が制限するのは出力で、入力ではありません'],
        ['温度（temperature）', '抽出や分類には低め（0–0.3）、アイデア出しや表現の幅には高めにします']
      ]
    },
    {
      h: 'キーと安全性',
      rows: [
        ['キーの置き場所', 'サーバー側の環境変数かシークレットストアへ。ブラウザのコード、モバイルアプリ、git には絶対に置きません'],
        ['バックエンドプロキシ', 'ブラウザは自社サーバーを呼び、サーバーがキーを付け、ユーザーと上限を確認します'],
        ['環境ごとに別のキー', 'dev / staging / prod でキーを分ければ、漏えいの影響が小さく、無効化も簡単です'],
        ['ローテーション', '停止せずにキーを入れ替える手順を用意し、漏えいしたら即座に無効化します'],
        ['利用額の上限', 'プロバイダーのアカウント単位と機能単位で、予算アラートと上限を設定します']
      ]
    },
    {
      h: 'パターン',
      rows: [
        ['ストリーミング', '届いたトークンから表示します。ユーザーが体感するのは最初のトークンまでの時間です'],
        ['構造化出力', 'JSON スキーマを指定し、パースして検証。エラーを添えて 1 回だけ再試行し、だめなら安全に失敗させます'],
        ['ツールのループ', 'モデルがツールを要求 → 自分のコードで実行 → 結果を返す → <code>end</code> まで繰り返し。ステップ数には必ず上限を設けます'],
        ['会話の状態', 'API はステートレスです。履歴はセッションごとに保存し、古いターンは削るか要約します'],
        ['リトライ', '429 と 5xx は指数バックオフ＋ジッターで再試行し、<code>retry-after</code> に従います。400 は再試行しません']
      ]
    },
    {
      h: 'コストと速度',
      rows: [
        ['1 リクエストのコスト', '<code>in_tokens × in_price + out_tokens × out_price</code>（価格は 1M トークンあたり）'],
        ['例', 'medium 層で入力 2,000 ＋ 出力 300 = 2,000 × $3/1M + 300 × $15/1M = $0.0105'],
        ['レイテンシ', '≈ 最初のトークンまでの時間 ＋ 出力トークン数 ÷ 毎秒トークン数。短い回答ほど速く返ります'],
        ['プロンプトキャッシュ', '変わらないプレフィックスを先頭に置きます。キャッシュ読み取りは通常入力の数分の一の料金です（条件はプロバイダーごとに異なります）'],
        ['バッチ処理', '急がない処理はバッチ API へ。安く、結果は数時間以内。結果は自分で付けた id で突き合わせます'],
        ['モデル選定', '評価に合格する最小のモデルを選び、難しいリクエストだけを大きいモデルへ振り分けます']
      ]
    },
    {
      h: '本番運用',
      rows: [
        ['すべての呼び出しを記録', 'リクエスト id、機能、モデル、トークン、レイテンシ、コスト、結果。個人データはそのまま残しません'],
        ['評価（eval）', '合格ラインを決めた実例の固定セット。プロンプトやモデルを変えるたびに実行します'],
        ['フォールバック', 'タイムアウト → 小さいモデル → 定型文か担当者へ。機能を止めるフィーチャーフラグも用意します'],
        ['ガード', '最大ステップ数、<code>max_tokens</code>、テナント別の上限、日次の予算アラート'],
        ['プライバシー', '送るデータを減らし、個人データをマスクし、契約上のリージョン・保存期間・学習利用の条件を把握します']
      ]
    }
  ],
  project: {
    title: '安全なサポート返信の下書きツール',
    intro: 'PaperKite のサポートチケットへの返信を下書きする小さなコマンドラインツールを作ります。偽のクライアントを使うのでアカウントなしで動きます。構造化 JSON を返し、個人データをマスクし、行儀よく再試行し、呼び出しごとのコストを記録するので、本番機能の骨組みがそろいます。',
    steps: [
      '<b>スターターを実行する。</b>決まった JSON とトークン数を返す <code>FakeClient</code> と、サンプルチケット 3 件が入っています。',
      '<b>まずマスクする。</b>呼び出しの前に、<code>re</code> でメールアドレスと電話番号を <code>[EMAIL]</code> と <code>[PHONE]</code> に置き換えます。',
      '<b>JSON を求める。</b><code>{"category", "priority", "reply"}</code> を返すよう指示するシステムプロンプトを書き、パースしてキーと許可された値を確認します。',
      '<b>修復は 1 回だけ。</b>パースや検証に失敗したらエラーを 1 回だけ返して直させ、再び失敗したら安全な「担当者が必要」の結果を返します。',
      '<b>行儀よく再試行する。</b>呼び出しを包み、<code>RateLimited</code> か <code>ServerError</code> のときだけ、最大 3 回、1 s・2 s・4 s のバックオフにジッターを加えて再試行します。',
      '<b>コストを記録する。</b>呼び出しごとに、チケット id、モデル、入力・出力トークン、レイテンシ、コスト（例の medium 価格 $3 / $15 per 1M）を記録します。',
      '<b>予算ガードを付ける。</b>実行全体のコストが決めた上限を超えたら、警告を表示して止めます。'
    ],
    starter: [
      'import json, random, re, time   # random, re, time: for your steps',
      '',
      'PRICE = {"medium": (3.00, 15.00)}   # example $ per 1M tokens: in, out',
      '',
      'class RateLimited(Exception): pass',
      'class ServerError(Exception): pass',
      '',
      'class Usage:',
      '    def __init__(self, i, o):',
      '        self.input_tokens, self.output_tokens = i, o',
      '',
      'class Resp:',
      '    def __init__(self, text, i, o):',
      '        self.text, self.stop_reason = text, "end"',
      '        self.usage = Usage(i, o)',
      '',
      'class FakeClient:',
      '    """A generic stand-in for any chat API, not a real SDK."""',
      '    calls = 0',
      '    def chat(self, model, system, messages, temperature=0, max_tokens=300):',
      '        FakeClient.calls += 1',
      '        if FakeClient.calls % 4 == 0:      # every 4th call is rate-limited',
      '            raise RateLimited("429")',
      '        body = {"category": "billing", "priority": "normal",',
      '                "reply": "Thank you. We will check your invoice today."}',
      '        n_in = sum(len(m["content"]) for m in messages) // 4 + len(system) // 4',
      '        return Resp(json.dumps(body), n_in, 40)',
      '',
      'TICKETS = [',
      '    ("T-101", "I was charged twice. Mail me at ken@example.com"),',
      '    ("T-102", "Login fails after the update. Call 03-1234-5678"),',
      '    ("T-103", "How do I export my data to CSV?"),',
      ']',
      '',
      'client = FakeClient()',
      'for tid, text in TICKETS:',
      '    resp = client.chat("medium", "You draft support replies.",',
      '                       [{"role": "user", "content": text}])',
      '    print(tid, resp.text, resp.usage.input_tokens, resp.usage.output_tokens)'
    ].join('\n'),
    done: [
      'クライアントに送るメッセージに、メールアドレスや電話番号が一切含まれない',
      'すべての結果に category・priority・reply がある、または「担当者が必要」と記されている',
      'RateLimited エラーは待ち時間を延ばしながら最大 3 回再試行され、400 系のエラーは再試行されない',
      '呼び出しごとに、トークン・レイテンシ・ドル建てコストのログが 1 行出る',
      '予算の上限に達すると警告を出して実行が止まる'
    ],
    stretch: [
      'ツール <code>lookup_invoice(ticket_id)</code> と、最大 4 ステップのツール呼び出しループを追加する',
      '期待するカテゴリ付きのチケット 10 件で小さな評価セットを作り、合格率を表示する',
      '短い「どうすれば」系のチケットを small モデルへ振り分け、総コストを比べる'
    ]
  }
};
