/* MongoDB track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'docs-vs-tables': {
    quiz: [
      { q: 'レッスンでは、Aiko さんのデータは SQL の3つのテーブルで4行でした。MongoDB では何件のドキュメントですか?', o: ['3件、テーブルごとに1件', '4件、行ごとに1件', '1件、住所の埋め込みと電話番号の配列を含む', '2件、顧客と電話番号の別ドキュメント'], a: 2,
        why: '住所は埋め込みオブジェクト、2つの電話番号は配列になるので、顧客全体が1回で読める<b>1つのドキュメント</b>です。' },
      { q: '_id なしでドキュメントを挿入しました。どうなりますか?', o: ['MongoDB が一意の ObjectId を _id として付ける', '挿入が失敗する: _id は必須', 'キーのないドキュメントとして保存される', 'MongoDB が最初のフィールドをキーにする'], a: 0,
        why: 'どのドキュメントにも一意の <b>_id</b> が必要です。省くと、ドライバーかサーバーが <b>ObjectId</b> を付けます。' },
      { q: 'Ben さんのドキュメントには、Aiko さんにはない newsletter フィールドがあります。これは何を示していますか?', o: ['MongoDB が拒否するデータエラー', '1つのコレクションのドキュメントが違うフィールドを持ってよい', 'Ben さんは別のコレクションに入れるべき', 'newsletter フィールドは保存時に無視される'], a: 1,
        why: 'コレクションは列の一覧を強制しません。スキーマは<b>柔軟</b>で、ルールは後からバリデーションで加えられます。' },
      { q: 'SQL と MongoDB の対応でいちばん近いのはどれですか?', o: ['データベース → コレクション', '列 → ドキュメント', 'JOIN → インデックス', '行 → ドキュメント'], a: 3,
        why: '<b>行</b>は<b>ドキュメント</b>、テーブルはコレクション、列はフィールドに対応します。JOIN はたいてい埋め込みか $lookup になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> Kumo Books は SQL で、各注文を orders の1行と order_items の3行で保存しています。その注文を1つのドキュメントにする mongosh の insertOne() を書いてください。顧客名、日付、{ title, qty, price } の items 配列を含めます。',
      hint: '品目はいつも注文と一緒に読まれ、数も少ないので、小さなオブジェクトの配列として埋め込みます。',
      solution: 'db.orders.insertOne({\n  customer: \'Aiko Mori\',\n  orderedAt: new Date(\'2026-05-01\'),\n  items: [\n    { title: \'Tea at Dawn\', qty: 1, price: 1200 },\n    { title: \'Kite Song\', qty: 2, price: 900 },\n    { title: \'Paper Moons\', qty: 1, price: 800 }\n  ]\n})\ndb.orders.findOne({ customer: \'Aiko Mori\' })',
      lang: 'javascript'
    }
  },
  'crud': {
    quiz: [
      { q: 'updateMany({}, { $inc: { stock: 2 } }) の後、Tea at Dawn は7と表示されます。前の在庫はいくつでしたか?', o: ['2', '5', '7', '9'], a: 1,
        why: '<b>$inc</b> はサーバー上で現在の値に足します。5 + 2 = 7 です。' },
      { q: 'updateOne({ title: \'Kite Song\' }, { $set: {…} }, { upsert: true }) が何にも一致しません。どうなりますか?', o: ['何も起きない。matchedCount は0', 'エラーが投げられる', 'すべてのドキュメントに $set のフィールドが入る', '新しいドキュメントが挿入される'], a: 3,
        why: '<b>upsert: true</b> では、一致なしは挿入を意味します。新しいドキュメントはフィルターと更新から作られます。' },
      { q: '在庫を読んでアプリで足して書き戻すのではなく、なぜ $inc を使うのですか?', o: ['$inc はサーバー上で1回で実行されるので、2人の店員が互いに上書きできない', '数値を変える方法は $inc しかない', '在庫を読むことは許されていない', '$inc はインデックスも作る'], a: 0,
        why: 'アプリでの読み取り・変更・書き込みには競合があり、2人の書き手のどちらかの更新が失われることがあります。<b>$inc</b> は1つのドキュメント上でアトミックです。' },
      { q: 'mongosh で updateOne({ title: \'Paper Moons\' }, { price: 1600 }) は何をしますか?', o: ['価格を設定し、ほかのフィールドを残す', 'ドキュメントを { price: 1600 } に置き換える', '失敗する。更新には $set などの演算子が必要', '新しいドキュメントを挿入する'], a: 2,
        why: 'updateOne には<b>更新演算子</b>が必要です。ドキュメント全体を置き換えたいなら、意図して <b>replaceOne()</b> を呼びます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> Paper Moons が10冊入荷し、価格が1500に下がります。両方を行う更新を1つ書き、次に在庫0の本をすべて消す削除を書いてください。',
      hint: '1つの updateOne に2つの演算子を並べて書けます。deleteMany は find と同じようにフィルターを受け取ります。',
      solution: 'db.books.updateOne(\n  { title: \'Paper Moons\' },\n  { $inc: { stock: 10 }, $set: { price: 1500 } }\n)\n// check the filter first!\ndb.books.find({ stock: 0 })\ndb.books.deleteMany({ stock: 0 })',
      lang: 'javascript'
    }
  },
  'query-operators': {
    quiz: [
      { q: '{ $or: [ { price: { $lt: 800 } }, { rating: { $gte: 4.7 } } ] } に一致する本はどれですか?', o: ['Night Market だけ', 'Rust & Rain と Night Market', 'Paper Moons、Rust & Rain、Night Market', 'マンガの本すべて'], a: 1,
        why: 'Night Market は700(< 800)、Rust &amp; Rain は評価4.7です。Paper Moons はちょうど800で、<b>$lt</b> は「未満」です。' },
      { q: '配列フィールドに対して { tags: \'japan\' } は何に一致しますか?', o: ['tags がちょうど [\'japan\'] のドキュメントだけ', '何にも一致しない。配列には $in が必要', 'tags のどれかの要素が \'japan\' のドキュメント', 'japan が最初のタグのドキュメント'], a: 2,
        why: '配列フィールドへの等価条件は、<b>どれか1つの要素</b>が等しければ一致します。別の意味にしたいときは $size や配列全体の一致を使います。' },
      { q: '{ genre: \'sf\', price: { $lt: 2000 } } には2つの条件があります。どう組み合わされますか?', o: ['AND: 両方が真', 'OR: どちらかが真', '2つ目が1つ目を置き換える', '1つ目の条件だけが使われる'], a: 0,
        why: '1つのフィルターの複数のフィールドは<b>暗黙の AND</b> です。「どちらか」と言うには $or が必要です。' },
      { q: 'まだ評価フィールドがない本を探します。どのフィルターですか?', o: ['{ rating: 0 }', '{ rating: { $ne: 4.2 } }', '{ rating: { $size: 0 } }', '{ rating: { $exists: false } }'], a: 3,
        why: '<b>$exists: false</b> はそのフィールドがないドキュメントに一致します。{ rating: null } もフィールドがないものを見つけますが、null が保存されたものにも一致します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> お客様が、700〜1200(両端を含む)で「food」のタグが付いたマンガかエッセイを探しています。レッスンの6冊に対する find() を書いてください。何冊一致しますか?',
      hint: 'ジャンルには $in、価格には $gte と $lte を1つのオブジェクトにまとめ、タグは普通の値と同じように一致させます。',
      solution: 'db.books.find({\n  genre: { $in: [\'manga\', \'essay\'] },\n  price: { $gte: 700, $lte: 1200 },\n  tags: \'food\'\n})\n// 2 books: Tea at Dawn (1200) and Night Market (700)',
      lang: 'javascript'
    }
  },
  'projection': {
    quiz: [
      { q: 'find({}, { title: 1, price: 1 }) は title と price のほかに何を返しますか?', o: ['ほかには何も返さない', '_id(_id: 0 を付けない限り)', 'ほかのすべてのフィールドも', '最初のフィールドだけ'], a: 1,
        why: '射影では _id が既定で含まれます。外すには <b>_id: 0</b> と書きます。' },
      { q: 'エラーになる射影はどれですか?', o: ['{ title: 1, price: 1 }', '{ description: 0, reviews: 0 }', '{ title: 1, stock: 0 }', '{ title: 1, _id: 0 }'], a: 2,
        why: '1つの射影で、含める(1)と除外する(0)は混ぜられません。例外は <b>_id</b> だけです。' },
      { q: '6冊を価格の高い順に並べたとき、.skip(3).limit(3) は何を返しますか?', o: ['Kite Song, Paper Moons, Night Market', 'Rust & Rain, Deep Harbor, Tea at Dawn', 'Tea at Dawn, Kite Song, Paper Moons', 'Night Market だけ'], a: 0,
        why: '並べると 2400、1900、1200 | 900、800、700。3件飛ばすと <b>Kite Song、Paper Moons、Night Market</b> が残ります。' },
      { q: '大きなコレクションで skip(50000).limit(20) が遅いのはなぜですか?', o: ['limit() が sort より先に適用されるから', 'サーバーが飛ばす50,000件もたどる必要があるから', 'skip() がインデックスを無効にするから', 'カーソルがすべてのドキュメントをアプリにダウンロードするから'], a: 1,
        why: 'skip は飛ばすものも走査します。<b>範囲ページング</b>(最後に見た並べ替えキーで絞り込む)なら、そのページへ直接飛べます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> 「お手ごろな本」の欄に、いちばん安い2冊を書名と価格だけ(_id なし)で出します。そのクエリと、最後の価格800の後に続く次の2冊を範囲ページングで取るクエリを書いてください。',
      hint: '1で昇順に並べます。次のページは skip ではなく、最後に見た価格より大きい price で絞り込みます。',
      solution: 'const slim = { title: 1, price: 1, _id: 0 }\ndb.books.find({}, slim).sort({ price: 1 }).limit(2)\n// → Night Market 700, Paper Moons 800\ndb.books.find({ price: { $gt: 800 } }, slim)\n  .sort({ price: 1 }).limit(2)\n// → Kite Song 900, Tea at Dawn 1200',
      lang: 'javascript'
    }
  }
});
