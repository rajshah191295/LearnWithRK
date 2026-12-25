/* C# & .NET track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (prices 1200 + 800 + 450 = 2450; points X = 1 / 99). Solutions are C#,
 * shown with the 'java' highlighter. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dotnet-runtime': {
    quiz: [
      { q: 'What does dotnet build put inside OrderTool.dll?', o: ['Machine code for the build computer\'s CPU', 'The original C# source, compressed', 'IL code plus metadata about the types', 'A Windows installer'], a: 2,
        why: 'The C# compiler produces IL, a CPU-neutral instruction set, plus metadata. The runtime compiles IL to machine code later.' },
      { q: 'When does the JIT compiler turn a method into native code?', o: ['When the method is first called at run time', 'During dotnet build', 'When the app is installed', 'Never: IL is interpreted line by line'], a: 0,
        why: 'The JIT compiles each method the first time it runs (and can recompile hot methods with more optimization later). That is why one build fits many CPUs.' },
      { q: 'Your program creates objects with new and never frees them. What happens to objects nothing refers to any more?', o: ['They stay until the program ends', 'The garbage collector frees their memory', 'You must call Dispose on each one', 'The compiler deletes them at build time'], a: 1,
        why: 'The GC finds unreachable objects and frees them. Dispose is for releasing other resources (files, connections), not ordinary memory.' },
      { q: 'A colleague copies the same OrderTool.dll from Windows to a Linux server. What does it need there?', o: ['A rebuild on Linux', 'Mono and Wine', 'Nothing at all', 'The matching .NET runtime installed (or a self-contained publish)'], a: 3,
        why: 'IL is cross-platform, but a framework-dependent app needs the .NET runtime on the machine. A self-contained publish bundles the runtime instead.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Extend the Program.cs from the lesson: the shop adds a 300 yen shipping fee when the total is under 3000 yen. Print the total and the amount with shipping for the prices 1200, 800 and 450.',
      hint: 'Compute the total with a loop (or prices.Sum()), then use an if or the conditional operator ?: for the fee.',
      solution: 'var prices = new[] { 1200, 800, 450 };\nint total = prices.Sum();                 // 2450\nint shipping = total < 3000 ? 300 : 0;    // 300\nConsole.WriteLine($"Total: {total} yen");\nConsole.WriteLine($"With shipping: {total + shipping} yen");  // 2750 yen',
      lang: 'java'
    }
  },
  'value-reference': {
    quiz: [
      { q: 'var s2 = s1; s2.X = 99; where s1 is a struct with X = 1. What is s1.X now?', o: ['99', '1', '0', 'It does not compile'], a: 1,
        why: 'Assigning a struct copies all its fields. s2 is a separate copy, so changing it does not touch s1.' },
      { q: 'var c2 = c1; c2.X = 99; where c1 is a class instance with X = 1. What is c1.X now?', o: ['1', 'null', '99', 'It throws an exception'], a: 2,
        why: 'For a class, the assignment copies the reference. c1 and c2 point at the same object, so both see X = 99.' },
      { q: 'Which of these is a reference type?', o: ['string', 'int', 'decimal', 'DateTime'], a: 0,
        why: 'string is a reference type (immutable, compared by content). int, decimal and DateTime are value types.' },
      { q: 'Which type is the best fit for a struct?', o: ['A Customer with orders, address and history', 'A database connection', 'A shopping cart that changes often', 'A small, immutable Money value: amount plus currency'], a: 3,
        why: 'Structs suit small immutable values without identity. Things with identity or lots of state should be classes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A teammate keeps a <code>List&lt;PointS&gt;</code> and writes <code>var p = points[0]; p.X = 5;</code> but the list does not change. Explain why, and write two fixes.',
      hint: 'p is a copy of the struct in the list. Either write the changed copy back, or make the point a class (or a record with a with-expression).',
      solution: '// p is a copy: the list still holds the old value\nvar p = points[0];\np.X = 5;\npoints[0] = p;              // fix 1: write the copy back\n\n// fix 2: immutable record struct, replace the item\npublic readonly record struct Point(int X, int Y);\npoints[0] = points[0] with { X = 5 };',
      lang: 'java'
    }
  },
  'null-records': {
    quiz: [
      { q: 'With nullable reference types on, what does string? Email tell the compiler?', o: ['Email can never be null', 'Email may be null, so warn when it is used without a check', 'Email is optional in JSON only', 'Email is stored on the stack'], a: 1,
        why: 'The ? marks a nullable reference. Flow analysis then warns (for example CS8602) when you dereference it without checking.' },
      { q: 'a.Email is null. What is a.Email?.Length ?? 0?', o: ['0', 'null', 'A NullReferenceException', '-1'], a: 0,
        why: '?. gives null instead of throwing, and ?? replaces that null with 0.' },
      { q: 'a and b are two separate record instances with the same Name and Email. What does a == b return?', o: ['False, because they are different objects', 'It does not compile for records', 'True only if both are null', 'True, because records compare by value'], a: 3,
        why: 'The compiler gives records value-based equality. A class would compare references and return False.' },
      { q: 'var c = a with { Email = "aoi@example.jp" }; What happens to a?', o: ['a.Email changes too', 'a becomes null', 'Nothing: with makes a changed copy', 'It throws because records are read-only'], a: 2,
        why: 'A with-expression creates a new record with some properties changed. The original stays as it was.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Model a product for an online shop as a record: a name, a price in yen (decimal) and an optional note. Print the note or "(none)" without any warning, then make a discounted copy at 90% of the price.',
      hint: 'Use string? for the note, ?? for the display text, and a with-expression for the copy.',
      solution: 'public record Product(string Name, decimal PriceYen, string? Note);\n\nvar tea = new Product("Sencha 100g", 1200m, null);\nConsole.WriteLine(tea.Note ?? "(none)");        // (none)\nvar sale = tea with { PriceYen = tea.PriceYen * 0.9m };\nConsole.WriteLine(sale);  // Product { Name = Sencha 100g, PriceYen = 1080.0, Note =  }',
      lang: 'java'
    }
  }
});
