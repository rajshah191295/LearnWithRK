/* MongoDB track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'docs-vs-tables': {
    quiz: [
      { q: 'In the lesson, Aiko’s data takes 4 rows in 3 SQL tables. How many documents does it take in MongoDB?', o: ['3, one per table', '4, one per row', '1, with an embedded address and a phones array', '2, the customer and a separate phones document'], a: 2,
        why: 'The address becomes an embedded object and the two phones an array, so the whole customer is <b>one document</b> read in one go.' },
      { q: 'You insert a document without an _id. What happens?', o: ['MongoDB adds a unique ObjectId as _id', 'The insert fails: _id is required', 'The document is stored with no key', 'MongoDB uses the first field as the key'], a: 0,
        why: 'Every document needs a unique <b>_id</b>. If you leave it out, the driver or server adds an <b>ObjectId</b> for you.' },
      { q: 'Ben’s document has a newsletter field that Aiko’s does not. What does that show?', o: ['A data error that MongoDB will reject', 'Documents in one collection may have different fields', 'Ben must live in a different collection', 'The newsletter field is ignored when stored'], a: 1,
        why: 'A collection does not force one column list. The schema is <b>flexible</b>; you can add rules later with validation.' },
      { q: 'Which pair is the closest match between SQL and MongoDB?', o: ['database → collection', 'column → document', 'JOIN → index', 'row → document'], a: 3,
        why: 'A <b>row</b> maps to a <b>document</b>, a table to a collection and a column to a field. Joins usually become embedding or $lookup.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Books stores each order in SQL as an orders row plus 3 order_items rows. Write the mongosh insertOne() for that order as one document: customer name, a date, and an items array of { title, qty, price }.',
      hint: 'Items are always read with their order and there are only a few, so embed them as an array of small objects.',
      solution: 'db.orders.insertOne({\n  customer: \'Aiko Mori\',\n  orderedAt: new Date(\'2026-05-01\'),\n  items: [\n    { title: \'Tea at Dawn\', qty: 1, price: 1200 },\n    { title: \'Kite Song\', qty: 2, price: 900 },\n    { title: \'Paper Moons\', qty: 1, price: 800 }\n  ]\n})\ndb.orders.findOne({ customer: \'Aiko Mori\' })',
      lang: 'javascript'
    }
  },
  'crud': {
    quiz: [
      { q: 'After updateMany({}, { $inc: { stock: 2 } }), Tea at Dawn shows 7. What was its stock before?', o: ['2', '5', '7', '9'], a: 1,
        why: '<b>$inc</b> adds to the current value on the server: 5 + 2 = 7.' },
      { q: 'updateOne({ title: \'Kite Song\' }, { $set: {…} }, { upsert: true }) matches nothing. What happens?', o: ['Nothing; matchedCount is 0', 'An error is thrown', 'Every document gets the $set fields', 'A new document is inserted'], a: 3,
        why: 'With <b>upsert: true</b>, no match means insert: the new document is built from the filter and the update.' },
      { q: 'Why use $inc instead of reading the stock, adding in the app and writing it back?', o: ['$inc runs on the server in one step, so two clerks cannot overwrite each other', '$inc is the only way to change numbers', 'Reading the stock is not allowed', '$inc also creates an index'], a: 0,
        why: 'Read-modify-write in the app has a race: two writers can lose an update. <b>$inc</b> is atomic on the single document.' },
      { q: 'What does updateOne({ title: \'Paper Moons\' }, { price: 1600 }) do in mongosh?', o: ['Sets the price and keeps the other fields', 'Replaces the document with { price: 1600 }', 'Fails, because the update must use operators like $set', 'Inserts a new document'], a: 2,
        why: 'updateOne needs <b>update operators</b>. To swap the whole document you would call <b>replaceOne()</b> on purpose.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A shipment of 10 copies of Paper Moons arrives, and its price drops to 1500. Write one update that does both, then a delete that removes every book with stock 0.',
      hint: 'One updateOne can hold two operators side by side; deleteMany takes a filter just like find.',
      solution: 'db.books.updateOne(\n  { title: \'Paper Moons\' },\n  { $inc: { stock: 10 }, $set: { price: 1500 } }\n)\n// check the filter first!\ndb.books.find({ stock: 0 })\ndb.books.deleteMany({ stock: 0 })',
      lang: 'javascript'
    }
  },
  'query-operators': {
    quiz: [
      { q: 'Which books match { $or: [ { price: { $lt: 800 } }, { rating: { $gte: 4.7 } } ] }?', o: ['Night Market only', 'Rust & Rain and Night Market', 'Paper Moons, Rust & Rain and Night Market', 'Every manga book'], a: 1,
        why: 'Night Market costs 700 (< 800) and Rust &amp; Rain is rated 4.7. Paper Moons costs exactly 800, and <b>$lt</b> is strict.' },
      { q: 'What does { tags: \'japan\' } match on an array field?', o: ['Only documents where tags is exactly [\'japan\']', 'Nothing; arrays need $in', 'Documents where any element of tags is \'japan\'', 'Documents where japan is the first tag'], a: 2,
        why: 'Equality on an array field matches if <b>any element</b> is equal. Use $size or exact arrays for other meanings.' },
      { q: '{ genre: \'sf\', price: { $lt: 2000 } } has two conditions. How are they combined?', o: ['AND: both must be true', 'OR: either may be true', 'The second one replaces the first', 'Only the first condition is used'], a: 0,
        why: 'Several fields in one filter form an <b>implicit AND</b>. You need $or to say "either".' },
      { q: 'You want books that have no rating field yet. Which filter?', o: ['{ rating: 0 }', '{ rating: { $ne: 4.2 } }', '{ rating: { $size: 0 } }', '{ rating: { $exists: false } }'], a: 3,
        why: '<b>$exists: false</b> matches documents that lack the field. { rating: null } finds missing fields too, but it also matches a stored null.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A customer wants manga or essays priced 700 to 1200 (inclusive) that are tagged "food". Write the find() for the 6 books in the lesson. How many match?',
      hint: 'Use $in for the genres, put $gte and $lte together in one price object, and match the tag like any value.',
      solution: 'db.books.find({\n  genre: { $in: [\'manga\', \'essay\'] },\n  price: { $gte: 700, $lte: 1200 },\n  tags: \'food\'\n})\n// 2 books: Tea at Dawn (1200) and Night Market (700)',
      lang: 'javascript'
    }
  },
  'projection': {
    quiz: [
      { q: 'What does find({}, { title: 1, price: 1 }) return besides title and price?', o: ['Nothing else', '_id, unless you add _id: 0', 'Every other field too', 'Only the first field'], a: 1,
        why: '_id is included by default in a projection. Write <b>_id: 0</b> to drop it.' },
      { q: 'Which projection is an error?', o: ['{ title: 1, price: 1 }', '{ description: 0, reviews: 0 }', '{ title: 1, stock: 0 }', '{ title: 1, _id: 0 }'], a: 2,
        why: 'You cannot mix include (1) and exclude (0) in one projection. <b>_id</b> is the only exception.' },
      { q: 'With 6 books sorted by price high to low, what does .skip(3).limit(3) return?', o: ['Kite Song, Paper Moons, Night Market', 'Rust & Rain, Deep Harbor, Tea at Dawn', 'Tea at Dawn, Kite Song, Paper Moons', 'Night Market only'], a: 0,
        why: 'Sorted: 2400, 1900, 1200 | 900, 800, 700. Skipping 3 leaves <b>Kite Song, Paper Moons, Night Market</b>.' },
      { q: 'Why is skip(50000).limit(20) slow on a big collection?', o: ['limit() is applied before sort', 'The server must still walk past the 50,000 skipped documents', 'skip() disables indexes', 'The cursor downloads all documents to the app'], a: 1,
        why: 'skip still scans what it skips. <b>Range pagination</b> (filter on the last sort key seen) jumps straight to the page.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The "cheap reads" box shows the 2 cheapest books with title and price only, no _id. Write the query, then the query for the next 2 using range pagination after a last price of 800.',
      hint: 'Sort ascending with 1. For the next page, filter price greater than the last one seen instead of using skip.',
      solution: 'const slim = { title: 1, price: 1, _id: 0 }\ndb.books.find({}, slim).sort({ price: 1 }).limit(2)\n// → Night Market 700, Paper Moons 800\ndb.books.find({ price: { $gt: 800 } }, slim)\n  .sort({ price: 1 }).limit(2)\n// → Kite Song 900, Tea at Dawn 1200',
      lang: 'javascript'
    }
  }
});
