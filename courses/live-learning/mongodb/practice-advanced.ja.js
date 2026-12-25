/* MongoDB track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'aggregation': {
    quiz: [
      { q: '支払い済みの注文6件に、品目が合計9つあります。$unwind ステージから出るドキュメントは何件ですか?', o: ['6', '8', '9', '4'], a: 2,
        why: '<b>$unwind</b> は配列の要素ごとに1件のドキュメントを出します。9品目 → 9件です。' },
      { q: 'ジャンル別の売上を計算するステージはどれですか?', o: ['$group with _id: \'$items.genre\' and $sum', 'ジャンルで絞る $match', 'revenue フィールドを持つ $project', 'ジャンルで並べる $sort'], a: 0,
        why: '<b>$group</b> は _id でドキュメントをまとめ、グループごとに $sum などのアキュムレータを実行します。' },
      { q: 'なぜ $match をパイプラインの先頭に置くのですか?', o: ['$match は後ろに置けないから', '出力を並べ替えるから', '配列をドキュメントに変えるから', '早い段階でデータを減らし、インデックスを使えるから'], a: 3,
        why: '後ろのステージはすべて少ないドキュメントで動き、インデックスを使えるのは先頭の <b>$match</b> だけです。' },
      { q: '数百万件に対する $group が 100 MB を超えるメモリを必要とします。MongoDB 6.0 以降では既定でどうなりますか?', o: ['サーバーが落ちる', 'ディスクの一時ファイルに書き出すことがある', '結果が黙って 100 MB で切られる', 'COLLSCAN に切り替わる'], a: 1,
        why: '6.0 以降は <b>allowDiskUseByDefault</b> が有効なので、ブロッキングするステージは失敗せずに一時ファイルを書けます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> 経理が、2026年の月ごとの支払い済み注文数と売上合計を、新しい月から順に求めています。パイプラインを書いてください(注文には createdAt と、qty と price を持つ items があります)。',
      hint: 'まず年とステータスで $match し、$map の $sum か $unwind の後で注文ごとの合計を計算し、月で $group します。',
      solution: 'db.orders.aggregate([\n  { $match: { status: \'paid\',\n      createdAt: { $gte: new Date(\'2026-01-01\'), $lt: new Date(\'2027-01-01\') } } },\n  { $unwind: \'$items\' },\n  { $group: {\n      _id: { order: \'$_id\', month: { $month: \'$createdAt\' } },\n      total: { $sum: { $multiply: [\'$items.qty\', \'$items.price\'] } } } },\n  { $group: { _id: \'$_id.month\', orders: { $sum: 1 }, revenue: { $sum: \'$total\' } } },\n  { $sort: { _id: -1 } }\n])',
      lang: 'javascript'
    }
  },
  'transactions': {
    quiz: [
      { q: '1つの本のドキュメントの2つのフィールドを、1回の updateOne で更新します。トランザクションは必要ですか?', o: ['はい、2つのフィールドなら常に', 'シャードクラスターのときだけ', 'いいえ: 1つのドキュメントへの書き込みはアトミック', 'w: \'majority\' のときだけ'], a: 2,
        why: 'MongoDB は入れ子のフィールドも含めて<b>1ドキュメントのアトミック性</b>を保証します。トランザクションは複数のドキュメントのためのものです。' },
      { q: '在庫は1で、条件付きの更新には stock ≥ 2 が必要です。注文は同じトランザクションの中ですでに挿入されています。例外の後、最終的な状態は?', o: ['注文あり、在庫1', '新しい注文なし、在庫1', '注文あり、在庫 -1', '新しい注文なし、在庫0'], a: 1,
        why: '例外によって withTransaction は<b>中止</b>されます。挿入は取り消され、在庫は一度も変わっていません。' },
      { q: '複数ドキュメントのトランザクションを動かすのに、MongoDB は何を必要としますか?', o: ['レプリカセットかシャードクラスター', '単体のサーバー', 'Mongoose', '$jsonSchema バリデーター'], a: 0,
        why: 'トランザクションはレプリケーションの仕組みに依存するので、<b>レプリカセット</b>(1ノードでも可)かシャードクラスターが必要です。' },
      { q: 'なぜレッスンでは更新に { stock: { $gte: 2 } } の条件を付けたのですか?', o: ['クエリを速くするため', '$inc は自分ではゼロ未満にならないから', 'トランザクションは数値のフィルターを必須とするから', '冊数が足りるときだけ更新が一致し、足りなければコードが中止できるように'], a: 3,
        why: '$inc は平気でマイナスになります。<b>フィルターの条件</b>によって、確認と変更が1つのアトミックな操作になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> points コレクションの2つのドキュメントで、口座 A から口座 B へ300ポイントを移します。ポイントが消えたり二重になったりしてはいけません。A は0未満になってはいけません。',
      hint: 'withTransaction を使うセッションを作り、引き落としに $gte の条件を付け、何も変わらなければ例外を投げます。',
      solution: 'const session = client.startSession()\ntry {\n  await session.withTransaction(async () => {\n    const r = await points.updateOne(\n      { _id: \'A\', balance: { $gte: 300 } },\n      { $inc: { balance: -300 } }, { session })\n    if (r.modifiedCount === 0) throw new Error(\'not enough points\')\n    await points.updateOne({ _id: \'B\' },\n      { $inc: { balance: 300 } }, { session })\n  })\n} finally {\n  await session.endSession()\n}',
      lang: 'javascript'
    }
  },
  'schema-patterns': {
    quiz: [
      { q: 'センサーは1分に1回計測します。1時間ごとのバケットなら、センサー1台・1日あたり何件のドキュメントですか?', o: ['1,440', '60', '24', '1'], a: 2,
        why: '1,440件 ÷ 1バケット60件 = <b>24</b>件のバケットドキュメントです。' },
      { q: '5,000冊のうち2冊は「一緒に買われた」ID が3,000件あり、残りは約20件です。合うパターンは?', o: ['外れ値: 配列に上限を設け、まれな本に目印を付け、残りは別に置く', 'すべての本をバケットにする', '計算済み: 件数だけを保存する', 'すべての本を1つのドキュメントに入れる'], a: 0,
        why: '<b>外れ値</b>パターンは、よくあるケースをシンプルに保ち、まれな巨大ケースを別に扱います。' },
      { q: '平均評価は1日8,000回表示され、レビューは12,000件あります。計算済みパターンでは何を保存しますか?', o: ['すべてのレビューを本の中に', 'ratingSum と ratingCount。新しいレビューごとに $inc で更新', '各レビューに平均のコピー', '何も保存しない: 表示のたびに $avg で計算'], a: 1,
        why: '平均のもとになる値を保存し、表示のたびに12,000件を読むのではなく<b>書き込み時</b>(1日300回)に更新します。' },
      { q: '計算済みパターンの主なリスクは何ですか?', o: ['ドキュメントが際限なく大きくなる', 'シャーディングが必要になる', 'インデックスが無効になる', 'どこかの書き込み経路が更新を忘れると、保存した値がずれる'], a: 3,
        why: 'すべての書き込み経路で計算済みの値をそろえる必要があります。できれば同じアトミックな更新の中で行い、修復ジョブを保険にします。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> Kumo Books は本ごとのページ閲覧を記録します。本 b1 の1時間ごとのバケット(2026-06-01 の14時)に閲覧を1件追加し、1,000件に達したら新しいバケットを始める更新を書いてください。',
      hint: '本、日、時、上限未満の件数で絞り込み、閲覧を $push し、件数を $inc し、upsert を使います。',
      solution: 'db.views.updateOne(\n  { bookId: \'b1\', day: \'2026-06-01\', hour: 14, n: { $lt: 1000 } },\n  { $push: { v: { at: new Date(), user: \'c7\' } }, $inc: { n: 1 } },\n  { upsert: true }\n)\n// index: { bookId: 1, day: 1, hour: 1 }',
      lang: 'javascript'
    }
  },
  'replication-sharding': {
    quiz: [
      { q: '3ノードのレプリカセットで w: \'majority\' を使います。アプリに ok が返る前に、何台が書き込みを持つ必要がありますか?', o: ['1', '2', '3', 'シャードキーによる'], a: 1,
        why: '投票メンバー3台の過半数は<b>2</b>です。' },
      { q: 'プライマリが落ちました。次に何が起きますか?', o: ['すべての書き込みが失われる', '管理者が手動でノードを昇格させる', '残りのメンバーが新しいプライマリを選び、ドライバーが書き込みを再試行する', 'セカンダリが同時に読み書き可能になる'], a: 2,
        why: 'レプリカセットは選挙によって<b>自動で</b>フェイルオーバーし、再試行可能な書き込みが短い空白を埋めます。' },
      { q: 'orders は { customerId: \'hashed\' } でシャーディングされています。1つのシャードだけに届くクエリはどれですか?', o: ['find({ customerId: 42 })', 'find({ status: \'paid\' })', 'find({}).sort({ createdAt: -1 })', 'countDocuments({})'], a: 0,
        why: '<b>シャードキー</b>を含むクエリだけが1つのシャードに振り分けられます。ほかはスキャッター・ギャザーです。' },
      { q: 'なぜ { createdAt: 1 } は orders のシャードキーとしてよくないのですか?', o: ['日付はシャードキーにできないから', '値の種類が少なすぎるから', 'トランザクションが必須になるから', '新しい挿入が常に最後のチャンクに行き、1つのホットシャードができるから'], a: 3,
        why: '増えるだけのキーは、すべての挿入を同じチャンクに送ります。ハッシュ化するか、よく分散するフィールドと組み合わせます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> Kumo Books の events コレクションには毎秒5,000件の書き込みがあり、必ず tenantId を持ち、たいてい tenantId と時刻で検索されます。シャードキーを選んでコマンドを書き、どのクエリがスキャッターになるか答えてください。',
      hint: 'よく使うクエリにある分散しやすいフィールドと時刻のフィールドを組み合わせ、書き込みを分散させつつクエリをターゲットにします。',
      solution: 'sh.enableSharding(\'kumo\')  // optional on recent versions\nsh.shardCollection(\'kumo.events\', { tenantId: 1, at: 1 })\ndb.events.find({ tenantId: \'t9\', at: { $gte: since } })  // targeted\ndb.events.find({ type: \'login\' })  // scatter-gather: no tenantId',
      lang: 'javascript'
    }
  }
});
