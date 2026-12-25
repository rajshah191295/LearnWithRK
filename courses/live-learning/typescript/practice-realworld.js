/* TypeScript track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (180 files in 6 weeks; check 48 s -> 31 s; 2,140 wrong labels). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gradual-migration': {
    quiz: [
      { q: 'Which tsconfig option lets .js and .ts files live in the same project?', o: ['strict', 'noEmit', 'allowJs', 'skipLibCheck'], a: 2,
        why: 'allowJs includes JavaScript files in the program, so you can convert one file at a time.' },
      { q: 'Why convert leaf modules (utils) before pages?', o: ['They import nothing local, so their types are complete immediately', 'They are always the biggest files', 'Pages cannot be converted', 'The compiler requires that order'], a: 0,
        why: 'Every module above a converted leaf immediately gets real types from it; converting top-down leaves you with any underneath.' },
      { q: 'What is the advantage of @ts-expect-error over @ts-ignore?', o: ['It hides more errors', 'It works in JavaScript files only', 'It runs faster', 'It becomes an error itself once the problem is fixed'], a: 3,
        why: 'So it cannot silently stay forever. Pair it with a ticket number to track the debt.' },
      { q: 'Hanami Travel converted 180 files in six weeks. Which rule kept the JavaScript count from growing again?', o: ['A weekly meeting', 'CI blocks new .js files', 'Turning off allowJs on day one', 'Using any for new code'], a: 1,
        why: 'An automatic gate in CI makes the direction one-way without relying on memory.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have <code>src/utils/price.js</code> with <code>export function withTax(yen, rate) { return Math.round(yen * (1 + rate)); }</code>. Show the two-step path: first a checked JavaScript version, then the TypeScript file.',
      hint: 'Step one is // @ts-check plus JSDoc @param and @returns. Step two renames the file and moves the types into the signature.',
      hints: [
        'You can get type checking in a .js file before you rename anything. Types then live in comments.',
        'Step one is // @ts-check plus JSDoc @param and @returns. Step two renames the file and moves the types into the signature.',
        'Step 1: <code>// @ts-check</code> and a JSDoc block with <code>@param {number} yen</code>, <code>@param {number} rate</code> and <code>@returns {number}</code>. Step 2: <code>withTax(yen: number, rate: number): number</code> in price.ts.'
      ],
      checks: [
        { has: /\/\/\s*@ts-check/, raw: true, msg: 'Step 1: turn on checking with <code>// @ts-check</code> at the top of the .js file.' },
        { has: /@param\s*\{\s*number\s*\}\s*yen\b/, raw: true, msg: 'Document <code>yen</code> with <code>@param {number}</code>.' },
        { has: /@param\s*\{\s*number\s*\}\s*rate\b/, raw: true, msg: 'Document <code>rate</code> with <code>@param {number}</code>.' },
        { has: /@returns?\s*\{\s*number\s*\}/, raw: true, msg: 'Document the result with <code>@returns {number}</code>.' },
        { has: /withTax\s*\(\s*yen\s*:\s*number\s*,\s*rate\s*:\s*number\s*\)\s*:\s*number/, msg: 'Step 2: move the types into the signature: <code>(yen: number, rate: number): number</code>.' }
      ],
      solution: '// step 1: src/utils/price.js (still JavaScript)\n// @ts-check\n/**\n * @param {number} yen\n * @param {number} rate\n * @returns {number}\n */\nexport function withTax(yen, rate) {\n  return Math.round(yen * (1 + rate));\n}\n\n// step 2: src/utils/price.ts\nexport function withTax(yen: number, rate: number): number {\n  return Math.round(yen * (1 + rate));\n}',
      lang: 'typescript'
    }
  },
  'tsconfig-choices': {
    quiz: [
      { q: 'A web app is built by a bundler such as Vite. Which pair fits best?', o: ['module NodeNext + outDir', 'moduleResolution Bundler + noEmit', 'declaration true + outDir', 'target ES3 + allowJs'], a: 1,
        why: 'The bundler resolves imports and produces the JavaScript; tsc only type-checks.' },
      { q: 'What does target control?', o: ['The JavaScript syntax that is emitted', 'Which browsers are tested', 'Which polyfills are added', 'The strictness of checks'], a: 0,
        why: 'target only changes syntax. Missing run-time APIs are a matter of lib settings and polyfills, not target.' },
      { q: 'skipLibCheck cut the type check from 48 s to 31 s. What is the risk?', o: ['Your own files are no longer checked', 'Strict mode is turned off', 'The build output gets larger', 'A broken .d.ts in a dependency goes unnoticed'], a: 3,
        why: 'It skips checking declaration files; your own .ts files are still checked. Most teams accept this trade-off.' },
      { q: 'Is noUncheckedIndexedAccess turned on by strict: true?', o: ['Yes, it is part of strict', 'Only in Node projects', 'No, it must be set separately', 'Only with isolatedModules'], a: 2,
        why: 'It is a separate opt-in flag. It makes list[i] possibly undefined, which found 23 real gaps in the audit.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your monorepo has a Node API and a React web app. Write a shared <code>tsconfig.base.json</code> and two small configs that extend it, one per project.',
      hint: 'Put strict and other shared checks in the base. Put module, moduleResolution, noEmit and outDir in each project.',
      hints: [
        'Ask of every option: is it the same for both projects (base) or does it depend on how the project runs (project file)?',
        'Put strict and other shared checks in the base. Put module, moduleResolution, noEmit and outDir in each project.',
        'Base: <code>"strict": true</code> and other shared checks. API: <code>"module": "NodeNext"</code>, <code>"moduleResolution": "NodeNext"</code>, <code>"outDir"</code>. Web: <code>"moduleResolution": "Bundler"</code>, <code>"noEmit": true</code>, <code>"jsx"</code>.'
      ],
      checks: [
        { has: /["']strict["']\s*:\s*true/, msg: 'Turn on <code>"strict": true</code> in the base.' },
        { has: /tsconfig\.base\.json/, msg: 'Name the shared file <code>tsconfig.base.json</code> and point to it.' },
        { has: /["']extends["'][\s\S]*["']extends["']/, msg: 'Both project configs should <code>"extends"</code> the base.' },
        { has: /["']moduleResolution["']\s*:\s*["'](NodeNext|Node16)["']/i, msg: 'API: Node module resolution (<code>"NodeNext"</code>).' },
        { has: /["']outDir["']\s*:/, msg: 'API: an <code>"outDir"</code> for the compiled files.' },
        { has: /["']moduleResolution["']\s*:\s*["']Bundler["']/i, msg: 'Web app: <code>"moduleResolution": "Bundler"</code>.' },
        { has: /["']noEmit["']\s*:\s*true/, msg: 'Web app: <code>"noEmit": true</code>, because the bundler writes the files.' },
        { has: /["']jsx["']\s*:/, msg: 'Web app: set the <code>"jsx"</code> option for React.' }
      ],
      solution: '// tsconfig.base.json\n{\n  "compilerOptions": {\n    "target": "ES2022",\n    "strict": true,\n    "noUncheckedIndexedAccess": true,\n    "skipLibCheck": true,\n    "isolatedModules": true\n  }\n}\n\n// api/tsconfig.json\n{\n  "extends": "../tsconfig.base.json",\n  "compilerOptions": { "module": "NodeNext", "moduleResolution": "NodeNext", "outDir": "dist" },\n  "include": ["src"]\n}\n\n// web/tsconfig.json\n{\n  "extends": "../tsconfig.base.json",\n  "compilerOptions": { "module": "ESNext", "moduleResolution": "Bundler", "noEmit": true, "jsx": "react-jsx" },\n  "include": ["src"]\n}',
      lang: 'typescript'
    }
  },
  'bug-types-catch': {
    quiz: [
      { q: 'Why did the JavaScript checkout print 〒undefined instead of crashing?', o: ['The API sent the string "undefined"', 'Template literals hide errors', 'Reading a missing property returns undefined, which is not an error', 'The browser cached old data'], a: 2,
        why: 'a.postalCode simply does not exist, so it is undefined, and a template literal turns that into the text "undefined".' },
      { q: 'How many shipping labels were wrong between 10:00 and 14:00 (480 + 520 + 610 + 530)?', o: ['2,140', '1,610', '2,670', '530'], a: 0,
        why: 'The four hourly counts add up to 2,140 before the 14:05 rollback.' },
      { q: 'Why did the existing tests pass?', o: ['There were no tests', 'Tests do not run on Fridays', 'The tests used the TypeScript version', 'The test data still used the old field name'], a: 3,
        why: 'Stale fixtures tested a world that no longer existed. Generating fixtures and types from the same schema prevents that.' },
      { q: 'Which change would most directly have stopped this before deploy?', o: ['More logging', 'A shared Address type generated from the API schema, checked in CI', 'A longer code review checklist', 'Switching to a different framework'], a: 1,
        why: 'With a shared type, the rename makes every reader of postalCode fail to compile (TS2339) in CI.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short blameless post-mortem for the 〒undefined incident: impact, root cause, why it was not caught, and three actions with owners. Then show the typed <code>shippingLabel</code> that would have failed the build.',
      hint: 'Keep the people out of the cause; the cause is a missing contract. Actions: shared types, CI type check, boundary validation.',
      hints: [
        'A blameless post-mortem asks what in the system let the mistake through, not who made it.',
        'Keep the people out of the cause; the cause is a missing contract. Actions: shared types, CI type check, boundary validation.',
        'Use four headings (Impact, Root cause, Why not caught, Actions), then write <code>interface Address { zip: string; city: string }</code> and <code>function shippingLabel(order: Order): string</code> that reads <code>zip</code>.'
      ],
      checks: [
        { has: /impact|影響/i, raw: true, msg: 'State the impact: what went wrong for customers, and for how long.' },
        { has: /root cause|原因/i, raw: true, msg: 'Name the root cause: a missing contract, not a person.' },
        { has: /not caught|why|detect|検出|見逃|気づ/i, raw: true, msg: 'Explain why it was not caught.' },
        { has: /action|対策|アクション/i, raw: true, msg: 'List actions, each with an owner.' },
        { has: /interface\s+Address\s*\{[^}]*\bzip\s*:\s*string/, msg: 'Type the address with <code>zip: string</code>.' },
        { has: /shippingLabel\s*(=\s*)?\(\s*\w+\s*:\s*\w+\s*\)\s*:\s*string/, msg: 'Give <code>shippingLabel</code> a typed parameter and a string return type.' },
        { not: /postalCode/, msg: 'Read <code>zip</code>, not the old <code>postalCode</code> field.' }
      ],
      solution: '/*\nImpact: 2,140 labels printed "〒undefined" (10:00-14:05). Rollback at 14:05.\nRoot cause: API v2 renamed address.postalCode to zip; the JS checkout still read postalCode.\nWhy not caught: no shared type; test fixtures used the old field name.\nActions:\n  1. Generate types from the API schema for both services (Backend lead)\n  2. Run tsc --noEmit for both services in CI (Platform team)\n  3. Validate API responses at the boundary (Checkout team)\n*/\ninterface Address { zip: string; city: string }\ninterface Order { id: number; address: Address }\n\nfunction shippingLabel(order: Order): string {\n  const a = order.address;\n  return `〒${a.zip} ${a.city}`;   // a.postalCode would be TS2339\n}',
      lang: 'typescript'
    }
  }
});
