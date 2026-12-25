/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.exams.push({
 "id": "exam2",
 "title": "模擬試験 2",
 "durationMinutes": 120,
 "description": "120 分で 48 問のシナリオ問題。ドメインの配分は公式の比率（20/20/15/25/20）に従います。本番の試験はライブクラスターでの 15〜20 の実技タスクです。この模試はトラブルシューティングに重点を置き、イベント、ログ、マニフェストを読んで修正方法を選びます。舞台は架空の会社 Sakura Systems です。",
 "questions": [
  {
   "id": "e2-q1",
   "domain": 4,
   "skill": "4.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`RedisCluster` の Operator がインストールされています。`kubectl get rediscluster -n payments` が the server doesn't have a resource type \"rediscluster\" を返します。正しいリソース名とグループを表示するコマンドはどれですか？",
   "options": [
    "`kubectl get pods -n operators`",
    "`kubectl api-resources | grep -i redis`",
    "`kubectl explain pods`",
    "`helm list -A`"
   ],
   "answer": [
    1
   ],
   "explanation": "`kubectl api-resources` は、CRD で追加されたものも含めて、すべての種類を複数形の名前、短縮名、グループとともに一覧表示します。`kubectl get` で使うべき名前がわかります。"
  },
  {
   "id": "e2-q2",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `api`（レプリカ 10）は `maxSurge: 25%` と `maxUnavailable: 25%` を使っています。ローリングアップデート中に存在しうる Pod の最大数と、利用可能でなければならない最小数はいくつですか？",
   "options": [
    "合計 13、利用可能 8",
    "合計 12、利用可能 7",
    "合計 10、利用可能 10",
    "合計 15、利用可能 5"
   ],
   "answer": [
    0
   ],
   "explanation": "maxSurge は切り上げ（10 の 25% = 2.5 なので追加 3、合計 13）、maxUnavailable は切り捨て（利用不可は 2 まで、つまり 8 が利用可能）です。"
  },
  {
   "id": "e2-q3",
   "domain": 4,
   "skill": "4.4.1",
   "type": "single",
   "difficulty": "easy",
   "question": "名前空間 `batch` の Deployment `etl` に、ConfigMap `batch-env` のすべてのキーを環境変数として追加するコマンドはどれですか？",
   "options": [
    "`kubectl -n batch create configmap batch-env --from-deploy=etl`",
    "`kubectl -n batch set volume deploy/etl --configmap=batch-env`",
    "`kubectl -n batch annotate deploy/etl env=batch-env`",
    "`kubectl -n batch set env deploy/etl --from=configmap/batch-env`"
   ],
   "answer": [
    3
   ],
   "explanation": "`kubectl set env --from=configmap/NAME` は、すべてのキーを Pod テンプレートの変数として取り込みます。アノテーションではコンテナの環境は変わりません。"
  },
  {
   "id": "e2-q4",
   "domain": 5,
   "skill": "5.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `payments` の Service `ledger` は `port: 80` と `targetPort: http` です。コンテナは `ports: [{name: web, containerPort: 8080}]` を定義しています。リクエストが失敗します。修正はどれですか？",
   "options": [
    "Service の `port` を `http` に変える",
    "種類を NodePort にする",
    "コンテナのポートに `http` という名前を付ける（または `targetPort: 8080` にする）",
    "コンテナに `hostPort: 80` を追加する"
   ],
   "answer": [
    2
   ],
   "explanation": "名前付きの targetPort は名前付きのコンテナポートと一致しなければなりません。`http` は存在せず、あるのは `web` だけです。ポート名を変えるか番号を使えば対応づけが直ります。"
  },
  {
   "id": "e2-q5",
   "domain": 1,
   "skill": "1.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `batcher` のコンテナ `writer` と `uploader` は `/work` を共有する必要があり、データはコンテナの再起動では残り、Pod の削除では消えてよいものです。何を追加しますか？",
   "options": [
    "`/work` にマウントした `configMap` ボリューム",
    "両方のコンテナで `/work` にマウントした `emptyDir` ボリューム",
    "コンテナごとに 1 つずつ、2 つの別々の PVC",
    "`readOnlyRootFilesystem: false`"
   ],
   "answer": [
    1
   ],
   "explanation": "emptyDir は Pod の生存期間中存在し、コンテナの再起動後も残り、両方のコンテナからマウントできます。ConfigMap のボリュームは読み取り専用で、2 つの別々の PVC では共有されません。"
  },
  {
   "id": "e2-q6",
   "domain": 4,
   "skill": "4.3.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "コンテナに `requests: {cpu: 250m, memory: 128Mi}` と `limits: {cpu: 500m, memory: 128Mi}` があります。正しいものはどれですか？（2 つ選択）",
   "options": [
    "CPU を 500m より多く使うとスロットリングされ、強制終了はされない。",
    "Pod の QoS クラスは Guaranteed である。",
    "スケジューラーはこのコンテナのために 500m の CPU を確保する。",
    "ここではリクエストをリミットより大きくしてよい。",
    "メモリを 128Mi より多く使うとコンテナは OOMKilled になる。"
   ],
   "answer": [
    0,
    4
   ],
   "explanation": "メモリは上限を超えると強制終了され、CPU は上限を超えるとスロットリングされます。CPU のリクエストとリミットが異なるのでクラスは Burstable で、スケジューラーはリミットではなくリクエスト（250m）を確保します。"
  },
  {
   "id": "e2-q7",
   "domain": 5,
   "skill": "5.1.2",
   "type": "multi",
   "difficulty": "hard",
   "question": "Service `billing` にはエンドポイントがあり、port 80、targetPort 8080 です。テスト用の Pod から `wget billing.payments` を実行すると connection refused になり、`kubectl -n payments exec POD -- netstat -tln` ではアプリが `127.0.0.1:8080` で待ち受けています。何で直りますか？（2 つ選択）",
   "options": [
    "readiness プローブを追加する",
    "Service の種類を NodePort に変える",
    "アプリが `0.0.0.0:8080` で待ち受けるように設定する",
    "Service からのトラフィックは localhost ではなく Pod の IP に届くことを理解する",
    "Service を `targetPort: 127.0.0.1` に変える"
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "127.0.0.1 にバインドしたアプリは自分の Pod 内からの接続しか受け付けず、Service のトラフィックは Pod の IP に届きます。0.0.0.0 にバインドすれば直ります。Service の種類やプローブでは、アプリの待ち受け先は変わりません。"
  },
  {
   "id": "e2-q8",
   "domain": 5,
   "skill": "5.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `payments` で、ラベル `app=ledger` の Pod は、ラベル `env=prod` の名前空間にあるラベル `role=frontend` の Pod からのトラフィックだけを受け付ける必要があります。正しい `from` はどれですか？",
   "options": [
    "`from: [{namespaceSelector: {matchLabels: {env: prod}}}, {podSelector: {matchLabels: {role: frontend}}}]`",
    "`from: [{podSelector: {matchLabels: {role: frontend, env: prod}}}]`",
    "`from: [{namespaceSelector: {matchLabels: {env: prod}}, podSelector: {matchLabels: {role: frontend}}}]`",
    "`to: [{namespaceSelector: {matchLabels: {env: prod}}}]`"
   ],
   "answer": [
    2
   ],
   "explanation": "両方のセレクターを持つ 1 つの項目は、prod 名前空間の中の frontend の Pod を意味します（AND）。2 つの項目にすると、prod 名前空間の任意の Pod、または `payments` の frontend の Pod という意味になり、範囲が広がります。"
  },
  {
   "id": "e2-q9",
   "domain": 5,
   "skill": "5.1.2",
   "type": "single",
   "difficulty": "hard",
   "question": "busybox の Pod から `wget -qO- http://reports.reports:8080` を実行するとタイムアウトしますが、`kubectl -n reports port-forward svc/reports 8080:8080` は動きます。Service にはエンドポイントがあります。最も可能性の高い原因はどれですか？",
   "options": [
    "Service のセレクターが誤っている",
    "`reports` の NetworkPolicy が、busybox の Pod の名前空間またはラベルからのトラフィックを遮断している",
    "コンテナのポートが誤っている",
    "Pod が Ready ではない"
   ],
   "answer": [
    1
   ],
   "explanation": "port-forward は API サーバーと kubelet を経由するので NetworkPolicy の対象外ですが、Pod から Service へのトラフィックは対象です。エンドポイントがあるのでセレクターと readiness は問題なく、ポートが誤っていれば port-forward も失敗します。"
  },
  {
   "id": "e2-q10",
   "domain": 1,
   "skill": "1.2.2",
   "type": "multi",
   "difficulty": "hard",
   "question": "名前空間 `batch` の Job `etl` が、Pod テンプレートに `restartPolicy: Always` を入れて適用されました。何が起き、どう直しますか？（2 つ選択）",
   "options": [
    "`backoffLimit: 0` を設定して `Always` を許可する。",
    "API サーバーが拒否する：Job で許されるのは `Never` か `OnFailure` だけ。",
    "`restartPolicy` を `OnFailure`（または `Never`）に変える。",
    "Job は成功後も再起動を続け、永遠に動く。",
    "`kind` を `CronJob` に変えて `Always` を許可する。"
   ],
   "answer": [
    1,
    2
   ],
   "explanation": "検証によって Job の Pod テンプレートの `Always` は拒否されるので、`OnFailure` か `Never` を設定します。CronJob のテンプレートにも同じ規則があり、backoffLimit で変わることはありません。"
  },
  {
   "id": "e2-q11",
   "domain": 5,
   "skill": "5.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "1 つの Ingress で、`api.sakura.test` を Service `api` に、`www.sakura.test` を Service `web` にルーティングする必要があります。どうしますか？",
   "options": [
    "2 つの Ingress クラス",
    "2 つの `pathType` の値を持つ 1 つのルール",
    "2 つの `tls` セクションでルールなし",
    "それぞれ独自の `host` と backend を持つ 2 つの `rules`"
   ],
   "answer": [
    3
   ],
   "explanation": "各ルールは 1 つのホストに一致し、そのパスと backend を列挙するので、2 つのルールで 2 つのホストを扱えます。クラスはコントローラーを選ぶもので、ルーティングを決めるものではありません。"
  },
  {
   "id": "e2-q12",
   "domain": 4,
   "skill": "4.5.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `reports` の Pod は ServiceAccount `report-sa` で動いています。アプリのログに forbidden: User \"system:serviceaccount:reports:report-sa\" cannot list resource \"pods\" と出ます。どうしますか？",
   "options": [
    "`automountServiceAccountToken: false` を設定する",
    "ServiceAccount を作り直す",
    "`reports` で pods の list を許可する Role と、ServiceAccount `reports:report-sa` への RoleBinding を作成する",
    "Pod を `default` ServiceAccount に追加する"
   ],
   "answer": [
    2
   ],
   "explanation": "ServiceAccount は認証されていますが権限がないので、Role と RoleBinding が必要です。トークンを無効にすると匿名になり、完全に失敗します。"
  },
  {
   "id": "e2-q13",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`kubectl rollout history deploy/billing -n payments` で、すべてのリビジョンの CHANGE-CAUSE が `<none>` です。現在のリビジョンに理由を記録するにはどうしますか？",
   "options": [
    "`kubectl -n payments label deploy/billing change-cause=bump`",
    "`kubectl -n payments annotate deploy/billing kubernetes.io/change-cause=\"bump to 3.4\"`",
    "`kubectl -n payments rollout history deploy/billing --cause=bump`",
    "`kubectl -n payments set env deploy/billing CAUSE=bump`"
   ],
   "answer": [
    1
   ],
   "explanation": "CHANGE-CAUSE は `kubernetes.io/change-cause` アノテーションから取られます。ラベルは rollout history に読まれず、新しい環境変数を加えると別のリビジョンができてしまいます。"
  },
  {
   "id": "e2-q14",
   "domain": 5,
   "skill": "5.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `edge` の Service `edge-api` の背後にある実際の IP アドレスを表示するコマンドはどれですか？",
   "options": [
    "`kubectl -n edge get endpointslices -l kubernetes.io/service-name=edge-api`",
    "`kubectl -n edge get svc edge-api -o wide --ips`",
    "`kubectl -n edge top svc edge-api`",
    "`kubectl -n edge logs svc/edge-api`"
   ],
   "answer": [
    0
   ],
   "explanation": "EndpointSlice には `kubernetes.io/service-name` ラベルが付いていて、背後の Pod の IP を列挙します。`get svc -o wide` はセレクターを表示しますが、エンドポイントは表示しません。"
  },
  {
   "id": "e2-q15",
   "domain": 4,
   "skill": "4.5.1",
   "type": "single",
   "difficulty": "easy",
   "question": "テストのために、名前空間 `batch` の ServiceAccount `ci` の短命な API トークンが必要です。どのコマンドですか？",
   "options": [
    "`kubectl -n batch get secret ci-token -o yaml`",
    "`kubectl -n batch describe sa ci --token`",
    "`kubectl -n batch create secret token ci`",
    "`kubectl -n batch create token ci`"
   ],
   "answer": [
    3
   ],
   "explanation": "`kubectl create token` は TokenRequest API で短命なトークンを要求します。長期間有効なトークンの Secret はもう自動では作られないので、通常 `ci-token` は存在しません。"
  },
  {
   "id": "e2-q16",
   "domain": 5,
   "skill": "5.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Ingress の backend が Service `portal` のポート `8080` を指していますが、`kubectl describe ingress` にその backend のエラーが表示されます。Service `portal` は `port: 80, targetPort: 8080` です。何を変更しますか？",
   "options": [
    "Service の targetPort を 80 に変える",
    "`pathType: Exact` を設定する",
    "backend の `service.port.number` を `80` にする",
    "NodePort を追加する"
   ],
   "answer": [
    2
   ],
   "explanation": "Ingress の backend は Service のポート（80）を使い、Service がそれを targetPort（8080）に転送します。Ingress はコンテナのポートを参照しません。"
  },
  {
   "id": "e2-q17",
   "domain": 5,
   "skill": "5.3.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "NetworkPolicy について正しい記述はどれですか？（2 つ選択）",
   "options": [
    "NetworkPolicy はクラスタースコープである。",
    "どの CNI プラグインでも機能する。",
    "2 つのポリシーが同じ Pod を選択すると、許可されるトラフィックは両方の和集合になる。",
    "`podSelector: {}` のポリシーは、その名前空間のすべての Pod に適用される。",
    "NetworkPolicy で特定の Pod からのトラフィックを明示的に拒否できる。"
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "ポリシーは加算式の許可リストで、空の podSelector は名前空間のすべての Pod を選択します。拒否ルールはなく、ポリシーは名前空間スコープで、強制されるかどうかは CNI 次第です。"
  },
  {
   "id": "e2-q18",
   "domain": 3,
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `reports` の Pod を、名前とノードだけを NAME と NODE の列で一覧表示する必要があります。どのコマンドですか？",
   "options": [
    "`kubectl -n reports get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName`",
    "`kubectl -n reports get pods -o wide --columns=NAME,NODE`",
    "`kubectl -n reports top pods --node`",
    "`kubectl -n reports describe pods | grep Node`"
   ],
   "answer": [
    0
   ],
   "explanation": "custom-columns は指定したフィールドだけを、自分で付けた見出しで表示します。`-o wide` は多くの列を表示し、`--columns` フラグはありません。"
  },
  {
   "id": "e2-q19",
   "domain": 3,
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "hard",
   "question": "Pod `ledger` が `CrashLoopBackOff` です。`kubectl describe` には Last State: Terminated、Reason: Error、Exit Code: 1 と表示され、`kubectl logs --previous` には DB_HOST is not set と出ます。Deployment は `envFrom: [{configMapRef: {name: ledger-config}}]` を使い、ConfigMap のキーは `db_host` です。修正はどれですか？",
   "options": [
    "メモリ上限を上げる",
    "readiness プローブを追加する",
    "`restartPolicy` を `OnFailure` に変える",
    "ConfigMap のキーを `DB_HOST` に変える（または `env.valueFrom.configMapKeyRef` で対応づける）、そして Pod を再起動する"
   ],
   "answer": [
    3
   ],
   "explanation": "envFrom はキーをそのまま変数名としてコピーし、名前は大文字と小文字を区別するので、`db_host` では `DB_HOST` は設定されません。そのメッセージを伴う終了コード 1 はアプリの設定エラーで、メモリ（137）やプローブの問題ではありません。"
  },
  {
   "id": "e2-q20",
   "domain": 1,
   "skill": "1.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `payments` の Pod `ledger` が `Pending` です。イベント：persistentvolumeclaim \"ledger-data\" not found。どうしますか？",
   "options": [
    "名前空間 `payments` に `ledger-data` という PV を作成する",
    "ボリュームを `hostPath` に変える",
    "名前空間 `payments` に PVC `ledger-data` を作成する（または `claimName` を既存の PVC に直す）",
    "Pod の CPU リクエストを上げる"
   ],
   "answer": [
    2
   ],
   "explanation": "Pod は自身の名前空間の PVC を `claimName` で参照しますが、そのクレームが存在しません。PV はクラスタースコープで、Pod から直接参照されることはありません。"
  },
  {
   "id": "e2-q21",
   "domain": 4,
   "skill": "4.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `report-gen` は ConfigMap `templates` をボリュームとしてマウントしています。ConfigMap を更新したところ、1 分後にファイルは変わりましたが、`subPath` でマウントした `header.html` だけは変わりません。なぜですか？",
   "options": [
    "ConfigMap が immutable である",
    "`subPath` でマウントしたファイルには ConfigMap の更新が反映されない",
    "HTML ファイルは kubelet に永久にキャッシュされる",
    "Pod に `envFrom` が必要"
   ],
   "answer": [
    1
   ],
   "explanation": "投影された ConfigMap のボリュームはその場で更新されますが、subPath のマウントは固定のコピーです。変更を反映するには Pod を再起動するか、subPath を避けます。"
  },
  {
   "id": "e2-q22",
   "domain": 2,
   "skill": "2.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Deployment `pay-blue` と `pay-green` はどちらもセレクター `app=pay` を使っています。Service `pay` は `app=pay, color=blue` を選択しています。green を作ってから Pod の数がおかしな動きをします。問題と修正はどれですか？（2 つ選択）",
   "options": [
    "Service を削除して代わりに Ingress を使う。",
    "両方の Deployment に `maxSurge: 0` を設定する。",
    "Deployment のセレクターが重なっているため、ReplicaSet 同士が Pod を奪い合う可能性がある。",
    "各 Deployment に、`app=pay, color=blue` と `app=pay, color=green` のような固有のセレクターを付ける。",
    "Service は 2 つのラベルを選択できない。"
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "Deployment のセレクターが重なると、コントローラーが互いの Pod を自分のものとして扱います。各 Deployment には固有のセレクターが必要です。Service は複数のラベルで問題なく選択できます。"
  },
  {
   "id": "e2-q23",
   "domain": 4,
   "skill": "4.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "ClusterRole `secret-reader` があります。名前空間 `payments` の ServiceAccount `vault-sync` が `payments` でのみ Secret を読めるようにする必要があります。何を作成しますか？",
   "options": [
    "`vault-sync` に対する `secret-reader` への ClusterRoleBinding",
    "`--namespace=payments` を付けた新しい ClusterRole",
    "Secret に対する ResourceQuota",
    "ClusterRole `secret-reader` とサブジェクト `payments:vault-sync` を参照する、`payments` の RoleBinding"
   ],
   "answer": [
    3
   ],
   "explanation": "RoleBinding は ClusterRole を参照でき、そのルールをバインディングの名前空間内だけで付与します。ClusterRoleBinding だとすべての名前空間で Secret へのアクセスが付与されます。"
  },
  {
   "id": "e2-q24",
   "domain": 3,
   "skill": "3.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "ポート 9090 の gRPC サービスは標準の gRPC ヘルスプロトコルを実装しています。最も簡単なプローブはどれですか？",
   "options": [
    "`livenessProbe: {httpGet: {path: /grpc, port: 9090}}`",
    "`livenessProbe: {exec: {command: [grpc]}}`",
    "`livenessProbe: {grpc: {port: 9090}}`",
    "`livenessProbe: {tcpSocket: {port: 80}}`"
   ],
   "answer": [
    2
   ],
   "explanation": "`grpc` プローブは gRPC のヘルスチェックを直接呼び出します。HTTP GET は gRPC を話せず、誤ったポートへの TCP チェックでは何も有用な確認ができません。"
  },
  {
   "id": "e2-q25",
   "domain": 2,
   "skill": "2.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "オーバーレイで `app.properties` から ConfigMap `reports-cfg` を作り、ファイルが変わるたびに Deployment の Pod を入れ替える必要があります。役立つ kustomization のフィールドはどれですか？",
   "options": [
    "`resources: [app.properties]`",
    "`configMapGenerator: [{name: reports-cfg, files: [app.properties]}]`",
    "`commonLabels: {cfg: app.properties}`",
    "`images: [{name: app.properties}]`"
   ],
   "answer": [
    1
   ],
   "explanation": "configMapGenerator は名前に内容のハッシュを付けて ConfigMap を作り、参照も更新するので、変更すると新しい名前になり Pod が入れ替わります。properties ファイルはマニフェストではないので、リソースとして列挙すると失敗します。"
  },
  {
   "id": "e2-q26",
   "domain": 4,
   "skill": "4.4.2",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `gateway` は Secret `edge-tls` のキー `tls.key` を変数 `TLS_KEY` として読む必要があります。正しいコンテナの記述はどれですか？",
   "options": [
    "`env: [{name: TLS_KEY, valueFrom: {secretKeyRef: {name: edge-tls, key: tls.key}}}]`",
    "`env: [{name: TLS_KEY, valueFrom: {configMapKeyRef: {name: edge-tls, key: tls.key}}}]`",
    "`envFrom: [{secretRef: {name: edge-tls, key: tls.key}}]`",
    "`env: [{name: TLS_KEY, value: secret/edge-tls/tls.key}]`"
   ],
   "answer": [
    0
   ],
   "explanation": "`secretKeyRef` は Secret の 1 つのキーを 1 つの変数に対応づけます。`configMapKeyRef` は ConfigMap を読むもので、`envFrom` に `key` フィールドはありません。"
  },
  {
   "id": "e2-q27",
   "domain": 2,
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`helm install metrics sakura/exporter -n monitoring` が cannot re-use a name that is still in use で失敗します。新しい設定を既存のリリースに適用したいです。どのコマンドですか？",
   "options": [
    "`helm install metrics sakura/exporter -n monitoring --replace-all`",
    "`helm rollback metrics -n monitoring`",
    "`helm create metrics -n monitoring`",
    "`helm upgrade metrics sakura/exporter -n monitoring`"
   ],
   "answer": [
    3
   ],
   "explanation": "既存のリリースは `helm upgrade`（または `upgrade --install`）で変更します。ロールバックは古いリビジョンに戻すもので、`create` はチャートのひな形を作るものです。"
  },
  {
   "id": "e2-q28",
   "domain": 2,
   "skill": "2.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`kubectl apply -f overlays/staging/` を実行すると、kustomization で両方を設定しているのに、`stg-` 接頭辞なしで誤った名前空間にオブジェクトが作られます。なぜですか？",
   "options": [
    "Kustomize は namePrefix をサポートしていない",
    "名前空間も `kubectl config` で設定する必要がある",
    "`-f` は素のファイルを適用し `kustomization.yaml` を無視する。`kubectl apply -k overlays/staging` を使う",
    "オーバーレイに `--recursive` が必要"
   ],
   "answer": [
    2
   ],
   "explanation": "Kustomize を実行するのは `-k` だけです。`-f` では kubectl が各 YAML ファイルを書かれたとおりに適用します。"
  },
  {
   "id": "e2-q29",
   "domain": 5,
   "skill": "5.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "トラフィックをプロキシせずに `db.legacy.sakura.test` への DNS CNAME を作る Service の種類はどれですか？",
   "options": [
    "`clusterIP: None` の `type: ClusterIP`",
    "`externalName: db.legacy.sakura.test` の `type: ExternalName`",
    "`externalIPs` を持つ `type: NodePort`",
    "`type: LoadBalancer`"
   ],
   "answer": [
    1
   ],
   "explanation": "ExternalName は CNAME レコードを返し、エンドポイントもプロキシもありません。ヘッドレスの ClusterIP はクラスター内の Pod を選択します。"
  },
  {
   "id": "e2-q30",
   "domain": 1,
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `edge` のノードエージェント用に、生成した Deployment のマニフェストの `kind` を `DaemonSet` に変えました。`kubectl apply` が unknown field \"spec.replicas\" と \"spec.strategy\" で失敗します。どうしますか？",
   "options": [
    "spec から `replicas` と `strategy` を削除する",
    "`replicas` をノード数に設定する",
    "`apiVersion` を `v1` に変える",
    "apply に `--force` を付ける"
   ],
   "answer": [
    0
   ],
   "explanation": "DaemonSet には `replicas` がなく、`strategy` の代わりに `updateStrategy` を使うので、それらの Deployment のフィールドは削除が必要です。DaemonSet は `apps/v1` のままです。"
  },
  {
   "id": "e2-q31",
   "domain": 1,
   "skill": "1.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `reports` の CronJob `nightly-report` が昨夜失敗しました。スケジュールを待たずに今すぐ 1 回実行する必要があります。どのコマンドですか？",
   "options": [
    "`kubectl -n reports rollout restart cronjob/nightly-report`",
    "`kubectl -n reports patch cronjob nightly-report -p '{\"spec\":{\"schedule\":\"now\"}}'`",
    "`kubectl -n reports run nightly-report --from=cronjob`",
    "`kubectl -n reports create job manual-1 --from=cronjob/nightly-report`"
   ],
   "answer": [
    3
   ],
   "explanation": "`create job --from=cronjob/NAME` は CronJob のテンプレートからすぐに Job を作ります。CronJob はロールアウトできず、`now` は cron のスケジュールではありません。"
  },
  {
   "id": "e2-q32",
   "domain": 5,
   "skill": "5.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `batch` にデフォルトで送信を拒否するポリシーを適用した後、Job が `db.payments` の TCP 5432 に到達できなくなりました。DNS とともにそれを許可する送信ルールはどれですか？",
   "options": [
    "`ingress: [{from: [{namespaceSelector: {}}]}]`",
    "`egress: [{ports: [{port: 5432}]}]` だけ",
    "`egress: [{to: [{namespaceSelector: {matchLabels: {kubernetes.io/metadata.name: payments}}}], ports: [{protocol: TCP, port: 5432}]}, {ports: [{protocol: UDP, port: 53}, {protocol: TCP, port: 53}]}]`",
    "`policyTypes: [Ingress]`"
   ],
   "answer": [
    2
   ],
   "explanation": "送信にはデータベースへのルールとポート 53 の DNS の両方が必要で、そうでなければ名前が解決できません。受信ルールでは外向きのトラフィックは開かず、5432 だけのルールでは DNS が遮断されたままです。"
  },
  {
   "id": "e2-q33",
   "domain": 4,
   "skill": "4.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `reports` が 0/3 ready です。`kubectl describe rs` には exceeded quota: batch-quota, requested: requests.cpu=500m, used: requests.cpu=3800m, limited: requests.cpu=4 と表示されます。何が起きていますか？",
   "options": [
    "ノードに CPU が残っていない",
    "新しい Pod が名前空間の CPU リクエストのクォータを超えてしまうため、拒否されている",
    "CPU のリミットが低すぎて Pod がスロットリングされている",
    "Deployment に LimitRange が必要"
   ],
   "answer": [
    1
   ],
   "explanation": "ResourceQuota のアドミッションは、リクエストが名前空間の合計を超える Pod を拒否します（3800m + 500m > 4）。ノードの容量の問題なら、代わりに Pod に FailedScheduling が表示されます。"
  },
  {
   "id": "e2-q34",
   "domain": 2,
   "skill": "2.3.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Helm について正しい記述はどれですか？（2 つ選択）",
   "options": [
    "`-n` なしの `helm list` はすべての名前空間のリリースを表示する。",
    "`helm repo add` はリポジトリのすべてのチャートをインストールする。",
    "Helm のリリースはクラスタースコープである。",
    "`helm template` は何もインストールせずにローカルでマニフェストをレンダリングする。",
    "`helm uninstall` はリリースのリソースをクラスターから削除する。"
   ],
   "answer": [
    3,
    4
   ],
   "explanation": "`helm template` はマニフェストを表示するだけで、`uninstall` はリリースのオブジェクトを削除します。`helm list` は `-n` や `-A` を渡さない限り現在の名前空間を使い、リリースは名前空間ごとに保存されます。"
  },
  {
   "id": "e2-q35",
   "domain": 1,
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Sakura Systems の `/opt/reports` の Containerfile は、Go のツールチェーン全体を残しているため 1.2 GB のイメージになります。ビルドでのコンパイルは続けつつ、最終的なイメージを小さくする変更はどれですか？",
   "options": [
    "同じステージの最後に `RUN rm -rf /usr/local/go` を追加する",
    "圧縮付きで `docker save` を使う",
    "`imagePullPolicy: IfNotPresent` を設定する",
    "マルチステージビルドを使う：`golang` のステージでコンパイルし、`COPY --from=build` でバイナリだけを小さなベースに入れる"
   ],
   "answer": [
    3
   ],
   "explanation": "マルチステージビルドではツールチェーンが前のステージに残り、最終イメージに届くのはバイナリだけです。後のレイヤーでファイルを消しても、それを含む前のレイヤーは小さくなりません。"
  },
  {
   "id": "e2-q36",
   "domain": 4,
   "skill": "4.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "ユーザー `aoi` が名前空間 `reports` でできることをすべて一覧表示するコマンドはどれですか？",
   "options": [
    "`kubectl get rolebindings -n reports --user=aoi`",
    "`kubectl describe user aoi -n reports`",
    "`kubectl auth can-i --list -n reports --as=aoi`",
    "`kubectl auth whoami --as=aoi`"
   ],
   "answer": [
    2
   ],
   "explanation": "`auth can-i --list` は偽装したユーザーに許可された動詞とリソースを表示します。describe できる User オブジェクトはなく、`whoami` は身元を表示するだけです。"
  },
  {
   "id": "e2-q37",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "名前空間 `batch` の Deployment `worker` をレプリカ 6 にスケールするコマンドはどれですか？",
   "options": [
    "`kubectl -n batch set replicas deploy/worker 6`",
    "`kubectl -n batch scale deploy/worker --replicas=6`",
    "`kubectl -n batch rollout scale deploy/worker 6`",
    "`kubectl -n batch autoscale deploy/worker --replicas=6`"
   ],
   "answer": [
    1
   ],
   "explanation": "`kubectl scale --replicas` は数を直接設定します。`autoscale` は固定の数ではなく最小/最大値を持つ HPA を作ります。"
  },
  {
   "id": "e2-q38",
   "domain": 2,
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "カナリア `reports-v2`（レプリカ 1）が 1 つの Service の背後で `reports-v1`（レプリカ 3）と並んで動いています。v2 でエラー率が上がりました。デバッグ用に残しつつ、最も速くトラフィックを止めるにはどうしますか？",
   "options": [
    "v2 の Pod テンプレートから共通の Service 用ラベルを外す（ラベルを編集するなど）か、v2 を 0 にスケールする",
    "Service を削除する",
    "`kubectl rollout undo deploy/reports-v1` を実行する",
    "v1 をレプリカ 30 に増やす"
   ],
   "answer": [
    0
   ],
   "explanation": "v2 の Pod を Service のセレクターから外す（または 0 にスケールする）とトラフィックが止まります。v1 を増やしても v2 の割合が小さくなるだけで、Service を削除するとすべてが壊れます。"
  },
  {
   "id": "e2-q39",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "hard",
   "question": "名前空間 `edge` の Deployment `gateway` のロールアウトが止まっています。`kubectl rollout status` は待ち続け、新しい Pod 2 つが `ImagePullBackOff`、古い Pod はまだサービスを提供しています。最善の即時対応はどれですか？",
   "options": [
    "`kubectl -n edge delete pods --all`",
    "`kubectl -n edge scale deploy/gateway --replicas=0`",
    "`kubectl -n edge rollout pause deploy/gateway` を実行してそのままにする",
    "`kubectl -n edge rollout undo deploy/gateway`"
   ],
   "answer": [
    3
   ],
   "explanation": "undo はテンプレートを正常なリビジョンに戻し、壊れた新しい ReplicaSet はスケールダウンされます。すべての Pod の削除や 0 へのスケールは障害を起こし、一時停止では壊れた Pod が残ったままです。"
  },
  {
   "id": "e2-q40",
   "domain": 3,
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "名前空間 `batch` の Pod `etl-x2` のコンテナ `worker` がクラッシュして再起動しました。クラッシュしたインスタンスのログを `/opt/out/crash.log` に保存するコマンドはどれですか？",
   "options": [
    "`kubectl -n batch logs etl-x2 -c worker -f > /opt/out/crash.log`",
    "`kubectl -n batch describe pod etl-x2 > /opt/out/crash.log`",
    "`kubectl -n batch logs etl-x2 -c worker -p > /opt/out/crash.log`",
    "`kubectl -n batch get events > /opt/out/crash.log`"
   ],
   "answer": [
    2
   ],
   "explanation": "`-p`（`--previous`）は直前に終了したインスタンスを読みます。`-f` は新しいインスタンスを追跡し続け、終わりません。"
  },
  {
   "id": "e2-q41",
   "domain": 4,
   "skill": "4.4.2",
   "type": "multi",
   "difficulty": "medium",
   "question": "`data: {password: s3cret}` で Secret のマニフェストを書いたところ、apply が illegal base64 のエラーで失敗します。有効な修正はどれですか？（2 つ選択）",
   "options": [
    "`data` の下に base64 でエンコードした値（`echo -n s3cret | base64`）を入れる",
    "`type` を `kubernetes.io/tls` に変える",
    "`data` の下で値を引用符で囲む",
    "値を `metadata.annotations` に移す",
    "代わりに `stringData: {password: s3cret}` を使う"
   ],
   "answer": [
    0,
    4
   ],
   "explanation": "`data` には base64 の値が必要で、`stringData` は平文を受け取りサーバーがエンコードします。引用符で囲んでも平文は有効な base64 にならず、TLS の種類には証明書のキーが必要です。"
  },
  {
   "id": "e2-q42",
   "domain": 3,
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `edge-proxy` が `Pending` で、イベントには 0/3 nodes are available: 3 node(s) didn't match Pod's node affinity/selector と表示されます。Pod には `nodeSelector: {disk: ssd}` があります。そのラベルを持つノードがあるかを確認するコマンドはどれですか？",
   "options": [
    "`kubectl get nodes -l disk=ssd`",
    "`kubectl top nodes --label disk=ssd`",
    "`kubectl describe pod edge-proxy --nodes`",
    "`kubectl get pods -l disk=ssd`"
   ],
   "answer": [
    0
   ],
   "explanation": "ラベルセレクターでノードを一覧表示すると、nodeSelector に一致するノードがあるかがわかります。Pod のラベルはノードの選択とは関係ありません。"
  },
  {
   "id": "e2-q43",
   "domain": 4,
   "skill": "4.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "名前空間 `edge` で Pod の作成が pods \"probe\" is forbidden: violates PodSecurity \"restricted:latest\": allowPrivilegeEscalation != false, unrestricted capabilities, runAsNonRoot != true で失敗します。受け入れられるようにする変更はどれですか？（2 つ選択）",
   "options": [
    "コンテナの securityContext に `allowPrivilegeEscalation: false` と `capabilities: {drop: [ALL]}` を設定する",
    "securityContext に（非 root ユーザーとともに）`runAsNonRoot: true` を設定する",
    "`create pods` を付与する RoleBinding を作成する",
    "imagePullSecret を追加する",
    "名前空間の ResourceQuota を引き上げる"
   ],
   "answer": [
    0,
    1
   ],
   "explanation": "メッセージには失敗した restricted レベルのチェックが列挙されており、それらのフィールドを直せば Pod はアドミッションを通過します。これは RBAC の拒否ではなくアドミッションでの拒否なので、バインディングは役に立ちません。"
  },
  {
   "id": "e2-q44",
   "domain": 3,
   "skill": "3.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Pod `api` が数分ごとに再起動します。`kubectl describe` には Liveness probe failed: Get \"http://10.0.3.7:8080/healthz\": context deadline exceeded と表示されます。このエンドポイントは負荷時に約 2 秒かかるデータベースクエリを実行します。何で直りますか？（2 つ選択）",
   "options": [
    "liveness プローブを readiness プローブだけに変え、確認せずに liveness を完全にやめる",
    "`restartPolicy: Never` を設定する",
    "CPU のリミットを 10 コアに上げる",
    "`/healthz` がデータベースではなくプロセス自体だけを確認するようにする",
    "`timeoutSeconds` をデフォルトの 1 秒より大きくする"
   ],
   "answer": [
    3,
    4
   ],
   "explanation": "プローブはデフォルトで 1 秒でタイムアウトしますが、遅いデータベースの確認には 2 秒かかります。軽い liveness チェックか長いタイムアウトにすれば、誤った再起動は止まります。再起動を無効にしても問題が隠れるだけです。"
  },
  {
   "id": "e2-q45",
   "domain": 4,
   "skill": "4.6.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Pod `scanner` は Pod レベルで `runAsUser: 1000` と `fsGroup: 3000` を設定し、`/data` に emptyDir をマウントしています。コンテナは `runAsUser: 2000` を設定しています。正しいものはどれですか？（2 つ選択）",
   "options": [
    "`privileged: true` がないとボリュームに書き込めない。",
    "コンテナのプロセスは UID 2000 で実行される。",
    "`/data` に作られたファイルのグループ所有者は GID 3000 になる。",
    "Pod レベルが常に優先されるので、コンテナは UID 1000 で実行される。",
    "`fsGroup` はコンテナレベルでも設定して上書きできる。"
   ],
   "answer": [
    1,
    2
   ],
   "explanation": "コンテナレベルの runAsUser は Pod の値を上書きし、fsGroup は emptyDir など対応するボリュームにグループを設定します。fsGroup は Pod レベルにしかなく、ボリュームへの書き込みに特権モードは必要ありません。"
  },
  {
   "id": "e2-q46",
   "domain": 1,
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "podman で `reports:1.0` をビルドしました。これに `registry.sakura.test/batch/reports:1.0` というタグも付ける必要があります。どのコマンドですか？",
   "options": [
    "`podman tag reports:1.0 registry.sakura.test/batch/reports:1.0`",
    "`podman build --retag reports:1.0 registry.sakura.test/batch/reports:1.0`",
    "`podman rename reports:1.0 registry.sakura.test/batch/reports:1.0`",
    "`podman save reports:1.0 registry.sakura.test/batch/reports:1.0`"
   ],
   "answer": [
    0
   ],
   "explanation": "`podman tag SOURCE TARGET` は同じイメージに別の名前を追加します。`save` はアーカイブを書き出すもので、他のコマンドはこの目的には使えません。"
  },
  {
   "id": "e2-q47",
   "domain": 1,
   "skill": "1.3.1",
   "type": "single",
   "difficulty": "hard",
   "question": "名前空間 `batch` の Job `export` は、`containers` にアプリのコンテナとログ転送用のコンテナを持っています。アプリは終了しますが、転送用コンテナが動き続けるため Job が完了しません。現在の Kubernetes でこれを直す変更はどれですか？",
   "options": [
    "`activeDeadlineSeconds: 1` を設定する",
    "転送用コンテナに liveness プローブを付ける",
    "`parallelism: 2` を設定する",
    "転送用コンテナを `restartPolicy: Always` 付きで `initContainers` に移す（ネイティブサイドカー）"
   ],
   "answer": [
    3
   ],
   "explanation": "ネイティブサイドカーはメインのコンテナが終了した後に停止されるので、Job は完了できます。極端に短い期限は Job を失敗として終わらせ、プローブや parallelism では転送用コンテナは終わりません。"
  },
  {
   "id": "e2-q48",
   "domain": 3,
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`hpa.yaml` を適用すると Warning: autoscaling/v2beta2 HorizontalPodAutoscaler is deprecated と表示されます。どうすべきですか？",
   "options": [
    "無視する。警告がエラーになることはない",
    "`kind` を `Deployment` に変える",
    "`apiVersion` を `autoscaling/v2` に変え、`kubectl explain hpa --api-version=autoscaling/v2` でフィールドを確認する",
    "metrics-server を削除する"
   ],
   "answer": [
    2
   ],
   "explanation": "非推奨の警告は、そのバージョンが削除されることを意味します。安定版の `autoscaling/v2` に移行しましょう。無視すると、削除されたリリース以降にマニフェストが壊れます。"
  }
 ]
});
