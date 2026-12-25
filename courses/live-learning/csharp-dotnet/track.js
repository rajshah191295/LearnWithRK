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
      h: 'Types and syntax',
      rows: [
        ['int · long · decimal · double · bool', 'Value types; use decimal for money'],
        ['string · arrays · class · record', 'Reference types; assignment copies the reference'],
        ['struct · readonly record struct', 'Small value types; assignment copies the data'],
        ['string?', 'May be null; the compiler warns before you dereference it'],
        ['?. · ??', 'Null-conditional access · default when null'],
        ['record Point(int X, int Y)', 'Value equality, ToString, with-expressions'],
        ['var', 'Type inferred by the compiler; still statically typed']
      ]
    },
    {
      h: 'Collections and LINQ',
      rows: [
        ['List&lt;T&gt;', 'Ordered, indexed; Contains scans every item'],
        ['Dictionary&lt;K,V&gt; · TryGetValue', 'Fast lookup by key; no exception when missing'],
        ['HashSet&lt;T&gt;', 'Unique items, fast Contains'],
        ['Where · Select · OrderBy', 'Filter · shape · sort'],
        ['GroupBy · Sum · Count · Any', 'Group and aggregate; Any stops at the first match'],
        ['ToList() · foreach', 'Run a deferred query (once!)']
      ]
    },
    {
      h: 'Async',
      rows: [
        ['async Task&lt;T&gt;', 'A method that finishes later with a T'],
        ['await', 'Wait without blocking the thread'],
        ['Task.WhenAll(a, b)', 'Run independent work at the same time'],
        ['CancellationToken', 'Let callers stop long work'],
        ['.Result · .Wait()', 'Blocks a thread: avoid in app code']
      ]
    },
    {
      h: 'ASP.NET Core',
      rows: [
        ['WebApplication.CreateBuilder', 'Services, configuration, logging'],
        ['AddSingleton · AddScoped · AddTransient', 'One per app · per request · per resolve'],
        ['app.UseAuthentication() · UseAuthorization()', 'Middleware, in this order'],
        ['app.MapGet("/x/{id:int}", ...)', 'Endpoint with a route constraint'],
        ['Results.Ok · Created · NotFound · ValidationProblem', '200 · 201 · 404 · 400'],
        ['RequireAuthorization()', 'Callers must be signed in (401 if not)']
      ]
    },
    {
      h: 'EF Core and tools',
      rows: [
        ['DbContext · DbSet&lt;T&gt;', 'Session with the database · a table'],
        ['Select(o =&gt; new { ... })', 'Project only the columns you need'],
        ['Include(o =&gt; o.Customer)', 'Load related data in the same query'],
        ['AsNoTracking()', 'Faster read-only queries'],
        ['dotnet new · build · run · test', 'Create, compile, start and test from the CLI'],
        ['dotnet ef migrations add Name', 'Create a schema migration from the model']
      ]
    }
  ],
  project: {
    title: 'Tea Orders API',
    intro: 'Build a small ASP.NET Core minimal API for a fictional tea shop: list, find and add orders, plus a LINQ summary. It practises records, collections, LINQ, async-friendly endpoints, status codes and tests.',
    steps: [
      '<b>Create the project.</b> Run <code>dotnet new web -n TeaOrders</code> and paste the starter into Program.cs. Run it and open /orders.',
      '<b>Find one order.</b> Add <code>GET /orders/{id:int}</code> that returns 200 with the order or 404 when it is missing.',
      '<b>Add an order.</b> Add <code>POST /orders</code>: answer 400 (ValidationProblem) when City is empty or TotalYen is 0 or less, else store it and return 201 Created with a Location header.',
      '<b>Make it safe.</b> Two requests can add at the same time: protect the list with a lock, and give new orders the next id.',
      '<b>Summarise with LINQ.</b> Add <code>GET /orders/summary</code>: paid total per city, biggest first. With the starter data: Tokyo 7300, Fukuoka 3900.',
      '<b>Test it.</b> Add an xUnit project and test the summary and the 404 and 400 cases (WebApplicationFactory makes this easy).'
    ],
    starter: CSD_STARTER.code,
    lang: 'java',
    done: [
      'GET /orders/3 returns 200 with the Tokyo 4800 order; GET /orders/99 returns 404',
      'POST with TotalYen 0 returns 400 with an error for TotalYen',
      'A valid POST returns 201 and a Location header such as /orders/5',
      '/orders/summary returns Tokyo 7300 then Fukuoka 3900',
      'dotnet test passes, and nullable warnings are zero'
    ],
    stretch: [
      'Store orders in SQLite with EF Core and a migration; keep the summary as one SQL query.',
      'Add JWT sign-in and RequireAuthorization() on POST.',
      'Add 10% / 8% consumption tax per rate to the summary, rounded once per rate.'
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
