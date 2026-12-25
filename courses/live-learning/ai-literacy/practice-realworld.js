/* AI Literacy for Non-engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons' data. People, companies, prices and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'adopt-ai-tool': {
    quiz: [
      { q: 'What should come <b>first</b> when deciding on an AI tool?',
        o: ['A clear problem and how you will measure “better”', 'Signing a one-year contract to get a discount',
          'Asking which tool competitors use', 'Training everyone on the tool'], a: 0,
        why: 'Without a problem and a measure, you cannot tell whether the tool helps.' },
      { q: 'Why did the pilot compare 600 emails <b>with</b> the tool and 600 <b>without</b>?',
        o: ['To use up the free trial', 'To make the vendor happy',
          'To see the real difference, not just a feeling that it is faster', 'Because the tool only works on 600 emails'], a: 2,
        why: 'A comparison group shows how much of the change comes from the tool: 9.0 vs 6.0 minutes per email.' },
      { q: 'The pilot found 9 of 40 complaint drafts had to be rewritten. What did the team do?',
        o: ['Cancelled the whole tool', 'Ignored it, because the average was good',
          'Asked customers to complain less', 'Approved the tool but not for complaints'], a: 3,
        why: 'Knowing where a tool fails lets you set limits instead of rejecting a tool that helps elsewhere.' },
      { q: 'Which decision best matches the evidence?',
        o: ['Go everywhere, with no human review', 'Go with limits: human review of every email, no complaints or legal issues, review in 3 months',
          'No-go, because AI can make mistakes', 'Wait a year for a better tool'], a: 1,
        why: 'Time fell 33% with quality about the same, risks were checked, and limits cover the weak spots.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your HR team wants an AI tool that summarises job interviews from recordings. Write a one-page decision plan: problem, pilot, measures, risks, and the limits you expect.',
      hint: 'Interviews involve personal data and decisions about people. What would you measure, and what must stay human?',
      solution: 'Problem: interviewers spend 30 minutes writing notes after each interview. Pilot: 2 teams, 4 weeks, 20 interviews with the tool and 20 without, with candidates’ consent. Measures: time to write notes, accuracy checked by the interviewer, missing points. Risks: candidate personal data (contract, storage, no training on our data, legal review), bias in summaries. Limits: the summary is only a draft, the interviewer edits and signs it, the tool never scores or ranks candidates, review after 3 months.',
      lang: 'notes'
    }
  },
  'explain-ai-customers': {
    quiz: [
      { q: 'Why did the first draft reply make Yuki <b>more</b> worried?',
        o: ['It was too short', 'It used hype and jargon and said nothing about a person deciding',
          'It was written in English', 'It promised a refund'], a: 1,
        why: '“AI-powered engine… instantly” sounds like a machine decides alone, and gives no human route.' },
      { q: 'Which is <b>not</b> one of the five things a good explanation covers?',
        o: ['What the AI does and does not do', 'Where a person decides',
          'How the AI model was built, in technical detail', 'How to reach a person'], a: 2,
        why: 'Customers need what affects them: what it does, who decides, how to reach someone, what data it uses. Not the technology.' },
      { q: 'Which sentence is the best plain explanation?',
        o: ['A computer program checks your documents are complete; a person makes every decision to refuse a claim.',
          'Our proprietary neural engine optimises outcomes.', 'The AI is always fair and never makes mistakes.', 'Please do not worry about technical matters.'], a: 0,
        why: 'It says what the program does and where a person is responsible, in everyday words.' },
      { q: 'Why avoid promising “never wrong” or “totally unbiased”?',
        o: ['Customers do not read promises', 'It is too long',
          'Lawyers like longer sentences', 'No AI can guarantee that, so the promise breaks trust when a mistake happens'], a: 3,
        why: 'Over-promising sets up a later disappointment. Honest limits plus a human route build trust.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your bank’s app now uses AI to flag unusual card payments and sometimes blocks them. Write a 4-sentence explanation for the FAQ page.',
      hint: 'Cover what it does, what it does not do, where a person helps, and how to reach someone.',
      solution: 'Our app uses a computer program to spot card payments that look unusual for you, such as a large purchase abroad. If it is unsure, it may pause the payment and send you a message to confirm. It does not close your account or decide on loans; our staff handle those decisions. If a payment was paused by mistake, tap “Talk to us” or call the number on your card and a person will help.',
      lang: 'notes'
    }
  },
  'misinformation-case': {
    quiz: [
      { q: 'What should the team do <b>before</b> responding to the fake post?',
        o: ['Repost it with a “FAKE” label', 'Delete their own social media accounts',
          'Verify: check the source, the image and a second channel', 'Ignore it, it will go away'], a: 2,
        why: 'A quick check avoids reacting to something true, or confirming something false.' },
      { q: 'Which clue showed the image was likely AI-made?',
        o: ['Garbled sign text, a building that is not theirs, and no earlier copies online', 'It was posted in the morning',
          'It had many shares', 'It showed fire'], a: 0,
        why: 'Odd details plus a reverse image search with no earlier copies point to a new, made-up image.' },
      { q: 'Shares grew by 4,700 in the half hour before the statement and 1,700 after. What does that suggest?',
        o: ['Statements make fakes spread faster', 'The numbers are unrelated',
          'Nothing can slow a fake', 'A fast, clear statement on official channels helped slow the spread'], a: 3,
        why: 'The growth dropped after the statement while its views climbed to 15,000 by 12:00.' },
      { q: 'Why did the team <b>not</b> repost the fake image, even to debunk it?',
        o: ['Because it was too small', 'Because every repost spreads the fake further; describe it and link to the facts instead',
          'Because the law forbids it everywhere', 'Because the image was too dark'], a: 1,
        why: 'Even a “FAKE” label puts the image in front of more people. Point to the facts instead.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A realistic fake voice message of your CEO, announcing layoffs, is spreading among staff chats. Write the first 3 actions and a 3-sentence holding statement.',
      hint: 'Verify through a trusted channel first. Who needs to hear the facts first: staff or the public?',
      solution: 'Actions: 1. Confirm with the CEO’s office directly that the message is fake. 2. Send a short message to all staff through the official internal channel, and brief managers. 3. Report the message, ask staff not to forward it, and keep monitoring. Statement: “A voice message claiming to be from our CEO about layoffs is fake. There is no such plan. Please don’t forward it, and check our official channels for any company news.”',
      lang: 'notes'
    }
  }
});
