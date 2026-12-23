/* How Human Behaviour Works — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. Companies are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Needs & motivation',
      rows: [
        ['Maslow (1943)', 'Physiological → safety → love & belonging → esteem → self-actualization; a threatened lower need pulls attention back down'],
        ['Use it as a lens', 'Needs overlap and people pursue several at once; ask “which need is unmet right now?”'],
        ['Intrinsic / extrinsic', 'Done for its own sake / done for a separate payoff'],
        ['Self-Determination Theory', 'Autonomy (“I chose this”) · competence (“I’m improving”) · relatedness (“I belong”) feed intrinsic drive (Deci & Ryan)'],
        ['Overjustification', 'An expected, controlling reward can cut later interest (drawing study: ≈9% vs ≈17% of free time)'],
        ['Rewards that help', 'Informational praise and surprises; rewards for dull tasks; fair pay first']
      ]
    },
    {
      h: 'Habits & learning',
      rows: [
        ['Habit loop', 'Cue → craving → response → reward; repetition in a stable context makes it automatic'],
        ['How long?', 'Lally et al. (2010): median ≈66 days, range 18–254 days — not “21 days”'],
        ['Change a habit', 'Keep the cue and the reward, swap the routine'],
        ['Build a habit', 'Make it obvious, attractive, easy and satisfying; anchor it: “After I [routine], I will [action]”'],
        ['Classical conditioning', 'Pavlov: a neutral signal paired with food comes to trigger the response on its own'],
        ['Operant conditioning', 'Skinner: rewarded behaviour happens more; variable rewards are the most persistent'],
        ['Punishment', 'Suppresses behaviour but does not teach what to do instead']
      ]
    },
    {
      h: 'Thinking & biases',
      rows: [
        ['System 1 / System 2', 'Fast, automatic, effortless / slow, deliberate, effortful — a model, not two brain parts'],
        ['Bat and ball', 'Fast answer 10¢ is wrong; x + (x + 1.00) = 1.10 → 5¢'],
        ['Slow down when', 'Stakes are high, numbers and odds are involved, the situation is new, or the answer feels instantly obvious'],
        ['Confirmation bias', 'We let in evidence that fits and discount evidence against → look for the strongest counter-case'],
        ['Availability', 'Vivid, easy-to-recall events feel more common than they are → check base rates'],
        ['Anchoring', 'We start from the first number and adjust too little; first offers anchor deals → write your own estimate first']
      ]
    },
    {
      h: 'Decisions & framing',
      rows: [
        ['Prospect theory', 'Outcomes felt as gains or losses from a reference point; losses weigh ≈2× (estimates 1.5–2.5×)'],
        ['Framing effect', 'Same facts as gains → people play safe; as losses → people gamble (Tversky & Kahneman, 1981)'],
        ['Endowment effect', 'Owners ask ≈$7 for a mug buyers value at ≈$3 → ask “would I buy it today?”'],
        ['Sunk cost', 'Money already spent is gone in every future; compare only what is still to come'],
        ['Stop rules', 'Decide in advance when you will stop or switch; past spend is information, not a reason'],
        ['Decide better', 'Reframe both ways · think in final totals · compare futures, not the past']
      ]
    },
    {
      h: 'Choice architecture & influence',
      rows: [
        ['No neutral design', 'Every choice is shown in some way: defaults, order, steps and number of options all steer'],
        ['Defaults', 'Opt-out keeps far more people in than opt-in (pension study: 37% → 86%)'],
        ['Friction', 'Each extra step loses people; remove steps for good options, add them only for risky ones'],
        ['Conformity', 'Asch: about 1 in 3 answers went along with a wrong group; one ally cut it sharply'],
        ['Social proof & authority', 'Busy places “must be good”; titles and uniforms raise compliance'],
        ['Bystander effect', 'More onlookers can mean less help → point at one person: “You, call for help”']
      ]
    },
    {
      h: 'Emotions',
      rows: [
        ['Low road', 'Thalamus → amygdala: fast, rough alarm; the body reacts before you think'],
        ['High road', 'Thalamus → sensory cortex: slower, detailed; the prefrontal cortex can calm the alarm'],
        ['Hijack', 'In conflict the alarm can outrun reasoning; adrenaline takes minutes to settle'],
        ['Regulate', 'Pause with a slow breath (longer exhale) and name the feeling: “I feel defensive”']
      ]
    },
    {
      h: 'Applying it at work',
      rows: [
        ['Retention', 'Share of a sign-up cohort still active on day N; test a redesign with a random A/B split'],
        ['COM-B', 'Behaviour needs capability, opportunity and motivation; ask non-users why, fix the biggest barrier first'],
        ['Memos', 'Only touch motivation; most adoption problems are opportunity (defaults, access, what the team does)'],
        ['Decoy effect', 'A slightly worse option at almost the same price makes the target plan look like a bargain'],
        ['Judge by what stays', 'Check cancellations, refunds and repeat business, not just first-month sales'],
        ['Nudge or dark pattern?', 'Open (works when seen) · free (easy to say no) · for them (they would thank you); fail one → fix it'],
        ['Dark patterns', 'Pre-ticked extras, false urgency, confirmshaming, hard-to-cancel flows']
      ]
    }
  ],
  project: {
    title: 'Design and test one behaviour change',
    intro: 'Put the whole track to work on one real behaviour: your own (exercise, study, sleep, screen time) or your team’s (using a new tool, writing tests, filling in time sheets). You will define the behaviour, find the barrier, design a change with the habit loop and choice architecture, check it is ethical, and run a small two-week test. The starter below is a fill-in template; replace every <code>[ ]</code>.',
    steps: [
      '<b>Define the behaviour.</b> Who should do what, when and where? Make it observable and countable: “I walk 10 minutes after lunch on workdays”, not “be healthier”.',
      '<b>Measure a baseline.</b> Count how often it happens now, for one week, before you change anything.',
      '<b>Diagnose with COM-B.</b> List what blocks it under capability, opportunity and motivation. If it is a team behaviour, ask at least five people why.',
      '<b>Design the habit loop.</b> Choose a stable cue (“After I [routine]…”), shrink the first step, and add an immediate reward.',
      '<b>Shape the choice.</b> Use one or two choice-architecture tools: a default, the order things appear, removing a step, or fewer options.',
      '<b>Check for bias in your own plan.</b> Are you anchored on a first idea? Are you keeping a past plan only because of sunk cost? Reframe the goal both ways.',
      '<b>Run the ethics test.</b> Is the design open, free and for them? If any answer is no, change it.',
      '<b>Test for two weeks.</b> Count the behaviour daily. Compare with the baseline and write what you will keep, change or stop.'
    ],
    starter: [
      '# 1. Behaviour',
      'Who: [ ] · Does: [ ] · When/where: [ ]',
      'Baseline (1 week): [ ] times out of [ ] chances',
      '',
      '# 2. Diagnose (COM-B)',
      'Capability: [ ]',
      'Opportunity: [ ]',
      'Motivation: [ ]',
      'Biggest barrier: [C / O / M], because [ ]',
      '',
      '# 3. Habit loop',
      'Cue: “After I [ ], I will [ ]”',
      'Tiny first step: [ ]',
      'Immediate reward: [ ]',
      '',
      '# 4. Choice architecture',
      'Default / order / fewer steps / fewer options: [ ]',
      '',
      '# 5. Bias check',
      'Anchored on: [ ] · Sunk cost? [ ] · Other frame: [ ]',
      '',
      '# 6. Ethics test',
      'Open: [yes / no] · Free: [yes / no] · For them: [yes / no]',
      '',
      '# 7. Two-week test',
      'Week 1: [ ] / [ ] · Week 2: [ ] / [ ]',
      'Keep: [ ] · Change: [ ] · Stop: [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>A/B version:</b> for a team behaviour, try the change with half the people (chosen at random) and compare with the other half over the same two weeks.',
      '<b>Streak trade-off:</b> add a streak or progress tracker, then record what happens after the first missed day. Add a “free miss” if people give up.',
      '<b>Motivation check:</b> if you added a reward, ask whether it is controlling or informational, and what happens to the behaviour when it stops.',
      '<b>Teach it:</b> explain your design to someone else in two minutes. If any part would embarrass you to explain, redesign it.'
    ]
  }
};
