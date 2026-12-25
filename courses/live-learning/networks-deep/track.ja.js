/* Computer Networks Deep Dive track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Hosts use .example names and documentation address ranges; all figures are examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'レイヤーとアドレス',
      rows: [
        ['カプセル化', 'HTTP は TCP の中、TCP は IP の中、IP は Ethernet フレームの中。各層がヘッダーを足す'],
        ['ヘッダーのサイズ', 'TCP 20 B, IPv4 20 B (IPv6 40 B), Ethernet 14 B + 4 B FCS'],
        ['MTU / MSS', 'Ethernet では MTU 1500。IPv4 では MSS = MTU − 40 = 1460'],
        ['CIDR', '/n = 先頭 n ビットがネットワーク。使えるホスト = 2^(32 − n) − 2 (AWS: − 5)'],
        ['プライベートアドレス', '10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16'],
        ['ルーティング', '最長一致が勝つ。0.0.0.0/0 はデフォルトルート']
      ]
    },
    {
      h: 'DNS',
      rows: [
        ['名前解決', 'スタブ → フルリゾルバー → ルート → TLD → 権威サーバー。答えは TTL の間キャッシュされる'],
        ['レコード', 'A (IPv4) · AAAA (IPv6) · CNAME (別名) · MX (メール) · TXT · NS · HTTPS'],
        ['<code>dig +trace name</code>', '委任を自分でたどり、どの段階で失敗するかを見る'],
        ['<code>dig @ns1.zone name</code>', 'キャッシュを飛ばして権威サーバーに直接尋ねる'],
        ['切り替え', '古い TTL 一つ分前に TTL を下げ、切り替え、古いサーバーを残し、あとで TTL を上げる']
      ]
    },
    {
      h: 'TCP、TLS、HTTP',
      rows: [
        ['ハンドシェイク', 'SYN、SYN-ACK、ACK = 1 RTT。ack = 次に欲しいバイト'],
        ['ソケット', '4 つ組: 送信元 IP、送信元ポート、宛先 IP、宛先ポート'],
        ['TLS 1.3', '1 RTT: Hello で鍵共有、あとはすべて暗号化。フルチェーンを送る'],
        ['HTTP/2', '1 本の TCP 接続に多くのストリーム。1 個の損失ですべてのストリームが止まる'],
        ['HTTP/3', 'UDP 443 上の QUIC、TLS 内蔵、準備は 1 RTT、損失で止まるのは 1 本のストリームだけ'],
        ['速度', 'スループット ≤ cwnd ÷ RTT。BDP = 帯域 × RTT']
      ]
    },
    {
      h: 'デバッグのコマンド',
      rows: [
        ['<code>curl -w</code>', 'time_namelookup、_connect、_appconnect、_starttransfer、_total (累積)'],
        ['<code>ss -tin</code>', '状態、rtt、cwnd、再送付きのソケット一覧'],
        ['<code>mtr -rwc 20 host</code>', 'ホップごとの遅延と損失'],
        ['<code>ping -M do -s N</code>', 'パス MTU のテスト: N + 28 バイトが収まる必要がある'],
        ['<code>openssl s_client -showcerts</code>', 'TLS のバージョン、暗号、サーバーが実際に送るチェーン'],
        ['<code>tcpdump -ni eth0 -w f.pcap</code>', 'フィルター付きでキャプチャ。抜け、重複 ACK、再送、リセットを読む']
      ]
    },
    {
      h: '本番での経験則',
      rows: [
        ['往復を数える', '遠くのユーザー: リージョンを動かす前に、接続を再利用し呼び出しをまとめる'],
        ['ICMP をすべて止めない', 'PMTUD には “fragmentation needed” / Packet Too Big が必要'],
        ['タイムアウトの連鎖', '各ホップは手前のホップより長くアイドルの接続を保つ (バックエンド 65 秒 > ALB 60 秒)'],
        ['キープアライブ', 'NAT やファイアウォールを通る長いアイドルの接続には TCP キープアライブが必要'],
        ['ヘルスチェック', '間隔 × 回数 = 検知までの時間。止める前にドレインする'],
        ['証明書', '更新を自動化し、チェーンと残り日数を監視し、厳しいクライアントで試す']
      ]
    }
  ],
  project: {
    title: 'ネットワーク確認スクリプトを作る',
    intro: '<code>netcheck.sh</code> を書きます。URL について<b>どの層</b>が遅いか壊れているか (DNS、TCP、TLS、サーバー、ダウンロード) を一つのコマンドで教えてくれるものです。これから先、すべての障害対応で使えます。',
    steps: [
      '<b>DNS。</b><code>dig +short</code> でホストを解決し、アドレスを表示します。一つもなければはっきり失敗させます。',
      '<b>段階。</b><code>-w</code> のフォーマット付きで curl を実行し、累積のタイマーを DNS、TCP、TLS、サーバー、ダウンロードのミリ秒に直します。',
      '<b>繰り返し。</b>5 回実行して段階ごとの中央値を表示し、1 回の遅い結果にだまされないようにします。',
      '<b>TLS。</b><code>openssl s_client</code> で TLS のバージョン、チェーンが検証できるか、証明書が切れるまでの日数を表示します。',
      '<b>HTTP のバージョン。</b>curl が合意した HTTP のバージョンと、サイトが alt-svc で HTTP/3 を知らせているかを表示します。',
      '<b>結論。</b>いちばん長い段階を示し、次の道具を提案します: TCP なら mtr、DNS なら dig +trace、サーバーの時間ならアプリのログ。'
    ],
    starter: [
      '#!/bin/sh',
      '# netcheck.sh: どの層が遅い? 使い方: sh netcheck.sh https://shop.example.com/',
      'URL=${1:?usage: netcheck.sh URL}',
      'HOST=$(echo "$URL" | sed -E "s#https?://([^/:]+).*#\\1#")',
      '',
      'echo "== DNS"',
      'dig +short "$HOST" || exit 1',
      '',
      'echo "== 段階 (ms)"',
      'curl -so /dev/null "$URL" -w "%{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total}\\n" \\',
      "  | awk '{printf \"dns %.0f tcp %.0f tls %.0f server %.0f total %.0f\\n\", $1*1000, ($2-$1)*1000, ($3-$2)*1000, ($4-$3)*1000, $5*1000}'",
      '',
      '# TODO: 5 回繰り返して中央値を表示',
      '# TODO: TLS のバージョン、チェーンの検証、残り日数',
      '# TODO: HTTP のバージョンと alt-svc',
      '# TODO: 結論: いちばん長い段階 + 次の道具'
    ].join('\n'),
    lang: 'shell',
    done: [
      '動いている HTTPS サイトに対して実行すると、五つの段階すべてをミリ秒で表示する',
      '解決できないホストでは、わかりやすい DNS のエラーと 0 以外の終了コードを返す',
      'TLS の部分にバージョン、「chain ok」か「chain broken」、期限までの日数が出る',
      '結論がいちばん長い段階と、それに合う次の道具を示す',
      '中央値は少なくとも 5 回の実行から求める'
    ],
    stretch: [
      'cron ジョブが結果をダッシュボードに送れるよう <code>--json</code> 出力を足す',
      '二つのリージョンからスクリプトを実行し、段階ごとの差を表示する',
      'ping に答えるホスト向けに、<code>ping -M do</code> でパス MTU を調べる機能を足す',
      'サーバーの段階が TCP の段階の 3 倍を超えたら警告する'
    ]
  }
};
