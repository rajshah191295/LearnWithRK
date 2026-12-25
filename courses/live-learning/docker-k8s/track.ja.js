/* Docker & Kubernetes track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Docker CLI',
      rows: [
        ['docker build -t app:1.0 .', 'このフォルダの Dockerfile からイメージをビルドし、タグを付ける'],
        ['docker run -d --name web -p 3000:8080 app:1.0', 'コンテナをバックグラウンドで起動。ホストのポート 3000 → コンテナのポート 8080'],
        ['docker run -v data:/var/lib/x app:1.0', '名前付きボリューム data をマウントし、ファイルをコンテナより長く残す'],
        ['docker ps / docker ps -a', '実行中のコンテナ / 停止中も含むすべてのコンテナを一覧表示'],
        ['docker logs -f web', 'コンテナの出力（stdout と stderr）を追いかけて表示'],
        ['docker exec -it web sh', '実行中のコンテナの中でシェルを開く'],
        ['docker history app:1.0', '各レイヤーとそのサイズを表示'],
        ['docker rm -f web / docker image prune', 'コンテナを削除 / 使われていないイメージを片づける']
      ]
    },
    {
      h: 'Dockerfile',
      rows: [
        ['FROM image:tag [AS name]', 'ベースイメージ。2 つ目の FROM で新しいステージが始まる'],
        ['WORKDIR /app', 'フォルダを作成し、以降のステップの作業場所にする'],
        ['COPY src dest / COPY --from=build …', 'ビルドコンテキスト、または前のステージからコピー'],
        ['RUN cmd', 'ビルド時にコマンドを実行。その変更がレイヤーになる'],
        ['ENV KEY=value', '環境変数の既定値'],
        ['EXPOSE 8080', '待ち受けポートを記録する（公開はしない）'],
        ['USER name', 'root 以外のユーザーで実行'],
        ['CMD ["prog", "arg"]', '既定の起動コマンド（exec 形式 = JSON 形式）'],
        ['.dockerignore', 'node_modules、.env、.git をビルドコンテキストから除外']
      ]
    },
    {
      h: 'Docker Compose',
      rows: [
        ['compose.yaml', 'サービス、ネットワーク、ボリュームを 1 つのファイルで記述'],
        ['docker compose up -d', '必要ならビルドし、すべてのサービスを起動'],
        ['docker compose down [-v]', 'コンテナを停止・削除（-v ならボリュームも）'],
        ['depends_on + condition: service_healthy', '別のサービスのヘルスチェックが通ってから起動'],
        ['サービス名がホスト名になる', '同じネットワーク上のコンテナは名前で接続できる（db:5432）']
      ]
    },
    {
      h: 'kubectl',
      rows: [
        ['kubectl apply -f app.yaml', 'ファイルからオブジェクトを作成・更新（宣言的）'],
        ['kubectl get pods -o wide', 'Pod をノードと IP 付きで一覧表示'],
        ['kubectl describe pod NAME', 'イベント、プローブの失敗、スケジューリングの問題'],
        ['kubectl logs NAME --previous', '直前にクラッシュしたコンテナのログ'],
        ['kubectl rollout status / undo deploy/NAME', 'ロールアウトを見守る / 前のバージョンに戻す'],
        ['kubectl scale deploy/NAME --replicas=5', 'Pod の数を手動で変更'],
        ['kubectl top pods', '現在の CPU とメモリ使用量（metrics-server が必要）']
      ]
    },
    {
      h: 'Kubernetes のオブジェクト',
      rows: [
        ['Pod', 'ネットワークアドレスを共有する 1 つ以上のコンテナ。最小の単位'],
        ['Deployment', '同じ Pod を N 個動かし続け、新しいバージョンをロールアウト'],
        ['Service', 'ラベルセレクターに合う Pod へ負荷分散する、安定した名前と IP'],
        ['ConfigMap / Secret', '設定 / 機密値。環境変数またはファイルとして Pod に渡す'],
        ['プローブ', 'startup、liveness（失敗したら再起動）、readiness（準備完了まで通信なし）'],
        ['requests / limits', 'スケジューリング用の予約 / 上限（CPU は抑制、メモリは OOMKilled）'],
        ['HorizontalPodAutoscaler', 'メトリクスからレプリカ数を変更: desired = ceil(current × actual / target)']
      ]
    },
    {
      h: 'トラブルシューティング',
      rows: [
        ['CrashLoopBackOff', 'コンテナが終了を繰り返している。logs --previous と describe を確認'],
        ['ImagePullBackOff', 'イメージ名やタグの誤り、またはレジストリの認証情報がない'],
        ['OOMKilled (exit 137)', 'コンテナがメモリ上限を超えて使った'],
        ['Pending', '要求した CPU / メモリを満たすノードがない、またはボリュームが準備できていない'],
        ['Running なのに 0/1 Ready', 'readiness プローブが失敗中。Service は通信を送らない']
      ]
    }
  ],
  project: {
    title: 'KumoCart の在庫 API を出荷する: Dockerfile から Kubernetes まで',
    intro: '小さな Python サービスを、root 以外で動く小さなイメージにまとめ、Docker Compose で Redis と一緒に動かし、ヘルスチェック、リソース上限、オートスケーリング付きでローカルの Kubernetes クラスター（kind または minikube）にデプロイします。実際のサービスがノート PC からクラスターへ進むのと同じ道のりです。',
    steps: [
      '<b>そのまま動かす。</b> スターターを app.py として保存し、<code>python app.py</code> を実行します。<code>curl localhost:8080/healthz</code> と <code>/stock/apple</code> を確認します。',
      '<b>Dockerfile を書く。</b> ベースは python:3.12-slim、WORKDIR /app、コードをコピー、root 以外の USER、exec 形式の CMD。.dockerignore も追加します。',
      '<b>ビルドして測る。</b> <code>docker build -t stock:1.0 .</code> のあと <code>docker history stock:1.0</code>。サイズを記録します。',
      '<b>ポートと環境変数で動かす。</b> <code>docker run -d -p 3000:8080 -e STORE=Shibuya stock:1.0</code> を実行し、ノート PC から呼び出します。',
      '<b>Compose にする。</b> api と redis:7 サービス、Redis 用の名前付きボリューム、api のヘルスチェックを含む compose.yaml を書きます。',
      '<b>Kubernetes にデプロイする。</b> イメージをローカルクラスターに読み込み、Deployment（レプリカ 2）、Service、STORE を設定する ConfigMap を適用します。',
      '<b>信頼できるようにする。</b> /healthz に readiness と liveness のプローブ、requests（100m CPU、64Mi）と limits（128Mi）を追加します。STORE を変えて <code>kubectl rollout restart</code> でロールアウトします。',
      '<b>スケールさせて、壊してみる。</b> HPA（レプリカ 2–6、CPU 70%）を追加します。次にわざと間違ったイメージタグを設定し、ロールアウトが止まるのを確認して <code>kubectl rollout undo</code> を実行します。'
    ],
    starter: [
      '# stock API: standard library only. Run: python app.py',
      'import json, os',
      'from http.server import BaseHTTPRequestHandler, HTTPServer',
      '',
      'STORE = os.environ.get("STORE", "Tokyo")',
      'STOCK = {"apple": 42, "tea": 7, "rice": 0}   # example data',
      '',
      'class Handler(BaseHTTPRequestHandler):',
      '    def do_GET(self):',
      '        if self.path == "/healthz":',
      '            return self.reply(200, {"ok": True})',
      '        item = self.path.rsplit("/", 1)[-1]',
      '        if self.path.startswith("/stock/") and item in STOCK:',
      '            return self.reply(200, {"store": STORE, "item": item, "qty": STOCK[item]})',
      '        self.reply(404, {"error": "not found"})',
      '',
      '    def reply(self, code, body):',
      '        data = json.dumps(body).encode()',
      '        self.send_response(code)',
      '        self.send_header("Content-Type", "application/json")',
      '        self.end_headers()',
      '        self.wfile.write(data)',
      '',
      'if __name__ == "__main__":',
      '    port = int(os.environ.get("PORT", "8080"))',
      '    print("stock API for", STORE, "on port", port, flush=True)',
      '    HTTPServer(("0.0.0.0", port), Handler).serve_forever()'
    ].join('\n'),
    lang: 'python',
    done: [
      'docker build が成功し、root 以外のユーザーで docker run したコンテナが /healthz に応答する',
      'イメージに .env、.git、テストファイルが含まれていない（docker history とシェルで確認）',
      'docker compose up で api と redis が起動し、redis のデータが docker compose down と up のあとも残る',
      'kubectl get pods が 2/2 Ready を示し、クラスター内から Service が応答する',
      'ConfigMap を変えてロールアウトを再起動すると、失敗リクエストなしで応答の STORE が変わる',
      '間違ったイメージタグが kubectl rollout undo で元に戻る'
    ],
    stretch: [
      'Dockerfile を distroless の Python ベースでのマルチステージビルドにし、サイズを比べる。',
      'CI ジョブでオープンソースのスキャナーを使ってイメージをスキャンし、critical の検出で失敗させる。',
      '負荷をかけ（たとえば curl をループで呼ぶ）、HPA が Pod を増やす様子を見る。',
      '偽の API キーを Secret に保存し、ファイルとしてマウントしてアプリで読み込む。'
    ]
  }
};
