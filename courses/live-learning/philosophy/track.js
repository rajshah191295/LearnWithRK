/* Human Philosophy track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Ancient roots',
      rows: [
        ['Socratic method', 'Ask for a definition → test it with a counter-example → revise → accept <i>aporia</i> (“I no longer know”) as the start of learning'],
        ['Plato’s cave', 'Shadows → fire → sunlight: education turns the soul from appearances toward what is real (the Form of the Good)'],
        ['Golden mean', 'Aristotle: virtue is a mean between two vices (cowardice · <b>courage</b> · rashness), relative to the person and situation'],
        ['Eudaimonia', 'Flourishing: a whole life lived well, built by habit (“we become just by doing just acts”)'],
        ['Phronesis', 'Practical wisdom: judging the right action in this case, not following a fixed rule']
      ]
    },
    {
      h: 'Ethical theories',
      rows: [
        ['Utilitarianism', 'Bentham, Mill: the right act gives the greatest total happiness; “each to count for one”'],
        ['Felicific calculus', 'Intensity, duration, certainty, nearness, fecundity, purity, extent — e.g. people × intensity × years'],
        ['Mill', 'Higher pleasures (mind, art, friendship) count for more: “Socrates dissatisfied” beats “a fool satisfied”'],
        ['Act vs rule', 'Act: judge each act by its results. Rule: follow the rules that do most good overall'],
        ['Kant · universal law', 'Act only on a maxim you could will as a law for everyone (the false promise defeats itself)'],
        ['Kant · humanity', 'Treat people never merely as a means, always also as an end in themselves'],
        ['Trolley vs footbridge', 'Same numbers, different verdicts: most pull the lever but will not push — theories are lenses on intuitions']
      ]
    },
    {
      h: 'Living well',
      rows: [
        ['Stoicism', '“Some things are up to us and some are not” (Epictetus): act well on yours, accept the rest calmly'],
        ['Four virtues', 'Wisdom, courage, justice, temperance'],
        ['Existentialism', 'Sartre: existence precedes essence — we make ourselves by our choices; we are “condemned to be free”'],
        ['Bad faith', 'Pretending you had no choice (“the rules made me”, “the model decided”)'],
        ['The absurd', 'Camus: meaning lives in the struggle itself — “one must imagine Sisyphus happy”'],
        ['Enough & time', 'Epicurus: beyond “enough”, more brings less. Seneca: life is long if we do not waste it']
      ]
    },
    {
      h: 'Freedom and society',
      rows: [
        ['Determinism', 'Every event follows from earlier causes plus laws (Laplace’s all-knowing intellect)'],
        ['Three answers', 'Hard determinism (no free will) · libertarianism (free, so not determined) · compatibilism (both)'],
        ['Compatibilist “free”', 'Acting on your own wants, unforced; Frankfurt: responsible even if you could not have done otherwise'],
        ['Hobbes', 'State of nature = “war of all against all”; a sovereign that fines raiding makes cooperation pay'],
        ['Locke · Rousseau', 'Rights (life, liberty, property) and rule by consent · the general will'],
        ['Rawls', 'Veil of ignorance: choose a society without knowing your place; protect the worst-off']
      ]
    },
    {
      h: 'World thought and knowledge',
      rows: [
        ['Middle Way', 'The Buddha: neither indulgence nor austerity, but balance'],
        ['Four Noble Truths', 'Suffering (dukkha) → its cause, craving (tanha) → its end (nirodha) → the Eightfold Path'],
        ['Taoism', 'Yin-yang: opposites that complete each other; wu wei: effortless action, like water around a rock'],
        ['Confucius', 'Ren (humaneness) lived through relationships whose duties run both ways; li (courtesy) shapes character'],
        ['Descartes', 'Doubt senses, world and maths; what survives: <i>cogito, ergo sum</i>'],
        ['Rationalism vs empiricism', 'Reason first (innate ideas) vs experience first (Locke’s blank slate); Hume: “cause” is a habit of expecting'],
        ['Kant’s synthesis', 'Knowledge begins with experience, but the mind shapes it through space, time and cause']
      ]
    },
    {
      h: 'Reasoning',
      rows: [
        ['Valid vs sound', 'Valid: true premises would force the conclusion. Sound: valid <b>and</b> the premises are true'],
        ['Fallacies', 'Ad hominem · straw man · false dilemma · slippery slope · appeal to popularity — each fakes the link'],
        ['Argument map', 'Claim ← reasons (with evidence) · objections → claim · rebuttals → objections'],
        ['Hidden assumption', 'The unstated co-premise a reason needs; most disagreements live here — test it'],
        ['Qualify the claim', 'Shrink the claim to match the evidence (“a 3-month trial, then review”)']
      ]
    },
    {
      h: 'Applied: decisions at work and in life',
      rows: [
        ['Four steps', '1. Who is affected? 2. List real options (look for a third way) 3. Test with three lenses 4. Decide and write down why'],
        ['Three lenses', 'Consequences (least harm for the cost?) · duties (honest? respects choices?) · virtue (what would integrity do?)'],
        ['Expected harm', 'Number × probability: 200,000 × 1/10,000 = 20 cases; compare cost per case prevented'],
        ['Newspaper test', 'Could we explain this decision and our reasons openly?'],
        ['AI fairness check', 'Compare selection rates by group; ratio below 0.8 → flag; look for proxies (graduation year → age)'],
        ['AI accountability', 'Transparency, a named owner, human review and appeal, only the data needed, regular audits'],
        ['Weighted values', 'Σ weight × score per option, then change a weight by ±1: if the winner flips, it is a close call — choose and own it']
      ]
    }
  ],
  project: {
    title: 'Write a philosophical decision journal for a real choice',
    intro: 'Put the whole track to work on <b>one real decision</b> from your work or life — for example whether to take a new role, how to handle a mistake your team found, or whether to adopt a new tool that ranks customers. If you prefer a practice case, use the fictional <b>Northfield Clinic</b>, which must decide whether to share patient-visit data with a research partner. You will define the key words, map the argument, test the options with several lenses, weigh your own values, and decide. The starter below is a fill-in template; replace every <code>[ ]</code>.',
    steps: [
      '<b>State the decision</b> in one sentence, and list who is affected (stakeholders), including people not in the room.',
      '<b>Define your key word Socratically.</b> Pick the word the decision turns on (“fair”, “safe”, “success”). Write a definition, find one counter-example, and revise it.',
      '<b>Map the argument.</b> Write the main claim, 2–3 reasons with their evidence, at least one hidden assumption, the strongest objection, and a rebuttal if you have one. Name any fallacy you catch yourself using.',
      '<b>List at least three options</b> — look for a third way between the obvious two.',
      '<b>Test each option with the lenses:</b> consequences (put numbers on them where you can), duties (Kant: is anyone used merely as a means?), virtue (the newspaper test), and Rawls’ veil of ignorance (would you accept it from any stakeholder’s seat?).',
      '<b>Weigh your values.</b> Choose 4–5 criteria, give them weights that add up to 10, score each option 1–5, compute Σ weight × score, then change one weight by ±1 and see if the winner changes.',
      '<b>Sort control.</b> Following the Stoics, split what is up to you from what is not, and plan only for the first list.',
      '<b>Decide and own it.</b> Write your decision and the reasons in 3–5 lines, without “I had no choice” (bad faith). Set a date to review the decision and say what would make you change your mind.'
    ],
    starter: [
      '# 1. Decision',
      'I must decide: [ ]',
      'Affected: [stakeholder 1], [stakeholder 2], [ ]',
      '',
      '# 2. Key word (Socratic)',
      'Word: [ ] · Definition 1: [ ]',
      'Counter-example: [ ]',
      'Definition 2: [ ]',
      '',
      '# 3. Argument map',
      'Claim: [ ]',
      'R1: [ ] · evidence: [ ]',
      '- hidden assumption: [ ]',
      'R2: [ ] · evidence: [ ]',
      'O1: [ ] · rebuttal: [ ]',
      '',
      '# 4–5. Options × lenses (✓ / ~ / ✗)',
      'Option        Consequences  Duties  Virtue  Veil',
      'A. [ ]           [ ]         [ ]     [ ]     [ ]',
      'B. [ ]           [ ]         [ ]     [ ]     [ ]',
      'C. [ ]           [ ]         [ ]     [ ]     [ ]',
      'Numbers: [expected cases, cost, time]',
      '',
      '# 6. Values (weights sum 10, scores 1–5)',
      'Criterion (weight)       A     B     C',
      '[ ] ([w])               [ ]   [ ]   [ ]',
      '[ ] ([w])               [ ]   [ ]   [ ]',
      '[ ] ([w])               [ ]   [ ]   [ ]',
      'Σ weight × score        [ ]   [ ]   [ ]',
      'Weight ±1 test: [does the winner change?]',
      '',
      '# 7. Control (Stoic)',
      'Up to me: [ ]',
      'Not up to me: [ ]',
      '',
      '# 8. Decision',
      'I choose: [ ] — because [ ]',
      'I will review it on: [date] · I would change my mind if: [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Steelman the other side:</b> write the strongest version of the option you rejected, good enough that its supporters would sign it. Does your decision survive?',
      '<b>Eastern lens:</b> add a Middle Way check (which option avoids both extremes?) and a Confucian check (which duties run both ways between you and the people affected?).',
      '<b>Team version:</b> run the argument map with two colleagues. Each fills in the lenses alone first, then compare where you disagree and why.',
      '<b>Review:</b> on the review date, read the journal again. Which assumption was wrong, what was out of your control, and what would you do differently?'
    ]
  }
};
