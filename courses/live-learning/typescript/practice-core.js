/* TypeScript track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (price 1200 + shipping 500, 10% tax on 1000 / 2500 / 400). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-types': {
    quiz: [
      { q: 'In plain JavaScript, raw is the string "1200" from a form. What does raw + 500 give?', o: ['1700', '"1200500"', 'NaN', 'A TypeError at run time'], a: 1,
        why: 'With a string on one side, + joins text instead of adding. JavaScript raises no error, which is exactly why the bug slips through.' },
      { q: 'When does TypeScript report that totalTs(raw, 500) passes a string where a number is expected?', o: ['When a customer opens the page', 'Only when a unit test calls it', 'In the editor and at build time, before the code runs', 'Never: TypeScript only warns about syntax'], a: 2,
        why: 'Type checking happens at compile time. The editor underlines the call (TS2345) as you type, long before deploy.' },
      { q: 'What happens to type annotations in the JavaScript that actually runs?', o: ['They are removed', 'They become run-time checks', 'They make the code faster', 'They are kept as comments the browser reads'], a: 0,
        why: 'Types are erased. That is why they cost nothing at run time, and also why they cannot check data that arrives while the program runs.' },
      { q: 'Which type fits a product note that may be missing?', o: ['any', 'string', 'String', 'string | null'], a: 3,
        why: 'string | null says "a string or nothing", and TypeScript makes you handle null. any turns checks off; String is the wrapper object type, not the primitive.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A teammate wrote <code>function addPoints(points, bonus) { return points + bonus; }</code> and some callers pass strings from a form. Rewrite it in TypeScript so string callers fail to compile, and fix one caller that passes <code>"300"</code>.',
      hint: 'Annotate both parameters and the return type. At the caller, convert the string before the call.',
      hints: [
        'Which parts of a function signature tell TypeScript what goes in and what comes out?',
        'Annotate both parameters and the return type. At the caller, convert the string before the call.',
        'Write <code>(points: number, bonus: number): number</code>, and call it as <code>addPoints(Number(fromForm), 50)</code>.'
      ],
      checks: [
        { has: /\bpoints\s*:\s*number\b/, msg: 'Give <code>points</code> the type number.' },
        { has: /\bbonus\s*:\s*number\b/, msg: 'Give <code>bonus</code> the type number.' },
        { has: /\)\s*:\s*number\s*(\{|=>)/, msg: 'Annotate the return type: <code>): number</code>.' },
        { has: /\b(Number|parseInt|parseFloat)\s*\(/, msg: 'Convert the form value to a number before the call, for example with <code>Number()</code>.' },
        { not: /\bany\b/, msg: 'Avoid <code>any</code>: it switches the checks off.' }
      ],
      solution: 'function addPoints(points: number, bonus: number): number {\n  return points + bonus;\n}\n\nconst fromForm = "300";\n// addPoints(fromForm, 50);        // TS2345: string is not number\nconst total = addPoints(Number(fromForm), 50);\nconsole.log(total);                // 350',
      lang: 'typescript'
    }
  },
  'inference-functions': {
    quiz: [
      { q: 'What type does TypeScript infer for: const plan = "pro"?', o: ['string', '"pro"', 'any', 'String'], a: 1,
        why: 'A const can never be reassigned, so TypeScript keeps the exact literal type "pro". With let it would widen to string.' },
      { q: 'priceWithTax(yen: number, rate = 0.1) has no return annotation. What does TypeScript know about priceWithTax(2500)?', o: ['Nothing: it is any', 'It is a string', 'It is a number (2750 at run time)', 'It is number | undefined'], a: 2,
        why: 'The return type is inferred from the body: Math.round returns a number. At run time 2500 × 1.1 rounds to 2750.' },
      { q: 'In prices.map(y => priceWithTax(y)) with prices = [1000, 2500, 400], what is the type of y?', o: ['number, from context', 'any, because y has no annotation', 'unknown', 'number[]'], a: 0,
        why: 'Contextual typing: map is called on a number[], so its callback receives a number. No annotation needed.' },
      { q: 'Under strict mode, why is function shout(msg) { … } an error?', o: ['shout is a reserved word', 'Functions must declare a return type', 'msg must be a string', 'msg implicitly has type any (TS7006)'], a: 3,
        why: 'A parameter with no annotation and no context would be any. noImplicitAny (part of strict) reports it so checks are not silently lost.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>applyCoupon</code> that takes a price in yen and a discount rate (default 0.05) and returns the rounded price. Then map it over <code>[1000, 2500, 400]</code>. Write as few annotations as possible while keeping everything typed.',
      hint: 'Annotate only the first parameter; the default value types the second, and the return type is inferred.',
      hints: [
        'Ask yourself which values TypeScript cannot work out on its own. Only those need an annotation.',
        'Annotate only the first parameter; the default value types the second, and the return type is inferred.',
        'Write <code>function applyCoupon(yen: number, rate = 0.05)</code> with no return type, then <code>[1000, 2500, 400].map(y =&gt; applyCoupon(y))</code>.'
      ],
      checks: [
        { has: /\bapplyCoupon\s*(\(|=)/, msg: 'Define a function named <code>applyCoupon</code>.' },
        { has: /\(\s*\w+\s*:\s*number\s*,/, msg: 'Annotate the price parameter as a number.' },
        { has: /\w+\s*=\s*0?\.05\b/, msg: 'Give the rate a default value of 0.05.' },
        { not: /\w+\s*:\s*number\s*=\s*0?\.05/, msg: 'No annotation is needed on the rate: its default value already types it.' },
        { not: /applyCoupon\s*(=\s*)?\([^)]*\)\s*:\s*number/, msg: 'Leave out the return type: TypeScript infers it from the body.' },
        { has: /Math\.round\s*\(/, msg: 'Round the result with <code>Math.round</code>.' },
        { has: /\.map\s*\(/, msg: 'Map it over the list of prices with <code>.map()</code>.' }
      ],
      solution: 'function applyCoupon(yen: number, rate = 0.05) {\n  return Math.round(yen * (1 - rate));\n}\n\nconst prices = [1000, 2500, 400];\nconst after = prices.map(y => applyCoupon(y)); // number[]\nconsole.log(after);  // [950, 2375, 380]',
      lang: 'typescript'
    }
  },
  'objects-interfaces': {
    quiz: [
      { q: 'An interface has email?: string. What does the ? mean?', o: ['email may be null but must be present', 'email may be absent; its type is string | undefined when read', 'email can be any type', 'email is read-only'], a: 1,
        why: 'Optional means the property may be missing. Reading it gives string | undefined, so you check before using it.' },
      { q: 'Customer has readonly joined: string. What does aiko.joined = "2026-05-01" cause?', o: ['A compile error (TS2540)', 'A run-time error', 'Nothing: readonly is only documentation', 'The object is frozen'], a: 0,
        why: 'readonly is a compile-time rule: reassigning is an error. It does not freeze the object at run time.' },
      { q: 'greet(c: { name: string }) is called with aiko, a Customer. Why does it compile?', o: ['Customer extends { name: string } explicitly', 'TypeScript skips checks for interfaces', 'greet uses any', 'aiko has a name: string, and types are compared by shape'], a: 3,
        why: 'Structural typing: any value with the required shape fits. No implements or extends is needed.' },
      { q: 'const ken: Customer = { id: 8, joined: "2026-06-12" } is an error. Which one?', o: ['joined is read-only', 'id must be a string', 'Property name is missing (TS2741)', 'Customer cannot be used as a type'], a: 2,
        why: 'name is required in Customer and the literal does not have it. The message names the missing property.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Define an interface <code>Product</code> with a numeric <code>id</code> that never changes, a <code>name</code>, a <code>priceYen</code> and an optional <code>tags</code> list. Write <code>label(p)</code> that only needs name and price, and call it with a full product.',
      hint: 'Use readonly and ?. Give label a small parameter type with just the two fields it reads.',
      hints: [
        'Start with the interface: one line per field. Which field must never change, and which one may be missing?',
        'Use readonly and ?. Give label a small parameter type with just the two fields it reads.',
        'Write <code>readonly id: number</code> and <code>tags?: string[]</code>, then <code>function label(p: { name: string; priceYen: number }): string</code>.'
      ],
      checks: [
        { has: /interface\s+Product\b/, msg: 'Define an interface named <code>Product</code>.' },
        { has: /readonly\s+id\s*:\s*number/, msg: 'Make the id unchangeable: <code>readonly id: number</code>.' },
        { has: /\bname\s*:\s*string/, msg: 'Give <code>name</code> the type string.' },
        { has: /\bpriceYen\s*:\s*number/, msg: 'Give <code>priceYen</code> the type number.' },
        { has: /\btags\s*\?\s*:\s*(string\s*\[\s*\]|Array\s*<\s*string\s*>|readonly\s+string\s*\[\s*\])/, msg: 'Make the tags optional: <code>tags?: string[]</code>.' },
        { has: /\blabel\s*(=\s*)?\(\s*\w+\s*:\s*(\{[^}]*\}|Pick\s*<)/, msg: 'Give <code>label</code> a small parameter type with only name and price (or a <code>Pick</code>).' },
        { has: /\blabel\s*\(\s*[A-Za-z_$][\w$]*\s*\)/, msg: 'Call <code>label</code> with a full product.' }
      ],
      solution: 'interface Product {\n  readonly id: number;\n  name: string;\n  priceYen: number;\n  tags?: string[];\n}\n\nfunction label(p: { name: string; priceYen: number }): string {\n  return p.name + " ¥" + p.priceYen.toLocaleString("ja-JP");\n}\n\nconst teaSet: Product = { id: 1, name: "Tea set", priceYen: 1800 };\nconsole.log(label(teaSet));  // "Tea set ¥1,800"',
      lang: 'typescript'
    }
  },
  'unions-narrowing': {
    quiz: [
      { q: 'type Status = "pending" | "paid" | "shipped". Which call fails to compile?', o: ['label("paid")', 'label("pending")', 'label("shipped")', 'label("sent")'], a: 3,
        why: '"sent" is not in the literal union, so the typo is caught (TS2345). A plain string parameter would accept it.' },
      { q: 'id has type number | string. Before any check, which call is allowed?', o: ['id.toFixed(0)', 'id.toString()', 'id.toUpperCase()', 'None of them'], a: 1,
        why: 'On a union you may use only what every member has. Both numbers and strings have toString; only numbers have toFixed, only strings have toUpperCase.' },
      { q: 'After if (typeof id === "number") { return … }, what is the type of id on the next line?', o: ['string', 'number', 'number | string', 'never'], a: 0,
        why: 'The number case returned, so only string is left. This is control flow analysis.' },
      { q: 'Why does typeof addr === "object" not prove that addr is not null?', o: ['typeof never works on objects', 'TypeScript ignores typeof checks', 'typeof null is "object" in JavaScript', 'null is a string'], a: 2,
        why: 'A long-standing JavaScript quirk: typeof null returns "object". Check addr === null (or addr !== null) to narrow out null.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>formatId(id: number | string)</code> that returns <code>"#00042"</code> for the number 42 (five digits) and the upper-cased string for a string id like <code>"ab-7"</code>.',
      hint: 'Narrow with typeof. In the number branch, String(id).padStart(5, "0") is available.',
      hints: [
        'The parameter can be two different things. How do you find out, at run time, which one you have?',
        'Narrow with typeof. In the number branch, String(id).padStart(5, "0") is available.',
        'Inside <code>if (typeof id === "number") { … }</code> return <code>"#" + String(id).padStart(5, "0")</code>; after it, <code>id</code> is a string.'
      ],
      checks: [
        { has: /formatId\s*(=\s*)?\(\s*\w+\s*:\s*(number\s*\|\s*string|string\s*\|\s*number)/, msg: 'Type the parameter as <code>number | string</code>.' },
        { has: /typeof\s+\w+\s*[!=]==?\s*["'](number|string)["']/, msg: 'Narrow the union with <code>typeof</code>.' },
        { has: /padStart\s*\(\s*5\s*,\s*["']0["']\s*\)/, msg: 'Pad the number to five digits: <code>padStart(5, "0")</code>.' },
        { has: /["'`]#/, msg: 'Start the number result with <code>#</code>.' },
        { has: /\.toUpperCase\s*\(\s*\)/, msg: 'Upper-case the string id with <code>toUpperCase()</code>.' },
        { not: /\bas\s+(number|string)\b/, msg: 'Let <code>typeof</code> narrow the type instead of a cast with <code>as</code>.' }
      ],
      solution: 'function formatId(id: number | string): string {\n  if (typeof id === "number") {\n    return "#" + String(id).padStart(5, "0");\n  }\n  return id.toUpperCase();\n}\n\nconsole.log(formatId(42));     // "#00042"\nconsole.log(formatId("ab-7")); // "AB-7"',
      lang: 'typescript'
    }
  }
});
