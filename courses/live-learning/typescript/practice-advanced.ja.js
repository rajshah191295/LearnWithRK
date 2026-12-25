/* TypeScript track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (3 payment variants + "qr"; bad payload has 3 issues). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'discriminated-unions': {
    quiz: [
      { q: 'Payment が判別可能なユニオンである理由は？', o: ['メンバーが 3 つ以上あるから', 'すべてのメンバーが、異なるリテラル値の kind を持つから', 'すべてのメンバーがインターフェースだから', 'switch で使われているから'], a: 1,
        why: 'バリアントごとに異なるリテラルを持つ共通のタグがあるからこそ、kind のチェックでちょうど 1 つのメンバーに絞り込めます。' },
      { q: 'case "konbini": の中で、コンパイルできるアクセスはどれ？', o: ['p.last4', 'p.accountNo', 'p.storeCode', 'p.walletId'], a: 2,
        why: 'この case で p は konbini のバリアントに絞り込まれ、持っているのは storeCode だけです。' },
      { q: '3 つの case をすべて処理しました。default での p の型は？', o: ['never', 'Payment', 'unknown', 'undefined'], a: 0,
        why: 'case によってありうるバリアントがすべて除かれたので、何も残りません：never。' },
      { q: '"qr" バリアントが追加されたのに describe() が更新されていません。どうなる？', o: ['実行時に undefined を返す', 'switch が黙って無視する', 'TypeScript が case を自動で追加する', 'assertNever(p) がコンパイルできない：qr バリアントは never ではない'], a: 3,
        why: 'このコンパイルエラー（TS2345）こそが網羅性チェックの目的です。更新すべき場所をすべて示します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> リクエストの状態を <code>loading</code>、<code>ready</code>（<code>data: string[]</code> 付き）、<code>failed</code>（<code>message: string</code> 付き）としてモデル化してください。それぞれに 1 行のテキストを返す <code>render(state)</code> を、網羅性チェック付きで書いてください。',
      hint: 'リテラル値を持つ status タグを使って switch し、default は never を受け取る関数に渡します。',
      hints: [
        'すべての状態に、同じ名前で値だけが違う固定のフィールドを持たせます。switch で分岐するのはそのフィールドです。',
        'リテラル値を持つ status タグを使って switch し、default は never を受け取る関数に渡します。',
        '<code>type State = { status: "loading" } | { status: "ready"; data: string[] } | { status: "failed"; message: string }</code> と書き、<code>s.status</code> で switch して、最後を <code>default: return assertNever(s)</code> で締めます。'
      ],
      checks: [
        { has: /status\s*:\s*["']loading["']/, msg: 'リテラルの status を持つ <code>loading</code> の状態を加えましょう。' },
        { has: /status\s*:\s*["']ready["']/, msg: '<code>ready</code> の状態を加えましょう。' },
        { has: /status\s*:\s*["']failed["']/, msg: '<code>failed</code> の状態を加えましょう。' },
        { has: /data\s*:\s*string\s*\[\s*\]|data\s*:\s*Array\s*<\s*string\s*>/, msg: 'ready の状態は <code>data: string[]</code> を持ちます。' },
        { has: /message\s*:\s*string/, msg: 'failed の状態は <code>message: string</code> を持ちます。' },
        { has: /switch\s*\(\s*\w+\.status\s*\)/, msg: 'status タグで switch しましょう。' },
        { has: /:\s*never\b/, msg: '<code>never</code> 型で網羅性チェックを加えましょう。' }
      ],
      solution: 'type State =\n  | { status: "loading" }\n  | { status: "ready"; data: string[] }\n  | { status: "failed"; message: string };\n\nfunction assertNever(x: never): never {\n  throw new Error("Unhandled: " + JSON.stringify(x));\n}\n\nfunction render(s: State): string {\n  switch (s.status) {\n    case "loading": return "Loading…";\n    case "ready":   return s.data.length + " items";\n    case "failed":  return "Error: " + s.message;\n    default:        return assertNever(s);\n  }\n}',
      lang: 'typescript'
    }
  },
  'mapped-conditional': {
    quiz: [
      { q: 'interface Flags { darkMode: boolean; beta: boolean; maxItems: number } のとき、keyof Flags は？', o: ['boolean | number', '"darkMode" | "beta" | "maxItems"', 'string', 'Flags[]'], a: 1,
        why: 'keyof はプロパティ名を文字列リテラル型のユニオンとして返します。' },
      { q: 'Partial&lt;T&gt; に合う定義はどれ？', o: ['{ [K in keyof T]?: T[K] }', '{ [K in keyof T]: T }', 'T extends object ? T : never', 'keyof T | undefined'], a: 0,
        why: 'すべてのキーに対するマップ型で、? 修飾子を付け、各プロパティの型 T[K] を保ちます。' },
      { q: 'type Unwrap&lt;T&gt; = T extends Promise&lt;infer U&gt; ? U : T のとき、Unwrap&lt;string&gt; は？', o: ['never', 'Promise&lt;string&gt;', 'unknown', 'string'], a: 3,
        why: 'string は Promise ではないので、偽の分岐が T 自身、つまり string を返します。' },
      { q: 'OnlyBool&lt;Flags&gt; が最終的に "darkMode" | "beta" になるのはなぜ？', o: ['maxItems は keyof で除かれるから', 'マップ型が number を自動でスキップするから', 'maxItems は never に写され、never はユニオンから消えるから', '条件型は boolean にしか使えないから'], a: 2,
        why: '各キーは自分自身か never に写されます。全部の値を読むとユニオンになり、never はユニオンから消えます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> すべてのプロパティに null を許す <code>Nullable&lt;T&gt;</code> と、値が関数であるキーを返す <code>FunctionKeys&lt;T&gt;</code> を書いてください。小さな <code>Cart</code> 型で試しましょう。',
      hint: 'Nullable はマップ型です：T[K] | null。FunctionKeys は各キーを K か never に写し、[keyof T] でインデックスします。',
      hints: [
        'どちらも、すべてのキーをたどる <code>[K in keyof T]</code> で作ります。それぞれのキーを何に変えればよいでしょう？',
        'Nullable はマップ型です：T[K] | null。FunctionKeys は各キーを K か never に写し、[keyof T] でインデックスします。',
        'FunctionKeys は <code>{ [K in keyof T]: T[K] extends (...args: any[]) =&gt; any ? K : never }[keyof T]</code> と書きます。'
      ],
      checks: [
        { has: /Nullable\s*<\s*(\w+)\s*>\s*=\s*\{\s*(readonly\s+)?\[\s*(\w+)\s+in\s+keyof\s+\1\s*\]\s*\??\s*:\s*\1\s*\[\s*\3\s*\]\s*\|\s*null/, msg: '<code>Nullable</code>: マップ型 <code>{ [K in keyof T]: T[K] | null }</code> にしましょう。' },
        { has: /extends\s*\(\s*\.\.\.\s*\w+\s*:\s*[\w\[\]]+\s*\)\s*=>/, msg: '値が関数かどうかを調べます: <code>T[K] extends (...args: any[]) =&gt; any</code>。' },
        { has: /\?\s*\w+\s*:\s*never\b/, msg: '各キーを、そのキー自身か <code>never</code> に対応させましょう。' },
        { has: /\}\s*\[\s*keyof\s+\w+\s*\]/, msg: 'マップ型を <code>[keyof T]</code> で参照して、キーのユニオンを取り出しましょう。' },
        { has: /interface\s+Cart\b|type\s+Cart\s*=/, msg: '小さな <code>Cart</code> 型で両方を試しましょう。' }
      ],
      solution: 'type Nullable<T> = { [K in keyof T]: T[K] | null };\n\ntype FunctionKeys<T> = {\n  [K in keyof T]: T[K] extends (...args: any[]) => any ? K : never\n}[keyof T];\n\ninterface Cart {\n  items: string[];\n  total: number;\n  clear(): void;\n  add(id: string): void;\n}\n\ntype DraftCart = Nullable<Cart>;          // items: string[] | null, ...\ntype CartActions = FunctionKeys<Cart>;    // "clear" | "add"',
      lang: 'typescript'
    }
  },
  'runtime-validation': {
    quiz: [
      { q: 'const o = (await res.json()) as Order は実行時に何をチェックする？', o: ['すべてのフィールドの型', 'JSON として正しいことだけ', '何もしない：as はコンパイラの認識を変えるだけ', '必須フィールドが存在すること'], a: 2,
        why: '型アサーションは消去されます。サーバーが別のものを送ってきたら、プログラムは誤ったデータのまま動き続けます。' },
      { q: '受け取る JSON を any ではなく unknown として型付けするのはなぜ？', o: ['unknown は使う前に検証か絞り込みを強制する', 'unknown のほうが速い', 'any はオブジェクトを保持できない', 'unknown はデータを自動で変換する'], a: 0,
        why: 'any なら未チェックのまま使えますが、unknown なら形を証明するまでコンパイラが使用を止めます。' },
      { q: '不正なペイロードは id が "42"、totalYen が null、status が "refunded" でした。スキーマが報告した問題はいくつ？', o: ['1', '2', '4', '3'], a: 3,
        why: '3 つのフィールドが契約を破っていました：id（number ではなく string）、totalYen（null）、status（paid でも shipped でもない）。customer は問題ありません。' },
      { q: 'OrderSchema から type Order を推論する一番の利点は？', o: ['バンドルが小さくなる', 'チェックと静的な型がずれなくなる', 'テストが不要になる', 'TypeScript なしで動く'], a: 1,
        why: '信頼できる情報源が 1 つになります。スキーマを変えれば型もついてくるので、検証と型が常に一致します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> ライブラリを使わずに、<code>{ ok: true, order }</code> か <code>{ ok: false, issues }</code> を返す <code>parseOrder(data: unknown)</code> を書いてください。id と totalYen が number で、status が "paid" か "shipped" であることをチェックします。',
      hint: 'まず data が null でないオブジェクトか確認し、Record&lt;string, unknown&gt; を通してフィールドを読み、メッセージを集めます。',
      hints: [
        '型は実行時には消えるので、普通の JavaScript でデータを確かめ、チェックのたびに型を絞り込ませます。',
        'まず data が null でないオブジェクトか確認し、Record&lt;string, unknown&gt; を通してフィールドを読み、メッセージを集めます。',
        'まず <code>if (typeof data !== "object" || data === null) return { ok: false, issues: ["not an object"] };</code> と書き、次に各フィールドを <code>typeof</code> で確かめます。'
      ],
      checks: [
        { has: /parseOrder\s*(=\s*)?\(\s*\w+\s*:\s*unknown\s*\)/, msg: '入力は <code>unknown</code> として受け取りましょう。' },
        { has: /typeof\s+\w+\s*[!=]==?\s*["']object["']/, msg: 'データがオブジェクトかどうかを確かめましょう。' },
        { has: /[!=]==?\s*null\b|\bnull\s*[!=]==?/, msg: '<code>null</code> も除外しましょう。typeof null は "object" です。' },
        { has: /Record\s*<\s*string\s*,\s*unknown\s*>/, msg: 'フィールドは <code>Record&lt;string, unknown&gt;</code> を通して読みましょう。' },
        { has: /typeof\s+[\w.]*\bid\s*[!=]==?\s*["']number["']/, msg: '<code>id</code> が数値かどうかを確かめましょう。' },
        { has: /typeof\s+[\w.]*\btotalYen\s*[!=]==?\s*["']number["']/, msg: '<code>totalYen</code> が数値かどうかを確かめましょう。' },
        { has: /["']paid["'][\s\S]*["']shipped["']|["']shipped["'][\s\S]*["']paid["']/, msg: 'status には "paid" か "shipped" だけを許しましょう。' },
        { has: /ok\s*:\s*true[\s\S]*ok\s*:\s*false|ok\s*:\s*false[\s\S]*ok\s*:\s*true/, msg: '<code>{ ok: true, order }</code> か <code>{ ok: false, issues }</code> を返しましょう。' },
        { not: /\bany\b/, msg: '<code>any</code> ではなく <code>unknown</code> を使いましょう。' }
      ],
      solution: 'type Order = { id: number; totalYen: number; status: "paid" | "shipped" };\ntype Result = { ok: true; order: Order } | { ok: false; issues: string[] };\n\nfunction parseOrder(data: unknown): Result {\n  if (typeof data !== "object" || data === null) return { ok: false, issues: ["not an object"] };\n  const d = data as Record<string, unknown>;\n  const issues: string[] = [];\n  if (typeof d.id !== "number") issues.push("id: expected number");\n  if (typeof d.totalYen !== "number") issues.push("totalYen: expected number");\n  if (d.status !== "paid" && d.status !== "shipped") issues.push("status: expected paid | shipped");\n  if (issues.length) return { ok: false, issues };\n  return { ok: true, order: d as Order };\n}',
      lang: 'typescript'
    }
  },
  'declaration-files': {
    quiz: [
      { q: '.d.ts ファイルには何が入っている？', o: ['コンパイル済みの JavaScript', '型宣言だけで、実装はない', 'モジュールの単体テスト', '圧縮されたソースマップ'], a: 1,
        why: '型定義ファイルは形を記述します。コード自体は .js ファイルにあります。' },
      { q: 'JavaScript パッケージに型が同梱されていません。普通まず試すことは？', o: ['DefinitelyTyped の @types パッケージをインストールする', 'パッケージを TypeScript で書き直す', 'strict モードを切る', 'すべてのファイルに // @ts-nocheck を付ける'], a: 0,
        why: '人気のあるライブラリの多くには、@types にコミュニティ製の型があります。自分で declare module を書くのは、それがない場合だけです。' },
      { q: '"declaration": true は tsconfig で何をする？', o: ['declare 文を使えるようにする', 'node_modules 内の .d.ts ファイルをチェックする', '出力する各 .js ファイルの横に .d.ts ファイルを出力する', 'strict モードを有効にする'], a: 2,
        why: 'TypeScript で書かれたライブラリは、こうして利用者に型を届けます。' },
      { q: '手書きの型宣言では format は string を返すとしていますが、JS は number を返します。どうなる？', o: ['tsc が不一致を報告する', 'JavaScript が自動で修正される', 'インストール時に警告が出る', 'コンパイル時には何も起きず、バグは実行時に現れる'], a: 3,
        why: 'コンパイラは型宣言を信じます。小さく保ち、コードの近くに置き、テストで確かめましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> ページが読み込むスクリプトが <code>window.shopConfig = { region: "jp", taxRate: 0.1 }</code> を設定し、さらに型のない社内パッケージ <code>kite-utils</code> の <code>slugify(text)</code> を使っています。両方の型宣言を書いてください。',
      hint: '1 つ目はグローバルの Window インターフェースを拡張し、2 つ目は declare module を使います。',
      hints: [
        '宣言ファイルは、すでにあるコードを説明するだけです。型だけを書き、中身（本体）は書きません。',
        '1 つ目はグローバルの Window インターフェースを拡張し、2 つ目は declare module を使います。',
        '.d.ts ファイルに <code>interface Window { shopConfig: { region: string; taxRate: number } }</code> を、そして <code>declare module "kite-utils" { export function slugify(text: string): string; }</code> を書きます。'
      ],
      checks: [
        { has: /interface\s+Window\s*\{[^}]*shopConfig/, msg: 'グローバルの <code>Window</code> インターフェースに <code>shopConfig</code> を加えましょう。' },
        { has: /taxRate\s*:\s*number/, msg: '税率は number 型にしましょう。' },
        { has: /\bregion\s*:/, msg: 'region も型で表しましょう。' },
        { has: /declare\s+module\s+["']kite-utils["']/, msg: 'パッケージは <code>declare module "kite-utils"</code> で説明しましょう。' },
        { has: /slugify\s*\(\s*\w+\s*:\s*string\s*\)\s*:\s*string/, msg: '<code>slugify(text: string): string</code> を宣言しましょう。' },
        { not: /\bany\b/, msg: '<code>any</code> は避けて、本当の型を書きましょう。' }
      ],
      solution: '// types/globals.d.ts\ninterface ShopConfig { region: "jp" | "us"; taxRate: number }\ninterface Window { shopConfig: ShopConfig }\n\n// types/kite-utils.d.ts\ndeclare module "kite-utils" {\n  export function slugify(text: string): string;\n}\n\n// app.ts\nimport { slugify } from "kite-utils";\nconst rate = window.shopConfig.taxRate;  // number\nconst slug = slugify("Tea Set");         // string',
      lang: 'typescript'
    }
  }
});
