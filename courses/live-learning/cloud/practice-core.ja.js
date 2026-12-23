/* Cloud Computing track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'service-models': {
    quiz: [
      {
        q: '仮想マシンを借りています（IaaS）。<b>自分の</b>仕事として残るのはどれですか？',
        o: ['故障した物理サーバーの交換', 'オペレーティングシステムへのパッチ適用', '仮想化レイヤーの運用', 'データセンターの冷却'],
        a: 1,
        why: 'IaaS では、プロバイダーが下の 4 層（ネットワーク、ストレージ、サーバー、仮想化）を運用します。OS から上は、レッスンの <code>dnf update</code> のようなパッチ適用も含めて自分の仕事です。'
      },
      {
        q: 'レッスンの 8 層スタックで、<b>PaaS</b> の場合に自分で運用する層はいくつですか？',
        o: ['0', '4', '2 — アプリケーションとそのデータ', '6'],
        a: 2,
        why: 'PaaS では OS とランタイムもプロバイダー側に移り（8 層中 6 層）、自分はアプリを出荷してそのデータに責任を持つだけです。'
      },
      {
        q: 'SaaS でも<b>自分の</b>責任として残るのはどれですか？',
        o: ['自分のデータと、誰がアクセスできるか', 'ランタイムのアップグレード', 'サーバーへのパッチ適用', 'データベースのスケーリング'],
        a: 0,
        why: 'どのモデルでも、データ、ユーザー、アクセス設定は自分のものです。SaaS ツールで共有設定を誤ったフォルダーも、やはり自分の問題です。'
      },
      {
        q: 'あるチームが独自の Web API を書いていますが、サーバーや OS のパッチを管理したくありません。最も適したモデルはどれですか？',
        o: ['オンプレミス', 'IaaS', 'SaaS', 'PaaS'],
        a: 3,
        why: 'PaaS はプッシュしたコードを実行し、OS、ランタイム、スケーリングを引き受けます。SaaS では自分たちのコードを動かせず、IaaS ではパッチ適用が自分たちに残ります。'
      }
    ],
    tryit: {
      task: 'スタックを Python でモデル化しましょう。8 つの層を下から上の順にリストに入れ、各モデルでプロバイダーが運用する層の数（<code>On-prem 0</code>、<code>IaaS 4</code>、<code>PaaS 6</code>、<code>SaaS 8</code>）を保存します。<code>"provider"</code> か <code>"you"</code> を返す <code>who_runs(model, layer)</code> を書き、各モデルで自分の担当になる層の数を表示します。',
      hint: '<code>i</code> を下から数えた層のインデックス、<code>k</code> をモデルの数値とすると、<code>i &lt; k</code> のときにプロバイダーが層 <code>i</code> を運用します。',
      solution: [
        'LAYERS = ["Networking", "Storage", "Servers", "Virtualization",',
        '          "OS", "Runtime", "Application", "Data"]   # bottom -> top',
        'PROVIDER_RUNS = {"On-prem": 0, "IaaS": 4, "PaaS": 6, "SaaS": 8}',
        '',
        'def who_runs(model, layer):',
        '    i = LAYERS.index(layer)',
        '    return "provider" if i < PROVIDER_RUNS[model] else "you"',
        '',
        'for model in PROVIDER_RUNS:',
        '    mine = [l for l in LAYERS if who_runs(model, l) == "you"]',
        '    print(model, len(mine), mine)',
        '',
        'print(who_runs("IaaS", "OS"))       # you',
        'print(who_runs("PaaS", "OS"))       # provider'
      ].join('\n'),
      lang: 'python'
    }
  },

  'regions-zones': {
    quiz: [
      {
        q: 'アベイラビリティーゾーンとは何ですか？',
        o: ['プロバイダーがサービスを販売している国', 'リージョン内にある 1 つ以上の独立したデータセンターで、それぞれ独自の電源、冷却、ネットワークを持つ', 'リージョンのバックアップコピー', '互いに近くにいるユーザーのグループ'],
        a: 1,
        why: 'リージョンは地図上の場所で、そのゾーンは数キロメートル離れた別々のデータセンターです。そのため、1 件の火災や停電ですべてが止まることはありません。'
      },
      {
        q: 'アプリはロードバランサーの背後で 3 つのゾーンで動いており、ゾーン a で障害が起きました。どうなりますか？',
        o: ['ゾーン a が復旧するまでアプリが停止する', 'ユーザーが別のリージョンに送られる', 'ロードバランサーが正常な 2 つのゾーンにトラフィックを送り、アプリは動き続ける', 'ゾーン a のユーザーだけが影響を受ける'],
        a: 2,
        why: 'これこそ分散配置の目的です。レッスンでは「稼働中 · 3 AZ 中 2」と表示されました。単一ゾーンでは、同じ障害でアプリが停止しました。'
      },
      {
        q: 'シンガポールのユーザーは、us-east-1 のアプリに約 220 ms 待たされます。何で解決できますか？',
        o: ['ap-southeast-1 など、ユーザーに近いリージョンにアプリをデプロイする', 'us-east-1 にゾーンを追加する', 'より大きいインスタンスタイプを使う', 'ロードバランサーのタイムアウトを延ばす'],
        a: 0,
        why: 'レイテンシは距離から生じます。同じリージョンのゾーンを増やしても距離は同じです。近くのリージョンにすると約 8〜10 ms になりました。'
      },
      {
        q: 'レッスンのコマンドで、3 つのサブネットに対して <code>--min-size 3</code> を使うのはなぜですか？',
        o: ['3 がプロバイダーの最小値だから', 'インスタンス 1 台の 3 倍の CPU を得るため', 'サブネットごとに 3 台のインスタンスが必要だから', '各ゾーンに 1 台ずつ置き、1 つのゾーンが障害になっても 2 台が動き続けるようにするため'],
        a: 3,
        why: '各サブネットは 1 つのゾーンにあります。3 台のインスタンスを 3 つのサブネットに置けば、すべてのゾーンにコピーが 1 つずつ置かれます。'
      }
    ],
    tryit: {
      task: '2 つの小さな計算です。(1) 各ゾーンが独立に 0.1% の時間だけ停止するとき、ゾーンが 1、2、3 つの場合に<b>すべての</b>ゾーンが停止する頻度はどれくらいですか？ (2) レイテンシの表を受け取り、その都市に対して最もレイテンシの低いリージョンを返す <code>nearest(city, table)</code> を書きましょう。',
      hint: '独立した <code>n</code> 個のゾーンがすべて停止する確率は <code>p ** n</code> です。表には <code>min(regions, key=...)</code> を使います。',
      solution: [
        'p = 0.001                      # one zone down 0.1% of the time',
        'for n in (1, 2, 3):',
        '    print(n, "zones: all down", p ** n)',
        '# 1 -> 0.001, 2 -> 1e-06, 3 -> 1e-09',
        '',
        'LATENCY_MS = {',
        '    "Singapore": {"us-east-1": 220, "eu-west-1": 160,',
        '                  "ap-southeast-1": 8},',
        '    "London":    {"us-east-1": 75, "eu-west-1": 10,',
        '                  "ap-southeast-1": 170},',
        '}',
        '',
        'def nearest(city, table):',
        '    regions = table[city]',
        '    return min(regions, key=regions.get)',
        '',
        'print(nearest("Singapore", LATENCY_MS))   # ap-southeast-1',
        'print(nearest("London", LATENCY_MS))      # eu-west-1'
      ].join('\n'),
      lang: 'python'
    }
  },

  'load-balancing': {
    quiz: [
      {
        q: 'ヘルスチェックは 10 秒ごとに実行され、異常しきい値は 2 です。壊れたインスタンスにトラフィックが送られなくなるまで、およそどれくらいかかりますか？',
        o: ['すぐに', '約 20 秒後', '約 2 分後', 'Auto Scaling グループが置き換えたときだけ'],
        a: 1,
        why: '10 秒間隔のチェックに 2 回連続で失敗する必要があるので、約 20 秒です。その後、ロードバランサーはそのインスタンスを迂回します。'
      },
      {
        q: '2 台のインスタンスが CPU 75% で動いており、目標は 60% です。ターゲット追跡はどの希望数を選びますか？',
        o: ['2', '4', '5', '3'],
        a: 3,
        why: '2 × 75 ÷ 60 = 2.5 を切り上げて 3。3 台なら、同じトラフィックで CPU は 50% になります。'
      },
      {
        q: '100 req/s なら計算式では 1 台で足りますが、グループは 2 台を維持します。なぜですか？',
        o: ['<code>--min-size 2</code> が下限を決めている', 'ロードバランサーには偶数台が必要', 'スケールインがサポートされていない', '目標が 60% である'],
        a: 0,
        why: '容量は常に最小と最大の間にとどまります。2 台あれば、1 台が故障してもアプリは動き続けます。'
      },
      {
        q: '<code>--health-check-type ELB</code> は Auto Scaling グループに何を追加しますか？',
        o: ['2 つ目のロードバランサー', 'より速いスケールアウト', '停止したマシンだけでなく、ロードバランサーのヘルスチェックに失敗したインスタンスもグループが置き換える', '暗号化された通信'],
        a: 2,
        why: 'だからこそ、動いてはいるが 500 を返していたインスタンス B が終了され、C に置き換えられました。'
      }
    ],
    tryit: {
      task: '1 台あたり CPU 100% で 200 req/s を処理するインスタンスについて <code>cpu(rps, n)</code> を、ターゲット追跡について <code>desired(n, avg_cpu, target, lo, hi)</code> を書きましょう。レッスンで確認します：2 台で 300 req/s なら 75%、希望数は 3 になり、CPU は 50% に下がります。3 台で 100 req/s（17%）なら、希望数は最小値の 2 に戻ります。',
      hint: '希望数 = <code>ceil(n × avg_cpu ÷ target)</code>。その後 <code>max(lo, min(hi, ...))</code> で範囲内に収めます。',
      solution: [
        'import math',
        '',
        'CAP = 200                       # req/s per instance at 100% CPU',
        '',
        'def cpu(rps, n):',
        '    return round(rps / n / CAP * 100)',
        '',
        'def desired(n, avg_cpu, target=60, lo=2, hi=4):',
        '    want = math.ceil(n * avg_cpu / target)',
        '    return max(lo, min(hi, want))',
        '',
        'print(cpu(300, 2))              # 75',
        'print(desired(2, 75))           # 3',
        'print(cpu(300, 3))              # 50',
        'print(cpu(100, 3), desired(3, cpu(100, 3)))   # 17 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'storage-types': {
    quiz: [
      {
        q: 'バージョニングが有効な状態で、<code>photos/cat.jpg</code> をもう一度アップロードしました。バケットには何がありますか？',
        o: ['新しいファイルだけ。古いものは消える', 'エラー：キーがすでに存在する', '最新バージョンの v2 と、残された v1', '2 つのキー：cat.jpg と cat (1).jpg'],
        a: 2,
        why: 'オブジェクトはその場で編集されません。新しいアップロードは新しいバージョンとして保存され、バージョニングによって古いバージョンも残るので、復元できます。'
      },
      {
        q: '1 台の VM で動くデータベースのデータディレクトリに合うストレージはどれですか？',
        o: ['ブロックストレージ', 'オブジェクトストレージ', 'ファイルストレージ', 'CDN'],
        a: 0,
        why: 'データベースが求めるのは、自分でフォーマットしてマウントする高速で低レベルのディスクです。まさに 1 台の VM にアタッチしたブロックボリュームがそれを提供します。'
      },
      {
        q: '10 台の Web サーバーが、アップロードされたファイルの同じフォルダーを通常のファイルパスで読み書きする必要があります。適しているのはどれですか？',
        o: ['10 台すべてにアタッチした 1 つのブロックボリューム', 'すべてのサーバーにマウントしたファイルストレージ（NFS 共有）', '10 個の別々のブロックボリューム', 'VM のブートディスク'],
        a: 1,
        why: 'ファイルストレージは、多数の VM が同時にマウントできる共有フォルダーです。標準のブロックボリュームは 1 台の VM にしかアタッチできません（2 回目のアタッチは VolumeInUse で失敗しました）。'
      },
      {
        q: 'オブジェクトストレージで、キー <code>photos/cat.jpg</code> の <code>photos/</code> は何ですか？',
        o: ['先に作成が必要な本物のフォルダー', '別のバケット', 'ディスクのパーティション', 'フラットなキー名の一部にすぎず、プレフィックスとして使われる'],
        a: 3,
        why: 'バケットはフラットで、キーは 1 つの文字列です。ツールは便宜上、<code>photos/</code> のようなプレフィックスをフォルダーとして表示します。'
      }
    ],
    tryit: {
      task: 'バージョニングされたバケットを Python でシミュレートしましょう。<code>put(key, data)</code> は新しいバージョンを追加し、<code>get(key)</code> は最新を返し、<code>get(key, version)</code> は古いバージョンを返します（バージョンは 1 から始まります）。<code>photos/cat.jpg</code> を 2 回アップロードし、両方のバージョンを読み戻します。',
      hint: 'キーからバージョンのリストへの dict で十分です。最新バージョンはリストの最後の要素です。',
      solution: [
        'class Bucket:',
        '    def __init__(self):',
        '        self.objects = {}           # key -> [v1, v2, ...]',
        '',
        '    def put(self, key, data):',
        '        self.objects.setdefault(key, []).append(data)',
        '        return len(self.objects[key])   # new version number',
        '',
        '    def get(self, key, version=None):',
        '        versions = self.objects[key]',
        '        return versions[-1] if version is None else versions[version - 1]',
        '',
        'b = Bucket()',
        'print(b.put("photos/cat.jpg", "cat v1"))    # 1',
        'print(b.put("photos/cat.jpg", "cat v2"))    # 2',
        'print(b.get("photos/cat.jpg"))              # cat v2',
        'print(b.get("photos/cat.jpg", 1))           # cat v1'
      ].join('\n'),
      lang: 'python'
    }
  },

  'serverless': {
    quiz: [
      {
        q: 'ストレージクライアントをハンドラー関数の<b>外</b>で作るのはなぜですか？',
        o: ['Python では関数内で作れないから', 'インスタンスごとにコールドスタート時に 1 回だけ実行され、ウォームな呼び出しで再利用されるから', '関数が無料になるから', '関数がスケールアウトしないようにするから'],
        a: 1,
        why: 'モジュールレベルのコードは初期化（400 ms のコールドスタート）の間に実行されます。そのウォームなインスタンスでの以降のイベントはこれを飛ばし、120 ms のハンドラーだけを実行します。'
      },
      {
        q: 'ウォームなインスタンスが 1 つあるときに、8 件のアップロードが同時に届きました。コールドスタートは何回起きますか？',
        o: ['0', '1', '8', '7'],
        a: 3,
        why: '各インスタンスは一度に 1 つのイベントを処理するので、プラットフォームは 8 つを並列で動かします：ウォームな 1 つと、それぞれコールドスタートが発生する新しい 7 つです。'
      },
      {
        q: '関数はメモリ 1 GB を使い、1 リクエストあたり 200 ms 動きます。100 万リクエストで何 GB 秒を使いますか？',
        o: ['200,000', '200', '1,000,000', '20,000'],
        a: 0,
        why: '1,000,000 × 0.2 s × 1 GB = 200,000 GB 秒。コンピューティングは、リクエストごとの料金に加えて GB 秒単位で課金されます。'
      },
      {
        q: 'しばらくイベントが届かないとき、アイドル状態の関数のコンピューティング料金はいくらですか？',
        o: ['忙しいときと同じ', '決まった時間料金', '無料：インスタンスは削除され、料金はコードが動いている間だけ', '半額'],
        a: 2,
        why: '同時実行数はゼロまで戻るので、アイドル時間は無料です。その代わり、次のイベントではコールドスタートが発生します。'
      }
    ],
    tryit: {
      task: 'レッスンの説明用の価格（100 万リクエストあたり $0.20、GB 秒あたり $0.0000166667）で <code>monthly_cost(requests, ms, mem_gb)</code> を書きましょう。300 万リクエスト × 120 ms × 0.5 GB が約 $3.60 になることを確認します。次に、400 ms の初期化と 120 ms のハンドラーについて <code>avg_latency(cold_share)</code> を書きます。',
      hint: 'GB 秒 = requests × (ms ÷ 1000) × mem_gb。平均レイテンシは、ハンドラーの時間に、コールドの割合 × 初期化時間を足したものです。',
      solution: [
        'P_REQ = 0.20 / 1_000_000        # per request',
        'P_GBS = 0.0000166667            # per GB-second',
        'INIT_MS, RUN_MS = 400, 120',
        '',
        'def monthly_cost(requests, ms, mem_gb):',
        '    gb_s = requests * ms / 1000 * mem_gb',
        '    return requests * P_REQ + gb_s * P_GBS',
        '',
        'def avg_latency(cold_share):',
        '    return RUN_MS + cold_share * INIT_MS',
        '',
        'print(round(monthly_cost(3_000_000, 120, 0.5), 2))  # 3.6',
        'print(avg_latency(0.01))   # 124.0 ms if 1% are cold',
        'print(avg_latency(1.0))    # 520.0 ms if all are cold'
      ].join('\n'),
      lang: 'python'
    }
  },

  'vpc-networking': {
    quiz: [
      {
        q: 'サブネットを<b>パブリック</b>にするものは何ですか？',
        o: ['名前に「public」が含まれている', 'ルートテーブルが <code>0.0.0.0/0</code> をインターネットゲートウェイに送る', 'CIDR ブロックが大きい', 'セキュリティグループがポート 443 を許可している'],
        a: 1,
        why: 'ルート <code>0.0.0.0/0 → igw</code> が、サブネットにインターネットとの間の経路を与えます。'
      },
      {
        q: 'プライベートサブネットのアプリサーバーがアップデートをダウンロードする必要があります。何がそれを可能にしますか？',
        o: ['パブリックサブネットの NAT ゲートウェイへのルート <code>0.0.0.0/0 → nat</code>', 'データベースをパブリックサブネットに移すこと', 'セキュリティグループでポート 22 を開けること', '2 つ目の VPC'],
        a: 0,
        why: 'NAT ゲートウェイにより、プライベートなインスタンスはインターネットへの接続を自分から開始し、その応答を受け取れます。'
      },
      {
        q: 'インターネット上のスキャナーが <code>10.0.2.15</code> に直接接続しようとします。なぜ失敗するのですか？',
        o: ['セキュリティグループがすべての通信をブロックしている', 'NAT ゲートウェイがオフになっている', 'プライベートサブネットにはインターネットから入る経路がなく、NAT は内側から開始した接続しか通さない', 'そのアドレスは使用中である'],
        a: 2,
        why: 'NAT は一方向です。応答は戻ってきますが、外部からプライベートアドレスへの接続を開始することはできません。'
      },
      {
        q: 'ロードバランサーのセキュリティグループは、どこからでも tcp 443 だけを許可しています。ポート 22 への SSH の試みはどうなりますか？',
        o: ['サブネットがパブリックなので許可される', 'アプリサーバーに送られる', 'ログに記録されてから許可される', '破棄される：許可ルールのないものはすべて拒否される'],
        a: 3,
        why: 'セキュリティグループは許可リストです。ポート 22 のルールはないので、パケットはロードバランサーに届きません。'
      }
    ],
    tryit: {
      task: 'Python の <code>ipaddress</code> モジュールを使い、ルートテーブルから<b>最長一致のプレフィックス</b>を選ぶ <code>route(dest, table)</code> と、セキュリティグループ用の <code>allowed(port, rules)</code> を書きましょう。プライベートのルートテーブル（<code>10.0.0.0/16 → local</code>、<code>0.0.0.0/0 → nat</code>）を <code>10.0.2.30</code> と <code>151.101.1.1</code> で、ルールをポート 443 と 22 でテストします。',
      hint: '<code>ip_address(dest) in ip_network(cidr)</code> で一致を調べ、一致したものの中から <code>prefixlen</code> が最も大きいものを選びます。',
      solution: [
        'from ipaddress import ip_address, ip_network',
        '',
        'PRIVATE_RT = [("10.0.0.0/16", "local"), ("0.0.0.0/0", "nat")]',
        'SG_WEB = [("tcp", 443)]                 # inbound allow-list',
        '',
        'def route(dest, table):',
        '    ip = ip_address(dest)',
        '    hits = [(ip_network(c), t) for c, t in table if ip in ip_network(c)]',
        '    return max(hits, key=lambda h: h[0].prefixlen)[1]',
        '',
        'def allowed(port, rules):',
        '    return ("tcp", port) in rules',
        '',
        'print(route("10.0.2.30", PRIVATE_RT))     # local',
        'print(route("151.101.1.1", PRIVATE_RT))   # nat',
        'print(allowed(443, SG_WEB), allowed(22, SG_WEB))   # True False'
      ].join('\n'),
      lang: 'python'
    }
  }
});
