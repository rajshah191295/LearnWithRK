/* History of Computing & AI track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * 4 questions per lesson, the answer index varies, every option is plausible, `why` teaches. Numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'symbolic-ai': {
    quiz: [
      { q: 'What did the 1955 proposal for the Dartmouth workshop give the field?', o: ['Its name: “artificial intelligence”', 'Its first neural network', 'Its first chatbot', 'Its first robot'], a: 0,
        why: 'John McCarthy and co-authors used the term in the proposal for the 1956 summer workshop, which is often called the birth of AI as a field.' },
      { q: 'Facts: loud noise, strong vibration, running hot. Rules: R1 noise + vibration → worn bearing; R2 worn bearing → order a bearing; R3 worn bearing + running hot → stop the line. What does forward chaining conclude?', o: ['Only “worn bearing”', 'Nothing, since no rule uses all three facts', 'Worn bearing, order a bearing, and stop the line', 'Only “stop the line”'], a: 2,
        why: 'R1 fires and adds “worn bearing”. That new fact lets R2 and R3 fire. Each conclusion can unlock further rules.' },
      { q: 'Which was a main reason expert systems stalled?', o: ['Computers were too fast for them', 'Rules were costly to write and maintain, and the systems failed on cases outside their rules', 'They could not run on mainframes', 'Governments banned them'], a: 1,
        why: 'Experts could not always explain how they decide, rules needed constant updating, and anything unforeseen got no answer. This “knowledge bottleneck” limited growth.' },
      { q: 'What was Japan’s Fifth Generation Computer Systems project (1982–1992)?', o: ['A plan to build cheaper PCs', 'A mobile phone network', 'A space program computer', 'A national project for parallel logic-programming machines for AI'], a: 3,
        why: 'Run under MITI through the ICOT institute, it aimed at knowledge-processing machines based on logic programming. It trained many researchers, but general-purpose computers overtook special machines.' }
    ],
    tryit: {
      task: '<b>Spot the brittleness.</b> A shop’s rule-based returns bot has three rules: (1) item unopened + under 30 days → full refund; (2) item opened + under 14 days → store credit; (3) over 30 days → refuse. List two real customer cases the rules do not cover, and say what that teaches about rule systems.',
      hint: 'Look for gaps between the rules (days 14–30 for opened items?) and cases nobody thought of (faulty items, gifts).',
      solution: [
        '# Cases with no matching rule',
        '- Opened item returned on day 20 (between 14 and 30 days).',
        '- Faulty item, opened on day 2: credit feels wrong; law may',
        '  require a repair or refund (check the official rules).',
        '- Gift with no receipt.',
        '',
        '# Lesson',
        '- Rules only know what someone wrote down.',
        '- Add a fallback: no rule matched → send to a person.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'perceptron-backprop': {
    quiz: [
      { q: 'A perceptron has weights w1 = 2, w2 = 1 and bias −2.5. What does it output for input (1, 1)?', o: ['0, because 2 + 1 − 2.5 is below zero', '1, because 2 + 1 − 2.5 = 0.5 is above zero', '2.5', 'It cannot decide'], a: 1,
        why: 'Sum = 2·1 + 1·1 − 2.5 = 0.5 > 0, so the output is 1. For (1, 0) the sum is −0.5, so 0: this perceptron computes AND.' },
      { q: 'Why can a single perceptron not learn XOR?', o: ['XOR needs more than four examples', 'Its weights cannot be negative', 'Its boundary is one straight line, and no line separates XOR’s 1s from its 0s', 'XOR is not a logic function'], a: 2,
        why: 'XOR’s 1s are at (0,1) and (1,0), on opposite corners. Any single line gets at most 3 of the 4 points right. Minsky and Papert made this limit famous in 1969.' },
      { q: 'What does backpropagation do?', o: ['Passes the output error backwards so every weight, including hidden ones, is adjusted', 'Sends data from the output to the input to make predictions', 'Removes hidden layers', 'Labels images automatically'], a: 0,
        why: 'Using the chain rule, it works out how much each weight contributed to the error and nudges it to reduce the error. Rumelhart, Hinton and Williams made it widely known in 1986.' },
      { q: 'AlexNet (2012) cut ImageNet’s top-5 error from 26.2% to 15.3%. By how many percentage points?', o: ['9.1', '41.5', '11.5', '10.9'], a: 3,
        why: '26.2 − 15.3 = 10.9 percentage points. That jump, from a deep network trained on GPUs, convinced the field to switch to deep learning.' }
    ],
    tryit: {
      task: '<b>Train by hand.</b> A perceptron starts with w = (0, 0), bias 0, learning rate 1, and outputs 1 if the sum is above 0. Show its weights after one pass over OR: (0,0)→0, (0,1)→1, (1,0)→1, (1,1)→1. Update only on mistakes: w += (target − output) × x, bias += (target − output).',
      hint: 'Check each example in order with the current weights before moving to the next.',
      solution: [
        '# start w = (0, 0), b = 0',
        '(0,0): sum 0 → out 0, target 0 · no change',
        '(0,1): sum 0 → out 0, target 1 · w = (0, 1), b = 1',
        '(1,0): sum 0 + 0 + 1 = 1 → out 1, target 1 · no change',
        '(1,1): sum 0 + 1 + 1 = 2 → out 1 · no change',
        '# after one pass: w = (0, 1), b = 1',
        '# (0,0) now gives 1, wrong: another pass is needed'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'transformers-llms': {
    quiz: [
      { q: 'What does a language model do at each step when it writes?', o: ['Looks the answer up in a database', 'Gives every possible next token a probability, then one is chosen and added', 'Translates the text into code', 'Copies a sentence from its training data'], a: 1,
        why: 'Generation is repeated next-token prediction: score, pick, append, repeat. Fluency comes from that, which is also why it can produce false statements.' },
      { q: 'What problem of recurrent networks did attention address?', o: ['They could not handle numbers', 'They needed too little data', 'They read tokens one by one, so early words faded and training was hard to run in parallel', 'They only worked in English'], a: 2,
        why: 'Attention lets each token look at every other token directly, and all positions are computed at once, which suits GPUs and long context.' },
      { q: 'GPT-3 (2020) had 175 billion parameters; GPT (2018) had 117 million. About how many times larger is GPT-3?', o: ['About 15 times', 'About 150 times', 'About 15,000 times', 'About 1,500 times'], a: 3,
        why: '175,000 million ÷ 117 million ≈ 1,496, so about 1,500 times larger, in two years.' },
      { q: 'What turned a raw text-continuing model into an assistant like ChatGPT?', o: ['Tuning on examples of good answers and on human rankings of answers', 'A bigger screen', 'Removing attention', 'Training only on dictionaries'], a: 0,
        why: 'Instruction tuning and reinforcement learning from human feedback (RLHF) taught the model to follow requests and prefer helpful answers.' }
    ],
    tryit: {
      task: '<b>Explain attention.</b> In “Yui gave the report to her manager because she had finished it”, which earlier words should “she” and “it” attend to most? Write 3–4 lines a non-engineer would understand.',
      hint: 'Ask: who finished something, and what was finished?',
      solution: [
        '# Model answer',
        '- “she” should attend most to “Yui” (the one who finished).',
        '- “it” should attend most to “the report” (what was finished).',
        '- Attention gives each word a weight for every other word,',
        '  so the model can link pronouns to the right nouns at once.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
