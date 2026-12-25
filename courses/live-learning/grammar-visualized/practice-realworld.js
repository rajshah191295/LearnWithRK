/* Japanese Grammar Visualized track: "Check yourself" quizzes and Try-it tasks for the Real-world lessons.
 * Every message, spec and question is original, written for this track. Companies and people are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gv-deadline-particles': {
    quiz: [
      { q: '「金曜日までに見積もりを送ってください。」 When can you send it?', o: ['Only on Friday', 'Any time up to the end of Friday', 'Every day until Friday', 'After Friday'], a: 1,
        why: 'までに sets a deadline for a one-off action: any time up to Friday.' },
      { q: 'Which sentence means “I will be in the office until 8 p.m.”?', o: ['夜8時までにオフィスにいます。', '夜8時にオフィスにいます。', '夜8時からオフィスにいます。', '夜8時までオフィスにいます。'], a: 3,
        why: 'Being somewhere lasts, so it takes まで (until).' },
      { q: 'Dan wrote 「水曜日まで確認します」. What did the client probably expect instead?', o: ['水曜日までに確認結果をお送りします。', '水曜日から確認します。', '水曜日に確認しません。', '水曜日まで確認しました。'], a: 0,
        why: 'まで suggests the checking goes on until Wednesday; the client wants results by Wednesday: までに + a result.' },
      { q: 'What is the safest way to confirm a deadline with a client?', o: ['はい。', 'わかった。', '承知しました。金曜日の17時までにお送りします。', '金曜日まで送ります。'], a: 2,
        why: 'Repeat date, hour and particle with a business phrase and a humble verb, so any mix-up shows at once.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client writes 「来週の水曜日までにテスト結果を共有してください」. Write a two-line reply confirming the deadline, and add that your team will test from Monday until Tuesday.',
      hint: 'Use 承知しました, repeat 水曜日 + までに with a time, then から … まで for the testing window.',
      solution: '承知しました。テスト結果は来週水曜日の15時までにお送りします。月曜日から火曜日までテストを行います。 — Understood. We will send the test results by 3 p.m. next Wednesday. We will test from Monday to Tuesday.',
      lang: 'notes'
    }
  },
  'gv-request-ladder': {
    quiz: [
      { q: 'Which request is the usual business default toward a manager or client?', o: ['見て。', '見てください。', '見ていただけますか。', '見てもらう？'], a: 2,
        why: '〜ていただけますか uses the humble いただく and a question: polite without being heavy.' },
      { q: 'Why does 〜てください sound risky toward your manager?', o: ['It is casual slang', 'It is still an instruction, not a favour', 'It is grammatically wrong', 'It sounds sarcastic'], a: 1,
        why: '〜てください is polite in form but tells the person what to do. Toward seniors, ask for a favour instead.' },
      { q: 'What does the negative in 見ていただけないでしょうか add?', o: ['Extra softness: it leaves more room to say no', 'It means you do not want them to look', 'It makes it casual', 'It turns it into an order'], a: 0,
        why: 'A negative question with でしょうか is the softest everyday rung, for big favours.' },
      { q: 'Which is the best way to suggest plan A to a client?', o: ['A案にしたらどうですか。', 'A案にしてください。', 'A案にしてはいかがでしょうか。', 'A案にしてあげます。'], a: 2,
        why: 'いかがでしょうか is the polite form of どうですか and suits clients.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You need your section chief to approve a purchase today, which is short notice. Write a three-line chat message: cushion phrase, reason, and the request at the right rung.',
      hint: 'Start with a cushion such as お忙しいところ恐縮ですが, give the reason, then use 〜ていただけないでしょうか because it is a big, urgent ask.',
      solution: '課長、お忙しいところ恐縮ですが、明日の納品に必要な部品の購入申請を出しました。急で申し訳ありませんが、本日中に承認していただけないでしょうか。よろしくお願いいたします。 — Sorry to bother you when you are busy. I have submitted a purchase request for parts we need for tomorrow’s delivery. I am sorry for the short notice, but could you possibly approve it today?',
      lang: 'notes'
    }
  },
  'gv-reading-specs': {
    quiz: [
      { q: 'The spec says 5回続けて間違えた場合は、30分間ロックする. A user fails 3 times, logs in correctly, then fails 2 more times. What happens?', o: ['The account locks for 30 minutes', 'The account locks for 10 minutes', 'Nothing: the failures were not 5 in a row', 'The account is deleted'], a: 2,
        why: '続けて means in a row; the correct login breaks the series, so no lock.' },
      { q: 'What does 記号は入れなくてもよい mean?', o: ['Symbols must not be used', 'Symbols must be used', 'Symbols are optional', 'Symbols are counted twice'], a: 2,
        why: '〜なくてもよい = need not. It is neither a ban (てはいけない) nor a rule (なければならない).' },
      { q: 'Break down 〜なければならない.', o: ['if it is not + it will not do = must', 'if it is + it will do = may', 'even if + not = need not', 'only + if = only'], a: 0,
        why: 'なければ (if not) + ならない (will not do): must.' },
      { q: 'For 管理者の場合のみ、ロックを解除できる, which test is most often forgotten?', o: ['An administrator unlocks the account', 'A normal user tries to unlock and is blocked', 'The login screen shows a logo', 'The password field hides the text'], a: 1,
        why: 'のみ (only) means everyone else must be blocked: always test the “no” path too.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Read this spec line: 「ファイルが10MBを超える場合は、アップロードできない。ただし、管理者の場合はアップロードしてもよい。」 Write the test cases you would run, and one question back to the client.',
      hint: 'Turn each ending into an arrow: 場合は (the condition), できない (blocked), ただし … てもよい (exception: may). Test both sides of 10 MB and both user types.',
      solution: 'Tests: (1) normal user, 9 MB → upload OK; (2) normal user, 11 MB → blocked; (3) admin, 11 MB → upload OK; (4) exactly 10 MB → OK, since 超える means “more than”. Question: 「10MBちょうどの場合はアップロードできるという理解でよろしいでしょうか。」 (Is it right that exactly 10 MB can be uploaded?)',
      lang: 'notes'
    }
  }
});
