/* DevOps track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (scenes.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ci-cd': {
    quiz: [
      {
        q: '実行 #41 で、<code>npm test</code> は <b>47 件成功、1 件失敗</b>と報告します。<code>npm run build</code> のステップはどうなりますか？',
        o: [
          'そのまま実行され、成果物が用意される',
          'スキップされる。失敗したステップがジョブを止める',
          'ステージングサーバーでのみ実行される',
          'レビュアーの承認を待つ'
        ],
        a: 1,
        why: 'ジョブ内のステップは順に実行され、最初の失敗でジョブが終わります。以降のステップはスキップと表示され、赤いチェックがマージをブロックします。'
      },
      {
        q: 'ステージングと本番のジョブが、<code>npm run build</code> を再実行せずに <code>web-dist</code> 成果物を<b>ダウンロード</b>するのはなぜですか？',
        o: [
          'CI でファイルを読む方法はダウンロードしかないから',
          '2 回ビルドするとディスクを使いすぎるから',
          'テストに合格したまさにそのファイルをデプロイするため',
          '本番サーバーでは npm を実行できないから'
        ],
        a: 2,
        why: '「一度ビルドして、何度もデプロイする」。再ビルドすると異なるバージョンの依存関係を取り込むかもしれず、本番に届くものがテストしたものと違ってしまう可能性があります。'
      },
      {
        q: 'レッスンのパイプラインで、<code>environment: production  # approval</code> は何をしますか？',
        o: [
          'レビュアーが承認するまで本番のジョブが待機する',
          '<code>NODE_ENV</code> 変数を設定するだけ',
          'プルリクエストのたびに本番へ直接デプロイする',
          'より速いランナーでジョブを実行する'
        ],
        a: 0,
        why: '保護された環境はゲートを追加します。ステージングは main が成功すると自動でデプロイされ、本番は人の承認まで一時停止します。'
      },
      {
        q: 'ワークフローのどの部分が、<code>staging</code> ジョブをプルリクエストではなく <code>main</code> へのプッシュの後にだけ実行させていますか？',
        o: [
          '<code>needs: build</code>',
          '<code>runs-on: ubuntu-latest</code>',
          '<code>on:</code> の下の <code>pull_request:</code>',
          "<code>if: github.ref == 'refs/heads/main'</code>"
        ],
        a: 3,
        why: '<code>needs</code> は順序（build の後）を決めますが、ジョブを実行するかどうかは <code>if</code> の条件が決めます。プルリクエストの実行では ref が main ではないので、デプロイのジョブはスキップされます。'
      }
    ],
    tryit: {
      task: 'レッスンのワークフローを変更してください：<code>build</code> の後に <code>npm run e2e</code> を実行する <code>e2e</code> ジョブを追加し（先に <code>web-dist</code> 成果物をダウンロード）、<code>staging</code> が <code>build</code> と <code>e2e</code> の<b>両方</b>を待つようにします。また、build ジョブで npm のダウンロードをキャッシュして速くします。',
      hint: '<code>needs</code> はリストを受け付けます：<code>needs: [build, e2e]</code>。<code>actions/setup-node</code> には <code>cache: npm</code> オプションがあります。',
      solution: [
        'jobs:',
        '  build:',
        '    runs-on: ubuntu-latest',
        '    steps:',
        '      - uses: actions/checkout@v4',
        '      - uses: actions/setup-node@v4',
        '        with: { node-version: 20, cache: npm }',
        '      - run: npm ci',
        '      - run: npm run lint',
        '      - run: npm test',
        '      - run: npm run build',
        '      - uses: actions/upload-artifact@v4',
        '        with: { name: web-dist, path: dist/ }',
        '',
        '  e2e:',
        '    needs: build',
        '    runs-on: ubuntu-latest',
        '    steps:',
        '      - uses: actions/checkout@v4',
        '      - uses: actions/download-artifact@v4',
        '        with: { name: web-dist, path: dist/ }',
        '      - run: npm ci',
        '      - run: npm run e2e',
        '',
        '  staging:',
        '    needs: [build, e2e]',
        "    if: github.ref == 'refs/heads/main'",
        '    runs-on: ubuntu-latest',
        '    environment: staging',
        '    steps:',
        '      - uses: actions/download-artifact@v4',
        '        with: { name: web-dist }',
        '      - run: ./deploy.sh staging'
      ].join('\n'),
      lang: 'yaml'
    }
  },

  'docker': {
    quiz: [
      {
        q: 'コンテナと仮想マシンの主な違いは何ですか？',
        o: [
          'コンテナは Linux のシェルスクリプトしか実行できない',
          'コンテナはホストのカーネルを共有し、VM はハイパーバイザー上で独自の完全なゲスト OS を動かす',
          'VM のほうが常に速く起動する',
          'コンテナにはハイパーバイザーが必要で、VM には不要'
        ],
        a: 1,
        why: 'ゲスト OS がないので、コンテナイメージはギガバイトではなくメガバイト単位で、数秒で起動します。その代わり、分離は VM より弱くなります。'
      },
      {
        q: 'Dockerfile が <code>COPY . .</code> の<b>前に</b> <code>package*.json</code> をコピーして <code>npm ci</code> を実行するのはなぜですか？',
        o: [
          'ソースファイルがあると npm が実行を拒否するから',
          '最終的なイメージが小さくなるから',
          'Dockerfile の構文で必須だから',
          'アプリのコードを編集しても無効になるのは最後のレイヤーだけになり、時間のかかるインストールのステップはキャッシュから使われるから'
        ],
        a: 3,
        why: '変更はそのレイヤーと以降のすべてのレイヤーを無効にします。依存関係はめったに変わらず、コードはよく変わります。だからコードを最後に置き、再ビルドは 35 秒ではなく約 1 秒で済みます。'
      },
      {
        q: 'レッスンの Dockerfile で、イメージにレイヤーを<b>追加しない</b>命令はどれですか？',
        o: [
          '<code>EXPOSE 80</code> と <code>CMD ["node", "server.js"]</code>',
          '<code>FROM</code> と <code>WORKDIR</code>',
          '<code>RUN npm ci --omit=dev</code>',
          '<code>COPY . .</code>'
        ],
        a: 0,
        why: '<code>EXPOSE</code> と <code>CMD</code> はメタデータ（文書化されたポートとデフォルトのコマンド）を設定するだけです。<code>COPY</code> や <code>RUN</code> のようにファイルを変える命令がレイヤーを作ります。'
      },
      {
        q: '<code>docker run -d -p 8080:80 web:1.0</code> の後、ホストからアプリにアクセスするにはどうしますか？',
        o: [
          '<code>curl localhost:80</code>',
          '<code>curl web:1.0</code>',
          '<code>curl localhost:8080</code>。ホストのポート 8080 がコンテナ内のポート 80 に転送される',
          'できない。コンテナにはネットワークがない'
        ],
        a: 2,
        why: 'マッピングは <code>host:container</code> です。アプリは自分のネットワーク名前空間の中で 80 を待ち受け、Docker がホストの 8080 をそこへ転送します。'
      }
    ],
    tryit: {
      task: 'この Dockerfile は、コードを変えるたびにすべての依存関係を再インストールし、開発ツールまで含めて出荷します：<br><code>FROM node:20-alpine / WORKDIR /app / COPY . . / RUN npm install / CMD ["node","server.js"]</code><br>コードを編集してもキャッシュされたインストールのレイヤーが再利用され、本番用の依存関係だけがインストールされ、アプリが root で実行されないように書き直してください。<code>.dockerignore</code> も追加します。',
      hint: '先にパッケージファイルをコピーし、次に <code>RUN npm ci --omit=dev</code>、その後に残りをコピーします。<code>node</code> イメージには <code>node</code> というユーザーが含まれています。<code>node_modules</code> と <code>.git</code> を無視して、ビルドに送られないようにします。',
      solution: [
        'FROM node:20-alpine',
        'WORKDIR /app',
        'COPY package*.json ./',
        'RUN npm ci --omit=dev',
        'COPY . .',
        'USER node',
        'EXPOSE 80',
        'CMD ["node", "server.js"]',
        '',
        '# .dockerignore',
        '# node_modules',
        '# .git',
        '# *.log',
        '# .env'
      ].join('\n'),
      lang: 'dockerfile'
    }
  },

  'kubernetes': {
    quiz: [
      {
        q: '<code>kubectl apply -f web.yaml</code> の後、Kubernetes は etcd に何を保存しますか？',
        o: [
          'コンテナイメージそのもの',
          '実行するシェルコマンドのリスト',
          'すべての Pod のログ',
          '望ましい状態：3 レプリカを持つ web という名前の Deployment'
        ],
        a: 3,
        why: 'API サーバーは宣言されたオブジェクトを etcd に保存します。その後、コントローラー、スケジューラー、kubelet が現実をそれに合わせるよう働きます。'
      },
      {
        q: 'Pod <b>web-b2</b> が停止し、3 つのうち 2 つの Pod しか動いていません。次に何が起きますか？',
        o: [
          'コントローラーが 2 ≠ 3 に気づき、代わりの Pod を作成する',
          '誰かが再び <code>kubectl apply</code> を実行するまで何も起きない',
          'Service がトラフィックを一切送らなくなる',
          'Deployment 全体が再起動する'
        ],
        a: 0,
        why: 'これがリコンサイルループです：望ましい状態と実際の状態を比べ、その差に対応します。Kubernetes が自己修復と呼ばれるのはこのためです。'
      },
      {
        q: '<code>web</code> Service は、どの Pod にトラフィックを送るかをどうやって知りますか？',
        o: [
          'Pod の IP アドレスの固定リストを使う',
          'ラベルセレクターで：<code>app: web</code> のラベルを持つ準備完了のすべての Pod',
          'クラスター内のすべての Pod にトラフィックを送る',
          'Pod の名前 web-a1、web-b2 … で'
        ],
        a: 1,
        why: 'Pod は新しい IP で生まれては消えます。セレクターはラベルで照合するので、代わりの Pod は自動的に Service に加わります。'
      },
      {
        q: 'マニフェストで、<code>spec.selector.matchLabels</code> が <code>template.metadata.labels</code> と一致しなければならないのはなぜですか？',
        o: [
          '一致する必要はない。値はコメントにすぎない',
          'ラベルが Pod を動かすノードを決めるから',
          'Deployment はそのラベルで自分の Pod を見つけて数えるから',
          'コンテナのポートを設定するから'
        ],
        a: 2,
        why: 'Deployment は、セレクターに一致する Pod を所有します。テンプレートのラベルが一致しなければ Pod を数えることができないので、API サーバーはそのようなマニフェストを拒否します。'
      }
    ],
    tryit: {
      task: '<code>web.yaml</code> を変更して、Deployment が <code>web:1.1</code> を <b>5</b> レプリカで動かし、各コンテナがポート 80 の <code>GET /health</code> への <b>readiness プローブ</b>と、CPU 100m・メモリ 128Mi のリソースリクエストを持つようにしてください。次に、それを適用してロールアウトの完了を待つコマンドを書きます。',
      hint: 'プローブとリソースは <code>spec.template.spec.containers[0]</code> のコンテナの下に書きます。<code>kubectl rollout status deployment/web</code> は新しい Pod がすべて準備完了になるまで待ちます。',
      solution: [
        'apiVersion: apps/v1',
        'kind: Deployment',
        'metadata:',
        '  name: web',
        'spec:',
        '  replicas: 5',
        '  selector:',
        '    matchLabels:',
        '      app: web',
        '  template:',
        '    metadata:',
        '      labels:',
        '        app: web',
        '    spec:',
        '      containers:',
        '        - name: web',
        '          image: web:1.1',
        '          ports:',
        '            - containerPort: 80',
        '          readinessProbe:',
        '            httpGet: { path: /health, port: 80 }',
        '            periodSeconds: 5',
        '          resources:',
        '            requests: { cpu: 100m, memory: 128Mi }',
        '',
        '# $ kubectl apply -f web.yaml',
        '# $ kubectl rollout status deployment/web',
        '# $ kubectl get pods -l app=web'
      ].join('\n'),
      lang: 'yaml'
    }
  },

  'infrastructure-as-code': {
    quiz: [
      {
        q: '<code>terraform plan</code> は何をしますか？',
        o: [
          'リソースをすぐに作成する',
          'コードをステート（と実際のインフラ）と比べ、変更を加えずに変更点を表示する',
          'ステートファイルを削除する',
          '最新の AMI をダウンロードする'
        ],
        a: 1,
        why: '<code>plan</code> はプレビューです。何かを変えるのは <code>apply</code> だけで、レビュー済みの plan が示したとおりのことを行います。'
      },
      {
        q: '<code>count = 2</code> を <code>3</code> に、<code>t3.small</code> を <code>t3.medium</code> に変え、bucket のブロックを削除します。plan はどう表示しますか？',
        o: [
          '3 to add, 0 to change, 0 to destroy',
          '1 to add, 0 to change, 1 to destroy',
          '0 to add, 3 to change, 1 to destroy',
          '1 to add, 2 to change, 1 to destroy'
        ],
        a: 3,
        why: '新しいサーバーが 1 つ（web[2]）、既存のサーバー 2 つがその場でサイズ変更（web[0]、web[1]）、そして bucket はコードにもうないので削除されます。'
      },
      {
        q: 'Terraform が<b>ステートファイル</b>を保持するのはなぜですか？',
        o: [
          'コード内の各リソースに、どの実際のリソース（例：<code>i-0a1b2c3d</code>）が対応するかを覚えておくため',
          'クラウドのパスワードを保存するため',
          'プロバイダーのダウンロードをキャッシュするため',
          '人が読むためのログにすぎない'
        ],
        a: 0,
        why: 'ステートがなければ、Terraform は「web[2] を作成する」と「web[2] はもう存在する」を区別できません。チームはステートを共有され、ロックされたリモートバックエンドに置きます。'
      },
      {
        q: '誰かがクラウドコンソールで <b>web[1]</b> を <code>t3.large</code> にサイズ変更しました。次の <code>terraform plan</code> は何を表示しますか？',
        o: [
          '何も表示しない。Terraform はコードしか読まない',
          'コードを自動で t3.large に更新する',
          'web[1] のドリフトと、コードのとおり t3.medium に戻す変更',
          'すべてのサーバーを削除して作り直す'
        ],
        a: 2,
        why: 'plan は実際のインフラを再取得し、それがコードとステートに一致しなくなったことに気づいて、宣言された値に戻すことを提案します。コードが信頼できる唯一の情報源です。'
      }
    ],
    tryit: {
      task: 'レッスンの <code>main.tf</code> を再利用できるようにしてください：インスタンス数とタイプを<b>変数</b>にし（デフォルトは 2 と <code>t3.small</code>）、環境名を含む <code>tags</code> ブロックと、インスタンス ID を一覧する <b>output</b> を追加します。4 × <code>t3.medium</code> で本番用に plan を実行する方法を示します。',
      hint: '<code>variable "web_count" { default = 2 }</code> を宣言し、<code>var.web_count</code> として参照します。スプラット式 <code>aws_instance.web[*].id</code> ですべての ID を一覧できます。',
      solution: [
        'variable "web_count" {',
        '  type    = number',
        '  default = 2',
        '}',
        '',
        'variable "web_type" {',
        '  type    = string',
        '  default = "t3.small"',
        '}',
        '',
        'variable "env" {',
        '  type    = string',
        '  default = "dev"',
        '}',
        '',
        'resource "aws_instance" "web" {',
        '  count         = var.web_count',
        '  ami           = "ami-0abc1234"',
        '  instance_type = var.web_type',
        '  tags = {',
        '    Name = "web-${count.index}"',
        '    Env  = var.env',
        '  }',
        '}',
        '',
        'output "web_ids" {',
        '  value = aws_instance.web[*].id',
        '}',
        '',
        '# $ terraform plan -var env=prod -var web_count=4 -var web_type=t3.medium'
      ].join('\n'),
      lang: 'hcl'
    }
  },

  'blue-green': {
    quiz: [
      {
        q: 'green（v2）はデプロイ済みでスモークテストにも合格していますが、まだ切り替えていません。green が受けるユーザートラフィックはどれだけですか？',
        o: ['なし（0%）', '半分', 'カナリアとして 10%', 'すべて'],
        a: 0,
        why: 'green は blue の隣で、ユーザートラフィックなしで動きます。スモークテストは直接 green に届くので、誰かが使う前に本番環境で v2 を確認できます。'
      },
      {
        q: 'v2 にバグがあり、リクエストの 4% が失敗します。レッスンではどうロールバックしますか？',
        o: [
          'git から v1 を再ビルドしてデプロイする',
          'データベースのバックアップを復元する',
          'Service のセレクターを <code>color=blue</code> に戻す。blue はまだ動いているので数秒で済む',
          'green をゼロにスケールし、ユーザーの再試行を待つ'
        ],
        a: 2,
        why: 'ロールバックは同じ切り替えを逆にするだけです。blue は一度も停止していないので、再ビルドや起動するものは何もありません。'
      },
      {
        q: 'ブルーグリーンデプロイメントの主な<b>コスト</b>は何ですか？',
        o: [
          'リリースのたびにユーザーが再ログインしなければならない',
          'リリース中に環境の完全なコピーを 2 つ動かす余裕が必要になる',
          '静的な Web サイトでしか使えない',
          'ローリングアップデートよりロールバックに時間がかかる'
        ],
        a: 1,
        why: '両方の色が同時にフルサイズで動きます。切り替えの間はキャパシティが 2 倍になります。これが、即時でテスト済みのリリースとロールバックの代償です。'
      },
      {
        q: 'blue と green は 1 つのデータベースを共有しています。v2 は列の名前を変えたいと考えています。安全な方法はどれですか？',
        o: [
          'トラフィックを切り替える直前に列の名前を変える',
          'green に専用の空のデータベースを与える',
          '先に blue を停止してから列の名前を変える',
          'v1 と v2 の両方で動く段階に分けてスキーマを変更する（まず新しい列を追加し、古い列は blue を廃止した後で削除する）'
        ],
        a: 3,
        why: 'リリース中も、ロールバック後も、v1 は同じデータベースを読みます。「拡張してから縮小する（Expand, then contract）」ことで両方のバージョンが動き続けます。'
      }
    ],
    tryit: {
      task: 'レッスンを自動化する <code>release.sh</code> を書いてください：green をデプロイし、準備完了まで待ち、<code>/health</code> をスモークテストして <code>version=v2</code> を返すことを確認し、確認に合格した場合<b>だけ</b> Service を切り替えます。何かが失敗したら blue を稼働させたままにし、エラーで終了します。',
      hint: '<code>set -eu</code> から始めれば、コマンドが 1 つでも失敗するとスクリプトが止まります。<code>kubectl rollout status deployment/web-green --timeout=120s</code> で準備完了を待ち、<code>grep -q</code> で応答のテキストを確認します。',
      solution: [
        '#!/bin/sh',
        'set -eu',
        '',
        'kubectl apply -f web-green.yaml',
        'kubectl rollout status deployment/web-green --timeout=120s',
        '',
        'body=$(curl -fsS http://web-green/health) || {',
        '  echo "green health check failed - blue stays live" >&2',
        '  exit 1',
        '}',
        'echo "$body" | grep -q "version=v2" || {',
        '  echo "green reports the wrong version: $body" >&2',
        '  exit 1',
        '}',
        '',
        'kubectl set selector svc web app=web,color=green',
        'echo "green is live; rollback with:"',
        'echo "  kubectl set selector svc web app=web,color=blue"'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'observability': {
    quiz: [
      {
        q: 'レッスンのまとめは「メトリクスはいつ、ログは何が、トレースはどこでを教える」です。checkout の問題を最初に示したシグナルはどれですか？',
        o: [
          'トレース',
          '500 ms のラインを超えた p95 レイテンシの<b>メトリクス</b>',
          'エラーのログ行',
          'ユーザーからのメール'
        ],
        a: 1,
        why: 'メトリクスは時系列の安価な数値で、アラートに最適です。その後、ログとトレースが何が起きたか、どこで時間がかかったかを説明します。'
      },
      {
        q: 'アラートルールは <code>p95(http_seconds) &gt; 0.5 for 5m</code> です。p95 は 14:05 に 500 ms を超え、その後も上回ったままです。アラートはいつ発火しますか？',
        o: ['14:05', '14:06', '14:00', '14:10'],
        a: 3,
        why: '<code>for 5m</code> の句は、条件が 5 分間続くまで待ちます。短いスパイクで人を呼び出さないためです。'
      },
      {
        q: 'トレース <code>7f3a</code> は 1,240 ms かかり、その <code>db SELECT</code> スパンは 960 ms でした。ここから何が分かりますか？',
        o: [
          '時間の大半はデータベースのクエリにかかっている。これが根本原因の可能性が高い',
          'ゲートウェイが遅い',
          '決済プロバイダーが停止している',
          'スパンが重なっているのでトレースが壊れている'
        ],
        a: 0,
        why: 'スパンは 1 つのリクエストの中の計測された部分です。1,240 ms のうち 960 ms が 1 つのスパンなら、その処理を直接指し示しています。'
      },
      {
        q: '平均ではなく <b>p95</b> レイテンシでアラートを出すのはなぜですか？',
        o: [
          '平均はヒストグラムから計算できないから',
          'p95 は常に低いので、アラートが減るから',
          'ごく少数のとても遅いリクエストは平均をほとんど動かさないが、p95 は最も遅い 5% のユーザーの体験を示すから',
          'p95 のほうが保存コストが安いから'
        ],
        a: 2,
        why: '平均はテールを隠します。checkout の 5% に 3 秒かかっていれば、多くの実際の顧客が困っているのに、平均はまだ問題なく見えます。'
      }
    ],
    tryit: {
      task: 'アラートのロジックを Python で書いてください。<code>p95(values)</code> は 95 パーセンタイル（nearest-rank 法）を返します。<code>should_fire(per_minute_p95, threshold=0.5, minutes=5)</code> はアラートが発火する分のインデックスを返し、なければ <code>None</code> を返します。<code>for 5m</code> と同じく、値がしきい値を 5 分間ずっと<b>上回り続けた</b>時点で発火します：分 <i>s</i> で初めて上回った → まだ上回っていれば <i>s</i> + 5 で発火。',
      hint: 'nearest-rank：値をソートし、位置 <code>ceil(0.95 × n) − 1</code> の要素を取ります。アラートでは、値が初めてしきい値を上回った分を覚えておき、値が下に戻ったら忘れます。',
      solution: [
        'import math',
        '',
        'def p95(values):',
        '    s = sorted(values)',
        '    return s[math.ceil(0.95 * len(s)) - 1]',
        '',
        'def should_fire(series, threshold=0.5, minutes=5):',
        '    start = None                  # first minute above',
        '    for i, v in enumerate(series):',
        '        if v <= threshold:',
        '            start = None',
        '            continue',
        '        if start is None:',
        '            start = i',
        '        if i - start >= minutes:',
        '            return i',
        '    return None',
        '',
        'print(p95([0.12, 0.18, 0.2, 0.17, 1.3] * 4))   # 1.3: the tail shows',
        '# minute 0 = 14:00; p95 goes above 0.5 from 14:05',
        'series = [0.18, 0.19, 0.18, 0.2, 0.19, 0.6, 0.8, 0.9, 1.1, 1.24, 1.2]',
        'print(should_fire(series))   # 10 -> 14:10, as in the lesson',
        'print(should_fire([0.6, 0.7, 0.2, 0.6, 0.7]))  # None: run was broken'
      ].join('\n'),
      lang: 'python'
    }
  }
});
