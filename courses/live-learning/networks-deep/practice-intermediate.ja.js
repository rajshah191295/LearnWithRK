/* Computer Networks Deep Dive track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons in intermediate.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tls13-handshake': {
    quiz: [
      { q: 'RTT は 40 ms です。TLS 1.3 (再開なし) で、最初の SYN から何 ms 後にブラウザーは HTTP リクエストの最初のバイトを送れますか?', o: ['40 ms', '120 ms', '80 ms', '160 ms'], a: 2,
        why: 'TCP で 1 往復、TLS 1.3 のハンドシェイクで 1 往復: 40 + 40 = 80 ms。TLS 1.2 は TLS で 2 往復必要だったので 120 ms です。' },
      { q: 'TLS 1.3 で、平文で送られるハンドシェイクのメッセージはどれですか?', o: ['ClientHello と ServerHello', '証明書だけ', 'すべて', '何もない。ClientHello さえ暗号化'], a: 0,
        why: '鍵は ClientHello と ServerHello の鍵共有から決まります。ServerHello のあとは、証明書も含めてすべて暗号化されます。' },
      { q: 'ブラウザーはサーバー証明書の何を確認しますか?', o: ['期限切れでないことだけ', '信頼するルートまでチェーンがつながり、ホスト名が一致し、有効期間内であること', 'サーバーの IP が証明書に入っていること', '今年発行されたこと'], a: 1,
        why: 'チェーン、名前 (Subject Alternative Name)、期間が中心の確認で、可能なら失効状態も見ます。' },
      { q: '0-RTT の早期データが危ないのはなぜですか?', o: ['暗号が弱いから', '証明書の確認を飛ばすから', 'UDP でしか動かないから', '攻撃者が再送できるので、安全で繰り返してよいリクエストだけに使う必要がある'], a: 3,
        why: '早期データはサーバーが新しさを確かめる前に送られるので、取られて再送される可能性があります。GET のような冪等なリクエストだけに使います。' }
    ],
    tryit: {
      task: '<b>TLS のエンドポイントを調べる。</b><code>shop.example.com</code> について、合意した TLS のバージョンと暗号、証明書の名前と有効期限を表示してください。',
      hint: '<code>openssl s_client</code> がハンドシェイクをします。証明書を <code>openssl x509</code> に渡して読みます。',
      solution: [
        'openssl s_client -connect shop.example.com:443 \\',
        '  -servername shop.example.com </dev/null 2>/dev/null \\',
        "  | grep -E 'Protocol|Cipher'",
        'openssl s_client -connect shop.example.com:443 \\',
        '  -servername shop.example.com </dev/null 2>/dev/null \\',
        '  | openssl x509 -noout -subject -enddate -ext subjectAltName'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'http-versions': {
    quiz: [
      { q: 'HTTP/2 で TCP パケットが 1 個失われました。その接続のほかのストリームはどうなりますか?', o: ['何も起きない。独立しているから', '失われたデータが再送されるまで全部待つ。TCP はバイトを順番どおりに渡すから', 'HTTP/1.1 に切り替わる', '損失したパケットのストリームだけが閉じられる'], a: 1,
        why: 'HTTP/2 はストリームを 1 本の TCP のバイト列に多重化します。TCP は欠けたバイトより後ろを先に渡さないので、すべてのストリームが止まります: TCP 層での head-of-line blocking です。' },
      { q: 'HTTP/3 は何の上で動きますか?', o: ['TLS 1.2 付きの TCP ポート 443', 'SCTP', 'TLS 1.3 を組み込んだ、UDP 上の QUIC', '生の IP'], a: 2,
        why: 'HTTP/3 は HTTP を QUIC に載せます。QUIC は UDP 上で動き、ハンドシェイクに TLS 1.3 を含みます。' },
      { q: 'ブラウザーは、サーバーが HTTP/3 に対応していることをふつうどうやって知りますか?', o: ['alt-svc レスポンスヘッダーか DNS の HTTPS レコード', 'いつも HTTP/3 を最初に試す', 'TLS 証明書から', 'サーバーの IP アドレスから'], a: 0,
        why: 'サーバーは alt-svc (または DNS の HTTPS レコード) で h3 を知らせます。UDP が止められていれば、ブラウザーは HTTP/2 を使い続けます。' },
      { q: 'RTT 50 ms のとき、TCP + TLS 1.3 と QUIC の接続準備はそれぞれどれくらいですか?', o: ['50 ms vs 50 ms', '150 ms vs 100 ms', '100 ms vs 0 ms', '100 ms vs 50 ms'], a: 3,
        why: 'TCP (1 RTT) + TLS 1.3 (1 RTT) = 100 ms。QUIC はトランスポートと TLS の準備を 1 RTT = 50 ms にまとめます。' }
    ],
    tryit: {
      task: '<b>サイトはどのバージョンを話す?</b><code>shop.example.com</code> が HTTP/2 に対応し、HTTP/3 を知らせているかを確認してください。',
      hint: 'curl はバージョンを指定して、使ったバージョンを表示できます。alt-svc ヘッダーが告知です。',
      solution: [
        'curl -so /dev/null -w "%{http_version}\\n" --http2 https://shop.example.com/',
        '# 2  -> HTTP/2 で合意 (TLS ハンドシェイクの ALPN で)',
        'curl -sI https://shop.example.com/ | grep -i alt-svc',
        '# alt-svc: h3=":443"; ma=86400  -> HTTP/3 を告知',
        'curl -sI --http3 https://shop.example.com/   # HTTP/3 対応でビルドされた curl が必要'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'curl-timing': {
    quiz: [
      { q: 'time_connect = 0.052、time_namelookup = 0.012 です。サーバーまでの往復はおよそ何 ms ですか?', o: ['52 ms', '12 ms', '40 ms', '64 ms'], a: 2,
        why: 'TCP ハンドシェイクは connect − namelookup = 40 ms で、ほぼ 1 往復です。' },
      { q: 'time_appconnect = 0.094、time_starttransfer = 0.310 です。その間の 216 ms はおもに何を測っていますか?', o: ['DNS の問い合わせ', 'サーバーが答えるまでの時間 (と 1 往復)', 'TLS ハンドシェイク', '本文のダウンロード'], a: 1,
        why: 'TLS が終わるとリクエストが出ていき、最初のレスポンスのバイトで時計が止まります。サーバーの処理と 1 往復です。' },
      { q: 'どの段階なら、まず mtr を実行しますか?', o: ['TCP の接続時間が長い、またはパケット損失', 'サーバーの時間が長い', 'DNS の時間が長い', '小さなレスポンスなのにダウンロード時間が長い'], a: 0,
        why: '接続が遅いのは経路 (距離、損失、混雑) を示します。mtr はホップごとの遅延と損失を見せます。' },
      { q: 'curl の時間計測を何回も実行するのはなぜですか?', o: ['curl が答えをキャッシュするから', '1 回目は必ず間違っているから', '毎回違うプロトコルを使うから', '時間はばらつくので、たまたま良い・悪い 1 回ではなく分布を見たいから'], a: 3,
        why: 'ネットワークとサーバーの時間は上下します。何回か実行すると、典型的な値と外れ値がわかります。' }
    ],
    tryit: {
      task: '<b>時間計測を作る。</b><code>https://api.example.com/orders</code> について、DNS、TCP、TLS、サーバー、合計の時間をミリ秒で、累積ではなく段階ごとに表示する curl のフォーマットを書いてください。',
      hint: 'curl は累積の秒数を出します。awk に引き算させ、1000 を掛けます。',
      solution: [
        'curl -so /dev/null https://api.example.com/orders -w \\',
        "'%{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total}\\n' \\",
        "| awk '{printf \"dns %.0f tcp %.0f tls %.0f server %.0f total %.0f ms\\n\",",
        "  $1*1000, ($2-$1)*1000, ($3-$2)*1000, ($4-$3)*1000, $5*1000}'"
      ].join('\n'),
      lang: 'shell'
    }
  },
  'nat-firewall': {
    quiz: [
      { q: '二つのプライベートなホストが、どちらも送信元ポート 50001 で同じサーバーに接続します。NAT はどう見分けますか?', o: ['見分けられない。片方の接続が失敗する', 'それぞれに別のパブリック送信元ポートを割り当て、その対応を覚える', 'MAC アドレスを使う', '別々のサーバーに送る'], a: 1,
        why: 'ポートアドレス変換は、プライベートな IP:ポートをそれぞれパブリック IP と一意のポートに対応づけ、そのテーブルで返事を戻します。' },
      { q: 'インターネットから、ルーターのパブリック IP のポート 22 宛てに、テーブルに該当のないパケットが届きます。既定ではどうなりますか?', o: ['最初のプライベートなホストへ行く', 'すべてのホストにブロードキャストされる', '破棄される', 'ポートが開いていればルーターの SSH サーバーにだけ行く'], a: 2,
        why: '対応がなければ、NAT には送り先がありません。(ルーター自身がサービスを動かしていることはありますが、NAT だけでは求められていない通信に中への道はありません。)' },
      { q: 'クラウドのセキュリティグループは受信 443 だけを許可しています。サーバーから外への API 呼び出しの返事は戻ってきますか?', o: ['はい: セキュリティグループはステートフルなので、返事は自動で許可される', 'いいえ: 上位のポートをすべて開ける必要がある', 'UDP のときだけ', 'API がポート 443 を使うときだけ'], a: 0,
        why: 'ステートフルなファイアウォールは接続を追跡し、戻りの通信を許可します。ステートレスな ACL は違い、戻りのポートを自分で許可する必要があります。' },
      { q: 'NAT ゲートウェイ経由のデータベース接続が、静かな 1 時間のあと切れ、次の問い合わせまでエラーが出ません。考えられる原因は?', o: ['データベースが落ちた', 'DNS が変わった', 'TLS が期限切れになった', 'アイドルの間に NAT のエントリが消えた。TCP のキープアライブがあれば保てた'], a: 3,
        why: 'NAT やステートフルな装置はアイドルの接続を忘れます。次のパケットは該当がなく、破棄かリセットされます。キープアライブがエントリを更新します。' }
    ],
    tryit: {
      task: '<b>規則を書く。</b>Web サーバーは HTTPS をどこからでも、SSH はオフィスの範囲 192.0.2.0/24 からだけ受け付けます。セキュリティグループ <code>sg-0abc</code> 用の AWS CLI コマンドを書いてください。',
      hint: 'ポートごとに受信の規則を一つ。セキュリティグループはステートフルなので、戻りの通信に規則はいりません。',
      solution: [
        'aws ec2 authorize-security-group-ingress --group-id sg-0abc \\',
        '  --protocol tcp --port 443 --cidr 0.0.0.0/0',
        'aws ec2 authorize-security-group-ingress --group-id sg-0abc \\',
        '  --protocol tcp --port 22 --cidr 192.0.2.0/24',
        '# 返事用の規則はなし: グループはステートフル'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
