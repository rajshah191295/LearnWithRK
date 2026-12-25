/* AI Literacy for Non-engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons' data. Laws at a high level, as of 2026; general education, not legal advice.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'privacy-and-copyright': {
    quiz: [
      { q: 'Which details in Mina’s prompt were <b>personal data</b>?',
        o: ['Only the name', 'The words “parcel” and “damaged”', 'The name, the phone number and the order number', 'None, because it was a complaint'], a: 2,
        why: 'Name and phone identify the customer directly; an order number can be linked back to them too.' },
      { q: 'What is generally true of a <b>company account under contract</b> compared with a free personal account?',
        o: ['It is always slower', 'The contract usually says your data is not used for training, and sets storage and access rules',
          'It lets you paste anything, with no rules', 'It deletes your data before you send it'], a: 1,
        why: 'Business contracts typically exclude training on your data and define storage and access. Still check what yours says.' },
      { q: 'In the traffic-light rule, where do internal meeting notes belong?',
        o: ['Amber: only in company-approved tools', 'Green: fine anywhere', 'Red: never use AI for them', 'It depends on the length'], a: 0,
        why: 'Internal but not highly sensitive information may go into tools the company has approved, not personal accounts.' },
      { q: 'Which statement about copyright and AI is safest?',
        o: ['Anything AI makes is free to use', 'AI training is illegal everywhere',
          'Japan bans all use of works for AI', 'Rules differ by country and are still debated; outputs that copy a work can still infringe'], a: 3,
        why: 'Japan’s law broadly allows data analysis with limits; other countries differ. An output that closely copies a work is still a copy.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a 4-line “AI and data” rule card for your team’s wall, based on the traffic-light idea.',
      hint: 'One line per colour, plus one line on what to do when unsure.',
      solution: 'GREEN: public information (press releases, published prices) is fine in approved AI tools. AMBER: internal plans and notes go only into our company AI account. RED: customer or staff personal data, passwords and secrets: remove names and numbers first, or don’t paste. UNSURE? Ask IT or legal before you paste.',
      lang: 'notes'
    }
  },
  'ai-rules-eu-japan': {
    quiz: [
      { q: 'How does the EU AI Act decide which rules apply?',
        o: ['By the size of the company', 'By the risk the AI use poses to people', 'By the programming language', 'By the price of the tool'], a: 1,
        why: 'It is risk-based: banned, high-risk, limited-risk (be open) and minimal-risk uses get different rules.' },
      { q: 'A tool that screens job applications is, under the EU AI Act…',
        o: ['Minimal risk, no duties', 'Banned', 'High risk, with strict duties such as human oversight and good data', 'Not covered at all'], a: 2,
        why: 'Hiring affects people’s lives, so it is listed as high-risk: allowed, with strict duties.' },
      { q: 'What best describes Japan’s approach, as of 2026?',
        o: ['Voluntary business guidelines plus an AI Promotion Act with few penalties; existing laws still apply', 'A total ban on generative AI',
          'A copy of the EU AI Act with the same fines', 'No rules of any kind apply to AI'], a: 0,
        why: 'Japan guides and promotes: AI Guidelines for Business (2024), the AI Promotion Act (2025), plus privacy, copyright and other existing laws.' },
      { q: 'Sakura Systems is based in Tokyo and sells its hiring tool in Germany. Which rules matter?',
        o: ['Only Japanese rules, because the company is in Tokyo', 'None, because the tool is software',
          'Only the customer’s own company rules', 'EU rules for the German market, and Japanese law at home'], a: 3,
        why: 'Rules follow where the AI is offered and used. Selling into the EU brings EU AI Act duties.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your company uses: a website chatbot, an AI tool that ranks job applicants, an email spam filter and an AI that writes marketing images. Put each in an EU risk tier and name one action for each.',
      hint: 'Ask what each tool decides and who it affects. Which ones must be open about being AI?',
      solution: 'Chatbot: limited risk, tell visitors they are talking to AI. Applicant ranking: high risk, human review of every decision, check results by group, keep records. Spam filter: minimal risk, nothing new beyond normal good practice. Marketing images: be open where needed and label realistic AI-made images of people or events; check they do not copy existing works. Also list all four in an AI inventory.',
      lang: 'notes'
    }
  },
  'vendor-claims': {
    quiz: [
      { q: 'Out of 10,000 payments, 100 are fraud. The tool catches 99 and wrongly flags 99 good payments. What share of alerts are real?',
        o: ['99%', '50%', '1%', '10%'], a: 1,
        why: '99 real out of 198 alerts = 50%. When fraud is rare, even a small false-alarm rate creates many false alerts.' },
      { q: 'Why can a tool that always says “fine” be called 99% accurate here?',
        o: ['Because 9,900 of the 10,000 payments really are fine', 'Because it secretly checks every payment',
          'Because fraud is impossible to detect', 'It cannot; that would be 50%'], a: 0,
        why: 'When 99% of cases are “fine”, saying “fine” every time scores 99%, and catches no fraud at all.' },
      { q: 'Which pair of questions tells you more than “accuracy”?',
        o: ['How old is the company, and how big is the team?', 'Which colours does the dashboard use?',
          'How fast is it, and how cheap?', 'Of the real cases, how many are caught? Of the alerts, how many are real?'], a: 3,
        why: 'Catch rate and alert precision show both missed fraud and wasted checks.' },
      { q: 'In PaperKite’s pilot, the tool caught 41 of 50 frauds and 41 of 74 alerts were real. What should the team conclude?',
        o: ['The vendor lied, so cancel immediately', 'Real performance on their data is lower than the slide; weigh catch rate, false alarms and cost before deciding',
          'The pilot was pointless', 'Accuracy is 99% as promised'], a: 1,
        why: '82% caught and 55% of alerts real is useful information. Decide on the real numbers, the cost of errors and the review effort.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor offers an AI that “detects 95% of faulty products”. Your factory makes 20,000 items a month and about 0.5% are faulty. Write the 5 questions you would ask before buying.',
      hint: 'Do the maths: how many faulty items is that? What about false alarms? Whose data was it tested on?',
      solution: '0.5% of 20,000 = 100 faulty items; catching 95% means about 95 found and 5 missed. Questions: 1. How often does it flag good items, and how many false alarms would that mean for us? 2. Was the 95% measured on products and cameras like ours? 3. Can we pilot it on our own past items with known results? 4. What happens to images and data we send, and who owns them? 5. What does it cost to run and to leave, and who checks the flagged items?',
      lang: 'notes'
    }
  },
  'jobs-and-skills': {
    quiz: [
      { q: 'What is the main idea of the lesson?',
        o: ['AI will replace every office job within a year', 'AI never changes jobs',
          'AI changes tasks inside a job more than it removes whole jobs', 'Only engineers need to learn about AI'], a: 2,
        why: 'Looking at tasks shows which change (automated or assisted) and which stay human.' },
      { q: 'Mina’s week went from 40 to 27 hours for the same tasks. How many hours were freed?',
        o: ['13', '27', '6', '40'], a: 0,
        why: '40 − 27 = 13 hours, which she spends on checking AI answers, fixing gaps, key customers and teaching.' },
      { q: 'Which of Mina’s tasks stayed fully human?',
        o: ['Weekly reports', 'Routine customer questions', 'Improving help pages', 'Calls with upset customers and coaching the team'], a: 3,
        why: 'They depend on trust, care and judgement, which are not tasks to hand to AI.' },
      { q: 'Which skill becomes <b>more</b> valuable as AI spreads?',
        o: ['Typing speed', 'Checking AI answers with good judgement and business knowledge',
          'Memorising facts the AI already knows', 'Avoiding AI tools completely'], a: 1,
        why: 'Someone has to direct the tools, catch their mistakes and decide; that needs judgement and domain knowledge.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> List 6 tasks from your own (or an imagined) week with hours. Mark each “AI does much”, “AI assists” or “stays human”, estimate new hours, and say where freed time should go.',
      hint: 'Be realistic: assisted tasks still need your review time. Include the time to check AI work.',
      solution: 'Example (office coordinator, 40 h): scheduling meetings 8 h → AI does much, 4 h; writing minutes 6 h → assists, 3 h; answering staff questions 8 h → assists, 6 h; supplier calls 6 h → human, 6 h; monthly report 4 h → assists, 2 h; onboarding new staff 8 h → human, 8 h. New total 29 h: 11 h freed. Use: 2 h checking AI output, 5 h improving onboarding, 4 h learning new tools.',
      lang: 'notes'
    }
  }
});
