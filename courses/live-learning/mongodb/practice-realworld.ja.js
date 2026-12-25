/* MongoDB track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in realworld.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'slow-query-incident': {
    quiz: [
      { q: 'リリース後に p95 のアラートが鳴りました。最初の一手としてもっともよいのは?', o: ['すぐにクラスターのティアを上げる', '遅い操作を(プロファイラーやログで)見つけ、リリースと結びつける', 'インデックスをすべて削除して作り直す', 'データベースをロールバックする'], a: 1,
        why: 'まず<b>クエリ</b>を見つけます。ハードウェアを増やしても COLLSCAN はしばらく隠れるだけで、直りません。' },
      { q: 'explain() が COLLSCAN、調べたドキュメント1,200,000件、返したのは20件を示しています。find({ customerId: 42 }).sort({ createdAt: -1 }) に合うインデックスは?', o: ['{ createdAt: -1 }', '{ customerId: 1 }', '{ customerId: 1, createdAt: -1 }', '{ createdAt: -1, customerId: 1 }'], a: 2,
        why: 'まず等価、次に並べ替えのフィールド(ESR)です。インデックスが顧客42を見つけ、行がすでに新しい順に並んでいます。' },
      { q: 'リリース前にはなぜクエリが問題なく見えたのですか?', o: ['開発用データベースには注文が2,000件しかなく、そこでは COLLSCAN でも速かった', '本番ではインデックスが無効になっている', 'プロファイラーが本番を遅くする', 'デプロイ後にクエリが変わった'], a: 0,
        why: '悪いプランでも<b>小さなデータ</b>では速く感じます。重要なクエリは本番規模のデータで試し、explain() を確認します。' },
      { q: 'よいポストモーテムのアクションはどれですか?', o: ['クエリを書いた開発者を探す', 'アプリでの並べ替えを禁止する', '毎晩クラスターを再起動する', '新しいクエリの explain() 結果をコードレビューに加える'], a: 3,
        why: '非難しないポストモーテムは<b>プロセス</b>を直します。レビューの確認項目、アラート、現実的な負荷テストです。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> 管理画面の検索が db.orders.find({ status: \'shipped\', region: \'kanto\' }).sort({ shippedAt: -1 }).limit(50) を実行していて遅いです。原因を確かめ、直し、検証するコマンドを書いてください。',
      hint: 'まず explain。等価のフィールド2つ、次に並べ替えのフィールド。もう一度 explain して、調べた数と返した数を比べます。',
      solution: 'const q = { status: \'shipped\', region: \'kanto\' }\ndb.orders.find(q).sort({ shippedAt: -1 }).limit(50)\n  .explain(\'executionStats\')   // expect COLLSCAN or a SORT stage\ndb.orders.createIndex({ status: 1, region: 1, shippedAt: -1 })\ndb.orders.find(q).sort({ shippedAt: -1 }).limit(50)\n  .explain(\'executionStats\')   // IXSCAN, ~50 keys, no SORT',
      lang: 'javascript'
    }
  },
  'unbounded-arrays': {
    quiz: [
      { q: '閲覧1回で60バイト増え、本は1日に9,000回閲覧されます。ドキュメントは1日にどれだけ大きくなりますか?', o: ['54 KB', '5.4 MB', '0.54 MB', '9 MB'], a: 2,
        why: '60 × 9,000 = <b>540,000バイト</b>、1日約0.54 MB です。' },
      { q: '更新によってドキュメントが16 MB を超えるとき、何が起きますか?', o: ['MongoDB がエラーで更新を拒否する', 'MongoDB が自動でドキュメントを分割する', '配列のいちばん古い要素が捨てられる', 'ドキュメントが GridFS に移る'], a: 0,
        why: '16 MB は <b>BSON ドキュメントの厳格な上限</b>で、書き込みは失敗します。GridFS はファイル用で、大きくなるドキュメントのためのものではありません。' },
      { q: 'recent の最新50件だけを残す更新はどれですか?', o: ['{ $push: { recent: v }, $limit: 50 }', '{ $addToSet: { recent: v } }', '{ $set: { recent: [v] } }', '{ $push: { recent: { $each: [v], $slice: -50 } } }'], a: 3,
        why: '$push の中の <b>$slice: -50</b> は、追加した後で最後の50要素を残します。' },
      { q: '本のページには閲覧数しか出しません。最適なモデルは?', o: ['views 配列は残し、射影で外す', '$inc で増やす viewCount の数値。必要なら閲覧は別コレクションに', '本ごとに1つのコレクション', '閲覧を長い文字列として保存する'], a: 1,
        why: '数値には<b>上限</b>があります。生の閲覧記録を残すなら、別コレクション(または日ごとのバケット)に置きます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> Kumo Books の顧客ドキュメントには、際限なく伸びる loginHistory 配列があります。顧客には最新10件のログインだけを残し、古い記録を logins コレクションにコピーして配列を切り詰める一度きりの移行を書いてください。',
      hint: '新しいログインには $each と $slice 付きの $push を使います。移行は $unwind と $merge で行い、件数を確認してから、$push + $slice か $set と $slice で切り詰めます。',
      solution: 'db.customers.updateOne({ _id: \'c7\' },\n  { $push: { loginHistory: { $each: [{ at: new Date() }], $slice: -10 } } })\n\ndb.customers.aggregate([\n  { $unwind: \'$loginHistory\' },\n  { $project: { _id: 0, customerId: \'$_id\', at: \'$loginHistory.at\' } },\n  { $merge: { into: \'logins\' } }\n])\ndb.logins.countDocuments()   // compare before trimming\ndb.customers.updateMany({},\n  [{ $set: { loginHistory: { $slice: [\'$loginHistory\', -10] } } }])',
      lang: 'javascript'
    }
  },
  'backups-restore': {
    quiz: [
      { q: '削除は14:05に実行され、最後のスナップショットは12:00です。スナップショットから復元すると、どれだけのデータを失いますか?', o: ['5分', '2時間5分', '12時間5分', '何も失わない'], a: 1,
        why: '12:00から14:05の間に書かれたもの、<b>2時間5分</b>分はスナップショットに入っていません。' },
      { q: 'ポイントインタイム復元を可能にしているのは何ですか?', o: ['スナップショットと、選んだ時点まで再生する oplog', '毎晩の mongodump のファイル', 'インデックス', 'プロファイラー'], a: 0,
        why: '<b>oplog</b> にはすべての書き込みが順番に入っているので、スナップショットの上に選んだ秒まで再生できます。' },
      { q: '本番に上書きせず、新しいクラスターに復元するのはなぜですか?', o: ['復元は新しいクラスターにしかできないから', 'いつもそのほうが速いから', '先にデータを確認でき、障害の後に行われた書き込みを上書きしないから', '本番には書き込めないから'], a: 2,
        why: '横で確認してから、<b>失われた分だけ</b>を書き戻すので、14:05以降の新しい注文が残ります。' },
      { q: 'RTO は何を測りますか?', o: ['失ってよいデータの量', 'バックアップを取る頻度', 'バックアップのサイズ', '復旧の間、サービスが止まっていてよい時間'], a: 3,
        why: '<b>RTO</b> は復旧時間、<b>RPO</b> は失ってよいデータの量(時間)です。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> Kumo Books 向けの短い復元手順書を書いてください。誰が決めるか、復元時点の選び方、確認方法、1つのコレクションの書き戻し方、RTO の証明方法を含めます。',
      hint: '手順に番号を振り、それぞれに役割を割り当て、具体的な確認(件数、既知のドキュメント)と訓練の予定を入れます。',
      solution: '// Restore runbook (example)\n// 1. Incident lead stops the bad job; app on read-only if needed\n// 2. Find the exact time in logs / oplog; choose PITR = time − 1 min\n// 3. Restore to a NEW cluster (never over prod)\n// 4. Verify: countDocuments, 20 known orders, latest createdAt\n// 5. Copy back one collection:\n//    mongodump --uri=$RESTORED --nsInclude=kumo.orders --archive |\n//    mongorestore --uri=$PROD --archive\n// 6. Record times: detect → decide → restored → verified (RTO)\n// 7. Quarterly drill; review user roles afterwards',
      lang: 'javascript'
    }
  },
  'atlas-basics': {
    quiz: [
      { q: 'アプリが新しい Atlas クラスターに接続できず、タイムアウトします。もっとも考えられる原因は?', o: ['データベース名が間違っている', 'インデックスがない', 'アプリサーバーの IP がネットワークアクセスリストにない', 'クラスターにバックアップがない'], a: 2,
        why: 'Atlas のネットワークアクセスは<b>閉じた状態</b>で始まります。(認証エラーではなく)タイムアウトなら、たいていアドレスが許可されていません。' },
      { q: 'Kumo Books の API に最適なデータベースユーザーの設定はどれですか?', o: ['kumo データベースだけに readWrite を持つユーザー kumo-api を1つ', 'プロジェクトオーナーのアカウント', '全員で共有する atlasAdmin ユーザー1つ', '読み取り専用ユーザーと、管理者権限を持つスクリプト'], a: 0,
        why: '<b>最小権限</b>: アプリごとに、必要なロールだけを持つユーザーを用意します。' },
      { q: 'パスワードを含む mongodb+srv:// の接続文字列はどこに置くべきですか?', o: ['ソースコードの中(バージョン管理される)', 'README の中', 'フロントエンドの JavaScript の中', '環境変数かシークレットストア'], a: 3,
        why: '<b>シークレット</b>を含んでいます。git にも、ブラウザーに配るものにも入れません。' },
      { q: 'Atlas を使っても、あなたに残る仕事は何ですか?', o: ['故障したハードウェアの交換', 'スキーマ設計、インデックス、ユーザー、コスト', '新しいプライマリの選出', 'MongoDB のパッチ適用'], a: 1,
        why: 'サーバーは Atlas が動かします。<b>データモデル、インデックス、アクセス、費用</b>は引き続きあなたの仕事です。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> Kumo Books の API の起動コードを Node.js で書いてください。MONGODB_URI から URI を読み、なければすぐに失敗し、接続してサーバーに ping し、終了時にきれいに閉じます。',
      hint: 'まず process.env を確認し、MongoClient を使い、db.command({ ping: 1 }) を実行し、SIGTERM でクライアントを閉じます。',
      solution: 'const { MongoClient } = require(\'mongodb\')\nconst uri = process.env.MONGODB_URI\nif (!uri) throw new Error(\'MONGODB_URI is not set\')\nconst client = new MongoClient(uri)\nasync function start() {\n  await client.connect()\n  await client.db(\'kumo\').command({ ping: 1 })\n  console.log(\'connected\')\n}\nprocess.on(\'SIGTERM\', async () => { await client.close(); process.exit(0) })\nstart()',
      lang: 'javascript'
    }
  }
});
