/* English Writing for Engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons (realworld.js). Japanese sentences are original. People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ewr-incident-update': {
    quiz: [
      { q: 'Which first incident update is most useful?', o: ['We have some issues. Looking into it.', 'Checkout fails for some card payments. Other pages work. Next update by 10:20 JST.', 'Everything is on fire, sorry!', 'Engineering is aware.'], a: 1,
        why: 'It gives the impact (what is affected and what is not) and a next update time with the zone. People can plan around it.' },
      { q: 'The incident started at <b>10:05</b> and was resolved at <b>11:30 JST</b>. How long did it last?', o: ['65 minutes', '75 minutes', '85 minutes', '125 minutes'], a: 2,
        why: '10:05 → 11:05 is 60 minutes, plus 25 to 11:30 = 85 minutes. Compute it from the timestamps, never from memory.' },
      { q: 'Which root cause is written in a <b>blameless</b> way?', o: ['The config tool accepted a production push without a second review.', 'Ana pushed the wrong config.', 'Someone was careless.', 'The intern made a mistake.'], a: 0,
        why: 'It names the condition in the system that allowed the error, which is what the action item can fix.' },
      { q: 'Which is a proper <b>action item</b>?', o: ['Be more careful with configs.', 'Look into config safety someday.', 'Everyone should double-check.', 'Require 2 approvals for prod config · Ana Ruiz · 2027-02-12'], a: 3,
        why: 'A concrete change with one owner and a due date. The others cannot be checked or closed.' }
    ],
    tryit: {
      task: '<b>Write two updates.</b> At 14:10 JST, image uploads fail for all users of your app (other features work). At 14:35 JST you find the cause: the storage bucket’s access key expired at 14:00 JST; a new key is being deployed. Write the 14:10 update (status Investigating) and the 14:35 update (status Identified), each with impact, what you know and the next update time.',
      hint: 'Each update: status, impact (what fails, what still works), what you know or are doing, “Next update by HH:MM JST”.',
      solution: [
        '14:10 JST · Investigating: Image uploads fail for all users. Browsing, search and checkout work. We are investigating. Next update by 14:40 JST.',
        '14:35 JST · Identified: Cause found: the storage access key expired at 14:00 JST. We are deploying a new key now. Uploads made since 14:00 need to be retried. Next update by 15:05 JST.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-ja-to-en': {
    quiz: [
      { q: 'A teammate writes <b>「対応しました」</b> (taiō shimashita) in an English ticket as “I handled it.” What is the best rewrite?', o: ['I handled it.', 'It has been handled.', 'I fixed the login timeout in PR #512.', 'Handled, thanks.'], a: 2,
        why: 'Name the real action, the object and the link. “Handled” could mean fixed, answered, logged or postponed.' },
      { q: 'An overseas client reads “We will consider it” (from 検討します, kentō shimasu). What will they most likely do?', o: ['Understand it as a polite no', 'Wait for an answer that may never come', 'Cancel the request', 'Escalate at once'], a: 1,
        why: 'English readers usually take it literally and wait. Give a decision date, or say no clearly and politely.' },
      { q: 'Which subject line works best for an English email?', o: ['About the login API matter', 'Regarding the matter', 'Question', 'Login API timeout: decision needed on retry limit'], a: 3,
        why: 'Like a good 件名 (kenmei, subject), but with the ask: the topic and what you need. The others name only a vague topic.' },
      { q: 'You replied a day late. Which opening is the lesson’s suggestion?', o: ['Thanks for waiting. Here is the test report.', 'I am terribly sorry for my extremely late reply.', 'Sorry sorry, very busy.', 'Late reply, sorry.'], a: 0,
        why: 'Thanking the reader is warm and moves straight to the content. Save apologies for real problems.' }
    ],
    tryit: {
      task: '<b>Rewrite in clear English.</b> A word-by-word translation of a message to an offshore team: “Regarding the matter of the release. We handled the bug. Please confirm. Just in case, please do not deploy. We will consider the schedule.” Facts: the release is v2.4; the bug was a timezone error in invoice dates, fixed in PR #618; you want a review by Thu 12:00 JST; deploying before review could send wrong invoices; you will confirm the new date by Fri.',
      hint: 'Use the test “who does what, by when?” on every sentence. Put the topic and the ask in the first line.',
      solution: [
        'Subject: v2.4 release: review needed by Thu 12:00 JST',
        '',
        'We fixed the timezone error in invoice dates (PR #618). Could you review it by Thu 12:00 JST?',
        'Please do not deploy before the review: the old code can send invoices with wrong dates.',
        'We will confirm the new release date by Fri.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-async-handoff': {
    quiz: [
      { q: 'Tokyo works 09:00–18:00 JST (UTC+9) and Bengaluru 09:30–18:30 IST (UTC+5:30). How long do their work hours overlap?', o: ['3.5 hours', '5 hours', '6.5 hours', '9 hours'], a: 1,
        why: 'In UTC: Tokyo 00:00–09:00, Bengaluru 04:00–13:00. The overlap is 04:00–09:00 UTC = 5 hours (13:00–18:00 JST).' },
      { q: 'Priya sends a question at <b>18:00 IST</b>. Tokyo opens at 09:00 JST the next day. How long does the question wait?', o: ['3.5 hours', '9 hours', '11.5 hours', '15 hours'], a: 2,
        why: '18:00 IST = 12:30 UTC. 09:00 JST = 00:00 UTC the next day. 12:30 → 24:00 = 11.5 hours.' },
      { q: 'Which line makes a decision possible without a live reply?', o: ['Let me know what you think.', 'Ping me if questions.', 'We need to discuss the retry limit.', 'Limit 5 or 8 retries? I suggest 5. No reply by 10:00 JST → I go with 5.'], a: 3,
        why: 'Options, a recommendation and a default with a time: silence no longer blocks the work.' },
      { q: 'What is the best use of the shared overlap hours?', o: ['Live talk for decisions that need discussion', 'Reading status updates aloud', 'Writing the handoff note', 'Nothing special'], a: 0,
        why: 'Status and handoffs travel well in writing. Keep the few shared hours for questions that need a real conversation.' }
    ],
    tryit: {
      task: '<b>Write an end-of-day handoff.</b> You are in Tokyo, handing over to Bengaluru. Facts: you finished the new invoice PDF layout (PR #640, merged, on staging since 17:20 JST); the Japanese font is still missing in the PDF (next task; font file in /assets/fonts); the production deploy waits for sign-off from finance (asked Sato-san, TCK-3381); open question: A4 only, or A4 and Letter? You suggest A4 only for now. Write Done, Next, Blocked and Decision.',
      hint: 'Each line answers one of the questions the other side would ask. The Decision line needs options, your pick and a default with a time and zone.',
      solution: [
        'Done: New invoice PDF layout merged (PR #640); on staging since 17:20 JST.',
        'Next: Add the Japanese font to the PDF; the file is in /assets/fonts.',
        'Blocked: Production deploy waits for finance sign-off (asked Sato-san, TCK-3381).',
        'Decision: A4 only, or A4 and Letter? I suggest A4 only for now. No reply by 10:00 JST → I go with A4 only.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
