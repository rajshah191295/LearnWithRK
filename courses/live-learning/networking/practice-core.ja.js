/* Networking track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (scenes.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'osi-layers': {
    quiz: [
      { q: '送信側のスタックを<b>下る</b>とき、各層は上の層からのデータに何をしますか？', o: ['上の層のヘッダーを取り外す', '自分のヘッダーで包む（リンク層はトレーラーも付ける）', '暗号化する', 'すぐにビットに分割する'], a: 1,
        why: 'これがカプセル化です：HTTP のデータは TCP セグメントに、それが IP パケットに、さらに FCS トレーラー付きの Ethernet フレームに入ります。' },
      { q: '<b>ポート番号</b> 51514 → 80 を運ぶのはどのヘッダーですか？', o: ['Ethernet', 'IP', 'TCP', 'HTTP'], a: 2,
        why: 'ポートはトランスポート層のものです。IP はアドレスを、Ethernet は MAC アドレスを運びます。' },
      { q: '<b>インターネット</b>（IP）層での単位は何と呼ばれますか？', o: ['フレーム', 'セグメント', 'パケット', 'ビット'], a: 2,
        why: 'トランスポート → セグメント、インターネット → パケット、リンク → フレーム。回線上を流れるのはビットです。' },
      { q: 'OSI の 7 層は TCP/IP の 4 層にどう対応しますか？', o: ['OSI 5–7 → アプリケーション、4 → トランスポート、3 → インターネット、1–2 → リンク', '1 対 1 で、3 つの層が余る', 'OSI 1–3 → アプリケーション、4–7 → リンク', 'OSI 7 → アプリケーションのみ、1–6 → リンク'], a: 0,
        why: 'セッション、プレゼンテーション、アプリケーションは TCP/IP のアプリケーション層にまとめられ、データリンクと物理はリンク層になります。' }
    ],
    tryit: {
      task: 'Ethernet 上の TCP/IPv4 パケット 1 つについて、回線上のバイト数を返す <code>wire_size(payload)</code> を書きましょう：Ethernet ヘッダー 14 B、IPv4 20 B、TCP 20 B、FCS 4 B。<code>len("GET / HTTP/1.1")</code> バイトと 1,460 バイトについて、サイズとヘッダーが占める割合を出力します。',
      hint: 'オーバーヘッドは 14 + 20 + 20 + 4 = 58 B。割合 = オーバーヘッド / 合計。',
      solution: [
        'HDR = {"eth": 14, "ip": 20, "tcp": 20, "fcs": 4}',
        '',
        'def wire_size(payload):',
        '    return payload + sum(HDR.values())',
        '',
        'for p in (len("GET / HTTP/1.1"), 1460):',
        '    total = wire_size(p)',
        '    share = (total - p) / total',
        '    print(p, total, f"{share:.0%} header")',
        '# 14 72 81% header',
        '# 1460 1518 4% header'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ip-subnetting': {
    quiz: [
      { q: '<b>192.168.1.130/26</b> のネットワークアドレスは何ですか？', o: ['192.168.1.0', '192.168.1.128', '192.168.1.130', '192.168.1.192'], a: 1,
        why: '130 AND 192 = 128。マスクが 6 つのホストビットを 0 にするので、192.168.1.128 が残ります。' },
      { q: '<b>/26</b> で使えるホストはいくつですか？', o: ['64', '62', '26', '254'], a: 1,
        why: '32 − 26 = 6 ホストビット → 2⁶ = 64 アドレス。ネットワークアドレスとブロードキャストアドレスを引いて 62。' },
      { q: 'ホスト 192.168.1.130/26 が <b>192.168.1.200</b> に送ります。どうなりますか？', o: ['LAN 上で直接届けられる', 'プライベートアドレスとして破棄される', 'デフォルトゲートウェイへ送られる。200 AND 192 = 192 ≠ 128 だから', 'ブロードキャストアドレスへ送られる'], a: 2,
        why: '宛先をマスクすると 192.168.1.192 になり、別の /26 なので、ホストはゲートウェイに渡します。' },
      { q: '次のうち、プライベート（RFC 1918）の範囲<b>ではない</b>ものはどれですか？', o: ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '203.0.113.0/24'], a: 3,
        why: '203.0.113.0/24 はドキュメント用の範囲で、LAN 内で再利用される 3 つのプライベートブロックの 1 つではありません。' }
    ],
    tryit: {
      task: 'Python の <code>ipaddress</code> モジュールを使い、<code>192.168.1.130/26</code> のネットワーク、ブロードキャスト、最初と最後の使えるホスト、ホスト数を出力しましょう。次に <code>same_net(a, b, prefix)</code> を書き、.150（直接）と .200（ゲートウェイ経由）を確認します。',
      hint: '<code>ipaddress.ip_interface("192.168.1.130/26").network</code> でネットワークが、<code>list(net.hosts())</code> で使えるホストが得られます。',
      solution: [
        'import ipaddress as ipa',
        '',
        'net = ipa.ip_interface("192.168.1.130/26").network',
        'hosts = list(net.hosts())',
        'print(net, net.broadcast_address)  # .128/26 .191',
        'print(hosts[0], hosts[-1], len(hosts))  # .129 .190 62',
        '',
        'def same_net(a, b, prefix):',
        '    na = ipa.ip_network(f"{a}/{prefix}", strict=False)',
        '    return ipa.ip_address(b) in na',
        '',
        'print(same_net("192.168.1.130", "192.168.1.150", 26))  # True',
        'print(same_net("192.168.1.130", "192.168.1.200", 26))  # False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'dns': {
    quiz: [
      { q: 'キャッシュが空の再帰リゾルバーは、どの順にサーバーへ尋ねますか？', o: ['権威 → TLD → ルート', 'ルート → TLD（.com）→ 権威', 'TLD → ルート → 権威', '3 つすべてに同時に尋ねる'], a: 1,
        why: 'ルートは .com のサーバーを紹介し、そこが example.com 自身のネームサーバーを紹介し、そのネームサーバーがレコードを持っています。' },
      { q: 'レコードの TTL は 3600 で、58 s 後に同じ名前がもう一度問い合わされます。どうなりますか？', o: ['たどる手順がすべて繰り返される', 'TTL が切れるまで応答が拒否される', 'ブラウザがルートに直接尋ねる', 'リゾルバーがキャッシュから TTL 3542 で答える'], a: 3,
        why: 'キャッシュしたレコードはまだ有効です。残り TTL は 3600 − 58 = 3542 s で、クエリはほぼ 0 ms で済みます。' },
      { q: '名前を <b>IPv6</b> アドレスに対応付けるレコードタイプはどれですか？', o: ['AAAA', 'A', 'CNAME', 'MX'], a: 0,
        why: 'A は IPv4、AAAA は IPv6、CNAME は別名、MX はメールサーバーを指定します。' },
      { q: 'ルートサーバーと TLD サーバーは、リゾルバーに何を返しますか？', o: ['最終的な IP アドレス', 'エラーになる', '紹介（referral）：次に尋ねるネームサーバー', 'ゾーン全体のコピー'], a: 2,
        why: '答えは知りません。次のレベルのネームサーバー（NS レコード）を示して委任します。' }
    ],
    tryit: {
      task: 'リゾルバーのキャッシュをシミュレートしましょう。<code>(ip, ttl_left, ms)</code> を返す <code>lookup(name, now)</code> を書きます：ミスのときは「たどって」（48 ms）、TTL 3600 でレコードをキャッシュします。ヒットのときは残り TTL と 0 ms を返します。レッスンで確認：t=0 と t=58 で検索します。',
      hint: '<code>cache[name] = (ip, expires_at)</code> を保存します。<code>now &lt; expires_at</code> ならヒットで、残り TTL = <code>expires_at - now</code> です。',
      solution: [
        'ZONE = {"example.com": ("203.0.113.10", 3600)}',
        'cache = {}',
        '',
        'def lookup(name, now):',
        '    if name in cache and now < cache[name][1]:',
        '        ip, exp = cache[name]',
        '        return ip, exp - now, 0          # ヒット',
        '    ip, ttl = ZONE[name]                 # ルート -> TLD -> 権威',
        '    cache[name] = (ip, now + ttl)',
        '    return ip, ttl, 48',
        '',
        'print(lookup("example.com", 0))   # (..10, 3600, 48)',
        'print(lookup("example.com", 58))  # (..10, 3542, 0)',
        'print(lookup("example.com", 3600))  # 期限切れ: 48 ms'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tcp-handshake': {
    quiz: [
      { q: 'クライアントが SYN seq=1000 を送ります。SYN-ACK はどの <b>ack</b> 番号を持ちますか？', o: ['1000', '1001', '5000', '5001'], a: 1,
        why: 'ACK 番号は次に期待するバイトです。SYN は 1 バイトと数えるので、サーバーは 1001 を期待します。' },
      { q: 'セグメント B（seq 1101）が失われ、C（seq 1201）が届きます。サーバーは何を ACK しますか？', o: ['ack=1301', 'ack=1201', 'もう一度 ack=1101（重複 ACK）', 'B が届くまで何も返さない'], a: 2,
        why: 'TCP は、欠けている次の順番のバイトを確認応答します。C はバッファされますが、B が穴を埋めるまで ACK は 1101 のままです。' },
      { q: 'B が再送された後、<b>ack=1301</b> 1 つで足りるのはなぜですか？', o: ['ACK は累積的：1301 はそれより前のすべてのバイト、つまり B と C を確認する', 'サーバーが C を忘れたから', '最後のセグメントだけが ACK を必要とするから', 'クライアントがそれを求めたから'], a: 0,
        why: '累積 ACK は「1300 までをすべて受け取った」という意味で、B とバッファされた C の両方を含みます。' },
      { q: 'データグラムが失われると、UDP は何をしますか？', o: ['タイムアウト後に再送する', 'NAK で送信側に尋ねる', '何もしない — 単に消える', '接続を閉じる'], a: 2,
        why: 'UDP にはハンドシェイクも ACK も再送もありません。回復はすべてアプリケーション次第です。' }
    ],
    tryit: {
      task: '受信側をシミュレートする <code>acks(segments, lost)</code> を書きましょう。<code>segments</code> は順に送られた <code>(seq, length)</code> のリストで、<code>lost</code> はそのリストの中で届かない<b>位置</b>の集合です。届いたセグメントごとに送られる ACK 番号（累積で、順序外のデータはバッファする）を返します。レッスンで確認：開始は 1001、100 バイトのセグメント 3 つ、B が失われる。',
      hint: '<code>expected</code> と、順序外のセグメントのバッファを持ちます。セグメントが穴を埋めたら、バッファにあるものも含めて <code>expected</code> を進めます。',
      solution: [
        'def acks(segments, lost, expected=1001):',
        '    buf, out = {}, []',
        '    for i, (seq, n) in enumerate(segments):',
        '        if i in lost:',
        '            continue',
        '        buf[seq] = n',
        '        while expected in buf:',
        '            expected += buf.pop(expected)',
        '        out.append(expected)',
        '    return out',
        '',
        'segs = [(1001, 100), (1101, 100), (1201, 100)]',
        'print(acks(segs, {1}))       # [1101, 1101]',
        'resend = segs + [(1101, 100)]',
        'print(acks(resend, {1}))     # [1101, 1101, 1301]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'http': {
    quiz: [
      { q: 'HTTP/1.1 リクエストのヘッダーの終わりを示すものは何ですか？', o: ['Content-Length ヘッダー', '空行', 'TCP 接続のクローズ', 'セミコロン'], a: 1,
        why: 'ヘッダーはテキストの行で、空行（CRLF CRLF）が終わりを示します。ボディがあればその後に続きます。' },
      { q: 'クライアントは、ボディが 1256 バイトだとどうやって知りますか？', o: ['サーバーがその後で接続を閉じるから', 'ステータスコードから', 'HTML から推測する', '<code>Content-Length: 1256</code> ヘッダーから'], a: 3,
        why: 'Content-Length は読み取るボディのバイト数を正確に伝えるので、接続の再利用も可能になります。' },
      { q: '2 回目のリクエストが <code>Cookie: sid=a1b2</code> を送るのはなぜですか？', o: ['サーバーが最初の応答の <code>Set-Cookie</code> で設定したから', 'curl が作り出すから', 'すべての GET リクエストに含まれるから', 'TLS が追加するから'], a: 0,
        why: '最初の応答に Set-Cookie が含まれていました。クライアントはそれを保存し、そのサイトへの以後のリクエストで送り返します。' },
      { q: '応答が <b>503 Service Unavailable</b> でした。誰の問題ですか？', o: ['クライアント側：リクエストを直す', '誰のものでもない：リダイレクトだ', 'サーバー側：5xx はサーバーエラー', 'ボディなしの成功を意味する'], a: 2,
        why: '2xx は成功、3xx はリダイレクト、4xx はクライアントエラー、5xx はサーバーエラー。503 は通常、過負荷かメンテナンス中を意味します。' }
    ],
    tryit: {
      task: '生の HTTP/1.1 レスポンスを <code>(status_code, headers_dict, body)</code> に分ける <code>parse_response(raw)</code> と、"success"、"redirect"、"client error"、"server error" のいずれかを返す <code>family(code)</code> を書きましょう。小さな 200 と 404 のレスポンスで試します。',
      hint: '<code>"\\r\\n\\r\\n"</code> で 1 回だけ分割して、ヘッダー部とボディにします。ヘッダー部の最初の行がステータス行です：<code>"HTTP/1.1 200 OK"</code>。',
      solution: [
        'def parse_response(raw):',
        '    head, body = raw.split("\\r\\n\\r\\n", 1)',
        '    lines = head.split("\\r\\n")',
        '    code = int(lines[0].split()[1])',
        '    hdrs = dict(l.split(": ", 1) for l in lines[1:])',
        '    return code, hdrs, body',
        '',
        'def family(code):',
        '    return {2: "success", 3: "redirect",',
        '            4: "client error",',
        '            5: "server error"}[code // 100]',
        '',
        'raw = ("HTTP/1.1 404 Not Found\\r\\n"',
        '       "Content-Length: 18\\r\\n\\r\\n"',
        '       "<h1>Not Found</h1>")',
        'code, h, body = parse_response(raw)',
        'print(code, family(code), h["Content-Length"])',
        '# 404 client error 18'
      ].join('\n'),
      lang: 'python'
    }
  },

  'routing': {
    quiz: [
      { q: 'R1 にはルート 0.0.0.0/0、10.1.0.0/16、10.1.2.0/24 があります。<b>10.1.2.7</b> にはどれが使われますか？', o: ['0.0.0.0/0。最初にあるから', '10.1.0.0/16。真ん中にあるから', '10.1.2.0/24。最も長く一致するプレフィックスだから', '3 つすべてをラウンドロビンで'], a: 2,
        why: '3 つとも一致し、ルーターは最も具体的なものを選びます：/24 は /16 に勝ち、/16 は /0 に勝ちます。' },
      { q: 'TTL 64 で出発したパケットが 3 台のルーターを通過します。到着時の TTL は？', o: ['64', '63', '61', '67'], a: 2,
        why: '各ルーターが 1 を引きます：64 − 3 = 61。' },
      { q: '<code>traceroute</code> はどうやって各ホップを見つけますか？', o: ['すべてのルーターにテーブルを尋ねる', 'TTL 1、2、3… のプローブを送り、それを破棄した各ルーターが ICMP time exceeded で応答する', '各ルーターの DNS レコードを読む', '宛先に何度も ping する'], a: 1,
        why: 'TTL が 0 になったプローブは破棄され、そのルーターが報告を返します。これで経路が 1 ホップずつ明らかになります。' },
      { q: 'R1–R2 間のリンクが落ち、/24 のルートが取り下げられました。10.1.2.7 宛ての通信はどこへ行きますか？', o: ['どこにも行かず破棄される', 'R4 経由。/16 が今や最長一致だから', 'ノート PC に戻る', 'ISP のデフォルトルートへ'], a: 1,
        why: '/24 がなくなると、R4 経由の /16 が残る中で最も具体的なルートになるので、パケットは R4 を通るように経路が変わります。' }
    ],
    tryit: {
      task: '最長プレフィックス一致を行う <code>next_hop(table, dst)</code> を書きましょう。<code>table</code> は <code>(prefix, next_hop)</code> のリストです。レッスンの R1 のテーブルを使って 10.1.2.7 と 8.8.4.4 を確認し、次に /24 のルートを削除して、もう一度 10.1.2.7 を確認します。',
      hint: '<code>ipaddress</code> で <code>ip_address(dst) in ip_network(prefix)</code> となるルートを残し、<code>prefixlen</code> が最大のものを選びます。',
      solution: [
        'import ipaddress as ipa',
        '',
        'def next_hop(table, dst):',
        '    d = ipa.ip_address(dst)',
        '    hits = [(ipa.ip_network(p), hop)',
        '            for p, hop in table',
        '            if d in ipa.ip_network(p)]',
        '    return max(hits, key=lambda h: h[0].prefixlen)[1]',
        '',
        'r1 = [("0.0.0.0/0", "ISP"),',
        '      ("10.1.0.0/16", "R4"),',
        '      ("10.1.2.0/24", "R2")]',
        'print(next_hop(r1, "10.1.2.7"))      # R2',
        'print(next_hop(r1, "8.8.4.4"))       # ISP',
        'print(next_hop(r1[:2], "10.1.2.7"))  # R4'
      ].join('\n'),
      lang: 'python'
    }
  }
});
