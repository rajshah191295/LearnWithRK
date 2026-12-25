/* TypeScript track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (price 1200 + shipping 500, 10% tax on 1000 / 2500 / 400). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-types': {
    quiz: [
      { q: '素の JavaScript で、raw はフォームから来た文字列 "1200" です。raw + 500 の結果は？', o: ['1700', '"1200500"', 'NaN', '実行時の TypeError'], a: 1,
        why: '片方が文字列だと + は加算ではなく連結になります。JavaScript はエラーを出さないので、まさにそのせいでバグがすり抜けます。' },
      { q: 'totalTs(raw, 500) が number の代わりに string を渡していることを、TypeScript はいつ報告する？', o: ['お客様がページを開いたとき', '単体テストが呼び出したときだけ', 'エディターとビルドの時点、つまりコードの実行前', '報告しない：TypeScript は構文の警告しかしない'], a: 2,
        why: '型チェックはコンパイル時に行われます。入力中にエディターが呼び出しに下線を引きます（TS2345）。デプロイのずっと前です。' },
      { q: '実際に実行される JavaScript では、型注釈はどうなる？', o: ['取り除かれる', '実行時のチェックになる', 'コードを速くする', 'ブラウザーが読むコメントとして残る'], a: 0,
        why: '型は消去されます。だから実行時のコストはゼロで、同時に、実行中に届くデータはチェックできません。' },
      { q: 'ないかもしれない商品メモに合う型は？', o: ['any', 'string', 'String', 'string | null'], a: 3,
        why: 'string | null は「文字列か、何もないか」を表し、TypeScript は null の処理を求めます。any はチェックを切り、String はプリミティブではなくラッパーオブジェクトの型です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> チームメイトが <code>function addPoints(points, bonus) { return points + bonus; }</code> を書き、一部の呼び出し元はフォームからの文字列を渡しています。文字列を渡す呼び出しがコンパイルエラーになるよう TypeScript で書き直し、<code>"300"</code> を渡している呼び出しを 1 つ直してください。',
      hint: '両方の引数と戻り値の型に注釈を書きます。呼び出し側では、呼ぶ前に文字列を変換します。',
      hints: [
        '関数のシグネチャのどの部分が、何が入って何が出るかを TypeScript に伝えるでしょう？',
        '両方の引数と戻り値の型に注釈を書きます。呼び出し側では、呼ぶ前に文字列を変換します。',
        '<code>(points: number, bonus: number): number</code> と書き、<code>addPoints(Number(fromForm), 50)</code> のように呼び出します。'
      ],
      checks: [
        { has: /\bpoints\s*:\s*number\b/, msg: '<code>points</code> に number 型を付けましょう。' },
        { has: /\bbonus\s*:\s*number\b/, msg: '<code>bonus</code> に number 型を付けましょう。' },
        { has: /\)\s*:\s*number\s*(\{|=>)/, msg: '戻り値の型を書きましょう: <code>): number</code>。' },
        { has: /\b(Number|parseInt|parseFloat)\s*\(/, msg: '呼び出す前に、フォームの値を数値に変換しましょう（たとえば <code>Number()</code> で）。' },
        { not: /\bany\b/, msg: '<code>any</code> は避けましょう。チェックが効かなくなります。' }
      ],
      solution: 'function addPoints(points: number, bonus: number): number {\n  return points + bonus;\n}\n\nconst fromForm = "300";\n// addPoints(fromForm, 50);        // TS2345: string is not number\nconst total = addPoints(Number(fromForm), 50);\nconsole.log(total);                // 350',
      lang: 'typescript'
    }
  },
  'inference-functions': {
    quiz: [
      { q: 'const plan = "pro" に対して TypeScript が推論する型は？', o: ['string', '"pro"', 'any', 'String'], a: 1,
        why: 'const は再代入できないので、TypeScript は正確なリテラル型 "pro" を保ちます。let なら string に広がります。' },
      { q: 'priceWithTax(yen: number, rate = 0.1) には戻り値の注釈がありません。priceWithTax(2500) について TypeScript が知っていることは？', o: ['何も知らない：any', 'string である', 'number である（実行時は 2750）', 'number | undefined である'], a: 2,
        why: '戻り値の型は本体から推論されます。Math.round は number を返します。実行時には 2500 × 1.1 を丸めて 2750 です。' },
      { q: 'prices = [1000, 2500, 400] のとき、prices.map(y => priceWithTax(y)) の y の型は？', o: ['number（文脈から）', 'any（y に注釈がないため）', 'unknown', 'number[]'], a: 0,
        why: '文脈による型付け：map は number[] に対して呼ばれるので、コールバックは number を受け取ります。注釈は不要です。' },
      { q: 'strict モードで function shout(msg) { … } がエラーになるのはなぜ？', o: ['shout が予約語だから', '関数は戻り値の型を宣言しなければならないから', 'msg は string でなければならないから', 'msg が暗黙的に any 型になるから（TS7006）'], a: 3,
        why: '注釈も文脈もない引数は any になります。noImplicitAny（strict の一部）がそれを報告し、チェックが黙って失われないようにします。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 円の価格と割引率（デフォルト 0.05）を受け取り、丸めた価格を返す <code>applyCoupon</code> を書き、<code>[1000, 2500, 400]</code> に map してください。すべてを型付けしたまま、注釈はできるだけ少なくしましょう。',
      hint: '注釈は最初の引数だけ。2 つ目はデフォルト値が型を決め、戻り値の型は推論されます。',
      hints: [
        'TypeScript が自分では推論できない値はどれか考えてみましょう。注釈が必要なのはそこだけです。',
        '注釈は最初の引数だけ。2 つ目はデフォルト値が型を決め、戻り値の型は推論されます。',
        '戻り値の型なしで <code>function applyCoupon(yen: number, rate = 0.05)</code> と書き、続けて <code>[1000, 2500, 400].map(y =&gt; applyCoupon(y))</code> とします。'
      ],
      checks: [
        { has: /\bapplyCoupon\s*(\(|=)/, msg: '<code>applyCoupon</code> という名前の関数を定義しましょう。' },
        { has: /\(\s*\w+\s*:\s*number\s*,/, msg: '価格の引数に number 型を付けましょう。' },
        { has: /\w+\s*=\s*0?\.05\b/, msg: '割引率のデフォルト値を 0.05 にしましょう。' },
        { not: /\w+\s*:\s*number\s*=\s*0?\.05/, msg: '割引率に注釈は不要です。デフォルト値がすでに型を決めています。' },
        { not: /applyCoupon\s*(=\s*)?\([^)]*\)\s*:\s*number/, msg: '戻り値の型は省きましょう。TypeScript が本体から推論します。' },
        { has: /Math\.round\s*\(/, msg: '結果を <code>Math.round</code> で丸めましょう。' },
        { has: /\.map\s*\(/, msg: '価格のリストに <code>.map()</code> で適用しましょう。' }
      ],
      solution: 'function applyCoupon(yen: number, rate = 0.05) {\n  return Math.round(yen * (1 - rate));\n}\n\nconst prices = [1000, 2500, 400];\nconst after = prices.map(y => applyCoupon(y)); // number[]\nconsole.log(after);  // [950, 2375, 380]',
      lang: 'typescript'
    }
  },
  'objects-interfaces': {
    quiz: [
      { q: 'インターフェースに email?: string があります。? の意味は？', o: ['email は null でもよいが、必ず存在する', 'email はなくてもよい。読むと string | undefined 型になる', 'email はどんな型でもよい', 'email は読み取り専用'], a: 1,
        why: 'オプショナルとは、プロパティがないかもしれないということです。読むと string | undefined になるので、使う前にチェックします。' },
      { q: 'Customer には readonly joined: string があります。aiko.joined = "2026-05-01" はどうなる？', o: ['コンパイルエラー（TS2540）', '実行時エラー', '何も起きない：readonly はドキュメントにすぎない', 'オブジェクトが凍結される'], a: 0,
        why: 'readonly はコンパイル時のルールで、再代入はエラーになります。実行時にオブジェクトを凍結はしません。' },
      { q: 'greet(c: { name: string }) を Customer である aiko で呼びます。コンパイルできるのはなぜ？', o: ['Customer が明示的に { name: string } を extends しているから', 'TypeScript はインターフェースのチェックを省くから', 'greet が any を使っているから', 'aiko は name: string を持っていて、型は形で比較されるから'], a: 3,
        why: '構造的型付け：必要な形を持つ値なら何でも合います。implements も extends も不要です。' },
      { q: 'const ken: Customer = { id: 8, joined: "2026-06-12" } はエラーです。どのエラー？', o: ['joined が読み取り専用', 'id は string でなければならない', 'プロパティ name がない（TS2741）', 'Customer は型として使えない'], a: 2,
        why: 'name は Customer で必須ですが、リテラルにはありません。メッセージは足りないプロパティの名前を示します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 変わらない数値の <code>id</code>、<code>name</code>、<code>priceYen</code>、オプショナルな <code>tags</code> のリストを持つインターフェース <code>Product</code> を定義してください。名前と価格だけを必要とする <code>label(p)</code> を書き、完全な商品で呼び出しましょう。',
      hint: 'readonly と ? を使います。label には、読む 2 つのフィールドだけの小さな引数の型を付けます。',
      hints: [
        'まずインターフェースから。1 行に 1 フィールドです。決して変わらないフィールドと、ないかもしれないフィールドはどれでしょう？',
        'readonly と ? を使います。label には、読む 2 つのフィールドだけの小さな引数の型を付けます。',
        '<code>readonly id: number</code> と <code>tags?: string[]</code> を書き、続けて <code>function label(p: { name: string; priceYen: number }): string</code> を書きます。'
      ],
      checks: [
        { has: /interface\s+Product\b/, msg: '<code>Product</code> という名前のインターフェースを定義しましょう。' },
        { has: /readonly\s+id\s*:\s*number/, msg: 'id を変更できないようにしましょう: <code>readonly id: number</code>。' },
        { has: /\bname\s*:\s*string/, msg: '<code>name</code> に string 型を付けましょう。' },
        { has: /\bpriceYen\s*:\s*number/, msg: '<code>priceYen</code> に number 型を付けましょう。' },
        { has: /\btags\s*\?\s*:\s*(string\s*\[\s*\]|Array\s*<\s*string\s*>|readonly\s+string\s*\[\s*\])/, msg: 'tags を省略可能にしましょう: <code>tags?: string[]</code>。' },
        { has: /\blabel\s*(=\s*)?\(\s*\w+\s*:\s*(\{[^}]*\}|Pick\s*<)/, msg: '<code>label</code> の引数には、名前と価格だけを持つ小さな型を付けましょう（<code>Pick</code> でも構いません）。' },
        { has: /\blabel\s*\(\s*[A-Za-z_$][\w$]*\s*\)/, msg: '完全な商品を渡して <code>label</code> を呼び出しましょう。' }
      ],
      solution: 'interface Product {\n  readonly id: number;\n  name: string;\n  priceYen: number;\n  tags?: string[];\n}\n\nfunction label(p: { name: string; priceYen: number }): string {\n  return p.name + " ¥" + p.priceYen.toLocaleString("ja-JP");\n}\n\nconst teaSet: Product = { id: 1, name: "Tea set", priceYen: 1800 };\nconsole.log(label(teaSet));  // "Tea set ¥1,800"',
      lang: 'typescript'
    }
  },
  'unions-narrowing': {
    quiz: [
      { q: 'type Status = "pending" | "paid" | "shipped" のとき、コンパイルできない呼び出しはどれ？', o: ['label("paid")', 'label("pending")', 'label("shipped")', 'label("sent")'], a: 3,
        why: '"sent" はリテラルのユニオンにないので、タイプミスが見つかります（TS2345）。ただの string の引数なら受け入れてしまいます。' },
      { q: 'id の型は number | string です。何もチェックする前に使える呼び出しはどれ？', o: ['id.toFixed(0)', 'id.toString()', 'id.toUpperCase()', 'どれも使えない'], a: 1,
        why: 'ユニオンでは、すべてのメンバーが持つものしか使えません。toString は数値にも文字列にもありますが、toFixed は数値だけ、toUpperCase は文字列だけです。' },
      { q: 'if (typeof id === "number") { return … } の後、次の行での id の型は？', o: ['string', 'number', 'number | string', 'never'], a: 0,
        why: 'number の場合は return したので、残るのは string だけです。これが制御フロー解析です。' },
      { q: 'typeof addr === "object" で addr が null でないと証明できないのはなぜ？', o: ['typeof はオブジェクトには使えないから', 'TypeScript は typeof のチェックを無視するから', 'JavaScript では typeof null が "object" だから', 'null は文字列だから'], a: 2,
        why: '昔からある JavaScript のクセで、typeof null は "object" を返します。null を除くには addr === null（または addr !== null）でチェックします。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 数値 42 には <code>"#00042"</code>（5 桁）を、<code>"ab-7"</code> のような文字列の id には大文字にした文字列を返す <code>formatId(id: number | string)</code> を書いてください。',
      hint: 'typeof で絞り込みます。number の分岐では String(id).padStart(5, "0") が使えます。',
      hints: [
        '引数は 2 種類のどちらかです。実行時にどちらなのかを、どうやって確かめますか？',
        'typeof で絞り込みます。number の分岐では String(id).padStart(5, "0") が使えます。',
        '<code>if (typeof id === "number") { … }</code> の中で <code>"#" + String(id).padStart(5, "0")</code> を返します。その後ろでは <code>id</code> は string です。'
      ],
      checks: [
        { has: /formatId\s*(=\s*)?\(\s*\w+\s*:\s*(number\s*\|\s*string|string\s*\|\s*number)/, msg: '引数の型を <code>number | string</code> にしましょう。' },
        { has: /typeof\s+\w+\s*[!=]==?\s*["'](number|string)["']/, msg: '<code>typeof</code> でユニオンを絞り込みましょう。' },
        { has: /padStart\s*\(\s*5\s*,\s*["']0["']\s*\)/, msg: '数値を 5 桁に埋めましょう: <code>padStart(5, "0")</code>。' },
        { has: /["'`]#/, msg: '数値の結果は <code>#</code> で始めましょう。' },
        { has: /\.toUpperCase\s*\(\s*\)/, msg: '文字列の id は <code>toUpperCase()</code> で大文字にしましょう。' },
        { not: /\bas\s+(number|string)\b/, msg: '<code>as</code> でキャストせず、<code>typeof</code> に型を絞り込ませましょう。' }
      ],
      solution: 'function formatId(id: number | string): string {\n  if (typeof id === "number") {\n    return "#" + String(id).padStart(5, "0");\n  }\n  return id.toUpperCase();\n}\n\nconsole.log(formatId(42));     // "#00042"\nconsole.log(formatId("ab-7")); // "AB-7"',
      lang: 'typescript'
    }
  }
});
