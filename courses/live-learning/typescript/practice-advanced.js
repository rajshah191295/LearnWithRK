/* TypeScript track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (3 payment variants + "qr"; bad payload has 3 issues). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'discriminated-unions': {
    quiz: [
      { q: 'What makes Payment a discriminated union?', o: ['It has more than two members', 'Every member has kind with a different literal value', 'Every member is an interface', 'It is used in a switch'], a: 1,
        why: 'The shared tag with a distinct literal per variant is what lets a check on kind narrow to exactly one member.' },
      { q: 'Inside case "konbini":, which access compiles?', o: ['p.last4', 'p.accountNo', 'p.storeCode', 'p.walletId'], a: 2,
        why: 'The case narrows p to the konbini variant, which has storeCode only.' },
      { q: 'All three cases are handled. What is the type of p in default?', o: ['never', 'Payment', 'unknown', 'undefined'], a: 0,
        why: 'Every possible variant was removed by the cases, so nothing is left: never.' },
      { q: 'A "qr" variant is added but describe() is not updated. What happens?', o: ['It returns undefined at run time', 'The switch ignores it silently', 'TypeScript adds a case automatically', 'assertNever(p) fails to compile: the qr variant is not never'], a: 3,
        why: 'That compile error (TS2345) is the point of the exhaustiveness check: it lists every place you must update.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Model a request state as <code>loading</code>, <code>ready</code> (with <code>data: string[]</code>) or <code>failed</code> (with <code>message: string</code>). Write <code>render(state)</code> that returns a line of text for each, with an exhaustiveness check.',
      hint: 'Use a status tag with literal values, switch on it, and pass the default to a function that takes never.',
      hints: [
        'Give every state the same field with a different fixed value. That field is what you switch on.',
        'Use a status tag with literal values, switch on it, and pass the default to a function that takes never.',
        'Write <code>type State = { status: "loading" } | { status: "ready"; data: string[] } | { status: "failed"; message: string }</code>, switch on <code>s.status</code>, and end with <code>default: return assertNever(s)</code>.'
      ],
      checks: [
        { has: /status\s*:\s*["']loading["']/, msg: 'Add a <code>loading</code> state with a literal status.' },
        { has: /status\s*:\s*["']ready["']/, msg: 'Add a <code>ready</code> state.' },
        { has: /status\s*:\s*["']failed["']/, msg: 'Add a <code>failed</code> state.' },
        { has: /data\s*:\s*string\s*\[\s*\]|data\s*:\s*Array\s*<\s*string\s*>/, msg: 'The ready state carries <code>data: string[]</code>.' },
        { has: /message\s*:\s*string/, msg: 'The failed state carries <code>message: string</code>.' },
        { has: /switch\s*\(\s*\w+\.status\s*\)/, msg: 'Switch on the status tag.' },
        { has: /:\s*never\b/, msg: 'Add an exhaustiveness check with the <code>never</code> type.' }
      ],
      solution: 'type State =\n  | { status: "loading" }\n  | { status: "ready"; data: string[] }\n  | { status: "failed"; message: string };\n\nfunction assertNever(x: never): never {\n  throw new Error("Unhandled: " + JSON.stringify(x));\n}\n\nfunction render(s: State): string {\n  switch (s.status) {\n    case "loading": return "Loading…";\n    case "ready":   return s.data.length + " items";\n    case "failed":  return "Error: " + s.message;\n    default:        return assertNever(s);\n  }\n}',
      lang: 'typescript'
    }
  },
  'mapped-conditional': {
    quiz: [
      { q: 'For interface Flags { darkMode: boolean; beta: boolean; maxItems: number }, what is keyof Flags?', o: ['boolean | number', '"darkMode" | "beta" | "maxItems"', 'string', 'Flags[]'], a: 1,
        why: 'keyof gives the union of the property names as string literal types.' },
      { q: 'Which definition matches Partial&lt;T&gt;?', o: ['{ [K in keyof T]?: T[K] }', '{ [K in keyof T]: T }', 'T extends object ? T : never', 'keyof T | undefined'], a: 0,
        why: 'A mapped type over every key, adding the ? modifier and keeping each property type T[K].' },
      { q: 'type Unwrap&lt;T&gt; = T extends Promise&lt;infer U&gt; ? U : T. What is Unwrap&lt;string&gt;?', o: ['never', 'Promise&lt;string&gt;', 'unknown', 'string'], a: 3,
        why: 'string is not a Promise, so the false branch returns T itself: string.' },
      { q: 'Why does OnlyBool&lt;Flags&gt; end up as "darkMode" | "beta"?', o: ['maxItems is removed by keyof', 'The mapped type skips numbers automatically', 'maxItems maps to never, and never disappears from a union', 'Conditional types only work on booleans'], a: 2,
        why: 'Each key maps to itself or to never; reading all values gives a union, and never vanishes from unions.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>Nullable&lt;T&gt;</code> that allows null for every property, and <code>FunctionKeys&lt;T&gt;</code> that gives the keys whose values are functions. Test them on a small <code>Cart</code> type.',
      hint: 'Nullable is a mapped type: T[K] | null. FunctionKeys maps each key to K or never, then indexes with [keyof T].',
      hints: [
        'Both are built by walking over every key: <code>[K in keyof T]</code>. What should each key become?',
        'Nullable is a mapped type: T[K] | null. FunctionKeys maps each key to K or never, then indexes with [keyof T].',
        'For FunctionKeys write <code>{ [K in keyof T]: T[K] extends (...args: any[]) =&gt; any ? K : never }[keyof T]</code>.'
      ],
      checks: [
        { has: /Nullable\s*<\s*(\w+)\s*>\s*=\s*\{\s*(readonly\s+)?\[\s*(\w+)\s+in\s+keyof\s+\1\s*\]\s*\??\s*:\s*\1\s*\[\s*\3\s*\]\s*\|\s*null/, msg: '<code>Nullable</code>: a mapped type <code>{ [K in keyof T]: T[K] | null }</code>.' },
        { has: /extends\s*\(\s*\.\.\.\s*\w+\s*:\s*[\w\[\]]+\s*\)\s*=>/, msg: 'Test whether a value is a function: <code>T[K] extends (...args: any[]) =&gt; any</code>.' },
        { has: /\?\s*\w+\s*:\s*never\b/, msg: 'Map each key to itself or to <code>never</code>.' },
        { has: /\}\s*\[\s*keyof\s+\w+\s*\]/, msg: 'Index the mapped type with <code>[keyof T]</code> to get a union of the keys.' },
        { has: /interface\s+Cart\b|type\s+Cart\s*=/, msg: 'Try both on a small <code>Cart</code> type.' }
      ],
      solution: 'type Nullable<T> = { [K in keyof T]: T[K] | null };\n\ntype FunctionKeys<T> = {\n  [K in keyof T]: T[K] extends (...args: any[]) => any ? K : never\n}[keyof T];\n\ninterface Cart {\n  items: string[];\n  total: number;\n  clear(): void;\n  add(id: string): void;\n}\n\ntype DraftCart = Nullable<Cart>;          // items: string[] | null, ...\ntype CartActions = FunctionKeys<Cart>;    // "clear" | "add"',
      lang: 'typescript'
    }
  },
  'runtime-validation': {
    quiz: [
      { q: 'What does const o = (await res.json()) as Order check at run time?', o: ['Every field type', 'Only that the JSON is valid', 'Nothing: as only changes what the compiler believes', 'That required fields exist'], a: 2,
        why: 'A type assertion is erased. If the server sends something else, the program carries on with wrong data.' },
      { q: 'Why type incoming JSON as unknown rather than any?', o: ['unknown forces you to validate or narrow before using it', 'unknown is faster', 'any cannot hold objects', 'unknown converts the data automatically'], a: 0,
        why: 'With any you can use the data unchecked; with unknown the compiler blocks use until you prove its shape.' },
      { q: 'The bad payload had id "42", totalYen null and status "refunded". How many issues did the schema report?', o: ['1', '2', '4', '3'], a: 3,
        why: 'Three fields broke the contract: id (string, not number), totalYen (null), status (not paid or shipped). customer was fine.' },
      { q: 'What is the main benefit of inferring type Order from OrderSchema?', o: ['Smaller bundles', 'The check and the static type cannot drift apart', 'No need for tests', 'It works without TypeScript'], a: 1,
        why: 'One source of truth: change the schema and the type follows, so validation and types always agree.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Without a library, write <code>parseOrder(data: unknown)</code> that returns <code>{ ok: true, order }</code> or <code>{ ok: false, issues }</code>, checking that id and totalYen are numbers and status is "paid" or "shipped".',
      hint: 'First check that data is a non-null object, then read fields through a Record&lt;string, unknown&gt;, collecting messages.',
      hints: [
        'Types disappear at run time, so check the data with ordinary JavaScript and let each check narrow the type.',
        'First check that data is a non-null object, then read fields through a Record&lt;string, unknown&gt;, collecting messages.',
        'Start with <code>if (typeof data !== "object" || data === null) return { ok: false, issues: ["not an object"] };</code> then check each field with <code>typeof</code>.'
      ],
      checks: [
        { has: /parseOrder\s*(=\s*)?\(\s*\w+\s*:\s*unknown\s*\)/, msg: 'Take the input as <code>unknown</code>.' },
        { has: /typeof\s+\w+\s*[!=]==?\s*["']object["']/, msg: 'Check that the data is an object.' },
        { has: /[!=]==?\s*null\b|\bnull\s*[!=]==?/, msg: 'Rule out <code>null</code> too: typeof null is "object".' },
        { has: /Record\s*<\s*string\s*,\s*unknown\s*>/, msg: 'Read the fields through <code>Record&lt;string, unknown&gt;</code>.' },
        { has: /typeof\s+[\w.]*\bid\s*[!=]==?\s*["']number["']/, msg: 'Check that <code>id</code> is a number.' },
        { has: /typeof\s+[\w.]*\btotalYen\s*[!=]==?\s*["']number["']/, msg: 'Check that <code>totalYen</code> is a number.' },
        { has: /["']paid["'][\s\S]*["']shipped["']|["']shipped["'][\s\S]*["']paid["']/, msg: 'Allow only "paid" or "shipped" as the status.' },
        { has: /ok\s*:\s*true[\s\S]*ok\s*:\s*false|ok\s*:\s*false[\s\S]*ok\s*:\s*true/, msg: 'Return <code>{ ok: true, order }</code> or <code>{ ok: false, issues }</code>.' },
        { not: /\bany\b/, msg: 'Use <code>unknown</code>, not <code>any</code>.' }
      ],
      solution: 'type Order = { id: number; totalYen: number; status: "paid" | "shipped" };\ntype Result = { ok: true; order: Order } | { ok: false; issues: string[] };\n\nfunction parseOrder(data: unknown): Result {\n  if (typeof data !== "object" || data === null) return { ok: false, issues: ["not an object"] };\n  const d = data as Record<string, unknown>;\n  const issues: string[] = [];\n  if (typeof d.id !== "number") issues.push("id: expected number");\n  if (typeof d.totalYen !== "number") issues.push("totalYen: expected number");\n  if (d.status !== "paid" && d.status !== "shipped") issues.push("status: expected paid | shipped");\n  if (issues.length) return { ok: false, issues };\n  return { ok: true, order: d as Order };\n}',
      lang: 'typescript'
    }
  },
  'declaration-files': {
    quiz: [
      { q: 'What does a .d.ts file contain?', o: ['Compiled JavaScript', 'Type declarations only, no implementation', 'Unit tests for a module', 'Minified source maps'], a: 1,
        why: 'Declaration files describe shapes; the code itself lives in the .js file.' },
      { q: 'A JavaScript package has no bundled types. What is usually the first thing to try?', o: ['Install its @types package from DefinitelyTyped', 'Rewrite the package in TypeScript', 'Turn off strict mode', 'Add // @ts-nocheck to every file'], a: 0,
        why: 'Many popular libraries have community types under @types. Write your own declare module only if none exist.' },
      { q: 'What does "declaration": true do in tsconfig?', o: ['Allows declare statements', 'Checks .d.ts files in node_modules', 'Emits a .d.ts file beside each emitted .js file', 'Turns on strict mode'], a: 2,
        why: 'It is how libraries written in TypeScript ship their types to users.' },
      { q: 'Your hand-written declaration says format returns string, but the JS returns a number. What happens?', o: ['tsc reports the mismatch', 'The JavaScript is fixed automatically', 'A warning at install time', 'Nothing at compile time: the bug appears at run time'], a: 3,
        why: 'The compiler trusts declarations. Keep them small, close to the code, and cover them with a test.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your page loads a script that sets <code>window.shopConfig = { region: "jp", taxRate: 0.1 }</code>, and you use an untyped in-house package <code>kite-utils</code> with <code>slugify(text)</code>. Write declarations for both.',
      hint: 'Extend the global Window interface for the first; use declare module for the second.',
      hints: [
        'A declaration file only describes code that already exists. It has types and no bodies.',
        'Extend the global Window interface for the first; use declare module for the second.',
        'Add <code>interface Window { shopConfig: { region: string; taxRate: number } }</code> in a .d.ts file, and <code>declare module "kite-utils" { export function slugify(text: string): string; }</code>.'
      ],
      checks: [
        { has: /interface\s+Window\s*\{[^}]*shopConfig/, msg: 'Add <code>shopConfig</code> to the global <code>Window</code> interface.' },
        { has: /taxRate\s*:\s*number/, msg: 'Type the tax rate as a number.' },
        { has: /\bregion\s*:/, msg: 'Describe the region too.' },
        { has: /declare\s+module\s+["']kite-utils["']/, msg: 'Describe the package with <code>declare module "kite-utils"</code>.' },
        { has: /slugify\s*\(\s*\w+\s*:\s*string\s*\)\s*:\s*string/, msg: 'Declare <code>slugify(text: string): string</code>.' },
        { not: /\bany\b/, msg: 'Avoid <code>any</code>: write the real types.' }
      ],
      solution: '// types/globals.d.ts\ninterface ShopConfig { region: "jp" | "us"; taxRate: number }\ninterface Window { shopConfig: ShopConfig }\n\n// types/kite-utils.d.ts\ndeclare module "kite-utils" {\n  export function slugify(text: string): string;\n}\n\n// app.ts\nimport { slugify } from "kite-utils";\nconst rate = window.shopConfig.taxRate;  // number\nconst slug = slugify("Tea Set");         // string',
      lang: 'typescript'
    }
  }
});
