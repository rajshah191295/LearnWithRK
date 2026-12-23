/* DevOps track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gitops': {
    quiz: [
      {
        q: 'レッスンでは、<code>replicas: 3 → 5</code> の変更はどうやってクラスターに届きますか？',
        o: [
          'CI パイプラインが管理者の認証情報で <code>kubectl apply</code> を実行する',
          'レビューされた PR が Git にマージされ、クラスター内のエージェントがリポジトリをプルして適用する',
          'マージ後にエンジニアが <code>kubectl scale</code> を実行する',
          'クラスターが新しいマニフェストを Git に送り返す'
        ],
        a: 1,
        why: 'GitOps はプル型です：クラスター内のエージェントが Git を監視して同期します。外部の誰もクラスターの認証情報を必要とせず、誰も kubectl を実行していません。'
      },
      {
        q: '誰かが Deployment を手作業で 2 にスケールしました。<code>selfHeal: true</code> ではどうなりますか？',
        o: [
          'Git が 2 レプリカに更新される',
          '次の PR までクラスターは 2 のまま',
          'エージェントがドリフトに気づき、Git に書かれた 5 レプリカに戻す',
          'Deployment が削除される'
        ],
        a: 2,
        why: 'Git が信頼できる唯一の情報源です。selfHeal は手作業によるドリフトを元に戻すので、手で行った変更は残りません。本当に変えるには PR を作成します。'
      },
      {
        q: 'イメージ <code>web:1.5</code> が失敗し始めます。レッスンではどうロールバックしますか？',
        o: [
          'コミットを <code>git revert</code> し、エージェントが復元された <code>web:1.4</code> を同期する',
          '失敗している Pod を手作業で削除する',
          'クラスター内で稼働中の Deployment を編集する',
          'selfHeal が最後の正常なイメージを選ぶのを待つ'
        ],
        a: 0,
        why: 'ロールバックもただのコミットです。レビューされ、履歴に記録され、ほかのすべての変更と同じエージェントによって適用されます。'
      },
      {
        q: '<code>prune: true</code> は何をしますか？',
        o: [
          '古い Git ブランチを削除する',
          'ノードから未使用のコンテナイメージを削除する',
          'マニフェストが Git から削除されたら、そのオブジェクトをクラスターから削除する',
          '動かせる Pod の数を制限する'
        ],
        a: 2,
        why: 'prune がないと、Git からマニフェストを削除してもオブジェクトはクラスターで動き続けます。prune があれば、クラスターは両方向で Git と一致します。'
      }
    ],
    tryit: {
      task: '<code>plan_sync(desired, actual, prune=True)</code> を書いてください。どちらもオブジェクト名からその spec への dict です（例：<code>{"web": {"replicas": 5}}</code>）。アクションのリストを返します：<code>desired</code> にだけあるオブジェクトには <code>("create", name)</code>、spec が異なる場合は <code>("update", name)</code>、<code>actual</code> にだけあるオブジェクトには <code>("delete", name)</code>。ただし delete は <code>prune</code> がオンのときだけです。',
      hint: 'create/update のために <code>desired</code> をループし、次に <code>desired</code> にない名前を探して <code>actual</code> をループします。出力が安定するよう、名前をソートします。',
      solution: [
        'def plan_sync(desired, actual, prune=True):',
        '    actions = []',
        '    for name in sorted(desired):',
        '        if name not in actual:',
        '            actions.append(("create", name))',
        '        elif desired[name] != actual[name]:',
        '            actions.append(("update", name))',
        '    if prune:',
        '        for name in sorted(actual):',
        '            if name not in desired:',
        '                actions.append(("delete", name))',
        '    return actions',
        '',
        'git = {"web": {"replicas": 5}, "cache": {"replicas": 1}}',
        'live = {"web": {"replicas": 2}, "old-job": {"replicas": 1}}',
        'print(plan_sync(git, live))',
        '# [(\'create\', \'cache\'), (\'update\', \'web\'), (\'delete\', \'old-job\')]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'k8s-autoscaling': {
    quiz: [
      {
        q: 'HPA の目標は CPU 60% です。3 つの Pod の平均は 90% です。必要なレプリカ数はいくつですか？',
        o: ['3', '4', '5', '6'],
        a: 2,
        why: 'desired = ceil(current × metric / target) = ceil(3 × 90 / 60) = ceil(4.5) = 5。'
      },
      {
        q: '<b>web-5</b> が Pending だったのはなぜで、何が解決しましたか？',
        o: [
          'イメージがなかった。HPA が再ビルドした',
          'どのノードにも空きがなかった。クラスターオートスケーラーがノードを追加した',
          'ヘルスチェックに失敗した。kubelet が再起動した',
          'HPA が maxReplicas に達した。エンジニアが上限を上げた'
        ],
        a: 1,
        why: 'HPA は Pod を追加しますが、Pod にはノード上の空きが必要です。スケジューラーが Pod を配置できないと、クラスターオートスケーラーがノードを追加します。'
      },
      {
        q: '負荷は 30% に下がりましたが、HPA はスケールダウンの前に 300 秒待ちます。なぜですか？',
        o: [
          'スケールダウンはスケールアップより高くつくから',
          'フラッピングを避けるため：短い落ち込みで、1 分後にまた必要になる Pod を削除すべきではない',
          'Kubernetes は 5 分に 1 回しかスケールできないから',
          'メトリクス API は低い値の報告が遅いから'
        ],
        a: 1,
        why: '安定化ウィンドウがスケールダウンを慎重にします。Pod を速く削除しすぎてまた追加すると、無駄な入れ替えとコールドスタートが起きます。'
      },
      {
        q: 'HPA の CPU <b>使用率</b>は、何に対する割合ですか？',
        o: [
          'ノードの CPU 全体',
          'Pod の CPU <code>requests</code>',
          'Pod の CPU <code>limits</code>',
          'クラスター全体の CPU'
        ],
        a: 1,
        why: '使用率は <code>resources.requests.cpu</code> を基準に測られます。requests がないと HPA は割合を計算できないので、Pod はそれを設定する必要があります。'
      }
    ],
    tryit: {
      task: 'HPA の式を使い、<code>min_r</code> と <code>max_r</code> の範囲に収める <code>desired_replicas(current, metric, target, min_r, max_r)</code> を書いてください。次に確認します：目標 60% で 90% の Pod が 3 つ → 5、30% の Pod が 5 つ → 3、max 10 で 100% の Pod が 8 つ → 10（14 ではない）。',
      hint: '<code>math.ceil(current * metric / target)</code> の後に <code>max(min_r, min(max_r, value))</code>。',
      solution: [
        'import math',
        '',
        'def desired_replicas(current, metric, target, min_r=2, max_r=10):',
        '    want = math.ceil(current * metric / target)',
        '    return max(min_r, min(max_r, want))',
        '',
        'print(desired_replicas(3, 90, 60))    # 5',
        'print(desired_replicas(5, 30, 60))    # 3',
        'print(desired_replicas(8, 100, 60))   # 10 (formula says 14)',
        'print(desired_replicas(2, 10, 60))    # 2 (never below min)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'chaos-engineering': {
    quiz: [
      {
        q: 'レッスンでは<b>定常状態</b>をどう定義していますか？',
        o: [
          'すべてのサーバーの CPU が 50% 未満',
          'ログにエラーが出ない',
          'ユーザーが感じるもの：成功率 99.9% 以上かつ p95 レイテンシ 300 ms 未満',
          'recs サービスがすべての呼び出しに応答する'
        ],
        a: 2,
        why: '定常状態はユーザーから見た指標（SLO）です。実験では、障害を注入している間もユーザーがそれを得られるかを問います。'
      },
      {
        q: '障害を <b>web-3</b>（ユーザーの約 5%）にだけ、自動中止付きで注入するのはなぜですか？',
        o: [
          '<b>影響範囲</b>を小さく保ち、弱点があっても少数のユーザーにしか影響せず、すぐに止まるようにするため',
          'web-3 が最も古いサーバーだから',
          'カオスツールは 1 つの Pod しか対象にできないから',
          '結果をグラフにしやすくするため'
        ],
        a: 0,
        why: '小さく始めて、すぐに止める。成功率が 99.5% を下回ったとき、実験は自ら中止し、障害は取り除かれました。'
      },
      {
        q: '実験はどんな弱点を見つけましたか？',
        o: [
          'recs がメモリ不足だった',
          'recs への呼び出しにタイムアウトがなく、Web のワーカーが待ち続けてリクエストが積み上がった',
          'データベースが遅すぎた',
          'ロードバランサーがすべてのトラフィックを web-3 に送った'
        ],
        a: 1,
        why: 'タイムアウトがないので、どのワーカーも遅い recs の呼び出しでブロックされました。1 つの遅い依存先のせいで、p95 は 1.9 秒に上がり、成功率は 96.2% に下がりました。'
      },
      {
        q: '<b>サーキットブレーカー</b>が開くと、recs への呼び出しはどうなりますか？',
        o: [
          'recs が応答するまで再試行される',
          '回復タイムアウトまで、recs を呼ばずにすぐ失敗してフォールバック（人気の商品）に切り替わる',
          'キューに入れられて後で送られる',
          '別のリージョンに送られる'
        ],
        a: 1,
        why: '5 回失敗するとブレーカーが開き、不調のサービスを呼ぶのをやめます。ユーザーは待たされる代わりに、キャッシュされた人気の商品をすぐに受け取り、recs には回復する時間ができます。'
      }
    ],
    tryit: {
      task: '<code>failure_threshold</code> と <code>recovery_timeout</code>（秒）を持つ小さな <code>Breaker</code> クラスを書いてください。<code>call(fn, fallback, now)</code> は <code>fn()</code> を実行します。<code>failure_threshold</code> 回連続で失敗するとブレーカーが開き、<code>recovery_timeout</code> が経過するまで <code>fn</code> を呼ばずに <code>fallback()</code> を返します。成功するとカウントはリセットされます。',
      hint: '<code>failures</code> と <code>opened_at</code> を保持します。開いていて <code>now - opened_at &lt; recovery_timeout</code> なら、すぐにフォールバックを返します。待たずにテストできるよう、<code>now</code> を引数で渡します。',
      solution: [
        'class Breaker:',
        '    def __init__(self, failure_threshold=5, recovery_timeout=30):',
        '        self.limit, self.wait = failure_threshold, recovery_timeout',
        '        self.failures, self.opened_at = 0, None',
        '',
        '    def call(self, fn, fallback, now):',
        '        if self.opened_at is not None:',
        '            if now - self.opened_at < self.wait:',
        '                return fallback()          # open: fail fast',
        '            self.opened_at = None           # half-open: try once',
        '        try:',
        '            result = fn()',
        '        except Exception:',
        '            self.failures += 1',
        '            if self.failures >= self.limit:',
        '                self.opened_at = now',
        '            return fallback()',
        '        self.failures = 0',
        '        return result',
        '',
        'def slow_recs():',
        '    raise TimeoutError("recs took > 200 ms")',
        '',
        'b = Breaker()',
        'for t in range(7):',
        '    print(t, b.call(slow_recs, lambda: "popular items", now=t), b.opened_at)',
        '# opens at t=4; t=5 and t=6 return the fallback without calling recs'
      ].join('\n'),
      lang: 'python'
    }
  }
});
