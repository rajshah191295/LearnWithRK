/* Docker & Kubernetes track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'multi-stage': {
    quiz: [
      { q: 'FROM ステージが 2 つある Dockerfile で、push するイメージになるのはどのステージですか？', o: ['最初のステージ。ビルドをするから', '両方のステージを 1 つのイメージにまとめたもの', '最後のステージ（--target で別のものを選ばない限り）', 'いちばん大きいステージ'], a: 2,
        why: 'イメージとしてタグ付けされるのは最終ステージ（または --target のステージ）だけです。前のステージは、COPY --from で取り込むファイルを作るためだけにあります。' },
      { q: 'KumoCart のビルドステージは 1,562 MB、実行ステージは 327 MB です。出荷イメージはおよそどれだけ小さくなりますか？', o: ['79%', '21%', '48%', '1,235%'], a: 0,
        why: '1 − 327 / 1,562 ≈ 0.79 なので、出荷イメージは約 79% 小さくなります。21% は残ったサイズで、削減分ではありません。' },
      { q: 'COPY --from=build /src/dist ./dist は何をしますか？', o: ['build という名前のレジストリから dist をダウンロードする', 'build という名前のステージから dist フォルダを今のステージにコピーする', 'ホストマシンの build フォルダから dist をコピーする', '2 つのステージをつなぎ、1 つのファイルシステムを共有させる'], a: 1,
        why: '--from は前のステージ（または別のイメージ）を指します。コピーはビルド時に行われ、その後ステージ同士は何も共有しません。' },
      { q: '実行ステージに USER node を追加する理由は？', o: ['イメージが小さくなるから', 'npm は root では動かないから', 'COPY --from を動かすのに必要だから', 'アプリをコンテナ内で root として動かさないため'], a: 3,
        why: 'ベースイメージは既定で root のことがよくあります。権限のないユーザーで動かせば、アプリが乗っ取られたときの被害を抑えられます。ファイルは増えません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> KumoCart の Go サービス <b>stock</b> は <b>golang:1.23</b>（約 850 MB）でビルドし、そのイメージのまま出荷しています。最小のベースに静的バイナリを 1 つだけ載せ、root 以外のユーザーで動くマルチステージビルドに書き直してください。',
      hint: 'CGO_ENABLED=0 でビルドすれば C ライブラリ不要のバイナリになります。それを distroless の static イメージのような小さなベースに COPY --from します。',
      solution: '# syntax=docker/dockerfile:1\nFROM golang:1.23 AS build\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -o /out/stock ./cmd/stock\n\nFROM gcr.io/distroless/static-debian12:nonroot\nCOPY --from=build /out/stock /stock\nUSER nonroot\nENTRYPOINT ["/stock"]',
      lang: 'dockerfile'
    }
  },
  'image-size-cache': {
    quiz: [
      { q: '悪い順番の Dockerfile で、開発者が orders/app.py を修正しました。なぜ pip install がもう一度実行されるのですか？', o: ['pip install はキャッシュを一切使わないから', 'COPY . . が変更されたファイルをコピーしたのでキャッシュが外れ、後ろのレイヤーがすべて作り直されるから', 'BuildKit はビルドのたびにキャッシュを消すから', 'requirements.txt はビルドのたびに読み直されるから'], a: 1,
        why: 'COPY のキャッシュキーには、コピーするファイルのチェックサムが含まれます。ファイルが 1 つ変われば外れ、外れは後ろのすべてのレイヤー（pip install も）に連鎖します。' },
      { q: '良い順番の場合、コードだけを修正した後の再ビルドはレッスンでどれくらいかかりますか？', o: ['65.1 s', '64 s', '0 s', '1.0 s'], a: 3,
        why: '再実行されるのは最後の COPY . . だけです（1.0 s）。requirements と pip のレイヤーはキャッシュから使われます。' },
      { q: 'イメージ自体を小さくする（レッスンでは 397 MB → 257 MB）のはどの変更ですか？', o: ['pip install --no-cache-dir', '.dockerignore に .git を追加する', 'COPY . . を最後に移す', 'WORKDIR /app を使う'], a: 0,
        why: 'pip のダウンロードキャッシュ（140 MB）がレイヤーに書かれなくなります。.dockerignore はビルドコンテキストを小さくし、レイヤーの順番は再ビルドを速くしますが、どちらも pip のキャッシュは消しません。' },
      { q: 'Dockerfile に RUN download-big-file.sh があり、後で RUN rm big-file があります。イメージのサイズはどうなりますか？', o: ['そのファイルの分だけ小さくなる', 'BuildKit を使うときだけ小さくなる', '小さくならない。ファイルは前のレイヤーに残っている', 'レイヤーは読み取り専用なのでビルドが失敗する'], a: 2,
        why: 'レイヤーは足し算だけです。後のレイヤーで消してもファイルが見えなくなるだけで、中身はイメージに残ります。同じ RUN で片付けるか、マルチステージビルドを使います。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 次の KumoCart の web 用 Dockerfile は、コードを直すたびに npm パッケージをすべて入れ直し、.git までイメージに入れています。キャッシュが効く順番に並べ替え、対応する .dockerignore を書いてください。<br><code>FROM node:22-slim / WORKDIR /app / COPY . . / RUN npm ci / CMD ["node", "server.js"]</code>',
      hint: 'npm ci の前にコピーするのは package.json と package-lock.json だけにし、残りはその後でコピーします。コンテキストに入れたくないフォルダは無視します。',
      solution: '# Dockerfile\nFROM node:22-slim\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev\nCOPY . .\nUSER node\nCMD ["node", "server.js"]\n\n# .dockerignore\n.git\nnode_modules\n.env\ncoverage',
      lang: 'dockerfile'
    }
  },
  'compose': {
    quiz: [
      { q: 'api に条件なしの depends_on: db があります。Compose は api を起動する前に何を待ちますか？', o: ['Postgres が接続を受け付けるまで', 'db コンテナが起動するまでだけ', 'db の healthcheck が通るまで', '何も待たない。docker compose up は depends_on を無視する'], a: 1,
        why: '条件なしの depends_on は起動順を決めるだけです。Postgres の準備ができるまで待つには、レッスンのように healthcheck と condition: service_healthy を追加します。' },
      { q: 'レッスンでは api が DATABASE_URL …@db:5432/shop で接続します。ホスト名 db が使えるのはなぜですか？', o: ['Compose がノート PC の hosts ファイルに db を書き込むから', 'Postgres は常に db というホストで待ち受けるから', 'api イメージの /etc/hosts に db を追加する必要がある', 'Compose がサービスを 1 つのネットワークに置き、各サービス名が Docker の DNS で解決されるから'], a: 3,
        why: 'Compose はプロジェクト用のネットワークを作り、すべてのサービス名を Docker の DNS に登録します。だからコンテナ内ではサービス名がホスト名になります。' },
      { q: 'docker compose down を実行しました。pgdata ボリュームはどうなりますか？', o: ['残る。次の up でもデータがある', 'コンテナと一緒に削除される', 'バックアップされてから削除される', '新しい匿名ボリュームに移される'], a: 0,
        why: 'down はコンテナと既定のネットワークを削除します。名前付きボリュームは -v を付けない限り残ります。' },
      { q: 'web サービスの ports: "8080:3000" の意味は？', o: ['コンテナが 8080、ホストが 3000 で待ち受ける', 'ポート 8080 には他のコンテナからしか届かない', 'ホストのポート 8080 がコンテナ内のポート 3000 に転送される', 'web は 3000〜8080 のどのポートでも使える'], a: 2,
        why: '書式は ホスト:コンテナ です。ノート PC のブラウザは localhost:8080 を開き、中のアプリは 3000 で待ち受けます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> KumoCart の compose.yaml にバックグラウンドの <b>worker</b> サービスを追加してください。./worker からビルドし、cache:6379 の Redis とデータベースを使い、db が正常になってから起動し、ポートは一切公開しません。',
      hint: 'api サービスの environment と depends_on の書き方をまねます。ports: キーは書きません。',
      solution: '  worker:\n    build: ./worker\n    environment:\n      DATABASE_URL: postgres://kumo:${DB_PASSWORD}@db:5432/shop\n      REDIS_URL: redis://cache:6379\n    depends_on:\n      db: { condition: service_healthy }\n      cache: { condition: service_started }',
      lang: 'yaml'
    }
  },
  'container-networking': {
    quiz: [
      { q: 'web コンテナの中で API_URL=http://localhost:8000 が「connection refused」になります。なぜですか？', o: ['ポート 8000 を -p で公開していないから', 'コンテナ内の localhost はそのコンテナ自身で、そこでは 8000 番を誰も待ち受けていないから', 'Docker は既定で localhost の通信を遮断するから', 'api はデフォルトブリッジにいる必要があるから'], a: 1,
        why: 'コンテナはそれぞれ独自のネットワーク名前空間を持つので、localhost は web 自身に戻ります。サービス名かコンテナ名（http://api:8000）を使います。公開はホストからの通信のためだけのものです。' },
      { q: 'ユーザー定義ネットワークで、コンテナ名の DNS 問い合わせに答えるアドレスはどれですか？', o: ['127.0.0.11', '172.20.0.1', '8.8.8.8', '172.17.0.2'], a: 0,
        why: 'Docker の内蔵 DNS サーバーは、ユーザー定義ネットワーク上のコンテナ内で 127.0.0.11 にあります。コンテナ名とサービス名に答え、それ以外は外へ転送します。' },
      { q: 'ノート PC から curl localhost:5432 は拒否されるのに、api は db:5432 に届きます。なぜですか？', o: ['Postgres は Python のクライアントからしか接続を受け付けないから', 'db コンテナが落ちたから', 'ポート 5432 はホストが予約しているから', 'db は -p で公開されていないので、shop-net の内側からしか届かないから'], a: 3,
        why: '同じネットワークのコンテナ同士は、コンテナのポートで直接通信します。ホストから届くのは公開したポートだけです。データベースにはよい既定の動きです。' },
      { q: '--network なしで起動したコンテナが db を名前解決できません。いちばん簡単な直し方は？', o: ['コンテナの /etc/hosts に db の IP を追加する', '-p 5432:5432 で db のポートを公開する', '同じユーザー定義ネットワークにつなぐ：docker network connect shop-net old', 'Docker デーモンを再起動する'], a: 2,
        why: 'コンテナ間の名前解決はユーザー定義ネットワークで働きます。shop-net に参加すれば DNS と db への経路が得られます。IP のハードコードは再起動で壊れ、公開はデータベースをさらしてしまいます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> KumoCart の <b>api</b> と <b>db</b> を起動してください。api は名前でデータベースに届き、ショップの <b>web</b> はノート PC からポート 8080 で届き、データベースはノート PC からは <b>届かない</b> ようにします。docker コマンドを書いてください。',
      hint: '3 つとも 1 つのユーザー定義ネットワークに。-p は web だけ。',
      solution: 'docker network create shop-net\ndocker run -d --name db --network shop-net \\\n  -e POSTGRES_PASSWORD=dev postgres:16\ndocker run -d --name api --network shop-net \\\n  -e DB_HOST=db kumocart/api:1.4\ndocker run -d --name web --network shop-net \\\n  -e API_URL=http://api:8000 -p 8080:3000 kumocart/web:2.1\ncurl http://localhost:8080',
      lang: 'shell'
    }
  }
});
