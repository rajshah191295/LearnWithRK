/* Networking track — cheat sheet + mini project for all four levels
 * (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '階層とアドレッシング',
      rows: [
        ['カプセル化', 'データ → TCP/UDP セグメント → IP パケット → Ethernet フレーム。各層は下るときに自分のヘッダーを付け、上るときに取り外す'],
        ['OSI と TCP/IP', 'OSI は 7 層。TCP/IP はそれを 4 層にまとめる：アプリケーション、トランスポート、インターネット、リンク'],
        ['プレフィックス /n', '先頭の n ビットがネットワーク。使えるホストは 2<sup>32−n</sup> − 2 個（/26 なら 62）'],
        ['ネットワーク / ブロードキャスト', 'IP AND マスク = ネットワークアドレス。ホストビットをすべて 1 にするとブロードキャスト'],
        ['同じネットワーク？', '宛先をマスクする：同じネットワーク → 直接届ける、それ以外 → デフォルトゲートウェイ'],
        ['プライベートアドレス範囲', '10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16。インターネット上では決してルーティングされない'],
        ['ARP', '「192.168.1.20 を持つのは誰？」をブロードキャストし、持ち主が MAC で応答する。答えはキャッシュされる'],
        ['スイッチ', '各送信元 MAC がどのポートにあるかを学習する。宛先が不明またはブロードキャストならフラッディングする']
      ]
    },
    {
      h: 'トランスポート',
      rows: [
        ['3 ウェイハンドシェイク', 'SYN → SYN-ACK → ACK。各側が初期シーケンス番号を選ぶ'],
        ['信頼性', 'すべてのバイトに番号が付く。ACK = 次に期待するバイト。失われたセグメントはタイムアウトか 3 つの重複 ACK の後に再送される'],
        ['締め', '各方向に FIN / ACK。先に閉じた側は TIME-WAIT で待つ'],
        ['TCP と UDP', 'TCP：順序どおりで信頼でき、損失が後続のバイトを止める。UDP：ハンドシェイクなし、再送なし、ヘッダー 8 B。何が重要かはアプリが決める'],
        ['スロースタート', 'cwnd &lt; ssthresh の間、cwnd は RTT ごとに倍になる'],
        ['AIMD', 'RTT ごとに +1 MSS。損失時は ssthresh = cwnd / 2（タイムアウトなら cwnd も 1 に戻る）']
      ]
    },
    {
      h: 'DNS と Web',
      rows: [
        ['解決', 'ブラウザ → OS → 再帰リゾルバー → ルート → TLD → 権威サーバー、その後キャッシュ'],
        ['レコード', 'A（IPv4）· AAAA（IPv6）· CNAME（別名）· MX（メール）· NS（ネームサーバー）'],
        ['TTL', 'リゾルバーが応答を保持してよい時間。移行の少なくとも旧 TTL 1 回分前に下げる'],
        ['HTTP メッセージ', 'リクエスト行 + ヘッダー + 空行（+ ボディ）→ ステータス行 + ヘッダー + ボディ'],
        ['ステータスの分類', '2xx 成功 · 3xx リダイレクト · 4xx クライアントエラー · 5xx サーバーエラー'],
        ['HTTP/2', '多数のストリームを 1 本の TCP 接続に多重化。それでも 1 つのパケットの損失が全ストリームを止める'],
        ['HTTP/3', 'UDP 上の QUIC：ストリームごとの順序、1-RTT の接続確立（再開時は 0-RTT）'],
        ['WebSocket', 'HTTP <code>Upgrade: websocket</code> → 101 Switching Protocols → 双方向の小さなフレーム。ping/pong で接続を維持']
      ]
    },
    {
      h: 'ルーティング、NAT、セキュリティ',
      rows: [
        ['最長プレフィックス一致', '一致するルートのうち、最も具体的なものが勝つ：/32 &gt; /24 &gt; /16 &gt; /0'],
        ['TTL（IP）', '各ルーターが 1 を引く。0 になるとパケットは破棄され、ICMP “time exceeded” が返る（traceroute の仕組み）'],
        ['SNAT', 'プライベートな送信元 → パブリック IP とポート。ルーターは各対応付けを覚える'],
        ['DNAT / ポートフォワード', 'パブリックポート → プライベートホスト:ポート。外部から突然来た通信も中に入れる'],
        ['ファイアウォールのルール', '上から順に読む。最初の一致が勝つ。一致なし → デフォルトポリシー'],
        ['ステートフルファイアウォール', '自分が開いた接続への応答（ESTABLISHED、RELATED）は戻ってこられる'],
        ['VPN のフルとスプリット', 'フル：すべての通信がオフィス経由。スプリット：オフィスのプレフィックス（AllowedIPs）だけがトンネルを使う']
      ]
    },
    {
      h: 'トラブルシューティングのコマンド',
      rows: [
        ['ip addr', '各インターフェースの自分のアドレスとプレフィックス'],
        ['ip route', 'ルーティングテーブルとデフォルトゲートウェイ'],
        ['ip route get', 'あるアドレスへのパケットが実際に使うルートとインターフェース'],
        ['dig', '<code>dig name</code> は自分のリゾルバーに、<code>dig @server name</code> は指定したサーバーに尋ねる。IN の前の数字は残り TTL'],
        ['ping', 'ホストに到達できるか、RTT はどれくらいか'],
        ['traceroute', '経路上のルーターを 1 ホップずつ表示（<code>-n</code> で名前解決を省く）'],
        ['curl', '<code>-v</code> は HTTP のやり取りを表示。<code>-w</code> は dns、connect、appconnect、starttransfer、total の時間を計る'],
        ['ss -ti', 'cwnd、ssthresh、再送回数付きの、開いている TCP ソケット'],
        ['tcpdump', 'インターフェース上のパケットをキャプチャしてデコードする'],
        ['conntrack', '稼働中の NAT とファイアウォールの接続テーブル']
      ]
    },
    {
      h: '実践',
      rows: [
        ['まず測る', '遅いリクエストを dns、tcp、tls、wait、download に分け、最も大きなバーから直す'],
        ['ラウンドトリップ', '新しい HTTPS 呼び出し：TCP 1 + TLS 1.3 1 + リクエスト 1 RTT（TLS 1.2 ではさらに 1 回）'],
        ['距離から RTT を求める', '≈ 2 × km × 1.5 / 200 ms。ファイバーは 1 ms あたり約 200 km 進み、ケーブルは遠回りする'],
        ['レイテンシ削減', 'ラウンドトリップを減らす（keep-alive、TLS 1.3、HTTP/3）か短くする（ユーザーの近くの CDN やエッジ）'],
        ['圧縮', 'gzip や Brotli でテキストは 3–5 分の 1 に。画像はすでに圧縮済み'],
        ['DNS の移行', '1 日前に TTL を下げ、レコードを変更し、すべてのコピーが期限切れになるまで旧サーバーを残す'],
        ['アドレス計画', '家庭であまり使われない範囲をオフィスとクラウドに選び、VPN のルートが決して重ならないようにする'],
        ['レイテンシ予算', '目標をネットワーク、サーバー、直列の呼び出しに分配する。追加の呼び出しは並列に実行する']
      ]
    }
  ],
  project: {
    title: 'どんな Web サイトにも使えるネットワークドクターを作る',
    intro: 'トラック全体の知識を使います：URL を受け取り、<code>curl -w</code> と同じように 1 つの HTTPS リクエストの各フェーズ（DNS、TCP 接続、TLS、最初のバイトの待ち、ダウンロード）の時間を計り、テキストのウォーターフォールを描き、最初に直すべきフェーズを教えてくれる小さなコマンドラインツールを書きましょう。スターターコードは Python の標準ライブラリだけを使います。',
    steps: [
      '<b>URL を解析する。</b><code>urllib.parse.urlsplit</code> でホスト、ポート（デフォルトは 443）、パスを取り出します。',
      '<b>DNS。</b><code>socket.getaddrinfo(host, port)</code> の時間を計り、最初の IPv4 アドレスを残します。接続先のアドレスを出力します。',
      '<b>TCP 接続。</b><code>socket.create_connection((ip, port))</code> の時間を計ります。これは約 1 RTT かかるので、RTT の推定値として出力します。',
      '<b>TLS。</b><code>ssl.create_default_context().wrap_socket(sock, server_hostname=host)</code> でソケットを包み、ハンドシェイクの時間を計ります。<code>tls.version()</code> で TLS のバージョンを出力します。',
      '<b>リクエストと最初のバイト。</b><code>Host</code>、<code>Accept-Encoding: identity</code>、<code>Connection: close</code> ヘッダー付きの単純な <code>GET</code> を送ります。最初のバイトが届くまで（TTFB）の時間を計り、その後サーバーが閉じるまで読み込んで、ダウンロードの時間を計ります。',
      '<b>ステータスとサイズ。</b>ステータス行を解析し、受信したバイト数を数えます。圧縮なしのテキスト応答が 500 KB を超えたら警告します。',
      '<b>ウォーターフォール。</b>フェーズごとに 1 本のバーを、合計が 60 文字に収まるように縮尺して出力し、各バーの横にミリ秒を表示します。',
      '<b>診断。</b>最も大きいフェーズの名前を示し、ケースごとに提案を 1 つ出します：DNS が遅い → リゾルバーか TTL。接続と TLS が長い → 距離が原因なので CDN かエッジを使う。待ちが長い → サーバーの処理。ダウンロードが長い → 圧縮するかページを小さくする。',
      '<b>比較する。</b>3 つのサイトに対して、または 1 つのサイトに 2 つのネットワーク（自宅 Wi-Fi とスマートフォンのテザリング）から実行します。どのフェーズが最も変わり、それはなぜかを書き留めます。'
    ],
    starter: [
      'import socket, ssl, sys, time',
      'from urllib.parse import urlsplit',
      '',
      'def ms(t0):',
      '    return (time.perf_counter() - t0) * 1000',
      '',
      'def measure(url):',
      '    u = urlsplit(url)',
      '    host, port = u.hostname, u.port or 443',
      '    path = u.path or "/"',
      '    t = {}',
      '',
      '    t0 = time.perf_counter()',
      '    info = socket.getaddrinfo(host, port, socket.AF_INET)',
      '    ip = info[0][4][0]',
      '    t["dns"] = ms(t0)',
      '',
      '    # TODO: socket.create_connection((ip, port)) の時間を計る -> t["tcp"]',
      '    # TODO: TLS ハンドシェイク（wrap_socket）の時間を計る -> t["tls"]',
      '    # TODO: GET リクエストを送り、最初のバイトまでの時間を計る -> t["wait"]',
      '    # TODO: サーバーが閉じるまで読み込む -> t["download"]',
      '    return ip, t',
      '',
      'def waterfall(t, width=60):',
      '    total = sum(t.values())',
      '    for name, v in t.items():',
      '        bar = "#" * max(1, round(v / total * width))',
      '        print(f"{name:>9} {bar} {v:.0f} ms")',
      '    print(f"{\'total\':>9} {total:.0f} ms")',
      '',
      'def diagnose(t):',
      '    worst = max(t, key=t.get)',
      '    # TODO: フェーズごとの提案を 1 つ（手順 8 を参照）',
      '    print("fix first:", worst)',
      '',
      'if __name__ == "__main__":',
      '    url = sys.argv[1] if len(sys.argv) > 1 else "https://example.com/"',
      '    ip, t = measure(url)',
      '    print("connected to", ip)',
      '    waterfall(t)',
      '    diagnose(t)'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>繰り返して要約する：</b>10 回計測し、フェーズごとに中央値と最も遅い値（大まかな p90）を報告します。キャッシュのおかげで、2 回目以降 DNS がどれだけ短くなるかに注目しましょう。',
      '<b>接続を再利用する：</b>同じ TLS 接続で 2 つ目のリクエストを送り（<code>Connection: keep-alive</code>）、どのフェーズが消えるかを示します。',
      '<b>レイテンシ予算：</b><code>--budget 1000</code> オプションを追加します。残りのミリ秒数を出力し、合計が予算を超えたら出力を赤にします。',
      '<b>curl と比べる：</b>同じ 5 つのタイマーで <code>curl -o /dev/null -s -w</code> を実行し、自分の数値が近いか確認します。違いがあれば説明します。'
    ]
  }
};
