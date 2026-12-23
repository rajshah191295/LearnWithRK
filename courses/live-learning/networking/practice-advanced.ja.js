/* Networking track — quiz + Try-it for the Advanced lessons (nat, tcp-congestion, http2-http3).
 * Format: see player.js renderPractice. Every answer comes from what the lesson shows. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nat': {
    quiz: [
      { q: 'ホスト A（192.168.1.10:51000）が example.com への接続を開きます。Web サーバーにはどの送信元アドレスが見えますか？', o: ['192.168.1.10:51000', '203.0.113.5:40001', '192.168.1.1:51000', '198.51.100.7:443'], a: 1,
        why: '出ていくときに SNAT がプライベートな送信元をルーターのパブリック IP とパブリックポートに書き換え、その対応付けを変換テーブルに記録します。' },
      { q: 'ホスト B も送信元ポート 51000 を使っています。ルーターは A と B への応答をどう区別しますか？', o: ['B の接続を破棄する', 'すべての応答を両方のホストに送る', 'B に別のパブリックポート（40002）を割り当てる', 'サーバーに別のポートを使うよう頼む'], a: 2,
        why: '各対応付けはパブリック側で一意です：A は :40001、B は :40002 を得るので、応答の宛先ポートでどのホストのものかが分かります。' },
      { q: 'インターネットから 203.0.113.5:8080 にパケットが届きましたが、対応付けもルールもありません。どうなりますか？', o: ['破棄される', 'LAN 上の最初のホストへ送られる', 'LAN 全体にブロードキャストされる', 'ルーター自身が応答する'], a: 0,
        why: 'NAT が受信パケットの送り先を知っているのは、既存の対応付けに一致する場合だけです。外部から突然来た通信には、ポートフォワード（DNAT）のルールが必要です。' },
      { q: '2 つのピアがそれぞれ自分の NAT の内側にあり、どちらも最初のパケットを受け入れません。P2P アプリは何を使いますか？', o: ['より大きな MTU', '両方のルーターの静的ルート', 'スロースタート', 'STUN による穴あけ、または TURN リレー'], a: 3,
        why: 'STUN は双方が互いに向けて対応付けを開くのを助けます。それが失敗したら、双方が TURN リレーに外向きに接続し、リレーが通信を転送します。' }
    ],
    tryit: {
      task: '<code>192.168.1.30</code> の Raspberry Pi がポート 22 で SSH を動かしています。<code>eth0</code> のパブリックポート <b>2222</b> をそこへ転送する <code>iptables</code> のルールを書き、さらに外部からテストするコマンドと変換を確認するコマンドを書きましょう。',
      hint: 'レッスンの <code>PREROUTING</code> チェーンの DNAT ルールをコピーし、ポートを変えます。FORWARD チェーンのポリシーが DROP なら、そこでも通信を許可する必要があります。',
      solution: [
        '# パブリックの :2222 を 192.168.1.30:22 へ転送',
        'iptables -t nat -A PREROUTING -i eth0 \\',
        '  -p tcp --dport 2222 \\',
        '  -j DNAT --to-destination 192.168.1.30:22',
        '# FORWARD がデフォルトで破棄する場合は通す',
        'iptables -A FORWARD -p tcp -d 192.168.1.30 \\',
        '  --dport 22 -j ACCEPT',
        '',
        '# LAN の外から:',
        'ssh -p 2222 pi@203.0.113.5',
        '# ルーター上で、現在の対応付けを見る:',
        'conntrack -L -p tcp --dport 2222'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'tcp-congestion': {
    quiz: [
      { q: 'スロースタートでは、最初の 4 RTT で cwnd が 1、2、4、8 と増えます。なぜ倍になるのですか？', o: ['受信側がもっと多くのデータを求めるから', 'ACK 1 つごとに 1 MSS 増え、RTT ごとにウィンドウ 1 つ分の ACK が戻ってくるから', '送信側が RTT ごとに 1 MSS ずつ足すから', 'ssthresh が RTT ごとに倍になるから'], a: 1,
        why: '確認応答されたセグメント 1 つごとに cwnd が 1 MSS 増えます。そのため 1 往復でウィンドウ 1 つ分の ACK が戻ると、ウィンドウは倍になります。' },
      { q: 'cwnd が 20 のときに重複 ACK が 3 つ届きました。レッスンの Reno 風のルールでは、新しい ssthresh と cwnd はいくつですか？', o: ['ssthresh 10, cwnd 10', 'ssthresh 16, cwnd 1', 'ssthresh 20, cwnd 21', 'ssthresh 10, cwnd 1'], a: 0,
        why: '損失時は ssthresh = cwnd // 2 = 10 となり、cwnd は ssthresh に設定されるので、どちらも 10 になります。' },
      { q: 'その損失の後、cwnd が再び倍にならず 10、11、12、13 と増えるのはなぜですか？', o: ['リンクが遅くなったから', '受信ウィンドウがいっぱいだから', 'cwnd が ssthresh 未満ではないので、輻輳回避で RTT ごとに +1 MSS になるから', 'スロースタートは接続ごとに 1 回しか許されないから'], a: 2,
        why: '倍増は cwnd &lt; ssthresh の間だけです。cwnd = ssthresh = 10 では、送信側は加算的増加の段階にあります。' },
      { q: 'AIMD の「ノコギリ波」は何を表していますか？', o: ['適応的な入力、管理された遅延', 'セグメントを足し、ACK で掛ける', '常に増やし、決して減らさない', '加算的増加（RTT ごとに +1）、乗算的減少（損失で半分）'], a: 3,
        why: '直線的な増加と損失のたびの半減によって、ウィンドウはゆっくり上がって急に下がります。これがレッスンのノコギリ波の形です。' }
    ],
    tryit: {
      task: '<b>タイムアウト</b>（RTO）は重複 ACK 3 つより深刻です：TCP は <code>ssthresh = cwnd // 2</code> とし、<code>cwnd</code> を <b>1</b> に戻します。RTT 9 がタイムアウトになるようにレッスンのシミュレーションを変更し、16 回の RTT それぞれで送られたウィンドウを出力しましょう。',
      hint: '同じループのままにします。損失の分岐で、<code>cwnd = ssthresh</code> の代わりに <code>cwnd = 1</code> を設定します。すると cwnd が新しい ssthresh に達するまで、スロースタートが再び動きます。',
      solution: [
        'cwnd, ssthresh = 1, 16',
        'TIMEOUT = {9}',
        'sent = []',
        'for rtt in range(1, 17):',
        '    sent.append(cwnd)',
        '    if rtt in TIMEOUT:',
        '        ssthresh = cwnd // 2   # 20 // 2 = 10',
        '        cwnd = 1               # 1 MSS に戻す',
        '    elif cwnd < ssthresh:',
        '        cwnd *= 2              # スロースタート',
        '    else:',
        '        cwnd += 1              # 輻輳回避',
        'print(sent)',
        '# [1, 2, 4, 8, 16, 17, 18, 19, 20,',
        '#  1, 2, 4, 8, 16, 17, 18]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'http2-http3': {
    quiz: [
      { q: '1 本の接続で HTTP/1.1 を使うと、C（logo.png）が A（style.css）の後ろで待たされるのはなぜですか？', o: ['C のほうが大きなファイルだから', '1 本の接続は応答を 1 つずつ、順番に運ぶから', 'サーバーが C を見つけるのが遅いから', '画像は常に最後に読み込まれるから'], a: 1,
        why: 'HTTP/1.1 には多重化がありません。1 本の接続では、A が完了するまで C は始められません。ブラウザは回避策として追加の接続を開きます。' },
      { q: 'HTTP/2 で、A2 を運ぶパケットが失われました。再送されるまで止まるストリームはどれですか？', o: ['A、B、C：TCP はバイトを厳密に順番どおりに届けるから', 'A だけ', 'B と C だけ', 'なし：HTTP/2 がフレームを自分で再送するから'], a: 0,
        why: 'すべてのストリームが 1 本の TCP バイトストリームを共有しています。穴があると、どのストリームのものでも、その後のバイトがすべて止まります：トランスポート層での HOL ブロッキングです。' },
      { q: 'HTTP/3 で同じパケットが失われました。何が待たされますか？', o: ['穴の後ろのすべて', '何もない。QUIC はパケットを失わないから', 'ストリーム A だけ。B と C はすぐに届けられる', 'ストリーム C だけ'], a: 2,
        why: 'QUIC はストリームごとにデータを順序付けるので、ストリーム A の損失は A だけを止めます。' },
      { q: 'RTT は 100 ms です。TCP + TLS 1.3 では最初のリクエストまでに 2 RTT、QUIC では 1 RTT かかります。HTTP/3 は最初のリクエストをどれだけ早く送れますか？', o: ['0 ms', '50 ms', '200 ms', '100 ms'], a: 3,
        why: '1 往復分が節約されます：2 × 100 − 1 × 100 = 100 ms（再開した QUIC 接続なら 0-RTT でデータを送れます）。' }
    ],
    tryit: {
      task: '<code>waiting(mux, lost, quic)</code> を書きましょう。<code>mux</code> は <code>"A1"</code>（ストリームの文字 + 番号）のようなフレームの送信順です。<code>lost</code> の後にあり、それを待たなければならないフレームを返します：TCP ではすべて、QUIC では同じストリームのフレームだけです。',
      hint: '<code>mux.index(lost)</code> の後ろでリストをスライスします。フレームのストリームは最初の文字 <code>f[0]</code> です。',
      solution: [
        'MUX = ["A1", "B1", "C1", "A2", "B2",',
        '       "C2", "A3", "B3", "C3"]',
        '',
        'def waiting(mux, lost, quic):',
        '    after = mux[mux.index(lost) + 1:]',
        '    if not quic:',
        '        return after       # TCP: 順序どおりのバイト',
        '    return [f for f in after if f[0] == lost[0]]',
        '',
        'print(waiting(MUX, "A2", quic=False))',
        '# [\'B2\', \'C2\', \'A3\', \'B3\', \'C3\']',
        'print(waiting(MUX, "A2", quic=True))',
        '# [\'A3\']'
      ].join('\n'),
      lang: 'python'
    }
  }
});
