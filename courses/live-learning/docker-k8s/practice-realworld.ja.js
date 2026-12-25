/* Docker & Kubernetes track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lessons in realworld.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'crashloop-incident': {
    quiz: [
      { q: 'Pod が再起動 5 回で CrashLoopBackOff です。このステータス自体から分かることは?', o: ['イメージを pull できなかった', 'コンテナが終了を繰り返し、Kubernetes が次の再起動まで待っている', 'ノードのメモリが足りない', 'readiness probe が失敗している'], a: 1,
        why: 'CrashLoopBackOff は、終了を繰り返すコンテナの再起動の間の「待ち」です。理由は何も語らず、それは describe と logs --previous が教えてくれます。' },
      { q: '今のコンテナは起動したばかりでログが空です。クラッシュのメッセージを見るコマンドは?', o: ['kubectl get events --watch', 'kubectl logs api-7d9f-x2k4p -f', 'kubectl logs api-7d9f-x2k4p --previous', 'kubectl top pod api-7d9f-x2k4p'], a: 2,
        why: '--previous は直前に終了したコンテナ、つまりクラッシュしたコンテナのログを読みます。' },
      { q: 'describe に Last State: Terminated, Reason: Error, Exit Code: 1 と出ています。最も可能性が高いのは?', o: ['アプリが自分でエラー終了した (例: 設定の欠落)', 'メモリを使いすぎてカーネルに殺された', 'liveness probe に殺された', 'ノードが drain された'], a: 0,
        why: 'Reason Error で終了コード 1 なら、アプリが自分で終了しています。メモリ不足による強制終了なら Reason OOMKilled と終了コード 137 です。' },
      { q: 'v42 のデプロイ直後から本番の決済が失敗しています。最初の一手として最も良いのは?', o: ['原因が分かるまで v42 のコードを本番で調べる', 'Pod を削除して早く再起動させる', 'Deployment を 10 レプリカに増やす', 'kubectl rollout undo でロールバックしてから調べる'], a: 3,
        why: 'まず緩和です。undo なら数分 (レッスンでは 17 分) で最後に動いていた ReplicaSet に戻れます。根本原因はユーザーが安全になってから探します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> 03:00、デプロイ後に KumoCart の <code>web</code> Pod が CrashLoopBackOff になりました。(1) 状態を見る、(2) 理由を探す、(3) 影響を止める、(4) 効いたか確認する、の順に実行するコマンドを書いてください。ポストモーテムの対策も 1 行加えます。',
      hint: 'get → describe → logs --previous の順に進み、次に rollout undo と rollout status です。ポストモーテムの対策は人を責めるのではなく、仕組み (チェック) を変えるものにします。',
      solution: [
        '$ kubectl get pods -l app=web',
        '$ kubectl describe pod <web-pod>      # exit code, reason, events',
        '$ kubectl logs <web-pod> --previous   # the crash message',
        '$ kubectl rollout history deploy/web',
        '$ kubectl rollout undo deploy/web',
        '$ kubectl rollout status deploy/web   # wait for Ready pods',
        '# ポストモーテムの対策: デプロイ前に CI が必須の環境変数を検証'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'requests-limits-oom': {
    quiz: [
      { q: 'ノードの割り当て可能な CPU は 2000m、メモリは 4096Mi です。api Pod はそれぞれ CPU 250m とメモリ 256Mi を要求します。api Pod はいくつ入りますか?', o: ['16', '8', '4', '20'], a: 1,
        why: 'CPU では 2000 ÷ 250 = 8、メモリでは 4096 ÷ 256 = 16。小さい方で決まるので 8 です。' },
      { q: 'コンテナが CPU 700m を必要としていますが、上限は 500m です。どうなりますか?', o: ['OOMKilled になる', 'ノードから退避される', '500m にスロットリングされ、遅く動く', 'スケジューラが大きいノードに移す'], a: 2,
        why: 'CPU は圧縮できる資源です。上限を超えたコンテナは殺されず、スロットリングされます。メモリは違う動きをします。' },
      { q: 'Pod が Reason OOMKilled、終了コード 137 で再起動しました。137 の意味は?', o: ['128 + 9: プロセスが SIGKILL を受けた', 'アプリがエラー 137 を返した', 'イメージが 137 MiB 大きすぎる', 'Pod の再起動が 137 回に達した'], a: 0,
        why: '128 を超える終了コードは「シグナル N − 128 で殺された」という意味です。137 − 128 = 9 で SIGKILL、カーネルの OOM killer が送るシグナルです。' },
      { q: '使用量は p95 で 430Mi、ピークで 610Mi です。最も合う設定は?', o: ['requests 256Mi, limits 512Mi', 'requests 128Mi、limit なし', 'requests 610Mi, limits 610Mi', 'requests 512Mi, limits 768Mi'], a: 3,
        why: '要求は普段の使用量に近く、上限は実際のピークに余裕を足して: 610 × 1.25 ≈ 762 → 768Mi。ピークちょうどの上限では、少し大きなピークのたびに強制終了になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> KumoCart の <code>worker</code> コンテナは p95 で CPU 300m とメモリ 700Mi、ピークで 900Mi を使い、毎晩 OOMKilled になっています。設定する <code>resources</code> ブロックを書き、各数値に 1 行のコメントで理由を付けてください。',
      hint: 'requests は普段 (p95) の使用量付近に。メモリ上限はピークに約 25% の余裕を足します。CPU の requests は残し、CPU の上限は任意です。',
      solution: [
        'resources:',
        '  requests:',
        '    cpu: 300m        # p95 CPU',
        '    memory: 768Mi    # p95 700Mi, rounded up',
        '  limits:',
        '    memory: 1152Mi   # peak 900Mi × 1.25 = 1125 → 1152',
        '# CPU の上限なし: 超過分は共有され、強く絞られない'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'autoscaling': {
    quiz: [
      { q: '3 レプリカが CPU 要求の 150% で動き、目標は 60% です。HPA はいくつのレプリカを求めますか?', o: ['5', '6', '8', '9'], a: 2,
        why: 'ceil(3 × 150 ÷ 60) = ceil(7.5) = 8.' },
      { q: '12:30、16 レプリカが目標 60% に対して 58% で動いています。HPA はどうしますか?', o: ['何もしない: 58/60 は 10% の許容範囲内', '15 に縮小する', '17 に拡大する', 'minReplicas まで縮小する'], a: 0,
        why: '比率 0.97 は 1.0 から 10% 以内なので、HPA は 16 を保ちます。これで小さな変更の繰り返しを防ぎます。' },
      { q: 'HPA は 13 Pod を求めていますが、ノードには 12 しか入りません。容量を増やすのは?', o: ['HPA が maxReplicas を上げる', 'kubelet が Pod を小さくする', 'スケジューラが requests を無視する', 'Pending の Pod があるので Cluster Autoscaler がノードを追加する'], a: 3,
        why: 'HPA が変えるのはレプリカ数だけです。Cluster Autoscaler が Pending の Pod に反応してノードを追加し、それには数分かかります。' },
      { q: '13:00 にセールが終わり CPU は 20% に下がりましたが、13:05 までレプリカは 16 のままです。なぜですか?', o: ['HPA が壊れている', '縮小の安定化ウィンドウ (300 s) が直近で最も高い推奨値を保つ', '忙しい Pod は削除できない', 'maxReplicas が 16'], a: 1,
        why: '縮小は直近 300 s で最も高い推奨値を使うので、一瞬の落ち込みで、すぐにまた必要になる Pod を消しません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> KumoCart は 20:00 に TV CM を流します。前回は <code>api</code> の HPA (min 2, max 10, 目標 60%) が 4 分遅れました。その夜に使う HPA を書き、20:00 の前にすることを 1 行で書いてください。',
      hint: '反応には数分かかるので、スパイクの前に下限を上げます。maxReplicas が想定負荷に十分か、Pod に CPU の requests があるかも確認します。',
      solution: [
        'apiVersion: autoscaling/v2',
        'kind: HorizontalPodAutoscaler',
        'metadata:',
        '  name: api',
        'spec:',
        '  scaleTargetRef:',
        '    apiVersion: apps/v1',
        '    kind: Deployment',
        '    name: api',
        '  minReplicas: 8          # pre-scaled at 19:30',
        '  maxReplicas: 24',
        '  metrics:',
        '  - type: Resource',
        '    resource:',
        '      name: cpu',
        '      target:',
        '        type: Utilization',
        '        averageUtilization: 60',
        '# 19:30: minReplicas を上げ、ノードの空きを確認',
        '# 21:30: minReplicas を 2 に戻す'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'image-scanning': {
    quiz: [
      { q: 'フル版 python:3.12 イメージのスキャンで 206 件、そのうち修正可能な CRITICAL / HIGH が 17 件見つかりました。ゲートはどうしますか?', o: ['大半が LOW なので合格にする', '修正可能な CRITICAL/HIGH があるのでビルドを失敗させる', '100 件を超えたときだけ失敗させる', 'イメージを push してチケットを作る'], a: 1,
        why: 'ゲートは修正のある CRITICAL と HIGH を数えます。17 > 0 なので、終了コード 1 でジョブが失敗します。' },
      { q: 'python:3.12-slim に変えると検出が 206 から 42 に減りました。なぜ効くのですか?', o: ['slim イメージはスキャナから検出を隠す', 'slim イメージは別のデータベースでスキャンされる', '入っている OS パッケージが少なく、検出の大半はアプリが使わないパッケージにあった', 'slim イメージは新しい Python のバージョンを使う'], a: 2,
        why: '検出はインストールされたパッケージから来ます。小さいベースならパッケージも少なく、ここではコードを変えずに 80% 減りました。' },
      { q: 'まだ修正版の無い OS ライブラリに HIGH の検出があります。良い方針は?', o: ['再確認日を付けて記録し、ゲートは修正の無い検出を除外する', '修正が出るまですべてのデプロイを止める', '動いているコンテナからライブラリを手で削除する', '深刻度を LOW に下げる'], a: 0,
        why: '誰も直せないもので永遠に止めると、チームはスキャナを回避するようになります。記録して、日付を決めて再確認します。' },
      { q: 'api:v43 ではなく api@sha256:4f1c… でデプロイするのはなぜですか?', o: ['ダイジェストの方がダウンロードが速い', 'Kubernetes ではタグが使えない', 'ダイジェストでイメージが小さくなる', 'ダイジェストはスキャンしたバイト列そのものを示す。タグは別の中身で push し直せる'], a: 3,
        why: 'ダイジェストはイメージのハッシュなので、本番ではスキャンに合格したものがそのまま動きます。タグは動かせるラベルにすぎません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> KumoCart の <code>web</code> イメージの CI 手順を書いてください。ビルドし、修正可能な CRITICAL / HIGH があれば失敗させ、SBOM を保存して push します。次に、固定したベースの上で非 root ユーザーとして動かす Dockerfile の行を書きます。',
      hint: 'スキャナの深刻度フィルタ、ignore-unfixed、終了コードを使います。Dockerfile では FROM を @sha256 で固定し、数値 ID の USER 行を加えます。',
      solution: [
        'IMG=registry.kumocart.example/web:v18',
        '$ docker build -t $IMG .',
        '$ trivy image --severity CRITICAL,HIGH \\',
        '    --ignore-unfixed --exit-code 1 $IMG',
        '$ trivy image --format cyclonedx -o sbom.json $IMG',
        '$ docker push $IMG',
        '# Dockerfile',
        '# FROM node:22-slim@sha256:<digest>',
        '# USER 10001'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
