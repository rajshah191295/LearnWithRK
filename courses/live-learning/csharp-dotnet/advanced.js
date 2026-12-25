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
  var B7 = { 3: 'There is no product 99, so the handler returns NotFound.', 4: 'The text "abc" fails the {id:int} constraint, so no endpoint matches.', 6: 'No valid token: authorization answers before the handler runs.' };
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
    level: 'adv', id: 'minimal-api', title: 'ASP.NET Core Minimal APIs', pillar: 'Web API', file: 'Program.cs',
    tag: 'An ASP.NET Core app is a <b>pipeline</b>: each request passes middleware in order, is routed to one <b>endpoint</b>, and gets a status code back.',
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
      K.box('l7svc', 20, 30, 125, K.hd('Services') + K.sub(esc(C7.code.svc)), 'purple') +
      K.box('l7cli', 20, 170, 125, K.hd('Client') + K.sub('An app, a browser or curl'), 'blue') +
      K.box('l7mw0', MX7[0], 30, 190, K.hd('Routing') + K.sub('Match the URL to an endpoint'), 'blue') +
      K.box('l7mw1', MX7[1], 30, 190, K.hd('Authentication') + K.sub('Who is calling? Read the token'), 'blue') +
      K.box('l7mw2', MX7[2], 30, 190, K.hd('Authorization') + K.sub('Is this caller allowed here?'), 'blue') +
      K.box('l7ep0', EX7[0], 186, 230, K.hd('Endpoint') + K.code(C7.code.ep[0]), 'gray') +
      K.box('l7ep1', EX7[1], 186, 230, K.hd('Endpoint') + K.code(C7.code.ep[1]), 'gray') +
      K.chip('l7req', MX7[0], 118, '', 'amber') +
      K.chip('l7res', 20, 330, '', 'green') +
      I(P + 'l7body', 200, 322, '<div class="' + P + 'code" id="' + P + 'l7bodyt"></div>', { w: 580, cls: P + 'note gray hidden' }) +
      K.note('l7ord', 200, 316, 580, 'Middleware runs <b>in the order you add it</b>, for every request. Any step can answer early and stop the rest.', 'blue') +
      K.note('l7bind', 200, 316, 580, '<b>Binding</b>: id comes from the route, Product from the JSON body, and IProductStore from the service container.', 'purple') +
      K.moral('l7moral', 'Pipeline in order, one endpoint, the right status code'),
    steps: K.steps(R7, [
      [[0, 1, 2, 3, 4], 'The <b>builder</b> registers services (here a product store) and settings. <b>Build()</b> creates the app.'],
      [[6, 7, 9, 12], 'Then you add <b>middleware</b> and <b>endpoints</b>. Every request flows through the same pipeline.', 3800],
      [[9, 10], '<b>GET /products/7</b> matches the route, passes auth (no rule on this endpoint), and the handler returns <b>200 OK</b> with JSON.', 4000, 'l7res'],
      [[10], '<b>GET /products/99</b> reaches the handler, but there is no such product, so it returns <b>404</b>.', 3600, 'l7res'],
      [[9], '<b>/products/abc</b> fails the <b>{id:int}</b> route constraint. No endpoint matches, so the answer is 404 without running any handler.', 4000, 'l7res'],
      [[9, 12], 'Handlers just list what they need. ASP.NET Core <b>binds</b> each parameter from the route, the body or the service container.', 3800],
      [[19], 'POST needs a logged-in caller: <b>RequireAuthorization()</b>. Without a valid token the authorization step answers <b>401</b>.', 4000, 'l7res'],
      [[14, 15, 16], 'A price of 0 fails validation. <b>ValidationProblem</b> returns <b>400</b> with a standard problem-details body.', 3800, 'l7res'],
      [[17, 18], 'A valid product is stored, and the API returns <b>201 Created</b> with a <b>Location</b> header for the new item.', 3800, 'l7res'],
      [[21], 'Correct status codes are part of your API contract: 200, 201, 400, 401, 404 each tell the client what to do next.', 3400]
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
    return K.region(p, x, 168, 370, 210, n === 1 ? 'Request 1 scope' : 'Request 2 scope') +
      K.chip(p + 'svc', x + 20, 204, esc(C8.code.svc), 'blue') +
      K.chip(p + 'clk', x + 20, 248, esc(C8.code.clk), 'purple') +
      K.chip(p + 'x0', x + 150, 248, esc(v[0]), 'green') +
      K.chip(p + 'x1', x + 20, 292, esc(v[1]), 'amber') +
      K.chip(p + 'x2', x + 150, 292, esc(v[2]), 'amber');
  };
  S.push({
    level: 'adv', id: 'di-lifetimes', title: 'Dependency Injection Lifetimes', pillar: 'Design', file: 'Services.cs',
    tag: 'The service container creates your objects. <b>Singleton</b> = one per app, <b>scoped</b> = one per request, <b>transient</b> = new every time.',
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
      K.box('l8con', 20, 12, 340, K.hd('Service container') + C8.code.rows.map(function (r, i) { return K.field('l8r' + i, esc(r[0]), r[1]); }).join(''), 'blue', P + 'sm') +
      K.region('l8sing', 380, 12, 400, 140, 'App lifetime') +
      K.chip('l8clk', 400, 48, esc(C8.code.clk), 'purple') +
      K.chip('l8cache', 520, 48, esc(C8.code.cache), 'red') +
      K.chip('l8cap', 520, 94, 'holds ctx#1 forever', 'red') +
      scope8(1) + scope8(2) +
      K.note('l8end', 515, 30, 255, 'Request 1 is done: its scope is disposed, with ctx#1 and its transients. The singleton clock lives on.', 'gray') +
      K.note('l8err', 410, 190, 370, '<div class="' + P + 'code">' + esc(C8.code.err) + '</div><div class="' + P + 'sub">Scope validation catches this at startup in Development.</div>', 'red') +
      K.moral('l8moral', 'Singleton per app, scoped per request, transient per resolve'),
    steps: K.steps(R8, [
      [[0, 1, 2, 3], 'You register each service with a <b>lifetime</b>. The container decides when to create, share and dispose them.'],
      [[5], 'A request arrives and ASP.NET Core opens a <b>scope</b> for it. The handler asks for <b>OrderService</b>.', 3400],
      [[0, 7], 'OrderService needs an <b>IClock</b>. It is a singleton, so the first request creates <b>clock#1</b> and the whole app shares it.', 3800, 'l8clk'],
      [[1, 7], '<b>OrderContext</b> is scoped: one instance, ctx#1, for everything in this request.', 3400],
      [[2, 8], '<b>PriceFormatter</b> is transient: asked for twice, it is created twice: fmt#1 and fmt#2.', 3600],
      [[12, 13], 'Request 2 gets the <b>same clock#1</b>, a new ctx#2, and two new formatters: fmt#3 and fmt#4.', 3800, 'l8s2clk'],
      [[1], 'When a request ends, its scope is <b>disposed</b>. Scoped and transient services from that scope go with it.', 3600, 'l8end'],
      [[15, 16, 17], 'The trap: a singleton that keeps a scoped service (a <b>captive dependency</b>). ctx#1 would live forever and be shared across requests.', 4200, 'l8err'],
      [[0, 1, 2], 'Rule of thumb: a service may depend only on services that live as long as it or longer.', 3400]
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
    K.txt(a, 'l9cnt', 'Queries: ' + (k === 3 ? NPLUS1 : 1));
    K.tone(a, 'l9cnt', k === 3 ? 'red' : k >= 4 ? 'green' : 'gray');
    [0, 1, 2, 3, 4].forEach(function (i) { K.on(a, 'l9n' + i, k === 3); });
    K.on(a, 'l9rows', k === 2 || k === 5 || k === 6);
    K.txt(a, 'l9rows', '&larr; ' + 'Rows: ' + (k === 6 ? ALL9.toLocaleString('en-US') : PAID9 + (k === 5 ? esc(C9.code.cols) : '')));
    K.tone(a, 'l9rows', k === 6 ? 'red' : 'green');
    K.on(a, 'l9mem', k === 6);
    K.on(a, 'l9trk', k === 7);
    K.on(a, 'l9moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'ef-core', title: 'EF Core: LINQ Becomes SQL', pillar: 'Data', file: 'ShopDb.cs',
    tag: '<b>EF Core</b> turns LINQ into SQL. Good queries let the database filter and join; bad ones send <b>51 queries</b> or load every row.',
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
      K.box('l9app', 20, 30, 190, K.hd('App (C#)') + K.sub('LINQ on DbSet&lt;Order&gt;'), 'blue') +
      K.box('l9db', 590, 30, 190, K.hd('SQL database') + K.sub('Orders: 2,000 rows, 50 paid'), 'purple') +
      K.note('l9map', 230, 30, 340, '<b>DbContext</b> is a session with the database. Each <b>DbSet</b> maps a class to a table: Order to Orders.', 'blue') +
      K.chip('l9cnt', 230, 30, '', 'gray') +
      [0, 1, 2, 3, 4].map(function (i) { return K.chip('l9n' + i, 240 + i * 66, 80, i === 4 ? '&hellip;' : 'SQL', 'red'); }).join('') +
      K.chip('l9rows', 230, 124, '', 'green') +
      K.box('l9mem', 20, 104, 190, K.hd('Filter in memory') + K.sub('2,000 objects built, 1,950 thrown away'), 'red') +
      I(P + 'l9sql', 20, 200, K.hd('SQL sent (simplified)') + '<div class="' + P + 'code" id="' + P + 'l9sqlt"></div>', { w: 760, cls: 'card blue hidden' }) +
      K.box('l9trk', 20, 200, 760, K.hd('Change tracking') + K.sub('Normal queries keep a snapshot of every entity, so SaveChanges() can send an UPDATE for just the changed columns. For read-only screens, AsNoTracking() skips that work and memory.'), 'amber') +
      K.moral('l9moral', 'Let the database filter and join, and count your queries'),
    steps: K.steps(R9, [
      [[0, 1, 2, 3, 4], 'A <b>DbContext</b> class lists the tables as <b>DbSet</b> properties. EF Core maps classes to tables and rows to objects.'],
      [[7], 'LINQ on a DbSet is an <b>IQueryable</b>: EF Core reads the lambda and writes SQL, so the WHERE runs in the database.', 3800],
      [[7], 'The first query returns the <b>50</b> paid orders. So far, so good: one round trip.', 3400, 'l9rows'],
      [[8, 9], 'Then the loop asks for each customer separately: <b>1 + 50 = 51 queries</b>. This is the <b>N+1 problem</b>, and it grows with the data.', 4200, 'l9cnt'],
      [[12, 13, 14], 'Project what the screen needs with <b>Select</b>. EF Core writes one SQL statement with a <b>JOIN</b>.', 3800, 'l9cnt'],
      [[14], 'One round trip, 50 small rows with only three columns. Less data, less time, less load on the database.', 3400],
      [[17], '<b>AsEnumerable()</b> switches to in-memory LINQ: all 2,000 rows travel to the app, then 1,950 are thrown away.', 4000, 'l9mem'],
      [[20], 'EF Core tracks the entities it loads. For read-only lists, <b>AsNoTracking()</b> is faster and uses less memory.', 3800],
      [[11, 12], 'Turn on SQL logging in development, read what EF sends, and watch the query count per request.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'minimal-api': {
      facts: [['Middleware', 'A step in the request pipeline; runs in the order it is added'], ['Endpoint', 'A route plus the handler that answers it'],
        ['Route constraint', 'A rule like {id:int} that a URL part must match'], ['Problem details', 'A standard JSON shape for errors (RFC 9457, which replaced RFC 7807)'], ['TypedResults', 'Typed versions of Results that also describe the API for OpenAPI']],
      pitfalls: ['Adding UseAuthorization before UseAuthentication: the user is not known yet, so checks fail.', 'Returning 200 with an error message in the body; clients and monitoring cannot tell it failed.',
        'Trusting the body without validation; check ranges and required fields and answer 400.'],
      uses: ['Small JSON APIs and microservices with little ceremony.', 'Back ends for mobile and single-page apps; controllers remain an option for large APIs.'],
      interview: [{ q: 'Minimal APIs or controllers?', a: 'Both run on the same pipeline. Minimal APIs are lighter and good for small, focused services; controllers group many actions with filters and conventions. Teams pick one style per service.' },
        { q: 'What is the difference between 401 and 403?', a: '401 means the caller is not authenticated (no or bad credentials). 403 means the caller is known but not allowed to do this.' }]
    },
    'di-lifetimes': {
      facts: [['Singleton', 'One instance for the app; must be thread-safe'], ['Scoped', 'One instance per scope; in ASP.NET Core, per request'],
        ['Transient', 'A new instance every time it is resolved'], ['Captive dependency', 'A long-lived service holding a shorter-lived one'], ['Constructor injection', 'Dependencies arrive as constructor parameters']],
      pitfalls: ['Registering a DbContext as a singleton: it is not thread-safe and grows forever. AddDbContext makes it scoped.', 'Resolving scoped services from the root provider in a background service; create a scope with IServiceScopeFactory.',
        'Storing per-user data in a singleton field, so users see each other\'s data.'],
      uses: ['Swapping a real email sender for a fake in tests.', 'Sharing one HttpClient handler pool through IHttpClientFactory.'],
      interview: [{ q: 'Why is a scoped service inside a singleton a problem?', a: 'The singleton lives for the whole app, so it keeps the first scoped instance forever and shares it across requests and threads.' },
        { q: 'What lifetime should a DbContext have in a web app?', a: 'Scoped: one per request. AddDbContext registers it that way by default.' }]
    },
    'ef-core': {
      facts: [['DbContext', 'A unit of work with the database; usually scoped per request'], ['IQueryable', 'A query EF Core can translate to SQL'],
        ['N+1 problem', 'One query for a list, then one more per item'], ['Include', 'Load related data in the same query'], ['Migrations', 'Versioned schema changes created from your model (dotnet ef migrations add)']],
      pitfalls: ['Lazy loading in a loop, which hides N+1 queries.', 'Calling ToList() or AsEnumerable() too early, so filtering happens in memory.',
        'Loading whole entities for a list screen when a Select of three columns would do.'],
      uses: ['CRUD back ends for business apps on SQL Server, PostgreSQL or SQLite.', 'Reports that project and aggregate in the database.'],
      interview: [{ q: 'How do you find an N+1 problem?', a: 'Log the SQL (or use a profiler or tracing) and count queries per request; a list page that sends one query per row has N+1. Fix it with a projection or Include.' },
        { q: 'IQueryable or IEnumerable?', a: 'IQueryable builds an expression the provider turns into SQL; IEnumerable runs in memory. Keep queries IQueryable until the filtering and paging are done.' }]
    }
  });
})();
