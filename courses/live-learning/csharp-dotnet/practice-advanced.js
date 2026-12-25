/* C# & .NET track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (2 requests x 2 transients = 4 formatters; 1 + 50 = 51 queries; 2,000 rows).
 * Solutions are C#, shown with the 'java' highlighter. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'minimal-api': {
    quiz: [
      { q: 'GET /products/abc hits an app with only MapGet("/products/{id:int}", ...). What happens?', o: ['The handler runs with id = 0', '400 Bad Request from the handler', 'No endpoint matches, so the response is 404', '500 Internal Server Error'], a: 2,
        why: 'The {id:int} constraint does not match "abc", so routing finds no endpoint and the handler never runs.' },
      { q: 'A POST endpoint has RequireAuthorization() and the caller sends no token. Which status code comes back?', o: ['401 Unauthorized', '403 Forbidden', '404 Not Found', '200 OK with an error message'], a: 0,
        why: '401 means "not authenticated". 403 would mean the caller is known but not allowed.' },
      { q: 'Where does the Product parameter in MapPost("/products", (Product p, IProductStore store) => ...) come from?', o: ['The query string', 'The service container', 'A cookie', 'The JSON request body'], a: 3,
        why: 'Complex types are bound from the JSON body by default; registered services such as IProductStore come from DI.' },
      { q: 'What should a successful POST that creates a product return?', o: ['200 OK with no body', '201 Created with a Location header', '204 No Content', '302 Found'], a: 1,
        why: '201 Created tells the client a new resource exists, and Location says where to find it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add <code>DELETE /products/{id:int}</code> to the lesson API: only logged-in callers may delete; return 204 when deleted and 404 when the product does not exist.',
      hint: 'Use MapDelete with RequireAuthorization(). Let the store return true or false, and map that to Results.NoContent() or Results.NotFound().',
      solution: 'app.MapDelete("/products/{id:int}", (int id, IProductStore store) =>\n    store.Remove(id) ? Results.NoContent() : Results.NotFound())\n   .RequireAuthorization();\n\n// IProductStore: bool Remove(int id);  // true when an item was removed',
      lang: 'java'
    }
  },
  'di-lifetimes': {
    quiz: [
      { q: 'Two requests each resolve PriceFormatter twice. It is registered as transient. How many instances are created?', o: ['1', '2', '8', '4'], a: 3,
        why: 'Transient means a new instance for every resolve: 2 per request x 2 requests = 4.' },
      { q: 'Which lifetime gives one instance per HTTP request?', o: ['Scoped', 'Singleton', 'Transient', 'Static'], a: 0,
        why: 'ASP.NET Core creates a scope per request; a scoped service is created once in that scope and disposed at the end.' },
      { q: 'A singleton ReportCache takes an OrderContext (scoped) in its constructor. What is the problem?', o: ['None: the container makes a new context each time', 'The cache gets a new instance per request', 'The singleton captures one scoped instance and keeps it for the app\'s whole life', 'Singletons cannot have constructor parameters'], a: 2,
        why: 'This is a captive dependency. In Development, scope validation throws "Cannot consume scoped service ... from singleton".' },
      { q: 'What lifetime does AddDbContext give a DbContext by default?', o: ['Singleton', 'Scoped', 'Transient', 'Thread-static'], a: 1,
        why: 'Scoped: one context per request. A DbContext is not thread-safe, so it must not be a singleton.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A background worker (a singleton hosted service) must save a daily report with the scoped ShopDb once a night. Write the loop body so it uses a fresh DbContext each run.',
      hint: 'Inject IServiceScopeFactory, create a scope per run, and resolve ShopDb from that scope.',
      solution: 'public class NightlyReport(IServiceScopeFactory scopes) : BackgroundService\n{\n    protected override async Task ExecuteAsync(CancellationToken ct)\n    {\n        while (!ct.IsCancellationRequested)\n        {\n            using (var scope = scopes.CreateScope())\n            {\n                var db = scope.ServiceProvider.GetRequiredService<ShopDb>();\n                await ReportWriter.SaveAsync(db, ct);   // fresh context each night\n            }\n            await Task.Delay(TimeSpan.FromHours(24), ct);\n        }\n    }\n}',
      lang: 'java'
    }
  },
  'ef-core': {
    quiz: [
      { q: 'A page loads 50 paid orders, then calls FindAsync for each order\'s customer. How many queries is that (customers all different)?', o: ['1', '50', '51', '2'], a: 2,
        why: 'One query for the orders plus one per order: 1 + 50 = 51. That is the N+1 problem.' },
      { q: 'Which change sends a single SQL statement for the same screen?', o: ['A Select projection that reads o.Customer.Name, so EF writes a JOIN', 'Wrapping the loop in a transaction', 'Calling ToList() earlier', 'Adding AsEnumerable()'], a: 0,
        why: 'Projecting through the navigation property lets EF Core translate everything into one query with a JOIN.' },
      { q: 'db.Orders.AsEnumerable().Where(o => o.Paid) on a table of 2,000 rows with 50 paid. What happens?', o: ['SQL WHERE returns 50 rows', 'It does not compile', 'EF caches the 50 rows', 'All 2,000 rows are loaded, then filtered in memory'], a: 3,
        why: 'After AsEnumerable(), LINQ runs in memory. The database sends every row and the app throws 1,950 away.' },
      { q: 'When is AsNoTracking() a good choice?', o: ['When you will change the entities and call SaveChanges', 'For read-only queries such as list screens and reports', 'Only for INSERT statements', 'Never; it is deprecated'], a: 1,
        why: 'Without tracking, EF skips the snapshots used to detect changes, which saves time and memory when you only read.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A report must show, for each customer, their name and the total of their paid orders, biggest first, top 10. Write one EF Core query that does all the work in the database.',
      hint: 'Start from Orders, filter Paid, GroupBy the customer name, Select the name and Sum, then OrderByDescending and Take(10).',
      solution: 'var top = await db.Orders\n    .Where(o => o.Paid)\n    .GroupBy(o => o.Customer.Name)\n    .Select(g => new { Name = g.Key, Total = g.Sum(o => o.Total) })\n    .OrderByDescending(x => x.Total)\n    .Take(10)\n    .ToListAsync();   // one SQL query with JOIN, GROUP BY, ORDER BY and TOP / LIMIT',
      lang: 'java'
    }
  }
});
