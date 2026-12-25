/* Go track: Real world lessons (level 'pro'): a small HTTP service, a goroutine-leak incident, testing and shipping.
 * Uses the stage kit window.GOL from core.js. Each lesson's R(a, k) paints the full picture of step k.
 * Every class and id starts with tgolang- (CSS: realworld.css). People, companies and figures are fictional examples;
 * image sizes are example figures. */
(function () {
  'use strict';
  var K = window.GOL, I = K.I, svg = K.svg, wire = K.wire, esc = K.esc;
  var S = [];

  /* ======================= 11. A small HTTP service ======================= */
  var D11 = { STORE: [['A17', 'cooking', '12:40'], ['B02', 'delivered', '11:55']], HIT: 'A17', MISS: 'Z99' };
  var D11_ROW = D11.STORE.filter(function (r) { return r[0] === D11.HIT; })[0];
  if (!D11_ROW || D11.STORE.some(function (r) { return r[0] === D11.MISS; })) throw new Error('go-http-service: data drifted');
  var C11 = { code: {
    route: 'GET /orders/{id}', reqHit: 'GET /orders/' + D11.HIT, reqMiss: 'GET /orders/' + D11.MISS,
    pv: 'r.PathValue("id") → "' + D11.HIT + '"',
    json: '{"id":"' + D11_ROW[0] + '","status":"' + D11_ROW[1] + '","eta":"' + D11_ROW[2] + '"}',
    ok: '200 OK · application/json', nf: '404 · order not found',
    log: 'INFO req path=/orders/' + D11.HIT + ' took=2.1ms',
    srv: 'ReadHeaderTimeout: 5 * time.Second',
    tags: [['ID', '"id"'], ['Status', '"status"'], ['ETA', '"eta"']]
  } };
  var R11 = function (a, k) {
    K.on(a, 'tgolang-c11-cl', true);
    K.on(a, 'tgolang-c11-brief', k === 0);
    K.on(a, 'tgolang-c11-mw tgolang-c11-mx tgolang-c11-h tgolang-c11-w0 tgolang-c11-w1 tgolang-c11-w2', k >= 1);
    K.on(a, 'tgolang-c11-rq', k >= 2);
    a.text('tgolang-c11-rq', esc(k === 5 ? C11.code.reqMiss : C11.code.reqHit));
    K.tone(a, 'tgolang-c11-rq', k === 5 ? 'red' : 'blue');
    K.on(a, 'tgolang-c11-gr', k === 2);
    K.on(a, 'tgolang-c11-pv', k >= 3 && k <= 4);
    K.on(a, 'tgolang-c11-st tgolang-c11-w3', k >= 4);
    K.cls(a, 'tgolang-c11-r0', 'tgolang-hot', k === 4);
    K.on(a, 'tgolang-c11-js', k === 4);
    K.on(a, 'tgolang-c11-code', k === 4 || k === 5);
    a.text('tgolang-c11-code', esc(k === 5 ? C11.code.nf : C11.code.ok));
    K.tone(a, 'tgolang-c11-code', k === 5 ? 'red' : 'green');
    K.cls(a, 'tgolang-c11-mw', 'glow', k === 6);
    K.on(a, 'tgolang-c11-log', k === 6);
    K.tset(a, 'tgolang-c11-log', C11.code.log);
    K.on(a, 'tgolang-c11-to', k === 7);
    K.on(a, 'tgolang-c11-tg', k === 8);
    K.on(a, 'tgolang-c11-moral', k >= 9);
    if (k === 2) a.send('tgolang-c11-cl', 'tgolang-c11-mx', esc(C11.code.reqHit));
    if (k === 4) a.send('tgolang-c11-h', 'tgolang-c11-cl', '200');
    if (k === 5) a.send('tgolang-c11-h', 'tgolang-c11-cl', '404', 'bad');
  };
  S.push({
    level: 'pro', id: 'go-http-service', title: '小さな HTTP サービス', pillar: 'サービス', file: 'main.go',
    tag: 'クライアントが注文状況の API を求めています。Go の標準ライブラリだけで、<b>ルーティング</b>、<b>JSON</b>、<b>ログ</b>、本番用の<b>サーバー</b>がそろいます。',
    code: [
      '// orders-api · Sakura Systems (fictional)',
      'type Order struct {',
      '    ID     string `json:"id"`',
      '    Status string `json:"status"`',
      '    ETA    string `json:"eta"`',
      '}',
      '',
      'func getOrder(w http.ResponseWriter,',
      '    r *http.Request) {',
      '    id := r.PathValue("id") // Go 1.22+',
      '    o, ok := store.Get(id)',
      '    if !ok {',
      '        http.Error(w, "order not found",',
      '            http.StatusNotFound)',
      '        return',
      '    }',
      '    w.Header().Set("Content-Type",',
      '        "application/json")',
      '    json.NewEncoder(w).Encode(o)',
      '}',
      '',
      'func logged(h http.Handler) http.Handler {',
      '    f := func(w http.ResponseWriter,',
      '        r *http.Request) {',
      '        start := time.Now()',
      '        h.ServeHTTP(w, r)',
      '        slog.Info("req", "path", r.URL.Path,',
      '            "took", time.Since(start))',
      '    }',
      '    return http.HandlerFunc(f)',
      '}',
      '',
      'mux := http.NewServeMux()',
      'mux.HandleFunc("GET /orders/{id}",',
      '    getOrder)',
      'srv := &http.Server{Addr: ":8080",',
      '    Handler:           logged(mux),',
      '    ReadHeaderTimeout: 5 * time.Second,',
      '}',
      'log.Fatal(srv.ListenAndServe())'
    ].join('\n'),
    html: svg(wire('tgolang-c11-w0', 'M 166 62 L 196 62') + wire('tgolang-c11-w1', 'M 326 62 L 356 62') +
        wire('tgolang-c11-w2', 'M 546 62 L 576 62') + wire('tgolang-c11-w3', 'M 680 120 L 680 146')) +
      K.box('tgolang-c11-cl', 20, 30, 146, '<div class="tgolang-hd">Bento Hop アプリ</div><div class="tgolang-sub">お客さまが注文を確認</div>', 'gray') +
      I('tgolang-c11-mw', 200, 20, '<div class="tgolang-hd">logged</div><div class="tgolang-sub">ミドルウェア: すべてのリクエストを包む</div>', { w: 126, h: 190, cls: 'card amber tgolang-tall hidden' }) +
      K.box('tgolang-c11-mx', 360, 30, 186, '<div class="tgolang-hd">ServeMux</div>' + K.code(C11.code.route), 'purple') +
      K.box('tgolang-c11-h', 580, 30, 200, '<div class="tgolang-hd">getOrder</div><div class="tgolang-sub">1 つのルートのハンドラー</div>', 'blue') +
      K.box('tgolang-c11-st', 580, 150, 200, '<div class="tgolang-hd">store</div>' +
        D11.STORE.map(function (r, i) { return K.field('tgolang-c11-r' + i, r[0], r[1]); }).join(''), 'gray') +
      K.chip('tgolang-c11-rq', 20, 130, '', 'blue') +
      K.note('tgolang-c11-gr', 360, 120, 200, 'net/http はリクエストごとに<b>専用のゴルーチン</b>で処理します。', 'blue') +
      K.chip('tgolang-c11-pv', 360, 120, esc(C11.code.pv), 'amber') +
      K.box('tgolang-c11-js', 20, 276, 520, '<div class="tgolang-hd">レスポンスボディ</div>' + K.code(C11.code.json), 'green') +
      K.chip('tgolang-c11-code', 20, 176, '', 'green') +
      K.note('tgolang-c11-brief', 200, 276, 580, '東京のランチ配達スタートアップ Bento Hop (架空) が、Sakura Systems に注文状況の API を依頼します。エンドポイント 1 つ、小さなチーム、低い運用コスト。', 'gray') +
      K.term('tgolang-c11-log', 20, 276, 520) +
      K.note('tgolang-c11-to', 20, 276, 760, 'ゼロ値の http.Server には<b>タイムアウトがありません</b>。遅いクライアントが接続をいつまでも保持できます。設定するもの: ' + esc(C11.code.srv) + ' (必要に応じて読み取り・書き込みのタイムアウトも)。', 'red') +
      K.box('tgolang-c11-tg', 20, 268, 520, '<div class="tgolang-hd">構造体タグ: Go のフィールド → JSON のキー</div>' +
        C11.code.tags.map(function (r, i) { return K.field('tgolang-c11-t' + i, r[0], esc(r[1])); }).join(''), 'purple') +
      K.moral('tgolang-c11-moral', 'net/http、encoding/json、log/slog: 標準ライブラリだけで本物のサービス'),
    steps: K.steps(R11, [
      [[0], 'クライアントからの依頼: Bento Hop (架空) は、お客さまがランチの注文を確認できるようにしたいと考えています。範囲もチームも小さく、低コストで。', 3800, 'tgolang-c11-brief'],
      [[32, 33, 34], '<b>http.ServeMux</b> がリクエストを振り分けます。Go 1.22 以降、パターンにメソッドとワイルドカードを書けます: GET /orders/{id}。', 4000, 'tgolang-c11-mx'],
      [[35, 36, 39], 'リクエストが届き、ミドルウェアを通って mux へ進みます。net/http はリクエストごとに<b>専用のゴルーチン</b>で動かします。', 4000, 'tgolang-c11-rq'],
      [[9], '<b>r.PathValue("id")</b> は URL からワイルドカードを読みます。注文 ID は A17 です。', 3400, 'tgolang-c11-pv'],
      [[10, 16, 17, 18], 'ハンドラーは注文を見つけ、正しい Content-Type で JSON に<b>エンコード</b>します: 200 OK。', 3800, 'tgolang-c11-js'],
      [[11, 12, 13, 14], 'Z99 のような未知の ID には短いメッセージ付きで <b>404</b> を返し、ハンドラーは早めに戻ります。', 3600, 'tgolang-c11-code'],
      [[21, 22, 23, 24, 25, 26, 27, 28, 29, 30], '<b>ミドルウェア</b>はハンドラーを包むハンドラーです。logged は各リクエストの時間を計り、<b>log/slog</b> で構造化ログを 1 行書きます。', 4200, 'tgolang-c11-log'],
      [[35, 36, 37, 38], 'サーバーの<b>タイムアウト</b>は必ず設定します。ゼロ値の http.Server は遅いクライアントを永遠に待ち、攻撃に悪用され得ます。', 4000, 'tgolang-c11-to'],
      [[1, 2, 3, 4, 5], '<b>構造体タグ</b>は Go のフィールド名を JSON のキーに対応付けます。API は小文字の "id" を使い、Go のフィールドはエクスポートされたままです。', 4000, 'tgolang-c11-tg'],
      [[32], 'ルーティング、JSON、ログ、守りを固めたサーバーを<b>フレームワークなし</b>で。必要になったときだけ後から加えます。', 3600]
    ])
  });

  /* ======================= 12. Incident: the goroutine leak ======================= */
  var D12 = { BASE: 1200, PER_HOUR: 8600, HOURS: ['18:00', '19:00', '20:00', '21:00'], LIMIT_S: 1, BANK_S: 5 };
  var D12_COUNTS = D12.HOURS.map(function (h, i) { return D12.BASE + D12.PER_HOUR * i; });
  var D12_LEAKED = D12_COUNTS[3] - D12.BASE;
  if (D12_COUNTS.join() !== '1200,9800,18400,27000' || D12_LEAKED !== 25800) throw new Error('go-goroutine-leak: data drifted');
  var fmtN = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var X12 = function (s) { return 430 + s * 55; };
  var C12 = { code: {
    pprof: 'GET /debug/pprof/goroutine?debug=1\ngoroutine profile: total ' + D12_COUNTS[3] + '\n' + D12_LEAKED + ' @ … chansend1 … quote.func1',
    fix1: 'ch := make(chan Rate, 1)', fix2: 'go func() { ch <- callBank(ctx) }()',
    rate: '+' + fmtN(D12.PER_HOUR) + ' goroutines / hour'
  } };
  var R12 = function (a, k) {
    K.on(a, 'tgolang-c12-ct', true);
    D12_COUNTS.forEach(function (c, i) {
      var h = Math.round(c / D12_COUNTS[3] * 150);
      K.on(a, 'tgolang-c12-k' + i + ' tgolang-c12-x' + i, true);
      a.css('tgolang-c12-k' + i + 'c', 'height', h + 'px');
      a.css('tgolang-c12-k' + i + 'v', 'bottom', (h + 4) + 'px');
      K.cls(a, 'tgolang-c12-k' + i, 'glow', k === 5 && i > 0);
    });
    K.on(a, 'tgolang-c12-al', k === 0);
    K.on(a, 'tgolang-c12-pp', k === 1);
    K.tset(a, 'tgolang-c12-pp', C12.code.pprof);
    var tl = k >= 2 && k <= 7;
    K.on(a, 'tgolang-c12-ax tgolang-c12-l0 tgolang-c12-l1 tgolang-c12-t0 tgolang-c12-t1 tgolang-c12-t2', tl);
    K.on(a, 'tgolang-c12-hb', tl);
    a.text('tgolang-c12-hb', k >= 3 ? 'quote: タイムアウト' : 'quote: 待機中');
    K.on(a, 'tgolang-c12-gb', tl);
    var gw = k === 7 ? D12.LIMIT_S : k >= 4 ? D12.BANK_S : k === 3 ? D12.LIMIT_S + 1.5 : D12.LIMIT_S;
    a.css('tgolang-c12-gb', 'width', (gw * 55) + 'px');
    a.text('tgolang-c12-gb', k === 7 ? '停止' : 'callBank()');
    K.tone(a, 'tgolang-c12-gb', k === 6 ? 'green' : k === 7 ? 'green' : 'blue');
    K.on(a, 'tgolang-c12-stk', k >= 4 && k <= 5);
    K.on(a, 'tgolang-c12-ex', k === 6 || k === 7);
    a.text('tgolang-c12-ex', k === 7 ? '1 秒でゴルーチン終了' : '送信はバッファに入り、ゴルーチン終了');
    a.move('tgolang-c12-ex', k === 7 ? X12(1) + 8 : X12(5) - 150, 312);
    K.on(a, 'tgolang-c12-rate', k === 5);
    K.on(a, 'tgolang-c12-f1', k >= 6);
    K.on(a, 'tgolang-c12-f2', k >= 7);
    K.on(a, 'tgolang-c12-pv', k === 8);
    K.on(a, 'tgolang-c12-moral', k >= 9);
  };
  S.push({
    level: 'pro', id: 'go-goroutine-leak', title: 'インシデント: ゴルーチンリーク', pillar: '運用', file: 'quote.go',
    tag: '決済サービスが少しずつメモリを食っていきます。原因は<b>決して終わらない</b>ゴルーチン。pprof で見つけ、バッファと<b>コンテキスト</b>で直し、テストで再発を防ぎます。',
    code: [
      '// quote.go · Kumo Pay FX (fictional)',
      '// BEFORE: leaks one goroutine per timeout',
      'func quote(ctx context.Context) (Rate,',
      '    error) {',
      '    ch := make(chan Rate)   // no buffer',
      '    go func() { ch <- callBank() }()',
      '    select {',
      '    case r := <-ch:',
      '        return r, nil',
      '    case <-ctx.Done():      // 1 s limit',
      '        return Rate{}, ctx.Err()',
      '    }',
      '}',
      '',
      '// FIX 1: room for the late answer',
      'ch := make(chan Rate, 1)',
      '// FIX 2: the bank call stops too',
      'go func() { ch <- callBank(ctx) }()',
      '',
      '// GET /debug/pprof/goroutine?debug=1',
      '// goroutine profile: total 27000',
      '// 25800 @ … chansend1 … quote.func1',
      '',
      '// guard: a test that compares',
      '// runtime.NumGoroutine() before/after'
    ].join('\n'),
    html: K.label('tgolang-c12-ct', 20, 12, '<b>go_goroutines</b> · 金曜日、JST') +
      D12_COUNTS.map(function (c, i) {
        return I('tgolang-c12-k' + i, 30 + i * 78, 40, '<div class="tgolang-col" id="tgolang-c12-k' + i + 'c" style="--c: var(--' + (i ? 'red' : 'blue') + ')"></div>' +
          '<div class="tgolang-colv" id="tgolang-c12-k' + i + 'v">' + fmtN(c) + '</div>', { w: 58, h: 176, cls: 'tgolang-colbox hidden' }) +
          I('tgolang-c12-x' + i, 34 + i * 78, 222, D12.HOURS[i], { cls: 'tgolang-tick hidden' });
      }).join('') +
      K.box('tgolang-c12-al', 360, 16, 420, '<div class="tgolang-hd">アラート · 21:00 JST</div>見積もりサービスのメモリが増え続け、今日はポッドが 2 回再起動しました。決済は動いていますが遅くなっています。', 'red') +
      K.term('tgolang-c12-pp', 360, 16, 420) +
      I('tgolang-c12-ax', X12(0), 300, '', { w: 330, cls: 'tgolang-axis hidden' }) +
      K.label('tgolang-c12-l0', 360, 222, 'ハンドラー') + K.label('tgolang-c12-l1', 360, 262, 'ゴルーチン') +
      I('tgolang-c12-t0', X12(0) - 6, 306, '0 s', { cls: 'tgolang-tick hidden' }) +
      I('tgolang-c12-t1', X12(D12.LIMIT_S) - 6, 306, D12.LIMIT_S + ' s', { cls: 'tgolang-tick hidden' }) +
      I('tgolang-c12-t2', X12(D12.BANK_S) - 6, 306, D12.BANK_S + ' s', { cls: 'tgolang-tick hidden' }) +
      I('tgolang-c12-hb', X12(0), 218, '', { w: D12.LIMIT_S * 55 + 100, cls: 'tgolang-bar amber hidden' }) +
      I('tgolang-c12-gb', X12(0), 258, '', { w: 55, cls: 'tgolang-bar blue hidden' }) +
      I('tgolang-c12-stk', X12(D12.BANK_S), 258, '停止中', { w: 60, cls: 'tgolang-bar red hidden' }) +
      K.chip('tgolang-c12-ex', X12(5) - 150, 312, '', 'green') +
      K.chip('tgolang-c12-rate', 360, 130, esc(C12.code.rate), 'red') +
      K.box('tgolang-c12-f1', 20, 250, 320, '<div class="tgolang-hd">修正 1 · バッファを 1 つ</div>' + K.code(C12.code.fix1), 'green') +
      K.box('tgolang-c12-f2', 20, 322, 320, '<div class="tgolang-hd">修正 2 · ctx を下へ渡す</div>' + K.code(C12.code.fix2), 'green') +
      K.note('tgolang-c12-pv', 360, 220, 420, '<b>再発防止:</b> ゴルーチンが残ったら失敗するテスト、go_goroutines のアラート、チームで共有する非難しないポストモーテム。', 'purple') +
      K.moral('tgolang-c12-moral', '始めたゴルーチンには、必ず終わる道を用意する'),
    steps: K.steps(R12, [
      [[0], '金曜 21:00 JST: Kumo Pay (架空) の為替見積もりサービスが膨らみ続けています。ゴルーチンは 3 時間で <b>1,200 → 27,000</b>。', 4200, 'tgolang-c12-al'],
      [[19, 20, 21], '<b>pprof</b> のゴルーチンプロファイルは同じスタックをまとめます: <b>25,800</b> 個のゴルーチンが quote の中のチャネル送信で待っています。', 4200, 'tgolang-c12-pp'],
      [[2, 3, 4, 5], 'quote は毎回ゴルーチンを 1 つ起動し、銀行を呼んで、答えを<b>バッファなし</b>チャネルで送ります。', 3800],
      [[9, 10], '今日は銀行が遅い。<b>1 秒</b>でコンテキストが終わり、quote はタイムアウトを返し、もう誰も ch から受信しません。', 4000, 'tgolang-c12-hb'],
      [[5], '5 秒後に銀行が応答します。送信には受信側がいないので、ゴルーチンはメモリを抱えたまま<b>永遠にブロック</b>します。', 4000, 'tgolang-c12-stk'],
      [[5, 9], 'タイムアウト 1 回につきリーク 1 つ。1 時間に 8,600 回のタイムアウトなら、1 時間に <b>+8,600 個</b>のゴルーチンです。グラフとぴったり一致します。', 4200, 'tgolang-c12-rate'],
      [[14, 15], '<b>修正 1:</b> バッファを 1 つ。遅れた送信が成功してゴルーチンが終わり、ガベージコレクターが解放します。', 4000, 'tgolang-c12-f1'],
      [[16, 17], '<b>修正 2:</b> callBank に ctx を渡します。銀行呼び出し自体が 1 秒で止まり、銀行 API の利用枠も節約できます。', 4000, 'tgolang-c12-f2'],
      [[23, 24], 'そして再発を防ぎます: リークのテスト、ゴルーチン数のアラート、<b>非難しないポストモーテム</b>。', 3800, 'tgolang-c12-pv'],
      [[5], '始めたゴルーチンには、<b>必ず終わる道</b>を用意します。', 3200]
    ])
  });

  /* ======================= 13. Testing and shipping ======================= */
  var D13 = { CASES: [['lunch', '12:00', 40, '12:40'], ['midnight', '23:40', 90, '01:10']], BUILD_MB: 800, FINAL_MB: 12 };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var naive = function (st, m) { var h = +st.slice(0, 2), mm = +st.slice(3) + m; return pad(h + Math.floor(mm / 60)) + ':' + pad(mm % 60); };
  var fixed = function (st, m) { var t = (+st.slice(0, 2) * 60 + +st.slice(3) + m) % 1440; return pad(Math.floor(t / 60)) + ':' + pad(t % 60); };
  var D13_NAIVE = D13.CASES.map(function (c) { return naive(c[1], c[2]); });
  var D13_FIXED = D13.CASES.map(function (c) { return fixed(c[1], c[2]); });
  if (D13_NAIVE.join() !== '12:40,25:10' || D13_FIXED.join() !== D13.CASES.map(function (c) { return c[3]; }).join()) throw new Error('go-ship-service: data drifted');
  var C13 = { code: {
    rows: D13.CASES.map(function (c) { return [c[0], c[1] + ' +' + c[2] + ' → ' + c[3]]; }),
    fail: '--- FAIL: TestETA/midnight\n    got ' + D13_NAIVE[1] + ', want ' + D13.CASES[1][3] + '\nFAIL',
    pass: 'ok   example.com/orders-api   0.012s',
    fix: 't, _ := time.Parse("15:04", start)\nreturn t.Add(time.Duration(mins) *\n    time.Minute).Format("15:04")',
    ci: [['go vet ./...', '✓'], ['go test -race ./...', '✓'], ['go build', '✓']],
    build: 'golang:1.24 AS build', final: 'FROM scratch',
    tzBad: 'err: unknown time zone Asia/Tokyo', tzOk: 'import _ "time/tzdata"\n2026-12-25 12:40 JST ✓'
  } };
  var R13 = function (a, k) {
    K.on(a, 'tgolang-c13-tb', true);
    D13.CASES.forEach(function (c, i) {
      var st = k === 0 ? '…' : k === 1 && i === 1 ? 'FAIL' : 'PASS';
      a.text('tgolang-c13-r' + i + 'v', st);
      K.cls(a, 'tgolang-c13-r' + i, 'tgolang-badf', st === 'FAIL');
      K.cls(a, 'tgolang-c13-r' + i, 'tgolang-goodf', st === 'PASS');
    });
    K.on(a, 'tgolang-c13-out', k === 1 || k === 2);
    K.err2(a, 'tgolang-c13-out', k === 1 ? C13.code.fail : C13.code.pass, k === 2);
    K.on(a, 'tgolang-c13-fx', k === 2);
    K.on(a, 'tgolang-c13-ci', k >= 3);
    K.on(a, 'tgolang-c13-b1', k >= 4);
    K.on(a, 'tgolang-c13-b2 tgolang-c13-wb', k >= 5);
    K.on(a, 'tgolang-c13-tz', k === 6 || k === 7);
    K.err2(a, 'tgolang-c13-tz', k === 6 ? C13.code.tzBad : C13.code.tzOk, k === 7);
    K.on(a, 'tgolang-c13-ho', k === 8);
    K.on(a, 'tgolang-c13-moral', k >= 9);
  };
  S.push({
    level: 'pro', id: 'go-ship-service', title: 'Go サービスのテストと出荷', pillar: 'デリバリー', file: 'eta_test.go',
    tag: 'サービスをクライアントに渡す前に: <b>テーブル駆動テスト</b>、CI の<b>レース検出器</b>、小さな<b>コンテナイメージ</b>、そして日本ならではの落とし穴、タイムゾーン。',
    code: [
      '// eta_test.go · Sakura Systems (fictional)',
      'func TestETA(t *testing.T) {',
      '    tests := []struct {',
      '        name, start string',
      '        mins        int',
      '        want        string',
      '    }{',
      '        {"lunch", "12:00", 40, "12:40"},',
      '        {"midnight", "23:40", 90, "01:10"},',
      '    }',
      '    for _, tt := range tests {',
      '        t.Run(tt.name, func(t *testing.T) {',
      '            got := ETA(tt.start, tt.mins)',
      '            if got != tt.want {',
      '                t.Errorf("got %s, want %s",',
      '                    got, tt.want)',
      '            }',
      '        })',
      '    }',
      '}',
      '// $ go vet ./... && go test -race ./...',
      '',
      '// Dockerfile (two stages)',
      '// FROM golang:1.24 AS build',
      '// RUN CGO_ENABLED=0 go build -o /app .',
      '// FROM scratch',
      '// COPY --from=build /app /app',
      '// ENTRYPOINT ["/app"]',
      '',
      'import _ "time/tzdata"  // embed zones',
      'jst, err :=',
      '    time.LoadLocation("Asia/Tokyo")'
    ].join('\n'),
    html: svg(wire('tgolang-c13-wb', 'M 586 196 L 610 196')) +
      K.box('tgolang-c13-tb', 20, 16, 360, '<div class="tgolang-hd">テストテーブル: TestETA</div>' +
        C13.code.rows.map(function (r, i) { return K.field('tgolang-c13-r' + i, esc(r[0]) + ' · ' + esc(r[1]), ''); }).join(''), 'blue') +
      K.err('tgolang-c13-out', 20, 130, 360) +
      K.box('tgolang-c13-fx', 20, 222, 360, '<div class="tgolang-hd">修正: 計算は time パッケージに任せる</div>' + K.code(C13.code.fix), 'green') +
      K.box('tgolang-c13-ci', 410, 16, 370, '<div class="tgolang-hd">プッシュごとの CI</div>' +
        C13.code.ci.map(function (r, i) { return K.field('tgolang-c13-c' + i, esc(r[0]), '<span class="tgolang-yes">' + r[1] + '</span>'); }).join(''), 'purple') +
      K.box('tgolang-c13-b1', 410, 160, 176, '<div class="tgolang-hd">ビルドステージ</div>' + K.code(C13.code.build, '', true) +
        '<div class="tgolang-sub">≈ ' + D13.BUILD_MB + ' MB (ツールチェーン一式込み)</div>', 'gray') +
      K.box('tgolang-c13-b2', 612, 160, 168, '<div class="tgolang-hd">最終イメージ</div>' + K.code(C13.code.final, '', true) +
        '<div class="tgolang-sub">≈ ' + D13.FINAL_MB + ' MB: /app だけ</div>', 'green') +
      K.err('tgolang-c13-tz', 410, 290, 370) +
      K.box('tgolang-c13-ho', 20, 222, 360, '<div class="tgolang-hd">大阪のクライアントチームへの引き継ぎ</div>' +
        '<div class="tgolang-sub">✓ README: 実行、テスト、デプロイ<br>✓ ロードバランサー用の /healthz<br>✓ SIGTERM でのグレースフルシャットダウン<br>✓ 日本語と英語の運用手順書</div>', 'amber') +
      K.moral('tgolang-c13-moral', 'テスト済み、小さく、自己完結: 引き継ぎの準備完了'),
    steps: K.steps(R13, [
      [[1, 2, 3, 4, 5, 6, 7, 8, 9], '<b>テーブル駆動テスト</b>はケースをデータとして並べます: 名前、入力、期待する出力。ケースの追加は 1 行です。', 3800],
      [[10, 11, 12, 13, 14, 15, 16, 17], '<b>t.Run</b> は各行を名前付きサブテストとして実行します。"lunch" は通りますが、"midnight" は失敗: コードの答えは <b>25:10</b> です。', 4000, 'tgolang-c13-out'],
      [[12], 'バグは時刻の文字列計算でした。<b>time.Parse</b> と <b>Add</b> なら真夜中を正しくまたぎます: 01:10。両方とも通ります。', 4000, 'tgolang-c13-fx'],
      [[20], 'CI はプッシュのたびに、何かをビルドする前に <b>go vet</b> (怪しいコードの検出) と <b>go test -race</b> を実行します。', 3600, 'tgolang-c13-ci'],
      [[22, 23, 24], '2 段階の Dockerfile は、Go のフルイメージでビルドします。<b>CGO_ENABLED=0</b> で C ライブラリ不要の静的バイナリになります。', 4000, 'tgolang-c13-b1'],
      [[25, 26, 27], '最終ステージは <b>FROM scratch</b> で始まります: 空のイメージにファイル 1 つ。この例では約 12 MB で、パッチを当てる対象もほとんどありません。', 4000, 'tgolang-c13-b2'],
      [[30, 31], 'コンテナの中で注文の ETA が壊れます。scratch にはタイムゾーンのファイルがないので、<b>Asia/Tokyo</b> を読み込めません。', 3800, 'tgolang-c13-tz'],
      [[29], '<b>time/tzdata</b> を import すると、タイムゾーンのデータベースがバイナリに埋め込まれます。HTTPS を呼ぶなら CA 証明書もコピーします。', 4000, 'tgolang-c13-tz'],
      [[0], 'クライアントへの引き継ぎ: README、ヘルスチェック、<b>グレースフルシャットダウン</b>、日本語と英語の運用手順書。', 3800, 'tgolang-c13-ho'],
      [[20, 29], 'テスト済み、小さく、自己完結: <b>引き継ぎの準備完了</b>です。', 3200]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'go-http-service': {
      facts: [['http.ServeMux のパターン', 'r.PathValue と組み合わせる "GET /orders/{id}" (Go 1.22 以降)'], ['http.Handler', 'ServeHTTP(w, r) を持つインターフェース'],
        ['ミドルウェア', 'func(http.Handler) http.Handler'], ['log/slog', '標準ライブラリの構造化ログ (Go 1.21 以降)'],
        ['srv.Shutdown(ctx)', 'グレースフルな停止: 処理中のリクエストは終わらせ、新規は断る']],
      pitfalls: ['http.ListenAndServe を直接使うこと: タイムアウトのないサーバーになります。',
        'w.WriteHeader の呼び出しやヘッダー設定の前にボディを書くこと: ヘッダーはもう送られています。',
        '外部呼び出しに既定の http.Client を使うこと: タイムアウトがありません。Timeout を設定したクライアントを作ります。'],
      uses: ['社内 API やモバイルアプリのバックエンド。', 'Webhook の受信や、コンテナ 1 つで動く小さな管理サービス。'],
      interview: [{ q: '多くの Go チームが Web フレームワークなしで始めるのはなぜ?', a: 'net/http には既にメソッドとワイルドカード付きのルーティング、ハンドラーを包むミドルウェア、本番品質のサーバーがあり、残りは encoding/json と log/slog がカバーします。依存が少なく、更新も楽です。' },
        { q: 'リクエストを落とさずに Go の HTTP サーバーを止めるには?', a: 'SIGTERM を受け取り、タイムアウト付きコンテキストで srv.Shutdown を呼びます。新しい接続の受け付けをやめ、処理中のリクエストが終わるのを待ちます。' }]
    },
    'go-goroutine-leak': {
      facts: [['net/http/pprof', 'import すると /debug/pprof のプロファイルを提供 (内部用ポートに置く)'],
        ['goroutine profile', '同じスタックのゴルーチンをまとめ、数を表示'], ['runtime.NumGoroutine()', '現在のゴルーチン数'],
        ['バッファ付きの結果チャネル', 'make(chan T, 1) なら遅れた送信側も終われる'], ['コンテキストの伝播', 'ブロックし得るすべての呼び出しに ctx を渡す']],
      pitfalls: ['pprof を公開ポートで出すこと: 内部情報が漏れ、CPU も使います。localhost か管理用ポートに限定します。',
        '数時間ごとにポッドを再起動すると、症状は「直り」ますが、トラフィックが増えるまでリークが隠れます。',
        'チャネルだけ直して ctx を渡さないこと: 遅い呼び出しは動き続け、お金もかかり続けます。'],
      uses: ['長時間動く Go サービスのインシデントレビュー。', 'レイテンシーだけでなく、ゴルーチン数も見張る負荷テスト。'],
      interview: [{ q: 'ゴルーチンリークとは何で、どう見つける?', a: '決して終わらないゴルーチンのことで、たいていチャネルやタイムアウトのない呼び出しでブロックしています。ゴルーチン数の推移を見て、pprof のゴルーチンプロファイルでどこで止まっているかを読みます。' },
        { q: 'make(chan T, 1) でこのリークが直るのはなぜ?', a: 'ワーカーが送る値はちょうど 1 つです。バッファが 1 つあれば、誰も受信しなくても送信は必ず完了するので、ゴルーチンは終わって回収されます。' }]
    },
    'go-ship-service': {
      facts: [['テーブル駆動テスト', '構造体のスライスとしてのケース + ケースごとの t.Run'], ['go vet', '怪しいコードを見つける (書式指定子、cancel の呼び忘れ、ロックのコピー)'],
        ['CGO_ENABLED=0', '純粋な Go の静的バイナリ。scratch や distroless のイメージで動く'], ['time/tzdata', 'タイムゾーンのデータベースをバイナリに埋め込む'],
        ['go test -cover', 'パッケージごとの文のカバレッジを表示']],
      pitfalls: ['FROM scratch には CA 証明書もタイムゾーンもシェルもありません。必要に応じて証明書をコピーし、tzdata を埋め込みます。',
        '文字列での時刻計算 ("23:40" + 90) は真夜中や月末で壊れます。time.Time と Add を使います。',
        '基準時刻 (Mon Jan 2 15:04:05 2006) 以外のレイアウトで日付を整形すると、でたらめが表示されます。'],
      uses: ['運用チームが小さくパッチしやすいイメージを望むクライアント案件。', 'どこで動いていても日本時間 (JST) を表示するサービス。'],
      interview: [{ q: 'テーブル駆動テストとは何で、なぜ Go でよく使われる?', a: 'テストケースをデータ (入力と期待する出力) として並べ、t.Run でループします。ケースの追加は 1 行、失敗にはケース名が出て、テストのロジックは 1 回書くだけです。' },
        { q: 'time.LoadLocation("Asia/Tokyo") が手元では動くのに本番で失敗することがあるのはなぜ?', a: 'システムの zoneinfo ファイルを読むためで、scratch のような最小イメージにはそれがありません。time/tzdata を import する (またはイメージに tzdata を入れる) とデータベースが埋め込まれます。' }]
    }
  });
})();
