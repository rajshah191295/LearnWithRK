/* MongoDB track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'embed-vs-reference': {
    quiz: [
      { q: 'Order items are few, always shown with the order and owned by it. Best model?', o: ['A separate items collection with orderId', 'Embed them as an array in the order', 'One collection per customer', 'Store them as a JSON string'], a: 1,
        why: 'One-to-few, read together, owned by the parent: <b>embed</b>. The order page becomes one read, and the order keeps the prices paid then.' },
      { q: 'A bestseller has 12,000 reviews of about 400 bytes each. Why not embed them in the book?', o: ['MongoDB cannot store arrays of objects', 'Reviews must always be in SQL', 'Arrays cannot be indexed', 'The array grows without limit toward the 16 MB document limit'], a: 3,
        why: '12,000 × 400 B = <b>4.8 MB</b> and still growing. Unbounded children go in their own collection with a <b>bookId</b> reference.' },
      { q: 'One author is shared by 40 books, and the author’s bio changes. What is the problem with copying the bio into each book?', o: ['40 documents must be updated, and copies can drift apart', 'Books cannot contain strings longer than 100 characters', 'MongoDB forbids duplicate values', 'There is no problem at all'], a: 0,
        why: 'Shared data that changes is better <b>referenced</b>. Copy only stable fields that lists need (an extended reference).' },
      { q: 'Which stage joins a referenced collection at read time?', o: ['$unwind', '$group', '$lookup', '$merge'], a: 2,
        why: '<b>$lookup</b> in an aggregation pipeline brings in matching documents from another collection, like a left outer join.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Books adds wish lists: each customer has up to 20 wished book ids, and the wish-list page shows title and price. Design the documents and write one aggregation that shows a customer’s wish list with titles.',
      hint: 'A list capped at 20 ids can be embedded in the customer; the book details live in books, so join them with $lookup on the array.',
      solution: 'db.customers.updateOne(\n  { _id: \'c7\' },\n  { $addToSet: { wishlist: \'b1\' } }\n)\ndb.customers.aggregate([\n  { $match: { _id: \'c7\' } },\n  { $lookup: { from: \'books\', localField: \'wishlist\',\n      foreignField: \'_id\', as: \'wished\' } },\n  { $project: { \'wished.title\': 1, \'wished.price\': 1 } }\n])',
      lang: 'javascript'
    }
  },
  'indexes-explain': {
    quiz: [
      { q: 'explain() shows COLLSCAN, totalDocsExamined 50,000 and nReturned 25. What does it mean?', o: ['The query used an index badly', 'The server read every document to return 25', 'The result was cached', '50,000 documents were returned'], a: 1,
        why: '<b>COLLSCAN</b> reads the whole collection. A ratio of 2,000 examined per returned document calls for an index.' },
      { q: 'After createIndex({ customerId: 1 }), what should explain() show for { customerId: 42 }?', o: ['IXSCAN with about 25 keys and 25 documents examined', 'COLLSCAN with 25 documents examined', 'SORT then COLLSCAN', 'IXSCAN with 50,000 keys examined'], a: 0,
        why: 'The index jumps to key 42: <b>keysExamined ≈ totalDocsExamined ≈ nReturned</b> is the healthy pattern.' },
      { q: 'Query: { customerId: 42, total: { $gt: 5000 } } sorted by createdAt -1. Which index follows ESR?', o: ['{ total: 1, createdAt: -1, customerId: 1 }', '{ customerId: 1, total: 1, createdAt: -1 }', '{ customerId: 1, createdAt: -1, total: 1 }', '{ createdAt: -1 }'], a: 2,
        why: '<b>E</b>quality (customerId), then <b>S</b>ort (createdAt), then <b>R</b>ange (total). Putting the range before the sort brings back an in-memory SORT.' },
      { q: 'You have { customerId: 1 } and { customerId: 1, createdAt: -1, total: 1 }. Which is true?', o: ['Both are needed for different queries', 'Queries on customerId alone can use the compound index, so the single one is redundant', 'The compound index cannot serve customerId alone', 'More indexes always make writes faster'], a: 1,
        why: 'A compound index serves its <b>prefixes</b>. Dropping the redundant index saves RAM and write work.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The admin page runs db.orders.find({ status: \'paid\', createdAt: { $gte: monthStart } }).sort({ total: -1 }). Write the index you would create by ESR, and the command that proves it works.',
      hint: 'status is an equality, total is the sort, createdAt is a range. Then compare keys and documents examined with nReturned.',
      solution: 'db.orders.createIndex({ status: 1, total: -1, createdAt: 1 })\nconst monthStart = new Date(\'2026-06-01\')\ndb.orders.find({ status: \'paid\', createdAt: { $gte: monthStart } })\n  .sort({ total: -1 })\n  .explain(\'executionStats\')\n// expect IXSCAN, no SORT stage, docsExamined close to nReturned',
      lang: 'javascript'
    }
  },
  'mongoose-schemas': {
    quiz: [
      { q: 'Book.create({ price: -5, genre: \'cookbook\' }) runs against the lesson schema. What happens?', o: ['The document is saved with defaults', 'Only the first error is reported', 'MongoDB rejects it with a duplicate key error', 'A ValidationError with errors for title, price and genre; nothing is saved'], a: 3,
        why: 'Mongoose validates <b>before</b> sending, and collects every failed path in <b>err.errors</b>.' },
      { q: 'The input has price: \'900\' (a string). What is stored?', o: ['The number 900, because Mongoose casts to the schema type', 'The string \'900\'', 'Nothing: a ValidationError', 'null'], a: 0,
        why: 'Mongoose <b>casts</b> values to the schema type when it can. \'abc\' would fail with a CastError instead.' },
      { q: 'Why can Book.updateOne({ … }, { price: -10 }) store a negative price?', o: ['min only works on strings', 'updateOne ignores the schema types entirely', 'Update validators are off unless you pass runValidators: true', 'Negative numbers are always allowed'], a: 2,
        why: 'Validators run on save/create by default. For updates, pass <b>{ runValidators: true }</b> or set it globally.' },
      { q: 'A Python script also writes to the books collection. What keeps its data valid?', o: ['The Mongoose schema in the Node app', 'A $jsonSchema validator on the collection in MongoDB', 'The timestamps option', 'Nothing can'], a: 1,
        why: 'Mongoose only guards its own app. A <b>collection validator</b> runs on the server for every client.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a Mongoose schema for Kumo Books reviews: bookId (ObjectId, required, ref \'Book\'), stars (1 to 5, required), text (max 2,000 characters), with timestamps. Then show how you would read the field errors.',
      hint: 'Use Schema.Types.ObjectId with ref, min/max for numbers, maxlength for strings, and catch err.errors.',
      solution: 'const { Schema, model } = require(\'mongoose\')\nconst reviewSchema = new Schema({\n  bookId: { type: Schema.Types.ObjectId, ref: \'Book\', required: true },\n  stars: { type: Number, min: 1, max: 5, required: true },\n  text: { type: String, maxlength: 2000 }\n}, { timestamps: true })\nconst Review = model(\'Review\', reviewSchema)\ntry {\n  await Review.create({ stars: 9 })\n} catch (err) {\n  for (const [path, e] of Object.entries(err.errors)) console.log(path, e.message)\n}',
      lang: 'javascript'
    }
  }
});
