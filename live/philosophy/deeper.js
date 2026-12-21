/* Human Philosophy track — "Go deeper" notes for every lesson (core + advanced).
 * Panel headings: facts = key figures, dates, terms · pitfalls = common misreadings ·
 * uses = the idea in everyday life and work · interview = thought questions with balanced answers. */
window.LL_DEEPER = {
  'socratic-method': {
    facts: [
      ['Who', '<b>Socrates</b> (c. 470–399 BCE), Athens — wrote nothing; known through Plato, Xenophon and Aristophanes'],
      ['Elenchus', 'cross-examination: draw out a belief, ask questions until it contradicts itself'],
      ['Aporia', 'the puzzled “I no longer know” state — treated as the start of real inquiry'],
      ['Famous lines', '“The unexamined life is not worth living” (Plato’s <i>Apology</i>)'],
      ['Fate', 'tried for impiety and “corrupting the youth”; executed by hemlock in 399 BCE']
    ],
    pitfalls: [
      'Using questions as a trap to “win” — Socrates claimed to be searching too, not hiding the answer.',
      'Reading aporia as failure; the point is that clearing out false certainty makes room to learn.',
      'Assuming every word “Socrates” says in Plato is the historical Socrates — later dialogues voice Plato’s own ideas.',
      '“I know that I know nothing” is a later paraphrase; in the <i>Apology</i> he says he does not think he knows what he does not know.'
    ],
    uses: [
      'Teaching and coaching: ask “What do you mean by…?” and “How do you know?” instead of lecturing.',
      'Root-cause reviews (“five whys”) and good code or design reviews use the same probing pattern.',
      'Checking your own beliefs: try to state a counter-example before you defend a view.'
    ],
    interview: [
      { q: 'Is the Socratic method just being difficult?', a: 'It can be, if used to humiliate. Done well it is cooperative: both people test a definition together, and both may leave knowing less but understanding more.' },
      { q: 'Why value ending in confusion?', a: 'Because confident but false beliefs block learning. Aporia is uncomfortable, but it is the moment people start genuinely looking for a better answer.' }
    ]
  },

  'plato-cave': {
    facts: [
      ['Source', 'Plato’s <i>Republic</i>, Book VII (c. 375 BCE), told by Socrates to Glaucon'],
      ['The image', 'prisoners chained facing a wall see only shadows of objects carried past a fire'],
      ['Forms', 'perfect, unchanging ideas (Justice, Beauty, the Good) of which visible things are copies'],
      ['The sun', 'stands for the Form of the Good, which makes everything else intelligible'],
      ['Education', 'not pouring knowledge in, but “turning the soul” toward what is real']
    ],
    pitfalls: [
      'Treating it as a literal claim about caves — it is an allegory of education and of how we mistake appearances for reality.',
      'Missing the return: the freed prisoner must go back down and is mocked — a nod to Socrates’ fate.',
      'Assuming the Theory of Forms was unchallenged: Aristotle, Plato’s own student, rejected separate Forms.',
      'Using it to dismiss everyone else as “in the cave” — the allegory asks the reader to question their own shadows.'
    ],
    uses: [
      'Media literacy: asking who is casting the “shadows” on your feeds and what lies outside the frame.',
      'Learning anything hard: the first glimpse of a deeper model is dazzling and uncomfortable, like leaving the cave.',
      'Teaching: guiding a learner to see for themselves rather than handing over conclusions.'
    ],
    interview: [
      { q: 'Is it arrogant to think you have left the cave?', a: 'It can be. Plato’s point cuts both ways: anyone can mistake shadows for reality, so the humble lesson is to keep questioning, not to sort people into enlightened and ignorant.' },
      { q: 'Do we need Plato’s Forms to accept the allegory?', a: 'No. Many readers reject the metaphysics but keep the core idea: what seems obvious may be a limited view, and education means turning toward better evidence.' }
    ]
  },

  'golden-mean': {
    facts: [
      ['Source', 'Aristotle (384–322 BCE), <i>Nicomachean Ethics</i>'],
      ['Golden mean', 'virtue lies between two vices, excess and deficiency — courage between rashness and cowardice'],
      ['Habit', '“We become just by doing just acts” — virtue is a trained disposition, not a single choice'],
      ['Eudaimonia', 'flourishing or living well: the highest human good, the aim of virtuous activity'],
      ['Phronesis', 'practical wisdom — the skill of judging the right action in the particular situation']
    ],
    pitfalls: [
      'Reading the mean as “always be moderate” or the arithmetic middle — the mean is <i>relative to us</i> and the situation; sometimes strong anger is right.',
      'Thinking some acts have a “mean”: Aristotle says murder, theft and adultery have no right amount.',
      'Translating eudaimonia as “happiness” in the feel-good sense; it is closer to a whole life lived well.',
      'Expecting a rulebook — virtue ethics asks “what would a good person do?” and relies on judgment.'
    ],
    uses: [
      'Feedback at work: between brutal honesty and flattery lies candid, kind feedback.',
      'Building habits: practise small acts of courage or generosity until they become character.',
      'Spending and saving: generosity sits between waste and stinginess.'
    ],
    interview: [
      { q: 'Isn’t “find the middle” too vague to guide anyone?', a: 'Critics say so. Aristotle’s reply is that ethics cannot be more precise than its subject allows, so he pairs the mean with practical wisdom and role models rather than formulas.' },
      { q: 'How is virtue ethics different from following rules?', a: 'Rules ask “which act is permitted?”; virtue ethics asks “what kind of person am I becoming?” In practice the two often meet, since good habits usually include keeping good rules.' }
    ]
  },

  'ethics-trolley': {
    facts: [
      ['Utilitarianism', 'Jeremy <b>Bentham</b> (1748–1832), John Stuart <b>Mill</b> (1806–1873): the right act maximises overall well-being'],
      ['Deontology', 'Immanuel <b>Kant</b> (1724–1804): some duties hold regardless of outcomes'],
      ['Categorical imperative', 'act only on rules you could will to be universal; treat people never <i>merely</i> as a means'],
      ['Trolley problem', 'Philippa Foot (1967); Judith Jarvis Thomson named it and added the footbridge case (1976, 1985)'],
      ['Typical intuitions', 'most people pull the lever (1 dies, 5 saved) but refuse to push the man off the footbridge']
    ],
    pitfalls: [
      'Treating the trolley problem as a practical guide — it is a thought experiment to isolate which moral principles we actually hold.',
      'Caricaturing utilitarians as cold calculators; Mill stressed rights and character as tools for long-run well-being.',
      'Caricaturing Kant as “rules regardless of anything”; his core idea is respect for every person as an end.',
      'Assuming the gap between lever and footbridge is irrational — it may track a real difference between causing harm as a side effect and using someone as a tool.'
    ],
    uses: [
      'Public policy and health: cost-benefit and triage decisions are utilitarian in spirit, bounded by rights.',
      'Self-driving cars and AI: designers debate how systems should trade off harms.',
      'Everyday choices: noticing whether you are asking “what is best overall?” or “what do I owe this person?”.'
    ],
    interview: [
      { q: 'Why does pushing feel worse than pulling a lever if the numbers are the same?', a: 'Deontologists say pushing uses a person as a mere means; others point to the difference between intending and foreseeing harm. Some utilitarians reply that the intuition is useful in real life but misleading in this artificial case.' },
      { q: 'Which theory is right?', a: 'Philosophers still disagree. Many people use both: outcomes matter a great deal, but some lines (like not punishing the innocent) should not be crossed even for a better total.' }
    ]
  },

  'stoicism': {
    facts: [
      ['Founded', 'Zeno of Citium, Athens, c. 300 BCE — named after the <i>Stoa Poikile</i> (painted porch)'],
      ['Dichotomy of control', '“Some things are up to us and some are not” — Epictetus, <i>Enchiridion</i> 1'],
      ['Epictetus', '(c. 50–135 CE) a former slave turned teacher; his <i>Discourses</i> were recorded by Arrian'],
      ['Seneca', '(c. 4 BCE–65 CE) statesman and writer of the <i>Letters to Lucilius</i>'],
      ['Marcus Aurelius', '(121–180 CE) Roman emperor; his private notes became the <i>Meditations</i>'],
      ['Four virtues', 'wisdom, courage, justice, temperance']
    ],
    pitfalls: [
      'Equating Stoic with “unemotional” — the aim is to avoid being ruled by destructive passions, not to feel nothing.',
      'Reading control as passivity; Stoics were active in public life and stressed duty to others.',
      'Confusing “not up to us” with “doesn’t matter” — you still act well; you just don’t stake your peace on the outcome.',
      'Using Stoicism to tolerate injustice that <i>is</i> in your power to change.'
    ],
    uses: [
      'Stress at work: sort a worry into “my effort and response” versus “others’ choices and outcomes”.',
      'Cognitive behavioural therapy drew on the Stoic idea that our judgments shape our distress.',
      'Evening review (Seneca): briefly ask what went well, what didn’t, and what to do next time.'
    ],
    interview: [
      { q: 'Isn’t focusing only on what you control a recipe for indifference?', a: 'It can be misused that way. Classical Stoics argued the opposite: by not wasting energy on what you can’t change, you have more for justice and duty, which are up to you.' },
      { q: 'Why might an emperor and a former slave reach the same philosophy?', a: 'Because both faced things they could not control — illness, war, other people. The teaching that your choices and judgments remain yours applies at any rank.' }
    ]
  },

  'existentialism': {
    facts: [
      ['Key slogan', '“Existence precedes essence” — Jean-Paul <b>Sartre</b>, <i>Existentialism Is a Humanism</i> (1945/46)'],
      ['Meaning', 'no fixed human nature comes first; we define ourselves through choices and actions'],
      ['Freedom', '“Condemned to be free” — we cannot avoid choosing, so we are responsible for who we become'],
      ['Bad faith', 'Sartre’s term for pretending we have no choice (“that’s just who I am”)'],
      ['Camus', 'Albert <b>Camus</b>, <i>The Myth of Sisyphus</i> (1942): “One must imagine Sisyphus happy”'],
      ['Forerunners', 'Kierkegaard and Nietzsche (19th c.); also Simone de Beauvoir, Heidegger']
    ],
    pitfalls: [
      'Reading it as gloomy nihilism — Sartre called it a humanism, and Camus urged revolt and joy in the face of the absurd.',
      'Camus rejected the “existentialist” label; he is better called the philosopher of the <b>absurd</b>.',
      'Thinking radical freedom ignores circumstances; Sartre later stressed social conditions, and Beauvoir analysed how situations constrain freedom.',
      'Taking “anything goes”: for Sartre, choosing for yourself is also offering an image of what people should be.'
    ],
    uses: [
      'Career and life decisions: owning a choice instead of hiding behind “I had no option”.',
      'Repetitive work: Camus’ Sisyphus suggests meaning can come from how you engage, not only from the outcome.',
      'Spotting bad faith in teams: “that’s just policy” can mask a choice someone is making.'
    ],
    interview: [
      { q: 'If life has no given meaning, why act morally?', a: 'Sartre argues that in choosing we create values and bear responsibility for them; Camus argues that revolt, freedom and passion are honest responses to the absurd. Critics reply that values need firmer grounds than choice.' },
      { q: 'Are we really as free as Sartre says?', a: 'Probably not entirely — upbringing, money and biology shape options. Many readers keep the useful core: within the options we have, we still choose, and pretending otherwise is a way of avoiding responsibility.' }
    ]
  },

  'eastern-philosophy': {
    facts: [
      ['The Buddha', 'Siddhartha Gautama, India, c. 5th century BCE (dates debated, roughly 563–483 or 480–400 BCE)'],
      ['Four Noble Truths', 'suffering (dukkha), its cause in craving (tanha), its cessation (nirodha), the path (magga)'],
      ['Eightfold Path', 'right view, intention, speech, action, livelihood, effort, mindfulness, concentration'],
      ['Taoism', 'Laozi’s <i>Tao Te Ching</i> (c. 4th c. BCE) and the <i>Zhuangzi</i>; the Tao is the “way” of things'],
      ['Wu wei', '“non-action”: effortless, unforced action in harmony with how things flow'],
      ['Confucius', 'Kong Fuzi (551–479 BCE); <i>Analects</i>; <b>ren</b> (humaneness), <b>li</b> (ritual propriety)']
    ],
    pitfalls: [
      '“Dukkha” means more than pain — unsatisfactoriness, the friction of clinging to what changes.',
      'Yin and yang are not good versus evil; they are complementary, each turning into the other.',
      'Wu wei is not laziness or doing nothing; it is acting without strain or forcing.',
      'Confucian relationships are reciprocal duties, not one-way obedience — rulers and parents owe virtue in return.',
      'Treating “Eastern philosophy” as one school; these traditions often disagreed with each other.'
    ],
    uses: [
      'Mindfulness practice in clinics and workplaces traces back to Buddhist meditation.',
      'Wu wei at work: remove friction and work with people’s motives instead of forcing compliance.',
      'Confucian ren: leadership as setting an example and caring for those you are responsible for.'
    ],
    interview: [
      { q: 'Is the Buddha’s view of life pessimistic?', a: 'Some read it that way, but the structure is closer to medicine: name the illness, find its cause, show it can be cured, give the treatment. The Third Truth is a hopeful claim.' },
      { q: 'How can “non-action” get anything done?', a: 'Wu wei means not wasting effort against the grain. A skilled cook or athlete acts powerfully but without forcing — critics note it gives little guidance when a situation does require confrontation.' },
      { q: 'Does Confucian respect for hierarchy conflict with modern equality?', a: 'In part, and Confucian scholars debate it. Defenders stress that the relationships are reciprocal and that the ideal ruler earns loyalty through virtue, not force.' }
    ]
  },

  'logic-fallacies': {
    facts: [
      ['Syllogism', 'Aristotle’s <i>Prior Analytics</i>: two premises yield a conclusion (All A are B; x is A; so x is B)'],
      ['Valid', 'if the premises were true, the conclusion would have to be true — a property of the <b>form</b>'],
      ['Sound', 'valid <b>and</b> all premises actually true'],
      ['Fallacy', 'an argument that seems persuasive but whose reasoning is flawed'],
      ['Formal vs informal', 'formal fallacies break the logical form; informal ones (like these five) fail through content or context']
    ],
    pitfalls: [
      'Confusing valid with true: “All cats fly; Tom is a cat; so Tom flies” is valid but unsound.',
      'Fallacy-spotting as a weapon (“the fallacy fallacy”): a bad argument for a claim doesn’t make the claim false.',
      'Not every comment about a person is ad hominem — questioning a witness’s reliability can be relevant.',
      'Some slopes really are slippery; the fallacy is claiming the slide without evidence for each step.',
      'Popularity can be weak evidence (e.g. expert consensus) — the error is treating it as proof.'
    ],
    uses: [
      'Meetings and reviews: steer debate back to the claim when it drifts to the person.',
      'Reading news and ads: watch for false choices and “everyone is buying it” pitches.',
      'Writing proposals: state the opponent’s best version (steel-manning) before answering it.'
    ],
    interview: [
      { q: 'Can a valid argument have a false conclusion?', a: 'Yes, if at least one premise is false. Validity only guarantees that true premises would carry through to a true conclusion.' },
      { q: 'If you spot a fallacy, have you won the argument?', a: 'No. You have shown that this route to the conclusion fails; the conclusion might still be true for other reasons, so the fair move is to ask for a better argument.' },
      { q: 'What is the opposite of a straw man?', a: 'A steel man: restating the other side’s view in its strongest form before responding. It is harder, but it makes disagreements more productive.' }
    ]
  },

  'theory-of-knowledge': {
    facts: [
      ['Epistemology', 'the branch of philosophy that asks what knowledge is and how we get it'],
      ['Descartes', '“Je pense, donc je suis” in <i>Discourse on the Method</i> (1637); doubt developed in <i>Meditations</i> (1641)'],
      ['Rationalists', 'Descartes, Spinoza, Leibniz — some knowledge comes from reason alone (innate ideas, maths)'],
      ['Empiricists', 'Locke (<i>Essay</i>, 1689, the mind as “white paper”), Berkeley, Hume — knowledge comes from experience'],
      ['Hume', 'we observe constant conjunction (A then B), never necessary connection; causation is a habit of expectation'],
      ['Kant', '<i>Critique of Pure Reason</i> (1781): experience is shaped by the mind’s forms — space, time — and concepts like cause']
    ],
    pitfalls: [
      'Thinking Descartes really doubted everything forever — the doubt was a method to find a secure foundation, then rebuild.',
      'Reading the cogito as a syllogism from a hidden premise; Descartes presents it as something grasped directly.',
      'Treating rationalists as ignoring experience or empiricists as ignoring reason — the dispute is about which is <b>foundational</b>.',
      'Taking Hume as saying causes don’t exist; his claim is about what we can observe and justify.'
    ],
    uses: [
      'Science combines both: theories and maths (reason) tested against observation (experience).',
      'Debugging and diagnosis: doubt every assumption until you find one you can verify, then build up.',
      'Data work: correlation (A then B) is not proof of causation — Hume’s point in modern form.'
    ],
    interview: [
      { q: 'Does the cogito prove anything beyond “I exist”?', a: 'Very little on its own. Descartes needed further arguments (including one for God’s existence) to rebuild knowledge of the world, and many critics find those steps much weaker.' },
      { q: 'Who won: rationalism or empiricism?', a: 'Neither outright. Kant argued each needs the other, and modern science reflects a mix — though philosophers still debate whether any knowledge is truly independent of experience.' },
      { q: 'Why does Hume’s problem matter today?', a: 'Every prediction from past data assumes the future will resemble the past. Hume showed that assumption cannot be proved by experience alone, which is why we treat models as provisional.' }
    ]
  }
};
