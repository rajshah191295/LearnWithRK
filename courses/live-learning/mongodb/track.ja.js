/* MongoDB track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'モデルと CRUD',
      rows: [
        ['ドキュメント / コレクション', 'BSON のレコード(最大16 MB)/ ドキュメントの集まり。決まった列はない'],
        ['_id', 'すべてのドキュメントの一意キー。指定しなければ ObjectId'],
        ['insertOne / insertMany', 'ドキュメントを追加する。応答に新しい ID の一覧'],
        ['find(filter, projection)', '読み取り。カーソルを返す。findOne は1件を返す'],
        ['updateOne / updateMany', '$set、$inc、$push、$unset でフィールドを変える。upsert: true なら一致なしで挿入'],
        ['deleteOne / deleteMany', '一致したものを削除する。先に find でフィルターを確かめる']
      ]
    },
    {
      h: 'クエリ',
      rows: [
        ['$eq $ne $gt $gte $lt $lte', '値を比べる'],
        ['$in / $nin', '値がリストにある / ない'],
        ['$and $or $nor $not', '条件を組み合わせる。1つのフィルターの2つのフィールド = AND'],
        ['$exists / $type', 'フィールドがある / BSON 型である'],
        ['$all $elemMatch $size', '配列の条件。普通の値はどれか1つの要素に一致'],
        ['.sort() .skip() .limit()', '並べ替えとページ分け。サーバーは sort → skip → limit の順に処理']
      ]
    },
    {
      h: 'モデリング',
      rows: [
        ['埋め込み', '一緒に読む、少ない、親に属する(注文の品目)'],
        ['参照', '多い、際限がない、または共有される(レビュー、著者)。$lookup で結合'],
        ['拡張参照', 'ID と、一覧に出す少しのフィールドを持つ'],
        ['バケット', '多数の小さな項目を時間や件数ごとにまとめる'],
        ['外れ値', 'よくあるケースに合わせて設計し、まれな巨大ケースに目印を付ける'],
        ['計算済み', '合計や件数を保存し、書き込み時に更新する']
      ]
    },
    {
      h: 'インデックスとパフォーマンス',
      rows: [
        ['createIndex({ a: 1, b: -1 })', '複合インデックス。プレフィックス { a } にも使える'],
        ['ESR', 'キーの順: 等価、次に並べ替え、最後に範囲'],
        ['explain(\'executionStats\')', 'COLLSCAN か IXSCAN か、調べたキー/ドキュメント数と nReturned'],
        ['SORT ステージ', 'メモリ上の並べ替え。インデックスの順が違うサイン'],
        ['プロファイラー / slowms', '遅い操作を system.profile に記録する'],
        ['コスト', 'インデックスはどれも書き込みを遅くし RAM を使う。使わないものは削除']
      ]
    },
    {
      h: '集計とトランザクション',
      rows: [
        ['$match → $unwind → $group', '早めに絞り込み、要素ごとに1ドキュメント、アキュムレータで集計'],
        ['$sort $limit $project', '並べ替え、切り出し、形を整える'],
        ['$lookup / $merge', '別のコレクションを結合 / 結果をコレクションに書き込む'],
        ['1ドキュメントのアトミック性', '1回の updateOne は入れ子のフィールドも含めて、すべて成功かすべて取り消し'],
        ['withTransaction', '複数のドキュメントをすべて成功かすべて取り消しに。レプリカセットが必要'],
        ['w: \'majority\'', 'レプリカセットの過半数が書き込みを持ってから応答する']
      ]
    },
    {
      h: '運用と Atlas',
      rows: [
        ['レプリカセット', 'プライマリとセカンダリ。選挙による自動フェイルオーバー'],
        ['シャードキー', 'シャードを決める。カーディナリティが高く、均等に分散し、よく使うクエリに含まれる'],
        ['RPO / RTO', '失ってよいデータ / 止まっていてよい時間'],
        ['ポイントインタイム復元', 'スナップショット + oplog で選んだ秒まで。まず新しいクラスターに復元'],
        ['ネットワークアクセス', 'アプリサーバーだけを許可。本番で 0.0.0.0/0 は決して使わない'],
        ['MONGODB_URI', 'パスワードを含む接続文字列。git ではなくシークレットに置く']
      ]
    }
  ],
  project: {
    title: 'Kumo Books のデータ層',
    intro: '小さなオンライン書店の MongoDB 側を作ります。バリデーション付きのコレクション、適切なインデックス、実際のクエリ、売上レポートです。どのクエリも信じ込まずに explain() で証明します。',
    steps: [
      '<b>データベースを用意する。</b> 無料の Atlas クラスターかローカルの MongoDB を使い、mongosh か Node.js ドライバーで接続して、スターターを実行します。',
      '<b>モデル。</b> books(stock、tags、ratingSum、ratingCount を持つ)、orders(品目を埋め込む)、reviews(bookId を持つ別コレクション)。',
      '<b>検証。</b> books に $jsonSchema バリデーターを付けます。title は必須、price ≥ 0、genre はリストから。不正な挿入が失敗することを示します。',
      '<b>データ投入。</b> ループで本を20冊以上、注文を5,000件以上入れ、遅いプランが見えるようにします。',
      '<b>クエリ。</b> ショップの一覧(射影、並べ替え、件数制限)、$in のジャンルフィルター、1人の顧客の注文履歴を書きます。',
      '<b>インデックス。</b> 各クエリで explain(\'executionStats\') を実行し、ESR の順にインデックスを加え、調べたドキュメント数の前後を記録します。',
      '<b>安全な書き込み。</b> トランザクションで注文します。注文を挿入し、条件付きで在庫を減らします。在庫が足りないと中止されることを示します。',
      '<b>レポート。</b> 支払い済みの注文について、ジャンル別売上の上位3件を出す集計を書きます。'
    ],
    starter: [
      '// Kumo Books starter · run with: node starter.js',
      '// needs: npm install mongodb · MONGODB_URI in the environment',
      'const { MongoClient } = require(\'mongodb\')',
      '',
      'async function main() {',
      '  const client = new MongoClient(process.env.MONGODB_URI)',
      '  await client.connect()',
      '  const db = client.db(\'kumo\')',
      '  await db.collection(\'books\').insertMany([',
      '    { title: \'Tea at Dawn\', genre: \'essay\', price: 1200, stock: 5, tags: [\'japan\', \'food\'] },',
      '    { title: \'Rust & Rain\', genre: \'sf\', price: 2400, stock: 0, tags: [\'robots\'] },',
      '    { title: \'Paper Moons\', genre: \'manga\', price: 800, stock: 3, tags: [\'japan\', \'teen\'] }',
      '  ])',
      '  // TODO: validator, more books, 5,000 orders, indexes, queries, report',
      '  const n = await db.collection(\'books\').countDocuments()',
      '  console.log(\'books:\', n)',
      '  await client.close()',
      '}',
      'main().catch(console.error)'
    ].join('\n'),
    lang: 'javascript',
    done: [
      'バリデーターに違反する挿入がエラーで拒否される',
      '主要なクエリがすべて explain() で IXSCAN を示し、調べたドキュメント数が nReturned に近い',
      '注文のトランザクションが、在庫が足りればコミットし、足りなければ中止される(注文なし、在庫は変わらない)',
      '売上レポートが上位3ジャンルを正しい合計で返す',
      'モデルのどの配列も上限なしには伸びない'
    ],
    stretch: [
      '同じルールで books の Mongoose モデルを作り、そのエラーをデータベースのバリデーターと比べる。',
      'レビューの追加時に、同じトランザクションで ratingSum と ratingCount を更新する。',
      'mongodump でバックアップを取り、テスト用のコピーでコレクションを消し、復元にかかる時間(あなたの RTO)を計る。'
    ]
  }
};
