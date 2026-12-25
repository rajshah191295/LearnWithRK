/* C# & .NET track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (paid orders 2500 + 4800 + 3900 = 11200; POT-03 = 4 checks; 300 / 200 / 400 ms).
 * Solutions are C#, shown with the 'java' highlighter. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'linq-pipeline': {
    quiz: [
      { q: 'In the lesson, which orders are left after .Where(o => o.Paid && o.City == "Tokyo")?', o: ['#1, #3 and #5', '#1 and #3', '#3 only', '#1, #3 and #4'], a: 1,
        why: '#5 is in Tokyo but unpaid, and #4 is paid but in Fukuoka. Only #1 and #3 pass both tests.' },
      { q: 'When does the query in paidTokyo actually run?', o: ['When .Where is called', 'When the List is created', 'At compile time', 'When .ToList() enumerates it'], a: 3,
        why: 'LINQ uses deferred execution: Where, OrderBy and Select only build the query. ToList, foreach, Count or Sum make it run.' },
      { q: 'What is orders.Where(o => o.Paid).Sum(o => o.Total) for the lesson data?', o: ['11200', '13100', '7300', '9900'], a: 0,
        why: 'Paid orders are #1 (2500), #3 (4800) and #4 (3900): 2500 + 4800 + 3900 = 11200.' },
      { q: 'A method loops over a query three times. What is the risk?', o: ['None: LINQ caches results', 'It will not compile', 'The query runs three times; call ToList() once and reuse the list', 'The list becomes read-only'], a: 2,
        why: 'A deferred query is re-run on every enumeration. Against a database that means three round trips.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> With the five orders from the lesson, print the total of paid orders per city, biggest first: Tokyo 7300, Fukuoka 3900.',
      hint: 'Filter to paid orders, GroupBy city, Select the key and the Sum, then OrderByDescending by the sum.',
      solution: 'var perCity = orders\n    .Where(o => o.Paid)\n    .GroupBy(o => o.City)\n    .Select(g => new { City = g.Key, Total = g.Sum(o => o.Total) })\n    .OrderByDescending(x => x.Total);\n\nforeach (var c in perCity)\n    Console.WriteLine($"{c.City} {c.Total}");   // Tokyo 7300, Fukuoka 3900',
      lang: 'java'
    }
  },
  'collections-generics': {
    quiz: [
      { q: 'How many items does skus.Contains("POT-03") check in the lesson list?', o: ['1', '5', '2', '4'], a: 3,
        why: 'Contains walks from index 0. POT-03 is at index 3, so it checks TEA-01, TEA-02, CUP-07 and POT-03: 4 items.' },
      { q: 'You look up 50,000 order ids, again and again. Which collection fits best?', o: ['Dictionary<int, Order>', 'List<Order> with Contains', 'An array, sorted by date', 'A string with all ids joined'], a: 0,
        why: 'A Dictionary finds a key in about constant time. Searching a List is linear, so repeated lookups get slow.' },
      { q: 'What happens with stock["CUP-09"] when that key is missing?', o: ['It returns 0', 'It returns null', 'It throws KeyNotFoundException', 'It adds the key with value 0'], a: 2,
        why: 'The indexer throws for a missing key. Use TryGetValue (or GetValueOrDefault) when the key may be absent.' },
      { q: 'Why does skus.Add(42) fail to compile for a List<string>?', o: ['Lists cannot hold numbers', 'The generic type parameter is string, so the compiler rejects an int (CS1503)', 'Add only works on arrays', '42 is a reserved value'], a: 1,
        why: 'Generics give type safety at compile time: the List<string> only accepts strings, with no casts at run time.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An import file lists SKUs, some more than once: TEA-01, CUP-07, TEA-01, POT-03, CUP-07. Count how many times each SKU appears, and list the SKUs that appear more than once.',
      hint: 'A Dictionary<string, int> with GetValueOrDefault works; so does GroupBy.',
      solution: 'var rows = new[] { "TEA-01", "CUP-07", "TEA-01", "POT-03", "CUP-07" };\nvar counts = new Dictionary<string, int>();\nforeach (var sku in rows)\n    counts[sku] = counts.GetValueOrDefault(sku) + 1;\n\nvar dupes = counts.Where(kv => kv.Value > 1).Select(kv => kv.Key);\nConsole.WriteLine(string.Join(", ", dupes));   // TEA-01, CUP-07',
      lang: 'java'
    }
  },
  'async-await': {
    quiz: [
      { q: 'Three awaits in a row take 300, 200 and 400 ms. About how long does the method take?', o: ['400 ms', '300 ms', '900 ms', '133 ms'], a: 2,
        why: 'Each await waits for the previous call to finish, so the times add up: 300 + 200 + 400 = 900 ms.' },
      { q: 'The same three calls are started first and then awaited with Task.WhenAll. About how long now?', o: ['400 ms, the slowest call', '900 ms', '200 ms, the fastest call', '0 ms'], a: 0,
        why: 'They run at the same time, so the total is roughly the longest one: 400 ms.' },
      { q: 'What does the thread do while an await waits for a network reply?', o: ['It spins at 100% CPU', 'It sleeps but stays reserved for this method', 'It is destroyed', 'It returns to the pool and can do other work'], a: 3,
        why: 'For I/O, await releases the thread. When the reply arrives, a thread continues the method.' },
      { q: 'Which line is a classic async bug in a web API?', o: ['await Task.WhenAll(a, b);', 'var x = GetStockAsync().Result;', 'var x = await GetStockAsync();', 'return await db.SaveChangesAsync();'], a: 1,
        why: '.Result blocks a thread until the task finishes. Under load that starves the thread pool.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A page loads a user profile (250 ms) and their last orders (350 ms) one after another, 600 ms in total. The two calls are independent. Rewrite it to take about 350 ms.',
      hint: 'Start both tasks before awaiting either one, then await Task.WhenAll or await each task.',
      solution: 'Task<Profile> profileTask = api.GetProfileAsync(userId);   // starts now\nTask<List<Order>> ordersTask = api.GetOrdersAsync(userId); // starts now\nawait Task.WhenAll(profileTask, ordersTask);              // about 350 ms\n\nvar page = new Page(await profileTask, await ordersTask);',
      lang: 'java'
    }
  }
});
