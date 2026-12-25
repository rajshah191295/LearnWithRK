/* CKAD course data. Everything is our own writing: explanations, practice tasks and questions
   (CONTRIBUTING.md). People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d5"] = {
 "id": "d5",
 "number": 5,
 "title": "サービスとネットワーキング",
 "weight": 20,
 "summary": "このドメインでは、アプリケーションに到達できるようにし、トラフィックを管理下に置く力を確認します。Service の種類の選択と接続、エンドポイントがない・ポートが誤っている Service の修正、Ingress ルールによる HTTP トラフィックのルーティング、NetworkPolicy による Pod 間通信の制限です。本番の試験ではこれらを実際に構築してテストし、多くの場合は一時的な Pod、`curl`、`wget` で結果を証明します。",
 "objectives": [
  "ClusterIP、NodePort、LoadBalancer、ヘッドレス、ExternalName の Service を選べる。",
  "port、targetPort、nodePort を正しく対応させ、kubectl expose で Service を作成できる。",
  "名前空間をまたいで Service の DNS 名を使える。",
  "空のエンドポイント、誤ったポート、readiness、DNS の問題をトラブルシューティングできる。",
  "host、path、pathType、クラス、TLS を使った Ingress ルールを書ける。",
  "Pod セレクターと名前空間セレクターを使って、デフォルト拒否と許可の NetworkPolicy を書ける。",
  "NetworkPolicy の from ルールの AND と OR を見分け、DNS の送信を許可できる。"
 ],
 "tasks": [
  {
   "id": "5.1",
   "title": "Service を通じてアプリケーションへのアクセスを提供し、トラブルシューティングする",
   "lessons": [
    {
     "id": "5.1.1",
     "skill": "Expose applications with the right Service type and map ports correctly.",
     "title": "Service：ClusterIP、NodePort、LoadBalancer、ヘッドレス",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "Pod は生まれては消え、IP も変わります。**Service** は、**セレクター**に一致する Pod の前に安定した仮想 IP と DNS 名を提供します。Kubernetes は、一致して Ready の Pod の IP の一覧を **EndpointSlice** に保持します。"
      },
      {
       "type": "table",
       "headers": [
        "種類",
        "到達できる場所",
        "メモ"
       ],
       "rows": [
        [
         "ClusterIP（デフォルト）",
         "クラスター内",
         "仮想 IP + DNS 名"
        ],
        [
         "NodePort",
         "各ノードの IP 上のポート（デフォルトの範囲は 30000〜32767）",
         "ClusterIP も割り当てられる"
        ],
        [
         "LoadBalancer",
         "クラウドプロバイダーの外部ロードバランサー",
         "NodePort の上に構築される"
        ],
        [
         "ヘッドレス（`clusterIP: None`）",
         "DNS が Pod の IP を直接返す",
         "StatefulSet で使われる"
        ],
        [
         "ExternalName",
         "外部の名前への DNS CNAME",
         "プロキシしない"
        ]
       ]
      },
      {
       "type": "h",
       "text": "3 つのポート"
      },
      {
       "type": "ul",
       "items": [
        "`port`：クライアントが Service で使うポート。",
        "`targetPort`：コンテナが待ち受けるポート（番号または名前付きのコンテナポート）。",
        "`nodePort`：各ノード上のポート（NodePort/LoadBalancer のみ）。"
       ]
      },
      {
       "type": "ul",
       "items": [
        "`kubectl expose deploy web --port=80 --target-port=8080` は、Deployment のセレクターを使った ClusterIP の Service を作成します。",
        "`kubectl expose deploy web --type=NodePort --port=80 --target-port=8080` を実行し、固定ポートが必要なら `kubectl edit` で `nodePort: 30080` を設定します。",
        "`kubectl create service clusterip web --tcp=80:8080` はセレクターが `app=web` の Service を作ります。",
        "DNS：同じ名前空間からは `web`、他の名前空間からは `web.shop` または `web.shop.svc.cluster.local`。"
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `shop` の Deployment `catalog` は 8080 で待ち受けています。クラスター内でポート 80 の Service `catalog` として公開し、さらに各ノードのポート 30180 で Service `catalog-ext` として公開してください。",
       "question": "どのコマンドを実行しますか？",
       "answer": "`kubectl -n shop expose deploy catalog --port=80 --target-port=8080`。次に `kubectl -n shop expose deploy catalog --name=catalog-ext --type=NodePort --port=80 --target-port=8080 --dry-run=client -o yaml > ext.yaml` を実行し、ポートの下に `nodePort: 30180` を追加して適用します。テスト：`kubectl -n shop get svc,endpointslices` と `kubectl run t --rm -it --image=busybox:1.36 --restart=Never -- wget -qO- http://catalog.shop`。"
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "expose はセレクターをコピーする",
       "text": "`kubectl expose deploy` は Deployment のセレクターを再利用するので、入力ミスを避けられます。`kubectl create service` は `app=<name>` を前提にするため、Pod と一致しないことがあります。"
      }
     ],
     "keyTerms": [
      {
       "term": "Service",
       "def": "選択された Pod へ負荷分散する、安定した仮想 IP と DNS 名。"
      },
      {
       "term": "targetPort",
       "def": "Service がトラフィックを転送するコンテナのポート。"
      },
      {
       "term": "NodePort",
       "def": "すべてのノードで同じポートを開く Service の種類。"
      },
      {
       "term": "EndpointSlice",
       "def": "Service の背後にある Ready な Pod の IP とポートを列挙するオブジェクト。"
      },
      {
       "term": "ヘッドレス Service",
       "def": "clusterIP: None を持ち、DNS が Pod の IP を返す Service。"
      }
     ],
     "examTips": [
      "NodePort のデフォルトの範囲は 30000〜32767 です。",
      "正しいセレクターをコピーするには `kubectl expose` を使います。",
      "完全な DNS 名：`SERVICE.NAMESPACE.svc.cluster.local`。"
     ],
     "sources": [
      {
       "title": "Kubernetes：Service",
       "url": "https://kubernetes.io/docs/concepts/services-networking/service/"
      },
      {
       "title": "Kubernetes：Service と Pod の DNS",
       "url": "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/"
      }
     ]
    },
    {
     "id": "5.1.2",
     "skill": "Troubleshoot Services that do not reach their Pods.",
     "title": "Service へのアクセスのトラブルシューティング",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "Service が応答しないときは、Service から Pod へ向かって調べます：**セレクター → エンドポイント → ポート → readiness → DNS → ネットワークポリシー**。"
      },
      {
       "type": "ol",
       "items": [
        "`kubectl describe svc api`：Selector、Port、TargetPort、Endpoints を確認する。",
        "`kubectl get pods -l app=api --show-labels`：セレクターに正確に一致する Pod はあるか？",
        "`kubectl get endpointslices -l kubernetes.io/service-name=api`：空なら、一致する Ready な Pod がない。",
        "コンテナのポートを確認：`kubectl get pod POD -o jsonpath='{.spec.containers[*].ports}'` と、アプリが待ち受けるポート。",
        "readiness を確認：Ready でない Pod はエンドポイントから外される。",
        "使い捨ての Pod から DNS と HTTP をテスト：`kubectl run t --rm -it --image=busybox:1.36 --restart=Never -- nslookup api.shop`。",
        "名前空間の NetworkPolicy を確認：`kubectl get netpol -n shop`。"
       ]
      },
      {
       "type": "table",
       "headers": [
        "症状",
        "考えられる原因"
       ],
       "rows": [
        [
         "Endpoints が `<none>`",
         "セレクターが Pod のラベルと一致しない、または Ready な Pod がない"
        ],
        [
         "接続拒否（connection refused）",
         "`targetPort` がアプリの待ち受けポートと一致しない"
        ],
        [
         "名前が解決できない",
         "名前の名前空間の誤り、または入力ミス"
        ],
        [
         "一部の名前空間からだけタイムアウト",
         "NetworkPolicy がトラフィックを遮断している"
        ]
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `checkout` の Service `pay` が何も返しません。`kubectl describe svc pay` には Selector `app=payment`、TargetPort 8080、Endpoints `<none>` と表示されます。Pod のラベルは `app=pay` で、8080 で待ち受けています。",
       "question": "何が問題で、どう直しますか？",
       "answer": "セレクターが Pod のラベルと一致しないため、エンドポイントがありません。Service を修正します：`kubectl -n checkout patch svc pay -p '{\"spec\":{\"selector\":{\"app\":\"pay\"}}}'`（または `kubectl edit svc pay`）。`kubectl -n checkout get endpointslices -l kubernetes.io/service-name=pay` に Pod の IP が表示されることを確認し、busybox の Pod から `wget -qO- http://pay.checkout` でテストします。"
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "port-forward で問題を切り分ける",
       "text": "`kubectl port-forward svc/pay 9000:80` は手元のターミナルから DNS とネットワークポリシーを経由せずに接続し、`kubectl port-forward pod/POD 9000:8080` はさらに Service も経由しません。Pod は応答するのに Service が応答しないなら、問題は Service にあります。"
      }
     ],
     "keyTerms": [
      {
       "term": "セレクターの不一致",
       "def": "どの Pod のラベルにも一致せず、エンドポイントがなくなっている Service のセレクター。"
      },
      {
       "term": "エンドポイント",
       "def": "Service がトラフィックを送る Pod の IP:ポートの組。"
      },
      {
       "term": "一時的なデバッグ用 Pod",
       "def": "テストのために kubectl run --rm -it で作る短命の Pod。"
      },
      {
       "term": "port-forward",
       "def": "API サーバーを経由して、ローカルのポートを Pod や Service に転送します。"
      }
     ],
     "examTips": [
      "エンドポイントが空 = まずラベルと readiness を確認。",
      "接続拒否 = targetPort と待ち受けポートを照合。",
      "テスト用 Pod には `--rm -it --restart=Never` を付けて、後片付けされるようにしましょう。"
     ],
     "sources": [
      {
       "title": "Kubernetes：Service のデバッグ",
       "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/"
      },
      {
       "title": "Kubernetes：ポートフォワーディングでクラスター内のアプリにアクセスする",
       "url": "https://kubernetes.io/docs/tasks/access-application-cluster/port-forward-access-application-cluster/"
      }
     ]
    }
   ]
  },
  {
   "id": "5.2",
   "title": "Ingress ルールでアプリケーションを公開する",
   "lessons": [
    {
     "id": "5.2.1",
     "skill": "Write Ingress rules that route HTTP(S) traffic by host and path to Services.",
     "title": "Ingress",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "**Ingress** は、外部からの HTTP と HTTPS のトラフィックを**ホスト名**と**パス**で Service へルーティングします。単独では何もせず、**Ingress コントローラー**（ingress-nginx など）が動いている必要があり、`ingressClassName` でどのコントローラーが担当するかを選びます。"
      },
      {
       "type": "table",
       "headers": [
        "フィールド",
        "意味"
       ],
       "rows": [
        [
         "`apiVersion: networking.k8s.io/v1`",
         "現在の Ingress API"
        ],
        [
         "`spec.ingressClassName: nginx`",
         "担当するコントローラー"
        ],
        [
         "`rules[].host`",
         "一致させるホスト名。省略するとすべてのホストに一致"
        ],
        [
         "`paths[].path` + `pathType`",
         "`Prefix`（パスのセグメント単位）、`Exact`、`ImplementationSpecific`"
        ],
        [
         "`backend.service.name` / `.port.number`",
         "転送先の Service とポート（コンテナのポートではなく Service のポート）"
        ],
        [
         "`tls[].hosts` + `secretName`",
         "同じ名前空間の `kubernetes.io/tls` Secret による HTTPS"
        ],
        [
         "`defaultBackend`",
         "一致しなかったリクエストの行き先"
        ]
       ]
      },
      {
       "type": "h",
       "text": "素早く作成する"
      },
      {
       "type": "ul",
       "items": [
        "`kubectl create ingress shop --class=nginx --rule=\"shop.paperkite.test/api*=api:80\" --rule=\"shop.paperkite.test/*=web:80\" -n shop`",
        "パスの末尾の `*` は `pathType: Prefix` を意味し、付けなければ `Exact` になります。",
        "TLS を追加：`--rule=\"shop.paperkite.test/*=web:80,tls=shop-tls\"`。"
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `media` で、クラス `nginx` を使い、`media.paperkite.test/video`（とその配下すべて）を Service `video` のポート 8080 に、同じホストのその他のパスを Service `portal` のポート 80 にルーティングしてください。",
       "question": "何を作成しますか？",
       "answer": "`kubectl -n media create ingress media --class=nginx --rule=\"media.paperkite.test/video*=video:8080\" --rule=\"media.paperkite.test/*=portal:80\"`。`kubectl -n media describe ingress media`（backend にエンドポイントが表示されるはず）で確認し、コントローラーに到達できるなら `curl -H 'Host: media.paperkite.test' http://<controller-ip>/video` でも確認します。"
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "backend のポートは Service のポート",
       "text": "Ingress の backend は Service とその `port` を指し、コンテナの `targetPort` は指しません。ポートが誤っていると、`kubectl describe ingress` にエラーや `<error: endpoints not found>` が表示されます。"
      }
     ],
     "keyTerms": [
      {
       "term": "Ingress",
       "def": "クラスター外から Service への HTTP(S) ルーティングルールを持つ API オブジェクト。"
      },
      {
       "term": "Ingress コントローラー",
       "def": "Ingress オブジェクトを読み取り、ルーティングを行うプロキシ。"
      },
      {
       "term": "IngressClass",
       "def": "Ingress コントローラーに名前を付けるもの。ingressClassName から参照されます。"
      },
      {
       "term": "pathType",
       "def": "パスの一致方法：Prefix、Exact、ImplementationSpecific。"
      },
      {
       "term": "TLS Secret",
       "def": "Ingress のホスト用の証明書と鍵を保持する kubernetes.io/tls の Secret。"
      }
     ],
     "examTips": [
      "`Prefix` はパスのセグメント単位で一致します。`/api` は `/api/v1` に一致しますが、`/apiv1` には一致しません。",
      "TLS の Secret は Ingress と同じ名前空間になければなりません。",
      "コントローラーがない = Ingress にアドレスがなく、何も起きません。"
     ],
     "sources": [
      {
       "title": "Kubernetes：Ingress",
       "url": "https://kubernetes.io/docs/concepts/services-networking/ingress/"
      },
      {
       "title": "Kubernetes：Ingress コントローラー",
       "url": "https://kubernetes.io/docs/concepts/services-networking/ingress-controllers/"
      }
     ]
    }
   ]
  },
  {
   "id": "5.3",
   "title": "NetworkPolicy の基本を理解していることを示す",
   "lessons": [
    {
     "id": "5.3.1",
     "skill": "Read and write NetworkPolicies that allow only the traffic an application needs.",
     "title": "NetworkPolicy",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "デフォルトでは、すべての Pod は他のすべての Pod と通信できます。**NetworkPolicy** は、`podSelector` で選んだ Pod のトラフィックを制限します。ポリシーは**加算式の許可リスト**です。ある方向（Ingress または Egress）で Pod が選択されると、いずれかのポリシーで許可されたトラフィックだけが通ります。ポリシーを強制する CNI プラグイン（Calico や Cilium など）が必要です。"
      },
      {
       "type": "h",
       "text": "よく使う構成要素"
      },
      {
       "type": "ul",
       "items": [
        "名前空間のすべての受信をデフォルトで拒否：`podSelector: {}` と `policyTypes: [Ingress]` でルールなし。",
        "Pod からの許可：`from: [{podSelector: {matchLabels: {app: web}}}]`（同じ名前空間）。",
        "名前空間からの許可：`from: [{namespaceSelector: {matchLabels: {kubernetes.io/metadata.name: monitoring}}}]`。",
        "ポート：`ports: [{protocol: TCP, port: 5432}]`。",
        "送信を制限するときは DNS も許可しましょう：DNS の Pod（またはすべての名前空間）への UDP と TCP のポート 53。"
       ]
      },
      {
       "type": "table",
       "headers": [
        "`from` の書き方",
        "意味"
       ],
       "rows": [
        [
         "`namespaceSelector` と `podSelector` の両方を持つ 1 つの項目",
         "そのラベルを持つ名前空間**の中の**、そのラベルを持つ Pod（AND）"
        ],
        [
         "それぞれのセレクターを持つ 2 つの項目",
         "この名前空間でそのラベルを持つ Pod、**または**それらの名前空間の任意の Pod（OR）"
        ]
       ]
      },
      {
       "type": "scenario",
       "situation": "名前空間 `checkout` で、ラベル `app=db` の Pod は、同じ名前空間のラベル `app=pay` の Pod からの TCP 5432 のトラフィックだけを受け付けるようにしてください。",
       "question": "どの NetworkPolicy を適用しますか？",
       "answer": "`apiVersion: networking.k8s.io/v1`、`kind: NetworkPolicy`、`metadata: {name: db-allow-pay, namespace: checkout}`、`spec: {podSelector: {matchLabels: {app: db}}, policyTypes: [Ingress], ingress: [{from: [{podSelector: {matchLabels: {app: pay}}}], ports: [{protocol: TCP, port: 5432}]}]}`。pay の Pod から（`kubectl -n checkout exec deploy/pay -- nc -zv db 5432`）と、ラベルのない Pod から（タイムアウトするはず）テストします。"
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "ハイフン 1 つですべてが変わる",
       "text": "`- namespaceSelector: …` の後に `  podSelector: …`（同じ項目）と書けば AND です。`podSelector` の前にハイフンを付けると 2 つ目の項目になって OR に変わり、たいていはずっと多くのトラフィックを許可してしまいます。"
      }
     ],
     "keyTerms": [
      {
       "term": "NetworkPolicy",
       "def": "選択した Pod について、指定した受信と送信のトラフィックを許可する名前空間スコープのオブジェクト。"
      },
      {
       "term": "デフォルト拒否",
       "def": "すべての Pod を選択し、ある方向のトラフィックを一切許可しないポリシー。"
      },
      {
       "term": "podSelector",
       "def": "ラベルで Pod を選びます。ポリシーの対象、またはルール内で許可する相手です。"
      },
      {
       "term": "namespaceSelector",
       "def": "許可する相手としてラベルで名前空間を選びます。"
      },
      {
       "term": "policyTypes",
       "def": "ポリシーが制御する方向：Ingress、Egress、またはその両方。"
      }
     ],
     "examTips": [
      "ポリシーは許可するトラフィックを追加するだけで、拒否ルールはありません。",
      "送信を制限する？ DNS のためにポート 53 を許可しましょう。",
      "名前空間には自動的にラベル `kubernetes.io/metadata.name` が付きます。"
     ],
     "sources": [
      {
       "title": "Kubernetes：ネットワークポリシー",
       "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/"
      },
      {
       "title": "Kubernetes：ネットワークポリシーを宣言する",
       "url": "https://kubernetes.io/docs/tasks/administer-cluster/declare-network-policy/"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d5-q1",
   "skill": "5.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Deployment `api` はコンテナポート 3000 で待ち受けています。クラスター内のクライアントはポート 80 を使うようにします。Service を作成するコマンドはどれですか？",
   "options": [
    "`kubectl expose deploy api --port=3000 --target-port=80`",
    "`kubectl expose deploy api --port=80 --target-port=3000`",
    "`kubectl expose deploy api --type=NodePort --port=3000`",
    "`kubectl create service api --port=80`"
   ],
   "answer": [
    1
   ],
   "explanation": "`--port` はクライアントが使うポート、`--target-port` はコンテナのポートです。最初の選択肢はこれが逆なので、何も待ち受けていないコンテナのポート 80 にトラフィックが送られます。"
  },
  {
   "id": "d5-q2",
   "skill": "5.1.1",
   "type": "multi",
   "difficulty": "medium",
   "question": "名前空間 `media` の Pod が名前空間 `shop` の Service `search` を呼び出す必要があります。解決できる名前はどれですか？（2 つ選択）",
   "options": [
    "`shop.search.svc`",
    "`search.media.svc.cluster.local`",
    "`search.shop`",
    "`search.shop.svc.cluster.local`",
    "`search`"
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "別の名前空間からは少なくとも `SERVICE.NAMESPACE` が必要で、完全な形は `search.shop.svc.cluster.local` です。単なる `search` は呼び出し元自身の名前空間（`media`）でしか解決されません。"
  },
  {
   "id": "d5-q3",
   "skill": "5.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "StatefulSet に、1 つの仮想 IP ではなく各 Pod 自身の IP を返す DNS レコードが必要です。どの Service を作成しますか？",
   "options": [
    "NodePort の Service",
    "LoadBalancer の Service",
    "`clusterIP: None` のヘッドレス Service",
    "ExternalName の Service"
   ],
   "answer": [
    2
   ],
   "explanation": "ヘッドレス Service には仮想 IP がないので、DNS は Pod の IP を返し、StatefulSet の Pod に安定した名前を与えます。NodePort と LoadBalancer は ClusterIP を使い続けます。"
  },
  {
   "id": "d5-q4",
   "skill": "5.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "`kubectl describe svc web` に Endpoints `<none>` と表示されます。ラベル `app=web` の Pod は Running ですが READY が `0/1` です。原因は何ですか？",
   "options": [
    "Service の種類は NodePort でなければならない",
    "Ready でない Pod はエンドポイントから外される",
    "Service に `targetPort: http` が必要",
    "CoreDNS が停止している"
   ],
   "answer": [
    1
   ],
   "explanation": "Service のエンドポイントに追加されるのは Ready な Pod だけなので、readiness プローブが失敗していると、ラベルが一致していても空になります。DNS の問題ではエンドポイントの一覧は変わりません。"
  },
  {
   "id": "d5-q5",
   "skill": "5.1.2",
   "type": "single",
   "difficulty": "hard",
   "question": "Service `pay` は `port: 80, targetPort: 8080` です。リクエストが connection refused で失敗します。エンドポイントには 8080 の Pod の IP が 2 つあります。`kubectl logs` にはアプリが 9090 で待ち受けていると表示されます。最善の修正はどれですか？",
   "options": [
    "Service の `targetPort` を 9090 に変える",
    "Service の `port` を 9090 に変える",
    "ポート 80 を許可する NetworkPolicy を追加する",
    "CoreDNS を再起動する"
   ],
   "answer": [
    0
   ],
   "explanation": "トラフィックは何も待ち受けていない 8080 に転送されています。targetPort はアプリのポート 9090 に合わせる必要があります。`port` を変えてもクライアントの接続先が変わるだけで、NetworkPolicy による遮断なら拒否ではなくタイムアウトになります。"
  },
  {
   "id": "d5-q6",
   "skill": "5.1.2",
   "type": "single",
   "difficulty": "easy",
   "question": "`http://api.shop` を 1 回取得して自身を削除する使い捨ての Pod を実行するコマンドはどれですか？",
   "options": [
    "`kubectl run t --rm -it --image=busybox:1.36 --restart=Never -- wget -qO- http://api.shop`",
    "`kubectl exec t --image=busybox -- wget http://api.shop`",
    "`kubectl create pod t --rm --image=busybox -- wget http://api.shop`",
    "`kubectl debug svc/api -- wget http://api.shop`"
   ],
   "answer": [
    0
   ],
   "explanation": "`kubectl run --rm -it --restart=Never` は Pod を起動してアタッチし、コマンドが終わると削除します。`kubectl exec` には既存の Pod が必要で、`kubectl create pod` は存在しません。"
  },
  {
   "id": "d5-q7",
   "skill": "5.2.1",
   "type": "multi",
   "difficulty": "medium",
   "question": "Ingress のルールが `path: /api` と `pathType: Prefix` を使っています。一致するリクエストのパスはどれですか？（2 つ選択）",
   "options": [
    "`/v1/api`",
    "`/API`",
    "`/api`",
    "`/api/v1/orders`",
    "`/apiv1`"
   ],
   "answer": [
    2,
    3
   ],
   "explanation": "Prefix の一致はパスのセグメント単位で、大文字と小文字を区別するので、`/api` と `/api/v1/orders` が一致します。`/apiv1` は別のセグメントで、`/v1/api` は `/api` で始まっていません。"
  },
  {
   "id": "d5-q8",
   "skill": "5.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "`shop.paperkite.test` 用の Ingress を作成しましたが、`kubectl get ingress` に ADDRESS が表示されず、リクエストも届きません。クラスターにはクラス `nginx` の ingress-nginx コントローラーがあります。Ingress には `ingressClassName` がなく、デフォルトのクラスもありません。何を直しますか？",
   "options": [
    "`spec.ingressClassName: nginx` を追加する",
    "`pathType` を `Exact` に変える",
    "Ingress 用の NodePort の Service を作る",
    "apiVersion `extensions/v1beta1` を使う"
   ],
   "answer": [
    0
   ],
   "explanation": "クラスがない（そしてデフォルトの IngressClass もない）と、どのコントローラーも Ingress を担当しません。古い extensions API は削除されており、パスの種類はどのコントローラーが担当するかを決めません。"
  },
  {
   "id": "d5-q9",
   "skill": "5.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Service `web` のポート 80 にトラフィックを送る Ingress の backend はどれですか？",
   "options": [
    "`backend: {serviceName: web, servicePort: 80}`",
    "`backend: {service: {name: web, port: {number: 80}}}`",
    "`backend: {pod: {name: web, port: 80}}`",
    "`backend: {service: web:80}`"
   ],
   "answer": [
    1
   ],
   "explanation": "`networking.k8s.io/v1` では、backend は `service.name` と `service.port.number`（または `.name`）です。`serviceName`/`servicePort` は削除された beta の形式です。"
  },
  {
   "id": "d5-q10",
   "skill": "5.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `reports` にはデフォルトで送信を拒否するポリシーがあります。Pod はどの Service 名も解決できなくなりました。何を追加すべきですか？",
   "options": [
    "ポート 80 の受信ルール",
    "DNS の Pod への UDP と TCP のポート 53 を許可する送信ルール",
    "`hostNetwork: true` の設定",
    "DNS 用の ClusterRole"
   ],
   "answer": [
    1
   ],
   "explanation": "すべての送信を拒否すると、CoreDNS への DNS クエリも遮断されます。ポート 53（UDP と TCP）を許可すると名前解決が戻ります。受信ルールは外向きのトラフィックに影響しません。"
  },
  {
   "id": "d5-q11",
   "skill": "5.3.1",
   "type": "single",
   "difficulty": "hard",
   "question": "`app=db` の NetworkPolicy に、`namespaceSelector: {matchLabels: {team: pay}}` と `podSelector: {matchLabels: {app: api}}` の両方を含む `from` の項目が 1 つあります。許可されるトラフィックはどれですか？",
   "options": [
    "ラベル `team=pay` の名前空間の任意の Pod と、ポリシーの名前空間の `app=api` の Pod",
    "ラベル `team=pay` の名前空間にある、ラベル `app=api` の Pod だけ",
    "すべてのトラフィック。2 つのセレクターが打ち消し合うため",
    "ポリシー自身の名前空間にある、ラベル `app=api` の Pod だけ"
   ],
   "answer": [
    1
   ],
   "explanation": "同じ `from` の項目にある 2 つのセレクターは AND で結合されます。2 つの別々の項目として書くと、最初の選択肢のような OR の動作になります。"
  },
  {
   "id": "d5-q12",
   "skill": "5.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "名前空間 `edge` のすべての Pod への受信トラフィックをすべて拒否するポリシーはどれですか？",
   "options": [
    "`spec: {podSelector: {}, policyTypes: [Ingress]}`",
    "`spec: {podSelector: {}, ingress: [{}]}`",
    "`spec: {podSelector: {matchLabels: {deny: all}}}`",
    "`spec: {policyTypes: [Egress]}`"
   ],
   "answer": [
    0
   ],
   "explanation": "空の podSelector はすべての Pod を選択し、ルールなしで Ingress を指定すると何も受信を許可しません。`ingress: [{}]` は逆で、すべてのトラフィックを許可する空のルールが 1 つあることになります。"
  }
 ]
};
