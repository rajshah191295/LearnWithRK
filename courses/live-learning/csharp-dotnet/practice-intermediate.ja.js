/* C# & .NET track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (paid orders 2500 + 4800 + 3900 = 11200; POT-03 = 4 checks; 300 / 200 / 400 ms).
 * Solutions are C#, shown with the 'java' highlighter. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'linq-pipeline': {
    quiz: [
      { q: 'レッスンで、.Where(o => o.Paid && o.City == "Tokyo") の後に残る注文は？', o: ['#1、#3、#5', '#1 と #3', '#3 だけ', '#1、#3、#4'], a: 1,
        why: '#5 は東京ですが未払い、#4 は支払済みですが福岡です。両方の条件を満たすのは #1 と #3 だけです。' },
      { q: 'paidTokyo のクエリが実際に実行されるのはいつ？', o: ['.Where を呼んだとき', 'List を作ったとき', 'コンパイル時', '.ToList() が列挙したとき'], a: 3,
        why: 'LINQ は遅延実行を使います。Where、OrderBy、Select はクエリを組み立てるだけです。ToList、foreach、Count、Sum で実行されます。' },
      { q: 'レッスンのデータで orders.Where(o => o.Paid).Sum(o => o.Total) はいくつ？', o: ['11200', '13100', '7300', '9900'], a: 0,
        why: '支払済みの注文は #1（2500）、#3（4800）、#4（3900）です：2500 + 4800 + 3900 = 11200。' },
      { q: 'あるメソッドが同じクエリを 3 回ループします。何が危ない？', o: ['問題ない：LINQ は結果をキャッシュする', 'コンパイルできない', 'クエリが 3 回実行される。ToList() を 1 回呼んでリストを使い回す', 'リストが読み取り専用になる'], a: 2,
        why: '遅延クエリは列挙のたびに再実行されます。データベースが相手なら、3 回の往復になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> レッスンの 5 件の注文から、都市ごとの支払済み合計を大きい順に表示してください：Tokyo 7300、Fukuoka 3900。',
      hint: '支払済みの注文に絞り、都市で GroupBy し、キーと Sum を Select して、合計で OrderByDescending します。',
      solution: 'var perCity = orders\n    .Where(o => o.Paid)\n    .GroupBy(o => o.City)\n    .Select(g => new { City = g.Key, Total = g.Sum(o => o.Total) })\n    .OrderByDescending(x => x.Total);\n\nforeach (var c in perCity)\n    Console.WriteLine($"{c.City} {c.Total}");   // Tokyo 7300, Fukuoka 3900',
      lang: 'java'
    }
  },
  'collections-generics': {
    quiz: [
      { q: 'レッスンのリストで、skus.Contains("POT-03") は何件をチェックする？', o: ['1', '5', '2', '4'], a: 3,
        why: 'Contains はインデックス 0 からたどります。POT-03 はインデックス 3 にあるので、TEA-01、TEA-02、CUP-07、POT-03 の 4 件をチェックします。' },
      { q: '5 万件の注文 ID を何度も検索します。最も向いているコレクションは？', o: ['Dictionary<int, Order>', 'Contains を使う List<Order>', '日付順に並べた配列', 'すべての ID をつなげた文字列'], a: 0,
        why: 'Dictionary はほぼ定数時間でキーを見つけます。List の検索は線形なので、繰り返すと遅くなります。' },
      { q: 'そのキーがないとき、stock["CUP-09"] はどうなる？', o: ['0 を返す', 'null を返す', 'KeyNotFoundException を投げる', '値 0 でキーを追加する'], a: 2,
        why: 'インデクサーはキーがないと例外を投げます。キーがないかもしれないときは TryGetValue（または GetValueOrDefault）を使いましょう。' },
      { q: 'List<string> で skus.Add(42) がコンパイルできないのはなぜ？', o: ['リストは数値を持てない', 'ジェネリック型パラメーターが string なので、コンパイラーが int を拒否する（CS1503）', 'Add は配列でしか使えない', '42 は予約された値'], a: 1,
        why: 'ジェネリックはコンパイル時の型安全性を与えます。List<string> は string だけを受け付け、実行時のキャストもいりません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> インポートファイルに SKU が並び、いくつかは重複しています：TEA-01、CUP-07、TEA-01、POT-03、CUP-07。各 SKU の出現回数を数え、2 回以上出てくる SKU を一覧にしてください。',
      hint: 'GetValueOrDefault を使った Dictionary<string, int> で書けます。GroupBy でも書けます。',
      solution: 'var rows = new[] { "TEA-01", "CUP-07", "TEA-01", "POT-03", "CUP-07" };\nvar counts = new Dictionary<string, int>();\nforeach (var sku in rows)\n    counts[sku] = counts.GetValueOrDefault(sku) + 1;\n\nvar dupes = counts.Where(kv => kv.Value > 1).Select(kv => kv.Key);\nConsole.WriteLine(string.Join(", ", dupes));   // TEA-01, CUP-07',
      lang: 'java'
    }
  },
  'async-await': {
    quiz: [
      { q: '3 つの await が順に 300、200、400 ms かかります。メソッド全体ではおよそ何 ms？', o: ['400 ms', '300 ms', '900 ms', '133 ms'], a: 2,
        why: '各 await は前の呼び出しが終わるのを待つので、時間は足し算になります：300 + 200 + 400 = 900 ms。' },
      { q: '同じ 3 つの呼び出しを先にすべて開始し、Task.WhenAll で待ちます。今度はおよそ何 ms？', o: ['400 ms（最も遅い呼び出し）', '900 ms', '200 ms（最も速い呼び出し）', '0 ms'], a: 0,
        why: '同時に動くので、合計はおよそ最も長いものになります：400 ms。' },
      { q: 'await がネットワークの応答を待つ間、スレッドは何をしている？', o: ['CPU 100% で空回りしている', '眠っているが、このメソッド用に確保されたまま', '破棄される', 'プールに戻り、ほかの仕事ができる'], a: 3,
        why: 'I/O の場合、await はスレッドを解放します。応答が届くと、どれかのスレッドがメソッドを続けます。' },
      { q: 'Web API でよくある async のバグはどの行？', o: ['await Task.WhenAll(a, b);', 'var x = GetStockAsync().Result;', 'var x = await GetStockAsync();', 'return await db.SaveChangesAsync();'], a: 1,
        why: '.Result はタスクが終わるまでスレッドをブロックします。負荷がかかるとスレッドプールが枯渇します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> あるページがユーザープロフィール（250 ms）と最近の注文（350 ms）を順番に読み込み、合計 600 ms かかります。2 つの呼び出しは独立しています。約 350 ms で済むように書き直してください。',
      hint: 'どちらかを await する前に両方のタスクを開始し、Task.WhenAll で待つか、それぞれを await します。',
      solution: 'Task<Profile> profileTask = api.GetProfileAsync(userId);   // starts now\nTask<List<Order>> ordersTask = api.GetOrdersAsync(userId); // starts now\nawait Task.WhenAll(profileTask, ordersTask);              // about 350 ms\n\nvar page = new Page(await profileTask, await ordersTask);',
      lang: 'java'
    }
  }
});
