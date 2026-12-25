/* AI Literacy for Non-engineers track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 15 lessons. Laws at a high level, as of 2026; general education, not legal advice.
 * People and companies are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The basics in plain words',
      rows: [
        ['AI', 'Computers doing tasks that normally need human judgement'],
        ['Machine learning', 'The computer finds the pattern in labelled examples instead of following hand-written rules'],
        ['Deep learning', 'Machine learning with many layers; it made photos, speech and text usable'],
        ['Large language model (LLM)', 'Trained on huge amounts of text to predict the next word; powers chatbots'],
        ['Prediction, not fact', 'A chatbot writes the most likely words; it only “knows” facts you give it or a tool looks up'],
        ['Two questions', 'How bad is a mistake? Can I check it quickly? Use AI where mistakes are cheap or easy to catch']
      ]
    },
    {
      h: 'Data and its limits',
      rows: [
        ['Training data', 'The examples a model learned from: web text, books, captioned photos, human labels'],
        ['Cut-off date', 'Data collection stopped at some point; later events are unknown unless a tool adds them'],
        ['Hallucination', 'A confident, made-up answer; check sources, names, numbers and links'],
        ['Bias', 'Skewed past data gives skewed results; compare outcomes for each group'],
        ['Stand-in (proxy)', 'A detail that reveals a removed one, so deleting a column is not enough'],
        ['Deepfake', 'Realistic fake voice, image or video of a real person; check through a second channel']
      ]
    },
    {
      h: 'Safe everyday use',
      rows: [
        ['Traffic light', 'Green: public · Amber: internal, approved tools only · Red: personal data and secrets'],
        ['Remove details', 'Replace names, numbers and IDs with placeholders before pasting'],
        ['Give the source', '“Answer only from this text, quote the sentence, say if it is not there”'],
        ['Human check', 'A person reviews anything that leaves the team or affects someone'],
        ['Call back', 'Urgent or secret requests are confirmed on a number you already trust']
      ]
    },
    {
      h: 'Rules and risk (as of 2026, not legal advice)',
      rows: [
        ['EU AI Act', 'Risk-based: banned uses, high-risk duties (e.g. hiring), be open (chatbots, labels), minimal'],
        ['Japan', 'Voluntary AI Guidelines for Business (2024) and an AI Promotion Act (2025); existing laws still apply'],
        ['Privacy', 'Personal data rules (in Japan, the APPI) apply when AI handles personal data'],
        ['Copyright', 'Training rules differ by country; an output that copies a work is still a copy'],
        ['Where it is used', 'Rules follow the market: selling AI into the EU brings EU duties']
      ]
    },
    {
      h: 'Buying and adopting AI',
      rows: [
        ['Problem first', 'What is slow or costly today, and how will you measure better?'],
        ['Beyond “accuracy”', 'Of real cases, how many are caught? Of alerts, how many are real?'],
        ['Pilot', 'Small trial on your own work, compared with a group not using the tool'],
        ['Go with limits', 'Approve for some uses, with human review and a review date'],
        ['Explain it', 'Tell customers what AI does, where a person decides, how to reach one']
      ]
    },
    {
      h: 'Jobs, skills and incidents',
      rows: [
        ['Tasks, not jobs', 'Mark each task: AI does much · AI assists · stays human'],
        ['Skills that grow', 'Judgement, business knowledge, clear questions, checking answers, care'],
        ['Fake about you', 'Verify, answer on official channels, report it, never repost it'],
        ['Be ready', 'Daily monitoring, a ready holding statement, a 30-minute approval path']
      ]
    }
  ],
  project: {
    title: 'Write your team’s one-page AI use guide',
    intro: 'Create a one-page guide that helps your (real or imagined) team use AI tools safely and well. It should be short enough to pin on a wall and clear enough for someone with no tech background.',
    steps: [
      '<b>Pick the team and three real tasks.</b> For each task, ask the two questions (cost of a mistake, ease of checking) and place it in a box: go ahead, use then check, ideas only, not AI alone.',
      '<b>Write the data rule.</b> Use the traffic light: what is green, amber and red for your team, and which tools are approved.',
      '<b>Write the checking rule.</b> Say what must be checked before anything leaves the team: sources, names, numbers, links, tone.',
      '<b>Add a fairness note.</b> If any task affects people (hiring, customers, grades), say how results will be compared by group and who reviews.',
      '<b>Add the scam and fake rule.</b> Call-back on a known number for urgent or secret requests; what to do if a fake about the company appears.',
      '<b>Add the customer sentence.</b> Write the 2–3 sentences staff use to explain AI to customers.',
      '<b>Test it.</b> Give the page to someone outside the team. Can they tell you, in their own words, what they may and may not do?'
    ],
    starter: 'One page (A4) or one slide with: 3 tasks placed on the grid · traffic-light data rule · checking rule · fairness note · scam/fake rule · customer sentence · owner and review date.',
    done: [
      'Three real tasks are placed on the grid, each with a one-line reason',
      'The data rule names concrete examples for green, amber and red',
      'Anything that leaves the team has a named human check',
      'There is a call-back rule for urgent or secret requests',
      'A colleague with no tech background understood it on first reading',
      'No jargon: every term is explained in plain words'
    ],
    stretch: [
      'Run a two-week pilot of one “use, then check” task and record time saved and mistakes caught.',
      'Write the same guide in Japanese for a team in Japan, adapted to local habits such as approval steps.',
      'Add a short list of the AI uses in your team with a risk level for each, ready for a future audit.'
    ]
  }
};
