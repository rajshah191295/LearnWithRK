/* HTTP & Web Basics track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * Numbers match the lesson data. People, companies, domains (*.example) and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tls-handshake': {
    quiz: [
      { q: '往復時間は 40 ms です。サーバーの処理時間を無視すると、TLS 1.3 の新しい HTTPS 接続で最初のレスポンスはいつ届きますか？', o: ['40 ms', '80 ms', '120 ms', '160 ms'], a: 2,
        why: 'TCP ハンドシェイク（1 往復）+ TLS 1.3 ハンドシェイク（1）+ リクエストとレスポンス（1）= 3 × 40 ms = 120 ms。TLS 1.2 ではもう 1 往復必要で 160 ms でした。' },
      { q: 'サーバー証明書の検証に含まれないのはどれですか？', o: ['証明書の名前がサイトと一致する', '証明書が有効期間内である', 'チェーンが信頼ストアのルートで終わる', 'ブラウザが接続した IP アドレスが証明書に載っている'], a: 3,
        why: 'Web の証明書は接続先の IP アドレスではなくホスト名（Subject Alternative Name）に結び付いています。他の 3 つの確認は必ず行われます。' },
      { q: '0-RTT アーリーデータとして、GET のような安全なリクエストだけを受け付けるべきなのはなぜですか？', o: ['アーリーデータは暗号化されずに送られる', '攻撃者がアーリーデータをリプレイできる', 'HTTP では最初の送信に GET しか使えない', 'アーリーデータは証明書の確認を省略する'], a: 1,
        why: 'アーリーデータは暗号化されていますが、再送されるのを防ぐ仕組みがハンドシェイクにありません。GET のリプレイは無害でも、支払いの POST のリプレイは無害ではありません。' },
      { q: 'shop.example が <code>Strict-Transport-Security: max-age=31536000</code> を送ります。何が変わりますか？', o: ['365 日間、リンクが http:// でも、ブラウザはそのホストに HTTPS だけを使う', '証明書が 1 年間有効になる', 'ページが 1 年間キャッシュされる', 'セッション鍵が 1 年間保持される'], a: 0,
        why: 'HSTS はブラウザのルールです。max-age 秒（31,536,000 秒 = 365 日）の間、送信前に http:// を https:// に書き換え、SSL ストリッピング攻撃を防ぎます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 顧客から「<code>https://pay.kite.example</code> が一部の古いスマホで失敗するが、ノート PC では動く」と報告がありました。コマンドラインで TLS バージョン、サーバーが実際に送る証明書チェーン、証明書の有効期限を調べてください。',
      hint: '<code>-servername</code> と <code>-showcerts</code> 付きの <code>openssl s_client</code> は、サーバーが送る証明書をすべて表示します。最初の 1 つを <code>openssl x509 -noout -dates</code> に渡しましょう。証明書の数を数えてください。中間証明書はありますか？',
      solution: [
        '# 1. プロトコル、暗号方式、サーバーが送るチェーン',
        'openssl s_client -connect pay.kite.example:443 \\',
        '  -servername pay.kite.example -showcerts </dev/null',
        '# 2. サーバー証明書のサブジェクト、発行者、有効期間',
        'openssl s_client -connect pay.kite.example:443 \\',
        '  -servername pay.kite.example </dev/null 2>/dev/null \\',
        '  | openssl x509 -noout -subject -issuer -dates',
        '# 3. curl が交渉した内容',
        'curl -sv -o /dev/null https://pay.kite.example 2>&1 \\',
        '  | grep -E "SSL connection|ALPN|expire"',
        '# ステップ 1 で証明書が 1 つだけ？ 中間証明書がない:',
        '# 自分で取得するクライアントもあるが、多くのスマホはしない。',
        '# 対処: サーバーにフルチェーンのファイルを設定する。'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'http2-http3': {
    quiz: [
      { q: 'ページが小さなファイルを 8 個読み込みます。1 往復は 50 ms、準備に 2 往復かかります。1 本の接続の HTTP/1.1 ではどれだけかかりますか？', o: ['150 ms', '200 ms', '400 ms', '500 ms'], a: 3,
        why: '準備 2 往復 + 8 リクエストを 1 つずつ = 10 往復 × 50 ms = 500 ms。HTTP/2 なら 8 つを一度に送れるので 3 往復、150 ms です。' },
      { q: 'パケットが 1 つ失われたとき、HTTP/2 がまだ抱える問題は何ですか？', o: ['リクエストごとに新しい接続が必要', 'TCP の先頭ブロッキング: すべてのストリームが再送を待つ', 'ヘッダーが圧縮されずに送られる', '一度に 1 リクエストしか送れない'], a: 1,
        why: 'HTTP/2 は 1 本の TCP 接続でストリームを多重化し、TCP はバイトを厳密に順番どおり届けます。レッスンでは 1 つの損失で 8 ファイルすべてが 150 ms から 200 ms に遅れました。' },
      { q: '新しい接続で、HTTP/3 が HTTP/2 より早くリクエストを送り始められるのはなぜですか？', o: ['暗号化を省略するから', '大きなパケットを使うから', 'QUIC がトランスポートと TLS 1.3 のハンドシェイクを 1 往復でまとめて行うから', 'すべてのレスポンスをキャッシュするから'], a: 2,
        why: 'TCP + TLS 1.3 では最初のリクエストまで 2 往復かかりますが、QUIC はそれを 1 往復にまとめます。HTTP/3 は常に暗号化されています。' },
      { q: 'サイトが HTTP/3 に対応していることを、ブラウザはどう知りますか？', o: ['以前のレスポンスの Alt-Svc ヘッダー（または DNS の HTTPS レコード）から', 'ステータスコードから', 'Content-Type ヘッダーから', '常に UDP を先に試す'], a: 0,
        why: 'サーバーは <code>alt-svc: h3=":443"</code> を告知し、ブラウザは次回 QUIC を試して、UDP がブロックされていれば TCP に戻ります。ALPN が選べるのは TCP 上の TLS ハンドシェイク内のバージョンだけです。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> チームは <code>img.hanami.example</code> が「HTTP/3 に対応している」と言います。コマンドラインで証明してください。サーバーはどのバージョンを話すか、h3 を告知しているか、各バージョンで最初のバイトまでどれだけかかるか。',
      hint: '<code>--http1.1</code>、<code>--http2</code>、<code>--http3</code> を使い、<code>-w</code> で <code>%{http_version}</code> と <code>%{time_starttransfer}</code> を表示し、<code>alt-svc</code> ヘッダーを探します。まず <code>curl -V</code> に HTTP3 があるか確認しましょう。',
      solution: [
        'curl -V | grep -o HTTP3          # この curl は h3 を話せる？',
        'curl -sI https://img.hanami.example/ | grep -i alt-svc',
        'for v in --http1.1 --http2 --http3; do',
        '  curl -so /dev/null $v https://img.hanami.example/ \\',
        '    -w "$v -> HTTP/%{http_version} ttfb %{time_starttransfer}s\\n"',
        'done',
        '# 期待値: alt-svc: h3=":443"; ma=86400',
        '# と、http_version が 1.1、2、3 の 3 行'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'cdn-edge': {
    quiz: [
      { q: 'エッジのヒットは 26 ms、ミスは 314 ms です。1,000 リクエスト中 950 がヒット、50 がミスなら平均は？', o: ['26 ms', '40.4 ms', '170 ms', '314 ms'], a: 1,
        why: '(950 × 26 + 50 × 314) ÷ 1,000 = (24,700 + 15,700) ÷ 1,000 = 40.4 ms。わずかなミスが平均の 3 分の 1 以上を占めます。' },
      { q: 'レスポンスに <code>Cache-Control: max-age=60, s-maxage=600</code> があります。CDN はオリジンに問い合わせずにどれだけ配信できますか？', o: ['60 s', '600 s', '660 s', 'まったくできない: s-maxage はブラウザ用'], a: 1,
        why: 's-maxage は CDN のような共有キャッシュだけに効き、そこでは max-age より優先されます。ブラウザ（プライベートキャッシュ）は max-age=60 を使います。' },
      { q: 'メールマガジン配信後、<code>/sale</code> のヒット率が急落しました。リンクは <code>/sale?utm_source=mail&amp;utm_id=…</code> のような形です。考えられる原因は？', o: ['オリジンが落ちている', 'TLS 証明書が期限切れ', 'トラッキング用のクエリ文字列ごとに新しいキャッシュキーができ、ほとんどのリクエストがミスする', 'CDN がクエリ文字列を無視する'], a: 2,
        why: '既定ではクエリ文字列はキャッシュキーの一部です。トラッキング用パラメーターをキーから外せば（多くの CDN で可能）、すべての変種が 1 つのキャッシュコピーを共有します。' },
      { q: 'オリジンシールドは何を変えますか？', o: ['ユーザーとエッジの間の通信を暗号化する', '多くの PoP のミスが 1 つの中間キャッシュを通るので、オリジンへのリクエストはオブジェクトごとに 1 回になる', 'ボットをブロックする', 'すべてのリクエストをヒットにする'], a: 1,
        why: 'シールドがなければ、40 の PoP でミスした新しいオブジェクトはオリジンに 40 回届きます。シールドがあれば 1 回です。エッジのヒット率は変わりません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> Hanami Games の新しいトップページが大阪で遅いと感じられています。<code>https://www.hanami.example/</code> がエッジでキャッシュされているかをコマンドラインで確認してください。2 回リクエストし、<code>age</code>、<code>x-cache</code>（ベンダー依存）、<code>cache-control</code>、最初のバイトまでの時間を比べます。',
      hint: 'ヘッダーは <code>curl -sI</code> で、時間は <code>%{time_starttransfer}</code> を付けた <code>curl -so /dev/null -w</code> で見ます。2 回目も <code>age: 0</code> と MISS なら保存されていません。次に <code>cache-control</code> と <code>set-cookie</code> を読みます。',
      solution: [
        'URL=https://www.hanami.example/',
        'for i in 1 2; do',
        '  curl -sI "$URL" | grep -iE "^(age|x-cache|cache-control|set-cookie|vary):"',
        '  curl -so /dev/null -w "ttfb %{time_starttransfer}s\\n" "$URL"',
        'done',
        '# 2 回とも MISS + "cache-control: private" か set-cookie',
        '#   -> エッジが保存できない: ヘッダーを直す',
        '# HIT で age が増える -> キャッシュ済み。原因は別の場所'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'critical-path': {
    quiz: [
      { q: 'head 内の通常の <code>&lt;script src="app.js"&gt;</code> が最初の描画を遅らせるのはなぜですか？', o: ['スクリプトは画像の後にダウンロードされるから', 'スクリプトのダウンロードと実行が終わるまでパーサーが止まり、body が解析されないから', 'JavaScript ファイルは常に大きいから', 'ブラウザはページ上のすべてのスクリプトが実行されてから描画するから'], a: 1,
        why: '従来のスクリプトはドキュメントを変えうるので、HTML の解析はそれを待ちます。レッスンではパーサーが 140 から 560 ms までブロックされ、FCP は 620 ms でした。' },
      { q: '<code>defer</code> と <code>async</code> の違いは何ですか？', o: ['defer は解析後に順番どおり実行し、async はダウンロードしだい順不同で実行する', 'async は画像を待つが defer は待たない', '同じもの', 'defer downloads later than async'], a: 0,
        why: 'どちらもパーサーをブロックせずに並行してダウンロードします。DOM や決まった順序が必要なアプリのコードには defer、アナリティクスのような独立したスクリプトには async を使います。' },
      { q: 'ヒーロー画像は JavaScript で挿入されます。なぜダウンロード開始がこんなに遅いのですか？', o: ['画像は常に最後に読み込まれるから', 'CSS が画像をブロックするから', 'プリロードスキャナーは JavaScript だけが作る画像を見られないから', 'HTTP/2 が画像を低優先度にするから'], a: 2,
        why: 'プリロードスキャナーは HTML 内の URL を読みます。スクリプトが作る画像はスクリプトが実行されるまで（レッスンでは 560 ms）わかりません。preload リンクか、HTML 内の普通の &lt;img&gt; で解決します。' },
      { q: '2 つの修正後、FCP は 620 → 480 ms、LCP は 1,110 → 680 ms になりました。LCP を改善したのはどれですか？', o: ['defer alone', 'CSS のインライン化', 'HTML ファイルを小さくしたこと', 'ヒーローを高い取得優先度でプリロードしたこと'], a: 3,
        why: 'defer で FCP は 480 ms になりましたが、ヒーローはまだ 560 ms に開始していました（LCP 1,110 ms）。プリロードで 130 ms に開始したので、app.js が挿入したときには準備ができていて LCP は 680 ms になりました。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> ある商品ページの head は次のとおりです: <code>&lt;link rel="stylesheet" href="all.css"&gt;</code>、<code>&lt;script src="vendor.js"&gt;</code>、<code>&lt;script src="analytics.js"&gt;</code>、<code>&lt;script src="app.js"&gt;</code>（app.js は vendor.js が必要）。メインの写真は CSS 背景です。クリティカルパスを短くし、LCP 画像を早く読み込み始めるように head を書き直してください。',
      hint: '互いに依存するスクリプトはどれで（defer は順序を守る）、独立しているのはどれか（async）？ CSS 背景画像は CSS の解析後にしか見つかりません。画像を HTML に移すか、高優先度でプリロードしましょう。',
      solution: [
        '<head>',
        '  <link rel="preload" as="image" href="photo.jpg"',
        '        fetchpriority="high">',
        '  <link rel="stylesheet" href="all.css">',
        '  <script defer src="vendor.js"></script>',
        '  <script defer src="app.js"></script>',
        '  <script async src="analytics.js"></script>',
        '</head>',
        '<body>',
        '  <img src="photo.jpg" alt="商品写真"',
        '       width="800" height="600" fetchpriority="high">',
        '# defer で vendor.js は app.js より先に。analytics は',
        '# 独立しているので async。写真は HTML の中に移した。'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
