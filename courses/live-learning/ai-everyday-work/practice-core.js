/* AI for Everyday Work track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons' data (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ai-strengths-limits': {
    quiz: [
      {
        q: 'Why can an assistant state a wrong fact with full confidence?',
        o: [
          'It is built to hide its mistakes from the user',
          'It writes the most likely-sounding words, and likely is not always true',
          'It only makes mistakes when the internet connection is slow',
          'It copies the first web page it finds, word for word'
        ],
        a: 1,
        why: 'An assistant predicts likely text. Usually likely and true match, but when they do not, the wording sounds just as sure.'
      },
      {
        q: 'Which task plays best to an assistant’s strengths?',
        o: [
          'Finding today’s exchange rate for a client invoice',
          'Telling you what your client decided in last week’s call',
          'Quoting the exact clause number from a contract it has not seen',
          'Turning your pasted meeting notes into a short summary'
        ],
        a: 3,
        why: 'Working on text you give it is a core strength. The other three need current data or private facts it does not have.'
      },
      {
        q: 'In the lesson, the likely next word for “The client meeting has moved to …” was “Friday” at 46%. What does that tell you?',
        o: [
          'That the meeting has moved to Friday',
          'That the meeting is 46% likely to happen',
          'Only that “Friday” is a common continuation; the real day must come from you or a source',
          'That the assistant has read the client’s calendar'
        ],
        a: 2,
        why: 'Probabilities describe language patterns, not your calendar. Facts about your situation have to be given or checked.'
      },
      {
        q: 'What is a good rule of thumb for using an assistant at work?',
        o: [
          'It drafts, you decide, and the cost of a mistake sets how much you check',
          'Never use it for anything a client will see',
          'Use it only after you have written the full text yourself',
          'Trust it for facts, but not for writing'
        ],
        a: 0,
        why: 'Use it widely for drafts and ideas, keep the decisions, and scale your checking to the stakes. “Never for clients” wastes its biggest strength.'
      }
    ],
    tryit: {
      task: '<b>Sort your week.</b> List six tasks from a normal work week. Mark each one “good for an assistant”, “use with care” or “do it myself”, with a short reason.',
      hint: 'Ask of each task: is it mostly drafting or reworking text, or does it depend on current facts, exact numbers or private context?',
      solution: '# Model answer\n- Draft the weekly client update → good: drafting, I add the facts\n- Summarise the 40-page tender → good: text I give it; I check key numbers\n- Brainstorm workshop ideas → good\n- Find this month’s price of a supplier part → use with care: needs a current source\n- Calculate the quarterly bonus pool → use with care: I redo every figure\n- Decide which candidate to hire → do it myself: a decision about people',
      lang: 'notes'
    }
  },

  'ask-good-questions': {
    quiz: [
      {
        q: 'Aiko’s one-line request got a 320-word “Dear Sir or Madam” email. What was the main problem?',
        o: [
          'The assistant was too slow',
          'The request left out the goal, reader, context and format, so it guessed',
          'Emails should never be written with an assistant',
          'She should have asked in capital letters'
        ],
        a: 1,
        why: 'A vague request forces a generic answer. Giving the five parts removed the guessing.'
      },
      {
        q: 'Which of these is the <b>context</b> part of the request?',
        o: [
          'Under 120 words, with a subject line',
          'Polite, no blame',
          'Mr Tanaka, marketing manager, reads on his phone',
          'Feedback is 3 days late; friendly project; launch is 1 May'
        ],
        a: 3,
        why: 'Context is the facts the assistant cannot know. The others are format, tone and audience.'
      },
      {
        q: 'You are not sure what details the assistant needs. What is a good move?',
        o: [
          'Ask it to ask you up to 3 questions before it writes',
          'Send the vague request and accept the result',
          'Paste every email from the last year into the chat',
          'Give up and write it all by hand'
        ],
        a: 0,
        why: 'Letting it ask questions surfaces the gaps quickly. Pasting everything adds noise and may break data rules.'
      },
      {
        q: 'Which quick test tells you a request is clear enough?',
        o: [
          'It is longer than 200 words',
          'It uses technical terms',
          'A new colleague could do the task from your words alone',
          'It contains the word “please”'
        ],
        a: 2,
        why: 'If a capable newcomer would still have to guess, the assistant will guess too.'
      }
    ],
    tryit: {
      task: '<b>Rewrite the request.</b> “Write something for the team about the new expenses process.” Rewrite it with all five parts: goal, context, audience, format, tone and limits.',
      hint: 'Invent the missing facts: what changed, from when, who reads it, how long, and what to avoid.',
      solution: '# Model answer\nGoal: tell the team how to claim expenses under the new process from 1 April, so claims are not rejected.\nContext: receipts now go in the finance app, not by email; claims are due by the 5th of each month; taxi rides need a reason.\nAudience: 25 consultants, busy, mostly read on phones.\nFormat: a Slack post under 120 words, 3 bullets, a link placeholder [LINK].\nTone and limits: friendly, no blame for past mistakes, do not invent rules beyond these three.',
      lang: 'notes'
    }
  },

  'iterate-drafts': {
    quiz: [
      {
        q: 'Aiko said “Make it better.” What happened, and why?',
        o: [
          'The draft became perfect, because the assistant knew what she meant',
          'The draft got new words but the same problems, because there was no target',
          'The assistant refused, because the request was rude',
          'The draft got longer, because “better” always means more detail'
        ],
        a: 1,
        why: 'Vague feedback gives nothing to aim at. Specific feedback (cut, add, change, with targets) moved it from 2 to 4 checks.'
      },
      {
        q: 'Which feedback is most specific?',
        o: [
          '“More professional, please.”',
          '“I don’t like it.”',
          '“Shorter.”',
          '“Cut to under 200 words; add next steps with an owner and a date each.”'
        ],
        a: 3,
        why: 'It names what to cut and add, with measurable targets that you can check.'
      },
      {
        q: 'Draft v2 had 260 words and passed 4 of 5 checks. Which check failed?',
        o: ['Under 200 words', 'On topic', 'Next steps with owners', 'Plain, calm tone'],
        a: 0,
        why: '260 is over the 200-word limit. v3 at 180 words passed all five.'
      },
      {
        q: 'A long chat keeps bringing back a mistake you fixed earlier. What should you do?',
        o: [
          'Keep repeating the correction until it sticks',
          'Switch the whole task to doing it by hand forever',
          'Start a fresh conversation with the best version and your checklist',
          'Ask the same question again, word for word'
        ],
        a: 2,
        why: 'A long thread can drift. A fresh start with only the best version and the rules usually fixes it.'
      }
    ],
    tryit: {
      task: '<b>Write your checklist.</b> You will ask an assistant for a one-page summary of a project for a new team member. Write a 5-point checklist for “good”, then one round of specific feedback for a draft that is 2 pages long and full of jargon.',
      hint: 'Make each point testable: a length, a structure, a reader, a must-have item, a tone.',
      solution: '# Model answer\nChecklist:\n- One page (under 400 words)\n- Sections: goal, people, timeline, open risks\n- No unexplained acronyms\n- Names who to ask for what\n- Friendly, welcoming tone\nFeedback: “Cut to under 400 words using the four sections above. Explain or remove every acronym. Add a ‘who to ask’ line with three names. Keep the friendly tone.”',
      lang: 'notes'
    }
  },

  'check-answers': {
    quiz: [
      {
        q: 'The plan said 3 teams × 14 people = 52 seats. What is the right check, and the right number?',
        o: ['Ask the assistant “are you sure?”; 52', 'Redo the sum yourself; 42', 'Trust it, it is a computer; 52', 'Round up to be safe; 60'],
        a: 1,
        why: '3 × 14 = 42. A real check uses something outside the conversation, such as a calculator or your own sum.'
      },
      {
        q: 'Room Asahi was listed as holding 60, but the facilities list says 40. What does this show?',
        o: [
          'The facilities list must be out of date',
          'Rooms always hold more than listed',
          'The date was wrong too',
          'The assistant guessed an internal fact it never had; check internal facts against your own source'
        ],
        a: 3,
        why: 'It had no access to the facilities list, so 60 was an estimate. With 42 people, a 40-seat room is too small.'
      },
      {
        q: 'The date check found that 2 March 2027 really is a Tuesday. Was the check wasted?',
        o: [
          'Yes, checks only matter when they find errors',
          'Yes, dates never need checking',
          'No, a check that confirms a claim lets you stand behind it',
          'No, because the assistant will now remember the date'
        ],
        a: 2,
        why: 'Checking is about confidence, not only about finding mistakes.'
      },
      {
        q: 'How much should you check an answer that goes into a client proposal with prices?',
        o: [
          'Every claim, and ask a colleague to review it',
          'A quick skim is enough',
          'Only the numbers that look strange',
          'Nothing, if the text reads well'
        ],
        a: 0,
        why: 'Clients, money and law are high stakes: check every claim and get a second reader. Skimming is for low-stakes idea lists.'
      }
    ],
    tryit: {
      task: '<b>Check this answer.</b> An assistant wrote: “Your 4-day Osaka trip (Mon 8 to Thu 11 March 2027) for 5 people costs ¥28,000 a night × 3 nights = ¥74,000, and the hotel is 5 minutes from the office.” List what you would check and how.',
      hint: 'Use the four checks: numbers, dates, facts, fit. Is the price per person or per room?',
      solution: '# Model answer\n- Numbers: 28,000 × 3 = 84,000, not 74,000. Is ¥28,000 per room or per person? For 5 people it could be ×5.\n- Dates: check a calendar that 8 March 2027 is a Monday and 11 March a Thursday (they are); Mon to Thu is 3 nights.\n- Facts: the hotel price and the “5 minutes” come from the hotel’s own site and a map, not the assistant.\n- Fit: did I ask for 5 people and those dates? Stakes: medium (company money), so check every number.',
      lang: 'notes'
    }
  }
});
