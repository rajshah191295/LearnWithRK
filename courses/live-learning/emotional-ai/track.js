/* Emotional AI track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Foundations',
      rows: [
        ['Affective computing', 'Computing that detects, interprets or responds to human emotion (term from Rosalind Picard, 1997)'],
        ['Categorical model', 'A fixed set of labels, e.g. joy, sadness, anger, fear, surprise, disgust (+ neutral)'],
        ['Dimensional model', '<b>Valence</b> (unpleasant → pleasant) × <b>arousal</b> (calm → excited); a point, not a label'],
        ['Expression ≠ feeling', 'Models see signals (words, tone, face movements); the inner feeling is not observed directly'],
        ['Output', 'A probability or score per emotion — an <b>estimate</b> with uncertainty, never mind-reading'],
        ['Neutral class', 'Most real text, speech and faces are neutral; a model must be allowed to say so']
      ]
    },
    {
      h: 'Text emotion',
      rows: [
        ['Lexicon', 'Word → emotion weights (e.g. “furious” → anger); simple, explainable, misses context'],
        ['Negation & intensifiers', '“not happy” flips or weakens; “very” scales up — handle a small window before the word'],
        ['Classifier', 'Bag-of-words / TF-IDF + logistic regression or naive Bayes; fine-tuned transformers do best on context'],
        ['Multi-label', 'One sentence can carry several emotions; use a sigmoid per label, not one softmax'],
        ['Hard cases', 'Sarcasm, irony, emoji, slang, code-switching and domain words (“sick” = great)']
      ]
    },
    {
      h: 'Voice & faces',
      rows: [
        ['Prosody', 'Pitch (F0), loudness/energy, speaking rate, pauses, voice quality; often summarised as MFCCs'],
        ['Voice limits', 'Speaker, language, accent, microphone and noise change the signal; acted datasets overstate accuracy'],
        ['FACS', 'Facial Action Coding System: describes muscle movements (action units such as AU12 lip-corner pull)'],
        ['Face limits', 'The same movement can mean different things (a smile can be polite, nervous or happy); context and culture matter'],
        ['Evidence', 'Reviews (e.g. Barrett et al., 2019) found facial movements are not a reliable read-out of emotion on their own'],
        ['Posed vs spontaneous', 'Models trained on posed photos often fail on real, subtle expressions']
      ]
    },
    {
      h: 'Combining signals over time',
      rows: [
        ['Early fusion', 'Join features from text, voice and face, then train one model'],
        ['Late fusion', 'One model per signal; combine their probabilities, weighted by each one’s confidence'],
        ['Conflicts', 'Smiling face + angry words may be sarcasm or politeness — surface the conflict, lower the confidence'],
        ['Smoothing', 'Moving average or EMA <code>s = α·x + (1 − α)·s</code> stops one spike from flipping the result'],
        ['Mood tracking', 'Trends over days for the <b>user’s own</b> reflection — not a diagnosis'],
        ['Empathetic reply', 'Acknowledge → reflect → offer a choice; never claim to know how someone feels; escalate crises to people']
      ]
    },
    {
      h: 'Bias & measurement',
      rows: [
        ['Confusion matrix', 'Shows which emotions are mixed up (e.g. fear ↔ surprise, anger ↔ disgust)'],
        ['Macro-F1', 'Average F1 over classes so rare emotions count as much as common ones; accuracy hides them'],
        ['Per-group metrics', 'Report accuracy and error rates by accent, dialect, age, skin tone and language; compare the gaps'],
        ['Calibration', 'A 0.8 score should be right about 80% of the time; check with a reliability plot or ECE'],
        ['Label agreement', 'Humans disagree on emotion labels; inter-annotator agreement (e.g. Cohen’s κ) is a ceiling for the model'],
        ['Data bias', 'Datasets skewed to one culture, actors or language give models that fail other people']
      ]
    },
    {
      h: 'Real use cases',
      rows: [
        ['Call-centre coaching', 'Smoothed frustration estimate → quiet hint to a supervisor → after-call review with the agent'],
        ['Feedback at scale', 'Label reviews, count by topic, send low-confidence ones to a human queue'],
        ['Wellbeing chat', 'Supportive, says it is a bot, not therapy; crisis signs → a person + helpline'],
        ['Human decision points', 'The model flags; a person decides before anything happens to anyone'],
        ['Avoid', 'Mood labels on customer profiles, pricing by mood, scoring staff on customers’ emotions']
      ]
    },
    {
      h: 'Ethics & regulation',
      rows: [
        ['Consent & transparency', 'People are told when emotion analysis is on, what it does, and can say no'],
        ['Sensitive data', 'Feelings can hint at health; minimise, protect, keep briefly, limit who sees it'],
        ['Manipulation', 'Never use a detected mood to push a sale, a vote or more screen time'],
        ['EU AI Act', 'Prohibits emotion recognition in workplaces and schools except for medical or safety reasons; other uses are high-risk and people must be told'],
        ['Other laws', 'Privacy (e.g. GDPR) and biometric laws apply too; rules differ by country and change — this is not legal advice']
      ]
    },
    {
      h: 'Responsible design checklist',
      rows: [
        ['Purpose limitation', 'One stated purpose; new uses need new consent'],
        ['Opt-in', 'Off by default; easy to switch off and delete'],
        ['On-device', 'Process raw audio and video on the device; keep only what the user chose'],
        ['Aggregate reports', 'Counts for groups above a minimum size (e.g. 50+), never per person'],
        ['Confidence shown', 'Show a guess as a question with how sure it is'],
        ['Human override', 'People can correct the label; their word wins'],
        ['Audit', 'Per-group tests, model version log, regular re-review; score honestly (0 / 1 / 2)']
      ]
    }
  ],
  project: {
    title: 'Build a text emotion analyser with a responsible report',
    intro: 'Put the whole track into practice: build a small analyser that labels the emotion of short messages with a <b>lexicon</b> and a tiny <b>naive Bayes classifier</b>, smooths the results over a conversation, and prints a short report that states its confidence and its limits. Everything runs with the Python standard library on a small fictional dataset you write yourself.',
    steps: [
      '<b>Write a tiny dataset.</b> 20–30 short fictional support-chat messages, each labelled <code>joy</code>, <code>anger</code>, <code>sadness</code> or <code>neutral</code>. Include a few hard ones: a negation (“not happy”), sarcasm, and an emoji.',
      '<b>Lexicon baseline.</b> Build a small word → emotion dictionary. Score a message by adding the weights of its words; flip or weaken a word that follows “not” or “never”, and scale words after “very”. If nothing matches, return <code>neutral</code>.',
      '<b>Train a classifier.</b> Implement multinomial naive Bayes with add-one smoothing: count words per label, then pick the label with the highest log-probability. Return the probability of every label, not just the top one.',
      '<b>Evaluate honestly.</b> Hold out a quarter of the data. Print a confusion matrix and the <b>macro-F1</b> for both the lexicon and the classifier. Which emotions get confused?',
      '<b>Add an “unsure” band.</b> If the top probability is below a threshold (e.g. 0.6), label the message <code>unsure</code> instead of guessing. Count how many messages land there.',
      '<b>Smooth over a conversation.</b> For a list of messages from one chat, apply exponential smoothing to each label’s probability (<code>s = α·p + (1 − α)·s</code>, α = 0.5) and print the trend. Show that one angry word does not flip the whole conversation.',
      '<b>Write the responsible report.</b> For a conversation print: the smoothed trend, the share of unsure messages, the model’s macro-F1, and a fixed <b>limitations note</b> — it reads words not minds, it misses sarcasm and context, it was tested only on a small fictional set, and a person must review any decision.',
      '<b>Check the checklist.</b> Score your own tool against the responsible design checklist (purpose, opt-in, on-device, aggregate, confidence, override, audit) and write down one action for each item below 2.'
    ],
    starter: [
      'import math, re',
      'from collections import Counter, defaultdict',
      '',
      'DATA = [  # TODO: 20-30 fictional messages',
      '    ("Thanks, that fixed it!", "joy"),',
      '    ("This is the third time it broke.", "anger"),',
      '    ("I am not happy with the refund.", "sadness"),',
      '    ("What time do you open?", "neutral"),',
      ']',
      'LEXICON = {"thanks": ("joy", 1.0), "broke": ("anger", 0.8),',
      '           "happy": ("joy", 1.0), "sad": ("sadness", 1.0)}',
      'NEGATORS = {"not", "never", "no"}',
      '',
      'def words(text):',
      '    return re.findall(r"[a-z\']+", text.lower())',
      '',
      'def lexicon_label(text):',
      '    score, prev = Counter(), ""',
      '    for w in words(text):',
      '        if w in LEXICON:',
      '            emo, wt = LEXICON[w]',
      '            # TODO: flip or weaken when prev is in NEGATORS',
      '            score[emo] += wt',
      '        prev = w',
      '    return score.most_common(1)[0][0] if score else "neutral"',
      '',
      'def train_nb(data):',
      '    counts, totals = defaultdict(Counter), Counter()',
      '    for text, label in data:',
      '        counts[label].update(words(text))',
      '        totals[label] += 1',
      '    return counts, totals',
      '',
      'def predict_nb(model, text):',
      '    # TODO: log P(label) + sum log P(word | label), add-one smoothing;',
      '    # return a dict of normalised probabilities for every label',
      '    return {"neutral": 1.0}',
      '',
      'def smooth(probs_list, alpha=0.5):',
      '    # TODO: exponential smoothing of each label over the conversation',
      '    return probs_list',
      '',
      'LIMITS = ("Reads words, not minds. Misses sarcasm and context. "',
      '          "Tested on a small fictional set. A person reviews decisions.")',
      '',
      'model = train_nb(DATA)',
      'for text, gold in DATA:',
      '    print(f"{text!r:42} lexicon={lexicon_label(text):8} gold={gold}")',
      'print("Limitations:", LIMITS)'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Calibration:</b> bucket the classifier’s top probabilities (0.5–0.6, 0.6–0.7, …) and compare each bucket’s average confidence with its real accuracy. Is your 0.8 really right 80% of the time?',
      '<b>Fairness slice:</b> write the same messages in two styles (formal and casual or dialect) and compare macro-F1 per style. Report the gap in the responsible report.',
      '<b>Valence–arousal view:</b> map each label to a point on the valence–arousal plane and plot the smoothed conversation as a path.',
      '<b>Aggregate dashboard:</b> run the analyser on many fictional chats and report only topic-level counts for groups of 50 or more — never a per-person mood.'
    ]
  }
};
