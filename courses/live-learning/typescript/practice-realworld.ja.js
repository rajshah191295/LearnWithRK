/* TypeScript track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (180 files in 6 weeks; check 48 s -> 31 s; 2,140 wrong labels). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gradual-migration': {
    quiz: [
      { q: '.js と .ts のファイルを同じプロジェクトに共存させる tsconfig のオプションは？', o: ['strict', 'noEmit', 'allowJs', 'skipLibCheck'], a: 2,
        why: 'allowJs は JavaScript ファイルをプログラムに含めるので、1 ファイルずつ変換できます。' },
      { q: 'ページより先にリーフモジュール（utils）を変換するのはなぜ？', o: ['ローカルの import がないので、型がすぐに完全になる', 'いつも一番大きなファイルだから', 'ページは変換できないから', 'コンパイラがその順番を要求するから'], a: 0,
        why: '変換したリーフの上にあるモジュールは、すぐにそこから本物の型を得られます。上から変換すると、下に any が残ります。' },
      { q: '@ts-ignore に対する @ts-expect-error の利点は？', o: ['より多くのエラーを隠せる', 'JavaScript ファイルでしか使えない', '速く動く', '問題が直ると、それ自体がエラーになる'], a: 3,
        why: 'だから黙って永遠に残ることがありません。チケット番号と組み合わせて、負債を追跡しましょう。' },
      { q: 'Hanami Travel は 6 週間で 180 ファイルを変換しました。JavaScript のファイル数が再び増えないようにしたルールは？', o: ['週 1 回の会議', 'CI が新しい .js ファイルをブロックする', '初日に allowJs を切る', '新しいコードには any を使う'], a: 1,
        why: 'CI の自動ゲートなら、人の記憶に頼らずに一方通行にできます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>src/utils/price.js</code> に <code>export function withTax(yen, rate) { return Math.round(yen * (1 + rate)); }</code> があります。2 段階の道筋を示してください：まずチェック付きの JavaScript 版、次に TypeScript ファイルです。',
      hint: 'ステップ 1 は // @ts-check と JSDoc の @param と @returns。ステップ 2 でファイル名を変え、型をシグネチャに移します。',
      hints: [
        'ファイル名を変える前から、.js ファイルで型チェックを受けられます。そのとき型はコメントの中に書きます。',
        'ステップ 1 は // @ts-check と JSDoc の @param と @returns。ステップ 2 でファイル名を変え、型をシグネチャに移します。',
        'ステップ 1: <code>// @ts-check</code> と、<code>@param {number} yen</code>、<code>@param {number} rate</code>、<code>@returns {number}</code> を含む JSDoc。ステップ 2: price.ts で <code>withTax(yen: number, rate: number): number</code>。'
      ],
      checks: [
        { has: /\/\/\s*@ts-check/, raw: true, msg: 'ステップ 1: .js ファイルの先頭に <code>// @ts-check</code> を書いて、チェックをオンにしましょう。' },
        { has: /@param\s*\{\s*number\s*\}\s*yen\b/, raw: true, msg: '<code>yen</code> を <code>@param {number}</code> で説明しましょう。' },
        { has: /@param\s*\{\s*number\s*\}\s*rate\b/, raw: true, msg: '<code>rate</code> を <code>@param {number}</code> で説明しましょう。' },
        { has: /@returns?\s*\{\s*number\s*\}/, raw: true, msg: '結果を <code>@returns {number}</code> で説明しましょう。' },
        { has: /withTax\s*\(\s*yen\s*:\s*number\s*,\s*rate\s*:\s*number\s*\)\s*:\s*number/, msg: 'ステップ 2: 型をシグネチャに移しましょう: <code>(yen: number, rate: number): number</code>。' }
      ],
      solution: '// step 1: src/utils/price.js (still JavaScript)\n// @ts-check\n/**\n * @param {number} yen\n * @param {number} rate\n * @returns {number}\n */\nexport function withTax(yen, rate) {\n  return Math.round(yen * (1 + rate));\n}\n\n// step 2: src/utils/price.ts\nexport function withTax(yen: number, rate: number): number {\n  return Math.round(yen * (1 + rate));\n}',
      lang: 'typescript'
    }
  },
  'tsconfig-choices': {
    quiz: [
      { q: 'Web アプリを Vite のようなバンドラーでビルドします。最も合う組み合わせは？', o: ['module NodeNext + outDir', 'moduleResolution Bundler + noEmit', 'declaration true + outDir', 'target ES3 + allowJs'], a: 1,
        why: 'バンドラーが import を解決して JavaScript を生成し、tsc は型チェックだけを行います。' },
      { q: 'target は何を制御する？', o: ['出力される JavaScript の構文', 'どのブラウザーでテストするか', 'どのポリフィルを追加するか', 'チェックの厳しさ'], a: 0,
        why: 'target が変えるのは構文だけです。実行時に足りない API は、lib の設定とポリフィルの問題で、target ではありません。' },
      { q: 'skipLibCheck で型チェックが 48 秒から 31 秒に短縮されました。リスクは？', o: ['自分のファイルがチェックされなくなる', 'strict モードが切れる', 'ビルド出力が大きくなる', '依存パッケージの壊れた .d.ts に気づかない'], a: 3,
        why: 'スキップされるのは型定義ファイルのチェックで、自分の .ts ファイルはチェックされます。多くのチームはこのトレードオフを受け入れています。' },
      { q: 'noUncheckedIndexedAccess は strict: true で有効になる？', o: ['はい、strict の一部です', 'Node のプロジェクトでだけ', 'いいえ、別途設定が必要です', 'isolatedModules と一緒のときだけ'], a: 2,
        why: 'これは別のオプトインのフラグです。list[i] を undefined の可能性ありにし、監査で 23 件の本物の抜けを見つけました。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> モノレポに Node API と React の Web アプリがあります。共有の <code>tsconfig.base.json</code> と、それを extends する小さな設定をプロジェクトごとに 1 つずつ書いてください。',
      hint: 'strict などの共通のチェックはベースに、module、moduleResolution、noEmit、outDir は各プロジェクトに置きます。',
      hints: [
        'それぞれのオプションについて、両方のプロジェクトで同じか（ベース）、プロジェクトの動かし方によるか（各プロジェクトのファイル）を考えましょう。',
        'strict などの共通のチェックはベースに、module、moduleResolution、noEmit、outDir は各プロジェクトに置きます。',
        'ベース: <code>"strict": true</code> とほかの共通チェック。API: <code>"module": "NodeNext"</code>、<code>"moduleResolution": "NodeNext"</code>、<code>"outDir"</code>。Web: <code>"moduleResolution": "Bundler"</code>、<code>"noEmit": true</code>、<code>"jsx"</code>。'
      ],
      checks: [
        { has: /["']strict["']\s*:\s*true/, msg: 'ベースで <code>"strict": true</code> をオンにしましょう。' },
        { has: /tsconfig\.base\.json/, msg: '共通のファイルを <code>tsconfig.base.json</code> という名前にして、そこを参照しましょう。' },
        { has: /["']extends["'][\s\S]*["']extends["']/, msg: '両方のプロジェクトの設定で、ベースを <code>"extends"</code> しましょう。' },
        { has: /["']moduleResolution["']\s*:\s*["'](NodeNext|Node16)["']/i, msg: 'API: Node 向けのモジュール解決（<code>"NodeNext"</code>）にしましょう。' },
        { has: /["']outDir["']\s*:/, msg: 'API: コンパイル結果を出力する <code>"outDir"</code> を設定しましょう。' },
        { has: /["']moduleResolution["']\s*:\s*["']Bundler["']/i, msg: 'Web アプリ: <code>"moduleResolution": "Bundler"</code> にしましょう。' },
        { has: /["']noEmit["']\s*:\s*true/, msg: 'Web アプリ: <code>"noEmit": true</code> にしましょう。ファイルを書き出すのはバンドラーです。' },
        { has: /["']jsx["']\s*:/, msg: 'Web アプリ: React のために <code>"jsx"</code> オプションを設定しましょう。' }
      ],
      solution: '// tsconfig.base.json\n{\n  "compilerOptions": {\n    "target": "ES2022",\n    "strict": true,\n    "noUncheckedIndexedAccess": true,\n    "skipLibCheck": true,\n    "isolatedModules": true\n  }\n}\n\n// api/tsconfig.json\n{\n  "extends": "../tsconfig.base.json",\n  "compilerOptions": { "module": "NodeNext", "moduleResolution": "NodeNext", "outDir": "dist" },\n  "include": ["src"]\n}\n\n// web/tsconfig.json\n{\n  "extends": "../tsconfig.base.json",\n  "compilerOptions": { "module": "ESNext", "moduleResolution": "Bundler", "noEmit": true, "jsx": "react-jsx" },\n  "include": ["src"]\n}',
      lang: 'typescript'
    }
  },
  'bug-types-catch': {
    quiz: [
      { q: 'JavaScript のチェックアウトがクラッシュせずに 〒undefined と印刷したのはなぜ？', o: ['API が文字列 "undefined" を送ったから', 'テンプレートリテラルはエラーを隠すから', '存在しないプロパティを読むと undefined が返り、それはエラーではないから', 'ブラウザーが古いデータをキャッシュしたから'], a: 2,
        why: 'a.postalCode はそもそも存在しないので undefined になり、テンプレートリテラルがそれを文字列 "undefined" に変えます。' },
      { q: '10:00 から 14:00 の間に誤った配送ラベルは何枚（480 + 520 + 610 + 530）？', o: ['2,140', '1,610', '2,670', '530'], a: 0,
        why: '1 時間ごとの 4 つの数を足すと、14:05 のロールバック前に 2,140 枚です。' },
      { q: '既存のテストが通ったのはなぜ？', o: ['テストがなかった', '金曜日はテストが動かない', 'テストは TypeScript 版を使っていた', 'テストデータがまだ古いフィールド名を使っていた'], a: 3,
        why: '古いフィクスチャは、もう存在しない世界をテストしていました。フィクスチャと型を同じスキーマから生成すれば防げます。' },
      { q: 'デプロイ前にこれを最も直接的に止められた変更は？', o: ['ログを増やす', 'API スキーマから生成した共有の Address 型を、CI でチェックする', 'コードレビューのチェックリストを長くする', '別のフレームワークに乗り換える'], a: 1,
        why: '共有の型があれば、名前の変更で postalCode を読むすべての箇所が CI でコンパイルエラー（TS2339）になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 〒undefined インシデントの短いブレームレスなポストモーテムを書いてください：影響、根本原因、見逃した理由、担当者付きの 3 つのアクション。さらに、ビルドを失敗させていたはずの型付きの <code>shippingLabel</code> を示してください。',
      hint: '原因から人を外しましょう。原因は契約の欠如です。アクション：共有の型、CI での型チェック、境界での検証。',
      hints: [
        '非難しないポストモーテムでは、誰が間違えたかではなく、仕組みのどこが間違いを通してしまったかを問います。',
        '原因から人を外しましょう。原因は契約の欠如です。アクション：共有の型、CI での型チェック、境界での検証。',
        '4 つの見出し（影響、根本原因、見逃した理由、対策）を使い、続けて <code>interface Address { zip: string; city: string }</code> と、<code>zip</code> を読む <code>function shippingLabel(order: Order): string</code> を書きます。'
      ],
      checks: [
        { has: /impact|影響/i, raw: true, msg: '影響を書きましょう。お客様に何が起き、どれくらい続いたかです。' },
        { has: /root cause|原因/i, raw: true, msg: '根本原因を挙げましょう。人ではなく、欠けていた取り決め（型の契約）です。' },
        { has: /not caught|why|detect|検出|見逃|気づ/i, raw: true, msg: 'なぜ見逃されたのかを説明しましょう。' },
        { has: /action|対策|アクション/i, raw: true, msg: '対策を、それぞれ担当者付きで挙げましょう。' },
        { has: /interface\s+Address\s*\{[^}]*\bzip\s*:\s*string/, msg: '住所の型に <code>zip: string</code> を付けましょう。' },
        { has: /shippingLabel\s*(=\s*)?\(\s*\w+\s*:\s*\w+\s*\)\s*:\s*string/, msg: '<code>shippingLabel</code> には型付きの引数と string の戻り値の型を付けましょう。' },
        { not: /postalCode/, msg: '古い <code>postalCode</code> ではなく <code>zip</code> を読みましょう。' }
      ],
      solution: '/*\nImpact: 2,140 labels printed "〒undefined" (10:00-14:05). Rollback at 14:05.\nRoot cause: API v2 renamed address.postalCode to zip; the JS checkout still read postalCode.\nWhy not caught: no shared type; test fixtures used the old field name.\nActions:\n  1. Generate types from the API schema for both services (Backend lead)\n  2. Run tsc --noEmit for both services in CI (Platform team)\n  3. Validate API responses at the boundary (Checkout team)\n*/\ninterface Address { zip: string; city: string }\ninterface Order { id: number; address: Address }\n\nfunction shippingLabel(order: Order): string {\n  const a = order.address;\n  return `〒${a.zip} ${a.city}`;   // a.postalCode would be TS2339\n}',
      lang: 'typescript'
    }
  }
});
