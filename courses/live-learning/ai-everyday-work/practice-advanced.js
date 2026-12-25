/* AI for Everyday Work track — "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'reusable-templates': {
    quiz: [
      {
        q: 'In Aiko’s status-report template, which slot changes every week?',
        o: ['Role', 'Format', 'Context', 'Checks'],
        a: 2,
        why: 'Context holds this week’s notes, the facts the assistant cannot guess. Role, task, format and checks are the fixed frame.'
      },
      {
        q: 'Aiko wants to improve her template. What is the best way?',
        o: [
          'Change one thing per version and note what changed and why',
          'Rewrite the whole template whenever a draft is weak',
          'Add every rule she can think of in one go',
          'Let each teammate keep a private copy and edit it freely'
        ],
        a: 0,
        why: 'One change at a time, with a note, shows which change helped. Big rewrites or many copies make results impossible to compare.'
      },
      {
        q: 'Runs drop from 45 to 12 minutes a week. Over 48 working weeks, roughly how much time is saved?',
        o: ['About 9.6 hours', 'About 36 hours', 'About 33 hours', 'About 26.4 hours'],
        a: 3,
        why: '45 − 12 = 33 minutes a week; 33 × 48 = 1,584 minutes = 26.4 hours. 33 is the weekly minutes, not hours.'
      },
      {
        q: 'Version 4 of a template cuts the time per run to 10 minutes, but drafts now need 3 fixes instead of 1. What should Aiko do?',
        o: [
          'Keep v4, because time is what the template is for',
          'Go back to v3: a version stays only if time and fixes both hold or improve',
          'Keep v4 and remove the review checklist to save more time',
          'Average v3 and v4 into one template'
        ],
        a: 1,
        why: 'Faster drafts that need more fixes move the work to the reviewer. Measure both, and keep a version only if neither gets worse.'
      }
    ],
    tryit: {
      task: '<b>Build a template.</b> Every Friday you send your manager a summary of support tickets closed that week. Write a reusable template with the five slots (role, context, task, format, checks), mark the slot that changes each week, and add a 3-item review checklist.',
      hint: 'Only one slot should change each week: the ticket list. Put length, layout and language in Format; put what to flag in Checks.',
      solution: '# Model answer\nRole: a support team lead writing for a busy manager\nContext: {this week’s closed tickets, pasted from the tracker}  <- changes weekly\nTask: summarise the week’s closed tickets\nFormat: 3 bullets (volume, top issue, notable fix), then one line on next week\nChecks: flag any ticket open more than 5 days; never include customer names\n\n# Review checklist\n- Ticket count matches the tracker\n- No customer names or emails\n- Top issue really is the most frequent one',
      lang: 'notes'
    }
  },

  'delegate-multistep': {
    quiz: [
      {
        q: 'Which of these is a <b>definition of done</b> Dev can check?',
        o: [
          'A really good comparison',
          '12 products, every price tagged with its file, plus a 1-page summary',
          'Whatever the client would like',
          'Use all the information you can find'
        ],
        a: 1,
        why: 'A definition of done is concrete and checkable: a count, a format and a rule (every price tagged with its file).'
      },
      {
        q: 'A wrong price slips through step 1 and is only found after step 3 (steps take 10, 15 and 20 minutes; a fix takes 5). How long does it cost to fix then?',
        o: ['5 minutes', '20 minutes', '40 minutes', '50 minutes'],
        a: 2,
        why: 'The fix (5) plus redoing steps 2 and 3 (15 + 20) = 40 minutes. At gate 1 it would have cost 5.'
      },
      {
        q: 'Which step should stay with a person, even if the assistant could do it?',
        o: [
          'Extracting prices from the supplied files',
          'Formatting the comparison table',
          'Drafting the one-page summary',
          'Sending the final comparison to the client'
        ],
        a: 3,
        why: 'Actions with real effect outside the team, such as sending, signing or paying, need a person’s decision.'
      },
      {
        q: 'Why give the assistant the exact input files instead of asking it to “find supplier prices”?',
        o: [
          'So every figure can be traced to a known source',
          'Because assistants cannot read long files',
          'Because it makes the answer shorter',
          'So the assistant can skip the gates'
        ],
        a: 0,
        why: 'Named inputs make the work checkable: each price points to a file and row you can open. Open-ended searching can bring in unknown or invented sources.'
      }
    ],
    tryit: {
      task: '<b>Plan the hand-off.</b> Your team must turn 40 survey comments into a short report for a client. Write a brief (inputs, goal, done), split the work into 3–4 steps with a gate after each, and say which step stays with a person.',
      hint: 'Start with the finish line: what must the report contain for you to call it done? Then think where an early mistake would spread.',
      solution: '# Model answer\nInputs: the 40 comments (export from the survey tool), the client’s 3 questions\nGoal: the client’s marketing lead decides what to change in the product label\nDone: 1 page, 3–5 themes, each with a count and 1 real quote, no customer names\n\n1. Group comments into themes -> gate: I read 10 comments and check their theme\n2. Count comments per theme -> gate: counts add up to 40\n3. Draft the 1-page report -> gate: every quote is real and anonymous\n4. Send to the client -> a person only (me, after a final read)',
      lang: 'notes'
    }
  },

  'verify-numbers-citations': {
    quiz: [
      {
        q: 'The regions are ¥420M, ¥260M, ¥180M and ¥140M. The draft says the total is ¥1,100M. What is the right total?',
        o: ['¥1,100M', '¥1,000M', '¥960M', '¥1,040M'],
        a: 1,
        why: '420 + 260 + 180 + 140 = 1,000. Always add the parts yourself; a fluent sentence can carry a wrong sum.'
      },
      {
        q: 'Sales went from ¥900M to ¥1,000M. What is the growth?',
        o: ['10.0%', '12.0%', '9.0%', '11.1%'],
        a: 3,
        why: '(1,000 − 900) ÷ 900 = 11.1%. The base is last year (900), not this year; 10% would divide by 1,000.'
      },
      {
        q: 'A cited article cannot be found anywhere. What should happen to the claim?',
        o: [
          'Keep it, but write “about” before the number',
          'Keep it, because the assistant usually knows',
          'Remove it, or replace it with a source you have opened',
          'Move it to a footnote'
        ],
        a: 2,
        why: 'Assistants can produce citations that look real but do not exist. A claim with no source you have opened does not go out.'
      },
      {
        q: 'One line says “Kyushu: 140,000” while the others are in ¥ millions. What is the problem?',
        o: [
          'A unit mismatch: 140,000 thousand yen is ¥140M',
          'A wrong total',
          'A missing citation',
          'An old date'
        ],
        a: 0,
        why: 'The value is right but in a different unit. Mixed units make tables and totals misleading; state one unit for every line.'
      }
    ],
    tryit: {
      task: '<b>Check this paragraph.</b> “Our three stores sold 1,200, 950 and 850 units, 3,200 in total. That is up 25% on last year’s 2,400 units, and a 2018 study [1] says 70% of customers compare prices online.” List each check you would make and what you find.',
      hint: 'Add the three numbers, redo the percentage from last year’s base, and ask two questions about the study: does it exist, and how old is it?',
      solution: '# Model answer\n- Total: 1,200 + 950 + 850 = 3,000, not 3,200 -> correct it\n- Growth: (3,000 − 2,400) ÷ 2,400 = 25% -> right once the total is fixed (with 3,200 it would be 33%)\n- Study [1]: open it. If it cannot be found -> remove the claim\n- If it exists: does it really say 70%? It is from 2018 -> state the year or find newer data\n- Mark each line verified, corrected or removed before sending',
      lang: 'notes'
    }
  },

  'privacy-rules': {
    quiz: [
      {
        q: 'In Aiko’s notes, which line is <b>confidential</b>?',
        o: ['Yuzu Ponzu 500 ml', 'The cap leaked in transit', 'Kawabe discount: 18% off list price', 'Haruto Ishida'],
        a: 2,
        why: 'A negotiated client discount is deal data: confidential and need-to-know. The name is personal data, a different class.'
      },
      {
        q: 'Aiko replaces the customer’s name with “Customer A” but leaves the phone number. Is the note anonymised?',
        o: [
          'Yes, because the name is gone',
          'No: the phone number still identifies the person',
          'Yes, if the assistant is fast',
          'No, because the product name is public'
        ],
        a: 1,
        why: 'Any detail that points to one person is personal data: phone numbers, emails, ID or order numbers. Remove them all.'
      },
      {
        q: 'Which statement about Japan’s APPI is accurate?',
        o: [
          'It only applies to government offices',
          'It bans all use of AI tools at work',
          'It covers only health data',
          'It is Japan’s main law protecting personal information'
        ],
        a: 3,
        why: 'The Act on the Protection of Personal Information is Japan’s main personal-data law. For what it requires in your case, ask your legal team.'
      },
      {
        q: 'The approved assistant is down and a deadline is close. What should Aiko do with the complaint notes?',
        o: [
          'Wait or write it herself; do not switch to an unapproved tool',
          'Use her personal free account just this once',
          'Paste it into any tool, but delete the chat afterwards',
          'Ask a friend outside the company to run it'
        ],
        a: 0,
        why: 'Deadlines do not change data rules. Unapproved tools may keep or reuse what you paste, and deleting a chat may not delete the data.'
      }
    ],
    tryit: {
      task: '<b>Redact it.</b> You want help writing a reply to this note: “Ms Sato (sato.k@example.com, member no. 55821) says her delivery to 3-4-5 Minato, Tokyo arrived two days late. Our courier contract with Swiftline costs ¥2.1M a year.” Rewrite only what you would paste, and say why each item stays or goes.',
      hint: 'Ask of each detail: does the reply need it? Does it identify a person? Is it confidential company data?',
      solution: '# Model answer\nPaste: “Customer A says her delivery arrived two days late. Draft a short, polite apology.”\n- Name -> Customer A (personal)\n- Email, member number, address -> removed (personal identifiers)\n- Courier contract cost -> removed (confidential, and not needed)\n- “Two days late” -> kept: the reply needs it\nUse only the company-approved assistant.',
      lang: 'notes'
    }
  }
});
