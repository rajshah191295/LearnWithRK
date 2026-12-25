/* C# & .NET track: cheat sheet + mini project (rendered by renderResource in player.js).
 * The shared player has no C# highlighter, so this track uses 'java' (closest C-family syntax). The small
 * observer at the end relabels the panel's language name from "Java" to "C#" on this page only.
 * People, companies and figures are fictional examples. */
var CSD_STARTER = { code: [
  '// Program.cs · Sakura Tea (fictional) tea-order API · dotnet new web -n TeaOrders',
  'var builder = WebApplication.CreateBuilder(args);',
  'builder.Services.AddSingleton<OrderStore>();',
  'var app = builder.Build();',
  '',
  'app.MapGet("/orders", (OrderStore s) => s.All());',
  '// TODO: GET /orders/{id:int}  -> 200 or 404',
  '// TODO: POST /orders          -> 400 when invalid, 201 Created when stored',
  '// TODO: GET /orders/summary   -> paid total per city (LINQ), biggest first',
  '',
  'app.Run();',
  '',
  'public record Order(int Id, string City, decimal TotalYen, bool Paid);',
  '',
  'public class OrderStore',
  '{',
  '    private readonly List<Order> _orders = new()',
  '    {',
  '        new(1, "Tokyo", 2500m, true), new(2, "Osaka", 1200m, false),',
  '        new(3, "Tokyo", 4800m, true), new(4, "Fukuoka", 3900m, true),',
  '    };',
  '    public IReadOnlyList<Order> All() => _orders;',
  '    // TODO: Find(int id), Add(Order o): make Add thread-safe (a lock)',
  '}'
].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '型と構文',
      rows: [
        ['int · long · decimal · double · bool', '値型。お金には decimal'],
        ['string · 配列 · class · record', '参照型。代入で参照がコピーされる'],
        ['struct · readonly record struct', '小さな値型。代入でデータがコピーされる'],
        ['string?', 'null かもしれない。逆参照の前にコンパイラーが警告'],
        ['?. · ??', 'null 条件アクセス · null のときの既定値'],
        ['record Point(int X, int Y)', '値の等価性、ToString、with 式'],
        ['var', 'コンパイラーが型を推論。それでも静的型付け']
      ]
    },
    {
      h: 'コレクションと LINQ',
      rows: [
        ['List&lt;T&gt;', '順序あり、インデックスあり。Contains は全項目を走査'],
        ['Dictionary&lt;K,V&gt; · TryGetValue', 'キーで高速検索。ないときも例外なし'],
        ['HashSet&lt;T&gt;', '重複なし、Contains が高速'],
        ['Where · Select · OrderBy', '絞り込み · 整形 · 並べ替え'],
        ['GroupBy · Sum · Count · Any', 'グループ化と集計。Any は最初の一致で止まる'],
        ['ToList() · foreach', '遅延クエリを実行する（1 回だけ！）']
      ]
    },
    {
      h: '非同期',
      rows: [
        ['async Task&lt;T&gt;', '後で T を返して終わるメソッド'],
        ['await', 'スレッドをブロックせずに待つ'],
        ['Task.WhenAll(a, b)', '独立した処理を同時に動かす'],
        ['CancellationToken', '呼び出し元が長い処理を止められる'],
        ['.Result · .Wait()', 'スレッドをブロックする：アプリのコードでは避ける']
      ]
    },
    {
      h: 'ASP.NET Core',
      rows: [
        ['WebApplication.CreateBuilder', 'サービス、設定、ログ'],
        ['AddSingleton · AddScoped · AddTransient', 'アプリに 1 つ · リクエストごと · 解決ごと'],
        ['app.UseAuthentication() · UseAuthorization()', 'ミドルウェア。この順番で'],
        ['app.MapGet("/x/{id:int}", ...)', 'ルート制約付きのエンドポイント'],
        ['Results.Ok · Created · NotFound · ValidationProblem', '200 · 201 · 404 · 400'],
        ['RequireAuthorization()', '呼び出し元はサインイン必須（なければ 401）']
      ]
    },
    {
      h: 'EF Core とツール',
      rows: [
        ['DbContext · DbSet&lt;T&gt;', 'データベースとのセッション · テーブル'],
        ['Select(o =&gt; new { ... })', '必要な列だけを射影する'],
        ['Include(o =&gt; o.Customer)', '関連データを同じクエリで読み込む'],
        ['AsNoTracking()', 'より速い読み取り専用クエリ'],
        ['dotnet new · build · run · test', 'CLI で作成、コンパイル、起動、テスト'],
        ['dotnet ef migrations add Name', 'モデルからスキーマのマイグレーションを作る']
      ]
    }
  ],
  project: {
    title: 'お茶の注文 API',
    intro: '架空のお茶屋さん向けに、小さな ASP.NET Core Minimal API を作ります：注文の一覧、検索、追加と、LINQ による集計。record、コレクション、LINQ、async に適したエンドポイント、ステータスコード、テストを練習します。',
    steps: [
      '<b>プロジェクトを作る。</b> <code>dotnet new web -n TeaOrders</code> を実行し、スターターを Program.cs に貼り付けます。実行して /orders を開きます。',
      '<b>注文を 1 件探す。</b> 注文があれば 200、なければ 404 を返す <code>GET /orders/{id:int}</code> を追加します。',
      '<b>注文を追加する。</b> <code>POST /orders</code> を追加します：City が空か TotalYen が 0 以下なら 400（ValidationProblem）、そうでなければ保存して Location ヘッダー付きの 201 Created を返します。',
      '<b>安全にする。</b> 2 つのリクエストが同時に追加することがあります。lock でリストを守り、新しい注文には次の ID を振ります。',
      '<b>LINQ で集計する。</b> <code>GET /orders/summary</code> を追加します：都市ごとの支払済み合計を大きい順に。スターターのデータなら Tokyo 7300、Fukuoka 3900 です。',
      '<b>テストする。</b> xUnit プロジェクトを追加し、集計と 404 と 400 のケースをテストします（WebApplicationFactory を使うと簡単です）。'
    ],
    starter: CSD_STARTER.code,
    lang: 'java',
    done: [
      'GET /orders/3 が Tokyo 4800 の注文で 200 を返し、GET /orders/99 は 404 を返す',
      'TotalYen 0 の POST が、TotalYen のエラー付きで 400 を返す',
      '有効な POST が 201 と、/orders/5 のような Location ヘッダーを返す',
      '/orders/summary が Tokyo 7300、Fukuoka 3900 の順に返す',
      'dotnet test が通り、null 許容の警告がゼロ'
    ],
    stretch: [
      'EF Core とマイグレーションで注文を SQLite に保存する。集計は 1 つの SQL クエリのままにする。',
      'JWT のサインインを追加し、POST に RequireAuthorization() を付ける。',
      '集計に税率ごとの消費税（10% / 8%）を加え、税率ごとに 1 回だけ丸める。'
    ]
  }
};

/* Show "C#" instead of "Java" as the language label (the 'java' highlighter is used for C# code). */
(function () {
  var fix = function () {
    var els = document.querySelectorAll('.code-lang');
    for (var i = 0; i < els.length; i++) if (els[i].textContent === 'Java') els[i].textContent = 'C#';
    var side = document.querySelector('.side-h small');
    if (side && /\u00b7 Java$/.test(side.textContent)) side.textContent = side.textContent.replace(/Java$/, 'C#');
  };
  if (window.MutationObserver) new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  document.addEventListener('DOMContentLoaded', fix);
})();
