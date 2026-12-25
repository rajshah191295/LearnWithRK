/* MongoDB track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in realworld.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'slow-query-incident': {
    quiz: [
      { q: 'The p95 alert fires after a release. What is the best first step?', o: ['Upgrade the cluster tier at once', 'Find the slow operations (profiler or logs) and link them to the release', 'Drop all indexes and rebuild them', 'Roll back the database'], a: 1,
        why: 'Find the <b>query</b> first. More hardware hides a COLLSCAN for a while but does not fix it.' },
      { q: 'explain() shows COLLSCAN, 1,200,000 documents examined and 20 returned. Which index fits find({ customerId: 42 }).sort({ createdAt: -1 })?', o: ['{ createdAt: -1 }', '{ customerId: 1 }', '{ customerId: 1, createdAt: -1 }', '{ createdAt: -1, customerId: 1 }'], a: 2,
        why: 'Equality first, then the sort field (ESR): the index finds customer 42 and already holds the rows newest first.' },
      { q: 'Why did the query look fine before release?', o: ['The dev database had only 2,000 orders, so the COLLSCAN was fast there', 'Indexes are disabled in production', 'The profiler slows production down', 'The query changed after deployment'], a: 0,
        why: 'A bad plan on <b>small data</b> still feels fast. Test important queries with production-sized data and check explain().' },
      { q: 'Which is a good postmortem action?', o: ['Find the developer who wrote the query', 'Ban sorting in the app', 'Restart the cluster every night', 'Add explain() output for new queries to code review'], a: 3,
        why: 'Blameless postmortems fix the <b>process</b>: review checks, alerts and realistic load tests.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The admin search runs db.orders.find({ status: \'shipped\', region: \'kanto\' }).sort({ shippedAt: -1 }).limit(50) and is slow. Write the commands to confirm the cause, fix it and verify.',
      hint: 'explain first; two equality fields, then the sort field; explain again and compare examined with returned.',
      solution: 'const q = { status: \'shipped\', region: \'kanto\' }\ndb.orders.find(q).sort({ shippedAt: -1 }).limit(50)\n  .explain(\'executionStats\')   // expect COLLSCAN or a SORT stage\ndb.orders.createIndex({ status: 1, region: 1, shippedAt: -1 })\ndb.orders.find(q).sort({ shippedAt: -1 }).limit(50)\n  .explain(\'executionStats\')   // IXSCAN, ~50 keys, no SORT',
      lang: 'javascript'
    }
  },
  'unbounded-arrays': {
    quiz: [
      { q: 'Each view adds 60 bytes and a book gets 9,000 views a day. How much does the document grow per day?', o: ['54 KB', '5.4 MB', '0.54 MB', '9 MB'], a: 2,
        why: '60 × 9,000 = <b>540,000 bytes</b>, about 0.54 MB a day.' },
      { q: 'What happens when an update would make a document larger than 16 MB?', o: ['MongoDB rejects the update with an error', 'MongoDB splits the document automatically', 'The oldest array entries are dropped', 'The document moves to GridFS'], a: 0,
        why: '16 MB is a hard <b>BSON document limit</b>; the write fails. GridFS is for files, not for growing documents.' },
      { q: 'Which update keeps only the latest 50 entries of recent?', o: ['{ $push: { recent: v }, $limit: 50 }', '{ $addToSet: { recent: v } }', '{ $set: { recent: [v] } }', '{ $push: { recent: { $each: [v], $slice: -50 } } }'], a: 3,
        why: '<b>$slice: -50</b> inside $push keeps the last 50 elements after the push.' },
      { q: 'The book page only shows a view count. What is the best model?', o: ['Keep the views array but project it away', 'A viewCount number with $inc, and views in their own collection if needed', 'One collection per book', 'Store views as a long string'], a: 1,
        why: 'A number is <b>bounded</b>; raw views, if you keep them, belong in their own collection (or daily buckets).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Each Kumo Books customer document has a loginHistory array that grows forever. Keep the latest 10 logins in the customer, and write a one-off migration that copies the old entries to a logins collection and trims the array.',
      hint: 'Use $push with $each and $slice for new logins; migrate with $unwind and $merge, check counts, then trim with $push + $slice or $set and $slice.',
      solution: 'db.customers.updateOne({ _id: \'c7\' },\n  { $push: { loginHistory: { $each: [{ at: new Date() }], $slice: -10 } } })\n\ndb.customers.aggregate([\n  { $unwind: \'$loginHistory\' },\n  { $project: { _id: 0, customerId: \'$_id\', at: \'$loginHistory.at\' } },\n  { $merge: { into: \'logins\' } }\n])\ndb.logins.countDocuments()   // compare before trimming\ndb.customers.updateMany({},\n  [{ $set: { loginHistory: { $slice: [\'$loginHistory\', -10] } } }])',
      lang: 'javascript'
    }
  },
  'backups-restore': {
    quiz: [
      { q: 'The delete ran at 14:05 and the last snapshot is from 12:00. How much data would a snapshot restore lose?', o: ['5 minutes', '2 hours 5 minutes', '12 hours 5 minutes', 'Nothing'], a: 1,
        why: 'Everything written between 12:00 and 14:05, <b>2 h 5 min</b>, is not in the snapshot.' },
      { q: 'What makes point-in-time restore possible?', o: ['A snapshot plus the oplog replayed up to the chosen moment', 'Nightly mongodump files', 'Indexes', 'The profiler'], a: 0,
        why: 'The <b>oplog</b> holds every write in order, so it can be replayed on top of a snapshot to a chosen second.' },
      { q: 'Why restore to a new cluster instead of over production?', o: ['Restores are only allowed on new clusters', 'It is always faster', 'So you can check the data first and not overwrite writes made after the incident', 'Production cannot be written to'], a: 2,
        why: 'Verify on the side, then copy back <b>only what was lost</b>, so new orders since 14:05 survive.' },
      { q: 'What does RTO measure?', o: ['How much data you may lose', 'How often backups run', 'The size of the backup', 'How long the service may be down while you recover'], a: 3,
        why: '<b>RTO</b> is recovery time; <b>RPO</b> is how much data (time) you may lose.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short restore runbook for Kumo Books: who decides, how to pick the restore point, how to verify, how to copy back one collection, and how you prove RTO.',
      hint: 'Number the steps, name a role for each, and include the exact checks (counts, known documents) and the drill schedule.',
      solution: '// Restore runbook (example)\n// 1. Incident lead stops the bad job; app on read-only if needed\n// 2. Find the exact time in logs / oplog; choose PITR = time − 1 min\n// 3. Restore to a NEW cluster (never over prod)\n// 4. Verify: countDocuments, 20 known orders, latest createdAt\n// 5. Copy back one collection:\n//    mongodump --uri=$RESTORED --nsInclude=kumo.orders --archive |\n//    mongorestore --uri=$PROD --archive\n// 6. Record times: detect → decide → restored → verified (RTO)\n// 7. Quarterly drill; review user roles afterwards',
      lang: 'javascript'
    }
  },
  'atlas-basics': {
    quiz: [
      { q: 'Your app cannot connect to a new Atlas cluster: the connection times out. What is the most likely cause?', o: ['The database name is wrong', 'Indexes are missing', 'The app server’s IP is not on the network access list', 'The cluster has no backups'], a: 2,
        why: 'Atlas network access starts <b>closed</b>. A timeout (not an auth error) usually means the address is not allowed.' },
      { q: 'Which database user setup is best for the Kumo Books API?', o: ['One user kumo-api with readWrite on the kumo database only', 'The project owner account', 'One atlasAdmin user shared by everyone', 'A read-only user plus a script with admin rights'], a: 0,
        why: '<b>Least privilege</b>: each app gets its own user with only the roles it needs.' },
      { q: 'Where should the mongodb+srv:// connection string with its password live?', o: ['In the source code, so it is versioned', 'In the README', 'In the front-end JavaScript', 'In an environment variable or secret store'], a: 3,
        why: 'It contains a <b>secret</b>. Keep it out of git and out of anything shipped to browsers.' },
      { q: 'What does Atlas still leave to you?', o: ['Replacing failed hardware', 'Schema design, indexes, users and costs', 'Electing a new primary', 'Applying MongoDB patches'], a: 1,
        why: 'Atlas runs the servers; <b>data model, indexes, access and spend</b> are still your job.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the Node.js startup code for the Kumo Books API that reads the URI from MONGODB_URI, fails fast if it is missing, connects, pings the server and closes cleanly on shutdown.',
      hint: 'Check process.env first, use MongoClient, run db.command({ ping: 1 }), and close the client on SIGTERM.',
      solution: 'const { MongoClient } = require(\'mongodb\')\nconst uri = process.env.MONGODB_URI\nif (!uri) throw new Error(\'MONGODB_URI is not set\')\nconst client = new MongoClient(uri)\nasync function start() {\n  await client.connect()\n  await client.db(\'kumo\').command({ ping: 1 })\n  console.log(\'connected\')\n}\nprocess.on(\'SIGTERM\', async () => { await client.close(); process.exit(0) })\nstart()',
      lang: 'javascript'
    }
  }
});
