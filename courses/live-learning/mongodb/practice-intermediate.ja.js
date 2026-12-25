/* MongoDB track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'embed-vs-reference': {
    quiz: [
      { q: '注文の品目は少なく、いつも注文と一緒に表示され、注文に属します。最適なモデルは?', o: ['orderId を持つ別の items コレクション', '注文の中に配列として埋め込む', '顧客ごとに1つのコレクション', 'JSON 文字列として保存する'], a: 1,
        why: '1対少数で、一緒に読まれ、親に属する: <b>埋め込み</b>です。注文ページは1回の読み取りになり、注文にはその時に払った価格が残ります。' },
      { q: 'ベストセラーには約400バイトのレビューが12,000件あります。本に埋め込まないのはなぜですか?', o: ['MongoDB はオブジェクトの配列を保存できないから', 'レビューは必ず SQL に置くものだから', '配列にはインデックスを作れないから', '配列が際限なく伸び、ドキュメント上限の16 MB に近づくから'], a: 3,
        why: '12,000 × 400 B = <b>4.8 MB</b>で、まだ増えています。際限のない子データは、<b>bookId</b> で参照する別コレクションに置きます。' },
      { q: '1人の著者が40冊で共有され、著者の紹介文が変わります。紹介文を各冊にコピーしていると何が問題ですか?', o: ['40件のドキュメントを更新する必要があり、コピー同士がずれることがある', '本は100文字より長い文字列を持てない', 'MongoDB は重複した値を禁止している', 'まったく問題はない'], a: 0,
        why: '変わる共有データは<b>参照</b>にするのがよいです。一覧に必要な、変わらないフィールドだけをコピーします(拡張参照)。' },
      { q: '参照先のコレクションを読み取り時に結合するステージはどれですか?', o: ['$unwind', '$group', '$lookup', '$merge'], a: 2,
        why: '集計パイプラインの <b>$lookup</b> は、別のコレクションから一致するドキュメントを取り込みます。左外部結合のようなものです。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> Kumo Books にほしい物リストを加えます。各顧客は最大20冊の本の ID を持ち、リストのページには書名と価格を出します。ドキュメントを設計し、書名付きで顧客のリストを表示する集計を1つ書いてください。',
      hint: '20件で上限のあるリストは顧客に埋め込めます。本の詳細は books にあるので、配列に対して $lookup で結合します。',
      solution: 'db.customers.updateOne(\n  { _id: \'c7\' },\n  { $addToSet: { wishlist: \'b1\' } }\n)\ndb.customers.aggregate([\n  { $match: { _id: \'c7\' } },\n  { $lookup: { from: \'books\', localField: \'wishlist\',\n      foreignField: \'_id\', as: \'wished\' } },\n  { $project: { \'wished.title\': 1, \'wished.price\': 1 } }\n])',
      lang: 'javascript'
    }
  },
  'indexes-explain': {
    quiz: [
      { q: 'explain() が COLLSCAN、totalDocsExamined 50,000、nReturned 25 を示しています。どういう意味ですか?', o: ['クエリがインデックスをうまく使えていない', '25件を返すためにサーバーがすべてのドキュメントを読んだ', '結果がキャッシュされていた', '50,000件のドキュメントが返された'], a: 1,
        why: '<b>COLLSCAN</b> はコレクション全体を読みます。返した1件あたり2,000件を調べる比率なら、インデックスが必要です。' },
      { q: 'createIndex({ customerId: 1 }) の後、{ customerId: 42 } の explain() はどう見えるべきですか?', o: ['IXSCAN で、約25個のキーと25件のドキュメントを調べる', 'COLLSCAN で、25件のドキュメントを調べる', 'SORT の後に COLLSCAN', 'IXSCAN で、50,000個のキーを調べる'], a: 0,
        why: 'インデックスはキー42へ飛びます。<b>keysExamined ≈ totalDocsExamined ≈ nReturned</b> が健全な形です。' },
      { q: 'クエリ: { customerId: 42, total: { $gt: 5000 } } を createdAt -1 で並べる。ESR に従うインデックスはどれですか?', o: ['{ total: 1, createdAt: -1, customerId: 1 }', '{ customerId: 1, total: 1, createdAt: -1 }', '{ customerId: 1, createdAt: -1, total: 1 }', '{ createdAt: -1 }'], a: 2,
        why: '<b>E</b>(等価: customerId)、次に <b>S</b>(並べ替え: createdAt)、最後に <b>R</b>(範囲: total)。範囲を並べ替えより前にすると、メモリ上の SORT が戻ってきます。' },
      { q: '{ customerId: 1 } と { customerId: 1, createdAt: -1, total: 1 } があります。正しいのはどれですか?', o: ['どちらも別々のクエリに必要', 'customerId だけのクエリも複合インデックスを使えるので、単一のほうは不要', '複合インデックスは customerId だけの検索には使えない', 'インデックスが多いほど書き込みは必ず速くなる'], a: 1,
        why: '複合インデックスはその<b>プレフィックス</b>にも使えます。不要なインデックスを消せば RAM と書き込みの手間が減ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> 管理画面は db.orders.find({ status: \'paid\', createdAt: { $gte: monthStart } }).sort({ total: -1 }) を実行します。ESR に従って作るインデックスと、それが効いていることを示すコマンドを書いてください。',
      hint: 'status は等価、total は並べ替え、createdAt は範囲です。その後、調べたキーとドキュメントの数を nReturned と比べます。',
      solution: 'db.orders.createIndex({ status: 1, total: -1, createdAt: 1 })\nconst monthStart = new Date(\'2026-06-01\')\ndb.orders.find({ status: \'paid\', createdAt: { $gte: monthStart } })\n  .sort({ total: -1 })\n  .explain(\'executionStats\')\n// expect IXSCAN, no SORT stage, docsExamined close to nReturned',
      lang: 'javascript'
    }
  },
  'mongoose-schemas': {
    quiz: [
      { q: 'Book.create({ price: -5, genre: \'cookbook\' }) をレッスンのスキーマで実行します。どうなりますか?', o: ['既定値付きでドキュメントが保存される', '最初のエラーだけが報告される', 'MongoDB が重複キーエラーで拒否する', 'title、price、genre のエラーを持つ ValidationError。何も保存されない'], a: 3,
        why: 'Mongoose は送る<b>前に</b>検証し、失敗したパスをすべて <b>err.errors</b> に集めます。' },
      { q: '入力の price が \'900\'(文字列)です。何が保存されますか?', o: ['数値の900。Mongoose がスキーマの型にキャストする', '文字列の \'900\'', '何も保存されない: ValidationError', 'null'], a: 0,
        why: 'Mongoose はできる限り値をスキーマの型に<b>キャスト</b>します。\'abc\' なら CastError で失敗します。' },
      { q: 'なぜ Book.updateOne({ … }, { price: -10 }) でマイナスの価格が保存できてしまうのですか?', o: ['min は文字列にしか効かないから', 'updateOne はスキーマの型を完全に無視するから', 'runValidators: true を渡さない限り、更新のバリデーターは無効だから', 'マイナスの数は常に許されるから'], a: 2,
        why: 'バリデーターは既定で save/create のときに動きます。更新では <b>{ runValidators: true }</b> を渡すか、全体で設定します。' },
      { q: 'Python のスクリプトも books コレクションに書き込みます。そのデータを正しく保つのは何ですか?', o: ['Node アプリの Mongoose スキーマ', 'MongoDB のコレクションに付けた $jsonSchema バリデーター', 'timestamps オプション', '何も守れない'], a: 1,
        why: 'Mongoose が守るのは自分のアプリだけです。<b>コレクションのバリデーター</b>は、すべてのクライアントに対してサーバー上で動きます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> Kumo Books のレビュー用に Mongoose スキーマを書いてください。bookId(ObjectId、必須、ref \'Book\')、stars(1〜5、必須)、text(最大2,000文字)、timestamps 付き。さらに、フィールドのエラーをどう読むかも示してください。',
      hint: 'ref 付きの Schema.Types.ObjectId、数値には min/max、文字列には maxlength を使い、err.errors を捕まえます。',
      solution: 'const { Schema, model } = require(\'mongoose\')\nconst reviewSchema = new Schema({\n  bookId: { type: Schema.Types.ObjectId, ref: \'Book\', required: true },\n  stars: { type: Number, min: 1, max: 5, required: true },\n  text: { type: String, maxlength: 2000 }\n}, { timestamps: true })\nconst Review = model(\'Review\', reviewSchema)\ntry {\n  await Review.create({ stars: 9 })\n} catch (err) {\n  for (const [path, e] of Object.entries(err.errors)) console.log(path, e.message)\n}',
      lang: 'javascript'
    }
  }
});
