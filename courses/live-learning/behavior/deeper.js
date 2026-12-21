/* How Human Behaviour Works — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'maslow-needs': {
    facts: [
      ['Who / when', 'Abraham Maslow, “A Theory of Human Motivation” (1943); expanded in <i>Motivation and Personality</i> (1954)'],
      ['Levels', 'physiological → safety → love/belonging → esteem → self-actualisation'],
      ['Deficiency vs growth', 'lower “D-needs” press harder when unmet; self-actualisation is a “being/growth” need'],
      ['The pyramid', 'the famous triangle was drawn by later management writers — Maslow himself did not draw it'],
      ['Later evidence', 'Tay & Diener (2011, 123 countries): needs matter fairly universally, but people report wellbeing from several needs at once, not strictly in order']
    ],
    pitfalls: [
      'Treating the order as a strict ladder — people often pursue belonging, meaning or esteem even when basic needs are shaky; Maslow himself said the order is flexible.',
      'Assuming it was tested rigorously — early support was largely observational, and Maslow’s self-actualisers were a small, hand-picked sample.',
      'Reading it as culturally universal in detail — the ranking reflects an individualist, mid-century American view; collectivist cultures may weight belonging higher.',
      'Using it to dismiss people (“they’re just at the bottom of the pyramid”) instead of as a prompt to ask what need is going unmet.'
    ],
    uses: [
      'Managers: check safety and belonging (job security, a respectful team) before expecting stretch goals to motivate.',
      'Teachers: a hungry, anxious or excluded student struggles to learn — breakfast clubs and safe classrooms come first.',
      'Self-check when stuck: which need is really driving this frustration — rest, safety, connection, recognition or purpose?',
      'Product and service design: map features to the need they serve (security, social connection, status, growth).'
    ],
    interview: [
      { q: 'Is Maslow’s hierarchy “true”?', a: 'It is a useful map rather than a precise law. The <b>needs</b> themselves hold up well across cultures, but the strict <b>ordering</b> is weakly supported — people satisfy several needs at once.' },
      { q: 'Why might a well-paid employee still quit?', a: 'Pay covers lower needs; if belonging, esteem or growth are missing, those become the active needs — so more money alone may not keep them.' },
      { q: 'What did Maslow add late in life?', a: 'He wrote about <b>self-transcendence</b> — serving something beyond the self — as a level above self-actualisation, though it rarely appears in the popular pyramid.' }
    ]
  },

  'habit-loop': {
    facts: [
      ['Loop', 'cue → craving → response → reward (Charles Duhigg’s 2012 cue–routine–reward; James Clear added “craving” in 2018)'],
      ['Brain', 'repeated behaviours shift toward the basal ganglia (striatum); dopamine signals the <b>predicted</b> reward'],
      ['How long?', 'Lally et al. (2010): median ~66 days to reach automaticity, range 18–254 days — not “21 days”'],
      ['Context', 'Wendy Wood: roughly 40% of daily actions are done habitually, often in the same place each day'],
      ['Change tools', 'implementation intentions (“If X, then I will Y” — Gollwitzer) and habit stacking']
    ],
    pitfalls: [
      'The “21 days to form a habit” myth — it traces to a 1960 self-help book (Maltz) and varies widely by person and behaviour.',
      'Relying on willpower instead of changing the <b>cue</b> or environment — removing temptations works better than resisting them.',
      'Trying to delete a habit rather than <b>replace</b> the routine while keeping the same cue and reward.',
      'Treating one missed day as failure — Lally’s data show a single miss barely affects habit formation.'
    ],
    uses: [
      'Put the cue in the way: running shoes by the door, the book on your pillow, fruit at eye level.',
      'Add friction to bad habits: log out of social apps, keep snacks out of sight.',
      'Stack new habits on old ones: “After I pour my coffee, I write three lines in my journal.”',
      'Teams: tie a new practice (stand-up, retro) to an existing fixed cue such as the first meeting of the day.'
    ],
    interview: [
      { q: 'Why do habits survive even when the reward is gone?', a: 'Once automatic, the <b>cue</b> triggers the routine directly — the behaviour is no longer checked against the outcome, which is why stale habits persist.' },
      { q: 'What is the most reliable way to break a habit?', a: 'Change the environment so the cue doesn’t appear (or the routine is harder), and substitute a new routine that delivers a similar reward.' }
    ]
  },

  'cognitive-biases': {
    facts: [
      ['Origins', 'Amos Tversky & Daniel Kahneman, “Judgment under Uncertainty: Heuristics and Biases” (<i>Science</i>, 1974)'],
      ['Confirmation bias', 'seeking and favouring evidence that fits what we already believe (Wason’s 2-4-6 task, 1960)'],
      ['Anchoring', 'a first number pulls estimates toward it — even a random wheel-of-fortune spin in the 1974 study'],
      ['Availability', 'judging how common something is by how easily examples come to mind (e.g. plane crashes vs car crashes)'],
      ['Counterpoint', 'Gerd Gigerenzer: many heuristics are “fast and frugal” and work well in the right environment']
    ],
    pitfalls: [
      'Thinking you are immune — the “bias blind spot” (Pronin, 2002): people readily see bias in others, rarely in themselves.',
      'Treating every bias as equally robust — anchoring and confirmation bias replicate well; some “priming” effects bundled with them have not.',
      'Assuming knowing about a bias removes it — awareness alone helps little; process changes (checklists, outside views) help more.',
      'Labelling all quick judgement as irrational — heuristics are usually efficient and often accurate.'
    ],
    uses: [
      'Negotiation: make the first reasonable offer to set the anchor, and re-anchor if the other side starts extreme.',
      'Decisions: actively look for disconfirming evidence (“what would change my mind?”) or assign a devil’s advocate.',
      'Risk: check base rates and data, not vivid news stories, before judging how likely something is.',
      'Hiring: structured interviews with fixed questions and scoring reduce first-impression and confirmation effects.'
    ],
    interview: [
      { q: 'Name one way to counter confirmation bias.', a: 'Ask “what would I expect to see if I were <b>wrong</b>?” and go looking for it — or have someone argue the opposite case.' },
      { q: 'Why do vivid events feel more likely than they are?', a: 'The <b>availability heuristic</b>: dramatic, recent or heavily reported events are easy to recall, and ease of recall is mistaken for frequency.' }
    ]
  },

  'two-systems': {
    facts: [
      ['Source', 'Daniel Kahneman, <i>Thinking, Fast and Slow</i> (2011); “System 1/2” terms from Stanovich & West (2000)'],
      ['System 1', 'fast, automatic, effortless, intuitive — always on'],
      ['System 2', 'slow, deliberate, effortful, logical — lazy, engages when needed'],
      ['Bat and ball', '$1.10 total, bat costs $1 more → ball is <b>5¢</b>, not 10¢ (Frederick’s Cognitive Reflection Test, 2005)'],
      ['Nobel', 'Kahneman won the 2002 Nobel in economics for prospect theory (with the late Amos Tversky)']
    ],
    pitfalls: [
      'Taking the two systems as two literal brain parts — Kahneman calls them useful <b>characters</b>, not anatomy.',
      'Assuming System 1 is “bad” — expert intuition (firefighters, chess) is fast and often excellent when there is regular feedback.',
      'Ego depletion (“willpower is a battery”) featured in the book but large replications (Hagger et al., 2016) found little or no effect.',
      'Several priming studies in chapter 4 have failed to replicate — Kahneman publicly acknowledged relying on underpowered studies.'
    ],
    uses: [
      'Slow down for high-stakes or unfamiliar decisions: sleep on it, write the reasoning down, use a checklist.',
      'Trust intuition where you have lots of practice and quick feedback; distrust it in noisy, novel domains.',
      'Design defaults and choice layouts that make the easy (System 1) path the good one.',
      'In reviews and exams, re-check “obvious” answers — that’s where the bat-and-ball trap lives.'
    ],
    interview: [
      { q: 'Why do most people say 10¢ in the bat-and-ball problem?', a: 'System 1 offers “10¢” instantly and it <b>feels</b> right; System 2 rarely checks. If the ball were 10¢, the bat would be $1.10 and the total $1.20.' },
      { q: 'When should you trust a gut feeling?', a: 'When the environment is regular and you’ve had lots of practice with fast feedback (Kahneman & Klein, 2009). Otherwise, verify.' }
    ]
  },

  'conditioning': {
    facts: [
      ['Classical', 'Ivan Pavlov (1890s–1900s): a neutral bell paired with food comes to trigger salivation on its own'],
      ['Terms', 'unconditioned stimulus/response (food → saliva), conditioned stimulus/response (bell → saliva)'],
      ['Operant', 'B. F. Skinner (1938): behaviour shaped by its consequences — reinforcement increases it, punishment decreases it'],
      ['Schedules', 'fixed/variable ratio and interval; <b>variable ratio</b> (slot machines) gives high, extinction-resistant responding'],
      ['Little Albert', 'Watson & Rayner (1920) conditioned fear in an infant — ethically unacceptable today and poorly documented']
    ],
    pitfalls: [
      '“Negative reinforcement” is <b>not</b> punishment — it means removing something unpleasant to make a behaviour more likely.',
      'Assuming anything can be paired with anything — biological preparedness (Garcia’s taste aversion) makes some links far easier.',
      'Over-relying on punishment: it suppresses behaviour but teaches no alternative and can damage trust.',
      'Pavlov’s “bell” is partly legend — he mostly used metronomes, buzzers and other stimuli.'
    ],
    uses: [
      'Pet and child training: reward the behaviour you want immediately, then thin to intermittent praise.',
      'Recognise variable-reward design in apps, feeds and loot boxes — and turn off notifications to break the loop.',
      'Exposure therapy uses extinction to weaken learned fears, step by step.',
      'Workplace: timely, specific recognition reinforces good practice far better than an annual review.'
    ],
    interview: [
      { q: 'Classical vs operant conditioning in one line?', a: 'Classical links two <b>stimuli</b> (bell → food), shaping automatic responses; operant links a <b>behaviour</b> to its consequence, shaping voluntary actions.' },
      { q: 'Why are slot machines so hard to quit?', a: 'They pay on a <b>variable-ratio</b> schedule: the next win could always be one pull away, which produces persistent responding that resists extinction.' },
      { q: 'Give an everyday example of negative reinforcement.', a: 'Buckling your seat belt to stop the car’s beeping — removing the annoying sound makes buckling up more likely.' }
    ]
  },

  'social-influence': {
    facts: [
      ['Asch (1951)', 'line-judgment task: ~75% conformed at least once; about a third of answers followed a wrong majority'],
      ['Social proof', 'Robert Cialdini, <i>Influence</i> (1984): we use what others do as evidence of what is right'],
      ['Authority', 'Stanley Milgram (1963): 65% continued to the maximum “450 V” when instructed by an experimenter'],
      ['Bystander effect', 'Darley & Latané (1968): the more witnesses, the less likely any one helps — diffusion of responsibility'],
      ['Breaking it', 'one dissenting ally in Asch’s study cut conformity sharply']
    ],
    pitfalls: [
      'The Kitty Genovese “38 silent witnesses” story (1964) was badly exaggerated — fewer saw the attack, and some did call for help.',
      'Milgram’s results are debated: archive studies show varied obedience across conditions and some participants doubted the setup.',
      'A 2019 analysis of real street-camera footage found that in ~90% of public conflicts at least one bystander intervened — groups often do help.',
      'Treating conformity as weakness — following the group is often a sensible shortcut when others know more.'
    ],
    uses: [
      'Emergencies: point at one person — “You in the blue jacket, call an ambulance” — to break diffusion of responsibility.',
      'Behaviour change: “most guests reuse their towels” norms outperform generic appeals (Goldstein, Cialdini & Griskevicius, 2008).',
      'Meetings: ask for written views before discussion, or have juniors speak first, to reduce conformity and deference.',
      'Check authority claims: credentials are a shortcut, not proof — ask what the evidence is.'
    ],
    interview: [
      { q: 'What reduces conformity most in Asch-type studies?', a: 'Having just <b>one ally</b> who breaks from the majority; answering privately also helps.' },
      { q: 'Why might a crowd fail to help?', a: 'Each person assumes someone else will act (diffusion of responsibility) and reads others’ calm as a sign it isn’t an emergency (pluralistic ignorance).' }
    ]
  },

  'emotions-brain': {
    facts: [
      ['Low / high road', 'Joseph LeDoux (1990s): a fast thalamus→amygdala route and a slower route via the cortex, mapped mainly in rat fear conditioning'],
      ['Amygdala', 'paired almond-shaped structures that flag threats and emotional significance, and help store emotional memories'],
      ['Stress response', 'sympathetic “fight-or-flight” (Walter Cannon, 1915): adrenaline within seconds; cortisol via the HPA axis over minutes'],
      ['Emotional hijack', 'term popularised by Daniel Goleman, <i>Emotional Intelligence</i> (1995)'],
      ['Affect labelling', 'Lieberman et al. (2007): putting feelings into words reduced amygdala activity and raised prefrontal activity'],
      ['Breathing', 'slow breathing with longer exhales shifts toward parasympathetic (rest) activity, lowering heart rate']
    ],
    pitfalls: [
      'The amygdala is not a simple “fear centre” — it responds to many kinds of salience, including rewards; fear involves wider networks.',
      'The “low road” is well shown in rodents; how much a separate fast route drives human conscious fear is still debated (LeDoux himself refined it).',
      'The “lizard brain / triune brain” model (MacLean) is outdated — emotion and reason are tightly interwoven, not stacked layers.',
      'Suppressing a feeling is not regulating it — suppression tends to raise physiological arousal; reappraisal and labelling work better (Gross).'
    ],
    uses: [
      'In a heated moment: pause, take two slow breaths with longer exhales, then respond.',
      'Name the feeling, specifically — “frustrated” or “anxious” rather than “bad” — to bring reasoning back online.',
      'Agree a time-out signal with a partner or team so either can pause an escalating argument.',
      'Leaders: allow a cool-off before reacting to bad news; decisions made at peak arousal are often regretted.'
    ],
    interview: [
      { q: 'Why can you jump before you know what you saw?', a: 'A fast, rough signal reaches the <b>amygdala</b> and triggers the body’s alarm before slower cortical processing has identified the object.' },
      { q: 'Why does “name it to tame it” help?', a: 'Labelling an emotion engages prefrontal language and evaluation areas, which is linked to reduced amygdala response — a cheap, quick form of regulation.' }
    ]
  },

  'motivation-sdt': {
    facts: [
      ['Who', 'Edward Deci & Richard Ryan — Self-Determination Theory (1985; major review in 2000)'],
      ['Three needs', '<b>autonomy</b> (volition), <b>competence</b> (effectiveness), <b>relatedness</b> (connection)'],
      ['Continuum', 'extrinsic motivation can be internalised: external → introjected → identified → integrated'],
      ['Overjustification', 'Lepper, Greene & Nisbett (1973): children expecting an award later drew ~9% of free time vs ~17–18% for others'],
      ['Meta-analysis', 'Deci, Koestner & Ryan (1999): expected, task-contingent tangible rewards undermine interest; positive feedback tends to enhance it']
    ],
    pitfalls: [
      'Reading it as “rewards are bad” — rewards for dull tasks, fair pay and unexpected or informational rewards usually don’t harm motivation.',
      'The size of the undermining effect is debated (Cameron & Pierce argued it is small and narrow); it applies mostly to tasks people already enjoy.',
      'Confusing autonomy with independence — you can freely choose to rely on others; autonomy is about volition, not doing it alone.',
      'Assuming praise always helps — controlling praise (“good, you did what I said”) can feel like pressure; informative feedback works better.'
    ],
    uses: [
      'Learning: offer meaningful choices, show visible progress, and build in peer collaboration.',
      'Management: explain the <b>why</b>, let people decide <b>how</b>, give stretch work with feedback, invest in team belonging.',
      'Parenting: acknowledge feelings and give a rationale rather than relying on bribes and threats.',
      'Pay fairly and transparently, so money is “off the table” and doesn’t become the main reason for the work.'
    ],
    interview: [
      { q: 'What is the overjustification effect?', a: 'When an expected external reward is added to something people already enjoy, they may start attributing their behaviour to the reward — and do it less once the reward stops.' },
      { q: 'How can rewards support intrinsic motivation?', a: 'When they are <b>informational</b> — acknowledging competence or progress — rather than <b>controlling</b>, and when they are unexpected rather than offered as “do this to get that”.' }
    ]
  },

  'loss-aversion': {
    facts: [
      ['Prospect theory', 'Kahneman & Tversky (1979, <i>Econometrica</i>); cumulative version 1992'],
      ['Loss aversion', 'Tversky & Kahneman (1992) estimated λ ≈ 2.25; meta-analysis (Brown et al., 2024) puts the average near 2, with wide variation'],
      ['Shape', 'S-shaped value curve: concave for gains, convex and steeper for losses, around a <b>reference point</b>'],
      ['Framing', 'Tversky & Kahneman (1981) “Asian disease” problem: 72% chose the sure option when framed as lives saved; 78% chose the gamble when framed as deaths'],
      ['Medical framing', 'McNeil et al. (1982): surgery was chosen more often under survival than mortality framing — doctors included'],
      ['Endowment effect', 'Kahneman, Knetsch & Thaler (1990): mug owners asked a median ~$7.12; buyers offered ~$2.87']
    ],
    pitfalls: [
      'Treating “2×” as a constant — loss aversion varies by person, stakes and context, and is near zero for small, routine amounts (Gal & Rucker, 2018 challenged its generality).',
      'Assuming the endowment effect is universal — it shrinks with trading experience and for goods held to resell.',
      'Confusing loss aversion with risk aversion — people often become <b>risk-seeking</b> to avoid a sure loss.',
      'Thinking framing only fools the uninformed — experts and doctors show framing effects too.'
    ],
    uses: [
      'Investing: judge positions by future prospects, not whether you’re “down” on them (avoid the disposition effect).',
      'Communication: present options in both frames (survive and die, save and lose) before deciding.',
      'Decluttering: ask “would I buy this today at this price?” to counter the endowment effect.',
      'Behaviour change: loss-framed commitments (lose a deposit if you skip) can motivate — use them ethically.'
    ],
    interview: [
      { q: 'Why might someone refuse a 50/50 bet to win $150 or lose $100?', a: 'Its expected value is +$25, but with losses weighted about 2× the potential loss <b>feels</b> bigger than the potential gain.' },
      { q: 'What is a reference point and why does it matter?', a: 'The baseline (often the status quo or an expectation) against which outcomes are coded as gains or losses — shift it, and the same result can feel like a win or a loss.' },
      { q: 'How is the endowment effect explained by loss aversion?', a: 'Selling something you own is coded as a <b>loss</b>, which weighs more than the equal gain a buyer would get — so owners demand more than buyers will pay.' }
    ]
  }
};
