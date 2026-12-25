/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
 "id": "d4",
 "number": 4,
 "title": "アプリケーションの環境、設定、セキュリティ",
 "weight": 25,
 "summary": "最大のドメインで、アプリケーションの周囲に必要なものを扱います。CRD と Operator による拡張、認証・RBAC による認可・アドミッション制御というリクエストの経路、リソースのリクエスト・リミット・クォータ、ConfigMap と Secret による設定、ServiceAccount、securityContext によるコンテナの堅牢化です。本番の試験ではこれらは実技タスクです。kubectl でオブジェクトを作り、Pod の spec に組み込み、`kubectl auth can-i` や `kubectl exec` などのコマンドで動作を証明します。",
 "objectives": [
  "CRD で定義されたカスタムリソースを見つけて使い、Operator の役割を説明できる。",
  "API リクエストの経路における認証、認可、アドミッション制御を説明できる。",
  "Role、ClusterRole、バインディングで最小権限のアクセスを付与し、auth can-i でテストできる。",
  "Pod Security Admission のレベルと名前空間のラベルを見分けられる。",
  "リクエストとリミットを設定し、LimitRange と ResourceQuota の範囲内で作業できる。",
  "ConfigMap と Secret を作成し、環境変数、envFrom、ボリュームとして使える。",
  "ServiceAccount を作成して Pod に割り当て、トークンのマウントを制御できる。",
  "runAsUser、runAsNonRoot、readOnlyRootFilesystem、capabilities でコンテナを堅牢化できる。"
 ],
 "tasks": [
  {
   "id": "4.1",
   "title": "Kubernetes を拡張するリソース（CRD、Operator）を見つけて使う",
   "lessons": [
    {
     "id": "4.1.1",
     "skill": "Discover custom resources and use CRDs and Operators to manage applications.",
     "title": "カスタムリソース、CRD、Operator",
     "minutes": 12,
     "content": [
      {
       "type": "p",
       "text": "Kubernetes は新しい種類で拡張できます。**CustomResourceDefinition（CRD）**は、`Backup` や `Certificate` のような新しいリソースタイプを API に追加します。**Operator** はそれらのカスタムリソースを監視して実際の作業を行うコントローラーです。たとえば `PostgresCluster` オブジェクトを作るとデータベースクラスターを作成します。"
      },
      {
       "type": "table",
       "headers": [
        "コマンド",
        "表示される内容"
       ],
       "rows": [
        [
         "`kubectl get crd`",
         "クラスターにインストールされたすべての CRD"
        ],
        [
         "`kubectl api-resources --api-group=stable.paperkite.io`",
         "グループが追加する種類、その短縮名とスコープ"
        ],
        [
         "`kubectl explain backup.spec`",
         "カスタムリソースのフィールド（CRD のスキーマから）"
        ],
        [
         "`kubectl get backups -A`",
         "カスタムリソースのインスタンス"
        ],
        [
         "`kubectl describe crd backups.stable.paperkite.io`",
         "バージョン、スコープ、スキーマ"
        ]
       ]
      },
      {
       "type": "ul",
       "items": [
        "CRD の名前は `<plural>.<group>` の形で、たとえば `backups.stable.paperkite.io` です。",
        "カスタムリソースは組み込みのものと同じように使います：`kubectl apply`、`get`、`describe`、`delete`。",
        "コントローラー（Operator）がなければ、カスタムリソースを作ってもデータが保存されるだけで何も起きません。"
       ]
      },
      {
       "type": "scenario",
       "situation": "CRD `backups.stable.paperkite.io` がインストールされています。名前空間 `shop` に、`spec.schedule` を `0 1 * * *`、`spec.target` を `orders-db` にした Backup `nightly` を作成してください。",
       "question": "フィールドをどう調べ、どう作成しますか？",
       "answer": "`kubectl get crd backups.stable.paperkite.io -o jsonpath='{.spec.versions[*].name}'` でバージョンを、`kubectl explain backup.spec` でフィールドを調べます。`apiVersion: stable.paperkite.io/v1`、`kind: Backup`、`metadata: {name: nightly, namespace: shop}`、`spec: {schedule: \"0 1 * * *\", target: orders-db}` を書いて適用します。`kubectl -n shop get backups` で確認します。"
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "explain は CRD にも使える",
       "text": "CRD が構造的スキーマを持っていれば、`kubectl explain` は組み込みの種類と同じようにそのフィールドを説明します。フィールド名を推測せずにこれを使いましょう。"
      }
     ],
     "keyTerms": [
      {
       "term": "CustomResourceDefinition（CRD）",
       "def": "Kubernetes API に新しいリソースの種類を追加するオブジェクト。"
      },
      {
       "term": "カスタムリソース",
       "def": "CRD で定義された種類のインスタンス。"
      },
      {
       "term": "Operator",
       "def": "カスタムリソースと運用の知識を使ってアプリケーションを管理するコントローラー。"
      },
      {
       "term": "API グループ",
       "def": "apiVersion のグループ部分。たとえば stable.paperkite.io/v1 の stable.paperkite.io。"
      }
     ],
     "examTips": [
      "カスタムリソースの apiVersion は CRD の `<group>/<version>` です。",
      "カスタムの種類が名前空間スコープかどうかは `kubectl api-resources` で確認します。",
      "カスタムリソースはコントローラーがなければ何もしません。"
     ],
     "sources": [
      {
       "title": "Kubernetes：カスタムリソース",
       "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/"
      },
      {
       "title": "Kubernetes：Operator パターン",
       "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/"
      }
     ]
    }
   ]
  },
  {
   "id": "4.2",
   "title": "認証、認可、アドミッション制御を理解する",
   "lessons": [
    {
     "id": "4.2.1",
     "skill": "Explain authentication, RBAC authorization and admission control, and grant least-privilege access.",
     "title": "認証、認可（RBAC）、アドミッション制御",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "すべての API リクエストは 3 つの関門を通ります：**認証**（あなたは誰か：証明書、トークン、OIDC）、**認可**（許可されているか：通常は RBAC）、**アドミッション制御**（このオブジェクトを受け入れる・変更すべきか：クォータ、デフォルト値、Pod Security）。"
      },
      {
       "type": "table",
       "headers": [
        "RBAC オブジェクト",
        "適用範囲",
        "目的"
       ],
       "rows": [
        [
         "役割",
         "名前空間",
         "1 つの名前空間内のリソースに許可された動詞"
        ],
        [
         "ClusterRole",
         "クラスター",
         "クラスター全体で許可された動詞、または再利用可能なルールのセット"
        ],
        [
         "RoleBinding",
         "名前空間",
         "1 つの名前空間で、ユーザー、グループ、ServiceAccount に Role（または ClusterRole）を付与する"
        ],
        [
         "ClusterRoleBinding",
         "クラスター",
         "すべての名前空間で ClusterRole を付与する"
        ]
       ]
      },
      {
       "type": "h",
       "text": "作成とテスト"
      },
      {
       "type": "ul",
       "items": [
        "`kubectl create role pod-reader --verb=get,list,watch --resource=pods -n shop`",
        "`kubectl create rolebinding ana-pod-reader --role=pod-reader --user=ana -n shop`",
        "ServiceAccount にバインドする：`--serviceaccount=shop:builder`（名前空間:名前）。",
        "テスト：`kubectl auth can-i list pods -n shop --as=ana`（yes/no）と `kubectl auth can-i --list --as=system:serviceaccount:shop:builder -n shop`。"
       ]
      },
      {
       "type": "h",
       "text": "アドミッション制御"
      },
      {
       "type": "p",
       "text": "アドミッションコントローラーは認可の後に実行されます。例：**LimitRanger**（デフォルトのリクエスト/リミットを適用）、**ResourceQuota**（クォータを超えるオブジェクトを拒否）、**PodSecurity**（Pod Security Standards を強制）。Pod Security Admission は `pod-security.kubernetes.io/enforce=restricted` のようなラベルで名前空間ごとに設定し、そのレベルに違反する Pod は拒否されます。"
      },
      {
       "type": "scenario",
       "situation": "名前空間 `checkout` で、ユーザー `dev-lee` が Deployment の閲覧と更新だけをできるようにしてください。",
       "question": "どのコマンドを実行し、どうテストしますか？",
       "answer": "`kubectl -n checkout create role deploy-editor --verb=get,list,watch,update,patch --resource=deployments` と `kubectl -n checkout create rolebinding dev-lee-deploy --role=deploy-editor --user=dev-lee` を実行します。`kubectl auth can-i update deployments -n checkout --as=dev-lee`（yes）と `kubectl auth can-i delete pods -n checkout --as=dev-lee`（no）でテストします。"
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "Forbidden と拒否の違い",
       "text": "ユーザーが resource pods を list できないというエラーは RBAC（認可）です。Pod が PodSecurity restricted に違反している、またはクォータを超えたというエラーはアドミッション制御です。直し方が異なります。"
      }
     ],
     "keyTerms": [
      {
       "term": "認証",
       "def": "ユーザーや ServiceAccount の身元を API サーバーに証明すること。"
      },
      {
       "term": "RBAC",
       "def": "ロールベースのアクセス制御。Role の権限をバインディングを通じて付与します。"
      },
      {
       "term": "RoleBinding",
       "def": "1 つの名前空間内のサブジェクトに Role または ClusterRole を付与します。"
      },
      {
       "term": "アドミッションコントローラー",
       "def": "認可の後、保存の前に API リクエストを確認または変更するコード。"
      },
      {
       "term": "Pod Security Admission",
       "def": "名前空間ごとに privileged、baseline、restricted のレベルを強制する組み込みのアドミッションコントローラー。"
      }
     ],
     "examTips": [
      "`kubectl auth can-i VERB RESOURCE --as=USER -n NS` が最も速い RBAC のテストです。",
      "RoleBinding は ClusterRole を参照して、1 つの名前空間だけでそれを付与できます。",
      "`--as` では ServiceAccount のサブジェクトを `system:serviceaccount:NS:NAME` と書きます。"
     ],
     "sources": [
      {
       "title": "Kubernetes：RBAC 認可の使用",
       "url": "https://kubernetes.io/docs/reference/access-authn-authz/rbac/"
      },
      {
       "title": "Kubernetes：アドミッション制御",
       "url": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/"
      },
      {
       "title": "Kubernetes：Pod Security Admission",
       "url": "https://kubernetes.io/docs/concepts/security/pod-security-admission/"
      }
     ]
    }
   ]
  },
  {
   "id": "4.3",
   "title": "リクエスト、リミット、クォータを理解する",
   "lessons": [
    {
     "id": "4.3.1",
     "skill": "Set requests and limits and work within LimitRanges and ResourceQuotas.",
     "title": "リクエスト、リミット、LimitRange、クォータ",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "**リクエスト**はスケジューラーがコンテナのために確保する量、**リミット**は使用できる上限です。CPU はコア数またはミリコア（`250m` = 4 分の 1 コア）、メモリはバイト（`256Mi`、`1Gi`）で表します。"
      },
      {
       "type": "table",
       "headers": [
        "上限を超えたとき",
        "起きること"
       ],
       "rows": [
        [
         "CPU",
         "コンテナはスロットリング（減速）され、強制終了はされない"
        ],
        [
         "メモリ",
         "コンテナは理由 `OOMKilled` で強制終了され、再起動される"
        ],
        [
         "どのノードの空き容量よりも大きいリクエスト",
         "Pod は `Pending` のまま（FailedScheduling）"
        ]
       ]
      },
      {
       "type": "h",
       "text": "QoS クラス"
      },
      {
       "type": "ul",
       "items": [
        "**Guaranteed**：すべてのコンテナで CPU とメモリのリクエストがリミットと等しい。",
        "**Burstable**：リクエストかリミットが少なくとも 1 つ設定されているが、Guaranteed ではない。",
        "**BestEffort**：リクエストもリミットもない。ノードの逼迫時に最初に退避される。"
       ]
      },
      {
       "type": "h",
       "text": "名前空間のガードレール"
      },
      {
       "type": "ul",
       "items": [
        "**LimitRange** は名前空間内のコンテナごとのデフォルトのリクエスト/リミットと最小/最大を設定し、Pod の作成時に適用されます。",
        "**ResourceQuota** は `requests.cpu: \"4\"`、`limits.memory: 8Gi`、`pods: \"20\"` のように名前空間の合計を制限します。",
        "クォータが CPU やメモリを対象にしている場合、新しい Pod はすべてその値を明示する（または LimitRange から受け取る）必要があり、そうでなければ must specify limits.cpu のように拒否されます。",
        "素早く作成：`kubectl create quota team-a --hard=requests.cpu=2,requests.memory=4Gi,pods=10 -n team-a`。"
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `media` で、Deployment `encode` のコンテナ `encoder` を、リクエスト CPU 500m・メモリ 512Mi、リミット CPU 1・メモリ 1Gi に設定してください。",
       "question": "1 回で済むコマンドはどれですか？",
       "answer": "`kubectl -n media set resources deploy/encode -c encoder --requests=cpu=500m,memory=512Mi --limits=cpu=1,memory=1Gi`。`kubectl -n media get deploy encode -o jsonpath='{.spec.template.spec.containers[0].resources}'` で確認し、新しい Pod がロールアウトされることを確かめます。"
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "クォータのエラーを読む",
       "text": "`kubectl describe quota -n NS` は Used と Hard を表示します。Pod がクォータで拒否された Deployment のエラーは、Deployment 自体ではなく `kubectl describe rs` に表示されます。"
      }
     ],
     "keyTerms": [
      {
       "term": "リクエスト",
       "def": "スケジューラーがコンテナのために確保する CPU やメモリ。"
      },
      {
       "term": "リミット",
       "def": "コンテナが使える CPU やメモリの上限。"
      },
      {
       "term": "LimitRange",
       "def": "コンテナリソースのデフォルト、最小、最大を定める名前空間のポリシー。"
      },
      {
       "term": "ResourceQuota",
       "def": "リソースの合計やオブジェクト数に対する名前空間の上限。"
      },
      {
       "term": "QoS クラス",
       "def": "リクエストとリミットに基づく Guaranteed、Burstable、BestEffort の区分。"
      }
     ],
     "examTips": [
      "CPU が上限超え = スロットリング、メモリが上限超え = OOMKilled。",
      "cpu/memory のクォータがあると、Pod はそれらを設定しなければなりません。",
      "`kubectl set resources` はエディターを開かずにリクエストとリミットを編集します。"
     ],
     "sources": [
      {
       "title": "Kubernetes：Pod とコンテナのリソース管理",
       "url": "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/"
      },
      {
       "title": "Kubernetes：リソースクォータ",
       "url": "https://kubernetes.io/docs/concepts/policy/resource-quotas/"
      },
      {
       "title": "Kubernetes：LimitRange",
       "url": "https://kubernetes.io/docs/concepts/policy/limit-range/"
      }
     ]
    }
   ]
  },
  {
   "id": "4.4",
   "title": "ConfigMap を理解し、Secret を作成して利用する",
   "lessons": [
    {
     "id": "4.4.1",
     "skill": "Create ConfigMaps and consume them as environment variables and files.",
     "title": "ConfigMap",
     "minutes": 13,
     "content": [
      {
       "type": "p",
       "text": "**ConfigMap** は機密でない設定をキーと値の組で保持するので、同じイメージをどの環境でも動かせます。"
      },
      {
       "type": "table",
       "headers": [
        "作成元",
        "コマンド"
       ],
       "rows": [
        [
         "リテラル",
         "`kubectl create configmap web-cfg --from-literal=MODE=prod --from-literal=WORKERS=4`"
        ],
        [
         "ファイル（キー = ファイル名）",
         "`kubectl create configmap nginx-conf --from-file=nginx.conf`"
        ],
        [
         "キーを指定したファイル",
         "`kubectl create configmap app --from-file=config.yaml=./prod.yaml`"
        ],
        [
         "env ファイル",
         "`kubectl create configmap env --from-env-file=app.env`"
        ]
       ]
      },
      {
       "type": "h",
       "text": "3 つの使い方"
      },
      {
       "type": "ul",
       "items": [
        "1 つの変数：`env: [{name: MODE, valueFrom: {configMapKeyRef: {name: web-cfg, key: MODE}}}]`。",
        "すべてのキーを変数に：`envFrom: [{configMapRef: {name: web-cfg}}]`。",
        "ファイルとして：ボリューム `configMap: {name: nginx-conf}` を `/etc/nginx/conf.d` にマウントすると、各キーがファイルになります。"
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `shop` に `LOG_LEVEL=info` と `REGION=ap-northeast-1` を持つ ConfigMap `api-cfg` を作成し、すべてのキーを Deployment `api` に環境変数として渡してください。",
       "question": "何を実行しますか？",
       "answer": "`kubectl -n shop create configmap api-cfg --from-literal=LOG_LEVEL=info --from-literal=REGION=ap-northeast-1` を実行し、次に `kubectl -n shop set env deploy/api --from=configmap/api-cfg` を実行します（またはテンプレートに `configMapRef` を使った `envFrom` を追加します）。`kubectl -n shop exec deploy/api -- env | grep -E 'LOG_LEVEL|REGION'` で確認します。"
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "更新",
       "text": "マウントした ConfigMap のファイルは少し遅れて更新されます（subPath の場合は除く）。環境変数は動作中のコンテナでは決して更新されないので、`kubectl rollout restart` で Pod を再起動します。"
      }
     ],
     "keyTerms": [
      {
       "term": "ConfigMap",
       "def": "機密でない設定データをキーと値の組で保存するオブジェクト。"
      },
      {
       "term": "envFrom",
       "def": "ConfigMap や Secret のすべてのキーを環境変数にするコンテナのフィールド。"
      },
      {
       "term": "configMapKeyRef",
       "def": "1 つの環境変数のために ConfigMap の 1 つのキーを参照するもの。"
      },
      {
       "term": "immutable",
       "def": "変更を禁止する ConfigMap や Secret のフィールド。アプリを保護し、API の負荷を減らします。"
      }
     ],
     "examTips": [
      "`--from-file` は `key=path` と書かない限り、ファイル名をキーにします。",
      "ConfigMap 由来の環境変数を変えるには Pod の再起動が必要です。",
      "参照先の ConfigMap がないと、`optional: true` でない限り CreateContainerConfigError になります。"
     ],
     "sources": [
      {
       "title": "Kubernetes：ConfigMap",
       "url": "https://kubernetes.io/docs/concepts/configuration/configmap/"
      },
      {
       "title": "Kubernetes：ConfigMap を使うように Pod を構成する",
       "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/"
      }
     ]
    },
    {
     "id": "4.4.2",
     "skill": "Create Secrets of the right type and consume them safely in Pods.",
     "title": "Secret",
     "minutes": 13,
     "content": [
      {
       "type": "p",
       "text": "**Secret** はパスワード、トークン、鍵などの機密データを保存します。値は **base64 エンコードされているだけで暗号化はされていません**。Secret を読める人は誰でもデコードできます。RBAC と、クラスターレベルでは保存時の暗号化で Secret を保護しましょう。"
      },
      {
       "type": "table",
       "headers": [
        "種類",
        "作成方法"
       ],
       "rows": [
        [
         "`Opaque`（generic）",
         "`kubectl create secret generic db-creds --from-literal=user=app --from-literal=password='S3cr3t!'`"
        ],
        [
         "`kubernetes.io/tls`",
         "`kubectl create secret tls web-tls --cert=tls.crt --key=tls.key`"
        ],
        [
         "`kubernetes.io/dockerconfigjson`",
         "`kubectl create secret docker-registry regcred --docker-server=registry.paperkite.test --docker-username=ci --docker-password=...`"
        ]
       ]
      },
      {
       "type": "ul",
       "items": [
        "環境変数：`valueFrom: {secretKeyRef: {name: db-creds, key: password}}`。すべてのキー：`envFrom: [{secretRef: {name: db-creds}}]`。",
        "ファイル：ボリューム `secret: {secretName: db-creds, defaultMode: 0400}` を読み取り専用でマウント。",
        "プライベートイメージ：Pod の spec（または ServiceAccount）に `imagePullSecrets: [{name: regcred}]`。",
        "デコードして確認：`kubectl get secret db-creds -o jsonpath='{.data.password}' | base64 -d`。"
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `checkout` にキー `API_KEY=k-7781` を持つ Secret `pay-key` を作成し、Pod `pay` の `/etc/pay` に読み取り専用のファイルとしてマウントしてください。",
       "question": "何を書きますか？",
       "answer": "`kubectl -n checkout create secret generic pay-key --from-literal=API_KEY=k-7781`。Pod に `volumes: [{name: pay-key, secret: {secretName: pay-key}}]` を、コンテナに `volumeMounts: [{name: pay-key, mountPath: /etc/pay, readOnly: true}]` を追加します。Pod を作り直し、`kubectl -n checkout exec pay -- cat /etc/pay/API_KEY` で確認します。"
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "data と stringData の違い",
       "text": "YAML では `data` に base64 の値が必要で、`stringData` は平文を受け取り API サーバーがエンコードします。`data` の下に平文を書くのはよくある誤りです。"
      }
     ],
     "keyTerms": [
      {
       "term": "Secret",
       "def": "少量の機密データを base64 エンコードで保存するオブジェクト。"
      },
      {
       "term": "base64",
       "def": "暗号化ではなくエンコード。誰でもデコードできます。"
      },
      {
       "term": "imagePullSecrets",
       "def": "プライベートイメージの取得に使う docker-registry Secret を指定する、Pod または ServiceAccount のフィールド。"
      },
      {
       "term": "stringData",
       "def": "平文の値を受け取り、API サーバーがエンコードする Secret のフィールド。"
      }
     ],
     "examTips": [
      "Secret ボリュームのフィールドは `secretName` ですが、ConfigMap ボリュームは `name` を使います。",
      "`data` を手で書くときは `echo -n value | base64`（末尾の改行なし）を使います。",
      "プライベートレジストリでの ImagePullBackOff は、imagePullSecret がないことが多いです。"
     ],
     "sources": [
      {
       "title": "Kubernetes：Secret",
       "url": "https://kubernetes.io/docs/concepts/configuration/secret/"
      },
      {
       "title": "Kubernetes：Secret を使って認証情報を安全に配布する",
       "url": "https://kubernetes.io/docs/tasks/inject-data-application/distribute-credentials-secure/"
      },
      {
       "title": "Kubernetes：プライベートレジストリからイメージを取得する",
       "url": "https://kubernetes.io/docs/tasks/configure-pod-container/pull-image-private-registry/"
      }
     ]
    }
   ]
  },
  {
   "id": "4.5",
   "title": "ServiceAccount を理解する",
   "lessons": [
    {
     "id": "4.5.1",
     "skill": "Create ServiceAccounts, attach them to Pods, control token mounting and grant them RBAC.",
     "title": "ServiceAccount",
     "minutes": 13,
     "content": [
      {
       "type": "p",
       "text": "ユーザーは人であり、**ServiceAccount** は Pod の身元です。すべての名前空間には `default` ServiceAccount があり、`serviceAccountName` を設定しない限り Pod はそれを使います。"
      },
      {
       "type": "ul",
       "items": [
        "作成：`kubectl create serviceaccount builder -n shop`。",
        "使用：Pod テンプレートに `spec.serviceAccountName: builder`（Deployment なら `kubectl set serviceaccount deploy/api builder`）。",
        "kubelet は、短命で自動的にローテーションされる**投影トークン**を `/var/run/secrets/kubernetes.io/serviceaccount/token` にマウントします。",
        "マウントを止めるには、ServiceAccount または Pod に `automountServiceAccountToken: false` を設定します（Pod の設定が優先）。",
        "テスト用のトークンを取得：`kubectl create token builder -n shop --duration=1h`。",
        "RoleBinding で権限を付与：`kubectl create rolebinding builder-view --clusterrole=view --serviceaccount=shop:builder -n shop`。"
       ]
      },
      {
       "type": "table",
       "headers": [
        "確認事項",
        "コマンド"
       ],
       "rows": [
        [
         "Pod はどの SA を使っているか？",
         "`kubectl get pod api -o jsonpath='{.spec.serviceAccountName}'`"
        ],
        [
         "何ができるか？",
         "`kubectl auth can-i --list -n shop --as=system:serviceaccount:shop:builder`"
        ],
        [
         "Secret を一覧表示できるか？",
         "`kubectl auth can-i list secrets -n shop --as=system:serviceaccount:shop:builder`"
        ]
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `media` で、Deployment `indexer` は自身の身元 `indexer-sa` を使って API 経由で ConfigMap を読む必要があり、他の Pod には API の権限を与えてはいけません。",
       "question": "何を作成しますか？",
       "answer": "`kubectl -n media create sa indexer-sa`、`kubectl -n media create role cm-reader --verb=get,list,watch --resource=configmaps`、`kubectl -n media create rolebinding indexer-cm --role=cm-reader --serviceaccount=media:indexer-sa`、`kubectl -n media set serviceaccount deploy/indexer indexer-sa`。`kubectl auth can-i list configmaps -n media --as=system:serviceaccount:media:indexer-sa` でテストします。"
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "動作中の Pod の serviceAccountName は変更できない",
       "text": "単独の Pod の ServiceAccount を変えるには Pod を作り直す必要があります。Deployment ではテンプレートの変更によって新しい Pod がロールアウトされます。"
      }
     ],
     "keyTerms": [
      {
       "term": "ServiceAccount",
       "def": "Pod 内のプロセスが API を呼び出すために使う、名前空間に属する身元。"
      },
      {
       "term": "serviceAccountName",
       "def": "ServiceAccount を選ぶ Pod の spec のフィールド。"
      },
      {
       "term": "automountServiceAccountToken",
       "def": "Pod に API トークンをマウントするかどうかを制御する設定。"
      },
      {
       "term": "投影トークン",
       "def": "kubelet がマウントし自動でローテーションする、短命で対象者が限定されたトークン。"
      }
     ],
     "examTips": [
      "serviceAccountName のない Pod は `default` を使います。",
      "RBAC は `--serviceaccount=NS:NAME` にバインドし、`--as=system:serviceaccount:NS:NAME` でテストします。",
      "`kubectl create token` は短命のトークンを作ります。長期間有効なトークンの Secret はもう自動では作られません。"
     ],
     "sources": [
      {
       "title": "Kubernetes：サービスアカウント",
       "url": "https://kubernetes.io/docs/concepts/security/service-accounts/"
      },
      {
       "title": "Kubernetes：Pod のサービスアカウントを構成する",
       "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-service-account/"
      }
     ]
    }
   ]
  },
  {
   "id": "4.6",
   "title": "アプリケーションのセキュリティ（SecurityContext、capabilities）を理解する",
   "lessons": [
    {
     "id": "4.6.1",
     "skill": "Harden Pods and containers with securityContext settings and Linux capabilities.",
     "title": "SecurityContext と capabilities",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "**securityContext** は Pod やコンテナのユーザー、グループ、権限、ファイルシステムへのアクセスを制御します。すべてのコンテナに対しては **Pod レベル**（`spec.securityContext`）で設定し、上書きするには**コンテナレベル**で設定します。コンテナの値が優先されます。"
      },
      {
       "type": "table",
       "headers": [
        "フィールド",
        "レベル",
        "影響"
       ],
       "rows": [
        [
         "`runAsUser: 1000`",
         "Pod またはコンテナ",
         "このユーザー ID でプロセスを実行"
        ],
        [
         "`runAsGroup: 3000`",
         "Pod またはコンテナ",
         "プライマリグループ ID"
        ],
        [
         "`fsGroup: 2000`",
         "Pod のみ",
         "マウントしたボリュームを所有するグループ"
        ],
        [
         "`runAsNonRoot: true`",
         "Pod またはコンテナ",
         "イメージが UID 0 で実行される場合は起動を拒否"
        ],
        [
         "`readOnlyRootFilesystem: true`",
         "コンテナのみ",
         "コンテナのルートファイルシステムを読み取り専用にする"
        ],
        [
         "`allowPrivilegeEscalation: false`",
         "コンテナのみ",
         "setuid などによる権限昇格を防ぐ"
        ],
        [
         "`privileged: true`",
         "コンテナのみ",
         "ホストへのほぼ完全なアクセス。避けること"
        ],
        [
         "`capabilities: {add: [NET_BIND_SERVICE], drop: [ALL]}`",
         "コンテナのみ",
         "root 権限をきめ細かく制御"
        ]
       ]
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "各フィールドの置き場所",
       "text": "`capabilities`、`readOnlyRootFilesystem`、`privileged`、`allowPrivilegeEscalation` はコンテナレベルにしかありません。`fsGroup` は Pod レベルにしかありません。誤ったレベルに書くと、厳格なフィールド検証で拒否されます。"
      },
      {
       "type": "scenario",
       "situation": "名前空間 `shop` の Pod `web` を、ユーザー 101、グループ 101、読み取り専用のルートファイルシステム、権限昇格なし、`NET_BIND_SERVICE` 以外のすべての capabilities を削除した状態で実行してください。アプリは `/tmp` に書き込みます。",
       "question": "どの securityContext を設定しますか？",
       "answer": "Pod レベル：`securityContext: {runAsUser: 101, runAsGroup: 101, runAsNonRoot: true}`。コンテナレベル：`securityContext: {readOnlyRootFilesystem: true, allowPrivilegeEscalation: false, capabilities: {drop: [ALL], add: [NET_BIND_SERVICE]}}`。アプリが書き込めるよう `/tmp` に `emptyDir` をマウントします。Pod を作り直し、`kubectl -n shop exec web -- id` と `kubectl -n shop exec web -- touch /test`（失敗するはず）で確認します。"
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "runAsNonRoot には数値のユーザーが必要",
       "text": "イメージのユーザーが（数値でなく）名前で、`runAsUser` も設定されていない場合、kubelet は非 root であることを確認できず、コンテナは CreateContainerConfigError で失敗します。"
      }
     ],
     "keyTerms": [
      {
       "term": "securityContext",
       "def": "ユーザー、グループ、権限、ファイルシステムへのアクセスに関する Pod やコンテナの設定。"
      },
      {
       "term": "runAsNonRoot",
       "def": "root として実行されるコンテナの起動を kubelet に拒否させます。"
      },
      {
       "term": "Linux capabilities",
       "def": "コンテナごとに追加・削除できる、分割された root 権限。"
      },
      {
       "term": "readOnlyRootFilesystem",
       "def": "コンテナのルートファイルシステムを読み取り専用にします。"
      },
      {
       "term": "fsGroup",
       "def": "マウントしたボリュームに適用される Pod レベルのグループ ID。"
      }
     ],
     "examTips": [
      "コンテナレベルの設定は Pod レベルの設定を上書きします。",
      "capabilities はすべて（ALL）削除し、必要なものだけを戻しましょう。",
      "ルートファイルシステムが読み取り専用なら、書き込みが必要なパスは emptyDir で用意します。"
     ],
     "sources": [
      {
       "title": "Kubernetes：Pod またはコンテナのセキュリティコンテキストを構成する",
       "url": "https://kubernetes.io/docs/tasks/configure-pod-container/security-context/"
      },
      {
       "title": "Kubernetes：Pod Security Standards",
       "url": "https://kubernetes.io/docs/concepts/security/pod-security-standards/"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d4-q1",
   "skill": "4.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "クラスターにインストールされている CustomResourceDefinition を確認する必要があります。どのコマンドですか？",
   "options": [
    "`kubectl get crd`",
    "`kubectl get customresources -A`",
    "`kubectl api-versions --crd`",
    "`kubectl get operators`"
   ],
   "answer": [
    0
   ],
   "explanation": "CRD 自体も CustomResourceDefinition という種類のリソースで、`kubectl get crd` で一覧表示します。他のコマンドは、デフォルトでは存在しない種類やフラグを使っています。"
  },
  {
   "id": "d4-q2",
   "skill": "4.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`caches.data.sakura.test` という CRD がバージョン `v1beta2` を提供しています。`Cache` オブジェクトはどの `apiVersion` を使いますか？",
   "options": [
    "`v1beta2`",
    "`caches.data.sakura.test/v1beta2`",
    "`data.sakura.test/v1beta2`",
    "`apiextensions.k8s.io/v1`"
   ],
   "answer": [
    2
   ],
   "explanation": "カスタムリソースは `<group>/<version>`、ここでは `data.sakura.test/v1beta2` を使います。`apiextensions.k8s.io/v1` は CRD オブジェクト自体の apiVersion であり、そのインスタンスのものではありません。"
  },
  {
   "id": "d4-q3",
   "skill": "4.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "ユーザー `mio` が名前空間 `shop` でのみ Pod を list と get できるようにする必要があります。過不足なく付与するコマンドの組はどれですか？",
   "options": [
    "`kubectl create clusterrole pod-read --verb=get,list --resource=pods` と `kubectl create clusterrolebinding mio --clusterrole=pod-read --user=mio`",
    "`kubectl create role pod-read --verb=get,list --resource=pods -n shop` と `kubectl create rolebinding mio --role=pod-read --user=mio -n shop`",
    "`kubectl create role pod-read --verb=* --resource=pods -n shop` と `kubectl create rolebinding mio --role=pod-read --user=mio -n shop`",
    "`kubectl create sa mio -n shop` と `kubectl label ns shop reader=mio`"
   ],
   "answer": [
    1
   ],
   "explanation": "`shop` の Role と RoleBinding なら、権限をその名前空間とその動詞に限定できます。ClusterRoleBinding だとすべての名前空間で権限が付与され、`--verb=*` は必要以上の権限を与えます。"
  },
  {
   "id": "d4-q4",
   "skill": "4.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "名前空間 `build` の ServiceAccount `ci` がそこで Deployment を作成できるかどうかは、どう確認しますか？",
   "options": [
    "`kubectl auth can-i create deployments -n build --as=system:serviceaccount:build:ci`",
    "`kubectl auth can-i create deployments -n build --as=ci`",
    "`kubectl get rolebinding ci -n build --check`",
    "`kubectl describe sa ci -n build --permissions`"
   ],
   "answer": [
    0
   ],
   "explanation": "ServiceAccount は `system:serviceaccount:NAMESPACE:NAME` として偽装（impersonate）します。`--as=ci` は ci という名前のユーザーをテストすることになり、別のサブジェクトです。"
  },
  {
   "id": "d4-q5",
   "skill": "4.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "名前空間 `apps` にラベル `pod-security.kubernetes.io/enforce=restricted` があります。正しいものはどれですか？（2 つ選択）",
   "options": [
    "確認されるのは Deployment だけで、単独の Pod は確認されない。",
    "`privileged: true` の Pod はアドミッションで拒否される。",
    "このラベルは RBAC によって強制される。",
    "`allowPrivilegeEscalation: false` を設定せず、capabilities を ALL 削除していない Pod は拒否される。",
    "ラベルを付けると、動作中の既存の Pod はただちに削除される。"
   ],
   "answer": [
    1,
    3
   ],
   "explanation": "restricted レベルでは、特権コンテナなし、権限昇格なし、capabilities の削除が求められ、Pod Security Admission はこれに違反する Pod を拒否します。これは RBAC ではなくアドミッションコントローラーです。既存の Pod には警告が出るだけで、Pod はどのような方法で作られても確認されます。"
  },
  {
   "id": "d4-q6",
   "skill": "4.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "メモリ上限 256Mi のコンテナが再起動を繰り返します。`kubectl describe pod` には Last State: Terminated、Reason: OOMKilled、Exit Code: 137 と表示されます。最も直接的な修正はどれですか？",
   "options": [
    "CPU の上限を上げる",
    "readiness プローブを追加する",
    "メモリの上限を上げる（またはアプリのメモリ使用量を減らす）",
    "`restartPolicy: Never` を設定する"
   ],
   "answer": [
    2
   ],
   "explanation": "OOMKilled はコンテナがメモリ上限を超えたことを意味します。CPU は上限を超えてもスロットリングされるだけなので、CPU を変えても OOM による強制終了は止まりません。"
  },
  {
   "id": "d4-q7",
   "skill": "4.3.1",
   "type": "multi",
   "difficulty": "medium",
   "question": "名前空間 `team-b` には `limits.memory: 4Gi` の ResourceQuota があります。リソースを指定していない新しい Pod が must specify limits.memory で拒否されます。有効な修正はどれですか？（2 つ選択）",
   "options": [
    "名前空間の default ServiceAccount を削除する",
    "`requests.cpu` だけを設定する",
    "Pod のコンテナに `resources.limits.memory` を追加する",
    "`team-b` にデフォルトのメモリ上限を持つ LimitRange を作成する",
    "Pod に PriorityClass を追加する"
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "クォータが limits.memory を追跡している場合、新しいコンテナにはそれぞれメモリ上限が必要で、直接設定するか LimitRange でデフォルトを与えます。CPU のリクエストだけ、優先度、ServiceAccount ではクォータを満たせません。"
  },
  {
   "id": "d4-q8",
   "skill": "4.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Guaranteed の QoS クラスになる Pod はどれですか？",
   "options": [
    "各コンテナの CPU とメモリのリクエストがリミットと等しい",
    "メモリのリミットだけが設定されている",
    "リクエストもリミットも設定されていない",
    "リクエストがリミットより大きく設定されている"
   ],
   "answer": [
    0
   ],
   "explanation": "Guaranteed には、すべてのコンテナで CPU とメモリの両方のリクエストがリミットと等しいことが必要です。値なしは BestEffort、一部だけなら Burstable で、リクエストがリミットを超えるのは無効です。"
  },
  {
   "id": "d4-q9",
   "skill": "4.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `web` は `env.valueFrom` で ConfigMap `web-cfg` から `MODE` を読みます。ConfigMap の `MODE` を変えましたが、Pod には古い値が見えたままです。どうしますか？",
   "options": [
    "何もしない。1 分以内に更新される",
    "`kubectl rollout restart deploy/web` を実行する",
    "ConfigMap を削除して作り直す",
    "ConfigMap に `immutable: true` を追加する"
   ],
   "answer": [
    1
   ],
   "explanation": "環境変数はコンテナの起動時に読み込まれるので、Pod を再起動する必要があります。マウントした ConfigMap のファイルは少し遅れて更新されますが、環境変数は決して更新されず、ConfigMap を作り直しても動作中のコンテナは変わりません。"
  },
  {
   "id": "d4-q10",
   "skill": "4.4.1",
   "type": "single",
   "difficulty": "easy",
   "question": "キーが `default.conf` で内容が `./site.conf` の ConfigMap `nginx-conf` を作成するコマンドはどれですか？",
   "options": [
    "`kubectl create configmap nginx-conf --from-file=./site.conf`",
    "`kubectl create configmap nginx-conf --from-literal=default.conf=./site.conf`",
    "`kubectl create configmap nginx-conf --from-env-file=./site.conf`",
    "`kubectl create configmap nginx-conf --from-file=default.conf=./site.conf`"
   ],
   "answer": [
    3
   ],
   "explanation": "`--from-file=KEY=PATH` でキー名を指定します。`KEY=` がないとキーは `site.conf` になり、`--from-literal` ではファイルの内容ではなくパスの文字列が保存されます。"
  },
  {
   "id": "d4-q11",
   "skill": "4.4.2",
   "type": "multi",
   "difficulty": "medium",
   "question": "Secret について正しい記述はどれですか？（2 つ選択）",
   "options": [
    "Secret はどの名前空間の Pod からも使える。",
    "`kubectl create secret tls` には `--cert` と `--key` のファイルが必要。",
    "Secret はクラスターの設定なしで常に保存時に暗号化される。",
    "Secret ボリュームは `secret: {name: x}` と書く。",
    "`data` の値は base64 エンコードされており、これは暗号化ではない。"
   ],
   "answer": [
    1,
    4
   ],
   "explanation": "base64 はエンコードにすぎず、TLS の Secret は証明書と鍵から作ります。Secret は名前空間に属し、保存時の暗号化にはクラスターの設定が必要で、ボリュームのフィールドは `secretName` です。"
  },
  {
   "id": "d4-q12",
   "skill": "4.5.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment `api` の Pod には API トークンをマウントさせず、同じ ServiceAccount を使う他の Pod にはマウントさせたいです。`automountServiceAccountToken: false` をどこに設定しますか？",
   "options": [
    "ServiceAccount に",
    "名前空間に",
    "Deployment の Pod テンプレートの spec に",
    "`automount` という名前の ConfigMap に"
   ],
   "answer": [
    2
   ],
   "explanation": "Pod レベルのフィールドはその Pod だけに影響し、ServiceAccount の設定より優先されます。ServiceAccount に設定すると、それを使うすべての Pod に影響します。"
  },
  {
   "id": "d4-q13",
   "skill": "4.6.1",
   "type": "single",
   "difficulty": "hard",
   "question": "Pod レベルで `securityContext.runAsUser: 1000` を設定し、コンテナ `app` は `securityContext.runAsUser: 2000` を設定しています。コンテナ `sidecar` は何も設定していません。どのユーザー ID で実行されますか？",
   "options": [
    "両方とも 1000 で実行される",
    "`app` は 2000、`sidecar` は 1000 で実行される",
    "両方とも 2000 で実行される",
    "`app` は 1000、`sidecar` は root で実行される"
   ],
   "answer": [
    1
   ],
   "explanation": "コンテナレベルの設定はそのコンテナに対してだけ Pod レベルを上書きし、他のコンテナは Pod の値を引き継ぎます。したがって app は 2000、sidecar は 1000 を使います。"
  },
  {
   "id": "d4-q14",
   "skill": "4.6.1",
   "type": "single",
   "difficulty": "medium",
   "question": "コンテナが非 root ユーザーとしてポート 80 にバインドする必要があり、それ以外の root 権限は持たせません。合うコンテナの securityContext はどれですか？",
   "options": [
    "`privileged: true`",
    "`capabilities: {drop: [ALL], add: [NET_BIND_SERVICE]}`",
    "`runAsUser: 0`",
    "`allowPrivilegeEscalation: true`"
   ],
   "answer": [
    1
   ],
   "explanation": "NET_BIND_SERVICE は 1024 未満のポートへのバインドを許可し、ALL の削除で残りの権限を取り除きます。特権モードや UID 0 での実行は、必要以上に大きな権限を与えます。"
  }
 ]
};
