/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
 "id": "d3",
 "number": 3,
 "title": "アプリケーションの可観測性とメンテナンス",
 "weight": 15,
 "summary": "このドメインは、アプリケーションを健全に保つことがテーマです。どの API バージョンが現行かを知り、削除されたバージョンを使うマニフェストを直すこと、liveness・readiness・startup プローブの追加、kubectl によるアプリの監視、コンテナログの読み取り、起動しない Pod やクラッシュを繰り返す Pod のデバッグです。本番の試験ではすべて実技で、ライブクラスターで状態、イベント、ログを読み、動くまでマニフェストを直します。",
 "objectives": [
  "api-resources と explain で、提供されている API バージョンとリソースの詳細を調べる。",
  "非推奨または削除された API を使うマニフェストを、変更されたフィールドも含めて更新する。",
  "liveness、readiness、startup プローブを選んで設定する。",
  "get、describe、events、top、jsonpath、カスタム列で Pod を監視する。",
  "特定のコンテナ、前回のコンテナ、複数のコンテナのログを読む。",
  "Pending、ImagePullBackOff、CrashLoopBackOff、OOMKilled などの Pod の状態をその原因と結びつける。",
  "exec、エフェメラルコンテナ、一時 Pod、port-forward を使って内側からデバッグする。"
 ],
 "tasks": [
  {
   "id": "3.1",
   "title": "API の非推奨化を理解する",
   "lessons": [
    {
     "id": "3.1.1",
     "skill": "Find current API versions and update manifests that use deprecated or removed APIs.",
     "title": "API バージョンと非推奨化",
     "minutes": 12,
     "content": [
      {
       "type": "p",
       "text": "すべてのマニフェストは `apiVersion` と `kind` で始まります。Kubernetes の API は **alpha**（`v1alpha1`）から **beta**（`v1beta1`）、**stable**（`v1`）へと進み、古いバージョンは**非推奨**になり、後に**削除**されます。削除されたバージョンを使うマニフェストは、no matches for kind Ingress in version extensions/v1beta1 のようなエラーで失敗します。"
      },
      {
       "type": "table",
       "headers": [
        "コマンド",
        "用途"
       ],
       "rows": [
        [
         "`kubectl api-resources`",
         "各種類の短縮名、API グループ、名前空間スコープかどうか"
        ],
        [
         "`kubectl api-versions`",
         "サーバーが提供するすべてのグループ/バージョン"
        ],
        [
         "`kubectl explain ingress --api-version=networking.k8s.io/v1`",
         "指定したバージョンでの種類のフィールド"
        ],
        [
         "`kubectl explain deploy.spec.strategy --recursive`",
         "あるパス以下のフィールドツリー全体"
        ],
        [
         "`kubectl convert -f old.yaml --output-version apps/v1`",
         "マニフェストを新しいバージョンに書き換える（kubectl-convert プラグイン）"
        ]
       ]
      },
      {
       "type": "h",
       "text": "非推奨化ポリシーの要点"
      },
      {
       "type": "ul",
       "items": [
        "安定版（GA）の API バージョンは、メジャーバージョン内では削除されません。",
        "beta バージョンは非推奨化の後、9 か月または 3 リリースのうち長い方の期間は提供されます。",
        "非推奨のバージョンを使うと、API サーバーは**警告**を返します。たとえば `kubectl apply` の出力に表示されます。",
        "よく知られた例：Deployment は `apps/v1` へ、Ingress は `networking.k8s.io/v1` へ、CronJob は `batch/v1` へ、PodDisruptionBudget は `policy/v1` へ、HorizontalPodAutoscaler は `autoscaling/v2` へ移りました。"
       ]
      },
      {
       "type": "scenario",
       "situation": "`/opt/legacy/web-ingress.yaml` は `apiVersion: extensions/v1beta1` を使っていて適用できません。現在のクラスター向けに修正してください。",
       "question": "何を変更しますか？",
       "answer": "`kubectl api-resources | grep -i ingress` で提供されているバージョン（networking.k8s.io/v1）を確認します。`apiVersion` を `networking.k8s.io/v1` に変え、backend の形も更新します。v1 では `serviceName`/`servicePort` の代わりに `pathType`（例：`Prefix`）と `backend: {service: {name: web, port: {number: 80}}}` を使います。`kubectl apply -f web-ingress.yaml --dry-run=server` で確認してから適用します。"
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "サーバー側のドライラン",
       "text": "`--dry-run=server` はオブジェクトを保存せずに API サーバーへ送り、検証とアドミッションを通します。マニフェストが受け入れられるかを手早く確かめる方法です。"
      }
     ],
     "keyTerms": [
      {
       "term": "API グループ",
       "def": "apps や networking.k8s.io のような、関連する種類のまとまり。"
      },
      {
       "term": "非推奨化",
       "def": "ある API バージョンが将来のリリースで削除されるという通知。"
      },
      {
       "term": "kubectl explain",
       "def": "サーバーのスキーマから、リソースの種類について文書化されたフィールドを表示します。"
      },
      {
       "term": "kubectl convert",
       "def": "マニフェストを別の API バージョンに書き換える kubectl プラグイン。"
      }
     ],
     "examTips": [
      "`kubectl api-resources` はグループ/バージョンと短縮名を 1 つの表で表示します。",
      "削除された API を直すときは、形が変わったフィールドも直しましょう。",
      "非推奨のバージョンは警告、削除されたバージョンはエラーになります。"
     ],
     "sources": [
      {
       "title": "Kubernetes：非推奨化ポリシー",
       "url": "https://kubernetes.io/docs/reference/using-api/deprecation-policy/"
      },
      {
       "title": "Kubernetes：非推奨 API の移行ガイド",
       "url": "https://kubernetes.io/docs/reference/using-api/deprecation-guide/"
      }
     ]
    }
   ]
  },
  {
   "id": "3.2",
   "title": "プローブとヘルスチェックを実装する",
   "lessons": [
    {
     "id": "3.2.1",
     "skill": "Configure liveness, readiness and startup probes and predict their effect.",
     "title": "liveness、readiness、startup プローブ",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "kubelet は**プローブ**を実行して、コンテナが正常かどうかを判断します。プローブの種類ごとに結果が異なり、試験では正しい種類を選べるかが問われます。"
      },
      {
       "type": "table",
       "headers": [
        "プローブ",
        "失敗したとき",
        "用途"
       ],
       "rows": [
        [
         "Liveness",
         "コンテナが強制終了され再起動される（restartPolicy に従う）",
         "ハングしたプロセスを検出する"
        ],
        [
         "Readiness",
         "Pod が Service のエンドポイントから外される。再起動はしない",
         "ウォームアップ、一時的な過負荷、依存先の停止"
        ],
        [
         "Startup",
         "成功するまで liveness と readiness は待機する。長く失敗し続けるとコンテナが再起動される",
         "起動の遅いアプリ"
        ]
       ]
      },
      {
       "type": "h",
       "text": "プローブの方式とタイミング"
      },
      {
       "type": "ul",
       "items": [
        "`httpGet`（path、port）：ステータス 200〜399 なら成功。",
        "`tcpSocket`（port）：ポートが接続を受け付ければ成功。",
        "`exec`（command）：コマンドが 0 で終了すれば成功。",
        "`grpc`（port）：gRPC ヘルスチェックプロトコルを使う。",
        "タイミングのフィールド：`initialDelaySeconds`、`periodSeconds`（デフォルト 10）、`timeoutSeconds`（デフォルト 1）、`failureThreshold`（デフォルト 3）、`successThreshold`。"
       ]
      },
      {
       "type": "ol",
       "items": [
        "`readinessProbe:`",
        "`  httpGet: {path: /ready, port: 8080}`",
        "`  periodSeconds: 5`",
        "`livenessProbe:`",
        "`  httpGet: {path: /healthz, port: 8080}`",
        "`  initialDelaySeconds: 10`",
        "`startupProbe:`",
        "`  httpGet: {path: /healthz, port: 8080}`",
        "`  failureThreshold: 30`",
        "`  periodSeconds: 10`"
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `checkout` の Deployment `pay` の Pod は起動に最大 4 分かかり、起動が終わる前に liveness プローブによって再起動されてしまいます。アプリが動き出した後の障害検知を遅くせずに修正してください。",
       "question": "何を追加しますか？",
       "answer": "同じエンドポイントに `periodSeconds: 10`、`failureThreshold: 30`（最大 300 秒）の `startupProbe` を追加します。startup プローブが成功するまで liveness は実行されないので、既存の短い liveness 設定はそのままで構いません。`kubectl -n checkout edit deploy pay` で適用し、`kubectl -n checkout get pods -w` で見守ります。プローブの失敗は `kubectl describe pod` にイベントとして表示されます。"
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "liveness は readiness ではない",
       "text": "データベースを確認する liveness プローブは、データベースが一瞬途切れるたびに正常なアプリの Pod を再起動させます。依存先の確認は readiness に入れ、liveness はプロセス自体の確認に留めましょう。"
      }
     ],
     "keyTerms": [
      {
       "term": "liveness プローブ",
       "def": "失敗すると kubelet がコンテナを再起動するヘルスチェック。"
      },
      {
       "term": "readiness プローブ",
       "def": "失敗すると Pod が Service のエンドポイントから外されるチェック。"
      },
      {
       "term": "startup プローブ",
       "def": "起動の遅いアプリが起動し終えるまで、他のプローブを遅らせるチェック。"
      },
      {
       "term": "failureThreshold",
       "def": "プローブが失敗とみなされるまでの連続失敗回数。"
      }
     ],
     "examTips": [
      "イベントにプローブ失敗があり再起動している = liveness。Pod は Running だが READY が 0/1 = readiness。",
      "startup の最大時間 ≈ failureThreshold × periodSeconds。",
      "プローブのポートは、アプリが待ち受けるポート（名前または番号）と一致させる必要があります。"
     ],
     "sources": [
      {
       "title": "Kubernetes：liveness、readiness、startup プローブを構成する",
       "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"
      },
      {
       "title": "Kubernetes：Pod のライフサイクル（コンテナプローブ）",
       "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/"
      }
     ]
    }
   ]
  },
  {
   "id": "3.3",
   "title": "組み込みの CLI ツールでアプリを監視し、コンテナログを使う",
   "lessons": [
    {
     "id": "3.3.1",
     "skill": "Monitor applications and read container logs with built-in kubectl tools.",
     "title": "kubectl による監視とコンテナログ",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "試験にダッシュボードはありません。アプリは **kubectl** で見守ります。状態、リソース使用量、イベント、ログを素早く取得する方法と、出力を絞り込む方法を覚えましょう。"
      },
      {
       "type": "table",
       "headers": [
        "目的",
        "コマンド"
       ],
       "rows": [
        [
         "Pod の状態、ノード、IP",
         "`kubectl get pods -o wide`"
        ],
        [
         "変化をリアルタイムで見る",
         "`kubectl get pods -w`"
        ],
        [
         "詳細と最近のイベント",
         "`kubectl describe pod NAME`"
        ],
        [
         "時刻順に並べたイベント",
         "`kubectl get events -n shop --sort-by=.lastTimestamp`"
        ],
        [
         "CPU とメモリの使用量（metrics-server が必要）",
         "`kubectl top pods -n shop --sort-by=memory`, `kubectl top nodes`"
        ],
        [
         "任意のフィールド",
         "`kubectl get pods -o custom-columns=NAME:.metadata.name,RESTARTS:.status.containerStatuses[0].restartCount`"
        ],
        [
         "1 つの値",
         "`kubectl get pod web -o jsonpath='{.status.podIP}'`"
        ]
       ]
      },
      {
       "type": "h",
       "text": "ログ"
      },
      {
       "type": "ul",
       "items": [
        "`kubectl logs web` は唯一のコンテナの stdout/stderr を表示します。特定のコンテナを選ぶには `-c sidecar`、全部なら `--all-containers` を付けます。",
        "`kubectl logs web --previous`（`-p`）は直前にクラッシュしたインスタンスのログを表示します。CrashLoopBackOff の調査の鍵です。",
        "`-f` で追跡、`--tail=50` で行数を制限、`--since=10m` で期間を制限、`--timestamps` で時刻を付加します。",
        "`kubectl logs deploy/api` は Deployment の 1 つの Pod から読み、`kubectl logs -l app=api --prefix` は一致するすべての Pod から読みます。"
       ]
      },
      {
       "type": "scenario",
       "situation": "チームから、名前空間 `media` でメモリを最も多く使っている Pod はどれか、そしてその `app` コンテナのログの最後の 100 行を `/opt/out/top.log` に保存するよう頼まれました。",
       "question": "どのコマンドを実行しますか？",
       "answer": "`kubectl -n media top pods --sort-by=memory`（最初の行が最大）を実行し、次に `kubectl -n media logs POD -c app --tail=100 > /opt/out/top.log` を実行します。`wc -l /opt/out/top.log` で確認します。"
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "答えは正確にファイルへ書く",
       "text": "タスクでは出力をファイルに書くよう求められることがよくあります。コマンドの出力を `>` でリダイレクトし、パスを確認しましょう。手で貼り付けてはいけません。"
      }
     ],
     "keyTerms": [
      {
       "term": "metrics-server",
       "def": "kubectl top やオートスケーリングのために CPU とメモリの使用量を集めるクラスターのアドオン。"
      },
      {
       "term": "イベント",
       "def": "スケジューリングやプローブ失敗など、オブジェクトに起きた出来事の記録。"
      },
      {
       "term": "jsonpath",
       "def": "オブジェクトからフィールドを取り出す kubectl の出力形式。"
      },
      {
       "term": "--previous",
       "def": "直前に終了したコンテナインスタンスのログを表示する kubectl logs のフラグ。"
      }
     ],
     "examTips": [
      "metrics-server がないと `kubectl top` は失敗します。アプリのせいではありません。",
      "再起動を繰り返すコンテナには `--previous` を使いましょう。",
      "`--sort-by` は `get`（JSON パス）と `top`（cpu または memory）で使えます。"
     ],
     "sources": [
      {
       "title": "Kubernetes：kubectl クイックリファレンス",
       "url": "https://kubernetes.io/docs/reference/kubectl/quick-reference/"
      },
      {
       "title": "Kubernetes：ロギングのアーキテクチャ",
       "url": "https://kubernetes.io/docs/concepts/cluster-administration/logging/"
      },
      {
       "title": "Kubernetes：リソースメトリクスのパイプライン",
       "url": "https://kubernetes.io/docs/tasks/debug/debug-cluster/resource-metrics-pipeline/"
      }
     ]
    }
   ]
  },
  {
   "id": "3.4",
   "title": "Kubernetes でのデバッグ",
   "lessons": [
    {
     "id": "3.4.1",
     "skill": "Diagnose and fix common Pod failures with describe, logs, exec, debug and events.",
     "title": "Pod とアプリケーションのデバッグ",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "試験でのデバッグは 1 つのループに従います：**状態を見る、イベントを読む、ログを読む、内側から試す、spec を直す**。どこを確認すべきかは、たいてい Pod の状態が教えてくれます。"
      },
      {
       "type": "table",
       "headers": [
        "状態 / 理由",
        "よくある原因",
        "確認する場所"
       ],
       "rows": [
        [
         "`Pending`",
         "合うノードがない：リクエストが大きすぎる、taint、ノードセレクター、未バインドの PVC",
         "`kubectl describe pod` のイベント（FailedScheduling）"
        ],
        [
         "`ImagePullBackOff` / `ErrImagePull`",
         "イメージ名やタグの誤り、imagePullSecrets のないプライベートレジストリ",
         "イベント"
        ],
        [
         "`CrashLoopBackOff`",
         "プロセスが終了する：誤ったコマンド、設定の欠落、アプリのエラー",
         "`kubectl logs --previous`"
        ],
        [
         "`OOMKilled`（最後の状態）",
         "メモリが上限を超えた",
         "`describe` → Last State。上限を上げるかリークを直す"
        ],
        [
         "`CreateContainerConfigError`",
         "参照している ConfigMap/Secret またはキーがない",
         "イベント"
        ],
        [
         "Running だが READY が 0/1",
         "readiness プローブの失敗",
         "イベント、プローブのパスとポート"
        ]
       ]
      },
      {
       "type": "h",
       "text": "内側から試すためのツール"
      },
      {
       "type": "ul",
       "items": [
        "`kubectl exec -it web -- sh` でシェルを開き、`kubectl exec web -- env` で変数を確認します。",
        "`kubectl debug -it web --image=busybox:1.36 --target=app` は動作中の Pod に**エフェメラルコンテナ**を追加します。シェルのない distroless イメージで便利です。",
        "`kubectl debug web -it --copy-to=web-debug --container=app -- sh` は元の Pod ではなくコピーをデバッグします。",
        "`kubectl run tmp --rm -it --image=busybox:1.36 --restart=Never -- wget -qO- http://api:8080` は使い捨ての Pod から Service をテストします。",
        "`kubectl port-forward svc/api 8080:80` は手元のターミナルから Service に到達します。"
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `shop` の Pod `invoice` が `CrashLoopBackOff` です。`kubectl logs invoice --previous` には config file /etc/invoice/app.yaml not found と表示されます。Pod は ConfigMap `invoice-config` を `/etc/config` にマウントしています。",
       "question": "どう修正しますか？",
       "answer": "ファイルが誤ったパスにマウントされています。Pod を書き出し（`kubectl -n shop get pod invoice -o yaml > invoice.yaml`）、volumeMount の `mountPath` を `/etc/invoice` に変更して（またはアプリの設定パスを変更して）、`kubectl replace --force -f invoice.yaml` で作り直します。Deployment が所有している場合は、代わりに Deployment を編集します。`kubectl -n shop get pod -w` と `kubectl -n shop logs invoice` で確認します。"
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "Pod ではなく所有者を直す",
       "text": "Pod が Deployment に属している場合、Pod を編集・削除しても長続きしません。ReplicaSet がテンプレートから作り直すからです。`kubectl get pod NAME -o jsonpath='{.metadata.ownerReferences[0].kind}'` で確認しましょう。"
      }
     ],
     "keyTerms": [
      {
       "term": "CrashLoopBackOff",
       "def": "コンテナが終了を繰り返し、kubelet が再起動の間隔を延ばしながら待っている状態。"
      },
      {
       "term": "ImagePullBackOff",
       "def": "kubelet がイメージを取得できず、再試行の間隔を延ばしている状態。"
      },
      {
       "term": "OOMKilled",
       "def": "コンテナがメモリ上限を超えて使ったときの終了理由。"
      },
      {
       "term": "エフェメラルコンテナ",
       "def": "kubectl debug でデバッグのために動作中の Pod に追加する一時的なコンテナ。"
      },
      {
       "term": "port-forward",
       "def": "ローカルのポートを Pod や Service に転送する kubectl コマンド。"
      }
     ],
     "examTips": [
      "`describe` のイベントは下から読みましょう。最新のイベントがたいてい原因です。",
      "終了コード 137 = 強制終了（多くは OOM）、終了コード 1 = アプリのエラー。",
      "ネットワークのテストには `--rm -it --restart=Never` を付けた一時的な busybox の Pod を使います。"
     ],
     "sources": [
      {
       "title": "Kubernetes：Pod のデバッグ",
       "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/"
      },
      {
       "title": "Kubernetes：動作中の Pod のデバッグ",
       "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/"
      },
      {
       "title": "Kubernetes：Pod の失敗理由を特定する",
       "url": "https://kubernetes.io/docs/tasks/debug/debug-application/determine-reason-pod-failure/"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d3-q1",
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`kubectl apply -f cron.yaml` が no matches for kind CronJob in version batch/v1beta1 で失敗します。正しい修正はどれですか？",
   "options": [
    "CRD で batch API をインストールする",
    "`apiVersion` を `batch/v1` に変える",
    "`kind` を `Job` に変える",
    "apply コマンドに `--validate=false` を付ける"
   ],
   "answer": [
    1
   ],
   "explanation": "CronJob は `batch/v1` として提供され、beta バージョンは削除されました。サーバーがそのバージョンをまったく提供していないので、検証を無効にしても役に立ちません。"
  },
  {
   "id": "d3-q2",
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "すべてのリソースの種類について、短縮名、API グループ/バージョン、名前空間スコープかどうかを一覧表示するコマンドはどれですか？",
   "options": [
    "`kubectl api-versions`",
    "`kubectl explain --all`",
    "`kubectl api-resources`",
    "`kubectl get all -A`"
   ],
   "answer": [
    2
   ],
   "explanation": "`kubectl api-resources` は NAME、SHORTNAMES、APIVERSION、NAMESPACED、KIND を表示します。`api-versions` はグループ/バージョンだけを表示し、種類は表示しません。"
  },
  {
   "id": "d3-q3",
   "skill": "3.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`api` の Pod は `Running` ですが READY が `0/1` で、再起動はありません。イベントには `Readiness probe failed: HTTP probe failed with statuscode: 404` と表示されています。最も可能性が高いのはどれですか？",
   "options": [
    "readiness プローブのパスが誤っている",
    "liveness プローブがコンテナを強制終了している",
    "イメージを取得できない",
    "Pod がメモリ上限を超えている"
   ],
   "answer": [
    0
   ],
   "explanation": "readiness プローブが失敗すると Pod はサービスから外されますが再起動はされません。404 はパスが存在しないことを意味します。liveness プローブの失敗なら再起動が表示されます。"
  },
  {
   "id": "d3-q4",
   "skill": "3.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "起動に最大 3 分かかるアプリがあり、その後はハングを約 30 秒以内に検出したいです。合う設計はどれですか？",
   "options": [
    "`initialDelaySeconds: 180` の liveness プローブだけ",
    "`failureThreshold: 18` の readiness プローブ",
    "`periodSeconds: 10`、`failureThreshold: 18` の startup プローブと、`periodSeconds: 10`、`failureThreshold: 3` の liveness プローブ",
    "プローブなし。restartPolicy に任せる"
   ],
   "answer": [
    2
   ],
   "explanation": "startup プローブが 180 秒を許容し、その後は liveness が 30 秒の失敗枠で引き継ぎます。長い initialDelaySeconds は再起動が速い場合にもチェックを遅らせ、readiness はハングしたプロセスを再起動しません。"
  },
  {
   "id": "d3-q5",
   "skill": "3.2.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "プローブについて正しい記述はどれですか？（2 つ選択）",
   "options": [
    "プローブは API サーバーで実行される。",
    "`httpGet` プローブはステータスコード 200〜399 なら成功する。",
    "readiness プローブが `failureThreshold` 回失敗するとコンテナが再起動される。",
    "startup プローブが成功するまでは、liveness と readiness のプローブは実行されない。",
    "`exec` プローブはコマンドが何か出力すれば成功する。"
   ],
   "answer": [
    1,
    3
   ],
   "explanation": "HTTP プローブは 200〜399 を受け入れ、startup プローブは成功するまで他のプローブを止めておきます。readiness の失敗でコンテナが再起動されることはなく、exec プローブは終了コード（0）を確認し、プローブはノード上の kubelet が実行します。"
  },
  {
   "id": "d3-q6",
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Pod `worker` のコンテナ `app` が頻繁に再起動します。クラッシュしたインスタンスのログを表示するコマンドはどれですか？",
   "options": [
    "`kubectl logs worker -c app --previous`",
    "`kubectl logs worker -c app -f`",
    "`kubectl describe logs worker`",
    "`kubectl events worker --previous`"
   ],
   "answer": [
    0
   ],
   "explanation": "`--previous` は直前に終了したインスタンスのログを読み、そこにクラッシュのメッセージがあります。`-f` は現在の新しいインスタンスを追跡するので、まだ失敗していないかもしれません。"
  },
  {
   "id": "d3-q7",
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`kubectl top pods` が error: Metrics API not available を返します。これは何を意味しますか？",
   "options": [
    "Pod にリソースのリクエストがない",
    "metrics-server がインストールされていないか動いていない",
    "kubectl top には cluster-admin 権限が必要",
    "kubectl top はノードにしか使えない"
   ],
   "answer": [
    1
   ],
   "explanation": "`kubectl top` は metrics-server が提供する Metrics API を読みます。リクエストのない Pod でも使用量は表示されるので、リクエストの欠如は原因ではありません。"
  },
  {
   "id": "d3-q8",
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `media` のイベントを、最新のものが最後になるよう一覧表示するコマンドはどれですか？",
   "options": [
    "`kubectl get events -n media --sort-by=.lastTimestamp`",
    "`kubectl describe events -n media --latest`",
    "`kubectl logs events -n media`",
    "`kubectl get events -n media -o wide --reverse`"
   ],
   "answer": [
    0
   ],
   "explanation": "`--sort-by=.lastTimestamp` はイベントを時刻順（古い順）に並べるので、最新のものが最後に来ます。`--reverse` や `--latest` は kubectl のフラグではありません。"
  },
  {
   "id": "d3-q9",
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`kubectl describe pod web` に `Warning FailedScheduling 0/3 nodes are available: 3 Insufficient memory.` と表示されます。Pod は 8Gi のメモリを要求しています。どうしますか？",
   "options": [
    "イメージタグを直す",
    "タスクが許す範囲で、ノードに収まるサイズまでメモリのリクエストを下げる",
    "liveness プローブを追加する",
    "Pod の ServiceAccount を削除する"
   ],
   "answer": [
    1
   ],
   "explanation": "Insufficient memory の FailedScheduling は、8Gi を確保できる空きのあるノードがないことを意味します。リクエストを下げる（または容量を増やす）とスケジューラーが配置できます。イメージやプローブの変更はスケジューリングに影響しません。"
  },
  {
   "id": "d3-q10",
   "skill": "3.4.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "シェルのない distroless イメージを動かす Pod があり、そのネットワーク名前空間の内側から DNS を確認する必要があります。有効な方法はどれですか？（2 つ選択）",
   "options": [
    "`kubectl attach POD --image=busybox`",
    "`kubectl debug -it POD --image=busybox:1.36 --target=app`",
    "`kubectl exec -it POD -- sh`",
    "`kubectl debug POD -it --copy-to=pod-dbg --image=busybox:1.36 --share-processes -- sh`",
    "`kubectl logs POD --shell`"
   ],
   "answer": [
    1,
    3
   ],
   "explanation": "エフェメラルなデバッグコンテナ、または busybox コンテナを入れた Pod のコピーは、Pod のネットワークを共有し、必要なツールを持っています。イメージにシェルがないので `exec ... sh` は失敗し、他のフラグは存在しません。"
  },
  {
   "id": "d3-q11",
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Pod が `CreateContainerConfigError` を示しています。イベントには secret \"db-creds\" not found と表示されます。何で直りますか？",
   "options": [
    "Pod の名前空間に、使うキーを含む Secret `db-creds` を作成する",
    "メモリ上限を上げる",
    "`restartPolicy` を `Never` に変える",
    "readiness プローブを追加する"
   ],
   "answer": [
    0
   ],
   "explanation": "参照している Secret が同じ名前空間に存在するまで、コンテナは作成できません。コンテナが作られる前の段階では、メモリ、再起動ポリシー、プローブは関係ありません。"
  }
 ]
};
