/* HTTP & Web Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples; domains use the reserved .example name. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'URL と DNS',
      rows: [
        ['URL の部分', 'scheme://host:port/path?query#fragment。フラグメントはサーバーに届かない'],
        ['既定のポート', 'https = 443、http = 80。違うときだけポートを書く'],
        ['オリジン', 'スキーム + ホスト + ポート。Cookie、ストレージ、CORS に関するブラウザの境界'],
        ['パーセントエンコーディング', '非 ASCII や予約文字は %XX の UTF-8 バイトで送る（& → %26、スペース → %20）'],
        ['DNS の名前解決', 'キャッシュ → 再帰リゾルバー → ルート → TLD → 権威サーバー。答えは TTL の間キャッシュされる'],
        ['レコード', 'A（IPv4）、AAAA（IPv6）、CNAME（別名）、MX（メール）、TXT（検証）、NS（ネームサーバー）']
      ]
    },
    {
      h: 'メッセージ、メソッド、ステータス',
      rows: [
        ['メッセージの形', '開始行、ヘッダー（Name: value）、空行、任意のボディ'],
        ['主なヘッダー', 'Host、Accept、User-Agent → リクエスト。Content-Type、Content-Length → ボディ。Cache-Control、Set-Cookie、Location → レスポンス'],
        ['安全／冪等', '安全：GET、HEAD、OPTIONS。冪等：安全なもの + PUT、DELETE。POST と PATCH はどちらでもない'],
        ['2xx / 3xx', '200 OK、201 Created、204 No Content · 301/308 恒久的に移動、302/307 一時的に移動、303 GET で取りに行く、304 変更なし'],
        ['4xx', '400 入力の誤り、401 未ログイン、403 許可なし、404 見つからない、409 競合、429 速度を落として'],
        ['5xx', '500 バグ、502 上流からの不正な応答、503 利用不可（Retry-After）、504 上流のタイムアウト']
      ]
    },
    {
      h: '状態、キャッシュ、クロスオリジン',
      rows: [
        ['セッション Cookie', 'Set-Cookie: sid=…; HttpOnly; Secure; SameSite=Lax。データはサーバーに残る'],
        ['Cache-Control', 'max-age=N で N 秒間新鮮 · no-cache = 先に再検証 · no-store = 保存しない · 共有キャッシュには private / s-maxage'],
        ['再検証', 'ETag + If-None-Match（または Last-Modified + If-Modified-Since）→ ボディなしの 304'],
        ['フィンガープリント付きアセット', 'app.3f2a91.css に max-age=31536000, immutable。HTML は短命のままにする'],
        ['CORS', 'サーバーが Access-Control-Allow-Origin で許可する。単純でないリクエストには OPTIONS のプリフライト'],
        ['資格情報（credentials）', 'Cookie 付きなら、Allow-Origin には（* ではなく）オリジンを書き、Allow-Credentials: true も付ける']
      ]
    },
    {
      h: '通信と配信',
      rows: [
        ['TLS 1.3', '1 往復：ClientHello（SNI、鍵共有）→ ServerHello、証明書、Finished。その後に暗号化された HTTP'],
        ['証明書', 'サイトの証明書から信頼されたルートまでのチェーン。名前がホストと一致する必要がある'],
        ['HSTS', 'Strict-Transport-Security は、このホストには https だけを使うようブラウザに伝える'],
        ['HTTP/2', '1 本の TCP 接続上に多数のストリーム、バイナリフレーム、圧縮ヘッダー（HPACK）'],
        ['HTTP/3', 'QUIC（UDP）上の HTTP。失われたパケットは自分のストリームだけを止める。接続確立も速い'],
        ['CDN', 'ユーザーの近くにあるエッジキャッシュ。ヒット = 速い、ミス = オリジンから取得。古いコピーはパージで消す']
      ]
    },
    {
      h: 'デバッグとパフォーマンス',
      rows: [
        ['curl -v / -I / -L', '両方のメッセージを表示 / ヘッダーだけ / リダイレクトを追う'],
        ['curl -w のタイミング', '%{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total}'],
        ['DevTools の Network', 'リクエストごとのウォーターフォール、ステータス、サイズ、タイミング。再現には「Copy as cURL」'],
        ['クリティカルパス', 'HTML → DOM、CSS → CSSOM（レンダリングをブロック）、同期スクリプトは解析をブロック。defer や preload を使う'],
        ['Core Web Vitals', '「良好」：LCP ≤ 2.5 s、INP ≤ 200 ms、CLS ≤ 0.1（75 パーセンタイルで）'],
        ['予算', 'ページごとの上限（種類別の KB、リクエスト数、LCP）。CI で確認し、超えたらビルドを失敗させる']
      ]
    }
  ],
  project: {
    title: 'curl で作るサイト点検ツール',
    intro: '<code>inspect.sh</code> を書きましょう。URL を受け取り、1 画面に収まる健康レポートを表示する小さなシェルスクリプトです：DNS の答え、リダイレクトの連鎖、最終ステータス、主なヘッダー、キャッシュのルール、タイミング。「サイトが遅い」「サイトが壊れている」と言われたとき、最初に実行するものです。',
    steps: [
      '<b>URL を分解する。</b> URL を <code>$1</code> で受け取り、シェルのパラメーター展開か <code>sed</code> でホストを取り出します。スキーム、ホスト、パスを表示します。',
      '<b>DNS を調べる。</b> <code>dig +noall +answer</code> で A と AAAA レコードと、その TTL を表示します。',
      '<b>リダイレクトを追う。</b> <code>curl -sIL</code> を使い、各ステータスコードと Location を表示して、301 → 302 → 200 のような連鎖が見えるようにします。3 ホップを超えたら警告します。',
      '<b>主なヘッダーを表示する。</b> 最終レスポンスから Content-Type、Cache-Control、ETag、Age、Strict-Transport-Security と、あれば Access-Control-Allow-Origin を表示します。',
      '<b>キャッシュを判定する。</b> 1 行で判定を出します。長い public max-age の HTML は警告、静的アセットの no-store も警告です。',
      '<b>時間を測る。</b> <code>curl -w</code> で DNS、接続、TLS、最初のバイトまでの時間、合計をミリ秒で表示し、使われた HTTP のバージョンも表示します。',
      '<b>終了コード。</b> 最終ステータスが 2xx で、TTFB が <code>$2</code> で渡した上限より短ければ 0 で終了し、それ以外は 1 で終了します。これで CI でも実行できます。'
    ],
    starter: [
      '#!/bin/sh',
      '# inspect.sh: HTTP の簡易健康レポート',
      '# 使い方: sh inspect.sh https://books.sakura.example/ 800',
      'URL="$1"; LIMIT_MS="${2:-800}"',
      'HOST=$(echo "$URL" | sed -E \'s#^[a-z]+://([^/:]+).*#\\1#\')',
      'echo "== DNS for $HOST"',
      'dig +noall +answer "$HOST" A "$HOST" AAAA',
      'echo "== Redirect chain"',
      'curl -sIL "$URL" | grep -iE \'^(HTTP/|location:)\'',
      'echo "== Timing (s)"',
      'curl -s -o /dev/null -w \'dns %{time_namelookup} tls %{time_appconnect} ttfb %{time_starttransfer} total %{time_total} http %{http_version}\\n\' "$URL"',
      '# TODO: 主なヘッダー、キャッシュ判定、終了コード'
    ].join('\n'),
    lang: 'shell',
    done: [
      'リダイレクトする URL で実行すると、すべてのホップがステータスコードと Location 付きで表示される。',
      'レポートに最終レスポンスの Content-Type、Cache-Control、ETag、Age（なければ「none」）が表示される。',
      'タイミングはミリ秒で表示され、DNS ≤ 接続 ≤ TLS ≤ TTFB ≤ 合計 の順に増えている。',
      '長くキャッシュされる HTML ページ（例：public, max-age=86400）にキャッシュの警告が出る。',
      '最終ステータスが 4xx/5xx か、TTFB が上限を超えたら終了コードは 1、それ以外は 0 になる。'
    ],
    stretch: [
      'CORS のプリフライト（Origin と Access-Control-Request-Method 付きの OPTIONS）を送り、渡したオリジンが許可されているかを報告する。',
      'curl が対応していれば、<code>--http1.1</code>、<code>--http2</code>、<code>--http3</code> で HTTP/1.1、HTTP/2、HTTP/3 のタイミングを比べる。',
      '<code>openssl s_client</code> で証明書の発行者と有効期限を表示し、14 日以内に切れるなら警告する。',
      'URL のリストに対して実行し、結果を週次レポート用の CSV に書き出す。'
    ]
  }
};
