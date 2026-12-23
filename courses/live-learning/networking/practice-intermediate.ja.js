/* Networking track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tcp-vs-udp': {
    quiz: [
      { q: '更新 #3 が失われました。<b>TCP</b> では、なぜ #4–#6 がすぐにゲームに届かないのですか？', o: ['TCP が重複として破棄するから', 'TCP はバイトを順番どおりにアプリへ渡すため、#3 が再送されるまでバッファで待つから', '送信側が #3 の ACK を受けるまで送信を止めるから', 'UDP の通信が帯域を使っているから'], a: 1,
        why: 'これが HOL ブロッキングです。すでに届いたデータが、失われたセグメントの穴の後ろで止められます。' },
      { q: 'レッスンで、プレイヤーが見る最長のフリーズは TCP と UDP でそれぞれどれだけですか？', o: ['250 ms と 100 ms', '200 ms と 50 ms', '340 ms と 290 ms', 'どちらも同じ'], a: 0,
        why: 'TCP：#2 が 90 ms、その後 340 ms まで何も届かない（250 ms）。UDP：#2 が 90 ms、その後 #4 が 190 ms（100 ms）。' },
      { q: 'IPv4 で 20 B のデータを送るとき、UDP パケット 1 つの大きさは？', o: ['28 B', '40 B', '48 B', '60 B'], a: 2,
        why: 'データ 20 B + IPv4 ヘッダー 20 B + UDP ヘッダー 8 B = 48 B。TCP の 20 B のヘッダーなら 60 B です。' },
      { q: 'サーバーのコードが <code>if n &lt;= last: continue</code> を確認するのはなぜですか？', o: ['各パケットに ACK するため', '送信側を遅くするため', 'UDP は古いデータグラムや重複を届けることがあり、古い更新を無視する必要があるため', '閉じた接続を検出するため'], a: 2,
        why: 'UDP は順序を保証しません。シーケンス番号があれば、アプリは最新の位置だけを残し、それより古いものを捨てられます。' }
    ],
    tryit: {
      task: '<code>deliver(n, every, delay, lost, rto)</code> を書き、各更新が TCP と UDP でアプリに届く時刻を返してください（失われた UDP の更新は <code>None</code>）。次に、それぞれの最長の間隔を計算します。レッスンで確認：更新 6 回、50 ms ごと、遅延 40 ms、インデックス 2 の更新が失われ、タイムアウト 200 ms。',
      hint: '到着 = 送信時刻 + 遅延（TCP では失われたものに rto を加える）。TCP の配送は到着時刻の累積最大値です。欠けた更新を追い越せるものはないからです。',
      solution: [
        'def deliver(n, every, delay, lost, rto):',
        '    arr = [i * every + delay for i in range(n)]',
        '    arr[lost] += rto                 # TCP の再送',
        '    tcp, top = [], 0',
        '    for t in arr:',
        '        top = max(top, t)',
        '        tcp.append(top)',
        '    udp = [None if i == lost else t',
        '           for i, t in enumerate(arr)]',
        '    return tcp, udp',
        '',
        'def gap(times):',
        '    got = [t for t in times if t is not None]',
        '    return max(b - a for a, b in zip(got, got[1:]))',
        '',
        'tcp, udp = deliver(6, 50, 40, 2, 200)',
        'print(tcp, gap(tcp))  # [40, 90, 340, ...] 250',
        'print(udp, gap(udp))  # [40, 90, None, ...] 100'
      ].join('\n'),
      lang: 'python'
    }
  },

  'switching-arp': {
    quiz: [
      { q: 'ホスト A は B の IP（同じ /24）を知っていますが、MAC は知りません。何を送りますか？', o: ['DNS クエリ', 'ブロードキャスト MAC ff:ff:ff:ff:ff:ff への ARP リクエスト', 'ゲートウェイへの ICMP ping', 'MAC が空の、B の IP 宛てのフレーム'], a: 1,
        why: 'ARP はローカルネットワークの全員に「192.168.1.20 を持つのは誰？」と尋ね、持ち主だけが答えます。' },
      { q: 'スイッチは MAC テーブルをどうやって埋めますか？', o: ['管理者がすべてのエントリーを入力する', 'ルーターに尋ねる', 'ARP の応答からだけ学ぶ', '各フレームの<b>送信元</b> MAC を読み、入ってきたポートを記録する'], a: 3,
        why: 'スイッチは送信元アドレスから受動的に学習するので、A のリクエストの後には A がポート 1 にいると分かります。' },
      { q: 'スイッチが一度も見たことのない宛先 MAC のフレームが届きました。どうしますか？', o: ['破棄する', '送信元に送り返す', '他のすべてのポートにフラッディングする', 'MAC を学習するまで待つ'], a: 2,
        why: '宛先不明のユニキャストとブロードキャストのフレームはフラッディングされます。宛先が応答するとそのポートが学習され、以後のフレームはそこだけに送られます。' },
      { q: 'A が別のネットワークにある 198.51.100.7 に ping します。フレームの宛先にはどの MAC が入りますか？', o: ['ゲートウェイの MAC', '198.51.100.7 の MAC', 'ブロードキャスト MAC', 'A 自身の MAC'], a: 0,
        why: 'フレームはローカルネットワーク内しか移動しません。A はゲートウェイの MAC 宛てに送り、IP ヘッダーには引き続き遠くのホストが書かれています。' }
    ],
    tryit: {
      task: '学習スイッチをシミュレートしましょう。<code>handle(table, in_port, src, dst, ports)</code> を書き、<code>src → in_port</code> を学習して、フレームを送り出すポートのリストを返します。レッスンを再現：A の ARP ブロードキャストがポート 1 から、B の応答がポート 3 から入り、次に A から B への ping。',
      hint: 'まず学習します。<code>dst</code> が既知ならそのポート 1 つに送り、そうでなければ（またはブロードキャストなら）<code>in_port</code> 以外のすべてのポートにフラッディングします。',
      solution: [
        'BC = "ff:ff:ff:ff:ff:ff"',
        'A, B = "02:..:0a", "02:..:14"',
        '',
        'def handle(table, in_port, src, dst, ports):',
        '    table[src] = in_port               # 学習',
        '    if dst != BC and dst in table:',
        '        return [table[dst]]',
        '    return [p for p in ports if p != in_port]',
        '',
        'mac, ports = {}, [1, 2, 3, 4]',
        'print(handle(mac, 1, A, BC, ports))  # [2, 3, 4]',
        'print(handle(mac, 3, B, A, ports))   # [1]',
        'print(handle(mac, 1, A, B, ports))   # [3]',
        'print(mac)  # {A: 1, B: 3}'
      ].join('\n'),
      lang: 'python'
    }
  },

  'firewalls': {
    quiz: [
      { q: '192.0.2.50 からの SSH パケットはどのルールにも一致しません。その扱いを決めるのは何ですか？', o: ['リストの最後のルール', '常に受け入れられる', '最初の ACCEPT ルール', 'チェーンのデフォルトポリシー（ここでは DROP）'], a: 3,
        why: '何も一致しないときは、<code>iptables -P INPUT DROP</code> で設定したポリシーが適用されます。' },
      { q: 'ポート 40123 を開けるルールがないのに、サーバー自身の DNS クエリが応答を受け取れるのはなぜですか？', o: ['UDP はフィルターされないから', 'ルール 1 が、conntrack がすでに知っている接続（ESTABLISHED）のパケットを受け入れるから', 'ループバックの通信は許可されているから', 'DNS の応答はポート 443 を使うから'], a: 1,
        why: 'ステートフルなファイアウォールは外向きのクエリを覚えているので、応答は確立済みのフローの一部と認識されます。' },
      { q: '誰かが <code>iptables -I INPUT 1 -p tcp -j DROP</code> を実行しました。HTTPS はどうなりますか？', o: ['破棄される。新しいルールが先頭にあり、すべての TCP に一致するから', '何も変わらない。:443 の ACCEPT ルールが引き続き勝つ', '新しい接続が遅くなるだけ', 'ポートがないのでルールは無視される'], a: 0,
        why: '最初の一致が勝ちます。先頭に挿入した広いルールは、その下のより具体的なルールをすべて隠します。' },
      { q: 'サーバーが DROP の代わりに <b>REJECT --reject-with tcp-reset</b> を使うと、クライアントには何が見えますか？', o: ['長いタイムアウト', '403 ページ', '即座の「connection refused」', 'まったく増えない'], a: 2,
        why: 'REJECT は TCP リセットで応答するので、クライアントはすぐに失敗します。DROP は何も返さず、クライアントはタイムアウトするまで再試行します。' }
    ],
    tryit: {
      task: '小さなルールエンジンを書きましょう。<code>decide(rules, pkt, policy)</code> は、アクションと、最初に一致したルールの番号（1 始まり）を返します（一致しなければ <code>"policy"</code>）。ルールとパケットは dict で、ルールにないキーは何にでも一致します。レッスンの 5 つのパケットを再現しましょう。',
      hint: 'ルールが一致するのは、ルールが持つすべてのキーがパケットの値と等しいときです。送信元の範囲は <code>pkt["src"].startswith(rule["src"])</code> で比較します。',
      solution: [
        'RULES = [',
        '    {"state": "ESTABLISHED", "do": "ACCEPT"},',
        '    {"iface": "lo", "do": "ACCEPT"},',
        '    {"proto": "tcp", "dport": 443, "do": "ACCEPT"},',
        '    {"proto": "tcp", "dport": 22,',
        '     "src": "198.51.100.", "do": "ACCEPT"},',
        '    {"proto": "tcp", "dport": 5432, "do": "DROP"}]',
        '',
        'def matches(r, p):',
        '    for k, v in r.items():',
        '        if k == "do":',
        '            continue',
        '        if k == "src" and not p[k].startswith(v):',
        '            return False',
        '        if k != "src" and p.get(k) != v:',
        '            return False',
        '    return True',
        '',
        'def decide(rules, pkt, policy="DROP"):',
        '    for i, r in enumerate(rules, 1):',
        '        if matches(r, pkt):',
        '            return r["do"], i',
        '    return policy, "policy"',
        '',
        'web = {"src": "192.0.2.50", "proto": "tcp",',
        '       "dport": 443, "state": "NEW"}',
        'print(decide(RULES, web))   # (ACCEPT, 3)',
        'bad = [{"proto": "tcp", "do": "DROP"}] + RULES',
        'print(decide(bad, web))     # (DROP, 1)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'websockets': {
    quiz: [
      { q: 'WebSocket 接続はどのように始まりますか？', o: ['特別な TCP フラグで', 'UDP データグラムで', 'ws レコードの DNS 検索で', '<code>Upgrade: websocket</code> を持つ HTTP GET と、それに対する <code>101 Switching Protocols</code> の応答で'], a: 3,
        why: '普通の HTTP として始まるので、同じポートとプロキシを通過できます。101 の応答で接続が WebSocket フレームに切り替わります。' },
      { q: '2 s ごとのポーリングでは、新しいメッセージはブラウザに表示されるまで平均どれくらい待ちますか？', o: ['0 s', '1 s', '2 s', '4 s'], a: 1,
        why: 'メッセージは 2 回のポーリングの間のどの瞬間にも現れうるので、平均では間隔の半分待ちます：2 ÷ 2 = 1 s。' },
      { q: 'ブラウザがテキスト「hi」を 1 つのフレームで送ります。フレームは何バイトですか？', o: ['2 B', '4 B', '8 B', '520 B'], a: 2,
        why: 'ヘッダー 2 B + マスク 4 B（ブラウザ → サーバーのフレームはすべてマスクされる）+ ペイロード 2 B = 8 B。' },
      { q: 'WebSocket のピアが ping / pong フレームを送るのはなぜですか？', o: ['アイドルの接続がプロキシや NAT に閉じられるのを防ぎ、相手の停止を検出するため', '帯域幅を測るため', 'データを暗号化するため', '欠けたフレームを要求するため'], a: 0,
        why: '途中の機器はアイドルに見える接続を切ります。定期的な ping で経路を開いたままにでき、相手がいなくなったときにすぐ分かります。' }
    ],
    tryit: {
      task: '1 分間のチャットのコストを比べましょう。合計バイト数を返す <code>polling(window, every, req)</code> と <code>websocket(req, msgs, frame)</code>、短いテキストフレーム用の <code>frame_len(payload, masked)</code> を書きます。レッスンで確認：60 s、520 B のポーリングを 2 s ごと、「hello」のメッセージ 3 件。',
      hint: 'ポーリングは <code>window / every</code> 回のリクエストを送ります。短いフレームはヘッダー 2 バイト、マスクありならマスク 4 バイト、それにペイロードを足したものです。',
      solution: [
        'def polling(window, every, req):',
        '    return int(window / every) * req',
        '',
        'def frame_len(payload, masked):',
        '    return 2 + (4 if masked else 0) + len(payload)',
        '',
        'def websocket(req, msgs, frame):',
        '    return req + msgs * frame       # ハンドシェイク 1 回',
        '',
        'srv = frame_len(b"hello", masked=False)  # 7',
        'print(polling(60, 2, 520))        # 15600',
        'print(websocket(520, 3, srv))     # 541',
        'print(frame_len(b"hi", masked=True))  # 8'
      ].join('\n'),
      lang: 'python'
    }
  }
});
