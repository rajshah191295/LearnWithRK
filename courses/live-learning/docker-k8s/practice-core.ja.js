/* Docker & Kubernetes track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'containers-vs-vms': {
    quiz: [
      { q: 'コンテナは、同じホスト上の他のコンテナと何を共有していますか？', o: ['自分のゲスト OS', 'ホストのカーネル', '自分の書き込み可能なファイルシステム', '何も共有しない：小さな VM だから'], a: 1,
        why: 'コンテナは 1 つのホストカーネル上の隔離されたプロセスです。ゲスト OS はなく、各コンテナは独自のファイルシステムの見え方と書き込み可能レイヤーを持ちます。' },
      { q: 'KumoCart は 3 つのアプリを VM で動かし、各 VM はゲスト OS 用に 2 GB を確保します。アプリが仕事を始める前に、RAM はどれだけ使われていますか？', o: ['2 GB', '3 GB', '0 GB', '6 GB'], a: 3,
        why: 'ゲスト OS 3 つ × 2 GB = 6 GB です。コンテナはホストのカーネルを共有し、事前に何も確保しないので、これを避けられます。' },
      { q: 'コンテナが使えるメモリの量を制限する Linux の機能はどれですか？', o: ['cgroups', 'Namespaces', 'ハイパーバイザー', 'イメージのレイヤー'], a: 0,
        why: 'cgroups は CPU、メモリ、I/O を制限し計測します。namespaces はプロセスから何が見えるかを制御するもので、使える量ではありません。' },
      { q: 'チームが顧客の信頼できないコードを動かす必要があります。より安全な選択はどれですか？', o: ['素のコンテナ。起動が速いから', 'コードをホスト上で root として直接動かす', 'コンテナの周りに VM の境界（またはサンドボックス型ランタイム）を加える', 'もっと小さいベースイメージを使う'], a: 2,
        why: 'すべてのコンテナは 1 つのカーネルを共有するので、カーネルの脆弱性を突かれるとコンテナ間を越えられます。VM は各ワークロードに独自のカーネルを与えるので、信頼できないコードに対してより強い壁になります。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> 同僚が「コンテナはただの軽い VM だ」と言います。4 つのコマンドで違いを見せてください。コンテナを動かし、中からプロセスを一覧し、中とホストでカーネルのバージョンを比べます。',
      hint: 'docker run -d で長く動くコンテナを起動し、docker exec でその中でコマンドを実行し、uname -r でカーネルのバージョンを表示します。',
      solution: '$ docker run -d --name demo alpine sleep 600\n$ docker exec demo ps          # sleep と ps だけ：独自の PID namespace\n$ docker exec demo uname -r    # 中のカーネルバージョン\n$ uname -r                     # ホストでも同じバージョン：共有の 1 つのカーネル\n$ docker rm -f demo',
      lang: 'shell'
    }
  },
  'images-layers': {
    quiz: [
      { q: 'レッスンの Dockerfile で、ファイルシステムのレイヤーを作った命令はどれですか？', o: ['FROM だけ', 'WORKDIR と CMD', 'どの行も同じ大きさのレイヤーを作る', 'FROM、COPY、RUN'], a: 3,
        why: 'ファイルを変更するステップ（COPY、RUN、そして FROM のベース）がレイヤーを作ります。WORKDIR と CMD はイメージ設定に記録される設定です。' },
      { q: 'api イメージは 175 MB です。新しいサーバーには python:3.12-slim（125 MB）がすでにあります。ダウンロードが必要なのはおよそどれだけですか？', o: ['50 MB', '175 MB', '125 MB', '0 MB'], a: 0,
        why: '既にあるレイヤーはスキップされます（「Already exists」）。送られるのは 1 KB、48 MB、2 MB のレイヤーだけで、約 50 MB です。' },
      { q: '同じ 175 MB のイメージから 2 つのコンテナを動かします。イメージのレイヤーが使うディスクはおよそどれだけですか？', o: ['350 MB', '175 MB と、コンテナごとの薄い書き込み可能レイヤー', 'コンテナごとに 175 MB とベースのコピー', 'コンテナがファイルを書くまではゼロ'], a: 1,
        why: 'イメージのレイヤーは読み取り専用で共有されます。各コンテナは、変更するファイル用に自分の書き込み可能レイヤーを足すだけです。' },
      { q: 'アプリがコンテナ内の /app/logs にログを書きます。docker rm の後、そのログはどうなりますか？', o: ['イメージに保存される', '次のコンテナへ自動で移る', 'コンテナの書き込み可能レイヤーと一緒に削除される', 'イメージの隠れたレイヤーに残る'], a: 2,
        why: '書き込みはコンテナの書き込み可能レイヤーに入り、コンテナと一緒に削除されます。ログは stdout に出すか、ボリュームに保存します。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> KumoCart の api イメージが突然 300 MB 大きくなりました。どのビルドステップでサイズが増えたかを突き止め、1 つの RUN でファイルをダウンロードし次の RUN で削除している Dockerfile を直してください。',
      hint: 'docker history は各レイヤーとそのサイズを一覧します。削除でイメージが小さくなるのは、ファイルを作ったのと同じ RUN で消したときだけです。',
      solution: '$ docker history kumocart/api:1.5   # 大きい行を探す\n\n# 修正前：2 つのレイヤー。ファイルは 1 つ目に残る\n#   RUN curl -o /tmp/data.zip https://example.com/data.zip\n#   RUN unzip /tmp/data.zip -d /data && rm /tmp/data.zip\n# 修正後：1 つのレイヤー。zip はイメージに残らない\nRUN curl -o /tmp/data.zip https://example.com/data.zip \\\n && unzip /tmp/data.zip -d /data \\\n && rm /tmp/data.zip',
      lang: 'dockerfile'
    }
  },
  'first-dockerfile': {
    quiz: [
      { q: 'EXPOSE 8080 は何をしますか？', o: ['ホストのポート 8080 を開く', 'アプリが 8080 で待ち受けることを記録する。公開には -p が必要', 'ホストのポート 8080 をコンテナへ転送する', '8080 以外のすべてのポートを塞ぐ'], a: 1,
        why: 'EXPOSE はメタデータです。-p host:container で公開する（またはオーケストレーターがトラフィックを流す）まで、外からは何も届きません。' },
      { q: 'なぜ COPY src/ の前に package.json と package-lock.json をコピーするのですか？', o: ['npm ci は後でコピーしたファイルを読めないから', 'イメージが小さくなるから', 'ソースコードだけが変わったとき、遅い npm ci のレイヤーをキャッシュのまま使えるように', 'Docker は JSON ファイルを先に求めるから'], a: 2,
        why: 'キャッシュされたレイヤーは、入力が変わっていないときだけ再利用されます。コードを編集しても、依存関係のインストールではなく最後の COPY だけが再ビルドされます。' },
      { q: 'シークレット入りの .env ファイルをイメージに入れないのはどの行ですか？', o: ['.dockerignore の .env の行', 'USER node', 'WORKDIR /app', 'ENV PORT=8080'], a: 0,
        why: '.dockerignore はビルドコンテキストからファイルを除くので、COPY が拾うことはありません。他の行はファイルを絞り込みません。' },
      { q: 'なぜ CMD node src/server.js より CMD ["node", "src/server.js"] がよいのですか？', o: ['JSON 形式のほうが短いから', 'シェル形式は Node では動かないから', 'JSON 形式は Node を自動でインストールするから', 'exec 形式では node がプロセス 1 として動き、停止シグナルを直接受け取るから'], a: 3,
        why: 'シェル形式はコマンドを /bin/sh -c で包みます。シェルが SIGTERM を渡さないことがあり、docker stop は待った末にアプリを強制終了します。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> KumoCart の小さな Python サービス <b>mailer</b> の Dockerfile を書いてください。ベースは Python 3.12 slim、依存関係は requirements.txt、コードは mailer/、起動は <code>python -m mailer</code>、root 以外のユーザーで実行します。',
      hint: 'レッスンと同じ順番です：ベース、作業ディレクトリ、依存関係ファイル、インストール、コード、そしてユーザーとコマンド。先にユーザーを作る必要があるかもしれません。',
      solution: 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY mailer/ ./mailer/\nRUN useradd --create-home app\nUSER app\nCMD ["python", "-m", "mailer"]',
      lang: 'dockerfile'
    }
  },
  'run-ports-volumes': {
    quiz: [
      { q: 'docker run -p 3000:8080 で、ホストのポートはどちらの数字ですか？', o: ['8080', '両方：同じでなければならない', '3000', 'どちらでもない：-p はコンテナ内部のポートを設定する'], a: 2,
        why: '形式は host:container です。ホストの localhost:3000 への通信が、コンテナ内のポート 8080 に転送されます。' },
      { q: 'db コンテナがボリュームなしで 1,240 件の注文を書き込みました。docker rm -f db のあと、どうなりますか？', o: ['注文は書き込み可能レイヤーと一緒に失われる', '注文はイメージに移る', '次の実行まで Docker が保持する', 'postgres:17 イメージに保存される'], a: 0,
        why: 'ボリュームがないと、データはコンテナの書き込み可能レイヤーにあり、コンテナと一緒に削除されます。' },
      { q: '本番データベースのデータに最も適しているのはどれですか？', o: ['ホームフォルダへのバインドマウント', 'コンテナの書き込み可能レイヤー', '環境変数', 'データディレクトリにマウントした名前付きボリューム（またはマネージドストレージ）'], a: 3,
        why: '名前付きボリュームは Docker が管理し、コンテナより長く残ります。バインドマウントは開発向きで、書き込み可能レイヤーはコンテナと一緒に消えます。' },
      { q: 'ノート PC で ./src を編集し、動いている開発用コンテナにすぐ反映させたいとき、何を使いますか？', o: ['もう一度 docker build する', 'バインドマウント: -v "$PWD/src:/app/src"', '-p 3001:8080', 'docker commit'], a: 1,
        why: 'バインドマウントはホストのフォルダをコンテナに対応づけるので、変更がすぐに見えます。再ビルドでも動きますが、編集のたびでは遅すぎます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> KumoCart のカートサービス用にローカルの Redis を起動してください。自分のマシンからだけポート 6380 で接続でき、データは名前付きボリュームに保存して再起動後も残るようにします。そのうえで、データが残ることを確かめてください。',
      hint: 'Redis はコンテナ内で 6379 で待ち受け、データを /data に保存します。公開ポートを 127.0.0.1 にバインドすると、ローカルだけに限定できます。',
      solution: '$ docker volume create cart-data\n$ docker run -d --name cache -p 127.0.0.1:6380:6379 \\\n    -v cart-data:/data redis:7 redis-server --appendonly yes\n$ docker exec cache redis-cli set cart:42 "3 items"\n$ docker rm -f cache\n$ docker run -d --name cache -p 127.0.0.1:6380:6379 \\\n    -v cart-data:/data redis:7 redis-server --appendonly yes\n$ docker exec cache redis-cli get cart:42   # "3 items"',
      lang: 'shell'
    }
  }
});
