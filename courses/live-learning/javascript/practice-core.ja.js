/* JavaScript track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (cart: Notebook 480 × 2, Pen 120 × 5, Lamp 3200 × 1, Tape 90 × 0 → 4760). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'values-types': {
    quiz: [
      { q: 'フォームの入力欄から qty = "5" が来ました。qty + 1 は?', o: ['6', '"51"', 'NaN', 'TypeError'], a: 1,
        why: '片方が文字列だと、+ は文字列を連結します。先に変換しましょう: Number(qty) + 1 は 6 です。' },
      { q: 'typeof null は何を返しますか?', o: ['"null"', '"undefined"', '"object"', '"empty"'], a: 2,
        why: 'JavaScript の最初のバージョンのバグで、もう直せません。null は value === null で確認します。' },
      { q: 'truthy な値はどれ?', o: ['0', '""', 'NaN', '"0"'], a: 3,
        why: '"0" は空でない文字列なので truthy です。falsy な値は 0、""、NaN、null、undefined、false、-0、0n です。' },
      { q: 'なぜ 0 == "" は true なのに 0 === "" は false なのですか?', o: ['== は比較の前に両辺を変換し、=== は型と値をそのまま比較するから', '=== は新しくて速い == だから', '== は参照を、=== は値を比較するから', 'どちらも false のはずで、ブラウザのバグだから'], a: 0,
        why: '緩い等価は先に "" を 0 に変換します。厳密な等価は数値と文字列を見て false と答えます。基本は === を使いましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> レジ画面が入力欄から <code>price = "1200"</code> と <code>shipping = "500"</code> を読み、<code>price + shipping</code> を表示しています。お客さんには 1200500 と見えます。直して、欄が空や数値でないときにも安全にしてください。',
      hint: 'それぞれの値を Number() で変換し、足す前に Number.isNaN で確認します。',
      solution: 'function toYen(text) {\n  const n = Number(text);\n  if (text.trim() === "" || Number.isNaN(n)) {\n    throw new Error("Not a number: " + text);\n  }\n  return n;\n}\n\nconst price = "1200", shipping = "500";\nconst total = toYen(price) + toYen(shipping);\nconsole.log(total);   // 1700',
      lang: 'javascript'
    }
  },
  'scope-closures': {
    quiz: [
      { q: 'const cart = []; cart.push("pen"); どうなりますか?', o: ['TypeError: cart は定数', '動く: const が止めるのは再代入で、配列の変更ではない', 'cart が新しい配列になる', 'SyntaxError'], a: 1,
        why: 'const が固定するのは値ではなく束縛(名前)です。cart = [] は例外になりますが、配列を変えるのは問題ありません。' },
      { q: 'これは何を表示しますか? for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));', o: ['0 1 2', '3 3 3', '2 2 2', 'undefined が 3 回'], a: 1,
        why: 'var はループ全体で i を 1 つにします。タイマーが動くときにはループは終わっていて、i は 3 です。let なら周回ごとに自分の i を持ちます: 0 1 2。' },
      { q: 'c1 = makeCounter(); c2 = makeCounter(); のあと c1()、c1()、c2() と呼びます。3 つの呼び出しは何を返しますか?', o: ['1, 2, 3', '1, 1, 1', '1, 2, 1', '0, 1, 0'], a: 2,
        why: 'makeCounter を呼ぶたびに、自分の count を持つ新しいスコープができます。c1 は 1、2 と数え、c2 は新しく 1 から始まります。' },
      { q: 'console.log(total); let total = 5; どうなりますか?', o: ['ReferenceError: 名前が一時的デッドゾーンにある', 'undefined と表示される', '5 と表示される', 'null と表示される'], a: 0,
        why: 'let と const の名前はブロックの始めから存在しますが、その行より前では使えません。var なら undefined と表示されます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> 関数を返す <code>makeRateLimiter(max)</code> を書いてください。呼ぶたびに true を返し、<code>max</code> 回呼ばれたら false を返します。2 つのリミッターがカウントを共有してはいけません。',
      hint: 'makeRateLimiter の中で let でカウントを持ち、それを読んで更新するアロー関数を返します。',
      solution: 'function makeRateLimiter(max) {\n  let used = 0;               // private, kept by the closure\n  return () => {\n    if (used >= max) return false;\n    used += 1;\n    return true;\n  };\n}\n\nconst a = makeRateLimiter(2), b = makeRateLimiter(1);\nconsole.log(a(), a(), a());  // true true false\nconsole.log(b(), b());       // true false',
      lang: 'javascript'
    }
  },
  'array-methods': {
    quiz: [
      { q: 'レッスンのカートで、cart.filter(i => i.qty > 0).length は何になりますか?', o: ['4', '2', '1', '3'], a: 3,
        why: 'qty が 0 なのは Tape だけなので、4 つのうち 3 つが残ります。filter は新しい配列を返し、cart は 4 つのままです。' },
      { q: '[960, 600, 3200].reduce((sum, n) => sum + n, 0) は?', o: ['4760', '3200', '[960, 1560, 4760]', '"9606003200"'], a: 0,
        why: 'reduce は 0 から始めて各小計を足します: 960、1560、4760。返すのは配列ではなく 1 つの値です。' },
      { q: '[3200, 480, 120].sort() は何を返しますか?', o: ['[120, 480, 3200]', '[3200, 480, 120]', '[120, 3200, 480]', '[480, 120, 3200]'], a: 2,
        why: '比較関数がないと、sort は要素を文字列として比較します: "120" < "3200" < "480"。sort((a, b) => a - b) を使います。' },
      { q: '¥1000 を超える最初の要素(なければ undefined)がほしいです。合うメソッドは?', o: ['filter', 'find', 'some', 'map'], a: 1,
        why: 'find は最初に一致した要素を返して止まります。filter は一致したすべての配列を返し、some は true か false だけを返します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> レッスンのカートを使い、カートに入っている(qty > 0)商品の名前を、小計の大きい順に返してください。元のカートは変えないこと。',
      hint: 'filter し、{ name, line } に map し、コピーを比較関数で sort し、名前に map します。',
      solution: 'const cart = [\n  { name: "Notebook", yen: 480, qty: 2 },\n  { name: "Pen", yen: 120, qty: 5 },\n  { name: "Lamp", yen: 3200, qty: 1 },\n  { name: "Tape", yen: 90, qty: 0 }\n];\n\nconst names = cart\n  .filter(i => i.qty > 0)\n  .map(i => ({ name: i.name, line: i.yen * i.qty }))\n  .sort((a, b) => b.line - a.line)   // new array, safe to sort\n  .map(i => i.name);\n\nconsole.log(names);   // ["Lamp", "Notebook", "Pen"]',
      lang: 'javascript'
    }
  }
});
