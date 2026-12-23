/* Cloud Computing track — "Check yourself" quizzes and "Try it" tasks for the Real-world lessons
 * (cl-migration-case, cl-outage-postmortem, cl-multi-account, cl-cost-optimisation). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cl-migration-case': {
    quiz: [
      {
        q: 'ディスカバリーで、Harbor Tickets は <code>reports-v1</code> に 90 日間ユーザーがいないことを見つけました。6 つの R のどれが当てはまりますか？',
        o: ['リホスト（Rehost）', '廃止（Retire）', '保持（Retain）', 'リプラットフォーム（Replatform）'],
        a: 1,
        why: '誰も使っていないアプリは、そもそも移すべきではありません。廃止すればコストも範囲も減ります。ディスカバリーでは、こうしたアプリが 10〜20% 見つかることがよくあります。'
      },
      {
        q: 'web、api、db を<b>同じ</b>ウェーブで移すのはなぜですか？',
        o: [
          'すべて同じ言語で書かれていたから',
          'まとめて移すと割引が大きくなるから',
          'api は 1 ページで db に 20 回クエリを送る：30 ms の WAN をまたぐと 1 ページ 600 ms 増え、1 リージョン内なら 20 ms で済むから',
          'クラウドのデータベースにはオンプレミスからまったく接続できないから'
        ],
        a: 2,
        why: '通信の多い部分は近くに置く必要があります。クエリごとに往復時間がかかるので、分けると毎ページ 20 × 30 ms = 600 ms の余分な遅延になります。'
      },
      {
        q: '切り替えの 1 日<b>前</b>に DNS TTL を 3600 秒から 60 秒に下げるのはなぜですか？',
        o: [
          '切り替え後、クライアントが最大 1 時間ではなく 1 分以内に古いアドレスを捨てるようにするため',
          'クラウドの DNS は 60 秒の TTL しか受け付けないため',
          'データのコピーを速くするため',
          '切り替え中にユーザーが訪問するのを止めるため'
        ],
        a: 0,
        why: 'リゾルバーは回答を TTL の間キャッシュします。早めに下げておけば、切り替えの夜までに古い 3600 秒の回答は期限切れになり、切り替えは約 1 分で広がります。'
      },
      {
        q: '400 GB の初回フルコピーは、1 Gbps で約 53 分かかります。同じ回線で <b>2 TB</b> なら、およそどれくらいですか？',
        o: ['約 27 分', '約 4.4 時間', '約 16 時間', '約 2 日'],
        a: 1,
        why: '2,000 GB × 8 = 16,000 Gb。毎秒 1 Gb なら 16,000 秒 ≈ 4.4 時間です。だからこそ早めにコピーし、その後は変更分だけを複製します。'
      }
    ],
    tryit: {
      task: '<code>move_groups(apps)</code> を書きましょう。<code>apps</code> は <code>(name, calls)</code> のペアのリストで、<code>calls</code> は通信先のアプリ名か <code>None</code> です。直接または他のアプリを経由して呼び合うアプリは、まとめて移す必要があります。グループ（名前の集合）のリストを返します。',
      hint: '最初はアプリごとに 1 グループです。呼び出しのあるペア <code>(a, b)</code> ごとに、a のグループと b のグループを統合します。名前からグループへの dict で十分です。union-find でもかまいません。',
      solution: [
        'def move_groups(apps):',
        '    group = {name: {name} for name, _ in apps}',
        '    for name, calls in apps:',
        '        if calls and group[name] is not group[calls]:',
        '            merged = group[name] | group[calls]',
        '            for n in merged:',
        '                group[n] = merged',
        '    out = []',
        '    for g in group.values():',
        '        if g not in out:',
        '            out.append(g)',
        '    return out',
        '',
        'APPS = [("web", "api"), ("api", "db"), ("db", None),',
        '        ("mail", None), ("payroll", None)]',
        'print(move_groups(APPS))',
        '# [{\'web\', \'api\', \'db\'}, {\'mail\'}, {\'payroll\'}]  (set order may vary)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cl-outage-postmortem': {
    quiz: [
      {
        q: '影響は 14:04 に始まり、アラートは 14:09 に発火しました。検知までの時間（TTD）はどれですか？',
        o: ['4 分', '5 分', '9 分', '29 分'],
        a: 1,
        why: 'TTD は、ユーザーへの影響の開始から誰かにアラートが届くまでの時間です：14:09 − 14:04 = 5 分。'
      },
      {
        q: '30 日間の 99.9% SLO で許される障害は 43.2 分です。<b>99.95%</b> の SLO ではどれくらいですか？',
        o: ['4.3 分', '21.6 分', '43.2 分', '86.4 分'],
        a: 1,
        why: '30 × 24 × 60 × 0.0005 = 21.6 分。許容される障害率を半分にすると、予算も半分になります。'
      },
      {
        q: '<b>ブレームレス</b>なポストモーテムに合う根本原因の記述はどれですか？',
        o: [
          'エンジニアが間違ったパスを入力した',
          'オンコール担当者の対応が遅すぎた',
          'ロードバランサーの変更が、ステージングでのテストもカナリアもなしに本番へ届き得た',
          '誰も十分に注意していなかった'
        ],
        a: 2,
        why: 'ブレームレスなレビューは、普通のミスが全ユーザーに届いてしまったシステムの穴を探します。その穴をふさげば、次の人のミスからも守れます。'
      },
      {
        q: 'この障害の検知までの時間を最も短くするアクションアイテムはどれですか？',
        o: [
          'エンジニアにもっと注意するよう求める',
          'ロードバランサーの背後の正常ターゲットが 2 未満になったらすぐにアラートする',
          'エラー率のしきい値を 20% に上げる',
          'ポストモーテム会議をもっと長くする'
        ],
        a: 1,
        why: '正常ターゲット数は 14:04 に 0 になり、エラー率アラートの数分前でした。その直接の原因でアラートすれば、ほぼ即座に捕まえられます。'
      }
    ],
    tryit: {
      task: '<code>review(T, rpm, slo, days=30)</code> を書きましょう。<code>T</code> はイベント名を開始からの分数に対応させたもので、少なくとも <code>impact</code>、<code>alert</code>、<code>healthy</code> を含みます。<code>ttd</code>、<code>impact_min</code>、<code>failed</code>（リクエスト数）、<code>budget_min</code>、<code>burned_pct</code>（四捨五入）を持つ dict を返します。',
      hint: 'budget = days × 24 × 60 × (1 − slo)。burned = impact / budget × 100。',
      solution: [
        'def review(T, rpm, slo, days=30):',
        '    impact = T["healthy"] - T["impact"]',
        '    budget = days * 24 * 60 * (1 - slo)',
        '    return {',
        '        "ttd": T["alert"] - T["impact"],',
        '        "impact_min": impact,',
        '        "failed": impact * rpm,',
        '        "budget_min": round(budget, 1),',
        '        "burned_pct": round(impact / budget * 100),',
        '    }',
        '',
        'T = {"change": 0, "impact": 4, "alert": 9, "ack": 12,',
        '     "rollback": 31, "healthy": 33}',
        'print(review(T, 1500, 0.999))',
        '# {\'ttd\': 5, \'impact_min\': 29, \'failed\': 43500,',
        '#  \'budget_min\': 43.2, \'burned_pct\': 67}'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cl-multi-account': {
    quiz: [
      {
        q: '本番と開発を<b>別のアカウント</b>に置く主な理由は何ですか？',
        o: [
          'アカウントを分けると、すべてのサービスが安くなる',
          'アカウントは強固な境界であり、開発でのミスや漏れたキーが本番に届かない',
          '1 つのアカウントで許可されるリージョンは 1 つだけである',
          '各アカウント内の権限設定が一切不要になる'
        ],
        a: 1,
        why: 'リソース、権限、クォータ、請求はすべてアカウント単位なので、何か問題が起きても影響範囲はその中にとどまります。'
      },
      {
        q: '<code>app-dev</code> の管理者が監査ログを止めようとします。そのロールはすべてのアクションを許可しています。どうなりますか？',
        o: [
          '許可される：管理者は自分のアカウントで何でもできる',
          '許可されるが、警告がログに残る',
          '拒否される：組織のガードレールは、すべてのアカウントのすべてのロールより上にある',
          '本番で行われた場合だけ拒否される'
        ],
        a: 2,
        why: 'ルートのガードレールは外側の上限です。アカウント内のどの Allow も越えられないので、監査ログはどこでも止められません。'
      },
      {
        q: 'Lumen Health は監査ログをどこに保管すべきですか？',
        o: [
          '各ワークロードアカウントの、記録対象のリソースの隣',
          'セキュリティ責任者のノート PC',
          'ワークロードの管理者が変更も削除もできない、別のログアーカイブアカウント',
          '安いのでサンドボックスアカウント'
        ],
        a: 2,
        why: '攻撃者が管理者権限を持つ場所にログがあれば、攻撃者はそれを削除できます。別の書き込み 1 回限りのアーカイブなら、記録は安全です。'
      },
      {
        q: '開発者は app-dev では<b>管理者</b>、app-prod では<b>読み取り専用</b>です。ある開発者のサインイン情報が盗まれました。攻撃者は本番で何ができますか？',
        o: [
          '本番のリソースを読めるが、変更や削除はできない',
          '本番の任意のテーブルを削除できる',
          '本番にはロールがないので何もできない',
          'ガードレールを無効にできる'
        ],
        a: 0,
        why: 'アクセスはアカウントごとのロールに従います。盗まれた開発者の ID では、本番は読み取り専用です。悪い事態ですが、完全な管理者権限よりはるかに被害は小さくなります。その上でガードレールも適用されます。'
      }
    ],
    tryit: {
      task: 'Lumen Health 用に <code>check(account, role, action, region)</code> を書きましょう。アクションが <code>"stop-audit-logging"</code> の場合、リージョンが <code>eu-1</code> でも <code>eu-2</code> でもない場合、または <code>app-prod</code> でアクションが <code>"make-public"</code> の場合は、<code>"DENY (guardrail)"</code> を返します。それ以外は、ロールが許す場合だけ許可します：<code>admin</code> はすべてを許可し、<code>read-only</code> は <code>"read"</code> で始まるアクションだけを許可します。<code>"ALLOW"</code> か <code>"DENY (role)"</code> を返します。',
      hint: 'まずガードレールを確認します（順番は問いません）。ガードレールはどのロールより優先されます。その後でロールを見ます。',
      solution: [
        'REGIONS = {"eu-1", "eu-2"}',
        '',
        'def check(account, role, action, region):',
        '    if action == "stop-audit-logging":',
        '        return "DENY (guardrail)"',
        '    if region not in REGIONS:',
        '        return "DENY (guardrail)"',
        '    if action == "make-public" and account == "app-prod":',
        '        return "DENY (guardrail)"',
        '    if role == "admin":',
        '        return "ALLOW"',
        '    if role == "read-only" and action.startswith("read"):',
        '        return "ALLOW"',
        '    return "DENY (role)"',
        '',
        'print(check("app-dev", "admin", "stop-audit-logging", "eu-1"))  # DENY (guardrail)',
        'print(check("app-staging", "admin", "start-vm", "us-3"))        # DENY (guardrail)',
        'print(check("app-prod", "read-only", "drop-table", "eu-1"))     # DENY (role)',
        'print(check("app-dev", "admin", "drop-table", "eu-1"))          # ALLOW'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cl-cost-optimisation': {
    quiz: [
      {
        q: 'Kumo Mart の支出のうち、チームタグがあるのは 52% だけです。それを最初に直すべきなのはなぜですか？',
        o: [
          'タグのないリソースは 1 時間あたりの料金が高いから',
          '持ち主がいなければ、リソースがまだ必要か誰も判断できず、誰も停止しないから',
          'プロバイダーがタグのないリソースへの課金を拒否するから',
          'タグを付けるとリソースが速く動くから'
        ],
        a: 1,
        why: '無駄は、誰も持ち主のいない行に生き残ります。タグポリシーと作成ログから見つけた持ち主によって、「$19,100 が不明」が、チームが答えられる質問に変わります。'
      },
      {
        q: 'Kumo Mart は $6,700 の無駄をどうやって見つけましたか？',
        o: [
          '最も高い 3 つのリソースを削除して',
          '全チームの予算を同じ割合で削って',
          '請求を利用状況と結合して：3 つのリソースが 30 日間リクエスト 0 だった',
          'すべてをより安いリージョンへ移して'
        ],
        a: 2,
        why: 'コストのデータだけでは無駄は見えません。各行をトラフィックや CPU と並べると、アイドルなリソースが浮かび上がります。持ち主には削除前に通知します。'
      },
      {
        q: '来月、請求は $40,000 から $46,000 に増え、注文は 200,000 件から 260,000 件に増えます。注文あたりのコストはどうなりましたか？',
        o: [
          '$0.20 から約 $0.177 に下がった：健全な成長',
          '15% 上がったので、新たな無駄がある',
          '$0.20 のままだった',
          'サービス別の請求がなければ分からない'
        ],
        a: 0,
        why: '$46,000 ÷ 260,000 ≈ $0.177。合計は増えましたが、1 件の注文を処理するコストは下がりました。'
      },
      {
        q: '常時稼働のクラスターは月 $6,000、スキャン量課金のサービスは 1 TB あたり $5 です。月のスキャン量がいくらを超えると、クラスターのほうが安くなりますか？',
        o: ['300 TB', '1,000 TB', '6,000 TB', '1,200 TB'],
        a: 3,
        why: '損益分岐点 = $6,000 ÷ 1 TB あたり $5 = 1,200 TB。Kumo Mart のスキャン量は 1,000 TB、パーティション分割後は 300 TB なので、クエリごとのスキャン上限を付けたうえで、スキャン量課金が有利です。'
      }
    ],
    tryit: {
      task: '<code>audit(resources, orders)</code> を書きましょう。各リソースは <code>(name, owner, cost, requests_30d)</code> で、<code>owner</code> は <code>None</code> のこともあります。<code>owned_pct</code>（持ち主のいるコストの割合、四捨五入）、<code>idle</code>（リクエスト 0 の名前）、<code>idle_cost</code>、<code>per_order</code>（アイドルなリソースを除いた請求 ÷ 注文数、小数第 3 位に丸める）を持つ dict を返します。',
      hint: 'リスト内包表記でコストを合計し、<code>owner</code> と <code>requests_30d == 0</code> で絞り込みます。',
      solution: [
        'def audit(resources, orders):',
        '    bill = sum(c for _, _, c, _ in resources)',
        '    owned = sum(c for _, o, c, _ in resources if o)',
        '    idle = [(n, c) for n, _, c, r in resources if r == 0]',
        '    idle_cost = sum(c for _, c in idle)',
        '    return {',
        '        "owned_pct": round(owned / bill * 100),',
        '        "idle": [n for n, _ in idle],',
        '        "idle_cost": idle_cost,',
        '        "per_order": round((bill - idle_cost) / orders, 3),',
        '    }',
        '',
        'RES = [("shop-web", "shop", 9800, 4.1e6), ("shop-db", "shop", 7200, 4.1e6),',
        '       ("search", "search", 6400, 2.2e6), ("analytics", "data", 6000, 9e3),',
        '       ("old-staging", "shop", 3100, 0), ("load-test", "search", 2400, 0),',
        '       ("cdn-egress", "shop", 3900, 3.8e6), ("disks-x7", None, 1200, 0)]',
        'print(audit(RES, 200_000))',
        '# {\'owned_pct\': 97, \'idle\': [\'old-staging\', \'load-test\', \'disks-x7\'],',
        '#  \'idle_cost\': 6700, \'per_order\': 0.167}'
      ].join('\n'),
      lang: 'python'
    }
  }
});
