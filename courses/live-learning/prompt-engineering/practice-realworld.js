/* Prompt Engineering track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in realworld.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'prompt-evals': {
    quiz: [
      { q: 'Kumo Insurance’s prompt v1 passes 31 of 40 cases and v2 passes 32. What should the team check before shipping v2?',
        o: ['Nothing: the score went up, so v2 is better', 'Which cases changed: v2 may fix some cases and break others', 'Whether v2 is shorter than v1', 'Whether Aiko’s 3 hand-picked examples still look good'], a: 1,
        why: 'A total can hide a regression. Here v2 fixed 3 cases but broke 2, so the case-by-case diff matters more than the +1.' },
      { q: 'What makes a good eval set?',
        o: ['A few easy examples the prompt writer made up', 'Only the cases the current prompt fails', 'Real, varied inputs, each with the expected behaviour and a way to check it', 'As many cases as possible, with no expected results'], a: 2,
        why: 'Real messy inputs, an expected behaviour per case and a repeatable check are what make the scores mean something.' },
      { q: 'Which check fits “the reply must not give investment advice”?',
        o: ['A rule check that flags advice in the reply, run on every version', 'A rubric score for how friendly the reply sounds', 'Reading one reply after each release', 'Asking the model if its reply was fine'], a: 0,
        why: 'A clear yes/no requirement is best as a fixed rule check; rubrics suit fuzzier things like tone.' },
      { q: 'Why keep prompts in the repo with a version for each change?',
        o: ['Models need a version number in the prompt to work', 'It makes prompts run faster', 'It hides prompts from the rest of the team', 'You can compare scores per version, review changes and roll back'], a: 3,
        why: 'Versioning gives you history, review and a one-step rollback, the same reasons code lives in version control.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team’s meeting-notes summariser has no tests. Plan a first eval set: how many cases, where they come from, what each case records, and the rule that blocks a release.',
      hint: 'Think about real inputs, the expected behaviour, one fixed rule check and one rubric, and a case-by-case comparison with the live version.',
      solution: 'Start with about 30 real meeting transcripts from the last month, including short, long and messy ones, and a few in Japanese. For each, record the input, the expected behaviour (all decisions and action items with owners, no invented facts) and the checks: a rule check that every action item has an owner and a date if one was said, plus a 1–5 rubric for accuracy. Run the live prompt to get a baseline. Release gate: the new version may ship only if no case that passed now fails and the average rubric score is not lower. Add every bug report as a new case.',
      lang: 'notes'
    }
  },
  'japanese-vs-english-prompts': {
    quiz: [
      { q: 'Ken’s prompt says only “Write a reply to the customer about the delivery delay.” Why did the model answer in casual English?',
        o: ['The model cannot write Japanese', 'The prompt did not state the output language or register, so the model guessed', 'English prompts always give English answers, whatever they say', 'The delay was too long to explain in Japanese'], a: 1,
        why: 'The model fills every gap with a guess. State the output language and the register you want.' },
      { q: 'Which pair is right for a client email?',
        o: ['尊敬語 for our own actions, 謙譲語 for the customer’s', '御中 and 様 together after the person’s name', '尊敬語 for the customer’s actions, 謙譲語 for our own', 'さん for the client to sound friendly'], a: 2,
        why: '尊敬語 raises what the other side does; 謙譲語 lowers what your side does. 様 goes after a person, 御中 after a company or team, not both.' },
      { q: 'On the team’s 20 emails: no rules 6, rules in English 17, rules in Japanese 18. What is the main lesson?',
        o: ['Stating the rules matters far more than the instruction language', 'Always write prompts in English', 'Japanese instructions are always much better', 'The eval set is too small to tell anything'], a: 0,
        why: 'The jump from 6 to 17 comes from the rules. The 1-case gap between languages is small; test on your own cases before deciding.' },
      { q: 'The rubric passed a reply with おっしゃられる. What should happen?',
        o: ['Nothing: the score passed, so it is fine', 'Switch the prompt to English', 'Remove keigo rules from the prompt', 'A native reviewer flags the double keigo and it becomes a new check'], a: 3,
        why: 'Scores miss subtle language problems. A native reviewer catches them, and each finding should become a new check in the eval set.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the rules section of a prompt that drafts a Japanese apology email to a client company’s purchasing department, contact person 佐藤さん, about an invoice error.',
      hint: 'Cover the output language and register, keigo for both sides, how to address the company and the person, and the date and punctuation format.',
      solution: 'Rules: (1) Reply in Japanese, a formal business email in です/ます. (2) Use 尊敬語 for the client’s actions and 謙譲語 for ours; avoid double keigo. (3) Address: the company’s full name, then 購買部, then 佐藤様 (no 御中 when a person is named). (4) Dates in the style the client uses, for example 2026年12月3日; full-width 、。 and no half-width katakana. (5) Open with a short apology, explain the error and the fix in two sentences, close with a standard closing line. Then test on a few past emails and have a native speaker read the output.',
      lang: 'notes'
    }
  },
  'prompt-incident': {
    quiz: [
      { q: 'Kaze Mart’s v15 is breaking chats at 11:20. What is the best first move?',
        o: ['Roll back to v14, the last version that worked', 'Rewrite the prompt live until it looks right', 'Wait for more complaints to be sure', 'Find out who made the edit'], a: 0,
        why: 'Stop the harm first. A rollback to a known good version is fast and safe; fixing forward under pressure often adds new bugs.' },
      { q: 'v15 ran for 75 minutes at 8 chats a minute, and 18% of replies could not be parsed. How many chats never reached a human?',
        o: ['75', '600', '108', '41'], a: 2,
        why: '75 × 8 = 600 chats; 18% of 600 = 108. The 41 is the number of refund promises, a different impact.' },
      { q: 'Which question belongs in a blameless postmortem?',
        o: ['Who was careless?', 'How did the system let one edit reach customers without a check?', 'Should Ren lose admin access?', 'Can we keep this quiet?'], a: 1,
        why: 'Blameless reviews look for the missing safeguards (no eval, no review, live editing), because people will always make mistakes.' },
      { q: 'Which action stops the JSON problem from silently breaking the router again?',
        o: ['Ask the model more firmly to return JSON', 'Only edit prompts at night', 'Add more examples to the prompt', 'Check the JSON in code and alert when parse errors pass 2%'], a: 3,
        why: 'Never assume the model always follows the format. Validate in code and alert, so a failure is caught in minutes, not by a customer.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your FAQ bot’s new prompt went live an hour ago and it now answers in English to Japanese customers. Write the first five things you do, in order.',
      hint: 'Stop the harm, measure, fix what customers saw, then learn without blame and add safeguards.',
      solution: '1. Roll back to the previous prompt version and confirm replies are Japanese again. 2. Measure the impact: how many chats, from when to when, any wrong answers. 3. Contact or follow up with affected customers if they were misled; tell support what happened. 4. Hold a blameless postmortem: why could the change ship without a check? 5. Actions: add the failing chats (Japanese questions) to the eval set, require an eval run and a reviewer for prompt changes, and add a language check with an alert.',
      lang: 'notes'
    }
  }
});
