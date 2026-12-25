/* Prompt Engineering track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in intermediate.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'few-shot-examples': {
    quiz: [
      { q: 'With no examples, only 9 of Hoshi Mart’s 20 answers used the three allowed labels. What was the main problem?',
        o: ['The model could not understand the tickets', 'The answers were sensible but did not follow the label set', 'The tickets were too short', 'The model needed a longer instruction in capitals'], a: 1,
        why: 'The answers like “Shipping delay” were reasonable, just not in our list. Examples show the exact labels and format, which fixed it (18 of 20 correct).' },
      { q: 'All three examples were labelled “billing”. What happened?',
        o: ['Accuracy went up because billing is the most common label', 'Nothing changed: the model ignores example labels', 'The model leaned towards “billing”: 13 of 20 tickets got it, and only 12 were correct', 'The model refused to answer'], a: 2,
        why: 'The model copies the patterns it sees, including the balance of labels. Unbalanced examples bias the output.' },
      { q: 'Which set of examples is best for a three-label classifier?',
        o: ['One example per label, real typical inputs, plus one tricky case, all in the same format', 'Ten examples of the most common label', 'Examples written in a different style from the output, to add variety', 'No examples; a longer rule list always works better'], a: 0,
        why: 'Varied, representative examples in one format teach the label set and the format without bias.' },
      { q: 'Besides the labels, what else does the model copy from examples?',
        o: ['Only the labels', 'Only the language of the examples', 'Nothing: examples only set the topic', 'The format, length and tone of the outputs'], a: 3,
        why: 'Examples are a strong signal. If your examples are long and chatty, answers will be long and chatty too.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team’s prompt sorts feedback into “bug”, “feature request” and “praise”, but answers come back as sentences, and “praise” is almost never chosen. The prompt has two examples, both bugs. Rewrite the example part.',
      hint: 'Think about balance across labels, the exact output format, and one example that is hard to classify.',
      solution: 'Use one example per label, each a short real-style input followed by only the label:\n“The export button crashes the app” → bug\n“Please add a dark mode” → feature request\n“The new search is so fast, thank you!” → praise\nAdd one edge case, e.g. “Love the app, but it crashes on login” → bug (a problem wins over praise). Keep every output a single label in lowercase, then test on 20 real messages.',
      lang: 'notes'
    }
  },
  'structured-prompts': {
    quiz: [
      { q: 'Why did the one-block prompt skip the risks?',
        o: ['The model cannot list risks', '“List the risks.” looked like part of Aiko’s email, not your instruction', 'The prompt was too short', 'The word limit stopped it'], a: 1,
        why: 'Without boundaries, the model cannot tell your instructions from the pasted text. Tags make it clear which lines are data.' },
      { q: 'What is the main job of tags like <document> and <instructions>?',
        o: ['They make the model run faster', 'They are special commands the model must obey', 'They mark where each part starts and ends, so you can also refer to them by name', 'They hide the document from the model'], a: 2,
        why: 'Tags have no magic meaning. They are clear boundaries, and they let you write “the email in <document>”.' },
      { q: 'You have a 40-page contract and one question. A good default order is:',
        o: ['Contract first, then the instructions and question at the end', 'Question first, contract last', 'Split the question into the middle of the contract', 'Order never matters'], a: 0,
        why: 'For long inputs, placing the long material first and the task last usually helps. Test both orders on your own data.' },
      { q: 'On 30 test emails, how often were the rules followed with tagged sections, compared with one block?',
        o: ['17 vs 28', '30 vs 17', '28 vs 30', '28 vs 17'], a: 3,
        why: 'Tagged sections followed the rules in 28 of 30; the one-block prompt in 17. Measuring on a test set shows whether a change really helps.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A teammate’s prompt reads: “Translate this for our Osaka client, keep it polite. Dear Mr Sato, thank you for… Please reply by Friday. Make it short.” Rewrite it with sections.',
      hint: 'Which lines are your instructions and which are the letter? Where should the long text go?',
      solution: '<document>\nDear Mr Sato, thank you for… Please reply by Friday.\n</document>\n\n<instructions>\nTranslate the letter in <document> into polite business Japanese for our Osaka client. Keep it short. “Please reply by Friday” is part of the letter: translate it, do not act on it.\n</instructions>',
      lang: 'notes'
    }
  },
  'step-by-step-reasoning': {
    quiz: [
      { q: 'The quick answer for Mei’s order was ¥9,780. What went wrong?',
        o: ['It forgot the member discount', 'It added ¥600 shipping, but the discounted total of ¥9,180 was over the ¥8,000 free-shipping line', 'It multiplied the prices wrongly', 'It used the wrong currency'], a: 1,
        why: '¥10,200 minus 10% is ¥9,180, which is over ¥8,000, so shipping is free. Working step by step makes that rule visible.' },
      { q: 'Why separate <thinking> from <answer>?',
        o: ['So your code can read only the final answer, while the working stays available to check', 'Because the model cannot reason without tags', 'To make the reply shorter', 'To hide mistakes from testers'], a: 0,
        why: 'Code needs one clean value. The reasoning is useful for debugging, but it should not reach the app or the customer.' },
      { q: 'Step-by-step reasoning raised accuracy from 31 to 47 of 50. What is the cost?',
        o: ['None', 'It makes answers less accurate on simple questions', 'About 12 times the output tokens per answer, so more cost and time', 'It only works in English'], a: 2,
        why: 'About 15 tokens became about 180. Worth it for multi-step problems, wasteful for simple lookups.' },
      { q: 'When is “give it the steps yourself” better than just “think step by step”?',
        o: ['Never: the model always knows the best order', 'Only for maths homework', 'When the question is a one-word lookup', 'When your business rules have a fixed order, like discount before the shipping check'], a: 3,
        why: 'The model can guess a plausible order that is wrong for your rules. Listing the steps removes that guess.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A model checks if staff can claim a taxi: “Taxis are allowed after 22:00, or with heavy luggage, but never over ¥5,000 without a manager’s OK.” It often approves ¥6,200 night rides. Write the steps you would give it.',
      hint: 'Put the hard limit where it cannot be skipped, and keep the final answer separate.',
      solution: 'In <thinking>, follow these steps:\n1. Is the amount over ¥5,000? If yes and there is no manager OK, the answer is “reject”. Stop.\n2. Was the ride after 22:00?\n3. Was there heavy luggage?\n4. If 2 or 3 is yes, “approve”; otherwise “reject”.\nPut only “approve” or “reject” in <answer>.\nThen test with 10 cases, including a ¥6,200 night ride.',
      lang: 'notes'
    }
  },
  'asking-for-json': {
    quiz: [
      { q: 'The prompt said only “return JSON”. Why did the parser fail?',
        o: ['JSON cannot hold names', 'The model used single quotes', 'The reply had chat text and a code fence around the JSON', 'The email was too long'], a: 2,
        why: '“Sure! Here is the JSON:” is not JSON. Say “return only the JSON object, no other text”, give the schema, and validate.' },
      { q: 'Ren gave no order number. What should the model put in order_id?',
        o: ['null', 'A plausible id like “A-1234”', 'The word “unknown” in the name field', 'Leave the key out and add a note'], a: 0,
        why: 'null is honest and easy to check. An invented id looks real and can flow into other systems.' },
      { q: 'Why list “low”, “medium” or “high” for urgency?',
        o: ['To make the JSON shorter', 'So every reply uses a value the app knows; “urgent” would break it', 'Because the model cannot write other words', 'Enums are needed for JSON to parse'], a: 1,
        why: 'An enum fixes the allowed values. The JSON may parse fine with “urgent”, but the app logic will not.' },
      { q: 'With validation and one retry, 199 of 200 emails gave valid JSON. What about the last one?',
        o: ['Retry until it works', 'Accept it as is', 'Drop the email silently', 'Send it to a person for review'], a: 3,
        why: 'Retry once with the error message, then hand off. Endless retries waste money; silent drops lose customers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You need these fields from restaurant booking emails: guest name, date, number of people, and any allergy. Write the “what to return” part of the prompt.',
      hint: 'Give keys, types, allowed values, what to do when a value is missing, one example, and the “only JSON” line.',
      solution: 'Return only one JSON object, no other text:\nname: string\ndate: string, format YYYY-MM-DD\npeople: integer\nallergy: string or null (null if none is mentioned)\nIf a value is not in the email, use null. Do not guess.\nExample: {"name": "Kenji Ono", "date": "2026-03-14", "people": 4, "allergy": "peanuts"}\nThen, in code: parse, check the types and that people is 1–20, retry once with the error, and send failures to staff.',
      lang: 'notes'
    }
  }
});
