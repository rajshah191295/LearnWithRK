/* Prompt Engineering track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'what-is-a-prompt': {
    quiz: [
      { q: 'Kenta’s first prompt was “Write a post about our new drink.” Why was the post so generic?',
        o: ['The model was too small for the task', 'The drink, price and taste were only in Kenta’s head, so the model guessed', 'Instagram posts cannot be written by a model', 'The prompt was not polite enough'], a: 1,
        why: 'The model only sees the text it is sent. Facts that stay in your head do not exist for it, so it fills the gaps with generic guesses.' },
      { q: 'Which part of a prompt is “Barista notes: bright citrus, smooth, light”?',
        o: ['Instruction', 'Format', 'Role', 'Input'], a: 3,
        why: 'Input is the material to work on: notes, a report, data. The instruction says what to do with it, and the format says how the answer should look.' },
      { q: 'After the four parts were added, the post met 5 of 5 needs. What changed?',
        o: ['Only the prompt', 'The model was retrained on café posts', 'The model learned from the first attempt', 'The model was given more time to think'], a: 0,
        why: 'Same model, new prompt. Better output came from giving the model the instruction, context, input and format it needed.' },
      { q: '“Under 50 words. End with ‘See you at the counter!’” belongs to which part?',
        o: ['Context', 'Input', 'Format', 'Instruction'], a: 2,
        why: 'Length and a fixed ending describe the shape of the answer, which is the format. Context is facts and background.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your manager writes: “Write an email about the office move.” Rewrite it as a full prompt with an instruction, context, input and format. Invent the facts you need.',
      hint: 'List what only you know: who reads the email, the date, the new address, what people must do. Then say how long the email should be.',
      solution: 'Instruction: Write an email to all staff announcing our office move.\nContext: We are Mori Design (40 people). We move on Monday 3 March to 5F, Kita Building, 2-1-1 Kita. The old office closes Friday 28 February at 18:00.\nInput: Facilities notes: pack desks by Thursday; boxes are at reception; new door cards are handed out on Monday at 9:00.\nFormat: Under 150 words. A one-line subject, then 3 bullets for what staff must do, then a contact line.',
      lang: 'notes'
    }
  },
  'clear-instructions': {
    quiz: [
      { q: 'What is the new-colleague test?',
        o: ['Asking a new colleague to write the prompt for you', 'Reading the prompt as a smart newcomer with no other information, and noting what they would ask', 'Testing the model on questions a new employee would ask', 'Checking the prompt is short enough for a newcomer to read'], a: 1,
        why: 'Every question a smart newcomer would need answered is a gap. The model fills gaps with guesses, so you answer them in the prompt.' },
      { q: 'Aiko’s first prompt left 4 guesses. Which line removed the guess about length?',
        o: ['“Start with whether customers were affected.”', '“Summarize the attached incident report for our sales team.”', '“Use everyday words a customer would use.”', '“Write 3 bullet points, one short sentence each.”'], a: 3,
        why: 'A number of bullets and sentences is a clear length. The other lines answer the questions about focus, reader and words.' },
      { q: 'Why is “Use everyday words a customer would use” better than “Don’t be technical”?',
        o: ['It gives the model a target to aim for, not only something to avoid', 'Models ignore every sentence that contains “don’t”', 'It is shorter', 'Negative sentences are not allowed in prompts'], a: 0,
        why: 'Models can follow a don’t, but a don’t still leaves them to guess what to write. A positive instruction names the target. Use don’ts only for real limits.' },
      { q: 'A prompt says “Make this report better.” What is the best first fix?',
        o: ['Add “please” and “thank you”', 'Repeat “better” three times', 'Say who it is for and what “better” means: shorter, clearer, or more detail', 'Ask the model to choose the audience'], a: 2,
        why: '“Better” has no target. Naming the reader and the kind of change turns a guess into a clear task.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Apply the new-colleague test to this prompt: “Write release notes for version 2.4.” List the questions a newcomer would ask, then write a clear version.',
      hint: 'Ask: for whom (users or developers)? How long? What matters most? What words or tone? What must be left out?',
      solution: 'Questions: Who reads them? How many items? What matters most? What style? Anything to leave out?\nClear prompt: Write release notes for version 2.4 of our mobile banking app, for everyday customers. Use 4 bullets, one sentence each. Start with the feature customers asked for most: card freeze in one tap. Use plain, friendly words. Leave out internal ticket numbers and bug-fix details.',
      lang: 'notes'
    }
  },
  'context-and-roles': {
    quiz: [
      { q: 'With only a role, the bot said there was a ¥3,000 fee. Why?',
        o: ['The role told it to charge fees', 'It had no facts about the policy, so it invented a plausible answer', 'Fees are standard in every phone company', 'The customer asked about a fee'], a: 1,
        why: 'A role sets the voice, not the facts. Without the real policy, the model produced something that sounded right but was made up.' },
      { q: 'Which part of the prompt gave the bot the real facts?',
        o: ['The role', 'The audience', 'The goal', 'The background'], a: 3,
        why: 'Background (context) holds the facts and policies. The goal says what a good reply achieves, and the audience sets length and style.' },
      { q: 'In a chat app, where does “You are a friendly support agent for Kumo Mobile” usually go?',
        o: ['In the system message, set once by the app', 'In every customer’s message', 'In the model’s training data', 'At the end of the reply'], a: 0,
        why: 'Role and rules that apply to every turn go in the system message. Each customer question arrives as a user message.' },
      { q: 'After the context was added, how many real facts did the reply use?',
        o: ['1 of 3', '2 of 3', '3 of 3', '0 of 3'], a: 2,
        why: 'All three facts appeared: free inside Japan, change it in the app, 1 business day. The tone stayed just as friendly.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the system prompt for a bot that answers staff questions about travel expenses at a fictional company. Include a role, background facts, a goal and the audience.',
      hint: 'Invent 3 short policy facts. Add what the bot should do when a question is not covered.',
      solution: 'Role: You are the travel-expenses helper for Tani Trading staff.\nBackground: Hotel limit is ¥15,000 a night. Train travel is economy class, except trips over 4 hours. Claims go in the Expenses app within 30 days, with receipts.\nGoal: Answer in one reply so staff can file the claim without asking finance. If the policy does not cover a question, say so and give the finance team email.\nAudience: Busy staff, often on a phone. Max 4 short sentences.',
      lang: 'notes'
    }
  },
  'output-format': {
    quiz: [
      { q: 'Why was the first, paragraph answer hard to use?',
        o: ['It had wrong prices', 'It was too short', 'It was in the wrong language', 'The numbers were buried in sentences, so Ren had to hunt for them'], a: 3,
        why: 'The paragraph was correct but slow to read: comparing means finding each number inside the text. A table lines them up.' },
      { q: 'Using the rule “cheapest with at least 2 years’ warranty”, which vendor wins?',
        o: ['Sora Systems at ¥124,000', 'Nami Tech at ¥119,000', 'Asahi PC at ¥128,000', 'None of them'], a: 0,
        why: 'Nami Tech is cheapest but has only 1 year of warranty, so it is out. Of the other two, Sora Systems (¥124,000) is cheaper than Asahi PC (¥128,000).' },
      { q: 'What did “No other text” fix?',
        o: ['Wrong numbers in the table', 'A chatty closing line after the answer', 'A missing column', 'The order of the rows'], a: 1,
        why: 'A limit removes polite filler, so the output is only what was asked for and is easier to read or pass to another tool.' },
      { q: 'What is the main advantage of giving a template?',
        o: ['The model answers faster', 'It replaces the need for an instruction', 'The model copies the exact layout, so every answer has the same shape', 'It makes the answer longer'], a: 2,
        why: 'A template shows rather than describes the shape. Same shape every time means people and scripts can read and check it reliably.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You get a weekly team update from the model as one long paragraph. Write a format section for the prompt so each update has the same shape.',
      hint: 'Pick 3 or 4 fixed sections with headings, a length limit for each, and add a short template.',
      solution: 'Format:\nUse exactly these sections, in this order, with no other text:\nDone: up to 3 bullets\nNext week: up to 3 bullets\nBlockers: 1 bullet, or “None”\nTemplate:\nDone:\n- …\nNext week:\n- …\nBlockers:\n- …',
      lang: 'notes'
    }
  }
});
