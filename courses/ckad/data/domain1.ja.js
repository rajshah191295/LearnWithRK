/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
 "id": "d1",
 "number": 1,
 "title": "アプリケーションの設計とビルド",
 "weight": 20,
 "summary": "このドメインでは、アプリケーションを Kubernetes 向けにパッケージ化し形づくる力を確認します。コンテナイメージのビルドと変更、適切なワークロードリソース（Deployment、StatefulSet、DaemonSet、Job、CronJob）の選択、init コンテナとサイドカーを使ったマルチコンテナ Pod の設計、そして Pod に必要なストレージの提供です。本番の試験では各問題がライブクラスターでの実技タスクなので、概念の理解と同じくらい `kubectl create … --dry-run=client -o yaml` を使うスピードと丁寧な YAML 編集が重要です。",
 "objectives": [
  "docker または podman でコンテナイメージをビルド、タグ付け、保存、読み込みできる。",
  "Pod の command と args が ENTRYPOINT と CMD とどう関係するかを説明できる。",
  "アプリケーションに応じて Deployment、StatefulSet、DaemonSet を選び分けられる。",
  "kubectl create と --dry-run=client -o yaml でマニフェストを素早く生成できる。",
  "Job と CronJob を作成し、completions、parallelism、backoffLimit、concurrencyPolicy を調整できる。",
  "init コンテナ、ネイティブサイドカー、アダプター、アンバサダーを使って Pod を設計できる。",
  "emptyDir でコンテナ間のデータを共有し、設定をボリュームとしてマウントできる。",
  "PVC で永続ストレージを要求し、Pending のクレームをトラブルシューティングできる。"
 ],
 "tasks": [
  {
   "id": "1.1",
   "title": "コンテナイメージの定義、ビルド、変更",
   "lessons": [
    {
     "id": "1.1.1",
     "skill": "Build, tag, modify and export container images from a Dockerfile.",
     "title": "コンテナイメージのビルドと変更",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "すべての Pod は 1 つ以上の**コンテナイメージ**を実行します。CKAD 試験では、`Dockerfile`（`Containerfile` とも呼ばれます）からイメージをビルドし、変更し、タグを付けてファイルに保存する作業を `docker` または `podman` で求められることがあります。両ツールのコマンドはほぼ同じなので、1 つのセットをしっかり覚えましょう。"
      },
      {
       "type": "h",
       "text": "イメージの作られ方"
      },
      {
       "type": "ul",
       "items": [
        "Dockerfile の各命令（`FROM`、`RUN`、`COPY`、`ENV`、`WORKDIR`、`USER`、`EXPOSE`、`CMD`、`ENTRYPOINT`）は、レイヤーまたはメタデータを追加します。",
        "`FROM` はベースイメージを選びます。`alpine` や distroless のような小さなベースほど、パッチを当てるパッケージが少なくなります。",
        "**マルチステージビルド**では、あるステージ（`FROM golang:1.23 AS build`）でコンパイルし、結果だけを小さな最終ステージにコピーします（`COPY --from=build /out/app /app`）。",
        "`USER 1001` により、コンテナはデフォルトで非 root ユーザーとして実行されます。"
       ]
      },
      {
       "type": "table",
       "headers": [
        "タスク",
        "コマンド"
       ],
       "rows": [
        [
         "カレントフォルダーからビルドしてタグ付け",
         "`podman build -t registry.local/shop/web:1.1 .`"
        ],
        [
         "名前を指定したファイルからビルド",
         "`docker build -f Containerfile.prod -t web:1.1 .`"
        ],
        [
         "2 つ目のタグを追加",
         "`docker tag web:1.1 web:latest`"
        ],
        [
         "tar アーカイブに保存",
         "`podman save -o /root/web-1.1.tar web:1.1`"
        ],
        [
         "アーカイブから読み込み",
         "`docker load -i web-1.1.tar`"
        ],
        [
         "ローカルイメージの一覧",
         "`podman images`"
        ]
       ]
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "イメージ参照を読む",
       "text": "イメージ参照は `registry/repository:tag` または `registry/repository@sha256:digest` の形です。タグは新しい内容に付け替えられますが、ダイジェストは常に同じバイト列を指します。そのため本番のマニフェストではダイジェストを固定することがよくあります。"
      },
      {
       "type": "scenario",
       "situation": "PaperKite から、アプリがポート 8080 で待ち受けるように `/opt/web/Dockerfile` のイメージを変更し（`ENV PORT=8080` を設定）、podman で `web:2.0` としてビルドし、`/opt/web/web-2.0.tar` に保存するよう依頼されました。",
       "question": "どうしますか？",
       "answer": "Dockerfile を編集して `ENV PORT=8080` を追加します。次に `cd /opt/web && podman build -t web:2.0 .` と `podman save -o /opt/web/web-2.0.tar web:2.0` を実行します。`podman images | grep web` と `ls -l /opt/web/web-2.0.tar` で確認します。末尾の `.` に注意してください。これがビルドコンテキストです。"
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "CMD と ENTRYPOINT の違い",
       "text": "Pod では、`command` がイメージの `ENTRYPOINT` を、`args` が `CMD` を上書きします。これを取り違えることは、コンテナが誤ったプロセスで起動するよくある原因です。"
      }
     ],
     "keyTerms": [
      {
       "term": "イメージレイヤー",
       "def": "Dockerfile の命令によって作られる読み取り専用のファイルシステムの変更。レイヤーはキャッシュされ、共有されます。"
      },
      {
       "term": "マルチステージビルド",
       "def": "複数の FROM ステージを持ち、最終ステージだけがイメージになる Dockerfile。"
      },
      {
       "term": "タグ",
       "def": "web:1.1 のような、イメージのバージョンを表す人が読みやすく付け替え可能な名前。"
      },
      {
       "term": "ダイジェスト",
       "def": "イメージの正確な内容を識別する、変更できない sha256 ハッシュ。"
      },
      {
       "term": "ビルドコンテキスト",
       "def": "ビルダーに送られるフォルダー。COPY はその中のファイルしか読めません。"
      }
     ],
     "examTips": [
      "ビルドコマンドの末尾の `.`（ビルドコンテキスト）に注意しましょう。",
      "`save`/`load` はイメージの tar アーカイブを扱い、`export` はコンテナのファイルシステムを扱います。試験で求められるのは通常 `save` です。",
      "Pod の `command` は ENTRYPOINT を、`args` は CMD を置き換えます。"
     ],
     "sources": [
      {
       "title": "Docker ドキュメント：Dockerfile リファレンス",
       "url": "https://docs.docker.com/reference/dockerfile/"
      },
      {
       "title": "Kubernetes：イメージ",
       "url": "https://kubernetes.io/docs/concepts/containers/images/"
      },
      {
       "title": "Kubernetes：コンテナのコマンドと引数を定義する",
       "url": "https://kubernetes.io/docs/tasks/inject-data-application/define-command-argument-container/"
      }
     ]
    }
   ]
  },
  {
   "id": "1.2",
   "title": "適切なワークロードリソース（Deployment、DaemonSet、CronJob など）を選んで使う",
   "lessons": [
    {
     "id": "1.2.1",
     "skill": "Choose between Pods, Deployments, StatefulSets and DaemonSets and generate their manifests quickly.",
     "title": "適切なワークロードリソースの選び方",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "単独の **Pod** は 1 回だけ実行され、ノードが故障しても置き換えられません。実際のアプリケーションでは、必要な数の Pod を動かし続ける**コントローラー**を使います。適切なコントローラーを選ぶことは、多くの CKAD タスクで最初の判断です。"
      },
      {
       "type": "table",
       "headers": [
        "リソース",
        "用途",
        "主な動作"
       ],
       "rows": [
        [
         "Deployment",
         "ステートレスなアプリ（Web、API）",
         "内部で ReplicaSet を使用。ローリングアップデートとロールバック"
        ],
        [
         "StatefulSet",
         "安定した識別子が必要なデータベースやキュー",
         "安定した名前（db-0、db-1）、順序どおりの起動、volumeClaimTemplates による Pod ごとの PVC"
        ],
        [
         "DaemonSet",
         "ノードごとに 1 つの Pod（ログエージェント、ノードエクスポーター）",
         "新しいノードには自動で Pod が配置される。replicas フィールドはない"
        ],
        [
         "Job / CronJob",
         "完了まで実行する処理とスケジュールされた処理",
         "次のレッスンで扱います"
        ]
       ]
      },
      {
       "type": "h",
       "text": "手で書かずに生成する"
      },
      {
       "type": "ul",
       "items": [
        "`kubectl run web --image=nginx:1.27 --port=80 --labels=app=web` は Pod を作成します。",
        "`kubectl create deployment web --image=nginx:1.27 --replicas=3` は Deployment を作成します。",
        "`--dry-run=client -o yaml > web.yaml` を付けると、作成せずにマニフェストを書き出せます。編集してから `kubectl apply -f web.yaml` を実行します。",
        "`kubectl create daemonset` はありません。Deployment を生成し、`kind: DaemonSet` に変えて、`replicas` と `strategy` を削除します。"
       ]
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "ラベルがすべてをつなぐ",
       "text": "Deployment の `spec.selector.matchLabels` は `spec.template.metadata.labels` と一致していなければなりません。Service や NetworkPolicy も同じラベルで Pod を見つけます。"
      },
      {
       "type": "scenario",
       "situation": "名前空間 `media` に、イメージ `paperkite/thumbs:3.2`、レプリカ 2、Pod にラベル `tier=worker` を持つ Deployment `thumbs` を作成してください。",
       "question": "最も速いコマンドはどれですか？",
       "answer": "`kubectl -n media create deployment thumbs --image=paperkite/thumbs:3.2 --replicas=2 --dry-run=client -o yaml > thumbs.yaml` を実行し、`spec.template.metadata.labels` の下に `tier: worker` を追加し（必要ならセレクターにも）、`kubectl apply -f thumbs.yaml` を実行します。`kubectl -n media get pods -l tier=worker` で確認します。"
      }
     ],
     "keyTerms": [
      {
       "term": "コントローラー",
       "def": "実際の状態をリソースの spec にある望ましい状態に合わせ続ける制御ループ。"
      },
      {
       "term": "ReplicaSet",
       "def": "同一の Pod を決まった数だけ維持します。Deployment によって管理されます。"
      },
      {
       "term": "StatefulSet",
       "def": "安定した名前、順序どおりのロールアウト、専用ストレージが必要な Pod のためのコントローラー。"
      },
      {
       "term": "DaemonSet",
       "def": "（条件に合う）各ノードで Pod を 1 つずつ実行するコントローラー。"
      },
      {
       "term": "--dry-run=client -o yaml",
       "def": "何も作成せずにマニフェストを出力する kubectl のフラグ。"
      }
     ],
     "examTips": [
      "作成前に編集が必要なリソースには `--dry-run=client -o yaml` を使いましょう。",
      "DaemonSet は生成した Deployment のマニフェストから作ります。",
      "タスクが指定する名前空間を必ず確認し、`-n` または `kubectl config set-context --current --namespace=...` を使いましょう。"
     ],
     "sources": [
      {
       "title": "Kubernetes：Deployment",
       "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"
      },
      {
       "title": "Kubernetes：StatefulSet",
       "url": "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/"
      },
      {
       "title": "Kubernetes：DaemonSet",
       "url": "https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/"
      }
     ]
    },
    {
     "id": "1.2.2",
     "skill": "Create and tune Jobs and CronJobs for batch and scheduled work.",
     "title": "Job と CronJob",
     "minutes": 13,
     "content": [
      {
       "type": "p",
       "text": "**Job** は、指定した数の Pod が正常に終了するまで Pod を実行します。**CronJob** は cron 形式で書いたスケジュールに従って Job を作成します。どちらも `batch/v1` に属します。"
      },
      {
       "type": "table",
       "headers": [
        "フィールド",
        "意味"
       ],
       "rows": [
        [
         "`completions`",
         "必要な成功 Pod 数（デフォルト 1）"
        ],
        [
         "`parallelism`",
         "同時に実行できる Pod 数"
        ],
        [
         "`backoffLimit`",
         "Job が失敗とみなされるまでの再試行回数（デフォルト 6）"
        ],
        [
         "`activeDeadlineSeconds`",
         "Job 全体の実行時間の上限"
        ],
        [
         "`ttlSecondsAfterFinished`",
         "終了後に Job を自動削除する"
        ],
        [
         "`restartPolicy`",
         "Job の Pod テンプレートでは `Never` か `OnFailure` でなければならない"
        ]
       ]
      },
      {
       "type": "h",
       "text": "CronJob のフィールド"
      },
      {
       "type": "ul",
       "items": [
        "`schedule: \"*/15 * * * *\"` = 15 分ごと（分、時、日、月、曜日の順）。",
        "`concurrencyPolicy`：`Allow`（デフォルト）、`Forbid`（前回の実行がまだ続いていればスキップ）、`Replace`。",
        "`successfulJobsHistoryLimit`（デフォルト 3）と `failedJobsHistoryLimit`（デフォルト 1）で、古い Job をいくつ残すかを決めます。",
        "`startingDeadlineSeconds` は、実行し損ねた回をどれだけ遅れて開始してよいかを制限します。`suspend: true` はスケジュールを一時停止します。"
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `checkout` に、毎晩 02:30 に `busybox:1.36` で `rm -rf /tmp/cache/*` を実行し、2 つ同時には動かさず、成功した Job を 1 つだけ残す CronJob `cleanup` を作成してください。その後、すぐにテストしてください。",
       "question": "どのコマンドを実行しますか？",
       "answer": "`kubectl -n checkout create cronjob cleanup --image=busybox:1.36 --schedule=\"30 2 * * *\" --dry-run=client -o yaml -- sh -c 'rm -rf /tmp/cache/*' > cj.yaml` を実行し、`spec` の下に `concurrencyPolicy: Forbid` と `successfulJobsHistoryLimit: 1` を追加して適用します。次に `kubectl -n checkout create job cleanup-test --from=cronjob/cleanup` で 1 回実行し、`kubectl -n checkout get jobs,pods` で確認します。"
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "restartPolicy Always は拒否される",
       "text": "`restartPolicy: Always`（Pod のデフォルト）を持つ Job テンプレートは検証で失敗します。生成したマニフェストには最初から `Never` または `OnFailure` が設定されているので、編集時もそのままにしましょう。"
      }
     ],
     "keyTerms": [
      {
       "term": "Job",
       "def": "指定された回数だけ Pod を正常終了まで実行するコントローラー。"
      },
      {
       "term": "CronJob",
       "def": "cron スケジュールに従って Job を作成します。"
      },
      {
       "term": "backoffLimit",
       "def": "Job が失敗とみなされるまでの再試行回数。"
      },
      {
       "term": "concurrencyPolicy",
       "def": "実行の重なりを許可、禁止、または置き換える CronJob の設定。"
      },
      {
       "term": "activeDeadlineSeconds",
       "def": "Job の最大実行時間。超えると Pod が停止され、Job は失敗します。"
      }
     ],
     "examTips": [
      "`kubectl create job NAME --from=cronjob/CRON` は CronJob をすぐに実行します。手早いテスト方法です。",
      "`kubectl create job/cronjob` では、コンテナのコマンドを `--` の後ろに書きます。",
      "cron の順番を覚えましょう：分 時 日 月 曜日。"
     ],
     "sources": [
      {
       "title": "Kubernetes：Job",
       "url": "https://kubernetes.io/docs/concepts/workloads/controllers/job/"
      },
      {
       "title": "Kubernetes：CronJob",
       "url": "https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/"
      }
     ]
    }
   ]
  },
  {
   "id": "1.3",
   "title": "マルチコンテナ Pod の設計パターン（サイドカー、init など）を理解する",
   "lessons": [
    {
     "id": "1.3.1",
     "skill": "Design Pods with init containers and sidecar, adapter and ambassador containers.",
     "title": "マルチコンテナ Pod：init コンテナとサイドカー",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "1 つの Pod 内のコンテナは**ネットワーク名前空間**を共有し（`localhost` で互いに通信できます）、**ボリューム**も共有できます。そのため Pod は、メインのアプリを支える小さな補助コンテナを置くのに適しています。"
      },
      {
       "type": "table",
       "headers": [
        "パターン",
        "何をするか",
        "例"
       ],
       "rows": [
        [
         "init コンテナ",
         "アプリのコンテナが起動する前に、1 つずつ順に完了まで実行される",
         "データベースを待つ、設定をダウンロードする"
        ],
        [
         "サイドカー",
         "アプリと並んで、その生存期間中ずっと動く",
         "ログの転送、証明書の更新、プロキシ"
        ],
        [
         "アダプター",
         "アプリの出力を標準的な形式に変換する",
         "監視システム向けにメトリクスを整形する"
        ],
        [
         "アンバサダー",
         "アプリの外向きの接続をプロキシする",
         "シャーディングされたキャッシュへのローカルプロキシ"
        ]
       ]
      },
      {
       "type": "h",
       "text": "ネイティブサイドカー"
      },
      {
       "type": "p",
       "text": "Kubernetes は**ネイティブサイドカー**をサポートしています。これは `initContainers` に `restartPolicy: Always` を付けたエントリーです。アプリのコンテナより先に起動し、動き続け、アプリのコンテナの後に停止します。これにより、ログ用サイドカーを持つ Job でも完了できます。（v1.33 で安定版、v1.29 からデフォルトで有効）"
      },
      {
       "type": "ol",
       "items": [
        "`initContainers:`",
        "`- name: wait-db`",
        "`  image: busybox:1.36`",
        "`  command: ['sh', '-c', 'until nc -z db 5432; do sleep 2; done']`",
        "`- name: log-shipper`",
        "`  image: fluent/fluent-bit:3.1`",
        "`  restartPolicy: Always`"
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `media` の Pod `report` は `/var/log/app/app.log` にログを書き込みます。そのファイルを自分の stdout に出力するサイドカー `tail`（イメージ `busybox:1.36`）を追加してください。",
       "question": "どのような変更をしますか？",
       "answer": "Pod を書き出し（`kubectl -n media get pod report -o yaml > report.yaml`）、両方のコンテナで `/var/log/app` にマウントする `emptyDir` ボリューム `logs` を追加し、`command: ['sh','-c','tail -F /var/log/app/app.log']` を持つコンテナ `tail` を追加してから、`kubectl replace --force -f report.yaml` を実行します（Pod のコンテナはその場では追加できません）。`kubectl -n media logs report -c tail` で確認します。"
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "コンテナを指定する",
       "text": "コンテナが複数ある場合、`kubectl logs` と `kubectl exec` には `-c NAME` が必要です。init コンテナの状態は `kubectl get pods` で `Init:0/2` のように表示されます。"
      }
     ],
     "keyTerms": [
      {
       "term": "init コンテナ",
       "def": "アプリのコンテナが起動する前に正常終了しなければならないコンテナ。"
      },
      {
       "term": "サイドカー",
       "def": "メインのコンテナの横で、Pod の生存期間中ずっと動く補助コンテナ。"
      },
      {
       "term": "ネイティブサイドカー",
       "def": "restartPolicy: Always を持ち、アプリと並んで動き続ける init コンテナ。"
      },
      {
       "term": "アダプターパターン",
       "def": "メインのコンテナの出力を標準形式に変換する補助コンテナ。"
      },
      {
       "term": "アンバサダーパターン",
       "def": "メインのコンテナから外部サービスへの接続をプロキシする補助コンテナ。"
      }
     ],
     "examTips": [
      "`Init:CrashLoopBackOff` は init コンテナが失敗していることを意味します。`-c` でそのログを読みましょう。",
      "Pod の spec のほとんどのフィールドは変更できません。編集後は `kubectl replace --force -f` で Pod を作り直しましょう。",
      "コンテナ間でファイルを共有するには共有ボリューム、通常は `emptyDir` が必要です。"
     ],
     "sources": [
      {
       "title": "Kubernetes：init コンテナ",
       "url": "https://kubernetes.io/docs/concepts/workloads/pods/init-containers/"
      },
      {
       "title": "Kubernetes：サイドカーコンテナ",
       "url": "https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/"
      }
     ]
    }
   ]
  },
  {
   "id": "1.4",
   "title": "永続ボリュームとエフェメラルボリュームを使う",
   "lessons": [
    {
     "id": "1.4.1",
     "skill": "Use ephemeral volumes and persistent storage (PV, PVC, StorageClass) in Pods.",
     "title": "エフェメラルボリュームと永続ボリューム",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "コンテナ自身のファイルシステムは再起動すると失われます。**ボリューム**がこれを解決します。エフェメラルボリュームは Pod と同じ期間だけ存在し、永続ボリュームは Pod より長く存在します。"
      },
      {
       "type": "table",
       "headers": [
        "ボリューム",
        "存続期間",
        "主な用途"
       ],
       "rows": [
        [
         "`emptyDir`",
         "Pod",
         "作業領域、コンテナ間のファイル共有（tmpfs には `medium: Memory`）"
        ],
        [
         "`configMap` / `secret`",
         "Pod（内容は API から）",
         "設定ファイルや認証情報をファイルとして"
        ],
        [
         "`projected`",
         "Pod",
         "ConfigMap、Secret、downward API、サービスアカウントトークンを 1 つのフォルダーにまとめる"
        ],
        [
         "`persistentVolumeClaim`",
         "Pod を超えて",
         "データベースファイル、アップロード"
        ]
       ]
      },
      {
       "type": "h",
       "text": "3 つのオブジェクトで構成する永続ストレージ"
      },
      {
       "type": "ul",
       "items": [
        "**PersistentVolume（PV）**：クラスター内のストレージの一部（クラスタースコープ）。管理者または動的プロビジョニングによって作られます。",
        "**PersistentVolumeClaim（PVC）**：名前空間に属するストレージの要求。サイズ、`accessModes`（`ReadWriteOnce`、`ReadOnlyMany`、`ReadWriteMany`、`ReadWriteOncePod`）、任意の `storageClassName` を指定します。",
        "**StorageClass**：プロビジョナーにオンデマンドで PV を作る方法を伝えます。`reclaimPolicy` は `Delete` または `Retain`。",
        "PVC はサイズ、アクセスモード、ストレージクラスが一致する場合にのみ PV にバインドされます。そうでなければ `Pending` のままです。"
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `shop` に 2Gi、`ReadWriteOnce`、クラス `standard` の PVC `uploads` を作成し、Deployment `api` の `/data` にマウントしてください。",
       "question": "何を書きますか？",
       "answer": "PVC：`apiVersion: v1`、`kind: PersistentVolumeClaim`、`spec: {accessModes: [ReadWriteOnce], storageClassName: standard, resources: {requests: {storage: 2Gi}}}`。Deployment の Pod テンプレートに `volumes: [{name: uploads, persistentVolumeClaim: {claimName: uploads}}]` を、コンテナに `volumeMounts: [{name: uploads, mountPath: /data}]` を追加します。`kubectl -n shop get pvc uploads`（STATUS が Bound）と `kubectl -n shop exec deploy/api -- df -h /data` で確認します。"
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "subPath と readOnly",
       "text": "`subPath: app.conf` は、フォルダー全体を隠さずにボリュームから 1 つのファイルだけをマウントします。volumeMount の `readOnly: true` は書き込みを止めます。subPath でマウントしたファイルには ConfigMap の更新が反映されません。"
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "Pending の PVC",
       "text": "`kubectl describe pvc` に、利用可能な永続ボリュームがない、または最初の利用者を待っていると表示されたら、クラス名、サイズ、アクセスモードを確認し、クラスが `volumeBindingMode: WaitForFirstConsumer` を使っていないかも確認します（その場合は Pod が使うまでバインドされません）。"
      }
     ],
     "keyTerms": [
      {
       "term": "emptyDir",
       "def": "Pod と一緒に作られ、Pod と一緒に削除される空のボリューム。"
      },
      {
       "term": "PersistentVolume（PV）",
       "def": "サイズ、アクセスモード、回収ポリシーを持つクラスタースコープのストレージリソース。"
      },
      {
       "term": "PersistentVolumeClaim（PVC）",
       "def": "一致する PV にバインドされる、名前空間に属するストレージの要求。"
      },
      {
       "term": "StorageClass",
       "def": "PV を動的に作るためのプロビジョナーとパラメーターを記述します。"
      },
      {
       "term": "アクセスモード",
       "def": "ボリュームのマウント方法：ReadWriteOnce、ReadOnlyMany、ReadWriteMany、ReadWriteOncePod。"
      }
     ],
     "examTips": [
      "PV はクラスタースコープ、PVC は名前空間スコープです。",
      "Pod は `claimName` で PVC を参照し、PV を直接参照することはありません。",
      "1 つの Pod 内の 2 つのコンテナでファイルを共有するときは `emptyDir` を使いましょう。"
     ],
     "sources": [
      {
       "title": "Kubernetes：ボリューム",
       "url": "https://kubernetes.io/docs/concepts/storage/volumes/"
      },
      {
       "title": "Kubernetes：永続ボリューム",
       "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/"
      },
      {
       "title": "Kubernetes：PersistentVolume を使うように Pod を構成する",
       "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-persistent-volume-storage/"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d1-q1",
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "`/opt/api` の Containerfile からイメージをビルドし、podman で `api:3.0` とタグを付ける必要があります。正しいコマンドはどれですか？",
   "options": [
    "`podman build /opt/api --name api:3.0`",
    "`podman build -t api:3.0 /opt/api`",
    "`podman create -t api:3.0 /opt/api`",
    "`podman commit api:3.0 /opt/api`"
   ],
   "answer": [
    1
   ],
   "explanation": "`podman build -t NAME:TAG CONTEXT` は、コンテキストとして指定したフォルダーからビルドします。`--name` はビルドのフラグではなく、`create`/`commit` は Containerfile ではなくコンテナを扱います。"
  },
  {
   "id": "d1-q2",
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "タスク：ローカルイメージ `web:1.4` をオフラインのノードに移せるよう `/root/web.tar` に保存してください。正しいコマンドはどれですか？",
   "options": [
    "`docker export web:1.4 > /root/web.tar`",
    "`docker push web:1.4 /root/web.tar`",
    "`docker image ls web:1.4 -o /root/web.tar`",
    "`docker save -o /root/web.tar web:1.4`"
   ],
   "answer": [
    3
   ],
   "explanation": "`docker save` はレイヤーとタグを含むイメージを tar アーカイブに書き出し、`docker load` で読み戻します。`docker export` は紛らわしいですが、イメージではなくコンテナのフラットなファイルシステムを書き出します。"
  },
  {
   "id": "d1-q3",
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "ログエージェントを、後から追加されるノードも含めてすべてのノードでちょうど 1 つずつ動かす必要があります。どのリソースを作成しますか？",
   "options": [
    "レプリカ数をノード数と同じにした Deployment",
    "podAntiAffinity を付けた StatefulSet",
    "DaemonSet",
    "parallelism をノード数と同じにした Job"
   ],
   "answer": [
    2
   ],
   "explanation": "DaemonSet は条件に合う各ノードに Pod を 1 つずつ配置し、新しいノードにも自動で Pod を追加します。固定のレプリカ数を持つ Deployment はノード数に追従せず、1 つのノードに 2 つの Pod を置くこともあります。"
  },
  {
   "id": "d1-q4",
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "何も作成せずに、`nginx:1.27` でレプリカ 3 の Deployment のマニフェストをファイルに書き出すコマンドはどれですか？",
   "options": [
    "`kubectl create deployment web --image=nginx:1.27 --replicas=3 --dry-run=client -o yaml > web.yaml`",
    "`kubectl run web --image=nginx:1.27 --replicas=3 > web.yaml`",
    "`kubectl apply deployment web --image=nginx:1.27 -o yaml > web.yaml`",
    "`kubectl get deployment web --image=nginx:1.27 -o yaml > web.yaml`"
   ],
   "answer": [
    0
   ],
   "explanation": "`create deployment` に `--dry-run=client -o yaml` を付けると、マニフェストを出力するだけです。`kubectl run` は Pod を作成し、もう `--replicas` フラグはありません。`apply` と `get` は新しいオブジェクトを生成しません。"
  },
  {
   "id": "d1-q5",
   "skill": "1.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "Job を 6 回成功させ、同時に動く Pod は最大 2 つにする必要があります。どの spec フィールドを設定しますか？",
   "options": [
    "`replicas: 6` と `maxSurge: 2`",
    "`completions: 6` と `parallelism: 2`",
    "`backoffLimit: 6` と `parallelism: 2`",
    "`completions: 2` と `parallelism: 6`"
   ],
   "answer": [
    1
   ],
   "explanation": "`completions` は必要な成功 Pod 数、`parallelism` は同時に動く数の上限です。`backoffLimit` は失敗時の再試行回数であり、成功の目標数ではありません。"
  },
  {
   "id": "d1-q6",
   "skill": "1.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "CronJob `export` は 10 分ごとに実行されますが、ときどき 15 分かかり、実行が積み重なります。実行中のものがある間は新しい実行をスキップしたいです。何を設定しますか？",
   "options": [
    "`concurrencyPolicy: Replace`",
    "`startingDeadlineSeconds: 600`",
    "`concurrencyPolicy: Forbid`",
    "`suspend: true`"
   ],
   "answer": [
    2
   ],
   "explanation": "`Forbid` は、前回の Job がまだ実行中なら、スケジュールされた実行をスキップします。`Replace` は実行中の Job を止めて新しく開始し、`suspend` は以降のすべての実行を止めます。"
  },
  {
   "id": "d1-q7",
   "skill": "1.2.2",
   "type": "multi",
   "difficulty": "hard",
   "question": "Job について正しい記述はどれですか？（2 つ選択）",
   "options": [
    "`activeDeadlineSeconds` は Job 全体ではなく 1 つの Pod にだけ適用される。",
    "Job は `apps/v1` API グループに属する。",
    "Pod テンプレートの `restartPolicy` は `Never` か `OnFailure` でなければならない。",
    "`kubectl create job test --from=cronjob/nightly` は CronJob のテンプレートから 1 回限りの実行を開始する。",
    "Job は削除しない限り Pod を永遠に再起動し続ける。"
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "Job には `Never` か `OnFailure` が必要で、`--from=cronjob/` は CronJob のテンプレートから Job を作ります。Job は `backoffLimit` を超えると再試行をやめ、`activeDeadlineSeconds` は Job 全体を制限し、Job は `apps/v1` ではなく `batch/v1` です。"
  },
  {
   "id": "d1-q8",
   "skill": "1.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod `api` は、スキーマ移行スクリプトが終わるまでアプリのコンテナを起動してはいけません。正しい設計はどれですか？",
   "options": [
    "移行処理を `restartPolicy: Never` の 2 つ目のアプリコンテナとして追加する",
    "移行処理を実行する startup プローブを追加する",
    "移行処理を init コンテナに入れる",
    "移行処理を `restartPolicy: Always` のサイドカーで実行する"
   ],
   "answer": [
    2
   ],
   "explanation": "init コンテナは、アプリのコンテナが起動する前に順番に完了まで実行されます。ネイティブサイドカー（`restartPolicy: Always`）は動き続けるため、処理が終わるまでアプリを待たせることはしません。"
  },
  {
   "id": "d1-q9",
   "skill": "1.3.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Pod `web` にはコンテナ `app` と `proxy` があります。正しい記述はどれですか？（2 つ選択）",
   "options": [
    "`-c` なしの `kubectl logs web` は、最後に宣言された `proxy` を選ぶ。",
    "ファイルを共有するには、両方のコンテナが同じ Pod ボリューム（例：`emptyDir`）をマウントする。",
    "各コンテナは自分専用の Pod IP アドレスを持つ。",
    "`proxy` は `localhost` 上の `app` の待ち受けポートで `app` に到達できる。",
    "両方のコンテナはファイルシステム全体を自動的に共有する。"
   ],
   "answer": [
    1,
    3
   ],
   "explanation": "Pod 内のコンテナは 1 つのネットワーク名前空間を共有し（IP は 1 つ、localhost で互いに到達可能）、ファイルは両方がマウントするボリュームを通じてのみ共有します。ファイルシステムはデフォルトでは共有されず、`kubectl logs` は `-c` での指定を求めます（またはデフォルトコンテナのアノテーションを使います）。"
  },
  {
   "id": "d1-q10",
   "skill": "1.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "PVC `data` が `Pending` のままです。`kubectl describe pvc data` によると、クラス `fast` で 5Gi の `ReadWriteMany` を要求しています。唯一の PV は 10Gi の `ReadWriteOnce`、クラス `fast` です。原因は何ですか？",
   "options": [
    "PVC が PV に対して小さすぎる",
    "アクセスモードが一致しない",
    "PVC は `claimName` で PV を指定しなければならない",
    "PV は PVC と同じ名前空間になければならない"
   ],
   "answer": [
    1
   ],
   "explanation": "PV は要求されたアクセスモードを提供する場合にのみクレームを満たせます。RWO は RWX の要求に応えられません。小さいクレームに大きい PV を使うのは問題なく、PV はクラスタースコープなので名前空間は関係ありません。"
  },
  {
   "id": "d1-q11",
   "skill": "1.4.1",
   "type": "single",
   "difficulty": "easy",
   "question": "1 つの Pod 内の 2 つのコンテナが、Pod 削除時に失われてもよい一時ファイルを共有する必要があります。最も適したボリュームの種類はどれですか？",
   "options": [
    "`persistentVolumeClaim`",
    "`hostPath`",
    "`configMap`",
    "`emptyDir`"
   ],
   "answer": [
    3
   ],
   "explanation": "`emptyDir` は Pod と一緒に空の状態で作られ、Pod 内のすべてのコンテナがマウントでき、Pod と一緒に削除されます。PVC でも動きますが不要なストレージが増え、`hostPath` は Pod をノードに縛りつけ、セキュリティ上のリスクもあります。"
  }
 ]
};
