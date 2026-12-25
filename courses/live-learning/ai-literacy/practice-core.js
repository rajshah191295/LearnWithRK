/* AI Literacy for Non-engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'what-is-ai': {
    quiz: [
      { q: 'What is the main difference between <b>rules</b> and <b>machine learning</b>?',
        o: ['Rules are always more accurate', 'With rules a person writes every “if… then…”; with machine learning the computer finds the pattern in examples',
          'Machine learning needs no data at all', 'Rules are used only by large companies'], a: 1,
        why: 'Rules are written by hand. Machine learning learns the pattern from labelled examples, so it copes better with unusual wording, but only as well as its examples allow.' },
      { q: 'Which list goes from the <b>broadest</b> idea to the narrowest?',
        o: ['LLMs → deep learning → machine learning → AI', 'Machine learning → AI → LLMs → deep learning',
          'AI → machine learning → deep learning → LLMs', 'Deep learning → AI → LLMs → machine learning'], a: 2,
        why: 'AI is the whole family; machine learning is one way to build it; deep learning is a kind of machine learning; LLMs are deep learning trained on text.' },
      { q: 'A spam filter that learned from millions of marked emails is an example of…',
        o: ['Machine learning', 'A large language model', 'A hand-written rule list', 'A search engine'], a: 0,
        why: 'It learned the pattern of spam from labelled examples. It does not write text, so it is not an LLM.' },
      { q: 'Which sentence about today’s AI is most accurate?',
        o: ['It understands the world the way people do', 'It only follows rules that programmers typed in',
          'It always looks up facts before answering', 'It finds patterns in examples, which is useful but not the same as understanding'], a: 3,
        why: 'Modern AI is powerful pattern-finding. It has no life experience and does not check facts unless it is built to.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your aunt asks: “Is the AI in my phone’s photo app the same thing as ChatGPT?” Write a 3–4 sentence answer with no technical words.',
      hint: 'Use the family picture: one big family (AI), with different members that do different jobs.',
      solution: 'Both are AI, which is a big family of tools that learn patterns from examples. Your photo app learned from many pictures, so it can find faces and group them. Chat tools learned from huge amounts of text, so they can write and answer in sentences. Same family, different jobs: the photo app cannot chat, and a chatbot does not sort your pictures.',
      lang: 'notes'
    }
  },
  'learning-from-examples': {
    quiz: [
      { q: 'In the lesson, “down” scored <b>+2</b>. Why?',
        o: ['A programmer typed +2 into a rule', 'It appeared in 2 urgent tickets and no calm ones',
          'It is the shortest word', 'Customers wrote it twice in every ticket'], a: 1,
        why: 'The score came from the labelled examples: 2 urgent tickets contained “down”, 0 calm ones did.' },
      { q: 'A careless labeller marked both “thanks” tickets as urgent. What happened?',
        o: ['Nothing, the model ignores labels', 'The model noticed the mistake and fixed it',
          '“thanks” became +2, so a friendly typo note was sorted as urgent', 'Every ticket became calm'], a: 2,
        why: 'The model learns whatever the labels say. Wrong labels taught it that “thanks” means urgent.' },
      { q: 'A new ticket scores <b>0</b>. What should a good setup do?',
        o: ['Send it to a person to decide', 'Delete it', 'Always treat it as calm', 'Ask the customer to write it again'], a: 0,
        why: 'Near the middle the pattern is weakest. A person decides, and that decision can become a new example.' },
      { q: 'Accuracy rose from 55% with 6 examples to 94% with 60,000. What is the right lesson?',
        o: ['Any data works if there is enough of it', 'More examples help, if their labels are correct and they match real cases',
          'After 60,000 examples the model is never wrong', 'Small teams cannot use machine learning'], a: 1,
        why: 'Quantity helps only with quality: correct labels and examples like the cases the model will meet. 94% still means 6 in 100 are wrong.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team wants a tool that sorts incoming invoices into “pay now” and “check first”. List 4 questions you would ask about the examples it will learn from.',
      hint: 'Think about who labels them, how many, how recent, and whether unusual invoices are included.',
      solution: '1. Who labelled the old invoices, and were the rules they followed consistent? 2. How many examples are there, and how many of each label? 3. Are they recent, from the suppliers and formats we use today? 4. Do they include tricky cases (credit notes, foreign currency, duplicates)? Also: who will check the invoices the tool is unsure about?',
      lang: 'notes'
    }
  },
  'predictions-not-facts': {
    quiz: [
      { q: 'How does a chatbot produce its answer?',
        o: ['It copies a stored answer from a database', 'It searches the web every time',
          'A person types the reply in the background', 'It predicts a likely next word, again and again'], a: 3,
        why: 'Next-word prediction is the core. Some tools add search or documents, but the writing itself is prediction.' },
      { q: 'Why did the bot say PaperKite’s refund window is <b>30 days</b>?',
        o: ['30 days was the most common pattern it had seen for shops in general', 'PaperKite’s handbook says 30 days',
          'It made a typing error', 'It checked a law that requires 30 days'], a: 0,
        why: 'It never saw PaperKite’s handbook, so it gave the most likely-sounding answer, which was wrong for this company (14 days).' },
      { q: 'The answer was written in a calm, sure tone. What does that tell you?',
        o: ['It is probably correct', 'The bot double-checked it',
          'Nothing about whether it is true: the tone is the same for right and wrong answers', 'It came from an official source'], a: 2,
        why: 'Fluency and confidence are part of the writing style, not a sign of accuracy.' },
      { q: 'After the handbook page was pasted in, “14 days” scored 96%. What should you still do?',
        o: ['Nothing, 96% is certain', 'Check the answer against the handbook before you rely on it',
          'Ask the same question ten times', 'Delete the handbook from the chat'], a: 1,
        why: 'A source makes the answer much more reliable, but a quick check of important facts is still your job.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A colleague asks a chatbot for “the notice period for ending our office lease” and wants to email the answer to the landlord. What do you tell them?',
      hint: 'Where does the real answer live? What should the chatbot be given, and who checks?',
      solution: 'The real answer is in our lease contract, not in the chatbot’s general patterns. Paste the lease (or the relevant clause, if company rules allow) and ask it to quote the sentence it used, then read that clause yourself. For a legal notice to the landlord, confirm with whoever manages contracts before sending.',
      lang: 'notes'
    }
  },
  'good-and-bad-at': {
    quiz: [
      { q: 'What are the two questions that sort a task?',
        o: ['How bad is a mistake, and can I check the result quickly?', 'Is the tool free, and is it popular?',
          'Is it in English, and is it short?', 'Who made the tool, and when?'], a: 0,
        why: 'Cost of a mistake and ease of checking decide how much you can lean on AI for a task.' },
      { q: 'Where does “draft a reply to a customer” go?',
        o: ['Go ahead, no need to read it', 'Not for AI alone', 'Use, then check: you read and fix it before sending', 'Ideas only'], a: 2,
        why: 'A wrong reply matters, but you can check it easily before it goes out.' },
      { q: 'Why is “decide which loan applications to reject” in the red box?',
        o: ['AI cannot read numbers', 'Mistakes hurt real people and the reasons are hard to check, so a person must decide',
          'It is too boring for AI', 'Loans are always approved by law'], a: 1,
        why: 'High-impact decisions about people need human judgement and accountability; AI can support, not decide alone.' },
      { q: 'Which task is AI generally <b>weakest</b> at?',
        o: ['Rewording a paragraph more politely', 'Brainstorming ten event names',
          'Summarising notes you wrote', 'Giving the exact latest figure from yesterday’s news'], a: 3,
        why: 'Exact, recent facts are a weak spot: they may be missing from what it learned, and it may fill the gap with a guess.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Place these four tasks on the grid and say why: (1) translating a casual email from a supplier, (2) writing the safety section of a product manual, (3) ideas for a team-building day, (4) choosing which staff get a bonus.',
      hint: 'For each, ask: how bad is a mistake, and how quickly can someone check it?',
      solution: '(1) Use, then check: a misunderstanding matters a little, and a bilingual colleague can check quickly. (2) Use, then check carefully, with an expert review: mistakes could hurt people, but experts can check the text. (3) Go ahead: cheap mistakes, obvious at once. (4) Not for AI alone: it affects people’s pay and fairness; managers decide, AI may only help organise information.',
      lang: 'notes'
    }
  }
});
