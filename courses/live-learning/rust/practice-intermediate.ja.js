/* Rust Basics track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (450 × 3 = 1350; tea 12 yen per gram; sales 3, 2, 4, 1). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'result-errors': {
    quiz: [
      { q: 'line_total("450", "3") は何を返しますか？', o: ['1350', 'Ok(1350)', 'Some(1350)', 'Err(1350)'], a: 1,
        why: '関数は Result を返すので、成功は Ok に包まれます。呼び出し側は取り出す必要があり、そのとき Err の場合も考えることになります。' },
      { q: 'line_total の中で parse_qty(qty)? が Err を受け取りました。? は何をしますか？', o: ['エラーとともにパニックする', 'エラーを 0 に置き換えて続ける', 'その Err を line_total からすぐに返す', '解析をやり直す'], a: 2,
        why: '? はエラーのための早期リターンです。Err は呼び出し元へ戻り、関数の残り（掛け算）は飛ばされます。' },
      { q: 'parse_qty("x").unwrap_or(1) の結果は？', o: ['1', 'パニック', 'Err(1)', '0'], a: 0,
        why: 'unwrap_or は Ok の値を取り出し、Err なら指定したデフォルトを使います。ここでは解析が失敗するので、結果は 1 です。' },
      { q: 'unwrap() が一番許されるのはどこですか？', o: ['Web ハンドラーのユーザー入力', 'パートナーのフィードから来る価格', '設定ファイルから読んだファイルパス', 'ユニットテストや手早いプロトタイプ'], a: 3,
        why: 'テストでのパニックは、分かりやすいメッセージ付きの失敗したテストにすぎません。実際のサービスでは、制御できない入力は Result で扱います。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> <code>"sencha,3"</code> のような行のために <code>fn parse_line(s: &str) -> Result&lt;(String, u32), String&gt;</code> を書いてください。カンマで分け、<code>?</code> で数量を解析し、カンマがないときは分かりやすいメッセージを返します。',
      hint: 'split_once(\',\') は Option を返し、ok_or で Result に変えます。map_err で ParseIntError を自分のメッセージに変えます。',
      solution: 'fn parse_line(s: &str) -> Result<(String, u32), String> {\n    let (name, qty) = s\n        .split_once(\',\')\n        .ok_or(format!("no comma in {s:?}"))?;\n    let qty: u32 = qty\n        .trim()\n        .parse()\n        .map_err(|e| format!("bad qty {qty:?}: {e}"))?;\n    Ok((name.trim().to_string(), qty))\n}\n\nfn main() {\n    println!("{:?}", parse_line("sencha,3"));   // Ok(("sencha", 3))\n    println!("{:?}", parse_line("matcha"));     // Err("no comma in \\"matcha\\"")\n}',
      lang: 'rust'
    }
  },
  'traits-generics': {
    quiz: [
      { q: 'お茶は 1 グラム 12 円です。Tea { grams: 50 }.yen() は何を返しますか？', o: ['50', '600', '1200', '62'], a: 1,
        why: '50 × 12 = 600。型ごとに yen() を自分のやり方で実装します。Mug なら固定価格を返すだけです。' },
      { q: 'fn total<T: Priced>(items: &[T]) の T: Priced はどういう意味ですか？', o: ['T は Priced トレイトを実装するどんな型でもよい', 'T は Priced という名前の構造体でなければならない', 'T は実行時に Priced へ変換される', 'T は Box でなければならない'], a: 0,
        why: 'トレイト境界です。コンパイラーはすべての呼び出しをチェックします。Priced を実装する型なら受け入れ、それ以外はコンパイルエラーです。' },
      { q: 'cart_total が &[Box<dyn Priced>] を受け取るのはなぜですか？', o: ['ジェネリクスより常に速いから', 'ジェネリクスはスライスを受け取れないから', 'dyn ならヒープを使わないから', 'Tea と Mug を同じスライスに入れられるように'], a: 3,
        why: 'ジェネリックなスライス &[T] が持てるのは 1 つの具体的な型です。トレイトオブジェクトなら違う型が 1 つのコレクションを共有でき、呼び出しごとに vtable を検索します。' },
      { q: 'E0277 でコンパイルに失敗する呼び出しはどれですか？', o: ['total(&[Mug { yen: 1500 }])', 'total(&[Tea { grams: 10 }])', 'total(&["tea".to_string()])', 'cart_total(&[Box::new(Mug { yen: 1 })])'], a: 2,
        why: 'String は Priced を実装していないので、境界を満たしません。ほかの呼び出しはトレイトを実装した型を使っています。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> ギフトセット <code>struct Set { tea_grams: u32, mug_yen: u32 }</code> を追加し、お茶の価格とマグの価格を足して 300 円引く形で Priced を実装してください。<code>Set { tea_grams: 100, mug_yen: 1500 }</code> の <code>label()</code> は何を出力しますか？',
      hint: 'レッスンのトレイトを使い回します。実装するのは yen() だけで、label() はデフォルトメソッドから来ます。',
      solution: 'struct Set { tea_grams: u32, mug_yen: u32 }\n\nimpl Priced for Set {\n    fn yen(&self) -> u32 {\n        self.tea_grams * 12 + self.mug_yen - 300\n    }\n}\n\nfn main() {\n    let gift = Set { tea_grams: 100, mug_yen: 1500 };\n    println!("{}", gift.label());   // ¥2400 (1200 + 1500 - 300)\n}',
      lang: 'rust'
    }
  },
  'collections-iterators': {
    quiz: [
      { q: 'sales.iter().map(..).filter(..) で、処理が実際に行われるのはいつですか？', o: ['各アダプターの行が実行されたとき', 'collect() や sum() のような消費者が要素を引き出したとき', 'コンパイル時', 'バックグラウンドのスレッドで'], a: 1,
        why: 'イテレーターのアダプターは遅延評価です。手順を記述するだけで、消費者がチェーンに要素を通すまで何も起きません。' },
      { q: 'big は [3, 2, 4] です。big.iter().sum::<u32>() の結果は？', o: ['9', '10', '24', '3'], a: 0,
        why: '3 + 2 + 4 = 9。1 は 2 より小さいので、前の filter で落とされています。' },
      { q: 'まだマップにないお茶に対して、*by_tea.entry(tea).or_insert(0) += q は何をしますか？', o: ['キーがないのでパニックする', 'その行を飛ばす', 'キーに 0 を入れてから q を足す', 'q を 2 回入れる'], a: 2,
        why: 'entry はキーの場所を見つけます。or_insert(0) は空なら埋めて可変参照を返し、それを += が更新します。' },
      { q: 'for &(tea, q) in &sales { .. } のあとも sales は使えますか？', o: ['いいえ、ループがムーブした', 'sales が mut で宣言されている場合だけ', 'clone() を呼んだあとだけ', 'はい、&sales を回るのは借用だけ'], a: 3,
        why: 'for x in &v は参照を順に回ります。for x in v（& なし）は into_iter を呼び、Vec をループへムーブします。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> <code>let words = vec!["tea", "matcha", "tea", "yuzu", "tea"];</code> があります。HashMap で各単語を数え、イテレーターのメソッドで一番多い単語を見つけてください。',
      hint: 'entry API で数え、counts.iter().max_by_key(..) で一番大きいカウントを選びます。',
      solution: 'use std::collections::HashMap;\n\nfn main() {\n    let words = vec!["tea", "matcha", "tea", "yuzu", "tea"];\n    let mut counts: HashMap<&str, u32> = HashMap::new();\n    for &w in &words {\n        *counts.entry(w).or_insert(0) += 1;\n    }\n    let top = counts.iter().max_by_key(|(_, n)| **n).unwrap();\n    println!("{} x{}", top.0, top.1);   // tea x3\n}',
      lang: 'rust'
    }
  }
});
