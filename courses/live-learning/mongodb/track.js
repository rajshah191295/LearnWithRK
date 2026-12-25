/* MongoDB track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Model & CRUD',
      rows: [
        ['document / collection', 'A BSON record (max 16 MB) / a group of documents, no fixed columns'],
        ['_id', 'Unique key of every document; an ObjectId if you give none'],
        ['insertOne / insertMany', 'Add documents; the reply lists the new ids'],
        ['find(filter, projection)', 'Read; returns a cursor. findOne returns one document'],
        ['updateOne / updateMany', 'Change fields with $set, $inc, $push, $unset; upsert: true inserts on no match'],
        ['deleteOne / deleteMany', 'Remove matches; check the filter with find first']
      ]
    },
    {
      h: 'Queries',
      rows: [
        ['$eq $ne $gt $gte $lt $lte', 'Compare values'],
        ['$in / $nin', 'Value in / not in a list'],
        ['$and $or $nor $not', 'Combine conditions; two fields in one filter = AND'],
        ['$exists / $type', 'Field present / of a BSON type'],
        ['$all $elemMatch $size', 'Array conditions; a plain value matches any element'],
        ['.sort() .skip() .limit()', 'Order and page; the server runs sort → skip → limit']
      ]
    },
    {
      h: 'Modelling',
      rows: [
        ['Embed', 'Read together, few, owned by the parent (order items)'],
        ['Reference', 'Many or unbounded, or shared (reviews, authors); join with $lookup'],
        ['Extended reference', 'Keep the id plus the few fields lists show'],
        ['Bucket', 'Group many small items per time or count'],
        ['Outlier', 'Design for the common case, flag the rare huge one'],
        ['Computed', 'Store sums and counts, update them on write']
      ]
    },
    {
      h: 'Indexes & performance',
      rows: [
        ['createIndex({ a: 1, b: -1 })', 'Compound index; also serves its prefix { a }'],
        ['ESR', 'Key order: Equality, then Sort, then Range'],
        ['explain(\'executionStats\')', 'COLLSCAN vs IXSCAN, keys/docs examined vs nReturned'],
        ['SORT stage', 'In-memory sort: a hint that the index order is wrong'],
        ['Profiler / slowms', 'Logs slow operations to system.profile'],
        ['Cost', 'Every index slows writes and uses RAM; drop unused ones']
      ]
    },
    {
      h: 'Aggregation & transactions',
      rows: [
        ['$match → $unwind → $group', 'Filter early, one document per element, group with accumulators'],
        ['$sort $limit $project', 'Order, cut and reshape results'],
        ['$lookup / $merge', 'Join another collection / write results to a collection'],
        ['Single-document atomicity', 'One updateOne is all or nothing, nested fields included'],
        ['withTransaction', 'Several documents all or nothing; needs a replica set'],
        ['w: \'majority\'', 'Acknowledge after most replica set members have the write']
      ]
    },
    {
      h: 'Operations & Atlas',
      rows: [
        ['Replica set', 'Primary + secondaries, automatic failover by election'],
        ['Shard key', 'Decides the shard; high cardinality, even spread, in common queries'],
        ['RPO / RTO', 'Data you may lose / time you may be down'],
        ['Point-in-time restore', 'Snapshot + oplog to a chosen second; restore to a new cluster first'],
        ['Network access', 'Allow only your app servers; never 0.0.0.0/0 in production'],
        ['MONGODB_URI', 'Connection string with a password: keep it in a secret, not in git']
      ]
    }
  ],
  project: {
    title: 'The Kumo Books data layer',
    intro: 'Build the MongoDB side of a small online bookshop: collections with validation, the right indexes, real queries and a sales report. You will prove each query with explain() instead of trusting it.',
    steps: [
      '<b>Start a database.</b> Use a free Atlas cluster or a local MongoDB; connect with mongosh or the Node.js driver and run the starter.',
      '<b>Model.</b> books (with stock, tags, ratingSum, ratingCount), orders (items embedded), reviews (own collection with bookId).',
      '<b>Validate.</b> Add a $jsonSchema validator to books: title required, price ≥ 0, genre from a list. Prove a bad insert fails.',
      '<b>Seed.</b> Insert at least 20 books and 5,000 orders with a loop, so slow plans become visible.',
      '<b>Query.</b> Write the shop list (projection, sort, limit), a genre filter with $in, and the order history for one customer.',
      '<b>Index.</b> For each query run explain(\'executionStats\'), add indexes in ESR order, and record docs examined before and after.',
      '<b>Write safely.</b> Place an order with a transaction: insert the order and decrement stock with a guard; show that it aborts when stock is short.',
      '<b>Report.</b> Write an aggregation for revenue per genre for paid orders, top 3.'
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
      'An insert that breaks the validator is rejected with an error',
      'Every main query shows IXSCAN and docs examined close to nReturned in explain()',
      'The order transaction commits when stock is enough and aborts (no order, stock unchanged) when it is not',
      'The revenue report returns the top 3 genres with correct totals',
      'No array in your model can grow without a limit'
    ],
    stretch: [
      'Add a Mongoose model for books with the same rules, and compare its errors with the database validator.',
      'Keep ratingSum and ratingCount up to date when a review is added, in the same transaction.',
      'Take a backup with mongodump, delete a collection on a test copy, and time a restore (your RTO).'
    ]
  }
};
