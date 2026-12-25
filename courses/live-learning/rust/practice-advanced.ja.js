/* Rust Basics track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons ("kabusecha" 9 letters vs "sencha" 6; Rc count 3; 4 threads × 250 = 1000). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lifetimes': {
    quiz: [
      { q: 's は内側のブロックの終わりでドロップされ、r = &s はそのあとで出力されます。なぜ拒否されるのでしょう？', o: ['s が mut で宣言されていないから', 'r が解放済みのメモリを指すから: s の寿命が足りない', 'String は借用できないから', 'r が型なしで宣言されたから'], a: 1,
        why: '借用は所有者がドロップされる前に終わらなければなりません。ここでは s が消えたあとに r を使うので、コンパイラーは E0597 を報告します。' },
      { q: "fn longest<'a>(x: &'a str, y: &'a str) -> &'a str の 'a は何を約束しますか？", o: ['戻り値は x と y の両方が有効な間だけ有効', 'x と y はプログラム全体で生きる', '関数が入力をコピーする', 'x と y は同じ文字列でなければならない'], a: 0,
        why: "3 か所の同じ 'a が結びつけます。返される参照はどちらの入力から来るか分からないので、両方が生きている間しか使えません。" },
      { q: 'a が "sencha"、b が "kabusecha" のとき、longest(&a, &b) は何を返しますか？', o: ['"sencha"', '"kabusecha"', '2 つの文字列をつなげたもの', 'コンパイルエラー'], a: 1,
        why: '"kabusecha" は 9 文字、"sencha" は 6 文字なので、関数は b への参照を返します。新しい String は作られません。' },
      { q: 'ライフタイム注釈は値の寿命を変えますか？', o: ['はい、延ばす', 'はい、縮める', "'static のときだけ", 'いいえ、コンパイラーがチェックする関係を書くだけ'], a: 3,
        why: '値の寿命は所有者とスコープで決まります。注釈は、参照がその範囲に収まっているかをコンパイラーに確かめさせるだけです。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> <code>fn pick(a: &str, b: &str) -> &str { a }</code> はコンパイルできません（E0106）。戻り値が <b>a だけ</b>に結びつくようにライフタイムを付け、結果を使う前に b がドロップされる呼び出しを示してください。',
      hint: "a と戻り値の型に同じライフタイムを付け、b には付けません。",
      solution: "// the result only ever borrows from a\nfn pick<'a>(a: &'a str, _b: &str) -> &'a str {\n    a\n}\n\nfn main() {\n    let keep = String::from(\"gyokuro\");\n    let r;\n    {\n        let tmp = String::from(\"bancha\");\n        r = pick(&keep, &tmp);   // fine: r borrows keep only\n    }\n    println!(\"{r}\");             // gyokuro\n}",
      lang: 'rust'
    }
  },
  'smart-pointers': {
    quiz: [
      { q: 'menu = Rc::new(..) のあと、Rc::clone(&menu) を 2 回。強参照カウントはいくつですか？', o: ['1', '2', '3', '0'], a: 2,
        why: 'Rc::new は 1 から始まり、クローンのたびに所有者が 1 増えます。1 + 2 = 3。所有者を 1 つドロップすると 2 に戻ります。' },
      { q: 'Rc::clone(&menu) は何をコピーしますか？', o: ['Menu 全体、項目も含めて', 'ポインター。そしてカウントに 1 を足す', '何も。menu をムーブする', 'RefCell だけ'], a: 1,
        why: 'すべてのクローンは同じヒープの値を指します。だから安く、RefCell を通した変更がすべての所有者から見えます。' },
      { q: '同じ RefCell への borrow_mut() 呼び出しが 2 つ同時に生きています。どうなりますか？', o: ['実行時のパニック', 'コンパイルエラー', '2 つ目の呼び出しが 1 つ目を待つ', '両方とも成功する'], a: 0,
        why: 'RefCell はプログラムの実行中に借用ルールを確かめます。破るとコンパイルエラーではなくパニックになります。それが柔軟さの代償です。' },
      { q: 'スレッド間で値の所有権を共有するには、どの型を使いますか？', o: ['Rc<T>', 'RefCell<T>', 'Box<T>', 'Arc<T>'], a: 3,
        why: 'Arc はカウントをアトミックに更新するので、スレッドをまたいでも安全です。Rc と RefCell はシングルスレッド専用です。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> シングルスレッドのアプリで、2 つの店が 1 つの在庫カウンターを共有します。<code>Rc&lt;RefCell&lt;u32&gt;&gt;</code> を使い、店 A が 5、店 B が 3 を足してから、在庫と強参照カウントを出力してください。',
      hint: 'Rc::new(RefCell::new(0)) で 1 回作り、店ごとに Rc をクローンし、*x.borrow_mut() += n で値を変えます。',
      solution: 'use std::cell::RefCell;\nuse std::rc::Rc;\n\nfn main() {\n    let stock = Rc::new(RefCell::new(0u32));\n    let shop_a = Rc::clone(&stock);\n    let shop_b = Rc::clone(&stock);\n    *shop_a.borrow_mut() += 5;\n    *shop_b.borrow_mut() += 3;\n    println!("{} {}", stock.borrow(), Rc::strong_count(&stock));   // 8 3\n}',
      lang: 'rust'
    }
  },
  'fearless-concurrency': {
    quiz: [
      { q: '4 つのスレッドがそれぞれ Mutex のカウンターに 1 を 250 回足します。最終的な値は？', o: ['250', '1000', '実行するたびに変わる', '4'], a: 1,
        why: 'Mutex は一度に 1 つのスレッドにだけ更新させるので、更新は失われません。4 × 250 = 1000、毎回同じです。' },
      { q: 'Arc の代わりに Rc を使うと、なぜコンパイルできないのでしょう？', o: ['Rc は Mutex を持てないから', 'Rc の方が遅いから', 'Rc のカウントはアトミックではなく、Send ではないから', 'Rc にはライフタイム注釈が必要だから'], a: 2,
        why: 'アトミックでないカウントを 2 つのスレッドが変えると壊れるかもしれません。Rc は Send を実装していないので、thread::spawn が拒否します（E0277）。' },
      { q: 'ここで thread::spawn に move クロージャーが必要なのはなぜですか？', o: ['スレッドは main のローカル変数より長く生きるかもしれないので、使うものを所有する必要があるから', 'move でスレッドが速くなるから', 'move が Mutex をロックするから', 'ただのスタイルのルールだから'], a: 0,
        why: 'move がないと、クロージャーは orders を借用します。main がスレッドより長く生きることをコンパイラーは証明できないので、E0373 を報告します。' },
      { q: 'Mutex はいつロックが外れますか？', o: ['スレッドが終わったとき', 'unlock() を呼んだときだけ', 'タイムアウトのあと', 'lock() が返したガードがドロップされたとき'], a: 3,
        why: 'lock() は MutexGuard を返します。ガードがスコープを抜けると（ここでは文の終わり）、自動でロックが外れます。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> 1 から 1000 までの数を 4 つのスレッドで足し合わせます。各スレッドは 250 個ずつの塊を合計し、その結果を<b>返します</b>。Mutex を使わずに結果をまとめてください。',
      hint: 'thread::spawn は JoinHandle を返します。join() でクロージャーが返した値を受け取れます。',
      solution: 'use std::thread;\n\nfn main() {\n    let handles: Vec<_> = (0..4u64)\n        .map(|i| {\n            thread::spawn(move || {\n                let start = i * 250 + 1;\n                (start..start + 250).sum::<u64>()\n            })\n        })\n        .collect();\n    let total: u64 = handles.into_iter().map(|h| h.join().unwrap()).sum();\n    println!("{total}");   // 500500\n}',
      lang: 'rust'
    }
  }
});
