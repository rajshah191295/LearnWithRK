/* Media & Entertainment track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'me-piracy': {
    quiz: [
      { q: 'A leaked file decodes to watermark W-3. What does that tell Kumo Media?', o: ['Which copy leaked: the one sent to the overseas licensee', 'Which pirate site hosts the file', 'How many people watched it', 'That DRM was switched off'], a: 0,
        why: 'Each screener carried a different forensic watermark, so the code points to the source copy.' },
      { q: 'What is a fingerprint used for in anti-piracy work?', o: ['Encrypting the video', 'Signing contracts with partners', 'Finding copies of the content online, wherever they appear', 'Identifying which partner leaked'], a: 2,
        why: 'A fingerprint is a signature taken from the content itself. Watermark = who leaked it; fingerprint = where copies are.' },
      { q: 'With no action, pirate copies reach 470k views in 12 hours. A takedown after 1 hour cuts that to 119k. Why not zero?', o: ['Takedowns only work at night', 'Mirror sites keep about 25% of the views', 'The watermark slows the takedown', 'The first hour is free'], a: 1,
        why: 'The main file comes down, but copies on mirror sites keep part of the audience, so monitoring must continue.' },
      { q: 'Kumo values the takedown at ¥14,040,000, assuming 10% of pirate views were lost ¥400 sales. What is the right way to present this?', o: ['As the exact loss', 'As zero, because pirates never pay', 'As revenue to book', 'As an estimate, with the assumption stated clearly'], a: 3,
        why: 'Not every pirate viewer would have paid. The number depends on the 10% assumption, so say so.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You run security for a studio. Episodes go to a dubbing vendor by email, two weeks before release. Write five changes to reduce leaks and the damage they do.',
      hint: 'Think in layers: fewer copies, traceable copies, controlled access, fast detection, contracts.',
      solution: '1. Send no files by email: use a secure portal with expiring links and audit logs.\n2. Give each vendor (and each user if possible) a forensic watermark.\n3. Send only what is needed, as late as possible (for example audio stems or lower-quality video for dubbing).\n4. Contract monitoring with fingerprinting and automatic takedowns within an hour.\n5. Put security terms, audits and penalties in the vendor contract, and test them.',
      lang: 'notes'
    }
  },
  'me-programmatic-ads': {
    quiz: [
      { q: 'In a first-price auction, bids are ¥2,400, ¥2,100 and ¥1,800 CPM with an ¥800 floor. What does the winner pay?', o: ['¥2,100', '¥800', '¥2,400', '¥2,101'], a: 2,
        why: 'First-price: the highest bidder wins and pays its own bid, ¥2,400. (A second-price auction would charge just above ¥2,100.)' },
      { q: 'A viewer refuses tracking. What changes in the bid request?', o: ['It carries no user ID, so buyers bid on context only', 'The ad break is skipped', 'The viewer pays a fee instead', 'Nothing changes'], a: 0,
        why: 'Without consent there is no ID; buyers bid on the show, genre, device and region, and bids are lower (best ¥1,100 here).' },
      { q: 'Sales raises the floor from ¥800 to ¥1,200. Yield falls from ¥1,880 to ¥1,440 per 1,000 requests. Why?', o: ['Consented bids fell', 'Payment fees rose', 'The frequency cap blocked ads', 'No contextual bid clears ¥1,200, so those slots go unsold'], a: 3,
        why: 'The 40% of requests without consent had a best bid of ¥1,100, below the new floor: higher price, lower fill.' },
      { q: 'What does Japan\'s APPI add for ad data?', o: ['A ban on all advertising', 'A check that the person agreed before passing on IDs a partner can link to them', 'A fixed CPM for TV', 'A tax on ad revenue'], a: 1,
        why: 'Under the APPI, data such as cookie IDs needs extra care when the receiving partner can link it to a known person.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Only 40% of viewers now give consent (it was 60%). With the lesson\'s bids (¥2,400 with consent, ¥1,100 without, floor ¥800), what is the new yield per 1,000 requests? Then suggest three ways to recover revenue.',
      hint: 'Yield = consented share × winning CPM ÷ 1,000 + the rest, for 1,000 requests.',
      solution: 'Yield = 400 × ¥2.4 + 600 × ¥1.1 = ¥960 + ¥660 = ¥1,620 per 1,000 requests (down from ¥1,880).\nRecover: (1) a clearer, fairer consent screen that explains the value; (2) more logged-in first-party data and contextual packages by genre and show; (3) direct deals for premium slots, and floor prices tested by segment so contextual demand still fills.',
      lang: 'notes'
    }
  },
  'me-ai-recs': {
    quiz: [
      { q: 'Why does Kumo run an A/B test before rolling out a new recommendation model?', o: ['To train the model faster', 'Because the law requires it', 'So random groups differ only in the model, and the effect can be measured', 'To save storage'], a: 2,
        why: 'Random groups make the model the only planned difference, so changes in hours or churn can be traced to it.' },
      { q: 'Churn falls from 5.0% to 4.5% in a group of 100,000 users. How many more subscribers stay that month?', o: ['50', '500', '5,000', '4,500'], a: 1,
        why: '5,000 − 4,500 = 500 fewer cancellations, worth 500 × ¥1,200 = ¥600,000 a month.' },
      { q: 'Hours watched rise with the new model but complaints rise too. What is the complaint count here?', o: ['A guardrail metric that must not get worse', 'The main success metric', 'Irrelevant noise', 'A reason to end the test early and roll out'], a: 0,
        why: 'Guardrails catch harm the main metric misses, such as autoplay that inflates hours.' },
      { q: 'Which generative-AI use did Kumo rate high value and high risk?', o: ['Metadata tags', 'Draft subtitles with a human check', 'Script ideas', 'A synthetic voice dub'], a: 3,
        why: 'Copying a performer\'s voice needs consent and a contract on pay and use, plus labels; subtitles with review are low risk.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A producer wants to use AI to dub a series into five languages using the original actors\' voices. Write the checklist you would require before saying yes.',
      hint: 'Think about consent, contracts, training data, labels and review.',
      solution: '1. Written consent from each actor for voice cloning, covering languages, titles and duration.\n2. Contract terms on pay, approval rights and what happens to the voice model after the project.\n3. Confirm the AI vendor\'s rights in its training data and its data security.\n4. Native-speaker review of every episode before release.\n5. Clear labelling that the dub is AI-assisted, and a log of what was generated.\n6. A fallback plan with human voice actors if quality or consent fails.',
      lang: 'notes'
    }
  }
});
