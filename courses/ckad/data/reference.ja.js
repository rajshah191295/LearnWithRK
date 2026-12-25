/* Course facts, study roadmap and reference pages for the CKAD course. examInfo facts change: they come
   from the official Linux Foundation / CNCF pages listed in `sources` (checked 2026-12). Everything else is
   our own writing. People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "CKAD",
  "name": "認定 Kubernetes アプリケーション開発者（Certified Kubernetes Application Developer）",
  "level": "プロフェッショナル、実技（CNCF / The Linux Foundation）",
  "status": "現行の試験。カリキュラムは最近の Kubernetes マイナーバージョンに準拠（2026-12 確認）",
  "questions": "ライブの Kubernetes クラスターでコマンドラインを使って解く、約 15〜20 の実技タスク（多肢選択なし）。現在の問題数は公式ページで確認してください",
  "duration": "120 分",
  "durationNote": "ターミナルと、公式の Kubernetes と Helm のドキュメントだけを開けるブラウザーを備えたリモートデスクトップで、2 時間の実技を行います。",
  "scoring": "各タスクには配点があり、部分点もあります。合格ラインは 66%。この模擬試験では 100〜1,000 のスケールで推定し、660 が 66% に相当します。",
  "passingScore": 660,
  "price": "確認時点で 445 USD（無料の再受験 1 回と試験シミュレーター 2 セッションを含む）。現在の価格と特典は公式ページで確認してください",
  "languages": "英語。他の言語版は公式ページで確認してください",
  "delivery": "オンラインの遠隔監督試験（Web カメラ、静かな部屋、公的な身分証明書）。Linux Foundation のトレーニングポータルで枠を予約します",
  "validity": "2 年（現在の認定ポリシーは公式ページで確認してください）",
  "retake": "購入後 12 か月の受験資格期間内に無料の再受験 1 回",
  "officialUrl": "https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/",
  "domains": [
    { "n": 1, "title": "アプリケーションの設計とビルド", "weight": 20 },
    { "n": 2, "title": "アプリケーションのデプロイ", "weight": 20 },
    { "n": 3, "title": "アプリケーションの可観測性とメンテナンス", "weight": 15 },
    { "n": 4, "title": "アプリケーションの環境、設定、セキュリティ", "weight": 25 },
    { "n": 5, "title": "サービスとネットワーキング", "weight": 20 }
  ],
  "audience": "Kubernetes 上でクラウドネイティブなアプリケーションを設計、ビルド、構成、公開する開発者や DevOps エンジニア。前提条件はありませんが、Linux、コンテナ、YAML に慣れていることが望まれます。",
  "notes": [
    "これは独立した学習ガイドです。The Linux Foundation および Cloud Native Computing Foundation（CNCF）とは提携しておらず、承認や後援も受けていません。CKAD は The Linux Foundation の商標です。",
    "本番の試験は実技です。ライブクラスターで kubectl、YAML、helm、コンテナツールを使ってタスクを解きます。このコースのクイズと模擬試験は同じスキルを問うシナリオ形式の多肢選択で、各レッスンの練習タスクは自分のクラスター（kind、minikube、k3d）で実際に入力して取り組むためのものです。",
    "ドメインの比率は公式の CNCF カリキュラムに基づきます（20 / 20 / 15 / 25 / 20）。",
    "価格、タスク数、言語版、有効期間は時とともに変わります。予約の前に公式ページで確認してください。"
  ],
  "sources": [
    { "title": "CKAD 公式試験ページ（The Linux Foundation）", "url": "https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/" },
    { "title": "CNCF カリキュラムリポジトリ（CKAD カリキュラム PDF）", "url": "https://github.com/cncf/curriculum" },
    { "title": "Linux Foundation 認定ドキュメント（試験規則と FAQ）", "url": "https://docs.linuxfoundation.org/tc-docs/certification/lf-handbook2" },
    { "title": "CNCF：Certified Kubernetes Application Developer", "url": "https://www.cncf.io/training/certification/ckad/" }
  ],
  "examsIntro": "120 分ずつ、40 問と 48 問の時間制限付き模擬試験が 2 つあり、ドメインの配分は公式の比率に従います。本番の CKAD に多肢選択はなく、ライブクラスターでの約 15〜20 の実技タスクです。そのため、ここでの各問題はターミナルでのタスクとして書かれています（どの kubectl コマンドか、どの YAML の変更か、イベントやログが何を示し何で直るか）。スコアは 100〜1,000 のスケールで表示され、660 が公式の合格ライン 66% に相当します。準備のために、各レッスンの練習タスクも自分のクラスターで時間を計って実際に行いましょう。",
  "servicesTitle": "Kubernetes のオブジェクトとツールのチートシート"
};
/* Study plan shown on the Roadmap page. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "週", title: "準備とドメイン 1・アプリケーションの設計とビルド（20%）", hours: "6–8 h", items: [
    { id: "r1a", t: "kind、minikube、または k3d をインストールし、エイリアス `k=kubectl` と bash の補完を設定する", link: "#reference" },
    { id: "r1b", t: "イメージとワークロードリソース（タスク 1.1、1.2）", link: "#learn-d1", auto: "task:1.1,1.2" },
    { id: "r1c", t: "マルチコンテナ Pod とボリューム（タスク 1.3、1.4）", link: "#learn-d1", auto: "task:1.3,1.4" },
    { id: "r1d", t: "ドメイン 1 のクイズで 80% 以上を取る", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 2, label: "週", title: "ドメイン 2・アプリケーションのデプロイ（20%）", hours: "6 h", items: [
    { id: "r2a", t: "ローリングアップデートとデプロイ戦略（タスク 2.1、2.2）", link: "#learn-d2", auto: "task:2.1,2.2" },
    { id: "r2b", t: "Helm と Kustomize（タスク 2.3、2.4）", link: "#learn-d2", auto: "task:2.3,2.4" },
    { id: "r2c", t: "ドメイン 2 のクイズで 80% 以上を取る", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 3, label: "週", title: "ドメイン 3・可観測性とメンテナンス（15%）", hours: "5 h", items: [
    { id: "r3a", t: "API の非推奨化、プローブ、監視、ログ（タスク 3.1〜3.3）", link: "#learn-d3", auto: "task:3.1,3.2,3.3" },
    { id: "r3b", t: "デバッグ（タスク 3.4）：わざと Pod を壊して直す", link: "#learn-d3", auto: "task:3.4" },
    { id: "r3c", t: "ドメイン 3 のクイズで 80% 以上を取る", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 4, label: "週", title: "ドメイン 4・環境、設定、セキュリティ（25%）", hours: "8 h", items: [
    { id: "r4a", t: "CRD、RBAC、アドミッション、リソース（タスク 4.1〜4.3）", link: "#learn-d4", auto: "task:4.1,4.2,4.3" },
    { id: "r4b", t: "ConfigMap、Secret、ServiceAccount、securityContext（タスク 4.4〜4.6）", link: "#learn-d4", auto: "task:4.4,4.5,4.6" },
    { id: "r4c", t: "ドメイン 4 のクイズで 80% 以上を取る", link: "#quiz-d4", auto: "quiz:d4" }] },
  { n: 5, label: "週", title: "ドメイン 5・サービスとネットワーキング（20%）", hours: "6 h", items: [
    { id: "r5a", t: "Service とトラブルシューティング（タスク 5.1）", link: "#learn-d5", auto: "task:5.1" },
    { id: "r5b", t: "Ingress と NetworkPolicy（タスク 5.2、5.3）", link: "#learn-d5", auto: "task:5.2,5.3" },
    { id: "r5c", t: "ドメイン 5 のクイズで 80% 以上を取る", link: "#quiz-d5", auto: "quiz:d5" }] },
  { n: 6, label: "週", title: "模擬試験とスピード", hours: "8 h", items: [
    { id: "r6a", t: "模擬試験 1 を受ける（時間制限あり、メモなし）", link: "#exams", auto: "exam:exam1" },
    { id: "r6b", t: "間違えた内容で弱点克服クイズに取り組む", link: "#quiz-weak", auto: "quizany:weak" },
    { id: "r6c", t: "模擬試験 2 を受ける", link: "#exams", auto: "exam:exam2" },
    { id: "r6d", t: "各レッスンの練習タスクを、自分のクラスターでそれぞれ 6 分以内にやり直す", link: "#learn-d1" },
    { id: "r6e", t: "受験料に含まれる公式の試験シミュレーターのセッションを使う", link: "#reference" }] }
];
window.COURSE_DATA.resources = [
  { "category": "公式試験情報", "title": "CKAD 試験ページ（The Linux Foundation）", "url": "https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/", "why": "価格、予約、購入に含まれるもの、現在の試験の詳細。" },
  { "category": "公式試験情報", "title": "CNCF カリキュラムリポジトリ", "url": "https://github.com/cncf/curriculum", "why": "ドメインと比率を記した公式の CKAD カリキュラム。このコースはこれに沿っています。" },
  { "category": "公式試験情報", "title": "Linux Foundation 認定ハンドブック", "url": "https://docs.linuxfoundation.org/tc-docs/certification/lf-handbook2", "why": "試験規則、身分証明書と部屋の確認、再受験、採点。" },
  { "category": "Kubernetes ドキュメント", "title": "Kubernetes ドキュメント", "url": "https://kubernetes.io/docs/home/", "why": "試験中に開けるドキュメントです。どこに何があるかを覚えましょう。" },
  { "category": "Kubernetes ドキュメント", "title": "kubectl quick reference", "url": "https://kubernetes.io/docs/reference/kubectl/quick-reference/", "why": "エイリアス、補完、最もよく入力するコマンド。" },
  { "category": "Kubernetes ドキュメント", "title": "Kubernetes のタスク", "url": "https://kubernetes.io/docs/tasks/", "why": "試験中に YAML をコピーできる手順ページ。" },
  { "category": "ツール", "title": "Helm ドキュメント", "url": "https://helm.sh/docs/", "why": "チャートのインストール、アップグレード、ロールバック。" },
  { "category": "ツール", "title": "kind（Kubernetes in Docker）", "url": "https://kind.sigs.k8s.io/", "why": "すべてのレッスンのタスクを練習できる無料のローカルクラスター。" }
];
window.COURSE_DATA.services = [
  { "name": "kubectl generators", "what": "`kubectl run`、`create deployment|job|cronjob|configmap|secret|service|ingress|role|rolebinding|sa|quota` に `--dry-run=client -o yaml` を付ける。", "businessUse": "YAML を手で書く代わりに、数秒で正しいマニフェストを作る。", "pricing": "組み込み", "chooseWhen": "リソースを作成するあらゆるタスク。", "examAngle": "試験で最も大きな時間短縮になります。", "sources": [{ "title": "kubectl reference", "url": "https://kubernetes.io/docs/reference/kubectl/" }] },
  { "name": "Pod", "what": "ネットワークとボリュームを共有する 1 つ以上のコンテナ。実行の単位。", "businessUse": "コンテナイメージを実行します。", "pricing": "コア API（v1）", "chooseWhen": "1 回限りのテストやデバッグ。それ以外はコントローラーを使う。", "examAngle": "ほとんどのフィールドは変更できない：`kubectl replace --force -f` を使う。", "sources": [{ "title": "Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/" }] },
  { "name": "Deployment", "what": "ステートレスなアプリの ReplicaSet を管理する。ローリングアップデートとロールバック。", "businessUse": "Web フロントエンドと API。", "pricing": "apps/v1", "chooseWhen": "ステートレスでスケール可能なワークロード。", "examAngle": "`set image`、`rollout status|history|undo`、`scale`、maxSurge/maxUnavailable。", "sources": [{ "title": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }] },
  { "name": "StatefulSet / DaemonSet", "what": "Pod ごとの安定した識別子とストレージ / ノードごとに 1 つの Pod。", "businessUse": "データベースとキュー / ノードエージェント。", "pricing": "apps/v1", "chooseWhen": "専用の PVC を持つ順序付きの名前付き Pod / ノードごとのデーモン。", "examAngle": "`kubectl create daemonset` はない：Deployment のマニフェストを変換する。", "sources": [{ "title": "StatefulSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" }] },
  { "name": "Job / CronJob", "what": "完了まで実行する Pod / cron スケジュールでの Job。", "businessUse": "バッチの取り込み、レポート、後片付け。", "pricing": "batch/v1", "chooseWhen": "終わりのある処理。", "examAngle": "completions、parallelism、backoffLimit、concurrencyPolicy、`create job --from=cronjob/`。", "sources": [{ "title": "Job", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/job/" }] },
  { "name": "ConfigMap / Secret", "what": "設定と機密データをキーと値の組で。", "businessUse": "すべての環境で 1 つのイメージ。", "pricing": "v1", "chooseWhen": "環境変数や設定ファイル。", "examAngle": "env valueFrom、envFrom、ボリューム。Secret は base64 で、暗号化ではない。", "sources": [{ "title": "ConfigMap", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }] },
  { "name": "ServiceAccount + RBAC", "what": "Pod の身元と、権限のための Role とバインディング。", "businessUse": "アプリとユーザーに最小権限の API アクセスを。", "pricing": "v1 / rbac.authorization.k8s.io/v1", "chooseWhen": "Pod やユーザーが API を呼び出すとき。", "examAngle": "`kubectl auth can-i ... --as=system:serviceaccount:NS:NAME`。", "sources": [{ "title": "RBAC", "url": "https://kubernetes.io/docs/reference/access-authn-authz/rbac/" }] },
  { "name": "リクエスト、リミット、LimitRange、ResourceQuota", "what": "コンテナごとのリソースと名前空間ごとのガードレール。", "businessUse": "公平な共有とコスト管理。", "pricing": "v1", "chooseWhen": "すべての本番 Pod、すべての共有名前空間。", "examAngle": "OOMKilled とスロットリングの違い。クォータは Pod に値の設定を強制する。", "sources": [{ "title": "リソース管理", "url": "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" }] },
  { "name": "プローブ", "what": "kubelet が実行する liveness、readiness、startup のヘルスチェック。", "businessUse": "自己修復と安全なトラフィックのルーティング。", "pricing": "Pod の spec", "chooseWhen": "長時間動くすべてのコンテナ。", "examAngle": "liveness は再起動、readiness はエンドポイントから外す、startup は他を遅らせる。", "sources": [{ "title": "プローブの構成", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }] },
  { "name": "Service", "what": "選択された Pod の前に置く、安定した仮想 IP と DNS 名。", "businessUse": "サービスディスカバリーと負荷分散。", "pricing": "v1", "chooseWhen": "他の Pod やユーザーが到達する必要があるもの全般。", "examAngle": "port、targetPort、nodePort の違い。エンドポイントが空 = セレクターか readiness。", "sources": [{ "title": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }] },
  { "name": "Ingress", "what": "コントローラーが提供する、ホストとパスによる Service への HTTP(S) ルーティング。", "businessUse": "多くの Web アプリへの 1 つの入口。", "pricing": "networking.k8s.io/v1", "chooseWhen": "外部からの HTTP トラフィック。", "examAngle": "ingressClassName、pathType Prefix/Exact、TLS Secret、`kubectl create ingress --rule`。", "sources": [{ "title": "Ingress", "url": "https://kubernetes.io/docs/concepts/services-networking/ingress/" }] },
  { "name": "NetworkPolicy", "what": "Pod の受信と送信のトラフィックに対する許可リストのルール。", "businessUse": "アプリ間のゼロトラストなセグメント化。", "pricing": "networking.k8s.io/v1", "chooseWhen": "誰が誰と通信できるかを制限する。", "examAngle": "デフォルト拒否、セレクターの AND と OR、ポート 53 の DNS を許可。", "sources": [{ "title": "ネットワークポリシー", "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/" }] },
  { "name": "Helm と Kustomize", "what": "チャートのパッケージマネージャー / kubectl に組み込まれたテンプレート不要のオーバーレイ。", "businessUse": "再現可能なインストールと環境ごとの設定。", "pricing": "オープンソース", "chooseWhen": "サードパーティのアプリのインストール / 自分のマニフェストの環境別調整。", "examAngle": "`helm install|upgrade|rollback -n`、`kubectl apply -k`。", "sources": [{ "title": "Helm ドキュメント", "url": "https://helm.sh/docs/" }] }
];
window.COURSE_DATA.glossary = [
  { "term": "Pod", "def": "デプロイ可能な最小の単位。ネットワークとストレージを共有する 1 つ以上のコンテナ。", "domain": 1 },
  { "term": "コンテナイメージ", "def": "コンテナの実行元となる、パッケージ化されたレイヤー構造のファイルシステムとメタデータ。", "domain": 1 },
  { "term": "Dockerfile", "def": "イメージのビルドに使うビルド命令（FROM、RUN、COPY、CMD…）を書いたテキストファイル。", "domain": 1 },
  { "term": "Deployment", "def": "ローリングアップデートとロールバックを備えた、ステートレスな Pod のためのコントローラー。", "domain": 2 },
  { "term": "ReplicaSet", "def": "同一の Pod を決まった数だけ動かし続けます。Deployment によって作られます。", "domain": 1 },
  { "term": "StatefulSet", "def": "Pod に安定した名前、順序どおりのロールアウト、専用ストレージを与えるコントローラー。", "domain": 1 },
  { "term": "DaemonSet", "def": "条件に合うすべてのノードで Pod を 1 つずつ実行します。", "domain": 1 },
  { "term": "Job", "def": "指定した数が正常に完了するまで Pod を実行します。", "domain": 1 },
  { "term": "CronJob", "def": "cron スケジュールに従って Job を作成します。", "domain": 1 },
  { "term": "init コンテナ", "def": "アプリのコンテナが起動する前に完了まで実行されます。", "domain": 1 },
  { "term": "サイドカーコンテナ", "def": "Pod の生存期間中、メインのコンテナの横で動く補助コンテナ。", "domain": 1 },
  { "term": "ボリューム", "def": "何らかのストレージに裏付けられた、Pod 内のコンテナが使えるディレクトリ。", "domain": 1 },
  { "term": "PersistentVolumeClaim", "def": "PersistentVolume にバインドされる、名前空間に属するストレージの要求。", "domain": 1 },
  { "term": "StorageClass", "def": "PersistentVolume を動的にプロビジョニングする方法を記述します。", "domain": 1 },
  { "term": "ローリングアップデート", "def": "アプリを利用可能なまま、Pod を段階的に新しいバージョンに置き換えること。", "domain": 2 },
  { "term": "ロールバック", "def": "kubectl rollout undo で Deployment を以前のリビジョンに戻すこと。", "domain": 2 },
  { "term": "ブルー/グリーン", "def": "通常は Service のセレクターで、すべてのトラフィックを旧バージョンから新バージョンへ一度に切り替えること。", "domain": 2 },
  { "term": "カナリア", "def": "全面展開の前に、トラフィックのわずかな割合を新しいバージョンに送ること。", "domain": 2 },
  { "term": "Helm チャート", "def": "テンプレート化された Kubernetes マニフェストとデフォルト値のパッケージ。", "domain": 2 },
  { "term": "Helm リリース", "def": "名前空間にインストールされた、リビジョン履歴を持つチャートのインスタンス。", "domain": 2 },
  { "term": "Kustomize", "def": "ベース、オーバーレイ、パッチで YAML をカスタマイズする、テンプレート不要の方法（kubectl apply -k）。", "domain": 2 },
  { "term": "非推奨の API", "def": "まだ動作するものの、後のリリースで削除される API バージョン。", "domain": 3 },
  { "term": "liveness プローブ", "def": "失敗するとコンテナが再起動されるヘルスチェック。", "domain": 3 },
  { "term": "readiness プローブ", "def": "失敗すると Pod が Service のエンドポイントから外されるチェック。", "domain": 3 },
  { "term": "startup プローブ", "def": "起動の遅いアプリが起動するまで liveness と readiness を止めておくチェック。", "domain": 3 },
  { "term": "metrics-server", "def": "kubectl top やオートスケーリングに CPU とメモリのメトリクスを提供するアドオン。", "domain": 3 },
  { "term": "CrashLoopBackOff", "def": "コンテナが終了を繰り返し、kubelet が再起動の間隔を延ばして待つ状態。", "domain": 3 },
  { "term": "エフェメラルコンテナ", "def": "kubectl debug で動作中の Pod に追加する一時的なデバッグ用コンテナ。", "domain": 3 },
  { "term": "CustomResourceDefinition", "def": "Kubernetes API に新しいリソースの種類を追加します。", "domain": 4 },
  { "term": "Operator", "def": "カスタムリソースを通じてアプリケーションを管理するコントローラー。", "domain": 4 },
  { "term": "RBAC", "def": "Role、ClusterRole、バインディングを使ったロールベースのアクセス制御。", "domain": 4 },
  { "term": "アドミッションコントローラー", "def": "認可の後、保存の前に API リクエストを確認または変更します。", "domain": 4 },
  { "term": "ResourceQuota", "def": "名前空間でのリソース使用量の合計とオブジェクト数を制限します。", "domain": 4 },
  { "term": "LimitRange", "def": "名前空間でのコンテナリソースのデフォルト、最小、最大を設定します。", "domain": 4 },
  { "term": "ConfigMap", "def": "機密でない設定をキーと値の組で保存します。", "domain": 4 },
  { "term": "Secret", "def": "機密データを base64 エンコードで保存します。RBAC と保存時の暗号化で保護しましょう。", "domain": 4 },
  { "term": "ServiceAccount", "def": "Pod で動くプロセスのための、名前空間に属する身元。", "domain": 4 },
  { "term": "SecurityContext", "def": "ユーザー、グループ、権限、ファイルシステムへのアクセスに関する Pod やコンテナの設定。", "domain": 4 },
  { "term": "Service", "def": "選択された Pod へ負荷分散する、安定した仮想 IP と DNS 名。", "domain": 5 },
  { "term": "ClusterIP", "def": "デフォルトの Service の種類で、クラスター内からのみ到達可能。", "domain": 5 },
  { "term": "NodePort", "def": "すべてのノードで同じポート（デフォルトは 30000〜32767）を開く Service の種類。", "domain": 5 },
  { "term": "EndpointSlice", "def": "Service の背後にある Ready な Pod のアドレスを列挙します。", "domain": 5 },
  { "term": "Ingress", "def": "クラスター外から Service への HTTP(S) ルーティングルール。", "domain": 5 },
  { "term": "Ingress コントローラー", "def": "Ingress のルールを実装するプロキシで、ingressClassName で選ばれます。", "domain": 5 },
  { "term": "NetworkPolicy", "def": "選択された Pod との間のトラフィックに対する許可リストのルール。", "domain": 5 },
  { "term": "CNI プラグイン", "def": "Pod に IP を与え、対応していれば NetworkPolicy を強制するネットワークプラグイン。", "domain": 5 }
];
