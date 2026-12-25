/* HTTP & Web Basics track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * Numbers match the lessons. People, companies and figures are fictional examples; domains use .example. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cookies-sessions': {
    quiz: [
      { q: 'ログイン後、サーバーが <code>Set-Cookie: sid=a3f9c2</code> を送ります。同じサイトへの次のリクエストで、ブラウザは何をしますか？', o: ['ページのコードが Cookie をヘッダーにコピーしない限り、何もしない', '<code>Cookie: sid=a3f9c2</code> を自動で付ける', 'ユーザー名とパスワードをもう一度送る', 'ID を URL に入れる'], a: 1,
        why: 'Cookie の保管庫は、そのサイトへのすべてのリクエストに一致する Cookie を自動で送ります。ページのコードは関わらないので、HttpOnly の Cookie でも動きます。' },
      { q: 'セッション方式のログインで、Mika のカート（本 2 冊、¥3,200）はどこに置くべきですか？', o: ['Cookie の中に、読める文字で', 'localStorage の中', 'サーバーのセッションストアに置き、ID で探す', 'Referer ヘッダーの中'], a: 2,
        why: 'Cookie が運ぶのはランダムな鍵だけです。サーバーが信頼すべきデータ（ユーザー、カート、ロール）は、ユーザーが書き換えられないサーバーに置きます。' },
      { q: 'XSS のバグで注入されたスクリプトがセッション Cookie を読むのを防ぐ属性はどれですか？', o: ['Secure', 'SameSite=Lax', 'Max-Age=3600', 'HttpOnly'], a: 3,
        why: 'HttpOnly は <code>document.cookie</code> から Cookie を隠します。Secure は HTTPS に限るだけで、SameSite はクロスサイトでの送信を制限します。' },
      { q: 'ユーザーを正しくログアウトさせる方法は？', o: ['サーバーのセッションを削除し、Max-Age=0 で Cookie を期限切れにする', 'ブラウザに Cookie を消すよう伝えるだけ', 'Cookie の値を "logged-out" に変える', 'Max-Age が切れるのを待つ'], a: 0,
        why: 'Cookie だけを消しても、ID のコピーを持つ人はまだ生きているセッションを使えます。サーバー側で終わらせれば ID は無価値になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> curl で <code>https://shop.example/login</code> にログインし（フォームのフィールドは <code>user</code> と <code>pass</code>）、Cookie をファイルに保存して、それを使って <code>/account</code> を取得してください。次に、ログインのレスポンスから Set-Cookie ヘッダーだけを表示してください。',
      hint: '<code>-c file</code> はサーバーが設定した Cookie を保存し、<code>-b file</code> はそれを送ります。<code>-i</code> はレスポンスヘッダーを表示し、grep で 1 つのヘッダーを抜き出せます。',
      solution: [
        '$ curl -s -c jar.txt -d \'user=mika&pass=secret\' \\',
        '    https://shop.example/login -o /dev/null',
        '$ curl -b jar.txt https://shop.example/account',
        '# only the Set-Cookie header:',
        '$ curl -si -d \'user=mika&pass=secret\' \\',
        '    https://shop.example/login | grep -i \'^set-cookie\''
      ].join('\n'),
      lang: 'shell'
    }
  },

  'http-caching': {
    quiz: [
      { q: 'app.css は <code>Cache-Control: max-age=600</code> 付きで届きました。2 分後、ページがまたそれを必要とします。どうなりますか？', o: ['ブラウザが 48 KB をすべて再ダウンロードする', 'ブラウザがリクエストなしで手元のコピーを使う', 'ブラウザが If-None-Match を送り、304 を受け取る', 'サーバーがファイルをもう一度プッシュする'], a: 1,
        why: 'コピーは 120 秒経過で max-age 600 未満なので新鮮です。通信なしで再利用されます。' },
      { q: '11 分の時点でコピーは古くなっています。ブラウザが <code>If-None-Match: "v7"</code> を送り、ファイルは変わっていません。何が返りますか？', o: ['48 KB すべてを含む 200 OK', '404 Not Found', 'ボディなしの 304 Not Modified', '新しい URL への 301'], a: 2,
        why: 'ETag が一致するということは「もう持っている」ということです。304 はヘッダーだけで、コピーはさらに max-age の間新鮮になります。' },
      { q: '「保存してよいが、使うたびにサーバーに確認すること」を意味する値はどれですか？', o: ['no-cache', 'no-store', 'private', 'immutable'], a: 0,
        why: 'no-cache は毎回の再確認を強制します。no-store は保存を禁じ、private は共有キャッシュを禁じ、immutable は再確認しないことを示します。' },
      { q: '新しい CSS をデプロイしたのに、ユーザーは何時間も古いスタイルを見ています。根本的な対策は？', o: ['ユーザーにキャッシュを消してもらう', 'すべてに max-age=0 を設定する', 'ファイル名に内容のハッシュを入れて長くキャッシュし、HTML は no-cache にする', 'CSS に 302 リダイレクトを使う'], a: 2,
        why: 'ファイル名が変われば URL も変わるので、古いものを返せるキャッシュはありません。ファイル名を書いている HTML は再確認されるので、常に最新のビルドを指します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>https://shop.example/logo.png</code> が再確認に対応しているか調べてください。Cache-Control と ETag を読み、その ETag で条件付きリクエストを送って、ステータスが 304 になることを確かめます。',
      hint: '<code>curl -sI</code> はヘッダーだけを表示します。ETag の値を引用符ごと <code>If-None-Match</code> ヘッダーにコピーします。<code>-w \'%{http_code}\'</code> でステータスだけを表示できます。',
      solution: [
        '$ curl -sI https://shop.example/logo.png \\',
        '    | grep -iE \'^(cache-control|etag)\'',
        '# cache-control: max-age=600',
        '# etag: "lg-41"',
        '$ curl -s -o /dev/null -w \'%{http_code}\\n\' \\',
        '    -H \'If-None-Match: "lg-41"\' \\',
        '    https://shop.example/logo.png',
        '# 304'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'redirects-forms': {
    quiz: [
      { q: '普通の HTML フォーム（ファイル欄なし）が標準で送る Content-Type はどれですか？', o: ['application/json', 'multipart/form-data', 'text/plain', 'application/x-www-form-urlencoded'], a: 3,
        why: 'フォームは name=value の組を &amp; でつないだ urlencoded を送ります。multipart はファイルをアップロードするフォーム（enctype="multipart/form-data"）用です。' },
      { q: 'フォームの POST で注文 1042 を保存した後、再読み込みでの二重注文を防ぐには、サーバーは何を返すべきですか？', o: ['お礼ページ付きの 200 OK', 'Location: /orders/1042 付きの 303 See Other', '/orders への 307 Temporary Redirect', '204 No Content'], a: 1,
        why: 'Post/Redirect/Get：303 でブラウザは注文ページを GET するので、再読み込みで繰り返されるのは POST ではなく GET です。307 だと POST が繰り返されます。' },
      { q: 'API のエンドポイントが恒久的に移動し、クライアントはそこへ JSON を POST します。メソッドとボディを保つステータスはどれですか？', o: ['301', '302', '303', '308'], a: 3,
        why: '308 は恒久的で、POST を POST のままボディごと保ちます。301 と 302 はクライアントによって GET に変えられることがあり、303 は常に GET になります。' },
      { q: 'ブラウザに ERR_TOO_MANY_REDIRECTS が出ました。最もありそうな原因は？', o: ['2 つのルールがリクエストを行ったり来たりさせるループ', 'サーバーが落ちている', 'ページが大きすぎる', 'Content-Type がない'], a: 0,
        why: 'ブラウザは 20 回のリダイレクトで止まります。よくあるループ：アプリは https へリダイレクトするのに、プロキシがアプリと平文 HTTP で話すため、リダイレクトが続きます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 注文 <code>title=Kanji Atlas, qty=2</code> を JSON で <code>https://shop.example/api/orders</code> に送り、<code>http://shop.example/</code> が https へリダイレクトすることを確かめてください。リダイレクトの各段階を表示します。',
      hint: '<code>--json</code> はボディと JSON 用の 2 つのヘッダーを設定します。<code>-L</code> はリダイレクトをたどり、<code>-I</code> と組み合わせると各段階のヘッダーを表示します。',
      solution: [
        '$ curl -i https://shop.example/api/orders \\',
        '    --json \'{"title":"Kanji Atlas","qty":2}\'',
        '# the same without --json:',
        '#   -H \'Content-Type: application/json\' \\',
        '#   -d \'{"title":"Kanji Atlas","qty":2}\'',
        '$ curl -sIL http://shop.example/ \\',
        '    | grep -iE \'^(HTTP|location)\'',
        '# HTTP/1.1 301 Moved Permanently',
        '# Location: https://shop.example/',
        '# HTTP/2 200'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'cors': {
    quiz: [
      { q: '<code>https://app.kumo.example</code> のページが <code>https://app.kumo.example:8443/api</code> を呼びます。同一オリジンですか？', o: ['はい、ホストが同じなので', 'はい、どちらも https なので', 'いいえ、ポートが違うので', 'いいえ、パスが違うので'], a: 2,
        why: 'オリジン = スキーム + ホスト + ポートです。ポートが違えば別のオリジンで、パスは関係ありません。' },
      { q: 'ブラウザのコンソールには CORS エラー、サーバーのログにはステータス 200 のリクエストがあります。何が起きましたか？', o: ['ログを書いた後にサーバーがクラッシュした', 'サーバーは処理したが、レスポンスに一致する Access-Control-Allow-Origin がなく、ブラウザがスクリプトから隠した', 'リクエストがブラウザから出ていない', 'ファイアウォールがレスポンスを捨てた'], a: 1,
        why: 'CORS はブラウザがレスポンスに対して確認します。リクエストは送られて処理され、止められたのは応答を読むことだけです。' },
      { q: 'ブラウザが先にプリフライトの OPTIONS を送るのはどの呼び出しですか？', o: ['追加ヘッダーのない GET', 'urlencoded ボディのフォーム POST', 'HEAD リクエスト', 'Content-Type: application/json 付きの PUT'], a: 3,
        why: 'PUT はシンプルなメソッドではなく、JSON もシンプルな Content-Type ではありません。GET、HEAD、基本ヘッダーだけのフォーム風 POST はプリフライトなしです。' },
      { q: 'ページが <code>credentials: "include"</code> で Cookie を送ります。応答を読めるのはどのレスポンスですか？', o: ['Access-Control-Allow-Origin: https://app.kumo.example と Access-Control-Allow-Credentials: true', 'Access-Control-Allow-Origin: *', 'Access-Control-Allow-Origin: * と Allow-Credentials: true', 'Cookie にヘッダーは要らない'], a: 0,
        why: '資格情報があるとワイルドカードは拒否されます。サーバーは正確なオリジンを指定し、Allow-Credentials: true を付ける必要があります（リストからオリジンを返すなら Vary: Origin も）。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>https://app.kumo.example</code> のフロントエンドが <code>https://api.kumo.example/books/7</code> への PUT に失敗します。curl でブラウザと同じプリフライトを送り、どの CORS ヘッダーが返るか読んでください。',
      hint: '<code>-X OPTIONS</code> で Origin ヘッダーと <code>Access-Control-Request-Method</code>、<code>Access-Control-Request-Headers</code> を送り、レスポンスの Access-Control-Allow-* を探します。',
      solution: [
        '$ curl -si -X OPTIONS \\',
        '    https://api.kumo.example/books/7 \\',
        '    -H \'Origin: https://app.kumo.example\' \\',
        '    -H \'Access-Control-Request-Method: PUT\' \\',
        '    -H \'Access-Control-Request-Headers: content-type\' \\',
        '    | grep -i \'^access-control\'',
        '# expect Allow-Origin with this origin,',
        '# Allow-Methods with PUT, Allow-Headers',
        '# with content-type; nothing = fix server'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
