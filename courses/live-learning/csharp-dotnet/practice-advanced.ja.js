/* C# & .NET track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (2 requests x 2 transients = 4 formatters; 1 + 50 = 51 queries; 2,000 rows).
 * Solutions are C#, shown with the 'java' highlighter. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'minimal-api': {
    quiz: [
      { q: 'MapGet("/products/{id:int}", ...) だけがあるアプリに GET /products/abc が来ました。どうなる？', o: ['ハンドラーが id = 0 で動く', 'ハンドラーが 400 Bad Request を返す', '一致するエンドポイントがなく、応答は 404', '500 Internal Server Error'], a: 2,
        why: '{id:int} 制約は "abc" に一致しないので、ルーティングはエンドポイントを見つけられず、ハンドラーは動きません。' },
      { q: 'RequireAuthorization() 付きの POST エンドポイントに、トークンなしで呼び出しが来ました。返るステータスコードは？', o: ['401 Unauthorized', '403 Forbidden', '404 Not Found', 'エラーメッセージ付きの 200 OK'], a: 0,
        why: '401 は「認証されていない」という意味です。403 なら、呼び出し元は分かっているが許可されていないという意味になります。' },
      { q: 'MapPost("/products", (Product p, IProductStore store) => ...) の Product パラメーターはどこから来る？', o: ['クエリ文字列', 'サービスコンテナー', 'Cookie', 'JSON のリクエスト本文'], a: 3,
        why: '複合型は既定で JSON 本文からバインドされます。IProductStore のような登録済みサービスは DI から来ます。' },
      { q: '商品を作成する POST が成功したら、何を返すべき？', o: ['本文なしの 200 OK', 'Location ヘッダー付きの 201 Created', '204 No Content', '302 Found'], a: 1,
        why: '201 Created は新しいリソースができたことを伝え、Location はその場所を示します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> レッスンの API に <code>DELETE /products/{id:int}</code> を追加してください。削除できるのはログイン済みの呼び出し元だけで、削除したら 204、商品がなければ 404 を返します。',
      hint: 'MapDelete と RequireAuthorization() を使います。ストアに true か false を返させ、それを Results.NoContent() か Results.NotFound() に対応させます。',
      solution: 'app.MapDelete("/products/{id:int}", (int id, IProductStore store) =>\n    store.Remove(id) ? Results.NoContent() : Results.NotFound())\n   .RequireAuthorization();\n\n// IProductStore: bool Remove(int id);  // true when an item was removed',
      lang: 'java'
    }
  },
  'di-lifetimes': {
    quiz: [
      { q: '2 つのリクエストがそれぞれ PriceFormatter を 2 回解決します。transient で登録されています。インスタンスはいくつ作られる？', o: ['1', '2', '8', '4'], a: 3,
        why: 'Transient は解決のたびに新しいインスタンスです：リクエストごとに 2 個 x 2 リクエスト = 4 個。' },
      { q: 'HTTP リクエストごとに 1 つのインスタンスになるライフタイムは？', o: ['Scoped', 'Singleton', 'Transient', 'Static'], a: 0,
        why: 'ASP.NET Core はリクエストごとにスコープを作ります。scoped サービスはそのスコープ内で 1 回作られ、最後に破棄されます。' },
      { q: 'シングルトンの ReportCache が、コンストラクターで OrderContext（scoped）を受け取ります。何が問題？', o: ['問題ない：コンテナーが毎回新しいコンテキストを作る', 'キャッシュがリクエストごとに新しいインスタンスを得る', 'シングルトンが scoped インスタンスを 1 つ捕まえ、アプリが動いている間ずっと持ち続ける', 'シングルトンはコンストラクター引数を持てない'], a: 2,
        why: 'これはキャプティブ依存です。Development 環境では、スコープ検証が「Cannot consume scoped service ... from singleton」という例外を投げます。' },
      { q: 'AddDbContext は DbContext に既定でどのライフタイムを与える？', o: ['Singleton', 'Scoped', 'Transient', 'Thread-static'], a: 1,
        why: 'Scoped：リクエストごとに 1 つのコンテキストです。DbContext はスレッドセーフではないので、シングルトンにしてはいけません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> バックグラウンドワーカー（シングルトンのホステッドサービス）が、毎晩 1 回、scoped の ShopDb で日次レポートを保存します。毎回新しい DbContext を使うようにループ本体を書いてください。',
      hint: 'IServiceScopeFactory を注入し、実行ごとにスコープを作って、そのスコープから ShopDb を解決します。',
      solution: 'public class NightlyReport(IServiceScopeFactory scopes) : BackgroundService\n{\n    protected override async Task ExecuteAsync(CancellationToken ct)\n    {\n        while (!ct.IsCancellationRequested)\n        {\n            using (var scope = scopes.CreateScope())\n            {\n                var db = scope.ServiceProvider.GetRequiredService<ShopDb>();\n                await ReportWriter.SaveAsync(db, ct);   // fresh context each night\n            }\n            await Task.Delay(TimeSpan.FromHours(24), ct);\n        }\n    }\n}',
      lang: 'java'
    }
  },
  'ef-core': {
    quiz: [
      { q: 'あるページが支払済みの注文 50 件を読み込み、各注文の顧客を FindAsync で取得します。クエリは何回？（顧客はすべて別人）', o: ['1', '50', '51', '2'], a: 2,
        why: '注文に 1 回、さらに注文ごとに 1 回：1 + 50 = 51 回です。これが N+1 問題です。' },
      { q: '同じ画面を 1 つの SQL 文で済ませる変更はどれ？', o: ['o.Customer.Name を読む Select の射影。EF が JOIN を書く', 'ループをトランザクションで囲む', 'ToList() をもっと早く呼ぶ', 'AsEnumerable() を追加する'], a: 0,
        why: 'ナビゲーションプロパティを通して射影すると、EF Core はすべてを JOIN 付きの 1 つのクエリに変換できます。' },
      { q: '2,000 行（支払済み 50 行）のテーブルに db.Orders.AsEnumerable().Where(o => o.Paid)。どうなる？', o: ['SQL の WHERE が 50 行を返す', 'コンパイルできない', 'EF が 50 行をキャッシュする', '2,000 行すべてを読み込んでから、メモリ上で絞り込む'], a: 3,
        why: 'AsEnumerable() の後、LINQ はメモリ上で動きます。データベースは全行を送り、アプリは 1,950 行を捨てます。' },
      { q: 'AsNoTracking() が向いているのはどんなとき？', o: ['エンティティを変更して SaveChanges を呼ぶとき', '一覧画面やレポートのような読み取り専用のクエリ', 'INSERT 文のときだけ', '使わない。非推奨だから'], a: 1,
        why: '追跡しなければ、EF は変更検出用のスナップショットを省くので、読むだけなら時間とメモリを節約できます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 顧客ごとに名前と支払済み注文の合計を、大きい順に上位 10 件表示するレポートが必要です。すべての処理をデータベースで行う EF Core クエリを 1 つ書いてください。',
      hint: 'Orders から始め、Paid で絞り、顧客名で GroupBy し、名前と Sum を Select して、OrderByDescending と Take(10) を続けます。',
      solution: 'var top = await db.Orders\n    .Where(o => o.Paid)\n    .GroupBy(o => o.Customer.Name)\n    .Select(g => new { Name = g.Key, Total = g.Sum(o => o.Total) })\n    .OrderByDescending(x => x.Total)\n    .Take(10)\n    .ToListAsync();   // one SQL query with JOIN, GROUP BY, ORDER BY and TOP / LIMIT',
      lang: 'java'
    }
  }
});
