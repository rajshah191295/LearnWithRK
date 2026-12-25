/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.exams.push({
 "id": "exam1",
 "title": "模擬試験 1",
 "durationMinutes": 120,
 "description": "120 分で 40 問のシナリオ問題。ドメインの配分は公式の比率（20/20/15/25/20）に従います。本番の試験はライブクラスターでの 15〜20 の実技タスクで、ここでの各問題はそのようなタスク（kubectl コマンド、マニフェストの変更、原因の診断）を再現しています。舞台は架空の会社 PaperKite です。",
 "questions": [
  {
   "id": "e1-q1",
   "domain": 3,
   "skill": "3.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "コンテナに `livenessProbe: {httpGet: {path: /healthz, port: 8080}, periodSeconds: 5, failureThreshold: 3}` があります。アプリは 8081 で待ち受けています。何が起きますか？（2 つ選択）",
   "options": [
    "約 15 秒間失敗が続くとコンテナが再起動される。",
    "Pod はエンドポイントから外されるだけで、再起動はされない。",
    "プローブは自動的にコンテナの他のポートを試す。",
    "Pod は Pending のままになる。",
    "8080 では何も応答しないので、プローブは失敗する。"
   ],
   "answer": [
    0,
    4
   ],
   "explanation": "プローブは待ち受けのないポートにアクセスするので失敗し、5 秒間隔で 3 回失敗すると再起動され、やがて CrashLoopBackOff になります。プローブがポートを推測することはなく、エンドポイントから外すのは readiness の動作です。"
  },
  {
   "id": "e1-q2",
   "domain": 1,
   "skill": "1.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `shop` の PVC `media-store` は `storageClassName: fast` を要求していますが、クラスターには StorageClass `standard` と `premium` しかありません。何が起きますか？",
   "options": [
    "`fast` という名前のクラスがないためプロビジョニングできず、`Pending` のままになる",
    "自動的に `standard` にバインドされる",
    "API サーバーが PVC を拒否する",
    "十分な容量のある任意の PV にバインドされる"
   ],
   "answer": [
    0
   ],
   "explanation": "存在しないクラスを指定した PVC は Pending のままで、プロビジョニングも一致もされません。クラスを指定していない PVC だけがデフォルトのクラスを受け取ります。"
  },
  {
   "id": "e1-q3",
   "domain": 4,
   "skill": "4.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "ユーザー `ken` に deployments.apps is forbidden: User \"ken\" cannot list resource \"deployments\" in API group \"apps\" in the namespace \"shop\" と表示されます。最小権限で直す手順はどれですか？",
   "options": [
    "ClusterRole `cluster-admin` を `ken` にバインドする",
    "`ken` を Pod Security Admission のラベルに追加する",
    "`ken` 用の ResourceQuota を作成する",
    "`shop` に deployments の get/list を許可する Role を作り、`ken` への RoleBinding を作る"
   ],
   "answer": [
    3
   ],
   "explanation": "このエラーは 1 つの名前空間での RBAC による拒否なので、名前空間スコープの Role と RoleBinding で限定的に直せます。cluster-admin は広すぎ、クォータや Pod Security は認可ではなくアドミッション制御です。"
  },
  {
   "id": "e1-q4",
   "domain": 3,
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`/opt/old/pdb.yaml` のマニフェストは、クラスターがもう提供していない `apiVersion: policy/v1beta1` を使っています。何に変更しますか？",
   "options": [
    "`apps/v1`",
    "`batch/v1`",
    "`policy/v1`",
    "`autoscaling/v2`"
   ],
   "answer": [
    2
   ],
   "explanation": "PodDisruptionBudget は `policy/v1` で安定版です。他のグループに含まれるのは Deployment、Job、HPA であり、PDB ではありません。"
  },
  {
   "id": "e1-q5",
   "domain": 4,
   "skill": "4.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "クラスターには Operator による種類 `Certificate` の CRD があります。`spec` が受け付けるフィールドを知る必要があります。最も役立つコマンドはどれですか？",
   "options": [
    "`kubectl describe operator certificate`",
    "`kubectl explain certificate.spec`",
    "`kubectl get certificate --schema`",
    "`kubectl api-versions certificate`"
   ],
   "answer": [
    1
   ],
   "explanation": "`kubectl explain` は組み込みの種類と同じように CRD の OpenAPI スキーマを読みます。他のコマンドはフィールドの説明を表示しません。"
  },
  {
   "id": "e1-q6",
   "domain": 3,
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `media-api` が `ImagePullBackOff` を示しています。イベントには manifest for paperkite/media-api:2.10 not found と表示されます。レジストリにはタグ 2.1 と 2.9 があります。どうしますか？",
   "options": [
    "タスクの要件に沿って、イメージタグを `2.9` など存在するものに直す",
    "imagePullSecret を追加する",
    "メモリ上限を上げる",
    "`imagePullPolicy: Never` を設定する"
   ],
   "answer": [
    0
   ],
   "explanation": "manifest not found はタグが存在しないことを意味します。プルシークレットは認可エラーに効くもので、`Never` は存在しないローカルイメージを使おうとするだけです。"
  },
  {
   "id": "e1-q7",
   "domain": 1,
   "skill": "1.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `media` の Pod `thumbs` の STATUS が `Init:CrashLoopBackOff` です。原因を表示するコマンドはどれですか？",
   "options": [
    "`kubectl -n media logs thumbs`",
    "`kubectl -n media top pod thumbs`",
    "`kubectl -n media get pod thumbs -o wide`",
    "`kubectl -n media logs thumbs -c <init-container-name>`"
   ],
   "answer": [
    3
   ],
   "explanation": "init コンテナが失敗しているので、`-c` とその名前（`kubectl describe` で確認）でログを読みます。単なる `kubectl logs` はまだ起動していないアプリのコンテナを対象にします。"
  },
  {
   "id": "e1-q8",
   "domain": 2,
   "skill": "2.1.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Deployment `api` のイメージ、環境変数、リソースを変更し、3 つを 1 回のロールアウトで反映したいです。有効な手順はどれですか？（2 つ選択）",
   "options": [
    "`kubectl rollout pause deploy/api` を実行し、3 つの変更をしてから `kubectl rollout resume deploy/api` を実行する",
    "1 回の `kubectl edit deploy/api` のセッションで 3 つの変更をすべて行う",
    "`--record` を付けて `kubectl set` コマンドを 3 回実行する",
    "変更のたびに Deployment を 0 にスケールする",
    "変更のたびに `kubectl rollout undo` を実行する"
   ],
   "answer": [
    0,
    1
   ],
   "explanation": "一時停止すると resume までロールアウトが保留され、1 回の編集ではすべての変更が 1 つのテンプレート更新として保存されます。`--record` は非推奨で変更をまとめる機能はなく、0 へのスケールは停止時間を生みます。"
  },
  {
   "id": "e1-q9",
   "domain": 4,
   "skill": "4.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "API リクエストの経路について正しい記述はどれですか？（2 つ選択）",
   "options": [
    "RBAC はオブジェクトが etcd に保存された後に実行される。",
    "ResourceQuota は認可モードの 1 つである。",
    "ServiceAccount では認可が省略される。",
    "認証は認可の前に実行される。",
    "アドミッションコントローラーは保存前にオブジェクトを変更（mutate）できる。"
   ],
   "answer": [
    3,
    4
   ],
   "explanation": "リクエストは認証され、認可され、アドミッションを通過します。アドミッションでは、検証と保存の前に mutating コントローラーがリクエストを変更できます。クォータはアドミッションで強制され、ServiceAccount も他のサブジェクトと同様に認可されます。"
  },
  {
   "id": "e1-q10",
   "domain": 4,
   "skill": "4.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `shop` で、Deployment `web` のコンテナ `web` に CPU 200m のリクエストとメモリ 300Mi のリミットを設定するコマンドはどれですか？",
   "options": [
    "`kubectl -n shop set resources deploy/web -c web --requests=cpu=200m --limits=memory=300Mi`",
    "`kubectl -n shop scale deploy/web --cpu=200m --memory=300Mi`",
    "`kubectl -n shop set limits deploy/web cpu=200m memory=300Mi`",
    "`kubectl -n shop autoscale deploy/web --cpu=200m`"
   ],
   "answer": [
    0
   ],
   "explanation": "`kubectl set resources` は指定したコンテナのリクエストとリミットを編集します。`scale` と `autoscale` はレプリカ数を変え、`set limits` は存在しません。"
  },
  {
   "id": "e1-q11",
   "domain": 5,
   "skill": "5.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "名前空間 `checkout` の Deployment `cart` をクラスター内のポート 80 で公開し、コンテナのポート 9000 に転送するコマンドはどれですか？",
   "options": [
    "`kubectl -n checkout expose deploy cart --port=9000 --target-port=80`",
    "`kubectl -n checkout create ingress cart --port=80`",
    "`kubectl -n checkout port-forward deploy/cart 80:9000`",
    "`kubectl -n checkout expose deploy cart --port=80 --target-port=9000`"
   ],
   "answer": [
    3
   ],
   "explanation": "`expose` は Deployment のセレクターを使って、`port` 80、`targetPort` 9000 の ClusterIP の Service を作ります。`port-forward` は手元のターミナルから一時的なトンネルを開くだけです。"
  },
  {
   "id": "e1-q12",
   "domain": 2,
   "skill": "2.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "ベースフォルダー `/opt/shop/base` には Deployment `web` があります。オーバーレイ `prod` では、レプリカ 5、`paperkite/web` のイメージタグ `2.0` で動かす必要があります。正しいオーバーレイの kustomization はどれですか？",
   "options": [
    "`bases: web`, `spec.replicas: 5`, `image: paperkite/web:2.0`",
    "`resources: [../base]`, `patches: replicas=5`, `tag: 2.0`",
    "`resources: [../base]`, `replicas: [{name: web, count: 5}]`, `images: [{name: paperkite/web, newTag: \"2.0\"}]`",
    "`include: ../base`, `scale: 5`, `images: 2.0`"
   ],
   "answer": [
    2
   ],
   "explanation": "`replicas` と `images` は、ベースを編集せずに名前を指定して数やタグを変える Kustomize のトランスフォーマーです。他の選択肢は Kustomize が認識しないフィールドを使っています。"
  },
  {
   "id": "e1-q13",
   "domain": 5,
   "skill": "5.2.1",
   "type": "multi",
   "difficulty": "medium",
   "question": "Ingress で `pay.paperkite.test` を HTTPS で提供する必要があります。証明書と鍵はファイルにあります。何が必要ですか？（2 つ選択）",
   "options": [
    "Ingress の名前空間での `kubectl create secret tls pay-tls --cert=tls.crt --key=tls.key`",
    "`hosts: [pay.paperkite.test]` と `secretName: pay-tls` を持つ `tls` セクション",
    "`kube-system` にある generic の Secret",
    "各 backend の Service に 443 の NodePort",
    "パスに `pathType: TLS`"
   ],
   "answer": [
    0,
    1
   ],
   "explanation": "Ingress は `tls` セクションを通じて、自身の名前空間の `kubernetes.io/tls` の Secret を参照します。他の名前空間の Secret は使われず、`TLS` は pathType ではありません。"
  },
  {
   "id": "e1-q14",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `checkout` の Deployment `checkout` をイメージ `paperkite/checkout:4.2` に切り替え、完了まで見届けたいです。コンテナ名は `app` です。どのコマンドですか？",
   "options": [
    "`kubectl -n checkout set image deploy/checkout app=paperkite/checkout:4.2` の後に `kubectl -n checkout rollout status deploy/checkout`",
    "`kubectl -n checkout set image deploy/checkout checkout=paperkite/checkout:4.2` の後に `kubectl -n checkout get pods -w`",
    "`kubectl -n checkout rollout restart deploy/checkout --image=paperkite/checkout:4.2`",
    "`kubectl -n checkout edit pod checkout --image=paperkite/checkout:4.2`"
   ],
   "answer": [
    0
   ],
   "explanation": "`set image` にはコンテナ名（`app`）が必要で、`rollout status` はロールアウトが成功または失敗するまで待ちます。Deployment 名をコンテナ名として使う選択肢は失敗します。"
  },
  {
   "id": "e1-q15",
   "domain": 2,
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "すべての名前空間の Helm リリースを一覧表示するコマンドはどれですか？",
   "options": [
    "`helm search repo --all`",
    "`helm status --all-namespaces`",
    "`kubectl get releases -A`",
    "`helm list -A`"
   ],
   "answer": [
    3
   ],
   "explanation": "`helm list -A`（`--all-namespaces`）はすべての場所のリリースを表示します。`helm search repo` はリポジトリのチャートを表示するもので、インストール済みのリリースではありません。"
  },
  {
   "id": "e1-q16",
   "domain": 1,
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "PaperKite のイメージ `shop/web:2.3` を、ネットワークから隔離されたノードに移す必要があります。両方のマシンに docker があります。どのコマンドの組で移しますか？",
   "options": [
    "`docker export shop/web:2.3 > web.tar` の後に `docker import web.tar`",
    "`docker push shop/web:2.3 web.tar` の後に `docker pull web.tar`",
    "`docker save -o web.tar shop/web:2.3` の後に `docker load -i web.tar`",
    "`docker commit shop/web:2.3 web.tar` の後に `docker run web.tar`"
   ],
   "answer": [
    2
   ],
   "explanation": "`save`/`load` はレイヤー、タグ、メタデータを含むイメージを移します。`export`/`import` はコンテナのフラットなファイルシステムを扱い、CMD や ENV などのイメージのメタデータが失われます。"
  },
  {
   "id": "e1-q17",
   "domain": 4,
   "skill": "4.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `web` は ConfigMap `web-conf` を `/etc/nginx/conf.d` にマウントしていますが、フォルダーの他のファイルは残したまま `default.conf` だけを表示させたいです。何を使いますか？",
   "options": [
    "`configMapRef` を使った `envFrom`",
    "`mountPath: /etc/nginx/conf.d/default.conf` と `subPath: default.conf` の volumeMount",
    "マウントに `readOnly: true`",
    "ConfigMap に `immutable: true`"
   ],
   "answer": [
    1
   ],
   "explanation": "`subPath` はフォルダーの残りを隠さずに、1 つのキーを 1 つのファイルとしてマウントします。subPath のマウントには後の ConfigMap の更新が反映されない点に注意しましょう。"
  },
  {
   "id": "e1-q18",
   "domain": 5,
   "skill": "5.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `shop` に、クラス `nginx` で `shop.paperkite.test/cart` とその配下すべてを Service `cart` のポート 80 に送る Ingress `shop` を作成します。どのコマンドですか？",
   "options": [
    "`kubectl -n shop create ingress shop --class=nginx --rule=\"shop.paperkite.test/cart*=cart:80\"`",
    "`kubectl -n shop create ingress shop --class=nginx --rule=\"shop.paperkite.test/cart=cart:80\"`",
    "`kubectl -n shop expose svc cart --type=Ingress --host=shop.paperkite.test`",
    "`kubectl -n shop create ingress shop --rule=\"cart:80=shop.paperkite.test/cart\"`"
   ],
   "answer": [
    0
   ],
   "explanation": "末尾の `*` でパスが `Prefix` になり、サブパスも一致します。付けないとルールは `Exact` になり `/cart/items` は一致しません。Ingress という Service の種類はありません。"
  },
  {
   "id": "e1-q19",
   "domain": 5,
   "skill": "5.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "Service `media-api` は存在しエンドポイントにも Pod の IP がありますが、名前空間 `shop` の Pod から `wget http://media-api` を実行すると bad address で失敗します。Service は名前空間 `media` にあります。何が問題ですか？",
   "options": [
    "Service の種類が NodePort である必要がある",
    "Pod が Ready ではない",
    "CoreDNS の再起動が必要",
    "短い名前は同じ名前空間でしか解決されない。`media-api.media` を使う"
   ],
   "answer": [
    3
   ],
   "explanation": "Service の名前だけでは呼び出し元の名前空間内でしか解決されません。`shop` からは `media-api.media` か完全な `.svc.cluster.local` の名前を使います。エンドポイントがあるので readiness は問題ありません。"
  },
  {
   "id": "e1-q20",
   "domain": 1,
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod の spec で `command: [\"python\"]` と `args: [\"worker.py\"]` を設定しています。イメージには `ENTRYPOINT [\"gunicorn\"]` と `CMD [\"app:web\"]` があります。何が実行されますか？",
   "options": [
    "`gunicorn app:web`",
    "`gunicorn worker.py`",
    "`python worker.py`",
    "`python app:web`"
   ],
   "answer": [
    2
   ],
   "explanation": "`command` は ENTRYPOINT を、`args` は CMD を置き換えるので、コンテナは `python worker.py` を実行します。`args` だけを設定した場合は `gunicorn worker.py` が実行されます。"
  },
  {
   "id": "e1-q21",
   "domain": 4,
   "skill": "4.6.1",
   "type": "single",
   "difficulty": "medium",
   "question": "コンテナ `api` が `/tmp` 以外のどこにも書き込めないようにする必要があります。何を設定しますか？",
   "options": [
    "`runAsNonRoot: true` だけ",
    "コンテナの securityContext に `readOnlyRootFilesystem: true` と、`/tmp` にマウントした `emptyDir`",
    "Pod レベルで `fsGroup: 2000`",
    "`allowPrivilegeEscalation: false` だけ"
   ],
   "answer": [
    1
   ],
   "explanation": "読み取り専用のルートファイルシステムは書き込みを防ぎ、`/tmp` の emptyDir が書き込める場所を 1 つだけ用意します。非 root ユーザーでも自分が所有するフォルダーには書き込めるので、runAsNonRoot だけでは不十分です。"
  },
  {
   "id": "e1-q22",
   "domain": 3,
   "skill": "3.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `shop` の Deployment `search` は、インデックスの再読み込み中（約 40 秒）は再起動されずにトラフィックの受信だけを止めるべきです。どのプローブを追加しますか？",
   "options": [
    "再読み込み中に失敗するエンドポイントへの readiness プローブ",
    "`/reloading` への liveness プローブ",
    "`failureThreshold: 4` の startup プローブ",
    "`preStop` フック"
   ],
   "answer": [
    0
   ],
   "explanation": "readiness プローブが失敗すると Pod は Service のエンドポイントから外され、成功すると再起動なしで戻されます。liveness プローブだと再読み込みのたびにコンテナが再起動されます。"
  },
  {
   "id": "e1-q23",
   "domain": 1,
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "名前空間 `checkout` で、イメージ `paperkite/cart:1.9`、レプリカ 3 の Deployment `cart` のマニフェストを、作成前に編集するために用意する必要があります。どのコマンドですか？",
   "options": [
    "`kubectl -n checkout run cart --image=paperkite/cart:1.9 --replicas=3 -o yaml`",
    "`kubectl -n checkout get deployment cart --image=paperkite/cart:1.9 -o yaml > cart.yaml`",
    "`kubectl -n checkout apply deployment cart --dry-run=server`",
    "`kubectl -n checkout create deployment cart --image=paperkite/cart:1.9 --replicas=3 --dry-run=client -o yaml > cart.yaml`"
   ],
   "answer": [
    3
   ],
   "explanation": "`create deployment ... --dry-run=client -o yaml` は作成せずにマニフェストを出力します。`kubectl run` は Pod を作り `--replicas` はなく、`get` は既存のオブジェクトを読むだけです。"
  },
  {
   "id": "e1-q24",
   "domain": 1,
   "skill": "1.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `shop` の CronJob `report` を毎週月曜日の 06:00 に実行する必要があります。正しいスケジュールはどれですか？",
   "options": [
    "`6 0 * * 1`",
    "`0 6 1 * *`",
    "`0 6 * * 1`",
    "`* 6 * * MON`"
   ],
   "answer": [
    2
   ],
   "explanation": "cron のフィールドは分、時、日、月、曜日の順で、`0 6 * * 1` は月曜日の 06:00 です。`0 6 1 * *` は毎月 1 日に実行され、`* 6 ...` はその時間帯に毎分実行されます。"
  },
  {
   "id": "e1-q25",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`orders` の 2 つのバージョンが同時に動いている間は、データベースの移行を実行できません。更新時には、新しい Pod の起動前に古い Pod がすべてなくなっている必要があります。どの戦略ですか？",
   "options": [
    "`maxSurge: 0` の `RollingUpdate`",
    "`Recreate`",
    "`maxUnavailable: 100%` と `maxSurge: 1` の `RollingUpdate`",
    "カナリア Deployment"
   ],
   "answer": [
    1
   ],
   "explanation": "Recreate は新しい Pod を作る前に古い Pod をすべて止めるので、2 つのバージョンが一緒に動くことはありません。RollingUpdate の設定では、Pod の置き換え中にバージョンが重なる可能性があります。"
  },
  {
   "id": "e1-q26",
   "domain": 2,
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `shop` のリリース `web` をアップグレードしてレプリカを増やしたところ、以前の `--set image.tag=1.27` の値が失われました。アップグレードはどう実行すべきですか？",
   "options": [
    "`helm upgrade web bitnami/nginx -n shop --set replicaCount=4 --reuse-values`",
    "`helm install web bitnami/nginx -n shop --set replicaCount=4`",
    "`helm rollback web -n shop --set replicaCount=4`",
    "`helm upgrade web -n shop --replicas=4`"
   ],
   "answer": [
    0
   ],
   "explanation": "`--reuse-values` は前回のリリースの値を保持し、新しい `--set` を追加します。リリースが存在するので `helm install` は失敗し、ロールバックは新しい値を受け付けません。"
  },
  {
   "id": "e1-q27",
   "domain": 1,
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `media` のメッセージキューには、安定した Pod 名（`queue-0`、`queue-1`）と Pod ごとの専用ボリュームが必要です。合うリソースはどれですか？",
   "options": [
    "共有 PVC を使う Deployment",
    "DaemonSet",
    "`hostPath` を使う ReplicaSet",
    "`volumeClaimTemplates` を使う StatefulSet"
   ],
   "answer": [
    3
   ],
   "explanation": "StatefulSet は序数付きの名前を与え、volumeClaimTemplates から Pod ごとに PVC を 1 つ作ります。Deployment の Pod はランダムな名前になり、1 つの PVC を共有することになります。"
  },
  {
   "id": "e1-q28",
   "domain": 1,
   "skill": "1.2.2",
   "type": "multi",
   "difficulty": "hard",
   "question": "名前空間 `shop` の Job `import` が、壊れた入力に対して 1 時間も再試行を続けています。2 回の再試行で諦め、10 分を超えて動かないようにすべきです。どのフィールドを設定しますか？（2 つ選択）",
   "options": [
    "`backoffLimit: 2`",
    "`completions: 2`",
    "`activeDeadlineSeconds: 600`",
    "`ttlSecondsAfterFinished: 600`",
    "`parallelism: 2`"
   ],
   "answer": [
    0,
    2
   ],
   "explanation": "`backoffLimit` は再試行回数を、`activeDeadlineSeconds` は合計の実行時間を制限します。`ttlSecondsAfterFinished` は Job の終了後に片付けるだけで、completions/parallelism は成功数と同時実行数を制御します。"
  },
  {
   "id": "e1-q29",
   "domain": 4,
   "skill": "4.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `media` には `default: {memory: 512Mi}` と `defaultRequest: {memory: 256Mi}` の LimitRange があります。リソースを指定せずに Pod を作成すると、何が設定されますか？",
   "options": [
    "何も設定されない。LimitRange は報告するだけ",
    "メモリのリクエスト 256Mi とリミット 512Mi",
    "リクエスト 512Mi とリミット 256Mi",
    "Pod は拒否される"
   ],
   "answer": [
    1
   ],
   "explanation": "LimitRanger は、値を設定していないコンテナに `defaultRequest` をリクエストとして、`default` をリミットとして埋めます。アドミッションの段階で適用されるので、Pod は実際に変更されます。"
  },
  {
   "id": "e1-q30",
   "domain": 3,
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "名前空間 `checkout` の Pod `cart-7d9f` の IP アドレスを `/opt/out/ip.txt` に書き出す必要があります。どのコマンドですか？",
   "options": [
    "`kubectl -n checkout get pod cart-7d9f -o jsonpath='{.status.podIP}' > /opt/out/ip.txt`",
    "`kubectl -n checkout describe pod cart-7d9f --ip > /opt/out/ip.txt`",
    "`kubectl -n checkout logs cart-7d9f --ip > /opt/out/ip.txt`",
    "`kubectl -n checkout top pod cart-7d9f -o ip > /opt/out/ip.txt`"
   ],
   "answer": [
    0
   ],
   "explanation": "jsonpath は `.status.podIP` を正確に取り出します。`describe`、`logs`、`top` には IP を出力するフラグはありません。"
  },
  {
   "id": "e1-q31",
   "domain": 3,
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `shop` の Deployment `web` には Pod が 4 つあります。すべての Pod の最近のログ行を、各行に Pod 名を付けて一度に見る必要があります。どのコマンドですか？",
   "options": [
    "`kubectl -n shop logs deploy/web --all-pods`",
    "`kubectl -n shop describe deploy web --logs`",
    "`kubectl -n shop logs web --previous`",
    "`kubectl -n shop logs -l app=web --prefix --tail=20`"
   ],
   "answer": [
    3
   ],
   "explanation": "ラベルセレクターは一致するすべての Pod から読み、`--prefix` は Pod/コンテナ名を付けます。`logs deploy/web` は 1 つの Pod からしか読まず、`--all-pods` はフラグではありません。"
  },
  {
   "id": "e1-q32",
   "domain": 4,
   "skill": "4.5.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `media` の Deployment `sync` を ServiceAccount `sync-sa` で実行する必要があります。どのコマンドで変更しますか？",
   "options": [
    "`kubectl -n media create rolebinding sync --serviceaccount=media:sync-sa`",
    "`kubectl -n media label deploy sync serviceaccount=sync-sa`",
    "`kubectl -n media set serviceaccount deploy/sync sync-sa`",
    "`kubectl -n media annotate pod -l app=sync serviceAccountName=sync-sa`"
   ],
   "answer": [
    2
   ],
   "explanation": "`kubectl set serviceaccount` は Pod テンプレートの `serviceAccountName` を更新し、新しい Pod がロールアウトされます。RoleBinding は権限を付与しますが、アカウントを Pod に割り当てはしません。"
  },
  {
   "id": "e1-q33",
   "domain": 5,
   "skill": "5.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `checkout` で、ラベル `app=ledger` の Pod は名前空間 `audit` の Pod からのトラフィックだけを受け付ける必要があります。合う受信ルールはどれですか？",
   "options": [
    "`from: [{podSelector: {matchLabels: {namespace: audit}}}]`",
    "`from: [{namespaceSelector: {matchLabels: {kubernetes.io/metadata.name: audit}}}]`",
    "`to: [{namespaceSelector: {matchLabels: {name: audit}}}]`",
    "`from: [{ipBlock: {cidr: audit/16}}]`"
   ],
   "answer": [
    1
   ],
   "explanation": "自動で付く `kubernetes.io/metadata.name` ラベルに対する namespaceSelector で audit 名前空間を選択できます。podSelector はポリシー自身の名前空間の Pod しか見ず、`to` は送信用です。"
  },
  {
   "id": "e1-q34",
   "domain": 2,
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Service `store` は `app=store` を選択しています。Deployment `store-v1`（8 Pod、ラベル `app=store, ver=v1`）が稼働中です。トラフィックの約 20% を v2 に流したいです。何を作成しますか？",
   "options": [
    "レプリカ 2、ラベル `app=store, ver=v2` の `store-v2`",
    "レプリカ 8、ラベル `ver=v2` だけの `store-v2`",
    "レプリカ 2、ラベル `app=store-v2` の `store-v2`",
    "重み 20 を持つ 2 つ目の Service"
   ],
   "answer": [
    0
   ],
   "explanation": "v1 の 8 Pod と v2 の 2 Pod が `app=store` を共有すると、Service は 10 個のエンドポイントにトラフィックを分散し、約 20% が v2 に届きます。`app=store` のない Pod にはトラフィックが届かず、Service に重みのフィールドはありません。"
  },
  {
   "id": "e1-q35",
   "domain": 2,
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "ブルー/グリーンの切り替え後、green にバグが見つかりました。blue はまだ動いています。最も速く安全なロールバックはどれですか？",
   "options": [
    "green の Deployment を削除し、Service が気づくのを待つ",
    "Service に `kubectl rollout undo` を実行する",
    "green を 0 にスケールしてから blue を作り直す",
    "Service のセレクターを blue のラベルに戻す"
   ],
   "answer": [
    3
   ],
   "explanation": "Service のセレクターを blue に戻せば、すべてのトラフィックが一度に移ります。blue を動かしておく意味はそこにあります。Service には元に戻すためのロールアウト履歴はありません。"
  },
  {
   "id": "e1-q36",
   "domain": 5,
   "skill": "5.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `media` の Deployment `portal` は 8080 で待ち受けています。各ノードのポート 30880 から到達できるようにする必要があります。合う Service の spec はどれですか？",
   "options": [
    "`type: ClusterIP`, `port: 30880`, `targetPort: 8080`",
    "`type: NodePort`, `port: 8080`, `targetPort: 30880`",
    "`type: NodePort`, `port: 80`, `targetPort: 8080`, `nodePort: 30880`",
    "`type: LoadBalancer`, `nodePort: 8080`"
   ],
   "answer": [
    2
   ],
   "explanation": "NodePort は各ノードで `nodePort` を開き、Pod の `targetPort` に転送します。targetPort に 30880 を入れると、アプリが使っていないポートにトラフィックが送られます。"
  },
  {
   "id": "e1-q37",
   "domain": 5,
   "skill": "5.3.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "名前空間 `shop` にはポリシーが 1 つだけあります：`podSelector: {matchLabels: {app: db}}`、`policyTypes: [Ingress]`、`app=api` からを許可。正しいものはどれですか？（2 つ選択）",
   "options": [
    "`app=db` の Pod からの送信が遮断される。",
    "`shop` のすべての Pod がデフォルト拒否になる。",
    "`app=api` の Pod は `app=db` の Pod に到達できる。",
    "`app=web` の Pod 同士は通信できなくなる。",
    "`app=web` の Pod は `app=db` の Pod に到達できない。"
   ],
   "answer": [
    2,
    4
   ],
   "explanation": "選択されるのは `app=db` の Pod だけなので、それらの受信だけが `app=api` からのトラフィックに制限されます。他の Pod には影響がなく、Ingress しか指定していないので送信は制御されません。"
  },
  {
   "id": "e1-q38",
   "domain": 4,
   "skill": "4.4.2",
   "type": "single",
   "difficulty": "easy",
   "question": "名前空間 `shop` の Secret `db` にあるキー `password` の値を読む必要があります。平文を表示するコマンドはどれですか？",
   "options": [
    "`kubectl -n shop get secret db -o jsonpath='{.data.password}' | base64 -d`",
    "`kubectl -n shop describe secret db`",
    "`kubectl -n shop get secret db --decrypt`",
    "`kubectl -n shop logs secret/db`"
   ],
   "answer": [
    0
   ],
   "explanation": "Secret の値は `.data` の下に base64 でエンコードされているので、取り出してデコードします。`describe` はバイト数しか表示せず、`--decrypt` は存在しません。"
  },
  {
   "id": "e1-q39",
   "domain": 5,
   "skill": "5.1.2",
   "type": "multi",
   "difficulty": "hard",
   "question": "名前空間 `checkout` の Service `cart` に Endpoints `<none>` と表示されます。原因を見つけるための確認はどれですか？（2 つ選択）",
   "options": [
    "kube-apiserver を再起動する",
    "ノードの NodePort の範囲を確認する",
    "名前空間で `helm list` を実行する",
    "`kubectl describe svc cart` の Selector と `kubectl get pods --show-labels` を比べる",
    "Pod が READY かどうかを確認する"
   ],
   "answer": [
    3,
    4
   ],
   "explanation": "エンドポイントに含まれるのはセレクターに一致し Ready な Pod だけなので、確認すべきはラベルと readiness の 2 点です。API サーバーの再起動や NodePort の範囲は、エンドポイントの構成に影響しません。"
  },
  {
   "id": "e1-q40",
   "domain": 4,
   "skill": "4.4.2",
   "type": "multi",
   "difficulty": "medium",
   "question": "名前空間 `checkout` の Pod は、プライベートレジストリ `registry.paperkite.test` からイメージを取得します。取得できるようにする手順はどれですか？（2 つ選択）",
   "options": [
    "`registries` という名前の ConfigMap にレジストリを追加する",
    "`kubectl -n checkout create secret docker-registry regcred --docker-server=registry.paperkite.test --docker-username=ci --docker-password=...`",
    "Pod の spec または ServiceAccount に `imagePullSecrets: [{name: regcred}]` を追加する",
    "パスワードを入れた generic の Secret を作り、`/root/.docker` にマウントする",
    "`imagePullPolicy: Always` を設定する"
   ],
   "answer": [
    1,
    2
   ],
   "explanation": "docker-registry の Secret と（Pod またはその ServiceAccount の）imagePullSecrets によって、kubelet が認証情報を得ます。コンテナにファイルをマウントしても kubelet の取得には役立たず、プルポリシーはいつ取得するかを決めるだけです。"
  }
 ]
});
