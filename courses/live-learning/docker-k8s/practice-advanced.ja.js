/* Docker & Kubernetes track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons in advanced.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pods-deployments': {
    quiz: [
      { q: 'KumoCart の web Deployment は replicas: 3 です。誰かがその Pod を 1 つ削除しました。次に何が起きますか？',
        o: ['誰かが再び kubectl apply を実行するまで何も起きない', 'ReplicaSet がテンプレートから新しい Pod を作る', 'kubelet が同じ名前の同じ Pod を再起動する', 'Deployment が自分を 2 にスケールダウンする'], a: 1,
        why: 'ReplicaSet は一致する Pod が 2 個なのに 3 個を望んでいるので、テンプレートから新しい名前と IP の Pod を作ります。誰も何かを再適用する必要はありません。これが調整ループです。' },
      { q: 'ReplicaSet は、どの Pod が「自分の」Pod かをどう決めますか？',
        o: ['Pod 名の接頭辞で', 'Pod が動くノードで', 'Pod が使うイメージで', 'ラベルセレクターで'], a: 3,
        why: 'コントローラーは Pod をラベルで見つけます。セレクター（app: web）は Pod テンプレートのラベルと一致する必要があります。名前は自動生成で、数えるのには使われません。' },
      { q: 'Pod が 3 個動いているときに kubectl scale deployment/web --replicas=5 を実行します。どうなると考えますか？',
        o: ['Pod が 2 個増え、スケジューラーが振り分ける', '新しい Pod 5 個が古い 3 個と入れ替わる', 'エラーになる：replicas は YAML でしか変えられない', '3 個の Pod それぞれの CPU が増える'], a: 0,
        why: 'スケールは望む数を変えるだけです。ReplicaSet は足りない 2 個を足し、既存の Pod には手を付けません。' },
      { q: 'チームメイトが kubectl edit pod で動いている Pod のコンテナイメージを書き換えてバグを直しました。なぜ良くないのでしょう？',
        o: ['Pod はまったく編集できない', 'クラスター内の全 Pod が再起動する', 'テンプレートが変わっていないので、Pod が作り直されると修正が消える', 'Deployment が削除される'], a: 2,
        why: '正しい情報源は Deployment のテンプレートです。次の作り直しやロールアウトで古いイメージに戻ります。代わりに Deployment を変えましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> KumoCart の <b>api</b>（イメージ registry.kumocart.example/api:2.3.0、ポート 8000）は単体の Pod 1 つで動いていて、ノードの再起動で止まりました。<b>3</b> 個のコピーを動かし続け、次の再起動にも耐える Deployment を書いてください。',
      hint: 'apps/v1、replicas、セレクター、そしてセレクターと一致するラベルを持つテンプレートが必要です。',
      solution: [
        'apiVersion: apps/v1',
        'kind: Deployment',
        'metadata:',
        '  name: api',
        'spec:',
        '  replicas: 3',
        '  selector:',
        '    matchLabels:',
        '      app: api',
        '  template:',
        '    metadata:',
        '      labels:',
        '        app: api',
        '    spec:',
        '      containers:',
        '      - name: api',
        '        image: registry.kumocart.example/api:2.3.0',
        '        ports:',
        '        - containerPort: 8000',
        '# kubectl apply -f api.yaml && kubectl get pods -l app=api -o wide'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'k8s-services': {
    quiz: [
      { q: 'api の Pod が作り直され、IP が 10.244.2.4 から 10.244.2.11 に変わりました。web の Pod が api を呼び続けるには、何を変える必要がありますか？',
        o: ['設定を新しい Pod の IP に変える', '何も変えない：Service 名で呼んでいて、エンドポイントは自動で更新される', 'DNS キャッシュの TTL を 0 にする', '再起動が必要'], a: 1,
        why: 'web は http://api/ を呼びます。Service の ClusterIP と名前は変わらず、EndpointSlice は新しい Pod の IP で自動的に更新されます。' },
      { q: 'Service api は port: 80、targetPort: 8000 です。これはどういう意味ですか？',
        o: ['クライアントは 8000 番を呼び、アプリは 80 番で待ち受ける', '両方のポートが全ノードで開く', 'クライアントは 80 番を呼び、通信は Pod の 8000 番に転送される', '80 番は HTTP 用、8000 番は HTTPS 用'], a: 2,
        why: 'port はクライアントが Service に対して使う番号、targetPort はコンテナが実際に待ち受ける番号です。kube-proxy がその間を変換します。' },
      { q: '3 つの api Pod のうち 1 つが readiness プローブに失敗し始めました。その Pod への通信はどうなりますか？',
        o: ['Pod がすぐに再起動される', '通信の 3 分の 1 を受け続ける', '回復するまで Service 全体が止まる', 'エンドポイントから外れ、新しい接続を受けなくなる'], a: 3,
        why: '処理するエンドポイントとして載るのは Ready な Pod だけです。Pod は動き続け（readiness では再起動しない）、再び合格すると戻ります。' },
      { q: 'Pod は Running かつ Ready なのに、新しい Service にエンドポイントがありません。最もありそうな原因は？',
        o: ['セレクターが Pod のラベルと一致していない', 'Service の種類が ClusterIP である', 'Pod に CPU の limits がない', 'Service を作るたびに kube-proxy の再起動が必要'], a: 0,
        why: 'エンドポイントはセレクターから決まります。ラベルの打ち間違い（app: apii）があると一覧は空になります。kubectl get pods --show-labels とセレクターを見比べましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> KumoCart の <b>cache</b> Pod（ラベル app: cache、ポート 6379 の Redis）は名前空間 <b>shop</b> で動いています。api が <b>cache:6379</b> で届くように Service を書き、確認するコマンドを 2 つ挙げてください。',
      hint: 'クラスター内の通信なら ClusterIP で十分です。エンドポイントを確認し、一時的な Pod から接続を試しましょう。',
      solution: [
        'apiVersion: v1',
        'kind: Service',
        'metadata:',
        '  name: cache',
        '  namespace: shop',
        'spec:',
        '  selector:',
        '    app: cache',
        '  ports:',
        '  - port: 6379',
        '    targetPort: 6379',
        '# kubectl get endpointslices -n shop -l kubernetes.io/service-name=cache',
        '# kubectl run -n shop t --rm -it --image=redis:7 -- redis-cli -h cache ping'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'config-secrets': {
    quiz: [
      { q: 'Secret に DB_PASSWORD: czNjcjN0LWV4YW1wbGU= が入っています。これでパスワードはどの程度守られていますか？',
        o: ['十分：クラスターの鍵で暗号化されている', 'それだけではまったく守られない：base64 は誰でも戻せるエンコード', '一部だけ：base64 をデコードできるのはクラスター管理者だけ', 'Secret の type が Opaque なら十分'], a: 1,
        why: 'base64 はバイナリデータをテキストとして安全に保存できるようにするだけです。守りは、Secret を読める人を絞る RBAC、etcd の保存時暗号化、Git に入れないことから生まれます。' },
      { q: 'ConfigMap の LOG_LEVEL を info から debug に変えました。api は LOG_LEVEL を環境変数として読んでいます。動いている Pod には何が見えますか？',
        o: ['1 分ほどで debug', 'すぐに debug', 'Pod が再起動するまでエラー', 'Pod が再起動されるまで info のまま'], a: 3,
        why: '環境変数はコンテナ起動時にコピーされます。Pod を再起動する（kubectl rollout restart）か、代わりにマウントしたファイルから値を読みましょう。' },
      { q: 'ConfigMap のどの使い方なら、再起動せずにアプリが変更を見られますか？',
        o: ['ボリュームとしてマウントし（subPath なし）、ファイルを読み直す', 'env の代わりに envFrom を使う', 'ConfigMap を immutable: true にする', '値をイメージに入れる'], a: 0,
        why: 'kubelet はマウントした ConfigMap のファイルを少し遅れて更新します。envFrom も結局は環境変数で、immutable な ConfigMap は変わらず、値をイメージに焼き込むのは目的に反します。' },
      { q: 'クラスター内の Secret を守る方法として良くないものは？',
        o: ['etcd の保存時暗号化を有効にする', 'RBAC で Secret の get/list を制限する', '変更をレビューできるよう Secret の YAML を Git にコミットする', '外部のシークレットマネージャーから値を同期する'], a: 2,
        why: '平文の Secret YAML を Git に置くと、リポジトリにアクセスできる全員に値が漏れ、履歴に永久に残ります。シークレットマネージャーを使うか、ファイルを暗号化しましょう（例：Sealed Secrets や SOPS）。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> api には <b>PAYMENT_URL</b>（機密でない）と <b>PAYMENT_KEY</b>（機密）が必要です。コマンドラインで両方のオブジェクトを作り、api コンテナに環境変数としてつないでください。',
      hint: '--from-literal を付けた kubectl create configmap / secret generic を使い、env で configMapKeyRef と secretKeyRef を指定します。',
      solution: [
        '# kubectl create configmap pay-config --from-literal=PAYMENT_URL=https://pay.example.test',
        '# kubectl create secret generic pay-cred --from-literal=PAYMENT_KEY=replace-me',
        '# in the api container:',
        'env:',
        '- name: PAYMENT_URL',
        '  valueFrom: { configMapKeyRef: { name: pay-config, key: PAYMENT_URL } }',
        '- name: PAYMENT_KEY',
        '  valueFrom: { secretKeyRef: { name: pay-cred, key: PAYMENT_KEY } }',
        '# then: kubectl rollout restart deployment/api'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'probes-rollouts': {
    quiz: [
      { q: 'Pod がデッドロックしました。プロセスは動いているのに応答しません。どのプローブが、どうやって元に戻しますか？',
        o: ['Readiness：コンテナを再起動する', 'Liveness：3 回続けて失敗すると kubelet がコンテナを再起動する', 'Startup：Pod を別のノードに移す', 'どれでもない：Kubernetes はプロセスが終了したときしか反応しない'], a: 1,
        why: 'Liveness の失敗はコンテナを再起動します。Readiness は Pod を通信から外すだけ、startup はアプリの起動中に他のプローブを遅らせるだけです。' },
      { q: 'web Deployment は replicas: 4、maxSurge: 1、maxUnavailable: 0 です。ロールアウト中の制限は？',
        o: ['Pod は最大 4 個、Ready は最低 3 個', 'Pod は最大 8 個、Ready は最低 4 個', 'Pod は最大 5 個、Ready は最低 3 個', 'Pod は最大 5 個、Ready は最低 4 個'], a: 3,
        why: 'maxSurge 1 で合計 4 + 1 = 5 個まで、maxUnavailable 0 で 4 個すべてが Ready のままでなければなりません。既定値なら 25% / 25% です。' },
      { q: 'web:1.6.0 は readiness に一度も合格しません。maxUnavailable: 0 のとき、ロールアウトはどうなりますか？',
        o: ['止まる：古い Pod が処理を続け、Deployment は ProgressDeadlineExceeded を報告する', '完了し、すべての通信が失敗する', 'Kubernetes が自動でロールバックする', '600 秒後に古い Pod が削除される'], a: 0,
        why: '新しい Pod が Ready にならないので、古い Pod は外されません。progressDeadlineSeconds（既定 600）を過ぎると Deployment は進行していないと記録されます。Deployment は自分ではロールバックしないので、kubectl rollout undo を実行します。' },
      { q: 'liveness プローブの中でデータベースを確認するのはなぜ危険ですか？',
        o: ['liveness プローブはネットワークを呼べない', 'プローブが遅くなり、10 秒ごとに実行できない', 'データベースが少し止まっただけで、全 Pod が liveness に失敗して一斉に再起動する', 'データベースのパスワードが漏れる'], a: 2,
        why: 'アプリを再起動してもデータベースは直らず、全 Pod の同時再起動は小さな揺らぎを障害に変えます。依存先の確認を入れるなら readiness に。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> api は起動時のモデル読み込みに最大 <b>90 秒</b>かかり、通信を受けられるときは <b>/ready</b>、プロセスが健全な間は <b>/live</b> に応答します。起動中に強制終了されないよう、3 つのプローブ（ポート 8000）を書いてください。',
      hint: 'startupProbe：periodSeconds × failureThreshold を 90 以上にします。liveness と readiness は startup に合格してから始まります。',
      solution: [
        'startupProbe:',
        '  httpGet: { path: /live, port: 8000 }',
        '  periodSeconds: 5',
        '  failureThreshold: 20      # 5 × 20 = 100 s ≥ 90 s',
        'readinessProbe:',
        '  httpGet: { path: /ready, port: 8000 }',
        '  periodSeconds: 5',
        'livenessProbe:',
        '  httpGet: { path: /live, port: 8000 }',
        '  periodSeconds: 10',
        '  failureThreshold: 3',
        '# kubectl rollout status deployment/api --timeout=5m || kubectl rollout undo deployment/api'
      ].join('\n'),
      lang: 'yaml'
    }
  }
});
