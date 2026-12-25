/* JavaScript track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (Aoi in Osaka → Kobe; cart total 1000 + 980 with 10% tax → ¥2,178). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'objects-references': {
    quiz: [
      { q: 'const b = a; b.plan = "pro"; いま a.plan は?', o: ['"free"。b はコピーだから', '"pro"。a と b は同じオブジェクトを指しているから', 'undefined', 'TypeError。a は const だから'], a: 1,
        why: 'オブジェクトの代入は参照をコピーします。2 つの名前が 1 つのオブジェクトを指すので、変更は a からも見えます。' },
      { q: 'c = { ...a }; c.address.city = "Kobe"; a.address.city は?', o: ['"Osaka"', 'undefined', '"Kobe"', '例外になる'], a: 2,
        why: 'スプレッドは浅いコピーです: c.address は a.address と同じ入れ子のオブジェクトです。深いコピーには structuredClone(a) を使います。' },
      { q: 'const qty = 0; qty || 10 と qty ?? 10 はそれぞれ何になりますか?', o: ['10 と 0', '0 と 10', '10 と 10', '0 と 0'], a: 0,
        why: '|| はすべての falsy な値で代わりの値を使うので、0 は 10 になります。?? は null か undefined のときだけなので、0 が残ります。' },
      { q: 'user.address が undefined のとき、user.address?.zip は何になりますか?', o: ['TypeError', 'null', '""', 'undefined'], a: 3,
        why: 'オプショナルチェーンは null や undefined で止まり、例外を投げずに undefined を返します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> 新しいプランと、<code>address</code> の自分専用のコピーを持つ新しいユーザーを返す <code>withPlan(user, plan)</code> を書いてください。結果を変えても元は決して変わらないようにします。',
      hint: '一番上の階層をスプレッドし、入れ子の address もスプレッドします(または structuredClone を使います)。',
      solution: 'function withPlan(user, plan) {\n  return { ...user, plan, address: { ...user.address } };\n}\n\nconst a = { name: "Aoi", plan: "free", address: { city: "Osaka" } };\nconst b = withPlan(a, "pro");\nb.address.city = "Kobe";\nconsole.log(a.plan, a.address.city);  // free Osaka\nconsole.log(b.plan, b.address.city);  // pro Kobe',
      lang: 'javascript'
    }
  },
  'modules': {
    quiz: [
      { q: 'cart.js に "export default function total" があります。main.js はどう import できますか?', o: ['import { total } from "./cart.js" としてだけ', 'import total from "./cart.js"、またはほかの好きな名前で', 'require("./cart.js").default だけ', 'できない。default export はプライベート'], a: 1,
        why: 'default export は波かっこなしで import し、名前は import する側が決めます。' },
      { q: 'main.js は cart.js を import し、cart.js は money.js を import します。実行される順番は?', o: ['main、cart、money', 'すべて同時', 'money、cart、main', 'script タグの順番どおり'], a: 2,
        why: '依存先が先に実行されます。各モジュールは一度だけ実行され、import する側は import したものがすべて終わってから実行されます。' },
      { q: 'main.js が import { TAX } from "./money.js" のあと TAX = 0.08 とします。どうなりますか?', o: ['TypeError: import は読み取り専用', 'main.js の中でだけ TAX が変わる', 'すべてのモジュールで TAX が変わる', '何も起きない。その行は無視される'], a: 0,
        why: 'import は export された束縛のライブな読み取り専用ビューです。変えられるのは money.js 自身だけです。' },
      { q: 'import("./chart.js") は何を返しますか?', o: ['モジュールオブジェクトをすぐに', '何も返さない。事前読み込みだけ', 'ファイルの内容の文字列', 'モジュールの Promise'], a: 3,
        why: '動的 import は実行時にモジュールを読み込んで Promise を返すので、await します(または .then を使います)。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> これを 2 つのモジュールに分けてください: <code>yen(n)</code>(en-US のカンマ区切り)を export する <code>format.js</code> と、それを import して <code>[1000, 980]</code> に 10% の税を加えた合計を表示する <code>main.js</code> です。',
      hint: 'format.js では名前付き export、main.js では波かっこ付きの名前付き import を使います。税込みの合計は丸めます。',
      solution: '// format.js\nexport function yen(n) {\n  return "¥" + n.toLocaleString("en-US");\n}\n\n// main.js\nimport { yen } from "./format.js";\nconst sum = [1000, 980].reduce((s, n) => s + n, 0);\nconsole.log(yen(Math.round(sum * 1.1)));   // "¥2,178"\n\n// index.html: <script type="module" src="main.js"></script>',
      lang: 'javascript'
    }
  },
  'dom-events': {
    quiz: [
      { q: 'ul にリスナーがあり、ユーザーが li の中のボタンをクリックしました。e.currentTarget は?', o: ['ボタン', 'li', 'ul', 'document'], a: 2,
        why: 'currentTarget は実行中のリスナーがある要素(ul)です。e.target はクリックされた要素(ボタン)です。' },
      { q: 'なぜボタンごとではなく、リストに 1 つのリスナーを置くのですか?', o: ['モダンブラウザで動く唯一の方法だから', 'リスナーが少なく済み、後から追加したボタンも追加のコードなしで動くから', 'イベントのバブリングを止めるから', 'クリックが早く届くから'], a: 1,
        why: 'イベント委譲: クリックはリストまでバブリングし、そこで 1 つのハンドラーが e.target を確認します。新しい項目に新しいものは要りません。' },
      { q: 'ユーザーが ToDo として &lt;img src=x onerror=alert(1)&gt; と入力しました。安全な行はどれ?', o: ['li.innerHTML = text', 'li.outerHTML = text', 'document.write(text)', 'li.textContent = text'], a: 3,
        why: 'textContent は常に値をテキストとして扱います。HTML を解析するほかの方法では、注入されたハンドラーが動いてしまいます(XSS)。' },
      { q: '送信ハンドラーの中で e.preventDefault() は何をしますか?', o: ['ブラウザの既定の動作を止める: フォームを送信してページを再読み込みすること', 'イベントのバブリングを止める', 'リスナーを削除する', 'フォームの欄をクリアする'], a: 0,
        why: 'preventDefault は既定の動作を取り消します。バブリングを止めるのは stopPropagation です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> <code>&lt;ul id="todos"&gt;</code> には新しい <code>li</code> が次々に追加され、それぞれに <code>button.done</code> があります。クリックしたら、その li の <code>done</code> クラスを切り替えます。リスナーは 1 つにしてください。',
      hint: 'ul で待ち受け、e.target.closest でボタンを見つけ、btn.closest("li") のクラスを切り替えます。',
      solution: 'const list = document.querySelector("#todos");\n\nlist.addEventListener("click", (e) => {\n  const btn = e.target.closest("button.done");\n  if (!btn || !list.contains(btn)) return;\n  btn.closest("li").classList.toggle("done");\n});\n\nfunction addTodo(text) {\n  const li = document.createElement("li");\n  li.textContent = text;            // safe text\n  const btn = document.createElement("button");\n  btn.className = "done";\n  btn.textContent = "✓";\n  li.append(" ", btn);\n  list.append(li);\n}',
      lang: 'javascript'
    }
  }
});
