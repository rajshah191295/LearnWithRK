/* Go track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (calls of 120 / 80 / 200 ms; channel buffer 3, ids 101–105; 300 ms timeout).
 * Model solutions sit under a `code` key so they stay in English. People and companies are fictional. */
(function () {
  var SOL = { code: {
    goroutines: [
      'func checkAll(urls []string) []int {',
      '    codes := make([]int, len(urls))',
      '    var wg sync.WaitGroup',
      '    for i, u := range urls {',
      '        wg.Add(1)',
      '        go func() {',
      '            defer wg.Done()',
      '            resp, err := http.Get(u)',
      '            if err != nil {',
      '                return            // codes[i] stays 0',
      '            }',
      '            resp.Body.Close()',
      '            codes[i] = resp.StatusCode  // own slot: no race',
      '        }()',
      '    }',
      '    wg.Wait()',
      '    return codes',
      '}'
    ].join('\n'),
    channels: [
      'func main() {',
      '    jobs := make(chan string, 10)',
      '    results := make(chan string)',
      '    var wg sync.WaitGroup',
      '    for w := 1; w <= 3; w++ {          // 3 workers',
      '        wg.Add(1)',
      '        go func() {',
      '            defer wg.Done()',
      '            for f := range jobs {',
      '                results <- fmt.Sprint("worker ", w, ": ", f)',
      '            }',
      '        }()',
      '    }',
      '    go func() {',
      '        for i := 1; i <= 6; i++ {',
      '            jobs <- fmt.Sprintf("photo-%d.jpg", i)',
      '        }',
      '        close(jobs)                    // sender closes',
      '    }()',
      '    go func() { wg.Wait(); close(results) }()',
      '    for r := range results {',
      '        fmt.Println(r)                 // 6 lines',
      '    }',
      '}'
    ].join('\n'),
    sync: [
      'type Cache struct {',
      '    mu sync.RWMutex',
      '    m  map[string]string',
      '}',
      '',
      'func (c *Cache) Get(k string) (string, bool) {',
      '    c.mu.RLock()',
      '    defer c.mu.RUnlock()',
      '    v, ok := c.m[k]',
      '    return v, ok',
      '}',
      '',
      'func (c *Cache) Load(ctx context.Context, k string) (string, error) {',
      '    if v, ok := c.Get(k); ok {',
      '        return v, nil',
      '    }',
      '    ctx, cancel := context.WithTimeout(ctx, 300*time.Millisecond)',
      '    defer cancel()',
      '    v, err := fetchFromDB(ctx, k)     // must honour ctx',
      '    if err != nil {',
      '        return "", fmt.Errorf("load %s: %w", k, err)',
      '    }',
      '    c.mu.Lock()',
      '    c.m[k] = v',
      '    c.mu.Unlock()',
      '    return v, nil',
      '}'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'go-goroutines': {
      quiz: [
        { q: '3 つの呼び出しが 120、80、200 ms かかります。1 つずつ実行した場合と、WaitGroup 付きのゴルーチンで始めた場合、それぞれおよそ何 ms?', o: ['200 ms と 400 ms', '400 ms と 133 ms', '400 ms と 200 ms', '400 ms と 400 ms'], a: 2,
          why: '1 つずつなら時間は足し算 (400 ms)。並行なら一番遅いものが終わった時点で待ちが終わります (200 ms)。' },
        { q: 'main がゴルーチンを始めて、wg.Wait() なしに戻ります。ゴルーチンはどうなる?', o: ['プログラムの終了とともに止まる', 'バックグラウンドで動き続ける', 'main が自動で待つ', '新しいプロセスに移される'], a: 0,
          why: 'main が戻るとプログラム全体が終わり、動いているゴルーチンもすべて終わります。Wait (や他の同期) が main を生かしておきます。' },
        { q: 'wg.Add(1) はどこに書く?', o: ['ゴルーチンの中の最初の行', '呼び出し側で、go 文の前', 'wg.Wait() の後', 'ループの後で 1 回だけ'], a: 1,
          why: 'Add をゴルーチンの中で呼ぶと、先に Wait が動いてカウンター 0 を見るかもしれません。go の前に Add、中で Done (defer) です。' },
        { q: '各ゴルーチンは自分の i について results[i] に書きます。ロックなしで安全なのはなぜ?', o: ['Go のスライスはスレッドセーフだから', '実行時にレース検出器が直すから', 'ゴルーチンは同時には動かないから', '要素が違えばメモリも違うので、同じ場所に書くゴルーチンがないから'], a: 3,
          why: 'データ競合は、同じメモリに 2 つのゴルーチンが触れ、少なくとも一方が書くときに起きます。別々の枠は重なりません。共有スライスへの append なら競合します。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> 運用チームが社内の URL 20 個を毎分確認したいと考えています。全部を同時に取得し、HTTP ステータスコードを同じ順で返す <code>checkAll(urls []string) []int</code> を書いてください (失敗した呼び出しは 0)。',
        hint: 'まず結果のスライスを作り、URL ごとに 1 つのゴルーチンが自分の添字に書き、WaitGroup で待ちます。レスポンスボディは必ず閉じます。',
        solution: SOL.code.goroutines,
        lang: 'javascript'
      }
    },
    'go-channels': {
      quiz: [
        { q: 'jobs := make(chan int, 3) には既に 101、102、103 が入っています。jobs <- 104 はどうなる?', o: ['場所を空けるため 101 を捨てる', 'panic する: チャネルが満杯', '受信側が値を取るまでブロックする', 'エラーを返す'], a: 2,
          why: '満杯のバッファ付きチャネルへの送信は待ちます。この背圧が、速い生産者を消費者の速さまで落とします。' },
        { q: 'done := make(chan string) のようなバッファなしチャネルの特徴は?', o: ['受信側が値を取るまで送信が待つ: 受け渡し', '値を 1 つ保持できる', '決してブロックしない', '使えるゴルーチンは 1 つだけ'], a: 0,
          why: 'バッファがないので送信側と受信側が出会います。データを渡すだけでなく、同期点にもなります。' },
        { q: 'チャネルを閉じるのは誰?', o: ['受信側のどれかが、終わったときに', 'ガベージコレクター', '使っているすべてのゴルーチン', '送信側が、もう値を送らなくなったときに'], a: 3,
          why: '受信側には値がまだ来るか分からず、閉じたチャネルへの送信は panic です。だから (ただ 1 つの) 送信側が閉じます。' },
        { q: 'select のループで、case <-timeout は何をもたらす?', o: ['プリンターのゴルーチンをキャンセルする', '2 秒以内にラベルが来なければ待つのをやめる手段', '表示が速くなる', '直前のジョブの再試行'], a: 1,
          why: 'select は先に準備ができた case を実行します。time.After は指定時間後に値を届けるチャネルを作るので、プリンターが止まっても main は固まりません。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> 写真 6 枚をちょうど 3 つのワーカーでリサイズします。ワーカープールを作ってください: jobs チャネル、results チャネル、ゴルーチン 3 つ。最後の range ループが終わるよう、すべて正しく閉じます。',
        hint: 'jobs は生産者が閉じます。別のゴルーチンが WaitGroup でワーカーを待ち、その後 results を閉じます。',
        solution: SOL.code.channels,
        lang: 'javascript'
      }
    },
    'go-sync-context': {
      quiz: [
        { q: '2 つのゴルーチンが 41 から同時に views++ を実行します。結果はどうなり得る?', o: ['必ず 43', '42 か 43: 更新が 1 つ消えることがある', '必ず 42', 'プログラムがコンパイルされない'], a: 1,
          why: 'views++ は読む・足す・書く、です。どちらかが書く前に両方が 41 を読むと、両方が 42 を書いて 1 回分が消えます。' },
        { q: 'お客さまより先にデータ競合を見つけるには?', o: ['go vet ./...', 'go mod verify', 'go test -race ./... (CI でも実行)', 'gofmt -race'], a: 2,
          why: 'go test (や go run / go build) の -race フラグはレース検出器を組み込み、実際に通った経路の同期されていないアクセスを報告します。' },
        { q: 'リクエストのコンテキストに 300 ms のタイムアウトがあります。時間切れになると、それを使うデータベースのクエリはどうなる?', o: ['ctx.Done() が閉じ、ドライバーがクエリをエラーで止める', 'Go ランタイムがクエリを強制終了する', '何も起きない: タイムアウトはログにしか影響しない', 'プログラムが panic する'], a: 0,
          why: 'キャンセルは協調的です。Done が閉じ、ctx を見ているコード (database/sql のドライバーなど) が早めに戻ります。ctx を無視するコードは動き続けます。' },
        { q: 'context.WithTimeout の直後に defer cancel() を呼ぶのはなぜ?', o: ['タイマーを開始するため', 'タイムアウトを延ばすため', 'テストでだけ必要', '期限前でも、仕事が終わった時点でコンテキストの資源を解放するため'], a: 3,
          why: 'cancel しないと、タイマーとコンテキストは期限か親の終了まで残ります。go vet は cancel の呼び忘れを報告します。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> 小さなリードスルーキャッシュを作ってください: <code>Get</code> は読み取りロックの下で読み、<code>Load</code> は 300 ms のタイムアウトでデータベースにフォールバックし、結果を書き込みロックの下で保存します。',
        hint: 'sync.RWMutex は複数の読み手か 1 つの書き手を許します。データベースを呼ぶ間はロックを持たないこと。',
        solution: SOL.code.sync,
        lang: 'javascript'
      }
    }
  });
})();
