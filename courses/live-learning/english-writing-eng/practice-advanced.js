/* English Writing for Engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons (advanced.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ewr-design-doc': {
    quiz: [
      { q: 'With weights ops ×4, cost ×3, skill ×3, option B scores 5, 3, 4. What is its total?', o: ['12', '35', '41', '50'], a: 2,
        why: '5×4 + 3×3 + 4×3 = 20 + 9 + 12 = 41 out of 50. A scored 29 and C 35, so B leads.' },
      { q: 'Which Decision line is written the way the lesson recommends?', o: ['We will use a managed cloud queue (option B) for all webhook events.', 'We might consider possibly using a managed queue.', 'A queue was chosen.', 'Option B seems nice.'], a: 0,
        why: 'Definite (“We will”), active, and specific about what and where. The others hedge or hide who decided.' },
      { q: 'Why list the <b>negative</b> consequences (e.g. about ¥40,000/month more) in an ADR?', o: ['To make the decision look weaker', 'So readers see the real trade-off and trust the record', 'Because the template requires exactly two', 'To blame the team later'], a: 1,
        why: 'Every choice has a cost. Writing it down shows it was considered, and helps the next team judge when to revisit the decision.' },
      { q: 'A year later the team moves off the managed queue. What happens to ADR-014?', o: ['Delete it', 'Rewrite it to match the new decision', 'Move it to a private folder', 'Leave it as written and mark it Superseded by the new ADR'], a: 3,
        why: 'ADRs are a history. A new ADR records the new decision, and the old one points to it as superseded.' }
    ],
    tryit: {
      task: '<b>Write a mini ADR.</b> Your team must pick where to store user-uploaded images: (A) the app server disk, (B) an object storage service, (C) the database as binary data. You expect 2 million images and two app servers behind a load balancer. Write Title, Status, Context, Options (one line each with a pro and a con), Decision and Consequences.',
      hint: 'Context: say why it matters (2 million files, two servers that must both see every file). Decision: “We will…”. Consequences: at least one plus and one minus.',
      solution: [
        'Title: ADR-015 Store user images in object storage',
        'Status: Proposed',
        'Context: We expect about 2 million images. Two app servers sit behind a load balancer, so every server must read every file.',
        'Options:',
        '- A · App server disk: simple; but files on one server are missing on the other.',
        '- B · Object storage: shared, durable, scales; but a new service and per-request cost.',
        '- C · Database blobs: one backup; but large rows slow queries and backups.',
        'Decision: We will store images in object storage (option B) and keep only the file key in the database.',
        'Consequences: + both servers see all files; + no disk to grow; − storage and request costs; − local development needs an emulator.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-docs-types': {
    quiz: [
      { q: '“How to restore a backup to staging” is which kind of doc?', o: ['Tutorial', 'How-to guide', 'Reference', 'Explanation'], a: 1,
        why: 'It helps someone who knows the basics finish one real task. A tutorial teaches a beginner; reference lists facts; explanation gives the why.' },
      { q: 'A page lists every CLI flag with its type and default. Which kind is it?', o: ['Reference', 'Tutorial', 'Explanation', 'How-to guide'], a: 0,
        why: 'Reference is complete, accurate and built for looking things up, not for reading top to bottom.' },
      { q: 'What should a README quick start end with?', o: ['The project history', 'A list of contributors', 'What success looks like, e.g. “Listening on :8080”', 'The licence text'], a: 2,
        why: 'Showing the expected output lets the reader know the setup worked, without asking anyone.' },
      { q: 'Which step is written the best way?', o: ['Install and configure the agent, then restart and check it.', 'You might want to install the agent at some point.', 'The agent should be installed by the user.', '3. Run make install. You should see “agent installed”.'], a: 3,
        why: 'One action, numbered, imperative, with the expected result. The first hides four actions in one step.' }
    ],
    tryit: {
      task: '<b>Write a README top.</b> Your internal tool “slackbell” posts a Slack message when a nightly batch job fails. Setup: clone the repo, copy .env.example to .env and add the webhook URL, run “make run”, and it prints “Watching 12 jobs”. Write the name line, a one-line description, and a numbered quick start that ends with what success looks like.',
      hint: 'One line that says what it does and for whom. Each step = one action. The last step shows the exact output.',
      solution: [
        '# slackbell',
        'Posts a Slack alert when a nightly batch job fails, for the data platform team.',
        '',
        '## Quick start',
        '1. git clone … && cd slackbell',
        '2. cp .env.example .env',
        '3. Put your Slack webhook URL in .env (SLACK_WEBHOOK=…)',
        '4. make run',
        'You should see: “Watching 12 jobs”.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-tone': {
    quiz: [
      { q: 'Errors went from <b>30</b> to <b>180</b> per minute. Which message follows the lesson?', o: ['I think maybe we could possibly roll back?', 'I recommend rolling back the release now: errors are up 6× since 14:20 JST.', 'Roll back!!!', 'Perhaps someone should look at this when they can.'], a: 1,
        why: 'One clear recommendation, with the reason and a checkable number (180 ÷ 30 = 6). The first hedges, the third shouts, the last asks nobody.' },
      { q: 'The release date depends on a test that is still running. Which word is honest?', o: ['will', 'definitely', 'should', 'never'], a: 2,
        why: '“Should” says expected but not guaranteed. Promise “will” only when you are sure.' },
      { q: 'Which code review comment describes the code, not the person?', o: ['You always forget null checks.', 'Why would you write it like this?', 'This is wrong.', 'This crashes when user is null (line 42). Could we return early here?'], a: 3,
        why: 'It names the problem, the place and a suggestion, politely. The others judge the person or give no information.' },
      { q: 'What is wrong with “Please review ASAP”?', o: ['It gives no time, no time zone and no reason', '“Please” is too polite', 'It should be in the passive voice', 'Nothing; it is clear'], a: 0,
        why: 'ASAP means different things to different readers. “Could you review by 15:00 JST? It blocks today’s release.” is polite and clear.' }
    ],
    tryit: {
      task: '<b>Fix the tone.</b> Rewrite these two messages. (1) “Hmm, I am not sure, but maybe the cache could possibly be a bit too small? Just a thought.” (Facts: hit rate fell from 92% to 61% after traffic doubled.) (2) “Kenji, you deleted the staging data again. Fix it ASAP.” (Facts: a cleanup job run at 11:05 JST removed staging data; the demo is at 16:00 JST.)',
      hint: '(1) One recommendation plus the number. (2) Describe what happened, not who; ask politely with a time, a zone and the reason.',
      solution: [
        '(1) I recommend doubling the cache size: the hit rate fell from 92% to 61% after traffic doubled.',
        '(2) Kenji, the cleanup job run at 11:05 JST removed the staging data. Could you restore it by 15:00 JST? We demo on staging at 16:00.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
