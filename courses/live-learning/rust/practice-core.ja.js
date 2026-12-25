/* Rust Basics track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons ("matcha" has 6 letters; "sencha" 6 + "hojicha" 7 = 13). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ownership-moves': {
    quiz: [
      { q: 'a は String です。let b = a; のあとで println!("{a}") を試します。どうなりますか？', o: ['"matcha" と出力する', '空の文字列を出力する', 'コンパイルエラー: a は b へムーブされた', '実行時のパニック'], a: 2,
        why: 'String を代入すると所有権がムーブします。a はもう有効ではなく、コンパイラーはプログラムが動く前に E0382 を報告します。' },
      { q: 'let m = n; のあとも両方使える Copy な型はどれですか？', o: ['i32', 'String', 'Vec<i32>', 'Box<i32>'], a: 0,
        why: 'i32 はスタック上の固定サイズの小さな値なので、ビット単位でコピーされます。String、Vec、Box はヒープのメモリを所有するので、ムーブします。' },
      { q: 'b のヒープのメモリはいつ解放されますか？', o: ['ガベージコレクターが動いたとき', 'b を所有するスコープの終わり', 'プログラムが終わったとき', 'free() を呼んだときだけ'], a: 1,
        why: 'Rust にガベージコレクターはありません。所有者がスコープを抜けると、コンパイラーが挿入した drop がその場でメモリを解放します。' },
      { q: 'let c = b.clone(); のコストは？', o: ['ゼロ: ポインターをコピーするだけ', 'b を c へムーブする', 'b と c がカウンター付きで 1 つのバッファを共有する', '新しくメモリを確保し、ヒープのデータをコピーする'], a: 3,
        why: 'clone() はディープコピーで、同じテキストを持つ新しいヒープバッファを作ります。だから Rust は明示的に書かせます。カウンターで共有するのは Rc の役目です。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> 関数 <code>greet(name: String)</code> はあいさつを出力します。<code>greet(user)</code> のあと、呼び出し側が <code>user</code> をもう一度出力しようとして E0382 になります。呼び出し側が所有権を保てるように関数を変えてください。',
      hint: '所有権を取らずに借用します。引数の型と呼び出し側を変えます。',
      solution: 'fn greet(name: &str) {\n    println!("Hello, {name}!");\n}\n\nfn main() {\n    let user = String::from("Aiko");\n    greet(&user);              // borrow, do not move\n    println!("{user} is still here");\n}',
      lang: 'rust'
    }
  },
  'borrowing-refs': {
    quiz: [
      { q: '共有参照（&menu）は同時にいくつ存在できますか？', o: ['ちょうど 1 つ', '最大 2 つ', 'menu が mut で宣言されている間はゼロ', '同時に &mut が生きていない限り、いくつでも'], a: 3,
        why: '読む人どうしは衝突しないので、&T はいくつあってもかまいません。唯一のルールは、&mut がそれらと重ならないことです。' },
      { q: 'let r3 = &menu; add_tea(&mut menu); r3.len(); はなぜ拒否されますか？', o: ['Vec は 2 回借用できないから', 'add_tea が menu の所有権を取るから', 'r3 をまだ使う間に、共有と可変の借用が重なるから', 'r3 が mut で宣言されていないから'], a: 2,
        why: 'r3 は可変借用のあとで使われるので、両方が同時に生きています（E0502）。push が Vec を再確保すると、r3 は解放済みのメモリを指すことになります。' },
      { q: 'menu には "sencha" と "hojicha" が入っています。total_len(&menu) は？', o: ['2', '7', '13', '6'], a: 2,
        why: 'total_len は単語の長さを足します: 6 + 7 = 13。menu.len() なら要素の数の 2 です。' },
      { q: '&menu[1][0..4] とは何ですか？', o: ['新しい String "hoji"', '"hoji" の &str ビューで、コピーなし', 'Vec の最初の 4 要素', 'コンパイルエラー: String はスライスできない'], a: 1,
        why: 'スライスは既存の String からバイトの範囲を借用します。注意: 範囲は文字の境界にそろえる必要があり、そうでないとパニックします（日本語のテキストで問題になります）。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> 一番長い単語を<b>コピーせずに</b>返す <code>fn longest_word(words: &[String]) -> &str</code> を書き、呼び出したあとも Vec が使えるようにしてください。',
      hint: 'スライスを受け取り、これまでで一番長い単語への &str を保持して返します。入力の参照が 1 つなら、注釈なしで戻り値がそれを借用できます。',
      solution: 'fn longest_word(words: &[String]) -> &str {\n    let mut best: &str = "";\n    for w in words {\n        if w.len() > best.len() {\n            best = w.as_str();\n        }\n    }\n    best\n}\n\nfn main() {\n    let menu = vec![String::from("sencha"), String::from("hojicha")];\n    let w = longest_word(&menu);\n    println!("{w} ({} teas)", menu.len());   // hojicha (2 teas)\n}',
      lang: 'rust'
    }
  },
  'enums-match': {
    quiz: [
      { q: 'Order への match に Cancelled のアームも _ アームもありません。どうなりますか？', o: ['コンパイルは通り、Cancelled の注文では何もしない', 'コンパイルエラー E0004: non-exhaustive patterns', 'Cancelled の注文が来たときにパニック', '警告だけ'], a: 1,
        why: 'match は網羅的でなければなりません。コンパイラーが足りないパターンを挙げるので、忘れた状態はコードが動く前に見つかります。' },
      { q: '「割引コードがないかもしれない」を一番よく表す型は？', o: ['Option<u32>', 'Result<u32, ()>', 'u32 で、0 は「なし」を意味する', '&u32'], a: 0,
        why: 'Option はまさに「値か、何もないか」です。魔法の 0 は本当の値と間違えられ、Result はエラーで失敗しうる処理のためのものです。' },
      { q: 'パターン Order::Shipped { tracking, .. } は何をしますか？', o: ['yen のない Shipped の注文だけに合う', '新しい Shipped の注文を作る', 'tracking フィールドを持つすべてのバリアントに合う', 'Shipped に合い、tracking を束縛し、ほかのフィールドを無視する'], a: 3,
        why: 'パターンはテストと分解の両方をします。tracking はアームの中の変数になり、.. は不要なフィールドを読み飛ばします。' },
      { q: '自分の enum への match で、何でも受ける _ => アームが危ないのはなぜですか？', o: ['アームを並べるより遅いから', 'データを持つ enum には使えないから', '新しいバリアントが黙ってそこに入り、コンパイラーが警告できなくなるから', 'match が Option を返すようになるから'], a: 2,
        why: 'すべてのアームを並べておけば、バリアントを追加したとき、変更が必要な match ごとにビルドが失敗します。_ アームは新しいケースを何も言わずに飲み込みます。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> 信号機を <code>enum Light { Red, Yellow, Green }</code> で表してください。<code>fn next(l: Light) -> Light</code> と <code>fn wait_secs(l: &Light) -> u32</code>（Red 30、Yellow 3、Green 25）を、_ アームなしの match で書きます。',
      hint: '関数ごとに match を 1 つ、バリアントごとにアームを 1 つ。Light を出力できるように Debug を derive します。',
      solution: '#[derive(Debug, PartialEq)]\nenum Light { Red, Yellow, Green }\n\nfn next(l: Light) -> Light {\n    match l {\n        Light::Red => Light::Green,\n        Light::Green => Light::Yellow,\n        Light::Yellow => Light::Red,\n    }\n}\n\nfn wait_secs(l: &Light) -> u32 {\n    match l {\n        Light::Red => 30,\n        Light::Yellow => 3,\n        Light::Green => 25,\n    }\n}\n\nfn main() {\n    let l = next(Light::Red);\n    println!("{:?} for {} s", l, wait_secs(&l));   // Green for 25 s\n}',
      lang: 'rust'
    }
  }
});
