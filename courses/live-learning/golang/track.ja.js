/* Go track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. The starter sits under a `code` key so it stays in English. */
var TGOLANG_STARTER = { code: [
  '// main.go · Rice Cooker Repairs (fictional) · ticket API starter',
  'package main',
  '',
  'import (',
  '    "encoding/json"',
  '    "log"',
  '    "net/http"',
  '    "sync"',
  ')',
  '',
  'type Ticket struct {',
  '    ID     string `json:"id"`',
  '    Model  string `json:"model"`',
  '    Status string `json:"status"` // received | repairing | done',
  '}',
  '',
  'type Store struct {',
  '    mu sync.Mutex',
  '    m  map[string]Ticket',
  '}',
  '',
  '// TODO: Get(id) (Ticket, bool) and Put(t Ticket) with the mutex',
  '',
  'func main() {',
  '    st := &Store{m: map[string]Ticket{',
  '        "T1": {ID: "T1", Model: "RC-10", Status: "repairing"},',
  '    }}',
  '    mux := http.NewServeMux()',
  '    mux.HandleFunc("GET /tickets/{id}", func(w http.ResponseWriter, r *http.Request) {',
  '        // TODO: look up r.PathValue("id"), 404 if missing',
  '        json.NewEncoder(w).Encode(st.m["T1"])',
  '    })',
  '    // TODO: POST /tickets, timeouts, logging middleware, graceful shutdown',
  '    log.Fatal(http.ListenAndServe(":8080", mux))',
  '}'
].join('\n') };

window.LL_TRACK = {
  cheatsheet: [
    {
      h: '基本とツール',
      rows: [
        ['package main + func main', 'プログラムの入口'],
        ['go mod init example.com/app', 'モジュールを始める (go.mod を作成)'],
        ['go run . · go build', '今すぐコンパイルして実行 · バイナリ 1 つにコンパイル'],
        ['go test ./... · go vet ./...', 'テストを実行 · 怪しいコードを報告'],
        ['gofmt / goimports', '標準の書式 · import の追加と削除'],
        ['GOOS=linux GOARCH=arm64 go build', '別の OS と CPU 向けにクロスコンパイル']
      ]
    },
    {
      h: '型とコレクション',
      rows: [
        ['var x int · x := 3', '型を指定して宣言 · 宣言と推論 (関数内)'],
        ['ゼロ値', '0 · "" · false · ポインター、スライス、マップ、チャネルは nil'],
        ['float64(n)', '型変換は必ず明示的に書く'],
        ['make([]T, 0, n) · append(s, v)', 'n 個分の場所を持つスライス · 追加 (結果を代入)'],
        ['s[i:j]', '同じ配列の上の新しいスライス'],
        ['v, ok := m[k] · delete(m, k)', '存在確認付きの参照 · キーの削除']
      ]
    },
    {
      h: '構造体、インターフェース、エラー',
      rows: [
        ['type T struct { … }', '名前付きのフィールドの集まり'],
        ['func (t *T) M()', 'ポインターレシーバーのメソッド: t を変えられる'],
        ['type I interface { M() }', 'M() を持つ型なら暗黙に満たす'],
        ['先頭が大文字', 'エクスポート: パッケージの外から見える'],
        ['fmt.Errorf("ctx: %w", err)', '文脈を付けてエラーをラップ'],
        ['errors.Is · errors.As', 'ラップのチェーンから値を探す · 型を探す']
      ]
    },
    {
      h: '並行処理',
      rows: [
        ['go f()', 'f を新しいゴルーチンで実行'],
        ['sync.WaitGroup', 'go の前に Add、中で defer Done、Wait で合流'],
        ['make(chan T) · make(chan T, n)', '受け渡しのチャネル · バッファ付きチャネル'],
        ['close(ch) · for v := range ch', '送信側が「もうない」と伝える · 閉じるまで受信'],
        ['select { case …: }', '複数のチャネルを待つ。タイムアウトの case を加える'],
        ['sync.Mutex · go test -race', '共有データを守る · データ競合を検出']
      ]
    },
    {
      h: '本番のサービス',
      rows: [
        ['mux.HandleFunc("GET /x/{id}", h)', 'メソッド + ワイルドカードのルーティング (Go 1.22 以降)'],
        ['r.PathValue("id")', 'URL からワイルドカードを読む'],
        ['context.WithTimeout(ctx, d)', '下流の仕事を止める期限。defer cancel() を忘れずに'],
        ['http.Server{ReadHeaderTimeout: …}', 'サーバーのタイムアウトは必ず設定'],
        ['srv.Shutdown(ctx)', 'SIGTERM でグレースフルに停止'],
        ['import _ "time/tzdata"', 'scratch イメージ向けにタイムゾーン (Asia/Tokyo) を埋め込む']
      ]
    }
  ],
  project: {
    title: '小さなお店の修理チケット API',
    intro: '大阪の小さなお店 Rice Cooker Repairs (架空) は、お客さまが修理状況をオンラインで確認できるようにしたいと考えています。標準ライブラリだけで、同時リクエストに安全で、小さなコンテナで出荷できる小さな JSON API を作ります。',
    steps: [
      '<b>Store。</b> Store に Get(id) と Put(t) のメソッドを加えます。リクエストはそれぞれ専用のゴルーチンで動くので、どちらでもミューテックスをロックします。',
      '<b>読み取り。</b> GET /tickets/{id} で r.PathValue("id") を使います。見つかれば JSON 付きで 200、なければ短いメッセージ付きで 404。',
      '<b>作成。</b> POST /tickets を加えます。ボディから Ticket をデコードし、model が空なら 400 で拒否し、ID を割り当てて 201 を返します。',
      '<b>エラー。</b> ErrNotFound を定義し、fmt.Errorf("ticket %s: %w", …) でラップします。1 か所で errors.Is を使って 404 に対応付けます。',
      '<b>ミドルウェア。</b> mux をログ用ミドルウェアで包み、リクエストごとに log/slog の行を 1 つ書きます (メソッド、パス、ステータス、所要時間)。',
      '<b>守りを固める。</b> http.ListenAndServe を、ReadHeaderTimeout と WriteTimeout を持つ http.Server に置き換え、SIGTERM でグレースフルに停止します。',
      '<b>テスト。</b> httptest.NewRecorder を使って 200、404、400、201 のテーブル駆動テストを書き、go test -race ./... を実行します。',
      '<b>出荷。</b> 2 段階の Dockerfile (CGO_ENABLED=0、FROM scratch) を書き、イメージのサイズを確認します。'
    ],
    starter: TGOLANG_STARTER.code,
    lang: 'javascript',
    done: [
      'GET /tickets/T1 が {"id":"T1","model":"RC-10","status":"repairing"} 付きで 200 を返す',
      'GET /tickets/NOPE は 404、model が空の POST は 400 を返す',
      'テーブルの行が 4 つ以上あり、go test -race ./... が通る',
      'どのリクエストもちょうど 1 行の構造化ログを書く',
      'サーバーにタイムアウトがあり、SIGTERM で処理中のリクエストを終わらせる',
      'コンテナイメージは FROM scratch でビルドされ、バイナリ 1 つで起動する'
    ],
    stretch: [
      'ステータスでの絞り込みを加える: GET /tickets?status=repairing。ジェネリックな Filter 関数を使う。',
      'r.Context() を遅いフェイクのリポジトリに渡し、300 ms でタイムアウトしたら 503 を返す。',
      '/healthz エンドポイントと、日本時間 (JST) で表示する "updated at" フィールドを加える。',
      '同じ Store インターフェースの裏でチケットを SQLite か PostgreSQL に保存し、テスト用にはメモリ版を残す。'
    ]
  }
};
