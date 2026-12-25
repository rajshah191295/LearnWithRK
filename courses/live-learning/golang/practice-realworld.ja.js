/* Go track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (order A17; goroutines 1,200 → 27,000, +8,600 an hour; 23:40 + 90 min = 01:10).
 * Model solutions sit under a `code` key so they stay in English. People and companies are fictional. */
(function () {
  var SOL = { code: {
    http: [
      'func health(w http.ResponseWriter, r *http.Request) {',
      '    w.Header().Set("Content-Type", "application/json")',
      '    json.NewEncoder(w).Encode(map[string]string{"status": "ok"})',
      '}',
      '',
      'func main() {',
      '    mux := http.NewServeMux()',
      '    mux.HandleFunc("GET /orders/{id}", getOrder)',
      '    mux.HandleFunc("GET /healthz", health)',
      '    srv := &http.Server{',
      '        Addr:              ":8080",',
      '        Handler:           logged(mux),',
      '        ReadHeaderTimeout: 5 * time.Second,',
      '        WriteTimeout:      10 * time.Second,',
      '    }',
      '    go func() {',
      '        if err := srv.ListenAndServe(); err != http.ErrServerClosed {',
      '            log.Fatal(err)',
      '        }',
      '    }()',
      '    stop := make(chan os.Signal, 1)',
      '    signal.Notify(stop, syscall.SIGTERM, os.Interrupt)',
      '    <-stop',
      '    ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)',
      '    defer cancel()',
      '    srv.Shutdown(ctx)   // finish open requests, refuse new ones',
      '}'
    ].join('\n'),
    leak: [
      'func TestQuoteNoLeak(t *testing.T) {',
      '    before := runtime.NumGoroutine()',
      '    for i := 0; i < 50; i++ {',
      '        ctx, cancel := context.WithTimeout(context.Background(), time.Millisecond)',
      '        quote(ctx)          // bank stub sleeps 20 ms: always times out',
      '        cancel()',
      '    }',
      '    time.Sleep(100 * time.Millisecond)  // let late senders finish',
      '    if after := runtime.NumGoroutine(); after > before+2 {',
      '        t.Fatalf("goroutines: before %d, after %d", before, after)',
      '    }',
      '}'
    ].join('\n'),
    ship: [
      'func ETA(start string, mins int) (string, error) {',
      '    t, err := time.Parse("15:04", start)',
      '    if err != nil {',
      '        return "", fmt.Errorf("start %q: %w", start, err)',
      '    }',
      '    return t.Add(time.Duration(mins) * time.Minute).Format("15:04"), nil',
      '}',
      '',
      'func TestETA(t *testing.T) {',
      '    tests := []struct {',
      '        name, start string',
      '        mins        int',
      '        want        string',
      '        wantErr     bool',
      '    }{',
      '        {"lunch", "12:00", 40, "12:40", false},',
      '        {"midnight", "23:40", 90, "01:10", false},',
      '        {"zero", "09:15", 0, "09:15", false},',
      '        {"bad input", "9am", 30, "", true},',
      '    }',
      '    for _, tt := range tests {',
      '        t.Run(tt.name, func(t *testing.T) {',
      '            got, err := ETA(tt.start, tt.mins)',
      '            if (err != nil) != tt.wantErr || got != tt.want {',
      '                t.Errorf("got %q, %v; want %q", got, err, tt.want)',
      '            }',
      '        })',
      '    }',
      '}'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'go-http-service': {
      quiz: [
        { q: 'GET /orders/A17 に一致し、ハンドラーが r.PathValue("id") で "A17" を読めるルートパターンはどれ?', o: ['"/orders/:id"', '"GET /orders/{id}"', '"GET /orders/*"', '"/orders?id"'], a: 1,
          why: 'Go 1.22 以降、ServeMux のパターンにはメソッドと {name} ワイルドカードを含められます。:id の形式は他のルーターのものです。' },
        { q: 'http.Server に ReadHeaderTimeout を設定するのはなぜ?', o: ['ゼロ値のサーバーにはタイムアウトがなく、遅いクライアントが接続をいつまでも保持できてしまうから', 'JSON のエンコードが速くなるから', 'Go の起動に必須だから', 'アップロードのサイズを制限するから'], a: 0,
          why: 'タイムアウトがないと、ヘッダーをとてもゆっくり送るクライアントが接続とそのゴルーチンを占有します。タイムアウトがサービスを守ります。' },
        { q: 'net/http におけるミドルウェアとは?', o: ['別のプロキシサーバー', 'データベース層', 'Go の特別なキーワード', 'ハンドラーを受け取り、それを包むハンドラーを返す関数'], a: 3,
          why: 'func(http.Handler) http.Handler は、内側のハンドラーの前後でコードを実行できます: ログ、認証、計測、リカバリー。' },
        { q: 'Go のフィールドは ID だが、JSON のキーは "id" にしたい。どうする?', o: ['フィールド名を id に変える', '型ごとに独自のエンコーダーを書く', '構造体タグ `json:"id"` を付ける', 'JSON のキーは常に自動で小文字になる'], a: 2,
          why: 'encoding/json はエクスポートされたフィールドしか見ません。タグでキー名を決めます。id に変えるとエンコーダーから見えなくなります。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> 本番公開の前に、Bento Hop の運用チームがロードバランサー用の <code>GET /healthz</code> エンドポイントと、SIGTERM での<b>グレースフルシャットダウン</b>を求めています。デプロイで処理中の注文が途切れないようにするためです。両方をサービスに追加してください。',
        hint: 'ListenAndServe をゴルーチンで動かし、チャネルでシグナルを待ってから、タイムアウト付きコンテキストで srv.Shutdown を呼びます。',
        solution: SOL.code.http,
        lang: 'javascript'
      }
    },
    'go-goroutine-leak': {
      quiz: [
        { q: 'ゴルーチンは 18:00 の 1,200 から 21:00 の 27,000 まで一定のペースで増えました。1 時間に何個リークしている?', o: ['25,800', '9,000', '8,600', '27,000'], a: 2,
          why: '27,000 − 1,200 = 25,800 個が 3 時間でリーク。1 時間あたり 8,600 個で、タイムアウトした見積もり 1 件につき 1 個です。' },
        { q: 'ワーカーのゴルーチンが永遠にブロックするのはなぜ?', o: ['もう誰も受信しないバッファなしチャネルに送信しているから', '銀行がまったく応答しないから', 'ガベージコレクターが止めたから', 'select picks cases at random'], a: 0,
          why: 'quote はタイムアウトで戻り、受信をやめました。バッファなしの送信には受信側が必要なので、遅れた送信は永遠に待ちます。' },
        { q: '25,800 個のゴルーチンがどこで止まっているかを示したツールは?', o: ['go vet', 'net/http/pprof のゴルーチンプロファイル', 'gofmt', 'レース検出器'], a: 1,
          why: 'ゴルーチンプロファイルは同じスタックのゴルーチンをまとめて数えるので、ブロックしたチャネル送信を直接指し示します。' },
        { q: 'バッファを足すだけより、callBank に ctx を渡すほうが良いのはなぜ?', o: ['どんな場合でもバッファが不要になるから', '銀行が速くなるから', 'select が不要になるから', '遅い銀行呼び出しそのものがタイムアウトで止まり、仕事と API の利用枠を節約できるから'], a: 3,
          why: 'バッファはゴルーチンが遅れて終われるようにし、ctx は時間どおりに終わらせます。両方でメモリを解放し、無駄な呼び出しを止めます。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> quote がゴルーチンをリークしたら失敗する回帰テストを書いてください。遅い銀行スタブに対してごく短いタイムアウトで 50 回呼び、前後の runtime.NumGoroutine() を比べます。',
        hint: '数える前に、遅れた送信側が終わる時間を少し与え、テストランナー自身のゴルーチンのために小さな余裕を持たせます。',
        solution: SOL.code.leak,
        lang: 'javascript'
      }
    },
    'go-ship-service': {
      quiz: [
        { q: '素朴な ETA は時刻の文字列計算で 23:40 に 90 分を足します。何を返し、正しい答えは?', o: ['01:10 で正しい', '25:10。正しくは 01:10', '24:70。正しくは 00:70', '23:130。正しくは 01:10'], a: 1,
          why: '40 + 90 = 130 分は 2 時間 10 分なので、素朴な計算では 25:10 になります。time.Time なら真夜中をまたいで 01:10 になります。' },
        { q: 'FROM scratch のイメージ向けに CGO_ENABLED=0 でビルドするのはなぜ?', o: ['レース検出器が有効になるから', 'バイナリが大きくなるが速くなるから', 'C ライブラリが不要な静的バイナリになり、scratch にはそれがないから', 'go test に必須だから'], a: 2,
          why: 'scratch は空っぽで、libc もありません。純粋な Go の静的バイナリなら、イメージ内の唯一のファイルとして動きます。' },
        { q: 'time.LoadLocation("Asia/Tokyo") が手元では動くのに、scratch のコンテナでは失敗する。一番簡単な直し方は?', o: ['import _ "time/tzdata" でタイムゾーンのデータベースを埋め込む', 'UTC を使い、手で 9 時間足す', 'コンテナを root で動かす', 'もっと大きな CPU に替える'], a: 0,
          why: 'scratch には zoneinfo ファイルがありません。tzdata を埋め込めばバイナリは自己完結します。手で 9 時間足すのは壊れやすいコードです。' },
        { q: 'テーブル駆動テストで得られるものは?', o: ['本番からの自動テストデータ', 'コンパイルの高速化', '決して失敗しないテスト', 'データとしてのケースと共通のテスト本体 1 つ、そして t.Run による名前付きサブテスト'], a: 3,
          why: 'ケースの追加は 1 行で、失敗の出力にはケース名 (TestETA/midnight) が出て、ロジックは 1 回だけ書けば済みます。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> "9am" のような不正な入力にはエラーを返すよう <code>ETA</code> を書き直し、テーブルに 0 分のケースと不正な入力のケースを加えてください。すべての行を通します。',
        hint: 'time.Parse は "15:04" のレイアウトに合わない文字列にエラーを返します。テーブルに wantErr の列を足します。',
        solution: SOL.code.ship,
        lang: 'javascript'
      }
    }
  });
})();
