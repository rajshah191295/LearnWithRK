/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
 "id": "d2",
 "number": 2,
 "title": "アプリケーションのデプロイ",
 "weight": 20,
 "summary": "このドメインでは、アプリケーションの新しいバージョンを安全にクラスターへ届ける方法を扱います。Deployment のローリングアップデートとロールバック、ラベルと Service で組み立てるブルー/グリーンとカナリアのリリース、既存の Helm チャートのインストールとアップグレード、Kustomize による環境ごとのマニフェスト調整です。本番の試験ではこれをライブクラスターで kubectl と helm を使って実際に行うので、正確なコマンドとロールアウトが成功したかを確かめる方法を覚えましょう。",
 "objectives": [
  "Deployment のイメージを更新し、ロールアウトを見守る。",
  "maxSurge と maxUnavailable を調整し、RollingUpdate か Recreate を選ぶ。",
  "リビジョン履歴を確認し、指定したリビジョンにロールバックする。",
  "Service のセレクターを切り替えてブルー/グリーンのリリースを行う。",
  "1 つの Service の背後でレプリカ比率によるカナリアリリースを行う。",
  "カスタム値で Helm リリースをインストール、アップグレード、一覧表示、ロールバック、アンインストールする。",
  "名前空間、名前、イメージ、レプリカを変更する Kustomize オーバーレイを書く。",
  "kubectl で Kustomize の出力をプレビューし、適用する。"
 ],
 "tasks": [
  {
   "id": "2.1",
   "title": "Deployment とローリングアップデートの方法を理解する",
   "lessons": [
    {
     "id": "2.1.1",
     "skill": "Perform, watch, pause and roll back Deployment rolling updates.",
     "title": "Deployment、ローリングアップデート、ロールバック",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "Deployment の Pod テンプレート（イメージ、環境変数、リソース）を変更すると、Kubernetes は新しい **ReplicaSet** を作って Pod をそちらへ移します。テンプレートの変更ごとに新しい**リビジョン**ができるので、ロールバックできます。"
      },
      {
       "type": "table",
       "headers": [
        "設定",
        "影響"
       ],
       "rows": [
        [
         "`strategy.type: RollingUpdate`（デフォルト）",
         "Pod を段階的に置き換える。しばらくの間、新旧バージョンが一緒に動く"
        ],
        [
         "`maxSurge`（デフォルト 25%）",
         "更新中に `replicas` を超えて存在してよい追加の Pod 数"
        ],
        [
         "`maxUnavailable`（デフォルト 25%）",
         "更新中に `replicas` を下回って利用不可になってよい Pod 数"
        ],
        [
         "`strategy.type: Recreate`",
         "先に古い Pod をすべて削除してから新しい Pod を作る。停止時間は生じるが、2 つのバージョンが同時に動くことはない"
        ],
        [
         "`minReadySeconds`",
         "新しい Pod が利用可能と数えられるまでに Ready である必要がある時間"
        ]
       ]
      },
      {
       "type": "h",
       "text": "ロールアウトのコマンド"
      },
      {
       "type": "ul",
       "items": [
        "`kubectl set image deploy/web web=nginx:1.27`（コンテナ名=新しいイメージ）。",
        "`kubectl rollout status deploy/web` はロールアウトが完了するか失敗するまで待ちます。",
        "`kubectl rollout history deploy/web` と `--revision=3` でリビジョンを表示します。CHANGE-CAUSE は `kubectl annotate deploy/web kubernetes.io/change-cause=\"image 1.27\"` で設定します。",
        "`kubectl rollout undo deploy/web` は 1 つ前のリビジョンに戻ります。`--to-revision=2` で特定のリビジョンを選べます。",
        "`kubectl rollout pause` / `resume` で複数の変更を 1 回のロールアウトにまとめられます。`kubectl rollout restart` は spec を変えずに Pod を作り直します。",
        "`kubectl scale deploy/web --replicas=5` は新しいリビジョンを作らずに数を変更します。"
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `shop` の Deployment `cart` を、更新中に Pod 数が希望数を下回らないようにしてイメージ `paperkite/cart:2.4` に移行してください。更新後にチームからエラーの報告があったので、前のバージョンに戻してください。",
       "question": "どのコマンドと設定を使いますか？",
       "answer": "`kubectl -n shop edit deploy cart` または `kubectl patch` で `spec.strategy.rollingUpdate.maxUnavailable: 0`（と `maxSurge: 1`）を設定します。次に `kubectl -n shop set image deploy/cart cart=paperkite/cart:2.4` と `kubectl -n shop rollout status deploy/cart` を実行します。戻すには `kubectl -n shop rollout undo deploy/cart` を実行し、`kubectl -n shop rollout history deploy/cart` と `kubectl -n shop get deploy cart -o wide` で確認します。"
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "コンテナ名を調べる",
       "text": "`kubectl set image` には Deployment 名ではなくコンテナ名が必要です。`kubectl get deploy cart -o jsonpath='{.spec.template.spec.containers[*].name}'` で取得できます。"
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "スケールはリビジョンではない",
       "text": "`replicas` を変えても新しいリビジョンはできないので、`rollout undo` でスケールは元に戻りません。"
      }
     ],
     "keyTerms": [
      {
       "term": "リビジョン",
       "def": "ロールバック用に保持される、Deployment の Pod テンプレートの番号付きバージョン。"
      },
      {
       "term": "maxSurge",
       "def": "ローリングアップデート中に希望数を超えてよい Pod の最大数。"
      },
      {
       "term": "maxUnavailable",
       "def": "ローリングアップデート中に希望数を下回ってよい Pod の最大数。"
      },
      {
       "term": "Recreate 戦略",
       "def": "新しい Pod を起動する前に古い Pod をすべて停止する Deployment の戦略。"
      },
      {
       "term": "rollout undo",
       "def": "Deployment を以前のリビジョンに戻す kubectl コマンド。"
      }
     ],
     "examTips": [
      "`maxUnavailable: 0` + `maxSurge: 1` = 停止時間ゼロで、追加の Pod を 1 つずつ。",
      "`rollout undo --to-revision=N` は特定のリビジョンにロールバックします。",
      "リビジョンを作るのは Pod テンプレートの変更だけです。"
     ],
     "sources": [
      {
       "title": "Kubernetes：Deployment",
       "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"
      },
      {
       "title": "Kubernetes：ローリングアップデートの実行",
       "url": "https://kubernetes.io/docs/tutorials/kubernetes-basics/update/update-intro/"
      }
     ]
    }
   ]
  },
  {
   "id": "2.2",
   "title": "Kubernetes の基本機能で一般的なデプロイ戦略（ブルー/グリーン、カナリア）を実装する",
   "lessons": [
    {
     "id": "2.2.1",
     "skill": "Implement blue/green and canary releases with labels, selectors and Services.",
     "title": "ブルー/グリーンとカナリアのデプロイ",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "Kubernetes にはブルー/グリーンやカナリア専用のオブジェクトはありません。どちらも **Deployment**、**ラベル**、そしてセレクターでトラフィックを受ける Pod を決める **Service** から組み立てます。"
      },
      {
       "type": "h",
       "text": "ブルー/グリーン"
      },
      {
       "type": "ol",
       "items": [
        "Deployment `web-blue`（Pod のラベルは `app=web, version=blue`）を動かし、Service は `app=web, version=blue` を選択します。",
        "新しいイメージとラベル `app=web, version=green` で `web-green` を作り、別の Service や port-forward でテストします。",
        "すべてのトラフィックを一度に切り替えます：`kubectl patch svc web -p '{\"spec\":{\"selector\":{\"app\":\"web\",\"version\":\"green\"}}}'`。",
        "すぐに切り戻せるよう blue を残しておき、その後 0 にスケールするか削除します。"
       ]
      },
      {
       "type": "h",
       "text": "カナリア"
      },
      {
       "type": "p",
       "text": "安定版の Deployment と、小さなカナリア Deployment を動かします。カナリアには **Service が選択するのと同じラベル**（例：`app=web`）を付け、`track` ラベルだけを変えます。トラフィックはおおよそ Pod 数で分かれ、安定版 9 Pod とカナリア 1 Pod ならリクエストの約 10% がカナリアに届きます。カナリアのレプリカを段階的に増やすか、0 にスケールしてロールバックします。"
      },
      {
       "type": "table",
       "headers": [
        "戦略",
        "トラフィックの移行",
        "コスト",
        "ロールバック"
       ],
       "rows": [
        [
         "ローリングアップデート",
         "段階的、自動",
         "低い",
         "`rollout undo`"
        ],
        [
         "ブルー/グリーン",
         "Service のセレクターで一度に",
         "両方が動く間は 2 倍の容量",
         "セレクターを元に戻す"
        ],
        [
         "カナリア",
         "レプリカ比率で",
         "わずかな追加",
         "カナリアを 0 にスケール"
        ]
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `media` の Service `player` は `app=player` を選択しています。Deployment `player-v1` のレプリカは 4 です。トラフィックの約 20% を受けるカナリアとして `paperkite/player:2.0` をリリースしてください。",
       "question": "何を作成しますか？",
       "answer": "イメージ `paperkite/player:2.0`、レプリカ 1、Pod ラベル `app=player, track=canary` の Deployment `player-v2` を作成します（v1 の Pod を取り込まないよう、自身のセレクターにも `track=canary` を使います）。Service は引き続き `app=player` だけを選択するので、トラフィックは 4:1、約 20% に分かれます。`kubectl -n media get endpointslices -l kubernetes.io/service-name=player` と `kubectl -n media get pods -l app=player --show-labels` で確認します。"
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "セレクターを重ねてはいけない",
       "text": "2 つの Deployment のセレクターが互いの Pod に一致してはいけません。各 Deployment には自身のセレクターに固有のラベル（version や track）を付け、共通ラベルは Service 用だけにしましょう。"
      }
     ],
     "keyTerms": [
      {
       "term": "ブルー/グリーンデプロイ",
       "def": "2 つの完全な環境を用意し、トラフィックを一方から他方へ一度に移す方式。"
      },
      {
       "term": "カナリアデプロイ",
       "def": "全面展開の前に、トラフィックの一部だけを新しいバージョンに流す方式。"
      },
      {
       "term": "セレクター",
       "def": "Service やコントローラーが Pod を選ぶために使うラベルの条件。"
      },
      {
       "term": "ラベル",
       "def": "グループ化と選択に使う、オブジェクト上のキーと値の組。"
      }
     ],
     "examTips": [
      "トラフィックを決めるのは Service のセレクターです。ブルー/グリーンではこれを切り替えます。",
      "カナリアの割合 ≈ カナリアの Pod 数 / 選択されるすべての Pod 数。",
      "トラフィックの行き先は `kubectl get endpointslices` または `kubectl describe svc` で確認します。"
     ],
     "sources": [
      {
       "title": "Kubernetes：ラベルとセレクター",
       "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/"
      },
      {
       "title": "Kubernetes：ワークロードの管理（カナリアデプロイ）",
       "url": "https://kubernetes.io/docs/concepts/workloads/management/"
      }
     ]
    }
   ]
  },
  {
   "id": "2.3",
   "title": "Helm パッケージマネージャーで既存のパッケージをデプロイする",
   "lessons": [
    {
     "id": "2.3.1",
     "skill": "Install, configure, upgrade and roll back existing Helm charts.",
     "title": "Helm によるパッケージのデプロイ",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "**Helm** は Kubernetes のパッケージマネージャーです。**チャート**はテンプレート化されたマニフェストのパッケージで、インストールすると**リリース**ができます。CKAD 試験で求められるのは既存のチャートを使うことで、チャートを書くことではありません。"
      },
      {
       "type": "table",
       "headers": [
        "タスク",
        "コマンド"
       ],
       "rows": [
        [
         "リポジトリを追加して更新",
         "`helm repo add bitnami https://charts.bitnami.com/bitnami` の後に `helm repo update`"
        ],
        [
         "チャートを探す",
         "`helm search repo nginx`"
        ],
        [
         "デフォルト値を見る",
         "`helm show values bitnami/nginx`"
        ],
        [
         "名前空間にインストール",
         "`helm install web bitnami/nginx -n shop --create-namespace --set replicaCount=2`"
        ],
        [
         "values ファイルを使ってインストール",
         "`helm install web bitnami/nginx -f values-prod.yaml`"
        ],
        [
         "リリースの一覧",
         "`helm list -n shop`（すべての名前空間なら `-A` を追加）"
        ],
        [
         "アップグレード",
         "`helm upgrade web bitnami/nginx -n shop --set image.tag=1.27.1`"
        ],
        [
         "履歴とロールバック",
         "`helm history web -n shop`, `helm rollback web 1 -n shop`"
        ],
        [
         "削除",
         "`helm uninstall web -n shop`"
        ],
        [
         "インストールせずにレンダリング",
         "`helm template web bitnami/nginx --set replicaCount=2`"
        ]
       ]
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "すべてのコマンドに名前空間を",
       "text": "リリースはその名前空間に保存されます。`-n` なしの `helm list` は現在の名前空間しか表示しないため、存在するリリースが見つからないように見えることがあります。"
      },
      {
       "type": "scenario",
       "situation": "チャート `paperkite/queue` のバージョン `1.8.0` を、名前空間 `batch-tools` にリリース名 `jobs`、`replicaCount=3` でインストールしてください。その後、不具合を起こしたアップグレードをロールバックしてください。",
       "question": "どのコマンドを実行しますか？",
       "answer": "`helm repo update` の後、`helm install jobs paperkite/queue --version 1.8.0 -n batch-tools --create-namespace --set replicaCount=3` を実行します。`helm status jobs -n batch-tools` と `kubectl -n batch-tools get pods` で確認します。不具合のあるアップグレードの後は、`helm history jobs -n batch-tools` で最後の正常なリビジョンを探し、`helm rollback jobs <revision> -n batch-tools` を実行します。"
      },
      {
       "type": "callout",
       "kind": "definition",
       "title": "アップグレードで値が保たれるのはフラグを付けたときだけ",
       "text": "`helm upgrade` は、チャートのデフォルト値と今回渡した値を使います。以前の `--set` の値を残すには `--reuse-values` を付けるか、同じ values ファイルをもう一度渡します。"
      }
     ],
     "keyTerms": [
      {
       "term": "チャート",
       "def": "テンプレート化された Kubernetes マニフェストとデフォルト値をまとめた Helm パッケージ。"
      },
      {
       "term": "リリース",
       "def": "名前空間にインストールされたチャートの 1 つのインスタンス。"
      },
      {
       "term": "値（values）",
       "def": "チャートのテンプレートを埋める設定。--set や -f で上書きします。"
      },
      {
       "term": "リポジトリ",
       "def": "パッケージ化されたチャートとインデックスを置くサーバー。"
      }
     ],
     "examTips": [
      "`--set` の前に `helm show values` で正しいキーを探しましょう。",
      "`helm rollback RELEASE REVISION` は `helm history` に出る Helm のリビジョン番号を使います。",
      "Helm のすべてのコマンドで `-n` を忘れずに。"
     ],
     "sources": [
      {
       "title": "Helm：Helm の使い方",
       "url": "https://helm.sh/docs/intro/using_helm/"
      },
      {
       "title": "Helm：コマンドリファレンス",
       "url": "https://helm.sh/docs/helm/helm/"
      }
     ]
    }
   ]
  },
  {
   "id": "2.4",
   "title": "Kustomize を使う",
   "lessons": [
    {
     "id": "2.4.1",
     "skill": "Customize and deploy manifests with Kustomize bases, overlays and patches.",
     "title": "Kustomize",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "**Kustomize** はテンプレートを使わずに素の YAML を変更します。`kustomization.yaml` を置いたフォルダーに、リソースと適用する変更を列挙します。kubectl に組み込まれており、`kubectl apply -k DIR` で適用、`kubectl kustomize DIR` で結果を表示します。"
      },
      {
       "type": "table",
       "headers": [
        "フィールド",
        "何をするか"
       ],
       "rows": [
        [
         "`resources`",
         "含めるファイルやフォルダー（ベース）"
        ],
        [
         "`namespace`",
         "すべてのオブジェクトに名前空間を設定"
        ],
        [
         "`namePrefix` / `nameSuffix`",
         "すべてのオブジェクト名に文字列を追加"
        ],
        [
         "`labels`（または古い `commonLabels`）",
         "すべてのオブジェクトにラベルを追加（`includeSelectors: true` のときはセレクターにも）"
        ],
        [
         "`images`",
         "Deployment を編集せずにイメージ名やタグを変更"
        ],
        [
         "`replicas`",
         "オブジェクト名を指定してレプリカ数を変更"
        ],
        [
         "`configMapGenerator` / `secretGenerator`",
         "名前に内容のハッシュを付けて ConfigMap/Secret を作り、変更時に Pod を入れ替える"
        ],
        [
         "`patches`",
         "特定オブジェクトへの戦略的マージパッチや JSON 6902 パッチ"
        ]
       ]
      },
      {
       "type": "h",
       "text": "ベースとオーバーレイ"
      },
      {
       "type": "ul",
       "items": [
        "`base/` には共通の Deployment と Service、それらを列挙する kustomization を置きます。",
        "`overlays/prod/kustomization.yaml` には `resources: [../../base]` と、`replicas` や `images` などの本番用の変更を書きます。",
        "1 つの環境を `kubectl apply -k overlays/prod` で適用します。"
       ]
      },
      {
       "type": "scenario",
       "situation": "`/opt/shop/overlays/staging` に、`../../base` を使い、すべてを名前空間 `shop-staging` に入れ、接頭辞 `stg-` を付け、イメージ `paperkite/web` のタグを `2.1-rc1` にする kustomization を作成して適用してください。",
       "question": "ファイルには何を書きますか？",
       "answer": "`resources: [../../base]`、`namespace: shop-staging`、`namePrefix: stg-`、`images: [{name: paperkite/web, newTag: 2.1-rc1}]`。`kubectl kustomize /opt/shop/overlays/staging` でプレビューしてから `kubectl apply -k /opt/shop/overlays/staging` を実行し、`kubectl -n shop-staging get deploy -o wide` で確認します。"
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "-f ではなく -k",
       "text": "フォルダーに `kubectl apply -f` を使うと、各 YAML ファイルがそのまま適用され、kustomization は無視されます。Kustomize を実行するには `-k` を使います。"
      }
     ],
     "keyTerms": [
      {
       "term": "kustomization.yaml",
       "def": "Kustomize のリソースと変換を列挙するファイル。"
      },
      {
       "term": "ベース",
       "def": "オーバーレイの土台となる再利用可能なマニフェストの集まり。"
      },
      {
       "term": "オーバーレイ",
       "def": "ベースを取り込み、環境ごとの変更を加える kustomization。"
      },
      {
       "term": "configMapGenerator",
       "def": "ハッシュ接尾辞付きの ConfigMap を作り、変更時に Pod を入れ替えます。"
      },
      {
       "term": "パッチ",
       "def": "リソースの特定のフィールドを変更する部分的なマニフェスト。"
      }
     ],
     "examTips": [
      "`kubectl apply -k DIR` = Kustomize、`kubectl kustomize DIR` = プレビュー。",
      "Deployment に触れずにタグを変えるには `images:` を使います。",
      "オーバーレイは `resources` を通じてベースを指します。"
     ],
     "sources": [
      {
       "title": "Kubernetes：Kustomize による宣言的管理",
       "url": "https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/"
      },
      {
       "title": "Kustomize リファレンス（kubectl ドキュメント）",
       "url": "https://kubectl.docs.kubernetes.io/references/kustomize/"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d2-q1",
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Deployment `api` には `server` という名前のコンテナがあります。そのイメージを `paperkite/api:5.1` に更新するコマンドはどれですか？",
   "options": [
    "`kubectl set image deploy/api api=paperkite/api:5.1`",
    "`kubectl rollout image deploy/api paperkite/api:5.1`",
    "`kubectl set image deploy/api server=paperkite/api:5.1`",
    "`kubectl update deploy/api --image=paperkite/api:5.1`"
   ],
   "answer": [
    2
   ],
   "explanation": "`kubectl set image` は CONTAINER=IMAGE の組を受け取るので、コンテナ名 `server` が必要です。Deployment 名 `api` を使うと、その名前のコンテナがないため失敗します。他のコマンドは存在しません。"
  },
  {
   "id": "d2-q2",
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Deployment のレプリカは 4 です。更新中に利用不可の Pod があってはならず、追加の Pod は一度に 1 つだけ作れます。条件を満たす設定はどれですか？",
   "options": [
    "`maxSurge: 1`, `maxUnavailable: 0`",
    "`maxSurge: 0`, `maxUnavailable: 1`",
    "`strategy.type: Recreate`",
    "`maxSurge: 25%`, `maxUnavailable: 25%`"
   ],
   "answer": [
    0
   ],
   "explanation": "`maxUnavailable: 0` で 4 つの Pod がすべて利用可能なまま保たれ、`maxSurge: 1` で新しい Pod が 1 つずつ追加されます。`maxSurge: 0, maxUnavailable: 1` は先に Pod を 1 つ削除し、Recreate は新しい Pod の起動前にすべての Pod を止めます。"
  },
  {
   "id": "d2-q3",
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "2 回のイメージ更新の後、`kubectl rollout history deploy/web` にはリビジョン 1、2、3 が表示されています。リビジョン 1 に戻す必要があります。どのコマンドですか？",
   "options": [
    "`kubectl rollout undo deploy/web`",
    "`kubectl rollout undo deploy/web --to-revision=1`",
    "`kubectl rollout restart deploy/web --revision=1`",
    "`kubectl rollout history deploy/web --revision=1 --apply`"
   ],
   "answer": [
    1
   ],
   "explanation": "`--to-revision=1` はその特定のリビジョンにロールバックします。単なる `rollout undo` は現在の 1 つ前のリビジョン 2 に戻り、`restart` は現在のテンプレートで Pod を作り直すだけです。"
  },
  {
   "id": "d2-q4",
   "skill": "2.1.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Deployment の新しいリビジョンを作る操作はどれですか？（2 つ選択）",
   "options": [
    "`kubectl set env deploy/web LOG_LEVEL=debug`",
    "`kubectl annotate deploy/web owner=team-a`",
    "`kubectl rollout pause deploy/web`",
    "`kubectl scale deploy/web --replicas=6`",
    "`kubectl set image deploy/web web=nginx:1.27`"
   ],
   "answer": [
    0,
    4
   ],
   "explanation": "イメージと環境変数の変更は Pod テンプレートを編集するので、新しい ReplicaSet とリビジョンができます。スケール、Deployment オブジェクトへのアノテーション、一時停止は Pod テンプレートを変えません。"
  },
  {
   "id": "d2-q5",
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Service `shop` は `app=shop, color=blue` を選択しています。Deployment `shop-green` はテスト済みで、ラベル `app=shop, color=green` で準備ができています。すべてのトラフィックを一度に green へ移すにはどうしますか？",
   "options": [
    "`shop-blue` を 0 にスケールして待つ",
    "`kubectl rollout restart deploy/shop-green` を実行する",
    "Service のセレクターを `color=green` にパッチする",
    "green の Pod にラベル `color=blue` を追加する"
   ],
   "answer": [
    2
   ],
   "explanation": "Service のセレクターを変えると、トラフィックが一度に green へ移り、すぐに切り戻すこともできます。先に blue を 0 にスケールすると停止時間が生じ、手作業で付けた Pod のラベルは Pod が作り直されると失われます。"
  },
  {
   "id": "d2-q6",
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Service `api` は `app=api` を選択しています。安定版の Deployment のレプリカは 9 です。Pod に `app=api, track=canary` を持つレプリカ 1 のカナリア Deployment を追加します。カナリアに届くトラフィックはおよそどれくらいですか？",
   "options": [
    "10%",
    "50%",
    "1%",
    "ゼロ。カナリアには余分なラベルがあるため"
   ],
   "answer": [
    0
   ],
   "explanation": "Service は `app=api` を持つすべての Pod を選択するので、10 個のエンドポイントのうち 1 つがカナリアで、約 10% です。セレクターが言及していないラベルが余分に付いていても、Pod はセレクターに一致します。"
  },
  {
   "id": "d2-q7",
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "チャート `bitnami/redis` を名前空間 `data` にリリース名 `cache` でインストールし、必要なら名前空間も作るコマンドはどれですか？",
   "options": [
    "`helm install bitnami/redis cache --namespace data`",
    "`helm install cache bitnami/redis -n data --create-namespace`",
    "`helm create cache bitnami/redis -n data`",
    "`helm upgrade bitnami/redis -n data`"
   ],
   "answer": [
    1
   ],
   "explanation": "`helm install RELEASE CHART` ではリリース名が先に来て、`--create-namespace` で名前空間が作られます。`helm create` は新しいチャートのひな形を作るもので、最初の選択肢は引数が逆です。"
  },
  {
   "id": "d2-q8",
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `shop` のリリース `web` をアップグレードしたところ壊れました。`helm history web -n shop` ではリビジョン 3 が deployed、リビジョン 2 が superseded です。最後に正常だったリリースに戻すのはどれですか？",
   "options": [
    "`helm rollback web 2 -n shop`",
    "`kubectl rollout undo deploy/web -n shop`",
    "`helm uninstall web -n shop --keep-history`",
    "`helm upgrade web --revision 2 -n shop`"
   ],
   "answer": [
    0
   ],
   "explanation": "`helm rollback RELEASE REVISION` はリビジョン 2 を新しいリビジョン 4 として復元し、Helm の記録の一貫性を保ちます。kubectl で Deployment を元に戻すと Helm リリースと食い違い、しかも 1 つのオブジェクトしか対象になりません。"
  },
  {
   "id": "d2-q9",
   "skill": "2.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "フォルダー `overlays/prod` には `kustomization.yaml` があります。これを適用するコマンドはどれですか？",
   "options": [
    "`kubectl apply -f overlays/prod`",
    "`kubectl kustomize apply overlays/prod`",
    "`kubectl apply -k overlays/prod`",
    "`kubectl create -R overlays/prod`"
   ],
   "answer": [
    2
   ],
   "explanation": "`kubectl apply -k` は Kustomize を実行して結果を適用します。フォルダーに `-f` を使うと素のファイルが適用され kustomization は無視されます。`kubectl kustomize` は出力を表示するだけです。"
  },
  {
   "id": "d2-q10",
   "skill": "2.4.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "オーバーレイで、ベースを編集せずにイメージ `paperkite/web` のタグを `3.0` に変え、すべてのオブジェクトを名前空間 `web-prod` に入れる必要があります。どの kustomization フィールドを使いますか？（2 つ選択）",
   "options": [
    "`helm.sh/chart: web-prod`",
    "`images: [{name: paperkite/web, newTag: \"3.0\"}]`",
    "`namespace: web-prod`",
    "`namePrefix: web-prod-`",
    "`commonAnnotations: {image: paperkite/web:3.0}`"
   ],
   "answer": [
    1,
    2
   ],
   "explanation": "`images` は一致するすべてのコンテナのイメージタグを書き換え、`namespace` はすべてのオブジェクトに名前空間を設定します。`namePrefix` はオブジェクト名を変えるだけで、アノテーションでは実行されるイメージは変わりません。"
  },
  {
   "id": "d2-q11",
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "インストール前に、チャート `paperkite/queue` のレプリカ数を設定する値のキーを知りたいです。それを表示するコマンドはどれですか？",
   "options": [
    "`helm get values paperkite/queue`",
    "`helm show values paperkite/queue`",
    "`helm list --values paperkite/queue`",
    "`helm status paperkite/queue`"
   ],
   "answer": [
    1
   ],
   "explanation": "`helm show values CHART` はチャートのデフォルトの values.yaml を表示します。`helm get values` はリポジトリのチャートではなく、インストール済みのリリース用です。"
  }
 ]
};
