/* C# & .NET track: Advanced lessons (level 'adv'). Uses the stage kit window.CSD from core.js.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k.
 * Code shown on stage lives under a `code` key, so it stays in English in the Japanese copy.
 * Every class and id starts with tcsharpdotn-. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.CSD, I = K.I, P = K.P, esc = K.esc;
  var S = [];

  /* ======================= 7. ASP.NET Core minimal APIs ======================= */
  var MX7 = [160, 370, 580], EX7 = [300, 550];
  /* each request: [request, stop (0-2 middleware, 3 GET endpoint, 4 POST endpoint), status, tone, body] */
  var C7 = { code: {
    svc: 'IProductStore (singleton)',
    ep: ['GET /products/{id:int}', 'POST /products'],
    req: {
      2: ['GET /products/7', 3, '200 OK', 'green', '{ "id": 7, "name": "Sencha 100g", "priceYen": 1200 }'],
      3: ['GET /products/99', 3, '404 Not Found', 'red', ''],
      4: ['GET /products/abc', 0, '404 Not Found', 'red', ''],
      6: ['POST /products (no token)', 2, '401 Unauthorized', 'red', ''],
      7: ['POST /products  priceYen: 0', 4, '400 Bad Request', 'amber', '{ "errors": { "PriceYen": ["Must be above 0"] } }'],
      8: ['POST /products  priceYen: 980', 4, '201 Created', 'green', 'Location: /products/12']
    }
  } };
  var B7 = { 3: '商品 99 は存在しないため、ハンドラーは NotFound を返します。', 4: '文字列 "abc" は {id:int} 制約に合わないため、一致するエンドポイントがありません。', 6: '有効なトークンがありません。ハンドラーが動く前に認可が応答します。' };
  if (C7.code.req[8][2].indexOf('201') !== 0 || C7.code.req[6][1] !== 2) throw new Error('minimal-api: data');
  var R7 = function (a, k) {
    var r = C7.code.req[k];
    K.on(a, 'l7svc l7cli', true);
    K.cls(a, 'l7svc', 'hot', k === 0 || k === 5);
    [0, 1, 2].forEach(function (i) {
      K.on(a, 'l7mw' + i, k >= 1);
      K.tone(a, 'l7mw' + i, r ? (i < r[1] ? 'green' : i === r[1] ? r[3] : 'gray') : 'blue');
    });
    [0, 1].forEach(function (i) {
      K.on(a, 'l7ep' + i, k >= 1);
      K.tone(a, 'l7ep' + i, r && r[1] === 3 + i ? r[3] : k === 5 ? 'purple' : 'gray');
      K.cls(a, 'l7ep' + i, 'hot', k === 5);
    });
    K.on(a, 'l7req l7res l7body', !!r);
    if (r) {
      K.ctxt(a, 'l7req', r[0]);
      K.mv(a, 'l7req', r[1] < 3 ? MX7[r[1]] : EX7[r[1] - 3], r[1] < 3 ? 118 : 274);
      K.ctxt(a, 'l7res', r[2]); K.tone(a, 'l7res', r[3]);
      if (B7[k]) K.txt(a, 'l7bodyt', B7[k]); else K.ctxt(a, 'l7bodyt', r[4]);
    }
    K.on(a, 'l7ord', k === 1);
    K.on(a, 'l7bind', k === 5);
    K.on(a, 'l7moral', k >= 9);
  };
  S.push({
    level: 'adv', id: 'minimal-api', title: 'ASP.NET Core Minimal API', pillar: 'Web API', file: 'Program.cs',
    tag: 'ASP.NET Core アプリは<b>パイプライン</b>です。各リクエストは順番にミドルウェアを通り、1 つの<b>エンドポイント</b>にルーティングされ、ステータスコードが返ります。',
    code: [
      'var builder = WebApplication.CreateBuilder(args);',
      'builder.Services.AddSingleton<IProductStore, MemoryProductStore>();',
      'builder.Services.AddAuthentication().AddJwtBearer();  // JwtBearer package',
      'builder.Services.AddAuthorization();',
      'var app = builder.Build();',
      '',
      'app.UseAuthentication();',
      'app.UseAuthorization();',
      '',
      'app.MapGet("/products/{id:int}", (int id, IProductStore store) =>',
      '    store.Find(id) is { } p ? Results.Ok(p) : Results.NotFound());',
      '',
      'app.MapPost("/products", (Product p, IProductStore store) =>',
      '{',
      '    if (p.PriceYen <= 0)',
      '        return Results.ValidationProblem(new Dictionary<string, string[]>',
      '            { ["PriceYen"] = ["Must be above 0"] });',
      '    store.Add(p);',
      '    return Results.Created($"/products/{p.Id}", p);',
      '}).RequireAuthorization();',
      '',
      'app.Run();'
    ].join('\n'),
    html:
      K.box('l7svc', 20, 30, 125, K.hd('サービス') + K.sub(esc(C7.code.svc)), 'purple') +
      K.box('l7cli', 20, 170, 125, K.hd('クライアント') + K.sub('アプリ、ブラウザー、curl など'), 'blue') +
      K.box('l7mw0', MX7[0], 30, 190, K.hd('ルーティング') + K.sub('URL をエンドポイントに対応付ける'), 'blue') +
      K.box('l7mw1', MX7[1], 30, 190, K.hd('認証') + K.sub('誰からの呼び出し？トークンを読む'), 'blue') +
      K.box('l7mw2', MX7[2], 30, 190, K.hd('認可') + K.sub('この呼び出し元は許可されている？'), 'blue') +
      K.box('l7ep0', EX7[0], 186, 230, K.hd('エンドポイント') + K.code(C7.code.ep[0]), 'gray') +
      K.box('l7ep1', EX7[1], 186, 230, K.hd('エンドポイント') + K.code(C7.code.ep[1]), 'gray') +
      K.chip('l7req', MX7[0], 118, '', 'amber') +
      K.chip('l7res', 20, 330, '', 'green') +
      I(P + 'l7body', 200, 322, '<div class="' + P + 'code" id="' + P + 'l7bodyt"></div>', { w: 580, cls: P + 'note gray hidden' }) +
      K.note('l7ord', 200, 316, 580, 'ミドルウェアは<b>追加した順番</b>に、すべてのリクエストで動きます。どのステップも早めに応答して、残りを止められます。', 'blue') +
      K.note('l7bind', 200, 316, 580, '<b>バインド</b>：id はルートから、Product は JSON 本文から、IProductStore はサービスコンテナーから渡されます。', 'purple') +
      K.moral('l7moral', '順番どおりのパイプライン、1 つのエンドポイント、正しいステータスコード'),
    steps: K.steps(R7, [
      [[0, 1, 2, 3, 4], '<b>builder</b> がサービス（ここでは商品ストア）と設定を登録します。<b>Build()</b> でアプリができます。'],
      [[6, 7, 9, 12], '次に<b>ミドルウェア</b>と<b>エンドポイント</b>を追加します。すべてのリクエストが同じパイプラインを流れます。', 3800],
      [[9, 10], '<b>GET /products/7</b> はルートに一致し、認証も通過して（このエンドポイントにはルールなし）、ハンドラーが JSON 付きの <b>200 OK</b> を返します。', 4000, 'l7res'],
      [[10], '<b>GET /products/99</b> はハンドラーまで届きますが、その商品がないので <b>404</b> を返します。', 3600, 'l7res'],
      [[9], '<b>/products/abc</b> は <b>{id:int}</b> のルート制約に合いません。一致するエンドポイントがないので、ハンドラーを動かさずに 404 になります。', 4000, 'l7res'],
      [[9, 12], 'ハンドラーは必要なものを並べるだけです。ASP.NET Core が各パラメーターをルート、本文、サービスコンテナーから<b>バインド</b>します。', 3800],
      [[19], 'POST にはログイン済みの呼び出し元が必要です：<b>RequireAuthorization()</b>。有効なトークンがないと、認可ステップが <b>401</b> を返します。', 4000, 'l7res'],
      [[14, 15, 16], '価格 0 は検証で弾かれます。<b>ValidationProblem</b> が標準の problem details 本文とともに <b>400</b> を返します。', 3800, 'l7res'],
      [[17, 18], '有効な商品は保存され、API は新しい項目の <b>Location</b> ヘッダー付きで <b>201 Created</b> を返します。', 3800, 'l7res'],
      [[21], '正しいステータスコードは API 契約の一部です。200、201、400、401、404 はそれぞれ、クライアントが次に何をすべきかを伝えます。', 3400]
    ])
  });

  /* ======================= 8. Dependency injection lifetimes ======================= */
  var REQ8 = 2, TRANS_PER8 = 2;
  var TOTAL_FMT8 = REQ8 * TRANS_PER8, CTX8 = REQ8, CLOCK8 = 1;
  if (TOTAL_FMT8 !== 4 || CTX8 !== 2 || CLOCK8 !== 1) throw new Error('di-lifetimes: data');
  var C8 = { code: {
    rows: [['IClock -> SystemClock', 'Singleton'], ['OrderContext', 'Scoped'], ['PriceFormatter', 'Transient']],
    svc: 'OrderService', clk: 'clock#1', cache: 'ReportCache',
    s1: ['ctx#1', 'fmt#1', 'fmt#2'], s2: ['ctx#2', 'fmt#3', 'fmt#4'],
    err: "Cannot consume scoped service 'OrderContext' from singleton 'ReportCache'."
  } };
  var SX8 = [20, 410];
  var R8 = function (a, k) {
    K.on(a, 'l8con', true);
    [0, 1, 2].forEach(function (i) { K.cls(a, 'l8r' + i, 'fhot', (k === 2 && i === 0) || (k === 3 && i === 1) || (k === 4 && i === 2)); });
    K.on(a, 'l8sing', k >= 2);
    K.on(a, 'l8clk', k >= 2); K.cls(a, 'l8clk', 'hot', k === 2);
    [1, 2].forEach(function (n) {
      var from = n === 1 ? 1 : 5, sc = 'l8s' + n;
      var vis = k >= from && !(n === 2 && k === 7);
      K.on(a, sc + ' ' + sc + 'svc', vis);
      K.on(a, sc + 'clk', vis && k >= (n === 1 ? 2 : 5));
      K.on(a, sc + 'x0', vis && k >= (n === 1 ? 3 : 5));
      K.on(a, sc + 'x1 ' + sc + 'x2', vis && k >= (n === 1 ? 4 : 5));
      K.cls(a, sc + 'x0 ' + sc + 'x1 ' + sc + 'x2', 'strike', n === 1 && k >= 6);
    });
    K.cls(a, 'l8s1x0', 'hot', k === 3); K.cls(a, 'l8s1x1 l8s1x2', 'hot', k === 4);
    K.cls(a, 'l8s2clk', 'hot', k === 5);
    K.on(a, 'l8end', k === 6);
    K.on(a, 'l8cache l8cap l8err', k === 7);
    K.on(a, 'l8moral', k >= 8);
  };
  var scope8 = function (n) {
    var x = SX8[n - 1], v = n === 1 ? C8.code.s1 : C8.code.s2, p = 'l8s' + n;
    return K.region(p, x, 168, 370, 210, n === 1 ? 'リクエスト 1 のスコープ' : 'リクエスト 2 のスコープ') +
      K.chip(p + 'svc', x + 20, 204, esc(C8.code.svc), 'blue') +
      K.chip(p + 'clk', x + 20, 248, esc(C8.code.clk), 'purple') +
      K.chip(p + 'x0', x + 150, 248, esc(v[0]), 'green') +
      K.chip(p + 'x1', x + 20, 292, esc(v[1]), 'amber') +
      K.chip(p + 'x2', x + 150, 292, esc(v[2]), 'amber');
  };
  S.push({
    level: 'adv', id: 'di-lifetimes', title: '依存性注入のライフタイム', pillar: '設計', file: 'Services.cs',
    tag: 'サービスコンテナーがオブジェクトを作ります。<b>Singleton</b> はアプリに 1 つ、<b>scoped</b> はリクエストごとに 1 つ、<b>transient</b> は毎回新しく作られます。',
    code: [
      'builder.Services.AddSingleton<IClock, SystemClock>();   // one for the whole app',
      'builder.Services.AddScoped<OrderContext>();              // one per request',
      'builder.Services.AddTransient<PriceFormatter>();         // new every time',
      'builder.Services.AddScoped<OrderService>();',
      '',
      'app.MapGet("/checkout", (OrderService svc) => svc.Run());',
      '',
      'class OrderService(IClock clock, OrderContext ctx,',
      '                   PriceFormatter fmt, PriceFormatter fmt2)',
      '{',
      '    public string Run() => $"{clock.Id} {ctx.Id} {fmt.Id} {fmt2.Id}";',
      '}',
      '// request 1 -> clock#1 ctx#1 fmt#1 fmt#2',
      '// request 2 -> clock#1 ctx#2 fmt#3 fmt#4',
      '',
      '// trap: a singleton that keeps a scoped service',
      'builder.Services.AddSingleton<ReportCache>();  // ReportCache(OrderContext ctx)',
      "// -> Cannot consume scoped service 'OrderContext' from singleton 'ReportCache'."
    ].join('\n'),
    html:
      K.box('l8con', 20, 12, 340, K.hd('サービスコンテナー') + C8.code.rows.map(function (r, i) { return K.field('l8r' + i, esc(r[0]), r[1]); }).join(''), 'blue', P + 'sm') +
      K.region('l8sing', 380, 12, 400, 140, 'アプリのライフタイム') +
      K.chip('l8clk', 400, 48, esc(C8.code.clk), 'purple') +
      K.chip('l8cache', 520, 48, esc(C8.code.cache), 'red') +
      K.chip('l8cap', 520, 94, 'ctx#1 をずっと保持', 'red') +
      scope8(1) + scope8(2) +
      K.note('l8end', 515, 30, 255, 'リクエスト 1 が終わりました。スコープは ctx#1 と transient ごと破棄されます。シングルトンの clock は残ります。', 'gray') +
      K.note('l8err', 410, 190, 370, '<div class="' + P + 'code">' + esc(C8.code.err) + '</div><div class="' + P + 'sub">Development 環境では、スコープ検証が起動時にこれを検出します。</div>', 'red') +
      K.moral('l8moral', 'Singleton はアプリ単位、Scoped はリクエスト単位、Transient は解決ごと'),
    steps: K.steps(R8, [
      [[0, 1, 2, 3], '各サービスを<b>ライフタイム</b>付きで登録します。いつ作り、共有し、破棄するかはコンテナーが決めます。'],
      [[5], 'リクエストが届くと、ASP.NET Core はそのための<b>スコープ</b>を開きます。ハンドラーは <b>OrderService</b> を求めます。', 3400],
      [[0, 7], 'OrderService には <b>IClock</b> が必要です。シングルトンなので、最初のリクエストが <b>clock#1</b> を作り、アプリ全体で共有します。', 3800, 'l8clk'],
      [[1, 7], '<b>OrderContext</b> は scoped です。このリクエストの中では 1 つのインスタンス ctx#1 を使います。', 3400],
      [[2, 8], '<b>PriceFormatter</b> は transient です。2 回求められると 2 回作られます：fmt#1 と fmt#2。', 3600],
      [[12, 13], 'リクエスト 2 は<b>同じ clock#1</b>、新しい ctx#2、新しいフォーマッター fmt#3 と fmt#4 を受け取ります。', 3800, 'l8s2clk'],
      [[1], 'リクエストが終わると、そのスコープは<b>破棄</b>されます。そのスコープの scoped と transient のサービスも一緒です。', 3600, 'l8end'],
      [[15, 16, 17], '落とし穴：scoped サービスを持ち続けるシングルトン（<b>キャプティブ依存</b>）。ctx#1 がずっと生き残り、リクエストをまたいで共有されてしまいます。', 4200, 'l8err'],
      [[0, 1, 2], '目安：サービスが依存してよいのは、自分と同じかそれより長く生きるサービスだけです。', 3400]
    ])
  });

  /* ======================= 9. EF Core: LINQ to SQL ======================= */
  var ALL9 = 2000, PAID9 = 50;
  var NPLUS1 = 1 + PAID9;
  if (NPLUS1 !== 51 || PAID9 >= ALL9) throw new Error('ef-core: data');
  var C9 = { code: {
    q1: 'SELECT * FROM Orders WHERE Paid = 1',
    q2: 'SELECT * FROM Customers WHERE Id = @p0    (x ' + PAID9 + ')',
    q3: 'SELECT o.Id, o.Total, c.Name\nFROM Orders o INNER JOIN Customers c ON o.CustomerId = c.Id\nWHERE o.Paid = 1',
    q4: 'SELECT * FROM Orders        -- no WHERE: every row',
    cols: ' (Id, Total, Name)'
  } };
  var R9 = function (a, k) {
    K.on(a, 'l9app l9db', true);
    K.on(a, 'l9map', k <= 1);
    K.on(a, 'l9sql', k >= 1 && k <= 6);
    var sql = k === 3 ? C9.code.q2 : k === 4 || k === 5 ? C9.code.q3 : k === 6 ? C9.code.q4 : C9.code.q1;
    K.ctxt(a, 'l9sqlt', sql);
    K.tone(a, 'l9sql', k === 3 || k === 6 ? 'red' : k === 4 || k === 5 ? 'green' : 'blue');
    K.on(a, 'l9cnt', k >= 2 && k <= 5);
    K.txt(a, 'l9cnt', 'クエリ数： ' + (k === 3 ? NPLUS1 : 1));
    K.tone(a, 'l9cnt', k === 3 ? 'red' : k >= 4 ? 'green' : 'gray');
    [0, 1, 2, 3, 4].forEach(function (i) { K.on(a, 'l9n' + i, k === 3); });
    K.on(a, 'l9rows', k === 2 || k === 5 || k === 6);
    K.txt(a, 'l9rows', '&larr; ' + '行数： ' + (k === 6 ? ALL9.toLocaleString('en-US') : PAID9 + (k === 5 ? esc(C9.code.cols) : '')));
    K.tone(a, 'l9rows', k === 6 ? 'red' : 'green');
    K.on(a, 'l9mem', k === 6);
    K.on(a, 'l9trk', k === 7);
    K.on(a, 'l9moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'ef-core', title: 'EF Core：LINQ が SQL になる', pillar: 'データ', file: 'ShopDb.cs',
    tag: '<b>EF Core</b> は LINQ を SQL に変えます。良いクエリはデータベースに絞り込みと結合を任せ、悪いクエリは <b>51 回のクエリ</b>を送ったり全行を読み込んだりします。',
    code: [
      'public class ShopDb(DbContextOptions<ShopDb> o) : DbContext(o)',
      '{',
      '    public DbSet<Order> Orders => Set<Order>();',
      '    public DbSet<Customer> Customers => Set<Customer>();',
      '}',
      '',
      '// 1) N+1: one query for the orders, then one per order',
      'var orders = await db.Orders.Where(o => o.Paid).ToListAsync();',
      'foreach (var o in orders)',
      '    names.Add((await db.Customers.FindAsync(o.CustomerId))!.Name);',
      '',
      '// 2) one query: project only what you need, EF writes the JOIN',
      'var rows = await db.Orders.Where(o => o.Paid)',
      '    .Select(o => new { o.Id, o.Total, o.Customer.Name })',
      '    .ToListAsync();',
      '',
      '// 3) trap: AsEnumerable() moves the filter into memory',
      'var slow = db.Orders.AsEnumerable().Where(o => o.Paid).ToList();',
      '',
      '// 4) read-only? skip change tracking',
      'var list = await db.Orders.AsNoTracking().Where(o => o.Paid).ToListAsync();'
    ].join('\n'),
    html:
      K.box('l9app', 20, 30, 190, K.hd('アプリ（C#）') + K.sub('DbSet&lt;Order&gt; への LINQ'), 'blue') +
      K.box('l9db', 590, 30, 190, K.hd('SQL データベース') + K.sub('Orders：2,000 行、支払済み 50'), 'purple') +
      K.note('l9map', 230, 30, 340, '<b>DbContext</b> はデータベースとのセッションです。各 <b>DbSet</b> がクラスをテーブルに対応付けます：Order は Orders に。', 'blue') +
      K.chip('l9cnt', 230, 30, '', 'gray') +
      [0, 1, 2, 3, 4].map(function (i) { return K.chip('l9n' + i, 240 + i * 66, 80, i === 4 ? '&hellip;' : 'SQL', 'red'); }).join('') +
      K.chip('l9rows', 230, 124, '', 'green') +
      K.box('l9mem', 20, 104, 190, K.hd('メモリ上で絞り込み') + K.sub('2,000 個のオブジェクトを作り、1,950 個を捨てる'), 'red') +
      I(P + 'l9sql', 20, 200, K.hd('送られた SQL（簡略化）') + '<div class="' + P + 'code" id="' + P + 'l9sqlt"></div>', { w: 760, cls: 'card blue hidden' }) +
      K.box('l9trk', 20, 200, 760, K.hd('変更追跡') + K.sub('通常のクエリはすべてのエンティティのスナップショットを持つので、SaveChanges() は変更された列だけの UPDATE を送れます。読み取り専用の画面では、AsNoTracking() がその処理とメモリを省きます。'), 'amber') +
      K.moral('l9moral', '絞り込みと結合はデータベースに任せ、クエリの数を数える'),
    steps: K.steps(R9, [
      [[0, 1, 2, 3, 4], '<b>DbContext</b> クラスはテーブルを <b>DbSet</b> プロパティとして並べます。EF Core はクラスをテーブルに、行をオブジェクトに対応付けます。'],
      [[7], 'DbSet への LINQ は <b>IQueryable</b> です。EF Core がラムダを読んで SQL を書くので、WHERE はデータベースで実行されます。', 3800],
      [[7], '最初のクエリは支払済みの注文 <b>50</b> 件を返します。ここまでは順調で、往復は 1 回です。', 3400, 'l9rows'],
      [[8, 9], '次にループが顧客を 1 件ずつ問い合わせます：<b>1 + 50 = 51 回のクエリ</b>。これが <b>N+1 問題</b>で、データが増えるほど悪化します。', 4200, 'l9cnt'],
      [[12, 13, 14], '画面に必要なものだけを <b>Select</b> で射影します。EF Core は <b>JOIN</b> を使った 1 つの SQL 文を書きます。', 3800, 'l9cnt'],
      [[14], '往復 1 回、3 列だけの小さな行が 50 件。データも時間もデータベースの負荷も減ります。', 3400],
      [[17], '<b>AsEnumerable()</b> でメモリ上の LINQ に切り替わります。2,000 行すべてがアプリに運ばれ、1,950 行が捨てられます。', 4000, 'l9mem'],
      [[20], 'EF Core は読み込んだエンティティを追跡します。読み取り専用の一覧では、<b>AsNoTracking()</b> の方が速くメモリも少なく済みます。', 3800],
      [[11, 12], '開発中は SQL ログを有効にして、EF が送る SQL を読み、リクエストごとのクエリ数を見ておきましょう。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'minimal-api': {
      facts: [['ミドルウェア', 'リクエストパイプラインの 1 ステップ。追加した順に動く'], ['エンドポイント', 'ルートと、それに応答するハンドラーの組'],
        ['ルート制約', '{id:int} のように、URL の一部が満たすべきルール'], ['Problem details', 'エラー用の標準 JSON 形式（RFC 7807 を置き換えた RFC 9457）'], ['TypedResults', 'Results の型付き版。OpenAPI 向けに API の説明にもなる']],
      pitfalls: ['UseAuthentication より前に UseAuthorization を置く。まだユーザーが分からないので、チェックが失敗します。', '本文にエラーメッセージを入れて 200 を返す。クライアントも監視も失敗だと気付けません。',
        '検証せずに本文を信じる。範囲と必須項目を確認して 400 を返しましょう。'],
      uses: ['手間の少ない小さな JSON API やマイクロサービス。', 'モバイルやシングルページアプリのバックエンド。大きな API ではコントローラーも選択肢です。'],
      interview: [{ q: 'Minimal API とコントローラー、どちらを使う？', a: 'どちらも同じパイプラインで動きます。Minimal API は軽く、小さく焦点の絞られたサービスに向きます。コントローラーは多くのアクションをフィルターや規約でまとめます。チームはサービスごとにどちらかに揃えます。' },
        { q: '401 と 403 の違いは？', a: '401 は呼び出し元が認証されていない（資格情報がない、または不正）という意味です。403 は呼び出し元は分かっているが、この操作は許可されていないという意味です。' }]
    },
    'di-lifetimes': {
      facts: [['Singleton', 'アプリに 1 つのインスタンス。スレッドセーフである必要がある'], ['Scoped', 'スコープごとに 1 つのインスタンス。ASP.NET Core ではリクエストごと'],
        ['Transient', '解決されるたびに新しいインスタンス'], ['キャプティブ依存', '寿命の長いサービスが、寿命の短いサービスを抱え込むこと'], ['コンストラクター注入', '依存関係をコンストラクターの引数で受け取る']],
      pitfalls: ['DbContext をシングルトンで登録する。スレッドセーフではなく、際限なく大きくなります。AddDbContext なら scoped になります。', 'バックグラウンドサービスで、ルートのプロバイダーから scoped サービスを解決する。IServiceScopeFactory でスコープを作りましょう。',
        'ユーザーごとのデータをシングルトンのフィールドに保存し、ユーザー同士のデータが見えてしまう。'],
      uses: ['テストで本物のメール送信を偽物に差し替える。', 'IHttpClientFactory で HttpClient のハンドラープールを共有する。'],
      interview: [{ q: 'シングルトンの中の scoped サービスはなぜ問題？', a: 'シングルトンはアプリの間ずっと生きるので、最初の scoped インスタンスを持ち続け、リクエストやスレッドをまたいで共有してしまいます。' },
        { q: 'Web アプリでは DbContext のライフタイムはどうすべき？', a: 'Scoped：リクエストごとに 1 つです。AddDbContext は既定でそのように登録します。' }]
    },
    'ef-core': {
      facts: [['DbContext', 'データベースとの作業単位。通常はリクエストごとの scoped'], ['IQueryable', 'EF Core が SQL に変換できるクエリ'],
        ['N+1 問題', '一覧に 1 回、さらに項目ごとに 1 回ずつクエリを送ること'], ['Include', '関連データを同じクエリで読み込む'], ['マイグレーション', 'モデルから作る、バージョン管理されたスキーマ変更（dotnet ef migrations add）']],
      pitfalls: ['ループ内の遅延読み込み。N+1 クエリが隠れてしまいます。', 'ToList() や AsEnumerable() を早く呼びすぎて、絞り込みがメモリ上で行われる。',
        '3 列の Select で済む一覧画面で、エンティティ全体を読み込む。'],
      uses: ['SQL Server、PostgreSQL、SQLite 上の業務アプリの CRUD バックエンド。', 'データベース側で射影と集計を行うレポート。'],
      interview: [{ q: 'N+1 問題はどう見つける？', a: 'SQL をログに出して（またはプロファイラーやトレースを使って）、リクエストごとのクエリ数を数えます。1 行ごとにクエリを送る一覧ページは N+1 です。射影か Include で直します。' },
        { q: 'IQueryable と IEnumerable、どちら？', a: 'IQueryable はプロバイダーが SQL に変える式を組み立て、IEnumerable はメモリ上で動きます。絞り込みとページングが終わるまで IQueryable のままにしておきましょう。' }]
    }
  });
})();
