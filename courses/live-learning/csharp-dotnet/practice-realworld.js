/* C# & .NET track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (400 req/s x 0.3 s = 120; 8% net 5,670 tax 453; total 14,384; 8 routes).
 * Tax content is general education only: check the official National Tax Agency guidance.
 * Solutions are C#, shown with the 'java' highlighter. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'incident-sync-over-async': {
    quiz: [
      { q: 'p95 latency is 9,000 ms but CPU is only 20%. What does that suggest first?', o: ['The servers need faster CPUs', 'The JIT is too slow', 'The database has too many indexes', 'Requests are waiting on something, such as blocked threads'], a: 3,
        why: 'Slow with idle CPU means waiting, not computing. Blocked threads, locks or a slow dependency are the usual suspects.' },
      { q: 'At 400 requests per second and 0.3 s per blocking call, about how many threads are blocked at once?', o: ['120', '8', '400', '1,333'], a: 0,
        why: 'Little\'s law: 400 x 0.3 = 120. A pool that starts near the core count cannot keep up, so requests queue.' },
      { q: 'What is the right fix for http.GetStringAsync(url).Result in a request handler?', o: ['Raise the thread pool minimum to 500', 'Wrap it in Task.Run', 'Make the handler async and await the call', 'Add a retry loop'], a: 2,
        why: 'Await releases the thread while the call is in flight. The other options hide the problem or make it worse.' },
      { q: 'Which item belongs in a blameless postmortem?', o: ['The name of the developer who wrote .Result', 'A timeline, root cause and follow-ups with owners and dates', 'Only the final fix', 'Nothing, if the service is up again'], a: 1,
        why: 'Postmortems improve the system, not blame people: what happened, why, and what will change, with owners.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Find and fix the blocking in this method: <code>public Order Load(int id) { var json = _http.GetStringAsync($"/orders/{id}").Result; return JsonSerializer.Deserialize&lt;Order&gt;(json)!; }</code>. Callers are ASP.NET Core endpoints.',
      hint: 'Change the signature to return Task&lt;Order&gt;, await the call, pass a CancellationToken, and update callers to await.',
      solution: 'public async Task<Order> LoadAsync(int id, CancellationToken ct)\n{\n    var json = await _http.GetStringAsync($"/orders/{id}", ct);\n    return JsonSerializer.Deserialize<Order>(json)!;\n}\n\n// caller\napp.MapGet("/orders/{id}", async (int id, OrderClient c, CancellationToken ct) =>\n    Results.Ok(await c.LoadAsync(id, ct)));',
      lang: 'java'
    }
  },
  'invoice-japan': {
    quiz: [
      { q: 'Which C# type should hold yen amounts and tax rates?', o: ['double', 'float', 'decimal', 'int for amounts, double for rates'], a: 2,
        why: 'decimal is base-10 and exact for values like 0.08. double is binary and drifts in sums.' },
      { q: 'The 8% items total 5,670 yen net. With this client\'s floor rule, what is the 8% tax under the per-rate method?', o: ['452 yen', '454 yen', '453.6 yen', '453 yen'], a: 3,
        why: '5,670 x 0.08 = 453.6, rounded down once for the rate: 453 yen. Rounding each line first would give 452.' },
      { q: 'What does a qualified invoice registration number look like?', o: ['T followed by 13 digits', 'JP followed by 10 digits', 'Any 8-digit number', 'The company\'s phone number'], a: 0,
        why: 'The registration number is the letter T plus 13 digits. Validate it, and check the official source for details.' },
      { q: 'An invoice is issued at 23:30 UTC on 24 December. Which date should print for a customer in Japan?', o: ['24 December', '25 December', 'It depends on daylight saving time', '23 December'], a: 1,
        why: 'Japan is UTC+9 with no daylight saving, so 23:30 UTC is 08:30 the next day in Japan: 25 December.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a method that takes invoice lines (unit price, quantity, rate 0.08m or 0.10m) and returns the tax per rate, rounded down once per rate. Check it with the lesson lines: 8% gives 453 and 10% gives 751.',
      hint: 'GroupBy the rate, Sum UnitYen * Qty, multiply by the rate, then Math.Floor. Keep everything decimal.',
      solution: 'public static Dictionary<decimal, decimal> TaxPerRate(IEnumerable<Line> lines) =>\n    lines.GroupBy(l => l.Rate)\n         .ToDictionary(g => g.Key,\n                       g => Math.Floor(g.Sum(l => l.UnitYen * l.Qty) * g.Key));\n\nvar tax = TaxPerRate(lines);\nConsole.WriteLine(tax[0.08m]);   // 453\nConsole.WriteLine(tax[0.10m]);   // 751',
      lang: 'java'
    }
  },
  'modernize-dotnet': {
    quiz: [
      { q: 'What is the status of .NET Framework 4.8.1?', o: ['It is the final .NET Framework version: supported with Windows, but no new features', 'It is no longer supported anywhere', 'It is being replaced by .NET Framework 5', 'It runs natively on Linux'], a: 0,
        why: '4.8.1 is the last version. It gets fixes as part of Windows, while new features go to modern .NET.' },
      { q: 'Which part of the legacy app has no direct equivalent in modern .NET and must be rewritten?', o: ['Class libraries', 'MVC controllers', 'LINQ queries', 'The Web Forms admin pages'], a: 3,
        why: 'Web Forms is not part of modern .NET. Teams rewrite those pages, for example with Razor Pages or Blazor.' },
      { q: 'Why move shared libraries to netstandard2.0 (or multi-target) first?', o: ['It makes them faster', 'Both the old .NET Framework app and the new .NET app can use the same code', 'It is required for YARP', 'It removes all Windows dependencies automatically'], a: 1,
        why: 'netstandard2.0 libraries work in .NET Framework 4.6.1+ and in modern .NET, so the business logic is shared during the migration.' },
      { q: 'What does the YARP proxy do in the strangler fig approach?', o: ['It converts C# code to the new framework', 'It replaces the database', 'It sends each route to the old or the new app, so routes can move one at a time', 'It runs Web Forms on Linux'], a: 2,
        why: 'The proxy is the switch: users keep one address while routes move to the new app one by one, each easy to roll back.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the YARP configuration (appsettings.json style) for the moment when only <code>/api/orders</code> has moved: that route goes to the new app at http://new-app:8080, everything else to the old site at http://old-app.',
      hint: 'Two routes, two clusters. The specific path gets its own route; a catch-all {**rest} route sends the rest to the old cluster.',
      solution: '"ReverseProxy": {\n  "Routes": {\n    "orders": { "ClusterId": "new", "Match": { "Path": "/api/orders/{**rest}" } },\n    "legacy": { "ClusterId": "old", "Match": { "Path": "/{**rest}" } }\n  },\n  "Clusters": {\n    "new": { "Destinations": { "d1": { "Address": "http://new-app:8080/" } } },\n    "old": { "Destinations": { "d1": { "Address": "http://old-app/" } } }\n  }\n}',
      lang: 'java'
    }
  }
});
