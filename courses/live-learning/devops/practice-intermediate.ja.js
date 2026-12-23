/* DevOps track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'helm-config': {
    quiz: [
      {
        q: 'チャートの <code>values.yaml</code> は <code>replicas: 2</code>、<code>values-prod.yaml</code> は <code>replicas: 6</code> で、<code>helm upgrade … -f values-prod.yaml --set replicas=4</code> を実行します。レンダリングされるレプリカ数はいくつですか？',
        o: ['2', '6', '4', 'Helm が競合エラーで停止する'],
        a: 2,
        why: 'レイヤーは順にマージされます：チャートのデフォルト、次に各 <code>-f</code> ファイル、最後に <code>--set</code>。キーを設定した最後のレイヤーが優先されるので、<code>--set replicas=4</code> が両方のファイルに勝ちます。'
      },
      {
        q: 'レッスンでは、<code>values-prod.yaml</code> に <code>tag</code> がありません。<code>--set</code> フラグがなければ、本番環境ではどのイメージになりますか？',
        o: [
          'イメージなし。キーがないのでテンプレートが失敗する',
          '<code>web:1.4.0</code>、チャートの values.yaml のデフォルト',
          '<code>web:latest</code>',
          'すでに動いているイメージのまま'
        ],
        a: 1,
        why: '上書きファイルは、記述したキーだけを置き換えます。それ以外のキーは前のレイヤーの値のままです。ここではチャートのデフォルトの 1.4.0 です。'
      },
      {
        q: 'リビジョン 4（タグ 1.4.1）がクラッシュし、<code>helm rollback web 3</code> を実行します。その後 <code>helm history web</code> には何が表示されますか？',
        o: [
          'リビジョン 4 が削除され、リビジョン 3 が再び現在のものになる',
          '履歴は何も変わらず、Pod が再起動するだけ',
          'リビジョン 3 のマニフェストと values を再適用した新しいリビジョン 5',
          'リビジョン 1〜4 が消去され、履歴は 1 から再スタートする'
        ],
        a: 2,
        why: 'ロールバック自体が 1 つのリリースです。Helm はそれを次のリビジョンとして記録するので、履歴には起きたことがそのまま残り、ロールバックをさらにロールバックすることもできます。'
      },
      {
        q: '本番データベースのパスワードを <code>values-prod.yaml</code> に入れる<b>べきではない</b>のはなぜですか？',
        o: [
          'Helm は特殊文字を含む文字列を読めない',
          'values ファイルは普通 git にコミットされるので、アクセスできる全員にパスワードがリポジトリの履歴として見えてしまう',
          'パスワードがあるとチャートのレンダリングが遅くなる',
          '文字列を含められるのは <code>--set</code> だけ'
        ],
        a: 1,
        why: 'values ファイルは git で管理する設定です。シークレットはシークレットストア（またはクラスターだけが読める暗号化されたシークレット）に置き、チャートからはコピーせずに参照します。'
      }
    ],
    tryit: {
      task: 'フラットなキーに対する Helm のルールを再現する <code>merge(*layers)</code> を Python で書いてください：後のレイヤーが優先され、ないキーは前の値のままで、入力は変更しません。次に <b>staging</b> レイヤー（<code>replicas: 3</code>、<code>memory: 384Mi</code>）を追加し、<code>defaults, staging, {"tag": "1.4.1"}</code> の結果を表示します。<code>{\'replicas\': 3, \'tag\': \'1.4.1\', \'memory\': \'384Mi\'}</code> になるはずです。',
      hint: '空の dict から始め、各レイヤーについて順に <code>out.update(layer)</code> を呼びます。<code>update</code> は既存のキーを上書きし、新しいキーを追加します。',
      solution: [
        'def merge(*layers):',
        '    out = {}',
        '    for layer in layers:          # later layers win',
        '        out.update(layer)',
        '    return out',
        '',
        'defaults = {"replicas": 2, "tag": "1.4.0", "memory": "256Mi"}',
        'prod     = {"replicas": 6, "memory": "512Mi"}',
        'staging  = {"replicas": 3, "memory": "384Mi"}',
        '',
        'print(merge(defaults))                        # dev',
        'print(merge(defaults, prod, {"tag": "1.4.1"})) # prod',
        'print(merge(defaults, staging, {"tag": "1.4.1"}))',
        '# {\'replicas\': 3, \'tag\': \'1.4.1\', \'memory\': \'384Mi\'}',
        'assert defaults["replicas"] == 2               # inputs untouched'
      ].join('\n'),
      lang: 'python'
    }
  },

  'secrets-management': {
    quiz: [
      {
        q: '<b>orders-api</b> の Pod は、シークレットストアに自分が誰かをどう証明しますか？',
        o: [
          'すでに持っているデータベースのパスワードを送る',
          'プラットフォームの ID（サービスアカウント）で証明し、ストアがそれをポリシーと照合する',
          'IP アドレスだけで証明する',
          '証明は不要で、ストアはクラスター内の誰にでも応答する'
        ],
        a: 1,
        why: 'ワークロード ID は「パスワードを得るためのパスワード」問題をなくします。プラットフォームが Pod の身元を保証し、その ID が何を読めるかはポリシーが決めます。'
      },
      {
        q: '<b>report-job</b> が <code>db/orders</code> を要求して拒否されます。なぜですか？',
        o: [
          'リースの期限が切れている',
          'ストアが過負荷になっている',
          'サービスアカウントがないのでログインに失敗した',
          'ポリシーがどのパスも許可していないので、<code>db_creds</code> が <code>PermissionError</code> を発生させ（最小権限）、その試行が記録される'
        ],
        a: 3,
        why: 'コードでは、report-job は空のリストでポリシーに含まれています。ログインは成功しますが、<code>"db/orders" not in self.policy[who]</code> が真になるので要求は拒否され、監査ログに残ります。'
      },
      {
        q: '60 分のリースが、発行から <b>20 分後</b>に漏えいしました。誰も失効させなければ、攻撃者はあとどれだけ使えますか？',
        o: ['0 分', '20 分', '40 分', '60 分'],
        a: 2,
        why: 'リースは発行の 60 分後に終わるので、60 − 20 = 40 分残ります。失効させればその時間はすぐに閉じられます。固定パスワードなら何か月も有効なままだったかもしれません。'
      },
      {
        q: '本物のパスワードが git にコミットされているのを見つけました。<b>最初に</b>何をすべきですか？',
        o: [
          'パスワードを失効またはローテーションする。漏えいしたものとして扱う必要があるため',
          '新しいコミットでその行を削除する',
          'git の履歴を書き換えて削除する',
          'リポジトリを非公開にする'
        ],
        a: 0,
        why: 'クローン、フォーク、CI のログ、バックアップにすでに値が残っているかもしれません。リポジトリの掃除も必要ですが、認証情報を使えなくするのはローテーションか失効だけです。'
      }
    ],
    tryit: {
      task: 'レッスンの <code>SecretStore</code> にリースの<b>更新</b>を追加してください。ユーザーごとに発行時刻と期限を保存します。<code>is_valid(user, now)</code> と <code>renew(user, now, ttl=3600)</code> を追加します：更新できるのはリースがまだ有効な間だけで、発行から <b>4 時間</b>のハードリミットを超えてはいけません。待たずにテストできるよう、<code>now</code> は秒で渡します。',
      hint: '<code>self.leases[user] = {"issued": now, "expires": now + ttl}</code> を保持します。<code>renew</code> では <code>min(now + ttl, issued + MAX_TTL)</code> を計算します。ユーザーが不明か、すでに期限切れなら <code>False</code> を返します。',
      solution: [
        'import secrets',
        '',
        'MAX_TTL = 4 * 3600',
        '',
        'class SecretStore:',
        '    def __init__(self, policy):',
        '        self.policy, self.leases = policy, {}',
        '',
        '    def db_creds(self, who, now, ttl=3600):',
        '        if "db/orders" not in self.policy.get(who, []):',
        '            raise PermissionError(who)',
        '        user = "v-" + secrets.token_hex(3)',
        '        self.leases[user] = {"issued": now, "expires": now + ttl}',
        '        return user',
        '',
        '    def is_valid(self, user, now):',
        '        lease = self.leases.get(user)',
        '        return lease is not None and now < lease["expires"]',
        '',
        '    def renew(self, user, now, ttl=3600):',
        '        if not self.is_valid(user, now):',
        '            return False',
        '        lease = self.leases[user]',
        '        lease["expires"] = min(now + ttl, lease["issued"] + MAX_TTL)',
        '        return True',
        '',
        '    def revoke(self, user):',
        '        self.leases.pop(user, None)',
        '',
        'store = SecretStore({"sa:orders-api": ["db/orders"]})',
        'u = store.db_creds("sa:orders-api", now=0)',
        'print(store.renew(u, now=3000))       # True, now expires at 6600',
        'print(store.is_valid(u, now=7000))    # False: expired',
        'print(store.renew(u, now=7000))       # False: too late to renew',
        'v = store.db_creds("sa:orders-api", now=0)',
        'for t in range(3000, 20000, 3000):',
        '    store.renew(v, now=t)',
        'print(store.leases[v]["expires"])      # 14400: capped at 4 h'
      ].join('\n'),
      lang: 'python'
    }
  },

  'logs-traces': {
    quiz: [
      {
        q: '<code>traceparent: 00-4bf92f35…-00f067aa0ba902b7-01</code> の <code>00f067aa0ba902b7</code> は何ですか？',
        o: [
          'トレース ID。すべてのサービスで共有される',
          '呼び出し元のスパンの ID。受け取った側が作るスパンの親になる',
          'リクエスト本文のチェックサム',
          'サンプリングの割合'
        ],
        a: 1,
        why: 'ヘッダーは version–トレース ID–スパン ID–flags です。受け取ったサービスはトレース ID を保ち、受け取ったスパン ID を新しいスパンの親として使います。'
      },
      {
        q: '<b>orders</b> がそのヘッダーを受け取り、<code>new_ctx(parse(tp))</code> を呼びます。新しいコンテキストには何が入っていますか？',
        o: [
          '新しいトレース ID と、親なし',
          'ゲートウェイと同じスパン ID',
          '同じトレース ID、新しいスパン ID、親 = 00f0…',
          'サンプリングのフラグだけ'
        ],
        a: 2,
        why: 'ホップごとに同じトレースへスパンが 1 つ加わります。ツリーは親へのリンクから作られます：payments → orders → gateway。'
      },
      {
        q: '各サービスが個別に判断するのではなく、サンプリングの判断がヘッダー内（<code>-01</code> フラグ）で伝わるのはなぜですか？',
        o: [
          'すべてのサービスが<b>同じ</b>トレースを保持または破棄するため。中途半端に記録されたトレースがなくなる',
          'サービスは乱数を使ってはいけないため',
          'ヘッダーが短くなるため',
          'ユーザーがブラウザーでトレースをオフにできるようにするため'
        ],
        a: 0,
        why: '各サービスが独立に 10% をサンプリングすると、保持されたトレースのほとんどで一部のスパンが欠けます。1 つの判断を引き継げば、各トレースは完全なまま残ります。'
      },
      {
        q: '1,000 件のリクエストのうち 12 件が失敗します。10% の<b>ヘッド</b>サンプリングでは、失敗したトレースは約 1 件しか残りません。<b>テール</b>サンプリングでは何が変わりますか？',
        o: [
          '失敗も 10% だけ残すが、より速い',
          'トレース ID が不要になる',
          'すべてのトレースを残すので、ストレージが 10 倍になる',
          'リクエスト終了後に判断するので、12 件の失敗すべてと残りの 10% を残せる（111 トレース）'
        ],
        a: 3,
        why: 'テールサンプリングはトレースが完了するまでスパンをバッファし、「エラーや遅いトレースはすべて残す」などのルールを適用します。12 + round(988 × 0.1) = 111。'
      }
    ],
    tryit: {
      task: 'ヘッダーを信頼する前に<b>検証</b>する <code>parse_traceparent(h)</code> を書いてください：ちょうど 4 つの部分、バージョン <code>00</code>、すべて 0 ではない 16 進数 32 桁のトレース ID、すべて 0 ではない 16 進数 16 桁のスパン ID、16 進数 2 桁の flags。<code>trace</code>、<code>parent</code>（受け取ったスパン ID）、<code>sampled</code> を持つ dict を返し、無効なら <code>None</code> を返します。その場合、サービスは新しいトレースを開始します。',
      hint: '<code>"-"</code> で分割します。<code>re.fullmatch(r"[0-9a-f]{32}", trace)</code> のような正規表現なら、長さと文字を一度に確認できます。flags のビット 0 は「sampled」を意味します：<code>int(flags, 16) &amp; 1</code>。',
      solution: [
        'import re',
        '',
        'def parse_traceparent(h):',
        '    parts = h.strip().split("-")',
        '    if len(parts) != 4:',
        '        return None',
        '    ver, trace, span, flags = parts',
        '    ok = (ver == "00"',
        '          and re.fullmatch(r"[0-9a-f]{32}", trace)',
        '          and re.fullmatch(r"[0-9a-f]{16}", span)',
        '          and re.fullmatch(r"[0-9a-f]{2}", flags)',
        '          and trace != "0" * 32 and span != "0" * 16)',
        '    if not ok:',
        '        return None',
        '    return {"trace": trace, "parent": span,',
        '            "sampled": bool(int(flags, 16) & 1)}',
        '',
        'good = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"',
        'print(parse_traceparent(good))',
        'print(parse_traceparent("00-xyz-00f067aa0ba902b7-01"))   # None',
        'print(parse_traceparent("00-" + "0" * 32 + "-00f067aa0ba902b7-01"))  # None'
      ].join('\n'),
      lang: 'python'
    }
  },

  'feature-flags': {
    quiz: [
      {
        q: '<code>bucket()</code> がリクエストごとに乱数を選ぶのではなく <code>flag:user</code> をハッシュするのはなぜですか？',
        o: [
          'ハッシュのほうが乱数より速いため',
          '乱数では 0〜99 の値を作れないため',
          '同じユーザーが常に同じバケットに入り、旧と新の間を行き来しないため',
          'ログからユーザー ID を隠すため'
        ],
        a: 2,
        why: 'バケットが安定していれば、ユーザーの体験はリクエストやデバイスをまたいで一貫し、割合を上げてもユーザーが追加されるだけです。'
      },
      {
        q: '割合が 20 から 50 になります。すでに新しいチェックアウトを使っていた <b>u101</b>（バケット 15）はどうなりますか？',
        o: [
          '新しいチェックアウトのまま。15 &lt; 50 でもあるため',
          'ランダムに古いチェックアウトへ戻されることがある',
          'ほかの人の番にするため旧パスへ移される',
          'もう一度ログインする必要がある'
        ],
        a: 0,
        why: '20 未満の人は全員 50 未満でもあります。ユーザーは追加されるだけで入れ替わりません。だから 20% で見えたエラーは 50% の公平な予告になります。'
      },
      {
        q: '新パスのエラーが急増したので、<code>"enabled": False</code> にします。何が起きますか？',
        o: [
          '次のデプロイまで何も起きない',
          '<code>is_on</code> がどのルールより先に False を返すので、数秒で全ユーザーが旧パスに戻る',
          'qa グループだけがオフになる',
          '新しいコードがサーバーから削除される'
        ],
        a: 1,
        why: 'enabled の確認は <code>is_on</code> の最初の行、つまりキルスイッチです。コードはデプロイされたままで、変わるのは判断だけです。'
      },
      {
        q: '<code>percent: 20</code> のとき、qa テスターの <b>u105</b>（バケット 91）は新しいチェックアウトを使いますか？',
        o: [
          'いいえ。91 は 20 未満ではないため',
          '5 回に 1 回のリクエストだけ',
          'いいえ。テスターは本番環境では常に旧パス',
          'はい。<code>allow</code> ルールは割合より先に確認される'
        ],
        a: 3,
        why: 'ターゲティングルールが先に実行されます。qa グループは <code>allow</code> に含まれるので、バケットを比べる前に <code>is_on</code> が True を返します。'
      }
    ],
    tryit: {
      task: 'レッスンの <code>is_on</code> に、機能を<b>決して</b>受け取らないユーザー ID の <code>"deny"</code> リストを追加してください（キルスイッチの直後、<code>allow</code> の前に確認）。次に、機能を受け取るユーザーの割合を返す <code>share(flag, users)</code> を書き、1,000 人のユーザーと <code>percent: 20</code> で割合が 0.20 に近いことを確認します。',
      hint: '確認の順序は enabled → deny → allow → bucket です。テストでは <code>i in range(1000)</code> について <code>{"id": f"u{i}", "group": "web"}</code> のようなユーザーを作ります。',
      solution: [
        'FLAGS = {"new-checkout": {',
        '    "enabled": True,',
        '    "deny": ["u7"],',
        '    "allow": ["qa"],',
        '    "percent": 20,',
        '}}',
        '',
        'def bucket(flag, uid):',
        '    h = 2166136261',
        '    for ch in f"{flag}:{uid}":',
        '        h = ((h ^ ord(ch)) * 16777619) % 2**32',
        '    return h % 100',
        '',
        'def is_on(flag, user):',
        '    f = FLAGS.get(flag)',
        '    if not f or not f["enabled"]:',
        '        return False',
        '    if user["id"] in f.get("deny", []):',
        '        return False',
        '    if user["group"] in f["allow"]:',
        '        return True',
        '    return bucket(flag, user["id"]) < f["percent"]',
        '',
        'def share(flag, users):',
        '    return sum(is_on(flag, u) for u in users) / len(users)',
        '',
        'users = [{"id": f"u{i}", "group": "web"} for i in range(1000)]',
        'print(share("new-checkout", users))            # about 0.2',
        'print(is_on("new-checkout", {"id": "u7", "group": "qa"}))  # False'
      ].join('\n'),
      lang: 'python'
    }
  }
});
