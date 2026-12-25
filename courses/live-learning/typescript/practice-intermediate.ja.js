/* TypeScript track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (stock 40 / 25 / 12 = 77; strict build: 64 + 41 + 9 + 6 = 120 errors). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'generics': {
    quiz: [
      { q: 'first&lt;T&gt;(list: T[]): T | undefined は first(["kite", "tea"]) に対して何を返す？', o: ['any', 'string | undefined', 'string[]', 'unknown'], a: 1,
        why: 'T は引数から string と推論されるので、戻り値の型は string | undefined です。undefined は空のリストの場合です。' },
      { q: 'firstAny(list: any[]) がジェネリック版より劣るのはなぜ？', o: ['実行時に遅いから', '数値の配列を受け取れないから', '結果が any なので、それを使ったミスが見つからないから', 'strict モードでコンパイルできないから'], a: 2,
        why: 'any は結果と、それが流れ込むすべてのチェックを切ってしまいます。ジェネリクスなら要素の型が保たれます。' },
      { q: 'longest&lt;T extends { length: number }&gt;(x: T, y: T) で、拒否される呼び出しはどれ？', o: ['longest(10, 20)', 'longest("kite", "teapot")', 'longest([1, 2], [3])', 'longest("", "a")'], a: 0,
        why: 'number には length プロパティがないので制約を満たしません（TS2345）。文字列と配列は満たします。' },
      { q: 'const r: ApiResult&lt;string[]&gt; = { ok: true, data: … } のとき、data は何でなければならない？', o: ['どんな値でもよい', '文字列', 'boolean', '文字列の配列'], a: 3,
        why: 'ApiResult&lt;T&gt; は data: T を持ち、注釈が T を string[] で埋めます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 配列の最後の要素（空なら undefined）を返すジェネリックな <code>last</code> と、リスト内の各オブジェクトから 1 つのプロパティを取り出すジェネリックな <code>pluck</code> を書いてください。<code>pluck(users, "name")</code> の型は <code>string[]</code> になるべきです。',
      hint: 'pluck には型パラメーターを 2 つ使います。オブジェクト用の T と、キー用の K extends keyof T です。結果は T[K][] です。',
      hints: [
        'ジェネリクスは、呼び出す側が埋める型のプレースホルダーです。「配列の要素」を表すプレースホルダーは何にすべきでしょう？',
        'pluck には型パラメーターを 2 つ使います。オブジェクト用の T と、キー用の K extends keyof T です。結果は T[K][] です。',
        '<code>last&lt;T&gt;(list: T[]): T | undefined</code> と <code>pluck&lt;T, K extends keyof T&gt;(list: T[], key: K): T[K][]</code> を書きます。'
      ],
      checks: [
        { has: /\blast\s*(=\s*)?<\s*\w+\s*>/, msg: '<code>last</code> をジェネリックにしましょう（たとえば <code>last&lt;T&gt;</code>）。' },
        { has: /:\s*\w+\s*\|\s*undefined\b|:\s*undefined\s*\|\s*\w+/, msg: '空の配列には最後の要素がありません。<code>T | undefined</code> を返しましょう。' },
        { has: /<\s*\w+\s*,\s*\w+\s+extends\s+keyof\s+\w+\s*>/, msg: '<code>pluck</code> には <code>keyof T</code> を extends するキーの型を付けましょう。' },
        { has: /\b\w+\s*\[\s*\w+\s*\]\s*\[\s*\]/, msg: '<code>pluck</code> はプロパティの型の配列 <code>T[K][]</code> を返します。' },
        { not: /\bany\b/, msg: '<code>any</code> は避けましょう。型パラメーターで足ります。' }
      ],
      solution: 'function last<T>(list: T[]): T | undefined {\n  return list[list.length - 1];\n}\n\nfunction pluck<T, K extends keyof T>(list: T[], key: K): T[K][] {\n  return list.map(item => item[key]);\n}\n\nconst users = [{ name: "Aiko", age: 31 }, { name: "Ken", age: 28 }];\nconst names = pluck(users, "name"); // string[]\nconsole.log(last(names));            // "Ken"',
      lang: 'typescript'
    }
  },
  'utility-types': {
    quiz: [
      { q: 'Product の一部のフィールドだけを変更する更新リクエストに合う型は？', o: ['Readonly&lt;Product&gt;', 'Partial&lt;Product&gt;', 'Pick&lt;Product, "id"&gt;', 'Record&lt;string, Product&gt;'], a: 1,
        why: 'Partial はすべてのプロパティをオプショナルにするので、クライアントは変更した項目だけを送れます。' },
      { q: 'Product { id, name, priceYen, stock } に対して、Omit&lt;Product, "id"&gt; が残すのは？', o: ['name、priceYen、stock', 'id だけ', '全部。ただしオプショナルになる', '何も残らない：Omit にはキーが 2 つ必要'], a: 0,
        why: 'Omit は指定したキーを除き、残りを保ちます。データベースが id を採番する前の新しい商品に便利です。' },
      { q: 'stockBy: Record&lt;"tokyo" | "osaka" | "fukuoka", number&gt; = { tokyo: 40, osaka: 25 } はどうなる？', o: ['コンパイルでき、fukuoka は undefined になる', 'fukuoka にはデフォルトの 0 が入る', '実行時エラー', 'コンパイルエラー：fukuoka がない（TS2741）'], a: 3,
        why: 'キーがユニオンの場合、Record はすべてのキーを要求します。fukuoka: 12 を加えれば合計は 77 です。' },
      { q: 'Readonly&lt;Product&gt; の実際の限界は？', o: ['インターフェースにしか使えない', '浅い：ネストしたオブジェクトは変更できてしまう', '実行時にオブジェクトを凍結する', 'プロパティをオプショナルにする'], a: 1,
        why: 'Readonly が適用されるのは最上位のプロパティだけで、しかもコンパイル時だけです。ネストしたオブジェクトには別途 Readonly が必要です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>interface User { id: number; name: string; email: string; passwordHash: string }</code> から、<code>PublicUser</code>（passwordHash なし）、<code>UserUpdate</code>（name と email、どちらもオプショナル）、<code>RolesByUser</code>（ユーザー id ごとのロール文字列）を作ってください。',
      hint: '1 つ目は Omit、2 つ目は Pick の Partial、3 つ目は Record です。',
      hints: [
        'フィールドを書き直す必要はありません。どの型も、<code>User</code> に組み込みのヘルパーを当てはめるだけです。',
        '1 つ目は Omit、2 つ目は Pick の Partial、3 つ目は Record です。',
        '<code>Omit&lt;User, "passwordHash"&gt;</code>、<code>Partial&lt;Pick&lt;User, "name" | "email"&gt;&gt;</code>、<code>Record&lt;number, string&gt;</code> です。'
      ],
      checks: [
        { has: /PublicUser\s*=\s*Omit\s*<\s*User\s*,\s*["']passwordHash["']\s*>/, msg: '<code>PublicUser</code>: <code>Omit</code> でパスワードハッシュを除きましょう。' },
        { has: /UserUpdate\s*=\s*(Partial\s*<\s*Pick|Pick\s*<\s*Partial)/, msg: '<code>UserUpdate</code>: <code>Partial</code> と <code>Pick</code> を組み合わせましょう。' },
        { has: /Pick\s*<[^>]*["']name["'][^>]*["']email["']|Pick\s*<[^>]*["']email["'][^>]*["']name["']/, msg: '<code>name</code> と <code>email</code> の両方を Pick しましょう。' },
        { has: /RolesByUser\s*=\s*Record\s*<\s*number\s*,/, msg: '<code>RolesByUser</code>: 数値のユーザー ID をキーにした <code>Record</code> にしましょう。' },
        { not: /\bany\b/, msg: '<code>any</code> は避けましょう。' }
      ],
      solution: 'interface User { id: number; name: string; email: string; passwordHash: string }\n\ntype PublicUser = Omit<User, "passwordHash">;\ntype UserUpdate = Partial<Pick<User, "name" | "email">>;\ntype RolesByUser = Record<number, "admin" | "member">;\n\nconst update: UserUpdate = { email: "aiko@example.com" };\nconst roles: RolesByUser = { 7: "admin", 8: "member" };',
      lang: 'typescript'
    }
  },
  'type-vs-interface': {
    quiz: [
      { q: 'インターフェースでは書けず、type エイリアスでしか書けないのはどれ？', o: ['name を持つオブジェクト', '別のものを拡張するオブジェクト', 'ユニオン：string | number', 'オプショナルなフィールドを持つオブジェクト'], a: 2,
        why: 'インターフェースが記述できるのはオブジェクトの形だけです。ユニオン、タプル、プリミティブには type エイリアスが必要です。' },
      { q: 'interface Settings { theme: string } と interface Settings { lang: string } の 2 つの宣言が同じスコープにあります。結果は？', o: ['マージされる：Settings は theme と lang を持つ', '識別子の重複エラー', '2 つ目が 1 つ目を置き換える', 'theme だけが残る'], a: 0,
        why: '宣言のマージ：同じ名前のインターフェースは結合されます。同じ名前の type エイリアスが 2 つあればエラーです。' },
      { q: '出力される JavaScript で、import type { Dog } from "./models" はどうなる？', o: ['require 呼び出しになる', '実行時に Dog が存在するように残る', 'コメントになる', '完全に取り除かれる'], a: 3,
        why: '型だけの import は消去されます。出力コードに残るのは formatYen のような値の import だけです。' },
      { q: 'チームからの質問：普通のオブジェクトの形には interface と type のどちら？', o: ['常に type：インターフェースは非推奨', 'どちらでもよい。ルールを 1 つ決めて一貫させる', '常に interface：type は遅い', 'type。インターフェースはオプショナルなフィールドを持てないから'], a: 1,
        why: 'オブジェクトの形ならどちらでも構いません。どちらを選ぶかより、シンプルで一貫したルールのほうが大切です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> ショップをモデル化してください。基本の <code>Item</code>（id、name）、それを isbn で拡張する <code>Book</code>、number か string の型 <code>ItemId</code>、"S"・"M"・"L" のどれかである <code>Size</code>。これらを <code>models.ts</code> から export し、<code>cart.ts</code> では型だけを import します。',
      hint: 'Item と Book はインターフェース、ユニオンの型は type エイリアス。cart.ts では import type を使います。',
      hints: [
        'ほかから拡張されるかもしれないオブジェクトの形にはインターフェースが、値のユニオンには型エイリアスが向いています。',
        'Item と Book はインターフェース、ユニオンの型は type エイリアス。cart.ts では import type を使います。',
        '<code>interface Book extends Item { isbn: string }</code>、<code>type ItemId = number | string</code>、<code>type Size = "S" | "M" | "L"</code>、そして cart.ts では <code>import type { Book, Size } from "./models"</code> です。'
      ],
      checks: [
        { has: /interface\s+Item\b/, msg: '<code>Item</code> をインターフェースとして定義しましょう。' },
        { has: /interface\s+Book\s+extends\s+Item\b/, msg: '<code>Book</code> は <code>Item</code> を拡張しましょう。' },
        { has: /type\s+ItemId\s*=\s*(number\s*\|\s*string|string\s*\|\s*number)/, msg: '<code>ItemId</code>: <code>number | string</code> の型エイリアスにしましょう。' },
        { has: /type\s+Size\s*=\s*["'][SML]["']\s*\|\s*["'][SML]["']\s*\|\s*["'][SML]["']/, msg: '<code>Size</code>: 3 つのリテラル "S"、"M"、"L" のユニオンにしましょう。' },
        { has: /\bexport\s+(interface|type)\b/, msg: 'models.ts から型を export しましょう。' },
        { has: /import\s+type\s*\{|import\s*\{\s*type\s/, msg: 'cart.ts では型だけをインポートしましょう: <code>import type { … }</code>。' }
      ],
      solution: '// models.ts\nexport interface Item { id: ItemId; name: string }\nexport interface Book extends Item { isbn: string }\nexport type ItemId = number | string;\nexport type Size = "S" | "M" | "L";\n\n// cart.ts\nimport type { Book, Size } from "./models";\nconst pick: { book: Book; size: Size } = {\n  book: { id: 1, name: "Kite Guide", isbn: "978-0-00-000000-0" },\n  size: "M"\n};',
      lang: 'typescript'
    }
  },
  'strict-mode': {
    quiz: [
      { q: 'strictNullChecks がないと、users.find(…) は何を返すように見える？', o: ['User | undefined', 'unknown', 'User（「見つからない」場合は隠される）', 'User[]'], a: 2,
        why: 'strictNullChecks がないと undefined はすべての型に含まれ、コンパイラは警告しなくなります。クラッシュは実行時に移ります。' },
      { q: 'Sakura Systems のビルドで、120 件の strict エラーのうち暗黙の any と null の可能性を合わせると何件？', o: ['64', '41', '120', '105'], a: 3,
        why: '暗黙の any 64 件 + null の可能性 41 件 = 120 件中 105 件。最初の strict ビルドでは、たいていこの 2 つのフラグが大半を占めます。' },
      { q: 'strict モードで、catch (e) の e の型は？', o: ['unknown', 'Error', 'any', 'never'], a: 0,
        why: 'useUnknownInCatchVariables によって unknown になります。どんな値でも throw できるからです。e.message を読む前に e instanceof Error を確認しましょう。' },
      { q: '大規模な既存アプリで strict を有効にする最も安全な方法は？', o: ['strict: true にして、プルリクエスト 1 件ですべて直す', '小さなプルリクエストで、フラグを 1 つずつ有効にする', 'まずすべてのファイルに // @ts-nocheck を付ける', 'すべてのエラーを ! 演算子で置き換える'], a: 1,
        why: '小さくレビューしやすいステップなら、CI はグリーンのまま、チームもリリースを続けられます。大量のアサーションはバグを再び隠すだけです。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> これは strict なしならコンパイルでき、実行時にクラッシュします：<code>function email(id: number) { return users.find(u => u.id === id).email; }</code>。strict で安全にして、ユーザーがいれば email を、いなければ <code>"(none)"</code> を返すようにしてください。',
      hint: 'find の結果を変数に入れてからチェックで絞り込むか、オプショナルチェーンとフォールバックを使います。',
      hints: [
        '何も一致しなかったとき、<code>find</code> は何を返すでしょう？ strict モードでは、その場合の処理を書く必要があります。',
        'find の結果を変数に入れてからチェックで絞り込むか、オプショナルチェーンとフォールバックを使います。',
        '<code>const u = users.find(x =&gt; x.id === id);</code> と書いてから <code>return u ? u.email : "(none)";</code> とします。1 行なら <code>?.email ?? "(none)"</code> です。'
      ],
      checks: [
        { not: /\.find\s*\([^)]*\)\s*\.\s*email/, msg: '<code>find()</code> の結果から直接 <code>.email</code> を読まないでください。undefined が返るかもしれません。' },
        { not: /\)\s*!\s*\.|\w\s*!\s*\.\s*email/, msg: '<code>!</code>（非 null アサーション）は避けましょう。ユーザーがいない場合を隠してしまいます。' },
        { has: /\?\.|\?\?|\bif\s*\(|\w+\s*\?\s*\w+\.email/, msg: 'メールを読む前に undefined を確かめましょう（<code>if</code>、<code>? :</code>、<code>?.</code>、<code>??</code> のいずれか）。' },
        { has: /["'`]\(none\)["'`]/, msg: 'ユーザーがいないときは <code>"(none)"</code> を返しましょう。' }
      ],
      solution: 'interface User { id: number; email: string }\nconst users: User[] = [{ id: 7, email: "aiko@example.com" }];\n\nfunction email(id: number): string {\n  const u = users.find(x => x.id === id);  // User | undefined\n  return u ? u.email : "(none)";\n}\n// or: return users.find(x => x.id === id)?.email ?? "(none)";\n\nconsole.log(email(7));   // "aiko@example.com"\nconsole.log(email(99));  // "(none)"',
      lang: 'typescript'
    }
  }
});
