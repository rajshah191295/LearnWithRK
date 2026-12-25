/* Psychology Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lesson data in core.js. People and companies are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'perception': {
    quiz: [
      { q: 'A shape reads as <b>B</b> between A and C, but as <b>13</b> between 12 and 14. What explains this?',
        o: ['The eye sends a different signal each time', 'Top-down processing: context changes the interpretation', 'Bottom-up processing: the raw edges change', 'A memory error after the picture is gone'], a: 1,
        why: 'The pixels are identical, so the signal is the same. Context and expectation (top-down) decide how the brain reads it.' },
      { q: 'Twelve dots are spaced evenly, then the columns are moved into pairs. People now see two groups. Which principle is this?',
        o: ['Similarity', 'Closure', 'Proximity', 'Figure and ground'], a: 2,
        why: 'Proximity: things that are close together are seen as a group. Similarity would need the dots to look alike, for example by colour.' },
      { q: 'Which best describes <b>perception</b>?',
        o: ['A direct, camera-like copy of the world', 'Only the signals the sense organs pick up', 'Sensing plus the brain’s interpretation, a best guess', 'Remembering what you saw yesterday'], a: 2,
        why: 'Sensation picks up signals; perception organises and interprets them. The result is a best guess, not a recording.' },
      { q: 'A designer places the “Delete” button right next to “Save” in the same style. What risk does Gestalt grouping predict?',
        o: ['Users treat them as one related group and click the wrong one', 'Users will not see either button', 'Users read the labels faster', 'Nothing, because labels override grouping'], a: 0,
        why: 'Close, alike items are seen as belonging together. Separate risky actions by space, colour or both.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team’s weekly dashboard shows a line rising from 40 to 46 on an axis that starts at 38. Two managers read it as “sales are booming”. Using the lesson, list two things that shape how they read it and one change you would make.',
      hint: 'Think about context (top-down) and about what the raw picture shows (bottom-up).',
      solution: 'Shaping factors: (1) the cut axis makes a 15% rise look huge, a bottom-up signal that misleads; (2) the managers expect good news after a campaign, a top-down expectation. Change: start the axis at zero or label the real change (+6, +15%) next to the line, so the picture and the number agree.',
      lang: 'notes'
    }
  },
  'memory-model': {
    quiz: [
      { q: 'About how many chunks can working memory hold at once, by modern estimates?',
        o: ['About 4', 'About 20', 'Unlimited, for a short time', 'Exactly 7'], a: 0,
        why: 'Newer research suggests about 4 chunks. The older “7 ± 2” figure counted items without controlling for chunking.' },
      { q: 'The phone number 08044172390 has 11 digits. Why is it easier to hold as 080-4417-2390?',
        o: ['It has fewer digits', 'Chunking turns 11 items into 3 meaningful units', 'Hyphens are stored in long-term memory', 'Sensory memory lasts longer for numbers'], a: 1,
        why: 'The digits are the same, but grouped into 3 chunks they fit inside the small working memory.' },
      { q: 'In the illustrative model, recall with no review is 10% on day 7. What is the main lesson of the forgetting curve?',
        o: ['Forgetting is steady and slow', 'Most forgetting happens long after learning', 'Recall drops fastest soon after learning, so early review helps', 'Reviewing more than once does not help'], a: 2,
        why: 'Forgetting is steep at first and slows later. Reviewing early, then at longer gaps, keeps recall high.' },
      { q: 'Which study habit uses <b>retrieval</b> best?',
        o: ['Re-reading the chapter three times', 'Highlighting every key sentence', 'Closing the book and writing down what you remember', 'Listening to a summary while doing other work'], a: 2,
        why: 'Pulling information out of memory (the testing effect) strengthens it more than looking at it again.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaito must learn 12 new product codes for a client meeting in two weeks. He plans to re-read the list the night before. Suggest a better plan using chunking and spaced retrieval.',
      hint: 'Group the codes, and pick review days with growing gaps, starting soon.',
      solution: 'Group the 12 codes into 3–4 chunks by product family and give each group a meaning (for example, “80-series = cameras”). Day 1: learn, then self-test from memory. Review by writing them from memory on days 2, 4, 7 and 12, checking errors each time. Spend extra time only on the codes he misses.',
      lang: 'notes'
    }
  },
  'attention': {
    quiz: [
      { q: 'In the lesson, two 30-minute tasks swapped every 5 minutes took 71 minutes. Where did the extra 11 minutes come from?',
        o: ['Each task became harder', 'Eleven switches at about 1 minute each', 'Breaks between tasks', 'Working memory filling up'], a: 1,
        why: '60 minutes of work in 12 blocks means 11 switches. At about 1 minute per switch (an example figure), that adds 11 minutes.' },
      { q: 'What is <b>inattentional blindness</b>?',
        o: ['Not seeing something visible because attention is on a task', 'Losing eyesight from screen use', 'Forgetting what you saw yesterday', 'Seeing things that are not there'], a: 0,
        why: 'Attention filters heavily. When it is busy with a task, clearly visible but unexpected things can go unnoticed.' },
      { q: 'You ignore a nearby conversation until someone says your name. What does this show?',
        o: ['Attention fully blocks unattended sound', 'Unattended input is still partly processed, and important signals break through', 'Hearing is better than seeing', 'Multitasking is efficient'], a: 1,
        why: 'This is the cocktail party effect: the filter is not total; personally important signals can pull attention.' },
      { q: 'Which change best protects focus for a hard report?',
        o: ['Keep chat open so you reply fast', 'Switch between the report and email every 10 minutes', 'Block 90 minutes, turn off alerts, batch messages after', 'Work with background video for energy'], a: 2,
        why: 'Single-tasking with fewer interruptions cuts switch costs and errors. Messages can be handled in a batch.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A support team gets 40 chat alerts an hour, and agents say they keep missing the one urgent ticket type, “payment failed”. Using the lesson, propose two changes.',
      hint: 'Think about how much reaches the spotlight, and how to make the key signal break through.',
      solution: '(1) Cut noise: mute or bundle routine alerts into a summary every 15 minutes, so attention is not spent on them. (2) Make the urgent signal distinct: a separate sound and colour only for “payment failed”, shown where agents already look, and test that people notice it while busy.',
      lang: 'notes'
    }
  }
});
