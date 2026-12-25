/* English for Japanese Speakers track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * All sentences are original; names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'be-email': {
    quiz: [
      { q: 'Where should the request go in an English work email?', o: ['In the last paragraph, after the background', 'In the first line after the greeting', 'Only in the subject line', 'In a P.S. at the end'], a: 1,
        why: 'Readers skim the top. Put the request (or the purpose) in <b>line one</b>, then the details.' },
      { q: 'What happens to いつもお世話になっております in an English email?', o: ['Translate it as “Thank you for always being in your care.”', 'Put it in the subject.', 'Usually drop it, or use a short “Hope you’re well.”', 'Move it to the signature.'], a: 2,
        why: 'It has no job in English. Most writers drop it; a short friendly line is optional.' },
      { q: 'Which subject line is best?', o: ['Review by Thu 14 Jan: login screen design', 'Hello', 'About the screen', 'Request (important!!)'], a: 0,
        why: 'A good subject says the <b>action and the date</b>, so the reader knows what to do before opening.' },
      { q: 'In the lesson, the word-for-word email had 66 words. How many did the English version have?', o: ['66', '58', '51', '43'], a: 3,
        why: 'The rewrite had <b>43</b> words: the set phrases were dropped and the background became one concrete detail.' }
    ],
    tryit: {
      task: '<b>Rewrite the email.</b> Kenta’s draft to a client, Laura: “Thank you as always for your support. This is Kenta from Hoshino Digital. Sorry to bother you when you are busy. Regarding the test environment, we prepared it. If possible, could you kindly tell us your available time for the demo? Thank you for your consideration.” Write a subject and a short English email.',
      hint: 'What does Kenta need from Laura, and by when? Put that first. Keep one concrete detail. Drop the set phrases.',
      solution: [
        '# Model answer',
        'Subject: Demo time by Wed 20 Jan: test environment ready',
        '',
        'Hi Laura,',
        '',
        'Could you tell us a good time for the demo',
        'by Wednesday, 20 January?',
        '',
        'The test environment is ready, and the demo',
        'takes about 30 minutes.',
        '',
        'Best regards,',
        'Kenta Mori · Hoshino Digital'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-meetings': {
    quiz: [
      { q: 'In many English-speaking teams, what does silence after “Any objections?” usually mean?', o: ['“I need time to think.”', '“I agree” or “no objection”.', '“I disagree strongly.”', '“Please repeat.”'], a: 1,
        why: 'Silence is often read as <b>agreement</b>. If you have a concern, say it then.' },
      { q: 'Which phrase politely gets you a turn?', o: ['Wait, wait, wait.', 'You are wrong.', 'Sorry to jump in. Could I add something?', 'Please be quiet.'], a: 2,
        why: 'A short apology plus a question is polite and normal: <b>Sorry to jump in. Could I add something?</b>' },
      { q: 'You are not sure what “the API” means in the discussion. What do you say?', o: ['Just to check: do you mean the public API or the admin API?', 'I understand.', 'Nothing, and look it up later.', 'What?'], a: 0,
        why: 'Offer two choices so the answer is easy. Nodding when you do not understand is read as agreement.' },
      { q: 'In the lesson, the API limit was 100 calls a minute. Why was option A a risk?', o: ['The plan needed only 50 calls.', 'The limit was too high.', 'The API was free.', 'The plan needed about 150 calls a minute.'], a: 3,
        why: '150 is more than the limit of 100. A view <b>plus a number</b> changed the decision.' }
    ],
    tryit: {
      task: '<b>Prepare four lines.</b> Tomorrow’s call will decide the release date. You think Friday is too early because 20 of 60 test cases still fail. Write one line for each phrase type: get the floor, check the meaning, give a view + reason, close the loop.',
      hint: 'Use the four patterns from the notes. Put the number (20 of 60) in your reason, and give your action a day.',
      solution: [
        '# Model answer',
        '1. Sorry to jump in. Could I add something?',
        '2. Just to check: do you mean Friday in Tokyo',
        '   time or US time?',
        '3. I see a risk with Friday: 20 of 60 test cases',
        '   still fail. Could we move it to Tuesday?',
        '4. So, to confirm: we release on Tuesday, and',
        '   I’ll share the test results on Monday.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-standup': {
    quiz: [
      { q: 'Which sentence is correct?', o: ['I have finished the API yesterday.', 'I finished the API yesterday.', 'I am finished the API yesterday.', 'I finish the API yesterday.'], a: 1,
        why: 'A finished time word (<b>yesterday</b>) takes the <b>past simple</b>. The present perfect does not go with a finished time.' },
      { q: 'You already decided to open a PR this afternoon. What do you say?', o: ['I open a PR this afternoon.', 'I opened a PR this afternoon.', 'I’m going to open a PR this afternoon.', 'I have opened a PR this afternoon.'], a: 2,
        why: '<b>going to</b> is for a plan you have already made.' },
      { q: '7 of 10 tests pass. How do you report it?', o: ['The tests are about 70% done.', 'The tests are 7% done.', 'The tests are finished.', 'The tests are 10 of 7.'], a: 0,
        why: '7 / 10 = 70%. <b>about</b> shows it is an estimate.' },
      { q: 'You are waiting for access you asked for. Which line says it clearly?', o: ['Access is maybe coming.', 'I got access yesterday.', 'I will have no access.', 'I still haven’t got access to staging. Could someone from Ops help?'], a: 3,
        why: '<b>still haven’t</b> = not yet, and still waiting. Ask for help by name or team.' }
    ],
    tryit: {
      task: '<b>Write your stand-up.</b> Yesterday you fixed the login bug (LOG-88). Today you are adding tests and plan to deploy to staging at 4 p.m. You are blocked because the test data from the client has not arrived. Write the update in three or four sentences.',
      hint: 'Past simple for yesterday, present continuous for now, going to for the plan, still haven’t for the blocker. Ask someone for help.',
      solution: [
        '# Model answer',
        'Yesterday I fixed the login bug, LOG-88.',
        'Today I’m adding tests, and I’m going to deploy',
        'to staging at 4 p.m.',
        'I’m blocked: we still haven’t received the test',
        'data from the client. Mike, could you ask them',
        'about it today?'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
