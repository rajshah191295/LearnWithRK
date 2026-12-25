/* C# & .NET track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (400 req/s x 0.3 s = 120; 8% net 5,670 tax 453; total 14,384; 8 routes).
 * Tax content is general education only: check the official National Tax Agency guidance.
 * Solutions are C#, shown with the 'java' highlighter. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'incident-sync-over-async': {
    quiz: [
      { q: 'p95 レイテンシが 9,000 ms なのに、CPU は 20% しかありません。まず何を疑う？', o: ['サーバーにもっと速い CPU が必要', 'JIT が遅すぎる', 'データベースのインデックスが多すぎる', 'リクエストが何か（ブロックされたスレッドなど）を待っている'], a: 3,
        why: 'CPU が空いているのに遅いのは、計算ではなく待っているからです。ブロックされたスレッド、ロック、遅い依存先がよくある原因です。' },
      { q: '毎秒 400 リクエストで、ブロックする呼び出しが 1 回 0.3 秒なら、同時にブロックされるスレッドはおよそいくつ？', o: ['120', '8', '400', '1,333'], a: 0,
        why: 'リトルの法則：400 x 0.3 = 120。コア数ほどで始まるプールでは追いつけず、リクエストが行列になります。' },
      { q: 'リクエストハンドラー内の http.GetStringAsync(url).Result の正しい直し方は？', o: ['スレッドプールの最小数を 500 に上げる', 'Task.Run で包む', 'ハンドラーを async にして呼び出しを await する', 'リトライのループを追加する'], a: 2,
        why: 'await は呼び出し中にスレッドを解放します。ほかの選択肢は問題を隠すか、悪化させます。' },
      { q: 'ブレームレスなポストモーテムに入れるべき項目はどれ？', o: ['.Result を書いた開発者の名前', 'タイムライン、根本原因、担当者と期日付きのフォローアップ', '最終的な修正だけ', 'サービスが復旧したなら何もいらない'], a: 1,
        why: 'ポストモーテムは人を責めるためではなく、システムを良くするためのものです：何が起き、なぜ起き、何を変えるか、担当者とともに。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> このメソッドのブロッキングを見つけて直してください：<code>public Order Load(int id) { var json = _http.GetStringAsync($"/orders/{id}").Result; return JsonSerializer.Deserialize&lt;Order&gt;(json)!; }</code>。呼び出し元は ASP.NET Core のエンドポイントです。',
      hint: 'シグネチャを Task&lt;Order&gt; を返すように変え、呼び出しを await し、CancellationToken を渡し、呼び出し元も await するように直します。',
      solution: 'public async Task<Order> LoadAsync(int id, CancellationToken ct)\n{\n    var json = await _http.GetStringAsync($"/orders/{id}", ct);\n    return JsonSerializer.Deserialize<Order>(json)!;\n}\n\n// caller\napp.MapGet("/orders/{id}", async (int id, OrderClient c, CancellationToken ct) =>\n    Results.Ok(await c.LoadAsync(id, ct)));',
      lang: 'java'
    }
  },
  'invoice-japan': {
    quiz: [
      { q: '円の金額と税率を持つべき C# の型は？', o: ['double', 'float', 'decimal', '金額は int、税率は double'], a: 2,
        why: 'decimal は 10 進数なので、0.08 のような値も正確です。double は 2 進数なので、合計がずれていきます。' },
      { q: '8% の品目は税抜で合計 5,670 円です。この顧客の切り捨てルールで、税率ごとの計算をすると 8% の税額は？', o: ['452 円', '454 円', '453.6 円', '453 円'], a: 3,
        why: '5,670 x 0.08 = 453.6 を税率ごとに 1 回切り捨てて 453 円です。先に行ごとに丸めると 452 になります。' },
      { q: '適格請求書発行事業者の登録番号はどんな形？', o: ['T と 13 桁の数字', 'JP と 10 桁の数字', '任意の 8 桁の数字', '会社の電話番号'], a: 0,
        why: '登録番号は文字 T と 13 桁の数字です。検証し、詳細は公式の情報源で確認してください。' },
      { q: '請求書が 12 月 24 日 23:30 UTC に発行されました。日本の顧客にはどの日付を印字すべき？', o: ['12 月 24 日', '12 月 25 日', '夏時間によって変わる', '12 月 23 日'], a: 1,
        why: '日本は UTC+9 で夏時間がないので、23:30 UTC は日本では翌日の 08:30、つまり 12 月 25 日です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 請求明細（単価、数量、税率 0.08m または 0.10m）を受け取り、税率ごとに 1 回切り捨てた税額を返すメソッドを書いてください。レッスンの明細で確認します：8% は 453、10% は 751。',
      hint: '税率で GroupBy し、UnitYen * Qty を Sum して税率を掛け、Math.Floor します。すべて decimal のままにします。',
      solution: 'public static Dictionary<decimal, decimal> TaxPerRate(IEnumerable<Line> lines) =>\n    lines.GroupBy(l => l.Rate)\n         .ToDictionary(g => g.Key,\n                       g => Math.Floor(g.Sum(l => l.UnitYen * l.Qty) * g.Key));\n\nvar tax = TaxPerRate(lines);\nConsole.WriteLine(tax[0.08m]);   // 453\nConsole.WriteLine(tax[0.10m]);   // 751',
      lang: 'java'
    }
  },
  'modernize-dotnet': {
    quiz: [
      { q: '.NET Framework 4.8.1 の状況は？', o: ['.NET Framework の最終バージョン：Windows とともにサポートされるが、新機能はない', 'もうどこでもサポートされていない', '.NET Framework 5 に置き換えられる予定', 'Linux でネイティブに動く'], a: 0,
        why: '4.8.1 が最後のバージョンです。Windows の一部として修正は届きますが、新機能は最新の .NET に入ります。' },
      { q: 'レガシーアプリのうち、最新の .NET に直接の代わりがなく書き直しが必要なのはどれ？', o: ['クラスライブラリ', 'MVC コントローラー', 'LINQ クエリ', 'Web Forms の管理画面'], a: 3,
        why: 'Web Forms は最新の .NET に含まれません。チームはそれらの画面を、たとえば Razor Pages や Blazor で書き直します。' },
      { q: '共有ライブラリを最初に netstandard2.0（またはマルチターゲット）に移すのはなぜ？', o: ['速くなるから', '古い .NET Framework のアプリと新しい .NET のアプリが同じコードを使えるから', 'YARP に必須だから', 'Windows 依存がすべて自動で消えるから'], a: 1,
        why: 'netstandard2.0 のライブラリは .NET Framework 4.6.1 以降でも最新の .NET でも動くので、移行中もビジネスロジックを共有できます。' },
      { q: 'ストラングラーフィグの方法で、YARP プロキシは何をする？', o: ['C# コードを新しいフレームワークに変換する', 'データベースを置き換える', '各ルートを古いアプリか新しいアプリに振り分け、ルートを 1 つずつ移せるようにする', 'Web Forms を Linux で動かす'], a: 2,
        why: 'プロキシは切り替えスイッチです。ユーザーは同じアドレスのまま、ルートが 1 つずつ新しいアプリへ移り、それぞれ簡単に戻せます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>/api/orders</code> だけが移った時点の YARP 設定（appsettings.json 形式）を書いてください。そのルートは http://new-app:8080 の新しいアプリへ、それ以外はすべて http://old-app の古いサイトへ送ります。',
      hint: 'ルートが 2 つ、クラスターが 2 つ。特定のパスには専用のルートを、キャッチオールの {**rest} ルートで残りを古いクラスターへ送ります。',
      solution: '"ReverseProxy": {\n  "Routes": {\n    "orders": { "ClusterId": "new", "Match": { "Path": "/api/orders/{**rest}" } },\n    "legacy": { "ClusterId": "old", "Match": { "Path": "/{**rest}" } }\n  },\n  "Clusters": {\n    "new": { "Destinations": { "d1": { "Address": "http://new-app:8080/" } } },\n    "old": { "Destinations": { "d1": { "Address": "http://old-app/" } } }\n  }\n}',
      lang: 'java'
    }
  }
});
