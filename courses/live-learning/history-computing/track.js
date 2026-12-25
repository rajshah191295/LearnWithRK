/* History of Computing & AI track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. Companies in examples are fictional; dates are the commonly accepted ones. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Mechanical age (1600s–1900s)',
      rows: [
        ['Abacus / soroban', 'Beads on rods, one rod per digit; the Japanese soroban has one 5-bead and four 1-beads per rod'],
        ['Carry', 'The hard step of addition: 9 + 1 resets a digit and pushes one into the next; the first thing machines automated'],
        ['Pascaline (1642)', 'Pascal’s geared adding machine; each wheel passes its carry to the next'],
        ['Stepped drum (1670s)', 'Leibniz’s cylinder that adds a whole number per crank turn, so multiplying = repeated adding'],
        ['Difference Engine (1822)', 'Babbage’s table maker: the method of differences builds polynomial tables with additions only'],
        ['Analytical Engine (from 1834)', 'Store (memory) + Mill (processor) + punched cards (program); designed, never finished'],
        ['Ada Lovelace (1843)', 'Published a step-by-step plan for Bernoulli numbers; saw machines could work on any rule-following symbols']
      ]
    },
    {
      h: 'Theory and the first computers (1936–1950)',
      rows: [
        ['Turing machine (1936)', 'Tape + head + states + rule table: a model of everything an algorithm can do'],
        ['Universal machine', 'Reads another machine’s rules from its tape and runs them: one machine, any program'],
        ['Halting problem', 'No single method decides for every program and input whether it stops (Turing; Church, 1936)'],
        ['Shannon (1937)', 'Switching circuits can do Boolean algebra: series = AND, parallel = OR'],
        ['ENIAC (1945)', 'Electronic, about 18,000 vacuum tubes, programmed by rewiring'],
        ['Stored program', 'Program and data in the same memory (EDVAC report, 1945); first run on the Manchester Baby, June 1948'],
        ['Fetch–decode–execute', 'Read the instruction at the program counter, work out what it means, do it, move on']
      ]
    },
    {
      h: 'Hardware: switches, chips, scale',
      rows: [
        ['Relay → tube → transistor → IC', 'Same logic, better switch: transistor at Bell Labs (1947), integrated circuit (1958–59)'],
        ['Half adder', 'XOR gives the sum bit, AND gives the carry bit; chain adders to add big numbers'],
        ['Intel 4004 (1971)', 'An early single-chip CPU, about 2,300 transistors, ordered by Japan’s Busicom; Masatoshi Shima helped design it'],
        ['Moore’s law', 'Transistors per chip double about every two years (1965, revised 1975): an observation, not a law of nature'],
        ['Doubling maths', 'n doublings = ×2ⁿ; 10 doublings ≈ ×1,000; 25 doublings turn 2,300 into about 77 billion'],
        ['Heat wall (mid-2000s)', 'Clock speeds stopped near 3–4 GHz, so chips added cores and software had to go parallel']
      ]
    },
    {
      h: 'AI: from rules to learning to LLMs',
      rows: [
        ['Dartmouth (1956)', 'Workshop that named the field; early AI = symbols + rules'],
        ['Expert systems (1970s–80s)', 'IF … THEN rules from experts + an inference engine (forward chaining); brittle and costly to maintain'],
        ['AI winters', 'Funding drops in the mid-1970s and late 1980s after promises outran results'],
        ['Fifth Generation (1982–1992)', 'Japan’s MITI/ICOT project for parallel logic-programming machines'],
        ['Perceptron (1958) and XOR (1969)', 'One trainable neuron draws one line, so it cannot learn XOR; hidden layers can'],
        ['Backpropagation (1986)', 'Sends the error backwards to train every weight, including hidden ones'],
        ['AlexNet (2012)', 'Deep network on GPUs; ImageNet top-5 error 15.3% vs 26.2%: the deep-learning turn'],
        ['Transformer (2017)', '“Attention Is All You Need”: every token weighs every other token, in parallel'],
        ['LLMs', 'Next-token prediction at huge scale (GPT-3: 175 billion parameters, 2020), tuned with human feedback (ChatGPT, 2022)']
      ]
    },
    {
      h: 'Using history at work',
      rows: [
        ['Legacy systems', 'COBOL (1959) still runs banks; the main risk is lost knowledge, not old hardware'],
        ['2025年の崖', 'METI’s DX Report (2018) warned of a “2025 digital cliff”; it is an estimate, so read the report itself'],
        ['Strangler pattern', 'Put a router in front, move the least-linked slice first, run old and new in parallel'],
        ['Date limits', 'Two-digit years (Y2K), signed 32-bit seconds (2038-01-19 03:14:07 UTC), era names (Reiwa from 1 May 2019)'],
        ['AI pilot', 'Real past work + a measured baseline + drafts only + human checks; then scale, adjust or stop'],
        ['Hype check', 'Measurable goals · messy real inputs · your own data, not public benchmarks']
      ]
    }
  ],
  project: {
    title: 'A “History Brief” for One Technology at Your Company',
    intro: 'Pick one technology your team relies on or is about to adopt (an LLM tool, a mainframe system, a database, a chip platform). You will write a one-page brief that traces where it came from, which past patterns it repeats, and what that means for a decision your team faces now.',
    steps: [
      '<b>Choose the technology and the decision.</b> Write one sentence for each, e.g. “LLM drafting for support” and “should we roll it out to all teams?”.',
      '<b>Build a timeline.</b> List 5–7 dated milestones that led to it (ideas, machines, products). Use the cheat sheet for the older ones; check every date against a reliable source.',
      '<b>Find the repeating pattern.</b> Name at least one pattern from this track it repeats: a better switch for the same logic, doubling costs, hype then winter, rules vs learning, or a format that runs out.',
      '<b>Name the risks history shows.</b> For example lost knowledge, brittle edge cases, a date or size limit, or a benchmark that does not match your work.',
      '<b>Propose a measured next step.</b> A small pilot or audit with a baseline, three numbers to measure, and a rule for scale / adjust / stop.',
      '<b>Write it on one page</b> and read it to a colleague who does not know the topic. Fix anything they could not follow.'
    ],
    starter: [
      '# History brief: <technology>',
      'Decision we face: …',
      '',
      '# Timeline (5–7 dated milestones)',
      '- 19xx: …',
      '',
      '# Pattern it repeats',
      '- …',
      '',
      '# Risks history warns about',
      '- …',
      '',
      '# Proposed next step',
      '- Pilot / audit: …   Baseline: …',
      '- Measure: 1) …  2) …  3) …',
      '- Decide: scale if … · adjust if … · stop if …'
    ].join('\n'),
    done: [
      'The brief names one technology and one real decision',
      'The timeline has 5–7 milestones, each with a checked date',
      'At least one pattern from the track is named and explained in your own words',
      'At least two concrete risks are listed',
      'The next step has a baseline, three measures and a scale / adjust / stop rule',
      'It fits on one page and a non-expert colleague understood it'
    ],
    stretch: [
      'Add a Japan angle: a Japanese company, product or policy in the technology’s history (for example Busicom and the 4004, or the Fifth Generation project).',
      'Draw the timeline as a simple diagram and mark where a winter or a cliff could hit.',
      'Write a second version in Japanese for a Japanese-speaking manager.'
    ]
  }
};
