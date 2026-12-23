/* Networking track — quiz + Try-it for the Real-world lessons (realworld.js).
 * Format: see player.js renderPractice. Numbers match the lessons' data. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nw-slow-website': {
    quiz: [
      { q: '<code>curl -w</code> が <code>time_connect 0.220</code> と <code>time_appconnect 0.580</code> を表示しました。TLS ハンドシェイクにかかった時間は？', o: ['580 ms', '220 ms', '360 ms', '800 ms'], a: 2,
        why: 'curl の時間は開始からの累積です。TLS のフェーズは差です：0.580 − 0.220 = 0.360 s。' },
      { q: 'RTT は 180 ms です。TLS 1.2 の新しい HTTPS リクエストには TCP（1 RTT）、TLS（2 RTT）、リクエスト（1 RTT）が必要です。純粋に距離による時間はどれだけですか？', o: ['720 ms', '180 ms', '360 ms', '540 ms'], a: 0,
        why: '4 回のラウンドトリップ × 180 ms = 720 ms。サーバーの処理やダウンロードの時間はまだ含みません。' },
      { q: 'ウォーターフォールには、ダウンロード 1600 ms、待ち 420 ms（そのうちサーバーが 240 ms）、TLS 360 ms とあります。最も時間を節約できる変更はどれですか？', o: ['より速いデータベース', 'より多くの Web サーバー', 'より短いドメイン名', '応答の圧縮'], a: 3,
        why: '最も大きなバーから直します。gzip は 2.4 MB を 600 KB に縮め、1200 ms を節約しました。サーバーの 240 ms では、それほど節約できません。' },
      { q: '東京の CDN エッジが、キャッシュだけから想像されるより大きな効果を出したのはなぜですか？', o: ['ページを小さくしたから', 'すべてのラウンドトリップが短くなり、RTT が 180 ms から 20 ms に下がったから', 'TLS を無効にしたから', 'DNS 検索をなくしたから'], a: 1,
        why: 'TCP、TLS、リクエストがすべて近くのエッジとの間で行われるので、4 回のラウンドトリップがそれぞれ 180 ms ではなく 20 ms で済みます。' }
    ],
    tryit: {
      task: '<code>phases(t)</code> を書きましょう。<code>t</code> は <code>curl -w</code> の 5 つの累積時間（秒、順番どおり）を持ちます。各フェーズの長さ（ms）を dict で返し（<code>dns</code>、<code>tcp</code>、<code>tls</code>、<code>wait</code>、<code>download</code>）、最も大きいフェーズの名前を出力します。',
      hint: '直前の時間を変数に入れておき、新しい時間から引きます。<code>max(d, key=d.get)</code> は値が最大のキーを返します。',
      solution: [
        'T = {"dns": 0.040, "connect": 0.220, "tls": 0.580,',
        '     "ttfb": 1.000, "total": 2.600}',
        'NAMES = ["dns", "tcp", "tls", "wait", "download"]',
        '',
        'def phases(t):',
        '    prev, out = 0.0, {}',
        '    for name, mark in zip(NAMES, t.values()):',
        '        out[name] = round((mark - prev) * 1000)',
        '        prev = mark',
        '    return out',
        '',
        'p = phases(T)',
        'print(p)',
        '# {\'dns\': 40, \'tcp\': 180, \'tls\': 360,',
        '#  \'wait\': 420, \'download\': 1600}',
        'print(max(p, key=p.get))   # download'
      ].join('\n'),
      lang: 'python'
    }
  },

  'nw-dns-outage': {
    quiz: [
      { q: 'TTL 86400 のレコードがあります。あるリゾルバーが 05:00 にそれを取得し、レコードは 10:00 に変更されました。そのリゾルバーはいつまで旧 IP を返す可能性がありますか？', o: ['同じ日の 10:00', '翌日の 05:00', '翌日の 10:00', '誰かが再び尋ねるまでだけ'], a: 1,
        why: 'コピーは取得した時点から TTL の全期間有効です：05:00 + 24 時間 = 翌日の 05:00。' },
      { q: '<code>dig @ns1…</code> は新しい IP を表示するのに、ユーザーの 45% がまだ旧サーバーに届いています。なぜですか？', o: ['権威サーバーが間違っているから', 'ユーザーが IP を手入力したから', 'ユーザーのリゾルバーが、古い応答のキャッシュをまだ持っているから', 'DNS の変更には再起動が必要だから'], a: 2,
        why: 'ユーザーは権威サーバーではなく、自分のリゾルバーに尋ねます。各リゾルバーは TTL が切れるまで、キャッシュしたコピーを返します。' },
      { q: 'リゾルバーが <code>66600 IN A 203.0.113.20</code> と答えました。66600 は何ですか？', o: ['このリゾルバーのコピーが期限切れになるまでの残り秒数', 'レコードの ID', 'ユーザー数', 'クエリにかかったミリ秒数'], a: 0,
        why: 'dig は受け取ったコピーの残り TTL を表示します。66600 s は 18.5 時間です。' },
      { q: '最もリスクの少ないサーバー移行の計画はどれですか？', o: ['レコードを変更し、すぐに旧サーバーを停止する', 'TTL を 1 週間に上げてから、レコードを変更する', 'レコードを変更してから、TTL を下げる', '前日に TTL を 300 に下げ、レコードを変更し、旧サーバーをしばらく残してから停止する'], a: 3,
        why: '低い TTL は、変更の少なくとも旧 TTL 1 回分前から有効にして、長く残るコピーをすべて消す必要があります。旧サーバーは安全網として残します。' }
    ],
    tryit: {
      task: '各リゾルバーは <code>(name, share %, ago)</code> で、<code>ago</code> は変更の何分前にレコードを取得したかです。変更の <code>now</code> 分後にまだ旧 IP を返しているリゾルバーを、そのコピーが期限切れになる分とともに返す <code>stale(res, now, ttl)</code> を書きましょう。影響を受けるユーザーの割合と、最後のコピーが期限切れになる時刻を出力します。',
      hint: '<code>-ago</code> に取得したコピーは <code>-ago + ttl // 60</code> に期限切れになります。それが <code>now</code> より後なら古いコピーです。',
      solution: [
        'RES = [("ISP A", 35, 1430), ("ISP B", 25, 300),',
        '       ("mobile", 20, 60), ("office", 20, 1420)]',
        '',
        'def stale(res, now, ttl):',
        '    out = []',
        '    for name, share, ago in res:',
        '        expires = -ago + ttl // 60',
        '        if expires > now:',
        '            out.append((name, share, expires))',
        '    return out',
        '',
        's = stale(RES, 30, 86400)',
        'print(sum(x[1] for x in s), "% of users")   # 45',
        'print(max(x[2] for x in s), "min after")    # 1380',
        '# 10:00 の 1380 分後 = 翌日の 09:00',
        'print(stale(RES, 30, 300))   # TTL 300 なら []'
      ].join('\n'),
      lang: 'python'
    }
  },

  'nw-office-vpn': {
    quiz: [
      { q: '40 人がそれぞれ<b>フルトンネル</b>経由で 4.0 Mbps を使います。オフィスの上り回線は 100 Mbps です。負荷はどれくらいですか？', o: ['40%', '100%', '160%', '16%'], a: 2,
        why: '40 × 4.0 = 160 Mbps で、100 Mbps の 160% です。回線は過負荷になり、通話が固まります。' },
      { q: 'ノート PC で <code>AllowedIPs = 10.0.0.0/16</code> は何をしますか？', o: ['10.0.x.x 宛ての通信だけがトンネルを通る', 'すべての通信がトンネルを通る', '10.0.x.x のアドレスをブロックする', 'ノート PC にアドレス 10.0.0.0 を割り当てる'], a: 0,
        why: 'WireGuard のクライアントでは、AllowedIPs がトンネルへのルートになります。オフィスのプレフィックスだけが wg0 を使い、残りは直接出ていきます。' },
      { q: 'VPN は 10.0.0.0/16 を wg0 にルーティングし、自宅 Wi-Fi は 10.0.5.0/24 です。10.0.5.20 宛てのパケットはどこへ行きますか？', o: ['wg0。VPN が最後に設定されたから', 'wlan0。/24 のほうが長く一致するプレフィックスだから', '競合として破棄される', '両方のインターフェースに同時に'], a: 1,
        why: '最も具体的な（最も長い）一致プレフィックスが常に勝ちます。10.0.5.20/32 をトンネルに追加すれば /24 に勝ちます。' },
      { q: 'スプリットトンネルの主なリスクと、それを減らす一般的な方法は？', o: ['オフィスのアプリが遅くなる。より大きな上り回線を買う', 'バッテリーの持ちが短くなる。VPN をオフにする', 'DNS エラーが増える。hosts ファイルを使う', 'インターネットの通信がオフィスのセキュリティを通らない。DNS フィルタリングをトンネル内に残し、各ノート PC を保護する'], a: 3,
        why: 'スプリットトンネルでは、オフィスのファイアウォールは Web の通信をもう見ないので、保護は DNS フィルタリングと端末自体に移ります。' }
    ],
    tryit: {
      task: '<b>最長プレフィックス一致</b>を行う <code>lookup(dst, routes)</code> を書きましょう：<code>(cidr, device)</code> の組から、<code>dst</code> を含む最も具体的なルートのデバイスを返します。10.0.5.20 が wlan0 へ行くことを示し、次に <code>10.0.5.20/32</code> を wg0 経由で追加して、行き先が変わることを示します。',
      hint: '<code>ipaddress</code> モジュールを使います：<code>ip_address(dst) in ip_network(cidr)</code> で判定し、<code>.prefixlen</code> を比較します。',
      solution: [
        'import ipaddress as ip',
        'ROUTES = [("0.0.0.0/0", "wlan0"),',
        '          ("10.0.0.0/16", "wg0"),',
        '          ("10.0.5.0/24", "wlan0")]',
        '',
        'def lookup(dst, routes):',
        '    a = ip.ip_address(dst)',
        '    hits = [(ip.ip_network(n), dev)',
        '            for n, dev in routes',
        '            if a in ip.ip_network(n)]',
        '    return max(hits, key=lambda h: h[0].prefixlen)[1]',
        '',
        'print(lookup("10.0.5.20", ROUTES))  # wlan0',
        'print(lookup("10.0.9.9", ROUTES))   # wg0',
        'ROUTES.append(("10.0.5.20/32", "wg0"))',
        'print(lookup("10.0.5.20", ROUTES))  # wg0',
        'print(lookup("10.0.5.1", ROUTES))   # wlan0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'nw-latency-budget': {
    quiz: [
      { q: 'ファイバー中の光は 1 ms あたり約 200 km 進み、ケーブルは 1.5 倍遠回りします。10,800 km 離れた都市への RTT は？', o: ['54 ms', '108 ms', '81 ms', '162 ms'], a: 3,
        why: 'RTT = 2 × 10,800 × 1.5 / 200 = 162 ms。2 は往復の分です。' },
      { q: 'RTT 162 ms、サーバー時間 80 ms のとき、<b>コールド</b>な呼び出し（TCP + TLS 1.3 + リクエスト）にかかる時間は？', o: ['566 ms', '242 ms', '404 ms', '324 ms'], a: 0,
        why: '3 回のラウンドトリップ + サーバー時間：3 × 162 + 80 = 566 ms。' },
      { q: 'ユーザーから 10 ms のエッジプロキシが、オリジンへのウォームな接続を保っています。コールドな呼び出しが 272 ms に下がるのはなぜですか？', o: ['エッジがサーバーを速くするから', 'エッジが TLS を省くから', 'TCP と TLS が短い 10 ms のリンクで行われ、長いラウンドトリップは 1 回だけ残るから', 'エッジがすべての API の応答をキャッシュするから'], a: 2,
        why: '3 × 10（エッジまで）+ 162（エッジからオリジン、ウォーム）+ 80（サーバー）= 272 ms。' },
      { q: '東京の予算は残り 28 ms です。新機能では、最初の呼び出しの後に us-east（RTT 162 ms）への呼び出しがもう 1 つ必要です。どうすべきですか？', o: ['そのままリリースする：予算は目標にすぎない', '並列に実行するか、結果をユーザーの近くにキャッシュする', 'それを確認する呼び出しをさらに追加する', 'タイムアウトを延ばす'], a: 1,
        why: '直列の呼び出しは RTT（162 ms）をまるごと加え、予算を超えます。並列の呼び出し、キャッシュ、データを近くに移すことで、クリティカルパスから外せます。' }
    ],
    tryit: {
      task: '<code>choose(options, budget)</code> を書きましょう。各選択肢には <code>name</code>、コールド時の最悪レイテンシ <code>worst</code>（ms）、月額コスト <code>cost</code> があります。予算を満たす最も安い選択肢の名前を返し、なければ <code>None</code> を返します。予算 300 ms と 200 ms で試しましょう。',
      hint: '<code>o["worst"] &lt;= budget</code> で絞り込み、<code>min(..., key=lambda o: o["cost"])</code> を使います。',
      solution: [
        'OPTIONS = [',
        '    {"name": "as is", "worst": 566, "cost": 0},',
        '    {"name": "edge proxy", "worst": 272, "cost": 400},',
        '    {"name": "3 regions", "worst": 110, "cost": 4500},',
        ']',
        '',
        'def choose(options, budget):',
        '    ok = [o for o in options if o["worst"] <= budget]',
        '    if not ok:',
        '        return None',
        '    return min(ok, key=lambda o: o["cost"])["name"]',
        '',
        'print(choose(OPTIONS, 300))   # edge proxy',
        'print(choose(OPTIONS, 200))   # 3 regions',
        'print(choose(OPTIONS, 100))   # None'
      ].join('\n'),
      lang: 'python'
    }
  }
});
