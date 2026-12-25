/* AI Literacy for Non-engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'training-data': {
    quiz: [
      { q: 'What is <b>training data</b>?',
        o: ['The examples a model learned from', 'The questions users type into a chatbot',
          'The model’s list of rules written by engineers', 'A backup copy of the model'], a: 0,
        why: 'Training data is the pile of examples (text, images, labelled records) the model learned its patterns from.' },
      { q: 'ExampleBot’s data ends in March 2025. You ask about something that happened last week. What should you expect?',
        o: ['A correct answer, because it learns every day', 'It cannot know, unless a tool adds fresh information; it may still guess',
          'It will always say “I don’t know”', 'It will ask the company that made it'], a: 1,
        why: 'Events after the cut-off date are not in its data. Without a search tool it may guess, and the guess can sound confident.' },
      { q: 'Out of every 100 pages collected, 25 copies, 10 spam and 5 with personal details were removed. How many were kept?',
        o: ['40', '75', '60', '100'], a: 2,
        why: '100 − 25 − 10 − 5 = 60. Cleaning removes junk and private details, because clean data teaches better than big messy data.' },
      { q: 'Why can’t a general chatbot answer questions about PaperKite’s own price list?',
        o: ['Prices are secret by law', 'It is not smart enough for numbers',
          'It refuses to talk about companies', 'The price list was never in its training data'], a: 3,
        why: 'Company files are not part of public training data. Give it the document, or use a company tool connected to your files.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor says their HR chatbot “was trained on a huge amount of data”. Write 4 questions to ask about that data before your company buys it.',
      hint: 'Think: what kind of data, how recent, how it was cleaned, and whether it covers your country and your company’s rules.',
      solution: '1. What kinds of data was it trained on, and does it include material about Japanese labour rules? 2. What is the cut-off date, and how is it kept up to date? 3. How was personal data removed or protected? 4. Can it answer from our own HR policies, and will our documents be used to train it for other customers?',
      lang: 'notes'
    }
  },
  'why-hallucinate': {
    quiz: [
      { q: 'What is a <b>hallucination</b> in AI?',
        o: ['When the tool crashes', 'A confident answer that contains made-up facts, quotes or sources',
          'When the tool refuses to answer', 'A picture created by AI'], a: 1,
        why: 'Hallucinations sound just as confident as true answers, which is what makes them risky.' },
      { q: 'Why did the chatbot invent the third study?',
        o: ['It predicts what a citation looks like and fills gaps with plausible pieces', 'Someone hacked it',
          'The library database was wrong', 'It was trying to trick Mina'], a: 0,
        why: 'It has no intent. It joins likely pieces (surname, year, title) into something that looks right.' },
      { q: 'In Mina’s test, how often did answers contain an invented detail with the question only, and with the source plus “say if unsure”?',
        o: ['1 in 20, then 3 in 20', '0 in 20 both times', '3 in 20, then 1 in 20', '10 in 20, then 5 in 20'], a: 2,
        why: '3/20 = 15% fell to 1/20 = 5%. Much better, but not zero, so checking is still needed.' },
      { q: 'Which habit protects you best from hallucinations in a report?',
        o: ['Asking the same question twice', 'Using a longer question',
          'Choosing the answer that sounds most confident', 'Opening and checking every source, name and number before using it'], a: 3,
        why: 'Only a check against the real source catches invented details; confidence and repetition prove nothing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite this weak request so the answer is easier to trust: “Tell me what the new rules say about overtime and give me some sources.”',
      hint: 'Give it the source, limit it to that source, ask for quotes, and allow “not found”.',
      solution: '“Here is the text of our updated work-rules document [pasted]. Using only this text, summarise what it says about overtime in 5 bullet points. After each bullet, quote the sentence it comes from. If the text does not cover something, write ‘not in the document’ instead of guessing.” Then check the quotes against the document.',
      lang: 'notes'
    }
  },
  'bias-in-data': {
    quiz: [
      { q: 'Where did the screening model’s bias against career gaps come from?',
        o: ['A programmer wrote a rule against gaps', 'The model dislikes some people',
          'Past hiring decisions in the training data gave fewer offers after a gap', 'Applicants entered wrong data'], a: 2,
        why: 'It learned from past decisions: 30% offers without a gap vs 10% with one. It copied that habit.' },
      { q: 'The model shortlisted 32% of applicants without a gap and 6% with one. What does that show?',
        o: ['The model made the old gap even bigger', 'The model is fair, because it used the same rules for everyone',
          'People with gaps are weaker candidates', 'Nothing, the numbers are too small to matter'], a: 0,
        why: 'Past data showed 30% vs 10%; the model produced 32% vs 6%. Patterns in data are often amplified, not just copied.' },
      { q: 'The team deletes the “career gap” column. Why may the bias remain?',
        o: ['Deleting columns is not allowed', 'Other details, like “years since last job”, can stand in for it',
          'The model remembers deleted data forever', 'The bias was never in the data'], a: 1,
        why: 'A stand-in (proxy) carries the same information, so the pattern sneaks back. You must measure results, not just remove columns.' },
      { q: 'Which step is <b>most</b> important before launching an AI screening tool?',
        o: ['Checking that the tool is fast', 'Making the score look precise with decimals',
          'Hiding the tool from applicants', 'Comparing outcome rates for each group on realistic test data'], a: 3,
        why: 'Group comparison reveals unfair patterns before real people are affected. Add human review and keep monitoring.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A bank’s new AI tool approves 70% of loan applications from city customers and 40% from rural customers. Your manager says “the AI is neutral, it’s just maths”. What do you reply, and what do you check?',
      hint: 'Where did the examples come from? Could some details stand in for location? What would you compare?',
      solution: 'Maths is neutral, but the examples are past human decisions, so the model may repeat old habits. I would check: did past approvals already differ by area, and why; which details (branch, postcode, type of job) stand in for location; whether rural applicants with the same repayment record get the same result; and add a human review for declined cases while we investigate.',
      lang: 'notes'
    }
  },
  'images-voice-deepfakes': {
    quiz: [
      { q: 'How does an image generator make a picture?',
        o: ['It searches the web for a matching photo', 'It starts from random noise and cleans it step by step toward the text description',
          'An artist draws it quickly', 'It stitches together pieces of real photos'], a: 1,
        why: 'It learned from captioned images how pictures match words, then shapes noise into a new picture.' },
      { q: 'How much audio can be enough to copy how someone sounds?',
        o: ['A few seconds', 'At least ten hours', 'Only a studio recording', 'Voices cannot be copied'], a: 0,
        why: 'Modern tools can copy a voice from a short sample, such as a clip from a public video.' },
      { q: 'Which is <b>not</b> one of the warning signs in Kenji’s call?',
        o: ['Urgency: “within the hour”', 'Secrecy: “keep it between us”', 'The caller used Kenji’s name', 'A new bank account'], a: 2,
        why: 'Using a name is normal and easy to fake. Urgency, secrecy, new accounts and unusual channels are the red flags.' },
      { q: 'What is the best way to check a suspicious call from “the CEO”?',
        o: ['Listen carefully for glitches in the voice', 'Ask the caller to prove who they are',
          'Do what they say if the voice sounds right', 'Hang up and call back on a number you already trust'], a: 3,
        why: 'Good fakes may have no glitches, and a faker can answer questions. A second, trusted channel is the reliable check.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draft three simple team rules that would stop a deepfake payment scam like the one Kenji faced.',
      hint: 'Think about call-backs, how many people approve, and changes to bank details.',
      solution: '1. Any urgent or unusual payment request is confirmed by calling back on a number from the staff directory, never one given in the message. 2. Payments above a set amount need two approvers in the normal system, even if a senior person asks. 3. Changes to a supplier’s bank details are confirmed with the supplier through known contact details before any money is sent.',
      lang: 'notes'
    }
  }
});
