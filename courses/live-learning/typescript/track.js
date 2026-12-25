/* TypeScript track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
var TSL_STARTER = { code: [
  '// src/orders.ts · PaperKite (fictional) · make this fully typed',
  'export function parseOrder(data) {',
  '  return data;                 // TODO: validate, return issues',
  '}',
  '',
  'export function statusLabel(status) {',
  '  if (status.kind === "paid") return "Paid";',
  '  return "Unknown";            // TODO: every status, exhaustive',
  '}',
  '',
  'export function totalYen(orders) {',
  '  let sum = 0;',
  '  for (const o of orders) sum += o.totalYen;  // TODO: paid + shipped only',
  '  return sum;',
  '}',
  '',
  '// demo',
  'const raw = [',
  '  { id: 1, totalYen: 4800, status: { kind: "paid", paidAt: "2026-12-01" } },',
  '  { id: 2, totalYen: "1200", status: { kind: "pending" } },',
  '  { id: 3, totalYen: 2500, status: { kind: "shipped", trackingNo: "JP-778" } }',
  '];',
  'const orders = raw.map(parseOrder);',
  'console.log(totalYen(orders));  // should be 7300, and order 2 rejected'
    ].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Basic types',
      rows: [
        ['string · number · boolean', 'The primitives; always lowercase'],
        ['string[] · Array&lt;string&gt;', 'An array of strings (two spellings)'],
        ['[number, number]', 'A tuple: fixed length, a type per position'],
        ['T | null · T | undefined', 'A value that may be missing; check before use'],
        ['unknown', 'Anything, but you must narrow it before use (safe)'],
        ['any', 'Turns checking off; avoid it'],
        ['never', 'No possible value; what is left when every case is handled']
      ]
    },
    {
      h: 'Shapes and functions',
      rows: [
        ['interface User { id: number }', 'A named object shape'],
        ['name?: string', 'Optional property'],
        ['readonly id: number', 'Cannot be reassigned (compile time only)'],
        ['(a: number, b = 2) =&gt; number', 'Annotate parameters; return type is inferred'],
        ['type Id = string | number', 'A type alias; needed for unions and tuples'],
        ['A &amp; B', 'Intersection: everything of A and of B']
      ]
    },
    {
      h: 'Narrowing',
      rows: [
        ['typeof x === "string"', 'Narrows primitives'],
        ['x === null · x !== undefined', 'Removes null / undefined'],
        ['"key" in obj', 'Narrows by the presence of a property'],
        ['x instanceof Date', 'Narrows to a class'],
        ['switch (x.kind)', 'Narrows a discriminated union'],
        ['function isUser(x): x is User', 'A custom type guard']
      ]
    },
    {
      h: 'Generics and utility types',
      rows: [
        ['function f&lt;T&gt;(x: T): T', 'A type parameter links input and output'],
        ['&lt;T extends { length: number }&gt;', 'A constraint on T'],
        ['Partial · Required · Readonly', 'Change every property’s modifiers'],
        ['Pick&lt;T, K&gt; · Omit&lt;T, K&gt;', 'Keep / drop keys'],
        ['Record&lt;K, V&gt;', 'Object with keys K and values V'],
        ['ReturnType · Parameters · Awaited', 'Read types out of functions and promises']
      ]
    },
    {
      h: 'Type-level tools',
      rows: [
        ['keyof T', 'Union of the keys of T'],
        ['T[K]', 'Type of property K'],
        ['{ [K in keyof T]: … }', 'Mapped type'],
        ['A extends B ? X : Y', 'Conditional type'],
        ['infer U', 'Capture part of a type in a conditional'],
        ['x satisfies T', 'Check against T but keep the precise inferred type']
      ]
    },
    {
      h: 'tsconfig and tooling',
      rows: [
        ['"strict": true', 'The family of safety checks; on from day one'],
        ['"noUncheckedIndexedAccess"', 'list[i] may be undefined (not part of strict)'],
        ['"allowJs" · "checkJs"', 'Mix JavaScript in; check it'],
        ['"moduleResolution": "Bundler"', 'For apps built by a bundler (with "noEmit": true)'],
        ['"declaration": true', 'Emit .d.ts files for a library'],
        ['tsc --noEmit', 'Type-check only; run it in CI'],
        ['@ts-expect-error', 'Suppress one known error; fails once it is fixed']
      ]
    }
  ],
  project: {
    title: 'Type a small order API end to end',
    intro: 'You will take a small, untyped order module for the fictional shop PaperKite and make it fully typed: a domain model, a validated API boundary, exhaustive status handling and a strict tsconfig. It uses only TypeScript itself, so you can run it with tsc and node.',
    steps: [
      '<b>Set up.</b> Create a folder with the starter as <code>src/orders.ts</code> and a tsconfig.json with <code>"strict": true</code> and <code>"noUncheckedIndexedAccess": true</code>. Run <code>npx tsc --noEmit</code> and list the errors.',
      '<b>Model the domain.</b> Write an <code>Order</code> interface and a discriminated union <code>OrderStatus</code>: pending, paid (with paidAt), shipped (with trackingNo) and cancelled (with reason).',
      '<b>Validate the boundary.</b> Write <code>parseOrder(data: unknown)</code> that returns either a checked Order or a list of issues. Never use <code>as Order</code> on raw input.',
      '<b>Handle every status.</b> Write <code>statusLabel(s)</code> with a switch and an <code>assertNever</code> default. Add a new status and watch the compiler point at the switch.',
      '<b>Derive, don’t copy.</b> Build <code>OrderSummary</code> with Pick and <code>OrderPatch</code> with Partial of an Omit, instead of new interfaces.',
      '<b>Total safely.</b> Write <code>totalYen(orders)</code> that sums only paid and shipped orders, and returns 0 for an empty list.',
      '<b>Check it.</b> Run <code>npx tsc --noEmit</code> until it is clean, then compile and run the small demo at the bottom of the file.'
    ],
    starter: TSL_STARTER.code,
    lang: 'typescript',
    done: [
      'npx tsc --noEmit reports 0 errors with strict and noUncheckedIndexedAccess on',
      'No any and no "as Order" on raw input anywhere in the file',
      'parseOrder rejects order 2 (totalYen is a string) with a clear issue',
      'Adding a new status kind makes statusLabel fail to compile until it is handled',
      'totalYen of the demo orders prints 7300'
    ],
    stretch: [
      'Replace your hand-written parser with a schema library such as Zod, and infer Order from the schema.',
      'Use a branded type for yen amounts so a plain number cannot be passed by mistake.',
      'Split the code into models.ts and api.ts, using import type where possible, and emit .d.ts files with "declaration": true.'
    ]
  }
};
