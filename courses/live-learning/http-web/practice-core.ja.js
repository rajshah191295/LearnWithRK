/* HTTP & Web Basics track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Numbers match the lessons' data. People, companies and figures are fictional examples; domains use .example. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'url-anatomy': {
    quiz: [
      { q: 'https://books.sakura.example:8443/search?q=kanji&page=2#reviews のうち、サーバーが決して受け取らない部分はどれですか？', o: ['クエリ ?q=kanji&page=2', 'ポート :8443', 'パス /search', 'フラグメント #reviews'], a: 3,
        why: 'フラグメントはブラウザだけが扱います（id="reviews" までスクロール）。パスとクエリはリクエスト行に、ホストとポートは Host ヘッダーに入ります。' },
      { q: 'URL が https:// で始まり、ポートが書かれていません。ブラウザはどのポートに接続しますか？', o: ['443', '80', '8080', '8443'], a: 0,
        why: 'スキームごとにデフォルトのポートがあります。https は 443、http は 80 です。:8443 のように違うときだけポートを書きます。' },
      { q: '同じオリジンになる URL の組はどれですか？', o: ['http://books.sakura.example と https://books.sakura.example', 'https://books.sakura.example/a と https://books.sakura.example/b?x=1', 'https://books.sakura.example と https://shop.sakura.example', 'https://books.sakura.example と https://books.sakura.example:8443'], a: 1,
        why: 'オリジンはスキーム + ホスト + ポートです。パスとクエリは含まれないので、/a と /b?x=1 は同じオリジンです。スキーム、サブドメイン、ポートのどれかが違えば別のオリジンになります。' },
      { q: '検索ボックスがクエリで「日本」という語を送ります。リクエストには何が入りますか？', o: ['入力したとおりの q=日本', 'q=%E6%97%A5%E6%9C%AC', 'q=nihon', '何も送られない：非 ASCII は使えない'], a: 1,
        why: '許可された ASCII 以外の文字は、UTF-8 のバイトを %XX の形で送ります。日と本はそれぞれ 3 バイトなので、%XX が 6 組になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> サポートチケットに、あるリンクが「違うページを開く」とあります：<code>https://books.sakura.example/search?q=rock&roll&page=2</code>。これを部分に分け、サーバーが実際にクエリとして何を受け取るかを説明し、正しいリンクを書いてください。',
      hint: '& で区切った後、サーバーに見える key=value の組を数えましょう。「rock&roll」の中の & は何をしますか？ どの文字をパーセントエンコードすべきですか？',
      solution: [
        '# 部分: https:// | books.sakura.example | /search',
        '#        | ?q=rock&roll&page=2',
        '# サーバーが読むのは 3 組: q=rock, roll (値なし), page=2',
        '# "rock&roll" の & は %26 にエンコードする:',
        "$ curl -sG 'https://books.sakura.example/search' \\",
        "    --data-urlencode 'q=rock&roll' -d page=2 -v",
        '> GET /search?q=rock%26roll&page=2 HTTP/2'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'dns-lookup': {
    quiz: [
      { q: 'レッスンでは、リゾルバーはルート、.example の TLD サーバー、権威サーバーの順に問い合わせました。ルートサーバーは何を返しましたか？', o: ['IP アドレス 203.0.113.42', '.example の TLD サーバーへの紹介（リフェラル）', '名前を知らないのでエラー', 'TTL だけ'], a: 1,
        why: 'ルートサーバーはレコードを持っていません。「.example のネームサーバーに聞いてください」という紹介で答えます。各段階が答えに一歩ずつ近づけます。' },
      { q: '最初の検索は 83 ms かかりました。同じリゾルバーを使う 2 人目が 8 ms で答えを得られたのはなぜですか？', o: ['権威サーバーが 2 回目は速く答えた', 'ブラウザが先読みしていた', 'リゾルバーが答えを TTL の 300 秒間キャッシュしていたので、ルート、TLD、権威サーバーを飛ばせた', 'DNS は 2 回目に速いプロトコルを使う'], a: 2,
        why: 'リゾルバーにキャッシュされた答えがあれば、残るのはリゾルバーまでの往復（8 ms）だけです。キャッシュはレコードの TTL の間だけ続きます。' },
      { q: '来週 books.sakura.example を新しいサーバーに移します。A レコードの TTL は 86,400 秒（1 日）です。まず何をすべきですか？', o: ['何もしない：DNS の変更はすぐ反映される', 'レコードを削除してから新しいものを追加する', 'レコードを CNAME に変える', '今のうちに TTL を下げておき（例：300 秒）、切り替え時にキャッシュがすぐ切れるようにする'], a: 3,
        why: 'キャッシュは古い答えを最大で TTL の間保持します。移行の少なくとも「古い TTL 1 回分」前に下げておけば、切り替えは 1 日ではなく数分で広がります。' },
      { q: 'sakura.example 宛てのメールをどこへ届けるかを示すレコードタイプはどれですか？', o: ['MX', 'A', 'CNAME', 'TXT'], a: 0,
        why: 'MX レコードはメールサーバーを（優先度付きで）示します。TXT は SPF などのメールのルールのために併用されることが多いですが、配送先は MX で決まります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> あるオフィスのユーザーが books.sakura.example が「落ちている」と言いますが、自宅からは見られます。DNS の問題かサーバーの問題かを見分けるために実行するコマンドを書いてください。',
      hint: '異なるリゾルバーの答えを比べ、TTL を確認し、正しい名前を送りながら IP で直接サーバーにつないでみましょう。',
      solution: [
        '# 1. オフィスのリゾルバーは何と答える?',
        '$ dig books.sakura.example',
        '# 2. 別のリゾルバーと権威サーバーに聞く',
        '$ dig @192.0.2.53 books.sakura.example',
        '$ dig @ns1.sakura.example books.sakura.example',
        '# 3. 答えが違う? 古いキャッシュのレコード:',
        '#    TTL を確認。時間がたてば自然に切れる',
        '# 4. 答えが同じ? サーバーを直接テストする',
        '$ curl -sI --resolve \\',
        '    books.sakura.example:443:203.0.113.42 \\',
        '    https://books.sakura.example/'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'http-messages': {
    quiz: [
      { q: 'HTTP/1.1 のメッセージで、ヘッダーの終わりを示すものは何ですか？', o: ['Content-Length ヘッダー', '空行', 'END という単語', 'JSON ボディの閉じかっこ'], a: 1,
        why: 'ヘッダーは最初の空行で終わります。その後はすべてボディで、長さは Content-Length（またはチャンク形式）で決まります。' },
      { q: '203.0.113.42 の 1 台のサーバーが books.sakura.example と shop.sakura.example を提供しています。リクエストがどのサイト宛てかを、どうやって知りますか？', o: ['IP アドレスから', 'User-Agent ヘッダーから', 'Host ヘッダーから', 'パスから'], a: 2,
        why: 'どちらの名前も同じ IP を指しているので、アドレスでは区別できません。名前を運ぶのは Host ヘッダー（と TLS の SNI）です。' },
      { q: 'ボディは {"id":42,"title":"Kanji Atlas","price":1800} でした。Content-Length: 44 は何を数えていますか？', o: ['タイトルの文字数', 'ヘッダーの行数', '送信にかかったミリ秒', 'ボディのバイト数'], a: 3,
        why: 'Content-Length はボディのサイズをバイトで表します。この JSON は ASCII なので 44 文字は 44 バイトです。日本のような非 ASCII の文字は UTF-8 で 1 文字 3 バイトになります。' },
      { q: 'クライアントが Accept: application/json を送ったのに、HTML のエラーページが返ってきました。実際に何を受け取ったかを確かめるレスポンスヘッダーはどれですか？', o: ['Content-Type', 'Accept', 'ホスト', 'Date'], a: 0,
        why: 'Accept はクライアントの希望にすぎません。Content-Type がボディの実際の形式を示すので、解析する前に確認しましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> スクリプトからの API 呼び出しが「unexpected token &lt;」で失敗します。curl で <code>https://books.sakura.example/api/books/42</code> へのリクエストとレスポンスの全体を見て、何がおかしいのかを判断してください。',
      hint: '「Unexpected token &lt;」は、JSON を期待したところに HTML が届いたことを意味する場合がほとんどです。ボディだけでなく、ステータス行と Content-Type を見ましょう。',
      solution: [
        '$ curl -sv --http1.1 \\',
        "    -H 'Accept: application/json' \\",
        '    https://books.sakura.example/api/books/42 \\',
        '    -o body.txt',
        '# < の行を読む: 例えば',
        '< HTTP/1.1 302 Found',
        '< Location: /login',
        '< Content-Type: text/html',
        '# JSON ではなくログインへのリダイレクト。認証',
        '# ヘッダーを送る (-L で追うと中身が見える)'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'methods-status': {
    quiz: [
      { q: '今日のログには 10 件のリクエストがありました：2xx が 4 件、3xx が 2 件、4xx が 3 件、5xx が 1 件です。サーバー側の問題を示すのはどのグループですか？', o: ['4xx のグループ', '3xx のグループ', '5xx のグループ', 'どれでもない'], a: 2,
        why: '5xx はサーバー（またはゲートウェイ）が失敗したことを意味します。4xx はリクエストが間違っていたこと、3xx は正常なリダイレクトです。' },
      { q: 'POST /orders がタイムアウトしました。自動でリトライするのはなぜ危険なのですか？', o: ['POST は冪等ではない：最初のリクエストが成功していたかもしれず、リトライで 2 件目の注文ができうる', 'POST リクエストは HTTP ではリトライできない', 'サーバーが 405 を返す', 'タイムアウト後は POST のボディが失われる'], a: 0,
        why: 'タイムアウトは、サーバーが何もしなかったという意味ではありません。PUT や DELETE と違い、API が冪等キーに対応していない限り、POST を繰り返すと効果も繰り返されます。' },
      { q: 'ログイン済みのユーザーが、admin ロールなしで /admin を開きました。最も適切なステータスはどれですか？', o: ['401 Unauthorized', '403 Forbidden', '404 Not Found', '500 Internal Server Error'], a: 1,
        why: '401 は「あなたが誰かわからない」という意味です。ここではサーバーはユーザーを知っていて、答えが「だめ」なので 403 です（ページの存在を隠すために 404 を返すサイトもあります）。' },
      { q: '冪等なメソッドはどれですか？', o: ['POST と PATCH', 'GET だけ', 'GET、HEAD、PUT、DELETE', 'すべてのメソッド'], a: 2,
        why: '安全なメソッド（GET、HEAD、OPTIONS）は冪等で、PUT と DELETE も冪等です。繰り返しても最終状態は同じです。POST と PATCH は一般に冪等ではありません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>https://books.sakura.example/api</code> の 4 つのエンドポイントをステータスチェックします。それぞれのメソッド、パス、ステータスコードだけを表示し、誰かが対応すべきものを挙げてください。',
      hint: '<code>curl -s -o /dev/null -w "%{http_code}"</code> はコードだけを表示します。4xx はたいていクライアントや呼び出し方を直すこと、5xx はサーバーを調べることを意味します。',
      solution: [
        'API=https://books.sakura.example/api',
        'for p in /books /books/99 /admin /orders; do',
        '  c=$(curl -s -o /dev/null -w "%{http_code}" "$API$p")',
        '  echo "GET $p $c"',
        'done',
        '# GET /books 200     問題なし',
        '# GET /books/99 404  ID の誤り: リンクを直す',
        '# GET /admin 401     ログイントークンが必要',
        '# GET /orders 503    サーバー側: 当番を呼ぶ'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
