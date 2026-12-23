/* DevOps track — cheat sheet + mini project for all four levels (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'デリバリーパイプライン',
      rows: [
        ['CI', 'すべてのプッシュが自動でビルドされテストされる。必須チェックが赤ならマージできない'],
        ['CD', 'テスト済みの同じ成果物をステージング → 承認 → 本番へと昇格させる。環境ごとに再ビルドしない'],
        ['ワークフロー', '<code>on:</code> がトリガー、<code>jobs:</code> は <code>needs:</code> でつながない限り並列に実行される'],
        ['クリティカルパス', '依存し合うジョブの最長のつながり = 経過時間。速くするのはその上のステップだけ'],
        ['キャッシュ', 'ロックファイルのハッシュをキーにする：<code>hashFiles(\'*-lock.json\')</code>。ミスしたら一度だけ再インストール'],
        ['テストのシャーディング', 'スイートを N 台のランナーに分割する（<code>matrix</code>）。経過時間は減り、ランナー分数は少し増える']
      ]
    },
    {
      h: 'コンテナと Kubernetes',
      rows: [
        ['イメージのレイヤー', 'Dockerfile の各命令はキャッシュされるレイヤー。変更するとそのレイヤーと以降のすべてが再ビルドされるので、コードは最後にコピーする'],
        ['ポートマッピング', '<code>docker run -p 8080:80</code>：ホストのポート 8080 → コンテナのポート 80'],
        ['望ましい状態', '宣言する（<code>replicas: 3</code>）と、コントローラーが現実をそれに合わせて直し続ける'],
        ['Service', '一致するラベルを持つすべての Pod へ負荷分散する、1 つの安定したアドレス'],
        ['HPA', '<code>desired = ceil(current × metric / target)</code>、min/max の範囲に収める。CPU の <code>requests</code> が必要'],
        ['Cluster autoscaler', 'Pod が Pending になるとノードを追加し、後でアイドルのノードを削除する'],
        ['OOMKilled', 'コンテナがリミットより多くのメモリを使った。測定したピークより上にリミットを設定する']
      ]
    },
    {
      h: '設定、インフラ、シークレット',
      rows: [
        ['Terraform', '<code>plan</code> はコードとステートの差分を示し、<code>apply</code> で実体化する。ステートは実際の ID を記録する'],
        ['ドリフト', 'コードの外で現実が変わった状態。次の plan（または GitOps の selfHeal）で元に戻る'],
        ['Helm', '1 つのチャートと環境ごとの values。後のレイヤーが優先（<code>--set</code> が最後）。<code>helm rollback</code> でリビジョン単位に戻す'],
        ['GitOps', 'Git が信頼できる唯一の情報源。クラスター内のエージェントがプルして同期する。ロールバック = <code>git revert</code>'],
        ['シークレットストア', 'ID を渡し、短期間のリースを受け取り、すべての読み取りを監査し、即座に失効できる。シークレットは決して git に置かない']
      ]
    },
    {
      h: '安全なリリース',
      rows: [
        ['ブルーグリーン', 'v1 の隣で v2 を動かし、スモークテストしてからルーターを切り替える。切り戻せば数秒でロールバック'],
        ['共有データベース', 'スキーマ変更は旧バージョンと新バージョンの両方で同時に動く必要がある'],
        ['フィーチャーフラグ', '無効のままデプロイし、設定でリリースする。% 展開には安定したハッシュバケット。キルスイッチを用意し、古いフラグは削除する'],
        ['トラフィックの移行', 'エラーを見ながら 10% → 50% → 100% と移す。完了するまで旧経路を動かしておく'],
        ['移行の順序', 'ステートレスでリスクの低いものから、重要な経路は後で、ステートフルなものは最後（または移さない）']
      ]
    },
    {
      h: 'オブザーバビリティと信頼性',
      rows: [
        ['信号', 'メトリクスは<b>いつ</b>、ログは<b>何が</b>、トレースは<b>どこで</b>を教える'],
        ['トレースコンテキスト', '<code>traceparent</code> ヘッダーがトレース ID + 親スパンを運ぶ。すべてのログ行に ID を入れる'],
        ['SLI / SLO', '良いイベント ÷ 有効なイベント。期間内の目標、例：30 日間で 99.9%'],
        ['エラーバジェット', '(1 − SLO) × 有効なイベント。12 M の 99.9% なら 12,000 件の失敗 ≈ 43 分の停止'],
        ['バーンレート', 'エラー率 ÷ (1 − SLO)。1 時間で 14.4×（バジェットの 2%）なら呼び出し、3 日間で 1× ならチケット'],
        ['カオス実験', '定常状態 → 仮説 → 自動中止付きの小さな影響範囲 → 修正 → 再実行'],
        ['レジリエンス', 'タイムアウト、バックオフ付きのリトライ、フォールバック付きのサーキットブレーカー']
      ]
    },
    {
      h: 'インシデント',
      rows: [
        ['最初の動き', '応答し、インシデントを起票し、顧客への影響で重大度を決める'],
        ['ロール', 'インシデントリードが判断し、ops が修正し、comms がステータスページを更新する'],
        ['まず緩和', '根本原因を探す前にロールバックするかオフにする'],
        ['MTTA / MTTR', 'アラート → 応答 / アラート → 解決'],
        ['ポストモーテム', 'ブレームレス。タイムライン、原因、担当者と期限付きのアクションアイテム']
      ]
    }
  ],
  project: {
    title: '小さなサービスを DevOps のやり方で出荷する',
    intro: '小さな Web サービスを、本物のパイプライン、安全なリリース、SLO を備えた形で、ノート PC からクラスターまで持っていきます。すべてローカルで動きます：Docker、kind や minikube などのローカル Kubernetes クラスター、無料の CI ランナー。小さなアプリなら何でもかまいません。<code>/health</code> エンドポイントを持つ「hello」HTTP サーバーで十分です。',
    steps: [
      '<b>コンテナ化。</b>依存関係のファイルを先にコピーしてインストールし、その後にコードをコピーする Dockerfile を書きます。ソースファイルを 1 つ変えて再ビルドし、最後のレイヤーだけが再実行されることを確認します。',
      '<b>パイプライン。</b>CI ワークフローを追加します：lint とテストを並列ジョブにし、ロックファイルをキーにした依存関係のキャッシュを使い、両方を <code>needs</code> に指定した build ジョブでコミット SHA をタグにしたイメージを 1 つ作ります。',
      '<b>デプロイ。</b>Deployment（3 レプリカ、CPU とメモリの requests と limits、<code>/health</code> への readiness プローブ）と Service を書きます。適用し、Pod を 1 つ削除して、戻ってくるのを確認します。',
      '<b>環境ごとの設定。</b>マニフェストを <code>values-dev.yaml</code> と <code>values-prod.yaml</code>（レプリカ数とメモリが異なる）を持つ Helm チャートにします。アップグレードしてから <code>helm rollback</code> します。',
      '<b>オートスケール。</b>CPU 目標 60% の HPA を追加します。サービスに負荷をかけ、レプリカ数の推移を記録します。',
      '<b>安全なリリース。</b>新しい機能を、割合での展開とキルスイッチを備えたフラグの裏に置きます。10% → 50% → 100% と引き上げます。',
      '<b>SLO とアラート。</b>成功したリクエストと全リクエストを数えます。SLO を選び、エラーバジェットを計算し、直近 1 時間で 14.4× のときに「呼び出す」（表示する）バーンレートのチェックを書きます。',
      '<b>ゲームデー。</b>障害を注入し（Pod を削除する、依存先に遅延を加える）、短いランブックに従い、アクションアイテムを 2 つ含む 1 ページのブレームレスなポストモーテムを書きます。'
    ],
    starter: [
      '# .github/workflows/ci.yml — starter (fill in the TODOs)',
      'on: [push]',
      'jobs:',
      '  lint:',
      '    runs-on: ubuntu-latest',
      '    steps:',
      '      - uses: actions/checkout@v4',
      '      - uses: actions/cache@v4',
      '        with:',
      '          path: ~/.npm',
      "          key: ${{ hashFiles('*-lock.json') }}",
      '      - run: npm ci --prefer-offline',
      '      - run: npm run lint',
      '  test:',
      '    runs-on: ubuntu-latest',
      '    # TODO: shard with a matrix once the suite takes more than a few minutes',
      '    steps:',
      '      - uses: actions/checkout@v4',
      '      - run: npm ci',
      '      - run: npm test',
      '  build:',
      '    needs: [lint, test]',
      '    runs-on: ubuntu-latest',
      '    steps:',
      '      - uses: actions/checkout@v4',
      '      - run: docker build -t web:${{ github.sha }} .',
      '      # TODO: push the image, then deploy the same tag to every environment',
      '---',
      '# k8s/web.yaml — starter Deployment',
      'apiVersion: apps/v1',
      'kind: Deployment',
      'metadata: { name: web }',
      'spec:',
      '  replicas: 3',
      '  selector: { matchLabels: { app: web } }',
      '  template:',
      '    metadata: { labels: { app: web } }',
      '    spec:',
      '      containers:',
      '        - name: web',
      '          image: web:dev           # TODO: the SHA tag from CI',
      '          ports: [{ containerPort: 8080 }]',
      '          resources:',
      '            requests: { cpu: 100m, memory: 128Mi }',
      '            limits: { memory: 256Mi }   # TODO: set from measured peak',
      '          readinessProbe:',
      '            httpGet: { path: /health, port: 8080 }'
    ].join('\n'),
    lang: 'yaml',
    stretch: [
      '<b>GitOps：</b>マニフェストを専用のリポジトリに置き、クラスター内のエージェントに同期させます。レプリカ数はプルリクエスト経由でのみ変更し、手動の <code>kubectl scale</code> を selfHeal が元に戻すのを確認します。',
      '<b>シークレット：</b>データベースのパスワードをリポジトリからシークレットストアに移し、アプリには短期間だけ有効な認証情報を渡します。',
      '<b>トレーシング：</b>2 つのサービス間で <code>traceparent</code> ヘッダーを渡し、すべてのログ行にトレース ID を入れ、両方をまたいで 1 つのリクエストを見つけます。',
      '<b>パイプラインの予算：</b>1 週間、すべての実行のパイプライン時間を記録します。目標（例：10 分未満）を決め、達成するまでクリティカルパスを短くします。'
    ]
  }
};
