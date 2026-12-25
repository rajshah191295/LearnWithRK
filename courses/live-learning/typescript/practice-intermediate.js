/* TypeScript track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (stock 40 / 25 / 12 = 77; strict build: 64 + 41 + 9 + 6 = 120 errors). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'generics': {
    quiz: [
      { q: 'What does first&lt;T&gt;(list: T[]): T | undefined return for first(["kite", "tea"])?', o: ['any', 'string | undefined', 'string[]', 'unknown'], a: 1,
        why: 'T is inferred as string from the argument, so the return type is string | undefined. The undefined covers an empty list.' },
      { q: 'Why is firstAny(list: any[]) worse than the generic version?', o: ['It is slower at run time', 'It cannot accept arrays of numbers', 'The result is any, so mistakes with it are not caught', 'It does not compile in strict mode'], a: 2,
        why: 'any switches off checking for the result and everything it flows into. The generic keeps the element type.' },
      { q: 'longest&lt;T extends { length: number }&gt;(x: T, y: T). Which call is rejected?', o: ['longest(10, 20)', 'longest("kite", "teapot")', 'longest([1, 2], [3])', 'longest("", "a")'], a: 0,
        why: 'Numbers have no length property, so they do not satisfy the constraint (TS2345). Strings and arrays do.' },
      { q: 'const r: ApiResult&lt;string[]&gt; = { ok: true, data: … }. What must data be?', o: ['Any value', 'A string', 'A boolean', 'An array of strings'], a: 3,
        why: 'ApiResult&lt;T&gt; has data: T, and the annotation fills T with string[].' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a generic <code>last</code> that returns the last element of an array (or undefined when it is empty), and a generic <code>pluck</code> that returns one property from every object in a list. <code>pluck(users, "name")</code> should be typed <code>string[]</code>.',
      hint: 'For pluck use two type parameters: T for the object and K extends keyof T for the key. The result is T[K][].',
      hints: [
        'A generic is a placeholder type that the caller fills in. What should the placeholder be for “an element of the array”?',
        'For pluck use two type parameters: T for the object and K extends keyof T for the key. The result is T[K][].',
        'Write <code>last&lt;T&gt;(list: T[]): T | undefined</code> and <code>pluck&lt;T, K extends keyof T&gt;(list: T[], key: K): T[K][]</code>.'
      ],
      checks: [
        { has: /\blast\s*(=\s*)?<\s*\w+\s*>/, msg: 'Make <code>last</code> generic, for example <code>last&lt;T&gt;</code>.' },
        { has: /:\s*\w+\s*\|\s*undefined\b|:\s*undefined\s*\|\s*\w+/, msg: 'An empty array has no last element: return <code>T | undefined</code>.' },
        { has: /<\s*\w+\s*,\s*\w+\s+extends\s+keyof\s+\w+\s*>/, msg: 'Give <code>pluck</code> a key type that extends <code>keyof T</code>.' },
        { has: /\b\w+\s*\[\s*\w+\s*\]\s*\[\s*\]/, msg: '<code>pluck</code> returns an array of the property type: <code>T[K][]</code>.' },
        { not: /\bany\b/, msg: 'Avoid <code>any</code>: the type parameters do the job.' }
      ],
      solution: 'function last<T>(list: T[]): T | undefined {\n  return list[list.length - 1];\n}\n\nfunction pluck<T, K extends keyof T>(list: T[], key: K): T[K][] {\n  return list.map(item => item[key]);\n}\n\nconst users = [{ name: "Aiko", age: 31 }, { name: "Ken", age: 28 }];\nconst names = pluck(users, "name"); // string[]\nconsole.log(last(names));            // "Ken"',
      lang: 'typescript'
    }
  },
  'utility-types': {
    quiz: [
      { q: 'Which type fits an update request that may change only some fields of Product?', o: ['Readonly&lt;Product&gt;', 'Partial&lt;Product&gt;', 'Pick&lt;Product, "id"&gt;', 'Record&lt;string, Product&gt;'], a: 1,
        why: 'Partial makes every property optional, so the client sends only what changed.' },
      { q: 'What does Omit&lt;Product, "id"&gt; keep, for Product { id, name, priceYen, stock }?', o: ['name, priceYen and stock', 'Only id', 'Everything, but optional', 'Nothing: Omit needs two keys'], a: 0,
        why: 'Omit removes the listed keys and keeps the rest. Handy for a new product before the database assigns an id.' },
      { q: 'stockBy: Record&lt;"tokyo" | "osaka" | "fukuoka", number&gt; = { tokyo: 40, osaka: 25 }. What happens?', o: ['It compiles; fukuoka is undefined', 'fukuoka gets the default 0', 'A run-time error', 'A compile error: fukuoka is missing (TS2741)'], a: 3,
        why: 'With a union of keys, Record requires every key. Add fukuoka: 12 and the total is 77.' },
      { q: 'What is a real limit of Readonly&lt;Product&gt;?', o: ['It only works on interfaces', 'It is shallow: nested objects can still be changed', 'It freezes the object at run time', 'It makes properties optional'], a: 1,
        why: 'Readonly applies to the top-level properties only, and only at compile time. Nested objects need their own Readonly.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> From <code>interface User { id: number; name: string; email: string; passwordHash: string }</code>, build <code>PublicUser</code> (no passwordHash), <code>UserUpdate</code> (name and email, both optional) and <code>RolesByUser</code> (a role string per user id).',
      hint: 'Omit for the first, Partial of a Pick for the second, Record for the third.',
      hints: [
        'You do not need to write any field again: each type is a built-in helper applied to <code>User</code>.',
        'Omit for the first, Partial of a Pick for the second, Record for the third.',
        '<code>Omit&lt;User, "passwordHash"&gt;</code>, <code>Partial&lt;Pick&lt;User, "name" | "email"&gt;&gt;</code> and <code>Record&lt;number, string&gt;</code>.'
      ],
      checks: [
        { has: /PublicUser\s*=\s*Omit\s*<\s*User\s*,\s*["']passwordHash["']\s*>/, msg: '<code>PublicUser</code>: leave out the password hash with <code>Omit</code>.' },
        { has: /UserUpdate\s*=\s*(Partial\s*<\s*Pick|Pick\s*<\s*Partial)/, msg: '<code>UserUpdate</code>: combine <code>Partial</code> and <code>Pick</code>.' },
        { has: /Pick\s*<[^>]*["']name["'][^>]*["']email["']|Pick\s*<[^>]*["']email["'][^>]*["']name["']/, msg: 'Pick both <code>name</code> and <code>email</code>.' },
        { has: /RolesByUser\s*=\s*Record\s*<\s*number\s*,/, msg: '<code>RolesByUser</code>: a <code>Record</code> keyed by the numeric user id.' },
        { not: /\bany\b/, msg: 'Avoid <code>any</code>.' }
      ],
      solution: 'interface User { id: number; name: string; email: string; passwordHash: string }\n\ntype PublicUser = Omit<User, "passwordHash">;\ntype UserUpdate = Partial<Pick<User, "name" | "email">>;\ntype RolesByUser = Record<number, "admin" | "member">;\n\nconst update: UserUpdate = { email: "aiko@example.com" };\nconst roles: RolesByUser = { 7: "admin", 8: "member" };',
      lang: 'typescript'
    }
  },
  'type-vs-interface': {
    quiz: [
      { q: 'Which of these can only be written as a type alias, not as an interface?', o: ['An object with a name', 'An object that extends another', 'A union: string | number', 'An object with an optional field'], a: 2,
        why: 'Interfaces describe object shapes only. Unions, tuples and primitives need a type alias.' },
      { q: 'Two declarations interface Settings { theme: string } and interface Settings { lang: string } are in the same scope. Result?', o: ['They merge: Settings has theme and lang', 'A duplicate identifier error', 'The second replaces the first', 'Only theme is kept'], a: 0,
        why: 'Declaration merging: same-named interfaces combine. Two type aliases with one name would be an error.' },
      { q: 'What happens to import type { Dog } from "./models" in the output JavaScript?', o: ['It becomes a require call', 'It is kept so Dog exists at run time', 'It turns into a comment', 'It is removed completely'], a: 3,
        why: 'Type-only imports are erased. Only value imports such as formatYen stay in the emitted code.' },
      { q: 'A team asks: interface or type for a plain object shape?', o: ['Always type: interfaces are deprecated', 'Either works; pick one rule and be consistent', 'Always interface: types are slower', 'Type, because interfaces cannot have optional fields'], a: 1,
        why: 'For object shapes both are fine. A simple, consistent rule matters more than the choice itself.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Model a shop: a base <code>Item</code> (id, name), a <code>Book</code> that extends it with an isbn, a type <code>ItemId</code> that is a number or a string, and a <code>Size</code> that is "S", "M" or "L". Export them from <code>models.ts</code> and import only the types in <code>cart.ts</code>.',
      hint: 'Interfaces for Item and Book; type aliases for the union types. Use import type in cart.ts.',
      hints: [
        'Object shapes that others may extend suit an interface; unions of values need a type alias.',
        'Interfaces for Item and Book; type aliases for the union types. Use import type in cart.ts.',
        '<code>interface Book extends Item { isbn: string }</code>, <code>type ItemId = number | string</code>, <code>type Size = "S" | "M" | "L"</code>, and in cart.ts <code>import type { Book, Size } from "./models"</code>.'
      ],
      checks: [
        { has: /interface\s+Item\b/, msg: 'Define <code>Item</code> as an interface.' },
        { has: /interface\s+Book\s+extends\s+Item\b/, msg: '<code>Book</code> should extend <code>Item</code>.' },
        { has: /type\s+ItemId\s*=\s*(number\s*\|\s*string|string\s*\|\s*number)/, msg: '<code>ItemId</code>: a type alias for <code>number | string</code>.' },
        { has: /type\s+Size\s*=\s*["'][SML]["']\s*\|\s*["'][SML]["']\s*\|\s*["'][SML]["']/, msg: '<code>Size</code>: a union of the three literals "S", "M" and "L".' },
        { has: /\bexport\s+(interface|type)\b/, msg: 'Export the types from models.ts.' },
        { has: /import\s+type\s*\{|import\s*\{\s*type\s/, msg: 'In cart.ts import only the types: <code>import type { … }</code>.' }
      ],
      solution: '// models.ts\nexport interface Item { id: ItemId; name: string }\nexport interface Book extends Item { isbn: string }\nexport type ItemId = number | string;\nexport type Size = "S" | "M" | "L";\n\n// cart.ts\nimport type { Book, Size } from "./models";\nconst pick: { book: Book; size: Size } = {\n  book: { id: 1, name: "Kite Guide", isbn: "978-0-00-000000-0" },\n  size: "M"\n};',
      lang: 'typescript'
    }
  },
  'strict-mode': {
    quiz: [
      { q: 'Without strictNullChecks, what does users.find(…) appear to return?', o: ['User | undefined', 'unknown', 'User, with the "not found" case hidden', 'User[]'], a: 2,
        why: 'Without strictNullChecks, undefined is part of every type and the compiler stops warning. The crash moves to run time.' },
      { q: 'In the Sakura Systems build, how many of the 120 strict errors came from implicit any and possible null together?', o: ['64', '41', '120', '105'], a: 3,
        why: '64 implicit any + 41 possible null = 105 of 120. Those two flags usually dominate a first strict build.' },
      { q: 'In strict mode, what is the type of e in catch (e)?', o: ['unknown', 'Error', 'any', 'never'], a: 0,
        why: 'useUnknownInCatchVariables makes it unknown, because any value can be thrown. Check e instanceof Error before reading e.message.' },
      { q: 'What is the safest way to turn strict on in a large existing app?', o: ['Set strict: true and fix everything in one pull request', 'Switch flags on one at a time in small pull requests', 'Add // @ts-nocheck to every file first', 'Replace every error with the ! operator'], a: 1,
        why: 'Small, reviewable steps keep CI green and the team shipping. Mass assertions only hide the bugs again.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> This compiles without strict and crashes at run time: <code>function email(id: number) { return users.find(u => u.id === id).email; }</code>. Make it strict-safe so it returns the email, or <code>"(none)"</code> when the user does not exist.',
      hint: 'Store the result of find, then narrow it with a check, or use optional chaining with a fallback.',
      hints: [
        'What does <code>find</code> return when nothing matches? Strict mode makes you deal with that case.',
        'Store the result of find, then narrow it with a check, or use optional chaining with a fallback.',
        'Write <code>const u = users.find(x =&gt; x.id === id);</code> then <code>return u ? u.email : "(none)";</code>, or in one line <code>?.email ?? "(none)"</code>.'
      ],
      checks: [
        { not: /\.find\s*\([^)]*\)\s*\.\s*email/, msg: 'Do not read <code>.email</code> straight from <code>find()</code>: it may return undefined.' },
        { not: /\)\s*!\s*\.|\w\s*!\s*\.\s*email/, msg: 'Avoid the <code>!</code> non-null assertion: it hides the missing-user case.' },
        { has: /\?\.|\?\?|\bif\s*\(|\w+\s*\?\s*\w+\.email/, msg: 'Check for undefined before reading the email (<code>if</code>, <code>? :</code>, <code>?.</code> or <code>??</code>).' },
        { has: /["'`]\(none\)["'`]/, msg: 'Return <code>"(none)"</code> when the user does not exist.' }
      ],
      solution: 'interface User { id: number; email: string }\nconst users: User[] = [{ id: 7, email: "aiko@example.com" }];\n\nfunction email(id: number): string {\n  const u = users.find(x => x.id === id);  // User | undefined\n  return u ? u.email : "(none)";\n}\n// or: return users.find(x => x.id === id)?.email ?? "(none)";\n\nconsole.log(email(7));   // "aiko@example.com"\nconsole.log(email(99));  // "(none)"',
      lang: 'typescript'
    }
  }
});
