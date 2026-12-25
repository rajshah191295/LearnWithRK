/* Rust Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * The tea shop and all figures are fictional examples. Starter code uses the standard library only. */
var RS_STARTER = { code: [
  '// Tea shop order ledger (fictional shop) · standard library only',
  'use std::collections::HashMap;',
  '',
  '#[derive(Debug, PartialEq)]',
  'enum Status { Paid, Pending, Cancelled }',
  '',
  '#[derive(Debug)]',
  'struct Order { tea: String, grams: u32, yen_per_gram: u32, status: Status }',
  '',
  '#[derive(Debug)]',
  'enum LineError { Fields(usize), Number(String), Status(String) }',
  '',
  '// TODO: "sencha,100,12,paid" -> Ok(Order); anything bad -> Err(LineError)',
  'fn parse_line(line: &str) -> Result<Order, LineError> {',
  '    todo!()',
  '}',
  '',
  '// TODO: total yen per tea, paid orders only',
  'fn totals(orders: &[Order]) -> HashMap<String, u32> {',
  '    todo!()',
  '}',
  '',
  'fn main() {',
  '    let input = "sencha,100,12,paid\\nmatcha,40,30,pending\\n\\',
  '                 sencha,50,12,paid\\nhojicha,x,10,paid";',
  '    let mut orders = Vec::new();',
  '    for line in input.lines() {',
  '        match parse_line(line) {',
  '            Ok(o) => orders.push(o),',
  '            Err(e) => eprintln!("skipped {line:?}: {e:?}"),',
  '        }',
  '    }',
  '    println!("{} orders", orders.len());      // 3 orders',
  '    println!("{:?}", totals(&orders));        // {"sencha": 1800}',
  '}'
].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '所有権と借用',
      rows: [
        ['let b = a;', 'Copy でない値（String、Vec）をムーブする。a はもう使えない'],
        ['a.clone()', 'ヒープのデータを明示的にディープコピー'],
        ['i32, bool, char, f64', 'Copy 型: 代入で複製される'],
        ['&amp;T', '共有借用: 読み取り専用、同時にいくつでも'],
        ['&amp;mut T', '排他借用: 書く人は 1 人、読む人は並存しない'],
        ['&amp;str, &amp;[T]', 'スライス: String や配列の一部を借用したビュー'],
        ["fn f&lt;'a&gt;(x: &amp;'a str) -&gt; &amp;'a str", 'ライフタイム: 戻り値は入力と同じだけ生きる']
      ]
    },
    {
      h: '型、enum、match',
      rows: [
        ['struct P { x: i32 }', '名前付きフィールドを持つレコード'],
        ['enum E { A, B(u32) }', 'いくつかのバリアントのどれか 1 つ。各バリアントは自分のデータを持つ'],
        ['match v { .. }', 'パターンで分岐。すべてのケースを網羅する'],
        ['if let Some(x) = opt', '1 つのパターンだけ扱い、残りは無視'],
        ['Option&lt;T&gt;', 'Some(T) か None: Rust に null はない'],
        ['#[derive(Debug, Clone, PartialEq)]', 'よく使うトレイトの実装を生成']
      ]
    },
    {
      h: 'エラー',
      rows: [
        ['Result&lt;T, E&gt;', '成功なら Ok(T)、失敗なら Err(E)'],
        ['expr?', 'Err ならすぐ関数から返し、Ok なら値を取り出す'],
        ['unwrap_or(d) / unwrap_or_default()', '失敗する代わりにフォールバックを使う'],
        ['map_err(f) / ok_or(e)', 'エラー型を変える / Option を Result にする'],
        ['expect("why")', 'メッセージ付きでパニック: 失敗がバグであるときだけ'],
        ['panic!', '回復不能: 現在のスレッドを止める']
      ]
    },
    {
      h: 'トレイトとジェネリクス',
      rows: [
        ['trait T { fn f(&amp;self); }', '型が提供できるメソッドの契約'],
        ['impl T for MyType', '型にトレイトを実装する'],
        ['fn g&lt;X: T&gt;(x: X)', 'トレイト境界付きのジェネリクス: 静的ディスパッチ'],
        ['fn g(x: impl T)', '同じことの省略形'],
        ['Box&lt;dyn T&gt;', 'トレイトオブジェクト: 型を混ぜられる、動的ディスパッチ'],
        ['Display, Debug, From, Iterator', '自分の型を差し込める標準トレイト']
      ]
    },
    {
      h: 'コレクション、イテレーター、共有',
      rows: [
        ['Vec&lt;T&gt; · HashMap&lt;K, V&gt;', '伸び縮みする配列 · キーと値のマップ（順序なし）'],
        ['iter() / iter_mut() / into_iter()', '借用 / その場で変更 / 所有権を取る'],
        ['map · filter · collect', '遅延評価のチェーン。消費されたときに動く'],
        ['*m.entry(k).or_insert(0) += 1', 'HashMap で数える'],
        ['Box · Rc · RefCell', 'ヒープ · 共有する所有者 · 実行時の借用チェック'],
        ['Arc&lt;Mutex&lt;T&gt;&gt;', 'スレッド間で安全にデータを共有・変更する']
      ]
    },
    {
      h: 'Cargo とツール',
      rows: [
        ['cargo new app', 'Cargo.toml と src/main.rs を持つプロジェクトを作る'],
        ['cargo build --release', '最適化したビルド（ベンチマークは必ずこれで）'],
        ['cargo test', 'ユニット、結合、ドキュメントのテスト'],
        ['cargo fmt · cargo clippy', 'コードを整形 · リンターを実行'],
        ['dep = "1.2"', 'キャレット範囲: >=1.2.0, &lt;2.0.0'],
        ['Cargo.lock', '正確なバージョン。アプリケーションではコミットする']
      ]
    }
  ],
  project: {
    title: 'お茶屋さんの注文台帳',
    intro: '架空のお茶屋さんのために、小さなコマンドラインの台帳を作ります。注文の行を解析し、不正な行はパニックせずに拒否し、支払い済みの注文をお茶ごとに合計します。所有権、enum、Result、トレイト、イテレーターと、このトラックの主要なアイデアをすべて使います。',
    steps: [
      '<b>行を解析する。</b> <code>parse_line</code> を実装します。カンマで分け、フィールドが 4 つあることを確かめ、数値と状態を解析します。問題ごとに正しい <code>LineError</code> のバリアントを、<code>?</code> と <code>map_err</code> を使って返します。',
      '<b>状態をモデル化する。</b> "paid"、"pending"、"cancelled" を match で <code>Status</code> に対応させます。それ以外は <code>LineError::Status</code> です。',
      '<b>支払い済みの注文を合計する。</b> イテレーターの filter と HashMap の entry API で <code>totals</code> を実装します。注文は借用し、クローンしません。',
      '<b>トレイトを追加する。</b> <code>trait Priced { fn yen(&amp;self) -&gt; u32; }</code> を書き、<code>Order</code> に実装し（グラム数 × グラム単価）、<code>totals</code> で使います。',
      '<b>テストする。</b> 正しい行、各種の不正な行、合計について <code>#[test]</code> 関数を追加し、<code>cargo test</code> を実行します。',
      '<b>CI を通す。</b> <code>cargo fmt</code> と <code>cargo clippy -- -D warnings</code> を、両方きれいになるまで実行します。'
    ],
    starter: RS_STARTER.code,
    lang: 'rust',
    done: [
      'parse_line("sencha,100,12,paid") が grams 100、Status::Paid の Ok を返す',
      'parse_line("hojicha,x,10,paid") が Err(LineError::Number(..)) を返し、何もパニックしない',
      'totals が sencha 1800 を返し、pending の matcha を含めない',
      'cargo test が 4 個以上のテストで通る',
      'cargo clippy -- -D warnings がきれいで、入力データに unwrap() を使っていない'
    ],
    stretch: [
      'コマンドラインで指定したファイルから注文を読み（std::env::args、std::fs::read_to_string）、main が Result を返すようにする。',
      'BTreeMap を使って、お茶の名前順に合計を出力する。',
      '大きな入力を塊に分けて複数のスレッドで解析し、合計をまとめる。',
      'Order に Display を実装し、"sencha 100 g · ¥1200 · paid" のように出力する。'
    ]
  }
};
